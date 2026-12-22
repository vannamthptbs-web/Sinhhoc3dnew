import React from 'react';
import { ModelDef, Part, Label, Tag, Arrow, Damp, kf } from '../engine';
import { LeafReal } from '../kits/plant';
import { RealFlower } from '../kits/nature';
import { FrogSkinReal } from '../kits/c1b';
import { CaterpillarReal, ChrysalisReal, ButterflyReal, TadpoleReal, GrasshopperReal, RearingBox, PondReal, LilyPad, RecordBoard, TwigReal } from '../kits/c3-meta';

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


const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* GĐ1: hộp nuôi, sâu bướm vua ăn lá cây chủ */}
      <Damp exact s={w(0)}>
        <Part id="host_plant">
          <RearingBox p={[0, 0.1, -0.55]} w={7.6} h={4.9} d={2.3} />
          <TwigReal p={[-0.4, -1.15, -0.2]} s={1.25} rotZ={0.1} />
          <LeafReal p={[-2.9, -0.7, 0.15]} rot={[0.5, -0.35, 0.32]} s={1.05} len={2.5} wid={1.25} variant={2} />
          <LeafReal p={[0.7, -1.35, 0.3]} rot={[0.55, -0.5, 2.75]} s={0.95} len={2.4} wid={1.2} variant={4} />
          <LeafReal p={[2.35, 0.55, -0.1]} rot={[0.45, -0.4, 0.85]} s={0.8} len={2.2} wid={1.1} variant={6} />
          <Tag show={stage === 0} p={[-2.75, 2.95, 0]} tone="emerald">Hộp thoáng · lá cây chủ tươi mỗi ngày</Tag>
          <Tag show={stage === 0} p={[2.85, -2.8, 0]} tone="sky">Ẩm nhẹ · tránh nắng gắt · không hoá chất</Tag>
        </Part>
        <Part id="caterpillar">
          <CaterpillarReal p={[-0.55, 0.28, 0.45]} s={1.18} rotY={-0.12} />
          <CaterpillarReal p={[2.15, -1.72, 0.55]} s={0.55} rotY={2.75} />
          <Arrow a={[-2.5, 1.35, 0.6]} b={[1.35, 1.35, 0.6]} c="#16a34a" r={0.04} />
          <Tag show={stage === 0} p={[-0.55, 1.95, 0]} tone="emerald">Đo chiều dài cạnh thước · ghi lột xác</Tag>
        </Part>
      </Damp>

      {/* GĐ2: nhộng xanh ngọc treo cành, tái cấu trúc */}
      <Damp exact s={w(1)}>
        <TwigReal p={[-1.15, 1.55, -0.15]} s={1.35} rotZ={-0.06} />
        <LeafReal p={[-3.55, 1.35, 0]} rot={[0.5, -0.4, 0.55]} s={0.85} len={2.3} wid={1.15} variant={3} />
        <LeafReal p={[1.15, 1.95, -0.25]} rot={[0.5, -0.5, 2.6]} s={0.75} len={2.2} wid={1.1} variant={5} />
        <Part id="pupa">
          <ChrysalisReal p={[-1.7, 1.28, 0.35]} s={1.28} />
          <Tag show={stage === 1} p={[-1.85, -1.55, 0]} tone="amber">Ngừng ăn · không rung lắc hộp</Tag>
          <Tag show={stage === 1} p={[-1.7, 3.05, 0]} tone="slate">Ecdysone ↑ khi juvenile hormone ↓</Tag>
        </Part>
        {/* dải trình tự tái cấu trúc bên phải */}
        <CaterpillarReal p={[1.55, 0.72, 0.3]} s={0.52} rotY={-0.1} />
        <Arrow a={[2.45, 0.55, 0.55]} b={[2.95, 0.55, 0.55]} c="#db2777" r={0.04} />
        <ChrysalisReal p={[3.35, 0.95, 0.3]} s={0.5} />
        <ButterflyReal p={[2.35, -1.15, 0.35]} s={0.62} flap={0.5} />
        <Tag show={stage === 1} p={[2.4, -2.55, 0]} tone="rose">Trong nhộng: mô sâu tái cấu trúc thành bướm</Tag>
        <Tag show={stage === 1} p={[2.4, 2.15, 0]} tone="emerald">Ghi ngày hoá nhộng</Tag>
      </Damp>

      {/* GĐ3: bướm trưởng thành + nòng nọc thành ếch */}
      <Damp exact s={w(2)}>
        <Part id="butterfly">
          <RealFlower p={[-2.55, -1.35, 0.1]} s={1.5} c="#f472b6" petals={6} />
          <ButterflyReal p={[-2.35, 0.55, 0.45]} s={1.02} flap={0.32} />
          <ChrysalisReal p={[-3.75, -1.5, 0.2]} s={0.42} />
          <Tag show={stage === 2} p={[-2.4, 2.9, 0]} tone="rose">Cánh xoè, khô · hút mật · không chạm cánh</Tag>
          <Tag show={stage === 2} p={[-3.7, -2.75, 0]} tone="amber">Vỏ nhộng rỗng</Tag>
        </Part>
        <Part id="tadpole_frog">
          <PondReal p={[2.15, -2.05, -0.15]} w={4.6} />
          <TadpoleReal p={[1.55, -1.28, 0.35]} s={0.72} />
          <TadpoleReal p={[3.15, -0.35, 0.3]} s={0.55} legs={1} />
          <Arrow a={[2.15, -0.72, 0.6]} b={[2.62, -0.38, 0.6]} c="#0d9488" r={0.04} />
          <LilyPad p={[3.15, -1.98, 0.45]} s={1.25} />
          <FrogSkinReal p={[2.55, -1.72, 0.55]} s={0.78} />
          <Tag show={stage === 2} p={[1.35, -2.85, 0]} tone="sky">Nòng nọc: đuôi, mang, dưới nước</Tag>
          <Tag show={stage === 2} p={[3.2, 0.85, 0]} tone="emerald">Ếch: chân, phổi, trên cạn · thyroxine</Tag>
        </Part>
      </Damp>

      {/* GĐ4: châu chấu đối chiếu + bản ghi + an toàn */}
      <Damp exact s={w(3)}>
        <Part id="grasshopper_nymph">
          <GrasshopperReal p={[-3.0, 0.95, 0.25]} s={0.72} />
          <Arrow a={[-1.95, 0.85, 0.55]} b={[-1.45, 0.85, 0.55]} c="#65a30d" r={0.045} />
          <GrasshopperReal p={[-0.15, 1.05, 0.25]} s={0.82} adult />
          <LeafReal p={[-3.5, -0.35, 0]} rot={[0.5, -0.4, 0.3]} s={0.8} len={2.3} wid={1.1} variant={1} />
          <Tag show={stage === 3} p={[-1.6, 2.75, 0]} tone="emerald">Châu chấu: giống trưởng thành, không nhộng</Tag>
          <Tag show={stage === 3} p={[-3.0, -0.15, 0]} tone="slate">Non: mầm cánh ngắn</Tag>
          <Tag show={stage === 3} p={[-0.1, -0.15, 0]} tone="slate">Trưởng thành: cánh dài</Tag>
        </Part>
        <Part id="record">
          <RecordBoard p={[2.85, 0.75, 0.15]} s={0.95} />
          <Tag show={stage === 3} p={[2.85, 2.55, 0]} tone="sky">Ngày · ảnh · thước · thức ăn · lột xác</Tag>
        </Part>
        <Part id="humane_safety">
          <ButterflyReal p={[0.65, -1.7, 0.4]} s={0.55} flap={0.55} />
          <RealFlower p={[2.15, -2.35, 0.1]} s={1.05} c="#fbbf24" petals={6} />
          <Tag show={stage === 3} p={[-1.85, -2.35, 0]} tone="rose">Rửa tay · không bóp mẫu · không sâu độc</Tag>
          <Tag show={stage === 3} p={[1.55, -3.05, 0]} tone="emerald">Thả loài bản địa khoẻ đúng nơi sống</Tag>
        </Part>
      </Damp>

      <Label id="caterpillar" p={[-0.55, 2.55, 0.4]} anchor={[-0.55, 0.55, 0.8]} />
      <Label id="host_plant" p={[3.15, 3.05, 0.4]} anchor={[2.6, 0.8, 0.4]} onlySelected />
      <Label id="pupa" p={[-1.85, 2.6, 0.4]} anchor={[-1.95, 0.45, 0.7]} onlySelected />
      <Label id="butterfly" p={[-2.4, 3.15, 0.4]} anchor={[-2.35, 1.0, 0.7]} onlySelected />
      <Label id="tadpole_frog" p={[3.25, 1.55, 0.4]} anchor={[3.15, -0.85, 0.7]} />
      <Label id="grasshopper_nymph" p={[-1.6, 3.2, 0.4]} anchor={[-0.15, 1.45, 0.6]} onlySelected />
      <Label id="record" p={[2.9, 3.05, 0.4]} anchor={[2.85, 1.7, 0.5]} onlySelected />
      <Label id="humane_safety" p={[-1.6, -1.55, 0.4]} anchor={[0.65, -1.7, 0.7]} />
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
