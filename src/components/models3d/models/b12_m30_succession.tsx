import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Tag, kf } from '../engine';
import { OrgBall, Sun } from './b11_shared';
import { Ground, Tree, Pine, Grass, Flower, Animal, Bird, Mushroom, Rock } from './b12_eco_shared';

/** Bài 30 Sinh 12 – Diễn thế: cùng một cảnh biến đổi liên tục đá trần → rừng đỉnh cực. */
const parts: ModelDef['parts'] = [
  { id: 'tien_phong', nameVi: 'Quần xã tiên phong (địa y, rêu)', nameEn: 'Pioneer community', ipa: '/ˌpaɪəˈnɪə kəˈmjuːnəti/', color: '#84cc16', stages: [0, 1], descVi: 'Địa y, rêu chiếm đá trần, phong hoá đá, tích luỹ chất hữu cơ tạo đất ban đầu.', descEn: 'Lichens and mosses colonise bare rock and start soil.' },
  { id: 'co_cay_bui', nameVi: 'Cỏ và cây bụi', nameEn: 'Grasses and shrubs', ipa: '/ɡrɑːsɪz ənd ʃrʌbz/', color: '#22c55e', stages: [1, 2], descVi: 'Đất dày, giàu mùn dần; cỏ, cây bụi thay thế, động vật nhỏ xuất hiện.', descEn: 'Soil deepens as grasses and shrubs replace pioneers.' },
  { id: 'rung_tre', nameVi: 'Rừng trẻ – cạnh tranh ánh sáng', nameEn: 'Young forest', ipa: '/jʌŋ ˈfɒrɪst/', color: '#15803d', stages: [2, 3], descVi: 'Cây gỗ che bóng làm cây ưa sáng giảm; cạnh tranh thúc đẩy thay thế loài.', descEn: 'Trees shade out light-loving plants.' },
  { id: 'dinh_cuc', nameVi: 'Quần xã đỉnh cực', nameEn: 'Climax community', ipa: '/ˈklaɪmæks kəˈmjuːnəti/', color: '#db2777', stages: [3], descVi: 'Đa dạng, cấu trúc phức tạp, sinh khối lớn, tương đối ổn định với khí hậu.', descEn: 'Diverse, complex and relatively stable.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const lichen = kf(t, [1, 0.75, 0.35, 0.18]);
  const grass = kf(t, [0.001, 1, 0.9, 0.72]);
  const shrub = kf(t, [0.001, 0.55, 1, 0.85]);
  const tree = kf(t, [0.001, 0.16, 0.62, 1.12]);
  const animal = kf(t, [0.001, 0.45, 0.8, 1]);
  const soil = kf(t, [0.35, 0.62, 0.88, 1.12]);
  return (
    <group>
      <Ground c="#bbf7d0" />
      <OrgBall p={[0, -2.18, 0.28]} r={1} c="#92400e" o={0.75} s={[4.15 * soil, 0.34 * soil, 0.95]} amp={0.015} />
      <Sun p={[-3.9, 2.6, 0]} target={[-1.8, -1.2, 0]} />

      <Part id="tien_phong">
        <Rock p={[-3.15, -1.85, 0.25]} s={1.25} />
        <Rock p={[2.95, -2.0, 0.2]} s={0.95} c="#d6d3d1" />
        <group scale={lichen}>
          {[[-3.65, -1.25], [-2.75, -1.05], [-3.2, -1.55], [2.65, -1.5], [3.35, -1.35]].map(([x, y], i) => (
            <OrgBall key={i} p={[x, y, 0.72]} r={0.24} c={i % 2 ? '#84cc16' : '#f59e0b'} s={[1.3, 0.45, 0.55]} amp={0.04} />
          ))}
        </group>
      </Part>

      <Part id="co_cay_bui">
        <group scale={Math.max(0.001, grass)}>
          <Grass p={[-1.85, -1.85, 0.4]} s={1.15} /><Grass p={[-0.55, -2.0, 0.45]} />
          <Grass p={[1.15, -1.9, 0.4]} s={1.05} /><Grass p={[3.75, -2.05, 0.4]} s={0.9} />
          <Flower p={[0.35, -1.8, 0.5]} s={0.9} />
        </group>
        <group scale={Math.max(0.001, shrub)}>
          <OrgBall p={[-1.35, -1.35, 0.2]} r={0.62} c="#22c55e" s={[1.35, 0.9, 0.85]} amp={0.04} />
          <OrgBall p={[1.85, -1.45, 0.2]} r={0.55} c="#16a34a" s={[1.25, 0.85, 0.8]} amp={0.04} />
        </group>
      </Part>

      <Part id="rung_tre">
        <group scale={Math.max(0.001, tree)}>
          <Tree p={[-2.55, -0.45, -0.05]} s={1.05} />
          <Pine p={[0.15, -0.75, -0.1]} s={1.05} />
          <Tree p={[2.65, -0.55, 0]} s={0.98} leaf="#15803d" />
        </group>
      </Part>

      <Part id="dinh_cuc">
        <group scale={Math.max(0.001, animal)}>
          <Bird p={[-1.55, 1.55, 0.5]} s={0.82} />
          <Bird p={[1.65, 1.95, 0.45]} s={0.72} c="#db2777" flip />
          <Animal p={[-0.55, -1.85, 0.55]} c="#cbd5e1" belly="#ffffff" s={0.82} ears />
          <Animal p={[1.35, -1.7, 0.55]} c="#ea580c" belly="#ffedd5" s={0.88} tail="#c2410c" flip />
          <Mushroom p={[-3.75, -2.1, 0.6]} s={0.8} />
        </group>
      </Part>

      <Tag show={stage === 0} p={[0, 2.95, 0.4]} tone="amber">Đá trần → địa y, rêu tiên phong</Tag>
      <Tag show={stage === 1} p={[0, 2.95, 0.4]} tone="emerald">Đất hình thành → cỏ, cây bụi</Tag>
      <Tag show={stage === 2} p={[0, 3.05, 0.4]} tone="sky">Cây gỗ lớn dần, che bóng cây ưa sáng</Tag>
      <Tag show={stage === 3} p={[0, 3.15, 0.4]} tone="rose">Rừng đỉnh cực: đa dạng, ổn định</Tag>
      {/* Chuỗi cảnh này là diễn thế nguyên sinh (đá trần → đỉnh cực) nên không gắn
          dòng diễn thế thứ sinh vào các giai đoạn nguyên sinh. */}

      <Label id="tien_phong" p={[-3.9, -0.35, 0.4]} anchor={[-3.2, -1.2, 0.5]} onlySelected />
      <Label id="co_cay_bui" p={[3.9, -0.55, 0.4]} anchor={[1.85, -1.2, 0.4]} onlySelected />
      <Label id="rung_tre" p={[-3.9, 1.75, 0.4]} anchor={[-2.55, 0.7, 0.4]} onlySelected />
      <Label id="dinh_cuc" p={[3.9, 2.35, 0.4]} anchor={[1.65, 1.95, 0.4]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m30_succession',
  titleVi: 'Diễn thế sinh thái',
  titleEn: 'Ecological Succession',
  source: 'SGK Sinh học 12 KNTT – Bài 30',
  parts,
  stages: [
    { titleVi: 'Đá trần – tiên phong', titleEn: 'Bare rock pioneers', descVi: 'Địa y, rêu chiếm đá trần, bắt đầu tạo đất.', descEn: 'Lichens and mosses start soil formation.' },
    { titleVi: 'Cỏ và cây bụi', titleEn: 'Grasses and shrubs', descVi: 'Đất dày, giàu mùn; cỏ, cây bụi, động vật nhỏ xuất hiện.', descEn: 'Soil deepens and diversity rises.' },
    { titleVi: 'Rừng trẻ', titleEn: 'Young forest', descVi: 'Cây gỗ che bóng, cạnh tranh thúc đẩy thay thế loài.', descEn: 'Trees replace light-loving plants.' },
    { titleVi: 'Quần xã đỉnh cực', titleEn: 'Climax community', descVi: 'Đa dạng, phức tạp, tương đối ổn định với khí hậu.', descEn: 'A diverse, stable climax community.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4,
};
export default def;
