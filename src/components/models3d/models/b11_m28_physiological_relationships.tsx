import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Caps, Damp, kf } from '../engine';
import { OrgBall, Sun, Mol } from './b11_shared';

const parts: ModelDef['parts'] = [
  { id: 'photosynthesis', nameVi: 'Quang hợp', nameEn: 'Photosynthesis', ipa: '/ˌfəʊtəʊˈsɪnθəsɪs/', color: '#16a34a', stages: [0], descVi: 'Tạo chất hữu cơ và oxygen từ CO₂, nước nhờ ánh sáng; nguồn vật chất cho sinh trưởng, ra hoa.', descEn: 'Makes organic matter and oxygen, supplying growth and flowering.' },
  { id: 'water_minerals', nameVi: 'Trao đổi nước, khoáng', nameEn: 'Water and mineral exchange', ipa: '/ˈwɔːtə ənd ˈmɪnərəl/', color: '#0284c7', stages: [0], descVi: 'Rễ hút nước, khoáng; thiếu nước khí khổng đóng, quang hợp giảm, cây chậm lớn, rụng hoa quả.', descEn: 'Roots absorb water and minerals; shortage closes stomata and slows growth.' },
  { id: 'plant_hormone', nameVi: 'Hormone, quang chu kì', nameEn: 'Hormones and photoperiod', ipa: '/ˈhɔːməʊnz/', color: '#db2777', stages: [0], descVi: 'Auxin, gibberellin thúc sinh trưởng; quang chu kì, florigen điều khiển ra hoa; ethylene chín quả.', descEn: 'Hormones and photoperiod regulate growth, flowering and ripening.' },
  { id: 'digestion', nameVi: 'Tiêu hoá', nameEn: 'Digestion', ipa: '/daɪˈdʒestʃən/', color: '#f59e0b', stages: [1], descVi: 'Phân giải thức ăn thành chất dinh dưỡng hấp thụ vào máu nuôi mọi tế bào.', descEn: 'Breaks food into nutrients absorbed into the blood.' },
  { id: 'respiration', nameVi: 'Hô hấp', nameEn: 'Respiration', ipa: '/ˌrespəˈreɪʃn/', color: '#0ea5e9', stages: [1], descVi: 'Lấy oxygen, thải CO₂; hô hấp tế bào giải phóng năng lượng ATP cho mọi hoạt động.', descEn: 'Takes in oxygen and releases carbon dioxide; cells release ATP.' },
  { id: 'circulation', nameVi: 'Tuần hoàn', nameEn: 'Circulation', ipa: '/ˌsɜːkjəˈleɪʃn/', color: '#dc2626', stages: [1, 2], descVi: 'Vận chuyển dinh dưỡng, oxygen, hormone tới tế bào và chất thải tới cơ quan bài tiết.', descEn: 'Transports nutrients, oxygen and hormones, and wastes to excretory organs.' },
  { id: 'excretion_immunity', nameVi: 'Bài tiết và miễn dịch', nameEn: 'Excretion and immunity', ipa: '/ɪkˈskriːʃn/', color: '#7c3aed', stages: [1], descVi: 'Thận thải chất độc, giữ cân bằng nước muối; miễn dịch chống mầm bệnh bảo vệ các hệ cơ quan.', descEn: 'Kidneys remove wastes; immunity defends all organ systems.' },
  { id: 'nervous_endocrine', nameVi: 'Thần kinh – nội tiết', nameEn: 'Nervous and endocrine control', ipa: '/ˈnɜːvəs ənd ˈendəʊkrɪn/', color: '#a855f7', stages: [2], descVi: 'Hệ thần kinh và hormone điều hoà, phối hợp mọi quá trình, ví dụ tăng nhịp tim, thở khi vận động.', descEn: 'Nerves and hormones coordinate all body processes.' },
  { id: 'homeostasis', nameVi: 'Cân bằng nội môi', nameEn: 'Homeostasis', ipa: '/ˌhəʊmiəˈsteɪsɪs/', color: '#0d9488', stages: [2], descVi: 'Điều hoà ngược giữ ổn định nhiệt độ, glucose, nước, muối, pH trong cơ thể.', descEn: 'Negative feedback keeps temperature, glucose, water and pH stable.' },
  { id: 'disorder_chain', nameVi: 'Rối loạn liên hoàn', nameEn: 'Chain of disorders', ipa: '/tʃeɪn ɒv dɪsˈɔːdəz/', color: '#ea580c', stages: [3], descVi: 'Một hệ rối loạn kéo theo nhiều hệ khác: suy thận gây tăng huyết áp, thiếu máu, xương yếu.', descEn: 'Disorder in one system affects many others.' },
];

const Leaf: React.FC<{ p: [number, number, number]; rot?: number; s?: number; c?: string }> = ({ p, rot = 0, s = 1, c = '#22c55e' }) => (
  <group position={p} scale={s} rotation={[0, 0, rot]}>
    <OrgBall r={0.5} c={c} s={[1.7, 0.6, 0.35]} />
    <Tube pts={[[-0.8, 0, 0.16], [0, 0.04, 0.18], [0.85, 0.08, 0.14]]} r={0.03} c="#15803d" seg={28} />
  </group>
);

const Heart: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <OrgBall p={[-0.28, 0.25, 0]} r={0.42} c="#ef4444" />
    <OrgBall p={[0.28, 0.25, 0]} r={0.42} c="#dc2626" />
    <OrgBall p={[0, -0.32, 0]} r={0.48} c="#b91c1c" s={[0.95, 1.25, 0.8]} />
    <Tube pts={[[-0.15, 0.55, 0.25], [-0.3, 0.95, 0.3], [-0.15, 1.2, 0.3]]} r={0.11} c="#f87171" seg={28} />
    <Tube pts={[[0.25, 0.55, 0.25], [0.45, 0.9, 0.3]]} r={0.1} c="#38bdf8" seg={24} />
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Sun p={[3.55, 2.35, 0]} target={[0.45, 1.15, 0]} />
        <OrgBall p={[0, -2.55, -0.2]} r={0.65} c="#92400e" s={[4.6, 0.7, 0.95]} amp={0.06} />
        <Tube pts={[[0, -2.05, 0.15], [0.05, -0.7, 0.2], [0, 0.75, 0.25]]} r={0.12} c="#15803d" seg={44} />
        <Part id="photosynthesis">
          <Leaf p={[-1.15, 0.55, 0.15]} rot={0.55} s={1.2} />
          <Leaf p={[1.2, 0.9, 0.15]} rot={-0.45} s={1.2} />
          <Leaf p={[-0.75, 1.55, 0.15]} rot={0.7} s={1.0} c="#4ade80" />
          <Mol kind="co2" p={[-2.75, 1.85, 0.6]} s={1.15} />
          <Mol kind="o2" p={[2.15, 0.15, 0.65]} s={1.15} />
          <Flow path={[[-2.45, 1.7, 0.65], [-1.75, 1.25, 0.65], [-1.25, 0.85, 0.65]]} n={3} c="#dc2626" r={0.06} speed={0.45} />
          <Tag show={stage === 0} p={[-2.75, 2.55, 0]} tone="emerald">CO₂ + nước + ánh sáng → chất hữu cơ + O₂</Tag>
        </Part>
        <Part id="water_minerals">
          {[[-0.55, -2.15], [0, -2.3], [0.55, -2.15]].map(([x, y], i) => (
            <Tube key={i} pts={[[0, -1.95, 0.35], [x * 0.7, y + 0.15, 0.42], [x, y - 0.25, 0.42]]} r={0.045} c="#d6a35c" seg={28} />
          ))}
          <Flow path={[[0.35, -2.15, 0.6], [0.28, -1.15, 0.62], [0.3, -0.15, 0.62], [0.75, 0.65, 0.6]]} n={4} c="#38bdf8" r={0.065} speed={0.5} />
          <OrgBall p={[-2.95, -2.15, 0.35]} r={0.55} c="#38bdf8" o={0.7} s={[1.45, 0.62, 0.8]} />
          <Tag show={stage === 0} p={[-2.95, -1.15, 0]} tone="sky">Thiếu nước: khí khổng đóng, quang hợp giảm</Tag>
        </Part>
        <Part id="plant_hormone">
          <Ball p={[0.55, 1.95, 0.5]} r={0.3} c="#f472b6" />
          <Ball p={[0.05, 2.25, 0.5]} r={0.24} c="#f9a8d4" />
          <Ball p={[1.05, 2.25, 0.5]} r={0.24} c="#ec4899" />
          <Ball p={[-1.65, -0.55, 0.5]} r={0.36} c="#f97316" />
          <Tag show={stage === 0} p={[0.55, 2.9, 0]} tone="rose">Đủ dinh dưỡng + quang chu kì → ra hoa</Tag>
          <Tag show={stage === 0} p={[2.85, -1.35, 0]} tone="amber">Thừa đạm: nhiều lá, chậm hoa, dễ sâu bệnh</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(1)}>
        <Part id="digestion">
          <OrgBall p={[-2.95, 0.55, 0.2]} r={0.72} c="#fbbf24" s={[1.05, 1.2, 0.8]} />
          <Tube pts={[[-2.95, 1.95, 0.45], [-2.9, 1.35, 0.55], [-2.95, 1.15, 0.58]]} r={0.09} c="#f59e0b" seg={28} />
          <Tube pts={[[-3.35, -0.25, 0.55], [-2.85, -0.55, 0.62], [-2.4, -0.2, 0.55], [-2.85, 0.08, 0.6]]} r={0.11} c="#fb923c" seg={48} />
          <Flow path={[[-2.35, 0.45, 0.7], [-1.7, 0.55, 0.7], [-1.05, 0.55, 0.7]]} n={3} c="#f59e0b" r={0.065} speed={0.45} />
          <Tag show={stage === 1} p={[-2.95, 2.65, 0]} tone="amber">Tiêu hoá: chất dinh dưỡng</Tag>
        </Part>
        <Part id="respiration">
          <OrgBall p={[-0.55, 1.55, 0.2]} r={0.62} c="#7dd3fc" s={[0.8, 1.3, 0.65]} rot={[0, 0, 0.25]} />
          <OrgBall p={[0.65, 1.55, 0.2]} r={0.62} c="#38bdf8" s={[0.8, 1.3, 0.65]} rot={[0, 0, -0.25]} />
          <Tube pts={[[0.05, 2.85, 0.45], [0.05, 2.2, 0.52], [0.05, 1.95, 0.55]]} r={0.09} c="#bae6fd" seg={28} />
          <Mol kind="o2" p={[-1.55, 2.35, 0.7]} />
          <Mol kind="co2" p={[1.75, 2.35, 0.7]} />
          <Tag show={stage === 1} p={[0.05, -2.75, 0]} tone="sky">Hô hấp: O₂ vào · CO₂ ra · ATP cho tế bào</Tag>
        </Part>
        <Part id="circulation">
          <Heart p={[0.05, 0.15, 0.45]} s={0.95} />
          <Flow path={[[-0.65, 0.55, 0.85], [-1.45, 0.15, 0.85], [-2.15, -0.65, 0.8]]} n={3} c="#dc2626" r={0.06} speed={0.5} />
          <Flow path={[[0.75, 0.55, 0.85], [1.55, 0.15, 0.85], [2.25, -0.65, 0.8]]} n={3} c="#dc2626" r={0.06} speed={0.5} offset={0.4} />
          <Tag show={stage === 1} p={[0.05, -1.45, 0]} tone="rose">Tuần hoàn nối mọi hệ cơ quan</Tag>
        </Part>
        <Part id="excretion_immunity">
          <OrgBall p={[2.75, 0.85, 0.3]} r={0.52} c="#a855f7" s={[0.8, 1.25, 0.7]} rot={[0, 0, 0.35]} />
          <OrgBall p={[3.45, 0.85, 0.3]} r={0.52} c="#9333ea" s={[0.8, 1.25, 0.7]} rot={[0, 0, -0.35]} />
          <Ball p={[2.55, -1.15, 0.6]} r={0.3} c="#f8fafc" />
          <Ball p={[3.25, -1.55, 0.6]} r={0.24} c="#e2e8f0" />
          <Ball p={[3.45, -0.75, 0.6]} r={0.2} c="#84cc16" />
          <Tube pts={[[3.32, -0.62, 0.72], [3.55, -0.45, 0.72]]} r={0.035} c="#65a30d" seg={16} />
          <Tag show={stage === 1} p={[3.05, 2.15, 0]} tone="slate">Thận thải độc · giữ nước, muối</Tag>
          <Tag show={stage === 1} p={[2.95, -2.45, 0]} tone="emerald">Bạch cầu chống mầm bệnh</Tag>
        </Part>
        <Tag show={stage === 1} p={[-2.85, -2.45, 0]} tone="slate">Thiếu dinh dưỡng: chậm lớn, dậy thì muộn</Tag>
      </Damp>

      <Damp exact s={w(2)}>
        <Part id="nervous_endocrine">
          <OrgBall p={[-2.65, 1.55, 0.25]} r={0.78} c="#f9a8d4" s={[1.3, 0.95, 0.8]} />
          <Tube pts={[[-3.05, 1.75, 0.72], [-2.65, 1.45, 0.78], [-2.25, 1.8, 0.72]]} r={0.05} c="#db2777" seg={36} />
          <Tube pts={[[-2.65, 0.85, 0.55], [-2.6, -0.25, 0.6], [-2.65, -1.45, 0.6]]} r={0.09} c="#fbbf24" seg={40} />
          {[-0.15, -0.85, -1.45].map((y, i) => (
            <React.Fragment key={i}>
              <Tube pts={[[-2.62, y, 0.65], [-3.35, y - 0.3, 0.68]]} r={0.04} c="#f59e0b" seg={24} />
              <Tube pts={[[-2.62, y, 0.65], [-1.9, y - 0.3, 0.68]]} r={0.04} c="#f59e0b" seg={24} />
            </React.Fragment>
          ))}
          <Tag show={stage === 2} p={[-2.65, 2.85, 0]} tone="rose">Não – tuỷ sống: tín hiệu nhanh</Tag>
        </Part>
        <Part id="circulation">
          <Heart p={[0.35, 0.55, 0.4]} s={1.05} />
          <Flow path={[[0.95, 1.05, 0.85], [1.85, 1.45, 0.85], [2.65, 1.35, 0.8]]} n={3} c="#a855f7" r={0.065} speed={0.45} />
          <Tag show={stage === 2} p={[0.35, -1.05, 0]} tone="rose">Chạy nhanh: tim, thở tăng · mồ hôi thải nhiệt</Tag>
        </Part>
        <Part id="homeostasis">
          <OrgBall p={[3.0, 1.15, 0.3]} r={0.68} c="#5eead4" s={[1.1, 1.05, 0.8]} />
          <Mol kind="glucose" p={[3.0, 1.15, 0.85]} s={0.95} />
          <Arrow a={[2.15, 2.15, 0.7]} b={[2.72, 1.72, 0.75]} c="#0d9488" r={0.045} />
          <Arrow a={[3.85, 2.15, 0.7]} b={[3.3, 1.72, 0.75]} c="#f59e0b" r={0.045} />
          <Tag show={stage === 2} p={[2.05, 2.65, 0]} tone="emerald">Insulin hạ glucose</Tag>
          <Tag show={stage === 2} p={[3.75, 2.65, 0]} tone="amber">Glucagon nâng glucose</Tag>
          <Caps p={[3.0, -0.85, 0.55]} len={1.25} r={0.17} c="#e0f2fe" />
          <Ball p={[3.0, -1.45, 0.72]} r={0.2} c="#dc2626" />
          <Tube pts={[[3.0, -1.3, 0.78], [3.0, -0.35, 0.78]]} r={0.055} c="#dc2626" seg={24} />
          <Tag show={stage === 2} p={[3.0, -2.35, 0]} tone="sky">Nhiệt độ · nước · muối · pH ổn định</Tag>
        </Part>
        <Tag show={stage === 2} p={[-1.15, -2.75, 0]} tone="slate">Điều hoà ngược: lệch → đưa về cân bằng</Tag>
      </Damp>

      <Damp exact s={w(3)}>
        <Part id="disorder_chain">
          <OrgBall p={[-3.05, 1.35, 0.3]} r={0.58} c="#c084fc" s={[0.8, 1.25, 0.7]} rot={[0, 0, 0.35]} />
          <Tag show={stage === 3} p={[-3.05, 2.55, 0]} tone="slate">Suy thận</Tag>
          <Arrow a={[-2.25, 1.55, 0.65]} b={[-1.35, 1.75, 0.65]} c="#ea580c" r={0.05} />
          <Heart p={[-0.55, 1.45, 0.4]} s={0.8} />
          <Tag show={stage === 3} p={[-0.55, 2.75, 0]} tone="rose">Huyết áp tăng</Tag>
          <Arrow a={[0.25, 1.65, 0.65]} b={[1.15, 1.75, 0.65]} c="#ea580c" r={0.05} />
          <Ball p={[1.95, 1.55, 0.55]} r={0.42} c="#fca5a5" />
          <Ball p={[1.8, 1.65, 0.9]} r={0.18} c="#f8fafc" />
          <Tag show={stage === 3} p={[1.95, 2.55, 0]} tone="slate">Thiếu máu</Tag>
          <Arrow a={[2.55, 1.25, 0.65]} b={[3.15, 0.65, 0.65]} c="#ea580c" r={0.05} />
          <Caps p={[3.45, -0.15, 0.5]} len={1.25} r={0.24} c="#fef3c7" rot={[0, 0, 0.35]} />
          <Tag show={stage === 3} p={[3.35, -1.25, 0]} tone="amber">Xương yếu</Tag>
          <Tag show={stage === 3} p={[0, 0.15, 0]} tone="rose">Một hệ rối loạn kéo theo nhiều hệ khác</Tag>
        </Part>
        <Leaf p={[-3.25, -1.55, 0.2]} rot={0.55} c="#a3e635" />
        <Leaf p={[-1.95, -1.25, 0.2]} rot={-0.45} c="#84cc16" />
        <Tag show={stage === 3} p={[-2.6, -2.65, 0]} tone="emerald">Cây: bón cân đối · tưới hợp lí</Tag>
        <Ball p={[0.75, -1.55, 0.55]} r={0.42} c="#f97316" />
        <Ball p={[1.65, -1.75, 0.55]} r={0.36} c="#84cc16" />
        <Caps p={[2.55, -2.05, 0.5]} len={0.95} r={0.2} c="#38bdf8" rot={[0, 0, 1.35]} />
        <Tag show={stage === 3} p={[1.55, -2.85, 0]} tone="sky">Người: ăn đủ chất · vận động · ngủ đủ · khám định kì</Tag>
      </Damp>

      <Label id="photosynthesis" p={[-3.55, 0.35, 0.7]} anchor={[-1.15, 0.65, 0.65]} />
      <Label id="water_minerals" p={[3.55, -2.65, 0.7]} anchor={[0.3, -1.65, 0.75]} onlySelected />
      <Label id="plant_hormone" p={[3.55, 0.85, 0.7]} anchor={[0.6, 2.05, 0.7]} onlySelected />
      <Label id="digestion" p={[-3.65, 1.55, 0.7]} anchor={[-2.95, 0.65, 0.8]} />
      <Label id="respiration" p={[0.05, 3.05, 0.7]} anchor={[0.05, 1.95, 0.75]} onlySelected />
      <Label id="circulation" p={[-1.65, -1.85, 0.85]} anchor={[0.05, 0.2, 0.95]} />
      <Label id="excretion_immunity" p={[3.65, 0.15, 0.8]} anchor={[3.05, 0.9, 0.8]} onlySelected />
      <Label id="nervous_endocrine" p={[-3.65, -2.55, 0.8]} anchor={[-2.65, 1.45, 0.9]} />
      <Label id="homeostasis" p={[1.25, 2.95, 0.9]} anchor={[3.0, 1.3, 0.95]} onlySelected />
      <Label id="disorder_chain" p={[-3.65, -0.35, 0.8]} anchor={[-3.0, 1.35, 0.8]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m28_physiological_relationships',
  titleVi: 'Quan hệ giữa các quá trình sinh lí trong cơ thể',
  titleEn: 'Relationships Between Physiological Processes',
  source: 'SGK Sinh học 11 KNTT – Bài 28',
  parts,
  stages: [
    { titleVi: 'Ở thực vật', titleEn: 'In plants', descVi: 'Nước, khoáng, quang hợp, hô hấp, hormone và quang chu kì liên hệ quyết định sinh trưởng, ra hoa, đậu quả.', descEn: 'Water, minerals, photosynthesis, hormones and photoperiod govern growth and flowering.' },
    { titleVi: 'Ở động vật và người', titleEn: 'In animals and humans', descVi: 'Tiêu hoá, hô hấp, tuần hoàn, bài tiết và miễn dịch phối hợp cung cấp, vận chuyển và bảo vệ cơ thể.', descEn: 'Digestion, respiration, circulation, excretion and immunity work together.' },
    { titleVi: 'Điều hoà và cân bằng nội môi', titleEn: 'Control and homeostasis', descVi: 'Thần kinh, hormone và điều hoà ngược giữ ổn định nhiệt độ, glucose, nước, muối và pH.', descEn: 'Nerves, hormones and negative feedback maintain homeostasis.' },
    { titleVi: 'Rối loạn liên hoàn và chăm sóc', titleEn: 'Chain disorders and care', descVi: 'Một hệ rối loạn kéo theo nhiều hệ khác; chăm sóc cây, vật nuôi và sức khoẻ phải toàn diện.', descEn: 'Disorder spreads between systems; care must be holistic.' },
  ],
  Scene,
  camera: [0, 0.3, 9.8],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
};
export default def;
