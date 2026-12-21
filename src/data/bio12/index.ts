/**
 * Sinh học 12 – Kết nối tri thức với cuộc sống.
 * Mục lục đối chiếu 19/12/2026 từ hai nguồn công khai độc lập:
 *  - VnDoc, "Phân phối chương trình Sinh học 12 Kết nối tri thức"
 *    (vndoc.com/phan-phoi-chuong-trinh-sinh-hoc-12-ket-noi-tri-thuc-322509):
 *    Phần bốn Di truyền học (Chương 1–4), Phần năm Tiến hoá (Chương 5),
 *    Phần sáu Sinh thái học và môi trường (Chương 6–8). Nguồn này đánh số
 *    lệch từ Bài 30 (bỏ số 30, ghi Diễn thế là 31 … Dự án là 36).
 *  - sachgiaokhoa.download, "Sinh học 12 Kết nối tri thức – Đọc online từng
 *    bài": 35 bài, Diễn thế là Bài 30 … Dự án là Bài 35; khớp với
 *    loigiaihay (Bài 35 trang 188–190) và nine.net.vn (Bài 30, 31, 33, 34).
 * => Lấy 35 bài, số bài theo nguồn thứ hai; tên bài/chương hai nguồn khớp
 *    nhau (Bài 5 lấy "Công nghệ di truyền", Bài 18 "Di truyền quần thể"
 *    theo VnDoc + vietjack/sgkvn). Không ghi số trang vì chưa đối chiếu
 *    bản in SGK trực tiếp.
 * Pilot local: Bài 2, 3, 29 có LessonPack + mô hình 3D; còn lại "Sắp có".
 */
import { ChapterInfo, LessonPack } from '../bio10/types';
import { bai02_12 } from './lessons/bai02';
import { bai03_12 } from './lessons/bai03';
import { bai29_12 } from './lessons/bai29';

export const CHAPTERS_12: ChapterInfo[] = [
  { key: 'b12_chuong1', part: 'Phần bốn – Di truyền học', titleVi: 'Chương 1. Di truyền phân tử', titleEn: 'Molecular Genetics', color: '#0f766e' },
  { key: 'b12_chuong2', part: 'Phần bốn – Di truyền học', titleVi: 'Chương 2. Di truyền nhiễm sắc thể', titleEn: 'Chromosomal Inheritance', color: '#0369a1' },
  { key: 'b12_chuong3', part: 'Phần bốn – Di truyền học', titleVi: 'Chương 3. Mở rộng học thuyết di truyền nhiễm sắc thể', titleEn: 'Extensions of the Chromosomal Theory of Inheritance', color: '#15803d' },
  { key: 'b12_chuong4', part: 'Phần bốn – Di truyền học', titleVi: 'Chương 4. Di truyền quần thể', titleEn: 'Population Genetics', color: '#b45309' },
  { key: 'b12_chuong5', part: 'Phần năm – Tiến hoá', titleVi: 'Chương 5. Bằng chứng và các học thuyết tiến hoá', titleEn: 'Evidence and Theories of Evolution', color: '#7c3aed' },
  { key: 'b12_chuong6', part: 'Phần sáu – Sinh thái học và môi trường', titleVi: 'Chương 6. Môi trường và sinh thái học quần thể', titleEn: 'Environment and Population Ecology', color: '#0891b2' },
  { key: 'b12_chuong7', part: 'Phần sáu – Sinh thái học và môi trường', titleVi: 'Chương 7. Sinh thái học quần xã', titleEn: 'Community Ecology', color: '#16a34a' },
  { key: 'b12_chuong8', part: 'Phần sáu – Sinh thái học và môi trường', titleVi: 'Chương 8. Sinh thái học phục hồi, bảo tồn và phát triển bền vững', titleEn: 'Restoration Ecology, Conservation and Sustainable Development', color: '#db2777' },
];

export interface Toc12Entry {
  lesson: number;
  chapter: ChapterInfo['key'];
  titleVi: string;
  titleEn: string;
  isPractice?: boolean;
  /** id LessonPack nếu bài đã làm (pilot); trống = Sắp có */
  pilotId?: string;
}

const C1 = 'b12_chuong1' as const, C2 = 'b12_chuong2' as const, C3 = 'b12_chuong3' as const, C4 = 'b12_chuong4' as const;
const C5 = 'b12_chuong5' as const, C6 = 'b12_chuong6' as const, C7 = 'b12_chuong7' as const, C8 = 'b12_chuong8' as const;

/** Mục lục 35 bài SGK Sinh học 12 KNTT (đối chiếu nguồn ghi ở đầu file) */
export const TOC_12: Toc12Entry[] = [
  { lesson: 1, chapter: C1, titleVi: 'Bài 1. DNA và cơ chế tái bản DNA', titleEn: 'DNA and DNA Replication' },
  { lesson: 2, chapter: C1, titleVi: 'Bài 2. Gene, quá trình truyền đạt thông tin di truyền và hệ gene', titleEn: 'Genes, Transmission of Genetic Information and the Genome', pilotId: 'b12_bai02_truyen_dat_thong_tin' },
  { lesson: 3, chapter: C1, titleVi: 'Bài 3. Điều hoà biểu hiện gene', titleEn: 'Regulation of Gene Expression', pilotId: 'b12_bai03_dieu_hoa_bieu_hien_gene' },
  { lesson: 4, chapter: C1, titleVi: 'Bài 4. Đột biến gene', titleEn: 'Gene Mutations' },
  { lesson: 5, chapter: C1, titleVi: 'Bài 5. Công nghệ di truyền', titleEn: 'Genetic Technology' },
  { lesson: 6, chapter: C1, titleVi: 'Bài 6. Thực hành: Tách chiết DNA', titleEn: 'Practical: DNA Extraction', isPractice: true },
  { lesson: 7, chapter: C2, titleVi: 'Bài 7. Cấu trúc và chức năng của nhiễm sắc thể', titleEn: 'Structure and Function of Chromosomes' },
  { lesson: 8, chapter: C2, titleVi: 'Bài 8. Học thuyết di truyền của Mendel', titleEn: "Mendel's Theory of Inheritance" },
  { lesson: 9, chapter: C2, titleVi: 'Bài 9. Mở rộng học thuyết của Mendel', titleEn: "Extensions of Mendel's Theory" },
  { lesson: 10, chapter: C2, titleVi: 'Bài 10. Di truyền giới tính và di truyền liên kết với giới tính', titleEn: 'Sex Determination and Sex-Linked Inheritance' },
  { lesson: 11, chapter: C2, titleVi: 'Bài 11. Liên kết gene và hoán vị gene', titleEn: 'Gene Linkage and Crossing Over' },
  { lesson: 12, chapter: C2, titleVi: 'Bài 12. Đột biến nhiễm sắc thể', titleEn: 'Chromosomal Mutations' },
  { lesson: 13, chapter: C2, titleVi: 'Bài 13. Di truyền học người và di truyền y học', titleEn: 'Human Genetics and Medical Genetics' },
  { lesson: 14, chapter: C2, titleVi: 'Bài 14. Thực hành: Quan sát một số dạng đột biến nhiễm sắc thể', titleEn: 'Practical: Observing Chromosomal Mutations', isPractice: true },
  { lesson: 15, chapter: C3, titleVi: 'Bài 15. Di truyền gene ngoài nhân', titleEn: 'Extranuclear Inheritance' },
  { lesson: 16, chapter: C3, titleVi: 'Bài 16. Tương tác giữa kiểu gene với môi trường và thành tựu chọn giống', titleEn: 'Genotype–Environment Interaction and Breeding Achievements' },
  { lesson: 17, chapter: C3, titleVi: 'Bài 17. Thực hành: Thí nghiệm về thường biến ở cây trồng', titleEn: 'Practical: Phenotypic Plasticity in Crop Plants', isPractice: true },
  { lesson: 18, chapter: C4, titleVi: 'Bài 18. Di truyền quần thể', titleEn: 'Population Genetics' },
  { lesson: 19, chapter: C5, titleVi: 'Bài 19. Các bằng chứng tiến hoá', titleEn: 'Evidence for Evolution' },
  { lesson: 20, chapter: C5, titleVi: 'Bài 20. Quan niệm của Darwin về chọn lọc tự nhiên và hình thành loài', titleEn: "Darwin's View of Natural Selection and Speciation" },
  { lesson: 21, chapter: C5, titleVi: 'Bài 21. Học thuyết tiến hoá tổng hợp hiện đại', titleEn: 'The Modern Synthesis of Evolution' },
  { lesson: 22, chapter: C5, titleVi: 'Bài 22. Tiến hoá lớn và quá trình phát sinh chủng loại', titleEn: 'Macroevolution and Phylogeny' },
  { lesson: 23, chapter: C6, titleVi: 'Bài 23. Môi trường và các nhân tố sinh thái', titleEn: 'Environment and Ecological Factors' },
  { lesson: 24, chapter: C6, titleVi: 'Bài 24. Sinh thái học quần thể', titleEn: 'Population Ecology' },
  { lesson: 25, chapter: C6, titleVi: 'Bài 25. Thực hành: Xác định một số đặc trưng của quần thể', titleEn: 'Practical: Measuring Population Characteristics', isPractice: true },
  { lesson: 26, chapter: C7, titleVi: 'Bài 26. Quần xã sinh vật', titleEn: 'Biological Communities' },
  { lesson: 27, chapter: C7, titleVi: 'Bài 27. Thực hành: Tìm hiểu một số đặc trưng cơ bản của quần xã trong tự nhiên', titleEn: 'Practical: Investigating Community Characteristics', isPractice: true },
  { lesson: 28, chapter: C7, titleVi: 'Bài 28. Hệ sinh thái', titleEn: 'Ecosystems' },
  { lesson: 29, chapter: C7, titleVi: 'Bài 29. Trao đổi vật chất và chuyển hoá năng lượng trong hệ sinh thái', titleEn: 'Matter Exchange and Energy Flow in Ecosystems', pilotId: 'b12_bai29_trao_doi_vat_chat_nang_luong' },
  { lesson: 30, chapter: C7, titleVi: 'Bài 30. Diễn thế sinh thái', titleEn: 'Ecological Succession' },
  { lesson: 31, chapter: C7, titleVi: 'Bài 31. Sinh quyển, khu sinh học và chu trình sinh – địa – hoá', titleEn: 'Biosphere, Biomes and Biogeochemical Cycles' },
  { lesson: 32, chapter: C7, titleVi: 'Bài 32. Thực hành: Thiết kế một hệ sinh thái nhân tạo', titleEn: 'Practical: Designing an Artificial Ecosystem', isPractice: true },
  { lesson: 33, chapter: C8, titleVi: 'Bài 33. Sinh thái học phục hồi và bảo tồn đa dạng sinh vật', titleEn: 'Restoration Ecology and Biodiversity Conservation' },
  { lesson: 34, chapter: C8, titleVi: 'Bài 34. Phát triển bền vững', titleEn: 'Sustainable Development' },
  { lesson: 35, chapter: C8, titleVi: 'Bài 35. Dự án: Tìm hiểu thực trạng bảo tồn và phục hồi hệ sinh thái tại địa phương, đề xuất giải pháp bảo tồn', titleEn: 'Project: Local Ecosystem Conservation and Restoration', isPractice: true },
];

/** 3 bài pilot đã có nội dung + mô hình 3D */
export const LESSONS_12: LessonPack[] = [bai02_12, bai03_12, bai29_12];
export const LESSON_12_BY_ID: Record<string, LessonPack> = Object.fromEntries(LESSONS_12.map(l => [l.id, l]));
export const TOTAL_TERMS_12 = LESSONS_12.reduce((n, l) => n + l.terms.length, 0);
