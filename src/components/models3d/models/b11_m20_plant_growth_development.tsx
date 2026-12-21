import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Caps, Damp, kf, Ring } from '../engine';
import { OrgBall, Sun } from './b11_shared';

const parts: ModelDef['parts'] = [
  { id: 'apical_meristem', nameVi: 'Mô phân sinh đỉnh', nameEn: 'Apical meristem', ipa: '/ˈeɪpɪkl ˈmerɪstem/', color: '#16a34a', stages: [0], descVi: 'Ở đỉnh ngọn, đỉnh rễ, tạo tế bào mới làm thân, rễ dài ra (sinh trưởng sơ cấp).', descEn: 'At shoot and root tips, producing primary growth in length.' },
  { id: 'lateral_meristem', nameVi: 'Mô phân sinh bên (tượng tầng)', nameEn: 'Lateral meristem (cambium)', ipa: '/ˈkæmbiəm/', color: '#b45309', stages: [0], descVi: 'Tạo gỗ thứ cấp vào trong, rây thứ cấp ra ngoài, làm thân, rễ to ra.', descEn: 'Produces secondary xylem and phloem, increasing thickness.' },
  { id: 'auxin_gibberellin', nameVi: 'Auxin và gibberellin', nameEn: 'Auxin and gibberellin', ipa: '/ˈɔːksɪn/', color: '#db2777', stages: [1], descVi: 'Auxin kéo dài tế bào, ưu thế ngọn, ra rễ; gibberellin vươn thân, phá ngủ, nảy mầm.', descEn: 'Auxin elongates cells and roots; gibberellin elongates stems and breaks dormancy.' },
  { id: 'cytokinin', nameVi: 'Cytokinin', nameEn: 'Cytokinin', ipa: '/ˌsaɪtəʊˈkaɪnɪn/', color: '#0d9488', stages: [1], descVi: 'Kích thích phân chia tế bào, chồi bên, làm chậm hoá già lá.', descEn: 'Stimulates cell division and side buds, delays leaf ageing.' },
  { id: 'aba_ethylene', nameVi: 'ABA và ethylene', nameEn: 'Abscisic acid and ethylene', ipa: '/ˈeθɪliːn/', color: '#ea580c', stages: [1, 3], descVi: 'ABA giữ ngủ, đóng khí khổng; ethylene thúc quả chín, rụng lá, quả.', descEn: 'ABA maintains dormancy; ethylene promotes ripening and leaf fall.' },
  { id: 'photoperiodism', nameVi: 'Quang chu kì', nameEn: 'Photoperiodism', ipa: '/ˌfəʊtəʊˈpɪəriədɪzəm/', color: '#f59e0b', stages: [2], descVi: 'Lá cảm nhận độ dài đêm qua phytochrome, quyết định cây ngày dài, ngày ngắn ra hoa.', descEn: 'Leaves sense night length via phytochrome to control flowering.' },
  { id: 'phytochrome', nameVi: 'Phytochrome ở lá', nameEn: 'Phytochrome in leaves', ipa: '/ˈfaɪtəkrəʊm/', color: '#65a30d', stages: [2], descVi: 'Sắc tố nhạy sáng cảm nhận ngày, đêm, tạo tín hiệu ra hoa vận chuyển tới đỉnh ngọn.', descEn: 'Light-sensitive pigment that detects day and night length.' },
  { id: 'dormancy_germination', nameVi: 'Ngủ và nảy mầm', nameEn: 'Dormancy and germination', ipa: '/ˈdɔːmənsi/', color: '#0284c7', stages: [3], descVi: 'ABA giữ hạt ngủ; đủ nước, oxy, nhiệt độ và gibberellin giúp hạt nảy mầm.', descEn: 'ABA maintains dormancy; water, oxygen, warmth and gibberellin trigger germination.' },
];

const Leaf: React.FC<{ p: [number, number, number]; rot?: number; s?: number; c?: string }> = ({ p, rot = 0, s = 1, c = '#22c55e' }) => (
  <group position={p} scale={s} rotation={[0, 0, rot]}>
    <OrgBall r={0.5} c={c} s={[1.7, 0.6, 0.35]} />
    <Tube pts={[[-0.8, 0, 0.16], [0, 0.04, 0.18], [0.85, 0.08, 0.14]]} r={0.03} c="#15803d" seg={28} />
  </group>
);
const Flower: React.FC<{ p: [number, number, number]; c?: string }> = ({ p, c = '#f472b6' }) => (
  <group position={p}>
    {[0, 1, 2, 3, 4, 5].map(i => <Ball key={i} p={[Math.cos(i * 1.047) * 0.34, Math.sin(i * 1.047) * 0.34, 0]} r={0.22} c={c} />)}
    <Ball p={[0, 0, 0.18]} r={0.2} c="#f59e0b" />
  </group>
);

const PhotoPlant: React.FC<{ x: number; baseY: number; flower: boolean; flowerC?: string }> = ({ x, baseY, flower, flowerC = '#f472b6' }) => (
  <group>
    <OrgBall p={[x, baseY - 0.12, 0]} r={0.42} c="#92400e" s={[1.35, 0.4, 0.8]} amp={0.05} />
    <Tube pts={[[x, baseY, 0.1], [x + 0.04, baseY + 0.55, 0.15], [x, baseY + 1.05, 0.2]]} r={0.09} c="#15803d" seg={36} />
    <Leaf p={[x - 0.52, baseY + 0.55, 0.1]} rot={0.55} s={0.68} />
    <Leaf p={[x + 0.52, baseY + 0.78, 0.1]} rot={-0.45} s={0.68} />
    {flower ? (
      <group position={[x, baseY + 1.32, 0.4]} scale={0.72}><Flower p={[0, 0, 0]} c={flowerC} /></group>
    ) : <Ball p={[x, baseY + 1.18, 0.4]} r={0.18} c="#4ade80" />}
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <OrgBall p={[0, -2.75, -0.2]} r={0.65} c="#92400e" s={[5.2, 0.55, 0.9]} amp={0.05} />
        <Part id="apical_meristem">
          <Tube pts={[[-2.25, -2.3, 0.15], [-2.15, -0.6, 0.2], [-2.25, 1.25, 0.25]]} r={0.13} c="#15803d" seg={48} />
          <Ball p={[-2.25, 1.55, 0.45]} r={0.3} c="#4ade80" />
          <Leaf p={[-3.05, 0.65, 0.15]} rot={0.6} /><Leaf p={[-1.45, 1.0, 0.15]} rot={-0.5} />
          <Tube pts={[[-2.25, -2.3, 0.2], [-2.75, -2.85, 0.3]]} r={0.08} c="#d6a35c" seg={24} />
          <Tube pts={[[-2.2, -2.3, 0.2], [-1.7, -2.9, 0.3]]} r={0.08} c="#d6a35c" seg={24} />
          <Arrow a={[-3.45, 0.35, 0.55]} b={[-3.45, 1.55, 0.55]} c="#16a34a" r={0.05} />
          <Tag show={stage === 0} p={[-2.25, 2.45, 0]} tone="emerald">Sơ cấp: dài ra ↑</Tag>
        </Part>
        <Part id="lateral_meristem">
          <OrgBall p={[1.75, -0.15, 0]} r={1.25} c="#d6a35c" s={[1.25, 1.45, 0.65]} amp={0.02} />
          <Ring p={[1.75, -0.15, 0.72]} R={1.02} r={0.07} c="#92400e" />
          <Ring p={[1.75, -0.15, 0.76]} R={0.72} r={0.06} c="#b45309" />
          <Ring p={[1.75, -0.15, 0.8]} R={0.42} r={0.055} c="#d97706" />
          <Ball p={[1.75, -0.15, 0.85]} r={0.16} c="#78350f" />
          <Arrow a={[0.15, -0.15, 0.75]} b={[0.75, -0.15, 0.75]} c="#b45309" r={0.045} />
          <Arrow a={[3.35, -0.15, 0.75]} b={[2.75, -0.15, 0.75]} c="#b45309" r={0.045} />
          <Tag show={stage === 0} p={[1.75, 2.15, 0]} tone="amber">Thứ cấp: thân to ra · vòng năm</Tag>
          <Tag show={stage === 0} p={[1.75, -2.35, 0]} tone="slate">Gỗ vào trong · rây ra ngoài</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(1)}>
        <Tube pts={[[0, -2.35, 0.1], [0.05, -0.5, 0.15], [0, 1.25, 0.2]]} r={0.14} c="#15803d" seg={48} />
        <Leaf p={[-1.0, 0.35, 0.1]} rot={0.55} s={1.1} /><Leaf p={[1.05, 0.7, 0.1]} rot={-0.45} s={1.1} />
        <Ball p={[0, 1.55, 0.45]} r={0.26} c="#4ade80" />
        <Ball p={[1.45, -0.75, 0.4]} r={0.44} c="#f97316" /><Ball p={[-1.4, -1.05, 0.4]} r={0.36} c="#84cc16" />
        <Part id="auxin_gibberellin">
          {[[-3.25, 1.85], [-2.7, 2.2], [-3.6, 1.15]].map(([x, y], i) => <Ball key={i} p={[x, y, 0.55]} r={0.25} c="#db2777" />)}
          <Flow path={[[-2.9, 1.65, 0.6], [-1.8, 1.45, 0.6], [-0.6, 1.45, 0.6]]} n={3} c="#db2777" r={0.065} speed={0.45} />
          <Arrow a={[-3.25, -0.35, 0.55]} b={[-3.25, 0.75, 0.55]} c="#db2777" r={0.045} />
          <OrgBall p={[-3.25, -1.25, 0.2]} r={0.45} c="#fde68a" s={[1.1, 0.85, 0.75]} />
          <Tube pts={[[-3.25, -0.9, 0.35], [-3.15, -0.25, 0.4]]} r={0.07} c="#65a30d" seg={24} />
          <Tag show={stage === 1} p={[-2.85, -2.35, 0]} tone="rose">Kéo dài · ưu thế ngọn · nảy mầm</Tag>
        </Part>
        <Part id="cytokinin">
          {[[-1.15, -2.35], [-0.6, -2.6], [-1.65, -2.65]].map(([x, y], i) => <Ball key={i} p={[x, y, 0.55]} r={0.2} c="#0d9488" />)}
          <Flow path={[[-1.0, -2.35, 0.6], [-0.85, -1.35, 0.6], [-0.55, -0.35, 0.55]]} n={3} c="#14b8a6" r={0.06} speed={0.45} offset={0.3} />
          <Caps p={[-0.75, 0.05, 0.45]} len={0.45} r={0.14} c="#2dd4bf" rot={[0, 0, 0.75]} />
          <Tag show={stage === 1} p={[-1.55, -3.05, 0]} tone="emerald">Phân chia tế bào · chồi bên</Tag>
        </Part>
        <Part id="aba_ethylene">
          {[[3.25, 1.9], [2.7, 2.25], [3.6, 1.2]].map(([x, y], i) => <Ball key={i} p={[x, y, 0.55]} r={0.25} c="#ea580c" />)}
          <Flow path={[[2.9, 1.7, 0.6], [2.2, 0.75, 0.6], [1.65, -0.15, 0.55]]} n={3} c="#f97316" r={0.065} speed={0.45} />
          <Leaf p={[3.25, -0.65, 0.2]} rot={-1.1} c="#f59e0b" /><Leaf p={[2.55, -1.7, 0.2]} rot={-0.5} s={0.85} c="#d97706" />
          <Tag show={stage === 1} p={[2.95, -2.7, 0]} tone="amber">Ngủ · đóng khí khổng · chín quả · rụng lá</Tag>
        </Part>
        <Tag show={stage === 1} p={[0, 2.65, 0]} tone="slate">Cân bằng hormone quyết định đáp ứng</Tag>
      </Damp>

      <Damp exact s={w(2)}>
        <Part id="photoperiodism">
          {/* Bảng 2×2: hàng = loại cây (ngày ngắn trên, ngày dài dưới), cột = độ dài đêm (dài trái, ngắn phải) */}
          <OrgBall p={[-3.5, 2.3, 0.25]} r={0.38} c="#fde68a" s={[0.75, 1, 0.45]} amp={0.01} />
          <OrgBall p={[-3.27, 2.45, 0.45]} r={0.32} c="#1e3a5f" s={[0.75, 1, 0.4]} amp={0.01} />
          <Sun p={[3.55, 2.35, 0]} target={[2.0, 1.2, 0]} />
          <Tube pts={[[0, -2.6, 0.02], [0, 2.05, 0.02]]} r={0.025} c="#94a3b8" seg={20} />
          <Tube pts={[[-3.9, -0.58, 0.02], [3.9, -0.58, 0.02]]} r={0.025} c="#94a3b8" seg={20} />
          <PhotoPlant x={-2.0} baseY={0.35} flower />
          <PhotoPlant x={2.0} baseY={0.35} flower={false} />
          <PhotoPlant x={-2.0} baseY={-2.35} flower={false} />
          <PhotoPlant x={2.0} baseY={-2.35} flower flowerC="#a78bfa" />
          <Tag show={stage === 2} p={[-2.0, -0.25, 0]} tone="amber">Ngày ngắn + đêm dài → ra hoa</Tag>
          <Tag show={stage === 2} p={[2.0, -0.25, 0]} tone="slate">Ngày ngắn + đêm ngắn → không hoa</Tag>
          <Tag show={stage === 2} p={[-2.0, -2.95, 0]} tone="slate">Ngày dài + đêm dài → không hoa</Tag>
          <Tag show={stage === 2} p={[2.0, -2.95, 0]} tone="amber">Ngày dài + đêm ngắn → ra hoa</Tag>
          <Tag show={stage === 2} p={[0, 2.18, 0]} tone="slate">Phá đêm bằng sáng ngắn → ngăn hoa cây ngày ngắn</Tag>
        </Part>
        <Part id="phytochrome">
          {[[-2.52, 1.0], [2.52, 1.23], [-2.52, -1.7], [2.52, -1.47]].map(([x, y], i) => <Ball key={i} p={[x, y, 0.5]} r={0.13} c="#65a30d" />)}
          <Flow path={[[-2.4, 1.15, 0.6], [-2.15, 1.45, 0.65], [-2.0, 1.62, 0.65]]} n={3} c="#84cc16" r={0.055} speed={0.5} />
          <Flow path={[[2.4, -1.4, 0.6], [2.15, -1.2, 0.65], [2.0, -1.08, 0.65]]} n={3} c="#84cc16" r={0.055} speed={0.5} offset={0.3} />
          <Tag show={stage === 2} p={[0, 2.68, 0]} tone="emerald">Lá cảm nhận độ dài đêm → tín hiệu ra hoa → đỉnh ngọn</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(3)}>
        <Part id="dormancy_germination">
          <OrgBall p={[-3.25, -1.15, 0.2]} r={0.62} c="#d6a35c" s={[0.9, 1.25, 0.8]} amp={0.02} />
          <Ball p={[-3.25, -0.35, 0.65]} r={0.2} c="#92400e" />
          <Tag show={stage === 3} p={[-3.25, 0.55, 0]} tone="amber">Hạt ngủ: ABA cao</Tag>
          <Arrow a={[-2.35, -1.0, 0.55]} b={[-1.65, -1.0, 0.55]} c="#0284c7" r={0.045} />
          <OrgBall p={[-0.75, -1.25, 0.2]} r={0.58} c="#fde68a" s={[0.95, 1.2, 0.8]} amp={0.02} />
          <Tube pts={[[-0.75, -1.75, 0.35], [-0.95, -2.45, 0.4]]} r={0.07} c="#f8fafc" seg={24} />
          <Tube pts={[[-0.7, -0.75, 0.35], [-0.55, -0.05, 0.4]]} r={0.07} c="#16a34a" seg={24} />
          <Tag show={stage === 3} p={[-0.75, 0.75, 0]} tone="sky">Hút nước · rễ mầm ra trước</Tag>
          <Arrow a={[0.15, -1.0, 0.55]} b={[0.85, -1.0, 0.55]} c="#0284c7" r={0.045} />
          <Tube pts={[[1.85, -2.35, 0.15], [1.9, -0.7, 0.2], [1.85, 0.75, 0.25]]} r={0.12} c="#15803d" seg={40} />
          <Leaf p={[1.05, 0.25, 0.1]} rot={0.55} /><Leaf p={[2.65, 0.55, 0.1]} rot={-0.45} />
          <Flower p={[1.85, 1.3, 0.45]} c="#a78bfa" />
          <OrgBall p={[3.45, -1.65, 0.25]} r={0.48} c="#f97316" s={[1, 1.15, 0.85]} />
          <Tag show={stage === 3} p={[2.35, -2.75, 0]} tone="rose">Sinh dưỡng → hoa → quả, hạt</Tag>
          <Flow path={[[-3.0, -0.65, 0.7], [-1.9, -0.35, 0.7], [-0.85, -0.45, 0.7]]} n={3} c="#38bdf8" r={0.06} speed={0.45} />
          <Tag show={stage === 3} p={[-1.95, 1.85, 0]} tone="slate">Cần nước · oxy · nhiệt độ thích hợp</Tag>
        </Part>
        <Part id="aba_ethylene">
          <Ball p={[-3.75, 1.55, 0.55]} r={0.24} c="#ea580c" /><Ball p={[3.55, 0.35, 0.55]} r={0.24} c="#f97316" />
          <Leaf p={[3.35, -0.55, 0.2]} rot={-1.0} s={0.8} c="#f59e0b" />
        </Part>
        <Sun p={[3.55, 2.45, 0]} target={[1.9, 0.9, 0]} />
      </Damp>

      <Label id="apical_meristem" p={[-2.3, 3.0, 0.4]} anchor={[-2.25, 1.6, 0.6]} />
      <Label id="lateral_meristem" p={[1.8, 3.0, 0.4]} anchor={[1.75, 0.85, 0.8]} />
      <Label id="auxin_gibberellin" p={[-3.1, 3.0, 0.4]} anchor={[-3.2, 1.95, 0.65]} />
      <Label id="cytokinin" p={[0.85, -2.95, 0.4]} anchor={[-0.75, 0.05, 0.6]} onlySelected />
      <Label id="aba_ethylene" p={[3.1, 3.0, 0.4]} anchor={[3.2, 2.0, 0.65]} />
      <Label id="photoperiodism" p={[-2.4, 2.85, 0.4]} anchor={[-2.0, 1.67, 0.65]} onlySelected />
      <Label id="phytochrome" p={[2.45, 2.85, 0.4]} anchor={[2.52, 1.23, 0.6]} />
      <Label id="dormancy_germination" p={[-0.8, 2.65, 0.4]} anchor={[-0.75, -0.55, 0.65]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m20_plant_growth_development',
  titleVi: 'Sinh trưởng và phát triển ở thực vật',
  titleEn: 'Growth and Development in Plants',
  source: 'SGK Sinh học 11 KNTT – Bài 20',
  parts,
  stages: [
    { titleVi: 'Mô phân sinh, sơ cấp – thứ cấp', titleEn: 'Meristems, primary and secondary growth', descVi: 'Mô phân sinh đỉnh làm cây dài ra; tượng tầng làm thân to ra và tạo vòng năm.', descEn: 'Apical meristems lengthen organs; cambium thickens stems and forms annual rings.' },
    { titleVi: 'Hormone thực vật', titleEn: 'Plant hormones', descVi: 'Auxin, gibberellin, cytokinin kích thích sinh trưởng; ABA giữ ngủ; ethylene chín quả, rụng lá.', descEn: 'Auxin, gibberellin and cytokinin promote growth; ABA and ethylene regulate dormancy and ripening.' },
    { titleVi: 'Quang chu kì ra hoa', titleEn: 'Photoperiodism and flowering', descVi: 'Lá cảm nhận độ dài đêm qua phytochrome; cây ngày dài, ngày ngắn ra hoa theo ngưỡng đêm tới hạn.', descEn: 'Leaves sense night length via phytochrome to trigger flowering.' },
    { titleVi: 'Ngủ, nảy mầm, ra hoa kết quả', titleEn: 'Dormancy, germination, flowering and fruiting', descVi: 'Hạt phá ngủ, nảy mầm khi đủ nước, oxy, nhiệt độ; cây sinh dưỡng rồi ra hoa, kết quả.', descEn: 'Seeds germinate after dormancy with water, oxygen and warmth, then grow, flower and fruit.' },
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
