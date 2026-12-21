import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CHAPTERS, LESSONS } from '../data/bio10';
import { CHAPTERS_11, TOC_11, LESSONS_11 } from '../data/bio11';
import { CHAPTERS_12, TOC_12, LESSONS_12 } from '../data/bio12';
import { getAnyLesson } from '../data/curriculum';
import { hrefFor } from '../hooks/useNavigation';
import { useAuth } from '../hooks/useAuth';
import { Check, Search } from 'lucide-react';

export const VIEWED_KEY = 'biogen10_viewed_lessons';
export function markLessonViewed(id: string) {
  try {
    const cur = JSON.parse(localStorage.getItem(VIEWED_KEY) || '[]') as string[];
    if (!cur.includes(id)) localStorage.setItem(VIEWED_KEY, JSON.stringify([...cur, id]));
  } catch { /* bỏ qua */ }
}
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

/** Mục lục bên trái theo khối của bài đang mở: khối 10 đủ 19 bài; khối 11 đủ 29 bài
 *  (bài đã mở suy từ LESSONS_11/LESSONS_12, bài chưa làm ghi Sắp có). grade ép khối khi ở bản đồ kiến thức. */
export const LessonSidebar: React.FC<{ currentId?: string; grade?: 10 | 11 | 12 }> = ({ currentId, grade: gradeProp }) => {
  const grade = gradeProp || ((currentId && getAnyLesson(currentId)?.grade) || 10);
  const { userProgress } = useAuth();
  const [q, setQ] = useState('');
  const [viewed, setViewed] = useState<string[]>([]);
  const curRef = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    try { setViewed(JSON.parse(localStorage.getItem(VIEWED_KEY) || '[]')); } catch { setViewed([]); }
  }, [currentId]);
  useEffect(() => { curRef.current?.scrollIntoView({ block: 'nearest' }); }, [currentId]);
  const shown = useMemo(() => {
    const nq = norm(q.trim());
    return nq ? LESSONS.filter(l => norm(`${l.titleVi} ${l.titleEn} bài ${l.lesson}`).includes(nq)) : LESSONS;
  }, [q]);
  const toc = grade === 12 ? TOC_12 : TOC_11;
  const chaptersToc = grade === 12 ? CHAPTERS_12 : CHAPTERS_11;
  const shown11 = useMemo(() => {
    const nq = norm(q.trim());
    return nq ? toc.filter(l => norm(`${l.titleVi} ${l.titleEn} bài ${l.lesson}`).includes(nq)) : toc;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, grade]);
  const isViewed = (id: string) => viewed.includes(id) || (userProgress[id]?.progressPercent || 0) > 0;
  return (
    <nav aria-label={grade === 10 ? `Mục lục ${LESSONS.length} bài Sinh học 10` : `Mục lục ${toc.length} bài Sinh học ${grade}`} className="rounded-md border border-slate-300 bg-white">
      <div className="border-b border-slate-200 p-3">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-teal-800">{grade === 10 ? `Mục lục ${LESSONS.length} bài · Sinh học 10` : `Mục lục ${toc.length} bài · Sinh học ${grade}`}</p>
        <label className="mt-2 flex items-center gap-2 rounded-md border border-slate-300 px-2 py-1.5">
          <Search className="h-4 w-4 shrink-0 text-slate-600" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm bài, ví dụ: tế bào, virus…"
            className="w-full min-w-0 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-500" />
        </label>
        <p className="mt-2 text-[11px] leading-snug text-slate-600">
          {grade === 12
            ? `Đã mở ${LESSONS_12.length}/${TOC_12.length} bài Sinh học 12${LESSONS_12.length < TOC_12.length ? '. Các bài còn lại sắp có.' : '.'}`
            : grade === 11
              ? `Đã mở ${LESSONS_11.length}/${TOC_11.length} bài Sinh học 11${LESSONS_11.length < TOC_11.length ? '. Các bài còn lại sắp có.' : '.'}`
              : 'Số bài theo SGK nên bỏ quãng 6, 9, 11, 15, 18, 23 (bài thực hành, không có bài lý thuyết riêng).'}
        </p>
      </div>
      <div className="max-h-[calc(100vh-240px)] overflow-y-auto p-2">
        {(grade === 10 ? shown.length : shown11.length) === 0 && <p className="p-2 text-sm text-slate-600">Không có bài nào khớp “{q}”. <button className="font-semibold text-teal-800 underline" onClick={() => setQ('')}>Xóa tìm kiếm</button></p>}
        {grade !== 10 && chaptersToc.map(c => {
          const list = shown11.filter(l => l.chapter === c.key);
          if (!list.length) return null;
          return (
            <div key={c.key} className="mb-3">
              <p className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wide text-slate-600">{c.titleVi}</p>
              <ul>
                {list.map(l => {
                  const cur = !!l.pilotId && l.pilotId === currentId;
                  if (!l.pilotId) {
                    return (
                      <li key={l.lesson} className="flex items-start gap-2 rounded-md px-2 py-1.5 text-[13px] leading-snug text-slate-400">
                        <span className="min-w-0 flex-1">{l.titleVi}</span>
                        <span className="mt-0.5 shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">Sắp có</span>
                      </li>
                    );
                  }
                  return (
                    <li key={l.lesson}>
                      <a ref={cur ? curRef : undefined} href={hrefFor('topic_detail', { topicId: l.pilotId })}
                        aria-current={cur ? 'page' : undefined}
                        className={`flex items-start gap-2 rounded-md px-2 py-1.5 text-[13px] leading-snug ${cur ? 'bg-teal-700 font-bold text-white' : 'text-slate-700 hover:bg-teal-50 hover:text-teal-900'}`}>
                        <span className="min-w-0 flex-1">{l.titleVi}</span>
                        {isViewed(l.pilotId) && <Check className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${cur ? 'text-white' : 'text-teal-700'}`} aria-label="Đã xem" />}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
        {grade === 10 && CHAPTERS.map(c => {
          const list = shown.filter(l => l.chapter === c.key);
          if (!list.length) return null;
          return (
            <div key={c.key} className="mb-3">
              <p className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wide text-slate-600">{c.titleVi}</p>
              <ul>
                {list.map(l => {
                  const cur = l.id === currentId;
                  return (
                    <li key={l.id}>
                      <a ref={cur ? curRef : undefined} href={hrefFor('topic_detail', { topicId: l.id })}
                        aria-current={cur ? 'page' : undefined}
                        className={`flex items-start gap-2 rounded-md px-2 py-1.5 text-[13px] leading-snug ${cur ? 'bg-teal-700 font-bold text-white' : 'text-slate-700 hover:bg-teal-50 hover:text-teal-900'}`}>
                        <span className="min-w-0 flex-1">{l.titleVi}</span>
                        {isViewed(l.id) && <Check className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${cur ? 'text-white' : 'text-teal-700'}`} aria-label="Đã xem" />}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </nav>
  );
};
