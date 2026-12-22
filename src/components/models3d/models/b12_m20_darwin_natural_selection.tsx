import React from 'react';
import { ModelDef, Part, Label, Tag, Arrow, Tube, kf } from '../engine';
import { V3 } from './b11_shared';
import { FinchReal, BranchReal, FINCH_PLUMAGES } from '../kits/animal';
import { LeafReal, SoilBlock } from '../kits/plant';
import { ProteinBlob } from '../kits/micro';
import { FoodItem, RealSeed, RealFlower, SunGlow } from '../kits/nature';

/* Đợt 4: chim sẻ Galápagos thật (kit animal), cây/đất kit thực vật,
 * thức ăn thật FoodItem, đảo núi lửa; bỏ trứng/bi/cây lá trứng. */

/* Thức ăn tỉ lệ thật so với chim/mỏ (chim s≈0,5: mỏ to dài ≈0,25):
 * hạt cứng Ø≈0,08–0,10 (≈1/3 mỏ to), hạt nhỏ li ti Ø≈0,05–0,08 rải nhiều
 * hạt trên mặt đất, sâu dài ≈0,27 (≈ chiều dài mỏ). p[1] = mặt đất/đá. */
const hash01 = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
type ScatterProps = { p: V3; n?: number; seed?: number; rx?: number; rz?: number };
const SmallFood: React.FC<ScatterProps & { kind: 'seed' | 'grain'; scale?: number }> =
  ({ p, n = 12, seed = 1, rx = 0.4, rz = 0.09, kind, scale = 0.085 }) => (<>
    {Array.from({ length: n }, (_, i) => {
      const h = (k: number) => hash01(seed * 97 + i * 13 + k * 7);
      const sc = scale * (0.8 + h(3) * 0.45);
      return <FoodItem key={i} kind={kind} scale={sc}
        p={[p[0] + (h(1) - 0.5) * 2 * rx, p[1] + (kind === 'seed' ? 0.26 : 0.17) * sc, p[2] + (h(2) - 0.5) * 2 * rz]}
        rot={kind === 'seed' ? [(h(4) - 0.5) * 0.5, h(5) * 0.8, 1.15 + h(6) * 0.7] : [1.25 + h(4) * 0.5, 0, h(5) * 3.1]} />;
    })}
  </>);
const HardNuts: React.FC<ScatterProps> = ({ p, n = 6, seed = 1, rx = 0.32, rz = 0.09 }) => (<>
  {Array.from({ length: n }, (_, i) => {
    const h = (k: number) => hash01(seed * 131 + i * 17 + k * 11);
    const sc = 0.13 + h(3) * 0.045;
    return <FoodItem key={i} kind="nut" scale={sc}
      p={[p[0] + (h(1) - 0.5) * 2 * rx, p[1] + 0.30 * sc, p[2] + (h(2) - 0.5) * 2 * rz]}
      rot={[(h(4) - 0.5) * 0.9, h(5) * 3.1, (h(6) - 0.5) * 0.9]} />;
  })}
</>);
const WormFood: React.FC<{ p: V3; scale?: number; rotY?: number }> = ({ p, scale = 0.25, rotY = 0 }) => (
  <FoodItem kind="worm" p={[p[0], p[1] + 0.035, p[2]]} scale={scale} rot={[0, rotY, 0.05]} />
);

/** Cây nhỏ Galápagos: thân/cành vỏ vân + lá thật + hoa + hạt treo */
const Tree: React.FC<{ p: V3; s?: number; seed?: number }> = ({ p, s = 1, seed = 1 }) => (
  <group position={p} scale={s}>
    <BranchReal pts={[[0, 0, -0.1], [0.06, 0.75, -0.08], [0, 1.35, -0.05]]} r={0.11} />
    <BranchReal pts={[[0.02, 0.95, -0.06], [-0.55, 1.45, 0], [-0.95, 1.7, 0.05]]} r={0.07} leaves={5} />
    <BranchReal pts={[[0.02, 1.05, -0.06], [0.55, 1.55, 0], [0.95, 1.78, 0.05]]} r={0.07} leaves={5} />
    <BranchReal pts={[[0, 1.3, -0.05], [0.1, 1.85, 0], [0.05, 2.2, 0.05]]} r={0.06} leaves={4} />
    {[[-0.85, 1.85, 0.15, 2.5], [0.85, 1.92, 0.15, 0.55], [0.05, 2.32, 0.15, 1.35], [-0.35, 2.05, -0.1, 2.0], [0.45, 2.12, -0.1, 0.95]].map(([x, y, z, rz], i) => (
      <LeafReal key={i} p={[x, y, z]} rot={[0.15, (i + seed) * 0.9, rz]} s={0.42} len={1.7} wid={0.85} variant={(i + seed) % 3} droop={0.3} />
    ))}
    <RealFlower p={[-0.55, 1.62, 0.28]} scale={0.22} rot={[0.4, 0, 0.3]} stem={false} />
    <RealSeed p={[0.62, 1.45, 0.25]} scale={0.10} rot={[0.2, 0, 2.8]} />
    <RealSeed p={[-0.2, 1.95, 0.25]} scale={0.09} rot={[0, 0.5, 3.0]} />
    <RealSeed p={[0.3, 1.72, 0.28]} scale={0.08} rot={[0.3, 0.2, 2.6]} />
  </group>
);

/** Đá núi lửa: cụm khối basalt gồ ghề (kit vi mô), mặt trên phẳng để chim đứng */
const VolcanicRock: React.FC<{ p: V3; s?: number; seed?: number }> = ({ p, s = 1, seed = 1 }) => (
  <group position={p} scale={s}>
    <ProteinBlob r={0.62} c="#44403c" c2="#78716c" s={[1.45, 0.62, 1.0]} seed={seed * 13} amp={0.22} cleft={0.18} />
    <ProteinBlob p={[-0.55, -0.12, 0.18]} r={0.40} c="#57534e" c2="#a8a29e" s={[1.2, 0.6, 0.9]} seed={seed * 19} amp={0.24} cleft={0.2} />
    <ProteinBlob p={[0.58, -0.14, -0.08]} r={0.36} c="#3f3a36" c2="#78716c" s={[1.15, 0.58, 0.9]} seed={seed * 29} amp={0.24} cleft={0.2} />
    <ProteinBlob p={[0.1, 0.22, 0.25]} r={0.28} c="#57534e" c2="#d6d3d1" s={[1.25, 0.5, 0.85]} seed={seed * 37} amp={0.2} cleft={0.16} />
  </group>
);

/** Đảo núi lửa nhỏ: nón basalt + đất + cây + thức ăn đặc trưng của đảo */
const Island: React.FC<{ p: V3; food: 'grain' | 'seed' | 'nut'; seed?: number }> = ({ p, food, seed = 1 }) => (
  <group position={p}>
    <VolcanicRock p={[0, -0.32, -0.15]} s={1.25} seed={seed} />
    <SoilBlock p={[0, -0.62, 0.05]} w={2.1} h={0.55} d={0.85} seed={seed * 7 + 3} grains={130} />
    <Tree p={[-0.55, -0.28, -0.25]} s={0.62} seed={seed} />
    {food === 'grain' && (<>
      <SmallFood kind="grain" p={[0.55, -0.35, 0.32]} n={16} seed={seed * 3 + 1} rx={0.38} scale={0.075} />
      <SmallFood kind="seed" p={[0.5, -0.35, 0.38]} n={6} seed={seed * 5 + 2} rx={0.34} scale={0.07} />
      <WormFood p={[0.08, -0.35, 0.4]} rotY={0.4} />
    </>)}
    {food === 'seed' && (<>
      <SmallFood kind="seed" p={[0.55, -0.35, 0.32]} n={16} seed={seed * 3 + 2} rx={0.38} scale={0.11} />
      <SmallFood kind="grain" p={[0.5, -0.35, 0.38]} n={6} seed={seed * 5 + 3} rx={0.34} scale={0.07} />
    </>)}
    {food === 'nut' && (<>
      <HardNuts p={[0.55, -0.35, 0.32]} n={8} seed={seed * 3 + 3} rx={0.36} />
      <SmallFood kind="seed" p={[0.5, -0.35, 0.4]} n={6} seed={seed * 5 + 4} rx={0.34} scale={0.075} />
    </>)}
  </group>
);

/** Bài 20 Sinh 12 – Darwin, chọn lọc tự nhiên, hình thành loài. */
const parts: ModelDef['parts'] = [
  { id: 'bien_di', nameVi: 'Biến dị cá thể', nameEn: 'Individual variation', ipa: '/ˌveəriˈeɪʃn/', color: '#0284c7', stages: [0], descVi: 'Cá thể cùng loài khác nhau về mỏ, màu, kích thước: nguyên liệu chọn lọc.', descEn: 'Individuals differ in traits.' },
  { id: 'dau_tranh', nameVi: 'Đấu tranh sinh tồn', nameEn: 'Struggle for existence', ipa: '/ˈstrʌɡl/', color: '#dc2626', stages: [1], descVi: 'Sinh sản thừa, nguồn sống giới hạn gây cạnh tranh, tránh kẻ thù.', descEn: 'Overproduction causes competition.' },
  { id: 'cltn', nameVi: 'Chọn lọc tự nhiên tích luỹ', nameEn: 'Natural selection', ipa: '/ˈnætʃrəl sɪˈlekʃn/', color: '#16a34a', stages: [2], descVi: 'Biến dị có lợi được giữ, có hại bị đào thải qua nhiều thế hệ.', descEn: 'Advantageous variations accumulate.' },
  { id: 'phan_li', nameVi: 'Phân li – hình thành loài', nameEn: 'Divergence and speciation', ipa: '/daɪˈvɜːdʒəns/', color: '#db2777', stages: [3], descVi: 'Từ tổ tiên chung, chọn lọc hướng khác nhau tạo loài mới, tiến hoá phân nhánh.', descEn: 'Divergence from common ancestors forms species.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => Math.max(0.001, kf(t, [0, 1, 2, 3].map(j => (j === i ? 1 : 0.001))));
  return (
    <group>
      {/* GĐ1: biến dị cá thể trên cành */}
      <group scale={w(0)} position={[0, 0.2, 0]} visible={w(0) > 0.02}>
        <BranchReal pts={[[-3.9, -1.42, -0.25], [-1.5, -1.18, -0.05], [1.2, -1.32, -0.05], [3.9, -1.08, -0.25]]} r={0.105} leaves={10} />
        <Tree p={[-3.95, -2.15, -0.55]} s={0.85} seed={2} />
        <Tree p={[3.95, -2.1, -0.55]} s={0.8} seed={4} />
        <Part id="bien_di">
          <FinchReal p={[-3.15, -0.86, -0.14]} s={0.5} beak="small" plumage={FINCH_PLUMAGES.nau} gripR={0.21} />
          <FinchReal p={[-1.55, -0.65, -0.02]} s={0.54} beak="medium" plumage={FINCH_PLUMAGES.xam} gripR={0.20} />
          <FinchReal p={[0.05, -0.79, -0.10]} s={0.48} beak="large" plumage={FINCH_PLUMAGES.den} gripR={0.22} />
          <FinchReal p={[1.65, -0.74, 0.0]} s={0.55} beak="small" plumage={FINCH_PLUMAGES.cat} gripR={0.19} />
          <FinchReal p={[3.2, -0.64, -0.14]} s={0.5} beak="medium" plumage={FINCH_PLUMAGES.oLiu} gripR={0.21} />
        </Part>
        <Tag show={stage === 0} p={[0, 1.65, 0.4]} tone="sky">Cùng loài: mỏ, màu, cỡ khác nhau</Tag>
        <Tag show={stage === 0} p={[0, -2.75, 0.4]} tone="slate">Biến dị cá thể = nguyên liệu chọn lọc</Tag>
      </group>
      {/* GĐ2: đấu tranh sinh tồn — chim đứng đất/cành/đá, thức ăn ít */}
      <group scale={w(1)} position={[0, 0.2, 0]} visible={w(1) > 0.02}>
        <SoilBlock p={[0, -2.05, -0.1]} w={8.6} h={0.85} d={1.15} seed={61} grains={260} />
        <BranchReal pts={[[-4.0, 0.62, -0.45], [-1.6, 0.82, -0.35], [1.4, 0.72, -0.35], [4.0, 0.92, -0.45]]} r={0.09} leaves={8} />
        <Tree p={[-3.85, -1.62, -0.6]} s={0.95} seed={3} />
        <Tree p={[3.85, -1.62, -0.6]} s={0.9} seed={6} />
        <VolcanicRock p={[2.55, -1.38, 0.15]} s={0.85} seed={8} />
        <Part id="dau_tranh">
          {/* hàng trên đậu cành */}
          <FinchReal p={[-2.7, 1.16, -0.30]} s={0.44} beak="small" plumage={FINCH_PLUMAGES.nau} gripR={0.20} />
          <FinchReal p={[-0.7, 1.22, -0.28]} s={0.44} beak="medium" plumage={FINCH_PLUMAGES.xam} gripR={0.20} />
          <FinchReal p={[1.35, 1.15, -0.28]} s={0.44} beak="large" plumage={FINCH_PLUMAGES.den} gripR={0.20} flip />
          {/* hàng dưới đứng đất/đá quanh thức ăn ít */}
          <FinchReal p={[-2.55, -1.16, 0.25]} s={0.46} beak="medium" plumage={FINCH_PLUMAGES.nauDo} pose="ground" />
          <FinchReal p={[-1.15, -1.18, 0.35]} s={0.44} beak="small" plumage={FINCH_PLUMAGES.oLiu} pose="ground" tilt={-0.06} />
          <FinchReal p={[0.55, -1.16, 0.30]} s={0.46} beak="large" plumage={FINCH_PLUMAGES.cat} pose="ground" flip />
          <FinchReal p={[2.55, -0.62, 0.28]} s={0.44} beak="medium" plumage={FINCH_PLUMAGES.nau} pose="rock" flip />
          {/* thức ăn giới hạn: một cụm nhỏ hạt cứng/hạt li ti/sâu trên mặt đất */}
          <HardNuts p={[-0.28, -1.63, 0.34]} n={5} seed={21} rx={0.26} />
          <SmallFood kind="seed" p={[-0.2, -1.63, 0.4]} n={10} seed={22} rx={0.34} scale={0.08} />
          <SmallFood kind="grain" p={[-0.32, -1.63, 0.28]} n={8} seed={23} rx={0.3} scale={0.07} />
          <WormFood p={[0.24, -1.63, 0.38]} rotY={-0.3} />
        </Part>
        <Tag show={stage === 1} p={[0, 2.35, 0.4]} tone="rose">Sinh nhiều con hơn số sống sót</Tag>
        <Tag show={stage === 1} p={[0, -2.65, 0.4]} tone="amber">Cạnh tranh thức ăn giới hạn</Tag>
      </group>
      {/* GĐ3: chọn lọc tự nhiên — trên cành so mỏ, dưới đất mỏ to ăn hạt cứng */}
      <group scale={w(2)} position={[0, 0.2, 0]} visible={w(2) > 0.02}>
        <SoilBlock p={[0, -2.05, -0.1]} w={8.6} h={0.85} d={1.15} seed={67} grains={260} />
        <BranchReal pts={[[-4.0, 0.52, -0.35], [-1.2, 0.66, -0.25], [1.6, 0.58, -0.25], [3.4, 0.72, -0.35]]} r={0.095} leaves={7} />
        <Tree p={[-3.9, -1.62, -0.6]} s={0.9} seed={5} />
        <VolcanicRock p={[-2.9, -1.42, 0.2]} s={0.8} seed={11} />
        <VolcanicRock p={[2.9, -1.42, 0.2]} s={0.8} seed={13} />
        <SunGlow p={[3.55, 1.95, -0.2]} scale={0.55} />
        <Part id="cltn">
          <FinchReal p={[-3.2, 1.02, -0.22]} s={0.48} beak="small" plumage={FINCH_PLUMAGES.xam} gripR={0.20} />
          <FinchReal p={[-1.6, 1.14, -0.20]} s={0.52} beak="medium" plumage={FINCH_PLUMAGES.nau} gripR={0.19} />
          <FinchReal p={[0.1, 1.18, -0.20]} s={0.57} beak="large" plumage={FINCH_PLUMAGES.den} gripR={0.17} />
          {[-2.9, -1.45, 0, 1.45, 2.9].map((x, i) => (
            <FinchReal key={i} p={[x, i === 0 || i === 4 ? -0.62 : -1.14, 0.28]} s={0.48} beak="large"
              plumage={FINCH_PLUMAGES.den} pose={i === 0 || i === 4 ? 'rock' : 'ground'} flip={i > 2} />
          ))}
          {/* hạt cứng dồi dào cho mỏ to: ba cụm nhiều hạt nhỏ trước hàng chim */}
          <HardNuts p={[-0.75, -1.63, 0.36]} n={7} seed={31} rx={0.34} />
          <HardNuts p={[0, -1.63, 0.4]} n={7} seed={32} rx={0.34} />
          <HardNuts p={[0.75, -1.63, 0.36]} n={7} seed={33} rx={0.34} />
          <SmallFood kind="seed" p={[-2.1, -1.63, 0.38]} n={12} seed={34} rx={0.4} scale={0.08} />
          <SmallFood kind="grain" p={[2.05, -1.63, 0.3]} n={10} seed={35} rx={0.36} scale={0.07} />
          <WormFood p={[2.15, -1.63, 0.42]} rotY={0.25} />
        </Part>
        <Arrow a={[0, 0.05, 0.4]} b={[0, -0.45, 0.4]} c="#16a34a" />
        <Tag show={stage === 2} p={[-1.55, 2.5, 0.4]} tone="slate">Mỏ không hợp thức ăn: bị đào thải</Tag>
        <Tag show={stage === 2} p={[0, -2.72, 0.4]} tone="emerald">Mỏ thích nghi: sinh sản nhiều, tích luỹ</Tag>
      </group>
      {/* GĐ4: phân li — tổ tiên sẻ chung, ba đảo núi lửa có cây */}
      <group scale={w(3)} position={[0, 0.15, 0]} visible={w(3) > 0.02}>
        <Part id="phan_li">
          <Island p={[-3.2, 0.95, -0.15]} food="grain" seed={3} />
          <Island p={[0, 1.18, -0.15]} food="seed" seed={5} />
          <Island p={[3.2, 0.95, -0.15]} food="nut" seed={7} />
          {/* đường phân li từ tổ tiên tới từng đảo */}
          <Tube pts={[[0, -1.55, -0.3], [-1.7, -0.35, -0.3], [-3.05, 0.55, -0.25]]} r={0.035} c="#db2777" seg={36} />
          <Tube pts={[[0, -1.55, -0.3], [0, -0.4, -0.3], [0, 0.72, -0.25]]} r={0.035} c="#db2777" seg={36} />
          <Tube pts={[[0, -1.55, -0.3], [1.7, -0.35, -0.3], [3.05, 0.55, -0.25]]} r={0.035} c="#db2777" seg={36} />
          <FinchReal p={[-3.35, 1.64, 0.18]} s={0.52} beak="small" plumage={FINCH_PLUMAGES.nau} pose="rock" />
          <FinchReal p={[-0.15, 1.87, 0.18]} s={0.54} beak="medium" plumage={FINCH_PLUMAGES.xam} pose="rock" />
          <FinchReal p={[3.05, 1.64, 0.18]} s={0.52} beak="large" plumage={FINCH_PLUMAGES.den} pose="rock" flip />
          {/* tổ tiên chung: một con sẻ tổ tiên đứng trên đá núi lửa */}
          <VolcanicRock p={[0, -2.32, 0]} s={1.05} seed={17} />
          <Tree p={[-1.15, -2.55, -0.45]} s={0.62} seed={9} />
          <FinchReal p={[0, -1.36, 0.22]} s={0.58} beak="medium" plumage={FINCH_PLUMAGES.nauDo} pose="rock" />
          <SmallFood kind="seed" p={[0.56, -2.0, 0.38]} n={8} seed={41} rx={0.17} rz={0.06} scale={0.08} />
          <HardNuts p={[0.5, -2.02, 0.3]} n={3} seed={42} rx={0.14} rz={0.05} />
          <WormFood p={[-0.58, -2.0, 0.4]} rotY={0.3} />
        </Part>
        <Tag show={stage === 3} p={[-3.2, 3.0, 0.4]} tone="sky">Đảo A: hạt nhỏ</Tag>
        <Tag show={stage === 3} p={[0, 3.2, 0.4]} tone="emerald">Đảo B: hạt vừa</Tag>
        <Tag show={stage === 3} p={[3.2, 3.0, 0.4]} tone="rose">Đảo C: hạt cứng, mỏ to</Tag>
        <Tag show={stage === 3} p={[0, -3.25, 0.4]} tone="amber">Tổ tiên chung – tiến hoá phân nhánh</Tag>
      </group>
      <Label id="bien_di" p={[3.6, 1.1, 0.4]} anchor={[3.62, -0.34, 0.4]} />
      <Label id="dau_tranh" p={[-3.85, -2.2, 0.4]} anchor={[-2.72, -1.02, 0.4]} onlySelected />
      <Label id="cltn" p={[3.8, -1.9, 0.4]} anchor={[2.95, -0.82, 0.4]} onlySelected />
      <Label id="phan_li" p={[-3.85, -2.5, 0.4]} anchor={[-3.05, 0.5, 0.4]} onlySelected />
    </group>
  );
};
const def: ModelDef = {
  id: 'b12_m20_darwin_natural_selection', titleVi: 'Darwin: chọn lọc tự nhiên và hình thành loài', titleEn: "Darwin's Natural Selection and Speciation",
  source: 'SGK Sinh học 12 KNTT – Bài 20', parts,
  stages: [
    { titleVi: 'Biến dị cá thể', titleEn: 'Individual variation', descVi: 'Cá thể cùng loài luôn khác nhau.', descEn: 'Individuals vary in traits.' },
    { titleVi: 'Đấu tranh sinh tồn', titleEn: 'Struggle for existence', descVi: 'Sinh sản thừa gây cạnh tranh nguồn sống.', descEn: 'Overproduction causes competition.' },
    { titleVi: 'Chọn lọc tự nhiên', titleEn: 'Natural selection', descVi: 'Giữ biến dị có lợi, đào thải có hại, tích luỹ qua thế hệ.', descEn: 'Advantageous variations accumulate.' },
    { titleVi: 'Phân li, hình thành loài', titleEn: 'Divergence and speciation', descVi: 'Chim sẻ Galápagos phân li từ tổ tiên chung.', descEn: 'Galápagos finches diverged from a common ancestor.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
