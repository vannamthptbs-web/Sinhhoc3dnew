import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Rod, kf } from '../engine';
import { OrgBall, Sun } from './b11_shared';
import { Ground, Tree, Grass, Flower, Animal, Bird, Fish, Mushroom, stageScale } from './b12_eco_shared';

/** Bài 28 Sinh 12 – Hệ sinh thái. */
const parts: ModelDef['parts'] = [
  { id: 'he_sinh_thai', nameVi: 'Hệ sinh thái = quần xã + môi trường', nameEn: 'Ecosystem', ipa: '/ˈiːkəʊsɪstəm/', color: '#0891b2', stages: [0], descVi: 'Quần xã tương tác với đất, nước, ánh sáng, trao đổi vật chất và năng lượng.', descEn: 'A community interacting with its physical environment.' },
  { id: 'thanh_phan', nameVi: 'Sản xuất – tiêu thụ – phân giải', nameEn: 'Producers, consumers, decomposers', ipa: '/prəˈdjuːsəz/', color: '#16a34a', stages: [1], descVi: 'Cây quang hợp, động vật ăn nhau, nấm vi khuẩn phân giải trả chất vô cơ.', descEn: 'Producers, consumers and decomposers linked by feeding.' },
  { id: 'kieu_hst', nameVi: 'Tự nhiên – nhân tạo', nameEn: 'Natural and artificial ecosystems', ipa: '/ˌɑːtɪˈfɪʃl ˈiːkəʊsɪstəmz/', color: '#f59e0b', stages: [2], descVi: 'Tự nhiên đa dạng, tự điều chỉnh tốt; ruộng, ao nuôi ít loài, phụ thuộc con người.', descEn: 'Natural systems are diverse; artificial ones depend on humans.' },
  { id: 'can_bang', nameVi: 'Cân bằng – tự điều chỉnh', nameEn: 'Balance and self-regulation', ipa: '/ˌself ˌreɡjuˈleɪʃn/', color: '#db2777', stages: [3], descVi: 'Quan hệ giữa loài kéo hệ về cân bằng, nhưng khả năng tự điều chỉnh có giới hạn.', descEn: 'Interactions restore balance within limits.' },
];

/** Cụm vi khuẩn hình que (GĐ2): cùng nấm làm sinh vật phân giải, đặt sát nấm. */
const Bacteria: React.FC = () => (
  <group>
    {([
      [3.62, -1.22, 0.65, 0.5, '#7c3aed'],
      [3.08, -1.02, 0.6, -0.35, '#0ea5e9'],
      [3.88, -1.68, 0.62, -0.7, '#db2777'],
      [3.3, -1.48, 0.68, 0.95, '#7c3aed'],
    ] as [number, number, number, number, string][]).map(([x, y, z, rz, c], i) => (
      <group key={i} position={[x, y, z]} rotation={[0, 0, rz]}>
        <OrgBall r={0.17} c={c} s={[1.9, 0.72, 0.72]} amp={0.015} />
        <Ball p={[-0.1, 0.02, 0.11]} r={0.045} c="#ffffff" />
        <Ball p={[0.12, -0.02, 0.11]} r={0.045} c="#fde68a" />
        <Tube pts={[[-0.3, 0, 0], [-0.48, 0.12, 0.02], [-0.62, -0.04, 0.02]]} r={0.022} c={c} seg={16} />
      </group>
    ))}
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => stageScale(kf, t, i);
  return (
    <group>
      <group scale={w(0)} position={[0, 0.1, 0]}>
        <Ground />
        <OrgBall p={[2.55, -2.0, 0.25]} r={1} c="#38bdf8" o={0.8} s={[1.85, 0.45, 1.0]} amp={0.015} />
        <Sun p={[-3.85, 2.5, 0]} target={[-2.4, -1.0, 0]} />
        <Part id="he_sinh_thai">
          <Tree p={[-2.55, -0.7, 0]} s={1.1} />
          <Bird p={[-1.55, 1.35, 0.45]} s={0.8} />
          <Animal p={[-0.35, -1.7, 0.5]} c="#cbd5e1" belly="#ffffff" s={0.85} ears />
          <Fish p={[2.35, -1.85, 0.55]} s={0.85} />
          <Fish p={[3.45, -1.55, 0.5]} s={0.62} c="#db2777" flip />
          <Grass p={[0.95, -2.0, 0.4]} />
          <Mushroom p={[-3.65, -2.05, 0.55]} s={0.8} />
        </Part>
        <Flow path={[[-3.3, 1.9, 0.5], [-2.55, 0.9, 0.5], [-0.6, -1.0, 0.55], [1.6, -1.65, 0.55]]} n={5} c="#fbbf24" r={0.06} speed={0.35} />
        <Tag show={stage === 0} p={[0.35, 2.85, 0.4]} tone="sky">Quần xã + đất · nước · ánh sáng</Tag>
        <Tag show={stage === 0} p={[0.35, -2.9, 0.4]} tone="emerald">Trao đổi vật chất · chuyển hoá năng lượng</Tag>
      </group>

      <group scale={w(1)} position={[0, 0.1, 0]}>
        <Ground />
        <Part id="thanh_phan">
          <Tree p={[-3.15, -0.75, 0]} s={1.05} />
          <Grass p={[-1.75, -1.9, 0.4]} s={1.1} />
          <Animal p={[-0.35, -1.65, 0.5]} c="#cbd5e1" belly="#ffffff" s={0.9} ears />
          <Animal p={[1.55, -1.5, 0.5]} c="#ea580c" belly="#ffedd5" s={0.95} tail="#c2410c" flip />
          <Mushroom p={[3.25, -1.95, 0.55]} />
          <Mushroom p={[2.55, -2.15, 0.6]} s={0.7} c="#f59e0b" />
          <Bacteria />
          <Bird p={[0.65, 1.15, 0.45]} s={0.78} c="#db2777" />
        </Part>
        <Arrow a={[-2.15, -1.35, 0.65]} b={[-1.05, -1.5, 0.65]} c="#16a34a" r={0.04} />
        <Arrow a={[0.45, -1.45, 0.65]} b={[0.95, -1.4, 0.65]} c="#ea580c" r={0.04} />
        <Flow path={[[3.1, -1.45, 0.7], [1.6, -0.55, 0.65], [-1.2, -0.75, 0.6], [-2.95, -0.15, 0.55]]} n={4} c="#a16207" r={0.055} speed={0.35} />
        {/* nhãn gắn đúng đối tượng: Sản xuất chỉ cây xanh, Phân giải chỉ nấm + vi khuẩn */}
        <Rod a={[-3.15, 1.68, 0.5]} b={[-3.15, 1.42, 0.5]} r={0.025} c="#16a34a" />
        <Rod a={[3.3, -0.38, 0.5]} b={[3.3, -0.82, 0.5]} r={0.025} c="#e11d48" />
        <Tag show={stage === 1} p={[-3.0, 1.85, 0.4]} tone="emerald">Sản xuất: cây xanh</Tag>
        <Tag show={stage === 1} p={[0.6, -2.8, 0.4]} tone="amber">Tiêu thụ</Tag>
        <Tag show={stage === 1} p={[3.15, -0.15, 0.4]} tone="rose">Phân giải: nấm, vi khuẩn</Tag>
      </group>

      <group scale={w(2)} position={[0, 0.1, 0]}>
        <Ground />
        <Part id="kieu_hst">
          <Tree p={[-3.35, -0.65, 0]} s={1.1} />
          <Tree p={[-2.05, -0.95, -0.1]} s={0.9} leaf="#15803d" />
          <Bird p={[-2.65, 1.45, 0.45]} s={0.75} />
          <Animal p={[-1.05, -1.8, 0.5]} c="#cbd5e1" belly="#ffffff" s={0.7} ears />
          {/* ruộng lúa nhân tạo: hàng cỏ đều */}
          {[0.85, 1.65, 2.45, 3.25].map((x, i) => <Grass key={i} p={[x, -1.65, 0.4]} s={1.05} c="#65a30d" />)}
          {[1.25, 2.05, 2.85].map((x, i) => <Grass key={i} p={[x, -2.25, 0.5]} s={0.85} c="#84cc16" />)}
          <OrgBall p={[2.05, -2.15, -0.15]} r={1} c="#7dd3fc" o={0.55} s={[1.95, 0.32, 0.85]} amp={0.01} />
        </Part>
        <Tube pts={[[0.15, 2.35, 0.35], [0.15, -2.35, 0.35]]} r={0.035} c="#94a3b8" seg={20} />
        <Tag show={stage === 2} p={[-2.15, 2.75, 0.4]} tone="emerald">Tự nhiên: đa dạng, tự điều chỉnh</Tag>
        <Tag show={stage === 2} p={[2.05, 1.15, 0.4]} tone="amber">Nhân tạo: ruộng lúa, ít loài</Tag>
        <Tag show={stage === 2} p={[2.05, -2.9, 0.4]} tone="rose">Phụ thuộc chăm sóc của con người</Tag>
      </group>

      <group scale={w(3)} position={[0, 0.1, 0]}>
        <Ground />
        <Part id="can_bang">
          <Grass p={[-3.35, -1.85, 0.4]} s={1.15} /><Grass p={[-2.35, -2.05, 0.45]} />
          <Animal p={[-1.35, -1.7, 0.5]} c="#a8a29e" belly="#fef3c7" s={0.75} tail="#fda4af" />
          <Animal p={[-0.15, -1.95, 0.55]} c="#cbd5e1" belly="#ffffff" s={0.68} ears />
          <Animal p={[1.55, -1.55, 0.5]} c="#ea580c" belly="#ffedd5" s={0.95} tail="#c2410c" flip />
          <Bird p={[2.85, 0.95, 0.45]} s={0.85} c="#7c3aed" />
          <Tree p={[3.55, -0.85, -0.1]} s={0.9} />
        </Part>
        <Tube pts={Array.from({ length: 33 }, (_, i) => {
          const a = (i / 32) * Math.PI * 2;
          return [Math.cos(a) * 2.55, 0.55 + Math.sin(a) * 1.55, 0.3] as [number, number, number];
        })} r={0.045} c="#0284c7" closed seg={96} />
        <Flow path={[[-2.55, 0.55, 0.55], [-1.2, 1.95, 0.55], [1.2, 2.05, 0.55], [2.55, 0.55, 0.55], [1.2, -0.85, 0.55], [-1.2, -0.95, 0.55], [-2.55, 0.55, 0.55]]} n={6} c="#38bdf8" r={0.06} speed={0.3} />
        <Tag show={stage === 3} p={[0, 2.85, 0.4]} tone="sky">Vòng cân bằng: cỏ → chuột/thỏ → cáo/cú</Tag>
        <Tag show={stage === 3} p={[0, -2.9, 0.4]} tone="rose">Tự điều chỉnh có giới hạn: phá rừng, ô nhiễm vượt ngưỡng → suy thoái</Tag>
      </group>

      <Label id="he_sinh_thai" p={[3.9, 1.6, 0.4]} anchor={[2.8, -1.3, 0.4]} onlySelected />
      <Label id="thanh_phan" p={[-3.9, 2.15, 0.4]} anchor={[-3.15, 0.5, 0.4]} onlySelected />
      <Label id="kieu_hst" p={[3.9, 2.15, 0.4]} anchor={[3.25, -1.0, 0.4]} onlySelected />
      <Label id="can_bang" p={[-3.9, 1.15, 0.4]} anchor={[-2.55, 0.55, 0.4]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m28_ecosystem',
  titleVi: 'Hệ sinh thái',
  titleEn: 'Ecosystems',
  source: 'SGK Sinh học 12 KNTT – Bài 28',
  parts,
  stages: [
    { titleVi: 'Hệ sinh thái là gì', titleEn: 'What is an ecosystem', descVi: 'Quần xã cộng môi trường vô sinh, trao đổi vật chất, năng lượng.', descEn: 'Community plus physical environment.' },
    { titleVi: 'Các thành phần', titleEn: 'Components', descVi: 'Sản xuất, tiêu thụ, phân giải và thành phần vô sinh.', descEn: 'Producers, consumers and decomposers.' },
    { titleVi: 'Tự nhiên và nhân tạo', titleEn: 'Natural and artificial', descVi: 'Hệ nhân tạo ít loài, phụ thuộc con người.', descEn: 'Artificial systems depend on humans.' },
    { titleVi: 'Cân bằng, tự điều chỉnh', titleEn: 'Balance and self-regulation', descVi: 'Tự điều chỉnh có giới hạn trước phá huỷ, ô nhiễm.', descEn: 'Self-regulation has limits.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
