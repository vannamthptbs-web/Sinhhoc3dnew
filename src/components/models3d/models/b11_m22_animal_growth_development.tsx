import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Caps, Damp, kf } from '../engine';
import { OrgBall } from './b11_shared';

const parts: ModelDef['parts'] = [
  { id: 'embryo', nameVi: 'Phát triển phôi', nameEn: 'Embryonic development', ipa: '/ˌembriˈɒnɪk dɪˈveləpmənt/', color: '#db2777', stages: [0], descVi: 'Hợp tử phân chia, biệt hoá, phát sinh hình thái cơ quan trong trứng hoặc tử cung.', descEn: 'The zygote divides, differentiates and forms organs.' },
  { id: 'direct', nameVi: 'Không qua biến thái', nameEn: 'Direct development', ipa: '/dɪˈrekt dɪˈveləpmənt/', color: '#0284c7', stages: [1], descVi: 'Con non giống con trưởng thành, chỉ nhỏ hơn, cơ quan sinh dục chưa chín. Ví dụ chim, thú.', descEn: 'Young resemble adults, only smaller and immature.' },
  { id: 'incomplete', nameVi: 'Biến thái không hoàn toàn', nameEn: 'Incomplete metamorphosis', ipa: '/ˌɪnkəmˈpliːt ˌmetəˈmɔːfəsɪs/', color: '#65a30d', stages: [1], descVi: 'Ấu trùng giống trưởng thành, cánh chưa hoàn chỉnh, lột xác lớn dần, không nhộng. Ví dụ châu chấu.', descEn: 'Young resemble adults, moult to grow, no pupa.' },
  { id: 'complete', nameVi: 'Biến thái hoàn toàn', nameEn: 'Complete metamorphosis', ipa: '/kəmˈpliːt ˌmetəˈmɔːfəsɪs/', color: '#7c3aed', stages: [2], descVi: 'Ấu trùng khác hẳn trưởng thành, qua nhộng tái cấu trúc cơ thể. Ví dụ bướm, ếch.', descEn: 'Larva differs greatly from adult and is reorganised in the pupa.' },
  { id: 'ecdysone', nameVi: 'Ecdysone', nameEn: 'Ecdysone', ipa: '/ˈekdɪsəʊn/', color: '#ea580c', stages: [3], descVi: 'Hormone côn trùng gây lột xác và biến thái.', descEn: 'Insect hormone triggering moulting and metamorphosis.' },
  { id: 'juvenile_hormone', nameVi: 'Juvenile hormone', nameEn: 'Juvenile hormone', ipa: '/ˈdʒuːvənaɪl ˈhɔːməʊn/', color: '#f59e0b', stages: [3], descVi: 'Giữ đặc điểm ấu trùng; giảm xuống cho phép hoá nhộng, thành trưởng thành.', descEn: 'Maintains larval traits; its fall allows pupation.' },
  { id: 'growth_hormone', nameVi: 'Hormone sinh trưởng GH', nameEn: 'Growth hormone', ipa: '/ɡrəʊθ ˈhɔːməʊn/', color: '#0d9488', stages: [3], descVi: 'Từ tuyến yên, kích thích phân chia tế bào, kéo dài xương, tổng hợp protein.', descEn: 'Pituitary hormone stimulating cell division and bone growth.' },
  { id: 'thyroxine_sex', nameVi: 'Thyroxine, hormone sinh dục', nameEn: 'Thyroxine and sex hormones', ipa: '/θaɪˈrɒksiːn/', color: '#c026d3', stages: [3], descVi: 'Thyroxine thúc biến thái ếch, phát triển não; hormone sinh dục thúc dậy thì.', descEn: 'Thyroxine drives frog metamorphosis; sex hormones drive puberty.' },
];

const Egg: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <OrgBall r={0.55} c="#fef3c7" o={0.9} s={[0.85, 1.2, 0.8]} amp={0.01} />
    <Ball p={[0, -0.08, 0.32]} r={0.27} c="#f59e0b" />
    <Ball p={[0.08, 0.12, 0.48]} r={0.1} c="#db2777" />
  </group>
);
const Chick: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <OrgBall r={0.62} c="#fde047" s={[1.1, 0.95, 0.85]} amp={0.03} />
    <Ball p={[0.55, 0.48, 0.25]} r={0.36} c="#fef08a" />
    <Caps p={[0.98, 0.42, 0.45]} len={0.28} r={0.11} c="#f97316" rot={[0, 0, 1.35]} />
    <Ball p={[0.68, 0.62, 0.58]} r={0.07} c="#1e293b" />
    <OrgBall p={[-0.15, 0.05, 0.5]} r={0.38} c="#facc15" s={[1.25, 0.65, 0.35]} rot={[0, 0, -0.35]} />
    <Tube pts={[[-0.15, -0.55, 0.2], [-0.2, -1.05, 0.25]]} r={0.045} c="#f97316" seg={20} />
    <Tube pts={[[0.3, -0.55, 0.2], [0.35, -1.05, 0.25]]} r={0.045} c="#f97316" seg={20} />
  </group>
);
const Grasshopper: React.FC<{ p: [number, number, number]; s?: number; wing?: number }> = ({ p, s = 1, wing = 0.5 }) => (
  <group position={p} scale={s}>
    <Caps len={1.15} r={0.3} c="#65a30d" rot={[0, 0, 1.35]} />
    <Ball p={[0.78, 0.28, 0.2]} r={0.3} c="#84cc16" />
    <Ball p={[0.92, 0.42, 0.45]} r={0.09} c="#14532d" />
    <Tube pts={[[0.85, 0.55, 0.25], [1.35, 1.05, 0.3]]} r={0.035} c="#3f6212" seg={24} />
    <Tube pts={[[0.7, 0.58, 0.25], [0.95, 1.2, 0.3]]} r={0.035} c="#3f6212" seg={24} />
    <OrgBall p={[-0.25, 0.32, 0.28]} r={0.55} c="#bef264" o={0.8} s={[1.9 * wing + 0.5, 0.42, 0.28]} rot={[0, 0, -0.18]} />
    <Tube pts={[[-0.15, -0.2, 0.25], [-0.75, 0.35, 0.3], [-1.05, -0.75, 0.35]]} r={0.07} c="#4d7c0f" seg={36} />
    <Tube pts={[[0.45, -0.25, 0.25], [0.65, -0.85, 0.3]]} r={0.055} c="#4d7c0f" seg={24} />
  </group>
);
const Caterpillar: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    {[0, 1, 2, 3, 4, 5].map(i => <Ball key={i} p={[-0.85 + i * 0.34, Math.sin(i * 0.9) * 0.13, 0.25]} r={0.24} c={i % 2 ? '#4ade80' : '#22c55e'} />)}
    <Ball p={[1.05, 0.22, 0.4]} r={0.2} c="#15803d" />
    <Ball p={[1.16, 0.32, 0.57]} r={0.06} c="#14532d" />
    {[0, 1, 2, 3].map(i => <Tube key={i} pts={[[-0.55 + i * 0.42, -0.18, 0.35], [-0.6 + i * 0.42, -0.55, 0.4]]} r={0.04} c="#166534" seg={16} />)}
  </group>
);
const Butterfly: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <Caps len={0.95} r={0.17} c="#7c3aed" />
    <Ball p={[0, 0.72, 0.15]} r={0.2} c="#4c1d95" />
    <Tube pts={[[0.08, 0.88, 0.2], [0.48, 1.28, 0.25]]} r={0.03} c="#4c1d95" seg={24} />
    <Tube pts={[[-0.08, 0.88, 0.2], [-0.48, 1.28, 0.25]]} r={0.03} c="#4c1d95" seg={24} />
    <OrgBall p={[-0.78, 0.38, 0]} r={0.62} c="#f472b6" s={[1.25, 0.85, 0.28]} rot={[0, 0, 0.55]} />
    <OrgBall p={[0.78, 0.38, 0]} r={0.62} c="#fb923c" s={[1.25, 0.85, 0.28]} rot={[0, 0, -0.55]} />
    <OrgBall p={[-0.68, -0.42, 0]} r={0.5} c="#a78bfa" s={[1.15, 0.8, 0.28]} rot={[0, 0, -0.45]} />
    <OrgBall p={[0.68, -0.42, 0]} r={0.5} c="#38bdf8" s={[1.15, 0.8, 0.28]} rot={[0, 0, 0.45]} />
    {/* 6 chân (3 đôi) gắn ngực, phía trước cánh */}
    {[0.38, 0.16, -0.06].map((y, i) => (
      <group key={i}>
        <Tube pts={[[-0.1, y, 0.24], [-0.46, y - 0.16, 0.34], [-0.72, y - 0.5, 0.38]]} r={0.038} c="#3b0764" seg={24} />
        <Tube pts={[[0.1, y, 0.24], [0.46, y - 0.16, 0.34], [0.72, y - 0.5, 0.38]]} r={0.038} c="#3b0764" seg={24} />
      </group>
    ))}
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="embryo">
          <Egg p={[-3.05, -0.55, 0.1]} s={0.85} />
          <Arrow a={[-2.25, -0.45, 0.55]} b={[-1.6, -0.45, 0.55]} c="#db2777" r={0.045} />
          {[[-0.85, 0.25], [-0.25, 0.55], [0.35, 0.25], [-0.85, -0.55], [-0.25, -0.3], [0.35, -0.55]].map(([x, y], i) => (
            <group key={i}><OrgBall p={[x, y, 0.15]} r={0.36} c={i % 2 ? '#f9a8d4' : '#f472b6'} o={0.88} amp={0.02} /><Ball p={[x, y, 0.48]} r={0.15} c="#9d174d" /></group>
          ))}
          <Arrow a={[0.95, -0.45, 0.55]} b={[1.6, -0.45, 0.55]} c="#db2777" r={0.045} />
          <Egg p={[2.55, -0.35, 0.1]} s={1.25} />
          <Caps p={[2.45, -0.3, 0.62]} len={0.55} r={0.2} c="#fda4af" rot={[0, 0, 0.8]} />
          <Ball p={[2.78, 0.18, 0.72]} r={0.2} c="#fb7185" />
          <Tag show={stage === 0} p={[-3.05, -2.0, 0]} tone="amber">Hợp tử trong trứng</Tag>
          <Tag show={stage === 0} p={[-0.25, 1.65, 0]} tone="rose">Phân chia · biệt hoá tế bào</Tag>
          <Tag show={stage === 0} p={[2.55, -2.15, 0]} tone="slate">Phôi tạo cơ quan</Tag>
          <Tag show={stage === 0} p={[0, 2.65, 0]} tone="emerald">Đẻ trứng: dinh dưỡng trong trứng · có vú: qua nhau thai</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(1)}>
        <Part id="direct">
          <Chick p={[-3.15, -0.65, 0.15]} s={0.72} />
          <Arrow a={[-2.25, -0.55, 0.55]} b={[-1.7, -0.55, 0.55]} c="#0284c7" r={0.045} />
          <Chick p={[-0.75, -0.35, 0.15]} s={1.18} />
          <Tag show={stage === 1} p={[-1.95, 1.85, 0]} tone="sky">Chim: con non giống trưởng thành, lớn dần</Tag>
        </Part>
        <Part id="incomplete">
          <Grasshopper p={[1.35, -0.85, 0.15]} s={0.72} wing={0.25} />
          <Arrow a={[2.25, -0.65, 0.55]} b={[2.8, -0.65, 0.55]} c="#65a30d" r={0.045} />
          <Grasshopper p={[3.35, -0.35, 0.15]} s={0.82} wing={1} />
          <Caps p={[1.15, -2.15, 0.4]} len={0.75} r={0.16} c="#d9f99d" o={0.75} rot={[0, 0, 1.35]} />
          <Tag show={stage === 1} p={[2.35, 1.65, 0]} tone="emerald">Châu chấu: lột xác, cánh dài dần, không nhộng</Tag>
          <Tag show={stage === 1} p={[0.25, -2.75, 0]} tone="slate">Hậu phôi: lớn lên, hoàn thiện cơ quan sinh dục</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(2)}>
        <Part id="complete">
          <OrgBall p={[-3.55, -1.15, 0.2]} r={0.34} c="#fef9c3" s={[0.85, 1.15, 0.8]} />
          <OrgBall p={[-3.15, -1.35, 0.2]} r={0.3} c="#fde68a" s={[0.85, 1.15, 0.8]} />
          <Tag show={stage === 2} p={[-3.35, -2.25, 0]} tone="amber">Trứng</Tag>
          <Arrow a={[-2.75, -0.85, 0.55]} b={[-2.2, -0.85, 0.55]} c="#7c3aed" r={0.045} />
          <Caterpillar p={[-1.15, -0.75, 0.15]} s={1.05} />
          <OrgBall p={[-1.25, -1.75, 0]} r={0.55} c="#22c55e" s={[2.2, 0.5, 0.7]} rot={[0, 0, -0.12]} />
          <Tag show={stage === 2} p={[-1.15, 0.55, 0]} tone="emerald">Sâu ăn lá, lột xác</Tag>
          <Arrow a={[-0.05, -0.85, 0.55]} b={[0.5, -0.85, 0.55]} c="#7c3aed" r={0.045} />
          <Caps p={[1.15, -0.65, 0.3]} len={0.95} r={0.34} c="#a16207" rot={[0, 0, 0.35]} />
          <Tube pts={[[0.95, 0.05, 0.35], [0.75, 0.85, 0.3]]} r={0.045} c="#65a30d" seg={24} />
          <Tag show={stage === 2} p={[1.15, -2.15, 0]} tone="amber">Nhộng: tái cấu trúc</Tag>
          <Arrow a={[1.75, -0.85, 0.55]} b={[2.3, -0.85, 0.55]} c="#7c3aed" r={0.045} />
          <Butterfly p={[3.25, -0.35, 0.2]} s={1.05} />
          <Tag show={stage === 2} p={[3.25, 1.65, 0]} tone="rose">Bướm hút mật, sinh sản</Tag>
          <Tag show={stage === 2} p={[0, 2.65, 0]} tone="slate">Ấu trùng khác hẳn trưởng thành · thức ăn khác nhau, giảm cạnh tranh</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(3)}>
        <Caterpillar p={[-2.65, 0.85, 0.15]} s={0.9} />
        <Caps p={[-2.55, -1.25, 0.3]} len={0.85} r={0.32} c="#a16207" rot={[0, 0, 0.35]} />
        <Butterfly p={[-2.55, -2.15, 0.2]} s={0.62} />
        <Part id="ecdysone">
          {[[-3.75, 2.0], [-3.2, 2.35]].map(([x, y], i) => <Ball key={i} p={[x, y, 0.55]} r={0.24} c="#ea580c" />)}
          <Flow path={[[-3.45, 1.85, 0.6], [-3.05, 1.35, 0.6], [-2.75, 1.05, 0.6]]} n={3} c="#f97316" r={0.06} speed={0.45} />
          <Arrow a={[-1.55, 0.55, 0.55]} b={[-1.55, -0.55, 0.55]} c="#ea580c" r={0.045} />
          <Tag show={stage === 3} p={[-2.65, 2.75, 0]} tone="amber">Gây lột xác, biến thái</Tag>
        </Part>
        <Part id="juvenile_hormone">
          {[[-1.25, 2.05], [-0.75, 2.35]].map(([x, y], i) => <Ball key={i} p={[x, y, 0.55]} r={0.22} c="#f59e0b" />)}
          <Flow path={[[-1.0, 1.9, 0.6], [-1.65, 1.45, 0.6], [-2.15, 1.15, 0.6]]} n={3} c="#fbbf24" r={0.06} speed={0.45} offset={0.3} />
          <Tag show={stage === 3} p={[-0.95, 1.35, 0]} tone="slate">Cao: giữ dạng sâu · giảm: hoá nhộng</Tag>
        </Part>
        <Part id="growth_hormone">
          <OrgBall p={[1.55, 0.15, 0.15]} r={0.72} c="#fcd9b8" s={[0.9, 1.05, 0.8]} />
          <Ball p={[1.55, 0.55, 0.75]} r={0.2} c="#0d9488" />
          <Caps p={[1.55, -1.25, 0.3]} len={1.05} r={0.34} c="#38bdf8" />
          <Caps p={[1.15, -2.45, 0.35]} len={0.65} r={0.16} c="#fcd9b8" />
          <Caps p={[1.95, -2.45, 0.35]} len={0.65} r={0.16} c="#fcd9b8" />
          <Arrow a={[2.65, -2.35, 0.55]} b={[2.65, -0.75, 0.55]} c="#0d9488" r={0.045} />
          <Tag show={stage === 3} p={[1.55, 1.65, 0]} tone="emerald">GH tuyến yên: xương dài, cơ lớn</Tag>
        </Part>
        <Part id="thyroxine_sex">
          <OrgBall p={[3.45, 0.65, 0.2]} r={0.58} c="#4ade80" s={[1.1, 0.9, 0.8]} />
          <Ball p={[3.2, 1.05, 0.75]} r={0.11} c="#14532d" /><Ball p={[3.7, 1.05, 0.75]} r={0.11} c="#14532d" />
          <Caps p={[3.05, -0.15, 0.35]} len={0.45} r={0.14} c="#22c55e" rot={[0, 0, 0.8]} />
          <Caps p={[3.85, -0.15, 0.35]} len={0.45} r={0.14} c="#22c55e" rot={[0, 0, -0.8]} />
          {[[-1.85], [-2.3]].map(([y], i) => <Ball key={i} p={[3.45, y, 0.55]} r={0.24} c="#c026d3" />)}
          <Tag show={stage === 3} p={[3.35, -1.15, 0]} tone="rose">Thyroxine: ếch biến thái</Tag>
          <Tag show={stage === 3} p={[2.55, -3.0, 0]} tone="slate">Hormone sinh dục: dậy thì</Tag>
        </Part>
      </Damp>

      <Label id="embryo" p={[0, 3.05, 0.4]} anchor={[-0.25, 0.55, 0.6]} />
      <Label id="direct" p={[-1.95, 2.75, 0.4]} anchor={[-0.75, 0.25, 0.6]} />
      <Label id="incomplete" p={[2.4, 2.6, 0.4]} anchor={[3.35, 0.15, 0.6]} />
      <Label id="complete" p={[0, 3.05, 0.4]} anchor={[1.15, -0.65, 0.65]} />
      <Label id="ecdysone" p={[-3.55, 2.9, 0.4]} anchor={[-3.45, 2.05, 0.65]} />
      <Label id="juvenile_hormone" p={[-0.75, 2.95, 0.4]} anchor={[-1.0, 2.15, 0.65]} onlySelected />
      <Label id="growth_hormone" p={[1.55, 2.55, 0.4]} anchor={[1.55, 0.6, 0.85]} />
      <Label id="thyroxine_sex" p={[3.45, 2.15, 0.4]} anchor={[3.45, 0.85, 0.8]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m22_animal_growth_development',
  titleVi: 'Sinh trưởng và phát triển ở động vật – biến thái',
  titleEn: 'Growth and Development in Animals – Metamorphosis',
  source: 'SGK Sinh học 11 KNTT – Bài 22',
  parts,
  stages: [
    { titleVi: 'Phát triển phôi', titleEn: 'Embryonic development', descVi: 'Hợp tử phân chia, biệt hoá, phát sinh hình thái cơ quan trong trứng hoặc tử cung.', descEn: 'The zygote divides, differentiates and forms organs.' },
    { titleVi: 'Không biến thái, biến thái không hoàn toàn', titleEn: 'Direct and incomplete metamorphosis', descVi: 'Chim con giống trưởng thành; châu chấu non giống trưởng thành, lột xác, cánh dài dần, không nhộng.', descEn: 'Chicks resemble adults; grasshopper young moult without a pupa.' },
    { titleVi: 'Biến thái hoàn toàn', titleEn: 'Complete metamorphosis', descVi: 'Trứng → sâu ăn lá → nhộng tái cấu trúc → bướm hút mật, sinh sản.', descEn: 'Egg, leaf-eating larva, pupa and adult butterfly.' },
    { titleVi: 'Hormone điều hoà', titleEn: 'Hormonal regulation', descVi: 'Ecdysone, juvenile hormone điều hoà côn trùng; GH, thyroxine, hormone sinh dục điều hoà động vật có xương sống.', descEn: 'Insect and vertebrate hormones regulate growth and metamorphosis.' },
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
