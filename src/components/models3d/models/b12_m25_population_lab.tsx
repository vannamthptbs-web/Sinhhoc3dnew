import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Tag, Arrow, kf } from '../engine';
import { OrgBall } from './b11_shared';
import { Ground, Grass, Flower, Animal, Quadrat, Bar, stageScale } from './b12_eco_shared';

/** Bài 25 Sinh 12 – Thực hành đặc trưng quần thể. */
const parts: ModelDef['parts'] = [
  { id: 'o_mau', nameVi: 'Ô mẫu ngẫu nhiên', nameEn: 'Random quadrat', ipa: '/ˈrændəm ˈkwɒdrət/', color: '#db2777', stages: [0], descVi: 'Đặt khung ô mẫu ngẫu nhiên, lặp lại nhiều ô, đếm cá thể loài nghiên cứu.', descEn: 'Place quadrats randomly and count individuals.' },
  { id: 'mat_do', nameVi: 'Tính mật độ', nameEn: 'Calculating density', ipa: '/ˈdensəti/', color: '#16a34a', stages: [1], descVi: 'Mật độ = tổng số cá thể / tổng diện tích ô mẫu; nhân diện tích toàn khu ước lượng kích thước.', descEn: 'Density equals individuals divided by sampled area.' },
  { id: 'bat_danh_dau', nameVi: 'Bắt – đánh dấu – bắt lại', nameEn: 'Mark–recapture', ipa: '/mɑːk ˌriːˈkæptʃə/', color: '#f59e0b', stages: [2], descVi: 'N ≈ M × C / R cho động vật di chuyển, giả định quần thể kín, dấu không mất.', descEn: 'N ≈ M × C / R for mobile animals in a closed population.' },
  { id: 'bao_cao', nameVi: 'Bảng số liệu – sai số', nameEn: 'Data table and error', ipa: '/ˈdeɪtə ˈteɪbl/', color: '#0284c7', stages: [3], descVi: 'Ghi số liệu gốc thật, tính trung bình, vẽ biểu đồ, nêu sai số và cách giảm.', descEn: 'Record real data, calculate means and discuss error.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => stageScale(kf, t, i);
  return (
    <group>
      <group scale={w(0)} position={[0, 0.1, 0]}>
        <Ground />
        <Part id="o_mau">
          <Quadrat p={[-2.35, -0.75, 0]} w={3.1} h={2.5} />
          <Grass p={[-3.15, -1.55, 0.35]} /><Grass p={[-2.25, -1.25, 0.4]} s={1.1} /><Grass p={[-1.55, -1.7, 0.35]} s={0.9} />
          <Flower p={[-2.75, -0.55, 0.45]} s={0.85} /><Flower p={[-1.75, -0.35, 0.45]} s={0.75} c="#f59e0b" />
          <Quadrat p={[1.85, -0.95, 0]} w={2.5} h={2.1} c="#0284c7" />
          <Grass p={[1.35, -1.65, 0.35]} /><Grass p={[2.35, -1.45, 0.4]} s={1.05} />
          <Animal p={[3.65, -1.7, 0.5]} c="#cbd5e1" belly="#ffffff" s={0.7} ears flip />
        </Part>
        <Tag show={stage === 0} p={[-2.35, 1.25, 0.4]} tone="rose">Ô mẫu 1 m × 1 m</Tag>
        <Tag show={stage === 0} p={[1.85, 0.85, 0.4]} tone="sky">Đặt ngẫu nhiên · lặp lại 5–10 ô</Tag>
        <Tag show={stage === 0} p={[0, -2.85, 0.4]} tone="slate">Đếm cá thể trong ô, không chọn chỗ đông nhất</Tag>
      </group>

      <group scale={w(1)} position={[0, 0.1, 0]}>
        <Part id="mat_do">
          {[12, 15, 9, 14, 10].map((n, i) => (
            <Bar key={i} p={[-3.2 + i * 1.55, -1.85, 0.2]} h={n / 5.2} c={['#22c55e', '#16a34a', '#84cc16', '#059669', '#65a30d'][i]} w={0.62} />
          ))}
          <Grass p={[-3.2, -2.25, 0.45]} s={0.7} /><Grass p={[3.0, -2.25, 0.45]} s={0.7} />
        </Part>
        <Tube pts={[[-4.0, -1.85, 0.4], [4.0, -1.85, 0.4]]} r={0.04} c="#475569" seg={24} />
        <Tag show={stage === 1} p={[0, 2.35, 0.4]} tone="emerald">12 · 15 · 9 · 14 · 10 cây mỗi ô 1 m²</Tag>
        <Tag show={stage === 1} p={[0, 1.55, 0.4]} tone="amber">Mật độ = 60 / 5 = 12 cây/m² (ví dụ minh hoạ)</Tag>
        <Tag show={stage === 1} p={[0, -2.75, 0.4]} tone="slate">Ước lượng kích thước = mật độ × diện tích toàn khu</Tag>
      </group>

      <group scale={w(2)} position={[0, 0.1, 0]}>
        <Ground />
        <Part id="bat_danh_dau">
          {/* lần 1: đánh dấu chấm đỏ */}
          {([[-3.4, -0.6], [-2.45, -1.5], [-1.55, -0.55]] as [number, number][]).map(([x, y], i) => (
            <Animal key={i} p={[x, y, 0.5]} c="#f8fafc" belly="#ffffff" s={0.72} ears mark="#dc2626" />
          ))}
          {/* quần thể trộn đều */}
          {([[-0.25, -1.55], [0.75, -0.65], [1.7, -1.6], [2.65, -0.7], [3.55, -1.55]] as [number, number][]).map(([x, y], i) => (
            <Animal key={i} p={[x, y, 0.5]} c={i % 2 ? '#cbd5e1' : '#f8fafc'} belly="#ffffff" s={0.68} ears flip={i % 2 === 1} mark={i === 1 || i === 3 ? '#dc2626' : undefined} />
          ))}
        </Part>
        <Arrow a={[-1.15, 0.35, 0.6]} b={[0.15, 0.35, 0.6]} c="#f59e0b" r={0.045} />
        <Tag show={stage === 2} p={[-2.5, 1.05, 0.4]} tone="rose">Lần 1: bắt M, đánh dấu, thả lại</Tag>
        <Tag show={stage === 2} p={[1.75, 1.05, 0.4]} tone="sky">Lần 2: bắt C, đếm R con có dấu</Tag>
        <Tag show={stage === 2} p={[0, 2.35, 0.4]} tone="amber">N ≈ M × C / R</Tag>
        <Tag show={stage === 2} p={[0, -2.85, 0.4]} tone="slate">Thả lại đúng nơi, không làm hại động vật</Tag>
      </group>

      <group scale={w(3)} position={[0, 0.1, 0]}>
        <Part id="bao_cao">
          <OrgBall p={[-1.85, 0.05, 0]} r={1} c="#f8fafc" s={[2.15, 1.85, 0.28]} amp={0.008} />
          {[-1.15, -0.35, 0.45, 1.25].map((y, i) => (
            <Tube key={i} pts={[[-3.55, y, 0.35], [-0.2, y, 0.35]]} r={0.045} c={i === 0 ? '#0284c7' : '#94a3b8'} seg={20} />
          ))}
          {[-2.65, -1.75].map((x, i) => (
            <Tube key={i} pts={[[x, -1.45, 0.35], [x, 1.55, 0.35]]} r={0.04} c="#cbd5e1" seg={20} />
          ))}
          {[1.7, 2.55, 3.4].map((x, i) => (
            <Bar key={i} p={[x, -1.7, 0.2]} h={[2.2, 2.9, 1.8][i]} c={['#22c55e', '#f59e0b', '#db2777'][i]} w={0.5} />
          ))}
          <Animal p={[2.55, 2.15, 0.5]} c="#cbd5e1" belly="#ffffff" s={0.55} ears />
        </Part>
        <Tag show={stage === 3} p={[-1.85, 2.45, 0.4]} tone="sky">Bảng số liệu gốc thật</Tag>
        <Tag show={stage === 3} p={[2.55, -2.55, 0.4]} tone="emerald">Biểu đồ · trung bình</Tag>
        <Tag show={stage === 3} p={[-1.85, -2.55, 0.4]} tone="rose">Nêu sai số, không sửa số cho đẹp</Tag>
      </group>

      <Label id="o_mau" p={[3.9, 1.9, 0.4]} anchor={[3.65, -1.2, 0.4]} onlySelected />
      <Label id="mat_do" p={[-3.9, 2.35, 0.4]} anchor={[-3.2, 0.6, 0.4]} onlySelected />
      <Label id="bat_danh_dau" p={[3.9, 2.35, 0.4]} anchor={[3.55, -1.0, 0.4]} onlySelected />
      <Label id="bao_cao" p={[3.9, 0.2, 0.4]} anchor={[3.4, -0.4, 0.4]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m25_population_lab',
  titleVi: 'Thực hành đặc trưng quần thể',
  titleEn: 'Measuring Population Characteristics',
  source: 'SGK Sinh học 12 KNTT – Bài 25',
  parts,
  stages: [
    { titleVi: 'Đặt ô mẫu ngẫu nhiên', titleEn: 'Random quadrats', descVi: 'Lặp lại nhiều ô, đếm cá thể loài ít di chuyển.', descEn: 'Count organisms in repeated quadrats.' },
    { titleVi: 'Tính mật độ', titleEn: 'Calculating density', descVi: 'Mật độ bằng số cá thể chia diện tích khảo sát.', descEn: 'Density from counts and sampled area.' },
    { titleVi: 'Bắt – đánh dấu – bắt lại', titleEn: 'Mark–recapture', descVi: 'Ước lượng quần thể động vật di chuyển bằng N ≈ M × C / R.', descEn: 'Estimate mobile animal populations.' },
    { titleVi: 'Báo cáo và sai số', titleEn: 'Reporting and error', descVi: 'Số liệu thật, trung bình, biểu đồ và nhận xét sai số.', descEn: 'Honest data with means and errors.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
