import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, kf } from '../engine';
import { OrgBall, Sun, Mol } from './b11_shared';
import { Ground, Tree, Pine, Grass, Flower, Animal, Bird, Fish, Cloud, Rain, Cactus, Rock, stageScale } from './b12_eco_shared';

/** Bài 31 Sinh 12 – Sinh quyển, khu sinh học, chu trình sinh–địa–hoá. */
const parts: ModelDef['parts'] = [
  { id: 'sinh_quyen', nameVi: 'Sinh quyển', nameEn: 'Biosphere', ipa: '/ˈbaɪəʊsfɪə/', color: '#0284c7', stages: [0], descVi: 'Toàn bộ hệ sinh thái và sự sống trên Trái Đất, nhận năng lượng từ mặt trời.', descEn: 'All ecosystems and life on Earth.' },
  { id: 'khu_sinh_hoc', nameVi: 'Khu sinh học (biome)', nameEn: 'Biomes', ipa: '/ˈbaɪəʊmz/', color: '#16a34a', stages: [1], descVi: 'Rừng mưa, sa mạc, đồng cỏ, taiga, lãnh nguyên phân bố theo nhiệt độ, lượng mưa.', descEn: 'Biomes follow temperature and rainfall.' },
  { id: 'chu_trinh_nuoc_carbon', nameVi: 'Chu trình nước – carbon', nameEn: 'Water and carbon cycles', ipa: '/ˈwɔːtə ənd ˈkɑːbən ˈsaɪklz/', color: '#38bdf8', stages: [2], descVi: 'Bốc hơi–mưa tuần hoàn nước; quang hợp cố định CO₂, hô hấp, đốt nhiên liệu thải CO₂.', descEn: 'Water cycles; photosynthesis fixes CO₂, burning releases it.' },
  { id: 'chu_trinh_dam_phospho', nameVi: 'Chu trình nitrogen – phosphorus', nameEn: 'Nitrogen and phosphorus cycles', ipa: '/ˈnaɪtrədʒən ˈsaɪkl/', color: '#db2777', stages: [3], descVi: 'Vi khuẩn cố định đạm; phosphorus từ đá, thừa gây phú dưỡng ao hồ.', descEn: 'Nitrogen fixation; phosphorus from rock can cause eutrophication.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => stageScale(kf, t, i);
  return (
    <group>
      <group scale={w(0)} position={[0, 0.1, 0]}>
        <Sun p={[-3.9, 2.55, 0]} target={[-1.4, 0.6, 0]} />
        <Part id="sinh_quyen">
          <OrgBall r={1.95} c="#0284c7" s={[1, 1, 0.82]} amp={0.012} />
          <OrgBall p={[-0.95, 0.75, 1.35]} r={0.72} c="#22c55e" s={[1.25, 0.8, 0.42]} amp={0.04} />
          <OrgBall p={[0.75, 0.95, 1.3]} r={0.62} c="#16a34a" s={[1.35, 0.7, 0.42]} amp={0.04} />
          <OrgBall p={[-0.35, -0.75, 1.45]} r={0.66} c="#84cc16" s={[0.85, 1.2, 0.42]} amp={0.04} />
          <OrgBall p={[1.05, -0.65, 1.35]} r={0.55} c="#f59e0b" s={[1.15, 0.75, 0.42]} amp={0.04} />
          <OrgBall p={[0, 1.82, 0.55]} r={0.62} c="#f8fafc" s={[1.45, 0.42, 0.7]} amp={0.02} />
          <Tree p={[-2.85, -1.55, 0.35]} s={0.82} />
          <Animal p={[2.75, -1.9, 0.5]} c="#cbd5e1" belly="#ffffff" s={0.78} ears flip />
          <Bird p={[2.45, 1.75, 0.45]} s={0.78} c="#db2777" />
          <Fish p={[-2.75, -2.15, 0.55]} s={0.72} />
        </Part>
        <Tube pts={Array.from({ length: 41 }, (_, i) => {
          const a = (i / 40) * Math.PI * 2;
          return [Math.cos(a) * 2.45, Math.sin(a) * 2.45, -0.25] as [number, number, number];
        })} r={0.035} c="#7dd3fc" closed seg={96} />
        <Tag show={stage === 0} p={[0, 3.05, 0.4]} tone="sky">Sinh quyển: đất · nước · không khí · mọi sự sống</Tag>
        <Tag show={stage === 0} p={[0, -3.0, 0.4]} tone="amber">Năng lượng mặt trời một chiều · vật chất tuần hoàn</Tag>
      </group>

      <group scale={w(1)} position={[0, 0.1, 0]}>
        <Ground />
        <Part id="khu_sinh_hoc">
          <Tree p={[-3.35, -0.75, 0]} s={1.12} />
          <Bird p={[-2.65, 1.35, 0.45]} s={0.7} c="#db2777" />
          <Cactus p={[-1.25, -1.45, 0.3]} s={1.1} />
          <Grass p={[0.85, -1.85, 0.4]} s={1.2} /><Grass p={[1.75, -2.05, 0.45]} />
          <Animal p={[1.35, -1.55, 0.55]} c="#f59e0b" belly="#fef3c7" s={0.78} tail="#d97706" />
          <Pine p={[3.05, -1.05, 0]} s={1.0} />
          <OrgBall p={[3.75, -2.15, 0.4]} r={0.5} c="#f8fafc" s={[1.35, 0.42, 0.8]} amp={0.02} />
          <Animal p={[3.65, -1.75, 0.55]} c="#f8fafc" belly="#ffffff" s={0.58} ears flip />
        </Part>
        <Tag show={stage === 1} p={[-3.35, 2.15, 0.4]} tone="emerald">Rừng mưa: nóng ẩm</Tag>
        <Tag show={stage === 1} p={[-1.25, 0.85, 0.4]} tone="amber">Sa mạc: khô</Tag>
        <Tag show={stage === 1} p={[1.25, 0.55, 0.4]} tone="emerald">Đồng cỏ</Tag>
        <Tag show={stage === 1} p={[3.25, 1.35, 0.4]} tone="sky">Taiga · lãnh nguyên lạnh</Tag>
        <Tag show={stage === 1} p={[0, -2.95, 0.4]} tone="slate">Nhiệt độ + lượng mưa quyết định khu sinh học</Tag>
      </group>

      <group scale={w(2)} position={[0, 0.1, 0]}>
        <Ground />
        <OrgBall p={[2.85, -2.05, 0.25]} r={1} c="#38bdf8" o={0.8} s={[1.7, 0.45, 0.95]} amp={0.015} />
        <Sun p={[-3.9, 2.55, 0]} target={[-2.2, -0.8, 0]} />
        <Cloud p={[0.55, 2.35, 0]} s={1.1} />
        <Rain p={[0.55, 1.5, 0]} />
        <Part id="chu_trinh_nuoc_carbon">
          <Tree p={[-2.35, -0.75, 0]} s={1.12} />
          <Animal p={[-0.55, -1.8, 0.5]} c="#cbd5e1" belly="#ffffff" s={0.82} ears />
          <Fish p={[2.75, -1.9, 0.55]} s={0.8} />
          <Mol kind="co2" p={[-1.05, 1.15, 0.65]} s={1.5} />
          <Mol kind="co2" p={[1.95, 0.85, 0.65]} s={1.25} />
          <Mol kind="o2" p={[-3.25, 0.95, 0.65]} s={1.4} />
          <Mol kind="h2o" p={[0.55, 0.55, 0.65]} s={1.4} />
        </Part>
        <Flow path={[[2.85, -1.55, 0.6], [1.95, 0.35, 0.55], [0.85, 1.75, 0.5]]} n={4} c="#38bdf8" r={0.06} speed={0.4} />
        <Flow path={[[-1.05, 0.95, 0.65], [-1.85, 0.45, 0.6], [-2.3, -0.05, 0.55]]} n={3} c="#475569" r={0.055} speed={0.4} />
        <Tag show={stage === 2} p={[0.55, 3.25, 0.4]} tone="sky">Bốc hơi → mây → mưa → sông biển</Tag>
        <Tag show={stage === 2} p={[-2.35, -2.85, 0.4]} tone="emerald">Quang hợp cố định CO₂</Tag>
        <Tag show={stage === 2} p={[2.35, -2.85, 0.4]} tone="rose">Đốt nhiên liệu thải CO₂ → nhà kính</Tag>
      </group>

      <group scale={w(3)} position={[0, 0.1, 0]}>
        <Ground />
        <OrgBall p={[2.75, -2.05, 0.25]} r={1} c="#4ade80" o={0.75} s={[1.7, 0.45, 0.95]} amp={0.02} />
        <Part id="chu_trinh_dam_phospho">
          <Flower p={[-3.05, -1.25, 0.4]} s={1.25} c="#7c3aed" />
          <Tube pts={[[-3.05, -1.95, 0.45], [-3.25, -2.55, 0.5]]} r={0.05} c="#fef3c7" seg={16} />
          <Tube pts={[[-3.05, -1.95, 0.45], [-2.8, -2.55, 0.5]]} r={0.05} c="#fef3c7" seg={16} />
          {[[-3.35, -2.35], [-2.95, -2.6], [-2.65, -2.3]].map(([x, y], i) => <Ball key={i} p={[x, y, 0.65]} r={0.13} c="#db2777" />)}
          <Animal p={[-1.25, -1.7, 0.5]} c="#cbd5e1" belly="#ffffff" s={0.85} ears />
          <Rock p={[0.65, -1.95, 0.25]} s={0.95} c="#f59e0b" />
          <Fish p={[2.65, -1.95, 0.55]} s={0.75} c="#94a3b8" flip />
          {[1.95, 2.55, 3.2, 3.7].map((x, i) => <Ball key={i} p={[x, -1.55 - (i % 2) * 0.22, 0.7]} r={0.15} c="#22c55e" />)}
          <Bird p={[0.15, 1.35, 0.45]} s={0.78} />
        </Part>
        <Tag show={stage === 3} p={[-2.85, 0.85, 0.4]} tone="rose">Vi khuẩn cố định đạm ở rễ họ Đậu</Tag>
        <Tag show={stage === 3} p={[0.65, -0.75, 0.4]} tone="amber">Phosphorus từ đá phong hoá</Tag>
        <Tag show={stage === 3} p={[2.75, -2.9, 0.4]} tone="emerald">Thừa đạm, phosphate → phú dưỡng, tảo nở hoa</Tag>
        <Tag show={stage === 3} p={[0, 2.75, 0.4]} tone="sky">N₂ khí quyển → đạm cây dùng → phân giải → N₂</Tag>
      </group>

      <Label id="sinh_quyen" p={[3.9, -0.65, 0.4]} anchor={[2.45, 0.2, 0.4]} onlySelected />
      <Label id="khu_sinh_hoc" p={[-3.9, -2.55, 0.4]} anchor={[-3.35, -1.4, 0.4]} onlySelected />
      <Label id="chu_trinh_nuoc_carbon" p={[3.9, 1.95, 0.4]} anchor={[1.95, 0.85, 0.4]} onlySelected />
      <Label id="chu_trinh_dam_phospho" p={[3.9, 1.15, 0.4]} anchor={[2.75, -1.4, 0.4]} onlySelected />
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
