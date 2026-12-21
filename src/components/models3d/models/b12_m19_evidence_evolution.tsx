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

/** Bài 19 Sinh 12 – Các bằng chứng tiến hoá. */
const parts: ModelDef['parts'] = [
  { id: 'hoa_thach', nameVi: 'Hoá thạch và hoá thạch chuyển tiếp', nameEn: 'Fossils and transitional forms', ipa: '/ˈfɒsəl/', color: '#b45309', stages: [0], descVi: 'Lớp đất đá lưu di tích sinh vật xưa; Archaeopteryx nối bò sát với chim.', descEn: 'Fossil layers record past life and transitions.' },
  { id: 'giai_phau', nameVi: 'Cơ quan tương đồng – tương tự', nameEn: 'Homologous and analogous organs', ipa: '/həˈmɒləɡəs/', color: '#0284c7', stages: [1], descVi: 'Tương đồng cùng nguồn gốc; tương tự cùng chức năng khác nguồn gốc; thoái hoá là di tích tổ tiên.', descEn: 'Homology shows ancestry; analogy shows convergence.' },
  { id: 'phoi_dia_li', nameVi: 'Phôi sinh học và địa lí sinh vật', nameEn: 'Embryology and biogeography', ipa: '/ˌembriˈɒlədʒi/', color: '#16a34a', stages: [2], descVi: 'Phôi có xương sống giống nhau giai đoạn sớm; loài đảo họ hàng loài đất liền gần nhất.', descEn: 'Embryos and island distribution reveal ancestry.' },
  { id: 'phan_tu', nameVi: 'Bằng chứng sinh học phân tử', nameEn: 'Molecular evidence', ipa: '/məˈlekjələ ˈevɪdəns/', color: '#db2777', stages: [3], descVi: 'Mã di truyền chung; DNA càng giống, họ hàng càng gần.', descEn: 'Shared genetic code and DNA similarity.' },
];
const Limb: React.FC<{ p: V3; c: string; s?: number; flip?: boolean }> = ({ p, c, s = 1, flip }) => (
  <group position={p} scale={[flip ? -s : s, s, s]}>
    <Tube pts={[[0, 0.75, 0], [0.12, 0.05, 0.05]]} r={0.14} c={c} seg={18} />
    <Tube pts={[[0.12, 0.05, 0.05], [0.42, -0.55, 0.08]]} r={0.1} c={c} seg={18} />
    <Tube pts={[[0.05, 0.02, -0.05], [0.2, -0.58, -0.02]]} r={0.09} c={c} seg={18} />
    {[0, 1, 2, 3].map(i => <Tube key={i} pts={[[0.3 + i * 0.07, -0.58, 0.05], [0.18 + i * 0.24, -1.12, 0.08]]} r={0.045} c={c} seg={14} />)}
    <Ball p={[0, 0.78, 0.08]} r={0.17} c="#fef3c7" /><Ball p={[0.12, 0.05, 0.12]} r={0.14} c="#fef3c7" />
  </group>
);
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => Math.max(0.001, kf(t, [0, 1, 2, 3].map(j => (j === i ? 1 : 0.001))));
  return (
    <group>
      <group scale={w(0)} position={[0, 0.15, 0]}>
        <Part id="hoa_thach">
          {[['#fde68a', 1.55], ['#f59e0b', 0.75], ['#b45309', -0.05], ['#92400e', -0.85], ['#78350f', -1.65]].map(([c, y], i) => (
            <OrgBall key={i} p={[0, y as number, -0.45]} r={1} c={c as string} o={0.88} s={[4.35, 0.42, 0.55]} amp={0.012} />
          ))}
          <Bird p={[-1.9, 0.75, 0.25]} s={0.95} c="#78716c" beak={0.55} />
          <Tube pts={[[-2.85, 0.35, 0.3], [-3.55, -0.15, 0.3]]} r={0.09} c="#57534e" seg={16} />
          {[-0.2, 0.75, 1.7, 2.65].map((x, i) => <RingDNA key={i} p={[x, -0.85 + (i % 2) * 0.8, 0.35]} r={0.3} c="#fef3c7" />)}
          <Quad p={[2.35, -1.45, 0.2]} s={0.72} c="#a8a29e" />
        </Part>
        <Tag show={stage === 0} p={[-1.9, 2.35, 0.4]} tone="amber">Archaeopteryx: bò sát – chim</Tag>
        <Tag show={stage === 0} p={[2.35, 1.95, 0.4]} tone="slate">Lớp trẻ ở trên</Tag>
        <Tag show={stage === 0} p={[0, -2.65, 0.4]} tone="slate">Lớp cổ ở dưới: sinh vật biến đổi theo thời gian</Tag>
      </group>
      <group scale={w(1)} position={[0, 0.2, 0]}>
        <Part id="giai_phau">
          <Limb p={[-3.15, 0.85, 0]} c="#f59e0b" />
          <Limb p={[-1.55, 0.85, 0]} c="#0284c7" s={1.05} />
          <Limb p={[0.1, 0.85, 0]} c="#16a34a" s={0.95} />
          <Bird p={[2.15, 0.75, 0]} s={0.9} c="#db2777" beak={0.45} />
          <OrgBall p={[3.45, 1.35, 0.2]} r={0.55} c="#a78bfa" o={0.75} s={[1.25, 0.55, 0.25]} rot={[0, 0, 0.55]} amp={0.02} />
          <OrgBall p={[3.45, 0.55, 0.2]} r={0.55} c="#c4b5fd" o={0.75} s={[1.25, 0.55, 0.25]} rot={[0, 0, -0.55]} amp={0.02} />
          <Ball p={[3.0, 0.95, 0.35]} r={0.24} c="#7c3aed" />
        </Part>
        <Tag show={stage === 1} p={[-1.55, 2.55, 0.4]} tone="sky">Tương đồng: người – dơi – cá voi</Tag>
        <Tag show={stage === 1} p={[2.75, 2.55, 0.4]} tone="rose">Tương tự: cánh chim – cánh côn trùng</Tag>
        <Tag show={stage === 1} p={[0, -1.95, 0.4]} tone="slate">Cùng nguồn gốc ≠ cùng chức năng</Tag>
      </group>
      <group scale={w(2)} position={[0, 0.2, 0]}>
        <Part id="phoi_dia_li">
          {[-2.9, -1.0, 0.9].map((x, i) => (
            <group key={i}><OrgBall p={[x, 0.85, 0.1]} r={0.68} c="#fef3c7" o={0.8} amp={0.02} /><Tube pts={[[x - 0.35, 1.05, 0.55], [x + 0.05, 0.75, 0.6], [x - 0.25, 0.35, 0.55]]} r={0.13} c={['#0284c7', '#16a34a', '#f59e0b'][i]} seg={28} /><Ball p={[x + 0.18, 1.12, 0.62]} r={0.09} c="#0f172a" /></group>
          ))}
          <OrgBall p={[-2.4, -1.65, -0.2]} r={0.8} c="#86efac" s={[1.7, 0.5, 0.8]} amp={0.02} />
          <OrgBall p={[0.2, -1.85, -0.2]} r={0.8} c="#fde68a" s={[1.35, 0.45, 0.8]} amp={0.02} />
          <OrgBall p={[2.65, -1.6, -0.2]} r={0.8} c="#fda4af" s={[1.45, 0.5, 0.8]} amp={0.02} />
          <Bird p={[-2.4, -0.95, 0.25]} s={0.62} c="#0284c7" beak={0.35} />
          <Bird p={[0.2, -1.15, 0.25]} s={0.62} c="#16a34a" beak={0.55} />
          <Bird p={[2.65, -0.9, 0.25]} s={0.62} c="#db2777" beak={0.25} />
        </Part>
        <Tag show={stage === 2} p={[-1.0, 2.35, 0.4]} tone="amber">Phôi có xương sống giống nhau sớm</Tag>
        <Tag show={stage === 2} p={[0.2, -2.85, 0.4]} tone="emerald">Loài đảo: họ hàng gần, mỏ phân li</Tag>
      </group>
      <group scale={w(3)} position={[0, 0.2, 0]}>
        <Part id="phan_tu">
          <Helix p={[-2.75, 0.25, 0]} s={1.15} />
          <Helix p={[0, 0.25, 0]} s={1.15} />
          <Helix p={[2.75, 0.25, 0]} s={1.15} />
          {[-1.38, 1.38].map((x, i) => <Ball key={i} p={[x, 0.25, 0.45]} r={0.22} c="#f59e0b" />)}
        </Part>
        <Tag show={stage === 3} p={[-2.75, 2.25, 0.4]} tone="sky">Người</Tag>
        <Tag show={stage === 3} p={[0, 2.25, 0.4]} tone="emerald">Tinh tinh: DNA rất giống</Tag>
        <Tag show={stage === 3} p={[2.75, 2.25, 0.4]} tone="rose">Loài xa hơn: khác nhiều hơn</Tag>
        <Tag show={stage === 3} p={[0, -2.15, 0.4]} tone="slate">Mã di truyền chung cho mọi sinh vật</Tag>
      </group>
      <Label id="hoa_thach" p={[3.8, -2.35, 0.4]} anchor={[3.1, -1.8, 0.4]} />
      <Label id="giai_phau" p={[-3.85, -1.6, 0.4]} anchor={[-3.3, -0.5, 0.4]} onlySelected />
      <Label id="phoi_dia_li" p={[3.8, 1.9, 0.4]} anchor={[2.9, 1.2, 0.4]} onlySelected />
      <Label id="phan_tu" p={[0, -3.0, 0.4]} anchor={[0, -1.5, 0.4]} onlySelected />
    </group>
  );
};
const def: ModelDef = {
  id: 'b12_m19_evidence_evolution', titleVi: 'Các bằng chứng tiến hoá', titleEn: 'Evidence for Evolution',
  source: 'SGK Sinh học 12 KNTT – Bài 19', parts,
  stages: [
    { titleVi: 'Bằng chứng hoá thạch', titleEn: 'Fossil evidence', descVi: 'Hoá thạch chuyển tiếp nối các nhóm sinh vật.', descEn: 'Transitional fossils link groups.' },
    { titleVi: 'Giải phẫu so sánh', titleEn: 'Comparative anatomy', descVi: 'Tương đồng cùng nguồn gốc, tương tự cùng chức năng.', descEn: 'Homology versus analogy.' },
    { titleVi: 'Phôi và địa lí sinh vật', titleEn: 'Embryology and biogeography', descVi: 'Phôi giống nhau sớm, loài đảo phân li từ tổ tiên chung.', descEn: 'Embryos and island species.' },
    { titleVi: 'Bằng chứng phân tử', titleEn: 'Molecular evidence', descVi: 'DNA giống nhau càng nhiều, họ hàng càng gần.', descEn: 'DNA similarity reveals relatedness.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
