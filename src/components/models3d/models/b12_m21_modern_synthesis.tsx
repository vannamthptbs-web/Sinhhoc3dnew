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

/** Bài 21 Sinh 12 – Học thuyết tiến hoá tổng hợp hiện đại. */
const parts: ModelDef['parts'] = [
  { id: 'nguon_bien_di', nameVi: 'Đột biến và biến dị tổ hợp', nameEn: 'Mutation and recombination', ipa: '/mjuːˈteɪʃn/', color: '#7c3aed', stages: [0], descVi: 'Đột biến tạo allele mới; biến dị tổ hợp tạo tổ hợp gene mới.', descEn: 'Mutation creates alleles; recombination creates genotypes.' },
  { id: 'nhan_to_th', nameVi: 'Các nhân tố tiến hoá', nameEn: 'Evolutionary factors', ipa: '/ˈnætʃrəl sɪˈlekʃn/', color: '#dc2626', stages: [1], descVi: 'Đột biến, di nhập gene, CLTN, phiêu bạt, giao phối không ngẫu nhiên; CLTN định hướng.', descEn: 'Selection is the directional factor.' },
  { id: 'tien_hoa_nho', nameVi: 'Tiến hoá nhỏ trong quần thể', nameEn: 'Microevolution', ipa: '/ˌmaɪkrəʊˌiːvəˈluːʃn/', color: '#0284c7', stages: [2], descVi: 'Tần số allele thay đổi qua thế hệ; quần thể là đơn vị tiến hoá.', descEn: 'Allele frequencies change over generations.' },
  { id: 'cach_li', nameVi: 'Cách li sinh sản – loài mới', nameEn: 'Reproductive isolation', ipa: '/ˌriːprəˈdʌktɪv ˌaɪsəˈleɪʃn/', color: '#16a34a', stages: [3], descVi: 'Cách li trước/sau hợp tử ngăn giao phối, hoàn thành hình thành loài.', descEn: 'Isolation completes speciation.' },
];
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => Math.max(0.001, kf(t, [0, 1, 2, 3].map(j => (j === i ? 1 : 0.001))));
  return (
    <group>
      <group scale={w(0)} position={[0, 0.2, 0]}>
        <Part id="nguon_bien_di">
          <Helix p={[-2.7, 0.35, 0]} s={1.1} />
          <Ball p={[-2.15, 1.15, 0.55]} r={0.24} c="#dc2626" />
          {[-0.55, 0.55, 1.65, 2.75].map((x, i) => (
            <group key={i}><OrgBall p={[x, 0.65 - (i % 2) * 1.25, 0.1]} r={0.52} c={['#0284c7', '#16a34a', '#f59e0b', '#db2777'][i]} s={[0.95, 1.15, 0.8]} amp={0.025} /><Ball p={[x - 0.14, 0.85 - (i % 2) * 1.25, 0.55]} r={0.12} c="#f8fafc" /><Ball p={[x + 0.14, 0.85 - (i % 2) * 1.25, 0.55]} r={0.12} c={i % 2 ? '#0f172a' : '#f8fafc'} /></group>
          ))}
        </Part>
        <Arrow a={[-1.75, 0.35, 0.4]} b={[-1.15, 0.35, 0.4]} c="#7c3aed" />
        <Tag show={stage === 0} p={[-2.7, 2.35, 0.4]} tone="rose">Đột biến: allele mới</Tag>
        <Tag show={stage === 0} p={[1.1, 2.35, 0.4]} tone="sky">Biến dị tổ hợp: kiểu gene mới</Tag>
        <Tag show={stage === 0} p={[0, -2.35, 0.4]} tone="slate">Thường biến không phải nguyên liệu tiến hoá</Tag>
      </group>
      <group scale={w(1)} position={[0, 0.2, 0]}>
        <Part id="nhan_to_th">
          <OrgBall p={[0, 0, -0.4]} r={1} c="#e0f2fe" o={0.55} s={[2.15, 1.95, 0.45]} amp={0.01} />
          {[-1.15, -0.4, 0.4, 1.15].map((x, i) => <Bird key={i} p={[x, 0.45 - (i % 2) * 0.95, 0.2]} s={0.72} c={['#0284c7', '#16a34a', '#f59e0b', '#db2777'][i]} beak={0.35 + i * 0.12} />)}
          <Bird p={[3.35, 1.55, 0.2]} s={0.78} c="#dc2626" beak={0.5} flip />
          <Ball p={[-3.35, 1.65, 0.35]} r={0.4} c="#7c3aed" />
          <Ball p={[-3.35, -1.55, 0.35]} r={0.4} c="#f59e0b" />
          <Ball p={[3.35, -1.55, 0.35]} r={0.4} c="#0d9488" />
        </Part>
        <Arrow a={[2.75, 1.25, 0.4]} b={[1.85, 0.85, 0.4]} c="#dc2626" />
        <Arrow a={[-2.85, 1.35, 0.4]} b={[-1.9, 0.85, 0.4]} c="#7c3aed" />
        <Tag show={stage === 1} p={[0, 2.65, 0.4]} tone="emerald">Quần thể: đơn vị tiến hoá</Tag>
        <Tag show={stage === 1} p={[-3.35, 2.45, 0.4]} tone="slate">Đột biến</Tag>
        <Tag show={stage === 1} p={[3.35, 2.45, 0.4]} tone="rose">Di nhập gene</Tag>
        <Tag show={stage === 1} p={[0, -2.75, 0.4]} tone="amber">CLTN định hướng · phiêu bạt ngẫu nhiên</Tag>
      </group>
      <group scale={w(2)} position={[0, 0.2, 0]}>
        <Part id="tien_hoa_nho">
          {[-3.0, -1.5, 0, 1.5, 3.0].map((x, gen) => (
            <group key={gen}>
              {[0, 1, 2, 3].map(i => <Ball key={i} p={[x - 0.32 + (i % 2) * 0.64, 0.85 - Math.floor(i / 2) * 0.72, 0.3]} r={0.27} c={i < gen ? '#16a34a' : '#94a3b8'} />)}
            </group>
          ))}
        </Part>
        {[-2.25, -0.75, 0.75, 2.25].map((x, i) => <Arrow key={i} a={[x - 0.28, 0.5, 0.45]} b={[x + 0.28, 0.5, 0.45]} c="#0284c7" r={0.032} />)}
        <Tag show={stage === 2} p={[-3.0, 2.0, 0.4]} tone="slate">Thế hệ đầu: allele xanh ít</Tag>
        <Tag show={stage === 2} p={[3.0, 2.0, 0.4]} tone="emerald">Sau nhiều thế hệ: allele xanh tăng</Tag>
        <Tag show={stage === 2} p={[0, -1.85, 0.4]} tone="sky">Tiến hoá nhỏ = tần số allele thay đổi</Tag>
      </group>
      <group scale={w(3)} position={[0, 0.15, 0]}>
        <OrgBall p={[-2.35, -1.75, -0.25]} r={0.85} c="#86efac" s={[1.85, 0.52, 0.85]} amp={0.02} />
        <OrgBall p={[2.35, -1.75, -0.25]} r={0.85} c="#fde68a" s={[1.85, 0.52, 0.85]} amp={0.02} />
        <OrgBall p={[0, -1.15, 0]} r={0.75} c="#38bdf8" o={0.75} s={[0.85, 1.55, 0.6]} amp={0.015} />
        <Part id="cach_li">
          <Bird p={[-2.85, -0.55, 0.2]} s={0.9} c="#0284c7" beak={0.32} />
          <Bird p={[-1.55, -0.35, 0.2]} s={0.82} c="#38bdf8" beak={0.38} />
          <Bird p={[1.55, -0.35, 0.2]} s={0.82} c="#f59e0b" beak={0.72} flip />
          <Bird p={[2.85, -0.55, 0.2]} s={0.9} c="#db2777" beak={0.8} flip />
          <Ball p={[-2.2, 1.35, 0.35]} r={0.34} c="#f59e0b" /><Ball p={[2.2, 1.35, 0.35]} r={0.34} c="#c4b5fd" />
        </Part>
        <Tag show={stage === 3} p={[-2.2, 2.35, 0.4]} tone="sky">Quần thể A: mùa sinh sản sớm</Tag>
        <Tag show={stage === 3} p={[2.2, 2.35, 0.4]} tone="rose">Quần thể B: mùa muộn, mỏ khác</Tag>
        <Tag show={stage === 3} p={[0, -2.85, 0.4]} tone="emerald">Cách li sinh sản → loài mới</Tag>
      </group>
      <Label id="nguon_bien_di" p={[-3.85, -1.9, 0.4]} anchor={[-3.1, -1.1, 0.4]} />
      <Label id="nhan_to_th" p={[3.85, 0.15, 0.4]} anchor={[3.35, -0.7, 0.4]} onlySelected />
      <Label id="tien_hoa_nho" p={[0, -2.85, 0.4]} anchor={[0, -1.2, 0.4]} onlySelected />
      <Label id="cach_li" p={[3.85, -2.35, 0.4]} anchor={[3.2, -1.7, 0.4]} onlySelected />
    </group>
  );
};
const def: ModelDef = {
  id: 'b12_m21_modern_synthesis', titleVi: 'Học thuyết tiến hoá tổng hợp hiện đại', titleEn: 'The Modern Synthesis of Evolution',
  source: 'SGK Sinh học 12 KNTT – Bài 21', parts,
  stages: [
    { titleVi: 'Nguồn biến dị di truyền', titleEn: 'Genetic variation', descVi: 'Đột biến và biến dị tổ hợp là nguyên liệu tiến hoá.', descEn: 'Mutation and recombination supply variation.' },
    { titleVi: 'Nhân tố tiến hoá', titleEn: 'Evolutionary factors', descVi: 'CLTN định hướng, các nhân tố khác tạo/ngẫu nhiên hoá biến dị.', descEn: 'Selection directs evolution.' },
    { titleVi: 'Tiến hoá nhỏ', titleEn: 'Microevolution', descVi: 'Tần số allele quần thể thay đổi qua thế hệ.', descEn: 'Allele frequencies change.' },
    { titleVi: 'Cách li và loài mới', titleEn: 'Isolation and speciation', descVi: 'Cách li sinh sản hoàn thành hình thành loài.', descEn: 'Reproductive isolation completes speciation.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
