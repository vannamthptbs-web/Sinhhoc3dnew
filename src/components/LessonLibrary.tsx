import React, { useMemo, useState } from 'react';
import { hrefFor } from '../hooks/useNavigation';
import { CHAPTERS, LESSONS } from '../data/bio10';
import { CHAPTERS_11, TOC_11, LESSONS_11, LESSON_11_BY_ID } from '../data/bio11';
import { CHAPTERS_12, TOC_12, LESSONS_12, LESSON_12_BY_ID } from '../data/bio12';
import { useAuth } from '../hooks/useAuth';
import { Search, Clock, Play, RotateCcw, CheckCircle2, Hourglass } from 'lucide-react';
import type { Grade } from '../data/curriculum';

/**
 * Kho học liệu BIOGEN: thanh lọc (tìm kiếm + cấp/lớp/môn/chương/loại),
 * số kết quả và lưới thẻ bài có ảnh bìa tự dựng (SVG), nhãn môn/khối,
 * thời lượng, nút Học thử. Bố cục học từ kho học liệu số phổ biến,
 * toàn bộ hình/nội dung là của BIOGEN, không sao chép tài sản bên ngoài.
 */

interface Entry {
  key: string;
  id?: string;
  grade: Grade;
  lesson: number;
  chapter: string;
  chapterTitle: string;
  titleVi: string;
  titleEn: string;
  desc: string;
  minutes?: number;
  pages?: string;
  available: boolean;
  isPractice?: boolean;
  modelId?: string;
  terms?: number;
  questions?: number;
}

const chaptersOf = (grade: Grade) => grade === 12 ? CHAPTERS_12 : grade === 11 ? CHAPTERS_11 : CHAPTERS;
const chapterTitle = (grade: Grade, key: string) =>
  chaptersOf(grade).find(c => c.key === key)?.titleVi || '';
const chapterColor = (grade: Grade, key: string) =>
  chaptersOf(grade).find(c => c.key === key)?.color || '#0f766e';

function entriesOf(grade: Grade): Entry[] {
  if (grade === 10) {
    return LESSONS.map(l => ({
      key: l.id, id: l.id, grade, lesson: l.lesson, chapter: l.chapter,
      chapterTitle: chapterTitle(10, l.chapter), titleVi: l.titleVi, titleEn: l.titleEn,
      desc: l.descriptionVi, minutes: l.minutes || 30, pages: l.pages,
      available: true, isPractice: l.isPractice, modelId: l.modelId,
      terms: l.terms.length, questions: l.mcq.length + l.tf.length,
    }));
  }
  const toc = grade === 12 ? TOC_12 : TOC_11;
  const byId = grade === 12 ? LESSON_12_BY_ID : LESSON_11_BY_ID;
  return toc.map(e => {
    const pack = e.pilotId ? byId[e.pilotId] : undefined;
    return {
      key: `b${grade}-${e.lesson}`, id: e.pilotId, grade, lesson: e.lesson, chapter: e.chapter,
      chapterTitle: chapterTitle(grade, e.chapter), titleVi: e.titleVi, titleEn: e.titleEn,
      desc: pack?.descriptionVi || `${chapterTitle(grade, e.chapter)}. Bài học đang được biên soạn theo SGK Sinh học ${grade} – Kết nối tri thức với cuộc sống.`,
      minutes: pack?.minutes, pages: pack?.pages,
      available: !!pack, isPractice: e.isPractice, modelId: pack?.modelId,
      terms: pack?.terms.length, questions: pack ? pack.mcq.length + pack.tf.length : undefined,
    };
  });
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

/** Ảnh bìa SVG tự dựng theo mô hình/chương: hình khối sinh học trừu tượng, màu tươi */
export const LessonCover: React.FC<{ entry: Entry }> = ({ entry }) => {
  const base = chapterColor(entry.grade, entry.chapter);
  const seed = entry.lesson * 37 + entry.grade * 11;
  const rnd = (i: number) => {
    const x = Math.sin(seed + i * 127.1) * 43758.5453;
    return x - Math.floor(x);
  };
  const motif = `${entry.modelId || ''} ${norm(entry.titleVi)}`;
  const gid = `g-${entry.key.replace(/[^a-z0-9]/gi, '')}`;
  return (
    <svg viewBox="0 0 400 190" className="h-full w-full" role="img" aria-label={`Hình minh họa ${entry.titleVi}`} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={base} />
          <stop offset="100%" stopColor="#0ea5a4" />
        </linearGradient>
      </defs>
      <rect width="400" height="190" fill={`url(#${gid})`} />
      {Array.from({ length: 9 }).map((_, i) => (
        <circle key={i} cx={30 + rnd(i) * 340} cy={18 + rnd(i + 20) * 155} r={5 + rnd(i + 40) * 17}
          fill="#ffffff" opacity={0.1 + rnd(i + 60) * 0.16} />
      ))}
      {motif.includes('photosynthesis') || motif.includes('quang hop') ? (
        <g>
          <path d="M200 160 C120 120 105 55 150 18 C205 45 245 95 225 160 C218 178 205 172 200 160Z" fill="#22c55e" opacity="0.95" />
          <path d="M200 158 C185 105 172 60 152 22" stroke="#bbf7d0" strokeWidth="5" fill="none" strokeLinecap="round" />
          <circle cx="305" cy="48" r="27" fill="#fbbf24" />
          <circle cx="305" cy="48" r="40" fill="#fde68a" opacity="0.35" />
          <ellipse cx="118" cy="138" rx="42" ry="24" fill="#16a34a" />
          <ellipse cx="118" cy="138" rx="26" ry="13" fill="#4ade80" />
        </g>
      ) : motif.includes('circulation') || motif.includes('tuan hoan') ? (
        <g>
          <path d="M200 158 C140 112 122 82 140 52 C156 26 192 30 200 58 C208 30 244 26 260 52 C278 82 260 112 200 158Z" fill="#f43f5e" />
          <path d="M200 62 L200 140" stroke="#fecdd3" strokeWidth="6" strokeLinecap="round" />
          <path d="M92 95 C130 70 160 105 200 82 C240 60 272 95 312 72" stroke="#38bdf8" strokeWidth="9" fill="none" strokeLinecap="round" opacity="0.9" />
          <circle cx="200" cy="88" r="17" fill="#fda4af" />
        </g>
      ) : motif.includes('neuron') || motif.includes('signalling') || motif.includes('cam ung o dong vat') ? (
        <g stroke="#fde68a" strokeWidth="7" strokeLinecap="round" fill="none">
          <path d="M118 95 L92 48 M118 95 L72 95 M118 95 L94 145 M118 95 L150 42" />
          <path d="M150 95 C205 82 245 108 300 92" stroke="#facc15" strokeWidth="11" />
        </g>
      ) : motif.includes('virus') || motif.includes('hiv') ? (
        <g>
          <circle cx="200" cy="95" r="52" fill="#a855f7" />
          <circle cx="200" cy="95" r="30" fill="#c084fc" />
          {Array.from({ length: 10 }).map((_, i) => {
            const a = (i / 10) * Math.PI * 2;
            return <g key={i}><line x1={200 + Math.cos(a) * 50} y1={95 + Math.sin(a) * 50} x2={200 + Math.cos(a) * 72} y2={95 + Math.sin(a) * 72} stroke="#e9d5ff" strokeWidth="6" strokeLinecap="round" /><circle cx={200 + Math.cos(a) * 78} cy={95 + Math.sin(a) * 78} r="10" fill="#f472b6" /></g>;
          })}
        </g>
      ) : motif.includes('mitosis') || motif.includes('meiosis') || motif.includes('chromo') ? (
        <g>
          <circle cx="165" cy="95" r="56" fill="#ffffff" opacity="0.28" />
          <circle cx="245" cy="95" r="56" fill="#ffffff" opacity="0.28" />
          <path d="M150 62 L182 128 M182 62 L150 128" stroke="#fbbf24" strokeWidth="11" strokeLinecap="round" />
          <path d="M230 62 L262 128 M262 62 L230 128" stroke="#38bdf8" strokeWidth="11" strokeLinecap="round" />
        </g>
      ) : motif.includes('microbe') || motif.includes('prokaryote') || motif.includes('bacterial') ? (
        <g>
          <rect x="118" y="62" width="165" height="66" rx="33" fill="#22c55e" transform="rotate(-14 200 95)" />
          <path d="M132 112 C105 132 88 118 66 140 M275 72 C305 52 322 70 345 48" stroke="#bbf7d0" strokeWidth="6" fill="none" strokeLinecap="round" />
          <circle cx="178" cy="88" r="15" fill="#fde68a" /><circle cx="228" cy="104" r="11" fill="#fda4af" />
        </g>
      ) : motif.includes('nuoc') || motif.includes('khoang') || motif.includes('bai tiet') || motif.includes('can bang noi moi') ? (
        <g>
          <path d="M200 22 C232 66 258 92 258 122 a58 52 0 1 1 -116 0 C142 92 168 66 200 22Z" fill="#38bdf8" />
          <ellipse cx="178" cy="122" rx="17" ry="26" fill="#bae6fd" opacity="0.85" transform="rotate(-18 178 122)" />
          <circle cx="298" cy="62" r="17" fill="#fbbf24" /><circle cx="104" cy="52" r="12" fill="#4ade80" />
        </g>
      ) : motif.includes('ho hap') ? (
        <g>
          <path d="M200 28 L200 82" stroke="#e2e8f0" strokeWidth="15" strokeLinecap="round" />
          <path d="M200 78 C168 92 150 104 138 128 M200 78 C232 92 250 104 262 128" stroke="#e2e8f0" strokeWidth="11" fill="none" strokeLinecap="round" />
          <ellipse cx="132" cy="122" rx="46" ry="52" fill="#fb7185" transform="rotate(14 132 122)" />
          <ellipse cx="268" cy="122" rx="46" ry="52" fill="#f472b6" transform="rotate(-14 268 122)" />
        </g>
      ) : motif.includes('sinh truong') || motif.includes('sinh san') || motif.includes('cam ung o thuc vat') || motif.includes('nhan giong') ? (
        <g>
          <path d="M200 172 C200 118 200 88 200 58" stroke="#16a34a" strokeWidth="10" strokeLinecap="round" />
          <path d="M200 96 C158 92 132 64 130 28 C168 34 196 58 200 96Z" fill="#22c55e" />
          <path d="M200 78 C242 74 268 46 270 12 C232 18 204 42 200 78Z" fill="#4ade80" />
          <ellipse cx="200" cy="176" rx="72" ry="13" fill="#92400e" opacity="0.75" />
          <circle cx="302" cy="52" r="24" fill="#fbbf24" />
        </g>
      ) : motif.includes('mien dich') ? (
        <g>
          <path d="M200 24 L272 52 V104 C272 142 240 164 200 178 C160 164 128 142 128 104 V52Z" fill="#0ea5e9" />
          <path d="M200 42 L254 62 V104 C254 132 230 150 200 161 C170 150 146 132 146 104 V62Z" fill="#38bdf8" />
          <path d="M168 104 L192 128 L238 76" stroke="#ffffff" strokeWidth="13" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : (
        <g>
          <ellipse cx="200" cy="95" rx="92" ry="66" fill="#ffffff" opacity="0.3" />
          <ellipse cx="200" cy="95" rx="70" ry="48" fill="#ffffff" opacity="0.32" />
          <circle cx="200" cy="95" r="30" fill="#fbbf24" />
          <circle cx="200" cy="95" r="16" fill="#f59e0b" />
          <ellipse cx="148" cy="70" rx="24" ry="13" fill="#4ade80" transform="rotate(-24 148 70)" />
          <ellipse cx="256" cy="122" rx="26" ry="14" fill="#38bdf8" transform="rotate(-18 256 122)" />
          <ellipse cx="258" cy="66" rx="20" ry="11" fill="#f472b6" transform="rotate(20 258 66)" />
        </g>
      )}
      {motif.includes('neuron') && (
        <g><circle cx="125" cy="95" r="34" fill="#f59e0b" /><circle cx="125" cy="95" r="17" fill="#b45309" />
        {[185, 228, 272].map(x => <rect key={x} x={x} y="76" width="30" height="38" rx="17" fill="#38bdf8" />)}
        <circle cx="322" cy="90" r="15" fill="#f43f5e" /><circle cx="330" cy="112" r="12" fill="#fb7185" /></g>
      )}
    </svg>
  );
};

const selectCls = 'h-10 min-w-0 flex-1 basis-[calc(50%-4px)] sm:flex-none sm:basis-auto rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-medium text-slate-700 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100';

export const LessonLibrary: React.FC<{ grade: Grade; setGrade: (g: Grade) => void }> = ({ grade, setGrade }) => {
  const { userProgress } = useAuth();
  const [q, setQ] = useState('');
  const [chapter, setChapter] = useState('all');
  const [type, setType] = useState<'all' | 'open' | 'soon' | 'practice'>('all');
  const chapters = chaptersOf(grade);
  const all = useMemo(() => entriesOf(grade), [grade]);
  const shown = useMemo(() => {
    const nq = norm(q.trim());
    return all.filter(e =>
      (chapter === 'all' || e.chapter === chapter) &&
      (type === 'all' || (type === 'open' && e.available) || (type === 'soon' && !e.available) || (type === 'practice' && e.isPractice)) &&
      (!nq || norm(`${e.titleVi} ${e.titleEn} bài ${e.lesson} ${e.chapterTitle}`).includes(nq)));
  }, [all, q, chapter, type]);
  const filtered = q.trim() !== '' || chapter !== 'all' || type !== 'all';
  const openCount = all.filter(e => e.available).length;
  const changeGrade = (g: Grade) => { setGrade(g); setChapter('all'); setType('all'); };

  return (
    <div>
      {/* Thanh lọc trên cùng */}
      <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex h-10 basis-full sm:basis-auto sm:min-w-[240px] flex-1 items-center gap-2 rounded-lg border border-slate-300 px-3 focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-100">
            <Search className="h-4 w-4 shrink-0 text-slate-500" />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm bài học, ví dụ: quang hợp, tuần hoàn, tế bào…"
              className="w-full min-w-0 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400" aria-label="Tìm kiếm bài học" />
          </label>
          <select className={selectCls} value="thpt" aria-label="Cấp học" onChange={() => undefined}>
            <option value="thpt">Cấp: THPT</option>
          </select>
          <select className={selectCls} value={grade} aria-label="Lớp" onChange={e => changeGrade(Number(e.target.value) as Grade)}>
            <option value={10}>Lớp 10</option>
            <option value={11}>Lớp 11</option>
            <option value={12}>Lớp 12</option>
          </select>
          <select className={selectCls} value="sinh" aria-label="Môn học" onChange={() => undefined}>
            <option value="sinh">Môn: Sinh học</option>
          </select>
          <select className={`${selectCls} sm:max-w-[260px]`} value={chapter} aria-label="Chương" onChange={e => setChapter(e.target.value)}>
            <option value="all">Chương: Tất cả</option>
            {chapters.map(c => <option key={c.key} value={c.key}>{c.titleVi}</option>)}
          </select>
          <select className={selectCls} value={type} aria-label="Loại học liệu" onChange={e => setType(e.target.value as typeof type)}>
            <option value="all">Loại: Tất cả</option>
            <option value="open">Đã mở · 3D song ngữ</option>
            <option value="practice">Bài thực hành</option>
            <option value="soon">Sắp có</option>
          </select>
          {filtered && (
            <button onClick={() => { setQ(''); setChapter('all'); setType('all'); }}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-teal-800 hover:bg-teal-50">
              <RotateCcw className="h-4 w-4" /> Xóa lọc
            </button>
          )}
        </div>
        {/* Tab khối lớn, rõ phân cấp */}
        <div className="mt-3 flex flex-wrap items-center gap-2" role="tablist" aria-label="Chọn khối">
          {([10, 11, 12] as Grade[]).map(g => (
            <button key={g} role="tab" aria-selected={grade === g} onClick={() => changeGrade(g)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${grade === g ? 'bg-teal-700 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-teal-50 hover:text-teal-900'}`}>
              Sinh học {g}{g === 11 ? ` · ${LESSONS_11.length}/${TOC_11.length} bài đã mở` : g === 12 ? ` · pilot ${LESSONS_12.length}/${TOC_12.length} bài` : ` · ${LESSONS.length} bài đã mở`}
            </button>
          ))}
          <p className="ml-auto text-sm font-semibold text-slate-600" aria-live="polite">
            Hiển thị <span className="text-teal-800">{shown.length}</span>/{all.length} bài
            <span className="font-normal text-slate-500"> · {openCount} bài đã mở</span>
          </p>
        </div>
      </div>

      {/* Lưới thẻ bài */}
      {shown.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <Search className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-lg font-bold text-slate-900">Không có bài nào khớp bộ lọc</h3>
          <p className="mt-1 text-sm text-slate-500">Thử đổi từ khoá hoặc xoá bộ lọc chương/loại.</p>
          <button onClick={() => { setQ(''); setChapter('all'); setType('all'); }} className="mt-5 rounded-md bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800">Xóa lọc</button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map(e => (
            <article key={e.key} className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-shadow hover:shadow-md ${e.available ? 'border-slate-200' : 'border-slate-200 opacity-90'}`}>
              <div className="relative aspect-[40/19] shrink-0">
                <LessonCover entry={e} />
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-teal-900 shadow-sm">
                  Sinh học {e.grade} · Bài {e.lesson}
                </span>
                <span className={`absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-sm ${e.available ? 'bg-teal-700 text-white' : 'bg-white/95 text-slate-500'}`}>
                  {e.available ? <><CheckCircle2 className="h-3.5 w-3.5" /> Đã mở · 3D song ngữ</> : <><Hourglass className="h-3.5 w-3.5" /> Sắp có</>}
                </span>
                {e.isPractice && <span className="absolute right-3 top-3 rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-bold text-slate-900 shadow-sm">Thực hành</span>}
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="line-clamp-1 text-[11px] font-bold uppercase tracking-wide text-teal-700" title={e.chapterTitle}>{e.chapterTitle.replace(/^(Chương \d+)\..*$/, '$1') === e.chapterTitle ? e.chapterTitle : `${e.chapterTitle.match(/^Chương \d+/)?.[0]} · Sinh học ${e.grade}`}</p>
                <h3 className="mt-1 text-[15px] font-bold leading-snug text-slate-900">{e.titleVi}</h3>
                <p className="text-xs italic text-slate-500">{e.titleEn}</p>
                <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-slate-600">{e.desc}</p>
                <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-500">
                  {e.minutes ? <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{e.minutes} phút</span> : null}
                  {e.terms ? <span>{e.terms} thuật ngữ IPA</span> : null}
                  {e.questions ? <span>{e.questions} câu luyện</span> : null}
                  {e.pages ? <span className="truncate">{e.pages}</span> : <span>SGK Sinh học {e.grade} KNTT</span>}
                </p>
                {e.available && e.id && (userProgress[e.id]?.progressPercent || 0) > 0 && (
                  <div className="mt-3">
                    <p className="flex justify-between text-[11px] font-semibold text-slate-500">
                      <span>Tiến độ của bạn</span><span className="text-teal-800">{userProgress[e.id].progressPercent}%</span>
                    </p>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={userProgress[e.id].progressPercent} aria-valuemin={0} aria-valuemax={100}>
                      <div className="h-full rounded-full bg-teal-600" style={{ width: `${Math.min(100, userProgress[e.id].progressPercent)}%` }} />
                    </div>
                  </div>
                )}
                <div className="mt-4 flex-1" />
                {e.available && e.id ? (
                  <a href={hrefFor('topic_detail', { topicId: e.id })}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-teal-800">
                    <Play className="h-4 w-4" /> {(userProgress[e.id]?.progressPercent || 0) >= 100 ? 'Ôn tập lại' : (userProgress[e.id]?.progressPercent || 0) > 0 ? 'Tiếp tục học' : 'Học thử'}
                  </a>
                ) : (
                  <span className="inline-flex w-full cursor-not-allowed items-center justify-center rounded-lg bg-slate-100 px-4 py-2.5 text-sm font-bold text-slate-400" aria-disabled="true">Sắp có</span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
