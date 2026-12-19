import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Caps, Damp, kf } from '../engine';
import { OrgBall, Sun } from './b11_shared';

const parts: ModelDef['parts'] = [
  { id: 'phototropism', nameVi: 'Hướng sáng', nameEn: 'Phototropism', ipa: '/ˌfəʊtəʊˈtrəʊpɪzəm/', color: '#f59e0b', stages: [0], descVi: 'Ngọn, thân hướng về phía ánh sáng (hướng sáng dương) để lá nhận nhiều ánh sáng quang hợp.', descEn: 'Shoots grow towards light to maximise photosynthesis.' },
  { id: 'auxin_shade', nameVi: 'Auxin ở phía tối', nameEn: 'Auxin on the shaded side', ipa: '/ˈɔːksɪn/', color: '#db2777', stages: [0], descVi: 'Chiếu sáng một phía làm auxin tập trung ở phía tối của ngọn, kích thích tế bào phía tối kéo dài nhanh hơn.', descEn: 'Auxin accumulates on the shaded side and promotes cell elongation there.' },
  { id: 'shoot_tip', nameVi: 'Đỉnh ngọn', nameEn: 'Shoot tip', ipa: '/ʃuːt tɪp/', color: '#16a34a', stages: [0, 1], descVi: 'Nơi tổng hợp auxin và cảm nhận ánh sáng, trọng lực để định hướng sinh trưởng của thân.', descEn: 'The site of auxin synthesis and light and gravity sensing for the shoot.' },
  { id: 'gravitropism', nameVi: 'Hướng trọng lực', nameEn: 'Gravitropism', ipa: '/ˌɡrævɪˈtrəʊpɪzəm/', color: '#0284c7', stages: [1], descVi: 'Thân hướng lên ngược chiều trọng lực, rễ hướng xuống theo chiều trọng lực.', descEn: 'Shoots grow against gravity and roots grow with gravity.' },
  { id: 'root_tip', nameVi: 'Đỉnh rễ', nameEn: 'Root tip', ipa: '/ruːt tɪp/', color: '#b45309', stages: [1], descVi: 'Cảm nhận trọng lực; auxin nồng độ cao ở phía dưới ức chế sinh trưởng rễ nên rễ cong xuống.', descEn: 'Senses gravity; high auxin below inhibits root growth, bending the root down.' },
  { id: 'hydrotropism', nameVi: 'Hướng nước, hướng hoá', nameEn: 'Hydrotropism and chemotropism', ipa: '/ˌhaɪdrəʊˈtrəʊpɪzəm/', color: '#0ea5e9', stages: [1], descVi: 'Rễ sinh trưởng về phía nguồn nước và chất dinh dưỡng, tránh chất độc.', descEn: 'Roots grow towards water and nutrients and away from harmful chemicals.' },
  { id: 'nastic', nameVi: 'Ứng động', nameEn: 'Nastic movement', ipa: '/ˈnæstɪk ˈmuːvmənt/', color: '#7c3aed', stages: [2], descVi: 'Vận động không có hướng xác định so với kích thích, ví dụ cụp lá trinh nữ, đóng mở khí khổng.', descEn: 'Movement whose direction does not depend on the stimulus direction.' },
  { id: 'pulvinus', nameVi: 'Thể gối', nameEn: 'Pulvinus', ipa: '/pʌlˈvaɪnəs/', color: '#a855f7', stages: [2], descVi: 'Phần phình ở gốc lá chét, cuống lá; tế bào thể gối mất K⁺ và nước, giảm sức trương làm lá trinh nữ cụp.', descEn: 'Swollen leaf base whose cells lose water and turgor, folding the leaf.' },
  { id: 'guard_cells', nameVi: 'Tế bào bảo vệ khí khổng', nameEn: 'Guard cells', ipa: '/ɡɑːd selz/', color: '#22c55e', stages: [2], descVi: 'Trương nước thì khí khổng mở, mất nước thì đóng, điều tiết thoát hơi nước và trao đổi khí.', descEn: 'Guard cells swell to open the stoma and lose water to close it.' },
  { id: 'gibberellin', nameVi: 'Gibberellin', nameEn: 'Gibberellin', ipa: '/ˌdʒɪbəˈrelɪn/', color: '#65a30d', stages: [3], descVi: 'Kích thích thân vươn dài, hạt nảy mầm và ra hoa.', descEn: 'Promotes stem elongation, seed germination and flowering.' },
  { id: 'cytokinin', nameVi: 'Cytokinin', nameEn: 'Cytokinin', ipa: '/ˌsaɪtəʊˈkaɪnɪn/', color: '#0d9488', stages: [3], descVi: 'Kích thích phân chia tế bào, làm chậm hoá già của lá.', descEn: 'Stimulates cell division and delays leaf ageing.' },
  { id: 'aba_ethylene', nameVi: 'ABA và ethylene', nameEn: 'Abscisic acid and ethylene', ipa: '/æbˈsɪsɪk ˈæsɪd/', color: '#ea580c', stages: [3], descVi: 'ABA gây đóng khí khổng khi thiếu nước, ức chế sinh trưởng; ethylene thúc quả chín, rụng lá và quả.', descEn: 'ABA closes stomata in drought; ethylene promotes fruit ripening and leaf fall.' },
];

const Leaf: React.FC<{ p: [number, number, number]; rot?: number; s?: number; c?: string }> = ({ p, rot = 0, s = 1, c = '#22c55e' }) => (
  <group position={p} scale={s} rotation={[0, 0, rot]}>
    <OrgBall r={0.5} c={c} s={[1.7, 0.6, 0.35]} />
    <Tube pts={[[-0.8, 0, 0.16], [0, 0.04, 0.18], [0.85, 0.08, 0.14]]} r={0.03} c="#15803d" seg={28} />
  </group>
);

const Pot: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}>
    <OrgBall r={0.62} c="#c2410c" s={[1.25, 0.95, 0.85]} amp={0.02} />
    <OrgBall p={[0, 0.5, 0.08]} r={0.5} c="#92400e" s={[1.35, 0.35, 0.9]} amp={0.05} />
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* Cảnh 0: hướng sáng, auxin phía tối */}
      <Damp exact s={w(0)}>
        <Sun p={[3.65, 2.35, 0]} target={[1.35, 1.25, 0]} />
        <Pot p={[-0.55, -2.35, 0]} />
        <Tube pts={[[-0.55, -1.85, 0], [-0.5, -0.7, 0.05], [0.05, 0.45, 0.1], [0.95, 1.25, 0.15]]} r={0.12} c="#15803d" seg={64} />
        <Leaf p={[-0.95, -0.15, 0]} rot={0.55} />
        <Leaf p={[0.35, 0.55, 0]} rot={-0.2} />
        <Part id="shoot_tip">
          <Ball p={[1.12, 1.42, 0.3]} r={0.24} c="#4ade80" />
          <Leaf p={[1.65, 1.35, 0]} rot={-0.35} s={1.05} />
          <Leaf p={[0.55, 1.55, 0]} rot={0.65} s={0.85} />
        </Part>
        <Part id="auxin_shade">
          {[[-0.78, -0.95], [-0.68, -0.25], [-0.28, 0.55], [0.35, 1.05]].map(([x, y], i) => (
            <React.Fragment key={i}>
              <Ball p={[x, y, 0.42]} r={0.15} c="#db2777" />
              <Ball p={[x - 0.24, y + 0.22, 0.42]} r={0.1} c="#f472b6" />
            </React.Fragment>
          ))}
          <Flow path={[[0.95, 1.3, 0.5], [0.25, 0.65, 0.55], [-0.45, -0.2, 0.5], [-0.62, -1.15, 0.45]]} n={5} c="#db2777" r={0.065} speed={0.45} />
          <Tag show={stage === 0} p={[-2.55, 0.95, 0]} tone="rose">Phía tối: auxin nhiều, kéo dài nhanh</Tag>
        </Part>
        <Part id="phototropism">
          <Arrow a={[-0.15, 1.75, 0.45]} b={[1.15, 1.95, 0.45]} c="#f59e0b" r={0.05} />
          <Tag show={stage === 0} p={[0.55, 2.55, 0]} tone="amber">Ngọn cong về phía sáng</Tag>
          <Tag show={stage === 0} p={[-2.75, -1.85, 0]} tone="slate">Phía sáng kéo dài chậm hơn</Tag>
        </Part>
        {/* cây đối chứng thẳng bên trái */}
        <Pot p={[-3.25, -2.35, -0.15]} />
        <Tube pts={[[-3.25, -1.85, 0], [-3.25, -0.6, 0.05], [-3.2, 0.55, 0.1]]} r={0.1} c="#65a30d" seg={40} />
        <Leaf p={[-3.75, 0.25, 0]} rot={0.6} s={0.85} c="#84cc16" />
        <Leaf p={[-2.7, 0.65, 0]} rot={-0.45} s={0.85} c="#84cc16" />
        <Tag show={stage === 0} p={[-3.25, 1.45, 0]} tone="emerald">Sáng đều: mọc thẳng</Tag>
      </Damp>

      {/* Cảnh 1: hướng trọng lực, nước */}
      <Damp exact s={w(1)}>
        <OrgBall p={[0, -2.55, -0.2]} r={0.7} c="#92400e" s={[4.4, 0.65, 0.9]} amp={0.06} />
        <Arrow a={[3.65, 2.15, 0.45]} b={[3.65, 0.95, 0.45]} c="#0284c7" r={0.055} />
        <Tag show={stage === 1} p={[3.65, 2.65, 0]} tone="sky">Trọng lực ↓</Tag>
        {/* hạt nảy mầm nằm ngang ở giữa */}
        <OrgBall p={[-0.35, -0.25, 0.2]} r={0.55} c="#fde68a" s={[1.25, 0.9, 0.8]} amp={0.02} />
        <Part id="shoot_tip">
          <Tube pts={[[-0.05, -0.05, 0.3], [0.75, 0.25, 0.3], [1.15, 1.05, 0.3], [1.25, 1.85, 0.3]]} r={0.1} c="#16a34a" seg={56} />
          <Leaf p={[0.75, 1.95, 0.2]} rot={0.6} s={0.95} />
          <Leaf p={[1.8, 2.05, 0.2]} rot={-0.4} s={0.95} />
          <Arrow a={[1.85, 1.05, 0.5]} b={[1.85, 1.95, 0.5]} c="#16a34a" r={0.045} />
          <Tag show={stage === 1} p={[0.15, 2.65, 0]} tone="emerald">Thân cong lên ↑</Tag>
        </Part>
        <Part id="root_tip">
          <Tube pts={[[-0.65, -0.45, 0.3], [-1.35, -0.75, 0.3], [-1.7, -1.55, 0.3], [-1.75, -2.25, 0.3]]} r={0.09} c="#d6a35c" seg={56} />
          <Ball p={[-1.75, -2.32, 0.42]} r={0.16} c="#b45309" />
          {[[-1.55, -1.15], [-1.85, -1.65]].map(([x, y], i) => (
            <Tube key={i} pts={[[x, y, 0.35], [x - 0.45, y - 0.3, 0.4]]} r={0.035} c="#fde68a" seg={20} />
          ))}
          <Arrow a={[-2.45, -0.95, 0.5]} b={[-2.45, -2.0, 0.5]} c="#b45309" r={0.045} />
          <Tag show={stage === 1} p={[-2.55, -0.35, 0]} tone="amber">Rễ cong xuống ↓</Tag>
        </Part>
        <Part id="gravitropism">
          {[[-0.15, 0.55], [0.55, 0.05], [-0.95, -0.95], [-1.45, -1.35]].map(([x, y], i) => (
            <Ball key={i} p={[x, y, 0.55]} r={0.11} c="#db2777" />
          ))}
          <Tag show={stage === 1} p={[-3.15, 1.55, 0]} tone="rose">Auxin phía dưới nhiều</Tag>
          <Tag show={stage === 1} p={[0.55, -1.55, 0]} tone="slate">Thân: kích thích · Rễ: ức chế</Tag>
        </Part>
        <Part id="hydrotropism">
          <OrgBall p={[3.05, -1.95, 0.25]} r={0.62} c="#38bdf8" o={0.75} s={[1.35, 0.62, 0.8]} amp={0.03} />
          <Tube pts={[[0.25, -0.65, 0.25], [1.25, -1.25, 0.3], [2.25, -1.8, 0.35]]} r={0.075} c="#d6a35c" seg={48} />
          <Flow path={[[2.9, -1.75, 0.55], [2.0, -1.45, 0.55], [1.15, -1.05, 0.5]]} n={3} c="#38bdf8" r={0.065} speed={0.45} />
          <Tag show={stage === 1} p={[3.05, -0.95, 0]} tone="sky">Nguồn nước · khoáng</Tag>
        </Part>
      </Damp>

      {/* Cảnh 2: ứng động trinh nữ + khí khổng */}
      <Damp exact s={w(2)}>
        <Pot p={[-2.35, -2.4, 0]} />
        <Tube pts={[[-2.35, -1.9, 0], [-2.3, -0.8, 0.05], [-2.2, 0.25, 0.1]]} r={0.1} c="#15803d" seg={40} />
        <Part id="nastic">
          {/* lá xoè bên trái trên */}
          <group position={[-3.15, 1.05, 0.15]}>
            <Tube pts={[[0.85, -0.75, 0], [0.3, -0.25, 0.05], [0, 0, 0.1]]} r={0.055} c="#16a34a" seg={32} />
            {[-0.55, -0.28, 0, 0.28, 0.55].map((dx, i) => (
              <React.Fragment key={i}>
                <Leaf p={[dx, 0.28, 0.1]} rot={0.9 - Math.abs(dx)} s={0.42} />
                <Leaf p={[dx, -0.28, 0.1]} rot={-0.9 + Math.abs(dx)} s={0.42} />
              </React.Fragment>
            ))}
          </group>
          {/* lá cụp bên phải của cây */}
          <group position={[-1.15, 0.75, 0.15]}>
            <Tube pts={[[-1.0, -0.55, 0], [-0.45, -0.35, 0.05], [0, 0, 0.1]]} r={0.055} c="#16a34a" seg={32} />
            {[-0.45, -0.22, 0, 0.22, 0.45].map((dx, i) => (
              <React.Fragment key={i}>
                <Caps p={[dx, -0.32, 0.15]} len={0.42} r={0.085} c="#22c55e" rot={[0, 0, dx * 0.7]} />
              </React.Fragment>
            ))}
          </group>
          <Caps p={[-0.35, 1.65, 0.45]} len={0.85} r={0.17} c="#fcd9b8" rot={[0, 0, 0.85]} />
          <Arrow a={[-0.75, 1.25, 0.5]} b={[-1.05, 0.95, 0.5]} c="#7c3aed" r={0.045} />
          <Tag show={stage === 2} p={[-3.15, 2.15, 0]} tone="emerald">Chưa chạm: lá xoè</Tag>
          <Tag show={stage === 2} p={[-1.05, 2.15, 0]} tone="rose">Chạm nhẹ: lá cụp</Tag>
        </Part>
        <Part id="pulvinus">
          <Ball p={[-2.2, 0.32, 0.42]} r={0.2} c="#a855f7" />
          <Ball p={[-1.18, 0.78, 0.42]} r={0.17} c="#c084fc" />
          <Flow path={[[-1.15, 0.7, 0.55], [-1.55, 0.25, 0.55], [-2.05, 0.05, 0.5]]} n={3} c="#38bdf8" r={0.06} speed={0.55} />
          <Tag show={stage === 2} p={[-2.25, -1.15, 0]} tone="slate">Thể gối mất nước, mất sức trương</Tag>
        </Part>
        {/* khí khổng phóng to bên phải */}
        <OrgBall p={[2.15, 0.15, -0.2]} r={0.95} c="#86efac" s={[2.05, 1.65, 0.55]} amp={0.02} />
        <Part id="guard_cells">
          {/* mở */}
          <OrgBall p={[1.05, 0.75, 0.45]} r={0.52} c="#16a34a" s={[0.6, 1.45, 0.55]} rot={[0, 0, 0.3]} />
          <OrgBall p={[1.85, 0.75, 0.45]} r={0.52} c="#22c55e" s={[0.6, 1.45, 0.55]} rot={[0, 0, -0.3]} />
          <OrgBall p={[1.45, 0.75, 0.5]} r={0.3} c="#e0f2fe" o={0.9} s={[0.45, 1.5, 0.3]} />
          {/* đóng */}
          <OrgBall p={[2.85, -0.85, 0.45]} r={0.52} c="#15803d" s={[0.6, 1.45, 0.55]} rot={[0, 0, 0.06]} />
          <OrgBall p={[3.55, -0.85, 0.45]} r={0.52} c="#16a34a" s={[0.6, 1.45, 0.55]} rot={[0, 0, -0.06]} />
          <Tag show={stage === 2} p={[1.45, 2.05, 0]} tone="emerald">Trương nước: mở</Tag>
          <Tag show={stage === 2} p={[3.2, -2.15, 0]} tone="rose">Mất nước: đóng</Tag>
          <Flow path={[[1.45, 0.75, 0.7], [1.35, 1.45, 0.7], [1.2, 1.95, 0.65]]} n={3} c="#38bdf8" r={0.06} speed={0.5} />
        </Part>
      </Damp>

      {/* Cảnh 3: hormone thực vật */}
      <Damp exact s={w(3)}>
        <Pot p={[0, -2.4, 0]} />
        <Tube pts={[[0, -1.9, 0], [0.05, -0.6, 0.05], [0, 0.85, 0.1]]} r={0.13} c="#15803d" seg={48} />
        <Leaf p={[-1.05, 0.25, 0]} rot={0.55} s={1.1} />
        <Leaf p={[1.1, 0.55, 0]} rot={-0.4} s={1.1} />
        <Leaf p={[-0.85, 1.35, 0]} rot={0.7} s={0.95} />
        <Leaf p={[0.9, 1.55, 0]} rot={-0.55} s={0.95} />
        <Ball p={[0, 1.15, 0.35]} r={0.22} c="#4ade80" />
        {/* quả chín */}
        <Ball p={[1.55, -0.55, 0.4]} r={0.42} c="#f97316" />
        <Ball p={[-1.5, -0.85, 0.4]} r={0.36} c="#84cc16" />
        <Tube pts={[[0.55, -0.05, 0.25], [1.15, -0.3, 0.35], [1.5, -0.2, 0.4]]} r={0.045} c="#15803d" seg={32} />
        <Part id="gibberellin">
          <Ball p={[-3.15, 1.75, 0.5]} r={0.3} c="#65a30d" />
          <Ball p={[-2.65, 2.05, 0.5]} r={0.2} c="#a3e635" />
          <Flow path={[[-2.85, 1.6, 0.55], [-1.9, 1.25, 0.55], [-0.9, 1.05, 0.5]]} n={3} c="#84cc16" r={0.065} speed={0.45} />
          <Arrow a={[-3.15, -0.15, 0.5]} b={[-3.15, 1.05, 0.5]} c="#65a30d" r={0.045} />
          <OrgBall p={[-3.15, -0.85, 0.15]} r={0.42} c="#fde68a" s={[1.1, 0.85, 0.75]} />
          <Tube pts={[[-3.15, -0.5, 0.3], [-3.05, 0.15, 0.35], [-3.15, 0.65, 0.35]]} r={0.07} c="#65a30d" seg={32} />
          <Tag show={stage === 3} p={[-3.05, -1.75, 0]} tone="emerald">Vươn dài · nảy mầm</Tag>
        </Part>
        <Part id="cytokinin">
          {[[-3.45, -2.35], [-2.95, -2.1], [-3.25, -1.95]].map(([x, y], i) => (
            <Ball key={i} p={[x, y, 0.5]} r={0.17} c="#0d9488" />
          ))}
          <Flow path={[[-2.95, -2.2, 0.55], [-1.9, -1.75, 0.55], [-0.95, -0.95, 0.5]]} n={3} c="#14b8a6" r={0.065} speed={0.45} offset={0.3} />
          <Tag show={stage === 3} p={[-2.15, -2.75, 0]} tone="emerald">Phân chia tế bào · chậm già lá</Tag>
        </Part>
        <Part id="aba_ethylene">
          <Ball p={[3.15, 1.8, 0.5]} r={0.3} c="#ea580c" />
          <Ball p={[2.65, 2.1, 0.5]} r={0.2} c="#fdba74" />
          <Flow path={[[2.85, 1.65, 0.55], [2.1, 0.85, 0.55], [1.7, 0.05, 0.5]]} n={3} c="#f97316" r={0.065} speed={0.45} />
          <Leaf p={[3.25, -0.65, 0.2]} rot={-1.15} s={0.9} c="#f59e0b" />
          <Leaf p={[2.55, -1.65, 0.2]} rot={-0.5} s={0.8} c="#d97706" />
          <Arrow a={[3.35, 0.35, 0.5]} b={[3.3, -0.35, 0.5]} c="#ea580c" r={0.045} />
          <Tag show={stage === 3} p={[2.95, -2.65, 0]} tone="amber">Đóng khí khổng · chín quả · rụng lá</Tag>
        </Part>
        <Tag show={stage === 3} p={[0, 2.65, 0]} tone="slate">Auxin ở đỉnh ngọn · cân bằng hormone quyết định đáp ứng</Tag>
      </Damp>

      <Label id="phototropism" p={[2.15, 2.85, 0.3]} anchor={[1.25, 1.95, 0.45]} onlySelected />
      <Label id="auxin_shade" p={[-2.7, 2.15, 0.4]} anchor={[-0.35, 0.7, 0.5]} />
      <Label id="shoot_tip" p={[kf(t, [1.25, -0.55, 5.5, 5.5]), kf(t, [2.75, 2.95, 0, 0]), 0.4]} anchor={[kf(t, [1.12, 1.2, 5.5, 5.5]), kf(t, [1.55, 1.9, 0, 0]), 0.45]} onlySelected />
      <Label id="gravitropism" p={[-3.3, 2.5, 0.4]} anchor={[-0.9, -0.9, 0.55]} onlySelected />
      <Label id="root_tip" p={[-3.35, -2.55, 0.4]} anchor={[-1.78, -2.3, 0.5]} />
      <Label id="hydrotropism" p={[3.25, 0.15, 0.4]} anchor={[3.05, -1.8, 0.55]} onlySelected />
      <Label id="nastic" p={[-2.15, 2.85, 0.4]} anchor={[-1.15, 0.85, 0.5]} onlySelected />
      <Label id="pulvinus" p={[-3.55, -0.55, 0.5]} anchor={[-2.2, 0.32, 0.55]} />
      <Label id="guard_cells" p={[2.35, 2.65, 0.5]} anchor={[1.5, 1.45, 0.6]} />
      <Label id="gibberellin" p={[-3.05, 2.75, 0.5]} anchor={[-3.1, 1.95, 0.6]} />
      <Label id="cytokinin" p={[-3.35, -3.05, 0.5]} anchor={[-3.2, -2.25, 0.6]} onlySelected />
      <Label id="aba_ethylene" p={[3.1, 2.8, 0.5]} anchor={[3.1, 1.95, 0.6]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m15_plant_responsiveness',
  titleVi: 'Cảm ứng ở thực vật – hướng động và ứng động',
  titleEn: 'Responsiveness in Plants – Tropisms and Nastic Movements',
  source: 'SGK Sinh học 11 KNTT – Bài 15',
  parts,
  stages: [
    { titleVi: 'Hướng sáng và auxin', titleEn: 'Phototropism and auxin', descVi: 'Auxin tập trung ở phía tối của ngọn, kích thích phía tối kéo dài, ngọn cong về phía ánh sáng.', descEn: 'Auxin accumulates on the shaded side, elongating it and bending the shoot towards light.' },
    { titleVi: 'Hướng trọng lực, hướng nước', titleEn: 'Gravitropism and hydrotropism', descVi: 'Thân cong lên, rễ cong xuống do auxin phía dưới tác động khác nhau; rễ hướng về nguồn nước, khoáng.', descEn: 'Shoots bend up and roots bend down; roots also grow towards water and nutrients.' },
    { titleVi: 'Ứng động sức trương', titleEn: 'Turgor nastic movements', descVi: 'Lá trinh nữ cụp khi thể gối mất nước; khí khổng mở khi tế bào bảo vệ trương nước, đóng khi mất nước.', descEn: 'Mimosa folds as pulvinus cells lose water; stomata open and close with guard cell turgor.' },
    { titleVi: 'Hormone thực vật', titleEn: 'Plant hormones', descVi: 'Gibberellin vươn dài, nảy mầm; cytokinin phân chia tế bào; ABA đóng khí khổng; ethylene chín quả, rụng lá.', descEn: 'Gibberellin, cytokinin, ABA and ethylene regulate growth, stomata, ripening and leaf fall.' },
  ],
  Scene,
  camera: [0, 0.3, 9.8],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
};
export default def;
