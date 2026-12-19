import { EnglishTerm } from '../types/englishBio';
import { ALL_LESSONS as LESSONS } from './curriculum';

/**
 * Từ vựng English Biology – Sinh học 10 (KNTT).
 * Thuật ngữ và câu định nghĩa tiếng Anh là bản dịch tương ứng nội dung SGK.
 */
/** Thuật ngữ liên quan: cùng bài, ưu tiên chung từ/gốc từ, còn lại lấy các thuật ngữ kế tiếp */
function relatedOf(terms: { 0: string }[], i: number): string[] {
  const words = (s: string) => s.toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/).filter(w => w.length > 3);
  const mine = new Set(words(terms[i][0]));
  const scored = terms
    .map((t, k) => ({ name: t[0], k, score: words(t[0]).filter(w => mine.has(w) || [...mine].some(m => m.slice(0, 5) === w.slice(0, 5))).length }))
    .filter(x => x.k !== i);
  const shared = scored.filter(x => x.score > 0).sort((a, b) => b.score - a.score).map(x => x.name);
  const next = [1, 2, 3].map(d => terms[(i + d) % terms.length][0]);
  return [...new Set([...shared, ...next])].slice(0, 3);
}

export const ENGLISH_BIO_TERMS: EnglishTerm[] = LESSONS.flatMap(l =>
  l.terms.map(([en, vi, ipa, defEn, defVi, example], i) => ({
    id: `${l.id}_term_${i + 1}`,
    topicId: l.id,
    englishTerm: en,
    vietnameseMeaning: vi,
    pronunciation: ipa,
    definition: defEn,
    definitionVi: defVi,
    functionDesc: defVi,
    exampleSentence: example,
    relatedTerms: relatedOf(l.terms, i),
    category: l.chapter,
  }))
);
