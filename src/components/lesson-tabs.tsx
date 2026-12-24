import React from 'react';
import { hrefFor } from '../hooks/useNavigation';
import { formatBioFormula } from '../utils/formulaFormatter';
import type { MultipleChoiceQuestion, PracticeQuestion, TrueFalseQuestion } from '../data/practiceQuestionsData';
import type { StudentTopicProgress } from '../types/genetics';
import { Check, X } from 'lucide-react';

type TraLoi = Record<string, string | boolean | number>;

const LuaChon: React.FC<{ chu: React.ReactNode; chon: boolean; dung: boolean; cham: boolean; onClick: () => void; ten?: string }> = ({ chu, chon, dung, cham, onClick, ten }) => {
  const sai = cham && chon && !dung;
  const kieu = cham ? (dung ? 'border-teal-600 bg-teal-50 font-semibold text-teal-900' : sai ? 'border-rose-500 bg-rose-50 text-rose-900' : 'border-slate-200 bg-white text-slate-600')
    : chon ? 'border-teal-600 bg-teal-50 font-semibold text-teal-900 ring-1 ring-teal-600' : 'border-slate-300 bg-white text-slate-800 hover:border-teal-600';
  return (
    <button type="button" role="radio" aria-checked={chon} aria-label={ten} disabled={cham} onClick={onClick} style={{ opacity: 1 }}
      className={`flex min-h-12 items-center gap-3 rounded-lg border px-4 py-2.5 text-left text-base ${kieu}`}>
      <span className="flex-1">{chu}</span>
      {cham && dung && <Check className="h-5 w-5 shrink-0 text-teal-700" aria-label="Đáp án đúng" />}
      {sai && <X className="h-5 w-5 shrink-0 text-rose-600" aria-label="Em chọn sai" />}
    </button>
  );
};

/** Mục Luyện tập: 7 câu chọn đáp án và 3 câu đúng – sai, chấm cả bài một lượt */
export const LuyenTap: React.FC<{
  cau: PracticeQuestion[]; traLoi: TraLoi; datTraLoi: (id: string, v: boolean | number) => void;
  xong: boolean; diem: number; dungCau: (id: string) => boolean; nop: () => void; lamLai: () => void;
}> = ({ cau, traLoi, datTraLoi, xong, diem, dungCau, nop, lamLai }) => {
  const daLam = cau.filter(q => traLoi[q.id] !== undefined).length;
  const [nhac, setNhac] = React.useState(false);
  const dau = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => { if (xong) dau.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); setNhac(false); }, [xong]);
  if (!cau.length) return <p className="khay px-6 py-10 text-slate-600">Bài này chưa có câu luyện tập.</p>;
  const bam = () => { if (daLam < cau.length && !nhac) { setNhac(true); return; } nop(); };
  const soTn = cau.filter(q => q.type === 'multiple_choice').length;
  return (
    <div className="max-w-3xl">
      <div ref={dau} className="scroll-mt-40" aria-live="polite">
        {xong ? (
          <div className="khay flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
            <div>
              <p className="text-3xl font-bold text-slate-900">{diem}/{cau.length} câu đúng</p>
              <p className="mt-1 text-slate-600">{diem === cau.length ? 'Đúng hết. Em có thể sang bài tiếp theo.' : 'Xem giải thích ở từng câu bên dưới, rồi làm lại bộ khác.'}</p>
            </div>
            <button onClick={lamLai} className="nut nut-chinh">Làm bộ câu khác</button>
          </div>
        ) : <p className="text-lg text-slate-600">{soTn} câu chọn đáp án và {cau.length - soTn} câu đúng – sai. Làm hết rồi bấm Nộp bài để xem điểm và giải thích.</p>}
      </div>
      <ol className="mt-6 space-y-8">
        {cau.map((q, i) => (
          <li key={q.id} className="border-t border-slate-200 pt-6">
            <p className="flex gap-3 text-lg font-semibold leading-snug text-slate-900"><span className="text-slate-500">{i + 1}.</span><span>{formatBioFormula(q.question)}</span></p>
            <div role="radiogroup" aria-label={`Câu ${i + 1}`} className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {q.type === 'multiple_choice'
                ? (q as MultipleChoiceQuestion).options.map((o, k) => <LuaChon key={k} chu={formatBioFormula(o)} chon={traLoi[q.id] === k} dung={k === (q as MultipleChoiceQuestion).correctAnswer} cham={xong} onClick={() => datTraLoi(q.id, k)} />)
                : [true, false].map(v => <LuaChon key={String(v)} chu={v ? 'Đúng' : 'Sai'} chon={traLoi[q.id] === v} dung={v === (q as TrueFalseQuestion).correctAnswer} cham={xong} onClick={() => datTraLoi(q.id, v)} />)}
            </div>
            {xong && <p className="mt-3 text-slate-700">{!dungCau(q.id) && <b className="text-rose-700">{traLoi[q.id] === undefined ? 'Chưa trả lời. ' : 'Chưa đúng. '}</b>}{formatBioFormula(q.explanation)}</p>}
          </li>
        ))}
      </ol>
      {!xong && (
        <div className="sticky bottom-[60px] z-10 -mx-4 mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-200 bg-white px-4 py-3 md:bottom-0 md:mx-0 md:px-0">
          <p className="min-w-0 flex-1 text-slate-700" aria-live="polite">{nhac ? `Còn ${cau.length - daLam} câu chưa trả lời. Bấm lần nữa để nộp luôn.` : `Đã trả lời ${daLam}/${cau.length} câu`}</p>
          <button onClick={bam} disabled={daLam === 0} className="nut nut-chinh">{nhac ? 'Vẫn nộp' : 'Nộp bài'}</button>
        </div>
      )}
      {xong && <p className="mt-10 border-t border-slate-200 pt-6 text-slate-700">Muốn thử bộ câu của cả khối? <a href={hrefFor('challenges')} className="lien-ket">Vào đấu trường 15 câu</a></p>}
    </div>
  );
};

/** Mục Kết quả: chỉ ghi những gì học sinh đã thật sự làm trong bài này */
export const KetQua: React.FC<{ ten?: string; tenBai: string; topicId: string; diem: number | null; tong: number; tienDo: number; p?: StudentTopicProgress; huyHieu: string; coHuyHieu: boolean }> = ({ ten, tenBai, topicId, diem, tong, tienDo, p, huyHieu, coHuyHieu }) => {
  const toi = (tab: string) => hrefFor('topic_detail', { topicId, tab });
  const viec: { ten: string; xong: boolean; ghi: string; tab: string; nut: string }[] = [
    { ten: 'Mô hình 3D', xong: !!p?.interactiveCompleted, ghi: p?.interactiveCompleted ? 'Đã mở' : 'Chưa mở', tab: 'interactive', nut: 'Mở mô hình' },
    { ten: 'Kiến thức', xong: !!p?.knowledgeRead, ghi: p?.knowledgeRead ? 'Đã mở' : 'Chưa mở', tab: 'knowledge', nut: 'Đọc bài' },
    { ten: 'Thuật ngữ tiếng Anh', xong: (p?.englishBioScore || 0) >= 70, ghi: p?.englishBioScore ? `Đúng ${p.englishBioScore}% câu luyện từ` : 'Chưa luyện', tab: 'english_bio', nut: 'Luyện từ' },
    { ten: 'Luyện tập', xong: diem !== null && diem >= 7, ghi: diem === null ? 'Chưa làm' : `${diem}/${tong} câu đúng`, tab: 'practice', nut: diem === null ? 'Làm bài' : 'Làm lại' },
  ];
  const nhanXet = diem === null ? 'Em chưa nộp bài luyện tập nên chưa có điểm. Làm 10 câu để biết mình nắm bài tới đâu.'
    : diem >= 9 ? 'Em nắm bài rất chắc. Có thể sang bài tiếp theo.'
      : diem >= 7 ? 'Em nắm được phần lớn nội dung. Đọc lại giải thích ở các câu sai là đủ.'
        : diem >= 5 ? 'Em đã hiểu ý chính nhưng còn nhầm ở vài chỗ. Xem lại mục Kiến thức rồi làm một bộ câu khác.'
          : 'Em nên đọc lại mục Kiến thức, xem lại mô hình 3D, rồi làm lại từ đầu.';
  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl">Kết quả của {ten || 'em'}</h2>
          <p className="mt-1 text-slate-600">{tenBai}</p>
        </div>
        <button onClick={() => window.print()} className="nut nut-phu khong-in">In kết quả</button>
      </div>
      <div className="khay mt-6 p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline gap-x-8 gap-y-2">
          <p className="text-3xl font-bold text-slate-900">{diem === null ? 'Chưa có điểm' : `${diem}/${tong} câu đúng`}</p>
          <p className="text-slate-700">Hoàn thành {tienDo}% bài học</p>
        </div>
        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-label="Mức hoàn thành" aria-valuenow={tienDo} aria-valuemin={0} aria-valuemax={100}><div className="h-full rounded-full bg-amber-300" style={{ width: `${tienDo}%` }} /></div>
        <p className="mt-4 text-slate-800">{nhanXet}</p>
        <p className="mt-1 text-sm text-slate-600">Nhận xét tự động theo điểm luyện tập, không phải lời phê của giáo viên.</p>
      </div>
      <ul className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
        {viec.map(v => (
          <li key={v.ten} className="flex items-center gap-3 py-4">
            <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${v.xong ? 'bg-teal-700 text-white' : 'border-2 border-slate-300'}`}>{v.xong && <Check className="h-4 w-4" aria-label="Xong" />}</span>
            <span className="min-w-0 flex-1"><span className="block font-semibold text-slate-900">{v.ten}</span><span className="block text-sm text-slate-600">{v.ghi}</span></span>
            <a href={toi(v.tab)} className="nut nut-phu khong-in">{v.nut}</a>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-slate-700">{coHuyHieu ? <>Em đã đạt huy hiệu <b>{huyHieu}</b> của bài này.</> : <>Huy hiệu <b>{huyHieu}</b> mở khi hoàn thành từ 70% bài và đúng từ 7/10 câu.</>}</p>
    </div>
  );
};
