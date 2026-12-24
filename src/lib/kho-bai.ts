import { ALL_LESSONS, gradeOfLesson, chaptersOfGrade, type Grade } from '../data/curriculum';
import { docDaXem } from './da-xem';

/** Một bài học dùng cho thẻ bài, kệ bài và ô tìm kiếm */
export interface BaiHoc {
  id: string;
  grade: Grade;
  lesson: number;
  chapter: string;
  /** Tên bài, đã bỏ phần "Bài 8." ở đầu */
  ten: string;
  tenAnh: string;
  moTa: string;
  phut?: number;
  trang?: string;
  thucHanh: boolean;
  modelId: string;
  soThuatNgu: number;
  soCau: number;
}

export const khongDau = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
export const boSoBai = (t: string) => t.replace(/^Bài\s+\d+\.\s*/, '');

export const KHO_BAI: BaiHoc[] = ALL_LESSONS.map(l => ({
  id: l.id,
  grade: gradeOfLesson(l),
  lesson: l.lesson,
  chapter: l.chapter,
  ten: boSoBai(l.titleVi),
  tenAnh: l.titleEn,
  moTa: l.descriptionVi,
  phut: l.minutes,
  // Chỉ ghi số trang khi dữ liệu bài thật sự có số trang
  trang: /tr\./.test(l.pages || '') ? l.pages : undefined,
  thucHanh: !!l.isPractice || /^Thực hành/.test(boSoBai(l.titleVi)),
  modelId: l.modelId || '',
  soThuatNgu: l.terms.length,
  soCau: l.mcq.length + l.tf.length,
}));
export const BAI_THEO_ID: Record<string, BaiHoc> = Object.fromEntries(KHO_BAI.map(b => [b.id, b]));

export interface Ke {
  key: string; ten: string; so: string; baiHoc: BaiHoc[];
  /** Tên phần trong SGK, chỉ có ở chương mở đầu mỗi phần */
  phan?: { so: string; ten: string };
}

/** Các chương của một khối, mỗi chương kèm danh sách bài theo thứ tự SGK */
export function keTheoChuong(grade: Grade, loc?: (b: BaiHoc) => boolean): Ke[] {
  let phanTruoc = '';
  return chaptersOfGrade(grade).map(c => {
    const m = c.titleVi.match(/^(Chương \d+)\.\s*(.*)$/);
    return {
      key: c.key,
      part: c.part,
      so: m ? m[1] : '',
      ten: m ? m[2] : c.titleVi,
      baiHoc: KHO_BAI.filter(b => b.grade === grade && b.chapter === c.key && (!loc || loc(b))),
    };
  }).filter(k => k.baiHoc.length > 0).map(({ part, ...k }) => {
    const p = part !== phanTruoc && part.match(/^(Phần [^–]+?)\s*–\s*(.*)$/);
    phanTruoc = part;
    return p ? { ...k, phan: { so: p[1], ten: p[2] } } : k;
  });
}

export function timBai(q: string, ds: BaiHoc[] = KHO_BAI): BaiHoc[] {
  const n = khongDau(q.trim());
  if (!n) return ds;
  const tu = n.split(/\s+/);
  const cham = (b: BaiHoc) => {
    const ten = khongDau(`bài ${b.lesson} ${b.ten}`), anh = khongDau(b.tenAnh);
    const hay = `${ten} ${anh} ${khongDau(b.moTa)} sinh ${b.grade} lop ${b.grade}`;
    if (!tu.every(t => hay.includes(t))) return 0;
    return (ten.includes(n) ? 4 : 0) + (anh.includes(n) ? 3 : 0) + (tu.every(t => ten.includes(t)) ? 2 : 0) + 1;
  };
  return ds.map(b => [b, cham(b)] as const).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).map(x => x[0]);
}

/** Bài mở gần nhất trên máy này (ghi ở máy học sinh, không cần đăng nhập) */
export function baiMoGanNhat(): BaiHoc | undefined {
  const v = docDaXem();
  for (let i = v.length - 1; i >= 0; i--) if (BAI_THEO_ID[v[i]]) return BAI_THEO_ID[v[i]];
  return undefined;
}

export const anhBia = (modelId: string) => `/covers/${modelId}.webp`;
