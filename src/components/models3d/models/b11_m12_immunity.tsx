import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Ring, Damp, Rod, kf } from '../engine';
import { OrgBall, V3 } from './b11_shared';

const parts: ModelDef['parts'] = [
  { id: 'barrier', nameVi: 'Hàng rào da, niêm mạc', nameEn: 'Skin and mucosa barrier', ipa: '/ˈbæriə/', color: '#f59e0b', stages: [0], descVi: 'Da, niêm mạc, chất nhầy, acid dịch vị, lysozyme ngăn và diệt mầm bệnh từ bên ngoài.', descEn: 'Skin and mucosa block pathogens.' },
  { id: 'phagocyte', nameVi: 'Thực bào', nameEn: 'Phagocytes', ipa: '/ˈfæɡəsaɪt/', color: '#a78bfa', stages: [0], descVi: 'Bạch cầu trung tính, đại thực bào nuốt và tiêu hoá vi khuẩn xâm nhập.', descEn: 'White cells engulf and digest bacteria.' },
  { id: 'inflammation', nameVi: 'Phản ứng viêm và sốt', nameEn: 'Inflammation and fever', ipa: '/ˌɪnfləˈmeɪʃn/', color: '#f43f5e', stages: [0], descVi: 'Vùng tổn thương sưng, nóng, đỏ, đau; sốt ức chế mầm bệnh, tăng hoạt động bạch cầu.', descEn: 'Inflammation brings white cells to injured tissue.' },
  { id: 'antigen', nameVi: 'Kháng nguyên', nameEn: 'Antigen', ipa: '/ˈæntɪdʒən/', color: '#dc2626', stages: [1, 2], descVi: 'Phân tử lạ trên bề mặt vi khuẩn, virus kích thích đáp ứng miễn dịch đặc hiệu.', descEn: 'Foreign molecules triggering specific immunity.' },
  { id: 'b_cell', nameVi: 'Lympho B và tương bào', nameEn: 'B cells and plasma cells', ipa: '/biː sel/', color: '#38bdf8', stages: [1], descVi: 'Lympho B hoạt hoá nhân lên, biệt hoá thành tương bào tiết kháng thể.', descEn: 'Activated B cells become antibody-secreting plasma cells.' },
  { id: 'antibody', nameVi: 'Kháng thể', nameEn: 'Antibody', ipa: '/ˈæntibɒdi/', color: '#2563eb', stages: [1], descVi: 'Kháng thể gắn đặc hiệu vào kháng nguyên, trung hoà độc tố, đánh dấu mầm bệnh cho thực bào.', descEn: 'Antibodies bind specific antigens.' },
  { id: 't_killer', nameVi: 'Lympho T độc', nameEn: 'Cytotoxic T cells', ipa: '/ˌsaɪtəˈtɒksɪk/', color: '#16a34a', stages: [2], descVi: 'T độc nhận diện và tiêu diệt tế bào nhiễm virus, tế bào ung thư.', descEn: 'Killer T cells destroy infected cells.' },
  { id: 't_helper', nameVi: 'Lympho T hỗ trợ', nameEn: 'Helper T cells', ipa: '/ˈhelpə/', color: '#0f766e', stages: [2], descVi: 'T hỗ trợ điều phối đáp ứng của lympho B và T độc; HIV tấn công tế bào này.', descEn: 'Helper T cells coordinate immune responses.' },
  { id: 'memory_cell', nameVi: 'Tế bào nhớ miễn dịch', nameEn: 'Memory cells', ipa: '/ˈmeməri sel/', color: '#d97706', stages: [2, 3], descVi: 'Tế bào nhớ B, T sống lâu giúp đáp ứng thứ cấp nhanh và mạnh khi gặp lại kháng nguyên.', descEn: 'Memory cells enable fast secondary responses.' },
  { id: 'vaccine', nameVi: 'Vaccine – miễn dịch chủ động', nameEn: 'Vaccine and active immunity', ipa: '/ˈvæksiːn/', color: '#22c55e', stages: [3], descVi: 'Kháng nguyên làm yếu, bất hoạt kích thích cơ thể tự tạo kháng thể và tế bào nhớ lâu dài.', descEn: 'Vaccines train long-lasting active immunity.' },
  { id: 'passive', nameVi: 'Miễn dịch bị động', nameEn: 'Passive immunity', ipa: '/ˈpæsɪv/', color: '#f472b6', stages: [3], descVi: 'Nhận kháng thể có sẵn từ mẹ hoặc huyết thanh: tác dụng nhanh, ngắn, không trí nhớ.', descEn: 'Ready-made antibodies act fast but briefly.' },
];

/** Vi khuẩn có kháng nguyên tua ra */
const Bacterium: React.FC<{ p?: V3; s?: number; c?: string }> = ({ p = [0, 0, 0], s = 1, c = '#84cc16' }) => (
  <group position={p} scale={s}>
    <OrgBall r={0.62} c={c} s={[1.45, 0.85, 0.8]} amp={0.05} />
    {Array.from({ length: 10 }).map((_, i) => {
      const a = (i / 10) * Math.PI * 2;
      const x = Math.cos(a) * 0.82, y = Math.sin(a) * 0.5;
      return (
        <group key={i}>
          <Rod a={[x * 0.8, y * 0.8, 0.35]} b={[x, y, 0.5]} r={0.035} c="#dc2626" />
          <Ball p={[x, y, 0.52]} r={0.09} c="#f43f5e" />
        </group>
      );
    })}
    <Tube pts={[[-0.5, 0.1, 0.5], [-0.1, -0.15, 0.58], [0.35, 0.08, 0.5]]} r={0.07} c="#365314" seg={28} />
  </group>
);

/** Kháng thể hình chữ Y */
const Antibody: React.FC<{ p?: V3; s?: number; rot?: V3; c?: string }> = ({ p = [0, 0, 0], s = 1, rot, c = '#2563eb' }) => (
  <group position={p} scale={s} rotation={rot}>
    <Tube pts={[[0, -0.55, 0], [0, -0.05, 0.05], [0, 0.18, 0]]} r={0.09} c={c} seg={20} />
    <Tube pts={[[0, 0.15, 0], [-0.28, 0.5, 0.05], [-0.42, 0.78, 0]]} r={0.085} c={c} seg={20} />
    <Tube pts={[[0, 0.15, 0], [0.28, 0.5, 0.05], [0.42, 0.78, 0]]} r={0.085} c={c} seg={20} />
    <Ball p={[-0.42, 0.82, 0.05]} r={0.12} c="#38bdf8" /><Ball p={[0.42, 0.82, 0.05]} r={0.12} c="#38bdf8" />
  </group>
);

/** Tế bào lympho tròn có nhân lớn */
const Lymphocyte: React.FC<{ p?: V3; s?: number; c?: string; nc?: string }> = ({ p = [0, 0, 0], s = 1, c = '#bae6fd', nc = '#2563eb' }) => (
  <group position={p} scale={s}>
    <OrgBall r={0.72} c={c} o={0.9} amp={0.04} />
    <OrgBall p={[0, 0, 0.35]} r={0.46} c={nc} amp={0.03} />
    {Array.from({ length: 8 }).map((_, i) => {
      const a = (i / 8) * Math.PI * 2 + 0.4;
      return <Ball key={i} p={[Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0.3]} r={0.1} c={nc} />;
    })}
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="barrier">
          <OrgBall p={[-2.85, 0.1, -0.2]} r={1.05} c="#fbbf24" s={[0.55, 1.65, 0.75]} amp={0.03} />
          <OrgBall p={[-2.45, 0.1, 0.15]} r={1.0} c="#fde68a" s={[0.42, 1.55, 0.65]} amp={0.03} />
          <Bacterium p={[-3.95, 1.15, 0.45]} s={0.72} />
          <Bacterium p={[-3.85, -0.75, 0.45]} s={0.6} c="#a3e635" />
          <Arrow a={[-3.35, 1.0, 0.65]} b={[-2.95, 0.85, 0.65]} c="#dc2626" r={0.045} />
          <Ring p={[-2.78, 0.82, 0.72]} R={0.3} r={0.05} c="#dc2626" />
          <Rod a={[-2.98, 0.62, 0.78]} b={[-2.58, 1.02, 0.78]} r={0.045} c="#dc2626" />
          <Tag show={stage === 0} p={[-3.15, -2.15, 0]} tone="amber">Da, niêm mạc chặn mầm bệnh</Tag>
        </Part>
        <Part id="phagocyte">
          <OrgBall p={[0.15, 0.25, 0]} r={1.2} c="#c4b5fd" o={0.92} s={[1.15, 1.0, 0.8]} amp={0.09} />
          <OrgBall p={[-0.15, 0.45, 0.55]} r={0.5} c="#7c3aed" s={[1.25, 0.8, 0.55]} amp={0.05} />
          <Bacterium p={[0.65, -0.25, 0.72]} s={0.68} />
          <Tube pts={[[-0.85, 0.95, 0.55], [-0.2, 1.25, 0.65], [0.55, 1.05, 0.6], [1.05, 0.45, 0.55]]} r={0.16} c="#a78bfa" seg={40} />
          <Tag show={stage === 0} p={[0.15, -1.85, 0]} tone="sky">Đại thực bào nuốt vi khuẩn</Tag>
        </Part>
        <Part id="inflammation">
          <Tube pts={[[2.05, -1.35, 0.2], [2.65, -0.45, 0.35], [3.25, 0.45, 0.3], [3.8, 1.3, 0.2]]} r={0.34} c="#f43f5e" seg={50} />
          <Tube pts={[[2.15, -1.2, 0.5], [2.75, -0.35, 0.62], [3.35, 0.5, 0.55]]} r={0.17} c="#fecdd3" seg={50} />
          {[2.45, 2.95, 3.45].map((x, i) => <Ball key={i} p={[x, -0.75 + i * 0.8, 0.72]} r={0.2} c="#ffffff" />)}
          <OrgBall p={[3.15, -1.15, 0.35]} r={0.62} c="#fb7185" o={0.85} s={[1.25, 0.8, 0.65]} amp={0.06} />
          <Flow path={[[2.35, -1.05, 0.7], [2.9, -0.25, 0.78], [3.45, 0.6, 0.7]]} n={4} c="#ffffff" r={0.08} speed={0.45} />
          <Tag show={stage === 0} p={[3.05, -2.25, 0]} tone="rose">Viêm: sưng, nóng, đỏ, đau</Tag>
          <Tag show={stage === 0} p={[3.35, 2.05, 0]} tone="rose">Sốt ức chế mầm bệnh</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(1)}>
        <Part id="antigen">
          <Bacterium p={[-2.65, 0.35, 0.25]} s={1.35} />
          <Ring p={[-2.65, 0.35, 0.95]} R={1.25} r={0.045} c="#fda4af" />
          <Tag show={stage === 1} p={[-2.65, -1.65, 0]} tone="rose">Kháng nguyên trên bề mặt mầm bệnh</Tag>
        </Part>
        <Part id="b_cell">
          <Lymphocyte p={[0.55, 0.95, 0.2]} s={1.05} />
          <Lymphocyte p={[1.65, -0.75, 0.25]} s={0.92} c="#dbeafe" nc="#1d4ed8" />
          <Arrow a={[-1.15, 0.65, 0.65]} b={[-0.35, 0.9, 0.65]} c="#0284c7" r={0.045} />
          <Tag show={stage === 1} p={[0.55, 2.45, 0]} tone="sky">Lympho B nhận diện kháng nguyên</Tag>
          <Tag show={stage === 1} p={[1.75, -2.15, 0]} tone="sky">Tương bào tiết kháng thể</Tag>
        </Part>
        <Part id="antibody">
          <Antibody p={[-1.55, 1.55, 0.75]} s={0.95} rot={[0, 0, -0.7]} />
          <Antibody p={[-3.75, -0.55, 0.75]} s={0.9} rot={[0, 0, 0.9]} />
          <Antibody p={[-1.7, -0.85, 0.75]} s={0.9} rot={[0, 0, 2.5]} />
          <Antibody p={[3.25, 0.85, 0.6]} s={1.05} />
          <Antibody p={[3.85, -0.55, 0.6]} s={0.9} rot={[0, 0, -0.5]} />
          <Flow path={[[2.35, -0.55, 0.75], [1.2, -0.15, 0.8], [0.0, 0.15, 0.8], [-1.25, 0.3, 0.8]]} n={5} c="#2563eb" r={0.07} speed={0.45} />
          <Tag show={stage === 1} p={[3.45, -1.85, 0]} tone="sky">Kháng thể gắn khớp kháng nguyên</Tag>
          <Tag show={stage === 1} p={[3.45, 2.25, 0]} tone="sky">Trung hoà · đánh dấu thực bào</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(2)}>
        <Part id="antigen">
          <OrgBall p={[-2.55, -0.15, 0]} r={1.2} c="#fecdd3" o={0.92} s={[1.1, 1.0, 0.8]} amp={0.05} />
          <OrgBall p={[-2.75, 0.05, 0.55]} r={0.55} c="#e11d48" amp={0.04} />
          {Array.from({ length: 9 }).map((_, i) => {
            const a = (i / 9) * Math.PI * 2;
            return <Ball key={i} p={[-2.55 + Math.cos(a) * 1.18, -0.15 + Math.sin(a) * 1.05, 0.55]} r={0.13} c="#dc2626" />;
          })}
          <Tag show={stage === 2} p={[-2.55, -2.15, 0]} tone="rose">Tế bào nhiễm virus trình kháng nguyên</Tag>
        </Part>
        <Part id="t_killer">
          <Lymphocyte p={[0.15, 0.75, 0.3]} s={1.12} c="#bbf7d0" nc="#15803d" />
          <Flow path={[[-0.55, 0.55, 0.8], [-1.15, 0.35, 0.85], [-1.65, 0.15, 0.8]]} n={4} c="#16a34a" r={0.075} speed={0.55} />
          <Ring p={[-2.55, -0.15, 1.0]} R={1.42} r={0.05} c="#16a34a" />
          <Tag show={stage === 2} p={[0.15, 2.35, 0]} tone="emerald">T độc tiết chất diệt tế bào đích</Tag>
        </Part>
        <Part id="t_helper">
          <Lymphocyte p={[2.45, 1.05, 0.25]} s={0.95} c="#99f6e4" nc="#0f766e" />
          <Arrow a={[1.75, 0.95, 0.7]} b={[0.95, 0.85, 0.7]} c="#0f766e" r={0.04} />
          <Tag show={stage === 2} p={[2.65, 2.45, 0]} tone="emerald">T hỗ trợ điều phối B và T độc</Tag>
          <Tag show={stage === 2} p={[2.75, 0.0, 0]} tone="rose">HIV tấn công T hỗ trợ</Tag>
        </Part>
        <Part id="memory_cell">
          <Lymphocyte p={[1.35, -1.25, 0.3]} s={0.82} c="#fde68a" nc="#d97706" />
          <Lymphocyte p={[2.75, -1.45, 0.3]} s={0.75} c="#fef3c7" nc="#b45309" />
          <Tag show={stage === 2} p={[2.05, -2.65, 0]} tone="amber">Tế bào nhớ sống lâu</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(3)}>
        <Part id="vaccine">
          <group position={[-2.85, 0.75, 0.35]} rotation={[0, 0, -0.65]}>
            <CylLike />
          </group>
          <Bacterium p={[-1.55, -0.55, 0.4]} s={0.72} c="#a3e635" />
          <Ring p={[-1.55, -0.55, 0.95]} R={0.72} r={0.05} c="#16a34a" />
          <Rod a={[-2.05, -1.05, 1.0]} b={[-1.05, -0.05, 1.0]} r={0.05} c="#16a34a" />
          <Tag show={stage === 3} p={[-2.35, -2.05, 0]} tone="emerald">Kháng nguyên yếu, bất hoạt</Tag>
          <Tag show={stage === 3} p={[-2.85, 2.35, 0]} tone="emerald">Tiêm vaccine</Tag>
        </Part>
        <Part id="memory_cell">
          <Lymphocyte p={[0.45, 0.85, 0.25]} s={0.95} c="#fde68a" nc="#d97706" />
          <Antibody p={[0.15, -0.75, 0.65]} s={0.9} />
          <Antibody p={[1.05, -0.95, 0.65]} s={0.8} rot={[0, 0, -0.4]} />
          <Arrow a={[-0.85, -0.35, 0.7]} b={[-0.25, 0.45, 0.7]} c="#d97706" r={0.045} />
          <Tag show={stage === 3} p={[0.55, 2.35, 0]} tone="amber">Tự tạo kháng thể + tế bào nhớ</Tag>
          <Tag show={stage === 3} p={[0.55, -2.15, 0]} tone="amber">Chủ động: bảo vệ lâu dài</Tag>
        </Part>
        <Part id="passive">
          <OrgBall p={[3.05, 0.75, 0.1]} r={0.95} c="#fbcfe8" o={0.92} s={[0.95, 1.2, 0.75]} amp={0.04} />
          <Antibody p={[2.75, 0.55, 0.75]} s={0.85} c="#db2777" />
          <Antibody p={[3.45, 1.05, 0.75]} s={0.75} rot={[0, 0, 0.45]} c="#ec4899" />
          <Flow path={[[3.05, -0.15, 0.7], [3.0, -0.75, 0.72], [2.95, -1.3, 0.7]]} n={3} c="#db2777" r={0.065} speed={0.45} />
          <Tag show={stage === 3} p={[3.05, 2.35, 0]} tone="rose">Kháng thể có sẵn từ mẹ, huyết thanh</Tag>
          <Tag show={stage === 3} p={[3.05, -2.15, 0]} tone="rose">Bị động: nhanh, ngắn, không nhớ</Tag>
        </Part>
      </Damp>

      <Label id="barrier" p={[-2.85, 2.55, 0]} anchor={[-2.75, 1.65, 0.6]} />
      <Label id="phagocyte" p={[0.15, 2.25, 0]} anchor={[0.15, 1.35, 0.7]} />
      <Label id="inflammation" p={[3.15, 2.85, 0]} anchor={[3.55, 1.15, 0.6]} onlySelected />
      <Label id="antigen" p={[kf(t, [5.5, -2.65, -2.55, 5.5]), kf(t, [0, 2.35, 1.85, 0]), 0]} anchor={[kf(t, [5.5, -2.65, -2.55, 5.5]), kf(t, [0, 1.35, 0.95, 0]), 0.95]} />
      <Label id="b_cell" p={[1.15, 3.05, 0]} anchor={[0.75, 1.75, 0.7]} onlySelected />
      <Label id="antibody" p={[3.45, 3.0, 0]} anchor={[3.3, 1.65, 0.75]} onlySelected />
      <Label id="t_killer" p={[0.15, 3.0, 0]} anchor={[0.15, 1.65, 0.8]} onlySelected />
      <Label id="t_helper" p={[2.65, 3.05, 0]} anchor={[2.5, 1.85, 0.7]} onlySelected />
      <Label id="memory_cell" p={[kf(t, [5.5, 5.5, 2.05, 0.55]), kf(t, [0, 0, -0.35, 3.0]), 0]} anchor={[kf(t, [5.5, 5.5, 1.6, 0.5]), kf(t, [0, 0, -1.15, 1.65]), 0.8]} onlySelected />
      <Label id="vaccine" p={[-2.55, 3.0, 0]} anchor={[-2.75, 1.65, 0.7]} />
      <Label id="passive" p={[3.05, 3.05, 0]} anchor={[3.05, 1.85, 0.7]} onlySelected />
    </group>
  );
};

/** Ống tiêm vaccine */
const CylLike: React.FC = () => (
  <group>
    <Tube pts={[[0, -1.05, 0], [0, 0.55, 0]]} r={0.34} c="#bae6fd" seg={24} />
    <Tube pts={[[0, -0.75, 0.22], [0, 0.35, 0.22]]} r={0.2} c="#22c55e" seg={20} />
    <Rod a={[0, -1.05, 0.1]} b={[0, -1.75, 0.1]} r={0.035} c="#64748b" />
    <Rod a={[-0.55, 0.62, 0.1]} b={[0.55, 0.62, 0.1]} r={0.07} c="#38bdf8" />
    <Rod a={[0, 0.62, 0.1]} b={[0, 1.25, 0.1]} r={0.07} c="#94a3b8" />
    <OrgBall p={[0, 1.38, 0.1]} r={0.34} c="#38bdf8" s={[1.5, 0.45, 0.6]} amp={0.01} />
  </group>
);

const def: ModelDef = {
  id: 'b11_m12_immunity',
  titleVi: 'Miễn dịch ở người và động vật',
  titleEn: 'Immunity in Humans and Animals',
  source: 'SGK Sinh học 11 KNTT – Bài 12',
  parts,
  stages: [
    { titleVi: 'Miễn dịch không đặc hiệu', titleEn: 'Innate immunity', descVi: 'Hàng rào da, niêm mạc, thực bào, viêm và sốt chống mọi mầm bệnh, không trí nhớ.', descEn: 'Barriers, phagocytes, inflammation and fever.' },
    { titleVi: 'Kháng nguyên – kháng thể, lympho B', titleEn: 'Antigen, antibody and B cells', descVi: 'Lympho B thành tương bào tiết kháng thể gắn đặc hiệu vào kháng nguyên.', descEn: 'B cells secrete specific antibodies.' },
    { titleVi: 'Lympho T và tế bào nhớ', titleEn: 'T cells and memory cells', descVi: 'T độc diệt tế bào nhiễm virus, T hỗ trợ điều phối, tế bào nhớ giúp đáp ứng thứ cấp.', descEn: 'Killer and helper T cells plus memory cells.' },
    { titleVi: 'Vaccine và miễn dịch bị động', titleEn: 'Vaccines and passive immunity', descVi: 'Vaccine tạo miễn dịch chủ động lâu dài; kháng thể có sẵn cho miễn dịch bị động ngắn hạn.', descEn: 'Active immunity from vaccines, passive from antibodies.' },
  ],
  Scene,
  camera: [0, 0.35, 10.2],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
};
export default def;
