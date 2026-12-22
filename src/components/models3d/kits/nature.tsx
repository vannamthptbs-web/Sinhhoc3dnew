/**
 * Kit tự nhiên dùng chung R3 (đợt 3): mặt trời/trăng/hoa/hạt/thức ăn/khoai/
 * hạt thóc/tuyết/kho lạnh/nước ngập/cây héo.
 * Nguyên tắc: KHÔNG cầu+que thay mặt trời, KHÔNG trứng/bi thay hạt–hoa–củ.
 * Mọi geometry/material/texture đều cache ở cấp module (dùng chung cho mọi
 * cá thể và mọi bản giai đoạn preload) -> chuyển giai đoạn không tạo mới,
 * không biên dịch lại chương trình đổ bóng.
 * Props thống nhất: { p?, s?/scale?, rot? } + tùy chọn riêng từng món.
 */
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Flow } from '../engine';

export type V3 = [number, number, number];
export interface NatureProps { p?: V3; s?: number; scale?: number; rot?: V3 }
const scOf = (s?: number, scale?: number) => s ?? scale ?? 1;

/* ------------------------------------------------------------------ */
/* Cache dùng chung + tiện ích dựng hình                               */
/* ------------------------------------------------------------------ */
const _geo = new Map<string, THREE.BufferGeometry>();
const _mat = new Map<string, THREE.Material>();
const _tex = new Map<string, THREE.Texture>();
function geo(key: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry {
  let g = _geo.get(key);
  if (!g) { g = make(); _geo.set(key, g); }
  return g;
}
function mat(key: string, make: () => THREE.Material): THREE.Material {
  let m = _mat.get(key);
  if (!m) { m = make(); _mat.set(key, m); }
  return m;
}
function seeded(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const noise3 = (x: number, y: number, z: number) =>
  Math.sin(x * 3.1 + y * 1.7) * 0.45 + Math.sin(y * 4.3 - z * 2.9) * 0.32 + Math.sin(z * 5.7 + x * 2.3) * 0.23;
const mixC = (a: string, b: string, u: number) =>
  new THREE.Color(a).lerp(new THREE.Color(b), THREE.MathUtils.clamp(u, 0, 1));

function canvasTex(key: string, size: number, draw: (ctx: CanvasRenderingContext2D, size: number) => void): THREE.Texture {
  let t = _tex.get(key);
  if (t) return t;
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const ctx = cv.getContext('2d')!;
  draw(ctx, size);
  t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  _tex.set(key, t);
  return t;
}

/** Vật liệu vật thật: màu đỉnh + vân mịn, cache theo khóa */
const vMat = (key: string, rough = 0.62, extra: THREE.MeshPhysicalMaterialParameters = {}) =>
  mat(`v|${key}`, () => new THREE.MeshPhysicalMaterial({
    vertexColors: true, roughness: rough, metalness: 0,
    clearcoat: 0.12, clearcoatRoughness: 0.6, sheen: 0.35, sheenRoughness: 0.85,
    envMapIntensity: 0.75, ...extra,
  }));
const cMat = (c: string, rough = 0.6, extra: THREE.MeshPhysicalMaterialParameters = {}) =>
  mat(`c|${c}|${rough}|${extra.opacity ?? 1}|${extra.side ?? 0}`, () => new THREE.MeshPhysicalMaterial({
    color: c, roughness: rough, metalness: 0, clearcoat: 0.15, clearcoatRoughness: 0.55,
    sheen: 0.3, sheenRoughness: 0.85, envMapIntensity: 0.75, ...extra,
  }));

/**
 * Khối hữu cơ gồ ghề: lưới cầu nền bị dời đỉnh theo hàm hình dạng + màu đỉnh
 * chuyển dần — không phải ellipsoid trơn (audit-allow: nền lưới bị biến dạng
 * hoàn toàn theo vật thật, không còn là khối nguyên thủy hiển thị).
 */
function organicGeo(
  key: string, r: number,
  shape: (dir: THREE.Vector3) => number,
  color: (dir: THREE.Vector3, d: number) => THREE.Color,
  seg = 36,
): THREE.BufferGeometry {
  return geo(key, () => {
    const g = new THREE.SphereGeometry(r, seg, Math.round(seg * 0.74)); // audit-allow: lưới nền bị dời đỉnh + màu đỉnh theo vật thật
    const pos = g.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const dir = v.clone().normalize();
      const d = shape(dir);
      v.copy(dir).multiplyScalar(r * d);
      pos.setXYZ(i, v.x, v.y, v.z);
      const col = color(dir, d);
      colors[i * 3] = col.r; colors[i * 3 + 1] = col.g; colors[i * 3 + 2] = col.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  });
}

/** Ống loft thuôn dọc đường cong (thân, sợi nhị, rễ mầm, thân sâu…) */
function loftGeo(pts: V3[], radius: (u: number) => number, radial = 9, segs = 28): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q)));
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const p = new THREE.Vector3(), tan = new THREE.Vector3();
  let normal = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    curve.getPointAt(u, p);
    curve.getTangentAt(u, tan).normalize();
    normal = normal.clone().addScaledVector(tan, -normal.dot(tan));
    if (normal.lengthSq() < 1e-4) normal = new THREE.Vector3(1, 0, 0).addScaledVector(tan, -tan.x);
    normal.normalize();
    const bin = new THREE.Vector3().crossVectors(tan, normal).normalize();
    const r = Math.max(0.0015, radius(u));
    for (let j = 0; j <= radial; j++) {
      const th = (j / radial) * Math.PI * 2;
      const off = normal.clone().multiplyScalar(Math.cos(th) * r).addScaledVector(bin, Math.sin(th) * r);
      pos.push(p.x + off.x, p.y + off.y, p.z + off.z);
      uv.push(j / radial, u);
    }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) {
    const a = i * (radial + 1) + j, b = a + radial + 1;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Gộp nhiều geometry (kèm ma trận + màu đỉnh đồng nhất) thành một mesh */
function mergeGeo(parts: { geo: THREE.BufferGeometry; m?: THREE.Matrix4; color?: THREE.Color }[]): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], col: number[] = [], idx: number[] = [];
  let base = 0;
  const v = new THREE.Vector3(), n = new THREE.Vector3();
  const nm = new THREE.Matrix3();
  for (const part of parts) {
    const g = part.geo;
    const p = g.attributes.position, nn = g.attributes.normal, t = g.attributes.uv, cc = g.attributes.color;
    if (part.m) nm.getNormalMatrix(part.m);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      n.fromBufferAttribute(nn, i);
      if (part.m) { v.applyMatrix4(part.m); n.applyMatrix3(nm).normalize(); }
      pos.push(v.x, v.y, v.z);
      nor.push(n.x, n.y, n.z);
      uv.push(t ? t.getX(i) : 0, t ? t.getY(i) : 0);
      const c = part.color ?? (cc ? new THREE.Color(cc.getX(i), cc.getY(i), cc.getZ(i)) : new THREE.Color(1, 1, 1));
      col.push(c.r, c.g, c.b);
    }
    const index = g.index!;
    for (let i = 0; i < index.count; i++) idx.push(base + index.getX(i));
    base += p.count;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}
const M4 = (p: V3, rot: V3 = [0, 0, 0], s: V3 = [1, 1, 1]) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(...p),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),
    new THREE.Vector3(...s),
  );

/** Phiến mỏng cong (cánh hoa/lá héo/lá mầm): lưới cong cúp + gợn mép, UV cho vân */
function petalGeo(key: string, len: number, wid: number, curl: number, cup: number): THREE.BufferGeometry {
  return geo(key, () => {
    const NU = 26, NV = 14;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= NU; i++) {
      const u = i / NU;
      const halfW = (wid / 2) * Math.sin(Math.PI * Math.pow(u, 0.78)) ** 0.8 * (1 + 0.03 * Math.sin(u * 30));
      for (let j = 0; j <= NV; j++) {
        const v = (j / NV) * 2 - 1;
        const x = u * len;
        const y = v * halfW;
        const z = curl * len * (u * u * 0.55 - u * 0.18) + cup * wid * (v * v) * 0.32
          + 0.018 * len * Math.sin(u * 22 + v * 3) * Math.abs(v) ** 2;
        pos.push(x, y, z);
        uv.push(u, (v + 1) / 2);
      }
    }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
      const a = i * (NV + 1) + j, b = a + NV + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });
}

/** Đĩa mặt cắt gợn nhẹ (mặt cắt củ, mặt nước nhỏ…) — lưới vòng tự dựng */
function discGeo(key: string, r: number, wobble = 0.012): THREE.BufferGeometry {
  return geo(key, () => {
    const NR = 10, NS = 40;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= NR; i++) {
      const rr = (i / NR) * r;
      for (let j = 0; j <= NS; j++) {
        const a = (j / NS) * Math.PI * 2;
        const edge = i === NR ? 1 + 0.03 * Math.sin(a * 7 + 1.3) : 1;
        pos.push(Math.cos(a) * rr * edge, Math.sin(a) * rr * edge,
          wobble * Math.sin(a * 5 + rr * 9) * (rr / r));
        uv.push(0.5 + (Math.cos(a) * rr) / (2 * r), 0.5 + (Math.sin(a) * rr) / (2 * r));
      }
    }
    for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) {
      const a = i * (NS + 1) + j, b = a + NS + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });
}

/* ------------------------------------------------------------------ */
/* SunGlow — lõi hạt sôi + sprite hào quang gradient + tia thể tích   */
/* ------------------------------------------------------------------ */
const sunCoreGeo = () => organicGeo('sun-core', 0.34,
  d => 1 + noise3(d.x * 6, d.y * 6, d.z * 6) * 0.028 + noise3(d.x * 16, d.y * 16, d.z * 16) * 0.012,
  d => mixC('#f97316', '#fde68a', 0.5 + noise3(d.x * 9 + 4, d.y * 9, d.z * 9) * 0.55 + d.y * 0.12), 44);
const sunHaloTex = () => canvasTex('sun-halo', 256, (ctx, S) => {
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(255,244,200,0.95)');
  g.addColorStop(0.18, 'rgba(253,224,130,0.62)');
  g.addColorStop(0.42, 'rgba(251,191,36,0.26)');
  g.addColorStop(0.72, 'rgba(249,115,22,0.08)');
  g.addColorStop(1, 'rgba(249,115,22,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  // vệt tia mờ trong hào quang (không phải que cứng)
  ctx.save();
  ctx.translate(S / 2, S / 2);
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    const lg = ctx.createLinearGradient(0, 0, S / 2, 0);
    lg.addColorStop(0, 'rgba(253,230,160,0.20)');
    lg.addColorStop(1, 'rgba(253,230,160,0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(0, -3.2); ctx.lineTo(S / 2, -10); ctx.lineTo(S / 2, 10); ctx.lineTo(0, 3.2);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
});
/** Nón tia thể tích: màu đỉnh tắt dần (cộng sáng -> đen = trong suốt) */
const beamGeo = () => geo('sun-beam', () => {
  const NS = 36, NR = 8;
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  for (let i = 0; i <= NR; i++) {
    const u = i / NR; // 0 ở mặt trời, 1 ở đích; trục +y dài 1, bán kính nở 0.3 -> 1
    const r = 0.3 + u * 0.85;
    // Cộng sáng (additive): đen ở cuối = trong suốt, không bao giờ thành mặt đen.
    // Độ sáng đỉnh cao để bù opacity vật liệu thấp (xem sun-beam-mat).
    const bright = (1 - u) ** 1.55 * 0.95;
    for (let j = 0; j <= NS; j++) {
      const a = (j / NS) * Math.PI * 2;
      pos.push(Math.cos(a) * r, u, Math.sin(a) * r);
      col.push(bright, bright * 0.78, bright * 0.34);
    }
  }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) {
    const a = i * (NS + 1) + j, b = a + NS + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
});

export const SunGlow: React.FC<NatureProps & { target?: V3; photons?: boolean }> = ({
  p = [0, 0, 0], s, scale, rot, target, photons = true,
}) => {
  const sc = scOf(s, scale);
  const beam = useMemo(() => {
    if (!target) return null;
    const from = new THREE.Vector3(...p);
    const to = new THREE.Vector3(...target);
    const dir = to.clone().sub(from);
    const len = dir.length();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    return { from, quat, len };
  }, [p[0], p[1], p[2], target?.[0], target?.[1], target?.[2]]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group>
      {beam && (
        <>
          {/* Chùm nắng: additive thật + depthWrite tắt + gradient màu đỉnh tắt
              dần về đích. opacity 0.42 (< 0.55) là bắt buộc: Shadowify của
              engine bật castShadow cho mesh opacity > 0.55, trước đây beam
              opacity 1 nên đổ bóng hình nón ĐEN xuống cảnh. */}
          <mesh geometry={beamGeo()} position={beam.from} quaternion={beam.quat}
            scale={[sc * 1.15, beam.len, sc * 1.15]} raycast={() => null} renderOrder={18}
            material={mat('sun-beam-mat', () => new THREE.MeshBasicMaterial({
              vertexColors: true, transparent: true, opacity: 0.42,
              blending: THREE.AdditiveBlending, depthWrite: false,
              side: THREE.DoubleSide, fog: false, toneMapped: false,
            }))} />
          {/* lõi tia trong hẹp + sáng hơn: chùm có thể tích, mép ngoài tan dần */}
          <mesh geometry={beamGeo()} position={beam.from} quaternion={beam.quat}
            scale={[sc * 0.55, beam.len, sc * 0.55]} raycast={() => null} renderOrder={19}
            material={mat('sun-beam-core-mat', () => new THREE.MeshBasicMaterial({
              vertexColors: true, transparent: true, opacity: 0.5,
              blending: THREE.AdditiveBlending, depthWrite: false,
              side: THREE.DoubleSide, fog: false, toneMapped: false,
            }))} />
        </>
      )}
      <group position={p} rotation={rot} scale={sc}>
        <sprite scale={[2.9, 2.9, 1]} raycast={() => null} renderOrder={17}
          material={mat('sun-halo-mat', () => new THREE.SpriteMaterial({
            map: sunHaloTex(), transparent: true, opacity: 0.9, depthWrite: false,
            blending: THREE.AdditiveBlending, fog: false, toneMapped: false,
          })) as THREE.SpriteMaterial} />
        <mesh geometry={sunCoreGeo()} material={mat('sun-core-mat', () => new THREE.MeshBasicMaterial({
          vertexColors: true, fog: false,
        }))} />
        <sprite scale={[1.25, 1.25, 1]} raycast={() => null} renderOrder={20}
          material={mat('sun-inner-mat', () => new THREE.SpriteMaterial({
            map: sunHaloTex(), transparent: true, opacity: 0.85, depthWrite: false,
            blending: THREE.AdditiveBlending, depthTest: false, fog: false, toneMapped: false,
          })) as THREE.SpriteMaterial} />
      </group>
      {target && photons && [-0.45, 0, 0.45].map((dx, i) => (
        <Flow key={i}
          path={[[p[0] - 0.2 + dx * 0.4, p[1] - 0.4, 0.35],
            [(p[0] + target[0]) / 2 + dx, (p[1] + target[1]) / 2 + 0.3, 0.4],
            [target[0] + dx * 1.4, target[1] + 0.75, 0.35]]}
          n={3} c="#fbbf24" r={0.055} speed={0.5} offset={i * 0.33} />
      ))}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* MoonCrater — trăng có biển tối (maria), hố va chạm lõm + vành nổi  */
/* ------------------------------------------------------------------ */
const CRATERS: { dir: V3; r: number; depth: number }[] = [
  { dir: [-0.42, 0.38, 0.82], r: 0.34, depth: 0.055 }, { dir: [0.35, 0.55, 0.76], r: 0.24, depth: 0.045 },
  { dir: [0.55, -0.18, 0.81], r: 0.4, depth: 0.06 }, { dir: [-0.15, -0.5, 0.85], r: 0.27, depth: 0.05 },
  { dir: [-0.68, -0.05, 0.73], r: 0.2, depth: 0.04 }, { dir: [0.08, 0.12, 0.99], r: 0.16, depth: 0.035 },
  { dir: [0.72, 0.42, 0.55], r: 0.22, depth: 0.04 }, { dir: [-0.3, 0.72, 0.62], r: 0.18, depth: 0.035 },
  { dir: [0.25, -0.68, 0.69], r: 0.19, depth: 0.04 }, { dir: [-0.62, -0.55, 0.56], r: 0.24, depth: 0.045 },
];
const moonGeo = () => organicGeo('moon', 0.36, d => {
  let disp = 1 + noise3(d.x * 7, d.y * 7, d.z * 7) * 0.012;
  for (const c of CRATERS) {
    const cd = new THREE.Vector3(...c.dir).normalize();
    const ang = Math.acos(THREE.MathUtils.clamp(d.dot(cd), -1, 1));
    const u = ang / c.r;
    if (u < 1.6) {
      disp -= c.depth * Math.exp(-(u * u) / 0.32);                    // lòng hố lõm
      disp += c.depth * 0.55 * Math.exp(-((u - 1) ** 2) / 0.045);     // vành hố nổi
    }
  }
  return disp;
}, d => {
  const maria = noise3(d.x * 2.6 + 7, d.y * 2.6, d.z * 2.6) * 0.5 + 0.5;
  let col = mixC('#e8e4d8', '#b9b4a4', maria * 0.75);
  if (maria > 0.62) col = col.lerp(new THREE.Color('#8d8a80'), (maria - 0.62) * 1.5); // biển tối
  for (const c of CRATERS) {
    const cd = new THREE.Vector3(...c.dir).normalize();
    const u = Math.acos(THREE.MathUtils.clamp(d.dot(cd), -1, 1)) / c.r;
    if (u < 1) col = col.lerp(new THREE.Color('#7c786c'), (1 - u) * 0.55);       // lòng hố sẫm
    else if (u < 1.25) col = col.lerp(new THREE.Color('#f4f0e2'), (1.25 - u) * 1.6); // vành sáng
  }
  return col;
}, 52);
const moonHaloTex = () => canvasTex('moon-halo', 128, (ctx, S) => {
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(226,232,240,0.5)');
  g.addColorStop(0.45, 'rgba(203,213,225,0.18)');
  g.addColorStop(1, 'rgba(203,213,225,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
});
export const MoonCrater: React.FC<NatureProps> = ({ p = [0, 0, 0], s, scale, rot }) => (
  <group position={p} rotation={rot} scale={scOf(s, scale)}>
    <sprite scale={[1.7, 1.7, 1]} raycast={() => null}
      material={mat('moon-halo-mat', () => new THREE.SpriteMaterial({
        map: moonHaloTex(), transparent: true, depthWrite: false, fog: false,
      })) as THREE.SpriteMaterial} />
    <mesh geometry={moonGeo()} material={vMat('moon', 0.92)} />
  </group>
);

/* ------------------------------------------------------------------ */
/* RealFlower — cánh mỏng cong có vân, nhị + bao phấn, nhuỵ + đầu nhuỵ */
/* ------------------------------------------------------------------ */
const petalTex = (c: string, c2: string) => canvasTex(`petal|${c}|${c2}`, 256, (ctx, S) => {
  const g = ctx.createLinearGradient(0, 0, S, 0);
  g.addColorStop(0, c2); g.addColorStop(0.35, c); g.addColorStop(1, c);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  const rnd = seeded(4242);
  // vân cánh chạy dọc từ gốc ra mép
  for (let i = 0; i < 46; i++) {
    const y0 = S / 2 + (rnd() - 0.5) * 26;
    const y1 = (i / 45) * S + (rnd() - 0.5) * 14;
    ctx.strokeStyle = i % 3 ? 'rgba(255,255,255,0.20)' : 'rgba(120,20,60,0.16)';
    ctx.lineWidth = 1 + rnd() * 1.6;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    ctx.quadraticCurveTo(S * 0.55, (y0 + y1) / 2, S, y1);
    ctx.stroke();
  }
  // đốm sắc tố gần gốc cánh
  for (let i = 0; i < 130; i++) {
    const x = Math.pow(rnd(), 1.8) * S * 0.55;
    const y = S / 2 + (rnd() - 0.5) * S * (0.25 + x / S);
    ctx.fillStyle = 'rgba(190,24,93,0.20)';
    ctx.beginPath(); ctx.arc(x, y, 1 + rnd() * 2.4, 0, Math.PI * 2); ctx.fill();
  }
});
const flowerParts = (petals: number) => geo(`flower-stamen|${petals}`, () => {
  const parts: { geo: THREE.BufferGeometry; m?: THREE.Matrix4; color?: THREE.Color }[] = [];
  const rnd = seeded(777);
  const anther = organicGeo('anther', 0.045,
    d => 1 + noise3(d.x * 8, d.y * 8, d.z * 8) * 0.1,
    d => mixC('#d97706', '#fbbf24', 0.5 + d.y * 0.4), 18);
  for (let i = 0; i < petals * 2; i++) {
    const a = (i / (petals * 2)) * Math.PI * 2 + rnd() * 0.2;
    const tilt = 0.42 + rnd() * 0.3;
    const top: V3 = [Math.cos(a) * Math.sin(tilt) * 0.34, Math.sin(a) * Math.sin(tilt) * 0.34, Math.cos(tilt) * 0.34 + 0.1];
    parts.push({
      geo: loftGeo([[0, 0, 0.02], [top[0] * 0.45, top[1] * 0.45, top[2] * 0.55], top],
        u => 0.011 * (1 - u * 0.35), 7, 14),
      color: new THREE.Color('#fdf2f8'),
    });
    parts.push({ geo: anther, m: M4(top, [rnd(), rnd(), a], [0.75, 1.7, 0.75]) });
  }
  // nhuỵ: bầu nhuỵ + vòi + đầu nhuỵ 3 thuỳ
  parts.push({
    geo: organicGeo('ovary', 0.11, d => 1 + noise3(d.x * 6, d.y * 6, d.z * 6) * 0.05,
      d => mixC('#65a30d', '#a3e635', 0.5 + d.y * 0.35), 24),
    m: M4([0, 0, 0.02], [0, 0, 0], [1, 1, 1.35]),
  });
  parts.push({
    geo: loftGeo([[0, 0, 0.1], [0.015, 0.01, 0.34], [0, 0, 0.52]], u => 0.02 * (1 - u * 0.3), 8, 16),
    color: new THREE.Color('#fde68a'),
  });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    parts.push({
      geo: organicGeo('stigma', 0.045, d => 1 + noise3(d.x * 9, d.y * 9, d.z * 9) * 0.14,
        () => new THREE.Color('#f59e0b'), 16),
      m: M4([Math.cos(a) * 0.045, Math.sin(a) * 0.045, 0.56], [0, 0, a], [1.5, 0.8, 0.8]),
    });
  }
  return mergeGeo(parts);
});
export const RealFlower: React.FC<NatureProps & { c?: string; c2?: string; petals?: number; stem?: boolean }> = ({
  p = [0, 0, 0], s, scale, rot, c = '#f472b6', c2 = '#fdf2f8', petals = 6, stem = true,
}) => {
  const petal = petalGeo('flower-petal', 0.62, 0.42, 0.5, 0.55);
  const sepal = petalGeo('flower-sepal', 0.4, 0.2, 0.35, 0.4);
  const petalMat = mat(`petal-mat|${c}|${c2}`, () => new THREE.MeshPhysicalMaterial({
    map: petalTex(c, c2), roughness: 0.55, metalness: 0, side: THREE.DoubleSide,
    clearcoat: 0.18, clearcoatRoughness: 0.5, sheen: 0.6, sheenColor: new THREE.Color(c),
    sheenRoughness: 0.7, envMapIntensity: 0.7,
  }));
  const stemGeo = useMemo(() => geo('flower-stem', () => mergeGeo([
    { geo: loftGeo([[0, 0, -0.85], [0.03, 0.02, -0.45], [0, 0, -0.04]], u => 0.035 * (1 - u * 0.3), 9, 20), color: new THREE.Color('#4d7c0f') },
    { geo: petalGeo('flower-leaf', 0.55, 0.3, 0.45, 0.5), m: M4([0.02, 0, -0.5], [0.5, 0.9, 2.6]), color: new THREE.Color('#65a30d') },
  ])), []);
  return (
    <group position={p} rotation={rot} scale={scOf(s, scale)}>
      {stem && <mesh geometry={stemGeo} material={vMat('flower-stem', 0.7, { side: THREE.DoubleSide })} />}
      {Array.from({ length: petals }).map((_, i) => {
        const a = (i / petals) * Math.PI * 2;
        return (
          <group key={`s${i}`} rotation={[0, 0, a + Math.PI / petals]}>
            <mesh geometry={sepal} position={[0.05, 0, -0.06]} rotation={[0, 0.85, 0]}
              material={cMat('#65a30d', 0.7, { side: THREE.DoubleSide })} />
          </group>
        );
      })}
      {Array.from({ length: petals }).map((_, i) => {
        const a = (i / petals) * Math.PI * 2;
        return (
          <group key={i} rotation={[0, 0, a]}>
            <mesh geometry={petal} position={[0.07, 0, 0]} rotation={[0, 0.38, 0]} material={petalMat} />
          </group>
        );
      })}
      {Array.from({ length: petals }).map((_, i) => {
        const a = ((i + 0.5) / petals) * Math.PI * 2;
        return (
          <group key={`in${i}`} rotation={[0, 0, a]}>
            <mesh geometry={petal} position={[0.05, 0, 0.05]} rotation={[0, 0.12, 0]} scale={0.68} material={petalMat} />
          </group>
        );
      })}
      <mesh geometry={flowerParts(petals)} material={vMat('flower-parts', 0.55)} />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* RealSeed — hạt đậu có vỏ đốm, rốn hạt, lỗ noãn, mầm (rễ/chồi)     */
/* ------------------------------------------------------------------ */
const seedGeo = (c: string, c2: string) => organicGeo(`seed|${c}|${c2}`, 0.34, d => {
  // dáng hạt đậu: hơi dẹt, một đầu tròn một đầu thuôn, rãnh nhẹ phía rốn
  let disp = 1 + noise3(d.x * 5, d.y * 5, d.z * 5) * 0.016;
  disp -= 0.05 * Math.exp(-((d.x - 0.25) ** 2 + (d.z - 0.92) ** 2) / 0.06);
  return disp;
}, d => {
  const speckle = noise3(d.x * 14 + 3, d.y * 14, d.z * 14) * 0.5 + 0.5;
  let col = mixC(c, c2, 0.25 + speckle * 0.55 + d.y * 0.14);
  if (speckle > 0.78) col = col.lerp(new THREE.Color('#92400e'), (speckle - 0.78) * 1.8);
  return col;
}, 40);
const sproutGeo = () => geo('seed-sprout', () => mergeGeo([
  { // rễ mầm trắng kem chui ra gần rốn, đầu rễ thuôn
    geo: loftGeo([[0.08, -0.3, 0.16], [0.2, -0.58, 0.2], [0.34, -0.88, 0.18]],
      u => 0.045 * (1 - u * 0.72), 9, 22),
    color: new THREE.Color('#fef3c7'),
  },
  { // chồi mầm xanh cong lên
    geo: loftGeo([[0.04, 0.34, 0.12], [-0.04, 0.62, 0.16], [-0.16, 0.86, 0.18]],
      u => 0.04 * (1 - u * 0.4), 9, 22),
    color: new THREE.Color('#65a30d'),
  },
  { geo: petalGeo('seed-cotyledon', 0.42, 0.3, 0.4, 0.5), m: M4([-0.16, 0.86, 0.18], [0.3, -0.5, 2.5]), color: new THREE.Color('#22c55e') },
  { geo: petalGeo('seed-cotyledon', 0.42, 0.3, 0.4, 0.5), m: M4([-0.14, 0.88, 0.2], [-0.4, 0.6, 0.7]), color: new THREE.Color('#16a34a') },
]));
export const RealSeed: React.FC<NatureProps & { c?: string; c2?: string; sprout?: boolean }> = ({
  p = [0, 0, 0], s, scale, rot, c = '#d6a35c', c2 = '#f3d9a4', sprout,
}) => (
  <group position={p} rotation={rot} scale={scOf(s, scale)}>
    <mesh geometry={seedGeo(c, c2)} scale={[0.88, 1.28, 0.8]} material={vMat('seed', 0.48)} />
    {/* rốn hạt: vệt lõm sáng dài + lỗ noãn chấm sẫm */}
    <mesh geometry={organicGeo('seed-hilum', 0.09,
      d => 1 + noise3(d.x * 8, d.y * 8, d.z * 8) * 0.06,
      d => mixC('#fef3c7', '#fde68a', 0.5 + d.y * 0.3), 20)}
      position={[0.085, 0.02, 0.255]} scale={[0.55, 1.9, 0.32]} rotation={[0, 0.25, -0.12]}
      material={vMat('seed-hilum', 0.55)} />
    <mesh geometry={organicGeo('seed-micropyle', 0.028,
      () => 1, () => new THREE.Color('#78350f'), 12)}
      position={[0.1, -0.2, 0.26]} scale={[1, 1, 0.5]} material={vMat('seed-micro', 0.7)} />
    {sprout && <mesh geometry={sproutGeo()} material={vMat('seed-sprout', 0.6, { side: THREE.DoubleSide })} />}
  </group>
);

/* ------------------------------------------------------------------ */
/* GrainSeed — hạt thóc/lúa mì có vỏ trấu gân dọc + râu; ngô có mầm   */
/* ------------------------------------------------------------------ */
const grainGeo = (kind: 'rice' | 'wheat' | 'corn') => geo(`grain|${kind}`, () => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 30; i++) {
    const u = i / 30;
    const r = Math.sin(Math.PI * Math.pow(u, kind === 'corn' ? 0.92 : 0.8)) ** (kind === 'corn' ? 0.62 : 0.85);
    pts.push(new THREE.Vector2(Math.max(0.012, r * (kind === 'corn' ? 0.3 : 0.21)), (u - 0.5) * (kind === 'corn' ? 0.72 : 0.95)));
  }
  const g = new THREE.LatheGeometry(pts, 40);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const ang = Math.atan2(v.z, v.x);
    const groove = kind === 'corn' ? 0.012 : 0.045 * Math.abs(Math.sin(ang * 7)) ** 0.6;
    const rr = Math.hypot(v.x, v.z);
    if (rr > 0.02) {
      const k = (rr * (1 - groove) + noise3(v.x * 18, v.y * 18, v.z * 18) * 0.004) / rr;
      v.x *= k; v.z *= k;
    }
    v.z *= 0.82; // hạt hơi dẹt
    pos.setXYZ(i, v.x, v.y, v.z);
    const stripe = 0.5 + 0.5 * Math.sin(ang * 7);
    const col = kind === 'corn'
      ? mixC('#f59e0b', '#fde68a', 0.35 + stripe * 0.3 + v.y * 0.25)
      : mixC('#b45309', '#fbbf24', 0.3 + stripe * 0.45 + v.y * 0.2);
    colors[i * 3] = col.r; colors[i * 3 + 1] = col.g; colors[i * 3 + 2] = col.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
});
const awnGeo = () => geo('grain-awn', () => {
  const parts: { geo: THREE.BufferGeometry; color?: THREE.Color }[] = [];
  const rnd = seeded(99);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const spread = 0.1 + rnd() * 0.14;
    parts.push({
      geo: loftGeo([[0, 0.44, 0],
        [Math.cos(a) * spread * 0.5, 0.72, Math.sin(a) * spread * 0.5],
        [Math.cos(a) * spread, 1.02 + rnd() * 0.16, Math.sin(a) * spread]],
        u => 0.008 * (1 - u * 0.7), 5, 14),
      color: new THREE.Color('#d97706'),
    });
  }
  // cuống hạt
  parts.push({
    geo: loftGeo([[0, -0.44, 0], [0.02, -0.62, 0], [0.05, -0.78, 0]], u => 0.02 * (1 - u * 0.3), 7, 12),
    color: new THREE.Color('#a16207'),
  });
  return mergeGeo(parts);
});
export const GrainSeed: React.FC<NatureProps & { kind?: 'rice' | 'wheat' | 'corn'; awns?: boolean }> = ({
  p = [0, 0, 0], s, scale, rot, kind = 'rice', awns = true,
}) => (
  <group position={p} rotation={rot} scale={scOf(s, scale)}>
    <mesh geometry={grainGeo(kind)} material={vMat('grain', 0.58)} />
    {kind === 'corn' && (
      <mesh geometry={organicGeo('corn-germ', 0.13,
        d => 1 + noise3(d.x * 7, d.y * 7, d.z * 7) * 0.05,
        d => mixC('#fef3c7', '#fde68a', 0.5 + d.y * 0.3), 20)}
        position={[0, -0.08, 0.19]} scale={[0.85, 1.5, 0.4]} material={vMat('corn-germ', 0.6)} />
    )}
    {awns && kind !== 'corn' && <mesh geometry={awnGeo()} material={vMat('grain-awn', 0.75)} />}
  </group>
);

/* ------------------------------------------------------------------ */
/* PotatoTuber — củ khoai tây lồi lõm, mắt mầm, mặt cắt tinh bột     */
/* ------------------------------------------------------------------ */
const POTATO_EYES: V3[] = [
  [-0.3, 0.22, 0.42], [0.28, 0.34, 0.4], [0.05, -0.05, 0.5], [-0.42, -0.28, 0.36],
  [0.44, -0.3, 0.34], [0.52, 0.12, 0.28], [-0.55, 0.05, 0.26],
];
const potatoGeo = () => organicGeo('potato', 0.52, d => {
  let disp = 1 + noise3(d.x * 3.4 + 9, d.y * 3.4, d.z * 3.4) * 0.055
    + noise3(d.x * 9, d.y * 9, d.z * 9) * 0.02;
  for (const e of POTATO_EYES) {
    const ed = new THREE.Vector3(...e).normalize();
    const u = Math.acos(THREE.MathUtils.clamp(d.dot(ed), -1, 1)) / 0.3;
    if (u < 1.4) disp -= 0.045 * Math.exp(-(u * u) / 0.3); // mắt lõm
  }
  return disp;
}, d => {
  const n = noise3(d.x * 6 + 2, d.y * 6, d.z * 6) * 0.5 + 0.5;
  let col = mixC('#b08954', '#d9b77c', 0.25 + n * 0.6);
  if (n > 0.8) col = col.lerp(new THREE.Color('#8a6a3b'), (n - 0.8) * 2); // vệt vỏ sẫm
  return col;
}, 44);
const potatoCutTex = () => canvasTex('potato-cut', 256, (ctx, S) => {
  ctx.fillStyle = '#f3e2b3';
  ctx.fillRect(0, 0, S, S);
  const rnd = seeded(31337);
  for (let i = 0; i < 900; i++) { // hạt tinh bột lấm tấm
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,250,230,0.5)' : 'rgba(214,178,110,0.35)';
    ctx.beginPath();
    ctx.arc(rnd() * S, rnd() * S, 0.8 + rnd() * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(196,154,92,0.55)'; // vòng mạch dẫn
  for (const r of [S * 0.3, S * 0.42]) {
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(S / 2, S / 2, r, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = '#a97c46'; // vỏ quanh mép mặt cắt
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.arc(S / 2, S / 2, S * 0.485, 0, Math.PI * 2); ctx.stroke();
});
export const PotatoTuber: React.FC<NatureProps & { cut?: boolean; sprout?: boolean }> = ({
  p = [0, 0, 0], s, scale, rot, cut, sprout,
}) => (
  <group position={p} rotation={rot} scale={scOf(s, scale)}>
    <mesh geometry={potatoGeo()} scale={[1.18, 0.92, 0.95]} material={vMat('potato', 0.82)} />
    {POTATO_EYES.map((e, i) => (
      <group key={i} position={e}>
        <mesh geometry={discGeo('potato-eye', 0.055, 0.006)}
          rotation={[0.25, Math.atan2(e[0], e[2]) * 0.6, 0]} material={cMat('#7c5a2e', 0.9)} />
        {(sprout || i % 3 === 0) && (
          <mesh geometry={geo(`potato-bud|${i % 3}`, () => mergeGeo([{
            geo: loftGeo([[0, 0, 0], [0.015, 0.05, 0.05], [0.03, 0.1, 0.09]],
              u => 0.026 * (1 - u * 0.55), 8, 12),
            color: new THREE.Color(i % 2 ? '#c4b5fd' : '#a7f3d0'),
          }]))} material={vMat('potato-bud', 0.6)} />
        )}
      </group>
    ))}
    {cut && (
      <mesh geometry={discGeo('potato-cut-face', 0.47, 0.01)}
        position={[0.34, 0.02, 0.3]} rotation={[0.08, 0.62, 0.15]} scale={[1, 0.88, 1]}
        material={mat('potato-cut-mat', () => new THREE.MeshPhysicalMaterial({
          map: potatoCutTex(), roughness: 0.72, metalness: 0,
          clearcoat: 0.08, sheen: 0.25, envMapIntensity: 0.65,
        }))} />
    )}
  </group>
);

/* ------------------------------------------------------------------ */
/* FoodItem — hạt cứng / sâu thật (thay bi cam làm thức ăn)           */
/* ------------------------------------------------------------------ */
const wormGeo = () => geo('food-worm', () => {
  const pts: V3[] = [[-0.55, 0, 0], [-0.28, 0.1, 0.04], [0.02, 0.02, -0.03], [0.3, 0.12, 0.03], [0.55, 0.05, 0]];
  const body = loftGeo(pts, u => {
    const taper = Math.sin(Math.PI * (0.12 + u * 0.82)) ** 0.55;
    const segment = 1 - 0.16 * Math.abs(Math.sin(u * Math.PI * 9)); // đốt thân
    return 0.13 * taper * segment + 0.012;
  }, 14, 64);
  // màu đốt xen kẽ dọc thân theo UV.u
  const uvA = body.attributes.uv as THREE.BufferAttribute;
  const colors = new Float32Array(uvA.count * 3);
  for (let i = 0; i < uvA.count; i++) {
    const u = uvA.getX(i) * 0 + uvA.getY(i);
    const band = Math.floor(u * 9) % 2;
    const col = band ? new THREE.Color('#a3b18a') : new THREE.Color('#d9c08a');
    if (u > 0.93) col.set('#6b4c2e'); // đầu sẫm
    colors[i * 3] = col.r; colors[i * 3 + 1] = col.g; colors[i * 3 + 2] = col.b;
  }
  body.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const parts: { geo: THREE.BufferGeometry; color?: THREE.Color }[] = [{ geo: body }];
  // chân giả nhỏ dưới thân
  for (let i = 0; i < 6; i++) {
    const x = -0.38 + i * 0.15;
    for (const side of [-1, 1]) {
      parts.push({
        geo: loftGeo([[x, -0.08, side * 0.07], [x + 0.02, -0.17, side * 0.13]],
          u => 0.02 * (1 - u * 0.5), 6, 6),
        color: new THREE.Color('#8a9a5b'),
      });
    }
  }
  return mergeGeo(parts);
});
export const FoodItem: React.FC<NatureProps & { kind?: 'seed' | 'worm' | 'grain' | 'nut' }> = ({
  p = [0, 0, 0], s, scale, rot, kind = 'seed',
}) => {
  if (kind === 'worm') {
    return (
      <group position={p} rotation={rot} scale={scOf(s, scale)}>
        <mesh geometry={wormGeo()} material={vMat('food-worm', 0.55)} />
      </group>
    );
  }
  if (kind === 'grain') return <GrainSeed p={p} s={scOf(s, scale)} rot={rot} kind="wheat" />;
  if (kind === 'nut') {
    return (
      <group position={p} rotation={rot} scale={scOf(s, scale)}>
        <mesh geometry={organicGeo('food-nut', 0.3, d =>
          1 + Math.abs(Math.sin(Math.atan2(d.z, d.x) * 6)) * -0.035 + noise3(d.x * 8, d.y * 8, d.z * 8) * 0.02,
        d => mixC('#8a5a2b', '#c08a4a', 0.4 + d.y * 0.3 + noise3(d.x * 10, d.y * 10, d.z * 10) * 0.25), 36)}
          scale={[0.9, 1.2, 0.9]} material={vMat('food-nut', 0.7)} />
        <mesh geometry={organicGeo('food-nut-cap', 0.2, d =>
          1 + noise3(d.x * 12, d.y * 12, d.z * 12) * 0.09,
        () => new THREE.Color('#6b4c2e'), 24)}
          position={[0, 0.3, 0]} scale={[1.05, 0.55, 1.05]} material={vMat('food-nut-cap', 0.85)} />
      </group>
    );
  }
  return <RealSeed p={p} s={scOf(s, scale)} rot={rot} c="#b08954" c2="#e3c88f" />;
};

/* ------------------------------------------------------------------ */
/* SnowflakeReal — bông tuyết 6 cánh phân nhánh, băng trong mờ        */
/* ------------------------------------------------------------------ */
const snowGeo = () => geo('snowflake', () => {
  const parts: { geo: THREE.BufferGeometry; color?: THREE.Color }[] = [];
  const ice = new THREE.Color('#e0f2fe');
  const arm = (a: number, len: number, r: number, from: V3) => {
    const to: V3 = [from[0] + Math.cos(a) * len, from[1] + Math.sin(a) * len, 0];
    parts.push({
      geo: loftGeo([from, [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, 0], to],
        u => r * (1 - u * 0.75), 6, 8),
      color: ice,
    });
    return to;
  };
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    arm(a, 0.5, 0.028, [0, 0, 0]);
    for (const [u, bl] of [[0.45, 0.2], [0.68, 0.15], [0.86, 0.1]] as const) {
      const from: V3 = [Math.cos(a) * 0.5 * u, Math.sin(a) * 0.5 * u, 0];
      arm(a + Math.PI / 3, bl, 0.016, from);
      arm(a - Math.PI / 3, bl, 0.016, from);
    }
  }
  parts.push({
    geo: organicGeo('snow-core', 0.07, d => 1 + noise3(d.x * 10, d.y * 10, d.z * 10) * 0.12,
      () => new THREE.Color('#f0f9ff'), 18),
    color: ice,
  });
  return mergeGeo(parts);
});
export const SnowflakeReal: React.FC<NatureProps> = ({ p = [0, 0, 0], s, scale, rot }) => (
  <group position={p} rotation={rot} scale={scOf(s, scale)}>
    <mesh geometry={snowGeo()} scale={[1, 1, 0.55]}
      material={vMat('snowflake', 0.25, {
        transparent: true, opacity: 0.92, clearcoat: 0.7, clearcoatRoughness: 0.25,
        emissive: new THREE.Color('#bae6fd'), emissiveIntensity: 0.18,
      })} />
  </group>
);

/* ------------------------------------------------------------------ */
/* ThermometerReal + ColdStore — kho lạnh có nhiệt kế, kệ, khe gió    */
/* ------------------------------------------------------------------ */
export const ThermometerReal: React.FC<NatureProps & { level?: number }> = ({
  p = [0, 0, 0], s, scale, rot, level = 0.32,
}) => {
  const ticks = useMemo(() => geo('thermo-ticks', () => mergeGeo(
    Array.from({ length: 9 }, (_, i) => ({
      geo: loftGeo([[0.055, -0.32 + i * 0.09, 0.01], [i % 4 === 0 ? 0.13 : 0.1, -0.32 + i * 0.09, 0.01]],
        () => 0.008, 5, 2),
      color: new THREE.Color('#334155'),
    })),
  )), []);
  return (
    <group position={p} rotation={rot} scale={scOf(s, scale)}>
      {/* tấm nền bo tròn */}
      <mesh geometry={geo('thermo-board', () => {
        const sh = new THREE.Shape();
        const w = 0.16, h = 0.52, r = 0.07;
        sh.moveTo(-w + r, -h); sh.lineTo(w - r, -h); sh.quadraticCurveTo(w, -h, w, -h + r);
        sh.lineTo(w, h - r); sh.quadraticCurveTo(w, h, w - r, h);
        sh.lineTo(-w + r, h); sh.quadraticCurveTo(-w, h, -w, h - r);
        sh.lineTo(-w, -h + r); sh.quadraticCurveTo(-w, -h, -w + r, -h);
        return new THREE.ExtrudeGeometry(sh, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 });
      })} position={[0, 0, -0.05]} material={cMat('#f8fafc', 0.45)} />
      {/* ống thủy tinh + cột đỏ + bầu */}
      <mesh geometry={geo('thermo-tube', () => loftGeo([[0, -0.42, 0], [0, 0.1, 0], [0, 0.44, 0]], () => 0.032, 12, 8))}
        material={cMat('#bae6fd', 0.15, { transparent: true, opacity: 0.45, clearcoat: 0.8 })} />
      <mesh geometry={geo('thermo-column', () => loftGeo([[0, -0.42, 0.005], [0, 0.44, 0.005]], () => 0.016, 8, 4))}
        scale={[1, level, 1]} position={[0, -0.42 * (1 - level), 0]} material={cMat('#dc2626', 0.35)} />
      <mesh geometry={organicGeo('thermo-bulb', 0.062,
        d => 1 + noise3(d.x * 9, d.y * 9, d.z * 9) * 0.03,
        d => mixC('#991b1b', '#ef4444', 0.5 + d.y * 0.35), 20)}
        position={[0, -0.46, 0]} material={vMat('thermo-bulb', 0.3)} />
      <mesh geometry={ticks} material={vMat('thermo-ticks', 0.6)} />
    </group>
  );
};

export const ColdStore: React.FC<NatureProps & { children?: React.ReactNode }> = ({
  p = [0, 0, 0], s, scale, rot, children,
}) => {
  const bodyGeo = useMemo(() => geo('coldstore-body', () => {
    const sh = new THREE.Shape();
    const w = 1.05, h = 1.35, r = 0.14;
    sh.moveTo(-w + r, -h); sh.lineTo(w - r, -h); sh.quadraticCurveTo(w, -h, w, -h + r);
    sh.lineTo(w, h - r); sh.quadraticCurveTo(w, h, w - r, h);
    sh.lineTo(-w + r, h); sh.quadraticCurveTo(-w, h, -w, h - r);
    sh.lineTo(-w, -h + r); sh.quadraticCurveTo(-w, -h, -w + r, -h);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.85, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3 });
    g.translate(0, 0, -0.45);
    return g;
  }), []);
  const ventGeo = useMemo(() => geo('coldstore-vents', () => mergeGeo(
    Array.from({ length: 6 }, (_, i) => ({
      geo: loftGeo([[-0.72, 1.08 - i * 0.09, 0.47], [0.1, 1.08 - i * 0.09, 0.47]], () => 0.022, 6, 2),
      color: new THREE.Color('#94a3b8'),
    })),
  )), []);
  const shelfGeo = useMemo(() => geo('coldstore-shelf', () => mergeGeo([
    { geo: loftGeo([[-0.88, -0.55, 0.42], [0.88, -0.55, 0.42]], () => 0.03, 8, 4), color: new THREE.Color('#cbd5e1') },
    { geo: loftGeo([[-0.88, 0.18, 0.42], [0.88, 0.18, 0.42]], () => 0.03, 8, 4), color: new THREE.Color('#cbd5e1') },
  ])), []);
  return (
    <group position={p} rotation={rot} scale={scOf(s, scale)}>
      <mesh geometry={bodyGeo} material={cMat('#dbeafe', 0.42)} />
      {/* khoang trong sáng lạnh + cửa kính mờ phía trước */}
      <mesh geometry={discGeo('coldstore-inner', 1, 0.004)} position={[0, -0.08, 0.44]} scale={[0.92, 1.18, 1]}
        material={cMat('#eff6ff', 0.7)} />
      {children}
      <mesh geometry={shelfGeo} material={vMat('coldstore-shelf', 0.45)} />
      <mesh geometry={ventGeo} material={vMat('coldstore-vents', 0.6)} />
      {/* tay nắm cửa + bản lề */}
      <mesh geometry={geo('coldstore-handle', () => loftGeo(
        [[0.88, 0.55, 0.5], [0.97, 0.1, 0.56], [0.88, -0.4, 0.5]], () => 0.035, 10, 16))}
        material={cMat('#64748b', 0.35)} />
      <ThermometerReal p={[0.62, 0.78, 0.52]} s={0.85} level={0.3} />
      <SnowflakeReal p={[-0.55, 0.82, 0.52]} s={0.55} />
      {/* kính cửa phủ mờ sương */}
      <mesh geometry={discGeo('coldstore-glass', 1, 0.003)} position={[0, -0.08, 0.56]} scale={[0.95, 1.21, 1]}
        raycast={() => null}
        material={cMat('#bae6fd', 0.12, { transparent: true, opacity: 0.16, clearcoat: 0.9, depthWrite: false })} />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* FloodWater + WiltedPlant — nước ngập gợn sóng, cây héo vàng rũ lá  */
/* ------------------------------------------------------------------ */
export const FloodWater: React.FC<NatureProps & { w?: number; d?: number }> = ({
  p = [0, 0, 0], s, scale, rot, w = 3.4, d = 1.5,
}) => {
  const surf = useMemo(() => geo(`flood|${w}|${d}`, () => {
    const NX = 44, NZ = 20;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= NX; i++) for (let j = 0; j <= NZ; j++) {
      const x = (i / NX - 0.5) * w, z = (j / NZ - 0.5) * d;
      const edge = Math.max(Math.abs(x) / (w / 2), Math.abs(z) / (d / 2));
      const y = 0.035 * Math.sin(x * 4.2 + z * 3.1) + 0.02 * Math.sin(x * 9.5 - z * 6)
        - Math.max(0, edge - 0.86) * 0.5; // mép nước hạ xuống ôm bờ
      pos.push(x, y, z);
      uv.push(i / NX, j / NZ);
    }
    for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
      const a = i * (NZ + 1) + j, b = a + NZ + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }), [w, d]);
  const ripples = useMemo(() => geo('flood-ripples', () => mergeGeo(
    [[-0.9, 0.15, 0.5], [0.75, -0.2, 0.42], [0.1, 0.42, 0.3]].map(([cx, cz, r]) => ({
      geo: loftGeo(Array.from({ length: 25 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2;
        return [cx + Math.cos(a) * r, 0.045 + 0.012 * Math.sin(a * 6), cz + Math.sin(a) * r * 0.55] as V3;
      }), () => 0.014, 6, 48),
      color: new THREE.Color('#e0f2fe'),
    })),
  )), []);
  return (
    <group position={p} rotation={rot} scale={scOf(s, scale)}>
      <mesh geometry={surf} raycast={() => null}
        material={cMat('#38bdf8', 0.16, {
          transparent: true, opacity: 0.52, clearcoat: 0.85, clearcoatRoughness: 0.2,
          side: THREE.DoubleSide, depthWrite: false,
        })} />
      <mesh geometry={ripples} material={vMat('flood-ripples', 0.3, { transparent: true, opacity: 0.75 })} />
    </group>
  );
};

export const WiltedPlant: React.FC<NatureProps> = ({ p = [0, 0, 0], s, scale, rot }) => {
  const body = useMemo(() => geo('wilted-plant', () => {
    const parts: { geo: THREE.BufferGeometry; m?: THREE.Matrix4; color?: THREE.Color }[] = [];
    // thân cong gục, màu úa
    parts.push({
      geo: loftGeo([[0, -1.5, 0], [0.06, -0.5, 0], [0.3, 0.55, 0], [0.58, 1.25, 0]],
        u => 0.085 * (1 - u * 0.55), 11, 30),
      color: new THREE.Color('#8a7a3a'),
    });
    // rễ thối sẫm trong nước/đất
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.4;
      parts.push({
        geo: loftGeo([[0, -1.45, 0.08],
          [Math.cos(a) * 0.3, -1.85, 0.1 + Math.sin(a) * 0.16],
          [Math.cos(a) * 0.52, -2.18, 0.12 + Math.sin(a) * 0.22]],
          u => 0.032 * (1 - u * 0.7), 8, 18),
        color: new THREE.Color('#5b4632'),
      });
    }
    // lá vàng héo rũ xuống, mép khô nâu (phiến cong cúp mạnh)
    const leaf = petalGeo('wilted-leaf', 1.15, 0.52, 0.85, 0.8);
    const specs: [V3, V3, string][] = [
      [[0.34, 0.72, 0.05], [0.4, 0.3, 2.35], '#d9b13b'],
      [[0.42, 0.95, -0.04], [-0.5, -0.4, -0.75], '#c9a227'],
      [[0.2, 0.25, 0.08], [0.7, 0.8, 2.7], '#b7a13a'],
      [[0.28, 0.45, -0.06], [-0.7, -0.9, -0.35], '#e0c04a'],
      [[0.55, 1.2, 0.03], [0.2, 0.1, 1.15], '#d9b13b'],
      [[0.12, -0.15, 0.06], [0.9, 1.4, 2.95], '#a98f33'],
    ];
    for (const [lp, lr, c] of specs) parts.push({ geo: leaf, m: M4(lp, lr), color: new THREE.Color(c) });
    return mergeGeo(parts);
  }), []);
  return (
    <group position={p} rotation={rot} scale={scOf(s, scale)}>
      <mesh geometry={body} material={vMat('wilted-plant', 0.78, { side: THREE.DoubleSide })} />
    </group>
  );
};

/** Chiếu phơi hạt: tấm đan tre vân ô, mép cong nhẹ */
export const WovenMat: React.FC<NatureProps & { w?: number; d?: number }> = ({
  p = [0, 0, 0], s, scale, rot, w = 2.2, d = 1.15,
}) => {
  const surf = useMemo(() => geo(`woven|${w}|${d}`, () => {
    const NX = 36, NZ = 18;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= NX; i++) for (let j = 0; j <= NZ; j++) {
      const x = (i / NX - 0.5) * w, z = (j / NZ - 0.5) * d;
      const y = 0.05 * Math.pow(Math.abs(x) / (w / 2), 3) + 0.012 * Math.sin(x * 26) * Math.sin(z * 26);
      pos.push(x, y, z);
      uv.push(i / NX, j / NZ);
    }
    for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
      const a = i * (NZ + 1) + j, b = a + NZ + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }), [w, d]);
  const tex = canvasTex('woven-mat', 256, (ctx, S) => {
    const cell = S / 12;
    for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) {
      ctx.fillStyle = (i + j) % 2 ? '#c9a35c' : '#dcb878';
      ctx.fillRect(i * cell, j * cell, cell, cell);
      ctx.strokeStyle = 'rgba(120,84,32,0.4)';
      ctx.strokeRect(i * cell + 0.5, j * cell + 0.5, cell - 1, cell - 1);
    }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return (
    <group position={p} rotation={rot} scale={scOf(s, scale)}>
      <mesh geometry={surf}
        material={mat('woven-mat-mat', () => new THREE.MeshPhysicalMaterial({
          map: tex, roughness: 0.85, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.6,
        }))} />
    </group>
  );
};
