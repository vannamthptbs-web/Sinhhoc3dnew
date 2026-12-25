// Điểm vào Cloudflare Pages Function: POST /api/rpc { action, args }
// Dùng chung toàn bộ logic với bản Vercel ở api/_core.ts (Turso HTTP pipeline,
// hash mật khẩu scrypt, cookie phiên httpOnly ký HMAC) để tài khoản cũ giữ nguyên.
// node:crypto (scryptSync, createHmac, randomBytes, randomUUID, timingSafeEqual)
// chạy trên Workers nhờ compatibility flag nodejs_compat trong wrangler.toml.
// Env máy chủ (đặt ở Cloudflare Dashboard → Settings → Variables and Secrets,
// KHÔNG commit vào repo): TURSO_DATABASE_URL, TURSO_AUTH_TOKEN, SESSION_SECRET,
// BOOTSTRAP_ADMIN_USERNAME (tùy chọn, chỉ khi tạo admin đầu tiên).
import { handleRpc } from '../../api/_core';

interface Env {
  TURSO_DATABASE_URL?: string;
  TURSO_AUTH_TOKEN?: string;
  SESSION_SECRET?: string;
  BOOTSTRAP_ADMIN_USERNAME?: string;
}

const ENV_KEYS = [
  'TURSO_DATABASE_URL',
  'TURSO_AUTH_TOKEN',
  'SESSION_SECRET',
  'BOOTSTRAP_ADMIN_USERNAME',
] as const;

function json(status: number, body: unknown, cookie?: string): Response {
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  if (cookie) headers.set('Set-Cookie', cookie);
  return new Response(JSON.stringify(body), { status, headers });
}

export async function onRequest(context: {
  request: Request;
  env: Env;
}): Promise<Response> {
  const { request, env } = context;
  if (request.method !== 'POST') {
    return json(405, { success: false, message: 'Chỉ POST.' });
  }
  // api/_core.ts đọc process.env (kiểu Vercel/Node). Chép binding của Pages
  // vào process.env trước mỗi request để không phải sửa logic dùng chung.
  const proc = (globalThis as any).process;
  if (proc) {
    proc.env = proc.env || {};
    for (const key of ENV_KEYS) {
      if (env[key] !== undefined) proc.env[key] = env[key];
      else delete proc.env[key];
    }
    // Cookie phiên chỉ gắn Secure khi chạy HTTPS thật (Pages production/preview);
    // local http://127.0.0.1 khi test wrangler thì không, tránh mất cookie.
    proc.env.NODE_ENV = new URL(request.url).protocol === 'https:' ? 'production' : 'development';
  }
  try {
    const body: any = await request.json().catch(() => ({}));
    const result = await handleRpc(
      String(body?.action || ''),
      body?.args || {},
      request.headers.get('cookie') || '',
    );
    return json(result.status, result.body, result.cookie);
  } catch (e: any) {
    console.error('rpc error', e?.message);
    return json(500, { success: false, message: 'Máy chủ gặp lỗi, thử lại sau.' });
  }
}
