import React from 'react';
import { LessonLibrary } from '../../components/LessonLibrary';
import { useGrade } from '../../lib/khoi-lop';

/** Danh sách bài học của ba khối */
export const KnowledgeMapPage: React.FC = () => {
  const [grade, setGrade] = useGrade();
  return (
    <div className="khung pb-16 pt-8 lg:pt-12">
      <h1 className="text-3xl sm:text-4xl">Bài học</h1>
      <p className="mb-6 mt-2 max-w-2xl text-lg text-slate-600">Chọn bài để mở mô hình 3D, kiến thức SGK, thuật ngữ và câu luyện tập.</p>
      <LessonLibrary grade={grade} setGrade={setGrade} />
    </div>
  );
};
