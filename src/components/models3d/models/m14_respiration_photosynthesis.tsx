import React from 'react';
import { ModelDef, Part, Label, Tag, Damp, kf } from '../engine';
import { ChloroBig, MitoBig } from '../kits/bao-quan-lon';
import { EtcMito, EtcThylakoid } from '../kits/chuoi-electron';
import { CutProtein } from '../kits/mat-cat';
import { MolReal, type MolKind } from '../kits/phan-tu-nho';
import { MolFlow } from '../kits/dong-phan-tu';
import { CurveArrow } from '../kits/sinh-thai';
import { SunGlow } from '../kits/nature';

type V3 = [number, number, number];

const parts: ModelDef['parts'] = [
  { id: 'glycolysis', nameVi: 'Đường phân', nameEn: 'Glycolysis', ipa: '/ɡlaɪˈkɒləsɪs/', color: '#fbbf24', stages: [0], descVi: 'Diễn ra ở tế bào chất, không cần O₂: 1 glucose (6C) → 2 pyruvate (3C) + 2 NADH + 2 ATP.', descEn: 'In the cytoplasm without O₂: one glucose → two pyruvate + 2 NADH + 2 ATP.' },
  { id: 'mito_outer', nameVi: 'Màng ngoài ti thể', nameEn: 'Outer mitochondrial membrane', ipa: '/ˈaʊtə ˌmaɪtəˈkɒndriəl ˈmembreɪn/', color: '#fca5a5', stages: [0, 4], descVi: 'Màng ngoài trơn nhẵn; ti thể có màng kép.', descEn: 'The smooth outer membrane; mitochondria have a double membrane.' },
  { id: 'cristae', nameVi: 'Màng trong – mào (cristae)', nameEn: 'Inner membrane – cristae', ipa: '/ˈkrɪstiː/', color: '#ef4444', stages: [0, 1], descVi: 'Màng trong gấp nếp tạo mào, chứa phức hệ enzyme tổng hợp ATP; nơi diễn ra chuỗi truyền electron – giai đoạn tạo nhiều ATP nhất.', descEn: 'The folded inner membrane holds ATP-making enzymes; the electron transport chain makes the most ATP here.' },
  { id: 'matrix', nameVi: 'Chất nền ti thể', nameEn: 'Mitochondrial matrix', ipa: '/ˈmeɪtrɪks/', color: '#fdba74', stages: [0], descVi: 'Chứa nhiều enzyme hô hấp, DNA và ribosome. Pyruvate → acetyl-CoA đi vào chu trình Krebs, giải phóng CO₂, NADH, FADH₂, ATP.', descEn: 'Contains respiratory enzymes, DNA and ribosomes; pyruvate becomes acetyl-CoA and enters the Krebs cycle.' },
  { id: 'krebs', nameVi: 'Chu trình Krebs', nameEn: 'Krebs cycle', ipa: '/ˈkrebz ˌsaɪkl/', color: '#f97316', stages: [0], descVi: 'Mỗi pyruvate đi vào chu trình giải phóng 2 CO₂, 3 NADH, 1 FADH₂ và 1 ATP.', descEn: 'Each pyruvate releases 2 CO₂, 3 NADH, 1 FADH₂ and 1 ATP in the cycle.' },
  { id: 'etc', nameVi: 'Chuỗi truyền electron', nameEn: 'Electron transport chain', ipa: '/ɪˈlektrɒn ˈtrænspɔːt tʃeɪn/', color: '#5f7fc4', stages: [1], descVi: 'Các phức hệ protein ở màng trong ti thể. NADH và FADH₂ bị oxy hoá, electron chuyền qua chuỗi tới O₂ tạo nước – giai đoạn tạo nhiều ATP nhất.', descEn: 'Protein complexes in the inner membrane. NADH and FADH₂ are oxidised and electrons pass along the chain to O₂, forming water; this stage makes the most ATP.' },
  { id: 'atp_synthase', nameVi: 'Phức hệ enzyme tổng hợp ATP', nameEn: 'ATP synthase', ipa: '/ˌeɪ tiː ˈpiː ˈsɪnθeɪz/', color: '#e2a73a', stages: [1, 2], descVi: 'Phức hệ enzyme trên màng, tổng hợp ATP từ ADP và Pi. Có ở màng trong ti thể và màng thylakoid.', descEn: 'A membrane enzyme complex that makes ATP from ADP and Pi, found in the inner mitochondrial and thylakoid membranes.' },
  { id: 'thylakoid', nameVi: 'Màng thylakoid (pha sáng)', nameEn: 'Thylakoid membrane (light reactions)', ipa: '/ˈθaɪləkɔɪd ˈmembreɪn/', color: '#3f9a5e', stages: [2], descVi: 'Photon kích thích diệp lục, electron qua chuỗi truyền electron tạo ATP và NADPH; quang phân li nước giải phóng electron, H⁺ và O₂.', descEn: 'Photons excite chlorophyll; electrons pass along a transport chain to make ATP and NADPH; splitting water releases electrons, H⁺ and O₂.' },
  { id: 'chloro_env', nameVi: 'Màng kép lục lạp', nameEn: 'Chloroplast envelope', ipa: '/ˈklɒrəplɑːst ˈenvələʊp/', color: '#86efac', stages: [3, 4], descVi: 'Lục lạp có hai lớp màng; màng trong không gấp khúc.', descEn: 'The chloroplast has two membranes; the inner one is not folded.' },
  { id: 'granum', nameVi: 'Granum (chồng thylakoid)', nameEn: 'Granum (thylakoid stack)', ipa: '/ˈɡreɪnəm/', color: '#15803d', stages: [3, 4], descVi: 'Các túi dẹp thylakoid chứa diệp lục xếp chồng thành granum. Pha sáng diễn ra ở màng thylakoid: tạo ATP, NADPH và giải phóng O₂ từ quang phân li nước.', descEn: 'Stacks of thylakoids with chlorophyll; the light reactions make ATP and NADPH and release O₂ here.' },
  { id: 'stroma', nameVi: 'Chất nền (stroma)', nameEn: 'Stroma', ipa: '/ˈstrəʊmə/', color: '#bbf7d0', stages: [3], descVi: 'Chứa enzyme cố định CO₂, DNA vòng và ribosome; nơi diễn ra pha tối (chu trình Calvin).', descEn: 'Contains CO₂-fixing enzymes, DNA and ribosomes; the Calvin cycle happens here.' },
  { id: 'calvin', nameVi: 'Chu trình Calvin (pha tối)', nameEn: 'Calvin cycle', ipa: '/ˈkælvɪn ˌsaɪkl/', color: '#22c55e', stages: [3], descVi: '3 CO₂ được năng lượng ATP, NADPH chuyển thành 1 G3P; 2 G3P tạo 1 glucose.', descEn: 'ATP and NADPH turn 3 CO₂ into one G3P; two G3P make one glucose.' },
  { id: 'light', nameVi: 'Ánh sáng', nameEn: 'Light', ipa: '/laɪt/', color: '#fde047', stages: [2, 4], descVi: 'Photon ánh sáng đập vào diệp lục làm electron cao năng bật ra, chuyển qua chuỗi truyền electron.', descEn: 'Photons excite chlorophyll electrons, which pass along an electron transport chain.' },
  { id: 'glucose_flow', nameVi: 'Glucose + O₂', nameEn: 'Glucose + O₂', ipa: '/ˈɡluːkəʊs/', color: '#facc15', stages: [4], descVi: 'Sản phẩm quang hợp (glucose, O₂) là nguyên liệu cho hô hấp tế bào ở ti thể.', descEn: 'Products of photosynthesis (glucose, O₂) are raw materials for respiration.' },
  { id: 'co2_flow', nameVi: 'CO₂ + H₂O', nameEn: 'CO₂ + H₂O', ipa: '/ˌsiː əʊ ˈtuː/', color: '#94a3b8', stages: [4], descVi: 'Sản phẩm hô hấp (CO₂, H₂O) lại là nguyên liệu cho quang hợp → hai quá trình liên hệ mật thiết.', descEn: 'Products of respiration (CO₂, H₂O) are raw materials for photosynthesis.' },
];

/**
 * Bài 14. Ti thể, lục lạp cắt dọc; các phức hệ trên màng trong ti thể và màng thylakoid là cấu trúc protein thật,
 * đặt cùng một tỉ lệ. Rubisco trong chu trình Calvin cũng dựng từ toạ độ thật.
 */
const wrap = (map: Record<string, string>) => (id: string, n: React.ReactNode) => (map[id] ? <Part id={map[id]}>{n}</Part> : n);
const W0 = wrap({ mito_outer: 'mito_outer', matrix: 'matrix', cristae: 'cristae' }), W1 = wrap({ mang: 'cristae', chuoi: 'etc', atp: 'atp_synthase' }), W2 = wrap({ mang: 'thylakoid', chuoi: 'thylakoid', atp: 'atp_synthase' }), W3 = wrap({ chloro_env: 'chloro_env', stroma: 'stroma', granum: 'granum' }), W4 = wrap({ mito_outer: 'mito_outer', matrix: 'mito_outer', cristae: 'mito_outer', chloro_env: 'chloro_env', stroma: 'chloro_env', granum: 'granum' });
/** Vòng chu trình: các mũi tên cong nối tiếp và phân tử nằm giữa các mũi tên */
const Cycle: React.FC<{ p: V3; r: number; c: string; mols: [MolKind, number][]; w?: number; a0?: number }> = ({ p, r, c, mols, w = 0.03, a0 = Math.PI / 2 }) => <group position={p}>{mols.map(([k, s], i) => { const n = mols.length, a = a0 - (i / n) * 6.28319, d = 6.28319 / n, g = 0.27, at = (u: number): V3 => [Math.cos(a - u) * r, Math.sin(a - u) * r, 0]; return <group key={i}><MolReal kind={k} p={at(0)} s={s} rot={[0.3, 0.3 * i, a]} /><CurveArrow pts={[0, 0.25, 0.5, 0.75, 1].map(u => at(d * (g + (1 - 2 * g) * u)))} c={c} r={w} /></group>; })}</group>;

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3, 4].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* ============ Đường phân → chu trình Krebs ============ */}
      <Damp exact s={w(0)}>
        <Part id="glycolysis">
          <MolReal kind="glucose" p={[-3.95, 1.55, 0.2]} s={1.55} rot={[0.3, 0.3, 0]} />
          <CurveArrow pts={[[-3.95, 0.98, 0.2], [-3.95, 0.72, 0.2], [-3.95, 0.4, 0.2]]} c="#d98a1f" r={0.035} />
          <MolReal kind="pyruvate" p={[-4.45, -0.1, 0.2]} s={1.15} rot={[0.2, 0.3, 0.3]} /><MolReal kind="pyruvate" p={[-3.4, -0.1, 0.2]} s={1.15} rot={[0.2, -0.3, -0.3]} />
          <CurveArrow pts={[[-2.95, -0.12, 0.4], [-2.5, -0.1, 0.5], [-2.0, 0.0, 0.5]]} c="#d98a1f" r={0.035} />
        </Part>
        <MitoBig p={[1.05, -0.05, 0]} s={1.28} on={W0} />
        <Part id="krebs"><Cycle p={[0.6, 0.22, 0.12]} r={0.72} c="#e2572f" mols={[['citrate', 0.78], ['akg', 0.78], ['succinate', 0.78], ['malate', 0.78], ['oaa', 0.78]]} />
          <MolFlow kind="co2" path={[[1.05, 0.75, 0.35], [1.35, 1.15, 0.6], [1.5, 1.7, 0.6], [1.6, 2.25, 0.4]]} n={4} s={0.62} speed={0.12} /></Part>
        <Tag show={stage === 0} p={[-3.95, 2.35, 0.5]} tone="slate">Tế bào chất, không cần O₂</Tag>
        <Tag show={stage === 0} p={[-3.95, -0.8, 0.5]} tone="amber">2 pyruvate + 2 ATP + 2 NADH</Tag>
        <Tag show={stage === 0} p={[2.35, 2.25, 0.5]} tone="slate">CO₂</Tag>
        <Label id="glycolysis" p={[-3.95, -1.6, 0.5]} anchor={[-3.95, -0.15, 0.4]} />
        <Label id="krebs" p={[0.6, 2.35, 0.5]} anchor={[0.6, 0.95, 0.2]} />
        <Label id="matrix" p={[-0.2, -2.55, 0.5]} anchor={[0.0, -0.95, -0.3]} />
        <Label id="cristae" p={[2.4, -2.55, 0.5]} anchor={[2.41, -0.9, 0.05]} />
        <Label id="mito_outer" p={[4.3, 1.85, 0.5]} anchor={[3.35, 1.1, 0.05]} />
      </Damp>

      {/* ============ Chuỗi truyền electron ============ */}
      <Damp exact s={w(1)}>
        <EtcMito p={[0, 0.75, 0]} s={0.0114} on={W1} />
        <MolReal kind="o2" p={[2.35, -0.25, 0.7]} s={0.85} /><MolReal kind="h2o" p={[1.75, -0.95, 0.7]} s={0.85} rot={[0, 0, 0.4]} /><MolReal kind="h2o" p={[2.3, -1.15, 0.7]} s={0.85} rot={[0.3, 0, 2]} />
        <Tag show={stage === 1} p={[-3.35, 2.6, 0.5]} tone="rose">Khoang gian màng: nhiều H⁺ (đỏ)</Tag>
        <Tag show={stage === 1} p={[-3.7, -1.55, 0.5]} tone="slate">Chất nền ti thể</Tag>
        <Tag show={stage === 1} p={[-1.55, -1.1, 0.9]} tone="amber">NADH, FADH₂ nhường electron (vàng)</Tag>
        <Tag show={stage === 1} p={[1.0, -1.7, 0.7]} tone="sky">O₂ nhận electron tạo H₂O</Tag>
        <Tag show={stage === 1} p={[3.35, -2.05, 0.9]} tone="emerald">ADP + Pi → ATP</Tag>
        <Label id="etc" p={[0.3, 2.6, 0.5]} anchor={[0.3, 1.05, 0.5]} />
        <Label id="atp_synthase" p={[3.7, 2.6, 0.5]} anchor={[3.62, 0.95, 0.35]} />
        <Label id="cristae" p={[-4.3, -0.45, 0.5]} anchor={[-4.35, 0.6, 0.3]} />
      </Damp>

      {/* ============ Pha sáng ============ */}
      <Damp exact s={w(2)}>
        <EtcThylakoid p={[0, -0.6, 0]} s={0.0118} on={W2} />
        <Part id="light"><SunGlow p={[-4.1, 2.35, 0]} target={[-3.3, 0.05, 0.3]} fit={false} /></Part>
        <MolReal kind="h2o" p={[-4.0, -1.95, 0.6]} s={0.85} rot={[0, 0, 0.4]} /><MolReal kind="h2o" p={[-3.55, -2.2, 0.6]} s={0.85} rot={[0.3, 0, 2]} /><MolReal kind="o2" p={[-2.45, -2.05, 0.6]} s={0.9} />
        <CurveArrow pts={[[-3.3, -2.0, 0.6], [-3.05, -1.95, 0.6], [-2.8, -2.0, 0.6]]} c="#2f7fc4" r={0.028} />
        <MolReal kind="nadph" p={[1.65, 1.45, 0.5]} s={0.95} rot={[0.2, 0.3, 0.2]} /><CurveArrow pts={[[1.1, 0.5, 0.5], [1.25, 0.8, 0.5], [1.45, 1.05, 0.5]]} c="#5f6fc4" r={0.028} />
        <Tag show={stage === 2} p={[-1.75, 1.85, 0.5]} tone="slate">Chất nền lục lạp</Tag>
        <Tag show={stage === 2} p={[0.9, -2.35, 0.5]} tone="rose">Xoang thylakoid: nhiều H⁺ (đỏ)</Tag>
        <Tag show={stage === 2} p={[-3.1, -2.7, 0.5]} tone="sky">Quang phân li nước, giải phóng O₂</Tag>
        <Tag show={stage === 2} p={[1.65, 2.2, 0.5]} tone="slate">NADPH</Tag>
        <Tag show={stage === 2} p={[4.35, 1.05, 0.9]} tone="emerald">ATP</Tag>
        <Label id="light" p={[-2.6, 2.75, 0.5]} anchor={[-3.8, 2.2, 0.1]} />
        <Label id="thylakoid" p={[-1.35, 0.95, 0.5]} anchor={[-1.3, -0.35, 0.5]} />
        <Label id="atp_synthase" p={[3.3, 2.75, 0.5]} anchor={[3.45, 0.85, 0.5]} />
      </Damp>

      {/* ============ Pha tối: chu trình Calvin ============ */}
      <Damp exact s={w(3)}>
        <ChloroBig p={[0, 0, 0]} s={1.36} clear={[0, 0, 0.82]} on={W3} />
        <Part id="calvin"><Cycle p={[0, 0, 0.2]} r={0.92} c="#2f9a5e" w={0.034} a0={2.2} mols={[['rubp', 0.85], ['apg', 0.95], ['g3p', 0.95], ['g3p', 0.95]]} /><CutProtein id="rubisco" s={0.0062} p={[0, 0, 0.15]} c={{ lon: '#4f9ab0', nho: '#e2b25a' }} /></Part>
        <MolFlow kind="co2" path={[[-4.6, 1.95, 0.6], [-3.2, 1.6, 0.8], [-1.8, 1.0, 0.7], [-0.75, 0.72, 0.45]]} n={6} s={0.62} speed={0.1} />
        <MolFlow kind="g3p" path={[[0.85, -0.55, 0.45], [1.9, -0.9, 0.7], [3.0, -1.35, 0.8], [3.9, -1.75, 0.6]]} n={5} s={0.62} speed={0.09} /><MolReal kind="glucose" p={[4.35, -2.1, 0.5]} s={1.3} rot={[0.3, 0.3, 0]} />
        <Tag show={stage === 3} p={[-4.2, 2.4, 0.5]} tone="slate">3 CO₂</Tag>
        <Tag show={stage === 3} p={[0, -0.4, 0.95]} tone="slate">Rubisco</Tag>
        <Tag show={stage === 3} p={[0, 1.38, 0.6]} tone="amber">Dùng ATP, NADPH của pha sáng</Tag>
        <Tag show={stage === 3} p={[2.9, -2.45, 0.6]} tone="amber">2 G3P → 1 glucose</Tag>
        <Label id="calvin" p={[0, 2.6, 0.5]} anchor={[-0.35, 0.85, 0.3]} />
        <Label id="granum" p={[2.5, 2.6, 0.5]} anchor={[2.2, 0.6, 0.05]} />
        <Label id="stroma" p={[-1.9, -2.6, 0.5]} anchor={[-1.3, -0.6, -0.2]} />
        <Label id="chloro_env" p={[-4.3, -1.75, 0.5]} anchor={[-3.0, -1.1, 0.05]} />
      </Damp>

      {/* ============ Lục lạp – ti thể ============ */}
      <Damp exact s={w(4)}>
        <ChloroBig p={[-2.45, 0, 0]} s={0.76} on={W4} />
        <MitoBig p={[2.55, 0, 0]} s={0.74} on={W4} />
        <Part id="light"><SunGlow p={[-4.35, 2.45, 0]} target={[-3.0, 0.75, 0.2]} fit={false} /></Part>
        <Part id="glucose_flow"><CurveArrow pts={[[-1.55, 1.15, 0.3], [-0.6, 1.75, 0.4], [0.7, 1.75, 0.4], [1.75, 1.15, 0.3]]} c="#d99a1f" r={0.04} /><MolFlow kind="glucose" path={[[-1.7, 1.35, 0.4], [-0.6, 2.0, 0.5], [0.7, 2.0, 0.5], [1.95, 1.3, 0.4]]} n={4} s={0.8} speed={0.08} /><MolFlow kind="o2" path={[[-1.4, 0.95, 0.5], [-0.5, 1.48, 0.6], [0.6, 1.48, 0.6], [1.6, 0.95, 0.5]]} n={5} s={0.62} speed={0.09} seed={4} /></Part>
        <Part id="co2_flow"><CurveArrow pts={[[1.75, -1.15, 0.3], [0.7, -1.75, 0.4], [-0.6, -1.75, 0.4], [-1.55, -1.15, 0.3]]} c="#5f7f95" r={0.04} /><MolFlow kind="co2" path={[[1.95, -1.3, 0.4], [0.7, -2.0, 0.5], [-0.6, -2.0, 0.5], [-1.7, -1.35, 0.4]]} n={5} s={0.68} speed={0.08} /><MolFlow kind="h2o" path={[[1.6, -0.95, 0.5], [0.6, -1.48, 0.6], [-0.5, -1.48, 0.6], [-1.4, -0.95, 0.5]]} n={5} s={0.62} speed={0.09} seed={4} /></Part>
        <MolFlow kind="atp" path={[[3.6, -0.7, 0.4], [4.1, -1.2, 0.5], [4.4, -1.75, 0.5]]} n={3} s={0.62} speed={0.1} />
        <Tag show={stage === 4} p={[4.3, -2.2, 0.5]} tone="emerald">ATP cho tế bào</Tag>
        <Tag show={stage === 4} p={[-2.45, -1.55, 0.5]} tone="slate">Tổng hợp</Tag>
        <Tag show={stage === 4} p={[2.6, 1.45, 0.5]} tone="slate">Phân giải</Tag>
        <Label id="glucose_flow" p={[0.05, 2.75, 0.5]} anchor={[0.05, 1.8, 0.45]} />
        <Label id="co2_flow" p={[0.05, -2.75, 0.5]} anchor={[0.05, -1.8, 0.45]} />
        <Label id="light" p={[-2.7, 2.6, 0.5]} anchor={[-4.0, 2.25, 0.1]} />
        <Label id="granum" p={[-4.3, -1.6, 0.5]} anchor={[-3.2, -0.35, 0.05]} />
        <Label id="chloro_env" p={[-3.0, -2.6, 0.5]} anchor={[-2.9, -0.93, 0.05]} />
        <Label id="mito_outer" p={[3.9, 2.35, 0.5]} anchor={[3.6, 0.72, 0.05]} />
      </Damp>
    </group>
  );
};

const def: ModelDef = {
  id: 'm14_respiration_photosynthesis',
  titleVi: 'Hô hấp tế bào và quang hợp',
  titleEn: 'Cellular respiration and photosynthesis',
  source: 'SGK Sinh học 10 KNTT – Bài 8 & Bài 14, tr. 85–93',
  parts,
  stages: [
    { titleVi: 'Đường phân và chu trình Krebs', titleEn: 'Glycolysis and the Krebs cycle', descVi: 'Đường phân ở tế bào chất tách glucose thành 2 pyruvate. Pyruvate vào chất nền ti thể, thành acetyl-CoA rồi đi vào chu trình Krebs, giải phóng CO₂.', descEn: 'Glycolysis in the cytoplasm splits glucose into two pyruvate; in the matrix pyruvate becomes acetyl-CoA and enters the Krebs cycle, releasing CO₂.' },
    { titleVi: 'Chuỗi truyền electron ở màng trong ti thể', titleEn: 'Electron transport chain in the inner membrane', descVi: 'NADH, FADH₂ bị oxy hoá, tạo nhiều ATP và nước. Cộng cả ba giai đoạn, 1 glucose tạo khoảng 30–32 ATP.', descEn: 'NADH and FADH₂ are oxidised, making most of the ATP and water; altogether one glucose gives about 30–32 ATP.' },
    { titleVi: 'Quang hợp: pha sáng ở màng thylakoid', titleEn: 'Photosynthesis: light reactions on the thylakoid', descVi: 'Photon kích thích diệp lục, electron qua chuỗi truyền electron tạo ATP và NADPH; quang phân li nước giải phóng O₂.', descEn: 'Photons excite chlorophyll and electron transport makes ATP and NADPH; splitting water releases O₂.' },
    { titleVi: 'Quang hợp: pha tối (chu trình Calvin)', titleEn: 'Photosynthesis: the Calvin cycle', descVi: 'Ở chất nền lục lạp, 3 CO₂ được ATP, NADPH chuyển thành 1 G3P; 2 G3P tạo 1 glucose.', descEn: 'In the stroma, ATP and NADPH turn three CO₂ into one G3P; two G3P make one glucose.' },
    { titleVi: 'Mối quan hệ lục lạp – ti thể', titleEn: 'Chloroplast–mitochondrion link', descVi: 'Tổng hợp cung cấp nguyên liệu cho phân giải; phân giải tạo năng lượng và nguyên liệu cho tổng hợp.', descEn: 'Synthesis supplies materials for breakdown, and breakdown supplies energy and materials for synthesis.' },
  ],
  Scene,
  camera: [0, 0.1, 9.8],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  real: true,
  sceneCuts: [0, 1, 2, 3], // năm cảnh ở các mức phóng khác nhau: chuyển cảnh dứt khoát
  transitionSec: 4,
};
export default def;
