import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Cảnh nền chân thật dùng chung cho các bài động vật, sinh thái.
 * - Cây: dựng bằng EZ-Tree (MIT, Daniel Greenheck), ảnh vỏ cây ambientCG (CC0).
 * - Đất, cỏ, lưới nhện, tổ ong, đồ dùng: dựng bằng mã, có ảnh bề mặt tự sinh.
 */
type V3 = [number, number, number];
interface Base { p?: V3; s?: number; rot?: V3 }

export const REAL_PLANT_SOURCES = [
  { id: 'oak', nameVi: 'Cây sồi', file: 'oak.glb.b64' },
  { id: 'ash', nameVi: 'Cây tần bì', file: 'ash.glb.b64' },
  { id: 'pine', nameVi: 'Cây lá kim', file: 'pine.glb.b64' },
  { id: 'bush', nameVi: 'Bụi cây', file: 'bush.glb.b64' },
].map(x => ({ ...x, title: 'EZ-Tree', author: 'Daniel Greenheck', license: 'MIT; ảnh vỏ cây ambientCG, CC0', url: 'https://github.com/dgreenheck/ez-tree' }));

/* ------------------------------------------------------------------ */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- Cây thật ---------- */
const cache = new Map<string, Promise<THREE.Group>>();
function loadPlant(file: string) {
  let p = cache.get(file);
  if (!p) {
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    p = fetch(`${import.meta.env.BASE_URL}models/plants/${file}`)
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.text(); })
      .then(b64 => {
        const bin = atob(b64.replace(/\s/g, ''));
        const buf = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
        return loader.parseAsync(buf.buffer, '');
      })
      .then(g => g.scene);
    p.catch(() => cache.delete(file));
    cache.set(file, p);
  }
  return p;
}
/** Cây thật; h = chiều cao, gốc cây nằm đúng tại p */
export const RealPlant: React.FC<{ id: 'oak' | 'ash' | 'pine' | 'bush'; h?: number; p?: V3; rotY?: number }> = ({ id, h = 4, p = [0, 0, 0], rotY = 0 }) => {
  const [scene, setScene] = useState<THREE.Group | null>(null);
  useEffect(() => {
    let alive = true;
    loadPlant(`${id}.glb.b64`).then(s => alive && setScene(s)).catch(e => console.warn('[canh-that]', id, e));
    return () => { alive = false; };
  }, [id]);
  const node = useMemo(() => {
    if (!scene) return null;
    const root = scene.clone(true);
    root.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    const box = new THREE.Box3().setFromObject(root);
    const k = h / (box.max.y - Math.max(0, box.min.y) || 1);
    const w = new THREE.Group();
    w.add(root);
    w.scale.setScalar(k);
    return w;
  }, [scene, h]);
  return node ? <group position={p} rotation={[0, rotY, 0]}><primitive object={node} /></group> : null;
};

/* ---------- Ảnh bề mặt tự sinh ---------- */
function noiseField(size: number, seed: number, oct = [8, 16, 32, 64]) {
  const out = new Float32Array(size * size);
  let amp = 1, tot = 0;
  oct.forEach((n, k) => {
    const r = rng(seed + k * 77), g = new Float32Array(n * n);
    for (let i = 0; i < g.length; i++) g[i] = r();
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const fx = (x / size) * n, fy = (y / size) * n, x0 = Math.floor(fx), y0 = Math.floor(fy);
      let u = fx - x0, v = fy - y0; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
      const a = g[(y0 % n) * n + (x0 % n)], b = g[(y0 % n) * n + ((x0 + 1) % n)], c = g[((y0 + 1) % n) * n + (x0 % n)], d = g[((y0 + 1) % n) * n + ((x0 + 1) % n)];
      out[y * size + x] += amp * (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v);
    }
    tot += amp; amp *= 0.62;
  });
  for (let i = 0; i < out.length; i++) out[i] /= tot;
  return out;
}
const texCache = new Map<string, THREE.Texture>();
function makeTex(key: string, size: number, fn: (x: number, y: number, i: number) => [number, number, number], rep: [number, number] = [1, 1], srgb = true) {
  let t = texCache.get(key);
  if (!t) {
    const d = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x, c = fn(x, y, i);
      d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255;
    }
    const dt = new THREE.DataTexture(d, size, size);
    dt.wrapS = dt.wrapT = THREE.RepeatWrapping; dt.repeat.set(...rep);
    dt.magFilter = THREE.LinearFilter; dt.minFilter = THREE.LinearMipmapLinearFilter; dt.generateMipmaps = true; dt.anisotropy = 4;
    if (srgb) dt.colorSpace = THREE.SRGBColorSpace;
    dt.needsUpdate = true; t = dt; texCache.set(key, t);
  }
  return t;
}
const mix = (a: number[], b: number[], u: number) => a.map((x, i) => Math.max(0, Math.min(255, x + (b[i] - x) * u))) as [number, number, number];
const soilTex = () => { const n = noiseField(256, 3), m = noiseField(256, 19, [48, 96, 128]); return makeTex('dat', 256, (_x, _y, i) => { const g = Math.max(0, Math.min(1, (n[i] - 0.4) * 3.4)); return mix(mix([74, 56, 38], [112, 90, 62], m[i]), mix([58, 84, 34], [104, 128, 58], m[i]), g); }, [2.4, 1.4]); };
export const woodTex = () => { const n = noiseField(256, 41), f = noiseField(256, 8, [64, 128]); return makeTex('go', 256, (x, y, i) => { const v = 0.5 + 0.5 * Math.sin((x / 256) * 40 + n[i] * 14 + Math.sin(y / 60) * 0.6); return mix([96, 64, 38], [168, 122, 78], v * 0.7 + f[i] * 0.3); }); };
const clothTex = (key: string, a: number[], b: number[]) => { const n = noiseField(128, 5); return makeTex(key, 128, (x, y, i) => mix(a, b, 0.25 + 0.35 * ((x % 4 < 2) !== (y % 4 < 2) ? 1 : 0) + 0.4 * n[i]), [5, 5]); };
const strawTex = () => { const f = noiseField(256, 31, [128, 128]); return makeTex('rom', 256, (x, y, i) => mix([150, 112, 48], [232, 204, 128], 0.5 + 0.35 * Math.sin((x + y * 0.4) * 0.9) * Math.cos((y - x * 0.4) * 0.9) + (f[i] - 0.5) * 0.7), [3, 3]); };

/* ---------- Bãi cỏ ---------- */
function bladeGeo() {
  const pos: number[] = [], col: number[] = [], nor: number[] = [], idx: number[] = [];
  const rows = 4;
  for (let i = 0; i <= rows; i++) {
    const u = i / rows, w = 0.5 * (1 - u * u) + 0.01, bend = u * u * 0.45, sh = 0.42 + 0.58 * u;
    pos.push(-w, u, bend, w, u, bend); nor.push(-0.35, 0.85, 0.35, 0.35, 0.85, 0.35);
    col.push(sh, sh, sh, sh, sh, sh);
    if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}
let _blade: THREE.BufferGeometry | null = null;
let _bladeMat: THREE.Material | null = null;
/** Thảm đất cỏ hình bầu dục, mặt trên ở y = p.y */
export const Meadow: React.FC<{ p?: V3; w?: number; d?: number; grass?: number; len?: number; dry?: boolean; seed?: number; holes?: [number, number, number, number][] }> = ({ p = [0, 0, 0], w = 10, d = 4.4, grass = 2600, len = 0.3, dry = false, seed = 1, holes }) => {
  const ground = useMemo(() => {
    const g = new THREE.CircleGeometry(1, 72, 0, Math.PI * 2);
    const seg = 14, ang = 80, pos: number[] = [], uv: number[] = [], idx: number[] = [], r = rng(seed * 13 + 5);
    const wob = Array.from({ length: ang }, () => 0.94 + r() * 0.08);
    for (let i = 0; i < ang; i++) wob[i] = (wob[i] + wob[(i + 1) % ang] + wob[(i + ang - 1) % ang]) / 3;
    for (let k = 0; k <= seg + 1; k++) for (let j = 0; j <= ang; j++) {
      const a = (j / ang) * Math.PI * 2, rr = Math.min(1, k / seg) * wob[j % ang];
      const x = Math.cos(a) * rr * w / 2, z = Math.sin(a) * rr * d / 2;
      const y = k > seg ? -0.2 - 0.05 * Math.sin(a * 9) : -0.05 * Math.pow(k / seg, 6) + 0.03 * Math.sin(x * 1.9 + seed) * Math.cos(z * 2.4);
      pos.push(x, y, z); uv.push(x / 10 + 0.5, z / 4.4 + 0.5 + (k > seg ? 0.04 : 0));
      if (k && j < ang) { const A = (k - 1) * (ang + 1) + j, B = A + 1, C = k * (ang + 1) + j, D = C + 1; idx.push(A, B, C, B, D, C); }
    }
    g.dispose();
    const o = new THREE.BufferGeometry();
    o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    o.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    o.setIndex(idx); o.computeVertexNormals();
    return o;
  }, [w, d, seed]);
  const ref = useRef<THREE.InstancedMesh>(null!);
  _blade = _blade || bladeGeo();
  _bladeMat = _bladeMat || new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide, envMapIntensity: 0.5 });
  useLayoutEffect(() => {
    const r = rng(seed * 101 + 7), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
    const pal = dry ? ['#b09a52', '#8f8a45', '#c9b56e', '#7d8a3e'] : ['#4f7f2c', '#6b9a38', '#3f6d27', '#86a94a', '#5d8b34'];
    for (let i = 0; i < grass; i++) {
      const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * 0.93, tuft = 0.7 + 0.6 * r();
      const x = Math.cos(a) * rr * w / 2, z = Math.sin(a) * rr * d / 2;
      e.set((r() - 0.5) * 0.5, r() * 6.28, (r() - 0.5) * 0.5); q.setFromEuler(e);
      const inHole = holes?.some(([hx, hz, rx, rz]) => ((x - hx) / rx) ** 2 + ((z - hz) / rz) ** 2 < 1);
      const h = (inHole ? 0.0001 : 1) * len * tuft * (0.55 + 0.45 * Math.abs(Math.sin(x * 2.1 + z * 3.3)));
      m.compose(new THREE.Vector3(x, 0.03 * Math.sin(x * 1.9 + seed) * Math.cos(z * 2.4) - 0.05 * Math.pow(rr, 6) - 0.01, z), q, new THREE.Vector3(0.035 + r() * 0.02, h, h));
      ref.current.setMatrixAt(i, m);
      ref.current.setColorAt(i, c.set(pal[Math.floor(r() * pal.length)]).multiplyScalar(0.8 + r() * 0.4));
    }
    ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
      // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, d, grass, len, dry, seed, JSON.stringify(holes)]);
  return (
    <group position={p}>
      <mesh geometry={ground} receiveShadow><meshStandardMaterial map={soilTex()} roughness={0.95} envMapIntensity={0.5} color={dry ? '#e8d9b0' : '#ffffff'} /></mesh>
      <instancedMesh ref={ref} args={[_blade, _bladeMat, grass]} frustumCulled={false} receiveShadow />
    </group>
  );
};

/* ---------- Hình học nhỏ ---------- */
export function tubeG(pts: V3[], r0: number, r1 = r0, seg = 24, rad = 7) {
  const c = new THREE.CatmullRomCurve3(pts.map(a => new THREE.Vector3(...a)));
  const g = new THREE.TubeGeometry(c, seg, 1, rad, false), P = g.attributes.position, N = g.attributes.normal;
  for (let i = 0; i <= seg; i++) {
    const o = c.getPointAt(i / seg), r = r0 + (r1 - r0) * (i / seg);
    for (let j = 0; j <= rad; j++) { const k = i * (rad + 1) + j; P.setXYZ(k, o.x + N.getX(k) * r, o.y + N.getY(k) * r, o.z + N.getZ(k) * r); }
  }
  g.computeVertexNormals();
  return g;
}
export function tint(g: THREE.BufferGeometry, fn: (v: THREE.Vector3) => string | THREE.Color) {
  const p = g.attributes.position, a = new Float32Array(p.count * 3), v = new THREE.Vector3(), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.set(fn(v) as any); a.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
const strip = (g: THREE.BufferGeometry) => { g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };

/* ---------- Lưới nhện tròn + nhện vườn ---------- */
export const OrbWeb: React.FC<Base & { R?: number }> = ({ p = [0, 0, 0], R = 2.2, rot = [0, 0, 0] }) => {
  const { threads, dew } = useMemo(() => {
    const r = rng(11), N = 26, gs: THREE.BufferGeometry[] = [], dw: V3[] = [];
    const ang = Array.from({ length: N }, (_, i) => ((i + (r() - 0.5) * 0.35) / N) * Math.PI * 2);
    const len = ang.map(a => R * (1.0 + 0.16 * Math.abs(Math.cos(a * 2)) + r() * 0.06));
    const at = (i: number, d: number): V3 => { const k = ((i % N) + N) % N; return [Math.cos(ang[k]) * d, Math.sin(ang[k]) * d - 0.06 * R, 0.05 * Math.sin(ang[k] * 3) * (d / R)]; };
    for (let i = 0; i < N; i++) gs.push(strip(tubeG([at(i, 0.02), at(i, len[i] * 0.5), at(i, len[i])], 0.0065, 0.005, 6, 4)));
    // khung ngoài võng vào trong
    for (let i = 0; i < N; i++) { const a = at(i, len[i]), b = at(i + 1, len[(i + 1) % N]); gs.push(strip(tubeG([a, [(a[0] + b[0]) * 0.49, (a[1] + b[1]) * 0.49, 0], b], 0.008, 0.008, 5, 4))); }
    // tơ bẫy mồi: xoắn ốc liên tục từ ngoài vào
    const turns = 22; let prev: V3 | null = null;
    for (let k = 0; k < turns * N; k++) {
      const u = k / (turns * N), i = k % N, d = R * (0.94 - 0.72 * u) * (len[i] / R / 1.1), q = at(i, d);
      if (prev) {
        const mid: V3 = [(prev[0] + q[0]) * 0.496, (prev[1] + q[1]) * 0.496 - 0.006, (prev[2] + q[2]) / 2];
        gs.push(strip(tubeG([prev, mid, q], 0.0042, 0.0042, 3, 3)));
        if (r() < 0.55) dw.push([mid[0], mid[1] - 0.004, mid[2]]);
      }
      prev = q;
    }
    // xoắn trung tâm
    for (let k = 0; k < 4 * N; k++) { const d = R * (0.03 + (0.1 * k) / (4 * N)); const a = at(k, d), b = at(k + 1, d + 0.001); gs.push(strip(tubeG([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]], b], 0.0045, 0.0045, 2, 3))); }
    return { threads: mergeGeometries(gs)!, dew: dw };
  }, [R]);
  const ref = useRef<THREE.InstancedMesh>(null!);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), r = rng(5);
    dew.forEach((q, i) => { const s = 0.009 + r() * r() * 0.02; m.makeScale(s, s * 1.12, s).setPosition(...q); ref.current.setMatrixAt(i, m); });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [dew]);
  return (
    <group position={p} rotation={rot}>
      <mesh geometry={threads}><meshStandardMaterial color="#ffffff" emissive="#dfe9f2" emissiveIntensity={0.35} roughness={0.35} transparent opacity={0.92} /></mesh>
      <instancedMesh ref={ref} args={[undefined, undefined, dew.length]} frustumCulled={false}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshPhysicalMaterial color="#f4fbff" roughness={0.03} metalness={0} clearcoat={1} envMapIntensity={2.4} transparent opacity={0.85} />
      </instancedMesh>
    </group>
  );
};

/** Nhện vườn giăng lưới tròn: bụng to có hoa văn, 8 chân có khoang, lông tơ */
export const GardenSpider: React.FC<Base> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0] }) => {
  const geo = useMemo(() => {
    const blob = (rx: number, ry: number, rz: number, at: V3, fn: (v: THREE.Vector3) => string, amp = 0.025, pinch = 0) => {
      const g = new THREE.SphereGeometry(1, 56, 40), P = g.attributes.position;
      for (let i = 0; i < P.count; i++) {
        const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
        const n = 1 + amp * (Math.sin(x * 21 + y * 17) * Math.sin(z * 19 + x * 11)) - pinch * Math.max(0, y) * Math.max(0, y);
        P.setXYZ(i, x * n, y * n, z * n);
      }
      tint(g, fn); g.scale(rx, ry, rz); g.computeVertexNormals(); g.translate(...at);
      return strip(g);
    };
    const abd = (v: THREE.Vector3) => { // hoa văn hình lá + chấm trắng hình chữ thập ở lưng bụng
      const w = 0.42 * (0.55 + 0.45 * Math.sin(v.y * 11)) * (1 - 0.35 * Math.abs(v.y));
      const cross = (Math.abs(v.x) < 0.07 && v.y > -0.15 && v.y < 0.7 && Math.sin(v.y * 26) > -0.2) || (Math.abs(v.y - 0.32) < 0.07 && Math.abs(v.x) < 0.36);
      if (v.z > 0.1 && cross) return '#f3e6c8';
      if (v.z > 0 && Math.abs(v.x) < w) return '#6b3a16';
      const k = Math.sin(v.x * 23 + v.y * 9) * Math.sin(v.y * 27);
      return v.z < -0.2 ? '#4a3018' : k > 0.35 ? '#c98f4a' : '#a5672b';
    };
    const gs = [
      blob(0.36, 0.44, 0.36, [0, 0.4, 0.05], abd, 0.018),
      blob(0.2, 0.25, 0.14, [0, -0.13, 0], v => (Math.abs(v.x) < 0.2 ? '#8a6236' : '#5a3b1e'), 0.03),
    ];
    const band = (v: THREE.Vector3, o: V3) => (Math.sin(Math.hypot(v.x - o[0], v.y - o[1], v.z - o[2]) * 24) > 0 ? '#c79a5b' : '#4d2f16');
    const L: [number, number, number, number][] = [[-0.32, 1.02, -1.3, -0.24], [-0.22, 0.95, -0.72, -0.16], [-0.1, 0.72, 0.18, -0.06], [0.02, 0.92, 1.02, 0.02]];
    for (const sd of [-1, 1]) L.forEach(([y0, ex, ey]) => {
      const o: V3 = [sd * 0.15, y0 * 0.75, 0];
      const pts: V3[] = [o, [sd * (0.15 + ex * 0.42), y0 * 0.75 + ey * 0.3, 0.3], [sd * (0.15 + ex * 0.78), y0 * 0.75 + ey * 0.68, 0.2], [sd * (0.15 + ex), y0 * 0.75 + ey, -0.05]];
      gs.push(strip(tint(tubeG(pts, 0.05, 0.014, 40, 9), v => band(v, o))));
      // lông chân
      const c = new THREE.CatmullRomCurve3(pts.map(a => new THREE.Vector3(...a)));
      for (let i = 4; i < 30; i++) { const q = c.getPointAt(i / 31), a = i * 2.4; gs.push(strip(tint(tubeG([[q.x, q.y, q.z], [q.x + Math.cos(a) * 0.05, q.y + 0.03, q.z + Math.sin(a) * 0.05], [q.x + Math.cos(a) * 0.085, q.y + 0.045, q.z + Math.sin(a) * 0.085]], 0.004, 0.0015, 2, 3), () => '#3a2412'))); }
    });
    for (const sd of [-1, 1]) {
      gs.push(strip(tint(tubeG([[sd * 0.07, -0.34, 0.04], [sd * 0.14, -0.48, 0.1], [sd * 0.08, -0.58, 0.08]], 0.03, 0.012, 14, 7), () => '#7a5228')));
      gs.push(strip(tint(tubeG([[sd * 0.05, -0.34, 0.03], [sd * 0.05, -0.42, 0.04], [sd * 0.03, -0.46, 0.0]], 0.045, 0.012, 10, 8), () => '#3b2110')));
    }
    ([[-0.05, 0.1], [0.05, 0.1], [-0.1, 0.07], [0.1, 0.07]] as [number, number][]).forEach(([x, z]) => { const g = new THREE.SphereGeometry(0.02, 12, 10); g.translate(x, -0.34, z); gs.push(strip(tint(g, () => '#0b0705'))); });
    return mergeGeometries(gs)!;
  }, []);
  return <group position={p} scale={s} rotation={rot}><mesh geometry={geo} castShadow><meshPhysicalMaterial vertexColors roughness={0.55} sheen={0.6} sheenRoughness={0.5} sheenColor="#e9c994" envMapIntensity={0.9} /></mesh></group>;
};

/** Cành cây khô phân nhánh, có vân vỏ */
export const Branch: React.FC<Base & { len?: number; r?: number }> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], len = 5, r = 0.09 }) => {
  const geo = useMemo(() => {
    const q = rng(Math.round(len * 100 + r * 1000)), h = len / 2;
    const pts: V3[] = Array.from({ length: 7 }, (_, i) => [0.16 * Math.sin(i * 1.7) * (i > 0 && i < 6 ? 1 : 0.4), -h + (i / 6) * len, 0.1 * Math.cos(i * 2.1)]);
    const gs = [tubeG(pts, r, r * 0.45, 70, 12)];
    for (let k = 1; k < 6; k++) { const o = pts[k], a = q() * 6.28, L = 0.35 + q() * 0.6; gs.push(tubeG([o, [o[0] + Math.cos(a) * L * 0.5, o[1] + L * 0.35, o[2] + Math.sin(a) * L * 0.4], [o[0] + Math.cos(a) * L, o[1] + L * 0.85, o[2] + Math.sin(a) * L * 0.7]], r * 0.45, r * 0.12, 20, 8)); }
    const g = mergeGeometries(gs)!, P = g.attributes.position, N = g.attributes.normal;
    for (let i = 0; i < P.count; i++) { const n = 0.012 * Math.sin(P.getY(i) * 31 + P.getX(i) * 60) * Math.sin(P.getZ(i) * 50 + P.getY(i) * 9); P.setXYZ(i, P.getX(i) + N.getX(i) * n, P.getY(i) + N.getY(i) * n, P.getZ(i) + N.getZ(i) * n); }
    g.computeVertexNormals();
    return g;
  }, [len, r]);
  return <mesh geometry={geo} position={p} rotation={rot} scale={s} castShadow><meshStandardMaterial map={woodTex()} color="#c4ae98" roughness={0.95} bumpMap={woodTex()} bumpScale={2} /></mesh>;
};

/* ---------- Khung cầu tổ ong ---------- */
export const HoneyFrame: React.FC<Base & { w?: number; h?: number }> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], w = 3, h = 2 }) => {
  const r = 0.095, cells = useMemo(() => {
    const out: { x: number; y: number; kind: number }[] = [], q = rng(9);
    for (let j = 0, y = -h / 2 + r; y < h / 2 - r * 0.6; j++, y += r * 1.5) for (let x = -w / 2 + r + (j % 2 ? r * 0.866 : 0); x < w / 2 - r * 0.8; x += r * 1.732) {
      const e = Math.hypot(x / (w * 0.5), (y + 0.15) / (h * 0.52)); // giữa: ấu trùng vít nắp, ngoài: mật
      out.push({ x, y, kind: e < 0.5 ? (q() < 0.86 ? 2 : 0) : e < 0.68 ? (q() < 0.4 ? 1 : 0) : q() < 0.82 ? 1 : 0 });
    }
    return out;
  }, [w, h]);
  const wall = useMemo(() => {
    const sh = new THREE.Shape(), ho = new THREE.Path(), pt = (R: number, i: number): [number, number] => [R * Math.sin((i * Math.PI) / 3), R * Math.cos((i * Math.PI) / 3)];
    for (let i = 0; i < 6; i++) { const [a, b] = pt(r * 1.02, i), [c, d] = pt(r * 0.86, 5 - i); if (i) { sh.lineTo(a, b); ho.lineTo(c, d); } else { sh.moveTo(a, b); ho.moveTo(c, d); } }
    sh.closePath(); ho.closePath(); sh.holes.push(ho);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1 });
    g.computeVertexNormals();
    return g;
  }, []);
  const cap = useMemo(() => { const g = new THREE.SphereGeometry(r * 0.9, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2); g.rotateX(Math.PI / 2); g.scale(1, 1, 0.34); return g; }, []);
  const disc = useMemo(() => new THREE.CircleGeometry(r * 0.9, 6, Math.PI / 6), []);
  const A = useRef<THREE.InstancedMesh>(null!), B = useRef<THREE.InstancedMesh>(null!), C = useRef<THREE.InstancedMesh>(null!), D = useRef<THREE.InstancedMesh>(null!);
  const honey = cells.filter(c => c.kind === 1), capped = cells.filter(c => c.kind === 2);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = rng(4), c = new THREE.Color();
    const put = (ref: React.MutableRefObject<THREE.InstancedMesh>, arr: { x: number; y: number }[], z: number, pal: string[]) => {
      arr.forEach((a, i) => { m.makeRotationZ((q() - 0.5) * 0.06).setPosition(a.x, a.y, z + (q() - 0.5) * 0.02); ref.current.setMatrixAt(i, m); ref.current.setColorAt(i, c.set(pal[Math.floor(q() * pal.length)]).multiplyScalar(0.85 + q() * 0.3)); });
      ref.current.instanceMatrix.needsUpdate = true; if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
    };
    put(A, cells, -0.1, ['#d99a35', '#e2ab4b', '#c98a2a']);
    put(B, cells, -0.06, ['#7a4a12', '#6b3f0f']);
    put(C, honey, 0.055, ['#e08a08', '#c96f04', '#f0a216']);
    put(D, capped, 0.08, ['#b98544', '#c99a58', '#a87438']);
  }, [cells]);
  const bar = (P: V3, S: V3) => <mesh position={P} castShadow receiveShadow><boxGeometry args={S} /><meshStandardMaterial map={woodTex()} color="#e6cfa8" roughness={0.8} bumpMap={woodTex()} bumpScale={1.2} /></mesh>;
  return (
    <group position={p} scale={s} rotation={rot}>
      <instancedMesh ref={A} args={[wall, undefined, cells.length]} castShadow receiveShadow><meshPhysicalMaterial roughness={0.55} sheen={0.3} clearcoat={0.25} clearcoatRoughness={0.5} /></instancedMesh>
      <instancedMesh ref={B} args={[disc, undefined, cells.length]}><meshStandardMaterial roughness={0.9} /></instancedMesh>
      <instancedMesh ref={C} args={[disc, undefined, honey.length]}><meshPhysicalMaterial roughness={0.05} clearcoat={1} envMapIntensity={1.8} emissive="#8a3c00" emissiveIntensity={0.25} /></instancedMesh>
      <instancedMesh ref={D} args={[cap, undefined, capped.length]}><meshStandardMaterial roughness={0.85} /></instancedMesh>
      {bar([0, h / 2 + 0.08, 0], [w + 0.7, 0.18, 0.26])}{bar([0, -h / 2 - 0.06, 0], [w + 0.16, 0.12, 0.24])}
      {bar([-w / 2 - 0.05, 0, 0], [0.12, h + 0.06, 0.24])}{bar([w / 2 + 0.05, 0, 0], [0.12, h + 0.06, 0.24])}
    </group>
  );
};

/* ---------- Đồ dùng ---------- */
const lat = (pts: [number, number][], n = 72) => { const g = new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(q => new THREE.Vector2(...q))).getPoints(pts.length * 6), n); g.computeVertexNormals(); return g; };
/** Chuông đồng cầm tay, cán gỗ */
export const HandBell: React.FC<Base> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0] }) => {
  const g = useMemo(() => ({
    body: lat([[0.62, -0.62], [0.6, -0.58], [0.5, -0.4], [0.41, -0.12], [0.36, 0.14], [0.27, 0.32], [0.1, 0.4], [0.001, 0.41]]),
    inner: lat([[0.6, -0.61], [0.47, -0.38], [0.37, -0.1], [0.32, 0.12], [0.2, 0.3], [0.001, 0.34]]),
    handle: lat([[0.001, 1.28], [0.1, 1.25], [0.13, 1.14], [0.085, 1.0], [0.1, 0.78], [0.13, 0.62], [0.07, 0.5], [0.09, 0.44], [0.12, 0.4]]),
  }), []);
  return (
    <group position={p} scale={s} rotation={rot}>
      <mesh geometry={g.body} castShadow><meshPhysicalMaterial color="#e9b94a" metalness={0.62} roughness={0.26} clearcoat={0.7} envMapIntensity={2.2} emissive="#6b4408" emissiveIntensity={0.35} /></mesh>
      <mesh geometry={g.inner}><meshStandardMaterial color="#8a6420" metalness={0.9} roughness={0.45} side={THREE.BackSide} /></mesh>
      {[-0.5, -0.36, 0.1].map(y => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[y === -0.5 ? 0.545 : y === -0.36 ? 0.488 : 0.372, 0.012, 8, 72]} /><meshStandardMaterial color="#c2912f" metalness={0.6} roughness={0.3} /></mesh>)}
      <mesh geometry={g.handle} castShadow><meshPhysicalMaterial map={woodTex()} color="#9c6b45" roughness={0.4} clearcoat={0.6} /></mesh>
      <mesh position={[0.08, -0.56, 0]}><sphereGeometry args={[0.1, 24, 18]} /><meshStandardMaterial color="#7d7f82" metalness={1} roughness={0.35} /></mesh>
    </group>
  );
};
/** Bát inox đựng thức ăn viên */
export const FoodBowl: React.FC<Base> = ({ p = [0, 0, 0], s = 1 }) => {
  const g = useMemo(() => ({ bowl: lat([[0.001, 0.05], [0.5, 0.05], [0.62, 0.12], [0.7, 0.4], [0.74, 0.43], [0.78, 0.4], [0.86, 0.02], [0.9, 0.0]]), kib: (() => { const k = new THREE.IcosahedronGeometry(0.075, 2), P = k.attributes.position; for (let i = 0; i < P.count; i++) { const n = 1 + 0.12 * Math.sin(P.getX(i) * 70) * Math.cos(P.getY(i) * 80); P.setXYZ(i, P.getX(i) * n, P.getY(i) * n * 0.62, P.getZ(i) * n); } k.computeVertexNormals(); return k; })() }), []);
  const ref = useRef<THREE.InstancedMesh>(null!), N = 170;
  useLayoutEffect(() => {
    const q = rng(3), m = new THREE.Matrix4(), e = new THREE.Euler(), qu = new THREE.Quaternion(), c = new THREE.Color();
    for (let i = 0; i < N; i++) { const a = q() * 6.28, r = Math.sqrt(q()) * 0.6, y = 0.3 + 0.16 * (1 - (r / 0.6) ** 2) + q() * 0.04; e.set(q() * 3, q() * 3, q() * 3); qu.setFromEuler(e); m.compose(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), qu, new THREE.Vector3(1, 1, 1).multiplyScalar(0.85 + q() * 0.35)); ref.current.setMatrixAt(i, m); ref.current.setColorAt(i, c.set(['#8a5427', '#a0662f', '#74421c', '#b4773b'][Math.floor(q() * 4)])); }
    ref.current.instanceMatrix.needsUpdate = true; if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  }, []);
  return (
    <group position={p} scale={s}>
      <mesh geometry={g.bowl} castShadow receiveShadow><meshPhysicalMaterial color="#dfe4e8" metalness={0.55} roughness={0.24} envMapIntensity={2} clearcoat={0.5} side={THREE.DoubleSide} /></mesh>
      <instancedMesh ref={ref} args={[g.kib, undefined, N]} castShadow><meshStandardMaterial roughness={0.9} /></instancedMesh>
    </group>
  );
};
/** Hộp thí nghiệm ấn cần nhận thức ăn: vách kính, cần ấn, đèn, máng thức ăn */
export const LeverChamber: React.FC<Base & { children?: React.ReactNode }> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], children }) => {
  const W = 2.9, H = 1.75, D = 1.35;
  const steel = <meshPhysicalMaterial color="#c6cdd3" metalness={0.5} roughness={0.36} envMapIntensity={1.7} />;
  return (
    <group position={p} scale={s} rotation={rot}>
      <mesh position={[0, -0.09, 0]} castShadow receiveShadow><boxGeometry args={[W + 0.16, 0.14, D + 0.16]} /><meshStandardMaterial color="#4b5560" roughness={0.6} /></mesh>
      {Array.from({ length: 24 }, (_, i) => <mesh key={i} position={[-W / 2 + 0.08 + (i * (W - 0.16)) / 23, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.016, 0.016, D, 10]} />{steel}</mesh>)}
      {/* vách máy bên phải */}
      <mesh position={[W / 2, H / 2, 0]} castShadow receiveShadow><boxGeometry args={[0.07, H, D]} />{steel}</mesh>
      <mesh position={[W / 2 - 0.16, 0.52, 0.25]} rotation={[0, 0, 0.1]} castShadow><boxGeometry args={[0.3, 0.045, 0.32]} />{steel}</mesh>
      <mesh position={[W / 2 - 0.05, 1.18, 0.25]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.1, 0.1, 0.06, 28]} /><meshPhysicalMaterial color="#ffd873" emissive="#ffb52e" emissiveIntensity={1.1} roughness={0.2} clearcoat={1} /></mesh>
      <group position={[W / 2 - 0.15, 0.12, -0.32]}>
        <mesh castShadow><boxGeometry args={[0.26, 0.05, 0.4]} />{steel}</mesh>
        {[[0, 0.06, 0], [0.05, 0.06, 0.1], [-0.05, 0.06, -0.09]].map((q, i) => <mesh key={i} position={q as V3}><icosahedronGeometry args={[0.045, 2]} /><meshStandardMaterial color="#a0662f" roughness={0.9} /></mesh>)}
      </group>
      {/* kính */}
      {([[0, H / 2, D / 2, W, H, 0.02], [0, H / 2, -D / 2, W, H, 0.02], [-W / 2, H / 2, 0, 0.02, H, D], [0, H, 0, W, 0.02, D]] as number[][]).map((b, i) => (
        <mesh key={i} position={[b[0], b[1], b[2]]} renderOrder={8}><boxGeometry args={[b[3], b[4], b[5]]} /><meshPhysicalMaterial color="#e8f5fb" transparent opacity={0.13} roughness={0.03} clearcoat={1} depthWrite={false} envMapIntensity={1.2} /></mesh>
      ))}
      {([[-W / 2, D / 2], [-W / 2, -D / 2], [W / 2, D / 2], [W / 2, -D / 2]] as [number, number][]).map(([x, z], i) => <mesh key={i} position={[x, H / 2, z]}><boxGeometry args={[0.05, H, 0.05]} />{steel}</mesh>)}
      {children}
    </group>
  );
};
/** Bù nhìn rơm mặc áo vải */
export const Scarecrow: React.FC<Base> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0] }) => {
  const g = useMemo(() => {
    const body = lat([[0.001, 1.02], [0.2, 1.0], [0.34, 0.9], [0.36, 0.6], [0.33, 0.25], [0.4, -0.1], [0.46, -0.35], [0.4, -0.36]], 48), P = body.attributes.position;
    for (let i = 0; i < P.count; i++) { const y = P.getY(i), a = Math.atan2(P.getZ(i), P.getX(i)), f = 1 + (0.05 + 0.07 * Math.max(0, 0.4 - y)) * Math.sin(a * 9 + y * 3) + 0.03 * Math.sin(a * 4 - y * 7); P.setX(i, P.getX(i) * f); P.setZ(i, P.getZ(i) * f * 0.62); }
    body.computeVertexNormals();
    const sleeve = (d: number) => { const t = tubeG([[d * 0.24, 0.86, 0], [d * 0.62, 0.84, 0.02], [d * 1.02, 0.74, 0.03]], 0.17, 0.2, 30, 26), Q = t.attributes.position; for (let i = 0; i < Q.count; i++) { const n = 0.018 * Math.sin(Q.getX(i) * 22 + Q.getY(i) * 13); Q.setY(i, Q.getY(i) + n); Q.setZ(i, Q.getZ(i) + n); } t.computeVertexNormals(); return t; };
    const head = new THREE.SphereGeometry(0.27, 40, 30), H = head.attributes.position;
    for (let i = 0; i < H.count; i++) { const n = 1 + 0.03 * Math.sin(H.getX(i) * 19 + H.getY(i) * 23) * Math.cos(H.getZ(i) * 21); H.setXYZ(i, H.getX(i) * n, H.getY(i) * n * 1.12, H.getZ(i) * n); }
    head.computeVertexNormals();
    const q = rng(21), st: THREE.BufferGeometry[] = [];
    const tuft = (o: V3, dir: V3, n: number, L: number, sp: number) => { for (let i = 0; i < n; i++) { const e: V3 = [o[0] + dir[0] * L * (0.7 + q() * 0.6) + (q() - 0.5) * sp, o[1] + dir[1] * L * (0.7 + q() * 0.6) + (q() - 0.5) * sp, o[2] + (q() - 0.5) * sp]; const o2: V3 = [o[0] + (q() - 0.5) * 0.16, o[1] + (q() - 0.5) * 0.16, o[2] + (q() - 0.5) * 0.16]; st.push(tubeG([o2, [(o2[0] + e[0]) / 2, (o2[1] + e[1]) / 2 + 0.03, (o2[2] + e[2]) / 2], e], 0.011, 0.005, 4, 5)); } };
    tuft([1.02, 0.74, 0.03], [1, -0.2, 0], 60, 0.32, 0.26); tuft([-1.02, 0.74, 0.03], [-1, -0.2, 0], 60, 0.32, 0.26); tuft([0, -0.34, 0], [0, -1, 0], 110, 0.42, 0.5); tuft([0, 1.02, 0.02], [0, -0.6, 0], 40, 0.14, 0.42);
    return { body, sl: sleeve(1), sr: sleeve(-1), head, straw: mergeGeometries(st)!, hat: lat([[0.001, 0.36], [0.12, 0.35], [0.2, 0.26], [0.25, 0.08], [0.28, 0.02], [0.45, -0.01], [0.62, -0.07], [0.6, -0.085], [0.42, -0.04], [0.25, -0.02]], 56) };
  }, []);
  const shirt = clothTex('ao', [44, 82, 122], [86, 130, 170]), sack = clothTex('bao', [150, 118, 74], [204, 174, 122]);
  const wood = <meshStandardMaterial map={woodTex()} color="#b89a7c" roughness={0.95} />;
  return (
    <group position={p} scale={s} rotation={rot}>
      <mesh position={[0, -0.55, -0.06]} castShadow><cylinderGeometry args={[0.055, 0.065, 3.1, 16]} />{wood}</mesh>
      <mesh position={[0, 0.84, -0.02]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.045, 0.045, 2.2, 14]} />{wood}</mesh>
      {[g.body, g.sl, g.sr].map((x, i) => <mesh key={i} geometry={x} castShadow receiveShadow><meshPhysicalMaterial map={shirt} roughness={0.95} sheen={0.5} sheenRoughness={0.8} side={THREE.DoubleSide} /></mesh>)}
      <mesh geometry={g.head} position={[0, 1.28, 0.02]} castShadow><meshStandardMaterial map={sack} roughness={1} /></mesh>
      {[-0.09, 0.09].map(x => <mesh key={x} position={[x, 1.33, 0.275]}><cylinderGeometry args={[0.032, 0.032, 0.016, 20]} /><meshStandardMaterial color="#20180f" roughness={0.4} /></mesh>)}
      <mesh geometry={useMemo(() => tubeG([[-0.1, 1.19, 0.255], [0, 1.155, 0.275], [0.1, 1.19, 0.255]], 0.009, 0.009, 16, 6), [])}><meshStandardMaterial color="#3a2616" /></mesh>
      <mesh geometry={g.hat} position={[0, 1.44, 0]} rotation={[-0.08, 0, 0.07]} castShadow><meshStandardMaterial map={strawTex()} roughness={0.95} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={g.straw} castShadow><meshStandardMaterial color="#d8b769" roughness={0.9} /></mesh>
    </group>
  );
};
/** Vệt nước bọt / giọt nước rơi */
export const Drops: React.FC<{ pts: V3[]; c?: string; r?: number }> = ({ pts, c = '#cfe9f7', r = 0.035 }) => (
  <group>{pts.map((q, i) => <mesh key={i} position={q} scale={[1, 1.5, 1]}><sphereGeometry args={[r * (1 - i * 0.12), 16, 12]} /><meshPhysicalMaterial color={c} roughness={0.02} clearcoat={1} envMapIntensity={2} transparent opacity={0.85} /></mesh>)}</group>
);
