import React, { useMemo, useRef, useLayoutEffect } from 'react';
import * as THREE from 'three';
import { MolReal, MolKind } from './phan-tu-nho';
import { noise } from './te-bao-kinh';
/** Nòng nọc (thân tròn, đuôi có vây mỏng trong), giọt nước, hạt phân bón, cụm phân tử hormone. */
type V3 = [number, number, number];
interface Base { p?: V3; s?: number; rot?: V3 }
const S01 = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Dài 1 đơn vị, đầu hướng +x */
const along = (u: number, wave: number): { x: number; z: number; ry: number; rz: number; y: number } => {
  const b = u < 0.38 ? Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, Math.pow(u / 0.4, 0.62)))), 0.62) : 0, tail = 0.052 * Math.pow(Math.max(0, 1 - (u - 0.3) / 0.7), 0.85) * S01(0.12, 0.34, u), m = (a: number, c: number) => Math.pow(a ** 4 + c ** 4, 0.25);
  return { x: 0.5 - u, z: wave * Math.pow(Math.max(0, (u - 0.32) / 0.68), 1.4) * Math.sin((u - 0.32) * 7.2), ry: m(0.108 * b, tail) + 0.0015, rz: m(0.128 * b, tail * 0.62) + 0.0015, y: -0.012 * b };
};
const build = (wave: number) => {
  const nu = 150, nv = 56, pos: number[] = [], col: number[] = [], idx: number[] = [], top = new THREE.Color('#4d4a2b'), dark = new THREE.Color('#2b2a1a'), gold = new THREE.Color('#a08a48'), bel = new THREE.Color('#cfc3a0'), C = new THREE.Color();
  for (let i = 0; i <= nu; i++) { const u = i / nu, q = along(u, wave); for (let j = 0; j <= nv; j++) { const a = (j / nv) * Math.PI * 2, cy = Math.cos(a), cz = Math.sin(a), y = q.y + cy * q.ry * (cy < 0 ? 0.92 : 1), z = q.z + cz * q.rz; pos.push(q.x, y, z);
    const n = noise(q.x * 38, y * 60 + 9, z * 60), f = noise(q.x * 90 + 5, y * 130, z * 130), belly = S01(0.15, 0.85, -cy) * (1 - S01(0.3, 0.42, u)); C.copy(top).lerp(dark, 0.75 * S01(0.35, 0.75, n)).lerp(gold, f > 0.72 ? 0.65 : 0); C.lerp(bel, belly * 0.85);
    if (belly > 0.35) { const r = Math.hypot((q.x - 0.31) * 1.1, z), sp = Math.sin(r * 190 + Math.atan2(z, q.x - 0.31)); C.lerp(new THREE.Color('#7c5f46'), 0.28 * S01(0.2, 0.9, sp) * S01(0.095, 0.05, r)); } col.push(C.r, C.g, C.b); } }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const fp: number[] = [], fc: number[] = [], fi: number[] = [], nw = 90, nh = 8; ([1, -1] as const).forEach(e => { const b0 = fp.length / 3; for (let i = 0; i <= nw; i++) { const u = (e > 0 ? 0.27 : 0.36) + (i / nw) * (e > 0 ? 0.73 : 0.64), w = i / nw, q = along(Math.min(1, u), wave), h = (e > 0 ? 0.088 : 0.07) * Math.pow(Math.sin(Math.PI * Math.pow(w * 0.985 + 0.006, 0.72)), 0.75); for (let j = 0; j <= nh; j++) { const k = j / nh, y = q.y + e * (q.ry * 0.55 + (q.ry * 0.45 + h) * k); fp.push(q.x - 0.012 * k, y, q.z + 0.006 * k * Math.sin(u * 60 + e)); const v = Math.abs(Math.sin((u * 1.0 + k * 0.05) * 95 + 2 * noise(u * 20, k * 3, e))), n = noise(u * 70, k * 9 + e * 5, 2); C.set('#b9ab78').lerp(new THREE.Color('#6b6238'), (v > 0.965 ? 0.5 : 0) + (n > 0.68 ? 0.55 : 0)); fc.push(C.r, C.g, C.b); } } for (let i = 0; i < nw; i++) for (let j = 0; j < nh; j++) { const a = b0 + i * (nh + 1) + j, b = a + nh + 1; fi.push(a, b, a + 1, b, b + 1, a + 1); } });
  const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)); f.setAttribute('color', new THREE.Float32BufferAttribute(fc, 3)); f.setIndex(fi); f.computeVertexNormals(); return { g, f };
};
export const Tadpole3: React.FC<Base & { wave?: number }> = ({ p = [0, 0, 0], s = 1, rot, wave = 0.05 }) => {
  const { g, f } = useMemo(() => build(wave), [wave]);
  return <group position={p} scale={s} rotation={rot}><mesh geometry={g} castShadow><meshPhysicalMaterial vertexColors roughness={0.34} clearcoat={0.8} clearcoatRoughness={0.2} side={THREE.DoubleSide} /></mesh><mesh geometry={f} renderOrder={3} userData={{ noCast: true }}><meshPhysicalMaterial vertexColors transparent opacity={0.6} roughness={0.25} clearcoat={0.7} side={THREE.DoubleSide} depthWrite={false} /></mesh>
    {[1, -1].map(e => <group key={e} position={[0.41, 0.045, e * 0.083]}><mesh><sphereGeometry args={[0.0205, 24, 18]} /><meshPhysicalMaterial color="#b8924a" roughness={0.25} clearcoat={1} /></mesh><mesh position={[0.004, 0.003, e * 0.0085]}><sphereGeometry args={[0.0145, 20, 14]} /><meshPhysicalMaterial color="#0c0b0a" roughness={0.08} clearcoat={1} /></mesh></group>)}
    <mesh position={[0.492, -0.022, 0]} rotation={[Math.PI / 2, 0.35, 0]} scale={[0.5, 1, 1]}><torusGeometry args={[0.024, 0.0055, 8, 28]} /><meshPhysicalMaterial color="#8b7a55" roughness={0.4} clearcoat={0.5} /></mesh></group>;
};
/** Giọt nước trong suốt, tròn đáy nhọn đầu */
const dropGeo = (() => { let g: THREE.BufferGeometry | null = null; return () => { if (g) return g; const P: THREE.Vector2[] = []; for (let i = 0; i <= 28; i++) { const a = (i / 28) * Math.PI; P.push(new THREE.Vector2(Math.max(0.0001, Math.sin(a) * Math.pow(Math.sin(a / 2), 1.35)), Math.cos(a) * 1.25)); } P.reverse(); g = new THREE.LatheGeometry(P, 28); g.computeVertexNormals(); return g; }; })();
export const WaterDrops: React.FC<{ at: V3[]; r?: number }> = ({ at, r = 0.07 }) => <>{at.map((p, i) => <mesh key={i} geometry={dropGeo()} position={p} scale={r * (0.85 + ((i * 7) % 5) * 0.08)} userData={{ noCast: true }}><meshPhysicalMaterial color="#8fcdf0" transparent opacity={0.72} roughness={0.04} clearcoat={1} envMapIntensity={1.8} /></mesh>)}</>;
/** Hạt phân bón: viên tròn nhỏ rải trên mặt đất */
export const Granules: React.FC<{ p: V3; w?: number; d?: number; n?: number; c?: string[] }> = ({ p, w = 0.6, d = 0.3, n = 36, c = ['#e9e4da', '#c98f86', '#a9a79f'] }) => { const ref = useRef<THREE.InstancedMesh>(null!); useLayoutEffect(() => { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), C = new THREE.Color(); for (let i = 0; i < n; i++) { const a = noise(i * 1.37, 2.1, 7.7), b = noise(i * 2.11 + 4, 5.3, 1.9), k = 0.8 + noise(i * 3.3, 1, 1) * 0.5; m.compose(new THREE.Vector3((a - 0.5) * 1.6 * w, 0.02 * (i % 3), (b - 0.5) * 1.6 * d), q, new THREE.Vector3(k, k * 0.92, k)); ref.current.setMatrixAt(i, m); ref.current.setColorAt(i, C.set(c[i % c.length])); } ref.current.instanceMatrix.needsUpdate = true; if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true; }, [n, w, d, c]); return <instancedMesh ref={ref} args={[undefined, undefined, n]} position={p} frustumCulled={false} castShadow><icosahedronGeometry args={[0.042, 2]} /><meshPhysicalMaterial roughness={0.75} /></instancedMesh>; };
/** Vài phân tử hormone thật (nguyên tử theo công thức cấu tạo) */
export const Hormones: React.FC<{ at: [MolKind, V3, number?][]; s?: number }> = ({ at, s = 1 }) => <>{at.map(([k, p, z], i) => <MolReal key={i} kind={k} p={p} s={s} rot={[0.3 + i * 0.5, -0.35 + i * 0.9, z ?? i * 0.8]} />)}</>;

/* ------------------------------------------------------------------ */
/* Vỏ cây thật: rãnh nứt dọc bằng nhiễu 3D (không đường nối), rêu ở mặt */
/* hướng lên; nắp cắt có vòng năm khớp mép vỏ.                          */
/* ------------------------------------------------------------------ */
let _ring: THREE.CanvasTexture | null = null;
const ringTex = () => {
  if (_ring) return _ring;
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d')!; const G = x.createRadialGradient(256, 256, 10, 256, 256, 256); G.addColorStop(0, '#8d6238'); G.addColorStop(0.35, '#b98d59'); G.addColorStop(0.86, '#d8b783'); G.addColorStop(0.93, '#a77b4d'); G.addColorStop(1, '#4a3424'); x.fillStyle = G; x.fillRect(0, 0, 512, 512);
  let r = 6, i = 0; while (r < 232) { const d = 4 + 8 * noise(i * 1.7, 3.3, 9.1); r += d; i++; x.strokeStyle = `rgba(104,66,34,${0.35 + 0.4 * noise(i * 2.3, 1, 1)})`; x.lineWidth = 1.2 + 1.6 * noise(i, 7, 2); x.beginPath(); for (let k = 0; k <= 120; k++) { const a = (k / 120) * Math.PI * 2, q = r * (1 + 0.05 * (noise(Math.cos(a) * 2 + 5, Math.sin(a) * 2 + 5, 1) - 0.5)); x.lineTo(256 + Math.cos(a) * q, 256 + Math.sin(a) * q); } x.stroke(); }
  for (let k = 0; k < 900; k++) { const a = noise(k * 1.3, 2, 2) * 12.6, q = 20 + noise(k * 2.7, 5, 5) * 210; x.strokeStyle = 'rgba(90,58,30,.10)'; x.lineWidth = 1; x.beginPath(); x.moveTo(256 + Math.cos(a) * q, 256 + Math.sin(a) * q); x.lineTo(256 + Math.cos(a) * (q + 16), 256 + Math.sin(a) * (q + 16)); x.stroke(); }
  x.strokeStyle = 'rgba(58,36,18,.75)'; for (const [a, l] of [[0.5, 150], [2.4, 110], [4.5, 170]]) { x.lineWidth = 3.2; x.beginPath(); x.moveTo(256, 256); x.lineTo(256 + Math.cos(a) * l * 0.5 + 4, 256 + Math.sin(a) * l * 0.5); x.lineTo(256 + Math.cos(a) * l, 256 + Math.sin(a) * l); x.stroke(); }
  _ring = new THREE.CanvasTexture(c); _ring.colorSpace = THREE.SRGBColorSpace; _ring.anisotropy = 8; return _ring;
};
export const Bark: React.FC<Base & { h?: number; r0?: number; r1?: number; seed?: number; flare?: number; moss?: V3 | null; caps?: 'top' | 'both' | 'none' }> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], h = 1, r0 = 0.4, r1 = 0.4, seed = 1, flare = 0, moss = null, caps = 'top' }) => {
  const { g, top, bot } = useMemo(() => {
    const nr = 150, nh = Math.max(16, Math.round((h / Math.max(r0, r1)) * 18)), g = new THREE.CylinderGeometry(r0, r1, h, nr, nh, true), P = g.attributes.position, col = new Float32Array(P.count * 3), sc = 0.4 / Math.max(r0, r1), C = new THREE.Color(), dk = new THREE.Color('#2c211a'), md = new THREE.Color('#6b5644'), lt = new THREE.Color('#9a8a78'), F: number[] = [];
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(z, x), cx = Math.cos(a), cz = Math.sin(a), Y = y * sc, w = 0.5 * noise(cx * 2 + seed, Y * 2.5, cz * 2), f = Math.abs(2 * noise(cx * 5.5 + seed * 3.1, Y * 1.5 + w * 2, cz * 5.5 + seed) - 1), e = Math.abs(2 * noise(cx * 11 + 4, Y * 4 + seed, cz * 11 + w * 3) - 1), n = noise(cx * 26, Y * 22, cz * 26);
      const ridge = S01(0.02, 0.34, f), sub = S01(0.02, 0.3, e), fl = 1 + flare * Math.pow(Math.max(0, 0.5 - y / h), 2) * (1 + 0.7 * Math.sin(a * 5 + seed)), k = fl * (0.93 + 0.075 * ridge + 0.03 * sub * ridge + 0.014 * n); P.setX(i, x * k); P.setZ(i, z * k); F.push(ridge * (0.55 + 0.45 * sub));
      C.copy(dk).lerp(md, F[i]).lerp(lt, 0.75 * S01(0.55, 0.95, F[i] * 0.7 + n * 0.45)); col.set([C.r, C.g, C.b], i * 3); }
    g.computeVertexNormals(); const N = g.attributes.normal; for (let j = 0; j <= nh; j++) { const A = j * (nr + 1), B = A + nr, m = new THREE.Vector3(N.getX(A) + N.getX(B), N.getY(A) + N.getY(B), N.getZ(A) + N.getZ(B)).normalize(); N.setXYZ(A, m.x, m.y, m.z); N.setXYZ(B, m.x, m.y, m.z); }
    if (moss) { const U = new THREE.Vector3(...moss).normalize(), m1 = new THREE.Color('#4f6a26'), m2 = new THREE.Color('#8ba548'), M = new THREE.Color(); for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getZ(i), P.getX(i)), up = N.getX(i) * U.x + N.getY(i) * U.y + N.getZ(i) * U.z, q = noise(Math.cos(a) * 3 + 9, P.getY(i) * 2.2 + seed, Math.sin(a) * 3), t = S01(0.72, 1.0, up * 0.62 + q * 0.72); if (t <= 0) continue; M.copy(m1).lerp(m2, noise(P.getX(i) * 30, P.getY(i) * 30, P.getZ(i) * 30)); C.fromArray(col, i * 3).lerp(M, t * 0.92); col.set([C.r, C.g, C.b], i * 3); } }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const cap = (row: number, d: 1 | -1) => { const R = Math.max(r0, r1) * 1.02, rr = d > 0 ? r0 : r1, pos = [0, (d * h) / 2, 0], uv = [0.5, 0.5], idx: number[] = []; void R; for (let i = 0; i <= nr; i++) { const q = row * (nr + 1) + i, x = P.getX(q), z = P.getZ(q); pos.push(x, (d * h) / 2, z); uv.push(0.5 + x / (2.06 * rr), 0.5 + z / (2.06 * rr)); if (i < nr) idx.push(0, ...(d > 0 ? [i + 1, i + 2] : [i + 2, i + 1])); } const c = new THREE.BufferGeometry(); c.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); c.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); c.setIndex(idx); c.computeVertexNormals(); return c; };
    return { g, top: cap(0, 1), bot: cap(nh, -1) };
  }, [h, r0, r1, seed, flare, moss?.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  const m = <meshStandardMaterial map={ringTex()} roughness={0.86} side={THREE.DoubleSide} />;
  return <group position={p} scale={s} rotation={rot}><mesh geometry={g} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={0.95} /></mesh>{caps !== 'none' && <mesh geometry={top} receiveShadow>{m}</mesh>}{caps === 'both' && <mesh geometry={bot} receiveShadow>{m}</mesh>}</group>;
};
