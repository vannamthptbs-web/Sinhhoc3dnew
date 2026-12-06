import { rpc, NOT_CONFIGURED_MSG } from './client';
import type { UserProfile, UserRole } from '../types/auth';
/** Bảo mật luôn bật: chưa cấu hình máy chủ = chế độ khách xem bài, không đăng nhập cũ. */
export const SECURE_AUTH = true;
export type AccountStatus = 'pending' | 'approved' | 'disabled';
export interface SecureProfile extends UserProfile { status: AccountStatus }

export function watchSecureAuth(onChange: (p: SecureProfile | null) => void): () => void {
  let alive = true;
  rpc<{ profile: SecureProfile | null }>('auth.me')
    .then(d => { if (alive) onChange(d.profile); })
    .catch(() => { if (alive) onChange(null); });
  return () => { alive = false; };
}
export async function secureLogin(identifier: string, password: string) {
  try {
    const d = await rpc<{ profile: SecureProfile }>('auth.login', { identifier, password });
    return { success: true, profile: d.profile };
  } catch (e: any) {
    return { success: false, message: e.status === 503 ? NOT_CONFIGURED_MSG : e.message };
  }
}
export async function secureRegister(d: { fullName: string; username: string; email?: string; password: string; role: UserRole; schoolName?: string }) {
  if (d.role === 'admin') return { success: false, message: 'Không thể tự đăng ký tài khoản quản trị.' };
  try {
    const r = await rpc<{ message: string }>('auth.register', d);
    return { success: true, message: r.message };
  } catch (e: any) {
    return { success: false, message: e.status === 503 ? NOT_CONFIGURED_MSG : e.message };
  }
}
export async function secureLogout(): Promise<void> {
  await rpc('auth.logout').catch(() => undefined);
}
/** Chưa có dịch vụ gửi email: quên mật khẩu nhờ giáo viên/quản trị đặt lại. */
export async function requestPasswordReset(_identifier: string): Promise<void> { /* không gửi email */ }
