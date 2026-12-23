/**
 * Bộ thực vật thật (đợt 3) – dùng chung cho các bài cây.
 * Nguyên tắc: không hộp/đa giác thô; mọi bộ phận là geometry tự dựng
 * (loft thuôn dần, lưới phiến lá cong, mặt cắt lớp) + texture vẽ canvas
 * (gân lá, vỏ thân, lớp đất, mô cắt dọc) kèm bump. Chi tiết lặp nhiều
 * (lông hút, hạt đất, lục lạp) dùng InstancedMesh một draw call.
 */
import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { M, organic } from '../engine';

export type V3 = [number, number, number];

/* ------------------------------------------------------------------ */
/* Tiện ích: RNG có hạt, loft thuôn, gộp geometry, instancing         */
/* ------------------------------------------------------------------ */
function seeded(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/**
 * Ống loft dọc đường cong, bán kính thay đổi theo u (thuôn dần về ngọn),
 * có thể chỉ lấy một cung theta (thân cắt dọc mở mặt trước).
 * UV: u quanh chu vi, v dọc chiều dài.
 */
function loftGeometry(
  pts: V3[],
  radius: (u: number) => number,
  opts: { radial?: number; segs?: number; thetaStart?: number; thetaLength?: number; vScale?: number } = {},
): THREE.BufferGeometry {
  const radial = opts.radial ?? 12;
  const segs = opts.segs ?? Math.max(16, pts.length * 8);
  const th0 = opts.thetaStart ?? 0;
  const thLen = opts.thetaLength ?? Math.PI * 2;
  const curve = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q)));
  // Khung parallel-transport xác định: theta=0 luôn hướng mặt trước (+z)
  // với đường cong đứng, để nêm cắt dọc mở đúng về phía camera.
  const tangents: THREE.Vector3[] = [], normals: THREE.Vector3[] = [], binormals: THREE.Vector3[] = [];
  for (let i = 0; i <= segs; i++) tangents.push(curve.getTangentAt(i / segs).normalize());
  const ref = Math.abs(tangents[0].z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0);
  let n0 = ref.clone().addScaledVector(tangents[0], -ref.dot(tangents[0])).normalize();
  const rotQ = new THREE.Quaternion();
  for (let i = 0; i <= segs; i++) {
    if (i > 0) {
      rotQ.setFromUnitVectors(tangents[i - 1], tangents[i]);
      n0 = n0.clone().applyQuaternion(rotQ);
      n0.addScaledVector(tangents[i], -n0.dot(tangents[i])).normalize();
    }
    normals.push(n0.clone());
    binormals.push(new THREE.Vector3().crossVectors(tangents[i], n0).normalize());
  }
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const p = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    curve.getPointAt(u, p);
    const N = normals[i], B = binormals[i];
    const r = Math.max(0.0008, radius(u));
    for (let j = 0; j <= radial; j++) {
      const th = th0 + (j / radial) * thLen;
      const sin = Math.sin(th), cos = Math.cos(th);
      pos.push(
        p.x + r * (cos * N.x + sin * B.x),
        p.y + r * (cos * N.y + sin * B.y),
        p.z + r * (cos * N.z + sin * B.z),
      );
      uv.push(j / radial, u * (opts.vScale ?? 1));
    }
  }
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j, b = a + radial + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1); // pháp tuyến hướng ra ngoài
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Gộp nhiều geometry (position/normal/uv, màu đỉnh tùy chọn) thành một mesh */
function mergeGeos(parts: { geo: THREE.BufferGeometry; color?: (u: number) => THREE.Color; tint?: THREE.Color }[]): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], col: number[] = [], idx: number[] = [];
  let base = 0;
  for (const { geo, color, tint } of parts) {
    const p = geo.attributes.position, n = geo.attributes.normal, t = geo.attributes.uv;
    const index = geo.index;
    for (let i = 0; i < p.count; i++) {
      pos.push(p.getX(i), p.getY(i), p.getZ(i));
      nor.push(n.getX(i), n.getY(i), n.getZ(i));
      uv.push(t ? t.getX(i) : 0, t ? t.getY(i) : 0);
      const c = tint ?? (color ? color(t ? clamp01(t.getY(i)) : 0) : new THREE.Color(1, 1, 1));
      col.push(c.r, c.g, c.b);
    }
    if (index) { for (let i = 0; i < index.count; i++) idx.push(base + index.getX(i)); }
    else { for (let i = 0; i < p.count; i++) idx.push(base + i); }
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

/** InstancedMesh từ danh sách ma trận (+ màu từng hạt nếu có) */
const Instances: React.FC<{
  geo: THREE.BufferGeometry;
  mat: THREE.Material;
  mats: THREE.Matrix4[];
  colors?: THREE.Color[];
}> = ({ geo, mat, mats, colors }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    mats.forEach((mtx, i) => m.setMatrixAt(i, mtx));
    if (colors) colors.forEach((c, i) => m.setColorAt(i, c));
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
  }, [mats, colors]);
  return <instancedMesh ref={ref} args={[geo, mat, mats.length]} frustumCulled={false} />;
};

function composeMtx(p: V3, dir: THREE.Vector3, scale: V3, roll = 0): THREE.Matrix4 {
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  if (roll) q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), roll));
  return new THREE.Matrix4().compose(new THREE.Vector3(...p), q, new THREE.Vector3(...scale));
}

/** Đĩa mặt cắt hơi vồng (nhiều vòng đỉnh, UV 0..1 cho texture mô), mặt +z */
function discGeo(r: number, dome = 0.1, seg = 44, rings = 5): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= rings; i++) {
    const f = i / rings;
    for (let j = 0; j <= seg; j++) {
      const a = (j / seg) * Math.PI * 2;
      const x = Math.cos(a) * r * f, y = Math.sin(a) * r * f;
      pos.push(x, y, dome * r * (1 - f * f));
      uv.push(0.5 + x / (2 * r), 0.5 + y / (2 * r));
    }
  }
  for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) {
    const a = i * (seg + 1) + j, b = a + seg + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Khối hữu cơ méo tự nhiên (icosahedron chia nhỏ + nhiễu) – thay cầu trơn */
function blobGeo(amp = 0.07, freq = 2.6, detail = 3): THREE.BufferGeometry {
  return organic(new THREE.IcosahedronGeometry(1, detail), amp, freq);
}
const _blobCache = new Map<string, THREE.BufferGeometry>();
function sharedBlob(amp: number, freq: number, detail = 3): THREE.BufferGeometry {
  const k = `${amp}|${freq}|${detail}`;
  let g = _blobCache.get(k);
  if (!g) { g = blobGeo(amp, freq, detail); _blobCache.set(k, g); }
  return g;
}

/** Ô tế bào thực vật: đa giác viền lượn sóng (ghép răng cưa) đùn có độ dày + bevel */
function wavyCellGeo(w: number, h: number, depth: number, seed = 1, wobble = 0.16): THREE.BufferGeometry {
  const rnd = seeded(seed * 7919 + 13);
  const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
  const shape = new THREE.Shape();
  const N = 40;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    // siêu ellipse bo góc + sóng răng cưa quanh viền
    const px = Math.sign(ca) * Math.pow(Math.abs(ca), 0.62) * (w / 2);
    const py = Math.sign(sa) * Math.pow(Math.abs(sa), 0.62) * (h / 2);
    const wob = 1 + wobble * 0.32 * Math.sin(a * 5 + ph[0]) + wobble * 0.2 * Math.sin(a * 9 + ph[1]);
    const x = px * wob, y = py * wob;
    i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y);
  }
  const g = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelThickness: depth * 0.32,
    bevelSize: Math.min(w, h) * 0.07, bevelSegments: 2, curveSegments: 6,
  });
  g.translate(0, 0, -depth / 2);
  return g;
}

/** Tấm mỏng viền lượn (giấy, cutin, vệt sắc tố) đùn mỏng, uốn cong nhẹ theo x */
function sheetGeo(w: number, h: number, thick = 0.03, seed = 5, curve = 0): THREE.BufferGeometry {
  const g = wavyCellGeo(w, h, thick, seed, 0.05);
  if (curve) {
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      pos.setZ(i, pos.getZ(i) + curve * (x / (w / 2)) ** 2);
    }
    g.computeVertexNormals();
  }
  return g;
}

/** Vật thuỷ tinh/thân tròn xoay từ profile (bán kính, cao) – lathe */
function latheGeo(pts: [number, number][], seg = 44): THREE.BufferGeometry {
  return new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(0.001, r), y)), seg);
}

/** Vành khăn có độ dày (mặt cắt vòng mô, miệng bình, đai Caspary nổi) trục y */
function annulusGeo(rOut: number, rIn: number, depth: number, seg = 48): THREE.BufferGeometry {
  const b = Math.min(depth, (rOut - rIn)) * 0.3;
  return latheGeo([
    [rIn, -depth / 2 + b], [rIn + b * 0.4, -depth / 2], [rOut - b * 0.4, -depth / 2],
    [rOut, -depth / 2 + b], [rOut, depth / 2 - b], [rOut - b * 0.4, depth / 2],
    [rIn + b * 0.4, depth / 2], [rIn, depth / 2 - b], [rIn, -depth / 2 + b],
  ], seg);
}

/* ------------------------------------------------------------------ */
/* Texture vẽ canvas (cache dùng chung mọi bản giai đoạn dựng sẵn)    */
/* ------------------------------------------------------------------ */
const texCache = new Map<string, THREE.Texture>();
function canvasTex(key: string, size: number, draw: (ctx: CanvasRenderingContext2D, S: number) => void, srgb = true): THREE.Texture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  draw(cv.getContext('2d')!, size);
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, tex);
  return tex;
}

/** Vẽ hệ gân lá: gân chính thuôn, gân bên cong ra mép, gân nhỏ dạng lưới */
function drawVeins(ctx: CanvasRenderingContext2D, S: number, style: string, widthScale: number, alpha: number) {
  const rnd = seeded(77);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = style;
  ctx.lineCap = 'round';
  // gân chính (u dọc lá = trục x canvas, v ngang = trục y, giữa ở S/2)
  for (let i = 0; i < 40; i++) {
    const u0 = i / 40, u1 = (i + 1) / 40;
    ctx.lineWidth = Math.max(0.6, S * 0.016 * (1 - u0) ** 0.8 * widthScale);
    ctx.beginPath();
    ctx.moveTo(u0 * S, S / 2);
    ctx.lineTo(u1 * S, S / 2);
    ctx.stroke();
  }
  // gân bên: từ gân chính cong chếch về phía ngọn, chạm gần mép
  for (const side of [-1, 1]) {
    for (let k = 0; k < 13; k++) {
      const u = 0.06 + k * 0.072;
      const reach = S * 0.46 * Math.sin(Math.PI * Math.min(1, u * 1.12)) ** 0.6;
      ctx.lineWidth = Math.max(0.5, S * 0.0045 * (1 - u * 0.7) * widthScale);
      ctx.beginPath();
      ctx.moveTo(u * S, S / 2);
      ctx.quadraticCurveTo((u + 0.1) * S, S / 2 + side * reach * 0.62, (u + 0.19) * S, S / 2 + side * reach);
      ctx.stroke();
      // gân cấp 3 mảnh nối các gân bên
      ctx.lineWidth = Math.max(0.4, S * 0.0016 * widthScale);
      for (let j = 0; j < 4; j++) {
        const f = 0.3 + j * 0.18;
        const x = (u + 0.19 * f) * S, y = S / 2 + side * reach * f;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + S * 0.045, y + side * S * (0.02 + rnd() * 0.03));
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

/** Gân song song lá một lá mầm (ngô): gân dọc chạy thẳng cuống->ngọn
 *  cách đều ngang phiến + gân ngang mảnh nối; u dọc lá = trục x canvas. */
function drawParallelVeins(ctx: CanvasRenderingContext2D, S: number, style: string, widthScale: number, alpha: number) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = style;
  ctx.lineCap = 'round';
  for (let k = -15; k <= 15; k++) {
    if (k === 0) continue;
    const y = S / 2 + (k / 15) * S * 0.47;
    ctx.lineWidth = Math.max(0.7, S * 0.0038 * widthScale * (k % 3 === 0 ? 1.7 : 1));
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(S, y); ctx.stroke();
  }
  // gân chính giữa phiến dày, thuôn về ngọn
  for (let i = 0; i < 40; i++) {
    const u0 = i / 40, u1 = (i + 1) / 40;
    ctx.lineWidth = Math.max(0.8, S * 0.02 * (1 - u0) ** 0.8 * widthScale);
    ctx.beginPath(); ctx.moveTo(u0 * S, S / 2); ctx.lineTo(u1 * S, S / 2); ctx.stroke();
  }
  // gân ngang mảnh giữa các gân dọc
  ctx.globalAlpha = alpha * 0.4;
  ctx.lineWidth = Math.max(0.5, S * 0.0016 * widthScale);
  for (let x = S * 0.04; x < S; x += S * 0.045) {
    ctx.beginPath(); ctx.moveTo(x, S * 0.05); ctx.lineTo(x, S * 0.95); ctx.stroke();
  }
  ctx.restore();
}

function leafTextures(variant: number, underside: boolean, veins: 'pinnate' | 'parallel' = 'pinnate') {
  const key = `leaf-${variant}-${underside ? 'u' : 't'}-${veins}`;
  const map = canvasTex(key, 512, (ctx, S) => {
    const rnd = seeded(1000 + variant * 131);
    const base = variant >= 3 ? ['#e9dfba', '#f2e9c8', '#ddd0a2']
      : underside ? ['#7fae4e', '#93bd5c', '#6f9c42'] : ['#2e7d32', '#388e3c', '#27682c'];
    const g = ctx.createLinearGradient(0, 0, S, 0);
    g.addColorStop(0, base[1]); g.addColorStop(0.55, base[0]); g.addColorStop(1, base[2]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
    // loang mô lá: đốm mềm sáng/tối, đậm dần ra mép
    for (let i = 0; i < 900; i++) {
      const x = rnd() * S, y = rnd() * S, r = 6 + rnd() * 42;
      const light = rnd() > 0.5;
      const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, light ? 'rgba(190,230,140,0.10)' : 'rgba(10,50,16,0.12)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    const edge = ctx.createLinearGradient(0, 0, 0, S);
    edge.addColorStop(0, 'rgba(8,45,14,0.35)'); edge.addColorStop(0.16, 'rgba(8,45,14,0)');
    edge.addColorStop(0.84, 'rgba(8,45,14,0)'); edge.addColorStop(1, 'rgba(8,45,14,0.35)');
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, S, S);
    const veinC = variant >= 3 ? '#b39b5e' : underside ? '#cfe6a8' : '#a9d67e';
    if (veins === 'parallel') drawParallelVeins(ctx, S, veinC, underside ? 1.25 : 1, underside ? 0.95 : 0.85);
    else drawVeins(ctx, S, veinC, underside ? 1.25 : 1, underside ? 0.95 : 0.8);
  });
  const bump = canvasTex(`${key}-bump`, 512, (ctx, S) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, S, S);
    if (veins === 'parallel') drawParallelVeins(ctx, S, '#e8e8e8', 1.15, 0.9);
    else drawVeins(ctx, S, '#e8e8e8', 1.15, 0.9);
  }, false);
  return { map, bump };
}

const barkTextures = () => ({
  map: canvasTex('bark', 512, (ctx, S) => {
    const rnd = seeded(4242);
    ctx.fillStyle = '#6d5136';
    ctx.fillRect(0, 0, S, S);
    // vân vỏ dọc: vệt dài sáng/tối xen kẽ, nứt dọc
    for (let i = 0; i < 260; i++) {
      const x = rnd() * S, w = 2 + rnd() * 9, y = rnd() * S, len = S * (0.25 + rnd() * 0.75);
      ctx.fillStyle = rnd() > 0.45 ? `rgba(146,112,74,${0.16 + rnd() * 0.3})` : `rgba(52,36,22,${0.18 + rnd() * 0.34})`;
      ctx.beginPath();
      ctx.ellipse(x, y, w / 2, len / 2, (rnd() - 0.5) * 0.06, 0, Math.PI * 2);
      ctx.fill();
    }
    // bì khổng: gạch ngang nhỏ nhạt màu
    for (let i = 0; i < 130; i++) {
      ctx.fillStyle = `rgba(214,190,150,${0.25 + rnd() * 0.4})`;
      ctx.fillRect(rnd() * S, rnd() * S, 4 + rnd() * 10, 1.6 + rnd() * 1.6);
    }
    // mảng rêu/xanh thân non
    for (let i = 0; i < 60; i++) {
      const x = rnd() * S, y = rnd() * S, r = 8 + rnd() * 30;
      const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, 'rgba(96,128,62,0.20)');
      rg.addColorStop(1, 'rgba(96,128,62,0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  }),
  bump: canvasTex('bark-bump', 512, (ctx, S) => {
    const rnd = seeded(4243);
    ctx.fillStyle = '#7a7a7a';
    ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 320; i++) {
      const x = rnd() * S, w = 2 + rnd() * 8;
      ctx.fillStyle = rnd() > 0.5 ? 'rgba(230,230,230,0.5)' : 'rgba(20,20,20,0.55)';
      ctx.beginPath();
      ctx.ellipse(x, rnd() * S, w / 2, S * (0.2 + rnd() * 0.5), 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }, false),
});

/** Mặt cắt dọc thân: dải mô từ tâm ra vỏ (u = bán kính 0→1) */
const cutFaceTexture = () => canvasTex('stem-cut', 512, (ctx, S) => {
  const rnd = seeded(9182);
  const bands: [number, number, string][] = [
    [0, 0.34, '#e9e2c8'],   // ruột (pith)
    [0.34, 0.66, '#d9c49a'], // mạch gỗ
    [0.66, 0.7, '#7fae4e'],  // tầng sinh mạch
    [0.7, 0.82, '#e8a15c'],  // mạch rây
    [0.82, 0.93, '#8fbf6a'], // vỏ sơ cấp (cortex)
    [0.93, 1, '#6d5136'],    // vỏ ngoài
  ];
  for (const [a, b, c] of bands) {
    ctx.fillStyle = c;
    ctx.fillRect(a * S, 0, (b - a) * S, S);
  }
  // tia gỗ + lỗ mạch trong dải gỗ
  for (let i = 0; i < 420; i++) {
    const x = (0.35 + rnd() * 0.3) * S, y = rnd() * S;
    ctx.fillStyle = rnd() > 0.4 ? 'rgba(120,90,50,0.35)' : 'rgba(250,244,220,0.5)';
    ctx.beginPath(); ctx.ellipse(x, y, 1.6 + rnd() * 3.2, 2.5 + rnd() * 5, 0, 0, Math.PI * 2); ctx.fill();
  }
  // tế bào ruột lớn, thành mỏng
  for (let i = 0; i < 200; i++) {
    const x = rnd() * 0.33 * S, y = rnd() * S;
    ctx.strokeStyle = 'rgba(160,145,105,0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(x, y, 4 + rnd() * 7, 6 + rnd() * 10, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // ống rây + tế bào kèm
  for (let i = 0; i < 160; i++) {
    const x = (0.71 + rnd() * 0.1) * S, y = rnd() * S;
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(190,105,35,0.45)' : 'rgba(255,220,170,0.55)';
    ctx.beginPath(); ctx.ellipse(x, y, 1.8 + rnd() * 2.4, 3 + rnd() * 5, 0, 0, Math.PI * 2); ctx.fill();
  }
  // vệt dọc nhẹ toàn mặt cắt (thớ dọc)
  for (let i = 0; i < 240; i++) {
    const x = rnd() * S;
    ctx.fillStyle = `rgba(90,70,40,${0.05 + rnd() * 0.1})`;
    ctx.fillRect(x, 0, 1 + rnd() * 2, S);
  }
});

/** Mặt cắt ngang đầu thân: vòng mô đồng tâm ruột→gỗ→rây→vỏ */
const stemCapTexture = () => canvasTex('stem-cap', 256, (ctx, S) => {
  const rnd = seeded(3131);
  const rings: [number, string][] = [
    [0.5, '#6d5136'], [0.465, '#8fbf6a'], [0.41, '#e8a15c'],
    [0.36, '#7fae4e'], [0.335, '#d9c49a'], [0.17, '#e9e2c8'],
  ];
  for (const [f, c] of rings) {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(S / 2, S / 2, f * S, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 260; i++) { // lỗ mạch trong vòng gỗ
    const a = rnd() * Math.PI * 2, rr = (0.18 + rnd() * 0.14) * S;
    ctx.fillStyle = rnd() > 0.4 ? 'rgba(120,90,50,0.5)' : 'rgba(250,244,220,0.6)';
    ctx.beginPath();
    ctx.arc(S / 2 + Math.cos(a) * rr, S / 2 + Math.sin(a) * rr, 1 + rnd() * 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
});

/** Ống mạch: vòng gờ ngang (vách ngăn mạch gỗ / đĩa rây) theo v */
const vesselTexture = (kind: 'xylem' | 'phloem') => canvasTex(`vessel-${kind}`, 256, (ctx, S) => {
  const rnd = seeded(kind === 'xylem' ? 515 : 616);
  ctx.fillStyle = kind === 'xylem' ? '#bfe0f2' : '#f6c48a';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 500; i++) {
    ctx.fillStyle = kind === 'xylem' ? `rgba(70,130,170,${0.08 + rnd() * 0.16})` : `rgba(180,100,30,${0.08 + rnd() * 0.16})`;
    ctx.fillRect(rnd() * S, rnd() * S, 2 + rnd() * 5, 6 + rnd() * 22);
  }
  // gờ vòng xoắn/đĩa rây cách đều
  for (let k = 0; k < 6; k++) {
    const y = (k / 6) * S;
    ctx.fillStyle = kind === 'xylem' ? 'rgba(3,105,161,0.75)' : 'rgba(194,65,12,0.8)';
    ctx.fillRect(0, y, S, S * 0.028);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(0, y + S * 0.028, S, S * 0.014);
  }
});

/** Đất mặt cắt: lớp mặt tối giàu mùn → lớp dưới sáng, loang + hạt */
const soilTextures = () => ({
  side: canvasTex('soil-side', 512, (ctx, S) => {
    const rnd = seeded(2024);
    const g = ctx.createLinearGradient(0, 0, 0, S);
    g.addColorStop(0, '#4a3220'); g.addColorStop(0.32, '#5d4028');
    g.addColorStop(0.62, '#7a5a38'); g.addColorStop(1, '#8f6f45');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
    // ranh giới lớp lượn sóng
    for (const [fy, c] of [[0.3, 'rgba(40,26,14,0.5)'], [0.6, 'rgba(60,40,20,0.45)']] as [number, string][]) {
      ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.beginPath();
      for (let x = 0; x <= S; x += 16) {
        const y = fy * S + Math.sin(x * 0.03 + fy * 9) * 7 + (rnd() - 0.5) * 5;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    // loang ẩm + hạt đất/sỏi nhỏ
    for (let i = 0; i < 700; i++) {
      const x = rnd() * S, y = rnd() * S, r = 3 + rnd() * 26;
      const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, rnd() > 0.5 ? 'rgba(30,19,10,0.22)' : 'rgba(190,150,100,0.18)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    for (let i = 0; i < 2600; i++) {
      const t = rnd();
      ctx.fillStyle = t > 0.75 ? 'rgba(205,180,140,0.8)' : t > 0.4 ? 'rgba(35,22,12,0.75)' : 'rgba(120,90,58,0.8)';
      ctx.beginPath(); ctx.arc(rnd() * S, rnd() * S, 0.7 + rnd() * 2.4, 0, Math.PI * 2); ctx.fill();
    }
  }),
  top: canvasTex('soil-top', 512, (ctx, S) => {
    const rnd = seeded(2025);
    ctx.fillStyle = '#503722';
    ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 900; i++) {
      const x = rnd() * S, y = rnd() * S, r = 4 + rnd() * 20;
      const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, rnd() > 0.5 ? 'rgba(28,18,9,0.3)' : 'rgba(150,112,70,0.26)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    for (let i = 0; i < 2000; i++) {
      ctx.fillStyle = rnd() > 0.6 ? 'rgba(200,170,125,0.75)' : 'rgba(32,20,11,0.8)';
      ctx.beginPath(); ctx.arc(rnd() * S, rnd() * S, 0.7 + rnd() * 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }),
  bump: canvasTex('soil-bump', 512, (ctx, S) => {
    const rnd = seeded(2026);
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 3200; i++) {
      const v = 60 + Math.floor(rnd() * 140);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.beginPath(); ctx.arc(rnd() * S, rnd() * S, 1 + rnd() * 5, 0, Math.PI * 2); ctx.fill();
    }
  }, false),
});

/* Vật liệu dùng chung (cache theo khóa) */
const matCache = new Map<string, THREE.Material>();
function sharedMat(key: string, make: () => THREE.Material): THREE.Material {
  let m = matCache.get(key);
  if (!m) { m = make(); matCache.set(key, m); }
  return m;
}
const phys = (p: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(p);
/** Cache geometry cấp module: bản preload mọi giai đoạn + nhiều cá thể
 *  dùng chung một buffer, chuyển giai đoạn không tạo/upload lưới mới. */
const geoCache = new Map<string, THREE.BufferGeometry>();
function sharedGeo(key: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry {
  let g = geoCache.get(key);
  if (!g) { g = make(); geoCache.set(key, g); }
  return g;
}

/* ------------------------------------------------------------------ */
/* LeafReal – phiến lá mỏng cong tự nhiên, 2 mặt khác màu, cuống lá   */
/* Trục local: +x từ cuống ra ngọn, y ngang phiến, z mặt trên.        */
/* Gốc tọa độ ở đầu cuống (chỗ gắn vào thân).                         */
/* ------------------------------------------------------------------ */
export interface LeafRealProps {
  p?: V3; rot?: V3; s?: number;
  len?: number; wid?: number;
  droop?: number; fold?: number; twist?: number;
  variant?: number; petiole?: number;
  /** nhuộm màu lá (lá úa, lá héo) */
  tone?: string;
  /** 'parallel' = lá dài hẹp gân song song (ngô/C4) */
  veins?: 'pinnate' | 'parallel';
}
/** Bản vật liệu lá úa: khử bớt xanh bằng cách trộn màu trong shader */
const toneCache = new Map<string, THREE.Material>();
const toned = (m: THREE.Material, c: string) => { const k = m.uuid + c, h = toneCache.get(k); if (h) return h; const n = m.clone(), C = new THREE.Color(c); n.onBeforeCompile = sh => { sh.uniforms.uTone = { value: C }; sh.fragmentShader = 'uniform vec3 uTone;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n float lum = dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1)); diffuseColor.rgb = mix(diffuseColor.rgb, uTone * (0.35 + lum * 2.6), 0.82);'); }; n.customProgramCacheKey = () => 'tone'; toneCache.set(k, n); return n; };
const leafGeoCache = new Map<string, { blade: THREE.BufferGeometry; midrib: THREE.BufferGeometry; stalk: THREE.BufferGeometry }>();
export const LeafReal: React.FC<LeafRealProps> = ({
  p = [0, 0, 0], rot, s = 1, len = 1.9, wid = 0.92,
  droop = 0.32, fold = 0.16, twist = 0.14, variant = 0, petiole = 0.42, veins = 'pinnate', tone,
}) => {
  const { blade, midrib, stalk } = useMemo(() => {
    const cacheKey = [len, wid, droop, fold, twist, variant, petiole, veins].join('|');
    const hit = leafGeoCache.get(cacheKey);
    if (hit) return hit;
    const NU = 36, NV = 16;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    const center: V3[] = [];
    // đường gân chính: cong vồng rồi rũ xuống ở ngọn
    const centerAt = (u: number): V3 => [
      petiole + u * len,
      Math.sin(u * Math.PI) * 0.03 * len,
      (Math.sin(u * Math.PI * 0.85) * 0.16 - droop * u * u) * len,
    ];
    for (let i = 0; i <= NU; i++) {
      const u = i / NU;
      const c = centerAt(u);
      if (i % 4 === 0 || i === NU) center.push([c[0], c[1], c[2] - 0.012]);
      // bề ngang phiến: lá thường rộng nhất ~40% chiều dài; lá ngô dài hẹp
      // nở nhanh ở gốc rồi thuôn dài về ngọn nhọn
      const wProfile = veins === 'parallel'
        ? Math.min(1, u * 4 + 0.12) ** 0.6 * (1 - u) ** 0.42
        : Math.sin(Math.PI * Math.pow(u, 0.82)) ** 0.72;
      const halfW = (wid / 2) * wProfile * (1 + 0.028 * Math.sin(u * 46 + variant));
      for (let j = 0; j <= NV; j++) {
        const v = (j / NV) * 2 - 1; // -1..1 ngang phiến
        const av = Math.abs(v);
        // gấp chữ V dọc gân chính + cúp mép + sóng viền + xoắn nhẹ dọc lá
        let z = c[2] + fold * len * 0.32 * av ** 1.6 - 0.05 * len * av ** 3
          + 0.02 * len * Math.sin(u * 34 + v * 2.2) * av ** 3;
        let y = c[1] + v * halfW;
        const tw = twist * (u - 0.35);
        const y2 = y * Math.cos(tw) - (z - c[2]) * Math.sin(tw);
        z = c[2] + y * Math.sin(tw) + (z - c[2]) * Math.cos(tw);
        y = y2;
        pos.push(c[0] - av * av * 0.06 * len * u, y, z);
        uv.push(u, (v + 1) / 2);
      }
    }
    for (let i = 0; i < NU; i++) {
      for (let j = 0; j < NV; j++) {
        const a = i * (NV + 1) + j, b = a + NV + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    const blade = new THREE.BufferGeometry();
    blade.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    blade.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    blade.setIndex(idx);
    blade.computeVertexNormals();
    const midrib = loftGeometry(center, u => 0.02 * (1 - u) + 0.004, { radial: 7, segs: 28 });
    const stalk = loftGeometry(
      [[-0.06, 0, -0.05], [petiole * 0.45, 0, -0.02], [petiole + 0.05, 0, centerAt(0)[2] - 0.01]],
      u => 0.032 * (1 - u * 0.45), { radial: 8, segs: 16 },
    );
    const built = { blade, midrib, stalk };
    leafGeoCache.set(cacheKey, built);
    return built;
  }, [len, wid, droop, fold, twist, variant, petiole, veins]);

  const top = leafTextures(variant, false, veins);
  const under = leafTextures(variant, true, veins);
  const topMat = sharedMat(`leaf-top-${variant}-${veins}`, () => phys({
    map: top.map, bumpMap: top.bump, bumpScale: 0.6,
    roughness: 0.52, clearcoat: 0.35, clearcoatRoughness: 0.5,
    sheen: 0.4, sheenColor: new THREE.Color('#9ccc65'), side: THREE.FrontSide,
  }));
  const underMat = sharedMat(`leaf-under-${variant}-${veins}`, () => phys({
    map: under.map, bumpMap: under.bump, bumpScale: 0.9,
    roughness: 0.78, sheen: 0.5, sheenColor: new THREE.Color('#c5e1a5'), side: THREE.BackSide,
  }));
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={blade} material={tone ? toned(topMat, tone) : topMat} />
      <mesh geometry={blade} material={tone ? toned(underMat, tone) : underMat} />
      <mesh geometry={midrib}><M c={tone ? '#b8a24c' : '#7cb342'} r={0.6} /></mesh>
      <mesh geometry={stalk}><M c={tone ? '#9c8d42' : '#558b2f'} r={0.62} /></mesh>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* StemReal – thân vỏ vân dọc, mấu; cut = cắt dọc mở mặt trước thấy   */
/* ruột, bó mạch gỗ/rây, tầng sinh mạch, vỏ. Gốc ở đáy thân, +y lên.  */
/* ------------------------------------------------------------------ */
export interface StemRealProps {
  p?: V3; rot?: V3; s?: number;
  h?: number; r?: number; nodes?: number;
  cut?: boolean; bundles?: boolean; lean?: number;
  /** Thân thảo xanh thay vì vỏ gỗ nâu */
  green?: boolean;
}
const WEDGE = 1.95; // góc nêm cắt mở ra mặt trước (+z)

export const StemReal: React.FC<StemRealProps> = ({
  p = [0, 0, 0], rot, s = 1, h = 2.2, r = 0.16, nodes = 3,
  cut = false, bundles = true, lean = 0.04, green,
}) => {
  const parts = useMemo(() => {
    const axis: V3[] = [[0, 0, 0], [lean * h * 0.4, h * 0.5, 0], [lean * h, h, 0]];
    const radiusAt = (u: number) => {
      let rr = r * lerp(1.18, 0.72, u);
      for (let k = 1; k <= nodes; k++) {
        const un = k / (nodes + 0.6);
        rr *= 1 + 0.16 * Math.exp(-((u - un) ** 2) / 0.0016); // mấu phình
      }
      return rr;
    };
    const bark = loftGeometry(axis, radiusAt, {
      radial: 36, segs: 56, vScale: h * 0.55,
      ...(cut ? { thetaStart: WEDGE / 2, thetaLength: Math.PI * 2 - WEDGE } : {}),
    });
    let faces: THREE.BufferGeometry | null = null;
    let pith: THREE.BufferGeometry | null = null;
    let innerCore: THREE.BufferGeometry | null = null;
    if (cut) {
      // hai mặt cắt xuyên tâm ở hai mép nêm
      const faceGeos: THREE.BufferGeometry[] = [];
      for (const side of [-1, 1]) {
        const th = side * WEDGE / 2;
        const dirx = Math.sin(th), dirz = Math.cos(th);
        const NY = 28, NR = 10;
        const pos: number[] = [], uv: number[] = [], idx: number[] = [];
        for (let i = 0; i <= NY; i++) {
          const u = i / NY;
          const cx = lean * h * u * u, cy = u * h, rr = radiusAt(u);
          for (let j = 0; j <= NR; j++) {
            const f = j / NR;
            pos.push(cx + dirx * rr * f, cy, dirz * rr * f);
            uv.push(f, u * h * 0.4);
          }
        }
        for (let i = 0; i < NY; i++) for (let j = 0; j < NR; j++) {
          const a = i * (NR + 1) + j, b = a + NR + 1;
          idx.push(a, b, a + 1, b, b + 1, a + 1);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        g.setIndex(idx);
        g.computeVertexNormals();
        faceGeos.push(g);
      }
      faces = mergeGeos(faceGeos.map(geo => ({ geo })));
      pith = loftGeometry(axis, u => radiusAt(u) * 0.34, { radial: 20, segs: 40 });
      // lõi trong chỉ ở phần thân còn lại (sau nêm cắt): làm vách trong,
      // không che cột bó mạch lộ ở mặt trước
      innerCore = loftGeometry(axis, u => radiusAt(u) * 0.88, {
        radial: 30, segs: 40, thetaStart: WEDGE / 2, thetaLength: Math.PI * 2 - WEDGE, vScale: h * 0.5,
      });
    }
    return { bark, faces, pith, innerCore, rTop: radiusAt(1), rBottom: radiusAt(0) };
  }, [h, r, nodes, cut, lean]);

  const barkTx = barkTextures();
  const barkMat = sharedMat(`bark-${cut ? 'cut' : 'whole'}`, () => phys({
    map: barkTx.map, bumpMap: barkTx.bump, bumpScale: 1.4,
    roughness: 0.92, sheen: 0.25, sheenColor: new THREE.Color('#8d6e63'),
    side: cut ? THREE.DoubleSide : THREE.FrontSide,
  }));
  const faceMat = sharedMat('stem-cut-face', () => phys({
    map: cutFaceTexture(), roughness: 0.82, side: THREE.DoubleSide,
  }));
  const coreMat = sharedMat('stem-core', () => phys({
    map: vesselTexture('xylem'), color: '#e3d3ac', roughness: 0.85, side: THREE.DoubleSide,
  }));
  const capMat = sharedMat('stem-cap-mat', () => phys({
    map: stemCapTexture(), roughness: 0.85, side: THREE.DoubleSide,
  }));

  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={parts.bark} material={green ? sharedMat('stem-green', () => phys({ color: '#6b9a4a', roughness: 0.55, sheen: 0.4, sheenColor: new THREE.Color('#cfe3a8') })) : barkMat} />
      {cut && parts.faces && <mesh geometry={parts.faces} material={faceMat} />}
      {cut && parts.pith && <mesh geometry={parts.pith}><M c="#e9e2c8" r={0.9} /></mesh>}
      {cut && parts.innerCore && <mesh geometry={parts.innerCore} material={coreMat} />}
      {/* nắp cắt ngang hai đầu thân (vòng mô đồng tâm) */}
      <mesh position={[lean * h, h, 0]} rotation={[-Math.PI / 2, 0, 0]} geometry={discGeo(parts.rTop, 0.06, 36)} material={capMat} />
      <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]} geometry={discGeo(parts.rBottom, 0.06, 36)} material={capMat} />
      {cut && bundles && (
        <>
          <VascularBundles kind="xylem" h={h} r={r} lean={lean} />
          <VascularBundles kind="phloem" h={h} r={r} lean={lean} />
        </>
      )}
    </group>
  );
};

/**
 * Cột bó mạch trong nêm cắt: mạch gỗ (ống có gờ vòng, lòng ống ở đầu cắt)
 * hoặc mạch rây (ống rây đĩa ngăn + tế bào kèm). Tách riêng để bọc <Part>
 * bấm chọn được từng dòng mạch; StemReal mặc định tự gắn cả hai.
 */
export const VascularBundles: React.FC<{
  kind: 'xylem' | 'phloem'; h: number; r: number; lean?: number;
}> = ({ kind, h, r, lean = 0.04 }) => {
  const { tubes, lumens, companions } = useMemo(() => {
    const isX = kind === 'xylem';
    const angles = isX ? [-0.52, 0, 0.52] : [-0.88, 0.88];
    const distF = isX ? 0.5 : 0.76;
    const tubeR = r * (isX ? 0.15 : 0.13);
    const geos: THREE.BufferGeometry[] = [];
    const lumens: { p: V3; r: number }[] = [];
    const companions: V3[] = [];
    for (const th of angles) {
      const dx = Math.sin(th), dz = Math.cos(th);
      const pts: V3[] = [0.04, 0.5, 0.96].map(u => [
        lean * h * u * u + dx * r * distF * lerp(1.18, 0.72, u),
        u * h,
        dz * r * distF * lerp(1.18, 0.72, u),
      ] as V3);
      geos.push(loftGeometry(pts, u => tubeR * lerp(1.1, 0.8, u), { radial: 14, segs: 44, vScale: h * 1.15 }));
      // lòng ống lộ ở hai đầu cắt
      lumens.push({ p: [pts[2][0], pts[2][1] + 0.004, pts[2][2]], r: tubeR * 0.62 });
      lumens.push({ p: [pts[0][0], pts[0][1] - 0.004, pts[0][2]], r: tubeR * 0.62 });
      if (!isX) {
        for (let k = 0; k < 5; k++) {
          const u = 0.14 + k * 0.19;
          companions.push([
            lean * h * u * u + dx * r * (distF + 0.17) * lerp(1.18, 0.72, u),
            u * h,
            dz * r * (distF + 0.17) * lerp(1.18, 0.72, u),
          ]);
        }
      }
    }
    return { tubes: mergeGeos(geos.map(geo => ({ geo }))), lumens, companions };
  }, [kind, h, r, lean]);

  const mat = sharedMat(`vessel-mat-${kind}`, () => phys({
    map: vesselTexture(kind), bumpMap: vesselTexture(kind), bumpScale: 0.5,
    roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.5,
  }));
  return (
    <group>
      <mesh geometry={tubes} material={mat} />
      {lumens.map((l, i) => (
        <mesh key={i} position={l.p} rotation={[-Math.PI / 2, 0, 0]} geometry={discGeo(l.r, -0.25, 20, 3)}>
          <meshBasicMaterial color={kind === 'xylem' ? '#075985' : '#9a3412'} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {companions.map((cp, i) => (
        <mesh key={`c${i}`} position={cp} geometry={sharedBlob(0.06, 3, 2)} scale={[r * 0.085, r * 0.13, r * 0.085]}>
          <M c="#f59e0b" r={0.6} />
        </mesh>
      ))}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* RootSystemReal – rễ phân nhánh nhiều cấp thuôn dần (một mesh gộp), */
/* lông hút instancing hàng trăm sợi. Gốc ở cổ rễ, rễ đi xuống -y.    */
/* ------------------------------------------------------------------ */
export interface RootSystemRealProps {
  p?: V3; rot?: V3; s?: number;
  spread?: number; depth?: number; seed?: number;
  hairCount?: number; primaries?: number;
  /** đáy khối đất (toạ độ riêng của rễ, số dương): nén rễ để không thò ra dưới đất */
  floor?: number;
}
export const RootSystemReal: React.FC<RootSystemRealProps> = ({
  p = [0, 0, 0], rot, s = 1, spread = 1.55, depth = 2.15,
  seed = 211, hairCount = 650, primaries = 7, floor,
}) => {
  const { roots, hairMats } = useMemo(() => {
    const rnd = seeded(seed);
    interface Branch { pts: V3[]; r0: number; r1: number; depth: number }
    const branches: Branch[] = [];
    const grow = (start: THREE.Vector3, dir: THREE.Vector3, len: number, r0: number, dep: number) => {
      const steps = 6;
      const pts: V3[] = [start.toArray() as V3];
      const cur = start.clone();
      const d = dir.clone().normalize();
      for (let i = 1; i <= steps; i++) {
        d.y -= 0.16 + rnd() * 0.1; // trọng lực kéo xuống
        d.x += (rnd() - 0.5) * 0.34;
        d.z += (rnd() - 0.5) * 0.2;
        d.normalize();
        cur.addScaledVector(d, len / steps);
        pts.push(cur.toArray() as V3);
      }
      const r1 = Math.max(0.006, r0 * 0.32);
      branches.push({ pts, r0, r1, depth: dep });
      if (dep >= 3) return;
      const kids = dep === 0 ? 3 : dep === 1 ? 3 : 2;
      for (let k = 0; k < kids; k++) {
        const u = 0.3 + rnd() * 0.62;
        const idx = Math.min(steps - 1, Math.floor(u * steps));
        const base = new THREE.Vector3(...pts[idx]);
        const childDir = d.clone();
        childDir.x += (rnd() - 0.5) * 1.5 + Math.sign(base.x || rnd() - 0.5) * 0.35;
        childDir.z += (rnd() - 0.5) * 0.8;
        childDir.y = -0.35 - rnd() * 0.5;
        grow(base, childDir, len * (0.52 + rnd() * 0.2), r0 * (0.42 + rnd() * 0.14), dep + 1);
      }
    };
    for (let i = 0; i < primaries; i++) {
      const f = primaries === 1 ? 0 : i / (primaries - 1) - 0.5;
      const dir = new THREE.Vector3(f * 2.1 * (spread / 1.55), -1, (rnd() - 0.5) * 0.55);
      grow(new THREE.Vector3(f * 0.14, 0.02, (rnd() - 0.5) * 0.1), dir, depth * (0.82 + rnd() * 0.3), 0.052, 0);
    }
    if (floor) branches.forEach(b => b.pts.forEach(q => { if (q[1] < 0) q[1] = -floor * Math.tanh(-q[1] / floor); }));
    const baseC = new THREE.Color('#b07a3f');
    const tipC = new THREE.Color('#f3e2b8');
    const roots = mergeGeos(branches.map(b => ({
      geo: loftGeometry(b.pts, u => lerp(b.r0, b.r1, Math.pow(u, 0.8)), {
        radial: b.depth < 2 ? 9 : 6, segs: 30,
      }),
      color: (u: number) => baseC.clone().lerp(tipC, clamp01(u * 0.85 + b.depth * 0.12)),
    })));
    // lông hút: bám dọc rễ cấp ≥1 (vùng hấp thụ sau chóp rễ), chĩa ra ngoài
    const anchors: { p: THREE.Vector3; out: THREE.Vector3 }[] = [];
    for (const b of branches) {
      if (b.depth === 0 && rnd() > 0.35) continue;
      const curve = new THREE.CatmullRomCurve3(b.pts.map(q => new THREE.Vector3(...q)));
      const n = b.depth >= 2 ? 26 : 16;
      for (let i = 0; i < n; i++) {
        const u = 0.25 + rnd() * 0.72;
        const pt = curve.getPointAt(u);
        const tan = curve.getTangentAt(u);
        const out = new THREE.Vector3(rnd() - 0.5, (rnd() - 0.5) * 0.7, 0.55 + rnd() * 0.6)
          .cross(tan).normalize();
        if (out.lengthSq() < 0.01) out.set(0, 0, 1);
        anchors.push({ p: pt, out });
      }
    }
    const hairMats: THREE.Matrix4[] = [];
    for (let i = 0; i < hairCount && anchors.length; i++) {
      const a = anchors[Math.floor(rnd() * anchors.length)];
      const dir = a.out.clone();
      dir.x += (rnd() - 0.5) * 0.7; dir.y += (rnd() - 0.5) * 0.7 - 0.15; dir.z += rnd() * 0.4;
      const len = 0.13 + rnd() * 0.2;
      hairMats.push(composeMtx(a.p.toArray() as V3, dir, [1, len, 1]));
    }
    return { roots, hairMats };
  }, [spread, depth, seed, hairCount, primaries, floor]);

  const rootMat = sharedMat('root', () => phys({
    vertexColors: true, roughness: 0.78,
    sheen: 0.45, sheenColor: new THREE.Color('#e8d5a8'),
  }));
  const hairGeo = useMemo(
    () => loftGeometry([[0, 0, 0], [0.012, 0.5, 0], [0.03, 1, 0]], u => lerp(0.0052, 0.0016, u), { radial: 5, segs: 8 }),
    [],
  );
  const hairMat = sharedMat('root-hair', () => phys({
    color: '#fdf3d0', roughness: 0.55, transparent: true, opacity: 0.92,
    sheen: 0.6, sheenColor: new THREE.Color('#fff8e1'),
  }));
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={roots} material={rootMat} />
      {hairMats.length > 0 && <Instances geo={hairGeo} mat={hairMat} mats={hairMats} />}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SoilBlock – khối đất mặt cắt lớp: mặt trước/sườn phân tầng, mặt    */
/* trên xù xì, hạt + sỏi instancing găm trên mặt cắt và mặt trên.     */
/* ------------------------------------------------------------------ */
export interface SoilBlockProps {
  p?: V3; rot?: V3; s?: number;
  w?: number; h?: number; d?: number; seed?: number; grains?: number;
}
export const SoilBlock: React.FC<SoilBlockProps> = ({
  p = [0, 0, 0], rot, s = 1, w = 6.4, h = 2.4, d = 1.15, seed = 31, grains = 420,
}) => {
  const { block, mats, colors, stones } = useMemo(() => {
    const rnd = seeded(seed);
    const geo = new THREE.BoxGeometry(w, h, d, 28, 16, 8);
    const posAttr = geo.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    for (let i = 0; i < posAttr.count; i++) {
      v.fromBufferAttribute(posAttr, i);
      const topness = clamp01((v.y / h + 0.5 - 0.82) / 0.18);
      // mặt trên gồ ghề, mép khối lở nhẹ; mặt cắt trước giữ tương đối phẳng
      const n = Math.sin(v.x * 3.1 + seed) * Math.cos(v.z * 4.3) * 0.5
        + Math.sin(v.x * 7.7 - v.y * 5.1) * 0.3 + (rnd() - 0.5) * 0.35;
      v.y += topness * n * 0.09;
      const edge = Math.max(Math.abs(v.x) / (w / 2), Math.abs(v.y) / (h / 2));
      if (edge > 0.92 && v.z < d / 2 - 0.01) {
        v.x += (rnd() - 0.5) * 0.05;
        v.y += (rnd() - 0.5) * 0.05;
      }
      if (Math.abs(v.z - d / 2) < 0.01) v.z += n * 0.018; // mặt cắt hơi nhám
      posAttr.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();

    const palette = ['#8a6a44', '#6b4c2e', '#a98a5f', '#57504a', '#c2ab84', '#7d7468', '#4e3822']
      .map(c => new THREE.Color(c));
    const mats: THREE.Matrix4[] = [], colors: THREE.Color[] = [];
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    for (let i = 0; i < grains; i++) {
      const onTop = rnd() < 0.3;
      const gp: V3 = onTop
        ? [(rnd() - 0.5) * w * 0.97, h / 2 + rnd() * 0.03, (rnd() - 0.5) * d * 0.92]
        : [(rnd() - 0.5) * w * 0.98, (rnd() - 0.5) * h * 0.96, d / 2 + 0.005];
      const gs = 0.02 + Math.pow(rnd(), 2.2) * 0.085;
      e.set(rnd() * Math.PI, rnd() * Math.PI, rnd() * Math.PI);
      q.setFromEuler(e);
      mats.push(new THREE.Matrix4().compose(
        new THREE.Vector3(...gp), q.clone(),
        new THREE.Vector3(gs * (0.7 + rnd() * 0.8), gs * (0.55 + rnd() * 0.7), gs * (onTop ? 0.8 : 0.45)),
      ));
      colors.push(palette[Math.floor(rnd() * palette.length)].clone()
        .multiplyScalar(0.82 + rnd() * 0.36));
    }
    // vài viên sỏi lớn lộ trên mặt cắt
    const stones = Array.from({ length: 9 }, () => ({
      p: [(rnd() - 0.5) * w * 0.9, (rnd() - 0.5) * h * 0.85, d / 2 + 0.02] as V3,
      r: 0.09 + rnd() * 0.1,
      c: palette[Math.floor(rnd() * palette.length)].getStyle(),
      rot: [rnd() * 3, rnd() * 3, rnd() * 3] as V3,
    }));
    return { block: geo, mats, colors, stones };
  }, [w, h, d, seed, grains]);

  const tx = soilTextures();
  const mats6 = useMemo(() => {
    const side = phys({ map: tx.side, bumpMap: tx.bump, bumpScale: 1.1, roughness: 0.96 });
    const top = phys({ map: tx.top, bumpMap: tx.bump, bumpScale: 1.3, roughness: 0.98 });
    const bottom = phys({ color: '#4e3822', roughness: 1 });
    return [side, side, top, bottom, side, side]; // +x,-x,+y,-y,+z,-z
  }, [tx]);
  const grainGeo = useMemo(() => organic(new THREE.IcosahedronGeometry(1, 1), 0.16, 2.2), []);
  const grainMat = sharedMat('soil-grain', () => phys({ roughness: 0.95 }));
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={block} material={mats6} />
      <Instances geo={grainGeo} mat={grainMat} mats={mats} colors={colors} />
      {stones.map((st, i) => (
        <mesh key={i} position={st.p} rotation={st.rot} geometry={sharedBlob(0.14, 2.4, 2)}
          scale={[st.r, st.r * 0.72, st.r * 0.5]}>
          <M c={st.c} r={0.9} />
        </mesh>
      ))}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* StomaReal – khí khổng: 2 tế bào bảo vệ hạt đậu (loft cong, thành    */
/* trong dày), lục lạp bên trong, lỗ mở/đóng theo open 0..1, tế bào   */
/* biểu bì lát xung quanh. Lỗ khí dọc trục y.                          */
/* ------------------------------------------------------------------ */
export interface StomaRealProps {
  p?: V3; rot?: V3; s?: number;
  open?: number | boolean;
  /** false = chỉ 2 tế bào bảo vệ + lỗ (khi đã có mảng biểu bì riêng) */
  epidermis?: boolean;
}
export const StomaReal: React.FC<StomaRealProps> = ({ p = [0, 0, 0], rot, s = 1, open = 1, epidermis: showEpi = true }) => {
  const openAmt = typeof open === 'boolean' ? (open ? 1 : 0) : clamp01(open);
  const { cells, walls, chloros, epidermis, pore } = useMemo(() => {
    const rnd = seeded(88);
    const bow = lerp(0.24, 0.47, openAmt); // trương nước -> cong ra, lỗ mở
    const cellGeos: THREE.BufferGeometry[] = [];
    const wallGeos: THREE.BufferGeometry[] = [];
    const chloros: THREE.Matrix4[] = [];
    for (const side of [-1, 1] as const) {
      const arc: V3[] = Array.from({ length: 11 }, (_, i) => {
        const u = i / 10;
        return [side * (0.1 + (bow - 0.1) * Math.sin(u * Math.PI)), -0.74 + u * 1.48,
          0.05 * Math.sin(u * Math.PI)] as V3;
      });
      cellGeos.push(loftGeometry(arc, u => 0.15 + 0.115 * Math.sin(u * Math.PI) ** 0.75,
        { radial: 18, segs: 48 }));
      // thành trong dày chạy dọc mép lỗ
      const inner: V3[] = arc.map(([x, y, z]) => [x - side * 0.19, y, z + 0.1]);
      wallGeos.push(loftGeometry(inner, u => 0.028 + 0.035 * Math.sin(u * Math.PI),
        { radial: 10, segs: 40 }));
      // lục lạp nằm trong tế bào bảo vệ, áp về phía thành ngoài
      const curve = new THREE.CatmullRomCurve3(arc.map(q => new THREE.Vector3(...q)));
      for (let i = 0; i < 15; i++) {
        const u = 0.08 + (i / 15) * 0.84 + (rnd() - 0.5) * 0.03;
        const pt = curve.getPointAt(u);
        pt.x += side * (0.05 + rnd() * 0.09);
        pt.z += 0.1 + rnd() * 0.08;
        const dir = new THREE.Vector3((rnd() - 0.5) * 0.8, 1, (rnd() - 0.5) * 0.8);
        chloros.push(composeMtx(pt.toArray() as V3, dir,
          [0.075, 0.115, 0.04], rnd() * Math.PI));
      }
    }
    // tế bào biểu bì ghép răng cưa lát khít quanh khí khổng (không cánh hoa)
    const epiGeos: { geo: THREE.BufferGeometry; tint: THREE.Color }[] = [];
    const ring: [number, number][] = [
      [-0.98, 0.52], [-1.02, -0.38], [-0.6, -1.08], [0.18, -1.2], [0.88, -0.85],
      [1.04, 0.08], [0.82, 0.88], [0.05, 1.22], [-0.72, 1.06],
    ];
    ring.forEach(([x, y], i) => {
      const g = wavyCellGeo(0.86 + rnd() * 0.24, 0.78 + rnd() * 0.2, 0.17, 40 + i, 0.3);
      g.applyMatrix4(new THREE.Matrix4().compose(
        new THREE.Vector3(x + (rnd() - 0.5) * 0.08, y + (rnd() - 0.5) * 0.08, -0.24),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, rnd() * Math.PI)),
        new THREE.Vector3(1, 1, 1),
      ));
      epiGeos.push({ geo: g, tint: new THREE.Color(i % 2 ? '#a9d68a' : '#98c978') });
    });
    // lỗ khí: khối khe tối thuôn hai đầu (loft dọc y), vệt khép khi đóng
    const pore = loftGeometry(
      [[0, -0.78, -0.05], [0, -0.3, -0.02], [0, 0.3, -0.02], [0, 0.78, -0.05]],
      u => (0.02 + 0.16 * Math.sin(u * Math.PI) ** 0.8) * (0.25 + openAmt * 0.95),
      { radial: 14, segs: 36 },
    );
    return {
      cells: mergeGeos(cellGeos.map(geo => ({ geo }))),
      walls: mergeGeos(wallGeos.map(geo => ({ geo }))),
      chloros, epidermis: mergeGeos(epiGeos), pore,
    };
  }, [openAmt]);

  const cellMat = sharedMat('guard-cell', () => phys({
    color: '#43a047', roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.45,
    transparent: true, opacity: 0.8, sheen: 0.5, sheenColor: new THREE.Color('#a5d6a7'),
  }));
  const chloroGeo = sharedBlob(0.05, 3, 2);
  const chloroMat = sharedMat('chloroplast', () => phys({
    color: '#1b8a2e', roughness: 0.5, clearcoat: 0.3, emissive: '#14532d', emissiveIntensity: 0.25,
  }));
  const epiMat = sharedMat('epidermis-jigsaw', () => phys({
    vertexColors: true, roughness: 0.68, clearcoat: 0.25, clearcoatRoughness: 0.5,
    sheen: 0.4, sheenColor: new THREE.Color('#c5e1a5'),
  }));
  return (
    <group position={p} rotation={rot} scale={[s, s, s * 0.78]}>
      {showEpi && <mesh geometry={epidermis} material={epiMat} />}
      {/* lỗ khí: khe tối thuôn khi mở, vệt khép mảnh khi đóng */}
      <mesh geometry={pore} scale={[1, 1, 0.55]}>
        <meshBasicMaterial color={openAmt > 0.04 ? '#0d3318' : '#14532d'} />
      </mesh>
      <mesh geometry={cells} material={cellMat} />
      {([-1, 1] as const).map(side => ([-0.74, 0.74] as const).map(y => (
        <mesh key={`${side}-${y}`} position={[side * 0.1, y, 0]} material={cellMat}
          geometry={sharedBlob(0.03, 3, 2)} scale={[0.152, 0.17, 0.14]} />
      )))}
      <mesh geometry={walls}><M c="#2e7d32" r={0.55} /></mesh>
      <Instances geo={chloroGeo} mat={chloroMat} mats={chloros} />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* PlantReal – cây hoàn chỉnh: đất + rễ + thân có mấu + lá mọc cách   */
/* theo vòng xoắn, chồi ngọn. Gốc ở mặt đất.                          */
/* ------------------------------------------------------------------ */
export interface PlantRealProps {
  p?: V3; rot?: V3; s?: number;
  soil?: boolean; leaves?: number; seed?: number;
  soilW?: number; stemH?: number; rootFloor?: number;
}
export const PlantReal: React.FC<PlantRealProps> = ({
  p = [0, 0, 0], rot, s = 1, soil = true, leaves = 7, seed = 7,
  soilW = 5.6, stemH = 2.5, rootFloor,
}) => {
  const leafSpecs = useMemo(() => {
    const rnd = seeded(seed * 17 + 3);
    return Array.from({ length: leaves }, (_, i) => {
      const u = 0.22 + (i / Math.max(1, leaves - 1)) * 0.72;
      const azimuth = i * 2.4 + rnd() * 0.5; // góc vàng: lá không che nhau
      const size = lerp(1.18, 0.62, u) * (0.92 + rnd() * 0.16);
      return {
        y: u * stemH,
        x: 0.04 * stemH * u * u,
        azimuth,
        tilt: lerp(0.18, 0.62, u) + (rnd() - 0.5) * 0.14,
        size,
        variant: i % 3,
        droop: 0.24 + rnd() * 0.22,
        twist: (rnd() - 0.5) * 0.4,
      };
    });
  }, [leaves, seed, stemH]);
  const budGeo = useMemo(() => loftGeometry(
    [[0, -0.16, 0], [0.015, -0.02, 0], [0.03, 0.14, 0], [0.045, 0.3, 0]],
    u => 0.028 + 0.085 * Math.sin(Math.min(1, u * 1.12) * Math.PI) ** 0.75, { radial: 16, segs: 32 },
  ), []);
  return (
    <group position={p} rotation={rot} scale={s}>
      {soil && <SoilBlock p={[0, -0.78, -0.28]} w={soilW} h={1.55} d={1.05} seed={seed + 40} grains={340} />}
      <RootSystemReal p={[0, -0.04, 0.16]} spread={1.35} depth={1.32} seed={seed + 90} hairCount={520} floor={rootFloor ?? (soil ? 1.34 : undefined)} />
      <StemReal h={stemH} r={0.13} nodes={4} lean={0.04} />
      {leafSpecs.map((lf, i) => (
        <group key={i} position={[lf.x, lf.y, 0]} rotation={[0, lf.azimuth, 0]}>
          <LeafReal
            rot={[0, 0, lf.tilt]} s={lf.size} len={1.85} wid={0.95}
            variant={lf.variant} droop={lf.droop} twist={lf.twist} petiole={0.4}
          />
        </group>
      ))}
      {/* chồi ngọn + lá non cuộn */}
      <group position={[0.04 * stemH, stemH + 0.1, 0]} rotation={[0, 0, -0.12]}>
        <mesh geometry={budGeo}><M c="#7cb342" r={0.55} /></mesh>
        <LeafReal p={[0.02, 0.08, 0]} rot={[0, 0.7, 0.95]} s={0.42} len={1.5} wid={0.7} droop={0.1} variant={1} petiole={0.22} />
        <LeafReal p={[-0.02, 0.05, 0]} rot={[0, -2.2, 0.8]} s={0.36} len={1.5} wid={0.7} droop={0.08} variant={2} petiole={0.2} />
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Đợt 3 bổ sung: lát cắt rễ/lá, biểu bì răng cưa, nốt sần, thuỷ     */
/* tinh phòng thí nghiệm, giấy, hoa đổi màu, rong, cây con...        */
/* Mọi hình là loft/lathe/đùn tế bào/blob méo + texture vẽ canvas.    */
/* ------------------------------------------------------------------ */

const glassMat = () => sharedMat('lab-glass', () => phys({
  color: '#cfeaf7', transparent: true, opacity: 0.3, roughness: 0.08,
  clearcoat: 1, clearcoatRoughness: 0.12, side: THREE.DoubleSide, depthWrite: false,
}));
const liquidMat = (c: string, o = 0.62) => sharedMat(`liquid-${c}-${o}`, () => phys({
  color: c, transparent: true, opacity: o, roughness: 0.15, clearcoat: 0.7,
  clearcoatRoughness: 0.2, side: THREE.DoubleSide,
  // depthWrite tắt: mặt trước dung dịch không che rễ/vật ngâm bên trong
  depthWrite: false,
}));
const chloroMatShared = () => sharedMat('chloroplast', () => phys({
  color: '#1b8a2e', roughness: 0.5, clearcoat: 0.3, emissive: '#14532d', emissiveIntensity: 0.25,
}));

/** Mặt cắt ngang rễ vẽ canvas: biểu bì, vỏ (tế bào), nội bì + đai
 *  Caspary chấm nâu, trụ giữa: mạch gỗ hình sao, mạch rây xen kẽ. */
const rootCrossTexture = () => canvasTex('root-cross', 512, (ctx, S) => {
  const rnd = seeded(60221);
  const cx = S / 2, cy = S / 2;
  const ring = (r: number, c: string) => {
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx, cy, r * S / 2, 0, Math.PI * 2); ctx.fill();
  };
  ring(1, '#c8a165');        // biểu bì
  ring(0.93, '#e8dcc0');     // vỏ
  // tế bào vỏ: ô bo góc xếp vòng, thành mỏng
  for (let layer = 0; layer < 4; layer++) {
    const rr = (0.86 - layer * 0.105) * S / 2;
    const n = 26 - layer * 3;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + layer * 0.24;
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
      ctx.fillStyle = layer % 2 ? 'rgba(244,234,205,0.95)' : 'rgba(232,216,178,0.95)';
      ctx.strokeStyle = 'rgba(165,138,92,0.75)'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y, S * 0.045, S * 0.04, a, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
  }
  ring(0.5, '#d9c49a');      // trụ giữa
  // nội bì: vòng tế bào nhỏ + đai Caspary chấm nâu đậm trên thành xuyên tâm
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2;
    const x = cx + Math.cos(a) * 0.515 * S / 2, y = cy + Math.sin(a) * 0.515 * S / 2;
    ctx.fillStyle = '#e6cf9e'; ctx.strokeStyle = 'rgba(140,105,55,0.8)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(x, y, S * 0.03, S * 0.024, a, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    const bx = cx + Math.cos(a + 0.105) * 0.515 * S / 2, by = cy + Math.sin(a + 0.105) * 0.515 * S / 2;
    ctx.fillStyle = '#92400e';
    ctx.beginPath(); ctx.ellipse(bx, by, S * 0.016, S * 0.01, a + Math.PI / 2, 0, Math.PI * 2); ctx.fill();
  }
  // mạch gỗ hình sao 4 cánh + mạch rây cam xen giữa các cánh
  ctx.fillStyle = '#b7d3e8';
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const rr = (0.16 + 0.24 * Math.pow(Math.abs(Math.cos(a * 2)), 1.6)) * S / 2;
    const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(70,110,150,0.65)'; ctx.lineWidth = 2.4; ctx.stroke();
  for (let k = 0; k < 4; k++) { // lòng mạch gỗ lớn ở đầu cánh sao
    const a = k * Math.PI / 2 + 0.2;
    for (const f of [0.34, 0.24, 0.14]) {
      ctx.fillStyle = '#eaf4fb'; ctx.strokeStyle = 'rgba(70,110,150,0.8)';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * f * S / 2, cy + Math.sin(a) * f * S / 2, S * (0.018 + f * 0.05), 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
    const pa = a + Math.PI / 4; // cụm mạch rây giữa hai cánh
    for (let j = 0; j < 7; j++) {
      const rr = (0.3 + rnd() * 0.13) * S / 2, aa = pa + (rnd() - 0.5) * 0.34;
      ctx.fillStyle = j % 2 ? '#e8a15c' : '#f2bc82';
      ctx.strokeStyle = 'rgba(170,95,35,0.7)'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(aa) * rr, cy + Math.sin(aa) * rr, S * 0.02, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
  }
  ring(0.09, '#e9e2c8'); // ruột giữa
});

/**
 * RootCrossSection – lát cắt ngang rễ thật có độ dày: mặt cắt texture mô,
 * đai Caspary nổi vòng nâu, mạch gỗ sao nổi + lòng mạch, mạch rây nổi,
 * lông hút tua quanh biểu bì. Mặt cắt hướng +z, bán kính ~1.
 */
export const RootCrossSection: React.FC<{ p?: V3; rot?: V3; s?: number }> = ({ p = [0, 0, 0], rot, s = 1 }) => {
  const { body, hairs, xylemArms, phloemBumps, lumens } = useMemo(() => {
    const rnd = seeded(777);
    const body = latheGeo([[0.001, -0.16], [0.82, -0.16], [0.97, -0.1], [1, 0.02], [0.98, 0.1], [0.9, 0.14]], 56);
    const hairGeos: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * Math.PI * 2 + rnd() * 0.1;
      const r0 = 0.97, r1 = 1.14 + rnd() * 0.14;
      hairGeos.push(loftGeometry(
        [[Math.cos(a) * r0, Math.sin(a) * r0, 0.02], [Math.cos(a) * (r0 + r1) / 2, Math.sin(a) * (r0 + r1) / 2, 0.05],
         [Math.cos(a + 0.05) * r1, Math.sin(a + 0.05) * r1, 0.07]],
        u => lerp(0.016, 0.005, u), { radial: 6, segs: 10 },
      ));
    }
    const armGeos: THREE.BufferGeometry[] = [];
    const lumens: { p: V3; r: number }[] = [];
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2 + 0.2;
      const dir: V3 = [Math.cos(a), Math.sin(a), 0];
      armGeos.push(loftGeometry(
        [[dir[0] * 0.04, dir[1] * 0.04, 0.16], [dir[0] * 0.22, dir[1] * 0.22, 0.19], [dir[0] * 0.38, dir[1] * 0.38, 0.17]],
        u => 0.075 + 0.045 * Math.sin(u * Math.PI * 0.8), { radial: 14, segs: 24 },
      ));
      lumens.push({ p: [dir[0] * 0.34, dir[1] * 0.34, 0.245], r: 0.052 });
      lumens.push({ p: [dir[0] * 0.2, dir[1] * 0.2, 0.26], r: 0.04 });
    }
    const phloemBumps: THREE.Matrix4[] = [];
    for (let k = 0; k < 4; k++) {
      const pa = k * Math.PI / 2 + 0.2 + Math.PI / 4;
      for (let j = 0; j < 6; j++) {
        const rr = 0.3 + rnd() * 0.12, aa = pa + (rnd() - 0.5) * 0.3;
        phloemBumps.push(composeMtx(
          [Math.cos(aa) * rr, Math.sin(aa) * rr, 0.17],
          new THREE.Vector3(0, 0, 1), [0.042, 0.042, 0.03], rnd() * 3,
        ));
      }
    }
    return {
      body, hairs: mergeGeos(hairGeos.map(geo => ({ geo }))),
      xylemArms: mergeGeos(armGeos.map(geo => ({ geo }))), phloemBumps, lumens,
    };
  }, []);
  const faceMat = sharedMat('root-cross-face', () => phys({ map: rootCrossTexture(), roughness: 0.8 }));
  const sideMat = sharedMat('root-cross-side', () => phys({ color: '#c8a165', roughness: 0.85 }));
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={body} rotation={[Math.PI / 2, 0, 0]} material={sideMat} />
      <mesh geometry={discGeo(0.985, 0.05, 56)} position={[0, 0, 0.135]} material={faceMat} />
      {/* đai Caspary nổi ở nội bì */}
      <mesh geometry={annulusGeo(0.545, 0.49, 0.07, 56)} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.16]}>
        <M c="#b45309" r={0.5} e={0.18} />
      </mesh>
      <mesh geometry={xylemArms}><M c="#9fc6e2" r={0.5} /></mesh>
      {lumens.map((l, i) => (
        <mesh key={i} position={l.p} geometry={discGeo(l.r, -0.3, 20, 3)}>
          <meshBasicMaterial color="#075985" side={THREE.DoubleSide} />
        </mesh>
      ))}
      <Instances geo={sharedBlob(0.05, 3, 2)} mat={sharedMat('phloem-bump', () => phys({ color: '#e8873a', roughness: 0.6 }))}
        mats={phloemBumps} />
      <mesh geometry={hairs}><M c="#f3e2b8" r={0.7} /></mesh>
    </group>
  );
};

/**
 * EpidermisPatch – mảng biểu bì nhìn từ trên: tế bào ghép răng cưa lát khít,
 * khí khổng (2 tế bào bảo vệ + lỗ) chèn vào, tuỳ chọn lục lạp trong tế bào.
 */
export interface EpidermisPatchProps {
  p?: V3; rot?: V3; s?: number;
  w?: number; h?: number; seed?: number;
  stomata?: { x: number; y: number; open?: number; rot?: number; s?: number }[];
  chloroplasts?: boolean;
  /** cắt mảng theo vòng tròn kính hiển vi */
  roundR?: number;
  tintA?: string; tintB?: string;
}
export const EpidermisPatch: React.FC<EpidermisPatchProps> = ({
  p = [0, 0, 0], rot, s = 1, w = 2.4, h = 1.8, seed = 9,
  stomata = [], chloroplasts = false, roundR, tintA = '#a9d68a', tintB = '#98c978',
}) => {
  const { cells, chloros, nuclei } = useMemo(() => {
    const rnd = seeded(seed * 331 + 7);
    const cols = Math.max(3, Math.round(w / 0.52)), rows = Math.max(3, Math.round(h / 0.44));
    const cw = w / cols, ch = h / rows;
    const geos: { geo: THREE.BufferGeometry; tint: THREE.Color }[] = [];
    const chloros: THREE.Matrix4[] = [];
    const nuclei: THREE.Matrix4[] = [];
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const cx = -w / 2 + (i + 0.5) * cw + (j % 2 ? cw * 0.22 : -cw * 0.1) + (rnd() - 0.5) * 0.05;
      const cy = -h / 2 + (j + 0.5) * ch + (rnd() - 0.5) * 0.05;
      if (roundR && Math.hypot(cx, cy) > roundR - 0.02) continue;
      if (stomata.some(st => Math.hypot(cx - st.x, cy - st.y) < 0.3 * (st.s ?? 1))) continue;
      const cellRot = (rnd() - 0.5) * 0.5;
      const tiltX = (rnd() - 0.5) * 0.14, tiltY = (rnd() - 0.5) * 0.14;
      const zOff = (rnd() - 0.5) * 0.05;
      // lớp thành tế bào sẫm lót dưới, to hơn ô một chút -> viền răng cưa rõ,
      // không còn mảng đĩa phẳng một màu
      const wall = wavyCellGeo(cw * 1.2, ch * 1.22, 0.1, seed * 100 + i * 17 + j * 31, 0.36);
      wall.applyMatrix4(new THREE.Matrix4().compose(
        new THREE.Vector3(cx, cy, zOff - 0.05),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(tiltX, tiltY, cellRot)),
        new THREE.Vector3(1, 1, 1),
      ));
      geos.push({ geo: wall, tint: new THREE.Color('#2e6b30').multiplyScalar(0.85 + rnd() * 0.3) });
      const g = wavyCellGeo(cw * 1.1, ch * 1.12, 0.16, seed * 100 + i * 17 + j * 31, 0.34);
      g.applyMatrix4(new THREE.Matrix4().compose(
        new THREE.Vector3(cx, cy, zOff),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(tiltX, tiltY, cellRot)),
        new THREE.Vector3(1, 1, 1),
      ));
      geos.push({ geo: g, tint: new THREE.Color((i + j) % 2 ? tintA : tintB).multiplyScalar(0.88 + rnd() * 0.24) });
      if (chloroplasts) {
        const n = 7 + Math.floor(rnd() * 4);
        for (let k = 0; k < n; k++) {
          chloros.push(composeMtx(
            [cx + (rnd() - 0.5) * cw * 0.72, cy + (rnd() - 0.5) * ch * 0.66, 0.1],
            new THREE.Vector3((rnd() - 0.5) * 0.6, 1, (rnd() - 0.5) * 0.6),
            [0.07, 0.11, 0.042], rnd() * Math.PI,
          ));
        }
        if (rnd() > 0.45) nuclei.push(composeMtx(
          [cx + (rnd() - 0.5) * cw * 0.5, cy + (rnd() - 0.5) * ch * 0.5, 0.1],
          new THREE.Vector3(0, 0, 1), [0.07, 0.07, 0.04], rnd() * 3,
        ));
      }
    }
    return { cells: mergeGeos(geos), chloros, nuclei };
  }, [w, h, seed, chloroplasts, roundR, tintA, tintB, JSON.stringify(stomata)]);
  const cellMat = sharedMat('epidermis-jigsaw', () => phys({
    vertexColors: true, roughness: 0.68, clearcoat: 0.25, clearcoatRoughness: 0.5,
    sheen: 0.4, sheenColor: new THREE.Color('#c5e1a5'),
  }));
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={cells} material={cellMat} />
      {chloros.length > 0 && <Instances geo={sharedBlob(0.05, 3, 2)} mat={chloroMatShared()} mats={chloros} />}
      {nuclei.length > 0 && (
        <Instances geo={sharedBlob(0.04, 3, 2)}
          mat={sharedMat('cell-nucleus', () => phys({ color: '#d9a441', roughness: 0.55 }))}
          mats={nuclei} />
      )}
      {stomata.map((st, i) => (
        <StomaReal key={i} p={[st.x, st.y, 0.05]} rot={[0, 0, st.rot ?? 0]}
          s={0.34 * (st.s ?? 1)} open={st.open ?? 1} epidermis={false} />
      ))}
    </group>
  );
};

/**
 * LeafBlock – khối lát cắt ngang lá thật (rộng ~5.8, cao ~2.3, dày ~0.85):
 * cutin bóng trên cùng, biểu bì trên, mô giậu cột xếp khít đầy lục lạp,
 * mô xốp thưa khoang khí, gân lá (bó mạch: gỗ trên, rây dưới, bao bó mạch),
 * biểu bì dưới có khí khổng + khoang dưới khí khổng. Mặt cắt hướng +z.
 */
export const LeafBlock: React.FC<{ p?: V3; rot?: V3; s?: number; veinX?: number }> = ({
  p = [0, 0, 0], rot, s = 1, veinX = 1.55,
}) => {
  const W = 5.8;
  const built = useMemo(() => {
    const rnd = seeded(424242);
    const cellGeos: { geo: THREE.BufferGeometry; tint: THREE.Color }[] = [];
    const chloros: THREE.Matrix4[] = [];
    const addCell = (x: number, y: number, w: number, h: number, depth: number, tint: string, seed: number, wob = 0.14, rotZ = 0) => {
      const g = wavyCellGeo(w, h, depth, seed, wob);
      g.applyMatrix4(new THREE.Matrix4().compose(
        new THREE.Vector3(x, y, 0),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, rotZ)),
        new THREE.Vector3(1, 1, 1),
      ));
      cellGeos.push({ geo: g, tint: new THREE.Color(tint).multiplyScalar(0.93 + rnd() * 0.14) });
    };
    const addChloros = (x: number, y: number, w: number, h: number, n: number, z = 0.4) => {
      for (let k = 0; k < n; k++) {
        const edge = rnd();
        const cx = x + (edge < 0.72 ? (rnd() > 0.5 ? 1 : -1) * w * (0.3 + rnd() * 0.14) : (rnd() - 0.5) * w * 0.7);
        chloros.push(composeMtx(
          [cx, y + (rnd() - 0.5) * h * 0.82, z + (rnd() - 0.5) * 0.08],
          new THREE.Vector3((rnd() - 0.5) * 0.5, 1, (rnd() - 0.5) * 0.5),
          [0.052, 0.082, 0.03], rnd() * Math.PI,
        ));
      }
    };
    // biểu bì trên (y ~0.92): ô dẹt, không lục lạp
    for (let i = 0; i < 13; i++) {
      const x = -W / 2 + 0.24 + i * 0.45;
      if (Math.abs(x - veinX) < 0.42) continue;
      addCell(x, 0.92, 0.47, 0.3, 0.8, i % 2 ? '#b5d99a' : '#a5cf87', 100 + i, 0.2);
    }
    // mô giậu: 2 hàng cột đứng xếp khít, đầy lục lạp
    for (let i = 0; i < 16; i++) {
      const x = -W / 2 + 0.2 + i * 0.355;
      if (Math.abs(x - veinX) < 0.45) continue;
      addCell(x, 0.42, 0.36, 0.72, 0.8, i % 2 ? '#3f9e4d' : '#359145', 200 + i, 0.1);
      addChloros(x, 0.42, 0.36, 0.72, 9);
    }
    for (let i = 0; i < 16; i++) {
      const x = -W / 2 + 0.38 + i * 0.355;
      if (Math.abs(x - veinX) < 0.45) continue;
      addCell(x, -0.08, 0.35, 0.34, 0.78, i % 2 ? '#4cab58' : '#41a04e', 300 + i, 0.12);
      addChloros(x, -0.08, 0.35, 0.34, 5);
    }
    // mô xốp: tế bào bất định thưa, khoang khí lớn giữa các tế bào
    for (let i = 0; i < 26; i++) {
      const x = -W / 2 + 0.3 + rnd() * (W - 0.6);
      const y = -0.62 + rnd() * 0.42;
      if (Math.abs(x - veinX) < 0.55 && y > -0.75) continue;
      if (Math.abs(x + 1.55) < 0.4 || Math.abs(x - 0.35) < 0.4) continue; // chừa khoang dưới khí khổng
      addCell(x, y, 0.4 + rnd() * 0.22, 0.3 + rnd() * 0.16, 0.72,
        i % 2 ? '#79c46e' : '#68b85e', 400 + i, 0.3, (rnd() - 0.5) * 0.9);
      addChloros(x, y, 0.42, 0.3, 3, 0.36);
    }
    // biểu bì dưới (y ~-0.95) chừa khe khí khổng tại x=-1.55 và x=0.35
    for (let i = 0; i < 13; i++) {
      const x = -W / 2 + 0.24 + i * 0.45;
      if (Math.abs(x + 1.55) < 0.34 || Math.abs(x - 0.35) < 0.34 || Math.abs(x - veinX) < 0.42) continue;
      addCell(x, -0.95, 0.47, 0.28, 0.8, i % 2 ? '#a5cf87' : '#97c578', 500 + i, 0.2);
    }
    return { cells: mergeGeos(cellGeos), chloros };
  }, [veinX]);
  const cellMat = sharedMat('leaf-block-cells', () => phys({
    vertexColors: true, roughness: 0.58, clearcoat: 0.3, clearcoatRoughness: 0.45,
    sheen: 0.35, sheenColor: new THREE.Color('#a5d6a7'),
  }));
  const vein = useMemo(() => {
    const vessels: { p: V3; r: number }[] = [];
    const phloem: THREE.Matrix4[] = [];
    const rnd = seeded(99);
    [[-0.16, 0.34, 0.13], [0.05, 0.42, 0.15], [0.22, 0.3, 0.11], [-0.02, 0.14, 0.1]].forEach(([dx, y, r]) =>
      vessels.push({ p: [veinX + dx, y, 0.42], r }));
    for (let j = 0; j < 9; j++) {
      phloem.push(composeMtx(
        [veinX + (rnd() - 0.5) * 0.5, -0.28 - rnd() * 0.3, 0.4],
        new THREE.Vector3(0, 0, 1), [0.075, 0.075, 0.05], rnd() * 3,
      ));
    }
    return { vessels, phloem };
  }, [veinX]);
  return (
    <group position={p} rotation={rot} scale={s}>
      {/* nền khoang khí nhạt phía sau */}
      <mesh geometry={sheetGeo(W, 2.24, 0.1, 61)} position={[0, 0, -0.44]}>
        <M c="#e6f3d2" r={0.9} />
      </mesh>
      <mesh geometry={built.cells} material={cellMat} />
      <Instances geo={sharedBlob(0.05, 3, 2)} mat={chloroMatShared()} mats={built.chloros} />
      {/* cutin: lớp sáp bóng mỏng trên biểu bì trên */}
      <mesh geometry={sheetGeo(W, 0.13, 0.84, 62, 0.02)} position={[0, 1.13, 0]}>
        <meshPhysicalMaterial color="#d7e98a" roughness={0.18} clearcoat={1}
          clearcoatRoughness={0.15} transparent opacity={0.92} />
      </mesh>
      {/* gân lá: bao bó mạch + mạch gỗ (lòng ống) phía trên, mạch rây phía dưới */}
      <group>
        <mesh geometry={annulusGeo(0.52, 0.42, 0.8, 40)} rotation={[Math.PI / 2, 0, 0]} position={[veinX, -0.02, 0]}>
          <M c="#8fbf6a" r={0.65} />
        </mesh>
        {vein.vessels.map((v, i) => (
          <group key={i}>
            <mesh geometry={annulusGeo(v.r, v.r * 0.62, 0.84, 24)} rotation={[Math.PI / 2, 0, 0]}
              position={[v.p[0], v.p[1], 0]}>
              <M c="#b7d3e8" r={0.45} />
            </mesh>
            <mesh position={v.p} geometry={discGeo(v.r * 0.62, -0.3, 20, 3)}>
              <meshBasicMaterial color="#075985" side={THREE.DoubleSide} />
            </mesh>
          </group>
        ))}
        <Instances geo={sharedBlob(0.05, 3, 2)}
          mat={sharedMat('phloem-bump', () => phys({ color: '#e8873a', roughness: 0.6 }))}
          mats={vein.phloem} />
      </group>
      {/* khí khổng mặt dưới (cắt ngang): 2 tế bào bảo vệ + lỗ + khoang dưới */}
      {[-1.55, 0.35].map((x, i) => (
        <group key={i} position={[x, -0.95, 0.18]}>
          {[-1, 1].map(side => (
            <mesh key={side} position={[side * 0.17, 0.02, 0.22]} rotation={[0, 0, side * -0.35]}
              geometry={sharedBlob(0.04, 3, 2)} scale={[0.13, 0.19, 0.16]}>
              <M c="#43a047" r={0.45} />
            </mesh>
          ))}
          <mesh position={[0, -0.05, 0.24]} geometry={discGeo(0.055, 0.1, 16, 2)}>
            <meshBasicMaterial color="#0d3318" side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * RootNodule – nốt sần rễ họ Đậu: u sần sùi nhiều múi bám rễ;
 * cut=true cắt mở thấy lòng hồng leghemoglobin + chấm vi khuẩn.
 */
export const RootNodule: React.FC<{ p?: V3; rot?: V3; s?: number; cut?: boolean }> = ({
  p = [0, 0, 0], rot, s = 1, cut = false,
}) => {
  const { body, bumps } = useMemo(() => {
    const rnd = seeded(cut ? 5150 : 4242);
    const geos: { geo: THREE.BufferGeometry; tint: THREE.Color }[] = [];
    const lobes: [number, number, number, number][] = cut
      ? [[0, 0, -0.12, 0.52], [-0.34, 0.22, -0.2, 0.3], [0.36, -0.18, -0.2, 0.32], [0.1, 0.42, -0.24, 0.26]]
      : [[0, 0, 0, 0.34], [-0.26, 0.18, 0.05, 0.24], [0.27, -0.14, 0.04, 0.25],
         [0.05, 0.34, -0.03, 0.2], [-0.12, -0.3, 0.02, 0.21], [0.3, 0.22, -0.06, 0.18]];
    for (const [x, y, z, r] of lobes) {
      const g = blobGeo(0.1, 2.8, 3);
      g.applyMatrix4(new THREE.Matrix4().compose(
        new THREE.Vector3(x, y, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 3, rnd() * 3, rnd() * 3)),
        new THREE.Vector3(r, r * 1.18, r * 0.9),
      ));
      geos.push({ geo: g, tint: new THREE.Color('#c97b63').multiplyScalar(0.88 + rnd() * 0.24) });
    }
    const bumps: THREE.Matrix4[] = [];
    for (let i = 0; i < 60; i++) {
      const a = rnd() * Math.PI * 2, e = (rnd() - 0.5) * 1.9;
      const rr = cut ? 0.5 : 0.36;
      bumps.push(composeMtx(
        [Math.cos(a) * Math.cos(e) * rr, Math.sin(e) * rr * 1.15, Math.sin(a) * Math.cos(e) * rr * 0.85 + (cut ? -0.05 : 0.08)],
        new THREE.Vector3(Math.cos(a), Math.sin(e), Math.sin(a)),
        [0.035 + rnd() * 0.03, 0.045 + rnd() * 0.035, 0.035], rnd() * 3,
      ));
    }
    return { body: mergeGeos(geos), bumps };
  }, [cut]);
  const skinMat = sharedMat('nodule-skin', () => phys({
    vertexColors: true, roughness: 0.72, sheen: 0.4, sheenColor: new THREE.Color('#e8b4a0'),
  }));
  const fleshTex = canvasTex('nodule-flesh', 256, (ctx, S) => {
    const rnd = seeded(8181);
    const g = ctx.createRadialGradient(S / 2, S / 2, 8, S / 2, S / 2, S / 2);
    g.addColorStop(0, '#f48fb1'); g.addColorStop(0.62, '#ec6a9a'); g.addColorStop(1, '#c94f78');
    ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 900; i++) { // tế bào chứa vi khuẩn cố định đạm
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * S * 0.46;
      ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,205,220,0.55)' : 'rgba(170,40,85,0.45)';
      ctx.beginPath();
      ctx.ellipse(S / 2 + Math.cos(a) * rr, S / 2 + Math.sin(a) * rr,
        2 + rnd() * 4.5, 1.6 + rnd() * 3.4, rnd() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={body} material={skinMat} />
      <Instances geo={sharedBlob(0.08, 3, 2)}
        mat={sharedMat('nodule-bump', () => phys({ color: '#b96a52', roughness: 0.8 }))}
        mats={bumps} />
      {cut && (
        <>
          <mesh geometry={discGeo(0.46, 0.16, 44)} position={[0, 0, 0.3]}
            material={sharedMat('nodule-flesh-mat', () => phys({ map: fleshTex, roughness: 0.5, clearcoat: 0.4 }))} />
          <mesh geometry={annulusGeo(0.52, 0.45, 0.12, 44)} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.28]}>
            <M c="#a85a44" r={0.75} />
          </mesh>
        </>
      )}
    </group>
  );
};

/** Ống nghiệm thuỷ tinh đáy tròn (lathe, miệng loe), dung dịch + lớp dầu + vạch mức */
export const GlassTube: React.FC<{
  p?: V3; rot?: V3; s?: number;
  waterY?: number; waterC?: string; oil?: boolean; markY?: number;
}> = ({ p = [0, 0, 0], rot, s = 1, waterY = 0, waterC = '#38bdf8', oil = false, markY = 0.55 }) => {
  const glass = useMemo(() => latheGeo([
    [0.001, -1.35], [0.18, -1.34], [0.33, -1.26], [0.41, -1.08], [0.42, -0.8],
    [0.42, 1.24], [0.45, 1.33], [0.46, 1.4], [0.42, 1.42],
  ], 44), []);
  const liquid = useMemo(() => latheGeo([
    [0.001, -1.3], [0.2, -1.29], [0.34, -1.18], [0.375, -0.95], [0.375, waterY - 0.02],
    [0.36, waterY], [0.001, waterY],
  ], 40), [waterY]);
  const oilGeo = useMemo(() => latheGeo([
    [0.001, waterY + 0.005], [0.37, waterY + 0.005], [0.375, waterY + 0.055], [0.001, waterY + 0.065],
  ], 40), [waterY]);
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={liquid} renderOrder={2} material={liquidMat(waterC, 0.6)} />
      {oil && <mesh geometry={oilGeo} renderOrder={2} material={liquidMat('#f59e0b', 0.92)} />}
      <mesh geometry={glass} renderOrder={4} material={glassMat()} />
      <mesh geometry={annulusGeo(0.445, 0.42, 0.045, 44)} position={[0, markY, 0]}>
        <M c="#dc2626" r={0.5} e={0.15} />
      </mesh>
    </group>
  );
};

/** Ống nghiệm úp ngược thu khí: miệng dưới, túi khí trên, mực nước hạ */
export const GasCollectTube: React.FC<{ p?: V3; rot?: V3; s?: number; gasFrac?: number }> = ({
  p = [0, 0, 0], rot, s = 1, gasFrac = 0.35,
}) => {
  const glass = useMemo(() => latheGeo([
    [0.34, -0.78], [0.345, 0.5], [0.32, 0.68], [0.2, 0.78], [0.001, 0.8],
  ], 40), []);
  const surfY = lerp(0.62, -0.55, gasFrac);
  const liquid = useMemo(() => latheGeo([
    [0.001, -0.8], [0.3, -0.8], [0.3, surfY], [0.001, surfY + 0.015],
  ], 36), [surfY]);
  const gas = useMemo(() => latheGeo([
    [0.001, surfY + 0.02], [0.295, surfY + 0.02], [0.3, 0.48], [0.24, 0.66], [0.001, 0.74],
  ], 36), [surfY]);
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={liquid} renderOrder={2} material={liquidMat('#38bdf8', 0.5)} />
      <mesh geometry={gas} renderOrder={2} material={liquidMat('#e0f2fe', 0.85)} />
      <mesh geometry={glass} renderOrder={4} material={glassMat()} />
    </group>
  );
};

/** Cốc thuỷ tinh có miệng rót + vạch chia, dung dịch tuỳ mức */
export const GlassBeaker: React.FC<{
  p?: V3; rot?: V3; s?: number; liquidC?: string; liquidFrac?: number;
}> = ({ p = [0, 0, 0], rot, s = 1, liquidC = '#38bdf8', liquidFrac = 0.62 }) => {
  const glass = useMemo(() => latheGeo([
    [0.001, -0.68], [0.42, -0.68], [0.55, -0.6], [0.6, -0.42], [0.62, 0.55],
    [0.66, 0.66], [0.67, 0.72], [0.62, 0.73],
  ], 48), []);
  const topY = lerp(-0.55, 0.55, liquidFrac);
  const liquid = useMemo(() => latheGeo([
    [0.001, -0.63], [0.44, -0.63], [0.54, -0.52], [0.56, topY - 0.02], [0.54, topY], [0.001, topY],
  ], 44), [topY]);
  const ticks = useMemo(() => {
    const geos: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 5; i++) {
      const g = sheetGeo(i % 2 ? 0.12 : 0.2, 0.022, 0.012, 70 + i);
      g.applyMatrix4(new THREE.Matrix4().makeTranslation(0.34, -0.4 + i * 0.24, 0.52));
      geos.push(g);
    }
    return mergeGeos(geos.map(geo => ({ geo })));
  }, []);
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={liquid} renderOrder={2} material={liquidMat(liquidC, 0.58)} />
      <mesh geometry={glass} renderOrder={4} material={glassMat()} />
      <mesh geometry={ticks}><M c="#e2e8f0" r={0.5} /></mesh>
    </group>
  );
};

/** Bình tam giác (Erlenmeyer) chiết sắc tố */
export const GlassFlask: React.FC<{ p?: V3; rot?: V3; s?: number; liquidC?: string }> = ({
  p = [0, 0, 0], rot, s = 1, liquidC = '#15803d',
}) => {
  const glass = useMemo(() => latheGeo([
    [0.001, -0.82], [0.6, -0.82], [0.76, -0.72], [0.78, -0.58], [0.36, 0.42],
    [0.34, 0.95], [0.38, 1.02], [0.38, 1.1], [0.33, 1.1],
  ], 48), []);
  const liquid = useMemo(() => latheGeo([
    [0.001, -0.77], [0.58, -0.77], [0.71, -0.66], [0.62, -0.32], [0.001, -0.3],
  ], 44), []);
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={liquid} renderOrder={2} material={liquidMat(liquidC, 0.78)} />
      <mesh geometry={glass} renderOrder={4} material={glassMat()} />
    </group>
  );
};

/** Bình sắc kí: thân thuỷ tinh, dung môi đáy, nắp đậy kín */
export const GlassJar: React.FC<{ p?: V3; rot?: V3; s?: number; solventC?: string }> = ({
  p = [0, 0, 0], rot, s = 1, solventC = '#fde68a',
}) => {
  const glass = useMemo(() => latheGeo([
    [0.001, -1.65], [0.78, -1.65], [0.92, -1.52], [0.95, -1.3], [0.95, 1.45], [0.98, 1.55],
  ], 52), []);
  const solvent = useMemo(() => latheGeo([
    [0.001, -1.58], [0.8, -1.58], [0.88, -1.44], [0.88, -1.14], [0.001, -1.12],
  ], 44), []);
  const lid = useMemo(() => latheGeo([
    [0.001, 1.78], [0.55, 1.78], [0.92, 1.7], [1.02, 1.58], [1.02, 1.44], [0.96, 1.4],
  ], 52), []);
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={solvent} renderOrder={2} material={liquidMat(solventC, 0.65)} />
      <mesh geometry={glass} renderOrder={4} material={glassMat()} />
      <mesh geometry={lid}><M c="#0f766e" r={0.45} /></mesh>
    </group>
  );
};

/** Phễu thuỷ tinh úp trên rong */
export const FunnelGlass: React.FC<{ p?: V3; rot?: V3; s?: number }> = ({ p = [0, 0, 0], rot, s = 1 }) => {
  const geo = useMemo(() => latheGeo([
    [0.62, -0.42], [0.6, -0.34], [0.34, 0.08], [0.17, 0.3], [0.15, 0.72], [0.17, 0.78],
  ], 44), []);
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={geo} material={glassMat()} />
    </group>
  );
};

/** Bể thuỷ canh: thành trong, dung dịch dinh dưỡng, gờ miệng */
export const HydroTank: React.FC<{ p?: V3; rot?: V3; s?: number }> = ({ p = [0, 0, 0], rot, s = 1 }) => {
  const glass = useMemo(() => latheGeo([
    [0.001, -0.85], [0.8, -0.85], [0.96, -0.72], [1.02, -0.4], [1.05, 0.72], [1.1, 0.82], [1.1, 0.9], [1.02, 0.9],
  ], 52), []);
  const liquid = useMemo(() => latheGeo([
    [0.001, -0.78], [0.82, -0.78], [0.95, -0.6], [0.97, 0.42], [0.001, 0.45],
  ], 48), []);
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={liquid} renderOrder={2} material={liquidMat('#38bdf8', 0.5)} />
      <mesh geometry={glass} renderOrder={4} material={glassMat()} />
      {/* nắp bể có lỗ ở giữa cho thân cây xuyên qua */}
      <mesh geometry={discGeo(1.04, 0.03, 52)} position={[0, 0.86, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <M c="#0f766e" r={0.55} />
      </mesh>
      <mesh geometry={discGeo(0.17, 0.02, 28)} position={[0, 0.885, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <meshBasicMaterial color="#082f2e" />
      </mesh>
      <mesh geometry={annulusGeo(1.1, 1.0, 0.09, 52)} position={[0, 0.86, 0]}>
        <M c="#115e59" r={0.5} />
      </mesh>
    </group>
  );
};

/** Giấy/tấm mỏng có vân sợi, uốn nhẹ (giấy cobalt, sắc kí, giấy đen) */
export const PaperSheet: React.FC<{
  p?: V3; rot?: V3; s?: number; w?: number; h?: number; c: string; o?: number; curve?: number; seed?: number;
}> = ({ p = [0, 0, 0], rot, s = 1, w = 0.9, h = 0.7, c, o, curve = 0.06, seed = 5 }) => {
  const geo = useMemo(() => sheetGeo(w, h, 0.028, seed, curve), [w, h, seed, curve]);
  const tex = canvasTex('paper-fiber', 256, (ctx, S) => {
    const rnd = seeded(31415);
    ctx.fillStyle = '#f4f1e8'; ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 1600; i++) {
      ctx.strokeStyle = rnd() > 0.5 ? 'rgba(180,170,150,0.35)' : 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 1;
      const x = rnd() * S, y = rnd() * S, a = rnd() * Math.PI;
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); ctx.stroke();
    }
  });
  return (
    <mesh position={p} rotation={rot} scale={s} geometry={geo}
      material={sharedMat(`paper-${c}-${o ?? 1}`, () => phys({
        map: tex, color: c, roughness: 0.92, side: THREE.DoubleSide,
        transparent: o !== undefined, opacity: o ?? 1,
      }))} />
  );
};

/** Vệt sắc tố trên giấy sắc kí: dải màu viền loang */
export const PigmentBand: React.FC<{ p?: V3; rot?: V3; s?: number; w?: number; c: string }> = ({
  p = [0, 0, 0], rot, s = 1, w = 0.82, c,
}) => {
  const geo = useMemo(() => sheetGeo(w, 0.3, 0.02, 91, 0.03), [w]);
  return (
    <mesh position={p} rotation={rot} scale={s} geometry={geo}>
      <meshPhysicalMaterial color={c} roughness={0.75} transparent opacity={0.94}
        sheen={0.4} sheenColor={new THREE.Color(c)} />
    </mesh>
  );
};

/** Mặt cắt cành: vỏ, vỏ sơ cấp, vòng bó mạch nổi nhuộm màu dung dịch, ruột */
export const StemCutDisc: React.FC<{ p?: V3; rot?: V3; s?: number; dyeC?: string }> = ({
  p = [0, 0, 0], rot, s = 1, dyeC = '#e11d48',
}) => {
  const bumps = useMemo(() => {
    const mats: THREE.Matrix4[] = [];
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2;
      mats.push(composeMtx([Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0.09],
        new THREE.Vector3(0, 0, 1), [0.07, 0.07, 0.045], a));
    }
    mats.push(composeMtx([0, 0, 0.09], new THREE.Vector3(0, 0, 1), [0.06, 0.06, 0.04], 0));
    return mats;
  }, []);
  const body = useMemo(() => latheGeo([[0.001, -0.09], [0.36, -0.09], [0.42, -0.03], [0.42, 0.05], [0.38, 0.09]], 44), []);
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={body} rotation={[Math.PI / 2, 0, 0]}>
        <M c="#7a5a38" r={0.85} />
      </mesh>
      <mesh geometry={discGeo(0.4, 0.06, 44)} position={[0, 0, 0.085]}
        material={sharedMat('stem-disc-face', () => phys({ map: stemCapTexture(), roughness: 0.85 }))} />
      <Instances geo={sharedBlob(0.05, 3, 2)}
        mat={sharedMat(`stem-dye-${dyeC}`, () => phys({ color: dyeC, roughness: 0.5, emissive: dyeC, emissiveIntensity: 0.18 }))}
        mats={bumps} />
    </group>
  );
};

/** Trường kính hiển vi tròn: nền gradient sáng tâm–tối mép, vành kim loại,
 *  vòng vignette tối phía trước che mép mảng tế bào (không đĩa phẳng) */
export const MicroscopeField: React.FC<{ p?: V3; rot?: V3; s?: number; r?: number; c?: string }> = ({
  p = [0, 0, 0], rot, s = 1, r = 1.1, c = '#eef7e6',
}) => {
  const fieldTex = canvasTex(`micro-field-tex-${c}`, 256, (ctx, S) => {
    const g = ctx.createRadialGradient(S / 2, S / 2, S * 0.05, S / 2, S / 2, S / 2);
    g.addColorStop(0, '#fbfff4');
    g.addColorStop(0.55, c);
    g.addColorStop(0.82, '#b9cfa4');
    g.addColorStop(0.95, '#44543c');
    g.addColorStop(1, '#101a10');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
  });
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={discGeo(r, 0.05, 64)}
        material={sharedMat(`micro-field-${c}`, () => phys({ map: fieldTex, roughness: 0.9 }))} />
      {/* vòng tối chuyển tiếp + vignette cứng ở mép, nằm trước mảng tế bào */}
      <mesh geometry={annulusGeo(r - 0.1, r - 0.34, 0.05, 64)} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.16]} renderOrder={5}>
        <meshBasicMaterial color="#16281a" transparent opacity={0.38} depthWrite={false} />
      </mesh>
      <mesh geometry={annulusGeo(r + 0.04, r - 0.14, 0.07, 64)} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.2]} renderOrder={6}>
        <meshBasicMaterial color="#0a140c" />
      </mesh>
      {/* vành kim loại của trường kính */}
      <mesh geometry={annulusGeo(r + 0.13, r - 0.01, 0.34, 64)} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.06]}>
        <M c="#134e4a" r={0.35} />
      </mesh>
      <mesh geometry={annulusGeo(r + 0.16, r + 0.1, 0.16, 64)} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.04]}>
        <M c="#0f766e" r={0.3} />
      </mesh>
    </group>
  );
};

/** Cây con: thân loft cong, rễ chùm loft phân nhánh, lá thật (tuỳ chọn ngắt lá) */
export const SeedlingReal: React.FC<{
  p?: V3; rot?: V3; s?: number; leaves?: boolean; rootLen?: number; seed?: number;
  /** 1 = rễ xoè tự do; nhỏ hơn = nén chùm rễ trong ống nghiệm hẹp */
  rootSpread?: number;
  /** Bình chứa: rễ không vượt bán kính r và đáy y (toạ độ của cây), chạm đáy thì cuộn lại */
  box?: { r: number; y: number };
}> = ({ p = [0, 0, 0], rot, s = 1, leaves = true, rootLen = 0.85, seed = 17, rootSpread = 1, box }) => {
  const { stem, roots, hairMats } = useMemo(() => {
    const rnd = seeded(seed * 613 + 3);
    const stem = loftGeometry([[0, -rootLen * 0.55, 0], [0.04, 0.15, 0], [0.01, 0.72, 0], [0, 1.05, 0]],
      u => lerp(0.055, 0.03, u), { radial: 12, segs: 36 });
    const rootGeos: { geo: THREE.BufferGeometry; color: (u: number) => THREE.Color }[] = [];
    const rootPts: V3[][] = [];
    const rootBase = new THREE.Color('#9a6b35');
    const rootTip = new THREE.Color('#f6e7c1');
    const grow = (start: V3, dir: THREE.Vector3, len: number, r0: number, dep: number) => {
      const pts: V3[] = [start];
      const cur = new THREE.Vector3(...start);
      const d = dir.clone().normalize();
      for (let i = 1; i <= 5; i++) {
        d.x += (rnd() - 0.5) * 0.4; d.y -= 0.14; d.z += (rnd() - 0.5) * 0.25; d.normalize();
        cur.addScaledVector(d, len / 5);
        if (box) {
          const lo = box.y + 0.05 + 0.16 * rnd();
          if (cur.y < lo) { cur.y = lo; d.y = 0.25 * rnd(); d.x += (rnd() - 0.5) * 1.6; d.z += (rnd() - 0.5) * 1.6; }
          // đáy ống tròn: càng gần đáy bán kính càng hẹp
          const R = box.r * Math.min(1, 0.55 + (cur.y - box.y) / (box.r * 1.6)), q = Math.hypot(cur.x, cur.z);
          if (q > R) { cur.x *= R / q; cur.z *= R / q; d.x *= -0.4; d.z *= -0.4; }
        }
        pts.push(cur.toArray() as V3);
      }
      rootPts.push(pts);
      rootGeos.push({
        geo: loftGeometry(pts, u => lerp(r0, r0 * 0.28, u), { radial: 8, segs: 24 }),
        color: (u: number) => rootBase.clone().lerp(rootTip, clamp01(u * 0.9 + dep * 0.15)),
      });
      if (dep >= 2) return;
      for (let k = 0; k < 2; k++) {
        const base = pts[2 + Math.floor(rnd() * 3)];
        grow(base, new THREE.Vector3((rnd() - 0.5) * 1.6 * rootSpread, -0.8, (rnd() - 0.5) * 0.7 * rootSpread),
          len * 0.55, r0 * 0.55, dep + 1);
      }
    };
    for (let i = 0; i < 7; i++) {
      const f = i / 6 - 0.5;
      grow([f * 0.06, -rootLen * 0.5, 0],
        new THREE.Vector3(f * 1.5 * rootSpread, -1, (rnd() - 0.5) * 0.5 * rootSpread),
        rootLen * (0.85 + rnd() * 0.3), 0.036, 0);
    }
    // lông hút mịn bám dọc rễ con: chùm rễ đọc rõ trong dung dịch/sương
    const hairMats: THREE.Matrix4[] = [];
    for (let i = 0; i < 300 && rootPts.length; i++) {
      const pts = rootPts[Math.floor(rnd() * rootPts.length)];
      const base = pts[1 + Math.floor(rnd() * (pts.length - 1))];
      const dir = new THREE.Vector3((rnd() - 0.5) * 1.6, -0.25 - rnd() * 0.5, 0.5 + rnd() * 0.7);
      const hl = 0.07 + rnd() * 0.1;
      if (box) { const e = dir.clone().normalize().multiplyScalar(hl).add(new THREE.Vector3(...base)); if (Math.hypot(e.x, e.z) > box.r || e.y < box.y) continue; }
      hairMats.push(composeMtx(base, dir, [1, hl, 1]));
    }
    return { stem, roots: mergeGeos(rootGeos), hairMats };
  }, [rootLen, seed, rootSpread, box?.r, box?.y]);
  const hairGeo = useMemo(
    () => loftGeometry([[0, 0, 0], [0.01, 0.5, 0], [0.025, 1, 0]], u => lerp(0.0045, 0.0014, u), { radial: 5, segs: 6 }),
    [],
  );
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={roots}
        material={sharedMat('seedling-root', () => phys({
          vertexColors: true, roughness: 0.72,
          sheen: 0.5, sheenColor: new THREE.Color('#f6e7c1'),
        }))} />
      <Instances
        geo={hairGeo}
        mat={sharedMat('seedling-root-hair', () => phys({
          color: '#fdf3d0', roughness: 0.55, transparent: true, opacity: 0.9,
        }))}
        mats={hairMats} />
      <mesh geometry={stem}><M c="#4c9a45" r={0.6} /></mesh>
      {leaves && (
        <>
          <LeafReal p={[0.02, 0.78, 0]} rot={[0.1, 0.4, 2.72]} s={0.52} len={1.7} wid={0.85} variant={0} droop={0.3} petiole={0.3} />
          <LeafReal p={[0.02, 0.92, 0]} rot={[-0.08, -0.5, 0.42]} s={0.56} len={1.7} wid={0.85} variant={1} droop={0.34} petiole={0.3} />
          <LeafReal p={[0, 1.05, 0]} rot={[0, 2.6, 0.95]} s={0.4} len={1.5} wid={0.75} variant={2} droop={0.18} petiole={0.24} />
        </>
      )}
    </group>
  );
};

/** Cành rong đuôi chó: thân cong + lá nhỏ mọc vòng quanh đốt */
export const PondweedShoot: React.FC<{ p?: V3; rot?: V3; s?: number }> = ({ p = [0, 0, 0], rot, s = 1 }) => {
  const stem = useMemo(() => loftGeometry(
    [[0, -0.9, 0], [0.13, -0.25, 0.04], [-0.04, 0.4, 0], [0.05, 0.85, 0]],
    u => lerp(0.05, 0.028, u), { radial: 10, segs: 36 },
  ), []);
  const whorls = [-0.62, -0.28, 0.06, 0.38, 0.66];
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={stem}><M c="#2e7d32" r={0.6} /></mesh>
      {whorls.map((y, wi) => (
        <group key={wi} position={[Math.sin(wi * 1.7) * 0.07, y, 0]}>
          {[0, 1, 2, 3].map(k => (
            <group key={k} rotation={[0, (k / 4) * Math.PI * 2 + wi * 0.7, 0]}>
              <LeafReal rot={[0, 0, 0.72]} s={0.34} len={1.5} wid={0.42} variant={wi % 3} droop={0.42} petiole={0.06} />
            </group>
          ))}
        </group>
      ))}
    </group>
  );
};

/** Cánh hoa: tấm cong cúp, gân toả từ gốc, viền lượn */
function petalGeo(len: number, wid: number, seed: number): THREE.BufferGeometry {
  const NU = 20, NV = 12;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= NU; i++) {
    const u = i / NU;
    const halfW = (wid / 2) * Math.sin(Math.PI * Math.pow(u, 0.75)) ** 0.8
      * (1 + 0.05 * Math.sin(u * 22 + seed));
    for (let j = 0; j <= NV; j++) {
      const v = (j / NV) * 2 - 1;
      const x = u * len;
      const y = v * halfW;
      const z = 0.16 * len * Math.sin(u * Math.PI * 0.72) + 0.1 * wid * v * v
        + 0.02 * Math.sin(u * 18 + v * 3 + seed) * Math.abs(v);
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
}
const petalTexture = () => canvasTex('petal-vein', 256, (ctx, S) => {
  const rnd = seeded(2468);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 26; i++) { // gân toả từ gốc cánh
    const y1 = S / 2 + (i / 25 - 0.5) * S * 0.96;
    ctx.strokeStyle = `rgba(150,130,140,${0.16 + rnd() * 0.2})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, S / 2);
    ctx.quadraticCurveTo(S * 0.5, S / 2 + (y1 - S / 2) * 0.55, S, y1);
    ctx.stroke();
  }
  const g = ctx.createLinearGradient(0, 0, S, 0);
  g.addColorStop(0, 'rgba(120,90,60,0.28)'); g.addColorStop(0.35, 'rgba(120,90,60,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
});

/**
 * FlowerReal – cành hoa: thân, lá thật, cánh cúp có gân đổi màu theo
 * dung dịch nhuộm, nhuỵ giữa nhiều hoa nhỏ. Hoa hướng +z.
 */
export const FlowerReal: React.FC<{
  p?: V3; rot?: V3; s?: number; petalC?: string; stemC?: string;
}> = ({ p = [0, 0, 0], rot, s = 1, petalC = '#ffffff', stemC = '#3f8f3a' }) => {
  const { stem, petals, florets } = useMemo(() => {
    const rnd = seeded(1357);
    const stem = loftGeometry([[0, -1.2, 0], [0.06, -0.3, 0], [0, 0.55, 0], [0, 0.95, 0.02]],
      u => lerp(0.055, 0.035, u), { radial: 11, segs: 36 });
    const petalGeos: THREE.BufferGeometry[] = [];
    for (let ringI = 0; ringI < 2; ringI++) {
      const n = ringI === 0 ? 8 : 6;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2 + ringI * 0.4;
        const g = petalGeo(ringI === 0 ? 0.62 : 0.46, ringI === 0 ? 0.4 : 0.32, k * 3 + ringI);
        const m = new THREE.Matrix4()
          .makeTranslation(0, 1.18, ringI === 0 ? 0.02 : 0.12)
          .multiply(new THREE.Matrix4().makeRotationZ(a))
          .multiply(new THREE.Matrix4().makeRotationY(ringI === 0 ? -0.34 : -0.62));
        g.applyMatrix4(m);
        petalGeos.push(g);
      }
    }
    const florets: THREE.Matrix4[] = [];
    for (let i = 0; i < 42; i++) {
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 0.15;
      florets.push(composeMtx(
        [Math.cos(a) * rr, 1.18 + Math.sin(a) * rr, 0.2 + (0.15 - rr) * 0.35],
        new THREE.Vector3(0, 0, 1), [0.032, 0.032, 0.04], rnd() * 3,
      ));
    }
    return { stem, petals: mergeGeos(petalGeos.map(geo => ({ geo }))), florets };
  }, []);
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={stem}><M c={stemC} r={0.6} /></mesh>
      <LeafReal p={[0.03, -0.05, 0]} rot={[0.1, 0.3, 2.8]} s={0.5} len={1.6} wid={0.8} variant={0} droop={0.32} petiole={0.26} />
      <LeafReal p={[0.03, 0.32, 0]} rot={[-0.08, -0.4, 0.45]} s={0.46} len={1.6} wid={0.8} variant={1} droop={0.36} petiole={0.24} />
      {/* đài hoa xanh ôm gốc cánh */}
      <mesh geometry={latheGeo([[0.02, 0.82], [0.13, 0.92], [0.17, 1.06], [0.13, 1.16]], 28)}>
        <M c="#43a047" r={0.6} />
      </mesh>
      <mesh geometry={petals}
        material={sharedMat(`petal-${petalC}`, () => phys({
          map: petalTexture(), color: petalC, roughness: 0.55, side: THREE.DoubleSide,
          sheen: 0.6, sheenColor: new THREE.Color(petalC), clearcoat: 0.2,
        }))} />
      <Instances geo={sharedBlob(0.06, 3, 2)}
        mat={sharedMat('floret', () => phys({ color: '#f2a81d', roughness: 0.6, emissive: '#92400e', emissiveIntensity: 0.2 }))}
        mats={florets} />
    </group>
  );
};

/** Chậu cây đất nung: thành lathe, gờ miệng, mặt đất texture */
export const PotReal: React.FC<{ p?: V3; rot?: V3; s?: number }> = ({ p = [0, 0, 0], rot, s = 1 }) => {
  const pot = useMemo(() => latheGeo([
    [0.001, -0.55], [0.42, -0.55], [0.5, -0.46], [0.62, 0.28], [0.7, 0.34],
    [0.72, 0.48], [0.64, 0.52], [0.58, 0.42],
  ], 48), []);
  const tx = soilTextures();
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={pot}><M c="#b45f3c" r={0.85} /></mesh>
      <mesh geometry={discGeo(0.58, 0.08, 40)} position={[0, 0.44, 0]} rotation={[-Math.PI / 2, 0, 0]}
        material={sharedMat('pot-soil', () => phys({ map: tx.top, bumpMap: tx.bump, bumpScale: 1.1, roughness: 0.98 }))} />
    </group>
  );
};

/** Ngọn lửa que đóm: giọt loft gradient cam→vàng phát sáng + lõi sáng */
export const FlameReal: React.FC<{ p?: V3; rot?: V3; s?: number }> = ({ p = [0, 0, 0], rot, s = 1 }) => {
  const outer = useMemo(() => mergeGeos([{
    geo: loftGeometry([[0, 0, 0], [0.03, 0.22, 0], [0.09, 0.46, 0], [0.17, 0.68, 0]],
      u => 0.02 + 0.13 * Math.sin(Math.min(1, u * 1.15) * Math.PI) ** 0.8, { radial: 18, segs: 36 }),
    color: (u: number) => new THREE.Color('#f97316').lerp(new THREE.Color('#fde047'), u),
  }]), []);
  const inner = useMemo(() => loftGeometry([[0, 0.02, 0], [0.02, 0.18, 0], [0.06, 0.36, 0]],
    u => 0.015 + 0.07 * Math.sin(Math.min(1, u * 1.2) * Math.PI) ** 0.8, { radial: 14, segs: 28 }), []);
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={outer}>
        <meshPhysicalMaterial vertexColors transparent opacity={0.88} roughness={0.4}
          emissive="#f59e0b" emissiveIntensity={0.85} />
      </mesh>
      <mesh geometry={inner}>
        <meshBasicMaterial color="#fef9c3" transparent opacity={0.95} />
      </mesh>
    </group>
  );
};

/** Sương phun khí canh: hàng trăm giọt nhỏ instancing lơ lửng quanh rễ */
export const MistCloud: React.FC<{ p?: V3; rot?: V3; s?: number; seed?: number }> = ({
  p = [0, 0, 0], rot, s = 1, seed = 23,
}) => {
  const mats = useMemo(() => {
    const rnd = seeded(seed * 977 + 5);
    return Array.from({ length: 520 }, () => {
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd());
      const gs = 0.009 + rnd() * 0.024;
      return composeMtx(
        [Math.cos(a) * rr * 0.82, (rnd() - 0.5) * 1.7, Math.sin(a) * rr * 0.4 + 0.16],
        new THREE.Vector3(0, 1, 0), [gs, gs * 1.4, gs], rnd() * 3,
      );
    });
  }, [seed]);
  return (
    <group position={p} rotation={rot} scale={s}>
      <Instances geo={sharedBlob(0.03, 3, 1)}
        mat={sharedMat('mist-drop', () => phys({
          color: '#cffafe', transparent: true, opacity: 0.5, roughness: 0.08, clearcoat: 1,
          emissive: '#67e8f9', emissiveIntensity: 0.22, depthWrite: false,
        }))}
        mats={mats} />
    </group>
  );
};

/** Chuông úp tối cho đối chứng trong tối */
export const DarkCover: React.FC<{ p?: V3; rot?: V3; s?: number }> = ({ p = [0, 0, 0], rot, s = 1 }) => {
  const geo = useMemo(() => latheGeo([
    [1.18, -1.5], [1.2, -0.4], [1.16, 0.7], [0.98, 1.35], [0.6, 1.72], [0.001, 1.84],
  ], 48), []);
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={geo}
        material={sharedMat('dark-cover', () => phys({
          color: '#1e293b', transparent: true, opacity: 0.34, roughness: 0.35,
          side: THREE.DoubleSide, depthWrite: false,
        }))} />
    </group>
  );
};

/** Lam kính + giọt nước + lamen cho mẫu biểu bì */
export const SlideGlass: React.FC<{ p?: V3; rot?: V3; s?: number }> = ({ p = [0, 0, 0], rot, s = 1 }) => (
  <group position={p} rotation={rot} scale={s}>
    <mesh geometry={sheetGeo(2.3, 0.78, 0.045, 71, 0)} material={glassMat()} />
    <mesh geometry={sheetGeo(0.72, 0.72, 0.025, 72, 0)} position={[0.25, 0, 0.07]} material={glassMat()} />
    <mesh geometry={sharedBlob(0.03, 3, 2)} position={[0.25, 0, 0.045]} scale={[0.3, 0.3, 0.05]}>
      <meshPhysicalMaterial color="#bae6fd" transparent opacity={0.65} roughness={0.08} clearcoat={1} />
    </mesh>
  </group>
);

/** Vệt nhuộm hình nửa lá (iodine xanh tím trên lá đã tẩy diệp lục) */
export const LeafStain: React.FC<{ p?: V3; rot?: V3; s?: number; c?: string }> = ({
  p = [0, 0, 0], rot, s = 1, c = '#3730a3',
}) => {
  const geo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.15, -0.62);
    shape.bezierCurveTo(0.55, -0.66, 1.02, -0.3, 1.12, 0.08);
    shape.bezierCurveTo(1.0, 0.52, 0.5, 0.78, -0.05, 0.72);
    shape.bezierCurveTo(-0.28, 0.4, -0.3, -0.25, -0.15, -0.62);
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: 0.03, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.035, bevelSegments: 2, curveSegments: 24,
    });
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      pos.setZ(i, pos.getZ(i) + 0.1 * Math.sin(x * 1.6) + 0.06 * y * y);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh position={p} rotation={rot} scale={s} geometry={geo}>
      <meshPhysicalMaterial color={c} roughness={0.6} transparent opacity={0.94}
        sheen={0.35} sheenColor={new THREE.Color(c)} />
    </mesh>
  );
};

/* ------------------------------------------------------------------ */
/* HalfCoveredLeaf – lá thí nghiệm tinh bột: đúng một nửa (một phía   */
/* gân chính) bị giấy đen che hai mặt / không đổi màu iodine; nửa còn  */
/* lại sáng xanh / xanh tím iodine. mode 'covered' | 'stained'.       */
/* Trục local như LeafReal: +x cuống->ngọn, +y nửa được sáng.         */
/* ------------------------------------------------------------------ */
function halfLeafTexture(mode: 'covered' | 'stained') {
  return canvasTex(`half-leaf-${mode}`, 512, (ctx, S) => {
    const rnd = seeded(mode === 'covered' ? 611 : 612);
    // canvas nửa trên (y<S/2) = phía +y của phiến (uv v>0.5, flipY)
    if (mode === 'covered') {
      const g = ctx.createLinearGradient(0, 0, S, 0);
      g.addColorStop(0, '#388e3c'); g.addColorStop(0.55, '#2e7d32'); g.addColorStop(1, '#27682c');
      ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
      for (let i = 0; i < 700; i++) {
        const x = rnd() * S, y = rnd() * S, r = 6 + rnd() * 38;
        const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
        rg.addColorStop(0, rnd() > 0.5 ? 'rgba(190,230,140,0.12)' : 'rgba(10,50,16,0.13)');
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
      drawVeins(ctx, S, '#a9d67e', 1, 0.85);
    } else {
      // nửa được sáng: xanh tím iodine đậm; nửa bị che: vàng nhạt đã tẩy diệp lục
      const gTop = ctx.createLinearGradient(0, 0, S, S / 2);
      gTop.addColorStop(0, '#4338ca'); gTop.addColorStop(0.55, '#312e81'); gTop.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = gTop; ctx.fillRect(0, 0, S, S / 2);
      const gBot = ctx.createLinearGradient(0, S / 2, S, S);
      gBot.addColorStop(0, '#f2e9c8'); gBot.addColorStop(1, '#e3d5a8');
      ctx.fillStyle = gBot; ctx.fillRect(0, S / 2, S, S / 2);
      for (let i = 0; i < 900; i++) {
        const x = rnd() * S, top = rnd() > 0.5;
        const y = top ? rnd() * S / 2 : S / 2 + rnd() * S / 2;
        ctx.fillStyle = top
          ? (rnd() > 0.5 ? 'rgba(129,140,248,0.20)' : 'rgba(15,10,60,0.25)')
          : (rnd() > 0.5 ? 'rgba(255,252,235,0.35)' : 'rgba(180,155,95,0.22)');
        ctx.beginPath(); ctx.arc(x, y, 1.5 + rnd() * 5, 0, Math.PI * 2); ctx.fill();
      }
      drawVeins(ctx, S, 'rgba(199,210,254,0.75)', 1, 0.8);
      // ranh giới thẳng đúng gân chính: sáng/tối tương phản rõ
      ctx.fillStyle = '#171233';
      ctx.fillRect(0, S / 2 - 2, S, 4);
    }
  });
}
export const HalfCoveredLeaf: React.FC<{
  p?: V3; rot?: V3; s?: number; mode: 'covered' | 'stained';
}> = ({ p = [0, 0, 0], rot, s = 1, mode }) => {
  const len = 2.0, wid = 1.3, petiole = 0.42, droop = 0.2;
  const { blade, midrib, stalk, paper } = useMemo(() => {
    const NU = 44, NV = 22;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    const center: V3[] = [];
    const centerAt = (u: number): V3 => [
      petiole + u * len,
      Math.sin(u * Math.PI) * 0.03 * len,
      (Math.sin(u * Math.PI * 0.85) * 0.16 - droop * u * u) * len,
    ];
    const halfWAt = (u: number) =>
      (wid / 2) * Math.sin(Math.PI * Math.pow(u, 0.82)) ** 0.72 * (1 + 0.028 * Math.sin(u * 46));
    for (let i = 0; i <= NU; i++) {
      const u = i / NU;
      const c = centerAt(u);
      if (i % 4 === 0 || i === NU) center.push([c[0], c[1], c[2] - 0.012]);
      const halfW = halfWAt(u);
      for (let j = 0; j <= NV; j++) {
        const v = (j / NV) * 2 - 1;
        const av = Math.abs(v);
        const z = c[2] + 0.14 * len * 0.32 * av ** 1.6 - 0.05 * len * av ** 3
          + 0.02 * len * Math.sin(u * 34 + v * 2.2) * av ** 3;
        pos.push(c[0] - av * av * 0.06 * len * u, c[1] + v * halfW, z);
        uv.push(u, (v + 1) / 2);
      }
    }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
      const a = i * (NV + 1) + j, b = a + NV + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const blade = new THREE.BufferGeometry();
    blade.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    blade.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    blade.setIndex(idx);
    blade.computeVertexNormals();
    const midrib = loftGeometry(center, u => 0.022 * (1 - u) + 0.004, { radial: 8, segs: 36 });
    const stalk = loftGeometry(
      [[-0.06, 0, -0.05], [petiole * 0.45, 0, -0.02], [petiole + 0.05, 0, centerAt(0)[2] - 0.01]],
      u => 0.032 * (1 - u * 0.45), { radial: 9, segs: 20 },
    );
    // giấy đen: đúng nửa phiến phía -y, mép thẳng dọc gân chính, ôm cong theo lá
    const shape = new THREE.Shape();
    const NP = 30;
    for (let i = 0; i <= NP; i++) {
      const u = 0.02 + (i / NP) * 0.96;
      const c = centerAt(u);
      const x = c[0], y = c[1] - halfWAt(u) * 1.02;
      i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y);
    }
    for (let i = NP; i >= 0; i--) {
      const u = 0.02 + (i / NP) * 0.96;
      const c = centerAt(u);
      shape.lineTo(c[0], c[1] + 0.012);
    }
    shape.closePath();
    const paper = new THREE.ExtrudeGeometry(shape, {
      depth: 0.022, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.01,
      bevelSegments: 1, curveSegments: 4,
    });
    const pp = paper.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pp.count; i++) {
      const x = pp.getX(i), y = pp.getY(i);
      const u = clamp01((x - petiole) / len);
      const c = centerAt(u);
      const av = clamp01(Math.abs(y - c[1]) / Math.max(0.05, halfWAt(u)));
      pp.setZ(i, pp.getZ(i) + c[2] + 0.045 * len * av ** 1.6);
    }
    paper.computeVertexNormals();
    return { blade, midrib, stalk, paper };
  }, []);
  const bladeMat = sharedMat(`half-leaf-mat-${mode}`, () => phys({
    map: halfLeafTexture(mode), roughness: mode === 'stained' ? 0.62 : 0.52,
    clearcoat: 0.3, clearcoatRoughness: 0.5, side: THREE.DoubleSide,
    sheen: 0.4, sheenColor: new THREE.Color(mode === 'stained' ? '#818cf8' : '#9ccc65'),
  }));
  const paperMat = sharedMat('black-paper', () => phys({
    color: '#141a24', roughness: 0.95, side: THREE.DoubleSide,
  }));
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={blade} material={bladeMat} />
      <mesh geometry={midrib}><M c={mode === 'stained' ? '#8a7a4a' : '#7cb342'} r={0.6} /></mesh>
      <mesh geometry={stalk}><M c={mode === 'stained' ? '#a08c58' : '#558b2f'} r={0.62} /></mesh>
      {mode === 'covered' && (
        <>
          {/* giấy đen kẹp hai mặt đúng nửa lá bị che */}
          <mesh geometry={paper} position={[0, 0, 0.045]} material={paperMat} />
          <mesh geometry={paper} position={[0, 0, -0.075]} material={paperMat} />
          {/* kẹp giữ giấy ở mép gân chính */}
          {[0.75, 1.45, 2.05].map((x, i) => (
            <mesh key={i} position={[x, 0.02, 0.16 - i * 0.07]} geometry={sharedBlob(0.03, 3, 2)}
              scale={[0.07, 0.045, 0.1]}>
              <M c="#94a3b8" r={0.35} />
            </mesh>
          ))}
        </>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* CactusReal – xương rồng mọng nước: thân có múi dọc, areole + gai   */
/* chùm thật, hai tay có múi. Gốc ở đáy thân, cao ~2.3.               */
/* ------------------------------------------------------------------ */
function cactusProfile(u: number) {
  const bulge = 0.84 + 0.16 * Math.sin(Math.PI * Math.min(1, u * 1.12)) ** 0.7;
  const dome = u > 0.8 ? Math.sqrt(Math.max(0.02, 1 - ((u - 0.8) / 0.2) ** 2 * 0.92)) : 1;
  return bulge * dome;
}
function ribbedCactusGeo(r: number, h: number, ribs: number): THREE.BufferGeometry {
  const NY = 30, NS = ribs * 8;
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  const crest = new THREE.Color('#45a854');
  const groove = new THREE.Color('#1d6631');
  const top = new THREE.Color('#6fbf5e');
  for (let i = 0; i <= NY; i++) {
    const u = i / NY;
    const y = (u - 0.5) * h;
    const baseR = r * cactusProfile(u);
    for (let j = 0; j <= NS; j++) {
      const th = (j / NS) * Math.PI * 2;
      const ribF = Math.cos(th * ribs);
      const rr = baseR * (1 + 0.09 * ribF + 0.018 * Math.cos(th * ribs * 2 + 1));
      pos.push(Math.cos(th) * rr, y, Math.sin(th) * rr);
      const c = groove.clone().lerp(crest, 0.5 + ribF * 0.5).lerp(top, Math.max(0, u - 0.75) * 1.2);
      col.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < NY; i++) for (let j = 0; j < NS; j++) {
    const a = i * (NS + 1) + j, b = a + NS + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
export const CactusReal: React.FC<{ p?: V3; rot?: V3; s?: number }> = ({ p = [0, 0, 0], rot, s = 1 }) => {
  const { body, armL, armR, areoles, spines, elbowR, elbowL, spineGeo } = useMemo(() => {
    const rnd = seeded(2027);
    const body = ribbedCactusGeo(0.36, 2.3, 10);
    const armR = ribbedCactusGeo(0.2, 1.05, 8);
    const armL = ribbedCactusGeo(0.18, 0.9, 8);
    const areoles: THREE.Matrix4[] = [];
    const spines: THREE.Matrix4[] = [];
    // areole + chùm gai dọc đỉnh múi, biến đổi theo từng thân/tay
    const collect = (r: number, h: number, ribs: number, mtx: THREE.Matrix4) => {
      for (let k = 0; k < ribs; k++) {
        const th = (k / ribs) * Math.PI * 2;
        for (let i = 0; i < 7; i++) {
          const u = 0.14 + i * 0.115;
          const rr = r * cactusProfile(u) * 1.09;
          const local = new THREE.Vector3(Math.cos(th) * rr, (u - 0.5) * h, Math.sin(th) * rr);
          const world = local.clone().applyMatrix4(mtx);
          const out = new THREE.Vector3(Math.cos(th), 0.12, Math.sin(th))
            .transformDirection(mtx);
          areoles.push(composeMtx(world.toArray() as V3, out, [0.038, 0.03, 0.038]));
          for (let q = 0; q < 3; q++) {
            const dir = out.clone();
            dir.x += (rnd() - 0.5) * 0.55;
            dir.y += (rnd() - 0.2) * 0.55;
            dir.z += (rnd() - 0.5) * 0.55;
            spines.push(composeMtx(world.toArray() as V3, dir, [1, 0.15 + rnd() * 0.1, 1]));
          }
        }
      }
    };
    const mBody = new THREE.Matrix4().makeTranslation(0, 1.15, 0);
    const mArmR = new THREE.Matrix4().compose(
      new THREE.Vector3(0.55, 1.05, 0),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -0.28)),
      new THREE.Vector3(1, 1, 1),
    );
    const mArmL = new THREE.Matrix4().compose(
      new THREE.Vector3(-0.52, 0.82, 0),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0.32)),
      new THREE.Vector3(1, 1, 1),
    );
    collect(0.36, 2.3, 10, mBody);
    collect(0.2, 1.05, 8, mArmR);
    collect(0.18, 0.9, 8, mArmL);
    const elbowR = loftGeometry([[0.3, 0.72, 0], [0.52, 0.78, 0], [0.6, 0.95, 0]],
      u => 0.17 - u * 0.02, { radial: 14, segs: 20 });
    const elbowL = loftGeometry([[-0.3, 0.55, 0], [-0.5, 0.6, 0], [-0.57, 0.75, 0]],
      u => 0.15 - u * 0.02, { radial: 14, segs: 20 });
    const spineGeo = loftGeometry([[0, 0, 0], [0.008, 0.55, 0], [0.02, 1, 0]],
      u => lerp(0.013, 0.0018, u), { radial: 6, segs: 8 });
    return { body, armL, armR, areoles, spines, elbowR, elbowL, spineGeo };
  }, []);
  const skinMat = sharedMat('cactus-skin', () => phys({
    vertexColors: true, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.45,
    sheen: 0.4, sheenColor: new THREE.Color('#a5d6a7'),
  }));
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={body} position={[0, 1.15, 0]} material={skinMat} />
      {/* khuỷu tay nối thân chính -> tay có múi vươn lên */}
      <mesh geometry={elbowR} material={skinMat} />
      <mesh geometry={elbowL} material={skinMat} />
      <mesh geometry={armR} position={[0.55, 1.05, 0]} rotation={[0, 0, -0.28]} material={skinMat} />
      <mesh geometry={armL} position={[-0.52, 0.82, 0]} rotation={[0, 0, 0.32]} material={skinMat} />
      <Instances geo={sharedBlob(0.06, 3, 2)}
        mat={sharedMat('cactus-areole', () => phys({ color: '#fef3c7', roughness: 0.9 }))}
        mats={areoles} />
      <Instances
        geo={spineGeo}
        mat={sharedMat('cactus-spine', () => phys({
          color: '#fde68a', roughness: 0.45, emissive: '#92400e', emissiveIntensity: 0.12,
        }))}
        mats={spines} />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* AeroChamber – buồng khí canh kín: thành kính, nắp có lỗ trồng,     */
/* vòng ống + vòi phun sương vào trong, sàn thoát, bể chứa tách rời  */
/* phía dưới (rễ treo trong buồng, không chạm nước bể).               */
/* Local: miệng buồng y~0.9, sàn y~-0.95, bể chứa y -1.6..-1.2.       */
/* ------------------------------------------------------------------ */
export const AeroChamber: React.FC<{ p?: V3; rot?: V3; s?: number }> = ({ p = [0, 0, 0], rot, s = 1 }) => {
  const glass = useMemo(() => latheGeo([
    [0.001, -0.95], [0.78, -0.95], [0.97, -0.86], [1.02, -0.55], [1.02, 0.62],
    [0.98, 0.82], [0.9, 0.9],
  ], 52), []);
  const reservoir = useMemo(() => latheGeo([
    [0.001, -1.62], [0.72, -1.62], [0.88, -1.52], [0.9, -1.28], [0.86, -1.2],
  ], 48), []);
  const resLiquid = useMemo(() => latheGeo([
    [0.001, -1.58], [0.7, -1.58], [0.84, -1.5], [0.85, -1.36], [0.001, -1.34],
  ], 44), []);
  const sprayGeo = useMemo(() => loftGeometry(
    [[0, 0, 0], [0, 0.45, 0], [0, 0.9, 0]],
    u => 0.03 + u * 0.38, { radial: 20, segs: 12 },
  ), []);
  const nozzleGeo = useMemo(() => latheGeo([[0.055, -0.1], [0.07, 0], [0.035, 0.09], [0.02, 0.13]], 18), []);
  const pipeGeo = useMemo(() => loftGeometry(
    [[0.82, -1.35, -0.3], [1.08, -0.7, -0.32], [1.06, 0.1, -0.3], [0.9, 0.34, -0.1]],
    () => 0.038, { radial: 10, segs: 28 },
  ), []);
  const nozzles: { p: V3; rot: V3 }[] = [
    { p: [-0.88, 0.32, 0.25], rot: [0.5, 0, -1.95] },
    { p: [0.88, 0.32, 0.25], rot: [0.5, 0, 1.95] },
    { p: [-0.88, -0.42, 0.25], rot: [0.35, 0, -1.75] },
    { p: [0.88, -0.42, 0.25], rot: [0.35, 0, 1.75] },
  ];
  return (
    <group position={p} rotation={rot} scale={s}>
      {/* bể chứa dung dịch tách rời dưới buồng */}
      <mesh geometry={resLiquid} renderOrder={2} material={liquidMat('#0d9488', 0.72)} />
      <mesh geometry={reservoir} renderOrder={4} material={glassMat()} />
      <mesh geometry={annulusGeo(0.92, 0.84, 0.07, 48)} position={[0, -1.22, 0]}>
        <M c="#115e59" r={0.5} />
      </mesh>
      {/* ống bơm từ bể lên vòng vòi phun */}
      <mesh geometry={pipeGeo}>
        <M c="#0d9488" r={0.45} />
      </mesh>
      <mesh geometry={annulusGeo(0.94, 0.88, 0.055, 52)} position={[0, 0.34, 0]}>
        <M c="#0d9488" r={0.45} />
      </mesh>
      {/* sàn buồng: rễ treo trên sàn, nước thừa thoát xuống bể */}
      <mesh geometry={discGeo(0.99, 0.02, 52)} position={[0, -0.93, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <meshPhysicalMaterial color="#134e4a" roughness={0.6} transparent opacity={0.88} />
      </mesh>
      {/* thành kính buồng kín + nắp có lỗ trồng cây */}
      <mesh geometry={glass} renderOrder={4} material={glassMat()} />
      <mesh geometry={discGeo(0.94, 0.05, 52)} position={[0, 0.9, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <M c="#0f766e" r={0.55} />
      </mesh>
      <mesh geometry={discGeo(0.18, 0.02, 28)} position={[0, 0.93, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <meshBasicMaterial color="#082f2e" />
      </mesh>
      <mesh geometry={annulusGeo(1.06, 0.98, 0.1, 52)} position={[0, 0.88, 0]}>
        <M c="#115e59" r={0.5} />
      </mesh>
      <mesh geometry={annulusGeo(1.06, 0.98, 0.1, 52)} position={[0, -0.92, 0]}>
        <M c="#115e59" r={0.5} />
      </mesh>
      {/* vòi phun + nón sương NormalBlending alpha mờ dần hướng vào rễ */}
      {nozzles.map((nz, i) => (
        <group key={i} position={nz.p} rotation={nz.rot}>
          <mesh geometry={nozzleGeo}>
            <M c="#134e4a" r={0.4} />
          </mesh>
          <mesh geometry={sprayGeo} position={[0, 0.1, 0]} renderOrder={6} raycast={() => null}>
            <meshBasicMaterial color="#99f6e4" transparent opacity={0.13}
              blending={THREE.NormalBlending} depthWrite={false} toneMapped={false}
              side={THREE.DoubleSide} fog={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
