import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Tag, Arrow, Bob, kf } from '../engine';
import { OrgBall, V3 } from './b11_shared';

/** Bài 10 Sinh 12 – Di truyền giới tính: XX/XY, tỉ lệ 1:1, gene trên X di truyền chéo, gene trên Y truyền thẳng. */
const parts: ModelDef['parts'] = [
  { id: 'nst_x', nameVi: 'Nhiễm sắc thể X', nameEn: 'X chromosome', ipa: '/eks ˈkrəʊməsəʊm/', color: '#db2777', descVi: 'NST giới tính lớn, mang nhiều gene; nữ có hai NST X, nam có một NST X nhận từ mẹ.', descEn: 'The larger sex chromosome carrying many genes; females have two, males one from their mother.' },
  { id: 'nst_y', nameVi: 'Nhiễm sắc thể Y', nameEn: 'Y chromosome', ipa: '/waɪ ˈkrəʊməsəʊm/', color: '#0284c7', descVi: 'NST giới tính nhỏ, mang gene SRY khởi động phát triển tinh hoàn; chỉ truyền từ bố sang con trai.', descEn: 'The smaller sex chromosome with the SRY gene; passed only from father to son.' },
  { id: 'giao_tu', nameVi: 'Giao tử X và Y – tỉ lệ 1 : 1', nameEn: 'X and Y gametes – 1 : 1 ratio', ipa: '/ˈɡæmiːts/', color: '#f59e0b', stages: [1], descVi: 'Bố tạo tinh trùng chứa X và chứa Y bằng nhau; thụ tinh ngẫu nhiên cho tỉ lệ con gái : con trai xấp xỉ 1 : 1.', descEn: 'Fathers make equal X- and Y-bearing sperm, giving a sex ratio of about 1 : 1.' },
  { id: 'gene_x', nameVi: 'Gene lặn trên NST X (mù màu, máu khó đông)', nameEn: 'Recessive X-linked genes', ipa: '/seks lɪŋkt dʒiːnz/', color: '#7c3aed', stages: [2], descVi: 'Nam chỉ cần một allele lặn trên NST X đã biểu hiện bệnh; mẹ mang allele bệnh truyền cho con trai – di truyền chéo.', descEn: 'Males show X-linked recessive disease with one allele; carrier mothers pass it to sons.' },
  { id: 'gene_y', nameVi: 'Gene trên NST Y – truyền thẳng', nameEn: 'Y-linked genes', ipa: '/waɪ lɪŋkt dʒiːnz/', color: '#16a34a', stages: [3], descVi: 'Gene trên vùng không tương đồng của NST Y chỉ có ở nam, truyền từ bố cho tất cả con trai.', descEn: 'Y-linked genes occur only in males and pass from father to all sons.' },
];

/** NST dạng que bo tròn có tâm động; X dài, Y ngắn có móc */
const SexChr: React.FC<{ p: V3; kind: 'X' | 'Y'; gene?: string; s?: number }> = ({ p, kind, gene, s = 1 }) => {
  const c = kind === 'X' ? '#ec4899' : '#38bdf8';
  const len = kind === 'X' ? 1.05 : 0.68;
  return (
    <group position={p} scale={s}>
      <Tube pts={[[-0.16, len, 0], [-0.05, 0.25, 0.03], [-0.14, -len, 0]]} r={0.15} c={c} seg={40} />
      <Tube pts={[[0.16, len, 0], [0.05, 0.25, -0.03], [0.14, -len, 0]]} r={0.15} c={kind === 'X' ? '#f472b6' : '#0284c7'} seg={40} />
      <Ball p={[0, 0.25, 0.08]} r={0.17} c="#fef3c7" />
      {kind === 'Y' && <Tube pts={[[0.14, -len, 0], [0.42, -len - 0.18, 0.05]]} r={0.11} c="#0284c7" seg={20} />}
      {gene && <Ball p={[0.02, -0.45, 0.2]} r={0.17} c={gene} />}
    </group>
  );
};

const Person: React.FC<{ p: V3; female: boolean; affected?: boolean; carrier?: boolean; s?: number }> = ({ p, female, affected, carrier, s = 1 }) => (
  <group position={p} scale={s}>
    <OrgBall p={[0, 0.55, 0]} r={0.34} c={affected ? '#7c3aed' : '#fcd9b8'} amp={0.02} />
    <OrgBall p={[0, -0.25, 0]} r={0.5} c={affected ? '#a78bfa' : female ? '#f472b6' : '#38bdf8'} s={[0.95, 1.25, 0.75]} amp={0.03} />
    {carrier && <Ball p={[0, -0.2, 0.42]} r={0.16} c="#7c3aed" />}
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => Math.max(0.001, kf(t, [0, 1, 2, 3].map(j => (j === i ? 1 : 0.001))));
  return (
    <group>
      {/* Mốc 0: XX và XY */}
      <group scale={w(0)} position={[0, 0.2, 0]}>
        <Part id="nst_x">
          <SexChr p={[-3.5, 0.35, 0]} kind="X" />
          <SexChr p={[-2.45, 0.35, 0]} kind="X" />
          <SexChr p={[1.6, 0.35, 0]} kind="X" />
        </Part>
        <Part id="nst_y"><SexChr p={[2.75, 0.05, 0]} kind="Y" gene="#16a34a" /></Part>
        <Person p={[-3.0, -1.95, 0.2]} female s={0.8} />
        <Person p={[2.15, -1.95, 0.2]} female={false} s={0.8} />
        <Tag show={stage === 0} p={[-3.0, 2.15, 0.3]} tone="rose">Nữ: XX</Tag>
        <Tag show={stage === 0} p={[2.15, 2.15, 0.3]} tone="sky">Nam: XY</Tag>
        <Tag show={stage === 0} p={[2.75, -1.15, 0.4]} tone="emerald">Gene SRY</Tag>
      </group>

      {/* Mốc 1: giao tử 1:1 */}
      <group scale={w(1)} position={[0, 0.25, 0]}>
        <Part id="giao_tu">
          {([0, 1, 2, 3] as const).map(i => (
            <Bob key={i} amp={0.07} speed={1.3} phase={i}>
              <group position={[-3.6 + i * 1.15, 1.35, 0.2]}>
                <OrgBall r={0.34} c={i % 2 ? '#38bdf8' : '#f472b6'} amp={0.03} />
                <Tube pts={[[0.25, -0.15, 0], [0.75, -0.45, 0.05], [1.05, -0.2, 0]]} r={0.045} c={i % 2 ? '#0284c7' : '#db2777'} seg={30} />
              </group>
            </Bob>
          ))}
          <OrgBall p={[2.9, 1.35, 0.1]} r={0.55} c="#fde68a" amp={0.03} />
          <Ball p={[2.9, 1.35, 0.55]} r={0.2} c="#f472b6" />
        </Part>
        <Part id="nst_x"><SexChr p={[-2.3, -1.35, 0.1]} kind="X" s={0.72} /><SexChr p={[-1.45, -1.35, 0.1]} kind="X" s={0.72} /></Part>
        <Part id="nst_y"><SexChr p={[1.55, -1.5, 0.1]} kind="Y" s={0.85} /></Part>
        <SexChr p={[0.75, -1.35, 0.1]} kind="X" s={0.72} />
        <Arrow a={[-0.4, 0.75, 0.3]} b={[-1.75, -0.35, 0.3]} c="#db2777" r={0.04} />
        <Arrow a={[1.6, 0.75, 0.3]} b={[1.25, -0.35, 0.3]} c="#0284c7" r={0.04} />
        <Tag show={stage === 1} p={[-1.9, 2.35, 0.3]} tone="slate">Tinh trùng X : Y = 1 : 1</Tag>
        <Tag show={stage === 1} p={[2.9, 2.35, 0.3]} tone="amber">Trứng X</Tag>
        <Tag show={stage === 1} p={[-1.9, -2.65, 0.3]} tone="rose">XX: con gái</Tag>
        <Tag show={stage === 1} p={[1.2, -2.65, 0.3]} tone="sky">XY: con trai</Tag>
      </group>

      {/* Mốc 2: gene lặn trên X, phả hệ */}
      <group scale={w(2)} position={[0, 0.3, 0]}>
        <Person p={[-2.6, 1.35, 0]} female carrier />
        <Person p={[-0.7, 1.35, 0]} female={false} />
        <Tube pts={[[-2.05, 1.1, 0.2], [-1.25, 1.1, 0.2]]} r={0.035} c="#64748b" seg={16} />
        <Tube pts={[[-1.65, 1.1, 0.2], [-1.65, 0.35, 0.2], [-3.1, 0.35, 0.2], [0.2, 0.35, 0.2]]} r={0.035} c="#64748b" seg={40} />
        <Part id="gene_x">
          <SexChr p={[-3.45, -0.95, 0.1]} kind="X" gene="#7c3aed" s={0.6} />
          <SexChr p={[-2.75, -0.95, 0.1]} kind="X" s={0.6} />
          <SexChr p={[-1.45, -0.95, 0.1]} kind="X" gene="#7c3aed" s={0.6} />
          <SexChr p={[-0.75, -1.08, 0.1]} kind="Y" s={0.72} />
          <SexChr p={[0.55, -0.95, 0.1]} kind="X" s={0.6} />
          <SexChr p={[1.25, -1.08, 0.1]} kind="Y" s={0.72} />
        </Part>
        <Person p={[-3.1, -2.35, 0.2]} female carrier s={0.72} />
        <Person p={[-1.1, -2.35, 0.2]} female={false} affected s={0.72} />
        <Person p={[0.9, -2.35, 0.2]} female={false} s={0.72} />
        <Tag show={stage === 2} p={[-2.6, 2.5, 0.3]} tone="rose">Mẹ mang allele bệnh XHXh</Tag>
        <Tag show={stage === 2} p={[-1.1, -3.25, 0.3]} tone="slate">Con trai mắc bệnh XhY</Tag>
        <Tag show={stage === 2} p={[2.9, 1.35, 0.3]} tone="rose">Di truyền chéo</Tag>
        <Arrow a={[2.55, 0.95, 0.3]} b={[0.1, -1.9, 0.3]} c="#7c3aed" r={0.04} />
      </group>

      {/* Mốc 3: gene trên Y truyền thẳng */}
      <group scale={w(3)} position={[0, 0.3, 0]}>
        <Person p={[-2.9, 1.3, 0]} female={false} affected />
        <Person p={[-1.0, 1.3, 0]} female />
        {/* Bố đủ cặp XY: X dài bên trái, Y ngắn mang gene bên phải */}
        <Part id="nst_x"><SexChr p={[-3.4, -0.15, 0.1]} kind="X" s={0.72} /></Part>
        <Part id="gene_y">
          <SexChr p={[-2.55, -0.28, 0.1]} kind="Y" gene="#16a34a" s={0.8} />
          {[-2.7, -0.9, 0.9].map((x, i) => (
            <group key={i}>
              <SexChr p={[x - 0.35, -1.55, 0.1]} kind="X" s={0.58} />
              <SexChr p={[x + 0.35, -1.68, 0.1]} kind="Y" gene="#16a34a" s={0.7} />
              <Person p={[x, -2.75, 0.2]} female={false} affected s={0.62} />
            </group>
          ))}
          <SexChr p={[2.75, -1.55, 0.1]} kind="X" s={0.58} />
          <SexChr p={[3.4, -1.55, 0.1]} kind="X" s={0.58} />
          <Person p={[3.05, -2.75, 0.2]} female s={0.62} />
        </Part>
        <Arrow a={[-2.9, 0.35, 0.3]} b={[-2.7, -0.85, 0.3]} c="#16a34a" r={0.04} />
        <Arrow a={[-2.6, 0.35, 0.3]} b={[-0.9, -0.85, 0.3]} c="#16a34a" r={0.04} />
        <Arrow a={[-2.3, 0.35, 0.3]} b={[0.9, -0.85, 0.3]} c="#16a34a" r={0.04} />
        <Tag show={stage === 3} p={[-2.9, 2.5, 0.3]} tone="sky">Bố có gene trên Y</Tag>
        <Tag show={stage === 3} p={[-0.9, -3.55, 0.3]} tone="emerald">Tất cả con trai đều nhận</Tag>
        <Tag show={stage === 3} p={[3.05, -3.55, 0.3]} tone="rose">Con gái không nhận</Tag>
      </group>

      <Label id="nst_x" p={[-4.2, -0.9, 0.3]} anchor={[-3.6, -0.5, 0.2]} onlySelected />
      <Label id="nst_y" p={[4.15, 0.9, 0.3]} anchor={[3.0, 0.35, 0.2]} onlySelected />
      <Label id="giao_tu" p={[0, -3.15, 0.3]} anchor={[0, -2.2, 0.3]} />
      <Label id="gene_x" p={[3.3, -1.4, 0.3]} anchor={[1.4, -1.1, 0.2]} />
      <Label id="gene_y" p={[-4.15, -1.5, 0.3]} anchor={[-3.4, -1.0, 0.2]} onlySelected />
      {stage === 0 && <Tag p={[0, -2.9, 0.3]} tone="slate">Chim: cái ZW, đực ZZ</Tag>}
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m10_sex_linkage',
  titleVi: 'Di truyền giới tính và liên kết với giới tính',
  titleEn: 'Sex Determination and Sex-Linked Inheritance',
  source: 'SGK Sinh học 12 KNTT – Bài 10',
  parts,
  stages: [
    { titleVi: 'Cặp NST giới tính XX – XY', titleEn: 'XX – XY sex chromosomes', descVi: 'Nữ XX, nam XY; gene SRY trên NST Y khởi động phát triển tinh hoàn. Ở chim, cái ZW và đực ZZ.', descEn: 'Females are XX and males XY; SRY on the Y starts testis development.' },
    { titleVi: 'Tỉ lệ giới tính 1 : 1', titleEn: 'Sex ratio 1 : 1', descVi: 'Bố tạo tinh trùng X và Y bằng nhau, thụ tinh ngẫu nhiên cho con gái : con trai xấp xỉ 1 : 1.', descEn: 'Equal X- and Y-bearing sperm give a sex ratio of about 1 : 1.' },
    { titleVi: 'Gene lặn trên NST X – di truyền chéo', titleEn: 'X-linked recessive inheritance', descVi: 'Mẹ mang allele mù màu/máu khó đông truyền cho con trai; nam chỉ một allele lặn đã mắc bệnh.', descEn: 'Carrier mothers pass X-linked recessive alleles to sons, who show the disease.' },
    { titleVi: 'Gene trên NST Y – truyền thẳng', titleEn: 'Y-linked inheritance', descVi: 'Gene trên NST Y chỉ có ở nam và truyền từ bố cho tất cả con trai, con gái không nhận.', descEn: 'Y-linked genes pass from father to all sons only.' },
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
