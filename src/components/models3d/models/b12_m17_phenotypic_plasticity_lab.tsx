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

/** Bài 17 Sinh 12 – Thực hành thường biến ở cây trồng. */
const parts: ModelDef['parts'] = [
  { id: 'bo_tri', nameVi: 'Bố trí đối chứng – thí nghiệm', nameEn: 'Control and treatment setup', ipa: '/kənˈtrəʊl ɡruːp/', color: '#0284c7', stages: [0], descVi: 'Cùng giống, cùng đất, chỉ thay đổi một nhân tố; có đối chứng và lặp lại.', descEn: 'Same cultivar, one variable changed, with control and replicates.' },
  { id: 'dieu_kien', nameVi: 'Điều kiện môi trường khác nhau', nameEn: 'Different environments', ipa: '/ˈsiːdlɪŋ/', color: '#f59e0b', stages: [1], descVi: 'Đủ sáng, thiếu sáng, thiếu nước hoặc thiếu phân tạo kiểu hình khác nhau.', descEn: 'Light, water and nutrients alter phenotype.' },
  { id: 'do_dac', nameVi: 'Đo chiều cao, đếm lá', nameEn: 'Measuring growth', ipa: '/ʃuːt haɪt/', color: '#16a34a', stages: [2], descVi: 'Đo định kì cùng cách, ghi bảng số liệu, tính trung bình, vẽ biểu đồ.', descEn: 'Measure regularly, average data, draw charts.' },
  { id: 'ket_luan', nameVi: 'Kết luận thường biến', nameEn: 'Conclusion: plasticity', ipa: '/kənˈkluːʒn/', color: '#db2777', stages: [3], descVi: 'Cùng kiểu gene, kiểu hình khác do môi trường; thường biến không di truyền.', descEn: 'Same genotype, different phenotype; not inherited.' },
];
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => Math.max(0.001, kf(t, [0, 1, 2, 3].map(j => (j === i ? 1 : 0.001))));
  return (
    <group>
      <group scale={w(0)} position={[0, 0.2, 0]}>
        <Part id="bo_tri">
          {[-3.2, -2.1, -1.0].map((x, i) => <Plant key={i} p={[x, 0.15, 0]} s={0.85} leaf="#22c55e" />)}
          {[1.0, 2.1, 3.2].map((x, i) => <Plant key={i} p={[x, 0.15, 0]} s={0.85} leaf="#22c55e" />)}
          {[-3.2, -2.1, -1.0, 1.0, 2.1, 3.2].map((x, i) => <Ball key={i} p={[x, -1.35, 0.45]} r={0.16} c={i < 3 ? '#0284c7' : '#f59e0b'} />)}
        </Part>
        <Tag show={stage === 0} p={[-2.1, 2.35, 0.4]} tone="sky">Đối chứng ×3</Tag>
        <Tag show={stage === 0} p={[2.1, 2.35, 0.4]} tone="amber">Thí nghiệm ×3</Tag>
        <Tag show={stage === 0} p={[0, -2.35, 0.4]} tone="slate">Cùng giống – chỉ đổi 1 nhân tố</Tag>
      </group>
      <group scale={w(1)} position={[0, 0.2, 0]}>
        <Part id="dieu_kien">
          <Plant p={[-2.85, -0.15, 0]} s={1.15} leaf="#15803d" />
          <Plant p={[0, 0.25, 0]} s={1.45} leaf="#d9f99d" lean={0.16} />
          <Plant p={[2.85, -0.55, 0]} s={0.78} leaf="#65a30d" />
          <Ball p={[-3.55, 2.25, 0.3]} r={0.46} c="#f59e0b" />
          <OrgBall p={[0, 2.45, -0.2]} r={0.8} c="#334155" o={0.85} s={[1.5, 0.55, 0.5]} amp={0.01} />
          <Ball p={[3.45, 1.75, 0.3]} r={0.22} c="#bae6fd" />
        </Part>
        <Tag show={stage === 1} p={[-2.85, -2.45, 0.4]} tone="emerald">Đủ sáng: xanh, chắc</Tag>
        <Tag show={stage === 1} p={[0, -2.45, 0.4]} tone="amber">Thiếu sáng: vươn cao, nhạt</Tag>
        <Tag show={stage === 1} p={[2.85, -2.45, 0.4]} tone="slate">Thiếu nước: thấp</Tag>
      </group>
      <group scale={w(2)} position={[0, 0.2, 0]}>
        <Part id="do_dac">
          <Plant p={[-2.9, -0.25, 0]} s={1.2} leaf="#16a34a" />
          <Tube pts={[[-1.85, -1.55, 0.4], [-1.85, 1.65, 0.4]]} r={0.06} c="#f59e0b" seg={20} />
          {[-1.2, -0.4, 0.4, 1.2].map((y, i) => <Rod key={i} a={[-1.85, y, 0.45]} b={[-1.55, y, 0.45]} r={0.03} c="#92400e" />)}
          <OrgBall p={[1.55, 0.35, -0.2]} r={1} c="#f8fafc" s={[2.15, 2.35, 0.16]} amp={0.004} />
          {[0.9, 1.7, 2.5].map((x, i) => <OrgBall key={i} p={[x, -1.15 + [0.65, 1.0, 0.45][i], 0.25]} r={0.42} c={['#0284c7', '#16a34a', '#f59e0b'][i]} s={[0.72, [1.55, 2.35, 1.1][i], 0.35]} amp={0.008} />)}
        </Part>
        <Tag show={stage === 2} p={[-2.35, 2.5, 0.4]} tone="amber">Thước đo chiều cao (cm)</Tag>
        <Tag show={stage === 2} p={[1.55, 2.95, 0.4]} tone="sky">Bảng số liệu – biểu đồ cột</Tag>
        <Tag show={stage === 2} p={[1.55, -2.35, 0.4]} tone="slate">Tính trung bình mỗi điều kiện</Tag>
      </group>
      <group scale={w(3)} position={[0, 0.2, 0]}>
        <Part id="ket_luan">
          <Plant p={[-2.9, 0.35, 0]} s={1.3} leaf="#d9f99d" lean={0.15} />
          {[-1.1, -0.35, 0.4].map((x, i) => <Ball key={i} p={[x, -0.35, 0.4]} r={0.24} c="#f59e0b" />)}
          <Plant p={[2.35, 0.05, 0]} s={1.12} leaf="#15803d" />
          <Helix p={[-2.9, 2.5, 0.3]} s={0.4} /><Helix p={[2.35, 2.5, 0.3]} s={0.4} />
        </Part>
        <Arrow a={[-1.75, 0.25, 0.4]} b={[1.15, 0.25, 0.4]} c="#16a34a" />
        <Tag show={stage === 3} p={[-2.9, -2.25, 0.4]} tone="amber">Cây thiếu sáng vươn cao</Tag>
        <Tag show={stage === 3} p={[2.35, -2.25, 0.4]} tone="emerald">Hạt gieo đủ sáng: cây bình thường</Tag>
        <Tag show={stage === 3} p={[0, 3.2, 0.4]} tone="rose">Thường biến không di truyền</Tag>
      </group>
      <Label id="bo_tri" p={[0, 3.05, 0.4]} anchor={[0, 1.9, 0.4]} onlySelected />
      <Label id="dieu_kien" p={[3.8, 0.6, 0.4]} anchor={[3.2, -0.2, 0.4]} />
      <Label id="do_dac" p={[-3.85, -1.9, 0.4]} anchor={[-3.2, -1.3, 0.4]} onlySelected />
      <Label id="ket_luan" p={[3.85, -1.8, 0.4]} anchor={[3.1, -1.1, 0.4]} onlySelected />
    </group>
  );
};
const def: ModelDef = {
  id: 'b12_m17_phenotypic_plasticity_lab', titleVi: 'Thực hành: Thí nghiệm về thường biến ở cây trồng', titleEn: 'Practical: Phenotypic Plasticity in Crop Plants',
  source: 'SGK Sinh học 12 KNTT – Bài 17', parts,
  stages: [
    { titleVi: 'Bố trí thí nghiệm', titleEn: 'Experimental setup', descVi: 'Cùng giống, đối chứng và thí nghiệm lặp lại, chỉ đổi một nhân tố.', descEn: 'Same cultivar, control, replicates, one variable.' },
    { titleVi: 'Điều kiện khác nhau', titleEn: 'Different environments', descVi: 'Đủ sáng, thiếu sáng, thiếu nước cho kiểu hình khác nhau.', descEn: 'Light and water change phenotype.' },
    { titleVi: 'Đo và xử lí số liệu', titleEn: 'Measuring and data', descVi: 'Đo chiều cao, đếm lá, tính trung bình, vẽ biểu đồ.', descEn: 'Measure, average and chart the data.' },
    { titleVi: 'Kết luận', titleEn: 'Conclusion', descVi: 'Thường biến do môi trường, không di truyền.', descEn: 'Plasticity is environmental and not inherited.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
