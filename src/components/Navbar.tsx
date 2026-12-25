import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigation, hrefFor, type AppView } from '../hooks/useNavigation';
import { TenWeb } from './DauHieu';
import { ChevronDown, Menu, Search, X } from 'lucide-react';

// Dữ liệu tìm kiếm (83 bài, thuật ngữ) chỉ tải khi học sinh mở ô tìm
const TimKiem = React.lazy(() => import('./TimKiem').then(m => ({ default: m.TimKiem })));

interface Muc { ten: string; view: AppView; cung?: AppView[] }

/** Đặt lại tiến độ: phải bấm hai lần, tránh lỡ tay mất hết */
const DatLaiTienDo: React.FC<{ xong: () => void; className: string }> = ({ xong, className }) => {
  const { resetProgressToZero } = useAuth();
  const [hoi, setHoi] = useState(false);
  return hoi ? (
    <div className="rounded-lg bg-rose-50 p-3 text-sm text-rose-900">
      <p>Xoá toàn bộ tiến độ và điểm luyện tập trên máy này? Không lấy lại được.</p>
      <div className="mt-2 flex gap-2">
        <button onClick={() => { resetProgressToZero(); setHoi(false); xong(); }} className="rounded-lg bg-rose-600 px-3 py-2 font-semibold text-white hover:bg-rose-700">Xoá tiến độ</button>
        <button onClick={() => setHoi(false)} className="rounded-lg px-3 py-2 font-semibold text-slate-700 hover:bg-white">Giữ lại</button>
      </div>
    </div>
  ) : <button onClick={() => setHoi(true)} className={className}>Đặt lại tiến độ</button>;
};

export const Navbar: React.FC = () => {
  const { user, role, logout } = useAuth();
  const { currentView, navigate, openJoinClassModal } = useNavigation();
  const [menu, setMenu] = useState(false);
  const [taiKhoan, setTaiKhoan] = useState(false);
  const [tim, setTim] = useState(false);
  const hop = useRef<HTMLDivElement>(null);

  const bang: AppView = role === 'admin' ? 'admin_dashboard' : role === 'teacher' ? 'teacher_dashboard' : 'student_dashboard';
  const tenBang = role === 'admin' ? 'Quản trị' : role === 'teacher' ? 'Lớp của tôi' : 'Việc học của em';

  const muc: Muc[] = [
    { ten: 'Bài học', view: 'knowledge_map', cung: ['topic_detail'] },
    { ten: 'Thuật ngữ', view: 'english_bio' },
    { ten: 'Đấu trường', view: 'challenges', cung: ['live_battle'] },
    { ten: 'Bio-Bot', view: 'bio_bot' },
    ...(user ? [{ ten: role === 'student' ? 'Của em' : tenBang, view: bang }] : []),
    ...(user && role === 'student' ? [{ ten: 'Bài tập', view: 'student_assignments' as AppView }] : []),
  ];
  const dang = (m: Muc) => currentView === m.view || !!m.cung?.includes(currentView);

  useEffect(() => { setMenu(false); setTaiKhoan(false); }, [currentView]);
  useEffect(() => {
    const phim = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const dangGo = /INPUT|TEXTAREA|SELECT/.test(el?.tagName || '') || el?.isContentEditable;
      if ((e.key === '/' && !dangGo && !e.ctrlKey && !e.metaKey) || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); setTim(true); }
      if (e.key === 'Escape') { setMenu(false); setTaiKhoan(false); }
    };
    window.addEventListener('keydown', phim);
    return () => window.removeEventListener('keydown', phim);
  }, []);
  useEffect(() => {
    if (!taiKhoan) return;
    const ngoai = (e: PointerEvent) => { if (!hop.current?.contains(e.target as Node)) setTaiKhoan(false); };
    document.addEventListener('pointerdown', ngoai);
    return () => document.removeEventListener('pointerdown', ngoai);
  }, [taiKhoan]);

  const dong = 'flex min-h-12 w-full items-center rounded-lg px-3 text-left text-base font-medium text-slate-800 hover:bg-slate-100';
  const dongNho = 'flex min-h-11 w-full items-center rounded-lg px-3 text-left text-sm font-medium text-slate-800 hover:bg-slate-100';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white">
      <a href="#noi-dung" onClick={e => { e.preventDefault(); document.getElementById('noi-dung')?.focus(); }}
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:font-semibold">Tới nội dung chính</a>
      <div className={`khung flex h-16 items-center gap-1 sm:gap-2 ${currentView === 'topic_detail' ? 'khung-rong' : ''}`}>
        <a href={hrefFor('landing')} className="shrink-0 rounded-lg" aria-label="BIOGEN, về trang chủ"><TenWeb /></a>

        <nav aria-label="Các mục chính" className="ml-6 hidden h-full items-stretch gap-1 lg:flex">
          {muc.map(m => (
            <a key={m.view} href={hrefFor(m.view)} aria-current={dang(m) ? 'page' : undefined}
              className={`relative flex items-center whitespace-nowrap px-3 text-[15px] font-medium ${dang(m) ? 'font-semibold text-teal-700 after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:rounded-t after:bg-teal-600' : 'text-slate-700 hover:text-slate-950'}`}>
              {m.ten}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <button onClick={() => setTim(true)} aria-label="Tìm bài học và thuật ngữ"
            className="inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-lg text-[15px] text-slate-600 hover:bg-slate-100 xl:w-52 xl:justify-start xl:border xl:border-slate-300 xl:px-3">
            <Search className="h-5 w-5 xl:h-4.5 xl:w-4.5" aria-hidden="true" /><span className="hidden xl:inline">Tìm bài học</span>
          </button>
          {!user && <button onClick={openJoinClassModal} className="nut nut-phu hidden whitespace-nowrap md:inline-flex">Vào lớp bằng mã</button>}
          {user ? (
            <div ref={hop} className="relative">
              <button onClick={() => setTaiKhoan(v => !v)} aria-expanded={taiKhoan} aria-haspopup="true" aria-label={`Tài khoản ${user.fullName}`}
                className="flex h-11 items-center gap-2 rounded-lg px-1.5 hover:bg-slate-100">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-100 text-sm font-bold text-teal-800">{user.fullName.trim().split(/\s+/).pop()?.charAt(0)}</span>
                <span className="hidden max-w-[9rem] truncate text-[15px] font-medium text-slate-800 sm:block">{user.fullName}</span>
                <ChevronDown className="hidden h-4 w-4 text-slate-500 sm:block" aria-hidden="true" />
              </button>
              {taiKhoan && (
                <div className="absolute right-0 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                  <div className="border-b border-slate-200 px-3 pb-3 pt-1.5">
                    <p className="truncate font-semibold text-slate-900">{user.fullName}</p>
                    <p className="text-sm text-slate-600">{role === 'student' ? `Cấp ${user.level}, ${user.xp} XP` : user.username}</p>
                  </div>
                  <div className="pt-1.5">
                    <a href={hrefFor(bang)} onClick={() => setTaiKhoan(false)} className={dongNho}>{tenBang}</a>
                    {role === 'student' && <button onClick={() => { setTaiKhoan(false); openJoinClassModal(); }} className={dongNho}>Vào lớp bằng mã</button>}
                    {role === 'student' && <DatLaiTienDo xong={() => setTaiKhoan(false)} className={dongNho} />}
                    <button onClick={() => { setTaiKhoan(false); logout(); navigate('landing'); }} className={dongNho}>Đăng xuất</button>
                  </div>
                </div>
              )}
            </div>
          ) : <a href={hrefFor('login')} className="nut nut-chinh whitespace-nowrap max-sm:!px-3 max-sm:!text-sm">Đăng nhập</a>}
          <button onClick={() => setMenu(v => !v)} aria-expanded={menu} aria-label={menu ? 'Đóng danh mục' : 'Mở danh mục'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-800 hover:bg-slate-100 lg:hidden">
            {menu ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {menu && (
        <nav aria-label="Danh mục" className="absolute inset-x-0 top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-slate-200 bg-white pb-24 pt-2 shadow-xl md:pb-4 lg:hidden">
          <div className="khung">
            {muc.map(m => <a key={m.view} href={hrefFor(m.view)} onClick={() => setMenu(false)} aria-current={dang(m) ? 'page' : undefined} className={`${dong} ${dang(m) ? '!font-semibold !text-teal-700' : ''}`}>{m.ten}</a>)}
            <div className="my-2 border-t border-slate-200" />
            {(!user || role === 'student') && <button onClick={() => { setMenu(false); openJoinClassModal(); }} className={dong}>Vào lớp bằng mã</button>}
            {!user && <a href={hrefFor('register')} onClick={() => setMenu(false)} className={dong}>Đăng kí tài khoản giáo viên</a>}
            <a href={hrefFor('model_sources')} onClick={() => setMenu(false)} className={dong}>Nguồn mô hình 3D</a>
            {role !== 'teacher' && role !== 'admin' && <DatLaiTienDo xong={() => setMenu(false)} className={dong} />}
          </div>
        </nav>
      )}
      {tim && <React.Suspense fallback={null}><TimKiem mo={tim} dong={() => setTim(false)} /></React.Suspense>}
    </header>
  );
};
