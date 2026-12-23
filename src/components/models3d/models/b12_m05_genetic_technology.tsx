import React from 'react';
import { ModelDef, Part, Label, Tag, Arrow, Flow, kf, kfV3 } from '../engine';
import { AgarPlate, BacteriumReal, DnaArc, DnaLinear, InsulinMol, InsulinVial } from '../kits/c5-bai05';
import { EcoRiPdb, LigasePdb } from '../kits/pdb';
import type { V3 } from '../kits/micro';

/**
 * Bài 5 Sinh 12 – Công nghệ DNA tái tổ hợp.
 * - DNA hai mạch thật (khung đường–phosphate xoắn, nucleotide instanced),
 *   đầu dính mạch đơn thò ra ở chỗ cắt.
 * - Enzyme cắt EcoRI và ligase lấy toạ độ thật từ PDB (kit pdb), mỗi vị
 *   trí cắt một enzyme, ligase ôm đúng hai mối nối gene đích – plasmid.
 * - Vi khuẩn hình que bán trong thấy plasmid bên trong, đĩa thạch chọn lọc
 *   có khuẩn lạc, insulin hai chuỗi nối cầu disulfide.
 * Mỗi giai đoạn chỉ hiện nhãn của chính giai đoạn đó.
 */
const parts: ModelDef['parts'] = [
  { id: 'plasmid', nameVi: 'Plasmid – thể truyền', nameEn: 'Plasmid vector', ipa: '/ˈplæzmɪd/', color: '#0284c7', descVi: 'Phân tử DNA vòng nhỏ của vi khuẩn, tự nhân đôi độc lập với nhiễm sắc thể, thường mang gene kháng kháng sinh làm dấu hiệu chọn lọc.', descEn: 'A small circular bacterial DNA that replicates independently and often carries an antibiotic-resistance marker.' },
  { id: 'gene_khang', nameVi: 'Gene kháng kháng sinh', nameEn: 'Antibiotic-resistance gene', ipa: '/ˌæntibaɪˈɒtɪk rɪˈzɪstəns dʒiːn/', color: '#f59e0b', stages: [0, 1, 2], descVi: 'Gene dấu hiệu trên plasmid: chỉ tế bào vi khuẩn nhận được plasmid mới sống sót trên môi trường chứa kháng sinh, nhờ đó chọn lọc được tế bào mang DNA tái tổ hợp.', descEn: 'The marker gene on the plasmid: only bacteria that received the plasmid survive on antibiotic medium.' },
  { id: 'gene_dich', nameVi: 'Gene đích (gene insulin)', nameEn: 'Target gene (insulin gene)', ipa: '/ˈtɑːɡɪt dʒiːn/', color: '#dc2626', stages: [0, 1, 2], descVi: 'Đoạn DNA mang thông tin cần chuyển, ví dụ gene mã hoá insulin của người, được tách ra và cắt tạo đầu dính bổ sung với plasmid.', descEn: 'The DNA segment to be transferred, such as the human insulin gene, cut to form sticky ends matching the plasmid.' },
  { id: 'enzyme_cat', nameVi: 'Enzyme cắt giới hạn', nameEn: 'Restriction enzyme', ipa: '/rɪˈstrɪkʃn ˈenzaɪm/', color: '#dc2626', stages: [0], descVi: 'Cắt DNA tại trình tự nucleotide đặc hiệu, tạo đầu dính. Dùng cùng một enzyme cho gene đích và plasmid để hai đầu khớp bổ sung nhau.', descEn: 'Cuts DNA at a specific sequence leaving sticky ends; the same enzyme is used for gene and plasmid.' },
  { id: 'ligase', nameVi: 'Ligase gắn gene', nameEn: 'DNA ligase', ipa: '/ˈlɪɡeɪs/', color: '#f59e0b', stages: [1], descVi: 'Hàn gắn gene đích vào plasmid đã mở vòng tại hai mối nối, tạo phân tử DNA tái tổ hợp hoàn chỉnh.', descEn: 'Seals the target gene into the opened plasmid at both junctions, forming recombinant DNA.' },
  { id: 'te_bao_nhan', nameVi: 'Tế bào vi khuẩn nhận', nameEn: 'Bacterial host cell', ipa: '/bækˈtɪəriəl həʊst sel/', color: '#0d9488', stages: [2, 3], descVi: 'DNA tái tổ hợp được đưa vào tế bào vi khuẩn (biến nạp); tế bào nhân lên tạo nhiều bản sao gene đích và biểu hiện gene đó.', descEn: 'Recombinant DNA enters bacterial cells, which then multiply and express the gene.' },
  { id: 'chon_loc', nameVi: 'Chọn lọc trên đĩa thạch', nameEn: 'Selection on agar plate', ipa: '/sɪˈlekʃn/', color: '#d97706', stages: [2], descVi: 'Nuôi vi khuẩn trên môi trường chứa kháng sinh: chỉ tế bào mang plasmid (có gene kháng kháng sinh) mới mọc thành khuẩn lạc.', descEn: 'On antibiotic medium only bacteria carrying the plasmid grow into colonies.' },
  { id: 'insulin', nameVi: 'Sản phẩm insulin', nameEn: 'Insulin product', ipa: '/ˈɪnsjəlɪn/', color: '#db2777', stages: [3], descVi: 'Vi khuẩn biểu hiện gene insulin của người, sản xuất insulin gồm hai chuỗi polypeptide nối bằng cầu disulfide, tinh khiết và số lượng lớn để điều trị đái tháo đường.', descEn: 'The bacteria express the human insulin gene, producing pure insulin in large amounts.' },
];

const TOP = Math.PI / 2;
const GENE_HALF = 0.62; // nửa góc cung gene đích trên plasmid

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  // Plasmid: vòng khép kín -> mở vòng chỗ cắt -> DNA tái tổ hợp -> vào vi khuẩn
  const gap = kf(t, [0.1, GENE_HALF, GENE_HALF, GENE_HALF]);
  const center = kfV3(t, [[1.85, 0.05, 0], [1.85, 0.05, 0], [-1.55, 0.45, 0.25], [-2.55, 1.0, 0.25]]);
  const R = kf(t, [1.5, 1.5, 0.62, 0.52]);
  const nucS = kf(t, [0.62, 0.62, 0.34, 0.3]);
  const plasmidSegs = [
    { a0: TOP + gap, a1: Math.PI * 1.5 - 0.5, backbone: '#0284c7' },
    { a0: Math.PI * 1.5 - 0.5, a1: Math.PI * 1.5 + 0.5, backbone: '#f59e0b' },
    { a0: Math.PI * 1.5 + 0.5, a1: TOP - gap + Math.PI * 2, backbone: '#0284c7' },
  ];
  // Gene đích: trong DNA tế bào cho -> cung đỏ khớp đúng chỗ cắt của plasmid
  const geneCenter = kfV3(t, [[-2.45, 0.55, 0.15], center, center, center]);
  const geneR = kf(t, [1.05, R, R, R]);
  const geneScale = Math.max(0.001, kf(t, [0.001, 1, 1, 1]));
  const donorY = kf(t, [0, 1.9, 1.9, 1.9]);
  const enzScale = Math.max(0.001, kf(t, [1, 0.001, 0.001, 0.001]));
  const ligScale = Math.max(0.001, kf(t, [0.001, 1, 0.001, 0.001]));
  const junction = (side: number): V3 => [
    center[0] + Math.cos(TOP + side * GENE_HALF) * R,
    center[1] + Math.sin(TOP + side * GENE_HALF) * R,
    0.3,
  ];
  const cellPos = kfV3(t, [[-1.55, 0.35, -0.2], [-1.55, 0.35, -0.2], [-1.55, 0.35, -0.2], [-2.55, 0.95, -0.2]]);
  const cellScale = Math.max(0.001, kf(t, [0.001, 0.001, 1.02, 0.8]));
  const cell2Scale = Math.max(0.001, kf(t, [0.001, 0.001, 0.001, 0.8]));
  const platePos = kfV3(t, [[2.55, -3.4, 0], [2.55, -3.4, 0], [2.55, -1.55, 0], [2.55, -3.4, 0]]);
  const insulinScale = Math.max(0.001, kf(t, [0.001, 0.001, 0.001, 1]));

  return (
    <group>
      {/* GĐ1: DNA tế bào cho, gene insulin đỏ ở giữa, enzyme cắt ôm vị trí cắt */}
      <group position={[0, donorY, 0]}>
        <Part id="gene_dich">
          <DnaLinear from={[-4.35, 1.55, 0.1]} to={[-0.55, 1.55, 0.1]} geneU={[0.36, 0.64]} bow={0.12} />
        </Part>
        <Part id="enzyme_cat">
          <EcoRiPdb p={[-2.98, 1.55, -0.1]} />
          <EcoRiPdb p={[-1.92, 1.55, -0.1]} />
        </Part>
      </group>
      <Tag show={stage === 0} p={[-2.45, 2.55, 0.3]} tone="rose">Gene insulin của người</Tag>
      <Tag show={stage === 0} p={[-2.45, 0.62, 0.3]} tone="slate">Cùng một enzyme cắt cả hai DNA</Tag>

      {/* Plasmid + gene đích khớp chỗ cắt */}
      <Part id="plasmid">
        <DnaArc center={center} R={R} segments={plasmidSegs} sticky={stage === 0} nucScale={nucS} />
      </Part>
      <group scale={geneScale}>
        <Part id="gene_dich">
          <DnaArc
            center={geneCenter} R={geneR}
            segments={[{ a0: TOP - GENE_HALF, a1: TOP + GENE_HALF, backbone: '#dc2626' }]}
            sticky={stage === 1} nucScale={nucS}
          />
        </Part>
      </group>
      <Part id="enzyme_cat" scale={enzScale}>
        <EcoRiPdb p={[center[0], center[1] + R, -0.1]} />
      </Part>
      <Tag show={stage === 0} p={[center[0] + 1.95, center[1] + 1.35, 0.3]} tone="sky">Đầu dính bổ sung</Tag>
      <Tag show={stage === 0} p={[-2.45, 2.95, 0.3]} tone="rose">5′-G↓AATTC-3′ · 3′-CTTAA↑G-5′</Tag>
      <Tag show={stage === 0} p={[center[0] - 1.95, center[1] + 1.35, 0.3]} tone="sky">AATT · đầu dính so le</Tag>
      <Tag show={stage === 1} p={[center[0] - 1.7, center[1] + 1.5, 0.3]} tone="emerald">AATT khớp TTAA</Tag>
      <Tag show={stage <= 1} p={[center[0], center[1] - R - 0.62, 0.3]} tone="amber">Gene kháng kháng sinh</Tag>

      {/* GĐ2: ligase hai thuỳ kẹp đúng hai mối nối */}
      <Part id="ligase" scale={ligScale}>
        {[-1, 1].map(side => (
          <group key={side} position={junction(side)} rotation={[0, 0, side * -0.62]}>
            <LigasePdb s={0.95} />
          </group>
        ))}
      </Part>
      <Tag show={stage === 1} p={[1.85, 2.62, 0.3]} tone="amber">Đầu dính khớp nhau – ligase hàn hai mối nối</Tag>
      <Tag show={stage === 1} p={[-2.6, 1.7, 0.3]} tone="emerald">DNA tái tổ hợp</Tag>
      {stage === 1 && <Arrow a={[0.15, 0.5, 0.3]} b={[0.95, 0.85, 0.3]} c="#16a34a" r={0.035} />}

      {/* GĐ3–4: vi khuẩn nhận plasmid, nhân lên */}
      <Part id="te_bao_nhan">
        <BacteriumReal p={cellPos} s={cellScale} rot={[0, 0, -0.06]} />
        <group scale={cell2Scale}>
          <BacteriumReal p={[-2.55 / 0.8, -1.3 / 0.8, -0.25]} s={1} rot={[0, 0, 0.05]}>
            <DnaArc
              center={[0.35, 0.1, 0.45]} R={0.62}
              segments={[
                { a0: TOP + GENE_HALF, a1: TOP - GENE_HALF + Math.PI * 2, backbone: '#0284c7' },
                { a0: TOP - GENE_HALF, a1: TOP + GENE_HALF, backbone: '#dc2626' },
              ]}
              nucScale={0.36}
            />
          </BacteriumReal>
        </group>
      </Part>
      <Tag show={stage === 2} p={[-1.55, 2.35, 0.3]} tone="emerald">Biến nạp: plasmid vào tế bào vi khuẩn</Tag>

      {/* GĐ3: đĩa thạch chọn lọc */}
      <Part id="chon_loc" position={platePos} rotation={[0.55, 0, 0]}>
        <AgarPlate s={1.18} />
      </Part>
      <Tag show={stage === 2} p={[2.55, 0.55, 0.3]} tone="amber">Môi trường kháng sinh: chỉ tế bào mang plasmid mọc khuẩn lạc</Tag>

      {/* GĐ4: insulin hai chuỗi + lọ sản phẩm */}
      <Part id="insulin" scale={insulinScale}>
        <InsulinMol p={[1.15, 1.75, 0.4]} s={1.15} rot={[0.2, 0.4, 0.3]} />
        <InsulinMol p={[2.35, 1.15, 0.55]} s={1.0} rot={[-0.3, -0.5, 0.9]} />
        <InsulinMol p={[1.55, 0.25, 0.45]} s={1.05} rot={[0.5, 0.9, -0.4]} />
        <InsulinMol p={[2.9, 2.15, 0.35]} s={0.9} rot={[0.1, -0.8, 1.4]} />
        <InsulinVial p={[3.65, -2.35, 0.3]} s={1.25} />
      </Part>
      {stage === 3 && <Flow path={[[-0.6, 0.9, 0.5], [0.25, 1.25, 0.5], [0.95, 1.6, 0.5]]} n={4} c="#f472b6" r={0.055} speed={0.45} />}
      <Tag show={stage === 3} p={[2.0, 2.75, 0.3]} tone="rose">Insulin hai chuỗi – cầu disulfide</Tag>
      <Tag show={stage === 3} p={[-2.55, -2.55, 0.3]} tone="emerald">Vi khuẩn nhân lên: nhiều bản sao gene đích</Tag>

      <Label id="plasmid" p={stage <= 1 ? [4.05, -0.9, 0.2] : [-0.35, 2.5, 0.3]} anchor={[center[0] + R * 0.82, center[1] - R * 0.45, 0.25]} />
      <Label id="gene_khang" p={[0.35, -2.35, 0.3]} anchor={[center[0], center[1] - R, 0.25]} onlySelected />
      <Label id="gene_dich" p={stage === 0 ? [-4.15, 0.55, 0.3] : [0.15, 2.5, 0.3]} anchor={stage === 0 ? [-2.7, 1.5, 0.25] : [center[0] - 0.55, center[1] + R * 0.92, 0.3]} />
      <Label id="enzyme_cat" p={[4.1, 2.35, 0.4]} anchor={[center[0] + 0.45, center[1] + R + 0.35, 0.4]} />
      <Label id="ligase" p={[4.05, 1.15, 0.5]} anchor={junction(1)} />
      <Label id="te_bao_nhan" p={[-4.15, -0.35, 0.3]} anchor={[cellPos[0] - 1.5, cellPos[1] - 0.5, 0.3]} />
      <Label id="chon_loc" p={[4.15, -0.65, 0.3]} anchor={[3.35, -1.35, 0.3]} />
      <Label id="insulin" p={[4.1, 0.55, 0.5]} anchor={[3.55, -0.85, 0.45]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m05_genetic_technology',
  titleVi: 'Công nghệ DNA tái tổ hợp – sản xuất insulin',
  titleEn: 'Recombinant DNA Technology – Making Insulin',
  source: 'SGK Sinh học 12 KNTT – Bài 5',
  parts,
  stages: [
    { titleVi: 'Cắt gene đích và plasmid', titleEn: 'Cutting gene and plasmid', descVi: 'Enzyme cắt giới hạn cắt gene insulin của người và plasmid của vi khuẩn tại trình tự đặc hiệu, tạo đầu dính bổ sung ở cả hai.', descEn: 'A restriction enzyme cuts the human insulin gene and the bacterial plasmid, leaving matching sticky ends.' },
    { titleVi: 'Gắn gene vào plasmid', titleEn: 'Joining the gene', descVi: 'Gene đích khớp vào plasmid mở vòng nhờ đầu dính bổ sung, enzyme ligase hàn gắn hai mối nối tạo phân tử DNA tái tổ hợp hoàn chỉnh.', descEn: 'The gene fits into the opened plasmid and ligase seals both junctions, forming recombinant DNA.' },
    { titleVi: 'Đưa vào vi khuẩn, chọn lọc', titleEn: 'Transformation and selection', descVi: 'DNA tái tổ hợp được đưa vào tế bào vi khuẩn; nuôi trên môi trường kháng sinh để chọn tế bào mang plasmid mọc thành khuẩn lạc.', descEn: 'Recombinant DNA enters bacteria; antibiotic selection keeps only cells carrying the plasmid.' },
    { titleVi: 'Biểu hiện, thu sản phẩm', titleEn: 'Expression and product', descVi: 'Vi khuẩn nhân lên và biểu hiện gene insulin của người, sản xuất insulin số lượng lớn, tinh khiết để điều trị đái tháo đường. Cần đánh giá an toàn sinh học trước khi ứng dụng rộng rãi.', descEn: 'Bacteria multiply and express the human insulin gene, producing pure insulin in large amounts.' },
  ],
  Scene,
  camera: [0, 0.15, 10.6],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  transitionSec: 4,
};
export default def;
