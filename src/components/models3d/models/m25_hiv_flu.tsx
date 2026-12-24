import React from 'react';
import { ModelDef, Part, Label, Damp, Tag, kf } from '../engine';
import { FluReal } from '../kits/vi-rut';
import { HivEntry, HivReal } from '../kits/vi-rut-hiv';
import { CurveArrow } from '../kits/sinh-thai';

const HIV = [0, 2];
const FLU = [1];
const INF = [2];

const parts: ModelDef['parts'] = [
  { id: 'hiv_env', nameVi: 'Vỏ ngoài (HIV)', nameEn: 'Envelope (HIV)', ipa: '/ˈenvələʊp/', color: '#4f8fa3', stages: HIV, descVi: 'Phospholipid kép bên ngoài capsid, có các gai glycoprotein; hình cắt mở để nhìn thấy cấu trúc bên trong.', descEn: 'A phospholipid bilayer outside the capsid, with glycoprotein spikes; shown cut away to reveal the inside.' },
  { id: 'hiv_gp', nameVi: 'Gai glycoprotein (HIV)', nameEn: 'Glycoprotein spikes (HIV)', ipa: '/ˌɡlaɪkəʊˈprəʊtiːn spaɪks/', color: '#2f7f96', stages: [0, 2], descVi: 'Giúp HIV liên kết với thụ thể đặc hiệu trên tế bào bạch cầu của hệ miễn dịch (T4, đại thực bào) để xâm nhập.', descEn: 'They bind specific receptors on white blood cells (T4 cells, macrophages) so HIV can enter.' },
  { id: 'hiv_capsid', nameVi: 'Vỏ capsid hình nón (HIV)', nameEn: 'Cone-shaped capsid (HIV)', ipa: '/ˌkəʊnˈʃeɪpt ˈkæpsɪd ˌeɪtʃ aɪ ˈviː/', color: '#c47a45', stages: HIV, descVi: 'Capsid HIV có hình nón, bên trong chứa 2 phân tử RNA và các enzyme.', descEn: 'The HIV capsid is cone-shaped and holds two RNA molecules and enzymes.' },
  { id: 'hiv_rna', nameVi: '2 phân tử RNA', nameEn: 'Two RNA molecules', ipa: '/tuː ˌɑːr en ˈeɪ ˈmɒlɪkjuːlz/', color: '#c9930a', stages: HIV, descVi: 'HIV có vật chất di truyền là RNA; khi nhân lên tạo rất nhiều biến thể mới.', descEn: 'HIV’s genetic material is RNA; it produces many new variants as it multiplies.' },
  { id: 'rt', nameVi: 'Enzyme phiên mã ngược', nameEn: 'Reverse transcriptase', ipa: '/rɪˈvɜːs trænˈskrɪpteɪz/', color: '#7a6fc4', stages: HIV, descVi: 'Tổng hợp DNA từ mạch khuôn RNA. Một số thuốc ức chế enzyme và protein của HIV.', descEn: 'Makes DNA from an RNA template; some drugs block HIV enzymes.' },
  { id: 'integrase', nameVi: 'Enzyme integrase', nameEn: 'Integrase', ipa: '/ˈɪntɪɡreɪz/', color: '#5da05d', stages: HIV, descVi: 'Giúp tích hợp hệ gene virus vào hệ gene tế bào chủ – vì vậy chưa thể loại bỏ HIV khỏi tế bào.', descEn: 'Inserts the viral genome into the host genome, which is why HIV cannot be removed from cells.' },
  { id: 'protease', nameVi: 'Enzyme phân giải protein', nameEn: 'Protease', ipa: '/ˈprəʊtieɪz/', color: '#c46a96', stages: HIV, descVi: 'Enzyme phân giải protein trong hạt HIV, giúp lắp ráp virus mới.', descEn: 'An enzyme that cuts proteins, helping new viruses assemble.' },
  { id: 'flu_env', nameVi: 'Vỏ ngoài (virus cúm)', nameEn: 'Envelope (influenza)', ipa: '/ˈenvələʊp/', color: '#c47a8c', stages: FLU, descVi: 'Lớp kép phospholipid có các gai glycoprotein H và N; hình cắt mở phía trên để thấy 8 đoạn RNA bên trong.', descEn: 'A phospholipid bilayer with H and N glycoprotein spikes; cut open at the top to show the 8 RNA segments.' },
  { id: 'flu_h', nameVi: 'Gai H', nameEn: 'H spikes (haemagglutinin)', ipa: '/ˈeɪtʃ spaɪks ˌhiːməˈɡluːtɪnɪn/', color: '#6a9fd0', stages: FLU, descVi: 'Nhận biết và liên kết với thụ thể đặc hiệu trên màng tế bào chủ (niêm mạc đường hô hấp). Có 16 phân nhóm H1–H16.', descEn: 'Recognise and bind host-cell receptors in the airway; 16 subtypes H1–H16.' },
  { id: 'flu_n', nameVi: 'Gai N', nameEn: 'N spikes (neuraminidase)', ipa: '/ˈen spaɪks ˌnjʊərəˈmɪnɪdeɪz/', color: '#b84a6e', stages: FLU, descVi: 'Là enzyme phá huỷ tế bào chủ, giải phóng virus sau khi nhân lên. Có 9 phân nhóm N1–N9 (VD: H1N1, H3N2).', descEn: 'An enzyme that releases new viruses from the host cell; 9 subtypes N1–N9 (e.g. H1N1).' },
  { id: 'flu_rna', nameVi: '8 đoạn RNA', nameEn: '8 RNA segments', ipa: '/ˈeɪt ˌɑː en ˈeɪ ˈseɡmənts/', color: '#c9930a', stages: FLU, descVi: 'Virus cúm có 7–8 đoạn RNA (hình vẽ 8 đoạn), mỗi đoạn xoắn nucleocapsid riêng, mã hoá một hoặc hai protein. Virus cúm chỉ nhân lên theo chu kì sinh tan.', descEn: 'Influenza has 7–8 RNA segments (8 shown), each a separate coiled nucleocapsid coding for one or two proteins.' },
  { id: 't4', nameVi: 'Tế bào bạch cầu T4', nameEn: 'T4 white blood cell', ipa: '/ˌtiː ˈfɔː waɪt blʌd sel/', color: '#4a9ec4', stages: INF, descVi: 'HIV tiếp cận bạch cầu nhờ gai glycoprotein liên kết thụ thể; vỏ ngoài dung hợp với màng sinh chất đưa lõi virus vào tế bào. Số lượng T4 giảm dần → suy giảm miễn dịch.', descEn: 'HIV binds receptors on T4 cells; its envelope fuses with the membrane and the core enters. T4 numbers fall over time.' },
  { id: 'receptor', nameVi: 'Thụ thể đặc hiệu', nameEn: 'Specific receptor', ipa: '/spəˈsɪfɪk rɪˈseptə/', color: '#c44a5e', stages: INF, descVi: 'HIV chỉ xâm nhập được tế bào có thụ thể phù hợp với gai glycoprotein của nó.', descEn: 'HIV can only enter cells with receptors that match its spikes.' },
];

/** Bài 25. HIV và virus cúm dựng từ cấu trúc thật; cảnh cuối theo thứ tự trái sang phải: bám thụ thể, dung hợp màng, lõi virus vào tế bào. */
const on = (id: string, n: React.ReactNode) => <Part id={id}>{n}</Part>;
const fluOn = (id: string, n: React.ReactNode) => <Part id={id === 'capsid' || id === 'genome' ? 'flu_rna' : id}>{n}</Part>;

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}><HivReal s={0.0033} on={on} /></Damp>
      <Damp exact s={w(1)}><FluReal s={0.0042} fine spikes={340} on={fluOn} ids={{ env: 'flu_env', h: 'flu_h', n: 'flu_n' }} /></Damp>
      <Damp exact s={w(2)}>
        <HivEntry p={[0, 0.05, 0]} s={0.00165} on={on} />
        <CurveArrow pts={[[2.35, -1.42, 0.3], [2.4, -1.7, 0.3], [2.38, -2.02, 0.3]]} c="#c8453a" r={0.032} />
        <Tag show={stage === 2} p={[-3.0, 3.05, 0.4]} tone="sky">Bám thụ thể</Tag>
        <Tag show={stage === 2} p={[-0.1, 3.05, 0.4]} tone="sky">Vỏ ngoài dung hợp với màng</Tag>
        <Tag show={stage === 2} p={[2.95, 1.05, 0.4]} tone="sky">Lõi virus vào tế bào, hướng về nhân</Tag>
        <Tag show={stage === 2} p={[-2.3, -2.75, 0.4]} tone="rose">Lây qua: máu, tình dục không an toàn, mẹ sang con</Tag>
      </Damp>

      <Label id="hiv_env" p={[-3.5, 1.7, 1.3]} anchor={[-1.62, 1.35, 1.05]} at={{ 2: { p: [-4.7, 2.4, 0.5], anchor: [-3.85, 1.95, 0.05] } }} />
      <Label id="hiv_gp" p={[3.4, 1.95, 1.0]} anchor={[2.02, 1.32, 0.3]} at={{ 2: { p: [2.1, 2.4, 0.5], anchor: [0.92, 1.95, 0.05] } }} />
      <Label id="hiv_capsid" p={[3.6, 0.75, 1.3]} anchor={[0.98, 0.75, 0.85]} at={{ 2: { p: [4.75, -0.35, 0.6], anchor: [3.45, -0.85, 0.4] } }} />
      <Label id="hiv_rna" p={[-3.6, 0.3, 1.3]} anchor={[-0.07, -0.16, 0.72]} onlySelected={stage === 2} at={{ 2: { p: [1.2, -0.45, 0.8], anchor: [2.65, -1.0, 0.45] } }} />
      <Label id="rt" p={[3.6, -0.5, 1.3]} anchor={[0.12, 0.68, 0.85]} onlySelected={stage === 2} at={{ 2: { p: [1.2, -0.45, 0.8], anchor: [2.95, -0.9, 0.45] } }} />
      <Label id="integrase" p={[3.4, -1.7, 1.3]} anchor={[0.37, 0.11, 0.85]} onlySelected={stage === 2} at={{ 2: { p: [1.2, -0.45, 0.8], anchor: [2.8, -1.1, 0.45] } }} />
      <Label id="protease" p={[-3.5, -1.2, 1.3]} anchor={[-0.27, 0.17, 0.85]} onlySelected={stage === 2} at={{ 2: { p: [1.2, -0.45, 0.8], anchor: [2.75, -0.92, 0.45] } }} />
      <Label id="flu_env" p={[-3.7, 0.5, 1.3]} anchor={[-1.62, 0.3, 1.22]} />
      <Label id="flu_h" p={[3.6, 1.35, 1.0]} anchor={[2.08, 0.42, 0.4]} />
      <Label id="flu_n" p={[-3.5, -1.9, 1.0]} anchor={[-1.9, -1.55, 0.6]} />
      <Label id="flu_rna" p={[3.7, -0.7, 1.4]} anchor={[0.5, -0.2, 1.15]} />
      <Label id="t4" p={[-4.6, -1.2, 0.5]} anchor={[-4.2, 0.05, 0.05]} />
      <Label id="receptor" p={[-4.75, 0.75, 0.5]} anchor={[-4.36, 0.28, 0.05]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'm25_hiv_flu',
  titleVi: 'HIV và virus cúm',
  titleEn: 'HIV and influenza viruses',
  source: 'SGK Sinh học 10 KNTT – Bài 25, tr. 145–154',
  parts,
  stages: [
    { titleVi: 'Cấu tạo HIV', titleEn: 'Structure of HIV', descVi: 'Vỏ ngoài cắt mở để thấy capsid hình nón chứa 2 phân tử RNA, enzyme phiên mã ngược, integrase và protease; ngoài là vỏ phospholipid kép có gai glycoprotein.', descEn: 'The envelope is cut away to show the cone-shaped capsid with two RNA molecules and enzymes; outside is a spiked envelope.' },
    { titleVi: 'Cấu tạo virus cúm', titleEn: 'Structure of the influenza virus', descVi: 'Vật chất di truyền 7–8 đoạn RNA xoắn riêng; vỏ ngoài cắt mở có gai H (liên kết thụ thể) và gai N (giải phóng virus). Ba loại A, B, C; cúm A gây đại dịch.', descEn: '7–8 separate coiled RNA segments; the cut-open envelope carries H and N spikes. Types A, B and C; type A causes pandemics.' },
    { titleVi: 'HIV tấn công tế bào bạch cầu T4', titleEn: 'HIV attacks T4 cells', descVi: 'Gai glycoprotein liên kết đặc hiệu với thụ thể; vỏ ngoài dung hợp màng, đưa lõi capsid vào tế bào hướng về nhân. Ba giai đoạn: sơ nhiễm (cửa sổ), không triệu chứng, AIDS.', descEn: 'Spikes bind specific receptors, the envelope fuses with the membrane and the capsid core enters towards the nucleus.' },
  ],
  Scene,
  camera: [0, 0.1, 9.8],
  khung: [-4.3, -2.9, 4.3, 3],
  timeline: true,
  real: true,
  sceneCuts: [0, 1], // chuyển cảnh sạch, không morph: HIV ↔ virus cúm ↔ HIV tấn công T4 là các cảnh khác nhau
  autoRotate: false,
  theme: 'daylight',
};
export default def;
