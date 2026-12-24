import React from 'react';
import { ModelDef, Part, Label, Flow, Tag, Damp, kf } from '../engine';
import { UrinaryGLB } from '../kits/c1c';
import { PlantReal, SoilBlock } from '../kits/plant';
import { SunGlow } from '../kits/nature';
import { BodyGLB, HeartGLB, AirwayGLB } from '../kits/organ';
import { DigestiveGLB } from '../kits/c1a';
import { HypothalamusPituitaryGLB } from '../kits/c1c';
import { NeuronReal } from '../kits/nang-cap';
import { Femur } from '../kits/phat-trien';
import { VesselOpen } from '../kits/cam-ung';
import { CurveArrow } from '../kits/sinh-thai';

const parts: ModelDef['parts'] = [
  { id: 'photosynthesis', nameVi: 'Quang hợp', nameEn: 'Photosynthesis', ipa: '/ˌfəʊtəʊˈsɪnθəsɪs/', color: '#16a34a', stages: [0], descVi: 'Tạo chất hữu cơ và oxygen từ CO₂, nước nhờ ánh sáng; nguồn vật chất cho sinh trưởng, ra hoa.', descEn: 'Makes organic matter and oxygen, supplying growth and flowering.' },
  { id: 'water_minerals', nameVi: 'Trao đổi nước, khoáng', nameEn: 'Water and mineral exchange', ipa: '/ˈwɔːtə ənd ˈmɪnərəl ɪksˈtʃeɪndʒ/', color: '#0284c7', stages: [0], descVi: 'Rễ hút nước, khoáng; thiếu nước khí khổng đóng, quang hợp giảm, cây chậm lớn, rụng hoa quả.', descEn: 'Roots absorb water and minerals; shortage closes stomata and slows growth.' },
  { id: 'plant_hormone', nameVi: 'Hormone, quang chu kì', nameEn: 'Hormones and photoperiod', ipa: '/ˈhɔːməʊnz ənd ˈfəʊtəʊˌpɪərɪəd/', color: '#db2777', stages: [0], descVi: 'Auxin, gibberellin thúc sinh trưởng; quang chu kì, florigen điều khiển ra hoa; ethylene chín quả.', descEn: 'Hormones and photoperiod regulate growth, flowering and ripening.' },
  { id: 'digestion', nameVi: 'Tiêu hoá', nameEn: 'Digestion', ipa: '/daɪˈdʒestʃən/', color: '#f59e0b', stages: [1, 2, 3], descVi: 'Phân giải thức ăn thành chất dinh dưỡng hấp thụ vào máu nuôi mọi tế bào.', descEn: 'Breaks food into nutrients absorbed into the blood.' },
  { id: 'respiration', nameVi: 'Hô hấp', nameEn: 'Respiration', ipa: '/ˌrespəˈreɪʃn/', color: '#0ea5e9', stages: [1, 2, 3], descVi: 'Lấy oxygen, thải CO₂; hô hấp tế bào giải phóng năng lượng ATP cho mọi hoạt động.', descEn: 'Takes in oxygen and releases carbon dioxide; cells release ATP.' },
  { id: 'circulation', nameVi: 'Tuần hoàn', nameEn: 'Circulation', ipa: '/ˌsɜːkjəˈleɪʃn/', color: '#dc2626', stages: [1, 2, 3], descVi: 'Vận chuyển dinh dưỡng, oxygen, hormone tới tế bào và chất thải tới cơ quan bài tiết.', descEn: 'Transports nutrients, oxygen and hormones, and wastes to excretory organs.' },
  { id: 'excretion_immunity', nameVi: 'Bài tiết và miễn dịch', nameEn: 'Excretion and immunity', ipa: '/ɪkˈskriːʃn ənd ɪˈmjuːnəti/', color: '#7c3aed', stages: [1, 2, 3], descVi: 'Thận thải chất độc, giữ cân bằng nước muối; miễn dịch chống mầm bệnh bảo vệ các hệ cơ quan.', descEn: 'Kidneys remove wastes; immunity defends all organ systems.' },
  { id: 'nervous_endocrine', nameVi: 'Thần kinh – nội tiết', nameEn: 'Nervous and endocrine control', ipa: '/ˈnɜːvəs ənd ˈendəʊkraɪn kənˈtrəʊl/', color: '#a855f7', stages: [2], descVi: 'Hệ thần kinh và hormone điều hoà, phối hợp mọi quá trình, ví dụ tăng nhịp tim, thở khi vận động.', descEn: 'Nerves and hormones coordinate all body processes.' },
  { id: 'homeostasis', nameVi: 'Cân bằng nội môi', nameEn: 'Homeostasis', ipa: '/ˌhəʊmiəˈsteɪsɪs/', color: '#0d9488', stages: [2], descVi: 'Điều hoà ngược giữ ổn định nhiệt độ, glucose, nước, muối, pH trong cơ thể.', descEn: 'Negative feedback keeps temperature, glucose, water and pH stable.' },
  { id: 'disorder_chain', nameVi: 'Rối loạn liên hoàn', nameEn: 'Chain of disorders', ipa: '/tʃeɪn ɒv dɪsˈɔːdəz/', color: '#ea580c', stages: [3], descVi: 'Một hệ rối loạn kéo theo nhiều hệ khác: suy thận gây tăng huyết áp, thiếu máu, xương yếu.', descEn: 'Disorder in one system affects many others.' },
];

/** Thân trên phóng to (cắt dưới hông) để thấy rõ bốn hệ cơ quan; nội tạng thật đúng vị trí giải phẫu */
const SystemsBody: React.FC<{ stage: number; on: number; alert?: boolean }> = ({ stage, on, alert }) => (
  <group scale={1.42} position={[0, -0.8, 0]}>
    <BodyGLB offset={[0, -.25, -.72]} cropBelowY={-0.42} />
    <Part id="respiration"><AirwayGLB center={[0,0,0]} offset={[0, -.25, -.28]} /></Part>
    <Part id="digestion"><DigestiveGLB variant="tract" scale={3.35} offset={[0, -.25, -.42]} /></Part>
    <Part id="circulation"><HeartGLB offset={[.064, 1.4, -.2]} scale={3.7} beatAmp={alert ? .09 : .045} /></Part>
    <Part id="excretion_immunity"><UrinaryGLB mode="system" scale={3.35} offset={[0, -.25, -.18]} /></Part>
    {!alert && <><Flow path={[[-.02, 2.35, .3], [0, 1.95, .5], [-.2, 1.6, .6]]} n={6} r={.03} c="#38bdf8" />
    <Flow path={[[.22, 1.6, .6], [.04, 1.95, .5], [.06, 2.35, .3]]} n={6} r={.028} c="#94a3b8" />
    <Flow path={[[-.1, .15, .6], [-.05, .7, .65], [.05, 1.25, .5]]} n={7} r={.03} c="#f59e0b" />
    <Flow path={[[.22, .45, .5], [.2, -.05, .55], [.05, -.5, .5]]} n={7} r={.03} c="#a855f7" /></>}
    <Tag show={stage === on && !alert} p={[-.95, 2.3, .3]} tone="sky">O₂ vào</Tag>
    <Tag show={stage === on && !alert} p={[.95, 2.3, .3]} tone="slate">CO₂ ra</Tag>
  </group>
);
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0,1,2,3].map(k => k === i ? 1 : 0));
  return (<group>
    <Damp exact s={w(0)}>
      <SunGlow p={[-3.7, 2.55, -.4]} s={.85} target={[0, 0, 0]} />
      <SoilBlock p={[0, -2.8, -.3]} w={8.8} h={1.4} d={1.1} grains={340} />
      <Part id="photosynthesis"><PlantReal p={[0, -1.95, 0]} s={1.25} soil={false} leaves={9} seed={81} rootFloor={1.12} /></Part>
      <Flow path={[[-3.1, 2.1, .6], [-1.5, 1.25, .7], [-.35, .65, .7]]} n={14} r={.045} c="#f59e0b" />
      <Part id="water_minerals"><Flow path={[[.15, -2.35, .75], [.1, -1.2, .8], [.05, .15, .8]]} n={14} r={.05} c="#38bdf8" /></Part>
      <Tag show={stage === 0} p={[2.9, 1.9, .85]} tone="emerald">hormone · quang chu kì → ra hoa</Tag>
      <Label id="photosynthesis" p={[-3.25, .75, .9]} anchor={[-.8, .55, .7]} />
      <Label id="water_minerals" p={[3.25, -.85, .9]} anchor={[.25, -1.6, .8]} />
      <Label id="plant_hormone" p={[3.15, 2.8, .9]} anchor={[2.9, 1.95, .85]} onlySelected />
    </Damp>
    <Damp exact s={w(1)}>
      <SystemsBody stage={stage} on={1} />
      <Tag show={stage === 1} p={[-3.0, -2.35, .5]} tone="amber">Ruột hấp thụ chất dinh dưỡng vào máu</Tag>
      <Tag show={stage === 1} p={[3.0, -2.35, .5]} tone="rose">Thận lọc máu, thải urea theo nước tiểu</Tag>
      <Label id="respiration" p={[-3.55, 1.95, .95]} anchor={[-.55, 1.45, .4]} />
      <Label id="circulation" p={[3.55, 1.95, .95]} anchor={[.15, 1.15, .5]} />
      <Label id="digestion" p={[-3.55, -.6, .95]} anchor={[-.35, -.55, .4]} />
      <Label id="excretion_immunity" p={[3.6, -.6, .95]} anchor={[.35, -.1, .4]} />
    </Damp>
    <Damp exact s={w(2)}>
      <SystemsBody stage={stage} on={2} />
      <Part id="nervous_endocrine">
        <HypothalamusPituitaryGLB scale={.95} offset={[-3.35, 1.25, .2]} rotation={[0, .35, 0]} />
        <group position={[-3.45, -1.55, 0.2]} rotation={[0, 0, .25]}><NeuronReal s={0.5} /></group>
      </Part>
      <CurveArrow pts={[[-2.7, 1.2, .6], [-1.9, 1.55, .7], [-.9, 1.35, .7]]} c="#b03a78" r={.035} />
      <Part id="homeostasis"><CurveArrow pts={[[1.2, -.3, .7], [2.1, .7, .6], [2.0, 2.0, .5], [.75, 2.55, .4]]} c="#0d8a7c" r={.04} /></Part>
      <Tag show={stage === 2} p={[-3.2, 2.45, .5]} tone="rose">Hormone theo máu tới cơ quan</Tag>
      <Tag show={stage === 2} p={[-3.3, -2.6, .5]} tone="amber">Xung thần kinh nhanh</Tag>
      <Tag show={stage === 2} p={[3.55, .45, .5]} tone="emerald">Điều hoà ngược báo về trung ương</Tag>
      <Tag show={stage === 2} p={[3.1, -2.35, .9]} tone="emerald">Nhiệt độ · glucose · nước · pH ổn định</Tag>
      <Label id="nervous_endocrine" p={[-3.35, .25, .95]} anchor={[-3.35, .95, .6]} />
      <Label id="homeostasis" p={[3.6, 1.6, .95]} anchor={[2.1, 1.25, .6]} />
      <Label id="circulation" p={[3.4, -1.3, .95]} anchor={[.15, 1.15, .5]} onlySelected />
    </Damp>
    <Damp exact s={w(3)}>
      <group position={[-2.55, 0, 0]}><SystemsBody stage={stage} on={3} alert /></group>
      <Part id="disorder_chain">
        <UrinaryGLB mode="kidney" scale={13} offset={[.55, .1, .2]} rotation={[0, -.18, 0]} />
        <CurveArrow pts={[[1.3, .55, .3], [1.75, 1.3, .3], [2.3, 1.7, .3]]} c="#c2502c" r={.03} />
        <CurveArrow pts={[[1.4, .1, .3], [1.85, .12, .3], [2.3, .05, .3]]} c="#c2502c" r={.03} />
        <CurveArrow pts={[[1.3, -.35, .3], [1.75, -1.1, .3], [2.35, -1.5, .3]]} c="#c2502c" r={.03} />
        <HeartGLB scale={9} offset={[3.05, 1.75, 0]} beatAmp={.09} />
        <VesselOpen pts={[[2.5, -.1, 0], [3.2, .1, 0], [3.95, .02, 0]]} r={.3} n={5} />
        <Femur p={[3.0, -2.75, 0]} h={2.0} />
        <Tag show={stage === 3} p={[.55, -1.05, .5]} tone="rose">Suy thận</Tag>
        <Tag show={stage === 3} p={[4.05, 2.5, .5]} tone="rose">Tăng huyết áp, hại tim</Tag>
        <Tag show={stage === 3} p={[3.75, -.65, .5]} tone="amber">Thiếu máu: ít hồng cầu</Tag>
        <Tag show={stage === 3} p={[4.1, -1.8, .5]} tone="slate">Xương yếu</Tag>
        <Tag show={stage === 3} p={[-.2, -2.95, .9]} tone="emerald">Phòng bệnh: ăn uống, vận động, khám định kì</Tag>
      </Part>
      <Label id="disorder_chain" p={[.6, 2.1, .95]} anchor={[.55, .6, .5]} />
      <Label id="excretion_immunity" p={[-4.3, -1.3, .95]} anchor={[-2.2, -.1, .4]} onlySelected />
    </Damp>
  </group>);
};

const def: ModelDef = {
  id: 'b11_m28_physiological_relationships',
  titleVi: 'Quan hệ giữa các quá trình sinh lí trong cơ thể',
  titleEn: 'Relationships Between Physiological Processes',
  source: 'SGK Sinh học 11 KNTT – Bài 28',
  parts,
  stages: [
    { titleVi: 'Ở thực vật', titleEn: 'In plants', descVi: 'Nước, khoáng, quang hợp, hô hấp, hormone và quang chu kì liên hệ quyết định sinh trưởng, ra hoa, đậu quả.', descEn: 'Water, minerals, photosynthesis, hormones and photoperiod govern growth and flowering.' },
    { titleVi: 'Ở động vật và người', titleEn: 'In animals and humans', descVi: 'Tiêu hoá, hô hấp, tuần hoàn, bài tiết và miễn dịch phối hợp cung cấp, vận chuyển và bảo vệ cơ thể.', descEn: 'Digestion, respiration, circulation, excretion and immunity work together.' },
    { titleVi: 'Điều hoà và cân bằng nội môi', titleEn: 'Control and homeostasis', descVi: 'Thần kinh, hormone và điều hoà ngược giữ ổn định nhiệt độ, glucose, nước, muối và pH.', descEn: 'Nerves, hormones and negative feedback maintain homeostasis.' },
    { titleVi: 'Rối loạn liên hoàn và chăm sóc', titleEn: 'Chain disorders and care', descVi: 'Một hệ rối loạn kéo theo nhiều hệ khác; chăm sóc cây, vật nuôi và sức khoẻ phải toàn diện.', descEn: 'Disorder spreads between systems; care must be holistic.' },
  ],
  Scene,
  camera: [0, 0.3, 9.8],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
};
export default def;
