import React from 'react';
import { GeneticsTopic, TopicStatus } from '../types/genetics';
import { hrefFor } from '../hooks/useNavigation';
import { ProgressBar } from './ProgressBar';
import { getChapter } from '../data/bio10';
import { Dna, Clock, Sparkles, ChevronRight, Lock, CheckCircle2, Play } from 'lucide-react';

interface TopicCardProps {
  topic: GeneticsTopic;
  status?: TopicStatus;
  progressPercent?: number;
}

export const TopicCard: React.FC<TopicCardProps> = ({
  topic,
  status = 'available',
  progressPercent = 0,
}) => {

  const isLocked = status === 'locked';
  const isCompleted = status === 'completed' || status === 'mastered';

  const getStatusBadge = () => {
    switch (status) {
      case 'mastered':
        return <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-emerald-600" /> Thành thạo</span>;
      case 'completed':
        return <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-sky-600" /> Hoàn thành</span>;
      case 'in_progress':
        return <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1"><Play className="h-3 w-3 text-amber-600" /> Đang học ({progressPercent}%)</span>;
      case 'locked':
        return <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1"><Lock className="h-3 w-3 text-slate-400" /> Chưa mở khóa</span>;
      default:
        return <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">Sẵn sàng học</span>;
    }
  };

  return (
    <div
      className={`group relative flex flex-col justify-between rounded-lg border p-5 transition-all duration-200 ${
        isLocked
          ? 'border-slate-200 bg-slate-50/60 opacity-60'
          : 'border-slate-200 bg-white hover:border-teal-600'
      }`}
    >
      <div>
        {/* Header Metadata */}
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="font-mono text-sky-600 font-extrabold">{getChapter(topic.module).key === 'mo_dau' ? 'Mở đầu' : getChapter(topic.module).titleVi.split('.')[0]}</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="font-medium text-slate-600">{topic.lesson ? `Bài ${topic.lesson}` : getChapter(topic.module).titleVi}</span>
          </div>
          <div>{getStatusBadge()}</div>
        </div>

        {/* Title */}
        <h3 className="text-base font-extrabold text-slate-900 group-hover:text-sky-600 transition-colors">
          {topic.titleVi}
        </h3>
        <p className="text-xs font-semibold text-sky-600/90 font-mono mt-0.5">
          {topic.titleEn}
        </p>

        {/* Description */}
        <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
          {topic.descriptionVi}
        </p>

        {/* Key Concepts */}
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {topic.keyConcepts.slice(0, 3).map((concept, idx) => (
            <span
              key={idx}
              className="text-[11px] text-slate-500 border border-slate-200 px-2 py-0.5 rounded"
            >
              {concept}
            </span>
          ))}
          {topic.keyConcepts.length > 3 && (
            <span className="text-[11px] text-slate-400 font-medium self-center">
              +{topic.keyConcepts.length - 3}
            </span>
          )}
        </div>
      </div>

      {/* Footer Info & Action */}
      <div className="mt-5 pt-3.5 border-t border-slate-100">
        {!isLocked && (
          <div className="mb-3">
            <ProgressBar value={progressPercent} color={isCompleted ? 'emerald' : 'cyan'} height="sm" />
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 font-medium text-slate-600">
              <Clock className="h-3.5 w-3.5 text-sky-500" />
              <span>{topic.estimatedMinutes}p</span>
            </span>
            <span className="flex items-center gap-1 text-slate-500 font-mono">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              <span>+{topic.xpReward} XP</span>
            </span>
          </div>

          <a
            href={isLocked ? undefined : hrefFor('topic_detail', { topicId: topic.id })}
            aria-disabled={isLocked}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-all ${
              isLocked
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-teal-700 hover:bg-teal-800 text-white'
            }`}
          >
            <span>{isCompleted ? 'Ôn tập' : progressPercent > 0 ? 'Tiếp tục' : 'Bắt đầu'}</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
