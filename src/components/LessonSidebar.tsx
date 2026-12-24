import React, { useEffect, useMemo, useRef, useState } from 'react';
import { hrefFor } from '../hooks/useNavigation';
import { useAuth } from '../hooks/useAuth';
import { docDaXem } from '../lib/da-xem';
import { BAI_THEO_ID, keTheoChuong, timBai } from '../lib/kho-bai';
import { Check, Search } from 'lucide-react';
import type { Grade } from '../data/curriculum';

/** Mục lục theo khối của bài đang mở */
export const LessonSidebar: React.FC<{ currentId?: string; grade?: Grade; onPick?: () => void }> = ({ currentId, grade: gradeProp, onPick }) => {
  const grade = gradeProp || (currentId && BAI_THEO_ID[currentId]?.grade) || 10;
  const { userProgress } = useAuth();
  const [q, setQ] = useState('');
  const [viewed, setViewed] = useState<string[]>([]);
  const khung = useRef<HTMLDivElement>(null);
  const curRef = useRef<HTMLAnchorElement>(null);
  useEffect(() => { setViewed(docDaXem()); }, [currentId]);
  // Chỉ cuộn trong khung mục lục, không kéo cả trang
  useEffect(() => { const a = curRef.current, k = khung.current; if (a && k) k.scrollTop = a.offsetTop - k.clientHeight / 2; }, [currentId, grade]);
  const ke = useMemo(() => {
    if (!q.trim()) return keTheoChuong(grade);
    const co = new Set(timBai(q).map(b => b.id));
    return keTheoChuong(grade, b => co.has(b.id));
  }, [q, grade]);
  const daXem = (id: string) => viewed.includes(id) || (userProgress[id]?.progressPercent || 0) > 0;
  return (
    <nav aria-label={`Mục lục Sinh học ${grade}`}>
      <p className="font-semibold text-slate-900">Sinh học {grade}</p>
      <label className="relative mt-2 block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm bài" aria-label={`Tìm bài Sinh học ${grade}`} className="o-nhap !min-h-10 !py-1.5 !pl-9 !text-[15px]" />
      </label>
      <div ref={khung} className="relative -mx-2 mt-3 max-h-[60vh] overflow-y-auto lg:max-h-[calc(100vh-220px)]">
        {ke.length === 0 && <p className="px-2 py-3 text-[15px] text-slate-600">Không có bài nào chứa “{q}”.</p>}
        {ke.map(k => (
          <div key={k.key} className="mb-4">
            {k.phan && <p className="mb-2 border-t border-slate-200 px-2 pt-3 text-[15px] font-semibold leading-snug text-teal-800">{k.phan.so}. {k.phan.ten}</p>}
            <p className="px-2 pb-1 text-sm font-semibold leading-snug text-slate-600">{k.so ? `${k.so}. ` : ''}{k.ten}</p>
            <ul>
              {k.baiHoc.map(b => {
                const cur = b.id === currentId;
                return (
                  <li key={b.id}>
                    <a ref={cur ? curRef : undefined} href={hrefFor('topic_detail', { topicId: b.id })} onClick={onPick} aria-current={cur ? 'page' : undefined}
                      className={`flex items-start gap-2 rounded-lg px-2 py-2 text-[15px] leading-snug ${cur ? 'bg-teal-100 font-semibold text-teal-900' : 'text-slate-800 hover:bg-slate-100'}`}>
                      <span className="w-6 shrink-0 text-right tabular-nums text-slate-500">{b.lesson}</span>
                      <span className="min-w-0 flex-1">{b.ten}</span>
                      {!cur && daXem(b.id) && <Check className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-label="Đã xem" />}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
};
