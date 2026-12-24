/**
 * Chuyển giữa hai giai đoạn có vật khác nhau mà không làm trắng màn hình.
 *
 * Cảnh cũ được chụp lại thành một tấm ảnh, cảnh mới vẽ ngay phía sau, rồi cả hai cùng trượt/phóng
 * bằng CSS. Trình duyệt chỉ phải ghép hai lớp nên máy yếu vẫn mượt.
 *  - khớp: một vật có mặt ở cả hai cảnh, hoặc cảnh này là chi tiết phóng to của cảnh kia.
 *          Vật (hay chi tiết) đó bay từ chỗ cũ sang chỗ mới, phần còn lại đi theo.
 *  - lướt: vật khác hẳn. Máy quay lướt ngang sang bàn bên cạnh, không biến vật này thành vật kia.
 */
import * as THREE from 'three';
type V3 = [number, number, number];

/** tu: bộ phận (hay một điểm) ở giai đoạn trước; vao: ở giai đoạn sau. Bỏ trống một bên = cả cảnh bên đó.
 *  Chỉ có tu: bay vào chi tiết. Chỉ có vao: lùi ra xa. Có cả hai: cùng một vật đổi chỗ. */
export type KieuChuyen = 'luot' | { tu?: string[] | V3; vao?: string[] | V3 };
/** moc: giai đoạn mà phần 3D đang thật sự dựng (React Three Fiber cập nhật sau trang một nhịp) */
export interface Canh { gl: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.Camera; moc: number }
interface Khung { x: number; y: number; w: number; h: number }

const _v = new THREE.Vector3(), _b = new THREE.Box3();

/** Khung chữ nhật (px) bao các bộ phận đang hiện. bo = null: bao mọi bộ phận */
export function khungBoPhan(c: Canh, W: number, H: number, bo: string[] | null): Khung | null {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  const di = (o: THREE.Object3D, trong: boolean) => {
    if (!o.visible || o.userData.dong || o.userData.noCast) return;
    const p = o.userData.part as string | undefined;
    const lay = p === undefined ? trong : bo ? bo.includes(p) : true;
    const m = o as THREE.Mesh;
    if (lay && m.isMesh && m.geometry?.attributes?.position) {
      const im = o as THREE.InstancedMesh;
      if (im.isInstancedMesh) { if (!im.boundingBox) im.computeBoundingBox(); _b.copy(im.boundingBox!); }
      else { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); _b.copy(m.geometry.boundingBox!); }
      if (!_b.isEmpty()) {
        const { min, max } = _b;
        for (let i = 0; i < 8; i++) {
          _v.set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z).applyMatrix4(o.matrixWorld).project(c.camera);
          const x = (_v.x + 1) / 2 * W, y = (1 - _v.y) / 2 * H;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    for (const q of o.children) di(q, lay);
  };
  c.scene.updateMatrixWorld();
  di(c.scene, false);
  return x1 > x0 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
}

const khungDiem = (c: Canh, W: number, H: number, p: V3): Khung => {
  _v.set(...p).project(c.camera);
  const r = Math.min(W, H) * 0.16;
  return { x: (_v.x + 1) / 2 * W - r / 2, y: (1 - _v.y) / 2 * H - r / 2, w: r, h: r };
};

/** Bộ phận có mặt ở cả hai giai đoạn (bỏ qua bộ phận hiện suốt mọi giai đoạn) */
export function vatChung(parts: { id: string; stages?: number[] }[], a: number, b: number): string[] {
  return parts.filter(p => p.stages?.includes(a) && p.stages.includes(b)).map(p => p.id);
}

let dangChay: Animation[] = [];
let donLop: (() => void) | null = null;
const MEM = 'cubic-bezier(.5,.05,.2,1)';

export function chuyenCanh(o: {
  host: HTMLElement; nhan: HTMLElement | null; canh: Canh;
  /** đang tiến (1) hay lùi (-1) */
  huong: 1 | -1;
  /** giai đoạn sẽ tới */
  den: number;
  kieu: KieuChuyen; ms: number; doi: () => void; xong: () => void;
}): void {
  const { host, nhan, canh, huong, ms, doi } = o;
  const cv = canh.gl.domElement;
  donLop?.(); // đang chuyển dở mà bấm tiếp: kết thúc ngay lần trước
  if (!cv.width || typeof cv.animate !== 'function') { doi(); o.xong(); return; }
  const W = host.clientWidth, H = host.clientHeight;

  // 1. Chụp cảnh cũ cùng nhãn của nó
  canh.gl.render(canh.scene, canh.camera);
  const lop = document.createElement('div');
  lop.setAttribute('aria-hidden', 'true');
  lop.style.cssText = 'position:absolute;inset:0;z-index:2;pointer-events:none;will-change:transform,opacity';
  const anh = document.createElement('canvas');
  anh.width = cv.width; anh.height = cv.height; anh.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
  anh.getContext('2d')?.drawImage(cv, 0, 0);
  lop.appendChild(anh);
  let chuCu: HTMLElement | null = null;
  if (nhan) { chuCu = nhan.cloneNode(true) as HTMLElement; chuCu.style.zIndex = '1'; lop.appendChild(chuCu); }

  // 2. Đo khung trước khi đổi, đổi cảnh, đo khung sau
  const it = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const toi = huong > 0, khop = it || o.kieu === 'luot' ? null : o.kieu;
  const do_ = (x?: string[] | V3): Khung | null => (x && typeof x[0] === 'number' ? khungDiem(canh, W, H, x as V3) : khungBoPhan(canh, W, H, (x as string[]) || null));
  const A = khop && do_(toi ? khop.tu : khop.vao);
  host.insertBefore(lop, nhan && nhan.parentElement === host ? nhan : null);
  cv.style.opacity = '0';
  if (nhan) nhan.style.opacity = '0';
  donLop = () => {
    lop.remove(); dangChay.forEach(a => a.cancel()); dangChay = [];
    cv.style.opacity = ''; cv.style.transformOrigin = ''; if (nhan) nhan.style.opacity = '';
    donLop = null;
  };
  const luot = donLop;
  doi();

  // Ảnh cũ đứng yên cho tới khi cảnh mới dựng xong rồi mới cho chạy
  let cho = 0;
  const doiDung = () => {
    if (donLop !== luot) return; // đã bấm sang chỗ khác
    if (canh.moc !== o.den && ++cho < 90) { requestAnimationFrame(doiDung); return; }
    chayCanh();
  };
  const chayCanh = () => {
  const B = khop && do_(toi ? khop.vao : khop.tu);
  canh.gl.render(canh.scene, canh.camera);
  cv.style.opacity = ''; if (nhan) nhan.style.opacity = '';

  // 3. Chạy
  const chay = (el: HTMLElement, f: Keyframe[], q: KeyframeAnimationOptions) => { const a = el.animate(f, { fill: 'both', ...q }); dangChay.push(a); return a; };
  let xong: Animation;
  if (khop && A && B) {
    const gh = khop.tu && khop.vao ? 4 : 7;
    const s = Math.min(gh, Math.max(1 / gh, Math.sqrt((B.w * B.h) / Math.max(1, A.w * A.h))));
    const ax = A.x + A.w / 2, ay = A.y + A.h / 2, bx = B.x + B.w / 2, by = B.y + B.h / 2;
    lop.style.transformOrigin = `${ax}px ${ay}px`; cv.style.transformOrigin = `${bx}px ${by}px`;
    xong = chay(lop, [{ transform: 'none' }, { transform: `translate(${bx - ax}px,${by - ay}px) scale(${s})` }], { duration: ms, easing: MEM });
    chay(cv, [{ transform: `translate(${ax - bx}px,${ay - by}px) scale(${1 / s})` }, { transform: 'none' }], { duration: ms, easing: MEM });
    chay(anh, [{ opacity: 1 }, { opacity: 1, offset: 0.3 }, { opacity: 0, offset: 0.78 }, { opacity: 0 }], { duration: ms });
    chay(cv, [{ opacity: 0 }, { opacity: 0, offset: 0.12 }, { opacity: 1, offset: 0.58 }, { opacity: 1 }], { duration: ms });
  } else if (!it) {
    const d = W * (toi ? 1 : -1);
    xong = chay(lop, [{ transform: 'none' }, { transform: `translateX(${-d}px)` }], { duration: ms, easing: MEM });
    chay(cv, [{ transform: `translateX(${d}px)` }, { transform: 'none' }], { duration: ms, easing: MEM });
  } else {
    xong = chay(lop, [{ opacity: 1 }, { opacity: 0 }], { duration: 220 });
  }
  if (chuCu) chay(chuCu, [{ opacity: 1 }, { opacity: 0 }], { duration: Math.min(220, ms * 0.25) });
  // Nhãn mới chỉ hiện khi hình đã đứng yên
  chay(nhan || lop, nhan ? [{ opacity: 0 }, { opacity: 0, offset: 0.88 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 1 }], { duration: it ? 240 : ms + 160 });
  xong.onfinish = () => { lop.style.display = 'none'; if (donLop === luot) o.xong(); };
  dangChay[dangChay.length - 1].onfinish = () => { if (donLop === luot) luot(); };
  };
  requestAnimationFrame(doiDung);
}
