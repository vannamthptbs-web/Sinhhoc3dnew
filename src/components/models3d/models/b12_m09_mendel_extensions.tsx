import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Tag, Arrow, Bob, kf } from '../engine';
import { OrgBall, V3 } from './b11_shared';

/** Bài 9 Sinh 12 – Mở rộng Mendel: trội không hoàn toàn, đồng trội/đa allele ABO, tương tác bổ trợ, gene đa hiệu. */
const parts: ModelDef['parts'] = [
  { id: 'hoa_hong', nameVi: 'Hoa hồng – trội không hoàn toàn', nameEn: 'Pink flower – incomplete dominance', ipa: '/ˌɪnkəmˈpliːt ˈdɒmɪnəns/', color: '#ec4899', stages: [0], descVi: 'Lai hoa mõm chó đỏ AA với trắng aa cho F1 toàn hoa hồng Aa; F2 phân tính 1 đỏ : 2 hồng : 1 trắng.', descEn: 'Red AA crossed with white aa gives all pink Aa F1; F2 is 1 red : 2 pink : 1 white.' },
  { id: 'nhom_mau', nameVi: 'Nhóm máu ABO – đa allele, đồng trội', nameEn: 'ABO blood groups – multiple alleles', ipa: '/blʌd ɡruːps/', color: '#dc2626', stages: [1], descVi: 'Gene nhóm máu có ba allele IA, IB, IO; IA và IB đồng trội nên IAIB cho nhóm máu AB có cả kháng nguyên A và B.', descEn: 'Three alleles IA, IB and IO; IA and IB are codominant, so IAIB gives blood group AB.' },
  { id: 'tuong_tac', nameVi: 'Tương tác bổ trợ 9 : 7', nameEn: 'Complementary gene interaction 9 : 7', ipa: '/ˌkɒmplɪˈmentri dʒiːnz/', color: '#7c3aed', stages: [2], descVi: 'Chỉ khi có cả allele trội A và B hoa mới tím (9/16), các kiểu gene còn lại hoa trắng (7/16).', descEn: 'Purple flowers need both dominant A and B alleles (9/16); the rest are white (7/16).' },
  { id: 'da_hieu', nameVi: 'Gene đa hiệu', nameEn: 'Pleiotropic gene', ipa: '/plaɪˈɒtrəpi/', color: '#f59e0b', stages: [3], descVi: 'Một gene ảnh hưởng nhiều tính trạng, ví dụ allele hồng cầu hình liềm gây thiếu máu, tắc mạch và ảnh hưởng nhiều cơ quan.', descEn: 'One gene affects several traits, as the sickle-cell allele affects blood and many organs.' },
];

const Flower: React.FC<{ p: V3; c: string; s?: number; lite?: boolean }> = ({ p, c, s = 1, lite }) => (
  <group position={p} scale={s}>
    <Tube pts={[[0, -0.85, 0], [0.06, -0.3, 0.03], [0, 0.12, 0]]} r={0.045} c="#16a34a" seg={30} />
    {lite ? null : (<><OrgBall p={[-0.24, -0.45, 0.06]} r={0.17} c="#22c55e" s={[1.4, 0.55, 0.7]} rot={[0, 0, 0.5]} amp={0.03} /><OrgBall p={[0.26, -0.28, 0.06]} r={0.17} c="#4ade80" s={[1.4, 0.55, 0.7]} rot={[0, 0, -0.5]} amp={0.03} /></>)}
    {[0, 1, 2, 3, 4].map(i => {
      const a = (i / 5) * Math.PI * 2 + 0.4;
      return lite ? <Ball key={i} p={[Math.cos(a) * 0.27, 0.32 + Math.sin(a) * 0.27, 0.05]} r={0.21} c={c} s={[1, 1, 0.55]} /> : <OrgBall key={i} p={[Math.cos(a) * 0.27, 0.32 + Math.sin(a) * 0.27, 0.05]} r={0.21} c={c} s={[1, 1, 0.55]} amp={0.035} />;
    })}
    <Ball p={[0, 0.32, 0.16]} r={0.14} c="#fde68a" />
  </group>
);

const Rbc: React.FC<{ p: V3; antigens: string[] }> = ({ p, antigens }) => (
  <group position={p}>
    <OrgBall r={0.52} c="#ef4444" s={[1, 1, 0.42]} amp={0.015} />
    <OrgBall p={[0, 0, 0.14]} r={0.3} c="#fca5a5" s={[1, 1, 0.4]} amp={0.015} />
    {antigens.map((c, i) => {
      const a = (i / Math.max(antigens.length, 1)) * Math.PI * 2 + 0.5;
      return (
        <group key={i}>
          <Tube pts={[[Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0.18], [Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0.3]]} r={0.035} c={c} seg={16} />
          <Ball p={[Math.cos(a) * 0.66, Math.sin(a) * 0.66, 0.32]} r={0.1} c={c} />
        </group>
      );
    })}
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => Math.max(0.001, kf(t, [0, 1, 2, 3].map(j => (j === i ? 1 : 0.001))));
  return (
    <group>
      {/* Mốc 0: trội không hoàn toàn */}
      <group scale={w(0)} position={[0, 0.25, 0]}>
        <Part id="hoa_hong">
          <Flower p={[-3.3, 0.9, 0]} c="#dc2626" s={1.25} lite />
          <Flower p={[-1.15, 0.9, 0]} c="#f8fafc" s={1.25} lite />
          <Flower p={[1.35, 0.95, 0.1]} c="#f472b6" s={1.45} />
          {['#dc2626', '#f472b6', '#f472b6', '#f8fafc'].map((c, i) => (
            <Flower key={i} p={[-2.7 + i * 1.55, -1.75, 0.15]} c={c} s={0.95} lite />
          ))}
        </Part>
        <Tag show={stage === 0} p={[-3.3, 2.35, 0.3]} tone="rose">P: đỏ AA</Tag>
        <Tag show={stage === 0} p={[-1.15, 2.35, 0.3]} tone="slate">P: trắng aa</Tag>
        <Arrow a={[-0.35, 1.25, 0.3]} b={[0.55, 1.25, 0.3]} c="#db2777" r={0.04} />
        <Tag show={stage === 0} p={[1.35, 2.55, 0.3]} tone="rose">F1: hồng Aa</Tag>
        <Tag show={stage === 0} p={[0, -0.72, 0.3]} tone="slate">F2: 1 đỏ : 2 hồng : 1 trắng</Tag>
      </group>

      {/* Mốc 1: nhóm máu ABO */}
      <group scale={w(1)} position={[0, 0.35, 0]}>
        <Part id="nhom_mau">
          <Rbc p={[-3.3, 0.75, 0]} antigens={['#0284c7', '#0284c7', '#0284c7']} />
          <Rbc p={[-1.1, 0.75, 0]} antigens={['#f59e0b', '#f59e0b', '#f59e0b']} />
          <Rbc p={[1.1, 0.75, 0.1]} antigens={['#0284c7', '#f59e0b', '#0284c7', '#f59e0b']} />
          <Rbc p={[3.3, 0.75, 0]} antigens={[]} />
          <Bob amp={0.06} speed={1.2}>
            <Rbc p={[-2.2, -1.55, 0.2]} antigens={['#0284c7', '#f59e0b']} />
            <Rbc p={[0.1, -1.75, 0.2]} antigens={['#0284c7']} />
            <Rbc p={[2.3, -1.5, 0.2]} antigens={[]} />
          </Bob>
        </Part>
        <Tag show={stage === 1} p={[-3.3, 1.95, 0.3]} tone="sky">A: IAIA, IAIO</Tag>
        <Tag show={stage === 1} p={[-1.1, 1.95, 0.3]} tone="amber">B: IBIB, IBIO</Tag>
        <Tag show={stage === 1} p={[1.1, 1.95, 0.3]} tone="rose">AB: IAIB đồng trội</Tag>
        <Tag show={stage === 1} p={[3.3, 1.95, 0.3]} tone="slate">O: IOIO</Tag>
      </group>

      {/* Mốc 2: tương tác bổ trợ 9:7 */}
      <group scale={w(2)} position={[0, 0.3, 0]}>
        <OrgBall p={[0, 0.15, -0.45]} r={1} c="#ede9fe" o={0.6} s={[3.4, 2.1, 0.3]} amp={0.008} />
        <Part id="tuong_tac">
          {Array.from({ length: 16 }, (_, i) => {
            const col = i % 8, row = Math.floor(i / 8);
            return <Flower key={i} p={[-3.15 + col * 0.9, 0.95 - row * 1.55, 0.15]} c={i < 9 ? '#7c3aed' : '#f8fafc'} s={0.72} lite />;
          })}
        </Part>
        <Tag show={stage === 2} p={[-1.6, 2.3, 0.3]} tone="slate">9 tím (A–B–)</Tag>
        <Tag show={stage === 2} p={[2.1, 2.3, 0.3]} tone="slate">7 trắng</Tag>
        <Tag show={stage === 2} p={[0, -1.85, 0.3]} tone="rose">F2: 9 : 7 thay vì 9 : 3 : 3 : 1</Tag>
      </group>

      {/* Mốc 3: gene đa hiệu */}
      <group scale={w(3)} position={[0, 0.3, 0]}>
        <Part id="da_hieu">
          <OrgBall p={[-2.6, 0.2, 0.1]} r={0.85} c="#f59e0b" amp={0.03} />
          <Ball p={[-2.85, 0.5, 0.75]} r={0.22} c="#ffffff" o={0.9} />
          {([['#dc2626', 1.55], ['#0284c7', 0.2], ['#16a34a', -1.15]] as const).map(([c, y], i) => (
            <group key={i}>
              <Arrow a={[-1.65, 0.2 + (y - 0.2) * 0.25, 0.3]} b={[0.55, y, 0.3]} c={c} r={0.045} />
              <OrgBall p={[1.55, y, 0.1]} r={0.62} c={c} s={[1.25, 0.85, 0.8]} amp={0.04} />
              <Ball p={[1.3, y + 0.22, 0.55]} r={0.16} c="#ffffff" o={0.9} />
            </group>
          ))}
          {/* hồng cầu liềm minh hoạ */}
          <Tube pts={[[2.85, -1.7, 0.3], [3.45, -1.15, 0.35], [3.15, -0.55, 0.3]]} r={0.17} c="#dc2626" seg={40} />
        </Part>
        <Tag show={stage === 3} p={[-2.6, 1.55, 0.3]} tone="amber">1 gene đột biến</Tag>
        <Tag show={stage === 3} p={[1.55, 2.45, 0.3]} tone="rose">Hồng cầu biến dạng</Tag>
        <Tag show={stage === 3} p={[1.55, 1.05, 0.3]} tone="sky">Thiếu máu, tắc mạch</Tag>
        <Tag show={stage === 3} p={[1.55, -0.32, 0.3]} tone="emerald">Ảnh hưởng nhiều cơ quan</Tag>
      </group>

      <Label id="hoa_hong" p={[3.6, 2.2, 0.3]} anchor={[1.9, 1.5, 0.2]} onlySelected />
      <Label id="nhom_mau" p={[0, -2.65, 0.3]} anchor={[0.1, -1.9, 0.3]} />
      <Label id="tuong_tac" p={[0, -2.7, 0.3]} anchor={[0, -1.6, 0.3]} />
      <Label id="da_hieu" p={[-2.6, -1.7, 0.3]} anchor={[-2.6, -0.8, 0.3]} />
      {stage === 0 && <Tag p={[3.35, -1.6, 0.3]} tone="emerald">Dị hợp = trung gian</Tag>}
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
