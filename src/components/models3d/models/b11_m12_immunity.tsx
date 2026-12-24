import React from 'react';
import { AntibodyY, WombCut } from '../kits/nang-cap';
import { ModelDef, Part, Label, Flow, Tag, Arrow, Damp, kf } from '../engine';
import { ImmuneCell, EnvelopedVirus, Syringe, MedVial } from '../kits/mien-dich';
import { RodBacterium } from '../kits/noi-tang-cat';
import { SkinCut } from '../kits/phan-xa';
import { VesselOpen } from '../kits/cam-ung';
import { VertEmbryo } from '../kits/tien-hoa';
import { ThermometerReal } from '../kits/nature';

const parts: ModelDef['parts'] = [
  { id: 'barrier', nameVi: 'Hàng rào da, niêm mạc', nameEn: 'Skin and mucosa barrier', ipa: '/ˈskɪn ənd mjuːˈkəʊzə ˈbærɪə/', color: '#f59e0b', stages: [0], descVi: 'Da, niêm mạc, chất nhầy, acid dịch vị, lysozyme ngăn và diệt mầm bệnh từ bên ngoài.', descEn: 'Skin and mucosa block pathogens.' },
  { id: 'phagocyte', nameVi: 'Thực bào', nameEn: 'Phagocytes', ipa: '/ˈfæɡəsaɪt/', color: '#a78bfa', stages: [0], descVi: 'Bạch cầu trung tính, đại thực bào nuốt và tiêu hoá vi khuẩn xâm nhập.', descEn: 'White cells engulf and digest bacteria.' },
  { id: 'inflammation', nameVi: 'Phản ứng viêm và sốt', nameEn: 'Inflammation and fever', ipa: '/ˌɪnfləˈmeɪʃn ənd ˈfiːvə/', color: '#f43f5e', stages: [0], descVi: 'Vùng tổn thương sưng, nóng, đỏ, đau; sốt ức chế mầm bệnh, tăng hoạt động bạch cầu.', descEn: 'Inflammation brings white cells to injured tissue.' },
  { id: 'antigen', nameVi: 'Kháng nguyên', nameEn: 'Antigen', ipa: '/ˈæntɪdʒən/', color: '#dc2626', stages: [1, 2], descVi: 'Phân tử lạ trên bề mặt vi khuẩn, virus kích thích đáp ứng miễn dịch đặc hiệu.', descEn: 'Foreign molecules triggering specific immunity.' },
  { id: 'b_cell', nameVi: 'Lympho B và tương bào', nameEn: 'B cells and plasma cells', ipa: '/ˈbiː selz ənd ˈplæzmə selz/', color: '#38bdf8', stages: [1], descVi: 'Lympho B hoạt hoá nhân lên, biệt hoá thành tương bào tiết kháng thể.', descEn: 'Activated B cells become antibody-secreting plasma cells.' },
  { id: 'antibody', nameVi: 'Kháng thể', nameEn: 'Antibody', ipa: '/ˈæntibɒdi/', color: '#2563eb', stages: [1], descVi: 'Kháng thể gắn đặc hiệu vào kháng nguyên, trung hoà độc tố, đánh dấu mầm bệnh cho thực bào.', descEn: 'Antibodies bind specific antigens.' },
  { id: 't_killer', nameVi: 'Lympho T độc', nameEn: 'Cytotoxic T cells', ipa: '/ˌsaɪtəʊˈtɒksɪk ˈtiː selz/', color: '#16a34a', stages: [2], descVi: 'T độc nhận diện và tiêu diệt tế bào nhiễm virus, tế bào ung thư.', descEn: 'Killer T cells destroy infected cells.' },
  { id: 't_helper', nameVi: 'Lympho T hỗ trợ', nameEn: 'Helper T cells', ipa: '/ˈhelpə ˈtiː selz/', color: '#0f766e', stages: [2], descVi: 'T hỗ trợ điều phối đáp ứng của lympho B và T độc; HIV tấn công tế bào này.', descEn: 'Helper T cells coordinate immune responses.' },
  { id: 'memory_cell', nameVi: 'Tế bào nhớ miễn dịch', nameEn: 'Memory cells', ipa: '/ˈmeməri sel/', color: '#d97706', stages: [2, 3], descVi: 'Tế bào nhớ B, T sống lâu giúp đáp ứng thứ cấp nhanh và mạnh khi gặp lại kháng nguyên.', descEn: 'Memory cells enable fast secondary responses.' },
  { id: 'vaccine', nameVi: 'Vaccine – miễn dịch chủ động', nameEn: 'Vaccine and active immunity', ipa: '/ˈvæksiːn ənd ˈæktɪv ɪˈmjuːnəti/', color: '#22c55e', stages: [3], descVi: 'Kháng nguyên làm yếu, bất hoạt kích thích cơ thể tự tạo kháng thể và tế bào nhớ lâu dài.', descEn: 'Vaccines train long-lasting active immunity.' },
  { id: 'passive', nameVi: 'Miễn dịch bị động', nameEn: 'Passive immunity', ipa: '/ˈpæsɪv ɪˈmjuːnəti/', color: '#f472b6', stages: [3], descVi: 'Nhận kháng thể có sẵn từ mẹ hoặc huyết thanh: tác dụng nhanh, ngắn, không trí nhớ.', descEn: 'Ready-made antibodies act fast but briefly.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="barrier">
          <SkinCut p={[-3.55, 0.95, -0.1]} s={1.05} rot={[0.06, 0.14, 0]} />
          <RodBacterium p={[-4.1, 1.75, 0.35]} s={0.42} L={0.62} rot={[0.2, 0.3, -0.35]} seed={7} /><RodBacterium p={[-2.75, 1.95, 0.3]} s={0.38} L={0.62} rot={[0.2, -0.3, 0.3]} seed={9} />
          <Arrow a={[-3.55, 1.75, 0.6]} b={[-3.55, 1.12, 0.6]} c="#dc2626" r={0.03} />
          <Tag show={stage === 0} p={[-3.55, -1.65, 0.4]} tone="amber">Da, niêm mạc chặn mầm bệnh</Tag>
        </Part>
        <Part id="phagocyte">
          <ImmuneCell kind="macro" p={[-0.65, 0.35, 0]} s={0.95} c="#c9b6dd" nuc="#6d4fa0" seed={3} cup={[1, -0.12, 0.3]} gap={0.85} />
          <RodBacterium p={[0.95, 0.1, 0.45]} s={0.5} L={0.62} rot={[0.2, 0.2, 0.2]} tail={false} seed={5} />
          <ImmuneCell kind="neutro" p={[-1.0, -1.75, 0.2]} s={0.55} c="#d9c4d8" nuc="#7a4f9c" seed={5} />
          <Tag show={stage === 0} p={[-0.4, 2.0, 0]} tone="sky">Đại thực bào vươn chân giả ôm vi khuẩn</Tag>
        </Part>
        <Part id="inflammation">
          <VesselOpen pts={[[1.35, -1.75, 0], [2.5, -1.3, 0.1], [3.6, -0.95, 0.1], [4.9, -0.35, 0]]} r={0.48} n={26} />
          <ImmuneCell kind="neutro" p={[2.75, -1.12, 0.3]} s={0.3} c="#d9c4d8" nuc="#7a4f9c" seed={8} /><ImmuneCell kind="neutro" p={[2.55, -0.3, 0.35]} s={0.32} c="#d9c4d8" nuc="#7a4f9c" seed={11} />
          <Arrow a={[2.72, -0.85, 0.75]} b={[2.6, -0.62, 0.7]} c="#7a4f9c" r={0.02} />
          <ThermometerReal p={[4.15, 1.35, 0.3]} s={1.9} level={0.88} />
          <Tag show={stage === 0} p={[3.3, -2.15, 0]} tone="rose">Viêm: mạch giãn, bạch cầu chui ra; sưng, nóng, đỏ, đau</Tag>
          <Tag show={stage === 0} p={[3.55, 2.5, 0]} tone="rose">Sốt ức chế mầm bệnh</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(1)}>
        <Part id="antigen">
          <RodBacterium p={[-2.95, 0.2, 0]} s={1.12} L={0.8} rot={[0, 0, 0.1]} seed={3} />
          {([[-3.7, 0.72, 0.1], [-3.15, 0.86, 0.15], [-2.45, 0.92, 0.15], [-2.0, 0.66, 0.15], [-3.95, -0.05, 0.3], [-3.4, -0.46, 0.2], [-2.7, -0.4, 0.2], [-2.0, -0.12, 0.25]] as number[][]).map(([x, y, z], i) => <mesh key={i} position={[x, y, z]} castShadow><icosahedronGeometry args={[0.085, 3]} /><meshPhysicalMaterial color="#cf3a33" roughness={0.4} clearcoat={0.5} /></mesh>)}
          <Tag show={stage === 1} p={[-2.75, -1.85, 0]} tone="rose">Đỏ: kháng nguyên trên bề mặt vi khuẩn</Tag>
        </Part>
        <Part id="b_cell">
          <ImmuneCell kind="lympho" p={[0.4, 1.0, 0.1]} s={0.88} c="#b7cbe4" nuc="#6a63b5" rec="bcr" seed={2} />
          <ImmuneCell kind="plasma" p={[1.6, -1.15, 0.1]} s={0.92} c="#c5d3ea" nuc="#7a5bb0" seed={4} gap={1.12} />
          <Arrow a={[-1.35, 0.75, 0.55]} b={[-0.75, 0.9, 0.55]} c="#0284c7" r={0.04} />
          <Arrow a={[0.95, 0.35, 0.65]} b={[1.35, -0.35, 0.65]} c="#0284c7" r={0.04} />
          <Tag show={stage === 1} p={[0.55, 2.5, 0]} tone="sky">Lympho B nhận diện kháng nguyên</Tag>
          <Tag show={stage === 1} p={[1.75, -2.55, 0]} tone="sky">Tương bào: lưới nội chất hạt dày đặc, tiết kháng thể</Tag>
        </Part>
        <Part id="antibody">
          <AntibodyY p={[-3.15, 1.35, 0.2]} s={0.6} rot={[0, 0, 3.1416]} />
          <AntibodyY p={[-4.45, -0.15, 0.35]} s={0.6} rot={[0, 0, -1.5]} />
          <AntibodyY p={[-2.7, -0.9, 0.25]} s={0.6} />
          <AntibodyY p={[3.35, 0.95, 0.6]} s={1.0} />
          <AntibodyY p={[4.0, -0.35, 0.6]} s={0.86} rot={[0, 0, -0.5]} />
          <AntibodyY p={[3.0, -1.55, 0.65]} s={0.8} rot={[0, 0, 0.65]} />
          <Flow path={[[2.5, -0.5, 0.85], [1.5, 0.0, 0.95], [0.1, -0.2, 0.95], [-1.4, 0.1, 0.8]]} n={5} c="#2563eb" r={0.065} speed={0.45} />
          <Tag show={stage === 1} p={[-2.95, -2.45, 0]} tone="sky">Kháng thể gắn khớp kháng nguyên</Tag>
          <Tag show={stage === 1} p={[3.55, 2.45, 0]} tone="sky">Trung hoà · đánh dấu thực bào</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(2)}>
        <Part id="antigen">
          <ImmuneCell kind="infected" p={[-2.95, 0.05, 0]} s={1.08} c="#e3c3b4" nuc="#8a6fb0" rec="mhc" seed={6} gap={1.1} /><EnvelopedVirus p={[-2.35, -0.52, 0.62]} s={0.2} seed={3} /><EnvelopedVirus p={[-3.55, -0.6, 0.55]} s={0.2} seed={5} /><EnvelopedVirus p={[-3.72, 0.35, 0.5]} s={0.18} seed={7} /><EnvelopedVirus p={[-2.45, 0.72, 0.55]} s={0.18} seed={9} />
          <EnvelopedVirus p={[-4.4, 1.7, 0.4]} s={0.52} seed={2} />
          <Tag show={stage === 2} p={[-2.85, -1.95, 0]} tone="rose">Tế bào nhiễm virus trình kháng nguyên</Tag>
        </Part>
        <Part id="t_killer">
          <ImmuneCell p={[-0.1, 0.75, 0.1]} s={0.9} c="#b5d8c4" nuc="#4f7fb0" rec="tcr" seed={3} />
          <Flow path={[[-0.95, 0.55, 0.7], [-1.3, 0.42, 0.75], [-1.75, 0.3, 0.8]]} n={4} c="#16a34a" r={0.07} speed={0.55} />
          <Tag show={stage === 2} p={[0.05, 2.55, 0]} tone="emerald">T độc tiết chất diệt tế bào đích</Tag>
        </Part>
        <Part id="t_helper">
          <ImmuneCell p={[2.6, 1.0, 0.1]} s={0.86} c="#c4d2ec" nuc="#7c62b8" rec="tcr" seed={8} />
          <EnvelopedVirus p={[4.05, 0.25, 0.45]} s={0.45} c="#9fb58f" spike="#d98a2e" seed={4} />
          <Arrow a={[1.5, 0.9, 0.6]} b={[1.05, 0.85, 0.6]} c="#0f766e" r={0.038} />
          <Tag show={stage === 2} p={[2.7, 2.55, 0]} tone="emerald">T hỗ trợ điều phối B và T độc</Tag>
          <Tag show={stage === 2} p={[3.7, -0.85, 0]} tone="rose">HIV tấn công T hỗ trợ</Tag>
        </Part>
        <Part id="memory_cell">
          <ImmuneCell p={[0.95, -1.5, 0.1]} s={0.66} c="#e6d3a6" nuc="#9a6fa8" rec="bcr" seed={5} />
          <ImmuneCell p={[2.6, -1.55, 0.1]} s={0.66} c="#e6d3a6" nuc="#9a6fa8" rec="tcr" seed={7} />
          <Tag show={stage === 2} p={[1.95, -2.75, 0]} tone="amber">Tế bào nhớ sống lâu</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(3)}>
        <Part id="vaccine">
          <Syringe p={[-3.35, 1.2, 0.2]} s={0.92} rot={[0, 0, -0.62]} />
          <MedVial p={[-4.35, -1.1, 0.2]} s={0.95} rot={[0, 0.1, 0]} />
          <group position={[-2.25, -1.15, 0.2]}><RodBacterium s={0.72} L={0.6} rot={[0.1, 0.1, 0.1]} tail={false} seed={4} /></group>
          <Tag show={stage === 3} p={[-2.9, -2.45, 0]} tone="emerald">Vi khuẩn đã làm yếu hoặc bất hoạt</Tag>
          <Tag show={stage === 3} p={[-1.9, 2.55, 0]} tone="emerald">Tiêm vaccine</Tag>
        </Part>
        <Part id="memory_cell">
          <ImmuneCell p={[0.35, 0.9, 0.1]} s={0.9} c="#e6d3a6" nuc="#9a6fa8" rec="bcr" seed={5} />
          <AntibodyY p={[0.05, -0.85, 0.65]} s={0.9} />
          <AntibodyY p={[1.1, -1.05, 0.65]} s={0.8} rot={[0, 0, -0.4]} />
          <Arrow a={[-0.95, -0.55, 0.7]} b={[-0.3, 0.35, 0.7]} c="#d97706" r={0.04} />
          <Tag show={stage === 3} p={[0.5, 2.55, 0]} tone="amber">Tự tạo kháng thể + tế bào nhớ</Tag>
          <Tag show={stage === 3} p={[0.5, -2.5, 0]} tone="amber">Chủ động: bảo vệ lâu dài</Tag>
        </Part>
        <Part id="passive">
          <WombCut p={[3.25, 0.7, 0]} s={0.92}><VertEmbryo p={[0.05, -0.28, 0.1]} s={0.56} kind="human" /></WombCut>
          <AntibodyY p={[2.2, 1.95, 0.5]} s={0.42} c="#db2777" />
          <AntibodyY p={[2.35, 1.2, 0.75]} s={0.38} rot={[0, 0, 0.45]} c="#ec4899" />
          <AntibodyY p={[4.55, 1.75, 0.5]} s={0.42} rot={[0, 0, -0.7]} c="#f472b6" />
          <Flow path={[[2.85, 1.75, 0.6], [2.6, 1.2, 0.75], [2.8, 0.75, 0.75], [3.1, 0.5, 0.7]]} n={3} c="#db2777" r={0.06} speed={0.45} />
          <Tag show={stage === 3} p={[3.3, 2.75, 0]} tone="rose">Kháng thể từ mẹ qua nhau thai sang con</Tag>
          <Tag show={stage === 3} p={[3.15, -2.5, 0]} tone="rose">Bị động (hoặc tiêm huyết thanh): nhanh, ngắn</Tag>
        </Part>
      </Damp>

      <Label id="barrier" p={[-4.4, -0.95, 0.8]} anchor={[-4.0, 0.3, 0.6]} />
      <Label id="phagocyte" p={[-0.4, 2.65, 0]} anchor={[-0.7, 1.3, 0.4]} />
      <Tag show={stage === 0} p={[-1.0, -2.6, 0.4]} tone="slate">Bạch cầu trung tính: nhân chia thuỳ</Tag>
      <Label id="inflammation" p={[4.45, -0.15, 0]} anchor={[3.8, -0.55, 0.6]} onlySelected />
      <Label id="antigen" p={[kf(t, [5.6, -2.75, -2.85, 5.6]), kf(t, [0, 2.15, 2.05, 0]), 0]} anchor={[kf(t, [5.6, -2.75, -2.85, 5.6]), kf(t, [0, 1.15, 1.15, 0]), 0.9]} />
      <Label id="b_cell" p={[0.55, 3.05, 0]} anchor={[0.65, 1.85, 0.7]} onlySelected />
      <Label id="antibody" p={[4.45, 1.75, 0]} anchor={[3.4, 1.7, 0.75]} onlySelected />
      <Label id="t_killer" p={[0.05, 3.05, 0]} anchor={[0.05, 1.8, 0.8]} onlySelected />
      <Label id="t_helper" p={[2.65, 3.05, 0]} anchor={[2.6, 1.9, 0.7]} onlySelected />
      <Label id="memory_cell" p={[kf(t, [5.6, 5.6, 0.15, 0.5]), kf(t, [0, 0, -1.45, 3.05]), 0]} anchor={[kf(t, [5.6, 5.6, 0.65, 0.5]), kf(t, [0, 0, -1.35, 1.8]), 0.8]} onlySelected />
      <Label id="vaccine" p={[-4.75, 1.4, 0]} anchor={[-3.7, 1.2, 0.4]} />
      <Label id="passive" p={[4.45, 0.75, 0]} anchor={[3.9, 1.15, 0.7]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m12_immunity',
  titleVi: 'Miễn dịch ở người và động vật',
  titleEn: 'Immunity in Humans and Animals',
  source: 'SGK Sinh học 11 KNTT – Bài 12',
  parts,
  stages: [
    { titleVi: 'Miễn dịch không đặc hiệu', titleEn: 'Innate immunity', descVi: 'Hàng rào da, niêm mạc, thực bào, viêm và sốt chống mọi mầm bệnh, không trí nhớ.', descEn: 'Barriers, phagocytes, inflammation and fever.' },
    { titleVi: 'Kháng nguyên – kháng thể, lympho B', titleEn: 'Antigen, antibody and B cells', descVi: 'Lympho B thành tương bào tiết kháng thể gắn đặc hiệu vào kháng nguyên.', descEn: 'B cells secrete specific antibodies.' },
    { titleVi: 'Lympho T và tế bào nhớ', titleEn: 'T cells and memory cells', descVi: 'T độc diệt tế bào nhiễm virus, T hỗ trợ điều phối, tế bào nhớ giúp đáp ứng thứ cấp.', descEn: 'Killer and helper T cells plus memory cells.' },
    { titleVi: 'Vaccine và miễn dịch bị động', titleEn: 'Vaccines and passive immunity', descVi: 'Vaccine tạo miễn dịch chủ động lâu dài; kháng thể có sẵn cho miễn dịch bị động ngắn hạn.', descEn: 'Active immunity from vaccines, passive from antibodies.' },
  ],
  Scene,
  camera: [0, 0.35, 10.2],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
};
export default def;
