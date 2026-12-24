import React, { useMemo } from 'react';
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rng } from './canh-that';
import { SeeThroughCell, Organelles, noise, rimMaterial } from './te-bao-kinh';

/** Dụng cụ và mẫu vật của công nghệ tế bào: kim vi thao tác, đĩa nuôi cấy, mô sẹo, mảnh lá, tế bào cơ tim, tế bào tuỵ, tế bào gốc */
type V3 = [number, number, number];
interface Base { p?: V3; s?: number; rot?: V3 }
const NO = { noCast: true, noRecv: true };
const glassCache = new Map<string, THREE.Material>();
export const glass = (c = '#c9dbe2', lo = 0.07, hi = 0.72, pw = 1.9) => { const k = `${c}${lo}${hi}${pw}`; let m = glassCache.get(k); if (!m) { m = rimMaterial(c, lo, hi, pw); m.side = THREE.DoubleSide; (m as THREE.MeshPhysicalMaterial).roughness = 0.06; glassCache.set(k, m); } return m; };
const lathe = (pts: [number, number][], seg = 96) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);

/** Kim thuỷ tinh rỗng thuôn nhọn, đầu kim ở gốc toạ độ, thân chạy về phía −x. blunt: ống giữ trứng, miệng tù */
export const MicroNeedle: React.FC<Base & { len?: number; r0?: number; r1?: number; blunt?: boolean }> = ({ p = [0, 0, 0], s = 1, rot, len = 2, r0 = 0.02, r1 = 0.15, blunt }) => {
  const g = useMemo(() => { const P: [number, number][] = [], n = 30; for (let i = 0; i <= n; i++) { const u = i / n; P.push([blunt ? r0 + (i < 3 ? -0.03 * (1 - i / 3) : 0) : r0 + (r1 - r0) * Math.pow(u, 0.75), u * len]); } if (blunt) for (let i = 8; i >= 0; i--) P.unshift([r0 * 0.45 + (r0 * 0.5) * Math.sin((i / 8) * 1.57), 0.05 * (1 - Math.cos((i / 8) * 1.57)) - 0.05]); const o = lathe(P, 48); o.rotateZ(Math.PI / 2); return o; }, [len, r0, r1, blunt]);
  return <group position={p} scale={s} rotation={rot}><mesh geometry={g} material={glass('#b7cdd8', 0.16, 0.92, 1.3)} renderOrder={5} userData={NO} /></group>;
};

/** Đĩa petri thuỷ tinh có lớp thạch; lid: nắp dựng nghiêng phía sau */
export const Dish: React.FC<Base & { r?: number; gel?: string; lid?: boolean; gelH?: number; gelO?: number; children?: React.ReactNode }> = ({ p = [0, 0, 0], s = 1, rot, r = 1.3, gel = '#e6dcae', lid, gelH = 0.15, gelO = 0.9, children }) => {
  const d = useMemo(() => { const t = 0.03, h = 0.36; return { wall: lathe([[0.001, 0], [r - 0.05, 0], [r, 0.03], [r, h], [r - t * 0.5, h + 0.014], [r - t, h], [r - t, 0.05], [r - 0.08, 0.03], [0.001, 0.03]]), gel: lathe([[0.001, 0.035], [r - 0.045, 0.035], [r - 0.036, 0.06], [r - 0.036, gelH + 0.03], [r - 0.07, gelH + 0.004], [r - 0.14, gelH], [0.001, gelH]]), lid: lathe([[0.001, 0.3], [r + 0.03, 0.3], [r + 0.07, 0.27], [r + 0.07, 0], [r + 0.045, 0], [r + 0.045, 0.26], [r + 0.02, 0.275], [0.001, 0.275]]) }; }, [r, gelH]);
  return <group position={p} scale={s} rotation={rot}>
    <mesh geometry={d.gel} receiveShadow><meshPhysicalMaterial color={gel} roughness={0.2} clearcoat={0.8} clearcoatRoughness={0.15} transparent={gelO < 1} opacity={gelO} /></mesh>
    <mesh geometry={d.wall} material={glass('#c4d6dd', 0.1, 0.85, 1.6)} renderOrder={4} userData={NO} />
    {lid && <group position={[0, r * 0.62, -r * 0.98]} rotation={[-1.12, 0, 0]}><mesh geometry={d.lid} material={glass('#c4d6dd', 0.06, 0.8, 1.8)} renderOrder={4} userData={NO} /></group>}
    {children}
  </group>;
};

/** Khối lổn nhổn: hợp nhiều hạt mô nhỏ trên một lõi, khe giữa các hạt sẫm lại */
const nodular = (seed: number, n: number, lump: [number, number], flat: number, cols: [string, string, string], det = 40) => {
  let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, det); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-5);
  const q = rng(seed), C: [THREE.Vector3, number][] = []; for (let i = 0; i < n; i++) { const y = q() * 2 - 1, a = q() * 6.283, w = Math.sqrt(1 - y * y), k = 0.66 + q() * 0.3; C.push([new THREE.Vector3(Math.cos(a) * w * k, y * k, Math.sin(a) * w * k), lump[0] + (lump[1] - lump[0]) * q() * q()]); }
  const P = g.attributes.position, v = new THREE.Vector3(), co = new Float32Array(P.count * 3), A = new THREE.Color(cols[0]), B = new THREE.Color(cols[1]), D = new THREE.Color(cols[2]), c = new THREE.Color(), R = new Float32Array(P.count);
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); let m = 0.7, m2 = 0; for (const [o, r] of C) { const b = v.dot(o), e = b * b - o.lengthSq() + r * r; if (e > 0) { const t = b + Math.sqrt(e); if (t > m) { m2 = m; m = t; } else if (t > m2) m2 = t; } } const near = Math.max(0, 1 - (m - m2) / 0.07); m += 0.012 * (noise(v.x * 16, v.y * 16, v.z * 16) - 0.5) + 0.02 * near * near; R[i] = m; const w = noise(v.x * 2.6 + seed, v.y * 2.6, v.z * 2.6), f = Math.max(0, Math.min(1, (m - 0.78) / 0.42)); c.copy(D).lerp(A, Math.pow(f, 0.7)).lerp(B, Math.max(0, w - 0.45) * 1.5).multiplyScalar(0.92 + 0.16 * noise(v.x * 9, v.y * 9, v.z * 9 + seed)); co.set([c.r, c.g, c.b], i * 3); P.setXYZ(i, v.x * m, Math.max(-0.42, v.y * m) * flat, v.z * m); }
  g.setAttribute('color', new THREE.BufferAttribute(co, 3)); g.computeVertexNormals(); return g;
};
/** Mô sẹo (callus): khối tế bào chưa phân hoá, xốp, màu kem vàng lục */
export const Callus: React.FC<Base & { seed?: number; green?: boolean }> = ({ p = [0, 0, 0], s = 1, rot, seed = 3, green }) => { const g = useMemo(() => nodular(seed, 150, [0.13, 0.36], 0.78, green ? ['#d9dba0', '#9dbb62', '#8a8a4c'] : ['#ead9a4', '#d2cf86', '#a8905a']), [seed, green]); return <mesh position={p} scale={s} rotation={rot} geometry={g} castShadow receiveShadow><meshPhysicalMaterial vertexColors roughness={0.62} clearcoat={0.25} clearcoatRoughness={0.5} /></mesh>; };

/** Mảnh lá cắt đặt trên thạch: gân nổi, mép cắt sẫm và hơi cuộn */
export const LeafPiece: React.FC<Base & { seed?: number; w?: number; h?: number }> = ({ p = [0, 0, 0], s = 1, rot, seed = 1, w = 0.5, h = 0.4 }) => {
  const g = useMemo(() => { const q = rng(seed * 7 + 2), top = new THREE.PlaneGeometry(2, 2, 40, 34), out: THREE.BufferGeometry[] = [], a0 = q() * 0.3; for (const sd of [1, -1]) { const x = top.clone(), P = x.attributes.position, co = new Float32Array(P.count * 3), c = new THREE.Color(); for (let i = 0; i < P.count; i++) { const u = P.getX(i), v = P.getY(i), e = Math.max(Math.abs(u), Math.abs(v)), wob = 1 + 0.05 * Math.sin(v * 5 + seed) * Math.abs(u) + 0.04 * Math.cos(u * 6 + seed * 2) * Math.abs(v), mid = Math.exp(-((u / 0.035) ** 2)), sv = Math.exp(-((((((v * 3.2 - Math.abs(u) * 1.7 + 20) % 1) - 0.5) / 0.055)) ** 2)) * (1 - mid) * 0.7, fine = noise(u * 22 + seed, v * 22, 3), curl = 0.09 * Math.pow(e, 4) + 0.03 * Math.sin(u * 2.4 + a0 * 9) + 0.02 * Math.sin(v * 3.1); P.setXYZ(i, u * w * wob, curl + (sd > 0 ? 0.018 + 0.012 * mid - 0.006 * sv + 0.004 * fine : 0), v * h * wob); c.set('#3f8a35').lerp(new THREE.Color('#2f6d2a'), fine * 0.7).lerp(new THREE.Color('#a9cf7f'), Math.min(1, mid * 0.75 + sv * 0.45)); if (e > 0.93) c.lerp(new THREE.Color('#6b5a2c'), 0.6); if (sd < 0) c.lerp(new THREE.Color('#9dbb84'), 0.45); co.set([c.r, c.g, c.b], i * 3); } x.setAttribute('color', new THREE.BufferAttribute(co, 3)); if (sd > 0) { const I = x.index!; for (let i = 0; i < I.count; i += 3) { const t = I.getX(i); I.setX(i, I.getX(i + 1)); I.setX(i + 1, t); } } x.computeVertexNormals(); out.push(x); } return mergeGeometries(out)!; }, [seed, w, h]);
  return <mesh position={p} scale={s} rotation={rot} geometry={g} castShadow receiveShadow><meshPhysicalMaterial vertexColors roughness={0.5} clearcoat={0.35} side={THREE.DoubleSide} /></mesh>;
};

/** Lọ nuôi cấy mô có lớp thạch trong, nắp vặn; vật bên trong truyền qua children (gốc tại mặt thạch) */
export const CultureJar: React.FC<Base & { h?: number; r?: number; gel?: number; children?: React.ReactNode; cap?: boolean }> = ({ p = [0, 0, 0], s = 1, rot, h = 2.4, r = 0.78, gel = 0.55, children, cap = true }) => {
  const d = useMemo(() => ({ g: lathe([[0.001, 0.03], [r * 0.85, 0], [r * 0.97, 0.05], [r, 0.18], [r, h * 0.78], [r * 0.95, h * 0.86], [r * 0.82, h * 0.92], [r * 0.8, h], [r * 0.76, h], [r * 0.77, h * 0.92], [r * 0.9, h * 0.85], [r * 0.95, h * 0.77], [r * 0.95, 0.2], [r * 0.9, 0.1], [0.001, 0.08]]), a: lathe([[0.001, 0.09], [r * 0.88, 0.11], [r * 0.94, 0.2], [r * 0.94, gel + 0.02], [r * 0.9, gel], [0.001, gel]]), c: lathe([[0.001, h + 0.13], [r * 0.82, h + 0.13], [r * 0.87, h + 0.1], [r * 0.87, h - 0.13], [r * 0.83, h - 0.13], [r * 0.83, h + 0.06], [0.001, h + 0.06]], 72) }), [h, r, gel]);
  const rib = useMemo(() => { const L: THREE.BufferGeometry[] = []; for (let i = 0; i < 60; i++) { const a = (i / 60) * 6.283, b = new THREE.BoxGeometry(0.02, 0.2, 0.03); b.translate(r * 0.875, h, 0); b.rotateY(a); L.push(b); } return mergeGeometries(L)!; }, [r, h]);
  return <group position={p} scale={s} rotation={rot}><group position={[0, gel, 0]}>{children}</group><mesh geometry={d.a} renderOrder={2} userData={NO}><meshPhysicalMaterial color="#e9e3bd" transparent opacity={0.34} roughness={0.08} clearcoat={1} depthWrite={false} /></mesh><mesh geometry={d.g} material={glass('#bfd3da', 0.07, 0.85, 1.9)} renderOrder={5} userData={NO} />{cap && <><mesh geometry={d.c}><meshPhysicalMaterial color="#dfe6ea" roughness={0.45} clearcoat={0.3} transparent opacity={0.92} /></mesh><mesh geometry={rib}><meshStandardMaterial color="#cdd6db" roughness={0.5} /></mesh></>}</group>;
};
/** Bộ rễ trắng mảnh toả trong thạch */
export const GelRoots: React.FC<{ p?: V3; d?: number; w?: number; n?: number; seed?: number }> = ({ p = [0, 0, 0], d = 0.42, w = 0.5, n = 13, seed = 3 }) => { const g = useMemo(() => { const q = rng(seed), L: THREE.BufferGeometry[] = [], T = (a: THREE.Vector3[], r: number) => L.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(a), 26, r, 7)); for (let i = 0; i < n; i++) { const a = q() * 6.283, l = 0.5 + q() * 0.5, pt = (u: number, j: number) => new THREE.Vector3(Math.cos(a + j) * w * l * u, -d * l * Math.pow(u, 0.7) - 0.01, Math.sin(a + j) * w * l * u), A = [0, 0.3, 0.6, 1].map((u, k) => pt(u, (q() - 0.5) * 0.35 * k)); T(A, 0.012); for (let k = 0; k < 3; k++) { const b = A[1 + (k % 2)].clone().lerp(A[2 + (k % 2)], q()), e = b.clone().add(new THREE.Vector3((q() - 0.5) * 0.24, -q() * 0.1, (q() - 0.5) * 0.24)); T([b, b.clone().lerp(e, 0.5).add(new THREE.Vector3(0, 0.01, 0)), e], 0.0055); } } return mergeGeometries(L)!; }, [d, w, n, seed]); return <mesh position={p} geometry={g} userData={NO}><meshStandardMaterial color="#f3ecd6" roughness={0.6} /></mesh>; };

/** Tế bào cơ tim: phân nhánh, có vân ngang, nhân giữa, nối nhau bằng đĩa nối */
export const HeartMuscleCells: React.FC<Base> = ({ p = [0, 0, 0], s = 1, rot }) => {
  const g = useMemo(() => {
    const L: THREE.BufferGeometry[] = [], D: THREE.BufferGeometry[] = [], N: THREE.BufferGeometry[] = [];
    const cell = (pts: V3[], r: number, sd: number) => { const cv = new THREE.CatmullRomCurve3(pts.map(v => new THREE.Vector3(...v))), len = cv.getLength(), x = new THREE.TubeGeometry(cv, 150, 1, 30), P = x.attributes.position, U = x.attributes.uv, co = new Float32Array(P.count * 3), c = new THREE.Color(), o = new THREE.Vector3(), v = new THREE.Vector3(); for (let i = 0; i < P.count; i++) { const u = U.getX(i), a = U.getY(i) * 6.283; cv.getPointAt(u, o); v.fromBufferAttribute(P, i).sub(o); const z = 0.5 + 0.5 * Math.sin((u * len * 6.283) / 0.062), rr = r * (0.94 + 0.06 * Math.sin(u * 3.14)) * (1 + 0.035 * Math.sin(a * 9 + sd) + 0.012 * z); P.setXYZ(i, o.x + v.x * rr, o.y + v.y * rr, o.z + v.z * rr); c.set('#b23a44').lerp(new THREE.Color('#e9a39d'), Math.pow(z, 1.6) * 0.72).multiplyScalar(0.9 + 0.12 * Math.sin(a * 9 + sd)); co.set([c.r, c.g, c.b], i * 3); } x.setAttribute('color', new THREE.BufferAttribute(co, 3)); x.computeVertexNormals(); L.push(x); for (const u of [0, 1]) { const q = cv.getPointAt(u), t = cv.getTangentAt(u), e = new THREE.CylinderGeometry(r * 1.03, r * 1.03, 0.035, 30, 1), E = e.attributes.position; for (let i = 0; i < E.count; i++) E.setY(i, E.getY(i) + 0.02 * Math.sin(Math.atan2(E.getZ(i), E.getX(i)) * 7)); e.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), t)); e.translate(q.x, q.y, q.z); e.computeVertexNormals(); D.push(e); } };
    cell([[-1.25, 0.42, 0], [-0.6, 0.44, 0.03], [0, 0.36, 0]], 0.23, 1); cell([[0, 0.36, 0], [0.55, 0.42, 0.02], [1.25, 0.5, 0]], 0.23, 2); cell([[-1.25, -0.18, 0.05], [-0.7, -0.14, 0.08], [-0.12, -0.2, 0.05]], 0.24, 3); cell([[-0.12, -0.2, 0.05], [0.45, -0.24, 0.08], [1.25, -0.12, 0.05]], 0.24, 4); cell([[-1.25, -0.74, 0], [-0.4, -0.72, 0.03], [0.32, -0.76, 0]], 0.22, 5); cell([[0.32, -0.76, 0], [0.8, -0.74, 0.02], [1.25, -0.72, 0]], 0.22, 6);
    cell([[-0.75, 0.36, 0.02], [-0.5, 0.12, 0.05], [-0.28, -0.1, 0.05]], 0.13, 7); cell([[0.42, -0.32, 0.05], [0.62, -0.5, 0.04], [0.82, -0.66, 0.02]], 0.13, 8);
    ([[-0.62, 0.46, 0.17], [0.6, 0.44, 0.17], [-0.72, -0.12, 0.23], [0.5, -0.2, 0.23], [-0.45, -0.7, 0.16], [0.82, -0.72, 0.15]] as V3[]).forEach(q => { const e = new THREE.SphereGeometry(1, 22, 16); e.scale(0.13, 0.065, 0.06); e.translate(...q); N.push(e); });
    return { m: mergeGeometries(L)!, d: mergeGeometries(D)!, n: mergeGeometries(N)! };
  }, []);
  return <group position={p} scale={s} rotation={rot}><mesh geometry={g.m} castShadow receiveShadow><meshPhysicalMaterial vertexColors roughness={0.46} clearcoat={0.35} clearcoatRoughness={0.4} /></mesh><mesh geometry={g.d}><meshStandardMaterial color="#7d2430" roughness={0.6} /></mesh><mesh geometry={g.n}><meshPhysicalMaterial color="#5c4690" roughness={0.45} clearcoat={0.4} /></mesh></group>;
};

/** Tế bào nhìn xuyên có nhân tuỳ cỡ. grains: hạt tiết (tế bào tuỵ). big: nhân lớn, ít bào quan (tế bào gốc) */
export const SoftCell: React.FC<Base & { r?: number; c?: string; nuc?: string; nk?: number; org?: number; grains?: string; ng?: number; seed?: number; off?: V3 }> = ({ p = [0, 0, 0], s = 1, r = 0.8, c = '#9cc7d6', nuc = '#6f63b8', nk = 0.42, org = 10, grains, ng = 90, seed = 1, off = [0, 0, 0] }) => {
  const R = useMemo<V3>(() => [r, r * 0.97, r], [r]);
  const gg = useMemo(() => { if (!grains) return null; const q = rng(seed * 11 + 5), L: THREE.BufferGeometry[] = []; for (let i = 0; i < 900 && L.length < ng; i++) { const v = new THREE.Vector3(q() * 2 - 1, q() * 2 - 1, q() * 2 - 1); if (v.length() > 0.88 || v.length() < 0.5 || v.z < -0.55) continue; const d = new THREE.Vector3(v.x - off[0], v.y - off[1], v.z - off[2]).length(); if (d < nk + 0.08) continue; const e = new THREE.IcosahedronGeometry(r * (0.045 + q() * 0.028), 2); e.translate(v.x * r, v.y * r, v.z * r); L.push(e); } return mergeGeometries(L)!; }, [grains, ng, seed, r, nk]);
  return <group position={p} scale={s}><SeeThroughCell scale={R} c={c} /><Organelles r={R} n={org} r0={Math.max(0.66, nk + 0.2)} k={0.05} seed={seed + 3} /><group position={[off[0] * r, off[1] * r, off[2] * r]}><SeeThroughCell scale={[r * nk, r * nk, r * nk]} c={nuc} /></group>{gg && <mesh geometry={gg} userData={NO}><meshPhysicalMaterial color={grains} roughness={0.35} clearcoat={0.5} /></mesh>}</group>;
};
