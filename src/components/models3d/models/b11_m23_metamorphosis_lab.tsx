import React from 'react';
import { ModelDef, Part, Label, Tag, Arrow, Damp, kf } from '../engine';
import { LeafReal } from '../kits/plant';
import { RealFlower } from '../kits/nature';
import { RealAnimal } from '../kits/animals-real';
import { Branch, RealPlant } from '../kits/canh-that';
import { EggsOnLeaf, WaterTank, RearingCage, Ruler, FieldBook } from '../kits/phat-trien';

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


const H = Math.PI / 2;
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* GĐ1: hộp nuôi thoáng khí, sâu ăn lá cây chủ */}
      <Damp exact s={w(0)}>
        <Part id="host_plant">
          <RearingCage p={[0, -2.35, -0.6]} w={8.2} h={4.9} d={2.5} />
          <RealPlant id="bush" h={3.3} p={[2.7, -2.3, -0.75]} rotY={0.6} />
          <LeafReal p={[-3.4, -2.1, -0.1]} rot={[-1.0, 0.2, 0.3]} s={1.2} len={2.2} wid={1.15} />
          <EggsOnLeaf p={[-3.45, -1.35, 0.4]} r={0.085} at={[[0, 0, 0], [0.32, 0.2, -0.12], [-0.25, 0.3, -0.18]]} />
        </Part>
        <Part id="caterpillar">
          <RealAnimal id="caterpillar" size={3.5} position={[-0.9, 0.1, 0.35]} ground={false} />
          <Ruler p={[0.35, 0.1, 0.45]} rot={[0, 0, H]} len={3.0} />
        </Part>
        <Tag show={stage === 0} p={[-3.3, -2.75, 0.8]} tone="amber">Trứng trên lá</Tag>
        <Tag show={stage === 0} p={[-0.5, -2.75, 0.8]} tone="emerald">Đo chiều dài sâu mỗi ngày, ghi lần lột xác</Tag>
        <Tag show={stage === 0} p={[3.0, 1.55, 0.2]} tone="sky">Lá tươi đúng cây chủ, tránh nắng gắt</Tag>
      </Damp>

      {/* GĐ2: nhộng treo cành bằng đai tơ */}
      <Damp exact s={w(1)}>
        <Branch p={[-1.55, 0.1, -0.35]} len={5.6} r={0.15} rot={[0, 0, -0.12]} />
        <LeafReal p={[-1.5, 1.7, -0.2]} rot={[0.3, -0.3, 0.9]} s={0.95} len={2.2} wid={1.1} variant={3} />
        <LeafReal p={[-1.25, -1.6, -0.25]} rot={[0.3, 0.3, -1.9]} s={0.85} len={2.0} wid={1.0} variant={5} />
        <Part id="pupa"><RealAnimal id="chrysalis" size={3.7} position={[-2.2, -0.05, 0.35]} ground={false} /></Part>
        <RealAnimal id="caterpillar" size={1.7} position={[1.55, 0.9, 0]} ground={false} />
        <Arrow a={[2.15, 0.9, 0.3]} b={[2.6, 0.9, 0.3]} c="#7c3aed" r={0.04} />
        <RealAnimal id="chrysalis" size={1.35} position={[3.1, 0.9, 0.1]} ground={false} />
        <Arrow a={[2.95, 0.05, 0.3]} b={[2.75, -0.5, 0.3]} c="#7c3aed" r={0.04} />
        <RealAnimal id="swallowtail" size={2.1} position={[2.4, -1.35, 0.2]} rotation={[-0.35, -0.2, 0.08]} ground={false} />
        <Tag show={stage === 1} p={[-2.1, -2.75, 0]} tone="amber">Nhộng không ăn, gần như bất động: không rung lắc</Tag>
        <Tag show={stage === 1} p={[2.4, 2.3, 0]} tone="slate">Sâu → nhộng → bướm: ghi ngày từng giai đoạn</Tag>
      </Damp>

      {/* GĐ3: bướm trưởng thành; nòng nọc và ếch */}
      <Damp exact s={w(2)}>
        <Part id="butterfly">
          <RealFlower p={[-3.0, -2.65, -0.1]} s={1.75} c="#f472b6" petals={6} />
          <RealAnimal id="swallowtail" size={3.4} position={[-2.85, 0.95, 0.35]} rotation={[-0.35, 0.3, -0.1]} ground={false} />
        </Part>
        <Part id="tadpole_frog">
          <WaterTank p={[2.15, -2.45, -0.1]} w={4.7} h={2.5} d={2.1} level={0.6}>
            <RealAnimal id="tadpole" size={1.35} position={[-1.35, 0.85, 0.45]} rotation={[0, -0.25, 0]} ground={false} />
            <RealAnimal id="tadpole" size={1.05} position={[-0.55, 0.5, -0.25]} rotation={[0, 2.6, 0.1]} ground={false} />
            <Branch p={[1.15, 0.9, -0.05]} len={2.8} r={0.2} rot={[0, 0.3, H - 0.62]} />
            <RealAnimal id="frog" size={1.35} position={[1.45, 1.42, 0.05]} rotation={[0, -1.1, 0]} />
          </WaterTank>
        </Part>
        <Tag show={stage === 2} p={[-2.9, 2.95, 0]} tone="rose">Bướm mới nở: chờ cánh khô, không chạm cánh</Tag>
        <Tag show={stage === 2} p={[0.9, -2.85, 0.8]} tone="sky">Nòng nọc: có đuôi, thở bằng mang</Tag>
        <Tag show={stage === 2} p={[3.35, 0.95, 0.3]} tone="emerald">Ếch: có chân, thở bằng phổi và da</Tag>
      </Damp>

      {/* GĐ4: đối chiếu châu chấu; sổ ghi; thả về tự nhiên */}
      <Damp exact s={w(3)}>
        <Part id="grasshopper_nymph">
          <LeafReal p={[-4.5, 0.55, -0.2]} rot={[-1.1, 0, -0.1]} s={1.25} len={2.2} wid={1.15} />
          <RealAnimal id="grasshopper_nymph" size={1.35} position={[-3.95, 0.45, 0.2]} rotation={[0, 0.15, 0]} />
          <Arrow a={[-3.1, 0.85, 0.4]} b={[-2.6, 0.85, 0.4]} c="#65a30d" r={0.04} />
          <Branch p={[-1.0, 0.38, -0.2]} len={3.3} r={0.09} rot={[0, 0, H]} />
          <RealAnimal id="grasshopper" size={2.5} position={[-0.95, 0.5, 0]} rotation={[0, 0.12, 0]} />
        </Part>
        <Part id="record"><FieldBook p={[2.95, 1.0, 0]} s={0.98} rot={[-0.08, -0.12, 0]} /></Part>
        <Part id="humane_safety">
          <RealFlower p={[-0.6, -3.0, -0.2]} s={1.15} c="#fbbf24" petals={6} />
          <RealAnimal id="swallowtail" size={1.9} position={[-0.6, -1.2, 0.2]} rotation={[-0.4, 0.3, 0.2]} ground={false} />
        </Part>
        <Tag show={stage === 3} p={[-3.95, -0.05, 0.3]} tone="slate">Con non: mầm cánh ngắn</Tag>
        <Tag show={stage === 3} p={[-1.0, -0.05, 0.3]} tone="emerald">Trưởng thành: cánh dài, không qua nhộng</Tag>
        <Tag show={stage === 3} p={[2.95, -0.6, 0.3]} tone="sky">Ghi theo ngày, kèm ảnh chụp cạnh thước</Tag>
        <Tag show={stage === 3} p={[-3.35, -1.75, 0]} tone="rose">Rửa tay, không bóp mẫu, tránh sâu có lông độc</Tag>
        <Tag show={stage === 3} p={[2.1, -1.9, 0]} tone="emerald">Quan sát xong thả về đúng nơi sống</Tag>
      </Damp>

      <Label id="caterpillar" p={[-2.4, 2.1, 0.4]} anchor={[-1.25, 0.9, 0.6]} />
      <Label id="host_plant" p={[0.4, 3.05, 0.4]} anchor={[2.2, 0.4, -0.3]} />
      <Label id="pupa" p={[-3.9, 1.6, 0.4]} anchor={[-2.4, 0.6, 0.7]} />
      <Label id="butterfly" p={[-4.4, -0.7, 0.4]} anchor={[-3.6, 0.35, 0.5]} />
      <Label id="tadpole_frog" p={[0.7, 1.0, 0.4]} anchor={[0.85, -1.5, 0.6]} />
      <Label id="grasshopper_nymph" p={[-3.9, 2.1, 0.4]} anchor={[-3.8, 1.0, 0.4]} />
      <Label id="record" p={[2.9, 2.85, 0.4]} anchor={[2.95, 1.9, 0.2]} />
      <Label id="humane_safety" p={[0.95, -2.75, 0.4]} anchor={[-0.1, -1.4, 0.4]} />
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
