import React from 'react';
import { ModelDef, Part, Label, Tag, Arrow, Damp, kf } from '../engine';
import { Board, Daisies, CurveArrow, word } from '../kits/sinh-thai';
import { Snapdragon, AntigenCell } from '../kits/nst';

/** Bài 9 Sinh 12 – Mở rộng Mendel: trội không hoàn toàn, đồng trội/đa allele ABO, tương tác bổ trợ, gene đa hiệu. */
import { HbsFiberPdb } from '../kits/pdb';
import { RedCellNormal, RedCellSickle, CapillaryClog } from '../kits/c5-bai04';
import { HeartGLB } from '../kits/organ';
const parts: ModelDef['parts'] = [
  { id: 'hoa_hong', nameVi: 'Hoa hồng – trội không hoàn toàn', nameEn: 'Pink flower – incomplete dominance', ipa: '/ˈpɪŋk ˈflaʊə ˌɪnkəmˈpliːt ˈdɒmɪnəns/', color: '#ec4899', stages: [0], descVi: 'Lai hoa mõm chó đỏ AA với trắng aa cho F1 toàn hoa hồng Aa; F2 phân tính 1 đỏ : 2 hồng : 1 trắng.', descEn: 'Red AA crossed with white aa gives all pink Aa F1; F2 is 1 red : 2 pink : 1 white.' },
  { id: 'nhom_mau', nameVi: 'Nhóm máu ABO – đa allele, đồng trội', nameEn: 'ABO blood groups – multiple alleles', ipa: '/ˌeɪ biː ˈəʊ blʌd ɡruːps ˈmʌltɪpl əˈliːlz/', color: '#dc2626', stages: [1], descVi: 'Gene nhóm máu có ba allele IA, IB, IO; IA và IB đồng trội nên IAIB cho nhóm máu AB có cả kháng nguyên A và B.', descEn: 'Three alleles IA, IB and IO; IA and IB are codominant, so IAIB gives blood group AB.' },
  { id: 'tuong_tac', nameVi: 'Tương tác bổ trợ 9 : 7', nameEn: 'Complementary gene interaction 9 : 7', ipa: '/ˌkɒmplɪˈmentri ˈdʒiːn ˌɪntəˈrækʃn ˈnaɪn tə ˈsevən/', color: '#7c3aed', stages: [2], descVi: 'Chỉ khi có cả allele trội A và B hoa mới tím (9/16), các kiểu gene còn lại hoa trắng (7/16).', descEn: 'Purple flowers need both dominant A and B alleles (9/16); the rest are white (7/16).' },
  { id: 'da_hieu', nameVi: 'Gene đa hiệu', nameEn: 'Pleiotropic gene', ipa: '/plaɪəˈtrəʊpɪk ˈdʒiːn/', color: '#f59e0b', stages: [3], descVi: 'Một gene ảnh hưởng nhiều tính trạng, ví dụ allele hồng cầu hình liềm gây thiếu máu, tắc mạch và ảnh hưởng nhiều cơ quan.', descEn: 'One gene affects several traits, as the sickle-cell allele affects blood and many organs.' },
];

/** Bảng Punnett: vẽ ô, tên giao tử; hạt/hoa 3D đặt trước mặt bảng */
const Grid: React.FC<{ k: string; gam: string[]; s?: number; p?: [number, number, number]; cell: (r: number, c: number) => React.ReactNode; text: (r: number, c: number) => string }> = ({ k, gam, s = 1, p = [0, 0, 0], cell, text }) => {
  const n = gam.length, W = n + 1.0, u = 1;
  return <group position={p} scale={s}><Board w={W} h={W} k={k} draw={(x, w, h) => { const q = w / W; x.fillStyle = '#f3efe2'; x.fillRect(0, 0, w, h); gam.forEach((g, i) => { [[1 + i, 0], [0, 1 + i]].forEach(([c, r]) => { x.fillStyle = '#dbe7f3'; x.beginPath(); x.arc((c + 0.5) * q, (r + 0.5) * q, q * 0.36, 0, 7); x.fill(); x.strokeStyle = '#46607e'; x.lineWidth = 5; x.stroke(); word(x, g, (c + 0.5) * q, (r + 0.5) * q + q * 0.11, '#14303f', q * 0.32, 700); }); }); for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { x.fillStyle = '#ffffff'; x.fillRect((c + 1) * q + 4, (r + 1) * q + 4, q - 8, q - 8); x.strokeStyle = '#94a3b8'; x.lineWidth = 4; x.strokeRect((c + 1) * q + 4, (r + 1) * q + 4, q - 8, q - 8); word(x, text(r, c), (c + 1.5) * q, (r + 1.93) * q - q * 0.03, '#334155', q * 0.2, 700); } word(x, '♂', 0.72 * q, 0.42 * q, '#46607e', q * 0.3, 600); word(x, '♀', 0.28 * q, 0.85 * q, '#46607e', q * 0.3, 600); }} />{gam.map((_, r) => gam.map((__, c) => <group key={`${r}${c}`} position={[(c + 1.5 - W / 2) * u, (W / 2 - r - 1.42) * u, 0.2]}>{cell(r, c)}</group>))}</group>;
};
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="hoa_hong">
          <Snapdragon p={[-4.35, -0.75, 0]} s={1.25} c="#c81e35" /><Snapdragon p={[-2.75, -0.75, 0]} s={1.25} c="#ffffff" /><Arrow a={[-1.75, 0.8, 0.2]} b={[-1.15, 0.8, 0.2]} c="#475569" r={0.04} /><Snapdragon p={[-0.35, -0.75, 0]} s={1.25} c="#f08cae" />
          <Arrow a={[0.6, 0.8, 0.2]} b={[1.2, 0.8, 0.2]} c="#475569" r={0.04} />{(['#c81e35', '#f08cae', '#f08cae', '#ffffff'] as string[]).map((c, i) => <Snapdragon key={i} p={[1.85 + i * 0.98, -0.75, 0]} s={1.12} c={c} />)}
        </Part>
        <Tag show={stage === 0} p={[-4.3, -1.0, 0.4]} tone="rose">P: đỏ AA</Tag><Tag show={stage === 0} p={[-2.7, -1.0, 0.4]} tone="slate">× trắng aa</Tag><Tag show={stage === 0} p={[-0.35, -1.0, 0.4]} tone="rose">F₁: hồng Aa</Tag><Tag show={stage === 0} p={[3.3, -1.0, 0.4]} tone="slate">F₂: 1 đỏ : 2 hồng : 1 trắng</Tag>
        <Tag show={stage === 0} p={[0, -2.1, 0.4]} tone="emerald">Trội không hoàn toàn: thể dị hợp có màu trung gian</Tag>
      </Damp>
      <Damp exact s={w(1)}>
        <Part id="nhom_mau"><AntigenCell p={[-3.9, 0.45, 0]} s={1.02} ag="A" /><AntigenCell p={[-1.3, 0.45, 0]} s={1.02} ag="B" /><AntigenCell p={[1.3, 0.45, 0]} s={1.02} ag="AB" /><AntigenCell p={[3.9, 0.45, 0]} s={1.02} ag="O" /></Part>
        <Tag show={stage === 1} p={[-3.9, 1.95, 0]} tone="sky">Nhóm A</Tag><Tag show={stage === 1} p={[-1.3, 1.95, 0]} tone="amber">Nhóm B</Tag><Tag show={stage === 1} p={[1.3, 1.95, 0]} tone="rose">Nhóm AB</Tag><Tag show={stage === 1} p={[3.9, 1.95, 0]} tone="slate">Nhóm O</Tag>
        <Tag show={stage === 1} p={[-3.9, -1.0, 0.4]} tone="slate">I<sup>A</sup>I<sup>A</sup>, I<sup>A</sup>I<sup>O</sup></Tag><Tag show={stage === 1} p={[-1.3, -1.0, 0.4]} tone="slate">I<sup>B</sup>I<sup>B</sup>, I<sup>B</sup>I<sup>O</sup></Tag><Tag show={stage === 1} p={[1.3, -1.0, 0.4]} tone="slate">I<sup>A</sup>I<sup>B</sup></Tag><Tag show={stage === 1} p={[3.9, -1.0, 0.4]} tone="slate">I<sup>O</sup>I<sup>O</sup></Tag>
        <Tag show={stage === 1} p={[-1.9, -1.9, 0.4]} tone="sky">Hạt xanh: kháng nguyên A</Tag><Tag show={stage === 1} p={[1.7, -1.9, 0.4]} tone="amber">Hạt vàng: kháng nguyên B</Tag><Tag show={stage === 1} p={[0, -2.6, 0.4]} tone="emerald">I<sup>A</sup> và I<sup>B</sup> đồng trội: nhóm AB có cả hai kháng nguyên</Tag>
      </Damp>
      <Damp exact s={w(2)}>
        <Part id="tuong_tac"><Grid k="b09-97" gam={['AB', 'Ab', 'aB', 'ab']} s={1.08} p={[-1.9, 0.1, 0]} text={(r, c) => { const G = ['AB', 'Ab', 'aB', 'ab'], j = (i: number) => [G[r][i], G[c][i]].sort().join(''); return j(0) + j(1); }} cell={(r, c) => { const G = ['AB', 'Ab', 'aB', 'ab'], tim = (G[r][0] === 'A' || G[c][0] === 'A') && (G[r][1] === 'B' || G[c][1] === 'B'); return <group rotation={[0.55, 0, 0]} position={[0, 0, -0.05]}><Daisies at={[[0, 0]]} h={0.04} r={0.25} c={tim ? '#7a3fb8' : '#ffffff'} /></group>; }} /><group position={[2.6, 0.75, 0]} rotation={[0.5, 0, 0]}><Daisies at={[[0, 0]]} h={0.05} r={0.62} c="#7a3fb8" /></group><group position={[2.6, -1.0, 0]} rotation={[0.5, 0, 0]}><Daisies at={[[0, 0]]} h={0.05} r={0.62} c="#ffffff" /></group></Part>
        <Tag show={stage === 2} p={[4.2, 0.95, 0]} tone="slate">9 hoa tím: A–B–</Tag><Tag show={stage === 2} p={[4.2, -0.8, 0]} tone="slate">7 hoa trắng: còn lại</Tag><Tag show={stage === 2} p={[3.3, 2.3, 0]} tone="sky">Cần đủ cả A và B mới tạo sắc tố</Tag><Tag show={stage === 2} p={[3.2, -2.2, 0]} tone="rose">F₂: 9 : 7 thay cho 9 : 3 : 3 : 1</Tag>
      </Damp>
      <Damp exact s={w(3)}>
        <Part id="da_hieu">
          <HbsFiberPdb p={[-3.9, 0.35, 0]} s={0.95} /><Arrow a={[-2.75, 0.35, 0.3]} b={[-2.15, 0.35, 0.3]} c="#475569" r={0.04} /><RedCellSickle p={[-0.95, 0.75, 0]} s={0.95} rotZ={0.5} /><RedCellSickle p={[-0.6, -0.25, 0.1]} s={0.8} rotZ={-0.35} />
          {([[[0.35, 0.95, 0.2], [0.9, 1.5, 0.2], [1.75, 1.75, 0.2]], [[0.45, 0.3, 0.2], [1.0, 0.25, 0.2], [1.75, 0.15, 0.2]], [[0.35, -0.4, 0.2], [0.9, -1.0, 0.2], [1.75, -1.4, 0.2]]] as [number, number, number][][]).map((q, i) => <CurveArrow key={i} pts={q} c="#b3452f" r={0.035} />)}
          <group position={[3.55, 1.85, 0]} scale={0.62}><CapillaryClog p={[0, 0, 0]} /></group><RedCellNormal p={[2.65, 0.2, 0]} s={0.62} /><RedCellNormal p={[3.75, 0.0, 0]} s={0.55} rot={[0.5, 0.3, -0.4]} /><HeartGLB scale={11} offset={[3.0, -1.55, 0]} rotation={[0, -0.3, 0]} />
        </Part>
        <Tag show={stage === 3} p={[-3.9, 1.75, 0]} tone="amber">Một gene đột biến tạo hemoglobin S</Tag><Tag show={stage === 3} p={[-0.8, 1.75, 0]} tone="rose">Hồng cầu hình liềm</Tag><Tag show={stage === 3} p={[3.5, 2.75, 0]} tone="slate">Tắc mạch, đau</Tag><Tag show={stage === 3} p={[4.75, 0.45, 0]} tone="sky">Thiếu máu</Tag><Tag show={stage === 3} p={[4.45, -1.5, 0]} tone="emerald">Hại tim, thận, lách</Tag><Tag show={stage === 3} p={[-1.6, -1.8, 0]} tone="slate">Một gene ảnh hưởng tới nhiều tính trạng: gene đa hiệu</Tag>
      </Damp>
      <Label id="hoa_hong" p={[0, 2.9, 0.4]} anchor={[-0.35, 1.7, 0.2]} onlySelected /><Label id="nhom_mau" p={[0, 2.9, 0.4]} anchor={[1.3, 1.1, 0.4]} onlySelected /><Label id="tuong_tac" p={[3.6, 3.0, 0.4]} anchor={[2.7, 1.0, 0.2]} onlySelected /><Label id="da_hieu" p={[-3.2, 2.7, 0.4]} anchor={[-3.6, 0.8, 0.4]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m09_mendel_extensions',
  titleVi: 'Mở rộng học thuyết Mendel',
  titleEn: "Extensions of Mendel's Theory",
  source: 'SGK Sinh học 12 KNTT – Bài 9',
  parts,
  stages: [
    { titleVi: 'Trội không hoàn toàn', titleEn: 'Incomplete dominance', descVi: 'Hoa mõm chó đỏ × trắng cho F1 hoa hồng; F2 tỉ lệ 1 đỏ : 2 hồng : 1 trắng, kiểu hình trùng tỉ lệ kiểu gene.', descEn: 'Red × white snapdragons give pink F1 and a 1 : 2 : 1 F2 ratio.' },
    { titleVi: 'Đa allele và đồng trội – nhóm máu ABO', titleEn: 'Multiple alleles and codominance', descVi: 'Ba allele IA, IB, IO tạo bốn nhóm máu; IAIB đồng trội cho nhóm máu AB.', descEn: 'Alleles IA, IB and IO make four blood groups; IAIB is codominant AB.' },
    { titleVi: 'Tương tác gene bổ trợ', titleEn: 'Complementary gene interaction', descVi: 'Hai gene không allele cùng chi phối màu hoa: F2 tỉ lệ 9 tím : 7 trắng thay vì 9 : 3 : 3 : 1.', descEn: 'Two non-allelic genes give a 9 : 7 F2 ratio instead of 9 : 3 : 3 : 1.' },
    { titleVi: 'Tác động đa hiệu của gene', titleEn: 'Pleiotropy', descVi: 'Một gene ảnh hưởng nhiều tính trạng; allele vẫn phân li theo quy luật Mendel.', descEn: 'One gene affects several traits while alleles still segregate as Mendel described.' },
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
