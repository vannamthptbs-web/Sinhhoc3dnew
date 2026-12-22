import React from 'react';
import { Navbar } from '../components/Navbar';
import { BottomNavigation } from '../components/BottomNavigation';
import { JoinClassModal } from '../components/JoinClassModal';
import { hrefFor } from '../hooks/useNavigation';
import { LESSONS, TOTAL_TERMS } from '../data/bio10';
import { LESSONS_11, TOC_11, TOTAL_TERMS_11 } from '../data/bio11';
import { LESSONS_12, TOC_12, TOTAL_TERMS_12 } from '../data/bio12';
import { Dna } from 'lucide-react';

export const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const year = new Date().getFullYear();
  const openAll = LESSONS.length + LESSONS_11.length + LESSONS_12.length;
  const linkCls = 'hover:text-teal-800 hover:underline underline-offset-4';
  return (
    <div className="min-h-screen w-full min-w-0 overflow-x-clip bg-[#f7f7f4] text-slate-800 flex flex-col selection:bg-teal-100 selection:text-teal-950">
      <Navbar />
      <main className="flex-1 min-w-0">
        {children}
      </main>
      <BottomNavigation />
      <JoinClassModal />

      <footer className="border-t border-slate-300 bg-white px-4 pt-10 pb-28 md:pb-8 sm:px-6 lg:px-8 text-sm text-slate-700">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="flex items-center gap-2 font-bold text-slate-900">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-teal-700">
                <Dna className="h-4.5 w-4.5 text-white" />
              </span>
              BIOGEN 10–12
            </p>
            <p className="mt-3 leading-relaxed">
              Kho học liệu Sinh học 3D song ngữ Việt – Anh của thầy Nguyễn Văn Nam – THPT Bình Sơn.
              Đã mở {openAll} bài (khối 10: {LESSONS.length} bài; khối 11: {LESSONS_11.length}/{TOC_11.length} bài; khối 12: {LESSONS_12.length}/{TOC_12.length} bài),
              {' '}{TOTAL_TERMS + TOTAL_TERMS_11 + TOTAL_TERMS_12} thuật ngữ English Biology kèm IPA. Xem bài không cần đăng nhập.
            </p>
          </div>
          <nav aria-label="Điều hướng chân trang">
            <p className="font-bold text-slate-900">Điều hướng</p>
            <ul className="mt-2 space-y-1.5">
              <li><a className={linkCls} href={hrefFor('landing')}>Trang chủ</a></li>
              <li><a className={linkCls} href={hrefFor('knowledge_map')}>Kho học liệu ({openAll} bài đã mở)</a></li>
              <li><a className={linkCls} href={hrefFor('student_dashboard')}>Bảng học tập học sinh</a></li>
              <li><a className={linkCls} href={hrefFor('teacher_dashboard')}>Bảng điều khiển giáo viên</a></li>
              <li><a className={linkCls} href={hrefFor('login')}>Đăng nhập</a></li>
              <li><a className={linkCls} href={hrefFor('register')}>Đăng ký tài khoản giáo viên</a></li>
            </ul>
          </nav>
          <nav aria-label="Tính năng">
            <p className="font-bold text-slate-900">Tính năng</p>
            <ul className="mt-2 space-y-1.5">
              <li><a className={linkCls} href={hrefFor('knowledge_map')}>Mô hình 3D song ngữ theo bài</a></li>
              <li><a className={linkCls} href={hrefFor('english_bio')}>English Biology + IPA</a></li>
              <li><a className={linkCls} href={hrefFor('challenges')}>Đấu trường 15 câu</a></li>
              <li><a className={linkCls} href={hrefFor('bio_bot')}>Bio-Bot tra SGK</a></li>
              <li><a className={linkCls} href={hrefFor('student_assignments')}>Phiếu học tập &amp; bài tập</a></li>
              <li><a className={linkCls} href={hrefFor('model_sources')}>Nguồn mô hình 3D</a></li>
            </ul>
          </nav>
          <div>
            <p className="font-bold text-slate-900">Nguồn nội dung &amp; liên hệ</p>
            <p className="mt-2 leading-relaxed">
              SGK Sinh học 10, 11, 12 – Kết nối tri thức với cuộc sống, NXB Giáo dục Việt Nam.
              Mỗi bài ghi nguồn SGK tương ứng; mô hình 3D là minh họa, không theo tỉ lệ thật.
            </p>
            <p className="mt-2 leading-relaxed">
              Thầy Nguyễn Văn Nam – THPT Bình Sơn. Học sinh liên hệ qua giáo viên bộ môn
              để được cấp tài khoản và mã lớp.
            </p>
          </div>
        </div>
        <div className="mx-auto mt-8 flex max-w-7xl flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-600">
          <p>© {year} BIOGEN 10–12 – Thầy Nguyễn Văn Nam, THPT Bình Sơn.</p>
          <p>Nội dung phục vụ dạy và học Sinh học THPT · SGK Kết nối tri thức với cuộc sống</p>
        </div>
      </footer>
    </div>
  );
};
