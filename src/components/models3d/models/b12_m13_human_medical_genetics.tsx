import React from 'react';
import { ModelDef, Part, Label, Tag, Arrow, Damp, kf } from '../engine';
import { CurveArrow } from '../kits/sinh-thai';
import { Karyotype } from '../kits/nst';
import { PedSym, PedLine, GelSlab, BloodTube, HeelCard, UltrasoundScreen, Capsid, GenePiece, Clipboard } from '../kits/nst2';
import { RedCellNormal, RedCellSickle } from '../kits/c5-bai04';

/** Bài 13 Sinh 12 – Di truyền người/y học: phả hệ, karyotype + DNA, sàng lọc/tư vấn, liệu pháp gene. */
import { ImmuneCell } from '../kits/mien-dich';
import { HemoglobinPdb } from '../kits/pdb';
const parts: ModelDef['parts'] = [
  { id: 'pha_he', nameVi: 'Phả hệ gia đình', nameEn: 'Family pedigree', ipa: '/ˈfæmɪli ˈpedɪɡriː/', color: '#0284c7', stages: [0], descVi: 'Theo dõi tính trạng qua nhiều thế hệ để xác định gene trội/lặn, trên NST thường hay NST giới tính; bố mẹ bình thường sinh con bệnh chứng tỏ allele lặn.', descEn: 'Tracing a trait through generations reveals dominant or recessive inheritance.' },
  { id: 'xet_nghiem', nameVi: 'Karyotype và xét nghiệm DNA', nameEn: 'Karyotype and DNA testing', ipa: '/ˈkæriətaɪp ənd ˌdiː en ˈeɪ ˈtestɪŋ/', color: '#7c3aed', stages: [1], descVi: 'Phân tích bộ NST phát hiện thừa NST 21; xét nghiệm DNA phát hiện allele đột biến gây bệnh hồng cầu hình liềm, máu khó đông.', descEn: 'Karyotyping detects extra chromosome 21; DNA tests find disease alleles.' },
  { id: 'sang_loc', nameVi: 'Tư vấn di truyền và sàng lọc', nameEn: 'Genetic counselling and screening', ipa: '/dʒəˈnetɪk ˈkaʊnsəlɪŋ ənd ˈskriːnɪŋ/', color: '#16a34a', stages: [2], descVi: 'Sàng lọc trước sinh và sơ sinh phát hiện sớm bệnh di truyền; tư vấn giúp gia đình hiểu nguy cơ và chủ động quyết định.', descEn: 'Prenatal and newborn screening detect disorders early; counselling explains risks.' },
  { id: 'lieu_phap_gene', nameVi: 'Liệu pháp gene bằng vector', nameEn: 'Gene therapy with a vector', ipa: '/ˈdʒiːn ˈθerəpi wɪð ə ˈvektə/', color: '#db2777', stages: [3], descVi: 'Vector virus đã biến đổi mang gene bình thường vào tế bào người bệnh, bù đắp gene đột biến.', descEn: 'A modified viral vector delivers a normal gene into patient cells.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="pha_he">
          <PedLine a={[-3.3, 2.1, 0]} b={[-0.9, 2.1, 0]} /><PedLine a={[-2.1, 2.1, 0]} b={[-2.1, 1.2, 0]} /><PedLine a={[-3.9, 1.2, 0]} b={[-0.3, 1.2, 0]} />{[-3.9, -2.1, -0.3].map(x => <PedLine key={x} a={[x, 1.2, 0]} b={[x, 0.75, 0]} />)}
          <PedLine a={[-0.3, 0.4, 0]} b={[1.9, 0.4, 0]} /><PedLine a={[0.8, 0.4, 0]} b={[0.8, -0.55, 0]} /><PedLine a={[-0.6, -0.55, 0]} b={[2.2, -0.55, 0]} />{[-0.6, 0.8, 2.2].map(x => <PedLine key={x} a={[x, -0.55, 0]} b={[x, -0.95, 0]} />)}
          <PedSym p={[-3.55, 2.1, 0]} carrier /><PedSym p={[-0.65, 2.1, 0]} f carrier /><PedSym p={[-3.9, 0.4, 0]} f /><PedSym p={[-2.1, 0.4, 0]} sick /><PedSym p={[-0.3, 0.4, 0]} f carrier /><PedSym p={[1.95, 0.4, 0]} carrier /><PedSym p={[-0.6, -1.3, 0]} /><PedSym p={[0.8, -1.3, 0]} f sick /><PedSym p={[2.2, -1.3, 0]} carrier />
          <RedCellSickle p={[-2.1, -0.4, 0]} s={0.34} rotZ={0.5} /><RedCellSickle p={[0.8, -2.05, 0]} s={0.34} rotZ={0.5} /><RedCellNormal p={[-3.9, -0.35, 0]} s={0.3} /><RedCellNormal p={[-0.6, -2.0, 0]} s={0.3} />
        </Part>
        <Tag show={stage === 0} p={[-4.65, 2.1, 0]} tone="slate">Đời I</Tag><Tag show={stage === 0} p={[-5.3, 0.4, 0]} tone="slate">Đời II</Tag><Tag show={stage === 0} p={[-1.9, -1.3, 0]} tone="slate">Đời III</Tag>
        <Tag show={stage === 0} p={[3.95, 2.5, 0]} tone="slate">Ô vuông: nam. Hình tròn: nữ</Tag><Tag show={stage === 0} p={[3.95, 1.9, 0]} tone="slate">Tô đen: mắc bệnh</Tag><Tag show={stage === 0} p={[3.95, 1.3, 0]} tone="slate">Chấm giữa: khoẻ, mang allele bệnh</Tag><Tag show={stage === 0} p={[4.4, 0.4, 0]} tone="rose">Bố mẹ khoẻ sinh con bệnh: allele bệnh là lặn</Tag><Tag show={stage === 0} p={[4.4, -0.2, 0]} tone="rose">Con gái bệnh có bố khoẻ: gene trên NST thường</Tag><Tag show={stage === 0} p={[0, -2.85, 0]} tone="amber">Ví dụ minh hoạ: bệnh hồng cầu hình liềm</Tag>
      </Damp>
      <Damp exact s={w(1)}>
        <Part id="xet_nghiem"><Karyotype p={[-2.3, 0.25, 0]} s={0.86} n21={3} sex="XX" mark /><GelSlab p={[2.75, 0.2, 0]} s={1.18} lanes={[[0.72], [0.46, 0.72], [0.46]]} names={['AA', 'Aa', 'aa']} /></Part>
        <Tag show={stage === 1} p={[-2.3, 2.6, 0]} tone="rose">Bộ NST: 3 chiếc NST 21, hội chứng Down</Tag><Tag show={stage === 1} p={[2.75, 2.35, 0]} tone="sky">Điện di DNA cắt bằng enzyme giới hạn</Tag><Tag show={stage === 1} p={[2.75, -1.85, 0]} tone="slate">Vạch dưới: allele A. Vạch trên: allele a mất điểm cắt</Tag><Tag show={stage === 1} p={[-1.8, -2.35, 0]} tone="slate">Xem NST thấy lệch bội; xem DNA thấy đột biến gene</Tag>
      </Damp>
      <Damp exact s={w(2)}>
        <Part id="sang_loc"><BloodTube p={[-4.1, 0.35, 0]} s={1.05} /><UltrasoundScreen p={[-1.4, 0.55, 0]} s={1.05} rot={[0, 0.12, 0]} /><HeelCard p={[1.95, 0.35, 0]} s={1.0} rot={[0, -0.1, 0.04]} /><Clipboard p={[4.25, 0.3, 0]} s={0.72} rot={[0, -0.25, 0]} k="b13-tv" title="TƯ VẤN DI TRUYỀN" rows={['Bệnh của gia đình', 'Nguy cơ ở con', 'Xét nghiệm nên làm', 'Gia đình quyết định']} /></Part>
        <Tag show={stage === 2} p={[-4.1, 2.3, 0]} tone="rose">Máu mẹ: có DNA của thai</Tag><Tag show={stage === 2} p={[-1.4, 2.25, 0]} tone="sky">Siêu âm thai</Tag><Tag show={stage === 2} p={[1.95, 1.75, 0]} tone="amber">Máu gót chân trẻ sơ sinh</Tag><Tag show={stage === 2} p={[4.2, 2.0, 0]} tone="emerald">Tư vấn</Tag><Tag show={stage === 2} p={[-2.6, -1.9, 0]} tone="slate">Trước sinh: phát hiện sớm bất thường</Tag><Tag show={stage === 2} p={[2.6, -1.35, 0]} tone="slate">Sau sinh: chữa sớm trước khi có triệu chứng</Tag><Tag show={stage === 2} p={[0, -2.65, 0]} tone="slate">Hình siêu âm là hình vẽ minh hoạ</Tag>
      </Damp>
      <Damp exact s={w(3)}>
        <Part id="lieu_phap_gene">
          <GenePiece p={[-4.0, 1.75, 0]} len={1.5} /><Arrow a={[-4.0, 1.4, 0]} b={[-4.0, 1.0, 0]} c="#475569" r={0.035} /><Capsid p={[-4.0, 0.1, 0]} s={0.78} /><Arrow a={[-3.0, 0.1, 0.2]} b={[-2.1, 0.1, 0.2]} c="#475569" r={0.04} />
          <ImmuneCell kind="lympho" p={[0.3, 0.05, 0]} s={1.85} c="#e6b9a4" nuc="#7d63b8" seed={4} /><Capsid p={[-1.12, 0.3, 1.25]} s={0.24} /><GenePiece p={[0.35, 0.0, 1.35]} len={0.95} s={0.85} rot={[0, 0, 0.35]} />
          <CurveArrow pts={[[1.1, 0.3, 0.8], [1.9, 0.9, 0.8], [2.85, 0.75, 0.5]]} c="#2f7d4f" r={0.035} /><HemoglobinPdb p={[3.95, 0.35, 0]} s={0.62} />
        </Part>
        <Tag show={stage === 3} p={[-4.0, 2.3, 0]} tone="emerald">Gene bình thường</Tag><Tag show={stage === 3} p={[-4.0, -1.05, 0]} tone="sky">Vỏ virus đã bỏ gene gây bệnh</Tag><Tag show={stage === 3} p={[0.3, 2.6, 0]} tone="slate">Tế bào người bệnh</Tag><Tag show={stage === 3} p={[0.3, -1.15, 1.2]} tone="emerald">Gene vào nhân</Tag><Tag show={stage === 3} p={[3.95, 1.65, 0]} tone="rose">Tế bào tạo protein bình thường</Tag><Tag show={stage === 3} p={[3.95, -0.95, 0]} tone="slate">Ví dụ: hemoglobin</Tag><Tag show={stage === 3} p={[0, -2.65, 0]} tone="amber">Chỉ sửa tế bào cơ thể, không truyền cho đời con</Tag>
      </Damp>
      <Label id="pha_he" p={[0.9, 2.9, 0.4]} anchor={[-0.6, 2.2, 0.2]} onlySelected /><Label id="xet_nghiem" p={[0.6, 2.9, 0.4]} anchor={[2.2, 1.0, 0.2]} onlySelected /><Label id="sang_loc" p={[-2.9, 2.9, 0.4]} anchor={[-3.9, 1.1, 0.3]} onlySelected /><Label id="lieu_phap_gene" p={[-2.4, 2.3, 0.4]} anchor={[-3.7, 0.6, 0.4]} onlySelected />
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
