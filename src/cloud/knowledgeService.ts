import { rpc, poll } from './client';
import { TopicKnowledgeContent, TOPICS_KNOWLEDGE_BASE } from '../data/topicsKnowledgeData';
export interface CloudTopicKnowledge extends TopicKnowledgeContent {
  lastUpdatedBy?: string; lastUpdatedByName?: string; updatedAt?: string;
}
export function getLocalKnowledge(topicId: string): CloudTopicKnowledge {
  try { const saved = localStorage.getItem(`biogen10_knowledge_${topicId}`);
    if (saved) { const p = JSON.parse(saved); if (p?.sections?.length) return p; } } catch { /* bỏ qua */ }
  // Không bao giờ trả undefined: id lạ/cũ (vd 'nucleic_acid_gene' thời Gen di truyền)
  // từng làm AdminDashboard crash trắng trang khi chạm .topicId.
  return (TOPICS_KNOWLEDGE_BASE[topicId]
    ?? Object.values(TOPICS_KNOWLEDGE_BASE)[0]
    ?? { topicId, sections: [] }) as CloudTopicKnowledge;
}
export function subscribeToTopicKnowledge(topicId: string, onUpdate: (k: CloudTopicKnowledge) => void, _onError?: (e: Error) => void): () => void {
  const load = () => rpc<{ knowledge: CloudTopicKnowledge | null }>('knowledge.get', { topicId })
    .then(d => { if (d.knowledge) onUpdate(d.knowledge); }).catch(() => undefined);
  void load();
  return poll(() => void load());
}
export async function saveTopicKnowledgeToCloud(knowledge: TopicKnowledgeContent, user?: { uid: string; fullName: string }): Promise<boolean> {
  const payload = { ...knowledge, lastUpdatedBy: user?.uid, lastUpdatedByName: user?.fullName, updatedAt: new Date().toISOString() };
  try { localStorage.setItem(`biogen10_knowledge_${knowledge.topicId}`, JSON.stringify(payload)); } catch { /* bỏ qua */ }
  try { await rpc('knowledge.save', { knowledge }); return true; } catch { return false; }
}
export async function resetTopicKnowledgeToDefault(topicId: string): Promise<boolean> {
  try { localStorage.removeItem(`biogen10_knowledge_${topicId}`); } catch { /* bỏ qua */ }
  try { await rpc('knowledge.reset', { topicId }); return true; } catch { return false; }
}
