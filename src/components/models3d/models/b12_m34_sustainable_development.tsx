import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Rod, Flow, Tag, kf } from '../engine';
import { OrgBall, Sun } from './b11_shared';
import { Ground, Tree, Grass, Flower, Animal, Bird, Bee, Cloud, stageScale } from './b12_eco_shared';

/** Bài 34 Sinh 12 – Phát triển bền vững. */
const parts: ModelDef['parts'] = [
  { id: 'ba_tru_cot', nameVi: 'Ba trụ cột bền vững', nameEn: 'Three pillars', ipa: '/θriː ˈpɪləz/', color: '#0284c7', stages: [0], descVi: 'Kinh tế, xã hội, môi trường cân bằng cho hôm nay và thế hệ tương lai.', descEn: 'Economy, society and environment in balance.' },
  { id: 'nang_luong_sach', nameVi: 'Tài nguyên – năng lượng sạch', nameEn: 'Clean energy', ipa: '/ˈriːnjuːəbl ˈenədʒi/', color: '#f59e0b', stages: [1], descVi: 'Mặt trời, gió thay nhiên liệu hoá thạch; tiết kiệm năng lượng.', descEn: 'Solar and wind replace fossil fuels.' },
  { id: 'tuan_hoan', nameVi: 'Kinh tế tuần hoàn', nameEn: 'Circular economy', ipa: '/ˈsɜːkjələ ɪˈkɒnəmi/', color: '#16a34a', stages: [2], descVi: 'Sửa chữa, tái sử dụng, tái chế, compost giữ vật liệu trong vòng lặp.', descEn: 'Repair, reuse, recycle, compost.' },
  { id: 'do_thi_xanh', nameVi: 'Nông nghiệp – đô thị xanh', nameEn: 'Green farming and cities', ipa: '/səˈsteɪnəbl/', color: '#db2777', stages: [3], descVi: 'Luân canh, cây xanh, giao thông công cộng, tiêu dùng có trách nhiệm.', descEn: 'Green farms, cities and responsible consumption.' },
];

const Turbine: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <Tube pts={[[0, -1.9, 0], [0.05, -0.2, 0], [0, 1.15, 0]]} r={0.11} c="#e2e8f0" seg={24} />
    {[0, 1, 2].map(i => {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      return <OrgBall key={i} p={[Math.cos(a) * 0.62, 1.3 + Math.sin(a) * 0.62, 0.18]} r={0.55} c="#f8fafc" s={[1.35, 0.34, 0.28]} rot={[0, 0, a]} amp={0.008} />;
    })}
    <Ball p={[0, 1.3, 0.28]} r={0.17} c="#0284c7" />
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => stageScale(kf, t, i);
  return (
    <group>
      <group scale={w(0)} position={[0, 0.1, 0]}>
        <Ground />
        <Part id="ba_tru_cot">
          {([[-2.35, '#0284c7'], [0, '#db2777'], [2.35, '#16a34a']] as const).map(([x, c], i) => (
            <group key={i}>
              <OrgBall p={[x, -0.75, 0.25]} r={1} c={c} s={[0.72, 1.55, 0.72]} amp={0.012} />
              <Ball p={[x, 0.95, 0.45]} r={0.34} c="#fde68a" />
            </group>
          ))}
          <OrgBall p={[0, 2.05, 0.35]} r={1} c="#38bdf8" s={[2.9, 0.55, 0.9]} amp={0.012} />
          <Tree p={[-3.65, -1.15, 0.3]} s={0.72} /><Tree p={[3.65, -1.15, 0.3]} s={0.72} />
          <Animal p={[-1.15, -1.95, 0.6]} c="#cbd5e1" belly="#ffffff" s={0.68} ears />
          <Bird p={[1.25, -0.15, 0.6]} s={0.68} c="#f59e0b" />
        </Part>
        <Tag show={stage === 0} p={[-2.35, -2.45, 0.4]} tone="sky">Kinh tế</Tag>
        <Tag show={stage === 0} p={[0, -2.45, 0.4]} tone="rose">Xã hội</Tag>
        <Tag show={stage === 0} p={[2.35, -2.45, 0.4]} tone="emerald">Môi trường</Tag>
        <Tag show={stage === 0} p={[0, 3.05, 0.4]} tone="amber">Hôm nay đủ sống · mai sau vẫn còn tài nguyên</Tag>
      </group>

      <group scale={w(1)} position={[0, 0.1, 0]}>
        <Ground /><Sun p={[-3.85, 2.5, 0]} target={[-2.3, -0.6, 0]} />
        <Part id="nang_luong_sach">
          <OrgBall p={[-2.35, -1.25, 0.35]} r={1} c="#0369a1" s={[1.55, 0.85, 0.5]} rot={[-0.28, 0, 0.1]} amp={0.008} />
          {[-3.15, -2.35, -1.55].map((x, i) => <Rod key={i} a={[x, -0.62, 0.82]} b={[x + 0.28, -1.85, 0.82]} r={0.035} c="#7dd3fc" />)}
          <Turbine p={[0.85, -0.35, 0.2]} s={1.0} />
          <Turbine p={[2.85, -0.75, 0.1]} s={0.78} />
          <Grass p={[-0.65, -2.0, 0.55]} /><Flower p={[1.95, -1.95, 0.6]} s={0.9} />
          <Bird p={[-1.15, 1.55, 0.5]} s={0.72} />
        </Part>
        <Flow path={[[-3.7, 2.15, 0.65], [-3.0, 0.7, 0.7], [-2.45, -0.55, 0.75]]} n={3} c="#f59e0b" r={0.06} speed={0.45} />
        <Tag show={stage === 1} p={[-2.35, 0.55, 0.4]} tone="sky">Điện mặt trời</Tag>
        <Tag show={stage === 1} p={[1.85, 2.35, 0.4]} tone="emerald">Điện gió</Tag>
        <Tag show={stage === 1} p={[0, -2.95, 0.4]} tone="rose">Giảm than, dầu, khí · tiết kiệm điện là năng lượng rẻ nhất</Tag>
      </group>

      <group scale={w(2)} position={[0, 0.1, 0]}>
        <Ground />
        <Part id="tuan_hoan">
          <Tube pts={Array.from({ length: 41 }, (_, i) => {
            const a = (i / 40) * Math.PI * 2;
            return [Math.cos(a) * 2.55, Math.sin(a) * 1.55 - 0.15, 0.35] as [number, number, number];
          })} r={0.075} c="#16a34a" closed seg={96} />
          <OrgBall p={[-2.55, 0.55, 0.55]} r={0.62} c="#38bdf8" s={[0.75, 1.15, 0.75]} amp={0.01} />
          <Ball p={[-2.55, 1.35, 0.65]} r={0.18} c="#0284c7" />
          <OrgBall p={[0, 1.45, 0.55]} r={0.68} c="#f59e0b" s={[1.2, 0.8, 0.8]} amp={0.015} />
          <OrgBall p={[2.55, 0.45, 0.55]} r={0.62} c="#db2777" s={[1.05, 0.9, 0.8]} amp={0.015} />
          <OrgBall p={[1.55, -1.75, 0.55]} r={0.72} c="#92400e" s={[1.35, 0.62, 0.9]} amp={0.03} />
          <Flower p={[1.55, -1.25, 0.75]} s={0.95} />
          <Tree p={[-1.75, -1.35, 0.35]} s={0.78} />
          <Bee p={[-0.55, -0.35, 0.7]} s={0.85} />
        </Part>
        <Flow path={[[-2.2, 1.15, 0.8], [-0.8, 1.75, 0.8], [0.9, 1.65, 0.8], [2.25, 1.0, 0.8]]} n={4} c="#22c55e" r={0.06} speed={0.45} />
        <Tag show={stage === 2} p={[-2.55, 2.05, 0.4]} tone="sky">Dùng lại</Tag>
        <Tag show={stage === 2} p={[0, 2.65, 0.4]} tone="amber">Sửa chữa</Tag>
        <Tag show={stage === 2} p={[2.55, 1.65, 0.4]} tone="rose">Tái chế</Tag>
        <Tag show={stage === 2} p={[0, -2.95, 0.4]} tone="emerald">Rác hữu cơ → compost → cây · giảm nhựa một lần</Tag>
      </group>

      <group scale={w(3)} position={[0, 0.1, 0]}>
        <Ground /><Cloud p={[-2.7, 2.35, 0]} s={0.85} />
        <Part id="do_thi_xanh">
          <OrgBall p={[-2.95, -1.15, 0.2]} r={1} c="#fde68a" s={[0.85, 1.35, 0.8]} amp={0.01} />
          <OrgBall p={[-1.55, -0.85, 0.15]} r={1} c="#bae6fd" s={[0.8, 1.7, 0.8]} amp={0.01} />
          {[-1.45, -0.65, 0.15].map((y, i) => <Ball key={i} p={[-1.55, y, 0.95]} r={0.14} c="#0284c7" />)}
          <Tree p={[-0.15, -1.0, 0.35]} s={0.9} /><Tree p={[3.55, -1.05, 0.3]} s={0.85} />
          <OrgBall p={[1.55, -1.95, 0.45]} r={1} c="#facc15" s={[1.5, 0.42, 0.85]} amp={0.015} />
          <OrgBall p={[1.35, -1.35, 0.55]} r={0.72} c="#fef3c7" s={[1.55, 0.72, 0.8]} amp={0.01} />
          {[0.65, 1.25, 1.85].map((x, i) => <Ball key={i} p={[x, -1.3, 1.05]} r={0.16} c="#38bdf8" />)}
          {[0.55, 2.15].map((x, i) => <Ball key={i} p={[x, -2.3, 0.95]} r={0.24} c="#1e293b" />)}
          <Grass p={[2.85, -2.0, 0.6]} /><Flower p={[0.35, -1.95, 0.65]} s={0.9} c="#db2777" />
          <Bee p={[0.75, 0.35, 0.65]} s={0.8} />
        </Part>
        <Tag show={stage === 3} p={[-2.2, 1.35, 0.4]} tone="sky">Nhà tiết kiệm năng lượng</Tag>
        <Tag show={stage === 3} p={[1.45, -0.25, 0.4]} tone="amber">Giao thông công cộng</Tag>
        <Tag show={stage === 3} p={[0, -2.95, 0.4]} tone="emerald">Luân canh · cây xanh đô thị · ăn uống không lãng phí</Tag>
      </group>

      <Label id="ba_tru_cot" p={[3.9, -2.55, 0.4]} anchor={[2.9, -1.6, 0.4]} onlySelected />
      <Label id="nang_luong_sach" p={[3.9, -2.55, 0.4]} anchor={[2.85, -1.6, 0.4]} onlySelected />
      <Label id="tuan_hoan" p={[3.9, -2.55, 0.4]} anchor={[2.9, -0.9, 0.4]} onlySelected />
      <Label id="do_thi_xanh" p={[3.9, 0.65, 0.4]} anchor={[3.55, -0.6, 0.4]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m34_sustainable_development',
  titleVi: 'Phát triển bền vững',
  titleEn: 'Sustainable Development',
  source: 'SGK Sinh học 12 KNTT – Bài 34',
  parts,
  stages: [
    { titleVi: 'Ba trụ cột', titleEn: 'Three pillars', descVi: 'Kinh tế, xã hội, môi trường cân bằng.', descEn: 'Economy, society, environment.' },
    { titleVi: 'Năng lượng sạch', titleEn: 'Clean energy', descVi: 'Mặt trời, gió; tiết kiệm năng lượng.', descEn: 'Solar, wind and efficiency.' },
    { titleVi: 'Kinh tế tuần hoàn', titleEn: 'Circular economy', descVi: 'Sửa, dùng lại, tái chế, compost.', descEn: 'Repair, reuse, recycle.' },
    { titleVi: 'Nông nghiệp, đô thị xanh', titleEn: 'Green farming and cities', descVi: 'Luân canh, cây xanh, giao thông công cộng.', descEn: 'Sustainable farms and cities.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
