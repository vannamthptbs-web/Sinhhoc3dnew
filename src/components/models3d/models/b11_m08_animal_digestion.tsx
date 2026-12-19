import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Ring, Damp, Rod, kf } from '../engine';
import { OrgBall, Mol, V3 } from './b11_shared';

const parts: ModelDef['parts'] = [
  { id: 'intracellular', nameVi: 'Tiêu hoá nội bào (đơn bào)', nameEn: 'Intracellular digestion', ipa: '/ˌɪntrəˈseljələ/', color: '#22c55e', stages: [0], descVi: 'Động vật đơn bào thực bào thức ăn vào không bào tiêu hoá, lysosome tiết enzyme phân giải trong tế bào.', descEn: 'Unicellular animals digest food inside food vacuoles.' },
  { id: 'digestive_sac', nameVi: 'Túi tiêu hoá (ruột khoang)', nameEn: 'Digestive sac', ipa: '/daɪˈdʒestɪv sæk/', color: '#f472b6', stages: [0], descVi: 'Ruột khoang, giun dẹp có túi tiêu hoá một lỗ: thức ăn vào, chất thải ra cùng lỗ miệng.', descEn: 'Cnidarians have a one-opening digestive sac.' },
  { id: 'digestive_tract', nameVi: 'Ống tiêu hoá một chiều', nameEn: 'One-way digestive tract', ipa: '/daɪˈdʒestɪv trækt/', color: '#f59e0b', stages: [0, 1], descVi: 'Miệng và hậu môn riêng, thức ăn đi một chiều qua các bộ phận chuyên hoá nên tiêu hoá hiệu quả.', descEn: 'Food moves one way through specialised regions.' },
  { id: 'mouth_saliva', nameVi: 'Miệng và tuyến nước bọt', nameEn: 'Mouth and salivary glands', ipa: '/səˈlaɪvə/', color: '#38bdf8', stages: [1], descVi: 'Răng nghiền thức ăn, amylase nước bọt phân giải tinh bột chín thành maltose.', descEn: 'Teeth chew food; salivary amylase digests starch.' },
  { id: 'stomach', nameVi: 'Dạ dày (HCl + pepsin)', nameEn: 'Stomach', ipa: '/ˈstʌmək/', color: '#f43f5e', stages: [1], descVi: 'Dạ dày nhào trộn thức ăn với HCl và pepsin phân giải protein thành peptide ngắn.', descEn: 'HCl and pepsin begin protein digestion.' },
  { id: 'small_intestine', nameVi: 'Ruột non', nameEn: 'Small intestine', ipa: '/smɔːl ɪnˈtestɪn/', color: '#fb923c', stages: [2], descVi: 'Ruột non tiêu hoá triệt để nhờ dịch tuỵ, dịch mật, dịch ruột và hấp thụ chất dinh dưỡng.', descEn: 'Digestion is completed and nutrients absorbed here.' },
  { id: 'enzymes_bile', nameVi: 'Enzyme tuỵ, ruột và dịch mật', nameEn: 'Pancreatic enzymes and bile', ipa: '/baɪl/', color: '#a78bfa', stages: [2], descVi: 'Trypsin, lipase, amylase phân giải protein, lipid, tinh bột; mật nhũ tương hoá lipid.', descEn: 'Enzymes digest food; bile emulsifies fat.' },
  { id: 'villus', nameVi: 'Lông nhung và vi nhung mao', nameEn: 'Villi and microvilli', ipa: '/ˈvɪləs/', color: '#16a34a', stages: [2], descVi: 'Lông nhung, vi nhung mao tăng diện tích hấp thụ; chất dinh dưỡng vào mao mạch máu và mạch bạch huyết.', descEn: 'Villi greatly increase absorption area.' },
  { id: 'four_chamber', nameVi: 'Dạ dày bốn ngăn (trâu, bò)', nameEn: 'Four-chambered stomach', ipa: '/ˈtʃeɪmbəd/', color: '#84cc16', stages: [3], descVi: 'Vi sinh vật trong dạ cỏ phân giải cellulose; thức ăn qua dạ tổ ong, dạ lá sách, dạ múi khế.', descEn: 'Rumen microbes digest cellulose in cattle.' },
  { id: 'caecum', nameVi: 'Manh tràng lớn (thỏ, ngựa)', nameEn: 'Large caecum', ipa: '/ˈsiːkəm/', color: '#d97706', stages: [3], descVi: 'Thỏ, ngựa có manh tràng lớn chứa vi sinh vật tiêu hoá cellulose.', descEn: 'Rabbits and horses ferment cellulose in a large caecum.' },
  { id: 'carnivore_gut', nameVi: 'Ruột ngắn động vật ăn thịt', nameEn: 'Short carnivore gut', ipa: '/ˈkɑːnɪvɔː/', color: '#dc2626', stages: [3], descVi: 'Động vật ăn thịt răng sắc, dạ dày đơn, ruột ngắn vì thịt giàu dinh dưỡng, dễ tiêu.', descEn: 'Carnivores have sharp teeth and a short gut.' },
];

/** Ống tiêu hoá uốn lượn bo tròn */
const GutTube: React.FC<{ p?: V3; s?: number; c?: string }> = ({ p = [0, 0, 0], s = 1, c = '#fb923c' }) => (
  <group position={p} scale={s}>
    <Tube pts={[[-1.5, 1.1, 0], [-0.7, 1.25, 0.1], [0.1, 0.9, 0], [0.55, 0.35, 0.1], [0.1, -0.15, 0], [-0.7, -0.35, 0.1], [-1.2, -0.85, 0], [-0.4, -1.25, 0.1], [0.6, -1.2, 0], [1.45, -1.35, 0]]} r={0.3} c={c} seg={90} />
    <Tube pts={[[-1.5, 1.1, 0.18], [-0.7, 1.25, 0.28], [0.1, 0.9, 0.18], [0.55, 0.35, 0.28], [0.1, -0.15, 0.18], [-0.7, -0.35, 0.28], [-1.2, -0.85, 0.18], [-0.4, -1.25, 0.28], [0.6, -1.2, 0.18]]} r={0.13} c="#fed7aa" seg={90} />
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="intracellular">
          <OrgBall p={[-2.85, 0.15, 0]} r={1.05} c="#86efac" o={0.75} s={[1.15, 0.95, 0.8]} amp={0.06} />
          <OrgBall p={[-3.15, 0.45, 0.45]} r={0.42} c="#16a34a" amp={0.04} />
          <OrgBall p={[-2.35, -0.3, 0.55]} r={0.5} c="#fef08a" o={0.9} amp={0.03} />
          <Ball p={[-2.35, -0.3, 0.95]} r={0.22} c="#f59e0b" />
          <Ball p={[-2.7, -0.65, 0.8]} r={0.13} c="#a78bfa" /><Ball p={[-2.05, 0.05, 0.85]} r={0.13} c="#a78bfa" />
          <Tag show={stage === 0} p={[-2.85, -1.65, 0]} tone="emerald">Không bào tiêu hoá + lysosome</Tag>
        </Part>
        <Part id="digestive_sac">
          <OrgBall p={[0, 0.25, 0]} r={1.1} c="#f9a8d4" o={0.8} s={[0.95, 1.25, 0.75]} amp={0.05} />
          <OrgBall p={[0, 0.1, 0.35]} r={0.68} c="#fdf2f8" o={0.9} s={[0.85, 1.2, 0.6]} amp={0.03} />
          <Ring p={[0, 1.55, 0.3]} R={0.34} r={0.09} c="#db2777" rot={[Math.PI / 2.4, 0, 0]} />
          {[-0.7, -0.35, 0, 0.35, 0.7].map((x, i) => (
            <Tube key={i} pts={[[x, 1.35, 0.25], [x * 1.5, 1.95, 0.3], [x * 1.9, 2.35, 0.25]]} r={0.055} c="#ec4899" seg={24} />
          ))}
          <Ball p={[0, 0.35, 0.85]} r={0.24} c="#f59e0b" />
          <Arrow a={[0.65, 2.15, 0.5]} b={[0.15, 1.7, 0.55]} c="#16a34a" r={0.04} />
          <Arrow a={[-0.15, 1.7, 0.55]} b={[-0.7, 2.2, 0.5]} c="#dc2626" r={0.04} />
          <Tag show={stage === 0} p={[0, -1.65, 0]} tone="rose">Một lỗ: vào và ra cùng miệng</Tag>
        </Part>
        <Part id="digestive_tract">
          <GutTube p={[2.75, 0.15, 0]} s={0.92} />
          <Ball p={[1.35, 1.2, 0.35]} r={0.26} c="#16a34a" />
          <Flow path={[[1.45, 1.15, 0.45], [2.2, 1.3, 0.45], [2.9, 0.95, 0.45], [3.25, 0.45, 0.45], [2.8, -0.05, 0.45], [2.0, -0.3, 0.45], [1.75, -0.8, 0.45], [2.5, -1.15, 0.45], [3.6, -1.25, 0.45]]} n={6} c="#16a34a" r={0.075} speed={0.4} />
          <Tag show={stage === 0} p={[2.75, -1.95, 0]} tone="amber">Miệng → ruột → hậu môn</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(1)}>
        <Part id="mouth_saliva">
          <OrgBall p={[-2.9, 0.85, 0]} r={0.95} c="#fda4af" s={[1.25, 0.85, 0.8]} amp={0.04} />
          <OrgBall p={[-2.75, 0.55, 0.55]} r={0.55} c="#881337" s={[1.3, 0.55, 0.5]} amp={0.02} />
          {[-3.35, -3.05, -2.75, -2.45, -2.15].map((x, i) => (
            <OrgBall key={i} p={[x, 0.88, 0.78]} r={0.16} c="#ffffff" s={[0.8, 1.25, 0.6]} amp={0.01} />
          ))}
          <OrgBall p={[-3.65, -0.35, 0.3]} r={0.42} c="#38bdf8" s={[1, 0.8, 0.7]} amp={0.03} />
          <OrgBall p={[-2.15, -0.35, 0.3]} r={0.42} c="#38bdf8" s={[1, 0.8, 0.7]} amp={0.03} />
          <Mol kind="glucose" p={[-1.55, 1.45, 0.6]} s={0.9} />
          <Tag show={stage === 1} p={[-2.9, -1.35, 0]} tone="sky">Amylase: tinh bột → maltose</Tag>
        </Part>
        <Part id="digestive_tract">
          <Tube pts={[[-2.15, 0.35, 0.2], [-1.45, -0.15, 0.25], [-0.85, -0.55, 0.2], [-0.35, -0.75, 0.2]]} r={0.24} c="#fda4af" seg={40} />
          <Flow path={[[-2.1, 0.3, 0.5], [-1.45, -0.15, 0.55], [-0.8, -0.55, 0.5]]} n={3} c="#f59e0b" r={0.08} speed={0.45} />
          <Tag show={stage === 1} p={[-1.45, 0.65, 0]} tone="rose">Thực quản nhu động</Tag>
        </Part>
        <Part id="stomach">
          <OrgBall p={[0.85, -0.35, 0]} r={1.25} c="#fb7185" s={[1.15, 1.3, 0.85]} rot={[0, 0, -0.5]} amp={0.05} />
          <OrgBall p={[0.75, -0.55, 0.55]} r={0.85} c="#fff1f2" o={0.92} s={[1.05, 1.2, 0.55]} rot={[0, 0, -0.5]} amp={0.04} />
          <OrgBall p={[0.55, -0.75, 0.85]} r={0.5} c="#fbbf24" s={[1.2, 0.8, 0.5]} amp={0.05} />
          {[[-0.1, 0.35], [0.45, 0.05], [1.0, -0.35], [0.25, -1.15]].map(([x, y], i) => (
            <Ball key={i} p={[0.75 + x, -0.35 + y, 1.05]} r={0.13} c={i % 2 ? '#a78bfa' : '#38bdf8'} />
          ))}
          <Tag show={stage === 1} p={[0.85, -2.35, 0]} tone="rose">HCl diệt khuẩn · pepsin cắt protein</Tag>
        </Part>
        <Part id="small_intestine">
          <GutTube p={[3.05, -0.75, 0]} s={0.72} c="#fdba74" />
          <Arrow a={[1.95, -1.15, 0.5]} b={[2.45, -1.05, 0.5]} c="#ea580c" r={0.045} />
          <Tag show={stage === 1} p={[3.05, 0.85, 0]} tone="amber">Dưỡng trấp xuống ruột non</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(2)}>
        <Part id="small_intestine">
          <Tube pts={[[-3.9, -1.15, 0], [-2.6, -1.5, 0.1], [-1.2, -1.2, 0], [0.2, -1.55, 0.1], [1.6, -1.2, 0], [3.0, -1.5, 0.1], [3.9, -1.15, 0]]} r={0.42} c="#fb923c" seg={80} />
          <Tube pts={[[-3.9, -1.0, 0.3], [-2.6, -1.35, 0.4], [-1.2, -1.05, 0.3], [0.2, -1.4, 0.4], [1.6, -1.05, 0.3], [3.0, -1.35, 0.4]]} r={0.2} c="#ffedd5" seg={80} />
          <Tag show={stage === 2} p={[0, -2.55, 0]} tone="amber">Ruột non: tiêu hoá triệt để + hấp thụ</Tag>
        </Part>
        <Part id="enzymes_bile">
          <OrgBall p={[-2.75, 1.15, 0]} r={0.75} c="#b45309" s={[1.5, 0.85, 0.8]} amp={0.04} />
          <OrgBall p={[-2.35, 0.45, 0.45]} r={0.42} c="#65a30d" s={[0.8, 1.15, 0.7]} amp={0.03} />
          <OrgBall p={[0.35, 1.25, 0]} r={0.62} c="#f9a8d4" s={[1.8, 0.62, 0.75]} rot={[0, 0, -0.25]} amp={0.04} />
          {[-1.9, -1.2, -0.4, 0.5, 1.3].map((x, i) => (
            <Ball key={i} p={[x, 0.15 - (i % 2) * 0.35, 0.65]} r={0.15} c={['#a78bfa', '#38bdf8', '#f472b6', '#84cc16', '#f59e0b'][i]} />
          ))}
          <Flow path={[[-2.35, 0.1, 0.6], [-2.2, -0.45, 0.65], [-2.0, -0.9, 0.6]]} n={3} c="#65a30d" r={0.065} speed={0.45} />
          <Flow path={[[0.35, 0.85, 0.6], [0.15, 0.25, 0.65], [0.05, -0.55, 0.6], [0.1, -1.05, 0.6]]} n={4} c="#a78bfa" r={0.065} speed={0.45} offset={0.3} />
          <Tag show={stage === 2} p={[-2.75, 2.25, 0]} tone="emerald">Gan → mật nhũ tương hoá lipid</Tag>
          <Tag show={stage === 2} p={[0.45, 2.25, 0]} tone="sky">Tuỵ: trypsin · lipase · amylase</Tag>
        </Part>
        <Part id="villus">
          {[2.15, 2.75, 3.35].map((x, i) => (
            <group key={i} position={[x, -0.15, 0.25]}>
              <OrgBall r={0.34} c="#fda4af" s={[0.72, 1.9, 0.72]} amp={0.04} />
              <Tube pts={[[0, -0.55, 0.22], [0.05, 0, 0.28], [0, 0.55, 0.22]]} r={0.07} c="#dc2626" seg={24} />
              <Tube pts={[[-0.14, -0.55, 0.18], [-0.1, 0.1, 0.22], [-0.14, 0.5, 0.18]]} r={0.055} c="#fef08a" seg={24} />
              {[-0.22, 0, 0.22].map((dx, j) => <Rod key={j} a={[dx, 0.62, 0.2]} b={[dx * 1.4, 0.92, 0.25]} r={0.03} c="#fb7185" />)}
            </group>
          ))}
          <Mol kind="glucose" p={[2.75, 1.25, 0.6]} s={0.85} />
          <Flow path={[[2.35, 0.55, 0.65], [2.55, 0.05, 0.7], [2.7, -0.55, 0.65]]} n={3} c="#f59e0b" r={0.06} speed={0.45} />
          <Tag show={stage === 2} p={[2.75, 2.05, 0]} tone="emerald">Glucose, amino acid → máu</Tag>
          <Tag show={stage === 2} p={[2.75, -2.55, 0]} tone="amber">Lipid → mạch bạch huyết</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(3)}>
        <Part id="four_chamber">
          {[[-3.35, 0.55, 0.95, '#84cc16'], [-2.15, 0.75, 0.72, '#a3e635'], [-2.5, -0.65, 0.68, '#65a30d'], [-1.35, -0.45, 0.78, '#fda4af']].map(([x, y, r, c], i) => (
            <OrgBall key={i} p={[x as number, y as number, 0]} r={r as number} c={c as string} s={[1.05, 1.1, 0.8]} amp={0.05} />
          ))}
          {[-3.6, -3.25, -2.9].map((x, i) => <Ball key={i} p={[x, 0.45 + (i % 2) * 0.4, 0.75]} r={0.12} c="#16a34a" />)}
          <Tag show={stage === 3} p={[-3.35, 1.95, 0]} tone="emerald">Dạ cỏ: vi sinh vật</Tag>
          <Tag show={stage === 3} p={[-2.3, -1.95, 0]} tone="emerald">Tổ ong · lá sách · múi khế</Tag>
        </Part>
        <Part id="caecum">
          <GutTube p={[0.55, 0.45, 0]} s={0.68} c="#fbbf24" />
          <OrgBall p={[0.15, -0.85, 0.35]} r={0.62} c="#d97706" s={[0.85, 1.45, 0.75]} rot={[0, 0, 0.4]} amp={0.05} />
          {[-0.15, 0.15, 0.4].map((dx, i) => <Ball key={i} p={[0.15 + dx, -0.85 + (i - 1) * 0.35, 0.85]} r={0.11} c="#65a30d" />)}
          <Tag show={stage === 3} p={[0.45, -2.35, 0]} tone="amber">Manh tràng lên men cellulose</Tag>
        </Part>
        <Part id="carnivore_gut">
          <OrgBall p={[2.85, 1.05, 0]} r={0.72} c="#fda4af" s={[1.3, 0.9, 0.8]} amp={0.04} />
          {[-0.45, -0.15, 0.15, 0.45].map((dx, i) => (
            <Tube key={i} pts={[[2.85 + dx, 0.82, 0.62], [2.85 + dx * 0.8, 0.35, 0.68], [2.85 + dx * 0.55, 0.05, 0.62]]} r={0.07} c="#ffffff" seg={20} />
          ))}
          <Tube pts={[[2.35, -0.25, 0.2], [2.95, -0.55, 0.25], [3.5, -0.95, 0.2], [3.85, -1.45, 0.2]]} r={0.3} c="#fb7185" seg={40} />
          <OrgBall p={[2.75, -0.35, 0.45]} r={0.48} c="#f43f5e" s={[1.1, 1.05, 0.7]} amp={0.04} />
          <Tag show={stage === 3} p={[3.0, -2.35, 0]} tone="rose">Răng nanh sắc · ruột ngắn</Tag>
        </Part>
      </Damp>

      <Label id="intracellular" p={[-2.85, 2.15, 0]} anchor={[-2.85, 1.05, 0.5]} />
      <Label id="digestive_sac" p={[0, 3.05, 0]} anchor={[0, 1.7, 0.5]} />
      <Label id="digestive_tract" p={[2.75, 2.45, 0]} anchor={[2.6, 1.25, 0.5]} />
      <Label id="mouth_saliva" p={[-2.9, 2.35, 0]} anchor={[-2.9, 1.55, 0.6]} />
      <Label id="stomach" p={[0.95, 1.55, 0]} anchor={[0.9, 0.75, 0.7]} />
      <Label id="small_intestine" p={[kf(t, [5.5, 3.05, -2.2, 5.5]), kf(t, [0, 1.75, 0.65, 0]), 0]} anchor={[kf(t, [5.5, 3.05, -2.4, 5.5]), kf(t, [0, 0.15, -1.15, 0]), 0.6]} />
      <Label id="enzymes_bile" p={[-1.15, 3.0, 0]} anchor={[-1.4, 0.35, 0.7]} onlySelected />
      <Label id="villus" p={[2.75, 2.85, 0]} anchor={[2.75, 0.75, 0.6]} />
      <Label id="four_chamber" p={[-2.35, 2.75, 0]} anchor={[-2.5, 1.35, 0.6]} />
      <Label id="caecum" p={[0.55, 2.15, 0]} anchor={[0.35, 0.85, 0.6]} />
      <Label id="carnivore_gut" p={[3.0, 2.45, 0]} anchor={[2.9, 1.65, 0.6]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m08_animal_digestion',
  titleVi: 'Dinh dưỡng và tiêu hoá ở động vật',
  titleEn: 'Nutrition and Digestion in Animals',
  source: 'SGK Sinh học 11 KNTT – Bài 8',
  parts,
  stages: [
    { titleVi: 'Ba hình thức tiêu hoá', titleEn: 'Three forms of digestion', descVi: 'Nội bào ở đơn bào, túi tiêu hoá một lỗ ở ruột khoang, ống tiêu hoá một chiều ở động vật bậc cao.', descEn: 'Intracellular, sac and one-way tract digestion.' },
    { titleVi: 'Miệng và dạ dày', titleEn: 'Mouth and stomach', descVi: 'Răng nghiền, amylase phân giải tinh bột; dạ dày nhào trộn, HCl và pepsin phân giải protein.', descEn: 'Chewing and amylase, then HCl and pepsin in the stomach.' },
    { titleVi: 'Ruột non: enzyme và hấp thụ', titleEn: 'Small intestine and absorption', descVi: 'Dịch tuỵ, mật, dịch ruột tiêu hoá triệt để; lông nhung, vi nhung mao hấp thụ vào máu và bạch huyết.', descEn: 'Enzymes complete digestion; villi absorb nutrients.' },
    { titleVi: 'Thích nghi ăn thực vật – ăn thịt', titleEn: 'Herbivore and carnivore adaptations', descVi: 'Dạ dày bốn ngăn, manh tràng lớn nhờ vi sinh vật phân giải cellulose; ăn thịt răng sắc, ruột ngắn.', descEn: 'Microbes digest cellulose; carnivores have a short gut.' },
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
