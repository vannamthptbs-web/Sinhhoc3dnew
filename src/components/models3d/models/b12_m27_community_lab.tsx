import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Tag, Arrow, kf } from '../engine';
import { OrgBall } from './b11_shared';
import { Ground, Tree, Grass, Flower, Animal, Bird, Bee, Quadrat, Bar, stageScale } from './b12_eco_shared';

/** Bài 27 Sinh 12 – Thực hành đặc trưng quần xã. */
const parts: ModelDef['parts'] = [
  { id: 'khao_sat', nameVi: 'Khảo sát ô mẫu – tuyến', nameEn: 'Quadrat and transect survey', ipa: '/ˈtrænsekt/', color: '#db2777', stages: [0], descVi: 'Đặt ô mẫu ngẫu nhiên hoặc đi tuyến, đếm cá thể từng loài, chụp ảnh minh chứng.', descEn: 'Count species in quadrats or along transects.' },
  { id: 'phong_phu', nameVi: 'Độ phong phú tương đối', nameEn: 'Relative abundance', ipa: '/ˈrelətɪv əˈbʌndəns/', color: '#16a34a', stages: [1], descVi: 'Tỉ lệ phần trăm cá thể mỗi loài; cao nhất thường là loài ưu thế.', descEn: 'Percentage of individuals of each species.' },
  { id: 'tang_quan_he', nameVi: 'Phân tầng – quan hệ loài', nameEn: 'Layers and interactions', ipa: '/ˌɪntərˈækʃnz/', color: '#0284c7', stages: [2], descVi: 'Ghi tầng cây cao, bụi, thảm cỏ và quan hệ ong–hoa, sâu–lá, chim–sâu.', descEn: 'Record layers and observed interactions.' },
  { id: 'bao_cao_qx', nameVi: 'Báo cáo – bảo vệ quần xã', nameEn: 'Report and habitat protection', ipa: '/ˈhæbɪtæt prəˈtekʃn/', color: '#f59e0b', stages: [3], descVi: 'Bảng loài, biểu đồ, nhận xét đa dạng; không phá sinh cảnh, trả mẫu về tự nhiên.', descEn: 'Tables, charts and protecting the surveyed habitat.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => stageScale(kf, t, i);
  return (
    <group>
      <group scale={w(0)} position={[0, 0.1, 0]}>
        <Ground />
        <Tree p={[-3.55, -0.7, -0.1]} s={0.95} />
        <Part id="khao_sat">
          <Quadrat p={[-1.55, -1.05, 0]} w={2.7} h={2.1} />
          <Grass p={[-2.25, -1.75, 0.35]} /><Grass p={[-1.25, -1.55, 0.4]} s={1.1} />
          <Flower p={[-1.85, -0.85, 0.45]} s={0.85} /><Flower p={[-0.85, -0.65, 0.45]} s={0.75} c="#f59e0b" />
          <Tube pts={[[0.85, -2.05, 0.55], [1.85, -1.15, 0.55], [2.75, -0.35, 0.55], [3.65, 0.55, 0.55]]} r={0.05} c="#0284c7" seg={48} />
          {[[0.85, -2.05], [1.85, -1.15], [2.75, -0.35], [3.65, 0.55]].map(([x, y], i) => <Ball key={i} p={[x, y, 0.65]} r={0.13} c="#f59e0b" />)}
          <Bee p={[1.35, 0.25, 0.55]} s={0.8} />
          <Bird p={[3.15, 1.55, 0.45]} s={0.75} />
          <Animal p={[2.35, -1.95, 0.5]} c="#cbd5e1" belly="#ffffff" s={0.62} ears />
        </Part>
        <Tag show={stage === 0} p={[-1.55, 0.75, 0.4]} tone="rose">Ô mẫu ngẫu nhiên</Tag>
        <Tag show={stage === 0} p={[2.35, -0.95, 0.4]} tone="sky">Tuyến khảo sát</Tag>
        <Tag show={stage === 0} p={[0, -2.9, 0.4]} tone="slate">Đếm từng loài · chụp ảnh · ghi thời gian, thời tiết</Tag>
      </group>

      <group scale={w(1)} position={[0, 0.1, 0]}>
        <Part id="phong_phu">
          {[
            { x: -3.0, h: 3.1, c: '#22c55e' },
            { x: -1.45, h: 1.35, c: '#f59e0b' },
            { x: 0.1, h: 0.8, c: '#db2777' },
            { x: 1.65, h: 0.55, c: '#0284c7' },
          ].map((b, i) => <Bar key={i} p={[b.x, -1.85, 0.2]} h={b.h} c={b.c} w={0.72} />)}
          <Grass p={[-3.0, -2.3, 0.45]} s={0.75} />
          <Flower p={[-1.45, -2.15, 0.45]} s={0.75} c="#f59e0b" />
          <Bee p={[2.95, 0.35, 0.55]} />
          <Bird p={[3.45, 1.55, 0.45]} s={0.72} c="#db2777" />
        </Part>
        <Tube pts={[[-4.0, -1.85, 0.4], [2.6, -1.85, 0.4]]} r={0.04} c="#475569" seg={24} />
        <Tag show={stage === 1} p={[-3.0, 1.75, 0.4]} tone="emerald">Cỏ 60% · loài ưu thế</Tag>
        <Tag show={stage === 1} p={[-0.65, 0.65, 0.4]} tone="amber">25% · 10% · 5% (ví dụ minh hoạ)</Tag>
        <Tag show={stage === 1} p={[0, -2.85, 0.4]} tone="slate">Độ phong phú = cá thể loài / tổng cá thể × 100%</Tag>
      </group>

      <group scale={w(2)} position={[0, 0.1, 0]}>
        <Ground />
        <Part id="tang_quan_he">
          <Tree p={[-2.85, -0.55, 0]} s={1.25} />
          <Bird p={[-2.15, 1.65, 0.45]} s={0.78} />
          <OrgBall p={[0.15, -1.45, 0.25]} r={0.62} c="#22c55e" s={[1.35, 0.9, 0.85]} amp={0.04} />
          <Flower p={[1.75, -1.55, 0.45]} s={1.1} />
          <Bee p={[2.35, -0.15, 0.6]} />
          <Grass p={[3.35, -2.0, 0.4]} />
          <Animal p={[0.95, -2.05, 0.55]} c="#84cc16" belly="#fef9c3" s={0.5} />
          <Ball p={[1.35, -1.72, 0.75]} r={0.09} c="#65a30d" />
        </Part>
        <Arrow a={[2.15, -0.55, 0.65]} b={[1.95, -0.95, 0.65]} c="#f59e0b" r={0.04} />
        <Tag show={stage === 2} p={[-2.85, 2.75, 0.4]} tone="emerald">Tầng cây cao</Tag>
        <Tag show={stage === 2} p={[0.15, -0.25, 0.4]} tone="sky">Tầng cây bụi</Tag>
        <Tag show={stage === 2} p={[2.55, -2.8, 0.4]} tone="amber">Thảm cỏ · ong thụ phấn · sâu ăn lá</Tag>
      </group>

      <group scale={w(3)} position={[0, 0.1, 0]}>
        <Ground />
        <Part id="bao_cao_qx">
          <OrgBall p={[-2.05, 0.15, 0]} r={1} c="#f8fafc" s={[1.95, 1.75, 0.28]} amp={0.008} />
          {[-0.95, -0.2, 0.55, 1.3].map((y, i) => (
            <Tube key={i} pts={[[-3.6, y, 0.35], [-0.55, y, 0.35]]} r={0.045} c={i === 0 ? '#16a34a' : '#94a3b8'} seg={20} />
          ))}
          <Tree p={[1.65, -0.85, 0]} s={1.0} />
          <Bird p={[2.45, 1.05, 0.45]} s={0.75} c="#db2777" />
          <Animal p={[3.35, -1.8, 0.5]} c="#cbd5e1" belly="#ffffff" s={0.68} ears flip />
          <Flower p={[0.65, -1.7, 0.45]} />
          <Grass p={[2.75, -2.1, 0.4]} s={0.9} />
        </Part>
        <Tag show={stage === 3} p={[-2.05, 2.5, 0.4]} tone="emerald">Bảng loài · biểu đồ · nhận xét đa dạng</Tag>
        <Tag show={stage === 3} p={[1.95, -2.85, 0.4]} tone="sky">Trả mẫu về tự nhiên, giữ cây xanh</Tag>
      </group>

      <Label id="khao_sat" p={[-3.9, 1.95, 0.4]} anchor={[-3.55, 0.4, 0.4]} onlySelected />
      <Label id="phong_phu" p={[3.9, -1.15, 0.4]} anchor={[2.95, 0.35, 0.4]} onlySelected />
      <Label id="tang_quan_he" p={[3.9, 1.85, 0.4]} anchor={[2.35, -0.15, 0.4]} onlySelected />
      <Label id="bao_cao_qx" p={[3.9, 2.35, 0.4]} anchor={[2.45, 1.05, 0.4]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m27_community_lab',
  titleVi: 'Thực hành đặc trưng quần xã',
  titleEn: 'Investigating Community Characteristics',
  source: 'SGK Sinh học 12 KNTT – Bài 27',
  parts,
  stages: [
    { titleVi: 'Khảo sát ô mẫu và tuyến', titleEn: 'Quadrat and transect survey', descVi: 'Đếm cá thể từng loài, chụp ảnh minh chứng.', descEn: 'Count species with evidence photos.' },
    { titleVi: 'Độ phong phú tương đối', titleEn: 'Relative abundance', descVi: 'Xác định loài ưu thế và độ đa dạng.', descEn: 'Find dominant species and diversity.' },
    { titleVi: 'Phân tầng và quan hệ loài', titleEn: 'Layers and interactions', descVi: 'Ghi các tầng và quan hệ quan sát được.', descEn: 'Record layers and interactions.' },
    { titleVi: 'Báo cáo, bảo vệ quần xã', titleEn: 'Report and protection', descVi: 'Số liệu thật, không phá sinh cảnh.', descEn: 'Honest reporting, protect habitat.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
