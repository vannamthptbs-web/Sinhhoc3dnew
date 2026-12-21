import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Tag, Arrow, Bob, kf } from '../engine';
import { OrgBall, V3 } from './b11_shared';

/** Bài 13 Sinh 12 – Di truyền người/y học: phả hệ, karyotype + DNA, sàng lọc/tư vấn, liệu pháp gene. */
const parts: ModelDef['parts'] = [
  { id: 'pha_he', nameVi: 'Phả hệ gia đình', nameEn: 'Family pedigree', ipa: '/ˈpedɪɡriː/', color: '#0284c7', stages: [0], descVi: 'Theo dõi tính trạng qua nhiều thế hệ để xác định gene trội/lặn, trên NST thường hay NST giới tính; bố mẹ bình thường sinh con bệnh chứng tỏ allele lặn.', descEn: 'Tracing a trait through generations reveals dominant or recessive inheritance.' },
  { id: 'xet_nghiem', nameVi: 'Karyotype và xét nghiệm DNA', nameEn: 'Karyotype and DNA testing', ipa: '/ˈkæriətaɪp/', color: '#7c3aed', stages: [1], descVi: 'Phân tích bộ NST phát hiện thừa NST 21; xét nghiệm DNA phát hiện allele đột biến gây bệnh hồng cầu hình liềm, máu khó đông.', descEn: 'Karyotyping detects extra chromosome 21; DNA tests find disease alleles.' },
  { id: 'sang_loc', nameVi: 'Tư vấn di truyền và sàng lọc', nameEn: 'Genetic counselling and screening', ipa: '/dʒəˈnetɪk ˈkaʊnsəlɪŋ/', color: '#16a34a', stages: [2], descVi: 'Sàng lọc trước sinh và sơ sinh phát hiện sớm bệnh di truyền; tư vấn giúp gia đình hiểu nguy cơ và chủ động quyết định.', descEn: 'Prenatal and newborn screening detect disorders early; counselling explains risks.' },
  { id: 'lieu_phap_gene', nameVi: 'Liệu pháp gene bằng vector', nameEn: 'Gene therapy with a vector', ipa: '/dʒiːn ˈθerəpi/', color: '#db2777', stages: [3], descVi: 'Vector virus đã biến đổi mang gene bình thường vào tế bào người bệnh, bù đắp gene đột biến.', descEn: 'A modified viral vector delivers a normal gene into patient cells.' },
];

const Person: React.FC<{ p: V3; female: boolean; affected?: boolean; carrier?: boolean; s?: number }> = ({ p, female, affected, carrier, s = 1 }) => (
  <group position={p} scale={s}>
    <OrgBall p={[0, 0.55, 0]} r={0.34} c={affected ? '#7c3aed' : '#fcd9b8'} amp={0.02} />
    <OrgBall p={[0, -0.25, 0]} r={0.5} c={affected ? '#a78bfa' : female ? '#f472b6' : '#38bdf8'} s={[0.95, 1.25, 0.75]} amp={0.03} />
    {carrier && <Ball p={[0, -0.2, 0.42]} r={0.16} c="#7c3aed" />}
  </group>
);

const MiniChr: React.FC<{ p: V3; c: string; s?: number }> = ({ p, c, s = 1 }) => (
  <group position={p} scale={s}>
    <Tube pts={[[-0.12, 0.85, 0], [-0.04, 0.15, 0.03], [-0.1, -0.85, 0]]} r={0.13} c={c} seg={30} />
    <Tube pts={[[0.12, 0.85, 0], [0.04, 0.15, -0.03], [0.1, -0.85, 0]]} r={0.13} c={c} seg={30} />
    <Ball p={[0, 0.15, 0.08]} r={0.15} c="#fef3c7" />
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => Math.max(0.001, kf(t, [0, 1, 2, 3].map(j => (j === i ? 1 : 0.001))));
  const karyoColors = ['#0284c7', '#16a34a', '#f59e0b', '#db2777', '#7c3aed', '#0d9488'];
  return (
    <group>
      {/* Mốc 0: phả hệ 3 thế hệ */}
      <group scale={w(0)} position={[0, 0.35, 0]}>
        <Part id="pha_he">
          <Person p={[-2.9, 1.75, 0]} female carrier s={0.85} />
          <Person p={[-1.15, 1.75, 0]} female={false} carrier s={0.85} />
          <Tube pts={[[-2.4, 1.55, 0.2], [-1.65, 1.55, 0.2]]} r={0.035} c="#64748b" seg={12} />
          <Tube pts={[[-2.0, 1.55, 0.2], [-2.0, 0.95, 0.2], [-3.4, 0.95, 0.2], [-0.6, 0.95, 0.2]]} r={0.035} c="#64748b" seg={40} />
          <Person p={[-3.4, 0.15, 0]} female s={0.85} />
          <Person p={[-2.0, 0.15, 0]} female={false} affected s={0.85} />
          <Person p={[-0.6, 0.15, 0]} female carrier s={0.85} />
          <Person p={[1.15, 0.15, 0]} female={false} s={0.85} />
          <Tube pts={[[-0.1, -0.05, 0.2], [0.65, -0.05, 0.2]]} r={0.035} c="#64748b" seg={12} />
          <Tube pts={[[0.28, -0.05, 0.2], [0.28, -0.65, 0.2], [-0.35, -0.65, 0.2], [0.9, -0.65, 0.2]]} r={0.035} c="#64748b" seg={40} />
          <Person p={[-0.35, -1.45, 0]} female={false} s={0.8} />
          <Person p={[0.9, -1.45, 0]} female affected s={0.8} />
          <Bob amp={0.05} speed={1.1}>
            <OrgBall p={[3.15, 1.35, 0.1]} r={0.62} c="#dbeafe" o={0.8} amp={0.02} />
            <Ball p={[3.15, 1.35, 0.6]} r={0.24} c="#7c3aed" />
          </Bob>
        </Part>
        <Tag show={stage === 0} p={[-2.0, 2.85, 0.3]} tone="slate">Bố mẹ bình thường, mang allele lặn</Tag>
        <Tag show={stage === 0} p={[-2.0, -0.85, 0.3]} tone="rose">Con mắc bệnh: allele lặn</Tag>
        <Tag show={stage === 0} p={[3.15, 2.35, 0.3]} tone="sky">Chấm tím: mang allele bệnh</Tag>
      </group>

      {/* Mốc 1: karyotype + ống DNA */}
      <group scale={w(1)} position={[0, 0.35, 0]}>
        <OrgBall p={[-1.55, 0.35, -0.45]} r={1} c="#ede9fe" o={0.6} s={[2.5, 1.85, 0.3]} amp={0.008} />
        <Part id="xet_nghiem">
          {Array.from({ length: 12 }, (_, i) => {
            const col = i % 6, row = Math.floor(i / 6);
            return <MiniChr key={i} p={[-3.55 + col * 0.8, 1.05 - row * 1.45, 0.1]} c={karyoColors[i % 6]} s={0.72} />;
          })}
          {/* NST 21 thừa, khoanh đỏ */}
          <MiniChr p={[0.35, -0.4, 0.2]} c="#dc2626" s={0.62} />
          <Tube pts={[[0.02, 0.18, 0.4], [0.68, 0.18, 0.4], [0.68, -0.98, 0.4], [0.02, -0.98, 0.4]]} r={0.04} c="#dc2626" closed seg={50} />
          {/* ống nghiệm DNA */}
          <group position={[2.85, 0.15, 0.15]}>
            <Tube pts={[[0, 1.25, 0], [0, -0.95, 0]]} r={0.34} c="#bae6fd" seg={30} />
            <Tube pts={[[0, 0.15, 0.12], [0, -0.8, 0.12]]} r={0.27} c="#38bdf8" seg={30} />
            <Tube pts={Array.from({ length: 25 }, (_, i) => {
              const u = i / 24;
              return [Math.sin(u * Math.PI * 4) * 0.16, 0.95 - u * 1.15, 0.38] as V3;
            })} r={0.045} c="#db2777" seg={80} />
            <Tube pts={Array.from({ length: 25 }, (_, i) => {
              const u = i / 24;
              return [-Math.sin(u * Math.PI * 4) * 0.16, 0.95 - u * 1.15, 0.38] as V3;
            })} r={0.045} c="#7c3aed" seg={80} />
          </group>
        </Part>
        <Tag show={stage === 1} p={[-1.55, 2.35, 0.3]} tone="slate">Karyotype: bộ NST</Tag>
        <Tag show={stage === 1} p={[0.35, -1.55, 0.4]} tone="rose">Thừa NST 21: Down</Tag>
        <Tag show={stage === 1} p={[2.85, 1.95, 0.3]} tone="sky">Xét nghiệm DNA</Tag>
      </group>

      {/* Mốc 2: sàng lọc + tư vấn */}
      <group scale={w(2)} position={[0, 0.3, 0]}>
        <Part id="sang_loc">
          {/* mẹ bầu cách điệu */}
          <group position={[-2.75, 0.1, 0]}>
            <OrgBall p={[0, 1.55, 0]} r={0.42} c="#fcd9b8" amp={0.02} />
            <OrgBall p={[0, 0.15, 0]} r={0.85} c="#f472b6" s={[0.95, 1.35, 0.8]} amp={0.03} />
            <OrgBall p={[0.18, -0.15, 0.55]} r={0.48} c="#fbcfe8" amp={0.03} />
            <Ball p={[0.18, -0.05, 0.95]} r={0.17} c="#fcd9b8" />
          </group>
          {/* màn hình siêu âm */}
          <group position={[0.35, 0.75, 0]}>
            <OrgBall r={1} c="#1e3a5f" s={[1.45, 1.05, 0.22]} amp={0.005} />
            <OrgBall p={[0, 0, 0.24]} r={0.62} c="#38bdf8" o={0.75} s={[1.15, 0.85, 0.3]} amp={0.03} />
            <Ball p={[-0.2, 0.12, 0.48]} r={0.2} c="#e0f2fe" />
            <Tube pts={[[0.05, -0.05, 0.48], [0.45, -0.3, 0.48]]} r={0.09} c="#e0f2fe" seg={20} />
          </group>
          {/* trẻ sơ sinh + giọt máu gót chân */}
          <group position={[3.05, -0.85, 0.15]}>
            <OrgBall r={0.62} c="#fef3c7" s={[1.25, 0.8, 0.85]} amp={0.03} />
            <Ball p={[-0.55, 0.28, 0.35]} r={0.3} c="#fcd9b8" />
            <Ball p={[0.72, -0.35, 0.45]} r={0.17} c="#dc2626" />
          </group>
          <Person p={[3.05, 1.45, 0]} female s={0.8} />
        </Part>
        <Arrow a={[-1.75, 0.55, 0.35]} b={[-0.95, 0.75, 0.35]} c="#0284c7" r={0.04} />
        <Tag show={stage === 2} p={[-2.75, 2.5, 0.3]} tone="rose">Sàng lọc trước sinh</Tag>
        <Tag show={stage === 2} p={[0.35, 2.25, 0.3]} tone="sky">Siêu âm thai</Tag>
        <Tag show={stage === 2} p={[3.05, -2.05, 0.35]} tone="amber">Sàng lọc sơ sinh: máu gót chân</Tag>
        <Tag show={stage === 2} p={[3.05, 2.6, 0.3]} tone="emerald">Tư vấn di truyền</Tag>
      </group>

      {/* Mốc 3: liệu pháp gene */}
      <group scale={w(3)} position={[0, 0.3, 0]}>
        <Part id="lieu_phap_gene">
          {/* vector virus mang gene lành */}
          <group position={[-2.9, 0.65, 0.15]}>
            <OrgBall r={0.68} c="#db2777" amp={0.04} />
            {Array.from({ length: 10 }, (_, i) => {
              const a = (i / 10) * Math.PI * 2;
              return (
                <group key={i}>
                  <Tube pts={[[Math.cos(a) * 0.6, Math.sin(a) * 0.6, 0.15], [Math.cos(a) * 0.92, Math.sin(a) * 0.92, 0.2]]} r={0.04} c="#f472b6" seg={14} />
                  <Ball p={[Math.cos(a) * 0.98, Math.sin(a) * 0.98, 0.2]} r={0.11} c="#fbcfe8" />
                </group>
              );
            })}
            <Ball p={[0, 0, 0.55]} r={0.26} c="#16a34a" />
          </group>
          {/* tế bào người bệnh được sửa */}
          <group position={[1.65, 0.35, 0]}>
            <OrgBall r={1.35} c="#fef9c3" o={0.6} amp={0.02} />
            <OrgBall r={0.78} c="#c4b5fd" o={0.85} amp={0.03} />
            <Tube pts={Array.from({ length: 25 }, (_, i) => {
              const u = i / 24;
              return [-0.45 + u * 0.9, Math.sin(u * Math.PI * 3) * 0.22, 0.72] as V3;
            })} r={0.055} c="#16a34a" seg={70} />
            <Ball p={[0.95, 0.75, 0.55]} r={0.2} c="#16a34a" />
            <Ball p={[-0.95, -0.7, 0.55]} r={0.17} c="#38bdf8" />
          </group>
          <Bob amp={0.06} speed={1.2}>
            <Ball p={[-0.65, -1.55, 0.3]} r={0.24} c="#16a34a" />
            <Ball p={[0.15, -1.85, 0.3]} r={0.2} c="#4ade80" />
          </Bob>
        </Part>
        <Arrow a={[-1.75, 0.65, 0.35]} b={[0.05, 0.5, 0.35]} c="#16a34a" r={0.05} />
        <Tag show={stage === 3} p={[-2.9, 2.15, 0.3]} tone="rose">Vector mang gene bình thường</Tag>
        <Tag show={stage === 3} p={[1.65, 2.2, 0.3]} tone="emerald">Tế bào được bù gene lành</Tag>
        <Tag show={stage === 3} p={[0, -2.55, 0.3]} tone="slate">Bảo mật thông tin di truyền</Tag>
      </group>

      <Label id="pha_he" p={[3.3, -1.9, 0.3]} anchor={[1.2, -1.7, 0.2]} />
      <Label id="xet_nghiem" p={[-2.6, -2.55, 0.3]} anchor={[-2.4, -1.5, 0.2]} />
      <Label id="sang_loc" p={[-1.4, -2.6, 0.3]} anchor={[-2.2, -1.3, 0.3]} onlySelected />
      <Label id="lieu_phap_gene" p={[-3.3, -1.9, 0.3]} anchor={[-2.9, -0.5, 0.3]} onlySelected />
      {stage === 0 && <Tag p={[3.15, -0.1, 0.3]} tone="slate">Không lai thử nghiệm ở người</Tag>}
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m13_human_medical_genetics',
  titleVi: 'Di truyền học người và di truyền y học',
  titleEn: 'Human Genetics and Medical Genetics',
  source: 'SGK Sinh học 12 KNTT – Bài 13',
  parts,
  stages: [
    { titleVi: 'Phương pháp phả hệ', titleEn: 'Pedigree analysis', descVi: 'Theo dõi tính trạng qua các thế hệ: bố mẹ bình thường sinh con bệnh chứng tỏ allele gây bệnh là lặn.', descEn: 'Pedigrees reveal recessive inheritance when healthy parents have an affected child.' },
    { titleVi: 'Karyotype và xét nghiệm DNA', titleEn: 'Karyotype and DNA testing', descVi: 'Phân tích bộ NST phát hiện thừa NST 21; xét nghiệm DNA phát hiện allele đột biến.', descEn: 'Karyotyping and DNA tests detect chromosome and gene abnormalities.' },
    { titleVi: 'Tư vấn và sàng lọc', titleEn: 'Counselling and screening', descVi: 'Sàng lọc trước sinh, sơ sinh phát hiện sớm bệnh; tư vấn di truyền giúp gia đình chủ động quyết định.', descEn: 'Prenatal and newborn screening with genetic counselling support families.' },
    { titleVi: 'Liệu pháp gene', titleEn: 'Gene therapy', descVi: 'Vector mang gene bình thường vào tế bào người bệnh để bù đắp gene đột biến.', descEn: 'A vector delivers a normal gene into patient cells.' },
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
