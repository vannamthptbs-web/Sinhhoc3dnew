import React from 'react';
import { ModelDef, Part, Label, Tag, Arrow, Damp, kf } from '../engine';
import { WatermelonHalf } from '../kits/sinh-thai3';
import { Chromosome, Karyotype, OvumCell } from '../kits/nst';
import { SegChrom } from '../kits/nst2';

/** Bài 12 Sinh 12 – Đột biến NST: cấu trúc, không phân li, lệch bội ở người, đa bội thực vật. */
const parts: ModelDef['parts'] = [
  { id: 'cau_truc', nameVi: 'Đột biến cấu trúc NST', nameEn: 'Structural chromosomal mutations', ipa: '/ˈstrʌktʃərəl ˌkrəʊməˈsəʊml mjuːˈteɪʃnz/', color: '#7c3aed', stages: [0], descVi: 'Mất đoạn, lặp đoạn, đảo đoạn và chuyển đoạn làm thay đổi số lượng, trật tự gene trên NST.', descEn: 'Deletion, duplication, inversion and translocation change gene number and order.' },
  { id: 'khong_phan_li', nameVi: 'NST không phân li trong giảm phân', nameEn: 'Nondisjunction in meiosis', ipa: '/ˌnɒndɪsˈdʒʌŋkʃn ɪn maɪˈəʊsɪs/', color: '#dc2626', stages: [1], descVi: 'Một cặp NST tương đồng không tách nhau, tạo giao tử thừa một NST (n + 1) và giao tử thiếu một NST (n − 1).', descEn: 'A chromosome pair fails to separate, making n + 1 and n − 1 gametes.' },
  { id: 'lech_boi', nameVi: 'Lệch bội ở người: Down, Turner, Klinefelter', nameEn: 'Human aneuploidy', ipa: '/ˈhjuːmən ˈænjuplɔɪdi/', color: '#f59e0b', stages: [2], descVi: 'Thừa NST 21 gây hội chứng Down (47 NST); 45 XO gây Turner; 47 XXY gây Klinefelter.', descEn: 'Extra chromosome 21 causes Down syndrome; 45,XO Turner; 47,XXY Klinefelter.' },
  { id: 'da_boi', nameVi: 'Đa bội ở thực vật', nameEn: 'Polyploidy in plants', ipa: '/ˈpɒliplɔɪdi ɪn plɑːnts/', color: '#16a34a', stages: [3], descVi: 'Bộ NST tăng gấp bội (3n, 4n) làm tế bào, cơ quan lớn, năng suất cao; dưa hấu tam bội không hạt.', descEn: 'Multiplied chromosome sets give larger organs and higher yield, as in seedless triploid watermelon.' },
];

type P3 = [number, number, number];
const BLUE = '#4f7fc0', RED = '#cc5b52', GRN = '#4d9d6b', OLV = '#b9953f';
/** Hai cặp NST kép: cặp dài (lam, đỏ), cặp ngắn (lục, vàng đất) */
const Pair: React.FC = () => <><Chromosome p={[-0.52, 0.12, 0.1]} s={0.42} r={0.2} c={BLUE} seed={2} /><Chromosome p={[-0.16, 0.12, 0.1]} s={0.42} r={0.2} c={RED} seed={3} /><Chromosome p={[0.22, 0, 0.1]} s={0.42} a={0.4} b={0.5} r={0.2} c={GRN} seed={4} /><Chromosome p={[0.55, 0, 0.1]} s={0.42} a={0.4} b={0.5} r={0.2} c={OLV} seed={5} /></>;
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="cau_truc">
          <SegChrom p={[-4.35, 0.75, 0]} segs="ABC.DEFG" u={0.42} /><SegChrom p={[-2.65, 0.75, 0]} segs="ABC.DEG" u={0.42} /><SegChrom p={[-0.95, 0.75, 0]} segs="ABC.DEFEFG" u={0.42} hot="EF" /><SegChrom p={[0.75, 0.75, 0]} segs="ABC.DGFE" u={0.42} hot="EFG" /><SegChrom p={[2.75, 0.75, 0]} segs="ABC.DEPQ" u={0.42} hot="PQ" /><SegChrom p={[4.15, 0.75, 0]} segs="MN.OFG" u={0.42} hot="FG" />
        </Part>
        <Tag show={stage === 0} p={[-4.25, 2.45, 0]} tone="slate">Bình thường</Tag><Tag show={stage === 0} p={[-2.5, 2.45, 0]} tone="rose">Mất đoạn: mất F</Tag><Tag show={stage === 0} p={[-0.8, 2.45, 0]} tone="amber">Lặp đoạn EF</Tag><Tag show={stage === 0} p={[0.95, 2.45, 0]} tone="sky">Đảo đoạn EFG</Tag><Tag show={stage === 0} p={[3.5, 2.45, 0]} tone="emerald">Chuyển đoạn: PQ đổi chỗ với FG</Tag>
        <Tag show={stage === 0} p={[0, -2.75, 0]} tone="slate">Mỗi màu, mỗi chữ là một đoạn gene. Chữ nền đỏ là đoạn bị thay đổi</Tag>
      </Damp>
      <Damp exact s={w(1)}>
        <Part id="khong_phan_li">
          <OvumCell p={[0, 2.05, 0]} r={0.86} c="#d9e4ee" n={36}><Pair /></OvumCell>
          <OvumCell p={[-2.2, 0.15, 0]} r={0.82} c="#d9e4ee" n={34}><Chromosome p={[-0.38, 0.12, 0.1]} s={0.42} r={0.2} c={BLUE} seed={2} /><Chromosome p={[0.05, 0.12, 0.1]} s={0.42} r={0.2} c={RED} seed={3} /><Chromosome p={[0.46, 0, 0.1]} s={0.42} a={0.4} b={0.5} r={0.2} c={GRN} seed={4} /></OvumCell>
          <OvumCell p={[2.2, 0.15, 0]} r={0.82} c="#d9e4ee" n={34}><Chromosome p={[0, 0, 0.1]} s={0.42} a={0.4} b={0.5} r={0.2} c={OLV} seed={5} /></OvumCell>
          {[-3.4, -1.1].map(x => <OvumCell key={x} p={[x, -1.75, 0]} r={0.72} c="#f3d9c8" n={30}><Chromosome p={[-0.32, 0.1, 0.1]} s={0.4} r={0.2} dup={false} c={BLUE} seed={2} /><Chromosome p={[0.02, 0.1, 0.1]} s={0.4} r={0.2} dup={false} c={RED} seed={3} /><Chromosome p={[0.34, 0, 0.1]} s={0.4} a={0.4} b={0.5} r={0.2} dup={false} c={GRN} seed={4} /></OvumCell>)}
          {[1.1, 3.4].map(x => <OvumCell key={x} p={[x, -1.75, 0]} r={0.72} c="#f3d9c8" n={30}><Chromosome p={[0, 0, 0.1]} s={0.4} a={0.4} b={0.5} r={0.2} dup={false} c={OLV} seed={5} /></OvumCell>)}
        </Part>
        {([[[-0.85, 1.35, 0.1], [-1.5, 0.95, 0.1]], [[0.85, 1.35, 0.1], [1.5, 0.95, 0.1]], [[-2.6, -0.72, 0.1], [-3.0, -1.02, 0.1]], [[-1.8, -0.72, 0.1], [-1.45, -1.02, 0.1]], [[1.8, -0.72, 0.1], [1.45, -1.02, 0.1]], [[2.6, -0.72, 0.1], [3.0, -1.02, 0.1]]] as P3[][]).map(([a, b], i) => <Arrow key={i} a={a} b={b} c="#475569" r={0.032} />)}
        <Tag show={stage === 1} p={[-2.35, 2.45, 0]} tone="slate">Tế bào 2n = 4, đã nhân đôi</Tag><Tag show={stage === 1} p={[3.0, 2.45, 0]} tone="rose">Giảm phân I: cặp dài không phân li</Tag><Tag show={stage === 1} p={[-4.15, 0.55, 0]} tone="slate">Cả cặp về một phía</Tag><Tag show={stage === 1} p={[4.1, 0.55, 0]} tone="slate">Không có chiếc nào của cặp dài</Tag>
        <Tag show={stage === 1} p={[-2.25, -2.75, 0]} tone="rose">Giao tử n + 1: thừa một chiếc</Tag><Tag show={stage === 1} p={[2.25, -2.75, 0]} tone="amber">Giao tử n − 1: thiếu một chiếc</Tag>
      </Damp>
      <Damp exact s={w(2)}>
        <Part id="lech_boi"><Karyotype p={[-3.2, 0.3, 0]} s={0.58} n21={3} sex="XY" mark /><Karyotype p={[0, 0.3, 0]} s={0.58} sex="X" markSex /><Karyotype p={[3.2, 0.3, 0]} s={0.58} sex="XXY" markSex /></Part>
        <Tag show={stage === 2} p={[-3.2, 2.05, 0]} tone="rose">Hội chứng Down: 3 NST 21, tổng 47</Tag><Tag show={stage === 2} p={[0, 2.5, 0]} tone="amber">Hội chứng Turner: chỉ một X, tổng 45</Tag><Tag show={stage === 2} p={[3.2, 2.05, 0]} tone="sky">Hội chứng Klinefelter: XXY, tổng 47</Tag><Tag show={stage === 2} p={[0, -1.7, 0]} tone="slate">Thể lệch bội: thể ba 2n + 1, thể một 2n − 1</Tag>
      </Damp>
      <Damp exact s={w(3)}>
        <Part id="da_boi">
          {([[-3.7, 2, 0.8], [-1.45, 3, 0.98], [1.15, 4, 1.16]] as number[][]).map(([x, k, r]) => <OvumCell key={k} p={[x, 0.95, 0]} r={r} c="#cfe5c4" n={34}>{Array.from({ length: k }, (_, j) => <group key={j} position={[(j - (k - 1) / 2) * 0.42, 0, 0.1]}><Chromosome p={[0, 0.42, 0]} s={0.24} r={0.26} c={BLUE} seed={j + 1} /><Chromosome p={[0, -0.02, 0]} s={0.24} a={0.7} b={0.8} r={0.26} c={RED} seed={j + 2} /><Chromosome p={[0, -0.42, 0]} s={0.24} a={0.3} b={0.7} r={0.26} c={GRN} seed={j + 3} /></group>)}</OvumCell>)}
          <WatermelonHalf p={[-3.0, -1.7, 0]} s={0.72} rot={[1.05, 0, 0.1]} /><WatermelonHalf p={[0.1, -1.7, 0]} s={0.88} rot={[1.05, 0, -0.1]} seeds={false} />
        </Part>
        <Tag show={stage === 3} p={[-3.7, 2.3, 0]} tone="slate">2n = 6</Tag><Tag show={stage === 3} p={[-1.45, 2.45, 0]} tone="amber">3n = 9</Tag><Tag show={stage === 3} p={[1.15, 2.6, 0]} tone="emerald">4n = 12</Tag><Tag show={stage === 3} p={[-1.7, -1.35, 0.6]} tone="slate">Dưa 2n: có hạt</Tag><Tag show={stage === 3} p={[2.0, -1.35, 0.6]} tone="emerald">Dưa 3n: không hạt</Tag><Tag show={stage === 3} p={[3.9, 1.3, 0]} tone="slate">Tế bào to hơn</Tag><Tag show={stage === 3} p={[3.9, 0.6, 0]} tone="slate">Cơ quan sinh dưỡng lớn hơn</Tag><Tag show={stage === 3} p={[3.7, -2.1, 0]} tone="amber">Thể đa bội lẻ thường bất thụ</Tag>
      </Damp>
      <Label id="cau_truc" p={[-3.6, 3.1, 0.4]} anchor={[-2.6, 1.6, 0.3]} onlySelected /><Label id="khong_phan_li" p={[-3.7, 1.5, 0.4]} anchor={[-2.4, 0.5, 0.4]} onlySelected /><Label id="lech_boi" p={[0, 3.1, 0.4]} anchor={[-2.7, 0.6, 0.3]} onlySelected /><Label id="da_boi" p={[3.6, 2.4, 0.4]} anchor={[1.6, 1.2, 0.4]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m12_chromosomal_mutations',
  titleVi: 'Đột biến nhiễm sắc thể',
  titleEn: 'Chromosomal Mutations',
  source: 'SGK Sinh học 12 KNTT – Bài 12',
  parts,
  stages: [
    { titleVi: 'Đột biến cấu trúc NST', titleEn: 'Structural mutations', descVi: 'Mất đoạn, lặp đoạn, đảo đoạn, chuyển đoạn làm thay đổi số lượng và trật tự gene trên NST.', descEn: 'Deletion, duplication, inversion and translocation alter gene number and order.' },
    { titleVi: 'NST không phân li', titleEn: 'Nondisjunction', descVi: 'Cặp NST tương đồng không tách nhau trong giảm phân, tạo giao tử n + 1 và n − 1.', descEn: 'A chromosome pair fails to separate, producing n + 1 and n − 1 gametes.' },
    { titleVi: 'Lệch bội ở người', titleEn: 'Human aneuploidy', descVi: 'Down thừa NST 21, Turner 45 XO, Klinefelter 47 XXY.', descEn: 'Down syndrome, Turner syndrome and Klinefelter syndrome.' },
    { titleVi: 'Đa bội ở thực vật', titleEn: 'Polyploidy in plants', descVi: 'Thể 3n, 4n có cơ quan lớn, năng suất cao; dị đa bội hình thành loài mới.', descEn: 'Triploid and tetraploid plants are larger and higher-yielding.' },
  ],
  Scene,
  camera: [0, 0.15, 10.8],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  transitionSec: 4,
  sceneCuts: [0, 1, 2],
};
export default def;
