import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import React, { useState, useEffect, useRef } from 'react';
import { useNavigation, hrefFor } from '../../hooks/useNavigation';
import { useAuth } from '../../hooks/useAuth';
import { GENETICS_TOPICS, useGeneticsTopics, topicShortTitle } from '../../data/topicsData';
import {
  PracticeQuestion,
  MultipleChoiceQuestion,
  TrueFalseQuestion,
} from '../../data/practiceQuestionsData';
import {
  getPracticeQuestionsFromBank,
  subscribeToQuestionBank,
} from '../../cloud/questionBankService';
import { TopicModelRenderer } from '../../components/models/TopicModelRenderer';
import { TopicVideoLibrary } from '../../components/materials/TopicVideoLibrary';
import { TopicKnowledgeViewer } from '../../components/knowledge/TopicKnowledgeViewer';
import { TopicEnglishLab } from '../../components/english/TopicEnglishLab';
import { getAnyChapter as getChapter } from '../../data/curriculum';
import { LessonSidebar } from '../../components/LessonSidebar';
import { markLessonViewed } from '../../lib/da-xem';
import { syncProgressToGoogleSheet } from '../../services/googleSheetService';
import { AnhMoHinh } from '../../components/TieuBan';
import { KetQua, LuyenTap } from '../../components/lesson-tabs';
import type { StudentTopicProgress } from '../../types/genetics';
import { BAI_THEO_ID, KHO_BAI } from '../../lib/kho-bai';

export const TopicDetailPage: React.FC = () => {
  const { selectedTopicId, selectedTab, navigate } = useNavigation();
  const { userProgress, updateProgress, user, classes } = useAuth();

  const VALID_TABS = ['interactive', 'knowledge', 'english_bio', 'materials', 'practice', 'challenge', 'assessment'];

  // Active sub-tab (Default to 'interactive' - 1. Mô hình 3D)
  const [activeTab, setActiveTab] = useState<string>(() => {
    if (selectedTab && VALID_TABS.includes(selectedTab) && selectedTab !== 'explore') {
      return selectedTab;
    }
    return 'interactive';
  });

  const { topics } = useGeneticsTopics();
  const topic = topics.find(t => t.id === selectedTopicId) || topics[0] || GENETICS_TOPICS[0];

  // Practice questions state: loaded directly from the Teacher's Central Question Bank (Cloud Synced)
  const [practiceQuestions, setPracticeQuestions] = useState<PracticeQuestion[]>(() =>
    getPracticeQuestionsFromBank(topic.id)
  );

  // Practice runner state
  const [userAnswers, setUserAnswers] = useState<Record<string, string | boolean | number>>({});
  const [practiceFinished, setPracticeFinished] = useState(false);
  const [practiceScore, setPracticeScore] = useState(0);

  // When selected topic changes, ensure 3D Model is displayed first, load randomized questions from Central Bank
  useEffect(() => { markLessonViewed(topic.id); }, [topic.id]);
  useEffect(() => {
    if (selectedTab && VALID_TABS.includes(selectedTab) && selectedTab !== 'explore') {
      setActiveTab(selectedTab);
    } else {
      setActiveTab('interactive');
    }
  }, [topic.id, selectedTab]);
  // Chỉ đổi bộ câu khi sang bài khác: qua mục Kiến thức xem lại rồi quay về thì bài làm dở vẫn còn
  useEffect(() => {
    setPracticeQuestions(getPracticeQuestionsFromBank(topic.id));
    setUserAnswers({});
    setPracticeFinished(false);
    setPracticeScore(0);
  }, [topic.id]);

  // Subscribe to Central Question Bank updates from Firestore
  useEffect(() => {
    const unsubscribe = subscribeToQuestionBank(() => {
      // If student hasn't submitted yet, keep the questions synchronized with teacher's edits
      if (!practiceFinished && Object.keys(userAnswers).length === 0) {
        setPracticeQuestions(getPracticeQuestionsFromBank(topic.id));
      }
    });
    return () => unsubscribe();
  }, [topic.id, practiceFinished, userAnswers]);

  // Track actual learning activities for accurate progress calculation
  useEffect(() => {
    const current = userProgress[topic.id];
    if (activeTab === 'interactive' && !current?.interactiveCompleted) {
      const newPercent = Math.max(current?.progressPercent || 0, 25);
      updateProgress(topic.id, {
        interactiveCompleted: true,
        progressPercent: newPercent,
      });
    } else if (activeTab === 'knowledge' && !current?.knowledgeRead) {
      const hasInteractive = current?.interactiveCompleted;
      const newPercent = Math.max(current?.progressPercent || 0, hasInteractive ? 50 : 25);
      updateProgress(topic.id, {
        knowledgeRead: true,
        progressPercent: newPercent,
      });
    }
  }, [activeTab, topic.id]);

  const checkAnswer = (qId: string) => {
    const q = practiceQuestions.find(item => item.id === qId);
    if (!q) return false;
    const ans = userAnswers[qId];
    if (ans === undefined || ans === null) return false;

    if (q.type === 'multiple_choice') {
      return Number(ans) === (q as MultipleChoiceQuestion).correctAnswer;
    } else {
      return ans === (q as TrueFalseQuestion).correctAnswer;
    }
  };

  const handleSubmitPractice = () => {
    let correctCount = 0;
    practiceQuestions.forEach(q => {
      if (checkAnswer(q.id)) correctCount++;
    });
    setPracticeScore(correctCount);
    setPracticeFinished(true);

    // Calculate REAL, ACCURATE progress based on actual activities
    const current: Partial<StudentTopicProgress> = userProgress[topic.id] || {};
    const tong = practiceQuestions.length || 10;
    const hasInteractive = current.interactiveCompleted || activeTab === 'interactive';
    const hasKnowledge = current.knowledgeRead || activeTab === 'knowledge';
    const baseProgress = (hasInteractive ? 25 : 0) + (hasKnowledge ? 25 : 0);
    // Practice quiz is worth up to 50%
    const quizProgress = Math.round((correctCount / tong) * 50);
    const realTotalProgress = Math.min(100, baseProgress + quizProgress);

    // Grant XP proportional to performance
    updateProgress(
      topic.id,
      {
        practiceScore: Math.round((correctCount / tong) * 100),
        practiceAttempts: (current.practiceAttempts || 0) + 1,
        progressPercent: realTotalProgress,
        interactiveCompleted: hasInteractive,
        knowledgeRead: hasKnowledge,
      },
      correctCount * 15
    );

    // Sync student score and practice results directly to Google Sheet
    if (user) {
      const studentCode = user.studentCode || (user.role === 'student' ? `HS-${(user.uid || '').replace(/[^0-9]/g, '').slice(-6).padStart(6, '0')}` : 'HS-GUEST');
      const assignedClass = classes.find(c => (user.currentClassId && c.id === user.currentClassId) || (user.classIds && user.classIds.includes(c.id)));
      syncProgressToGoogleSheet({
        timestamp: new Date().toISOString(),
        studentCode,
        fullName: user.fullName || user.username || 'Học sinh',
        username: user.username || user.email || 'hocsinh',
        classCode: assignedClass?.code || 'BIO9',
        teacherCode: assignedClass?.teacherCode || user.teacherCode || 'GV-ONLINE',
        topicId: topic.id,
        topicTitle: topic.titleVi,
        activityType: 'practice_10_questions',
        score: correctCount,
        maxScore: tong,
        correctCount: correctCount,
        totalQuestions: tong,
        xpEarned: correctCount * 15,
      }).catch(err => console.warn('Failed to sync practice progress to Google Sheet:', err));
    }
  };

  // Restart practice with a brand new randomized 10-question set from the Central Question Bank
  const handleRestartPractice = () => {
    setPracticeQuestions(getPracticeQuestionsFromBank(topic.id));
    setUserAnswers({});
    setPracticeFinished(false);
    setPracticeScore(0);
  };

  // Chỉ coi là có điểm khi học sinh đã nộp bài (0 điểm mặc định không phải kết quả thật)
  const tienDoBai = userProgress[topic.id];
  const tongCau = practiceQuestions.length || 10;
  const daCoDiem = practiceFinished || !!tienDoBai?.practiceAttempts || (tienDoBai?.practiceScore || 0) > 0;
  const diemLuu = practiceFinished ? practiceScore : daCoDiem ? Math.round(((tienDoBai?.practiceScore || 0) / 100) * tongCau) : null;
  const tienDo = Math.min(100, Math.round(tienDoBai?.progressPercent || 0));
  const huyHieu = `Chuyên gia ${topicShortTitle(topic)}`;
  const coHuyHieu = tienDo >= 70 && diemLuu !== null && diemLuu >= 7;

  const bai = BAI_THEO_ID[topic.id];
  const chuong = getChapter(topic.module);
  const cungKhoi = KHO_BAI.filter(b => b.grade === (topic.grade || 10));
  const viTri = cungKhoi.findIndex(b => b.id === topic.id);
  const truoc = viTri > 0 ? cungKhoi[viTri - 1] : undefined;
  const sau = viTri >= 0 ? cungKhoi[viTri + 1] : undefined;
  const [mucLuc, setMucLuc] = useState(false);
  const [anMucLuc, setAnMucLuc] = useState(() => { try { return localStorage.getItem('anMucLuc') === '1'; } catch { return false; } });
  const dayTab = useRef<HTMLDivElement>(null);
  useEffect(() => { document.title = `${topic.titleVi} – Sinh học ${topic.grade || 10} | BIOGEN`; setMucLuc(false); }, [topic.id, topic.titleVi, topic.grade]);
  useEffect(() => {
    const d = dayTab.current, a = d?.querySelector<HTMLElement>('[aria-current="page"]');
    if (d && a) d.scrollLeft = a.offsetLeft - (d.clientWidth - a.offsetWidth) / 2;
  }, [activeTab]);

  const TABS = [
    { key: 'interactive', label: 'Mô hình 3D' },
    { key: 'knowledge', label: 'Kiến thức' },
    { key: 'english_bio', label: 'Tiếng Anh' },
    { key: 'practice', label: 'Luyện tập' },
    { key: 'materials', label: 'Video' },
    { key: 'assessment', label: 'Kết quả' },
  ];
  // Liên kết cũ tới mục "Thử thách" mở mục Luyện tập
  const tab = activeTab === 'challenge' ? 'practice' : VALID_TABS.includes(activeTab) ? activeTab : 'interactive';

  return (
    <div className={`mx-auto grid max-w-[2100px] items-start gap-x-7 px-4 sm:px-6 ${anMucLuc ? '' : 'lg:grid-cols-[236px_minmax(0,1fr)]'}`}>
      <aside className={`sticky top-16 hidden max-h-[calc(100vh-4rem)] overflow-hidden border-r border-slate-200 pb-4 pr-4 pt-5 ${anMucLuc ? '' : 'lg:block'}`}><LessonSidebar currentId={topic.id} /></aside>
      <div className="min-w-0 pb-14 pt-4 lg:pt-4">
        <div className="flex items-start justify-between gap-3">
          <p className="text-[15px] leading-snug text-slate-600">
            <a href={hrefFor('knowledge_map')} className="font-medium text-teal-800 hover:underline underline-offset-4">Sinh học {topic.grade || 10}</a>
            <span aria-hidden="true" className="px-1.5 text-slate-400">/</span><span className="sm:hidden">{chuong.titleVi.split('.')[0]}</span><span className="hidden sm:inline">{chuong.titleVi}</span>
          </p>
          <button onClick={() => { const v = !anMucLuc; setAnMucLuc(v); try { localStorage.setItem('anMucLuc', v ? '1' : ''); } catch { /* không lưu được thì thôi */ } }} aria-pressed={anMucLuc} className="hidden shrink-0 items-center gap-1.5 text-[15px] font-medium text-teal-800 underline-offset-4 hover:underline lg:inline-flex">{anMucLuc ? <PanelLeftOpen className="h-[18px] w-[18px]" aria-hidden="true" /> : <PanelLeftClose className="h-[18px] w-[18px]" aria-hidden="true" />}{anMucLuc ? 'Hiện mục lục' : 'Ẩn mục lục'}</button>
          <button onClick={() => setMucLuc(v => !v)} aria-expanded={mucLuc} className="nut nut-phu -mt-1 !min-h-10 shrink-0 !px-3 !py-1 lg:hidden">Mục lục</button>
        </div>
        {mucLuc && <div className="mt-3 rounded-xl border border-slate-200 p-4 lg:hidden"><LessonSidebar currentId={topic.id} onPick={() => setMucLuc(false)} /></div>}

        <div className="lg:mt-1 lg:flex lg:flex-wrap lg:items-baseline lg:gap-x-4">
        <h1 className="mt-2 text-[1.625rem] leading-tight sm:text-4xl sm:leading-tight lg:mt-0 lg:text-[2rem] lg:leading-tight">{topic.titleVi}</h1>
        <p className="mt-1.5 text-slate-600 lg:mt-0"><i>{topic.titleEn}</i>{bai?.trang ? <span className="hidden sm:inline">. {bai.trang}.</span> : null}</p>
        </div>

        <div className="sticky top-16 z-20 -mx-4 mt-4 lg:mt-2 border-b border-slate-200 bg-white px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
          <div ref={dayTab} className="flex gap-1 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
            {TABS.map(t => (
              <a key={t.key} href={hrefFor('topic_detail', { topicId: topic.id, tab: t.key })} onClick={() => setActiveTab(t.key)} aria-current={tab === t.key ? 'page' : undefined}
                className={`flex min-h-12 shrink-0 items-center border-b-[3px] px-3 text-base sm:px-4 ${tab === t.key ? 'border-teal-600 font-semibold text-teal-800' : 'border-transparent font-medium text-slate-600 hover:text-slate-950'}`}>
                {t.label}
              </a>
            ))}
          </div>
        </div>

        <div className={`pt-4 sm:pt-6 ${tab === 'interactive' ? 'lg:pt-4' : tab === 'materials' || tab === 'assessment' ? 'mx-auto max-w-5xl' : 'mx-auto max-w-[820px]'}`}>
          {tab === 'interactive' && <TopicModelRenderer topicId={topic.id} />}
          {tab === 'knowledge' && <TopicKnowledgeViewer topicId={topic.id} topicTitleVi={topic.titleVi} />}
          {tab === 'english_bio' && (
            <TopicEnglishLab topicId={topic.id} topicTitleVi={topic.titleVi} titleEn={topic.titleEn}
              onQuizFinish={(correct, total) => {
                const pct = Math.round((correct / Math.max(1, total)) * 100);
                const prev = userProgress[topic.id]?.englishBioScore || 0;
                updateProgress(topic.id, { englishBioScore: Math.max(prev, pct) }, correct * 5);
              }} />
          )}
          {tab === 'materials' && <TopicVideoLibrary topicId={topic.id} topicTitle={topic.titleVi} userRole={user?.role} userName={user?.fullName} onNavigateTo3D={() => navigate('topic_detail', { topicId: topic.id, tab: 'interactive' })} />}
          {tab === 'practice' && (
            <LuyenTap cau={practiceQuestions} traLoi={userAnswers} datTraLoi={(id, v) => setUserAnswers(p => ({ ...p, [id]: v }))}
              xong={practiceFinished} diem={practiceScore} dungCau={checkAnswer} nop={handleSubmitPractice} lamLai={handleRestartPractice} />
          )}
          {tab === 'assessment' && <KetQua ten={user?.fullName} tenBai={topic.titleVi} topicId={topic.id} diem={diemLuu} tong={tongCau} tienDo={tienDo} p={tienDoBai} huyHieu={huyHieu} coHuyHieu={coHuyHieu} />}
        </div>

        <nav aria-label="Bài trước và bài sau" className="mt-14 grid gap-3 border-t border-slate-200 pt-6 sm:grid-cols-2">
          {[truoc, sau].map((b, k) => b ? (
            <a key={b.id} href={hrefFor('topic_detail', { topicId: b.id })} className={`flex items-center gap-4 rounded-xl border border-slate-200 p-3 hover:border-teal-600 ${k ? 'sm:flex-row-reverse sm:text-right' : ''}`}>
              <span className="khay block h-[72px] w-24 shrink-0 overflow-hidden p-1.5"><AnhMoHinh modelId={b.modelId} /></span>
              <span className="min-w-0"><span className="block text-sm text-slate-600">{k ? 'Bài sau' : 'Bài trước'}</span><span className="block font-semibold leading-snug text-slate-900">{b.lesson}. {b.ten}</span></span>
            </a>
          ) : <span key={k} className="hidden sm:block" />)}
        </nav>
      </div>
    </div>
  );
};
