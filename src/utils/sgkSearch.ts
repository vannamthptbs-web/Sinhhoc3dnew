/**
 * Tra cứu ngoại tuyến trong nội dung SGK Sinh học 10 + pilot 11 (KNTT) đã soạn trong app.
 * Dùng cho Bio-Bot: chỉ trả lời bằng nội dung có sẵn trong bài học (kèm số trang), không tự sinh kiến thức mới.
 * Lọc theo khối: searchSgk(query, 10 | 11); bỏ trống = cả hai khối.
 */
import { LessonPack, McqTuple, shortTitle } from '../data/bio10';
import { ALL_LESSONS as LESSONS, Grade, gradeOfLesson } from '../data/curriculum';

export interface SgkChunk {
  lesson: LessonPack;
  heading: string;
  lines: string[];
  tokens: Set<string>;
}

const STOP = new Set(
  'là và của các có cho được trong với những một này đó thì mà khi như để từ theo ra vào gì sao nào bao nhiêu không hay hoặc em bạn mình hãy giúp giải thích cho biết thế nào tại vì về the of and a an is are what how why in to'.split(' ')
);

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[₀-₉]/g, c => '0123456789'['₀₁₂₃₄₅₆₇₈₉'.indexOf(c)])
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Âm tiết + cặp âm tiết liền nhau (tiếng Việt ghép từ nhiều âm tiết) */
const deaccent = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

export function tokenize(s: string): Set<string> {
  const words = normalize(s).split(' ').filter(Boolean);
  const out = new Set<string>();
  words.forEach((w, i) => {
    if (!STOP.has(w) && w.length > 1) {
      out.add(w);
      out.add(deaccent(w)); // khớp cả khi học sinh gõ không dấu
    }
    if (i < words.length - 1) {
      out.add(`${w} ${words[i + 1]}`);
      out.add(`${deaccent(w)} ${deaccent(words[i + 1])}`);
    }
  });
  return out;
}

const CHUNKS: SgkChunk[] = LESSONS.flatMap(l => {
  const list: SgkChunk[] = l.sections.map(s => {
    const lines = [
      ...(s.paragraphs || []),
      ...(s.bulletPoints || []).map(b => `• ${b}`),
      ...(s.formulaBox?.formulas || []).map(f => `▸ ${f}`),
      ...(s.highlightBox ? [`${s.highlightBox}`] : []),
    ];
    return { lesson: l, heading: s.heading, lines, tokens: tokenize(`${l.titleVi} ${s.heading} ${lines.join(' ')}`) };
  });
  list.push({
    lesson: l,
    heading: 'Kiến thức cốt lõi',
    lines: l.core.map(c => `• ${c}`),
    tokens: tokenize(`${l.titleVi} ${l.keyConcepts.join(' ')} ${l.core.join(' ')}`),
  });
  return list;
});

/** IDF: từ càng hiếm trong SGK càng có trọng số cao */
const DF = new Map<string, number>();
CHUNKS.forEach(c => c.tokens.forEach(t => DF.set(t, (DF.get(t) || 0) + 1)));
const N = CHUNKS.length;
const idf = (tok: string) => Math.log(1 + N / (DF.get(tok) || N));

function score(q: Set<string>, t: Set<string>): number {
  let s = 0;
  q.forEach(tok => {
    if (t.has(tok)) s += idf(tok) * (tok.includes(' ') ? 2 : 1);
  });
  return s;
}

/** Thuật ngữ tiếng Anh: nếu câu hỏi chứa từ tiếng Anh trong bảng thuật ngữ, trả về bài chứa thuật ngữ đó */
function matchEnglishTerm(query: string, grade?: Grade) {
  const q = ` ${normalize(query)} `;
  for (const l of LESSONS) {
    if (grade && gradeOfLesson(l) !== grade) continue;
    for (const t of l.terms) {
      const en = normalize(t[0].replace(/\(.*?\)/g, ''));
      if (en.length > 2 && q.includes(` ${en} `)) return { lesson: l, term: t };
    }
  }
  return null;
}

export function searchSgk(query: string, grade?: Grade): { chunk: SgkChunk; score: number } | null {
  const q = tokenize(query);
  const en = matchEnglishTerm(query, grade);
  if (en) {
    const vi = tokenize(en.term[1]);
    vi.forEach(v => q.add(v));
  }
  // Câu hỏi nhắc đúng tên thuật ngữ tiếng Việt (vd "plasmid", "ti thể") thì ưu tiên bài chứa thuật ngữ đó
  const qNorm = ` ${normalize(query)} `;
  const viTermLessons = new Set<string>();
  for (const l of LESSONS) {
    if (grade && gradeOfLesson(l) !== grade) continue;
    for (const t of l.terms) {
      const vi = normalize(t[1].replace(/\(.*?\)/g, ''));
      if (vi.length > 2 && qNorm.includes(` ${vi} `)) viTermLessons.add(l.id);
    }
  }
  let best: { chunk: SgkChunk; score: number } | null = null;
  const bigrams = [...q].filter(t => t.includes(' '));
  for (const c of CHUNKS) {
    if (grade && gradeOfLesson(c.lesson) !== grade) continue;
    let s = score(q, c.tokens) + (en && c.lesson.id === en.lesson.id ? 40 : 0) + (viTermLessons.has(c.lesson.id) ? 30 : 0);
    // Ưu tiên đoạn có câu định nghĩa bắt đầu bằng cụm từ được hỏi, hoặc tiêu đề mục chứa cụm từ đó
    const starts = c.lines.map(l => normalize(l));
    const head = normalize(c.heading);
    bigrams.forEach(b => {
      if (starts.some(l => l.startsWith(b))) s += 2 * idf(b);
      if (head.includes(b)) s += 3 * idf(b);
    });
    // Từ hỏi nằm ngay trong tiêu đề mục: đúng mục cần đọc
    s += 1.2 * score(q, tokenize(c.heading));
    if (!best || s > best.score) best = { chunk: c, score: s };
  }
  return best && best.score >= 6 ? best : null;
}

/** Thuật ngữ tiếng Anh liên quan tới đoạn kiến thức */
export function relatedTerms(chunk: SgkChunk, max = 4) {
  const text = normalize(chunk.lines.join(' ') + ' ' + chunk.heading);
  const hits = chunk.lesson.terms.filter(t => text.includes(normalize(t[1].replace(/\(.*?\)/g, ''))));
  return (hits.length ? hits : chunk.lesson.terms).slice(0, max);
}

/** Các dòng kiến thức trong đoạn khớp nhất với câu hỏi (giữ thứ tự gốc) */
export function relevantLines(chunk: SgkChunk, query: string, max = 4): string[] {
  const q = tokenize(query);
  const ranked = chunk.lines
    .map((line, i) => ({ line, i, s: score(q, tokenize(line)) }))
    .sort((a, b) => b.s - a.s);
  const picked = ranked.filter(r => r.s > 0).slice(0, max);
  const chosen = (picked.length ? picked : ranked.slice(0, max)).sort((a, b) => a.i - b.i);
  return chosen.map(r => r.line);
}

/**
 * Câu hỏi trắc nghiệm gợi mở, chỉ trả khi thật sự liên quan tới câu hỏi
 * (có cụm từ chung và điểm đủ cao); hỏi kiến thức thì ưu tiên nội dung bài.
 */
export function pickGuideQuestion(lesson: LessonPack, query: string): McqTuple | null {
  const q = tokenize(query);
  const GENERIC = new Set(['chức năng', 'vai trò', 'cấu tạo', 'đặc điểm', 'quá trình', 'giai đoạn', 'tế bào', 'sinh học', 'chuc nang', 'vai tro', 'cau tao', 'dac diem', 'qua trinh', 'giai doan', 'te bao', 'sinh hoc', 'hoạt động', 'hoat dong', 'có chức', 'co chuc', 'thế nào', 'the nao']);
  const qBigrams = [...q].filter(t => t.includes(' ') && !GENERIC.has(t) && !t.split(' ').some(w => STOP.has(w)));
  let best: McqTuple | null = null;
  let bestScore = 0;
  lesson.mcq.forEach(m => {
    const mt = tokenize(`${m[0]} ${m[1].join(' ')}`);
    const s = score(q, mt);
    const stem = tokenize(m[0]);
    const sharedBigram = qBigrams.some(b => stem.has(b));
    if (sharedBigram && s > bestScore) {
      best = m;
      bestScore = s;
    }
  });
  return bestScore >= 8 ? best : null;
}

export function lessonLabel(l: LessonPack): string {
  return `Sinh học ${l.grade || 10}, bài ${l.lesson}. ${shortTitle(l.titleVi)}`;
}
