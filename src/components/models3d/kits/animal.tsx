import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

/**
 * Kit động vật (đợt 3) — FinchReal: chim sẻ Galápagos dựng thật, không ghép ellipsoid.
 * - Thân + đầu là MỘT lưới liền loft theo mặt cắt dọc (custom BufferGeometry):
 *   profile cổ–đầu–mặt nối liên tục vào thân, không đường nối, không khối cầu rời.
 * - 3 kiểu mỏ là 3 geometry riêng (nhỏ nhọn ăn côn trùng / vừa / to dày nứt hạt),
 *   mỗi mỏ gồm hàm trên + hàm dưới loft riêng, sống mỏ (culmen) cong đúng kiểu.
 * - Cánh gấp: lớp lông xếp chồng (lông bay sơ cấp/thứ cấp + 3 hàng lông bao)
 *   bằng InstancedMesh lông phiến cong; đuôi lông lái dài có khía giữa.
 * - Chân có đốt (đùi–cổ chân–bàn), 3 ngón trước + 1 ngón sau quặp cành, vuốt cong.
 * - Mắt giác mạc bóng (clearcoat) + điểm sáng; màu lông chuyển lưng–bụng–mũ đầu
 *   theo vertex color kèm vân sọc/noise.
 * - BranchReal: cành cây vỏ vân (gờ dọc + khe tối màu theo vertex color), chồi + lá.
 * Mọi geometry/vật liệu dùng chung qua cache module: nhiều cá thể + nhiều bản
 * giai đoạn dựng sẵn (StageCopy) không tạo/upload lại hình học.
 */

export type V3 = [number, number, number];
export type BeakKind = 'small' | 'medium' | 'large';

export interface Plumage {
  back: string;   // lưng
  belly: string;  // bụng/ngực
  cap: string;    // mũ đầu
  cheek: string;  // má
  wing: string;   // lông cánh
  wingBar: string;// vạch cánh (hàng lông bao lớn)
  tail: string;   // đuôi
}

/** Màu loài tự nhiên (nâu/xám/đen/ô liu/cát) — phân biệt được nhưng không sặc sỡ */
export const FINCH_PLUMAGES: Record<string, Plumage> = {
  nau:    { back: '#6b4f35', belly: '#e9dcc4', cap: '#46321f', cheek: '#8a6b4a', wing: '#54402c', wingBar: '#d9c9a8', tail: '#4a3826' },
  xam:    { back: '#6e7278', belly: '#e4e7ea', cap: '#3a3e44', cheek: '#9aa0a6', wing: '#565b61', wingBar: '#e8ebee', tail: '#43484e' },
  den:    { back: '#322c29', belly: '#57504a', cap: '#1e1a17', cheek: '#403934', wing: '#2a2522', wingBar: '#8d8478', tail: '#211d1a' },
  nauDo:  { back: '#7d5233', belly: '#f0dfc2', cap: '#54341e', cheek: '#a97a4e', wing: '#654026', wingBar: '#ecd9b4', tail: '#52331e' },
  oLiu:   { back: '#6d6a45', belly: '#ece5c8', cap: '#4c4a2e', cheek: '#97936a', wing: '#59563a', wingBar: '#e2dcba', tail: '#494730' },
  cat:    { back: '#9a7f5c', belly: '#f4ecd9', cap: '#6f5638', cheek: '#bfa27c', wing: '#7d6547', wingBar: '#f2e7cd', tail: '#66503a' },
};

/* ---------------- tiện ích ---------------- */
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sstep = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
/** noise xác định (không random mỗi render) */
const noise = (x: number, y: number) =>
  0.5 + 0.28 * Math.sin(x * 3.1 + y * 5.3) + 0.22 * Math.sin(x * 7.7 - y * 4.1 + 1.7);

const _c1 = new THREE.Color(); const _c2 = new THREE.Color();
function mixCol(out: THREE.Color, a: string, b: string, u: number) {
  _c1.set(a); _c2.set(b); out.copy(_c1).lerp(_c2, clamp01(u)); return out;
}

/** Gộp các geometry indexed (position/normal/color) thành một lưới */
function mergeGeos(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  let vCount = 0, iCount = 0;
  for (const g of geos) { vCount += g.attributes.position.count; iCount += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(vCount * 3), nor = new Float32Array(vCount * 3), col = new Float32Array(vCount * 3);
  const idx = new Uint32Array(iCount);
  let vo = 0, io = 0;
  for (const g of geos) {
    const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color;
    pos.set(p.array as Float32Array, vo * 3);
    if (n) nor.set(n.array as Float32Array, vo * 3);
    if (c) col.set(c.array as Float32Array, vo * 3); else col.fill(1, vo * 3, (vo + p.count) * 3);
    if (g.index) { const ia = g.index.array; for (let i = 0; i < ia.length; i++) idx[io++] = ia[i] + vo; }
    else for (let i = 0; i < p.count; i++) idx[io++] = i + vo;
    vo += p.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}

/** Tô màu đều (kèm biến thiên nhẹ) cho geometry nguyên thuỷ rồi biến đổi */
function paint(geo: THREE.BufferGeometry, c: string, vary = 0): THREE.BufferGeometry {
  geo.deleteAttribute('uv');
  const p = geo.attributes.position;
  const col = new Float32Array(p.count * 3);
  const base = new THREE.Color(c); const tmp = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const f = 1 + vary * (noise(p.getX(i) * 6, p.getY(i) * 6 + p.getZ(i) * 4) - 0.5);
    tmp.copy(base).multiplyScalar(f);
    col[i * 3] = tmp.r; col[i * 3 + 1] = tmp.g; col[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}

/** Đoạn ống thon nối 2 điểm (đốt chân, ngón, vuốt) — loft tự dựng, không khối trụ trơn */
function segGeo(a: V3, b: V3, r1: number, r2: number, c: string, radial = 10, vary = 0.08): THREE.BufferGeometry {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const axis = vb.clone().sub(va).normalize();
  const helper = Math.abs(axis.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const u = new THREE.Vector3().crossVectors(axis, helper).normalize();
  const v = new THREE.Vector3().crossVectors(axis, u).normalize();
  const rings: [THREE.Vector3, number][] = [[va, r1], [va.clone().lerp(vb, 0.55), (r1 + r2) / 2], [vb, r2]];
  const pos: number[] = [], idx: number[] = [];
  rings.forEach(([ctr, r], ri) => {
    for (let j = 0; j < radial; j++) {
      const th = (j / radial) * Math.PI * 2;
      // gờ vảy nhẹ quanh đốt chân
      const rr = r * (1 + 0.05 * Math.sin(th * 5 + ri * 2.1));
      const pt = ctr.clone().addScaledVector(u, Math.cos(th) * rr).addScaledVector(v, Math.sin(th) * rr);
      pos.push(pt.x, pt.y, pt.z);
      if (ri > 0) {
        const A = (ri - 1) * radial + j, B = (ri - 1) * radial + ((j + 1) % radial);
        const C = ri * radial + j, D = ri * radial + ((j + 1) % radial);
        idx.push(A, C, B, B, C, D);
      }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return paint(g, c, vary);
}

/* ---------------- vật liệu dùng chung ---------------- */
const MAT = {
  body: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.82, sheen: 0.6, sheenRoughness: 0.7, sheenColor: new THREE.Color('#fff4e0'), clearcoat: 0.04, envMapIntensity: 0.7 }),
  feather: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.85, sheen: 0.55, sheenRoughness: 0.65, sheenColor: new THREE.Color('#fff4e0'), side: THREE.DoubleSide, envMapIntensity: 0.7 }),
  beak: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4, envMapIntensity: 0.85 }),
  eye: new THREE.MeshPhysicalMaterial({ color: '#17100b', roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.2 }),
  highlight: new THREE.MeshBasicMaterial({ color: '#ffffff' }),
  eyeRing: new THREE.MeshPhysicalMaterial({ color: '#e8dcc2', roughness: 0.65, sheen: 0.5, sheenColor: new THREE.Color('#fff4e0'), envMapIntensity: 0.6 }),
  leg: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, envMapIntensity: 0.55 }),
  bark: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, envMapIntensity: 0.45 }),
};

/* ---------------- thân + đầu: một lưới loft liền ---------------- */
/** Profile mặt cắt dọc: [x, tâmY, bánKínhTrên, bánKínhDưới, bánKínhNgang]
 *  x: -1.05 gốc đuôi → 1.14 mặt (nơi gắn mỏ). Đầu là đoạn cuối của cùng profile:
 *  cổ thu lại, má phồng, trán dốc, mặt phẳng — liền một lưới, không ghép cầu. */
const BODY_PROFILE: number[][] = [
  [-1.00, 0.04, 0.15, 0.13, 0.14],
  [-0.86, 0.05, 0.31, 0.27, 0.28],
  [-0.56, 0.06, 0.46, 0.42, 0.40],
  [-0.22, 0.06, 0.53, 0.52, 0.45],
  [ 0.08, 0.07, 0.54, 0.57, 0.46],
  [ 0.34, 0.14, 0.48, 0.48, 0.42],
  [ 0.52, 0.26, 0.41, 0.38, 0.37],
  [ 0.66, 0.40, 0.42, 0.37, 0.37],
  [ 0.80, 0.51, 0.43, 0.38, 0.37],
  [ 0.92, 0.55, 0.37, 0.33, 0.32],
  [ 1.00, 0.50, 0.28, 0.27, 0.25],
  [ 1.06, 0.44, 0.17, 0.18, 0.17],
];

/** Nội suy Catmull-Rom trên profile để mặt cắt chuyển mượt */
function sampleProfile(profile: number[][], rings: number): number[][] {
  const out: number[][] = [];
  const n = profile.length;
  for (let i = 0; i < rings; i++) {
    const u = (i / (rings - 1)) * (n - 1);
    const k = Math.min(n - 2, Math.floor(u));
    const f = u - k;
    const p0 = profile[Math.max(0, k - 1)], p1 = profile[k], p2 = profile[k + 1], p3 = profile[Math.min(n - 1, k + 2)];
    const row: number[] = [];
    for (let j = 0; j < profile[0].length; j++) {
      const v = 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * f + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * f * f + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * f * f * f);
      row.push(j === 0 ? lerp(p1[0], p2[0], f) : Math.max(0.02, v));
    }
    out.push(row);
  }
  return out;
}

const _bodyCache = new Map<string, THREE.BufferGeometry>();
export function bodyGeometry(pl: Plumage): THREE.BufferGeometry {
  const key = Object.values(pl).join('|');
  const hit = _bodyCache.get(key);
  if (hit) return hit;
  const rings = sampleProfile(BODY_PROFILE, 40);
  const RAD = 36;
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  const tmp = new THREE.Color(), tmp2 = new THREE.Color();
  rings.forEach(([x, cy, ryT, ryB, rz], ri) => {
    for (let j = 0; j < RAD; j++) {
      const th = (j / RAD) * Math.PI * 2;
      const s = Math.sin(th), c = Math.cos(th); // s>0 lưng, s<0 bụng, c=±1 hai bên
      const ry = s >= 0 ? ryT : ryB;
      // ức có gờ nhẹ (keel) ở ngực, lưng hơi phẳng
      const keel = 1 - 0.16 * Math.pow(Math.max(0, -s), 3) * sstep(-0.5, 0.1, x) * (1 - sstep(0.45, 0.75, x));
      const flat = 1 - 0.05 * Math.pow(Math.max(0, s), 4);
      const y = cy + s * ry * flat;
      const z = c * rz * keel;
      pos.push(x, y, z);
      /* ---- màu lông ---- */
      // lưng ↔ bụng chuyển mềm ở sườn
      mixCol(tmp, pl.belly, pl.back, sstep(-0.28, 0.34, s));
      // vân sọc dọc lưng (lông sẻ có sọc nâu/đen)
      if (s > -0.1) {
        const streak = Math.pow(0.5 + 0.5 * Math.sin(th * 11 + noise(x * 2.2, th) * 3.2), 2.2);
        tmp.multiplyScalar(1 - 0.20 * streak * sstep(-0.1, 0.55, s) * (1 - sstep(0.55, 0.8, x)));
      }
      // sườn/bụng vân mờ + ấm dần về ngực
      if (s < 0.15) {
        const flank = Math.pow(0.5 + 0.5 * Math.sin(th * 9 + 1.3), 3) * sstep(0.15, -0.35, s);
        tmp.multiplyScalar(1 - 0.08 * flank);
        mixCol(tmp2, pl.belly, '#f7ecd4', 0.55 * sstep(0.1, -0.9, s) * sstep(-0.6, 0.35, x));
        tmp.lerp(tmp2, 0.5 * sstep(0.05, -0.7, s));
      }
      // đầu: mũ sẫm trên đỉnh, má sáng hai bên, họng nhạt
      const headU = sstep(0.46, 0.70, x);
      if (headU > 0) {
        mixCol(tmp2, pl.cheek, pl.cap, sstep(0.05, 0.62, s));
        tmp.lerp(tmp2, headU * (0.35 + 0.65 * sstep(-0.55, 0.25, s)));
        // vệt sẫm qua mắt (lore/eye-stripe) hai bên mặt
        const dEye = Math.hypot(x - 0.88, y - 0.60, Math.abs(z) - 0.27);
        tmp.multiplyScalar(1 - 0.38 * sstep(0.20, 0.05, dEye));
      }
      // noise lông mịn toàn thân
      tmp.multiplyScalar(0.94 + 0.10 * noise(x * 9 + th * 2.4, y * 9 - th));
      col.push(tmp.r, tmp.g, tmp.b);
      if (ri > 0) {
        const a = (ri - 1) * RAD + j, b = (ri - 1) * RAD + ((j + 1) % RAD);
        const cc = ri * RAD + j, d = ri * RAD + ((j + 1) % RAD);
        idx.push(a, cc, b, b, cc, d);
      }
    }
  });
  // nắp gốc đuôi + mặt (mặt bị mỏ che gần hết)
  const cap = (ring: number, cx: number, cy: number, flip: boolean) => {
    const ci = pos.length / 3;
    pos.push(cx, cy, 0);
    mixCol(tmp, pl.back, pl.belly, 0.4); col.push(tmp.r, tmp.g, tmp.b);
    for (let j = 0; j < RAD; j++) {
      const a = ring * RAD + j, b = ring * RAD + ((j + 1) % RAD);
      if (flip) idx.push(ci, b, a); else idx.push(ci, a, b);
    }
  };
  cap(0, -1.06, 0.04, true);
  cap(rings.length - 1, 1.08, 0.44, false);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  _bodyCache.set(key, geo);
  return geo;
}

/* ---------------- mỏ: 3 kiểu, geometry riêng ---------------- */
const BEAK_SPEC: Record<BeakKind, { len: number; h: number; w: number; drop: number; arch: number; upperFrac: number }> = {
  // nhỏ nhọn ăn côn trùng: dài, mảnh, đầu kim
  small:  { len: 0.64, h: 0.155, w: 0.125, drop: 0.13, arch: -0.01, upperFrac: 0.58 },
  // vừa: hình nón cân đối
  medium: { len: 0.46, h: 0.38, w: 0.30, drop: 0.07, arch: 0.015, upperFrac: 0.60 },
  // to dày nứt hạt cứng: sâu, rộng, sống mỏ vồng rồi quặp xuống, đầu tù khoẻ
  large:  { len: 0.50, h: 0.66, w: 0.52, drop: 0.19, arch: 0.06, upperFrac: 0.56 },
};

function beakPartGeometry(kind: BeakKind, upper: boolean): THREE.BufferGeometry {
  const sp = BEAK_SPEC[kind];
  const RINGS = 18, RAD = 24;
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  const tmp = new THREE.Color();
  for (let i = 0; i < RINGS; i++) {
    const u = i / (RINGS - 1); // 0 gốc → 1 đầu mỏ
    // tiết diện thu dần: hàm trên cong lồi (culmen), đầu nhọn/tù theo kiểu
    const taper = Math.pow(1 - u, kind === 'large' ? 0.72 : 0.95);
    const swell = 0.80 + 0.20 * Math.sin(Math.min(1, u * 3) * Math.PI * 0.5);
    const hTot = Math.max(0.012, sp.h * swell * (0.18 + 0.82 * taper));
    const wTot = Math.max(0.010, sp.w * swell * (0.16 + 0.84 * Math.pow(1 - u, 0.85)));
    const cx = 0.96 + u * sp.len;
    // đường miệng: gốc y=0.43, đầu chúc xuống; sống mỏ large vồng lên trước khi quặp
    const mouthY = 0.44 - sp.drop * u * u + (upper ? sp.arch * Math.sin(u * Math.PI * 0.85) : 0);
    const hUp = hTot * sp.upperFrac, hLo = hTot * (1 - sp.upperFrac);
    for (let j = 0; j < RAD; j++) {
      const th = (j / RAD) * Math.PI * 2;
      const s = Math.sin(th), c = Math.cos(th);
      let y: number, z: number;
      if (upper) {
        // nửa trên tiết diện giọt nước: sống mỏ hẹp thành gờ, hai bên má mỏ phồng
        y = mouthY + Math.max(0, s) * hUp - Math.max(0, -s) * 0.012;
        z = c * (wTot / 2) * (1 - 0.42 * Math.pow(Math.max(0, s), 1.6));
      } else {
        // hàm dưới: sâu ở gốc (large rất sâu), đáy cong, mép trên ôm đường miệng
        y = mouthY - 0.008 - Math.max(0, -s) * hLo + Math.max(0, s) * 0.010;
        z = c * (wTot / 2) * 0.92 * (1 - 0.30 * Math.pow(Math.max(0, -s), 1.8));
      }
      pos.push(cx, y, z);
      // sừng mỏ: gốc nâu xám → đầu sẫm bóng; hàm dưới nhạt hơn
      mixCol(tmp, upper ? '#7a6a58' : '#99876e', '#3d332a', Math.pow(u, 1.4));
      tmp.multiplyScalar(0.95 + 0.08 * noise(u * 8, th * 1.5));
      col.push(tmp.r, tmp.g, tmp.b);
      if (i > 0) {
        const a = (i - 1) * RAD + j, b = (i - 1) * RAD + ((j + 1) % RAD);
        const cc = i * RAD + j, d = i * RAD + ((j + 1) % RAD);
        idx.push(a, cc, b, b, cc, d);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

const _beakCache = new Map<string, THREE.BufferGeometry>();
export function beakGeometry(kind: BeakKind): THREE.BufferGeometry {
  const hit = _beakCache.get(kind);
  if (hit) return hit;
  const geo = mergeGeos([beakPartGeometry(kind, true), beakPartGeometry(kind, false)]);
  _beakCache.set(kind, geo);
  return geo;
}

/* ---------------- lông phiến cong (dùng cho cánh/đuôi/lá) ---------------- */
let _featherGeo: THREE.BufferGeometry | null = null;
export function featherGeometry(): THREE.BufferGeometry {
  if (_featherGeo) return _featherGeo;
  // phiến dài 1 theo +x, rộng 1 theo z, cong vồng + rủ đầu; màu xám thang để nhân instanceColor
  const SEG_L = 11, SEG_W = 6;
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  for (let i = 0; i <= SEG_L; i++) {
    const u = i / SEG_L;
    const halfW = 0.5 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.95)), 0.65) * (1 - 0.25 * u);
    for (let j = 0; j <= SEG_W; j++) {
      const v = j / SEG_W; // 0..1 ngang phiến
      const zz = (v - 0.5) * 2 * halfW;
      const camber = 0.055 * (1 - Math.pow(v * 2 - 1, 2));
      const droop = -0.10 * u * u;
      const shaft = 0.018 * Math.exp(-Math.pow((v - 0.5) * 7, 2));
      pos.push(u, camber + droop + shaft, zz);
      // gốc sẫm, đầu nhạt (viền lông), trục giữa sáng hơn — vân phiến
      let g = lerp(0.50, 1.14, Math.pow(u, 1.25)) * (1 - 0.16 * Math.abs(v - 0.5) * 2);
      g *= 0.96 + 0.07 * Math.sin(u * 46 + Math.abs(v - 0.5) * 9); // vân ngang mịn
      col.push(g, g, g);
      if (i > 0 && j > 0) {
        const a = (i - 1) * (SEG_W + 1) + j - 1, b = a + 1, cc = i * (SEG_W + 1) + j - 1, d = cc + 1;
        idx.push(a, cc, b, b, cc, d);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  _featherGeo = geo;
  return geo;
}

interface FeatherInst { m: THREE.Matrix4; c: THREE.Color }
function featherMatrix(base: V3, dir: V3, normal: V3, len: number, wid: number, roll = 0): THREE.Matrix4 {
  const x = new THREE.Vector3(...dir).normalize();
  const y0 = new THREE.Vector3(...normal).normalize();
  const z = new THREE.Vector3().crossVectors(x, y0).normalize();
  const y = new THREE.Vector3().crossVectors(z, x).normalize();
  if (roll) { const q = new THREE.Quaternion().setFromAxisAngle(x, roll); y.applyQuaternion(q); z.applyQuaternion(q); }
  const m = new THREE.Matrix4().makeBasis(
    x.multiplyScalar(len), y.multiplyScalar(len), z.multiplyScalar(wid),
  );
  m.setPosition(base[0], base[1], base[2]);
  return m;
}

/** Cánh gấp hai bên: lông bay + 3 hàng lông bao xếp lớp như mái ngói */
export function wingInstances(pl: Plumage): FeatherInst[] {
  const out: FeatherInst[] = [];
  const rows = [
    // n, dài, rộng, gốc từ→đến (x,y), hướng, z gốc, nâng lớp, màu
    { n: 7, len: 0.92, wid: 0.165, from: [0.02, 0.16], to: [-0.50, 0.02], dir: [-0.96, -0.21], z: 0.462, lift: 0.0, col: pl.wing, dark: 0.88 },
    { n: 6, len: 0.72, wid: 0.175, from: [0.26, 0.28], to: [-0.14, 0.15], dir: [-0.95, -0.26], z: 0.475, lift: 0.018, col: pl.wing, dark: 0.95 },
    { n: 7, len: 0.48, wid: 0.165, from: [0.34, 0.36], to: [-0.24, 0.19], dir: [-0.94, -0.30], z: 0.478, lift: 0.036, col: pl.wingBar, dark: 0.92 },
    { n: 8, len: 0.32, wid: 0.155, from: [0.38, 0.42], to: [-0.16, 0.27], dir: [-0.92, -0.34], z: 0.455, lift: 0.054, col: pl.wing, dark: 1.04 },
    { n: 8, len: 0.21, wid: 0.14, from: [0.40, 0.46], to: [0.00, 0.36], dir: [-0.90, -0.38], z: 0.408, lift: 0.072, col: pl.back, dark: 1.0 },
  ];
  for (const side of [1, -1]) {
    rows.forEach((r, ri) => {
      for (let i = 0; i < r.n; i++) {
        const u = r.n === 1 ? 0 : i / (r.n - 1);
        const bx = lerp(r.from[0], r.to[0], u);
        const by = lerp(r.from[1], r.to[1], u) + r.lift;
        const bz = side * (r.z - 0.05 * u) ;
        const len = r.len * (0.92 + 0.14 * Math.sin(u * Math.PI * 0.8 + ri));
        const dir: V3 = [r.dir[0], r.dir[1] - 0.05 * u, side * -0.045];
        const normal: V3 = [0.08, 0.52, side * 1];
        const c = new THREE.Color(r.col).multiplyScalar(r.dark * (0.92 + 0.14 * noise(i * 3.7, ri * 5.1 + side)));
        out.push({ m: featherMatrix([bx, by, bz], dir, normal, len, r.wid, side * 0.10), c });
      }
    });
  }
  return out;
}

/** Đuôi: 9 lông lái dài, khía giữa (lông giữa ngắn hơn), hai lớp */
export function tailInstances(pl: Plumage): FeatherInst[] {
  const out: FeatherInst[] = [];
  for (let layer = 0; layer < 2; layer++) {
    const n = layer === 0 ? 9 : 7;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1) - 0.5; // -0.5..0.5
      const len = 0.56 + 0.09 * Math.abs(u) * 2 - layer * 0.05; // đuôi ngắn, khía giữa
      const base: V3 = [-0.88, 0.07 - layer * 0.035, u * 0.20];
      const dir: V3 = [-0.97, -0.30 - layer * 0.03, u * 0.34];
      const c = new THREE.Color(pl.tail).multiplyScalar((layer ? 1.06 : 0.94) * (0.94 + 0.10 * noise(i * 2.9, layer * 7)));
      out.push({ m: featherMatrix(base, dir, [0, 1, 0.12], len, 0.135, u * 0.35), c });
    }
  }
  // lông bao đuôi trên che gốc đuôi
  for (let i = 0; i < 5; i++) {
    const u = i / 4 - 0.5;
    out.push({
      m: featherMatrix([-0.68, 0.22, u * 0.24], [-0.94, -0.22, u * 0.3], [0, 1, 0.1], 0.34, 0.16, u * 0.3),
      c: new THREE.Color(pl.back).multiplyScalar(0.98),
    });
  }
  return out;
}

/* ---------------- lớp lông phủ thân: thẻ lông xếp lớp như mái ngói ----------------
 * Hàng thẻ lông instanced ôm theo mặt cắt thân/đầu (profile loft), đầu thẻ
 * nhạt màu tạo viền lông rõ; lưng sọc sẫm, ngực/bụng nhạt, mũ đầu sẫm.
 * Cache theo bộ lông: mọi cá thể + bản giai đoạn dựng sẵn dùng chung. */
const _instCache = new Map<string, FeatherInst[]>();
function cachedInst(kind: string, pl: Plumage, make: () => FeatherInst[]): FeatherInst[] {
  const key = kind + '|' + Object.values(pl).join('|');
  const hit = _instCache.get(key);
  if (hit) return hit;
  const out = make();
  _instCache.set(key, out);
  return out;
}
function profileAt(x: number): number[] {
  const P = BODY_PROFILE;
  if (x <= P[0][0]) return P[0];
  for (let i = 1; i < P.length; i++) {
    if (x <= P[i][0]) {
      const u = (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]);
      return P[i].map((v, j) => lerp(P[i - 1][j], v, u));
    }
  }
  return P[P.length - 1];
}
export function bodyFeatherInstances(pl: Plumage): FeatherInst[] {
  return cachedInst('body', pl, () => {
    const out: FeatherInst[] = [];
    const tmp = new THREE.Color(), tmp2 = new THREE.Color();
    const rows: { x: number; len: number; wid: number; n: number }[] = [];
    for (let i = 0; i < 13; i++) rows.push({ x: -0.80 + i * 0.108, len: 0.30, wid: 0.175, n: 13 });
    rows.push({ x: 0.60, len: 0.24, wid: 0.15, n: 12 }, { x: 0.70, len: 0.21, wid: 0.14, n: 12 }, { x: 0.80, len: 0.18, wid: 0.13, n: 11 });
    rows.forEach((row, ri) => {
      const [, cy, ryT, ryB, rz] = profileAt(row.x);
      for (let j = 0; j < row.n; j++) {
        const th = ((j + (ri % 2) * 0.5) / row.n) * Math.PI * 2;
        const sn = Math.sin(th), cs = Math.cos(th);
        const ry = sn >= 0 ? ryT : ryB;
        if (sn < -0.92) continue; // chừa khe giữa bụng dưới
        if (row.x > 0.55 && Math.hypot(row.x - 0.88, cy + sn * ry - 0.60) < 0.17) continue; // chừa quầng mắt
        const base: V3 = [row.x, cy + sn * ry * 0.965, cs * rz * 0.965];
        // thẻ lông hướng về đuôi, rủ ôm theo mặt thân; pháp tuyến hướng ra ngoài
        const dir: V3 = [-1, -0.10 - 0.30 * sn, -0.06 * cs];
        const normal: V3 = [-0.12, sn, cs];
        if (row.x > 0.55) mixCol(tmp, pl.cheek, pl.cap, sstep(-0.05, 0.6, sn));
        else {
          mixCol(tmp, pl.belly, pl.back, sstep(-0.30, 0.38, sn));
          if (sn > 0.15 && (j + ri) % 3 === 0) tmp.multiplyScalar(0.72); // sọc lưng
          if (sn < -0.2) { mixCol(tmp2, pl.belly, '#f7ecd4', 0.4); tmp.lerp(tmp2, 0.45); }
        }
        tmp.multiplyScalar(0.90 + 0.20 * noise(ri * 3.3, j * 2.7));
        out.push({ m: featherMatrix(base, dir, normal, row.len, row.wid, cs * 0.18), c: tmp.clone() });
      }
    });
    return out;
  });
}

/* ---------------- chân: đốt + ngón quặp + vuốt ---------------- */
const _legCache = new Map<string, THREE.BufferGeometry>();
export type FinchPose = 'branch' | 'ground' | 'rock';
export function legsGeometry(pl: Plumage, gripR: number, pose: FinchPose = 'branch'): THREE.BufferGeometry {
  const key = `${pl.belly}|${gripR}|${pose}`;
  const hit = _legCache.get(key);
  if (hit) return hit;
  const geos: THREE.BufferGeometry[] = [];
  const skin = '#8a715c', skinDark = '#6d5744', claw = '#3a3129';
  for (const side of [1, -1]) {
    const z = side * 0.17;
    const hip: V3 = [0.10, -0.34, z * 0.9];
    const ankle: V3 = [-0.10, -0.68, z];           // khớp cổ chân (intertarsal)
    const footTop: V3 = pose === 'branch' ? [0.0, -0.98 + gripR * 0.92, z] : [0.02, -0.945, z];
    // đùi phủ lông (màu bụng sẫm dần) + cổ chân trần có vảy (đốt xen kẽ sáng/tối)
    geos.push(segGeo(hip, [-0.02, -0.52, z], 0.085, 0.055, pl.belly, 12, 0.05));
    geos.push(segGeo([-0.02, -0.52, z], ankle, 0.052, 0.036, skin, 10));
    const tarsusSegs = 4;
    for (let i = 0; i < tarsusSegs; i++) {
      const a: V3 = [lerp(ankle[0], footTop[0], i / tarsusSegs), lerp(ankle[1], footTop[1], i / tarsusSegs), z];
      const b: V3 = [lerp(ankle[0], footTop[0], (i + 1) / tarsusSegs), lerp(ankle[1], footTop[1], (i + 1) / tarsusSegs), z];
      geos.push(segGeo(a, b, 0.034 - i * 0.002, 0.032 - i * 0.002, i % 2 ? skinDark : skin, 10));
    }
    if (pose !== 'branch') {
      // đứng đất/đá: bàn chân đặt phẳng, ngón xoè bám mặt, vuốt chúc xuống
      const foot: V3 = [0.02, -0.955, z];
      const spread = pose === 'rock' ? 0.115 : 0.085;
      const toeFlat = (dx: number, dz: number, dy: number) => {
        const mid: V3 = [foot[0] + dx * 0.55, -0.965 + dy * 0.4, z + dz * 0.55];
        const tip: V3 = [foot[0] + dx, -0.985 + dy, z + dz];
        const clawTip: V3 = [tip[0] + dx * 0.28, tip[1] - 0.035, tip[2] + dz * 0.28];
        geos.push(segGeo(foot, mid, 0.028, 0.024, skin, 8));
        geos.push(segGeo(mid, tip, 0.024, 0.019, skinDark, 8));
        geos.push(segGeo(tip, clawTip, 0.016, 0.003, claw, 8, 0.03));
      };
      toeFlat(0.30, 0, 0);
      toeFlat(0.24, spread, pose === 'rock' ? 0.02 : 0);
      toeFlat(0.24, -spread, pose === 'rock' ? -0.015 : 0);
      toeFlat(-0.20, side * 0.02, pose === 'rock' ? 0.012 : 0);
      continue;
    }
    // ngón quặp quanh trục cành (trục z qua tâm nắm F): 3 trước + 1 sau
    const F: V3 = [0.0, -0.98, z];
    const toe = (zOff: number, fromDeg: number, toDeg: number, r: number) => {
      const steps = 3;
      let prev: V3 | null = null;
      for (let i = 0; i <= steps; i++) {
        const phi = THREE.MathUtils.degToRad(lerp(fromDeg, toDeg, i / steps));
        const p: V3 = [F[0] + Math.sin(phi) * gripR, F[1] + Math.cos(phi) * gripR, z + zOff * (1 - i / steps * 0.4)];
        if (prev) geos.push(segGeo(prev, p, r * (1 - (i - 1) / steps * 0.35), r * (1 - i / steps * 0.35), i % 2 ? skin : skinDark, 8));
        prev = p;
      }
      // vuốt cong tiếp theo chiều tiếp tuyến, chúc vào cành
      const phi = THREE.MathUtils.degToRad(toDeg);
      const dirSign = toDeg > fromDeg ? 1 : -1;
      const tip: V3 = [
        F[0] + Math.sin(phi) * gripR + Math.cos(phi) * dirSign * 0.085,
        F[1] + Math.cos(phi) * gripR - Math.sin(phi) * dirSign * 0.085 - 0.02,
        z + zOff * 0.6,
      ];
      geos.push(segGeo(prev!, tip, r * 0.62, 0.004, claw, 8, 0.03));
    };
    toe(0, -14, 148, 0.027);        // ngón giữa trước
    toe(side * 0.075, -10, 128, 0.025);
    toe(-side * 0.075, -10, 128, 0.025);
    toe(0, 16, -142, 0.026);        // ngón sau (hallux)
  }
  const geo = mergeGeos(geos);
  _legCache.set(key, geo);
  return geo;
}

/* ---------------- mắt: quầng mắt + giác mạc bóng (lathe, không bi trơn) ---------------- */
let _eyeCache: { eye: THREE.BufferGeometry; hl: THREE.BufferGeometry; ring: THREE.BufferGeometry } | null = null;
function eyeGeometries() {
  if (!_eyeCache) {
    const paintWhite = (g: THREE.BufferGeometry) => {
      const n = g.attributes.position.count;
      g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
      return g;
    };
    // giác mạc: lathe phồng lồi ra ngoài, mép thu vào hốc mắt
    const cornea = (side: number, r: number, cx: number, cy: number, cz: number) => {
      const pts: THREE.Vector2[] = [];
      for (let i = 0; i <= 14; i++) {
        const u = i / 14; // 0 đáy hốc -> 1 đỉnh giác mạc
        const rr = r * Math.sin(Math.PI * (0.12 + u * 0.80)) * (1 - 0.25 * u * u);
        pts.push(new THREE.Vector2(Math.max(0.004, rr), -r * 0.55 + u * r * 1.45));
      }
      const g = new THREE.LatheGeometry(pts, 26);
      g.deleteAttribute('uv');
      g.rotateX(side > 0 ? Math.PI / 2 : -Math.PI / 2); // trục lathe -> ±z
      g.translate(cx, cy, side * cz);
      return paintWhite(g);
    };
    const ring = (side: number) => {
      const pts = Array.from({ length: 28 }, (_, i) => {
        const a = (i / 28) * Math.PI * 2;
        return new THREE.Vector3(0.88 + Math.cos(a) * 0.092, 0.60 + Math.sin(a) * 0.096, side * (0.300 + 0.012 * Math.cos(a)));
      });
      const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 56, 0.017, 8, true);
      g.deleteAttribute('uv');
      return paintWhite(g);
    };
    _eyeCache = {
      eye: mergeGeos([cornea(1, 0.076, 0.88, 0.60, 0.285), cornea(-1, 0.076, 0.88, 0.60, 0.285)]),
      hl: mergeGeos([cornea(1, 0.021, 0.905, 0.635, 0.345), cornea(-1, 0.021, 0.905, 0.635, 0.345)]),
      ring: mergeGeos([ring(1), ring(-1)]),
    };
  }
  return _eyeCache;
}

/* ---------------- component chim ---------------- */
/* Thân bán trong (b11_bai09 GĐ4): cùng lưới/lông chim sẻ b12_bai20 nhưng
   vỏ + lông trong mờ để thấy phổi/túi khí bên trong; mỏ/mắt/chân giữ đặc. */
const MAT_GHOST = {
  body: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.6, sheen: 0.5, sheenColor: new THREE.Color('#fff4e0'), transparent: true, opacity: 0.3, depthWrite: false, envMapIntensity: 0.7 }),
  feather: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.7, sheen: 0.45, sheenColor: new THREE.Color('#fff4e0'), side: THREE.DoubleSide, transparent: true, opacity: 0.24, depthWrite: false, envMapIntensity: 0.7 }),
};

const InstancedFeathers: React.FC<{ items: FeatherInst[]; ghost?: boolean }> = ({ items, ghost }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    items.forEach((it, i) => { mesh.setMatrixAt(i, it.m); mesh.setColorAt(i, it.c); });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [items]);
  return (
    <instancedMesh key={items.length} ref={ref} renderOrder={ghost ? 8 : 0}
      args={[featherGeometry(), ghost ? MAT_GHOST.feather : MAT.feather, items.length]} frustumCulled={false} />
  );
};

export const FinchReal: React.FC<{
  p?: V3; s?: number; flip?: boolean; tilt?: number;
  beak?: BeakKind; plumage?: Plumage; gripR?: number; pose?: FinchPose;
  /** Thân + lông bán trong để lộ cơ quan bên trong (phổi/túi khí) */
  ghost?: boolean;
}> = ({ p = [0, 0, 0], s = 0.58, flip, tilt = 0, beak = 'medium', plumage = FINCH_PLUMAGES.nau, gripR = 0.17, pose = 'branch', ghost }) => {
  const body = bodyFeatherInstances(plumage);
  const wing = cachedInst('wing', plumage, () => wingInstances(plumage));
  const tail = cachedInst('tail', plumage, () => tailInstances(plumage));
  const eyes = eyeGeometries();
  return (
    <group position={p} scale={[flip ? -s : s, s, s]} rotation={[0, 0, tilt]}>
      <mesh geometry={bodyGeometry(plumage)} material={ghost ? MAT_GHOST.body : MAT.body} renderOrder={ghost ? 8 : 0} />
      <InstancedFeathers items={body} ghost={ghost} />
      <mesh geometry={beakGeometry(beak)} material={MAT.beak} />
      <InstancedFeathers items={wing} ghost={ghost} />
      <InstancedFeathers items={tail} ghost={ghost} />
      <mesh geometry={legsGeometry(plumage, gripR, pose)} material={MAT.leg} />
      <mesh geometry={eyes.ring} material={MAT.eyeRing} />
      <mesh geometry={eyes.eye} material={MAT.eye} />
      <mesh geometry={eyes.hl} material={MAT.highlight} raycast={() => null} />
    </group>
  );
};

/* ---------------- cành cây vỏ vân ---------------- */
const _branchCache = new Map<string, THREE.BufferGeometry>();
export function branchGeometry(pts: V3[], r: number): THREE.BufferGeometry {
  const key = `${pts.flat().join(',')}|${r}`;
  const hit = _branchCache.get(key);
  if (hit) return hit;
  const curve = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q)));
  const SEG = 44, RAD = 14;
  const frames = curve.computeFrenetFrames(SEG, false);
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  const tmp = new THREE.Color();
  for (let i = 0; i <= SEG; i++) {
    const u = i / SEG;
    const c = curve.getPointAt(u);
    const taper = (1 - 0.45 * u) * (0.82 + 0.18 * Math.sin(Math.min(1, u * 6) * Math.PI * 0.5));
    for (let j = 0; j < RAD; j++) {
      const th = (j / RAD) * Math.PI * 2;
      // gờ vỏ dọc thân + nứt ngang: bán kính gợn theo góc và dọc cành
      const ridge = Math.sin(th * 8 + u * 16 + Math.sin(u * 34) * 1.6);
      const crack = Math.sin(u * 90 + th * 2.0);
      const rr = r * taper * (1 + 0.10 * ridge + 0.035 * crack + 0.05 * (noise(u * 22, th * 1.8) - 0.5));
      const nrm = frames.normals[i].clone().multiplyScalar(Math.cos(th))
        .add(frames.binormals[i].clone().multiplyScalar(Math.sin(th)));
      pos.push(c.x + nrm.x * rr, c.y + nrm.y * rr, c.z + nrm.z * rr);
      // khe giữa gờ tối, mặt gờ sáng xám nâu, vệt rêu nhẹ chỗ ẩm
      mixCol(tmp, '#4a3220', '#8a6a4a', 0.5 + 0.5 * ridge);
      tmp.lerp(_c1.set('#5c6b3f'), 0.16 * sstep(0.62, 0.95, noise(u * 9 + 4, th)));
      tmp.multiplyScalar(0.9 + 0.18 * noise(u * 40, th * 3));
      col.push(tmp.r, tmp.g, tmp.b);
      if (i > 0) {
        const a = (i - 1) * RAD + j, b = (i - 1) * RAD + ((j + 1) % RAD);
        const cc = i * RAD + j, d = i * RAD + ((j + 1) % RAD);
        idx.push(a, cc, b, b, cc, d);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  _branchCache.set(key, geo);
  return geo;
}

export const BranchReal: React.FC<{ pts: V3[]; r?: number; leaves?: number }> = ({ pts, r = 0.1, leaves = 0 }) => {
  const leafItems = useMemo<FeatherInst[]>(() => {
    if (!leaves) return [];
    const curve = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q)));
    const out: FeatherInst[] = [];
    for (let i = 0; i < leaves; i++) {
      const u = 0.08 + 0.88 * ((i * 0.618) % 1);
      const c = curve.getPointAt(u);
      const side = i % 2 ? 1 : -1;
      const base: V3 = [c.x, c.y + r * 0.7, c.z + side * r * 0.5];
      const dir: V3 = [Math.sin(i * 2.4) * 0.8, 0.55 - (i % 3) * 0.22, side * 0.75];
      const col = new THREE.Color(i % 3 ? '#3f7d33' : '#57913f').multiplyScalar(0.9 + 0.2 * noise(i * 3.1, u * 9));
      out.push({ m: featherMatrix(base, dir, [0, 1, 0.3], 0.42, 0.20, side * 0.4), c: col });
    }
    return out;
  }, [pts, r, leaves]);
  return (
    <group>
      <mesh geometry={branchGeometry(pts, r)} material={MAT.bark} />
      {leafItems.length > 0 && <InstancedFeathers items={leafItems} />}
    </group>
  );
};
