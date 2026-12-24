import React from 'react';
import { ModelDef, Part, Label, Tag, Damp, kf } from '../engine';
import { Board, word } from '../kits/sinh-thai';
import { Chromosome, Karyotype } from '../kits/nst';
import { MetaSpread, FieldDisc, LabMicroscope, Clipboard } from '../kits/nst2';

/** Bài 14 Sinh 12 – Thực hành quan sát đột biến NST: kính hiển vi, tiêu bản kì giữa, so sánh karyotype, báo cáo. */
const parts: ModelDef['parts'] = [
  { id: 'kinh_hien_vi', nameVi: 'Kính hiển vi và tiêu bản', nameEn: 'Microscope and slide', ipa: '/ˈmaɪkrəskəʊp ənd slaɪd/', color: '#0284c7', stages: [0], descVi: 'Quan sát từ vật kính nhỏ đến lớn; ở vật kính lớn chỉ chỉnh ốc vi cấp để tránh vỡ tiêu bản.', descEn: 'Start at low magnification; use only fine focus at high power.' },
  { id: 'ki_giua', nameVi: 'NST ở kì giữa nguyên phân', nameEn: 'Metaphase chromosomes', ipa: '/ˈmetəfeɪz ˈkrəʊməsəʊmz/', color: '#7c3aed', stages: [1], descVi: 'NST co xoắn cực đại, gồm hai chromatid chị em dính ở tâm động – giai đoạn đếm và nhận diện NST rõ nhất.', descEn: 'Chromosomes are most condensed at metaphase, ideal for counting.' },
  { id: 'so_sanh', nameVi: 'So sánh karyotype bình thường – đột biến', nameEn: 'Comparing normal and mutant karyotypes', ipa: '/kəmˈpeərɪŋ ˈnɔːməl ənd ˈmjuːtənt ˈkæriətaɪps/', color: '#dc2626', stages: [2], descVi: 'Karyotype bình thường 46 NST; Down thừa NST 21, Turner 45 XO; mất đoạn làm NST ngắn, lặp đoạn làm NST dài.', descEn: 'Normal karyotype has 46 chromosomes; Down, Turner and structural changes differ visibly.' },
  { id: 'bao_cao', nameVi: 'Ghi chép và báo cáo thực hành', nameEn: 'Recording and laboratory report', ipa: '/rɪˈkɔːdɪŋ ənd ləˈbɒrətri rɪˈpɔːt/', color: '#16a34a', stages: [3], descVi: 'Vẽ tế bào quan sát, ghi số NST đếm được ở nhiều tế bào và kết luận trung thực theo số liệu thật.', descEn: 'Draw cells, record counts from many cells and conclude honestly.' },
];

const H = Math.PI / 2;
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="kinh_hien_vi"><LabMicroscope p={[-0.3, -0.35, 0]} s={1.5} rot={[0.12, 0.45, 0]} /></Part>
        <Tag show={stage === 0} p={[-3.4, 2.75, 0]} tone="sky">Thị kính</Tag><Tag show={stage === 0} p={[-3.0, 0.75, 0]} tone="amber">Vật kính trên mâm xoay</Tag><Tag show={stage === 0} p={[-3.4, -0.4, 0]} tone="slate">Tiêu bản trên bàn kính</Tag><Tag show={stage === 0} p={[-3.1, -1.9, 0]} tone="amber">Đèn chiếu</Tag><Tag show={stage === 0} p={[3.0, -1.15, 0]} tone="rose">Ốc chỉnh nét: to là sơ cấp, nhỏ là vi cấp</Tag><Tag show={stage === 0} p={[3.35, 1.2, 0]} tone="slate">Vật kính nhỏ trước, vật kính lớn sau</Tag><Tag show={stage === 0} p={[3.35, 0.55, 0]} tone="slate">Ở vật kính lớn chỉ dùng ốc vi cấp</Tag>
      </Damp>
      <Damp exact s={w(1)}>
        <Part id="ki_giua"><FieldDisc p={[-2.0, 0.15, 0]} R={2.2} /><MetaSpread p={[-2.0, 0.15, 0.05]} R={2.05} /><Chromosome p={[3.0, 0.45, 0]} a={1.35} b={1.95} r={0.3} spread={0.13} seed={3} c="#8a5bb0" /></Part>
        <Tag show={stage === 1} p={[-2.0, 2.85, 0]} tone="sky">Trường nhìn: 46 NST của một tế bào kì giữa</Tag><Tag show={stage === 1} p={[-2.0, -2.6, 0]} tone="slate">Đếm hết NST trong một tế bào, không đếm lẫn tế bào bên cạnh</Tag><Tag show={stage === 1} p={[3.0, 2.35, 0]} tone="rose">Một NST kép co xoắn cực đại</Tag><Tag show={stage === 1} p={[4.5, 0.45, 0]} tone="amber">Tâm động</Tag><Tag show={stage === 1} p={[3.0, -2.0, 0]} tone="slate">Hai chromatid chị em</Tag>
      </Damp>
      <Damp exact s={w(2)}>
        <Part id="so_sanh"><FieldDisc p={[-4.0, 0.35, 0]} R={1.25} /><MetaSpread p={[-4.0, 0.35, 0.05]} R={1.17} mark /><Karyotype p={[-1.38, 0.35, 0]} s={0.45} sex="XX" /><FieldDisc p={[1.55, 0.35, 0]} R={1.25} /><MetaSpread p={[1.55, 0.35, 0.05]} R={1.17} n21={3} mark seed={9} /><Karyotype p={[4.17, 0.35, 0]} s={0.45} n21={3} mark sex="XX" /></Part>
        <Tag show={stage === 2} p={[-2.7, 2.2, 0]} tone="sky">Bình thường: 46 NST, hai chiếc NST 21</Tag><Tag show={stage === 2} p={[2.9, 2.2, 0]} tone="rose">Đột biến: 47 NST, ba chiếc NST 21</Tag><Tag show={stage === 2} p={[0.5, -1.7, 0]} tone="slate">Khoanh đỏ: NST 21. Xếp NST thành cặp mới thấy chiếc thừa thuộc cặp nào</Tag><Tag show={stage === 2} p={[0.5, -2.4, 0]} tone="amber">Mất đoạn: NST ngắn đi. Lặp đoạn: NST dài ra</Tag>
      </Damp>
      <Damp exact s={w(3)}>
        <Part id="bao_cao"><LabMicroscope p={[-0.75, -0.35, -0.3]} s={0.85} rot={[0.1, 0.45, 0]} /><Clipboard p={[-3.6, 0.1, 0]} s={1.25} k="b14-bc" title="BÁO CÁO THỰC HÀNH" rows={['1. Tên tiêu bản', '2. Hình vẽ tế bào quan sát', '3. Số NST đếm được', '4. Kết luận dạng đột biến']} /><Board p={[2.85, 0.4, 0]} w={4.0} h={2.8} k="b14-dem" draw={(x, W, H) => { word(x, 'BẢNG ĐẾM NST', W / 2, H * 0.12, '#1e3a5f', H * 0.075, 700); const L = W * 0.05, R = W * 0.95, T = H * 0.18, rh = H * 0.13, cs = [L, W * 0.3, W * 0.62, R]; x.fillStyle = '#dbe7f3'; x.fillRect(L, T, R - L, rh); x.strokeStyle = '#94a3b8'; x.lineWidth = 3; for (let i = 0; i <= 6; i++) { x.beginPath(); x.moveTo(L, T + i * rh); x.lineTo(R, T + i * rh); x.stroke(); } cs.forEach(c => { x.beginPath(); x.moveTo(c, T); x.lineTo(c, T + 6 * rh); x.stroke(); }); ['Tế bào số', 'Số NST', 'Nhận xét'].forEach((t, i) => word(x, t, (cs[i] + cs[i + 1]) / 2, T + rh * 0.65, '#1e293b', H * 0.05, 700)); for (let i = 1; i <= 5; i++) word(x, String(i), (cs[0] + cs[1]) / 2, T + rh * (i + 0.65), '#334155', H * 0.05, 600); }} /></Part>
        <Tag show={stage === 3} p={[2.85, 2.35, 0]} tone="emerald">Đếm nhiều tế bào rồi mới kết luận</Tag><Tag show={stage === 3} p={[2.85, -1.6, 0]} tone="slate">Ô trống: ghi số liệu nhóm em đếm được, không sửa cho đẹp</Tag>
      </Damp>
      <Label id="kinh_hien_vi" p={[2.6, 2.7, 0.4]} anchor={[0.6, 1.4, 0.3]} onlySelected /><Label id="ki_giua" p={[0.9, 1.9, 0.4]} anchor={[2.8, 1.2, 0.3]} onlySelected /><Label id="so_sanh" p={[0.5, 3.0, 0.4]} anchor={[1.9, 1.0, 0.2]} onlySelected /><Label id="bao_cao" p={[-0.4, 2.9, 0.4]} anchor={[-2.2, 1.3, 0.2]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m14_chromosome_mutation_lab',
  titleVi: 'Thực hành quan sát đột biến nhiễm sắc thể',
  titleEn: 'Practical: Observing Chromosomal Mutations',
  source: 'SGK Sinh học 12 KNTT – Bài 14',
  parts,
  stages: [
    { titleVi: 'Chuẩn bị kính hiển vi và tiêu bản', titleEn: 'Microscope and slide', descVi: 'Quan sát từ vật kính nhỏ đến lớn, chỉ chỉnh ốc vi cấp ở vật kính lớn.', descEn: 'Start at low magnification and use fine focus at high power.' },
    { titleVi: 'Quan sát NST ở kì giữa', titleEn: 'Metaphase chromosomes', descVi: 'Tìm tế bào kì giữa, NST co xoắn cực đại, đếm số lượng và nhận diện hình thái NST.', descEn: 'Find metaphase cells and count the condensed chromosomes.' },
    { titleVi: 'So sánh karyotype', titleEn: 'Comparing karyotypes', descVi: 'Đối chiếu với karyotype bình thường 46 NST để nhận diện thừa NST 21, mất đoạn, lặp đoạn.', descEn: 'Compare with the normal 46-chromosome karyotype to identify mutations.' },
    { titleVi: 'Ghi chép và báo cáo', titleEn: 'Recording and report', descVi: 'Vẽ tế bào, ghi số NST ở nhiều tế bào, kết luận trung thực và bảo quản kính, tiêu bản.', descEn: 'Draw cells, record counts and write an honest laboratory report.' },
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
