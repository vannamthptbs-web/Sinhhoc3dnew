import { rpc, poll } from './client';
import type { ClassRoom, UserAccountCredential } from '../types/auth';

export function subscribeToClasses(onUpdate: (c: ClassRoom[]) => void, _onError?: (e: Error) => void): () => void {
  const load = () => rpc<{ classes: ClassRoom[] }>('classes.list')
    .then(d => onUpdate(d.classes)).catch(() => onUpdate([]));
  void load();
  return poll(() => void load());
}
export async function saveClassToCloud(c: ClassRoom): Promise<boolean> {
  try { await rpc('classes.save', { classRoom: c }); return true; } catch { return false; }
}
export async function deleteClassFromCloud(id: string): Promise<boolean> {
  try { await rpc('classes.delete', { id }); return true; } catch { return false; }
}
export function subscribeToAccounts(onUpdate: (a: UserAccountCredential[]) => void, _onError?: (e: Error) => void): () => void {
  const load = () => rpc<{ accounts: UserAccountCredential[] }>('accounts.list')
    .then(d => onUpdate(d.accounts)).catch(() => onUpdate([]));
  void load();
  return poll(() => void load());
}
/** Chỉ cập nhật hồ sơ (không mật khẩu); máy chủ chỉ cho admin ghi. */
export async function saveSingleAccountToCloud(a: UserAccountCredential): Promise<boolean> {
  try { const { password, ...safe } = a as any; await rpc('accounts.save', { account: safe }); return true; }
  catch { return false; }
}
export async function saveAccountsToCloud(accounts: UserAccountCredential[]): Promise<boolean> {
  let ok = true; for (const a of accounts) ok = (await saveSingleAccountToCloud(a)) && ok; return ok;
}
export async function deleteAccountFromCloud(uid: string): Promise<boolean> {
  try { await rpc('accounts.delete', { uid }); return true; } catch { return false; }
}
export async function joinClassByCode(code: string): Promise<string | null> {
  try { const d = await rpc<{ classId: string }>('classes.join', { code }); return d.classId; }
  catch { return null; }
}
/** Đặt lại mật khẩu phía máy chủ (admin/GV lớp mình); mật khẩu băm, không lưu chữ thường. */
export async function resetPasswordInCloud(uid: string, newPassword: string): Promise<boolean> {
  try { await rpc('accounts.resetPassword', { uid, newPassword }); return true; } catch { return false; }
}
export interface BatchCreated { uid: string; username: string; fullName: string; password: string; studentCode?: string }
/** Cấp tài khoản HS hàng loạt phía máy chủ; mật khẩu trả về đúng 1 lần để GV phát/in. */
export async function batchCreateStudentsInCloud(classId: string,
  students: Array<{ fullName: string; username: string; password: string; email?: string; notes?: string; studentCode?: string }>)
  : Promise<{ created: BatchCreated[]; skipped: string[] }> {
  return rpc('accounts.batchCreateStudents', { classId, students });
}
