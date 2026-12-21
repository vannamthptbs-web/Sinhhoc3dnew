import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, kf, kfV3, clamp01 } from '../engine';
import { OrgBall, V3 } from './b11_shared';

/**
 * Bài 5 Sinh 12 – Công nghệ DNA tái tổ hợp: cắt plasmid và gene đích bằng
 * enzyme cắt giới hạn, gắn gene vào plasmid bằng ligase, đưa vào vi khuẩn,
 * vi khuẩn nhân dòng và sản xuất insulin. Cùng plasmid biến đổi theo timeline.
 */
const parts: ModelDef['parts'] = [
  { id: 'plasmid', nameVi: 'Plasmid – thể truyền', nameEn: 'Plasmid vector', ipa: '/ˈplæzmɪd/', color: '#0284c7', descVi: 'Phân tử DNA vòng nhỏ của vi khuẩn, tự nhân đôi độc lập với nhiễm sắc thể, thường mang gene kháng kháng sinh làm dấu hiệu chọn lọc.', descEn: 'A small circular bacterial DNA that replicates independently and often carries an antibiotic-resistance marker.' },
  { id: 'gene_dich', nameVi: 'Gene đích (gene insulin)', nameEn: 'Target gene (insulin gene)', ipa: '/ˈtɑːɡɪt dʒiːn/', color: '#16a34a', descVi: 'Đoạn DNA mang thông tin cần chuyển, ví dụ gene mã hoá insulin của người, được tách ra và cắt tạo đầu dính bổ sung với plasmid.', descEn: 'The DNA segment to be transferred, such as the human insulin gene, cut to form sticky ends matching the plasmid.' },
  { id: 'enzyme_cat', nameVi: 'Enzyme cắt giới hạn', nameEn: 'Restriction enzyme', ipa: '/rɪˈstrɪkʃn ˈenzaɪm/', color: '#dc2626', stages: [0, 1], descVi: 'Cắt DNA tại trình tự nucleotide đặc hiệu, tạo đầu dính. Dùng cùng một enzyme cho gene đích và plasmid để hai đầu khớp bổ sung nhau.', descEn: 'Cuts DNA at a specific sequence leaving sticky ends; the same enzyme is used for gene and plasmid.' },
  { id: 'ligase', nameVi: 'Ligase gắn gene', nameEn: 'DNA ligase', ipa: '/ˈlɪɡeɪs/', color: '#f59e0b', stages: [1], descVi: 'Hàn gắn gene đích vào plasmid đã mở vòng, tạo phân tử DNA tái tổ hợp hoàn chỉnh.', descEn: 'Seals the target gene into the opened plasmid, forming recombinant DNA.' },
  { id: 'te_bao_nhan', nameVi: 'Tế bào vi khuẩn nhận', nameEn: 'Bacterial host cell', ipa: '/bækˈtɪəriəl həʊst sel/', color: '#0d9488', stages: [2, 3], descVi: 'DNA tái tổ hợp được đưa vào tế bào vi khuẩn (biến nạp); nuôi trên môi trường chọn lọc để nhận diện tế bào mang plasmid, tế bào nhân lên tạo nhiều bản sao gene đích.', descEn: 'Recombinant DNA enters bacterial cells; selection identifies cells carrying the plasmid, which then multiply.' },
  { id: 'insulin', nameVi: 'Sản phẩm insulin', nameEn: 'Insulin product', ipa: '/ˈɪnsjəlɪn/', color: '#db2777', stages: [3], descVi: 'Vi khuẩn biểu hiện gene insulin của người, sản xuất insulin số lượng lớn, tinh khiết để điều trị bệnh đái tháo đường.', descEn: 'The bacteria express the human insulin gene, producing pure insulin in large amounts.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  // Plasmid: GĐ1 vòng khép kín; GĐ2 bị cắt mở đúng nửa góc 0,95 rad bằng cung gene đích,
  // gene lấp khớp chỗ cắt + ligase nối hai đầu nên vòng khép kín trở lại (DNA tái tổ hợp)
  const gap = kf(t, [0.03, 0.95, 0.95, 0.95]); // nửa góc hở của vòng = nửa cung gene đích
  const center = kfV3(t, [[1.15, 0.55, 0], [1.15, 0.55, 0], [1.7, 0.35, 0.2], [1.7, 0.35, 0.2]]);
  const R = 1.25;
  const arc: V3[] = Array.from({ length: 49 }, (_, i) => {
    const a = Math.PI / 2 + gap + (i / 48) * (Math.PI * 2 - gap * 2);
    return [center[0] + Math.cos(a) * R, center[1] + Math.sin(a) * R, center[2]];
  });
  // Gene đích: GĐ1 đoạn cong bên trái; GĐ2 khớp đúng vào chỗ cắt của plasmid
  // (cùng tâm, cùng bán kính R nên hai đầu dính chạm đúng hai đầu plasmid)
  const genePos = kfV3(t, [[-2.9, 0.75, 0.2], [center[0], center[1] + R, 0.2], [center[0], center[1] + R, 0.2], [center[0], center[1] + R, 0.2]]);
  const geneArc: V3[] = Array.from({ length: 17 }, (_, i) => {
    const a = Math.PI / 2 - 0.95 + (i / 16) * 1.9;
    const rr = lerpR(t);
    return [Math.cos(a) * rr, Math.sin(a) * rr - rr, 0];
  });
  function lerpR(tt: number) { return kf(tt, [0.95, R, R, R]); } // GĐ2 cung gene cùng bán kính plasmid
  const enzPos = kfV3(t, [[-1.55, -0.55, 0.45], [-1.9, 1.35, 0.45], [-1.9, 3.4, 0.45], [-1.9, 3.4, 0.45]]);
  const cellScale = Math.max(0.001, kf(t, [0.001, 0.001, 1, 1]));
  const insulinN = kf(t, [0, 0, 0, 6]);
  return (
    <group>
      {/* Tế bào vi khuẩn nhận xuất hiện ở giai đoạn 2 */}
      <Part id="te_bao_nhan" position={[1.7, 0.3, -0.35]} scale={cellScale}>
        <OrgBall r={1.95} c="#5eead4" o={0.32} s={[1.25, 0.92, 0.8]} amp={0.02} />
        <Tube pts={Array.from({ length: 33 }, (_, i) => {
          const a = (i / 32) * Math.PI * 2;
          return [Math.cos(a) * 2.42, Math.sin(a) * 1.78, 0.55] as V3;
        })} r={0.055} c="#0d9488" closed seg={90} />
        {/* nhiễm sắc thể vi khuẩn + roi */}
        <Tube pts={[[-1.15, -0.75, 0.2], [-0.5, -0.25, 0.35], [0.15, -0.8, 0.2], [0.8, -0.3, 0.3]]} r={0.09} c="#0369a1" seg={50} />
        <Tube pts={[[2.35, 0.55, 0], [3.0, 0.95, 0.1], [3.45, 0.55, 0.15], [3.85, 0.9, 0.1]]} r={0.04} c="#0d9488" seg={50} />
        <Tube pts={[[2.4, -0.5, 0], [3.05, -0.85, 0.1], [3.5, -0.45, 0.15]]} r={0.04} c="#14b8a6" seg={40} />
        {Array.from({ length: 10 }, (_, i) => (
          <Ball key={i} p={[-1.7 + (i % 5) * 0.85, i < 5 ? 1.15 : -1.25, 0.45]} r={0.09} c="#f59e0b" />
        ))}
      </Part>

      {/* Plasmid */}
      <Part id="plasmid">
        <Tube pts={arc} r={0.1} c="#0284c7" seg={110} />
        {arc.filter((_, i) => i % 4 === 0).map((p, i) => <Ball key={i} p={[p[0], p[1], p[2] + 0.1]} r={0.11} c={i % 3 === 0 ? '#f472b6' : '#38bdf8'} />)}
        {/* gene kháng kháng sinh trên plasmid */}
        <Tube pts={arc.slice(30, 40)} r={0.14} c="#f59e0b" seg={40} />
      </Part>
      <Tag show={stage <= 1} p={[center[0] + 1.15, center[1] - 1.55, 0.3]} tone="amber">Gene kháng kháng sinh</Tag>

      {/* Gene đích: GĐ1 đoạn cong rời bên trái; từ GĐ2 là một cung đỏ LIỀN
          trong vòng plasmid đúng chỗ cắt (cùng tâm, cùng bán kính R, hai đầu
          chạm đúng hai đầu plasmid), 2 chấm ligase vàng ở 2 mối nối */}
      <Part id="gene_dich" position={genePos}>
        <Tube pts={geneArc} r={0.13} c="#dc2626" seg={60} />
        {geneArc.filter((_, i) => i % 3 === 0).map((p, i) => <Ball key={i} p={[p[0], p[1], 0.09]} r={0.09} c={i % 2 ? '#fca5a5' : '#fbbf24'} />)}
      </Part>
      {stage >= 1 && [-1, 1].map(side => (
        <Ball
          key={side}
          p={[center[0] + side * Math.cos(Math.PI / 2 - 0.95) * R, center[1] + Math.sin(Math.PI / 2 - 0.95) * R, 0.16]}
          r={0.17}
          c="#f59e0b"
        />
      ))}
      <Tag show={stage === 0} p={[-2.9, 1.95, 0.3]} tone="emerald">Gene insulin của người</Tag>

      {/* Enzyme cắt giới hạn dạng kéo */}
      <Part id="enzyme_cat" position={enzPos} scale={Math.max(0.001, kf(t, [1, 1, 0.001, 0.001]))}>
        <OrgBall r={0.3} c="#dc2626" s={[0.9, 1.1, 0.9]} amp={0.04} />
        <Tube pts={[[0, 0.25, 0.1], [-0.38, 0.72, 0.12]]} r={0.055} c="#fca5a5" seg={16} />
        <Tube pts={[[0, 0.25, 0.1], [0.38, 0.72, 0.12]]} r={0.055} c="#fca5a5" seg={16} />
        <Ball p={[-0.42, 0.8, 0.12]} r={0.09} c="#dc2626" />
        <Ball p={[0.42, 0.8, 0.12]} r={0.09} c="#dc2626" />
      </Part>

      {/* Ligase hàn gắn: hai phân tử ôm đúng hai mối nối gene đích – plasmid ở GĐ2 */}
      <Part id="ligase" position={[center[0], center[1] + Math.sin(Math.PI / 2 - 0.95) * R, 0.35]} scale={Math.max(0.001, kf(t, [0.001, 1, 0.001, 0.001]))}>
        {[-1, 1].map(side => (
          <group key={side} position={[side * Math.cos(Math.PI / 2 - 0.95) * R, 0, 0]}>
            <OrgBall r={0.3} c="#f59e0b" o={0.92} s={[1.1, 0.9, 0.9]} amp={0.05} />
            <Ball p={[side * 0.16, 0.2, 0.18]} r={0.11} c="#fde68a" />
            <Ball r={0.13} c="#fff7ed" />
          </group>
        ))}
      </Part>
      <Tag show={stage === 1} p={[1.15, 3.05, 0.3]} tone="amber">Gene khớp chỗ cắt – ligase nối, plasmid khép kín</Tag>

      {/* Insulin sản xuất ở giai đoạn cuối */}
      <Part id="insulin">
        {Array.from({ length: 6 }, (_, i) => {
          const grow = clamp01(insulinN - i);
          const x = 3.15 + (i % 3) * 0.55;
          const y = 1.75 - Math.floor(i / 3) * 0.62;
          return (
            <group key={i} position={[x, y, 0.55]} scale={Math.max(0.001, grow)}>
              <Ball r={0.2} c="#db2777" />
              <Ball p={[0.14, 0.12, 0.1]} r={0.12} c="#f9a8d4" />
              <Ball p={[-0.13, -0.1, 0.1]} r={0.1} c="#fbbf24" />
            </group>
          );
        })}
      </Part>
      {stage === 3 && <Flow path={[[3.3, 0.75, 0.5], [3.65, 1.25, 0.55], [3.9, 1.65, 0.55]]} n={3} c="#f472b6" r={0.055} speed={0.45} />}
      <Tag show={stage === 3} p={[3.75, 2.45, 0.4]} tone="rose">Insulin tinh khiết</Tag>
      <Tag show={stage === 2} p={[1.7, -2.35, 0.3]} tone="emerald">Chọn lọc trên môi trường kháng sinh</Tag>
      {stage === 0 && <Arrow a={[-2.15, 0.35, 0.3]} b={[-0.35, 0.45, 0.3]} c="#16a34a" r={0.035} />}

      <Label id="plasmid" p={[-0.55, -1.55, 0.2]} anchor={[0.35, -0.55, 0.2]} />
      {stage <= 1 && <Label id="gene_dich" p={[genePos[0] - 1.05, genePos[1] + 1.6, 0.25]} anchor={[genePos[0] - 0.35, genePos[1] + 0.2, 0.25]} />}
      <Label id="enzyme_cat" p={[enzPos[0] - 0.75, enzPos[1] - 1.15, 0.45]} anchor={[enzPos[0], enzPos[1] - 0.3, 0.45]} />
      <Label id="ligase" p={[3.35, 2.6, 0.5]} anchor={[2.2, 1.35, 0.5]} onlySelected />
      <Label id="te_bao_nhan" p={[0.15, 2.85, 0]} anchor={[0.5, 1.75, 0.2]} />
      <Label id="insulin" p={[4.05, 0.55, 0.55]} anchor={[3.95, 1.35, 0.55]} />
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
    { titleVi: 'Gắn gene vào plasmid', titleEn: 'Joining the gene', descVi: 'Gene đích khớp vào plasmid mở vòng nhờ đầu dính bổ sung, enzyme ligase hàn gắn tạo phân tử DNA tái tổ hợp hoàn chỉnh.', descEn: 'The gene fits into the opened plasmid and ligase seals it, forming recombinant DNA.' },
    { titleVi: 'Đưa vào vi khuẩn, chọn lọc', titleEn: 'Transformation and selection', descVi: 'DNA tái tổ hợp được đưa vào tế bào vi khuẩn; nuôi trên môi trường kháng sinh để chọn tế bào mang plasmid, tế bào nhân lên tạo nhiều bản sao gene đích.', descEn: 'Recombinant DNA enters bacteria; antibiotic selection keeps only cells carrying the plasmid.' },
    { titleVi: 'Biểu hiện, thu sản phẩm', titleEn: 'Expression and product', descVi: 'Vi khuẩn biểu hiện gene insulin của người, sản xuất insulin số lượng lớn, tinh khiết để điều trị đái tháo đường. Cần đánh giá an toàn sinh học trước khi ứng dụng rộng rãi.', descEn: 'Bacteria express the human insulin gene, producing pure insulin in large amounts.' },
  ],
  Scene,
  camera: [0.2, 0.3, 10.6],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  transitionSec: 4,
};
export default def;
