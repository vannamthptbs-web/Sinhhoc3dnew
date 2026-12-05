import React from 'react';
import { ModelDef, Part, Label, Ball, Cyl, Rod, Ring, Spin, Arrow, Damp, Flow, Tube, Caps } from '../engine';

type V3 = [number, number, number];
const EQUIP = [0];
const PROC = [1];

const STEPS = [
  { id: 'observe', vi: 'Quan sát, thu thập dữ liệu', en: 'Observation', ipa: '/ˌɒbzəˈveɪʃn/', c: '#38bdf8', dv: 'Mọi nghiên cứu đều bắt đầu từ quan sát để thu thập dữ liệu; cần kiên trì, thận trọng, dùng công cụ thích hợp.', de: 'Every study begins with observation to collect data, using suitable tools patiently and carefully.' },
  { id: 'question', vi: 'Đặt câu hỏi', en: 'Asking questions', ipa: '/ˈɑːskɪŋ ˈkwestʃənz/', c: '#22d3ee', dv: 'Sau khi thu được số liệu, nhà khoa học đặt câu hỏi và tìm cách lí giải.', de: 'After collecting data, scientists ask questions and try to explain them.' },
  { id: 'hypothesis', vi: 'Hình thành giả thuyết', en: 'Forming a hypothesis', ipa: '/haɪˈpɒθəsɪs/', c: '#a78bfa', dv: 'Giả thuyết khoa học là cách giải thích có thể kiểm chứng bằng thực nghiệm; dùng suy luận diễn giải đưa ra dự đoán "nếu… thì…".', de: 'A hypothesis is a testable explanation; deduction gives "if… then…" predictions.' },
  { id: 'experiment', vi: 'Thiết kế và tiến hành thí nghiệm kiểm chứng', en: 'Testing with experiments', ipa: '/ɪkˈsperɪmənt/', c: '#f59e0b', dv: 'Gồm lô đối chứng và lô thí nghiệm; mọi yếu tố giống nhau trừ yếu tố cần nghiên cứu.', de: 'A control group and an experimental group that differ only in the factor being studied.' },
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

/** Kính hiển vi pastel bo tròn như hình tham chiếu: đế bầu, tay cong, đầu cầu, thị kính nghiêng */
const Microscope: React.FC = () => (
  <group position={[-1.85, 0, 0]} scale={1.28}>
    <Part id="microscope">
      <Ball p={[0,0.1,0]} r={0.52} c="#7dd3fc" s={[1.25,0.28,0.85]} seg={48} />
      <Tube pts={[[-0.42,0.18,-0.08],[-0.52,0.85,-0.08],[-0.42,1.45,-0.05],[-0.08,1.78,0]]} r={0.13} c="#38bdf8" seg={80} />
      <Ball p={[0.08,1.82,0]} r={0.34} c="#7dd3fc" s={[1,0.92,0.92]} seg={48} />
      <Cyl p={[0.3,0.32,0]} rt={0.17} h={0.2} c="#7dd3fc" />
      <Ball p={[0.3,0.45,0]} r={0.13} c="#fef9c3" s={[1,0.55,1]} />
      {/* ốc chỉnh thô/tinh hai bên tay kính */}
      <Cyl p={[-0.52,0.72,0.18]} rt={0.14} h={0.12} c="#7dd3fc" rot={[Math.PI/2,0,0]} />
      <Cyl p={[-0.52,0.72,-0.3]} rt={0.14} h={0.12} c="#7dd3fc" rot={[Math.PI/2,0,0]} />
      <Cyl p={[-0.52,1.12,0.16]} rt={0.1} h={0.1} c="#38bdf8" rot={[Math.PI/2,0,0]} />
    </Part>
    <Part id="eyepiece">
      <group position={[0.02,2.18,0]} rotation={[0,0,0.42]}>
        <Cyl rt={0.13} h={0.52} c="#38bdf8" />
        <Cyl p={[0,0.3,0]} rt={0.15} h={0.12} c="#334155" />
        <Ball p={[0,0.38,0]} r={0.1} c="#e0f2fe" s={[1,0.4,1]} />
        <Ring p={[0,-0.2,0]} R={0.14} r={0.03} c="#64748b" rot={[Math.PI/2,0,0]} />
      </group>
    </Part>
    <Part id="objective">
      <Cyl p={[0.3,1.48,0]} rt={0.3} rb={0.34} h={0.12} c="#93c5fd" rot={[0,0,0.12]} />
      {[[0.14,0.14,0.18],[0.34,-0.02,0],[0.5,0.1,-0.16]].map((q,i)=>(
        <group key={i} position={[q[0],1.3,q[2]]} rotation={[q[2]*0.8,0,-0.18+i*0.14]}>
          <Cyl rt={0.075} rb={0.06} h={0.3-i*0.04} c={i===1?'#fbbf24':'#cbd5e1'} />
          <Ball p={[0,-0.17+i*0.02,0]} r={0.055} c="#7dd3fc" s={[1,0.5,1]} />
        </group>
      ))}
    </Part>
    <Part id="stage">
      <Ball p={[0.3,0.92,0]} r={0.42} c="#334155" s={[1.25,0.14,0.85]} seg={48} />
    </Part>
    <Part id="slide">
      <Ball p={[0.3,1.0,0]} r={0.3} c="#bae6fd" o={0.75} s={[1.35,0.06,0.5]} seg={40} />
      <Ball p={[0.3,1.03,0]} r={0.09} c="#22c55e" s={[1.6,0.25,0.8]} />
      <Rod a={[0.02,1.04,0.12]} b={[0.2,1.04,0.05]} r={0.018} c="#94a3b8" />
      <Rod a={[0.58,1.04,-0.12]} b={[0.42,1.04,-0.05]} r={0.018} c="#94a3b8" />
    </Part>
  </group>
);

const Leaf: React.FC<{ p?: V3; s?: number }> = ({ p=[0,0,0], s=1 }) => (
  <group position={p} rotation={[0,0,0.55]} scale={s}>
    <Ball r={0.3} c="#22c55e" s={[1.55,0.85,0.16]} seg={48} />
    <Rod a={[-0.42,0,0.05]} b={[0.48,0,0.05]} r={0.018} c="#bbf7d0" />
    {[-0.25,-0.05,0.15].map(x=>(<group key={x}>
      <Rod a={[x,0,0.05]} b={[x+0.14,0.16,0.05]} r={0.01} c="#86efac" />
      <Rod a={[x,0,0.05]} b={[x+0.14,-0.16,0.05]} r={0.01} c="#86efac" />
    </group>))}
  </group>
);

const Centrifuge: React.FC = () => (
  <group position={[0.55, 0, 0.35]}>
    <Part id="centrifuge">
      <Ball p={[0,0.32,0]} r={0.52} c="#0ea5e9" s={[1,0.72,1]} seg={48} />
      <Cyl p={[0,0.68,0]} rt={0.46} h={0.07} c="#bae6fd" o={0.65} />
      <Spin speed={5} position={[0,0.72,0]}>
        {[0,1,2,3].map(i=>(
          <group key={i} position={[Math.cos(i*Math.PI/2)*0.28,0.08,Math.sin(i*Math.PI/2)*0.28]} rotation={[Math.sin(i*Math.PI/2)*0.35,0,-Math.cos(i*Math.PI/2)*0.35]}>
            <Caps len={0.18} r={0.055} c="#f8fafc" o={0.92} />
            <Ball p={[0,-0.08,0]} r={0.045} c="#f472b6" />
          </group>
        ))}
      </Spin>
      <Ball p={[0.3,0.34,0.42]} r={0.07} c="#fde047" />
    </Part>
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage }) => (
  <group position={[0, -0.95, 0]}>
    <Damp s={stage === 0 ? 1 : 0}>
      <Ball p={[0,-0.12,0]} r={1} c="#334155" s={[2.9,0.14,1.15]} seg={48} />
      <Microscope />
      <Centrifuge />
      {/* Giá ống nghiệm + đĩa petri như hình tham chiếu */}
      <group position={[1.75,0,-0.55]}>
        <Ball p={[0,0.62,0]} r={0.5} c="#fbcfe8" s={[1.5,0.14,0.55]} seg={40} />
        <Ball p={[0,0.08,0]} r={0.5} c="#f9a8d4" s={[1.5,0.12,0.55]} seg={40} />
        {[-0.55,-0.18,0.18,0.55].map((x,i)=>(
          <group key={i} position={[x,0.72,0]}>
            <Cyl rt={0.09} rb={0.075} h={0.85} c="#e0f2fe" o={0.45} open />
            <Ball p={[0,-0.42,0]} r={0.075} c="#e0f2fe" o={0.5} s={[1,0.6,1]} />
            <Cyl p={[0,-0.22+i*0.04,0]} rt={0.07} h={0.42-i*0.06} c={['#7dd3fc','#a3e635','#fde047','#f9a8d4'][i]} o={0.85} />
          </group>
        ))}
      </group>
      <group position={[1.55,0.06,0.72]}>
        <Cyl rt={0.52} h={0.07} c="#e0f2fe" o={0.5} />
        <Cyl p={[0,0.045,0]} rt={0.46} h={0.03} c="#fef3c7" />
        {Array.from({length:22},(_,i)=>{const a=i*2.4,r=0.08+(i%5)*0.07;return <Ball key={i} p={[Math.cos(a)*r,0.075,Math.sin(a)*r]} r={0.028+(i%3)*0.012} c="#fde68a" />;})}
      </group>
      <group position={[2.55,0,0.55]}>
        <Part id="pipette">
          <group rotation={[0,0,0.28]}>
            <Cyl p={[0,0.72,0]} rt={0.045} rb={0.012} h={1.05} c="#f9a8d4" o={0.85} />
            <Ball p={[0,1.32,0]} r={0.1} c="#f472b6" s={[0.85,1.25,0.85]} />
            <Ball p={[0,0.12,0]} r={0.035} c="#38bdf8" s={[0.8,1.4,0.8]} />
          </group>
        </Part>
      </group>
      <group position={[0.15,1.05,0.85]}>
        <Part id="magnifier">
          <Leaf p={[0,0,-0.06]} s={0.85} />
          <Ring R={0.46} r={0.055} c="#94a3b8" />
          <Ball r={0.43} c="#e0f2fe" o={0.22} s={[1,1,0.1]} seg={48} />
          <Ball p={[-0.16,0.2,0.06]} r={0.06} c="#ffffff" o={0.85} s={[1.7,0.5,0.2]} />
          <Rod a={[0.32,-0.32,0]} b={[0.72,-0.78,0]} r={0.075} c="#d6b48c" />
          <Ball p={[0.74,-0.8,0]} r={0.085} c="#b08968" />
        </Part>
      </group>
      {/* Chậu cây + thước đo */}
      <group position={[2.85,0,-0.75]}>
        <Cyl p={[0,0.28,0]} rt={0.3} rb={0.22} h={0.52} c="#fb923c" />
        <Cyl p={[0,0.55,0]} rt={0.33} h={0.1} c="#f97316" />
        <Tube pts={[[0,0.55,0],[0.03,0.95,0],[0,1.25,0]]} r={0.03} c="#15803d" />
        <Leaf p={[-0.22,1.08,0.05]} s={0.55} />
        <Leaf p={[0.24,1.28,0.05]} s={0.6} />
        <Caps p={[0.48,0.72,0]} len={1.25} r={0.07} c="#fde68a" />
      </group>
    </Damp>

    <Damp s={stage === 1 ? 1 : 0} to={[0, 0.15, 0]}>
      {STEPS.map((s, i) => {
        const p: V3 = [-2.6 + i * 1.04, i * 0.34, 0];
        return (
          <group key={s.id}>
            <Part id={s.id}>
              <Caps p={[p[0], p[1]/2, 0]} len={Math.max(0.08,p[1])} r={0.34} c={s.c} o={0.92} />
              <Ball p={[p[0], p[1]+0.42, 0]} r={0.2} c="#f8fafc" seg={40} />
              <Ball p={[p[0], p[1]+0.42, 0.14]} r={0.11} c={s.c} />
            </Part>
            {i < STEPS.length-1 && <Arrow a={[p[0]+0.28,p[1]+0.72,0]} b={[p[0]+0.78,p[1]+1.02,0]} c="#fde68a" r={0.028} />}
          </group>
        );
      })}
      <Flow path={[[-2.6,0.75,0.55],[-0.6,1.4,0.55],[1.4,2.05,0.55],[2.6,2.45,0.55]]} n={5} c="#fde047" r={0.06} speed={0.16} />
    </Damp>

    <Label id="microscope" p={[-1.5,3.65,0]} anchor={[-1.75,2.75,0]} />
    <Label id="eyepiece" p={[-3.0,3.05,0.3]} anchor={[-2.05,2.95,0]} />
    <Label id="objective" p={[-0.95,2.25,0.4]} anchor={[-1.45,1.55,0.1]} />
    <Label id="stage" p={[-3.05,1.05,0.5]} anchor={[-1.95,0.95,0.25]} />
    <Label id="slide" p={[-0.3,0.95,0.7]} anchor={[-1.45,1.05,0.1]} />
    <Label id="centrifuge" p={[0.85,1.2,0.35]} anchor={[0.55,0.85,0.35]} />
    <Label id="pipette" p={[2.75,1.85,0.55]} anchor={[2.45,1.35,0.55]} />
    <Label id="magnifier" p={[0.45,2.5,0.9]} anchor={[0.15,1.5,0.85]} />
    {STEPS.map((s,i)=>(
      <Label key={s.id} id={s.id} p={[-2.6+i*1.04+(i%2?0.3:-0.3),0.15+i*0.34+1.05+(i%2)*0.8,0.5]} anchor={[-2.6+i*1.04,0.15+i*0.34+0.62,0]} />
    ))}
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
  camera: [0, 2.0, 8.2],
  autoRotate: false,
};
export default def;
