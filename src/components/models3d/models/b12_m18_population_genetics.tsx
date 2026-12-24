import React from 'react';
import { ModelDef, Part, Label, Tag, Damp, Bob, kf } from '../engine';
import { RealAnimal } from '../kits/animals-real';
import { Meadow, rng } from '../kits/canh-that';
import { Board, Daisies, CurveArrow, word } from '../kits/sinh-thai';

/** Bài 18 Sinh 12 – Di truyền quần thể, Hardy–Weinberg. */
const parts: ModelDef['parts'] = [
  { id: 'von_gene', nameVi: 'Vốn gene của quần thể', nameEn: 'Gene pool', ipa: '/dʒiːn puːl/', color: '#0284c7', stages: [0], descVi: 'Toàn bộ allele A, a của quần thể; tần số p, q với p + q = 1.', descEn: 'All alleles in the population; p + q = 1.' },
  { id: 'hardy', nameVi: 'Cân bằng Hardy–Weinberg', nameEn: 'Hardy–Weinberg equilibrium', ipa: '/ˈhɑːdi ˈwaɪnbɜːɡ/', color: '#16a34a', stages: [1], descVi: 'p²AA + 2pqAa + q²aa = 1 khi quần thể lớn, giao phối ngẫu nhiên, không nhân tố lệch.', descEn: 'p² + 2pq + q² = 1 at equilibrium.' },
  { id: 'nhan_to', nameVi: 'Nhân tố làm lệch cân bằng', nameEn: 'Factors changing frequencies', ipa: '/ˈfæktəz ˈtʃeɪndʒɪŋ ˈfriːkwənsiz/', color: '#dc2626', stages: [2], descVi: 'Đột biến, di nhập gene, CLTN, phiêu bạt đổi tần số allele; giao phối gần tăng đồng hợp.', descEn: 'Mutation, gene flow, selection and drift change allele frequencies.' },
  { id: 'y_nghia', nameVi: 'Ý nghĩa: người mang gene bệnh', nameEn: 'Carrier frequency', ipa: '/ˈkæriə ˈfriːkwənsi/', color: '#f59e0b', stages: [3], descVi: 'Ước tính tần số allele bệnh và người mang gene dị hợp 2pq trong quần thể người.', descEn: 'Estimate disease allele and carrier frequencies.' },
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
      {/* 1. Vốn gene: 100 cây đếm được */}
      <Damp exact s={w(0)}>
        <Part id="von_gene"><group position={[0, -0.7, 0]} rotation={[0.72, 0, 0]}><Patch p={[0, 0, 0]} n={[36, 48, 16]} w={9.6} d={5.2} seed={90} r={0.17} h={0.4} grass={2300} tilt={0} /></group></Part>
        <Tag show={stage === 0} p={[-3.3, 1.75, 0]} tone="rose">Hoa đỏ AA: 36 cây</Tag><Tag show={stage === 0} p={[0, 1.75, 0]} tone="slate">Hoa hồng Aa: 48 cây</Tag><Tag show={stage === 0} p={[3.3, 1.75, 0]} tone="sky">Hoa trắng aa: 16 cây</Tag>
        <Tag show={stage === 0} p={[-2.3, -2.9, 0.8]} tone="emerald">p(A) = (36 × 2 + 48) / 200 = 0,6</Tag><Tag show={stage === 0} p={[2.3, -2.9, 0.8]} tone="amber">q(a) = (16 × 2 + 48) / 200 = 0,4</Tag>
        <Tag show={stage === 0} p={[0, 2.4, 0]} tone="slate">Quần thể ví dụ 100 cây, trội không hoàn toàn</Tag>
      </Damp>

      {/* 2. Hardy – Weinberg: diện tích ô vẽ đúng tỉ lệ */}
      <Damp exact s={w(1)}>
        <Part id="hardy">
          <Board p={[-1.9, 0.2, 0]} w={5.4} h={4.9} k="b18-hw" draw={(x, W, He) => {
            const S = 1020, L = 380, T = 300, p = 0.6, a = S * p, b = S * (1 - p); word(x, 'GIAO PHỐI NGẪU NHIÊN', W / 2, 90, '#14303f', 62, 700);
            ([[L, T, a, a, '#d6303f', '#ffffff', 'AA', 'p² = 0,36'], [L + a, T, b, a, '#f29ab4', '#4a1524', 'Aa', 'pq = 0,24'], [L, T + a, a, b, '#f29ab4', '#4a1524', 'Aa', 'pq = 0,24'], [L + a, T + a, b, b, '#fbfbf7', '#1e293b', 'aa', 'q² = 0,16']] as [number, number, number, number, string, string, string, string][]).forEach(([X, Y, w0, h0, c, f, n, v]) => { x.fillStyle = c; x.fillRect(X, Y, w0, h0); x.strokeStyle = '#1e293b'; x.lineWidth = 6; x.strokeRect(X, Y, w0, h0); word(x, n, X + w0 / 2, Y + h0 / 2 - 14, f, 88, 700); word(x, v, X + w0 / 2, Y + h0 / 2 + 66, f, 56, 600); });
            word(x, 'Giao tử cái', L + S / 2, 168, '#475569', 50, 600); word(x, 'A (p = 0,6)', L + a / 2, 260, '#8f1f2b', 56, 700); word(x, 'a (q = 0,4)', L + a + b / 2, 260, '#475569', 56, 700);
            word(x, 'A', L - 70, T + a / 2, '#8f1f2b', 74, 700); word(x, 'p = 0,6', L - 150, T + a / 2 + 66, '#8f1f2b', 46, 600); word(x, 'a', L - 70, T + a + b / 2, '#475569', 74, 700); word(x, 'q = 0,4', L - 150, T + a + b / 2 + 66, '#475569', 46, 600);
          }} />
          <Patch p={[3.25, 0.75, 0]} n={[9, 0, 0]} w={2.4} d={1.6} seed={96} /><Patch p={[3.25, -0.75, 0]} n={[0, 12, 0]} w={2.4} d={1.6} seed={97} /><Patch p={[3.25, -2.25, 0]} n={[0, 0, 4]} w={2.4} d={1.6} seed={98} />
        </Part>
        <Tag show={stage === 1} p={[3.3, 1.6, 0.4]} tone="rose">AA: 36%</Tag><Tag show={stage === 1} p={[3.3, 0.15, 0.4]} tone="slate">Aa: 2pq = 48%</Tag><Tag show={stage === 1} p={[3.3, -1.35, 0.4]} tone="sky">aa: 16%</Tag>
        <Tag show={stage === 1} p={[-1.9, -2.8, 0.4]} tone="emerald">p² + 2pq + q² = 1, giữ nguyên qua các thế hệ</Tag>
      </Damp>

      {/* 3. Năm nhân tố */}
      <Damp exact s={w(2)}>
        <Part id="nhan_to">
          <Patch p={[-4.35, -1.2, 0]} n={[9, 0, 1]} seed={91} /><Patch p={[-2.15, -1.2, 0]} n={[8, 0, 2]} seed={92} /><Patch p={[0.05, -1.2, 0]} n={[9, 0, 1]} seed={93} /><Patch p={[2.25, -1.2, 0]} n={[0, 0, 4]} seed={94} /><Patch p={[4.45, -1.2, 0]} n={[5, 0, 5]} seed={95} />
          <Bob amp={0.05}><RealAnimal id="bee" size={0.5} position={[-2.0, -0.2, 0.5]} rotation={[0.2, 0.3, 0]} ground={false} /></Bob><CurveArrow pts={[[-3.4, 0.25, 0.4], [-2.9, 0.4, 0.4], [-2.35, 0.05, 0.4]]} c="#3b82b0" r={0.032} />
          <RealAnimal id="snail" size={0.6} position={[0.45, -1.15, 0.5]} rotation={[0, 2.6, 0]} />
        </Part>
        <Tag rongHep={62} show={stage === 2} p={[-4.35, 0.45, 0]} tone="slate">Đột biến</Tag><Tag rongHep={62} show={stage === 2} p={[-2.15, 0.75, 0]} tone="sky">Di nhập gene</Tag><Tag rongHep={62} show={stage === 2} p={[0.05, 0.45, 0]} tone="emerald">Chọn lọc tự nhiên</Tag><Tag rongHep={62} show={stage === 2} p={[2.25, 0.45, 0]} tone="rose">Phiêu bạt di truyền</Tag><Tag rongHep={62} show={stage === 2} p={[4.45, 0.85, 0]} tone="amber">Giao phối không ngẫu nhiên</Tag>
        <Tag rongHep={62} show={stage === 2} p={[-4.4, -2.05, 0.6]} tone="slate">Hiện allele mới</Tag><Tag rongHep={62} show={stage === 2} p={[-2.15, -2.45, 0.6]} tone="slate">Phấn từ nơi khác tới</Tag><Tag rongHep={62} show={stage === 2} p={[0.05, -2.05, 0.6]} tone="slate">Ốc ăn cây hoa trắng</Tag><Tag rongHep={62} show={stage === 2} p={[2.25, -2.45, 0.6]} tone="slate">Lũ cuốn, còn vài cây</Tag><Tag rongHep={62} show={stage === 2} p={[4.4, -2.05, 0.6]} tone="slate">Aa giảm, đồng hợp tăng</Tag>
        <Tag show={stage === 2} p={[0, 1.75, 0]} tone="slate">Bốn nhân tố đầu làm đổi tần số allele; nhân tố thứ năm chỉ đổi tần số kiểu gene</Tag>
      </Damp>

      {/* 4. Ước tính người mang gene */}
      <Damp exact s={w(3)}>
        <Part id="y_nghia">
          <Board p={[-1.6, 0.3, 0]} w={5.6} h={4.5} k="b18-100" draw={(x, W, He) => {
            word(x, 'CỨ 100 NGƯỜI (ví dụ q² = 0,04)', W / 2, 90, '#14303f', 58, 700); const q = rng(33), ks: number[] = [...Array(64).fill(0), ...Array(32).fill(1), ...Array(4).fill(2)]; for (let i = 99; i > 0; i--) { const j = Math.floor(q() * (i + 1)); [ks[i], ks[j]] = [ks[j], ks[i]]; }
            ks.forEach((k, i) => { const X = 270 + (i % 10) * 128, Y = 175 + Math.floor(i / 10) * 112, c = ['#3f8f63', '#e0a32e', '#cf3b3b'][k]; x.fillStyle = c; x.beginPath(); x.arc(X, Y, 21, 0, 7); x.fill(); x.beginPath(); x.moveTo(X - 34, Y + 72); x.quadraticCurveTo(X - 34, Y + 27, X, Y + 27); x.quadraticCurveTo(X + 34, Y + 27, X + 34, Y + 72); x.closePath(); x.fill(); });
          }} />
        </Part>
        <Tag show={stage === 3} p={[3.3, 1.75, 0]} tone="rose">Đỏ: 4 người bệnh, aa</Tag><Tag show={stage === 3} p={[3.3, 1.0, 0]} tone="amber">Vàng: 32 người mang gene, Aa, khoẻ</Tag><Tag show={stage === 3} p={[3.3, 0.25, 0]} tone="emerald">Xanh: 64 người AA</Tag>
        <Tag show={stage === 3} p={[3.3, -0.9, 0]} tone="slate">q = √0,04 = 0,2 ; p = 0,8</Tag><Tag show={stage === 3} p={[3.3, -1.6, 0]} tone="slate">2pq = 2 × 0,8 × 0,2 = 0,32</Tag>
      </Damp>
      <Label id="von_gene" p={[-4.0, 2.9, 0.4]} anchor={[-2.4, 0.3, 0.2]} onlySelected /><Label id="hardy" p={[1.7, 2.8, 0.4]} anchor={[0.2, 1.6, 0.2]} onlySelected /><Label id="nhan_to" p={[-4.0, 2.5, 0.4]} anchor={[-4.2, -0.4, 0.3]} onlySelected /><Label id="y_nghia" p={[3.3, 2.7, 0.4]} anchor={[0.8, 1.8, 0.2]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m18_population_genetics', titleVi: 'Di truyền quần thể', titleEn: 'Population Genetics',
  source: 'SGK Sinh học 12 KNTT – Bài 18', parts,
  stages: [
    { titleVi: 'Vốn gene, tần số allele', titleEn: 'Gene pool', descVi: 'p là tần số A, q là tần số a, p + q = 1.', descEn: 'Allele frequencies p and q sum to one.' },
    { titleVi: 'Cân bằng Hardy–Weinberg', titleEn: 'Hardy–Weinberg equilibrium', descVi: 'p²AA + 2pqAa + q²aa = 1 ở quần thể cân bằng.', descEn: 'Genotype frequencies at equilibrium.' },
    { titleVi: 'Nhân tố làm lệch cân bằng', titleEn: 'Changing frequencies', descVi: 'Đột biến, di nhập, CLTN, phiêu bạt, giao phối không ngẫu nhiên.', descEn: 'Factors that change allele frequencies.' },
    { titleVi: 'Ước tính người mang gene', titleEn: 'Carrier frequency', descVi: 'Từ q² tính q, p và tần số dị hợp 2pq.', descEn: 'Estimate carrier frequency 2pq.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
