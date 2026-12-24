import React from 'react';
import { ModelDef, Part, Label, Tag, Damp, kf } from '../engine';
import { RealAnimal } from '../kits/animals-real';
import { rng } from '../kits/canh-that';
import { CurveArrow } from '../kits/sinh-thai';
import { WaterTank } from '../kits/phat-trien';
import { VertEmbryo } from '../kits/tien-hoa';
import { Sperm, Ovum, TestisCut, OvaryCut, WombCut } from '../kits/nang-cap';
import { EggCut } from '../kits/phat-trien';
import { HypothalamusPituitaryGLB } from '../kits/c1c';
import { FemaleOrgansReal } from '../kits/c4b';

const parts: ModelDef['parts'] = [
  { id: 'testis', nameVi: 'Tinh hoàn – testosterone', nameEn: 'Testis and testosterone', ipa: '/ˈtestɪs ənd teˈstɒstərəʊn/', color: '#0284c7', stages: [0, 1], descVi: 'Tạo tinh trùng và tiết testosterone kích thích tạo tinh trùng, đặc điểm sinh dục thứ cấp ở con đực.', descEn: 'Produces sperm and testosterone in males.' },
  { id: 'ovary', nameVi: 'Buồng trứng – estrogen', nameEn: 'Ovary and oestrogen', ipa: '/ˈəʊvəri ənd ˈiːstrədʒən/', color: '#db2777', stages: [0, 1, 2], descVi: 'Tạo trứng, tiết estrogen phát triển niêm mạc tử cung và đặc điểm sinh dục thứ cấp ở con cái.', descEn: 'Produces eggs and oestrogen in females.' },
  { id: 'gnrh', nameVi: 'GnRH vùng dưới đồi', nameEn: 'GnRH from hypothalamus', ipa: '/ˌdʒiː en ɑː ˈeɪtʃ frɒm ˌhaɪpəʊˈθæləməs/', color: '#7c3aed', stages: [1], descVi: 'Vùng dưới đồi tiết GnRH kích thích tuyến yên tiết FSH và LH điều hoà tuyến sinh dục.', descEn: 'The hypothalamus releases GnRH to stimulate the pituitary.' },
  { id: 'fsh_lh', nameVi: 'FSH và LH tuyến yên', nameEn: 'FSH and LH from pituitary', ipa: '/ˌef es ˈeɪtʃ ənd ˌel ˈeɪtʃ frɒm pɪˈtjuːɪtəri/', color: '#a855f7', stages: [1], descVi: 'FSH kích thích tạo giao tử; LH kích thích tiết hormone sinh dục và gây rụng trứng.', descEn: 'FSH promotes gamete production; LH triggers ovulation.' },
  { id: 'progesterone', nameVi: 'Thể vàng – progesterone', nameEn: 'Corpus luteum and progesterone', ipa: '/ˈkɔːpəs luːˈtiːəm ənd prəˈdʒestərəʊn/', color: '#f59e0b', stages: [1], descVi: 'Sau rụng trứng thể vàng tiết progesterone duy trì niêm mạc tử cung cho phôi làm tổ.', descEn: 'The corpus luteum secretes progesterone to maintain the uterus.' },
  { id: 'feedback', nameVi: 'Điều hoà ngược', nameEn: 'Negative feedback', ipa: '/ˈneɡətɪv ˈfiːdbæk/', color: '#64748b', stages: [1], descVi: 'Hormone sinh dục tăng cao ức chế vùng dưới đồi và tuyến yên, giữ cân bằng hormone.', descEn: 'High sex hormones inhibit the hypothalamus and pituitary.' },
  { id: 'external_fert', nameVi: 'Thụ tinh ngoài', nameEn: 'External fertilisation', ipa: '/ɪkˈstɜːnl ˌfɜːtəlaɪˈzeɪʃn/', color: '#0ea5e9', stages: [2], descVi: 'Trứng và tinh trùng kết hợp trong nước ở cá, ếch; nhiều trứng, tỉ lệ sống sót thấp.', descEn: 'Eggs and sperm meet in water, as in fish and frogs.' },
  { id: 'internal_fert', nameVi: 'Thụ tinh trong', nameEn: 'Internal fertilisation', ipa: '/ɪnˈtɜːnl ˌfɜːtəlaɪˈzeɪʃn/', color: '#be123c', stages: [2], descVi: 'Thụ tinh trong cơ quan sinh dục cái ở chim, thú; hiệu quả cao, phôi được bảo vệ tốt.', descEn: 'Fertilisation inside the female tract, as in birds and mammals.' },
  { id: 'embryo', nameVi: 'Phôi phát triển', nameEn: 'Embryo development', ipa: '/ˈembriəʊ dɪˈveləpmənt/', color: '#ea580c', stages: [3], descVi: 'Hợp tử phân cắt, tạo các lá phôi và cơ quan; phôi sống nhờ lòng đỏ trứng hoặc nhau thai.', descEn: 'The zygote divides and forms organs, fed by yolk or placenta.' },
  { id: 'placenta', nameVi: 'Nhau thai – đẻ con', nameEn: 'Placenta and live birth', ipa: '/pləˈsentə ənd ˈlaɪv bɜːθ/', color: '#e11d48', stages: [3], descVi: 'Thú đẻ con: phôi trong tử cung nhận dinh dưỡng, oxygen từ mẹ qua nhau thai.', descEn: 'In live-bearing mammals the embryo is fed through the placenta.' },
];

/** Trứng cá trong suốt, có giọt lòng đỏ, dính thành đám dưới đáy */
const FishEggs: React.FC<{ p: [number, number, number] }> = ({ p }) => { const q = rng(6), a = Array.from({ length: 90 }, () => [(q() - 0.5) * 1.7, q() * q() * 0.24, (q() - 0.5) * 0.6]); return <group position={p}>{a.map((e, i) => <group key={i} position={[e[0], e[1], e[2]]}><mesh renderOrder={3}><sphereGeometry args={[0.062, 18, 14]} /><meshPhysicalMaterial color="#f6e3b4" transparent opacity={0.5} roughness={0.08} clearcoat={1} depthWrite={false} /></mesh><mesh position={[0.012, -0.01, 0.012]}><sphereGeometry args={[0.032, 12, 9]} /><meshPhysicalMaterial color="#e08a2c" roughness={0.3} clearcoat={0.6} /></mesh></group>)}</group>; };
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="testis"><TestisCut p={[-3.05, 0.1, 0]} s={1.25} rot={[0, 0.2, 0]} /></Part>
        <Part id="ovary"><OvaryCut p={[2.35, 1.05, 0]} s={1.35} rot={[0, -0.15, 0]} /><FemaleOrgansReal p={[2.4, -1.5, 0]} s={0.5} follicles={false} /></Part>
        <Sperm p={[-0.55, -1.65, 0.6]} s={0.62} rot={[0, 0, 0.12]} /><Ovum p={[4.6, -1.35, 0.4]} s={0.52} />
        <Tag show={stage === 0} p={[-4.55, -1.55, 0.8]} tone="sky">Ống sinh tinh cuộn trong các ngăn</Tag><Tag show={stage === 0} p={[-3.0, 2.35, 0.8]} tone="sky">Mào tinh ôm phía ngoài</Tag><Tag show={stage === 0} p={[1.0, 2.55, 0.8]} tone="rose">Nang trứng lớn dần đến nang chín</Tag><Tag show={stage === 0} p={[4.5, 0.4, 0.8]} tone="amber">Thể vàng</Tag><Tag show={stage === 0} p={[2.4, -2.65, 0.8]} tone="rose">Tử cung, ống dẫn trứng</Tag><Tag show={stage === 0} p={[-0.5, -2.35, 0.8]} tone="slate">Tinh trùng</Tag><Tag show={stage === 0} p={[4.7, -2.15, 0.8]} tone="slate">Trứng</Tag>
        <Label id="testis" p={[-4.6, 1.6, 0.9]} anchor={[-3.4, 0.6, 0.4]} /><Label id="ovary" p={[4.55, 2.1, 0.9]} anchor={[2.9, 1.4, 0.5]} />
      </Damp>
      <Damp exact s={w(1)}>
        <Part id="gnrh"><HypothalamusPituitaryGLB scale={0.95} offset={[0, 1.75, 0]} rotation={[0, 0.35, 0]} /></Part>
        <Part id="testis"><TestisCut p={[-3.4, -1.0, 0]} s={0.85} /></Part><Part id="ovary"><OvaryCut p={[3.3, -1.0, 0]} s={1.05} /></Part>
        <CurveArrow pts={[[-0.75, 1.65, 0.3], [-2.2, 1.35, 0.3], [-3.0, 0.45, 0.3]]} c="#5b6fb5" r={0.04} /><CurveArrow pts={[[0.75, 1.65, 0.3], [2.2, 1.35, 0.3], [3.0, 0.2, 0.3]]} c="#5b6fb5" r={0.04} />
        <Part id="feedback"><CurveArrow pts={[[-2.3, -1.2, 0.3], [-0.95, -0.7, 0.3], [-0.3, 0.75, 0.3]]} c="#c2503f" r={0.035} /><CurveArrow pts={[[1.95, -1.2, 0.3], [0.95, -0.7, 0.3], [0.3, 0.75, 0.3]]} c="#c2503f" r={0.035} /></Part>
        <Tag show={stage === 1} p={[-2.75, 1.75, 0.8]} tone="sky">FSH, LH</Tag><Tag show={stage === 1} p={[2.75, 1.75, 0.8]} tone="sky">FSH, LH</Tag><Tag show={stage === 1} p={[-1.15, -1.55, 0.8]} tone="rose">Testosterone</Tag><Tag show={stage === 1} p={[1.0, -1.95, 0.8]} tone="rose">Estrogen, progesterone</Tag><Tag show={stage === 1} p={[0, -2.75, 0.8]} tone="slate">Mũi tên đỏ: hormone sinh dục tăng cao thì ức chế ngược lên trên</Tag>
        <Label id="gnrh" p={[-2.6, 2.9, 0.9]} anchor={[-0.3, 2.15, 0.4]} /><Label id="fsh_lh" p={[2.6, 2.9, 0.9]} anchor={[0.3, 1.35, 0.4]} /><Label id="progesterone" p={[4.6, 0.6, 0.9]} anchor={[3.95, -1.3, 0.5]} /><Label id="feedback" p={[0, 0.2, 0.9]} anchor={[0.4, 0.4, 0.3]} onlySelected />
      </Damp>
      <Damp exact s={w(2)}>
        <Part id="external_fert"><WaterTank p={[-2.7, -1.55, 0]} w={4.6} h={2.9} d={1.9} level={0.86} /><RealAnimal id="fish" size={2.1} position={[-3.2, -0.05, 0.2]} rotation={[0, 0.1, 0]} /><RealAnimal id="fish" size={1.8} position={[-1.9, 0.35, -0.35]} rotation={[0, -0.15, 0]} />
          <FishEggs p={[-2.9, -1.22, 0.72]} /><Sperm p={[-1.6, -0.75, 0.5]} s={0.24} rot={[0, 0, 0.6 + Math.PI]} /><Sperm p={[-1.95, -0.5, 0.55]} s={0.22} rot={[0, 0, 0.4 + Math.PI]} /><Sperm p={[-1.25, -1.0, 0.5]} s={0.22} rot={[0, 0, 0.2 + Math.PI]} /></Part>
        <Part id="internal_fert"><FemaleOrgansReal p={[2.6, -0.55, 0]} s={0.82} follicles={false} /><Ovum p={[3.95, 1.5, 0.4]} s={0.5} /><Sperm p={[2.75, 1.45, 0.45]} s={0.36} /><Sperm p={[2.95, 1.95, 0.4]} s={0.32} rot={[0, 0, -0.45]} /><Sperm p={[2.95, 0.95, 0.4]} s={0.32} rot={[0, 0, 0.45]} /></Part>
        <Tag show={stage === 2} p={[-2.7, 1.75, 0.8]} tone="sky">Cá đẻ trứng và phóng tinh trùng ra nước</Tag><Tag show={stage === 2} p={[-2.7, -2.25, 0.8]} tone="slate">Nhiều trứng, tỉ lệ sống sót thấp</Tag><Tag show={stage === 2} p={[3.3, 2.65, 0.8]} tone="rose">Tinh trùng gặp trứng trong ống dẫn trứng</Tag><Tag show={stage === 2} p={[2.6, -2.25, 0.8]} tone="slate">Ít trứng, phôi được bảo vệ</Tag>
        <Label id="external_fert" p={[-4.5, 2.6, 0.9]} anchor={[-3.0, -1.0, 0.6]} /><Label id="internal_fert" p={[4.9, 0.1, 0.9]} anchor={[4.0, 1.2, 0.6]} />
      </Damp>
      <Damp exact s={w(3)}>
        <Part id="embryo"><EggCut p={[-2.7, 0.1, 0]} s={1.35} embryo={1} /></Part><Part id="placenta"><WombCut p={[2.6, 0.3, 0]} s={1.35}><VertEmbryo p={[0.05, -0.28, 0.1]} s={0.56} kind="human" /></WombCut></Part>
        <Tag show={stage === 3} p={[-2.7, 2.6, 0.8]} tone="amber">Trứng gà: phôi lấy chất dinh dưỡng từ lòng đỏ</Tag><Tag show={stage === 3} p={[2.6, 2.95, 0.8]} tone="rose">Nhau thai bám thành tử cung</Tag><Tag show={stage === 3} p={[4.95, 0.55, 0.8]} tone="slate">Dây rốn</Tag><Tag show={stage === 3} p={[4.95, -0.4, 0.8]} tone="sky">Túi ối</Tag><Tag show={stage === 3} p={[2.6, -2.75, 0.8]} tone="slate">Phôi người giai đoạn sớm, vẽ phóng to</Tag>
        <Label id="embryo" p={[-4.6, -1.9, 0.9]} anchor={[-2.8, -0.1, 0.8]} /><Label id="placenta" p={[0.35, 1.9, 0.9]} anchor={[2.2, 1.6, 0.5]} />
      </Damp>
    </group>
  );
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
