import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { noise } from './te-bao-kinh';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rng, tubeG, tint } from './canh-that';

/** Cảnh sinh thái: hồ, mưa, mây, xương rồng, đá, bảng đồ thị, tháp tuổi. */
type V3 = [number, number, number];
interface Base { p?: V3; s?: number; rot?: V3 }
const strip = (g: THREE.BufferGeometry) => { g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };

/** Mặt hồ trong bãi cỏ, có bờ bùn và gợn sóng */
export const Pond: React.FC<Base & { w?: number; d?: number }> = ({ p = [0, 0, 0], w = 3.4, d = 1.9 }) => {
  const { water, bank } = useMemo(() => {
    const r = rng(17), n = 72, wob = Array.from({ length: n }, (_, i) => 1 + 0.07 * Math.sin((i / n) * 6.283 * 3 + 1) + 0.05 * Math.sin((i / n) * 6.283 * 5) + (r() - 0.5) * 0.015);
    const disc = (k0: number, k1: number, y: (k: number) => number, col: (k: number) => string, seg: number) => {
      const pos: number[] = [], c: number[] = [], idx: number[] = [], C = new THREE.Color();
      for (let j = 0; j <= seg; j++) for (let i = 0; i <= n; i++) { const k = k0 + ((k1 - k0) * j) / seg, a = (i / n) * 6.283, q = k * wob[i % n]; pos.push((Math.cos(a) * q * w) / 2, y(k), (Math.sin(a) * q * d) / 2); C.set(col(k)); c.push(C.r, C.g, C.b); if (j && i) { const A = (j - 1) * (n + 1) + i - 1, B = A + 1, D = j * (n + 1) + i - 1; idx.push(A, B, D, B, D + 1, D); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
    };
    const wa = disc(0, 1, () => 0.075, k => (k < 0.55 ? '#1f6f86' : k < 0.85 ? '#3c93a0' : '#7fb9b0'), 16), P = wa.attributes.position;
    for (let i = 0; i < P.count; i++) P.setY(i, 0.075 + 0.006 * Math.sin(P.getX(i) * 9 + P.getZ(i) * 4) + 0.005 * Math.sin(P.getZ(i) * 14 - P.getX(i) * 3));
    wa.computeVertexNormals();
    return { water: wa, bank: disc(0.93, 1.16, k => 0.02 + 0.13 * Math.sin(((k - 0.93) / 0.23) * Math.PI), () => '#7b6446', 5) };
  }, [w, d]);
  return (
    <group position={p}>
      <mesh geometry={bank} receiveShadow><meshStandardMaterial vertexColors roughness={0.95} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={water} receiveShadow><meshPhysicalMaterial vertexColors roughness={0.06} clearcoat={1} clearcoatRoughness={0.04} envMapIntensity={1.6} transparent opacity={0.9} side={THREE.DoubleSide} /></mesh>
    </group>
  );
};

/** Mây: chùm bông mềm, sáng trên tối dưới */
export const CloudSoft: React.FC<Base & { dark?: boolean }> = ({ p = [0, 0, 0], s = 1, dark = false }) => {
  const tex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 288; const x = c.getContext('2d')!, r = rng(dark ? 3 : 8);
    for (let k = 0; k < 90; k++) { const u = r(), a = Math.PI * u, cx = 256 + Math.cos(a) * 170 * (0.3 + 0.7 * r()), cy = 190 - Math.sin(a) * 95 * r(), R = 26 + 46 * r() * Math.sin(a); const g = x.createRadialGradient(cx, cy, 0, cx, cy, R), sh = Math.round((dark ? 150 : 236) - (cy - 90) * (dark ? 0.5 : 0.28)); g.addColorStop(0, `rgba(${sh},${sh + 4},${sh + 9},.5)`); g.addColorStop(0.6, `rgba(${sh},${sh + 4},${sh + 9},.2)`); g.addColorStop(1, `rgba(${sh},${sh},${sh},0)`); x.fillStyle = g; x.fillRect(0, 0, 512, 288); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, [dark]);
  return <group position={p} scale={s}>{[0, 0.12, -0.12].map((z, i) => <mesh key={i} position={[i * 0.18 - 0.18, i * 0.06, z]} renderOrder={4}><planeGeometry args={[2.9, 1.63]} /><meshBasicMaterial map={tex} transparent depthWrite={false} opacity={0.85} toneMapped={false} /></mesh>)}</group>;
};
/** Mưa rơi: vệt nước mảnh */
export const RainFall: React.FC<Base & { w?: number; h?: number; d?: number; n?: number }> = ({ p = [0, 0, 0], w = 2.2, h = 3, d = 1.2, n = 130 }) => {
  const ref = useRef<THREE.InstancedMesh>(null!), seeds = useMemo(() => { const r = rng(6); return Array.from({ length: n }, () => [(r() - 0.5) * w, r(), (r() - 0.5) * d, 0.7 + r() * 0.6]); }, [n, w, d]);
  const m = useMemo(() => new THREE.Matrix4(), []);
  useFrame(({ clock }) => { if (!ref.current) return; const t = clock.getElapsedTime(); seeds.forEach(([x, u, z, v], i) => { m.makeTranslation(x, h / 2 - (((u + t * v * 0.9) % 1) * h), z); ref.current.setMatrixAt(i, m); }); ref.current.instanceMatrix.needsUpdate = true; });
  return <group position={p}><instancedMesh ref={ref} args={[undefined, undefined, n]} frustumCulled={false} castShadow={false}><cylinderGeometry args={[0.006, 0.009, 0.2, 5]} /><meshBasicMaterial color="#6aa7c8" transparent opacity={0.55} depthWrite={false} /></instancedMesh></group>;
};

/** Xương rồng cột có khía dọc, gai mọc thành chùm */
export const CactusReal: React.FC<Base> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0] }) => {
  const { body, spines } = useMemo(() => {
    const gs: THREE.BufferGeometry[] = [], sp: THREE.BufferGeometry[] = [], q = rng(2);
    const col = (pts: V3[], R: number, ribs: number) => {
      const c = new THREE.CatmullRomCurve3(pts.map(a => new THREE.Vector3(...a))), seg = 60, rad = ribs * 8, g = new THREE.TubeGeometry(c, seg, 1, rad), P = g.attributes.position, N = g.attributes.normal;
      for (let i = 0; i <= seg; i++) { const u = i / seg, o = c.getPointAt(u), r0 = R * (u > 0.86 ? Math.sqrt(Math.max(0, 1 - ((u - 0.86) / 0.14) ** 2)) : 0.86 + 0.14 * Math.min(1, u * 5)); for (let j = 0; j <= rad; j++) { const k = i * (rad + 1) + j, a = (j / rad) * Math.PI * 2, r = r0 * (0.84 + 0.16 * Math.abs(Math.cos((a * ribs) / 2))); if (i % 3 === 1 && j % 8 === 0 && u < 0.985 && j < rad) { const n = new THREE.Vector3(N.getX(k), N.getY(k), N.getZ(k)), b = o.clone().addScaledVector(n, r); for (let e = 0; e < 5; e++) { const d = n.clone().add(new THREE.Vector3((q() - 0.5) * 1.5, (q() - 0.5) * 1.5, (q() - 0.5) * 1.5)).normalize(), z = b.clone().addScaledVector(d, 0.1 + q() * 0.05), md = b.clone().lerp(z, 0.5); sp.push(strip(tubeG([b.toArray() as V3, md.toArray() as V3, z.toArray() as V3], 0.0045, 0.0012, 2, 3))); } } P.setXYZ(k, o.x + N.getX(k) * r, o.y + N.getY(k) * r, o.z + N.getZ(k) * r); } }
      g.computeVertexNormals();
      gs.push(strip(tint(g, v => new THREE.Color('#4f7d43').lerp(new THREE.Color('#8fb069'), 0.35 + 0.35 * Math.sin(v.y * 5 + v.x * 11) * Math.cos(v.z * 9)))));
    };
    col([[0, 0, 0], [0.02, 0.9, 0], [0, 1.9, 0], [0.01, 2.6, 0]], 0.34, 12);
    col([[0.22, 0.95, 0], [0.62, 0.98, 0.02], [0.78, 1.28, 0.02], [0.78, 1.95, 0]], 0.21, 9);
    col([[-0.22, 1.25, 0], [-0.55, 1.28, 0.03], [-0.7, 1.52, 0.03], [-0.7, 2.05, 0]], 0.18, 9);
    return { body: mergeGeometries(gs)!, spines: mergeGeometries(sp)! };
  }, []);
  return <group position={p} scale={s} rotation={rot}><mesh geometry={body} castShadow receiveShadow><meshPhysicalMaterial vertexColors roughness={0.6} clearcoat={0.15} /></mesh><mesh geometry={spines}><meshStandardMaterial color="#f1e6c4" roughness={0.6} /></mesh></group>;
};

/** Bãi cát sa mạc có gợn sóng gió */
export const Sand: React.FC<Base & { w?: number; d?: number }> = ({ p = [0, 0, 0], w = 5, d = 3 }) => {
  const g = useMemo(() => {
    const pos: number[] = [], idx: number[] = [], c: number[] = [], C = new THREE.Color(), n = 90, seg = 40;
    for (let j = 0; j <= seg + 1; j++) for (let i = 0; i <= n; i++) { const k = Math.min(1, j / seg), a = (i / n) * 6.283, e = 1 + 0.04 * Math.sin(a * 3 + 1) + 0.03 * Math.sin(a * 5), x = (Math.cos(a) * k * e * w) / 2, z = (Math.sin(a) * k * e * d) / 2, rip = Math.sin(x * 15 + Math.sin(z * 3) * 1.6); pos.push(x, j > seg ? -0.22 : 0.02 * rip * (1 - k ** 6) + 0.05 * Math.sin(x * 1.3) * Math.cos(z * 1.7) - 0.05 * k ** 6, z); C.set('#d9b679').lerp(new THREE.Color('#f0d9a4'), 0.5 + 0.4 * rip); if (j > seg) C.set('#b08d56'); c.push(C.r, C.g, C.b); if (j && i) { const A = (j - 1) * (n + 1) + i - 1, B = A + 1, D = j * (n + 1) + i - 1; idx.push(A, B, D, B, D + 1, D); } }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); o.setIndex(idx); o.computeVertexNormals(); return o;
  }, [w, d]);
  return <mesh geometry={g} position={p} receiveShadow><meshStandardMaterial vertexColors roughness={0.98} side={THREE.DoubleSide} /></mesh>;
};

/** Tảng đá granite: mặt vỡ phẳng, khe nứt, hạt khoáng; moss: phủ rêu, địa y ở mặt trên */
const rocks = new Map<string, THREE.BufferGeometry>();
export const Rock: React.FC<Base & { seed?: number; moss?: boolean }> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], seed = 1, moss = false }) => {
  const g = useMemo(() => {
    const key = `${seed}|${moss}`, hit = rocks.get(key); if (hit) return hit;
    let x: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, 44); x.deleteAttribute('uv'); x.deleteAttribute('normal'); x = mergeVertices(x, 1e-5);
    const P = x.attributes.position, r = rng(seed * 31), o = seed * 13.7, pl = Array.from({ length: 11 }, () => { const v = new THREE.Vector3(r() - 0.5, r() - 0.35, r() - 0.5).normalize(); return { v, d: 0.7 + r() * 0.2 }; }), v = new THREE.Vector3(), cr = new Float32Array(P.count);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).normalize(); let k = 1; pl.forEach(q => { const c = v.dot(q.v); if (c > 0.05) k = Math.min(k, q.d / c); }); const w = noise(v.x * 2 + o, v.y * 2, v.z * 2) * 0.9, n1 = noise(v.x * 3.1 + o, v.y * 3.1 + 5, v.z * 3.1), n2 = noise(v.x * 7.5 + 3, v.y * 7.5 + o, v.z * 7.5), n3 = noise(v.x * 17, v.y * 17 + o, v.z * 17 + 8), n4 = noise(v.x * 34 + o, v.y * 34, v.z * 34), e = Math.abs(noise(v.x * 2.6 + w + o, v.y * 3.4 + w, v.z * 2.6 + 4) - 0.5), crack = Math.exp(-((e / 0.022) ** 2)); cr[i] = crack; k += 0.09 * (n1 - 0.5) + 0.05 * (n2 - 0.5) + 0.026 * (n3 - 0.5) + 0.014 * (n4 - 0.5) - 0.045 * crack; P.setXYZ(i, v.x * k * 1.15, v.y * k * 0.78, v.z * k * 0.95); }
    x.computeVertexNormals(); const N = x.attributes.normal, col = new Float32Array(P.count * 3), C = new THREE.Color(), T = new THREE.Color();
    for (let i = 0; i < P.count; i++) { const a = P.getX(i), b = P.getY(i), c = P.getZ(i), n = noise(a * 2.4 + o, b * 2.4, c * 2.4), f = noise(a * 21 + o, b * 21, c * 21), h = noise(a * 40, b * 40 + o, c * 40); C.set('#77736c').lerp(T.set('#aaa498'), n * 0.8 + (f - 0.5) * 0.4); if (h > 0.72) C.lerp(T.set('#dcd7cc'), 0.55); else if (h < 0.25) C.lerp(T.set('#3f3c39'), 0.5); C.multiplyScalar(1 - 0.55 * cr[i]); if (N.getY(i) < 0) C.multiplyScalar(1 + 0.35 * N.getY(i)); if (moss) { const m = noise(a * 3.2 + 7, b * 3.2, c * 3.2 + o) + N.getY(i) * 0.62 + 0.18 * (f - 0.5); if (m > 0.98) C.lerp(T.set('#56742f').lerp(new THREE.Color('#8aa64d'), f), 0.88); else if (m > 0.82 && f > 0.52) C.lerp(T.set('#c4c394'), 0.7); } col.set([C.r, C.g, C.b], i * 3); }
    x.setAttribute('color', new THREE.BufferAttribute(col, 3)); rocks.set(key, x); return x;
  }, [seed, moss]);
  return <mesh geometry={g} position={p} scale={s} rotation={rot} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={0.92} envMapIntensity={0.7} /></mesh>;
};

/* ---------- Bảng vẽ đồ thị ---------- */
export type Draw = (x: CanvasRenderingContext2D, w: number, h: number) => void;
const FONT = '"Be Vietnam Pro", "Segoe UI", Arial, sans-serif';
export const Board: React.FC<Base & { w?: number; h?: number; k: string; draw: Draw }> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], w = 4, h = 2.8, k, draw }) => {
  const tex = useMemo(() => { const c = document.createElement('canvas'); c.width = Math.round(w * 300); c.height = Math.round(h * 300); const x = c.getContext('2d')!; x.fillStyle = '#fdfdfb'; x.fillRect(0, 0, c.width, c.height); draw(x, c.width, c.height); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [k, w, h]);
  return (
    <group position={p} scale={s} rotation={rot}>
      <mesh castShadow><boxGeometry args={[w + 0.14, h + 0.14, 0.08]} /><meshPhysicalMaterial color="#2f4858" roughness={0.45} clearcoat={0.4} /></mesh>
      <mesh position={[0, 0, 0.043]}><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
    </group>
  );
};
/** Trục toạ độ có mũi tên, tên trục */
export const axes = (x: CanvasRenderingContext2D, L: number, T: number, R: number, B: number, xn: string, yn: string) => {
  x.strokeStyle = '#1e293b'; x.fillStyle = '#1e293b'; x.lineWidth = 6; x.lineJoin = 'round'; x.beginPath(); x.moveTo(L, T); x.lineTo(L, B); x.lineTo(R, B); x.stroke();
  x.beginPath(); x.moveTo(L - 13, T + 4); x.lineTo(L, T - 24); x.lineTo(L + 13, T + 4); x.fill(); x.beginPath(); x.moveTo(R - 4, B - 13); x.lineTo(R + 24, B); x.lineTo(R - 4, B + 13); x.fill();
  x.font = `600 38px ${FONT}`; x.textAlign = 'right'; x.fillText(xn, R + 14, B + 54); x.save(); x.translate(L - 34, T + 6); x.rotate(-Math.PI / 2); x.textAlign = 'right'; x.fillText(yn, 0, 0); x.restore();
};
export const curve = (x: CanvasRenderingContext2D, pts: [number, number][], color: string, width = 11, dash: number[] = []) => { x.save(); x.strokeStyle = color; x.lineWidth = width; x.lineCap = 'round'; x.lineJoin = 'round'; x.setLineDash(dash); x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); x.restore(); };
export const word = (x: CanvasRenderingContext2D, t: string, a: number, b: number, color = '#1e293b', size = 38, weight = 600, al: CanvasTextAlign = 'center') => { x.fillStyle = color; x.font = `${weight} ${size}px ${FONT}`; x.textAlign = al; x.fillText(t, a, b); };

/** Tháp tuổi 3D: mỗi tầng một cặp thanh trái (đực) – phải (cái), rows: độ rộng tương đối từ đáy lên */
export const AgePyramid: React.FC<Base & { rows: number[] }> = ({ p = [0, 0, 0], s = 1, rows }) => {
  const cols = ['#4f9d5b', '#4f9d5b', '#e0a23a', '#e0a23a', '#c4574f'];
  return (
    <group position={p} scale={s}>
      {rows.map((w, i) => ([-1, 1] as const).map(d => (
        <mesh key={`${i}${d}`} position={[d * (w / 2 + 0.03), 0.21 + i * 0.44, 0]} castShadow receiveShadow><boxGeometry args={[w, 0.4, 0.5]} /><meshPhysicalMaterial color={new THREE.Color(cols[Math.min(i, 4)]).multiplyScalar(d < 0 ? 0.86 : 1.06)} roughness={0.5} clearcoat={0.35} /></mesh>
      )))}
      <mesh position={[0, -0.05, 0]} receiveShadow><boxGeometry args={[3.5, 0.09, 0.8]} /><meshStandardMaterial color="#64748b" roughness={0.6} /></mesh>
    </group>
  );
};

/* ---------- Cây cỏ nhỏ, dụng cụ khảo sát ---------- */
/** Cúc dại: vị trí [x, z] trên mặt đất, mỗi điểm đúng một bông để đếm được */
export const Daisies: React.FC<Base & { at: [number, number][]; h?: number; c?: string; r?: number }> = ({ p = [0, 0, 0], at, h = 0.42, c = '#ffffff', r = 0.11 }) => {
  const g = useMemo(() => {
    const st: THREE.BufferGeometry[] = [], pe: THREE.BufferGeometry[] = [], ce: THREE.BufferGeometry[] = [];
    at.forEach(([x, z], i) => {
      const q = rng(i * 7 + 3), H = h * (0.85 + q() * 0.3), dx = (q() - 0.5) * 0.12, top: V3 = [x + dx, H, z + 0.03];
      st.push(strip(tint(tubeG([[x, 0, z], [x + dx * 0.3, H * 0.5, z], top], 0.012, 0.009, 10, 6), () => '#5d8a3a')));
      for (let k = 0; k < 4; k++) { const a = q() * 6.28, L = 0.1 + q() * 0.08; st.push(strip(tint(tubeG([[x, 0.02 + k * 0.03, z], [x + Math.cos(a) * L * 0.6, 0.08 + k * 0.03, z + Math.sin(a) * L * 0.6], [x + Math.cos(a) * L, 0.07 + k * 0.03, z + Math.sin(a) * L]], 0.016, 0.004, 6, 5), () => '#4e7d33'))); }
      const n = 14, m = new THREE.Matrix4(), tilt = new THREE.Matrix4().makeRotationX(0.95).setPosition(...top);
      for (let k = 0; k < n; k++) { const f = new THREE.PlaneGeometry(r * 0.36, r, 3, 5), P = f.attributes.position; for (let j = 0; j < P.count; j++) { const v = P.getY(j) / r + 0.5, wv = Math.sin(Math.PI * Math.min(1, 0.12 + v * 0.82)); P.setXYZ(j, P.getX(j) * wv, (v * 0.92 + 0.22) * r, 0.012 * Math.sin(v * 3) - 0.02 * v * v); } f.rotateZ((k / n) * 6.283 + 0.1 * (k % 2)); f.translate(0, 0, 0.004 * (k % 2)); f.rotateX(-Math.PI / 2); f.applyMatrix4(m.copy(tilt)); f.computeVertexNormals(); pe.push(strip(f)); }
      const d = new THREE.SphereGeometry(r * 0.32, 18, 10, 0, 6.283, 0, Math.PI / 2); d.scale(1, 0.55, 1); d.applyMatrix4(tilt); ce.push(strip(tint(d, v => (Math.sin(v.x * 300) * Math.sin(v.z * 300) > 0 ? '#e9ab1c' : '#c98610'))));
    });
    return { st: mergeGeometries(st)!, pe: mergeGeometries(pe)!, ce: mergeGeometries(ce)! };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(at), h, r]);
  return <group position={p}><mesh geometry={g.st} castShadow><meshStandardMaterial vertexColors roughness={0.7} /></mesh><mesh geometry={g.pe} castShadow><meshPhysicalMaterial color={c} roughness={0.6} sheen={0.4} side={THREE.DoubleSide} /></mesh><mesh geometry={g.ce}><meshStandardMaterial vertexColors roughness={0.9} /></mesh></group>;
};
/** Khung ô mẫu vuông bằng ống nhựa, căng dây chia ô */
export const QuadratFrame: React.FC<Base & { a?: number; grid?: number }> = ({ p = [0, 0, 0], rot = [0, 0, 0], a = 2, grid = 0 }) => {
  const h = a / 2;
  return (
    <group position={p} rotation={rot}>
      {([[0, h, true], [0, -h, true], [h, 0, false], [-h, 0, false]] as [number, number, boolean][]).map(([x, z, ax], i) => <mesh key={i} position={[x, 0.05, z]} rotation={ax ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.035, 0.035, a, 18]} /><meshPhysicalMaterial color="#f4f1e8" roughness={0.35} clearcoat={0.6} /></mesh>)}
      {([[h, h], [h, -h], [-h, h], [-h, -h]] as [number, number][]).map(([x, z], i) => <mesh key={i} position={[x, 0.05, z]} castShadow><boxGeometry args={[0.12, 0.1, 0.12]} /><meshPhysicalMaterial color="#d6452f" roughness={0.4} clearcoat={0.5} /></mesh>)}
      {Array.from({ length: grid }, (_, i) => { const u = -h + ((i + 1) * a) / (grid + 1); return <React.Fragment key={i}><mesh position={[u, 0.07, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.007, 0.007, a, 6]} /><meshStandardMaterial color="#e5dcc3" /></mesh><mesh position={[0, 0.07, u]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.007, 0.007, a, 6]} /><meshStandardMaterial color="#e5dcc3" /></mesh></React.Fragment>; })}
    </group>
  );
};
/** Dây tuyến khảo sát căng giữa hai cọc, có nút mốc */
export const TransectLine: React.FC<{ a: V3; b: V3; n?: number }> = ({ a, b, n = 5 }) => {
  const g = useMemo(() => tubeG([[a[0], a[1] + 0.5, a[2]], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.42, (a[2] + b[2]) / 2], [b[0], b[1] + 0.5, b[2]]], 0.014, 0.014, 40, 8), [a, b]);
  return <group><mesh geometry={g} castShadow><meshStandardMaterial color="#e8672c" roughness={0.6} /></mesh>{[a, b].map((q, i) => <mesh key={i} position={[q[0], q[1] + 0.3, q[2]]} castShadow><cylinderGeometry args={[0.035, 0.02, 0.75, 12]} /><meshStandardMaterial color="#a5793f" roughness={0.8} /></mesh>)}{Array.from({ length: n }, (_, i) => { const u = (i + 1) / (n + 1); return <mesh key={i} position={[a[0] + (b[0] - a[0]) * u, a[1] + 0.5 - 0.32 * u * (1 - u), a[2] + (b[2] - a[2]) * u]}><boxGeometry args={[0.05, 0.12, 0.02]} /><meshStandardMaterial color="#ffffff" /></mesh>; })}</group>;
};
/** Ruộng lúa: bờ đất, mặt nước, khóm lúa thẳng hàng có bông */
export const RiceField: React.FC<Base & { w?: number; d?: number; nx?: number; nz?: number }> = ({ p = [0, 0, 0], w = 4.6, d = 3, nx = 9, nz = 5 }) => {
  const clump = useMemo(() => {
    const q = rng(14), gs: THREE.BufferGeometry[] = [];
    for (let k = 0; k < 16; k++) { const a = q() * 6.28, L = 0.75 + q() * 0.35, o = 0.05 * q(), l = 0.16 + q() * 0.22, f = new THREE.PlaneGeometry(0.035, 1, 1, 7), P = f.attributes.position; for (let i = 0; i < P.count; i++) { const v = P.getY(i) + 0.5; P.setXYZ(i, P.getX(i) * (1 - v * 0.85), v * L * (1 - 0.22 * v * v), l * v * v + o); } f.rotateY(a); f.computeVertexNormals(); gs.push(strip(tint(f, v => new THREE.Color('#4a7a28').lerp(new THREE.Color('#a9b846'), Math.min(1, v.y / 0.9))))); }
    for (let k = 0; k < 5; k++) { const a = q() * 6.28, c = Math.cos(a), s = Math.sin(a), pts: V3[] = [[0, 0.2, 0], [c * 0.07, 0.8, s * 0.07], [c * 0.2, 0.98, s * 0.2], [c * 0.34, 0.88, s * 0.34]]; gs.push(strip(tint(tubeG(pts, 0.008, 0.005, 16, 5), () => '#a9a94a'))); const cv = new THREE.CatmullRomCurve3(pts.map(e => new THREE.Vector3(...e))); for (let i = 0; i < 26; i++) { const o = cv.getPointAt(0.66 + (0.34 * i) / 26), g = new THREE.SphereGeometry(1, 6, 5); g.scale(0.011, 0.024, 0.011); g.rotateZ((q() - 0.5) * 1.4); g.translate(o.x + (q() - 0.5) * 0.045, o.y + (q() - 0.5) * 0.03, o.z + (q() - 0.5) * 0.045); gs.push(strip(tint(g, () => (q() > 0.5 ? '#dcb64a' : '#c79a34')))); } }
    return mergeGeometries(gs)!;
  }, []);
  const ref = useRef<THREE.InstancedMesh>(null!), N = nx * nz;
  useLayoutEffect(() => { const q = rng(3), m = new THREE.Matrix4(), e = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0); for (let i = 0; i < N; i++) { const x = (((i % nx) + 0.5) / nx - 0.5) * (w - 0.5), z = ((Math.floor(i / nx) + 0.5) / nz - 0.5) * (d - 0.5), k = 0.85 + q() * 0.25; e.setFromAxisAngle(Y, q() * 6.28); m.compose(new THREE.Vector3(x + (q() - 0.5) * 0.05, 0.02, z + (q() - 0.5) * 0.05), e, new THREE.Vector3(k, k, k)); ref.current.setMatrixAt(i, m); } ref.current.instanceMatrix.needsUpdate = true; }, [N, nx, nz, w, d]);
  return (
    <group position={p}>
      <mesh position={[0, -0.12, 0]} receiveShadow><boxGeometry args={[w, 0.2, d]} /><meshStandardMaterial color="#6d5236" roughness={0.95} /></mesh>
      {([[0, d / 2, w + 0.24, 0.24], [0, -d / 2, w + 0.24, 0.24], [w / 2, 0, 0.24, d], [-w / 2, 0, 0.24, d]] as [number, number, number, number][]).map(([x, z, a, b], i) => <mesh key={i} position={[x, -0.05, z]} castShadow receiveShadow><boxGeometry args={[a, 0.34, b]} /><meshStandardMaterial color="#80633f" roughness={0.98} /></mesh>)}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[w - 0.2, d - 0.2]} /><meshPhysicalMaterial color="#6f8f86" roughness={0.08} clearcoat={1} envMapIntensity={1.4} transparent opacity={0.88} /></mesh>
      <instancedMesh ref={ref} args={[clump, undefined, N]} castShadow frustumCulled={false}><meshStandardMaterial vertexColors roughness={0.75} side={THREE.DoubleSide} /></instancedMesh>
    </group>
  );
};
/** Khúc gỗ mục trên nền rừng, mặt cắt có vòng năm */
export const RottenLog: React.FC<Base & { len?: number }> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], len = 2.4 }) => {
  const { bark, cut } = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.36, 0.4, len, 60, 40, true), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getZ(i), P.getX(i)), y = P.getY(i), k = 1 + 0.05 * Math.sin(a * 9 + Math.sin(y * 4) * 1.5) + 0.03 * Math.sin(a * 23 + y * 7) + 0.05 * Math.sin(y * 2.2 + a * 2); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } g.computeVertexNormals();
    let i = 0; const N = g.attributes.normal; tint(g, v => { const n = N.getZ(i); i++; const a = Math.atan2(v.z, v.x), k = 0.5 + 0.5 * Math.sin(a * 23 + v.y * 7), b = new THREE.Color('#3f2d1f').lerp(new THREE.Color('#7f6246'), k); if (n > 0.35 && Math.sin(v.y * 5 + 1) * Math.sin(a * 4) + n > 1) b.lerp(new THREE.Color('#6d8a36'), 0.8); return b; });
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d')!; x.fillStyle = '#b08a5a'; x.fillRect(0, 0, 256, 256); for (let r = 124; r > 3; r -= 6) { x.strokeStyle = r % 4 ? '#8a6438' : '#6b4a28'; x.lineWidth = 2; x.beginPath(); for (let a = 0; a <= 6.3; a += 0.1) { const q = r * (1 + 0.03 * Math.sin(a * 3) + 0.02 * Math.sin(a * 7)); x.lineTo(128 + Math.cos(a) * q, 128 + Math.sin(a) * q); } x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { bark: g, cut: t };
  }, [len]);
  return <group position={p} scale={s} rotation={rot}><group rotation={[0, 0, Math.PI / 2]}><mesh geometry={bark} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={0.97} /></mesh>{[1, -1].map(d => <mesh key={d} position={[0, (d * len) / 2, 0]} rotation={[d > 0 ? -Math.PI / 2 : Math.PI / 2, 0, 0]}><circleGeometry args={[d > 0 ? 0.37 : 0.41, 40]} /><meshStandardMaterial map={cut} roughness={0.9} /></mesh>)}</group></group>;
};
/** Mũi tên cong dày, có đầu nhọn */
export const CurveArrow: React.FC<{ pts: V3[]; c?: string; r?: number }> = ({ pts, c = '#2f7d4f', r = 0.045 }) => {
  const { g, tip, q } = useMemo(() => { const cv = new THREE.CatmullRomCurve3(pts.map(a => new THREE.Vector3(...a))), e = cv.getPointAt(1), d = cv.getTangentAt(1), pp = Array.from({ length: 20 }, (_, i) => cv.getPointAt((i / 19) * 0.95).toArray() as V3); return { g: tubeG(pp, r, r, 50, 12), tip: e, q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d) }; /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [JSON.stringify(pts), r]);
  return <group><mesh geometry={g}><meshPhysicalMaterial color={c} roughness={0.4} clearcoat={0.4} emissive={c} emissiveIntensity={0.15} /></mesh><mesh position={tip} quaternion={q}><coneGeometry args={[r * 3, r * 7, 24]} /><meshPhysicalMaterial color={c} roughness={0.4} clearcoat={0.4} emissive={c} emissiveIntensity={0.15} /></mesh></group>;
};
/** Phong lan bám vỏ cây: rễ khí sinh, lá dày, chùm hoa */
export const Orchid: React.FC<Base> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0] }) => {
  const g = useMemo(() => {
    const q = rng(44), leaf: THREE.BufferGeometry[] = [], root: THREE.BufferGeometry[] = [], fl: THREE.BufferGeometry[] = [];
    for (let k = 0; k < 6; k++) { const d = k % 2 ? 1 : -1, f = new THREE.PlaneGeometry(0.17, 1, 6, 14), P = f.attributes.position; for (let i = 0; i < P.count; i++) { const v = P.getY(i) + 0.5, x = P.getX(i) * Math.sin(Math.PI * Math.min(1, 0.1 + v * 0.86)); P.setXYZ(i, d * v * 0.6, 0.42 * v - 0.62 * v * v + k * 0.04, 0.05 + x + 0.1 * v); } f.computeVertexNormals(); leaf.push(strip(tint(f, v => new THREE.Color('#3f7a3a').lerp(new THREE.Color('#6ea04c'), Math.abs(v.x))))); }
    for (let k = 0; k < 9; k++) { const a = -0.3 - q() * 2.5, L = 0.4 + q() * 0.5; root.push(strip(tint(tubeG([[0, 0, 0.02], [Math.cos(a) * L * 0.4, Math.sin(a) * L * 0.5, 0.05], [Math.cos(a) * L * 0.6 + 0.06, Math.sin(a) * L, 0.0]], 0.018, 0.01, 14, 6), () => '#c9cdb2'))); }
    const st: V3[] = [[0, 0.1, 0.05], [0.12, 0.42, 0.18], [0.36, 0.62, 0.28], [0.68, 0.52, 0.34]], cv = new THREE.CatmullRomCurve3(st.map(a => new THREE.Vector3(...a))); leaf.push(strip(tint(tubeG(st, 0.014, 0.008, 24, 6), () => '#5b7a35')));
    for (let k = 0; k < 6; k++) { const o = cv.getPointAt(0.42 + k * 0.11); for (let j = 0; j < 5; j++) { const f = new THREE.PlaneGeometry(0.11, 0.14, 4, 6), P = f.attributes.position; for (let i = 0; i < P.count; i++) { const v = P.getY(i) / 0.14 + 0.5; P.setXYZ(i, P.getX(i) * Math.sin(Math.PI * Math.min(1, 0.15 + v * 0.8)) * (j === 0 || j > 2 ? 0.8 : 1.25), v * 0.125, 0.02 * Math.sin(v * 3)); } f.rotateZ((j / 5) * 6.283); f.translate(o.x, o.y - 0.03, o.z + 0.06); f.computeVertexNormals(); const O = o.clone(); fl.push(strip(tint(f, v => new THREE.Color('#f7d6e8').lerp(new THREE.Color('#c2489a'), Math.max(0, 1 - Math.hypot(v.x - O.x, v.y - O.y + 0.03) * 11))))); } const l = new THREE.SphereGeometry(0.028, 14, 10); l.scale(1, 1.3, 1); l.translate(o.x, o.y - 0.045, o.z + 0.085); fl.push(strip(tint(l, () => '#a01f63'))); }
    return { leaf: mergeGeometries(leaf)!, root: mergeGeometries(root)!, fl: mergeGeometries(fl)! };
  }, []);
  return <group position={p} scale={s} rotation={rot}><mesh geometry={g.leaf} castShadow><meshPhysicalMaterial vertexColors roughness={0.45} clearcoat={0.4} side={THREE.DoubleSide} /></mesh><mesh geometry={g.root}><meshStandardMaterial vertexColors roughness={0.8} /></mesh><mesh geometry={g.fl}><meshPhysicalMaterial vertexColors roughness={0.5} sheen={0.5} side={THREE.DoubleSide} /></mesh></group>;
};
/** Đám trai bám đá */
export const Mussels: React.FC<Base & { n?: number; r?: number }> = ({ p = [0, 0, 0], s = 1, n = 40, r = 1 }) => {
  const g = useMemo(() => { const x = new THREE.SphereGeometry(1, 26, 18), P = x.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i); P.setXYZ(i, u * 0.16, P.getY(i) * 0.05 * (1 - 0.35 * u), P.getZ(i) * 0.085 * (0.72 + 0.34 * u)); } x.computeVertexNormals(); return tint(x, v => new THREE.Color('#1c2436').lerp(new THREE.Color('#5b6d8f'), 0.5 + 0.5 * Math.sin((v.x + 0.16) * 120))); }, []);
  const ref = useRef<THREE.InstancedMesh>(null!);
  useLayoutEffect(() => { const q = rng(18), m = new THREE.Matrix4(), e = new THREE.Euler(), u = new THREE.Quaternion(); for (let i = 0; i < n; i++) { const a = q() * 6.28, k = Math.sqrt(q()) * r, sc = 0.8 + q() * 0.6; e.set((q() - 0.5) * 0.9, q() * 6.28, (q() - 0.3) * 0.9); u.setFromEuler(e); m.compose(new THREE.Vector3(Math.cos(a) * k, 0.05 + q() * 0.05, Math.sin(a) * k * 0.6), u, new THREE.Vector3(sc, sc, sc)); ref.current.setMatrixAt(i, m); } ref.current.instanceMatrix.needsUpdate = true; }, [n, r]);
  return <group position={p} scale={s}><instancedMesh ref={ref} args={[g, undefined, n]} castShadow receiveShadow frustumCulled={false}><meshPhysicalMaterial vertexColors roughness={0.32} clearcoat={0.7} /></instancedMesh></group>;
};
