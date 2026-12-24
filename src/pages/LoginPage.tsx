import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigation, hrefFor } from '../hooks/useNavigation';
import { UserRole } from '../types/auth';
import { Eye, EyeOff } from 'lucide-react';
import { KhungTaiKhoan } from '../components/KhungTaiKhoan';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { navigate } = useNavigation();

  const [role, setRole] = useState<UserRole>('student');
  const [method, setMethod] = useState<'username' | 'email'>('username');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showForgotModal, setShowForgotModal] = useState(false);

  const handleRoleToggle = (selectedRole: UserRole) => {
    setRole(selectedRole);
    if (selectedRole === 'teacher') {
      setIdentifier('');
      setPassword('');
    } else {
      setIdentifier('');
      setPassword('');
    }
    setErrorMsg(null);
  };

  const handleMethodToggle = (selectedMethod: 'username' | 'email') => {
    setMethod(selectedMethod);
    if (role === 'teacher') {
      setIdentifier('');
    } else {
      setIdentifier('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setErrorMsg('Vui lòng nhập tên đăng nhập hoặc email.');
      return;
    }
    if (!password) {
      setErrorMsg('Vui lòng nhập mật khẩu.');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const isTryingAdmin = identifier.trim().toLowerCase() === 'admin';
      const res = await login(identifier, password, isTryingAdmin ? undefined : role);
      if (res.success) {
        if (isTryingAdmin) {
          navigate('admin_dashboard');
        } else if (role === 'teacher') {
          navigate('teacher_dashboard');
        } else {
          navigate('student_dashboard');
        }
      } else {
        setErrorMsg(res.message || 'Đăng nhập không thành công. Vui lòng kiểm tra lại.');
      }
    } catch {
      setErrorMsg('Không thể kết nối. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KhungTaiKhoan tieuDe="Đăng nhập" phu={role === 'teacher' ? 'Vào bảng điều khiển để quản lí lớp và giao bài.' : 'Để nộp bài tập, lưu điểm và vào lớp của thầy cô. Xem bài học thì không cần đăng nhập.'}>
      <div className="nhom w-full" role="group" aria-label="Vai trò">
        {(['student', 'teacher'] as UserRole[]).map(r => <button key={r} type="button" aria-pressed={role === r} onClick={() => handleRoleToggle(r)} className="!flex-1 justify-center">{r === 'student' ? 'Học sinh' : 'Giáo viên'}</button>)}
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        {errorMsg && <p role="alert" className="rounded-lg bg-rose-50 px-4 py-3 text-[15px] text-rose-900">{errorMsg}</p>}
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor="ten-dang-nhap" className="font-semibold text-slate-900">{method === 'username' ? 'Tên đăng nhập' : 'Email'}</label>
            <button type="button" onClick={() => handleMethodToggle(method === 'username' ? 'email' : 'username')} className="lien-ket text-[15px]">{method === 'username' ? 'Dùng email' : 'Dùng tên đăng nhập'}</button>
          </div>
          <input id="ten-dang-nhap" type={method === 'username' ? 'text' : 'email'} value={identifier} onChange={e => setIdentifier(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} className="o-nhap mt-1.5" required />
          {role === 'student' && <p className="mt-1.5 text-sm text-slate-600">Tên đăng nhập và mật khẩu do giáo viên Sinh học cấp.</p>}
        </div>
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor="mat-khau" className="font-semibold text-slate-900">Mật khẩu</label>
            <button type="button" onClick={() => setShowForgotModal(true)} className="lien-ket text-[15px]">Quên mật khẩu</button>
          </div>
          <div className="relative mt-1.5">
            <input id="mat-khau" type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" className="o-nhap !pr-14" required />
            <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-slate-600">{showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}</button>
          </div>
        </div>
        <button type="submit" disabled={isLoading} className="nut nut-chinh min-h-12 w-full text-base">{isLoading ? 'Đang kiểm tra…' : 'Đăng nhập'}</button>
      </form>

      <p className="mt-6 border-t border-slate-200 pt-5 text-[15px] text-slate-700">Thầy cô chưa có tài khoản? <a href={hrefFor('register')} className="lien-ket">Đăng kí tài khoản giáo viên</a></p>

      {/* Forgot Password Dialog */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex overflow-y-auto *:m-auto bg-teal-950/60 p-4" onPointerDown={e => { if (e.target === e.currentTarget) setShowForgotModal(false); }}>
          <div role="dialog" aria-modal="true" aria-labelledby="quen-mk" className="w-full max-w-md rounded-xl bg-white p-6">
            <h2 id="quen-mk" className="text-xl">Quên mật khẩu</h2>
            <p className="mt-3 text-slate-700"><b>Học sinh:</b> nhờ giáo viên Sinh học đặt lại mật khẩu trong bảng điều khiển lớp.</p>
            <p className="mt-2 text-slate-700"><b>Giáo viên:</b> liên hệ quản trị của trường để được cấp lại.</p>
            <button autoFocus onClick={() => setShowForgotModal(false)} className="nut nut-chinh mt-5">Đóng</button>
          </div>
        </div>
      )}
    </KhungTaiKhoan>
  );
};
