import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Caps, Damp, kf } from '../engine';
import { OrgBall } from './b11_shared';

const parts: ModelDef['parts'] = [
  { id: 'petal', nameVi: 'Cánh hoa, đài hoa', nameEn: 'Petals and sepals', ipa: '/ˈpetlz/', color: '#ec4899', stages: [0], descVi: 'Bảo vệ nhị, nhụy và thu hút côn trùng thụ phấn bằng màu sắc, mùi hương, mật hoa.', descEn: 'Protect the flower and attract pollinating insects.' },
  { id: 'stamen', nameVi: 'Nhị – bao phấn', nameEn: 'Stamen and anther', ipa: '/ˈsteɪmən/', color: '#f59e0b', stages: [0, 1], descVi: 'Bộ phận đực của hoa; bao phấn tạo hạt phấn mang giao tử đực.', descEn: 'The male part; the anther produces pollen grains.' },
  { id: 'carpel', nameVi: 'Nhụy – đầu, vòi, bầu', nameEn: 'Carpel: stigma, style, ovary', ipa: '/ˈkɑːpl/', color: '#16a34a', stages: [0, 1, 2], descVi: 'Bộ phận cái: đầu nhụy nhận hạt phấn, vòi nhụy dẫn ống phấn, bầu chứa noãn.', descEn: 'The female part receiving pollen and holding the ovules.' },
  { id: 'ovule', nameVi: 'Noãn – túi phôi', nameEn: 'Ovule and embryo sac', ipa: '/ˈɒvjuːl/', color: '#db2777', stages: [0, 2, 3], descVi: 'Trong bầu, chứa túi phôi với tế bào trứng và nhân cực; sau thụ tinh thành hạt.', descEn: 'Inside the ovary, containing the egg cell and polar nuclei; becomes the seed.' },
  { id: 'pollination', nameVi: 'Thụ phấn', nameEn: 'Pollination', ipa: '/ˌpɒləˈneɪʃn/', color: '#0284c7', stages: [1], descVi: 'Hạt phấn chuyển từ bao phấn tới đầu nhụy nhờ côn trùng, gió, nước hoặc con người.', descEn: 'Pollen is transferred from anther to stigma.' },
  { id: 'pollen_tube', nameVi: 'Ống phấn', nameEn: 'Pollen tube', ipa: '/ˈpɒlən tjuːb/', color: '#65a30d', stages: [2], descVi: 'Hạt phấn nảy mầm thành ống phấn xuyên vòi nhụy, đưa hai giao tử đực vào túi phôi.', descEn: 'The pollen tube grows through the style carrying two male gametes.' },
  { id: 'double_fert', nameVi: 'Thụ tinh kép', nameEn: 'Double fertilisation', ipa: '/ˈdʌbl ˌfɜːtəlaɪˈzeɪʃn/', color: '#7c3aed', stages: [2], descVi: 'Một giao tử đực + trứng tạo hợp tử 2n, giao tử kia + nhân cực tạo nội nhũ 3n.', descEn: 'One male gamete forms the zygote, the other forms the endosperm.' },
  { id: 'seed', nameVi: 'Hạt', nameEn: 'Seed', ipa: '/siːd/', color: '#b45309', stages: [3], descVi: 'Hình thành từ noãn, chứa phôi và chất dự trữ ở nội nhũ hoặc lá mầm, có vỏ hạt bảo vệ.', descEn: 'Formed from the ovule, containing embryo and food store.' },
  { id: 'fruit', nameVi: 'Quả', nameEn: 'Fruit', ipa: '/fruːt/', color: '#ea580c', stages: [3], descVi: 'Hình thành từ bầu nhụy, bảo vệ hạt và giúp phát tán hạt.', descEn: 'Formed from the ovary, protecting and dispersing seeds.' },
  { id: 'vegetative', nameVi: 'Sinh sản sinh dưỡng', nameEn: 'Vegetative reproduction', ipa: '/ˈvedʒətətɪv ˌriːprəˈdʌkʃn/', color: '#0d9488', stages: [3], descVi: 'Cây mới từ thân bò, thân củ, lá hoặc giâm, chiết, ghép; giữ nguyên tính trạng cây mẹ.', descEn: 'New plants from stems, tubers or leaves, identical to the parent.' },
];

const Leaf: React.FC<{ p: [number, number, number]; rot?: number; s?: number; c?: string }> = ({ p, rot = 0, s = 1, c = '#22c55e' }) => (
  <group position={p} scale={s} rotation={[0, 0, rot]}>
    <OrgBall r={0.5} c={c} s={[1.7, 0.6, 0.35]} />
    <Tube pts={[[-0.8, 0, 0.16], [0, 0.04, 0.18], [0.85, 0.08, 0.14]]} r={0.03} c="#15803d" seg={28} />
  </group>
);

const Flower: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    {[0, 1, 2, 3, 4, 5].map(i => {
      const a = (i / 6) * Math.PI * 2;
      return <OrgBall key={i} p={[Math.cos(a) * 0.85, Math.sin(a) * 0.85, -0.15]} r={0.55} c={i % 2 ? '#f9a8d4' : '#f472b6'} s={[1.35, 0.75, 0.4]} rot={[0, 0, a]} />;
    })}
    <Ball r={0.34} c="#fbbf24" />
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Tube pts={[[0, -2.9, -0.2], [0.05, -1.2, 0], [0, 0.1, 0.1]]} r={0.11} c="#15803d" seg={40} />
        <Leaf p={[-1.25, -1.65, 0]} rot={0.5} s={1.15} />
        <Leaf p={[1.3, -2.05, 0]} rot={-0.45} s={1.15} />
        <Part id="petal">
          <Flower p={[0, 1.05, 0]} s={1.55} />
          {[-0.9, 0, 0.9].map((dx, i) => (
            <OrgBall key={i} p={[dx, -0.28, 0.25]} r={0.42} c="#16a34a" s={[0.65, 1.35, 0.4]} rot={[0, 0, dx * 0.55]} />
          ))}
        </Part>
        <Part id="stamen">
          {[-0.85, -0.45, 0.45, 0.85].map((dx, i) => (
            <group key={i}>
              <Tube pts={[[dx * 0.35, 0.85, 0.45], [dx * 0.8, 1.35, 0.55], [dx, 1.8, 0.6]]} r={0.04} c="#fde68a" seg={28} />
              <Caps p={[dx, 1.95, 0.62]} len={0.42} r={0.13} c="#f59e0b" rot={[0, 0, dx * 0.5]} />
            </group>
          ))}
        </Part>
        <Part id="carpel">
          <Tube pts={[[0, 0.35, 0.55], [0.03, 1.25, 0.62], [0, 2.15, 0.65]]} r={0.09} c="#22c55e" seg={36} />
          <Ball p={[0, 2.32, 0.68]} r={0.2} c="#4ade80" />
          <OrgBall p={[0, 0.05, 0.5]} r={0.5} c="#86efac" s={[0.95, 1.25, 0.75]} />
        </Part>
        <Part id="ovule">
          {[[-0.22, 0.22], [0.22, 0.22], [-0.22, -0.25], [0.22, -0.25]].map(([x, y], i) => (
            <OrgBall key={i} p={[x, y, 0.85]} r={0.17} c="#fda4af" s={[0.85, 1.2, 0.7]} />
          ))}
        </Part>
        <Tag show={stage === 0} p={[-3.05, 2.35, 0]} tone="rose">Tràng hoa thu hút côn trùng</Tag>
        <Tag show={stage === 0} p={[3.05, 2.35, 0]} tone="amber">Nhị tạo hạt phấn</Tag>
        <Tag show={stage === 0} p={[3.05, -0.55, 0]} tone="emerald">Bầu chứa noãn</Tag>
        <Tag show={stage === 0} p={[-3.05, -0.55, 0]} tone="slate">Đầu nhụy nhận phấn</Tag>
      </Damp>

      <Damp exact s={w(1)}>
        <Tube pts={[[-2.55, -2.9, -0.2], [-2.5, -0.9, 0], [-2.55, 0.15, 0.1]]} r={0.1} c="#15803d" seg={40} />
        <Tube pts={[[2.55, -2.9, -0.2], [2.5, -0.9, 0], [2.55, 0.15, 0.1]]} r={0.1} c="#15803d" seg={40} />
        <Leaf p={[-3.45, -1.7, 0]} rot={0.55} />
        <Leaf p={[3.45, -1.7, 0]} rot={-0.55} />
        <Flower p={[-2.55, 1.15, 0]} s={1.25} />
        <Flower p={[2.55, 1.15, 0]} s={1.25} />
        <Part id="stamen">
          {[-0.55, 0, 0.55].map((dx, i) => <Ball key={i} p={[-2.55 + dx, 1.75, 0.55]} r={0.17} c="#f59e0b" />)}
        </Part>
        <Part id="carpel">
          <Ball p={[2.55, 1.95, 0.6]} r={0.22} c="#4ade80" />
          <Tube pts={[[2.55, 0.55, 0.5], [2.55, 1.3, 0.58], [2.55, 1.85, 0.6]]} r={0.075} c="#22c55e" seg={32} />
        </Part>
        <Part id="pollination">
          {/* ong mang phấn */}
          <group position={[0.15, 2.15, 0.55]}>
            <OrgBall r={0.38} c="#fbbf24" s={[1.35, 0.9, 0.8]} />
            <OrgBall p={[-0.12, 0.05, 0.3]} r={0.3} c="#78350f" s={[0.45, 0.95, 0.35]} />
            <OrgBall p={[0.28, 0.05, 0.3]} r={0.3} c="#78350f" s={[0.45, 0.95, 0.35]} />
            <OrgBall p={[-0.15, 0.55, 0.1]} r={0.34} c="#e0f2fe" o={0.65} s={[1.5, 0.5, 0.3]} rot={[0, 0, 0.5]} />
            <OrgBall p={[0.35, 0.55, 0.1]} r={0.34} c="#e0f2fe" o={0.65} s={[1.5, 0.5, 0.3]} rot={[0, 0, -0.4]} />
            {[[-0.3, -0.42], [0.05, -0.5], [0.4, -0.42]].map(([x, y], i) => <Ball key={i} p={[x, y, 0.3]} r={0.11} c="#f59e0b" />)}
          </group>
          <Flow path={[[-2.2, 1.85, 0.65], [-1.1, 2.25, 0.65], [0.1, 1.75, 0.65], [1.35, 2.05, 0.65], [2.45, 1.95, 0.65]]} n={6} c="#f59e0b" r={0.075} speed={0.42} />
          <Arrow a={[-1.55, 0.35, 0.5]} b={[1.55, 0.35, 0.5]} c="#0284c7" r={0.05} />
          <Tag show={stage === 1} p={[0, -0.35, 0]} tone="sky">Giao phấn: phấn từ cây này sang cây khác</Tag>
          <Tag show={stage === 1} p={[-2.55, -2.75, 0]} tone="slate">Tự thụ: trong cùng hoa, cùng cây</Tag>
          <Tag show={stage === 1} p={[2.55, -2.75, 0]} tone="emerald">Đầu nhụy tiết chất dính giữ phấn</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(2)}>
        <Part id="carpel">
          <OrgBall p={[0, -1.55, 0]} r={0.95} c="#86efac" o={0.55} s={[1.45, 1.35, 0.8]} />
          <Tube pts={[[0, -0.45, 0.35], [0.05, 0.85, 0.45], [0, 2.05, 0.5]]} r={0.16} c="#22c55e" seg={40} />
          <OrgBall p={[0, 2.35, 0.5]} r={0.42} c="#4ade80" s={[1.5, 0.7, 0.8]} />
        </Part>
        <Part id="pollen_tube">
          <Ball p={[-0.35, 2.55, 0.75]} r={0.22} c="#f59e0b" />
          <Ball p={[0.3, 2.62, 0.75]} r={0.2} c="#fbbf24" />
          <Tube pts={[[-0.3, 2.45, 0.7], [-0.12, 1.35, 0.72], [0.02, 0.15, 0.72], [-0.25, -0.95, 0.7]]} r={0.075} c="#65a30d" seg={56} />
          <Flow path={[[-0.28, 2.3, 0.85], [-0.1, 1.2, 0.85], [0, 0.05, 0.85], [-0.22, -0.85, 0.85]]} n={4} c="#0284c7" r={0.09} speed={0.45} />
          <Tag show={stage === 2} p={[-2.85, 1.55, 0]} tone="emerald">Ống phấn xuyên vòi nhụy</Tag>
          <Tag show={stage === 2} p={[-2.85, 0.35, 0]} tone="sky">Hai giao tử đực (n)</Tag>
        </Part>
        <Part id="ovule">
          <OrgBall p={[0.15, -1.55, 0.45]} r={0.72} c="#fda4af" o={0.8} s={[1.05, 1.3, 0.75]} />
          <Ball p={[-0.28, -1.05, 0.85]} r={0.26} c="#be123c" />
          <Ball p={[0.35, -1.75, 0.85]} r={0.3} c="#7c3aed" />
          <Ball p={[0.55, -1.05, 0.8]} r={0.15} c="#f9a8d4" />
          <Ball p={[-0.45, -2.05, 0.8]} r={0.15} c="#f9a8d4" />
        </Part>
        <Part id="double_fert">
          <Arrow a={[-1.55, -0.75, 0.8]} b={[-0.62, -0.98, 0.8]} c="#0284c7" r={0.045} />
          <Arrow a={[-1.55, -1.95, 0.8]} b={[0.0, -1.78, 0.8]} c="#7c3aed" r={0.045} />
          <Tag show={stage === 2} p={[2.85, -0.65, 0]} tone="rose">Giao tử đực + trứng → hợp tử 2n</Tag>
          <Tag show={stage === 2} p={[2.85, -1.85, 0]} tone="slate">Giao tử đực + nhân cực 2n → nội nhũ 3n</Tag>
          <Tag show={stage === 2} p={[0, -2.95, 0]} tone="amber">Thụ tinh kép: đặc trưng thực vật có hoa</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(3)}>
        <Part id="fruit">
          <OrgBall p={[-2.15, 0.35, 0]} r={1.05} c="#f97316" s={[1, 1.12, 0.85]} />
          <Tube pts={[[-2.15, 1.35, 0.3], [-2.05, 1.95, 0.35], [-1.75, 2.25, 0.35]]} r={0.07} c="#92400e" seg={32} />
          <Leaf p={[-1.15, 2.05, 0.15]} rot={-0.35} s={0.85} />
          <OrgBall p={[-2.55, 0.75, 0.72]} r={0.42} c="#fdba74" o={0.75} s={[0.7, 1.25, 0.35]} rot={[0, 0, 0.35]} />
        </Part>
        <Part id="seed">
          <OrgBall p={[0.35, 0.85, 0.35]} r={0.62} c="#fde68a" s={[0.9, 1.3, 0.75]} rot={[0, 0, 0.25]} />
          <OrgBall p={[0.2, 0.65, 0.8]} r={0.34} c="#f59e0b" s={[0.8, 1.15, 0.5]} rot={[0, 0, 0.25]} />
          <Tube pts={[[0.42, 1.05, 0.85], [0.62, 1.45, 0.85], [0.85, 1.62, 0.8]]} r={0.055} c="#65a30d" seg={28} />
          <OrgBall p={[1.15, -0.55, 0.3]} r={0.55} c="#d6a35c" s={[1.25, 0.85, 0.75]} />
          <Tag show={stage === 3} p={[0.55, 2.55, 0]} tone="amber">Hạt: phôi + nội nhũ, lá mầm dự trữ</Tag>
          <Tag show={stage === 3} p={[-2.15, -1.55, 0]} tone="slate">Bầu → quả · Noãn → hạt</Tag>
        </Part>
        <Part id="ovule">
          <Flow path={[[-1.35, -0.25, 0.65], [-0.55, 0.15, 0.65], [-0.05, 0.55, 0.65]]} n={3} c="#db2777" r={0.07} speed={0.45} />
        </Part>
        <Part id="vegetative">
          <OrgBall p={[2.95, -2.25, -0.1]} r={0.55} c="#92400e" s={[2.2, 0.55, 0.9]} />
          <Tube pts={[[1.95, -1.95, 0.25], [2.75, -1.75, 0.3], [3.55, -1.9, 0.3]]} r={0.06} c="#16a34a" seg={40} />
          {[2.15, 3.45].map((x, i) => (
            <group key={i}>
              <Tube pts={[[x, -1.9, 0.3], [x, -1.15, 0.35], [x + 0.05, -0.55, 0.4]]} r={0.055} c="#15803d" seg={32} />
              <Leaf p={[x - 0.38, -0.35, 0.3]} rot={0.6} s={0.62} />
              <Leaf p={[x + 0.42, -0.2, 0.3]} rot={-0.45} s={0.62} />
            </group>
          ))}
          <Tag show={stage === 3} p={[2.85, 0.75, 0]} tone="emerald">Thân bò: cây con giống mẹ</Tag>
          <Tag show={stage === 3} p={[2.85, -2.95, 0]} tone="slate">Giâm · chiết · ghép · nuôi cấy mô</Tag>
        </Part>
        <Tag show={stage === 3} p={[-2.35, -2.75, 0]} tone="sky">Phát tán hạt: gió, nước, động vật</Tag>
      </Damp>

      <Label id="petal" p={[-3.55, 1.15, 0.5]} anchor={[-1.25, 1.35, 0.4]} />
      <Label id="stamen" p={[3.55, 1.05, 0.6]} anchor={[0.85, 1.95, 0.7]} onlySelected />
      <Label id="carpel" p={[3.55, -1.85, 0.6]} anchor={[0.15, 0.15, 0.75]} />
      <Label id="ovule" p={[-3.55, -1.95, 0.7]} anchor={[-0.2, -0.1, 0.95]} onlySelected />
      <Label id="pollination" p={[0, 3.05, 0.7]} anchor={[0.15, 2.3, 0.8]} />
      <Label id="pollen_tube" p={[3.05, 2.75, 0.8]} anchor={[0.05, 1.15, 0.85]} />
      <Label id="double_fert" p={[-3.05, -2.75, 0.8]} anchor={[-0.25, -1.35, 0.95]} onlySelected />
      <Label id="seed" p={[0.65, -1.95, 0.7]} anchor={[0.4, 0.7, 0.9]} />
      <Label id="fruit" p={[-3.65, 2.75, 0.6]} anchor={[-2.35, 1.05, 0.75]} onlySelected />
      <Label id="vegetative" p={[3.55, 1.85, 0.6]} anchor={[3.0, -0.45, 0.6]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m25_plant_reproduction',
  titleVi: 'Sinh sản ở thực vật – hoa, thụ tinh kép, hạt và quả',
  titleEn: 'Reproduction in Plants – Flower, Double Fertilisation, Seed and Fruit',
  source: 'SGK Sinh học 11 KNTT – Bài 25',
  parts,
  stages: [
    { titleVi: 'Cấu tạo hoa', titleEn: 'Structure of the flower', descVi: 'Đài, tràng bảo vệ và thu hút côn trùng; nhị tạo hạt phấn, nhụy chứa bầu và noãn.', descEn: 'Sepals and petals protect and attract; stamens make pollen, carpels hold ovules.' },
    { titleVi: 'Thụ phấn', titleEn: 'Pollination', descVi: 'Hạt phấn chuyển từ bao phấn tới đầu nhụy nhờ côn trùng, gió hoặc con người; giao phấn tăng đa dạng.', descEn: 'Pollen moves from anther to stigma by insects, wind or humans.' },
    { titleVi: 'Thụ tinh kép', titleEn: 'Double fertilisation', descVi: 'Ống phấn đưa hai giao tử đực vào túi phôi: một tạo hợp tử 2n, một tạo nội nhũ 3n.', descEn: 'Two male gametes form the 2n zygote and the 3n endosperm.' },
    { titleVi: 'Hạt, quả và sinh dưỡng', titleEn: 'Seed, fruit and vegetative reproduction', descVi: 'Noãn thành hạt, bầu thành quả giúp phát tán; cây cũng nhân giống vô tính bằng thân, lá, giâm, chiết, ghép.', descEn: 'Ovules become seeds and ovaries become fruit; plants also propagate vegetatively.' },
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
