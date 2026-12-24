import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, Volume2 } from 'lucide-react';
import { hrefFor } from '../hooks/useNavigation';
import { ENGLISH_BIO_TERMS } from '../data/englishBioData';
import { khongDau, timBai } from '../lib/kho-bai';
import { speakEnglish } from '../utils/speech';
import { AnhMoHinh } from './TieuBan';

const GOI_Y = ['quang hợp', 'virus', 'DNA', 'tuần hoàn', 'giảm phân', 'hệ sinh thái'];

/** Tìm nhanh bài học và thuật ngữ của cả ba khối; mở bằng nút kính lúp hoặc phím / */
export const TimKiem: React.FC<{ mo: boolean; dong: () => void }> = ({ mo, dong }) => {
  const [q, setQ] = useState('');
  const [i, setI] = useState(0);
  const o = useRef<HTMLInputElement>(null);
  const hop = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mo) return;
    setQ(''); setI(0);
    const truoc = document.activeElement as HTMLElement | null;
    const t = setTimeout(() => o.current?.focus(), 20);
    document.body.style.overflow = 'hidden';
    return () => { clearTimeout(t); document.body.style.overflow = ''; truoc?.focus?.(); };
  }, [mo]);

  const bai = useMemo(() => (q.trim() ? timBai(q).slice(0, 8) : []), [q]);
  const tu = useMemo(() => {
    const n = khongDau(q.trim());
    if (n.length < 2) return [];
    const diem = (t: (typeof ENGLISH_BIO_TERMS)[number]) => {
      const a = khongDau(t.englishTerm), v = khongDau(t.vietnameseMeaning);
      return a === n || v === n ? 3 : a.startsWith(n) || v.startsWith(n) ? 2 : a.includes(n) || v.includes(n) ? 1 : 0;
    };
    return ENGLISH_BIO_TERMS.map(t => [t, diem(t)] as const).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]);
  }, [q]);
  useEffect(() => { setI(0); }, [q]);
  if (!mo) return null;

  const mo1 = (id: string) => { window.location.hash = hrefFor('topic_detail', { topicId: id }).slice(1); dong(); };
  const phim = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); dong(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setI(x => Math.min(bai.length - 1, x + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setI(x => Math.max(0, x - 1)); }
    else if (e.key === 'Enter' && bai[i] && document.activeElement === o.current) { e.preventDefault(); mo1(bai[i].id); }
    else if (e.key === 'Tab') {
      const f = hop.current?.querySelectorAll<HTMLElement>('input,button,a[href]');
      if (!f?.length) return;
      const dau = f[0], cuoi = f[f.length - 1];
      if (e.shiftKey && document.activeElement === dau) { e.preventDefault(); cuoi.focus(); }
      else if (!e.shiftKey && document.activeElement === cuoi) { e.preventDefault(); dau.focus(); }
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-teal-950/60 sm:px-4 sm:pt-[10vh]" onPointerDown={e => { if (e.target === e.currentTarget) dong(); }}>
      <div ref={hop} role="dialog" aria-modal="true" aria-label="Tìm bài học và thuật ngữ" onKeyDown={phim}
        className="mx-auto flex h-full max-w-2xl flex-col overflow-hidden bg-white sm:h-auto sm:max-h-[75vh] sm:rounded-xl">
        <div className="flex items-center gap-3 border-b border-slate-200 px-4">
          <Search className="h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
          <input ref={o} value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm bài học hoặc thuật ngữ"
            className="h-14 min-w-0 flex-1 bg-transparent text-lg text-slate-900 placeholder:text-slate-500" style={{ boxShadow: 'none', outline: 'none' }}
            aria-label="Từ cần tìm" autoComplete="off" enterKeyHint="go" />
          <button onClick={dong} className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100" aria-label="Đóng tìm kiếm"><X className="h-5 w-5" /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          {!q.trim() && (
            <div className="p-2">
              <p className="text-sm text-slate-600">Thử tìm:</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {GOI_Y.map(g => <button key={g} onClick={() => { setQ(g); o.current?.focus(); }} className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-800 hover:bg-teal-100">{g}</button>)}
              </div>
            </div>
          )}
          {q.trim() && !bai.length && !tu.length && (
            <p className="p-4 text-slate-600">Không có bài hay thuật ngữ nào chứa “{q}”. Thử từ ngắn hơn, ví dụ “màng” hoặc “enzyme”.</p>
          )}
          {bai.length > 0 && (
            <ul aria-label="Bài học">
              {bai.map((b, k) => (
                <li key={b.id}>
                  <a href={hrefFor('topic_detail', { topicId: b.id })} onClick={dong} onMouseEnter={() => setI(k)}
                    className={`flex items-center gap-3 rounded-lg p-2 ${k === i ? 'bg-teal-50' : ''}`}>
                    <span className="khay block h-14 w-[74px] shrink-0 overflow-hidden p-1"><AnhMoHinh modelId={b.modelId} /></span>
                    <span className="min-w-0">
                      <span className="block font-semibold leading-snug text-slate-900">{b.ten}</span>
                      <span className="block text-sm text-slate-600">Sinh học {b.grade}, bài {b.lesson}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
          {tu.length > 0 && (
            <div className="mt-2 border-t border-slate-200 pt-2">
              <p className="px-2 py-1 text-sm font-semibold text-slate-600">Thuật ngữ</p>
              <ul>
                {tu.map(t => (
                  <li key={t.id} className="flex items-center gap-3 rounded-lg px-2 py-1.5">
                    <button onClick={() => speakEnglish(t.englishTerm)} aria-label={`Nghe ${t.englishTerm}`} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-teal-700 hover:bg-teal-50"><Volume2 className="h-5 w-5" /></button>
                    <span className="min-w-0"><span className="font-semibold text-slate-900">{t.englishTerm}</span> <span className="ipa text-sm text-slate-600">{t.pronunciation}</span><span className="block text-sm text-slate-600">{t.vietnameseMeaning}</span></span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
