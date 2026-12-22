import React from 'react';
import { ModelDef, Part, Label, Tube, Flow, Tag, Arrow, Damp, kf } from '../engine';
import { DiagramSheet, SpermReal, OvumReal, Granules, CellCut } from '../kits/c4';
import { HypothalamusPituitaryGLB } from '../kits/c1c';
import { WaterTank } from '../kits/c1b';

const parts: ModelDef['parts'] = [
  { id: 'testis', nameVi: 'Tinh hoàn – testosterone', nameEn: 'Testis and testosterone', ipa: '/teˈstɒstəroʊn/', color: '#0284c7', stages: [0], descVi: 'Tạo tinh trùng và tiết testosterone kích thích tạo tinh trùng, đặc điểm sinh dục thứ cấp ở con đực.', descEn: 'Produces sperm and testosterone in males.' },
  { id: 'ovary', nameVi: 'Buồng trứng – estrogen', nameEn: 'Ovary and oestrogen', ipa: '/ˈiːstrədʒən/', color: '#db2777', stages: [0, 1], descVi: 'Tạo trứng, tiết estrogen phát triển niêm mạc tử cung và đặc điểm sinh dục thứ cấp ở con cái.', descEn: 'Produces eggs and oestrogen in females.' },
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
      <Part id="testis"><DiagramSheet kind="male" p={[-2.45, .15, 0]} s={1.08} /></Part>
      <Part id="ovary"><DiagramSheet kind="female" p={[2.45, .15, 0]} s={1.08} /></Part>
      <SpermReal p={[-.55, -2.15, .7]} s={.75} />
      <OvumReal p={[.85, -2.05, .7]} s={.62} />
      <Tag p={[0, 2.85, .7]} tone="slate">sơ đồ mặt cắt SGK — không cơ thể trần</Tag>
      <Label id="testis" p={[-3.4, -2.5, .8]} anchor={[-2.9, -1.1, .5]} />
      <Label id="ovary" p={[3.5, -2.5, .8]} anchor={[2.9, -.7, .5]} />
    </Damp>
    <Damp exact s={w(1)}>
      <Part id="gnrh"><HypothalamusPituitaryGLB scale={.95} offset={[-2.7, 1.15, 0]} rotation={[0, .35, 0]} /></Part>
      <Part id="fsh_lh"><DiagramSheet kind="cycle" p={[1.85, .1, 0]} s={1.12} /></Part>
      <Flow path={[[-1.7, 1.15, .7], [-.7, 1.5, .8], [.35, 1.35, .7]]} n={10} r={.05} c="#db2777" />
      <Part id="feedback">
        <Arrow a={[.4, -.9, .7]} b={[-1.5, .35, .7]} c="#0d9488" r={.045} />
        <Tag p={[-2.35, -1.65, .8]} tone="emerald">điều hoà ngược âm</Tag>
      </Part>
      <Label id="gnrh" p={[-3.2, 2.85, .8]} anchor={[-2.75, 1.7, .5]} />
      <Label id="fsh_lh" p={[3.6, 2.75, .8]} anchor={[2.2, 1.5, .5]} />
      <Label id="progesterone" p={[3.6, -2.4, .8]} anchor={[2.7, -.9, .5]} onlySelected />
      <Label id="feedback" p={[-3.3, -2.55, .8]} anchor={[-1.9, -.4, .7]} onlySelected />
    </Damp>
    <Damp exact s={w(2)}>
      <Part id="external_fert">
        <WaterTank p={[-2.35, -.15, -.5]} />
        <Granules p={[-2.5, -.75, .65]} n={110} spread={[1.25, .5, .3]} r={.075} c1="#fef3c7" c2="#f59e0b" seed={17} />
        <SpermReal p={[-3.5, .85, .8]} s={.7} rot={[0, 0, -.5]} />
        <SpermReal p={[-1.35, 1.05, .8]} s={.65} rot={[0, 0, -2.4]} />
        <Tag p={[-2.4, 2.35, .8]} tone="sky">thụ tinh ngoài: trong nước, nhiều trứng</Tag>
      </Part>
      <Part id="internal_fert">
        <DiagramSheet kind="female" p={[2.65, -.1, 0]} s={.98} />
        <Tag p={[2.65, 2.35, .8]} tone="rose">thụ tinh trong: hiệu quả cao</Tag>
      </Part>
      <Label id="external_fert" p={[-2.7, -2.75, .8]} anchor={[-2.5, -.8, .8]} />
      <Label id="internal_fert" p={[3.5, -2.55, .8]} anchor={[2.8, -.6, .5]} onlySelected />
    </Damp>
    <Damp exact s={w(3)}>
      <Part id="embryo"><DiagramSheet kind="egg" p={[-2.45, .1, 0]} s={1.08} /></Part>
      <Part id="placenta"><DiagramSheet kind="placenta" p={[2.45, .1, 0]} s={1.08} /></Part>
      <CellCut p={[0, -2.2, .6]} s={.62} />
      <Tag p={[0, 2.85, .7]} tone="slate">đẻ trứng: lòng đỏ · đẻ con: nhau thai</Tag>
      <Label id="embryo" p={[-3.4, -2.55, .8]} anchor={[-2.6, -.7, .5]} />
      <Label id="placenta" p={[3.5, -2.55, .8]} anchor={[2.6, -.5, .5]} onlySelected />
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
