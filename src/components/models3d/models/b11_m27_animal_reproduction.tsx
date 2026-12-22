import React from 'react';
import { ModelDef, Part, Label, Tube, Flow, Tag, Arrow, Damp, kf } from '../engine';
import { SpermReal, OvumReal, Granules } from '../kits/c4';
import { TestisCutReal, FemaleOrgansReal, PlacentaUterusReal } from '../kits/c4b';
import { EggEmbryoReal } from '../kits/c3-growth';
import { RealAnimal } from '../kits/animals-real';
import { HypothalamusPituitaryGLB } from '../kits/c1c';
import { WaterTank } from '../kits/c1b';

const parts: ModelDef['parts'] = [
  { id: 'testis', nameVi: 'Tinh hoàn – testosterone', nameEn: 'Testis and testosterone', ipa: '/teˈstɒstəroʊn/', color: '#0284c7', stages: [0, 1], descVi: 'Tạo tinh trùng và tiết testosterone kích thích tạo tinh trùng, đặc điểm sinh dục thứ cấp ở con đực.', descEn: 'Produces sperm and testosterone in males.' },
  { id: 'ovary', nameVi: 'Buồng trứng – estrogen', nameEn: 'Ovary and oestrogen', ipa: '/ˈiːstrədʒən/', color: '#db2777', stages: [0, 1, 2], descVi: 'Tạo trứng, tiết estrogen phát triển niêm mạc tử cung và đặc điểm sinh dục thứ cấp ở con cái.', descEn: 'Produces eggs and oestrogen in females.' },
  { id: 'gnrh', nameVi: 'GnRH vùng dưới đồi', nameEn: 'GnRH from hypothalamus', ipa: '/ˌdʒiː en ɑːr ˈeɪtʃ/', color: '#7c3aed', stages: [1], descVi: 'Vùng dưới đồi tiết GnRH kích thích tuyến yên tiết FSH và LH điều hoà tuyến sinh dục.', descEn: 'The hypothalamus releases GnRH to stimulate the pituitary.' },
  { id: 'fsh_lh', nameVi: 'FSH và LH tuyến yên', nameEn: 'FSH and LH from pituitary', ipa: '/ˌef es ˈeɪtʃ/', color: '#a855f7', stages: [1], descVi: 'FSH kích thích tạo giao tử; LH kích thích tiết hormone sinh dục và gây rụng trứng.', descEn: 'FSH promotes gamete production; LH triggers ovulation.' },
  { id: 'progesterone', nameVi: 'Thể vàng – progesterone', nameEn: 'Corpus luteum and progesterone', ipa: '/prəˈdʒestərəʊn/', color: '#f59e0b', stages: [1], descVi: 'Sau rụng trứng thể vàng tiết progesterone duy trì niêm mạc tử cung cho phôi làm tổ.', descEn: 'The corpus luteum secretes progesterone to maintain the uterus.' },
  { id: 'feedback', nameVi: 'Điều hoà ngược', nameEn: 'Negative feedback', ipa: '/ˈneɡətɪv ˈfiːdbæk/', color: '#64748b', stages: [1], descVi: 'Hormone sinh dục tăng cao ức chế vùng dưới đồi và tuyến yên, giữ cân bằng hormone.', descEn: 'High sex hormones inhibit the hypothalamus and pituitary.' },
  { id: 'external_fert', nameVi: 'Thụ tinh ngoài', nameEn: 'External fertilisation', ipa: '/ɪkˈstɜːnl ˌfɜːtəlaɪˈzeɪʃn/', color: '#0ea5e9', stages: [2], descVi: 'Trứng và tinh trùng kết hợp trong nước ở cá, ếch; nhiều trứng, tỉ lệ sống sót thấp.', descEn: 'Eggs and sperm meet in water, as in fish and frogs.' },
  { id: 'internal_fert', nameVi: 'Thụ tinh trong', nameEn: 'Internal fertilisation', ipa: '/ɪnˈtɜːnl ˌfɜːtəlaɪˈzeɪʃn/', color: '#be123c', stages: [2], descVi: 'Thụ tinh trong cơ quan sinh dục cái ở chim, thú; hiệu quả cao, phôi được bảo vệ tốt.', descEn: 'Fertilisation inside the female tract, as in birds and mammals.' },
  { id: 'embryo', nameVi: 'Phôi phát triển', nameEn: 'Embryo development', ipa: '/ˈembriəʊ/', color: '#ea580c', stages: [3], descVi: 'Hợp tử phân cắt, tạo các lá phôi và cơ quan; phôi sống nhờ lòng đỏ trứng hoặc nhau thai.', descEn: 'The zygote divides and forms organs, fed by yolk or placenta.' },
  { id: 'placenta', nameVi: 'Nhau thai – đẻ con', nameEn: 'Placenta and live birth', ipa: '/pləˈsentə/', color: '#e11d48', stages: [3], descVi: 'Thú đẻ con: phôi trong tử cung nhận dinh dưỡng, oxygen từ mẹ qua nhau thai.', descEn: 'In live-bearing mammals the embryo is fed through the placenta.' },
];

const Scene: ModelDef['Scene'] = ({ t }) => {
  const w = (i: number) => kf(t, [0,1,2,3].map(k => k === i ? 1 : 0));
  return (<group>
    <Damp exact s={w(0)}>
      <Part id="testis"><TestisCutReal p={[-2.55, -.15, 0]} s={.92} /></Part>
      <Part id="ovary"><FemaleOrgansReal p={[2.15, .05, 0]} s={.82} /></Part>
      <SpermReal p={[-2.5, -2.35, .8]} s={.62} />
      <OvumReal p={[2.0, -2.25, .8]} s={.5} />
      <Tag p={[-2.55, 2.55, .8]} tone="sky">ống sinh tinh · mào tinh</Tag>
      <Tag p={[2.15, 2.55, .8]} tone="rose">nang trứng · thể vàng · niêm mạc tử cung</Tag>
      <Label id="testis" p={[-3.55, -2.75, .9]} anchor={[-2.7, -1.2, .7]} />
      <Label id="ovary" p={[3.65, -2.75, .9]} anchor={[2.7, -.8, .7]} />
    </Damp>
    <Damp exact s={w(1)}>
      <Part id="gnrh"><HypothalamusPituitaryGLB scale={.95} offset={[0, 1.95, 0]} rotation={[0, .35, 0]} /></Part>
      <Part id="testis"><TestisCutReal p={[-2.75, -1.15, 0]} s={.62} /></Part>
      <Part id="ovary"><FemaleOrgansReal p={[2.45, -.85, 0]} s={.62} /></Part>
      <Arrow a={[-.45, 1.55, .8]} b={[-2.35, .25, .8]} c="#7c3aed" r={.05} />
      <Arrow a={[.45, 1.55, .8]} b={[2.25, .35, .8]} c="#db2777" r={.05} />
      <Part id="feedback">
        <Arrow a={[-3.25, -.35, .85]} b={[-.85, 1.75, .85]} c="#0d9488" r={.04} />
        <Arrow a={[3.35, -.2, .85]} b={[.85, 1.75, .85]} c="#0d9488" r={.04} />
      </Part>
      <Tag p={[0, 3.0, .9]} tone="rose">GnRH → FSH · LH</Tag>
      <Tag p={[-2.75, .62, .9]} tone="sky">testosterone</Tag>
      <Tag p={[2.45, .78, .9]} tone="rose">estrogen · progesterone</Tag>
      <Label id="gnrh" p={[-2.9, 2.75, .9]} anchor={[-.35, 2.15, .7]} />
      <Label id="fsh_lh" p={[2.9, 2.75, .9]} anchor={[.35, 1.95, .7]} />
      <Label id="feedback" p={[0, -2.85, .9]} anchor={[0, -1.2, .8]} onlySelected />
    </Damp>
    <Damp exact s={w(2)}>
      <Part id="external_fert">
        <group position={[-2.45, .25, -.45]} scale={.42}><WaterTank p={[0, 0, 0]} /></group>
        <RealAnimal id="fish" position={[-2.65, .35, .55]} size={2.4} />
        <RealAnimal id="frog" position={[-2.35, -1.95, .75]} size={1.5} />
        <Granules p={[-1.25, -1.25, .9]} n={80} spread={[.55, .28, .18]} r={.07} c1="#fef3c7" c2="#f59e0b" seed={278} />
        <SpermReal p={[-3.55, -1.0, .95]} s={.55} rot={[0, 0, -.4]} />
      </Part>
      <Part id="internal_fert"><FemaleOrgansReal p={[2.35, .05, 0]} s={.8} /></Part>
      <Tag p={[-2.45, 2.65, .9]} tone="sky">trứng + tinh trùng gặp nhau trong nước</Tag>
      <Tag p={[2.35, 2.65, .9]} tone="rose">thụ tinh trong ống dẫn trứng</Tag>
      <Label id="external_fert" p={[-3.15, -2.8, .9]} anchor={[-2.4, -1.5, .9]} />
      <Label id="internal_fert" p={[3.6, -2.8, .9]} anchor={[2.8, -.8, .7]} />
    </Damp>
    <Damp exact s={w(3)}>
      <Part id="embryo"><EggEmbryoReal p={[-2.45, .05, 0]} s={1.12} /></Part>
      <Part id="placenta"><PlacentaUterusReal p={[2.35, .05, 0]} s={.82} /></Part>
      <Tag p={[-2.45, 2.75, .9]} tone="amber">phôi · lòng đỏ · khoang khí</Tag>
      <Tag p={[2.35, 2.75, .9]} tone="rose">thai · nhau thai · dây rốn</Tag>
      <Label id="embryo" p={[-3.45, -2.8, .9]} anchor={[-2.55, -1.0, .7]} />
      <Label id="placenta" p={[3.6, -2.8, .9]} anchor={[2.7, -.8, .7]} />
    </Damp>
  </group>);
};

const def: ModelDef = {
  id: 'b11_m27_animal_reproduction',
  titleVi: 'Sinh sản ở động vật – hormone, thụ tinh và phôi',
  titleEn: 'Reproduction in Animals – Hormones, Fertilisation and Embryo',
  source: 'SGK Sinh học 11 KNTT – Bài 27',
  parts,
  stages: [
    { titleVi: 'Tuyến sinh dục và giao tử', titleEn: 'Gonads and gametes', descVi: 'Tinh hoàn tạo tinh trùng, testosterone; buồng trứng tạo trứng, estrogen nhờ giảm phân.', descEn: 'Testes make sperm and testosterone; ovaries make eggs and oestrogen.' },
    { titleVi: 'Điều hoà hormone và chu kì', titleEn: 'Hormonal control and cycles', descVi: 'GnRH kích thích tuyến yên tiết FSH, LH; estrogen, progesterone điều khiển chu kì theo điều hoà ngược.', descEn: 'GnRH, FSH, LH, oestrogen and progesterone control cycles by negative feedback.' },
    { titleVi: 'Thụ tinh ngoài và trong', titleEn: 'External and internal fertilisation', descVi: 'Cá, ếch thụ tinh trong nước nhiều trứng; chim, thú thụ tinh trong cơ thể cái hiệu quả cao.', descEn: 'Fish and frogs fertilise in water; birds and mammals fertilise internally.' },
    { titleVi: 'Phôi, đẻ trứng và đẻ con', titleEn: 'Embryo, egg-laying and live birth', descVi: 'Phôi sống nhờ lòng đỏ trứng hoặc nhận dinh dưỡng từ mẹ qua nhau thai ở thú đẻ con.', descEn: 'Embryos feed on yolk or receive nutrients through the placenta.' },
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
