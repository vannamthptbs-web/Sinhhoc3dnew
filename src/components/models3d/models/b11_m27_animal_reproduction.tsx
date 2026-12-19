import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Caps, Damp, kf } from '../engine';
import { OrgBall } from './b11_shared';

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

const Sperm: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <Ball r={0.17} c="#0284c7" />
    <Tube pts={[[-0.14, 0, 0], [-0.55, 0.18, 0], [-0.9, -0.12, 0]]} r={0.035} c="#38bdf8" seg={28} />
  </group>
);

const Egg: React.FC<{ p: [number, number, number]; r?: number }> = ({ p, r = 0.62 }) => (
  <group position={p}>
    <OrgBall r={r} c="#fda4af" o={0.85} s={[1, 1, 0.75]} />
    <Ball p={[0, 0, r * 0.62]} r={r * 0.42} c="#be123c" />
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="testis">
          <OrgBall p={[-2.65, 0.15, 0]} r={0.85} c="#7dd3fc" s={[0.9, 1.25, 0.8]} />
          <Tube pts={[[-2.95, 0.75, 0.55], [-2.45, 0.25, 0.62], [-2.9, -0.35, 0.58], [-2.45, -0.75, 0.5]]} r={0.07} c="#0284c7" seg={48} />
          <Sperm p={[-1.15, 1.35, 0.5]} />
          <Sperm p={[-0.95, 0.45, 0.5]} s={0.9} />
          <Sperm p={[-1.25, -0.5, 0.5]} s={1.1} />
          <Flow path={[[-2.0, 0.65, 0.65], [-1.55, 0.95, 0.65], [-1.25, 1.3, 0.65]]} n={3} c="#0284c7" r={0.06} speed={0.45} />
          <Tag show={stage === 0} p={[-2.65, 2.15, 0]} tone="sky">Con đực: tinh trùng + testosterone</Tag>
          <Tag show={stage === 0} p={[-2.45, -2.05, 0]} tone="slate">Bờm, gạc, giọng trầm: đặc điểm thứ cấp</Tag>
        </Part>
        <Tube pts={[[0.15, -2.4, 0.2], [0.15, 0, 0.2], [0.15, 2.4, 0.2]]} r={0.035} c="#94a3b8" seg={24} />
        <Part id="ovary">
          <OrgBall p={[2.55, 0.25, 0]} r={0.88} c="#f9a8d4" s={[1.25, 0.95, 0.8]} />
          {[[-0.45, 0.3], [0.05, 0.5], [0.5, 0.25], [-0.25, -0.3], [0.35, -0.35]].map(([dx, dy], i) => (
            <Ball key={i} p={[2.55 + dx, 0.25 + dy, 0.62]} r={0.2 + (i % 2) * 0.07} c={i === 1 ? '#be123c' : '#fda4af'} />
          ))}
          <Egg p={[1.05, -1.35, 0.35]} r={0.5} />
          <Arrow a={[1.95, -0.55, 0.55]} b={[1.45, -1.05, 0.55]} c="#db2777" r={0.045} />
          <Tag show={stage === 0} p={[2.55, 2.15, 0]} tone="rose">Con cái: trứng + estrogen</Tag>
          <Tag show={stage === 0} p={[2.35, -2.35, 0]} tone="slate">Nang trứng chín → rụng trứng</Tag>
        </Part>
        <Tag show={stage === 0} p={[-0.85, -2.75, 0]} tone="amber">Giảm phân tạo giao tử (n)</Tag>
      </Damp>

      <Damp exact s={w(1)}>
        <Part id="gnrh">
          <OrgBall p={[0, 2.15, 0.2]} r={0.62} c="#c4b5fd" s={[1.5, 0.85, 0.8]} />
          <Ball p={[0, 2.15, 0.72]} r={0.24} c="#7c3aed" />
          <Tag show={stage === 1} p={[-2.85, 2.55, 0]} tone="slate">Vùng dưới đồi tiết GnRH</Tag>
        </Part>
        <Arrow a={[0, 1.55, 0.55]} b={[0, 1.05, 0.55]} c="#7c3aed" r={0.05} />
        <Part id="fsh_lh">
          <OrgBall p={[0, 0.55, 0.3]} r={0.55} c="#e9d5ff" s={[1.35, 0.9, 0.8]} />
          <Ball p={[-0.28, 0.55, 0.78]} r={0.18} c="#a855f7" />
          <Ball p={[0.28, 0.55, 0.78]} r={0.18} c="#db2777" />
          <Tag show={stage === 1} p={[2.95, 1.35, 0]} tone="slate">Tuyến yên: FSH tạo giao tử · LH rụng trứng</Tag>
        </Part>
        <Arrow a={[-0.55, 0.15, 0.6]} b={[-2.15, -0.85, 0.6]} c="#a855f7" r={0.045} />
        <Arrow a={[0.55, 0.15, 0.6]} b={[2.15, -0.85, 0.6]} c="#a855f7" r={0.045} />
        <Part id="ovary">
          <OrgBall p={[2.75, -1.45, 0.2]} r={0.72} c="#f9a8d4" s={[1.25, 0.95, 0.8]} />
          <Ball p={[2.5, -1.25, 0.78]} r={0.24} c="#be123c" />
          <Tag show={stage === 1} p={[2.75, -2.75, 0]} tone="rose">Buồng trứng: estrogen</Tag>
        </Part>
        <Part id="progesterone">
          <Ball p={[3.15, -1.75, 0.78]} r={0.27} c="#f59e0b" />
          <Flow path={[[2.85, -1.05, 0.85], [2.15, -0.35, 0.85], [1.45, -0.15, 0.8]]} n={3} c="#f59e0b" r={0.06} speed={0.45} />
          <Tag show={stage === 1} p={[0.95, -1.15, 0]} tone="amber">Thể vàng: progesterone giữ niêm mạc tử cung</Tag>
        </Part>
        <OrgBall p={[-2.75, -1.45, 0.2]} r={0.68} c="#7dd3fc" s={[0.9, 1.2, 0.8]} />
        <Tag show={stage === 1} p={[-2.75, -2.75, 0]} tone="sky">Tinh hoàn: testosterone</Tag>
        <Part id="feedback">
          <Flow path={[[-2.35, -0.85, 0.7], [-3.55, 0.35, 0.7], [-3.35, 1.85, 0.7], [-1.25, 2.35, 0.7]]} n={4} c="#64748b" r={0.06} speed={0.4} />
          <Flow path={[[2.35, -0.85, 0.7], [3.6, 0.35, 0.7], [3.4, 1.85, 0.7], [1.25, 2.35, 0.7]]} n={4} c="#64748b" r={0.06} speed={0.4} offset={0.4} />
          <Tag show={stage === 1} p={[-3.15, 0.85, 0]} tone="slate">Hormone tăng → ức chế ngược</Tag>
          <Tag show={stage === 1} p={[0, -2.9, 0]} tone="emerald">Chu kì kinh nguyệt / động dục lặp lại</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(2)}>
        <OrgBall p={[-2.15, -2.35, -0.2]} r={0.7} c="#38bdf8" o={0.55} s={[2.9, 0.85, 0.9]} />
        <Part id="external_fert">
          {/* cá */}
          <group position={[-3.15, 0.85, 0.25]}>
            <OrgBall r={0.55} c="#38bdf8" s={[1.7, 0.8, 0.55]} />
            <OrgBall p={[-1.05, 0, 0]} r={0.42} c="#0284c7" s={[0.75, 1.15, 0.35]} />
            <Ball p={[0.55, 0.16, 0.35]} r={0.11} c="#0f172a" />
            <OrgBall p={[0.05, 0.48, 0.1]} r={0.32} c="#7dd3fc" s={[1.2, 0.55, 0.3]} rot={[0, 0, 0.35]} />
          </group>
          {[[-2.75, -0.55], [-2.25, -0.95], [-1.75, -0.6], [-2.5, -1.4], [-1.95, -1.45]].map(([x, y], i) => (
            <Ball key={i} p={[x, y, 0.55]} r={0.17} c="#fda4af" />
          ))}
          <Sperm p={[-1.15, -0.35, 0.6]} s={0.85} />
          <Sperm p={[-1.35, -1.25, 0.6]} s={0.8} />
          <Tag show={stage === 2} p={[-2.35, 2.35, 0]} tone="sky">Cá, ếch: thụ tinh trong nước</Tag>
          <Tag show={stage === 2} p={[-2.35, -3.05, 0]} tone="slate">Nhiều trứng · sống sót thấp</Tag>
        </Part>
        <Tube pts={[[0.05, -2.4, 0.2], [0.05, 0, 0.2], [0.05, 2.4, 0.2]]} r={0.035} c="#94a3b8" seg={24} />
        <Part id="internal_fert">
          <OrgBall p={[2.35, 0.35, 0]} r={1.05} c="#fda4af" o={0.5} s={[1.25, 1.35, 0.8]} />
          <Egg p={[2.35, 0.35, 0.45]} r={0.58} />
          <Sperm p={[0.95, 1.25, 0.7]} />
          <Sperm p={[1.05, 0.25, 0.7]} s={0.9} />
          <Sperm p={[1.15, -0.75, 0.7]} s={1.05} />
          <Flow path={[[1.25, 0.95, 0.85], [1.75, 0.65, 0.85], [2.05, 0.42, 0.85]]} n={3} c="#0284c7" r={0.065} speed={0.5} />
          <Tag show={stage === 2} p={[2.35, 2.55, 0]} tone="rose">Chim, thú: thụ tinh trong cơ thể cái</Tag>
          <Tag show={stage === 2} p={[2.35, -2.15, 0]} tone="emerald">Hiệu quả cao · ít trứng hơn</Tag>
          <Tag show={stage === 2} p={[2.35, -2.95, 0]} tone="amber">Trinh sinh: trứng không thụ tinh → con (ong)</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(3)}>
        <Part id="embryo">
          {/* trứng chim cắt mở */}
          <OrgBall p={[-2.55, 0.25, 0]} r={1.05} c="#fef3c7" o={0.75} s={[0.95, 1.25, 0.8]} />
          <Ball p={[-2.55, -0.15, 0.62]} r={0.52} c="#f59e0b" />
          <Caps p={[-2.45, 0.62, 0.72]} len={0.72} r={0.24} c="#fda4af" rot={[0, 0, 0.65]} />
          <Ball p={[-2.78, 0.98, 0.78]} r={0.2} c="#fb7185" />
          <Tag show={stage === 3} p={[-2.55, 2.25, 0]} tone="amber">Đẻ trứng: phôi sống nhờ lòng đỏ</Tag>
          <Tag show={stage === 3} p={[-2.55, -1.95, 0]} tone="slate">Ấp trứng giữ ấm, bảo vệ</Tag>
        </Part>
        <Arrow a={[-0.95, 0.25, 0.55]} b={[-0.25, 0.25, 0.55]} c="#ea580c" r={0.05} />
        <Tag show={stage === 3} p={[-0.6, 0.95, 0]} tone="slate">Hợp tử → phân cắt → phôi</Tag>
        <Part id="placenta">
          <OrgBall p={[2.15, 0.15, 0]} r={1.15} c="#f9a8d4" o={0.5} s={[1.15, 1.3, 0.8]} />
          <Caps p={[2.25, 0.1, 0.62]} len={1.05} r={0.38} c="#fda4af" rot={[0, 0, 0.75]} />
          <Ball p={[1.78, 0.72, 0.78]} r={0.3} c="#fb7185" />
          <OrgBall p={[3.05, -0.65, 0.65]} r={0.48} c="#e11d48" s={[1, 1.25, 0.65]} />
          <Tube pts={[[2.45, -0.25, 0.85], [2.8, -0.45, 0.88], [3.0, -0.6, 0.85]]} r={0.055} c="#be123c" seg={28} />
          <Flow path={[[3.0, -0.55, 0.95], [2.7, -0.35, 0.95], [2.45, -0.2, 0.95]]} n={3} c="#fbbf24" r={0.06} speed={0.45} />
          <Tag show={stage === 3} p={[2.25, 2.45, 0]} tone="rose">Đẻ con: phôi trong tử cung</Tag>
          <Tag show={stage === 3} p={[2.35, -2.15, 0]} tone="slate">Nhau thai đưa dinh dưỡng, oxygen từ mẹ</Tag>
        </Part>
        <Tag show={stage === 3} p={[-0.65, -2.75, 0]} tone="emerald">Thụ tinh nhân tạo · cấy phôi · bảo tồn loài quý</Tag>
      </Damp>

      <Label id="testis" p={[-3.65, 1.35, 0.6]} anchor={[-2.7, 0.35, 0.7]} />
      <Label id="ovary" p={[3.65, 1.35, 0.7]} anchor={[2.6, 0.45, 0.8]} onlySelected />
      <Label id="gnrh" p={[0, 3.05, 0.7]} anchor={[0, 2.3, 0.85]} />
      <Label id="fsh_lh" p={[-3.15, -0.15, 0.8]} anchor={[-0.25, 0.6, 0.9]} onlySelected />
      <Label id="progesterone" p={[3.65, -0.15, 0.9]} anchor={[3.15, -1.7, 0.95]} />
      <Label id="feedback" p={[3.55, 2.85, 0.8]} anchor={[3.35, 1.8, 0.85]} onlySelected />
      <Label id="external_fert" p={[-3.65, -2.15, 0.7]} anchor={[-2.35, -0.9, 0.75]} />
      <Label id="internal_fert" p={[3.65, 1.55, 0.85]} anchor={[2.5, 0.55, 0.95]} onlySelected />
      <Label id="embryo" p={[-3.65, 2.95, 0.8]} anchor={[-2.55, 0.55, 0.9]} />
      <Label id="placenta" p={[3.65, -2.85, 0.9]} anchor={[3.05, -0.65, 0.95]} onlySelected />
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
