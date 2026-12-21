import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Tag, Arrow, kf } from '../engine';
import { OrgBall } from './b11_shared';
import { Ground, Tree, Pine, Grass, Flower, Animal, Bird, Bee, Mushroom, stageScale } from './b12_eco_shared';

/** Bài 26 Sinh 12 – Quần xã sinh vật. */
const parts: ModelDef['parts'] = [
  { id: 'quan_xa', nameVi: 'Quần xã – thành phần loài', nameEn: 'Community and species composition', ipa: '/kəˈmjuːnəti/', color: '#16a34a', stages: [0], descVi: 'Nhiều quần thể khác loài cùng nơi, cùng thời điểm, gắn bó thành thể thống nhất.', descEn: 'Many species living and interacting together.' },
  { id: 'loai_uu_the', nameVi: 'Loài ưu thế – đặc trưng – chủ chốt', nameEn: 'Dominant, characteristic, keystone species', ipa: '/ˈkiːstəʊn ˈspiːʃiːz/', color: '#f59e0b', stages: [1], descVi: 'Ưu thế quyết định cấu trúc; đặc trưng tiêu biểu; chủ chốt ít nhưng ảnh hưởng lớn.', descEn: 'Dominant, characteristic and keystone roles.' },
  { id: 'phan_tang', nameVi: 'Phân tầng – độ đa dạng', nameEn: 'Stratification and diversity', ipa: '/ˌstrætɪfɪˈkeɪʃn/', color: '#0284c7', stages: [2], descVi: 'Tầng vượt tán, tán chính, dưới tán, cây bụi, thảm tươi tận dụng nguồn sống.', descEn: 'Layers use light and space efficiently.' },
  { id: 'quan_he', nameVi: 'Quan hệ giữa loài – khống chế sinh học', nameEn: 'Species interactions and biological control', ipa: '/ˌbaɪəˈlɒdʒɪkl kənˈtrəʊl/', color: '#db2777', stages: [3], descVi: 'Cộng sinh, hội sinh, cạnh tranh, kí sinh, ăn thịt; thiên địch kìm hãm sâu hại.', descEn: 'Mutualism to predation; natural enemies control pests.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => stageScale(kf, t, i);
  return (
    <group>
      <group scale={w(0)} position={[0, 0.1, 0]}>
        <Ground />
        <Part id="quan_xa">
          <Tree p={[-2.9, -0.7, 0]} s={1.1} />
          <Pine p={[-0.85, -0.95, -0.1]} s={1.05} />
          <Bird p={[-2.2, 1.45, 0.45]} s={0.82} />
          <Animal p={[0.85, -1.65, 0.5]} c="#ea580c" belly="#ffedd5" s={0.95} tail="#c2410c" />
          <Animal p={[2.55, -1.8, 0.5]} c="#cbd5e1" belly="#ffffff" s={0.82} ears />
          <Bee p={[1.85, 0.35, 0.55]} s={0.85} />
          <Flower p={[1.55, -1.55, 0.45]} />
          <Mushroom p={[-1.85, -2.05, 0.55]} s={0.85} />
          <Grass p={[3.55, -2.0, 0.4]} />
        </Part>
        <Tag show={stage === 0} p={[0.35, 2.65, 0.4]} tone="emerald">Nhiều loài · cùng nơi · gắn bó thống nhất</Tag>
        <Tag show={stage === 0} p={[0.35, -2.9, 0.4]} tone="slate">Đa dạng cao → quần xã ổn định</Tag>
      </group>

      <group scale={w(1)} position={[0, 0.1, 0]}>
        <Ground />
        <Part id="loai_uu_the">
          <Tree p={[-2.75, -0.55, 0]} s={1.3} />
          <Tree p={[-1.15, -0.95, -0.15]} s={0.95} leaf="#15803d" />
          <Pine p={[0.85, -0.95, 0]} s={1.1} c="#0f766e" />
          <Animal p={[2.75, -1.55, 0.5]} c="#f59e0b" belly="#fef3c7" s={0.95} tail="#d97706" flip />
          <Bird p={[2.15, 1.15, 0.45]} s={0.75} c="#db2777" />
          <Grass p={[3.7, -2.05, 0.4]} s={0.9} />
        </Part>
        <Tag show={stage === 1} p={[-2.15, 2.75, 0.4]} tone="emerald">Loài ưu thế: sinh khối lớn</Tag>
        <Tag show={stage === 1} p={[0.85, 1.85, 0.4]} tone="sky">Loài đặc trưng tiêu biểu</Tag>
        <Tag show={stage === 1} p={[2.75, -2.85, 0.4]} tone="amber">Loài chủ chốt: ít nhưng ảnh hưởng lớn</Tag>
      </group>

      <group scale={w(2)} position={[0, 0.1, 0]}>
        <Ground />
        <Part id="phan_tang">
          <Tree p={[-3.15, -0.35, -0.15]} s={1.35} />
          <Tree p={[-0.75, -0.85, 0]} s={1.05} leaf="#15803d" />
          <Pine p={[1.35, -1.15, 0]} s={0.9} />
          <OrgBall p={[2.75, -1.55, 0.25]} r={0.62} c="#22c55e" s={[1.3, 0.85, 0.85]} amp={0.04} />
          <Grass p={[3.75, -2.05, 0.45]} /><Grass p={[-1.95, -2.1, 0.45]} s={0.9} />
          <Flower p={[0.35, -1.95, 0.5]} s={0.85} />
          <Bird p={[-2.35, 2.05, 0.45]} s={0.72} />
          <Animal p={[2.15, -2.0, 0.55]} c="#cbd5e1" belly="#ffffff" s={0.62} ears />
        </Part>
        {[-3.15, -0.75, 1.35, 2.75].map((x, i) => (
          <Tube key={i} pts={[[x - 0.85, [2.15, 1.25, 0.35, -0.75][i], 0.35], [x + 0.85, [2.15, 1.25, 0.35, -0.75][i], 0.35]]} r={0.03} c="#94a3b8" seg={16} />
        ))}
        <Tag show={stage === 2} p={[0.6, 2.95, 0.4]} tone="sky">Vượt tán → tán chính → dưới tán → bụi → thảm tươi</Tag>
        <Tag show={stage === 2} p={[0.6, -2.9, 0.4]} tone="emerald">Phân tầng tận dụng ánh sáng, giảm cạnh tranh</Tag>
      </group>

      <group scale={w(3)} position={[0, 0.1, 0]}>
        <Ground />
        <Part id="quan_he">
          <Flower p={[-3.15, -1.45, 0.45]} s={1.15} />
          <Bee p={[-2.55, 0.15, 0.6]} />
          <Tree p={[-0.85, -0.8, -0.05]} s={1.0} />
          <OrgBall p={[-0.35, 0.35, 0.55]} r={0.3} c="#db2777" s={[1.1, 0.65, 0.6]} amp={0.03} />
          <Animal p={[1.25, -1.75, 0.5]} c="#a8a29e" belly="#fef3c7" s={0.72} tail="#fda4af" />
          <Animal p={[2.95, -1.5, 0.5]} c="#ea580c" belly="#ffedd5" s={0.95} tail="#c2410c" flip />
          <Bird p={[2.35, 1.15, 0.45]} s={0.78} c="#7c3aed" />
          <Grass p={[0.35, -2.05, 0.4]} />
        </Part>
        <Arrow a={[-2.85, -0.45, 0.65]} b={[-2.65, -0.15, 0.65]} c="#f59e0b" r={0.04} />
        <Arrow a={[2.25, -1.35, 0.65]} b={[1.75, -1.6, 0.65]} c="#dc2626" r={0.04} />
        <Tag show={stage === 3} p={[-2.85, 1.35, 0.4]} tone="amber">Ong – hoa: hỗ trợ</Tag>
        <Tag show={stage === 3} p={[-0.85, 2.45, 0.4]} tone="rose">Phong lan bám cây: hội sinh</Tag>
        <Tag show={stage === 3} p={[2.15, -2.85, 0.4]} tone="sky">Thiên địch kìm hãm con mồi, sâu hại</Tag>
      </group>

      <Label id="quan_xa" p={[3.9, 2.15, 0.4]} anchor={[2.55, -1.1, 0.4]} onlySelected />
      <Label id="loai_uu_the" p={[3.9, 2.35, 0.4]} anchor={[2.15, 1.15, 0.4]} onlySelected />
      <Label id="phan_tang" p={[3.9, 1.55, 0.4]} anchor={[3.15, 0.2, 0.4]} onlySelected />
      <Label id="quan_he" p={[-3.9, -2.6, 0.4]} anchor={[-3.15, -1.0, 0.4]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m26_community',
  titleVi: 'Quần xã sinh vật',
  titleEn: 'Biological Communities',
  source: 'SGK Sinh học 12 KNTT – Bài 26',
  parts,
  stages: [
    { titleVi: 'Quần xã và thành phần loài', titleEn: 'Community composition', descVi: 'Nhiều loài gắn bó; đa dạng cao giúp ổn định.', descEn: 'Diverse species living together.' },
    { titleVi: 'Loài ưu thế – đặc trưng – chủ chốt', titleEn: 'Species roles', descVi: 'Ba vai trò loài quan trọng trong quần xã.', descEn: 'Dominant, characteristic and keystone species.' },
    { titleVi: 'Phân tầng và độ đa dạng', titleEn: 'Stratification', descVi: 'Các tầng cây tận dụng ánh sáng, nguồn sống.', descEn: 'Layers reduce competition for light.' },
    { titleVi: 'Quan hệ giữa loài', titleEn: 'Species interactions', descVi: 'Hỗ trợ và đối kháng; khống chế sinh học giữ cân bằng.', descEn: 'Interactions and biological control.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
