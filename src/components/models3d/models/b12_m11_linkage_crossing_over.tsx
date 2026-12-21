import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Tag, Arrow, kf, clamp01 } from '../engine';
import { OrgBall, V3 } from './b11_shared';

/** Bài 11 Sinh 12 – Liên kết gene và hoán vị: cặp NST tương đồng tiếp hợp, trao đổi chéo, giao tử, bản đồ di truyền. */
const parts: ModelDef['parts'] = [
  { id: 'lien_ket', nameVi: 'Gene liên kết trên cùng NST', nameEn: 'Linked genes on one chromosome', ipa: '/lɪŋkt dʒiːnz/', color: '#0284c7', stages: [0, 1], descVi: 'Gene màu thân B và gene cánh V của ruồi giấm nằm trên cùng một NST nên di truyền cùng nhau; lai phân tích liên kết hoàn toàn cho tỉ lệ 1 : 1.', descEn: 'Body-colour and wing genes sit on the same chromosome and are inherited together.' },
  { id: 'trao_doi_cheo', nameVi: 'Trao đổi chéo – điểm bắt chéo', nameEn: 'Crossing over – chiasma', ipa: '/ˈkrɒsɪŋ ˈəʊvə/', color: '#db2777', stages: [1], descVi: 'Ở kì đầu giảm phân I, chromatid không chị em trao đổi đoạn tương ứng tại điểm bắt chéo, tạo tổ hợp allele mới.', descEn: 'Non-sister chromatids exchange segments at a chiasma in prophase I.' },
  { id: 'giao_tu', nameVi: 'Giao tử liên kết và giao tử hoán vị', nameEn: 'Parental and recombinant gametes', ipa: '/riːˈkɒmbɪnənt ˈɡæmiːts/', color: '#f59e0b', stages: [2], descVi: 'Bốn loại giao tử: hai loại liên kết giống bố mẹ chiếm đa số, hai loại hoán vị chiếm thiểu số; tần số hoán vị luôn ≤ 50%.', descEn: 'Four gamete types: parental in the majority, recombinant in the minority.' },
  { id: 'ban_do', nameVi: 'Bản đồ di truyền (centimorgan)', nameEn: 'Genetic map (centimorgan)', ipa: '/dʒəˈnetɪk mæp/', color: '#16a34a', stages: [3], descVi: 'Khoảng cách gene đo bằng centimorgan: 1 cM tương ứng tần số hoán vị 1%; gene càng xa nhau hoán vị càng nhiều.', descEn: 'Gene distance in centimorgans: 1 cM equals 1% recombination.' },
];

/** Một chromatid: ống dọc với hai locus allele màu */
const Chromatid: React.FC<{ x: number; top: string; bottom: string; bend?: number; swapU?: number }> = ({ x, top, bottom, bend = 0, swapU = 0 }) => (
  <group>
    <Tube pts={[[x, 1.9, 0], [x + bend * 0.4, 0.75, 0.05], [x + bend, -0.35, 0.05], [x + bend * 0.5, -1.7, 0]]} r={0.16} c="#93c5fd" seg={50} />
    <Ball p={[x + bend * 0.18, 1.25, 0.2]} r={0.23} c={top} />
    <Ball p={[x + bend * 0.92 + swapU, -0.95, 0.2]} r={0.23} c={bottom} />
    <Ball p={[x + bend * 0.55, 0.05, 0.12]} r={0.17} c="#fef3c7" />
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  // t 0->1: hai NST tương đồng tiến lại tiếp hợp; đoạn dưới của chromatid trong đổi chỗ (trao đổi chéo)
  const approach = kf(t, [1, 0.42, 0.42, 0.42]);
  const swap = clamp01(t - 0.35) * 1.05;
  const pairW = Math.max(0.001, kf(t, [1, 1, 0.001, 0.001]));
  const gameteW = Math.max(0.001, kf(t, [0.001, 0.001, 1, 0.001]));
  const mapW = Math.max(0.001, kf(t, [0.001, 0.001, 0.001, 1]));
  const gametes: { label: string; top: string; bottom: string; n: number; rec: boolean }[] = [
    { label: 'BV liên kết', top: '#0284c7', bottom: '#16a34a', n: 5, rec: false },
    { label: 'bv liên kết', top: '#94a3b8', bottom: '#f59e0b', n: 5, rec: false },
    { label: 'Bv hoán vị', top: '#0284c7', bottom: '#f59e0b', n: 2, rec: true },
    { label: 'bV hoán vị', top: '#94a3b8', bottom: '#16a34a', n: 2, rec: true },
  ];
  return (
    <group>
      {/* Mốc 0-1: cặp NST tương đồng + trao đổi chéo (nội suy liên tục) */}
      <group scale={pairW} position={[-0.4, 0.25, 0]}>
        <Part id="lien_ket">
          <Chromatid x={-1.55 * approach - 0.35} top="#0284c7" bottom="#16a34a" />
          <Chromatid x={-1.55 * approach + 0.35} top="#0284c7" bottom="#16a34a" bend={swap * 0.55} swapU={swap * 0.5} />
          <Chromatid x={1.55 * approach - 0.35} top="#94a3b8" bottom="#f59e0b" bend={-swap * 0.55} swapU={-swap * 0.5} />
          <Chromatid x={1.55 * approach + 0.35} top="#94a3b8" bottom="#f59e0b" />
        </Part>
        <Part id="trao_doi_cheo" scale={Math.max(0.001, clamp01(t))}>
          <Ball p={[0, -0.55, 0.35]} r={0.2} c="#db2777" />
          <Tube pts={[[-0.55, -0.15, 0.3], [0, -0.55, 0.38], [0.55, -0.95, 0.3]]} r={0.055} c="#db2777" seg={30} />
          <Tube pts={[[0.55, -0.15, 0.3], [0, -0.55, 0.38], [-0.55, -0.95, 0.3]]} r={0.055} c="#f472b6" seg={30} />
        </Part>
        <Tag p={[-1.9, 2.45, 0.3]} tone="sky">B thân xám – V cánh dài</Tag>
        <Tag p={[1.55, 2.45, 0.3]} tone="amber">b thân đen – v cánh cụt</Tag>
        <Tag show={stage === 1} p={[0, -2.35, 0.4]} tone="rose">Điểm bắt chéo: trao đổi đoạn</Tag>
        <Tag show={stage === 0} p={[0, -2.35, 0.4]} tone="slate">Hai gene trên cùng một NST</Tag>
      </group>

      {/* Mốc 2: bốn loại giao tử */}
      <group scale={gameteW} position={[0, 0.3, 0]}>
        <Part id="giao_tu">
          {gametes.map((g, gi) => (
            <group key={g.label} position={[-3.3 + gi * 2.2, 0.55, 0]}>
              <OrgBall r={0.72} c={g.rec ? '#fce7f3' : '#dbeafe'} o={0.75} amp={0.02} />
              <Tube pts={[[0, 0.55, 0.25], [0.05, 0, 0.3], [0, -0.55, 0.25]]} r={0.11} c="#93c5fd" seg={30} />
              <Ball p={[0, 0.32, 0.42]} r={0.17} c={g.top} />
              <Ball p={[0, -0.32, 0.42]} r={0.17} c={g.bottom} />
              {Array.from({ length: g.n }, (_, i) => (
                <Ball key={i} p={[-0.45 + i * 0.23, -1.25, 0.25]} r={0.09} c={g.rec ? '#db2777' : '#0284c7'} />
              ))}
            </group>
          ))}
        </Part>
        {gametes.map((g, gi) => (
          <Tag show={stage === 2} key={g.label} p={[-3.3 + gi * 2.2, 1.75, 0.3]} tone={g.rec ? 'rose' : 'sky'}>{g.label}</Tag>
        ))}
        <Tag show={stage === 2} p={[0, -2.15, 0.3]} tone="slate">Tần số hoán vị f = % giao tử hoán vị ≤ 50%</Tag>
      </group>

      {/* Mốc 3: bản đồ di truyền */}
      <group scale={mapW} position={[0, 0.3, 0]}>
        <Part id="ban_do">
          <Tube pts={[[-3.9, 0.35, 0.1], [0, 0.5, 0.15], [3.9, 0.35, 0.1]]} r={0.17} c="#86efac" seg={60} />
          {([[-3.4, '#0284c7', 'B'], [-1.55, '#7c3aed', 'C'], [0.85, '#db2777', 'D'], [3.35, '#16a34a', 'V']] as const).map(([x, c]) => (
            <group key={x}>
              <Ball p={[x, 0.42, 0.32]} r={0.27} c={c} />
              <Tube pts={[[x, 0.15, 0.2], [x, -0.55, 0.2]]} r={0.035} c="#64748b" seg={12} />
            </group>
          ))}
          <Arrow a={[-3.4, -1.05, 0.3]} b={[-1.55, -1.05, 0.3]} c="#7c3aed" r={0.04} />
          <Arrow a={[-1.55, -1.65, 0.3]} b={[0.85, -1.65, 0.3]} c="#db2777" r={0.04} />
          <Arrow a={[0.85, -1.05, 0.3]} b={[3.35, -1.05, 0.3]} c="#16a34a" r={0.04} />
        </Part>
        <Tag show={stage === 3} p={[-3.4, 1.3, 0.3]} tone="sky">Gene B</Tag>
        <Tag show={stage === 3} p={[-1.55, 1.3, 0.3]} tone="slate">Gene C</Tag>
        <Tag show={stage === 3} p={[0.85, 1.3, 0.3]} tone="rose">Gene D</Tag>
        <Tag show={stage === 3} p={[3.35, 1.3, 0.3]} tone="emerald">Gene V</Tag>
        <Tag show={stage === 3} p={[-2.45, -0.62, 0.35]} tone="slate">9 cM</Tag>
        <Tag show={stage === 3} p={[-0.35, -1.28, 0.35]} tone="slate">12 cM</Tag>
        <Tag show={stage === 3} p={[2.1, -0.62, 0.35]} tone="slate">13 cM</Tag>
        <Tag show={stage === 3} p={[0, 2.35, 0.3]} tone="emerald">1 cM = 1% tần số hoán vị</Tag>
      </group>

      <Label id="lien_ket" p={[-3.9, -1.5, 0.3]} anchor={[-2.3, -1.1, 0.2]} />
      <Label id="trao_doi_cheo" p={[3.6, -1.3, 0.4]} anchor={[0.35, -0.6, 0.35]} onlySelected />
      <Label id="giao_tu" p={[0, -2.85, 0.3]} anchor={[0, -2.0, 0.3]} />
      <Label id="ban_do" p={[0, -2.75, 0.3]} anchor={[0, -1.9, 0.3]} />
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
  sceneCuts: [1, 2],
};
export default def;
