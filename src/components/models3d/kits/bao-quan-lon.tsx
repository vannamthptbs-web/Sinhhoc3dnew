import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Beads, bowl, halfH, mott, paint, tubeR, VM, wallRibbon, wrap, type Bead, type V3, type WrapFn } from './te-bao-cat';
import { rng } from './canh-that';

/** Ti thể và lục lạp phóng lớn, cắt dọc: màng là lớp kép (hai hàng đầu phospholipid ở mép cắt), mào có phức hệ tổng hợp ATP, có DNA vòng và ribosome */
interface Base { p?: V3; s?: number; rot?: V3 }
type P2 = [number, number];
const plain: WrapFn = (_, n) => n;
/** chia lại đường gấp khúc thành các đoạn đều nhau */
const even = (P: P2[], step: number, close = false): P2[] => { const Q = close ? [...P, P[0]] : P, L = [0]; for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const T = L[L.length - 1], n = Math.max(2, Math.round(T / step)), o: P2[] = []; let j = 1; for (let i = 0; i < (close ? n : n + 1); i++) { const d = (T * i) / n; while (j < L.length - 1 && L[j] < d) j++; const f = (d - L[j - 1]) / Math.max(1e-9, L[j] - L[j - 1]); o.push([Q[j - 1][0] + (Q[j][0] - Q[j - 1][0]) * f, Q[j - 1][1] + (Q[j][1] - Q[j - 1][1]) * f]); } return o; };
const norm = (P: P2[], i: number): P2 => { const n = P.length, a = P[(i - 1 + n) % n], b = P[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
/** hai hàng đầu phospholipid dọc mép cắt của một màng */
const lipidEdge = (P: P2[], half: number, r: number, c1: string, c2: string, z = 0.004): Bead[] => P.flatMap((q, i) => { const n = norm(P, i); return [1, -1].map(k => ({ p: [q[0] + n[0] * half * k, q[1] + n[1] * half * k, z] as V3, r, c: (i + (k > 0 ? 0 : 1)) % 3 ? c1 : c2 })); });
const rimPath = (L: number, r: number, n = 260): P2[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.28319, x = Math.cos(a), sx = Math.sign(x) * Math.pow(Math.abs(x), 0.82) * L; return [sx, Math.sign(Math.sin(a)) * halfH(sx, L, r)] as P2; });
const flip = (g: THREE.BufferGeometry) => { const I = g.index!; for (let i = 0; i < I.count; i += 3) { const a = I.getX(i); I.setX(i, I.getX(i + 1)); I.setX(i + 1, a); } g.computeVertexNormals(); return g; };

export interface Crista { x: number; w: number; d: number; ph?: number }
const TOP: Crista[] = [{ x: -2.0, w: 0.06, d: 0.6 }, { x: -1.38, w: 0.07, d: 0.74, ph: 1 }, { x: 0.72, w: 0.07, d: 0.72, ph: 2 }, { x: 1.4, w: 0.065, d: 0.78, ph: 3 }, { x: 2.02, w: 0.06, d: 0.62, ph: 4 }];
const BOT: Crista[] = [{ x: -1.69, w: 0.065, d: 0.72, ph: 2 }, { x: 0.4, w: 0.065, d: 0.7, ph: 5 }, { x: 1.06, w: 0.07, d: 0.78, ph: 1 }, { x: 1.72, w: 0.065, d: 0.7, ph: 4 }];
/** Nửa chiều dài 2,6; bán kính 1,2. Vùng x ≈ −1,1…0,1 để trống mào cho chất nền */
export const MitoBig: React.FC<Base & { on?: WrapFn; top?: Crista[]; bot?: Crista[] }> = ({ p = [0, 0, 0], s = 1, rot, on = plain, top = TOP, bot = BOT }) => {
  const d = useMemo(() => {
    const L = 2.6, r = 1.2, Li = L - 0.13, ri = r - 0.13, q = rng(4), raw: P2[] = [], mark: { a: number; b: number }[] = [];
    const side = (sg: 1 | -1, list: Crista[]) => { const C = [...list].sort((a, b) => sg * (a.x - b.x)); let x = -sg * Li * 0.995; const bd = (X: number): P2 => [X, sg * halfH(X, Li, ri)]; for (const c of C) { const x0 = c.x - sg * c.w; for (; sg * (x0 - x) > 0; x += sg * 0.02) raw.push(bd(x)); const h = halfH(c.x, Li, ri), D = h * 2 * c.d - 0.06, wob = (t: number) => 0.055 * Math.sin(t * 4.2 + (c.ph ?? 0)) * t, wd = (t: number) => c.w * (0.55 + 0.45 * Math.min(1, t * 6) + 0.12 * Math.sin(t * 9 + (c.ph ?? 0))), a = raw.length; for (let i = 0; i <= 26; i++) { const t = i / 26; raw.push([c.x + wob(t) - sg * wd(t), sg * (h - D * t)]); } for (let i = 1; i < 9; i++) { const g = (i / 9) * Math.PI; raw.push([c.x + wob(1) - sg * wd(1) * Math.cos(g), sg * (h - D - c.w * Math.sin(g))]); } for (let i = 26; i >= 0; i--) { const t = i / 26; raw.push([c.x + wob(t) + sg * wd(t), sg * (h - D * t)]); } mark.push({ a, b: raw.length }); x = c.x + sg * c.w; } for (; Li * 0.995 - sg * x > 0; x += sg * 0.02) raw.push(bd(x)); };
    side(1, top); side(-1, bot);
    const path = even(raw, 0.034, true), dep = (x: number, y: number) => Math.sqrt(Math.max(0, halfH(x, Li, ri) ** 2 - y * y)) * 0.96, rim = rimPath(L, r), rimE = even(rim, 0.034, true);
    const out = paint(bowl(L, r, 0), mott('#d9743a', '#a8481f', 2.4, 2)), lin = paint(flip(bowl(L, r, 0.13)), mott('#f3c690', '#dd9656', 2.6, 5));
    const rb = paint(wallRibbon(path, dep, 0.026), mott('#e2824a', '#b1501f', 3, 8)), rs = paint(wallRibbon(rimE, () => 0.12, 0.026), mott('#d9743a', '#a8481f', 3, 3));
    const E1 = lipidEdge(rimE, 0.026, 0.0185, '#e79a52', '#f3c58c'), E2 = lipidEdge(path, 0.026, 0.0185, '#ef9a57', '#f8cd97'), F: Bead[] = [], R: Bead[] = [];
    path.forEach(([x, y], i) => { const n = norm(path, i), h = halfH(x, Li, ri); if (Math.abs(y) > h - 0.12) return; if (i % 3) return; for (const z of [0.0, -0.16, -0.34]) { if (-z > dep(x, y) - 0.1 || q() < 0.18) continue; F.push({ p: [x + n[0] * 0.075, y + n[1] * 0.075, z], r: 0.027, c: '#f2c84a' }, { p: [x + n[0] * 0.045, y + n[1] * 0.045, z], r: 0.012, c: '#d9a02f' }); } });
    const near = (x: number, y: number) => path.some(a => Math.hypot(a[0] - x, a[1] - y) < 0.11); let g = 0; while (R.length < 150 && g++ < 4000) { const x = (q() * 2 - 1) * Li * 0.93, h = halfH(x, Li, ri), y = (q() * 2 - 1) * h * 0.86; if (near(x, y)) continue; const k = q(); R.push({ p: [x, y, -dep(x, y) * (0.15 + q() * 0.7)], r: k < 0.72 ? 0.026 : 0.017, c: k < 0.72 ? '#7a4fa0' : '#f8ecd0' }); }
    const dna: V3[] = Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * 6.28319, k = 1 + 0.22 * Math.sin(a * 5) + 0.12 * Math.sin(a * 3 + 1); return [-0.55 + Math.cos(a) * 0.23 * k, -0.68 + Math.sin(a) * 0.13 * k, -0.35 + 0.04 * Math.sin(a * 4)]; }); dna.push(dna[0]);
    return { out, lin, rb, rs, E1, E2, F, R, dna: paint(tubeR(dna, 0.014, 160, 7), mott('#3f6fd8', '#2f4fa8', 6, 2)) };
  }, [top, bot]);
  return <group position={p} scale={s} rotation={rot}>
    {on('mito_outer', <><VM g={d.out} two cast /><VM g={d.rs} two /><Beads items={d.E1} /></>)}
    {on('matrix', <><VM g={d.lin} two rough={0.7} cc={0.1} /><Beads items={d.R} /><VM g={d.dna} /></>)}
    {on('cristae', <><VM g={d.rb} two /><Beads items={d.E2} /><Beads items={d.F} /></>)}
  </group>;
};

/* ---- lục lạp ---- */
let _disc: THREE.BufferGeometry | null = null;
/** Nửa túi thylakoid, mặt cắt quay ra trước: vỏ màng xanh đậm, xoang bên trong sáng hơn */
const halfDisc = () => {
  if (_disc) return _disc; const t = 0.5, N = 10, prof: THREE.Vector2[] = [new THREE.Vector2(0.001, -t)]; for (let i = 0; i <= N; i++) { const a = -Math.PI / 2 + (i / N) * Math.PI; prof.push(new THREE.Vector2(0.94 + 0.06 * Math.cos(a), t * Math.sin(a))); } prof.push(new THREE.Vector2(0.001, t));
  const sh = wrap(new THREE.LatheGeometry(prof, 26, Math.PI / 2, Math.PI)), f = (k: number, h: number, z: number) => { const s = new THREE.Shape(); s.moveTo(-k + 0.05, -h); s.lineTo(k - 0.05, -h); s.quadraticCurveTo(k, 0, k - 0.05, h); s.lineTo(-k + 0.05, h); s.quadraticCurveTo(-k, 0, -k + 0.05, -h); const g = new THREE.ShapeGeometry(s, 4); g.translate(0, 0, z); return wrap(g); };
  const col = (g: THREE.BufferGeometry, c: string, n?: boolean) => paint(g, (v, k) => { k.set(c); if (n) k.multiplyScalar(0.86 + 0.2 * Math.abs(v.y)); }); sh.computeVertexNormals();
  return (_disc = mergeGeometries([col(sh, '#2f8a34', true), col(f(1, t, 0.002), '#1f6a2a'), col(f(0.93, t * 0.42, 0.012), '#a9d77e')])!);
};
const Discs: React.FC<{ at: { p: V3; r: number; h: number; k: number }[] }> = ({ at }) => { const ref = useRef<THREE.InstancedMesh>(null); useLayoutEffect(() => { const m = ref.current; if (!m) return; const M = new THREE.Matrix4(), c = new THREE.Color(); at.forEach((a, i) => { M.makeScale(a.r, a.h, a.r); M.setPosition(...a.p); m.setMatrixAt(i, M); m.setColorAt(i, c.setScalar(a.k)); }); m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }, [at]); return <instancedMesh key={at.length} ref={ref} args={[halfDisc(), undefined, at.length]} frustumCulled={false} raycast={() => null} userData={{ noCast: true, noRecv: true, fitInst: true }}><meshPhysicalMaterial vertexColors roughness={0.4} clearcoat={0.45} side={THREE.DoubleSide} /></instancedMesh>; };
/** Nửa chiều dài 2,6; bán kính 1,25. clear: chừa trống một vùng chất nền [x, y, bán kính] */
export const ChloroBig: React.FC<Base & { on?: WrapFn; clear?: [number, number, number] }> = ({ p = [0, 0, 0], s = 1, rot, on = plain, clear }) => {
  const ck = JSON.stringify(clear), d = useMemo(() => {
    const L = 2.6, r = 1.25, Li = L - 0.12, ri = r - 0.12, q = rng(11), dep = (x: number, y: number) => Math.sqrt(Math.max(0, halfH(x, Li, ri) ** 2 - y * y)) * 0.96, rim = even(rimPath(L, r), 0.036, true), inn = even(rimPath(Li, ri), 0.036, true);
    const st: { x: number; y: number; z: number; n: number; R: number }[] = [], T = 0.036; let g = 0;
    while (st.length < 17 && g++ < 9000) { const z = g < 5000 ? 0 : -(0.3 + q() * 0.3), n = 7 + Math.floor(q() * 8), R = 0.17 + q() * 0.06, x = (q() * 2 - 1) * Li * 0.86, h = halfH(x, Li, ri), H = (n * T) / 2 + 0.05, y = (q() * 2 - 1) * Math.max(0, h * 0.92 - H); if (Math.abs(y) + H > h * 0.94) continue; if (clear && Math.hypot(x - clear[0], (y - clear[1]) * 1.05) < clear[2] + Math.max(R, H)) continue; if (st.some(a => Math.abs(a.x - x) < a.R + R + 0.1 && Math.abs(a.y - y) < (a.n * T) / 2 + H + 0.05 && Math.abs(a.z - z) < 0.34)) continue; st.push({ x, y, z, n, R }); }
    const at = st.flatMap(a => Array.from({ length: a.n }, (_, k) => ({ p: [a.x + (q() - 0.5) * 0.03, a.y + (k - (a.n - 1) / 2) * T, a.z] as V3, r: a.R * (0.94 + q() * 0.1), h: T * 0.92, k: (0.9 + q() * 0.2) * (1 + a.z * 0.5) })));
    const La: THREE.BufferGeometry[] = []; st.forEach((a, i) => { st.map((b, j) => ({ b, j, d: Math.hypot(a.x - b.x, a.y - b.y) })).filter(o => o.j !== i && o.b.x > a.x + 0.3 && Math.abs(o.b.y - a.y) < 0.5 && Math.abs(o.b.z - a.z) < 0.35).sort((m, n) => m.d - n.d).slice(0, 2).forEach(({ b, d: D }, k) => { if (D > 1.5) return; for (const e of [-0.25, 0.2]) { const l = new THREE.PlaneGeometry(1, 0.16, 26, 2), P = l.attributes.position, ya = a.y + (e + k * 0.1) * a.n * T, yb = b.y + (e + k * 0.1) * b.n * T; l.rotateX(-Math.PI / 2); for (let m = 0; m < P.count; m++) { const u = P.getX(m) + 0.5, ez = P.getZ(m), e2 = u * u * (3 - 2 * u); P.setXYZ(m, a.x + a.R * 0.8 + (b.x - b.R * 0.8 - a.x - a.R * 0.8) * u, ya + (yb - ya) * e2 + 0.012 * Math.sin(u * 11 + i), a.z + (b.z - a.z) * u - 0.09 + ez); } l.computeVertexNormals(); La.push(wrap(l)); } }); });
    const B: Bead[] = []; g = 0; while (B.length < 130 && g++ < 5000) { const x = (q() * 2 - 1) * Li * 0.92, h = halfH(x, Li, ri), y = (q() * 2 - 1) * h * 0.86; if (st.some(a => a.z > -0.1 && Math.abs(a.x - x) < a.R + 0.05 && Math.abs(a.y - y) < (a.n * T) / 2 + 0.05)) continue; const k = q(); B.push({ p: [x, y, -dep(x, y) * (0.12 + q() * 0.7)], r: k < 0.7 ? 0.022 : 0.042, c: k < 0.7 ? '#6f5aa8' : k < 0.9 ? '#e8d25a' : '#f3efdf' }); }
    const dna: V3[] = Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * 6.28319, k = 1 + 0.2 * Math.sin(a * 5) + 0.12 * Math.sin(a * 3 + 1); return [1.95 + Math.cos(a) * 0.2 * k, 0.1 + Math.sin(a) * 0.14 * k, -0.3 + 0.04 * Math.sin(a * 4)]; }); dna.push(dna[0]);
    return { out: paint(bowl(L, r, 0), mott('#5fa83c', '#35782a', 2.4, 2)), lin: paint(flip(bowl(L, r, 0.12)), mott('#cfe6a2', '#a6cf76', 2.6, 5)), rs: paint(wallRibbon(rim, () => 0.12, 0.024), mott('#5fa83c', '#3a7f2c', 3, 3)), ri: paint(wallRibbon(inn, () => 0.12, 0.024), mott('#7fbf55', '#4f9a3a', 3, 3)), E: [...lipidEdge(rim, 0.024, 0.018, '#8fca62', '#c4e59a'), ...lipidEdge(inn, 0.024, 0.018, '#a2d674', '#d2eeb0')], at, la: La.length ? paint(mergeGeometries(La)!, mott('#4a9a3c', '#2f7a2f', 4, 4)) : null, B, dna: paint(tubeR(dna, 0.013, 160, 7), mott('#3f6fd8', '#2f4fa8', 6, 2)) };
  }, [ck]);
  return <group position={p} scale={s} rotation={rot}>
    {on('chloro_env', <><VM g={d.out} two cast /><VM g={d.rs} two /><VM g={d.ri} two /><Beads items={d.E} /></>)}
    {on('stroma', <><VM g={d.lin} two rough={0.7} cc={0.1} /><Beads items={d.B} /><VM g={d.dna} /></>)}
    {on('granum', <><Discs at={d.at} />{d.la && <VM g={d.la} two />}</>)}
  </group>;
};
