import React from 'react';
import { useNavigation, hrefFor } from '../hooks/useNavigation';
import { useAuth } from '../hooks/useAuth';
import { Home, BookOpen, Swords, Sparkles, Bot, User, FileText } from 'lucide-react';

export const BottomNavigation: React.FC = () => {
  const { currentView, selectedTab } = useNavigation();
  const { role } = useAuth();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-slate-200 px-0.5 py-1.5 flex items-stretch shadow-lg">
      <a
        href={hrefFor('landing')}
        className={`flex flex-1 min-w-0 flex-col items-center justify-center gap-0.5 py-1 px-0 rounded-lg text-[10px] leading-tight tracking-tight whitespace-nowrap font-medium transition-colors ${
          currentView === 'landing' ? 'text-sky-600 font-bold' : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <Home className="h-5 w-5" />
        <span>Trang chủ</span>
      </a>

      <a
        href={hrefFor('knowledge_map')}
        className={`flex flex-1 min-w-0 flex-col items-center justify-center gap-0.5 py-1 px-0 rounded-lg text-[10px] leading-tight tracking-tight whitespace-nowrap font-medium transition-colors ${
          currentView === 'knowledge_map' || currentView === 'topic_detail'
            ? 'text-sky-600 font-bold'
            : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <BookOpen className="h-5 w-5" />
        <span>Kiến thức</span>
      </a>

      <a
href={hrefFor(role === 'teacher' ? 'teacher_dashboard' : 'student_assignments')}
        className={`flex flex-1 min-w-0 flex-col items-center justify-center gap-0.5 py-1 px-0 rounded-lg text-[10px] leading-tight tracking-tight whitespace-nowrap font-medium transition-colors ${
          currentView === 'student_assignments' || (currentView === 'teacher_dashboard' && selectedTab === 'assignments')
            ? 'text-sky-600 font-bold'
            : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <FileText className="h-5 w-5" />
        <span>{role === 'teacher' ? 'Giao bài' : 'Bài tập'}</span>
      </a>

      <a
        href={hrefFor('challenges')}
        className={`flex flex-1 min-w-0 flex-col items-center justify-center gap-0.5 py-1 px-0 rounded-lg text-[10px] leading-tight tracking-tight whitespace-nowrap font-medium transition-colors ${
          currentView === 'challenges' || currentView === 'live_battle'
            ? 'text-rose-600 font-bold'
            : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <Swords className="h-5 w-5" />
        <span>Đấu trường</span>
      </a>

      <a
        href={hrefFor('english_bio')}
        className={`flex flex-1 min-w-0 flex-col items-center justify-center gap-0.5 py-1 px-0 rounded-lg text-[10px] leading-tight tracking-tight whitespace-nowrap font-medium transition-colors ${
          currentView === 'english_bio' ? 'text-amber-600 font-bold' : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <Sparkles className="h-5 w-5" />
        <span>Từ vựng</span>
      </a>

      <a
        href={hrefFor('bio_bot')}
        className={`flex flex-1 min-w-0 flex-col items-center justify-center gap-0.5 py-1 px-0 rounded-lg text-[10px] leading-tight tracking-tight whitespace-nowrap font-medium transition-colors ${
          currentView === 'bio_bot' ? 'text-emerald-600 font-bold' : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <Bot className="h-5 w-5" />
        <span>Bio-Bot</span>
      </a>

      <a
        href={hrefFor(role === 'teacher' ? 'teacher_dashboard' : 'student_dashboard')}
        className={`flex flex-1 min-w-0 flex-col items-center justify-center gap-0.5 py-1 px-0 rounded-lg text-[10px] leading-tight tracking-tight whitespace-nowrap font-medium transition-colors ${
          currentView === 'student_dashboard' || currentView === 'teacher_dashboard'
            ? 'text-purple-600 font-bold'
            : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <User className="h-5 w-5" />
        <span>{role === 'teacher' ? 'GV' : 'Học tập'}</span>
      </a>
    </nav>
  );
};
