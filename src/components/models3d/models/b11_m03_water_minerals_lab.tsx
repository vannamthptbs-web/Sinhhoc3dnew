import React from 'react';
import * as THREE from 'three';
import { RealFlower } from '../kits/nang-cap';
import { ModelDef, Part, Label, Flow, Tag, Arrow, Damp, Rod, kf } from '../engine';
import {
  GlassTube, GlassBeaker, SeedlingReal, StemReal, StemCutDisc, LeafReal,
  HydroTank, MistCloud, AeroChamber,
} from '../kits/plant';

/* ------------------------------------------------------------------ */
/* Thị kính + giấy cobalt dựng cục bộ trong file bài (không chạm kit): */
/* thị kính = ĐÚNG MỘT tấm tròn, texture canvas 1024 vẽ tế bào biểu bì */
/* lượn sóng + khí khổng + lục lạp trên nền sáng + viền kính; không   */
/* còn hình học tế bào 3D chồng lên. Geometry/texture/material cache  */
/* cấp module dùng chung mọi bản preload.                             */
/* ------------------------------------------------------------------ */
function rngSeed(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const _microTex = new Map<string, THREE.Texture>();
const _microGeo = new Map<number, THREE.BufferGeometry>();
const _microMat = new Map<string, THREE.Material>();

function microscopeTexture(variant: 'stomata' | 'chloroplasts', seed: number): THREE.Texture {
  const key = `${variant}|${seed}`;
  const hit = _microTex.get(key);
  if (hit) return hit;
  const S = 1024, C = S / 2, R = 460;
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const ctx = cv.getContext('2d')!;
  const rnd = rngSeed(seed * 977 + 13);
  ctx.fillStyle = '#0e2a26';
  ctx.fillRect(0, 0, S, S);
  ctx.save();
  ctx.beginPath(); ctx.arc(C, C, R, 0, Math.PI * 2); ctx.clip();
  const bg = ctx.createRadialGradient(C, C, 40, C, C, R);
  bg.addColorStop(0, '#fdfff6');
  bg.addColorStop(0.62, variant === 'chloroplasts' ? '#eef8dc' : '#f2f7df');
  bg.addColorStop(1, '#d9e8c2');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, S, S);

  const drawChloroplast = (x: number, y: number, a: number, sc: number) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.fillStyle = '#2f9e44';
    ctx.strokeStyle = '#176b2c'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, 0, 17 * sc, 10 * sc, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(190,242,180,0.85)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(-2 * sc, -2 * sc, 10 * sc, 5 * sc, 0, Math.PI * 1.05, Math.PI * 1.85); ctx.stroke();
    ctx.restore();
  };

  // Tế bào biểu bì: ô lượn sóng ghép khít (răng cưa), thành xanh sẫm.
  const cols = variant === 'chloroplasts' ? 5 : 6;
  const rows = variant === 'chloroplasts' ? 7 : 6;
  const cw = (R * 2) / cols, ch = (R * 2) / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const cx = C - R + (i + 0.5) * cw + (j % 2 ? cw * 0.16 : -cw * 0.08) + (rnd() - 0.5) * 14;
    const cy = C - R + (j + 0.5) * ch + (rnd() - 0.5) * 14;
    const ph = rnd() * Math.PI * 2;
    const w = cw * 0.99, h = ch * 0.99;
    ctx.beginPath();
    const N = 44;
    for (let k = 0; k <= N; k++) {
      const a = (k / N) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const px = Math.sign(ca) * Math.abs(ca) ** 0.6 * (w / 2);
      const py = Math.sign(sa) * Math.abs(sa) ** 0.6 * (h / 2);
      const wob = 1 + 0.055 * Math.sin(a * 5 + ph) + 0.035 * Math.sin(a * 9 + ph * 2);
      const x = cx + px * wob, y = cy + py * wob;
      if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = (i + j) % 2
      ? (variant === 'chloroplasts' ? 'rgba(205,238,180,0.92)' : 'rgba(226,242,196,0.94)')
      : (variant === 'chloroplasts' ? 'rgba(186,228,158,0.92)' : 'rgba(214,236,178,0.94)');
    ctx.fill();
    ctx.strokeStyle = '#5d8f49'; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,240,0.55)'; ctx.lineWidth = 1.6; ctx.stroke();
    // Lục lạp trong tế bào: bài lục lạp dày đặc áp thành, bài khí khổng thưa.
    const nCh = variant === 'chloroplasts' ? 15 + Math.floor(rnd() * 6) : 3 + Math.floor(rnd() * 3);
    for (let k = 0; k < nCh; k++) {
      const a = rnd() * Math.PI * 2;
      const rr = variant === 'chloroplasts' ? 0.55 + rnd() * 0.34 : rnd() * 0.7;
      drawChloroplast(
        cx + Math.cos(a) * rr * w * 0.42,
        cy + Math.sin(a) * rr * h * 0.42,
        rnd() * Math.PI, variant === 'chloroplasts' ? 0.95 + rnd() * 0.5 : 0.62 + rnd() * 0.3,
      );
    }
    if (variant === 'chloroplasts' && rnd() > 0.45) { // nhân tế bào
      ctx.fillStyle = 'rgba(244,208,120,0.95)';
      ctx.strokeStyle = '#b98a2e'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(cx + (rnd() - 0.5) * w * 0.4, cy + (rnd() - 0.5) * h * 0.4, 15, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
  }

  // Khí khổng: hai tế bào bảo vệ hình hạt đậu chứa lục lạp + khe giữa.
  const stomata: [number, number, number, boolean][] = variant === 'stomata'
    ? [[-0.44, 0.4, 0.5, true], [0.46, 0.3, -0.7, true], [-0.2, -0.46, 1.1, false], [0.54, -0.5, 0.2, true]]
    : [[-0.52, -0.52, 0.4, true], [0.58, 0.55, -0.5, true]];
  for (const [nx, ny, rot, open] of stomata) {
    const x = C + nx * R, y = C - ny * R;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    for (const side of [-1, 1]) {
      ctx.save(); ctx.translate(0, side * 30);
      ctx.fillStyle = '#79b657';
      ctx.strokeStyle = '#2e6b30'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(0, 0, 78, 34, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      for (let k = 0; k < 7; k++) {
        drawChloroplast(-52 + k * 17, (rnd() - 0.5) * 26, rnd() * Math.PI, 0.62);
      }
      ctx.restore();
    }
    // khe khí khổng: mở = lỗ tối hình thoi, đóng = vệt khít
    ctx.fillStyle = '#173d1e';
    ctx.beginPath();
    ctx.ellipse(0, 0, 58, open ? 15 : 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Vignette sáng tâm, sẫm nhẹ mép trường kính + vệt phản chiếu kính.
  const vg = ctx.createRadialGradient(C, C, R * 0.55, C, C, R);
  vg.addColorStop(0, 'rgba(40,70,35,0)');
  vg.addColorStop(1, 'rgba(40,70,35,0.20)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, S, S);
  ctx.strokeStyle = 'rgba(255,255,255,0.20)';
  ctx.lineWidth = 26; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(C, C, R * 0.82, Math.PI * 1.08, Math.PI * 1.42); ctx.stroke();
  ctx.restore();

  // Viền kính/kim loại vẽ ngay trong texture (không thêm hình học).
  const ring = (r: number, lw: number, c: string) => {
    ctx.strokeStyle = c; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.arc(C, C, r, 0, Math.PI * 2); ctx.stroke();
  };
  ring(496, 30, '#123b36');
  ring(482, 10, '#2f6f66');
  ring(472, 5, 'rgba(210,245,235,0.65)');
  ring(462, 7, 'rgba(8,30,22,0.55)');
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(C, C, 488, Math.PI * 1.12, Math.PI * 1.45); ctx.stroke();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  _microTex.set(key, tex);
  return tex;
}

function microscopeDiscGeo(r: number): THREE.BufferGeometry {
  const hit = _microGeo.get(r);
  if (hit) return hit;
  const SEG = 72, RINGS = 6;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= RINGS; i++) {
    const f = i / RINGS;
    for (let j = 0; j <= SEG; j++) {
      const a = (j / SEG) * Math.PI * 2;
      const x = Math.cos(a) * r * f, y = Math.sin(a) * r * f;
      pos.push(x, y, 0.012 * r * (1 - f * f));
      uv.push(0.5 + x / (2 * r), 0.5 + y / (2 * r));
    }
  }
  for (let i = 0; i < RINGS; i++) for (let j = 0; j < SEG; j++) {
    const a = i * (SEG + 1) + j, b = a + SEG + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  _microGeo.set(r, g);
  return g;
}

/** Một tấm tròn thị kính duy nhất (dùng chung b11_m03/b11_m05). */
export const MicroscopePlate: React.FC<{
  p?: [number, number, number]; r?: number;
  variant?: 'stomata' | 'chloroplasts'; seed?: number;
}> = ({ p = [0, 0, 0], r = 1.12, variant = 'stomata', seed = 33 }) => {
  const key = `${variant}|${seed}`;
  let material = _microMat.get(key);
  if (!material) {
    material = new THREE.MeshPhysicalMaterial({
      map: microscopeTexture(variant, seed),
      roughness: 0.38, metalness: 0, clearcoat: 0.55, clearcoatRoughness: 0.35,
    });
    _microMat.set(key, material);
  }
  return <mesh position={p} geometry={microscopeDiscGeo(r)} material={material} />;
};

/* Giấy cobalt chloride phẳng thật: MỘT tấm mỏng vân sợi, màu xanh->hồng
 * ngay trên cùng tấm (hồng lan từ vùng tiếp xúc lá ở giữa, mép còn xanh
 * khi mới đổi ít; mặt dưới lá hồng gần hết tấm). frac = mức đã đổi màu. */
const _cobaltTex = new Map<number, THREE.Texture>();
const _cobaltGeo = new Map<string, THREE.BufferGeometry>();
const _cobaltMat = new Map<number, THREE.Material>();
function cobaltTexture(frac: number): THREE.Texture {
  const hit = _cobaltTex.get(frac);
  if (hit) return hit;
  const S = 512;
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const ctx = cv.getContext('2d')!;
  const rnd = rngSeed(8181);
  ctx.fillStyle = '#2456c8'; // cobalt chloride khô: xanh
  ctx.fillRect(0, 0, S, S);
  const pinkR = S * (0.16 + frac * 0.62);
  const g = ctx.createRadialGradient(S / 2, S / 2, 8, S / 2, S / 2, pinkR);
  g.addColorStop(0, frac > 0.7 ? '#e7549b' : '#f2a7c6');
  g.addColorStop(0.72, frac > 0.7 ? '#ef7fb2' : '#e9b7d2');
  g.addColorStop(1, 'rgba(36,86,200,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  // vân sợi giấy phủ trên cả hai vùng màu
  for (let i = 0; i < 2600; i++) {
    ctx.strokeStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.20)' : 'rgba(20,30,70,0.16)';
    ctx.lineWidth = 1;
    const x = rnd() * S, y = rnd() * S, a = rnd() * Math.PI;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * 10, y + Math.sin(a) * 10); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  _cobaltTex.set(frac, tex);
  return tex;
}
const CobaltPaper: React.FC<{
  p: [number, number, number]; rot?: [number, number, number];
  w?: number; h?: number; frac: number;
}> = ({ p, rot, w = 0.95, h = 0.72, frac }) => {
  const gKey = `${w}|${h}`;
  let geometry = _cobaltGeo.get(gKey);
  if (!geometry) {
    const r = 0.035, x = -w / 2, y = -h / 2;
    const sh = new THREE.Shape();
    sh.moveTo(x + r, y); sh.lineTo(x + w - r, y); sh.quadraticCurveTo(x + w, y, x + w, y + r);
    sh.lineTo(x + w, y + h - r); sh.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    sh.lineTo(x + r, y + h); sh.quadraticCurveTo(x, y + h, x, y + h - r);
    sh.lineTo(x, y + r); sh.quadraticCurveTo(x, y, x + r, y);
    geometry = new THREE.ExtrudeGeometry(sh, {
      depth: 0.016, bevelEnabled: true, bevelThickness: 0.004,
      bevelSize: 0.004, bevelSegments: 1, curveSegments: 6,
    });
    geometry.translate(0, 0, -0.008);
    const posA = geometry.attributes.position as THREE.BufferAttribute;
    const uvA = new Float32Array(posA.count * 2);
    for (let i = 0; i < posA.count; i++) {
      uvA[i * 2] = posA.getX(i) / w + 0.5;
      uvA[i * 2 + 1] = posA.getY(i) / h + 0.5;
    }
    geometry.setAttribute('uv', new THREE.BufferAttribute(uvA, 2));
    _cobaltGeo.set(gKey, geometry);
  }
  let material = _cobaltMat.get(frac);
  if (!material) {
    material = new THREE.MeshPhysicalMaterial({
      map: cobaltTexture(frac), roughness: 0.92, metalness: 0,
      side: THREE.DoubleSide, sheen: 0.35, sheenRoughness: 0.9,
    });
    _cobaltMat.set(frac, material);
  }
  return <mesh position={p} rotation={rot} geometry={geometry} material={material} />;
};


const parts: ModelDef['parts'] = [
  { id: 'tube_leaf', nameVi: 'Ống cây nguyên lá', nameEn: 'Tube with leafy plant', ipa: '/ˈtjuːb wɪð ˈliːfi plɑːnt/', color: '#16a34a', stages: [0], descVi: 'Mực nước giảm nhiều nhất: thoát hơi nước qua lá tạo nhu cầu và lực kéo, rễ hút nhiều nước.', descEn: 'Water level falls most: transpiration drives strong root absorption.' },
  { id: 'tube_noleaf', nameVi: 'Ống cây ngắt hết lá', nameEn: 'Tube with leafless plant', ipa: '/ˈtjuːb wɪð ˈliːflɪs plɑːnt/', color: '#84cc16', stages: [0], descVi: 'Mực nước giảm ít hơn: không thoát hơi nước qua lá nên nhu cầu nước và lực kéo giảm.', descEn: 'Water level falls less without transpiring leaves.' },
  { id: 'control_tube', nameVi: 'Ống đối chứng (không cây)', nameEn: 'Control tube (no plant)', ipa: '/kənˈtrəʊl tjuːb/', color: '#64748b', stages: [0], descVi: 'Mực nước không đổi, chứng minh mực nước giảm ở ống có cây là do rễ hút, không phải do bay hơi.', descEn: 'Level unchanged, proving the fall in plant tubes is due to root absorption.' },
  { id: 'oil_layer', nameVi: 'Lớp dầu ngăn bay hơi', nameEn: 'Oil layer preventing evaporation', ipa: '/ˈɔɪl ˈleɪə prɪˈventɪŋ ɪˌvæpəˈreɪʃən/', color: '#f59e0b', stages: [0], descVi: 'Nhỏ 1 giọt dầu vào mỗi ống, lớp dầu phủ bề mặt nước ngăn bay hơi tự nhiên.', descEn: 'A drop of oil covers the water surface and prevents evaporation.' },
  { id: 'dye_flower', nameVi: 'Cành hoa trắng trong dung dịch màu', nameEn: 'White flower in dye solution', ipa: '/ˈwaɪt ˈflaʊə ɪn ˈdaɪ səˈluːʃn/', color: '#db2777', stages: [1], descVi: 'Dung dịch màu theo dòng mạch gỗ lên thân, nhuộm bó mạch và cánh hoa qua đêm.', descEn: 'Dye travels up the xylem, staining vascular bundles and petals.' },
  { id: 'xylem_dots', nameVi: 'Chấm màu bó mạch gỗ', nameEn: 'Coloured xylem bundles', ipa: '/ˈkʌləd ˈzaɪləm ˈbʌndlz/', color: '#dc2626', stages: [1], descVi: 'Mặt cắt cành có các chấm tròn nhuộm màu đậm là các bó mạch gỗ dẫn nước.', descEn: 'Coloured dots on the cut stem are the water-conducting xylem bundles.' },
  { id: 'control_flower', nameVi: 'Cành đối chứng (nước thường)', nameEn: 'Control flower (plain water)', ipa: '/kənˈtrəʊl ˈflaʊə/', color: '#94a3b8', stages: [1], descVi: 'Cành cắm nước thường không đổi màu mặt cắt và cánh hoa.', descEn: 'The flower in plain water shows no colour change.' },
  { id: 'cobalt_paper', nameVi: 'Giấy cobalt chloride', nameEn: 'Cobalt chloride paper', ipa: '/ˈkəʊbɒlt ˈklɔːraɪd/', color: '#2563eb', stages: [2], descVi: 'Giấy khô màu xanh, gặp hơi nước chuyển hồng; mặt dưới lá đổi màu nhanh, đậm hơn vì nhiều khí khổng.', descEn: 'Dry paper is blue and turns pink with water vapour, faster under the leaf.' },
  { id: 'leaf_surfaces', nameVi: 'Mặt trên – mặt dưới lá', nameEn: 'Upper and lower leaf surfaces', ipa: '/ˈʌpə ənd ˈləʊə ˈliːf ˈsɜːfɪsɪz/', color: '#22c55e', stages: [2], descVi: 'Khí khổng tập trung ở mặt dưới lá nên thoát hơi nước mạnh hơn mặt trên.', descEn: 'Stomata are concentrated on the lower surface, so transpiration is stronger there.' },
  { id: 'stomata_view', nameVi: 'Khí khổng dưới kính hiển vi', nameEn: 'Stomata under the microscope', ipa: '/ˈstəʊmətə ˈʌndə ðə ˈmaɪkrəskəʊp/', color: '#0f766e', stages: [2], descVi: 'Biểu bì mặt dưới lá thài lài tía: mỗi khí khổng gồm hai tế bào bảo vệ hình hạt đậu chứa lục lạp, giữa là khe.', descEn: 'Each stoma has two bean-shaped guard cells with chloroplasts and a pore between.' },
  { id: 'hydroponics', nameVi: 'Thuỷ canh', nameEn: 'Hydroponics', ipa: '/ˌhaɪdrəˈpɒnɪks/', color: '#0284c7', stages: [3], descVi: 'Rễ ngập trong dung dịch dinh dưỡng đủ khoáng thiết yếu; sục khí cung cấp O₂ cho rễ hô hấp tạo ATP.', descEn: 'Roots in nutrient solution with aeration supplying oxygen for root respiration.' },
  { id: 'aeroponics', nameVi: 'Khí canh', nameEn: 'Aeroponics', ipa: '/ˌeərəˈpɒnɪks/', color: '#0d9488', stages: [3], descVi: 'Rễ treo trong không khí, dung dịch dinh dưỡng phun sương mịn trực tiếp vào rễ; rễ đủ dinh dưỡng và O₂, tiết kiệm nước.', descEn: 'Roots hang in air and are sprayed with nutrient mist, saving water.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* Cảnh 0: hút nước ở rễ – ba ống nghiệm */}
      <Damp exact s={w(0)}>
        <Part id="tube_leaf">
          <GlassTube p={[-2.55, -0.55, 0]} waterY={-0.75} oil />
          <SeedlingReal p={[-2.55, 0.95, 0]} leaves rootLen={1.8} rootSpread={0.3} box={{ r: 0.33, y: -2.72 }} />
          <Tag show={stage === 0} p={[-2.55, -2.5, 0]} tone="emerald">Mực nước giảm nhiều nhất</Tag>
        </Part>
        <Part id="tube_noleaf">
          <GlassTube p={[0, -0.55, 0]} waterY={-0.1} oil />
          <SeedlingReal p={[0, 0.95, 0]} leaves={false} rootLen={1.8} rootSpread={0.3} seed={29} box={{ r: 0.33, y: -2.72 }} />
          <Tag show={stage === 0} p={[0, -2.5, 0]} tone="amber">Giảm ít hơn</Tag>
        </Part>
        <Part id="control_tube">
          <GlassTube p={[2.55, -0.55, 0]} waterY={0.55} oil />
          <Tag show={stage === 0} p={[2.55, -2.5, 0]} tone="slate">Đối chứng: không đổi</Tag>
        </Part>
        <Part id="oil_layer">
          <Arrow a={[-3.55, 0.35, 0.4]} b={[-2.92, -1.18, 0.4]} c="#f59e0b" r={0.04} />
          <Tag show={stage === 0} p={[-3.55, 0.85, 0]} tone="amber">Giọt dầu ngăn bay hơi</Tag>
        </Part>
        <Tag show={stage === 0} p={[1.55, 0.95, 0]} tone="rose">Vạch mực nước ban đầu</Tag>
        <Flow path={[[-2.05, 2.15, 0.45], [-1.8, 2.6, 0.45], [-1.6, 2.95, 0.4]]} n={3} c="#38bdf8" r={0.06} speed={0.5} />
        <Tag show={stage === 0} p={[-1.1, 2.8, 0]} tone="sky">Thoát hơi nước qua lá</Tag>
      </Damp>

      {/* Cảnh 1: vận chuyển nước ở thân – hoa đổi màu */}
      <Damp exact s={w(1)}>
        <Part id="dye_flower">
          <GlassBeaker p={[-2.65, -1.55, 0]} liquidC="#e11d48" s={1.15} />
          <StemReal p={[-2.65, -1.3, 0.05]} h={2.4} r={0.05} nodes={2} green />
          <LeafReal p={[-2.62, -0.1, 0.12]} rot={[0.1, 0.3, 2.8]} s={0.5} len={1.6} wid={0.8} variant={0} droop={0.32} petiole={0.24} />
          <RealFlower p={[-2.65, 1.32, 0.18]} rot={[-0.38, 0, 0]} scale={1.25} c="#f472b6" c2="#fbcfe8" petals={20} stem={false} />
          <GlassBeaker p={[0, -1.55, 0]} liquidC="#2563eb" s={1.15} />
          <StemReal p={[0, -1.3, 0.05]} h={2.4} r={0.05} nodes={2} green />
          <LeafReal p={[0.03, 0.15, 0.12]} rot={[-0.08, -0.4, 0.45]} s={0.46} len={1.6} wid={0.8} variant={1} droop={0.36} petiole={0.22} />
          <RealFlower p={[0, 1.32, 0.18]} rot={[-0.38, 0, 0.4]} scale={1.25} c="#60a5fa" c2="#dbeafe" petals={20} stem={false} />
          <Flow path={[[-2.65, -1.25, 0.45], [-2.58, -0.3, 0.45], [-2.65, 0.85, 0.45]]} n={4} c="#f43f5e" r={0.06} speed={0.45} />
          <Flow path={[[0, -1.25, 0.45], [0.07, -0.3, 0.45], [0, 0.85, 0.45]]} n={4} c="#3b82f6" r={0.06} speed={0.45} offset={0.3} />
          <Tag show={stage === 1} p={[-1.32, -2.65, 0]} tone="rose">Cánh hoa nhuộm màu dung dịch</Tag>
        </Part>
        <Part id="control_flower">
          <GlassBeaker p={[2.65, -1.55, 0]} liquidC="#bae6fd" s={1.15} />
          <StemReal p={[2.65, -1.3, 0.05]} h={2.4} r={0.05} nodes={2} green />
          <LeafReal p={[2.68, -0.05, 0.12]} rot={[0.1, 0.3, 2.8]} s={0.5} len={1.6} wid={0.8} variant={2} droop={0.32} petiole={0.24} />
          <RealFlower p={[2.65, 1.32, 0.18]} rot={[-0.38, 0, 0.8]} scale={1.25} c="#ffffff" c2="#f1f5f9" petals={20} stem={false} />
          <Tag show={stage === 1} p={[2.65, -2.65, 0]} tone="slate">Đối chứng nước thường</Tag>
        </Part>
        <Part id="xylem_dots">
          <StemCutDisc p={[-3.55, 2.15, 0.5]} dyeC="#e11d48" />
          <StemCutDisc p={[1.15, 2.3, 0.5]} dyeC="#2563eb" />
          <Tag show={stage === 1} p={[-1.2, 2.75, 0]} tone="rose">Mặt cắt cành: chấm màu = bó mạch gỗ</Tag>
        </Part>
      </Damp>

      {/* Cảnh 2: giấy cobalt chloride + khí khổng */}
      <Damp exact s={w(2)}>
        <Part id="leaf_surfaces">
          <LeafReal p={[-3.05, -0.55, 0]} rot={[-0.35, 0.15, 0.5]} s={1.55} len={2.1} wid={1.25} variant={1} droop={0.22} />
        </Part>
        <Part id="cobalt_paper">
          {/* mỗi mặt lá MỘT tấm giấy cobalt phẳng: mặt trên mới ửng hồng
              ở giữa, mép còn xanh; mặt dưới hồng gần hết tấm */}
          <CobaltPaper p={[-2.3, 0.95, 0.58]} rot={[0, 0, -0.22]} frac={0.32} />
          <CobaltPaper p={[-0.95, -0.85, 0.58]} rot={[0, 0, -0.22]} frac={0.92} />
          <Rod a={[-2.3, 1.5, 0.6]} b={[-2.26, 1.18, 0.6]} r={0.045} c="#94a3b8" />
          <Rod a={[-0.95, -0.3, 0.6]} b={[-0.92, -0.62, 0.6]} r={0.045} c="#94a3b8" />
          <Tag show={stage === 2} p={[-2.6, 2.05, 0]} tone="sky">Mặt trên: xanh → hồng chậm</Tag>
          <Tag show={stage === 2} p={[-0.95, -1.85, 0]} tone="rose">Mặt dưới: hồng nhanh, đậm</Tag>
          <Flow path={[[-0.95, -0.4, 0.7], [-0.8, 0.2, 0.75], [-0.65, 0.8, 0.7]]} n={3} c="#7dd3fc" r={0.06} speed={0.5} />
        </Part>
        <Part id="stomata_view">
          <MicroscopePlate p={[2.35, 0.35, 0.12]} r={1.12} variant="stomata" seed={33} />
          <Tag show={stage === 2} p={[2.35, -1.35, 0]} tone="emerald">Biểu bì mặt dưới lá · 40×</Tag>
        </Part>
      </Damp>

      {/* Cảnh 3: thuỷ canh – khí canh */}
      <Damp exact s={w(3)}>
        <Part id="hydroponics">
          <HydroTank p={[-2.1, -1.15, 0]} />
          <SeedlingReal p={[-2.1, 0.32, 0]} leaves rootLen={1.35} rootSpread={0.72} seed={41} box={{ r: 0.86, y: -2.2 }} />
          {[-0.45, -0.15, 0.18, 0.45].map((dx, i) => (
            <Flow key={i} path={[[-2.1 + dx, -1.85, 0.55], [-2.05 + dx, -1.25, 0.6], [-2.12 + dx, -0.7, 0.55]]} n={3} c="#e0f2fe" r={0.055} speed={0.55} offset={i * 0.25} />
          ))}
          <Tag show={stage === 3} p={[-2.1, -2.6, 0]} tone="sky">Dung dịch dinh dưỡng · sục khí O₂</Tag>
        </Part>
        <Part id="aeroponics">
          {/* buồng khí canh kín: nắp có lỗ trồng, vòi phun sương, bể chứa tách
              rời phía dưới — rễ treo trong buồng, không chạm nước bể */}
          <AeroChamber p={[2.1, -0.55, 0]} />
          <SeedlingReal p={[2.1, 0.62, 0.15]} leaves rootLen={1.25} rootSpread={0.8} seed={43} />
          <MistCloud p={[2.1, -0.72, 0.1]} s={1.05} />
          {[-1, 1].map((side, i) => (
            <Flow key={i} path={[[2.1 + side * 0.82, -0.28, 0.5], [2.1 + side * 0.42, -0.62, 0.55], [2.1 + side * 0.12, -0.95, 0.5]]}
              n={3} c="#5eead4" r={0.045} speed={0.6} offset={i * 0.35} />
          ))}
          <Tag show={stage === 3} p={[2.1, -2.6, 0]} tone="emerald">Phun sương dinh dưỡng vào rễ</Tag>
        </Part>
        <Tag show={stage === 3} p={[0, 2.75, 0]} tone="amber">Tưới đủ lượng · đúng lúc · tránh ngập úng</Tag>
      </Damp>

      <Label id="tube_leaf" p={[-3.15, 3.05, 0]} anchor={[-2.75, 2.05, 0.3]} />
      <Label id="tube_noleaf" p={[0.15, 2.15, 0]} anchor={[0, 1.6, 0.3]} />
      <Label id="control_tube" p={[2.55, 1.85, 0]} anchor={[2.55, 0.85, 0.3]} />
      <Label id="oil_layer" p={[-3.75, -0.35, 0]} anchor={[-2.92, -1.24, 0.45]} onlySelected />
      <Label id="dye_flower" p={[-2.65, 2.85, 0]} anchor={[-2.65, 1.75, 0.4]} />
      <Label id="xylem_dots" p={[2.95, 2.9, 0]} anchor={[1.32, 2.42, 0.6]} />
      <Label id="control_flower" p={[3.55, 1.15, 0]} anchor={[2.9, 1.5, 0.4]} onlySelected />
      <Label id="cobalt_paper" p={[-2.35, 2.75, 0]} anchor={[-2.15, 1.05, 0.6]} />
      <Label id="leaf_surfaces" p={[-3.7, -1.7, 0]} anchor={[-3.25, -0.75, 0.4]} onlySelected />
      <Label id="stomata_view" p={[2.35, 2.2, 0]} anchor={[2.7, 1.42, 0.35]} />
      <Label id="hydroponics" p={[-2.75, 2.9, 0]} anchor={[-2.35, 2.0, 0.4]} />
      <Label id="aeroponics" p={[2.75, 2.9, 0]} anchor={[2.35, 2.2, 0.4]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m03_water_minerals_lab',
  titleVi: 'Thực hành: Trao đổi nước và khoáng ở thực vật',
  titleEn: 'Practical: Water and Mineral Exchange in Plants',
  source: 'SGK Sinh học 11 KNTT – Bài 3',
  parts,
  stages: [
    { titleVi: 'Chứng minh sự hút nước ở rễ', titleEn: 'Proving root water absorption', descVi: 'Ba ống nghiệm có giọt dầu ngăn bay hơi: cây nguyên lá mực nước giảm nhiều nhất, cây ngắt lá giảm ít, đối chứng không đổi.', descEn: 'Three tubes with an oil drop: leafy plant level falls most, leafless less, control unchanged.' },
    { titleVi: 'Chứng minh vận chuyển nước ở thân', titleEn: 'Proving water transport in the stem', descVi: 'Cành hoa trắng cắm dung dịch màu: mặt cắt có chấm màu bó mạch gỗ, cánh hoa nhuộm màu; đối chứng nước thường không đổi.', descEn: 'White flowers in dye: coloured xylem dots on the cut stem and dyed petals; plain-water control unchanged.' },
    { titleVi: 'Thoát hơi nước và khí khổng', titleEn: 'Transpiration and stomata', descVi: 'Giấy cobalt chloride xanh chuyển hồng, nhanh hơn ở mặt dưới lá; quan sát khí khổng ở biểu bì mặt dưới lá thài lài tía.', descEn: 'Cobalt chloride paper turns from blue to pink, faster under the leaf; stomata seen in lower epidermis.' },
    { titleVi: 'Thuỷ canh và khí canh', titleEn: 'Hydroponics and aeroponics', descVi: 'Thuỷ canh: rễ trong dung dịch dinh dưỡng có sục khí; khí canh: rễ trong không khí, phun sương dinh dưỡng.', descEn: 'Hydroponics: roots in aerated nutrient solution; aeroponics: roots in air sprayed with nutrient mist.' },
  ],
  Scene,
  camera: [0, 0.35, 9.8],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
};
export default def;
