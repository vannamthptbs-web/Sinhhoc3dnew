import React, { useMemo, useState } from 'react';
import { hrefFor } from '../hooks/useNavigation';
import { useAuth } from '../hooks/useAuth';
import type { Grade } from '../data/curriculum';
import { KHO_BAI, keTheoChuong, timBai, type BaiHoc } from '../lib/kho-bai';
import { ChonKhoi } from './ChonKhoi';
import { AnhMoHinh, VachTienDo, phanTram } from './TieuBan';
import { Search } from 'lucide-react';

const TheBai: React.FC<{ bai: BaiHoc; kemKhoi?: boolean }> = ({ bai, kemKhoi }) => {
  const { userProgress } = useAuth();
  const pct = phanTram(userProgress[bai.id]);
  return (
    <li>
      <a href={hrefFor('topic_detail', { topicId: bai.id })} className="group flex gap-4 rounded-xl sm:block">
        <span className="khay relative block aspect-[4/3] w-32 shrink-0 self-start overflow-hidden p-2 transition-colors group-hover:bg-teal-100 sm:w-auto">
          <AnhMoHinh modelId={bai.modelId} />
          <VachTienDo pct={pct} />
        </span>
        <span className="block min-w-0 sm:mt-3">
          <span className="block text-sm text-slate-600">{kemKhoi ? `Sinh học ${bai.grade}, bài ${bai.lesson}` : `Bài ${bai.lesson}`}{bai.trang ? `, ${bai.trang.replace(/^SGK\s*/, 'SGK ')}` : ''}</span>
          <span className="mt-0.5 block text-base font-semibold leading-snug text-slate-900 group-hover:text-teal-700">{bai.ten}</span>
          <span className="mt-0.5 block text-sm italic leading-snug text-slate-600">{bai.tenAnh}</span>
          {pct > 0 && <span className="mt-1 block text-sm font-medium text-amber-700">Đã học {pct}%</span>}
        </span>
      </a>
    </li>
  );
};

/** Trang chọn bài: tìm theo tên, chọn khối, nhảy tới chương; mỗi bài một ảnh mô hình thật */
export const LessonLibrary: React.FC<{ grade: Grade; setGrade: (g: Grade) => void }> = ({ grade, setGrade }) => {
  const [q, setQ] = useState('');
  const [thucHanh, setThucHanh] = useState(false);
  const loc = (b: BaiHoc) => !thucHanh || b.thucHanh;
  const ke = useMemo(() => keTheoChuong(grade, loc), [grade, thucHanh]); // eslint-disable-line react-hooks/exhaustive-deps
  const ketQua = useMemo(() => (q.trim() ? timBai(q, KHO_BAI.filter(loc)) : []), [q, thucHanh]); // eslint-disable-line react-hooks/exhaustive-deps
  const dangTim = q.trim() !== '';
  const luoi = 'grid gap-x-5 gap-y-6 sm:grid-cols-2 sm:gap-y-8 md:grid-cols-3 xl:grid-cols-4';

  return (
    <div>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <label className="relative block flex-1 lg:max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" aria-hidden="true" />
          <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm trong cả ba khối, ví dụ: màng tế bào" className="o-nhap !pl-11" aria-label="Tìm bài học" />
        </label>
        <ChonKhoi grade={grade} setGrade={g => { setGrade(g); setQ(''); }} />
        <label className="flex min-h-11 items-center gap-2.5 text-[15px] text-slate-800 lg:ml-2">
          <input type="checkbox" checked={thucHanh} onChange={e => setThucHanh(e.target.checked)} className="h-5 w-5 accent-teal-700" />
          Chỉ bài thực hành
        </label>
      </div>

      {dangTim ? (
        <section className="mt-8" aria-live="polite">
          {ketQua.length ? (
            <>
              <h2 className="text-xl">{ketQua.length} bài có “{q.trim()}”</h2>
              <ul className={`mt-5 ${luoi}`}>{ketQua.map(b => <TheBai key={b.id} bai={b} kemKhoi />)}</ul>
            </>
          ) : (
            <div className="khay px-6 py-12">
              <h2 className="text-xl">Không có bài nào chứa “{q.trim()}”</h2>
              <p className="mt-2 text-slate-600">Thử từ ngắn hơn, hoặc xem toàn bộ bài của từng khối.</p>
              <button onClick={() => { setQ(''); setThucHanh(false); }} className="nut nut-phu mt-5">Xem tất cả bài</button>
            </div>
          )}
        </section>
      ) : (
        <div className="mt-8 lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10">
          <nav aria-label="Các chương" className="hidden lg:block">
            <ul className="sticky top-24 space-y-1 text-[15px]">
              {ke.map(k => (
                <li key={k.key}>
                  {k.phan && <p className="px-3 pb-1 pt-4 text-sm font-semibold leading-snug text-teal-800">{k.phan.so}. {k.phan.ten}</p>}
                  <button onClick={() => document.getElementById(`chuong-${k.key}`)?.scrollIntoView({ behavior: 'smooth' })} className="block w-full rounded-lg px-3 py-2 text-left leading-snug text-slate-700 hover:bg-slate-100 hover:text-slate-950">
                    {k.so && <span className="block text-sm text-slate-500">{k.so}</span>}{k.ten}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <div className="space-y-12">
            {ke.length === 0 && <p className="khay px-6 py-10 text-slate-600">Sinh học {grade} không có bài thực hành riêng trong kho này.</p>}
            {ke.map(k => (
              <section key={k.key} id={`chuong-${k.key}`} aria-labelledby={`ten-${k.key}`}>
                {k.phan && <p className="ten-phan mb-4 border-b border-slate-200 font-bold"><span>{k.phan.so}</span>{k.phan.ten}</p>}
                <h2 id={`ten-${k.key}`} className="text-xl leading-snug sm:text-2xl">{k.so && <span className="block text-base font-medium tracking-normal text-slate-600">{k.so}</span>}{k.ten}</h2>
                <ul className={`mt-5 ${luoi}`}>{k.baiHoc.map(b => <TheBai key={b.id} bai={b} />)}</ul>
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
