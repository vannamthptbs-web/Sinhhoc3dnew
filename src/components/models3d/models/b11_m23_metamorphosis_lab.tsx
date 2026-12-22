import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Caps, Damp, kf, Ring } from '../engine';
import { OrgBall } from './b11_shared';

const parts: ModelDef['parts'] = [
  { id: 'caterpillar', nameVi: 'Sâu bướm ăn lá', nameEn: 'Caterpillar feeding', ipa: '/ˈkætəpɪlə/', color: '#22c55e', stages: [0], descVi: 'Ấu trùng ăn lá cây chủ, lột xác, lớn dần; ghi chiều dài, lượng ăn mỗi ngày.', descEn: 'Larva feeding on host leaves, moulting and growing.' },
  { id: 'host_plant', nameVi: 'Cây chủ, hộp nuôi', nameEn: 'Host plant and rearing box', ipa: '/həʊst plɑːnt/', color: '#65a30d', stages: [0], descVi: 'Hộp thoáng, lá tươi đúng loài, ẩm nhẹ, tránh nắng gắt, không hoá chất.', descEn: 'Ventilated box with fresh host leaves, away from harsh sun.' },
  { id: 'pupa', nameVi: 'Nhộng', nameEn: 'Pupa', ipa: '/ˈpjuːpə/', color: '#b45309', stages: [1], descVi: 'Sâu ngừng ăn, hoá nhộng ít vận động, cơ thể tái cấu trúc; không rung lắc.', descEn: 'Inactive stage where the body is reorganised.' },
  { id: 'butterfly', nameVi: 'Bướm trưởng thành', nameEn: 'Adult butterfly', ipa: '/ˈædʌlt ˈbʌtəflaɪ/', color: '#db2777', stages: [2], descVi: 'Bướm nở, cánh xoè khô, hút mật, sinh sản; không chạm cánh mới nở.', descEn: 'Adult emerges, wings expand and dry, then feeds on nectar.' },
  { id: 'tadpole_frog', nameVi: 'Nòng nọc thành ếch', nameEn: 'Tadpole to frog', ipa: '/ˈtædpəʊl/', color: '#0d9488', stages: [2], descVi: 'Nòng nọc mọc chân, đuôi tiêu dần, chuyển thở mang sang phổi, da nhờ thyroxine.', descEn: 'Tadpole grows legs, loses tail and breathes with lungs.' },
  { id: 'grasshopper_nymph', nameVi: 'Châu chấu non đối chiếu', nameEn: 'Grasshopper nymph for comparison', ipa: '/nɪmf/', color: '#84cc16', stages: [3], descVi: 'Con non giống trưởng thành, cánh chưa hoàn chỉnh, lột xác, không nhộng.', descEn: 'Young resembles adult, wings incomplete, no pupa.' },
  { id: 'record', nameVi: 'Bản ghi quan sát', nameEn: 'Observation record', ipa: '/ˌɒbzəˈveɪʃn ˈrekɔːd/', color: '#0284c7', stages: [3], descVi: 'Bảng, ảnh cạnh thước theo ngày: hình thái, thức ăn, vận động, lột xác.', descEn: 'Dated table and photos with a ruler: form, food, movement, moults.' },
  { id: 'humane_safety', nameVi: 'Nuôi nhân đạo, an toàn', nameEn: 'Humane care and safety', ipa: '/hjuːˈmeɪn keə/', color: '#ea580c', stages: [3], descVi: 'Rửa tay, không bóp mẫu, không sâu độc; thả loài bản địa khoẻ theo hướng dẫn.', descEn: 'Wash hands, handle gently, release healthy native animals as directed.' },
];

const Leaf: React.FC<{ p: [number, number, number]; rot?: number; s?: number; c?: string }> = ({ p, rot = 0, s = 1, c = '#22c55e' }) => (
  <group position={p} scale={s} rotation={[0, 0, rot]}>
    <OrgBall r={0.5} c={c} s={[1.7, 0.6, 0.35]} />
    <Tube pts={[[-0.8, 0, 0.16], [0, 0.04, 0.18], [0.85, 0.08, 0.14]]} r={0.03} c="#15803d" seg={28} />
  </group>
);
const Caterpillar: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    {[0, 1, 2, 3, 4, 5, 6].map(i => <Ball key={i} p={[-1.0 + i * 0.34, Math.sin(i * 0.85) * 0.14, 0.3]} r={0.26} c={i % 2 ? '#4ade80' : '#22c55e'} />)}
    <Ball p={[1.28, 0.28, 0.45]} r={0.22} c="#15803d" />
    <Ball p={[1.4, 0.4, 0.64]} r={0.065} c="#14532d" />
    {[0, 1, 2, 3, 4].map(i => <Tube key={i} pts={[[-0.65 + i * 0.42, -0.2, 0.4], [-0.7 + i * 0.42, -0.6, 0.45]]} r={0.042} c="#166534" seg={16} />)}
  </group>
);
const Butterfly: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <Caps len={1.0} r={0.18} c="#7c3aed" />
    <Ball p={[0, 0.78, 0.18]} r={0.21} c="#4c1d95" />
    <Tube pts={[[0.08, 0.95, 0.22], [0.52, 1.38, 0.28]]} r={0.032} c="#4c1d95" seg={24} />
    <Tube pts={[[-0.08, 0.95, 0.22], [-0.52, 1.38, 0.28]]} r={0.032} c="#4c1d95" seg={24} />
    <OrgBall p={[-0.85, 0.42, 0]} r={0.66} c="#f472b6" s={[1.3, 0.88, 0.28]} rot={[0, 0, 0.55]} />
    <OrgBall p={[0.85, 0.42, 0]} r={0.66} c="#fb923c" s={[1.3, 0.88, 0.28]} rot={[0, 0, -0.55]} />
    <OrgBall p={[-0.74, -0.46, 0]} r={0.53} c="#a78bfa" s={[1.18, 0.82, 0.28]} rot={[0, 0, -0.45]} />
    <OrgBall p={[0.74, -0.46, 0]} r={0.53} c="#38bdf8" s={[1.18, 0.82, 0.28]} rot={[0, 0, 0.45]} />
    {[[-0.95, 0.55], [0.95, 0.55], [-0.8, -0.5], [0.8, -0.5]].map(([x, y], i) => <Ball key={i} p={[x, y, 0.24]} r={0.13} c="#fef9c3" />)}
    {/* 6 chân (3 đôi) gắn ngực, phía trước cánh */}
    {[0.4, 0.18, -0.04].map((y, i) => (
      <group key={i}>
        <Tube pts={[[-0.11, y, 0.26], [-0.5, y - 0.17, 0.36], [-0.78, y - 0.54, 0.4]]} r={0.04} c="#3b0764" seg={24} />
        <Tube pts={[[0.11, y, 0.26], [0.5, y - 0.17, 0.36], [0.78, y - 0.54, 0.4]]} r={0.04} c="#3b0764" seg={24} />
      </group>
    ))}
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

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="host_plant">
          <OrgBall p={[0, -0.15, -0.35]} r={1.45} c="#bae6fd" o={0.32} s={[2.45, 1.55, 0.75]} amp={0.01} />
          <Ring p={[0, 2.05, 0.25]} R={1.65} r={0.055} c="#0284c7" rot={[Math.PI / 2.25, 0, 0]} />
          <Leaf p={[-1.65, -1.55, 0.1]} rot={0.35} s={1.45} />
          <Leaf p={[0.15, -1.8, 0.1]} rot={-0.12} s={1.55} c="#16a34a" />
          <Leaf p={[1.85, -1.45, 0.1]} rot={-0.45} s={1.35} c="#4ade80" />
          <Leaf p={[-2.65, 0.85, 0]} rot={0.75} s={0.95} c="#84cc16" />
          <Tag show={stage === 0} p={[-2.65, -2.65, 0]} tone="emerald">Hộp thoáng · lá cây chủ tươi mỗi ngày</Tag>
          <Tag show={stage === 0} p={[2.75, 2.35, 0]} tone="sky">Ẩm nhẹ · tránh nắng gắt · không hoá chất</Tag>
        </Part>
        <Part id="caterpillar">
          <Caterpillar p={[-0.35, -0.65, 0.25]} s={1.25} />
          <Ball p={[1.55, -0.25, 0.75]} r={0.18} c="#fef9c3" />
          <Arrow a={[-1.85, 0.55, 0.7]} b={[1.15, 0.55, 0.7]} c="#16a34a" r={0.04} />
          <Tag show={stage === 0} p={[-0.35, 1.15, 0]} tone="emerald">Đo chiều dài cạnh thước · ghi lột xác</Tag>
          <Caps p={[2.85, -1.15, 0.4]} len={0.65} r={0.16} c="#d9f99d" o={0.8} rot={[0, 0, 1.3]} />
          <Tag show={stage === 0} p={[2.85, -2.15, 0]} tone="amber">Vỏ lột xác</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(1)}>
        <Tube pts={[[-3.55, -2.35, 0.1], [-3.35, -0.4, 0.15], [-3.55, 1.65, 0.2]]} r={0.16} c="#92400e" seg={48} />
        <Leaf p={[-2.75, 1.55, 0.1]} rot={-0.4} s={1.05} /><Leaf p={[-3.85, 0.45, 0.1]} rot={0.85} s={0.9} c="#84cc16" />
        <Part id="pupa">
          <Tube pts={[[-3.35, 0.95, 0.35], [-2.55, 0.75, 0.45]]} r={0.045} c="#f8fafc" seg={24} />
          <Caps p={[-2.25, -0.05, 0.45]} len={1.25} r={0.42} c="#a16207" rot={[0, 0, 0.28]} />
          {[0.45, 0.05, -0.35, -0.75].map((y, i) => <Ring key={i} p={[-2.25 - y * 0.28, y, 0.82]} R={0.4 - Math.abs(y) * 0.08} r={0.035} c="#78350f" rot={[0.25, 0, 0.28]} />)}
          <Ball p={[-2.05, 0.55, 0.85]} r={0.16} c="#d97706" />
          <Tag show={stage === 1} p={[-2.25, -1.85, 0]} tone="amber">Ngừng ăn · không rung lắc hộp</Tag>
          <Tag show={stage === 1} p={[-2.25, 2.35, 0]} tone="slate">Ecdysone gây chuyển giai đoạn khi juvenile hormone giảm</Tag>
        </Part>
        {/* cắt mở minh hoạ tái cấu trúc bên phải */}
        <OrgBall p={[1.65, 0.05, 0]} r={1.35} c="#fde68a" o={0.55} s={[0.95, 1.35, 0.65]} amp={0.02} />
        <Caterpillar p={[0.65, -1.05, 0.35]} s={0.62} />
        <Butterfly p={[2.45, 0.75, 0.35]} s={0.78} />
        <Flow path={[[0.95, -0.65, 0.75], [1.55, -0.05, 0.8], [2.15, 0.45, 0.75]]} n={4} c="#db2777" r={0.06} speed={0.4} />
        <Tag show={stage === 1} p={[1.65, -2.35, 0]} tone="rose">Trong nhộng: mô sâu tái cấu trúc thành bướm</Tag>
        <Tag show={stage === 1} p={[3.35, 2.35, 0]} tone="emerald">Ghi ngày hoá nhộng</Tag>
      </Damp>

      <Damp exact s={w(2)}>
        <Part id="butterfly">
          <Butterfly p={[-1.85, 0.55, 0.2]} s={1.35} />
          <Tube pts={[[-1.85, -1.55, 0.15], [-1.8, -0.75, 0.2]]} r={0.09} c="#15803d" seg={24} />
          <group position={[-1.85, -1.75, 0.4]}>
            {[0, 1, 2, 3, 4].map(i => <Ball key={i} p={[Math.cos(i * 1.257) * 0.34, Math.sin(i * 1.257) * 0.34, 0]} r={0.22} c="#f472b6" />)}
            <Ball p={[0, 0, 0.2]} r={0.2} c="#f59e0b" />
          </group>
          <Caps p={[-3.45, -1.35, 0.35]} len={0.8} r={0.3} c="#a16207" rot={[0, 0, 0.5]} />
          <Tag show={stage === 2} p={[-1.85, 2.75, 0]} tone="rose">Cánh xoè, khô · hút mật · không chạm cánh</Tag>
          <Tag show={stage === 2} p={[-3.35, -2.45, 0]} tone="amber">Vỏ nhộng rỗng</Tag>
        </Part>
        <Part id="tadpole_frog">
          <OrgBall p={[2.15, -1.95, -0.1]} r={0.72} c="#38bdf8" o={0.62} s={[2.15, 0.85, 0.8]} amp={0.03} />
          {/* Nòng nọc: thân và đuôi liền một khối, đuôi thuôn dần từ thân */}
          <OrgBall p={[0.95, -1.55, 0.3]} r={0.42} c="#365314" s={[1.15, 0.9, 0.8]} />
          <Tube pts={[[0.8, -1.6, 0.35], [0.25, -1.82, 0.4], [-0.3, -1.78, 0.4], [-0.62, -1.5, 0.4]]} r={0.17} c="#4d7c0f" seg={40} />
          <OrgBall p={[0.15, -1.8, 0.32]} r={0.3} c="#65a30d" o={0.85} s={[1.7, 0.62, 0.4]} rot={[0, 0, 0.18]} />
          <OrgBall p={[-0.42, -1.62, 0.34]} r={0.22} c="#84cc16" o={0.85} s={[1.5, 0.6, 0.38]} rot={[0, 0, 0.5]} />
          <Ball p={[1.12, -1.35, 0.72]} r={0.08} c="#14532d" />
          <Tag show={stage === 2} p={[0.75, -2.85, 0]} tone="sky">Nòng nọc: đuôi, mang, dưới nước</Tag>
          <Arrow a={[1.65, -0.85, 0.6]} b={[2.25, -0.25, 0.6]} c="#0d9488" r={0.045} />
          {/* Ếch: thân liền khối, 4 chi gắn trực tiếp vào thân */}
          <OrgBall p={[3.15, 0.6, 0.25]} r={0.72} c="#4ade80" s={[1.15, 0.95, 0.82]} />
          <OrgBall p={[3.15, 0.32, 0.62]} r={0.5} c="#bbf7d0" s={[1.05, 0.85, 0.55]} />
          <Ball p={[2.88, 1.12, 0.68]} r={0.18} c="#22c55e" /><Ball p={[3.42, 1.12, 0.68]} r={0.18} c="#22c55e" />
          <Ball p={[2.88, 1.16, 0.84]} r={0.09} c="#14532d" /><Ball p={[3.42, 1.16, 0.84]} r={0.09} c="#14532d" />
          <OrgBall p={[2.48, 0.08, 0.4]} r={0.34} c="#22c55e" s={[0.85, 1.35, 0.7]} rot={[0, 0, 0.5]} />
          <OrgBall p={[3.82, 0.08, 0.4]} r={0.34} c="#22c55e" s={[0.85, 1.35, 0.7]} rot={[0, 0, -0.5]} />
          <Caps p={[2.42, -0.48, 0.55]} len={0.42} r={0.11} c="#16a34a" rot={[0, 0, 1.25]} />
          <Caps p={[3.88, -0.48, 0.55]} len={0.42} r={0.11} c="#16a34a" rot={[0, 0, -1.25]} />
          <Tube pts={[[2.82, 0.22, 0.62], [2.72, -0.2, 0.68], [2.7, -0.52, 0.7]]} r={0.1} c="#22c55e" seg={28} />
          <Tube pts={[[3.48, 0.22, 0.62], [3.58, -0.2, 0.68], [3.6, -0.52, 0.7]]} r={0.1} c="#22c55e" seg={28} />
          <Ball p={[2.68, -0.56, 0.72]} r={0.12} c="#16a34a" /><Ball p={[3.62, -0.56, 0.72]} r={0.12} c="#16a34a" />
          <OrgBall p={[3.15, -0.85, 0]} r={0.55} c="#a16207" s={[1.8, 0.45, 0.8]} amp={0.04} />
          <Tag show={stage === 2} p={[3.15, 2.05, 0]} tone="emerald">Ếch: chân, phổi, trên cạn · thyroxine</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(3)}>
        <Part id="grasshopper_nymph">
          <Grasshopper p={[-2.85, 0.75, 0.15]} s={0.78} wing={0.22} />
          <Arrow a={[-1.85, 0.55, 0.55]} b={[-1.25, 0.55, 0.55]} c="#65a30d" r={0.045} />
          <Grasshopper p={[-0.15, 0.95, 0.15]} s={0.92} wing={1} />
          <Tag show={stage === 3} p={[-1.5, 2.45, 0]} tone="emerald">Châu chấu: giống trưởng thành, không nhộng</Tag>
          <Tag show={stage === 3} p={[-1.5, -0.55, 0]} tone="slate">Kết luận theo bằng chứng từng giai đoạn</Tag>
        </Part>
        <Part id="record">
          <OrgBall p={[2.35, 0.75, 0.1]} r={0.95} c="#f8fafc" s={[1.1, 1.4, 0.35]} amp={0.01} />
          {[1.55, 1.15, 0.75, 0.35, -0.05].map((y, i) => (
            <Tube key={i} pts={[[1.7, y, 0.55], [3.0, y, 0.55]]} r={0.035} c={i === 0 ? '#0284c7' : '#94a3b8'} seg={20} />
          ))}
          <Ball p={[1.85, 1.55, 0.65]} r={0.11} c="#22c55e" /><Ball p={[1.85, 0.75, 0.65]} r={0.11} c="#b45309" /><Ball p={[1.85, -0.05, 0.65]} r={0.11} c="#db2777" />
          <Tag show={stage === 3} p={[2.35, 2.65, 0]} tone="sky">Ngày · ảnh · thước · thức ăn · lột xác</Tag>
        </Part>
        <Part id="humane_safety">
          <Caps p={[-2.65, -1.95, 0.45]} len={0.85} r={0.27} c="#fcd9b8" rot={[0, 0, 0.75]} />
          <Caps p={[-1.15, -1.95, 0.45]} len={0.85} r={0.27} c="#fcd9b8" rot={[0, 0, -0.75]} />
          <Flow path={[[-1.9, -1.05, 0.65], [-1.9, -1.65, 0.65]]} n={3} c="#38bdf8" r={0.06} speed={0.55} />
          <Butterfly p={[1.15, -1.75, 0.25]} s={0.72} />
          <Leaf p={[2.85, -2.15, 0.1]} rot={-0.35} s={1.0} />
          <Tag show={stage === 3} p={[-1.9, -2.95, 0]} tone="rose">Rửa tay · không bóp mẫu · không sâu độc</Tag>
          <Tag show={stage === 3} p={[2.15, -3.0, 0]} tone="emerald">Thả loài bản địa khoẻ đúng nơi sống</Tag>
        </Part>
      </Damp>

      <Label id="caterpillar" p={[-0.35, 2.15, 0.4]} anchor={[-0.35, -0.45, 0.75]} />
      <Label id="host_plant" p={[2.9, 3.0, 0.4]} anchor={[1.85, -1.35, 0.55]} onlySelected />
      <Label id="pupa" p={[-2.25, 3.0, 0.4]} anchor={[-2.25, 0.15, 0.9]} />
      <Label id="butterfly" p={[-1.85, 3.05, 0.4]} anchor={[-1.85, 1.35, 0.6]} onlySelected />
      <Label id="tadpole_frog" p={[3.15, 2.75, 0.4]} anchor={[3.15, 0.95, 0.9]} />
      <Label id="grasshopper_nymph" p={[-1.5, 3.05, 0.4]} anchor={[-0.15, 1.25, 0.6]} />
      <Label id="record" p={[2.4, 3.05, 0.4]} anchor={[2.35, 1.55, 0.65]} onlySelected />
      <Label id="humane_safety" p={[0.25, -1.15, 0.4]} anchor={[-1.9, -1.95, 0.7]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m23_metamorphosis_lab',
  titleVi: 'Thực hành quan sát biến thái ở động vật',
  titleEn: 'Practical: Observing Metamorphosis in Animals',
  source: 'SGK Sinh học 11 KNTT – Bài 23',
  parts,
  stages: [
    { titleVi: 'Nuôi sâu, quan sát ăn lá, lột xác', titleEn: 'Rearing caterpillars, feeding and moulting', descVi: 'Sâu ăn lá cây chủ trong hộp thoáng, đo chiều dài, ghi lượng ăn và lần lột xác mỗi ngày.', descEn: 'Caterpillars feed on host leaves; record length, feeding and moults daily.' },
    { titleVi: 'Hoá nhộng, tái cấu trúc', titleEn: 'Pupation and reorganisation', descVi: 'Sâu ngừng ăn, hoá nhộng ít vận động; bên trong mô tái cấu trúc thành bướm.', descEn: 'The larva stops feeding and pupates while tissues are reorganised.' },
    { titleVi: 'Bướm, ếch trưởng thành', titleEn: 'Adult butterfly and frog', descVi: 'Bướm nở cánh xoè hút mật; nòng nọc mọc chân, tiêu đuôi thành ếch nhờ thyroxine.', descEn: 'Butterflies emerge and frogs develop from tadpoles under thyroxine.' },
    { titleVi: 'Đối chiếu, báo cáo, an toàn', titleEn: 'Comparison, report and safety', descVi: 'Châu chấu không nhộng đối chiếu biến thái hoàn toàn; báo cáo bằng bảng, ảnh, nuôi nhân đạo.', descEn: 'Compare with grasshoppers, report with evidence and care humanely.' },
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
