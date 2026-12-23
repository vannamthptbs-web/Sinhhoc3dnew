import { Bark } from './bo-sung';
import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { useFrame } from '@react-three/fiber';
import { rng, tubeG, tint, woodTex } from './canh-that';

/** Cây trồng thí nghiệm, nông sản, vật dụng bảo tồn và năng lượng sạch. */
type V3 = [number, number, number];
interface Base { p?: V3; s?: number; rot?: V3 }
const strip = (g: THREE.BufferGeometry) => { g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
const lathe = (a: [number, number][], n = 64, k = 60) => { const g = new THREE.LatheGeometry(new THREE.SplineCurve(a.map(q => new THREE.Vector2(...q))).getPoints(k), n); g.computeVertexNormals(); return g; };

/** Chậu đất nung có đất */
export const ClayPot: React.FC<Base> = ({ p = [0, 0, 0], s = 1 }) => {
  const g = useMemo(() => ({ pot: lathe([[0.001, 0], [0.34, 0.0], [0.36, 0.05], [0.47, 0.55], [0.5, 0.58], [0.56, 0.59], [0.57, 0.74], [0.52, 0.75], [0.48, 0.66], [0.46, 0.62]]), soil: (() => { const x = new THREE.CircleGeometry(0.48, 60, 0, 6.283), P = x.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, 0.02 * Math.sin(P.getX(i) * 23) * Math.sin(P.getY(i) * 19)); x.rotateX(-Math.PI / 2); x.computeVertexNormals(); return tint(x, v => new THREE.Color('#3a291a').lerp(new THREE.Color('#6a4d33'), 0.5 + 0.5 * Math.sin(v.x * 71) * Math.sin(v.z * 67))); })() }), []);
  return <group position={p} scale={s}><mesh geometry={g.pot} castShadow receiveShadow><meshPhysicalMaterial color="#b8653f" roughness={0.85} clearcoat={0.06} side={THREE.DoubleSide} /></mesh><mesh geometry={g.soil} position={[0, 0.63, 0]} receiveShadow><meshStandardMaterial vertexColors roughness={1} /></mesh></group>;
};
/** Phiến lá hình tim có gân nổi, trả về hình học đã tô màu */
const leafG = (len: number, wid: number, droop: number, c1: string, c2: string) => {
  const nu = 14, nv = 8, pos: number[] = [], idx: number[] = [], col: number[] = [], A = new THREE.Color(c1), B = new THREE.Color(c2), C = new THREE.Color();
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = (j / nv) * 2 - 1, w = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.72)), 0.85) * wid * 0.5 * (1 - 0.25 * u), vein = Math.abs(Math.sin((u * 7 - Math.abs(v) * 2.2) * Math.PI)); pos.push(v * w, -droop * u * u * len + 0.16 * w * Math.abs(v) * 2 * 0.5 + 0.012 * vein * len * 0.3, u * len); C.copy(A).lerp(B, 0.25 + 0.55 * (1 - Math.pow(vein, 0.25)) + (Math.abs(v) < 0.06 ? 0.4 : 0)); col.push(C.r, C.g, C.b); if (i && j) { const a = (i - 1) * (nv + 1) + j - 1, b = a + 1, c = i * (nv + 1) + j - 1; idx.push(a, c, b, b, c, c + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
export type PlantState = 'good' | 'dark' | 'dry' | 'poor';
/** Cây đậu trồng chậu: good đủ sáng; dark vươn cao, lá nhỏ nhạt; dry héo rũ; poor thiếu phân, thấp, vàng */
export const BeanPot: React.FC<Base & { state?: PlantState; h?: number; seed?: number; pot?: boolean }> = ({ p = [0, 0, 0], s = 1, state = 'good', h, seed = 1, pot = true }) => {
  const K = { good: { h: 1.75, n: 9, l: 0.62, w: 0.5, d: 0.28, a: '#2f6e2c', b: '#7fb04e', r: 0.05, up: 0.35 }, dark: { h: 2.75, n: 7, l: 0.36, w: 0.24, d: 0.35, a: '#a7b765', b: '#dfe3a4', r: 0.026, up: 0.3 }, dry: { h: 1.0, n: 6, l: 0.46, w: 0.26, d: 1.15, a: '#8a8a45', b: '#c2b26a', r: 0.036, up: -0.45 }, poor: { h: 1.05, n: 6, l: 0.38, w: 0.28, d: 0.4, a: '#a3a63f', b: '#ded77e', r: 0.034, up: 0.25 } }[state];
  const H = h ?? K.h;
  const g = useMemo(() => {
    const q = rng(seed * 17 + 3), gs: THREE.BufferGeometry[] = [], lean = state === 'dark' ? 0.45 : 0.06;
    const pts: V3[] = Array.from({ length: 6 }, (_, i) => { const u = i / 5; return [lean * u * u + 0.03 * Math.sin(i * 2 + seed), H * u, 0.03 * Math.cos(i * 1.7 + seed)]; }), cv = new THREE.CatmullRomCurve3(pts.map(a => new THREE.Vector3(...a)));
    gs.push(strip(tint(tubeG(pts, K.r, K.r * 0.5, 40, 10), () => new THREE.Color(K.a).lerp(new THREE.Color(K.b), 0.45))));
    const m = new THREE.Matrix4(), qu = new THREE.Quaternion();
    for (let i = 0; i < K.n; i++) {
      const u = 0.24 + (0.74 * i) / (K.n - 1), o = cv.getPointAt(Math.min(0.995, u)), a = i * 2.4 + seed, sc = (1 - 0.45 * Math.abs(u - 0.55)) * (0.85 + q() * 0.3), L = K.l * 0.62 * sc, e: V3 = [o.x + Math.sin(a) * L, o.y + L * K.up, o.z + Math.cos(a) * L];
      gs.push(strip(tint(tubeG([[o.x, o.y, o.z], [(o.x + e[0]) / 2, (o.y + e[1]) / 2 + 0.05, (o.z + e[2]) / 2], e], K.r * 0.42, K.r * 0.26, 10, 6), () => K.b)));
      [0, 1, -1].forEach(k => { const f = leafG(K.l * sc * (k ? 0.82 : 1), K.w * sc * (k ? 0.85 : 1), K.d, K.a, K.b); qu.setFromEuler(new THREE.Euler(state === 'dry' ? 0.75 : 0.12 + q() * 0.25, a + k * 1.15, 0, 'YXZ')); m.compose(new THREE.Vector3(...e), qu, new THREE.Vector3(1, 1, 1)); f.applyMatrix4(m); gs.push(strip(f)); });
    }
    return mergeGeometries(gs)!;
  }, [state, H, seed]);
  return <group position={p} scale={s}>{pot && <ClayPot />}<mesh geometry={g} position={[0, pot ? 0.62 : 0, 0]} castShadow receiveShadow><meshPhysicalMaterial vertexColors roughness={0.55} clearcoat={0.2} side={THREE.DoubleSide} /></mesh></group>;
};
/** Bắp ngô: hạt xếp hàng quanh lõi, lá bi bung ra */
export const CornEar: React.FC<Base & { len?: number; rows?: number }> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], len = 1.2, rows = 16 }) => {
  const ref = useRef<THREE.InstancedMesh>(null!), n = Math.round(len * 26), N = n * rows;
  const { kern, husk } = useMemo(() => { const k = new THREE.SphereGeometry(1, 12, 9), P = k.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), q = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 0.62); P.setXYZ(i, q(x) * 0.036, q(y) * 0.021, z * 0.042); } k.computeVertexNormals(); const hs: THREE.BufferGeometry[] = []; for (let i = 0; i < 6; i++) { const f = leafG(len * 0.95, 0.42, 0.35, '#7fa04c', '#cfd99a'); f.rotateX(-1.15 + 0.12 * (i % 2)); f.rotateY((i / 6) * 6.283 + 0.4); f.translate(0, -len / 2 - 0.02, 0); hs.push(strip(f)); } return { kern: k, husk: mergeGeometries(hs)! }; }, [len]);
  useLayoutEffect(() => { const q = rng(12), m = new THREE.Matrix4(), u = new THREE.Quaternion(), c = new THREE.Color(), Y = new THREE.Vector3(0, 1, 0); let i = 0; for (let a = 0; a < rows; a++) for (let b = 0; b < n; b++, i++) { const v = b / (n - 1), R = 0.2 * Math.pow(Math.sin(Math.PI * (0.16 + 0.8 * v)), 0.45) * (1 - 0.3 * v * v), t = ((a + (b % 2 ? 0 : 0)) / rows) * 6.283; u.setFromAxisAngle(Y, t); const k = (R / 0.2) * (0.95 + q() * 0.1); m.compose(new THREE.Vector3(Math.sin(t) * R, (v - 0.5) * len, Math.cos(t) * R), u, new THREE.Vector3(k * (16 / rows) * 1.04, 1.02, k)); ref.current.setMatrixAt(i, m); ref.current.setColorAt(i, c.set(['#f2b92e', '#eeb022', '#f7c94a', '#e8a51a'][Math.floor(q() * 4)])); } ref.current.instanceMatrix.needsUpdate = true; if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true; }, [n, rows, len]);
  return <group position={p} scale={s} rotation={rot}><mesh castShadow><cylinderGeometry args={[0.1, 0.18, len * 0.97, 24]} /><meshStandardMaterial color="#d9a12b" /></mesh><instancedMesh ref={ref} args={[kern, undefined, N]} castShadow frustumCulled={false}><meshPhysicalMaterial roughness={0.28} clearcoat={0.6} /></instancedMesh><mesh geometry={husk} castShadow><meshStandardMaterial vertexColors roughness={0.75} side={THREE.DoubleSide} /></mesh></group>;
};
/** Cây ngô: thân có đốt, lá dài rủ, cờ, bắp */
export const CornPlant: React.FC<Base & { h?: number; ear?: number; seed?: number; vigor?: number }> = ({ p = [0, 0, 0], s = 1, h = 3, ear = 0.6, seed = 1, vigor = 1 }) => {
  const g = useMemo(() => {
    const q = rng(seed * 9 + 1), gs: THREE.BufferGeometry[] = [], n = 9;
    gs.push(strip(tint(tubeG([[0, 0, 0], [0.02, h * 0.4, 0], [0, h * 0.85, 0.01], [0.01, h, 0]], 0.065 * vigor, 0.022, 50, 14), v => (Math.abs(((v.y / h) * 10) % 1) < 0.07 ? '#8a9a4a' : '#5f8a37'))));
    for (let i = 0; i < n; i++) { const y = h * (0.1 + 0.08 * i), a = (i % 2) * Math.PI + (q() - 0.5) * 0.7, L = h * 0.42 * (1 - 0.55 * Math.abs(i / n - 0.45)) * vigor, nu = 24, pos: number[] = [], col: number[] = [], idx: number[] = [], C = new THREE.Color(); for (let k = 0; k <= nu; k++) for (let j = 0; j <= 4; j++) { const u = k / nu, v = j / 2 - 1, w = 0.085 * vigor * Math.pow(Math.sin(Math.PI * (0.12 + 0.88 * u)), 0.6) * (1 - 0.35 * u), x = L * (u * 0.92), yy = L * (0.95 * u - 1.35 * u * u) + 0.03 * Math.abs(v) + 0.012 * Math.sin(u * 30 + v * 2) * Math.abs(v); pos.push(x, yy, v * w); C.set(Math.abs(v) < 0.1 ? '#b7cc7e' : '#4b7f2c').lerp(new THREE.Color('#87ab49'), 0.35 * u); col.push(C.r, C.g, C.b); if (k && j) { const A = (k - 1) * 5 + j - 1, B = A + 1, D = k * 5 + j - 1; idx.push(A, B, D, B, D + 1, D); } } const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); f.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); f.setIndex(idx); f.computeVertexNormals(); f.rotateX((i % 2 ? -1 : 1) * (0.62 + 0.4 * q())); f.computeVertexNormals(); f.rotateY(a); f.translate(0, y, 0); gs.push(strip(f)); }
    for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 0.04 + 0.012 * i; gs.push(strip(tint(tubeG([[0, h * 0.97, 0], [Math.cos(a) * r, h + 0.12, Math.sin(a) * r], [Math.cos(a) * r * 2.6, h + 0.26, Math.sin(a) * r * 2.6]], 0.012, 0.007, 10, 6), () => '#c9a95a'))); }
    return mergeGeometries(gs)!;
  }, [h, seed, vigor]);
  return <group position={p} scale={s}><mesh geometry={g} castShadow receiveShadow><meshPhysicalMaterial vertexColors roughness={0.6} clearcoat={0.15} side={THREE.DoubleSide} /></mesh>{ear > 0 && <CornEar p={[0.16, h * 0.46, 0.09]} len={ear} s={0.75} rot={[0.12, 0, -0.38]} />}</group>;
};
/** Nửa quả dưa hấu bổ đôi: có hạt hoặc không hạt */
export const WatermelonHalf: React.FC<Base & { seeds?: boolean }> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], seeds = true }) => {
  const { rind, face } = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 96, 48, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); tint(g, v => { const a = Math.atan2(v.z, v.x), t = Math.sin(a * 9 + 0.55 * Math.sin(v.y * 14 + a * 3)), k = Math.max(0, Math.min(1, (t + 0.25) * 2.2)); return new THREE.Color('#1f4d22').lerp(new THREE.Color('#8fb45c'), k); });
    const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d')!, r = rng(6), G = x.createRadialGradient(512, 512, 0, 512, 512, 508); G.addColorStop(0, '#f0545a'); G.addColorStop(0.62, '#e4363f'); G.addColorStop(0.82, '#ea6468'); G.addColorStop(0.885, '#f6d9c9'); G.addColorStop(0.925, '#eef3cf'); G.addColorStop(0.965, '#a9c676'); G.addColorStop(1, '#2c5b2a'); x.fillStyle = G; x.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 2600; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 420; x.fillStyle = r() > 0.5 ? 'rgba(255,150,150,.16)' : 'rgba(150,10,25,.12)'; x.beginPath(); x.ellipse(512 + Math.cos(a) * d, 512 + Math.sin(a) * d, 5 + r() * 9, 2 + r() * 3, a, 0, 7); x.fill(); }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; x.strokeStyle = 'rgba(255,205,200,.35)'; x.lineWidth = 9; x.beginPath(); x.moveTo(512, 512); x.quadraticCurveTo(512 + Math.cos(a + 0.3) * 200, 512 + Math.sin(a + 0.3) * 200, 512 + Math.cos(a) * 380, 512 + Math.sin(a) * 380); x.stroke(); }
    for (let i = 0; i < 66; i++) { const a = r() * 6.28, d = 190 + r() * 175, X = 512 + Math.cos(a) * d, Y = 512 + Math.sin(a) * d; x.save(); x.translate(X, Y); x.rotate(a); if (seeds) { x.fillStyle = '#1c120d'; x.beginPath(); x.ellipse(0, 0, 21, 11, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.ellipse(-5, -4, 7, 2.5, 0, 0, 7); x.fill(); } else if (i < 20) { x.fillStyle = 'rgba(255,238,220,.65)'; x.beginPath(); x.ellipse(0, 0, 10, 4.5, 0, 0, 7); x.fill(); } x.restore(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { rind: g, face: t };
  }, [seeds]);
  return <group position={p} scale={s} rotation={rot}><mesh geometry={rind} castShadow receiveShadow><meshPhysicalMaterial vertexColors roughness={0.4} clearcoat={0.5} /></mesh><mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1, 96]} /><meshPhysicalMaterial map={face} roughness={0.55} clearcoat={0.12} clearcoatRoughness={0.3} envMapIntensity={0.35} /></mesh></group>;
};
/** Gốc cây bị cưa, thấy vòng năm */
export const Stump: React.FC<Base> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0] }) => (
  <group position={p} scale={s} rotation={rot}><Bark p={[0, 0.35, 0]} h={0.7} r0={0.45} r1={0.5} seed={2} flare={1.1} /></group>
);
/** Pin mặt trời trên khung nghiêng */
export const SolarPanel: React.FC<Base> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0] }) => {
  const tex = useMemo(() => { const c = document.createElement('canvas'); c.width = 768; c.height = 512; const x = c.getContext('2d')!; x.fillStyle = '#c9d0d6'; x.fillRect(0, 0, 768, 512); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const X = 10 + i * 126, Y = 10 + j * 124, g = x.createLinearGradient(X, Y, X + 118, Y + 116); g.addColorStop(0, '#16305c'); g.addColorStop(0.5, '#1f4580'); g.addColorStop(1, '#132a52'); x.fillStyle = g; x.beginPath(); x.roundRect(X, Y, 118, 116, 14); x.fill(); x.strokeStyle = 'rgba(200,215,230,.55)'; x.lineWidth = 2; for (let k = 1; k < 4; k++) { x.beginPath(); x.moveTo(X + (k * 118) / 4, Y); x.lineTo(X + (k * 118) / 4, Y + 116); x.stroke(); } } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }, []);
  const al = <meshStandardMaterial color="#aab3bb" metalness={0.6} roughness={0.35} />;
  return <group position={p} scale={s} rotation={rot}><group position={[0, 0.78, 0]} rotation={[0.52, 0, 0]}><mesh castShadow><boxGeometry args={[2.1, 0.05, 1.42]} />{al}</mesh><mesh position={[0, 0.028, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.02, 1.34]} /><meshPhysicalMaterial map={tex} roughness={0.12} clearcoat={1} clearcoatRoughness={0.05} envMapIntensity={1.6} /></mesh></group>{[-0.75, 0.75].map(x => <React.Fragment key={x}><mesh position={[x, 0.55, -0.42]} castShadow><cylinderGeometry args={[0.035, 0.035, 1.1, 14]} />{al}</mesh><mesh position={[x, 0.22, 0.42]} castShadow><cylinderGeometry args={[0.035, 0.035, 0.46, 14]} />{al}</mesh></React.Fragment>)}</group>;
};
/** Tua-bin gió, cánh quay */
export const WindTurbine: React.FC<Base & { h?: number; speed?: number }> = ({ p = [0, 0, 0], s = 1, h = 3.4, speed = 0.9 }) => {
  const ref = useRef<THREE.Group>(null!); useFrame((_, dt) => { if (ref.current) ref.current.rotation.z -= dt * speed; });
  const blade = useMemo(() => { const L = 1.35, nu = 26, nv = 12, pos: number[] = [], idx: number[] = []; for (let i = 0; i <= nu; i++) { const u = i / nu, ch = 0.17 * (u < 0.16 ? 0.4 + (u / 0.16) * 0.6 : 1 - 0.78 * ((u - 0.16) / 0.84)), th = 0.05 * (1 - 0.85 * u), tw = 0.45 * (1 - u); for (let j = 0; j < nv; j++) { const a = (j / nv) * 6.283, x = Math.cos(a) * ch * 0.5 + ch * 0.18, z = Math.sin(a) * th * (0.6 + 0.4 * Math.cos(a)); pos.push(x * Math.cos(tw) - z * Math.sin(tw), 0.08 + u * L, x * Math.sin(tw) + z * Math.cos(tw)); if (i) { const A = (i - 1) * nv + j, B = (i - 1) * nv + ((j + 1) % nv), C = i * nv + j, D = i * nv + ((j + 1) % nv); idx.push(A, B, C, B, D, C); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }, []);
  const m = <meshPhysicalMaterial color="#f2f4f5" roughness={0.35} clearcoat={0.4} side={THREE.DoubleSide} />;
  return <group position={p} scale={s}><mesh position={[0, h / 2, 0]} castShadow><cylinderGeometry args={[0.055, 0.12, h, 36]} />{m}</mesh><mesh position={[0, h + 0.05, -0.04]} rotation={[Math.PI / 2, 0, 0]} castShadow><capsuleGeometry args={[0.1, 0.34, 8, 24]} />{m}</mesh><group ref={ref} position={[0, h + 0.05, 0.25]}><mesh rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.1, 0.18, 30]} />{m}</mesh>{[0, 1, 2].map(k => <mesh key={k} geometry={blade} rotation={[0, 0, (k * 6.283) / 3]} castShadow>{m}</mesh>)}</group></group>;
};
/** Nhà mái ngói, có thể gắn pin mặt trời */
export const House: React.FC<Base & { solar?: boolean; wall?: string }> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], solar = true, wall = '#efe6d3' }) => {
  const { gable, tile } = useMemo(() => { const sh = new THREE.Shape(); sh.moveTo(-0.72, 0); sh.lineTo(0.72, 0); sh.lineTo(0, 0.56); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: 1.9, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(-0.95, 0, 0); const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d')!, r = rng(2); x.fillStyle = '#8c3b28'; x.fillRect(0, 0, 256, 256); for (let j = 0; j < 9; j++) for (let i = -1; i < 9; i++) { const k = 0.85 + r() * 0.3; x.fillStyle = `rgb(${176 * k},${82 * k},${56 * k})`; x.beginPath(); x.ellipse(i * 32 + (j % 2) * 16 + 16, j * 30, 15, 27, 0, 0, Math.PI); x.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1.4); return { gable: g, tile: t }; }, []);
  const a = Math.atan2(0.56, 0.72), L = Math.hypot(0.56, 0.72) + 0.14;
  return (
    <group position={p} scale={s} rotation={rot}>
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow><boxGeometry args={[1.9, 1, 1.4]} /><meshStandardMaterial color={wall} roughness={0.9} /></mesh>
      <mesh geometry={gable} position={[0, 1, 0]} castShadow><meshStandardMaterial color={wall} roughness={0.9} /></mesh>
      {[1, -1].map(d => <mesh key={d} position={[0, 1.29, d * 0.41]} rotation={[d * a, 0, 0]} castShadow><boxGeometry args={[2.15, 0.06, L]} /><meshStandardMaterial map={tile} roughness={0.8} /></mesh>)}
      {solar && <group position={[0.1, 1.34, 0.46]} rotation={[a, 0, 0]}><mesh castShadow><boxGeometry args={[1.5, 0.05, 0.62]} /><meshPhysicalMaterial color="#1a3a6c" roughness={0.12} clearcoat={1} envMapIntensity={1.6} /></mesh>{[-0.5, -0.25, 0, 0.25, 0.5].map(x => <mesh key={x} position={[x, 0.027, 0]}><boxGeometry args={[0.012, 0.004, 0.6]} /><meshStandardMaterial color="#c9d3dc" /></mesh>)}<mesh position={[0, 0.027, 0]}><boxGeometry args={[1.48, 0.004, 0.012]} /><meshStandardMaterial color="#c9d3dc" /></mesh></group>}
      {[-0.55, 0.55].map(x => <group key={x} position={[x, 0.55, 0.705]}><mesh><boxGeometry args={[0.42, 0.42, 0.03]} /><meshStandardMaterial color="#ffffff" /></mesh><mesh position={[0, 0, 0.018]}><planeGeometry args={[0.35, 0.35]} /><meshPhysicalMaterial color="#5d8aa6" roughness={0.05} clearcoat={1} envMapIntensity={1.6} /></mesh><mesh position={[0, 0, 0.022]}><boxGeometry args={[0.02, 0.35, 0.006]} /><meshStandardMaterial color="#fff" /></mesh></group>)}
      <mesh position={[0, 0.36, 0.71]}><boxGeometry args={[0.34, 0.72, 0.03]} /><meshStandardMaterial map={woodTex()} color="#a4784f" /></mesh>
    </group>
  );
};
/** Lọ thuỷ tinh giữ hạt giống, có nhãn trống */
export const SeedJar: React.FC<Base & { c?: string; kind?: 'round' | 'long' }> = ({ p = [0, 0, 0], s = 1, c = '#d9a441', kind = 'round' }) => {
  const g = useMemo(() => ({ jar: lathe([[0.001, 0], [0.34, 0], [0.4, 0.05], [0.4, 0.9], [0.34, 1.04], [0.29, 1.08], [0.29, 1.16]]), sd: (() => { const x = new THREE.SphereGeometry(1, 12, 9); x.scale(kind === 'long' ? 0.026 : 0.045, kind === 'long' ? 0.06 : 0.04, kind === 'long' ? 0.026 : 0.045); return x; })() }), [kind]), ref = useRef<THREE.InstancedMesh>(null!), N = kind === 'long' ? 420 : 330;
  useLayoutEffect(() => { const q = rng(31), m = new THREE.Matrix4(), e = new THREE.Euler(), u = new THREE.Quaternion(), k = new THREE.Color(); for (let i = 0; i < N; i++) { const a = q() * 6.28, r = Math.pow(q(), 0.42) * 0.335; e.set(q() * 6, q() * 6, q() * 6); u.setFromEuler(e); m.compose(new THREE.Vector3(Math.cos(a) * r, 0.06 + q() * 0.68, Math.sin(a) * r), u, new THREE.Vector3(1, 1, 1)); ref.current.setMatrixAt(i, m); ref.current.setColorAt(i, k.set(c).multiplyScalar(0.75 + q() * 0.45)); } ref.current.instanceMatrix.needsUpdate = true; if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true; }, [N, c]);
  return <group position={p} scale={s}><instancedMesh ref={ref} args={[g.sd, undefined, N]} frustumCulled={false}><meshPhysicalMaterial roughness={0.45} clearcoat={0.4} /></instancedMesh><mesh geometry={g.jar} renderOrder={8} castShadow><meshPhysicalMaterial color="#e6f4f8" transparent opacity={0.2} roughness={0.02} clearcoat={1} envMapIntensity={1.7} depthWrite={false} side={THREE.DoubleSide} /></mesh><mesh position={[0, 1.17, 0]} castShadow><cylinderGeometry args={[0.32, 0.32, 0.16, 48]} /><meshPhysicalMaterial color="#c0453a" roughness={0.35} metalness={0.3} clearcoat={0.5} /></mesh><mesh position={[0, 0.42, 0.405]}><planeGeometry args={[0.36, 0.22]} /><meshStandardMaterial color="#fbf7ea" side={THREE.DoubleSide} /></mesh></group>;
};
/** Thùng rác phân loại có nắp */
export const Bin: React.FC<Base & { c: string }> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], c }) => {
  const g = useMemo(() => { const x = new THREE.CylinderGeometry(0.42, 0.33, 0.95, 4, 1); x.rotateY(Math.PI / 4); const y = x.toNonIndexed(); y.computeVertexNormals(); return y; }, []), m = <meshPhysicalMaterial color={c} roughness={0.45} clearcoat={0.35} />;
  return <group position={p} scale={s} rotation={rot}><mesh geometry={g} position={[0, 0.55, 0]} castShadow receiveShadow>{m}</mesh><mesh position={[0, 1.06, 0.01]} rotation={[-0.05, 0, 0]} castShadow><boxGeometry args={[0.68, 0.07, 0.7]} />{m}</mesh><mesh position={[0, 0.98, 0.33]}><boxGeometry args={[0.5, 0.06, 0.05]} />{m}</mesh>{[-0.2, 0.2].map(x => <mesh key={x} position={[x, 0.08, -0.22]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.085, 0.085, 0.06, 28]} /><meshStandardMaterial color="#23272b" roughness={0.7} /></mesh>)}</group>;
};
/** Chai nhựa trong, có nắp */
export const PlasticBottle: React.FC<Base & { c?: string }> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], c = '#cfe8f2' }) => {
  const g = useMemo(() => lathe([[0.001, 0.02], [0.14, 0], [0.17, 0.05], [0.17, 0.2], [0.155, 0.25], [0.17, 0.3], [0.155, 0.35], [0.17, 0.4], [0.17, 0.58], [0.12, 0.72], [0.06, 0.8], [0.058, 0.88]], 48, 90), []);
  return <group position={p} scale={s} rotation={rot}><mesh geometry={g} renderOrder={6} castShadow><meshPhysicalMaterial color={c} transparent opacity={0.42} roughness={0.08} clearcoat={1} envMapIntensity={1.7} side={THREE.DoubleSide} depthWrite={false} /></mesh><mesh position={[0, 0.9, 0]}><cylinderGeometry args={[0.068, 0.068, 0.09, 30]} /><meshPhysicalMaterial color="#2a74c0" roughness={0.35} clearcoat={0.5} /></mesh><mesh position={[0, 0.49, 0]}><cylinderGeometry args={[0.173, 0.173, 0.15, 48, 1, true]} /><meshStandardMaterial color="#3a8fd0" side={THREE.DoubleSide} /></mesh></group>;
};
/** Xe buýt điện */
export const Bus: React.FC<Base> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0] }) => {
  const body = useMemo(() => { const sh = new THREE.Shape(), w = 0.5, h = 0.92, r = 0.14; sh.moveTo(-w + r, 0); sh.lineTo(w - r, 0); sh.quadraticCurveTo(w, 0, w, r); sh.lineTo(w * 0.97, h - r); sh.quadraticCurveTo(w * 0.96, h, w - r * 1.4, h); sh.lineTo(-w + r * 1.4, h); sh.quadraticCurveTo(-w * 0.96, h, -w * 0.97, h - r); sh.lineTo(-w, r); sh.quadraticCurveTo(-w, 0, -w + r, 0); const g = new THREE.ExtrudeGeometry(sh, { depth: 2.9, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 4, curveSegments: 10 }); g.rotateY(Math.PI / 2); g.translate(-1.45, 0, 0); g.computeVertexNormals(); return g; }, []);
  const gl = <meshPhysicalMaterial color="#22384a" roughness={0.05} clearcoat={1} envMapIntensity={1.8} />;
  return <group position={p} scale={s} rotation={rot}><mesh geometry={body} position={[0, 0.2, 0]} castShadow receiveShadow><meshPhysicalMaterial color="#3f9a5b" roughness={0.3} clearcoat={0.9} /></mesh><mesh position={[0, 0.42, 0]}><boxGeometry args={[3.0, 0.1, 1.125]} /><meshPhysicalMaterial color="#f4f6f2" roughness={0.4} clearcoat={0.5} /></mesh>{[-1.05, -0.45, 0.15, 0.75].map(x => <mesh key={x} position={[x, 0.82, 0.552]}><planeGeometry args={[0.52, 0.36]} />{gl}</mesh>)}<mesh position={[1.24, 0.66, 0.555]}><planeGeometry args={[0.3, 0.72]} />{gl}</mesh><mesh position={[1.515, 0.8, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.84, 0.42]} />{gl}</mesh>{[-0.95, 0.95].map(x => [0.46, -0.46].map(z => <group key={`${x}${z}`} position={[x, 0.2, z]} rotation={[Math.PI / 2, 0, 0]}><mesh castShadow><cylinderGeometry args={[0.21, 0.21, 0.16, 40]} /><meshStandardMaterial color="#1c1f22" roughness={0.8} /></mesh><mesh><cylinderGeometry args={[0.115, 0.115, 0.17, 30]} /><meshStandardMaterial color="#b9c0c6" metalness={0.5} roughness={0.35} /></mesh></group>))}</group>;
};
/** Cây con mới trồng, có cọc chống và dây buộc */
export const Sapling: React.FC<Base & { seed?: number }> = ({ p = [0, 0, 0], s = 1, seed = 1 }) => (
  <group position={p} scale={s}><BeanPot state="good" pot={false} seed={seed} h={1.25} s={0.75} /><mesh position={[0.13, 0.5, -0.05]} castShadow><cylinderGeometry args={[0.022, 0.022, 1.1, 10]} /><meshStandardMaterial map={woodTex()} color="#d2b086" roughness={0.9} /></mesh><mesh position={[0.065, 0.55, -0.02]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.075, 0.009, 8, 26]} /><meshStandardMaterial color="#d9c49a" /></mesh><mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[0.3, 30]} /><meshStandardMaterial color="#4b3522" roughness={1} /></mesh></group>
);
