import React from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, Tube, Flow, Tag, Arrow, Damp, kf } from '../engine';
import { PlantReal, LeafReal, SoilBlock, SeedlingReal } from '../kits/plant';
import { FlowerReal, TomatoFruit } from '../kits/nang-cap';
import { RealAnimal } from '../kits/animals-real';
import { RealSeed, SunGlow, ThermometerReal, WiltedPlant } from '../kits/nature';
import { ProteinBlob } from '../kits/micro';

/* ================================================================== */
/* Bài 19 — đợt 3: cây lớn dần bằng kit thực vật thật (lá gân, thân  */
/* vỏ vân, rễ phân nhánh + lông hút, đất phân tầng), mặt cắt dọc     */
/* đỉnh sinh trưởng (mô phân sinh đỉnh) vẽ mô tế bào, dãy tế bào     */
/* phân chia → kéo dài → biệt hoá, nòng nọc loft liền thân–đuôi,     */
/* vòng đời hạt → cây già khô, DNA/hormone + môi trường.            */
/* Không khối trứng/capsule/torus/đĩa trơn (R1 = 0). Hình học cache */
/* cấp module, dùng chung mọi bản preload.                           */
/* ================================================================== */

type V3 = [number, number, number];

const parts: ModelDef['parts'] = [
  { id: 'growth', nameVi: 'Sinh trưởng', nameEn: 'Growth', ipa: '/ɡrəʊθ/', color: '#16a34a', stages: [0], descVi: 'Tăng kích thước, khối lượng do tăng số lượng và kích thước tế bào.', descEn: 'Increase in size and mass from more and larger cells.' },
  { id: 'development', nameVi: 'Phát triển', nameEn: 'Development', ipa: '/dɪˈveləpmənt/', color: '#db2777', stages: [0, 2], descVi: 'Biến đổi cấu trúc, chức năng trong vòng đời: biệt hoá, tạo cơ quan, chuyển giai đoạn.', descEn: 'Changes in structure and function throughout the life cycle.' },
  { id: 'meristem', nameVi: 'Mô phân sinh đỉnh', nameEn: 'Apical meristem', ipa: '/ˈeɪpɪkl ˈmerɪstem/', color: '#65a30d', stages: [1], descVi: 'Nhóm tế bào chưa biệt hoá ở đỉnh chồi, đỉnh rễ, phân chia liên tục tạo tế bào mới cho cây dài ra.', descEn: 'Undifferentiated cells at shoot and root tips divide continuously, producing new cells for elongation.' },
  { id: 'cell_division', nameVi: 'Phân chia tế bào', nameEn: 'Cell division', ipa: '/sel dɪˈvɪʒn/', color: '#0284c7', stages: [1], descVi: 'Nguyên phân làm tăng số lượng tế bào, nền tảng của sinh trưởng.', descEn: 'Mitosis increases cell number.' },
  { id: 'differentiation', nameVi: 'Biệt hoá tế bào', nameEn: 'Cell differentiation', ipa: '/sel ˌdɪfəˌrenʃiˈeɪʃn/', color: '#7c3aed', stages: [1], descVi: 'Tế bào con chuyên hoá cấu trúc, chức năng thành mô, cơ quan khác nhau.', descEn: 'Cells become specialised into different tissues and organs.' },
  { id: 'cell_death', nameVi: 'Chết tế bào theo chương trình', nameEn: 'Programmed cell death', ipa: '/ˈprəʊɡræmd sel deθ/', color: '#ea580c', stages: [1], descVi: 'Loại bỏ tế bào thừa, tạo hình cơ quan, ví dụ đuôi nòng nọc tiêu biến.', descEn: 'Controlled cell death shapes organs and removes unwanted cells.' },
  { id: 'life_cycle', nameVi: 'Vòng đời', nameEn: 'Life cycle', ipa: '/laɪf ˈsaɪkl/', color: '#0d9488', stages: [2], descVi: 'Các giai đoạn nối tiếp từ hạt, hợp tử đến trưởng thành, sinh sản, già, chết.', descEn: 'Stages from seed or zygote to maturity, reproduction, ageing and death.' },
  { id: 'hormone_gene', nameVi: 'Gene và hormone', nameEn: 'Genes and hormones', ipa: '/dʒiːnz ənd ˈhɔːməʊnz/', color: '#c026d3', stages: [3], descVi: 'Gene quy định giới hạn, hormone điều hoà nhịp sinh trưởng, chuyển giai đoạn.', descEn: 'Genes set limits and hormones regulate timing.' },
  { id: 'environment', nameVi: 'Dinh dưỡng, môi trường', nameEn: 'Nutrition and environment', ipa: '/njuˈtrɪʃn/', color: '#f59e0b', stages: [3], descVi: 'Dinh dưỡng, ánh sáng, nhiệt độ, nước ảnh hưởng tốc độ, chất lượng sinh trưởng, phát triển.', descEn: 'Nutrition, light, temperature and water modify growth and development.' },
];

/* ---------------- hạ tầng hình học/vật liệu cache ---------------- */
const _geo = new Map<string, THREE.BufferGeometry>();
const _mat = new Map<string, THREE.Material>();
const _tex = new Map<string, THREE.Texture>();
function geo(key: string, make: () => THREE.BufferGeometry) {
  const hit = _geo.get(key); if (hit) return hit;
  const g = make(); _geo.set(key, g); return g;
}
function mat(key: string, make: () => THREE.Material) {
  const hit = _mat.get(key); if (hit) return hit;
  const m = make(); _mat.set(key, m); return m;
}
function rng(seed: number) {
  let s = seed % 2147483647; if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const noise3 = (x: number, y: number, z: number) =>
  Math.sin(x * 1.7 + Math.sin(y * 2.3) + Math.sin(z * 1.3)) * 0.5
  + Math.sin(y * 3.1 + Math.sin(z * 2.7) + Math.sin(x * 1.9)) * 0.3
  + Math.sin(z * 4.3 + Math.sin(x * 3.7)) * 0.2;
function canvasTex(key: string, S: number, draw: (c: CanvasRenderingContext2D, S: number) => void) {
  const hit = _tex.get(key); if (hit) return hit;
  const cv = document.createElement('canvas'); cv.width = cv.height = S;
  draw(cv.getContext('2d')!, S);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  _tex.set(key, t); return t;
}
const phys = (o: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(o);
const vMat = (key: string, rough = 0.7, extra: THREE.MeshPhysicalMaterialParameters = {}) =>
  mat(key, () => phys({ vertexColors: true, roughness: rough, sheen: 0.35, ...extra }));

/** Ống loft bán kính thay đổi + vân màu đỉnh (đuôi, chân, mạch gỗ…) */
function loft(key: string, pts: V3[], rFn: (u: number) => number, c1: string, c2: string, radial = 16, segs = 40) {
  return geo(key, () => {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
    const frames = curve.computeFrenetFrames(segs, false);
    const pos: number[] = [], col: number[] = [], idx: number[] = [];
    const A = new THREE.Color(c1), B = new THREE.Color(c2);
    for (let i = 0; i <= segs; i++) {
      const u = i / segs, c = curve.getPointAt(u);
      const N = frames.normals[Math.min(i, segs)], Bv = frames.binormals[Math.min(i, segs)];
      const r = rFn(u);
      for (let j = 0; j <= radial; j++) {
        const a = (j / radial) * Math.PI * 2;
        const d = N.clone().multiplyScalar(Math.cos(a)).addScaledVector(Bv, Math.sin(a));
        const wob = 1 + noise3(c.x * 6 + Math.cos(a) * 2, c.y * 6, Math.sin(a) * 2) * 0.045;
        pos.push(c.x + d.x * r * wob, c.y + d.y * r * wob, c.z + d.z * r * wob);
        const cc = A.clone().lerp(B, 0.5 + noise3(u * 9, Math.cos(a) * 3, Math.sin(a) * 3) * 0.5);
        col.push(cc.r, cc.g, cc.b);
      }
    }
    for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j, b = a + radial + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  });
}

/** Khối hữu cơ gồ ghề vân màu (quả, thân nòng nọc, hạt phân bón…) */
function blob(key: string, s: V3, seed: number, c1: string, c2: string, amp = 0.07, detail = 4) {
  return geo(key, () => {
    const g = new THREE.IcosahedronGeometry(1, detail);
    const p = g.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(p.count * 3);
    const A = new THREE.Color(c1), B = new THREE.Color(c2), v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).normalize();
      const d = 1 + noise3(v.x * 3 + seed, v.y * 3, v.z * 3) * amp
        + noise3(v.x * 9, v.y * 9 + seed, v.z * 9) * amp * 0.45;
      p.setXYZ(i, v.x * d * s[0], v.y * d * s[1], v.z * d * s[2]);
      const cc = A.clone().lerp(B, 0.5 + noise3(v.x * 5, v.y * 5 + seed * 2, v.z * 5) * 0.55);
      col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  });
}

/** Hình đùn có độ dày từ đường bao (mặt cắt đỉnh, vây đuôi, tế bào) */
function extrude(key: string, pts: [number, number][], depth: number) {
  return geo(key, () => {
    const sh = new THREE.Shape();
    pts.forEach(([x, y], i) => (i === 0 ? sh.moveTo(x, y) : sh.lineTo(x, y)));
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, {
      depth, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.03, bevelSegments: 2, curveSegments: 24,
    });
    g.translate(0, 0, -depth / 2);
    return g;
  });
}
const roundedRect = (w: number, h: number, r: number): [number, number][] => {
  const pts: [number, number][] = [];
  const corners: [number, number, number][] = [
    [w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, Math.PI / 2],
    [-w / 2 + r, -h / 2 + r, Math.PI], [w / 2 - r, -h / 2 + r, Math.PI * 1.5],
  ];
  for (const [cx, cy, a0] of corners)
    for (let i = 0; i <= 5; i++) {
      const a = a0 + (i / 5) * Math.PI / 2;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  return pts;
};

/* ---------------- texture mô vẽ canvas ---------------- */
/** Mặt cắt dọc đỉnh chồi: vòm mô phân sinh tế bào nhỏ nhân to, vùng
 *  kéo dài tế bào dài dần, tiền tượng tầng (dải mạch), mầm lá hai bên. */
const apexTex = () => canvasTex('b19-apex', 640, (ctx, S) => {
  const rnd = rng(19019);
  const grad = ctx.createLinearGradient(0, 0, 0, S);
  grad.addColorStop(0, '#d9e8a8'); grad.addColorStop(0.35, '#c4dc92');
  grad.addColorStop(0.7, '#a8c97e'); grad.addColorStop(1, '#8fb573');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, S, S);
  // tế bào: hàng ngang, càng xuống tế bào càng dài (kéo dài)
  let y = S * 0.04;
  let row = 0;
  while (y < S * 0.98) {
    const cellH = S * (0.045 + Math.pow(y / S, 1.7) * 0.11);
    const cellW = S * (0.09 + (y / S) * 0.045);
    const off = (row % 2) * cellW * 0.5;
    for (let x = -cellW + off; x < S; x += cellW) {
      const cx = x + cellW / 2, cy = y + cellH / 2;
      const tone = 0.85 + rnd() * 0.3;
      ctx.fillStyle = `rgba(${Math.round(196 * tone)},${Math.round(224 * tone)},${Math.round(150 * tone)},0.92)`;
      ctx.strokeStyle = 'rgba(96,128,62,0.85)'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, cellW - 4, cellH - 4, Math.min(cellW, cellH) * 0.32);
      ctx.fill(); ctx.stroke();
      // nhân: to tương đối ở vùng phân sinh, nhỏ dần khi kéo dài
      const nr = Math.min(cellW, cellH) * (0.3 - (y / S) * 0.13);
      ctx.fillStyle = 'rgba(112,74,140,0.9)';
      ctx.beginPath(); ctx.arc(cx + (rnd() - 0.5) * 6, cy + (rnd() - 0.5) * 6, Math.max(3.5, nr), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(70,44,96,0.95)';
      ctx.beginPath(); ctx.arc(cx, cy, Math.max(1.8, nr * 0.42), 0, Math.PI * 2); ctx.fill();
      // lục lạp xuất hiện dần ở tế bào già hơn phía dưới
      if (y > S * 0.42) for (let k = 0; k < 5; k++) {
        ctx.fillStyle = 'rgba(46,140,60,0.75)';
        ctx.beginPath();
        ctx.ellipse(x + 8 + rnd() * (cellW - 16), y + 6 + rnd() * (cellH - 12), 5.5, 3.2, rnd() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    y += cellH; row++;
  }
  // tiền tượng tầng: hai dải mạch dọc sẫm dần xuống thân
  for (const fx of [0.3, 0.7]) {
    const g2 = ctx.createLinearGradient(0, S * 0.3, 0, S);
    g2.addColorStop(0, 'rgba(140,170,90,0)'); g2.addColorStop(1, 'rgba(96,138,70,0.85)');
    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.moveTo(S * fx - S * 0.018, S * 0.3);
    ctx.quadraticCurveTo(S * fx - S * 0.05, S * 0.65, S * fx - S * 0.075, S);
    ctx.lineTo(S * fx + S * 0.075, S);
    ctx.quadraticCurveTo(S * fx + S * 0.05, S * 0.65, S * fx + S * 0.018, S * 0.3);
    ctx.closePath(); ctx.fill();
  }
  // lớp biểu bì viền ngoài
  ctx.strokeStyle = 'rgba(74,110,48,0.9)'; ctx.lineWidth = 7;
  ctx.strokeRect(3, 3, S - 6, S - 6);
});

/** Tế bào thực vật phóng to: thành, không bào, lục lạp, nhân. */
const cellTex = (key: string, seed: number, chloro: number, vac: number) =>
  canvasTex(key, 384, (ctx, S) => {
    const rnd = rng(seed);
    ctx.fillStyle = '#eef3d8'; ctx.fillRect(0, 0, S, S);
    // không bào trung tâm
    ctx.fillStyle = 'rgba(190,220,240,0.85)';
    ctx.strokeStyle = 'rgba(120,160,190,0.8)'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(S / 2, S / 2, S * 0.34 * vac, S * 0.4 * vac, 0.15, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // lục lạp quanh mép tế bào
    for (let i = 0; i < chloro; i++) {
      const a = rnd() * Math.PI * 2;
      const rx = S * (0.36 + rnd() * 0.1), ry = S * (0.4 + rnd() * 0.08);
      ctx.fillStyle = `rgba(${34 + rnd() * 30},${140 + rnd() * 40},52,0.92)`;
      ctx.beginPath();
      ctx.ellipse(S / 2 + Math.cos(a) * rx, S / 2 + Math.sin(a) * ry, 17, 9.5, a + 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(22,100,38,0.7)'; ctx.lineWidth = 1.6;
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath();
        ctx.moveTo(S / 2 + Math.cos(a) * rx - 11, S / 2 + Math.sin(a) * ry + k * 4);
        ctx.lineTo(S / 2 + Math.cos(a) * rx + 11, S / 2 + Math.sin(a) * ry + k * 4);
        ctx.stroke();
      }
    }
    // nhân lệch một bên
    ctx.fillStyle = 'rgba(124,84,156,0.95)';
    ctx.beginPath(); ctx.ellipse(S * 0.24, S * 0.3, S * 0.105, S * 0.13, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(76,48,104,0.95)';
    ctx.beginPath(); ctx.arc(S * 0.24, S * 0.3, S * 0.045, 0, Math.PI * 2); ctx.fill();
    // thành tế bào hai lớp
    ctx.strokeStyle = 'rgba(110,150,70,0.95)'; ctx.lineWidth = 13;
    ctx.strokeRect(7, 7, S - 14, S - 14);
    ctx.strokeStyle = 'rgba(150,190,100,0.9)'; ctx.lineWidth = 4;
    ctx.strokeRect(19, 19, S - 38, S - 38);
  });

const texMat = (key: string, tex: THREE.Texture, w: number, h: number, rough = 0.62) =>
  mat(key, () => {
    const t = tex.clone();
    t.needsUpdate = true;
    t.repeat.set(1 / w, 1 / h); t.offset.set(0.5, 0.5);
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return phys({ map: t, roughness: rough, clearcoat: 0.25, clearcoatRoughness: 0.5, sheen: 0.3 });
  });

/* ---------------- vật thể riêng của bài ---------------- */
/** Quả chín: vỏ bóng loang đỏ–cam, cuống, đài lá xanh ôm đỉnh. */
const FruitReal: React.FC<{ p: V3; s?: number; rot?: V3 }> = ({ p, s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    <mesh geometry={blob('b19-fruit', [0.42, 0.47, 0.42], 7, '#d63a1e', '#f07b24', 0.035)}
      material={vMat('b19-fruit', 0.32, { clearcoat: 0.75, clearcoatRoughness: 0.28 })} />
    {/* rãnh dọc quả cà chua */}
    {[0, 1, 2, 3, 4, 5].map(i => {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      return (
        <mesh key={i} geometry={loft(`b19-fruit-groove-${i}`,
          [[Math.cos(a) * 0.3, 0.4, Math.sin(a) * 0.3], [Math.cos(a) * 0.425, 0.02, Math.sin(a) * 0.425],
           [Math.cos(a) * 0.3, -0.38, Math.sin(a) * 0.3]],
          () => 0.016, '#b02a14', '#c93a1a', 7, 24)}
          material={vMat('b19-fruit-groove', 0.45)} />
      );
    })}
    <mesh geometry={loft('b19-fruit-stem', [[0, 0.42, 0], [0.05, 0.62, 0.02], [0.14, 0.78, 0.03]],
      u => 0.045 * (1 - u * 0.45), '#4c7a34', '#6d9c46', 10, 20)}
      material={vMat('b19-stem-green', 0.65)} />
    {[0, 1, 2, 3, 4].map(i => (
      <group key={i} rotation={[0, (i / 5) * Math.PI * 2, 0]}>
        <LeafReal p={[0.03, 0.44, 0]} rot={[0.5, 0, -0.55]} s={0.3} len={1.5} wid={0.55} variant={i % 3} droop={0.55} petiole={0.08} />
      </group>
    ))}
  </group>
);

/** Mặt cắt dọc đỉnh chồi: thân cắt mở, vòm mô phân sinh, mầm lá. */
const ShootApex: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => {
  const outline: [number, number][] = [];
  // thân rộng dần xuống, vòm đỉnh bo tròn
  outline.push([-0.66, -1.6], [-0.63, -0.55], [-0.58, 0.3]);
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI - (i / 14) * Math.PI;
    outline.push([Math.cos(a) * 0.58, 0.3 + Math.sin(a) * 0.66]);
  }
  outline.push([0.63, -0.55], [0.66, -1.6]);
  return (
    <group position={p} scale={s}>
      <mesh geometry={extrude('b19-apex-body', outline, 0.34)}
        material={texMat('b19-apex-mat', apexTex(), 1.42, 2.65)} />
      {/* mầm lá non hai bên vòm, cuộn ôm đỉnh */}
      <LeafReal p={[-0.42, 0.62, 0.1]} rot={[0.15, 0.5, 2.25]} s={0.52} len={1.6} wid={0.62} variant={1} droop={0.12} petiole={0.1} />
      <LeafReal p={[0.42, 0.55, 0.1]} rot={[-0.1, -0.5, 0.85]} s={0.58} len={1.6} wid={0.62} variant={0} droop={0.14} petiole={0.1} />
      <LeafReal p={[-0.5, -0.15, 0.08]} rot={[0.1, 0.4, 2.6]} s={0.66} len={1.7} wid={0.7} variant={2} droop={0.3} petiole={0.14} />
      <LeafReal p={[0.5, -0.3, 0.08]} rot={[-0.08, -0.4, 0.5]} s={0.72} len={1.7} wid={0.7} variant={1} droop={0.32} petiole={0.14} />
      {/* chồi nách ở nách lá dưới */}
      <mesh geometry={blob('b19-axil-bud', [0.13, 0.2, 0.13], 21, '#7fae4c', '#a5c96e', 0.08)}
        position={[0.55, -0.62, 0.16]} rotation={[0, 0, -0.5]} material={vMat('b19-bud', 0.6)} />
      {/* vòng khoanh vùng phân sinh trên vòm */}
      <Tube pts={Array.from({ length: 17 }, (_, i) => {
        const a = Math.PI - (i / 16) * Math.PI;
        return [Math.cos(a) * 0.64, 0.3 + Math.sin(a) * 0.72, 0.24] as V3;
      })} r={0.022} c="#65a30d" seg={48} />
    </group>
  );
};

/** Một tế bào đùn có texture mô; mitosis = thoi + NST xếp mặt phẳng xích đạo. */
const CellSlab: React.FC<{ p: V3; w: number; h: number; seed: number; chloro: number; vac: number; mitosis?: boolean }> =
  ({ p, w, h, seed, chloro, vac, mitosis }) => (
    <group position={p}>
      <mesh geometry={extrude(`b19-cell-${w.toFixed(2)}-${h.toFixed(2)}`, roundedRect(w, h, Math.min(w, h) * 0.3), 0.22)}
        material={texMat(`b19-cell-mat-${seed}`, cellTex(`b19-cell-tex-${seed}`, seed, chloro, vac), w + 0.08, h + 0.08)} />
      {mitosis && (
        <group position={[0, 0, 0.2]}>
          {/* thoi phân bào: sợi từ hai cực về mặt phẳng xích đạo */}
          {[-0.24, -0.12, 0, 0.12, 0.24].map((dx, i) => (
            <React.Fragment key={i}>
              <Tube pts={[[0, h * 0.42, 0], [dx * 0.6, h * 0.16, 0], [dx, 0.02, 0]]} r={0.012} c="#7dd3fc" seg={20} />
              <Tube pts={[[0, -h * 0.42, 0], [dx * 0.6, -h * 0.16, 0], [dx, -0.02, 0]]} r={0.012} c="#7dd3fc" seg={20} />
              {/* nhiễm sắc thể chữ X ở mặt phẳng xích đạo */}
              <Tube pts={[[dx - 0.055, 0.075, 0.02], [dx, 0, 0.03], [dx + 0.055, -0.075, 0.02]]} r={0.026} c="#6d28d9" seg={16} />
              <Tube pts={[[dx + 0.055, 0.075, 0.02], [dx, 0, 0.03], [dx - 0.055, -0.075, 0.02]]} r={0.026} c="#8b5cf6" seg={16} />
            </React.Fragment>
          ))}
          {/* vách ngăn mới hình thành giữa tế bào */}
          <Tube pts={[[-w * 0.42, 0, 0.01], [0, 0.015, 0.01], [w * 0.42, 0, 0.01]]} r={0.018} c="#65a30d" seg={24} />
        </group>
      )}
    </group>
  );

/** Thân nòng nọc MỘT lưới liền từ mõm–đầu–bụng–cơ đuôi–chóp đuôi.
 *  Chưa có mô hình thật Objaverse CC BY/CC0 xác minh nhanh được, nên bản
 *  này là mô hình dựng liền khối: bụng sáng, lưng loang đốm sẫm rõ bằng
 *  màu đỉnh, không ghép thân/bụng/đuôi thành các khối rời. */
function tadpoleBodyGeometry() {
  return geo('b19-tadpole-one-piece', () => {
    // [x, tâm y, bán kính dọc, bán kính ngang]
    const profile: [number, number, number, number][] = [
      [-0.98, -0.02, 0.035, 0.045], [-0.9, 0.0, 0.28, 0.27],
      [-0.68, 0.05, 0.46, 0.4], [-0.35, 0.02, 0.55, 0.46],
      [0.02, -0.02, 0.52, 0.43], [0.34, -0.01, 0.4, 0.33],
      [0.68, 0.01, 0.27, 0.2], [1.08, 0.03, 0.19, 0.13],
      [1.48, 0.01, 0.135, 0.085], [1.82, -0.02, 0.08, 0.045],
      [2.04, -0.04, 0.018, 0.014],
    ];
    const at = (u: number) => {
      const x = u * (profile.length - 1);
      const i = Math.min(profile.length - 2, Math.floor(x));
      const f = x - i, e = f * f * (3 - 2 * f);
      return profile[i].map((v, k) => v + (profile[i + 1][k] - v) * e) as [number, number, number, number];
    };
    const segs = 84, radial = 30;
    const pos: number[] = [], col: number[] = [], idx: number[] = [];
    const dorsal = new THREE.Color('#587a38'), flank = new THREE.Color('#7fa653');
    const belly = new THREE.Color('#d6dfae'), spot = new THREE.Color('#2e4c22');
    const paleSpot = new THREE.Color('#b7c985');
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const [cx, cy, ry, rz] = at(u);
      for (let j = 0; j <= radial; j++) {
        const a = (j / radial) * Math.PI * 2;
        const sy = Math.sin(a), cz = Math.cos(a);
        // mặt lưng hơi dẹt, bụng phình tròn; gợn da nhẹ theo chiều dài
        const squash = sy > 0 ? 0.92 : 1.08;
        const wob = 1 + noise3(cx * 5.2, sy * 2.1, cz * 2.1) * 0.018;
        const x = cx, y = cy + sy * ry * squash * wob, z = cz * rz * wob;
        pos.push(x, y, z);
        let c = sy < -0.18
          ? flank.clone().lerp(belly, Math.min(1, (-sy - 0.18) / 0.62))
          : flank.clone().lerp(dorsal, Math.min(1, Math.max(0, sy) / 0.72));
        // đốm loang lớn + chấm nhỏ, rõ nhất ở lưng/sườn và cơ đuôi
        const mottle = noise3(cx * 3.4 + 8, sy * 2.6, cz * 2.6)
          + noise3(cx * 7.5, sy * 5.2 + 3, cz * 5.2) * 0.42;
        if (sy > -0.55 && mottle > 0.34) c.lerp(spot, Math.min(0.88, (mottle - 0.34) * 1.55));
        else if (sy > -0.35 && mottle < -0.52) c.lerp(paleSpot, Math.min(0.55, (-mottle - 0.52) * 0.9));
        // vệt bên sẫm chạy dọc thân vào đuôi
        if (Math.abs(sy - 0.08) < 0.13 && Math.abs(cz) > 0.72) c.lerp(spot, 0.34);
        col.push(c.r, c.g, c.b);
      }
    }
    for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j, b = a + radial + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  });
}

const Tadpole: React.FC<{ p: V3; s?: number; rot?: V3 }> = ({ p, s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    {/* vây đuôi mỏng trong mờ, gốc vây chìm vào thân liền khối */}
    <mesh geometry={extrude('b19-tad-fin-one-piece', [
      [-0.08, 0.34], [0.42, 0.5], [0.98, 0.5], [1.5, 0.38], [1.9, 0.16],
      [2.08, -0.08], [1.86, -0.3], [1.42, -0.46], [0.92, -0.52],
      [0.38, -0.48], [-0.08, -0.34],
    ], 0.045)}
      material={mat('b19-fin', () => phys({
        color: '#8db56d', transparent: true, opacity: 0.58, roughness: 0.34,
        clearcoat: 0.65, side: THREE.DoubleSide, depthWrite: false,
      }))} />
    {/* thân–đầu–bụng–cơ đuôi là một geometry duy nhất, loang đốm rõ */}
    <mesh geometry={tadpoleBodyGeometry()}
      material={vMat('b19-tadpole-one-piece', 0.38, { clearcoat: 0.62, clearcoatRoughness: 0.32 })} />
    {/* mắt lồi bóng cắm sâu vào đầu + điểm sáng, miệng nhỏ */}
    {[-1, 1].map(side => (
      <group key={side} position={[-0.66, 0.31, side * 0.29]}>
        <mesh geometry={blob('b19-tad-eye', [0.13, 0.13, 0.11], 5, '#2c2118', '#57402a', 0.03)}
          material={vMat('b19-eye', 0.16, { clearcoat: 1, clearcoatRoughness: 0.1 })} />
        <mesh geometry={blob('b19-tad-glint', [0.035, 0.035, 0.02], 6, '#ffffff', '#e8f2ff', 0.02)}
          position={[-0.07, 0.06, side * 0.07]} material={vMat('b19-glint', 0.2)} />
      </group>
    ))}
    <Tube pts={[[-0.82, -0.15, 0.15], [-0.9, -0.23, 0], [-0.82, -0.15, -0.15]]} r={0.02} c="#33491f" seg={20} />
    {/* chân sau đã mọc, gốc đùi chìm trong thân: đùi, cẳng, bàn ngón dài */}
    {[-1, 1].map(side => (
      <group key={side}>
        <mesh geometry={loft(`b19-tad-leg-${side}`,
          [[0.12, -0.28, side * 0.28], [0.5, -0.52, side * 0.44], [0.36, -0.78, side * 0.5], [0.62, -0.92, side * 0.54]],
          u => 0.09 * (1 - u * 0.55), '#5d7d3c', '#7d9c54', 12, 32)}
          material={vMat('b19-tad-leg', 0.42, { clearcoat: 0.55, clearcoatRoughness: 0.35 })} />
        {[0, 1, 2, 3].map(k => (
          <mesh key={k} geometry={loft(`b19-tad-toe-${side}-${k}`,
            [[0.62, -0.92, side * 0.54], [0.82 + k * 0.03, -1.0 - Math.abs(k - 1.5) * 0.03, side * (0.5 + k * 0.055)]],
            u => 0.026 * (1 - u * 0.6), '#6d8f45', '#93b268', 8, 14)}
            material={vMat('b19-tad-leg', 0.42, { clearcoat: 0.55, clearcoatRoughness: 0.35 })} />
        ))}
      </group>
    ))}
    {/* dấu tiêu biến bám trên chóp đuôi, không tách mảnh rời khỏi cơ thể */}
    {[0, 1, 2].map(i => (
      <mesh key={i} geometry={blob(`b19-tad-apoptosis-${i}`, [0.09 - i * 0.018, 0.055 - i * 0.01, 0.035], 50 + i, '#c2703d', '#e09a52', 0.14)}
        position={[1.58 + i * 0.2, -0.08 - i * 0.035, 0.075]} rotation={[i, i * 2, 0]}
        material={vMat('b19-frag', 0.62)} />
    ))}
  </group>
);

/** Mạch gỗ biệt hoá: ống rỗng thành dày, xoắn tăng dày, miệng hở thấy lòng. */
const XylemVessel: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => {
  const spiral: V3[] = Array.from({ length: 73 }, (_, i) => {
    const u = i / 72, a = u * Math.PI * 10;
    return [Math.cos(a) * 0.27, -0.85 + u * 1.7, Math.sin(a) * 0.27] as V3;
  });
  return (
    <group position={p} scale={s}>
      <mesh geometry={loft('b19-xylem', [[0, -0.92, 0], [0.02, 0, 0], [0, 0.92, 0]],
        () => 0.27, '#d8b57e', '#bd9558', 22, 30)}
        material={vMat('b19-xylem-mat', 0.72)} />
      <Tube pts={spiral} r={0.03} c="#a87f45" seg={160} />
      {/* lòng mạch hở ở miệng trên */}
      <mesh geometry={extrude('b19-xylem-lumen', roundedRect(0.36, 0.36, 0.17), 0.04)}
        position={[0, 0.93, 0]} rotation={[-Math.PI / 2, 0, 0]}
        material={mat('b19-lumen', () => phys({ color: '#4a3319', roughness: 0.9 }))} />
      {/* lỗ thông ngang thành mạch */}
      {[0, 1, 2, 3, 4, 5].map(i => (
        <mesh key={i} geometry={blob('b19-xylem-pit', [0.045, 0.07, 0.025], 60 + i, '#6b4423', '#7d5327', 0.1)}
          position={[Math.cos(i * 2.4) * 0.26, -0.6 + i * 0.24, Math.sin(i * 2.4) * 0.26]}
          rotation={[0, -i * 2.4, 0]} material={vMat('b19-pit', 0.8)} />
      ))}
    </group>
  );
};

/** Thước đo chiều cao có vạch chia, cạnh cây sinh trưởng. */
const Ruler: React.FC<{ p: V3; h: number }> = ({ p, h }) => (
  <group position={p}>
    <mesh geometry={extrude('b19-ruler', roundedRect(0.17, h, 0.04), 0.05)}
      position={[0, h / 2, 0]}
      material={mat('b19-ruler-mat', () => phys({ color: '#f3e5c3', roughness: 0.6 }))} />
    {Array.from({ length: 9 }, (_, i) => (
      <Tube key={i} pts={[[0.085, (i / 8) * h, 0.09], [i % 4 === 0 ? -0.02 : 0.025, (i / 8) * h, 0.09]]}
        r={0.013} c="#7c5a2e" seg={6} />
    ))}
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* ---------- GĐ1: sinh trưởng (lớn dần) vs phát triển (ra hoa, quả) ---------- */}
      <Damp exact s={w(0)}>
        <SoilBlock p={[0, -2.72, -0.35]} w={8.8} h={1.65} d={1.1} seed={119} grains={380} />
        <Part id="growth">
          <PlantReal p={[-3.35, -1.92, 0]} soil={false} stemH={1.05} leaves={4} seed={11} s={0.92} />
          <PlantReal p={[-1.85, -1.92, 0]} soil={false} stemH={1.95} leaves={6} seed={23} s={0.95} />
          <PlantReal p={[-0.3, -1.92, 0]} soil={false} stemH={2.95} leaves={8} seed={37} s={0.98} />
          <Ruler p={[-4.05, -1.92, 0.35]} h={3.4} />
          <Arrow a={[-3.35, -0.55, 0.55]} b={[-3.35, 0.05, 0.55]} c="#16a34a" r={0.04} />
          <Arrow a={[-1.85, 0.45, 0.55]} b={[-1.85, 1.25, 0.55]} c="#16a34a" r={0.04} />
          <Arrow a={[-0.3, 1.45, 0.55]} b={[-0.3, 2.35, 0.55]} c="#16a34a" r={0.045} />
          <Tag show={stage === 0} p={[-1.85, 2.75, 0]} tone="emerald">Cao hơn · nặng hơn · nhiều tế bào hơn</Tag>
        </Part>
        <Part id="development">
          <PlantReal p={[1.55, -1.92, -0.1]} soil={false} stemH={2.5} leaves={7} seed={53} s={0.95} />
          <FlowerReal p={[2.75, 0.55, 0.25]} s={1.05} petalC="#f472b6" />
          <TomatoFruit p={[3.65, -0.95, 0.35]} s={1.05} />
          <Tag show={stage === 0} p={[2.75, 2.6, 0]} tone="rose">Ra hoa · kết quả: chức năng mới</Tag>
        </Part>
        <SunGlow p={[-4.05, 2.5, -0.4]} s={0.58} target={[-1.4, 0.4, 0]} photons={false} />
      </Damp>

      {/* ---------- GĐ2: mô phân sinh → phân chia/kéo dài → biệt hoá, chết theo chương trình ---------- */}
      <Damp exact s={w(1)}>
        <Part id="meristem">
          <ShootApex p={[-3.15, 0.15, 0]} s={1.12} />
          <Tag show={stage === 1} p={[-3.15, -2.95, 0]} tone="emerald">Đỉnh chồi: tế bào nhỏ, nhân to, phân chia liên tục</Tag>
        </Part>
        <Part id="cell_division">
          {/* dãy tế bào: nhỏ ở trên (mới phân chia) dài dần xuống dưới (kéo dài) */}
          <CellSlab p={[-1.15, 1.72, 0]} w={0.78} h={0.62} seed={201} chloro={7} vac={0.55} mitosis />
          <CellSlab p={[-1.15, 0.92, 0]} w={0.82} h={0.78} seed={202} chloro={11} vac={0.75} />
          <CellSlab p={[-1.15, -0.12, 0]} w={0.86} h={1.1} seed={203} chloro={16} vac={0.95} />
          <CellSlab p={[-1.15, -1.5, 0]} w={0.9} h={1.42} seed={204} chloro={20} vac={1.05} />
          <Arrow a={[-0.48, 1.72, 0.4]} b={[-0.48, -1.5, 0.4]} c="#0284c7" r={0.04} />
          <Tag show={stage === 1} p={[-1.15, -2.58, 0]} tone="sky">Phân chia → kéo dài: cây dài ra</Tag>
        </Part>
        <Part id="differentiation">
          <XylemVessel p={[0.55, 0.95, 0]} s={0.92} />
          <LeafReal p={[0.15, -0.75, 0.1]} rot={[0.1, 0.35, 0.55]} s={0.72} len={1.8} wid={0.85} variant={0} droop={0.3} petiole={0.3} />
          {/* tế bào lông hút biệt hoá ở rễ */}
          <mesh geometry={loft('b19-root-hair-cell', [[1.25, -1.95, 0.2], [1.32, -1.35, 0.22], [1.28, -0.95, 0.2]],
            u => 0.17 * (1 - u * 0.3), '#d9c49a', '#bfa06e', 14, 28)}
            material={vMat('b19-rootcell', 0.7)} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
            <mesh key={i} geometry={loft(`b19-root-hair-${i}`,
              [[1.3, -1.75 + i * 0.11, 0.3], [1.55 + (i % 3) * 0.05, -1.88 + i * 0.11, 0.44]],
              u => 0.02 * (1 - u * 0.65), '#f6e7c1', '#e8d5a8', 7, 14)}
              material={vMat('b19-roothair', 0.6)} />
          ))}
          <Tag show={stage === 1} p={[0.62, -2.95, 0]} tone="slate">Cùng gene → mạch gỗ, lá, lông hút</Tag>
        </Part>
        <Part id="cell_death">
          <RealAnimal id="tadpole" size={2.0} position={[2.5, 0.75, 0]} rotation={[0, 0.3, 0]} /><Arrow a={[2.6, 0.45, 0.2]} b={[2.6, 0.05, 0.2]} c="#475569" r={0.035} /><RealAnimal id="frog" size={1.35} position={[2.65, -1.0, 0]} rotation={[0, -0.6, 0]} />
          <Tag show={stage === 1} p={[3.15, -2.18, 0]} tone="amber">Nòng nọc thành ếch: tế bào đuôi chết đi</Tag>
        </Part>
      </Damp>

      {/* ---------- GĐ3: vòng đời hạt → già chết ---------- */}
      <Damp exact s={w(2)}>
        <SoilBlock p={[0, -2.72, -0.35]} w={8.8} h={1.65} d={1.1} seed={219} grains={380} />
        <Part id="life_cycle">
          <RealSeed p={[-3.7, -1.45, 0.25]} s={1.25} sprout rot={[0, 0.2, 0.25]} />
          <SeedlingReal p={[-2.45, -1.55, 0.1]} s={1.05} seed={19} rootLen={0.7} />
          <PlantReal p={[-0.95, -1.92, -0.05]} soil={false} stemH={2.35} leaves={7} seed={71} s={0.92} />
          <FlowerReal p={[0.75, -0.35, 0.2]} s={1.15} petalC="#f9a8d4" />
          <TomatoFruit p={[2.05, -1.05, 0.3]} s={1.1} />
          <RealSeed p={[2.85, -1.72, 0.45]} s={0.72} rot={[0.4, 0.3, 1.2]} />
          <RealSeed p={[3.2, -1.8, 0.3]} s={0.62} rot={[-0.3, 0.8, 1.5]} />
          <WiltedPlant p={[3.85, -0.75, -0.1]} s={0.82} />
          {[-3.05, -1.72, -0.05, 1.45, 3.05].map((x, i) => (
            <Arrow key={i} a={[x, -0.55, 0.55]} b={[x + 0.42, -0.55, 0.55]} c="#0d9488" r={0.04} />
          ))}
          <Tag show={stage === 2} p={[-3.7, -2.5, 0]} tone="amber">Hạt · nảy mầm</Tag>
          <Tag show={stage === 2} p={[-1.7, 1.55, 0]} tone="emerald">Sinh dưỡng</Tag>
          <Tag show={stage === 2} p={[0.75, 1.85, 0]} tone="rose">Ra hoa</Tag>
          <Tag show={stage === 2} p={[2.35, -2.5, 0]} tone="slate">Quả · hạt</Tag>
          <Tag show={stage === 2} p={[3.85, 1.15, 0]} tone="amber">Già · khô héo · chết</Tag>
        </Part>
        <Part id="development">
          <Flow path={[[-3.55, 0.35, 0.55], [-1.7, 1.05, 0.55], [0.7, 1.05, 0.55], [3.6, 0.35, 0.55]]}
            n={6} c="#db2777" r={0.06} speed={0.35} />
        </Part>
      </Damp>

      {/* ---------- GĐ4: gene/hormone + môi trường ---------- */}
      <Damp exact s={w(3)}>
        <SoilBlock p={[0, -2.72, -0.35]} w={8.8} h={1.65} d={1.1} seed={319} grains={380} />
        <PlantReal p={[0.15, -1.92, -0.1]} soil={false} stemH={2.75} leaves={8} seed={83} s={0.98} />
        <FlowerReal p={[1.35, 0.75, 0.3]} s={0.95} petalC="#f472b6" />
        <Part id="hormone_gene">
          {/* chuỗi xoắn kép DNA: hai mạch + bậc thang cặp base */}
          {[0, 1].map(strand => (
            <Tube key={strand} pts={Array.from({ length: 41 }, (_, i) => {
              const u = i / 40, a = u * Math.PI * 5 + strand * Math.PI;
              return [-3.35 + Math.cos(a) * 0.34, -1.35 + u * 3.3, 0.35 + Math.sin(a) * 0.34] as V3;
            })} r={0.055} c={strand ? '#e879f9' : '#c026d3'} seg={120} />
          ))}
          {Array.from({ length: 11 }, (_, i) => {
            const u = 0.05 + (i / 11) * 0.9, a = u * Math.PI * 5;
            return (
              <Tube key={i} pts={[
                [-3.35 + Math.cos(a) * 0.34, -1.35 + u * 3.3, 0.35 + Math.sin(a) * 0.34],
                [-3.35 - Math.cos(a) * 0.34, -1.35 + u * 3.3, 0.35 - Math.sin(a) * 0.34],
              ]} r={0.032} c={i % 2 ? '#fbbf24' : '#38bdf8'} seg={8} />
            );
          })}
          {/* phân tử hormone bề mặt gồ ghề trôi về cây */}
          <ProteinBlob p={[-2.15, 1.55, 0.45]} r={0.3} c="#c026d3" c2="#f0abfc" seed={7} />
          <ProteinBlob p={[-1.7, 0.75, 0.5]} r={0.24} c="#a21caf" c2="#e879f9" seed={13} />
          <ProteinBlob p={[-2.3, -0.15, 0.45]} r={0.27} c="#d946ef" c2="#f5d0fe" seed={19} />
          <Flow path={[[-1.95, 1.3, 0.6], [-1.05, 1.05, 0.6], [-0.25, 0.85, 0.6]]}
            n={3} c="#c026d3" r={0.06} speed={0.45} />
          <Tag show={stage === 3} p={[-2.75, -2.5, 0]} tone="rose">Gene: giới hạn · Hormone: nhịp</Tag>
        </Part>
        <Part id="environment">
          <SunGlow p={[3.75, 2.65, -0.3]} s={0.78} target={[1.2, 0.7, 0]} photons={false} />
          {/* mưa tưới: giọt loft thuôn rơi về gốc */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
            <mesh key={i} geometry={loft(`b19-rain-${i}`,
              [[2.35 + (i % 4) * 0.42, 1.15 - Math.floor(i / 4) * 0.85, 0.45],
               [2.3 + (i % 4) * 0.42, 0.82 - Math.floor(i / 4) * 0.85, 0.45]],
              u => 0.012 + 0.05 * Math.sin(Math.min(1, u * 1.15) * Math.PI) ** 0.8,
              '#7dd3fc', '#0284c7', 10, 16)}
              material={vMat('b19-rain', 0.18, { transparent: true, opacity: 0.82, clearcoat: 0.8 })} />
          ))}
          <Flow path={[[2.9, -0.75, 0.6], [1.9, -1.25, 0.6], [0.95, -1.6, 0.55]]}
            n={3} c="#38bdf8" r={0.06} speed={0.45} />
          <ThermometerReal p={[3.95, -0.55, 0.35]} s={1.25} level={0.62} />
          {/* hạt phân bón khoáng trên mặt đất */}
          {[[-1.15, '#f59e0b'], [-0.72, '#84cc16'], [1.05, '#f97316'], [1.5, '#eab308'], [2.15, '#65a30d']].map(([x, c], i) => (
            <mesh key={i} geometry={blob(`b19-fertilizer-${i}`, [0.17, 0.13, 0.15], 90 + i, c as string, '#fef3c7', 0.18)}
              position={[x as number, -1.86, 0.42]} rotation={[i * 1.3, i * 2.1, 0]}
              material={vMat('b19-fertilizer', 0.8)} />
          ))}
          <Tag show={stage === 3} p={[3.0, -2.5, 0]} tone="sky">Ánh sáng · nước · nhiệt độ · dinh dưỡng</Tag>
          <Tag show={stage === 3} p={[0.15, 2.8, 0]} tone="slate">Thiếu, thừa đều rối loạn phát triển</Tag>
        </Part>
      </Damp>

      <Label id="growth" p={[-1.85, 3.05, 0.4]} anchor={[-0.3, 1.35, 0.55]} />
      <Label id="development" p={[2.9, 3.05, 0.4]} anchor={[2.75, 1.55, 0.6]} onlySelected />
      <Label id="meristem" p={[-3.25, 2.48, 0.4]} anchor={[-3.15, 1.15, 0.45]} />
      <Label id="cell_division" p={[-1.15, 3.12, 0.4]} anchor={[-1.15, 1.98, 0.45]} />
      <Label id="differentiation" p={[0.62, 2.48, 0.4]} anchor={[0.55, 1.72, 0.45]} />
      <Label id="cell_death" p={[3.25, 3.0, 0.4]} anchor={[3.05, 0.62, 0.5]} />
      <Label id="life_cycle" p={[0, 2.75, 0.4]} anchor={[-0.95, 0.75, 0.55]} />
      <Label id="hormone_gene" p={[-3.1, 2.85, 0.4]} anchor={[-3.35, 1.85, 0.6]} />
      <Label id="environment" p={[3.55, 0.85, 0.4]} anchor={[3.3, -0.5, 0.6]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m19_growth_development_overview',
  titleVi: 'Khái quát sinh trưởng và phát triển ở sinh vật',
  titleEn: 'Overview of Growth and Development in Organisms',
  source: 'SGK Sinh học 11 KNTT – Bài 19',
  parts,
  stages: [
    { titleVi: 'Sinh trưởng và phát triển', titleEn: 'Growth and development', descVi: 'Sinh trưởng là lớn lên về kích thước, khối lượng; phát triển là biến đổi cấu trúc, chức năng như ra hoa, kết quả.', descEn: 'Growth is increase in size and mass; development is change in structure and function.' },
    { titleVi: 'Cơ sở tế bào', titleEn: 'Cellular basis', descVi: 'Mô phân sinh đỉnh phân chia tạo tế bào mới; tế bào kéo dài, biệt hoá và chết theo chương trình tạo nên cơ thể hoàn chỉnh.', descEn: 'The apical meristem produces new cells; elongation, differentiation and programmed cell death build the organism.' },
    { titleVi: 'Vòng đời', titleEn: 'Life cycle', descVi: 'Hạt nảy mầm, sinh trưởng sinh dưỡng, ra hoa, kết quả, già và chết là các giai đoạn nối tiếp.', descEn: 'Germination, vegetative growth, flowering, fruiting, ageing and death follow in sequence.' },
    { titleVi: 'Điều hoà và yếu tố ảnh hưởng', titleEn: 'Regulation and influencing factors', descVi: 'Gene, hormone điều hoà bên trong; dinh dưỡng, ánh sáng, nhiệt độ, nước tác động từ môi trường.', descEn: 'Genes and hormones regulate internally; nutrition and environment act externally.' },
  ],
  Scene,
  camera: [0, 0.25, 10.2],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
};
export default def;
