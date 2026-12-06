// Điểm vào Vercel Function: POST /api/rpc { action, args }
import { handleRpc } from './_core.js';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') { res.status(405).json({ success: false, message: 'Chỉ POST.' }); return; }
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const result = await handleRpc(String(body.action || ''), body.args || {}, req.headers?.cookie || '');
    if (result.cookie) res.setHeader('Set-Cookie', result.cookie);
    res.setHeader('Cache-Control', 'no-store');
    res.status(result.status).json(result.body);
  } catch (e: any) {
    console.error('rpc error', e?.message);
    res.status(500).json({ success: false, message: 'Máy chủ gặp lỗi, thử lại sau.' });
  }
}
