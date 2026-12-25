/**
 * Góc nhìn của mô hình: bay êm tới vật được chạm, phóng to theo chỗ đang chỉ, kéo ngang có giới hạn.
 *
 * Ở cỡ nào cũng kéo qua lại được; càng phóng to thì càng được kéo xa. Lùi ra thì tâm nhìn tự về giữa mô hình.
 * Nhờ vậy vật ở hai bên luôn đưa vào khung được, mà không bao giờ kéo mất mô hình.
 */
import { useEffect, type MutableRefObject, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

type Khung4 = [number, number, number, number];
/** Góc nhìn vừa khung của bài: tâm, khoảng cách, và khoảng mô hình chiếm */
export interface Vua { tam: THREE.Vector3; xa: number; khung?: Khung4 }
interface Dich { tam: THREE.Vector3; xa: number; huong: THREE.Spherical }

const _b = new THREE.Box3(), _v = new THREE.Vector3(), _w = new THREE.Vector3(), _s = new THREE.Spherical();
const MS_BAY = 700;
const em = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

/** Hộp bao bộ phận đang hiện, theo toạ độ thế giới (bỏ qua hạt chạy và mũi tên) */
export function hopBoPhan(goc: THREE.Object3D, id: string, caNen = false): THREE.Box3 | null {
  const hop = new THREE.Box3();
  const di = (o: THREE.Object3D, trong: boolean) => {
    if (!o.visible || o.userData.dong || (!caNen && o.userData.noCast)) return;
    const p = o.userData.part as string | undefined, lay = p === undefined ? trong : p === id, m = o as THREE.Mesh;
    if (lay && m.isMesh && m.geometry?.attributes?.position) {
      const im = o as THREE.InstancedMesh;
      if (im.isInstancedMesh) { if (!im.boundingBox) im.computeBoundingBox(); _b.copy(im.boundingBox!); }
      else { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); _b.copy(m.geometry.boundingBox!); }
      o.getWorldScale(_v);
      if (!_b.isEmpty() && Math.abs(_v.x) > 0.02) hop.union(_b.applyMatrix4(o.matrixWorld));
    }
    for (const q of o.children) di(q, lay);
  };
  goc.updateMatrixWorld();
  di(goc, false);
  if (!hop.isEmpty()) return hop;
  return caNen ? null : hopBoPhan(goc, id, true);
}

export class GocNhin {
  ctrl: any = null;
  vua: Vua | null = null;
  /** đang đứng gần một vật do chạm vào nó (chưa tự tay xoay hay kéo) */
  dangGan = false;
  /** báo cho giao diện biết học sinh vừa tự phóng: tỉ lệ khoảng cách sẽ tới so với toàn cảnh */
  khiPhong: ((tiLe: number) => void) | null = null;
  private tu: Dich | null = null;
  private den: Dich | null = null;
  private u = 1;
  /** phóng to đang chạy êm: khoảng cách sẽ tới và chỗ đang chỉ (-1…1) */
  private phongToi: { xa: number; mx: number; my: number; nhanh: number } | null = null;
  private lucNhan: [THREE.Vector3, THREE.Vector3] | null = null;

  private hienTai(): Dich {
    const c = this.ctrl, h = new THREE.Spherical().setFromVector3(_v.copy(c.object.position).sub(c.target));
    return { tam: c.target.clone(), xa: h.radius, huong: h };
  }
  private bay(tam: THREE.Vector3, xa: number, huong?: THREE.Vector3) {
    const c = this.ctrl; if (!c?.object) return;
    c.enableDamping = false; c.update(); c.enableDamping = true; // bỏ đà xoay còn sót
    this.tu = this.hienTai();
    const h = huong ? new THREE.Spherical().setFromVector3(huong) : this.tu.huong.clone();
    if (Number.isFinite(c.minAzimuthAngle)) h.theta = THREE.MathUtils.clamp(h.theta, c.minAzimuthAngle, c.maxAzimuthAngle);
    h.phi = THREE.MathUtils.clamp(h.phi, Math.max(0.01, c.minPolarAngle), Math.min(Math.PI - 0.01, c.maxPolarAngle));
    // xoay theo đường ngắn hơn
    while (h.theta - this.tu.huong.theta > Math.PI) h.theta -= 2 * Math.PI;
    while (h.theta - this.tu.huong.theta < -Math.PI) h.theta += 2 * Math.PI;
    this.den = { tam: tam.clone(), xa, huong: h };
    this.gioiHan(this.den.tam, xa);
    this.u = 0; this.phongToi = null;
  }
  get dangBay() { return this.u < 1; }
  /** Học sinh đặt tay vào: dừng bay để nhường. Chỉ bấm chọn mà không kéo thì vẫn coi như đang đứng gần vật đó */
  nhanTay() { this.u = 1; const c = this.ctrl; this.lucNhan = [c.object.position.clone(), c.target.clone()]; }
  thaTay() {
    const c = this.ctrl, n = this.lucNhan; this.lucNhan = null;
    if (n && (n[0].distanceTo(c.object.position) > 0.05 || n[1].distanceTo(c.target) > 0.05)) this.dangGan = false;
  }
  /** Phóng to hay thu nhỏ quanh chỗ đang chỉ. tiLe < 1 là lại gần */
  phong(tiLe: number, mx: number, my: number, nhanh = 13) {
    const c = this.ctrl, v = this.vua; if (!c?.object || !v) return;
    this.u = 1; this.dangGan = false;
    const goc = this.phongToi?.xa ?? c.object.position.distanceTo(c.target);
    this.phongToi = { xa: THREE.MathUtils.clamp(goc * tiLe, Math.max(2.2, v.xa * 0.2), v.xa * 1.08), mx, my, nhanh };
    this.khiPhong?.(this.phongToi.xa / v.xa);
  }

  /** Kéo cả khung hình theo ngón tay: dx, dy tính bằng px, cao là chiều cao khung */
  keo(dx: number, dy: number, cao: number) {
    const c = this.ctrl; if (!c?.object || !this.vua) return;
    this.u = 1; this.dangGan = false;
    const cam = c.object as THREE.PerspectiveCamera, k = 2 * cam.position.distanceTo(c.target) * Math.tan(cam.fov * Math.PI / 360) / Math.max(1, cao);
    _w.setFromMatrixColumn(cam.matrixWorld, 0).multiplyScalar(-dx * k).addScaledVector(_v.setFromMatrixColumn(cam.matrixWorld, 1), dy * k);
    c.target.add(_w); cam.position.add(_w);
  }

  /** Về góc nhìn thấy trọn mô hình */
  toanCanh(huong?: THREE.Vector3, tiLe = 1) { if (!this.vua) return; this.dangGan = false; this.khiPhong?.(tiLe); this.bay(this.vua.tam, this.vua.xa * tiLe, huong); }
  /** Đưa một vật vào giữa khung, cỡ vừa khung và còn thấy vật bên cạnh */
  toi(hop: THREE.Box3) {
    const c = this.ctrl, v = this.vua; if (!c?.object || !v) return;
    const cam = c.object as THREE.PerspectiveCamera, tanV = Math.tan(cam.fov * Math.PI / 360), co = hop.getSize(new THREE.Vector3());
    const can = Math.max(co.y / 2 / tanV, co.x / 2 / (tanV * cam.aspect)) * 1.75 + co.z / 2;
    if (can > v.xa * 0.9) { this.toanCanh(); return; } // vật chiếm gần hết khung thì cứ để toàn cảnh
    this.bay(hop.getCenter(new THREE.Vector3()), THREE.MathUtils.clamp(can, v.xa * 0.38, v.xa * 0.8));
    this.dangGan = true;
  }
  /** Đang phóng to hoặc đã kéo lệch khỏi toàn cảnh */
  get lech() { const c = this.ctrl, v = this.vua; return !!(c?.object && v) && (c.object.position.distanceTo(c.target) < v.xa * 0.94 || c.target.distanceTo(v.tam) > 0.12); }
  /** Đặt ngay về toàn cảnh, giữ hướng nhìn: dùng lúc đổi giai đoạn, phần chuyển động do lớp chuyển cảnh lo */
  datToanCanh() {
    const c = this.ctrl, v = this.vua; if (!c?.object || !v || !this.lech) return;
    this.u = 1; this.phongToi = null; this.dangGan = false; this.khiPhong?.(1); c.enableDamping = false; c.update();
    _v.copy(c.object.position).sub(c.target).setLength(v.xa); c.target.copy(v.tam); c.object.position.copy(v.tam).add(_v);
    c.update(); c.enableDamping = true; c.object.updateMatrixWorld();
  }

  /** Kéo điểm về trong vùng cho phép ở khoảng cách xa */
  private gioiHan(p: THREE.Vector3, xa: number) {
    const v = this.vua; if (!v) return;
    const k = THREE.MathUtils.clamp(0.6 + 2.4 * (1 - xa / v.xa), 0.6, 1), [x0, y0, x1, y1] = v.khung ?? [-4.5, -2.8, 4.5, 2.8];
    p.x = THREE.MathUtils.clamp(p.x, v.tam.x - Math.max(0.5, v.tam.x - x0) * k, v.tam.x + Math.max(0.5, x1 - v.tam.x) * k);
    p.y = THREE.MathUtils.clamp(p.y, v.tam.y - Math.max(0.5, v.tam.y - y0) * k, v.tam.y + Math.max(0.5, y1 - v.tam.y) * k);
    p.z = THREE.MathUtils.clamp(p.z, v.tam.z - 2, v.tam.z + 2);
  }
  /** Trước khi bộ điều khiển cập nhật: đi tiếp chặng bay */
  truoc(dt: number) {
    const c = this.ctrl, q = this.phongToi;
    if (q && c?.object) {
      const cam = c.object as THREE.PerspectiveCamera, d = cam.position.distanceTo(c.target), moi = d + (q.xa - d) * (1 - Math.exp(-Math.min(dt, 0.1) * q.nhanh));
      const xong = Math.abs(q.xa / moi - 1) < 0.002, d2 = xong ? q.xa : moi, tanV = Math.tan(cam.fov * Math.PI / 360) * (d - d2);
      // giữ nguyên trên màn hình điểm đang chỉ: tâm nhìn dời về phía điểm đó đúng bằng phần khung hẹp lại
      _w.setFromMatrixColumn(cam.matrixWorld, 0).multiplyScalar(q.mx * cam.aspect * tanV).addScaledVector(_v.setFromMatrixColumn(cam.matrixWorld, 1), q.my * tanV);
      _v.copy(cam.position).sub(c.target).setLength(d2); c.target.add(_w);
      // lùi ra thì tâm nhìn về dần giữa mô hình, tới toàn cảnh là vừa đúng giữa
      if (d2 > d && this.vua) c.target.lerp(this.vua.tam, THREE.MathUtils.clamp((d2 - d) / Math.max(1e-3, this.vua.xa - d), 0, 1));
      cam.position.copy(c.target).add(_v);
      if (xong) this.phongToi = null;
    }
    if (this.u >= 1 || !this.tu || !this.den || !c?.object) return;
    this.u = Math.min(1, this.u + Math.min(dt, 0.1) * 1000 / MS_BAY);
    const k = em(this.u), a = this.tu, b = this.den;
    c.target.lerpVectors(a.tam, b.tam, k);
    _s.set(Math.exp(THREE.MathUtils.lerp(Math.log(a.xa), Math.log(b.xa), k)), THREE.MathUtils.lerp(a.huong.phi, b.huong.phi, k), THREE.MathUtils.lerp(a.huong.theta, b.huong.theta, k));
    c.object.position.setFromSpherical(_s).add(c.target);
  }
  /** Sau khi bộ điều khiển cập nhật: giữ tâm nhìn trong vùng mô hình */
  sau() {
    const c = this.ctrl; if (!c?.object || !this.vua || this.u < 1) return;
    _w.copy(c.target); this.gioiHan(_w, c.object.position.distanceTo(c.target)); _w.sub(c.target);
    if (_w.lengthSq() > 1e-10) { c.target.add(_w); c.object.position.add(_w); }
  }
}

/** Nối GocNhin vào vòng vẽ */
export const GiuGocNhin: React.FC<{ goc: GocNhin; ctrl: RefObject<any>; vua: MutableRefObject<Vua | null>; host: RefObject<HTMLElement | null> }> = ({ goc, ctrl, vua, host }) => {
  const gl = useThree(s => s.gl);
  useEffect(() => {
    const c = ctrl.current; if (!c) return;
    goc.ctrl = c;
    const el: HTMLElement = c.domElement || gl.domElement, khung: HTMLElement = host.current || el, tay = new Map<number, [number, number]>();
    const nhan = () => goc.nhanTay(), tha = () => goc.thaTay();
    const cho = (x: number, y: number): [number, number] => { const r = gl.domElement.getBoundingClientRect(); return [((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2]; };
    const lan = (e: WheelEvent) => {
      e.preventDefault();
      const px = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 400 : 1);
      goc.phong(Math.exp(THREE.MathUtils.clamp(px * (e.ctrlKey && Math.abs(px) < 50 ? 0.01 : 0.0010), -0.3, 0.3)), ...cho(e.clientX, e.clientY));
    };
    // Hai ngón: chụm thì phóng quanh điểm giữa hai ngón, kéo cùng chiều thì dời cả hình. Nghe ở cả khung (kể cả khi một
    // ngón đặt trúng thẻ tên) và tạm tắt phần xoay một ngón, để hình không quay lung tung
    const rong = () => { const [a, b] = Array.from(tay.values()); return Math.hypot(a[0] - b[0], a[1] - b[1]); };
    const xuong = (e: PointerEvent) => { if (e.pointerType !== 'touch') return; if (e.isPrimary) tay.clear(); tay.set(e.pointerId, [e.clientX, e.clientY]); if (tay.size === 2) { c.enabled = false; goc.nhanTay(); } };
    const giua = (): [number, number] => { const [a, b] = Array.from(tay.values()); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
    const di = (e: PointerEvent) => {
      if (!tay.has(e.pointerId)) return;
      const hai = tay.size === 2, cu = hai ? rong() : 0, g0 = hai ? giua() : null; tay.set(e.pointerId, [e.clientX, e.clientY]);
      if (!g0 || cu < 10) return;
      const g1 = giua(); goc.keo(g1[0] - g0[0], g1[1] - g0[1], gl.domElement.clientHeight); goc.phong(cu / Math.max(10, rong()), ...cho(...g1), 26);
    };
    const len = (e: PointerEvent) => { if (tay.delete(e.pointerId) && !tay.size && !c.enabled) { c.enabled = true; goc.thaTay(); } };
    c.addEventListener('start', nhan); c.addEventListener('end', tha);
    el.addEventListener('wheel', lan, { passive: false }); khung.addEventListener('pointerdown', xuong, true); window.addEventListener('pointermove', di);
    window.addEventListener('pointerup', len); window.addEventListener('pointercancel', len);
    return () => {
      c.removeEventListener('start', nhan); c.removeEventListener('end', tha);
      el.removeEventListener('wheel', lan); khung.removeEventListener('pointerdown', xuong, true); window.removeEventListener('pointermove', di);
      window.removeEventListener('pointerup', len); window.removeEventListener('pointercancel', len); goc.ctrl = null;
    };
  }, [goc, ctrl, gl, host]);
  useFrame((_, dt) => { goc.vua = vua.current; goc.truoc(dt); }, -2);
  useFrame(() => goc.sau(), 0);
  return null;
};
