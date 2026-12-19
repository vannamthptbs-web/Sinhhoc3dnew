import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Ring, Damp, Cyl, Rod, kf } from '../engine';
import { OrgBall, Mol, V3 } from './b11_shared';

const parts: ModelDef['parts'] = [
  { id: 'soaking', nameVi: 'Ngâm hạt nước ấm khoảng 40 °C', nameEn: 'Soaking seeds in warm water', ipa: '/ˈsəʊkɪŋ/', color: '#f59e0b', stages: [0], descVi: 'Khoảng 5 g hạt chắc ngâm nước ấm khoảng 40 °C trong khoảng 2 giờ: hạt hút nước nhanh, vỏ mềm, enzyme hoạt hoá.', descEn: 'About 5 g of seeds soaked in warm water at about 40 °C for about 2 hours.' },
  { id: 'petri_seeds', nameVi: 'Ủ hạt nảy mầm trên đĩa petri', nameEn: 'Germinating seeds on a petri dish', ipa: '/ˈpetri dɪʃ/', color: '#16a34a', stages: [0], descVi: 'Rải hạt vào đĩa petri lót giấy thấm ẩm, phủ giấy thấm ướt, đậy nắp, để 30–35 °C trong 1–2 ngày.', descEn: 'Seeds on moist filter paper in a petri dish at 30–35 °C for 1–2 days.' },
  { id: 'jar_a', nameVi: 'Chuông A (có hạt nảy mầm)', nameEn: 'Bell jar A (with seeds)', ipa: '/bel dʒɑː/', color: '#dc2626', stages: [1], descVi: 'Chuông A chứa đĩa hạt nảy mầm và một cốc nước vôi trong, để khoảng 1 giờ.', descEn: 'Jar A contains germinating seeds and a cup of limewater for about 1 hour.' },
  { id: 'jar_b', nameVi: 'Chuông B đối chứng', nameEn: 'Control bell jar B', ipa: '/kənˈtrəʊl/', color: '#64748b', stages: [1], descVi: 'Chuông B chỉ chứa cốc nước vôi trong, không có hạt, làm đối chứng loại trừ CO₂ sẵn trong không khí.', descEn: 'Jar B contains limewater only, as a control.' },
  { id: 'limewater', nameVi: 'Cốc nước vôi trong', nameEn: 'Cup of limewater', ipa: '/ˈlaɪmwɔːtə/', color: '#38bdf8', stages: [1], descVi: 'Nước vôi trong hấp thụ CO₂ tạo kết tủa CaCO₃: CO₂ + Ca(OH)₂ → CaCO₃↓ + H₂O.', descEn: 'Limewater absorbs CO₂ and forms a calcium carbonate precipitate.' },
  { id: 'cloudy_limewater', nameVi: 'Nước vôi chuông A bị đục', nameEn: 'Cloudy limewater in jar A', ipa: '/ˈklaʊdi/', color: '#f43f5e', stages: [2], descVi: 'Sau khoảng 1 giờ, bề mặt cốc nước vôi chuông A xuất hiện váng đục kết tủa trắng CaCO₃.', descEn: 'After about 1 hour, a white cloudy film of CaCO₃ appears in jar A.' },
  { id: 'clear_control', nameVi: 'Nước vôi đối chứng vẫn trong', nameEn: 'Clear control limewater', ipa: '/klɪə/', color: '#0284c7', stages: [2], descVi: 'Cốc nước vôi chuông B vẫn trong vì không có nguồn CO₂.', descEn: 'Limewater in jar B stays clear with no source of CO₂.' },
  { id: 'co2_release', nameVi: 'CO₂ từ hô hấp của hạt', nameEn: 'CO₂ from seed respiration', ipa: '/ˌkɑːbən daɪˈɒksaɪd/', color: '#475569', stages: [2, 3], descVi: 'Hạt nảy mầm hô hấp mạnh, phân giải chất dự trữ, hấp thụ O₂ và thải CO₂ làm đục nước vôi.', descEn: 'Germinating seeds respire strongly, taking in O₂ and releasing CO₂.' },
  { id: 'germinating_seed', nameVi: 'Hạt nảy mầm hô hấp mạnh', nameEn: 'Strongly respiring germinating seed', ipa: '/ˈdʒɜːmɪneɪtɪŋ siːd/', color: '#d97706', stages: [3], descVi: 'Hạt nảy mầm phân giải chất dự trữ nuôi phôi nên hô hấp rất mạnh, thải nhiều CO₂ trong thời gian ngắn.', descEn: 'Germinating seeds break down reserves to feed the embryo and respire strongly.' },
  { id: 'embryo', nameVi: 'Phôi hạt (rễ mầm, chồi mầm)', nameEn: 'Seed embryo', ipa: '/ˈembriəʊ/', color: '#22c55e', stages: [3], descVi: 'Rễ mầm và chồi mầm sinh trưởng nhờ năng lượng ATP và chất dinh dưỡng từ chất dự trữ của hạt.', descEn: 'The young root and shoot grow using ATP and nutrients from seed reserves.' },
  { id: 'why_not_plant', nameVi: 'Vì sao không dùng cây xanh?', nameEn: 'Why not use a green plant?', ipa: '/ɡriːn plɑːnt/', color: '#0f766e', stages: [3], descVi: 'Cây xanh quang hợp hấp thụ CO₂ khi có sáng làm nhiễu kết quả và cồng kềnh khó bố trí trong chuông.', descEn: 'A green plant would absorb CO₂ in photosynthesis and is bulky under a bell jar.' },
];

/** Hạt đậu bo mềm có rễ mầm, chồi mầm */
const Seed: React.FC<{ p?: V3; s?: number; sprout?: boolean; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, sprout, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    <OrgBall r={0.34} c="#d6a35c" s={[0.88, 1.28, 0.8]} amp={0.03} />
    <OrgBall p={[0.12, 0.18, 0.24]} r={0.16} c="#fbbf24" s={[0.7, 1.1, 0.45]} amp={0.02} />
    {sprout && (
      <>
        <Tube pts={[[0.05, -0.4, 0.1], [0.18, -0.75, 0.12], [0.3, -1.05, 0.1]]} r={0.045} c="#fef3c7" seg={24} />
        <Tube pts={[[0.02, 0.42, 0.1], [-0.08, 0.75, 0.12], [-0.18, 1.0, 0.1]]} r={0.04} c="#22c55e" seg={24} />
        <OrgBall p={[-0.38, 1.12, 0.15]} r={0.2} c="#22c55e" s={[1.45, 0.55, 0.4]} rot={[0, 0, 0.55]} />
        <OrgBall p={[0.05, 1.2, 0.15]} r={0.2} c="#16a34a" s={[1.45, 0.55, 0.4]} rot={[0, 0, -0.45]} />
      </>
    )}
  </group>
);

/** Chuông thuỷ tinh úp */
const BellJar: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <Cyl p={[0, -0.55, 0]} rt={1.08} rb={1.15} h={2.1} c="#bae6fd" o={0.2} open />
    <OrgBall p={[0, 0.5, 0]} r={1.08} c="#bae6fd" o={0.2} s={[1, 0.78, 1]} amp={0.008} />
    <Ring p={[0, -1.6, 0]} R={1.15} r={0.05} c="#7dd3fc" rot={[Math.PI / 2, 0, 0]} />
    <Ball p={[0, 1.42, 0]} r={0.16} c="#7dd3fc" />
  </group>
);

/** Cốc nước vôi: trong hoặc đục */
const LimeCup: React.FC<{ p?: V3; cloudy?: boolean; s?: number }> = ({ p = [0, 0, 0], cloudy, s = 1 }) => (
  <group position={p} scale={s}>
    <Cyl rt={0.52} rb={0.45} h={0.95} c="#bae6fd" o={0.3} open />
    <OrgBall p={[0, -0.48, 0]} r={0.46} c="#bae6fd" o={0.3} s={[1, 0.3, 1]} amp={0.01} />
    <Ring p={[0, 0.48, 0]} R={0.52} r={0.035} c="#7dd3fc" rot={[Math.PI / 2, 0, 0]} />
    <Cyl p={[0, -0.16, 0]} rt={0.47} rb={0.42} h={0.62} c={cloudy ? '#f1f5f9' : '#e0f2fe'} o={cloudy ? 0.92 : 0.55} />
    <OrgBall p={[0, 0.16, 0]} r={0.47} c={cloudy ? '#ffffff' : '#bae6fd'} o={cloudy ? 0.98 : 0.7} s={[1, 0.16, 1]} amp={cloudy ? 0.06 : 0.01} />
    {cloudy && [[-0.25, 0.28], [0.05, 0.34], [0.3, 0.26], [-0.05, 0.2]].map(([x, y], i) => (
      <Ball key={i} p={[x, y, 0.3]} r={0.09} c="#ffffff" />
    ))}
  </group>
);

/** Đĩa petri hạt nảy mầm */
const PetriSeeds: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <Cyl rt={0.85} rb={0.8} h={0.22} c="#bae6fd" o={0.35} open />
    <OrgBall p={[0, -0.1, 0]} r={0.8} c="#fef9c3" s={[1, 0.18, 1]} amp={0.02} />
    <Ring p={[0, 0.11, 0]} R={0.85} r={0.04} c="#7dd3fc" rot={[Math.PI / 2, 0, 0]} />
    {[[-0.45, 0.25], [-0.1, 0.42], [0.3, 0.3], [-0.35, -0.15], [0.05, -0.05], [0.45, -0.2], [-0.05, -0.45]].map(([x, z], i) => (
      <Seed key={i} p={[x, 0.22, z]} s={0.62} sprout={i % 2 === 0} rot={[Math.PI / 2.3, 0, i * 0.8]} />
    ))}
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* Cảnh 0: chuẩn bị hạt nảy mầm */}
      <Damp exact s={w(0)}>
        <Part id="soaking">
          <group position={[-2.35, -0.85, 0]}>
            <Cyl rt={0.95} rb={0.82} h={1.85} c="#bae6fd" o={0.28} open />
            <OrgBall p={[0, -0.93, 0]} r={0.83} c="#bae6fd" o={0.3} s={[1, 0.3, 1]} amp={0.01} />
            <Ring p={[0, 0.93, 0]} R={0.95} r={0.045} c="#7dd3fc" rot={[Math.PI / 2, 0, 0]} />
            <Cyl p={[0, -0.28, 0]} rt={0.86} rb={0.76} h={1.25} c="#38bdf8" o={0.5} />
            <OrgBall p={[0, 0.35, 0]} r={0.86} c="#7dd3fc" o={0.65} s={[1, 0.14, 1]} amp={0.01} />
            {[[-0.45, -0.55], [-0.05, -0.7], [0.4, -0.5], [-0.25, -0.15], [0.25, -0.1]].map(([x, y], i) => (
              <Seed key={i} p={[x, y, 0.45]} s={0.85} rot={[0, 0, i * 0.7]} />
            ))}
            {/* nhiệt kế */}
            <Rod a={[0.72, 1.55, 0.4]} b={[0.45, 0.15, 0.4]} r={0.045} c="#e2e8f0" />
            <Ball p={[0.43, 0.05, 0.42]} r={0.11} c="#dc2626" />
            <Rod a={[0.68, 1.35, 0.46]} b={[0.5, 0.35, 0.46]} r={0.025} c="#dc2626" />
          </group>
          <Tag show={stage === 0} p={[-2.35, -2.55, 0]} tone="amber">Ngâm khoảng 2 giờ · nước ấm khoảng 40 °C</Tag>
          <Flow path={[[-3.15, 0.65, 0.55], [-3.0, 1.15, 0.55], [-2.9, 1.6, 0.5]]} n={3} c="#fb923c" r={0.055} speed={0.45} />
        </Part>
        <Arrow a={[-1.05, -0.35, 0.4]} b={[-0.2, -0.35, 0.4]} c="#16a34a" r={0.05} />
        <Part id="petri_seeds">
          <PetriSeeds p={[1.65, -1.15, 0]} s={1.35} />
          <OrgBall p={[1.65, -0.35, 0.15]} r={0.9} c="#fef9c3" o={0.55} s={[1.25, 0.22, 0.95]} amp={0.03} />
          <Tag show={stage === 0} p={[1.65, -2.55, 0]} tone="emerald">Giấy thấm ẩm · 30–35 °C · 1–2 ngày</Tag>
          <Seed p={[3.35, 0.65, 0.4]} s={1.25} sprout rot={[0, 0, -0.4]} />
          <Tag show={stage === 0} p={[3.3, 2.35, 0]} tone="emerald">Hạt nảy mầm</Tag>
        </Part>
      </Damp>

      {/* Cảnh 1: bố trí chuông A – B */}
      <Damp exact s={w(1)}>
        <OrgBall p={[0, -2.15, -0.2]} r={0.7} c="#e7e5e4" s={[4.8, 0.42, 0.9]} amp={0.02} />
        <Part id="jar_a">
          <BellJar p={[-2.15, -0.35, 0]} s={1.12} />
          <PetriSeeds p={[-2.7, -1.75, 0.45]} s={0.82} />
          <Tag show={stage === 1} p={[-2.15, 2.05, 0]} tone="rose">Chuông A</Tag>
        </Part>
        <Part id="limewater">
          <LimeCup p={[-1.45, -1.55, 0.55]} s={0.95} />
          <Tag show={stage === 1} p={[-1.45, -2.65, 0]} tone="sky">Nước vôi trong</Tag>
        </Part>
        <Part id="jar_b">
          <BellJar p={[2.15, -0.35, 0]} s={1.12} />
          <LimeCup p={[2.15, -1.55, 0.55]} s={1.05} />
          <Tag show={stage === 1} p={[2.15, 2.05, 0]} tone="slate">Chuông B · đối chứng</Tag>
          <Tag show={stage === 1} p={[2.15, -2.65, 0]} tone="slate">Chỉ nước vôi, không hạt</Tag>
        </Part>
        <Tag show={stage === 1} p={[0, 2.75, 0]} tone="amber">Để khoảng 1 giờ trong phòng thí nghiệm</Tag>
      </Damp>

      {/* Cảnh 2: kết quả nước vôi đục */}
      <Damp exact s={w(2)}>
        <Part id="co2_release">
          <PetriSeeds p={[-2.85, -1.55, 0.3]} s={1.05} />
          <Mol kind="co2" p={[-2.5, 0.15, 0.6]} s={1.45} />
          <Mol kind="co2" p={[-1.75, 0.75, 0.6]} s={1.25} />
          <Flow path={[[-2.7, -0.85, 0.65], [-2.25, -0.05, 0.7], [-1.55, 0.55, 0.65], [-0.85, 0.75, 0.6]]} n={5} c="#64748b" r={0.07} speed={0.45} />
          <Tag show={stage === 2} p={[-2.7, -2.65, 0]} tone="slate">Hạt hô hấp thải CO₂</Tag>
        </Part>
        <Part id="cloudy_limewater">
          <LimeCup p={[-0.35, -0.55, 0.4]} cloudy s={1.85} />
          <Tag show={stage === 2} p={[-0.35, -2.65, 0]} tone="rose">Chuông A: váng đục CaCO₃</Tag>
          <Tag show={stage === 2} p={[-0.35, 1.95, 0]} tone="rose">CO₂ + Ca(OH)₂ → CaCO₃↓ + H₂O</Tag>
        </Part>
        <Part id="clear_control">
          <LimeCup p={[2.65, -0.85, 0.4]} s={1.55} />
          <Tag show={stage === 2} p={[2.65, -2.65, 0]} tone="sky">Chuông B: vẫn trong</Tag>
          <Ball p={[3.7, 1.35, 0.5]} r={0.3} c="#22c55e" />
          <Rod a={[3.5, 1.15, 0.65]} b={[3.65, 0.95, 0.65]} r={0.05} c="#ffffff" />
          <Rod a={[3.65, 0.95, 0.65]} b={[3.95, 1.5, 0.65]} r={0.05} c="#ffffff" />
        </Part>
      </Damp>

      {/* Cảnh 3: giải thích */}
      <Damp exact s={w(3)}>
        <Part id="germinating_seed">
          <Seed p={[-2.15, 0.1, 0.3]} s={2.15} sprout rot={[0, 0, -0.35]} />
          <OrgBall p={[-2.5, -0.15, 0.75]} r={0.42} c="#fde68a" o={0.85} s={[0.9, 1.3, 0.5]} rot={[0, 0, -0.35]} />
          <Tag show={stage === 3} p={[-2.85, -1.35, 0]} tone="amber">Chất dự trữ</Tag>
        </Part>
        <Part id="embryo">
          <Arrow a={[-1.55, 1.15, 0.55]} b={[-1.05, 1.55, 0.55]} c="#22c55e" r={0.04} />
          <Tag show={stage === 3} p={[-0.55, 1.95, 0]} tone="emerald">Chồi mầm · rễ mầm sinh trưởng</Tag>
        </Part>
        <Part id="co2_release">
          <Mol kind="o2" p={[-3.6, 1.75, 0.6]} s={1.35} />
          <Flow path={[[-3.3, 1.5, 0.65], [-2.85, 1.15, 0.7], [-2.45, 0.85, 0.7]]} n={3} c="#38bdf8" r={0.06} speed={0.45} />
          <Mol kind="co2" p={[0.15, 0.55, 0.6]} s={1.4} />
          <Flow path={[[-1.15, 0.15, 0.7], [-0.55, 0.35, 0.7], [-0.05, 0.5, 0.65]]} n={3} c="#64748b" r={0.065} speed={0.45} offset={0.3} />
          <Mol kind="atp" p={[-0.35, -0.85, 0.65]} s={1.55} />
          <Flow path={[[-1.35, -0.75, 0.7], [-0.9, -0.85, 0.7], [-0.55, -0.88, 0.68]]} n={3} c="#fbbf24" r={0.06} speed={0.5} />
          <Tag show={stage === 3} p={[-0.35, -1.75, 0]} tone="amber">ATP + nhiệt nuôi phôi</Tag>
          <Tag show={stage === 3} p={[-1.15, 2.85, 0]} tone="rose">Hô hấp mạnh → nhiều CO₂, hiện tượng rõ</Tag>
        </Part>
        <Part id="why_not_plant">
          <group position={[2.75, -0.35, 0]}>
            <Tube pts={[[0, -1.35, 0], [0.05, -0.3, 0], [0, 0.75, 0]]} r={0.08} c="#15803d" seg={32} />
            <OrgBall p={[-0.7, 1.05, 0.1]} r={0.42} c="#22c55e" s={[1.55, 0.6, 0.4]} rot={[0, 0, 0.55]} />
            <OrgBall p={[0.72, 1.3, 0.1]} r={0.42} c="#16a34a" s={[1.55, 0.6, 0.4]} rot={[0, 0, -0.5]} />
            <OrgBall p={[0, -1.65, -0.1]} r={0.5} c="#b45309" s={[1.5, 0.7, 0.8]} amp={0.03} />
            <Ring R={0.85} r={0.06} c="#dc2626" />
            <Rod a={[-0.6, -0.6, 0.55]} b={[0.6, 0.6, 0.55]} r={0.055} c="#dc2626" />
          </group>
          <Mol kind="co2" p={[1.55, 1.65, 0.55]} s={1.2} />
          <Flow path={[[1.85, 1.45, 0.6], [2.25, 1.2, 0.6], [2.6, 1.05, 0.55]]} n={3} c="#64748b" r={0.06} speed={0.45} />
          <Tag show={stage === 3} p={[2.75, -2.65, 0]} tone="slate">Cây xanh quang hợp hấp thụ CO₂ → nhiễu</Tag>
        </Part>
      </Damp>

      <Label id="soaking" p={[-2.35, 1.95, 0]} anchor={[-2.6, 0.35, 0.55]} />
      <Label id="petri_seeds" p={[1.65, 1.35, 0]} anchor={[1.65, -0.45, 0.5]} />
      <Label id="jar_a" p={[-2.15, 2.85, 0]} anchor={[-2.15, 1.35, 0.5]} />
      <Label id="limewater" p={[-0.15, 1.35, 0]} anchor={[-1.35, -1.05, 0.7]} onlySelected />
      <Label id="jar_b" p={[2.15, 2.85, 0]} anchor={[2.15, 1.35, 0.5]} />
      <Label id="co2_release" p={[kf(t, [5.5, 5.5, -2.35, 0.35]), kf(t, [0, 0, 1.65, 1.35]), 0.6]} anchor={[kf(t, [5.5, 5.5, -2.2, 0.25]), kf(t, [0, 0, 0.45, 0.7]), 0.65]} />
      <Label id="cloudy_limewater" p={[-0.35, 2.75, 0]} anchor={[-0.35, 0.45, 0.75]} />
      <Label id="clear_control" p={[2.65, 1.95, 0]} anchor={[2.65, 0.05, 0.7]} />
      <Label id="germinating_seed" p={[-2.35, 2.85, 0]} anchor={[-2.35, 0.95, 0.8]} />
      <Label id="embryo" p={[0.85, 2.65, 0]} anchor={[-1.35, 1.65, 0.6]} onlySelected />
      <Label id="why_not_plant" p={[2.75, 2.55, 0]} anchor={[2.75, 1.35, 0.5]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m07_plant_respiration_lab',
  titleVi: 'Thực hành: Hô hấp ở thực vật',
  titleEn: 'Practical: Respiration in Plants',
  source: 'SGK Sinh học 11 KNTT – Bài 7',
  parts,
  stages: [
    { titleVi: 'Chuẩn bị hạt nảy mầm', titleEn: 'Preparing germinating seeds', descVi: 'Ngâm khoảng 5 g hạt trong nước ấm khoảng 40 °C trong khoảng 2 giờ, ủ ẩm trên đĩa petri ở 30–35 °C trong 1–2 ngày.', descEn: 'Soak seeds in warm water, then keep them moist on a petri dish until they germinate.' },
    { titleVi: 'Bố trí chuông A và chuông B', titleEn: 'Setting up jars A and B', descVi: 'Chuông A: đĩa hạt nảy mầm + cốc nước vôi trong. Chuông B đối chứng: chỉ cốc nước vôi. Để khoảng 1 giờ.', descEn: 'Jar A: germinating seeds plus limewater. Control jar B: limewater only. Leave about 1 hour.' },
    { titleVi: 'Kết quả: nước vôi bị đục', titleEn: 'Result: cloudy limewater', descVi: 'Nước vôi chuông A xuất hiện váng đục CaCO₃, chuông B vẫn trong: CO₂ do hạt hô hấp thải ra.', descEn: 'Limewater in jar A turns cloudy with CaCO₃ while jar B stays clear.' },
    { titleVi: 'Giải thích và thu hoạch', titleEn: 'Explanation', descVi: 'Hạt nảy mầm hô hấp mạnh phân giải chất dự trữ nuôi phôi; nước ấm hoạt hoá enzyme; cây xanh quang hợp hấp thụ CO₂ gây nhiễu.', descEn: 'Germinating seeds respire strongly; warm water activates enzymes; a green plant would absorb CO₂.' },
  ],
  Scene,
  camera: [0, 0.35, 9.8],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
};
export default def;
