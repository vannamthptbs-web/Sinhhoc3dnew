import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Caps, Damp, kf } from '../engine';
import { OrgBall, Sun } from './b11_shared';

const parts: ModelDef['parts'] = [
  { id: 'growth', nameVi: 'Sinh trưởng', nameEn: 'Growth', ipa: '/ɡrəʊθ/', color: '#16a34a', stages: [0], descVi: 'Tăng kích thước, khối lượng do tăng số lượng và kích thước tế bào.', descEn: 'Increase in size and mass from more and larger cells.' },
  { id: 'development', nameVi: 'Phát triển', nameEn: 'Development', ipa: '/dɪˈveləpmənt/', color: '#db2777', stages: [0, 2], descVi: 'Biến đổi cấu trúc, chức năng trong vòng đời: biệt hoá, tạo cơ quan, chuyển giai đoạn.', descEn: 'Changes in structure and function throughout the life cycle.' },
  { id: 'cell_division', nameVi: 'Phân chia tế bào', nameEn: 'Cell division', ipa: '/sel dɪˈvɪʒn/', color: '#0284c7', stages: [1], descVi: 'Nguyên phân làm tăng số lượng tế bào, nền tảng của sinh trưởng.', descEn: 'Mitosis increases cell number.' },
  { id: 'differentiation', nameVi: 'Biệt hoá tế bào', nameEn: 'Cell differentiation', ipa: '/sel ˌdɪfəˌrenʃiˈeɪʃn/', color: '#7c3aed', stages: [1], descVi: 'Tế bào con chuyên hoá cấu trúc, chức năng thành mô, cơ quan khác nhau.', descEn: 'Cells become specialised into different tissues and organs.' },
  { id: 'cell_death', nameVi: 'Chết tế bào theo chương trình', nameEn: 'Programmed cell death', ipa: '/ˈprəʊɡræmd sel deθ/', color: '#ea580c', stages: [1], descVi: 'Loại bỏ tế bào thừa, tạo hình cơ quan, ví dụ đuôi nòng nọc tiêu biến.', descEn: 'Controlled cell death shapes organs and removes unwanted cells.' },
  { id: 'life_cycle', nameVi: 'Vòng đời', nameEn: 'Life cycle', ipa: '/laɪf ˈsaɪkl/', color: '#0d9488', stages: [2], descVi: 'Các giai đoạn nối tiếp từ hạt, hợp tử đến trưởng thành, sinh sản, già, chết.', descEn: 'Stages from seed or zygote to maturity, reproduction, ageing and death.' },
  { id: 'hormone_gene', nameVi: 'Gene và hormone', nameEn: 'Genes and hormones', ipa: '/dʒiːnz ənd ˈhɔːməʊnz/', color: '#c026d3', stages: [3], descVi: 'Gene quy định giới hạn, hormone điều hoà nhịp sinh trưởng, chuyển giai đoạn.', descEn: 'Genes set limits and hormones regulate timing.' },
  { id: 'environment', nameVi: 'Dinh dưỡng, môi trường', nameEn: 'Nutrition and environment', ipa: '/njuˈtrɪʃn/', color: '#f59e0b', stages: [3], descVi: 'Dinh dưỡng, ánh sáng, nhiệt độ, nước ảnh hưởng tốc độ, chất lượng sinh trưởng, phát triển.', descEn: 'Nutrition, light, temperature and water modify growth and development.' },
];

const Leaf: React.FC<{ p: [number, number, number]; rot?: number; s?: number; c?: string }> = ({ p, rot = 0, s = 1, c = '#22c55e' }) => (
  <group position={p} scale={s} rotation={[0, 0, rot]}>
    <OrgBall r={0.5} c={c} s={[1.7, 0.6, 0.35]} />
    <Tube pts={[[-0.8, 0, 0.16], [0, 0.04, 0.18], [0.85, 0.08, 0.14]]} r={0.03} c="#15803d" seg={28} />
  </group>
);
const Plant: React.FC<{ x: number; h: number; flower?: boolean }> = ({ x, h, flower }) => (
  <group>
    <OrgBall p={[x, -2.45, 0]} r={0.55} c="#92400e" s={[1.3, 0.45, 0.85]} amp={0.05} />
    <Tube pts={[[x, -2.25, 0.1], [x + 0.08, -2.25 + h * 0.55, 0.15], [x, -2.25 + h, 0.2]]} r={0.09} c="#15803d" seg={40} />
    <Leaf p={[x - 0.55, -2.25 + h * 0.62, 0.15]} rot={0.55} s={0.75 + h * 0.12} />
    <Leaf p={[x + 0.58, -2.25 + h * 0.82, 0.15]} rot={-0.45} s={0.75 + h * 0.12} />
    {flower ? (
      <group position={[x, -2.05 + h, 0.4]}>
        {[0, 1, 2, 3, 4].map(i => <Ball key={i} p={[Math.cos(i * 1.257) * 0.3, Math.sin(i * 1.257) * 0.3, 0]} r={0.2} c="#f472b6" />)}
        <Ball r={0.2} c="#f59e0b" />
      </group>
    ) : <Ball p={[x, -2.12 + h, 0.35]} r={0.2} c="#4ade80" />}
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <OrgBall p={[0, -2.7, -0.2]} r={0.65} c="#a16207" s={[5.2, 0.55, 0.9]} amp={0.05} />
        <Part id="growth">
          <Plant x={-3.15} h={1.15} /><Plant x={-1.55} h={2.15} /><Plant x={0.15} h={3.15} />
          <Arrow a={[-3.15, -0.75, 0.55]} b={[-3.15, -0.15, 0.55]} c="#16a34a" r={0.045} />
          <Arrow a={[0.15, 0.35, 0.55]} b={[0.15, 1.15, 0.55]} c="#16a34a" r={0.045} />
          <Tag show={stage === 0} p={[-1.55, 1.65, 0]} tone="emerald">Cao hơn · nặng hơn · nhiều tế bào hơn</Tag>
        </Part>
        <Part id="development">
          <Plant x={2.35} h={3.35} flower />
          <OrgBall p={[3.35, -1.55, 0.35]} r={0.42} c="#f97316" s={[1, 1.15, 0.85]} />
          <Leaf p={[3.35, -0.95, 0.4]} rot={0.5} s={0.55} />
          <Tag show={stage === 0} p={[2.65, 2.45, 0]} tone="rose">Ra hoa · kết quả: chức năng mới</Tag>
        </Part>
        <Sun p={[-3.55, 2.45, 0]} target={[-1.2, 0.6, 0]} />
      </Damp>

      <Damp exact s={w(1)}>
        <Part id="cell_division">
          {[[-3.15, 0.75, 0.55], [-2.15, 1.35, 0.48], [-1.15, 0.75, 0.55], [-2.15, 0.05, 0.5]].map(([x, y, r], i) => (
            <group key={i}><OrgBall p={[x, y, 0.1]} r={r} c={i % 2 ? '#7dd3fc' : '#38bdf8'} o={0.82} amp={0.02} /><Ball p={[x, y, 0.55]} r={r * 0.42} c="#0369a1" /></group>
          ))}
          <Arrow a={[-3.15, -0.55, 0.55]} b={[-2.25, -0.05, 0.55]} c="#0284c7" r={0.045} />
          <Tag show={stage === 1} p={[-2.15, 2.55, 0]} tone="sky">1 tế bào → nhiều tế bào</Tag>
        </Part>
        <Part id="differentiation">
          <Tube pts={[[0.15, -2.2, 0.2], [0.35, -0.7, 0.25], [0.25, 0.9, 0.3]]} r={0.13} c="#b45309" seg={40} />
          <Leaf p={[-0.35, 0.75, 0.2]} rot={0.6} /><Leaf p={[0.95, 1.15, 0.2]} rot={-0.45} />
          {[[-0.25, -1.35, '#f472b6'], [0.75, -1.15, '#a78bfa'], [0.2, -0.35, '#fbbf24']].map(([x, y, c], i) => <Ball key={i} p={[x as number, y as number, 0.55]} r={0.24} c={c as string} />)}
          <Tag show={stage === 1} p={[0.35, 2.35, 0]} tone="slate">Cùng gene → mô, cơ quan khác nhau</Tag>
        </Part>
        <Part id="cell_death">
          <OrgBall p={[2.65, 0.55, 0.2]} r={0.78} c="#4ade80" s={[1.15, 0.9, 0.8]} />
          <Ball p={[2.35, 0.9, 0.85]} r={0.13} c="#14532d" /><Ball p={[2.95, 0.9, 0.85]} r={0.13} c="#14532d" />
          <Tube pts={[[3.3, 0.25, 0.3], [3.85, -0.45, 0.3], [3.55, -1.25, 0.3]]} r={0.13} c="#86efac" seg={36} />
          {[[-0.7], [-1.15], [-1.6]].map(([y], i) => <Ball key={i} p={[3.55 + i * 0.18, y, 0.6]} r={0.13 - i * 0.025} c="#ea580c" />)}
          <Caps p={[2.15, -1.15, 0.35]} len={0.55} r={0.16} c="#22c55e" rot={[0, 0, 0.8]} />
          <Caps p={[3.15, -1.15, 0.35]} len={0.55} r={0.16} c="#22c55e" rot={[0, 0, -0.8]} />
          <Tag show={stage === 1} p={[2.75, -2.25, 0]} tone="amber">Đuôi nòng nọc tiêu biến</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(2)}>
        <Part id="life_cycle">
          <OrgBall p={[-3.55, -0.95, 0.2]} r={0.46} c="#fde68a" s={[0.85, 1.2, 0.8]} />
          <Tube pts={[[-3.55, -0.4, 0.35], [-3.42, 0.3, 0.4]]} r={0.07} c="#16a34a" seg={24} />
          <Leaf p={[-3.88, 0.48, 0.3]} rot={0.6} s={0.58} /><Leaf p={[-3.12, 0.58, 0.3]} rot={-0.5} s={0.58} />
          <Arrow a={[-2.9, -0.35, 0.55]} b={[-2.45, -0.35, 0.55]} c="#0d9488" r={0.045} />
          <Plant x={-1.8} h={2.3} />
          <Arrow a={[-1.05, -0.35, 0.55]} b={[-0.6, -0.35, 0.55]} c="#0d9488" r={0.045} />
          <Plant x={0.05} h={3.3} flower />
          <Arrow a={[0.8, -0.35, 0.55]} b={[1.25, -0.35, 0.55]} c="#0d9488" r={0.045} />
          <OrgBall p={[1.8, -1.3, 0.25]} r={0.46} c="#f97316" s={[1, 1.15, 0.85]} />
          <Leaf p={[1.8, -0.68, 0.35]} rot={0.45} s={0.55} c="#d97706" />
          <Arrow a={[2.35, -0.35, 0.55]} b={[2.8, -0.35, 0.55]} c="#0d9488" r={0.045} />
          {/* Cây già khô héo cuối vòng đời: thân nâu cong, cành trơ, lá vàng rũ và rụng */}
          <OrgBall p={[3.45, -2.45, 0]} r={0.55} c="#78716c" s={[1.3, 0.45, 0.85]} amp={0.05} />
          <Tube pts={[[3.45, -2.3, 0.15], [3.32, -1.25, 0.2], [3.5, -0.25, 0.25]]} r={0.11} c="#78350f" seg={40} />
          <Tube pts={[[3.42, -0.85, 0.22], [2.95, -0.25, 0.28], [2.78, 0.35, 0.3]]} r={0.06} c="#92400e" seg={32} />
          <Tube pts={[[3.48, -0.55, 0.24], [3.95, 0.05, 0.3], [4.05, 0.62, 0.3]]} r={0.06} c="#92400e" seg={32} />
          <Tube pts={[[3.5, -0.25, 0.25], [3.38, 0.5, 0.3], [3.55, 1.05, 0.3]]} r={0.055} c="#78350f" seg={32} />
          <Leaf p={[2.82, 0.18, 0.35]} rot={-1.15} s={0.5} c="#b45309" />
          <Leaf p={[4.0, 0.45, 0.35]} rot={-1.9} s={0.48} c="#d97706" />
          <Leaf p={[3.62, 0.92, 0.35]} rot={-1.35} s={0.45} c="#a16207" />
          <Leaf p={[3.05, -2.25, 0.45]} rot={0.15} s={0.5} c="#b45309" />
          <Leaf p={[3.85, -2.3, 0.45]} rot={-0.2} s={0.45} c="#d97706" />
          <Tag show={stage === 2} p={[-3.55, -2.05, 0]} tone="amber">Hạt · nảy mầm</Tag>
          <Tag show={stage === 2} p={[-1.8, 0.95, 0]} tone="emerald">Sinh dưỡng</Tag>
          <Tag show={stage === 2} p={[0.05, 2.35, 0]} tone="rose">Ra hoa</Tag>
          <Tag show={stage === 2} p={[1.8, -2.35, 0]} tone="slate">Quả · hạt</Tag>
          <Tag show={stage === 2} p={[3.45, 1.7, 0]} tone="amber">Già · khô héo · chết</Tag>
        </Part>
        <Part id="development">
          <Flow path={[[-3.4, 1.35, 0.55], [-1.5, 2.0, 0.55], [0.6, 2.0, 0.55], [3.3, 1.25, 0.55]]} n={6} c="#db2777" r={0.065} speed={0.35} />
        </Part>
      </Damp>

      <Damp exact s={w(3)}>
        <Plant x={0} h={3.4} flower />
        <Part id="hormone_gene">
          <Tube pts={[[-0.55, 0.65, 0.55], [-0.95, 1.45, 0.6], [-0.55, 2.2, 0.6], [0.25, 2.2, 0.6], [0.6, 1.45, 0.6], [0.2, 0.7, 0.55]]} r={0.055} c="#c026d3" seg={64} />
          <Tube pts={[[0.25, 0.65, 0.55], [-0.2, 1.45, 0.6], [0.25, 2.2, 0.6]]} r={0.04} c="#f472b6" seg={40} />
          {[[-3.25, 1.75], [-2.7, 2.15], [-3.55, 1.05]].map(([x, y], i) => <Ball key={i} p={[x, y, 0.55]} r={0.24} c="#c026d3" />)}
          <Flow path={[[-2.9, 1.55, 0.6], [-1.8, 1.25, 0.6], [-0.75, 0.95, 0.6]]} n={3} c="#c026d3" r={0.065} speed={0.45} />
          <Tag show={stage === 3} p={[-2.85, -0.15, 0]} tone="rose">Gene: giới hạn · Hormone: nhịp</Tag>
        </Part>
        <Part id="environment">
          <Sun p={[3.55, 2.45, 0]} target={[0.8, 0.9, 0]} />
          <OrgBall p={[3.15, -1.85, 0.25]} r={0.62} c="#38bdf8" o={0.75} s={[1.35, 0.6, 0.8]} />
          <Flow path={[[2.85, -1.6, 0.6], [1.9, -1.85, 0.6], [0.95, -2.05, 0.55]]} n={3} c="#38bdf8" r={0.065} speed={0.45} />
          {[[-3.35, -1.85, '#f59e0b'], [-2.75, -2.2, '#84cc16'], [-3.7, -2.35, '#f97316']].map(([x, y, c], i) => <Ball key={i} p={[x as number, y as number, 0.55]} r={0.24} c={c as string} />)}
          <Tag show={stage === 3} p={[2.95, -2.75, 0]} tone="sky">Ánh sáng · nước · dinh dưỡng</Tag>
          <Tag show={stage === 3} p={[0, 2.8, 0]} tone="slate">Thiếu, thừa đều rối loạn phát triển</Tag>
        </Part>
      </Damp>

      <Label id="growth" p={[-1.65, 2.75, 0.4]} anchor={[-1.55, 0.35, 0.5]} />
      <Label id="development" p={[2.55, 3.0, 0.4]} anchor={[2.35, 1.35, 0.55]} onlySelected />
      <Label id="cell_division" p={[-2.2, 3.0, 0.4]} anchor={[-2.15, 1.35, 0.6]} />
      <Label id="differentiation" p={[0.35, 3.0, 0.4]} anchor={[0.25, 0.9, 0.6]} />
      <Label id="cell_death" p={[2.85, 2.15, 0.4]} anchor={[3.55, -0.8, 0.65]} />
      <Label id="life_cycle" p={[0, 3.0, 0.4]} anchor={[0.05, 1.3, 0.6]} />
      <Label id="hormone_gene" p={[-3.05, 2.85, 0.4]} anchor={[-3.1, 1.85, 0.65]} />
      <Label id="environment" p={[3.25, 0.55, 0.4]} anchor={[3.15, -1.75, 0.65]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m19_growth_development_overview',
  titleVi: 'Khái quát sinh trưởng và phát triển ở sinh vật',
  titleEn: 'Overview of Growth and Development in Organisms',
  source: 'SGK Sinh học 11 KNTT – Bài 19',
  parts,
  stages: [
    { titleVi: 'Sinh trưởng và phát triển', titleEn: 'Growth and development', descVi: 'Sinh trưởng là lớn lên về kích thước, khối lượng; phát triển là biến đổi cấu trúc, chức năng như ra hoa, kết quả.', descEn: 'Growth is increase in size and mass; development is change in structure and function.' },
    { titleVi: 'Cơ sở tế bào', titleEn: 'Cellular basis', descVi: 'Phân chia, kéo dài, biệt hoá tế bào và chết tế bào theo chương trình tạo nên cơ thể hoàn chỉnh.', descEn: 'Cell division, elongation, differentiation and programmed cell death build the organism.' },
    { titleVi: 'Vòng đời', titleEn: 'Life cycle', descVi: 'Hạt nảy mầm, sinh trưởng sinh dưỡng, ra hoa, kết quả, già và chết là các giai đoạn nối tiếp.', descEn: 'Germination, vegetative growth, flowering, fruiting, ageing and death follow in sequence.' },
    { titleVi: 'Điều hoà và yếu tố ảnh hưởng', titleEn: 'Regulation and influencing factors', descVi: 'Gene, hormone điều hoà bên trong; dinh dưỡng, ánh sáng, nhiệt độ, nước tác động từ môi trường.', descEn: 'Genes and hormones regulate internally; nutrition and environment act externally.' },
  ],
  Scene,
  camera: [0, 0.3, 9.8],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
};
export default def;
