import React from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Damp, Rod, kf } from '../engine';
import { Mol, V3 } from './b11_shared';
import { RealSeed, ThermometerReal } from '../kits/nature';
import { PlantReal, SoilBlock } from '../kits/plant';

const parts: ModelDef['parts'] = [
  { id: 'soaking', nameVi: 'Ngâm hạt nước ấm khoảng 40 °C', nameEn: 'Soaking seeds in warm water', ipa: '/ˈsəʊkɪŋ/', color: '#f59e0b', stages: [0], descVi: 'Khoảng 5 g hạt chắc ngâm nước ấm khoảng 40 °C trong khoảng 2 giờ: hạt hút nước nhanh, vỏ mềm, enzyme hoạt hoá.', descEn: 'About 5 g of seeds soaked in warm water at about 40 °C for about 2 hours.' },
  { id: 'petri_seeds', nameVi: 'Ủ hạt nảy mầm trên đĩa petri', nameEn: 'Germinating seeds on a petri dish', ipa: '/ˈpetri dɪʃ/', color: '#16a34a', stages: [0], descVi: 'Rải hạt vào đĩa petri lót giấy thấm ẩm, phủ giấy thấm ướt, đậy nắp, để 30–35 °C trong 1–2 ngày.', descEn: 'Seeds on moist filter paper in a petri dish at 30–35 °C for 1–2 days.' },
  { id: 'jar_a', nameVi: 'Chuông A (có hạt nảy mầm)', nameEn: 'Bell jar A (with seeds)', ipa: '/bel dʒɑː/', color: '#dc2626', stages: [1], descVi: 'Chuông A chứa đĩa hạt nảy mầm và một cốc nước vôi trong, để khoảng 1 giờ.', descEn: 'Jar A contains germinating seeds and a cup of limewater for about 1 hour.' },
  { id: 'jar_b', nameVi: 'Chuông B đối chứng', nameEn: 'Control bell jar B', ipa: '/kənˈtrəʊl/', color: '#64748b', stages: [1], descVi: 'Chuông B chỉ chứa cốc nước vôi trong, không có hạt, làm đối chứng loại trừ CO₂ sẵn trong không khí.', descEn: 'Jar B contains limewater only, as a control.' },
  { id: 'limewater', nameVi: 'Cốc nước vôi trong', nameEn: 'Cup of limewater', ipa: '/ˈlaɪmwɔːtə/', color: '#38bdf8', stages: [1], descVi: 'Nước vôi trong hấp thụ CO₂ tạo kết tủa CaCO₃: CO₂ + Ca(OH)₂ → CaCO₃↓ + H₂O.', descEn: 'Limewater absorbs CO₂ and forms a calcium carbonate precipitate.' },
  { id: 'cloudy_limewater', nameVi: 'Nước vôi chuông A bị đục', nameEn: 'Cloudy limewater in jar A', ipa: '/ˈklaʊdi/', color: '#f43f5e', stages: [2], descVi: 'Sau khoảng 1 giờ, bề mặt cốc nước vôi chuông A xuất hiện váng đục kết tủa trắng CaCO₃.', descEn: 'After about 1 hour, a white cloudy film of CaCO₃ appears in jar A.' },
  { id: 'clear_control', nameVi: 'Nước vôi đối chứng vẫn trong', nameEn: 'Clear control limewater', ipa: '/klɪə/', color: '#0284c7', stages: [2], descVi: 'Cốc nước vôi chuông B vẫn trong vì không có nguồn CO₂.', descEn: 'Limewater in jar B stays clear with no source of CO₂.' },
  { id: 'co2_release', nameVi: 'CO₂ từ hô hấp của hạt', nameEn: 'CO₂ from seed respiration', ipa: '/ˌkɑːbən daɪˈɒksaɪd/', color: '#475569', stages: [2, 3], descVi: 'Hạt nảy mầm hô hấp mạnh, phân giải chất dự trữ, hấp thụ O₂ và thải CO₂ làm đục nước vôi.', descEn: 'Germinating seeds respire strongly, taking in O₂ and releasing CO₂.' },
  { id: 'germinating_seed', nameVi: 'Hạt nảy mầm hô hấp mạnh', nameEn: 'Strongly respiring germinating seed', ipa: '/ˈdʒɜːmɪneɪtɪŋ siːd/', color: '#d97706', stages: [3], descVi: 'Hạt nảy mầm phân giải chất dự trữ nuôi phôi nên hô hấp rất mạnh, thải nhiều CO₂ trong thời gian ngắn.', descEn: 'Germinating seeds break down reserves to feed the embryo and respire strongly.' },
  { id: 'embryo', nameVi: 'Phôi hạt (rễ mầm, chồi mầm)', nameEn: 'Seed embryo', ipa: '/ˈembriəʊ/', color: '#22c55e', stages: [3], descVi: 'Rễ mầm và chồi mầm sinh trưởng nhờ năng lượng ATP và chất dinh dưỡng từ chất dự trữ của hạt.', descEn: 'The young root and shoot grow using ATP and nutrients from seed reserves.' },
  { id: 'why_not_plant', nameVi: 'Vì sao không dùng cây xanh?', nameEn: 'Why not use a green plant?', ipa: '/ɡriːn plɑːnt/', color: '#0f766e', stages: [3], descVi: 'Cây xanh quang hợp hấp thụ CO₂ khi có sáng làm nhiễu kết quả và cồng kềnh khó bố trí trong chuông.', descEn: 'A green plant would absorb CO₂ in photosynthesis and is bulky under a bell jar.' },
];

/* Thủy tinh phòng thí nghiệm tự dựng bằng lathe (thành có độ dày, miệng
 * loe, đáy dày) — geometry/material cache cấp module dùng chung mọi bản
 * giai đoạn preload, chuyển cảnh không tạo mới. */
const _glassGeo = new Map<string, THREE.BufferGeometry>();
function lathe(key: string, profile: [number, number][], seg = 48): THREE.BufferGeometry {
  let g = _glassGeo.get(key);
  if (!g) {
    g = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(Math.max(0.012, r), y)), seg);
    _glassGeo.set(key, g);
  }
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
const glassMat = new THREE.MeshPhysicalMaterial({
  color: '#bae6fd', transparent: true, opacity: 0.28, roughness: 0.12, metalness: 0,
  clearcoat: 0.9, clearcoatRoughness: 0.15, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1,
});
const waterMat = new THREE.MeshPhysicalMaterial({
  color: '#38bdf8', transparent: true, opacity: 0.45, roughness: 0.18, metalness: 0,
  clearcoat: 0.8, side: THREE.DoubleSide, depthWrite: false,
});
const limeClearMat = new THREE.MeshPhysicalMaterial({
  color: '#e0f2fe', transparent: true, opacity: 0.55, roughness: 0.25, metalness: 0,
  clearcoat: 0.6, side: THREE.DoubleSide, depthWrite: false,
});
const limeCloudyMat = new THREE.MeshPhysicalMaterial({
  color: '#f8fafc', transparent: true, opacity: 0.94, roughness: 0.65, metalness: 0,
  clearcoat: 0.15, side: THREE.DoubleSide,
});
const paperMat = new THREE.MeshPhysicalMaterial({
  color: '#fef9c3', roughness: 0.92, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.55,
});
const coverPaperMat = new THREE.MeshPhysicalMaterial({ color: '#fef9c3', transparent: true, opacity: 0.62, roughness: 0.9, side: THREE.DoubleSide, depthWrite: false });
const checkBadgeMat = new THREE.MeshPhysicalMaterial({ color: '#22c55e', roughness: 0.45, clearcoat: 0.4 });
const benchMat = new THREE.MeshPhysicalMaterial({
  color: '#e7e5e4', roughness: 0.7, metalness: 0, clearcoat: 0.1, envMapIntensity: 0.6,
});

/** Hạt đậu thật (kit nature): vỏ, rốn hạt, rễ mầm + chồi mầm */
const Seed: React.FC<{ p?: V3; s?: number; sprout?: boolean; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, sprout, rot }) => (
  <RealSeed p={p} s={s} sprout={sprout} rot={rot} />
);

/** Chuông thuỷ tinh úp: vòm lathe thành dày + núm cầm */
const BellJar: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <mesh geometry={lathe('bell-jar', [
      [1.18, -1.62], [1.16, -1.5], [1.1, -0.6], [1.08, 0.25], [1.0, 0.78], [0.82, 1.12],
      [0.55, 1.32], [0.26, 1.42], [0.13, 1.46], [0.11, 1.56], [0.17, 1.64], [0.16, 1.76],
      [0.08, 1.84], [0.02, 1.85],
    ])} material={glassMat} raycast={() => null} />
    <mesh geometry={lathe('bell-rim', [[1.1, -1.66], [1.2, -1.64], [1.21, -1.56], [1.12, -1.52]])}
      material={glassMat} raycast={() => null} />
  </group>
);

/** Cốc nước vôi: cốc thủy tinh lathe + dung dịch + mặt thoáng/váng đục */
const LimeCup: React.FC<{ p?: V3; cloudy?: boolean; s?: number }> = ({ p = [0, 0, 0], cloudy, s = 1 }) => (
  <group position={p} scale={s}>
    <mesh geometry={lathe('lime-cup', [
      [0.02, -0.5], [0.4, -0.5], [0.46, -0.42], [0.52, 0.42], [0.55, 0.5], [0.5, 0.53],
      [0.47, 0.42], [0.42, -0.36], [0.36, -0.42], [0.02, -0.42],
    ])} material={glassMat} raycast={() => null} />
    <mesh geometry={lathe('lime-liquid', [
      [0.02, -0.4], [0.38, -0.4], [0.44, -0.3], [0.47, 0.14], [0.02, 0.14],
    ])} material={cloudy ? limeCloudyMat : limeClearMat} raycast={() => null} />
    <mesh geometry={wavyDisc(cloudy ? 'lime-film' : 'lime-surface', 0.47, cloudy ? 0.03 : 0.008)}
      position={[0, 0.16, 0]} material={cloudy ? limeCloudyMat : limeClearMat} raycast={() => null} />
    {cloudy && [[-0.25, 0.24], [0.05, 0.3], [0.3, 0.22], [-0.05, 0.18]].map(([x, y], i) => (
      <Ball key={i} p={[x, y, 0.3]} r={0.09} c="#ffffff" />
    ))}
  </group>
);

/** Đĩa petri: đĩa thủy tinh lathe + giấy thấm ẩm + hạt nảy mầm thật */
const PetriSeeds: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <mesh geometry={lathe('petri-dish', [
      [0.02, -0.14], [0.72, -0.14], [0.84, -0.08], [0.88, 0.1], [0.9, 0.16], [0.84, 0.17],
      [0.8, 0.08], [0.74, -0.05], [0.02, -0.06],
    ])} material={glassMat} raycast={() => null} />
    <mesh geometry={wavyDisc('petri-paper', 0.78, 0.02)} position={[0, -0.02, 0]} material={paperMat} />
    {[[-0.45, 0.25], [-0.1, 0.42], [0.3, 0.3], [-0.35, -0.15], [0.05, -0.05], [0.45, -0.2], [-0.05, -0.45]].map(([x, z], i) => (
      <Seed key={i} p={[x, 0.16, z]} s={0.52} sprout={i % 2 === 0} rot={[Math.PI / 2.3, 0, i * 0.8]} />
    ))}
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
        <Part id="soaking">
          <group position={[-2.35, -0.85, 0]}>
            <mesh geometry={lathe('soak-beaker', [
              [0.02, -0.95], [0.74, -0.95], [0.84, -0.84], [0.94, 0.82], [0.99, 0.95], [0.93, 0.99],
              [0.88, 0.84], [0.79, -0.76], [0.7, -0.86], [0.02, -0.86],
            ])} material={glassMat} raycast={() => null} />
            <mesh geometry={lathe('soak-water', [
              [0.02, -0.84], [0.7, -0.84], [0.8, -0.6], [0.87, 0.34], [0.02, 0.34],
            ])} material={waterMat} raycast={() => null} />
            <mesh geometry={wavyDisc('soak-surface', 0.87, 0.012)} position={[0, 0.36, 0]} material={waterMat} raycast={() => null} />
            {[[-0.45, -0.55], [-0.05, -0.7], [0.4, -0.5], [-0.25, -0.15], [0.25, -0.1]].map(([x, y], i) => (
              <Seed key={i} p={[x, y, 0.45]} s={0.72} rot={[0.3, i * 0.6, i * 0.7]} />
            ))}
            <ThermometerReal p={[0.62, 0.95, 0.42]} s={1.15} rot={[0, 0, -0.22]} level={0.72} />
          </group>
          <Tag show={stage === 0} p={[-2.35, -2.55, 0]} tone="amber">Ngâm khoảng 2 giờ · nước ấm khoảng 40 °C</Tag>
          <Flow path={[[-3.15, 0.65, 0.55], [-3.0, 1.15, 0.55], [-2.9, 1.6, 0.5]]} n={3} c="#fb923c" r={0.055} speed={0.45} />
        </Part>
        <Arrow a={[-1.05, -0.35, 0.4]} b={[-0.2, -0.35, 0.4]} c="#16a34a" r={0.05} />
        <Part id="petri_seeds">
          <PetriSeeds p={[1.65, -1.15, 0]} s={1.35} />
          <mesh geometry={wavyDisc('petri-cover', 1.02, 0.06)} position={[1.65, -0.32, 0.15]} rotation={[0.06, 0, -0.04]}
            material={coverPaperMat} raycast={() => null} />
          <Tag show={stage === 0} p={[1.65, -2.55, 0]} tone="emerald">Giấy thấm ẩm · 30–35 °C · 1–2 ngày</Tag>
          <Seed p={[3.35, 0.65, 0.4]} s={1.25} sprout rot={[0, 0, -0.4]} />
          <Tag show={stage === 0} p={[3.3, 2.35, 0]} tone="emerald">Hạt nảy mầm</Tag>
        </Part>
      </Damp>

      {/* Cảnh 1: bố trí chuông A – B */}
      <Damp exact s={w(1)}>
        <Bench p={[0, -2.02, -0.2]} w={7.4} />
        <Part id="jar_a">
          <BellJar p={[-2.15, -0.35, 0]} s={1.12} />
          <PetriSeeds p={[-2.7, -1.75, 0.45]} s={0.82} />
          <Tag show={stage === 1} p={[-2.15, 2.05, 0]} tone="rose">Chuông A</Tag>
        </Part>
        <Part id="limewater">
          <LimeCup p={[-1.45, -1.55, 0.55]} s={0.95} />
          <Tag show={stage === 1} p={[-1.45, -2.65, 0]} tone="sky">Nước vôi trong</Tag>
        </Part>
        <Part id="jar_b">
          <BellJar p={[2.15, -0.35, 0]} s={1.12} />
          <LimeCup p={[2.15, -1.55, 0.55]} s={1.05} />
          <Tag show={stage === 1} p={[2.15, 2.05, 0]} tone="slate">Chuông B · đối chứng</Tag>
          <Tag show={stage === 1} p={[2.15, -2.65, 0]} tone="slate">Chỉ nước vôi, không hạt</Tag>
        </Part>
        <Tag show={stage === 1} p={[0, 2.75, 0]} tone="amber">Để khoảng 1 giờ trong phòng thí nghiệm</Tag>
      </Damp>

      {/* Cảnh 2: kết quả nước vôi đục */}
      <Damp exact s={w(2)}>
        <Part id="co2_release">
          <PetriSeeds p={[-2.85, -1.55, 0.3]} s={1.05} />
          <Mol kind="co2" p={[-2.5, 0.15, 0.6]} s={1.45} />
          <Mol kind="co2" p={[-1.75, 0.75, 0.6]} s={1.25} />
          <Flow path={[[-2.7, -0.85, 0.65], [-2.25, -0.05, 0.7], [-1.55, 0.55, 0.65], [-0.85, 0.75, 0.6]]} n={5} c="#64748b" r={0.07} speed={0.45} />
          <Tag show={stage === 2} p={[-2.7, -2.65, 0]} tone="slate">Hạt hô hấp thải CO₂</Tag>
        </Part>
        <Part id="cloudy_limewater">
          <LimeCup p={[-0.35, -0.55, 0.4]} cloudy s={1.85} />
          <Tag show={stage === 2} p={[-0.35, -2.65, 0]} tone="rose">Chuông A: váng đục CaCO₃</Tag>
          <Tag show={stage === 2} p={[-0.35, 1.95, 0]} tone="rose">CO₂ + Ca(OH)₂ → CaCO₃↓ + H₂O</Tag>
        </Part>
        <Part id="clear_control">
          <LimeCup p={[2.65, -0.85, 0.4]} s={1.55} />
          <Tag show={stage === 2} p={[2.65, -2.65, 0]} tone="sky">Chuông B: vẫn trong</Tag>
          <mesh geometry={lathe('check-badge', [[0.02, -0.05], [0.26, -0.05], [0.31, 0], [0.26, 0.06], [0.02, 0.06]])}
            position={[3.7, 1.3, 0.5]} rotation={[Math.PI / 2, 0, 0]}
            material={checkBadgeMat} />
          <Rod a={[3.52, 1.32, 0.62]} b={[3.66, 1.14, 0.62]} r={0.045} c="#ffffff" />
          <Rod a={[3.66, 1.14, 0.62]} b={[3.92, 1.52, 0.62]} r={0.045} c="#ffffff" />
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
          <Tag show={stage === 3} p={[-0.55, 1.95, 0]} tone="emerald">Chồi mầm · rễ mầm sinh trưởng</Tag>
        </Part>
        <Part id="co2_release">
          <Mol kind="o2" p={[-3.6, 1.75, 0.6]} s={1.35} />
          <Flow path={[[-3.3, 1.5, 0.65], [-2.85, 1.15, 0.7], [-2.45, 0.85, 0.7]]} n={3} c="#38bdf8" r={0.06} speed={0.45} />
          <Mol kind="co2" p={[0.15, 0.55, 0.6]} s={1.4} />
          <Flow path={[[-1.15, 0.15, 0.7], [-0.55, 0.35, 0.7], [-0.05, 0.5, 0.65]]} n={3} c="#64748b" r={0.065} speed={0.45} offset={0.3} />
          <Mol kind="atp" p={[-0.35, -0.85, 0.65]} s={1.55} />
          <Flow path={[[-1.35, -0.75, 0.7], [-0.9, -0.85, 0.7], [-0.55, -0.88, 0.68]]} n={3} c="#fbbf24" r={0.06} speed={0.5} />
          <Tag show={stage === 3} p={[-0.35, -1.75, 0]} tone="amber">ATP + nhiệt nuôi phôi</Tag>
          <Tag show={stage === 3} p={[-1.15, 2.85, 0]} tone="rose">Hô hấp mạnh → nhiều CO₂, hiện tượng rõ</Tag>
        </Part>
        <Part id="why_not_plant">
          <group position={[2.75, -0.35, 0]}>
            <SoilBlock p={[0, -1.85, -0.25]} w={2.3} h={0.85} d={0.9} seed={73} grains={130} />
            <PlantReal p={[0, -1.42, 0]} s={0.78} soil={false} leaves={6} stemH={2.6} seed={19} />
            <Tube pts={Array.from({ length: 33 }, (_, i) => {
              const a = (i / 32) * Math.PI * 2;
              return [Math.cos(a) * 0.92, 0.25 + Math.sin(a) * 0.92, 0.62] as V3;
            })} r={0.055} c="#dc2626" seg={72} />
            <Rod a={[-0.65, -0.4, 0.66]} b={[0.65, 0.9, 0.66]} r={0.055} c="#dc2626" />
          </group>
          <Mol kind="co2" p={[1.55, 1.65, 0.55]} s={1.2} />
          <Flow path={[[1.85, 1.45, 0.6], [2.25, 1.2, 0.6], [2.6, 1.05, 0.55]]} n={3} c="#64748b" r={0.06} speed={0.45} />
          <Tag show={stage === 3} p={[2.75, -2.65, 0]} tone="slate">Cây xanh quang hợp hấp thụ CO₂ → nhiễu</Tag>
        </Part>
      </Damp>

      <Label id="soaking" p={[-2.35, 1.95, 0]} anchor={[-2.6, 0.35, 0.55]} />
      <Label id="petri_seeds" p={[1.65, 1.35, 0]} anchor={[1.65, -0.45, 0.5]} />
      <Label id="jar_a" p={[-2.15, 2.85, 0]} anchor={[-2.15, 1.35, 0.5]} />
      <Label id="limewater" p={[-0.15, 1.35, 0]} anchor={[-1.35, -1.05, 0.7]} onlySelected />
      <Label id="jar_b" p={[2.15, 2.85, 0]} anchor={[2.15, 1.35, 0.5]} />
      <Label id="co2_release" p={[kf(t, [5.5, 5.5, -2.35, 0.35]), kf(t, [0, 0, 1.65, 1.35]), 0.6]} anchor={[kf(t, [5.5, 5.5, -2.2, 0.25]), kf(t, [0, 0, 0.45, 0.7]), 0.65]} />
      <Label id="cloudy_limewater" p={[-0.35, 2.75, 0]} anchor={[-0.35, 0.45, 0.75]} />
      <Label id="clear_control" p={[2.65, 1.95, 0]} anchor={[2.65, 0.05, 0.7]} />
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
