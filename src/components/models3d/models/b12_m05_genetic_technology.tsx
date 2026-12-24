import React from 'react';
import { ModelDef, Part, Label, Tag, Arrow, Flow, Damp, kf } from '../engine';
import { AgarPlate, InsulinMol } from '../kits/c5-bai05';
import { BacteriumCut } from '../kits/vi-khuan-cat';
import { DnaDuplex, Loop, MiniPlasmid, lineAxis, ringAxis, ringR, ringTwist, seqWith, DX } from '../kits/dna-cat';
import { EcoRiPdb, LigasePdb } from '../kits/pdb';
import { MedVial } from '../kits/mien-dich';

/**
 * Bài 5 Sinh 12 – Công nghệ DNA tái tổ hợp, bốn cảnh riêng.
 * - DNA vẽ từng cặp base; EcoRI cắt G↓AATTC nên mỗi đầu cắt thò ra đúng 4 nucleotide mạch đơn AATT.
 * - Gene đích và plasmid dùng chung một đường xoắn nên khi ghép lại khít từng cặp base.
 * - EcoRI, ligase: toạ độ thật từ PDB. Vi khuẩn cắt mở theo mẫu tế bào nhân sơ, thấy plasmid bên trong.
 */
const parts: ModelDef['parts'] = [
  { id: 'dna_cho', nameVi: 'DNA tế bào cho', nameEn: 'Donor DNA', ipa: '/ˈdəʊnə ˌdiː en ˈeɪ/', color: '#1b5c8c', stages: [0], descVi: 'DNA của tế bào người mang gene insulin, bị enzyme cắt giới hạn cắt ở hai phía của gene đích.', descEn: 'DNA of the human cell carrying the insulin gene; the restriction enzyme cuts it on both sides of the target gene.' },
  { id: 'plasmid', nameVi: 'Plasmid – thể truyền', nameEn: 'Plasmid vector', ipa: '/ˈplæzmɪd ˈvektə/', color: '#0284c7', descVi: 'Phân tử DNA vòng nhỏ của vi khuẩn, tự nhân đôi độc lập với nhiễm sắc thể, thường mang gene kháng kháng sinh làm dấu hiệu chọn lọc.', descEn: 'A small circular bacterial DNA that replicates independently and often carries an antibiotic-resistance marker.' },
  { id: 'gene_khang', nameVi: 'Gene kháng kháng sinh', nameEn: 'Antibiotic-resistance gene', ipa: '/ˌæntibaɪˈɒtɪk rɪˈzɪstəns dʒiːn/', color: '#f59e0b', stages: [0, 1], descVi: 'Gene dấu hiệu trên plasmid: chỉ tế bào vi khuẩn nhận được plasmid mới sống sót trên môi trường chứa kháng sinh, nhờ đó chọn lọc được tế bào mang DNA tái tổ hợp.', descEn: 'The marker gene on the plasmid: only bacteria that received the plasmid survive on antibiotic medium.' },
  { id: 'gene_dich', nameVi: 'Gene đích (gene insulin)', nameEn: 'Target gene (insulin gene)', ipa: '/ˈtɑːɡɪt dʒiːn/', color: '#dc2626', stages: [0, 1], descVi: 'Đoạn DNA mang thông tin cần chuyển, ví dụ gene mã hoá insulin của người, được tách ra và cắt tạo đầu dính bổ sung với plasmid.', descEn: 'The DNA segment to be transferred, such as the human insulin gene, cut to form sticky ends matching the plasmid.' },
  { id: 'enzyme_cat', nameVi: 'Enzyme cắt giới hạn', nameEn: 'Restriction enzyme', ipa: '/rɪˈstrɪkʃn ˈenzaɪm/', color: '#dc2626', stages: [0], descVi: 'Cắt DNA tại trình tự nucleotide đặc hiệu, tạo đầu dính. Dùng cùng một enzyme cho gene đích và plasmid để hai đầu khớp bổ sung nhau.', descEn: 'Cuts DNA at a specific sequence leaving sticky ends; the same enzyme is used for gene and plasmid.' },
  { id: 'ligase', nameVi: 'Ligase gắn gene', nameEn: 'DNA ligase', ipa: '/ˌdiː en ˈeɪ ˈlɪɡeɪs/', color: '#f59e0b', stages: [1], descVi: 'Hàn gắn gene đích vào plasmid đã mở vòng tại hai mối nối, tạo phân tử DNA tái tổ hợp hoàn chỉnh.', descEn: 'Seals the target gene into the opened plasmid at both junctions, forming recombinant DNA.' },
  { id: 'te_bao_nhan', nameVi: 'Tế bào vi khuẩn nhận', nameEn: 'Bacterial host cell', ipa: '/bækˈtɪəriəl həʊst sel/', color: '#0d9488', stages: [2, 3], descVi: 'DNA tái tổ hợp được đưa vào tế bào vi khuẩn (biến nạp); tế bào nhân lên tạo nhiều bản sao gene đích và biểu hiện gene đó.', descEn: 'Recombinant DNA enters bacterial cells, which then multiply and express the gene.' },
  { id: 'chon_loc', nameVi: 'Chọn lọc trên đĩa thạch', nameEn: 'Selection on agar plate', ipa: '/sɪˈlekʃn ˌɒn ˈeɪɡɑː pleɪt/', color: '#d97706', stages: [2], descVi: 'Nuôi vi khuẩn trên môi trường chứa kháng sinh: chỉ tế bào mang plasmid (có gene kháng kháng sinh) mới mọc thành khuẩn lạc.', descEn: 'On antibiotic medium only bacteria carrying the plasmid grow into colonies.' },
  { id: 'insulin', nameVi: 'Sản phẩm insulin', nameEn: 'Insulin product', ipa: '/ˈɪnsjəlɪn ˈprɒdʌkt/', color: '#db2777', stages: [3], descVi: 'Vi khuẩn biểu hiện gene insulin của người, sản xuất insulin gồm hai chuỗi polypeptide nối bằng cầu disulfide, tinh khiết và số lượng lớn để điều trị đái tháo đường.', descEn: 'The bacteria express the human insulin gene, producing pure insulin in large amounts.' },
];

const K = 0.6, D = DX * K, X0 = -5.55, YD = 1.0; // DNA tế bào cho: 36 cặp base, hai vị trí cắt ở 8 và 22
const donorSeq = seqWith(36, [8, 22]), donorAxis = lineAxis(X0, YD, K), xAt = (i: number) => X0 + i * D;
const M1 = 63, P1: [number, number, number] = [3.15, -0.4, 0], R1 = ringR(M1, K), ax1 = ringAxis(M1, K, 2.5, P1), seq1 = seqWith(M1, [0], 5), tw1 = ringTwist(M1);
const M2 = 77, K2 = 0.64, P2: [number, number, number] = [0, -0.4, 0], R2 = ringR(M2, K2), ax2 = ringAxis(M2, K2, 9.5, P2), seq2 = seqWith(M2, [0, 14], 5), tw2 = ringTwist(M2);
const BLUE = '#2b7fb8', DBLUE = '#1b5c8c', RED = '#d92f2f', AMB = '#e89b1c';
const j2 = (i: number): [number, number, number] => { const c = ax2(i).c; return [c.x, c.y, 0]; };
const ang2 = (i: number) => -((i - 9.5) / M2) * Math.PI * 2;

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  const bbRing = (M: number) => (i: number, s: 0 | 1) => { const u = ((i % M) + M) % M; return u > M * 0.42 && u < M * 0.62 ? AMB : s ? DBLUE : BLUE; };
  return (
    <group>
      <Damp exact s={w(0)}>
        {/* DNA tế bào cho: hai mảnh ngoài lùi ra, đoạn gene đích rời xuống */}
        <Loop to={[-0.28, 0, 0]} blink pivot={[-3, YD, 0]}><Part id="dna_cho"><DnaDuplex axis={donorAxis} k={K} seq={donorSeq} top={[0, 8]} bot={[0, 12]} bb={(_, s) => (s ? DBLUE : BLUE)} /></Part></Loop>
        <Loop to={[0.28, 0, 0]} blink pivot={[-3, YD, 0]}><Part id="dna_cho"><DnaDuplex axis={donorAxis} k={K} seq={donorSeq} top={[23, 35]} bot={[27, 35]} bb={(_, s) => (s ? DBLUE : BLUE)} /></Part></Loop>
        <Loop to={[0, -1.55, 0]} blink pivot={[-3, YD, 0]}><Part id="gene_dich"><DnaDuplex axis={donorAxis} k={K} seq={donorSeq} top={[9, 22]} bot={[13, 26]} bb={() => RED} tint="#e23b34" /></Part></Loop>
        <Loop to={[-0.35, 1.05, 0]} blink pivot={[-3, YD, 0]}><Part id="enzyme_cat"><EcoRiPdb p={[xAt(10.5), YD, -0.05]} s={1.25} /></Part></Loop>
        <Loop to={[0.35, 1.05, 0]} blink pivot={[-3, YD, 0]}><Part id="enzyme_cat"><EcoRiPdb p={[xAt(24.5), YD, -0.05]} s={1.25} /></Part></Loop>
        {/* Plasmid một vị trí cắt: mở vòng quanh điểm đáy */}
        <Loop r1={-0.13} blink pivot={[P1[0], P1[1] - R1, 0]}><Part id="plasmid"><DnaDuplex axis={ax1} k={K} twist={tw1} seq={seq1} top={[1, 34]} bot={[5, 34]} bb={bbRing(M1)} /></Part></Loop>
        <Loop r1={0.13} blink pivot={[P1[0], P1[1] - R1, 0]}><Part id="plasmid"><DnaDuplex axis={ax1} k={K} twist={tw1} seq={seq1} top={[35, M1]} bot={[35, M1 + 4]} bb={bbRing(M1)} /></Part></Loop>
        <Loop to={[0, 1.05, 0]} blink pivot={[P1[0], P1[1] + R1, 0]}><Part id="enzyme_cat"><EcoRiPdb p={[P1[0], P1[1] + R1, -0.05]} s={1.25} /></Part></Loop>
      </Damp>
      <Tag show={stage === 0} p={[-1.75, -1.5, 0.3]} tone="rose">Đầu dính: 4 nucleotide mạch đơn AATT</Tag>
      <Tag show={stage === 0} p={[-1.75, -2.0, 0.3]} tone="slate">5′-G↓AATTC-3′ · 3′-CTTAA↑G-5′</Tag>

      <Damp exact s={w(1)}>
        <Part id="plasmid"><DnaDuplex axis={ax2} k={K2} twist={tw2} seq={seq2} top={[15, M2]} bot={[19, M2 + 4]} bb={bbRing(M2)} /></Part>
        <Loop from={[0, 1.1, 0]} t0={1.2} t1={3.4} blink pivot={[0, P2[1] + R2, 0]}><Part id="gene_dich"><DnaDuplex axis={ax2} k={K2} twist={tw2} seq={seq2} top={[1, 14]} bot={[5, 18]} bb={() => RED} tint="#e23b34" /></Part></Loop>
        {[2.5, 16.5].map(i => { const q = j2(i), sd = Math.sign(q[0]); return (
          <Loop key={i} from={[sd * 1.7, 0.9, 0]} t0={3.6} t1={5.2} blink hideFrom pivot={q}><Part id="ligase"><group position={q} rotation={[0, 0, ang2(i)]}><LigasePdb s={1.35} /></group></Part></Loop>
        ); })}
      </Damp>
      <Tag show={stage === 1} p={[0, 3.35, 0.3]} tone="emerald">Đầu dính AATT bắt cặp TTAA, ligase nối liền khung đường–phosphate</Tag>
      <Tag show={stage === 1} p={[0, P2[1], 0.3]} tone="sky">DNA tái tổ hợp</Tag>

      <Damp exact s={w(2)}>
        <Part id="te_bao_nhan"><BacteriumCut p={[-2.35, -0.35, 0]} s={0.7} rot={[0.12, -0.08, 0]} lite tail={1.5} hide={['plasmid']} nuc={[-0.85, 0.78]} /></Part>
        <Part id="plasmid">
          <MiniPlasmid p={[-1.0, -0.62, 0.12]} R={0.3} rot={[-0.25, 0.2, 0]} />
          <Loop from={[1.15, 1.75, 0.5]} t0={0.6} t1={5} T={14} blink pivot={[-1.45, 0.02, 0.15]}><MiniPlasmid p={[-1.45, 0.02, 0.15]} R={0.34} rot={[-0.3, 0.2, 0.6]} /></Loop>
        </Part>
        <Part id="chon_loc"><AgarPlate p={[3.35, -0.55, 0]} s={1.28} rot={[0.95, 0, 0]} /></Part>
      </Damp>
      {stage === 2 && <Arrow a={[-0.35, 2.25, 0.9]} b={[-1.15, 1.05, 0.9]} c="#16a34a" r={0.035} />}
      <Tag show={stage === 2} p={[-2.6, 2.55, 0.3]} tone="emerald">Biến nạp: DNA tái tổ hợp vào tế bào vi khuẩn</Tag>
      <Tag show={stage === 2} p={[3.35, 1.45, 0.3]} tone="amber">Thạch có kháng sinh: chỉ tế bào mang plasmid mọc</Tag>

      <Damp exact s={w(3)}>
        <Part id="te_bao_nhan"><BacteriumCut p={[-2.75, 1.25, -0.1]} s={0.6} rot={[0.12, -0.08, 0.05]} lite tail={1.4} hide={['plasmid']} nuc={[-0.85, 0.78]} /><BacteriumCut p={[-2.55, -1.1, 0.1]} s={0.6} rot={[0.12, -0.08, -0.04]} lite tail={1.4} hide={['plasmid']} nuc={[-0.85, 0.78]} /></Part>
        <Part id="plasmid">{([[-2.05, 1.05, 0.05], [-1.55, 1.52, 0.05], [-1.85, -1.3, 0.25], [-1.35, -0.88, 0.25]] as [number, number, number][]).map((p, i) => <MiniPlasmid key={i} p={p} R={0.23} rot={[-0.25, 0.2 * (i % 2 ? 1 : -1), i]} />)}</Part>
        <Part id="insulin">
          <InsulinMol p={[1.35, 1.35, 0.4]} s={1.75} rot={[0.2, 0.4, 0.3]} />
          <InsulinMol p={[2.35, -0.2, 0.55]} s={1.5} rot={[-0.3, -0.5, 0.9]} />
          <InsulinMol p={[0.75, -0.75, 0.2]} s={1.3} rot={[0.5, 0.9, -0.4]} />
          <MedVial p={[4.45, -0.35, 0]} s={1.55} title="INSULIN" sub="người, tái tổ hợp" band="#c2447f" liquid="#e9eef0" />
        </Part>
      </Damp>
      {stage === 3 && <Flow path={[[-0.95, 0.9, 0.5], [-0.2, 0.95, 0.5], [0.45, 1.2, 0.5]]} n={4} c="#e0679a" r={0.05} speed={0.45} />}
      {stage === 3 && <Flow path={[[-0.9, -1.1, 0.5], [-0.45, -1.0, 0.5], [0.05, -0.85, 0.4]]} n={3} c="#e0679a" r={0.05} speed={0.45} offset={0.3} />}
      <Tag show={stage === 3} p={[1.7, 2.65, 0.3]} tone="rose">Insulin: chuỗi A và chuỗi B nối bằng cầu disulfide</Tag>
      <Tag show={stage === 3} p={[-2.9, -2.55, 0.3]} tone="emerald">Vi khuẩn nhân lên, mỗi tế bào mang gene insulin</Tag>

      <Label id="plasmid" p={[[3.15, -0.35, 0.2], [3.7, -1.5, 0.2], [-1.1, -2.35, 0.3], [-4.9, 0.1, 0.3]][stage] as [number, number, number]} anchor={[[P1[0] + R1 * 0.95, P1[1] + 0.45, 0.3], [P2[0] + R2 * 0.88, P2[1] - 0.85, 0.3], [-1.0, -0.85, 0.15], [-2.15, 0.95, 0.1]][stage] as [number, number, number]} />
      <Label id="gene_khang" p={stage === 0 ? [5.2, -2.95, 0.3] : [-3.4, -2.1, 0.3]} anchor={stage === 0 ? [P1[0] + 0.6, P1[1] - R1 * 0.95, 0.25] : [-0.5, P2[1] - R2, 0.25]} />
      <Label id="gene_dich" p={stage === 0 ? [-5.0, -1.75, 0.3] : [-3.6, 1.9, 0.3]} anchor={stage === 0 ? [xAt(13), YD - 1.5, 0.3] : [-0.25, P2[1] + R2 + 0.15, 0.3]} />
      <Label id="enzyme_cat" p={[0.85, 2.9, 0.4]} anchor={[xAt(24.5) + 0.75, YD + 1.25, 0.3]} />
      <Label id="ligase" p={[3.7, 1.6, 0.5]} anchor={[j2(16.5)[0] + 0.35, j2(16.5)[1] + 0.15, 0.4]} />
      <Label id="te_bao_nhan" p={stage === 2 ? [-4.9, 1.6, 0.3] : [-4.9, 2.45, 0.3]} anchor={stage === 2 ? [-3.6, 0.5, 0.3] : [-3.9, 1.7, 0.3]} />
      <Label id="chon_loc" p={[5.0, -2.65, 0.3]} anchor={[4.1, -1.35, 0.8]} />
      <Label id="dna_cho" p={[-5.2, 0.05, 0.3]} anchor={[-5.1, YD - 0.3, 0.3]} />
      <Label id="insulin" p={[4.4, 1.85, 0.5]} anchor={[2.0, 1.3, 0.6]} />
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
  sceneCuts: [0, 1, 2],
};
export default def;
