import React from 'react';
import { ModelDef, Part, Label, Tube, Flow, Tag, Arrow, Damp, kf } from '../engine';
import { DiagramSheet, BarChartReal } from '../kits/c4';
import { PlantReal, SoilBlock } from '../kits/plant';
import { SunGlow } from '../kits/nature';
import { BodyGLB, HeartGLB, AirwayGLB } from '../kits/organ';
import { DigestiveGLB } from '../kits/c1a';
import { HypothalamusPituitaryGLB, NeuronReal } from '../kits/c1c';

const parts: ModelDef['parts'] = [
  { id: 'photosynthesis', nameVi: 'Quang hợp', nameEn: 'Photosynthesis', ipa: '/ˌfəʊtəʊˈsɪnθəsɪs/', color: '#16a34a', stages: [0], descVi: 'Tạo chất hữu cơ và oxygen từ CO₂, nước nhờ ánh sáng; nguồn vật chất cho sinh trưởng, ra hoa.', descEn: 'Makes organic matter and oxygen, supplying growth and flowering.' },
  { id: 'water_minerals', nameVi: 'Trao đổi nước, khoáng', nameEn: 'Water and mineral exchange', ipa: '/ˈwɔːtə ənd ˈmɪnərəl/', color: '#0284c7', stages: [0], descVi: 'Rễ hút nước, khoáng; thiếu nước khí khổng đóng, quang hợp giảm, cây chậm lớn, rụng hoa quả.', descEn: 'Roots absorb water and minerals; shortage closes stomata and slows growth.' },
  { id: 'plant_hormone', nameVi: 'Hormone, quang chu kì', nameEn: 'Hormones and photoperiod', ipa: '/ˈhɔːməʊnz/', color: '#db2777', stages: [0], descVi: 'Auxin, gibberellin thúc sinh trưởng; quang chu kì, florigen điều khiển ra hoa; ethylene chín quả.', descEn: 'Hormones and photoperiod regulate growth, flowering and ripening.' },
  { id: 'digestion', nameVi: 'Tiêu hoá', nameEn: 'Digestion', ipa: '/daɪˈdʒestʃən/', color: '#f59e0b', stages: [1], descVi: 'Phân giải thức ăn thành chất dinh dưỡng hấp thụ vào máu nuôi mọi tế bào.', descEn: 'Breaks food into nutrients absorbed into the blood.' },
  { id: 'respiration', nameVi: 'Hô hấp', nameEn: 'Respiration', ipa: '/ˌrespəˈreɪʃn/', color: '#0ea5e9', stages: [1], descVi: 'Lấy oxygen, thải CO₂; hô hấp tế bào giải phóng năng lượng ATP cho mọi hoạt động.', descEn: 'Takes in oxygen and releases carbon dioxide; cells release ATP.' },
  { id: 'circulation', nameVi: 'Tuần hoàn', nameEn: 'Circulation', ipa: '/ˌsɜːkjəˈleɪʃn/', color: '#dc2626', stages: [1, 2], descVi: 'Vận chuyển dinh dưỡng, oxygen, hormone tới tế bào và chất thải tới cơ quan bài tiết.', descEn: 'Transports nutrients, oxygen and hormones, and wastes to excretory organs.' },
  { id: 'excretion_immunity', nameVi: 'Bài tiết và miễn dịch', nameEn: 'Excretion and immunity', ipa: '/ɪkˈskriːʃn/', color: '#7c3aed', stages: [1], descVi: 'Thận thải chất độc, giữ cân bằng nước muối; miễn dịch chống mầm bệnh bảo vệ các hệ cơ quan.', descEn: 'Kidneys remove wastes; immunity defends all organ systems.' },
  { id: 'nervous_endocrine', nameVi: 'Thần kinh – nội tiết', nameEn: 'Nervous and endocrine control', ipa: '/ˈnɜːvəs ənd ˈendəʊkrɪn/', color: '#a855f7', stages: [2], descVi: 'Hệ thần kinh và hormone điều hoà, phối hợp mọi quá trình, ví dụ tăng nhịp tim, thở khi vận động.', descEn: 'Nerves and hormones coordinate all body processes.' },
  { id: 'homeostasis', nameVi: 'Cân bằng nội môi', nameEn: 'Homeostasis', ipa: '/ˌhəʊmiəˈsteɪsɪs/', color: '#0d9488', stages: [2], descVi: 'Điều hoà ngược giữ ổn định nhiệt độ, glucose, nước, muối, pH trong cơ thể.', descEn: 'Negative feedback keeps temperature, glucose, water and pH stable.' },
  { id: 'disorder_chain', nameVi: 'Rối loạn liên hoàn', nameEn: 'Chain of disorders', ipa: '/tʃeɪn ɒv dɪsˈɔːdəz/', color: '#ea580c', stages: [3], descVi: 'Một hệ rối loạn kéo theo nhiều hệ khác: suy thận gây tăng huyết áp, thiếu máu, xương yếu.', descEn: 'Disorder in one system affects many others.' },
];

const Scene: ModelDef['Scene'] = ({ t }) => {
  const w = (i: number) => kf(t, [0,1,2,3].map(k => k === i ? 1 : 0));
  return (<group>
    <Damp exact s={w(0)}>
      <SunGlow p={[-3.7, 2.55, -.4]} s={.85} target={[0, 0, 0]} />
      <SoilBlock p={[0, -2.8, -.3]} w={8.8} h={1.4} d={1.1} grains={340} />
      <Part id="photosynthesis"><PlantReal p={[0, -1.95, 0]} s={1.25} soil={false} leaves={9} seed={81} /></Part>
      <Flow path={[[-3.1, 2.1, .6], [-1.5, 1.25, .7], [-.35, .65, .7]]} n={14} r={.045} c="#f59e0b" />
      <Part id="water_minerals">
        <Flow path={[[.15, -2.35, .75], [.1, -1.2, .8], [.05, .15, .8]]} n={14} r={.05} c="#38bdf8" />
      </Part>
      <Part id="plant_hormone"><Tag p={[2.9, 1.75, .8]} tone="emerald">hormone · quang chu kì</Tag></Part>
      <Label id="photosynthesis" p={[-3.1, .9, .8]} anchor={[-.8, .55, .7]} />
      <Label id="water_minerals" p={[3.15, -.7, .8]} anchor={[.25, -1.6, .8]} onlySelected />
      <Label id="plant_hormone" p={[3.1, 2.75, .8]} anchor={[2.9, 1.8, .8]} onlySelected />
    </Damp>
    <Damp exact s={w(1)}>
      <BodyGLB offset={[0, -.25, -.65]} />
      <Part id="respiration"><AirwayGLB center={[0,0,0]} offset={[0, -.25, -.2]} /></Part>
      <Part id="circulation"><HeartGLB offset={[0, -.25, .15]} beatAmp={.05} /></Part>
      <Part id="digestion"><DigestiveGLB variant="tract" scale={8.6} offset={[0, -.25, -.35]} /></Part>
      <Label id="digestion" p={[-3.5, -1.2, .9]} anchor={[-.55, -.9, .6]} />
      <Label id="respiration" p={[-3.4, 2.15, .9]} anchor={[-.7, 1.45, .6]} onlySelected />
      <Label id="circulation" p={[3.45, 1.15, .9]} anchor={[.45, .75, .8]} />
      <Label id="excretion_immunity" p={[3.5, -2.15, .9]} anchor={[.7, -1.55, .6]} onlySelected />
    </Damp>
    <Damp exact s={w(2)}>
      <Part id="nervous_endocrine">
        <HypothalamusPituitaryGLB scale={.9} offset={[-2.8, 1.25, 0]} rotation={[0, .35, 0]} />
        <NeuronReal p={[-2.65, -1.15, .3]} s={.95} />
      </Part>
      <Part id="homeostasis"><DiagramSheet kind="systems" p={[1.95, .05, 0]} s={1.12} /></Part>
      <Flow path={[[-1.75, 1.2, .8], [-.6, 1.55, .9], [.45, 1.3, .8]]} n={10} r={.05} c="#db2777" />
      <Tag p={[-2.7, -2.65, .8]} tone="emerald">thần kinh + nội tiết giữ nội môi ổn định</Tag>
      <Label id="nervous_endocrine" p={[-3.2, 2.85, .8]} anchor={[-2.8, 1.8, .5]} />
      <Label id="homeostasis" p={[3.65, 2.7, .8]} anchor={[2.2, 1.2, .5]} />
    </Damp>
    <Damp exact s={w(3)}>
      <Part id="disorder_chain">
        <DiagramSheet kind="systems" p={[-2.35, .1, 0]} s={1.05} />
        <BarChartReal p={[2.25, .55, .1]} s={1.1} vals={[.95, .7, .45, .25]} />
        <Tag p={[2.25, -1.55, .8]} tone="rose">một hệ rối loạn → kéo theo hệ khác</Tag>
        <Tag p={[2.25, -2.25, .8]} tone="emerald">ăn uống · vận động · khám định kì</Tag>
      </Part>
      <Label id="disorder_chain" p={[-3.2, -2.6, .8]} anchor={[-2.4, -.8, .5]} />
      <Label id="homeostasis" p={[3.5, 2.65, .8]} anchor={[2.4, 1.35, .6]} onlySelected />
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
