import React from 'react';
import type { Grade } from '../data/curriculum';

/** Khối lớp học sinh đang chọn, nhớ trên máy */
export function useGrade(): [Grade, (g: Grade) => void] {
  const [grade, setGradeState] = React.useState<Grade>(() => {
    try {
      const v = Number(localStorage.getItem('biogen_grade'));
      return v === 11 || v === 12 ? (v as Grade) : 10;
    } catch { return 10; }
  });
  const setGrade = (g: Grade) => {
    setGradeState(g);
    try { localStorage.setItem('biogen_grade', String(g)); } catch { /* bỏ qua */ }
  };
  return [grade, setGrade];
}
