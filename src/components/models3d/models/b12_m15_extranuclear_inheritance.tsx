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

/** Bài 15 Sinh 12 – Di truyền gene ngoài nhân: ti thể/lục lạp, dòng mẹ, hoa phấn, CMS. */
const parts: ModelDef['parts'] = [
  { id: 'bao_quan', nameVi: 'DNA ti thể và lục lạp', nameEn: 'Mitochondrial and chloroplast DNA', ipa: '/ˌmaɪtəˈkɒndriəl/', color: '#db2777', stages: [0], descVi: 'Gene ngoài nhân nằm trong ti thể, lục lạp, DNA thường dạng vòng.', descEn: 'Extranuclear genes lie in mitochondria and chloroplasts.' },
  { id: 'hoa_phan', nameVi: 'Lai hoa phấn theo dòng mẹ', nameEn: 'Maternal inheritance in Mirabilis', ipa: '/məˈtɜːnl ɪnˈherɪtəns/', color: '#16a34a', stages: [1], descVi: 'Mẹ lá xanh, trắng hay đốm quyết định màu lá đời con; lai thuận nghịch khác nhau.', descEn: 'The mother determines offspring leaf colour.' },
  { id: 'benh_ti_the', nameVi: 'Bệnh ti thể truyền từ mẹ', nameEn: 'Mitochondrial disease from mother', ipa: '/ˈhetərəʊplæzmi/', color: '#dc2626', stages: [2], descVi: 'Mẹ truyền mtDNA cho mọi con; bố thường không truyền. Mức bệnh phụ thuộc dị tế bào chất.', descEn: 'Mothers pass mtDNA to all children.' },
  { id: 'cms', nameVi: 'Bất dục đực tế bào chất (CMS)', nameEn: 'Cytoplasmic male sterility', ipa: '/ˌsaɪtəˈplæzmɪk meɪl stəˈrɪləti/', color: '#f59e0b', stages: [3], descVi: 'Dòng mẹ bất dục đực dùng sản xuất hạt lai F1 không cần khử đực thủ công.', descEn: 'CMS lines help produce hybrid seed.' },
];
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => Math.max(0.001, kf(t, [0, 1, 2, 3].map(j => (j === i ? 1 : 0.001))));
  return (
    <group>
      <group scale={w(0)} position={[0, 0.25, 0]}>
        <OrgBall r={1} c="#fef3c7" o={0.55} s={[3.9, 2.65, 0.55]} amp={0.01} />
        <Part id="bao_quan">
          <OrgBall p={[-1.7, 0.35, 0.25]} r={0.95} c="#c4b5fd" o={0.9} amp={0.02} />
          <Helix p={[-1.7, 0.35, 0.75]} s={0.62} />
          <OrgBall p={[1.15, 1.05, 0.3]} r={0.72} c="#fda4af" s={[1.55, 0.78, 0.8]} rot={[0, 0, -0.35]} amp={0.02} />
          <Tube pts={[[0.55, 1.25, 0.75], [1.15, 0.95, 0.8], [1.8, 0.85, 0.75]]} r={0.09} c="#be123c" seg={30} />
          <RingDNA p={[1.15, 1.05, 0.95]} r={0.34} />
          <OrgBall p={[1.55, -0.95, 0.3]} r={0.78} c="#86efac" s={[1.5, 0.82, 0.8]} rot={[0, 0, 0.25]} amp={0.02} />
          {[-0.45, 0, 0.45].map((dx, i) => <OrgBall key={i} p={[1.55 + dx, -0.95, 0.78]} r={0.3} c="#16a34a" s={[0.55, 1.15, 0.4]} amp={0.02} />)}
          <RingDNA p={[1.55, -0.95, 1.05]} r={0.3} c="#15803d" />
        </Part>
        <Tag show={stage === 0} p={[-1.7, 1.95, 0.4]} tone="slate">Nhân: DNA nhiễm sắc thể</Tag>
        <Tag show={stage === 0} p={[1.15, 2.25, 0.4]} tone="rose">Ti thể: mtDNA vòng</Tag>
        <Tag show={stage === 0} p={[1.55, -2.25, 0.4]} tone="emerald">Lục lạp: cpDNA vòng</Tag>
      </group>
      <group scale={w(1)} position={[0, 0.2, 0]}>
        <Part id="hoa_phan">
          <Plant p={[-3.1, 0.75, 0]} s={1.05} leaf="#16a34a" />
          <Plant p={[-1.05, 0.75, 0]} s={1.05} leaf="#f8fafc" />
          <Plant p={[1.05, 0.75, 0]} s={1.05} leaf="#84cc16" />
          <Plant p={[-3.1, -1.55, 0]} s={0.72} leaf="#16a34a" />
          <Plant p={[-1.05, -1.55, 0]} s={0.72} leaf="#f8fafc" />
          <Plant p={[0.55, -1.55, 0]} s={0.72} leaf="#16a34a" />
          <Plant p={[1.65, -1.55, 0]} s={0.72} leaf="#f8fafc" />
          <Plant p={[2.75, -1.55, 0]} s={0.72} leaf="#84cc16" />
          <Ball p={[3.15, 1.15, 0.3]} r={0.42} c="#db2777" /><Ball p={[3.15, 0.55, 0.3]} r={0.3} c="#f9a8d4" />
        </Part>
        {[-3.1, -1.05, 1.05].map((x, i) => <Arrow key={i} a={[x, -0.15, 0.35]} b={[x, -0.75, 0.35]} c="#16a34a" />)}
        <Tag show={stage === 1} p={[-3.1, 2.65, 0.4]} tone="emerald">Mẹ lá xanh → con xanh</Tag>
        <Tag show={stage === 1} p={[-1.05, 2.65, 0.4]} tone="slate">Mẹ lá trắng → con trắng</Tag>
        <Tag show={stage === 1} p={[1.65, 2.65, 0.4]} tone="amber">Mẹ lá đốm → xanh/trắng/đốm</Tag>
        <Tag show={stage === 1} p={[3.15, 1.95, 0.4]} tone="rose">Hoa phấn</Tag>
      </group>
      <group scale={w(2)} position={[0, 0.25, 0]}>
        <Part id="benh_ti_the">
          <Ball p={[-2.6, 1.35, 0.2]} r={0.48} c="#fda4af" /><OrgBall p={[-2.6, 0.25, 0.1]} r={0.72} c="#db2777" s={[0.95, 1.35, 0.75]} amp={0.02} />
          <Ball p={[2.6, 1.35, 0.2]} r={0.48} c="#93c5fd" /><OrgBall p={[2.6, 0.25, 0.1]} r={0.72} c="#0284c7" s={[0.95, 1.35, 0.75]} amp={0.02} />
          {[-2.2, -0.75, 0.75, 2.2].map((x, i) => (
            <group key={i}><Ball p={[x, -1.15, 0.2]} r={0.36} c={i % 2 ? '#93c5fd' : '#fda4af'} /><OrgBall p={[x, -1.95, 0.1]} r={0.52} c={i % 2 ? '#38bdf8' : '#f472b6'} s={[0.95, 1.2, 0.75]} amp={0.02} /><RingDNA p={[x, -1.95, 0.65]} r={0.2} /></group>
          ))}
        </Part>
        {[-2.2, -0.75, 0.75, 2.2].map((x, i) => <Arrow key={i} a={[-2.25, -0.35, 0.4]} b={[x, -0.72, 0.4]} c="#dc2626" r={0.032} />)}
        <Tag show={stage === 2} p={[-2.6, 2.35, 0.4]} tone="rose">Mẹ: mtDNA đột biến</Tag>
        <Tag show={stage === 2} p={[2.6, 2.35, 0.4]} tone="sky">Bố: không truyền mtDNA</Tag>
        <Tag show={stage === 2} p={[0, -3.05, 0.4]} tone="amber">Mọi con nhận ti thể từ mẹ</Tag>
      </group>
      <group scale={w(3)} position={[0, 0.2, 0]}>
        <Part id="cms">
          {[-3.2, -2.15, -1.1].map((x, i) => <Plant key={i} p={[x, 0.55, 0]} s={1.1} leaf="#16a34a" />)}
          {[0.45, 1.5, 2.55].map((x, i) => <Plant key={i} p={[x, 0.55, 0]} s={1.1} leaf="#0284c7" />)}
          {[-2.6, -1.55, -0.5, 0.55, 1.6].map((x, i) => <Ball key={i} p={[x, -1.75, 0.35]} r={0.3} c="#f59e0b" />)}
          <OrgBall p={[3.35, -1.55, 0.1]} r={0.65} c="#fef3c7" s={[1, 1.25, 0.7]} amp={0.02} />
        </Part>
        <Arrow a={[-1.4, -0.65, 0.4]} b={[-0.7, -1.35, 0.4]} c="#f59e0b" />
        <Tag show={stage === 3} p={[-2.15, 2.6, 0.4]} tone="rose">Dòng mẹ CMS bất dục đực</Tag>
        <Tag show={stage === 3} p={[1.5, 2.6, 0.4]} tone="sky">Dòng bố phục hồi hữu thụ</Tag>
        <Tag show={stage === 3} p={[0, -2.65, 0.4]} tone="amber">Hạt lai F1 ưu thế lai</Tag>
      </group>
      <Label id="bao_quan" p={[-3.9, -2.35, 0.4]} anchor={[-2.6, -1.4, 0.4]} onlySelected />
      <Label id="hoa_phan" p={[3.65, -2.5, 0.4]} anchor={[2.75, -2.1, 0.4]} />
      <Label id="benh_ti_the" p={[0, 2.9, 0.4]} anchor={[0, 1.9, 0.4]} onlySelected />
      <Label id="cms" p={[3.7, 0.4, 0.4]} anchor={[3.3, -0.7, 0.4]} onlySelected />
    </group>
  );
};
const def: ModelDef = {
  id: 'b12_m15_extranuclear_inheritance', titleVi: 'Di truyền gene ngoài nhân', titleEn: 'Extranuclear Inheritance',
  source: 'SGK Sinh học 12 KNTT – Bài 15', parts,
  stages: [
    { titleVi: 'Gene trong ti thể, lục lạp', titleEn: 'Organelle DNA', descVi: 'DNA vòng ngoài nhân trong ti thể và lục lạp.', descEn: 'Circular DNA in mitochondria and chloroplasts.' },
    { titleVi: 'Hoa phấn: con giống mẹ', titleEn: 'Maternal inheritance', descVi: 'Mẹ lá xanh/trắng/đốm cho đời con khác nhau, lai thuận nghịch khác nhau.', descEn: 'Offspring leaf colour follows the mother.' },
    { titleVi: 'Bệnh ti thể theo dòng mẹ', titleEn: 'Mitochondrial disease', descVi: 'Mẹ truyền mtDNA cho mọi con, bố thường không truyền.', descEn: 'Mothers pass mtDNA to all children.' },
    { titleVi: 'Ứng dụng CMS tạo hạt lai', titleEn: 'CMS hybrid seed', descVi: 'Bất dục đực tế bào chất giúp sản xuất hạt lai F1.', descEn: 'Cytoplasmic male sterility aids hybrid seed production.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
