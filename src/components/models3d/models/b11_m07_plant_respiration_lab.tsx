import React from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, Ball, Flow, Tag, Arrow, Damp, Rod, kf } from '../engine';
import { Mol, V3 } from './b11_shared';
import { RealSeed, ThermometerReal } from '../kits/nature';
import { PlantReal, SoilBlock } from '../kits/plant';

const parts: ModelDef['parts'] = [
  { id: 'soaking', nameVi: 'Ngâm hạt nước ấm khoảng 40 °C', nameEn: 'Soaking seeds in warm water', ipa: '/ˈsəʊkɪŋ ˈsiːdz ɪn ˈwɔːm ˈwɔːtə/', color: '#f59e0b', stages: [0], descVi: 'Khoảng 5 g hạt chắc ngâm nước ấm khoảng 40 °C trong khoảng 2 giờ: hạt hút nước nhanh, vỏ mềm, enzyme hoạt hoá.', descEn: 'About 5 g of seeds soaked in warm water at about 40 °C for about 2 hours.' },
  { id: 'petri_seeds', nameVi: 'Ủ hạt nảy mầm trên đĩa petri', nameEn: 'Germinating seeds on a petri dish', ipa: '/ˈdʒɜːmɪneɪtɪŋ ˈsiːdz ˌɒn ə ˈpetri ˈdɪʃ/', color: '#16a34a', stages: [0], descVi: 'Rải hạt vào đĩa petri lót giấy thấm ẩm, phủ giấy thấm ướt, đậy nắp, để 30–35 °C trong 1–2 ngày.', descEn: 'Seeds on moist filter paper in a petri dish at 30–35 °C for 1–2 days.' },
  { id: 'jar_a', nameVi: 'Chuông A (có hạt nảy mầm)', nameEn: 'Bell jar A (with seeds)', ipa: '/ˈbel ˈdʒɑː ˈeɪ wɪð ˈsiːdz/', color: '#dc2626', stages: [1], descVi: 'Chuông A chứa đĩa hạt nảy mầm và một cốc nước vôi trong, để khoảng 1 giờ.', descEn: 'Jar A contains germinating seeds and a cup of limewater for about 1 hour.' },
  { id: 'jar_b', nameVi: 'Chuông B đối chứng', nameEn: 'Control bell jar B', ipa: '/kənˈtrəʊl ˈbel ˈdʒɑː ˈbiː/', color: '#64748b', stages: [1], descVi: 'Chuông B chỉ chứa cốc nước vôi trong, không có hạt, làm đối chứng loại trừ CO₂ sẵn trong không khí.', descEn: 'Jar B contains limewater only, as a control.' },
  { id: 'limewater', nameVi: 'Cốc nước vôi trong', nameEn: 'Cup of limewater', ipa: '/ˈkʌp ɒv ˈlaɪmwɔːtə/', color: '#38bdf8', stages: [1], descVi: 'Nước vôi trong hấp thụ CO₂ tạo kết tủa CaCO₃: CO₂ + Ca(OH)₂ → CaCO₃↓ + H₂O.', descEn: 'Limewater absorbs CO₂ and forms a calcium carbonate precipitate.' },
  { id: 'cloudy_limewater', nameVi: 'Nước vôi chuông A bị đục', nameEn: 'Cloudy limewater in jar A', ipa: '/ˈklaʊdi ˈlaɪmwɔːtə ɪn ˈdʒɑː ə/', color: '#f43f5e', stages: [2], descVi: 'Sau khoảng 1 giờ, bề mặt cốc nước vôi chuông A xuất hiện váng đục kết tủa trắng CaCO₃.', descEn: 'After about 1 hour, a white cloudy film of CaCO₃ appears in jar A.' },
  { id: 'clear_control', nameVi: 'Nước vôi đối chứng vẫn trong', nameEn: 'Clear control limewater', ipa: '/ˈklɪə kənˈtrəʊl ˈlaɪmwɔːtə/', color: '#0284c7', stages: [2], descVi: 'Cốc nước vôi chuông B vẫn trong vì không có nguồn CO₂.', descEn: 'Limewater in jar B stays clear with no source of CO₂.' },
  { id: 'co2_release', nameVi: 'CO₂ từ hô hấp của hạt', nameEn: 'CO₂ from seed respiration', ipa: '/ˌsiː əʊ ˈtuː frɒm ˈsiːd ˌrespəˈreɪʃn/', color: '#475569', stages: [2, 3], descVi: 'Hạt nảy mầm hô hấp mạnh, phân giải chất dự trữ, hấp thụ O₂ và thải CO₂ làm đục nước vôi.', descEn: 'Germinating seeds respire strongly, taking in O₂ and releasing CO₂.' },
  { id: 'germinating_seed', nameVi: 'Hạt nảy mầm hô hấp mạnh', nameEn: 'Strongly respiring germinating seed', ipa: '/ˈstrɒŋli rɪˈspaɪərɪŋ ˈdʒɜːmɪneɪtɪŋ ˈsiːd/', color: '#d97706', stages: [3], descVi: 'Hạt nảy mầm phân giải chất dự trữ nuôi phôi nên hô hấp rất mạnh, thải nhiều CO₂ trong thời gian ngắn.', descEn: 'Germinating seeds break down reserves to feed the embryo and respire strongly.' },
  { id: 'embryo', nameVi: 'Phôi hạt (rễ mầm, chồi mầm)', nameEn: 'Seed embryo', ipa: '/ˈsiːd ˈembriəʊ/', color: '#22c55e', stages: [3], descVi: 'Rễ mầm và chồi mầm sinh trưởng nhờ năng lượng ATP và chất dinh dưỡng từ chất dự trữ của hạt.', descEn: 'The young root and shoot grow using ATP and nutrients from seed reserves.' },
  { id: 'why_not_plant', nameVi: 'Vì sao không dùng cây xanh?', nameEn: 'Why not use a green plant?', ipa: '/ˌwaɪ ˌnɒt ˈjuːz ə ˈɡriːn plɑːnt/', color: '#0f766e', stages: [3], descVi: 'Cây xanh quang hợp hấp thụ CO₂ khi có sáng làm nhiễu kết quả và cồng kềnh khó bố trí trong chuông.', descEn: 'A green plant would absorb CO₂ in photosynthesis and is bulky under a bell jar.' },
];

/* Thủy tinh phòng thí nghiệm tự dựng bằng lathe (thành có độ dày, miệng
 * loe, đáy dày) — geometry/material cache cấp module dùng chung mọi bản
 * giai đoạn preload, chuyển cảnh không tạo mới. */
const _glassGeo = new Map<string, THREE.BufferGeometry>();
function lathe(key: string, profile: [number, number][], seg = 56, phiStart = 0, phiLength = Math.PI * 2): THREE.BufferGeometry {
  let g = _glassGeo.get(key);
  if (!g) {
    g = new THREE.LatheGeometry(
      profile.map(([r, y]) => new THREE.Vector2(Math.max(0.012, r), y)), seg, phiStart, phiLength);
    _glassGeo.set(key, g);
  }
  return g;
}
/** Vành miệng/đế thủy tinh cuộn tròn (profile vòng kín quay quanh trục) */
function rimRing(key: string, r: number, y: number, tube: number): THREE.BufferGeometry {
  let g = _glassGeo.get(key);
  if (g) return g;
  const profile: [number, number][] = [];
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    profile.push([r + Math.cos(a) * tube, y + Math.sin(a) * tube]);
  }
  g = lathe(key, profile);
  return g;
}
/** Hash xác định 0..1 để rải hạt kết tủa/bọt giống nhau mọi lần dựng */
const hash01 = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
interface Grain { p: V3; r: number; sy?: number }
/** Gộp nhiều hạt nhỏ (kết tủa lắng/lơ lửng) thành một geometry duy nhất */
function grainGeo(key: string, items: Grain[]): THREE.BufferGeometry {
  let g = _glassGeo.get(key);
  if (g) return g;
  const verts: V3[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const faces = [[0, 2, 4], [4, 2, 1], [1, 2, 5], [5, 2, 0], [4, 3, 0], [1, 3, 4], [5, 3, 1], [0, 3, 5]];
  const pos: number[] = [], idx: number[] = [];
  items.forEach((it, n) => {
    const a = hash01(n * 3 + 1) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
    const base = pos.length / 3;
    for (const [vx, vy, vz] of verts) {
      pos.push(
        it.p[0] + (vx * ca + vz * sa) * it.r,
        it.p[1] + vy * it.r * (it.sy ?? 0.72),
        it.p[2] + (-vx * sa + vz * ca) * it.r,
      );
    }
    for (const f of faces) idx.push(base + f[0], base + f[1], base + f[2]);
  });
  g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  _glassGeo.set(key, g);
  return g;
}
/** Gộp các bọt khí tròn nhỏ thành một geometry duy nhất */
function bubbleGeo(key: string, items: Grain[]): THREE.BufferGeometry {
  let g = _glassGeo.get(key);
  if (g) return g;
  const base = new THREE.IcosahedronGeometry(1, 1);
  const bp = base.attributes.position as THREE.BufferAttribute;
  const bn = base.attributes.normal as THREE.BufferAttribute;
  const bi = base.index as THREE.BufferAttribute | null; // Icosahedron không index
  const pos: number[] = [], nor: number[] = [], idx: number[] = [];
  for (const it of items) {
    const off = pos.length / 3;
    for (let i = 0; i < bp.count; i++) {
      pos.push(it.p[0] + bp.getX(i) * it.r, it.p[1] + bp.getY(i) * it.r * (it.sy ?? 1), it.p[2] + bp.getZ(i) * it.r);
      nor.push(bn.getX(i), bn.getY(i), bn.getZ(i));
    }
    if (bi) { for (let i = 0; i < bi.count; i++) idx.push(off + bi.getX(i)); }
    else { for (let i = 0; i < bp.count; i++) idx.push(off + i); }
  }
  g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  _glassGeo.set(key, g);
  return g;
}
/** Đĩa gợn sóng tự dựng (mặt nước, giấy thấm, váng kết tủa, huy hiệu) */
function wavyDisc(key: string, r: number, wobble = 0.015): THREE.BufferGeometry {
  let g = _glassGeo.get(key);
  if (g) return g;
  const NR = 9, NS = 40;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= NR; i++) {
    const rr = (i / NR) * r;
    for (let j = 0; j <= NS; j++) {
      const a = (j / NS) * Math.PI * 2;
      const edge = i === NR ? 1 + 0.025 * Math.sin(a * 7 + 1.2) : 1;
      pos.push(Math.cos(a) * rr * edge, wobble * Math.sin(a * 5 + rr * 10) * (rr / r), Math.sin(a) * rr * edge);
      uv.push(0.5 + Math.cos(a) * rr / (2 * r), 0.5 + Math.sin(a) * rr / (2 * r));
    }
  }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) {
    const a = i * (NS + 1) + j, b = a + NS + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  _glassGeo.set(key, g);
  return g;
}
/* Thành thủy tinh: trong suốt thật (thấy rõ vật bên trong), độ dày đọc
 * được nhờ profile hai mặt + vành miệng/đế đậm hơn + vệt sáng dọc thành. */
const glassMat = new THREE.MeshPhysicalMaterial({
  color: '#d9f2fe', transparent: true, opacity: 0.19, roughness: 0.06, metalness: 0,
  clearcoat: 1, clearcoatRoughness: 0.08, ior: 1.5, side: THREE.DoubleSide,
  depthWrite: false, envMapIntensity: 1.5,
});
const glassEdgeMat = new THREE.MeshPhysicalMaterial({
  color: '#a8dcf2', transparent: true, opacity: 0.66, roughness: 0.16, metalness: 0,
  clearcoat: 1, clearcoatRoughness: 0.1, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.4,
});
const glassBaseMat = new THREE.MeshPhysicalMaterial({
  color: '#bfe9fa', transparent: true, opacity: 0.5, roughness: 0.22, metalness: 0,
  clearcoat: 0.9, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.2,
});
const glassShineMat = new THREE.MeshPhysicalMaterial({
  color: '#ffffff', transparent: true, opacity: 0.34, roughness: 0.05, metalness: 0,
  side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.6,
});
const waterMat = new THREE.MeshPhysicalMaterial({
  color: '#38bdf8', transparent: true, opacity: 0.38, roughness: 0.14, metalness: 0,
  clearcoat: 0.9, side: THREE.DoubleSide, depthWrite: false,
});
const dropletMat = new THREE.MeshPhysicalMaterial({
  color: '#bae6fd', transparent: true, opacity: 0.72, roughness: 0.08, metalness: 0,
  clearcoat: 1, depthWrite: false,
});
/* Nước vôi đối chứng: trong veo, chỉ hơi ánh xanh, nhìn xuyên tới đáy cốc */
const limeClearMat = new THREE.MeshPhysicalMaterial({
  color: '#e8f6fd', transparent: true, opacity: 0.34, roughness: 0.16, metalness: 0,
  clearcoat: 0.8, side: THREE.DoubleSide, depthWrite: false,
});
/* Nước vôi chuông A: trắng sữa đục, nhám mờ — hạt kết tủa vẽ riêng bên trong */
const limeCloudyMat = new THREE.MeshPhysicalMaterial({
  color: '#eef2f4', transparent: true, opacity: 0.86, roughness: 0.92, metalness: 0,
  side: THREE.DoubleSide, depthWrite: false,
});
const filmMat = new THREE.MeshPhysicalMaterial({
  color: '#ffffff', transparent: true, opacity: 0.97, roughness: 0.88, metalness: 0,
  side: THREE.DoubleSide, depthWrite: false,
});
const sedimentMat = new THREE.MeshPhysicalMaterial({
  color: '#f7fafc', roughness: 1, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.5,
});
const precipMat = new THREE.MeshPhysicalMaterial({
  color: '#ffffff', roughness: 0.95, metalness: 0, envMapIntensity: 0.55,
});
const bubbleMat = new THREE.MeshPhysicalMaterial({
  color: '#e0f2fe', transparent: true, opacity: 0.6, roughness: 0.08, metalness: 0,
  clearcoat: 1, depthWrite: false, envMapIntensity: 1.5,
});
const paperMat = new THREE.MeshPhysicalMaterial({
  color: '#fdf6d8', roughness: 0.94, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.55,
});
const dampPaperMat = new THREE.MeshPhysicalMaterial({
  color: '#f3e9bd', transparent: true, opacity: 0.55, roughness: 0.35, metalness: 0,
  clearcoat: 0.7, side: THREE.DoubleSide, depthWrite: false,
});
const benchMat = new THREE.MeshPhysicalMaterial({
  color: '#e7e5e4', roughness: 0.7, metalness: 0, clearcoat: 0.1, envMapIntensity: 0.6,
});

/** Hạt đậu thật (kit nature): vỏ, rốn hạt, rễ mầm + chồi mầm */
const Seed: React.FC<{ p?: V3; s?: number; sprout?: boolean; rot?: V3; c?: string; c2?: string }> = (
  { p = [0, 0, 0], s = 1, sprout, rot, c, c2 },
) => <RealSeed p={p} s={s} sprout={sprout} rot={rot} c={c} c2={c2} />;

/** Chuông thủy tinh úp: profile hai mặt (thành dày ~0,08), vành đế mài phẳng,
 *  núm cầm đặc, vệt sáng dọc thành — nhìn xuyên thấy đĩa hạt + cốc bên trong */
const BellJar: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <mesh geometry={lathe('bell-jar', [
      // mặt ngoài: đế → thành → vòm → cổ → núm cầm
      [1.18, -1.62], [1.17, -1.45], [1.12, -0.6], [1.1, 0.25], [1.02, 0.78], [0.84, 1.12],
      [0.56, 1.32], [0.27, 1.42], [0.15, 1.47], [0.13, 1.56], [0.18, 1.65], [0.17, 1.77],
      [0.09, 1.85], [0.02, 1.86],
      // mặt trong quay xuống: độ dày thành/vòm/núm đọc rõ ở mép
      [0.02, 1.78], [0.1, 1.7], [0.11, 1.6], [0.08, 1.52], [0.2, 1.36], [0.49, 1.26],
      [0.77, 1.06], [0.95, 0.72], [1.03, 0.25], [1.05, -0.6], [1.1, -1.45], [1.1, -1.62],
      [1.18, -1.62],
    ])} material={glassMat} renderOrder={6} raycast={() => null} />
    {/* vành đế phẳng mài (mặt tiếp xúc bàn) + gờ cuộn trên vành */}
    <mesh geometry={lathe('bell-flange', [
      [1.04, -1.68], [1.27, -1.68], [1.29, -1.61], [1.21, -1.54], [1.06, -1.56], [1.04, -1.68],
    ])} material={glassBaseMat} renderOrder={6} raycast={() => null} />
    <mesh geometry={rimRing('bell-rim', 1.19, -1.58, 0.045)} material={glassEdgeMat} renderOrder={7} raycast={() => null} />
    <mesh geometry={rimRing('bell-neck', 0.145, 1.52, 0.032)} material={glassEdgeMat} renderOrder={7} raycast={() => null} />
    {/* vệt sáng dọc thành trước-trái và vệt phụ trước-phải */}
    <mesh geometry={lathe('bell-shine', [
      [1.135, -1.35], [1.125, -0.4], [1.105, 0.3], [1.01, 0.82], [0.83, 1.14],
    ], 12, -0.74, 0.27)} material={glassShineMat} renderOrder={8} raycast={() => null} />
    <mesh geometry={lathe('bell-shine2', [
      [1.13, -1.1], [1.12, -0.2], [1.08, 0.55],
    ], 10, 0.52, 0.15)} material={glassShineMat} renderOrder={8} raycast={() => null} />
  </group>
);

/* Hạt kết tủa CaCO₃: lớp lắng dày ở đáy + hạt lơ lửng khắp cột nước,
 * thưa dần lên trên (đang lắng xuống) */
const PRECIP: Grain[] = [
  ...Array.from({ length: 64 }, (_, i) => {
    const a = hash01(i * 7 + 2) * Math.PI * 2, rr = Math.sqrt(hash01(i * 7 + 3)) * 0.32;
    return { p: [Math.cos(a) * rr, -0.345 + hash01(i * 7 + 4) * 0.075, Math.sin(a) * rr] as V3, r: 0.02 + hash01(i * 7 + 5) * 0.024 };
  }),
  ...Array.from({ length: 58 }, (_, i) => {
    const a = hash01(i * 11 + 40) * Math.PI * 2, rr = Math.sqrt(hash01(i * 11 + 41)) * 0.33;
    const y = -0.27 + Math.pow(hash01(i * 11 + 42), 1.7) * 0.38;
    return { p: [Math.cos(a) * rr, y, Math.sin(a) * rr] as V3, r: 0.013 + hash01(i * 11 + 43) * 0.02 };
  }),
];
/* Bọt CO₂ sục lên trong cốc đục: 3 cột bọt, càng lên càng to, lắc nhẹ */
const CO2_BUBBLES: Grain[] = Array.from({ length: 30 }, (_, i) => {
  const col = [[-0.2, 0.14], [0.02, 0.24], [0.22, 0.1]][i % 3];
  const u = Math.floor(i / 3) / 9;
  return {
    p: [col[0] + Math.sin(u * 9 + i) * 0.035, -0.32 + u * 0.46, col[1]] as V3,
    r: 0.02 + u * 0.032 + hash01(i * 5 + 9) * 0.01, sy: 1.12,
  };
});
/* Mảng váng trắng đục loang trên mặt nước vôi (khe hở lộ nước sữa bên dưới) */
const FILM_ISLANDS: [number, number, number][] = [
  [0, 0, 0.33], [-0.26, 0.13, 0.16], [0.24, 0.16, 0.17], [-0.2, -0.2, 0.17],
  [0.26, -0.15, 0.16], [0.02, 0.3, 0.14], [-0.32, -0.04, 0.13], [0.1, -0.29, 0.15],
];

/** Cốc nước vôi: cốc thủy tinh thành/đáy dày, miệng cuộn; đục = nước sữa +
 *  váng mặt + hạt kết tủa lắng + bọt CO₂; đối chứng = trong veo, không bọt */
const LimeCup: React.FC<{ p?: V3; cloudy?: boolean; s?: number }> = ({ p = [0, 0, 0], cloudy, s = 1 }) => (
  <group position={p} scale={s}>
    {/* thân cốc hai mặt: đáy dày 0,09, thành dày ~0,06, miệng loe */}
    <mesh geometry={lathe('lime-cup', [
      [0.02, -0.52], [0.38, -0.52], [0.45, -0.46], [0.5, -0.1], [0.53, 0.4], [0.56, 0.5],
      [0.51, 0.54], [0.47, 0.42], [0.44, -0.08], [0.4, -0.38], [0.34, -0.43], [0.02, -0.43],
    ])} material={glassMat} renderOrder={6} raycast={() => null} />
    <mesh geometry={rimRing('lime-rim', 0.545, 0.52, 0.034)} material={glassEdgeMat} renderOrder={7} raycast={() => null} />
    <mesh geometry={rimRing('lime-foot', 0.42, -0.5, 0.04)} material={glassBaseMat} renderOrder={7} raycast={() => null} />
    <mesh geometry={lathe('lime-shine', [
      [0.485, -0.38], [0.515, 0.05], [0.545, 0.42],
    ], 10, -0.72, 0.26)} material={glassShineMat} renderOrder={8} raycast={() => null} />
    {/* cột dung dịch */}
    <mesh geometry={lathe('lime-liquid', [
      [0.02, -0.42], [0.37, -0.42], [0.43, -0.32], [0.46, 0.13], [0.02, 0.13],
    ])} material={cloudy ? limeCloudyMat : limeClearMat} renderOrder={2} raycast={() => null} />
    {cloudy ? (
      <>
        {/* lớp kết tủa lắng thành gò ở đáy + hạt lắng/lơ lửng */}
        <mesh geometry={lathe('lime-sediment', [
          [0.02, -0.285], [0.17, -0.3], [0.3, -0.335], [0.39, -0.39], [0.4, -0.43], [0.02, -0.43],
        ])} material={sedimentMat} renderOrder={3} raycast={() => null} />
        <mesh geometry={grainGeo('lime-precip', PRECIP)} material={precipMat} renderOrder={3} raycast={() => null} />
        {/* váng trắng đục loang mặt + vành váng bám thành cốc */}
        {FILM_ISLANDS.map(([x, z, r], i) => (
          <mesh key={i} geometry={wavyDisc(`lime-film-${i}`, r, 0.02)} position={[x, 0.155 + (i % 3) * 0.008, z]}
            material={filmMat} renderOrder={4} raycast={() => null} />
        ))}
        <mesh geometry={rimRing('lime-film-edge', 0.445, 0.145, 0.028)} material={filmMat} renderOrder={4} raycast={() => null} />
        {/* bọt CO₂ sục lên + dòng bọt chuyển động phá váng */}
        <mesh geometry={bubbleGeo('lime-bubbles', CO2_BUBBLES)} material={bubbleMat} renderOrder={5} raycast={() => null} />
        <Flow path={[[-0.14, -0.3, 0.26], [-0.02, -0.05, 0.3], [0.06, 0.16, 0.26]]} n={4} c="#e0f2fe" r={0.032} speed={0.55} />
      </>
    ) : (
      <>
        {/* mặt thoáng phẳng trong + gờ khum bám thành, nhìn xuyên xuống đáy */}
        <mesh geometry={wavyDisc('lime-surface', 0.46, 0.005)} position={[0, 0.14, 0]}
          material={limeClearMat} renderOrder={3} raycast={() => null} />
        <mesh geometry={rimRing('lime-meniscus', 0.45, 0.135, 0.016)} material={dropletMat} renderOrder={4} raycast={() => null} />
      </>
    )}
  </group>
);

/** Đĩa petri: đĩa thủy tinh đáy/miệng dày rõ + giấy thấm ẩm ướt + hạt đã
 *  nảy mầm thật (rễ mầm bò trên giấy, chồi mầm nhú lên) */
const PetriSeeds: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <mesh geometry={lathe('petri-dish', [
      [0.02, -0.17], [0.66, -0.17], [0.8, -0.13], [0.87, 0.0], [0.9, 0.13],
      [0.85, 0.18], [0.8, 0.1], [0.76, -0.03], [0.68, -0.08], [0.02, -0.08],
    ])} material={glassMat} renderOrder={6} raycast={() => null} />
    <mesh geometry={rimRing('petri-rim', 0.885, 0.155, 0.034)} material={glassEdgeMat} renderOrder={7} raycast={() => null} />
    <mesh geometry={rimRing('petri-foot', 0.72, -0.16, 0.032)} material={glassBaseMat} renderOrder={7} raycast={() => null} />
    <mesh geometry={lathe('petri-shine', [
      [0.885, -0.06], [0.905, 0.1],
    ], 10, -0.7, 0.3)} material={glassShineMat} renderOrder={8} raycast={() => null} />
    {/* giấy thấm ẩm: lớp giấy + vệt ướt bóng + giọt nước đọng */}
    <mesh geometry={wavyDisc('petri-paper', 0.77, 0.018)} position={[0, -0.045, 0]} material={paperMat} />
    <mesh geometry={wavyDisc('petri-damp', 0.64, 0.01)} position={[0.04, -0.028, 0.03]} material={dampPaperMat} renderOrder={2} raycast={() => null} />
    {[[-0.55, 0.35], [0.5, 0.42], [-0.15, -0.58], [0.58, -0.3], [-0.62, -0.25]].map(([x, z], i) => (
      <Ball key={i} p={[x, -0.015, z]} r={0.032} c="#bae6fd" o={0.72} seg={16} s={[1, 0.45, 1]} />
    ))}
    {/* hạt nằm trên giấy, mầm hướng xen kẽ ra ngoài/trong, không chồng che nhau */}
    {([
      [-0.42, 0.28, 1.18, 0.5], [-0.08, 0.44, -1.22, -0.4], [0.34, 0.3, 1.25, -0.7],
      [-0.38, -0.18, -1.15, 0.8], [0.02, -0.02, 1.12, 1.9], [0.44, -0.22, -1.28, 0.3],
      [-0.02, -0.46, 1.2, -1.6],
    ] as [number, number, number, number][]).map(([x, z, rx, rz], i) => (
      <Seed key={i} p={[x, 0.1, z]} s={0.47} sprout rot={[rx, i * 0.35, rz]} />
    ))}
  </group>
);

/** Nắp đĩa petri thủy tinh (mở hé lệch về sau để thấy hạt bên trong) */
const PetriLid: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    <mesh geometry={lathe('petri-lid', [
      [0.02, 0.17], [0.68, 0.17], [0.86, 0.13], [0.94, 0.0], [0.95, -0.15],
      [0.89, -0.15], [0.88, 0.0], [0.8, 0.07], [0.02, 0.08],
    ])} material={glassMat} renderOrder={6} raycast={() => null} />
    <mesh geometry={rimRing('petri-lid-rim', 0.94, -0.14, 0.033)} material={glassEdgeMat} renderOrder={7} raycast={() => null} />
    <mesh geometry={lathe('petri-lid-shine', [
      [0.955, -0.1], [0.945, 0.04], [0.87, 0.14],
    ], 10, -0.68, 0.28)} material={glassShineMat} renderOrder={8} raycast={() => null} />
  </group>
);

/** Bàn thí nghiệm: mặt bàn bo góc + chân */
const Bench: React.FC<{ p?: V3; w?: number }> = ({ p = [0, 0, 0], w = 7.2 }) => {
  const top = (() => {
    const key = `bench|${w}`;
    let g = _glassGeo.get(key);
    if (!g) {
      const sh = new THREE.Shape();
      const hw = w / 2, hh = 0.14, r = 0.12;
      sh.moveTo(-hw + r, -hh); sh.lineTo(hw - r, -hh); sh.quadraticCurveTo(hw, -hh, hw, -hh + r);
      sh.lineTo(hw, hh - r); sh.quadraticCurveTo(hw, hh, hw - r, hh);
      sh.lineTo(-hw + r, hh); sh.quadraticCurveTo(-hw, hh, -hw, hh - r);
      sh.lineTo(-hw, -hh + r); sh.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
      g = new THREE.ExtrudeGeometry(sh, { depth: 1.15, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 });
      g.translate(0, 0, -0.58);
      _glassGeo.set(key, g);
    }
    return g;
  })();
  return (
    <group position={p}>
      <mesh geometry={top} material={benchMat} />
      {[-w / 2 + 0.45, w / 2 - 0.45].map((x, i) => (
        <mesh key={i} geometry={lathe('bench-leg', [[0.09, -0.85], [0.11, -0.8], [0.09, 0], [0.07, 0.05]])}
          position={[x, -0.12, 0]} material={benchMat} />
      ))}
    </group>
  );
};

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* Cảnh 0: chuẩn bị hạt nảy mầm */}
      <Damp exact s={w(0)}>
        <Bench p={[0, -1.95, -0.25]} w={7.6} />
        <Part id="soaking">
          <group position={[-2.35, -0.85, 0]}>
            {/* cốc đong thủy tinh: đáy dày, miệng cuộn, vạch chia độ trên thành */}
            <mesh geometry={lathe('soak-beaker', [
              [0.02, -0.95], [0.72, -0.95], [0.83, -0.85], [0.92, -0.2], [0.96, 0.8], [1.0, 0.94],
              [0.94, 0.99], [0.9, 0.82], [0.86, -0.18], [0.78, -0.76], [0.68, -0.86], [0.02, -0.86],
            ])} material={glassMat} renderOrder={6} raycast={() => null} />
            <mesh geometry={rimRing('soak-rim', 0.985, 0.965, 0.038)} material={glassEdgeMat} renderOrder={7} raycast={() => null} />
            <mesh geometry={rimRing('soak-foot', 0.76, -0.93, 0.045)} material={glassBaseMat} renderOrder={7} raycast={() => null} />
            <mesh geometry={lathe('soak-shine', [
              [0.875, -0.7], [0.935, 0.1], [0.975, 0.78],
            ], 10, -0.74, 0.24)} material={glassShineMat} renderOrder={8} raycast={() => null} />
            {[-0.55, -0.33, -0.11, 0.11, 0.33, 0.55].map((y, i) => (
              <Rod key={i} a={[-0.62, y, 0.68]} b={[i % 2 ? -0.44 : -0.36, y, 0.72]} r={0.013} c="#475569" o={0.8} />
            ))}
            {/* nước ấm + mặt thoáng khum bám thành */}
            <mesh geometry={lathe('soak-water', [
              [0.02, -0.84], [0.68, -0.84], [0.78, -0.6], [0.86, 0.34], [0.02, 0.34],
            ])} material={waterMat} renderOrder={2} raycast={() => null} />
            <mesh geometry={wavyDisc('soak-surface', 0.86, 0.01)} position={[0, 0.355, 0]} material={waterMat} renderOrder={3} raycast={() => null} />
            <mesh geometry={rimRing('soak-meniscus', 0.85, 0.35, 0.02)} material={dropletMat} renderOrder={4} raycast={() => null} />
            {/* hạt trương nước lắng ở đáy cốc, vỏ căng bóng, chưa nảy mầm */}
            {([
              [-0.42, 0.18, 1.25, 0.4], [0.02, 0.34, -1.2, -0.5], [0.42, 0.12, 1.3, 1.1],
              [-0.2, -0.28, -1.28, 0.9], [0.3, -0.3, 1.18, -1.2],
            ] as [number, number, number, number][]).map(([x, z, rx, rz], i) => (
              <Seed key={i} p={[x, -0.56 + (i % 2) * 0.07, z]} s={0.78} rot={[rx, i * 0.45, rz]}
                c="#e0b26e" c2="#f7e3b8" />
            ))}
            {/* bọt khí nhỏ bám vỏ hạt trong nước ấm */}
            {[[-0.55, -0.3, 0.42], [-0.05, -0.18, 0.55], [0.48, -0.32, 0.4], [0.18, 0.05, 0.5], [-0.32, 0.12, 0.48]].map(([x, y, z], i) => (
              <Ball key={i} p={[x, y, z]} r={0.028 + (i % 3) * 0.008} c="#e0f2fe" o={0.75} seg={16} />
            ))}
            {/* nhiệt kế (kit) phóng to, bầu ngập trong nước, thang chia độ
                vẽ đậm chồng lên bảng + vạch đỏ ngang mức cột đỏ 40 °C */}
            <group position={[0.58, 0.52, 0.58]} rotation={[0, 0, -0.2]} scale={1.38}>
              <ThermometerReal p={[0, 0, 0]} s={1} level={0.72} />
              {Array.from({ length: 19 }, (_, i) => -0.32 + i * 0.04).map((y, i) => (
                <Rod key={i} a={[0.055, y, 0.045]} b={[i % 4 === 0 ? 0.22 : i % 2 === 0 ? 0.17 : 0.125, y, 0.045]}
                  r={i % 4 === 0 ? 0.012 : 0.008} c="#1e293b" />
              ))}
              <Rod a={[-0.1, 0.2, 0.05]} b={[0.23, 0.2, 0.05]} r={0.015} c="#dc2626" />
            </group>
          </group>
          <Tag show={stage === 0} p={[-2.35, -2.62, 0]} tone="amber">Ngâm khoảng 2 giờ · nước ấm khoảng 40 °C</Tag>
          <Flow path={[[-3.0, 0.35, 0.5], [-3.14, 0.9, 0.5], [-3.04, 1.42, 0.45]]} n={3} c="#fb923c" r={0.055} speed={0.45} />
        </Part>
        <Arrow a={[-1.1, -0.75, 0.5]} b={[-0.05, -0.95, 0.5]} c="#16a34a" r={0.05} />
        <Part id="petri_seeds">
          <PetriSeeds p={[1.65, -1.58, 0]} s={1.35} />
          {/* nắp petri mở hé lệch sau-trái, hạt phía trước lộ rõ */}
          <PetriLid p={[1.28, -1.16, -0.66]} s={1.35} rot={[0.28, 0, -0.1]} />
          <Tag show={stage === 0} p={[1.65, -2.62, 0]} tone="emerald">Giấy thấm ẩm · 30–35 °C · 1–2 ngày</Tag>
          <Seed p={[3.35, 0.65, 0.4]} s={1.25} sprout rot={[0, 0, -0.4]} />
          <Tag show={stage === 0} p={[3.3, 2.35, 0]} tone="emerald">Hạt nảy mầm</Tag>
        </Part>
      </Damp>

      {/* Cảnh 1: bố trí chuông A – B */}
      <Damp exact s={w(1)}>
        {/* mặt bàn ngang đúng vành đế chuông, đáy cốc/đĩa cùng một mặt phẳng */}
        <Bench p={[0, -2.51, -0.2]} w={7.4} />
        <Part id="jar_a">
          <BellJar p={[-2.2, -0.35, 0]} s={1.18} />
          {/* đĩa hạt lùi sau-trái, cốc nước vôi trước-phải: không chạm/che nhau */}
          <PetriSeeds p={[-2.72, -2.21, -0.25]} s={0.68} />
          <Tag show={stage === 1} p={[-2.2, 2.12, 0]} tone="rose">Chuông A</Tag>
        </Part>
        <Part id="limewater">
          <LimeCup p={[-1.6, -1.91, 0.4]} s={0.8} />
          <Tag show={stage === 1} p={[-1.6, -2.8, 0]} tone="sky">Nước vôi trong</Tag>
        </Part>
        <Part id="jar_b">
          <BellJar p={[2.2, -0.35, 0]} s={1.18} />
          {/* cốc đối chứng cùng cỡ/cùng mức nước với cốc chuông A */}
          <LimeCup p={[2.8, -1.91, 0.4]} s={0.8} />
          <Tag show={stage === 1} p={[2.2, 2.12, 0]} tone="slate">Chuông B · đối chứng</Tag>
          <Tag show={stage === 1} p={[2.2, -2.8, 0]} tone="slate">Chỉ nước vôi, không hạt</Tag>
        </Part>
        <Tag show={stage === 1} p={[0, 2.52, 0]} tone="amber">Để khoảng 1 giờ trong phòng thí nghiệm</Tag>
      </Damp>

      {/* Cảnh 2: kết quả nước vôi đục — chỉ hiện tượng thật, không biểu
          tượng đúng/sai (không tích xanh, không dấu chéo) ở bất kỳ cảnh nào */}
      <Damp exact s={w(2)}>
        <Bench p={[0, -1.65, -0.25]} w={7.6} />
        <Part id="co2_release">
          <PetriSeeds p={[-2.85, -1.3, 0.3]} s={1.05} />
          <Mol kind="co2" p={[-2.5, 0.15, 0.6]} s={1.45} />
          <Mol kind="co2" p={[-1.75, 0.75, 0.6]} s={1.25} />
          {/* dòng CO₂ từ đĩa hạt tới đúng mặt cốc đục, sục bọt trong cốc */}
          <Flow path={[[-2.7, -0.6, 0.65], [-2.25, 0.05, 0.7], [-1.55, 0.5, 0.65], [-0.8, 0.35, 0.6]]} n={5} c="#64748b" r={0.07} speed={0.45} />
          <Tag show={stage === 2} p={[-2.7, -2.65, 0]} tone="slate">Hạt hô hấp thải CO₂</Tag>
        </Part>
        <Part id="cloudy_limewater">
          {/* hai cốc cùng cỡ, cùng mức nước, cùng mặt bàn để đối chiếu thật */}
          <LimeCup p={[-0.35, -0.6, 0.4]} cloudy s={1.7} />
          <Tag show={stage === 2} p={[-0.35, -2.65, 0]} tone="rose">Chuông A: váng đục CaCO₃</Tag>
          <Tag show={stage === 2} p={[-0.35, 1.95, 0]} tone="rose">CO₂ + Ca(OH)₂ → CaCO₃↓ + H₂O</Tag>
        </Part>
        <Part id="clear_control">
          <LimeCup p={[2.65, -0.6, 0.4]} s={1.7} />
          <Tag show={stage === 2} p={[2.65, -2.65, 0]} tone="sky">Chuông B: vẫn trong</Tag>
        </Part>
      </Damp>

      {/* Cảnh 3: giải thích */}
      <Damp exact s={w(3)}>
        <Part id="germinating_seed">
          <Seed p={[-2.15, 0.1, 0.3]} s={1.95} sprout rot={[0, -0.25, -0.35]} />
          <RealSeed p={[-2.62, -0.42, 0.78]} s={0.95} c="#f3d9a4" c2="#fef3c7" rot={[0.4, 0.5, -0.5]} />
          <Tag show={stage === 3} p={[-2.85, -1.35, 0]} tone="amber">Chất dự trữ</Tag>
        </Part>
        <Part id="embryo">
          <Arrow a={[-1.55, 1.15, 0.55]} b={[-1.05, 1.55, 0.55]} c="#22c55e" r={0.04} />
          <Tag show={stage === 3} p={[-0.35, 1.78, 0]} tone="emerald">Chồi mầm · rễ mầm sinh trưởng</Tag>
        </Part>
        <Part id="co2_release">
          <Mol kind="o2" p={[-3.6, 1.75, 0.6]} s={1.35} />
          <Flow path={[[-3.3, 1.5, 0.65], [-2.85, 1.15, 0.7], [-2.45, 0.85, 0.7]]} n={3} c="#38bdf8" r={0.06} speed={0.45} />
          <Mol kind="co2" p={[0.15, 0.55, 0.6]} s={1.4} />
          <Flow path={[[-1.15, 0.15, 0.7], [-0.55, 0.35, 0.7], [-0.05, 0.5, 0.65]]} n={3} c="#64748b" r={0.065} speed={0.45} offset={0.3} />
          <Mol kind="atp" p={[-0.35, -0.85, 0.65]} s={1.55} />
          <Flow path={[[-1.35, -0.75, 0.7], [-0.9, -0.85, 0.7], [-0.55, -0.88, 0.68]]} n={3} c="#fbbf24" r={0.06} speed={0.5} />
          <Tag show={stage === 3} p={[-0.35, -1.75, 0]} tone="amber">ATP + nhiệt nuôi phôi</Tag>
          <Tag show={stage === 3} p={[-0.75, 2.32, 0]} tone="rose">Hô hấp mạnh → nhiều CO₂, hiện tượng rõ</Tag>
        </Part>
        <Part id="why_not_plant">
          <group position={[2.75, -0.35, 0]}>
            <SoilBlock p={[0, -1.85, -0.25]} w={2.3} h={0.85} d={0.9} seed={73} grains={130} />
            <PlantReal p={[0, -1.42, 0]} s={0.78} soil={false} leaves={6} stemH={2.6} seed={19} rootFloor={1} />
          </group>
          <Mol kind="co2" p={[1.55, 1.65, 0.55]} s={1.2} />
          <Flow path={[[1.85, 1.45, 0.6], [2.25, 1.2, 0.6], [2.6, 1.05, 0.55]]} n={3} c="#64748b" r={0.06} speed={0.45} />
          <Tag show={stage === 3} p={[2.75, -2.65, 0]} tone="slate">Cây xanh quang hợp hấp thụ CO₂ → nhiễu</Tag>
        </Part>
      </Damp>

      <Label id="soaking" p={[-2.35, 1.95, 0]} anchor={[-2.6, 0.35, 0.55]} />
      <Label id="petri_seeds" p={[1.35, 0.55, 0]} anchor={[1.5, -1.05, 0.55]} />
      <Label id="jar_a" p={[-2.2, 2.92, 0]} anchor={[-2.2, 1.5, 0.5]} />
      <Label id="limewater" p={[-0.15, 1.35, 0]} anchor={[-1.6, -1.55, 0.7]} onlySelected />
      <Label id="jar_b" p={[2.2, 2.92, 0]} anchor={[2.2, 1.5, 0.5]} />
      <Label id="co2_release" p={[kf(t, [5.5, 5.5, -2.35, 0.35]), kf(t, [0, 0, 1.65, 1.35]), 0.6]} anchor={[kf(t, [5.5, 5.5, -2.2, 0.25]), kf(t, [0, 0, 0.45, 0.7]), 0.65]} />
      <Label id="cloudy_limewater" p={[-0.35, 2.75, 0]} anchor={[-0.35, 0.3, 0.85]} />
      <Label id="clear_control" p={[2.65, 1.95, 0]} anchor={[2.65, 0.3, 0.85]} />
      <Label id="germinating_seed" p={[-2.35, 2.85, 0]} anchor={[-2.35, 0.95, 0.8]} />
      <Label id="embryo" p={[0.85, 2.65, 0]} anchor={[-1.35, 1.65, 0.6]} onlySelected />
      <Label id="why_not_plant" p={[2.75, 2.55, 0]} anchor={[2.75, 1.35, 0.5]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m07_plant_respiration_lab',
  titleVi: 'Thực hành: Hô hấp ở thực vật',
  titleEn: 'Practical: Respiration in Plants',
  source: 'SGK Sinh học 11 KNTT – Bài 7',
  parts,
  stages: [
    { titleVi: 'Chuẩn bị hạt nảy mầm', titleEn: 'Preparing germinating seeds', descVi: 'Ngâm khoảng 5 g hạt trong nước ấm khoảng 40 °C trong khoảng 2 giờ, ủ ẩm trên đĩa petri ở 30–35 °C trong 1–2 ngày.', descEn: 'Soak seeds in warm water, then keep them moist on a petri dish until they germinate.' },
    { titleVi: 'Bố trí chuông A và chuông B', titleEn: 'Setting up jars A and B', descVi: 'Chuông A: đĩa hạt nảy mầm + cốc nước vôi trong. Chuông B đối chứng: chỉ cốc nước vôi. Để khoảng 1 giờ.', descEn: 'Jar A: germinating seeds plus limewater. Control jar B: limewater only. Leave about 1 hour.' },
    { titleVi: 'Kết quả: nước vôi bị đục', titleEn: 'Result: cloudy limewater', descVi: 'Nước vôi chuông A xuất hiện váng đục CaCO₃, chuông B vẫn trong: CO₂ do hạt hô hấp thải ra.', descEn: 'Limewater in jar A turns cloudy with CaCO₃ while jar B stays clear.' },
    { titleVi: 'Giải thích và thu hoạch', titleEn: 'Explanation', descVi: 'Hạt nảy mầm hô hấp mạnh phân giải chất dự trữ nuôi phôi; nước ấm hoạt hoá enzyme; cây xanh quang hợp hấp thụ CO₂ gây nhiễu.', descEn: 'Germinating seeds respire strongly; warm water activates enzymes; a green plant would absorb CO₂.' },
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
