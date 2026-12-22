import React from 'react';
import { ModelDef, Part, Label, Tube, Flow, Tag, Arrow, Damp, kf } from '../engine';
import { FlowerCutReal, FruitCutReal, StrawberryRunner, Granules, BrushReal } from '../kits/c4';
import { FlowerReal, PlantReal, SoilBlock } from '../kits/plant';
import { RealSeed, PotatoTuber, SunGlow } from '../kits/nature';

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

const Scene: ModelDef['Scene'] = ({ t }) => {
  const w = (i: number) => kf(t, [0,1,2,3].map(k => k === i ? 1 : 0));
  return (<group>
    <Damp exact s={w(0)}>
      <Part id="petal"><FlowerCutReal p={[0, -.5, 0]} s={1.55} /></Part>
      <Label id="petal" p={[-3.2, 1.9, .8]} anchor={[-1.1, .7, .5]} />
      <Label id="stamen" p={[3.2, 2.5, .8]} anchor={[.95, 1.75, .5]} />
      <Label id="carpel" p={[3.3, .6, .8]} anchor={[.1, 1.9, .6]} onlySelected />
      <Label id="ovule" p={[-3.2, -1.5, .8]} anchor={[-.25, -.6, .8]} onlySelected />
    </Damp>
    <Damp exact s={w(1)}>
      <SunGlow p={[-3.7, 2.6, -.4]} s={.8} target={[0, 0, 0]} />
      <Part id="pollination">
        <FlowerReal p={[-1.6, -1.1, 0]} s={1.5} petalC="#fda4af" />
        <FlowerReal p={[1.9, -1.1, 0]} s={1.5} petalC="#f9a8d4" />
        <BrushReal p={[.2, .7, .7]} s={1.05} rot={[0, 0, 2.25]} />
        <Granules p={[.2, .15, .8]} n={70} spread={[1.5, .55, .25]} r={.045} c1="#fde68a" c2="#f59e0b" seed={9} />
        <Flow path={[[-1.4, .6, .8], [0, 1.15, .9], [1.8, .6, .8]]} n={16} r={.045} c="#f59e0b" />
      </Part>
      <Label id="pollination" p={[.2, 2.9, .8]} anchor={[.2, 1.1, .8]} />
      <Label id="stamen" p={[-3.3, 1.2, .8]} anchor={[-1.7, .5, .5]} onlySelected />
      <Label id="carpel" p={[3.4, 1.4, .8]} anchor={[1.9, .6, .5]} onlySelected />
    </Damp>
    <Damp exact s={w(2)}>
      <Part id="pollen_tube"><FlowerCutReal p={[-1.7, -.6, 0]} s={1.35} petalC="#fbcfe8" /></Part>
      <Tube pts={[[ -1.7, 1.55, .75], [-1.62, .7, .85], [-1.7, -.45, .9]]} r={.045} c="#f59e0b" seg={32} />
      <Flow path={[[-1.7, 1.5, .95], [-1.65, .6, 1], [-1.7, -.4, 1]]} n={8} r={.055} c="#7c3aed" />
      <Part id="double_fert">
        <FruitCutReal p={[2.2, -.35, 0]} s={1.25} />
        <Tag p={[2.2, 2.15, .8]} tone="rose">1 tinh tử + trứng → hợp tử 2n</Tag>
        <Tag p={[2.2, 1.45, .8]} tone="amber">1 tinh tử + nhân cực → nội nhũ 3n</Tag>
      </Part>
      <Label id="pollen_tube" p={[-3.4, 2.5, .8]} anchor={[-1.75, .9, .9]} />
      <Label id="double_fert" p={[3.5, -2.3, .8]} anchor={[2.4, -.8, .8]} />
      <Label id="ovule" p={[-3.4, -2.2, .8]} anchor={[-1.9, -.8, .9]} onlySelected />
    </Damp>
    <Damp exact s={w(3)}>
      <SoilBlock p={[0, -2.8, -.3]} w={8.8} h={1.4} d={1.1} grains={300} />
      <Part id="fruit"><FruitCutReal p={[-2.9, -.7, .2]} s={1.05} /></Part>
      <Part id="seed"><RealSeed p={[-.7, -.9, .6]} s={1.15} sprout /></Part>
      <Part id="vegetative">
        <StrawberryRunner p={[2.35, -.55, 0]} s={.95} />
        <PotatoTuber p={[.65, -1.95, .7]} s={.8} sprout />
      </Part>
      <Label id="fruit" p={[-3.1, 1.9, .8]} anchor={[-2.9, .2, .7]} />
      <Label id="seed" p={[-.7, 1.1, .8]} anchor={[-.7, -.5, .7]} onlySelected />
      <Label id="vegetative" p={[2.6, 2.3, .8]} anchor={[2.5, .1, .6]} />
    </Damp>
  </group>);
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
