import React from 'react';
import { ModelDef, Part, Label, Flow, Tag, Arrow, Damp, kf } from '../engine';
import { Mol } from './b11_shared';
import { Loft, TissueBlob } from '../kits/organ';
import { ProteinBlob } from '../kits/micro';
import {
  DigestiveGLB, DigestiveBody, AmoebaReal, HydraReal, HeadSagittalReal, SkullReal, EsophagusReal,
  StomachReal, VillusCluster, GutCoil, RuminantStomach, CaecumGut,
} from '../kits/c1a';

const parts: ModelDef['parts'] = [
  { id: 'intracellular', nameVi: 'Tiêu hoá nội bào (đơn bào)', nameEn: 'Intracellular digestion', ipa: '/ˌɪntrəˈseljələ/', color: '#22c55e', stages: [0], descVi: 'Động vật đơn bào thực bào thức ăn vào không bào tiêu hoá, lysosome tiết enzyme phân giải trong tế bào.', descEn: 'Unicellular animals digest food inside food vacuoles.' },
  { id: 'digestive_sac', nameVi: 'Túi tiêu hoá (ruột khoang)', nameEn: 'Digestive sac', ipa: '/daɪˈdʒestɪv sæk/', color: '#f472b6', stages: [0], descVi: 'Ruột khoang, giun dẹp có túi tiêu hoá một lỗ: thức ăn vào, chất thải ra cùng lỗ miệng.', descEn: 'Cnidarians have a one-opening digestive sac.' },
  { id: 'digestive_tract', nameVi: 'Ống tiêu hoá một chiều', nameEn: 'One-way digestive tract', ipa: '/daɪˈdʒestɪv trækt/', color: '#f59e0b', stages: [0], descVi: 'Miệng và hậu môn riêng, thức ăn đi một chiều qua các bộ phận chuyên hoá nên tiêu hoá hiệu quả.', descEn: 'Food moves one way through specialised regions.' },
  { id: 'esophagus', nameVi: 'Thực quản', nameEn: 'Oesophagus', ipa: '/iːˈsɒfəɡəs/', color: '#e56b7f', stages: [1], descVi: 'Thực quản nhu động đẩy viên thức ăn từ hầu xuống dạ dày.', descEn: 'Peristalsis pushes the bolus to the stomach.' },
  { id: 'mouth_saliva', nameVi: 'Miệng và tuyến nước bọt', nameEn: 'Mouth and salivary glands', ipa: '/səˈlaɪvə/', color: '#38bdf8', stages: [1], descVi: 'Răng nghiền thức ăn, amylase nước bọt phân giải tinh bột chín thành maltose.', descEn: 'Teeth chew food; salivary amylase digests starch.' },
  { id: 'stomach', nameVi: 'Dạ dày (HCl + pepsin)', nameEn: 'Stomach', ipa: '/ˈstʌmək/', color: '#f43f5e', stages: [1], descVi: 'Dạ dày nhào trộn thức ăn với HCl và pepsin phân giải protein thành peptide ngắn.', descEn: 'HCl and pepsin begin protein digestion.' },
  { id: 'small_intestine', nameVi: 'Ruột non', nameEn: 'Small intestine', ipa: '/smɔːl ɪnˈtestɪn/', color: '#fb923c', stages: [2], descVi: 'Ruột non tiêu hoá triệt để nhờ dịch tuỵ, dịch mật, dịch ruột và hấp thụ chất dinh dưỡng.', descEn: 'Digestion is completed and nutrients absorbed here.' },
  { id: 'enzymes_bile', nameVi: 'Enzyme tuỵ, ruột và dịch mật', nameEn: 'Pancreatic enzymes and bile', ipa: '/baɪl/', color: '#a78bfa', stages: [2], descVi: 'Trypsin, lipase, amylase phân giải protein, lipid, tinh bột; mật nhũ tương hoá lipid.', descEn: 'Enzymes digest food; bile emulsifies fat.' },
  { id: 'villus', nameVi: 'Lông nhung và vi nhung mao', nameEn: 'Villi and microvilli', ipa: '/ˈvɪləs/', color: '#16a34a', stages: [2], descVi: 'Lông nhung, vi nhung mao tăng diện tích hấp thụ; chất dinh dưỡng vào mao mạch máu và mạch bạch huyết.', descEn: 'Villi greatly increase absorption area.' },
  { id: 'four_chamber', nameVi: 'Dạ dày bốn ngăn (trâu, bò)', nameEn: 'Four-chambered stomach', ipa: '/ˈtʃeɪmbəd/', color: '#84cc16', stages: [3], descVi: 'Vi sinh vật trong dạ cỏ phân giải cellulose; thức ăn qua dạ tổ ong, dạ lá sách, dạ múi khế.', descEn: 'Rumen microbes digest cellulose in cattle.' },
  { id: 'caecum', nameVi: 'Manh tràng lớn (thỏ, ngựa)', nameEn: 'Large caecum', ipa: '/ˈsiːkəm/', color: '#d97706', stages: [3], descVi: 'Thỏ, ngựa có manh tràng lớn chứa vi sinh vật tiêu hoá cellulose.', descEn: 'Rabbits and horses ferment cellulose in a large caecum.' },
  { id: 'carnivore_gut', nameVi: 'Ruột ngắn động vật ăn thịt', nameEn: 'Short carnivore gut', ipa: '/ˈkɑːnɪvɔː/', color: '#dc2626', stages: [3], descVi: 'Động vật ăn thịt răng sắc, dạ dày đơn, ruột ngắn vì thịt giàu dinh dưỡng, dễ tiêu.', descEn: 'Carnivores have sharp teeth and a short gut.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* Cảnh 0: nội bào (amip) – túi tiêu hoá (thuỷ tức) – ống một chiều (GLB HRA) */}
      <Damp exact s={w(0)}>
        <Part id="intracellular">
          <AmoebaReal p={[-2.8, 0.02, 0]} s={1.0} />
          <Tag show={stage === 0} p={[-2.85, -1.95, 0]} tone="emerald">Không bào tiêu hoá + lysosome</Tag>
        </Part>
        <Part id="digestive_sac">
          <HydraReal p={[0.12, -0.18, 0]} s={0.96} />
          <Arrow a={[0.78, 2.05, 0.55]} b={[0.24, 1.45, 0.55]} c="#16a34a" r={0.04} />
          <Arrow a={[-0.02, 1.45, 0.55]} b={[-0.62, 2.08, 0.55]} c="#dc2626" r={0.04} />
          <Tag show={stage === 0} p={[0.12, -2.2, 0]} tone="rose">Một lỗ: vào và ra cùng miệng</Tag>
        </Part>
        <Part id="digestive_tract">
          <DigestiveBody scale={2.15} offset={[2.85, -1.55, -0.72]} />
          <DigestiveGLB variant="tract" scale={7.6} offset={[2.85, -0.12, 0]} rotation={[0, -0.12, 0]} />
          <Flow path={[[2.25, 1.5, 1.0], [3.5, 1.15, 1.0], [3.62, 0.25, 1.0], [2.95, -0.45, 1.0], [2.2, -0.95, 1.0], [2.85, -1.7, 1.0]]}
            n={6} c="#16a34a" r={0.07} speed={0.38} />
          <Tag show={stage === 0} p={[2.85, -2.35, 0]} tone="amber">Miệng → ruột → hậu môn</Tag>
        </Part>
      </Damp>

      {/* Cảnh 1: miệng + tuyến nước bọt – thực quản – dạ dày – xuống ruột non */}
      <Damp exact s={w(1)}>
        <Part id="mouth_saliva">
          {/* mặt cắt dọc giữa đầu: nửa sọ + hàm + răng thật, 3 tuyến nước bọt */}
          <HeadSagittalReal p={[-2.78, 0.82, 0]} s={1.22} />
          <Mol kind="glucose" p={[-1.55, 2.0, 0.6]} s={0.95} />
          <Flow path={[[-2.0, 1.15, 0.6], [-1.78, 1.55, 0.6], [-1.62, 1.85, 0.6]]} n={3} c="#f59e0b" r={0.055} speed={0.45} />
          <Tag show={stage === 1} p={[-2.9, -1.72, 0]} tone="sky">Amylase: tinh bột → maltose</Tag>
          <Tag show={stage === 1} p={[-2.35, -2.2, 0]} tone="amber">3 tuyến nước bọt: mang tai · dưới hàm · dưới lưỡi</Tag>
        </Part>
        <Part id="esophagus">
          <EsophagusReal p={[-0.95, -0.35, 0]} s={1.05} />
          <Flow path={[[-2.05, 0.0, 0.55], [-1.45, 0.5, 0.55], [-0.97, 0.72, 0.55], [-0.94, 0.0, 0.55], [-0.92, -0.85, 0.55], [-0.4, -1.1, 0.55], [0.7, -0.55, 0.55], [1.72, 0.12, 0.55]]}
            n={6} c="#f59e0b" r={0.06} speed={0.4} />
          <Tag show={stage === 1} p={[-0.95, 1.28, 0]} tone="rose">Thực quản nhu động</Tag>
        </Part>
        <Part id="stomach">
          <StomachReal p={[1.45, -0.3, 0]} s={1.42} />
          {/* đoạn đầu ruột non nhận dưỡng trấp (part small_intestine chỉ ở GĐ3) */}
          <GutCoil p={[3.35, -1.28, -0.18]} s={0.5} c="#fdba74" long={false} />
          <Arrow a={[2.55, -1.0, 0.55]} b={[3.05, -1.12, 0.55]} c="#ea580c" r={0.045} />
          <Tag show={stage === 1} p={[1.45, -2.42, 0]} tone="rose">HCl · pepsin cắt protein</Tag>
          <Tag show={stage === 1} p={[3.35, -2.42, 0]} tone="amber">Xuống ruột non</Tag>
        </Part>
      </Damp>

      {/* Cảnh 2: gan–mật–tuỵ + ruột non GLB thật, lông nhung phóng to */}
      <Damp exact s={w(2)}>
        <Part id="enzymes_bile">
          {/* DigestiveGLB tự bọc part theo tên nút: gan/mật/tuỵ = enzymes_bile,
              ruột non = small_intestine, đại tràng mờ nền không bấm */}
          <DigestiveBody scale={2.3} offset={[-2.15, -1.75, -0.78]} />
          <DigestiveGLB variant="absorb" scale={8.4} offset={[-2.15, -0.18, 0]} rotation={[0, -0.1, 0]} />
          <Flow path={[[-1.55, 0.72, 1.05], [-0.95, 0.45, 1.05], [-0.35, 0.15, 1.0]]} n={3} c="#65a30d" r={0.06} speed={0.45} />
          <Flow path={[[-1.75, 0.25, 1.05], [-1.05, -0.05, 1.05], [-0.35, -0.3, 1.0]]} n={3} c="#a855f7" r={0.06} speed={0.45} offset={0.3} />
          <Tag show={stage === 2} p={[-2.15, -2.55, 0]} tone="emerald">Gan → mật · tuỵ → enzyme vào tá tràng</Tag>
        </Part>
        <Part id="villus">
          {/* lông nhung nhẵn phủ lớp tế bào trụ; vi nhung mao chỉ trong ô phóng to */}
          <VillusCluster p={[1.3, -0.32, 0]} s={1.02} tagShow={stage === 2} />
          <Mol kind="glucose" p={[1.3, 1.72, 0.6]} s={0.9} />
          <Flow path={[[0.95, 1.15, 0.65], [1.18, 0.55, 0.7], [1.28, -0.25, 0.68], [1.32, -1.15, 0.62]]}
            n={4} c="#f59e0b" r={0.06} speed={0.45} />
          <Flow path={[[1.85, 0.95, 0.65], [2.0, 0.3, 0.68], [2.05, -0.55, 0.62]]}
            n={3} c="#facc15" r={0.055} speed={0.45} offset={0.35} />
          <Tag show={stage === 2} p={[1.3, 2.32, 0]} tone="emerald">Glucose, amino acid → máu</Tag>
          <Tag show={stage === 2} p={[1.3, -2.55, 0]} tone="amber">Lipid → mạch bạch huyết</Tag>
        </Part>
        {/* enzyme tuỵ/ruột + giọt mật đang nhũ tương hoá lipid trước lông nhung */}
        <Part id="enzymes_bile">
          {[[0.05, 0.85], [0.45, 0.35], [0.1, -0.25], [0.55, -0.75]].map(([x, y], i) => (
            <ProteinBlob key={i} p={[x, y, 0.72]} r={0.14}
              c={['#a855f7', '#38bdf8', '#db2777', '#65a30d'][i]}
              c2={['#e9d5ff', '#e0f2fe', '#fbcfe8', '#d9f99d'][i]}
              seed={970 + i * 3} amp={0.17} cleft={0.24} />
          ))}
          <TissueBlob p={[0.32, 1.35, 0.62]} r={0.2} c="#facc15" s={[1.2, 0.85, 0.8]} seed={982} rough={0.42} />
          <TissueBlob p={[0.68, 1.18, 0.66]} r={0.12} c="#fde047" seed={983} rough={0.42} />
          <TissueBlob p={[0.02, 1.12, 0.66]} r={0.1} c="#fef08a" seed={984} rough={0.42} />
        </Part>
      </Damp>

      {/* Cảnh 3: thích nghi ăn thực vật – ăn thịt */}
      <Damp exact s={w(3)}>
        <Part id="four_chamber">
          <RuminantStomach p={[-2.82, -0.02, 0]} s={0.86} />
          <Tag show={stage === 3} p={[-3.5, 1.42, 0]} tone="emerald">1 Dạ cỏ: vi sinh vật</Tag>
          <Tag show={stage === 3} p={[-2.35, -2.3, 0]} tone="emerald">2 Tổ ong → 3 Lá sách → 4 Múi khế</Tag>
        </Part>
        <Part id="caecum">
          {/* sọ hươu thật: răng hàm phẳng, khoảng trống không răng nanh */}
          <SkullReal p={[0.62, 1.34, 0]} s={0.95} kind="herbivore" />
          <CaecumGut p={[0.62, -0.82, 0]} s={0.8} />
          <Tag show={stage === 3} p={[0.62, 0.42, 0]} tone="amber">Hàm dưới hươu: răng hàm phẳng · khoảng trống</Tag>
          <Tag show={stage === 3} p={[0.55, -2.3, 0]} tone="amber">Manh tràng lên men</Tag>
        </Part>
        <Part id="carnivore_gut">
          {/* sọ Canis dirus thật: nanh dài + răng thịt sắc */}
          <SkullReal p={[3.02, 1.22, 0]} s={0.9} kind="carnivore" />
          <Loft pts={[[2.62, -0.05, -0.05], [2.85, -0.42, -0.08], [3.05, -0.72, -0.1]]}
            radii={[[0.17, 0.17], [0.19, 0.19], [0.21, 0.21]]} c="#e56b7f" rough={0.48}
            seg={32} radial={14} noise={0.03} seed={990} capStart={false} capEnd={false} />
          <GutCoil p={[3.05, -1.08, -0.18]} s={0.52} c="#fb7185" long={false} />
          <Tag show={stage === 3} p={[3.05, -2.3, 0]} tone="rose">Nanh + răng thịt · ruột ngắn</Tag>
        </Part>
      </Damp>

      <Label id="intracellular" p={[-2.85, 2.3, 0]} anchor={[-3.1, 0.85, 0.5]} />
      <Label id="digestive_sac" p={[0.12, 2.85, 0]} anchor={[0.12, 1.35, 0.5]} />
      <Label id="digestive_tract" p={[2.85, 2.55, 0]} anchor={[2.6, 1.55, 0.85]} />
      <Label id="esophagus" p={[-0.95, 1.95, 0]} anchor={[-0.95, 0.72, 0.4]} />
      <Label id="mouth_saliva" p={[-3.05, 2.55, 0]} anchor={[-3.0, 1.95, 0.3]} />
      <Label id="stomach" p={[1.45, 1.72, 0]} anchor={[1.2, 0.42, 0.7]} />
      <Label id="small_intestine" p={[kf(t, [5.5, 3.35, -2.15, 5.5]), kf(t, [0, 0.4, 2.62, 0]), 0]} anchor={[kf(t, [5.5, 3.35, -2.35, 5.5]), kf(t, [0, -0.85, -0.1, 0]), 0.9]} />
      <Label id="enzymes_bile" p={[-0.5, 2.62, 0]} anchor={[-2.0, 0.95, 0.95]} onlySelected />
      <Label id="villus" p={[1.3, 2.78, 0]} anchor={[1.55, 0.72, 0.5]} />
      <Label id="four_chamber" p={[-2.5, 2.62, 0]} anchor={[-3.35, 0.75, 0.5]} />
      <Label id="caecum" p={[0.55, 2.55, 0]} anchor={[0.55, 1.45, 0.4]} />
      <Label id="carnivore_gut" p={[3.0, 2.25, 0]} anchor={[3.15, 1.35, 0.4]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m08_animal_digestion',
  titleVi: 'Dinh dưỡng và tiêu hoá ở động vật',
  titleEn: 'Nutrition and Digestion in Animals',
  source: 'SGK Sinh học 11 KNTT – Bài 8 · BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International · Smithsonian Open Access CC0 (sọ Canis dirus, hàm dưới hươu đuôi trắng)',
  parts,
  stages: [
    { titleVi: 'Ba hình thức tiêu hoá', titleEn: 'Three forms of digestion', descVi: 'Nội bào ở đơn bào, túi tiêu hoá một lỗ ở ruột khoang, ống tiêu hoá một chiều ở động vật bậc cao.', descEn: 'Intracellular, sac and one-way tract digestion.' },
    { titleVi: 'Miệng và dạ dày', titleEn: 'Mouth and stomach', descVi: 'Răng nghiền, amylase phân giải tinh bột; dạ dày nhào trộn, HCl và pepsin phân giải protein.', descEn: 'Chewing and amylase, then HCl and pepsin in the stomach.' },
    { titleVi: 'Ruột non: enzyme và hấp thụ', titleEn: 'Small intestine and absorption', descVi: 'Dịch tuỵ, mật, dịch ruột tiêu hoá triệt để; lông nhung, vi nhung mao hấp thụ vào máu và bạch huyết.', descEn: 'Enzymes complete digestion; villi absorb nutrients.' },
    { titleVi: 'Thích nghi ăn thực vật – ăn thịt', titleEn: 'Herbivore and carnivore adaptations', descVi: 'Dạ dày bốn ngăn, manh tràng lớn nhờ vi sinh vật phân giải cellulose; ăn thịt răng sắc, ruột ngắn.', descEn: 'Microbes digest cellulose; carnivores have a short gut.' },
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
