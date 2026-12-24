/**
 * Kiểu dữ liệu cho bộ nội dung Sinh học 10 – Kết nối tri thức với cuộc sống.
 * Mỗi bài trong SGK là một "LessonPack" = một chủ đề trong ứng dụng.
 *
 * Nguồn kiến thức: SGK Sinh học 10 (KNTT), NXB Giáo dục Việt Nam.
 * Phần tiếng Anh (thuật ngữ, câu định nghĩa) là bản dịch tương ứng nội dung SGK.
 */

export type ChapterKey =
  | 'mo_dau'
  | 'chuong1'
  | 'chuong2'
  | 'chuong3'
  | 'chuong4'
  | 'chuong5'
  | 'chuong6'
  | 'chuong7'
  // Sinh học 11 (pilot): khoá riêng để không lẫn chương khối 10
  | 'b11_chuong1'
  | 'b11_chuong2'
  | 'b11_chuong3'
  | 'b11_chuong4'
  | 'b11_chuong5'
  // Sinh học 12 (pilot): khoá riêng theo 8 chương SGK
  | 'b12_chuong1'
  | 'b12_chuong2'
  | 'b12_chuong3'
  | 'b12_chuong4'
  | 'b12_chuong5'
  | 'b12_chuong6'
  | 'b12_chuong7'
  | 'b12_chuong8';

export interface ChapterInfo {
  key: ChapterKey;
  part: string;
  titleVi: string;
  titleEn: string;
  color: string;
}

/** Mục lục SGK Sinh học 10 KNTT: phần mở đầu và 7 chương (đối chiếu 24/12/2026 với mục lục đăng trên loigiaihay và vietjack) */
export const CHAPTERS: ChapterInfo[] = [
  { key: 'mo_dau', part: 'Phần mở đầu', titleVi: 'Phần mở đầu', titleEn: 'Introduction to Biology', color: '#57a98e' },
  { key: 'chuong1', part: 'Phần một – Sinh học tế bào', titleVi: 'Chương 1. Thành phần hoá học của tế bào', titleEn: 'Chemical Composition of the Cell', color: '#358a70' },
  { key: 'chuong2', part: 'Phần một – Sinh học tế bào', titleVi: 'Chương 2. Cấu trúc tế bào', titleEn: 'Cell Structure', color: '#0f766e' },
  { key: 'chuong3', part: 'Phần một – Sinh học tế bào', titleVi: 'Chương 3. Trao đổi chất qua màng và truyền tin tế bào', titleEn: 'Membrane Transport and Cell Communication', color: '#0b5f57' },
  { key: 'chuong4', part: 'Phần một – Sinh học tế bào', titleVi: 'Chương 4. Chuyển hoá năng lượng trong tế bào', titleEn: 'Energy Conversion in the Cell', color: '#565b50' },
  { key: 'chuong5', part: 'Phần một – Sinh học tế bào', titleVi: 'Chương 5. Chu kì tế bào và phân bào', titleEn: 'The Cell Cycle and Cell Division', color: '#43473f' },
  { key: 'chuong6', part: 'Phần hai – Sinh học vi sinh vật và virus', titleVi: 'Chương 6. Sinh học vi sinh vật', titleEn: 'Microbiology', color: '#0a4a44' },
  { key: 'chuong7', part: 'Phần hai – Sinh học vi sinh vật và virus', titleVi: 'Chương 7. Virus', titleEn: 'Viruses', color: '#7c3aed' },
];

export interface KnowledgeSection {
  heading: string;
  paragraphs?: string[];
  bulletPoints?: string[];
  formulaBox?: { title: string; formulas: string[] };
  highlightBox?: string;
}

/** [câu hỏi, 4 phương án (không kèm A/B/C/D), chỉ số đáp án đúng 0-3, giải thích] */
export type McqTuple = [string, [string, string, string, string], number, string];
/** [nhận định, đúng/sai, giải thích] */
export type TfTuple = [string, boolean, string];
/** [English term, nghĩa tiếng Việt, IPA, English definition, định nghĩa tiếng Việt, câu ví dụ tiếng Anh] */
export type TermTuple = [string, string, string, string, string, string];

export interface LessonPack {
  id: string;
  /** Khối lớp; bỏ trống = 10 (toàn bộ bài cũ) */
  grade?: 10 | 11 | 12;
  lesson: number;
  chapter: ChapterKey;
  titleVi: string;
  titleEn: string;
  pages: string;
  isPractice?: boolean;
  /** Khoá mô hình 3D trong MODEL_REGISTRY */
  modelId: string;
  descriptionVi: string;
  objectives: string[];
  keyConcepts: string[];
  sections: KnowledgeSection[];
  core: string[];
  mcq: McqTuple[];
  tf: TfTuple[];
  terms: TermTuple[];
  minutes?: number;
  /** Tóm tắt bài bằng tiếng Anh (dịch từ nội dung SGK) */
  summaryEn?: string[];
}
