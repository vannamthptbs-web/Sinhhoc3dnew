import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Tag, Arrow, kf } from '../engine';
import { OrgBall } from './b11_shared';
import { Ground, Tree, Grass, Animal, GrowthCurve, Bar, stageScale } from './b12_eco_shared';

/** Bài 24 Sinh 12 – Sinh thái học quần thể. */
const parts: ModelDef['parts'] = [
  { id: 'quan_the', nameVi: 'Quần thể – mật độ', nameEn: 'Population and density', ipa: '/ˌpɒpjuˈleɪʃn/', color: '#16a34a', stages: [0], descVi: 'Tập hợp cá thể cùng loài, cùng nơi, cùng thời điểm; mật độ là đặc trưng quan trọng nhất.', descEn: 'Same species in one area; density is the key feature.' },
  { id: 'phan_bo', nameVi: 'Kiểu phân bố cá thể', nameEn: 'Distribution patterns', ipa: '/ˌdɪstrɪˈbjuːʃn ˈpætnz/', color: '#0284c7', stages: [1], descVi: 'Đều, ngẫu nhiên và theo nhóm; phân bố theo nhóm phổ biến nhất trong tự nhiên.', descEn: 'Uniform, random and clumped; clumped is most common.' },
  { id: 'cau_truc_tuoi', nameVi: 'Cấu trúc tuổi – giới tính', nameEn: 'Age structure and sex ratio', ipa: '/eɪdʒ ˈstrʌktʃə/', color: '#db2777', stages: [2], descVi: 'Tháp tuổi đáy rộng: quần thể phát triển; đáy hẹp: suy thoái.', descEn: 'A wide-based age pyramid means a growing population.' },
  { id: 'tang_truong', nameVi: 'Tăng trưởng J – S, sức chứa K', nameEn: 'J and S growth, carrying capacity', ipa: '/ˈkæriɪŋ kəˈpæsəti/', color: '#f59e0b', stages: [3], descVi: 'Chữ J khi không giới hạn; chữ S chậm dần, dao động quanh sức chứa K.', descEn: 'J-shaped when unlimited, S-shaped around carrying capacity K.' },
];

const Rabbits: React.FC<{ pts: [number, number][]; s?: number; mark?: string }> = ({ pts, s = 0.62, mark }) => (
  <>{pts.map(([x, y], i) => (
    <Animal key={i} p={[x, y, 0.5]} c={i % 3 === 0 ? '#f8fafc' : i % 3 === 1 ? '#cbd5e1' : '#d6d3d1'} belly="#ffffff" s={s} ears flip={i % 2 === 1} mark={mark} />
  ))}</>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => stageScale(kf, t, i);
  return (
    <group>
      <group scale={w(0)} position={[0, 0.1, 0]}>
        <Ground />
        <Tree p={[-3.55, -0.65, -0.1]} s={0.95} />
        <Part id="quan_the">
          <Rabbits pts={[[-1.9, -1.55], [-0.75, -1.85], [0.45, -1.5], [1.6, -1.85], [2.75, -1.5], [-1.25, -0.55], [0.15, -0.7], [1.35, -0.55]]} s={0.72} />
          <Grass p={[-2.65, -2.0, 0.4]} /><Grass p={[3.45, -2.0, 0.4]} s={0.9} />
        </Part>
        <Tag show={stage === 0} p={[0.45, 1.15, 0.4]} tone="emerald">Cùng loài · cùng nơi · cùng thời điểm</Tag>
        <Tag show={stage === 0} p={[0.45, -2.85, 0.4]} tone="amber">Mật độ = số cá thể / diện tích</Tag>
      </group>

      <group scale={w(1)} position={[0, 0.1, 0]}>
        <Ground />
        <Part id="phan_bo">
          {/* đều */}
          <Rabbits pts={[[-3.55, 0.55], [-2.45, 0.55], [-3.55, -0.85], [-2.45, -0.85]]} s={0.5} />
          {/* ngẫu nhiên */}
          <Rabbits pts={[[-0.85, 0.85], [0.35, 0.25], [-0.45, -0.75], [0.75, -1.15]]} s={0.5} />
          {/* theo nhóm */}
          <Rabbits pts={[[2.35, 0.45], [3.05, 0.75], [3.65, 0.3], [2.7, -0.45], [3.45, -0.65], [3.05, -1.25]]} s={0.5} />
        </Part>
        {[-3, 0, 3.05].map((x, i) => (
          <OrgBall key={i} p={[x, -0.15, -0.25]} r={1} c={['#bae6fd', '#fef3c7', '#bbf7d0'][i]} o={0.45} s={[1.25, 1.65, 0.5]} amp={0.01} />
        ))}
        <Tag show={stage === 1} p={[-3, 2.15, 0.4]} tone="sky">Phân bố đều</Tag>
        <Tag show={stage === 1} p={[0, 2.15, 0.4]} tone="amber">Ngẫu nhiên</Tag>
        <Tag show={stage === 1} p={[3.05, 2.15, 0.4]} tone="emerald">Theo nhóm · phổ biến nhất</Tag>
        <Tag show={stage === 1} p={[0, -2.8, 0.4]} tone="slate">Tụ nhóm: hỗ trợ chống kẻ thù, tìm thức ăn</Tag>
      </group>

      <group scale={w(2)} position={[0, 0.1, 0]}>
        <Part id="cau_truc_tuoi">
          {/* Tháp tuổi phát triển */}
          <Bar p={[-2.55, -1.9, 0.2]} h={2.5} c="#22c55e" w={1.55} />
          <Bar p={[-2.55, 0.62, 0.2]} h={1.45} c="#f59e0b" w={1.05} />
          <Bar p={[-2.55, 2.1, 0.2]} h={0.75} c="#db2777" w={0.62} />
          {/* Tháp tuổi suy thoái */}
          <Bar p={[2.15, -1.9, 0.2]} h={1.05} c="#22c55e" w={0.72} />
          <Bar p={[2.15, -0.82, 0.2]} h={1.55} c="#f59e0b" w={1.1} />
          <Bar p={[2.15, 0.76, 0.2]} h={1.9} c="#db2777" w={1.35} />
          <Animal p={[-3.85, -1.75, 0.5]} c="#f8fafc" belly="#ffffff" s={0.55} ears />
          <Animal p={[3.65, -1.65, 0.5]} c="#a8a29e" belly="#fef3c7" s={0.8} ears flip />
        </Part>
        <Tag show={stage === 2} p={[-2.55, -2.6, 0.4]} tone="emerald">Đáy rộng: đang phát triển</Tag>
        <Tag show={stage === 2} p={[2.15, -2.6, 0.4]} tone="rose">Đáy hẹp: suy thoái</Tag>
        <Tag show={stage === 2} p={[-0.2, 3.0, 0.4]} tone="slate">Trước sinh sản · đang sinh sản · sau sinh sản</Tag>
      </group>

      <group scale={w(3)} position={[0, 0.1, 0]}>
        <Part id="tang_truong">
          <GrowthCurve p={[-2.25, 0.05, 0]} kind="J" />
          <GrowthCurve p={[2.25, 0.05, 0]} kind="S" />
          <Rabbits pts={[[-3.6, -2.25], [-2.9, -2.35], [2.9, -2.3], [3.6, -2.2]]} s={0.45} />
        </Part>
        <Tag show={stage === 3} p={[-2.25, 2.55, 0.4]} tone="rose">Chữ J: không giới hạn</Tag>
        <Tag show={stage === 3} p={[2.25, 2.55, 0.4]} tone="sky">Chữ S: quanh sức chứa K</Tag>
        <Tag show={stage === 3} p={[3.95, 1.25, 0.4]} tone="emerald">K</Tag>
        <Tag show={stage === 3} p={[0, -3.05, 0.4]} tone="slate">Mật độ cao → cạnh tranh → sinh sản giảm, tử vong tăng</Tag>
      </group>

      <Label id="quan_the" p={[3.9, 1.9, 0.4]} anchor={[2.75, -1.1, 0.4]} onlySelected />
      <Label id="phan_bo" p={[-3.9, -2.55, 0.4]} anchor={[-3.55, -0.6, 0.4]} onlySelected />
      <Label id="cau_truc_tuoi" p={[3.9, 2.7, 0.4]} anchor={[2.15, 1.8, 0.4]} onlySelected />
      <Label id="tang_truong" p={[-3.9, 2.7, 0.4]} anchor={[-1.2, 1.4, 0.4]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m24_population_ecology',
  titleVi: 'Sinh thái học quần thể',
  titleEn: 'Population Ecology',
  source: 'SGK Sinh học 12 KNTT – Bài 24',
  parts,
  stages: [
    { titleVi: 'Quần thể và mật độ', titleEn: 'Population and density', descVi: 'Cùng loài, cùng nơi, cùng thời điểm; mật độ chi phối cạnh tranh, sinh sản.', descEn: 'Density drives competition and reproduction.' },
    { titleVi: 'Kiểu phân bố cá thể', titleEn: 'Distribution patterns', descVi: 'Đều, ngẫu nhiên, theo nhóm; theo nhóm phổ biến nhất.', descEn: 'Uniform, random and clumped distribution.' },
    { titleVi: 'Cấu trúc tuổi', titleEn: 'Age structure', descVi: 'Tháp tuổi cho biết quần thể phát triển, ổn định hay suy thoái.', descEn: 'Age pyramids show population trends.' },
    { titleVi: 'Tăng trưởng J – S và sức chứa K', titleEn: 'Growth curves and K', descVi: 'Tự nhiên theo chữ S, dao động quanh sức chứa của môi trường.', descEn: 'Logistic growth around carrying capacity.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
