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
function mergeGeos(parts: { geo: THREE.BufferGeometry; color?: (u: number) => THREE.Color }[]): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], col: number[] = [], idx: number[] = [];
  let base = 0;
  for (const { geo, color } of parts) {
    const p = geo.attributes.position, n = geo.attributes.normal, t = geo.attributes.uv;
    const index = geo.index!;
    for (let i = 0; i < p.count; i++) {
      pos.push(p.getX(i), p.getY(i), p.getZ(i));
      nor.push(n.getX(i), n.getY(i), n.getZ(i));
      uv.push(t ? t.getX(i) : 0, t ? t.getY(i) : 0);
      const c = color ? color(t ? clamp01(t.getY(i)) : 0) : new THREE.Color(1, 1, 1);
      col.push(c.r, c.g, c.b);
    }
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

function leafTextures(variant: number, underside: boolean) {
  const key = `leaf-${variant}-${underside ? 'u' : 't'}`;
  const map = canvasTex(key, 512, (ctx, S) => {
    const rnd = seeded(1000 + variant * 131);
    const base = underside ? ['#7fae4e', '#93bd5c', '#6f9c42'] : ['#2e7d32', '#388e3c', '#27682c'];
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
    drawVeins(ctx, S, underside ? '#cfe6a8' : '#a9d67e', underside ? 1.25 : 1, underside ? 0.95 : 0.8);
  });
  const bump = canvasTex(`${key}-bump`, 512, (ctx, S) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, S, S);
    drawVeins(ctx, S, '#e8e8e8', 1.15, 0.9);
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
}
export const LeafReal: React.FC<LeafRealProps> = ({
  p = [0, 0, 0], rot, s = 1, len = 1.9, wid = 0.92,
  droop = 0.32, fold = 0.16, twist = 0.14, variant = 0, petiole = 0.42,
}) => {
  const { blade, midrib, stalk } = useMemo(() => {
    const NU = 44, NV = 22;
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
      // bề ngang phiến: nhọn ở gốc/ngọn, rộng nhất ~40% chiều dài, viền lượn nhẹ
      const wProfile = Math.sin(Math.PI * Math.pow(u, 0.82)) ** 0.72;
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
    const midrib = loftGeometry(center, u => 0.02 * (1 - u) + 0.004, { radial: 8, segs: 36 });
    const stalk = loftGeometry(
      [[-0.06, 0, -0.05], [petiole * 0.45, 0, -0.02], [petiole + 0.05, 0, centerAt(0)[2] - 0.01]],
      u => 0.032 * (1 - u * 0.45), { radial: 9, segs: 20 },
    );
    return { blade, midrib, stalk };
  }, [len, wid, droop, fold, twist, variant, petiole]);

  const top = leafTextures(variant % 3, false);
  const under = leafTextures(variant % 3, true);
  const topMat = sharedMat(`leaf-top-${variant % 3}`, () => phys({
    map: top.map, bumpMap: top.bump, bumpScale: 0.6,
    roughness: 0.52, clearcoat: 0.35, clearcoatRoughness: 0.5,
    sheen: 0.4, sheenColor: new THREE.Color('#9ccc65'), side: THREE.FrontSide,
  }));
  const underMat = sharedMat(`leaf-under-${variant % 3}`, () => phys({
    map: under.map, bumpMap: under.bump, bumpScale: 0.9,
    roughness: 0.78, sheen: 0.5, sheenColor: new THREE.Color('#c5e1a5'), side: THREE.BackSide,
  }));
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={blade} material={topMat} />
      <mesh geometry={blade} material={underMat} />
      <mesh geometry={midrib}><M c="#7cb342" r={0.6} /></mesh>
      <mesh geometry={stalk}><M c="#558b2f" r={0.62} /></mesh>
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
}
const WEDGE = 1.95; // góc nêm cắt mở ra mặt trước (+z)

export const StemReal: React.FC<StemRealProps> = ({
  p = [0, 0, 0], rot, s = 1, h = 2.2, r = 0.16, nodes = 3,
  cut = false, bundles = true, lean = 0.04,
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
      <mesh geometry={parts.bark} material={barkMat} />
      {cut && parts.faces && <mesh geometry={parts.faces} material={faceMat} />}
      {cut && parts.pith && <mesh geometry={parts.pith}><M c="#e9e2c8" r={0.9} /></mesh>}
      {cut && parts.innerCore && <mesh geometry={parts.innerCore} material={coreMat} />}
      {/* nắp cắt ngang hai đầu thân (vòng mô đồng tâm) */}
      <mesh position={[lean * h, h, 0]} rotation={[-Math.PI / 2, 0, 0]} material={capMat}>
        <circleGeometry args={[parts.rTop, 36]} />
      </mesh>
      <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={capMat}>
        <circleGeometry args={[parts.rBottom, 36]} />
      </mesh>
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
        <mesh key={i} position={l.p} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[l.r, 20]} />
          <meshBasicMaterial color={kind === 'xylem' ? '#075985' : '#9a3412'} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {companions.map((cp, i) => (
        <mesh key={`c${i}`} position={cp}>
          <sphereGeometry args={[r * 0.085, 16, 12]} />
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
}
export const RootSystemReal: React.FC<RootSystemRealProps> = ({
  p = [0, 0, 0], rot, s = 1, spread = 1.55, depth = 2.15,
  seed = 211, hairCount = 650, primaries = 7,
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
  }, [spread, depth, seed, hairCount, primaries]);

  const rootMat = sharedMat('root', () => phys({
    vertexColors: true, roughness: 0.78,
    sheen: 0.45, sheenColor: new THREE.Color('#e8d5a8'),
  }));
  const hairGeo = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.0016, 0.0052, 1, 5, 1);
    g.translate(0, 0.5, 0);
    return g;
  }, []);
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
        <mesh key={i} position={st.p} rotation={st.rot} scale={[1, 0.72, 0.5]}>
          <sphereGeometry args={[st.r, 18, 14]} />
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
}
export const StomaReal: React.FC<StomaRealProps> = ({ p = [0, 0, 0], rot, s = 1, open = 1 }) => {
  const openAmt = typeof open === 'boolean' ? (open ? 1 : 0) : clamp01(open);
  const { cells, walls, chloros, epidermis } = useMemo(() => {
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
    // tế bào biểu bì lát phẳng quanh khí khổng (hình ghép lượn sóng)
    const epidermis: { p: V3; s: V3; rot: number }[] = [];
    const ring: [number, number][] = [
      [-0.95, 0.55], [-1.0, -0.35], [-0.62, -1.05], [0.15, -1.18], [0.85, -0.85],
      [1.02, 0.1], [0.8, 0.85], [0.05, 1.2], [-0.7, 1.05],
    ];
    for (const [x, y] of ring) {
      epidermis.push({
        p: [x + (rnd() - 0.5) * 0.1, y + (rnd() - 0.5) * 0.1, -0.22],
        s: [0.52 + rnd() * 0.22, 0.46 + rnd() * 0.2, 0.16],
        rot: rnd() * Math.PI,
      });
    }
    return {
      cells: mergeGeos(cellGeos.map(geo => ({ geo }))),
      walls: mergeGeos(wallGeos.map(geo => ({ geo }))),
      chloros, epidermis,
    };
  }, [openAmt]);

  const cellMat = sharedMat('guard-cell', () => phys({
    color: '#43a047', roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.45,
    transparent: true, opacity: 0.8, sheen: 0.5, sheenColor: new THREE.Color('#a5d6a7'),
  }));
  const chloroGeo = useMemo(() => organic(new THREE.SphereGeometry(1, 14, 10), 0.05, 3), []);
  const chloroMat = sharedMat('chloroplast', () => phys({
    color: '#1b8a2e', roughness: 0.5, clearcoat: 0.3, emissive: '#14532d', emissiveIntensity: 0.25,
  }));
  const epiGeo = useMemo(() => organic(new THREE.SphereGeometry(1, 22, 16), 0.05, 2.4), []);
  return (
    <group position={p} rotation={rot} scale={[s, s, s * 0.78]}>
      {epidermis.map((c, i) => (
        <mesh key={i} geometry={epiGeo} position={c.p} rotation={[0, 0, c.rot]} scale={c.s}>
          <M c={i % 2 ? '#a9d68a' : '#98c978'} r={0.72} />
        </mesh>
      ))}
      {/* lỗ khí: khe tối khi mở, vệt khép khi đóng */}
      {openAmt > 0.04 ? (
        <mesh position={[0, 0, -0.06]} scale={[0.34 * openAmt + 0.03, 1.55, 0.16]}>
          <sphereGeometry args={[0.34, 24, 18]} />
          <meshBasicMaterial color="#0d3318" />
        </mesh>
      ) : (
        <mesh position={[0, 0, 0.16]}>
          <capsuleGeometry args={[0.026, 1.05, 6, 12]} />
          <meshBasicMaterial color="#14532d" />
        </mesh>
      )}
      <mesh geometry={cells} material={cellMat} />
      {([-1, 1] as const).map(side => ([-0.74, 0.74] as const).map(y => (
        <mesh key={`${side}-${y}`} position={[side * 0.1, y, 0]} material={cellMat}>
          <sphereGeometry args={[0.152, 18, 14]} />
        </mesh>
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
  soilW?: number; stemH?: number;
}
export const PlantReal: React.FC<PlantRealProps> = ({
  p = [0, 0, 0], rot, s = 1, soil = true, leaves = 7, seed = 7,
  soilW = 5.6, stemH = 2.5,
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
  const budGeo = useMemo(() => organic(new THREE.SphereGeometry(0.13, 20, 16), 0.02, 3), []);
  return (
    <group position={p} rotation={rot} scale={s}>
      {soil && <SoilBlock p={[0, -0.78, -0.28]} w={soilW} h={1.55} d={1.05} seed={seed + 40} grains={340} />}
      <RootSystemReal p={[0, -0.04, 0.16]} spread={1.35} depth={1.32} seed={seed + 90} hairCount={520} />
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
        <mesh geometry={budGeo} scale={[0.72, 1.55, 0.72]}><M c="#7cb342" r={0.55} /></mesh>
        <LeafReal p={[0.02, 0.08, 0]} rot={[0, 0.7, 0.95]} s={0.42} len={1.5} wid={0.7} droop={0.1} variant={1} petiole={0.22} />
        <LeafReal p={[-0.02, 0.05, 0]} rot={[0, -2.2, 0.8]} s={0.36} len={1.5} wid={0.7} droop={0.08} variant={2} petiole={0.2} />
      </group>
    </group>
  );
};
