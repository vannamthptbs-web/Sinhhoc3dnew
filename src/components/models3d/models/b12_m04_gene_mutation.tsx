import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Tag, Arrow, Bob, kf, clamp01 } from '../engine';
import { OrgBall, V3 } from './b11_shared';

/**
 * Bài 4 Sinh 12 – Đột biến gene trên cùng một đoạn DNA: bình thường →
 * thay thế một cặp nucleotide → thêm một cặp gây dịch khung → protein
 * biến dạng (hồng cầu hình liềm). Cùng đối tượng biến đổi theo timeline.
 */
const parts: ModelDef['parts'] = [
  { id: 'gene', nameVi: 'Gene bình thường', nameEn: 'Normal gene', ipa: '/ˈnɔːml dʒiːn/', color: '#0284c7', descVi: 'Đoạn DNA mang thông tin mã hoá chuỗi polypeptide; trình tự nucleotide được đọc theo từng bộ ba codon trên mRNA.', descEn: 'A DNA segment coding for a polypeptide, read in triplet codons on the mRNA.' },
  { id: 'thay_the', nameVi: 'Thay thế cặp nucleotide', nameEn: 'Substitution', ipa: '/ˌsʌbstɪˈtjuːʃn/', color: '#dc2626', stages: [1, 2, 3], descVi: 'Một cặp nucleotide bị thay bằng cặp khác: có thể đồng nghĩa (không đổi amino acid), sai nghĩa (đổi một amino acid) hoặc vô nghĩa (thành codon kết thúc). Ví dụ bệnh hồng cầu hình liềm.', descEn: 'One nucleotide pair is replaced: silent, missense or nonsense, as in sickle-cell disease.' },
  { id: 'them_mat', nameVi: 'Thêm / mất cặp nucleotide', nameEn: 'Insertion and deletion', ipa: '/ɪnˈsɜːʃn/', color: '#ea580c', stages: [2, 3], descVi: 'Thêm hoặc mất một cặp nucleotide làm dịch khung đọc từ vị trí đột biến, thay đổi hàng loạt codon và amino acid phía sau – hậu quả thường nặng.', descEn: 'Adding or losing a nucleotide pair shifts the reading frame, changing many downstream amino acids.' },
  { id: 'codon', nameVi: 'Codon – khung đọc', nameEn: 'Codons and reading frame', ipa: '/ˈriːdɪŋ freɪm/', color: '#7c3aed', descVi: 'Mã di truyền được đọc liên tục theo từng bộ ba không gối nhau; khung đọc đúng quyết định trình tự amino acid của protein.', descEn: 'The code is read continuously in triplets; the correct frame determines the amino-acid sequence.' },
  { id: 'protein', nameVi: 'Chuỗi polypeptide', nameEn: 'Polypeptide chain', ipa: '/ˌpɒliˈpeptaɪd/', color: '#16a34a', descVi: 'Trình tự amino acid quyết định cấu trúc và chức năng protein; đột biến làm protein biến dạng, mất chức năng hoặc tạo đặc tính mới.', descEn: 'The amino-acid sequence determines protein structure and function; mutations can deform the protein.' },
  { id: 'tac_nhan', nameVi: 'Tác nhân đột biến', nameEn: 'Mutagens', ipa: '/ˈmjuːtədʒənz/', color: '#f59e0b', stages: [1, 2, 3], descVi: 'Tia tử ngoại, tia phóng xạ, hoá chất độc và một số virus làm tăng tần số đột biến; đột biến cũng phát sinh tự phát do sai sót khi tái bản DNA.', descEn: 'Ultraviolet light, radiation, toxic chemicals and some viruses raise the mutation rate.' },
];

const BASES = ['A', 'T', 'G', 'C', 'A', 'G', 'T', 'A', 'C', 'G', 'A', 'T', 'G', 'C', 'A', 'T', 'G', 'A'];
const BASE_C: Record<string, string> = { A: '#38bdf8', T: '#f472b6', G: '#34d399', C: '#fbbf24' };
const CODON_C = ['#dbeafe', '#fef3c7', '#dcfce7', '#fce7f3', '#ede9fe', '#ffedd5'];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const insert = kf(t, [0, 0, 1, 1]); // thêm 1 cặp nucleotide từ giai đoạn 2
  const subPulse = 1 + 0.35 * clamp01(kf(t, [0, 1, 0.4, 0.4]));
  const bx = (i: number) => -3.85 + i * 0.45 + (i >= 5 ? insert * 0.45 : 0);
  const proteinWarp = kf(t, [0, 0.25, 0.7, 1]);
  // Hồng cầu hình liềm là hậu quả của THAY THẾ 1 cặp (GĐ2) – chỉ hiện ở GĐ2,
  // sang GĐ3 thêm cặp / GĐ4 hậu quả dịch khung thì hồng cầu trở lại bình thường
  const sickle = kf(t, [0, 1, 0, 0]);
  return (
    <group>
      {/* Tác nhân đột biến: tia UV chỉ xuất hiện từ GĐ2 (GĐ1 gene bình thường, không tia UV) */}
      <Part id="tac_nhan" position={[-3.3, 2.75, 0]} scale={Math.max(0.001, kf(t, [0.001, 1, 1, 1]))}>
        <Bob amp={0.05} speed={1.1}>
          <OrgBall r={0.34} c="#f59e0b" amp={0.03} />
          <Ball p={[0, 0, 0.2]} r={0.16} c="#fde68a" />
        </Bob>
        {[-0.35, 0, 0.35].map((dx, i) => (
          <Arrow key={i} a={[dx, -0.45, 0.15]} b={[0.8 + dx * 1.6, -1.3, 0.2]} c="#f59e0b" r={0.03} />
        ))}
      </Part>
      <Tag show={stage >= 1} p={[-3.3, 3.35, 0.2]} tone="amber">Tia tử ngoại</Tag>

      {/* Khung codon phía sau sợi DNA */}
      <Part id="codon">
        {CODON_C.map((c, k) => (
          <OrgBall key={k} p={[-3.4 + k * 1.35 + (k >= 2 ? insert * 0.45 : 0), 0.95, -0.32]} r={0.62} c={stage >= 2 && k >= 1 ? '#fed7aa' : c} o={0.55} s={[1.12, 0.95, 0.35]} amp={0.01} />
        ))}
      </Part>

      {/* Hai mạch DNA + các base */}
      <Part id="gene">
        <Tube pts={BASES.map((_, i) => [bx(i), 1.32, 0] as V3)} r={0.07} c="#0284c7" seg={100} />
        <Tube pts={BASES.map((_, i) => [bx(i), 0.58, 0] as V3)} r={0.07} c="#0369a1" seg={100} />
        {BASES.map((b, i) => {
          const isSub = i === 4 && stage >= 1;
          const col = isSub ? '#dc2626' : BASE_C[b];
          return (
            <group key={i}>
              <Ball p={[bx(i), 1.08, 0.12]} r={0.16 * (i === 4 ? subPulse : 1)} c={col} s={[0.92, 1.3, 0.8]} />
              <Ball p={[bx(i), 0.82, 0.12]} r={0.16 * (i === 4 ? subPulse : 1)} c={isSub ? '#fca5a5' : BASE_C[{ A: 'T', T: 'A', G: 'C', C: 'G' }[b] as string]} s={[0.92, 1.3, 0.8]} />
            </group>
          );
        })}
      </Part>
      {/* Cặp nucleotide được thêm vào */}
      <Part id="them_mat" position={[-1.6, 0.95, 0.3]} scale={Math.max(0.001, insert)}>
        <Ball p={[0, 0.24, 0]} r={0.19} c="#ea580c" s={[0.92, 1.3, 0.8]} />
        <Ball p={[0, -0.24, 0]} r={0.19} c="#fdba74" s={[0.92, 1.3, 0.8]} />
        <Arrow a={[0, 0.85, 0.1]} b={[0, 0.45, 0.1]} c="#ea580c" r={0.035} />
      </Part>
      <Part id="thay_the" position={[-2.05, 0.95, 0.35]} scale={Math.max(0.001, kf(t, [0.001, 1, 1, 1]))}>
        <Ring2 />
      </Part>
      <Tag show={stage === 0} p={[0.4, 1.95, 0.2]} tone="sky">Gene bình thường: codon đọc đúng khung</Tag>
      <Tag show={stage === 1} p={[-2.05, 2.05, 0.3]} tone="rose">Thay thế 1 cặp nucleotide</Tag>
      <Tag show={stage >= 2} p={[1.5, 2.0, 0.2]} tone="amber">Thêm 1 cặp → dịch khung đọc</Tag>
      {['A', 'T', 'G'].map((b, i) => (
        <Tag key={b} show={stage === 0} p={[-3.85 + i * 0.45, 1.62, 0.2]} tone="slate">{b}</Tag>
      ))}

      {/* Chuỗi polypeptide phía dưới, biến dạng dần */}
      <Part id="protein">
        {Array.from({ length: 8 }, (_, i) => {
          const x = -3.3 + i * 0.82;
          const y = -0.75 + Math.sin(i * 1.1) * 0.28 - proteinWarp * (i > 3 ? (i - 3) * 0.22 : 0);
          // GĐ2 thay thế: chỉ 1 amino acid đổi (đỏ). GĐ3 thêm cặp dịch khung:
          // TOÀN BỘ amino acid từ điểm thêm cặp (i >= 2) trở đi đổi màu
          const c = stage >= 2 && i >= 2
            ? ['#ea580c', '#b91c1c', '#d97706', '#9a3412', '#dc2626', '#7c2d12'][i - 2]
            : i === 2 && stage >= 1 ? '#dc2626'
            : ['#16a34a', '#0284c7', '#f59e0b', '#db2777', '#7c3aed', '#0d9488', '#ea580c', '#65a30d'][i];
          return (
            <group key={i} position={[x, y, 0.25]}>
              <Ball r={0.27} c={c} s={[1, 1 - proteinWarp * 0.18, 0.9]} />
              <Ball p={[0.1, 0.12, 0.18]} r={0.09} c="#ffffff" />
              {i > 0 && <Tube pts={[[0, 0, 0], [-0.41, (Math.sin((i - 1) * 1.1) - Math.sin(i * 1.1)) * 0.28 + proteinWarp * (i > 4 ? 0.22 : 0), 0], [-0.82, (Math.sin((i - 1) * 1.1) - Math.sin(i * 1.1)) * 0.56 + proteinWarp * (i > 4 ? 0.44 : 0), 0]]} r={0.06} c="#bbf7d0" seg={20} />}
            </group>
          );
        })}
        <Arrow a={[-0.2, 0.35, 0.2]} b={[-0.2, -0.25, 0.2]} c="#16a34a" r={0.035} />
      </Part>
      <Tag show={stage === 3} p={[2.6, -0.15, 0.3]} tone="rose">Protein biến dạng, mất chức năng</Tag>

      {/* Hồng cầu: bình thường (đĩa lõm hai mặt) <-> hình lưỡi liềm thật ở GĐ2 thay thế 1 cặp.
          Lưỡi liềm: chuỗi hạt dọc đường cong banana, thuôn nhọn hai đầu, mặt trong lõm */}
      <group position={[3.35, -1.75, 0.1]}>
        <group scale={Math.max(0.001, 1 - sickle)}>
          <OrgBall r={0.62} c="#ef4444" s={[1, 1, 0.42]} amp={0.02} />
          <OrgBall p={[0, 0, 0.14]} r={0.34} c="#fca5a5" o={0.85} s={[1, 1, 0.4]} amp={0.02} />
        </group>
        <group scale={Math.max(0.001, sickle)} rotation={[0, 0, 0.55]}>
          {Array.from({ length: 15 }, (_, i) => {
            const u = i / 14;
            const x = 1.65 * (u - 0.5);
            const y = 0.62 * ((2 * u - 1) ** 2 - 0.38);
            const r = 0.045 + 0.27 * Math.pow(Math.sin(Math.PI * u), 0.75);
            return (
              <group key={i} position={[x, y, 0]}>
                <Ball r={r} c="#dc2626" s={[1.15, 1, 0.5]} />
                {i >= 3 && i <= 11 && <Ball p={[0, 0.05, r * 0.42]} r={r * 0.52} c="#f87171" s={[1.1, 0.9, 0.4]} />}
              </group>
            );
          })}
        </group>
      </group>
      <Tag p={[3.35, -2.75, 0.2]} tone="rose">{stage === 1 ? 'Hồng cầu hình liềm – do thay thế 1 cặp' : 'Hồng cầu bình thường'}</Tag>

      <Label id="gene" p={[-3.6, 2.2, 0]} anchor={[-3.7, 1.35, 0.1]} onlySelected />
      <Label id="thay_the" p={[-2.05, 2.75, 0.3]} anchor={[-2.05, 1.3, 0.3]} />
      <Label id="them_mat" p={[-0.35, 2.8, 0.3]} anchor={[-1.55, 1.35, 0.3]} />
      <Label id="codon" p={[2.9, 2.35, 0]} anchor={[2.65, 1.1, 0]} />
      <Label id="protein" p={[-2.6, -2.15, 0.25]} anchor={[-2.5, -0.95, 0.25]} />
      <Label id="tac_nhan" p={[-4.15, 1.9, 0.1]} anchor={[-3.45, 2.55, 0.1]} onlySelected />
    </group>
  );
};

/** Vòng nhấn quanh vị trí thay thế */
const Ring2: React.FC = () => (
  <Tube
    pts={Array.from({ length: 25 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2;
      return [Math.cos(a) * 0.34, Math.sin(a) * 0.52, 0] as V3;
    })}
    r={0.035} c="#dc2626" closed seg={60}
  />
);

const def: ModelDef = {
  id: 'b12_m04_gene_mutation',
  titleVi: 'Đột biến gene – thay thế và dịch khung',
  titleEn: 'Gene Mutation – Substitution and Frameshift',
  source: 'SGK Sinh học 12 KNTT – Bài 4',
  parts,
  stages: [
    { titleVi: 'Gene bình thường', titleEn: 'Normal gene', descVi: 'Trình tự nucleotide của gene được đọc theo từng bộ ba codon đúng khung, tạo chuỗi polypeptide có cấu trúc và chức năng bình thường.', descEn: 'The nucleotide sequence is read in the correct triplet frame, producing a normal polypeptide.' },
    { titleVi: 'Thay thế một cặp nucleotide', titleEn: 'Substitution', descVi: 'Một cặp nucleotide bị thay bằng cặp khác dưới tác động của tác nhân đột biến: có thể đồng nghĩa, sai nghĩa (đổi một amino acid) hoặc vô nghĩa (thành codon kết thúc). Ví dụ bệnh hồng cầu hình liềm do thay thế một cặp nucleotide trong gene mã hoá chuỗi β-globin.', descEn: 'One nucleotide pair is replaced: silent, missense or nonsense.' },
    { titleVi: 'Thêm cặp nucleotide – dịch khung', titleEn: 'Insertion – frameshift', descVi: 'Thêm (hoặc mất) một cặp nucleotide làm dịch khung đọc: toàn bộ codon phía sau thay đổi, nhiều amino acid bị đổi, hậu quả thường nặng hơn thay thế.', descEn: 'Inserting a nucleotide pair shifts the reading frame and changes many downstream amino acids.' },
    { titleVi: 'Hậu quả với protein và cơ thể', titleEn: 'Consequences', descVi: 'Dịch khung làm protein biến dạng, mất chức năng gây bệnh di truyền. Nhưng đột biến cũng tạo allele mới – nguyên liệu cho tiến hoá và chọn giống.', descEn: 'Deformed proteins can cause genetic disease, yet mutations also create new alleles for evolution and breeding.' },
  ],
  Scene,
  camera: [0, 0.15, 10.4],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  transitionSec: 4,
};
export default def;
