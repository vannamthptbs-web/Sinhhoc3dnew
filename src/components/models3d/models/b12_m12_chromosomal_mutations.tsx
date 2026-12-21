import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Tag, Arrow, Bob, kf } from '../engine';
import { OrgBall, V3 } from './b11_shared';

/** Bài 12 Sinh 12 – Đột biến NST: cấu trúc, không phân li, lệch bội ở người, đa bội thực vật. */
const parts: ModelDef['parts'] = [
  { id: 'cau_truc', nameVi: 'Đột biến cấu trúc NST', nameEn: 'Structural chromosomal mutations', ipa: '/ˈstrʌktʃərəl ˌmjuːˈteɪʃnz/', color: '#7c3aed', stages: [0], descVi: 'Mất đoạn, lặp đoạn, đảo đoạn và chuyển đoạn làm thay đổi số lượng, trật tự gene trên NST.', descEn: 'Deletion, duplication, inversion and translocation change gene number and order.' },
  { id: 'khong_phan_li', nameVi: 'NST không phân li trong giảm phân', nameEn: 'Nondisjunction in meiosis', ipa: '/ˌnɒndɪsˈdʒʌŋkʃn/', color: '#dc2626', stages: [1], descVi: 'Một cặp NST tương đồng không tách nhau, tạo giao tử thừa một NST (n + 1) và giao tử thiếu một NST (n − 1).', descEn: 'A chromosome pair fails to separate, making n + 1 and n − 1 gametes.' },
  { id: 'lech_boi', nameVi: 'Lệch bội ở người: Down, Turner, Klinefelter', nameEn: 'Human aneuploidy', ipa: '/ˈænjuplɔɪdi/', color: '#f59e0b', stages: [2], descVi: 'Thừa NST 21 gây hội chứng Down (47 NST); 45 XO gây Turner; 47 XXY gây Klinefelter.', descEn: 'Extra chromosome 21 causes Down syndrome; 45,XO Turner; 47,XXY Klinefelter.' },
  { id: 'da_boi', nameVi: 'Đa bội ở thực vật', nameEn: 'Polyploidy in plants', ipa: '/ˈpɒliplɔɪdi/', color: '#16a34a', stages: [3], descVi: 'Bộ NST tăng gấp bội (3n, 4n) làm tế bào, cơ quan lớn, năng suất cao; dưa hấu tam bội không hạt.', descEn: 'Multiplied chromosome sets give larger organs and higher yield, as in seedless triploid watermelon.' },
];

/** NST với các băng màu; variant thay đổi cấu trúc */
const Chr: React.FC<{ p: V3; bands: string[]; s?: number; tilt?: number }> = ({ p, bands, s = 1, tilt = 0 }) => (
  <group position={p} scale={s} rotation={[0, 0, tilt]}>
    <Tube pts={[[-0.13, 1.0, 0], [-0.04, 0.2, 0.03], [-0.11, -1.0, 0]]} r={0.14} c="#c4b5fd" seg={40} />
    <Tube pts={[[0.13, 1.0, 0], [0.04, 0.2, -0.03], [0.11, -1.0, 0]]} r={0.14} c="#a78bfa" seg={40} />
    <Ball p={[0, 0.2, 0.08]} r={0.16} c="#fef3c7" />
    {bands.map((c, i) => (
      <Ball key={i} p={[0, 0.78 - i * 0.42, 0.17]} r={0.15} c={c} />
    ))}
  </group>
);

const Cell: React.FC<{ p: V3; chrs: { dx: number; c: string }[]; r?: number }> = ({ p, chrs, r = 0.95 }) => (
  <group position={p}>
    <OrgBall r={r} c="#fef9c3" o={0.55} amp={0.02} />
    <OrgBall r={r * 0.62} c="#fde68a" o={0.5} amp={0.02} />
    {chrs.map((ch, i) => (
      <group key={i} position={[ch.dx, 0, 0.35]} scale={0.42}>
        <Tube pts={[[-0.13, 1.0, 0], [-0.04, 0.2, 0.03], [-0.11, -1.0, 0]]} r={0.16} c={ch.c} seg={30} />
        <Tube pts={[[0.13, 1.0, 0], [0.04, 0.2, -0.03], [0.11, -1.0, 0]]} r={0.16} c={ch.c} seg={30} />
        <Ball p={[0, 0.2, 0.1]} r={0.18} c="#ffffff" />
      </group>
    ))}
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => Math.max(0.001, kf(t, [0, 1, 2, 3].map(j => (j === i ? 1 : 0.001))));
  const normal = ['#0284c7', '#16a34a', '#f59e0b', '#db2777'];
  return (
    <group>
      {/* Mốc 0: bốn dạng cấu trúc */}
      <group scale={w(0)} position={[0, 0.35, 0]}>
        <Part id="cau_truc">
          <Chr p={[-3.55, 0.35, 0]} bands={normal} s={0.95} />
          <Chr p={[-2.05, 0.55, 0]} bands={normal.slice(0, 3)} s={0.8} />
          <Chr p={[-0.55, 0.35, 0]} bands={['#0284c7', '#16a34a', '#16a34a', '#f59e0b', '#db2777']} s={1.05} />
          <Chr p={[1.05, 0.35, 0]} bands={['#0284c7', '#db2777', '#f59e0b', '#16a34a']} s={0.95} />
          <Chr p={[2.6, 0.35, 0]} bands={['#0284c7', '#16a34a', '#f59e0b', '#0d9488']} s={0.95} tilt={0.18} />
          <Chr p={[3.65, 0.2, -0.15]} bands={['#0d9488', '#f59e0b', '#db2777']} s={0.8} tilt={-0.25} />
        </Part>
        <Tag show={stage === 0} p={[-3.55, 1.95, 0.3]} tone="slate">Bình thường</Tag>
        <Tag show={stage === 0} p={[-2.05, 1.95, 0.3]} tone="rose">Mất đoạn</Tag>
        <Tag show={stage === 0} p={[-0.55, 1.95, 0.3]} tone="amber">Lặp đoạn</Tag>
        <Tag show={stage === 0} p={[1.05, 1.95, 0.3]} tone="sky">Đảo đoạn</Tag>
        <Tag show={stage === 0} p={[3.1, 1.95, 0.3]} tone="emerald">Chuyển đoạn</Tag>
        <Tag show={stage === 0} p={[0, -1.75, 0.3]} tone="slate">Thay đổi số lượng / trật tự gene</Tag>
      </group>

      {/* Mốc 1: không phân li ở giảm phân I – đủ 4 giao tử:
          2 giao tử n + 1 mang cả hai chiếc của cặp, 2 giao tử n − 1 không mang chiếc nào */}
      <group scale={w(1)} position={[0, 0.3, 0]}>
        <Part id="khong_phan_li">
          <Cell p={[-2.9, 1.15, 0]} chrs={[{ dx: -0.35, c: '#7c3aed' }, { dx: 0.35, c: '#a78bfa' }]} r={1.05} />
          {[-3.3, -1.1].map(x => (
            <Cell key={x} p={[x, -1.25, 0.1]} chrs={[{ dx: -0.42, c: '#7c3aed' }, { dx: 0, c: '#a78bfa' }, { dx: 0.42, c: '#0284c7' }]} r={0.82} />
          ))}
          {[1.1, 3.3].map(x => (
            <Cell key={x} p={[x, -1.25, 0.1]} chrs={[{ dx: 0, c: '#0284c7' }]} r={0.82} />
          ))}
        </Part>
        <Arrow a={[-3.15, 0.35, 0.3]} b={[-3.3, -0.55, 0.3]} c="#dc2626" r={0.04} />
        <Arrow a={[-2.65, 0.35, 0.3]} b={[-1.25, -0.55, 0.3]} c="#dc2626" r={0.04} />
        <Arrow a={[-2.15, 0.55, 0.3]} b={[0.95, -0.55, 0.3]} c="#f59e0b" r={0.04} />
        <Arrow a={[-1.95, 0.85, 0.3]} b={[3.1, -0.55, 0.3]} c="#f59e0b" r={0.04} />
        <Tag show={stage === 1} p={[-2.9, 2.65, 0.3]} tone="slate">Tế bào sinh giao tử 2n</Tag>
        {[-3.3, -1.1].map(x => <Tag key={x} show={stage === 1} p={[x, -2.45, 0.3]} tone="rose">Giao tử n + 1</Tag>)}
        {[1.1, 3.3].map(x => <Tag key={x} show={stage === 1} p={[x, -2.45, 0.3]} tone="amber">Giao tử n − 1</Tag>)}
        <Tag show={stage === 1} p={[1.5, 1.9, 0.3]} tone="rose">Cặp NST không tách nhau</Tag>
      </group>

      {/* Mốc 2: lệch bội người */}
      <group scale={w(2)} position={[0, 0.35, 0]}>
        <Part id="lech_boi">
          {[-3.1, -2.35, -1.6].map(x => <Chr key={x} p={[x, 0.55, 0]} bands={['#f59e0b', '#db2777']} s={0.72} />)}
          <Chr p={[0.1, 0.55, 0]} bands={['#ec4899', '#f472b6']} s={0.85} />
          <Chr p={[2.0, 0.55, 0]} bands={['#ec4899', '#f472b6']} s={0.85} />
          <Chr p={[2.8, 0.55, 0]} bands={['#ec4899', '#f472b6']} s={0.85} />
          <Chr p={[3.6, 0.35, 0]} bands={['#38bdf8', '#0284c7']} s={0.68} />
        </Part>
        <Tag show={stage === 2} p={[-2.35, 1.95, 0.3]} tone="amber">Down: 3 NST 21, 47 NST</Tag>
        <Tag show={stage === 2} p={[0.1, 1.95, 0.3]} tone="rose">Turner: XO, 45 NST</Tag>
        <Tag show={stage === 2} p={[2.8, 1.95, 0.3]} tone="sky">Klinefelter: XXY, 47 NST</Tag>
        <Tag show={stage === 2} p={[0, -1.55, 0.3]} tone="slate">Thể lệch bội: 2n + 1 hoặc 2n − 1</Tag>
      </group>

      {/* Mốc 3: đa bội thực vật */}
      <group scale={w(3)} position={[0, 0.2, 0]}>
        <Part id="da_boi">
          {/* cây lưỡng bội nhỏ */}
          <Tube pts={[[-3.2, -1.9, 0], [-3.15, -0.6, 0.05], [-3.25, 0.35, 0]]} r={0.07} c="#16a34a" seg={30} />
          <OrgBall p={[-3.65, 0.15, 0.1]} r={0.34} c="#22c55e" s={[1.35, 0.6, 0.7]} rot={[0, 0, 0.5]} amp={0.03} />
          <OrgBall p={[-2.8, 0.55, 0.1]} r={0.34} c="#4ade80" s={[1.35, 0.6, 0.7]} rot={[0, 0, -0.5]} amp={0.03} />
          <OrgBall p={[-3.2, -1.15, 0.25]} r={0.42} c="#84cc16" s={[1.15, 0.85, 0.9]} amp={0.03} />
          {/* cây đa bội lớn, quả dưa to */}
          <Tube pts={[[0.7, -1.9, 0], [0.85, -0.2, 0.05], [0.65, 1.15, 0]]} r={0.12} c="#15803d" seg={30} />
          <OrgBall p={[-0.15, 0.85, 0.1]} r={0.58} c="#22c55e" s={[1.4, 0.6, 0.7]} rot={[0, 0, 0.5]} amp={0.03} />
          <OrgBall p={[1.55, 1.3, 0.1]} r={0.58} c="#4ade80" s={[1.4, 0.6, 0.7]} rot={[0, 0, -0.5]} amp={0.03} />
          <Bob amp={0.04} speed={1}>
            <group position={[2.85, -0.85, 0.25]}>
              <OrgBall r={1.02} c="#16a34a" s={[1.25, 0.95, 0.95]} amp={0.02} />
              {[-0.65, -0.22, 0.22, 0.65].map(x => (
                <Tube key={x} pts={[[x, 0.82, 0.55], [x * 1.12, 0, 0.92], [x, -0.82, 0.55]]} r={0.07} c="#bbf7d0" seg={30} />
              ))}
            </group>
          </Bob>
        </Part>
        <Tag show={stage === 3} p={[-3.2, 1.55, 0.3]} tone="slate">Lưỡng bội 2n</Tag>
        <Tag show={stage === 3} p={[0.7, 2.35, 0.3]} tone="emerald">Đa bội 3n, 4n: cơ quan lớn</Tag>
        <Tag show={stage === 3} p={[2.85, 0.65, 0.4]} tone="rose">Dưa hấu tam bội không hạt</Tag>
      </group>

      <Label id="cau_truc" p={[0, -2.65, 0.3]} anchor={[0, -1.95, 0.3]} />
      <Label id="khong_phan_li" p={[-3.6, -1.6, 0.3]} anchor={[-2.6, 0.4, 0.3]} onlySelected />
      <Label id="lech_boi" p={[0, -2.5, 0.3]} anchor={[0, -1.75, 0.3]} />
      <Label id="da_boi" p={[-0.6, -2.7, 0.3]} anchor={[0.2, -2.0, 0.3]} />
      {stage === 1 && <Tag p={[1.5, 1.15, 0.3]} tone="slate">Thụ tinh với giao tử n → 2n ± 1</Tag>}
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
