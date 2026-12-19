import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Ring, Spin, Damp, Caps, kf } from '../engine';
import { OrgBall, Mol, Sun, V3 } from './b11_shared';

const parts: ModelDef['parts'] = [
  { id: 'uptake', nameVi: 'Thu nhận chất từ môi trường', nameEn: 'Uptake from the environment', ipa: '/ˈʌpteɪk/', color: '#0284c7', stages: [0], descVi: 'Thực vật hấp thụ nước, ion khoáng qua rễ, lấy CO₂ qua khí khổng, nhận ánh sáng qua lá; động vật lấy thức ăn, nước và O₂.', descEn: 'Plants absorb water and minerals through roots and CO₂ through stomata; animals take in food, water and O₂.' },
  { id: 'organism', nameVi: 'Cơ thể sinh vật', nameEn: 'The organism', ipa: '/ˈɔːɡənɪzəm/', color: '#16a34a', stages: [0], descVi: 'Trao đổi chất ở cấp cơ thể (ăn, thở, vận chuyển, bài tiết) phục vụ các phản ứng hoá học ở cấp tế bào.', descEn: 'Whole-body exchange (feeding, breathing, transport, excretion) serves the chemical reactions in cells.' },
  { id: 'waste', nameVi: 'Thải chất ra môi trường', nameEn: 'Release of wastes', ipa: '/weɪst/', color: '#64748b', stages: [0], descVi: 'CO₂, hơi nước, chất bài tiết và chất cặn bã được thải ra ngoài qua khí khổng, phổi, thận, da, hệ tiêu hoá.', descEn: 'Carbon dioxide, water vapour and other wastes are released to the environment.' },
  { id: 'anabolism', nameVi: 'Đồng hoá (tổng hợp)', nameEn: 'Anabolism', ipa: '/əˈnæbəlɪzəm/', color: '#16a34a', stages: [1], descVi: 'Tổng hợp chất hữu cơ phức tạp từ chất đơn giản, tích luỹ năng lượng trong liên kết hoá học. Ví dụ: quang hợp, tổng hợp protein.', descEn: 'Building complex organic compounds from simple substances, storing energy.' },
  { id: 'catabolism', nameVi: 'Dị hoá (phân giải)', nameEn: 'Catabolism', ipa: '/kəˈtæbəlɪzəm/', color: '#dc2626', stages: [1], descVi: 'Phân giải chất hữu cơ phức tạp thành chất đơn giản, giải phóng năng lượng. Ví dụ: hô hấp tế bào phân giải glucose tạo ATP.', descEn: 'Breaking down complex organic compounds into simple substances, releasing energy.' },
  { id: 'atp', nameVi: 'ATP – đồng tiền năng lượng', nameEn: 'ATP', ipa: '/ˌeɪ tiː ˈpiː/', color: '#f59e0b', stages: [1, 2], descVi: 'ATP ⇌ ADP + Pi + năng lượng. ATP là dạng năng lượng tế bào sử dụng trực tiếp cho hoạt động sống.', descEn: 'ATP hydrolysis releases energy directly usable by the cell.' },
  { id: 'synthesis', nameVi: 'Giai đoạn tổng hợp', nameEn: 'Synthesis stage', ipa: '/ˈsɪnθəsɪs/', color: '#f59e0b', stages: [2], descVi: 'Quang năng (hoặc năng lượng oxi hoá chất vô cơ) chuyển thành hoá năng tích luỹ trong chất hữu cơ nhờ quang hợp.', descEn: 'Light energy is converted into chemical energy stored in organic compounds.' },
  { id: 'breakdown', nameVi: 'Giai đoạn phân giải', nameEn: 'Breakdown stage', ipa: '/ˈbreɪkdaʊn/', color: '#dc2626', stages: [2], descVi: 'Hô hấp tế bào phân giải phân tử hữu cơ lớn thành phân tử nhỏ, chuyển hoá năng thành dạng dễ dùng như ATP, NADH.', descEn: 'Cellular respiration breaks large molecules down, transferring energy to ATP and NADH.' },
  { id: 'mobilisation', nameVi: 'Giai đoạn huy động năng lượng', nameEn: 'Energy mobilisation', ipa: '/ˌməʊbəlaɪˈzeɪʃn/', color: '#7c3aed', stages: [2], descVi: 'ATP được dùng cho tổng hợp chất sống, vận động, cảm ứng, sinh trưởng, sinh sản; cuối cùng năng lượng toả thành nhiệt.', descEn: 'ATP powers synthesis, movement, responsiveness, growth and reproduction; energy finally leaves as heat.' },
  { id: 'autotroph', nameVi: 'Tự dưỡng', nameEn: 'Autotrophs', ipa: '/ˈɔːtətrəʊfs/', color: '#16a34a', stages: [3], descVi: 'Tự tổng hợp chất hữu cơ từ chất vô cơ: quang tự dưỡng dùng ánh sáng (thực vật, tảo, vi khuẩn lam), hoá tự dưỡng dùng năng lượng oxi hoá chất vô cơ (một số vi khuẩn).', descEn: 'Make organic compounds from inorganic substances using light or chemical energy.' },
  { id: 'heterotroph', nameVi: 'Dị dưỡng', nameEn: 'Heterotrophs', ipa: '/ˈhetərətrəʊfs/', color: '#ea580c', stages: [3], descVi: 'Lấy chất hữu cơ có sẵn từ sinh vật tự dưỡng hoặc động vật khác qua tiêu hoá, hấp thụ, đồng hoá (động vật, nấm, đa số vi khuẩn).', descEn: 'Obtain ready-made organic compounds from autotrophs or other animals.' },
];

/** Cây xanh bo mềm: thân cong, lá bầu dục, rễ toả */
const Plant: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <Tube pts={[[0, -1.5, 0], [0.08, -0.5, 0], [-0.05, 0.6, 0], [0, 1.35, 0]]} r={0.09} c="#15803d" seg={40} />
    {[[-0.75, 1.05, 0.65], [0.75, 1.25, -0.6], [-0.6, 0.45, 0.9], [0.65, 0.55, -0.85], [0, 1.75, 0.15]].map(([x, y, rz], i) => (
      <OrgBall key={i} p={[x, y, 0.1]} r={0.42} c={i % 2 ? '#22c55e' : '#16a34a'} s={[1.5, 0.62, 0.42]} rot={[0, 0, rz]} />
    ))}
    {[-0.55, -0.25, 0.05, 0.35, 0.6].map((x, i) => (
      <Tube key={i} pts={[[0, -1.45, 0], [x * 0.7, -1.85, 0.05], [x, -2.15, 0]]} r={0.035} c="#a16207" seg={24} />
    ))}
    <OrgBall p={[0, -2.05, -0.15]} r={0.55} c="#92400e" s={[2.1, 0.42, 0.8]} amp={0.06} />
  </group>
);

/** Thỏ bo mềm đại diện động vật dị dưỡng */
const Rabbit: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <OrgBall r={0.72} c="#fbbf24" s={[1.35, 0.95, 0.8]} />
    <OrgBall p={[0.95, 0.42, 0.1]} r={0.46} c="#f59e0b" />
    <Caps p={[0.78, 1.15, 0]} len={0.55} r={0.13} c="#f59e0b" rot={[0, 0, 0.25]} />
    <Caps p={[1.12, 1.18, 0]} len={0.55} r={0.13} c="#fbbf24" rot={[0, 0, -0.2]} />
    <Ball p={[1.12, 0.55, 0.42]} r={0.07} c="#1e293b" />
    <Ball p={[1.38, 0.35, 0.3]} r={0.06} c="#f43f5e" />
    <OrgBall p={[-0.95, 0.25, 0]} r={0.28} c="#fef3c7" />
    {[[-0.55, -0.72], [0.55, -0.72]].map(([x, y], i) => <Caps key={i} p={[x, y, 0.15]} len={0.35} r={0.14} c="#d97706" rot={[0, 0, Math.PI / 2.4]} />)}
    <OrgBall p={[0.15, -0.15, 0.55]} r={0.4} c="#fef3c7" s={[1.3, 0.8, 0.35]} />
  </group>
);

/** Nấm bo mềm */
const Fungus: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <Caps p={[0, -0.35, 0]} len={0.7} r={0.24} c="#fef3c7" />
    <OrgBall p={[0, 0.28, 0]} r={0.68} c="#dc2626" s={[1.25, 0.62, 0.9]} />
    {[[-0.35, 0.55, 0.45], [0.3, 0.62, 0.4], [0, 0.42, 0.6]].map((q, i) => <Ball key={i} p={q as V3} r={0.09} c="#ffffff" />)}
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* Cảnh 0: thu nhận – cơ thể – thải */}
      <Damp exact s={w(0)}>
        <Part id="organism">
          <Plant p={[-1.9, 0.25, 0]} s={1.02} />
          <Rabbit p={[2.15, -0.55, 0]} s={1.05} />
        </Part>
        <Sun p={[-3.5, 2.3, 0]} target={[-2.1, 1.2, 0]} />
        <Part id="uptake">
          <Mol kind="co2" p={[-3.55, 0.55, 0.4]} s={1.35} />
          <Flow path={[[-3.3, 0.55, 0.4], [-2.9, 0.85, 0.4], [-2.45, 1.15, 0.4]]} n={3} c="#64748b" r={0.065} speed={0.45} />
          <Flow path={[[-2.9, -1.85, 0.4], [-2.45, -1.6, 0.4], [-2.05, -1.25, 0.35]]} n={3} c="#38bdf8" r={0.065} speed={0.45} offset={0.3} />
          <Mol kind="h2o" p={[-3.15, -2.0, 0.4]} s={1.3} />
          <Mol kind="o2" p={[3.7, 1.35, 0.4]} s={1.35} />
          <Flow path={[[3.45, 1.2, 0.4], [3.25, 0.75, 0.4], [3.1, 0.25, 0.4]]} n={3} c="#38bdf8" r={0.065} speed={0.45} offset={0.15} />
          <OrgBall p={[0.35, -1.55, 0.3]} r={0.3} c="#ea580c" s={[1.3, 0.75, 0.7]} />
          <Flow path={[[0.7, -1.45, 0.35], [1.15, -1.25, 0.35], [1.6, -1.0, 0.35]]} n={3} c="#fb923c" r={0.065} speed={0.45} offset={0.5} />
        </Part>
        <Part id="waste">
          <Mol kind="o2" p={[-0.55, 1.95, 0.4]} s={1.25} />
          <Flow path={[[-1.15, 1.55, 0.4], [-0.85, 1.8, 0.4], [-0.6, 1.92, 0.4]]} n={3} c="#38bdf8" r={0.06} speed={0.4} />
          <Mol kind="co2" p={[3.75, -1.95, 0.4]} s={1.25} />
          <Flow path={[[3.15, -0.35, 0.4], [3.5, -1.1, 0.4], [3.68, -1.75, 0.4]]} n={3} c="#64748b" r={0.06} speed={0.4} offset={0.35} />
        </Part>
        <Tag show={stage === 0} p={[0.35, -2.25, 0]} tone="amber">Thức ăn</Tag>
      </Damp>

      {/* Cảnh 1: đồng hoá – dị hoá trong tế bào */}
      <Damp exact s={w(1)}>
        <OrgBall r={1.55} c="#a7f3d0" o={0.3} s={[1.85, 1.18, 0.72]} amp={0.015} />
        <Tube pts={Array.from({ length: 28 }, (_, i) => {
          const a = (i / 28) * Math.PI * 2;
          return [Math.cos(a) * 2.86, Math.sin(a) * 1.82, 0.55] as V3;
        })} r={0.045} c="#0f766e" closed seg={110} />
        <OrgBall p={[0, 0.15, 0.35]} r={0.52} c="#f59e0b" o={0.92} />
        <Part id="anabolism">
          <OrgBall p={[-1.75, 0.55, 0.45]} r={0.55} c="#16a34a" s={[1.5, 0.72, 0.6]} rot={[0, 0, 0.4]} />
          <OrgBall p={[-1.55, -0.55, 0.45]} r={0.42} c="#22c55e" s={[1.45, 0.7, 0.55]} rot={[0, 0, -0.5]} />
          <Mol kind="co2" p={[-3.55, 1.55, 0.5]} s={1.3} />
          <Mol kind="h2o" p={[-3.45, 0.55, 0.5]} s={1.3} />
          <Arrow a={[-3.05, 1.15, 0.5]} b={[-2.35, 0.85, 0.5]} c="#16a34a" r={0.045} />
          <Mol kind="glucose" p={[-1.75, -1.45, 0.55]} s={1.55} />
          <Tag show={stage === 1} p={[-1.75, 1.72, 0]} tone="emerald">Chất đơn giản → phức tạp · tích luỹ năng lượng</Tag>
        </Part>
        <Part id="catabolism">
          <OrgBall p={[1.8, 0.45, 0.45]} r={0.62} c="#f97316" s={[1.55, 0.78, 0.65]} rot={[0, 0, -0.35]} />
          <Tube pts={[[1.25, 0.45, 0.85], [1.6, 0.75, 0.9], [1.95, 0.3, 0.9], [2.35, 0.6, 0.85]]} r={0.07} c="#c2410c" seg={40} />
          <Mol kind="glucose" p={[3.35, 1.5, 0.5]} s={1.35} />
          <Arrow a={[3.0, 1.2, 0.5]} b={[2.45, 0.85, 0.5]} c="#dc2626" r={0.045} />
          <Mol kind="co2" p={[3.5, -0.65, 0.5]} s={1.25} />
          <Mol kind="h2o" p={[2.85, -1.45, 0.5]} s={1.25} />
          <Tag show={stage === 1} p={[1.8, 1.72, 0]} tone="rose">Phức tạp → đơn giản · giải phóng năng lượng</Tag>
        </Part>
        <Part id="atp">
          <Mol kind="atp" p={[0, -1.35, 0.65]} s={1.9} />
          <Flow path={[[-1.2, -1.15, 0.6], [-0.55, -1.3, 0.65], [-0.2, -1.35, 0.65]]} n={3} c="#fbbf24" r={0.06} speed={0.45} />
          <Flow path={[[1.35, -0.35, 0.6], [0.85, -0.95, 0.65], [0.3, -1.3, 0.65]]} n={3} c="#fbbf24" r={0.06} speed={0.45} offset={0.3} />
        </Part>
      </Damp>

      {/* Cảnh 2: ba giai đoạn chuyển hoá năng lượng */}
      <Damp exact s={w(2)}>
        <Part id="synthesis">
          <Sun p={[-3.45, 2.05, 0]} target={[-2.7, 0.7, 0]} />
          <Plant p={[-2.75, -0.35, 0]} s={0.88} />
          <Mol kind="glucose" p={[-1.55, 0.95, 0.5]} s={1.6} />
          <Tag show={stage === 2} p={[-2.75, -2.35, 0]} tone="amber">1 · Tổng hợp</Tag>
        </Part>
        <Arrow a={[-1.25, 0.55, 0.4]} b={[-0.55, 0.35, 0.4]} c="#f59e0b" r={0.05} />
        <Part id="breakdown">
          <OrgBall p={[0.35, 0.15, 0.3]} r={0.85} c="#f97316" s={[1.55, 0.85, 0.7]} rot={[0, 0, -0.3]} />
          <Tube pts={[[-0.35, 0.15, 0.85], [0.05, 0.55, 0.9], [0.45, 0.0, 0.9], [0.95, 0.35, 0.8]]} r={0.085} c="#c2410c" seg={44} />
          <Mol kind="o2" p={[0.1, 1.55, 0.5]} s={1.3} />
          <Mol kind="co2" p={[1.15, -1.05, 0.5]} s={1.25} />
          <Tag show={stage === 2} p={[0.35, -2.35, 0]} tone="rose">2 · Phân giải (hô hấp)</Tag>
        </Part>
        <Arrow a={[1.45, 0.35, 0.4]} b={[2.1, 0.35, 0.4]} c="#f59e0b" r={0.05} />
        <Part id="atp">
          <Mol kind="atp" p={[1.8, 1.25, 0.55]} s={1.7} />
        </Part>
        <Part id="mobilisation">
          <Rabbit p={[3.0, -0.75, 0]} s={0.92} />
          <Spin speed={1.6} position={[3.15, 1.15, 0.4]}>
            <Ring R={0.34} r={0.045} c="#7c3aed" />
            <Ball p={[0.34, 0, 0]} r={0.09} c="#a78bfa" />
            <Ball p={[-0.34, 0, 0]} r={0.09} c="#c4b5fd" />
          </Spin>
          <Flow path={[[2.65, 0.35, 0.45], [2.85, 0.75, 0.45], [3.05, 1.0, 0.45]]} n={3} c="#fb923c" r={0.06} speed={0.5} />
          <Tag show={stage === 2} p={[3.0, -2.35, 0]} tone="slate">3 · Huy động → nhiệt</Tag>
        </Part>
      </Damp>

      {/* Cảnh 3: tự dưỡng – dị dưỡng */}
      <Damp exact s={w(3)}>
        <Part id="autotroph">
          <Plant p={[-2.55, -0.1, 0]} s={1.05} />
          <Sun p={[-3.75, 2.25, 0]} target={[-2.8, 1.1, 0]} />
          <Caps p={[-1.15, -1.55, 0.35]} len={0.55} r={0.24} c="#0d9488" rot={[0, 0, 1.1]} />
          <Caps p={[-0.55, -1.95, 0.35]} len={0.45} r={0.2} c="#14b8a6" rot={[0, 0, 0.5]} />
          <Tag show={stage === 3} p={[-2.55, -2.5, 0]} tone="emerald">Quang tự dưỡng · hoá tự dưỡng</Tag>
        </Part>
        <Arrow a={[-0.85, 0.35, 0.4]} b={[0.35, 0.35, 0.4]} c="#16a34a" r={0.05} />
        <Tag show={stage === 3} p={[-0.25, 0.85, 0]} tone="emerald">Chất hữu cơ</Tag>
        <Part id="heterotroph">
          <Rabbit p={[2.15, 0.45, 0]} s={1.0} />
          <Fungus p={[1.35, -1.55, 0]} s={1.05} />
          <Caps p={[3.15, -1.7, 0.3]} len={0.5} r={0.22} c="#a855f7" rot={[0, 0, 1.2]} />
          <Tag show={stage === 3} p={[2.15, -2.5, 0]} tone="amber">Động vật · nấm · đa số vi khuẩn</Tag>
        </Part>
      </Damp>

      <Label id="uptake" p={[-3.35, 2.85, 0]} anchor={[-3.35, 1.0, 0.4]} onlySelected />
      <Label id="organism" p={[0.1, 2.35, 0]} anchor={[-1.9, 1.55, 0.3]} />
      <Label id="waste" p={[3.55, 2.35, 0]} anchor={[3.7, -1.7, 0.4]} onlySelected />
      <Label id="anabolism" p={[-1.75, -2.35, 0]} anchor={[-1.75, -0.9, 0.5]} />
      <Label id="catabolism" p={[1.95, -2.35, 0]} anchor={[2.3, -0.35, 0.6]} />
      <Label id="atp" p={[kf(t, [5.5, 0, 1.8, 5.5]), kf(t, [0, 2.35, 2.15, 0]), 0.6]} anchor={[kf(t, [5.5, 0, 1.8, 5.5]), kf(t, [0, -1.05, 1.5, 0]), 0.65]} />
      <Label id="synthesis" p={[-2.75, 2.45, 0]} anchor={[-2.75, 1.25, 0.3]} onlySelected />
      <Label id="breakdown" p={[0.35, 2.45, 0]} anchor={[0.35, 0.85, 0.6]} onlySelected />
      <Label id="mobilisation" p={[3.1, 2.45, 0]} anchor={[3.1, 1.5, 0.4]} onlySelected />
      <Label id="autotroph" p={[-2.55, 2.5, 0]} anchor={[-2.55, 1.65, 0.3]} />
      <Label id="heterotroph" p={[2.15, 2.5, 0]} anchor={[2.5, 1.35, 0.4]} />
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
