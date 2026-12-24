import React from 'react';
import { ModelDef, Part, Label, Flow, Tag, Arrow, Damp, kf } from '../engine';
import { Mol } from './b11_shared';
import { PlantReal } from '../kits/plant';
import { MitoBig } from '../kits/bao-quan-lon';
import { PlantCell } from '../kits/te-bao-cat';
import { BacteriumCut } from '../kits/vi-khuan-cat';
import { FoodItem } from '../kits/nature';
import { FinchReal, BranchReal, FINCH_PLUMAGES } from '../kits/animal';
import { MushroomReal, CyanobacteriaFilament, HeatWaves, ProteinChain, SunReal } from '../kits/c1a';

import { ScanFinch } from '../kits/chim-that';
import { RealAnimal } from '../kits/animals-real';
const parts: ModelDef['parts'] = [
  { id: 'uptake', nameVi: 'Thu nhận chất từ môi trường', nameEn: 'Uptake from the environment', ipa: '/ˈʌpteɪk frɒm ði ɪnˈvaɪrənmənt/', color: '#0284c7', stages: [0], descVi: 'Thực vật hấp thụ nước, ion khoáng qua rễ, lấy CO₂ qua khí khổng, nhận ánh sáng qua lá; động vật lấy thức ăn, nước và O₂.', descEn: 'Plants absorb water and minerals through roots and CO₂ through stomata; animals take in food, water and O₂.' },
  { id: 'organism', nameVi: 'Cơ thể sinh vật', nameEn: 'The organism', ipa: '/ði ˈɔːɡənɪzəm/', color: '#16a34a', stages: [0], descVi: 'Trao đổi chất ở cấp cơ thể (ăn, thở, vận chuyển, bài tiết) phục vụ các phản ứng hoá học ở cấp tế bào.', descEn: 'Whole-body exchange (feeding, breathing, transport, excretion) serves the chemical reactions in cells.' },
  { id: 'waste', nameVi: 'Thải chất ra môi trường', nameEn: 'Release of wastes', ipa: '/rɪˈliːs ɒv ˈweɪsts/', color: '#64748b', stages: [0], descVi: 'CO₂, hơi nước, chất bài tiết và chất cặn bã được thải ra ngoài qua khí khổng, phổi, thận, da, hệ tiêu hoá.', descEn: 'Carbon dioxide, water vapour and other wastes are released to the environment.' },
  { id: 'anabolism', nameVi: 'Đồng hoá (tổng hợp)', nameEn: 'Anabolism', ipa: '/əˈnæbəlɪzəm/', color: '#16a34a', stages: [1], descVi: 'Tổng hợp chất hữu cơ phức tạp từ chất đơn giản, tích luỹ năng lượng trong liên kết hoá học. Ví dụ: quang hợp, tổng hợp protein.', descEn: 'Building complex organic compounds from simple substances, storing energy.' },
  { id: 'catabolism', nameVi: 'Dị hoá (phân giải)', nameEn: 'Catabolism', ipa: '/kəˈtæbəlɪzəm/', color: '#dc2626', stages: [1], descVi: 'Phân giải chất hữu cơ phức tạp thành chất đơn giản, giải phóng năng lượng. Ví dụ: hô hấp tế bào phân giải glucose tạo ATP.', descEn: 'Breaking down complex organic compounds into simple substances, releasing energy.' },
  { id: 'atp', nameVi: 'ATP – đồng tiền năng lượng', nameEn: 'ATP', ipa: '/ˌeɪ tiː ˈpiː/', color: '#f59e0b', stages: [1, 2], descVi: 'ATP ⇌ ADP + Pi + năng lượng. ATP là dạng năng lượng tế bào sử dụng trực tiếp cho hoạt động sống.', descEn: 'ATP hydrolysis releases energy directly usable by the cell.' },
  { id: 'synthesis', nameVi: 'Giai đoạn tổng hợp', nameEn: 'Synthesis stage', ipa: '/ˈsɪnθəsɪs steɪdʒ/', color: '#f59e0b', stages: [2], descVi: 'Quang năng (hoặc năng lượng oxi hoá chất vô cơ) chuyển thành hoá năng tích luỹ trong chất hữu cơ nhờ quang hợp.', descEn: 'Light energy is converted into chemical energy stored in organic compounds.' },
  { id: 'breakdown', nameVi: 'Giai đoạn phân giải', nameEn: 'Breakdown stage', ipa: '/ˈbreɪkdaʊn steɪdʒ/', color: '#dc2626', stages: [2], descVi: 'Hô hấp tế bào phân giải phân tử hữu cơ lớn thành phân tử nhỏ, chuyển hoá năng thành dạng dễ dùng như ATP, NADH.', descEn: 'Cellular respiration breaks large molecules down, transferring energy to ATP and NADH.' },
  { id: 'mobilisation', nameVi: 'Giai đoạn huy động năng lượng', nameEn: 'Energy mobilisation', ipa: '/ˈenədʒi ˌməʊbɪlaɪˈzeɪʃən/', color: '#7c3aed', stages: [2], descVi: 'ATP được dùng cho tổng hợp chất sống, vận động, cảm ứng, sinh trưởng, sinh sản; cuối cùng năng lượng toả thành nhiệt.', descEn: 'ATP powers synthesis, movement, responsiveness, growth and reproduction; energy finally leaves as heat.' },
  { id: 'autotroph', nameVi: 'Tự dưỡng', nameEn: 'Autotrophs', ipa: '/ˈɔːtətrəʊfs/', color: '#16a34a', stages: [3], descVi: 'Tự tổng hợp chất hữu cơ từ chất vô cơ: quang tự dưỡng dùng ánh sáng (thực vật, tảo, vi khuẩn lam), hoá tự dưỡng dùng năng lượng oxi hoá chất vô cơ (một số vi khuẩn).', descEn: 'Make organic compounds from inorganic substances using light or chemical energy.' },
  { id: 'heterotroph', nameVi: 'Dị dưỡng', nameEn: 'Heterotrophs', ipa: '/ˈhetərətrəʊfs/', color: '#ea580c', stages: [3], descVi: 'Lấy chất hữu cơ có sẵn từ sinh vật tự dưỡng hoặc động vật khác qua tiêu hoá, hấp thụ, đồng hoá (động vật, nấm, đa số vi khuẩn).', descEn: 'Obtain ready-made organic compounds from autotrophs or other animals.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* Cảnh 0: thu nhận – cơ thể – thải (cây thật + chim sẻ thật) */}
      <Damp exact s={w(0)}>
        <Part id="organism">
          <PlantReal p={[-2.2, -1.45, -0.25]} s={0.95} soilW={4.3} stemH={2.7} leaves={7} seed={23} />
          <BranchReal pts={[[0.55, -1.28, -0.15], [2.3, -0.98, 0], [4.15, -0.74, -0.12]]} r={0.11} leaves={6} />
          <ScanFinch p={[2.5, -0.88, 0.08]} size={2.15} beak="medium" tone={[1.6, 1.5, 1.35]} rotY={-0.25} />
        </Part>
        <SunReal p={[-3.7, 2.35, -0.3]} target={[-2.3, 0.85, 0]} scale={0.85} />
        <Part id="uptake">
          <Mol kind="co2" p={[-3.75, 0.55, 0.45]} s={1.35} />
          <Flow path={[[-3.45, 0.6, 0.45], [-3.0, 0.85, 0.45], [-2.55, 1.05, 0.4]]} n={3} c="#64748b" r={0.06} speed={0.45} />
          <Mol kind="h2o" p={[-3.35, -1.95, 0.5]} s={1.3} />
          <Flow path={[[-3.1, -1.85, 0.5], [-2.7, -1.6, 0.45], [-2.35, -1.3, 0.4]]} n={3} c="#38bdf8" r={0.06} speed={0.45} offset={0.3} />
          <Mol kind="o2" p={[3.85, 1.25, 0.45]} s={1.35} />
          <Flow path={[[3.6, 1.05, 0.45], [3.45, 0.6, 0.45], [3.38, 0.22, 0.42]]} n={3} c="#38bdf8" r={0.06} speed={0.45} offset={0.15} />
          <FoodItem kind="grain" p={[3.58, -0.7, 0.38]} s={0.45} rot={[0, 0, -0.5]} />
          <FoodItem kind="seed" p={[3.28, -0.84, 0.42]} s={0.38} />
          <FoodItem kind="seed" p={[1.55, -1.08, 0.35]} s={0.36} rot={[0, 0, 0.4]} />
        </Part>
        <Part id="waste">
          <Mol kind="o2" p={[-0.75, 1.95, 0.45]} s={1.25} />
          <Flow path={[[-1.35, 1.45, 0.45], [-1.05, 1.75, 0.45], [-0.85, 1.9, 0.45]]} n={3} c="#38bdf8" r={0.055} speed={0.4} />
          <Mol kind="co2" p={[3.85, -1.95, 0.45]} s={1.25} />
          <Flow path={[[3.35, -0.15, 0.45], [3.65, -0.9, 0.45], [3.8, -1.65, 0.45]]} n={3} c="#64748b" r={0.055} speed={0.4} offset={0.35} />
          <Mol kind="h2o" p={[1.35, 1.15, 0.45]} s={1.05} />
          <Flow path={[[1.85, 0.55, 0.45], [1.6, 0.85, 0.45], [1.42, 1.05, 0.45]]} n={3} c="#7dd3fc" r={0.05} speed={0.4} offset={0.55} />
        </Part>
        <Tag show={stage === 0} p={[2.95, -1.62, 0]} tone="amber">Thức ăn</Tag>
        <Tag show={stage === 0} p={[-2.2, -2.62, 0]} tone="emerald">Rễ hút nước + ion khoáng · lá lấy CO₂</Tag>
      </Damp>

      {/* Cảnh 1: đồng hoá (tế bào thực vật) – dị hoá (ti thể) – ATP */}
      <Damp exact s={w(1)}>
        <Part id="anabolism">
          <PlantCell p={[-2.2, 0.1, -0.15]} s={0.44} rich={false} />
          <Mol kind="co2" p={[-3.8, 1.55, 0.55]} s={1.25} />
          <Mol kind="h2o" p={[-3.8, 0.65, 0.55]} s={1.25} />
          <Arrow a={[-3.45, 1.1, 0.55]} b={[-2.95, 0.95, 0.55]} c="#16a34a" r={0.045} />
          <Mol kind="glucose" p={[-0.55, 0.75, 0.6]} s={1.3} />
          <ProteinChain p={[-2.15, -1.02, 0.62]} s={0.74} />
          <Tag show={stage === 1} p={[-2.15, 2.18, 0]} tone="emerald">Đơn giản → phức tạp · tích năng lượng</Tag>
        </Part>
        <Part id="catabolism">
          <MitoBig p={[1.75, 0.6, 0]} s={0.6} />
          <Mol kind="glucose" p={[3.45, 1.72, 0.55]} s={1.3} />
          <Mol kind="o2" p={[2.35, 1.92, 0.55]} s={1.25} />
          <Arrow a={[3.15, 1.65, 0.55]} b={[2.7, 1.25, 0.55]} c="#dc2626" r={0.045} />
          <ProteinChain p={[1.75, -1.28, 0.55]} s={0.8} broken />
          <Mol kind="co2" p={[3.65, -0.55, 0.55]} s={1.2} />
          <Mol kind="h2o" p={[3.15, -1.35, 0.55]} s={1.2} />
          <Tag show={stage === 1} p={[1.75, 2.18, 0]} tone="rose">Phức tạp → đơn giản · giải năng lượng</Tag>
        </Part>
        <Part id="atp">
          <Mol kind="atp" p={[-0.15, -1.95, 0.65]} s={2.0} />
          <Flow path={[[-1.35, -1.55, 0.6], [-0.75, -1.82, 0.65], [-0.38, -1.92, 0.65]]} n={3} c="#fbbf24" r={0.06} speed={0.45} />
          <Flow path={[[1.15, -1.7, 0.6], [0.55, -1.9, 0.65], [0.12, -1.95, 0.65]]} n={3} c="#fbbf24" r={0.06} speed={0.45} offset={0.3} />
          <Tag show={stage === 1} p={[-0.15, -2.62, 0]} tone="amber">ATP ⇌ ADP + Pi + năng lượng</Tag>
        </Part>
      </Damp>

      {/* Cảnh 2: ba giai đoạn chuyển hoá năng lượng */}
      <Damp exact s={w(2)}>
        <Part id="synthesis">
          <SunReal p={[-3.8, 2.3, -0.3]} target={[-2.85, 0.7, 0]} scale={0.82} />
          <PlantReal p={[-2.85, -1.5, -0.25]} s={0.84} soilW={3.7} stemH={2.65} leaves={7} seed={31} />
          <Mol kind="glucose" p={[-1.5, 1.2, 0.55]} s={1.55} />
          <Tag show={stage === 2} p={[-2.85, -2.58, 0]} tone="amber">1 · Tổng hợp</Tag>
        </Part>
        <Arrow a={[-1.15, 0.75, 0.45]} b={[-0.85, 0.6, 0.45]} c="#f59e0b" r={0.05} />
        <Part id="breakdown">
          <MitoBig p={[0.2, 0.32, 0]} s={0.46} />
          <Mol kind="o2" p={[0.05, 1.72, 0.55]} s={1.3} />
          <Mol kind="co2" p={[1.05, -1.15, 0.55]} s={1.2} />
          <Tag show={stage === 2} p={[0.2, -2.58, 0]} tone="rose">2 · Phân giải (hô hấp)</Tag>
        </Part>
        <Arrow a={[1.55, 0.55, 0.45]} b={[1.95, 0.62, 0.45]} c="#f59e0b" r={0.05} />
        <Part id="atp">
          <Mol kind="atp" p={[1.8, 1.42, 0.6]} s={1.7} />
        </Part>
        <Part id="mobilisation">
          <BranchReal pts={[[1.95, -1.38, -0.12], [3.0, -1.2, 0], [4.05, -1.08, -0.1]]} r={0.1} leaves={5} />
          <ScanFinch p={[3.0, -1.08, 0.08]} size={2.15} beak="medium" tone={[1.5, 1.25, 1.05]} rotY={-0.25} />
          <HeatWaves p={[3.0, 0.42, 0.32]} s={0.92} />
          <Tag show={stage === 2} p={[3.0, -2.58, 0]} tone="slate">3 · Huy động → nhiệt</Tag>
        </Part>
      </Damp>

      {/* Cảnh 3: tự dưỡng – dị dưỡng */}
      <Damp exact s={w(3)}>
        <Part id="autotroph">
          <PlantReal p={[-3.05, -1.45, -0.3]} s={0.9} soilW={3.0} stemH={2.7} leaves={7} seed={47} />
          <SunReal p={[-3.85, 2.3, -0.3]} target={[-2.9, 0.85, 0]} scale={0.82} />
          <CyanobacteriaFilament p={[-0.7, -1.95, 0.5]} s={0.82} rot={[0, 0, 0.14]} />
          <BacteriumCut p={[-0.25, -0.75, 0.55]} s={0.24} rot={[0.12, -0.1, 0.25]} lite tail={1.4} />
          <Tag show={stage === 3} p={[-2.35, -2.62, 0]} tone="emerald">Quang tự dưỡng · hoá tự dưỡng</Tag>
        </Part>
        <Arrow a={[-0.55, 0.4, 0.45]} b={[0.55, 0.4, 0.45]} c="#16a34a" r={0.05} />
        <Tag show={stage === 3} p={[0, 0.88, 0]} tone="emerald">Chất hữu cơ</Tag>
        <Part id="heterotroph">
          <BranchReal pts={[[1.3, -0.28, -0.12], [2.4, -0.1, 0], [3.9, 0.02, -0.1]]} r={0.1} leaves={5} />
          <ScanFinch p={[2.45, 0.02, 0.08]} size={2.15} beak="medium" tone={[1.55, 1.55, 1.6]} rotY={-0.25} />
          <RealAnimal id="mushroom" size={1.7} position={[1.75, -2.2, 0.28]} />
          <BacteriumCut p={[3.55, -1.5, 0.5]} s={0.27} rot={[0.12, 0.1, -0.2]} lite tail={1.4} />
          <Tag show={stage === 3} p={[2.35, -2.62, 0]} tone="amber">Động vật · nấm · đa số vi khuẩn</Tag>
        </Part>
      </Damp>

      <Label id="uptake" p={[-3.45, 2.95, 0]} anchor={[-3.7, 0.75, 0.45]} onlySelected />
      <Label id="organism" p={[0.1, 2.55, 0]} anchor={[-2.2, 1.25, 0.3]} />
      <Label id="waste" p={[3.55, 2.45, 0]} anchor={[3.82, -1.7, 0.45]} onlySelected />
      <Label id="anabolism" p={[-2.15, -2.45, 0]} anchor={[-2.6, -0.4, 0.5]} />
      <Label id="catabolism" p={[2.15, -2.45, 0]} anchor={[2.35, 0.22, 0.1]} />
      <Label id="atp" p={[kf(t, [5.5, -0.15, 1.8, 5.5]), kf(t, [0, 2.62, 2.3, 0]), 0.6]} anchor={[kf(t, [5.5, -0.15, 1.8, 5.5]), kf(t, [0, -1.68, 1.68, 0]), 0.65]} />
      <Label id="synthesis" p={[-2.85, 2.55, 0]} anchor={[-2.85, 1.05, 0.3]} onlySelected />
      <Label id="breakdown" p={[0.2, 2.55, 0]} anchor={[0.2, 1.05, 0.6]} onlySelected />
      <Label id="mobilisation" p={[3.05, 2.55, 0]} anchor={[3.0, 1.65, 0.4]} onlySelected />
      <Label id="autotroph" p={[-2.45, 2.55, 0]} anchor={[-2.8, 1.3, 0.3]} />
      <Label id="heterotroph" p={[2.4, 2.55, 0]} anchor={[2.75, 1.25, 0.4]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m01_metabolism_overview',
  titleVi: 'Khái quát về trao đổi chất và chuyển hoá năng lượng',
  titleEn: 'Overview of Metabolism and Energy Conversion',
  source: 'SGK Sinh học 11 KNTT – Bài 1',
  parts,
  stages: [
    { titleVi: 'Thu nhận – biến đổi – thải', titleEn: 'Uptake, transformation, release', descVi: 'Sinh vật thu nhận chất từ môi trường, biến đổi trong cơ thể và thải chất không cần thiết; trao đổi chất luôn kèm chuyển hoá năng lượng.', descEn: 'Organisms take in substances, transform them and release wastes, always with energy conversion.' },
    { titleVi: 'Đồng hoá và dị hoá ở tế bào', titleEn: 'Anabolism and catabolism', descVi: 'Đồng hoá tổng hợp chất phức tạp, tích luỹ năng lượng; dị hoá phân giải chất phức tạp, giải phóng năng lượng tạo ATP.', descEn: 'Anabolism builds complex compounds and stores energy; catabolism breaks them down and releases energy as ATP.' },
    { titleVi: 'Ba giai đoạn chuyển hoá năng lượng', titleEn: 'Three stages of energy conversion', descVi: 'Tổng hợp tích luỹ hoá năng, phân giải tạo ATP, huy động ATP cho hoạt động sống; cuối cùng năng lượng toả thành nhiệt.', descEn: 'Synthesis stores chemical energy, breakdown makes ATP, mobilisation uses ATP; energy finally leaves as heat.' },
    { titleVi: 'Tự dưỡng và dị dưỡng', titleEn: 'Autotrophs and heterotrophs', descVi: 'Tự dưỡng tự tổng hợp chất hữu cơ từ chất vô cơ; dị dưỡng lấy chất hữu cơ có sẵn từ sinh vật khác.', descEn: 'Autotrophs make organic compounds from inorganic substances; heterotrophs obtain them from other organisms.' },
  ],
  Scene,
  camera: [0, 0.35, 9.6],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
};
export default def;
