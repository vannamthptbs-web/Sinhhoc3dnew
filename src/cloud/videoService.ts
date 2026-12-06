import { rpc, poll } from './client';
import type { TopicVideoItem } from '../components/materials/TopicVideoLibrary';
export function subscribeToTopicVideos(topicId: string, onUpdate: (v: TopicVideoItem[]) => void, _onError?: (e: Error) => void): () => void {
  const load = () => rpc<{ videos: TopicVideoItem[] }>('videos.list', { topicId })
    .then(d => onUpdate(d.videos)).catch(() => onUpdate([]));
  void load();
  return poll(() => void load());
}
export async function saveVideoToCloud(video: TopicVideoItem): Promise<boolean> {
  try { await rpc('videos.save', { video }); return true; } catch { return false; }
}
export async function deleteVideoFromCloud(videoId: string): Promise<boolean> {
  try { await rpc('videos.delete', { id: videoId }); return true; } catch { return false; }
}
