import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, kf } from '../engine';
import { OrgBall, Sun } from './b11_shared';
import { Ground, Tree, Grass, Flower, Animal, Bird, Cloud, Rain, Cactus, stageScale } from './b12_eco_shared';

/** Bài 23 Sinh 12 – Môi trường, nhân tố sinh thái, giới hạn, ổ sinh thái. */
const parts: ModelDef['parts'] = [
  { id: 'moi_truong', nameVi: 'Môi trường sống', nameEn: 'Environment / habitat', ipa: '/ɪnˈvaɪrənmənt/', color: '#0891b2', stages: [0], descVi: 'Đất, nước, trên cạn và sinh vật: tất cả những gì bao quanh, tác động lên sinh vật.', descEn: 'Soil, water, land and other organisms surrounding a species.' },
  { id: 'nhan_to', nameVi: 'Nhân tố vô sinh – hữu sinh', nameEn: 'Abiotic and biotic factors', ipa: '/ˌeɪbaɪˈɒtɪk ənd baɪˈɒtɪk ˈfæktəz/', color: '#f59e0b', stages: [1], descVi: 'Ánh sáng, nhiệt độ, mưa (vô sinh) và thức ăn, kẻ thù, bạn cùng loài (hữu sinh) tác động tổng hợp.', descEn: 'Light, temperature and rain plus food, enemies and companions act together.' },
  { id: 'gioi_han', nameVi: 'Giới hạn sinh thái', nameEn: 'Tolerance range', ipa: '/ˈtɒlərəns reɪndʒ/', color: '#db2777', stages: [2], descVi: 'Khoảng thuận lợi ở giữa, hai khoảng chống chịu hai bên; ngoài giới hạn sinh vật chết.', descEn: 'Optimum in the middle, stress zones at both sides; outside, organisms die.' },
  { id: 'o_sinh_thai', nameVi: 'Ổ sinh thái – thích nghi', nameEn: 'Ecological niche and adaptation', ipa: '/ˌiːkəˈlɒdʒɪkl niːʃ/', color: '#16a34a', stages: [3], descVi: 'Ổ sinh thái là vai trò của loài; phân li ổ và thích nghi giúp nhiều loài cùng tồn tại.', descEn: 'A niche is a species’ role; separation and adaptation allow coexistence.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => stageScale(kf, t, i);
  return (
    <group>
      <group scale={w(0)} position={[0, 0.1, 0]}>
        <Ground />
        <OrgBall p={[2.75, -1.95, 0.25]} r={1} c="#38bdf8" o={0.75} s={[1.65, 0.42, 0.95]} amp={0.015} />
        <Part id="moi_truong">
          <Tree p={[-2.85, -0.75, 0]} s={1.05} />
          <Grass p={[-1.15, -1.75, 0.4]} s={1.1} />
          <Animal p={[0.35, -1.55, 0.5]} c="#cbd5e1" belly="#ffffff" s={0.95} ears />
          <Bird p={[1.55, 0.95, 0.3]} s={0.85} />
          <OrgBall p={[2.65, -1.7, 0.55]} r={0.34} c="#f59e0b" s={[1.5, 0.7, 0.55]} amp={0.02} />
          <Ball p={[3.0, -1.58, 0.78]} r={0.055} c="#0f172a" />
          <OrgBall p={[-3.75, -1.95, 0.55]} r={0.3} c="#92400e" s={[1.7, 0.55, 0.6]} amp={0.03} />
        </Part>
        <Tag show={stage === 0} p={[-2.85, 2.35, 0.4]} tone="emerald">Trên cạn · đất</Tag>
        <Tag show={stage === 0} p={[2.75, -0.75, 0.4]} tone="sky">Nước</Tag>
        <Tag show={stage === 0} p={[0.35, -2.75, 0.4]} tone="slate">Sinh vật: vật chủ của kí sinh</Tag>
      </group>

      <group scale={w(1)} position={[0, 0.1, 0]}>
        <Ground />
        <Sun p={[-3.85, 2.45, 0]} target={[-2.2, -1.2, 0]} />
        <Cloud p={[2.65, 2.35, 0]} s={1.05} />
        <Rain p={[2.65, 1.55, 0]} />
        <Part id="nhan_to">
          <Tree p={[-1.55, -0.85, 0]} s={1.0} />
          <Flower p={[-0.15, -1.55, 0.5]} s={1.05} />
          <Animal p={[0.95, -1.6, 0.5]} c="#cbd5e1" belly="#ffffff" s={0.9} ears />
          <Animal p={[2.65, -1.45, 0.45]} c="#ea580c" belly="#ffedd5" s={0.95} tail="#c2410c" flip />
          <Grass p={[-3.15, -1.8, 0.4]} />
        </Part>
        <Arrow a={[1.85, -1.25, 0.65]} b={[1.35, -1.45, 0.65]} c="#dc2626" r={0.04} />
        <Tag show={stage === 1} p={[-3.5, 0.65, 0.4]} tone="amber">Vô sinh: nắng · nhiệt · mưa</Tag>
        <Tag show={stage === 1} p={[1.75, -2.75, 0.4]} tone="rose">Hữu sinh: thức ăn · kẻ thù</Tag>
        <Tag show={stage === 1} p={[0, 3.15, 0.4]} tone="sky">Tác động đồng thời, tổng hợp</Tag>
      </group>

      <group scale={w(2)} position={[0, 0.1, 0]}>
        <Part id="gioi_han">
          {/* Dải giới hạn nhiệt độ: lạnh - thuận lợi - nóng */}
          <OrgBall p={[-2.7, -0.55, 0.1]} r={0.62} c="#38bdf8" s={[1.85, 0.85, 0.75]} amp={0.015} />
          <OrgBall p={[0, -0.55, 0.15]} r={0.68} c="#22c55e" s={[2.35, 0.95, 0.8]} amp={0.015} />
          <OrgBall p={[2.7, -0.55, 0.1]} r={0.62} c="#ef4444" s={[1.85, 0.85, 0.75]} amp={0.015} />
          <Animal p={[0, 0.75, 0.45]} c="#f59e0b" belly="#fef3c7" s={1.05} />
          <Animal p={[-2.7, 0.62, 0.4]} c="#bae6fd" belly="#f0f9ff" s={0.62} />
          <Animal p={[2.7, 0.62, 0.4]} c="#fca5a5" belly="#fef2f2" s={0.62} flip />
          <Ball p={[-4.05, -0.55, 0.45]} r={0.2} c="#0369a1" />
          <Ball p={[4.05, -0.55, 0.45]} r={0.2} c="#991b1b" />
        </Part>
        <Tube pts={[[-4.05, -1.65, 0.4], [4.05, -1.65, 0.4]]} r={0.04} c="#475569" seg={24} />
        <Tag show={stage === 2} p={[-2.7, -1.15, 0.5]} tone="sky">Chống chịu lạnh</Tag>
        <Tag show={stage === 2} p={[0, -1.15, 0.5]} tone="emerald">Khoảng thuận lợi</Tag>
        <Tag show={stage === 2} p={[2.7, -1.15, 0.5]} tone="rose">Chống chịu nóng</Tag>
        <Tag show={stage === 2} p={[0, 2.55, 0.4]} tone="slate">Ngoài giới hạn: sinh vật chết</Tag>
        <Tag show={stage === 2} p={[0, -2.55, 0.4]} tone="amber">Nhiệt độ tăng →</Tag>
      </group>

      <group scale={w(3)} position={[0, 0.1, 0]}>
        <Ground c="#fde68a" />
        <Part id="o_sinh_thai">
          <Tree p={[-2.95, -0.7, 0]} s={1.1} />
          <Bird p={[-2.35, 1.35, 0.45]} s={0.8} c="#db2777" />
          <Bird p={[-3.55, 0.45, 0.45]} s={0.72} c="#0284c7" flip />
          <Animal p={[-0.85, -1.6, 0.5]} c="#cbd5e1" belly="#ffffff" s={0.9} ears />
          <Grass p={[-1.95, -1.85, 0.4]} />
          <Cactus p={[2.15, -1.35, 0.3]} s={1.15} />
          <Animal p={[3.35, -1.75, 0.5]} c="#f59e0b" belly="#fef3c7" s={0.72} tail="#d97706" flip />
          <Flower p={[0.75, -1.6, 0.5]} c="#f59e0b" />
        </Part>
        <Tag show={stage === 3} p={[-2.95, 2.75, 0.4]} tone="emerald">Chim tầng tán ≠ chim tầng thấp</Tag>
        <Tag show={stage === 3} p={[2.45, 0.75, 0.4]} tone="amber">Xương rồng chịu hạn</Tag>
        <Tag show={stage === 3} p={[0.35, -2.8, 0.4]} tone="slate">Phân li ổ sinh thái giảm cạnh tranh</Tag>
      </group>

      <Label id="moi_truong" p={[3.9, 1.9, 0.4]} anchor={[2.8, -1.2, 0.4]} onlySelected />
      <Label id="nhan_to" p={[-3.9, -2.5, 0.4]} anchor={[-3.15, -1.6, 0.4]} onlySelected />
      <Label id="gioi_han" p={[3.9, 2.35, 0.4]} anchor={[3.2, 0.6, 0.4]} onlySelected />
      <Label id="o_sinh_thai" p={[3.9, -2.55, 0.4]} anchor={[3.35, -1.6, 0.4]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m23_ecological_factors',
  titleVi: 'Môi trường và nhân tố sinh thái',
  titleEn: 'Environment and Ecological Factors',
  source: 'SGK Sinh học 12 KNTT – Bài 23',
  parts,
  stages: [
    { titleVi: 'Môi trường sống', titleEn: 'Environment', descVi: 'Đất, nước, trên cạn và sinh vật bao quanh, tác động lên sinh vật.', descEn: 'Soil, water, land and other organisms.' },
    { titleVi: 'Nhân tố vô sinh – hữu sinh', titleEn: 'Abiotic and biotic factors', descVi: 'Nắng, nhiệt, mưa cùng thức ăn, kẻ thù tác động đồng thời, tổng hợp.', descEn: 'Physical factors and living factors act together.' },
    { titleVi: 'Giới hạn sinh thái', titleEn: 'Tolerance range', descVi: 'Khoảng thuận lợi ở giữa, chống chịu hai bên, ngoài giới hạn sinh vật chết.', descEn: 'Optimum, stress zones and lethal limits.' },
    { titleVi: 'Ổ sinh thái và thích nghi', titleEn: 'Niche and adaptation', descVi: 'Phân li ổ sinh thái và thích nghi giúp nhiều loài cùng tồn tại.', descEn: 'Niche separation reduces competition.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
