import React from 'react';
import { ModelDef, Part, Label, Damp, Tag, kf } from '../engine';
import { Centrifuge, DarkBox, GraphScreen, GrowLamp, Magnifier, NoteBoard, PipetteStand, TubeRack } from '../kits/phong-thi-nghiem';
import { LabMicroscope } from '../kits/nst2';
import { BeanPot } from '../kits/sinh-thai3';
import { Bench } from '../kits/thi-nghiem';
import { CurveArrow } from '../kits/sinh-thai';

type V3 = [number, number, number];
const EQUIP = [0];
const PROC = [1];
const STEPS = [
  { id: 'observe', vi: 'Quan sát, thu thập dữ liệu', en: 'Observation', ipa: '/ˌɒbzəˈveɪʃn/', c: '#38bdf8', dv: 'Mọi nghiên cứu đều bắt đầu từ quan sát để thu thập dữ liệu; cần kiên trì, thận trọng, dùng công cụ thích hợp.', de: 'Every study begins with observation to collect data, using suitable tools patiently and carefully.' },
  { id: 'question', vi: 'Đặt câu hỏi', en: 'Asking questions', ipa: '/ˈɑːskɪŋ ˈkwestʃənz/', c: '#22d3ee', dv: 'Sau khi thu được số liệu, nhà khoa học đặt câu hỏi và tìm cách lí giải.', de: 'After collecting data, scientists ask questions and try to explain them.' },
  { id: 'hypothesis', vi: 'Hình thành giả thuyết', en: 'Forming a hypothesis', ipa: '/ˈfɔːmɪŋ ə haɪˈpɒθəsɪs/', c: '#a78bfa', dv: 'Giả thuyết khoa học là cách giải thích có thể kiểm chứng bằng thực nghiệm; dùng suy luận diễn giải đưa ra dự đoán "nếu… thì…".', de: 'A hypothesis is a testable explanation; deduction gives "if… then…" predictions.' },
  { id: 'experiment', vi: 'Thiết kế và tiến hành thí nghiệm kiểm chứng', en: 'Testing with experiments', ipa: '/ˈtestɪŋ wɪð ɪkˈsperɪmənts/', c: '#f59e0b', dv: 'Gồm lô đối chứng và lô thí nghiệm; mọi yếu tố giống nhau trừ yếu tố cần nghiên cứu.', de: 'A control group and an experimental group that differ only in the factor being studied.' },
  { id: 'analyse', vi: 'Phân tích kết quả', en: 'Analysing results', ipa: '/ˈænəlaɪzɪŋ rɪˈzʌlts/', c: '#f472b6', dv: 'Trình bày dữ liệu bằng bảng, đồ thị; trục hoành – biến độc lập, trục tung – biến phụ thuộc; dùng thống kê.', de: 'Data are shown in tables and graphs; the x-axis is the independent variable, the y-axis the dependent one.' },
  { id: 'conclude', vi: 'Rút ra kết luận', en: 'Drawing conclusions', ipa: '/ˈdrɔːɪŋ kənˈkluːʒnz/', c: '#22c55e', dv: 'Chấp nhận hoặc bác bỏ giả thuyết; giả thuyết được kiểm nghiệm rộng rãi, được thừa nhận thì thành học thuyết.', de: 'Accept or reject the hypothesis; a widely tested and accepted one becomes a theory.' },
];

const parts: ModelDef['parts'] = [
  { id: 'microscope', nameVi: 'Kính hiển vi quang học', nameEn: 'Light microscope', ipa: '/laɪt ˈmaɪkrəskəʊp/', color: '#e2e8f0', stages: EQUIP, descVi: 'Dùng nguồn sáng điện hay ánh sáng mặt trời; phóng đại tối đa 1 500 lần, độ phân giải khoảng 200 nm. (Kính hiển vi điện tử dùng chùm electron, phóng đại tới 50 triệu lần.)', descEn: 'Uses electric light or sunlight; up to 1,500× magnification and about 200 nm resolution.' },
  { id: 'eyepiece', nameVi: 'Thị kính', nameEn: 'Eyepiece', ipa: '/ˈaɪpiːs/', color: '#38bdf8', stages: EQUIP, descVi: 'Thấu kính ở đầu trên của ống kính, nơi mắt nhìn vào để quan sát mẫu vật (thường 10x).', descEn: 'The lens at the top of the tube that you look through (usually 10×).' },
  { id: 'objective', nameVi: 'Vật kính', nameEn: 'Objective lens', ipa: '/əbˈdʒektɪv lenz/', color: '#fbbf24', stages: EQUIP, descVi: 'Thấu kính gần mẫu vật (10x, 40x, 100x); khi quan sát dùng vật kính nhỏ trước rồi mới chuyển sang lớn.', descEn: 'The lens near the specimen (10×, 40×, 100×); start with low power, then switch to high power.' },
  { id: 'stage', nameVi: 'Bàn kính', nameEn: 'Stage', ipa: '/steɪdʒ/', color: '#64748b', stages: EQUIP, descVi: 'Nơi đặt tiêu bản (lam kính) để quan sát.', descEn: 'Where the slide is placed for observation.' },
  { id: 'slide', nameVi: 'Tiêu bản (lam kính)', nameEn: 'Slide', ipa: '/slaɪd/', color: '#7dd3fc', stages: EQUIP, descVi: 'Mẫu mô cắt lát đủ mỏng hoặc tiêu bản tươi NST (cố định, nhuộm, dầm ép) để quan sát dưới kính hiển vi.', descEn: 'A thin section or squash preparation placed on glass for viewing under the microscope.' },
  { id: 'centrifuge', nameVi: 'Máy li tâm', nameEn: 'Centrifuge', ipa: '/ˈsentrɪfjuːdʒ/', color: '#38bdf8', stages: EQUIP, descVi: 'Dùng trong kĩ thuật phân đoạn tế bào: lực li tâm ở các tốc độ khác nhau tách các bào quan theo khối lượng.', descEn: 'Used in cell fractionation: spinning at different speeds separates organelles by mass.' },
  { id: 'pipette', nameVi: 'Pipet (ống hút)', nameEn: 'Pipette', ipa: '/pɪˈpet/', color: '#f472b6', stages: EQUIP, descVi: 'Ống hút, có loại điều chỉnh định lượng dung dịch cần lấy rất chính xác.', descEn: 'A dropper; some types measure liquid volumes very precisely.' },
  { id: 'magnifier', nameVi: 'Kính lúp', nameEn: 'Magnifying glass', ipa: '/ˈmæɡnɪfaɪɪŋ ɡlɑːs/', color: '#a3e635', stages: EQUIP, descVi: 'Thiết bị đơn giản giúp quan sát vật nhỏ.', descEn: 'A simple tool for looking at small objects.' },
  ...STEPS.map(s => ({ id: s.id, nameVi: s.vi, nameEn: s.en, ipa: s.ipa, color: s.c, stages: PROC, descVi: s.dv, descEn: s.de })),
];

/** Bài 2. Bàn thí nghiệm với thiết bị thật; quy trình nghiên cứu kể bằng một ví dụ: ánh sáng và cây con. */
const Hit: React.FC<{ p: V3; b: V3 }> = ({ p, b }) => <mesh visible={false} position={p}><boxGeometry args={b} /><meshBasicMaterial /></mesh>;
const COL = [-3.55, 0, 3.55], TOP = 0.42, BOT = -2.72;

const Scene: ModelDef['Scene'] = ({ stage, t }) => (
  <group>
    <Damp exact s={kf(t, [1, 0])}>
      <Bench p={[0, -1.78, 0]} w={10.6} d={2.9} />
      <group position={[-3.55, -0.2, 0.1]} scale={1.04}>
        <Part id="microscope"><LabMicroscope /></Part>
        <Part id="eyepiece"><Hit p={[-0.75, 2.15, 0]} b={[0.6, 0.7, 0.7]} /></Part>
        <Part id="objective"><Hit p={[-0.12, 0.6, 0.05]} b={[0.8, 0.7, 0.4]} /></Part>
        <Part id="stage"><Hit p={[-0.12, -0.03, 0]} b={[1.05, 0.1, 1.0]} /></Part>
        <Part id="slide"><Hit p={[-0.12, 0.05, 0.04]} b={[0.92, 0.05, 0.34]} /></Part>
      </group>
      <Part id="centrifuge"><Centrifuge p={[-0.35, -1.7, -0.15]} s={0.98} rot={[0.0, -0.22, 0]} /></Part>
      <Part id="pipette"><PipetteStand p={[2.05, -1.7, -0.35]} s={0.98} rot={[0, -0.16, 0]} /><Hit p={[2.05, -0.55, -0.2]} b={[1.4, 2.2, 0.5]} /></Part>
      <TubeRack p={[2.15, -1.7, 0.72]} s={0.72} rot={[0, -0.12, 0]} />
      <Part id="magnifier"><Magnifier p={[4.15, 0.32, 0.15]} s={0.92} rot={[-0.12, -0.28, -0.32]} /></Part>
      <BeanPot p={[4.5, -1.7, -0.62]} s={0.72} seed={2} />
    </Damp>

    <Damp exact s={kf(t, [0, 1])}>
      <Bench p={[0, TOP - 0.08, -0.2]} w={10.9} d={1.7} /><Bench p={[0, BOT - 0.08, -0.2]} w={10.9} d={1.7} />
      <Part id="observe"><BeanPot p={[COL[0] - 0.75, TOP, -0.2]} s={0.62} seed={2} /><BeanPot p={[COL[0] + 0.15, TOP, -0.35]} s={0.56} state="dark" seed={3} /><Magnifier p={[COL[0] + 0.85, TOP + 1.28, 0.35]} s={0.52} rot={[-0.1, -0.2, -0.25]} /><Hit p={[COL[0], TOP + 1, 0]} b={[2.4, 2, 0.6]} /></Part>
      <Part id="question"><NoteBoard title="Câu hỏi" rows={['Vì sao cây trồng', 'trong tối có', 'lá vàng?']} p={[COL[1], TOP + 1.06, -0.15]} s={0.92} rot={[-0.12, 0, 0]} c="#0e7490" /></Part>
      <Part id="hypothesis"><NoteBoard title="Giả thuyết" rows={['Nếu cây', 'thiếu ánh sáng', 'thì lá bị vàng']} p={[COL[2], TOP + 1.06, -0.15]} s={0.92} rot={[-0.12, 0, 0]} c="#6d4fc0" /></Part>
      <Part id="experiment"><GrowLamp p={[COL[2] - 1.42, BOT, -0.35]} s={0.86} /><BeanPot p={[COL[2] - 0.68, BOT, 0]} s={0.56} seed={2} /><DarkBox p={[COL[2] + 0.62, BOT, -0.15]} s={0.92} w={1.2} h={2.0} d={1.0} /><BeanPot p={[COL[2] + 0.6, BOT, 0]} s={0.48} state="dark" seed={3} /><Hit p={[COL[2], BOT + 1, 0]} b={[2.8, 2, 0.6]} /></Part>
      <Part id="analyse"><GraphScreen p={[COL[1], BOT + 1.2, -0.1]} s={0.96} /></Part>
      <Part id="conclude"><NoteBoard title="Kết luận" rows={['+Chấp nhận giả thuyết', '-Bác bỏ giả thuyết']} p={[COL[0], BOT + 1.06, -0.15]} s={0.92} rot={[-0.12, 0, 0]} c="#1f8a4c" /></Part>
      <CurveArrow pts={[[-2.15, TOP + 1.05, 0.3], [-1.65, TOP + 1.15, 0.3], [-1.2, TOP + 1.05, 0.3]]} c="#2f7d8f" r={0.034} /><CurveArrow pts={[[1.2, TOP + 1.05, 0.3], [1.75, TOP + 1.15, 0.3], [2.35, TOP + 1.05, 0.3]]} c="#2f7d8f" r={0.034} />
      <CurveArrow pts={[[4.95, TOP + 0.7, 0.5], [5.25, -0.35, 0.6], [4.9, -1.2, 0.5]]} c="#2f7d8f" r={0.034} /><CurveArrow pts={[[1.95, BOT + 1.05, 0.3], [1.65, BOT + 1.15, 0.3], [1.32, BOT + 1.05, 0.3]]} c="#2f7d8f" r={0.034} /><CurveArrow pts={[[-1.3, BOT + 1.05, 0.3], [-1.8, BOT + 1.15, 0.3], [-2.4, BOT + 1.05, 0.3]]} c="#2f7d8f" r={0.034} />
      <Tag show={stage === 1} p={[COL[2] - 0.7, BOT - 0.42, 0.5]} tone="emerald">Lô đối chứng</Tag>
      <Tag show={stage === 1} p={[COL[2] + 0.75, BOT - 0.42, 0.5]} tone="rose">Lô thí nghiệm</Tag>
      <Tag show={stage === 1} p={[COL[0], TOP - 0.42, 0.5]} tone="slate">Ví dụ: ánh sáng và màu lá</Tag>
    </Damp>

    <Label id="microscope" p={[-2.0, 2.6, 0.4]} anchor={[-2.85, 1.1, 0.2]} />
    <Label id="eyepiece" p={[-5.6, 2.2, 0.4]} anchor={[-4.42, 2.1, 0.3]} />
    <Label id="objective" p={[-5.6, 0.95, 0.6]} anchor={[-3.75, 0.55, 0.35]} />
    <Label id="slide" p={[-5.65, 0.05, 0.7]} anchor={[-4.05, -0.02, 0.35]} />
    <Label id="stage" p={[-5.6, -0.85, 0.7]} anchor={[-4.1, -0.13, 0.55]} />
    <Label id="centrifuge" p={[0.35, 2.05, 0.4]} anchor={[-0.35, -0.72, 0.1]} />
    <Label id="pipette" p={[2.2, 1.75, 0.4]} anchor={[2.02, 0.35, 0.0]} />
    <Label id="magnifier" p={[4.75, 2.2, 0.4]} anchor={[4.3, 1.02, 0.3]} />
    <Label id="observe" p={[COL[0] - 0.2, 3.2, 0.5]} anchor={[COL[0] - 0.55, TOP + 1.35, 0.1]} />
    <Label id="question" p={[COL[1], 3.2, 0.5]} anchor={[COL[1], TOP + 2.05, 0]} />
    <Label id="hypothesis" p={[COL[2], 3.2, 0.5]} anchor={[COL[2], TOP + 2.05, 0]} />
    <Label id="experiment" p={[COL[2] + 0.1, -0.12, 0.7]} anchor={[COL[2] + 0.62, BOT + 1.85, 0.3]} />
    <Label id="analyse" p={[COL[1], -0.12, 0.7]} anchor={[COL[1], BOT + 1.95, 0]} />
    <Label id="conclude" p={[COL[0], -0.12, 0.7]} anchor={[COL[0], BOT + 2.05, 0]} />
  </group>
);

const def: ModelDef = {
  id: 'm02_lab_methods',
  titleVi: 'Thiết bị và quy trình nghiên cứu sinh học',
  titleEn: 'Laboratory equipment and the scientific method',
  source: 'SGK Sinh học 10 KNTT – Bài 2, tr. 12–17',
  parts,
  stages: [
    { titleVi: 'Thiết bị nghiên cứu và học tập', titleEn: 'Research equipment', descVi: 'Kính hiển vi (quang học, điện tử), máy li tâm, kính lúp, pipet… cần hiểu rõ cấu trúc, cách vận hành để tránh hư hỏng và đảm bảo an toàn.', descEn: 'Microscopes, centrifuges, magnifying glasses and pipettes; learn how to operate them safely.' },
    { titleVi: 'Quy trình nghiên cứu khoa học', titleEn: 'The scientific method', descVi: 'Quan sát → đặt câu hỏi → hình thành giả thuyết → thí nghiệm kiểm chứng → phân tích kết quả → rút ra kết luận.', descEn: 'Observe → Ask questions → Form a hypothesis → Test with experiments → Analyse results → Draw conclusions.' },
  ],
  Scene,
  camera: [0, 2.6, 9.5],
  timeline: true,
  real: true,
  sceneCuts: [0], // chuyển cảnh sạch, không morph: thiết bị → quy trình nghiên cứu là hai cảnh khác nhau
  autoRotate: false,
  theme: 'daylight',
};
export default def;
