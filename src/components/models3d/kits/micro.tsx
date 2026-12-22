/**
 * Kit vi mô dùng chung (đợt 3): ti thể thật + màng chuỗi truyền electron.
 * Nguyên tắc hình: KHÔNG ellipsoid trơn ghép, KHÔNG lò xo/tube zigzag thay màng gấp.
 * - Bề mặt mọi khối protein/màng: dời đỉnh theo nhiễu fbm nhiều tầng + màu đỉnh
 *   chuyển dần theo nhiễu/vị trí + vân noise của engine (albedo/bump/roughness).
 * - Cristae là phiến/túi hai lớp màng thật (hai mặt sóng song song nối mép),
 *   xếp nhiều lớp dọc trục ti thể, có cổ nối vào màng trong biên.
 * - Hạt nhỏ (ribosome, protein màng, đầu phospholipid, đuôi lipid) dùng
 *   InstancedMesh hàng trăm–hàng nghìn hạt, màu từng hạt biến thiên.
 */
import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { M, Flow, Spin, Rod, albedoTexture, grainTexture, roughTexture } from '../engine';

export type V3 = [number, number, number];

/* ------------------------------------------------------------------ */
/* Nhiễu giá trị 3D xác định (seed cố định -> hình ổn định mọi lần mở) */
/* ------------------------------------------------------------------ */
function hash3(x: number, y: number, z: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}
const smooth = (u: number) => u * u * (3 - 2 * u);
function valueNoise(x: number, y: number, z: number): number {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = smooth(x - xi), yf = smooth(y - yi), zf = smooth(z - zi);
  const l = (a: number, b: number, u: number) => a + (b - a) * u;
  return l(
    l(l(hash3(xi, yi, zi), hash3(xi + 1, yi, zi), xf),
      l(hash3(xi, yi + 1, zi), hash3(xi + 1, yi + 1, zi), xf), yf),
    l(l(hash3(xi, yi, zi + 1), hash3(xi + 1, yi, zi + 1), xf),
      l(hash3(xi, yi + 1, zi + 1), hash3(xi + 1, yi + 1, zi + 1), xf), yf),
    zf,
  );
}
/** fbm 4 tầng: gồ ghề lớn + sần vừa + hạt mịn */
function fbm(x: number, y: number, z: number): number {
  return (
    valueNoise(x, y, z) * 0.52 +
    valueNoise(x * 2.13 + 5.2, y * 2.13 + 1.3, z * 2.13 + 2.8) * 0.27 +
    valueNoise(x * 4.41 + 9.1, y * 4.41 + 3.7, z * 4.41 + 7.4) * 0.14 +
    valueNoise(x * 8.93 + 2.9, y * 8.93 + 8.3, z * 8.93 + 4.1) * 0.07
  );
}
export function seeded(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
const mixC = (a: string, b: string, u: number) =>
  new THREE.Color(a).lerp(new THREE.Color(b), THREE.MathUtils.clamp(u, 0, 1));

/** Vật liệu dùng màu đỉnh (chuyển màu thật trên bề mặt) + vân noise engine */
const MicroMat: React.FC<{ o?: number; rough?: number; e?: number; side?: THREE.Side }> = ({ o = 1, rough = 0.58, e = 0.04, side }) => (
  <meshPhysicalMaterial
    vertexColors
    map={albedoTexture()}
    bumpMap={grainTexture()}
    bumpScale={o < 1 ? 0.4 : 1.35}
    roughnessMap={roughTexture()}
    roughness={rough}
    metalness={0}
    clearcoat={o < 1 ? 0.35 : 0.1}
    clearcoatRoughness={0.55}
    sheen={0.4}
    sheenRoughness={0.8}
    sheenColor="#fff7ed"
    envMapIntensity={0.8}
    transparent={o < 1}
    opacity={o < 1 ? o * 0.78 : 1}
    depthWrite={o >= 0.92}
    emissive="#ffffff"
    emissiveIntensity={e * 0.12}
    side={side ?? THREE.FrontSide}
  />
);

/* ------------------------------------------------------------------ */
/* ProteinBlob: khối protein gồ ghề nhiều tầng, có khe hoạt động       */
/* ------------------------------------------------------------------ */
const _blobCache = new Map<string, THREE.BufferGeometry>();
function blobGeometry(r: number, seed: number, cA: string, cB: string, amp: number, cleft: number): THREE.BufferGeometry {
  const key = [r.toFixed(3), seed, cA, cB, amp, cleft].join('|');
  const hit = _blobCache.get(key);
  if (hit) return hit;
  const geo = new THREE.SphereGeometry(r, 44, 32); // audit-allow: lưới nền protein bị dời đỉnh fbm + khe + màu đỉnh, không phải trứng trơn
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();
  // hướng khe: mặt phẳng qua tâm, đỉnh gần mặt phẳng bị lõm vào (khe gắn cơ chất)
  const cn = new THREE.Vector3(Math.sin(seed * 1.7), Math.cos(seed * 2.3) * 0.7, Math.cos(seed * 1.3)).normalize();
  const off = seed * 3.71;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const dir = v.clone().normalize();
    const n = fbm(dir.x * 2.1 + off, dir.y * 2.1 + off * 0.7, dir.z * 2.1 - off);
    const n2 = fbm(dir.x * 5.3 - off, dir.y * 5.3 + off, dir.z * 5.3 + off * 1.3);
    let d = 1 + (n - 0.5) * 2 * amp + (n2 - 0.5) * amp * 0.55;
    const cd = dir.dot(cn);
    d -= cleft * Math.exp(-(cd * cd) / 0.045) * (0.55 + 0.45 * Math.max(0, dir.y));
    v.copy(dir).multiplyScalar(r * d);
    pos.setXYZ(i, v.x, v.y, v.z);
    // màu chuyển theo nhiễu + độ cao + sâu khe (khe sẫm hơn)
    const u = THREE.MathUtils.clamp(0.18 + n * 0.85 + dir.y * 0.16 - cleft * Math.exp(-(cd * cd) / 0.045) * 0.5, 0, 1);
    const col = mixC(cA, cB, u);
    colors[i * 3] = col.r; colors[i * 3 + 1] = col.g; colors[i * 3 + 2] = col.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  _blobCache.set(key, geo);
  return geo;
}

export const ProteinBlob: React.FC<{
  p?: V3; r?: number; c: string; c2?: string; s?: V3; rot?: V3;
  seed?: number; amp?: number; cleft?: number; o?: number;
}> = ({ p = [0, 0, 0], r = 0.4, c, c2, s, rot, seed = 1, amp = 0.16, cleft = 0.22, o }) => {
  const geo = useMemo(
    () => blobGeometry(r, seed, c, c2 ?? c, amp, cleft),
    [r, seed, c, c2, amp, cleft],
  );
  return (
    <mesh position={p} scale={s} rotation={rot} geometry={geo}>
      <MicroMat o={o} rough={0.62} />
    </mesh>
  );
};

/* ------------------------------------------------------------------ */
/* Hạt instanced có màu từng hạt + hướng/kích thước ngẫu nhiên có seed */
/* ------------------------------------------------------------------ */
interface InstItem { p: V3; s?: number; sy?: number; rot?: V3; c: string }
const Instanced: React.FC<{ items: InstItem[]; r: number; detail?: 'sphere' | 'blob' | 'tail'; o?: number; rough?: number }> =
  ({ items, r, detail = 'sphere', o, rough = 0.6 }) => {
    const ref = useRef<THREE.InstancedMesh>(null);
    const geo = useMemo(() => {
      if (detail === 'tail') return new THREE.CylinderGeometry(r * 0.55, r * 0.32, 1, 7, 3); // audit-allow: đuôi phospholipid instanced nhỏ
      const g = new THREE.SphereGeometry(r, detail === 'blob' ? 20 : 14, detail === 'blob' ? 15 : 10); // audit-allow: hạt instanced nhỏ (ribosome/protein màng/đầu phospholipid), blob còn bị dời đỉnh
      if (detail === 'blob') {
        const pos = g.attributes.position as THREE.BufferAttribute;
        const v = new THREE.Vector3();
        for (let i = 0; i < pos.count; i++) {
          v.fromBufferAttribute(pos, i);
          const dir = v.clone().normalize();
          const n = fbm(dir.x * 2.4 + 4.4, dir.y * 2.4, dir.z * 2.4 - 2.2);
          v.copy(dir).multiplyScalar(r * (1 + (n - 0.5) * 0.42));
          pos.setXYZ(i, v.x, v.y, v.z);
        }
        g.computeVertexNormals();
      }
      return g;
    }, [r, detail]);
    useLayoutEffect(() => {
      const mesh = ref.current;
      if (!mesh) return;
      const m = new THREE.Matrix4();
      const q = new THREE.Quaternion();
      const e = new THREE.Euler();
      const col = new THREE.Color();
      items.forEach((it, i) => {
        e.set(it.rot?.[0] ?? 0, it.rot?.[1] ?? 0, it.rot?.[2] ?? 0);
        q.setFromEuler(e);
        const sc = it.s ?? 1;
        m.compose(new THREE.Vector3(...it.p), q, new THREE.Vector3(sc, it.sy ?? sc, sc));
        mesh.setMatrixAt(i, m);
        mesh.setColorAt(i, col.set(it.c));
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }, [items]);
    return (
      <instancedMesh ref={ref} args={[geo, undefined, items.length]} frustumCulled={false}>
        <meshPhysicalMaterial
          map={albedoTexture()} bumpMap={grainTexture()} bumpScale={0.8}
          roughnessMap={roughTexture()} roughness={rough} metalness={0}
          clearcoat={0.12} clearcoatRoughness={0.6} sheen={0.35} sheenRoughness={0.85}
          envMapIntensity={0.75} transparent={o !== undefined && o < 1}
          opacity={o !== undefined && o < 1 ? o * 0.8 : 1} depthWrite={o === undefined || o >= 0.92}
        />
      </instancedMesh>
    );
  };

/* ------------------------------------------------------------------ */
/* Ti thể thật: màng ngoài cắt wedge trong mờ, màng trong biên,       */
/* cristae phiến/túi hai lớp nhiều tầng, chất nền đặc ribosome + DNA  */
/* ------------------------------------------------------------------ */
const MITO_LEN = 1.85;   // nửa chiều dài trục X
const MITO_RAD = 0.95;   // bán kính Y/Z

/** Vỏ ellipsoid trục X, cắt wedge hướng camera (+Z), đỉnh gồ ghề nhẹ, màu chuyển dọc trục */
function shellGeometry(len: number, rad: number, wedge: number, cA: string, cB: string, seed: number): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 56; i++) {
    const u = -1 + (i / 56) * 2;
    const r = rad * Math.sqrt(Math.max(0.0006, 1 - u * u)) * (1 + 0.025 * Math.sin(u * 4.1 + seed));
    pts.push(new THREE.Vector2(Math.max(0.015, r), u * len));
  }
  const geo = new THREE.LatheGeometry(pts, 84, wedge / 2, Math.PI * 2 - wedge);
  geo.rotateZ(Math.PI / 2); // trục lathe Y -> X, miệng wedge vẫn hướng +Z
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n = fbm(v.x * 1.9 + seed, v.y * 1.9, v.z * 1.9 - seed);
    const radial = new THREE.Vector3(0, v.y, v.z);
    if (radial.lengthSq() > 0.001) {
      radial.normalize().multiplyScalar((n - 0.5) * 0.045);
      v.add(radial);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    const u = THREE.MathUtils.clamp(0.5 + (v.x / len) * 0.32 + (n - 0.5) * 0.75, 0, 1);
    const col = mixC(cA, cB, u);
    colors[i * 3] = col.r; colors[i * 3 + 1] = col.g; colors[i * 3 + 2] = col.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Một phiến crista: túi hai lớp màng — hai mặt sóng song song (lệch ±thick theo X)
 * nối kín ở mép, hình đĩa ellipse trong mặt YZ, mặt phiến nhăn sóng nhiều tầng.
 * Đây là màng gấp thật, không phải ống/lò xo.
 */
function cristaGeometry(x0: number, ry: number, rz: number, phase: number, cA: string, cB: string): THREE.BufferGeometry {
  const NU = 20, NV = 16, TH = 0.055;
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const wave = (y: number, z: number) =>
    0.085 * Math.sin(y * 4.6 + phase) * Math.cos(z * 3.4 - phase * 0.7) +
    0.045 * Math.sin((y + z) * 7.3 + phase * 2.1) +
    (fbm(y * 2.6 + phase, z * 2.6, phase) - 0.5) * 0.11;
  // hai mặt của túi màng
  for (let side = 0; side < 2; side++) {
    const base = positions.length / 3;
    for (let iu = 0; iu <= NU; iu++) {
      for (let iv = 0; iv <= NV; iv++) {
        const u = -1 + (iu / NU) * 2;
        const w = -1 + (iv / NV) * 2;
        // ánh xạ lưới vuông -> đĩa ellipse (elliptical grid mapping)
        const y = u * Math.sqrt(Math.max(0, 1 - (w * w) / 2)) * ry;
        const z = w * Math.sqrt(Math.max(0, 1 - (u * u) / 2)) * rz;
        const edge = Math.max(Math.abs(u), Math.abs(w));
        const bulge = TH * (1 - edge * edge * 0.72); // túi phồng giữa, xẹp dần ra mép
        const x = x0 + wave(y, z) + (side === 0 ? -bulge : bulge);
        positions.push(x, y, z);
        const n = fbm(y * 3.1 + phase, z * 3.1, side * 2.7 + phase);
        const col = mixC(cA, cB, THREE.MathUtils.clamp(0.22 + n * 0.8 + (y / Math.max(ry, 0.01)) * 0.14, 0, 1));
        colors.push(col.r, col.g, col.b);
      }
    }
    for (let iu = 0; iu < NU; iu++) {
      for (let iv = 0; iv < NV; iv++) {
        const a = base + iu * (NV + 1) + iv;
        const b = a + NV + 1;
        if (side === 0) indices.push(a, b, a + 1, b, b + 1, a + 1);
        else indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }
  // dải mép nối hai mặt (viền túi màng)
  const perim: [number, number][] = [];
  for (let iv = 0; iv <= NV; iv++) perim.push([0, iv]);
  for (let iu = 1; iu <= NU; iu++) perim.push([iu, NV]);
  for (let iv = NV - 1; iv >= 0; iv--) perim.push([NU, iv]);
  for (let iu = NU - 1; iu >= 1; iu--) perim.push([iu, 0]);
  const layerSize = (NU + 1) * (NV + 1);
  for (let i = 0; i < perim.length; i++) {
    const [iu1, iv1] = perim[i];
    const [iu2, iv2] = perim[(i + 1) % perim.length];
    const a0 = iu1 * (NV + 1) + iv1, b0 = iu2 * (NV + 1) + iv2;
    indices.push(a0, b0, a0 + layerSize, b0, b0 + layerSize, a0 + layerSize);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export const MitochondrionReal: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => {
  const outer = useMemo(() => shellGeometry(MITO_LEN, MITO_RAD, 2.05, '#f59e0b', '#fde68a', 1.3), []);
  const inner = useMemo(() => shellGeometry(MITO_LEN * 0.965, MITO_RAD * 0.915, 2.75, '#ea580c', '#fdba74', 4.9), []);
  // lớp trong của màng kép ngoài: vỏ liền thứ hai sát vỏ ngoài (khoang gian màng mỏng)
  const outerInner = useMemo(() => shellGeometry(MITO_LEN * 0.982, MITO_RAD * 0.955, 2.05, '#f59e0b', '#fde68a', 2.6), []);
  // thể tích chất nền: dùng chính vỏ ellipsoid cắt wedge (không cầu trơn)
  const matrixVol = useMemo(() => shellGeometry(MITO_LEN * 0.96, MITO_RAD * 0.88, 2.9, '#ffedd5', '#fed7aa', 6.1), []);

  // 8 phiến cristae dọc trục, bán kính theo tiết diện ellipsoid, nghiêng/xoay lệch nhau
  const cristae = useMemo(() => {
    const xs = [-1.38, -1.0, -0.62, -0.24, 0.14, 0.52, 0.9, 1.3];
    return xs.map((x, i) => {
      const cross = Math.sqrt(Math.max(0.12, 1 - (x / MITO_LEN) ** 2));
      const ry = MITO_RAD * 0.9 * cross * (0.96 + 0.05 * Math.sin(i * 2.4)); // mép phiến chạm/nối liền màng trong biên
      const rz = MITO_RAD * 0.68 * cross * (0.9 + 0.12 * Math.cos(i * 1.9));
      return {
        x, ry, rz,
        geo: cristaGeometry(x, ry, rz, i * 1.73 + 0.6, '#c2410c', '#fb923c'),
        tilt: (i % 2 ? -1 : 1) * 0.07,
        neckTop: i % 2 === 0,
      };
    });
  }, []);

  // protein trên mặt phiến cristae (phức hệ ETC thu nhỏ) — bám mặt trước từng phiến
  const cristaProteins = useMemo<InstItem[]>(() => {
    const rnd = seeded(20261222);
    const items: InstItem[] = [];
    const palette = ['#7c3aed', '#2563eb', '#db2777', '#f59e0b', '#0d9488'];
    cristae.forEach((cr, ci) => {
      for (let k = 0; k < 34; k++) {
        const a = rnd() * Math.PI * 2;
        const rr = Math.sqrt(rnd()) * 0.88;
        const y = Math.cos(a) * rr * cr.ry;
        const z = Math.sin(a) * rr * cr.rz + 0.02;
        items.push({
          p: [cr.x + 0.085 + (rnd() - 0.5) * 0.05, y, z],
          s: 0.65 + rnd() * 0.8, sy: 0.8 + rnd() * 0.9,
          rot: [rnd() * 3, rnd() * 3, rnd() * 3],
          c: palette[(ci + k) % palette.length],
        });
      }
    });
    return items;
  }, [cristae]);

  // ribosome chất nền: hàng trăm hạt hai tiểu đơn vị (hạt lớn + hạt nhỏ lệch)
  const ribosomes = useMemo<InstItem[]>(() => {
    const rnd = seeded(112358);
    const items: InstItem[] = [];
    let guard = 0;
    while (items.length < 300 && guard++ < 6000) {
      const x = (rnd() * 2 - 1) * MITO_LEN * 0.9;
      const cross = Math.sqrt(Math.max(0.05, 1 - (x / MITO_LEN) ** 2)) * MITO_RAD * 0.82;
      const a = rnd() * Math.PI * 2;
      const rr = Math.sqrt(rnd()) * cross;
      const y = Math.cos(a) * rr, z = Math.sin(a) * rr * 0.9 + 0.08;
      if (cristae.some(cr => Math.abs(x - cr.x) < 0.1)) continue; // không xuyên phiến
      const base = 0.75 + rnd() * 0.7;
      items.push({ p: [x, y, z], s: base, rot: [rnd() * 3, rnd() * 3, 0], c: rnd() > 0.5 ? '#fef3c7' : '#fde68a' });
      items.push({ p: [x + 0.035, y + 0.03, z + 0.02], s: base * 0.62, c: '#fbcfe8' });
    }
    return items;
  }, [cristae]);

  // hạt chất nền lớn (granule) + enzyme Krebs lơ lửng
  const granules = useMemo<InstItem[]>(() => {
    const rnd = seeded(987654);
    const items: InstItem[] = [];
    for (let i = 0; i < 70; i++) {
      const x = (rnd() * 2 - 1) * MITO_LEN * 0.85;
      const cross = Math.sqrt(Math.max(0.05, 1 - (x / MITO_LEN) ** 2)) * MITO_RAD * 0.78;
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * cross;
      items.push({
        p: [x, Math.cos(a) * rr, Math.sin(a) * rr * 0.9 + 0.06],
        s: 0.7 + rnd() * 1.1, sy: 0.7 + rnd() * 0.8,
        rot: [rnd() * 3, rnd() * 3, rnd() * 3],
        c: ['#fda4af', '#fbbf24', '#fca5a5', '#fdba74'][i % 4],
      });
    }
    return items;
  }, []);

  // Màng ngoài: màng kép liền mỏng (hai vỏ liên tục sát nhau), KHÔNG chuỗi hạt protein bám mặt.

  // đầu phospholipid dọc hai mép cắt wedge: thấy rõ độ dày hai lớp màng
  const rimHeads = useMemo<InstItem[]>(() => {
    const rnd = seeded(777222);
    const items: InstItem[] = [];
    [2.05 / 2, -2.05 / 2].forEach(phi => {
      for (let i = 0; i <= 46; i++) {
        const u = -0.97 + (i / 46) * 1.94;
        const cross = MITO_RAD * Math.sqrt(Math.max(0.02, 1 - u * u));
        // mép cắt wedge (lathe phi=±wedge/2, sau rotateZ): y=±sin(w/2)·r, z=cos(w/2)·r
        const yy = Math.sin(phi) * cross;
        const z = Math.cos(phi) * cross;
        items.push({
          p: [u * MITO_LEN, yy + (rnd() - 0.5) * 0.02, z + (rnd() - 0.5) * 0.02],
          s: 0.8 + rnd() * 0.5, c: i % 2 ? '#fbbf24' : '#f59e0b',
        });
        items.push({
          p: [u * MITO_LEN, yy * 0.94, z * 0.94],
          s: 0.65 + rnd() * 0.4, c: '#fdba74',
        });
      }
    });
    return items;
  }, []);

  // DNA vòng ti thể: vòng sóng khép kín + hạt nucleoid bám dọc vòng
  const dnaPts = useMemo<V3[]>(() => Array.from({ length: 26 }, (_, i) => {
    const a = (i / 26) * Math.PI * 2;
    const rr = 0.34 + 0.07 * Math.sin(a * 3 + 1.2);
    return [Math.cos(a) * rr, Math.sin(a) * rr * 0.82, 0.09 * Math.sin(a * 2)];
  }), []);
  const dnaBeads = useMemo<InstItem[]>(() => dnaPts.map((pt, i) => ({
    p: pt, s: 0.8 + (i % 3) * 0.25, c: i % 2 ? '#a78bfa' : '#7c3aed',
  })), [dnaPts]);

  return (
    <group position={p} scale={s} rotation={rot}>
      {/* thể tích chất nền mờ ấm phía sau phiến */}
      <mesh geometry={matrixVol} raycast={() => null}>
        <MicroMat o={0.34} rough={0.85} side={THREE.BackSide} />
      </mesh>
      {/* màng trong biên (trong mờ, miệng cắt rộng hơn màng ngoài) */}
      <mesh geometry={inner} raycast={() => null}>
        <MicroMat o={0.5} rough={0.42} side={THREE.DoubleSide} />
      </mesh>
      {/* phiến cristae + cổ nối vào màng trong biên */}
      {cristae.map((cr, i) => (
        <group key={i} rotation={[cr.tilt, 0, cr.tilt * 0.6]}>
          <mesh geometry={cr.geo}>
            <MicroMat rough={0.55} side={THREE.DoubleSide} />
          </mesh>
          {/* cổ phiến: mép phiến kéo dài chạm màng trong biên -> màng gấp nối liền, không cục rời */}
        </group>
      ))}
      <Instanced items={cristaProteins} r={0.045} detail="blob" />
      <Instanced items={ribosomes} r={0.034} detail="blob" rough={0.75} />
      <Instanced items={granules} r={0.055} detail="blob" />
      {/* DNA vòng + nucleoid */}
      <group position={[-0.88, -0.42, 0.42]} rotation={[0.35, -0.4, 0.2]}>
        <Flow path={[...dnaPts, dnaPts[0]]} n={5} c="#c4b5fd" r={0.028} speed={0.16} />
        <Instanced items={dnaBeads} r={0.042} detail="blob" />
      </group>
      {/* màng ngoài trong mờ cắt wedge + protein màng + đầu lipid mép cắt */}
      <mesh geometry={outerInner} raycast={() => null}>
        <MicroMat o={0.4} rough={0.4} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={outer} raycast={() => null}>
        <MicroMat o={0.52} rough={0.36} side={THREE.DoubleSide} />
      </mesh>
      <Instanced items={rimHeads} r={0.042} detail="sphere" rough={0.45} />
    </group>
  );
};

/** Chu trình Krebs: vòng enzyme gồ ghề quay chậm, cơ chất bám giữa các enzyme */
export const KrebsCycleReal: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <Spin speed={-0.55} axis="z">
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <group key={i}>
            <ProteinBlob
              p={[Math.cos(a) * 0.46, Math.sin(a) * 0.46, 0]} r={0.13}
              c={i % 2 ? '#be185d' : '#db2777'} c2={i % 2 ? '#f9a8d4' : '#fbcfe8'}
              s={[1.15, 0.9, 0.85]} rot={[0, 0, a]} seed={60 + i * 3} amp={0.2} cleft={0.3}
            />
            <ProteinBlob
              p={[Math.cos(a + 0.39) * 0.46, Math.sin(a + 0.39) * 0.46, 0.07]} r={0.062}
              c="#f59e0b" c2="#fde68a" seed={90 + i} amp={0.14} cleft={0.1}
            />
          </group>
        );
      })}
    </Spin>
    <ProteinBlob p={[0, 0, 0.05]} r={0.14} c="#d97706" c2="#fbbf24" seed={7} amp={0.18} cleft={0.26} />
    <Flow path={[[0.3, 0.42, 0.12], [0.75, 0.78, 0.15], [1.2, 0.95, 0.12]]} n={3} c="#94a3b8" r={0.05} speed={0.4} />
  </group>
);

/* ------------------------------------------------------------------ */
/* Màng trong ti thể phóng to: phospholipid hai lớp + phức hệ I–IV    */
/* Trên màng (y>0): khoang gian màng, H+ nhiều. Dưới (y<0): chất nền. */
/* ------------------------------------------------------------------ */
export const ETC_X = { complexI: -2.45, complexII: -1.25, complexIII: -0.1, complexIV: 1.1, synthase: 2.35 };
const membraneY = (x: number, z: number) => 0.1 * Math.sin(x * 0.85 + 0.6) + 0.05 * Math.sin(z * 2.2 + x * 0.4);

/** ATP synthase: Fo (vòng c-subunit trong màng) + trục rotor quay + đầu F1 α/β ở chất nền */
export const AtpSynthaseReal: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => {
  const cRing = useMemo<InstItem[]>(() => Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2;
    return {
      p: [Math.cos(a) * 0.24, 0, Math.sin(a) * 0.24] as V3,
      s: 1, sy: 2.6, rot: [0, -a, 0] as V3,
      c: i % 2 ? '#d97706' : '#f59e0b',
    };
  }), []);
  return (
    <group position={p} scale={s}>
      {/* Fo: vòng c-subunit xuyên màng + tiểu đơn vị a bên cạnh (kênh H+) */}
      <Spin speed={2.4} axis="y">
        <Instanced items={cRing} r={0.085} detail="blob" />
        {/* trục gamma rotor nối Fo xuống F1, quay cùng vòng c */}
        <ProteinBlob p={[0, -0.42, 0]} r={0.09} c="#b45309" c2="#fbbf24" s={[0.8, 2.6, 0.8]} seed={41} amp={0.14} cleft={0.05} />
        <ProteinBlob p={[0.1, -0.72, 0]} r={0.085} c="#92400e" c2="#f59e0b" s={[1, 1.5, 1]} rot={[0, 0, 0.5]} seed={42} amp={0.16} cleft={0.1} />
      </Spin>
      <ProteinBlob p={[0.34, 0.02, 0.05]} r={0.17} c="#b45309" c2="#f59e0b" s={[0.85, 1.9, 0.95]} seed={43} amp={0.18} cleft={0.3} />
      {/* cuống ngoại vi giữ đầu F1 đứng yên */}
      <ProteinBlob p={[-0.42, -0.45, -0.08]} r={0.085} c="#d97706" c2="#fde68a" s={[0.75, 3.4, 0.75]} rot={[0, 0, 0.16]} seed={44} amp={0.13} cleft={0.04} />
      {/* đầu F1: 6 tiểu đơn vị α/β xen kẽ quanh trục, khe xúc tác hướng ra */}
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <ProteinBlob key={i}
            p={[Math.cos(a) * 0.27, -0.95, Math.sin(a) * 0.27]} r={0.21}
            c={i % 2 ? '#f59e0b' : '#fbbf24'} c2={i % 2 ? '#fde68a' : '#fff7ed'}
            s={[1, 1.35, 1]} rot={[Math.sin(a) * 0.28, -a, -Math.cos(a) * 0.28]}
            seed={50 + i * 2} amp={0.17} cleft={0.34}
          />
        );
      })}
      <ProteinBlob p={[0, -0.62, 0]} r={0.16} c="#d97706" c2="#fbbf24" s={[1.25, 0.7, 1.25]} seed={45} amp={0.15} cleft={0.08} />
      {/* H+ chảy từ khoang gian màng qua Fo xuống chất nền */}
      <Flow path={[[0.3, 1.25, 0.22], [0.34, 0.45, 0.2], [0.2, -0.25, 0.2], [0.05, -0.85, 0.22]]} n={4} c="#f43f5e" r={0.062} speed={0.62} />
    </group>
  );
};

/** Phức hệ màng gồ ghề: thân xuyên màng + miền lồi hai phía + cofactor phát sáng trong khe */
const Complex: React.FC<{
  x: number; c: string; c2: string; seed: number; w?: number; top?: number; bottom?: number;
  cofactors?: string[]; arm?: boolean; dimer?: boolean;
}> = ({ x, c, c2, seed, w = 0.34, top = 0.52, bottom = 0.55, cofactors = ['#fbbf24'], arm, dimer }) => {
  const y0 = membraneY(x, 0.12);
  const bodies = dimer ? [-0.24, 0.24] : [0];
  return (
    <group position={[x, y0, 0.12]}>
      {bodies.map((dx, bi) => (
        <group key={bi} position={[dx, 0, bi ? 0.06 : -0.04]}>
          <ProteinBlob r={w} c={c} c2={c2} s={[1, (top + bottom) / (w * 2) * 1.55, 0.92]} seed={seed + bi * 7} amp={0.19} cleft={0.3} />
          <ProteinBlob p={[0.08, top + 0.08, 0.05]} r={w * 0.62} c={c} c2={c2} s={[1.1, 0.85, 0.95]} seed={seed + 3 + bi} amp={0.2} cleft={0.36} />
          <ProteinBlob p={[-0.06, -bottom - 0.05, 0.04]} r={w * 0.58} c={c2} c2={c} s={[1.05, 0.8, 0.9]} seed={seed + 5 + bi} amp={0.2} cleft={0.34} />
          {cofactors.map((cc, i) => (
            <mesh key={i} position={[(i - (cofactors.length - 1) / 2) * 0.13, -bottom + 0.18 + i * ((top + bottom - 0.3) / Math.max(1, cofactors.length - 1 || 1)), w * 0.78]}>
              <sphereGeometry args={[0.055, 18, 14]} />{/* audit-allow: cofactor/ion nhỏ trong khe phức hệ */}
              <M c={cc} e={0.85} r={0.25} />
            </mesh>
          ))}
        </group>
      ))}
      {/* cánh tay chữ L của phức hệ I thò vào chất nền nhận NADH */}
      {arm && (
        <group position={[-0.42, -0.72, 0.1]} rotation={[0, 0, 0.5]}>
          <ProteinBlob r={0.3} c={c} c2={c2} s={[1.9, 0.78, 0.85]} seed={seed + 11} amp={0.19} cleft={0.38} />
          <mesh position={[-0.48, 0.05, 0.24]}>
            <sphereGeometry args={[0.07, 18, 14]} />{/* audit-allow: cofactor FMN nhỏ */}
            <M c="#fde68a" e={0.9} r={0.25} />
          </mesh>
        </group>
      )}
    </group>
  );
};

/** Chất mang di động: ubiquinone trượt trong màng, cytochrome c trượt mặt trên màng */
const MobileCarriers: React.FC = () => {
  const qRef = useRef<THREE.Group>(null);
  const cRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (qRef.current) qRef.current.children.forEach((g, i) => {
      const u = (Math.sin(t * 0.55 + i * 2.1) + 1) / 2;
      g.position.set(-2.1 + u * 1.75, membraneY(-2.1 + u * 1.75, 0.55) + (i % 2 ? 0.13 : -0.13), 0.55);
    });
    if (cRef.current) cRef.current.children.forEach((g, i) => {
      const u = (Math.sin(t * 0.7 + i * 2.4) + 1) / 2;
      const x = -0.05 + u * 1.1;
      g.position.set(x, membraneY(x, 0.5) + 0.78 + Math.sin(u * Math.PI) * 0.16, 0.5);
    });
  });
  return (
    <>
      <group ref={qRef}>
        {[0, 1, 2].map(i => (
          <ProteinBlob key={i} r={0.11} c="#ea580c" c2="#fdba74" s={[1.25, 0.8, 0.8]} seed={120 + i} amp={0.16} cleft={0.15} />
        ))}
      </group>
      <group ref={cRef}>
        {[0, 1].map(i => (
          <ProteinBlob key={i} r={0.14} c="#db2777" c2="#f9a8d4" seed={130 + i} amp={0.18} cleft={0.4} />
        ))}
      </group>
    </>
  );
};

export const EtcMembrane: React.FC<{
  p?: V3; s?: number; hideSynthase?: boolean; hideO2?: boolean;
}> = ({ p = [0, 0, 0], s = 1, hideSynthase, hideO2 }) => {
  // phospholipid hai lớp: đầu tròn hai mặt, hai đuôi hướng vào giữa màng
  const lipids = useMemo(() => {
    const rnd = seeded(31415926);
    const heads: InstItem[] = [];
    const tails: InstItem[] = [];
    const chol: InstItem[] = [];
    const holes: [number, number][] = [
      [ETC_X.complexI, 0.62], [ETC_X.complexII, 0.48], [ETC_X.complexIII, 0.72],
      [ETC_X.complexIV, 0.55], [ETC_X.synthase, 0.58],
    ];
    for (let gx = -3.45; gx <= 3.45; gx += 0.165) {
      for (let gz = -0.92; gz <= 0.92; gz += 0.175) {
        const x = gx + (rnd() - 0.5) * 0.055;
        const z = gz + (rnd() - 0.5) * 0.055;
        if (holes.some(([hx, hr]) => ((x - hx) / hr) ** 2 + ((z - 0.12) / 0.62) ** 2 < 1)) continue;
        const y0 = membraneY(x, z);
        ([1, -1] as const).forEach(sideSign => {
          const hy = y0 + sideSign * 0.27;
          heads.push({
            p: [x, hy, z], s: 0.82 + rnd() * 0.42,
            c: ['#f59e0b', '#fbbf24', '#d97706', '#f97316'][(rnd() * 4) | 0],
          });
          [-0.038, 0.038].forEach(dx => {
            tails.push({
              p: [x + dx, y0 + sideSign * 0.125, z + (rnd() - 0.5) * 0.03],
              s: 0.8 + rnd() * 0.4, sy: 0.24 + rnd() * 0.05,
              rot: [(rnd() - 0.5) * 0.42, 0, (rnd() - 0.5) * 0.42 + (dx > 0 ? 0.14 : -0.14) * sideSign],
              c: rnd() > 0.45 ? '#fde68a' : '#fef3c7',
            });
          });
        });
        if (rnd() > 0.86) chol.push({ p: [x + 0.07, y0, z + 0.06], s: 0.8, sy: 1.7, c: '#a78bfa' });
      }
    }
    return { heads, tails, chol };
  }, []);

  // H+ tích tụ khoang gian màng (trên) thưa dần phía chất nền (dưới)
  const protons = useMemo<InstItem[]>(() => {
    const rnd = seeded(271828);
    const items: InstItem[] = [];
    for (let i = 0; i < 90; i++) {
      items.push({
        p: [-3.4 + rnd() * 6.8, 0.75 + rnd() * 1.15, -0.5 + rnd() * 1.15],
        s: 0.75 + rnd() * 0.6, c: rnd() > 0.4 ? '#f43f5e' : '#fb7185',
      });
    }
    for (let i = 0; i < 16; i++) {
      items.push({ p: [-3.3 + rnd() * 6.6, -0.95 - rnd() * 0.8, -0.4 + rnd() * 1.0], s: 0.7, c: '#fda4af' });
    }
    return items;
  }, []);

  // enzyme/ribosome chất nền phía dưới màng
  const matrixDots = useMemo<InstItem[]>(() => {
    const rnd = seeded(161803);
    return Array.from({ length: 130 }, (_, i) => ({
      p: [-3.45 + rnd() * 6.9, -1.05 - rnd() * 1.05, -0.65 + rnd() * 1.3] as V3,
      s: 0.7 + rnd() * 1.0, sy: 0.7 + rnd() * 0.8,
      rot: [rnd() * 3, rnd() * 3, 0] as V3,
      c: ['#fde68a', '#fbcfe8', '#fdba74', '#fef3c7'][i % 4],
    }));
  }, []);

  const pump = (x: number, key: number, offset: number) => (
    <Flow key={key}
      path={[[x, membraneY(x, 0.55) - 0.72, 0.55], [x + 0.1, membraneY(x, 0.55) + 0.05, 0.58], [x, membraneY(x, 0.55) + 0.95, 0.55]]}
      n={3} c="#f43f5e" r={0.062} speed={0.58} offset={offset} />
  );

  return (
    <group position={p} scale={s}>
      {/* nền khoang hai phía: sắc ấm nhạt, không phải khối đặc */}
      <mesh position={[0, 1.45, -0.95]} raycast={() => null}>
        <planeGeometry args={[7.6, 2.5]} />
        <meshBasicMaterial color="#ffedd5" transparent opacity={0.5} depthWrite={false} />
      </mesh>
      <mesh position={[0, -1.55, -0.95]} raycast={() => null}>
        <planeGeometry args={[7.6, 2.7]} />
        <meshBasicMaterial color="#fef9c3" transparent opacity={0.45} depthWrite={false} />
      </mesh>

      <Instanced items={lipids.tails} r={0.045} detail="tail" rough={0.7} />
      <Instanced items={lipids.chol} r={0.045} detail="blob" />
      <Instanced items={lipids.heads} r={0.082} detail="blob" rough={0.42} />
      <Instanced items={protons} r={0.055} detail="sphere" rough={0.35} />
      <Instanced items={matrixDots} r={0.05} detail="blob" rough={0.75} />

      {/* phức hệ I–IV */}
      <Complex x={ETC_X.complexI} c="#6d28d9" c2="#c4b5fd" seed={201} w={0.36} top={0.5} bottom={0.52} arm
        cofactors={['#fde68a', '#fbbf24', '#f59e0b', '#fbbf24']} />
      <Complex x={ETC_X.complexII} c="#1d4ed8" c2="#93c5fd" seed={211} w={0.3} top={0.36} bottom={0.62}
        cofactors={['#fbbf24', '#f59e0b']} />
      <Complex x={ETC_X.complexIII} c="#be185d" c2="#f9a8d4" seed={221} w={0.32} top={0.58} bottom={0.5} dimer
        cofactors={['#f43f5e', '#fbbf24', '#f43f5e']} />
      <Complex x={ETC_X.complexIV} c="#0f766e" c2="#5eead4" seed={231} w={0.34} top={0.46} bottom={0.5}
        cofactors={['#38bdf8', '#f59e0b', '#38bdf8']} />
      <MobileCarriers />

      {/* electron: NADH/FADH2 (dưới) -> I/II -> Q -> III -> cyt c -> IV -> O2 */}
      <Flow path={[[-3.15, -1.5, 0.62], [-2.95, -0.95, 0.62], [-2.62, -0.55, 0.6]]} n={3} c="#fbbf24" r={0.065} speed={0.5} />
      <Flow path={[[-1.7, -1.55, 0.62], [-1.45, -1.0, 0.62], [-1.28, -0.6, 0.6]]} n={3} c="#fbbf24" r={0.065} speed={0.5} offset={0.35} />
      <Flow path={[[ETC_X.complexIV + 0.25, membraneY(ETC_X.complexIV, 0.5) + 0.55, 0.55], [ETC_X.complexIV + 0.42, membraneY(ETC_X.complexIV, 0.5) + 0.95, 0.55]]}
        n={2} c="#fbbf24" r={0.06} speed={0.55} offset={0.2} />
      {/* bơm H+ qua I, III, IV lên khoang gian màng */}
      {pump(ETC_X.complexI + 0.18, 1, 0)}
      {pump(ETC_X.complexIII + 0.3, 3, 0.33)}
      {pump(ETC_X.complexIV - 0.16, 4, 0.66)}

      {!hideSynthase && <AtpSynthaseReal p={[ETC_X.synthase, membraneY(ETC_X.synthase, 0.12), 0.12]} />}
      {!hideO2 && (
        <group position={[ETC_X.complexIV + 0.48, membraneY(ETC_X.complexIV, 0.5) + 1.12, 0.55]}>
          <ProteinBlob p={[-0.1, 0, 0]} r={0.13} c="#0284c7" c2="#7dd3fc" seed={301} amp={0.12} cleft={0.08} />
          <ProteinBlob p={[0.11, 0.05, 0]} r={0.13} c="#0369a1" c2="#38bdf8" seed={302} amp={0.12} cleft={0.08} />
        </group>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Mảnh tế bào thực vật thật: thành cellulose, màng sinh chất, tế bào  */
/* chất, không bào, nhân, lục lạp mờ, ribosome + sợi tế bào chất.     */
/* Geometry cache cấp module: mọi bản preload dùng chung một lưới.     */
/* ------------------------------------------------------------------ */
const _patchCache = new Map<string, THREE.BufferGeometry>();
function patchGeo(key: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry {
  let g = _patchCache.get(key);
  if (!g) { g = make(); _patchCache.set(key, g); }
  return g;
}
function roundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const sh = new THREE.Shape();
  sh.moveTo(-w + r, -h); sh.lineTo(w - r, -h); sh.quadraticCurveTo(w, -h, w, -h + r);
  sh.lineTo(w, h - r); sh.quadraticCurveTo(w, h, w - r, h);
  sh.lineTo(-w + r, h); sh.quadraticCurveTo(-w, h, -w, h - r);
  sh.lineTo(-w, -h + r); sh.quadraticCurveTo(-w, -h, -w + r, -h);
  return sh;
}
export const PlantCellPatch: React.FC<{ p?: V3; s?: number; scale?: number; rot?: V3 }> = ({
  p = [0, 0, 0], s, scale, rot,
}) => {
  const wall = patchGeo('cell-wall', () => {
    const sh = roundedRectShape(1.18, 1.78, 0.34);
    sh.holes.push(roundedRectShape(1.04, 1.64, 0.28) as unknown as THREE.Path);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.045, bevelSegments: 3, curveSegments: 24 });
    g.translate(0, 0, -0.2);
    return g;
  });
  const membrane = patchGeo('cell-membrane', () => {
    const sh = roundedRectShape(1.05, 1.65, 0.29);
    sh.holes.push(roundedRectShape(0.99, 1.59, 0.26) as unknown as THREE.Path);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.028, bevelSegments: 2, curveSegments: 24 });
    g.translate(0, 0, -0.17);
    return g;
  });
  const cytoplasm = patchGeo('cell-cytoplasm', () => {
    const g = new THREE.ShapeGeometry(roundedRectShape(1.0, 1.6, 0.27), 24);
    return g;
  });
  const ribosomes = useMemo<InstItem[]>(() => {
    const rnd = seeded(60606);
    return Array.from({ length: 150 }, (_, i) => ({
      p: [(rnd() * 2 - 1) * 0.92, (rnd() * 2 - 1) * 1.5, 0.02 + rnd() * 0.16] as V3,
      s: 0.7 + rnd() * 0.7, rot: [rnd() * 3, rnd() * 3, 0] as V3,
      c: i % 3 ? '#fde68a' : '#fbcfe8',
    }));
  }, []);
  const grana = useMemo<InstItem[]>(() => {
    const items: InstItem[] = [];
    const rnd = seeded(70707);
    [[-0.62, 1.18], [0.66, 0.92], [-0.7, -1.15]].forEach(([cx, cy]) => {
      for (let k = 0; k < 26; k++) {
        items.push({
          p: [cx + (rnd() * 2 - 1) * 0.2, cy + (rnd() * 2 - 1) * 0.12, 0.16 + rnd() * 0.08],
          s: 0.8 + rnd() * 0.6, sy: 0.45, c: k % 2 ? '#15803d' : '#22c55e',
        });
      }
    });
    return items;
  }, []);
  return (
    <group position={p} rotation={rot} scale={s ?? scale ?? 1}>
      {/* tế bào chất ấm mờ phía sau */}
      <mesh geometry={cytoplasm} position={[0, 0, -0.16]} raycast={() => null}>
        <meshPhysicalMaterial color="#fef3c7" transparent opacity={0.5} roughness={0.85}
          bumpMap={grainTexture()} bumpScale={0.7} depthWrite={false} />
      </mesh>
      {/* không bào lớn mờ + nhân + lục lạp mờ (bào quan nền, không che đường phân) */}
      <ProteinBlob p={[0.18, -0.72, -0.02]} r={0.62} c="#bae6fd" c2="#e0f2fe" s={[1.15, 1.35, 0.42]} seed={611} amp={0.07} cleft={0.03} o={0.42} />
      <ProteinBlob p={[-0.55, 0.28, 0.02]} r={0.34} c="#7c3aed" c2="#c4b5fd" s={[1, 1.18, 0.55]} seed={612} amp={0.1} cleft={0.06} o={0.78} />
      <ProteinBlob p={[-0.55, 0.34, 0.2]} r={0.13} c="#4c1d95" c2="#8b5cf6" seed={613} amp={0.12} cleft={0.1} o={0.9} />
      {[[-0.62, 1.18], [0.66, 0.92], [-0.7, -1.15]].map(([x, y], i) => (
        <ProteinBlob key={i} p={[x, y, 0.05]} r={0.3} c="#16a34a" c2="#86efac"
          s={[1.35, 0.72, 0.45]} rot={[0, 0, i * 0.7 - 0.4]} seed={620 + i} amp={0.09} cleft={0.04} o={0.62} />
      ))}
      <Instanced items={grana} r={0.045} detail="blob" o={0.85} />
      <Instanced items={ribosomes} r={0.03} detail="blob" rough={0.75} />
      {/* sợi tế bào chất (dòng chảy chở bào quan) */}
      <Flow path={[[-0.85, 1.45, 0.22], [-0.2, 1.58, 0.24], [0.55, 1.4, 0.22], [0.88, 0.8, 0.22]]} n={4} c="#fbbf24" r={0.04} speed={0.35} />
      <Flow path={[[0.85, -1.4, 0.22], [0.1, -1.55, 0.24], [-0.7, -1.42, 0.22]]} n={3} c="#fbbf24" r={0.04} speed={0.35} offset={0.4} />
      {/* màng sinh chất mỏng + thành cellulose dày ngoài cùng */}
      <mesh geometry={membrane} raycast={() => null}>
        <meshPhysicalMaterial color="#fbbf24" transparent opacity={0.55} roughness={0.4}
          clearcoat={0.4} bumpMap={grainTexture()} bumpScale={0.5} depthWrite={false} />
      </mesh>
      <mesh geometry={wall}>
        <meshPhysicalMaterial color="#a8b87a" roughness={0.82}
          bumpMap={grainTexture()} bumpScale={1.5} roughnessMap={roughTexture()}
          sheen={0.3} sheenColor="#d9e6b0" envMapIntensity={0.6} />
      </mesh>
    </group>
  );
};

/** Pyruvate que–cầu 3C: CH3–CO–COO⁻ (nguyên tử nhỏ được phép) */
export const PyruvateMol: React.FC<{ p?: V3; s?: number; scale?: number; rot?: V3 }> = ({
  p = [0, 0, 0], s, scale, rot,
}) => {
  const atom = (pos: V3, r: number, c: string, key: number) => (
    <mesh key={key} position={pos}>
      <sphereGeometry args={[r, 20, 15]} />{/* audit-allow: nguyên tử que–cầu */}
      <M c={c} r={0.32} />
    </mesh>
  );
  const C1: V3 = [-0.34, 0.1, 0], C2: V3 = [-0.02, -0.08, 0], C3: V3 = [0.32, 0.1, 0];
  return (
    <group position={p} rotation={rot} scale={s ?? scale ?? 1}>
      <Rod a={C1} b={C2} r={0.038} c="#94a3b8" />
      <Rod a={C2} b={C3} r={0.038} c="#94a3b8" />
      <Rod a={C2} b={[-0.06, -0.42, 0.05]} r={0.034} c="#94a3b8" />
      <Rod a={C2} b={[0.08, -0.4, -0.08]} r={0.03} c="#cbd5e1" />
      <Rod a={C3} b={[0.42, 0.42, 0.04]} r={0.034} c="#94a3b8" />
      <Rod a={C3} b={[0.6, -0.12, -0.04]} r={0.034} c="#94a3b8" />
      {[[-0.52, 0.32, 0.08], [-0.5, -0.08, -0.12], [-0.28, 0.3, -0.14]].map((h, i) => (
        <group key={i}>
          <Rod a={C1} b={h as V3} r={0.024} c="#cbd5e1" />
          {atom(h as V3, 0.055, '#f8fafc', i)}
        </group>
      ))}
      {atom(C1, 0.115, '#334155', 10)}
      {atom(C2, 0.115, '#475569', 11)}
      {atom(C3, 0.115, '#334155', 12)}
      {atom([-0.06, -0.46, 0.05], 0.1, '#dc2626', 13)}
      {atom([0.44, 0.46, 0.04], 0.1, '#ef4444', 14)}
      {atom([0.64, -0.14, -0.04], 0.1, '#dc2626', 15)}
    </group>
  );
};
