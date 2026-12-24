import React from 'react';
import type { Grade } from '../data/curriculum';

export const ChonKhoi: React.FC<{ grade: Grade; setGrade: (g: Grade) => void; nhan?: string }> = ({ grade, setGrade, nhan = 'Chọn khối lớp' }) => (
  <div className="nhom" role="group" aria-label={nhan}>
    {([10, 11, 12] as Grade[]).map(g => <button key={g} aria-pressed={grade === g} onClick={() => setGrade(g)}>Sinh học {g}</button>)}
  </div>
);
