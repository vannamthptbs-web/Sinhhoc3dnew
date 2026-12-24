import React, { useEffect, useMemo, useState } from 'react';
import { chaptersOfGrade, type Grade } from '../../data/curriculum';
import { ENGLISH_BIO_TERMS } from '../../data/englishBioData';
import { useAuth } from '../../hooks/useAuth';
import { hrefFor } from '../../hooks/useNavigation';
import { useGrade } from '../../lib/khoi-lop';
import { BAI_THEO_ID, khongDau } from '../../lib/kho-bai';
import { syncProgressToGoogleSheet } from '../../services/googleSheetService';
import { speakEnglish, useVoiceGender } from '../../utils/speech';
import { ChonKhoi } from '../../components/ChonKhoi';
import { GiongDoc } from '../../components/GiongDoc';
import { EnglishVocabQuiz } from '../../components/english/EnglishVocabQuiz';
import { Search, Volume2 } from 'lucide-react';

const MOI_LAN = 40;

export const EnglishBioPage: React.FC = () => {
  const { user } = useAuth();
  const [grade, setGrade] = useGrade();
  const [q, setQ] = useState('');
  const [chuong, setChuong] = useState('all');
  const [voice] = useVoiceGender();
  const [luyen, setLuyen] = useState(false);
  const [so, setSo] = useState(MOI_LAN);

  const chuongKhoi = useMemo(() => chaptersOfGrade(grade).map(c => ({ ...c, so: ENGLISH_BIO_TERMS.filter(t => t.category === c.key).length })).filter(c => c.so > 0), [grade]);
  const ds = useMemo(() => {
    const n = khongDau(q.trim());
    // Có từ khoá thì tìm trong cả ba khối; không có thì theo khối và chương đang chọn
    if (n) return ENGLISH_BIO_TERMS.filter(t => khongDau(t.englishTerm).includes(n) || khongDau(t.vietnameseMeaning).includes(n));
    const khoa = new Set(chuong === 'all' ? chuongKhoi.map(c => String(c.key)) : [chuong]);
    return ENGLISH_BIO_TERMS.filter(t => khoa.has(String(t.category)));
  }, [q, chuong, chuongKhoi]);
  useEffect(() => { setSo(MOI_LAN); }, [ds]);
  const doiKhoi = (g: Grade) => { setGrade(g); setChuong('all'); };

  const xongLuyen = (dung: number, tong: number) => {
    if (!user) return;
    const studentCode = user.studentCode || (user.role === 'student' ? `HS-${(user.uid || '').replace(/[^0-9]/g, '').slice(-6).padStart(6, '0')}` : 'HS-GUEST');
    syncProgressToGoogleSheet({
      timestamp: new Date().toISOString(), studentCode,
      fullName: user.fullName || user.username || 'Học sinh', username: user.username || 'hocsinh',
      classCode: 'BIO9', teacherCode: user.teacherCode || 'GV-ONLINE',
      topicId: 'english_bio_quiz', topicTitle: 'Thuật ngữ Sinh học tiếng Anh (English Biology)', activityType: 'english_bio',
      score: dung * 10, maxScore: tong * 10, correctCount: dung, totalQuestions: tong, xpEarned: dung * 20,
    }).catch(err => console.warn('Could not auto-sync English Bio to Google Sheet:', err));
  };

  return (
    <div className="khung pb-16 pt-8 lg:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl">Thuật ngữ Sinh học tiếng Anh</h1>
          <p className="mt-2 max-w-2xl text-lg text-slate-600">{ENGLISH_BIO_TERMS.length} từ theo từng bài trong SGK, có phiên âm Anh – Anh và câu ví dụ.</p>
        </div>
        <button onClick={() => setLuyen(v => !v)} className={`nut ${luyen ? 'nut-phu' : 'nut-chinh'}`}>{luyen ? 'Về danh sách từ' : 'Luyện 10 từ'}</button>
      </div>

      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-start">
        <ChonKhoi grade={grade} setGrade={doiKhoi} />
        <select value={chuong} onChange={e => setChuong(e.target.value)} aria-label="Chương" className="o-nhap lg:max-w-sm">
          <option value="all">Tất cả chương Sinh học {grade} ({chuongKhoi.reduce((n, c) => n + c.so, 0)} từ)</option>
          {chuongKhoi.map(c => <option key={c.key} value={c.key}>{c.titleVi} ({c.so} từ)</option>)}
        </select>
        {!luyen && (
          <label className="relative block lg:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" aria-hidden="true" />
            <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm từ tiếng Anh hoặc Việt" aria-label="Tìm thuật ngữ" className="o-nhap !pl-11" />
          </label>
        )}
        <GiongDoc />
      </div>

      {luyen ? (
        <div className="mt-8"><EnglishVocabQuiz key={`${grade}-${chuong}`} terms={ds} voice={voice} count={10} onFinish={xongLuyen} /></div>
      ) : ds.length === 0 ? (
        <div className="khay mt-8 px-6 py-12">
          <h2 className="text-xl">Không có từ nào chứa “{q.trim()}”</h2>
          <p className="mt-2 text-slate-600">Thử gõ từ gốc, ví dụ “cell” thay cho “cells”.</p>
          <button onClick={() => setQ('')} className="nut nut-phu mt-5">Xoá từ đang tìm</button>
        </div>
      ) : (
        <>
          {q.trim() && <p className="mt-8 text-slate-600">{ds.length} từ trong cả ba khối</p>}
          <ul className={`${q.trim() ? 'mt-3' : 'mt-8'} grid gap-x-10 border-t border-slate-200 lg:grid-cols-2`}>
            {ds.slice(0, so).map(t => {
              const bai = BAI_THEO_ID[t.topicId];
              return (
                <li key={t.id} className="flex gap-4 border-b border-slate-200 py-5">
                  <button onClick={() => speakEnglish(t.englishTerm, voice)} aria-label={`Nghe ${t.englishTerm}`} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100"><Volume2 className="h-5 w-5" /></button>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-lg leading-snug tracking-normal" lang="en">{t.englishTerm} <span className="ipa text-base font-normal text-slate-600">{t.pronunciation}</span></h2>
                    <p className="font-medium text-teal-800">{t.vietnameseMeaning}</p>
                    <p className="mt-2 text-slate-700">{t.definitionVi}</p>
                    <p className="mt-1 text-slate-600"><i lang="en">{t.exampleSentence}</i></p>
                    {bai && <p className="mt-2 text-sm text-slate-600">Trong bài <a className="lien-ket" href={hrefFor('topic_detail', { topicId: bai.id, tab: 'english_bio' })}>{bai.lesson}. {bai.ten}</a>, Sinh học {bai.grade}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
          {ds.length > so && (
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button onClick={() => setSo(n => n + MOI_LAN)} className="nut nut-phu">Xem thêm {Math.min(MOI_LAN, ds.length - so)} từ</button>
              <p className="text-[15px] text-slate-600">Đang hiện {so}/{ds.length} từ</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};
