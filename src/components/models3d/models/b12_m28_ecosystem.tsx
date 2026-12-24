import React from 'react';
import { ModelDef, Part, Label, Tag, Damp, kf } from '../engine';
import { SunGlow } from '../kits/nature';
import { RealAnimal } from '../kits/animals-real';
import { Meadow, RealPlant } from '../kits/canh-that';
import { Pond, CloudSoft, Rock, Daisies, RiceField, RottenLog, CurveArrow } from '../kits/sinh-thai';

/** Bài 28 Sinh 12 – Hệ sinh thái. */
const parts: ModelDef['parts'] = [
  { id: 'he_sinh_thai', nameVi: 'Hệ sinh thái = quần xã + môi trường', nameEn: 'Ecosystem', ipa: '/ˈiːkəʊsɪstəm/', color: '#0891b2', stages: [0], descVi: 'Quần xã tương tác với đất, nước, ánh sáng, trao đổi vật chất và năng lượng.', descEn: 'A community interacting with its physical environment.' },
  { id: 'thanh_phan', nameVi: 'Sản xuất – tiêu thụ – phân giải', nameEn: 'Producers, consumers, decomposers', ipa: '/prəˈdjuːsəz kənˈsjuːməz ˌdiːkəmˈpəʊzəz/', color: '#16a34a', stages: [1], descVi: 'Cây quang hợp, động vật ăn nhau, nấm vi khuẩn phân giải trả chất vô cơ.', descEn: 'Producers, consumers and decomposers linked by feeding.' },
  { id: 'kieu_hst', nameVi: 'Tự nhiên – nhân tạo', nameEn: 'Natural and artificial ecosystems', ipa: '/ˈnætʃrəl ənd ˌɑːtɪˈfɪʃl ˈiːkəʊsɪstəmz/', color: '#f59e0b', stages: [2], descVi: 'Tự nhiên đa dạng, tự điều chỉnh tốt; ruộng, ao nuôi ít loài, phụ thuộc con người.', descEn: 'Natural systems are diverse; artificial ones depend on humans.' },
  { id: 'can_bang', nameVi: 'Cân bằng – tự điều chỉnh', nameEn: 'Balance and self-regulation', ipa: '/ˈbæləns ənd ˌselfreɡjʊˈleɪʃən/', color: '#db2777', stages: [3], descVi: 'Quan hệ giữa loài kéo hệ về cân bằng, nhưng khả năng tự điều chỉnh có giới hạn.', descEn: 'Interactions restore balance within limits.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* 1. Hệ sinh thái */}
      <Damp exact s={w(0)}>
        <SunGlow p={[-4.2, 3.0, -0.8]} target={[-2.6, -1.0, 0]} />
        <Part id="he_sinh_thai">
          <Meadow p={[0, -2.35, -0.2]} w={11} d={5.4} grass={2900} len={0.24} seed={24} holes={[[2.7, 0.6, 2.35, 1.3]]} />
          <RealPlant id="oak" h={5.0} p={[-2.9, -2.35, -1.3]} /><RealPlant id="pine" h={4.6} p={[4.3, -2.35, -1.8]} /><RealPlant id="bush" h={1.2} p={[-0.6, -2.35, -1.1]} />
          <Pond p={[2.7, -2.35, 0.4]} w={4.2} d={2.2} /><RealAnimal id="fish" size={1.05} position={[3.0, -2.18, 0.5]} rotation={[0, 0.3, 0]} ground={false} />
          <RealAnimal id="rabbit" size={1.2} position={[-1.7, -2.35, 0.9]} rotation={[0, Math.PI, 0]} /><RealAnimal id="frog" size={0.7} position={[0.75, -2.2, 1.15]} rotation={[0, -0.8, 0]} />
          <Rock p={[-4.4, -2.25, 0.7]} s={0.4} seed={5} moss /><CloudSoft p={[2.6, 3.0, -0.8]} s={1.05} />
        </Part>
        <Tag show={stage === 0} p={[-0.2, 3.2, 0]} tone="sky">Hệ sinh thái = quần xã + môi trường sống của nó</Tag>
        <Tag show={stage === 0} p={[0, -3.1, 0.9]} tone="emerald">Sinh vật trao đổi vật chất, năng lượng với đất, nước, ánh sáng</Tag>
      </Damp>

      {/* 2. Ba nhóm sinh vật */}
      <Damp exact s={w(1)}>
        <Part id="thanh_phan">
          <Meadow p={[-3.7, -1.95, -0.1]} w={3.4} d={2.8} grass={800} len={0.26} seed={25} /><RealPlant id="oak" h={3.6} p={[-3.8, -1.95, -0.4]} /><Daisies p={[-3.7, -1.93, 0.6]} at={[[-0.6, 0], [0.5, 0.1], [0, 0.35]]} h={0.4} r={0.13} />
          <Meadow p={[0, -1.95, -0.1]} w={3.7} d={2.8} grass={800} len={0.16} seed={26} /><RealAnimal id="rabbit" size={1.1} position={[-0.85, -1.95, 0.5]} rotation={[0, Math.PI, 0]} /><RealAnimal id="fox" size={2.0} position={[0.75, -1.95, -0.25]} rotation={[0, Math.PI - 0.1, 0]} />
          <Meadow p={[3.75, -1.95, -0.1]} w={3.5} d={2.8} grass={600} len={0.13} seed={27} /><RottenLog p={[3.75, -1.65, -0.15]} rot={[0, 0.25, 0]} len={2.3} />
          <RealAnimal id="mushroom" size={0.95} position={[3.35, -1.95, 0.6]} /><RealAnimal id="mushroom" size={0.62} position={[4.2, -1.95, 0.7]} rotation={[0, 1, 0.08]} /><RealAnimal id="mushroom" size={0.45} position={[3.85, -1.95, 0.85]} rotation={[0, 2, -0.1]} />
          <CurveArrow pts={[[-2.5, -0.5, 0.3], [-1.9, -0.25, 0.4], [-1.3, -0.7, 0.4]]} c="#2f7d4f" /><CurveArrow pts={[[1.7, -0.7, 0.3], [2.3, -0.3, 0.4], [2.85, -0.75, 0.4]]} c="#a5673f" />
          <CurveArrow pts={[[3.6, -2.45, 0.5], [0, -2.95, 0.7], [-3.6, -2.45, 0.5]]} c="#8a6f3f" r={0.04} />
        </Part>
        <Tag show={stage === 1} p={[-3.8, 2.1, 0]} tone="emerald">Sinh vật sản xuất: cây xanh</Tag>
        <Tag show={stage === 1} p={[0.1, 0.5, 0.3]} tone="amber">Sinh vật tiêu thụ: thỏ, cáo</Tag>
        <Tag show={stage === 1} p={[3.75, 0.3, 0.3]} tone="rose">Sinh vật phân giải: nấm, vi khuẩn</Tag>
        <Tag show={stage === 1} p={[0, -3.2, 0.8]} tone="slate">Chất vô cơ trả lại cho cây</Tag>
      </Damp>

      {/* 3. Tự nhiên và nhân tạo */}
      <Damp exact s={w(2)}>
        <Part id="kieu_hst">
          <Meadow p={[-2.85, -2.2, -0.2]} w={5.2} d={4.4} grass={1500} len={0.24} seed={28} />
          <RealPlant id="oak" h={4.7} p={[-4.0, -2.2, -1.0]} /><RealPlant id="ash" h={4.0} p={[-2.0, -2.2, -1.4]} /><RealPlant id="pine" h={4.4} p={[-3.0, -2.2, -1.7]} /><RealPlant id="bush" h={1.1} p={[-2.7, -2.2, 0.3]} />
          <RealAnimal id="deer" size={1.5} position={[-1.5, -2.2, 0.5]} rotation={[0, Math.PI + 0.3, 0]} /><RealAnimal id="crow" size={0.55} position={[-3.8, -2.18, 1.0]} rotation={[0, -0.4, 0]} />
          <group position={[2.75, -1.95, 0]} rotation={[0.22, -0.12, 0]}><RiceField w={4.8} d={3.4} nx={10} nz={6} /></group>
        </Part>
        <Tag show={stage === 2} p={[-2.9, 2.95, 0]} tone="emerald">Rừng tự nhiên: nhiều loài, tự điều chỉnh tốt</Tag>
        <Tag show={stage === 2} p={[2.8, 0.05, 0]} tone="amber">Ruộng lúa: hệ nhân tạo, ít loài</Tag>
        <Tag show={stage === 2} p={[2.8, -3.0, 0.8]} tone="rose">Cần con người bón phân, tưới nước, trừ sâu</Tag>
      </Damp>

      {/* 4. Cân bằng */}
      <Damp exact s={w(3)}>
        <Part id="can_bang">
          <Meadow p={[-3.4, -1.5, 0]} w={2.8} d={2.0} grass={700} len={0.42} seed={29} />
          <Meadow p={[0, 0.85, 0]} w={2.6} d={1.8} grass={420} len={0.13} seed={31} /><RealAnimal id="rabbit" size={0.95} position={[-0.5, 0.85, 0.25]} rotation={[0, Math.PI, 0]} /><RealAnimal id="mouse" size={0.95} position={[0.6, 0.86, 0.45]} rotation={[0, -0.3, 0]} />
          <Meadow p={[3.4, -1.5, 0]} w={3.2} d={2.0} grass={520} len={0.13} seed={32} /><RealAnimal id="fox" size={1.8} position={[2.95, -1.5, 0.15]} rotation={[0, Math.PI - 0.1, 0]} /><RealAnimal id="owl" size={1.15} position={[4.35, -1.52, -0.1]} rotation={[0, -1.7, 0]} />
          <CurveArrow pts={[[-3.1, -0.6, 0.2], [-2.6, 0.7, 0.2], [-1.5, 1.35, 0.2]]} c="#2f7d4f" /><CurveArrow pts={[[1.5, 1.35, 0.2], [2.6, 0.9, 0.2], [3.1, 0.05, 0.2]]} c="#c2742d" />
          <CurveArrow pts={[[1.9, -1.9, 0.3], [0, -2.35, 0.4], [-1.9, -1.9, 0.3]]} c="#8a6f3f" />
        </Part>
        <Tag show={stage === 3} p={[-3.4, -2.1, 0.6]} tone="emerald">Cỏ</Tag>
        <Tag show={stage === 3} p={[0, 0.35, 0.8]} tone="amber">Thỏ, chuột tăng → cỏ giảm, cáo và cú tăng</Tag>
        <Tag show={stage === 3} p={[3.4, -2.1, 0.6]} tone="rose">Cáo, cú tăng → thỏ, chuột giảm trở lại</Tag>
        <Tag show={stage === 3} p={[0, -2.95, 0.6]} tone="slate">Tự điều chỉnh có giới hạn: phá rừng, ô nhiễm quá mức → suy thoái</Tag>
      </Damp>

      <Label id="he_sinh_thai" p={[0.6, 1.6, 0.4]} anchor={[-1.9, 0.7, -0.6]} onlySelected />
      <Label id="thanh_phan" p={[-1.6, 1.7, 0.4]} anchor={[-3.1, 0.5, 0]} onlySelected />
      <Label id="kieu_hst" p={[0.3, 1.5, 0.4]} anchor={[-1.6, 0.4, -0.6]} onlySelected />
      <Label id="can_bang" p={[0, 2.8, 0.4]} anchor={[0, 1.75, 0.2]} />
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
