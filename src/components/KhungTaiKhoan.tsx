import React from 'react';
import { AnhMoHinh } from './TieuBan';

// Bốn tiêu bản thật bày cạnh biểu mẫu trên máy tính
const BAY = ['m08_eukaryote', 'b11_m10_circulation', 'm25_hiv_flu', 'b12_m07_chromosome_structure'];

/** Khung chung cho đăng nhập và đăng kí */
export const KhungTaiKhoan: React.FC<{ tieuDe: string; phu: string; rong?: boolean; children: React.ReactNode }> = ({ tieuDe, phu, rong, children }) => (
  <div className="mx-auto grid max-w-6xl items-stretch lg:my-12 lg:grid-cols-2 lg:gap-14 lg:px-8">
    <div className="hidden place-content-center rounded-xl bg-teal-900 p-8 lg:grid" aria-hidden="true">
      <div className="grid grid-cols-2 gap-6">
        {BAY.map(m => <span key={m} className="block aspect-square"><AnhMoHinh modelId={m} ngay /></span>)}
      </div>
    </div>
    <div className={`mx-auto w-full px-4 py-8 sm:px-6 lg:px-0 ${rong ? 'max-w-lg' : 'max-w-md'}`}>
      <h1 className="text-3xl">{tieuDe}</h1>
      <p className={`mb-6 text-slate-600 ${phu ? 'mt-2' : ''}`}>{phu}</p>
      {children}
    </div>
  </div>
);
