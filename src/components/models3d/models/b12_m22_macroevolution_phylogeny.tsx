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

/**
 * Khủng long (GĐ3): cổ dài, đuôi dài thuôn, 4 chân cột đỡ thân lớn,
 * đầu nhỏ — dáng khủng long thật, không phải thú bốn chân kiểu chó/mèo.
 */
const Dinosaur: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    {/* đuôi dài thuôn dần ra sau */}
    <Tube pts={[[-0.95, 0.18, 0], [-1.75, 0.02, 0]]} r={0.24} c="#4d7c0f" seg={20} />
    <Tube pts={[[-1.75, 0.02, 0], [-2.45, -0.28, 0], [-2.95, -0.62, 0]]} r={0.13} c="#65a30d" seg={20} />
    <Ball p={[-2.98, -0.64, 0]} r={0.07} c="#65a30d" />
    {/* thân lớn + bụng sáng */}
    <OrgBall r={0.78} c="#65a30d" s={[1.62, 1.02, 0.92]} amp={0.02} />
    <OrgBall p={[0.05, -0.34, 0.3]} r={0.58} c="#d9f99d" s={[1.5, 0.72, 0.6]} amp={0.015} />
    {[[-0.55, 0.52], [0.05, 0.68], [0.6, 0.52]].map(([x, y], i) => (
      <Ball key={i} p={[x, y, 0.55]} r={0.13} c="#3f6212" />
    ))}
    {/* cổ dài vươn lên, đầu nhỏ */}
    <Tube pts={[[0.85, 0.28, 0], [1.32, 0.88, 0]]} r={0.26} c="#65a30d" seg={20} />
    <Tube pts={[[1.32, 0.88, 0], [1.68, 1.48, 0]]} r={0.18} c="#65a30d" seg={20} />
    <OrgBall p={[1.88, 1.62, 0.05]} r={0.27} c="#65a30d" s={[1.4, 0.78, 0.78]} amp={0.015} />
    <Ball p={[1.94, 1.72, 0.26]} r={0.055} c="#0f172a" />
    <Tube pts={[[2.02, 1.5, 0.22], [2.24, 1.52, 0.22]]} r={0.028} c="#3f6212" seg={12} />
    {/* 4 chân cột thẳng, bàn chân phẳng */}
    {[[-0.68, 0.3], [-0.68, -0.3], [0.68, 0.3], [0.68, -0.3]].map(([x, z], i) => (
      <group key={i}>
        <Tube pts={[[x, -0.5, z], [x, -1.28, z]]} r={0.19} c="#4d7c0f" seg={16} />
        <OrgBall p={[x + 0.06, -1.34, z]} r={0.2} c="#3f6212" s={[1.25, 0.45, 0.95]} amp={0.01} />
      </group>
    ))}
  </group>
);

/** Bài 22 Sinh 12 – Tiến hoá lớn và phát sinh chủng loại. */
const parts: ModelDef['parts'] = [
  { id: 'cay_phat_sinh', nameVi: 'Cây phát sinh chủng loại', nameEn: 'Phylogenetic tree', ipa: '/ˌfaɪləʊdʒəˈnetɪk triː/', color: '#92400e', stages: [0], descVi: 'Gốc tổ tiên chung, nút phân nhánh, ngọn loài; họ hàng gần khi chung nút gần.', descEn: 'Nodes show common ancestors.' },
  { id: 'phan_li_lon', nameVi: 'Phân li – bùng nổ đa dạng', nameEn: 'Adaptive radiation', ipa: '/əˈdæptɪv ˌreɪdiˈeɪʃn/', color: '#16a34a', stages: [1], descVi: 'Từ tổ tiên chung, nhiều nhánh thích nghi các ổ sinh thái khác nhau.', descEn: 'Lineages diversify into niches.' },
  { id: 'tuyet_chung', nameVi: 'Tuyệt chủng hàng loạt', nameEn: 'Mass extinction', ipa: '/mæs ɪkˈstɪŋkʃn/', color: '#dc2626', stages: [2], descVi: 'Môi trường biến đổi mạnh làm nhiều loài tuyệt chủng, mở ổ sinh thái mới.', descEn: 'Mass extinction opens niches.' },
  { id: 'chieu_huong', nameVi: 'Chiều hướng tiến hoá', nameEn: 'Trends of evolution', ipa: '/ˌbaɪəʊdaɪˈvɜːsəti/', color: '#0284c7', stages: [3], descVi: 'Thích nghi hoàn thiện, tổ chức cao dần, đa dạng phong phú.', descEn: 'Adaptation, organisation and diversity increase.' },
];
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => Math.max(0.001, kf(t, [0, 1, 2, 3].map(j => (j === i ? 1 : 0.001))));
  return (
    <group>
      <group scale={w(0)} position={[0, 0.1, 0]}>
        <Part id="cay_phat_sinh">
          <TreeBranch pts={[[0, -2.5, -0.2], [0, -1.25, -0.1]]} r={0.17} />
          <TreeBranch pts={[[0, -1.25, -0.1], [-1.85, -0.25, 0]]} r={0.13} />
          <TreeBranch pts={[[0, -1.25, -0.1], [1.85, -0.25, 0]]} r={0.13} />
          <TreeBranch pts={[[-1.85, -0.25, 0], [-3.15, 0.95, 0.05]]} r={0.1} />
          <TreeBranch pts={[[-1.85, -0.25, 0], [-0.75, 0.95, 0.05]]} r={0.1} />
          <TreeBranch pts={[[1.85, -0.25, 0], [0.85, 0.95, 0.05]]} r={0.1} />
          <TreeBranch pts={[[1.85, -0.25, 0], [3.15, 0.95, 0.05]]} r={0.1} />
          {/* cặp chị em cùng nút: trái hai chim, phải hai thú */}
          <Bird p={[-3.25, 1.55, 0.2]} s={0.78} c="#0284c7" beak={0.4} />
          <Bird p={[-0.8, 1.55, 0.2]} s={0.82} c="#db2777" beak={0.62} flip />
          <Quad p={[0.9, 1.45, 0.15]} s={0.72} c="#f59e0b" />
          <Quad p={[3.15, 1.45, 0.15]} s={0.78} c="#cbd5e1" />
          <Ball p={[0, -1.25, 0.35]} r={0.2} c="#dc2626" />
          <Ball p={[-1.85, -0.25, 0.35]} r={0.17} c="#f59e0b" /><Ball p={[1.85, -0.25, 0.35]} r={0.17} c="#16a34a" />
        </Part>
        <Tag show={stage === 0} p={[-2.0, 2.85, 0.4]} tone="sky">Hai chim chị em</Tag>
        <Tag show={stage === 0} p={[2.0, 2.85, 0.4]} tone="amber">Hai thú chị em</Tag>
        <Tag show={stage === 0} p={[0, -3.15, 0.4]} tone="amber">Gốc: tổ tiên chung</Tag>
        <Tag show={stage === 0} p={[-1.85, -0.95, 0.4]} tone="sky">Nút phân nhánh</Tag>
        <Tag show={stage === 0} p={[1.85, -0.95, 0.4]} tone="emerald">Chung nút gần = họ hàng gần</Tag>
      </group>
      <group scale={w(1)} position={[0, 0.15, 0]}>
        <Part id="phan_li_lon">
          <Quad p={[0, -1.55, 0.1]} s={0.85} c="#a8a29e" />
          <Bird p={[-3.15, 1.15, 0.15]} s={0.9} c="#0284c7" beak={0.45} />
          <Quad p={[-1.05, 1.0, 0.1]} s={0.95} c="#f59e0b" />
          <Quad p={[1.15, 1.05, 0.1]} s={1.0} c="#f8fafc" />
          <Bird p={[3.25, 1.2, 0.15]} s={0.85} c="#db2777" beak={0.3} flip />
          <Plant p={[-3.45, -1.35, -0.2]} s={0.95} pot={false} />
          <Plant p={[3.45, -1.35, -0.2]} s={0.95} pot={false} leaf="#65a30d" />
        </Part>
        {[-2.4, -0.8, 0.8, 2.4].map((x, i) => <Arrow key={i} a={[x * 0.35, -0.75, 0.4]} b={[x, 0.25, 0.4]} c="#16a34a" r={0.033} />)}
        <Tag show={stage === 1} p={[0, 2.65, 0.4]} tone="emerald">Bùng nổ phân li vào ổ sinh thái mới</Tag>
        <Tag show={stage === 1} p={[0, -2.85, 0.4]} tone="slate">Tổ tiên chung</Tag>
      </group>
      <group scale={w(2)} position={[0, 0.15, 0]}>
        <Part id="tuyet_chung">
          <Dinosaur p={[-1.35, -0.55, 0.1]} s={0.88} />
          <Ball p={[2.85, 2.05, 0.3]} r={0.62} c="#f59e0b" />
          <Tube pts={[[3.75, 2.95, 0.2], [3.05, 2.25, 0.25]]} r={0.14} c="#dc2626" seg={18} />
          <Quad p={[2.35, -1.35, 0.15]} s={0.68} c="#f59e0b" />
          <Bird p={[3.45, -0.65, 0.2]} s={0.68} c="#0284c7" beak={0.4} flip />
          <OrgBall p={[0, -2.25, -0.3]} r={1} c="#d6d3d1" o={0.8} s={[4.35, 0.45, 0.8]} amp={0.01} />
        </Part>
        <Tag show={stage === 2} p={[-2.15, 1.55, 0.4]} tone="slate">Khủng long tuyệt chủng</Tag>
        <Tag show={stage === 2} p={[2.85, 3.05, 0.4]} tone="rose">Biến đổi môi trường mạnh</Tag>
        <Tag show={stage === 2} p={[2.7, -2.65, 0.4]} tone="amber">Nhóm sống sót chiếm ổ trống</Tag>
      </group>
      <group scale={w(3)} position={[0, 0.15, 0]}>
        <Part id="chieu_huong">
          <Ball p={[-3.25, -1.25, 0.3]} r={0.34} c="#16a34a" /><Ball p={[-2.85, -0.95, 0.35]} r={0.22} c="#22c55e" />
          <Plant p={[-1.55, -0.75, 0]} s={1.0} pot={false} />
          <Bird p={[0.35, -0.35, 0.15]} s={0.95} c="#0284c7" beak={0.5} />
          <Quad p={[2.25, -0.55, 0.1]} s={1.05} c="#f59e0b" />
          <Ball p={[3.55, 0.85, 0.3]} r={0.42} c="#fda4af" /><OrgBall p={[3.55, -0.25, 0.15]} r={0.58} c="#db2777" s={[0.9, 1.3, 0.75]} amp={0.02} />
        </Part>
        <Arrow a={[-3.5, 0.75, 0.4]} b={[3.3, 1.85, 0.4]} c="#0284c7" r={0.04} />
        <Tag show={stage === 3} p={[-2.4, 1.65, 0.4]} tone="emerald">Thích nghi hoàn thiện</Tag>
        <Tag show={stage === 3} p={[0.35, 2.05, 0.4]} tone="sky">Tổ chức cơ thể cao dần</Tag>
        <Tag show={stage === 3} p={[2.9, 2.45, 0.4]} tone="rose">Đa dạng, phong phú</Tag>
        <Tag show={stage === 3} p={[0, -2.75, 0.4]} tone="slate">Không phải thang thẳng tới con người</Tag>
      </group>
      <Label id="cay_phat_sinh" p={[3.85, -1.9, 0.4]} anchor={[3.0, -0.9, 0.4]} />
      <Label id="phan_li_lon" p={[-3.85, -2.35, 0.4]} anchor={[-3.45, -1.9, 0.4]} onlySelected />
      <Label id="tuyet_chung" p={[-3.85, 2.35, 0.4]} anchor={[-3.6, 1.4, 0.4]} onlySelected />
      <Label id="chieu_huong" p={[-3.85, 0.15, 0.4]} anchor={[-3.25, -0.8, 0.4]} onlySelected />
    </group>
  );
};
const def: ModelDef = {
  id: 'b12_m22_macroevolution_phylogeny', titleVi: 'Tiến hoá lớn và phát sinh chủng loại', titleEn: 'Macroevolution and Phylogeny',
  source: 'SGK Sinh học 12 KNTT – Bài 22', parts,
  stages: [
    { titleVi: 'Cây phát sinh chủng loại', titleEn: 'Phylogenetic tree', descVi: 'Đọc họ hàng theo nút chung gần nhất.', descEn: 'Read relatedness by shared nodes.' },
    { titleVi: 'Bùng nổ phân li', titleEn: 'Adaptive radiation', descVi: 'Nhiều nhánh thích nghi ổ sinh thái khác nhau.', descEn: 'Lineages diversify into niches.' },
    { titleVi: 'Tuyệt chủng hàng loạt', titleEn: 'Mass extinction', descVi: 'Mở ổ sinh thái cho nhóm sống sót.', descEn: 'Extinction opens niches.' },
    { titleVi: 'Chiều hướng tiến hoá', titleEn: 'Evolutionary trends', descVi: 'Thích nghi, tổ chức cao, đa dạng phong phú.', descEn: 'Adaptation, organisation, diversity.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
