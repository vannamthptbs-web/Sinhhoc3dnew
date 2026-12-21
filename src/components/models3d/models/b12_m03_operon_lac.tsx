import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Bob, kf } from '../engine';
import { OrgBall, V3 } from './b11_shared';

/**
 * Bài 3 Sinh 12 – Operon lac: cùng một đoạn DNA, protein ức chế đóng/mở
 * operator theo lactose, RNA polymerase trượt phiên mã, enzyme phân giải
 * lactose. Timeline nội suy liên tục (quá trình thật), không chuyển cảnh.
 */
const parts: ModelDef['parts'] = [
  { id: 'promoter', nameVi: 'Promoter (P)', nameEn: 'Promoter', ipa: '/prəˈməʊtə/', color: '#16a34a', descVi: 'Vị trí RNA polymerase bám vào để khởi đầu phiên mã các gene cấu trúc của operon.', descEn: 'Where RNA polymerase binds to start transcribing the structural genes.' },
  { id: 'operator', nameVi: 'Operator (O)', nameEn: 'Operator', ipa: '/ˈɒpəreɪtə/', color: '#dc2626', descVi: 'Vị trí protein ức chế bám vào; khi operator bị chiếm, RNA polymerase không phiên mã được lacZ, lacY, lacA.', descEn: 'Where the repressor binds; when occupied, RNA polymerase cannot transcribe lacZ, lacY and lacA.' },
  { id: 'structural', nameVi: 'Gene cấu trúc lacZ – lacY – lacA', nameEn: 'Structural genes lacZ, lacY, lacA', ipa: '/ˈstrʌktʃərəl dʒiːnz/', color: '#0284c7', descVi: 'Ba gene mã hoá enzyme vận chuyển và phân giải lactose; lacZ mã hoá β-galactosidase cắt lactose thành glucose và galactose.', descEn: 'Code for lactose transport and breakdown enzymes; lacZ codes for beta-galactosidase.' },
  { id: 'repressor', nameVi: 'Protein ức chế (lacI)', nameEn: 'Repressor protein', ipa: '/rɪˈpresə/', color: '#7c3aed', stages: [1, 2, 3], descVi: 'Do gene điều hoà lacI mã hoá. Không có lactose: bám operator đóng operon. Có allolactose gắn vào: biến đổi cấu hình, rời operator.', descEn: 'Coded by lacI. Without lactose it blocks the operator; allolactose inactivates it and it leaves.' },
  { id: 'polymerase', nameVi: 'RNA polymerase', nameEn: 'RNA polymerase', ipa: '/ɑːr en ˈeɪ pəˈlɪməreɪz/', color: '#ea580c', stages: [1, 2, 3], descVi: 'Enzyme bám promoter, trượt dọc DNA tổng hợp mRNA theo nguyên tắc bổ sung khi operon mở.', descEn: 'Binds the promoter and slides along DNA synthesising mRNA when the operon is on.' },
  { id: 'lactose', nameVi: 'Lactose – allolactose', nameEn: 'Lactose and allolactose', ipa: '/ˈlæktəʊs/', color: '#f59e0b', stages: [2, 3], descVi: 'Lactose trong môi trường chuyển thành allolactose – chất cảm ứng gắn protein ức chế, mở operon để vi khuẩn dùng lactose làm nguồn năng lượng.', descEn: 'Lactose is converted to allolactose, the inducer that inactivates the repressor and switches the operon on.' },
  { id: 'mrna_enzyme', nameVi: 'mRNA và enzyme phân giải lactose', nameEn: 'mRNA and lactose enzymes', ipa: '/ˈenzaɪmz/', color: '#0d9488', stages: [2, 3], descVi: 'mRNA chung của lacZ/Y/A được dịch mã tạo các enzyme hấp thụ và phân giải lactose thành glucose + galactose.', descEn: 'The shared lac mRNA is translated into enzymes that take up and split lactose into glucose and galactose.' },
];

/** Đoạn DNA bo tròn hai sợi xoắn nhẹ, tô màu theo vùng */
const DnaSegment: React.FC<{ x0: number; x1: number; c: string }> = ({ x0, x1, c }) => {
  const n = Math.max(4, Math.round((x1 - x0) / 0.22));
  const top: V3[] = [], bot: V3[] = [];
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const ph = x * 2.4;
    top.push([x, Math.sin(ph) * 0.17, Math.cos(ph) * 0.17]);
    bot.push([x, -Math.sin(ph) * 0.17, -Math.cos(ph) * 0.17]);
  }
  return (
    <group>
      <Tube pts={top} r={0.085} c={c} seg={64} />
      <Tube pts={bot} r={0.085} c={c} seg={64} />
      {Array.from({ length: Math.floor(n / 2) }).map((_, i) => {
        const x = x0 + ((x1 - x0) * (i * 2 + 1)) / n;
        const ph = x * 2.4;
        return <Tube key={i} pts={[[x, Math.sin(ph) * 0.17, Math.cos(ph) * 0.17], [x, 0, 0], [x, -Math.sin(ph) * 0.17, -Math.cos(ph) * 0.17]]} r={0.04} c="#e2e8f0" seg={16} />;
      })}
    </group>
  );
};

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  // Protein ức chế: GĐ1 chưa có (chỉ cấu trúc operon), GĐ2 mới bám operator đóng operon,
  // GĐ3-4 rời operator khi có lactose
  const repX = kf(t, [-3.7, -1.55, -2.9, -3.15]);
  const repY = kf(t, [1.35, 0.42, 1.55, 1.75]);
  // RNA polymerase: GĐ1 chưa xuất hiện, GĐ2 chờ ở promoter (bị chặn), GĐ3-4 trượt phiên mã
  const polX = kf(t, [-2.7, -2.55, 0.7, 2.9]);
  const mrnaLen = kf(t, [0.001, 0.001, 0.62, 1]);
  return (
    <group>
      {/* DNA operon: lacI | P | O | lacZ | lacY | lacA */}
      <group position={[0, -0.55, 0]}>
        <DnaSegment x0={-4.15} x1={-3.25} c="#a78bfa" />
        <Part id="promoter"><DnaSegment x0={-3.15} x1={-2.25} c="#22c55e" /></Part>
        <Part id="operator"><DnaSegment x0={-2.15} x1={-1.15} c="#ef4444" /></Part>
        <Part id="structural">
          <DnaSegment x0={-1.0} x1={0.75} c="#0284c7" />
          <DnaSegment x0={0.9} x1={2.25} c="#0ea5e9" />
          <DnaSegment x0={2.4} x1={3.55} c="#38bdf8" />
        </Part>
        <DnaSegment x0={3.65} x1={4.15} c="#94a3b8" />
      </group>
      <Tag p={[-3.7, -1.35, 0.2]} tone="slate">lacI</Tag>
      <Tag p={[-2.7, -1.35, 0.2]} tone="emerald">P</Tag>
      <Tag p={[-1.65, -1.35, 0.2]} tone="rose">O</Tag>
      <Tag p={[-0.12, -1.35, 0.2]} tone="sky">lacZ</Tag>
      <Tag p={[1.57, -1.35, 0.2]} tone="sky">lacY</Tag>
      <Tag p={[2.97, -1.35, 0.2]} tone="sky">lacA</Tag>

      {/* Protein ức chế */}
      <Part id="repressor" position={[repX, repY, 0.35]}>
        <OrgBall r={0.46} c="#7c3aed" s={[1.05, 1.2, 0.9]} amp={0.04} />
        <OrgBall p={[0.34, 0.3, 0.22]} r={0.26} c="#a78bfa" amp={0.04} />
        <OrgBall p={[-0.36, 0.26, 0.18]} r={0.23} c="#8b5cf6" amp={0.04} />
        <Ball p={[0.1, -0.42, 0.3]} r={0.13} c="#ddd6fe" />
      </Part>

      {/* RNA polymerase trượt dọc DNA */}
      <Part id="polymerase" position={[polX, -0.35, 0.45]}>
        <OrgBall r={0.52} c="#f97316" o={0.94} s={[1.2, 0.95, 0.9]} amp={0.045} />
        <OrgBall p={[0.42, 0.32, 0.2]} r={0.3} c="#fb923c" amp={0.04} />
        <OrgBall p={[-0.45, 0.28, 0.15]} r={0.27} c="#ea580c" amp={0.04} />
      </Part>

      {/* Lactose / allolactose tới gắn protein ức chế */}
      <Part id="lactose">
        <Bob amp={0.06} speed={1.2}>
          <group position={[kf(t, [4.6, 4.6, repX + 0.55, repX + 0.55]), kf(t, [2.6, 2.6, repY + 0.45, repY + 0.45]), 0.6]}>
            <Ball r={0.2} c="#f59e0b" /><Ball p={[0.3, 0.1, 0.05]} r={0.17} c="#fbbf24" />
            <Tube pts={[[0.08, 0.02, 0], [0.2, 0.06, 0.02]]} r={0.045} c="#fde68a" seg={12} />
          </group>
        </Bob>
        {[[3.3, 2.35], [3.95, 1.75], [2.75, 1.85]].map(([x, y], i) => (
          <group key={i} position={[x, y, 0.25]}>
            <Ball r={0.16} c="#f59e0b" /><Ball p={[0.24, 0.08, 0.04]} r={0.14} c="#fcd34d" />
          </group>
        ))}
      </Part>
      <Tag show={stage >= 2} p={[3.45, 2.95, 0.3]} tone="amber">Lactose trong môi trường</Tag>
      <Tag show={stage === 1} p={[0.35, 1.05, 0.4]} tone="rose">Operon ĐÓNG – không phiên mã</Tag>
      <Tag show={stage >= 2} p={[2.05, 2.35, 0.3]} tone="emerald">Operon MỞ – phiên mã lacZ/Y/A</Tag>

      {/* mRNA mọc ra sau polymerase + enzyme phân giải lactose */}
      <Part id="mrna_enzyme">
        <group position={[-1.0, 0.55, 0.55]} scale={[Math.max(0.001, mrnaLen), 1, 1]}>
          <Tube pts={[[0, 0, 0], [1.1, 0.28, 0.08], [2.2, 0.05, -0.05], [3.3, 0.32, 0.06], [4.3, 0.12, 0]]} r={0.075} c="#0d9488" seg={70} />
          {[0.5, 1.3, 2.1, 2.9, 3.7].map((x, i) => (
            <OrgBall key={i} p={[x, 0.16 + (i % 2) * 0.12, 0.14]} r={0.15} c={['#2dd4bf', '#fbbf24', '#f472b6', '#4ade80', '#60a5fa'][i]} s={[1.3, 0.75, 0.85]} />
          ))}
        </group>
        {/* β-galactosidase cắt lactose -> glucose + galactose (giai đoạn 3) */}
        <group position={[2.55, kf(t, [3.4, 3.4, 3.4, 0.95]), 0.55]}>
          <OrgBall r={0.42} c="#0d9488" s={[1.15, 0.9, 0.9]} amp={0.04} />
          <Ball p={[0.15, 0.28, 0.3]} r={0.14} c="#99f6e4" />
        </group>
        <group position={[3.65, kf(t, [3.4, 3.4, 3.4, 0.8]), 0.55]}>
          <Ball r={0.18} c="#f59e0b" /><Ball p={[0.55, -0.25, 0.05]} r={0.16} c="#fbbf24" />
        </group>
      </Part>
      <Tag show={stage === 3} p={[3.15, 0.05, 0.6]} tone="emerald">Lactose → glucose + galactose</Tag>
      {stage >= 2 && <Flow path={[[polX + 0.4, 0.15, 0.6], [polX + 0.1, 0.65, 0.6], [Math.max(-0.9, polX - 0.5), 0.8, 0.6]]} n={3} c="#2dd4bf" r={0.055} speed={0.45} />}
      {stage >= 1 && <Arrow a={[-3.1, -2.0, 0.2]} b={[3.6, -2.0, 0.2]} c="#64748b" r={0.032} />}
      <Tag show={stage >= 1} p={[0.25, -2.38, 0.2]} tone="slate">Chiều phiên mã</Tag>

      <Label id="promoter" p={[-2.7, 0.75, 0.2]} anchor={[-2.7, -0.35, 0.2]} onlySelected />
      <Label id="operator" p={[-1.65, -2.75, 0.2]} anchor={[-1.65, -0.8, 0.2]} onlySelected />
      <Label id="structural" p={[2.95, -2.8, 0.2]} anchor={[2.4, -0.8, 0.2]} />
      <Label id="repressor" p={[repX + 1.3, repY + 1.45, 0.4]} anchor={[repX + 0.25, repY + 0.55, 0.4]} />
      <Label id="polymerase" p={[polX - 1.35, 1.6, 0.5]} anchor={[polX - 0.3, 0.25, 0.5]} />
      <Label id="lactose" p={[3.45, 3.55, 0.3]} anchor={[3.45, 2.55, 0.3]} onlySelected />
      <Label id="mrna_enzyme" p={[-0.55, 1.85, 0.6]} anchor={[0.35, 0.85, 0.6]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m03_operon_lac',
  titleVi: 'Operon lac ở E. coli',
  titleEn: 'The lac Operon in E. coli',
  source: 'SGK Sinh học 12 KNTT – Bài 3',
  parts,
  stages: [
    { titleVi: 'Cấu trúc operon lac', titleEn: 'Structure of the lac operon', descVi: 'Promoter (P) – operator (O) – ba gene cấu trúc lacZ, lacY, lacA; gene điều hoà lacI mã hoá protein ức chế.', descEn: 'Promoter, operator and structural genes lacZ, lacY, lacA; lacI codes for the repressor.' },
    { titleVi: 'Không có lactose – operon đóng', titleEn: 'No lactose – operon off', descVi: 'Protein ức chế bám operator, RNA polymerase không phiên mã được gene cấu trúc; vi khuẩn không lãng phí tạo enzyme.', descEn: 'The repressor blocks the operator, so the structural genes are not transcribed.' },
    { titleVi: 'Có lactose – operon mở', titleEn: 'Lactose present – operon on', descVi: 'Allolactose gắn protein ức chế làm nó rời operator; RNA polymerase trượt phiên mã lacZ, lacY, lacA tạo mRNA chung.', descEn: 'Allolactose inactivates the repressor; RNA polymerase transcribes lacZ, lacY and lacA.' },
    { titleVi: 'Enzyme phân giải lactose', titleEn: 'Enzymes break down lactose', descVi: 'mRNA được dịch mã tạo enzyme hấp thụ và phân giải lactose thành glucose + galactose để lấy năng lượng; hết lactose, operon đóng lại.', descEn: 'Enzymes take up and split lactose into glucose and galactose; when lactose runs out, the operon switches off.' },
  ],
  Scene,
  camera: [0, 0.3, 10.4],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  transitionSec: 4,
};
export default def;
