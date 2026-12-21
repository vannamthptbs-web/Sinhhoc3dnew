import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Tag, kf } from '../engine';
import { OrgBall, Sun } from './b11_shared';
import { Ground, Tree, Pine, Grass, Flower, Animal, Bird, Fish, Bee, Rock, Cloud, stageScale } from './b12_eco_shared';

/** Bài 33 Sinh 12 – Sinh thái học phục hồi và bảo tồn đa dạng sinh vật. */
const parts: ModelDef['parts'] = [
  { id: 'da_dang', nameVi: 'Đa dạng sinh học', nameEn: 'Biodiversity', ipa: '/ˌbaɪəʊdaɪˈvɜːsəti/', color: '#16a34a', stages: [0], descVi: 'Đa dạng gene, loài, hệ sinh thái giữ ổn định và dịch vụ cho con người.', descEn: 'Genes, species and ecosystems.' },
  { id: 'suy_giam', nameVi: 'Suy giảm đa dạng', nameEn: 'Biodiversity loss', ipa: '/ˈhæbɪtæt lɒs/', color: '#dc2626', stages: [1], descVi: 'Mất sinh cảnh, khai thác quá mức, ô nhiễm, loài xâm hại, biến đổi khí hậu.', descEn: 'Habitat loss is the leading cause.' },
  { id: 'phuc_hoi', nameVi: 'Phục hồi hệ sinh thái', nameEn: 'Ecosystem restoration', ipa: '/ˌrestəˈreɪʃn/', color: '#0891b2', stages: [2], descVi: 'Bỏ tác nhân hại, tái tạo sinh cảnh, trồng loài bản địa, theo dõi lâu dài.', descEn: 'Remove harm, replant natives, monitor.' },
  { id: 'bao_ton', nameVi: 'Bảo tồn tại chỗ – chuyển chỗ', nameEn: 'In situ and ex situ conservation', ipa: '/ˌkɒnsəˈveɪʃn/', color: '#db2777', stages: [3], descVi: 'Khu bảo tồn, hành lang sinh thái; vườn thú, ngân hàng hạt giống hỗ trợ.', descEn: 'Protected areas, corridors, seed banks.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => stageScale(kf, t, i);
  return (
    <group>
      <group scale={w(0)} position={[0, 0.1, 0]}>
        <Ground /><Sun p={[-3.9, 2.55, 0]} target={[-2.2, -0.4, 0]} />
        <Part id="da_dang">
          <Tree p={[-2.9, -0.7, 0]} s={1.15} /><Pine p={[-1.35, -0.95, 0.15]} s={0.95} />
          <Flower p={[-0.25, -1.8, 0.55]} s={1.1} /><Flower p={[0.75, -1.9, 0.55]} c="#7c3aed" />
          <Bee p={[0.25, -0.35, 0.65]} s={0.9} /><Bird p={[1.85, 1.25, 0.45]} s={0.85} c="#db2777" />
          <Animal p={[1.55, -1.7, 0.55]} c="#f59e0b" belly="#fef3c7" s={0.85} tail="#d97706" />
          <OrgBall p={[3.25, -2.05, 0.25]} r={1} c="#38bdf8" o={0.8} s={[1.25, 0.42, 0.9]} amp={0.015} />
          <Fish p={[3.2, -1.95, 0.65]} s={0.72} />
        </Part>
        <Tag show={stage === 0} p={[0, 2.75, 0.4]} tone="emerald">Gene · loài · hệ sinh thái</Tag>
        <Tag show={stage === 0} p={[0, -2.95, 0.4]} tone="amber">Thụ phấn · kiểm soát sâu bệnh · giữ nước, trữ carbon</Tag>
      </group>

      <group scale={w(1)} position={[0, 0.1, 0]}>
        <Ground c="#d6d3d1" /><Cloud p={[2.6, 2.3, 0]} s={1.0} c="#cbd5e1" />
        <Part id="suy_giam">
          <Tube pts={[[-3.2, -2.1, 0.4], [-3.05, -0.7, 0.4], [-3.55, 0.15, 0.4]]} r={0.11} c="#92400e" seg={24} />
          <Tube pts={[[-3.08, -1.25, 0.4], [-2.45, -0.75, 0.4]]} r={0.07} c="#92400e" seg={18} />
          <OrgBall p={[-1.75, -2.0, 0.4]} r={0.55} c="#a8a29e" s={[1.3, 0.5, 0.9]} amp={0.05} />
          <Rock p={[-0.55, -1.95, 0.3]} s={0.8} c="#78716c" />
          <OrgBall p={[1.35, -2.05, 0.3]} r={1} c="#65a30d" o={0.72} s={[1.7, 0.4, 0.9]} amp={0.02} />
          <Fish p={[1.15, -1.95, 0.7]} s={0.62} c="#94a3b8" flip />
          {[0.45, 1.15, 1.9, 2.45].map((x, i) => <Ball key={i} p={[x, -1.62 - (i % 2) * 0.18, 0.75]} r={0.14} c="#22c55e" />)}
          <Animal p={[3.25, -1.8, 0.55]} c="#cbd5e1" belly="#ffffff" s={0.72} ears flip />
          <Grass p={[-2.35, -2.0, 0.55]} s={0.7} c="#a3a380" />
        </Part>
        <Tag show={stage === 1} p={[-2.7, 1.15, 0.4]} tone="rose">Phá rừng: mất, phân mảnh sinh cảnh</Tag>
        <Tag show={stage === 1} p={[1.35, -0.55, 0.4]} tone="emerald">Ô nhiễm, phú dưỡng giết thuỷ sinh</Tag>
        <Tag show={stage === 1} p={[0, -2.95, 0.4]} tone="slate">Khai thác quá mức · loài xâm hại · biến đổi khí hậu</Tag>
      </group>

      <group scale={w(2)} position={[0, 0.1, 0]}>
        <Ground /><Sun p={[3.9, 2.55, 0]} target={[2.2, -0.4, 0]} />
        <Part id="phuc_hoi">
          <Tree p={[-3.25, -0.95, 0]} s={0.82} /><Tree p={[-1.85, -1.2, 0.25]} s={0.62} leaf="#22c55e" />
          <Tree p={[-0.55, -0.8, 0]} s={0.98} /><Pine p={[0.95, -1.05, 0.15]} s={0.85} />
          <Tree p={[2.35, -0.7, 0]} s={1.12} />
          <Flower p={[-2.55, -1.95, 0.6]} /><Flower p={[1.65, -1.95, 0.6]} c="#f59e0b" />
          <Bird p={[-1.15, 1.15, 0.5]} s={0.8} /><Bee p={[0.35, -0.15, 0.65]} s={0.85} />
          <Animal p={[3.3, -1.85, 0.55]} c="#cbd5e1" belly="#ffffff" s={0.75} ears flip />
        </Part>
        <Tag show={stage === 2} p={[-2.55, 0.75, 0.4]} tone="sky">Cây non bản địa</Tag>
        <Tag show={stage === 2} p={[1.75, 1.75, 0.4]} tone="emerald">Rừng phục hồi: loài quay lại</Tag>
        <Tag show={stage === 2} p={[0, -2.95, 0.4]} tone="amber">Khảo sát → bỏ tác nhân hại → tái tạo sinh cảnh → theo dõi</Tag>
      </group>

      <group scale={w(3)} position={[0, 0.1, 0]}>
        <Ground />
        <Part id="bao_ton">
          <Tree p={[-3.35, -0.85, 0]} s={1.05} /><Animal p={[-2.55, -1.85, 0.55]} c="#f59e0b" belly="#fef3c7" s={0.78} tail="#d97706" />
          <Grass p={[-1.15, -1.95, 0.55]} s={1.1} /><Grass p={[-0.25, -2.05, 0.55]} /><Grass p={[0.65, -1.95, 0.55]} s={1.1} />
          <Flower p={[-0.25, -1.55, 0.65]} s={0.85} c="#db2777" />
          <Tree p={[1.95, -0.85, 0]} s={1.05} leaf="#15803d" /><Bird p={[2.75, 0.95, 0.5]} s={0.78} c="#7c3aed" />
          <OrgBall p={[3.55, -1.55, 0.35]} r={0.72} c="#fef3c7" s={[0.95, 1.15, 0.7]} amp={0.01} />
          {[[3.3, -1.25], [3.65, -1.5], [3.4, -1.8], [3.75, -1.95]].map(([x, y], i) => <Ball key={i} p={[x, y, 0.85]} r={0.13} c={['#16a34a', '#f59e0b', '#db2777', '#0284c7'][i]} />)}
        </Part>
        <Tube pts={[[-2.35, -1.55, 0.7], [-0.85, -1.35, 0.7], [0.85, -1.35, 0.7], [1.65, -1.55, 0.7]]} r={0.045} c="#16a34a" seg={48} />
        <Tag show={stage === 3} p={[-2.95, 1.35, 0.4]} tone="emerald">Khu bảo tồn tại chỗ</Tag>
        <Tag show={stage === 3} p={[-0.25, -0.55, 0.4]} tone="sky">Hành lang sinh thái nối rừng</Tag>
        <Tag show={stage === 3} p={[3.45, 0.15, 0.4]} tone="rose">Ngân hàng hạt giống</Tag>
        <Tag show={stage === 3} p={[0, -2.95, 0.4]} tone="amber">Chuyển chỗ hỗ trợ, không thay bảo vệ trong tự nhiên</Tag>
      </group>

      <Label id="da_dang" p={[-3.9, -2.55, 0.4]} anchor={[-2.9, -1.4, 0.4]} onlySelected />
      <Label id="suy_giam" p={[-3.9, -2.55, 0.4]} anchor={[-3.1, -1.2, 0.4]} onlySelected />
      <Label id="phuc_hoi" p={[3.9, -2.55, 0.4]} anchor={[2.9, -1.5, 0.4]} onlySelected />
      <Label id="bao_ton" p={[3.9, -2.55, 0.4]} anchor={[3.5, -1.6, 0.4]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m33_restoration_conservation',
  titleVi: 'Sinh thái học phục hồi và bảo tồn đa dạng sinh vật',
  titleEn: 'Restoration Ecology and Biodiversity Conservation',
  source: 'SGK Sinh học 12 KNTT – Bài 33',
  parts,
  stages: [
    { titleVi: 'Đa dạng sinh học', titleEn: 'Biodiversity', descVi: 'Gene, loài, hệ sinh thái và giá trị.', descEn: 'Genes, species, ecosystems.' },
    { titleVi: 'Suy giảm đa dạng', titleEn: 'Biodiversity loss', descVi: 'Mất sinh cảnh là nguyên nhân hàng đầu.', descEn: 'Habitat loss leads the causes.' },
    { titleVi: 'Phục hồi hệ sinh thái', titleEn: 'Restoration', descVi: 'Trồng loài bản địa, tái tạo sinh cảnh.', descEn: 'Replant natives, rebuild habitat.' },
    { titleVi: 'Bảo tồn', titleEn: 'Conservation', descVi: 'Tại chỗ, hành lang sinh thái, chuyển chỗ hỗ trợ.', descEn: 'In situ, corridors, ex situ support.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
