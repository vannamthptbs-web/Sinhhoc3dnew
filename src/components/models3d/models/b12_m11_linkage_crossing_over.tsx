import React from 'react';
import { ModelDef, Part, Label, Tag, Arrow, Damp, kf } from '../engine';
import { Chromosome, FruitFly } from '../kits/nst';

/** Bài 11 Sinh 12 – Liên kết gene và hoán vị: cặp NST tương đồng tiếp hợp, trao đổi chéo, giao tử, bản đồ di truyền. */
const parts: ModelDef['parts'] = [
  { id: 'lien_ket', nameVi: 'Gene liên kết trên cùng NST', nameEn: 'Linked genes on one chromosome', ipa: '/lɪŋkt dʒiːnz ˌɒn ˈwʌn ˈkrəʊməsəʊm/', color: '#0284c7', stages: [0, 1], descVi: 'Gene màu thân B và gene cánh V của ruồi giấm nằm trên cùng một NST nên di truyền cùng nhau; lai phân tích liên kết hoàn toàn cho tỉ lệ 1 : 1.', descEn: 'Body-colour and wing genes sit on the same chromosome and are inherited together.' },
  { id: 'trao_doi_cheo', nameVi: 'Trao đổi chéo – điểm bắt chéo', nameEn: 'Crossing over – chiasma', ipa: '/ˈkrɒsɪŋ ˈəʊvə kaɪˈæzmə/', color: '#db2777', stages: [1], descVi: 'Ở kì đầu giảm phân I, chromatid không chị em trao đổi đoạn tương ứng tại điểm bắt chéo, tạo tổ hợp allele mới.', descEn: 'Non-sister chromatids exchange segments at a chiasma in prophase I.' },
  { id: 'giao_tu', nameVi: 'Giao tử liên kết và giao tử hoán vị', nameEn: 'Parental and recombinant gametes', ipa: '/pəˈrentl ənd riːˈkɒmbɪnənt ˈɡæmiːts/', color: '#f59e0b', stages: [2], descVi: 'Bốn loại giao tử: hai loại liên kết giống bố mẹ chiếm đa số, hai loại hoán vị chiếm thiểu số; tần số hoán vị luôn ≤ 50%.', descEn: 'Four gamete types: parental in the majority, recombinant in the minority.' },
  { id: 'ban_do', nameVi: 'Bản đồ di truyền (centimorgan)', nameEn: 'Genetic map (centimorgan)', ipa: '/dʒəˈnetɪk mæp/', color: '#16a34a', stages: [3], descVi: 'Khoảng cách gene đo bằng centimorgan: 1 cM tương ứng tần số hoán vị 1%; gene càng xa nhau hoán vị càng nhiều.', descEn: 'Gene distance in centimorgans: 1 cM equals 1% recombination.' },
];

type P3 = [number, number, number];
const BLUE = '#4f7fc0', RED = '#cc5b52';
/** NST mang hai locus: băng vàng = locus màu thân, băng lục = locus dạng cánh; đậm = allele trội, nhạt = allele lặn */
const loci = (B: boolean, V: boolean) => [{ from: 0.4, to: 0.46, c: B ? '#f0a500' : '#fbe3a4' }, { from: 0.72, to: 0.78, c: V ? '#1f8f4a' : '#bfe6cb' }];
const H = Math.PI / 2;
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="lien_ket">
          <FruitFly p={[-3.3, 0.75, 0]} s={1.2} rot={[0.45, 0.35, 0]} /><FruitFly p={[3.3, 0.75, 0]} s={1.2} rot={[0.45, -0.35 + Math.PI, 0]} body="black" wing="short" />
          <Chromosome p={[-0.75, 0.9, 0]} a={0.8} b={1.9} r={0.24} dup={false} c={BLUE} bands={loci(true, true)} seed={2} /><Chromosome p={[0.75, 0.9, 0]} a={0.8} b={1.9} r={0.24} dup={false} c={RED} bands={loci(false, false)} seed={2} />
        </Part>
        <Tag show={stage === 0} p={[-3.3, 2.35, 0]} tone="sky">Thân xám (B), cánh dài (V)</Tag><Tag show={stage === 0} p={[3.3, 2.35, 0]} tone="slate">Thân đen (b), cánh cụt (v)</Tag><Tag show={stage === 0} p={[-1.75, 0.55, 0.3]} tone="amber">B</Tag><Tag show={stage === 0} p={[-1.75, -0.35, 0.3]} tone="emerald">V</Tag><Tag show={stage === 0} p={[1.75, 0.55, 0.3]} tone="amber">b</Tag><Tag show={stage === 0} p={[1.75, -0.35, 0.3]} tone="emerald">v</Tag>
        <Tag show={stage === 0} p={[0, -2.2, 0]} tone="slate">Hai gene nằm trên cùng một nhiễm sắc thể nên thường đi cùng nhau</Tag>
      </Damp>
      <Damp exact s={w(1)}>
        <Part id="trao_doi_cheo">
          <Chromosome p={[-3.6, 0.9, 0]} a={0.8} b={2.0} r={0.2} spread={0.06} c={BLUE} bands={loci(true, true)} seed={3} swingR={[-0.75, 0.8, 0.22]} /><Chromosome p={[-2.35, 0.9, 0.05]} a={0.8} b={2.0} r={0.2} spread={0.06} c={RED} bands={loci(false, false)} seed={4} swingL={[-0.75, -0.8, -0.22]} />
          <mesh position={[-2.97, 0.15, 0.1]}><torusGeometry args={[0.55, 0.03, 14, 60]} /><meshStandardMaterial color="#d97706" /></mesh>
          <Arrow a={[-1.3, 0.3, 0.2]} b={[-0.5, 0.3, 0.2]} c="#475569" r={0.045} />
          <Chromosome p={[1.05, 0.9, 0]} a={0.8} b={2.0} r={0.2} spread={0.09} c={BLUE} bands={loci(true, true)} bandsR={[...loci(true, false), { from: 0.6, to: 1, c: RED }]} seed={3} /><Chromosome p={[3.35, 0.9, 0]} a={0.8} b={2.0} r={0.2} spread={0.09} c={RED} c2={RED} bands={[...loci(false, true), { from: 0.6, to: 1, c: BLUE }]} bandsR={loci(false, false)} seed={4} />
        </Part>
        <Tag show={stage === 1} p={[-2.95, 2.4, 0]} tone="sky">Kì đầu giảm phân I: hai chromatid khác nguồn bắt chéo</Tag><Tag show={stage === 1} p={[-2.95, -1.95, 0]} tone="amber">Vòng vàng: điểm trao đổi chéo giữa B và V</Tag><Tag show={stage === 1} p={[2.2, 2.4, 0]} tone="rose">Hai chromatid giữa đã đổi đoạn cho nhau</Tag>
        <Tag show={stage === 1} p={[0.55, -1.75, 0]} tone="slate">BV</Tag><Tag show={stage === 1} p={[1.6, -1.75, 0]} tone="rose">Bv</Tag><Tag show={stage === 1} p={[2.8, -1.75, 0]} tone="rose">bV</Tag><Tag show={stage === 1} p={[3.9, -1.75, 0]} tone="slate">bv</Tag>
      </Damp>
      <Damp exact s={w(2)}>
        <Part id="giao_tu">
          {([[-3.9, true, true, 'gray', 'long'], [-1.3, false, false, 'black', 'short'], [1.3, true, false, 'gray', 'short'], [3.9, false, true, 'black', 'long']] as [number, boolean, boolean, 'gray' | 'black', 'long' | 'short'][]).map(([x, B, V, b, wi], i) => <group key={i}><Chromosome p={[x, 1.75, 0]} s={0.6} a={0.8} b={2.0} r={0.24} dup={false} c={B ? BLUE : RED} bands={[...loci(B, V), ...(B !== V ? [{ from: 0.6, to: 1, c: V ? BLUE : RED }] : [])]} seed={3} /><FruitFly p={[x + 0.15, -1.15, 0]} s={0.86} rot={[0.5, 0.35, 0]} body={b} wing={wi} /></group>)}
        </Part>
        <Tag show={stage === 2} p={[-3.9, 2.75, 0]} tone="sky">BV</Tag><Tag show={stage === 2} p={[-1.3, 2.75, 0]} tone="sky">bv</Tag><Tag show={stage === 2} p={[1.3, 2.75, 0]} tone="rose">Bv</Tag><Tag show={stage === 2} p={[3.9, 2.75, 0]} tone="rose">bV</Tag>
        <Tag show={stage === 2} p={[-3.9, -1.75, 0.4]} tone="slate">965 xám, dài</Tag><Tag show={stage === 2} p={[-1.3, -1.75, 0.4]} tone="slate">944 đen, cụt</Tag><Tag show={stage === 2} p={[1.3, -1.75, 0.4]} tone="slate">206 xám, cụt</Tag><Tag show={stage === 2} p={[3.9, -1.75, 0.4]} tone="slate">185 đen, dài</Tag>
        <Tag show={stage === 2} p={[-2.6, -2.4, 0.4]} tone="sky">Giao tử liên kết: chiếm đa số</Tag><Tag show={stage === 2} p={[2.6, -2.4, 0.4]} tone="rose">Giao tử hoán vị: chiếm thiểu số</Tag><Tag show={stage === 2} p={[0, -3.0, 0.4]} tone="amber">f = (206 + 185) / 2300 = 17% (thí nghiệm của Morgan)</Tag>
      </Damp>
      <Damp exact s={w(3)}>
        <Part id="ban_do"><group rotation={[0, 0, H]}><Chromosome p={[0.4, 1.9, 0]} a={2.6} b={5.4} r={0.42} dup={false} c={BLUE} bands={[{ from: 0.36, to: 0.39, c: '#f0a500' }, { from: 0.62, to: 0.65, c: '#1f8f4a' }]} seed={2} /></group>
          <mesh position={[-0.45, -0.75, 0.2]}><boxGeometry args={[2.1, 0.035, 0.035]} /><meshStandardMaterial color="#1e293b" /></mesh>{[-1.5, 0.6].map(x => <mesh key={x} position={[x, -0.75, 0.2]}><boxGeometry args={[0.035, 0.32, 0.035]} /><meshStandardMaterial color="#1e293b" /></mesh>)}</Part>
        <Tag show={stage === 3} p={[-1.5, 1.35, 0.3]} tone="amber">Gene B</Tag><Tag show={stage === 3} p={[0.6, 1.35, 0.3]} tone="emerald">Gene V</Tag><Tag show={stage === 3} p={[-0.45, -1.25, 0.3]} tone="slate">17 cM</Tag><Tag show={stage === 3} p={[0, 2.5, 0]} tone="sky">Tần số hoán vị 1% = 1 centimorgan (cM)</Tag><Tag show={stage === 3} p={[0, -2.2, 0]} tone="slate">Hai gene càng xa nhau càng dễ hoán vị; f không vượt quá 50%</Tag>
      </Damp>
      <Label id="lien_ket" p={[0, 3.1, 0.4]} anchor={[-0.75, 1.6, 0.2]} onlySelected /><Label id="trao_doi_cheo" p={[-4.3, 1.6, 0.4]} anchor={[-3.1, -0.1, 0.3]} onlySelected /><Label id="giao_tu" p={[0, 3.3, 0.4]} anchor={[1.3, 2.0, 0.2]} onlySelected /><Label id="ban_do" p={[3.6, 1.7, 0.4]} anchor={[2.4, 0.6, 0.3]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m11_linkage_crossing_over',
  titleVi: 'Liên kết gene và hoán vị gene',
  titleEn: 'Gene Linkage and Crossing Over',
  source: 'SGK Sinh học 12 KNTT – Bài 11',
  parts,
  stages: [
    { titleVi: 'Liên kết gene trên cùng NST', titleEn: 'Linked genes', descVi: 'Gene thân xám B và cánh dài V nằm trên cùng một NST của ruồi giấm, di truyền cùng nhau.', descEn: 'Grey-body and long-wing genes lie on the same chromosome and travel together.' },
    { titleVi: 'Trao đổi chéo ở kì đầu giảm phân I', titleEn: 'Crossing over in prophase I', descVi: 'Chromatid không chị em trao đổi đoạn tại điểm bắt chéo, tạo tổ hợp allele mới Bv và bV.', descEn: 'Non-sister chromatids exchange segments, creating new allele combinations.' },
    { titleVi: 'Bốn loại giao tử', titleEn: 'Four gamete types', descVi: 'Giao tử liên kết BV, bv chiếm đa số; giao tử hoán vị Bv, bV chiếm thiểu số, f ≤ 50%.', descEn: 'Parental gametes predominate; recombinant gametes are fewer, f ≤ 50%.' },
    { titleVi: 'Bản đồ di truyền', titleEn: 'Genetic map', descVi: 'Tần số hoán vị cho khoảng cách gene tính bằng centimorgan, 1 cM = 1% hoán vị.', descEn: 'Recombination frequency gives gene distance in centimorgans.' },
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
