import React, { useMemo } from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Ring, Damp, kf } from '../engine';
import { OrgBall, Mol, Sun } from './b11_shared';
import { LeafReal, StemReal, VascularBundles, RootSystemReal, SoilBlock, StomaReal, PlantReal } from '../kits/plant';

const parts: ModelDef['parts'] = [
  { id: 'root_hair', nameVi: 'Lông hút của rễ', nameEn: 'Root hairs', ipa: '/ruːt heəz/', color: '#a16207', stages: [0], descVi: 'Tế bào lông hút thành mỏng, không bào lớn, len giữa hạt đất, tăng diện tích hấp thụ nước và khoáng.', descEn: 'Thin-walled root hair cells with large vacuoles absorb water and minerals.' },
  { id: 'osmosis', nameVi: 'Hấp thụ nước – thẩm thấu', nameEn: 'Water uptake by osmosis', ipa: '/ɒzˈməʊsɪs/', color: '#0284c7', stages: [0], descVi: 'Nước di chuyển từ nơi thế nước cao (đất) đến nơi thế nước thấp (tế bào lông hút, mạch gỗ), không tốn ATP.', descEn: 'Water moves from higher water potential in soil to lower in root cells, without ATP.' },
  { id: 'mineral_uptake', nameVi: 'Hấp thụ khoáng', nameEn: 'Mineral uptake', ipa: '/ˈmɪnərəl ˈʌpteɪk/', color: '#7c3aed', stages: [0, 3], descVi: 'Ion khoáng được hấp thụ thụ động theo gradient nồng độ và chủ động ngược gradient, cần chất mang và ATP từ hô hấp của rễ.', descEn: 'Mineral ions are absorbed passively and actively against gradients using ATP.' },
  { id: 'caspary', nameVi: 'Đai Caspary (nội bì)', nameEn: 'Casparian strip', ipa: '/kæˈspeəriən strɪp/', color: '#b45309', stages: [0], descVi: 'Đai Caspary chặn con đường gian bào ở nội bì, buộc nước và khoáng qua màng tế bào chọn lọc trước khi vào mạch gỗ.', descEn: 'The Casparian strip blocks the apoplast, forcing selective passage through membranes.' },
  { id: 'xylem', nameVi: 'Dòng mạch gỗ', nameEn: 'Xylem stream', ipa: '/ˈzaɪləm/', color: '#0284c7', stages: [1], descVi: 'Mạch gỗ (quản bào, mạch ống – tế bào chết) vận chuyển nước, ion khoáng một chiều từ rễ lên thân, lá.', descEn: 'Dead xylem vessels carry water and mineral ions one way from roots to leaves.' },
  { id: 'phloem', nameVi: 'Dòng mạch rây', nameEn: 'Phloem stream', ipa: '/ˈfləʊem/', color: '#ea580c', stages: [1], descVi: 'Ống rây và tế bào kèm (tế bào sống) vận chuyển chất hữu cơ từ nơi nguồn (lá) đến nơi chứa, nơi cần (rễ, quả, hạt).', descEn: 'Living phloem transports organic compounds from sources to sinks.' },
  { id: 'xylem_forces', nameVi: 'Động lực dòng mạch gỗ', nameEn: 'Forces driving xylem flow', ipa: '/fɔːsɪz/', color: '#0f766e', stages: [1], descVi: 'Lực hút thoát hơi nước là động lực chính; lực liên kết phân tử nước và bám thành mạch giữ cột nước; áp suất rễ hỗ trợ.', descEn: 'Transpiration pull is the main force, cohesion keeps the water column, root pressure assists.' },
  { id: 'stomata', nameVi: 'Khí khổng', nameEn: 'Stomata', ipa: '/ˈstəʊmətə/', color: '#16a34a', stages: [2], descVi: 'Thoát hơi nước chủ yếu qua khí khổng, tập trung ở mặt dưới lá; một phần nhỏ qua cutin không điều chỉnh được.', descEn: 'Transpiration occurs mainly through stomata, mostly on the lower leaf surface.' },
  { id: 'guard_cells', nameVi: 'Tế bào bảo vệ', nameEn: 'Guard cells', ipa: '/ɡɑːd selz/', color: '#22c55e', stages: [2], descVi: 'Tế bào bảo vệ trương nước thì cong ra, khí khổng mở; mất nước thì duỗi thẳng, khí khổng đóng, giảm mất nước.', descEn: 'Guard cells swell to open the stoma and lose water to close it.' },
  { id: 'transpiration', nameVi: 'Thoát hơi nước', nameEn: 'Transpiration', ipa: '/ˌtrænspəˈreɪʃn/', color: '#38bdf8', stages: [2], descVi: 'Tạo lực hút kéo nước, khoáng lên lá, hạ nhiệt bề mặt lá và mở đường cho CO₂ vào quang hợp.', descEn: 'Creates the pull for water and minerals, cools the leaf and lets CO₂ in.' },
  { id: 'minerals', nameVi: 'Nguyên tố khoáng thiết yếu', nameEn: 'Essential mineral elements', ipa: '/ɪˈsenʃl ˈmɪnərəlz/', color: '#db2777', stages: [3], descVi: 'Đa lượng N, P, K, S, Ca, Mg và vi lượng Fe, Mn, Zn, Cu…: N tạo protein, Mg tạo diệp lục, K điều tiết khí khổng.', descEn: 'Macronutrients and micronutrients build structures and regulate physiology.' },
  { id: 'nitrogen', nameVi: 'Dinh dưỡng nitrogen', nameEn: 'Nitrogen nutrition', ipa: '/ˈnaɪtrədʒən njuːˈtrɪʃn/', color: '#2563eb', stages: [3], descVi: 'Cây hấp thụ NH₄⁺ và NO₃⁻; nguồn từ phân bón, phân giải hữu cơ và cố định đạm sinh học ở nốt sần rễ họ Đậu.', descEn: 'Plants absorb NH₄⁺ and NO₃⁻ from fertilisers, decomposition and biological nitrogen fixation.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* Cảnh 0: rễ hấp thụ nước, khoáng */}
      <Damp exact s={w(0)}>
        <SoilBlock p={[0, -1.55, -0.35]} w={6.6} h={2.4} d={1.1} seed={211} grains={460} />
        <StemReal p={[0, -0.35, 0.05]} h={2.3} r={0.12} nodes={3} />
        <LeafReal p={[0, 1.72, 0.05]} rot={[0.18, 0, 2.8]} s={0.8} variant={0} droop={0.2} />
        <LeafReal p={[0.06, 1.92, 0.05]} rot={[-0.14, 0, 0.38]} s={0.85} variant={1} droop={0.24} />
        <Part id="root_hair">
          <RootSystemReal p={[0, -0.32, 0.3]} spread={1.75} depth={1.72} seed={211} hairCount={700} />
        </Part>
        <Part id="osmosis">
          <Flow path={[[-3.3, -0.7, 0.55], [-2.3, -0.85, 0.55], [-1.35, -0.95, 0.5]]} n={4} c="#38bdf8" r={0.075} speed={0.45} />
          <Flow path={[[3.3, -1.5, 0.55], [2.35, -1.45, 0.55], [1.45, -1.4, 0.5]]} n={4} c="#38bdf8" r={0.075} speed={0.45} offset={0.35} />
          <Mol kind="h2o" p={[-3.55, -0.55, 0.55]} s={1.45} />
          <Tag show={stage === 0} p={[-3.3, 0.25, 0]} tone="sky">Đất: thế nước cao</Tag>
          <Tag show={stage === 0} p={[3.15, -0.55, 0]} tone="sky">Rễ: thế nước thấp</Tag>
        </Part>
        <Part id="mineral_uptake">
          {[[-2.6, -1.9, '#7c3aed', 'K⁺'], [2.65, -0.85, '#db2777', 'NO₃⁻'], [-2.95, -2.45, '#f59e0b', 'Mg²⁺']].map(([x, y, c, tx], i) => (
            <React.Fragment key={i}>
              <Ball p={[x as number, y as number, 0.6]} r={0.17} c={c as string} />
              <Tag show={stage === 0} p={[x as number, (y as number) + 0.42, 0.6]} tone="slate">{tx as string}</Tag>
            </React.Fragment>
          ))}
          <Flow path={[[-2.45, -1.85, 0.6], [-1.7, -1.6, 0.6], [-1.0, -1.35, 0.55]]} n={3} c="#a78bfa" r={0.065} speed={0.5} />
          <Mol kind="atp" p={[2.9, -2.35, 0.6]} s={1.35} />
          <Tag show={stage === 0} p={[2.9, -2.85, 0]} tone="amber">Chủ động cần ATP</Tag>
        </Part>
        <Part id="caspary">
          <group position={[0, -0.15, 0.75]}>
            <Ring R={0.42} r={0.07} c="#b45309" />
            <Ball r={0.2} c="#38bdf8" />
            <Arrow a={[-0.85, 0, 0]} b={[-0.5, 0, 0]} c="#b45309" r={0.04} />
          </group>
          <Tag show={stage === 0} p={[0, 0.62, 0.75]} tone="amber">Nội bì · đai Caspary</Tag>
        </Part>
      </Damp>

      {/* Cảnh 1: vận chuyển trong thân */}
      <Damp exact s={w(1)}>
        <SoilBlock p={[0, -2.5, -0.3]} w={5.4} h={1.05} d={1.0} seed={97} grains={300} />
        <RootSystemReal p={[0, -1.92, 0.28]} s={0.46} spread={1.5} depth={1.55} seed={97} hairCount={380} />
        {/* thân cắt dọc mở nêm trước: ruột, gỗ, tầng sinh, rây, vỏ */}
        <StemReal p={[0, -1.85, -0.1]} h={3.7} r={0.82} nodes={3} lean={0.02} cut bundles={false} />
        <Part id="xylem">
          <group position={[0, -1.85, -0.1]}>
            <VascularBundles kind="xylem" h={3.7} r={0.82} lean={0.02} />
          </group>
          {[-0.2, 0, 0.2].map((x, i) => (
            <Flow key={i} path={[[x, -1.65, 0.52], [x, 0.1, 0.55], [x, 1.65, 0.5]]} n={4} c="#0284c7" r={0.07} speed={0.5} offset={i * 0.25} />
          ))}
          <Tag show={stage === 1} p={[-1.85, 0.9, 0]} tone="sky">Nước + khoáng ↑</Tag>
        </Part>
        <Part id="phloem">
          <group position={[0, -1.85, -0.1]}>
            <VascularBundles kind="phloem" h={3.7} r={0.82} lean={0.02} />
          </group>
          {[-0.48, 0.48].map((x, i) => (
            <Flow key={i} path={[[x, 1.6, 0.54], [x, 0.1, 0.56], [x, -1.6, 0.52]]} n={4} c="#ea580c" r={0.07} speed={0.42} offset={i * 0.4} />
          ))}
          <Tag show={stage === 1} p={[2.0, 0.9, 0]} tone="amber">Chất hữu cơ nguồn → đích</Tag>
          <Mol kind="glucose" p={[2.35, 1.85, 0.5]} s={1.45} />
        </Part>
        <LeafReal p={[-0.08, 1.78, 0]} rot={[0.16, 0, 2.78]} s={0.98} variant={2} droop={0.2} />
        <LeafReal p={[0.14, 1.95, 0]} rot={[-0.12, 0, 0.4]} s={1.0} variant={0} droop={0.26} />
        <Sun p={[-3.55, 2.35, 0]} target={[-1.8, 1.9, 0]} />
        <Part id="xylem_forces">
          <Flow path={[[-1.9, 2.25, 0.45], [-2.25, 2.7, 0.45], [-2.5, 3.0, 0.4]]} n={3} c="#7dd3fc" r={0.065} speed={0.5} />
          <Arrow a={[0, -2.15, 0.55]} b={[0, -1.7, 0.55]} c="#0f766e" r={0.045} />
          <Tag show={stage === 1} p={[1.55, -2.15, 0.5]} tone="emerald">Áp suất rễ đẩy ↑</Tag>
          <Tag show={stage === 1} p={[-2.55, 1.35, 0]} tone="sky">Lực hút thoát hơi nước</Tag>
        </Part>
      </Damp>

      {/* Cảnh 2: thoát hơi nước, khí khổng */}
      <Damp exact s={w(2)}>
        {/* phiến lá thật phía sau + lát cắt ngang phía trước */}
        <LeafReal p={[-3.15, 1.2, -0.9]} rot={[-0.52, 0, 0.05]} s={1.5} len={2.25} wid={1.15} variant={1} droop={0.16} />
        <OrgBall p={[0, -0.55, -0.2]} r={0.9} c="#86efac" s={[3.6, 1.05, 0.6]} amp={0.02} />
        {[-2.2, -1.1, 0.1, 1.25, 2.3].map((x, i) => (
          <React.Fragment key={i}>
            <OrgBall p={[x, 0.05, 0.25]} r={0.34} c={i % 2 ? '#16a34a' : '#22c55e'} s={[0.75, 1.5, 0.6]} />
            {[-0.32, 0.02, 0.36].map((dy, k) => (
              <Ball key={k} p={[x + (k % 2 ? 0.09 : -0.09), 0.05 + dy, 0.48]} r={0.075} c="#14532d" />
            ))}
          </React.Fragment>
        ))}
        {/* mô xốp: tế bào thưa, khoang khí lớn */}
        {[[-2.6, -1.02], [-1.7, -1.14], [-0.75, -1.0], [0.25, -1.15], [1.2, -1.02], [2.15, -1.14], [2.85, -1.0]].map(([x, y], i) => (
          <OrgBall key={i} p={[x, y, 0.22]} r={0.3} c={i % 2 ? '#4ade80' : '#65c96e'} s={[1.15, 0.72, 0.55]} amp={0.05} />
        ))}
        <OrgBall p={[0, 0.62, 0.1]} r={0.5} c="#4ade80" s={[6.2, 0.28, 0.7]} amp={0.01} />
        <OrgBall p={[0, -1.55, 0.1]} r={0.5} c="#4ade80" s={[6.2, 0.28, 0.7]} amp={0.01} />
        <Part id="guard_cells">
          <StomaReal p={[-1.55, -1.55, 0.5]} open={1} s={0.8} />
          <StomaReal p={[1.65, -1.55, 0.5]} open={0} s={0.8} />
        </Part>
        <Part id="stomata">
          <Tag show={stage === 2} p={[-1.55, -2.75, 0]} tone="emerald">Mở: trương nước</Tag>
          <Tag show={stage === 2} p={[1.65, -2.75, 0]} tone="rose">Đóng: mất nước</Tag>
        </Part>
        <Part id="transpiration">
          <Flow path={[[-1.55, -1.1, 0.65], [-1.7, -0.2, 0.7], [-1.95, 0.9, 0.65], [-2.2, 1.8, 0.6]]} n={5} c="#38bdf8" r={0.075} speed={0.5} />
          <Mol kind="h2o" p={[-2.35, 2.15, 0.6]} s={1.4} />
          <Mol kind="co2" p={[2.9, 1.75, 0.6]} s={1.3} />
          <Flow path={[[2.65, 1.45, 0.6], [2.2, 0.8, 0.6], [1.85, 0.15, 0.55]]} n={3} c="#64748b" r={0.065} speed={0.45} offset={0.3} />
          <Tag show={stage === 2} p={[2.9, 2.35, 0]} tone="slate">CO₂ vào quang hợp</Tag>
          <Tag show={stage === 2} p={[-0.15, 1.65, 0]} tone="sky">Hơi nước thoát ra · làm mát lá</Tag>
        </Part>
        <Sun p={[3.65, 2.45, 0]} target={[1.6, 0.7, 0]} />
      </Damp>

      {/* Cảnh 3: khoáng và nitrogen */}
      <Damp exact s={w(3)}>
        <PlantReal p={[0.35, -1.35, -0.15]} s={1.05} soilW={5.8} stemH={2.6} leaves={7} seed={23} />
        <Part id="minerals">
          {([[-2.85, 1.85, '#2563eb', 'N · protein, diệp lục'], [-3.05, 0.75, '#db2777', 'P · ATP, DNA'], [-2.85, -0.35, '#7c3aed', 'K · khí khổng, enzyme'], [3.0, 0.55, '#f59e0b', 'Mg · diệp lục'], [3.05, -0.55, '#0d9488', 'Ca · thành tế bào']] as [number, number, string, string][]).map(([x, y, c, tx], i) => (
            <React.Fragment key={i}>
              <Ball p={[x, y, 0.5]} r={0.24} c={c} />
              <Tag show={stage === 3} p={[x, y + 0.48, 0.5]} tone="slate">{tx}</Tag>
              <Flow path={[[x, y - 0.15, 0.5], [x * 0.55, y * 0.55, 0.45], [0.4, 0.15, 0.4]]} n={2} c={c} r={0.055} speed={0.4} offset={i * 0.2} />
            </React.Fragment>
          ))}
          <Tag show={stage === 3} p={[0.4, -2.95, 0]} tone="rose">Đa lượng + vi lượng (Fe, Mn, Zn, Cu…)</Tag>
        </Part>
        <Part id="nitrogen">
          {/* nốt sần rễ họ Đậu: rễ thật + cụm nốt sần hồng */}
          <RootSystemReal p={[-2.45, -1.12, 0.34]} s={0.52} spread={0.75} depth={1.65} seed={55} primaries={3} hairCount={130} />
          {[[-2.28, -1.65], [-2.68, -2.0], [-2.35, -2.35]].map(([x, y], i) => (
            <React.Fragment key={i}>
              <OrgBall p={[x, y, 0.5]} r={0.19} c="#f472b6" s={[1, 1.25, 0.85]} amp={0.04} />
              <OrgBall p={[x + 0.16, y - 0.14, 0.46]} r={0.12} c="#ec4899" s={[1, 1.2, 0.85]} amp={0.04} />
              <OrgBall p={[x - 0.14, y + 0.13, 0.44]} r={0.1} c="#f9a8d4" s={[1, 1.15, 0.85]} amp={0.04} />
            </React.Fragment>
          ))}
          <Tag show={stage === 3} p={[-2.5, -0.65, 0.4]} tone="emerald">Nốt sần họ Đậu · cố định N₂</Tag>
          <Ball p={[2.55, -1.85, 0.55]} r={0.17} c="#2563eb" />
          <Tag show={stage === 3} p={[2.55, -1.38, 0.55]} tone="sky">NH₄⁺ · NO₃⁻</Tag>
          <Flow path={[[2.35, -1.95, 0.55], [1.7, -2.05, 0.5], [1.1, -2.05, 0.45]]} n={3} c="#60a5fa" r={0.06} speed={0.45} />
        </Part>
        <Part id="mineral_uptake">
          <Tag show={stage === 3} p={[2.85, 1.75, 0]} tone="amber">Bón đúng loại · lượng · lúc · cách</Tag>
        </Part>
      </Damp>

      <Label id="root_hair" p={[-2.9, 1.65, 0]} anchor={[-1.5, -1.2, 0.4]} />
      <Label id="osmosis" p={[2.95, 1.85, 0]} anchor={[1.6, -1.35, 0.5]} />
      <Label id="mineral_uptake" p={[kf(t, [0.2, 5.5, 5.5, -1.35]), kf(t, [2.9, 0, 0, 2.75]), 0.5]} anchor={[kf(t, [-2.6, 5.5, 5.5, -2.85]), kf(t, [-1.7, 0, 0, 1.95]), 0.6]} onlySelected={stage === 3} />
      <Label id="caspary" p={[2.15, 0.55, 0.75]} anchor={[0.45, -0.15, 0.75]} onlySelected />
      <Label id="xylem" p={[-1.85, -0.55, 0]} anchor={[-0.3, -0.55, 0.45]} />
      <Label id="phloem" p={[2.05, -0.55, 0]} anchor={[0.75, -0.55, 0.45]} />
      <Label id="xylem_forces" p={[0, 2.95, 0]} anchor={[-1.8, 2.1, 0.4]} onlySelected />
      <Label id="guard_cells" p={[-2.85, -1.35, 0.55]} anchor={[-1.95, -1.55, 0.55]} />
      <Label id="stomata" p={[2.95, -1.35, 0.55]} anchor={[1.95, -1.55, 0.55]} onlySelected />
      <Label id="transpiration" p={[0.15, 2.55, 0]} anchor={[-2.0, 1.2, 0.6]} />
      <Label id="minerals" p={[-2.9, 2.85, 0]} anchor={[-2.85, 2.05, 0.5]} />
      <Label id="nitrogen" p={[2.85, 2.75, 0]} anchor={[2.55, -1.65, 0.55]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m02_water_minerals',
  titleVi: 'Trao đổi nước và khoáng ở thực vật',
  titleEn: 'Water and Mineral Exchange in Plants',
  source: 'SGK Sinh học 11 KNTT – Bài 2',
  parts,
  stages: [
    { titleVi: 'Hấp thụ nước và khoáng ở rễ', titleEn: 'Absorption at the roots', descVi: 'Lông hút hấp thụ nước bằng thẩm thấu; khoáng hấp thụ thụ động và chủ động cần ATP, qua đai Caspary vào mạch gỗ.', descEn: 'Root hairs absorb water by osmosis; minerals are taken up passively and actively using ATP.' },
    { titleVi: 'Vận chuyển trong cây', titleEn: 'Transport in the plant', descVi: 'Mạch gỗ đưa nước, khoáng từ rễ lên lá; mạch rây đưa chất hữu cơ từ nguồn đến đích.', descEn: 'Xylem carries water and minerals up; phloem carries organic compounds from sources to sinks.' },
    { titleVi: 'Thoát hơi nước ở lá', titleEn: 'Transpiration at the leaf', descVi: 'Hơi nước thoát chủ yếu qua khí khổng; tế bào bảo vệ trương nước thì mở, mất nước thì đóng.', descEn: 'Water vapour leaves mainly through stomata; guard cells open and close the pore.' },
    { titleVi: 'Khoáng thiết yếu và dinh dưỡng nitrogen', titleEn: 'Essential minerals and nitrogen', descVi: 'Đa lượng và vi lượng tham gia cấu trúc, điều tiết; cây lấy NH₄⁺, NO₃⁻ từ phân bón, phân giải hữu cơ và cố định đạm.', descEn: 'Macro- and micronutrients build and regulate; nitrogen comes as NH₄⁺ and NO₃⁻, including biological fixation.' },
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
