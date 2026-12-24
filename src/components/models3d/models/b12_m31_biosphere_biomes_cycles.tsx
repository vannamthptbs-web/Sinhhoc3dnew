import React from 'react';
import { ModelDef, Part, Label, Tag, Arrow, Damp, kf } from '../engine';
import { SunGlow } from '../kits/nature';
import { RealAnimal } from '../kits/animals-real';
import { Meadow, RealPlant } from '../kits/canh-that';
import { CloudSoft, RainFall, CactusReal, Sand, Rock, CurveArrow } from '../kits/sinh-thai';
import { Earth, SeaBlock, SoilBlock, LegumePlant, Factory, AlgaePond } from '../kits/sinh-thai2';

/** Bài 31 Sinh 12 – Sinh quyển, khu sinh học, chu trình sinh–địa–hoá. */
const parts: ModelDef['parts'] = [
  { id: 'sinh_quyen', nameVi: 'Sinh quyển', nameEn: 'Biosphere', ipa: '/ˈbaɪəʊsfɪə/', color: '#0284c7', stages: [0], descVi: 'Toàn bộ hệ sinh thái và sự sống trên Trái Đất, nhận năng lượng từ mặt trời.', descEn: 'All ecosystems and life on Earth.' },
  { id: 'khu_sinh_hoc', nameVi: 'Khu sinh học (biome)', nameEn: 'Biomes', ipa: '/ˈbaɪəʊmz/', color: '#16a34a', stages: [1], descVi: 'Rừng mưa, sa mạc, đồng cỏ, taiga, lãnh nguyên phân bố theo nhiệt độ, lượng mưa.', descEn: 'Biomes follow temperature and rainfall.' },
  { id: 'chu_trinh_nuoc_carbon', nameVi: 'Chu trình nước – carbon', nameEn: 'Water and carbon cycles', ipa: '/ˈwɔːtə ənd ˈkɑːbən ˈsaɪklz/', color: '#38bdf8', stages: [2], descVi: 'Bốc hơi–mưa tuần hoàn nước; quang hợp cố định CO₂, hô hấp, đốt nhiên liệu thải CO₂.', descEn: 'Water cycles; photosynthesis fixes CO₂, burning releases it.' },
  { id: 'chu_trinh_dam_phospho', nameVi: 'Chu trình nitrogen – phosphorus', nameEn: 'Nitrogen and phosphorus cycles', ipa: '/ˈnaɪtrədʒən ənd ˈfɒsfərəs ˈsaɪklz/', color: '#db2777', stages: [3], descVi: 'Vi khuẩn cố định đạm; phosphorus từ đá, thừa gây phú dưỡng ao hồ.', descEn: 'Nitrogen fixation; phosphorus from rock can cause eutrophication.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* 1. Sinh quyển */}
      <Damp exact s={w(0)}>
        <SunGlow p={[-4.5, 2.6, -0.4]} target={[-1.7, 0.7, 0]} />
        <Part id="sinh_quyen"><Earth p={[0.4, 0.05, 0]} r={2.35} /></Part>
        <Tag show={stage === 0} p={[3.6, 1.9, 0]} tone="sky">Khí quyển (lớp dưới)</Tag>
        <Tag show={stage === 0} p={[3.9, 0.3, 0]} tone="sky">Thuỷ quyển</Tag>
        <Tag show={stage === 0} p={[3.6, -1.3, 0]} tone="amber">Thạch quyển (lớp trên)</Tag>
        <Tag show={stage === 0} p={[0.4, -2.95, 0]} tone="emerald">Sinh quyển: nơi có sự sống trong cả ba lớp trên</Tag>
      </Damp>

      {/* 2. Khu sinh học xếp theo nhiệt độ giảm dần */}
      <Damp exact s={w(1)}>
        <Part id="khu_sinh_hoc">
          <Meadow p={[-4.25, -1.6, 0]} w={2.35} d={2.4} grass={650} len={0.3} seed={71} /><RealPlant id="oak" h={3.5} p={[-4.7, -1.6, -0.4]} /><RealPlant id="ash" h={3.1} p={[-3.8, -1.6, -0.6]} /><RealPlant id="oak" h={2.4} p={[-4.0, -1.6, 0.3]} rotY={3} /><RealPlant id="bush" h={0.95} p={[-4.7, -1.6, 0.6]} />
          <Sand p={[-2.1, -1.6, 0]} w={2.1} d={2.3} /><CactusReal p={[-2.35, -1.62, -0.2]} s={0.72} /><CactusReal p={[-1.6, -1.62, 0.2]} s={0.42} rot={[0, 1.5, 0]} /><RealAnimal id="snake" size={0.62} position={[-2.1, -1.58, 0.65]} />
          <Meadow p={[0.05, -1.6, 0]} w={2.1} d={2.3} grass={850} len={0.38} dry seed={73} /><RealAnimal id="cow" size={1.25} position={[0.05, -1.6, 0.2]} rotation={[0, -0.3, 0]} />
          <Meadow p={[2.2, -1.6, 0]} w={2.1} d={2.3} grass={420} len={0.14} seed={74} /><RealPlant id="pine" h={3.1} p={[1.8, -1.6, -0.4]} /><RealPlant id="pine" h={2.7} p={[2.55, -1.6, -0.6]} rotY={2} /><RealPlant id="pine" h={2.1} p={[2.3, -1.6, 0.35]} rotY={4} />
          <Meadow p={[4.35, -1.6, 0]} w={2.2} d={2.3} grass={260} len={0.08} dry seed={75} /><RealAnimal id="deer" size={1.3} position={[4.25, -1.6, 0.05]} rotation={[0, Math.PI + 0.4, 0]} /><Rock p={[4.95, -1.55, 0.55]} s={0.22} seed={3} moss /><Rock p={[3.7, -1.55, 0.6]} s={0.17} seed={9} moss />
          <Arrow a={[-4.9, -2.75, 0.5]} b={[4.9, -2.75, 0.5]} c="#3b82b0" r={0.035} />
        </Part>
        <Tag show={stage === 1} p={[-4.25, 2.2, 0]} tone="emerald">Rừng nhiệt đới: nóng, mưa nhiều</Tag><Tag show={stage === 1} p={[-2.1, 0.65, 0]} tone="amber">Sa mạc: rất ít mưa</Tag><Tag show={stage === 1} p={[0.05, 0.05, 0]} tone="slate">Đồng cỏ</Tag><Tag show={stage === 1} p={[2.2, 1.8, 0]} tone="sky">Rừng lá kim</Tag><Tag show={stage === 1} p={[4.35, 0.35, 0]} tone="sky">Đồng rêu: rất lạnh</Tag>
        <Tag show={stage === 1} p={[-3.9, -3.05, 0.5]} tone="rose">Nóng</Tag><Tag show={stage === 1} p={[3.9, -3.05, 0.5]} tone="sky">Lạnh</Tag><Tag show={stage === 1} p={[0, -3.1, 0.5]} tone="slate">Nhiệt độ và lượng mưa quyết định khu sinh học</Tag>
      </Damp>

      {/* 3. Chu trình nước và carbon */}
      <Damp exact s={w(2)}>
        <Part id="chu_trinh_nuoc_carbon">
          <SeaBlock p={[3.4, -1.45, 0]} w={3.8} d={2.6} h={1.1} /><SoilBlock p={[-1.75, -1.5, 0]} w={6.5} h={1.1} d={2.6} /><Meadow p={[-1.75, -1.42, 0]} w={6.6} d={2.7} grass={1500} len={0.15} seed={76} />
          <RealPlant id="oak" h={2.9} p={[-1.5, -1.45, -0.5]} /><Factory p={[-4.0, -1.45, 0]} s={0.78} />
          <RealAnimal id="cow" size={1.2} position={[0.45, -1.45, 0.65]} rotation={[0, Math.PI + 0.2, 0]} />
          <CloudSoft p={[2.4, 2.75, -0.4]} s={0.95} /><CloudSoft p={[0.3, 2.85, -0.4]} s={0.95} dark /><RainFall p={[0.3, 0.75, -0.3]} w={1.7} h={3.2} n={90} />
          <CurveArrow pts={[[3.9, -1.1, 0.5], [4.2, 0.4, 0.5], [3.4, 2.1, 0.4]]} c="#3b82b0" /><CurveArrow pts={[[2.4, 3.25, 0.2], [1.6, 3.5, 0.2], [0.6, 3.3, 0.2]]} c="#3b82b0" r={0.035} /><CurveArrow pts={[[0.4, -1.75, 1.36], [1.3, -1.85, 1.36], [2.2, -1.75, 1.36]]} c="#3b82b0" />
          <CurveArrow pts={[[-3.2, 1.5, 0.3], [-2.6, 1.55, 0.4], [-2.0, 0.8, 0.4]]} c="#6b7280" /><CurveArrow pts={[[0.0, -0.6, 0.8], [-0.35, 0.1, 0.8], [-0.35, 0.75, 0.7]]} c="#6b7280" r={0.032} />
        </Part>
        <Tag show={stage === 2} p={[4.35, 0.7, 0.6]} tone="sky">Bốc hơi</Tag><Tag show={stage === 2} p={[1.35, 1.6, 0.4]} tone="sky">Mưa</Tag><Tag show={stage === 2} p={[1.3, -2.3, 1.4]} tone="sky">Nước chảy về biển</Tag>
        <Tag show={stage === 2} p={[-1.9, 1.95, 0.5]} tone="emerald">Quang hợp lấy CO₂</Tag><Tag show={stage === 2} p={[-4.1, 2.65, 0.4]} tone="rose">Đốt nhiên liệu thải CO₂</Tag><Tag show={stage === 2} p={[0.65, 0.35, 0.9]} tone="slate">Hô hấp thải CO₂</Tag>
        <Tag show={stage === 2} p={[-1.6, -3.05, 0.6]} tone="amber">Thải nhiều hơn hấp thụ → CO₂ tăng → khí hậu nóng lên</Tag>
      </Damp>

      {/* 4. Chu trình nitrogen và phosphorus */}
      <Damp exact s={w(3)}>
        <Part id="chu_trinh_dam_phospho">
          <SoilBlock p={[-2.7, -0.55, -0.35]} w={4.6} h={2.05} d={0.9} /><Meadow p={[-2.7, -0.5, -0.35]} w={4.6} d={1.0} grass={420} len={0.16} seed={78} />
          <LegumePlant p={[-3.0, -0.5, 0.16]} s={1.15} />
          <Rock p={[0.75, -1.75, 0]} s={0.85} seed={14} /><Rock p={[1.35, -2.1, 0.5]} s={0.32} seed={15} /><Rock p={[0.2, -2.15, 0.65]} s={0.22} seed={16} />
          <AlgaePond p={[3.65, -2.05, 0]} w={2.9} d={2.1} /><RealAnimal id="fish" size={0.85} position={[3.7, -1.92, 0.3]} rotation={[1.35, 0.3, 0]} ground={false} />
          <CurveArrow pts={[[-4.6, 1.6, 0.4], [-4.9, 0.2, 0.5], [-3.95, -1.1, 0.5]]} c="#3b6fb0" /><CurveArrow pts={[[1.6, -1.2, 0.4], [2.1, -1.1, 0.4], [2.6, -1.6, 0.4]]} c="#b0703a" />
          <CurveArrow pts={[[-1.0, -0.9, 0.5], [-0.6, 0.4, 0.5], [-1.0, 1.8, 0.4]]} c="#7b5ea8" r={0.035} />
        </Part>
        <Tag show={stage === 3} p={[-4.2, 2.05, 0.4]} tone="sky">N₂ trong không khí</Tag>
        <Tag show={stage === 3} p={[-2.6, -2.95, 0.5]} tone="rose">Nốt sần: vi khuẩn cố định đạm biến N₂ thành đạm cho cây</Tag>
        <Tag show={stage === 3} p={[-0.7, 2.2, 0.4]} tone="slate">Vi khuẩn phản nitrate hoá trả N₂</Tag>
        <Tag show={stage === 3} p={[0.95, -0.55, 0.5]} tone="amber">Phosphorus: từ đá phong hoá</Tag>
        <Tag show={stage === 3} p={[3.7, -0.95, 0.4]} tone="emerald">Thừa phân bón → tảo nở hoa, cá chết ngạt</Tag>
      </Damp>

      <Label id="sinh_quyen" p={[-2.9, -0.6, 0.4]} anchor={[-1.5, -0.4, 1.4]} onlySelected />
      <Label id="khu_sinh_hoc" p={[0, 2.8, 0.4]} anchor={[1.8, 1.0, -0.2]} onlySelected />
      <Label id="chu_trinh_nuoc_carbon" p={[2.9, 1.2, 0.4]} anchor={[2.3, 2.4, 0]} onlySelected />
      <Label id="chu_trinh_dam_phospho" p={[2.4, 1.4, 0.4]} anchor={[-2.3, 0.9, 0.4]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m31_biosphere_biomes_cycles',
  titleVi: 'Sinh quyển, khu sinh học và chu trình sinh – địa – hoá',
  titleEn: 'Biosphere, Biomes and Biogeochemical Cycles',
  source: 'SGK Sinh học 12 KNTT – Bài 31',
  parts,
  stages: [
    { titleVi: 'Sinh quyển', titleEn: 'Biosphere', descVi: 'Toàn bộ sự sống trên Trái Đất, năng lượng từ mặt trời.', descEn: 'All life on Earth powered by sunlight.' },
    { titleVi: 'Khu sinh học', titleEn: 'Biomes', descVi: 'Phân bố theo nhiệt độ và lượng mưa.', descEn: 'Distributed by temperature and rainfall.' },
    { titleVi: 'Chu trình nước và carbon', titleEn: 'Water and carbon cycles', descVi: 'Mưa tuần hoàn nước; quang hợp và đốt nhiên liệu cân bằng CO₂.', descEn: 'Water cycles and carbon balance.' },
    { titleVi: 'Chu trình nitrogen, phosphorus', titleEn: 'Nitrogen and phosphorus cycles', descVi: 'Cố định đạm nhờ vi khuẩn; phosphorus từ đá, thừa gây phú dưỡng.', descEn: 'Nitrogen fixation and phosphorus from rock.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
