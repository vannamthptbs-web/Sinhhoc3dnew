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

/** Bài 16 Sinh 12 – Tương tác kiểu gene–môi trường và chọn giống. */
const parts: ModelDef['parts'] = [
  { id: 'muc_phan_ung', nameVi: 'Mức phản ứng của kiểu gene', nameEn: 'Reaction norm', ipa: '/riˈækʃn nɔːm/', color: '#0284c7', stages: [0], descVi: 'Cùng kiểu gene cho kiểu hình khác nhau theo môi trường, trong giới hạn mức phản ứng.', descEn: 'One genotype yields different phenotypes across environments.' },
  { id: 'thuong_bien', nameVi: 'Thường biến không di truyền', nameEn: 'Phenotypic plasticity', ipa: '/ˌfiːnəˈtɪpɪk plæˈstɪsəti/', color: '#16a34a', stages: [1], descVi: 'Môi trường đổi kiểu hình, không đổi kiểu gene nên không di truyền.', descEn: 'Plasticity changes phenotype, not genes.' },
  { id: 'chon_giong', nameVi: 'Phương pháp chọn giống', nameEn: 'Breeding methods', ipa: '/sɪˈlektɪv ˈbriːdɪŋ/', color: '#f59e0b', stages: [2], descVi: 'Chọn lọc, lai ưu thế lai, gây đột biến, đa bội, công nghệ gene tạo giống tốt.', descEn: 'Selection, hybridisation, mutation, polyploidy and biotechnology.' },
  { id: 'giong_ki_thuat', nameVi: 'Giống tốt + kĩ thuật tốt', nameEn: 'Good genotype, good technique', ipa: '/jiːld/', color: '#db2777', stages: [3], descVi: 'Năng suất cao cần kiểu gene tốt đi đôi môi trường, kĩ thuật nuôi trồng phù hợp.', descEn: 'High yield needs good genes and good technique.' },
];
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => Math.max(0.001, kf(t, [0, 1, 2, 3].map(j => (j === i ? 1 : 0.001))));
  return (
    <group>
      <group scale={w(0)} position={[0, 0.2, 0]}>
        <OrgBall p={[0, -2.15, -0.3]} r={1} c="#dcfce7" o={0.7} s={[4.2, 0.55, 0.8]} amp={0.01} />
        <Part id="muc_phan_ung">
          <Plant p={[-3.1, -0.55, 0]} s={0.72} leaf="#a3e635" />
          <Plant p={[-1.05, -0.25, 0]} s={1.0} leaf="#22c55e" />
          <Plant p={[1.05, 0.05, 0]} s={1.28} leaf="#15803d" />
          <Plant p={[3.1, -0.35, 0]} s={0.9} leaf="#84cc16" />
          <Ball p={[-3.1, 1.65, 0.3]} r={0.34} c="#bae6fd" /><Ball p={[1.05, 2.35, 0.3]} r={0.48} c="#f59e0b" />
        </Part>
        <Tube pts={[[-3.1, 0.65, 0.45], [-1.05, 1.25, 0.45], [1.05, 1.85, 0.45]]} r={0.045} c="#0284c7" seg={40} />
        <Tag show={stage === 0} p={[-3.1, -2.15, 0.4]} tone="slate">Thiếu dinh dưỡng</Tag>
        <Tag show={stage === 0} p={[1.05, -2.15, 0.4]} tone="emerald">Đủ sáng, phân, nước</Tag>
        <Tag show={stage === 0} p={[0, 2.85, 0.4]} tone="sky">Cùng kiểu gene – mức phản ứng</Tag>
      </group>
      <group scale={w(1)} position={[0, 0.2, 0]}>
        <Part id="thuong_bien">
          <Plant p={[-2.7, 0.15, 0]} s={1.35} leaf="#d9f99d" lean={0.18} />
          <Plant p={[0, 0.15, 0]} s={1.1} leaf="#16a34a" />
          <Plant p={[2.7, -0.35, 0]} s={0.78} leaf="#65a30d" />
          <Helix p={[-2.7, 2.15, 0.3]} s={0.42} /><Helix p={[0, 2.15, 0.3]} s={0.42} /><Helix p={[2.7, 2.15, 0.3]} s={0.42} />
        </Part>
        <Tag show={stage === 1} p={[-2.7, -2.25, 0.4]} tone="amber">Thiếu sáng: vươn cao, nhạt</Tag>
        <Tag show={stage === 1} p={[0, -2.25, 0.4]} tone="emerald">Đủ sáng: chắc, xanh đậm</Tag>
        <Tag show={stage === 1} p={[2.7, -2.25, 0.4]} tone="slate">Thiếu nước: thấp</Tag>
        <Tag show={stage === 1} p={[0, 3.15, 0.4]} tone="rose">Kiểu gene không đổi → không di truyền</Tag>
      </group>
      <group scale={w(2)} position={[0, 0.2, 0]}>
        <Part id="chon_giong">
          <Quad p={[-2.85, 0.85, 0]} s={0.95} c="#f59e0b" />
          <Quad p={[-0.7, 0.85, 0]} s={1.12} c="#f8fafc" />
          <Plant p={[1.55, 0.55, 0]} s={1.15} leaf="#16a34a" />
          <Plant p={[3.25, 0.75, 0]} s={1.35} leaf="#0284c7" />
          {[-2.6, -1.5, -0.4, 0.7, 1.8, 2.9].map((x, i) => <Ball key={i} p={[x, -1.75, 0.35]} r={0.3} c={['#dc2626', '#f59e0b', '#16a34a', '#0284c7', '#db2777', '#7c3aed'][i]} />)}
        </Part>
        <Arrow a={[-1.8, -0.55, 0.4]} b={[-1.15, -1.35, 0.4]} c="#f59e0b" />
        <Tag show={stage === 2} p={[-1.8, 2.55, 0.4]} tone="amber">Lai – ưu thế lai F1</Tag>
        <Tag show={stage === 2} p={[2.4, 2.75, 0.4]} tone="sky">Đa bội – chuyển gene</Tag>
        <Tag show={stage === 2} p={[0.15, -2.65, 0.4]} tone="slate">Gây đột biến → chọn lọc kĩ</Tag>
      </group>
      <group scale={w(3)} position={[0, 0.2, 0]}>
        <OrgBall p={[0, -2.05, -0.3]} r={1} c="#fef3c7" o={0.75} s={[4.3, 0.6, 0.85]} amp={0.01} />
        <Part id="giong_ki_thuat">
          {[-3.3, -2.2, -1.1, 0, 1.1, 2.2, 3.3].map((x, i) => <Plant key={i} p={[x, -0.35 + (i % 2) * 0.12, 0]} s={1.18} leaf="#15803d" pot={false} />)}
          <Ball p={[-3.35, 2.15, 0.3]} r={0.5} c="#f59e0b" />
          {[-1.6, 0, 1.6].map((x, i) => <Ball key={i} p={[x, 1.95, 0.35]} r={0.2} c="#38bdf8" />)}
        </Part>
        <Tag show={stage === 3} p={[0, 2.95, 0.4]} tone="emerald">Giống tốt + kĩ thuật tốt = năng suất cao</Tag>
        <Tag show={stage === 3} p={[-2.2, -2.55, 0.4]} tone="amber">Kiểu gene tốt</Tag>
        <Tag show={stage === 3} p={[2.2, -2.55, 0.4]} tone="sky">Môi trường tốt</Tag>
      </group>
      <Label id="muc_phan_ung" p={[3.75, 1.65, 0.4]} anchor={[3.1, 0.7, 0.4]} />
      <Label id="thuong_bien" p={[-3.85, -1.5, 0.4]} anchor={[-3.1, -0.7, 0.4]} onlySelected />
      <Label id="chon_giong" p={[3.8, -1.7, 0.4]} anchor={[2.9, -1.6, 0.4]} onlySelected />
      <Label id="giong_ki_thuat" p={[0, -3.1, 0.4]} anchor={[0, -2.2, 0.4]} onlySelected />
    </group>
  );
};
const def: ModelDef = {
  id: 'b12_m16_genotype_environment', titleVi: 'Tương tác kiểu gene – môi trường và chọn giống', titleEn: 'Genotype–Environment Interaction and Breeding',
  source: 'SGK Sinh học 12 KNTT – Bài 16', parts,
  stages: [
    { titleVi: 'Mức phản ứng', titleEn: 'Reaction norm', descVi: 'Cùng kiểu gene, môi trường khác cho kiểu hình khác trong giới hạn.', descEn: 'One genotype, different phenotypes across environments.' },
    { titleVi: 'Thường biến', titleEn: 'Phenotypic plasticity', descVi: 'Kiểu hình đổi, kiểu gene không đổi, không di truyền.', descEn: 'Phenotype changes without gene change.' },
    { titleVi: 'Phương pháp chọn giống', titleEn: 'Breeding methods', descVi: 'Chọn lọc, lai, gây đột biến, đa bội, công nghệ gene.', descEn: 'Selection, hybridisation, mutation, polyploidy, biotechnology.' },
    { titleVi: 'Giống tốt + kĩ thuật tốt', titleEn: 'Genes plus technique', descVi: 'Năng suất cao cần kiểu gene tốt và môi trường tốt.', descEn: 'High yield needs good genes and good technique.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
