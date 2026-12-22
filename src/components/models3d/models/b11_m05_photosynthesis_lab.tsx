import React from 'react';
import { ModelDef, Part, Label, Ball, Flow, Tag, Arrow, Damp, Rod, kf } from '../engine';
import { Mol } from './b11_shared';
import { SunGlow, MoonCrater } from '../kits/nature';
import {
  LeafReal, EpidermisPatch, MicroscopeField, SlideGlass, GlassFlask, GlassJar,
  PaperSheet, PigmentBand, GlassBeaker, PotReal, StemReal, LeafStain,
  PondweedShoot, FunnelGlass, GasCollectTube, FlameReal, DarkCover,
} from '../kits/plant';

const parts: ModelDef['parts'] = [
  { id: 'chloroplast_view', nameVi: 'Lục lạp trong tế bào', nameEn: 'Chloroplasts in cells', ipa: '/ˈklɒrəplɑːsts/', color: '#16a34a', stages: [0], descVi: 'Biểu bì lá rong mái chèo dưới kính hiển vi 10×, 40×: lục lạp màu xanh lục, hình bầu dục, chuyển động theo dòng tế bào chất.', descEn: 'Green oval chloroplasts moving with cytoplasmic streaming under the microscope.' },
  { id: 'leaf_sample', nameVi: 'Mẫu biểu bì lá rong', nameEn: 'Leaf epidermis sample', ipa: '/ˌepɪˈdɜːmɪs/', color: '#4ade80', stages: [0], descVi: 'Bóc lớp biểu bì lá rong mái chèo bằng kim mũi mác, đặt lên lam kính, nhỏ nước cất, đậy lamen.', descEn: 'Peel the epidermis, mount in a drop of water and cover with a coverslip.' },
  { id: 'chromatography', nameVi: 'Sắc kí giấy', nameEn: 'Paper chromatography', ipa: '/ˌkrəʊməˈtɒɡrəfi/', color: '#0f766e', stages: [1], descVi: 'Sắc tố tách theo độ phân cực trên giấy cellulose; vệt sắc tố không chạm dung môi, đậy kín bình khoảng 10 phút.', descEn: 'Pigments separate by polarity on cellulose paper in a sealed jar.' },
  { id: 'pigment_extract', nameVi: 'Dịch chiết sắc tố (acetone)', nameEn: 'Pigment extract in acetone', ipa: '/ˈpɪɡmənt ˈekstrækt/', color: '#15803d', stages: [1], descVi: 'Lá cắt nhỏ ngâm acetone 80% khoảng 1 giờ: dung môi phá vỡ liên kết sắc tố với lipid, protein, hoà tan sắc tố.', descEn: 'Chopped leaves soaked in 80% acetone release their pigments.' },
  { id: 'pigment_bands', nameVi: 'Vệt sắc tố tách riêng', nameEn: 'Separated pigment bands', ipa: '/ˈpɪɡmənt bændz/', color: '#db2777', stages: [1], descVi: 'Từ dưới lên: diệp lục b (xanh vàng), diệp lục a (xanh lá), xanthophyll (vàng), carotene (vàng cam).', descEn: 'From bottom: chlorophyll b, chlorophyll a, xanthophyll, carotene.' },
  { id: 'covered_leaf', nameVi: 'Phần lá bịt giấy đen', nameEn: 'Leaf part covered with black paper', ipa: '/blæk ˈpeɪpə/', color: '#334155', stages: [2], descVi: 'Cây để tối khoảng 2 ngày cho hết tinh bột cũ, bịt một phần lá hai mặt bằng giấy đen, phơi nắng 4–6 giờ.', descEn: 'After 2 days in darkness, part of the leaf is covered and the plant is put in sunlight.' },
  { id: 'starch_test', nameVi: 'Thử tinh bột bằng iodine', nameEn: 'Iodine starch test', ipa: '/ˈaɪədiːn test/', color: '#7c3aed', stages: [2], descVi: 'Đun cách thuỷ lá trong cồn tẩy diệp lục, rửa nước ấm, nhúng iodine: phần được sáng xanh tím (có tinh bột), phần bị che không đổi màu.', descEn: 'The lit part turns blue-black with iodine; the covered part does not.' },
  { id: 'oxygen_bubbles', nameVi: 'Bọt khí oxygen', nameEn: 'Oxygen bubbles', ipa: '/ˈɒksɪdʒən ˈbʌblz/', color: '#0284c7', stages: [3], descVi: 'Rong ngoài sáng quang hợp thải O₂ tạo bọt khí dồn vào ống nghiệm úp ngược, mực nước trong ống hạ xuống.', descEn: 'Pondweed in light releases oxygen bubbles collecting in the inverted tube.' },
  { id: 'pondweed', nameVi: 'Cành rong đuôi chó', nameEn: 'Pondweed shoot', ipa: '/ˈpɒndwiːd/', color: '#16a34a', stages: [3], descVi: 'Cành rong trong cốc nước, úp phễu và ống nghiệm đầy nước lên trên, đặt ngoài sáng khoảng 30 phút.', descEn: 'Pondweed under a funnel and water-filled tube, placed in light for about 30 minutes.' },
  { id: 'dark_control', nameVi: 'Đối chứng trong tối', nameEn: 'Dark control', ipa: '/dɑːk kənˈtrəʊl/', color: '#475569', stages: [3], descVi: 'Bộ thí nghiệm để trong tối hầu như không có bọt khí vì rong không quang hợp.', descEn: 'The dark setup shows almost no bubbles because there is no photosynthesis.' },
  { id: 'glowing_splint', nameVi: 'Que đóm tàn đỏ bùng cháy', nameEn: 'Glowing splint relights', ipa: '/ˈɡləʊɪŋ splɪnt/', color: '#f59e0b', stages: [3], descVi: 'Đưa que đóm còn tàn đỏ vào miệng ống nghiệm, que bùng cháy chứng tỏ khí thu được là oxygen.', descEn: 'A glowing splint relights in the collected gas, proving it is oxygen.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* Cảnh 0: lục lạp dưới kính hiển vi */}
      <Damp exact s={w(0)}>
        <Part id="leaf_sample">
          <SlideGlass p={[-2.65, -0.55, 0.1]} rot={[0, 0, -0.18]} />
          <LeafReal p={[-3.55, -0.15, 0.3]} rot={[-0.4, 0.1, 0.35]} s={0.95} len={1.9} wid={0.8} variant={1} droop={0.2} />
          <Rod a={[-1.15, 1.15, 0.45]} b={[-1.85, 0.35, 0.45]} r={0.035} c="#94a3b8" />
          <Tag show={stage === 0} p={[-2.7, -1.85, 0]} tone="emerald">Bóc biểu bì lá rong · lam kính + nước cất</Tag>
          <Arrow a={[-1.15, -0.15, 0.4]} b={[-0.35, -0.05, 0.4]} c="#0f766e" r={0.045} />
        </Part>
        <Part id="chloroplast_view">
          <MicroscopeField p={[1.75, 0.25, 0.05]} r={1.55} c="#ecfdf5" />
          <EpidermisPatch p={[1.75, 0.25, 0.24]} w={3.0} h={3.0} seed={57} roundR={1.55}
            chloroplasts tintA="#cdeec9" tintB="#b7e3b0" />
          <Tag show={stage === 0} p={[1.75, -2.05, 0]} tone="emerald">Trường kính hiển vi · vật kính 40×</Tag>
        </Part>
      </Damp>

      {/* Cảnh 1: sắc kí giấy */}
      <Damp exact s={w(1)}>
        <Part id="pigment_extract">
          <GlassFlask p={[-2.85, -0.75, 0]} liquidC="#15803d" />
          <LeafReal p={[-3.25, -0.55, 0.5]} rot={[-0.3, 0.2, 0.9]} s={0.42} len={1.5} wid={0.7} variant={0} droop={0.3} petiole={0.15} />
          <LeafReal p={[-2.55, -0.95, 0.55]} rot={[0.2, -0.3, 2.4]} s={0.38} len={1.5} wid={0.7} variant={2} droop={0.3} petiole={0.15} />
          <Tag show={stage === 1} p={[-2.85, -2.15, 0]} tone="emerald">Lá + acetone 80% · khoảng 1 giờ</Tag>
          <Arrow a={[-1.95, 0.15, 0.4]} b={[-1.15, 0.35, 0.4]} c="#15803d" r={0.045} />
        </Part>
        <Part id="chromatography">
          <GlassJar p={[0.75, -0.15, 0]} />
          <PaperSheet p={[0.75, 0.12, 0.35]} w={0.92} h={2.75} c="#ffffff" curve={0.05} seed={93} />
          <Tag show={stage === 1} p={[0.75, -2.45, 0]} tone="amber">Dung môi · vệt sắc tố không chạm dung dịch</Tag>
        </Part>
        <Part id="pigment_bands">
          {([[-0.95, '#84cc16', 'Diệp lục b'], [-0.25, '#16a34a', 'Diệp lục a'], [0.5, '#eab308', 'Xanthophyll'], [1.2, '#f97316', 'Carotene']] as [number, string, string][]).map(([y, c, tx], i) => (
            <React.Fragment key={i}>
              <PigmentBand p={[0.75, y, 0.52]} w={0.82} c={c} />
              <Tag show={stage === 1} p={[2.75, y, 0.5]} tone="slate">{tx}</Tag>
              <Rod a={[1.25, y, 0.5]} b={[1.95, y, 0.5]} r={0.02} c={c} />
            </React.Fragment>
          ))}
          <Arrow a={[3.65, -1.15, 0.4]} b={[3.65, 1.45, 0.4]} c="#db2777" r={0.04} />
          <Tag show={stage === 1} p={[3.35, 1.95, 0]} tone="rose">Độ phân cực giảm dần ↑</Tag>
        </Part>
      </Damp>

      {/* Cảnh 2: tinh bột trong quang hợp */}
      <Damp exact s={w(2)}>
        <SunGlow p={[-3.6, 2.35, 0]} scale={1} />
        <Flow path={[[-3.25, 2.15, 0.3], [-2.75, 1.75, 0.35], [-2.35, 1.4, 0.35]]} n={3} c="#fbbf24" r={0.05} speed={0.5} />
        <Part id="covered_leaf">
          <PotReal p={[-2.15, -1.75, -0.1]} s={1.15} />
          <StemReal p={[-2.15, -1.25, 0]} h={1.5} r={0.07} nodes={2} />
          <LeafReal p={[-2.85, 0.55, 0.25]} rot={[-0.45, 0.1, 0.32]} s={1.25} len={2.0} wid={1.25} variant={0} droop={0.24} />
          <PaperSheet p={[-2.62, 0.95, 0.62]} rot={[-0.2, 0.05, 0.3]} w={0.95} h={1.05} c="#1e293b" curve={0.1} seed={95} />
          <LeafReal p={[-2.05, 0.15, 0.1]} rot={[0.1, 2.8, 0.7]} s={0.8} len={1.8} wid={1.0} variant={2} droop={0.3} />
          <Tag show={stage === 2} p={[-2.35, -2.85, 0]} tone="slate">Để tối 2 ngày · bịt giấy đen · nắng 4–6 giờ</Tag>
        </Part>
        <Arrow a={[-0.45, 0.75, 0.4]} b={[0.35, 0.75, 0.4]} c="#7c3aed" r={0.05} />
        <Tag show={stage === 2} p={[-0.05, 1.35, 0]} tone="slate">Đun cồn cách thuỷ · rửa nước ấm</Tag>
        <Part id="starch_test">
          <GlassBeaker p={[1.95, -1.35, 0]} liquidC="#7c3aed" s={1.35} />
          <LeafReal p={[1.05, 0.75, 0.35]} rot={[-0.45, 0.05, 0.28]} s={1.25} len={2.0} wid={1.25} variant={3} droop={0.22} />
          <LeafStain p={[1.85, 1.02, 0.62]} rot={[-0.25, 0, 0.25]} s={1.05} c="#3730a3" />
          <Flow path={[[3.35, 2.15, 0.55], [3.05, 1.65, 0.6], [2.8, 1.25, 0.6]]} n={3} c="#7c3aed" r={0.06} speed={0.5} />
          <Ball p={[3.5, 2.35, 0.5]} r={0.16} c="#7c3aed" />
          <Tag show={stage === 2} p={[3.35, 2.8, 0]} tone="slate">Iodine</Tag>
          <Tag show={stage === 2} p={[1.35, -0.15, 0]} tone="slate">Phần bị che: không đổi màu</Tag>
          <Tag show={stage === 2} p={[2.75, -2.75, 0]} tone="slate">Phần được sáng: xanh tím = có tinh bột</Tag>
        </Part>
      </Damp>

      {/* Cảnh 3: thải oxygen */}
      <Damp exact s={w(3)}>
        <SunGlow p={[-3.65, 2.4, 0]} scale={1} />
        <Flow path={[[-3.3, 2.2, 0.3], [-2.85, 1.7, 0.35], [-2.5, 1.25, 0.35]]} n={3} c="#fbbf24" r={0.05} speed={0.5} />
        <Part id="pondweed">
          <GlassBeaker p={[-2.15, -1.05, 0]} s={1.55} liquidFrac={0.78} />
          <PondweedShoot p={[-2.15, -1.15, 0.35]} />
          <FunnelGlass p={[-2.15, -0.35, 0.45]} />
          <GasCollectTube p={[-2.15, 0.95, 0.45]} gasFrac={0.42} />
          <Tag show={stage === 3} p={[-2.15, -2.75, 0]} tone="sky">Ngoài sáng · khoảng 30 phút</Tag>
        </Part>
        <Part id="oxygen_bubbles">
          {[-0.22, 0.02, 0.24].map((dx, i) => (
            <Flow key={i} path={[[-2.15 + dx, -1.35, 0.75], [-2.1 + dx * 0.6, -0.45, 0.8], [-2.15 + dx * 0.4, 0.75, 0.75]]} n={4} c="#e0f2fe" r={0.065} speed={0.55} offset={i * 0.3} />
          ))}
          <Mol kind="o2" p={[-0.85, 1.65, 0.6]} s={1.5} />
          <Tag show={stage === 3} p={[-0.8, 2.3, 0]} tone="sky">Khí O₂ dồn vào ống</Tag>
        </Part>
        <Part id="glowing_splint">
          <Rod a={[-0.15, 0.55, 0.6]} b={[-1.55, 1.35, 0.6]} r={0.035} c="#a16207" />
          <Ball p={[-1.62, 1.4, 0.6]} r={0.11} c="#f97316" />
          <FlameReal p={[-1.68, 1.42, 0.6]} rot={[0, 0, 0.55]} s={0.85} />
          <Tag show={stage === 3} p={[0.15, 0.05, 0]} tone="amber">Que đóm tàn đỏ bùng cháy</Tag>
        </Part>
        <Part id="dark_control">
          <GlassBeaker p={[2.55, -1.05, 0]} liquidC="#64748b" s={1.55} liquidFrac={0.78} />
          <PondweedShoot p={[2.55, -1.15, 0.35]} />
          <FunnelGlass p={[2.55, -0.35, 0.45]} />
          <GasCollectTube p={[2.55, 0.95, 0.45]} gasFrac={0.04} />
          <DarkCover p={[2.55, -0.15, -0.1]} s={1.05} />
          <MoonCrater p={[3.75, 2.35, 0]} scale={0.8} />
          <Tag show={stage === 3} p={[2.55, -2.75, 0]} tone="slate">Trong tối: không bọt khí</Tag>
        </Part>
      </Damp>

      <Label id="leaf_sample" p={[-2.85, 1.65, 0]} anchor={[-2.9, 0.15, 0.4]} />
      <Label id="chloroplast_view" p={[1.75, 2.35, 0]} anchor={[1.75, 1.75, 0.5]} />
      <Label id="pigment_extract" p={[-2.85, 1.55, 0]} anchor={[-2.85, 0.45, 0.5]} />
      <Label id="chromatography" p={[0.75, 2.65, 0]} anchor={[0.75, 1.85, 0.4]} />
      <Label id="pigment_bands" p={[2.8, -1.95, 0]} anchor={[1.15, -0.6, 0.55]} onlySelected />
      <Label id="covered_leaf" p={[-2.15, 2.55, 0]} anchor={[-2.55, 1.35, 0.5]} />
      <Label id="starch_test" p={[1.95, 2.65, 0]} anchor={[2.5, 1.35, 0.6]} />
      <Label id="pondweed" p={[-3.35, -0.55, 0]} anchor={[-2.45, -1.15, 0.6]} onlySelected />
      <Label id="oxygen_bubbles" p={[-2.15, 2.55, 0]} anchor={[-2.15, 1.65, 0.6]} />
      <Label id="glowing_splint" p={[0.35, 1.55, 0]} anchor={[-1.55, 1.45, 0.6]} onlySelected />
      <Label id="dark_control" p={[2.55, 2.55, 0]} anchor={[2.55, 1.65, 0.6]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m05_photosynthesis_lab',
  titleVi: 'Thực hành: Quang hợp ở thực vật',
  titleEn: 'Practical: Photosynthesis in Plants',
  source: 'SGK Sinh học 11 KNTT – Bài 5',
  parts,
  stages: [
    { titleVi: 'Quan sát lục lạp', titleEn: 'Observing chloroplasts', descVi: 'Bóc biểu bì lá rong mái chèo, soi kính hiển vi 10× và 40×: lục lạp xanh lục chuyển động trong tế bào.', descEn: 'Peel pondweed leaf epidermis and observe green chloroplasts under the microscope.' },
    { titleVi: 'Tách chiết sắc tố', titleEn: 'Separating pigments', descVi: 'Chiết sắc tố bằng acetone, chạy sắc kí giấy: diệp lục b, diệp lục a, xanthophyll, carotene tách thành vệt riêng.', descEn: 'Extract pigments with acetone and separate them by paper chromatography.' },
    { titleVi: 'Quang hợp tạo tinh bột', titleEn: 'Photosynthesis makes starch', descVi: 'Phần lá được sáng thử iodine xanh tím, phần bịt giấy đen không đổi màu: có ánh sáng mới tạo tinh bột.', descEn: 'The lit leaf part turns blue-black with iodine; the covered part does not.' },
    { titleVi: 'Quang hợp thải oxygen', titleEn: 'Photosynthesis releases oxygen', descVi: 'Rong ngoài sáng thải bọt khí O₂ vào ống nghiệm, que đóm tàn đỏ bùng cháy; đối chứng trong tối không bọt khí.', descEn: 'Pondweed in light releases oxygen bubbles that relight a glowing splint; dark control shows none.' },
  ],
  Scene,
  camera: [0, 0.35, 9.8],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
};
export default def;
