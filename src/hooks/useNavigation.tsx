import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

export type AppView =
  | 'landing'
  | 'login'
  | 'register'
  | 'student_dashboard'
  | 'teacher_dashboard'
  | 'admin_dashboard'
  | 'knowledge_map'
  | 'topic_detail'
  | 'english_bio'
  | 'bio_bot'
  | 'challenges'
  | 'live_battle'
  | 'student_assignments'
  | 'model_sources';

/** Link hash thật cho một màn hình (copy/mở tab mới được) */
export function hrefFor(view: AppView, params?: { topicId?: string; tab?: string }): string {
  if (view === 'topic_detail' && params?.topicId) {
    return `#/topic_detail/${params.topicId}/${params.tab || 'interactive'}`;
  }
  return `#/${view}`;
}

interface NavigationContextType {
  currentView: AppView;
  selectedTopicId: string | null;
  selectedTab?: string;
  navigate: (view: AppView, params?: { topicId?: string; tab?: string }) => void;
  openTopic: (topicId: string, tab?: string) => void;
  isJoinClassOpen: boolean;
  openJoinClassModal: () => void;
  closeJoinClassModal: () => void;
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

export const NavigationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentView, setCurrentView] = useState<AppView>('landing');
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>('dna');
  const [selectedTab, setSelectedTab] = useState<string | undefined>('interactive');
  const [isJoinClassOpen, setIsJoinClassOpen] = useState(false);

  // Vị trí cuộn: bấm liên kết sang trang khác thì về đầu trang; bấm Quay lại thì về đúng chỗ đang xem
  const cuon = useRef<{ khoa: string; vi: Record<string, number>; bam: number }>({ khoa: '', vi: {}, bam: 0 });
  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    const khoaTrang = () => window.location.hash.replace(/^#\/?/, '').split('/').slice(0, 2).join('/') || 'landing';
    cuon.current.khoa = khoaTrang();
    let cho = 0;
    const ghi = () => { if (!cho) cho = requestAnimationFrame(() => { cho = 0; if (khoaTrang() === cuon.current.khoa) cuon.current.vi[cuon.current.khoa] = window.scrollY; }); };
    const bam = (e: MouseEvent) => { if ((e.target as Element)?.closest?.('a[href^="#/"]')) cuon.current.bam = Date.now(); };
    const doi = () => {
      const moi = khoaTrang(), c = cuon.current, doBam = Date.now() - c.bam < 900;
      c.bam = 0;
      if (moi === c.khoa) return;
      c.khoa = moi;
      const y = doBam ? 0 : c.vi[moi] || 0;
      window.scrollTo(0, 0);
      // Trang tải chậm: chờ đủ chiều cao rồi mới trả về chỗ cũ
      if (y) { let n = 0; const thu = () => { if (cuon.current.khoa !== moi) return; window.scrollTo(0, y); if (Math.abs(window.scrollY - y) > 4 && n++ < 40) setTimeout(thu, 50); }; setTimeout(thu, 30); }
    };
    window.addEventListener('scroll', ghi, { passive: true });
    document.addEventListener('click', bam, true);
    window.addEventListener('hashchange', doi);
    return () => { window.removeEventListener('scroll', ghi); document.removeEventListener('click', bam, true); window.removeEventListener('hashchange', doi); };
  }, []);

  // Sync hash routing for browser back/forward and bookmarking
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace(/^#\/?/, '');
      if (!hash) {
        setCurrentView('landing');
        return;
      }
      const parts = hash.split('/');
      const view = parts[0] as AppView;
      const validViews: AppView[] = [
        'landing',
        'login',
        'register',
        'student_dashboard',
        'teacher_dashboard',
        'admin_dashboard',
        'knowledge_map',
        'topic_detail',
        'english_bio',
        'bio_bot',
        'challenges',
        'live_battle',
        'student_assignments',
        'model_sources',
      ];
      if (validViews.includes(view)) {
        setCurrentView(view);
        if (view === 'topic_detail' && parts[1]) {
          setSelectedTopicId(parts[1]);
          if (parts[2]) {
            setSelectedTab(parts[2] === 'explore' ? 'interactive' : parts[2]);
          } else {
            setSelectedTab('interactive');
          }
        }
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = (view: AppView, params?: { topicId?: string; tab?: string }) => {
    setCurrentView(view);
    if (params?.topicId) {
      setSelectedTopicId(params.topicId);
    }
    if (params?.tab) {
      setSelectedTab(params.tab === 'explore' ? 'interactive' : params.tab);
    }
    let newHash: string = view;
    if (view === 'topic_detail' && (params?.topicId || selectedTopicId)) {
      const effectiveTab = (params?.tab || selectedTab || 'interactive') === 'explore' ? 'interactive' : (params?.tab || selectedTab || 'interactive');
      newHash = `topic_detail/${params?.topicId || selectedTopicId}/${effectiveTab}`;
    }
    cuon.current.bam = Date.now();
    window.location.hash = `#/${newHash}`;
  };

  const openTopic = (topicId: string, tab: string = 'interactive') => {
    const targetTab = tab === 'explore' ? 'interactive' : tab;
    setSelectedTopicId(topicId);
    setSelectedTab(targetTab);
    navigate('topic_detail', { topicId, tab: targetTab });
  };

  const openJoinClassModal = () => setIsJoinClassOpen(true);
  const closeJoinClassModal = () => setIsJoinClassOpen(false);

  return (
    <NavigationContext.Provider
      value={{
        currentView,
        selectedTopicId,
        selectedTab,
        navigate,
        openTopic,
        isJoinClassOpen,
        openJoinClassModal,
        closeJoinClassModal,
      }}
    >
      {children}
    </NavigationContext.Provider>
  );
};

export const useNavigation = () => {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error('useNavigation must be used within NavigationProvider');
  }
  return context;
};
