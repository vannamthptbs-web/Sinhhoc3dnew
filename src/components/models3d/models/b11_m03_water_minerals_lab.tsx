import React from 'react';
import { ModelDef, Part, Label, Ball, Flow, Tag, Arrow, Damp, Rod, kf } from '../engine';
import { RealFlower } from '../kits/nature';
import {
  GlassTube, GlassBeaker, SeedlingReal, StemReal, StemCutDisc, LeafReal,
  PaperSheet, EpidermisPatch, MicroscopeField, HydroTank, MistCloud,
} from '../kits/plant';

const parts: ModelDef['parts'] = [
  { id: 'tube_leaf', nameVi: 'Ống cây nguyên lá', nameEn: 'Tube with leafy plant', ipa: '/liːfi plɑːnt/', color: '#16a34a', stages: [0], descVi: 'Mực nước giảm nhiều nhất: thoát hơi nước qua lá tạo nhu cầu và lực kéo, rễ hút nhiều nước.', descEn: 'Water level falls most: transpiration drives strong root absorption.' },
  { id: 'tube_noleaf', nameVi: 'Ống cây ngắt hết lá', nameEn: 'Tube with leafless plant', ipa: '/ˈliːfləs plɑːnt/', color: '#84cc16', stages: [0], descVi: 'Mực nước giảm ít hơn: không thoát hơi nước qua lá nên nhu cầu nước và lực kéo giảm.', descEn: 'Water level falls less without transpiring leaves.' },
  { id: 'control_tube', nameVi: 'Ống đối chứng (không cây)', nameEn: 'Control tube (no plant)', ipa: '/kənˈtrəʊl tjuːb/', color: '#64748b', stages: [0], descVi: 'Mực nước không đổi, chứng minh mực nước giảm ở ống có cây là do rễ hút, không phải do bay hơi.', descEn: 'Level unchanged, proving the fall in plant tubes is due to root absorption.' },
  { id: 'oil_layer', nameVi: 'Lớp dầu ngăn bay hơi', nameEn: 'Oil layer preventing evaporation', ipa: '/ɔɪl ˈleɪə/', color: '#f59e0b', stages: [0], descVi: 'Nhỏ 1 giọt dầu vào mỗi ống, lớp dầu phủ bề mặt nước ngăn bay hơi tự nhiên.', descEn: 'A drop of oil covers the water surface and prevents evaporation.' },
  { id: 'dye_flower', nameVi: 'Cành hoa trắng trong dung dịch màu', nameEn: 'White flower in dye solution', ipa: '/daɪ səˈluːʃn/', color: '#db2777', stages: [1], descVi: 'Dung dịch màu theo dòng mạch gỗ lên thân, nhuộm bó mạch và cánh hoa qua đêm.', descEn: 'Dye travels up the xylem, staining vascular bundles and petals.' },
  { id: 'xylem_dots', nameVi: 'Chấm màu bó mạch gỗ', nameEn: 'Coloured xylem bundles', ipa: '/ˈvæskjələ ˈbʌndlz/', color: '#dc2626', stages: [1], descVi: 'Mặt cắt cành có các chấm tròn nhuộm màu đậm là các bó mạch gỗ dẫn nước.', descEn: 'Coloured dots on the cut stem are the water-conducting xylem bundles.' },
  { id: 'control_flower', nameVi: 'Cành đối chứng (nước thường)', nameEn: 'Control flower (plain water)', ipa: '/kənˈtrəʊl ˈflaʊə/', color: '#94a3b8', stages: [1], descVi: 'Cành cắm nước thường không đổi màu mặt cắt và cánh hoa.', descEn: 'The flower in plain water shows no colour change.' },
  { id: 'cobalt_paper', nameVi: 'Giấy cobalt chloride', nameEn: 'Cobalt chloride paper', ipa: '/ˈkəʊbɒlt ˈklɔːraɪd/', color: '#2563eb', stages: [2], descVi: 'Giấy khô màu xanh, gặp hơi nước chuyển hồng; mặt dưới lá đổi màu nhanh, đậm hơn vì nhiều khí khổng.', descEn: 'Dry paper is blue and turns pink with water vapour, faster under the leaf.' },
  { id: 'leaf_surfaces', nameVi: 'Mặt trên – mặt dưới lá', nameEn: 'Upper and lower leaf surfaces', ipa: '/liːf ˈsɜːfɪsɪz/', color: '#22c55e', stages: [2], descVi: 'Khí khổng tập trung ở mặt dưới lá nên thoát hơi nước mạnh hơn mặt trên.', descEn: 'Stomata are concentrated on the lower surface, so transpiration is stronger there.' },
  { id: 'stomata_view', nameVi: 'Khí khổng dưới kính hiển vi', nameEn: 'Stomata under the microscope', ipa: '/ˈstəʊmətə/', color: '#0f766e', stages: [2], descVi: 'Biểu bì mặt dưới lá thài lài tía: mỗi khí khổng gồm hai tế bào bảo vệ hình hạt đậu chứa lục lạp, giữa là khe.', descEn: 'Each stoma has two bean-shaped guard cells with chloroplasts and a pore between.' },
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
          <SeedlingReal p={[-2.55, 0.95, 0.1]} leaves rootLen={1.5} />
          <Tag show={stage === 0} p={[-2.55, -2.5, 0]} tone="emerald">Mực nước giảm nhiều nhất</Tag>
        </Part>
        <Part id="tube_noleaf">
          <GlassTube p={[0, -0.55, 0]} waterY={-0.1} oil />
          <SeedlingReal p={[0, 0.95, 0.1]} leaves={false} rootLen={1.5} seed={29} />
          <Tag show={stage === 0} p={[0, -2.5, 0]} tone="amber">Giảm ít hơn</Tag>
        </Part>
        <Part id="control_tube">
          <GlassTube p={[2.55, -0.55, 0]} waterY={0.55} oil />
          <Tag show={stage === 0} p={[2.55, -2.5, 0]} tone="slate">Đối chứng: không đổi</Tag>
        </Part>
        <Part id="oil_layer">
          <Arrow a={[-3.55, 0.35, 0.4]} b={[-2.95, -0.55, 0.4]} c="#f59e0b" r={0.04} />
          <Tag show={stage === 0} p={[-3.55, 0.85, 0]} tone="amber">Giọt dầu ngăn bay hơi</Tag>
        </Part>
        <Tag show={stage === 0} p={[1.55, 0.95, 0]} tone="rose">Vạch mực nước ban đầu</Tag>
        <Flow path={[[-2.05, 2.15, 0.45], [-1.8, 2.6, 0.45], [-1.6, 2.95, 0.4]]} n={3} c="#38bdf8" r={0.06} speed={0.5} />
        <Tag show={stage === 0} p={[-1.35, 2.35, 0]} tone="sky">Thoát hơi nước qua lá</Tag>
      </Damp>

      {/* Cảnh 1: vận chuyển nước ở thân – hoa đổi màu */}
      <Damp exact s={w(1)}>
        <Part id="dye_flower">
          <GlassBeaker p={[-2.65, -1.55, 0]} liquidC="#e11d48" s={1.15} />
          <StemReal p={[-2.65, -1.3, 0.05]} h={2.4} r={0.05} nodes={2} />
          <LeafReal p={[-2.62, -0.1, 0.12]} rot={[0.1, 0.3, 2.8]} s={0.5} len={1.6} wid={0.8} variant={0} droop={0.32} petiole={0.24} />
          <RealFlower p={[-2.65, 1.32, 0.18]} rot={[-0.38, 0, 0]} scale={1.25} c="#f472b6" c2="#fbcfe8" stem={false} />
          <GlassBeaker p={[0, -1.55, 0]} liquidC="#2563eb" s={1.15} />
          <StemReal p={[0, -1.3, 0.05]} h={2.4} r={0.05} nodes={2} />
          <LeafReal p={[0.03, 0.15, 0.12]} rot={[-0.08, -0.4, 0.45]} s={0.46} len={1.6} wid={0.8} variant={1} droop={0.36} petiole={0.22} />
          <RealFlower p={[0, 1.32, 0.18]} rot={[-0.38, 0, 0.4]} scale={1.25} c="#60a5fa" c2="#dbeafe" stem={false} />
          <Flow path={[[-2.65, -1.25, 0.45], [-2.58, -0.3, 0.45], [-2.65, 0.85, 0.45]]} n={4} c="#f43f5e" r={0.06} speed={0.45} />
          <Flow path={[[0, -1.25, 0.45], [0.07, -0.3, 0.45], [0, 0.85, 0.45]]} n={4} c="#3b82f6" r={0.06} speed={0.45} offset={0.3} />
          <Tag show={stage === 1} p={[-1.32, -2.65, 0]} tone="rose">Cánh hoa nhuộm màu dung dịch</Tag>
        </Part>
        <Part id="control_flower">
          <GlassBeaker p={[2.65, -1.55, 0]} liquidC="#bae6fd" s={1.15} />
          <StemReal p={[2.65, -1.3, 0.05]} h={2.4} r={0.05} nodes={2} />
          <LeafReal p={[2.68, -0.05, 0.12]} rot={[0.1, 0.3, 2.8]} s={0.5} len={1.6} wid={0.8} variant={2} droop={0.32} petiole={0.24} />
          <RealFlower p={[2.65, 1.32, 0.18]} rot={[-0.38, 0, 0.8]} scale={1.25} c="#ffffff" c2="#f1f5f9" stem={false} />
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
          {/* giấy mặt trên: còn xanh nhiều, mới ửng hồng ở giữa */}
          <PaperSheet p={[-2.3, 0.95, 0.55]} rot={[0, 0, -0.22]} w={0.95} h={0.72} c="#2563eb" seed={81} />
          <PaperSheet p={[-2.22, 0.9, 0.62]} rot={[0, 0, -0.18]} w={0.55} h={0.42} c="#f9a8d4" o={0.85} seed={82} />
          {/* giấy mặt dưới: hồng đậm */}
          <PaperSheet p={[-0.95, -0.85, 0.55]} rot={[0, 0, -0.22]} w={0.95} h={0.72} c="#ec4899" seed={83} />
          <PaperSheet p={[-0.88, -0.8, 0.62]} rot={[0, 0, -0.15]} w={0.6} h={0.45} c="#f472b6" o={0.8} seed={84} />
          <Rod a={[-2.3, 1.5, 0.6]} b={[-2.26, 1.18, 0.6]} r={0.045} c="#94a3b8" />
          <Rod a={[-0.95, -0.3, 0.6]} b={[-0.92, -0.62, 0.6]} r={0.045} c="#94a3b8" />
          <Tag show={stage === 2} p={[-2.6, 2.05, 0]} tone="sky">Mặt trên: xanh → hồng chậm</Tag>
          <Tag show={stage === 2} p={[-0.95, -1.85, 0]} tone="rose">Mặt dưới: hồng nhanh, đậm</Tag>
          <Flow path={[[-0.95, -0.4, 0.7], [-0.8, 0.2, 0.75], [-0.65, 0.8, 0.7]]} n={3} c="#7dd3fc" r={0.06} speed={0.5} />
        </Part>
        <Part id="stomata_view">
          <MicroscopeField p={[2.35, 0.35, 0.1]} r={1.12} />
          <EpidermisPatch p={[2.35, 0.35, 0.28]} w={2.15} h={2.15} seed={33} roundR={1.12}
            stomata={[
              { x: -0.45, y: 0.42, open: 1, rot: 0.5, s: 0.9 },
              { x: 0.48, y: 0.3, open: 1, rot: -0.7, s: 0.9 },
              { x: -0.2, y: -0.48, open: 0, rot: 1.1, s: 0.9 },
              { x: 0.55, y: -0.52, open: 1, rot: 0.2, s: 0.85 },
            ]} />
          <Tag show={stage === 2} p={[2.35, -1.35, 0]} tone="emerald">Biểu bì mặt dưới lá · 40×</Tag>
        </Part>
      </Damp>

      {/* Cảnh 3: thuỷ canh – khí canh */}
      <Damp exact s={w(3)}>
        <Part id="hydroponics">
          <HydroTank p={[-2.1, -1.15, 0]} />
          <SeedlingReal p={[-2.1, 0.15, 0.15]} leaves rootLen={1.15} seed={41} />
          {[-0.45, -0.15, 0.18, 0.45].map((dx, i) => (
            <Flow key={i} path={[[-2.1 + dx, -1.85, 0.55], [-2.05 + dx, -1.25, 0.6], [-2.12 + dx, -0.7, 0.55]]} n={3} c="#e0f2fe" r={0.055} speed={0.55} offset={i * 0.25} />
          ))}
          <Tag show={stage === 3} p={[-2.1, -2.6, 0]} tone="sky">Dung dịch dinh dưỡng · sục khí O₂</Tag>
        </Part>
        <Part id="aeroponics">
          <SeedlingReal p={[2.1, 0.55, 0.15]} leaves rootLen={1.3} seed={43} />
          <MistCloud p={[2.1, -0.55, 0.1]} s={1.15} />
          {[-0.75, -0.35, 0.05, 0.45, 0.8].map((dx, i) => (
            <Flow key={i} path={[[2.1 + dx * 1.5, -1.75, 0.55], [2.1 + dx, -1.0, 0.6], [2.1 + dx * 0.55, -0.35, 0.55]]} n={3} c="#5eead4" r={0.05} speed={0.6} offset={i * 0.18} />
          ))}
          <Rod a={[1.15, -2.25, 0.5]} b={[1.15, -1.95, 0.5]} r={0.05} c="#0d9488" />
          <Ball p={[1.15, -1.9, 0.5]} r={0.13} c="#0d9488" />
          <Rod a={[3.05, -2.25, 0.5]} b={[3.05, -1.95, 0.5]} r={0.05} c="#0d9488" />
          <Ball p={[3.05, -1.9, 0.5]} r={0.13} c="#0d9488" />
          <Tag show={stage === 3} p={[2.1, -2.6, 0]} tone="emerald">Phun sương dinh dưỡng vào rễ</Tag>
        </Part>
        <Tag show={stage === 3} p={[0, 2.75, 0]} tone="amber">Tưới đủ lượng · đúng lúc · tránh ngập úng</Tag>
      </Damp>

      <Label id="tube_leaf" p={[-2.55, 3.0, 0]} anchor={[-2.55, 2.15, 0.3]} />
      <Label id="tube_noleaf" p={[0.15, 2.15, 0]} anchor={[0, 1.6, 0.3]} />
      <Label id="control_tube" p={[2.55, 1.85, 0]} anchor={[2.55, 0.85, 0.3]} />
      <Label id="oil_layer" p={[-3.45, 1.55, 0]} anchor={[-2.85, -0.6, 0.4]} onlySelected />
      <Label id="dye_flower" p={[-2.65, 2.85, 0]} anchor={[-2.65, 1.75, 0.4]} />
      <Label id="xylem_dots" p={[2.9, 2.85, 0]} anchor={[1.35, 2.35, 0.6]} />
      <Label id="control_flower" p={[2.85, 1.35, 0]} anchor={[2.75, 1.55, 0.4]} onlySelected />
      <Label id="cobalt_paper" p={[-2.35, 2.75, 0]} anchor={[-2.15, 1.05, 0.6]} />
      <Label id="leaf_surfaces" p={[-3.15, -1.15, 0]} anchor={[-2.6, -0.35, 0.4]} onlySelected />
      <Label id="stomata_view" p={[2.35, 2.15, 0]} anchor={[2.35, 1.35, 0.5]} />
      <Label id="hydroponics" p={[-2.1, 2.85, 0]} anchor={[-2.1, 1.95, 0.4]} />
      <Label id="aeroponics" p={[2.1, 2.85, 0]} anchor={[2.1, 2.15, 0.4]} />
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
