import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Tag, Arrow, kf } from '../engine';
import { OrgBall, V3 } from './b11_shared';

/** Bài 14 Sinh 12 – Thực hành quan sát đột biến NST: kính hiển vi, tiêu bản kì giữa, so sánh karyotype, báo cáo. */
const parts: ModelDef['parts'] = [
  { id: 'kinh_hien_vi', nameVi: 'Kính hiển vi và tiêu bản', nameEn: 'Microscope and slide', ipa: '/ˈmaɪkrəskəʊp/', color: '#0284c7', stages: [0], descVi: 'Quan sát từ vật kính nhỏ đến lớn; ở vật kính lớn chỉ chỉnh ốc vi cấp để tránh vỡ tiêu bản.', descEn: 'Start at low magnification; use only fine focus at high power.' },
  { id: 'ki_giua', nameVi: 'NST ở kì giữa nguyên phân', nameEn: 'Metaphase chromosomes', ipa: '/ˈmetəfeɪz/', color: '#7c3aed', stages: [1], descVi: 'NST co xoắn cực đại, gồm hai chromatid chị em dính ở tâm động – giai đoạn đếm và nhận diện NST rõ nhất.', descEn: 'Chromosomes are most condensed at metaphase, ideal for counting.' },
  { id: 'so_sanh', nameVi: 'So sánh karyotype bình thường – đột biến', nameEn: 'Comparing normal and mutant karyotypes', ipa: '/ˈkæriətaɪp/', color: '#dc2626', stages: [2], descVi: 'Karyotype bình thường 46 NST; Down thừa NST 21, Turner 45 XO; mất đoạn làm NST ngắn, lặp đoạn làm NST dài.', descEn: 'Normal karyotype has 46 chromosomes; Down, Turner and structural changes differ visibly.' },
  { id: 'bao_cao', nameVi: 'Ghi chép và báo cáo thực hành', nameEn: 'Recording and laboratory report', ipa: '/ləˈbɒrətri rɪˈpɔːt/', color: '#16a34a', stages: [3], descVi: 'Vẽ tế bào quan sát, ghi số NST đếm được ở nhiều tế bào và kết luận trung thực theo số liệu thật.', descEn: 'Draw cells, record counts from many cells and conclude honestly.' },
];

const MiniChr: React.FC<{ p: V3; c: string; s?: number; tilt?: number }> = ({ p, c, s = 1, tilt = 0 }) => (
  <group position={p} scale={s} rotation={[0, 0, tilt]}>
    <Tube pts={[[-0.12, 0.85, 0], [-0.04, 0.15, 0.03], [-0.1, -0.85, 0]]} r={0.13} c={c} seg={30} />
    <Tube pts={[[0.12, 0.85, 0], [0.04, 0.15, -0.03], [0.1, -0.85, 0]]} r={0.13} c={c} seg={30} />
    <Ball p={[0, 0.15, 0.08]} r={0.15} c="#fef3c7" />
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => Math.max(0.001, kf(t, [0, 1, 2, 3].map(j => (j === i ? 1 : 0.001))));
  // t 0->1: phóng to từ kính hiển vi vào tiêu bản (cùng đối tượng, nội suy)
  const zoom = kf(t, [0.55, 1, 1, 1]);
  const cellPos: [number, number][] = [
    [-2.6, 1.15], [-0.9, 1.5], [0.85, 1.2], [2.55, 1.45],
    [-3.15, -0.45], [-1.35, -0.75], [0.45, -0.5], [2.2, -0.8], [3.5, -0.35],
    [-2.2, -2.0], [-0.35, -2.15], [1.5, -2.0],
  ];
  const chrColors = ['#7c3aed', '#0284c7', '#db2777', '#f59e0b', '#16a34a', '#0d9488'];
  return (
    <group>
      {/* Mốc 0: kính hiển vi */}
      <group scale={w(0)} position={[-0.6, 0.25, 0]}>
        <Part id="kinh_hien_vi">
          {/* thân kính */}
          <Tube pts={[[-1.15, -2.05, 0], [-0.55, -2.05, 0.1], [0.75, -2.05, 0]]} r={0.24} c="#334155" seg={30} />
          <Tube pts={[[-0.85, -2.0, 0], [-0.95, -0.2, 0], [-0.55, 1.15, 0.05]]} r={0.2} c="#475569" seg={40} />
          {/* ống kính nghiêng */}
          <Tube pts={[[-0.45, 1.35, 0.05], [0.35, 0.35, 0.15], [0.95, -0.45, 0.2]]} r={0.3} c="#0284c7" seg={40} />
          <Ball p={[-0.55, 1.5, 0.1]} r={0.34} c="#0c4a6e" />
          <Ball p={[1.05, -0.6, 0.25]} r={0.26} c="#38bdf8" />
          {/* mâm vật kính */}
          <OrgBall p={[1.25, -0.95, 0.2]} r={0.42} c="#f59e0b" s={[1.25, 0.55, 1]} amp={0.01} />
          <Tube pts={[[1.45, -1.1, 0.25], [1.6, -1.5, 0.3]]} r={0.11} c="#334155" seg={16} />
          {/* bàn kính + tiêu bản */}
          <OrgBall p={[1.35, -1.72, 0.15]} r={0.55} c="#64748b" s={[2.1, 0.28, 1.15]} amp={0.005} />
          <OrgBall p={[1.55, -1.5, 0.3]} r={0.3} c="#bae6fd" o={0.85} s={[2.2, 0.22, 1]} amp={0.005} />
          <Ball p={[1.55, -1.42, 0.42]} r={0.13} c="#7c3aed" />
          {/* đèn + ốc chỉnh */}
          <Ball p={[1.55, -2.05, 0.3]} r={0.2} c="#fde68a" />
          <Ball p={[-0.95, -0.55, 0.38]} r={0.24} c="#f59e0b" />
          <Ball p={[-0.95, -1.05, 0.38]} r={0.17} c="#fbbf24" />
        </Part>
        <Tag show={stage === 0} p={[-0.55, 2.25, 0.3]} tone="sky">Thị kính</Tag>
        <Tag show={stage === 0} p={[2.15, -0.75, 0.4]} tone="amber">Vật kính</Tag>
        <Tag show={stage === 0} p={[2.6, -1.75, 0.4]} tone="slate">Tiêu bản NST</Tag>
        <Tag show={stage === 0} p={[-2.35, -0.8, 0.4]} tone="amber">Ốc vi cấp</Tag>
        <Tag show={stage === 0} p={[0.2, -2.85, 0.3]} tone="emerald">Quan sát: vật kính nhỏ → lớn</Tag>
      </group>

      {/* Mốc 1: trường kính tế bào kì giữa */}
      <group scale={Math.max(0.001, kf(t, [0.001, 1, 0.001, 0.001])) * zoom} position={[0, 0.3, 0]}>
        <OrgBall p={[0, 0, -0.5]} r={1} c="#ede9fe" o={0.55} s={[4.3, 2.9, 0.3]} amp={0.006} />
        <Part id="ki_giua">
          {cellPos.map(([x, y], i) => (
            <group key={i} position={[x, y, 0.1]}>
              <OrgBall r={0.62} c="#fef9c3" o={0.65} amp={0.02} />
              {[0, 1, 2, 3].map(j => (
                <MiniChr key={j} p={[-0.3 + (j % 2) * 0.6, 0.22 - Math.floor(j / 2) * 0.48, 0.35]} c={chrColors[(i + j) % 6]} s={0.3} tilt={(j - 1.5) * 0.35} />
              ))}
            </group>
          ))}
          {/* tế bào đích khoanh đỏ */}
          <Tube pts={Array.from({ length: 33 }, (_, i) => {
            const a = (i / 32) * Math.PI * 2;
            return [0.45 + Math.cos(a) * 0.85, -0.5 + Math.sin(a) * 0.85, 0.55] as V3;
          })} r={0.045} c="#dc2626" seg={80} />
        </Part>
        <Tag show={stage === 1} p={[0.45, 0.75, 0.5]} tone="rose">Tế bào kì giữa: đếm NST</Tag>
        <Tag show={stage === 1} p={[-2.7, 2.55, 0.3]} tone="slate">NST co xoắn cực đại</Tag>
      </group>

      {/* Mốc 2: so sánh karyotype */}
      <group scale={w(2)} position={[0, 0.35, 0]}>
        <OrgBall p={[-2.15, 0.3, -0.45]} r={1} c="#dbeafe" o={0.6} s={[2.05, 1.8, 0.3]} amp={0.008} />
        <OrgBall p={[2.15, 0.3, -0.45]} r={1} c="#fce7f3" o={0.6} s={[2.05, 1.8, 0.3]} amp={0.008} />
        <Part id="so_sanh">
          {Array.from({ length: 8 }, (_, i) => (
            <MiniChr key={`n${i}`} p={[-3.55 + (i % 4) * 0.95, 1.05 - Math.floor(i / 4) * 1.5, 0.1]} c={chrColors[i % 6]} s={0.72} />
          ))}
          {Array.from({ length: 5 }, (_, i) => (
            <MiniChr key={`m${i}`} p={[0.75 + (i % 4) * 0.95, 1.05 - Math.floor(i / 4) * 1.5, 0.1]} c={chrColors[i % 6]} s={i === 4 ? 0.5 : 0.72} />
          ))}
          {/* Thừa NST 21: đủ 3 chiếc cùng nhóm, khoanh đỏ cả ba */}
          {([1.85, 2.5, 3.15] as const).map((x, i) => (
            <MiniChr key={x} p={[x, -0.45, 0.2]} c={['#dc2626', '#ef4444', '#b91c1c'][i]} s={0.62} />
          ))}
          <Tube pts={Array.from({ length: 33 }, (_, i) => {
            const a = (i / 32) * Math.PI * 2;
            return [2.5 + Math.cos(a) * 0.98, -0.45 + Math.sin(a) * 0.75, 0.4] as V3;
          })} r={0.04} c="#dc2626" seg={80} />
        </Part>
        <Tag show={stage === 2} p={[-2.15, 2.35, 0.3]} tone="sky">Bình thường: 46 NST</Tag>
        <Tag show={stage === 2} p={[2.15, 2.35, 0.3]} tone="rose">Đột biến: thừa NST 21</Tag>
        <Tag show={stage === 2} p={[0.75, -1.75, 0.4]} tone="amber">NST ngắn: mất đoạn</Tag>
        <Tag show={stage === 2} p={[2.5, -1.75, 0.4]} tone="rose">3 chiếc NST 21</Tag>
      </group>

      {/* Mốc 3: báo cáo */}
      <group scale={w(3)} position={[0, 0.3, 0]}>
        <Part id="bao_cao">
          {/* tờ báo cáo */}
          <OrgBall p={[-1.7, 0.15, -0.2]} r={1} c="#f8fafc" s={[1.75, 2.25, 0.16]} amp={0.004} />
          {[1.55, 1.05, 0.55, -0.85, -1.3].map((y, i) => (
            <Tube key={i} pts={[[-3.05, y, 0.12], [-0.55 - (i % 2) * 0.5, y, 0.12]]} r={0.045} c={i === 0 ? '#0284c7' : '#94a3b8'} seg={20} />
          ))}
          {/* hình vẽ tế bào trong báo cáo */}
          <group position={[-1.8, -0.25, 0.2]}>
            <Tube pts={Array.from({ length: 33 }, (_, i) => {
              const a = (i / 32) * Math.PI * 2;
              return [Math.cos(a) * 0.52, Math.sin(a) * 0.52, 0.1] as V3;
            })} r={0.04} c="#7c3aed" seg={70} />
            {[0, 1, 2, 3].map(j => (
              <MiniChr key={j} p={[-0.24 + (j % 2) * 0.48, 0.18 - Math.floor(j / 2) * 0.4, 0.18]} c={chrColors[j]} s={0.26} tilt={(j - 1.5) * 0.3} />
            ))}
          </group>
          {/* bút */}
          <Tube pts={[[0.75, 1.5, 0.35], [1.75, -0.15, 0.4]]} r={0.11} c="#f59e0b" seg={24} />
          <Ball p={[1.85, -0.3, 0.42]} r={0.13} c="#334155" />
          {/* bảng đếm nhiều tế bào */}
          {[0, 1, 2].map(i => (
            <group key={i} position={[2.85, 1.25 - i * 1.15, 0.1]}>
              <OrgBall r={0.48} c={i === 1 ? '#fce7f3' : '#dcfce7'} o={0.85} amp={0.02} />
              <MiniChr p={[-0.16, 0, 0.35]} c="#7c3aed" s={0.34} />
              <MiniChr p={[0.18, 0, 0.35]} c={i === 1 ? '#dc2626' : '#0284c7'} s={0.34} />
            </group>
          ))}
        </Part>
        <Arrow a={[2.25, 0.1, 0.35]} b={[0.35, -0.25, 0.35]} c="#16a34a" r={0.04} />
        <Tag show={stage === 3} p={[-1.7, 2.75, 0.3]} tone="sky">Báo cáo thực hành</Tag>
        <Tag show={stage === 3} p={[2.85, 2.25, 0.3]} tone="emerald">Đếm nhiều tế bào</Tag>
        <Tag show={stage === 3} p={[0.4, -2.35, 0.3]} tone="slate">Kết luận trung thực theo số liệu</Tag>
      </group>

      <Label id="kinh_hien_vi" p={[-3.9, 1.9, 0.3]} anchor={[-1.2, 1.2, 0.2]} onlySelected />
      <Label id="ki_giua" p={[3.55, -2.3, 0.4]} anchor={[1.3, -0.9, 0.4]} />
      <Label id="so_sanh" p={[0, -2.65, 0.3]} anchor={[0, -1.9, 0.3]} />
      <Label id="bao_cao" p={[-3.8, -2.2, 0.3]} anchor={[-2.6, -1.6, 0.2]} onlySelected />
      {stage === 2 && <Tag p={[-2.15, -1.75, 0.4]} tone="slate">23 cặp NST</Tag>}
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m14_chromosome_mutation_lab',
  titleVi: 'Thực hành quan sát đột biến nhiễm sắc thể',
  titleEn: 'Practical: Observing Chromosomal Mutations',
  source: 'SGK Sinh học 12 KNTT – Bài 14',
  parts,
  stages: [
    { titleVi: 'Chuẩn bị kính hiển vi và tiêu bản', titleEn: 'Microscope and slide', descVi: 'Quan sát từ vật kính nhỏ đến lớn, chỉ chỉnh ốc vi cấp ở vật kính lớn.', descEn: 'Start at low magnification and use fine focus at high power.' },
    { titleVi: 'Quan sát NST ở kì giữa', titleEn: 'Metaphase chromosomes', descVi: 'Tìm tế bào kì giữa, NST co xoắn cực đại, đếm số lượng và nhận diện hình thái NST.', descEn: 'Find metaphase cells and count the condensed chromosomes.' },
    { titleVi: 'So sánh karyotype', titleEn: 'Comparing karyotypes', descVi: 'Đối chiếu với karyotype bình thường 46 NST để nhận diện thừa NST 21, mất đoạn, lặp đoạn.', descEn: 'Compare with the normal 46-chromosome karyotype to identify mutations.' },
    { titleVi: 'Ghi chép và báo cáo', titleEn: 'Recording and report', descVi: 'Vẽ tế bào, ghi số NST ở nhiều tế bào, kết luận trung thực và bảo quản kính, tiêu bản.', descEn: 'Draw cells, record counts and write an honest laboratory report.' },
  ],
  Scene,
  camera: [0, 0.15, 10.8],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  transitionSec: 4,
  sceneCuts: [1, 2],
};
export default def;
