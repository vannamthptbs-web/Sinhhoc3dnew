/**
 * Chuyển giữa hai giai đoạn có vật khác nhau mà không làm trắng màn hình.
 *
 * Cảnh cũ được chụp lại thành một tấm ảnh, cảnh mới vẽ ngay phía sau, rồi cả hai cùng trượt/phóng
 * bằng CSS. Trình duyệt chỉ phải ghép hai lớp nên máy yếu vẫn mượt.
 *  - biến hình (như Morph của PowerPoint): vật có mặt ở cả hai cảnh được tách thành lớp riêng, tự đi và
 *          đổi cỡ từ chỗ cũ sang chỗ mới; phần chỉ có ở một cảnh thì mờ dần hoặc hiện dần.
 *  - phóng: cảnh này là chi tiết phóng to của cảnh kia, cả cảnh bay vào hoặc lùi ra khỏi chi tiết đó.
 *  - lướt: vật khác hẳn. Hai cảnh trôi nhẹ và chồng mờ, không biến vật này thành vật kia.
 */
import * as THREE from 'three';
type V3 = [number, number, number];

/** tu: bộ phận (hay một điểm) ở giai đoạn trước; vao: ở giai đoạn sau. Bỏ trống một bên = cả cảnh bên đó.
 *  Chỉ có tu: bay vào chi tiết. Chỉ có vao: lùi ra xa. Có cả hai: cùng một vật đổi chỗ. */
/** 'luot': trôi nhẹ và chồng mờ. 'ten': chỉ biến hình những bộ phận trùng tên, không tự dò vật cùng mẫu */
export type KieuChuyen = 'luot' | 'ten' | { tu?: string[] | V3; vao?: string[] | V3 };
/** moc: giai đoạn mà phần 3D đang thật sự dựng (React Three Fiber cập nhật sau trang một nhịp) */
export interface Canh {
  gl: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.Camera; moc: number;
  /** vẽ một khung hình ngay, kể cả khi đang nghỉ */
  ve: (s: THREE.Scene, c: THREE.Camera) => void;
  /** đang nghỉ: thời gian trong mô hình đứng yên và không vẽ 3D, dồn sức máy cho hai lớp ảnh đang chuyển */
  nghi: boolean;
  dung: () => void; chay: () => void;
}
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
  return parts.filter(p => !p.stages || (p.stages.includes(a) && p.stages.includes(b))).map(p => p.id);
}


/* ---------- Tìm vật chung giữa hai cảnh ---------- */
interface Vat { id: string | null; o: THREE.Object3D[]; dau: Map<string, number>; hinh: Map<string, number[]>; nang: number; x: number; y: number; /** vật lớn hơn mà nó được tách ra */ cha?: Vat }

/** Tên của một vật: mã bộ phận, hoặc userData.vat khi vật không có thẻ tên riêng nhưng vẫn là nó ở giai đoạn khác */
const tenVat = (o: THREE.Object3D): string | undefined => o.userData.vat ?? o.userData.part;
const laLuoi = (o: THREE.Object3D): o is THREE.Mesh => !!(o as THREE.Mesh).isMesh && !!(o as THREE.Mesh).geometry?.attributes?.position;
const coPhan = (o: THREE.Object3D): boolean => o.visible && (o.userData.part !== undefined || o.children.some(coPhan));
const coLuoi = (o: THREE.Object3D): boolean => o.visible && !o.userData.dong && (laLuoi(o) || o.children.some(coLuoi));

/** Dáng của một lưới: ba cạnh hộp bao sau khi phóng, xếp từ dài tới ngắn, tính theo cạnh dài nhất (không phụ thuộc xoay hay cỡ) */
function dangKhoi(o: THREE.Mesh): number[] {
  if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
  const k = o.geometry.boundingBox!, e = o.matrixWorld.elements, d = [k.max.x - k.min.x, k.max.y - k.min.y, k.max.z - k.min.z].map((v, i) => v * Math.hypot(e[i * 4], e[i * 4 + 1], e[i * 4 + 2])).sort((a, b) => b - a);
  return d.map(v => v / Math.max(1e-9, d[0]));
}
const cungDang = (a?: number[], b?: number[]) => !a || !b || (Math.abs(a[1] - b[1]) < 0.2 && Math.abs(a[2] - b[2]) < 0.2);

/** Dấu nhận dạng của một vật: các lưới tạo nên nó (số đỉnh, màu). Hai vật dựng từ cùng một mẫu thì giống dấu */
function dauVan(os: THREE.Object3D[]): { dau: Map<string, number>; hinh: Map<string, number[]>; nang: number } {
  const dau = new Map<string, number>(), hinh = new Map<string, number[]>(); let nang = 0;
  const di = (o: THREE.Object3D) => {
    if (!o.visible || o.userData.dong) return;
    if (laLuoi(o)) {
      const vl = (Array.isArray(o.material) ? o.material[0] : o.material) as THREE.MeshStandardMaterial | undefined;
      // vật dựng từ nhiều bản sao (cỏ, sỏi, nguyên tử…): cùng mẫu là cùng loại, số bản sao chỉ tính vào độ nặng
      const im = o as unknown as THREE.InstancedMesh, dinh = o.geometry.attributes.position.count, n = dinh * (im.isInstancedMesh ? Math.max(1, im.count) : 1);
      const k = `${im.isInstancedMesh ? 'b' : ''}${dinh}:${vl?.color?.getHexString?.() ?? ''}${dinh < 80 && vl?.map ? `#${vl.map.uuid}` : ''}`, w = Math.sqrt(n); dau.set(k, (dau.get(k) || 0) + w); nang += w;
      if (!hinh.has(k)) hinh.set(k, dangKhoi(o));
    }
    o.children.forEach(di);
  };
  os.forEach(di);
  return { dau, hinh, nang };
}
function giong(a: Vat, b: Vat): number {
  let chung = 0; a.dau.forEach((w, k) => { if (b.dau.has(k) && (k[0] === 'b' || cungDang(a.hinh.get(k), b.hinh.get(k)))) chung += Math.min(w, b.dau.get(k) || 0); });
  return chung / Math.max(1e-6, a.nang + b.nang - chung);
}

/** Tách cảnh đang hiện thành các vật rời. Bộ phận có tên trong `chung` luôn là một vật riêng */
export function tachVat(goc: THREE.Object3D, camera: THREE.Camera, chung: Set<string>): Vat[] {
  const theoTen = new Map<string, THREE.Object3D[]>(), le: { id: string | null; o: THREE.Object3D }[] = [];
  const coChung = (o: THREE.Object3D): boolean => o.visible && (chung.has(tenVat(o) ?? '') || o.children.some(coChung));
  const di = (o: THREE.Object3D, ngoai: string | null) => {
    if (!o.visible || o.userData.dong) return;
    const p = tenVat(o);
    if (p !== undefined && chung.has(p)) { const m = theoTen.get(p); if (m) m.push(o); else theoTen.set(p, [o]); return; }
    const con = o.children.filter(coLuoi);
    if (coChung(o)) { if (laLuoi(o)) return; o.children.forEach(c => di(c, p ?? ngoai)); return; }
    if (p === undefined && !laLuoi(o) && (coPhan(o) || con.length === 1)) { o.children.forEach(c => di(c, ngoai)); return; }
    if (coLuoi(o)) le.push({ id: p ?? ngoai, o });
  };
  di(goc, null);
  const tao = (id: string | null, o: THREE.Object3D[]): Vat => { o[0].getWorldPosition(_v).project(camera); const x = _v.x, y = _v.y; return { id, o, ...dauVan(o), x, y }; };
  return [...Array.from(theoTen, ([id, o]) => tao(id, o)), ...le.map(q => tao(q.id, [q.o]))];
}

/* ---------- Chụp từng lớp ---------- */
interface Lop { anh: HTMLCanvasElement; x: number; y: number; w: number; h: number }

/** Vẽ cảnh rồi chép phần nằm trong khung k (bỏ trống: cả khung hình) thành một tấm ảnh trong suốt.
 *  Không đọc điểm ảnh về máy nên card đồ hoạ yếu cũng không khựng. */
function chupLop(c: Canh, W: number, H: number, k?: Khung): Lop | null {
  const cv = c.gl.domElement; c.ve(c.scene, c.camera);
  const x0 = k ? Math.max(0, Math.floor(k.x - 4)) : 0, y0 = k ? Math.max(0, Math.floor(k.y - 4)) : 0, x1 = k ? Math.min(W, Math.ceil(k.x + k.w + 4)) : W, y1 = k ? Math.min(H, Math.ceil(k.y + k.h + 4)) : H;
  if (x1 - x0 < 2 || y1 - y0 < 2) return null;
  const sx = cv.width / W, sy = cv.height / H, anh = document.createElement('canvas');
  anh.width = Math.max(1, Math.round((x1 - x0) * sx)); anh.height = Math.max(1, Math.round((y1 - y0) * sy));
  anh.getContext('2d')?.drawImage(cv, x0 * sx, y0 * sy, (x1 - x0) * sx, (y1 - y0) * sy, 0, 0, anh.width, anh.height);
  return { anh, x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** Chỉ vẽ các vật trong `os` (đèn vẫn sáng); phần khác của cảnh giữ nguyên */
function veRieng<T>(c: Canh, os: THREE.Object3D[], lam: () => T): T {
  const cam = c.camera, cu = cam.layers.mask, doi: THREE.Object3D[] = [];
  const bat = (o: THREE.Object3D) => { if (!o.layers.isEnabled(7)) { o.layers.enable(7); doi.push(o); } };
  c.scene.traverse(o => { if ((o as THREE.Light).isLight) bat(o); }); os.forEach(o => o.traverse(bat));
  cam.layers.set(7);
  try { return lam(); } finally { cam.layers.mask = cu; doi.forEach(o => o.layers.disable(7)); }
}
function anDi<T>(os: THREE.Object3D[], lam: () => T): T {
  const cu = os.map(o => o.visible); os.forEach(o => { o.visible = false; });
  try { return lam(); } finally { os.forEach((o, i) => { o.visible = cu[i]; }); }
}
/** Bóng đổ không cần tính lại khi chụp */
function khongBong<T>(gl: THREE.WebGLRenderer, lam: () => T): T {
  const m = gl.shadowMap, a = m.autoUpdate, n = m.needsUpdate; m.autoUpdate = false; m.needsUpdate = false;
  try { return lam(); } finally { m.autoUpdate = a; m.needsUpdate = n; }
}
export interface GhepDoi { a: Vat; b: Vat }
/** Ghép vật của cảnh cũ với chính nó ở cảnh mới: trùng tên bộ phận trước, rồi tới vật cùng mẫu */
export function ghepVat(A: Vat[], B: Vat[], camera: THREE.Camera, sau = 3, chiTen = false): GhepDoi[] {
  const R: GhepDoi[] = [], da = new Set<Vat>(), db = new Set<Vat>();
  const them = (a: Vat, b: Vat) => { R.push({ a, b }); da.add(a); db.add(b); };
  for (const a of A) { const b = a.id && B.find(q => q.id === a.id && !db.has(q) && (q.o.length > 0)); if (b && (giong(a, b) > 0.12 || a.id)) them(a, b); }
  if (chiTen) return R;
  const cap: { a: Vat; b: Vat; s: number; d: number }[] = [];
  for (const a of A) if (!da.has(a)) for (const b of B) if (!db.has(b)) { const s = giong(a, b); if (s > 0.55) cap.push({ a, b, s, d: Math.hypot(a.x - b.x, a.y - b.y) }); }
  cap.sort((p, q) => Math.round((q.s - p.s) * 10) || p.d - q.d);
  for (const { a, b } of cap) if (!da.has(a) && !db.has(b)) them(a, b);
  // Hai vật khác nhau nhưng có phần chung (cùng bụi cỏ, cùng cái cây): tách nhỏ hơn rồi tìm tiếp
  if (sau > 0) {
    const nho = (V: Vat[], d: Set<Vat>) => V.filter(v => !d.has(v)).flatMap(v => { const c = v.o.flatMap(o => o.children.filter(coLuoi)); return c.length ? c.map(o => { o.getWorldPosition(_v).project(camera); const x = _v.x, y = _v.y; return { id: null, o: [o], ...dauVan([o]), x, y, cha: v } as Vat; }) : v.o.some(laLuoi) ? [v] : []; });
    const A2 = nho(A, da), B2 = nho(B, db);
    if (A2.length && B2.length && A2.length * B2.length < 6000) R.push(...ghepVat(A2, B2, camera, sau - 1));
  }
  return R;
}

let dangChay: Animation[] = [];
let donLop: (() => void) | null = null;
const MEM = 'cubic-bezier(.5,.05,.2,1)';

const DI = 'cubic-bezier(.45,.02,.32,1)';

/** Khung chữ nhật (px) bao một nhóm vật, tính từ hộp bao của lưới: đủ để biết vật có dời chỗ hay không */
function khungVat(cam: THREE.Camera, W: number, H: number, os: THREE.Object3D[]): Khung | null {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  const di = (o: THREE.Object3D) => {
    if (!o.visible || o.userData.dong) return;
    if (laLuoi(o)) {
      const im = o as unknown as THREE.InstancedMesh;
      if (im.isInstancedMesh) { if (!im.boundingBox) im.computeBoundingBox(); _b.copy(im.boundingBox!); }
      else { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); _b.copy(o.geometry.boundingBox!); }
      if (!_b.isEmpty()) for (let i = 0; i < 8; i++) {
        _v.set(i & 1 ? _b.max.x : _b.min.x, i & 2 ? _b.max.y : _b.min.y, i & 4 ? _b.max.z : _b.min.z).applyMatrix4(o.matrixWorld).project(cam);
        const x = (_v.x + 1) / 2 * W, y = (1 - _v.y) / 2 * H;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    o.children.forEach(di);
  };
  os.forEach(di);
  return x1 > x0 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
}

interface Cap { a: THREE.Object3D[]; b: THREE.Object3D[]; ka: Khung; kb: Khung; /** khung chụp, gồm cả phần ruột đi kèm */ ca?: Khung; cb?: Khung; xa: number; ten: string; /** nằm sau phần còn lại của cảnh cũ, cảnh mới */ sauA?: boolean; sauB?: boolean }
interface Kich { cap: Cap[]; phuA: number; phuB: number }
const dienTich = (k: Khung) => k.w * k.h;

const hopKhung = (p: Khung, q: Khung): Khung => { const x = Math.min(p.x, q.x), y = Math.min(p.y, q.y); return { x, y, w: Math.max(p.x + p.w, q.x + q.w) - x, h: Math.max(p.y + p.h, q.y + q.h) - y }; };
/** Lưới lẻ nằm gọn trong khung của một vật đang đi (lõi trong vỏ virus, bào quan trong tế bào) thì đi cùng vật đó,
 *  để ruột không tách khỏi vỏ trên đường */
function nhanRuot(g: THREE.Object3D, cam: THREE.Camera, W: number, H: number, cap: Cap[], ben: 'a' | 'b'): void {
  const cua = new Set(cap.flatMap(c => c[ben])), kh = ben === 'a' ? 'ka' : 'kb', cr = ben === 'a' ? 'ca' : 'cb';
  cap.forEach(c => { c[cr] = c[kh]; });
  const di = (o: THREE.Object3D) => {
    if (!o.visible || cua.has(o)) return;
    if (!laLuoi(o)) { o.children.forEach(di); return; }
    const im = o as unknown as THREE.InstancedMesh, d = o.userData.dong; if (d && im.isInstancedMesh) im.computeBoundingBox();
    o.userData.dong = false; const k = khungVat(cam, W, H, [o]); o.userData.dong = d; if (!k) return;
    let tot: Cap | null = null;
    for (const c of cap) {
      const q = c[kh], w = Math.min(q.x + q.w, k.x + k.w) - Math.max(q.x, k.x), h = Math.min(q.y + q.h, k.y + k.h) - Math.max(q.y, k.y);
      if (w > 0 && h > 0 && w * h >= dienTich(k) * 0.8 && (!tot || dienTich(q) < dienTich(tot[kh]))) tot = c;
    }
    if (tot) { tot[ben].push(o); tot[cr] = hopKhung(tot[cr]!, k); }
  };
  di(g);
}

/** Vật nằm sau phần còn lại của cảnh hay nằm trước: so độ xa với những lưới lẻ chồng lên nó trên khung hình */
function namSau(g: THREE.Object3D, cam: THREE.Camera, W: number, H: number, cap: Cap[], ben: 'a' | 'b'): boolean[] {
  const cua = new Set(cap.flatMap(c => c[ben])), le: { k: Khung; z: number }[] = [], m = new THREE.Vector3(), inv = cam.matrixWorldInverse;
  const zGiua = (o: THREE.Mesh) => { const im = o as unknown as THREE.InstancedMesh; _b.copy(im.isInstancedMesh ? im.boundingBox! : o.geometry.boundingBox!); return -_b.getCenter(m).applyMatrix4(o.matrixWorld).applyMatrix4(inv).z; };
  const luoi = (o: THREE.Object3D, ra: (o: THREE.Mesh, k: Khung) => void, bo: boolean) => {
    if (!o.visible || o.userData.dong || (bo && cua.has(o))) return;
    if (laLuoi(o)) { const con = o.children; o.children = []; const k = khungVat(cam, W, H, [o]); o.children = con; if (k) ra(o, k); }
    o.children.forEach(c => luoi(c, ra, bo));
  };
  luoi(g, (o, k) => { if (dienTich(k) > 30) le.push({ k, z: zGiua(o) }); }, true);
  return cap.map(c => {
    let z = 0, n = 0, truoc = 0, sau = 0;
    c[ben].forEach(v => luoi(v, (o, k) => { const w = dienTich(k); z += zGiua(o) * w; n += w; }, false));
    if (!n) return false;
    z /= n; const q = c[ben === 'a' ? 'ka' : 'kb'];
    for (const l of le) { const w = Math.min(q.x + q.w, l.k.x + l.k.w) - Math.max(q.x, l.k.x), h = Math.min(q.y + q.h, l.k.y + l.k.h) - Math.max(q.y, l.k.y); if (w > 0 && h > 0) { if (l.z < z) truoc += w * h; else sau += w * h; } }
    return truoc > sau * 1.1 && truoc > dienTich(q) * 0.04;
  });
}

/** Chọn những vật sẽ biến hình từ cảnh cũ (nhóm ga, máy quay camA) sang cảnh mới (nhóm gb, máy quay camB) */
export function lapKich(ga: THREE.Object3D, gb: THREE.Object3D, camA: THREE.Camera, camB: THREE.Camera, W: number, H: number, chung: string[], ep?: { tu: string[]; vao: string[] } | null, chiTen = false): Kich {
  const va = ga.visible, vb = gb.visible; ga.visible = gb.visible = true; ga.updateMatrixWorld(true); gb.updateMatrixWorld(true);
  try {
    const D: { a: THREE.Object3D[]; b: THREE.Object3D[]; ten: string }[] = [];
    const vat = (g: THREE.Object3D) => { const S = new Set<string>(); g.traverseVisible(o => { if (o.userData.vat) S.add(o.userData.vat); }); return S; }, ten = (g: THREE.Object3D) => { const S = vat(g); g.traverseVisible(o => { if (o.userData.part) S.add(o.userData.part); }); return S; };
    const vA = vat(ga), vB = vat(gb), tA = ten(ga), tB = ten(gb); chung = [...chung, ...[...vA].filter(x => tB.has(x)), ...[...vB].filter(x => tA.has(x))];
    let A = tachVat(ga, camA, new Set([...chung, ...(ep?.tu || [])])), B = tachVat(gb, camB, new Set([...chung, ...(ep?.vao || [])]));
    if (ep) {
      const a = A.filter(v => v.id && ep.tu.includes(v.id)), b = B.filter(v => v.id && ep.vao.includes(v.id));
      if (a.length && b.length) { D.push({ a: a.flatMap(v => v.o), b: b.flatMap(v => v.o), ten: ep.tu.join('+') }); A = A.filter(v => !a.includes(v)); B = B.filter(v => !b.includes(v)); }
    }
    // Phần chung chiếm gần hết vật lớn chứa nó ở cả hai bên (vòng kính của trường nhìn, khung của tấm bảng):
    // cho cả vật lớn cùng đi, phần bên trong chồng mờ ngay trên đường, không để ruột tách khỏi vỏ
    const G = ghepVat(A, B, camB, 3, chiTen), dt = new Map<Vat, number>();
    const cua = (v: Vat, cam: THREE.Camera) => { let n = dt.get(v); if (n === undefined) { const k = khungVat(cam, W, H, v.o); n = k ? dienTich(k) : 0; dt.set(v, n); } return n; };
    const thuoc = (v: Vat | undefined, c: Vat): boolean => { for (; v; v = v.cha) if (v === c) return true; return false; };
    for (let i = 0; i < G.length; i++) for (;;) {
      const { a, b } = G[i], ca = a.cha, cb = b.cha;
      if (!ca || !cb || cua(a, camA) < cua(ca, camA) * 0.6 || cua(b, camB) < cua(cb, camB) * 0.6 || G.some(q => thuoc(q.a, ca) !== thuoc(q.b, cb))) break;
      const giu = G[i]; for (let j = G.length - 1; j >= 0; j--) if (G[j] !== giu && thuoc(G[j].a, ca)) { G.splice(j, 1); if (j < i) i--; }
      G[i] = { a: ca, b: cb };
    }
    D.push(...G.map(q => ({ a: q.a.o, b: q.b.o, ten: q.a.id || q.b.id || '·' })));
    const L: Cap[] = [];
    for (const d of D) {
      const ka = khungVat(camA, W, H, d.a), kb = khungVat(camB, W, H, d.b);
      if (!ka || !kb || Math.max(dienTich(ka), dienTich(kb)) < W * H * 0.0012) continue;
      // một vật đứng riêng ở cảnh này, thành nhiều vật rải ra ở cảnh kia: phóng theo khung chung sẽ sai cỡ, để chồng mờ
      if (d !== D[0] || !ep) { const l = Math.abs(Math.log((ka.w / Math.max(1, ka.h)) / (kb.w / Math.max(1, kb.h)))); if (l > 1.03) continue; }
      d.b[0].getWorldPosition(_v); L.push({ ...d, ka, kb, xa: _v.distanceTo(camB.getWorldPosition(new THREE.Vector3())) });
    }
    // những vật dời chỗ y như nhau (nhất là các vật đứng yên) gộp thành một lớp
    const doi = (c: Cap) => { const s = Math.sqrt(dienTich(c.kb) / Math.max(1, dienTich(c.ka))); return { s, x: c.kb.x + c.kb.w / 2 - s * (c.ka.x + c.ka.w / 2), y: c.kb.y + c.kb.h / 2 - s * (c.ka.y + c.ka.h / 2) }; };
    const gop: Cap[] = [];
    for (const c of L.sort((p, q) => dienTich(q.kb) - dienTich(p.kb))) {
      const t = doi(c), g = gop.find(q => { const u = doi(q); return Math.abs(u.s - t.s) < 0.012 && Math.hypot(u.x - t.x, u.y - t.y) < W * 0.012; });
      if (!g) { gop.push({ ...c, a: [...c.a], b: [...c.b] }); continue; }
      g.a.push(...c.a); g.b.push(...c.b); g.ten += '+' + c.ten; g.xa = Math.max(g.xa, c.xa);
      g.ka = hopKhung(g.ka, c.ka); g.kb = hopKhung(g.kb, c.kb);
    }
    const cap = gop.slice(0, 8), tong = (cam: THREE.Camera, g: THREE.Object3D) => { const k = khungVat(cam, W, H, [g]); return k ? dienTich(k) : 1; };
    nhanRuot(ga, camA, W, H, cap, 'a'); nhanRuot(gb, camB, W, H, cap, 'b');
    const sA = namSau(ga, camA, W, H, cap, 'a'), sB = namSau(gb, camB, W, H, cap, 'b'); cap.forEach((c, i) => { c.sauA = sA[i]; c.sauB = sB[i]; });
    const phu = (k: 'ka' | 'kb', t: number) => Math.min(1, cap.reduce((n, c) => n + dienTich(c[k]), 0) / t);
    return { cap, phuA: phu('ka', tong(camA, ga)), phuB: phu('kb', tong(camB, gb)) };
  } finally { ga.visible = va; gb.visible = vb; }
}

const banGiaiDoan = (scene: THREE.Scene): THREE.Object3D[] => { const L: THREE.Object3D[] = []; scene.traverse(o => { if (o.userData.__stageCopy) L.push(o); }); return L; };

export function chuyenCanh(o: {
  host: HTMLElement; nhan: HTMLElement | null; canh: Canh;
  /** đang tiến (1) hay lùi (-1) */
  huong: 1 | -1;
  /** giai đoạn đang đứng và giai đoạn sẽ tới */
  tu: number; den: number;
  /** bộ phận có tên ở cả hai giai đoạn */
  chung: string[];
  /** bỏ trống: tự tìm vật chung để biến hình, không có thì lướt */
  kieu?: KieuChuyen; ms: number; doi: () => void; xong: () => void;
}): void {
  const { host, nhan, canh, huong, ms, doi } = o;
  const cv = canh.gl.domElement;
  donLop?.(); // đang chuyển dở mà bấm tiếp: kết thúc ngay lần trước
  if (!cv.width || typeof cv.animate !== 'function') { doi(); o.xong(); return; }
  const W = host.clientWidth, H = host.clientHeight;

  // 1. Chụp cảnh cũ cùng nhãn của nó
  canh.ve(canh.scene, canh.camera);
  const camA = canh.camera.clone(); camA.updateMatrixWorld();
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
  const kieu = it ? 'luot' : o.kieu, toi = huong > 0;
  const haiBen = !!kieu && typeof kieu !== 'string' && Array.isArray(kieu.tu) && Array.isArray(kieu.vao) && typeof kieu.tu[0] === 'string' && typeof kieu.vao[0] === 'string';
  const phong = kieu && typeof kieu !== 'string' && !haiBen ? kieu : null;
  const do_ = (x?: string[] | V3): Khung | null => (x && typeof x[0] === 'number' ? khungDiem(canh, W, H, x as V3) : khungBoPhan(canh, W, H, (x as string[]) || null));
  const A = phong && do_(toi ? phong.tu : phong.vao);
  host.insertBefore(lop, nhan && nhan.parentElement === host ? nhan : null);
  cv.style.opacity = '0';
  if (nhan) nhan.style.opacity = '0';
  let hen = 0;
  donLop = () => {
    clearTimeout(hen); canh.chay();
    lop.remove(); dangChay.forEach(a => a.cancel()); dangChay = [];
    cv.style.opacity = ''; cv.style.transformOrigin = ''; if (nhan) nhan.style.opacity = '';
    donLop = null;
  };
  const luot = donLop;
  const chay = (el: HTMLElement, f: Keyframe[], q: KeyframeAnimationOptions) => { const a = el.animate(f, { fill: 'both', ...q }); dangChay.push(a); return a; };
  if (chuCu) chay(chuCu, [{ opacity: 1 }, { opacity: 0 }], { duration: 180 }); // nhãn cũ mờ đi ngay lúc bấm
  doi();

  // Ảnh cũ đứng yên cho tới khi cảnh mới dựng xong rồi mới cho chạy
  let cho = 0;
  const doiDung = () => {
    if (donLop !== luot) return; // đã bấm sang chỗ khác
    if (canh.moc !== o.den && ++cho < 90) { requestAnimationFrame(doiDung); return; }
    chayCanh();
  };
  /** mo: phần chặng đường mà từ đó cảnh 3D chạy lại */
  const ket = (xong: Animation, dai: number, mo: number) => {
    canh.dung(); hen = window.setTimeout(() => canh.chay(), dai * mo);
    // Nhãn mới chỉ hiện khi hình đã đứng yên
    chay(nhan || lop, nhan ? [{ opacity: 0 }, { opacity: 0, offset: 0.86 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 1 }], { duration: dai + 240 });
    xong.onfinish = () => { lop.style.display = 'none'; if (donLop === luot) o.xong(); };
    dangChay[dangChay.length - 1].onfinish = () => { if (donLop === luot) luot(); };
  };

  /** Biến hình: mỗi vật chung là một lớp ảnh tự đi từ khung cũ sang khung mới */
  const bienHinh = (): boolean => {
    const ban = banGiaiDoan(canh.scene), ga = ban[o.tu], gb = ban[o.den]; if (!ga || !gb) return false;
    const camB = canh.camera, ep = haiBen ? (kieu as { tu: string[]; vao: string[] }) : null;
    const l0 = performance.now(), K = lapKich(ga, gb, camA, camB, W, H, o.chung, ep && !toi ? { tu: ep.vao, vao: ep.tu } : ep, kieu === 'ten'), l1 = performance.now();
    if (!K.cap.length || (!ep && Math.max(K.phuA, K.phuB) < 0.1)) return false;
    const chup = (g: THREE.Object3D, cam: THREE.Camera, ben: 'a' | 'b') => {
      const va = ga.visible, vb = gb.visible; ga.visible = g === ga; gb.visible = g === gb;
      const c2: Canh = { ...canh, camera: cam };
      try {
        const nen = anDi(K.cap.flatMap(c => c[ben]), () => chupLop(c2, W, H));
        return { nen, vat: K.cap.map(c => veRieng(c2, c[ben], () => chupLop(c2, W, H, ben === 'a' ? c.ca || c.ka : c.cb || c.kb))) };
      } finally { ga.visible = va; gb.visible = vb; }
    };
    const [CU, MOI] = khongBong(canh.gl, () => [chup(ga, camA, 'a'), chup(gb, camB, 'b')] as const);
    if ((window as unknown as { __thu?: boolean }).__thu) console.log(`bienHinh ghép ${Math.round(l1 - l0)} ms, chụp ${Math.round(performance.now() - l1)} ms, ${K.cap.length} vật: ${K.cap.map(c => `${c.ten}(${c.a.length}/${c.b.length}${c.sauA ? ' sau' : ''}${c.sauB ? ' sauB' : ''})`).join(' ').slice(0, 300)}`);
    canh.ve(canh.scene, canh.camera);
    const dat = (l: Lop) => { l.anh.style.cssText = `position:absolute;left:${l.x}px;top:${l.y}px;width:${l.w}px;height:${l.h}px;will-change:transform,opacity`; return l.anh; };
    const san = document.createElement('div'); san.style.cssText = 'position:absolute;inset:0'; lop.insertBefore(san, anh);
    // thứ tự chồng: vật nằm sau (1), phần còn lại của cảnh (2), vật nằm trước (3)
    const tang = (e: HTMLElement, z: number) => { e.style.zIndex = String(z); san.appendChild(e); };
    // phần còn lại của cảnh trôi nhẹ theo hướng các vật chính đang đi, để cả khung hình chuyển động cùng nhau
    let nx = 0, ny = 0, n = 0;
    K.cap.forEach(({ ka: a, kb: b }) => { const w = Math.sqrt(b.w * b.h); nx += (b.x + b.w / 2 - a.x - a.w / 2) * w; ny += (b.y + b.h / 2 - a.y - a.h / 2) * w; n += w; });
    const kep = (v: number, m: number) => Math.max(-m, Math.min(m, v)), tx = n ? kep(nx / n * 0.3, W * 0.07) : 0, ty = n ? kep(ny / n * 0.3, H * 0.07) : 0;
    const dai = ms * 1.15, T = { duration: dai, easing: DI };
    if (CU.nen) { const e = dat(CU.nen); tang(e, 2); chay(e, [{ transform: 'none' }, { transform: `translate(${tx}px,${ty}px)` }], T); chay(e, [{ opacity: 1 }, { opacity: 1, offset: 0.06 }, { opacity: 0, offset: 0.55 }, { opacity: 0 }], { duration: dai }); }
    if (MOI.nen) { const e = dat(MOI.nen); tang(e, 2); chay(e, [{ transform: `translate(${-tx}px,${-ty}px)` }, { transform: 'none' }], T); chay(e, [{ opacity: 0 }, { opacity: 0, offset: 0.34 }, { opacity: 1, offset: 0.9 }, { opacity: 1 }], { duration: dai }); }
    // lớp ảnh l phóng s lần rồi dời sao cho điểm (x, y) của khung cũ rơi đúng vào s·x + ox, s·y + oy
    const doi_ = (l: Lop, s: number, ox: number, oy: number) => `translate(${(s * l.x + ox - l.x).toFixed(2)}px,${(s * l.y + oy - l.y).toFixed(2)}px) scale(${s.toFixed(4)})`;
    K.cap.map((c, i) => ({ c, a: CU.vat[i], b: MOI.vat[i] })).sort((p, q) => q.c.xa - p.c.xa).forEach(({ c: { ka, kb, sauA, sauB }, a, b }) => {
      const s = Math.min(9, Math.max(1 / 9, Math.sqrt((kb.w * kb.h) / Math.max(1, ka.w * ka.h))));
      const ox = kb.x + kb.w / 2 - s * (ka.x + ka.w / 2), oy = kb.y + kb.h / 2 - s * (ka.y + ka.h / 2);
      if (a) {
        const e = dat(a); e.style.transformOrigin = '0 0'; tang(e, sauA ? 1 : 3);
        chay(e, [{ transform: 'none' }, { transform: doi_(a, s, ox, oy) }], T);
        chay(e, [{ opacity: 1 }, { opacity: 1, offset: 0.42 }, { opacity: 0, offset: 0.6 }, { opacity: 0 }], { duration: dai });
      }
      if (b) {
        const e = dat(b); e.style.transformOrigin = '0 0'; tang(e, sauB ? 1 : 3);
        chay(e, [{ transform: doi_(b, 1 / s, -ox / s, -oy / s) }, { transform: 'none' }], T);
        chay(e, [{ opacity: 0 }, { opacity: 0, offset: 0.26 }, { opacity: 1, offset: 0.46 }, { opacity: 1 }], { duration: dai });
      }
    });
    // ảnh cũ nguyên khối nhường chỗ cho các lớp rời; cuối chặng các lớp nhường chỗ cho cảnh 3D thật
    chay(anh, [{ opacity: 1 }, { opacity: 0 }], { duration: 110 });
    chay(cv, [{ opacity: 0 }, { opacity: 0, offset: 0.86 }, { opacity: 1, offset: 0.94 }, { opacity: 1 }], { duration: dai });
    ket(chay(san, [{ opacity: 1 }, { opacity: 1, offset: 0.93 }, { opacity: 0 }], { duration: dai }), dai, 0.74);
    return true;
  };

  const chayCanh = () => {
    cv.style.opacity = '0';
    if (!it && !phong && kieu !== 'luot') {
      let ok = false; try { ok = bienHinh(); } catch (e) { console.warn('bienHinh', e); }
      if (ok) { cv.style.opacity = ''; if (nhan) nhan.style.opacity = ''; return; }
    }
    const B = phong && do_(toi ? phong.vao : phong.tu);
    canh.ve(canh.scene, canh.camera);
    cv.style.opacity = ''; if (nhan) nhan.style.opacity = '';
    let xong: Animation, dai = ms;
    if (phong && A && B) {
      const gh = 7;
      const s = Math.min(gh, Math.max(1 / gh, Math.sqrt((B.w * B.h) / Math.max(1, A.w * A.h))));
      const ax = A.x + A.w / 2, ay = A.y + A.h / 2, bx = B.x + B.w / 2, by = B.y + B.h / 2;
      lop.style.transformOrigin = `${ax}px ${ay}px`; cv.style.transformOrigin = `${bx}px ${by}px`;
      xong = chay(lop, [{ transform: 'none' }, { transform: `translate(${bx - ax}px,${by - ay}px) scale(${s})` }], { duration: ms, easing: MEM });
      chay(cv, [{ transform: `translate(${ax - bx}px,${ay - by}px) scale(${1 / s})` }, { transform: 'none' }], { duration: ms, easing: MEM });
      chay(anh, [{ opacity: 1 }, { opacity: 1, offset: 0.3 }, { opacity: 0, offset: 0.78 }, { opacity: 0 }], { duration: ms });
      chay(cv, [{ opacity: 0 }, { opacity: 0, offset: 0.12 }, { opacity: 1, offset: 0.58 }, { opacity: 1 }], { duration: ms });
    } else if (!it) {
      // trôi một đoạn ngắn và chồng mờ: mắt theo kịp, không bị giật như khi cả khung lao ngang màn hình
      const d = W * 0.16 * (toi ? 1 : -1);
      xong = chay(lop, [{ transform: 'none' }, { transform: `translateX(${-d}px)` }], { duration: dai, easing: DI });
      chay(cv, [{ transform: `translateX(${d}px)` }, { transform: 'none' }], { duration: dai, easing: DI });
      chay(anh, [{ opacity: 1 }, { opacity: 0, offset: 0.55 }, { opacity: 0 }], { duration: dai });
      chay(cv, [{ opacity: 0 }, { opacity: 0, offset: 0.18 }, { opacity: 1, offset: 0.78 }, { opacity: 1 }], { duration: dai });
    } else {
      dai = 220; xong = chay(lop, [{ opacity: 1 }, { opacity: 0 }], { duration: 220 });
    }
    ket(xong, dai, 0.86);
  };
  requestAnimationFrame(doiDung);
}
