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

/** Bài 20 Sinh 12 – Darwin, chọn lọc tự nhiên, hình thành loài. */
const parts: ModelDef['parts'] = [
  { id: 'bien_di', nameVi: 'Biến dị cá thể', nameEn: 'Individual variation', ipa: '/ˌveəriˈeɪʃn/', color: '#0284c7', stages: [0], descVi: 'Cá thể cùng loài khác nhau về mỏ, màu, kích thước: nguyên liệu chọn lọc.', descEn: 'Individuals differ in traits.' },
  { id: 'dau_tranh', nameVi: 'Đấu tranh sinh tồn', nameEn: 'Struggle for existence', ipa: '/ˈstrʌɡl/', color: '#dc2626', stages: [1], descVi: 'Sinh sản thừa, nguồn sống giới hạn gây cạnh tranh, tránh kẻ thù.', descEn: 'Overproduction causes competition.' },
  { id: 'cltn', nameVi: 'Chọn lọc tự nhiên tích luỹ', nameEn: 'Natural selection', ipa: '/ˈnætʃrəl sɪˈlekʃn/', color: '#16a34a', stages: [2], descVi: 'Biến dị có lợi được giữ, có hại bị đào thải qua nhiều thế hệ.', descEn: 'Advantageous variations accumulate.' },
  { id: 'phan_li', nameVi: 'Phân li – hình thành loài', nameEn: 'Divergence and speciation', ipa: '/daɪˈvɜːdʒəns/', color: '#db2777', stages: [3], descVi: 'Từ tổ tiên chung, chọn lọc hướng khác nhau tạo loài mới, tiến hoá phân nhánh.', descEn: 'Divergence from common ancestors forms species.' },
];
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => Math.max(0.001, kf(t, [0, 1, 2, 3].map(j => (j === i ? 1 : 0.001))));
  return (
    <group>
      <group scale={w(0)} position={[0, 0.2, 0]}>
        <TreeBranch pts={[[-3.9, -1.9, -0.2], [-1.5, -1.55, 0], [1.2, -1.75, 0], [3.9, -1.45, -0.2]]} r={0.13} />
        <Part id="bien_di">
          <Bird p={[-3.0, -0.55, 0.15]} s={0.85} c="#0284c7" beak={0.25} />
          <Bird p={[-1.45, -0.35, 0.15]} s={1.0} c="#16a34a" beak={0.5} />
          <Bird p={[0.25, -0.6, 0.15]} s={0.78} c="#f59e0b" beak={0.75} />
          <Bird p={[1.85, -0.3, 0.15]} s={1.08} c="#db2777" beak={0.4} />
          <Bird p={[3.35, -0.55, 0.15]} s={0.88} c="#7c3aed" beak={0.62} />
        </Part>
        <Tag show={stage === 0} p={[0, 1.65, 0.4]} tone="sky">Cùng loài: mỏ, màu, cỡ khác nhau</Tag>
        <Tag show={stage === 0} p={[0, -2.75, 0.4]} tone="slate">Biến dị cá thể = nguyên liệu chọn lọc</Tag>
      </group>
      <group scale={w(1)} position={[0, 0.2, 0]}>
        <Part id="dau_tranh">
          {[-3.2, -2.15, -1.1, 0, 1.1, 2.15, 3.2].map((x, i) => <Bird key={i} p={[x, 0.75 - (i % 2) * 0.55, 0.1]} s={0.72} c={['#0284c7', '#16a34a', '#f59e0b', '#db2777', '#7c3aed', '#0d9488', '#dc2626'][i]} beak={0.3 + (i % 3) * 0.18} flip={i > 3} />)}
          {[-0.7, 0, 0.7].map((x, i) => <Ball key={i} p={[x, -1.65, 0.4]} r={0.26} c="#f59e0b" />)}
          <Plant p={[-3.45, -1.25, -0.2]} s={0.9} pot={false} />
          <Plant p={[3.45, -1.25, -0.2]} s={0.9} pot={false} leaf="#65a30d" />
        </Part>
        <Tag show={stage === 1} p={[0, 2.35, 0.4]} tone="rose">Sinh nhiều con hơn số sống sót</Tag>
        <Tag show={stage === 1} p={[0, -2.65, 0.4]} tone="amber">Cạnh tranh thức ăn giới hạn</Tag>
      </group>
      <group scale={w(2)} position={[0, 0.2, 0]}>
        <Part id="cltn">
          <Bird p={[-3.1, 1.05, 0]} s={0.78} c="#94a3b8" beak={0.22} />
          <Bird p={[-1.55, 1.05, 0]} s={0.9} c="#0284c7" beak={0.45} />
          <Bird p={[0, 1.05, 0]} s={1.02} c="#16a34a" beak={0.68} />
          {[-2.35, -1.2, 0, 1.2, 2.35].map((x, i) => <Bird key={i} p={[x, -1.05, 0.1]} s={0.82} c="#16a34a" beak={0.65} />)}
          <Ball p={[3.25, 1.25, 0.3]} r={0.42} c="#fde68a" />
        </Part>
        <Arrow a={[0, 0.05, 0.4]} b={[0, -0.45, 0.4]} c="#16a34a" />
        <Tag show={stage === 2} p={[-1.55, 2.5, 0.4]} tone="slate">Mỏ không hợp thức ăn: bị đào thải</Tag>
        <Tag show={stage === 2} p={[0, -2.5, 0.4]} tone="emerald">Mỏ thích nghi: sinh sản nhiều, tích luỹ</Tag>
      </group>
      <group scale={w(3)} position={[0, 0.15, 0]}>
        <Part id="phan_li">
          <TreeBranch pts={[[0, -2.35, -0.2], [0, -0.9, -0.1]]} r={0.16} />
          <TreeBranch pts={[[0, -0.9, -0.1], [-2.15, 0.35, 0], [-3.15, 1.15, 0]]} r={0.11} />
          <TreeBranch pts={[[0, -0.9, -0.1], [0, 0.55, 0], [0, 1.35, 0]]} r={0.11} />
          <TreeBranch pts={[[0, -0.9, -0.1], [2.15, 0.35, 0], [3.15, 1.15, 0]]} r={0.11} />
          <Bird p={[-3.2, 1.75, 0.2]} s={0.82} c="#0284c7" beak={0.28} />
          <Bird p={[0, 1.95, 0.2]} s={0.88} c="#16a34a" beak={0.58} />
          <Bird p={[3.2, 1.75, 0.2]} s={0.82} c="#db2777" beak={0.85} flip />
          <Ball p={[0, -2.55, 0.3]} r={0.3} c="#f59e0b" />
        </Part>
        <Tag show={stage === 3} p={[-3.2, 3.0, 0.4]} tone="sky">Đảo A: hạt nhỏ</Tag>
        <Tag show={stage === 3} p={[0, 3.2, 0.4]} tone="emerald">Đảo B: hạt vừa</Tag>
        <Tag show={stage === 3} p={[3.2, 3.0, 0.4]} tone="rose">Đảo C: hạt cứng, mỏ to</Tag>
        <Tag show={stage === 3} p={[0, -3.25, 0.4]} tone="amber">Tổ tiên chung – tiến hoá phân nhánh</Tag>
      </group>
      <Label id="bien_di" p={[3.8, 1.15, 0.4]} anchor={[3.35, 0.25, 0.4]} />
      <Label id="dau_tranh" p={[-3.85, -2.2, 0.4]} anchor={[-3.45, -1.8, 0.4]} onlySelected />
      <Label id="cltn" p={[3.8, -1.8, 0.4]} anchor={[2.9, -1.2, 0.4]} onlySelected />
      <Label id="phan_li" p={[-3.85, -2.5, 0.4]} anchor={[-2.6, -1.7, 0.4]} onlySelected />
    </group>
  );
};
const def: ModelDef = {
  id: 'b12_m20_darwin_natural_selection', titleVi: 'Darwin: chọn lọc tự nhiên và hình thành loài', titleEn: "Darwin's Natural Selection and Speciation",
  source: 'SGK Sinh học 12 KNTT – Bài 20', parts,
  stages: [
    { titleVi: 'Biến dị cá thể', titleEn: 'Individual variation', descVi: 'Cá thể cùng loài luôn khác nhau.', descEn: 'Individuals vary in traits.' },
    { titleVi: 'Đấu tranh sinh tồn', titleEn: 'Struggle for existence', descVi: 'Sinh sản thừa gây cạnh tranh nguồn sống.', descEn: 'Overproduction causes competition.' },
    { titleVi: 'Chọn lọc tự nhiên', titleEn: 'Natural selection', descVi: 'Giữ biến dị có lợi, đào thải có hại, tích luỹ qua thế hệ.', descEn: 'Advantageous variations accumulate.' },
    { titleVi: 'Phân li, hình thành loài', titleEn: 'Divergence and speciation', descVi: 'Chim sẻ Galápagos phân li từ tổ tiên chung.', descEn: 'Galápagos finches diverged from a common ancestor.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
