import React from 'react';
import { RealFlower, TomatoFruit } from '../kits/nang-cap';
import { Hormones, WaterDrops } from '../kits/bo-sung';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Damp, kf } from '../engine';
import { LeafReal, PotReal, SeedlingReal, SoilBlock } from '../kits/plant';
import { MoonCrater, RealSeed, SunGlow } from '../kits/nature';
import { BeanPlant, BeanPod, NightPanel, TrunkSection } from '../kits/c3-plant-growth';

const parts: ModelDef['parts'] = [
  { id: 'apical_meristem', nameVi: 'Mô phân sinh đỉnh', nameEn: 'Apical meristem', ipa: '/ˈeɪpɪkl ˈmerɪstem/', color: '#16a34a', stages: [0], descVi: 'Ở đỉnh ngọn, đỉnh rễ, tạo tế bào mới làm thân, rễ dài ra (sinh trưởng sơ cấp).', descEn: 'At shoot and root tips, producing primary growth in length.' },
  { id: 'lateral_meristem', nameVi: 'Mô phân sinh bên (tượng tầng)', nameEn: 'Lateral meristem (cambium)', ipa: '/ˈlætərəl ˈmerɪstem ˈkæmbiəm/', color: '#b45309', stages: [0], descVi: 'Tạo gỗ thứ cấp vào trong, rây thứ cấp ra ngoài, làm thân, rễ to ra.', descEn: 'Produces secondary xylem and phloem, increasing thickness.' },
  { id: 'auxin_gibberellin', nameVi: 'Auxin và gibberellin', nameEn: 'Auxin and gibberellin', ipa: '/ˈɔːksɪn ənd ˌdʒɪbəˈrelɪn/', color: '#db2777', stages: [1], descVi: 'Auxin kéo dài tế bào, ưu thế ngọn, ra rễ; gibberellin vươn thân, phá ngủ, nảy mầm.', descEn: 'Auxin elongates cells and roots; gibberellin elongates stems and breaks dormancy.' },
  { id: 'cytokinin', nameVi: 'Cytokinin', nameEn: 'Cytokinin', ipa: '/ˌsaɪtəʊˈkaɪnɪn/', color: '#0d9488', stages: [1], descVi: 'Kích thích phân chia tế bào, chồi bên, làm chậm hoá già lá.', descEn: 'Stimulates cell division and side buds, delays leaf ageing.' },
  { id: 'aba_ethylene', nameVi: 'ABA và ethylene', nameEn: 'Abscisic acid and ethylene', ipa: '/ˈeθɪliːn/', color: '#ea580c', stages: [1, 3], descVi: 'ABA giữ ngủ, đóng khí khổng; ethylene thúc quả chín, rụng lá, quả.', descEn: 'ABA maintains dormancy; ethylene promotes ripening and leaf fall.' },
  { id: 'photoperiodism', nameVi: 'Quang chu kì', nameEn: 'Photoperiodism', ipa: '/ˌfəʊtəʊˈpɪəriədɪzəm/', color: '#f59e0b', stages: [2], descVi: 'Lá cảm nhận độ dài đêm qua phytochrome, quyết định cây ngày dài, ngày ngắn ra hoa.', descEn: 'Leaves sense night length via phytochrome to control flowering.' },
  { id: 'phytochrome', nameVi: 'Phytochrome ở lá', nameEn: 'Phytochrome in leaves', ipa: '/ˈfaɪtəkrəʊm ɪn ˈliːvz/', color: '#65a30d', stages: [2], descVi: 'Sắc tố nhạy sáng cảm nhận ngày, đêm, tạo tín hiệu ra hoa vận chuyển tới đỉnh ngọn.', descEn: 'Light-sensitive pigment that detects day and night length.' },
  { id: 'dormancy_germination', nameVi: 'Ngủ và nảy mầm', nameEn: 'Dormancy and germination', ipa: '/ˈdɔːmənsi ənd ˌdʒɜːmɪˈneɪʃn/', color: '#0284c7', stages: [3], descVi: 'ABA giữ hạt ngủ; đủ nước, oxy, nhiệt độ và gibberellin giúp hạt nảy mầm.', descEn: 'ABA maintains dormancy; water, oxygen, warmth and gibberellin trigger germination.' },
];


/* Đợt 3 cụm 3: cây đậu leo lá kép/hoa/quả thật, lát thân gỗ vòng năm,
   hormone dạng giọt tín hiệu, bảng quang chu kì 2×2, hạt đậu nảy mầm.
   Không khối trứng/capsule/torus/đĩa trơn; Ball chỉ hạt tín hiệu nhỏ. */
const PhotoPlant: React.FC<{ x: number; baseY: number; flower: boolean; flowerC?: string }> = ({ x, baseY, flower, flowerC = '#c084fc' }) => (
  <group position={[x, baseY, 0.25]}>
    <PotReal p={[0, -0.42, 0]} s={0.72} />
    <BeanPlant p={[0, -0.08, 0.05]} s={0.42} soil={false} h={3.1} flower={flower} pods={flower} />
    {!flower && <LeafReal p={[0.05, 1.18, 0.18]} rot={[0.1, -0.4, 0.85]} s={0.42} len={1.5} wid={0.75} variant={1} droop={0.18} petiole={0.2} />}
    {flower && <RealFlower p={[0.34, 1.42, 0.42]} s={0.62} c={flowerC} c2="#fdf2f8" petals={5} stem={false} />}
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="apical_meristem">
          <BeanPlant p={[-2.25, -2.35, 0]} s={1.02} h={3.55} flower />
          <Arrow a={[-3.65, 0.1, 0.55]} b={[-3.65, 1.45, 0.55]} c="#16a34a" r={0.045} />
          <Arrow a={[-1.05, -1.55, 0.55]} b={[-1.05, -2.55, 0.55]} c="#b45309" r={0.04} />
          <Tag show={stage === 0} p={[-2.3, 2.15, 0]} tone="emerald">Đỉnh ngọn + đỉnh rễ: dài ra ↑↓</Tag>
        </Part>
        <Part id="lateral_meristem">
          <TrunkSection p={[1.85, 0.05, 0]} s={1.42} />
          <Arrow a={[0.05, 0.05, 0.75]} b={[0.72, 0.05, 0.75]} c="#b45309" r={0.04} />
          <Arrow a={[3.65, 0.05, 0.75]} b={[2.98, 0.05, 0.75]} c="#b45309" r={0.04} />
          <Tag show={stage === 0} p={[1.85, 2.25, 0]} tone="amber">Tượng tầng: thân to ra · vòng năm</Tag>
          <Tag show={stage === 0} p={[1.85, -2.35, 0]} tone="slate">Gỗ thứ cấp vào trong · rây thứ cấp ra ngoài</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(1)}>
        <BeanPlant p={[-0.15, -2.45, -0.1]} s={1.08} h={3.7} flower pods />
        <Part id="auxin_gibberellin">
          <Hormones at={[['auxin', [-3.4, 1.85, 0.55]], ['ga3', [-2.75, 1.3, 0.55], 0.5]]} s={1.15} />
          <Flow path={[[-2.85, 1.5, 0.65], [-1.75, 1.35, 0.65], [-0.55, 1.3, 0.6]]} n={3} c="#db2777" r={0.055} speed={0.45} />
          <RealSeed p={[-3.2, -1.55, 0.35]} s={0.95} sprout />
          <Tag show={stage === 1} p={[-2.95, -2.75, 0]} tone="rose">Auxin + gibberellin: kéo dài · ưu thế ngọn · nảy mầm</Tag>
        </Part>
        <Part id="cytokinin">
          <Hormones at={[['zeatin', [-2.1, -1.1, 0.6], 0.5]]} s={1.15} />
          <Flow path={[[-1.9, -1.15, 0.65], [-1.25, -0.45, 0.65], [-0.72, 0.05, 0.6]]} n={3} c="#14b8a6" r={0.05} speed={0.45} offset={0.3} />
          <LeafReal p={[-0.78, 0.02, 0.35]} rot={[0.1, -0.5, 0.72]} s={0.55} len={1.55} wid={0.8} variant={0} droop={0.22} petiole={0.2} />
          <Tag show={stage === 1} p={[-1.85, 0.72, 0]} tone="emerald">Cytokinin: phân chia · chồi bên</Tag>
        </Part>
        <Part id="aba_ethylene">
          <Hormones at={[['aba', [2.95, 1.85, 0.55], 0.4], ['ethylene', [3.65, 1.4, 0.55]], ['ethylene', [3.45, 0.95, 0.55]]]} s={1.15} />
          <Flow path={[[2.8, 1.55, 0.65], [2.25, 0.85, 0.65], [1.95, 0.25, 0.6]]} n={3} c="#f97316" r={0.055} speed={0.45} />
          <TomatoFruit p={[2.15, -0.72, 0.35]} s={1.05} ripe />
          <TomatoFruit p={[3.25, -1.72, 0.25]} s={0.78} ripe={false} />
          <LeafReal p={[2.75, -2.55, 0.5]} rot={[1.2, 0.35, 0.65]} s={0.62} len={1.5} wid={0.8} variant={2} droop={0.5} petiole={0.2} />
          <Tag show={stage === 1} p={[2.75, -3.05, 0]} tone="amber">ABA ngủ/đóng khí khổng · ethylene chín, rụng</Tag>
        </Part>
        <Tag show={stage === 1} p={[0, 2.75, 0]} tone="slate">Cân bằng hormone quyết định đáp ứng</Tag>
      </Damp>

      <Damp exact s={w(2)}>
        <Part id="photoperiodism">
          <NightPanel p={[-2.0, 0.82, -0.28]} w={3.65} h={2.55} />
          <NightPanel p={[-2.0, -1.92, -0.28]} w={3.65} h={2.05} />
          <MoonCrater p={[-3.45, 2.25, 0.25]} s={0.72} />
          <SunGlow p={[3.55, 2.35, 0]} s={0.72} target={[2.05, 1.05, 0.2]} />
          <Tube pts={[[0, -2.85, 0.02], [0, 2.15, 0.02]]} r={0.022} c="#94a3b8" seg={20} />
          <Tube pts={[[-3.95, -0.58, 0.02], [3.95, -0.58, 0.02]]} r={0.022} c="#94a3b8" seg={20} />
          <PhotoPlant x={-2.0} baseY={0.12} flower />
          <PhotoPlant x={2.0} baseY={0.12} flower={false} />
          <PhotoPlant x={-2.0} baseY={-2.62} flower={false} />
          <PhotoPlant x={2.0} baseY={-2.62} flower flowerC="#f9a8d4" />
          <Tag show={stage === 2} p={[-2.0, -0.42, 0]} tone="amber">Cây ngày ngắn · đêm dài → ra hoa</Tag>
          <Tag show={stage === 2} p={[2.0, -0.42, 0]} tone="slate">Cây ngày ngắn · đêm ngắn → không ra hoa</Tag>
          <Tag show={stage === 2} p={[-2.0, -3.18, 0]} tone="slate">Cây ngày dài · đêm dài → không ra hoa</Tag>
          <Tag show={stage === 2} p={[2.0, -3.18, 0]} tone="amber">Cây ngày dài · đêm ngắn → ra hoa</Tag>
        </Part>
        <Part id="phytochrome">
          {[[-2.52, 0.82], [2.52, 1.05], [-2.52, -1.92], [2.52, -1.7]].map(([x, y], i) => <Ball key={i} p={[x, y, 0.62]} r={0.11} c="#65a30d" />)}
          <Flow path={[[-2.4, 0.98, 0.7], [-2.15, 1.28, 0.72], [-2.0, 1.48, 0.72]]} n={3} c="#84cc16" r={0.05} speed={0.5} />
          <Flow path={[[2.4, -1.58, 0.7], [2.15, -1.38, 0.72], [2.0, -1.2, 0.72]]} n={3} c="#84cc16" r={0.05} speed={0.5} offset={0.3} />
          <Tag show={stage === 2} p={[0, 2.78, 0]} tone="emerald">Lá cảm nhận độ dài đêm → tín hiệu ra hoa → đỉnh ngọn</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(3)}>
        <SoilBlock p={[0.35, -2.72, -0.25]} w={7.4} h={1.05} d={1.0} seed={2020} grains={420} />
        <Part id="dormancy_germination">
          <RealSeed p={[-3.3, -1.25, 0.35]} s={1.35} />
          <Tag show={stage === 3} p={[-3.3, 0.05, 0]} tone="amber">Hạt đậu ngủ: ABA cao</Tag>
          <Arrow a={[-2.45, -1.1, 0.6]} b={[-1.8, -1.1, 0.6]} c="#0284c7" r={0.04} />
          <RealSeed p={[-0.95, -1.35, 0.35]} s={1.25} sprout />
          <Tag show={stage === 3} p={[-0.95, 0.35, 0]} tone="sky">Hút nước · rễ mầm ra trước</Tag>
          <Arrow a={[-0.05, -1.1, 0.6]} b={[0.6, -1.1, 0.6]} c="#0284c7" r={0.04} />
          <SeedlingReal p={[1.25, -1.72, 0.25]} s={1.05} rootLen={0.95} seed={2021} box={{ r: 0.95, y: -1.3 }} />
          <BeanPlant p={[2.85, -2.42, -0.05]} s={0.92} h={3.55} flower pods senescent soil={false} />
          <BeanPod p={[3.72, -0.72, 0.5]} rot={[0, -0.25, 0.32]} s={0.82} ripe />
          <WaterDrops at={[[-2.05, 0.15, 0.7], [-1.75, -0.2, 0.7], [-2.2, -0.35, 0.7], [-1.45, -0.55, 0.7]]} r={0.085} />
          <Flow path={[[-3.0, -0.55, 0.75], [-1.95, -0.25, 0.75], [-1.05, -0.35, 0.75]]} n={3} c="#38bdf8" r={0.04} speed={0.45} />
          <Tag show={stage === 3} p={[2.55, -3.05, 0]} tone="rose">Sinh dưỡng → hoa → quả đậu, hạt</Tag>
          <Tag show={stage === 3} p={[-1.95, 1.65, 0]} tone="slate">Cần nước · oxy · nhiệt độ thích hợp</Tag>
        </Part>
        <Part id="aba_ethylene">
          <Hormones at={[['aba', [-3.55, 0.95, 0.6], 0.4]]} s={1.1} />
          <LeafReal p={[3.55, -2.45, 0.55]} rot={[1.25, 0.3, 0.8]} s={0.58} len={1.5} wid={0.8} variant={2} droop={0.52} petiole={0.2} />
        </Part>
        <SunGlow p={[3.65, 2.45, 0]} s={0.78} target={[2.7, 0.75, 0.2]} />
      </Damp>

      <Label id="apical_meristem" p={[-2.3, 3.05, 0.4]} anchor={[-2.25, 1.32, 0.55]} />
      <Label id="lateral_meristem" p={[1.85, 3.05, 0.4]} anchor={[1.85, 1.25, 0.75]} />
      <Label id="auxin_gibberellin" p={[-3.05, 3.05, 0.4]} anchor={[-3.12, 1.82, 0.65]} />
      <Label id="cytokinin" p={[-3.35, -0.15, 0.4]} anchor={[-2.12, -1.0, 0.68]} onlySelected />
      <Label id="aba_ethylene" p={[3.05, 3.05, 0.4]} anchor={[3.05, 1.92, 0.65]} at={{ 3: { p: [-3.75, 2.45, 0.4], anchor: [-3.55, 1.05, 0.7] } }} />
      <Label id="photoperiodism" p={[-2.45, 3.05, 0.4]} anchor={[-2.0, 1.55, 0.7]} onlySelected />
      <Label id="phytochrome" p={[2.5, 3.05, 0.4]} anchor={[2.52, 1.05, 0.68]} />
      <Label id="dormancy_germination" p={[-0.95, 2.55, 0.4]} anchor={[-0.95, -0.75, 0.68]} />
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
