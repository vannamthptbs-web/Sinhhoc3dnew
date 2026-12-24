import React from 'react';
import { ModelDef, Part, Label, Tag, Arrow, Damp, kf } from '../engine';
import { Chromosome, SpermCell, OvumCell } from '../kits/nst';

/** Bài 10 Sinh 12 – Di truyền giới tính: XX/XY, tỉ lệ 1:1, gene trên X di truyền chéo, gene trên Y truyền thẳng. */
const parts: ModelDef['parts'] = [
  { id: 'nst_x', nameVi: 'Nhiễm sắc thể X', nameEn: 'X chromosome', ipa: '/eks ˈkrəʊməsəʊm/', color: '#db2777', descVi: 'NST giới tính lớn, mang nhiều gene; nữ có hai NST X, nam có một NST X nhận từ mẹ.', descEn: 'The larger sex chromosome carrying many genes; females have two, males one from their mother.' },
  { id: 'nst_y', nameVi: 'Nhiễm sắc thể Y', nameEn: 'Y chromosome', ipa: '/waɪ ˈkrəʊməsəʊm/', color: '#0284c7', descVi: 'NST giới tính nhỏ, mang gene SRY khởi động phát triển tinh hoàn; chỉ truyền từ bố sang con trai.', descEn: 'The smaller sex chromosome with the SRY gene; passed only from father to son.' },
  { id: 'giao_tu', nameVi: 'Giao tử X và Y – tỉ lệ 1 : 1', nameEn: 'X and Y gametes – 1 : 1 ratio', ipa: '/ˈeks ənd ˈwaɪ ˈɡæmiːts ˈwʌn tə ˈwʌn ˈreɪʃiəʊ/', color: '#f59e0b', stages: [1], descVi: 'Bố tạo tinh trùng chứa X và chứa Y bằng nhau; thụ tinh ngẫu nhiên cho tỉ lệ con gái : con trai xấp xỉ 1 : 1.', descEn: 'Fathers make equal X- and Y-bearing sperm, giving a sex ratio of about 1 : 1.' },
  { id: 'gene_x', nameVi: 'Gene lặn trên NST X (mù màu, máu khó đông)', nameEn: 'Recessive X-linked genes', ipa: '/seks lɪŋkt dʒiːnz/', color: '#7c3aed', stages: [2], descVi: 'Nam chỉ cần một allele lặn trên NST X đã biểu hiện bệnh; mẹ mang allele bệnh truyền cho con trai – di truyền chéo.', descEn: 'Males show X-linked recessive disease with one allele; carrier mothers pass it to sons.' },
  { id: 'gene_y', nameVi: 'Gene trên NST Y – truyền thẳng', nameEn: 'Y-linked genes', ipa: '/waɪ lɪŋkt dʒiːnz/', color: '#16a34a', stages: [3], descVi: 'Gene trên vùng không tương đồng của NST Y chỉ có ở nam, truyền từ bố cho tất cả con trai.', descEn: 'Y-linked genes occur only in males and pass from father to all sons.' },
];

type P3 = [number, number, number];
/** NST X: lớn, vai ngắn 0,39; NST Y nhỏ. mark: màu băng đánh dấu allele */
const ChrX: React.FC<{ p?: P3; s?: number; mark?: string; dup?: boolean; c?: string }> = ({ p = [0, 0, 0], s = 1, mark, dup = false, c = '#cf6a9c' }) => <Chromosome p={p} s={s} a={0.9} b={1.4} r={0.2} dup={dup} seed={5} c={c} bands={mark ? [{ from: 0.84, to: 0.92, c: mark }] : []} />;
const ChrY: React.FC<{ p?: P3; s?: number; mark?: string; sry?: boolean; dup?: boolean }> = ({ p = [0, 0, 0], s = 1, mark, sry, dup = false }) => <Chromosome p={p} s={s} a={0.3} b={0.62} r={0.18} dup={dup} seed={8} c="#4d9d8b" bands={[...(sry ? [{ from: 0.06, to: 0.2, c: '#f0b429' }] : []), ...(mark ? [{ from: 0.62, to: 0.8, c: mark }] : [])]} />;
/** Kí hiệu phả hệ: ○ nữ, □ nam; sick tô đặc; carrier chấm giữa */
const Sym: React.FC<{ p: P3; f?: boolean; sick?: boolean; carrier?: boolean; s?: number }> = ({ p, f, sick, carrier, s = 0.32 }) => <group position={p} scale={s}>{f ? <mesh><torusGeometry args={[0.92, 0.09, 16, 60]} /><meshStandardMaterial color="#1e293b" /></mesh> : <>{([[0, 0.88, 1.94, 0.18], [0, -0.88, 1.94, 0.18], [0.88, 0, 0.18, 1.94], [-0.88, 0, 0.18, 1.94]] as number[][]).map((b, i) => <mesh key={i} position={[b[0], b[1], 0]}><boxGeometry args={[b[2], b[3], 0.18]} /><meshStandardMaterial color="#1e293b" /></mesh>)}</>}<mesh position={[0, 0, -0.04]} rotation={f ? [Math.PI / 2, 0, 0] : [0, 0, 0]}>{f ? <cylinderGeometry args={[0.92, 0.92, 0.06, 60]} /> : <boxGeometry args={[1.8, 1.8, 0.06]} />}<meshStandardMaterial color={sick ? '#1e293b' : '#ffffff'} /></mesh>{carrier && <mesh position={[0, 0, 0.06]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.24, 0.24, 0.06, 32]} /><meshStandardMaterial color="#1e293b" /></mesh>}</group>;
const Ln: React.FC<{ a: P3; b: P3 }> = ({ a, b }) => <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]]}><boxGeometry args={[Math.abs(a[0] - b[0]) + 0.04, Math.abs(a[1] - b[1]) + 0.04, 0.04]} /><meshStandardMaterial color="#1e293b" /></mesh>;
/** Khung gia đình: bố mẹ hàng trên, bốn con hàng dưới */
const Fam: React.FC = () => <group><Ln a={[-1.55, 1.95, 0]} b={[1.55, 1.95, 0]} /><Ln a={[0, 1.95, 0]} b={[0, 0.55, 0]} /><Ln a={[-3.75, 0.55, 0]} b={[3.75, 0.55, 0]} />{[-3.75, -1.25, 1.25, 3.75].map(x => <Ln key={x} a={[x, 0.55, 0]} b={[x, 0.15, 0]} />)}</group>;
const H = Math.PI / 2;
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="nst_x"><ChrX p={[-3.7, 0.45, 0]} s={1.25} dup /><ChrX p={[-2.0, 0.45, 0]} s={1.25} dup /><ChrX p={[0.6, 0.45, 0]} s={1.25} dup /></Part><Part id="nst_y"><ChrY p={[2.3, 0.45, 0]} s={1.25} sry dup /></Part>
        <Tag show={stage === 0} p={[-2.85, 2.5, 0]} tone="rose">Nữ: XX</Tag><Tag show={stage === 0} p={[1.6, 2.5, 0]} tone="sky">Nam: XY</Tag><Tag show={stage === 0} p={[3.65, 1.5, 0]} tone="amber">Vàng: gene SRY, khởi động hình thành tinh hoàn</Tag><Tag show={stage === 0} p={[3.55, -0.35, 0]} tone="slate">Y nhỏ, ít gene</Tag><Tag show={stage === 0} p={[-2.8, -1.85, 0]} tone="slate">X lớn, nhiều gene</Tag>
        <Tag show={stage === 0} p={[0.4, -2.6, 0]} tone="emerald">Loài khác: chim trống ZZ, chim mái ZW; châu chấu cái XX, đực XO</Tag>
      </Damp>
      <Damp exact s={w(1)}>
        <Part id="giao_tu"><SpermCell p={[-1.35, 1.35, 0]} s={1.05}><ChrX p={[0, 0.03, 0]} s={0.2} /></SpermCell><SpermCell p={[-1.35, -1.25, 0]} s={1.05}><ChrY p={[0, 0.06, 0]} s={0.3} /></SpermCell><OvumCell p={[1.25, 0.05, 0]} r={1.15}><ChrX p={[0, 0.15, 0]} s={0.52} /></OvumCell></Part>
        <Arrow a={[2.75, 0.6, 0.2]} b={[3.3, 1.05, 0.2]} c="#c05a93" r={0.04} /><Arrow a={[2.75, -0.5, 0.2]} b={[3.3, -0.95, 0.2]} c="#3b82b0" r={0.04} />
        <Part id="nst_x"><ChrX p={[3.95, 1.45, 0]} s={0.55} /><ChrX p={[4.45, 1.45, 0]} s={0.55} /><ChrX p={[3.95, -1.25, 0]} s={0.55} /></Part><Part id="nst_y"><ChrY p={[4.45, -1.2, 0]} s={0.55} /></Part>
        <Tag show={stage === 1} p={[-2.3, 2.2, 0]} tone="rose">Tinh trùng mang X: 50%</Tag><Tag show={stage === 1} p={[-2.3, -2.1, 0]} tone="sky">Tinh trùng mang Y: 50%</Tag><Tag show={stage === 1} p={[1.25, 1.7, 0]} tone="amber">Trứng luôn mang X</Tag><Tag show={stage === 1} p={[4.2, 2.6, 0]} tone="rose">XX: con gái</Tag><Tag show={stage === 1} p={[4.2, -2.35, 0]} tone="sky">XY: con trai</Tag><Tag show={stage === 1} p={[0.6, -2.75, 0]} tone="slate">Hai loại tinh trùng bằng nhau nên tỉ lệ trai : gái xấp xỉ 1 : 1</Tag>
      </Damp>
      <Damp exact s={w(2)}>
        <Fam /><Part id="gene_x"><Sym p={[-1.95, 1.95, 0]} f carrier /><Sym p={[1.95, 1.95, 0]} /><Sym p={[-3.75, -0.2, 0]} f /><Sym p={[-1.25, -0.2, 0]} f carrier /><Sym p={[1.25, -0.2, 0]} /><Sym p={[3.75, -0.2, 0]} sick /></Part>
        <Part id="nst_x"><ChrX p={[-3.25, 2.1, 0]} s={0.5} /><ChrX p={[-2.75, 2.1, 0]} s={0.5} mark="#d0261e" /><ChrX p={[2.75, 2.1, 0]} s={0.5} /><ChrX p={[-4.0, -1.35, 0]} s={0.5} /><ChrX p={[-3.5, -1.35, 0]} s={0.5} /><ChrX p={[-1.5, -1.35, 0]} s={0.5} mark="#d0261e" /><ChrX p={[-1.0, -1.35, 0]} s={0.5} /><ChrX p={[1.0, -1.35, 0]} s={0.5} /><ChrX p={[3.5, -1.35, 0]} s={0.5} mark="#d0261e" /></Part><Part id="nst_y"><ChrY p={[3.25, 2.15, 0]} s={0.5} /><ChrY p={[1.5, -1.3, 0]} s={0.5} /><ChrY p={[4.0, -1.3, 0]} s={0.5} /></Part>
        <Tag show={stage === 2} p={[-3.4, 3.1, 0]} tone="rose">Mẹ X<sup>H</sup>X<sup>h</sup>: khoẻ, mang allele bệnh</Tag><Tag show={stage === 2} p={[3.2, 3.1, 0]} tone="sky">Bố X<sup>H</sup>Y: khoẻ</Tag><Tag show={stage === 2} p={[-3.75, -2.3, 0]} tone="slate">Gái X<sup>H</sup>X<sup>H</sup></Tag><Tag show={stage === 2} p={[-1.25, -2.3, 0]} tone="amber">Gái X<sup>H</sup>X<sup>h</sup> mang gene</Tag><Tag show={stage === 2} p={[1.25, -2.3, 0]} tone="slate">Trai X<sup>H</sup>Y</Tag><Tag show={stage === 2} p={[3.75, -2.3, 0]} tone="rose">Trai X<sup>h</sup>Y: mắc bệnh</Tag><Tag show={stage === 2} p={[0, -3.0, 0]} tone="slate">Băng đỏ: allele lặn gây bệnh (máu khó đông, mù màu). Con trai nhận X<sup>h</sup> từ mẹ</Tag>
      </Damp>
      <Damp exact s={w(3)}>
        <Fam /><Part id="gene_y"><Sym p={[-1.95, 1.95, 0]} f /><Sym p={[1.95, 1.95, 0]} sick /><Sym p={[-3.75, -0.2, 0]} f /><Sym p={[-1.25, -0.2, 0]} f /><Sym p={[1.25, -0.2, 0]} sick /><Sym p={[3.75, -0.2, 0]} sick /></Part>
        <Part id="nst_x"><ChrX p={[-3.25, 2.1, 0]} s={0.5} /><ChrX p={[-2.75, 2.1, 0]} s={0.5} /><ChrX p={[2.75, 2.1, 0]} s={0.5} /><ChrX p={[-4.0, -1.35, 0]} s={0.5} /><ChrX p={[-3.5, -1.35, 0]} s={0.5} /><ChrX p={[-1.5, -1.35, 0]} s={0.5} /><ChrX p={[-1.0, -1.35, 0]} s={0.5} /><ChrX p={[1.0, -1.35, 0]} s={0.5} /><ChrX p={[3.5, -1.35, 0]} s={0.5} /></Part><Part id="nst_y"><ChrY p={[3.25, 2.15, 0]} s={0.6} mark="#7a3fb8" /><ChrY p={[1.5, -1.3, 0]} s={0.6} mark="#7a3fb8" /><ChrY p={[4.0, -1.3, 0]} s={0.6} mark="#7a3fb8" /></Part>
        <Tag show={stage === 3} p={[3.2, 3.1, 0]} tone="sky">Bố có tính trạng do gene trên Y</Tag><Tag show={stage === 3} p={[-2.5, -2.3, 0]} tone="slate">Con gái: không ai có</Tag><Tag show={stage === 3} p={[2.5, -2.3, 0]} tone="emerald">Con trai: tất cả đều có</Tag><Tag show={stage === 3} p={[0, -3.0, 0]} tone="slate">Truyền thẳng: Y chỉ đi từ bố sang con trai (băng tím là allele)</Tag>
      </Damp>
      <Label id="nst_x" p={[-4.4, 1.6, 0.4]} anchor={[-3.6, 1.1, 0.3]} onlySelected /><Label id="nst_y" p={[4.4, 2.2, 0.4]} anchor={[2.5, 0.9, 0.3]} onlySelected /><Label id="giao_tu" p={[0, 2.9, 0.4]} anchor={[0.7, 0.9, 0.4]} onlySelected /><Label id="gene_x" p={[0, 1.4, 0.4]} anchor={[3.6, 0.1, 0.2]} onlySelected /><Label id="gene_y" p={[0, 1.4, 0.4]} anchor={[3.6, 0.1, 0.2]} onlySelected />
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
