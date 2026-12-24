/** Danh sách bài đã mở, lưu trên máy của học sinh; bài mở gần nhất đứng cuối */
export const VIEWED_KEY = 'biogen10_viewed_lessons';
export function markLessonViewed(id: string) {
  try {
    const cur = JSON.parse(localStorage.getItem(VIEWED_KEY) || '[]') as string[];
    if (cur[cur.length - 1] !== id) localStorage.setItem(VIEWED_KEY, JSON.stringify([...cur.filter(x => x !== id), id]));
  } catch { /* bỏ qua */ }
}
export function docDaXem(): string[] {
  try { const v = JSON.parse(localStorage.getItem(VIEWED_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
}
