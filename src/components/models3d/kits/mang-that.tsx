import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rng } from './canh-that';

/**
 * Lớp kép phospholipid ở mức nguyên tử: mỗi phân tử có đầu (choline – phosphate – glycerol) ưa nước và hai đuôi acid béo,
 * một đuôi no thẳng, một đuôi không no gấp khúc. Vài kiểu gập khác nhau, xếp chen chúc và nghiêng nhẹ như mô phỏng phân tử.
 */
type V3 = [number, number, number];
type A5 = [number, number, number, number, string];
const TAIL = '#cfc39c', TAIL2 = '#d9d0b0', CG = '#7d8790', OX = '#d8452f', PH = '#ee8b2f', NI = '#4a72d6', CH = '#8f9aa5';
/** Å; gốc tại đầu đuôi (glycerol), đuôi hướng −y, đầu hướng +y */
const lipidAtoms = (seed: number, chol = false): A5[] => {
  const q = rng(seed), L: A5[] = [], J = (k: number) => (q() - 0.5) * k;
  if (chol) { // cholesterol: 4 vòng phẳng, đuôi ngắn, nhóm –OH ở phía đầu
    const ring: [number, number][] = [[-1.2, 0], [0, 0.7], [1.2, 0], [-1.2, -1.4], [0, -2.1], [1.2, -1.4], [2.4, -2.1], [2.4, -3.5], [1.2, -4.2], [0, -3.5], [2.6, -4.9], [1.4, -5.6], [0.1, -5.2], [3.7, -5.4], [3.5, -6.9], [2.0, -7.0]];
    ring.forEach(([x, y]) => L.push([x - 0.8, y, J(0.5), 1.75, '#d9a63a'])); L.push([-0.8, 2.1, 0, 1.6, OX]);
    let x = 1.6, y = -8.3; for (let i = 0; i < 6; i++) { L.push([x + (i % 2 ? 0.55 : -0.35), y, J(0.6), 1.72, '#d9a63a']); y -= 1.28; } return L;
  }
  const az = q() * 6.28, hx = Math.cos(az), hz = Math.sin(az);
  for (const sd of [-1, 1]) { // hai đuôi
    let dx = sd * 0.05 + J(0.34), dz = J(0.42), x = sd * 2.35, z = J(0.8), y = -0.6; const n = sd < 0 ? 15 : 17, kink = sd > 0 ? 8 : 99;
    L.push([x * 0.8, 0.5, z, 1.6, CG], [x + sd * 0.9, 0.9, z + J(1.2), 1.5, OX]);
    for (let i = 0; i < n; i++) { const f = i % 2 ? 0.45 : -0.45; if (i === kink) { dx += 0.42 + J(0.2); dz += J(0.7); } if (i === kink + 4) { dx -= 0.36; } dx += J(0.3) - x * 0.012; dz += J(0.32) - z * 0.016; dx = Math.max(-0.72, Math.min(0.72, dx)); dz = Math.max(-0.72, Math.min(0.72, dz)); x += dx; z += dz; y -= 1.22 * Math.max(0.6, 1 - (dx * dx + dz * dz) * 0.5); L.push([x + f * hx, y, z + f * hz, 1.78, i > n - 3 ? TAIL2 : TAIL]); }
  }
  const b = 1.4 + J(1.4), d = J(2.2); // glycerol, phosphate, choline
  L.push([0, 1.6, 0, 1.65, CG], [0.4 + J(0.6), 2.9, 0.3, 1.6, CG], [0.6, 4.1, 0.5, 1.45, OX], [b, 5.3, d * 0.4, 1.85, PH], [b + 1.3, 5.0, d * 0.4 + 0.9, 1.45, OX], [b + 0.1, 5.6, d * 0.4 - 1.5, 1.45, OX], [b - 0.7, 6.6, d * 0.5 + 0.4, 1.45, OX]);
  const nx = b + 1.6 * hx, nz = d * 0.5 + 1.8 * hz; L.push([b * 0.6 + hx, 7.6, nz * 0.5, 1.62, CH], [nx, 7.9, nz, 1.6, NI], [nx + 1.2, 8.8, nz + 0.4, 1.66, CH], [nx - 0.6, 8.6, nz + 1.3, 1.66, CH], [nx + 0.3, 7.7, nz - 1.4, 1.66, CH]);
  return L;
};
let _ico0: THREE.BufferGeometry | null = null, _ico1: THREE.BufferGeometry | null = null;
const ico = (d: 0 | 1) => { const mk = () => { let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, d); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-4); return g; }; return d ? (_ico1 ??= mk()) : (_ico0 ??= mk()); };
export const mergeBalls = (L: A5[], fine: (a: A5) => boolean): THREE.BufferGeometry => {
  const pos: number[] = [], nor: number[] = [], col: number[] = [], idx: number[] = [], C = new THREE.Color();
  L.forEach(a => { const S = ico(fine(a) ? 1 : 0), P = S.attributes.position, I = S.index!, b = pos.length / 3, r = fine(a) ? a[3] : a[3] * 1.12; C.set(a[4]); for (let i = 0; i < P.count; i++) { pos.push(a[0] + P.getX(i) * r, a[1] + P.getY(i) * r, a[2] + P.getZ(i) * r); nor.push(P.getX(i), P.getY(i), P.getZ(i)); col.push(C.r, C.g, C.b); } for (let i = 0; i < I.count; i++) idx.push(I.getX(i) + b); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
};
const KIND = 6, _g: (THREE.BufferGeometry | undefined)[] = [];
/** Bản rút gọn cho màng nhìn từ xa: mỗi lipid 3 cầu đầu + 2 đuôi 5 cầu */
const coarseLipid = (seed: number): A5[] => { const q = rng(seed), J = (k: number) => (q() - 0.5) * k, L: A5[] = [[0.4, 7.4, J(2), 3.0, '#6f8fd0'], [0.9 + J(1), 4.2, J(2), 3.1, '#e2703a'], [0, 1.2, 0, 2.6, '#8a929a']]; for (const sd of [-1, 1]) { let x = sd * 2.2, z = J(1.4); for (let i = 0; i < 4; i++) { x += J(1.8); z += J(1.8); L.push([x, -3 - i * 4.8, z, 2.75, i % 2 ? TAIL : TAIL2]); } } return L; };
/** kiểu 0–5: phospholipid; 6: cholesterol; 10–12: bản rút gọn; 20–25: phospholipid lưới thưa */
export const lipidGeo = (k: number) => (_g[k] ??= k >= 10 && k < 20 ? mergeBalls(coarseLipid(k * 7), a => a[1] > 6) : mergeBalls(lipidAtoms(17 + (k % 20) * 31, k === KIND), a => k < 20 && a[1] > 2.4 || k === KIND));
const noPick = () => null, NO = { noCast: true, noRecv: true }, FIT = { ...NO, fitInst: true };
export interface Hole { x: number; z: number; r: number }
export interface LipidPos { p: V3; up: V3; k: number; yaw: number }
/** Vẽ các phân tử lipid đã cho vị trí: up là hướng đầu ưa nước */
export const Lipids: React.FC<{ at: LipidPos[]; s: number; o?: number }> = ({ at, s, o = 1 }) => {
  const by = useMemo(() => Array.from({ length: 26 }, (_, k) => at.filter(a => a.k === k)), [at]);
  return <>{by.map((L, k) => (L.length ? <LipidKind key={`${k}-${L.length}`} L={L} k={k} s={s} o={o} /> : null))}</>;
};
const UPV = new THREE.Vector3(0, 1, 0);
const LipidKind: React.FC<{ L: LipidPos[]; k: number; s: number; o: number }> = ({ L, k, s, o }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => { const m = ref.current; if (!m) return; m.layers.set(1); const rr = rng(k * 7 + 3), C = new THREE.Color(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), y = new THREE.Quaternion(), S = new THREE.Vector3(s, s, s), v = new THREE.Vector3(), t = new THREE.Vector3(); L.forEach((a, i) => { q.setFromUnitVectors(UPV, v.set(...a.up).normalize()).multiply(y.setFromAxisAngle(UPV, a.yaw)); m.setMatrixAt(i, M.compose(t.set(...a.p), q, S)); m.setColorAt(i, C.setScalar(0.74 + rr() * 0.3)); }); if (m.instanceColor) m.instanceColor.needsUpdate = true; m.instanceMatrix.needsUpdate = true; }, [L, s]);
  return <instancedMesh ref={ref} args={[lipidGeo(k), undefined, L.length]} frustumCulled={false} raycast={noPick} userData={FIT} renderOrder={o < 1 ? 2 : 0}><meshStandardMaterial vertexColors roughness={0.55} transparent={o < 1} opacity={o} /></instancedMesh>;
};
/**
 * Mảng màng phẳng. s: đơn vị cảnh trên mỗi Å (chỉnh mỏng dày cùng tỉ lệ với protein đặt trong màng).
 * holes: chỗ dành cho protein xuyên màng (đơn vị cảnh); chol: tỉ lệ cholesterol. bend(x,z): độ cao mặt màng nếu cong.
 */
export const LipidBilayer: React.FC<{ w: number; d: number; s?: number; p?: V3; holes?: Hole[]; chol?: number; seed?: number; gap?: number; bend?: (x: number, z: number) => number; pick?: boolean; coarse?: boolean; far?: boolean; only?: 'lipid' | 'chol' }> = ({ w, d, s = 0.03, p = [0, 0, 0], holes = [], chol = 0, seed = 5, gap = 8.1, bend, pick = true, coarse, far, only }) => {
  const hk = JSON.stringify(holes);
  const at = useMemo(() => {
    const q = rng(seed), out: LipidPos[] = [], a = gap * s, H = 19.5 * s; // nửa bề dày tính tới glycerol
    for (const sd of [1, -1]) { let row = 0; for (let z = -d / 2; z <= d / 2 + 1e-6; z += a * 0.866, row++) for (let x = -w / 2 + (row % 2) * a * 0.5; x <= w / 2 + 1e-6; x += a) {
      const X = x + (q() - 0.5) * a * 0.34, Z = z + (q() - 0.5) * a * 0.34; if (holes.some(h => (X - h.x) ** 2 + (Z - h.z) ** 2 < h.r * h.r)) { q(); continue; }
      const y = bend ? bend(X, Z) : 0, e = 0.02, nx = bend ? -(bend(X + e, Z) - y) / e : 0, nz = bend ? -(bend(X, Z + e) - y) / e : 0, l = Math.hypot(nx, 1, nz), n: V3 = [nx / l, 1 / l, nz / l], tl = 0.13, c = q() < chol;
      const up: V3 = [(n[0] + (q() - 0.5) * tl) * sd, n[1] * sd, (n[2] + (q() - 0.5) * tl) * sd], h = H + (q() - 0.5) * 2.4 * s; out.push({ p: [X + n[0] * h * sd, y + n[1] * h * sd, Z + n[2] * h * sd], up, k: coarse ? 10 + Math.floor(q() * 3) : c ? KIND : Math.floor(q() * KIND) + (far ? 20 : 0), yaw: q() * 6.283 });
    } }
    return only ? out.filter(a => (a.k === KIND) === (only === 'chol')) : out;
  }, [w, d, s, hk, chol, seed, gap, bend, coarse, far, only]);
  return <group position={p}><Lipids at={at} s={s} />{pick && <mesh visible={false}><boxGeometry args={[w, 50 * s, d]} /><meshBasicMaterial /></mesh>}</group>;
};

/**
 * Túi màng (bóng vận chuyển, hạt nano lipid): lớp kép cuộn tròn; gap: góc mở phía trước để thấy bên trong. R: bán kính (đơn vị cảnh) tới giữa lớp kép.
 * open(dir): giữ lại lipid theo hướng (dùng cho màng đang lõm vào hoặc dung hợp).
 */
export const LipidVesicle: React.FC<{ R: number; s?: number; p?: V3; gap?: number; seed?: number; coarse?: boolean; axis?: V3; children?: React.ReactNode }> = ({ R, s = 0.012, p = [0, 0, 0], gap = 0.95, seed = 7, coarse = true, axis = [0.15, 0.2, 1], children }) => {
  const at = useMemo(() => { const q = rng(seed), o: LipidPos[] = [], ax = new THREE.Vector3(...axis).normalize(), H = 19.5 * s; for (const sd of [1, -1]) { const r = R + sd * H, n = Math.round((12.566 * r * r) / (0.866 * (8.6 * s) ** 2)); for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.399963, w = Math.sqrt(1 - y * y), v = new THREE.Vector3(Math.cos(a) * w, y, Math.sin(a) * w); if (v.angleTo(ax) < gap) continue; o.push({ p: [v.x * r, v.y * r, v.z * r], up: [v.x * sd + (q() - 0.5) * 0.12, v.y * sd + (q() - 0.5) * 0.12, v.z * sd + (q() - 0.5) * 0.12], k: coarse ? 10 + Math.floor(q() * 3) : Math.floor(q() * KIND), yaw: q() * 6.28 }); } } return o; }, [R, s, gap, seed, coarse, JSON.stringify(axis)]);
  return <group position={p}><Lipids at={at} s={s} />{children}</group>;
};
