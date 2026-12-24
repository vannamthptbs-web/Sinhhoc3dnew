import React from 'react';
import { Navbar } from '../components/Navbar';
import { BottomNavigation } from '../components/BottomNavigation';
import { JoinClassModal } from '../components/JoinClassModal';
import { hrefFor, type AppView } from '../hooks/useNavigation';
import { TenWeb } from '../components/DauHieu';

const COT: { ten: string; muc: [string, AppView][] }[] = [
  { ten: 'Học', muc: [['Bài học', 'knowledge_map'], ['Thuật ngữ tiếng Anh', 'english_bio'], ['Đấu trường', 'challenges'], ['Hỏi Bio-Bot', 'bio_bot']] },
  { ten: 'Lớp học', muc: [['Đăng nhập', 'login'], ['Việc học của em', 'student_dashboard'], ['Phiếu học tập và bài tập', 'student_assignments'], ['Đăng kí tài khoản giáo viên', 'register'], ['Bảng điều khiển giáo viên', 'teacher_dashboard']] },
];

export const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex min-h-screen w-full min-w-0 flex-col overflow-x-clip bg-white text-slate-800">
    <Navbar />
    <main id="noi-dung" tabIndex={-1} className="min-w-0 flex-1 outline-none">{children}</main>
    <JoinClassModal />
    <footer className="bg-teal-900 pb-28 pt-12 text-[15px] text-teal-100 md:pb-10">
      <div className="khung">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="max-w-md">
            <TenWeb sang />
            <p className="mt-4 leading-relaxed">
              Kho học liệu Sinh học THPT của Dự án BIO.BSO.
              Nội dung theo SGK Sinh học 10, 11, 12, bộ Kết nối tri thức với cuộc sống, NXB Giáo dục Việt Nam.
            </p>
            <p className="mt-3 leading-relaxed">
              Mô hình 3D dùng để minh hoạ, không theo tỉ lệ thật.{' '}
              <a href={hrefFor('model_sources')} className="font-semibold text-white underline decoration-teal-300 underline-offset-4 hover:decoration-white">Xem nguồn mô hình</a>
            </p>
          </div>
          {COT.map(c => (
            <nav key={c.ten} aria-label={c.ten}>
              <p className="font-semibold text-white">{c.ten}</p>
              <ul className="mt-2">
                {c.muc.map(([ten, view]) => <li key={view}><a href={hrefFor(view)} className="inline-block py-1.5 hover:text-white hover:underline underline-offset-4">{ten}</a></li>)}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-10 border-t border-teal-700 pt-5 text-sm">
          © {new Date().getFullYear()} Dự án BIO.BSO
        </p>
      </div>
    </footer>
    <BottomNavigation />
  </div>
);
