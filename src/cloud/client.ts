// Client gọi API máy chủ /api/rpc (Turso nằm phía máy chủ, không lộ token).
export interface RpcError extends Error { status?: number }
export async function rpc<T = any>(action: string, args: any = {}): Promise<T> {
  const res = await fetch('/api/rpc', {
    method: 'POST', credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, args }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const e: RpcError = new Error(data.message || 'Máy chủ gặp lỗi, thử lại sau.');
    e.status = res.status;
    throw e;
  }
  return data as T;
}
export const NOT_CONFIGURED_MSG =
  'Hệ thống tài khoản chưa được cấu hình. Bạn vẫn xem được bài học và mô hình 3D.';
/** Đăng ký làm mới định kỳ (thay realtime): gọi lại sau mỗi 20 giây khi tab đang hiện. */
export function poll(refresh: () => void): () => void {
  const t = setInterval(() => { if (!document.hidden) refresh(); }, 20000);
  return () => clearInterval(t);
}
