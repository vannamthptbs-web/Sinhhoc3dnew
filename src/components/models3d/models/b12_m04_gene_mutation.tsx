import React from 'react';
import { ModelDef, Part, Label, Tag, Arrow, Flow } from '../engine';
import { SunGlow } from '../kits/nature';
import { MutationRows, RedCellNormal, RedCellSickle, CapillaryClog, ProteinAggregate, type MutationVariant } from '../kits/c5-bai04';
import { HemoglobinPdb, HbsFiberPdb } from '../kits/pdb';

/**
 * Bài 4 Sinh 12 – Đột biến gene.
 * MỌI giai đoạn đều có đủ ba hàng thẳng cột theo từng codon:
 * DNA (xoắn kép kiểu bai01) → mRNA có chữ codon → amino acid có tên
 * viết tắt. GĐ1 thường + hemoglobin + hồng cầu đĩa lõm; GĐ2 thay thế
 * GAG→GTG (Glu→Val, đúng 1 amino acid đổi) + tia tử ngoại (chỉ GĐ này)
 * + sợi HbS + hồng cầu liềm; GĐ3 chèn 1 cặp dịch khung, mọi codon và
 * amino acid phía sau đổi màu; GĐ4 hậu quả: protein kết tụ, mao mạch tắc
 * (vẫn đủ ba hàng DNA/mRNA/amino acid phía trên).
 */
const ALL = [0, 1, 2, 3];
const parts: ModelDef['parts'] = [
  { id: 'gene', nameVi: 'Gene – đoạn DNA', nameEn: 'Gene – DNA segment', ipa: '/dʒiːn/', color: '#0284c7', stages: ALL, descVi: 'Đoạn DNA mang thông tin mã hoá chuỗi polypeptide; trình tự nucleotide được phiên mã thành mRNA rồi đọc theo từng bộ ba codon.', descEn: 'A DNA segment coding for a polypeptide, transcribed to mRNA and read in triplet codons.' },
  { id: 'mrna', nameVi: 'mRNA – codon', nameEn: 'mRNA codons', ipa: '/ˈkəʊdɒn/', color: '#be185d', stages: ALL, descVi: 'Mỗi codon là một bộ ba nucleotide trên mRNA, mã hoá một amino acid; khung đọc đúng quyết định trình tự amino acid của protein.', descEn: 'Each codon is a nucleotide triplet on the mRNA coding for one amino acid.' },
  { id: 'protein', nameVi: 'Chuỗi polypeptide', nameEn: 'Polypeptide chain', ipa: '/ˌpɒliˈpeptaɪd/', color: '#16a34a', stages: ALL, descVi: 'Trình tự amino acid quyết định cấu trúc và chức năng protein; đột biến làm protein biến dạng, mất chức năng hoặc tạo đặc tính mới.', descEn: 'The amino-acid sequence determines protein structure and function.' },
  { id: 'thay_the', nameVi: 'Thay thế cặp nucleotide', nameEn: 'Substitution', ipa: '/ˌsʌbstɪˈtjuːʃn/', color: '#dc2626', stages: [1], descVi: 'Một cặp nucleotide bị thay bằng cặp khác: có thể đồng nghĩa (không đổi amino acid), sai nghĩa (đổi một amino acid) hoặc vô nghĩa (thành codon kết thúc). Ví dụ bệnh hồng cầu hình liềm: codon GAG thành GUG, glutamic acid thành valine.', descEn: 'One nucleotide pair is replaced: silent, missense or nonsense, as in sickle-cell disease.' },
  { id: 'them_mat', nameVi: 'Thêm / mất cặp nucleotide', nameEn: 'Insertion and deletion', ipa: '/ɪnˈsɜːʃn/', color: '#ea580c', stages: [2, 3], descVi: 'Thêm hoặc mất một cặp nucleotide làm dịch khung đọc từ vị trí đột biến, thay đổi hàng loạt codon và amino acid phía sau – hậu quả thường nặng.', descEn: 'Adding or losing a nucleotide pair shifts the reading frame, changing many downstream amino acids.' },
  { id: 'tac_nhan', nameVi: 'Tác nhân đột biến', nameEn: 'Mutagens', ipa: '/ˈmjuːtədʒənz/', color: '#f59e0b', stages: [1], descVi: 'Tia tử ngoại, tia phóng xạ, hoá chất độc và một số virus làm tăng tần số đột biến; đột biến cũng phát sinh tự phát do sai sót khi tái bản DNA.', descEn: 'Ultraviolet light, radiation, toxic chemicals and some viruses raise the mutation rate.' },
  { id: 'hemoglobin', nameVi: 'Hemoglobin', nameEn: 'Haemoglobin', ipa: '/ˌhiːməˈɡləʊbɪn/', color: '#b91c1c', stages: ALL, descVi: 'Protein vận chuyển oxygen trong hồng cầu, gồm hai chuỗi α và hai chuỗi β. Khi chuỗi β đổi glutamic acid thành valine, hemoglobin S kết tụ thành sợi dài kéo hồng cầu thành hình liềm.', descEn: 'The oxygen-carrying protein of red blood cells; the β-chain Glu-to-Val change makes haemoglobin S polymerise into fibres.' },
  { id: 'hong_cau', nameVi: 'Hồng cầu', nameEn: 'Red blood cell', ipa: '/red blʌd sel/', color: '#dc2626', stages: ALL, descVi: 'Hồng cầu bình thường là đĩa lõm hai mặt mềm dẻo; hồng cầu hình liềm cứng, dễ vỡ và làm tắc mao mạch, gây thiếu máu.', descEn: 'Normal red cells are flexible biconcave discs; sickle cells are rigid and can block capillaries.' },
];

const Scene: ModelDef['Scene'] = ({ stage }) => {
  const variant: MutationVariant = stage === 0 ? 0 : stage === 1 ? 1 : 2;
  return (
    <group>
      {/* Ba hàng DNA → mRNA → amino acid: có mặt ở mọi giai đoạn */}
      <Part id="gene">
        <MutationRows variant={variant} />
      </Part>

      {/* Tia tử ngoại CHỈ ở giai đoạn tác nhân gây đột biến (thay thế) */}
      {stage === 1 && (
        <Part id="tac_nhan">
          <SunGlow p={[-4.35, 3.55, -0.3]} s={0.55} target={[-2.16, 2.42, 0.2]} photons />
          <Flow path={[[-3.95, 3.3, 0.1], [-3.1, 2.9, 0.2], [-2.3, 2.55, 0.25]]} n={4} c="#fbbf24" r={0.045} speed={0.5} />
          <Tag p={[-4.1, 2.75, 0.3]} tone="amber">Tia tử ngoại</Tag>
        </Part>
      )}

      {stage === 0 && (
        <>
          <Tag p={[-2.16, 3.35, 0.3]} tone="emerald">GAG → Glu</Tag>
          <Tag p={[1.8, 3.35, 0.3]} tone="sky">Đọc đúng khung bộ ba</Tag>
        </>
      )}
      {stage === 1 && (
        <>
          <Tag p={[-0.6, 3.4, 0.3]} tone="rose">DNA GAG → GTG · mRNA GAG → GUG</Tag>
          <Tag p={[2.4, 3.35, 0.3]} tone="rose">Chỉ 1 amino acid đổi: Glu → Val</Tag>
        </>
      )}
      {stage === 2 && (
        <>
          <Tag p={[-0.72, 3.4, 0.3]} tone="amber">Chèn 1 cặp A–T</Tag>
          <Tag p={[2.55, 3.35, 0.3]} tone="rose">Mọi codon phía sau đều đổi</Tag>
        </>
      )}
      {stage === 3 && (
        <Tag p={[1.2, 3.35, 0.3]} tone="rose">Protein sai hàng loạt amino acid</Tag>
      )}

      <Tag p={[0, -4.15, 0.3]} tone="slate">Trình tự minh hoạ, không phải gene β-globin thật</Tag>

      {/* Hàng dưới: hemoglobin thật + hồng cầu theo từng giai đoạn */}
      {stage === 0 && (
        <>
          <Part id="hemoglobin">
            <HemoglobinPdb p={[-2.7, -2.35, 0]} />
          </Part>
          <Tag p={[-2.7, -3.35, 0.3]} tone="rose">Hemoglobin bình thường</Tag>
          <Part id="hong_cau">
            <RedCellNormal p={[1.6, -2.3, 0.1]} s={1.25} rot={[0.7, 0.35, 0.2]} />
            <RedCellNormal p={[3.35, -2.55, -0.15]} s={0.95} rot={[1.35, 0.55, 0.15]} />
          </Part>
          <Tag p={[2.45, -3.4, 0.3]} tone="rose">Hồng cầu đĩa lõm hai mặt</Tag>
        </>
      )}
      {stage === 1 && (
        <>
          <Part id="hemoglobin">
            <HbsFiberPdb p={[-2.7, -2.35, 0]} />
          </Part>
          <Tag p={[-2.7, -3.4, 0.3]} tone="rose">Sợi hemoglobin S kết tụ</Tag>
          <Part id="hong_cau">
            <RedCellSickle p={[1.9, -2.3, 0.1]} s={1.15} rotZ={0.45} />
            <RedCellNormal p={[3.7, -2.7, -0.15]} s={0.8} rot={[1.3, 0.5, 0.2]} />
          </Part>
          <Tag p={[1.9, -3.4, 0.3]} tone="rose">Hồng cầu hình liềm</Tag>
        </>
      )}
      {stage === 2 && (
        <>
          <Part id="protein">
            <ProteinAggregate p={[-2.7, -2.45, 0.1]} />
          </Part>
          <Tag p={[-2.7, -3.45, 0.3]} tone="rose">Chuỗi polypeptide gập sai, kết tụ</Tag>
          <Part id="hong_cau">
            <RedCellNormal p={[2.2, -2.4, 0.1]} s={1.1} rot={[0.7, 0.35, 0.2]} />
          </Part>
          <Tag p={[2.2, -3.45, 0.3]} tone="slate">Mất 1 cặp cũng dịch khung như vậy</Tag>
        </>
      )}
      {stage === 3 && (
        <>
          <Part id="hemoglobin">
            <HbsFiberPdb p={[-3.3, -2.4, 0]} s={0.9} />
          </Part>
          <Tag p={[-3.3, -3.45, 0.3]} tone="rose">Protein kết tụ thành sợi</Tag>
          <Part id="hong_cau">
            <CapillaryClog p={[1.7, -2.45, 0.1]} />
          </Part>
          <Tag p={[1.7, -3.5, 0.3]} tone="rose">Mao mạch bị tắc</Tag>
          <Arrow a={[-1.9, -2.4, 0.3]} b={[-0.75, -2.45, 0.3]} c="#dc2626" r={0.035} />
        </>
      )}

      {/* nhãn: mỗi giai đoạn chỉ nhãn của chính nó, tối đa 3 */}
      {stage === 0 && (
        <>
          <Label id="gene" p={[-4.55, 3.3, 0.2]} anchor={[-3.9, 2.55, 0.2]} />
          <Label id="mrna" p={[4.55, 1.05, 0.2]} anchor={[3.95, 1.02, 0.15]} />
          <Label id="protein" p={[4.55, -0.45, 0.2]} anchor={[3.95, -0.42, 0.18]} />
        </>
      )}
      {stage === 1 && (
        <>
          <Label id="thay_the" p={[-2.16, 4.05, 0.3]} anchor={[-2.16, 2.7, 0.3]} />
          <Label id="hemoglobin" p={[-4.55, -1.55, 0.3]} anchor={[-3.2, -2.2, 0.2]} />
          <Label id="hong_cau" p={[4.3, -1.5, 0.3]} anchor={[2.6, -2.1, 0.2]} />
        </>
      )}
      {stage === 2 && (
        <>
          <Label id="them_mat" p={[-0.72, 4.05, 0.3]} anchor={[-0.72, 2.7, 0.3]} />
          <Label id="mrna" p={[4.55, 1.05, 0.2]} anchor={[3.95, 1.02, 0.15]} />
          <Label id="protein" p={[4.55, -0.45, 0.2]} anchor={[3.95, -0.42, 0.18]} />
        </>
      )}
      {stage === 3 && (
        <>
          <Label id="them_mat" p={[-0.72, 4.05, 0.3]} anchor={[-0.72, 2.7, 0.3]} />
          <Label id="hemoglobin" p={[-4.55, -1.55, 0.3]} anchor={[-3.6, -2.25, 0.2]} />
          <Label id="hong_cau" p={[4.35, -1.5, 0.3]} anchor={[2.9, -2.35, 0.2]} />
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
    { titleVi: 'Gene bình thường', titleEn: 'Normal gene', descVi: 'Trình tự nucleotide của gene được phiên mã thành mRNA và đọc theo từng bộ ba codon đúng khung: codon GAG mã hoá glutamic acid, chuỗi β-globin bình thường, hemoglobin hoà tan trong hồng cầu đĩa lõm hai mặt mềm dẻo.', descEn: 'The gene is transcribed and read in the correct triplet frame, producing normal β-globin and flexible biconcave red cells.' },
    { titleVi: 'Thay thế một cặp nucleotide', titleEn: 'Substitution', descVi: 'Tác nhân đột biến như tia tử ngoại làm một cặp nucleotide bị thay bằng cặp khác: codon GAG thành GUG, chỉ một amino acid đổi từ glutamic acid sang valine. Hemoglobin S kết tụ thành sợi, kéo hồng cầu thành hình liềm. Thay thế cũng có thể đồng nghĩa hoặc vô nghĩa.', descEn: 'A mutagen replaces one nucleotide pair: GAG becomes GUG, Glu becomes Val, and haemoglobin S polymerises into fibres.' },
    { titleVi: 'Thêm cặp nucleotide – dịch khung', titleEn: 'Insertion – frameshift', descVi: 'Chèn thêm (hoặc mất) một cặp nucleotide làm dịch khung đọc: toàn bộ codon phía sau thay đổi, hàng loạt amino acid bị đổi, chuỗi polypeptide gập sai và kết tụ – hậu quả thường nặng hơn thay thế.', descEn: 'Inserting a nucleotide pair shifts the reading frame and changes every downstream codon and amino acid.' },
    { titleVi: 'Hậu quả với protein và cơ thể', titleEn: 'Consequences', descVi: 'Protein biến dạng, kết tụ thành sợi, mất chức năng gây bệnh di truyền; hồng cầu liềm cứng làm tắc mao mạch. Nhưng đột biến cũng tạo allele mới – nguyên liệu cho tiến hoá và chọn giống.', descEn: 'Deformed proteins can cause genetic disease, yet mutations also create new alleles for evolution and breeding.' },
  ],
  Scene,
  camera: [0, 0.1, 11.4],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  transitionSec: 4,
};
export default def;
