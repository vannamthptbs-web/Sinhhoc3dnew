import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, kf } from '../engine';
import { OrgBall, Sun, Mol } from './b11_shared';
import { Ground, Tree, Grass, Flower, Animal, Bird, Fish, Bee, Mushroom, Cloud, Rain, stageScale } from './b12_eco_shared';

/** Bài 32 Sinh 12 – Thực hành thiết kế hệ sinh thái nhân tạo. */
const parts: ModelDef['parts'] = [
  { id: 'thiet_ke', nameVi: 'Thiết kế hệ nhân tạo', nameEn: 'Designing the system', ipa: '/dɪˈzaɪnɪŋ/', color: '#0284c7', stages: [0], descVi: 'Chọn mục tiêu, quy mô, loài bản địa phù hợp và đủ ba nhóm dinh dưỡng.', descEn: 'Choose goals, scale and suitable native species.' },
  { id: 'be_thuy_sinh', nameVi: 'Bể thuỷ sinh', nameEn: 'Aquarium ecosystem', ipa: '/əˈkweəriəm/', color: '#0891b2', stages: [1], descVi: 'Cây tạo O₂, cá – tép tiêu thụ, vi khuẩn phân giải chất thải.', descEn: 'Plants, fish and bacteria balance the tank.' },
  { id: 'terrarium_vuon', nameVi: 'Terrarium và vườn nhỏ', nameEn: 'Terrarium and garden', ipa: '/təˈreəriəm/', color: '#16a34a', stages: [2], descVi: 'Chu trình nước thu nhỏ, cây – côn trùng thụ phấn – giun, vi sinh vật trong đất.', descEn: 'A mini water cycle with plants and pollinators.' },
  { id: 'theo_doi', nameVi: 'Theo dõi – điều chỉnh', nameEn: 'Monitoring and adjustment', ipa: '/ˈmɒnɪtərɪŋ/', color: '#db2777', stages: [3], descVi: 'Nhật kí, ảnh, số đo thật; điều chỉnh từng yếu tố khi mất cân bằng.', descEn: 'Record real data and adjust one factor at a time.' },
];

const Tank: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <OrgBall r={1} c="#7dd3fc" o={0.38} s={[2.5, 1.35, 0.95]} amp={0.008} />
    <OrgBall p={[0, -1.05, 0.1]} r={1} c="#f59e0b" o={0.85} s={[2.35, 0.32, 0.85]} amp={0.02} />
    <Tube pts={[[-2.45, 1.25, 0.55], [2.45, 1.25, 0.55]]} r={0.06} c="#0f766e" seg={24} />
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => stageScale(kf, t, i);
  return (
    <group>
      <group scale={w(0)} position={[0, 0.1, 0]}>
        <Ground />
        <Sun p={[-3.9, 2.55, 0]} target={[-2.2, -0.6, 0]} />
        <Part id="thiet_ke">
          <Tank p={[-1.55, -0.55, 0]} s={0.78} />
          <Fish p={[-1.9, -0.45, 0.65]} s={0.62} />
          <Grass p={[-2.75, -1.35, 0.55]} s={0.85} />
          <OrgBall p={[2.35, -1.15, 0.25]} r={1} c="#bbf7d0" o={0.55} s={[1.35, 1.25, 0.9]} amp={0.01} />
          <Tree p={[2.35, -0.85, 0.35]} s={0.72} />
          <Flower p={[1.45, -1.85, 0.6]} s={0.9} />
          <Bee p={[3.15, 0.35, 0.6]} s={0.8} />
        </Part>
        <Tag show={stage === 0} p={[-1.55, 1.35, 0.4]} tone="sky">Bể thuỷ sinh</Tag>
        <Tag show={stage === 0} p={[2.35, 1.35, 0.4]} tone="emerald">Terrarium · vườn nhỏ</Tag>
        <Tag show={stage === 0} p={[0, -2.95, 0.4]} tone="amber">Mục tiêu rõ · loài bản địa · đủ sản xuất – tiêu thụ – phân giải</Tag>
      </group>

      <group scale={w(1)} position={[0, 0.1, 0]}>
        <Ground c="#bae6fd" />
        <Sun p={[-3.9, 2.55, 0]} target={[-1.8, 0.2, 0]} />
        <Part id="be_thuy_sinh">
          <Tank p={[0.35, -0.45, 0]} s={1.12} />
          <Grass p={[-1.55, -1.5, 0.6]} s={1.25} /><Grass p={[1.95, -1.55, 0.6]} />
          <Fish p={[-0.45, -0.25, 0.75]} s={0.85} />
          <Fish p={[1.15, -0.95, 0.75]} s={0.66} c="#db2777" flip />
          <Fish p={[0.35, 0.45, 0.7]} s={0.55} c="#0284c7" />
          {[[-2.15, -1.85], [-1.75, -1.7], [2.45, -1.85]].map(([x, y], i) => <Ball key={i} p={[x, y, 0.8]} r={0.13} c="#7c3aed" />)}
          <Mol kind="o2" p={[-1.25, 0.85, 0.8]} s={1.5} />
          <Mol kind="co2" p={[1.75, 0.65, 0.8]} s={1.35} />
        </Part>
        <Flow path={[[-0.45, -0.55, 0.85], [-1.35, -1.15, 0.85], [-2.0, -1.7, 0.85]]} n={3} c="#f59e0b" r={0.055} speed={0.4} />
        <Tag show={stage === 1} p={[-2.55, 1.15, 0.4]} tone="emerald">Cây: quang hợp, thải O₂</Tag>
        <Tag show={stage === 1} p={[2.75, 1.5, 0.4]} tone="sky">Cá, tép: tiêu thụ</Tag>
        <Tag show={stage === 1} p={[0, -2.95, 0.4]} tone="rose">Vi khuẩn phân giải chất thải · cho ăn vừa đủ, sáng phù hợp</Tag>
      </group>

      <group scale={w(2)} position={[0, 0.1, 0]}>
        <Ground />
        <Cloud p={[-0.4, 2.45, 0]} s={0.95} /><Rain p={[-0.4, 1.7, 0]} n={5} />
        <Part id="terrarium_vuon">
          <OrgBall p={[-2.15, -0.75, 0.15]} r={1} c="#bbf7d0" o={0.45} s={[1.45, 1.5, 0.95]} amp={0.01} />
          <OrgBall p={[-2.15, -1.95, 0.35]} r={1} c="#92400e" o={0.9} s={[1.3, 0.38, 0.8]} amp={0.02} />
          <Tree p={[-2.35, -1.05, 0.45]} s={0.68} />
          <Flower p={[-1.35, -1.8, 0.65]} s={0.85} c="#f59e0b" />
          <Mushroom p={[-2.95, -1.8, 0.65]} s={0.8} />
          <Tree p={[1.85, -0.75, 0]} s={1.0} />
          <Flower p={[0.85, -1.8, 0.55]} s={1.05} /><Flower p={[2.95, -1.85, 0.55]} s={0.9} c="#7c3aed" />
          <Bee p={[1.15, 0.15, 0.65]} s={0.9} /><Bee p={[2.75, 0.65, 0.6]} s={0.7} />
          <Animal p={[3.15, -1.85, 0.55]} c="#cbd5e1" belly="#ffffff" s={0.68} ears />
        </Part>
        <Flow path={[[-2.35, 0.05, 0.75], [-2.9, 0.75, 0.7], [-3.15, -0.25, 0.7], [-2.75, -1.35, 0.75]]} n={3} c="#38bdf8" r={0.055} speed={0.4} />
        <Tag show={stage === 2} p={[-2.15, 1.25, 0.4]} tone="sky">Terrarium: thoát hơi → ngưng tụ → mưa nhỏ</Tag>
        <Tag show={stage === 2} p={[1.95, 1.65, 0.4]} tone="emerald">Vườn: ong thụ phấn, giun – vi sinh vật làm đất</Tag>
        <Tag show={stage === 2} p={[0, -2.95, 0.4]} tone="amber">Trồng xen nhiều loài, hạn chế thuốc trừ sâu</Tag>
      </group>

      <group scale={w(3)} position={[0, 0.1, 0]}>
        <Ground />
        <Part id="theo_doi">
          <Tank p={[-1.75, -0.65, 0]} s={0.82} />
          <Fish p={[-1.95, -0.55, 0.65]} s={0.65} />
          <Grass p={[-2.85, -1.45, 0.55]} />
          <OrgBall p={[2.15, -0.55, 0.3]} r={1} c="#fef3c7" s={[1.45, 1.65, 0.45]} amp={0.01} />
          {[0.75, 0.25, -0.25, -0.75].map((y, i) => (
            <Tube key={i} pts={[[1.15, y, 0.85], [2.05, y + 0.06, 0.85], [3.1 - i * 0.22, y, 0.85]]} r={0.045} c={['#0284c7', '#16a34a', '#db2777', '#f59e0b'][i]} seg={24} />
          ))}
          {[[-0.15, 1.35], [0.55, 0.95], [0.25, 0.35]].map(([x, y], i) => <Ball key={i} p={[x, y, 0.7]} r={0.14} c={['#38bdf8', '#22c55e', '#f59e0b'][i]} />)}
          <Bird p={[0.35, 2.05, 0.45]} s={0.68} c="#db2777" />
        </Part>
        <Tag show={stage === 3} p={[-1.75, 1.25, 0.4]} tone="sky">Nước trong? cây xanh? cá khoẻ?</Tag>
        <Tag show={stage === 3} p={[2.15, 1.65, 0.4]} tone="rose">Nhật kí: nhiệt độ · sáng · thức ăn · ảnh</Tag>
        <Tag show={stage === 3} p={[0, -2.95, 0.4]} tone="emerald">Mất cân bằng: chỉnh từng yếu tố · không thả loài lạ ra tự nhiên</Tag>
      </group>

      <Label id="thiet_ke" p={[-3.9, -2.55, 0.4]} anchor={[-2.6, -1.2, 0.4]} onlySelected />
      <Label id="be_thuy_sinh" p={[3.9, -2.2, 0.4]} anchor={[2.35, -1.2, 0.4]} onlySelected />
      <Label id="terrarium_vuon" p={[3.9, -2.55, 0.4]} anchor={[2.6, -1.6, 0.4]} onlySelected />
      <Label id="theo_doi" p={[3.9, -2.55, 0.4]} anchor={[3.2, -1.4, 0.4]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m32_artificial_ecosystem_lab',
  titleVi: 'Thực hành: Thiết kế một hệ sinh thái nhân tạo',
  titleEn: 'Practical: Designing an Artificial Ecosystem',
  source: 'SGK Sinh học 12 KNTT – Bài 32',
  parts,
  stages: [
    { titleVi: 'Thiết kế', titleEn: 'Design', descVi: 'Mục tiêu, quy mô, loài bản địa, đủ ba nhóm dinh dưỡng.', descEn: 'Goals, scale and suitable species.' },
    { titleVi: 'Bể thuỷ sinh', titleEn: 'Aquarium', descVi: 'Cây, cá – tép, vi khuẩn cân bằng O₂, CO₂, chất thải.', descEn: 'Plants, fish and bacteria in balance.' },
    { titleVi: 'Terrarium và vườn', titleEn: 'Terrarium and garden', descVi: 'Chu trình nước thu nhỏ, thụ phấn, phân giải trong đất.', descEn: 'Mini water cycle and pollination.' },
    { titleVi: 'Theo dõi, điều chỉnh', titleEn: 'Monitor and adjust', descVi: 'Nhật kí số liệu thật, chỉnh từng yếu tố.', descEn: 'Real records, one adjustment at a time.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
