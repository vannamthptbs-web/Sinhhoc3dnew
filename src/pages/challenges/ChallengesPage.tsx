import React, { useState, useEffect } from 'react';
import { useNavigation } from '../../hooks/useNavigation';
import { useAuth } from '../../hooks/useAuth';
import {
  buildSoloChallenge,
  battlePoolOf,
  SoloChallengeQuestion,
  BattlePoolQuestion,
} from '../../data/challengeQuestionsData';
import type { Grade } from '../../data/curriculum';
import { formatBioFormula } from '../../utils/formulaFormatter';
import { syncProgressToGoogleSheet } from '../../services/googleSheetService';
import { Check, X } from 'lucide-react';
import { ChonKhoi } from '../../components/ChonKhoi';
import { boSoBai } from '../../lib/kho-bai';
import confetti from 'canvas-confetti';

export const ChallengesPage: React.FC = () => {
  const { user, updateProgress } = useAuth();
  const { currentView, navigate } = useNavigation();
  const [activeTab, setActiveTab] = useState<'solo_challenge' | 'live_battle'>(currentView === 'live_battle' ? 'live_battle' : 'solo_challenge');
  useEffect(() => { setActiveTab(currentView === 'live_battle' ? 'live_battle' : 'solo_challenge'); }, [currentView]);
  const [grade, setGrade] = useState<Grade>(() => {
    try { const v = Number(localStorage.getItem('biogen_grade')); return v === 11 || v === 12 ? (v as Grade) : 10; } catch { return 10; }
  });
  const [soloQuestions, setSoloQuestions] = useState<SoloChallengeQuestion[]>(() => buildSoloChallenge(grade));
  const changeGrade = (g: Grade) => {
    setGrade(g);
    try { localStorage.setItem('biogen_grade', String(g)); } catch { /* bỏ qua */ }
    setSoloQuestions(buildSoloChallenge(g));
    setSoloUserAnswers({}); setSoloSubmitted(false); setSoloCurrentIndex(0); setSoloScore(0); setSoloXpAwarded(false);
  };

  // =========================================================================
  // 1. PHẦN THỬ THÁCH ĐƠN (SOLO CHALLENGE: 15 CÂU = 10 MCQ + 5 TRUE/FALSE)
  // =========================================================================
  const [soloCurrentIndex, setSoloCurrentIndex] = useState(0);
  const [soloUserAnswers, setSoloUserAnswers] = useState<Record<string, string | boolean>>({});
  const [soloSubmitted, setSoloSubmitted] = useState(false);
  const [soloScore, setSoloScore] = useState(0);
  const [soloXpAwarded, setSoloXpAwarded] = useState(false);

  const currentSoloQuestion: SoloChallengeQuestion = soloQuestions[soloCurrentIndex];

  const handleSelectSoloMCQ = (questionId: string, optionId: 'A' | 'B' | 'C' | 'D') => {
    if (soloSubmitted) return;
    setSoloUserAnswers(prev => ({ ...prev, [questionId]: optionId }));
  };

  const handleSelectSoloTF = (questionId: string, answer: boolean) => {
    if (soloSubmitted) return;
    setSoloUserAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const handleSubmitSolo = () => {
    let correctCount = 0;
    soloQuestions.forEach(q => {
      const userAns = soloUserAnswers[q.id];
      if (userAns !== undefined && userAns === q.correctAnswer) {
        correctCount += 1;
      }
    });

    setSoloScore(correctCount);
    setSoloSubmitted(true);
    if (correctCount >= 12) confetti({ particleCount: 90, spread: 60, origin: { y: 0.6 } });

    // Award XP based on correct count (e.g. 10 XP per question + 50 bonus if >= 12)
    if (!soloXpAwarded && user) {
      const earnedXp = correctCount * 10 + (correctCount >= 12 ? 50 : 0);
      updateProgress('dna', {}, earnedXp);
      setSoloXpAwarded(true);

      // Tự động đồng bộ kết quả Đấu trường Solo lên Google Sheet (Sheet: KetQuaHocTap)
      const studentCode = user.studentCode || (user.role === 'student' ? `HS-${(user.uid || '').replace(/[^0-9]/g, '').slice(-6).padStart(6, '0')}` : 'HS-GUEST');
      syncProgressToGoogleSheet({
        timestamp: new Date().toISOString(),
        studentCode,
        fullName: user.fullName || user.username || 'Học sinh',
        username: user.username || 'hocsinh',
        classCode: (user as any).currentClassCode || (user as any).classCode || 'BIO9',
        teacherCode: (user as any).teacherCode || 'GV-ONLINE',
        topicId: 'solo_challenge',
        topicTitle: 'Đấu trường đơn solo (15 câu hỏi)',
        activityType: 'challenge_battle',
        score: correctCount,
        maxScore: 15,
        correctCount: correctCount,
        totalQuestions: 15,
        xpEarned: earnedXp,
      }).catch(err => console.warn('Could not auto-sync solo challenge to Google Sheet:', err));
    }
  };

  const handleResetSolo = () => {
    setSoloQuestions(buildSoloChallenge(grade));
    setSoloUserAnswers({});
    setSoloSubmitted(false);
    setSoloCurrentIndex(0);
    setSoloScore(0);
    setSoloXpAwarded(false);
  };

  // =========================================================================
  // 2. PHẦN THI ĐẤU (HAI NGƯỜI DÙNG CHUNG MỘT MÁY, ĐIỂM ĐẦU = 0)
  // =========================================================================
  // 2 Representative Students
  const [student1Name, setStudent1Name] = useState(
    user?.fullName || 'Bạn thứ nhất'
  );
  const [student2Name, setStudent2Name] = useState('Bạn thứ hai');

  // Battle match states
  const [battleStarted, setBattleStarted] = useState(false);
  const [battleQuestions, setBattleQuestions] = useState<BattlePoolQuestion[]>([]);
  const [battleCurrentQIndex, setBattleCurrentQIndex] = useState(0);
  const [battleTimeLeft, setBattleTimeLeft] = useState(20); // 20 seconds
  const [isBattleTimeUp, setIsBattleTimeUp] = useState(false);
  const [battleFinished, setBattleFinished] = useState(false);

  // Scores start strictly at 0
  const [teamAScore, setTeamAScore] = useState(0);
  const [teamBScore, setTeamBScore] = useState(0);

  // Answers in current round
  const [student1Answer, setStudent1Answer] = useState<'A' | 'B' | 'C' | 'D' | null>(null);
  const [student2Answer, setStudent2Answer] = useState<'A' | 'B' | 'C' | 'D' | null>(null);
  const [student1EarnedPoints, setStudent1EarnedPoints] = useState<number | null>(null);
  const [student2EarnedPoints, setStudent2EarnedPoints] = useState<number | null>(null);

  // Round history
  const [roundHistory, setRoundHistory] = useState<
    {
      qIndex: number;
      s1Answer: string | null;
      s2Answer: string | null;
      s1Points: number;
      s2Points: number;
      correctAnswer: string;
    }[]
  >([]);

  // Active question in battle
  const currentBattleQ: BattlePoolQuestion | undefined = battleQuestions[battleCurrentQIndex];

  // Helper sound effect using Web Audio API
  const playTone = (type: 'tick' | 'correct' | 'wrong' | 'timeout' | 'finish') => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'tick') {
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
        osc.start();
        osc.stop(ctx.currentTime + 0.08);
      } else if (type === 'correct') {
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } else if (type === 'wrong') {
        osc.frequency.setValueAtTime(220, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(160, ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      } else if (type === 'timeout') {
        osc.frequency.setValueAtTime(180, ctx.currentTime);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      } else if (type === 'finish') {
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.4);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
        osc.start();
        osc.stop(ctx.currentTime + 0.6);
      }
    } catch {
      // AudioContext fallback
    }
  };

  // Start battle with random questions
  const handleStartBattleMatch = () => {
    // Pick 5 to 7 random questions from pool
    const shuffled = [...battlePoolOf(grade)].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 6);

    setBattleQuestions(selected);
    setBattleCurrentQIndex(0);
    setTeamAScore(0); // STRICTLY 0 AT START
    setTeamBScore(0); // STRICTLY 0 AT START
    setBattleTimeLeft(20);
    setIsBattleTimeUp(false);
    setStudent1Answer(null);
    setStudent2Answer(null);
    setStudent1EarnedPoints(null);
    setStudent2EarnedPoints(null);
    setRoundHistory([]);
    setBattleFinished(false);
    setBattleStarted(true);

    playTone('correct');
  };

  // Countdown timer for 20 seconds
  useEffect(() => {
    if (!battleStarted || battleFinished || isBattleTimeUp) return;

    if (battleTimeLeft <= 0) {
      handleBattleTimeExpired();
      return;
    }

    const timer = setInterval(() => {
      setBattleTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleBattleTimeExpired();
          return 0;
        }
        if (prev <= 5) {
          playTone('tick');
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [battleStarted, battleFinished, isBattleTimeUp, battleTimeLeft]);

  // When 20 seconds expire
  const handleBattleTimeExpired = () => {
    setIsBattleTimeUp(true);
    playTone('timeout');

    // Rule: "hết giờ k trả lời thì 0 điểm"
    if (student1Answer === null) {
      setStudent1EarnedPoints(0);
    }
    if (student2Answer === null) {
      setStudent2EarnedPoints(0);
    }
  };

  // Rule: "thời gian trả lời 20 giây, giảm 1 giây trừ 2 điểm. hết giờ k trả lời thì 0 điểm"
  // Formula: Max base = 40 points (20s * 2). If answered at remaining T seconds: Points = T * 2.
  // (Alternatively: 100 base - (20 - T)*2). Using the direct 40 - (20 - T)*2 = 2 * T points.
  const calculatePoints = (remainingSeconds: number, isCorrect: boolean): number => {
    if (!isCorrect || remainingSeconds <= 0) return 0;
    // Điểm tối đa 40 điểm (20s * 2). Mỗi giây giảm trừ 2 điểm: Points = remainingSeconds * 2.
    return Math.max(0, remainingSeconds * 2);
  };

  // Student 1 answer action
  const handleStudent1SubmitAnswer = (opt: 'A' | 'B' | 'C' | 'D') => {
    if (!currentBattleQ || student1Answer !== null || isBattleTimeUp) return;

    setStudent1Answer(opt);
    const isCorrect = opt === currentBattleQ.correct;
    const points = calculatePoints(battleTimeLeft, isCorrect);
    setStudent1EarnedPoints(points);

    if (points > 0) {
      setTeamAScore(prev => prev + points);
      playTone('correct');
    } else {
      playTone('wrong');
    }

    // If both students have answered, end round early
    if (student2Answer !== null) {
      setIsBattleTimeUp(true);
    }
  };

  // Student 2 answer action
  const handleStudent2SubmitAnswer = (opt: 'A' | 'B' | 'C' | 'D') => {
    if (!currentBattleQ || student2Answer !== null || isBattleTimeUp) return;

    setStudent2Answer(opt);
    const isCorrect = opt === currentBattleQ.correct;
    const points = calculatePoints(battleTimeLeft, isCorrect);
    setStudent2EarnedPoints(points);

    if (points > 0) {
      setTeamBScore(prev => prev + points);
      playTone('correct');
    } else {
      playTone('wrong');
    }

    // If both students have answered, end round early
    if (student1Answer !== null) {
      setIsBattleTimeUp(true);
    }
  };

  // Move to next question in battle
  const handleNextBattleQuestion = () => {
    if (!currentBattleQ) return;

    // Record round
    setRoundHistory(prev => [
      ...prev,
      {
        qIndex: battleCurrentQIndex + 1,
        s1Answer: student1Answer,
        s2Answer: student2Answer,
        s1Points: student1EarnedPoints ?? 0,
        s2Points: student2EarnedPoints ?? 0,
        correctAnswer: currentBattleQ.correct,
      },
    ]);

    if (battleCurrentQIndex < battleQuestions.length - 1) {
      setBattleCurrentQIndex(prev => prev + 1);
      setBattleTimeLeft(20);
      setIsBattleTimeUp(false);
      setStudent1Answer(null);
      setStudent2Answer(null);
      setStudent1EarnedPoints(null);
      setStudent2EarnedPoints(null);
    } else {
      // Battle finished
      setBattleFinished(true);
      playTone('finish');
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.5 } });

      // Award XP to user if participating
      if (user) {
        updateProgress('dna', {}, 200);
      }

      // Tự động đồng bộ kết quả thi đấu đối kháng trực tiếp lên Google Sheet (Sheet: KetQuaHocTap)
      const battleTotal = battleQuestions.length || 6;
      syncProgressToGoogleSheet({
        timestamp: new Date().toISOString(),
        studentCode: 'HS-BATTLE-XANH',
        fullName: student1Name || 'Học sinh đội xanh',
        username: (student1Name || 'doixanh').toLowerCase().replace(/[^a-z0-9]/g, '') || 'doixanh',
        classCode: 'BIO9',
        teacherCode: 'GV-ONLINE',
        topicId: 'live_battle_1v1',
        topicTitle: `Đối kháng: ${student1Name} vs ${student2Name}`,
        activityType: 'challenge_battle',
        score: teamAScore,
        maxScore: battleTotal * 10,
        correctCount: Math.round(teamAScore / 10),
        totalQuestions: battleTotal,
        xpEarned: teamAScore * 2,
      }).catch(err => console.warn('Could not auto-sync battle student 1 to Google Sheet:', err));

      syncProgressToGoogleSheet({
        timestamp: new Date().toISOString(),
        studentCode: 'HS-BATTLE-DO',
        fullName: student2Name || 'Học sinh đội đỏ',
        username: (student2Name || 'doido').toLowerCase().replace(/[^a-z0-9]/g, '') || 'doido',
        classCode: 'BIO9',
        teacherCode: 'GV-ONLINE',
        topicId: 'live_battle_1v1',
        topicTitle: `Đối kháng: ${student1Name} vs ${student2Name}`,
        activityType: 'challenge_battle',
        score: teamBScore,
        maxScore: battleTotal * 10,
        correctCount: Math.round(teamBScore / 10),
        totalQuestions: battleTotal,
        xpEarned: teamBScore * 2,
      }).catch(err => console.warn('Could not auto-sync battle student 2 to Google Sheet:', err));
    }
  };

  // Keyboard shortcut listener for live buzzer battle
  useEffect(() => {
    if (!battleStarted || battleFinished) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if focus is in an input or textarea
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }

      // Next question shortcut
      if (isBattleTimeUp) {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          handleNextBattleQuestion();
        }
        return;
      }

      const key = e.key.toLowerCase();

      // Student 1 (Đội Xanh): keys 1, 2, 3, 4 or q, w, e, r
      if (key === '1' || key === 'q') handleStudent1SubmitAnswer('A');
      else if (key === '2' || key === 'w') handleStudent1SubmitAnswer('B');
      else if (key === '3' || key === 'e') handleStudent1SubmitAnswer('C');
      else if (key === '4' || key === 'r') handleStudent1SubmitAnswer('D');

      // Student 2 (Đội Đỏ): keys 7, 8, 9, 0 or u, i, o, p
      if (key === '7' || key === 'u') handleStudent2SubmitAnswer('A');
      else if (key === '8' || key === 'i') handleStudent2SubmitAnswer('B');
      else if (key === '9' || key === 'o') handleStudent2SubmitAnswer('C');
      else if (key === '0' || key === 'p') handleStudent2SubmitAnswer('D');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    battleStarted,
    battleFinished,
    isBattleTimeUp,
    student1Answer,
    student2Answer,
    battleTimeLeft,
    currentBattleQ,
    battleCurrentQIndex,
    battleQuestions.length,
  ]);

  const handleRestartBattleLobby = () => {
    setBattleStarted(false);
    setBattleFinished(false);
    setBattleQuestions([]);
    setBattleCurrentQIndex(0);
    setTeamAScore(0);
    setTeamBScore(0);
    setStudent1Answer(null);
    setStudent2Answer(null);
    setStudent1EarnedPoints(null);
    setStudent2EarnedPoints(null);
  };

  const daLam = Object.keys(soloUserAnswers).length;
  const [nhacNop, setNhacNop] = useState(false);
  const nopSolo = () => { if (daLam < soloQuestions.length && !nhacNop) { setNhacNop(true); return; } setNhacNop(false); handleSubmitSolo(); };
  const luaChonSolo: { v: string | boolean; chu: React.ReactNode }[] = !currentSoloQuestion ? []
    : currentSoloQuestion.type === 'multiple_choice' ? currentSoloQuestion.options.map(o => ({ v: o.id, chu: formatBioFormula(o.text) }))
      : [{ v: true, chu: 'Đúng' }, { v: false, chu: 'Sai' }];
  const cauDung = soloSubmitted && soloUserAnswers[currentSoloQuestion?.id] === currentSoloQuestion?.correctAnswer;

  // Hai đội dùng chung một màn hình nên màu đội phải khác hẳn nhau: xanh lá và đỏ
  const DOI = [
    { ten: student1Name, dat: setStudent1Name, nhan: student1Name || 'Đội xanh', diem: teamAScore, chon: student1Answer, duoc: student1EarnedPoints, bam: handleStudent1SubmitAnswer, phim: ['1', '2', '3', '4'], nen: 'bg-teal-50', dam: 'bg-teal-700', chu: 'text-teal-800', nut: 'border-teal-600 text-teal-900 hover:bg-teal-100', vien: 'border-teal-600' },
    { ten: student2Name, dat: setStudent2Name, nhan: student2Name || 'Đội đỏ', diem: teamBScore, chon: student2Answer, duoc: student2EarnedPoints, bam: handleStudent2SubmitAnswer, phim: ['7', '8', '9', '0'], nen: 'bg-rose-50', dam: 'bg-rose-600', chu: 'text-rose-800', nut: 'border-rose-500 text-rose-900 hover:bg-rose-100', vien: 'border-rose-500' },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-8 sm:px-6 lg:pt-12">
      <h1 className="text-3xl sm:text-4xl">Đấu trường</h1>
      <p className="mt-2 text-lg text-slate-600">Tự làm bộ 15 câu, hoặc hai bạn đấu với nhau trên cùng một máy.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <div className="nhom" role="group" aria-label="Cách chơi">
          <button aria-pressed={activeTab === 'solo_challenge'} onClick={() => navigate('challenges')}>Một mình, 15 câu</button>
          <button aria-pressed={activeTab === 'live_battle'} onClick={() => navigate('live_battle')}>Hai người đấu</button>
        </div>
        <ChonKhoi grade={grade} setGrade={changeGrade} />
      </div>

      {activeTab === 'solo_challenge' && currentSoloQuestion && (
        <div className="mt-8">
          {soloSubmitted && (
            <div className="khay mb-6 flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6" role="status">
              <div>
                <p className="text-3xl font-bold text-slate-900">{soloScore}/{soloQuestions.length} câu đúng</p>
                <p className="mt-1 text-slate-600">Bấm vào số câu để xem đáp án và giải thích.{user ? ` Em được cộng ${soloScore * 10 + (soloScore >= 12 ? 50 : 0)} XP.` : ''}</p>
              </div>
              <button onClick={handleResetSolo} className="nut nut-chinh">Làm bộ câu mới</button>
            </div>
          )}
          <ol className="flex flex-wrap gap-1.5" aria-label="Chọn câu">
            {soloQuestions.map((q, i) => {
              const co = soloUserAnswers[q.id] !== undefined, dung = soloSubmitted && soloUserAnswers[q.id] === q.correctAnswer;
              const kieu = soloSubmitted ? (dung ? 'bg-teal-700 text-white' : co ? 'bg-rose-600 text-white' : 'bg-slate-200 text-slate-700') : co ? 'bg-teal-100 text-teal-900' : 'bg-slate-100 text-slate-700 hover:bg-slate-200';
              return (
                <li key={q.id}>
                  <button onClick={() => setSoloCurrentIndex(i)} aria-current={i === soloCurrentIndex ? 'step' : undefined}
                    aria-label={`Câu ${i + 1}${soloSubmitted ? (dung ? ', đúng' : co ? ', sai' : ', chưa trả lời') : co ? ', đã trả lời' : ''}`}
                    className={`h-10 w-10 rounded-lg text-[15px] font-semibold tabular-nums ${kieu} ${i === soloCurrentIndex ? 'ring-2 ring-slate-900 ring-offset-2' : ''}`}>{i + 1}</button>
                </li>
              );
            })}
          </ol>

          <div className="mt-6 max-w-3xl">
            <p className="text-[15px] text-slate-600">Câu {soloCurrentIndex + 1}, {boSoBai(currentSoloQuestion.topicTitle)}</p>
            <p className="mt-2 text-xl font-semibold leading-snug text-slate-900">{formatBioFormula(currentSoloQuestion.question)}</p>
            <div role="radiogroup" aria-label="Phương án" className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {luaChonSolo.map(o => {
                const chon = soloUserAnswers[currentSoloQuestion.id] === o.v, la = soloSubmitted && currentSoloQuestion.correctAnswer === o.v, sai = soloSubmitted && chon && !la;
                const kieu = soloSubmitted ? (la ? 'border-teal-600 bg-teal-50 font-semibold text-teal-900' : sai ? 'border-rose-500 bg-rose-50 text-rose-900' : 'border-slate-200 text-slate-600')
                  : chon ? 'border-teal-600 bg-teal-50 font-semibold text-teal-900 ring-1 ring-teal-600' : 'border-slate-300 text-slate-800 hover:border-teal-600';
                return (
                  <button key={String(o.v)} role="radio" aria-checked={chon} disabled={soloSubmitted} style={{ opacity: 1 }}
                    onClick={() => { setNhacNop(false); if (typeof o.v === 'boolean') handleSelectSoloTF(currentSoloQuestion.id, o.v); else handleSelectSoloMCQ(currentSoloQuestion.id, o.v as 'A' | 'B' | 'C' | 'D'); }}
                    className={`flex min-h-14 items-center gap-3 rounded-lg border bg-white px-4 py-3 text-left text-base ${kieu}`}>
                    <span className="flex-1">{o.chu}</span>
                    {la && <Check className="h-5 w-5 shrink-0 text-teal-700" aria-label="Đáp án đúng" />}
                    {sai && <X className="h-5 w-5 shrink-0 text-rose-600" aria-label="Em chọn sai" />}
                  </button>
                );
              })}
            </div>
            {soloSubmitted && <p className="mt-4 text-slate-700"><b className={cauDung ? 'text-teal-800' : 'text-rose-700'}>{cauDung ? 'Đúng.' : soloUserAnswers[currentSoloQuestion.id] === undefined ? 'Chưa trả lời.' : 'Chưa đúng.'}</b> {formatBioFormula(currentSoloQuestion.explanation)}</p>}

            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-5">
              <button disabled={soloCurrentIndex === 0} onClick={() => setSoloCurrentIndex(i => i - 1)} className="nut nut-phu">Câu trước</button>
              {soloCurrentIndex < soloQuestions.length - 1 && <button onClick={() => setSoloCurrentIndex(i => i + 1)} className={`nut ${soloSubmitted || daLam === soloQuestions.length ? 'nut-phu' : 'nut-chinh'}`}>Câu sau</button>}
              {!soloSubmitted && (
                <>
                  <p className="ml-auto text-[15px] text-slate-600" aria-live="polite">{nhacNop ? `Còn ${soloQuestions.length - daLam} câu chưa trả lời.` : `Đã trả lời ${daLam}/${soloQuestions.length}`}</p>
                  <button onClick={nopSolo} disabled={daLam === 0} className={`nut ${daLam === soloQuestions.length || nhacNop ? 'nut-chinh' : 'nut-phu'}`}>{nhacNop ? 'Vẫn nộp' : 'Nộp bài'}</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'live_battle' && !battleStarted && !battleFinished && (
        <div className="mt-8 grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <form onSubmit={e => { e.preventDefault(); handleStartBattleMatch(); }}>
            <h2 className="text-2xl">Tên hai bạn đấu</h2>
            {DOI.map((d, i) => (
              <div key={d.nhan} className="mt-5">
                <label htmlFor={`doi-${i}`} className={`flex items-center gap-2 font-semibold ${d.chu}`}><span className={`h-3.5 w-3.5 rounded-full ${d.dam}`} />{d.nhan}</label>
                <input id={`doi-${i}`} value={d.ten} onChange={e => d.dat(e.target.value)} maxLength={40} autoComplete="off" className="o-nhap mt-1.5" required />
              </div>
            ))}
            <button className="nut nut-chinh mt-7 min-h-12 w-full text-base sm:w-auto sm:px-8">Bắt đầu trận đấu</button>
          </form>
          <div>
            <h2 className="text-2xl">Cách chơi</h2>
            <ul className="mt-4 list-disc space-y-2.5 pl-5 text-slate-700 marker:text-teal-600">
              <li>Hai bạn dùng chung màn hình này. Thầy cô chiếu lên thì cả lớp cùng theo dõi.</li>
              <li>Mỗi trận 6 câu lấy ngẫu nhiên trong Sinh học {grade}, mỗi câu 20 giây.</li>
              <li>Trả lời đúng càng sớm càng nhiều điểm: số giây còn lại nhân 2, cao nhất 40 điểm.</li>
              <li>Trả lời sai hoặc hết giờ được 0 điểm.</li>
              <li>Có bàn phím thì đội xanh bấm phím 1 2 3 4, đội đỏ bấm phím 7 8 9 0. Máy cảm ứng thì chạm vào nút.</li>
            </ul>
          </div>
        </div>
      )}

      {activeTab === 'live_battle' && battleStarted && !battleFinished && currentBattleQ && (
        <div className="mt-8">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-6">
            {DOI.map((d, i) => (
              <div key={d.nhan} className={`rounded-xl p-3 sm:p-4 ${d.nen} ${i ? 'order-3 text-right' : 'order-1'}`}>
                <p className={`truncate font-semibold ${d.chu}`}>{d.ten}</p>
                <p className="text-3xl font-bold tabular-nums text-slate-900 sm:text-4xl">{d.diem}</p>
                <p className="min-h-6 text-sm text-slate-700">{isBattleTimeUp ? `+${d.duoc ?? 0} điểm` : d.chon ? 'Đã trả lời' : ''}</p>
              </div>
            ))}
            <div className="order-2 text-center" role="timer" aria-label={`Còn ${battleTimeLeft} giây`}>
              <p className={`text-4xl font-bold tabular-nums sm:text-5xl ${battleTimeLeft <= 5 ? 'text-rose-600' : 'text-slate-900'}`}>{battleTimeLeft}</p>
              <p className="text-sm text-slate-600">giây</p>
            </div>
          </div>
          <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
            <div className={`h-full transition-[width] duration-1000 ease-linear ${battleTimeLeft > 5 ? 'bg-amber-300' : 'bg-rose-500'}`} style={{ width: `${(battleTimeLeft / 20) * 100}%` }} />
          </div>

          <p className="mt-7 text-[15px] text-slate-600">Câu {battleCurrentQIndex + 1}/{battleQuestions.length}, {boSoBai(currentBattleQ.topic)}</p>
          <p className="mt-2 text-2xl font-bold leading-snug text-slate-900 sm:text-3xl">{formatBioFormula(currentBattleQ.question)}</p>
          <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {currentBattleQ.options.map(o => {
              const la = isBattleTimeUp && o.id === currentBattleQ.correct;
              return (
                <li key={o.id} className={`flex min-h-14 items-center gap-3 rounded-lg border px-4 py-3 text-lg ${la ? 'border-teal-600 bg-teal-50 font-semibold text-teal-900' : 'border-slate-300 text-slate-800'}`}>
                  <b className="w-6 shrink-0">{o.id}</b><span className="flex-1">{formatBioFormula(o.text)}</span>{la && <Check className="h-6 w-6 shrink-0 text-teal-700" aria-label="Đáp án đúng" />}
                </li>
              );
            })}
          </ul>

          {isBattleTimeUp ? (
            <div className="khay mt-6 flex flex-wrap items-center gap-4 p-5" role="status">
              <p className="min-w-0 flex-1 basis-72 text-slate-800"><b>Đáp án {currentBattleQ.correct}.</b> {formatBioFormula(currentBattleQ.explanation)}</p>
              <button onClick={handleNextBattleQuestion} className="nut nut-chinh">{battleCurrentQIndex < battleQuestions.length - 1 ? 'Câu tiếp theo' : 'Xem kết quả'}</button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-6">
              {DOI.map(d => (
                <div key={d.nhan} className={`rounded-xl p-3 sm:p-4 ${d.nen}`}>
                  <p className={`truncate font-semibold ${d.chu}`}>{d.nhan}</p>
                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {(['A', 'B', 'C', 'D'] as const).map((k, j) => (
                      <button key={k} disabled={d.chon !== null} onClick={() => d.bam(k)} aria-label={`${d.nhan} chọn ${k}`}
                        className={`flex min-h-14 flex-col items-center justify-center rounded-lg border-2 text-lg font-bold ${d.chon === k ? `${d.dam} ${d.vien} text-white` : `bg-white ${d.nut}`}`} style={d.chon === k ? { opacity: 1 } : undefined}>
                        {k}<span className="hidden text-xs font-medium sm:block">phím {d.phim[j]}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'live_battle' && battleFinished && (
        <div className="mt-8 max-w-3xl">
          <h2 className="text-3xl">{teamAScore === teamBScore ? 'Hai bạn hoà nhau' : `${teamAScore > teamBScore ? student1Name : student2Name} thắng`}</h2>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-6">
            {DOI.map(d => <div key={d.nhan} className={`rounded-xl p-5 ${d.nen}`}><p className={`truncate font-semibold ${d.chu}`}>{d.ten}</p><p className="text-4xl font-bold tabular-nums text-slate-900">{d.diem} điểm</p></div>)}
          </div>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left text-[15px]">
              <thead><tr><th className="py-2 pr-3">Câu</th><th className="py-2 pr-3">Đáp án</th><th className="py-2 pr-3 text-right">{student1Name}</th><th className="py-2 text-right">{student2Name}</th></tr></thead>
              <tbody>{roundHistory.map(r => <tr key={r.qIndex}><td className="py-2 pr-3">{r.qIndex}</td><td className="py-2 pr-3">{r.correctAnswer}</td><td className="py-2 pr-3 text-right">{r.s1Points}</td><td className="py-2 text-right">{r.s2Points}</td></tr>)}</tbody>
            </table>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={handleStartBattleMatch} className="nut nut-chinh">Đấu lại</button>
            <button onClick={handleRestartBattleLobby} className="nut nut-phu">Đổi người chơi</button>
          </div>
        </div>
      )}
    </div>
  );
};
