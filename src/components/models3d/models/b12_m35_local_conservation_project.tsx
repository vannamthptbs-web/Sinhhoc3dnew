import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Tag, kf } from '../engine';
import { OrgBall, Sun } from './b11_shared';
import { Ground, Tree, Grass, Flower, Animal, Bird, Fish, Bee, Rock, Cloud, stageScale } from './b12_eco_shared';

/** Bài 35 Sinh 12 – Dự án bảo tồn, phục hồi hệ sinh thái địa phương. */
const parts: ModelDef['parts'] = [
  { id: 'khao_sat', nameVi: 'Khảo sát hiện trạng', nameEn: 'Field survey', ipa: '/fiːld ˈsɜːveɪ/', color: '#0284c7', stages: [0], descVi: 'Quan sát, đếm đo, ảnh có ngày, phỏng vấn cộng đồng địa phương.', descEn: 'Observe, count, photograph, interview.' },
  { id: 'nguyen_nhan', nameVi: 'Phân tích nguyên nhân', nameEn: 'Root causes', ipa: '/ruːt kɔːz/', color: '#dc2626', stages: [1], descVi: 'Nguyên nhân trực tiếp, sâu xa và các bên liên quan.', descEn: 'Direct and root causes, stakeholders.' },
  { id: 'giai_phap', nameVi: 'Giải pháp khả thi', nameEn: 'Feasible solutions', ipa: '/ˈfiːzəbl səˈluːʃn/', color: '#16a34a', stages: [2], descVi: 'Trồng cây bản địa, dọn rác, tuyên truyền, hài hoà sinh kế.', descEn: 'Native trees, clean-up, livelihoods.' },
  { id: 'bao_cao', nameVi: 'Báo cáo – theo dõi', nameEn: 'Report and follow-up', ipa: '/ˈfɒləʊ ʌp/', color: '#db2777', stages: [3], descVi: 'Trình bày có bằng chứng, truyền thông, theo dõi kết quả lâu dài.', descEn: 'Evidence-based report and follow-up.' },
];

const Person: React.FC<{ p: [number, number, number]; c: string; s?: number }> = ({ p, c, s = 1 }) => (
  <group position={p} scale={s}>
    <Ball p={[0, 0.72, 0.25]} r={0.26} c="#fcd9b8" />
    <OrgBall p={[0, 0.92, 0.12]} r={0.27} c="#1e293b" s={[1, 0.55, 0.9]} amp={0.01} />
    <OrgBall p={[0, 0.05, 0.2]} r={0.42} c={c} s={[0.85, 1.25, 0.7]} amp={0.01} />
    <Tube pts={[[-0.32, 0.25, 0.35], [-0.72, -0.15, 0.45]]} r={0.09} c={c} seg={16} />
    <Tube pts={[[0.32, 0.25, 0.35], [0.72, 0.45, 0.45]]} r={0.09} c={c} seg={16} />
    <Tube pts={[[-0.16, -0.45, 0.2], [-0.22, -1.05, 0.2]]} r={0.11} c="#334155" seg={16} />
    <Tube pts={[[0.16, -0.45, 0.2], [0.26, -1.05, 0.2]]} r={0.11} c="#334155" seg={16} />
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => stageScale(kf, t, i);
  return (
    <group>
      <group scale={w(0)} position={[0, 0.1, 0]}>
        <Ground /><Sun p={[-3.9, 2.55, 0]} target={[-2.4, -0.5, 0]} />
        <OrgBall p={[1.85, -2.05, 0.25]} r={1} c="#38bdf8" o={0.82} s={[2.35, 0.42, 0.95]} amp={0.015} />
        <Part id="khao_sat">
          <Tree p={[-3.25, -0.75, 0]} s={1.05} /><Tree p={[-1.75, -1.0, 0.2]} s={0.82} leaf="#22c55e" />
          <Person p={[-0.55, -1.15, 0.65]} c="#0284c7" s={0.95} />
          <OrgBall p={[0.28, -0.55, 0.85]} r={0.34} c="#fef3c7" s={[1.05, 1.3, 0.35]} amp={0.008} />
          <Person p={[0.95, -1.25, 0.6]} c="#db2777" s={0.85} />
          <Fish p={[2.45, -1.95, 0.7]} s={0.72} /><Bird p={[2.85, 1.05, 0.5]} s={0.8} c="#7c3aed" />
          <Grass p={[3.65, -1.9, 0.55]} /><Flower p={[-2.45, -1.95, 0.6]} />
        </Part>
        <Tag show={stage === 0} p={[-2.55, 1.45, 0.4]} tone="emerald">Rừng, sông địa phương</Tag>
        <Tag show={stage === 0} p={[0.25, 0.65, 0.4]} tone="sky">Đếm, đo, chụp ảnh, phỏng vấn</Tag>
        <Tag show={stage === 0} p={[0, -2.95, 0.4]} tone="amber">Xin phép, an toàn · số liệu thật, không bịa</Tag>
      </group>

      <group scale={w(1)} position={[0, 0.1, 0]}>
        <Ground c="#d6d3d1" /><Cloud p={[2.75, 2.3, 0]} s={0.95} c="#cbd5e1" />
        <OrgBall p={[1.65, -2.05, 0.25]} r={1} c="#65a30d" o={0.7} s={[2.2, 0.4, 0.9]} amp={0.02} />
        <Part id="nguyen_nhan">
          <Tube pts={[[-3.25, -2.1, 0.4], [-3.1, -0.8, 0.4], [-3.6, -0.05, 0.4]]} r={0.11} c="#92400e" seg={24} />
          <OrgBall p={[-2.15, -2.0, 0.45]} r={0.55} c="#a8a29e" s={[1.3, 0.48, 0.9]} amp={0.05} />
          <Rock p={[-1.05, -1.95, 0.35]} s={0.75} c="#78716c" />
          {[0.35, 1.05, 1.8, 2.5, 3.15].map((x, i) => <Ball key={i} p={[x, -1.68 - (i % 2) * 0.16, 0.8]} r={0.15} c={['#f8fafc', '#38bdf8', '#f59e0b', '#db2777', '#e2e8f0'][i]} />)}
          <Fish p={[1.45, -1.95, 0.7]} s={0.6} c="#94a3b8" flip />
          <Person p={[-0.25, -1.2, 0.65]} c="#f59e0b" s={0.9} />
          <Animal p={[3.55, -1.85, 0.55]} c="#cbd5e1" belly="#ffffff" s={0.68} ears flip />
        </Part>
        <Tag show={stage === 1} p={[-2.7, 0.95, 0.4]} tone="rose">Chặt cây, xói mòn bờ</Tag>
        <Tag show={stage === 1} p={[1.75, -0.65, 0.4]} tone="emerald">Rác, nước thải xuống sông</Tag>
        <Tag show={stage === 1} p={[0, -2.95, 0.4]} tone="slate">Sinh kế · hiểu biết · quản lí · khí hậu: nguyên nhân sâu xa</Tag>
      </group>

      <group scale={w(2)} position={[0, 0.1, 0]}>
        <Ground /><Sun p={[3.9, 2.55, 0]} target={[2.4, -0.5, 0]} />
        <OrgBall p={[2.15, -2.08, 0.25]} r={1} c="#38bdf8" o={0.82} s={[1.95, 0.4, 0.9]} amp={0.015} />
        <Part id="giai_phap">
          <Tree p={[-3.3, -0.95, 0]} s={0.9} /><Tree p={[-2.05, -1.25, 0.25]} s={0.62} leaf="#22c55e" />
          <Tree p={[-0.85, -0.85, 0]} s={1.0} />
          <Person p={[0.35, -1.2, 0.65]} c="#16a34a" s={0.92} />
          <Person p={[1.25, -1.3, 0.6]} c="#0284c7" s={0.82} />
          <OrgBall p={[0.82, -2.05, 0.75]} r={0.38} c="#22c55e" s={[1, 1.15, 0.9]} amp={0.02} />
          <Flower p={[-2.75, -1.95, 0.6]} /><Grass p={[3.55, -1.9, 0.55]} />
          <Fish p={[2.55, -1.98, 0.7]} s={0.68} /><Bee p={[-1.35, 0.25, 0.65]} s={0.85} />
          <Bird p={[1.95, 1.15, 0.5]} s={0.78} c="#db2777" />
        </Part>
        <Tag show={stage === 2} p={[-2.15, 0.95, 0.4]} tone="emerald">Trồng, chăm cây bản địa</Tag>
        <Tag show={stage === 2} p={[1.15, 0.35, 0.4]} tone="sky">Dọn rác, phân loại, tuyên truyền</Tag>
        <Tag show={stage === 2} p={[0, -2.95, 0.4]} tone="amber">Ai làm · khi nào · nguồn lực · đo kết quả · hài hoà sinh kế</Tag>
      </group>

      <group scale={w(3)} position={[0, 0.1, 0]}>
        <Ground />
        <Part id="bao_cao">
          <OrgBall p={[-1.55, -0.45, 0.3]} r={1} c="#fef3c7" s={[1.95, 1.65, 0.42]} amp={0.008} />
          <Tree p={[-2.55, -0.95, 0.75]} s={0.52} />
          <OrgBall p={[-1.15, -1.55, 0.8]} r={0.62} c="#38bdf8" o={0.85} s={[1.45, 0.38, 0.6]} amp={0.015} />
          {[0.55, 0.05, -0.45].map((y, i) => (
            <Tube key={i} pts={[[-0.95, y, 0.9], [-0.25, y + 0.05, 0.9], [0.28 - i * 0.16, y, 0.9]]} r={0.045} c={['#0284c7', '#16a34a', '#db2777'][i]} seg={24} />
          ))}
          <Person p={[1.55, -1.2, 0.65]} c="#7c3aed" s={0.95} />
          <Person p={[2.65, -1.3, 0.6]} c="#f59e0b" s={0.85} />
          <Person p={[3.55, -1.2, 0.65]} c="#16a34a" s={0.92} />
          <Tree p={[3.85, -1.15, 0.25]} s={0.68} />
          <Bird p={[0.85, 1.65, 0.5]} s={0.72} />
        </Part>
        <Tag show={stage === 3} p={[-1.55, 1.75, 0.4]} tone="rose">Poster: hiện trạng · nguyên nhân · giải pháp</Tag>
        <Tag show={stage === 3} p={[2.55, 0.45, 0.4]} tone="sky">Cộng đồng cùng tham gia</Tag>
        <Tag show={stage === 3} p={[0, -2.95, 0.4]} tone="emerald">Theo dõi cây sống, rác giảm · duy trì lâu dài</Tag>
      </group>

      <Label id="khao_sat" p={[3.9, -2.55, 0.4]} anchor={[3.3, -1.6, 0.4]} onlySelected />
      <Label id="nguyen_nhan" p={[-3.9, -2.55, 0.4]} anchor={[-3.1, -1.3, 0.4]} onlySelected />
      <Label id="giai_phap" p={[3.9, -2.55, 0.4]} anchor={[3.2, -1.6, 0.4]} onlySelected />
      <Label id="bao_cao" p={[3.9, -2.55, 0.4]} anchor={[3.55, -1.5, 0.4]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m35_local_conservation_project',
  titleVi: 'Dự án: Bảo tồn và phục hồi hệ sinh thái tại địa phương',
  titleEn: 'Project: Local Ecosystem Conservation and Restoration',
  source: 'SGK Sinh học 12 KNTT – Bài 35',
  parts,
  stages: [
    { titleVi: 'Khảo sát hiện trạng', titleEn: 'Field survey', descVi: 'Quan sát, đếm đo, ảnh, phỏng vấn.', descEn: 'Observe, count, interview.' },
    { titleVi: 'Phân tích nguyên nhân', titleEn: 'Root causes', descVi: 'Trực tiếp, sâu xa, bên liên quan.', descEn: 'Causes and stakeholders.' },
    { titleVi: 'Giải pháp khả thi', titleEn: 'Feasible solutions', descVi: 'Cây bản địa, dọn rác, sinh kế bền vững.', descEn: 'Native trees and clean-up.' },
    { titleVi: 'Báo cáo, theo dõi', titleEn: 'Report and follow-up', descVi: 'Bằng chứng, truyền thông, duy trì lâu dài.', descEn: 'Evidence and long-term follow-up.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
