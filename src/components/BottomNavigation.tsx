import React from 'react';
import { useNavigation, hrefFor } from '../hooks/useNavigation';
import { useAuth } from '../hooks/useAuth';
import { Home, BookOpen, Swords, Sparkles, Bot, User, FileText } from 'lucide-react';

export const BottomNavigation: React.FC = () => {
  const { currentView, selectedTab } = useNavigation();
  const { role } = useAuth();

  return (
    <nav aria-label="Điều hướng dưới" className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-300 px-0.5 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] flex items-stretch">
      <a
        href={hrefFor('landing')}
        className={`flex flex-1 min-w-0 flex-col items-center justify-center gap-0.5 py-1 px-0 rounded-lg text-[10px] leading-tight tracking-tight whitespace-nowrap font-medium transition-colors ${
          currentView === 'landing' ? 'bg-teal-50 text-teal-800 font-bold' : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <Home className="h-5 w-5" />
        <span>Trang chủ</span>
      </a>

      <a
        href={hrefFor('knowledge_map')}
        className={`flex flex-1 min-w-0 flex-col items-center justify-center gap-0.5 py-1 px-0 rounded-lg text-[10px] leading-tight tracking-tight whitespace-nowrap font-medium transition-colors ${
          currentView === 'knowledge_map' || currentView === 'topic_detail'
            ? 'bg-teal-50 text-teal-800 font-bold'
            : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <BookOpen className="h-5 w-5" />
        <span>Học liệu</span>
      </a>

      <a
href={hrefFor(role === 'teacher' ? 'teacher_dashboard' : 'student_assignments')}
        className={`flex flex-1 min-w-0 flex-col items-center justify-center gap-0.5 py-1 px-0 rounded-lg text-[10px] leading-tight tracking-tight whitespace-nowrap font-medium transition-colors ${
          currentView === 'student_assignments' || (currentView === 'teacher_dashboard' && selectedTab === 'assignments')
            ? 'bg-teal-50 text-teal-800 font-bold'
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
            ? 'bg-teal-50 text-teal-800 font-bold'
            : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <Swords className="h-5 w-5" />
        <span>Đấu trường</span>
      </a>

      <a
        href={hrefFor('english_bio')}
        className={`flex flex-1 min-w-0 flex-col items-center justify-center gap-0.5 py-1 px-0 rounded-lg text-[10px] leading-tight tracking-tight whitespace-nowrap font-medium transition-colors ${
          currentView === 'english_bio' ? 'bg-teal-50 text-teal-800 font-bold' : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <Sparkles className="h-5 w-5" />
        <span>Từ vựng</span>
      </a>

      <a
        href={hrefFor('bio_bot')}
        className={`flex flex-1 min-w-0 flex-col items-center justify-center gap-0.5 py-1 px-0 rounded-lg text-[10px] leading-tight tracking-tight whitespace-nowrap font-medium transition-colors ${
          currentView === 'bio_bot' ? 'bg-teal-50 text-teal-800 font-bold' : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <Bot className="h-5 w-5" />
        <span>Bio-Bot</span>
      </a>

      <a
        href={hrefFor(role === 'teacher' ? 'teacher_dashboard' : 'student_dashboard')}
        className={`flex flex-1 min-w-0 flex-col items-center justify-center gap-0.5 py-1 px-0 rounded-lg text-[10px] leading-tight tracking-tight whitespace-nowrap font-medium transition-colors ${
          currentView === 'student_dashboard' || currentView === 'teacher_dashboard'
            ? 'bg-teal-50 text-teal-800 font-bold'
            : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <User className="h-5 w-5" />
        <span>{role === 'teacher' ? 'GV' : 'Học tập'}</span>
      </a>
    </nav>
  );
};
