import React from 'react';
import { Compass } from 'lucide-react';
import { LessonLibrary } from '../../components/LessonLibrary';
import { useGrade } from '../LandingPage';
import { LESSONS } from '../../data/bio10';
import { TOC_11, LESSONS_11 } from '../../data/bio11';
import { TOC_12, LESSONS_12 } from '../../data/bio12';

/** Bản đồ kiến thức = kho học liệu: lọc cấp/lớp/môn/chương/loại + lưới thẻ bài */
export const KnowledgeMapPage: React.FC = () => {
  const [grade, setGrade] = useGrade();
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 text-slate-800">
      <div className="mb-6">
        <div className="flex items-center gap-2 text-xs font-bold text-teal-700 mb-1">
          <Compass className="h-4 w-4" />
          <span>SGK SINH HỌC {grade} · KẾT NỐI TRI THỨC VỚI CUỘC SỐNG</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Kho học liệu — Bản đồ kiến thức
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-600">
          {grade === 10 && `${LESSONS.length} bài lý thuyết khối 10, sắp xếp theo chương SGK.`}
          {grade === 11 && `Mục lục ${TOC_11.length} bài khối 11 theo 5 chương; ${LESSONS_11.length}/${TOC_11.length} bài đã mở${TOC_11.length > LESSONS_11.length ? `, ${TOC_11.length - LESSONS_11.length} bài sắp có` : ''}.`}
          {grade === 12 && `Mục lục ${TOC_12.length} bài khối 12 theo 8 chương; ${LESSONS_12.length}/${TOC_12.length} bài đã mở${TOC_12.length > LESSONS_12.length ? `, ${TOC_12.length - LESSONS_12.length} bài sắp có` : ''}.`}
          {' '}Mỗi bài đã mở có mô hình 3D song ngữ, thuật ngữ English Biology kèm IPA và tóm tắt tiếng Anh.
        </p>
      </div>
      <LessonLibrary grade={grade} setGrade={setGrade} />
    </div>
  );
};
