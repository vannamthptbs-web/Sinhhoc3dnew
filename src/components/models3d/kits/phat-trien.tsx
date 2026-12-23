import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rng, tubeG, tint, woodTex } from './canh-that';
import { LeafReal } from './plant';

/** Bộ hình sinh trưởng, phát triển: trứng cắt dọc, phôi, xương đùi thật, bể nuôi, sổ quan sát. */
type V3 = [number, number, number];
interface Base { p?: V3; s?: number; rot?: V3 }
const strip = (g: THREE.BufferGeometry) => { g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };

/* ---------- Xương đùi thật (BodyParts3D, CC BY 4.0) ---------- */
const boneCache = new Map<string, Promise<THREE.Group>>();
export const Femur: React.FC<Base & { h?: number; young?: boolean }> = ({ p = [0, 0, 0], rot = [0, 0, 0], h = 3, young = false }) => {
  const [g, setG] = useState<THREE.Group | null>(null);
  const file = young ? 'femur_child' : 'femur_adult';
  useEffect(() => {
    let alive = true, q = boneCache.get(file);
    if (!q) {
      const l = new GLTFLoader(); l.setMeshoptDecoder(MeshoptDecoder);
      q = fetch(`${import.meta.env.BASE_URL}models/bones/${file}.glb.b64`).then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.text(); })
        .then(b => { const s = atob(b.replace(/\s/g, '')), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return l.parseAsync(u.buffer, ''); }).then(x => x.scene);
      q.catch(() => boneCache.delete(file)); boneCache.set(file, q);
    }
    q.then(x => alive && setG(x)).catch(e => console.warn('[phat-trien]', e));
    return () => { alive = false; };
  }, [file]);
  const node = useMemo(() => { if (!g) return null; const c = g.clone(true); c.traverse(o => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return c; }, [g]);
  return node ? <group position={p} rotation={rot} scale={h}><primitive object={node} /></group> : null;
};

/* ---------- Trứng gà cắt dọc ---------- */
/** embryo: 0 = đĩa phôi vừa thụ tinh; 1 = phôi có mắt, tim, mạch máu */
export const EggCut: React.FC<Base & { embryo?: 0 | 1 }> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], embryo = 0 }) => {
  const g = useMemo(() => {
    const prof = (k: number) => Array.from({ length: 60 }, (_, i) => { const a = (i / 59) * Math.PI, y = -Math.cos(a) * 1.32; return new THREE.Vector2(Math.max(0.0005, Math.sin(a) * (1 - 0.13 * (y / 1.32)) * k), y * k); });
    // nửa vỏ phía sau, xoay cho trục dài nằm ngang
    const half = (k: number) => { const x = new THREE.LatheGeometry(prof(k), 96, Math.PI / 2, Math.PI); return x; };
    const outer = half(1), inner = half(0.962);
    // viền vỏ dày
    const rim: THREE.BufferGeometry = (() => { const A = prof(1), B = prof(0.962), pos: number[] = [], idx: number[] = []; for (const sd of [1, -1]) { const o = pos.length / 3; A.forEach((q, i) => { pos.push(sd * q.x, q.y, 0, sd * B[i].x, B[i].y, 0); if (i) { const a = o + (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }); } const x = new THREE.BufferGeometry(); x.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); x.setIndex(idx); x.computeVertexNormals(); return x; })();
    const alb = new THREE.LatheGeometry(prof(0.95), 72, Math.PI / 2, Math.PI);
    const face = (() => { const A = prof(0.95), sh = new THREE.Shape(); A.forEach((q, i) => (i ? sh.lineTo(q.x, q.y) : sh.moveTo(q.x, q.y))); [...A].reverse().forEach(q => sh.lineTo(-q.x, q.y)); return new THREE.ShapeGeometry(sh); })();
    const R = 0.62, yolk = new THREE.SphereGeometry(R, 72, 54), Y = yolk.attributes.position;
    for (let i = 0; i < Y.count; i++) { const n = 1 + 0.006 * Math.sin(Y.getX(i) * 9 + Y.getY(i) * 7); Y.setXYZ(i, Y.getX(i) * n * 1.03, Y.getY(i) * n, Y.getZ(i) * n * 0.95); }
    tint(yolk, v => { const d = Math.hypot(v.x, v.y); return embryo && v.z > 0 && d < 0.5 ? new THREE.Color('#e98a1e').lerp(new THREE.Color('#d9661a'), 1 - d / 0.5) : '#f0a01c'; });
    yolk.computeVertexNormals();
    // dây chằng xoắn
    const ch: THREE.BufferGeometry[] = [];
    for (const sd of [1, -1]) ch.push(tubeG(Array.from({ length: 26 }, (_, i) => { const t = i / 25, w = 0.055 * (1 - 0.4 * t); return [Math.cos(t * 26) * w, sd * (0.6 + 0.5 * t), Math.sin(t * 26) * w + 0.02] as V3; }), 0.028, 0.012, 90, 8));
    // mạch máu phân nhánh trên mặt lòng đỏ
    const ves: THREE.BufferGeometry[] = [], q = rng(12);
    const onY = (x: number, y: number, up = 0.004): V3 => { const l = Math.min(0.97, Math.hypot(x, y) / R), z = Math.sqrt(1 - l * l); const k = R + up; return [x * (l > 0 ? 1.03 : 1), y, z * k * 0.95]; };
    if (embryo) {
      const grow = (x: number, y: number, a: number, len: number, r: number, dep: number) => {
        const pts: V3[] = [onY(x, y)]; let cx = x, cy = y, ca = a; const st = 6;
        for (let i = 0; i < st; i++) { ca += (q() - 0.5) * 0.5; cx += Math.cos(ca) * len / st; cy += Math.sin(ca) * len / st; if (Math.hypot(cx, cy) > 0.545) break; pts.push(onY(cx, cy)); }
        if (pts.length < 3) return;
        ves.push(strip(tint(tubeG(pts, r, r * 0.6, 18, 7), () => (dep % 2 ? '#a31621' : '#c22a2a'))));
        if (dep < 4) { const [ex, ey] = [cx, cy]; const n = dep < 2 ? 3 : 2; for (let i = 0; i < n; i++) grow(ex, ey, ca + (i - (n - 1) / 2) * (0.75 + q() * 0.3), len * 0.68, r * 0.62, dep + 1); }
      };
      [0.15, 0.85, 1.9, 2.75, 3.5, 4.35, 5.2].forEach(a => grow(Math.cos(a) * 0.09, Math.sin(a) * 0.09, a, 0.2, 0.0125, 0));
      ves.push(strip(tint(tubeG(Array.from({ length: 41 }, (_, i) => onY(Math.cos((i / 40) * 6.283) * 0.55, Math.sin((i / 40) * 6.283) * 0.55)), 0.009, 0.009, 120, 6), () => '#b3202a')));
    }
    // phôi cong hình chữ C
    const em: THREE.BufferGeometry[] = [];
    if (embryo) {
      const c = (t: number): V3 => { const a = 2.35 - t * 4.2, r = 0.15 + 0.03 * t; return [Math.cos(a) * r + 0.0, Math.sin(a) * r, 0.64 + 0.03 * Math.sin(t * 3)]; };
      const spine = Array.from({ length: 40 }, (_, i) => c(i / 39)), cur = new THREE.CatmullRomCurve3(spine.map(k => new THREE.Vector3(...k)));
      const tube = new THREE.TubeGeometry(cur, 90, 1, 22), P = tube.attributes.position, N = tube.attributes.normal;
      for (let i = 0; i <= 90; i++) {
        const t = i / 90, o = cur.getPointAt(t);
        const r = 0.02 + 0.075 * Math.exp(-(((t - 0.1) / 0.1) ** 2)) + 0.05 * Math.exp(-(((t - 0.27) / 0.09) ** 2)) + 0.058 * Math.exp(-(((t - 0.52) / 0.2) ** 2)) * (1 + 0.05 * Math.sin(t * 150)) ;
        const e = t < 0.03 ? Math.sqrt(t / 0.03) : t > 0.9 ? 1 - 0.8 * ((t - 0.9) / 0.1) : 1;
        for (let j = 0; j <= 22; j++) { const k = i * 23 + j; P.setXYZ(k, o.x + N.getX(k) * r * e, o.y + N.getY(k) * r * e, o.z + N.getZ(k) * r * e * 0.85); }
      }
      tube.computeVertexNormals();
      em.push(strip(tint(tube, v => new THREE.Color('#eab3a4').lerp(new THREE.Color('#d98378'), 0.5 + 0.5 * Math.sin(v.x * 40 + v.y * 30)))));
      // chồi chi trước, chồi chi sau
      for (const [t, d] of [[0.43, 0.075], [0.68, 0.07]] as [number, number][]) { const o = cur.getPointAt(t); em.push(strip(tint(tubeG([[o.x, o.y, o.z + 0.03], [o.x - o.x * 0.32, o.y - o.y * 0.32, o.z + 0.085], [o.x - o.x * 0.55, o.y - o.y * 0.55, o.z + 0.085]], d * 0.55, d * 0.4, 18, 12), () => '#e6a597'))); const b = new THREE.SphereGeometry(d * 0.42, 14, 10); b.translate(o.x * 0.45, o.y * 0.45, o.z + 0.085); em.push(strip(tint(b, () => '#e6a597'))); }
    }
    const heart = new THREE.SphereGeometry(0.036, 24, 18), HH = heart.attributes.position;
    for (let i = 0; i < HH.count; i++) { const x = HH.getX(i), y = HH.getY(i); HH.setXYZ(i, x * (1 + 6 * y), y * 1.15 + Math.abs(x) * 0.35, HH.getZ(i)); }
    heart.computeVertexNormals();
    return { outer, inner, rim, alb, face, yolk, ch: mergeGeometries(ch)!, ves: ves.length ? mergeGeometries(ves)! : null, em: em.length ? mergeGeometries(em)! : null, heart };
  }, [embryo]);
  const white = { roughness: 0.55, side: THREE.DoubleSide } as const;
  return (
    <group position={p} scale={s} rotation={rot}>
      <mesh geometry={g.outer} castShadow receiveShadow><meshPhysicalMaterial color="#d9a679" roughness={0.62} clearcoat={0.12} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={g.inner} receiveShadow><meshStandardMaterial color="#f7efe6" {...white} /></mesh>
      <mesh geometry={g.rim}><meshStandardMaterial color="#e8cbb0" {...white} /></mesh>
      <mesh geometry={g.alb} renderOrder={2}><meshPhysicalMaterial color="#f3e6b0" transparent opacity={0.5} roughness={0.08} clearcoat={1} depthWrite={false} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={g.yolk}><meshPhysicalMaterial vertexColors roughness={0.26} clearcoat={1} clearcoatRoughness={0.1} envMapIntensity={1.15} emissive="#a34a00" emissiveIntensity={0.12} /></mesh>
      <mesh geometry={g.ch}><meshPhysicalMaterial color="#fdf9ec" roughness={0.3} clearcoat={0.7} transparent opacity={0.92} /></mesh>
      {embryo === 0 && <group position={[0.06, 0.05, 0.588]}>
        <mesh scale={[1, 1, 0.12]}><sphereGeometry args={[0.095, 40, 24]} /><meshPhysicalMaterial color="#fbeec2" roughness={0.35} clearcoat={0.8} /></mesh>
        <mesh scale={[1, 1, 0.16]} position={[0, 0, 0.004]}><sphereGeometry args={[0.055, 36, 20]} /><meshPhysicalMaterial color="#fffaf0" roughness={0.35} clearcoat={0.8} /></mesh>
      </group>}
      {g.ves && <mesh geometry={g.ves}><meshPhysicalMaterial vertexColors roughness={0.3} clearcoat={0.9} /></mesh>}
      {g.em && <>
        <mesh geometry={g.em} castShadow><meshPhysicalMaterial vertexColors roughness={0.32} clearcoat={0.9} clearcoatRoughness={0.2} emissive="#7a1f1a" emissiveIntensity={0.14} /></mesh>
        <mesh position={[-0.085, 0.12, 0.715]}><sphereGeometry args={[0.033, 28, 20]} /><meshPhysicalMaterial color="#1b1512" roughness={0.12} clearcoat={1} /></mesh>
        <mesh geometry={g.heart} position={[-0.02, 0.025, 0.7]}><meshPhysicalMaterial color="#b3121d" roughness={0.25} clearcoat={1} emissive="#5a0006" emissiveIntensity={0.4} /></mesh>
      </>}
      <mesh geometry={g.face} position={[0, 0, 0.004]} renderOrder={7}><meshPhysicalMaterial color="#fbf6df" transparent opacity={0.1} roughness={0.04} clearcoat={1} envMapIntensity={1.4} depthWrite={false} /></mesh>
    </group>
  );
};

/* ---------- Phôi phân cắt: các tế bào ép sát nhau, có nhân ---------- */
export const CleavageEmbryo: React.FC<Base & { n?: 4 | 16 }> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], n = 16 }) => {
  const { cells, nuc } = useMemo(() => {
    const q = rng(n * 3 + 1), R = n === 4 ? 0.62 : 0.43; let c: THREE.Vector3[] = [];
    if (n === 4) c = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(a => new THREE.Vector3(...(a as V3)).multiplyScalar(0.27));
    else { c.push(new THREE.Vector3(0.02, 0, 0)); for (let i = 0; i < n - 1; i++) { const u = (i + 0.5) / (n - 1), a = i * 2.39996, ph = Math.acos(1 - 2 * u); c.push(new THREE.Vector3(Math.sin(ph) * Math.cos(a), Math.cos(ph), Math.sin(ph) * Math.sin(a)).multiplyScalar(0.6 + (q() - 0.5) * 0.05)); } }
    const gs = c.map((o, k) => {
      const g = new THREE.IcosahedronGeometry(1, 20), P = g.attributes.position, v = new THREE.Vector3();
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i).normalize(); let r = R * (1 + 0.012 * Math.sin(v.x * 9 + k) * Math.sin(v.y * 8));
        c.forEach((d, m) => { if (m === k) return; const e = d.clone().sub(o), L = e.length(), cs = v.dot(e) / L; if (cs > 0.02) { const lim = (L / 2 - 0.006) / cs, h = 0.045; const x = Math.max(0, Math.min(1, 0.5 + (0.5 * (r - lim)) / h)); r = r * (1 - x) + lim * x - h * x * (1 - x); } });
        P.setXYZ(i, o.x + v.x * r, o.y + v.y * r, o.z + v.z * r);
      }
      g.computeVertexNormals();
      const col = new THREE.Color(['#e9b7a6', '#e2a897', '#efc4b2', '#dfa293'][k % 4]);
      return strip(tint(g, () => col));
    });
    // làm mượt pháp tuyến theo tâm từng tế bào
    return { cells: mergeGeometries(gs)!, nuc: c.map(o => o.clone().addScaledVector(o.clone().normalize(), n === 4 ? 0.12 : 0.1)) };
  }, [n]);
  return (
    <group position={p} scale={s} rotation={rot}>
      <mesh geometry={cells} castShadow renderOrder={3}><meshPhysicalMaterial vertexColors transparent opacity={0.8} roughness={0.28} clearcoat={0.9} clearcoatRoughness={0.2} sheen={0.5} sheenColor="#ffe9e0" emissive="#8a3a2c" emissiveIntensity={0.08} /></mesh>
      {nuc.map((o, i) => <mesh key={i} position={o} renderOrder={2}><sphereGeometry args={[n === 4 ? 0.16 : 0.115, 28, 20]} /><meshPhysicalMaterial color="#7a3f86" roughness={0.45} emissive="#4a1f57" emissiveIntensity={0.25} /></mesh>)}
      <mesh renderOrder={6}><sphereGeometry args={[1.13, 64, 44]} /><meshPhysicalMaterial color="#e9f3fa" transparent opacity={0.16} roughness={0.05} clearcoat={1} depthWrite={false} envMapIntensity={1.3} /></mesh>
    </group>
  );
};

/** Trứng bướm phượng đẻ rải trên mặt lá: tròn, vàng nhạt */
export const EggsOnLeaf: React.FC<Base & { at: V3[]; r?: number }> = ({ p = [0, 0, 0], s = 1, at, r = 0.085 }) => {
  const g = useMemo(() => { const x = new THREE.SphereGeometry(1, 36, 26), P = x.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), n = 1 + 0.008 * Math.sin(P.getX(i) * 26) * Math.sin(P.getZ(i) * 26); P.setXYZ(i, P.getX(i) * n, (y < -0.6 ? -0.6 + (y + 0.6) * 0.35 : y) * n, P.getZ(i) * n); } x.computeVertexNormals(); return x; }, []);
  return <group position={p} scale={s}>{at.map((q, i) => <mesh key={i} geometry={g} position={q} scale={r * (0.94 + 0.06 * ((i * 7) % 3))} castShadow><meshPhysicalMaterial color="#efe08a" roughness={0.3} clearcoat={0.8} clearcoatRoughness={0.25} sheen={0.4} sheenColor="#fff7c9" /></mesh>)}</group>;
};

/** Lá mang trứng bướm, trứng dính sát mặt lá */
export const LeafWithEggs: React.FC<Base> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0] }) => {
  const len = 2.2, at = ([[0.3, 0.12], [0.45, -0.2], [0.55, 0.16], [0.68, -0.06]] as [number, number][]).map(([u, y]): V3 => [0.42 + u * len, y + Math.sin(u * Math.PI) * 0.03 * len, (Math.sin(u * Math.PI * 0.85) * 0.16 - 0.32 * u * u) * len + 0.075]);
  return <group position={p} scale={s} rotation={rot}><LeafReal len={len} wid={1.2} /><group><EggsOnLeafZ at={at} /></group></group>;
};
const EggsOnLeafZ: React.FC<{ at: V3[] }> = ({ at }) => <>{at.map((q, i) => <group key={i} position={q} rotation={[Math.PI / 2, 0, 0]}><EggsOnLeaf at={[[0, 0, 0]]} r={0.085} /></group>)}</>;

/* ---------- Bể kính, hộp nuôi, thước, sổ ---------- */
const glass = (k = 0.12) => <meshPhysicalMaterial color="#e3f3fa" transparent opacity={k} roughness={0.03} clearcoat={1} depthWrite={false} envMapIntensity={1.3} side={THREE.DoubleSide} />;
export const WaterTank: React.FC<Base & { w?: number; h?: number; d?: number; level?: number; children?: React.ReactNode }> = ({ p = [0, 0, 0], s = 1, w = 4, h = 2.2, d = 1.9, level = 0.62, children }) => {
  const ref = useRef<THREE.InstancedMesh>(null!), N = 420;
  const peb = useMemo(() => { const g = new THREE.IcosahedronGeometry(1, 3), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const n = 1 + 0.14 * Math.sin(P.getX(i) * 3 + 1) * Math.cos(P.getZ(i) * 4); P.setXYZ(i, P.getX(i) * n, P.getY(i) * n * 0.62, P.getZ(i) * n); } g.computeVertexNormals(); return g; }, []);
  useLayoutEffect(() => {
    const q = rng(77), m = new THREE.Matrix4(), e = new THREE.Euler(), u = new THREE.Quaternion(), c = new THREE.Color();
    for (let i = 0; i < N; i++) { const k = 0.05 + q() * 0.07; e.set(q() * 0.8, q() * 6, q() * 0.8); u.setFromEuler(e); m.compose(new THREE.Vector3((q() - 0.5) * (w - 0.24), 0.05 + q() * 0.12, (q() - 0.5) * (d - 0.24)), u, new THREE.Vector3(k, k, k)); ref.current.setMatrixAt(i, m); ref.current.setColorAt(i, c.set(['#8d8374', '#a89a84', '#6f695f', '#c0b39b', '#7b6a57'][Math.floor(q() * 5)])); }
    ref.current.instanceMatrix.needsUpdate = true; if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  }, [w, d]);
  const weed = useMemo(() => { const q = rng(5), gs: THREE.BufferGeometry[] = []; for (let k = 0; k < 16; k++) { const x = (k % 2 ? 1 : -1) * (w / 2 - 0.25 - q() * 0.45), z = -d / 2 + 0.2 + q() * 0.5, H = h * level * (0.5 + q() * 0.4); gs.push(strip(tint(tubeG(Array.from({ length: 7 }, (_, i) => [x + 0.09 * Math.sin(i * 1.1 + k), 0.08 + (H * i) / 6, z + 0.05 * Math.cos(i * 1.4 + k)] as V3), 0.024, 0.008, 26, 6), v => new THREE.Color('#2f6b2a').lerp(new THREE.Color('#86b848'), v.y / H)))); for (let i = 1; i < 12; i++) { const y = 0.1 + (H * i) / 12, a = i * 2.4; gs.push(strip(tint(tubeG([[x + 0.09 * Math.sin((i / 2) * 1.1 + k), y, z], [x + 0.09 * Math.sin((i / 2) * 1.1 + k) + Math.cos(a) * 0.1, y + 0.05, z + Math.sin(a) * 0.1], [x + 0.09 * Math.sin((i / 2) * 1.1 + k) + Math.cos(a) * 0.17, y + 0.03, z + Math.sin(a) * 0.17]], 0.014, 0.004, 6, 5), () => '#5f9a3a'))); } } return mergeGeometries(gs)!; }, [w, d, h, level]);
  const H = h * level;
  return (
    <group position={p} scale={s}>
      <instancedMesh ref={ref} args={[peb, undefined, N]} castShadow receiveShadow><meshPhysicalMaterial roughness={0.5} clearcoat={0.5} /></instancedMesh>
      <mesh position={[0, 0.03, 0]} receiveShadow><boxGeometry args={[w, 0.06, d]} /><meshStandardMaterial color="#8a7d69" roughness={0.9} /></mesh>
      <mesh geometry={weed}><meshPhysicalMaterial vertexColors roughness={0.45} clearcoat={0.4} side={THREE.DoubleSide} /></mesh>
      {children}
      <mesh position={[0, H / 2 + 0.03, 0]} renderOrder={7}><boxGeometry args={[w - 0.05, H, d - 0.05]} /><meshPhysicalMaterial color="#9fd3dc" transparent opacity={0.2} roughness={0.02} depthWrite={false} envMapIntensity={0.8} /></mesh>
      <mesh position={[0, H + 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={8}><planeGeometry args={[w - 0.05, d - 0.05]} /><meshPhysicalMaterial color="#d3eff3" transparent opacity={0.34} roughness={0.02} clearcoat={1} depthWrite={false} envMapIntensity={1.8} side={THREE.DoubleSide} /></mesh>
      {([[0, h / 2, d / 2, w, h, 0.025], [0, h / 2, -d / 2, w, h, 0.025], [-w / 2, h / 2, 0, 0.025, h, d], [w / 2, h / 2, 0, 0.025, h, d]] as number[][]).map((b, i) => <mesh key={i} position={[b[0], b[1], b[2]]} renderOrder={9}><boxGeometry args={[b[3], b[4], b[5]]} />{glass(0.09)}</mesh>)}
      {([[0, h, d / 2, w, 'x'], [0, h, -d / 2, w, 'x'], [-w / 2, h, 0, d, 'z'], [w / 2, h, 0, d, 'z']] as [number, number, number, number, string][]).map((b, i) => <mesh key={i} position={[b[0], b[1], b[2]]}><boxGeometry args={b[4] === 'x' ? [b[3] + 0.04, 0.035, 0.035] : [0.035, 0.035, b[3] + 0.04]} /><meshPhysicalMaterial color="#a9cfd6" roughness={0.1} clearcoat={1} transparent opacity={0.75} /></mesh>)}
    </group>
  );
};
/** Hộp nuôi: khung gỗ, ba mặt lưới thoáng khí */
export const RearingCage: React.FC<Base & { w?: number; h?: number; d?: number }> = ({ p = [0, 0, 0], s = 1, w = 7, h = 4.6, d = 2.4 }) => {
  const net = useMemo(() => { const n = 32, dt = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const on = x < 5 || y < 5, i = (y * n + x) * 4; dt[i] = dt[i + 1] = dt[i + 2] = 235; dt[i + 3] = on ? 150 : 0; } const t = new THREE.DataTexture(dt, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(46, 30); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; }, []);
  const bar = (P: V3, S: V3, k: number) => <mesh key={k} position={P} castShadow receiveShadow><boxGeometry args={S} /><meshStandardMaterial map={woodTex()} color="#dcc09a" roughness={0.75} bumpMap={woodTex()} bumpScale={1} /></mesh>;
  const t = 0.12, L: [V3, V3][] = [];
  for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) L.push([[x, h / 2, z], [t, h, t]]);
  for (const y of [t / 2, h]) { for (const z of [-d / 2, d / 2]) L.push([[0, y, z], [w + t, t, t]]); for (const x of [-w / 2, w / 2]) L.push([[x, y, 0], [t, t, d]]); }
  return (
    <group position={p} scale={s}>
      {L.map(([a, b], i) => bar(a, b, i))}
      <mesh position={[0, 0.02, 0]} receiveShadow><boxGeometry args={[w, 0.05, d]} /><meshStandardMaterial map={woodTex()} color="#efe0c8" roughness={0.85} /></mesh>
      {([[[0, h / 2, -d / 2], [w, h], 0], [[-w / 2, h / 2, 0], [d, h], Math.PI / 2], [[w / 2, h / 2, 0], [d, h], Math.PI / 2]] as [V3, [number, number], number][]).map(([a, b, r], i) => <mesh key={i} position={a} rotation={[0, r, 0]} renderOrder={1}><planeGeometry args={b} /><meshStandardMaterial map={net} transparent side={THREE.DoubleSide} depthWrite={false} roughness={0.8} /></mesh>)}
    </group>
  );
};
/** Thước nhựa trong, vạch chia đều */
export const Ruler: React.FC<Base & { len?: number }> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], len = 3 }) => {
  const tk = useMemo(() => { const gs: THREE.BufferGeometry[] = []; const n = Math.round(len * 20); for (let i = 0; i <= n; i++) { const h = i % 10 === 0 ? 0.17 : i % 5 === 0 ? 0.12 : 0.075, g = new THREE.BoxGeometry(0.008, h, 0.004); g.translate(-len / 2 + (i * len) / n, 0.17 - h / 2, 0.024); gs.push(g); } return mergeGeometries(gs)!; }, [len]);
  return <group position={p} scale={s} rotation={rot}><mesh castShadow><boxGeometry args={[len + 0.16, 0.36, 0.04]} /><meshPhysicalMaterial color="#f3d774" roughness={0.25} clearcoat={0.8} /></mesh><mesh geometry={tk}><meshBasicMaterial color="#22282e" /></mesh></group>;
};
/** Sổ quan sát: chỉ có tiêu đề cột, ô trống để học sinh tự ghi */
export const FieldBook: React.FC<Base> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0] }) => {
  const tex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 700; const x = c.getContext('2d')!;
    x.fillStyle = '#fbf8ef'; x.fillRect(0, 0, 1024, 700); x.fillStyle = '#1f3a5f'; x.font = '700 44px "Be Vietnam Pro", Arial, sans-serif'; x.textAlign = 'center'; x.fillText('BẢNG QUAN SÁT BIẾN THÁI', 512, 72);
    const cols = ['Ngày', 'Dạng cơ thể', 'Chiều dài', 'Thức ăn', 'Lột xác'], ws = [130, 250, 190, 200, 174]; let px = 40; x.strokeStyle = '#46607e'; x.lineWidth = 3; x.font = '600 28px "Be Vietnam Pro", Arial, sans-serif';
    x.fillStyle = '#dbe7f3'; x.fillRect(40, 110, 944, 66); x.fillStyle = '#1f3a5f';
    ws.forEach((w, i) => { x.strokeRect(px, 110, w, 540); x.fillText(cols[i], px + w / 2, 153); px += w; }); for (let r = 0; r <= 7; r++) { x.beginPath(); x.moveTo(40, 176 + r * 67.7); x.lineTo(984, 176 + r * 67.7); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }, []);
  return (
    <group position={p} scale={s} rotation={rot}>
      <mesh position={[0, 0, -0.05]} castShadow><boxGeometry args={[3.1, 2.16, 0.07]} /><meshStandardMaterial map={woodTex()} color="#c79a6a" roughness={0.6} /></mesh>
      <mesh position={[0, -0.03, 0.0]}><boxGeometry args={[2.92, 2.0, 0.03]} /><meshStandardMaterial color="#fbf8ef" /></mesh>
      <mesh position={[0, -0.03, 0.017]}><planeGeometry args={[2.92, 2.0]} /><meshStandardMaterial map={tex} roughness={0.9} /></mesh>
      <mesh position={[0, 1.03, 0.03]} castShadow><boxGeometry args={[0.8, 0.14, 0.09]} /><meshPhysicalMaterial color="#cfd5da" metalness={0.55} roughness={0.25} /></mesh>
    </group>
  );
};
