import React from 'react';
import { ModelDef, Part, Label, Flow, Tag, Arrow, Damp, kf } from '../engine';
import { AirwayGLB, Loft, VesselLoft, V3 } from '../kits/organ';
import {
  SoilBed, WaterTank, WetLeafPad, EarthwormReal, GrasshopperTrachea,
  ExchangeMembraneReal, FishGillReal, CountercurrentInset, AlveoliReal,
  DiaphragmReal, BirdAirSacReal, BrainStemReal,
} from '../kits/c1b';
import { Mol, Dots } from './b11_shared';
import { RealAnimal } from '../kits/animals-real';

const parts: ModelDef['parts'] = [
  { id: 'exchange_surface', nameVi: 'Bề mặt trao đổi khí', nameEn: 'Gas exchange surface', ipa: '/ɡæs ɪksˈtʃeɪndʒ/', color: '#38bdf8', stages: [0], descVi: 'Mỏng, ẩm, diện tích lớn, giàu mao mạch, chênh lệch nồng độ khí giúp khuếch tán nhanh.', descEn: 'Thin, moist, large and rich in capillaries.' },
  { id: 'skin_breathing', nameVi: 'Hô hấp qua da (giun đất)', nameEn: 'Skin breathing', ipa: '/skɪn ˈbriːðɪŋ/', color: '#f59e0b', stages: [0], descVi: 'Da giun đất mỏng, ẩm, giàu mao mạch trao đổi khí trực tiếp với môi trường.', descEn: 'Earthworm skin exchanges gases directly.' },
  { id: 'tracheal_system', nameVi: 'Hệ thống ống khí (côn trùng)', nameEn: 'Tracheal system', ipa: '/trəˈkiːəl ˈsɪstəm/', color: '#22c55e', stages: [0], descVi: 'Lỗ thở thông với ống khí phân nhánh đưa O₂ tới tận tế bào, không cần máu vận chuyển.', descEn: 'Air tubes deliver oxygen directly to cells.' },
  { id: 'gill', nameVi: 'Mang cá', nameEn: 'Fish gills', ipa: '/ɡɪl/', color: '#f43f5e', stages: [1], descVi: 'Lá mang, phiến mang mỏng, giàu mao mạch, diện tích lớn lấy O₂ hoà tan trong nước.', descEn: 'Thin gill filaments extract dissolved oxygen.' },
  { id: 'countercurrent', nameVi: 'Cơ chế dòng ngược', nameEn: 'Countercurrent flow', ipa: '/ˈkaʊntəkʌrənt/', color: '#0284c7', stages: [1], descVi: 'Máu chảy ngược chiều dòng nước qua phiến mang nên luôn gặp nước giàu O₂ hơn.', descEn: 'Blood flows opposite to water over gill filaments.' },
  { id: 'lung', nameVi: 'Phổi và đường dẫn khí', nameEn: 'Lungs and airways', ipa: '/lʌŋ/', color: '#fb7185', stages: [2], descVi: 'Khí quản, phế quản phân nhánh vào hai phổi, tận cùng là hàng trăm triệu phế nang.', descEn: 'Airways branch into millions of alveoli.' },
  { id: 'alveolus', nameVi: 'Phế nang và mao mạch', nameEn: 'Alveolus and capillaries', ipa: '/ælˈviːələs/', color: '#e11d48', stages: [2], descVi: 'Thành phế nang, mao mạch rất mỏng, ẩm: O₂ khuếch tán vào máu, CO₂ khuếch tán ra.', descEn: 'Oxygen diffuses in, carbon dioxide diffuses out.' },
  { id: 'diaphragm', nameVi: 'Cơ hoành và thông khí', nameEn: 'Diaphragm and ventilation', ipa: '/ˈdaɪəfræm/', color: '#d97706', stages: [2], descVi: 'Cơ hoành co hạ xuống, lồng ngực mở rộng, không khí tràn vào; giãn ra thì thở ra.', descEn: 'The diaphragm drives inhalation and exhalation.' },
  { id: 'air_sac', nameVi: 'Túi khí chim', nameEn: 'Bird air sacs', ipa: '/eə sæk/', color: '#a78bfa', stages: [3], descVi: 'Túi khí giúp không khí đi một chiều qua phổi cả khi hít vào và thở ra.', descEn: 'Air sacs keep air flowing one way through lungs.' },
  { id: 'regulation', nameVi: 'Điều hoà hô hấp theo CO₂/pH', nameEn: 'Regulation by CO₂ and pH', ipa: '/ˌreɡjuˈleɪʃn/', color: '#0f766e', stages: [3], descVi: 'CO₂ tăng, pH máu giảm kích thích trung khu hô hấp ở hành não tăng nhịp, độ sâu thở.', descEn: 'Rising CO₂ stimulates faster, deeper breathing.' },
];


const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  const bubbles = React.useMemo(
    () => Array.from({ length: 26 }, (_, i) => ({
      p: [-4.1 + (i % 9) * 1.02, -1.7 + Math.floor(i / 9) * 1.35 + (i % 3) * 0.22, 0.55] as V3,
      s: 0.55 + (i % 4) * 0.22,
    })), []);
  return (
    <group>
      {/* GĐ1: da giun đất + ống khí côn trùng + da ếch ẩm + bề mặt phóng đại */}
      <Damp exact s={w(0)}>
        <Part id="skin_breathing">
          <SoilBed />
          <EarthwormReal p={[-2.85, -0.72, 0.25]} s={1.02} />
          <Mol kind="o2" p={[-3.72, 0.52, 0.8]} s={1.25} />
          <Mol kind="co2" p={[-2.62, 1.02, 0.8]} s={1.15} />
          <Flow path={[[-3.6, 0.26, 0.85], [-3.42, -0.08, 0.9], [-3.25, -0.4, 0.85]]} n={3} c="#38bdf8" r={0.06} speed={0.45} />
          <Flow path={[[-2.85, -0.3, 0.9], [-2.74, 0.22, 0.9], [-2.66, 0.72, 0.85]]} n={3} c="#64748b" r={0.06} speed={0.45} offset={0.3} />
          <Tag show={stage === 0} p={[-2.85, -2.45, 0.5]} tone="amber">Da mỏng, ẩm, giàu mao mạch</Tag>
        </Part>
        <Part id="tracheal_system">
          <WetLeafPad p={[0.05, -1.78, 0.05]} s={1.25} />
          <RealAnimal id="grasshopper" size={2.6} position={[0.05, -1.45, 0.25]} rotation={[0, -0.35, 0]} opacity={0.55} />
          <GrasshopperTrachea p={[0.05, -0.28, 0.25]} s={0.92} />
          <Flow path={[[1.45, -0.32, 0.62], [0.75, -0.05, 0.66], [0.0, 0.02, 0.66], [-0.85, -0.02, 0.62], [-1.25, 0.02, 0.58]]}
            n={6} c="#38bdf8" r={0.055} speed={0.5} />
          <Tag show={stage === 0} p={[0.05, -2.45, 0.5]} tone="emerald">Lỗ thở → ống khí → tận tế bào</Tag>
        </Part>
        <Part id="exchange_surface">
          <WetLeafPad p={[3.0, -1.82, 0]} s={1.05} />
          <RealAnimal id="frog" size={2.1} position={[3.0, -1.55, 0.2]} rotation={[0, -0.5, 0]} />
          <ExchangeMembraneReal p={[3.02, 1.02, 0.35]} s={0.82} />
          <Mol kind="o2" p={[2.28, 2.02, 0.85]} s={1.1} />
          <Mol kind="co2" p={[3.78, 2.05, 0.85]} s={1.0} />
          <Flow path={[[2.42, 1.78, 0.9], [2.72, 1.42, 0.95], [2.95, 1.12, 0.9]]} n={3} c="#38bdf8" r={0.055} speed={0.45} />
          <Flow path={[[3.3, 1.1, 0.95], [3.55, 1.45, 0.95], [3.7, 1.78, 0.9]]} n={3} c="#64748b" r={0.055} speed={0.45} offset={0.3} />
          <Tag show={stage === 0} p={[3.0, -2.45, 0.5]} tone="sky">Mỏng · ẩm · lớn · giàu mao mạch</Tag>
        </Part>
      </Damp>

      {/* GĐ2: cá trong bể nước, nắp mang mở lộ cung mang + lá mang,
          dòng nước ngược dòng máu, phiến mang phóng đại */}
      <Damp exact s={w(1)}>
        <Part id="gill">
          <WaterTank />
          <FishGillReal p={[-0.45, 0.32, 0.3]} s={1} />
          <Dots items={bubbles} r={0.045} c="#dff3fa" o={0.75} />
          <Tag show={stage === 1} p={[-1.9, -2.62, 0]} tone="rose">Cá chẽm · nắp mang một bên mở</Tag>
          <Tag show={stage === 1} p={[0.85, -2.62, 0]} tone="rose">Trong khoang: 4 cung mang, tia lược mịn</Tag>
        </Part>
        <Part id="countercurrent">
          {/* nước: vào miệng (phải) -> qua 4 cung tia lược -> ra khe
              nắp mang đang mở như cửa (trái, phía người xem) */}
          <Flow path={[[3.15, 0.42, 0.9], [2.55, 0.36, 0.98], [1.75, 0.42, 1.05], [1.05, 0.55, 1.12], [0.35, 0.85, 1.18]]}
            n={7} c="#38bdf8" r={0.07} speed={0.5} />
          <Arrow a={[3.2, 1.5, 0.8]} b={[1.9, 1.42, 0.8]} c="#0284c7" r={0.045} />
          <Tag show={stage === 1} p={[2.55, 1.95, 0]} tone="sky">← Nước giàu O₂ vào miệng, qua mang</Tag>
          <Mol kind="o2" p={[3.85, 0.35, 0.8]} s={1.2} />
          {/* máu trong tia mang chảy ngược chiều nước: từ gốc cung
              (dưới–trái) lên ngọn tia hướng về dòng nước tới */}
          <Flow path={[[0.65, -0.35, 1.0], [1.05, 0.08, 1.08], [1.5, 0.58, 1.05]]}
            n={4} c="#dc2626" r={0.055} speed={0.5} offset={0.2} />
          <Arrow a={[0.72, -0.62, 0.9]} b={[1.5, 0.4, 0.9]} c="#dc2626" r={0.04} />
          {/* phiến mang phóng đại dưới cá: máu trái -> phải, ngược dòng nước */}
          <CountercurrentInset p={[2.55, -1.62, 0.55]} s={0.78} />
          <Flow path={[[1.75, -1.28, 0.95], [2.45, -1.22, 0.98], [3.3, -1.28, 0.95]]}
            n={4} c="#dc2626" r={0.055} speed={0.5} offset={0.25} />
          <Flow path={[[3.3, -1.95, 0.95], [2.45, -2.0, 0.98], [1.75, -1.95, 0.95]]}
            n={4} c="#38bdf8" r={0.055} speed={0.5} offset={0.55} />
          <Arrow a={[1.9, -2.3, 0.8]} b={[3.15, -2.3, 0.8]} c="#dc2626" r={0.04} />
          <Tag show={stage === 1} p={[2.55, -2.74, 0]} tone="rose">Máu chảy ngược chiều nước →</Tag>
          <Tag show={stage === 1} p={[2.55, -0.62, 0]} tone="sky">← Nước qua phiến mang</Tag>
        </Part>
      </Damp>

      {/* GĐ3: phổi + khí quản GLB HRA thật, cơ hoành vòm + sườn,
          chùm phế nang cốc hở ôm mao mạch */}
      <Damp exact s={w(2)}>
        <Part id="lung">
          <AirwayGLB scale={11.5} offset={[-1.62, 0.28, -0.15]} partOverride="lung" />
          <Flow path={[[-1.62, 2.35, 0.55], [-1.62, 1.55, 0.6], [-2.25, 0.95, 0.62], [-2.75, 0.35, 0.6]]}
            n={4} c="#38bdf8" r={0.06} speed={0.45} />
          <Flow path={[[-1.62, 2.35, 0.55], [-1.62, 1.55, 0.6], [-1.0, 0.95, 0.62], [-0.5, 0.35, 0.6]]}
            n={4} c="#38bdf8" r={0.06} speed={0.45} offset={0.3} />
          <Tag show={stage === 2} p={[-1.62, 2.78, 0]} tone="rose">Khí quản → phế quản → phổi</Tag>
        </Part>
        <Part id="diaphragm">
          <DiaphragmReal p={[-1.62, -1.78, 0.1]} w={3.6} />
          <Arrow a={[-3.85, -0.75, 0.6]} b={[-3.85, -1.5, 0.6]} c="#d97706" r={0.05} />
          <Tag show={stage === 2} p={[-3.55, -2.15, 0]} tone="amber">Hít vào: cơ hoành hạ</Tag>
          <Tag show={stage === 2} p={[-1.62, -2.72, 0]} tone="amber">Lồng ngực mở rộng → khí tràn vào</Tag>
        </Part>
        <Part id="alveolus">
          <AlveoliReal p={[2.85, 0.72, 0.3]} s={1.02} />
          <Mol kind="o2" p={[2.0, 2.18, 0.85]} s={1.15} />
          <Mol kind="co2" p={[3.75, 2.22, 0.85]} s={1.05} />
          <Flow path={[[2.18, 1.92, 0.9], [2.5, 1.5, 0.95], [2.78, 1.12, 0.9]]} n={3} c="#38bdf8" r={0.055} speed={0.45} />
          <Flow path={[[3.12, 1.08, 0.95], [3.42, 1.5, 0.95], [3.62, 1.92, 0.9]]} n={3} c="#64748b" r={0.055} speed={0.45} offset={0.3} />
          <Tag show={stage === 2} p={[2.85, -1.72, 0]} tone="rose">O₂ vào máu · CO₂ ra phế nang</Tag>
          <Tag show={stage === 2} p={[2.85, -2.28, 0]} tone="slate">Thành phế nang + mao mạch rất mỏng, ẩm</Tag>
        </Part>
      </Damp>

      {/* GĐ4: chim cắt mở phổi parabronchi + túi khí một chiều;
          não + hành não điều hoà theo CO2/pH */}
      <Damp exact s={w(3)}>
        <Part id="air_sac">
          <SoilBed p={[0, -1.72, -0.35]} />
          {/* chim sẻ b12_bai20 thân bán trong: phổi + túi khí trong thân */}
          <BirdAirSacReal p={[-1.78, 0.05, 0.15]} s={1.02} />
          <RealAnimal id="finch" size={3.4} position={[-1.78, -1.35, 0.15]} rotation={[0, -0.4, 0]} opacity={0.38} />
          {/* khí một chiều: khí quản -> túi sau -> phổi -> túi trước -> ra */}
          <Flow path={[[-0.35, 0.78, 0.72], [-1.0, 0.35, 0.78], [-1.9, 0.3, 0.8], [-2.75, 0.28, 0.78], [-3.25, 0.02, 0.72]]}
            n={6} c="#0284c7" r={0.06} speed={0.48} />
          <Flow path={[[-3.2, -0.35, 0.72], [-2.5, 0.05, 0.8], [-1.75, 0.45, 0.82], [-0.95, 0.55, 0.78], [-0.3, 0.85, 0.7]]}
            n={6} c="#38bdf8" r={0.055} speed={0.48} offset={0.45} />
          <Arrow a={[-1.05, 1.28, 0.7]} b={[-2.35, 1.2, 0.7]} c="#0284c7" r={0.042} />
          <Tag show={stage === 3} p={[-3.2, -1.15, 0.5]} tone="sky">Túi khí sau</Tag>
          <Tag show={stage === 3} p={[-0.75, -1.15, 0.5]} tone="sky">Túi khí trước</Tag>
          <Tag show={stage === 3} p={[-1.95, -2.2, 0.5]} tone="sky">Thân bán trong: phổi áp lưng + hệ túi khí</Tag>
          <Tag show={stage === 3} p={[-1.95, 1.85, 0]} tone="sky">Khí một chiều qua phổi: trao đổi cả hít vào, thở ra</Tag>
        </Part>
        <Part id="regulation">
          {/* não Allen + hành não BodyParts3D FMA62004 (hổ phách) */}
          <BrainStemReal p={[2.82, 0.85, 0.25]} s={1.02} />
          <Tag show={stage === 3} p={[2.82, -0.28, 0.5]} tone="amber">Hành não: trung khu hô hấp</Tag>
          <Mol kind="co2" p={[4.02, 0.05, 0.85]} s={1.2} />
          <Flow path={[[3.82, 0.2, 0.9], [3.4, 0.22, 0.92], [3.05, 0.24, 0.88]]} n={3} c="#64748b" r={0.06} speed={0.5} />
          <DiaphragmReal p={[2.82, -1.66, 0.1]} w={2.1} />
          <Arrow a={[2.82, -0.85, 0.7]} b={[2.82, -1.42, 0.7]} c="#0f766e" r={0.045} />
          <Tag show={stage === 3} p={[2.82, -2.72, 0]} tone="emerald">CO₂↑ pH↓ → thở nhanh, sâu hơn</Tag>
          <Tag show={stage === 3} p={[3.85, 0.95, 0]} tone="slate">Vận động: CO₂ máu tăng</Tag>
        </Part>
      </Damp>

      <Label id="skin_breathing" p={[-2.85, 1.78, 0]} anchor={[-2.9, 0.15, 0.7]} />
      <Label id="tracheal_system" p={[0.05, 1.95, 0]} anchor={[0.35, 0.28, 0.65]} />
      <Label id="exchange_surface" p={[3.02, 2.72, 0]} anchor={[3.02, 1.72, 0.7]} />
      <Label id="gill" p={[-0.85, 2.62, 0]} anchor={[1.05, 0.65, 0.9]} />
      <Label id="countercurrent" p={[2.85, 2.78, 0]} anchor={[2.4, 1.5, 0.85]} onlySelected />
      <Label id="lung" p={[-3.55, 1.72, 0]} anchor={[-2.75, 0.72, 0.55]} />
      <Label id="alveolus" p={[2.85, 2.78, 0]} anchor={[2.85, 1.95, 0.75]} />
      <Label id="diaphragm" p={[0.28, -1.72, 0]} anchor={[-0.55, -1.45, 0.55]} onlySelected />
      <Label id="air_sac" p={[-1.95, 2.72, 0]} anchor={[-2.1, 0.55, 0.7]} />
      <Label id="regulation" p={[2.82, 2.78, 0]} anchor={[2.82, 1.6, 0.65]} />
    </group>
  );
};


const def: ModelDef = {
  id: 'b11_m09_animal_respiration',
  titleVi: 'Hô hấp ở động vật',
  titleEn: 'Respiration in Animals',
  source: 'SGK Sinh học 11 KNTT – Bài 9',
  parts,
  stages: [
    { titleVi: 'Bề mặt trao đổi khí', titleEn: 'Gas exchange surfaces', descVi: 'Da giun đất, hệ thống ống khí côn trùng và đặc điểm bề mặt trao đổi khí hiệu quả.', descEn: 'Skin, tracheal tubes and efficient exchange surfaces.' },
    { titleVi: 'Mang cá và dòng ngược', titleEn: 'Fish gills and countercurrent flow', descVi: 'Nước chảy một chiều qua mang, máu chảy ngược chiều nên lấy tối đa O₂ hoà tan.', descEn: 'Countercurrent flow maximises oxygen uptake.' },
    { titleVi: 'Phổi người và phế nang', titleEn: 'Human lungs and alveoli', descVi: 'Cơ hoành thông khí; O₂, CO₂ khuếch tán qua thành phế nang và mao mạch rất mỏng.', descEn: 'Ventilation and diffusion across alveoli.' },
    { titleVi: 'Túi khí chim và điều hoà hô hấp', titleEn: 'Bird air sacs and regulation', descVi: 'Khí đi một chiều qua phổi chim; CO₂ tăng, pH giảm kích thích thở nhanh, sâu hơn.', descEn: 'One-way airflow in birds; CO₂ regulates breathing.' },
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
