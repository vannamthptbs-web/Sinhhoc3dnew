import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Ring, Damp, Cyl, Rod, kf } from '../engine';
import { OrgBall, V3 } from './b11_shared';

const parts: ModelDef['parts'] = [
  { id: 'tube_leaf', nameVi: 'Ống cây nguyên lá', nameEn: 'Tube with leafy plant', ipa: '/liːfi plɑːnt/', color: '#16a34a', stages: [0], descVi: 'Mực nước giảm nhiều nhất: thoát hơi nước qua lá tạo nhu cầu và lực kéo, rễ hút nhiều nước.', descEn: 'Water level falls most: transpiration drives strong root absorption.' },
  { id: 'tube_noleaf', nameVi: 'Ống cây ngắt hết lá', nameEn: 'Tube with leafless plant', ipa: '/ˈliːfləs plɑːnt/', color: '#84cc16', stages: [0], descVi: 'Mực nước giảm ít hơn: không thoát hơi nước qua lá nên nhu cầu nước và lực kéo giảm.', descEn: 'Water level falls less without transpiring leaves.' },
  { id: 'control_tube', nameVi: 'Ống đối chứng (không cây)', nameEn: 'Control tube (no plant)', ipa: '/kənˈtrəʊl tjuːb/', color: '#64748b', stages: [0], descVi: 'Mực nước không đổi, chứng minh mực nước giảm ở ống có cây là do rễ hút, không phải do bay hơi.', descEn: 'Level unchanged, proving the fall in plant tubes is due to root absorption.' },
  { id: 'oil_layer', nameVi: 'Lớp dầu ngăn bay hơi', nameEn: 'Oil layer preventing evaporation', ipa: '/ɔɪl ˈleɪə/', color: '#f59e0b', stages: [0], descVi: 'Nhỏ 1 giọt dầu vào mỗi ống, lớp dầu phủ bề mặt nước ngăn bay hơi tự nhiên.', descEn: 'A drop of oil covers the water surface and prevents evaporation.' },
  { id: 'dye_flower', nameVi: 'Cành hoa trắng trong dung dịch màu', nameEn: 'White flower in dye solution', ipa: '/daɪ səˈluːʃn/', color: '#db2777', stages: [1], descVi: 'Dung dịch màu theo dòng mạch gỗ lên thân, nhuộm bó mạch và cánh hoa qua đêm.', descEn: 'Dye travels up the xylem, staining vascular bundles and petals.' },
  { id: 'xylem_dots', nameVi: 'Chấm màu bó mạch gỗ', nameEn: 'Coloured xylem bundles', ipa: '/ˈvæskjələ ˈbʌndlz/', color: '#dc2626', stages: [1], descVi: 'Mặt cắt cành có các chấm tròn nhuộm màu đậm là các bó mạch gỗ dẫn nước.', descEn: 'Coloured dots on the cut stem are the water-conducting xylem bundles.' },
  { id: 'control_flower', nameVi: 'Cành đối chứng (nước thường)', nameEn: 'Control flower (plain water)', ipa: '/kənˈtrəʊl ˈflaʊə/', color: '#94a3b8', stages: [1], descVi: 'Cành cắm nước thường không đổi màu mặt cắt và cánh hoa.', descEn: 'The flower in plain water shows no colour change.' },
  { id: 'cobalt_paper', nameVi: 'Giấy cobalt chloride', nameEn: 'Cobalt chloride paper', ipa: '/ˈkəʊbɒlt ˈklɔːraɪd/', color: '#2563eb', stages: [2], descVi: 'Giấy khô màu xanh, gặp hơi nước chuyển hồng; mặt dưới lá đổi màu nhanh, đậm hơn vì nhiều khí khổng.', descEn: 'Dry paper is blue and turns pink with water vapour, faster under the leaf.' },
  { id: 'leaf_surfaces', nameVi: 'Mặt trên – mặt dưới lá', nameEn: 'Upper and lower leaf surfaces', ipa: '/liːf ˈsɜːfɪsɪz/', color: '#22c55e', stages: [2], descVi: 'Khí khổng tập trung ở mặt dưới lá nên thoát hơi nước mạnh hơn mặt trên.', descEn: 'Stomata are concentrated on the lower surface, so transpiration is stronger there.' },
  { id: 'stomata_view', nameVi: 'Khí khổng dưới kính hiển vi', nameEn: 'Stomata under the microscope', ipa: '/ˈstəʊmətə/', color: '#0f766e', stages: [2], descVi: 'Biểu bì mặt dưới lá thài lài tía: mỗi khí khổng gồm hai tế bào bảo vệ hình hạt đậu chứa lục lạp, giữa là khe.', descEn: 'Each stoma has two bean-shaped guard cells with chloroplasts and a pore between.' },
  { id: 'hydroponics', nameVi: 'Thuỷ canh', nameEn: 'Hydroponics', ipa: '/ˌhaɪdrəˈpɒnɪks/', color: '#0284c7', stages: [3], descVi: 'Rễ ngập trong dung dịch dinh dưỡng đủ khoáng thiết yếu; sục khí cung cấp O₂ cho rễ hô hấp tạo ATP.', descEn: 'Roots in nutrient solution with aeration supplying oxygen for root respiration.' },
  { id: 'aeroponics', nameVi: 'Khí canh', nameEn: 'Aeroponics', ipa: '/ˌeərəˈpɒnɪks/', color: '#0d9488', stages: [3], descVi: 'Rễ treo trong không khí, dung dịch dinh dưỡng phun sương mịn trực tiếp vào rễ; rễ đủ dinh dưỡng và O₂, tiết kiệm nước.', descEn: 'Roots hang in air and are sprayed with nutrient mist, saving water.' },
];

/** Ống nghiệm thuỷ tinh đáy tròn, mực nước tuỳ chỉnh */
const TestTube: React.FC<{ p?: V3; waterY?: number; waterC?: string; oil?: boolean }> = ({ p = [0, 0, 0], waterY = 0, waterC = '#38bdf8', oil }) => (
  <group position={p}>
    <Cyl p={[0, 0, 0]} rt={0.42} h={2.7} c="#bae6fd" o={0.3} open />
    <OrgBall p={[0, -1.35, 0]} r={0.42} c="#bae6fd" o={0.3} s={[1, 0.55, 1]} amp={0.01} />
    <Ring p={[0, 1.35, 0]} R={0.42} r={0.035} c="#7dd3fc" rot={[Math.PI / 2, 0, 0]} />
    <Cyl p={[0, (waterY - 1.35) / 2, 0]} rt={0.37} h={waterY + 1.35} c={waterC} o={0.62} />
    <OrgBall p={[0, waterY, 0]} r={0.37} c={waterC} o={0.75} s={[1, 0.16, 1]} amp={0.01} />
    {oil && <OrgBall p={[0, waterY + 0.07, 0]} r={0.37} c="#fbbf24" o={0.9} s={[1, 0.13, 1]} amp={0.01} />}
    {/* vạch mực nước ban đầu */}
    <Ring p={[0, 0.55, 0]} R={0.44} r={0.022} c="#dc2626" rot={[Math.PI / 2, 0, 0]} />
  </group>
);

/** Cốc thuỷ tinh */
const Beaker: React.FC<{ p?: V3; liquidC?: string; s?: number }> = ({ p = [0, 0, 0], liquidC = '#38bdf8', s = 1 }) => (
  <group position={p} scale={s}>
    <Cyl rt={0.62} rb={0.55} h={1.35} c="#bae6fd" o={0.28} open />
    <OrgBall p={[0, -0.68, 0]} r={0.56} c="#bae6fd" o={0.3} s={[1, 0.3, 1]} amp={0.01} />
    <Ring p={[0, 0.68, 0]} R={0.62} r={0.035} c="#7dd3fc" rot={[Math.PI / 2, 0, 0]} />
    <Cyl p={[0, -0.22, 0]} rt={0.56} rb={0.5} h={0.9} c={liquidC} o={0.6} />
    <OrgBall p={[0, 0.23, 0]} r={0.56} c={liquidC} o={0.75} s={[1, 0.14, 1]} amp={0.01} />
  </group>
);

/** Cành hoa: thân + cánh bo mềm đổi màu theo dung dịch */
const FlowerStem: React.FC<{ p?: V3; petalC?: string; stemC?: string }> = ({ p = [0, 0, 0], petalC = '#ffffff', stemC = '#16a34a' }) => (
  <group position={p}>
    <Tube pts={[[0, -1.15, 0], [0.06, -0.2, 0], [0, 0.95, 0]]} r={0.055} c={stemC} seg={32} />
    <OrgBall p={[-0.38, 0.25, 0.1]} r={0.3} c="#22c55e" s={[1.5, 0.55, 0.4]} rot={[0, 0, 0.6]} />
    <OrgBall p={[0.38, 0.55, 0.1]} r={0.3} c="#16a34a" s={[1.5, 0.55, 0.4]} rot={[0, 0, -0.55]} />
    {Array.from({ length: 7 }).map((_, i) => {
      const a = (i / 7) * Math.PI * 2;
      return <OrgBall key={i} p={[Math.cos(a) * 0.34, 1.28 + Math.sin(a) * 0.34, 0.12]} r={0.24} c={petalC} s={[1.25, 0.72, 0.42]} rot={[0, 0, a]} />;
    })}
    <Ball p={[0, 1.28, 0.3]} r={0.17} c="#f59e0b" />
  </group>
);

/** Cây con trong ống nghiệm */
const Seedling: React.FC<{ p?: V3; leaves?: boolean }> = ({ p = [0, 0, 0], leaves = true }) => (
  <group position={p}>
    <Tube pts={[[0, -0.85, 0.1], [0.04, 0.1, 0.1], [0, 0.95, 0.1]]} r={0.05} c="#15803d" seg={28} />
    {[-0.3, -0.1, 0.12, 0.3].map((x, i) => (
      <Tube key={i} pts={[[0, -0.8, 0.12], [x * 0.7, -1.2, 0.14], [x, -1.55, 0.14]]} r={0.025} c="#d6a35c" seg={20} />
    ))}
    {leaves && (
      <>
        <OrgBall p={[-0.5, 1.15, 0.15]} r={0.34} c="#22c55e" s={[1.55, 0.6, 0.4]} rot={[0, 0, 0.55]} />
        <OrgBall p={[0.52, 1.35, 0.15]} r={0.34} c="#16a34a" s={[1.55, 0.6, 0.4]} rot={[0, 0, -0.5]} />
        <OrgBall p={[0, 1.65, 0.15]} r={0.3} c="#4ade80" s={[1.4, 0.6, 0.4]} rot={[0, 0, 0.1]} />
      </>
    )}
  </group>
);

/** Một khí khổng dưới kính hiển vi: hai tế bào bảo vệ hình hạt đậu úp nhau,
 *  dính ở hai đầu, lỗ khí ở giữa; lục lạp nằm trong thân tế bào bảo vệ */
const StomaView: React.FC<{ open?: boolean }> = ({ open = true }) => {
  const bow = open ? 0.46 : 0.25;
  const arc = (side: 1 | -1): V3[] => Array.from({ length: 9 }, (_, i) => {
    const u = i / 8;
    return [side * (0.1 + (bow - 0.1) * Math.sin(u * Math.PI)), -0.72 + u * 1.44, 0] as V3;
  });
  return (
    <group scale={[1, 1, 0.72]}>
      {open
        ? <OrgBall p={[0, 0, -0.08]} r={0.3} c="#14532d" s={[0.7, 1.85, 0.3]} amp={0.01} />
        : <Tube pts={[[0, -0.58, 0.1], [0, 0, 0.12], [0, 0.58, 0.1]]} r={0.028} c="#14532d" seg={24} />}
      {([-1, 1] as const).map(side => (
        <React.Fragment key={side}>
          <Tube pts={arc(side)} r={0.25} c={side < 0 ? '#16a34a' : '#22c55e'} seg={56} />
          <Ball p={[side * 0.1, 0.72, 0]} r={0.25} c={side < 0 ? '#16a34a' : '#22c55e'} />
          <Ball p={[side * 0.1, -0.72, 0]} r={0.25} c={side < 0 ? '#16a34a' : '#22c55e'} />
          {/* lục lạp trong tế bào bảo vệ, chạy theo đường cong của tế bào */}
          {[0.3, 0.5, 0.7].map(u => (
            <OrgBall key={u}
              p={[side * (0.1 + (bow - 0.1) * Math.sin(u * Math.PI)), -0.72 + u * 1.44, 0.21]}
              r={0.11} c="#15803d" s={[0.85, 1.5, 0.55]} rot={[0, 0, side * (0.5 - u) * 0.9]} />
          ))}
        </React.Fragment>
      ))}
    </group>
  );
};

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* Cảnh 0: hút nước ở rễ – ba ống nghiệm */}
      <Damp exact s={w(0)}>
        <Part id="tube_leaf">
          <TestTube p={[-2.55, -0.55, 0]} waterY={-0.75} oil />
          <Seedling p={[-2.55, 0.75, 0]} leaves />
          <Tag show={stage === 0} p={[-2.55, -2.5, 0]} tone="emerald">Mực nước giảm nhiều nhất</Tag>
        </Part>
        <Part id="tube_noleaf">
          <TestTube p={[0, -0.55, 0]} waterY={-0.1} oil />
          <Seedling p={[0, 0.75, 0]} leaves={false} />
          <Tag show={stage === 0} p={[0, -2.5, 0]} tone="amber">Giảm ít hơn</Tag>
        </Part>
        <Part id="control_tube">
          <TestTube p={[2.55, -0.55, 0]} waterY={0.55} oil />
          <Tag show={stage === 0} p={[2.55, -2.5, 0]} tone="slate">Đối chứng: không đổi</Tag>
        </Part>
        <Part id="oil_layer">
          <Arrow a={[-3.55, 0.35, 0.4]} b={[-2.95, -0.55, 0.4]} c="#f59e0b" r={0.04} />
          <Tag show={stage === 0} p={[-3.55, 0.85, 0]} tone="amber">Giọt dầu ngăn bay hơi</Tag>
        </Part>
        <Tag show={stage === 0} p={[1.55, 0.95, 0]} tone="rose">Vạch mực nước ban đầu</Tag>
        <Flow path={[[-2.05, 2.15, 0.45], [-1.8, 2.6, 0.45], [-1.6, 2.95, 0.4]]} n={3} c="#38bdf8" r={0.06} speed={0.5} />
        <Tag show={stage === 0} p={[-1.35, 2.35, 0]} tone="sky">Thoát hơi nước qua lá</Tag>
      </Damp>

      {/* Cảnh 1: vận chuyển nước ở thân – hoa đổi màu */}
      <Damp exact s={w(1)}>
        <Part id="dye_flower">
          <Beaker p={[-2.65, -1.55, 0]} liquidC="#e11d48" />
          <FlowerStem p={[-2.65, 0.15, 0]} petalC="#fda4af" />
          <Beaker p={[0, -1.55, 0]} liquidC="#2563eb" />
          <FlowerStem p={[0, 0.15, 0]} petalC="#93c5fd" />
          <Flow path={[[-2.65, -1.25, 0.45], [-2.58, -0.3, 0.45], [-2.65, 0.85, 0.45]]} n={4} c="#f43f5e" r={0.06} speed={0.45} />
          <Flow path={[[0, -1.25, 0.45], [0.07, -0.3, 0.45], [0, 0.85, 0.45]]} n={4} c="#3b82f6" r={0.06} speed={0.45} offset={0.3} />
          <Tag show={stage === 1} p={[-1.32, -2.65, 0]} tone="rose">Cánh hoa nhuộm màu dung dịch</Tag>
        </Part>
        <Part id="control_flower">
          <Beaker p={[2.65, -1.55, 0]} liquidC="#bae6fd" />
          <FlowerStem p={[2.65, 0.15, 0]} petalC="#ffffff" />
          <Tag show={stage === 1} p={[2.65, -2.65, 0]} tone="slate">Đối chứng nước thường</Tag>
        </Part>
        <Part id="xylem_dots">
          {([[-3.55, 2.15, '#e11d48'], [1.15, 2.3, '#2563eb']] as [number, number, string][]).map(([x, y, c], i) => (
            <group key={i} position={[x, y, 0.5]}>
              <OrgBall r={0.42} c="#fef3c7" s={[1, 1, 0.35]} amp={0.02} />
              <Ring R={0.42} r={0.045} c="#16a34a" />
              {[0, 1, 2, 3, 4, 5].map(k => {
                const a = (k / 6) * Math.PI * 2;
                return <Ball key={k} p={[Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0.16]} r={0.075} c={c} />;
              })}
              <Ball p={[0, 0, 0.16]} r={0.07} c={c} />
            </group>
          ))}
          <Tag show={stage === 1} p={[-1.2, 2.75, 0]} tone="rose">Mặt cắt cành: chấm màu = bó mạch gỗ</Tag>
        </Part>
      </Damp>

      {/* Cảnh 2: giấy cobalt chloride + khí khổng */}
      <Damp exact s={w(2)}>
        <Part id="leaf_surfaces">
          <OrgBall p={[-1.55, 0.1, 0]} r={0.85} c="#22c55e" s={[2.1, 1.15, 0.32]} rot={[0, 0, -0.25]} />
          <Tube pts={[[-3.15, 0.55, 0.3], [-1.55, 0.15, 0.35], [0.05, -0.3, 0.3]]} r={0.04} c="#15803d" seg={36} />
          <Tube pts={[[-0.05, -0.35, 0.1], [0.55, -0.75, 0.05], [1.0, -1.15, 0]]} r={0.05} c="#15803d" seg={24} />
        </Part>
        <Part id="cobalt_paper">
          {/* giấy mặt trên: còn xanh nhiều */}
          <OrgBall p={[-2.15, 0.85, 0.5]} r={0.42} c="#2563eb" s={[1.15, 0.85, 0.14]} rot={[0, 0, -0.25]} amp={0.01} />
          <OrgBall p={[-2.0, 0.78, 0.62]} r={0.3} c="#f9a8d4" s={[0.9, 0.65, 0.12]} rot={[0, 0, -0.25]} amp={0.01} />
          {/* giấy mặt dưới: hồng đậm */}
          <OrgBall p={[-1.0, -0.75, 0.5]} r={0.42} c="#ec4899" s={[1.15, 0.85, 0.14]} rot={[0, 0, -0.25]} amp={0.01} />
          <Rod a={[-2.15, 1.35, 0.55]} b={[-2.05, 0.95, 0.55]} r={0.045} c="#94a3b8" />
          <Rod a={[-1.0, -0.25, 0.55]} b={[-0.95, -0.6, 0.55]} r={0.045} c="#94a3b8" />
          <Tag show={stage === 2} p={[-2.6, 1.95, 0]} tone="sky">Mặt trên: xanh → hồng chậm</Tag>
          <Tag show={stage === 2} p={[-1.0, -1.85, 0]} tone="rose">Mặt dưới: hồng nhanh, đậm</Tag>
          <Flow path={[[-1.0, -0.35, 0.65], [-0.85, 0.25, 0.7], [-0.7, 0.85, 0.65]]} n={3} c="#7dd3fc" r={0.06} speed={0.5} />
        </Part>
        <Part id="stomata_view">
          <group position={[2.35, 0.35, 0.3]}>
            <OrgBall r={1.05} c="#dcfce7" s={[1, 1, 0.3]} amp={0.015} />
            <Ring R={1.05} r={0.07} c="#0f766e" />
            {[[-0.42, 0.4], [0.42, 0.28], [-0.18, -0.45], [0.5, -0.48]].map(([x, y], i) => (
              <group key={i} position={[x, y, 0.35]} rotation={[0, 0, i * 0.7]} scale={0.34}>
                <StomaView open={i !== 2} />
              </group>
            ))}
          </group>
          <Tag show={stage === 2} p={[2.35, -1.35, 0]} tone="emerald">Biểu bì mặt dưới lá · 40×</Tag>
        </Part>
      </Damp>

      {/* Cảnh 3: thuỷ canh – khí canh */}
      <Damp exact s={w(3)}>
        <Part id="hydroponics">
          <Cyl p={[-2.1, -1.15, 0]} rt={1.05} rb={0.95} h={1.7} c="#bae6fd" o={0.28} open />
          <Cyl p={[-2.1, -1.3, 0]} rt={0.97} rb={0.88} h={1.35} c="#38bdf8" o={0.55} />
          <Ring p={[-2.1, -0.3, 0]} R={1.05} r={0.045} c="#7dd3fc" rot={[Math.PI / 2, 0, 0]} />
          <Seedling p={[-2.1, 0.55, 0]} leaves />
          {[-0.45, -0.15, 0.18, 0.45].map((dx, i) => (
            <Flow key={i} path={[[-2.1 + dx, -1.95, 0.55], [-2.05 + dx, -1.35, 0.6], [-2.12 + dx, -0.75, 0.55]]} n={3} c="#e0f2fe" r={0.055} speed={0.55} offset={i * 0.25} />
          ))}
          <Tag show={stage === 3} p={[-2.1, -2.6, 0]} tone="sky">Dung dịch dinh dưỡng · sục khí O₂</Tag>
        </Part>
        <Part id="aeroponics">
          <Seedling p={[2.1, 0.75, 0]} leaves />
          <OrgBall p={[2.1, -0.35, -0.15]} r={0.6} c="#ccfbf1" o={0.4} s={[1.9, 1.5, 0.7]} amp={0.05} />
          {[-0.75, -0.35, 0.05, 0.45, 0.8].map((dx, i) => (
            <Flow key={i} path={[[2.1 + dx * 1.5, -1.75, 0.55], [2.1 + dx, -1.0, 0.6], [2.1 + dx * 0.55, -0.35, 0.55]]} n={3} c="#5eead4" r={0.05} speed={0.6} offset={i * 0.18} />
          ))}
          <Ball p={[1.15, -1.95, 0.5]} r={0.14} c="#0d9488" />
          <Ball p={[3.05, -1.95, 0.5]} r={0.14} c="#0d9488" />
          <Tag show={stage === 3} p={[2.1, -2.6, 0]} tone="emerald">Phun sương dinh dưỡng vào rễ</Tag>
        </Part>
        <Tag show={stage === 3} p={[0, 2.75, 0]} tone="amber">Tưới đủ lượng · đúng lúc · tránh ngập úng</Tag>
      </Damp>

      <Label id="tube_leaf" p={[-2.55, 3.0, 0]} anchor={[-2.55, 2.15, 0.3]} />
      <Label id="tube_noleaf" p={[0.15, 2.15, 0]} anchor={[0, 1.6, 0.3]} />
      <Label id="control_tube" p={[2.55, 1.85, 0]} anchor={[2.55, 0.85, 0.3]} />
      <Label id="oil_layer" p={[-3.45, 1.55, 0]} anchor={[-2.85, -0.6, 0.4]} onlySelected />
      <Label id="dye_flower" p={[-2.65, 2.85, 0]} anchor={[-2.65, 1.75, 0.4]} />
      <Label id="xylem_dots" p={[2.9, 2.85, 0]} anchor={[1.35, 2.35, 0.6]} />
      <Label id="control_flower" p={[2.85, 1.35, 0]} anchor={[2.75, 1.55, 0.4]} onlySelected />
      <Label id="cobalt_paper" p={[-2.35, 2.75, 0]} anchor={[-2.15, 1.05, 0.6]} />
      <Label id="leaf_surfaces" p={[-3.15, -1.15, 0]} anchor={[-2.6, -0.35, 0.4]} onlySelected />
      <Label id="stomata_view" p={[2.35, 2.15, 0]} anchor={[2.35, 1.35, 0.5]} />
      <Label id="hydroponics" p={[-2.1, 2.85, 0]} anchor={[-2.1, 1.95, 0.4]} />
      <Label id="aeroponics" p={[2.1, 2.85, 0]} anchor={[2.1, 2.15, 0.4]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m03_water_minerals_lab',
  titleVi: 'Thực hành: Trao đổi nước và khoáng ở thực vật',
  titleEn: 'Practical: Water and Mineral Exchange in Plants',
  source: 'SGK Sinh học 11 KNTT – Bài 3',
  parts,
  stages: [
    { titleVi: 'Chứng minh sự hút nước ở rễ', titleEn: 'Proving root water absorption', descVi: 'Ba ống nghiệm có giọt dầu ngăn bay hơi: cây nguyên lá mực nước giảm nhiều nhất, cây ngắt lá giảm ít, đối chứng không đổi.', descEn: 'Three tubes with an oil drop: leafy plant level falls most, leafless less, control unchanged.' },
    { titleVi: 'Chứng minh vận chuyển nước ở thân', titleEn: 'Proving water transport in the stem', descVi: 'Cành hoa trắng cắm dung dịch màu: mặt cắt có chấm màu bó mạch gỗ, cánh hoa nhuộm màu; đối chứng nước thường không đổi.', descEn: 'White flowers in dye: coloured xylem dots on the cut stem and dyed petals; plain-water control unchanged.' },
    { titleVi: 'Thoát hơi nước và khí khổng', titleEn: 'Transpiration and stomata', descVi: 'Giấy cobalt chloride xanh chuyển hồng, nhanh hơn ở mặt dưới lá; quan sát khí khổng ở biểu bì mặt dưới lá thài lài tía.', descEn: 'Cobalt chloride paper turns from blue to pink, faster under the leaf; stomata seen in lower epidermis.' },
    { titleVi: 'Thuỷ canh và khí canh', titleEn: 'Hydroponics and aeroponics', descVi: 'Thuỷ canh: rễ trong dung dịch dinh dưỡng có sục khí; khí canh: rễ trong không khí, phun sương dinh dưỡng.', descEn: 'Hydroponics: roots in aerated nutrient solution; aeroponics: roots in air sprayed with nutrient mist.' },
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
