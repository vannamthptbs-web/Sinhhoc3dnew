import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Tag, Arrow, Rod, kf } from '../engine';
import { OrgBall, V3 } from './b11_shared';

const Plant: React.FC<{ p: V3; s?: number; leaf?: string; pot?: boolean; lean?: number }> = ({ p, s = 1, leaf = '#16a34a', pot = true, lean = 0 }) => (
  <group position={p} scale={s} rotation={[0, 0, lean]}>
    {pot && <OrgBall p={[0, -0.95, 0]} r={0.52} c="#b45309" s={[1.05, 0.72, 1.05]} amp={0.01} />}
    {pot && <OrgBall p={[0, -0.62, 0.05]} r={0.5} c="#78350f" s={[1, 0.28, 1]} amp={0.02} />}
    <Tube pts={[[0, -0.65, 0], [0.06, 0.1, 0.02], [0, 0.85, 0]]} r={0.07} c="#15803d" seg={24} />
    {[[-0.48, 0.25, 0.55], [0.48, 0.45, -0.55], [-0.42, 0.72, 0.5], [0.42, 0.92, -0.5], [0, 1.18, 0.15]].map(([x, y, rz], i) => (
      <OrgBall key={i} p={[x, y, 0.08]} r={0.42} c={i % 2 ? leaf : '#22c55e'} s={[1.25, 0.42, 0.62]} rot={[0, 0, rz]} amp={0.03} />
    ))}
  </group>
);
const Bird: React.FC<{ p: V3; s?: number; c?: string; beak?: number; flip?: boolean }> = ({ p, s = 1, c = '#0284c7', beak = 0.45, flip }) => (
  <group position={p} scale={[flip ? -s : s, s, s]}>
    <OrgBall r={0.55} c={c} s={[1.35, 0.92, 0.85]} amp={0.02} />
    <Ball p={[0.62, 0.38, 0.12]} r={0.34} c={c} />
    <Ball p={[0.78, 0.48, 0.4]} r={0.07} c="#0f172a" />
    <Tube pts={[[0.9, 0.34, 0.18], [0.9 + beak, 0.22, 0.18]]} r={0.11} c="#f59e0b" seg={16} />
    <OrgBall p={[-0.08, 0.08, 0.42]} r={0.42} c="#0ea5e9" s={[1.3, 0.55, 0.28]} rot={[0, 0, -0.35]} amp={0.02} />
    <OrgBall p={[-0.78, 0.18, 0]} r={0.34} c="#0369a1" s={[1.25, 0.38, 0.55]} rot={[0, 0, 0.45]} amp={0.02} />
    <Rod a={[-0.15, -0.48, 0.15]} b={[-0.15, -0.85, 0.15]} r={0.035} c="#f59e0b" />
    <Rod a={[0.2, -0.48, 0.15]} b={[0.2, -0.85, 0.15]} r={0.035} c="#f59e0b" />
  </group>
);
const Quad: React.FC<{ p: V3; s?: number; c?: string }> = ({ p, s = 1, c = '#f59e0b' }) => (
  <group position={p} scale={s}>
    <OrgBall r={0.58} c={c} s={[1.45, 0.92, 0.85]} amp={0.02} />
    <Ball p={[0.82, 0.32, 0.1]} r={0.36} c={c} />
    <Ball p={[1.08, 0.2, 0.32]} r={0.16} c="#fde68a" />
    <Ball p={[0.92, 0.45, 0.4]} r={0.06} c="#0f172a" />
    <OrgBall p={[0.68, 0.72, 0]} r={0.18} c="#b45309" s={[0.7, 1.15, 0.45]} amp={0.02} />
    {[[-0.55, 0.22], [-0.55, -0.22], [0.5, 0.22], [0.5, -0.22]].map(([x, z], i) => (
      <Tube key={i} pts={[[x, -0.42, z], [x, -0.95, z]]} r={0.11} c={c} seg={14} />
    ))}
    <Tube pts={[[-0.82, 0.25, 0], [-1.2, 0.62, 0.05]]} r={0.07} c="#b45309" seg={16} />
  </group>
);
const RingDNA: React.FC<{ p: V3; r?: number; c?: string }> = ({ p, r = 0.42, c = '#db2777' }) => (
  <group position={p}>
    <Tube pts={Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r, 0] as V3; })} r={0.045} c={c} closed seg={72} />
    {[0, 1, 2, 3, 4, 5].map(i => { const a = (i / 6) * Math.PI * 2; return <Ball key={i} p={[Math.cos(a) * r, Math.sin(a) * r, 0.06]} r={0.075} c={i % 2 ? '#f59e0b' : '#0284c7'} />; })}
  </group>
);
const Helix: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s} rotation={[0, 0, 0.25]}>
    {[0, Math.PI].map((ph, k) => (
      <Tube key={k} pts={Array.from({ length: 25 }, (_, i) => { const u = i / 24; return [Math.cos(u * Math.PI * 4 + ph) * 0.34, -1.15 + u * 2.3, Math.sin(u * Math.PI * 4 + ph) * 0.34] as V3; })} r={0.055} c={k ? '#0284c7' : '#db2777'} seg={72} />
    ))}
    {Array.from({ length: 9 }, (_, i) => { const u = i / 8; const a = u * Math.PI * 4; return <Rod key={i} a={[Math.cos(a) * 0.34, -1.15 + u * 2.3, Math.sin(a) * 0.34]} b={[-Math.cos(a) * 0.34, -1.15 + u * 2.3, -Math.sin(a) * 0.34]} r={0.032} c={i % 2 ? '#f59e0b' : '#16a34a'} />; })}
  </group>
);
const TreeBranch: React.FC<{ pts: V3[]; c?: string; r?: number }> = ({ pts, c = '#92400e', r = 0.09 }) => <Tube pts={pts} r={r} c={c} seg={36} />;

/** Bài 18 Sinh 12 – Di truyền quần thể, Hardy–Weinberg. */
const parts: ModelDef['parts'] = [
  { id: 'von_gene', nameVi: 'Vốn gene của quần thể', nameEn: 'Gene pool', ipa: '/dʒiːn puːl/', color: '#0284c7', stages: [0], descVi: 'Toàn bộ allele A, a của quần thể; tần số p, q với p + q = 1.', descEn: 'All alleles in the population; p + q = 1.' },
  { id: 'hardy', nameVi: 'Cân bằng Hardy–Weinberg', nameEn: 'Hardy–Weinberg equilibrium', ipa: '/ˈhɑːdi ˈwaɪnbɜːɡ/', color: '#16a34a', stages: [1], descVi: 'p²AA + 2pqAa + q²aa = 1 khi quần thể lớn, giao phối ngẫu nhiên, không nhân tố lệch.', descEn: 'p² + 2pq + q² = 1 at equilibrium.' },
  { id: 'nhan_to', nameVi: 'Nhân tố làm lệch cân bằng', nameEn: 'Factors changing frequencies', ipa: '/dʒəˈnetɪk drɪft/', color: '#dc2626', stages: [2], descVi: 'Đột biến, di nhập gene, CLTN, phiêu bạt đổi tần số allele; giao phối gần tăng đồng hợp.', descEn: 'Mutation, gene flow, selection and drift change allele frequencies.' },
  { id: 'y_nghia', nameVi: 'Ý nghĩa: người mang gene bệnh', nameEn: 'Carrier frequency', ipa: '/ˈkæriə/', color: '#f59e0b', stages: [3], descVi: 'Ước tính tần số allele bệnh và người mang gene dị hợp 2pq trong quần thể người.', descEn: 'Estimate disease allele and carrier frequencies.' },
];
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => Math.max(0.001, kf(t, [0, 1, 2, 3].map(j => (j === i ? 1 : 0.001))));
  // GĐ1: đúng 3 màu theo kiểu gene, khớp màu cột AA/Aa/aa ở GĐ2.
  // Hai chấm trên mỗi cá thể là cặp allele: chấm trắng = A, chấm đen = a.
  const genoColor = { AA: '#0284c7', Aa: '#16a34a', aa: '#dc2626' } as const;
  const pop: [number, number, keyof typeof genoColor][] = [
    [-3.2, 1.15, 'AA'], [-2.05, 1.45, 'Aa'], [-0.9, 1.1, 'AA'], [0.25, 1.5, 'Aa'], [1.4, 1.1, 'Aa'], [2.55, 1.45, 'AA'], [3.45, 1.05, 'aa'],
    [-2.7, -0.25, 'Aa'], [-1.5, -0.55, 'AA'], [-0.3, -0.2, 'Aa'], [0.9, -0.55, 'aa'], [2.05, -0.2, 'Aa'], [3.1, -0.55, 'Aa'],
    [-2.0, -1.75, 'aa'], [-0.7, -1.95, 'Aa'], [0.6, -1.7, 'AA'], [1.85, -1.95, 'aa'],
  ];
  return (
    <group>
      <group scale={w(0)} position={[0, 0.25, 0]}>
        <OrgBall p={[0, 0, -0.55]} r={1} c="#e0f2fe" o={0.6} s={[4.35, 2.75, 0.4]} amp={0.008} />
        <Part id="von_gene">
          {pop.map(([x, y, g], i) => (
            <group key={i}>
              <OrgBall p={[x, y, 0.15]} r={0.42} c={genoColor[g]} s={[0.95, 1.12, 0.8]} amp={0.025} />
              <Ball p={[x - 0.13, y + 0.12, 0.55]} r={0.11} c={g === 'aa' ? '#0f172a' : '#f8fafc'} />
              <Ball p={[x + 0.13, y + 0.12, 0.55]} r={0.11} c={g === 'AA' ? '#f8fafc' : '#0f172a'} />
            </group>
          ))}
        </Part>
        <Tag show={stage === 0} p={[-2.55, 2.75, 0.4]} tone="sky">Allele A (chấm trắng): tần số p</Tag>
        <Tag show={stage === 0} p={[0, 2.75, 0.4]} tone="slate">p + q = 1</Tag>
        <Tag show={stage === 0} p={[2.55, 2.75, 0.4]} tone="rose">Allele a (chấm đen): tần số q</Tag>
        <Tag show={stage === 0} p={[-2.7, -3.0, 0.4]} tone="sky">● AA – xanh dương</Tag>
        <Tag show={stage === 0} p={[0, -3.0, 0.4]} tone="emerald">● Aa – xanh lá</Tag>
        <Tag show={stage === 0} p={[2.7, -3.0, 0.4]} tone="rose">● aa – đỏ</Tag>
      </group>
      <group scale={w(1)} position={[0, 0.2, 0]}>
        <Part id="hardy">
          <OrgBall p={[-2.65, -0.75, 0]} r={0.85} c="#0284c7" s={[1.15, 1.9, 0.6]} amp={0.01} />
          <OrgBall p={[0, -0.35, 0]} r={0.85} c="#16a34a" s={[1.15, 2.35, 0.6]} amp={0.01} />
          <OrgBall p={[2.65, -1.45, 0]} r={0.85} c="#dc2626" s={[1.15, 1.05, 0.6]} amp={0.01} />
          <Ball p={[-2.65, 1.55, 0.35]} r={0.3} c="#bae6fd" /><Ball p={[0, 1.95, 0.35]} r={0.3} c="#bbf7d0" /><Ball p={[2.65, 0.05, 0.35]} r={0.3} c="#fecaca" />
        </Part>
        <Tag show={stage === 1} p={[-2.65, 2.35, 0.4]} tone="sky">AA: p²</Tag>
        <Tag show={stage === 1} p={[0, 2.75, 0.4]} tone="emerald">Aa: 2pq</Tag>
        <Tag show={stage === 1} p={[2.65, 0.85, 0.4]} tone="rose">aa: q²</Tag>
        <Tag show={stage === 1} p={[0, -3.0, 0.4]} tone="slate">p² + 2pq + q² = 1</Tag>
      </group>
      <group scale={w(2)} position={[0, 0.2, 0]}>
        <Part id="nhan_to">
          <Bird p={[-2.85, 1.15, 0]} s={0.95} c="#0284c7" beak={0.5} />
          <Bird p={[-0.95, 1.35, 0]} s={0.8} c="#f59e0b" beak={0.3} />
          <Bird p={[0.95, 1.15, 0]} s={0.95} c="#16a34a" beak={0.65} />
          <Bird p={[2.95, 1.35, 0]} s={0.75} c="#dc2626" beak={0.35} flip />
          {[-2.7, -1.35, 0, 1.35, 2.7].map((x, i) => <Ball key={i} p={[x, -1.55, 0.35]} r={0.34} c={['#7c3aed', '#0284c7', '#16a34a', '#f59e0b', '#db2777'][i]} />)}
        </Part>
        <Arrow a={[3.9, 2.35, 0.4]} b={[3.35, 1.75, 0.4]} c="#dc2626" />
        <Tag show={stage === 2} p={[-1.9, 2.75, 0.4]} tone="sky">CLTN giữ allele có lợi</Tag>
        <Tag show={stage === 2} p={[2.3, 2.75, 0.4]} tone="rose">Di nhập gene</Tag>
        <Tag show={stage === 2} p={[0, -2.65, 0.4]} tone="amber">Đột biến · phiêu bạt · giao phối gần</Tag>
      </group>
      <group scale={w(3)} position={[0, 0.2, 0]}>
        <Part id="y_nghia">
          {[-3.1, -1.85, -0.6, 0.65, 1.9, 3.1].map((x, i) => (
            <group key={i}><Ball p={[x, 0.95, 0.2]} r={0.4} c={i === 4 ? '#fda4af' : '#fde68a'} /><OrgBall p={[x, -0.15, 0.1]} r={0.58} c={i === 4 ? '#dc2626' : i % 2 ? '#16a34a' : '#0284c7'} s={[0.95, 1.3, 0.75]} amp={0.02} /></group>
          ))}
          <RingDNA p={[1.9, -0.15, 0.7]} r={0.28} />
        </Part>
        <Tag show={stage === 3} p={[-1.85, 2.15, 0.4]} tone="emerald">Aa: người mang gene, khoẻ</Tag>
        <Tag show={stage === 3} p={[1.9, 2.15, 0.4]} tone="rose">aa: biểu hiện bệnh</Tag>
        <Tag show={stage === 3} p={[0, -2.15, 0.4]} tone="amber">q² = 0,04 → q = 0,2 → Aa = 0,32</Tag>
      </group>
      <Label id="von_gene" p={[0, 3.15, 0.4]} anchor={[0, 2.2, 0.4]} onlySelected />
      <Label id="hardy" p={[3.8, -2.3, 0.4]} anchor={[3.1, -1.9, 0.4]} />
      <Label id="nhan_to" p={[-3.85, -0.6, 0.4]} anchor={[-3.3, 0.4, 0.4]} onlySelected />
      <Label id="y_nghia" p={[-3.8, -1.9, 0.4]} anchor={[-3.1, -0.8, 0.4]} onlySelected />
    </group>
  );
};
const def: ModelDef = {
  id: 'b12_m18_population_genetics', titleVi: 'Di truyền quần thể', titleEn: 'Population Genetics',
  source: 'SGK Sinh học 12 KNTT – Bài 18', parts,
  stages: [
    { titleVi: 'Vốn gene, tần số allele', titleEn: 'Gene pool', descVi: 'p là tần số A, q là tần số a, p + q = 1.', descEn: 'Allele frequencies p and q sum to one.' },
    { titleVi: 'Cân bằng Hardy–Weinberg', titleEn: 'Hardy–Weinberg equilibrium', descVi: 'p²AA + 2pqAa + q²aa = 1 ở quần thể cân bằng.', descEn: 'Genotype frequencies at equilibrium.' },
    { titleVi: 'Nhân tố làm lệch cân bằng', titleEn: 'Changing frequencies', descVi: 'Đột biến, di nhập, CLTN, phiêu bạt, giao phối không ngẫu nhiên.', descEn: 'Factors that change allele frequencies.' },
    { titleVi: 'Ước tính người mang gene', titleEn: 'Carrier frequency', descVi: 'Từ q² tính q, p và tần số dị hợp 2pq.', descEn: 'Estimate carrier frequency 2pq.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
