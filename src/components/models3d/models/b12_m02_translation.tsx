import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Bob, kf } from '../engine';
import { OrgBall, V3 } from './b11_shared';

/**
 * Bài 2 Sinh 12 – Gene, phiên mã và dịch mã: GĐ1 cấu trúc gene cấu trúc
 * (vùng điều hoà/promoter – vùng mã hoá – vùng kết thúc, mạch khuôn/mạch mã hoá),
 * GĐ2 phiên mã (RNA polymerase đọc mạch khuôn 3′→5′, mRNA tổng hợp 5′→3′),
 * rồi chuyển cảnh sạch sang dịch mã: ribosome trượt liên tục dọc mRNA,
 * tRNA vào/ra, chuỗi polypeptide gắn tRNA vị trí P thò khỏi tiểu phần lớn.
 * Màu tươi, khối bo tròn, tách bộ phận bấm nhãn song ngữ/IPA.
 */
const parts: ModelDef['parts'] = [
  { id: 'gene', nameVi: 'Gene cấu trúc', nameEn: 'Structural gene', ipa: '/ˈstrʌktʃərəl dʒiːn/', color: '#0284c7', stages: [0, 1], descVi: 'Đoạn DNA mang thông tin mã hoá một sản phẩm xác định (chuỗi polypeptide hoặc RNA), gồm vùng điều hoà, vùng mã hoá và vùng kết thúc.', descEn: 'A DNA segment coding for a specific product, with regulatory, coding and terminator regions.' },
  { id: 'promoter', nameVi: 'Vùng điều hoà – promoter', nameEn: 'Regulatory region and promoter', ipa: '/prəˈməʊtə/', color: '#16a34a', stages: [0, 1], descVi: 'Vùng điều hoà chứa promoter – vị trí RNA polymerase bám vào để khởi đầu phiên mã.', descEn: 'The regulatory region contains the promoter, where RNA polymerase binds to start transcription.' },
  { id: 'coding_region', nameVi: 'Vùng mã hoá', nameEn: 'Coding region', ipa: '/ˈkəʊdɪŋ ˈriːdʒən/', color: '#0284c7', stages: [0, 1], descVi: 'Vùng mang thông tin mã hoá amino acid; trình tự nucleotide ở đây được phiên mã thành trình tự codon trên mRNA.', descEn: 'Carries the amino-acid coding information, transcribed into the codon sequence of mRNA.' },
  { id: 'terminator', nameVi: 'Vùng kết thúc', nameEn: 'Terminator region', ipa: '/ˈtɜːmɪneɪtə ˈriːdʒən/', color: '#db2777', stages: [0, 1], descVi: 'Vùng mang tín hiệu kết thúc phiên mã; RNA polymerase gặp vùng này thì rời DNA và giải phóng phân tử RNA.', descEn: 'Carries the transcription termination signal where RNA polymerase leaves the DNA.' },
  { id: 'template_strand', nameVi: 'Mạch khuôn (3′ → 5′)', nameEn: 'Template strand', ipa: '/ˈtempleɪt strænd/', color: '#0369a1', stages: [0, 1], descVi: 'Mạch DNA được RNA polymerase đọc theo chiều 3′ → 5′ để tổng hợp RNA theo nguyên tắc bổ sung; mạch còn lại là mạch mã hoá (5′ → 3′).', descEn: 'The DNA strand read 3′ to 5′ by RNA polymerase to synthesise RNA by complementary base pairing.' },
  { id: 'rna_polymerase', nameVi: 'RNA polymerase', nameEn: 'RNA polymerase', ipa: '/ɑːr en ˈeɪ pəˈlɪməreɪz/', color: '#ea580c', stages: [1], descVi: 'Enzyme bám promoter, tháo xoắn DNA cục bộ, trượt dọc mạch khuôn 3′ → 5′ và lắp ribonucleotide bổ sung tạo sợi RNA theo chiều 5′ → 3′.', descEn: 'Binds the promoter, unwinds DNA locally and slides along the template 3′ to 5′, building RNA 5′ to 3′.' },
  { id: 'mrna', nameVi: 'mRNA', nameEn: 'Messenger RNA (mRNA)', ipa: '/ˈmesɪndʒə ɑːr en ˈeɪ/', color: '#0284c7', stages: [1, 2, 3, 4, 5], descVi: 'Sợi RNA được tổng hợp 5′ → 3′ trong phiên mã, mang trình tự codon từ gene tới ribosome; ribosome đọc từng codon (3 nucleotide) theo chiều 5′ → 3′.', descEn: 'Synthesised 5′ to 3′ in transcription, it carries codons from the gene to the ribosome.' },
  { id: 'ribosome', nameVi: 'Ribosome', nameEn: 'Ribosome', ipa: '/ˈraɪbəsəʊm/', color: '#7c3aed', stages: [2, 3, 4, 5], descVi: 'Gồm tiểu đơn vị bé và lớn, có ba vị trí A, P, E gắn tRNA. Ribosome trượt từng codon trên mRNA và xúc tác tạo liên kết peptide.', descEn: 'Small and large subunits with A, P and E sites; it slides codon by codon along mRNA and catalyses peptide bonds.' },
  { id: 'trna', nameVi: 'tRNA mang amino acid', nameEn: 'Transfer RNA (tRNA)', ipa: '/ˈtrænsfɜː ɑːr en ˈeɪ/', color: '#ea580c', stages: [2, 3, 4, 5], descVi: 'tRNA mang amino acid đặc hiệu; anticodon của nó bổ sung với codon trên mRNA. Chuỗi polypeptide đang dài gắn với tRNA ở vị trí P; tRNA đã nhường amino acid rời ribosome qua vị trí E.', descEn: 'Carries a specific amino acid; the growing polypeptide stays attached to the P-site tRNA.' },
  { id: 'codon', nameVi: 'Codon – anticodon', nameEn: 'Codon and anticodon', ipa: '/ˈkəʊdɒn/', color: '#db2777', stages: [2, 3, 4, 5], descVi: 'Codon là bộ ba nucleotide trên mRNA; anticodon là bộ ba bổ sung trên tRNA. AUG mở đầu, UAA/UAG/UGA kết thúc dịch mã.', descEn: 'A codon is a nucleotide triplet in mRNA; the anticodon in tRNA pairs with it. AUG starts, UAA/UAG/UGA stop translation.' },
  { id: 'polypeptide', nameVi: 'Chuỗi polypeptide', nameEn: 'Polypeptide chain', ipa: '/ˌpɒliˈpeptaɪd/', color: '#16a34a', stages: [2, 3, 4, 5], descVi: 'Chuỗi amino acid nối bằng liên kết peptide, gắn với tRNA ở vị trí P và thò ra khỏi tiểu phần lớn của ribosome; dài dần trong giai đoạn kéo dài.', descEn: 'Amino acids joined by peptide bonds, attached to the P-site tRNA and emerging from the large subunit.' },
  { id: 'release', nameVi: 'Codon kết thúc – yếu tố giải phóng', nameEn: 'Stop codon and release factor', ipa: '/stɒp ˈkəʊdɒn/', color: '#dc2626', stages: [5], descVi: 'Khi ribosome gặp codon kết thúc, yếu tố giải phóng gắn vào, chuỗi polypeptide tách ra và hai tiểu đơn vị ribosome rời nhau.', descEn: 'At a stop codon, a release factor binds, the polypeptide is released and the ribosomal subunits separate.' },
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

/* ------------------------------------------------------------------ */
/* GĐ1 cấu trúc gene + GĐ2 phiên mã (cùng một đoạn DNA biến đổi)      */
/* ------------------------------------------------------------------ */
const GeneScene: React.FC<{ t: number }> = ({ t }) => {
  const bubble = kf(t, [0, 1]); // tháo xoắn cục bộ khi phiên mã
  const polX = kf(t, [-3.2, 1.55]); // polymerase: promoter -> dọc vùng mã hoá
  const mrnaEnd = Math.max(-2.25, polX - 0.25);
  const open = (x: number) => bubble * 0.42 * Math.exp(-(((x - polX) / 0.85) ** 2));
  const strand = (y: number, dir: 1 | -1, x0: number, x1: number): V3[] =>
    Array.from({ length: 25 }, (_, i) => {
      const x = x0 + ((x1 - x0) * i) / 24;
      return [x, y + dir * open(x), 0] as V3;
    });
  const mrnaPts: V3[] = Array.from({ length: 25 }, (_, i) => {
    const x = -2.25 + ((mrnaEnd + 2.25) * i) / 24;
    return [x, 0.98 + Math.sin(i * 0.9) * 0.07, 0.35] as V3;
  });
  return (
    <group>
      {/* Hai mạch DNA: trên = mạch mã hoá 5′→3′, dưới = mạch khuôn 3′→5′ (trái→phải) */}
      <Part id="gene">
        <Tube pts={strand(0.55, 1, -4.0, 4.0)} r={0.085} c="#38bdf8" seg={110} />
        {Array.from({ length: 21 }, (_, i) => -3.8 + i * 0.38).map((x, i) => (
          <Tube key={i} pts={[[x, 0.55 + open(x), 0], [x, 0.25, 0], [x, -0.05 - open(x), 0]]} r={0.04} c="#cbd5e1" o={1 - bubble * Math.exp(-(((x - polX) / 0.8) ** 2)) * 0.85} seg={12} />
        ))}
      </Part>
      <Part id="template_strand">
        <Tube pts={strand(-0.05, -1, -4.0, 4.0)} r={0.095} c="#0369a1" seg={110} />
      </Part>
      {/* Ba vùng của gene tô màu trên mạch mã hoá */}
      <Part id="promoter"><Tube pts={strand(0.55, 1, -3.95, -2.45)} r={0.14} c="#22c55e" seg={50} /></Part>
      <Part id="coding_region"><Tube pts={strand(0.55, 1, -2.3, 2.3)} r={0.14} c="#0284c7" seg={80} /></Part>
      <Part id="terminator"><Tube pts={strand(0.55, 1, 2.45, 3.85)} r={0.14} c="#ec4899" seg={50} /></Part>
      <Tag p={[-3.2, 1.35, 0.2]} tone="emerald">Vùng điều hoà (promoter)</Tag>
      <Tag p={[0, -1.15, 0.2]} tone="sky">Vùng mã hoá</Tag>
      <Tag p={[3.15, 1.35, 0.2]} tone="rose">Vùng kết thúc</Tag>
      <Tag p={[-4.15, 0.95, 0.2]} tone="slate">5′</Tag>
      <Tag p={[4.15, 0.95, 0.2]} tone="slate">3′ · mạch mã hoá</Tag>
      <Tag p={[-4.15, -0.5, 0.2]} tone="slate">3′</Tag>
      <Tag p={[4.15, -0.5, 0.2]} tone="slate">5′ · mạch khuôn</Tag>

      {/* mRNA đang tổng hợp: đầu 5′ ở phía sau, dài dần theo polymerase */}
      <Part id="mrna">
        <Tube pts={mrnaPts} r={0.08} c="#0d9488" seg={80} />
        {CODON_COLORS.map((c, i) => {
          const x = -2.05 + i * 0.42;
          if (x > mrnaEnd - 0.05) return null;
          return <OrgBall key={i} p={[x, 1.02 + Math.sin(i * 2.1) * 0.06, 0.48]} r={0.16} c={c} s={[1.3, 0.78, 0.85]} amp={0.02} />;
        })}
      </Part>
      <Tag show={t > 0.45} p={[-2.35, 1.6, 0.35]} tone="emerald">5′</Tag>
      <Tag show={t > 0.45} p={[mrnaEnd + 0.15, 1.6, 0.35]} tone="emerald">3′ · mRNA</Tag>

      {/* RNA polymerase ôm bong bóng phiên mã, trượt trái → phải */}
      <Part id="rna_polymerase" position={[polX, 0.3, 0.45]}>
        <OrgBall r={0.55} c="#f97316" o={0.94} s={[1.2, 1.0, 0.9]} amp={0.045} />
        <OrgBall p={[0.45, 0.35, 0.2]} r={0.3} c="#fb923c" amp={0.04} />
        <OrgBall p={[-0.48, 0.3, 0.15]} r={0.27} c="#ea580c" amp={0.04} />
        <Ball p={[0, -0.3, 0.35]} r={0.16} c="#ffedd5" />
      </Part>

      {/* Chiều đọc mạch khuôn 3′→5′ và chiều tổng hợp mRNA 5′→3′ */}
      {t > 0.45 && <Arrow a={[-3.9, -1.75, 0.2]} b={[3.9, -1.75, 0.2]} c="#0369a1" r={0.035} />}
      <Tag show={t > 0.45} p={[0, -2.15, 0.2]} tone="sky">RNA polymerase đọc mạch khuôn 3′ → 5′</Tag>
      {t > 0.45 && <Arrow a={[-2.25, 2.05, 0.35]} b={[1.5, 2.05, 0.35]} c="#0d9488" r={0.035} />}
      <Tag show={t > 0.45} p={[-0.35, 2.45, 0.35]} tone="emerald">mRNA tổng hợp 5′ → 3′</Tag>

      <Label id="gene" p={[-3.2, 2.5, 0.2]} anchor={[-3.2, 0.75, 0.2]} onlySelected />
      <Label id="promoter" p={[-3.2, -1.9, 0.2]} anchor={[-3.2, 0.35, 0.2]} onlySelected />
      <Label id="coding_region" p={[0.9, -1.9, 0.2]} anchor={[0.9, 0.35, 0.2]} onlySelected />
      <Label id="terminator" p={[3.15, -1.9, 0.2]} anchor={[3.15, 0.35, 0.2]} onlySelected />
      <Label id="template_strand" p={[-1.9, -2.9, 0.2]} anchor={[-1.9, -0.25, 0.2]} />
      <Label id="rna_polymerase" p={[polX + 0.4, 2.15, 0.45]} anchor={[polX + 0.3, 1.0, 0.45]} />
      <Label id="mrna" p={[-1.15, 3.15, 0.35]} anchor={[-1.15, 1.15, 0.4]} />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* GĐ3-6 dịch mã (timeline nội suy, ribosome trượt liên tục trên mRNA) */
/* ------------------------------------------------------------------ */
const TranslationScene: React.FC<{ stage: number; t: number }> = ({ stage, t }) => {
  // t: 0 khởi đầu, 1 kéo dài, 2 chuỗi dài dần, 3 kết thúc (mốc toàn cục trừ 2)
  const rx = kf(t, [-2.1, -0.85, 0.55, 1.85]);
  const chainN = [1, 3, 6, 8];
  const rel = kf(t, [0, 0, 0, 1]); // chuỗi tách khỏi tRNA vị trí P khi kết thúc
  // Đầu amino acid của tRNA vị trí P (nơi chuỗi polypeptide gắn vào)
  const pTrnaAa: V3 = [rx + 0.34, 0.87, 0.68];
  // Chuỗi mọc từ tRNA vị trí P, thò lên khỏi tiểu phần lớn rồi cong sang trái
  const chainPos = (i: number): V3 => [
    rx + 0.08 - i * 0.27 - rel * 0.55,
    1.62 + i * 0.21 + Math.sin(i * 1.2) * 0.1 + rel * 0.55,
    0.9,
  ];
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
      <Tag show={stage >= 3 && stage <= 4} p={[rx - 0.62, -2.05, 0.4]} tone="slate">E</Tag>
      <Tag show={stage >= 3 && stage <= 4} p={[rx, -2.05, 0.4]} tone="amber">P</Tag>
      <Tag show={stage >= 3 && stage <= 4} p={[rx + 0.62, -2.05, 0.4]} tone="emerald">A</Tag>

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

      {/* Chuỗi polypeptide: gắn với tRNA vị trí P (ống nối rõ ràng), thò khỏi
          tiểu phần lớn; chỉ tách ra ở giai đoạn kết thúc, không nối tRNA đã rời (E) */}
      <Part id="polypeptide">
        <Tube
          pts={[pTrnaAa, [rx + 0.28, 1.28, 0.85], chainPos(0)]}
          r={0.06} c="#bbf7d0" o={Math.max(0.001, 1 - rel)} seg={32}
        />
        {AA_COLORS.map((c, i) => {
          const grow = kf(t, chainN.map(n => (i < n ? 1 : 0.001)));
          return (
            <group key={i} position={chainPos(i)} scale={Math.max(0.001, grow)}>
              <Ball r={0.2} c={c} />
              <Ball p={[0.07, 0.09, 0.13]} r={0.07} c="#ffffff" />
              {i > 0 && (
                <Tube
                  pts={[[0, 0, 0], [0.135, (chainPos(i - 1)[1] - chainPos(i)[1]) / 2, 0], [0.27, chainPos(i - 1)[1] - chainPos(i)[1], 0]]}
                  r={0.055} c="#bbf7d0" seg={24}
                />
              )}
            </group>
          );
        })}
      </Part>
      <Flow path={[[rx + 0.62, 1.15, 0.6], [rx + 0.35, 1.5, 0.75], [rx + 0.1, 1.6, 0.85]]} n={3} c="#fbbf24" r={0.055} speed={0.45} />

      {/* Giai đoạn kết thúc: yếu tố giải phóng + chuỗi tách ra */}
      <Part id="release" position={[rx + 0.62, kf(t, [2.6, 2.6, 2.6, 0.25]), 0.55]}>
        <OrgBall r={0.34} c="#dc2626" s={[0.85, 1.25, 0.85]} amp={0.03} />
        <Ball p={[0, 0.42, 0.1]} r={0.16} c="#fca5a5" />
      </Part>

      <Label id="mrna" p={[-3.35, 0.75, 0]} anchor={[-3.45, -0.72, 0.2]} />
      <Label id="ribosome" p={[rx + 1.45, 2.95, 0]} anchor={[rx + 0.5, 1.3, 0.3]} />
      <Label id="trna" p={[2.95, 2.95, 0.2]} anchor={[2.95, 2.2, 0.3]} />
      <Label id="codon" p={[rx + 1.75, -1.35, 0.6]} anchor={[rx + 0.75, -0.8, 0.7]} onlySelected />
      <Label id="polypeptide" p={[rx - 1.9, 3.35, 0.4]} anchor={[chainPos(3)[0], chainPos(3)[1], 0.9]} />
      <Label id="release" p={[rx + 1.85, 1.15, 0.5]} anchor={[rx + 0.75, 0.35, 0.55]} />
    </group>
  );
};

const Scene: ModelDef['Scene'] = ({ stage, t }) =>
  stage <= 1 ? <GeneScene t={t} /> : <TranslationScene stage={stage} t={t - 2} />;

const def: ModelDef = {
  id: 'b12_m02_translation',
  titleVi: 'Gene – phiên mã – dịch mã',
  titleEn: 'Gene, Transcription and Translation',
  source: 'SGK Sinh học 12 KNTT – Bài 2',
  parts,
  stages: [
    { titleVi: 'Cấu trúc gene', titleEn: 'Gene structure', descVi: 'Gene cấu trúc gồm vùng điều hoà (chứa promoter), vùng mã hoá và vùng kết thúc. Mạch khuôn 3′ → 5′ là mạch được đọc khi phiên mã, mạch còn lại là mạch mã hoá 5′ → 3′.', descEn: 'A structural gene has regulatory (promoter), coding and terminator regions; the template strand runs 3′ to 5′.' },
    { titleVi: 'Phiên mã', titleEn: 'Transcription', descVi: 'RNA polymerase bám promoter, tháo xoắn DNA cục bộ và trượt dọc mạch khuôn theo chiều 3′ → 5′, lắp ribonucleotide bổ sung (A–U, T–A, G–C, C–G) tổng hợp mRNA theo chiều 5′ → 3′.', descEn: 'RNA polymerase reads the template strand 3′ to 5′ and synthesises mRNA 5′ to 3′ by complementary base pairing.' },
    { titleVi: 'Dịch mã – khởi đầu', titleEn: 'Translation – initiation', descVi: 'Tiểu đơn vị bé gắn mRNA tại codon mở đầu AUG; tRNA mang methionine vào vị trí P; tiểu đơn vị lớn gắn vào tạo ribosome hoàn chỉnh.', descEn: 'The small subunit binds mRNA at the AUG start codon, initiator tRNA enters the P site and the large subunit joins.' },
    { titleVi: 'Dịch mã – kéo dài', titleEn: 'Translation – elongation', descVi: 'tRNA có anticodon bổ sung với codon ở vị trí A đi vào; liên kết peptide hình thành, chuỗi polypeptide gắn với tRNA ở vị trí P thò khỏi tiểu phần lớn; ribosome trượt một codon, tRNA cũ rời qua vị trí E.', descEn: 'A tRNA pairs with the A-site codon, a peptide bond forms, and the ribosome slides one codon along.' },
    { titleVi: 'Chuỗi dài dần', titleEn: 'Chain growth', descVi: 'Quá trình lặp lại: mỗi codon thêm một amino acid, chuỗi polypeptide dài dần theo đúng trình tự codon trên mRNA.', descEn: 'Each codon adds one amino acid, so the polypeptide grows following the mRNA codon sequence.' },
    { titleVi: 'Dịch mã – kết thúc', titleEn: 'Translation – termination', descVi: 'Ribosome gặp codon kết thúc UAA/UAG/UGA; yếu tố giải phóng gắn vào, chuỗi polypeptide tách ra, hai tiểu đơn vị rời nhau.', descEn: 'At a stop codon, a release factor binds, the polypeptide is freed and the subunits separate.' },
  ],
  Scene,
  camera: [0, 0.35, 10.2],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  transitionSec: 4,
  // Phiên mã (trong nhân) -> dịch mã (tế bào chất) là hai cảnh khác nhau: chuyển cảnh sạch
  sceneCuts: [1],
};
export default def;
