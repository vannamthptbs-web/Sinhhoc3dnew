import React from 'react';
import { ModelDef, Part, Label, Arrow, Flow, Tag, Damp, kf } from '../engine';
import { EggEmbryoReal, BlastomereCluster, ChickReal, GrasshopperReal, MoultShell, CaterpillarReal, PupaReal, ButterflyReal, ButterflyEggs, TadpoleReal, FrogReal, LongBoneReal } from '../kits/c3-growth';
import { OrganGLB, OrganPartStyle } from '../kits/organ';
import { GroundReal } from '../kits/c2-behaviour';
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

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="embryo">
          <GroundReal p={[0, -2.35, -0.4]} w={10} c="#c9b48a" />
          <EggEmbryoReal p={[-3.1, -0.55, 0]} s={0.92} embryo={0} />
          <Arrow a={[-2.05, -0.5, 0.55]} b={[-1.45, -0.5, 0.55]} c="#db2777" r={0.045} />
          <BlastomereCluster p={[-0.35, -0.45, 0.1]} s={1.05} />
          <Arrow a={[0.75, -0.5, 0.55]} b={[1.35, -0.5, 0.55]} c="#db2777" r={0.045} />
          <EggEmbryoReal p={[2.65, -0.35, 0]} s={1.22} embryo={1} />
          <Tag show={stage === 0} p={[-3.1, -2.35, 0]} tone="amber">Hợp tử trong trứng</Tag>
          <Tag show={stage === 0} p={[-0.35, 1.15, 0]} tone="rose">Phân chia · biệt hoá tế bào</Tag>
          <Tag show={stage === 0} p={[2.65, -2.55, 0]} tone="slate">Phôi cong, tim đập, mạch máu trên lòng đỏ</Tag>
          <Tag show={stage === 0} p={[0, 2.5, 0]} tone="emerald">Đẻ trứng: dinh dưỡng trong trứng · có vú: qua nhau thai</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(1)}>
        <GroundReal p={[0, -2.3, -0.4]} w={10.5} />
        <Part id="direct">
          <ChickReal p={[-3.35, -1.15, 0.1]} s={0.78} />
          <Arrow a={[-2.3, -0.9, 0.55]} b={[-1.85, -0.9, 0.55]} c="#0284c7" r={0.045} />
          <ChickReal p={[-0.85, -0.85, 0.1]} s={1.12} adult />
          <Tag show={stage === 1} p={[-2.1, 1.7, 0]} tone="sky">Gà: con non giống trưởng thành, lớn dần</Tag>
        </Part>
        <Part id="incomplete">
          <GrasshopperReal p={[1.55, -1.25, 0.1]} s={0.62} wing={0.15} />
          <MoultShell p={[1.35, -2.05, 0.55]} s={0.42} />
          <Arrow a={[2.55, -1.0, 0.55]} b={[3.0, -1.0, 0.55]} c="#65a30d" r={0.045} />
          <GrasshopperReal p={[3.55, -0.95, 0.1]} s={0.72} wing={1} />
          <Tag show={stage === 1} p={[2.55, 1.35, 0]} tone="emerald">Châu chấu: lột xác, cánh dài dần, không nhộng</Tag>
          <Tag show={stage === 1} p={[0.2, -3.05, 0]} tone="slate">Hậu phôi: lớn lên, hoàn thiện cơ quan sinh dục</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(2)}>
        <GroundReal p={[0, -2.45, -0.4]} w={11} />
        <Part id="complete">
          <LeafReal p={[-4.35, -1.5, -0.2]} rot={[-1.15, 0, 0.25]} s={1.15} len={2.1} wid={1.15} />
          <ButterflyEggs p={[-3.55, -1.28, 0.35]} s={0.9} />
          <Tag show={stage === 2} p={[-3.55, -2.25, 0]} tone="amber">Trứng trên lá</Tag>
          <Arrow a={[-2.85, -0.95, 0.55]} b={[-2.35, -0.95, 0.55]} c="#7c3aed" r={0.045} />
          <LeafReal p={[-2.15, -1.85, -0.25]} rot={[-1.2, 0, -0.15]} s={1.25} len={2.4} wid={1.3} />
          <CaterpillarReal p={[-1.15, -1.15, 0.25]} s={0.82} />
          <Tag show={stage === 2} p={[-1.15, 0.15, 0]} tone="emerald">Sâu ăn lá, lột xác</Tag>
          <Arrow a={[-0.05, -0.95, 0.55]} b={[0.45, -0.95, 0.55]} c="#7c3aed" r={0.045} />
          <PupaReal p={[1.25, -0.75, 0.15]} s={0.88} />
          <Tag show={stage === 2} p={[1.25, -2.5, 0]} tone="amber">Nhộng: tái cấu trúc</Tag>
          <Arrow a={[1.95, -0.95, 0.55]} b={[2.45, -0.95, 0.55]} c="#7c3aed" r={0.045} />
          <RealFlower p={[3.55, -2.35, -0.1]} s={1.15} c="#e88ca0" c2="#f7d774" />
          <ButterflyReal p={[3.45, -0.55, 0.3]} s={0.92} open={1} />
          <Tag show={stage === 2} p={[3.45, 1.55, 0]} tone="rose">Bướm hút mật, sinh sản</Tag>
          <Tag show={stage === 2} p={[0, 2.6, 0]} tone="slate">Ấu trùng khác hẳn trưởng thành · thức ăn khác nhau, giảm cạnh tranh</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(3)}>
        <GroundReal p={[0, -2.75, -0.5]} w={11} c="#a8b98a" />
        <CaterpillarReal p={[-3.15, 1.05, 0.1]} s={0.72} />
        <PupaReal p={[-3.25, -1.05, 0.1]} s={0.62} />
        <ButterflyReal p={[-1.55, -1.55, 0.25]} s={0.58} open={0.85} />
        <Part id="ecdysone">
          <Flow path={[[-3.9, 2.15, 0.6], [-3.55, 1.7, 0.6], [-3.25, 1.4, 0.6]]} n={4} c="#f97316" r={0.07} speed={0.45} />
          <Arrow a={[-2.15, 0.55, 0.55]} b={[-2.15, -0.35, 0.55]} c="#ea580c" r={0.045} />
          <Tag show={stage === 3} p={[-3.15, 2.55, 0]} tone="amber">Gây lột xác, biến thái</Tag>
        </Part>
        <Part id="juvenile_hormone">
          <Flow path={[[-1.55, 2.2, 0.6], [-2.05, 1.8, 0.6], [-2.5, 1.45, 0.6]]} n={4} c="#fbbf24" r={0.07} speed={0.45} offset={0.3} />
          <Tag show={stage === 3} p={[-1.35, 1.55, 0]} tone="slate">Cao: giữ dạng sâu · giảm: hoá nhộng</Tag>
        </Part>
        <Part id="growth_hormone">
          <OrganGLB url="/models/pituitary.glb.b64" mapPart={pituitaryMap} center={[0, 0, 0]} scale={0.95} offset={[0.85, 1.15, 0]} rotation={[0, -0.5, 0]} />
          <Flow path={[[0.95, 0.35, 0.6], [1.05, -0.35, 0.6], [1.1, -0.95, 0.6]]} n={4} c="#14b8a6" r={0.065} speed={0.5} />
          <LongBoneReal p={[1.15, -1.75, 0.1]} s={0.62} />
          <Arrow a={[2.05, -2.55, 0.55]} b={[2.05, -1.05, 0.55]} c="#0d9488" r={0.045} />
          <Tag show={stage === 3} p={[0.85, 2.6, 0]} tone="emerald">GH tuyến yên: đĩa sụn xương dài ra</Tag>
        </Part>
        <Part id="thyroxine_sex">
          <TadpoleReal p={[3.35, 1.15, 0.1]} s={0.62} legs={2} />
          <Arrow a={[3.35, 0.35, 0.55]} b={[3.35, -0.25, 0.55]} c="#c026d3" r={0.045} />
          <FrogReal p={[3.35, -1.45, 0.15]} s={0.82} />
          <Flow path={[[2.55, 1.9, 0.6], [2.9, 1.6, 0.6], [3.2, 1.4, 0.6]]} n={3} c="#e879f9" r={0.065} speed={0.45} />
          <Tag show={stage === 3} p={[3.35, -2.85, 0]} tone="rose">Thyroxine: nòng nọc thành ếch</Tag>
          <Tag show={stage === 3} p={[1.15, -3.25, 0]} tone="slate">Hormone sinh dục: dậy thì</Tag>
        </Part>
      </Damp>

      <Label id="embryo" p={[0, 3.05, 0.4]} anchor={[-0.35, 0.35, 0.6]} />
      <Label id="direct" p={[-2.1, 2.6, 0.4]} anchor={[-0.85, 0.35, 0.6]} />
      <Label id="incomplete" p={[2.55, 2.35, 0.4]} anchor={[3.55, -0.35, 0.6]} />
      <Label id="complete" p={[0, 3.1, 0.4]} anchor={[1.25, -0.75, 0.65]} />
      <Label id="ecdysone" p={[-3.9, 2.95, 0.4]} anchor={[-3.8, 2.15, 0.65]} />
      <Label id="juvenile_hormone" p={[-1.3, 2.9, 0.4]} anchor={[-1.55, 2.2, 0.65]} onlySelected />
      <Label id="growth_hormone" p={[0.85, 3.1, 0.4]} anchor={[0.85, 1.15, 0.65]} />
      <Label id="thyroxine_sex" p={[3.5, 2.5, 0.4]} anchor={[3.35, 1.15, 0.65]} />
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
