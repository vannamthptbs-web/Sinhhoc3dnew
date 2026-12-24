import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { hrefFor } from '../hooks/useNavigation';
import { UserRole } from '../types/auth';
import { KhungTaiKhoan } from '../components/KhungTaiKhoan';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();

  const [role, setRole] = useState<UserRole>('teacher'); // Highlight Teacher registration as requested
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [schoolName, setSchoolName] = useState('');
  const [xong, setXong] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!fullName.trim() || !username.trim() || !password) {
      setErrorMsg('Vui lòng điền đầy đủ các thông tin bắt buộc.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Mật khẩu tối thiểu 6 ký tự để đảm bảo an toàn.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Xác nhận mật khẩu không trùng khớp.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await register({
        fullName: fullName.trim(),
        username: username.trim(),
        email: email.trim(),
        password,
        role,
        schoolName: role === 'teacher' ? schoolName.trim() || 'Trường THPT' : undefined,
      });

      if (res.success) {
        // Tài khoản mới chờ quản trị duyệt, chưa vào được ngay
        setXong(res.message || 'Đã gửi đăng kí.');
        window.scrollTo(0, 0);
      } else {
        setErrorMsg(res.message || 'Đăng ký không thành công.');
      }
    } catch {
      setErrorMsg('Đã xảy ra lỗi trong quá trình đăng ký.');
    } finally {
      setIsLoading(false);
    }
  };

  const gv = role === 'teacher';
  const o = (id: string, nhan: string, gt: string, dat: (v: string) => void, them: React.InputHTMLAttributes<HTMLInputElement> & { goiY?: string } = {}) => {
    const { goiY, ...khac } = them;
    return (
      <div>
        <label htmlFor={id} className="font-semibold text-slate-900">{nhan}</label>
        <input id={id} value={gt} onChange={e => dat(e.target.value)} className="o-nhap mt-1.5" {...khac} />
        {goiY && <p className="mt-1.5 text-sm text-slate-600">{goiY}</p>}
      </div>
    );
  };

  if (xong) return (
    <KhungTaiKhoan tieuDe="Đã nhận đăng kí" phu="">
      <p role="status" className="rounded-xl bg-teal-50 px-5 py-4 text-teal-950">{xong}</p>
      <p className="mt-4 text-slate-700">Khi tài khoản được duyệt, đăng nhập bằng tên <b>{username}</b> và mật khẩu vừa đặt. Trong lúc chờ, bài học và mô hình 3D vẫn mở xem bình thường.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <a href={hrefFor('knowledge_map')} className="nut nut-chinh">Xem bài học</a>
        <a href={hrefFor('login')} className="nut nut-phu">Tới trang đăng nhập</a>
      </div>
    </KhungTaiKhoan>
  );

  return (
    <KhungTaiKhoan rong tieuDe={gv ? 'Đăng kí tài khoản giáo viên' : 'Đăng kí tài khoản học sinh'}
      phu={gv ? 'Tạo lớp, cấp tài khoản cho học sinh, giao bài, chấm điểm và xuất bảng điểm Excel. Quản trị duyệt xong thì dùng được.' : 'Nếu thầy cô đã tạo danh sách lớp thì em có sẵn tài khoản, chỉ cần đăng nhập.'}>
      <div className="nhom w-full" role="group" aria-label="Vai trò">
        {(['teacher', 'student'] as UserRole[]).map(r => <button key={r} type="button" aria-pressed={role === r} onClick={() => { setRole(r); setErrorMsg(null); }} className="!flex-1 justify-center">{r === 'teacher' ? 'Giáo viên' : 'Học sinh'}</button>)}
      </div>
      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        {o('ho-ten', 'Họ và tên', fullName, setFullName, { required: true, autoComplete: 'name' })}
        {gv && o('truong', 'Trường', schoolName, setSchoolName, { required: true, autoComplete: 'organization' })}
        {o('ten-dn', 'Tên đăng nhập', username, v => setUsername(v.toLowerCase().replace(/[^a-z0-9_.]/g, '')), { required: true, autoComplete: 'username', autoCapitalize: 'none', spellCheck: false, goiY: 'Chỉ dùng chữ thường không dấu, số, dấu chấm và gạch dưới.' })}
        {o('email', gv ? 'Email' : 'Email (không bắt buộc)', email, setEmail, { type: 'email', required: gv, autoComplete: 'email' })}
        <div className="grid gap-5 sm:grid-cols-2">
          {o('mk', 'Mật khẩu', password, setPassword, { type: showPassword ? 'text' : 'password', required: true, autoComplete: 'new-password', minLength: 6, goiY: 'Ít nhất 6 kí tự.' })}
          {o('mk2', 'Nhập lại mật khẩu', confirmPassword, setConfirmPassword, { type: showPassword ? 'text' : 'password', required: true, autoComplete: 'new-password' })}
        </div>
        <label className="flex min-h-11 items-center gap-2.5 text-[15px] text-slate-800"><input type="checkbox" checked={showPassword} onChange={e => setShowPassword(e.target.checked)} className="h-5 w-5 accent-teal-700" /> Hiện mật khẩu</label>
        {errorMsg && <p role="alert" className="rounded-lg bg-rose-50 px-4 py-3 text-[15px] text-rose-900">{errorMsg}</p>}
        <button type="submit" disabled={isLoading} className="nut nut-chinh min-h-12 w-full text-base">{isLoading ? 'Đang tạo tài khoản…' : 'Tạo tài khoản'}</button>
      </form>
      <p className="mt-6 border-t border-slate-200 pt-5 text-[15px] text-slate-700">Đã có tài khoản? <a href={hrefFor('login')} className="lien-ket">Đăng nhập</a></p>
    </KhungTaiKhoan>
  );
};
