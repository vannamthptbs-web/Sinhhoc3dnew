import React from 'react';
import { ModelDef, Part, Label, Tag, Arrow, Damp, Bob, kf } from '../engine';
import { RealAnimal } from '../kits/animals-real';
import { Meadow, RealPlant, rng } from '../kits/canh-that';
import { Daisies, CurveArrow } from '../kits/sinh-thai';
import { SeaBlock } from '../kits/sinh-thai2';

/** Bài 21 Sinh 12 – Học thuyết tiến hoá tổng hợp hiện đại. */
const parts: ModelDef['parts'] = [
  { id: 'nguon_bien_di', nameVi: 'Đột biến và biến dị tổ hợp', nameEn: 'Mutation and recombination', ipa: '/mjuːˈteɪʃn ənd riːˌkɒmbɪˈneɪʃn/', color: '#7c3aed', stages: [0], descVi: 'Đột biến tạo allele mới; biến dị tổ hợp tạo tổ hợp gene mới.', descEn: 'Mutation creates alleles; recombination creates genotypes.' },
  { id: 'nhan_to_th', nameVi: 'Các nhân tố tiến hoá', nameEn: 'Evolutionary factors', ipa: '/ˌiːvəˈluːʃənri ˈfæktəz/', color: '#dc2626', stages: [1], descVi: 'Đột biến, di nhập gene, CLTN, phiêu bạt, giao phối không ngẫu nhiên; CLTN định hướng.', descEn: 'Selection is the directional factor.' },
  { id: 'tien_hoa_nho', nameVi: 'Tiến hoá nhỏ trong quần thể', nameEn: 'Microevolution', ipa: '/ˌmaɪkrəʊˌiːvəˈluːʃn/', color: '#0284c7', stages: [2], descVi: 'Tần số allele thay đổi qua thế hệ; quần thể là đơn vị tiến hoá.', descEn: 'Allele frequencies change over generations.' },
  { id: 'cach_li', nameVi: 'Cách li sinh sản – loài mới', nameEn: 'Reproductive isolation', ipa: '/ˌriːprəˈdʌktɪv ˌaɪsəˈleɪʃn/', color: '#16a34a', stages: [3], descVi: 'Cách li trước/sau hợp tử ngăn giao phối, hoàn thành hình thành loài.', descEn: 'Isolation completes speciation.' },
];

const RED = '#d6303f', PINK = '#f29ab4', WHITE = '#ffffff';
/** Chia n điểm cách đều trong hình bầu dục, xáo trộn theo hạt giống cố định */
const spots = (n: number, a: number, b: number, seed: number): [number, number][] => { const o: [number, number][] = []; for (let i = 0; i < n; i++) { const r = Math.sqrt((i + 0.5) / n), t = i * 2.39996; o.push([Math.cos(t) * r * a, Math.sin(t) * r * b]); } const q = rng(seed); for (let i = n - 1; i > 0; i--) { const j = Math.floor(q() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
/** Đám hoa có số bông đỏ, hồng, trắng đúng bằng số truyền vào */
const Patch: React.FC<{ p: [number, number, number]; n: [number, number, number]; w?: number; d?: number; seed: number; r?: number; h?: number; grass?: number; tilt?: number }> = ({ p, n, w = 2, d = 1.7, seed, r = 0.14, h = 0.42, grass = 420, tilt = 0.55 }) => { const s = spots(n[0] + n[1] + n[2], w * 0.42, d * 0.4, seed); return <group position={p} rotation={[tilt, 0, 0]}><Meadow w={w} d={d} grass={grass} len={0.13} seed={seed} />{n[0] > 0 && <Daisies at={s.slice(0, n[0])} c={RED} r={r} h={h} />}{n[1] > 0 && <Daisies at={s.slice(n[0], n[0] + n[1])} c={PINK} r={r} h={h} />}{n[2] > 0 && <Daisies at={s.slice(n[0] + n[1])} c={WHITE} r={r} h={h} />}</group>; };
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* 1. Nguồn biến dị */}
      <Damp exact s={w(0)}>
        <Part id="nguon_bien_di">
          <Patch p={[-3.3, -1.5, 0]} n={[0, 0, 12]} w={3.6} d={2.4} seed={101} r={0.19} h={0.62} tilt={0} /><Daisies p={[-3.2, -1.48, 0.45]} at={[[0, 0]]} c="#8b4fc0" r={0.24} h={0.75} />
          <Meadow p={[1.55, -1.5, 0]} w={2.9} d={2.0} grass={520} len={0.12} seed={102} /><Daisies p={[0.85, -1.48, 0.1]} at={[[0, 0]]} c={RED} r={0.27} h={1.25} /><Daisies p={[2.2, -1.48, 0.1]} at={[[0, 0]]} c={WHITE} r={0.27} h={0.55} />
          <Arrow a={[3.05, -0.9, 0.4]} b={[3.45, -0.9, 0.4]} c="#2f7d4f" r={0.04} />
          <Meadow p={[4.6, -1.5, 0]} w={2.2} d={2.0} grass={420} len={0.12} seed={103} /><Daisies p={[4.6, -1.48, 0.1]} at={[[-0.75, 0]]} c={RED} r={0.2} h={1.15} /><Daisies p={[4.6, -1.48, 0.1]} at={[[-0.25, 0.1]]} c={RED} r={0.2} h={0.5} /><Daisies p={[4.6, -1.48, 0.1]} at={[[0.25, 0]]} c={WHITE} r={0.2} h={1.15} /><Daisies p={[4.6, -1.48, 0.1]} at={[[0.75, 0.1]]} c={WHITE} r={0.2} h={0.5} />
        </Part>
        <Tag show={stage === 0} p={[-3.3, 0.35, 0]} tone="rose">Đột biến: xuất hiện allele mới</Tag><Tag show={stage === 0} p={[3.0, 0.75, 0]} tone="sky">Biến dị tổ hợp: giao phối trộn các allele có sẵn</Tag>
        <Tag show={stage === 0} p={[1.5, -2.6, 0.6]} tone="slate">Cao, đỏ × thấp, trắng</Tag><Tag show={stage === 0} p={[4.4, -2.6, 0.6]} tone="emerald">F₂ có thêm kiểu mới</Tag><Tag show={stage === 0} p={[-3.0, -2.75, 0.6]} tone="slate">Thường biến không phải nguyên liệu tiến hoá</Tag>
      </Damp>

      {/* 2. Nhân tố tiến hoá */}
      <Damp exact s={w(1)}>
        <Part id="nhan_to_th">
          <Patch p={[-4.35, -1.2, 0]} n={[9, 0, 1]} seed={91} /><Patch p={[-2.15, -1.2, 0]} n={[8, 0, 2]} seed={92} /><Patch p={[0.05, -1.2, 0]} n={[9, 0, 1]} seed={93} /><Patch p={[2.25, -1.2, 0]} n={[0, 0, 4]} seed={94} /><Patch p={[4.45, -1.2, 0]} n={[5, 0, 5]} seed={95} />
          <Bob amp={0.05}><RealAnimal id="bee" size={0.5} position={[-2.0, -0.2, 0.5]} rotation={[0.2, 0.3, 0]} ground={false} /></Bob><CurveArrow pts={[[-3.4, 0.25, 0.4], [-2.9, 0.4, 0.4], [-2.35, 0.05, 0.4]]} c="#3b82b0" r={0.032} />
          <RealAnimal id="snail" size={0.6} position={[0.45, -1.15, 0.5]} rotation={[0, 2.6, 0]} />
        </Part>
        <Tag rongHep={62} show={stage === 1} p={[-4.35, 0.45, 0]} tone="slate">Đột biến</Tag><Tag rongHep={62} show={stage === 1} p={[-2.15, 0.75, 0]} tone="sky">Di nhập gene</Tag><Tag rongHep={62} show={stage === 1} p={[0.05, 0.45, 0]} tone="emerald">Chọn lọc tự nhiên</Tag><Tag rongHep={62} show={stage === 1} p={[2.25, 0.45, 0]} tone="rose">Phiêu bạt di truyền</Tag><Tag rongHep={62} show={stage === 1} p={[4.45, 0.85, 0]} tone="amber">Giao phối không ngẫu nhiên</Tag>
        <Tag show={stage === 1} p={[0, 1.75, 0]} tone="emerald">Chỉ chọn lọc tự nhiên làm tần số allele đổi theo một hướng xác định</Tag>
        <Tag show={stage === 1} p={[0, -2.6, 0.6]} tone="slate">Quần thể là đơn vị tiến hoá, không phải cá thể</Tag>
      </Damp>

      {/* 3. Tiến hoá nhỏ */}
      <Damp exact s={w(2)}>
        <Part id="tien_hoa_nho">
          <Patch p={[-3.55, -1.2, 0]} n={[2, 0, 18]} w={3.1} d={2.9} seed={111} r={0.17} h={0.5} /><Patch p={[0, -1.2, 0]} n={[10, 0, 10]} w={3.1} d={2.9} seed={112} r={0.17} h={0.5} /><Patch p={[3.55, -1.2, 0]} n={[18, 0, 2]} w={3.1} d={2.9} seed={113} r={0.17} h={0.5} />
          <Arrow a={[-1.95, -0.6, 0.6]} b={[-1.6, -0.6, 0.6]} c="#2f7d4f" r={0.045} /><Arrow a={[1.6, -0.6, 0.6]} b={[1.95, -0.6, 0.6]} c="#2f7d4f" r={0.045} />
        </Part>
        <Tag show={stage === 2} p={[-3.55, 0.35, 0]} tone="slate">Ban đầu: cây hoa đỏ 2/20</Tag><Tag show={stage === 2} p={[0, 0.35, 0]} tone="amber">Nhiều thế hệ sau: 10/20</Tag><Tag show={stage === 2} p={[3.55, 0.35, 0]} tone="rose">Về sau nữa: 18/20</Tag>
        <Tag show={stage === 2} p={[0, 1.6, 0]} tone="sky">Tiến hoá nhỏ: tần số allele của quần thể thay đổi qua các thế hệ</Tag>
      </Damp>

      {/* 4. Cách li sinh sản */}
      <Damp exact s={w(3)}>
        <Part id="cach_li">
          <Meadow p={[-3.35, -1.7, 0]} w={4.1} d={3.4} grass={900} len={0.18} seed={115} /><RealPlant id="bush" h={1.2} p={[-4.6, -1.7, -0.8]} /><RealAnimal id="frog" size={1.35} position={[-3.7, -1.7, 0.6]} rotation={[0, -0.7, 0]} /><RealAnimal id="frog" size={1.05} position={[-2.35, -1.7, 0.1]} rotation={[0, -1.9, 0]} />
          <SeaBlock p={[0, -1.72, 0]} w={2.5} d={3.2} h={0.55} />
          <Meadow p={[3.35, -1.7, 0]} w={4.1} d={3.4} grass={900} len={0.18} dry seed={116} /><RealPlant id="pine" h={1.8} p={[4.6, -1.7, -0.9]} /><RealAnimal id="frog" size={1.35} position={[3.0, -1.7, 0.6]} rotation={[0, -0.9, 0]} tint="#c98a4a" /><RealAnimal id="frog" size={1.05} position={[4.35, -1.7, 0.3]} rotation={[0, -1.9, 0]} tint="#c98a4a" />
        </Part>
        <Tag show={stage === 3} p={[-3.35, 0.45, 0]} tone="emerald">Quần thể A: sinh sản đầu mùa mưa</Tag><Tag show={stage === 3} p={[3.35, 0.65, 0]} tone="amber">Quần thể B: sinh sản cuối mùa mưa</Tag><Tag show={stage === 3} p={[0, -0.85, 0.9]} tone="sky">Cách li địa lí</Tag>
        <Tag show={stage === 3} p={[0, 1.7, 0]} tone="rose">Dù gặp lại cũng không giao phối: cách li sinh sản, loài mới hình thành</Tag><Tag show={stage === 3} p={[0, -2.95, 0.8]} tone="slate">Ví dụ minh hoạ</Tag>
      </Damp>
      <Label id="nguon_bien_di" p={[-0.7, 1.7, 0.4]} anchor={[-3.0, -0.6, 0.5]} onlySelected /><Label id="nhan_to_th" p={[-4.0, 2.5, 0.4]} anchor={[-4.2, -0.4, 0.3]} onlySelected /><Label id="tien_hoa_nho" p={[3.8, 1.5, 0.4]} anchor={[3.5, -0.4, 0.4]} onlySelected /><Label id="cach_li" p={[-3.8, 1.4, 0.4]} anchor={[-3.5, -0.9, 0.6]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m21_modern_synthesis', titleVi: 'Học thuyết tiến hoá tổng hợp hiện đại', titleEn: 'The Modern Synthesis of Evolution',
  source: 'SGK Sinh học 12 KNTT – Bài 21', parts,
  stages: [
    { titleVi: 'Nguồn biến dị di truyền', titleEn: 'Genetic variation', descVi: 'Đột biến và biến dị tổ hợp là nguyên liệu tiến hoá.', descEn: 'Mutation and recombination supply variation.' },
    { titleVi: 'Nhân tố tiến hoá', titleEn: 'Evolutionary factors', descVi: 'CLTN định hướng, các nhân tố khác tạo/ngẫu nhiên hoá biến dị.', descEn: 'Selection directs evolution.' },
    { titleVi: 'Tiến hoá nhỏ', titleEn: 'Microevolution', descVi: 'Tần số allele quần thể thay đổi qua thế hệ.', descEn: 'Allele frequencies change.' },
    { titleVi: 'Cách li và loài mới', titleEn: 'Isolation and speciation', descVi: 'Cách li sinh sản hoàn thành hình thành loài.', descEn: 'Reproductive isolation completes speciation.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
