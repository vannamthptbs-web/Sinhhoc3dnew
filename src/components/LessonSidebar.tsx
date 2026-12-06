import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CHAPTERS, LESSONS } from '../data/bio10';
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

/** Mục lục 19 bài bên trái: biết đang ở chương/bài nào, tìm kiếm, đánh dấu đã xem. */
export const LessonSidebar: React.FC<{ currentId?: string }> = ({ currentId }) => {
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
  const isViewed = (id: string) => viewed.includes(id) || (userProgress[id]?.progressPercent || 0) > 0;
  return (
    <nav aria-label="Mục lục 19 bài" className="rounded-md border border-slate-300 bg-white">
      <div className="border-b border-slate-200 p-3">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-teal-800">Mục lục {LESSONS.length} bài</p>
        <label className="mt-2 flex items-center gap-2 rounded-md border border-slate-300 px-2 py-1.5">
          <Search className="h-4 w-4 shrink-0 text-slate-600" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm bài, ví dụ: tế bào, virus…"
            className="w-full min-w-0 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-500" />
        </label>
        <p className="mt-2 text-[11px] leading-snug text-slate-600">
          Số bài theo SGK nên bỏ quãng 6, 9, 11, 15, 18, 23 (bài thực hành, không có bài lý thuyết riêng).
        </p>
      </div>
      <div className="max-h-[calc(100vh-240px)] overflow-y-auto p-2">
        {shown.length === 0 && <p className="p-2 text-sm text-slate-600">Không có bài nào khớp “{q}”. <button className="font-semibold text-teal-800 underline" onClick={() => setQ('')}>Xóa tìm kiếm</button></p>}
        {CHAPTERS.map(c => {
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
