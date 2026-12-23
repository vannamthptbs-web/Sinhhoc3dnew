import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rng, tubeG, tint } from './canh-that';

/** Bộ hình di truyền: nhiễm sắc thể kiểu ảnh hiển vi điện tử, bộ NST người, ruồi giấm, đậu Hà Lan, hoa, giao tử. */
type V3 = [number, number, number];
interface Base { p?: V3; s?: number; rot?: V3 }
const strip = (g: THREE.BufferGeometry) => { g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
const hash = (x: number, y: number, z: number, k: number) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + k * 53.3) * 43758.5453; return s - Math.floor(s); };
/** Nhiễu ô tế bào: khoảng cách tới hạt gần nhất (0 ở giữa cục, lớn ở rãnh) */
export const cell = (x: number, y: number, z: number) => { const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z); let m = 9; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const u = a + i, v = b + j, w = c + k, d = (u + hash(u, v, w, 1) - x) ** 2 + (v + hash(u, v, w, 2) - y) ** 2 + (w + hash(u, v, w, 3) - z) ** 2; if (d < m) m = d; } return Math.sqrt(m); };

/* ================= Nhiễm sắc thể ================= */
export interface Band { from: number; to: number; c: string }
export interface ChromProps extends Base {
  /** Chiều dài vai ngắn, vai dài */
  a?: number; b?: number; r?: number;
  /** true: NST kép hai chromatid; false: NST đơn */
  dup?: boolean; c?: string; c2?: string; spread?: number; seed?: number;
  /** Băng màu theo toạ độ 0 (đầu trên) → 1 (đầu dưới); bandsR cho chromatid phải nếu khác */
  bands?: Band[]; bandsR?: Band[]; low?: boolean; cen?: string | null;
  /** Bắt chéo: chromatid trái/phải lệch ngang dx ở phía dưới toạ độ y (dz: đi trước/sau) */
  swingL?: V3; swingR?: V3;
}
const cache = new Map<string, THREE.BufferGeometry>(), T0 = new THREE.Color();
export function chromatid(sd: number, q: Required<Pick<ChromProps, 'a' | 'b' | 'r' | 'dup' | 'spread' | 'seed' | 'low'>>, col: string, bands: Band[], cen: string | null, sw?: V3) {
  const key = JSON.stringify([sd, q, col, bands, cen, sw]); const hit = cache.get(key); if (hit) return hit;
  const L = q.a + q.b, ns = q.low ? 34 : Math.round(110 + L * 26), nr = q.low ? 12 : 40, pos: number[] = [], co: number[] = [], idx: number[] = [], C = new THREE.Color(), B = new THREE.Color(col), f = q.r * (q.low ? 0.6 : 0.4);
  for (let i = 0; i <= ns; i++) {
    const u = i / ns, y = q.a - u * L, k = y > 0 ? y / q.a : -y / q.b, e = Math.min(1, Math.min(u, 1 - u) * L / (q.r * 0.95));
    const sk = sw ? Math.min(1, Math.max(0, (sw[0] + 0.32 - y) / 0.64)) : 0, sm = sk * sk * (3 - 2 * sk), rr = q.r * Math.sqrt(Math.max(0, 1 - (1 - e) ** 2)) * (1 - 0.42 * Math.exp(-((y / (q.r * 0.95)) ** 2))), x0 = (q.dup ? sd * (q.r * 0.5 + q.spread * L * 0.5 * Math.pow(k, 1.25) + q.r * 0.42 * Math.min(1, Math.abs(y) / (q.r * 1.6))) : 0.04 * L * Math.sin(u * 5 + q.seed)) + (sw ? sw[1] * sm : 0), z0 = 0.03 * L * Math.sin(u * 4.2 + q.seed + sd) + (sw ? sw[2] * Math.sin(Math.PI * sm) : 0);
    for (let j = 0; j < nr; j++) {
      const t = (j / nr) * 6.2832, nx = Math.cos(t), nz = Math.sin(t), X = x0 + nx * rr, Z = z0 + nz * rr, d = q.low ? 0.35 : cell((X + sd * 7 + q.seed * 3) / f, y / f, Z / f), d2 = q.low ? 0.4 : cell((X + 9) / (f * 0.45), (y + 5) / (f * 0.45), (Z + q.seed) / (f * 0.45));
      const h = (0.5 - d) * q.r * 0.3 + (0.45 - d2) * q.r * 0.11; pos.push(x0 + nx * (rr + h * e), y + (q.low ? 0 : 0.35 * h * Math.sin(t * 3 + y * 9)), z0 + nz * (rr + h * e));
      C.copy(B); const sf = q.low ? 0.001 : 0.007; bands.forEach(w => { const m = Math.min(1, Math.max(0, Math.min(w.from <= 0 ? 1 : (u - w.from) / sf + 0.5, w.to >= 1 ? 1 : (w.to - u) / sf + 0.5))); if (m > 0) C.lerp(T0.set(w.c), m); }); if (cen) { const m = Math.min(1, Math.max(0, (q.r * 0.5 - Math.abs(y)) / (q.r * 0.22))); C.lerp(T0.set(cen), m); } C.multiplyScalar(q.low ? 1 : 1.16 - 0.62 * Math.max(0, d - 0.22) - 0.25 * Math.max(0, d2 - 0.3)); co.push(C.r, C.g, C.b);
      if (i) { const A = (i - 1) * nr + j, D = (i - 1) * nr + ((j + 1) % nr), E = i * nr + j, F = i * nr + ((j + 1) % nr); idx.push(A, D, E, D, F, E); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(co, 3)); g.setIndex(idx); g.computeVertexNormals(); cache.set(key, g); return g;
}
export const Chromosome: React.FC<ChromProps> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], a = 0.8, b = 1.3, r = 0.24, dup = true, c = '#4f7fc0', c2, spread = 0.16, seed = 1, bands = [], bandsR, low = false, cen = null, swingL, swingR }) => {
  const q = { a, b, r, dup, spread, seed, low }, L = chromatid(-1, q, c, bands, cen, swingL), R = dup ? chromatid(1, q, c2 ?? c, bandsR ?? bands, cen, swingR) : null, m = <meshPhysicalMaterial vertexColors roughness={0.52} clearcoat={0.35} clearcoatRoughness={0.4} sheen={0.4} sheenRoughness={0.6} sheenColor="#ffffff" envMapIntensity={0.9} side={THREE.DoubleSide} />;
  return <group position={p} scale={s} rotation={rot}><mesh geometry={L} castShadow receiveShadow>{m}</mesh>{R && <mesh geometry={R} castShadow receiveShadow>{m}</mesh>}</group>;
};
/** Chiều dài tương đối và chỉ số tâm động của 24 NST người */
export const HUMAN: [string, number, number][] = [['1', 1, 0.5], ['2', 0.97, 0.39], ['3', 0.8, 0.47], ['4', 0.77, 0.27], ['5', 0.73, 0.27], ['6', 0.69, 0.36], ['7', 0.64, 0.38], ['8', 0.59, 0.32], ['9', 0.56, 0.35], ['10', 0.55, 0.3], ['11', 0.55, 0.4], ['12', 0.54, 0.27], ['13', 0.46, 0.16], ['14', 0.43, 0.17], ['15', 0.41, 0.19], ['16', 0.37, 0.41], ['17', 0.34, 0.29], ['18', 0.32, 0.23], ['19', 0.24, 0.45], ['20', 0.26, 0.44], ['21', 0.19, 0.27], ['22', 0.21, 0.29], ['X', 0.63, 0.39], ['Y', 0.24, 0.22]];
/** Bộ NST người xếp thành cặp. n21: số NST 21; sex: 'XX' | 'XY' | 'X' | 'XXY' */
export const Karyotype: React.FC<Base & { n21?: number; sex?: string; mark?: boolean; markSex?: boolean; labels?: boolean; bg?: boolean }> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], n21 = 2, sex = 'XX', mark = false, markSex = false, labels = true, bg = true }) => {
  const rows = [[0, 1, 2, 3, 4], [5, 6, 7, 8, 9, 10, 11], [12, 13, 14, 15, 16, 17], [18, 19, 20, 21, 22]], W = 5.2, H = 4.5;
  const { geo, spots } = useMemo(() => {
    const gs: THREE.BufferGeometry[] = [], sp: { x: number; y: number; n: string; k: number }[] = [], K = 0.92, pal = ['#3f6fae', '#5b86bf', '#4a78a8'];
    rows.forEach((r, ri) => { const yb = [1.12, 0.04, -0.86, -1.88][ri]; r.forEach((ci, i) => { const slot = (W - 0.3) / r.length, x0 = -W / 2 + 0.15 + slot * (i + 0.5), isSex = ci === 22, list = isSex ? sex.split('').map(c => (c === 'X' ? 22 : 23)) : Array(ci === 20 ? n21 : 2).fill(ci); list.forEach((h: number, j: number) => { const [, len, ce] = HUMAN[h], L = len * K, a = L * ce, b = L - a, hot = ci === 20 && mark, g0 = [-1, 1].map(sd => chromatid(sd, { a, b, r: 0.05, dup: true, spread: 0.015, seed: h + j, low: true }, hot ? '#d0433c' : isSex ? (h === 22 ? '#c05a93' : '#3f9a86') : pal[h % 3], [{ from: 0.16, to: 0.24, c: '#24466f' }, { from: 0.6, to: 0.68, c: '#24466f' }, ...(len > 0.5 ? [{ from: 0.8, to: 0.86, c: '#24466f' }] : [])].map(b0 => (hot ? { ...b0, c: '#8c231e' } : isSex ? { ...b0, c: h === 22 ? '#7f2c5b' : '#1f5f52' } : b0)), null).clone()); g0.forEach(g => { g.translate(x0 + (j - (list.length - 1) / 2) * 0.27, yb + b, 0.07); gs.push(strip(g)); }); }); sp.push({ x: x0, y: yb - 0.2, n: isSex ? sex : HUMAN[ci][0], k: ci }); }); });
    return { geo: mergeGeometries(gs)!, spots: sp };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n21, sex, mark]);
  const tex = useMemo(() => { const c = document.createElement('canvas'); c.width = 1300; c.height = 1125; const x = c.getContext('2d')!; x.fillStyle = '#fbfaf5'; x.fillRect(0, 0, 1300, 1125); if (labels) spots.forEach(q => { const X = (q.x / W + 0.5) * 1300, Y = (0.5 - q.y / H) * 1125; x.strokeStyle = '#94a3b8'; x.lineWidth = 3; x.beginPath(); x.moveTo(X - 70, Y - 40); x.lineTo(X + 70, Y - 40); x.stroke(); if ((q.k === 20 && mark) || (q.k === 22 && markSex)) { x.strokeStyle = '#d0433c'; x.lineWidth = 6; x.beginPath(); x.ellipse(X, Y - (q.k === 22 ? 96 : 54), q.k === 22 ? 124 : 116, q.k === 22 ? 142 : 92, 0, 0, 7); x.stroke(); } x.fillStyle = q.k === 20 && mark ? '#b3261e' : '#1e293b'; x.font = '700 54px "Be Vietnam Pro", Arial, sans-serif'; x.textAlign = 'center'; x.fillText(q.n === 'X' && q.k === 22 && sex === 'X' ? 'X' : q.n, X, Y + 14); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }, [spots, labels, mark, markSex]);
  return <group position={p} scale={s} rotation={rot}>{bg && <><mesh castShadow><boxGeometry args={[W + 0.12, H + 0.12, 0.07]} /><meshPhysicalMaterial color="#2f4858" roughness={0.45} clearcoat={0.4} /></mesh><mesh position={[0, 0, 0.038]}><planeGeometry args={[W, H]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh></>}<mesh geometry={geo} castShadow><meshPhysicalMaterial vertexColors roughness={0.5} clearcoat={0.4} side={THREE.DoubleSide} /></mesh></group>;
};
/** Sợi nhiễm sắc xếp thành các vòng quanh khung protein */
export const LoopedFiber: React.FC<Base & { h?: number; n?: number; c?: string }> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], h = 3.4, n = 30, c = '#4f86c6' }) => {
  const { fib, core } = useMemo(() => {
    const q = rng(9), pts: THREE.Vector3[] = []; for (let i = 0; i < n; i++) { const a = i * 1.35, y = h / 2 - ((i + 0.5) / n) * h, R = 0.78 + q() * 0.22, w = 0.3; for (let k = 0; k < 10; k++) { const t = k / 9, rr = 0.16 + (R - 0.16) * Math.sin(Math.PI * t) ** 0.8, aa = a + (t - 0.5) * w * 2.3; pts.push(new THREE.Vector3(Math.cos(aa) * rr, y + 0.1 * Math.sin(t * 6.28) - (t * h) / n, Math.sin(aa) * rr)); } }
    const cv = new THREE.CatmullRomCurve3(pts), seg = n * 46, g = new THREE.TubeGeometry(cv, seg, 1, 9), P = g.attributes.position, N = g.attributes.normal, col = new Float32Array(P.count * 3), A = new THREE.Color(c), D = new THREE.Color();
    for (let i = 0; i <= seg; i++) { const o = cv.getPointAt(i / seg); for (let j = 0; j <= 9; j++) { const k = i * 10 + j, t = Math.sin(i * 0.95 + j * 1.4), r = 0.047 * (1 + 0.26 * t); P.setXYZ(k, o.x + N.getX(k) * r, o.y + N.getY(k) * r, o.z + N.getZ(k) * r); D.copy(A).multiplyScalar(0.82 + 0.3 * t); col.set([D.r, D.g, D.b], k * 3); } }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
    const s0 = tubeG(Array.from({ length: 14 }, (_, i) => [0.05 * Math.sin(i * 1.3), h / 2 + 0.12 - (i / 13) * (h + 0.24), 0.05 * Math.cos(i * 1.7)] as V3), 0.15, 0.15, 160, 22), S = s0.attributes.position, M = s0.attributes.normal; for (let i = 0; i < S.count; i++) { const k = 0.05 * (0.5 - cell(S.getX(i) * 11, S.getY(i) * 11, S.getZ(i) * 11)); S.setXYZ(i, S.getX(i) + M.getX(i) * k, S.getY(i), S.getZ(i) + M.getZ(i) * k); } s0.computeVertexNormals();
    return { fib: g, core: s0 };
  }, [h, n, c]);
  return <group position={p} scale={s} rotation={rot}><mesh geometry={core} castShadow><meshPhysicalMaterial color="#c9853f" roughness={0.55} clearcoat={0.3} /></mesh><mesh geometry={fib} castShadow receiveShadow><meshPhysicalMaterial vertexColors roughness={0.45} clearcoat={0.4} /></mesh></group>;
};

/* ================= Ruồi giấm ================= */
export const FruitFly: React.FC<Base & { body?: 'gray' | 'black'; wing?: 'long' | 'short' }> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], body = 'gray', wing = 'long' }) => {
  const g = useMemo(() => {
    const dark = body === 'black', T = dark ? ['#241d18', '#3d322a'] : ['#8a6a3c', '#c29a5c'], q = rng(4), gs: THREE.BufferGeometry[] = [];
    const blob = (at: V3, sc: V3, fn: (v: THREE.Vector3) => THREE.Color, rotZ = 0) => { const x = new THREE.SphereGeometry(1, 48, 34), P = x.attributes.position; for (let i = 0; i < P.count; i++) { const a = P.getX(i), b = P.getY(i), c = P.getZ(i), n = 1 + 0.012 * Math.sin(a * 23 + b * 11) * Math.sin(c * 21); P.setXYZ(i, a * n, b * n, c * n); } tint(x, fn); x.scale(...sc); x.rotateZ(rotZ); x.computeVertexNormals(); x.translate(...at); gs.push(strip(x)); };
    const base = (v: THREE.Vector3) => new THREE.Color(T[0]).lerp(new THREE.Color(T[1]), 0.5 + 0.35 * v.y + 0.15 * Math.sin(v.x * 15) * Math.sin(v.z * 13));
    blob([0.12, 0.42, 0], [0.38, 0.33, 0.31], v => { const c = base(v); if (v.y > 0.35 && Math.abs(Math.sin(v.z * 9)) < 0.25) c.multiplyScalar(0.7); return c; });
    blob([-0.52, 0.32, 0], [0.5, 0.29, 0.3], v => { const st = Math.sin((v.x + 0.15) * 16), c = new THREE.Color(dark ? '#332a22' : '#d3ab62'); if (st > 0.25 && v.y > -0.35) c.set(dark ? '#120e0b' : '#3b2a19'); if (v.x < -0.72) c.set(dark ? '#0d0a08' : '#2b1f14'); return c; }, 0.16);
    blob([0.6, 0.43, 0], [0.19, 0.22, 0.27], base);
    const seg = (a: V3, b: V3, r0: number, r1: number) => { const mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.01, (a[2] + b[2]) / 2]; gs.push(strip(tint(tubeG([a, mid, b], r0, r1, 14, 9), () => new THREE.Color(T[1]).multiplyScalar(dark ? 0.8 : 0.92)))); for (let k = 0; k < 9; k++) { const u = k / 9, o: V3 = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], t = q() * 6.28; gs.push(strip(tint(tubeG([o, [o[0] + 0.012, o[1] - 0.02, o[2] + Math.cos(t) * 0.02], [o[0] + 0.018, o[1] - 0.045, o[2] + Math.cos(t) * 0.035]], 0.003, 0.001, 2, 3), () => new THREE.Color('#1b130c')))); } };
    for (const d of [1, -1]) ([[0.34, 0.62, 0.78, 0.66], [0.12, 0.2, 0.08, -0.05], [-0.05, -0.3, -0.55, -0.78]] as number[][]).forEach(([x0, x1, x2, x3], i) => { const z = d; seg([x0, 0.24, z * 0.16], [x1, 0.42 - i * 0.03, z * 0.5], 0.05, 0.036); seg([x1, 0.42 - i * 0.03, z * 0.5], [x2, 0.05, z * (0.68 + i * 0.05)], 0.032, 0.02); seg([x2, 0.05, z * (0.68 + i * 0.05)], [x3, 0.0, z * (0.76 + i * 0.05)], 0.018, 0.01); });
    // lông cứng trên ngực, đầu, bụng
    for (let k = 0; k < 420; k++) { const w = q(), a = q() * 6.28, e = q() * 1.9 - 0.4, on = w < 0.5 ? 0 : w < 0.85 ? 1 : 2, C: V3 = [[0.12, 0.42, 0], [-0.52, 0.32, 0], [0.6, 0.43, 0]][on] as V3, S: V3 = [[0.38, 0.33, 0.31], [0.48, 0.28, 0.29], [0.19, 0.22, 0.27]][on] as V3, n: V3 = [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)], L = on === 0 ? 0.05 + q() * 0.09 : 0.035 + q() * 0.03, o: V3 = [C[0] + n[0] * S[0], C[1] + n[1] * S[1], C[2] + n[2] * S[2]]; gs.push(strip(tint(tubeG([o, [o[0] + n[0] * L * 0.5 - L * 0.2, o[1] + n[1] * L * 0.6, o[2] + n[2] * L * 0.6], [o[0] + n[0] * L * 0.7 - L * 0.7, o[1] + n[1] * L, o[2] + n[2] * L]], 0.0042, 0.001, 3, 3), () => new THREE.Color('#1a120b')))); }
    for (const d of [1, -1]) { gs.push(strip(tint(tubeG([[0.76, 0.5, d * 0.06], [0.84, 0.47, d * 0.08], [0.86, 0.4, d * 0.09]], 0.024, 0.018, 8, 8), () => new THREE.Color(T[1])))); gs.push(strip(tint(tubeG([[0.84, 0.47, d * 0.08], [0.92, 0.52, d * 0.12], [0.99, 0.51, d * 0.17]], 0.006, 0.002, 8, 5), () => new THREE.Color('#1a120b')))); }
    const eye = new THREE.SphereGeometry(1, 40, 28), E = eye.attributes.position; for (let i = 0; i < E.count; i++) { const n = 1 + 0.012 * Math.sin(E.getX(i) * 48) * Math.sin(E.getY(i) * 48); E.setXYZ(i, E.getX(i) * 0.125 * n, E.getY(i) * 0.18 * n, E.getZ(i) * 0.1 * n); } eye.computeVertexNormals();
    return { b: mergeGeometries(gs)!, eye };
  }, [body]);
  const { wg, wt } = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d')!, short = wing === 'short'; x.clearRect(0, 0, 1024, 512);
    const O = new Path2D(short ? 'M20 250 C120 190 260 170 360 205 C420 230 430 290 380 325 C300 370 200 330 130 330 C90 310 50 290 20 262 Z' : 'M14 236 C180 120 420 52 700 70 C900 88 1010 170 1008 262 C1004 372 860 440 640 442 C420 440 230 380 120 316 C70 290 30 268 14 250 Z');
    x.fillStyle = body === 'black' ? 'rgba(170,160,150,.42)' : 'rgba(214,206,190,.36)'; x.fill(O); x.strokeStyle = 'rgba(70,48,28,.95)'; x.lineWidth = short ? 9 : 7; x.stroke(O); x.save(); x.clip(O); x.lineWidth = 6; x.strokeStyle = 'rgba(84,58,34,.9)';
    (short ? ['M20 252 C150 230 260 240 400 262', 'M60 262 C160 280 260 300 370 310'] : ['M14 240 C200 160 460 108 860 112', 'M20 244 C260 200 560 178 990 206', 'M20 246 C260 244 560 262 1004 286', 'M24 250 C240 300 460 350 800 420', 'M30 252 C160 300 260 350 420 424', 'M540 184 L548 262', 'M640 268 L604 376']).forEach(d => x.stroke(new Path2D(d))); if (short) { for (let i = 0; i < 9; i++) { x.strokeStyle = 'rgba(80,55,32,.35)'; x.lineWidth = 4; x.beginPath(); x.moveTo(90 + i * 34, 190); x.quadraticCurveTo(110 + i * 34, 260, 84 + i * 34, 330); x.stroke(); } } x.restore();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const L = 1.75, w = L / 2, h = new THREE.PlaneGeometry(L, w, 26, 12), P = h.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) / L + 0.5, v = P.getY(i) / w; P.setXYZ(i, -u * L, 0.05 * Math.sin(u * 3.1) + (short ? 0.09 * Math.sin(u * 16) * v : 0.012 * Math.sin(v * 17 + u * 4)) - 0.05 * u * u, v * w); } h.computeVertexNormals(); return { wg: h, wt: t };
  }, [wing, body]);
  return (
    <group position={p} scale={s} rotation={rot}>
      <mesh geometry={g.b} castShadow receiveShadow><meshPhysicalMaterial vertexColors roughness={0.48} clearcoat={0.35} /></mesh>
      {[1, -1].map(d => <mesh key={d} geometry={g.eye} position={[0.63, 0.46, d * 0.2]} rotation={[0, d * -0.25, 0]}><meshPhysicalMaterial color="#b3151b" roughness={0.3} clearcoat={0.9} emissive="#4a0206" emissiveIntensity={0.35} /></mesh>)}
      {[1, -1].map(d => <group key={d} position={[0.12, 0.66, d * 0.13]} rotation={[d * 0.1, d * (wing === 'long' ? 0.2 : 0.3), 0.03]}><mesh geometry={wg} scale={[1, 1, d]} renderOrder={4 + d} castShadow><meshPhysicalMaterial map={wt} transparent side={THREE.DoubleSide} depthWrite={false} roughness={0.2} clearcoat={0.8} iridescence={0.7} iridescenceIOR={1.4} envMapIntensity={1.4} /></mesh></group>)}
    </group>
  );
};

/* ================= Đậu Hà Lan ================= */
const soft = (x: number, y: number, z: number) => { const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z); let m = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const u = a + i, v = b + j, w = c + k; m += Math.exp(-9 * Math.sqrt((u + hash(u, v, w, 1) - x) ** 2 + (v + hash(u, v, w, 2) - y) ** 2 + (w + hash(u, v, w, 3) - z) ** 2)); } return -Math.log(m) / 9; };
const peaGeo = (wr: boolean) => { const g = new THREE.IcosahedronGeometry(1, 34), P = g.attributes.position, v = new THREE.Vector3(), N = new Float32Array(P.count * 3), co = new Float32Array(P.count * 3), R = (d: THREE.Vector3) => { if (!wr) return 1; const w = 0.35 * soft(d.x * 1.3 + 8, d.y * 1.3 + 3, d.z * 1.3 + 5); return 0.8 + 0.3 * Math.max(0, Math.min(0.85, soft(d.x * 1.75 + 4 + w, d.y * 1.75 + 2 - w, d.z * 1.75 + 7 + w))) + 0.035 * soft(d.x * 5, d.y * 5, d.z * 5); }, e = 0.02, t1 = new THREE.Vector3(), t2 = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), O = new THREE.Vector3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).normalize(); const r = R(v); O.copy(v).multiplyScalar(r); t1.set(Math.abs(v.y) > 0.9 ? 1 : 0, Math.abs(v.y) > 0.9 ? 0 : 1, 0).cross(v).normalize(); t2.crossVectors(v, t1); A.copy(v).addScaledVector(t1, e).normalize(); A.multiplyScalar(R(A)).sub(O); B.copy(v).addScaledVector(t2, e).normalize(); B.multiplyScalar(R(B)).sub(O); A.cross(B).normalize(); P.setXYZ(i, O.x, O.y, O.z); N.set([A.x, A.y, A.z], i * 3); const mot = 0.93 + 0.1 * soft(v.x * 3 + 2, v.y * 3, v.z * 3 + 6) + (wr ? 0.55 * (r - 0.98) : 0), hil = Math.exp(-(((v.x - 0.25) / 0.05) ** 2 + ((v.y - 0.55) / 0.14) ** 2)) * (v.z > 0 ? 1 : 0), k = mot * (1 - 0.6 * hil); co.set([k, k, k * (1 - 0.1 * hil)], i * 3); } g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(co, 3)); return g; };
let _smooth: THREE.BufferGeometry | null = null, _wr: THREE.BufferGeometry | null = null;
/** Hạt đậu: vàng/xanh, trơn/nhăn */
export const Pea: React.FC<Base & { yellow?: boolean; round?: boolean }> = ({ p = [0, 0, 0], s = 0.3, rot = [0.5, 0.3, 0], yellow = true, round = true }) => { _smooth = _smooth || peaGeo(false); _wr = _wr || peaGeo(true); return <mesh geometry={round ? _smooth : _wr} userData={{ noRecv: true }} position={p} scale={s} rotation={rot} castShadow><meshPhysicalMaterial vertexColors color={yellow ? '#e3b23a' : '#7da63f'} roughness={round ? 0.42 : 0.55} clearcoat={round ? 0.35 : 0.12} clearcoatRoughness={0.35} /></mesh>; };
/** Quả đậu mở, hạt xếp hàng */
export const PeaPod: React.FC<Base & { peas: { yellow: boolean; round: boolean }[]; c?: string }> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], peas, c = '#6d9a3f' }) => {
  const L = peas.length * 0.52 + 0.9, g = useMemo(() => { const nu = 90, nv = 26, pos: number[] = [], idx: number[] = [], col: number[] = [], A = new THREE.Color(c), B = new THREE.Color(c).lerp(new THREE.Color('#e4eeb4'), 0.6), C = new THREE.Color(); for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = (j / nv) * Math.PI, w = 0.4 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.02 + u * 0.96)), 0.42), bump = 0.03 * Math.cos((u * L - 0.7) * (6.283 / 0.52)) * Math.sin(v); pos.push((u - 0.5) * L, -Math.sin(v) * w * (0.9) - bump + 0.1 * Math.sin(u * 3.14), Math.cos(v) * w * 1.05); C.copy(B).lerp(A, Math.pow(Math.abs(Math.cos(v)), 6) * 0.8 + 0.12); col.push(C.r, C.g, C.b); if (i && j) { const a = (i - 1) * (nv + 1) + j - 1, b = a + 1, d = i * (nv + 1) + j - 1; idx.push(a, d, b, b, d, d + 1); } } const x = new THREE.BufferGeometry(); x.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); x.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); x.setIndex(idx); x.computeVertexNormals(); return x; }, [L, c]);
  return <group position={p} scale={s} rotation={rot}><mesh geometry={g} castShadow receiveShadow><meshPhysicalMaterial vertexColors roughness={0.45} clearcoat={0.35} side={THREE.DoubleSide} /></mesh><mesh geometry={useMemo(() => tubeG([[L / 2 - 0.02, 0.06, 0], [L / 2 + 0.18, 0.12, 0], [L / 2 + 0.36, 0.25, 0]], 0.045, 0.035, 16, 10), [L])} castShadow><meshStandardMaterial color="#5f8b3a" roughness={0.6} /></mesh><mesh geometry={useMemo(() => tubeG([[-L / 2 + 0.03, 0.02, 0], [-L / 2 - 0.09, 0.06, 0], [-L / 2 - 0.16, 0.15, 0]], 0.03, 0.008, 12, 8), [L])}><meshStandardMaterial color="#8aa35a" /></mesh>{peas.map((q, i) => <Pea key={i} p={[(i - (peas.length - 1) / 2) * 0.52, 0.03, 0.02]} s={0.25} rot={[0.4 + i, 0.3 * i, 0]} {...q} />)}</group>;
};
/** Cành hoa mõm chó */
export const Snapdragon: React.FC<Base & { c: string; h?: number }> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], c, h = 2.6 }) => {
  const g = useMemo(() => {
    const q = rng(7), gr: THREE.BufferGeometry[] = [], fl: THREE.BufferGeometry[] = [], ye: THREE.BufferGeometry[] = [], base = new THREE.Color(c), li = base.clone().lerp(new THREE.Color('#ffffff'), 0.16), dk = base.clone().multiplyScalar(0.78), m = new THREE.Matrix4();
    gr.push(strip(tint(tubeG([[0, 0, 0], [0.03, h * 0.5, 0], [0, h, 0.02]], 0.04, 0.016, 40, 10), () => '#5b8440')));
    for (let i = 0; i < 10; i++) { const y = h * (0.05 + 0.034 * i), a = i * 2.4, L = 0.42, f = new THREE.PlaneGeometry(0.1, L, 4, 10), P = f.attributes.position; for (let k = 0; k < P.count; k++) { const v = P.getY(k) / L + 0.5; P.setXYZ(k, P.getX(k) * Math.sin(Math.PI * (0.08 + v * 0.9)), v * L * 0.75, v * L * 0.6 - 0.12 * v * v); } f.rotateY(a); f.translate(0, y, 0); f.computeVertexNormals(); gr.push(strip(tint(f, v => new THREE.Color('#4a7a32').lerp(new THREE.Color('#7ea04f'), Math.abs(Math.sin(v.y * 9)))))); }
    const N = 26; for (let i = 0; i < N; i++) { const u = i / N, y = h * (0.36 + 0.6 * Math.pow(u, 0.92)), a = i * 2.39996, k = (1 - 0.78 * Math.pow(u, 1.5)) * 1.12, bud = u > 0.72, M = new THREE.Matrix4().compose(new THREE.Vector3(Math.sin(a) * 0.04, y, Math.cos(a) * 0.04), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.25 - 0.35 * u, a, 0, 'YXZ')), new THREE.Vector3(k, k, k));
      const lobe = (sx: number, sy: number, sz: number, at: V3, rx: number, rz: number, col: THREE.Color, ruf: number) => { const f = new THREE.SphereGeometry(1, 20, 14), P = f.attributes.position; for (let j = 0; j < P.count; j++) { const X = P.getX(j), Y = P.getY(j), Z = P.getZ(j), ed = Math.sqrt(X * X + Y * Y), an = Math.atan2(Y, X), n = 1 + ruf * Math.sin(an * 7 + i) * ed; P.setXYZ(j, X * n, Y * n, Z + ruf * 1.6 * Math.cos(an * 6 + i) * ed); } f.scale(sx, sy, sz); f.rotateX(rx); f.rotateZ(rz); f.translate(...at); f.computeVertexNormals(); tint(f, v => col.clone().lerp(dk, 0.3 * Math.abs(Math.sin(v.x * 60)) * 0.5).lerp(li, 0.25)); f.applyMatrix4(M); fl.push(strip(f)); };
      const tb = tubeG([[0, 0, 0], [0, 0.025, 0.1], [0, 0.04, bud ? 0.17 : 0.24]], 0.055, bud ? 0.05 : 0.085, 14, 14); tint(tb, v => (bud ? new THREE.Color('#a9bf77') : li.clone()).lerp(base, Math.min(1, v.z * 3.4))); tb.applyMatrix4(M); fl.push(strip(tb));
      if (bud) lobe(0.055, 0.06, 0.06, [0, 0.045, 0.18], 0, 0, base, 0.02); else {
        [-1, 1].forEach(d => lobe(0.1, 0.12, 0.022, [d * 0.07, 0.15, 0.25], -0.35, -d * 0.35, base, 0.09));
        [-1, 0, 1].forEach(d => lobe(0.085, 0.085, 0.026, [d * 0.105, -0.055 - (d ? 0 : 0.03), 0.3], 0.55, d * 0.5, li, 0.08));
        lobe(0.095, 0.05, 0.05, [0, 0.03, 0.29], 0, 0, base, 0.01);
        const pa = new THREE.SphereGeometry(1, 16, 10); pa.scale(0.062, 0.03, 0.03); pa.translate(0, 0.045, 0.32); pa.applyMatrix4(M); ye.push(strip(tint(pa, () => '#f2c53d')));
      }
      const cl = new THREE.SphereGeometry(0.058, 12, 8); cl.applyMatrix4(m.copy(M)); gr.push(strip(tint(cl, () => '#6d9448'))); void q; }
    return { gr: mergeGeometries(gr)!, fl: mergeGeometries(fl)!, ye: mergeGeometries(ye)! };
  }, [c, h]);
  return <group position={p} scale={s} rotation={rot}><mesh geometry={g.gr} castShadow><meshStandardMaterial vertexColors roughness={0.65} side={THREE.DoubleSide} /></mesh><mesh geometry={g.fl} castShadow userData={{ noRecv: true }}><meshPhysicalMaterial vertexColors roughness={0.6} sheen={0.35} sheenRoughness={0.6} sheenColor={c} /></mesh><mesh geometry={g.ye}><meshStandardMaterial vertexColors roughness={0.7} /></mesh></group>;
};

/* ================= Giao tử, hồng cầu có kháng nguyên ================= */
/** Tinh trùng người: đầu dẹt, đoạn giữa, đuôi dài. Đầu hướng +x; children: NST trong đầu */
export const SpermCell: React.FC<Base & { children?: React.ReactNode; c?: string }> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], children, c = '#cfd9ea' }) => {
  const t = useMemo(() => ({ mid: tubeG([[-0.5, 0, 0], [-0.72, 0.015, 0], [-0.95, 0, 0]], 0.075, 0.055, 30, 16), tail: tubeG(Array.from({ length: 16 }, (_, i) => [-0.94 - i * 0.17, 0.12 * Math.sin(i * 0.75) * Math.min(1, i / 5), 0] as V3), 0.036, 0.006, 90, 10) }), []);
  return <group position={p} scale={s} rotation={rot}><mesh scale={[0.58, 0.42, 0.24]} renderOrder={5}><sphereGeometry args={[1, 56, 40]} /><meshPhysicalMaterial color={c} transparent opacity={0.4} roughness={0.12} clearcoat={1} depthWrite={false} envMapIntensity={1.3} /></mesh><mesh geometry={t.mid} castShadow><meshPhysicalMaterial color="#a8b8d3" roughness={0.4} clearcoat={0.5} /></mesh><mesh geometry={t.tail} castShadow><meshPhysicalMaterial color="#c3cfe2" roughness={0.35} clearcoat={0.5} /></mesh>{children}</group>;
};
/** Tế bào trứng: màng trong suốt, bào tương hạt; children đặt ở giữa */
export const OvumCell: React.FC<Base & { r?: number; c?: string; n?: number; children?: React.ReactNode }> = ({ p = [0, 0, 0], s = 1, r = 1, c = '#f2d3bd', n: N = 260, children }) => {
  const ref = useRef<THREE.InstancedMesh>(null!); useLayoutEffect(() => { const q = rng(41), m = new THREE.Matrix4(); for (let i = 0; i < N; i++) { const u = q() * 2 - 1, a = q() * 6.28, R = r * (0.62 + 0.3 * q()), k = 0.012 + q() * 0.022, w = Math.sqrt(1 - u * u); m.makeScale(k, k, k).setPosition(Math.cos(a) * w * R, u * R, Math.sin(a) * w * R); ref.current.setMatrixAt(i, m); } ref.current.instanceMatrix.needsUpdate = true; }, [r, N]);
  return <group position={p} scale={s}><mesh renderOrder={3}><sphereGeometry args={[r, 72, 52]} /><meshPhysicalMaterial color={c} transparent opacity={0.36} roughness={0.2} clearcoat={0.9} depthWrite={false} /></mesh><mesh renderOrder={6}><sphereGeometry args={[r * 1.14, 72, 52]} /><meshPhysicalMaterial color="#eaf1f7" transparent opacity={0.15} roughness={0.05} clearcoat={1} depthWrite={false} envMapIntensity={1.4} /></mesh><instancedMesh ref={ref} args={[undefined, undefined, N]} frustumCulled={false} userData={{ noCast: true }}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color="#d99a72" roughness={0.6} transparent opacity={0.65} /></instancedMesh>{children}</group>;
};
/** Hồng cầu kèm kháng nguyên bề mặt: ag = 'A' | 'B' | 'AB' | 'O' */
export const AntigenCell: React.FC<Base & { ag: 'A' | 'B' | 'AB' | 'O' }> = ({ p = [0, 0, 0], s = 1, rot = [0.95, 0, 0.25], ag }) => {
  const g = useMemo(() => {
    const R = 1, half = (q: number) => 2 * R * Math.sqrt(Math.max(0, 1 - q * q)) * (0.0518 + (2.0026 * q * q) / 4 - (4.491 * q ** 4) / 16), at = (i: number) => Math.sin((i / 48) * Math.PI * 0.5), pts: THREE.Vector2[] = []; for (let i = 0; i <= 48; i++) pts.push(new THREE.Vector2(Math.max(0.0005, at(i)), -half(at(i)))); for (let i = 47; i >= 0; i--) pts.push(new THREE.Vector2(Math.max(0.0005, at(i)), half(at(i)))); const c = new THREE.LatheGeometry(pts, 90); c.computeVertexNormals();
    const q = rng(13), gs: THREE.BufferGeometry[] = [], P = c.attributes.position, Nn = c.attributes.normal, bead = (o: THREE.Vector3, r: number, col: string) => { const b = new THREE.IcosahedronGeometry(r, 2); b.translate(o.x, o.y, o.z); gs.push(strip(tint(b, () => col))); };
    let k = 0; for (let t = 0; t < 900 && k < 74; t++) { const i = Math.floor(q() * P.count), o = new THREE.Vector3().fromBufferAttribute(P, i), n = new THREE.Vector3().fromBufferAttribute(Nn, i); if (Math.hypot(o.x, o.z) < 0.18 || q() > 0.6) continue; const side = new THREE.Vector3(q() - 0.5, q() - 0.5, q() - 0.5).cross(n).normalize(), at2 = (h: number, w = 0) => o.clone().addScaledVector(n, h).addScaledVector(side, w); bead(at2(0.03), 0.026, '#dfe5ea'); bead(at2(0.075), 0.026, '#dfe5ea'); bead(at2(0.12), 0.026, '#dfe5ea'); bead(at2(0.14, 0.05), 0.024, '#7d8a97'); const kind = ag === 'AB' ? (k % 2 ? 'A' : 'B') : ag; if (kind === 'A') bead(at2(0.185), 0.045, '#2f7fd0'); if (kind === 'B') bead(at2(0.185), 0.045, '#f0a51f'); k++; }
    return { c, ag: mergeGeometries(gs)! };
  }, [ag]);
  return <group position={p} scale={s} rotation={rot}><mesh geometry={g.c} castShadow receiveShadow><meshPhysicalMaterial color="#c9302c" roughness={0.35} clearcoat={0.6} clearcoatRoughness={0.3} sheen={0.4} /></mesh><mesh geometry={g.ag} userData={{ noCast: true }}><meshPhysicalMaterial vertexColors roughness={0.35} clearcoat={0.6} /></mesh></group>;
};

/** Giao tử đơn giản hoá: tế bào trong suốt chứa hai NST đơn không tương đồng, băng vàng = allele A/a, băng lục = allele B/b */
export const GameteCell: React.FC<Base & { A: boolean; B: boolean }> = ({ p = [0, 0, 0], s = 1, A, B }) => <OvumCell p={p} s={s} r={0.62} c="#cfe0ee" n={46}><Chromosome p={[-0.2, 0.14, 0.1]} a={0.2} b={0.52} r={0.105} dup={false} c="#4f7fc0" bands={[{ from: 0.5, to: 0.72, c: A ? '#f0a500' : '#fbe3a4' }]} seed={2} /><Chromosome p={[0.2, 0.03, 0.1]} a={0.32} b={0.34} r={0.105} dup={false} c="#cc5b52" bands={[{ from: 0.64, to: 0.86, c: B ? '#1f8f4a' : '#c9efd4' }]} seed={6} /></OvumCell>;
