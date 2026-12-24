import React from 'react';
import { useGeneticsTopics } from '../../data/topicsData';
import { ALL_LESSON_BY_ID as LESSON_BY_ID } from '../../data/curriculum';
import { MODEL_REGISTRY } from '../models3d/registry';
import { ModelLoader } from '../models3d/ModelLoader';
import { useAuth } from '../../hooks/useAuth';

interface TopicModelRendererProps {
  topicId: string;
}

/**
 * Hiển thị mô hình 3D song ngữ của chủ đề (bài học SGK Sinh học 10/11).
 * Bài thực hành dùng lại mô hình của bài lí thuyết liên quan.
 */
export const TopicModelRenderer: React.FC<TopicModelRendererProps> = ({ topicId }) => {
  const { topics } = useGeneticsTopics();
  const { updateProgress } = useAuth();
  const topic = topics.find(t => t.id === topicId);
  const modelId =
    (topic?.interactiveType && MODEL_REGISTRY[topic.interactiveType] && topic.interactiveType) ||
    LESSON_BY_ID[topicId]?.modelId ||
    '';

  if (!modelId) {
    return (
      <p className="khay px-6 py-10 text-slate-700">Bài này chưa có mô hình 3D. Quản trị viên chọn mô hình trong mục Quản lí chủ đề.</p>
    );
  }

  return (
    <ModelLoader
      modelId={modelId}
      onQuizFinish={(correct, total) => {
        if (total > 0) updateProgress(topicId, { interactiveCompleted: true }, correct * 4);
      }}
    />
  );
};
