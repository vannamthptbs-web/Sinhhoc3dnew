import React from 'react';
import { ModelDef, Part, Label, Tag, Arrow, Flow, kf } from '../engine';
import { SunGlow } from '../kits/nature';
import { GeneHelix, CodonBrackets, AminoChain, RedCellNormal, RedCellSickle, CapillaryClog, ProteinAggregate } from '../kits/c5-bai04';

/**
 * Bài 4 Sinh 12 – Đột biến gene: cùng một đoạn gene β-globin biến đổi theo
 * timeline: bình thường → thay thế 1 cặp (GAG→GTG, hồng cầu liềm) →
 * thêm 1 cặp dịch khung → protein biến dạng, mao mạch tắc.
 * Nhãn/thẻ chỉ hiện ở giai đoạn của chính nó, tối đa 3 nhãn mỗi giai đoạn.
 */
const parts: ModelDef['parts'] = [
  { id: 'gene', nameVi: 'Gene bình thường', nameEn: 'Normal gene', ipa: '/ˈnɔːml dʒiːn/', color: '#0284c7', stages: [0], descVi: 'Đoạn DNA mang thông tin mã hoá chuỗi polypeptide; trình tự nucleotide được đọc theo từng bộ ba codon trên mRNA.', descEn: 'A DNA segment coding for a polypeptide, read in triplet codons on the mRNA.' },
  { id: 'thay_the', nameVi: 'Thay thế cặp nucleotide', nameEn: 'Substitution', ipa: '/ˌsʌbstɪˈtjuːʃn/', color: '#dc2626', stages: [1], descVi: 'Một cặp nucleotide bị thay bằng cặp khác: có thể đồng nghĩa (không đổi amino acid), sai nghĩa (đổi một amino acid) hoặc vô nghĩa (thành codon kết thúc). Ví dụ bệnh hồng cầu hình liềm: GAG thành GTG, glutamic acid thành valine.', descEn: 'One nucleotide pair is replaced: silent, missense or nonsense, as in sickle-cell disease.' },
  { id: 'them_mat', nameVi: 'Thêm / mất cặp nucleotide', nameEn: 'Insertion and deletion', ipa: '/ɪnˈsɜːʃn/', color: '#ea580c', stages: [2], descVi: 'Thêm hoặc mất một cặp nucleotide làm dịch khung đọc từ vị trí đột biến, thay đổi hàng loạt codon và amino acid phía sau – hậu quả thường nặng.', descEn: 'Adding or losing a nucleotide pair shifts the reading frame, changing many downstream amino acids.' },
  { id: 'codon', nameVi: 'Codon – khung đọc', nameEn: 'Codons and reading frame', ipa: '/ˈriːdɪŋ freɪm/', color: '#7c3aed', stages: [0, 2], descVi: 'Mã di truyền được đọc liên tục theo từng bộ ba không gối nhau; khung đọc đúng quyết định trình tự amino acid của protein.', descEn: 'The code is read continuously in triplets; the correct frame determines the amino-acid sequence.' },
  { id: 'protein', nameVi: 'Chuỗi polypeptide', nameEn: 'Polypeptide chain', ipa: '/ˌpɒliˈpeptaɪd/', color: '#16a34a', stages: [0, 1, 3], descVi: 'Trình tự amino acid quyết định cấu trúc và chức năng protein; đột biến làm protein biến dạng, mất chức năng hoặc tạo đặc tính mới.', descEn: 'The amino-acid sequence determines protein structure and function; mutations can deform the protein.' },
  { id: 'tac_nhan', nameVi: 'Tác nhân đột biến', nameEn: 'Mutagens', ipa: '/ˈmjuːtədʒənz/', color: '#f59e0b', stages: [1], descVi: 'Tia tử ngoại, tia phóng xạ, hoá chất độc và một số virus làm tăng tần số đột biến; đột biến cũng phát sinh tự phát do sai sót khi tái bản DNA.', descEn: 'Ultraviolet light, radiation, toxic chemicals and some viruses raise the mutation rate.' },
  { id: 'hong_cau', nameVi: 'Hồng cầu hình liềm', nameEn: 'Sickle red blood cell', ipa: '/ˈsɪkl red blʌd sel/', color: '#b91c1c', stages: [1, 3], descVi: 'Chuỗi β-globin đổi một amino acid làm hemoglobin kết tụ thành sợi, kéo hồng cầu thành hình lưỡi liềm cứng, dễ làm tắc mao mạch.', descEn: 'One amino-acid change makes haemoglobin polymerise, pulling the red cell into a rigid sickle that can block capillaries.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const sub = kf(t, [0, 1, 1, 1]);
  const insert = kf(t, [0, 0, 1, 1]);
  const warp = kf(t, [0, 0.15, 0.75, 1]);
  const sickle = kf(t, [0, 1, 0.25, 0]);
  const mode = stage === 0 ? 0 : stage === 1 ? 1 : 2;
  return (
    <group>
      {/* Tác nhân đột biến: mặt trời + tia tử ngoại chỉ ở giai đoạn thay thế */}
      {stage === 1 && (
        <Part id="tac_nhan">
          <SunGlow p={[-4.15, 3.05, -0.3]} s={0.62} target={[-1.9, 1.55, 0.2]} photons />
          <Flow path={[[-3.7, 2.8, 0.1], [-2.9, 2.25, 0.2], [-2.05, 1.8, 0.25]]} n={4} c="#fbbf24" r={0.05} speed={0.5} />
        </Part>
      )}

      {/* Gene + khung đọc codon */}
      <Part id="gene">
        <GeneHelix sub={sub} insert={insert} />
      </Part>
      <Part id="codon">
        <CodonBrackets insert={insert} hotFrom={stage >= 2 ? 2 : 99} />
      </Part>
      {stage === 0 && (
        <>
          <Tag p={[-2.31, 2.45, 0.2]} tone="emerald">GAG → glutamic acid</Tag>
          <Tag p={[1.6, 2.45, 0.2]} tone="sky">Đọc đúng khung bộ ba</Tag>
        </>
      )}
      {stage === 1 && (
        <>
          <Tag p={[-4.05, 2.1, 0.2]} tone="amber">Tia tử ngoại</Tag>
          <Tag p={[-1.35, 2.6, 0.3]} tone="rose">GAG → GTG: valine</Tag>
        </>
      )}
      {stage === 2 && (
        <>
          <Tag p={[-0.55, 2.65, 0.3]} tone="amber">Thêm 1 cặp A–T</Tag>
          <Tag p={[2.2, 2.45, 0.2]} tone="rose">Khung đọc bị dịch</Tag>
        </>
      )}

      {/* Chuỗi polypeptide */}
      <Part id="protein">
        <AminoChain mode={mode} warp={warp} />
      </Part>
      {stage === 0 && <Tag p={[-0.4, -1.55, 0.3]} tone="emerald">Chuỗi β-globin bình thường</Tag>}
      {stage === 2 && <Tag p={[1.5, -1.75, 0.3]} tone="rose">Mọi amino acid phía sau đều đổi</Tag>}

      {/* Hồng cầu: đĩa lõm bình thường ↔ hình liềm (giai đoạn thay thế) */}
      {stage <= 1 && (
        <Part id="hong_cau">
          <group position={[3.15, -1.7, 0.1]}>
            <group scale={Math.max(0.001, 1 - sickle)}>
              <RedCellNormal p={[0, 0, 0]} s={1.15} />
            </group>
            <group scale={Math.max(0.001, sickle)}>
              <RedCellSickle p={[0, 0, 0]} s={1.05} rotZ={0.55} />
            </group>
          </group>
          <RedCellNormal p={[-3.55, -1.95, 0]} s={0.95} rot={[1.3, 0.5, 0.2]} />
        </Part>
      )}
      {stage === 0 && <Tag p={[3.15, -2.85, 0.2]} tone="rose">Hồng cầu đĩa lõm hai mặt</Tag>}
      {stage === 1 && <Tag p={[3.15, -2.85, 0.2]} tone="rose">Hồng cầu hình liềm</Tag>}

      {/* Hậu quả: protein kết tụ + mao mạch tắc */}
      {stage === 3 && (
        <>
          <Part id="protein">
            <ProteinAggregate p={[-2.9, -1.85, 0.2]} />
          </Part>
          <Part id="hong_cau">
            <CapillaryClog p={[1.55, -1.95, 0.1]} />
          </Part>
          <Tag p={[-2.9, -0.75, 0.3]} tone="rose">Protein biến dạng, kết tụ</Tag>
          <Tag p={[1.55, -0.85, 0.3]} tone="rose">Mao mạch bị tắc</Tag>
          <Arrow a={[-0.6, -1.5, 0.3]} b={[-0.05, -1.8, 0.3]} c="#dc2626" r={0.035} />
        </>
      )}

      {/* nhãn: mỗi giai đoạn chỉ nhãn của chính nó, tối đa 3 */}
      {stage === 0 && (
        <>
          <Label id="gene" p={[-3.4, 2.6, 0.2]} anchor={[-3.5, 1.8, 0.2]} />
          <Label id="codon" p={[3.3, 0.55, 0.2]} anchor={[2.9, 0.75, 0.15]} />
          <Label id="protein" p={[-3.2, -0.1, 0.3]} anchor={[-3.1, -0.5, 0.3]} />
        </>
      )}
      {stage === 1 && (
        <>
          <Label id="thay_the" p={[-2.3, 3.3, 0.3]} anchor={[-1.95, 2.0, 0.3]} />
          <Label id="hong_cau" p={[3.15, -0.55, 0.3]} anchor={[3.15, -1.45, 0.3]} />
          <Label id="protein" p={[-0.6, -1.7, 0.3]} anchor={[-1.05, -0.75, 0.3]} />
        </>
      )}
      {stage === 2 && (
        <>
          <Label id="them_mat" p={[-0.55, 3.35, 0.3]} anchor={[-0.85, 2.05, 0.3]} />
          <Label id="codon" p={[3.35, 0.5, 0.2]} anchor={[3.1, 0.72, 0.15]} />
        </>
      )}
      {stage === 3 && (
        <>
          <Label id="protein" p={[-2.9, -3.15, 0.3]} anchor={[-2.9, -2.45, 0.3]} />
          <Label id="hong_cau" p={[1.55, -3.2, 0.3]} anchor={[1.55, -2.6, 0.3]} />
        </>
      )}
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m04_gene_mutation',
  titleVi: 'Đột biến gene – thay thế và dịch khung',
  titleEn: 'Gene Mutation – Substitution and Frameshift',
  source: 'SGK Sinh học 12 KNTT – Bài 4',
  parts,
  stages: [
    { titleVi: 'Gene bình thường', titleEn: 'Normal gene', descVi: 'Trình tự nucleotide của gene được đọc theo từng bộ ba codon đúng khung, tạo chuỗi polypeptide có cấu trúc và chức năng bình thường; hồng cầu là đĩa lõm hai mặt mềm dẻo.', descEn: 'The nucleotide sequence is read in the correct triplet frame, producing a normal polypeptide.' },
    { titleVi: 'Thay thế một cặp nucleotide', titleEn: 'Substitution', descVi: 'Một cặp nucleotide bị thay bằng cặp khác dưới tác động của tác nhân đột biến: có thể đồng nghĩa, sai nghĩa (đổi một amino acid) hoặc vô nghĩa (thành codon kết thúc). Ví dụ bệnh hồng cầu hình liềm do thay thế một cặp nucleotide trong gene mã hoá chuỗi β-globin.', descEn: 'One nucleotide pair is replaced: silent, missense or nonsense.' },
    { titleVi: 'Thêm cặp nucleotide – dịch khung', titleEn: 'Insertion – frameshift', descVi: 'Thêm (hoặc mất) một cặp nucleotide làm dịch khung đọc: toàn bộ codon phía sau thay đổi, nhiều amino acid bị đổi, hậu quả thường nặng hơn thay thế.', descEn: 'Inserting a nucleotide pair shifts the reading frame and changes many downstream amino acids.' },
    { titleVi: 'Hậu quả với protein và cơ thể', titleEn: 'Consequences', descVi: 'Protein biến dạng, kết tụ, mất chức năng gây bệnh di truyền; hồng cầu liềm cứng làm tắc mao mạch. Nhưng đột biến cũng tạo allele mới – nguyên liệu cho tiến hoá và chọn giống.', descEn: 'Deformed proteins can cause genetic disease, yet mutations also create new alleles for evolution and breeding.' },
  ],
  Scene,
  camera: [0, 0.15, 10.6],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  transitionSec: 4,
};
export default def;
