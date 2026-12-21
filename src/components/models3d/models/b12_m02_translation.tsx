import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Bob, kf } from '../engine';
import { OrgBall, V3 } from './b11_shared';

/**
 * Bài 2 Sinh 12 – Dịch mã: ribosome trượt liên tục dọc mRNA (timeline nội suy,
 * cùng một đối tượng biến đổi thật), tRNA vào/ra, chuỗi polypeptide dài dần,
 * kết thúc ở codon kết thúc. Màu tươi, khối bo tròn, tách bộ phận bấm nhãn.
 */
const parts: ModelDef['parts'] = [
  { id: 'mrna', nameVi: 'mRNA', nameEn: 'Messenger RNA (mRNA)', ipa: '/ˈmesɪndʒə ɑːr en ˈeɪ/', color: '#0284c7', descVi: 'Sợi RNA mang trình tự codon từ gene tới ribosome; ribosome đọc từng codon (3 nucleotide) theo chiều 5′ → 3′.', descEn: 'Carries the codon sequence from the gene to the ribosome, read 5′ to 3′ one codon at a time.' },
  { id: 'ribosome', nameVi: 'Ribosome', nameEn: 'Ribosome', ipa: '/ˈraɪbəsəʊm/', color: '#7c3aed', descVi: 'Gồm tiểu đơn vị bé và lớn, có ba vị trí A, P, E gắn tRNA. Ribosome trượt từng codon trên mRNA và xúc tác tạo liên kết peptide.', descEn: 'Small and large subunits with A, P and E sites; it slides codon by codon along mRNA and catalyses peptide bonds.' },
  { id: 'trna', nameVi: 'tRNA mang amino acid', nameEn: 'Transfer RNA (tRNA)', ipa: '/ˈtrænsfɜː ɑːr en ˈeɪ/', color: '#ea580c', descVi: 'tRNA mang amino acid đặc hiệu; anticodon của nó bổ sung với codon trên mRNA. Sau khi nhường amino acid, tRNA rời ribosome qua vị trí E.', descEn: 'Carries a specific amino acid; its anticodon pairs with the mRNA codon, then it leaves through the E site.' },
  { id: 'codon', nameVi: 'Codon – anticodon', nameEn: 'Codon and anticodon', ipa: '/ˈkəʊdɒn/', color: '#db2777', descVi: 'Codon là bộ ba nucleotide trên mRNA; anticodon là bộ ba bổ sung trên tRNA. AUG mở đầu, UAA/UAG/UGA kết thúc dịch mã.', descEn: 'A codon is a nucleotide triplet in mRNA; the anticodon in tRNA pairs with it. AUG starts, UAA/UAG/UGA stop translation.' },
  { id: 'polypeptide', nameVi: 'Chuỗi polypeptide', nameEn: 'Polypeptide chain', ipa: '/ˌpɒliˈpeptaɪd/', color: '#16a34a', descVi: 'Chuỗi amino acid nối bằng liên kết peptide, dài dần trong giai đoạn kéo dài; trình tự amino acid do trình tự codon quyết định.', descEn: 'Amino acids joined by peptide bonds; the codon sequence determines the amino-acid sequence.' },
  { id: 'release', nameVi: 'Codon kết thúc – yếu tố giải phóng', nameEn: 'Stop codon and release factor', ipa: '/stɒp ˈkəʊdɒn/', color: '#dc2626', stages: [3], descVi: 'Khi ribosome gặp codon kết thúc, yếu tố giải phóng gắn vào, chuỗi polypeptide tách ra và hai tiểu đơn vị ribosome rời nhau.', descEn: 'At a stop codon, a release factor binds, the polypeptide is released and the ribosomal subunits separate.' },
];

const CODON_COLORS = ['#38bdf8', '#f59e0b', '#34d399', '#f472b6', '#a78bfa', '#fbbf24', '#4ade80', '#fb7185', '#60a5fa', '#f97316'];
const AA_COLORS = ['#f59e0b', '#db2777', '#16a34a', '#0284c7', '#7c3aed', '#ea580c', '#0d9488', '#dc2626'];

/** tRNA hình chữ L bo tròn + amino acid ở đầu */
const TRNA: React.FC<{ p: V3; c: string; aa: string; s?: number; rotZ?: number }> = ({ p, c, aa, s = 1, rotZ = 0 }) => (
  <group position={p} scale={s} rotation={[0, 0, rotZ]}>
    <Tube pts={[[0, -0.55, 0], [0.02, -0.1, 0.03], [0.1, 0.35, 0], [0.32, 0.62, 0]]} r={0.11} c={c} seg={40} />
    <Tube pts={[[-0.3, -0.28, 0.05], [0, -0.12, 0.08], [0.3, -0.3, 0.05]]} r={0.09} c={c} seg={32} />
    <OrgBall p={[0, -0.62, 0]} r={0.17} c={c} s={[1.25, 0.72, 0.9]} />
    <Ball p={[0.42, 0.78, 0]} r={0.19} c={aa} />
    <Ball p={[0.42, 0.78, 0.14]} r={0.08} c="#ffffff" />
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  // Ribosome trượt liên tục từ trái sang phải dọc mRNA
  const rx = kf(t, [-2.1, -0.85, 0.55, 1.85]);
  const chainN = [1, 3, 6, 8];
  return (
    <group>
      {/* mRNA: sợi cong mềm + các codon là hạt bo tròn màu tươi */}
      <Part id="mrna">
        <Tube pts={[[-4.1, -0.95, 0], [-2.4, -0.72, 0.12], [-0.6, -0.95, -0.08], [1.2, -0.72, 0.1], [3.1, -0.95, 0], [4.15, -0.78, 0.05]]} r={0.09} c="#0284c7" seg={90} />
        {CODON_COLORS.map((c, i) => (
          <OrgBall key={i} p={[-3.55 + i * 0.78, -0.86 + (i % 2 ? 0.1 : -0.02), 0.16]} r={0.21} c={c} s={[1.35, 0.78, 0.85]} amp={0.02} />
        ))}
        <Arrow a={[-4.0, -1.55, 0.2]} b={[3.9, -1.55, 0.2]} c="#0284c7" r={0.035} />
      </Part>
      <Tag p={[-3.85, -1.95, 0.2]} tone="sky">5′</Tag>
      <Tag p={[3.95, -1.95, 0.2]} tone="sky">3′ · mRNA</Tag>
      <Tag p={[-3.55, -0.18, 0.3]} tone="rose">AUG mở đầu</Tag>
      <Tag p={[3.45, -0.18, 0.3]} tone="rose">UAA kết thúc</Tag>

      {/* Ribosome: tiểu đơn vị lớn trên, bé dưới, ôm mRNA; trượt theo t */}
      <Part id="ribosome" position={[rx, 0, 0]}>
        <OrgBall p={[0, 0.62, -0.12]} r={0.98} c="#8b5cf6" o={0.92} s={[1.28, 0.92, 0.95]} amp={0.045} />
        <OrgBall p={[-0.55, 1.05, 0.25]} r={0.42} c="#a78bfa" amp={0.04} />
        <OrgBall p={[0.62, 0.95, 0.2]} r={0.36} c="#7c3aed" amp={0.04} />
        <OrgBall p={[0, -1.32, -0.08]} r={0.72} c="#c4b5fd" o={0.95} s={[1.35, 0.62, 0.9]} amp={0.04} />
        {/* ba vị trí E-P-A */}
        {[-0.62, 0, 0.62].map((x, i) => (
          <OrgBall key={i} p={[x, -0.55, 0.62]} r={0.17} c={['#94a3b8', '#f59e0b', '#22c55e'][i]} s={[1, 0.8, 0.6]} />
        ))}
      </Part>
      <Tag show={stage >= 1 && stage <= 2} p={[rx - 0.62, -2.05, 0.4]} tone="slate">E</Tag>
      <Tag show={stage >= 1 && stage <= 2} p={[rx, -2.05, 0.4]} tone="amber">P</Tag>
      <Tag show={stage >= 1 && stage <= 2} p={[rx + 0.62, -2.05, 0.4]} tone="emerald">A</Tag>

      {/* tRNA trong ribosome (vị trí P và A) + tRNA đang tới / rời */}
      <Part id="trna">
        <group position={[rx - 0.05, 0.15, 0.55]}><TRNA p={[0, 0, 0]} c="#f97316" aa="#f59e0b" s={0.92} /></group>
        <group position={[rx + 0.62, kf(t, [1.9, 0.15, 0.15, 1.7]), 0.55]}><TRNA p={[0, 0, 0]} c="#0d9488" aa="#db2777" s={0.92} rotZ={kf(t, [0.35, 0, 0, -0.3])} /></group>
        <group position={[kf(t, [rx - 1.2, rx - 1.85, rx - 1.7, rx - 1.95]), kf(t, [0.6, 0.85, 1.35, 1.7]), 0.4]} scale={Math.max(0.001, kf(t, [0.001, 1, 1, 1]))}>
          <TRNA p={[0, 0, 0]} c="#94a3b8" aa="#cbd5e1" s={0.8} rotZ={-0.5} />
        </group>
        <Bob amp={0.07} speed={1.1}>
          <group position={[2.95, 1.7, 0.2]}><TRNA p={[0, 0, 0]} c="#0284c7" aa="#16a34a" s={0.78} rotZ={0.25} /></group>
        </Bob>
      </Part>

      {/* Codon–anticodon tại vị trí A */}
      <Part id="codon" position={[rx + 0.62, -0.72, 0.72]}>
        {[0, 1, 2].map(i => <Ball key={i} p={[-0.18 + i * 0.18, 0, 0]} r={0.085} c="#db2777" />)}
        {[0, 1, 2].map(i => <Ball key={i} p={[-0.18 + i * 0.18, -0.24, 0]} r={0.075} c="#f9a8d4" />)}
      </Part>

      {/* Chuỗi polypeptide dài dần, mọc ra phía trên-trái của ribosome */}
      <Part id="polypeptide">
        {AA_COLORS.map((c, i) => {
          const grow = kf(t, chainN.map(n => (i < n ? 1 : 0.001)));
          const px = rx - 0.6 - i * 0.34;
          const py = 1.62 + Math.sin(i * 1.15) * 0.26 + i * 0.1;
          return (
            <group key={i} position={[px, py, 0.45]} scale={Math.max(0.001, grow)}>
              <Ball r={0.2} c={c} />
              <Ball p={[0.07, 0.09, 0.13]} r={0.07} c="#ffffff" />
              {i > 0 && <Tube pts={[[0, 0, 0], [0.17, -Math.sin((i - 1) * 1.15) * 0.28 + Math.sin(i * 1.15) * 0.28 - 0.05, 0], [0.34, (Math.sin((i - 1) * 1.15) - Math.sin(i * 1.15)) * 0.28 - 0.1, 0]]} r={0.055} c="#bbf7d0" seg={24} />}
            </group>
          );
        })}
      </Part>
      <Flow path={[[rx + 0.62, 1.15, 0.6], [rx + 0.25, 1.5, 0.55], [rx - 0.2, 1.45, 0.5]]} n={3} c="#fbbf24" r={0.055} speed={0.45} />

      {/* Giai đoạn kết thúc: yếu tố giải phóng + chuỗi tách ra */}
      <Part id="release" position={[rx + 0.62, kf(t, [2.6, 2.6, 2.6, 0.25]), 0.55]}>
        <OrgBall r={0.34} c="#dc2626" s={[0.85, 1.25, 0.85]} amp={0.03} />
        <Ball p={[0, 0.42, 0.1]} r={0.16} c="#fca5a5" />
      </Part>

      <Label id="mrna" p={[-3.35, 0.75, 0]} anchor={[-3.45, -0.72, 0.2]} />
      <Label id="ribosome" p={[rx + 1.45, 2.95, 0]} anchor={[rx + 0.5, 1.3, 0.3]} />
      <Label id="trna" p={[2.95, 2.95, 0.2]} anchor={[2.95, 2.2, 0.3]} />
      <Label id="codon" p={[rx + 1.75, -1.35, 0.6]} anchor={[rx + 0.75, -0.8, 0.7]} onlySelected />
      <Label id="polypeptide" p={[rx - 1.75, 3.05, 0.4]} anchor={[rx - 0.85, 1.95, 0.45]} />
      <Label id="release" p={[rx + 1.85, 1.15, 0.5]} anchor={[rx + 0.75, 0.35, 0.55]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m02_translation',
  titleVi: 'Dịch mã – ribosome trượt trên mRNA',
  titleEn: 'Translation – Ribosome Sliding along mRNA',
  source: 'SGK Sinh học 12 KNTT – Bài 2',
  parts,
  stages: [
    { titleVi: 'Khởi đầu', titleEn: 'Initiation', descVi: 'Tiểu đơn vị bé gắn mRNA tại codon mở đầu AUG; tRNA mang methionine vào vị trí P; tiểu đơn vị lớn gắn vào tạo ribosome hoàn chỉnh.', descEn: 'The small subunit binds mRNA at the AUG start codon, initiator tRNA enters the P site and the large subunit joins.' },
    { titleVi: 'Kéo dài', titleEn: 'Elongation', descVi: 'tRNA có anticodon bổ sung với codon ở vị trí A đi vào; liên kết peptide hình thành; ribosome trượt một codon, tRNA cũ rời qua vị trí E.', descEn: 'A tRNA pairs with the A-site codon, a peptide bond forms, and the ribosome slides one codon along.' },
    { titleVi: 'Chuỗi dài dần', titleEn: 'Chain growth', descVi: 'Quá trình lặp lại: mỗi codon thêm một amino acid, chuỗi polypeptide dài dần theo đúng trình tự codon trên mRNA.', descEn: 'Each codon adds one amino acid, so the polypeptide grows following the mRNA codon sequence.' },
    { titleVi: 'Kết thúc', titleEn: 'Termination', descVi: 'Ribosome gặp codon kết thúc UAA/UAG/UGA; yếu tố giải phóng gắn vào, chuỗi polypeptide tách ra, hai tiểu đơn vị rời nhau.', descEn: 'At a stop codon, a release factor binds, the polypeptide is freed and the subunits separate.' },
  ],
  Scene,
  camera: [0, 0.35, 10.2],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  transitionSec: 4,
};
export default def;
