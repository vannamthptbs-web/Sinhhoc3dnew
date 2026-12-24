import React from 'react';
import { ModelDef, Part, Label, Tag, Damp, Bob, kf } from '../engine';
import { RealAnimal } from '../kits/animals-real';
import { Meadow, Branch } from '../kits/canh-that';
import { Rock, RottenLog, CurveArrow, Sand } from '../kits/sinh-thai';
import { WaterTank } from '../kits/phat-trien';
import { Smoke } from '../kits/sinh-thai2';

/** Bài 22 Sinh 12 – Tiến hoá lớn và phát sinh chủng loại. */
const parts: ModelDef['parts'] = [
  { id: 'cay_phat_sinh', nameVi: 'Cây phát sinh chủng loại', nameEn: 'Phylogenetic tree', ipa: '/ˌfaɪləʊdʒəˈnetɪk triː/', color: '#92400e', stages: [0], descVi: 'Gốc tổ tiên chung, nút phân nhánh, ngọn loài; họ hàng gần khi chung nút gần.', descEn: 'Nodes show common ancestors.' },
  { id: 'phan_li_lon', nameVi: 'Phân li – bùng nổ đa dạng', nameEn: 'Adaptive radiation', ipa: '/əˈdæptɪv ˌreɪdiˈeɪʃn/', color: '#16a34a', stages: [1], descVi: 'Từ tổ tiên chung, nhiều nhánh thích nghi các ổ sinh thái khác nhau.', descEn: 'Lineages diversify into niches.' },
  { id: 'tuyet_chung', nameVi: 'Tuyệt chủng hàng loạt', nameEn: 'Mass extinction', ipa: '/mæs ɪkˈstɪŋkʃn/', color: '#dc2626', stages: [2], descVi: 'Môi trường biến đổi mạnh làm nhiều loài tuyệt chủng, mở ổ sinh thái mới.', descEn: 'Mass extinction opens niches.' },
  { id: 'chieu_huong', nameVi: 'Chiều hướng tiến hoá', nameEn: 'Trends of evolution', ipa: '/ˈtrendz ɒv ˌiːvəˈluːʃn/', color: '#0284c7', stages: [3], descVi: 'Thích nghi hoàn thiện, tổ chức cao dần, đa dạng phong phú.', descEn: 'Adaptation, organisation and diversity increase.' },
];

/** Khung cây phát sinh: cá | ếch | ((chuột, thỏ), (rắn, quạ)) */
const Clade: React.FC = () => {
  const seg: [[number, number], [number, number]][] = [[[-1.32, -2.9], [-1.32, -2.35]], [[-4.6, -2.35], [-1.32, -2.35]], [[-1.32, -2.35], [0, -2.35]], [[-4.6, -2.35], [-4.6, 0.75]], [[0, -2.35], [0, -1.55]], [[-2.75, -1.55], [1.85, -1.55]], [[-2.75, -1.55], [-2.75, 0.85]], [[1.85, -1.55], [1.85, -0.75]], [[0, -0.75], [3.68, -0.75]], [[0, -0.75], [0, 0.0]], [[-0.95, 0.0], [0.95, 0.0]], [[-0.95, 0.0], [-0.95, 0.85]], [[0.95, 0.0], [0.95, 0.85]], [[3.68, -0.75], [3.68, 0.0]], [[2.75, 0.0], [4.6, 0.0]], [[2.75, 0.0], [2.75, 0.85]], [[4.6, 0.0], [4.6, 0.85]]];
  const nodes: [number, number][] = [[-1.32, -2.35], [0, -1.55], [1.85, -0.75], [0, 0], [3.68, 0]];
  return <group>{seg.map(([a, b], i) => <mesh key={i} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -0.1]} rotation={[0, 0, Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2]} castShadow><capsuleGeometry args={[0.055, Math.hypot(b[0] - a[0], b[1] - a[1]), 6, 18]} /><meshPhysicalMaterial color="#7a5b3a" roughness={0.55} clearcoat={0.3} /></mesh>)}{nodes.map((n, i) => <mesh key={`n${i}`} position={[n[0], n[1], -0.05]}><sphereGeometry args={[0.13, 32, 24]} /><meshPhysicalMaterial color={i === 0 ? '#e0a32e' : '#3b82b0'} roughness={0.3} clearcoat={0.8} /></mesh>)}</group>;
};
/** Thiên thạch nóng đỏ có đuôi lửa */
const Meteor: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p} rotation={[0, 0, 0.75]}><Rock p={[0, 0, 0]} s={0.42} seed={21} /><mesh position={[1.15, 0, -0.05]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.46, 2.4, 48, 1, true]} /><meshBasicMaterial color="#f08a2e" transparent opacity={0.34} depthWrite={false} toneMapped={false} /></mesh><mesh position={[0.8, 0, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.33, 1.6, 48, 1, true]} /><meshBasicMaterial color="#ffd05a" transparent opacity={0.45} depthWrite={false} toneMapped={false} /></mesh><pointLight color="#ff9a3c" intensity={4} distance={4} /></group>
);
const H = Math.PI / 2;
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* 1. Cây phát sinh của động vật có xương sống */}
      <Damp exact s={w(0)}>
        <Part id="cay_phat_sinh">
          <Clade />
          <RealAnimal id="fish" size={1.45} position={[-4.6, 1.35, 0]} rotation={[0, 0.2, 0]} ground={false} /><RealAnimal id="frog" size={1.15} position={[-2.75, 1.05, 0]} rotation={[0, -0.9, 0]} /><RealAnimal id="mouse" size={1.35} position={[-0.95, 1.05, 0]} rotation={[0, -0.25, 0]} /><RealAnimal id="rabbit" size={1.25} position={[0.95, 1.05, 0]} rotation={[0, Math.PI, 0]} /><RealAnimal id="snake" size={1.2} position={[2.75, 1.05, 0]} rotation={[0, 0.3, 0]} /><RealAnimal id="crow" size={1.15} position={[4.6, 1.05, 0]} rotation={[0, -0.9, 0]} />
        </Part>
        <Tag show={stage === 0} p={[-4.6, 2.35, 0]} tone="slate">Cá</Tag><Tag show={stage === 0} p={[-2.75, 2.35, 0]} tone="slate">Ếch</Tag><Tag show={stage === 0} p={[-0.95, 2.35, 0]} tone="slate">Chuột</Tag><Tag show={stage === 0} p={[0.95, 2.55, 0]} tone="slate">Thỏ</Tag><Tag show={stage === 0} p={[2.75, 2.35, 0]} tone="slate">Rắn</Tag><Tag show={stage === 0} p={[4.6, 2.35, 0]} tone="slate">Quạ</Tag>
        <Tag show={stage === 0} p={[-1.25, -2.8, 0.4]} tone="amber">Tổ tiên chung</Tag><Tag show={stage === 0} p={[3.7, -2.0, 0.4]} tone="sky">Nút chung càng gần ngọn, họ hàng càng gần</Tag><Tag show={stage === 0} p={[0, 3.3, 0]} tone="emerald">Quạ gần rắn hơn gần chuột; chuột và thỏ là hai thú gần nhau</Tag>
      </Damp>

      {/* 2. Phân li thích nghi của thú */}
      <Damp exact s={w(1)}>
        <Part id="phan_li_lon">
          <RealAnimal id="mouse" size={1.5} position={[0, -0.45, 0.2]} rotation={[0, -0.35, 0]} tint="#a88a6a" />
          <RealAnimal id="bat" size={2.9} position={[-3.3, 1.9, 0]} rotation={[0.75, 1.75, 0]} ground={false} /><RealAnimal id="whale" size={3.0} position={[3.4, 1.8, 0]} rotation={[0.15, 0.25, 0]} ground={false} />
          <Meadow p={[-3.4, -2.2, 0]} w={3.0} d={2.0} grass={520} len={0.16} seed={121} /><RealAnimal id="deer" size={1.9} position={[-3.4, -2.2, 0.1]} rotation={[0, Math.PI + 0.3, 0]} />
          <Meadow p={[3.4, -2.2, 0]} w={3.0} d={2.0} grass={520} len={0.16} seed={122} /><RealAnimal id="fox" size={2.2} position={[3.4, -2.2, 0.1]} rotation={[0, -0.15, 0]} />
          <CurveArrow pts={[[-0.7, 0.35, 0.2], [-1.4, 0.95, 0.2], [-1.95, 1.35, 0.2]]} c="#2f7d4f" /><CurveArrow pts={[[0.7, 0.35, 0.2], [1.2, 0.85, 0.2], [1.75, 1.2, 0.2]]} c="#2f7d4f" /><CurveArrow pts={[[-0.9, -0.55, 0.3], [-1.5, -0.85, 0.3], [-2.1, -1.15, 0.3]]} c="#2f7d4f" /><CurveArrow pts={[[0.9, -0.55, 0.3], [1.5, -0.85, 0.3], [2.1, -1.15, 0.3]]} c="#2f7d4f" />
        </Part>
        <Tag show={stage === 1} p={[0, -1.05, 0.6]} tone="amber">Tổ tiên thú nhỏ (hình minh hoạ)</Tag><Tag show={stage === 1} p={[-3.2, 2.95, 0]} tone="sky">Dơi: bay</Tag><Tag show={stage === 1} p={[3.3, 2.95, 0]} tone="sky">Cá voi: bơi</Tag><Tag show={stage === 1} p={[-3.4, -2.8, 0.6]} tone="emerald">Hươu: chạy, ăn cỏ</Tag><Tag show={stage === 1} p={[3.4, -2.8, 0.6]} tone="rose">Cáo: săn mồi</Tag>
      </Damp>

      {/* 3. Tuyệt chủng hàng loạt */}
      <Damp exact s={w(2)}>
        <Part id="tuyet_chung">
          <Meadow p={[0, -2.3, -0.2]} w={10.6} d={4.4} grass={1300} len={0.18} dry seed={123} />
          <RealAnimal id="dinosaur" size={4.6} position={[-2.0, -2.3, 0]} rotation={[0, 0.25, 0]} /><RealAnimal id="dinosaur" size={2.8} position={[-3.9, -2.3, -1.1]} rotation={[0, 0.5, 0]} /><RottenLog p={[1.0, -2.0, -0.6]} rot={[0, 0.5, 0.06]} len={2.3} />
          <Meteor p={[3.2, 2.1, -0.4]} /><Smoke p={[1.8, 0.4, -0.8]} c="#5a5048" h={2.6} w={1.4} n={12} drift={-1.2} />
          <RealAnimal id="mouse" size={0.95} position={[2.6, -2.3, 0.9]} rotation={[0, -0.3, 0]} tint="#a88a6a" /><RealAnimal id="crow" size={0.8} position={[4.1, -2.3, 0.6]} rotation={[0, -0.8, 0]} />
        </Part>
        <Tag show={stage === 2} p={[3.4, 3.15, 0]} tone="rose">Thiên thạch va vào Trái Đất, khoảng 66 triệu năm trước</Tag><Tag show={stage === 2} p={[-2.8, 1.35, 0]} tone="slate">Khủng long (trừ nhánh chim) tuyệt chủng</Tag><Tag show={stage === 2} p={[3.3, -2.95, 0.8]} tone="emerald">Thú nhỏ và chim sống sót, chiếm chỗ trống</Tag>
      </Damp>

      {/* 4. Chiều hướng */}
      <Damp exact s={w(3)}>
        <Part id="chieu_huong">
          <Meadow p={[-3.7, -1.7, 0]} w={3.3} d={2.5} grass={600} len={0.14} seed={125} /><RealAnimal id="snail" size={0.7} position={[-4.5, -1.7, 0.5]} rotation={[0, -0.4, 0]} /><RealAnimal id="frog" size={0.7} position={[-3.4, -1.7, 0.7]} rotation={[0, -0.8, 0]} /><RealAnimal id="rabbit" size={0.85} position={[-3.1, -1.7, -0.2]} rotation={[0, Math.PI, 0]} /><RealAnimal id="crow" size={0.7} position={[-4.3, -1.7, -0.3]} rotation={[0, -0.6, 0]} /><RealAnimal id="mushroom" size={0.45} position={[-2.6, -1.7, 0.4]} /><Bob amp={0.06}><RealAnimal id="butterfly" size={0.65} position={[-3.8, -0.35, 0.3]} rotation={[-0.4, 0.4, 0.2]} ground={false} /></Bob>
          <Sand p={[-1.45, -1.7, 0.1]} w={1.15} d={1.0} /><RealAnimal id="starfish" size={0.72} position={[-1.45, -1.66, 0.2]} rotation={[0.55, 0, 0]} /><WaterTank p={[0, -1.72, 0]} w={1.6} h={1.15} d={0.9} level={0.8}><RealAnimal id="fish" size={1.0} position={[0, 0.6, 0]} ground={false} rotation={[0, 0.2, 0]} /></WaterTank><Meadow p={[1.7, -1.7, 0]} w={1.75} d={1.3} grass={260} len={0.12} seed={126} /><RealAnimal id="fox" size={1.35} position={[1.7, -1.7, 0]} rotation={[0, -0.15, 0]} />
          <Branch p={[3.7, -0.75, -0.1]} len={2.7} r={0.07} rot={[0, 0, H]} /><RealAnimal id="grasshopper" size={1.25} position={[3.35, -0.72, 0.05]} rotation={[0, 0.2, 0]} /><RealAnimal id="caterpillar" size={1.2} position={[4.75, -1.3, 0.1]} ground={false} />
        </Part>
        <Tag show={stage === 3} p={[-3.7, 0.6, 0]} tone="rose">Ngày càng đa dạng, phong phú</Tag><Tag show={stage === 3} p={[0, 0.6, 0]} tone="sky">Tổ chức cơ thể ngày càng cao</Tag><Tag show={stage === 3} p={[3.7, 0.6, 0]} tone="emerald">Thích nghi ngày càng hợp lí</Tag>
        <Tag show={stage === 3} p={[0, 1.7, 0]} tone="slate">Thích nghi là hướng cơ bản nhất, nên sinh vật đơn giản vẫn tồn tại bên sinh vật phức tạp</Tag><Tag show={stage === 3} p={[0, -2.75, 0.6]} tone="slate">Tiến hoá phân nhánh, không phải chiếc thang dẫn tới con người</Tag>
      </Damp>
      <Label id="cay_phat_sinh" p={[-3.9, -1.7, 0.4]} anchor={[-1.6, -1.6, 0.2]} onlySelected /><Label id="phan_li_lon" p={[0, 2.4, 0.4]} anchor={[0, 0.2, 0.3]} onlySelected /><Label id="tuyet_chung" p={[-0.6, 2.4, 0.4]} anchor={[-1.8, 0.2, 0.2]} onlySelected /><Label id="chieu_huong" p={[0, 2.8, 0.4]} anchor={[0, -0.7, 0.2]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m22_macroevolution_phylogeny', titleVi: 'Tiến hoá lớn và phát sinh chủng loại', titleEn: 'Macroevolution and Phylogeny',
  source: 'SGK Sinh học 12 KNTT – Bài 22', parts,
  stages: [
    { titleVi: 'Cây phát sinh chủng loại', titleEn: 'Phylogenetic tree', descVi: 'Đọc họ hàng theo nút chung gần nhất.', descEn: 'Read relatedness by shared nodes.' },
    { titleVi: 'Bùng nổ phân li', titleEn: 'Adaptive radiation', descVi: 'Nhiều nhánh thích nghi ổ sinh thái khác nhau.', descEn: 'Lineages diversify into niches.' },
    { titleVi: 'Tuyệt chủng hàng loạt', titleEn: 'Mass extinction', descVi: 'Mở ổ sinh thái cho nhóm sống sót.', descEn: 'Extinction opens niches.' },
    { titleVi: 'Chiều hướng tiến hoá', titleEn: 'Evolutionary trends', descVi: 'Thích nghi, tổ chức cao, đa dạng phong phú.', descEn: 'Adaptation, organisation, diversity.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
