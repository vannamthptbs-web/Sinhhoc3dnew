/**
 * Sinh học 11 – Kết nối tri thức với cuộc sống (Phần ba: Sinh học cơ thể).
 * Mục lục đầy đủ 5 chương, 29 bài. Pilot local: Bài 4, Bài 10, Bài 17 có
 * LessonPack + mô hình 3D; các bài còn lại ghi "Sắp có", chưa mở được.
 */
import { ChapterInfo, LessonPack } from '../bio10/types';
import { bai01_11 } from './lessons/bai01';
import { bai02_11 } from './lessons/bai02';
import { bai03_11 } from './lessons/bai03';
import { bai05_11 } from './lessons/bai05';
import { bai06_11 } from './lessons/bai06';
import { bai07_11 } from './lessons/bai07';
import { bai08_11 } from './lessons/bai08';
import { bai09_11 } from './lessons/bai09';
import { bai11_11 } from './lessons/bai11';
import { bai12_11 } from './lessons/bai12';
import { bai13_11 } from './lessons/bai13';
import { bai14_11 } from './lessons/bai14';
import { bai15_11 } from './lessons/bai15';
import { bai16_11 } from './lessons/bai16';
import { bai18_11 } from './lessons/bai18';
import { bai19_11 } from './lessons/bai19';
import { bai20_11 } from './lessons/bai20';
import { bai21_11 } from './lessons/bai21';
import { bai22_11 } from './lessons/bai22';
import { bai23_11 } from './lessons/bai23';
import { bai24_11 } from './lessons/bai24';
import { bai25_11 } from './lessons/bai25';
import { bai26_11 } from './lessons/bai26';
import { bai27_11 } from './lessons/bai27';
import { bai28_11 } from './lessons/bai28';
import { bai29_11 } from './lessons/bai29';
import { bai04_11 } from './lessons/bai04';
import { bai10_11 } from './lessons/bai10';
import { bai17_11 } from './lessons/bai17';

export const CHAPTERS_11: ChapterInfo[] = [
  { key: 'b11_chuong1', part: 'Phần ba – Sinh học cơ thể', titleVi: 'Chương 1. Trao đổi chất và chuyển hoá năng lượng ở sinh vật', titleEn: 'Metabolism and Energy Conversion in Organisms', color: '#0f766e' },
  { key: 'b11_chuong2', part: 'Phần ba – Sinh học cơ thể', titleVi: 'Chương 2. Cảm ứng ở sinh vật', titleEn: 'Responsiveness in Organisms', color: '#0369a1' },
  { key: 'b11_chuong3', part: 'Phần ba – Sinh học cơ thể', titleVi: 'Chương 3. Sinh trưởng và phát triển ở sinh vật', titleEn: 'Growth and Development in Organisms', color: '#15803d' },
  { key: 'b11_chuong4', part: 'Phần ba – Sinh học cơ thể', titleVi: 'Chương 4. Sinh sản ở sinh vật', titleEn: 'Reproduction in Organisms', color: '#b45309' },
  { key: 'b11_chuong5', part: 'Phần ba – Sinh học cơ thể', titleVi: 'Chương 5. Mối quan hệ giữa các quá trình sinh lí trong cơ thể sinh vật và một số ngành nghề liên quan đến sinh học cơ thể', titleEn: 'Relationships Between Physiological Processes and Related Careers', color: '#7c3aed' },
];

export interface Toc11Entry {
  lesson: number;
  chapter: ChapterInfo['key'];
  titleVi: string;
  titleEn: string;
  isPractice?: boolean;
  /** id LessonPack nếu bài đã làm (pilot); trống = Sắp có */
  pilotId?: string;
}

const C1 = 'b11_chuong1' as const, C2 = 'b11_chuong2' as const, C3 = 'b11_chuong3' as const, C4 = 'b11_chuong4' as const, C5 = 'b11_chuong5' as const;

/** Mục lục 29 bài SGK Sinh học 11 KNTT (đối chiếu mục lục SGK) */
export const TOC_11: Toc11Entry[] = [
  { lesson: 1, chapter: C1, titleVi: 'Bài 1. Khái quát về trao đổi chất và chuyển hoá năng lượng', titleEn: 'Overview of Metabolism and Energy Conversion' , pilotId: 'b11_bai01_khai_quat_trao_doi_chat' },
  { lesson: 2, chapter: C1, titleVi: 'Bài 2. Trao đổi nước và khoáng ở thực vật', titleEn: 'Water and Mineral Exchange in Plants' , pilotId: 'b11_bai02_trao_doi_nuoc_khoang' },
  { lesson: 3, chapter: C1, titleVi: 'Bài 3. Thực hành: Trao đổi nước và khoáng ở thực vật', titleEn: 'Practical: Water and Mineral Exchange in Plants', isPractice: true , pilotId: 'b11_bai03_thuc_hanh_nuoc_khoang' },
  { lesson: 4, chapter: C1, titleVi: 'Bài 4. Quang hợp ở thực vật', titleEn: 'Photosynthesis in Plants', pilotId: 'b11_bai04_quang_hop' },
  { lesson: 5, chapter: C1, titleVi: 'Bài 5. Thực hành: Quang hợp ở thực vật', titleEn: 'Practical: Photosynthesis in Plants', isPractice: true , pilotId: 'b11_bai05_thuc_hanh_quang_hop' },
  { lesson: 6, chapter: C1, titleVi: 'Bài 6. Hô hấp ở thực vật', titleEn: 'Respiration in Plants' , pilotId: 'b11_bai06_ho_hap_thuc_vat' },
  { lesson: 7, chapter: C1, titleVi: 'Bài 7. Thực hành: Hô hấp ở thực vật', titleEn: 'Practical: Respiration in Plants', isPractice: true , pilotId: 'b11_bai07_thuc_hanh_ho_hap' },
  { lesson: 8, chapter: C1, titleVi: 'Bài 8. Dinh dưỡng và tiêu hoá ở động vật', titleEn: 'Nutrition and Digestion in Animals' , pilotId: 'b11_bai08_dinh_duong_tieu_hoa' },
  { lesson: 9, chapter: C1, titleVi: 'Bài 9. Hô hấp ở động vật', titleEn: 'Respiration in Animals' , pilotId: 'b11_bai09_ho_hap_dong_vat' },
  { lesson: 10, chapter: C1, titleVi: 'Bài 10. Tuần hoàn ở động vật', titleEn: 'Circulation in Animals', pilotId: 'b11_bai10_tuan_hoan' },
  { lesson: 11, chapter: C1, titleVi: 'Bài 11. Thực hành: Một số thí nghiệm về tuần hoàn', titleEn: 'Practical: Experiments on Circulation', isPractice: true , pilotId: 'b11_bai11_thuc_hanh_tuan_hoan' },
  { lesson: 12, chapter: C1, titleVi: 'Bài 12. Miễn dịch ở người và động vật', titleEn: 'Immunity in Humans and Animals' , pilotId: 'b11_bai12_mien_dich' },
  { lesson: 13, chapter: C1, titleVi: 'Bài 13. Bài tiết và cân bằng nội môi', titleEn: 'Excretion and Homeostasis' , pilotId: 'b11_bai13_bai_tiet_can_bang_noi_moi' },
  { lesson: 14, chapter: C2, titleVi: 'Bài 14. Khái quát về cảm ứng ở sinh vật', titleEn: 'Overview of Responsiveness in Organisms' , pilotId: 'b11_bai14_khai_quat_cam_ung' },
  { lesson: 15, chapter: C2, titleVi: 'Bài 15. Cảm ứng ở thực vật', titleEn: 'Responsiveness in Plants' , pilotId: 'b11_bai15_cam_ung_thuc_vat' },
  { lesson: 16, chapter: C2, titleVi: 'Bài 16. Thực hành: Cảm ứng ở thực vật', titleEn: 'Practical: Responsiveness in Plants', isPractice: true , pilotId: 'b11_bai16_thuc_hanh_cam_ung_thuc_vat' },
  { lesson: 17, chapter: C2, titleVi: 'Bài 17. Cảm ứng ở động vật', titleEn: 'Responsiveness in Animals', pilotId: 'b11_bai17_cam_ung_dong_vat' },
  { lesson: 18, chapter: C2, titleVi: 'Bài 18. Tập tính ở động vật', titleEn: 'Animal Behaviour' , pilotId: 'b11_bai18_tap_tinh_dong_vat' },
  { lesson: 19, chapter: C3, titleVi: 'Bài 19. Khái quát về sinh trưởng và phát triển ở sinh vật', titleEn: 'Overview of Growth and Development in Organisms' , pilotId: 'b11_bai19_khai_quat_sinh_truong_phat_trien' },
  { lesson: 20, chapter: C3, titleVi: 'Bài 20. Sinh trưởng và phát triển ở thực vật', titleEn: 'Growth and Development in Plants' , pilotId: 'b11_bai20_sinh_truong_phat_trien_thuc_vat' },
  { lesson: 21, chapter: C3, titleVi: 'Bài 21. Thực hành: Bấm ngọn, tỉa cành, xử lí kích thích tố và tính tuổi cây', titleEn: 'Practical: Pruning, Hormone Treatment and Tree Age', isPractice: true , pilotId: 'b11_bai21_thuc_hanh_bam_ngon_tia_canh' },
  { lesson: 22, chapter: C3, titleVi: 'Bài 22. Sinh trưởng và phát triển ở động vật', titleEn: 'Growth and Development in Animals' , pilotId: 'b11_bai22_sinh_truong_phat_trien_dong_vat' },
  { lesson: 23, chapter: C3, titleVi: 'Bài 23. Thực hành: Quan sát biến thái ở động vật', titleEn: 'Practical: Observing Metamorphosis in Animals', isPractice: true , pilotId: 'b11_bai23_thuc_hanh_quan_sat_bien_thai' },
  { lesson: 24, chapter: C4, titleVi: 'Bài 24. Khái quát về sinh sản ở sinh vật', titleEn: 'Overview of Reproduction in Organisms' , pilotId: 'b11_bai24_khai_quat_sinh_san' },
  { lesson: 25, chapter: C4, titleVi: 'Bài 25. Sinh sản ở thực vật', titleEn: 'Reproduction in Plants' , pilotId: 'b11_bai25_sinh_san_thuc_vat' },
  { lesson: 26, chapter: C4, titleVi: 'Bài 26. Thực hành: Nhân giống vô tính và thụ phấn cho cây', titleEn: 'Practical: Vegetative Propagation and Pollination', isPractice: true , pilotId: 'b11_bai26_thuc_hanh_nhan_giong_thu_phan' },
  { lesson: 27, chapter: C4, titleVi: 'Bài 27. Sinh sản ở động vật', titleEn: 'Reproduction in Animals' , pilotId: 'b11_bai27_sinh_san_dong_vat' },
  { lesson: 28, chapter: C5, titleVi: 'Bài 28. Mối quan hệ giữa các quá trình sinh lí trong cơ thể sinh vật', titleEn: 'Relationships Between Physiological Processes in Organisms' , pilotId: 'b11_bai28_quan_he_qua_trinh_sinh_li' },
  { lesson: 29, chapter: C5, titleVi: 'Bài 29. Một số ngành nghề liên quan đến sinh học cơ thể', titleEn: 'Careers Related to Organismal Biology' , pilotId: 'b11_bai29_nganh_nghe_sinh_hoc_co_the' },
];

/** 3 bài pilot đã có nội dung + mô hình 3D */
export const LESSONS_11: LessonPack[] = [bai01_11, bai02_11, bai03_11, bai04_11, bai05_11, bai06_11, bai07_11, bai08_11, bai09_11, bai10_11, bai11_11, bai12_11, bai13_11, bai14_11, bai15_11, bai16_11, bai17_11, bai18_11, bai19_11, bai20_11, bai21_11, bai22_11, bai23_11, bai24_11, bai25_11, bai26_11, bai27_11, bai28_11, bai29_11];
export const LESSON_11_BY_ID: Record<string, LessonPack> = Object.fromEntries(LESSONS_11.map(l => [l.id, l]));
export const TOTAL_TERMS_11 = LESSONS_11.reduce((n, l) => n + l.terms.length, 0);
