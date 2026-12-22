/**
 * Kit cụm 1 đợt 3 (b11_m12 miễn dịch · b11_m13 bài tiết/cân bằng nội môi ·
 * b11_m14 khái quát cảm ứng): cơ quan GLB thật + hình học thủ công chân thực.
 *
 * GLB (public/models/c1c-*.glb.b64) — Human Reference Atlas, 3D Reference
 * Object Library (HuBMAP Consortium), giấy phép CC BY 4.0 (badge License
 * trong README repo gốc hubmapconsortium/ccf-3d-reference-object-library):
 * - c1c-urinary.glb.b64 (389 KB): VH_Male/v1.2/VH_M_Kidney_L.glb
 *   (1.536.532 byte, 83.692 tam giác: vỏ bao, rốn thận, cột thận, vỏ ngoài,
 *   9 tháp + 9 nhú thận) + VH_M_Ureter_L.glb (bể thận, đài lớn/nhỏ, niệu
 *   quản) + VH_M_Urinary_Bladder.glb (198.936 byte: vòm, cổ, tam giác,
 *   lỗ niệu quản) + VH_M_Pancreas.glb (đầu/cổ/thân/đuôi tuỵ). Cùng hệ toạ
 *   độ giải phẫu HRA nên chồng khít; gộp 1 file, lọc nút theo chế độ hiện.
 *   Lưu ý: file gộp chỉ giữ MỘT scene chứa cả 4 gốc — GLTFLoader dời nút
 *   sang scene cuối cùng tham chiếu nó, để nhiều scene sẽ mất bàng quang.
 * - c1c-eye.glb.b64 (202 KB): VH_Male/v1.2/VH_M_Eye_L.glb (9.610.816 byte,
 *   455.294 tam giác) giữ 6 nút: củng mạc, giác mạc, mống mắt, đồng tử,
 *   thể thuỷ tinh, hắc mạc. Võng mạc/màng mỏng bị simplify nuốt nên dựng
 *   thủ công (RetinaCup) kèm mạch máu + đĩa thị + dây thần kinh thị giác.
 * Xử lý glTF Transform 4.5.1: weld → simplify → prune/dedup → unpartition
 * → meshopt. Tổng 2 file b64 ≈ 0,59 MB (≤ 3 MB). Tải lười + cache một lần
 * qua OrganGLB của kit organ (mọi bản giai đoạn preload dùng chung).
 * Tai/não không có GLB HRA ở VH_Male/v1.2 (đã dò 404) nên dựng thủ
 * công: vành tai gấp nếp + ống tai + xương con + ốc tai xoắn + ống bán
 * khuyên; não hai bán cầu rãnh cuộn.
 * - c1c-endocrine.glb.b64 (247 KB): tuyến trên thận phải FMA15629
 *   (FJ3130) từ BodyParts3D 4.0 (isa_BP3D_4.0_obj_99.zip, đối chiếu
 *   isa_element_parts.txt; file còn chứa tuyến yên/vùng dưới đồi bản
 *   ISA nhưng bài 13 không dùng hai nút đó). Vùng dưới đồi + tuyến
 *   yên bài 13 dùng pituitary.glb.b64: STL FMA62008nsn + FMA13889
 *   cùng hệ toạ độ. Ghi nguồn đúng câu yêu cầu:
 *   "BodyParts3D, © The Database Center for Life Science licensed
 *   under CC Attribution 4.0 International". Đổi trục (x, z, −y),
 *   mm → m, mỗi tuyến căn tâm hộp bao, tính lại pháp tuyến mượt;
 *   hình học gốc giữ nguyên (tuyến trên thận lật gương khi đặt lên
 *   cực thận trái trong cảnh bài 13).
 *
 * Hình thủ công: lưới tham số dời đỉnh theo nhiễu fbm nhiều tầng + màu
 * đỉnh chuyển dần + bump hạt; ống một mạch liên tục (nephron, roi vi
 * khuẩn, sợi trục, ốc tai) dựng bằng loft bán kính/màu biến thiên dọc
 * trục — không khối nguyên thủy trơn thay vật thật. Mọi geometry/material
 * cache cấp module theo khoá: bản giai đoạn dựng sẵn dùng chung, chuyển
 * giai đoạn không tạo mới (chống khựng).
 */
import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { grainTexture } from '../engine';
import { OrganGLB, Loft, Membrane, tissueMaterial, OrganPartStyle } from './organ';
import { LeafReal, SoilBlock } from './plant';

export type V3 = [number, number, number];

/* ------------------------------------------------------------------ */
/* Nhiễu + cache                                                       */
/* ------------------------------------------------------------------ */
function hash3(x: number, y: number, z: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}
const smooth = (u: number) => u * u * (3 - 2 * u);
function vnoise(x: number, y: number, z: number): number {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = smooth(x - xi), yf = smooth(y - yi), zf = smooth(z - zi);
  const l = (a: number, b: number, u: number) => a + (b - a) * u;
  return l(
    l(l(hash3(xi, yi, zi), hash3(xi + 1, yi, zi), xf), l(hash3(xi, yi + 1, zi), hash3(xi + 1, yi + 1, zi), xf), yf),
    l(l(hash3(xi, yi, zi + 1), hash3(xi + 1, yi, zi + 1), xf), l(hash3(xi, yi + 1, zi + 1), hash3(xi + 1, yi + 1, zi + 1), xf), yf),
    zf,
  );
}
const fbm = (x: number, y: number, z: number) =>
  vnoise(x, y, z) * 0.52 + vnoise(x * 2.13 + 5.2, y * 2.13 + 1.3, z * 2.13 + 2.8) * 0.27 +
  vnoise(x * 4.41 + 9.1, y * 4.41 + 3.7, z * 4.41 + 7.4) * 0.14 +
  vnoise(x * 8.93 + 2.9, y * 8.93 + 8.3, z * 8.93 + 4.1) * 0.07;
export function rng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const mixC = (a: string, b: string, u: number) =>
  new THREE.Color(a).lerp(new THREE.Color(b), THREE.MathUtils.clamp(u, 0, 1));
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

const _geo = new Map<string, THREE.BufferGeometry>();
function geo(key: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry {
  let g = _geo.get(key);
  if (!g) { g = make(); _geo.set(key, g); }
  return g;
}
const _vmat = new Map<string, THREE.MeshPhysicalMaterial>();
/** Vật liệu màu đỉnh + bump hạt mịn, cache theo độ mờ/nhám */
function vmat(o = 1, rough = 0.52): THREE.MeshPhysicalMaterial {
  const key = `${o}|${rough}`;
  let m = _vmat.get(key);
  if (!m) {
    m = new THREE.MeshPhysicalMaterial({
      vertexColors: true, roughness: rough, metalness: 0,
      clearcoat: o < 1 ? 0.5 : 0.28, clearcoatRoughness: 0.45,
      sheen: 0.45, sheenRoughness: 0.7, sheenColor: '#fff7ed',
      bumpMap: grainTexture(), bumpScale: o < 1 ? 0.35 : 0.9,
      envMapIntensity: 0.8, transparent: o < 1, opacity: o,
      depthWrite: o >= 0.92, side: THREE.DoubleSide,
    });
    _vmat.set(key, m);
  }
  return m;
}

/* ------------------------------------------------------------------ */
/* Khối mô dời đỉnh nhiễu (tế bào, nhân, não, tuyến…)                  */
/* ------------------------------------------------------------------ */
function blobGeometry(r: number, seed: number, cA: string, cB: string, amp: number, ridged: number): THREE.BufferGeometry {
  return geo(`blob|${r}|${seed}|${cA}|${cB}|${amp}|${ridged}`, () => {
    const nu = 34, nv = 24;
    const pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let j = 0; j <= nv; j++) {
      const phi = (j / nv) * Math.PI;
      for (let i = 0; i <= nu; i++) {
        const th = (i / nu) * Math.PI * 2;
        const d = new THREE.Vector3(Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th));
        const n = fbm(d.x * 2.2 + seed, d.y * 2.2 + seed * 0.7, d.z * 2.2 - seed);
        const n2 = fbm(d.x * 5.5 - seed, d.y * 5.5, d.z * 5.5 + seed);
        let rr = r * (1 + (n - 0.5) * 2 * amp + (n2 - 0.5) * amp * 0.7);
        // Rãnh cuộn (não): lõm sâu dọc đường sin giao nhau
        let groove = 0;
        if (ridged > 0) {
          const g1 = Math.abs(Math.sin(d.x * 6.5 + fbm(d.y * 3 + seed, d.z * 3, seed) * 7));
          const g2 = Math.abs(Math.sin(d.y * 5.5 + d.z * 4 + fbm(d.x * 3, seed, d.z * 3) * 6));
          groove = Math.exp(-Math.min(g1, g2) * Math.min(g1, g2) / 0.012);
          rr *= 1 - ridged * groove;
        }
        const p = d.clone().multiplyScalar(rr);
        pos.push(p.x, p.y, p.z);
        uv.push(i / nu * 3, j / nv * 3);
        const u = clamp01(0.15 + n * 0.8 + n2 * 0.25 - groove * 0.55);
        const c = mixC(cA, cB, u);
        col.push(c.r, c.g, c.b);
      }
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + 1, c2 = a + nu + 1, d2 = c2 + 1;
      idx.push(a, c2, b, b, c2, d2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });
}

/** Khối mô hữu cơ: bề mặt gồ ghề nhiễu, màu chuyển dần, không bi trơn */
export const Mass: React.FC<{
  p?: V3; r?: number; c: string; c2?: string; s?: V3; rot?: V3;
  seed?: number; amp?: number; ridged?: number; o?: number; rough?: number;
}> = ({ p = [0, 0, 0], r = 0.5, c, c2, s, rot, seed = 3, amp = 0.1, ridged = 0, o = 1, rough = 0.52 }) => (
  <mesh position={p} scale={s} rotation={rot}
    geometry={blobGeometry(r, seed, c, c2 ?? c, amp, ridged)}
    material={vmat(o, rough)} receiveShadow />
);

/* ------------------------------------------------------------------ */
/* Ống một mạch: loft bán kính + màu biến thiên dọc trục cong          */
/* ------------------------------------------------------------------ */
function tubeGeometry(
  key: string, pts: V3[], radiusAt: (u: number) => number,
  colorAt: (u: number) => THREE.Color, seg: number, radial: number, noiseAmp: number, seed: number,
): THREE.BufferGeometry {
  return geo(key, () => {
    const curve = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q)));
    const pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [];
    let normal = new THREE.Vector3(0, 0, 1);
    const rings: THREE.Vector3[][] = [];
    for (let i = 0; i <= seg; i++) {
      const u = i / seg;
      const c = curve.getPointAt(u);
      const t = curve.getTangentAt(u).normalize();
      normal = normal.clone().sub(t.clone().multiplyScalar(normal.dot(t)));
      if (normal.lengthSq() < 1e-6) normal = new THREE.Vector3(0, 1, 0).sub(t.clone().multiplyScalar(t.y));
      normal.normalize();
      const b = new THREE.Vector3().crossVectors(t, normal).normalize();
      const r0 = radiusAt(u);
      const cc = colorAt(u);
      const ring: THREE.Vector3[] = [];
      for (let j = 0; j <= radial; j++) {
        const th = (j / radial) * Math.PI * 2;
        const wob = 1 + noiseAmp * (fbm(c.x * 3 + Math.cos(th) * 1.5 + seed, c.y * 3 + Math.sin(th) * 1.5, c.z * 3 + u * 6) - 0.5) * 2;
        const v = c.clone()
          .add(normal.clone().multiplyScalar(Math.cos(th) * r0 * wob))
          .add(b.clone().multiplyScalar(Math.sin(th) * r0 * wob));
        ring.push(v);
        pos.push(v.x, v.y, v.z);
        const shade = 0.88 + 0.24 * fbm(v.x * 6 + seed, v.y * 6, v.z * 6);
        col.push(cc.r * shade, cc.g * shade, cc.b * shade);
        uv.push(u * 8, j / radial);
      }
      rings.push(ring);
    }
    const cols = radial + 1;
    for (let i = 0; i < seg; i++) for (let j = 0; j < radial; j++) {
      const a = i * cols + j, b2 = a + 1, c2 = (i + 1) * cols + j, d2 = c2 + 1;
      idx.push(a, c2, b2, b2, c2, d2);
    }
    // Nắp bo hai đầu (quạt về điểm tâm lùi nhẹ)
    const cap = (ring: THREE.Vector3[], center: THREE.Vector3, dir: THREE.Vector3, cc: THREE.Color, flip: boolean) => {
      const base = pos.length / 3;
      const apex = center.clone().add(dir);
      pos.push(apex.x, apex.y, apex.z); col.push(cc.r, cc.g, cc.b); uv.push(0, 0.5);
      ring.forEach(v => { pos.push(v.x, v.y, v.z); col.push(cc.r, cc.g, cc.b); uv.push(0, 0); });
      for (let j = 0; j < radial; j++) {
        const a = base + 1 + j, b2 = base + 1 + ((j + 1) % radial);
        if (flip) idx.push(base, b2, a); else idx.push(base, a, b2);
      }
    };
    const c0 = curve.getPointAt(0), c1 = curve.getPointAt(1);
    cap(rings[0], c0, curve.getTangentAt(0).multiplyScalar(-radiusAt(0) * 0.7), colorAt(0), true);
    cap(rings[seg], c1, curve.getTangentAt(1).multiplyScalar(radiusAt(1) * 0.7), colorAt(1), false);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });
}

export interface Tube1Props {
  pts: V3[]; r: number; c: string; c2?: string; o?: number; rough?: number;
  /** Hồ sơ bán kính theo u (nhân với r) */
  profile?: (u: number) => number;
  seg?: number; radial?: number; noise?: number; seed?: number; cacheKey?: string;
}
/** Ống liên tục một mạch: mạch máu, roi, sợi trục, ống nephron, ốc tai… */
export const Tube1: React.FC<Tube1Props> = props => {
  const { pts, r, c, c2, o = 1, rough = 0.46, profile, seg = 64, radial = 14, noise = 0.03, seed = 5 } = props;
  const key = props.cacheKey ?? `tube|${JSON.stringify(pts)}|${r}|${c}|${c2}|${seg}|${radial}|${seed}`;
  const g = tubeGeometry(key, pts,
    u => r * (profile ? profile(u) : 1),
    u => mixC(c, c2 ?? c, u), seg, radial, noise, seed);
  return <mesh geometry={g} material={vmat(o, rough)} receiveShadow />;
};

/* ------------------------------------------------------------------ */
/* Hạt instanced gồ ghề (ribosome, hạt tiết, vi nhung mao, thụ thể…)   */
/* ------------------------------------------------------------------ */
export interface Granule { p: V3; s?: number; sy?: number; rot?: V3; c: string }
export const Granules: React.FC<{ items: Granule[]; r?: number; o?: number; rough?: number }> = ({ items, r = 0.05, o = 1, rough = 0.6 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const g = geo(`gran|${r}`, () => {
    const base = new THREE.IcosahedronGeometry(r, 2);
    const pos = base.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const d = v.clone().normalize();
      v.multiplyScalar(1 + (fbm(d.x * 3 + 9, d.y * 3, d.z * 3) - 0.5) * 0.45);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    base.computeVertexNormals();
    return base;
  });
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({
    roughness: rough, metalness: 0, clearcoat: 0.25, clearcoatRoughness: 0.5,
    bumpMap: grainTexture(), bumpScale: 0.5, envMapIntensity: 0.75,
    transparent: o < 1, opacity: o, depthWrite: o >= 0.92,
  }), [o, rough]);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    items.forEach((it, i) => {
      e.set(...(it.rot ?? [0, 0, 0])); q.setFromEuler(e);
      m.compose(new THREE.Vector3(...it.p), q, new THREE.Vector3(it.s ?? 1, it.sy ?? it.s ?? 1, it.s ?? 1));
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, new THREE.Color(it.c));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [items]);
  return <instancedMesh key={items.length} ref={ref} args={[g, mat, items.length]} frustumCulled={false} />;
};

/** Hạt rải trên mặt khối cầu dẹt (gợn màng, thụ thể, vi nhung mao) */
export function surfaceGranules(n: number, r: number, c: string, seed: number, sMin = 0.7, sMax = 1.4, flat = 0.55): Granule[] {
  const rnd = rng(seed);
  return Array.from({ length: n }, () => {
    const th = rnd() * Math.PI * 2, ph = Math.acos(2 * rnd() - 1);
    const d: V3 = [Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)];
    return {
      p: [d[0] * r, d[1] * r, d[2] * r] as V3,
      s: sMin + rnd() * (sMax - sMin), sy: flat * (sMin + rnd() * (sMax - sMin)),
      rot: [rnd() * 3, rnd() * 3, rnd() * 3] as V3, c,
    };
  });
}
/** Hạt rải trong lòng khối (ribosome, hạt tiết, lysosome) */
export function innerGranules(n: number, r: number, colors: string[], seed: number, sMin = 0.6, sMax = 1.3): Granule[] {
  const rnd = rng(seed);
  return Array.from({ length: n }, () => {
    const th = rnd() * Math.PI * 2, ph = Math.acos(2 * rnd() - 1), rr = r * Math.cbrt(rnd());
    return {
      p: [rr * Math.sin(ph) * Math.cos(th), rr * Math.cos(ph), rr * Math.sin(ph) * Math.sin(th)] as V3,
      s: sMin + rnd() * (sMax - sMin), rot: [rnd() * 3, rnd() * 3, rnd() * 3] as V3,
      c: colors[Math.floor(rnd() * colors.length)],
    };
  });
}

/* ------------------------------------------------------------------ */
/* Chén tham số (nang Bowman, chén thực bào, võng mạc, vành tai)       */
/* ------------------------------------------------------------------ */
function cupGeometry(r: number, open: number, seed: number, cA: string, cB: string, wobble: number): THREE.BufferGeometry {
  return geo(`cup|${r}|${open}|${seed}|${cA}|${cB}|${wobble}`, () => {
    const nu = 44, nv = 20;
    const pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let j = 0; j <= nv; j++) {
      const v = j / nv; // 0 = đáy chén, 1 = miệng
      const phi = Math.PI - v * open; // từ cực dưới mở dần
      for (let i = 0; i <= nu; i++) {
        const th = (i / nu) * Math.PI * 2;
        const rim = 1 + wobble * Math.sin(th * 5 + seed) * v * v;
        const rr = r * rim * (1 + (fbm(Math.cos(th) * 2 + seed, v * 3, Math.sin(th) * 2) - 0.5) * 0.06);
        const p: V3 = [rr * Math.sin(phi) * Math.cos(th), rr * Math.cos(phi), rr * Math.sin(phi) * Math.sin(th)];
        pos.push(...p);
        uv.push(i / nu * 3, v * 2);
        const c = mixC(cA, cB, clamp01(v * 0.8 + fbm(th, v * 4, seed) * 0.35));
        col.push(c.r, c.g, c.b);
      }
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + 1, c2 = a + nu + 1, d2 = c2 + 1;
      idx.push(a, b, c2, b, d2, c2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });
}
export const Cup: React.FC<{
  p?: V3; r?: number; open?: number; c: string; c2?: string; s?: V3; rot?: V3;
  seed?: number; o?: number; wobble?: number; rough?: number;
}> = ({ p = [0, 0, 0], r = 0.7, open = 2.0, c, c2, s, rot, seed = 4, o = 1, wobble = 0.04, rough = 0.5 }) => (
  <mesh position={p} scale={s} rotation={rot}
    geometry={cupGeometry(r, open, seed, c, c2 ?? c, wobble)}
    material={vmat(o, rough)} receiveShadow />
);

/* ------------------------------------------------------------------ */
/* GLB HRA: hệ tiết niệu + tuỵ (m13) và mắt (m14)                      */
/* ------------------------------------------------------------------ */
const hide = (id: string | null = null): OrganPartStyle => ({ id, c: '#888888', hide: true });
function urinaryStyle(name: string, mode: string): OrganPartStyle {
  const n = name.toLowerCase();
  const isKidney = /kidney|renal_column|renal_papilla|renal_pyramid|hilum_of_kidney/.test(n);
  const isUreter = /ureter_l|renal_pelvis|calyx/.test(n) && !n.includes('orifice');
  const isBladder = /bladder|trigone|orifice/.test(n);
  const isPancreas = n.includes('pancreas');
  if (mode === 'pancreas') {
    if (!isPancreas) return hide();
    return { id: 'glucose_control', c: n.includes('head') ? '#cf9257' : n.includes('tail') ? '#e2b078' : '#d9a06b', rough: 0.5, noiseScale: 46 };
  }
  if (isPancreas) return hide();
  if (mode === 'bladder') {
    if (isBladder) return { id: 'urine', c: n.includes('neck') ? '#c46a5e' : n.includes('trigone') ? '#e0a184' : n.includes('orifice') ? '#b85c4c' : '#d98a7a', rough: 0.44, noiseScale: 40 };
    return hide(); // niệu quản dài ẩn ở chế độ bàng quang, ống dẫn dựng riêng
  }
  if (mode === 'kidney') {
    // Thận nguyên quả phóng lớn (bài 13 GĐ1): chỉ vỏ bao + rốn thận,
    // niệu quản/mạch chủ dựng riêng đúng vị trí giữa hai thận.
    if (n.includes('capsule')) return { id: 'kidney', c: '#9c3d34', rough: 0.4, noiseScale: 34 };
    if (n.includes('hilum')) return { id: 'kidney', c: '#7c2f28', rough: 0.44, noiseScale: 40 };
    return hide();
  }
  if (mode === 'kidneyCut') {
    if (isBladder || (isUreter && n.includes('ureter_l'))) return hide();
    // Bỏ vỏ nguyên quả + làm mờ vỏ/tuỷ bao ngoài để tháp–nhú–cột hiện rõ
    if (n.endsWith('left_kidney')) return hide();
    if (n.includes('capsule')) return { id: 'kidney', c: '#9c3d34', rough: 0.4, opacity: 0.1, noiseScale: 34 };
    if (n.includes('outer_cortex')) return { id: 'kidney', c: '#b85a48', rough: 0.46, opacity: 0.22, noiseScale: 40 };
    if (n.includes('cortex_of_kidney')) return { id: 'kidney', c: '#a84a3c', rough: 0.46, opacity: 0.16, noiseScale: 40 };
    if (n.includes('renal_medulla')) return { id: 'kidney', c: '#c47a62', rough: 0.48, opacity: 0.18, noiseScale: 44 };
    if (n.includes('renal_column')) return { id: 'kidney', c: '#7c2f28', rough: 0.48, opacity: 0.8, noiseScale: 40 };
    if (n.includes('pyramid')) return { id: 'kidney', c: '#8f2f35', rough: 0.44, noiseScale: 64 };
    if (n.includes('papilla')) return { id: 'kidney', c: '#e8b98a', rough: 0.44, noiseScale: 56 };
    if (/pelvis|calyx/.test(n)) return { id: 'kidney', c: '#e8c476', rough: 0.44, noiseScale: 44 };
    return { id: 'kidney', c: '#7c2f28', rough: 0.48, opacity: 0.5, noiseScale: 40 };
  }
  // system: thận nguyên + niệu quản + bàng quang (nội thất thận ẩn trong vỏ)
  if (isKidney) {
    if (/pyramid|papilla|renal_column|outer_cortex/.test(n)) return hide();
    return { id: 'kidney', c: n.includes('hilum') ? '#7c2f28' : '#9c3d34', rough: 0.4, noiseScale: 34 };
  }
  if (isUreter) return { id: 'kidney', c: /pelvis|calyx/.test(n) ? '#e3b06a' : '#d9a05f', rough: 0.46, noiseScale: 44 };
  if (isBladder) return { id: 'kidney', c: n.includes('neck') ? '#c46a5e' : '#d98a7a', rough: 0.44, noiseScale: 40 };
  return hide();
}
const mapSystem = (n: string) => urinaryStyle(n, 'system');
const mapKidneyCut = (n: string) => urinaryStyle(n, 'kidneyCut');
const mapKidney = (n: string) => urinaryStyle(n, 'kidney');
const mapBladder = (n: string) => urinaryStyle(n, 'bladder');
const mapPancreas = (n: string) => urinaryStyle(n, 'pancreas');

/** Tâm hộp bao từng chế độ (toạ độ gốc HRA, mét) */
const URINARY_CENTER: Record<string, V3> = {
  system: [0.036, 0.183, -0.007],
  kidneyCut: [0.0716, 0.303, -0.0275],
  kidney: [0.0716, 0.303, -0.0275],
  bladder: [-0.005, 0.045, 0.0186],
  pancreas: [0.0218, 0.3397, 0.0092],
};
export const UrinaryGLB: React.FC<{
  mode?: 'system' | 'kidneyCut' | 'kidney' | 'bladder' | 'pancreas';
  scale?: number; offset?: V3; rotation?: V3; partOverride?: string;
  /** Cắt mặt trước theo z gốc HRA (bàng quang GĐ3: z = 0,018) */
  cropFrontZ?: number;
  /** Lật gương trái–phải (thận trái HRA thành thận phải nhìn từ trước) */
  mirror?: boolean;
}> = ({ mode = 'system', scale = 13, offset, rotation, partOverride, cropFrontZ, mirror }) => {
  const glb = (
    <OrganGLB
      url={`${import.meta.env.BASE_URL}models/c1c-urinary.glb.b64`}
      mapPart={mode === 'system' ? mapSystem : mode === 'kidneyCut' ? mapKidneyCut : mode === 'kidney' ? mapKidney : mode === 'bladder' ? mapBladder : mapPancreas}
      center={URINARY_CENTER[mode]} scale={scale} offset={mirror ? [0, 0, 0] : offset} rotation={rotation}
      partOverride={partOverride} cropFrontZ={cropFrontZ}
    />
  );
  return mirror
    ? <group position={offset} scale={[-1, 1, 1]}>{glb}</group>
    : glb;
};

/* ------------------------------------------------------------------ */
/* GLB BodyParts3D: tuyến trên thận / tuyến yên / vùng dưới đồi        */
/* BodyParts3D, © The Database Center for Life Science licensed under */
/* CC Attribution 4.0 International                                   */
/* ------------------------------------------------------------------ */
function endocrineStyle(name: string, mode: string): OrganPartStyle {
  const n = name.toLowerCase();
  if (mode === 'adrenal') {
    if (!n.includes('fma15629')) return hide();
    return { id: 'aldosterone', c: '#c98a3a', rough: 0.46, noiseScale: 90 };
  }
  if (mode === 'pituitary') {
    if (!n.includes('fma13889')) return hide();
    return { id: 'adh', c: '#c45a72', rough: 0.42, noiseScale: 110 };
  }
  // hypothalamus
  if (!n.includes('fma62008')) return hide();
  return { id: 'adh', c: '#d98a9a', rough: 0.46, noiseScale: 100 };
}
const mapAdrenal = (n: string) => endocrineStyle(n, 'adrenal');
const mapPituitary = (n: string) => endocrineStyle(n, 'pituitary');
const mapHypothalamus = (n: string) => endocrineStyle(n, 'hypothalamus');

/** Tuyến nội tiết thật BodyParts3D 4.0 (mỗi tuyến đã căn tâm về gốc,
    đơn vị mét): adrenal = FMA15629 tuyến trên thận phải (0,032×0,042×
    0,027 m), pituitary = FMA13889 tuyến yên (0,012×0,013×0,010 m),
    hypothalamus = FMA62008 vùng dưới đồi (0,015×0,020×0,018 m). */
export const EndocrineGLB: React.FC<{
  mode: 'adrenal' | 'pituitary' | 'hypothalamus';
  scale?: number; offset?: V3; rotation?: V3; partOverride?: string;
  /** Lật gương trái–phải (tuyến trên thận phải úp cực thận trái) */
  mirror?: boolean;
}> = ({ mode, scale = 30, offset, rotation, partOverride, mirror }) => {
  const glb = (
    <OrganGLB
      url={`${import.meta.env.BASE_URL}models/c1c-endocrine.glb.b64`}
      mapPart={mode === 'adrenal' ? mapAdrenal : mode === 'pituitary' ? mapPituitary : mapHypothalamus}
      center={[0, 0, 0]} scale={scale} offset={mirror ? [0, 0, 0] : offset} rotation={rotation}
      partOverride={partOverride}
    />
  );
  return mirror
    ? <group position={offset} scale={[-1, 1, 1]}>{glb}</group>
    : glb;
};

/* Vùng dưới đồi FMA62008nsn + tuyến yên FMA13889 (pituitary.glb.b64,
   hai STL BodyParts3D cùng hệ toạ độ, đã chuẩn hoá tâm/tỉ lệ: cả cụm
   cao 2 đơn vị, vùng dưới đồi trên, tuyến yên dưới-trước).
   BodyParts3D, © The Database Center for Life Science licensed under
   CC Attribution 4.0 International */
function hypothalamusPituitaryStyle(name: string): OrganPartStyle {
  const n = name.toLowerCase();
  if (n.includes('hypothalamus')) return { id: 'adh', c: '#d98a9a', rough: 0.46, noiseScale: 100 };
  if (n.includes('pituitary')) return { id: 'adh', c: '#c45a72', rough: 0.42, noiseScale: 110 };
  return hide();
}
export const HypothalamusPituitaryGLB: React.FC<{
  scale?: number; offset?: V3; rotation?: V3;
}> = ({ scale = 0.82, offset, rotation }) => (
  <OrganGLB
    url={`${import.meta.env.BASE_URL}models/pituitary.glb.b64`}
    mapPart={hypothalamusPituitaryStyle}
    center={[0, 0, 0]} scale={scale} offset={offset} rotation={rotation}
  />
);

function eyeStyle(name: string): OrganPartStyle {
  const n = name.toLowerCase();
  if (n.includes('sclera')) return { id: 'receptor', c: '#f3ede2', rough: 0.34, noiseScale: 60 };
  if (n.includes('cornea')) return { id: 'receptor', c: '#cfe8f2', rough: 0.12, opacity: 0.32, noiseScale: 60 };
  if (n.includes('iris')) return { id: 'receptor', c: '#5b7a4a', rough: 0.42, noiseScale: 90 };
  if (n.includes('pupil')) return { id: 'receptor', c: '#14100c', rough: 0.3, noiseScale: 60 };
  if (n.includes('lens')) return { id: 'receptor', c: '#f2dfae', rough: 0.18, opacity: 0.75, noiseScale: 60 };
  if (n.includes('choroid')) return { id: 'receptor', c: '#6e3a30', rough: 0.5, noiseScale: 70 };
  return hide();
}
/** Mắt thật HRA (củng mạc/giác mạc/mống mắt/đồng tử/thuỷ tinh thể/hắc mạc);
    mặt trước +z. Kèm mi mắt + lông mi + dây thần kinh thị giác thủ công. */
export const EyeGLB: React.FC<{ scale?: number; offset?: V3; rotation?: V3; partOverride?: string; lids?: boolean }> = ({
  scale = 62, offset = [0, 0, 0], rotation = [0, 0, 0], partOverride, lids = true,
}) => {
  const r = 0.0123 * scale; // bán kính nhãn cầu theo đơn vị cảnh
  const lashes = useMemo(() => {
    const rnd = rng(41);
    return Array.from({ length: 16 }, (_, i) => {
      const a = -0.95 + (i / 15) * 1.9;
      const x = Math.sin(a) * r * 0.82, y = Math.cos(a) * r * 0.86;
      return { a, x, y, len: 0.16 + rnd() * 0.1 };
    });
  }, [r]);
  return (
    <group position={offset} rotation={rotation}>
      <OrganGLB
        url={`${import.meta.env.BASE_URL}models/c1c-eye.glb.b64`}
        mapPart={eyeStyle} center={[0.0388, 0.8096, 0.0831]} scale={scale}
        partOverride={partOverride}
      />
      {/* Dây thần kinh thị giác thoát cực sau, hơi lệch mũi */}
      <Tube1 pts={[[0.08, -0.05, -r * 0.92], [0.16, -0.1, -r * 1.7], [0.24, -0.16, -r * 2.6]]}
        r={r * 0.24} c="#e8dcc4" c2="#d9c9a8" profile={u => 1 - u * 0.25} seg={36} radial={14} seed={61} />
      {lids && (
        <group>
          {/* Mi trên/mi dưới: màng da cong ôm nhãn cầu, mép mi có gờ */}
          <Cup p={[0, r * 0.18, r * 0.34]} r={r * 1.04} open={1.15} c="#e9b48f" c2="#f2c9a4"
            s={[1.02, 0.72, 0.62]} rot={[Math.PI * 0.82, 0, 0]} seed={71} o={0.98} rough={0.55} />
          <Cup p={[0, -r * 0.34, r * 0.4]} r={r * 1.02} open={0.95} c="#e5ab84" c2="#efc39c"
            s={[1.0, 0.6, 0.58]} rot={[Math.PI * 0.16, 0, 0]} seed={72} o={0.98} rough={0.55} />
          {lashes.map((l, i) => (
            <Tube1 key={i} pts={[[l.x, l.y + r * 0.1, r * 0.78], [l.x * 1.06, l.y + r * 0.1 + l.len * 0.7, r * 0.92], [l.x * 1.1, l.y + r * 0.1 + l.len, r * 0.98]]}
              r={0.014} c="#3a2a1c" profile={u => 1 - u * 0.75} seg={12} radial={6} seed={80 + i} />
          ))}
        </group>
      )}
    </group>
  );
};

/** Võng mạc cắt mở: chén cam-đỏ, mạch máu toả từ đĩa thị, điểm vàng */
export const RetinaCup: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => {
  const vessels = useMemo(() => {
    const rnd = rng(97);
    return Array.from({ length: 9 }, (_, i) => {
      const a = (i / 9) * Math.PI * 2 + rnd() * 0.4;
      const pts: V3[] = [[0.18, 0.05, -0.62]];
      for (let k = 1; k <= 4; k++) {
        const u = k / 4, rad = 0.25 + u * 0.62;
        pts.push([0.18 + Math.cos(a + u * 0.5) * rad * 0.9, 0.05 + Math.sin(a + u * 0.5) * rad * 0.9, -0.62 + u * u * 0.55]);
      }
      return pts;
    });
  }, []);
  return (
    <group position={p} scale={s} rotation={rot}>
      <Cup r={0.95} open={2.15} c="#b84a2e" c2="#d97a4a" rot={[Math.PI / 2 + 0.5, 0, 0]} seed={91} rough={0.5} />
      <Mass p={[0.18, 0.05, -0.6]} r={0.14} c="#f2dfae" c2="#e8c98a" s={[1, 1, 0.45]} seed={92} amp={0.05} />
      <Mass p={[-0.22, 0.02, -0.66]} r={0.11} c="#8a4a1e" c2="#a85f28" s={[1, 1, 0.4]} seed={93} amp={0.05} />
      {vessels.map((pts, i) => (
        <Tube1 key={i} pts={pts} r={i % 2 ? 0.022 : 0.03} c={i % 2 ? '#7c2d12' : '#c2410c'}
          profile={u => 1 - u * 0.65} seg={40} radial={8} seed={100 + i} />
      ))}
      <Tube1 pts={[[0.18, 0.05, -0.66], [0.24, 0.0, -1.3], [0.3, -0.06, -2.0]]}
        r={0.17} c="#e8dcc4" c2="#d9c9a8" profile={u => 1 - u * 0.2} seg={32} radial={14} seed={95} />
    </group>
  );
};

/** Tuyến thượng thận: mũ vàng-nâu trên cực thận, mặt cắt thấy vỏ/tuỷ */
export const AdrenalReal: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    {/* Mũ tam giác úp cực thận: đỉnh trên, hai cánh dưới xoè, mặt cắt vỏ–tuỷ */}
    <Mass p={[0, 0.22, 0]} r={0.42} c="#c98a3a" c2="#e0aa54" s={[0.95, 0.95, 0.6]} seed={111} amp={0.16} rough={0.5} />
    <Mass p={[-0.42, -0.18, 0]} r={0.36} c="#bd7f34" c2="#d99a4a" s={[1.05, 0.72, 0.58]} seed={115} amp={0.16} rough={0.5} />
    <Mass p={[0.42, -0.18, 0]} r={0.36} c="#c98a3a" c2="#e0aa54" s={[1.05, 0.72, 0.58]} seed={116} amp={0.16} rough={0.5} />
    <Mass p={[0, 0.02, 0.3]} r={0.34} c="#e8c98a" c2="#f2dfae" s={[1.2, 0.95, 0.38]} seed={112} amp={0.1} />
    <Mass p={[0, 0.02, 0.44]} r={0.2} c="#a85f28" c2="#c47a3a" s={[1.15, 0.9, 0.34]} seed={113} amp={0.12} />
    <Granules items={innerGranules(36, 0.42, ['#e0aa54', '#c98a3a', '#f2dfae'], 114, 0.5, 1.0)} r={0.045} />
  </group>
);

/** Vùng dưới đồi + tuyến yên treo bằng cuống (nguồn ADH) */
export const PituitaryReal: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    <Mass p={[0, 0.62, 0]} r={0.78} c="#d98a9a" c2="#e8a8b4" s={[1.35, 0.78, 0.85]} seed={121} amp={0.09} ridged={0.05} />
    <Tube1 pts={[[-0.7, 0.85, 0.3], [-0.2, 0.62, 0.42], [0.4, 0.78, 0.36], [0.85, 0.6, 0.28]]}
      r={0.035} c="#b85c72" profile={u => 1 - Math.abs(u - 0.5) * 0.5} seg={44} radial={8} seed={122} />
    <Tube1 pts={[[0, 0.28, 0.1], [0.02, -0.05, 0.14], [0, -0.34, 0.16]]}
      r={0.11} c="#e8b4a0" c2="#d99a84" profile={u => 1 - u * 0.3} seg={28} radial={12} seed={123} />
    {/* Thuỳ trước (lớn, hồng) + thuỳ sau (nhỏ, nhạt) */}
    <Mass p={[-0.14, -0.62, 0.16]} r={0.42} c="#c45a72" c2="#d97a8f" s={[1.05, 0.92, 0.8]} seed={124} amp={0.1} />
    <Mass p={[0.3, -0.58, 0.1]} r={0.3} c="#e8c4b4" c2="#f2d8c8" s={[0.95, 0.9, 0.78]} seed={125} amp={0.1} />
    <Granules items={innerGranules(30, 0.34, ['#d97a8f', '#e8a8b4', '#f2c9d4'], 126, 0.5, 1.0)} r={0.04} />
  </group>
);

/* ------------------------------------------------------------------ */
/* Vi sinh: vi khuẩn có roi, virus, kháng thể chữ Y                    */
/* ------------------------------------------------------------------ */
export const BacteriumReal: React.FC<{
  p?: V3; s?: number; rot?: V3; c?: string; seed?: number; flagella?: boolean; antigens?: boolean;
  /** true: MỘT sợi roi đơn lượn sóng phẳng như sóng nước, không xoắn ốc kiểu DNA */
  flagellaWave?: boolean;
}> = ({ p = [0, 0, 0], s = 1, rot, c = '#7a9a3a', seed = 7, flagella = true, antigens = true, flagellaWave }) => {
  const pili = useMemo(() => {
    const rnd = rng(seed * 13 + 1);
    return Array.from({ length: 18 }, () => {
      const x = -0.75 + rnd() * 1.5, a = rnd() * Math.PI * 2;
      const y = Math.cos(a) * 0.3, z = Math.sin(a) * 0.3;
      const len = 0.22 + rnd() * 0.18;
      return { pts: [[x, y, z], [x + (rnd() - 0.5) * 0.2, y + Math.cos(a) * len, z + Math.sin(a) * len + 0.06]] as V3[] };
    });
  }, [seed]);
  const spikes = useMemo(() => {
    const rnd = rng(seed * 17 + 2);
    return Array.from({ length: 12 }, () => {
      const x = -0.72 + rnd() * 1.44, a = rnd() * Math.PI * 2;
      const y = Math.cos(a) * 0.34, z = Math.sin(a) * 0.34;
      return { base: [x, y * 0.85, z * 0.85] as V3, tip: [x, y * 1.45, z * 1.45 + 0.05] as V3 };
    });
  }, [seed]);
  const tails = useMemo(() => Array.from({ length: 4 }, (_, k) => {
    const pts: V3[] = [];
    for (let i = 0; i <= 22; i++) {
      const u = i / 22, a = u * Math.PI * 4 + k * 1.7;
      pts.push([0.82 + u * 1.05, Math.cos(a) * (0.07 + u * 0.14) + (k - 1.5) * 0.07, Math.sin(a) * (0.07 + u * 0.14)]);
    }
    return pts;
  }), []);
  return (
    <group position={p} scale={s} rotation={rot}>
      {/* Thân que cong nhẹ, đầu bo, vỏ bao trong mờ ngoài cùng */}
      <Tube1 pts={[[-0.85, 0.06, 0], [-0.3, -0.05, 0.04], [0.35, 0.05, -0.03], [0.85, -0.04, 0]]}
        r={0.42} c={c} c2="#a8c46a" o={0.34} profile={u => 0.55 + Math.sin(Math.min(1, u * 1.15) * Math.PI) ** 0.6 * 0.55}
        seg={56} radial={20} noise={0.05} seed={seed} rough={0.3} />
      <Tube1 pts={[[-0.82, 0.05, 0], [-0.3, -0.04, 0.03], [0.35, 0.04, -0.02], [0.82, -0.03, 0]]}
        r={0.34} c={c} c2="#93b355" o={0.94} profile={u => 0.5 + Math.sin(Math.min(1, u * 1.15) * Math.PI) ** 0.55 * 0.58}
        seg={56} radial={20} noise={0.06} seed={seed + 1} rough={0.42} />
      {/* Vùng nhân (DNA vòng xoắn) + plasmid + ribosome */}
      <Tube1 pts={[[-0.55, 0.12, 0.16], [-0.1, -0.16, 0.2], [0.4, 0.14, 0.16], [0.62, -0.08, 0.18], [0.15, 0.02, 0.22], [-0.4, -0.05, 0.18], [-0.55, 0.12, 0.16]]}
        r={0.045} c="#365314" profile={() => 1} seg={72} radial={8} seed={seed + 2} />
      <Tube1 pts={[[0.45, -0.18, 0.24], [0.62, -0.05, 0.26], [0.5, 0.08, 0.24], [0.36, -0.06, 0.25], [0.45, -0.18, 0.24]]}
        r={0.028} c="#4d7c0f" seg={40} radial={7} seed={seed + 3} />
      <Granules items={innerGranules(46, 0.3, ['#d9e8a8', '#b8d47a', '#eef5cc'], seed * 19, 0.5, 1.0)} r={0.035} />
      {pili.map((pl, i) => (
        <Tube1 key={i} pts={pl.pts} r={0.016} c="#5a7a2e" profile={u => 1 - u * 0.6} seg={10} radial={6} seed={seed + 10 + i} />
      ))}
      {antigens && spikes.map((sp, i) => (
        <group key={i}>
          <Tube1 pts={[sp.base, sp.tip]} r={0.028} c="#b91c1c" profile={u => 1 - u * 0.35} seg={10} radial={7} seed={seed + 40 + i} />
          <Mass p={sp.tip} r={0.085} c="#dc2626" c2="#f43f5e" seed={seed + 60 + i} amp={0.16} />
        </group>
      ))}
      {flagella && (flagellaWave ? (
        /* roi sợi ĐƠN lượn sóng trong một mặt phẳng (biên độ tăng dần về ngọn),
           không xoắn ốc quanh trục */
        <Tube1 pts={Array.from({ length: 25 }, (_, i) => {
          const u = i / 24;
          return [0.8 + u * 1.45, Math.sin(u * Math.PI * 3.2) * 0.17 * (0.25 + u * 0.95), 0.02 * Math.sin(u * Math.PI * 2)] as V3;
        })} r={0.03} c="#4d6428" c2="#6a8a3a"
          profile={u => 1 - u * 0.65} seg={72} radial={7} noise={0.015} seed={seed + 90} />
      ) : tails.map((pts, i) => (
        <Tube1 key={i} pts={pts} r={0.026} c="#4d6428" c2="#6a8a3a"
          profile={u => (1 - u * 0.72) * (0.7 + u * 0.3)} seg={72} radial={7} noise={0.02} seed={seed + 90 + i} />
      )))}
    </group>
  );
};

export const VirusReal: React.FC<{ p?: V3; s?: number; rot?: V3; seed?: number }> = ({ p = [0, 0, 0], s = 1, rot, seed = 23 }) => {
  const spikes = useMemo(() => {
    const rnd = rng(seed * 7);
    return Array.from({ length: 26 }, () => {
      const th = rnd() * Math.PI * 2, ph = Math.acos(2 * rnd() - 1);
      const d: V3 = [Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)];
      return { base: [d[0] * 0.52, d[1] * 0.52, d[2] * 0.52] as V3, tip: [d[0] * 0.78, d[1] * 0.78, d[2] * 0.78] as V3 };
    });
  }, [seed]);
  return (
    <group position={p} scale={s} rotation={rot}>
      <Mass r={0.58} c="#7c5aa8" c2="#9a7ac4" seed={seed} amp={0.13} o={0.96} rough={0.42} />
      <Tube1 pts={[[-0.3, 0.15, 0.3], [0.05, -0.2, 0.38], [0.32, 0.12, 0.3], [0.1, 0.3, 0.34], [-0.28, 0.05, 0.36], [-0.3, 0.15, 0.3]]}
        r={0.04} c="#4c2a7a" seg={56} radial={8} seed={seed + 1} />
      {spikes.map((sp, i) => (
        <group key={i}>
          <Tube1 pts={[sp.base, sp.tip]} r={0.032} c="#5b3a8a" profile={u => 1 - u * 0.3} seg={10} radial={7} seed={seed + i} />
          <Mass p={sp.tip} r={0.1} c="#c43a5e" c2="#e85a7e" seed={seed + 40 + i} amp={0.18} />
        </group>
      ))}
    </group>
  );
};

/** Kháng thể chữ Y: Fc + 2 Fab, bản lề, đầu gắn kháng nguyên sáng màu */
export const AntibodyY: React.FC<{ p?: V3; s?: number; rot?: V3; c?: string }> = ({ p = [0, 0, 0], s = 1, rot, c = '#2563eb' }) => (
  <group position={p} scale={s} rotation={rot}>
    <Tube1 pts={[[0, -0.62, 0], [0.02, -0.2, 0.03], [0, 0.14, 0]]} r={0.105} c={c} c2="#3b82f6"
      profile={u => 0.82 + Math.sin(u * Math.PI) * 0.3} seg={36} radial={14} seed={131} />
    <Tube1 pts={[[0, 0.1, 0], [-0.3, 0.48, 0.04], [-0.46, 0.82, 0]]} r={0.095} c={c} c2="#60a5fa"
      profile={u => 0.9 + Math.sin(u * Math.PI) * 0.25} seg={36} radial={14} seed={132} />
    <Tube1 pts={[[0, 0.1, 0], [0.3, 0.48, 0.04], [0.46, 0.82, 0]]} r={0.095} c={c} c2="#60a5fa"
      profile={u => 0.9 + Math.sin(u * Math.PI) * 0.25} seg={36} radial={14} seed={133} />
    <Mass p={[0, 0.12, 0.02]} r={0.13} c={c} c2="#93c5fd" seed={134} amp={0.12} />
    <Mass p={[-0.47, 0.86, 0.02]} r={0.14} c="#38bdf8" c2="#bae6fd" s={[1, 1.15, 0.8]} seed={135} amp={0.14} />
    <Mass p={[0.47, 0.86, 0.02]} r={0.14} c="#38bdf8" c2="#bae6fd" s={[1, 1.15, 0.8]} seed={136} amp={0.14} />
    {/* Cầu disulfide nối hai chuỗi nặng */}
    <Tube1 pts={[[-0.07, -0.02, 0.1], [0, 0.04, 0.13], [0.07, -0.02, 0.1]]} r={0.022} c="#f59e0b" seg={16} radial={7} seed={137} />
    <Tube1 pts={[[-0.06, -0.3, 0.1], [0.01, -0.24, 0.13], [0.07, -0.3, 0.1]]} r={0.02} c="#f59e0b" seg={16} radial={7} seed={138} />
  </group>
);

/* ------------------------------------------------------------------ */
/* Tế bào miễn dịch thật: màng gợn, chân giả, nhân, bào quan           */
/* ------------------------------------------------------------------ */
export type CellKind = 'macrophage' | 'neutrophil' | 'bcell' | 'plasma' | 'tcell' | 'memory' | 'infected';
export const CellReal: React.FC<{
  kind: CellKind; p?: V3; s?: number; rot?: V3; c?: string; nc?: string; seed?: number;
  /** Hướng chân giả vươn ra (macrophage/neutrophil) */
  reach?: V3;
  /** true: chân giả là MÀNG lượn ôm quanh mầm bệnh (chén thực bào),
      không phải ba càng ống chụm lại */
  engulf?: boolean;
}> = ({ kind, p = [0, 0, 0], s = 1, rot, c, nc, seed = 11, reach, engulf }) => {
  const cyto = c ?? (kind === 'macrophage' ? '#b8a8e0' : kind === 'neutrophil' ? '#d8c8f0'
    : kind === 'plasma' ? '#93c5fd' : kind === 'memory' ? '#f2d492' : kind === 'infected' ? '#f2b8c4' : '#bcd8f2');
  const cyto2 = kind === 'macrophage' ? '#d4c8f2' : kind === 'memory' ? '#fbe8b8' : '#e2eefb';
  const nuc = nc ?? (kind === 'macrophage' ? '#6a4aa8' : kind === 'neutrophil' ? '#7a5ab8'
    : kind === 'memory' ? '#b45309' : kind === 'infected' ? '#c43a5e' : '#2a5aa8');
  const bigNucleus = kind === 'bcell' || kind === 'tcell' || kind === 'memory';
  const ruffles = useMemo(() => surfaceGranules(kind === 'macrophage' ? 90 : 44, 0.98, cyto2, seed * 31, 0.7, 1.3, 0.42), [kind, cyto2, seed]);
  const gran = useMemo(() => innerGranules(kind === 'plasma' ? 60 : 42, 0.82,
    [cyto2, '#ffffff', kind === 'neutrophil' ? '#e8a8c4' : '#f2d492'], seed * 37, 0.5, 1.1), [kind, cyto2, seed]);
  const receptors = useMemo(() => {
    if (!(kind === 'bcell' || kind === 'tcell' || kind === 'memory')) return [];
    const rnd = rng(seed * 41);
    return Array.from({ length: 16 }, () => {
      const th = rnd() * Math.PI * 2, ph = Math.acos(2 * rnd() - 1);
      const d: V3 = [Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)];
      return { base: [d[0] * 0.92, d[1] * 0.92, d[2] * 0.92] as V3, tip: [d[0] * 1.14, d[1] * 1.14, d[2] * 1.14] as V3 };
    });
  }, [kind, seed]);
  const arms = useMemo(() => {
    if (!reach) return [];
    const dir = new THREE.Vector3(...reach).normalize();
    const side = new THREE.Vector3(0, 0, 1).cross(dir).normalize();
    return [-0.55, 0, 0.55].map((off, i) => {
      const start = dir.clone().multiplyScalar(0.55).add(side.clone().multiplyScalar(off * 0.7));
      const mid = dir.clone().multiplyScalar(1.25).add(side.clone().multiplyScalar(off)).add(new THREE.Vector3(0, 0, 0.18 - Math.abs(off) * 0.2));
      const end = dir.clone().multiplyScalar(1.95 - Math.abs(off) * 0.35).add(side.clone().multiplyScalar(off * 0.55)).add(new THREE.Vector3(0, 0, 0.3));
      return { pts: [start.toArray() as V3, mid.toArray() as V3, end.toArray() as V3], i };
    });
  }, [reach]);
  return (
    <group position={p} scale={s} rotation={rot}>
      {/* Màng tế bào gồ ghề + gợn màng (ruffles) */}
      <Mass r={1} c={cyto} c2={cyto2} seed={seed} amp={kind === 'macrophage' ? 0.17 : 0.11} o={bigNucleus || kind === 'plasma' ? 0.8 : 0.94} rough={0.44} />
      <Granules items={ruffles} r={0.06} o={0.9} />
      <Granules items={gran} r={0.045} />
      {/* Nhân theo loại tế bào */}
      {kind === 'neutrophil' ? (
        <group>
          <Mass p={[-0.34, 0.22, 0.42]} r={0.34} c={nuc} c2="#9a7ad4" s={[1.1, 0.9, 0.7]} seed={seed + 1} amp={0.14} />
          <Mass p={[0.05, -0.05, 0.5]} r={0.32} c={nuc} c2="#9a7ad4" s={[1, 1.05, 0.7]} seed={seed + 2} amp={0.14} />
          <Mass p={[0.38, 0.3, 0.4]} r={0.3} c={nuc} c2="#9a7ad4" s={[0.95, 0.9, 0.68]} seed={seed + 3} amp={0.14} />
          <Tube1 pts={[[-0.2, 0.12, 0.55], [-0.05, 0.02, 0.6]]} r={0.07} c={nuc} seg={12} radial={8} seed={seed + 4} />
          <Tube1 pts={[[0.16, 0.08, 0.58], [0.3, 0.2, 0.54]]} r={0.07} c={nuc} seg={12} radial={8} seed={seed + 5} />
        </group>
      ) : bigNucleus ? (
        <group>
          <Mass p={[0, 0.02, 0.42]} r={0.7} c={nuc} c2="#5a8ad4" seed={seed + 1} amp={0.07} />
          <Mass p={[0.2, 0.24, 1.0]} r={0.17} c="#1e3a6a" c2="#2a5aa8" seed={seed + 2} amp={0.1} />
          <Granules items={surfaceGranules(40, 0.64, '#8ab4e8', seed * 43, 0.5, 1.0, 0.6)} r={0.05} />
        </group>
      ) : kind === 'plasma' ? (
        <group>
          <Mass p={[-0.38, 0.3, 0.52]} r={0.48} c={nuc} c2="#5a8ad4" seed={seed + 1} amp={0.08} />
          {/* Chất nhiễm sắc mặt đồng hồ + lưới nội chất xếp lớp + Golgi */}
          <Granules items={surfaceGranules(26, 0.44, '#dbeafe', seed * 47, 0.7, 1.2, 0.5)} r={0.06} />
          {[0.52, 0.62, 0.72, 0.82, 0.92].map((rr, i) => (
            <Tube1 key={i} pts={[[-0.75, -0.05 - i * 0.13, 0.72], [-0.15, -0.38 - i * 0.11, 0.86], [0.55, -0.32 - i * 0.1, 0.8], [0.82, 0.02 - i * 0.08, 0.68]]}
              r={0.055} c="#2563eb" profile={u => 0.7 + Math.sin(u * Math.PI) * 0.5} seg={44} radial={9} seed={seed + 10 + i} />
          ))}
          <Mass p={[0.28, 0.28, 0.55]} r={0.3} c="#f2d492" c2="#fbe8b8" s={[1.25, 0.62, 0.55]} seed={seed + 14} amp={0.13} />
        </group>
      ) : (
        <group>
          {/* Nhân hình hạt đậu (đại thực bào) / nhân tế bào nhiễm virus */}
          <Mass p={[-0.3, 0.28, 0.42]} r={0.48} c={nuc} c2="#8a6ac4" s={[1.2, 0.85, 0.68]} rot={[0, 0, 0.5]} seed={seed + 1} amp={0.1} />
          <Mass p={[-0.12, 0.42, 0.78]} r={0.17} c="#3a2a6a" c2="#5a4a9a" seed={seed + 2} amp={0.1} />
          {/* Không bào + lysosome */}
          <Mass p={[0.42, -0.32, 0.5]} r={0.34} c="#e8f2fb" c2="#ffffff" s={[1.1, 0.9, 0.62]} seed={seed + 3} amp={0.08} o={0.75} rough={0.25} />
          <Mass p={[-0.5, -0.45, 0.48]} r={0.26} c="#dbeafe" c2="#ffffff" s={[1, 0.9, 0.6]} seed={seed + 4} amp={0.08} o={0.75} rough={0.25} />
          <Granules items={innerGranules(22, 0.7, ['#e85a7e', '#c43a5e', '#f2a8bc'], seed * 53, 0.7, 1.4)} r={0.055} />
        </group>
      )}
      {/* Ti thể cong */}
      {[[-0.55, -0.1, 0.62], [0.55, 0.45, 0.55], [0.15, -0.62, 0.58]].map((q, i) => (
        <Tube1 key={i} pts={[[q[0] - 0.16, q[1], q[2]], [q[0], q[1] + 0.09, q[2] + 0.04], [q[0] + 0.17, q[1] - 0.03, q[2]]]}
          r={0.075} c="#d97a4a" c2="#e89a5e" profile={u => 0.55 + Math.sin(u * Math.PI) * 0.6} seg={28} radial={10} seed={seed + 20 + i} />
      ))}
      {/* Thụ thể bề mặt (B/T/nhớ): cuống + đầu chẻ */}
      {receptors.map((rc, i) => (
        <group key={i}>
          <Tube1 pts={[rc.base, rc.tip]} r={0.03} c={nuc} profile={u => 1 - u * 0.3} seg={10} radial={7} seed={seed + 60 + i} />
          <Mass p={rc.tip} r={0.075} c={kind === 'memory' ? '#d97706' : '#38bdf8'} c2="#bae6fd" seed={seed + 80 + i} amp={0.16} />
        </group>
      ))}
      {kind === 'infected' && (
        <group>
          <VirusReal p={[0.45, -0.4, 0.72]} s={0.42} seed={seed + 30} />
          <VirusReal p={[-0.55, -0.55, 0.6]} s={0.34} seed={seed + 31} />
          {/* Kháng nguyên virus trình diện trên màng (MHC) */}
          {surfaceGranules(10, 1.02, '#dc2626', seed * 59, 1.1, 1.6, 0.8).map((g, i) => (
            <Mass key={i} p={g.p} r={0.09} c="#dc2626" c2="#f43f5e" seed={seed + 100 + i} amp={0.16} />
          ))}
        </group>
      )}
      {/* Chân giả vươn ôm mầm bệnh */}
      {engulf && reach ? (
        <group rotation={[0, 0, Math.atan2(reach[1], reach[0])]}>
          {/* chén màng mỏng lượn sóng ôm quanh mầm bệnh: vỏ hở mặt trước,
              miệng chén gợn sóng, thành màng trong mờ thấy mầm bệnh bên trong */}
          <Loft pts={[[0.45, 0, 0.05], [1.05, 0, 0.14], [1.62, 0, 0.2], [2.08, 0, 0.24]]}
            radii={[[0.5, 0.58], [0.8, 0.88], [0.76, 0.84], [0.5, 0.56]]}
            c={cyto} o={0.4} rough={0.42} seg={48} radial={26} noise={0.05} seed={seed + 130} capStart={false} capEnd={false} />
          <Loft pts={[[0.6, 0, 0.1], [1.15, 0, 0.18], [1.7, 0, 0.24]]}
            radii={[[0.42, 0.5], [0.66, 0.74], [0.6, 0.68]]}
            c={cyto2} o={0.28} rough={0.46} seg={40} radial={24} noise={0.06} seed={seed + 131} capStart={false} capEnd={false} />
          {/* mép miệng chén gợn màng (ruffles) quanh vòng ôm */}
          {Array.from({ length: 14 }, (_, i) => {
            const a = 0.65 + (i / 13) * (Math.PI * 2 - 1.3);
            return (
              <Mass key={i} p={[2.08 + Math.sin(i * 2.4) * 0.07, Math.cos(a) * 0.52, 0.24 + Math.sin(a) * 0.58]}
                r={0.11} c={cyto2} c2={cyto} s={[0.8, 1.15, 0.7]} seed={seed + 140 + i} amp={0.2} o={0.85} />
            );
          })}
        </group>
      ) : arms.map(a => (
        <Tube1 key={a.i} pts={a.pts} r={0.3} c={cyto} c2={cyto2}
          profile={u => (1 - u * 0.62) * (0.75 + Math.sin(u * Math.PI) * 0.45)}
          seg={44} radial={16} noise={0.07} seed={seed + 120 + a.i} o={0.96} />
      ))}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Hàng rào da/niêm mạc + mạch viêm + ống tiêm                         */
/* ------------------------------------------------------------------ */
function slabGeometry(w: number, h: number, d: number, seed: number, cA: string, cB: string, wave: number): THREE.BufferGeometry {
  return geo(`slab|${w}|${h}|${d}|${seed}|${cA}|${cB}|${wave}`, () => {
    const nx = 30, ny = 18;
    const pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [];
    // Mặt trước (z=d/2) gợn sóng + mặt sau phẳng, nối mép quanh
    const front: number[] = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const x = (i / nx - 0.5) * w, y = (j / ny - 0.5) * h;
      const z = d / 2 + wave * (fbm(x * 2.4 + seed, y * 2.4, seed) - 0.5) * 2;
      front.push(pos.length / 3);
      pos.push(x, y, z); uv.push(i / nx * 3, j / ny * 3);
      const c = mixC(cA, cB, clamp01(fbm(x * 3 + seed, y * 3, seed * 2) * 1.1));
      col.push(c.r, c.g, c.b);
    }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const a = front[j * (nx + 1) + i], b = a + 1, c2 = front[(j + 1) * (nx + 1) + i], d2 = c2 + 1;
      idx.push(a, b, c2, b, d2, c2);
    }
    const backBase = pos.length / 3;
    pos.push(-w / 2, -h / 2, -d / 2, w / 2, -h / 2, -d / 2, w / 2, h / 2, -d / 2, -w / 2, h / 2, -d / 2);
    for (let k = 0; k < 4; k++) { const c = mixC(cA, cB, 0.4); col.push(c.r, c.g, c.b); uv.push(k, 0); }
    idx.push(backBase, backBase + 2, backBase + 1, backBase, backBase + 3, backBase + 2);
    const edge = (a: number, b: number, ba: number, bb: number) => idx.push(a, ba, b, b, ba, bb);
    for (let i = 0; i < nx; i++) {
      edge(front[i], front[i + 1], backBase, backBase + 1);
      edge(front[ny * (nx + 1) + i + 1], front[ny * (nx + 1) + i], backBase + 2, backBase + 3);
    }
    for (let j = 0; j < ny; j++) {
      edge(front[(j + 1) * (nx + 1)], front[j * (nx + 1)], backBase + 3, backBase);
      edge(front[j * (nx + 1) + nx], front[(j + 1) * (nx + 1) + nx], backBase + 1, backBase + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });
}

/** Lát cắt da: biểu bì sừng hoá, trung bì collagen, nang lông, tuyến bã/mồ hôi, mao mạch */
export const SkinBarrier: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => {
  const keratinocytes = useMemo(() => {
    const rnd = rng(151);
    const items: Granule[] = [];
    for (let row = 0; row < 4; row++) for (let i = 0; i < 11; i++) {
      items.push({
        p: [-0.95 + i * 0.19 + (rnd() - 0.5) * 0.05, 1.02 + row * 0.17, 0.34 + (rnd() - 0.5) * 0.06],
        s: 1.5 + rnd() * 0.5, sy: 0.55, rot: [0, 0, (rnd() - 0.5) * 0.4],
        c: ['#f2c9a4', '#eebd94', '#f6d8b4'][Math.floor(rnd() * 3)],
      });
    }
    return items;
  }, []);
  const collagen = useMemo(() => {
    const rnd = rng(152);
    return Array.from({ length: 7 }, (_, i) => {
      const y = 0.55 - i * 0.26;
      return [[-1.0, y, 0.3], [-0.4, y + (rnd() - 0.5) * 0.22, 0.38], [0.35, y + (rnd() - 0.5) * 0.22, 0.32], [1.0, y + (rnd() - 0.5) * 0.16, 0.36]] as V3[];
    });
  }, []);
  return (
    <group position={p} scale={s} rotation={rot}>
      {/* Trung bì + biểu bì + lớp sừng + chất nhầy bề mặt */}
      <mesh geometry={slabGeometry(2.1, 2.5, 0.55, 153, '#e8a184', '#f2bca0', 0.05)} position={[0, -0.45, 0]} material={vmat(1, 0.56)} receiveShadow />
      <mesh geometry={slabGeometry(2.1, 0.85, 0.6, 154, '#eebd94', '#f6d8b4', 0.07)} position={[0, 1.22, 0.02]} material={vmat(1, 0.52)} receiveShadow />
      <Granules items={keratinocytes} r={0.075} />
      <mesh geometry={slabGeometry(2.14, 0.3, 0.66, 155, '#f8e3c2', '#fdf0d8', 0.09)} position={[0, 1.72, 0.04]} material={vmat(0.92, 0.4)} />
      <mesh geometry={slabGeometry(2.16, 0.22, 0.7, 156, '#bfe3d8', '#dff2ea', 0.12)} position={[0, 1.95, 0.06]} material={vmat(0.5, 0.22)} />
      {collagen.map((pts, i) => (
        <Tube1 key={i} pts={pts} r={0.045} c="#f6d8c2" c2="#eebd9e" profile={u => 0.7 + Math.sin(u * Math.PI) * 0.5} seg={44} radial={8} seed={160 + i} />
      ))}
      {/* Nang lông + sợi lông + tuyến bã */}
      <Tube1 pts={[[0.45, -0.7, 0.34], [0.55, 0.3, 0.4], [0.68, 1.35, 0.44], [0.82, 2.3, 0.5]]}
        r={0.045} c="#4a3421" c2="#6a4a2e" profile={u => 1.25 - u * 0.75} seg={48} radial={11} seed={171} />
      <Mass p={[0.42, -0.78, 0.34]} r={0.2} c="#8a5a3a" c2="#a87a4e" s={[1, 1.25, 0.8]} seed={172} amp={0.12} />
      <Granules items={innerGranules(20, 0.3, ['#f2d492', '#e8c98a', '#fbe8b8'], 173, 0.8, 1.5)} r={0.07} />
      <group position={[0.78, 0.55, 0.42]}>
        <Granules items={innerGranules(18, 0.24, ['#f2d492', '#e8c98a'], 174, 0.8, 1.4)} r={0.065} />
      </group>
      {/* Tuyến mồ hôi cuộn + ống dẫn xoắn lên bề mặt */}
      <Tube1 pts={Array.from({ length: 25 }, (_, i) => {
        const a = (i / 24) * Math.PI * 6;
        return [-0.62 + Math.cos(a) * 0.24, -1.25 + (i / 24) * 0.4, 0.36 + Math.sin(a) * 0.14] as V3;
      })} r={0.07} c="#7ab8d4" c2="#a8d4e8" seg={90} radial={10} seed={175} />
      <Tube1 pts={[[-0.62, -0.85, 0.4], [-0.5, -0.1, 0.46], [-0.68, 0.7, 0.44], [-0.55, 1.5, 0.48], [-0.6, 2.0, 0.5]]}
        r={0.045} c="#8ac4de" c2="#b8e0f0" seg={56} radial={9} seed={176} />
      {/* Mao mạch trung bì + đầu dây thần kinh */}
      <Tube1 pts={[[-1.0, -1.45, 0.36], [-0.45, -1.15, 0.44], [0.1, -1.5, 0.4], [0.7, -1.2, 0.44], [1.05, -1.45, 0.38]]}
        r={0.09} c="#c43a3a" c2="#e85a5a" profile={u => 0.8 + Math.sin(u * Math.PI * 3) * 0.25} seg={56} radial={12} seed={177} />
      <Tube1 pts={[[0.15, -1.6, 0.4], [0.05, -0.8, 0.48], [0.18, 0.1, 0.5], [0.1, 0.85, 0.52]]}
        r={0.04} c="#e8d492" c2="#f2e2ae" profile={u => 1 - u * 0.55} seg={44} radial={8} seed={178} />
      <Mass p={[0.1, 0.95, 0.52]} r={0.11} c="#d9b84a" c2="#e8d492" s={[0.8, 1.3, 0.7]} seed={179} amp={0.13} />
    </group>
  );
};

/** Hồng cầu lõm hai mặt (lưới tham số) dùng instanced */
function rbcGeometry(): THREE.BufferGeometry {
  return geo('rbc', () => {
    const nu = 26, nv = 16;
    const pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let j = 0; j <= nv; j++) {
      const phi = (j / nv) * Math.PI;
      for (let i = 0; i <= nu; i++) {
        const th = (i / nu) * Math.PI * 2;
        const sx = Math.sin(phi) * Math.cos(th), sy = Math.cos(phi), sz = Math.sin(phi) * Math.sin(th);
        const dimple = 1 - 0.62 * Math.exp(-(sx * sx + sz * sz) / 0.1) * Math.abs(sy);
        const p: V3 = [sx * 0.16, sy * 0.075 * dimple + Math.sign(sy) * 0.012, sz * 0.16];
        pos.push(...p); uv.push(i / nu * 2, j / nv * 2);
        const c = mixC('#a81e1e', '#e85a4a', clamp01(0.35 + Math.abs(sy) * 0.3 + fbm(th, phi, 3) * 0.4));
        col.push(c.r, c.g, c.b);
      }
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + 1, c2 = a + nu + 1, d2 = c2 + 1;
      idx.push(a, c2, b, b, c2, d2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });
}
export const RbcCluster: React.FC<{ items: { p: V3; rot?: V3; s?: number }[] }> = ({ items }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    items.forEach((it, i) => {
      e.set(...(it.rot ?? [0, 0, 0])); q.setFromEuler(e);
      const sc = it.s ?? 1;
      m.compose(new THREE.Vector3(...it.p), q, new THREE.Vector3(sc, sc, sc));
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [items]);
  return <instancedMesh key={items.length} ref={ref} args={[rbcGeometry(), vmat(1, 0.38), items.length]} frustumCulled={false} />;
};

/** Mạch máu viêm cắt mở: lòng mạch, hồng cầu, bạch cầu bám + xuyên mạch, tế bào mast */
export const VesselInflamed: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => {
  const rbcs = useMemo(() => {
    const rnd = rng(181);
    return Array.from({ length: 26 }, () => ({
      p: [-1.55 + rnd() * 3.1, -0.42 + (rnd() - 0.5) * 0.55 + Math.sin(rnd() * 6) * 0.08, 0.18 + (rnd() - 0.5) * 0.4] as V3,
      rot: [rnd() * 3, rnd() * 3, rnd() * 3] as V3, s: 0.85 + rnd() * 0.4,
    }));
  }, []);
  return (
    <group position={p} scale={s} rotation={rot}>
      {/* Thành mạch cắt mở phía trước (loft cung hở, mép cắt có viền) */}
      <Loft pts={[[-1.85, -0.85, -0.1], [-0.7, -0.42, 0], [0.55, -0.02, 0], [1.8, 0.42, -0.08]]}
        radii={[0.62, 0.68, 0.68, 0.6]} c="#c45a62" o={0.98} rough={0.42} seg={64} radial={26}
        thetaStart={0.72} thetaLength={Math.PI * 2 - 1.44} noise={0.03} seed={182} rimC="#e89aa0" stripe={26} />
      <Loft pts={[[-1.85, -0.85, -0.08], [-0.7, -0.42, 0.02], [0.55, -0.02, 0.02], [1.8, 0.42, -0.06]]}
        radii={[0.5, 0.56, 0.56, 0.48]} c="#e8a8a8" o={0.95} rough={0.48} seg={64} radial={24}
        thetaStart={0.78} thetaLength={Math.PI * 2 - 1.56} noise={0.035} seed={183} rimC="#f2c4c4" />
      <RbcCluster items={rbcs} />
      {/* Bạch cầu lăn bám nội mạc + bạch cầu xuyên mạch (thắt eo) */}
      <CellReal kind="neutrophil" p={[-0.85, -0.05, 0.42]} s={0.42} seed={184} />
      <group position={[0.72, 0.62, 0.42]}>
        <Mass r={0.4} c="#d8c8f0" c2="#ece2fa" s={[1, 1.35, 0.85]} seed={185} amp={0.15} o={0.96} />
        <Mass p={[0, 0.18, 0.26]} r={0.2} c="#7a5ab8" c2="#9a7ad4" s={[1.05, 0.9, 0.65]} seed={186} amp={0.14} />
        <Granules items={surfaceGranules(36, 0.42, '#ece2fa', 187, 0.8, 1.5, 0.45)} r={0.06} />
      </group>
      {/* Tế bào mast phóng histamine + phù nề trong mờ + đầu thần kinh đau */}
      <group position={[-1.35, 0.85, 0.35]}>
        <Mass r={0.42} c="#c47ab8" c2="#e0a8d4" seed={188} amp={0.13} o={0.96} />
        <Mass p={[0.05, 0.05, 0.3]} r={0.2} c="#7a3a6e" c2="#9a5a8e" seed={189} amp={0.1} />
        <Granules items={innerGranules(40, 0.36, ['#e85a9a', '#c43a7e', '#f2a8c8'], 190, 0.7, 1.4)} r={0.05} />
      </group>
      <Granules items={innerGranules(30, 0.55, ['#f43f5e', '#fb7185'], 191, 0.5, 1.0)} r={0.04} />
      <group position={[-0.55, 0.72, 0.45]}>
        <Granules items={innerGranules(26, 0.45, ['#f43f5e', '#fb7185', '#fda4af'], 192, 0.5, 1.0)} r={0.04} />
      </group>
      <Mass p={[1.45, 1.0, 0.15]} r={0.62} c="#f2c4c4" c2="#fbe2e2" s={[1.3, 0.85, 0.7]} seed={193} amp={0.16} o={0.5} rough={0.3} />
      <Tube1 pts={[[1.75, -0.75, 0.4], [1.55, -0.05, 0.52], [1.68, 0.55, 0.5]]}
        r={0.04} c="#e8d492" c2="#f2e2ae" profile={u => 1 - u * 0.5} seg={36} radial={8} seed={194} />
      <Granules items={surfaceGranules(14, 0.16, '#d9b84a', 195, 0.8, 1.4, 0.7)} r={0.045} />
      <group position={[1.68, 0.68, 0.5]}>
        <Granules items={surfaceGranules(14, 0.15, '#d9b84a', 196, 0.8, 1.4, 0.7)} r={0.045} />
      </group>
    </group>
  );
};

/** Ống tiêm vaccine: thân trong, dung dịch, pít-tông, kim, vạch chia */
export const SyringeReal: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    <Tube1 pts={[[0, -0.95, 0], [0, 0.1, 0], [0, 0.85, 0]]} r={0.34} c="#cfe8f2" c2="#e8f4fa"
      profile={u => (u < 0.06 ? 0.45 + u * 9 : u > 0.94 ? 1.12 : 1)} seg={48} radial={22} noise={0.008} seed={201} o={0.38} rough={0.14} />
    <Tube1 pts={[[0, -0.88, 0.02], [0, -0.1, 0.02], [0, 0.28, 0.02]]} r={0.29} c="#4ade80" c2="#86efac"
      profile={u => (u < 0.08 ? 0.5 + u * 6 : 1)} seg={40} radial={20} noise={0.01} seed={202} o={0.88} rough={0.25} />
    <Tube1 pts={[[0, 0.3, 0.03], [0, 0.48, 0.03]]} r={0.3} c="#334155" c2="#475569" seg={16} radial={20} seed={203} rough={0.6} />
    <Tube1 pts={[[0, 0.48, 0.02], [0, 1.15, 0.02]]} r={0.07} c="#94a3b8" c2="#cbd5e1" seg={24} radial={10} seed={204} rough={0.4} />
    <Mass p={[0, 1.28, 0.02]} r={0.3} c="#38bdf8" c2="#7dd3fc" s={[1.65, 0.42, 0.72]} seed={205} amp={0.04} rough={0.4} />
    <Mass p={[0, 0.9, 0.02]} r={0.34} c="#7dd3fc" c2="#bae6fd" s={[1.9, 0.3, 0.85]} seed={206} amp={0.04} o={0.85} rough={0.35} />
    <Tube1 pts={[[0, -0.95, 0.02], [0, -1.18, 0.02]]} r={0.13} c="#22c55e" c2="#4ade80"
      profile={u => 1 - u * 0.45} seg={20} radial={14} seed={207} o={0.9} />
    <Tube1 pts={[[0, -1.16, 0.03], [0.01, -1.95, 0.05]]} r={0.022} c="#cbd5e1" c2="#f1f5f9"
      profile={u => 1 - u * 0.55} seg={28} radial={8} seed={208} rough={0.25} />
    {[-0.55, -0.25, 0.05, 0.35, 0.62].map((y, i) => (
      <Tube1 key={i} pts={[[-0.3, y, 0.3], [i % 2 ? -0.12 : -0.02, y, 0.34]]} r={0.016} c="#475569" seg={8} radial={6} seed={210 + i} />
    ))}
  </group>
);

/** Lọ vaccine thuỷ tinh: thân, vai, cổ, nắp nhôm + nút cao su, nhãn giấy, dung dịch */
export const VaccineVial: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    <Tube1 pts={[[0, -0.72, 0], [0, -0.1, 0], [0, 0.34, 0], [0, 0.56, 0]]} r={0.42} c="#d8edf2" c2="#eef7fa"
      profile={u => (u < 0.05 ? 0.86 + u * 2.8 : u > 0.82 ? 1 - (u - 0.82) * 2.4 : 1)}
      seg={52} radial={24} noise={0.008} seed={231} o={0.4} rough={0.14} />
    <Tube1 pts={[[0, -0.66, 0.02], [0, -0.05, 0.02], [0, 0.2, 0.02]]} r={0.37} c="#7dd3a8" c2="#a7e8c4"
      profile={u => (u < 0.06 ? 0.88 + u * 2 : 1)} seg={40} radial={22} noise={0.01} seed={232} o={0.85} rough={0.25} />
    {/* Nhãn giấy quấn thân + vạch chữ */}
    <Tube1 pts={[[0, -0.42, 0.03], [0, 0.12, 0.03]]} r={0.435} c="#f8fafc" c2="#e2e8f0"
      seg={24} radial={24} noise={0.004} seed={233} o={0.96} rough={0.65} />
    {[-0.28, -0.12, 0.04].map((y, i) => (
      <Tube1 key={i} pts={[[-0.3, y, 0.44], [0.3 - i * 0.09, y, 0.44]]} r={0.022} c={i === 0 ? '#16a34a' : '#94a3b8'}
        seg={10} radial={6} seed={234 + i} rough={0.7} />
    ))}
    {/* Cổ lọ + nắp nhôm dập + nút cao su xám ở giữa */}
    <Tube1 pts={[[0, 0.52, 0.01], [0, 0.72, 0.01]]} r={0.24} c="#cfe6ee" c2="#e8f4fa"
      seg={20} radial={20} noise={0.008} seed={237} o={0.55} rough={0.16} />
    <Tube1 pts={[[0, 0.66, 0.02], [0, 0.94, 0.02]]} r={0.3} c="#b6c2cc" c2="#d7e0e7"
      profile={u => (u > 0.86 ? 1 - (u - 0.86) * 1.6 : 1)} seg={28} radial={24} noise={0.02} seed={238} rough={0.38} />
    <Tube1 pts={[[0, 0.9, 0.03], [0, 0.99, 0.03]]} r={0.17} c="#64748b" c2="#94a3b8"
      seg={14} radial={18} noise={0.015} seed={239} rough={0.72} />
  </group>
);

/* ------------------------------------------------------------------ */
/* Nephron một ống liên tục + cầu thận mao mạch cuộn                   */
/* ------------------------------------------------------------------ */
/** Đường ống nephron: nang Bowman → lượn gần → Henle → lượn xa → ống góp.
    MỘT đường cong duy nhất, các đoạn nối liền không hở. */
export const NEPHRON_PTS: V3[] = [
  [-1.18, 0.92, 0.42], [-0.72, 1.22, 0.48], [-0.08, 1.08, 0.44], [0.3, 0.68, 0.5],
  [-0.1, 0.34, 0.44], [-0.58, 0.24, 0.46], [-0.5, -0.55, 0.5], [-0.38, -1.45, 0.46],
  [-0.02, -1.82, 0.5], [0.34, -1.5, 0.46], [0.48, -0.6, 0.5], [0.62, 0.22, 0.46],
  [1.08, 0.6, 0.5], [1.6, 0.52, 0.44], [1.66, 0.02, 0.5], [1.96, -0.34, 0.46],
  [2.0, -1.05, 0.42], [2.04, -1.78, 0.38],
];
/** Điểm chảy dịch lọc suốt ống (cho Flow ở bài học) */
export const NEPHRON_FLOW: V3[] = NEPHRON_PTS.map(([x, y, z]) => [x, y, z + 0.24] as V3);

/** Búi mao mạch cầu thận: nhiều vòng cuộn 3D đan nhau từ tiểu ĐM đến/đi */
const GlomerularTuft: React.FC<{ s?: number; seed?: number }> = ({ s = 1, seed = 221 }) => {
  const loops = useMemo(() => {
    const rnd = rng(seed);
    return Array.from({ length: 7 }, (_, k) => {
      const pts: V3[] = [];
      const tilt = rnd() * Math.PI, phase = rnd() * Math.PI * 2;
      const R = 0.34 + rnd() * 0.14;
      for (let i = 0; i <= 20; i++) {
        const u = i / 20, a = phase + u * Math.PI * 2.15;
        const rr = R * (0.72 + 0.4 * Math.sin(u * Math.PI));
        const x = Math.cos(a) * rr, y = Math.sin(a) * rr * 0.92;
        pts.push([
          (x * Math.cos(tilt) - y * Math.sin(tilt) * 0.4) * s,
          (y * Math.cos(tilt * 0.6) + x * Math.sin(tilt) * 0.35) * s,
          (Math.sin(a * 1.7 + k) * 0.2 + 0.1) * s,
        ]);
      }
      return pts;
    });
  }, [s, seed]);
  return (
    <group>
      {loops.map((pts, i) => (
        <Tube1 key={i} pts={pts} r={0.085 * s} c={i % 2 ? '#b91c1c' : '#dc2626'} c2="#f87171"
          profile={u => 0.72 + Math.sin(u * Math.PI) * 0.42} seg={72} radial={12} noise={0.04} seed={seed + i} rough={0.36} />
      ))}
      {/* Tế bào gian mạch nâng đỡ búi mao mạch */}
      <Mass r={0.3 * s} c="#d98a7a" c2="#e8a894" s={[1.1, 0.95, 0.7]} seed={seed + 20} amp={0.16} o={0.9} />
      <Granules items={innerGranules(26, 0.42 * s, ['#fca5a5', '#f87171', '#fecaca'], seed + 21, 0.7, 1.3)} r={0.05 * s} />
    </group>
  );
};

/** Nang Bowman hai lớp + tế bào có chân (podocyte) ôm cầu thận */
const BowmanCapsule: React.FC<{ r?: number; seed?: number }> = ({ r = 0.66, seed = 241 }) => {
  const podocytes = useMemo(() => {
    const rnd = rng(seed);
    return Array.from({ length: 12 }, () => {
      const th = rnd() * Math.PI * 2, ph = 0.7 + rnd() * 1.7;
      const d: V3 = [Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)];
      return [d[0] * r * 0.82, d[1] * r * 0.82, d[2] * r * 0.82 + 0.06] as V3;
    });
  }, [r, seed]);
  return (
    <group>
      <Cup r={r} open={2.25} c="#bae6fd" c2="#e0f2fe" rot={[Math.PI / 2 + 0.42, 0, -0.35]} seed={seed} o={0.42} rough={0.22} wobble={0.05} />
      <Cup r={r * 0.86} open={2.3} c="#7dd3fc" c2="#bae6fd" rot={[Math.PI / 2 + 0.42, 0, -0.35]} seed={seed + 1} o={0.3} rough={0.22} wobble={0.06} />
      {podocytes.map((q, i) => (
        <group key={i}>
          <Mass p={q} r={r * 0.17} c="#38bdf8" c2="#7dd3fc" s={[1.15, 0.85, 0.7]} seed={seed + 10 + i} amp={0.16} o={0.95} />
          <Tube1 pts={[q, [q[0] * 0.62, q[1] * 0.62, q[2] * 0.7]]} r={r * 0.045} c="#0284c7"
            profile={u => 1 - u * 0.5} seg={14} radial={7} seed={seed + 30 + i} />
        </group>
      ))}
    </group>
  );
};

export const NephronReal: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => {
  const brush = useMemo(() => {
    // Vi nhung mao bờ bàn chải dọc ống lượn gần (đoạn đầu đường ống)
    const curve = new THREE.CatmullRomCurve3(NEPHRON_PTS.map(q => new THREE.Vector3(...q)));
    const rnd = rng(261);
    const items: Granule[] = [];
    for (let i = 0; i < 130; i++) {
      const u = rnd() * 0.3;
      const c = curve.getPointAt(u);
      const a = rnd() * Math.PI * 2;
      items.push({
        p: [c.x + Math.cos(a) * 0.17, c.y + Math.sin(a) * 0.17, c.z + 0.1 + rnd() * 0.12],
        s: 0.7 + rnd() * 0.8, sy: 1.5 + rnd(), rot: [rnd() * 3, rnd() * 3, rnd() * 3],
        c: ['#fbbf24', '#f59e0b', '#fde68a'][Math.floor(rnd() * 3)],
      });
    }
    return items;
  }, []);
  const peri = useMemo(() => {
    // Mao mạch quanh ống xoắn quanh đoạn lượn gần–lượn xa
    const curve = new THREE.CatmullRomCurve3(NEPHRON_PTS.map(q => new THREE.Vector3(...q)));
    const pts: V3[] = [];
    for (let i = 0; i <= 60; i++) {
      const u = 0.04 + (i / 60) * 0.72;
      const c = curve.getPointAt(u);
      const a = i * 0.85;
      pts.push([c.x + Math.cos(a) * 0.3, c.y + Math.sin(a) * 0.3, c.z - 0.12]);
    }
    return pts;
  }, []);
  return (
    <group position={p} scale={s} rotation={rot}>
      {/* Cầu thận + nang Bowman ở đầu ống */}
      <group position={[-1.55, 1.05, 0.34]}>
        <Tube1 pts={[[-0.95, 0.42, -0.05], [-0.45, 0.2, 0.02], [-0.12, 0.05, 0.06]]}
          r={0.15} c="#b91c1c" c2="#dc2626" profile={u => 1.15 - u * 0.3} seg={36} radial={14} seed={262} rough={0.36} />
        <Tube1 pts={[[0.14, 0.28, 0.04], [0.5, 0.55, 0], [0.95, 0.72, -0.05]]}
          r={0.1} c="#2563eb" c2="#60a5fa" profile={u => 0.85 + u * 0.3} seg={36} radial={12} seed={263} rough={0.36} />
        <GlomerularTuft s={1} seed={264} />
        <BowmanCapsule r={0.68} seed={265} />
      </group>
      {/* MỘT ống liên tục duy nhất: bán kính + màu đổi dần theo đoạn */}
      <mesh
        geometry={tubeGeometry('nephron-main', NEPHRON_PTS,
          u => u < 0.3 ? 0.175 : u < 0.42 ? 0.175 - (u - 0.3) * 0.55 : u < 0.62 ? 0.105 + Math.sin((u - 0.42) / 0.2 * Math.PI) * 0.02
            : u < 0.8 ? 0.16 : u < 0.86 ? 0.16 + (u - 0.8) * 0.7 : 0.2,
          u => {
            const stops: [number, string][] = [[0, '#f59e0b'], [0.3, '#fbbf24'], [0.45, '#38bdf8'], [0.62, '#7dd3fc'], [0.72, '#a78bfa'], [0.84, '#c4b5fd'], [0.9, '#d97706'], [1, '#b45309']];
            for (let i = 1; i < stops.length; i++) {
              if (u <= stops[i][0]) {
                const f = (u - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]);
                return mixC(stops[i - 1][1], stops[i][1], f);
              }
            }
            return new THREE.Color('#b45309');
          }, 220, 18, 0.035, 266)}
        material={vmat(0.97, 0.42)} receiveShadow />
      <Granules items={brush} r={0.032} />
      <Tube1 pts={peri} r={0.052} c="#c43a3a" c2="#e85a5a" profile={u => 0.8 + Math.sin(u * Math.PI * 6) * 0.25}
        seg={180} radial={9} noise={0.03} seed={267} rough={0.38} />
      {/* Ống góp nhận thêm nephron khác đổ vào */}
      <Tube1 pts={[[1.35, 1.25, 0.3], [1.72, 0.75, 0.38], [1.97, 0.05, 0.44]]}
        r={0.13} c="#d97706" c2="#f59e0b" profile={u => 0.8 + u * 0.35} seg={44} radial={14} seed={268} />
      <Tube1 pts={[[2.55, 1.1, 0.28], [2.3, 0.55, 0.36], [2.02, -0.15, 0.42]]}
        r={0.12} c="#b45309" c2="#d97706" profile={u => 0.8 + u * 0.35} seg={44} radial={14} seed={269} />
    </group>
  );
};

/** Cầu thận phóng lớn: lọc qua màng, protein/hồng cầu bị giữ lại */
export const GlomerulusBig: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => {
  const rbcs = useMemo(() => {
    const rnd = rng(281);
    return Array.from({ length: 16 }, () => {
      const th = rnd() * Math.PI * 2, ph = Math.acos(2 * rnd() - 1), rr = 0.35 + rnd() * 0.5;
      return {
        p: [rr * Math.sin(ph) * Math.cos(th), rr * Math.cos(ph), 0.25 + rr * Math.sin(ph) * Math.sin(th) * 0.5] as V3,
        rot: [rnd() * 3, rnd() * 3, rnd() * 3] as V3, s: 1.15 + rnd() * 0.5,
      };
    });
  }, []);
  const filtrate = useMemo(() => innerGranules(46, 1.05, ['#38bdf8', '#7dd3fc', '#f59e0b', '#a78bfa'], 282, 0.6, 1.2), []);
  return (
    <group position={p} scale={s} rotation={rot}>
      {/* Tiểu động mạch đến (to, áp suất cao) → búi mao mạch → tiểu ĐM đi (nhỏ hơn) */}
      <Tube1 pts={[[-2.3, 1.15, 0.1], [-1.5, 0.75, 0.22], [-0.75, 0.35, 0.3], [-0.3, 0.12, 0.34]]}
        r={0.3} c="#b91c1c" c2="#dc2626" profile={u => 1.2 - u * 0.35} seg={52} radial={18} seed={283} rough={0.36} />
      <Tube1 pts={[[0.35, 0.55, 0.3], [0.95, 0.95, 0.22], [1.65, 1.3, 0.12], [2.3, 1.5, 0.05]]}
        r={0.2} c="#2563eb" c2="#60a5fa" profile={u => 0.85 + u * 0.35} seg={52} radial={16} seed={284} rough={0.36} />
      <group position={[0, 0, 0.22]}>
        <GlomerularTuft s={2.05} seed={285} />
      </group>
      <RbcCluster items={rbcs} />
      {/* Protein lớn bị giữ trong mao mạch */}
      <Granules items={innerGranules(18, 0.72, ['#f59e0b', '#d97706', '#fbbf24'], 286, 1.2, 1.9)} r={0.07} />
      <BowmanCapsule r={1.42} seed={287} />
      {/* Dịch lọc trong khoang nang + ống lượn gần bắt đầu ngay tại nang */}
      <group position={[0, -0.15, 0.55]}>
        <Granules items={filtrate} r={0.055} o={0.95} />
      </group>
      <Tube1 pts={[[0.85, -0.95, 0.42], [1.7, -1.25, 0.46], [2.6, -1.05, 0.42], [3.35, -1.35, 0.4]]}
        r={0.34} c="#f59e0b" c2="#fbbf24" profile={u => 0.75 + Math.sin(u * Math.PI) * 0.4} seg={56} radial={18} seed={288} />
      <Granules items={surfaceGranules(60, 0.36, '#fde68a', 289, 0.7, 1.3, 1.4)} r={0.04} />
      <group position={[2.15, -1.12, 0.72]}>
        <Granules items={surfaceGranules(50, 0.34, '#fde68a', 290, 0.7, 1.3, 1.4)} r={0.04} />
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Cảm ứng: neuron, tai, não, cơ, cây hướng sáng, thụ thể da           */
/* ------------------------------------------------------------------ */
export const NeuronReal: React.FC<{ p?: V3; s?: number; rot?: V3; seed?: number }> = ({ p = [0, 0, 0], s = 1, rot, seed = 301 }) => {
  const dendrites = useMemo(() => {
    const rnd = rng(seed);
    const branches: { pts: V3[]; r: number }[] = [];
    const grow = (from: V3, dir: THREE.Vector3, len: number, r: number, depth: number) => {
      const mid = new THREE.Vector3(...from).add(dir.clone().multiplyScalar(len * 0.55))
        .add(new THREE.Vector3((rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.2));
      const end = new THREE.Vector3(...from).add(dir.clone().multiplyScalar(len))
        .add(new THREE.Vector3((rnd() - 0.5) * 0.35, (rnd() - 0.5) * 0.35, (rnd() - 0.5) * 0.2));
      branches.push({ pts: [from, mid.toArray() as V3, end.toArray() as V3], r });
      if (depth <= 0) return;
      for (let k = 0; k < 2; k++) {
        const nd = dir.clone()
          .add(new THREE.Vector3((rnd() - 0.5) * 1.1, (rnd() - 0.5) * 1.1, (rnd() - 0.5) * 0.5)).normalize();
        grow(end.toArray() as V3, nd, len * 0.68, r * 0.66, depth - 1);
      }
    };
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * 0.72 + (i / 4) * Math.PI * 1.15;
      grow([-1.85, 0.15, 0.1], new THREE.Vector3(Math.cos(a), Math.sin(a), (rnd() - 0.5) * 0.4).normalize(), 0.95, 0.085, 2);
    }
    return branches;
  }, [seed]);
  const spines = useMemo(() => surfaceGranules(46, 1.15, '#f2c46a', seed + 5, 0.6, 1.1, 1.5), [seed]);
  return (
    <group position={p} scale={s} rotation={rot}>
      {/* Thân neuron + nhân + thể Nissl */}
      <Mass p={[-1.85, 0.15, 0.1]} r={0.62} c="#f2b84a" c2="#f8d488" s={[1.08, 0.95, 0.85]} seed={seed + 1} amp={0.13} rough={0.44} />
      <Mass p={[-1.92, 0.22, 0.48]} r={0.3} c="#b45309" c2="#d97706" seed={seed + 2} amp={0.08} />
      <Mass p={[-1.85, 0.3, 0.72]} r={0.13} c="#78350f" c2="#92400e" seed={seed + 3} amp={0.1} />
      <group position={[-1.85, 0.15, 0.45]}>
        <Granules items={innerGranules(34, 0.5, ['#d97706', '#f59e0b', '#fbbf24'], seed + 4, 0.6, 1.2)} r={0.045} />
      </group>
      {dendrites.map((b, i) => (
        <Tube1 key={i} pts={b.pts} r={b.r} c="#e89a3a" c2="#f2c46a"
          profile={u => 1 - u * 0.62} seg={30} radial={10} noise={0.05} seed={seed + 10 + i} />
      ))}
      <group position={[-2.55, 0.55, 0.35]}>
        <Granules items={spines} r={0.04} />
      </group>
      {/* Gò sợi trục → sợi trục có bao myelin phân đoạn, eo Ranvier */}
      <Tube1 pts={[[-1.3, 0.12, 0.12], [-0.85, 0.08, 0.14], [-0.45, 0.12, 0.12]]}
        r={0.13} c="#f2b84a" c2="#f8d488" profile={u => 1.15 - u * 0.45} seg={32} radial={13} seed={seed + 40} />
      <Tube1 pts={[[-0.5, 0.12, 0.12], [0.7, 0.02, 0.1], [1.9, 0.14, 0.12], [2.9, 0.05, 0.1]]}
        r={0.075} c="#f8d488" c2="#fde8b8" seg={72} radial={11} seed={seed + 41} />
      {[-0.05, 0.95, 1.95].map((x, i) => (
        <Tube1 key={i} pts={[[x - 0.42, 0.1 - i * 0.015, 0.12], [x, 0.06 + i * 0.03, 0.13], [x + 0.42, 0.1, 0.12]]}
          r={0.165} c="#7dd3fc" c2="#bae6fd" profile={u => 0.62 + Math.sin(u * Math.PI) * 0.55}
          seg={44} radial={16} noise={0.04} seed={seed + 42 + i} rough={0.4} />
      ))}
      {[-0.05, 0.95, 1.95].map((x, i) => (
        <Mass key={i} p={[x + 0.18, 0.3, 0.3]} r={0.13} c="#0284c7" c2="#38bdf8" s={[1.25, 0.72, 0.62]} seed={seed + 46 + i} amp={0.12} />
      ))}
      {/* Cúc tận cùng + túi synapse */}
      {[[3.35, 0.5, 0.3], [3.5, 0.02, 0.36], [3.3, -0.45, 0.3]].map((q, i) => (
        <group key={i}>
          <Tube1 pts={[[2.9, 0.05, 0.12], [3.15, q[1] * 0.6, 0.22], q as V3]}
            r={0.055} c="#e89a3a" c2="#f2c46a" profile={u => 0.8 + u * 0.5} seg={32} radial={10} seed={seed + 50 + i} />
          <Mass p={q as V3} r={0.19} c="#f2b84a" c2="#f8d488" s={[1.1, 0.92, 0.85]} seed={seed + 54 + i} amp={0.13} />
          <group position={q as V3}>
            <Granules items={innerGranules(16, 0.14, ['#fff7ed', '#fde8b8', '#f59e0b'], seed + 58 + i, 0.6, 1.1)} r={0.035} />
          </group>
        </group>
      ))}
    </group>
  );
};

/** Tai: vành tai gấp nếp, ống tai, màng nhĩ, xương con, ốc tai, ống bán khuyên */
/** hideOuter: ẩn vành tai tự nặn khi đã thay bằng tai ngoài thật
 *  BodyParts3D (EarOuterReal, kit c2r4) — tai trong giữ sơ đồ thủ công
 *  vì BodyParts3D/HRA không có lưới ốc tai, xương con. */
export const EarReal: React.FC<{ p?: V3; s?: number; rot?: V3; hideOuter?: boolean }> = ({ p = [0, 0, 0], s = 1, rot, hideOuter }) => {
  const cochlea = useMemo(() => {
    const pts: V3[] = [];
    for (let i = 0; i <= 64; i++) {
      const u = i / 64, a = u * Math.PI * 5.2;
      const rr = 0.52 * (1 - u * 0.72);
      pts.push([1.05 + Math.cos(a) * rr, -0.72 + Math.sin(a) * rr * 0.92, 0.18 + u * 0.34]);
    }
    return pts;
  }, []);
  const canals = useMemo(() => [0, 1, 2].map(k => {
    const pts: V3[] = [];
    for (let i = 0; i <= 30; i++) {
      const u = i / 30, a = u * Math.PI * 1.55 + k * 0.5;
      const rr = 0.44;
      const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
      pts.push(k === 0 ? [1.02 + x, 0.78 + y, 0.2] : k === 1 ? [1.02 + x * 0.45, 0.78 + y, 0.2 + x * 0.8] : [1.02 + x, 0.78 + y * 0.5, 0.2 + y * 0.75]);
    }
    return pts;
  }), []);
  return (
    <group position={p} scale={s} rotation={rot}>
      {/* Vành tai: chén da gấp + gờ helix + dái tai (ẩn khi dùng tai thật) */}
      {!hideOuter && (<>
      <Cup p={[-1.35, 0.25, 0.05]} r={1.02} open={1.85} c="#e9b48f" c2="#f2c9a4"
        s={[0.82, 1.18, 0.55]} rot={[Math.PI / 2 + 0.35, 0.25, -0.18]} seed={321} wobble={0.09} rough={0.54} />
      <Tube1 pts={[[-1.95, 1.15, 0.42], [-2.12, 0.45, 0.5], [-1.95, -0.35, 0.46], [-1.55, -0.85, 0.4]]}
        r={0.11} c="#e5ab84" c2="#efc39c" profile={u => 0.75 + Math.sin(u * Math.PI) * 0.45} seg={52} radial={13} seed={322} />
      <Tube1 pts={[[-1.72, 0.82, 0.5], [-1.82, 0.25, 0.56], [-1.66, -0.3, 0.52]]}
        r={0.07} c="#d99a72" c2="#e9b48f" profile={u => 0.8 + Math.sin(u * Math.PI) * 0.4} seg={40} radial={11} seed={323} />
      <Mass p={[-1.42, -1.02, 0.36]} r={0.3} c="#e9b48f" c2="#f2c9a4" s={[0.85, 1.2, 0.62]} seed={324} amp={0.1} />
      <Mass p={[-1.08, 0.08, 0.5]} r={0.2} c="#d99a72" c2="#e9b48f" s={[0.8, 1.15, 0.6]} seed={325} amp={0.12} />
      </>)}
      {/* Ống tai ngoài → màng nhĩ */}
      <Tube1 pts={[[-1.05, 0.12, 0.28], [-0.45, 0.05, 0.24], [0.08, 0.0, 0.2]]}
        r={0.21} c="#c98a62" c2="#e0aa7e" profile={u => 1.1 - u * 0.3} seg={40} radial={16} noise={0.05} seed={326} />
      <Cup p={[0.22, 0, 0.2]} r={0.34} open={1.5} c="#f2e2c8" c2="#f8eed8"
        s={[0.55, 1, 1]} rot={[0, 0, Math.PI / 2 + 0.35]} seed={327} o={0.96} rough={0.35} />
      {/* Xương con: búa – đe – bàn đạp */}
      <Tube1 pts={[[0.3, 0.28, 0.24], [0.42, 0.02, 0.26], [0.4, -0.3, 0.24]]}
        r={0.07} c="#f2ead8" c2="#e8dcc4" profile={u => 1.25 - u * 0.6} seg={32} radial={11} seed={328} rough={0.42} />
      <Mass p={[0.52, 0.3, 0.26]} r={0.17} c="#f2ead8" c2="#e8dcc4" s={[1.15, 0.9, 0.8]} seed={329} amp={0.12} />
      <Tube1 pts={[[0.58, 0.18, 0.26], [0.66, -0.12, 0.24], [0.72, -0.34, 0.22]]}
        r={0.055} c="#e8dcc4" c2="#f2ead8" profile={u => 1.1 - u * 0.55} seg={32} radial={10} seed={330} rough={0.42} />
      <Tube1 pts={[[0.74, -0.36, 0.22], [0.9, -0.3, 0.2], [0.98, -0.42, 0.2], [0.86, -0.56, 0.2], [0.74, -0.5, 0.2]]}
        r={0.04} c="#f2ead8" c2="#e8dcc4" seg={40} radial={9} seed={331} rough={0.42} />
      {/* Ốc tai xoắn 2,5 vòng thuôn dần + ống bán khuyên */}
      <Tube1 pts={cochlea} r={0.17} c="#d9a86a" c2="#e8c48a"
        profile={u => (1 - u * 0.68) * (0.85 + Math.sin(u * Math.PI * 5) * 0.12)}
        seg={160} radial={15} noise={0.03} seed={332} rough={0.44} />
      <Tube1 pts={cochlea.map(([x, y, z]) => [x, y, z + 0.13] as V3)} r={0.045} c="#a87a42" c2="#c49a5a"
        profile={u => 1 - u * 0.7} seg={160} radial={8} seed={333} />
      {canals.map((pts, i) => (
        <Tube1 key={i} pts={pts} r={0.075} c="#e8c48a" c2="#f2d8a8"
          profile={u => 0.8 + Math.sin(u * Math.PI) * 0.45} seg={64} radial={11} seed={334 + i} rough={0.44} />
      ))}
      <Mass p={[1.02, 0.62, 0.22]} r={0.2} c="#d9a86a" c2="#e8c48a" s={[1.1, 0.9, 0.8]} seed={337} amp={0.12} />
      {/* Dây thần kinh thính giác */}
      <Tube1 pts={[[1.3, -0.55, 0.3], [1.85, -0.35, 0.24], [2.4, -0.15, 0.18]]}
        r={0.09} c="#e8dcc4" c2="#f2ead8" profile={u => 1 - u * 0.3} seg={36} radial={12} seed={338} />
      <Tube1 pts={[[1.15, 0.55, 0.26], [1.8, 0.42, 0.2], [2.4, 0.3, 0.16]]}
        r={0.07} c="#e8dcc4" c2="#f2ead8" profile={u => 1 - u * 0.3} seg={36} radial={11} seed={339} />
    </group>
  );
};

/** Não: hai bán cầu rãnh cuộn, tiểu não vân ngang, thân não, tuỷ sống */
export const BrainReal: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    <Mass p={[-0.58, 0.55, 0]} r={0.95} c="#d98a9a" c2="#f0b4c0" s={[0.92, 1.02, 1.18]} seed={341} amp={0.07} ridged={0.16} rough={0.46} />
    <Mass p={[0.58, 0.55, 0]} r={0.95} c="#d98a9a" c2="#f0b4c0" s={[0.92, 1.02, 1.18]} seed={342} amp={0.07} ridged={0.16} rough={0.46} />
    {/* Thuỳ trán chồm trước + rãnh Sylvius hai bên */}
    <Tube1 pts={[[-1.28, 0.32, 0.62], [-0.85, 0.18, 0.88], [-0.35, 0.28, 0.95]]}
      r={0.05} c="#a85a6e" profile={u => 0.7 + Math.sin(u * Math.PI) * 0.5} seg={40} radial={9} seed={343} />
    <Tube1 pts={[[1.28, 0.32, 0.62], [0.85, 0.18, 0.88], [0.35, 0.28, 0.95]]}
      r={0.05} c="#a85a6e" profile={u => 0.7 + Math.sin(u * Math.PI) * 0.5} seg={40} radial={9} seed={344} />
    {/* Tiểu não vân lá ngang */}
    <Mass p={[0, -0.52, -0.28]} r={0.72} c="#c47a8a" c2="#e0a0ae" s={[1.35, 0.72, 0.85]} seed={345} amp={0.05} ridged={0.1} rough={0.48} />
    {[-0.72, -0.48, -0.24, 0, 0.24, 0.48, 0.72].map((x, i) => (
      <Tube1 key={i} pts={[[x, -0.28, 0.28], [x * 1.08, -0.52, 0.36], [x, -0.76, 0.26]]}
        r={0.028} c="#9a4a5e" seg={28} radial={7} seed={346 + i} />
    ))}
    {/* Thân não + tuỷ sống + rễ thần kinh */}
    <Tube1 pts={[[0, -0.15, 0.18], [0.02, -0.75, 0.24], [0, -1.35, 0.22]]}
      r={0.3} c="#e8b4a0" c2="#f2cbb8" profile={u => 1.15 - u * 0.45} seg={44} radial={17} noise={0.04} seed={354} />
    <Tube1 pts={[[0, -1.3, 0.22], [0.03, -2.0, 0.2], [0, -2.7, 0.18]]}
      r={0.19} c="#f0cbb4" c2="#f8e0cc" profile={u => 1 - u * 0.35} seg={48} radial={15} noise={0.03} seed={355} />
    {[-1.65, -2.05, -2.45].map((y, i) => (
      <group key={i}>
        <Tube1 pts={[[0.1, y, 0.3], [0.55, y - 0.18, 0.36], [0.95, y - 0.42, 0.34]]}
          r={0.045} c="#e8d492" profile={u => 1 - u * 0.5} seg={32} radial={9} seed={356 + i} />
        <Tube1 pts={[[-0.1, y, 0.3], [-0.55, y - 0.18, 0.36], [-0.95, y - 0.42, 0.34]]}
          r={0.045} c="#e8d492" profile={u => 1 - u * 0.5} seg={32} radial={9} seed={359 + i} />
      </group>
    ))}
    {/* Mạch máu bề mặt não */}
    <Tube1 pts={[[-0.9, 1.25, 0.72], [-0.4, 1.42, 0.85], [0.15, 1.3, 0.9], [0.7, 1.45, 0.8], [1.05, 1.2, 0.66]]}
      r={0.04} c="#c43a4a" c2="#e85a6a" profile={u => 0.75 + Math.sin(u * Math.PI) * 0.45} seg={56} radial={9} seed={362} />
  </group>
);

/** Bó cơ vân: sợi cơ vân ngang, gân trắng, tấm vận động */
export const MuscleReal: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    {[-0.52, -0.34, -0.17, 0, 0.17, 0.34, 0.52].map((x, i) => (
      <Tube1 key={i} pts={[[x * 0.55, 1.15, (i % 2) * 0.14 - 0.07], [x, 0.35, (i % 3) * 0.12], [x * 1.05, -0.45, (i % 2) * 0.14], [x * 0.5, -1.12, 0]]}
        r={0.155} c={i % 2 ? '#b83a42' : '#c94a52'} c2="#e07a7e"
        profile={u => (0.55 + Math.sin(Math.min(1, u * 1.12) * Math.PI) ** 0.7 * 0.6) * (1 + Math.sin(u * 44) * 0.07)}
        seg={72} radial={15} noise={0.03} seed={371 + i} rough={0.42} />
    ))}
    <Tube1 pts={[[0, 1.05, 0.05], [0.02, 1.55, 0.03], [0, 2.0, 0]]}
      r={0.2} c="#f2ead8" c2="#e8dcc4" profile={u => 1.25 - u * 0.65} seg={40} radial={15} noise={0.03} seed={379} rough={0.5} />
    <Tube1 pts={[[0, -1.05, 0.05], [-0.02, -1.55, 0.03], [0, -2.0, 0]]}
      r={0.2} c="#f2ead8" c2="#e8dcc4" profile={u => 1.25 - u * 0.65} seg={40} radial={15} noise={0.03} seed={380} rough={0.5} />
    {/* Mạch máu + dây thần kinh tới tấm vận động */}
    <Tube1 pts={[[-0.85, 0.9, 0.42], [-0.45, 0.45, 0.52], [-0.12, 0.12, 0.55]]}
      r={0.06} c="#c43a3a" c2="#e85a5a" profile={u => 1 - u * 0.4} seg={36} radial={10} seed={381} />
    <Tube1 pts={[[0.9, 1.0, 0.45], [0.5, 0.55, 0.55], [0.14, 0.16, 0.58]]}
      r={0.055} c="#e8d492" c2="#f2e2ae" profile={u => 1 - u * 0.35} seg={36} radial={10} seed={382} />
    <Mass p={[0.02, 0.08, 0.58]} r={0.2} c="#f2b84a" c2="#f8d488" s={[1.3, 0.75, 0.55]} seed={383} amp={0.14} />
    <Granules items={innerGranules(20, 0.16, ['#fff7ed', '#fde8b8'], 384, 0.6, 1.1)} r={0.035} />
    <group position={[0.02, 0.08, 0.62]}>
      <Granules items={innerGranules(18, 0.15, ['#fff7ed', '#fde8b8', '#f59e0b'], 385, 0.6, 1.1)} r={0.035} />
    </group>
  </group>
);

/** Cây hướng sáng: thân cong về phía sáng, lá thật, rễ trong đất, auxin phía tối */
export const PhototropismPlant: React.FC<{ p?: V3; s?: number; rot?: V3; bend?: number }> = ({ p = [0, 0, 0], s = 1, rot, bend = 1 }) => (
  <group position={p} scale={s} rotation={rot}>
    <SoilBlock p={[0, -1.55, -0.25]} w={3.4} h={1.5} d={1.1} seed={391} grains={260} />
    {/* Rễ phân nhánh trong đất */}
    {[-0.5, -0.18, 0.15, 0.48].map((x, i) => (
      <Tube1 key={i} pts={[[0, -0.82, 0.32], [x * 0.7, -1.3, 0.42], [x * 1.5, -1.85 - Math.abs(x) * 0.3, 0.4]]}
        r={0.05} c="#d9c4a0" c2="#e8dcc0" profile={u => 1 - u * 0.7} seg={40} radial={9} seed={392 + i} />
    ))}
    {/* Thân cong dần về phía ánh sáng (trái) */}
    <Tube1 pts={[[0, -0.85, 0.1], [0.03, -0.1, 0.12], [-0.12 * bend, 0.65, 0.14], [-0.42 * bend, 1.3, 0.16], [-0.82 * bend, 1.82, 0.18]]}
      r={0.11} c="#3a7a3a" c2="#5aa85a" profile={u => 1.25 - u * 0.7} seg={64} radial={14} noise={0.03} seed={397} rough={0.48} />
    {/* Auxin tích phía tối (phải thân) làm tế bào dài ra */}
    <group position={[0.16, 0.85, 0.34]}>
      <Granules items={innerGranules(30, 0.42, ['#f59e0b', '#fbbf24', '#fde68a'], 398, 0.6, 1.1)} r={0.04} />
    </group>
    <LeafReal p={[-0.1, 0.55, 0.18]} rot={[0.2, 0.5, 0.85]} s={0.72} len={1.5} wid={0.78} droop={0.3} variant={0} />
    <LeafReal p={[-0.34 * bend, 1.22, 0.2]} rot={[-0.15, -0.4, 2.35]} s={0.78} len={1.6} wid={0.84} droop={0.26} variant={1} />
    <LeafReal p={[-0.78 * bend, 1.78, 0.22]} rot={[0.1, 0.3, 2.7]} s={0.66} len={1.35} wid={0.72} droop={0.2} variant={2} />
    <LeafReal p={[0.02, -0.05, 0.16]} rot={[0.3, -0.7, -0.5]} s={0.6} len={1.25} wid={0.66} droop={0.42} variant={1} />
    {/* Chồi ngọn hướng sáng */}
    <Mass p={[-0.92 * bend, 1.98, 0.2]} r={0.2} c="#7ac46a" c2="#a8dc94" s={[0.8, 1.3, 0.8]} rot={[0, 0, 0.65 * bend]} seed={399} amp={0.12} />
  </group>
);

/** Tuyến nội tiết: thuỳ tuyến + mao mạch + hạt hormone tiết vào máu */
export const GlandReal: React.FC<{ p?: V3; s?: number; rot?: V3; c?: string }> = ({ p = [0, 0, 0], s = 1, rot, c = '#db2777' }) => (
  <group position={p} scale={s} rotation={rot}>
    <Mass r={0.62} c={c} c2="#f472b6" s={[1.15, 0.95, 0.82]} seed={401} amp={0.15} rough={0.44} />
    <Granules items={surfaceGranules(54, 0.6, '#f9a8d4', 402, 0.9, 1.6, 0.6)} r={0.08} />
    <Granules items={innerGranules(40, 0.5, ['#fbcfe8', '#f9a8d4', '#ffffff'], 403, 0.6, 1.2)} r={0.045} />
    <Tube1 pts={[[-0.85, -0.4, 0.3], [-0.35, -0.62, 0.42], [0.3, -0.58, 0.4], [0.85, -0.35, 0.3]]}
      r={0.11} c="#c43a3a" c2="#e85a5a" profile={u => 0.8 + Math.sin(u * Math.PI) * 0.45} seg={52} radial={13} seed={404} />
    <Tube1 pts={[[-0.7, 0.5, 0.32], [-0.2, 0.68, 0.42], [0.45, 0.6, 0.38], [0.8, 0.42, 0.3]]}
      r={0.08} c="#a83a5e" c2="#c45a7e" profile={u => 0.8 + Math.sin(u * Math.PI) * 0.45} seg={52} radial={12} seed={405} />
  </group>
);

/** Da cảm giác: tiểu thể Meissner/Pacini, đầu thần kinh tự do, lông */
export const ReceptorSkin: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    <mesh geometry={slabGeometry(2.0, 1.7, 0.55, 411, '#e8a184', '#f2bca0', 0.05)} position={[0, -0.55, 0]} material={vmat(1, 0.56)} receiveShadow />
    <mesh geometry={slabGeometry(2.0, 0.7, 0.6, 412, '#eebd94', '#f6d8b4', 0.08)} position={[0, 0.62, 0.02]} material={vmat(1, 0.52)} receiveShadow />
    <mesh geometry={slabGeometry(2.04, 0.26, 0.66, 413, '#f8e3c2', '#fdf0d8', 0.1)} position={[0, 1.08, 0.04]} material={vmat(0.94, 0.42)} />
    {/* Nhú bì chứa tiểu thể Meissner (chạm) */}
    {[-0.62, 0.05, 0.68].map((x, i) => (
      <group key={i}>
        <Mass p={[x, 0.42, 0.36]} r={0.2} c="#f2bca0" c2="#f8d4bc" s={[0.85, 1.35, 0.7]} seed={414 + i} amp={0.1} />
        <Mass p={[x, 0.5, 0.48]} r={0.13} c="#7ab8d4" c2="#a8d4e8" s={[0.8, 1.45, 0.65]} seed={417 + i} amp={0.13} />
        <Tube1 pts={[[x, -0.9, 0.4], [x + 0.06, -0.2, 0.46], [x, 0.32, 0.5]]}
          r={0.04} c="#e8d492" c2="#f2e2ae" profile={u => 1 - u * 0.4} seg={36} radial={9} seed={420 + i} />
      </group>
    ))}
    {/* Tiểu thể Pacini (áp lực): lớp vỏ đồng tâm */}
    <group position={[-0.35, -0.75, 0.42]}>
      {[0.34, 0.27, 0.2, 0.13].map((rr, i) => (
        <Mass key={i} r={rr} c={i % 2 ? '#d9e8f2' : '#b8d4e8'} c2="#eef6fb" s={[1.25, 0.9, 0.72]} seed={424 + i} amp={0.06} o={i === 0 ? 0.75 : 0.95} rough={0.35} />
      ))}
      <Tube1 pts={[[0, -0.75, 0.05], [0.02, -0.3, 0.08], [0, 0.02, 0.1]]}
        r={0.045} c="#e8d492" profile={u => 1 - u * 0.4} seg={28} radial={9} seed={428} />
    </group>
    {/* Đầu thần kinh tự do (đau/nhiệt) chĩa lên biểu bì + lông */}
    <Tube1 pts={[[0.55, -1.1, 0.42], [0.48, -0.3, 0.5], [0.62, 0.45, 0.54], [0.55, 0.95, 0.56]]}
      r={0.035} c="#e85a5a" c2="#f28a8a" profile={u => 1 - u * 0.55} seg={48} radial={8} seed={429} />
    <Tube1 pts={[[0.35, -1.1, 0.4], [0.3, -0.25, 0.48], [0.38, 0.5, 0.52], [0.32, 0.92, 0.54]]}
      r={0.032} c="#f59e0b" c2="#fbbf24" profile={u => 1 - u * 0.55} seg={48} radial={8} seed={430} />
    <Tube1 pts={[[-0.78, -0.5, 0.38], [-0.7, 0.45, 0.44], [-0.58, 1.3, 0.48], [-0.42, 2.05, 0.52]]}
      r={0.04} c="#4a3421" c2="#6a4a2e" profile={u => 1.2 - u * 0.7} seg={48} radial={11} seed={431} />
    <Mass p={[-0.8, -0.6, 0.38]} r={0.17} c="#8a5a3a" c2="#a87a4e" s={[1, 1.25, 0.8]} seed={432} amp={0.12} />
  </group>
);

export { Loft, Membrane, tissueMaterial };

/* ------------------------------------------------------------------ */
/* Ánh sáng: KHÔNG cộng sáng — NormalBlending, alpha ≤ 0,35,    */
/* depthWrite false, toneMapped false (chùm sáng không cháy trắng)     */
/* ------------------------------------------------------------------ */
const _beamMat = new THREE.MeshBasicMaterial({
  color: '#fbbf24', transparent: true, opacity: 0.16,
  blending: THREE.NormalBlending, depthWrite: false, toneMapped: false,
  side: THREE.DoubleSide, fog: false,
});
const _beamMat2 = new THREE.MeshBasicMaterial({
  color: '#fde68a', transparent: true, opacity: 0.3,
  blending: THREE.NormalBlending, depthWrite: false, toneMapped: false,
  side: THREE.DoubleSide, fog: false,
});
function beamGeometry(len: number, r0: number, r1: number): THREE.BufferGeometry {
  return geo(`beam|${len}|${r0}|${r1}`, () => {
    const nu = 28, nv = 10;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let j = 0; j <= nv; j++) {
      const v = j / nv, r = r0 + (r1 - r0) * v;
      for (let i = 0; i <= nu; i++) {
        const th = (i / nu) * Math.PI * 2;
        pos.push(Math.cos(th) * r, -v * len, Math.sin(th) * r);
        uv.push(i / nu, v);
      }
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + 1, c2 = a + nu + 1, d2 = c2 + 1;
      idx.push(a, c2, b, b, c2, d2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });
}
/** Mặt trời + chùm sáng chiếu tới đích (alpha thấp, không cộng sáng) */
export const SunBeam: React.FC<{ p: V3; target: V3; s?: number }> = ({ p, target, s = 1 }) => {
  const { quat, len } = useMemo(() => {
    const from = new THREE.Vector3(...p), to = new THREE.Vector3(...target);
    const dir = to.clone().sub(from);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().normalize());
    return { quat: q, len: dir.length() };
  }, [p, target]);
  return (
    <group>
      <group position={p} scale={s}>
        <Mass r={0.42} c="#f59e0b" c2="#fcd34d" seed={441} amp={0.06} rough={0.35} />
        <Mass r={0.52} c="#fde68a" c2="#fef3c7" seed={442} amp={0.1} o={0.35} rough={0.3} />
        {Array.from({ length: 10 }).map((_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return (
            <Tube1 key={i} pts={[[Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0], [Math.cos(a) * 0.82, Math.sin(a) * 0.82, 0]]}
              r={0.035} c="#f59e0b" c2="#fcd34d" profile={u => 1 - u * 0.7} seg={10} radial={7} seed={443 + i} />
          );
        })}
      </group>
      <mesh position={p} quaternion={quat} geometry={beamGeometry(len, 0.34 * s, 0.95 * s)} material={_beamMat} raycast={() => null} renderOrder={8} />
      <mesh position={p} quaternion={quat} geometry={beamGeometry(len, 0.16 * s, 0.45 * s)} material={_beamMat2} raycast={() => null} renderOrder={9} />
    </group>
  );
};

/** Sóng âm: cung ống mảnh lan ra (không vòng torus trơn) */
export const SoundWaves: React.FC<{ p?: V3; s?: number; rot?: V3; c?: string }> = ({ p = [0, 0, 0], s = 1, rot, c = '#38bdf8' }) => (
  <group position={p} scale={s} rotation={rot}>
    {[0.35, 0.62, 0.9].map((R, k) => (
      <Tube1 key={k} pts={Array.from({ length: 17 }, (_, i) => {
        const a = -0.95 + (i / 16) * 1.9;
        return [Math.cos(a) * R, Math.sin(a) * R, 0] as V3;
      })} r={0.032} c={c} c2="#bae6fd" profile={u => 0.45 + Math.sin(u * Math.PI) * 0.75}
        seg={48} radial={8} seed={451 + k} o={0.92 - k * 0.18} />
    ))}
  </group>
);
