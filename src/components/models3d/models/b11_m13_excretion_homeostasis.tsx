import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Ring, Damp, kf } from '../engine';
import { OrgBall, Mol, V3 } from './b11_shared';

const parts: ModelDef['parts'] = [
  { id: 'kidney', nameVi: 'Thận', nameEn: 'Kidney', ipa: '/ˈkɪdni/', color: '#be123c', stages: [0], descVi: 'Thận lọc máu tạo nước tiểu, điều hoà nước, muối, pH; mỗi thận khoảng một triệu nephron.', descEn: 'Kidneys filter blood and regulate water, salts and pH.' },
  { id: 'homeostasis', nameVi: 'Cân bằng nội môi', nameEn: 'Homeostasis', ipa: '/ˌhəʊmiəˈsteɪsɪs/', color: '#0f766e', stages: [0, 3], descVi: 'Giữ nhiệt độ, pH, áp suất thẩm thấu, glucose, ion trong máu ổn định cho tế bào.', descEn: 'Keeping internal conditions stable.' },
  { id: 'nephron', nameVi: 'Nephron', nameEn: 'Nephron', ipa: '/ˈnefrɒn/', color: '#f59e0b', stages: [0, 1, 2], descVi: 'Đơn vị thận gồm cầu thận, nang Bowman, ống lượn gần, quai Henle, ống lượn xa, ống góp.', descEn: 'The functional unit of the kidney.' },
  { id: 'glomerulus', nameVi: 'Cầu thận và nang Bowman', nameEn: 'Glomerulus and Bowman capsule', ipa: '/ɡlɒˈmerjələs/', color: '#dc2626', stages: [1], descVi: 'Áp suất máu cao lọc nước, glucose, ion, urea qua cầu thận; protein lớn, tế bào máu ở lại.', descEn: 'High pressure filters water and small solutes.' },
  { id: 'filtrate', nameVi: 'Dịch lọc đầu tiên', nameEn: 'Initial filtrate', ipa: '/ˈfɪltreɪt/', color: '#38bdf8', stages: [1], descVi: 'Dịch lọc chứa chất cần thiết lẫn chất thải, sẽ được tái hấp thu và bài tiết tiếp ở ống thận.', descEn: 'Filtrate contains useful substances and wastes.' },
  { id: 'reabsorption', nameVi: 'Tái hấp thu ở ống thận', nameEn: 'Reabsorption', ipa: '/ˌriːəbˈzɔːpʃn/', color: '#16a34a', stages: [2], descVi: 'Glucose, amino acid, phần lớn nước, Na⁺ được tái hấp thu trở lại máu ở ống lượn gần, quai Henle.', descEn: 'Useful substances return to blood.' },
  { id: 'secretion', nameVi: 'Bài tiết ở ống thận', nameEn: 'Tubular secretion', ipa: '/sɪˈkriːʃn/', color: '#7c3aed', stages: [2], descVi: 'H⁺, K⁺, chất độc, thuốc được bài tiết thêm vào dịch ống thận, điều hoà pH.', descEn: 'H⁺, K⁺ and toxins are secreted into the tubule.' },
  { id: 'urine', nameVi: 'Nước tiểu và bàng quang', nameEn: 'Urine and bladder', ipa: '/ˈjʊərɪn/', color: '#d97706', stages: [2], descVi: 'Nước tiểu chính thức theo ống dẫn xuống bàng quang, thải qua niệu đạo.', descEn: 'Urine collects in the bladder.' },
  { id: 'adh', nameVi: 'ADH điều hoà nước', nameEn: 'ADH and water balance', ipa: '/ˌeɪ diː ˈeɪtʃ/', color: '#0284c7', stages: [3], descVi: 'Thiếu nước, ADH tăng tái hấp thu nước, nước tiểu ít, đặc; uống nhiều nước thì ngược lại.', descEn: 'ADH increases water reabsorption when dehydrated.' },
  { id: 'aldosterone', nameVi: 'Aldosterone điều hoà huyết áp', nameEn: 'Aldosterone', ipa: '/ælˈdɒstərəʊn/', color: '#ea580c', stages: [3], descVi: 'Huyết áp giảm, aldosterone tăng tái hấp thu Na⁺ và nước, nâng thể tích máu.', descEn: 'Aldosterone retains sodium and water.' },
  { id: 'glucose_control', nameVi: 'Insulin – glucagon điều hoà glucose', nameEn: 'Insulin and glucagon', ipa: '/ˈɪnsjəlɪn/', color: '#db2777', stages: [3], descVi: 'Insulin hạ glucose máu sau ăn, glucagon nâng glucose máu khi đói.', descEn: 'Insulin lowers, glucagon raises blood glucose.' },
];

/** Thận hình hạt đậu bo tròn, cắt mở thấy vùng tuỷ */
const Kidney: React.FC<{ p?: V3; s?: number; flip?: boolean }> = ({ p = [0, 0, 0], s = 1, flip }) => (
  <group position={p} scale={[flip ? -s : s, s, s]}>
    <OrgBall r={1.15} c="#be123c" s={[0.92, 1.35, 0.75]} amp={0.04} />
    <OrgBall p={[0.18, 0, 0.45]} r={0.88} c="#fb7185" s={[0.78, 1.22, 0.5]} amp={0.04} />
    {[-0.75, -0.3, 0.18, 0.62].map((y, i) => (
      <OrgBall key={i} p={[-0.18 + (i % 2) * 0.28, y, 0.78]} r={0.34} c="#881337" s={[0.85, 1.15, 0.45]} rot={[0, 0, i % 2 ? -0.5 : 0.5]} amp={0.03} />
    ))}
    <Tube pts={[[0.85, 0.35, 0.35], [1.45, 0.55, 0.4], [2.0, 0.75, 0.35]]} r={0.14} c="#dc2626" seg={28} />
    <Tube pts={[[0.85, -0.05, 0.35], [1.45, -0.15, 0.4], [2.0, -0.25, 0.35]]} r={0.15} c="#2563eb" seg={28} />
    <Tube pts={[[0.8, -0.5, 0.3], [1.25, -1.15, 0.35], [1.45, -1.9, 0.3]]} r={0.13} c="#fbbf24" seg={32} />
  </group>
);

/** Nephron: MỘT ống liên tục duy nhất —
 *  nang Bowman → ống lượn gần → quai Henle → ống lượn xa → ống góp.
 *  Các đoạn dùng chung đúng điểm nối, hạt dịch lọc chảy suốt ống để thấy liền mạch. */
const Nephron: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => {
  const proximal: V3[] = [[-1.3, 0.98, 0.45], [-0.78, 1.22, 0.5], [-0.12, 1.06, 0.45], [0.26, 0.66, 0.5], [-0.14, 0.36, 0.45], [-0.6, 0.25, 0.45]];
  const henle: V3[] = [[-0.6, 0.25, 0.45], [-0.45, -0.75, 0.5], [-0.3, -1.65, 0.45], [0.05, -1.9, 0.5], [0.3, -1.55, 0.45], [0.45, -0.6, 0.5], [0.6, 0.25, 0.45]];
  const distal: V3[] = [[0.6, 0.25, 0.45], [1.08, 0.62, 0.5], [1.62, 0.55, 0.45], [1.66, 0.05, 0.5], [1.98, -0.32, 0.45]];
  const collecting: V3[] = [[1.92, 1.2, 0.38], [1.95, 0.35, 0.42], [1.98, -0.32, 0.45], [2.02, -1.05, 0.4], [2.05, -1.75, 0.36]];
  return (
    <group position={p} scale={s}>
      {/* nang Bowman bao cầu thận, ống lượn gần bắt đầu ngay trong nang */}
      <OrgBall p={[-1.55, 1.05, 0.22]} r={0.62} c="#bae6fd" o={0.5} amp={0.03} />
      <Tube pts={[[-1.95, 1.35, 0.55], [-1.55, 1.55, 0.65], [-1.2, 1.25, 0.6], [-1.45, 0.85, 0.65], [-1.9, 0.9, 0.55], [-1.95, 1.35, 0.55]]} r={0.11} c="#dc2626" seg={60} />
      <Ring p={[-1.55, 1.05, 0.55]} R={0.6} r={0.045} c="#7dd3fc" />
      {/* ống liên tục: lượn gần → Henle → lượn xa đổ vào ống góp */}
      <Tube pts={proximal} r={0.17} c="#f59e0b" seg={64} />
      <Tube pts={henle} r={0.14} c="#38bdf8" seg={76} />
      <Tube pts={distal} r={0.16} c="#a78bfa" seg={56} />
      <Tube pts={collecting} r={0.2} c="#d97706" seg={56} />
      <Ball p={[1.92, 1.2, 0.38]} r={0.2} c="#d97706" />
      {/* khớp nối bo tròn tại điểm chuyển đoạn, không hở ống */}
      <Ball p={[-0.6, 0.25, 0.45]} r={0.16} c="#fbbf24" />
      <Ball p={[0.6, 0.25, 0.45]} r={0.16} c="#7dd3fc" />
      <Ball p={[1.98, -0.32, 0.45]} r={0.18} c="#d97706" />
      {/* dịch lọc chảy một mạch suốt ống */}
      <Flow path={[...proximal, ...henle.slice(1), ...distal.slice(1), [2.0, -1.05, 0.4] as V3, [2.05, -1.7, 0.36] as V3]
        .map(([x, y, z]) => [x, y, z + 0.2] as V3)}
        n={9} c="#e0f2fe" r={0.055} speed={0.16} />
    </group>
  );
};

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="kidney">
          <Kidney p={[-2.55, 0.25, 0]} s={1.05} />
          <Kidney p={[0.35, 0.25, -0.35]} s={0.92} flip />
          <Tag show={stage === 0} p={[-2.55, -2.15, 0]} tone="rose">Động mạch thận · tĩnh mạch thận</Tag>
          <Tag show={stage === 0} p={[0.35, -2.15, 0]} tone="amber">Ống dẫn nước tiểu</Tag>
        </Part>
        <Part id="nephron">
          <Nephron p={[2.75, 0.15, 0]} s={0.82} />
          <Tag show={stage === 0} p={[2.75, -2.35, 0]} tone="amber">~1 triệu nephron / thận</Tag>
        </Part>
        <Part id="homeostasis">
          <Ring p={[-1.1, 2.35, 0.45]} R={0.62} r={0.055} c="#0f766e" />
          <Ball p={[-1.1, 2.97, 0.55]} r={0.14} c="#14b8a6" />
          <Tag show={stage === 0} p={[-1.1, 3.35, 0]} tone="emerald">pH · thẩm thấu · glucose ổn định</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(1)}>
        <Part id="glomerulus">
          <OrgBall p={[-1.35, 0.25, 0]} r={1.55} c="#bae6fd" o={0.55} s={[1.1, 1.05, 0.75]} amp={0.03} />
          <Tube pts={[[-2.55, 0.95, 0.65], [-1.85, 1.35, 0.8], [-1.05, 1.1, 0.75], [-0.75, 0.45, 0.85], [-1.25, -0.15, 0.8], [-2.05, -0.35, 0.75], [-2.6, 0.25, 0.7], [-2.55, 0.95, 0.65]]} r={0.2} c="#dc2626" seg={80} />
          <Tube pts={[[-3.85, 1.55, 0.45], [-3.15, 1.15, 0.6], [-2.6, 0.95, 0.65]]} r={0.24} c="#b91c1c" seg={32} />
          <Tube pts={[[-0.8, 0.5, 0.7], [-0.15, 0.95, 0.6], [0.45, 1.35, 0.5]]} r={0.2} c="#2563eb" seg={32} />
          <Ball p={[-1.85, 0.75, 1.0]} r={0.24} c="#f43f5e" s={[1, 1, 0.55]} />
          <Ball p={[-1.15, 0.15, 1.0]} r={0.24} c="#f43f5e" s={[1, 1, 0.55]} />
          <Tag show={stage === 1} p={[-3.35, 2.25, 0]} tone="rose">Máu vào áp suất cao</Tag>
          <Tag show={stage === 1} p={[0.65, 2.05, 0]} tone="sky">Protein, tế bào máu ở lại</Tag>
        </Part>
        <Part id="filtrate">
          {[[-2.2, -0.85], [-1.55, -1.05], [-0.9, -0.8]].map(([x, y], i) => (
            <Ball key={i} p={[x, y, 0.85]} r={0.13} c={['#38bdf8', '#f59e0b', '#a78bfa'][i]} />
          ))}
          <Flow path={[[-1.65, -0.25, 0.9], [-1.45, -0.75, 0.95], [-1.1, -1.15, 0.9], [-0.35, -1.35, 0.85], [0.55, -1.3, 0.8]]} n={5} c="#38bdf8" r={0.07} speed={0.45} />
          <Tube pts={[[0.35, -1.3, 0.45], [1.25, -1.05, 0.5], [2.05, -1.35, 0.45], [2.9, -1.1, 0.5]]} r={0.24} c="#f59e0b" seg={50} />
          <Tag show={stage === 1} p={[-0.85, -2.25, 0]} tone="sky">Nước · glucose · ion · urea qua màng lọc</Tag>
        </Part>
        <Part id="nephron">
          <Nephron p={[2.85, 0.75, 0]} s={0.72} />
          <Tag show={stage === 1} p={[2.85, -2.15, 0]} tone="amber">Dịch lọc vào ống lượn gần</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(2)}>
        <Part id="nephron">
          <Nephron p={[-1.55, 0.15, 0]} s={1.05} />
          <Tag show={stage === 2} p={[-3.15, 2.05, 0]} tone="amber">Ống lượn gần</Tag>
          <Tag show={stage === 2} p={[-1.55, -2.65, 0]} tone="sky">Quai Henle</Tag>
          <Tag show={stage === 2} p={[0.65, 1.85, 0]} tone="sky">Ống lượn xa · ống góp</Tag>
        </Part>
        <Part id="reabsorption">
          <Tube pts={[[-2.45, 1.55, 0.75], [-1.55, 2.15, 0.85], [-0.45, 2.35, 0.8], [0.75, 2.2, 0.75]]} r={0.17} c="#dc2626" seg={50} />
          <Mol kind="glucose" p={[-2.15, 1.0, 0.95]} s={0.8} />
          <Flow path={[[-2.1, 0.75, 0.95], [-1.95, 1.35, 1.0], [-1.75, 1.9, 0.95]]} n={3} c="#16a34a" r={0.07} speed={0.45} />
          <Flow path={[[-1.35, -0.85, 0.9], [-1.15, -0.15, 0.95], [-0.95, 0.65, 0.9], [-0.75, 1.55, 0.9], [-0.55, 2.15, 0.85]]} n={5} c="#38bdf8" r={0.065} speed={0.45} offset={0.25} />
          <Tag show={stage === 2} p={[-0.35, 2.95, 0]} tone="emerald">Glucose, nước, Na⁺ về máu</Tag>
        </Part>
        <Part id="secretion">
          <Flow path={[[1.55, 1.55, 0.85], [1.15, 1.0, 0.9], [0.75, 0.55, 0.85]]} n={3} c="#7c3aed" r={0.07} speed={0.45} />
          <Ball p={[1.75, 1.75, 0.8]} r={0.15} c="#7c3aed" /><Ball p={[2.05, 1.35, 0.8]} r={0.13} c="#a78bfa" />
          <Tag show={stage === 2} p={[1.95, 2.45, 0]} tone="sky">H⁺, K⁺, chất độc vào ống thận</Tag>
        </Part>
        <Part id="urine">
          <Tube pts={[[0.65, -1.55, 0.45], [1.55, -1.85, 0.5], [2.35, -1.65, 0.45]]} r={0.15} c="#fbbf24" seg={40} />
          <OrgBall p={[3.15, -1.25, 0.25]} r={0.82} c="#fde68a" s={[0.95, 1.15, 0.75]} amp={0.04} />
          <OrgBall p={[3.15, -1.45, 0.65]} r={0.55} c="#f59e0b" s={[0.9, 1.0, 0.5]} amp={0.03} />
          <Flow path={[[0.75, -1.5, 0.75], [1.6, -1.8, 0.8], [2.4, -1.6, 0.75]]} n={3} c="#d97706" r={0.065} speed={0.45} />
          <Tag show={stage === 2} p={[3.15, -2.65, 0]} tone="amber">Bàng quang chứa nước tiểu</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(3)}>
        <Part id="adh">
          <OrgBall p={[-3.05, 1.25, 0.15]} r={0.72} c="#fda4af" s={[1.1, 0.95, 0.8]} amp={0.05} />
          <OrgBall p={[-3.0, 0.45, 0.45]} r={0.36} c="#e11d48" amp={0.03} />
          <Flow path={[[-2.75, 0.25, 0.7], [-2.35, -0.35, 0.75], [-2.1, -0.95, 0.7]]} n={3} c="#0284c7" r={0.065} speed={0.45} />
          <Nephron p={[-1.55, -0.85, 0]} s={0.62} />
          <Tag show={stage === 3} p={[-3.05, 2.45, 0]} tone="sky">Thiếu nước → ADH tăng</Tag>
          <Tag show={stage === 3} p={[-2.15, -2.65, 0]} tone="sky">Tái hấp thu nước · nước tiểu ít, đặc</Tag>
        </Part>
        <Part id="aldosterone">
          <OrgBall p={[0.35, 1.05, 0.1]} r={0.62} c="#fdba74" s={[1.35, 0.72, 0.75]} amp={0.04} />
          <Kidney p={[0.15, -0.95, 0]} s={0.62} />
          <Flow path={[[0.45, 0.55, 0.65], [0.55, 0.0, 0.7], [0.75, -0.55, 0.65]]} n={3} c="#ea580c" r={0.065} speed={0.45} />
          <Arrow a={[1.55, -1.55, 0.6]} b={[1.55, -0.75, 0.6]} c="#ea580c" r={0.05} />
          <Tag show={stage === 3} p={[0.45, 2.15, 0]} tone="amber">Tuyến trên thận tiết aldosterone</Tag>
          <Tag show={stage === 3} p={[1.15, -2.65, 0]} tone="amber">Giữ Na⁺, nước → huyết áp tăng lại</Tag>
        </Part>
        <Part id="glucose_control">
          <OrgBall p={[3.0, 1.05, 0.1]} r={0.58} c="#f9a8d4" s={[1.75, 0.62, 0.75]} rot={[0, 0, -0.2]} amp={0.04} />
          <Mol kind="glucose" p={[2.45, -0.15, 0.7]} s={0.95} />
          <Mol kind="glucose" p={[3.55, -0.35, 0.7]} s={0.8} />
          <Flow path={[[2.8, 0.55, 0.7], [2.65, 0.1, 0.75], [2.5, -0.35, 0.72]]} n={3} c="#db2777" r={0.065} speed={0.45} />
          <Tag show={stage === 3} p={[3.0, 2.15, 0]} tone="rose">Tuỵ: insulin · glucagon</Tag>
          <Tag show={stage === 3} p={[3.0, -1.55, 0]} tone="rose">Sau ăn insulin hạ glucose</Tag>
          <Tag show={stage === 3} p={[3.0, -2.35, 0]} tone="amber">Khi đói glucagon nâng glucose</Tag>
        </Part>
        <Part id="homeostasis">
          <Ring p={[0.15, 2.85, 0.45]} R={0.45} r={0.05} c="#0f766e" />
          <Ball p={[0.15, 3.3, 0.55]} r={0.12} c="#14b8a6" />
        </Part>
      </Damp>

      <Label id="kidney" p={[-1.15, 2.35, 0]} anchor={[-2.2, 1.45, 0.7]} />
      <Label id="homeostasis" p={[kf(t, [-1.1, 5.5, 5.5, 0.15]), kf(t, [3.0, 0, 0, 3.55]), 0]} anchor={[kf(t, [-1.1, 5.5, 5.5, 0.15]), kf(t, [2.95, 0, 0, 3.3]), 0.6]} onlySelected />
      <Label id="nephron" p={[kf(t, [2.75, 2.85, -1.55, 5.5]), kf(t, [2.05, 2.55, 2.55, 0]), 0]} anchor={[kf(t, [2.6, 2.7, -2.6, 5.5]), kf(t, [1.35, 1.55, 1.45, 0]), 0.75]} onlySelected />
      <Label id="glomerulus" p={[-1.35, 2.75, 0]} anchor={[-1.45, 1.35, 0.9]} />
      <Label id="filtrate" p={[1.45, -2.25, 0]} anchor={[1.35, -1.15, 0.75]} onlySelected />
      <Label id="reabsorption" p={[-2.55, 2.95, 0]} anchor={[-2.1, 1.55, 0.95]} onlySelected />
      <Label id="secretion" p={[2.65, 3.0, 0]} anchor={[1.85, 1.85, 0.85]} onlySelected />
      <Label id="urine" p={[3.15, 0.15, 0]} anchor={[3.15, -0.55, 0.8]} />
      <Label id="adh" p={[-3.05, 3.05, 0]} anchor={[-3.0, 1.95, 0.7]} onlySelected />
      <Label id="aldosterone" p={[0.45, 2.95, 0]} anchor={[0.4, 1.55, 0.7]} onlySelected />
      <Label id="glucose_control" p={[3.0, 2.95, 0]} anchor={[3.0, 1.55, 0.7]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m13_excretion_homeostasis',
  titleVi: 'Bài tiết và cân bằng nội môi',
  titleEn: 'Excretion and Homeostasis',
  source: 'SGK Sinh học 11 KNTT – Bài 13',
  parts,
  stages: [
    { titleVi: 'Thận và nephron', titleEn: 'Kidneys and nephrons', descVi: 'Thận lọc máu, điều hoà nước, muối, pH; mỗi thận khoảng một triệu nephron.', descEn: 'Kidneys filter blood through millions of nephrons.' },
    { titleVi: 'Lọc ở cầu thận', titleEn: 'Filtration at the glomerulus', descVi: 'Áp suất cao lọc nước, glucose, ion, urea; protein lớn và tế bào máu ở lại trong máu.', descEn: 'Water and small solutes are filtered out.' },
    { titleVi: 'Tái hấp thu và bài tiết', titleEn: 'Reabsorption and secretion', descVi: 'Ống thận nhặt lại glucose, nước, Na⁺, bài tiết H⁺, K⁺, chất độc tạo nước tiểu.', descEn: 'Useful substances return, wastes are secreted.' },
    { titleVi: 'Điều hoà nội môi bằng hormone', titleEn: 'Hormonal regulation', descVi: 'ADH điều hoà nước, aldosterone điều hoà huyết áp, insulin – glucagon điều hoà glucose.', descEn: 'ADH, aldosterone, insulin and glucagon keep balance.' },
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
