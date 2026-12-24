import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigation } from '../hooks/useNavigation';
import { X } from 'lucide-react';

export const JoinClassModal: React.FC = () => {
  const { isJoinClassOpen, closeJoinClassModal, navigate } = useNavigation();
  const { joinClass, user, role } = useAuth();
  const [classCode, setClassCode] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!isJoinClassOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!classCode.trim()) {
      setStatusMsg({ type: 'error', text: 'Nhập mã lớp trước đã.' });
      return;
    }

    if (!user) {
      setStatusMsg({ type: 'error', text: 'Bạn cần đăng nhập trước khi tham gia lớp.' });
      setTimeout(() => {
        closeJoinClassModal();
        navigate('login');
      }, 1200);
      return;
    }

    const res = await joinClass(classCode.trim());
    if (res.success) {
      setStatusMsg({ type: 'success', text: res.message });
      setTimeout(() => {
        setStatusMsg(null);
        setClassCode('');
        closeJoinClassModal();
        navigate('student_dashboard');
      }, 1000);
    } else {
      setStatusMsg({ type: 'error', text: res.message });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-teal-950/60 sm:items-center sm:p-4" onPointerDown={e => { if (e.target === e.currentTarget) closeJoinClassModal(); }}
      onKeyDown={e => { if (e.key === 'Escape') closeJoinClassModal(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="vao-lop" className="w-full max-w-md rounded-t-xl bg-white p-6 pb-8 sm:rounded-xl sm:pb-6">
        <div className="flex items-start justify-between gap-3">
          <h2 id="vao-lop" className="text-2xl">Vào lớp bằng mã</h2>
          <button onClick={closeJoinClassModal} className="-mr-2 -mt-1.5 inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100" aria-label="Đóng"><X className="h-5 w-5" /></button>
        </div>
        {!user ? (
          <>
            <p className="mt-2 text-slate-700">Đăng nhập trước, rồi nhập mã lớp thầy cô đưa. Tên đăng nhập và mật khẩu do giáo viên Sinh học cấp.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button autoFocus onClick={() => { closeJoinClassModal(); navigate('login'); }} className="nut nut-chinh">Đăng nhập</button>
              <button onClick={closeJoinClassModal} className="nut nut-phu">Để sau</button>
            </div>
          </>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4">
            <label htmlFor="ma-lop" className="font-semibold text-slate-900">Mã lớp</label>
            <input id="ma-lop" type="text" value={classCode} autoFocus autoComplete="off" autoCapitalize="characters" spellCheck={false}
              onChange={e => { setClassCode(e.target.value.toUpperCase()); setStatusMsg(null); }} className="o-nhap mt-1.5 !text-lg font-semibold uppercase" />
            <p className="mt-1.5 text-sm text-slate-600">Thầy cô ghi mã lên bảng hoặc gửi trong nhóm lớp.</p>
            {statusMsg && <p role={statusMsg.type === 'error' ? 'alert' : 'status'} className={`mt-4 rounded-lg px-4 py-3 text-[15px] ${statusMsg.type === 'success' ? 'bg-teal-50 text-teal-900' : 'bg-rose-50 text-rose-900'}`}>{statusMsg.text}</p>}
            <button type="submit" className="nut nut-chinh mt-5 w-full">Vào lớp</button>
          </form>
        )}
      </div>
    </div>
  );
};
