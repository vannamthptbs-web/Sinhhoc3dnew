import React from 'react';
import { TomatoFruit } from '../kits/nang-cap';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Damp, kf } from '../engine';
import { SunGlow, RealSeed } from '../kits/nature';
import {
  LeafReal, StemReal, RootSystemReal, SoilBlock, PlantReal, PotReal, StomaReal,
} from '../kits/plant';
import { DarkBoxReal, MimosaLeaf, PulvinusSection, FingerTouch } from '../kits/c2c';
import { Mass } from '../kits/c1c';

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

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* Cảnh 0: hộp tối khe sáng một bên + cây đối chứng sáng đều */}
      <Damp exact s={w(0)}>
        {/* đối chứng bên trái: sáng đều, mọc thẳng */}
        <SunGlow p={[-3.1, 2.9, 0]} scale={0.5} target={[-3.1, 0.9, 0]} />
        <PotReal p={[-3.1, -2.15, 0]} s={1.05} />
        <StemReal p={[-3.1, -1.72, 0]} h={2.5} r={0.075} nodes={3} />
        <LeafReal p={[-3.12, 0.05, 0]} rot={[0.15, 0, 2.75]} s={0.72} variant={0} droop={0.2} />
        <LeafReal p={[-3.06, 0.42, 0]} rot={[-0.12, 0, 0.42]} s={0.75} variant={1} droop={0.22} />
        <LeafReal p={[-3.1, 0.78, 0]} rot={[0.1, 0, 2.35]} s={0.6} variant={2} droop={0.18} />
        <Tag show={stage === 0} p={[-3.1, 1.85, 0]} tone="emerald">Sáng đều: mọc thẳng</Tag>

        {/* hộp tối bên phải, khe sáng ở thành phải */}
        <DarkBoxReal p={[0.85, -2.75, -0.35]} w={3.1} h={4.5} d={1.9} />
        <PotReal p={[0.45, -2.28, 0.05]} s={0.95} />
        {/* thân cong dần về phía khe sáng */}
        <Tube pts={[[0.45, -1.85, 0.1], [0.5, -0.85, 0.12], [0.95, -0.05, 0.14], [1.65, 0.32, 0.16], [2.08, 0.5, 0.18]]} r={0.07} c="#4d8a34" seg={72} />
        <LeafReal p={[0.62, -0.35, 0.1]} rot={[0.15, 0, 2.6]} s={0.62} variant={1} droop={0.24} />
        <LeafReal p={[1.15, 0.32, 0.12]} rot={[-0.1, 0, 0.55]} s={0.6} variant={0} droop={0.2} />
        <Part id="shoot_tip">
          <Mass p={[2.14, 0.56, 0.2]} r={0.16} c="#7fbf4d" c2="#b7e28a" s={[1.15, 0.9, 0.9]} seed={13} amp={0.08} />
          <LeafReal p={[2.1, 0.6, 0.15]} rot={[0.1, 0, 0.5]} s={0.55} variant={2} droop={0.16} />
          <LeafReal p={[2.02, 0.68, 0.15]} rot={[-0.15, 0, 2.2]} s={0.45} variant={1} droop={0.2} />
        </Part>
        {/* mặt trời ngoài khe + chùm sáng lọt qua khe tới ngọn */}
        <SunGlow p={[4.05, 0.72, 0.1]} scale={0.55} target={[2.14, 0.56, 0.2]} />
        <Part id="auxin_shade">
          {[[-0.02, -1.2], [0.12, -0.35], [0.62, 0.42], [1.42, 0.88]].map(([x, y], i) => (
            <React.Fragment key={i}>
              <Ball p={[x + 0.45, y, 0.42]} r={0.1} c="#db2777" />
              <Ball p={[x + 0.28, y + 0.2, 0.42]} r={0.07} c="#f472b6" />
            </React.Fragment>
          ))}
          <Flow path={[[1.98, 0.48, 0.5], [1.3, 0.22, 0.52], [0.75, -0.25, 0.5], [0.5, -1.15, 0.48]]} n={5} c="#db2777" r={0.06} speed={0.45} />
          <Tag show={stage === 0} p={[-0.85, 1.15, 0]} tone="rose">Phía tối: auxin nhiều, kéo dài nhanh</Tag>
        </Part>
        <Part id="phototropism">
          <Arrow a={[0.9, 1.25, 0.45]} b={[2.0, 1.1, 0.45]} c="#f59e0b" r={0.045} />
          <Tag show={stage === 0} p={[1.15, 2.25, 0]} tone="amber">Hộp tối, khe sáng một bên: ngọn cong về phía sáng</Tag>
        </Part>
      </Damp>

      {/* Cảnh 1: hạt nảy mầm nằm ngang — thân lên, rễ xuống, rễ hướng nước trong đất thật */}
      <Damp exact s={w(1)}>
        <SoilBlock p={[0, -1.95, -0.4]} w={7.4} h={2.1} d={1.15} seed={151} grains={260} />
        <Arrow a={[3.85, 2.5, 0.45]} b={[3.85, 1.35, 0.45]} c="#0284c7" r={0.05} />
        <Tag show={stage === 1} p={[3.85, 2.95, 0]} tone="sky">Trọng lực ↓</Tag>
        {/* hạt nằm ngang trên mặt đất */}
        <RealSeed p={[-0.55, -0.72, 0.35]} s={0.85} rot={[0, 0, 1.25]} sprout />
        <Part id="shoot_tip">
          <Tube pts={[[-0.3, -0.6, 0.35], [0.45, -0.3, 0.35], [0.95, 0.45, 0.35], [1.05, 1.45, 0.35]]} r={0.075} c="#4d8a34" seg={64} />
          <LeafReal p={[1.02, 1.5, 0.3]} rot={[0.12, 0, 2.55]} s={0.78} variant={0} droop={0.2} />
          <LeafReal p={[1.1, 1.62, 0.3]} rot={[-0.12, 0, 0.45]} s={0.8} variant={1} droop={0.22} />
          <Arrow a={[1.95, 0.55, 0.5]} b={[1.95, 1.6, 0.5]} c="#16a34a" r={0.045} />
          <Tag show={stage === 1} p={[0.35, 2.55, 0]} tone="emerald">Thân cong lên ↑ (hướng trọng lực âm)</Tag>
        </Part>
        <Part id="root_tip">
          {/* rễ chính cong xuống trong đất + rễ bên, lông hút */}
          <Tube pts={[[-0.85, -0.85, 0.42], [-1.6, -1.1, 0.45], [-1.95, -1.8, 0.45], [-2.0, -2.6, 0.45]]} r={0.065} c="#c9a15e" seg={64} />
          <Mass p={[-2.0, -2.68, 0.48]} r={0.13} c="#e8cf9a" c2="#f7ecc4" s={[0.85, 1.25, 0.85]} seed={17} amp={0.05} />
          <RootSystemReal p={[-0.75, -0.95, 0.3]} s={0.62} spread={1.35} depth={1.9} seed={151} primaries={5} hairCount={220} />
          <Arrow a={[-2.85, -1.15, 0.55]} b={[-2.85, -2.35, 0.55]} c="#b45309" r={0.045} />
          <Tag show={stage === 1} p={[-2.9, -0.45, 0]} tone="amber">Rễ cong xuống ↓</Tag>
        </Part>
        <Part id="gravitropism">
          {[[0.15, 0.05], [0.8, -0.45], [-1.25, -1.35], [-1.8, -1.95]].map(([x, y], i) => (
            <Ball key={i} p={[x, y, 0.62]} r={0.09} c="#db2777" />
          ))}
          <Tag show={stage === 1} p={[-3.2, 1.7, 0]} tone="rose">Auxin phía dưới nhiều</Tag>
          <Tag show={stage === 1} p={[-0.35, -3.25, 0]} tone="slate">Thân: kích thích kéo dài · Rễ: ức chế</Tag>
        </Part>
        <Part id="hydrotropism">
          {/* vùng ĐẤT ẨM SẪM màu trong khối đất bên phải (thay khối
              "trứng xanh" cũ): cụm đất nâu đen gồ ghề, giọt nước đọng,
              rễ vươn tới vùng ẩm giàu khoáng */}
          {[
            { p: [2.55, -2.3, 0.34] as [number, number, number], r: 0.42, s: [1.35, 0.78, 0.55] as [number, number, number], seed: 21 },
            { p: [3.15, -2.05, 0.36] as [number, number, number], r: 0.46, s: [1.3, 0.85, 0.55] as [number, number, number], seed: 22 },
            { p: [3.6, -2.45, 0.34] as [number, number, number], r: 0.38, s: [1.25, 0.8, 0.55] as [number, number, number], seed: 23 },
            { p: [3.05, -2.62, 0.36] as [number, number, number], r: 0.4, s: [1.45, 0.7, 0.55] as [number, number, number], seed: 24 },
            { p: [2.8, -1.78, 0.33] as [number, number, number], r: 0.3, s: [1.3, 0.72, 0.5] as [number, number, number], seed: 25 },
          ].map((m, i) => (
            <Mass key={i} p={m.p} r={m.r} c="#2e1f12" c2="#4c3520" s={m.s}
              seed={m.seed} amp={0.24} ridged={0.35} rough={0.96} />
          ))}
          {/* giọt nước + hạt khoáng sáng trong đất ẩm */}
          {[[2.7, -2.05], [3.25, -2.35], [3.55, -2.0], [3.0, -2.55], [2.5, -2.5]].map(([x, y], i) => (
            <Ball key={`d${i}`} p={[x, y, 0.62]} r={0.055} c="#7dd3fc" />
          ))}
          {[[2.9, -2.2], [3.4, -2.55], [3.15, -1.9]].map(([x, y], i) => (
            <Ball key={`m${i}`} p={[x, y, 0.62]} r={0.045} c="#fbbf24" />
          ))}
          <Tube pts={[[-0.15, -1.0, 0.42], [0.95, -1.55, 0.45], [2.05, -2.0, 0.48], [2.6, -2.2, 0.5]]} r={0.055} c="#c9a15e" seg={56} />
          <Tube pts={[[0.55, -1.32, 0.45], [1.35, -1.15, 0.45], [2.2, -1.55, 0.48], [2.75, -1.85, 0.5]]} r={0.04} c="#d9b878" seg={48} />
          <Flow path={[[2.85, -1.95, 0.68], [1.9, -1.7, 0.66], [0.95, -1.35, 0.62]]} n={3} c="#38bdf8" r={0.06} speed={0.45} />
          <Tag show={stage === 1} p={[3.05, -1.05, 0]} tone="sky">Đất ẩm giàu khoáng: rễ hướng tới</Tag>
        </Part>
      </Damp>

      {/* Cảnh 2: trinh nữ lá kép cụp khi chạm + thể gối + khí khổng */}
      <Damp exact s={w(2)}>
        <PotReal p={[-2.7, -2.35, 0]} s={1.1} />
        <Tube pts={[[-2.7, -1.9, 0], [-2.66, -0.9, 0.05], [-2.6, -0.15, 0.08]]} r={0.07} c="#5d7a3a" seg={48} />
        {/* gai nhỏ trên thân trinh nữ */}
        {[[-2.72, -1.55], [-2.62, -1.1], [-2.7, -0.6]].map(([x, y], i) => (
          <Tube key={i} pts={[[x, y, 0.12], [x - 0.16, y + 0.1, 0.16]]} r={0.022} c="#8a6b4a" seg={12} />
        ))}
        <Part id="nastic">
          <MimosaLeaf p={[-2.62, -0.2, 0.1]} rotZ={2.45} s={1.05} fold={0} />
          <MimosaLeaf p={[-2.58, 0.05, 0.15]} rotZ={0.62} s={1.05} fold={1} />
          <MimosaLeaf p={[-2.64, -0.75, 0.05]} rotZ={2.9} s={0.85} fold={0.08} />
          <FingerTouch p={[-0.82, 0.58, 0.45]} rotZ={0.9} s={0.95} />
          <Arrow a={[-1.05, 1.05, 0.55]} b={[-1.3, 0.72, 0.55]} c="#7c3aed" r={0.04} />
          <Tag show={stage === 2} p={[-3.55, 1.35, 0]} tone="emerald">Chưa chạm: lá kép xoè</Tag>
          <Tag show={stage === 2} p={[-0.75, 2.55, 0]} tone="rose">Chạm nhẹ: lá chét cụp, cuống rũ</Tag>
        </Part>
        <Part id="pulvinus">
          <PulvinusSection p={[0.55, -1.55, 0.3]} s={0.95} turgid />
          <PulvinusSection p={[2.05, -1.55, 0.3]} s={0.95} turgid={false} />
          <Arrow a={[1.28, -1.55, 0.6]} b={[1.62, -1.55, 0.6]} c="#7c3aed" r={0.04} />
          <Flow path={[[2.05, -2.05, 0.65], [2.15, -2.55, 0.65], [2.3, -2.95, 0.6]]} n={3} c="#38bdf8" r={0.055} speed={0.55} />
          <Tag show={stage === 2} p={[0.55, -2.75, 0]} tone="emerald">Thể gối: tế bào trương nước</Tag>
          <Tag show={stage === 2} p={[2.15, -3.3, 0]} tone="rose">Mất K⁺, mất nước → xẹp</Tag>
        </Part>
        {/* khí khổng trên phiến lá thật bên phải */}
        <LeafReal p={[1.55, 0.55, -0.25]} rot={[0.35, -0.25, 0.5]} s={1.5} len={2.1} wid={1.15} variant={0} droop={0.18} />
        <Part id="guard_cells">
          <StomaReal p={[2.35, 1.15, 0.35]} rot={[0, -0.15, 0.4]} s={0.62} open={1} />
          <StomaReal p={[3.45, 0.1, 0.35]} rot={[0, -0.15, 0.4]} s={0.62} open={0} />
          <Flow path={[[2.35, 1.35, 0.6], [2.3, 1.95, 0.6], [2.2, 2.4, 0.55]]} n={3} c="#38bdf8" r={0.055} speed={0.5} />
          <Tag show={stage === 2} p={[2.3, 2.85, 0]} tone="emerald">Trương nước: khí khổng mở</Tag>
          <Tag show={stage === 2} p={[3.5, -0.85, 0]} tone="rose">Mất nước: đóng</Tag>
        </Part>
      </Damp>

      {/* Cảnh 3: hormone thực vật trên cây thật */}
      <Damp exact s={w(3)}>
        <PlantReal p={[0, -2.55, -0.25]} s={1.0} soilW={4.6} stemH={3.1} leaves={7} seed={151} />
        <TomatoFruit p={[1.75, -0.55, 0.45]} s={1.0} ripe={1} />
        <TomatoFruit p={[-1.65, -1.05, 0.4]} s={0.8} ripe={0.15} />
        <Tube pts={[[0.45, 0.15, 0.25], [1.15, -0.05, 0.38], [1.72, 0.18, 0.42]]} r={0.04} c="#4d7c2e" seg={40} />
        <Part id="gibberellin">
          <RealSeed p={[-3.2, -2.15, 0.3]} s={0.8} rot={[0, 0, 0.35]} sprout />
          <Tube pts={[[-3.15, -1.85, 0.35], [-3.05, -1.1, 0.35], [-3.15, -0.45, 0.35]]} r={0.055} c="#65a30d" seg={40} />
          <LeafReal p={[-3.15, -0.4, 0.3]} rot={[0.1, 0, 2.5]} s={0.55} variant={1} droop={0.18} />
          <LeafReal p={[-3.1, -0.3, 0.3]} rot={[-0.1, 0, 0.5]} s={0.55} variant={0} droop={0.18} />
          <Arrow a={[-3.85, -1.5, 0.5]} b={[-3.85, -0.35, 0.5]} c="#65a30d" r={0.045} />
          <Flow path={[[-2.85, 1.55, 0.55], [-1.9, 1.3, 0.55], [-0.85, 1.05, 0.5]]} n={3} c="#84cc16" r={0.06} speed={0.45} />
          <Ball p={[-3.05, 1.75, 0.5]} r={0.14} c="#65a30d" />
          <Ball p={[-2.68, 1.98, 0.5]} r={0.1} c="#a3e635" />
          <Tag show={stage === 3} p={[-3.15, -3.05, 0]} tone="emerald">Vươn dài · hạt nảy mầm</Tag>
        </Part>
        <Part id="cytokinin">
          {[[-3.5, -3.35], [-3.05, -3.2], [-3.3, -3.02]].map(([x, y], i) => (
            <Ball key={i} p={[x, y, 0.55]} r={0.11} c="#0d9488" />
          ))}
          <Flow path={[[-2.9, -3.05, 0.6], [-1.85, -2.6, 0.6], [-0.9, -1.85, 0.55]]} n={3} c="#14b8a6" r={0.06} speed={0.45} offset={0.3} />
          <Tag show={stage === 3} p={[-1.55, -3.35, 0]} tone="emerald">Phân chia tế bào · chậm già lá</Tag>
        </Part>
        <Part id="aba_ethylene">
          <Ball p={[3.15, 1.8, 0.5]} r={0.14} c="#ea580c" />
          <Ball p={[2.78, 2.02, 0.5]} r={0.1} c="#fdba74" />
          <Flow path={[[2.9, 1.6, 0.55], [2.25, 0.8, 0.55], [1.85, 0.15, 0.52]]} n={3} c="#f97316" r={0.06} speed={0.45} />
          <LeafReal p={[3.05, -0.75, 0.25]} rot={[0.2, 0.3, -1.9]} s={0.72} variant={3} droop={0.45} />
          <LeafReal p={[2.55, -2.35, 0.3]} rot={[1.25, 0.2, -0.4]} s={0.65} variant={3} droop={0.3} />
          <Arrow a={[3.35, 0.3, 0.5]} b={[3.3, -0.4, 0.5]} c="#ea580c" r={0.045} />
          <Tag show={stage === 3} p={[2.9, -3.25, 0]} tone="amber">Đóng khí khổng · chín quả · rụng lá</Tag>
        </Part>
        <Tag show={stage === 3} p={[0, 2.8, 0]} tone="slate">Auxin ở đỉnh ngọn · cân bằng hormone quyết định đáp ứng</Tag>
      </Damp>

      <Label id="phototropism" p={[0.9, 3.15, 0.3]} anchor={[1.6, 1.6, 0.45]} onlySelected />
      <Label id="auxin_shade" p={[-1.15, 2.15, 0.4]} anchor={[0.55, 0.1, 0.5]} />
      <Label id="shoot_tip" p={[kf(t, [3.35, 2.6, 5.5, 5.5]), kf(t, [2.35, 2.5, 0, 0]), 0.4]} anchor={[kf(t, [2.25, 1.15, 5.5, 5.5]), kf(t, [1.15, 1.65, 0, 0]), 0.45]} onlySelected />
      <Label id="gravitropism" p={[-3.35, 2.55, 0.4]} anchor={[-1.4, -1.6, 0.6]} onlySelected />
      <Label id="root_tip" p={[-3.5, -3.15, 0.4]} anchor={[-2.02, -2.68, 0.55]} />
      <Label id="hydrotropism" p={[3.35, 0.05, 0.4]} anchor={[3.0, -1.95, 0.6]} onlySelected />
      <Label id="nastic" p={[-2.35, 2.95, 0.4]} anchor={[-1.45, 0.75, 0.5]} onlySelected />
      <Label id="pulvinus" p={[1.3, -0.35, 0.5]} anchor={[1.3, -1.35, 0.6]} />
      <Label id="guard_cells" p={[3.15, 2.2, 0.5]} anchor={[2.45, 1.35, 0.6]} />
      <Label id="gibberellin" p={[-3.15, 2.7, 0.5]} anchor={[-3.0, 1.9, 0.6]} />
      <Label id="cytokinin" p={[-3.55, -2.55, 0.5]} anchor={[-3.3, -3.2, 0.65]} onlySelected />
      <Label id="aba_ethylene" p={[3.15, 2.85, 0.5]} anchor={[3.1, 1.95, 0.6]} />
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
