import type { KieuChuyen } from './chuyen-canh';

/** Kiểu chuyển riêng cho từng đoạn (mã mô hình; n = đoạn từ giai đoạn n sang n + 1, đếm từ 0).
 *  Không ghi thì máy tự tìm vật có ở cả hai cảnh (trùng tên bộ phận, hoặc dựng từ cùng một mẫu) để biến hình;
 *  không có vật chung thì hai cảnh trôi nhẹ và chồng mờ. Ghi cả tu lẫn vao: hai bộ phận khác tên nhưng là một vật. */
export const KIEU_CHUYEN: Record<string, Record<number, KieuChuyen>> = {
  b11_m01: { 0: { tu: [-0.7, 0, 0.3] }, 1: { vao: ['breakdown'] }, 2: { tu: ['synthesis'], vao: ['autotroph'] } },
  b11_m02: { 0: { tu: [-0.1, 0.3, 0.2] }, 1: { tu: [-1.4, 2, 0] }, 2: { vao: [0.4, 1.2, 0.2] } },
  b11_m04: { 0: { tu: [2.3, 0, 0.3] }, 1: { vao: [-1.3, 0.4, 0.3] }, 2: { vao: ['c3'] } },
  b11_m06: { 0: { tu: [0.3, 1.2, 0.2] }, 1: { tu: [0.9, 0.2, 0.3] } },
  b11_m07: { 1: { tu: ['limewater'] } },
  b11_m10: { 0: { vao: ['lungs'] } },
  b11_m12: { 0: 'ten', 1: 'ten', 2: 'ten' },
  b11_m13: { 0: { tu: ['nephron'] }, 2: { vao: ['aldosterone'] } },
  b11_m17: { 1: { tu: ['ranvier'] }, 2: { vao: ['centre'] } },
  b11_m23: { 0: { tu: ['caterpillar'], vao: ['pupa'] }, 1: { tu: ['pupa'], vao: ['butterfly'] } },
  b11_m25: { 0: { vao: ['receiver_flower'] }, 1: { tu: ['receiver_flower'] }, 2: { tu: ['embryo_sac'], vao: ['seed'] } },
  b12_m02: { 1: 'ten' },
  b12_m07: { 0: { vao: ['nucleosome'] }, 1: { vao: ['soi30'] }, 2: { vao: ['chromatid'] } },
  b12_m10: { 1: 'luot' },
  b12_m12: { 0: 'luot' },
  b12_m13: { 1: 'luot' },
  b12_m14: { 0: { tu: ['kinh_hien_vi'] } },
  b12_m31: { 0: { tu: ['sinh_quyen'] } },
  m03_lev: { 0: { vao: ['tissue'] }, 1: 'luot' },
  m04_wat: { 0: { vao: [0, 0, 0] }, 1: { vao: ['liquid'] } },
  m20_mic: { 0: 'ten' },
  m24_vir: { 0: 'ten' },
  m25_dis: { 1: 'luot' },
  m14_res: { 0: { tu: ['cristae'] }, 2: { vao: ['granum'] }, 3: { vao: ['chloro_env'] } },
};
