import React from 'react';
import { ModelDef, Part, Label, Flow, Tag, Arrow, Damp, Rod, Ball, kf } from '../engine';
import { Mol, V3 } from './b11_shared';
import { MitochondrionReal, KrebsCycleReal, EtcMembrane, AtpSynthaseReal, ProteinBlob, PlantCellPatch, PyruvateMol, ETC_X } from '../kits/micro';
import { PlantReal, SoilBlock } from '../kits/plant';
import { SunGlow, MoonCrater, RealFlower, RealSeed, GrainSeed, PotatoTuber, ColdStore, FloodWater, WiltedPlant, WovenMat } from '../kits/nature';

const parts: ModelDef['parts'] = [
  { id: 'plant_resp', nameVi: 'Hô hấp ở mọi tế bào sống', nameEn: 'Respiration in all living cells', ipa: '/ˌrespəˈreɪʃn/', color: '#16a34a', stages: [0], descVi: 'Hô hấp diễn ra ở lá, thân, rễ, hoa, quả, hạt, suốt ngày đêm; mạnh ở hạt nảy mầm, hoa nở, đỉnh sinh trưởng.', descEn: 'Respiration occurs in all living cells day and night, strongest in germinating seeds and growing tips.' },
  { id: 'glucose_o2', nameVi: 'Glucose + O₂ (nguyên liệu)', nameEn: 'Glucose and oxygen', ipa: '/ˈɡluːkəʊs/', color: '#f59e0b', stages: [0, 1], descVi: 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + năng lượng (ATP + nhiệt).', descEn: 'Glucose plus oxygen yields carbon dioxide, water and energy.' },
  { id: 'atp_heat', nameVi: 'ATP + nhiệt năng', nameEn: 'ATP and heat', ipa: '/hiːt/', color: '#dc2626', stages: [0], descVi: 'ATP cung cấp năng lượng cho hấp thụ khoáng chủ động, tổng hợp chất sống, sinh trưởng; một phần năng lượng toả nhiệt.', descEn: 'ATP powers active uptake, synthesis and growth; some energy is lost as heat.' },
  { id: 'glycolysis', nameVi: 'Đường phân (tế bào chất)', nameEn: 'Glycolysis', ipa: '/ɡlaɪˈkɒləsɪs/', color: '#ea580c', stages: [1], descVi: 'Glucose (6C) tách thành 2 pyruvate (3C), thu 2 ATP và 2 NADH; không cần O₂, diễn ra trong tế bào chất.', descEn: 'Glucose splits into two pyruvate, yielding 2 ATP and 2 NADH without oxygen.' },
  { id: 'krebs', nameVi: 'Chu trình Krebs (chất nền ti thể)', nameEn: 'Krebs cycle', ipa: '/krebz ˈsaɪkl/', color: '#db2777', stages: [1], descVi: '2 pyruvate → 2 acetyl-CoA + 2 CO₂; chu trình Krebs tạo thêm 4 CO₂, 2 ATP, 6 NADH, 2 FADH₂.', descEn: 'Pyruvate oxidation and the Krebs cycle release CO₂ and produce NADH, FADH₂ and ATP.' },
  { id: 'mitochondrion', nameVi: 'Ti thể', nameEn: 'Mitochondrion', ipa: '/ˌmaɪtəˈkɒndriən/', color: '#f97316', stages: [1, 2], descVi: 'Bào quan hô hấp hiếu khí: chất nền diễn ra chu trình Krebs, màng trong gấp nếp diễn ra chuỗi truyền electron.', descEn: 'The organelle of aerobic respiration: Krebs cycle in the matrix, electron transport on the inner membrane.' },
  { id: 'etc', nameVi: 'Chuỗi truyền electron', nameEn: 'Electron transport chain', ipa: '/ɪˈlektrɒn ˈtrænspɔːt/', color: '#7c3aed', stages: [2], descVi: 'NADH, FADH₂ chuyển electron qua chuỗi chất mang trên màng trong ti thể, bơm H⁺, tạo phần lớn ATP.', descEn: 'NADH and FADH₂ pass electrons along carriers, pumping protons and making most ATP.' },
  { id: 'atp_synthase', nameVi: 'ATP synthase', nameEn: 'ATP synthase', ipa: '/ˌeɪ tiː ˈpiː ˈsɪnθeɪz/', color: '#f59e0b', stages: [2], descVi: 'H⁺ chảy ngược qua ATP synthase làm quay rotor, tổng hợp ATP từ ADP + Pi.', descEn: 'Protons flowing through ATP synthase drive ATP formation from ADP and Pi.' },
  { id: 'oxygen_acceptor', nameVi: 'O₂ nhận electron cuối cùng', nameEn: 'Oxygen as final acceptor', ipa: '/ˈɒksɪdʒən/', color: '#0284c7', stages: [2], descVi: 'O₂ nhận electron cuối chuỗi, kết hợp H⁺ tạo H₂O; thiếu O₂ chuỗi truyền electron ngừng hoạt động.', descEn: 'Oxygen accepts electrons at the end of the chain and forms water.' },
  { id: 'fermentation', nameVi: 'Lên men (thiếu O₂)', nameEn: 'Fermentation', ipa: '/ˌfɜːmenˈteɪʃn/', color: '#0d9488', stages: [3], descVi: 'Rễ ngập úng thiếu O₂: pyruvate biến đổi thành ethanol + CO₂ (hoặc lactate), chỉ thu 2 ATP/glucose.', descEn: 'Without oxygen, pyruvate becomes ethanol and CO₂, yielding only 2 ATP per glucose.' },
  { id: 'ethanol', nameVi: 'Ethanol tích luỹ gây độc', nameEn: 'Toxic ethanol build-up', ipa: '/ˈeθənɒl/', color: '#dc2626', stages: [3], descVi: 'Ethanol tích luỹ gây độc tế bào rễ; ngập úng lâu cây thối rễ, vàng lá rồi chết.', descEn: 'Ethanol build-up poisons root cells; prolonged flooding kills the plant.' },
  { id: 'storage', nameVi: 'Bảo quản nông sản', nameEn: 'Storing harvested produce', ipa: '/ˈstɔːrɪdʒ/', color: '#2563eb', stages: [3], descVi: 'Giảm hô hấp để hạn chế hao hụt: phơi sấy khô hạt, bảo quản lạnh, tăng CO₂, giảm O₂ trong kho.', descEn: 'Reduce respiration by drying, cooling, raising CO₂ and lowering O₂.' },
];

const Plant: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <PlantReal p={[p[0], p[1] - 1.55 * s, p[2]]} s={s} soil={false} leaves={7} stemH={2.95} seed={11} />
);

/** Ethanol que–cầu CH3–CH2–OH (nguyên tử nhỏ) */
const EthanolMol: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <Rod a={[-0.3, 0.05, 0]} b={[0.02, -0.1, 0]} r={0.04} c="#94a3b8" />
    <Rod a={[0.02, -0.1, 0]} b={[0.34, 0.12, 0]} r={0.04} c="#94a3b8" />
    <Rod a={[0.34, 0.12, 0]} b={[0.58, 0.3, 0.05]} r={0.03} c="#cbd5e1" />
    {[[-0.48, 0.26, 0.08], [-0.46, -0.16, -0.1], [-0.2, 0.28, -0.12], [0.0, -0.34, 0.12], [0.14, 0.08, -0.16]].map((h, i) => (
      <Ball key={i} p={h as V3} r={0.06} c="#f8fafc" />
    ))}
    <Ball p={[-0.3, 0.05, 0]} r={0.13} c="#334155" />
    <Ball p={[0.02, -0.1, 0]} r={0.13} c="#475569" />
    <Ball p={[0.34, 0.12, 0]} r={0.12} c="#dc2626" />
    <Ball p={[0.62, 0.33, 0.05]} r={0.07} c="#f8fafc" />
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* Cảnh 0: khái quát hô hấp ngày – đêm */}
      <Damp exact s={w(0)}>
        <SunGlow p={[-3.55, 2.3, 0]} target={[-1.6, 1.1, 0]} />
<MoonCrater p={[3.42, 2.38, 0]} />
        <Tag show={stage === 0} p={[3.65, 1.55, 0]} tone="slate">Ban đêm vẫn hô hấp</Tag>
        <Part id="plant_resp">
          <Plant p={[0, 0.15, 0]} s={1.08} />
          <SoilBlock p={[0, -2.32, -0.3]} w={5.4} h={1.15} d={1.0} seed={61} grains={260} />
          {/* hạt nảy mầm + hoa thật: hô hấp mạnh */}
          <RealSeed p={[-2.15, -1.85, 0.45]} s={0.95} sprout rot={[0, 0, 0.35]} />
          <RealFlower p={[2.15, 1.5, 0.4]} s={1.12} rot={[0.15, -0.2, 0.1]} />
        </Part>
        <Part id="glucose_o2">
          <Mol kind="glucose" p={[-3.15, 0.35, 0.5]} s={1.6} />
          <Mol kind="o2" p={[-2.95, -0.75, 0.5]} s={1.4} />
          <Flow path={[[-2.7, 0.15, 0.55], [-2.0, 0.35, 0.55], [-1.25, 0.6, 0.5]]} n={3} c="#fbbf24" r={0.065} speed={0.45} />
          <Flow path={[[-2.55, -0.8, 0.55], [-1.9, -0.65, 0.55], [-1.25, -0.35, 0.5]]} n={3} c="#38bdf8" r={0.065} speed={0.45} offset={0.3} />
        </Part>
        <Part id="atp_heat">
          <Mol kind="atp" p={[2.9, -0.35, 0.55]} s={1.7} />
          <Mol kind="co2" p={[3.35, 0.65, 0.5]} s={1.3} />
          <Mol kind="h2o" p={[2.55, -1.35, 0.5]} s={1.3} />
          <Flow path={[[1.15, 0.45, 0.55], [1.9, 0.25, 0.55], [2.55, 0.0, 0.55]]} n={3} c="#fb923c" r={0.065} speed={0.5} />
          <Tag show={stage === 0} p={[0, -2.95, 0]} tone="rose">C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + ATP + nhiệt</Tag>
        </Part>
      </Damp>

      {/* Cảnh 1: đường phân + Krebs */}
      <Damp exact s={w(1)}>
        <PlantCellPatch p={[-2.35, 0, -0.15]} />
        <Part id="glycolysis">
          <Mol kind="glucose" p={[-2.35, 1.65, 0.5]} s={1.8} />
          <Arrow a={[-2.35, 1.15, 0.5]} b={[-2.35, 0.45, 0.5]} c="#ea580c" r={0.05} />
          <PyruvateMol p={[-2.92, -0.12, 0.72]} s={0.92} rot={[0.15, -0.3, 0.25]} />
          <PyruvateMol p={[-1.78, -0.12, 0.72]} s={0.92} rot={[-0.1, 0.35, -0.2]} />
          <Tag show={stage === 1} p={[-2.35, -0.75, 0]} tone="amber">2 pyruvate (3C)</Tag>
          <Mol kind="atp" p={[-3.25, -1.55, 0.55]} s={1.35} />
          <Tag show={stage === 1} p={[-2.1, -1.6, 0]} tone="amber">2 ATP + 2 NADH</Tag>
          <Tag show={stage === 1} p={[-2.35, 2.55, 0]} tone="slate">Tế bào chất · không cần O₂</Tag>
        </Part>
        <Part id="glucose_o2">
          <Arrow a={[-1.25, -0.15, 0.5]} b={[-0.35, -0.1, 0.5]} c="#db2777" r={0.05} />
          <Tag show={stage === 1} p={[-0.8, 0.35, 0]} tone="rose">Pyruvate vào ti thể</Tag>
        </Part>
        <Part id="mitochondrion">
          <MitochondrionReal p={[1.55, 0.25, 0]} s={1.12} />
        </Part>
        <Part id="krebs">
          <KrebsCycleReal p={[1.55, 0.08, 1.18]} s={1.12} />
          <Mol kind="co2" p={[3.35, 1.75, 0.6]} s={1.35} />
          <Mol kind="co2" p={[3.6, 0.75, 0.6]} s={1.2} />
          <Flow path={[[2.35, 0.95, 0.8], [2.9, 1.35, 0.7], [3.25, 1.62, 0.65]]} n={3} c="#64748b" r={0.06} speed={0.45} />
          <Tag show={stage === 1} p={[1.55, -1.75, 0]} tone="rose">Krebs: 4 CO₂ + 2 ATP + NADH, FADH₂</Tag>
          <Tag show={stage === 1} p={[1.55, 2.15, 0]} tone="slate">Chất nền ti thể</Tag>
        </Part>
      </Damp>

      {/* Cảnh 2: chuỗi truyền electron trên màng trong phóng to (kit micro) */}
      <Damp exact s={w(2)}>
        <Tag show={stage === 2} p={[-2.6, 2.55, 0]} tone="amber">Khoang gian màng: H⁺ nhiều</Tag>
        <Tag show={stage === 2} p={[-2.6, -2.65, 0]} tone="slate">Chất nền ti thể</Tag>
        <Part id="mitochondrion">
          <Tag show={stage === 2} p={[2.85, 2.55, 0]} tone="amber">Màng trong ti thể</Tag>
        </Part>
        <Part id="etc">
          <EtcMembrane hideSynthase hideO2 />
          <Tag show={stage === 2} p={[-1.6, -1.95, 0]} tone="slate">NADH, FADH₂ → electron →</Tag>
          <Tag show={stage === 2} p={[-2.45, 1.72, 0]} tone="slate">I</Tag>
          <Tag show={stage === 2} p={[-1.25, 1.42, 0]} tone="slate">II</Tag>
          <Tag show={stage === 2} p={[-0.1, 1.78, 0]} tone="slate">III</Tag>
          <Tag show={stage === 2} p={[1.1, 1.62, 0]} tone="slate">IV</Tag>
        </Part>
        <Part id="atp_synthase">
          <AtpSynthaseReal p={[ETC_X.synthase, 0.02, 0.12]} />
          <Mol kind="atp" p={[3.15, -1.45, 0.65]} s={1.6} />
          <Tag show={stage === 2} p={[2.45, -2.35, 0]} tone="amber">ADP + Pi → ATP (phần lớn ATP)</Tag>
        </Part>
        <Part id="oxygen_acceptor">
          <group position={[ETC_X.complexIV + 0.5, 1.28, 0.55]}>
            <ProteinBlob p={[-0.11, 0, 0]} r={0.14} c="#0284c7" c2="#7dd3fc" seed={301} amp={0.12} cleft={0.08} />
            <ProteinBlob p={[0.12, 0.05, 0]} r={0.14} c="#0369a1" c2="#38bdf8" seed={302} amp={0.12} cleft={0.08} />
          </group>
          <Arrow a={[ETC_X.complexIV + 0.42, 1.05, 0.55]} b={[ETC_X.complexIV + 0.18, 0.5, 0.55]} c="#0284c7" r={0.04} />
          <Mol kind="h2o" p={[ETC_X.complexIV + 0.62, -1.05, 0.6]} s={1.25} />
        </Part>
      </Damp>

      {/* Cảnh 3: lên men + bảo quản */}
      <Damp exact s={w(3)}>
        <Part id="fermentation">
          <SoilBlock p={[-2.15, -2.3, -0.35]} w={3.1} h={1.05} d={0.95} seed={64} grains={170} />
          <WiltedPlant p={[-2.15, 0.35, 0]} s={0.95} />
          <FloodWater p={[-2.15, -1.62, 0.3]} w={3.3} d={1.35} />
          <Flow path={[[-2.75, -1.9, 0.65], [-2.6, -1.25, 0.7], [-2.5, -0.7, 0.65]]} n={3} c="#e0f2fe" r={0.06} speed={0.5} />
          <Flow path={[[-1.6, -1.95, 0.65], [-1.75, -1.3, 0.7], [-1.85, -0.75, 0.65]]} n={3} c="#e0f2fe" r={0.06} speed={0.5} offset={0.35} />
          <Tag show={stage === 3} p={[-2.15, -2.75, 0]} tone="sky">Rễ ngập úng · thiếu O₂ · chỉ 2 ATP/glucose</Tag>
        </Part>
        <Part id="ethanol">
<EthanolMol p={[-3.45, 0.62, 0.55]} s={1.05} />
          <Mol kind="co2" p={[-3.4, 1.6, 0.55]} s={1.25} />
          <Tag show={stage === 3} p={[-3.15, -0.15, 0]} tone="rose">Ethanol + CO₂</Tag>
        </Part>
        <Part id="storage">
          {/* kho lạnh có nhiệt kế: khoai tây + hạt thóc + hạt đậu trên kệ */}
          <ColdStore p={[1.35, 0.62, -0.25]} s={0.9}>
            <PotatoTuber p={[-0.48, -0.18, 0.46]} s={0.6} cut />
            <GrainSeed p={[0.42, -0.22, 0.48]} s={0.78} rot={[0, 0, 1.25]} awns={false} />
            <RealSeed p={[0.35, 0.52, 0.48]} s={0.72} rot={[0, 0, 0.4]} />
            <PotatoTuber p={[-0.5, 0.55, 0.46]} s={0.52} sprout />
          </ColdStore>
          <Tag show={stage === 3} p={[1.35, 2.15, 0]} tone="sky">Bảo quản lạnh</Tag>
          {/* phơi sấy hạt thóc trên chiếu dưới nắng */}
          <WovenMat p={[2.55, -2.05, 0.5]} w={2.3} d={1.1} />
          {[[-0.62, 0.12], [-0.2, -0.14], [0.24, 0.1], [0.62, -0.12], [0.02, 0.22]].map(([x, z], i) => (
            <GrainSeed key={i} p={[2.55 + x, -1.88, 0.5 + z]} s={0.72} rot={[Math.PI / 2.15, 0, i * 1.15]} awns={false} />
          ))}
          <SunGlow p={[3.6, 1.95, 0]} target={[2.55, -1.6, 0.4]} />
          <Tag show={stage === 3} p={[3.35, 0.62, 0]} tone="amber">Phơi, sấy khô</Tag>
          <Mol kind="co2" p={[0.15, -1.15, 0.55]} s={1.25} />
          <Tag show={stage === 3} p={[0.15, -1.85, 0]} tone="slate">Tăng CO₂ · giảm O₂</Tag>
          <Tag show={stage === 3} p={[2.3, -2.75, 0]} tone="emerald">Giảm hô hấp → ít hao hụt</Tag>
        </Part>
        <Tag show={stage === 3} p={[-0.15, 2.75, 0]} tone="rose">Hiếu khí khoảng 30–32 ATP · lên men 2 ATP</Tag>
      </Damp>

      <Label id="plant_resp" p={[0, 3.0, 0]} anchor={[0.35, 1.85, 0.4]} />
      <Label id="glucose_o2" p={[kf(t, [-3.15, -2.35, 5.5, 5.5]), kf(t, [1.45, -2.55, 0, 0]), 0.5]} anchor={[kf(t, [-3.1, -2.35, 5.5, 5.5]), kf(t, [0.55, 1.35, 0, 0]), 0.55]} onlySelected={stage === 1} />
      <Label id="atp_heat" p={[3.05, 1.35, 0]} anchor={[2.95, -0.1, 0.6]} onlySelected />
      <Label id="glycolysis" p={[-3.35, 0.75, 0]} anchor={[-2.7, 0.45, 0.55]} />
      <Label id="krebs" p={[1.55, -2.55, 0]} anchor={[1.55, -0.55, 0.95]} />
      <Label id="mitochondrion" p={[kf(t, [5.5, 1.55, -3.35, 5.5]), kf(t, [0, 2.85, 1.35, 0]), 0.5]} anchor={[kf(t, [5.5, 0.6, -3.1, 5.5]), kf(t, [0, 1.0, 0.6, 0]), 0.6]} onlySelected={stage === 2} />
      <Label id="etc" p={[-0.75, 2.85, 0]} anchor={[-0.75, 0.75, 0.65]} />
      <Label id="atp_synthase" p={[2.35, 2.15, 0]} anchor={[2.35, -0.85, 0.45]} />
      <Label id="oxygen_acceptor" p={[1.62, 2.3, 0]} anchor={[1.62, 1.45, 0.6]} onlySelected />
      <Label id="fermentation" p={[-2.15, 2.75, 0]} anchor={[-1.85, 1.45, 0.4]} />
      <Label id="ethanol" p={[-3.45, 2.45, 0]} anchor={[-3.4, 1.8, 0.6]} onlySelected />
      <Label id="storage" p={[2.35, 2.95, 0]} anchor={[2.35, -0.85, 0.6]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m06_plant_respiration',
  titleVi: 'Hô hấp ở thực vật',
  titleEn: 'Respiration in Plants',
  source: 'SGK Sinh học 11 KNTT – Bài 6',
  parts,
  stages: [
    { titleVi: 'Khái quát hô hấp ở thực vật', titleEn: 'Overview of plant respiration', descVi: 'Phân giải glucose tạo ATP và nhiệt ở mọi tế bào sống, suốt ngày đêm: C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + năng lượng.', descEn: 'Glucose breakdown makes ATP and heat in all living cells, day and night.' },
    { titleVi: 'Đường phân và chu trình Krebs', titleEn: 'Glycolysis and the Krebs cycle', descVi: 'Đường phân ở tế bào chất tạo 2 pyruvate, 2 ATP; oxi hoá pyruvate và Krebs ở chất nền ti thể thải CO₂, tạo NADH, FADH₂.', descEn: 'Glycolysis in the cytoplasm, then pyruvate oxidation and the Krebs cycle in the mitochondrial matrix.' },
    { titleVi: 'Chuỗi truyền electron', titleEn: 'Electron transport chain', descVi: 'Electron từ NADH, FADH₂ qua chuỗi chất mang bơm H⁺; H⁺ qua ATP synthase tạo phần lớn ATP; O₂ nhận electron tạo H₂O.', descEn: 'Electrons drive proton pumping; protons through ATP synthase make most ATP; oxygen forms water.' },
    { titleVi: 'Lên men và bảo quản nông sản', titleEn: 'Fermentation and storage', descVi: 'Thiếu O₂ tế bào lên men tạo ethanol + CO₂, chỉ 2 ATP/glucose; bảo quản nông sản bằng giảm hô hấp: khô, lạnh, tăng CO₂.', descEn: 'Without oxygen, fermentation yields ethanol and only 2 ATP; storage reduces respiration by drying and cooling.' },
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
