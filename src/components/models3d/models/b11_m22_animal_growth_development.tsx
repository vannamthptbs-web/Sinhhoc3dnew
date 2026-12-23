import React from 'react';
import { ModelDef, Part, Label, Arrow, Flow, Tag, Damp, kf } from '../engine';
import { RealAnimal } from '../kits/animals-real';
import { Meadow, Branch } from '../kits/canh-that';
import { EggCut, CleavageEmbryo, EggsOnLeaf, Femur } from '../kits/phat-trien';
import { OrganGLB, OrganPartStyle } from '../kits/organ';
import { LeafReal } from '../kits/plant';
import { RealFlower } from '../kits/nature';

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

// Tuyến yên + vùng dưới đồi thật (BodyParts3D, CC BY 4.0) — R4 không tự nặn cơ quan người
const pituitaryMap = (name: string): OrganPartStyle =>
  name.includes('pituitary')
    ? { id: 'growth_hormone', c: '#d96a8a', rough: 0.42 }
    : { id: null, c: '#b98a9a', rough: 0.55, opacity: 0.92 };

const H = Math.PI / 2;
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="embryo">
          <EggCut p={[-3.55, 0.15, 0]} s={1.18} rot={[-0.12, 0.18, 0]} embryo={0} />
          <Arrow a={[-2.2, 0.15, 0.4]} b={[-1.75, 0.15, 0.4]} c="#db2777" r={0.04} />
          <CleavageEmbryo p={[-0.95, 0.95, 0]} s={0.62} n={4} rot={[0.3, 0.5, 0.1]} />
          <CleavageEmbryo p={[-0.05, -0.75, 0]} s={0.86} n={16} rot={[0.2, 0.3, 0]} />
          <Arrow a={[1.15, 0.15, 0.4]} b={[1.6, 0.15, 0.4]} c="#db2777" r={0.04} />
          <EggCut p={[3.25, 0.2, 0]} s={1.62} rot={[-0.12, -0.14, 0]} embryo={1} />
        </Part>
        <Tag show={stage === 0} p={[-3.55, -1.95, 0]} tone="amber">Trứng đã thụ tinh: đĩa phôi trên lòng đỏ</Tag>
        <Tag show={stage === 0} p={[-0.45, 2.05, 0]} tone="rose">Hợp tử phân chia thành nhiều tế bào</Tag>
        <Tag show={stage === 0} p={[3.25, -2.45, 0]} tone="slate">Phôi có mắt, tim; mạch máu toả trên lòng đỏ</Tag>
      </Damp>

      <Damp exact s={w(1)}>
        <Meadow p={[-2.55, -2.2, -0.1]} w={5.4} d={3.6} grass={1500} len={0.2} seed={4} />
        <Part id="direct">
          <RealAnimal id="chick" size={0.95} position={[-4.35, -2.2, 0.3]} />
          <Arrow a={[-3.7, -1.55, 0.6]} b={[-3.25, -1.55, 0.6]} c="#0284c7" r={0.04} />
          <RealAnimal id="chicken" size={2.95} position={[-1.7, -2.2, 0]} />
        </Part>
        <Part id="incomplete">
          <LeafReal p={[1.0, -1.35, -0.25]} rot={[-1.05, 0, -0.12]} s={1.25} len={2.3} wid={1.2} />
          <RealAnimal id="grasshopper_nymph" size={1.35} position={[1.6, -1.55, 0.25]} rotation={[0, 0.2, 0]} />
          <Arrow a={[2.35, -0.95, 0.6]} b={[2.75, -0.75, 0.6]} c="#65a30d" r={0.04} />
          <Branch p={[3.55, -1.3, -0.2]} len={3.2} r={0.09} rot={[0, 0, H + 0.12]} />
          <RealAnimal id="grasshopper" size={2.45} position={[3.6, -1.02, 0]} rotation={[0, 0.12, 0.1]} />
        </Part>
        <Tag show={stage === 1} p={[-2.6, 1.15, 0]} tone="sky">Gà con giống gà lớn, chỉ khác kích thước, lông</Tag>
        <Tag show={stage === 1} p={[1.35, -2.75, 0.4]} tone="slate">Con non: chỉ có mầm cánh ngắn</Tag>
        <Tag show={stage === 1} p={[3.6, 0.95, 0]} tone="emerald">Lột xác nhiều lần → cánh dài phủ bụng</Tag>
      </Damp>

      <Damp exact s={w(2)}>
        <Part id="complete">
          <LeafReal p={[-4.3, -1.2, -0.1]} rot={[-0.75, 0, 0.12]} s={1.35} len={2.1} wid={1.15} />
          <EggsOnLeaf p={[-4.0, -0.5, 0.3]} r={0.12} at={[[0, 0, 0], [0.42, 0.34, -0.2], [-0.34, 0.42, -0.24], [0.3, -0.42, 0.22]]} />
          <Arrow a={[-2.95, -0.2, 0.5]} b={[-2.5, -0.2, 0.5]} c="#7c3aed" r={0.04} />
          <RealAnimal id="caterpillar" size={3.1} position={[-1.65, -0.25, 0]} ground={false} />
          <Arrow a={[-0.85, -0.2, 0.5]} b={[-0.4, -0.2, 0.5]} c="#7c3aed" r={0.04} />
          <Branch p={[1.0, -0.2, -0.32]} len={4.6} r={0.09} rot={[0, 0, -0.1]} />
          <RealAnimal id="chrysalis" size={2.0} position={[0.72, -0.25, 0.12]} ground={false} />
          <Arrow a={[1.45, -0.2, 0.5]} b={[1.9, -0.2, 0.5]} c="#7c3aed" r={0.04} />
          <RealFlower p={[3.55, -2.6, -0.1]} s={1.35} c="#e88ca0" c2="#f7d774" />
          <RealAnimal id="swallowtail" size={2.9} position={[3.5, 0.5, 0.25]} rotation={[-0.35, -0.3, 0.12]} ground={false} />
        </Part>
        <Tag show={stage === 2} p={[-4.05, -2.35, 0]} tone="amber">Trứng</Tag>
        <Tag show={stage === 2} p={[-1.75, -2.35, 0]} tone="emerald">Sâu ăn lá, lột xác lớn dần</Tag>
        <Tag show={stage === 2} p={[0.85, -2.8, 0]} tone="amber">Nhộng: cơ thể tái cấu trúc</Tag>
        <Tag show={stage === 2} p={[3.55, -2.35, 0.6]} tone="rose">Bướm hút mật, sinh sản</Tag>
      </Damp>

      <Damp exact s={w(3)}>
        <RealAnimal id="caterpillar" size={1.9} position={[-4.2, 0.45, 0]} ground={false} />
        <RealAnimal id="chrysalis" size={1.25} position={[-2.75, 0.45, 0.1]} ground={false} />
        <RealAnimal id="swallowtail" size={1.75} position={[-3.45, -1.75, 0.2]} rotation={[-0.35, 0.2, -0.1]} ground={false} />
        <Part id="juvenile_hormone">
          <Flow path={[[-5.0, 2.1, 0.5], [-4.75, 1.6, 0.5], [-4.4, 1.05, 0.5]]} n={5} c="#fbbf24" r={0.055} speed={0.4} offset={0.3} />
        </Part>
        <Part id="ecdysone">
          <Flow path={[[-3.4, 2.1, 0.5], [-3.45, 1.4, 0.5], [-3.5, 0.6, 0.5]]} n={5} c="#f97316" r={0.055} speed={0.4} />
          <Arrow a={[-3.72, 0.45, 0.4]} b={[-3.2, 0.45, 0.4]} c="#ea580c" r={0.04} />
          <Arrow a={[-2.85, -0.4, 0.4]} b={[-3.05, -0.95, 0.4]} c="#ea580c" r={0.04} />
        </Part>
        <Part id="growth_hormone">
          <OrganGLB url="/models/pituitary.glb.b64" mapPart={pituitaryMap} center={[0, 0, 0]} scale={0.95} offset={[0.1, 1.45, 0]} rotation={[0, -0.5, 0]} />
          <Flow path={[[0.1, 0.75, 0.5], [-0.2, 0.35, 0.5], [-0.4, -0.1, 0.4]]} n={5} c="#14b8a6" r={0.05} speed={0.4} />
          <Femur p={[-0.55, -2.55, 0]} h={1.75} young />
          <Arrow a={[-0.1, -1.6, 0.4]} b={[0.45, -1.6, 0.4]} c="#0d9488" r={0.04} />
          <Femur p={[0.95, -2.55, 0]} h={2.75} />
        </Part>
        <Part id="thyroxine_sex">
          <RealAnimal id="tadpole" size={1.6} position={[3.65, 0.95, 0]} rotation={[0, -0.35, 0]} ground={false} />
          <Flow path={[[2.6, 2.0, 0.5], [2.85, 1.65, 0.5], [3.15, 1.25, 0.45]]} n={5} c="#e879f9" r={0.05} speed={0.4} />
          <Arrow a={[3.6, 0.4, 0.4]} b={[3.6, -0.35, 0.4]} c="#c026d3" r={0.04} />
          <RealAnimal id="frog" size={2.0} position={[3.6, -1.95, 0]} rotation={[0, -1.15, 0]} />
        </Part>
        <Tag show={stage === 3} p={[-3.6, -2.95, 0]} tone="amber">Côn trùng: Juvenile giữ dạng sâu, ecdysone gây lột xác</Tag>
        <Tag show={stage === 3} p={[0.2, -2.95, 0]} tone="emerald">GH: sụn tăng trưởng (xanh) làm xương dài ra</Tag>
        <Tag show={stage === 3} p={[3.65, -2.4, 0]} tone="rose">Thyroxine: nòng nọc → ếch</Tag>
      </Damp>

      <Label id="embryo" p={[1.35, 2.75, 0.4]} anchor={[3.15, 0.4, 1.2]} />
      <Label id="direct" p={[-3.9, 0.35, 0.4]} anchor={[-4.3, -1.3, 0.5]} />
      <Label id="incomplete" p={[1.4, 0.35, 0.4]} anchor={[1.75, -0.95, 0.5]} />
      <Label id="complete" p={[0.6, 2.6, 0.4]} anchor={[0.72, 0.6, 0.35]} />
      <Label id="ecdysone" p={[-3.0, 2.75, 0.4]} anchor={[-3.42, 1.75, 0.5]} />
      <Label id="juvenile_hormone" p={[-5.0, 2.55, 0.4]} anchor={[-4.85, 1.8, 0.5]} />
      <Label id="growth_hormone" p={[0.1, 2.9, 0.4]} anchor={[0.1, 1.3, 0.4]} />
      <Label id="thyroxine_sex" p={[3.5, 2.5, 0.4]} anchor={[2.75, 1.8, 0.5]} />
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
  camera: [0, 0.3, 10.2],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
};
export default def;
