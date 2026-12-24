import React, { useMemo, useState } from 'react';
import { EnglishTerm } from '../../types/englishBio';
import { ENGLISH_BIO_TERMS } from '../../data/englishBioData';
import { speakEnglish, shuffle, VoiceGender } from '../../utils/speech';
import { Volume2, Check, X, Headphones } from 'lucide-react';

export type QuizMode = 'en_to_vi' | 'vi_to_en' | 'def_to_term' | 'listen';

const MODE_INFO: Record<QuizMode, { label: string; hint: string }> = {
  en_to_vi: { label: 'Anh sang Việt', hint: 'Chọn nghĩa tiếng Việt' },
  vi_to_en: { label: 'Việt sang Anh', hint: 'Chọn thuật ngữ tiếng Anh' },
  def_to_term: { label: 'Đọc định nghĩa', hint: 'Đọc định nghĩa, chọn thuật ngữ' },
  listen: { label: 'Nghe', hint: 'Nghe rồi chọn thuật ngữ' },
};

interface Question {
  term: EnglishTerm;
  mode: QuizMode;
  options: string[];
  answer: string;
}

function buildQuestions(pool: EnglishTerm[], count: number, modes: QuizMode[]): Question[] {
  const picked = shuffle(pool).slice(0, Math.min(count, pool.length));
  return picked.map((term, i) => {
    const mode = modes[i % modes.length];
    const answerOf = (t: EnglishTerm) => (mode === 'en_to_vi' ? t.vietnameseMeaning : t.englishTerm);
    const answer = answerOf(term);
    // Ưu tiên phương án nhiễu cùng bài, thiếu thì lấy thêm từ toàn bộ kho
    const sameLesson = pool.filter(t => t.id !== term.id);
    const others = ENGLISH_BIO_TERMS.filter(t => t.id !== term.id && !sameLesson.includes(t));
    const distractors: string[] = [];
    for (const t of [...shuffle(sameLesson), ...shuffle(others)]) {
      const v = answerOf(t);
      if (v !== answer && !distractors.includes(v)) distractors.push(v);
      if (distractors.length === 3) break;
    }
    return { term, mode, answer, options: shuffle([answer, ...distractors]) };
  });
}

interface Props {
  terms: EnglishTerm[];
  count?: number;
  voice?: VoiceGender;
  onFinish?: (correct: number, total: number) => void;
}

export const EnglishVocabQuiz: React.FC<Props> = ({ terms, count = 10, voice = 'female', onFinish }) => {
  const [modes, setModes] = useState<QuizMode[]>(['en_to_vi', 'vi_to_en', 'def_to_term', 'listen']);
  const [seed, setSeed] = useState(0);
  const questions = useMemo(() => buildQuestions(terms, count, modes), [terms, count, modes, seed]);
  const [idx, setIdx] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);

  const restart = (newModes?: QuizMode[]) => {
    if (newModes) setModes(newModes);
    setSeed(s => s + 1);
    setIdx(0);
    setChosen(null);
    setCorrect(0);
    setDone(false);
  };

  if (questions.length < 2) {
    return <p className="khay px-6 py-10 text-slate-600">Cần ít nhất 2 thuật ngữ để tạo câu luyện. Chọn chương khác hoặc xoá từ đang tìm.</p>;
  }

  const q = questions[idx];
  const info = MODE_INFO[q.mode];

  const choose = (opt: string) => {
    if (chosen) return;
    setChosen(opt);
    if (opt === q.answer) setCorrect(c => c + 1);
    if (q.mode !== 'listen') speakEnglish(q.term.englishTerm, voice);
  };

  const next = () => {
    if (idx + 1 >= questions.length) {
      setDone(true);
      onFinish?.(correct, questions.length);
    } else {
      setIdx(i => i + 1);
      setChosen(null);
    }
  };

  if (done) {
    const pct = Math.round((correct / questions.length) * 100);
    return (
      <div className="khay max-w-2xl p-6 sm:p-8" role="status">
        <p className="text-3xl font-bold text-slate-900">{correct}/{questions.length} câu đúng</p>
        <p className="mt-2 text-slate-700">{pct >= 80 ? 'Em nhớ từ rất tốt.' : pct >= 50 ? 'Xem lại các từ còn nhầm rồi thử lần nữa.' : 'Ôn bằng thẻ ghi nhớ trước, rồi quay lại làm.'}</p>
        <button onClick={() => restart()} className="nut nut-chinh mt-5">Làm bộ câu mới</button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Dạng câu">
          {(Object.keys(MODE_INFO) as QuizMode[]).map(m => {
            const on = modes.includes(m);
            return (
              <button key={m} aria-pressed={on} onClick={() => { const nm = on ? modes.filter(x => x !== m) : [...modes, m]; if (nm.length) restart(nm); }}
                className={`min-h-10 rounded-lg border px-3 text-sm font-medium ${on ? 'border-teal-600 bg-teal-50 text-teal-900' : 'border-slate-300 text-slate-600 hover:border-slate-500'}`}>{MODE_INFO[m].label}</button>
            );
          })}
        </div>
        <p className="ml-auto text-[15px] tabular-nums text-slate-700">Câu {idx + 1}/{questions.length}, đúng {correct}</p>
      </div>

      <div className="khay mt-4 flex min-h-[170px] flex-col items-center justify-center gap-2 p-6 text-center">
        <p className="text-[15px] text-slate-600">{info.hint}</p>
        {q.mode === 'en_to_vi' && (
          <p className="flex items-center justify-center gap-3">
            <span lang="en" className="text-3xl font-bold text-slate-900">{q.term.englishTerm}</span>
            <button onClick={() => speakEnglish(q.term.englishTerm, voice)} className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-white text-teal-700" aria-label="Nghe từ này"><Volume2 className="h-5 w-5" /></button>
          </p>
        )}
        {q.mode === 'vi_to_en' && <p className="text-3xl font-bold text-slate-900">{q.term.vietnameseMeaning}</p>}
        {q.mode === 'def_to_term' && <p lang="en" className="text-lg font-medium text-slate-900">{q.term.definition}</p>}
        {q.mode === 'listen' && <button onClick={() => speakEnglish(q.term.englishTerm, voice, 0.8)} className="nut nut-chinh"><Headphones className="h-5 w-5" /> Bấm để nghe</button>}
      </div>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {q.options.map(opt => {
          const la = opt === q.answer, em = opt === chosen;
          const cls = !chosen ? 'border-slate-300 bg-white text-slate-800 hover:border-teal-600' : la ? 'border-teal-600 bg-teal-50 font-semibold text-teal-900' : em ? 'border-rose-500 bg-rose-50 text-rose-900' : 'border-slate-200 bg-white text-slate-600';
          return (
            <button key={opt} onClick={() => choose(opt)} disabled={!!chosen} style={{ opacity: 1 }} className={`flex min-h-12 items-center gap-3 rounded-lg border px-4 py-2.5 text-left text-base ${cls}`}>
              <span className="flex-1">{opt}</span>
              {chosen && la && <Check className="h-5 w-5 shrink-0 text-teal-700" aria-label="Đáp án đúng" />}
              {chosen && em && !la && <X className="h-5 w-5 shrink-0 text-rose-600" aria-label="Chưa đúng" />}
            </button>
          );
        })}
      </div>

      {chosen && (
        <div className="mt-5 border-t border-slate-200 pt-4" aria-live="polite">
          <p className="text-lg"><b lang="en">{q.term.englishTerm}</b> <span className="ipa text-base text-slate-600">{q.term.pronunciation}</span> <span className="text-slate-800">{q.term.vietnameseMeaning}</span></p>
          <p lang="en" className="mt-1 text-slate-600">{q.term.definition}</p>
          <p className="mt-1 text-slate-700"><i lang="en">{q.term.exampleSentence}</i>{' '}<button onClick={() => speakEnglish(q.term.exampleSentence, voice)} className="lien-ket text-[15px]">Nghe câu</button></p>
          <button onClick={next} className="nut nut-chinh mt-4">{idx + 1 >= questions.length ? 'Xem kết quả' : 'Câu tiếp theo'}</button>
        </div>
      )}
    </div>
  );
};
