import React from 'react';
import { useNavigation, hrefFor, type AppView } from '../hooks/useNavigation';
import { useAuth } from '../hooks/useAuth';
import { Home, BookOpen, Swords, Languages, Bot, User, FileText, Users, type LucideIcon } from 'lucide-react';

/** Thanh dưới trên điện thoại: năm mục hay dùng nhất, đổi theo vai trò */
export const BottomNavigation: React.FC = () => {
  const { currentView } = useNavigation();
  const { user, role } = useAuth();
  const gv = role === 'teacher' || role === 'admin';
  const muc: { ten: string; view: AppView; cung?: AppView[]; hinh: LucideIcon }[] = [
    { ten: 'Trang chủ', view: 'landing', hinh: Home },
    { ten: 'Bài học', view: 'knowledge_map', cung: ['topic_detail'], hinh: BookOpen },
    ...(user && !gv ? [{ ten: 'Bài tập', view: 'student_assignments' as AppView, hinh: FileText }] : [{ ten: 'Thuật ngữ', view: 'english_bio' as AppView, hinh: Languages }]),
    { ten: 'Đấu trường', view: 'challenges', cung: ['live_battle'], hinh: Swords },
    ...(!user ? [{ ten: 'Bio-Bot', view: 'bio_bot' as AppView, hinh: Bot }]
      : gv ? [{ ten: role === 'admin' ? 'Quản trị' : 'Lớp', view: (role === 'admin' ? 'admin_dashboard' : 'teacher_dashboard') as AppView, hinh: Users }]
        : [{ ten: 'Của em', view: 'student_dashboard' as AppView, hinh: User }]),
  ];
  return (
    <nav aria-label="Thanh điều hướng dưới" className="fixed inset-x-0 bottom-0 z-40 flex border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      {muc.map(m => {
        const dang = currentView === m.view || !!m.cung?.includes(currentView);
        const Hinh = m.hinh;
        return (
          <a key={m.view} href={hrefFor(m.view)} aria-current={dang ? 'page' : undefined}
            className={`flex min-h-[60px] min-w-0 flex-1 flex-col items-center justify-center gap-1 text-xs ${dang ? 'font-semibold text-teal-700' : 'font-medium text-slate-600'}`}>
            <Hinh className="h-[22px] w-[22px]" strokeWidth={dang ? 2.4 : 1.9} aria-hidden="true" />
            <span className="whitespace-nowrap">{m.ten}</span>
          </a>
        );
      })}
    </nav>
  );
};
