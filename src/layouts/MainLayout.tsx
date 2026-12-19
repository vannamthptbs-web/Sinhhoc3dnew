import React from 'react';
import { Navbar } from '../components/Navbar';
import { BottomNavigation } from '../components/BottomNavigation';
import { JoinClassModal } from '../components/JoinClassModal';
import { hrefFor } from '../hooks/useNavigation';
import { LESSONS } from '../data/bio10';

export const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const year = new Date().getFullYear();
  return (
    <div className="min-h-screen w-full min-w-0 overflow-x-clip bg-[#f7f7f4] text-slate-800 flex flex-col selection:bg-teal-100 selection:text-teal-950">
      <Navbar />
      <main className="flex-1 min-w-0 pb-16 md:pb-8">
        {children}
      </main>
      <BottomNavigation />
      <JoinClassModal />

      <footer className="border-t border-slate-300 bg-white px-4 py-8 sm:px-6 lg:px-8 text-sm text-slate-700">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-bold text-slate-900">BIOGEN 10–11</p>
            <p className="mt-2 leading-relaxed">Nội dung Sinh học 10 và pilot Sinh học 11: thầy Nguyễn Văn Nam – THPT Bình Sơn. Mô hình 3D song ngữ Việt – Anh, xem bài không cần đăng nhập.</p>
          </div>
          <nav aria-label="Điều hướng chân trang">
            <p className="font-bold text-slate-900">Điều hướng</p>
            <ul className="mt-2 space-y-1.5">
              <li><a className="hover:text-teal-800 hover:underline underline-offset-4" href={hrefFor('landing')}>Trang chủ</a></li>
              <li><a className="hover:text-teal-800 hover:underline underline-offset-4" href={hrefFor('knowledge_map')}>Kho học liệu {LESSONS.length} bài khối 10 + pilot 11</a></li>
              <li><a className="hover:text-teal-800 hover:underline underline-offset-4" href={hrefFor('english_bio')}>English Biology</a></li>
              <li><a className="hover:text-teal-800 hover:underline underline-offset-4" href={hrefFor('challenges')}>Đấu trường</a></li>
              <li><a className="hover:text-teal-800 hover:underline underline-offset-4" href={hrefFor('bio_bot')}>Bio-Bot tra SGK</a></li>
              <li><a className="hover:text-teal-800 hover:underline underline-offset-4" href={hrefFor('login')}>Đăng nhập</a></li>
            </ul>
          </nav>
          <div>
            <p className="font-bold text-slate-900">Nguồn nội dung</p>
            <p className="mt-2 leading-relaxed">SGK Sinh học 10, 11 – Kết nối tri thức với cuộc sống, NXB Giáo dục Việt Nam. Mỗi bài ghi nguồn SGK tương ứng; mô hình 3D là minh họa, không theo tỉ lệ thật.</p>
          </div>
          <div>
            <p className="font-bold text-slate-900">Liên hệ</p>
            <p className="mt-2 leading-relaxed">Thầy Nguyễn Văn Nam – THPT Bình Sơn. Học sinh liên hệ qua giáo viên chủ nhiệm/giáo viên bộ môn để được cấp tài khoản và mã lớp.</p>
          </div>
        </div>
        <div className="mx-auto mt-8 max-w-7xl border-t border-slate-200 pt-4 text-xs text-slate-600">
          © {year} BIOGEN – Thầy Nguyễn Văn Nam, THPT Bình Sơn. Nội dung học tập phục vụ dạy và học Sinh học 10 và pilot 11.
        </div>
      </footer>
    </div>
  );
};
