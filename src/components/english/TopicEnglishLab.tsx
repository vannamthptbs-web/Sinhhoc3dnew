import React, { useMemo, useState } from 'react';
import { ENGLISH_BIO_TERMS } from '../../data/englishBioData';
import { speakEnglish, speakSequence, useVoiceGender, shuffle } from '../../utils/speech';
import { EnglishVocabQuiz } from './EnglishVocabQuiz';
import { Volume2, ChevronLeft, ChevronRight } from 'lucide-react';
import { GiongDoc } from '../GiongDoc';
import { getAnyLesson as getLesson } from '../../data/curriculum';

interface Props {
  topicId: string;
  topicTitleVi: string;
  titleEn: string;
  onQuizFinish?: (correct: number, total: number) => void;
}

/** Tab English Biology trong từng chủ đề: tóm tắt bài tiếng Anh, thẻ từ vựng, flashcard và bài luyện 4 dạng */
export const TopicEnglishLab: React.FC<Props> = ({ topicId, titleEn, onQuizFinish }) => {
  const terms = useMemo(() => ENGLISH_BIO_TERMS.filter(t => t.topicId === topicId), [topicId]);
  const lesson = getLesson(topicId);
  const summaryEn = lesson?.summaryEn || [];
  const [mode, setMode] = useState<'summary' | 'cards' | 'flash' | 'quiz'>(summaryEn.length ? 'summary' : 'cards');
  const [voice] = useVoiceGender();
  const [showVi, setShowVi] = useState(true);
  const [deck, setDeck] = useState(terms);
  const [fi, setFi] = useState(0);
  const [flipped, setFlipped] = useState(false);

  React.useEffect(() => {
    setDeck(terms);
    setFi(0);
    setFlipped(false);
  }, [terms]);

  const card = deck[fi];

  const Loa: React.FC<{ chu: string; ten: string }> = ({ chu, ten }) => (
    <button onClick={() => speakEnglish(chu, voice)} aria-label={ten} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100"><Volume2 className="h-5 w-5" /></button>
  );
  const kieu: [typeof mode, string][] = [
    ...(summaryEn.length ? [['summary', 'Tóm tắt bài'] as [typeof mode, string]] : []),
    ['cards', `Thuật ngữ (${terms.length})`], ['flash', 'Thẻ ghi nhớ'], ['quiz', 'Luyện từ'],
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
        <div className="nhom" role="group" aria-label="Cách học">{kieu.map(([k, t]) => <button key={k} aria-pressed={mode === k} onClick={() => setMode(k)}>{t}</button>)}</div>
        <GiongDoc thu={titleEn || 'Biology'} />
        {(mode === 'summary' || mode === 'cards') && (
          <label className="flex min-h-11 items-center gap-2.5 text-[15px] text-slate-800">
            <input type="checkbox" checked={showVi} onChange={e => setShowVi(e.target.checked)} className="h-5 w-5 accent-teal-700" /> Hiện tiếng Việt
          </label>
        )}
      </div>

      {mode === 'summary' && lesson && (
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl" lang="en">{lesson.titleEn}</h2>
            <button onClick={() => speakSequence(summaryEn, voice)} className="nut nut-phu"><Volume2 className="h-5 w-5" /> Nghe cả bài</button>
          </div>
          <ol className="mt-4 divide-y divide-slate-200 border-y border-slate-200">
            {summaryEn.map((en, i) => (
              <li key={i} className="flex gap-4 py-5">
                <div className="min-w-0 flex-1">
                  <p lang="en" className="text-lg leading-relaxed text-slate-900">{en}</p>
                  {showVi && lesson.core[i] && <p className="mt-1.5 text-slate-600">{lesson.core[i]}</p>}
                </div>
                <Loa chu={en} ten={`Nghe câu ${i + 1}`} />
              </li>
            ))}
          </ol>
          <p className="mt-4 text-sm text-slate-600">Bản tiếng Anh dịch từ nội dung SGK Sinh học {lesson.grade || 10}. Phiên âm theo giọng Anh – Anh.</p>
        </div>
      )}

      {mode === 'cards' && (
        <ul className="grid gap-x-10 border-t border-slate-200 xl:grid-cols-2">
          {terms.map(term => (
            <li key={term.id} className="flex gap-4 border-b border-slate-200 py-5">
              <Loa chu={term.englishTerm} ten={`Nghe ${term.englishTerm}`} />
              <div className="min-w-0 flex-1">
                <p className="text-lg leading-snug"><b lang="en" className="text-slate-900">{term.englishTerm}</b> <span className="ipa text-base text-slate-600">{term.pronunciation}</span></p>
                {showVi && <p className="font-medium text-teal-800">{term.vietnameseMeaning}</p>}
                <p lang="en" className="mt-2 text-slate-700">{term.definition}</p>
                {showVi && <p className="mt-1 text-slate-600">{term.definitionVi}</p>}
                <p className="mt-2 text-slate-700"><i lang="en">{term.exampleSentence}</i>{' '}
                  <button onClick={() => speakEnglish(term.exampleSentence, voice)} className="lien-ket whitespace-nowrap text-[15px]">Nghe câu</button></p>
              </div>
            </li>
          ))}
        </ul>
      )}

      {mode === 'flash' && card && (
        <div className="max-w-xl">
          <button onClick={() => setFlipped(f => !f)} aria-label={flipped ? 'Lật về mặt tiếng Anh' : 'Lật xem nghĩa'}
            className={`flex min-h-[260px] w-full flex-col items-center justify-center gap-2 rounded-xl p-6 text-center ${flipped ? 'bg-teal-50' : 'bg-teal-900 text-white'}`}>
            {!flipped ? <>
              <span lang="en" className="text-3xl font-bold">{card.englishTerm}</span>
              <span className="ipa text-lg text-teal-100">{card.pronunciation}</span>
              <span className="mt-3 text-sm text-teal-200">Bấm để xem nghĩa</span>
            </> : <>
              <span className="text-2xl font-bold text-teal-900">{card.vietnameseMeaning}</span>
              <span lang="en" className="text-slate-800">{card.definition}</span>
              <span className="text-slate-600">{card.definitionVi}</span>
            </>}
          </button>
          <div className="mt-4 flex items-center gap-2">
            <button onClick={() => { setFi(i => (i - 1 + deck.length) % deck.length); setFlipped(false); }} className="nut nut-phu !px-3" aria-label="Thẻ trước"><ChevronLeft className="h-5 w-5" /></button>
            <span className="min-w-14 text-center tabular-nums text-slate-700">{fi + 1}/{deck.length}</span>
            <button onClick={() => { setFi(i => (i + 1) % deck.length); setFlipped(false); }} className="nut nut-phu !px-3" aria-label="Thẻ sau"><ChevronRight className="h-5 w-5" /></button>
            <button onClick={() => speakEnglish(card.englishTerm, voice)} className="nut nut-phu ml-auto"><Volume2 className="h-5 w-5" /> Nghe</button>
            <button onClick={() => { setDeck(shuffle(terms)); setFi(0); setFlipped(false); }} className="nut nut-phu">Xáo thẻ</button>
          </div>
        </div>
      )}

      {mode === 'quiz' && <EnglishVocabQuiz terms={terms} voice={voice} count={Math.min(10, terms.length)} onFinish={onQuizFinish} />}
    </div>
  );
};
