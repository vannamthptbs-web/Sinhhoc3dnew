import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Bob, Cyl, Ring, kf, kfV3, clamp01 } from '../engine';
import { OrgBall, V3 } from './b11_shared';

/**
 * Bài 6 Sinh 12 – Thực hành tách chiết DNA: nghiền mẫu, phá tế bào bằng
 * dung dịch chất tẩy rửa – muối, lọc bỏ cặn, rót cồn lạnh kết tủa sợi DNA
 * trắng. Dụng cụ trên cùng bàn thực hành biến đổi liên tục theo timeline.
 */
const parts: ModelDef['parts'] = [
  { id: 'mau', nameVi: 'Mẫu tế bào (chuối / hành tây)', nameEn: 'Cell sample (banana / onion)', ipa: '/sel ˈsɑːmpl/', color: '#f59e0b', descVi: 'Mẫu giàu tế bào, dễ nghiền như chuối chín, hành tây. Nghiền nát giúp phá vỡ mô và thành tế bào, giải phóng DNA từ nhiều tế bào.', descEn: 'A cell-rich, easy-to-grind sample such as ripe banana or onion; grinding breaks tissues and cell walls.' },
  { id: 'tay_rua', nameVi: 'Dung dịch chất tẩy rửa – muối', nameEn: 'Detergent and salt solution', ipa: '/dɪˈtɜːdʒənt/', color: '#0284c7', descVi: 'Chất tẩy rửa hoà tan lipid của màng tế bào và màng nhân; muối trung hoà điện tích âm của DNA, giúp DNA tụ lại và tách khỏi protein.', descEn: 'Detergent dissolves membrane lipids; salt neutralises DNA charge and helps it separate from proteins.' },
  { id: 'loc', nameVi: 'Lọc bỏ cặn', nameEn: 'Filtration', ipa: '/fɪlˈtreɪʃn/', color: '#7c3aed', stages: [2, 3], descVi: 'Lọc hỗn hợp qua giấy lọc để loại bỏ cặn mô, thu dịch lọc trong chứa DNA hoà tan.', descEn: 'Filtering removes tissue debris, leaving a clear extract containing dissolved DNA.' },
  { id: 'con_lanh', nameVi: 'Cồn lạnh', nameEn: 'Cold ethanol', ipa: '/kəʊld ˈeθənɒl/', color: '#0d9488', stages: [3], descVi: 'Rót nhẹ cồn lạnh dọc thành ống tạo lớp riêng phía trên dịch lọc. DNA không tan trong cồn lạnh nên kết tủa tại mặt phân cách.', descEn: 'Cold ethanol is layered gently on the extract; DNA is insoluble in it and precipitates at the interface.' },
  { id: 'soi_dna', nameVi: 'Sợi DNA kết tủa', nameEn: 'Precipitated DNA strands', ipa: '/prɪˈsɪpɪteɪtɪd ˌdiː en ˈeɪ/', color: '#f8fafc', stages: [3], descVi: 'DNA của hàng triệu tế bào tụ lại thành sợi trắng đục, quấn được bằng que thuỷ tinh. Đây là DNA thô, còn lẫn một ít RNA và protein.', descEn: 'DNA from millions of cells clumps into white strands that can be spooled on a glass rod.' },
  { id: 'an_toan', nameVi: 'An toàn thực hành', nameEn: 'Laboratory safety', ipa: '/ˈseɪfti/', color: '#dc2626', descVi: 'Đeo găng tay, kính bảo hộ; không nếm mẫu và hoá chất; để cồn xa ngọn lửa; rửa tay và xử lí chất thải đúng quy định sau khi làm.', descEn: 'Wear gloves and goggles, keep ethanol away from flames, wash hands and dispose of waste properly.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const mash = kf(t, [0, 1, 1, 1]); // mẫu bị nghiền nát
  const pour = kf(t, [0, 1, 1, 1]); // chai tẩy rửa nghiêng rót
  const filterIn = Math.max(0.001, kf(t, [0.001, 0.001, 1, 1]));
  const tubeIn = Math.max(0.001, kf(t, [0.001, 0.001, 0.55, 1]));
  const dnaGrow = kf(t, [0, 0, 0, 1]);
  const mortarX = kf(t, [-0.6, -0.6, -2.9, -3.4]);
  return (
    <group>
      {/* Bàn thực hành */}
      <OrgBall p={[0, -2.35, -0.3]} r={1} c="#bae6fd" s={[4.6, 0.32, 1.5]} amp={0.005} />
      <OrgBall p={[0, -2.62, -0.3]} r={1} c="#7dd3fc" s={[4.6, 0.18, 1.5]} amp={0.005} />

      {/* Cối + mẫu chuối bị nghiền */}
      <group position={[mortarX, -1.55, 0.15]}>
        <OrgBall r={0.95} c="#94a3b8" s={[1.25, 0.62, 1]} amp={0.015} />
        <OrgBall p={[0, 0.32, 0.1]} r={0.8} c="#e2e8f0" s={[1.18, 0.42, 0.92]} amp={0.015} />
        <Part id="mau">
          <Tube pts={[[-0.75, 0.75 - mash * 0.35, 0.25], [-0.25, 1.15 - mash * 0.6, 0.3], [0.35, 1.05 - mash * 0.55, 0.25], [0.8, 0.6 - mash * 0.25, 0.2]]} r={0.21 - mash * 0.05} c="#fbbf24" seg={50} />
          {Array.from({ length: 7 }, (_, i) => (
            <Ball key={i} p={[-0.65 + i * 0.22, 0.52 + (i % 3) * 0.09, 0.42]} r={0.13 * mash + 0.001} c={i % 2 ? '#fde68a' : '#f59e0b'} />
          ))}
        </Part>
        {/* chày nghiền */}
        <group position={[0.55 - mash * 0.35, 1.15 - mash * 0.5, 0.45]} rotation={[0, 0, -0.7 + mash * 0.35]}>
          <Cyl rt={0.11} rb={0.16} h={1.15} c="#cbd5e1" />
          <Ball p={[0, 0.62, 0]} r={0.15} c="#94a3b8" />
        </group>
      </group>

      {/* Chai dung dịch tẩy rửa – muối nghiêng rót, bọt nổi lên */}
      <Part id="tay_rua" position={kfV3(t, [[2.85, -0.75, 0.2], [1.15, 0.95, 0.35], [3.35, -0.85, 0.1], [3.6, -0.9, 0.05]])} rotation={[0, 0, pour * -0.85]}>
        <OrgBall r={0.52} c="#38bdf8" o={0.75} s={[0.82, 1.25, 0.82]} amp={0.015} />
        <Cyl p={[0, 0.78, 0]} rt={0.17} rb={0.2} h={0.42} c="#0284c7" />
        <Ball p={[0, 0.05, 0.42]} r={0.2} c="#e0f2fe" s={[1.15, 1.4, 0.35]} />
        {[-0.18, 0.05, 0.24].map((x, i) => <Ball key={i} p={[x, -0.25 + i * 0.22, 0.4]} r={0.09} c="#ffffff" o={0.9} />)}
      </Part>
      {stage === 1 && <Flow path={[[0.62, 0.72, 0.4], [0.05, 0.15, 0.4], [-0.55, -0.75, 0.4]]} n={4} c="#7dd3fc" r={0.06} speed={0.55} />}
      {stage >= 1 && (
        <group position={[mortarX, -0.72, 0.55]}>
          {Array.from({ length: 8 }, (_, i) => (
            <Bob key={i} amp={0.045} speed={1.3} phase={i * 0.7}>
              <Ball p={[-0.75 + i * 0.21, (i % 3) * 0.1, 0]} r={0.1 + (i % 3) * 0.025} c="#ffffff" o={0.88} />
            </Bob>
          ))}
        </group>
      )}
      <Tag show={stage === 1} p={[-0.6, 0.55, 0.5]} tone="sky">Khuấy nhẹ, để yên vài phút</Tag>

      {/* Phễu lọc + giấy lọc */}
      <Part id="loc" position={[0.35, 0.55, 0.2]} scale={filterIn}>
        <Cyl rt={1.0} rb={0.16} h={1.05} c="#c4b5fd" o={0.8} />
        <Cyl p={[0, 0.18, 0.06]} rt={0.82} rb={0.2} h={0.72} c="#ffffff" o={0.92} />
        <Cyl p={[0, -0.85, 0]} rt={0.13} rb={0.13} h={0.75} c="#a78bfa" o={0.85} />
        {Array.from({ length: 6 }, (_, i) => (
          <Ball key={i} p={[-0.5 + i * 0.2, 0.42 - (i % 2) * 0.12, 0.45]} r={0.11} c={i % 2 ? '#f59e0b' : '#fde68a'} />
        ))}
      </Part>
      {stage === 2 && <Flow path={[[0.35, -0.75, 0.35], [0.35, -1.25, 0.35], [0.35, -1.65, 0.35]]} n={3} c="#fbbf24" r={0.055} speed={0.5} />}
      <Tag show={stage === 2} p={[0.35, 1.95, 0.3]} tone="slate">Cặn ở lại trên giấy lọc</Tag>

      {/* Ống nghiệm: dịch lọc + lớp cồn lạnh + sợi DNA */}
      <group position={[1.85, -0.85, 0.3]} scale={tubeIn}>
        <Cyl rt={0.52} rb={0.46} h={2.5} c="#e0f2fe" o={0.3} />
        <OrgBall p={[0, -1.28, 0]} r={0.47} c="#bae6fd" o={0.45} s={[1, 0.45, 1]} amp={0.01} />
        <Ring p={[0, 1.26, 0]} R={0.52} r={0.045} c="#7dd3fc" rot={[Math.PI / 2, 0, 0]} />
        {/* dịch lọc màu vàng nhạt */}
        <Cyl p={[0, -0.72, 0.02]} rt={0.44} rb={0.42} h={1.05} c="#fde68a" o={0.85} />
        {/* lớp cồn lạnh phía trên */}
        <Part id="con_lanh">
          <Cyl p={[0, 0.42, 0.02]} rt={0.44} rb={0.44} h={1.15 * Math.max(dnaGrow, 0.001)} c="#99f6e4" o={0.55} />
        </Part>
        {/* sợi DNA trắng tại mặt phân cách, quấn lên que */}
        <Part id="soi_dna">
          {Array.from({ length: 5 }, (_, k) => (
            <Tube key={k} pts={Array.from({ length: 9 }, (_, i) => {
              const a = i * 1.15 + k * 1.3;
              return [Math.cos(a) * (0.3 - i * 0.018), -0.12 + (i / 8) * 1.05 * dnaGrow, 0.16 + Math.sin(a) * 0.14] as V3;
            })} r={0.045} c="#ffffff" seg={60} />
          ))}
          <group position={[0.12, 1.15, 0.25]} rotation={[0, 0, 0.35]}>
            <Cyl rt={0.045} rb={0.045} h={1.7} c="#cbd5e1" />
            <Ball p={[0, -0.72, 0.05]} r={0.17 * dnaGrow + 0.001} c="#ffffff" s={[1.25, 0.85, 0.9]} />
          </group>
        </Part>
      </group>
      <Tag show={stage === 3} p={[1.85, 1.15, 0.5]} tone="emerald">Sợi DNA trắng ở mặt phân cách</Tag>

      {/* Kính bảo hộ + găng tay tượng trưng an toàn */}
      <Part id="an_toan" position={[-3.55, 1.85, 0.2]}>
        <Ring p={[-0.34, 0, 0.15]} R={0.3} r={0.05} c="#dc2626" />
        <Ring p={[0.34, 0, 0.15]} R={0.3} r={0.05} c="#dc2626" />
        <Tube pts={[[-0.08, 0.08, 0.15], [0, 0.16, 0.15], [0.08, 0.08, 0.15]]} r={0.04} c="#dc2626" seg={16} />
        <Ball p={[-0.34, 0, 0.12]} r={0.26} c="#bae6fd" o={0.45} s={[1, 1, 0.3]} />
        <Ball p={[0.34, 0, 0.12]} r={0.26} c="#bae6fd" o={0.45} s={[1, 1, 0.3]} />
      </Part>
      <Tag show={stage === 0} p={[-0.6, 1.35, 0.3]} tone="amber">Nghiền nát mẫu chuối</Tag>
      {stage === 3 && <Arrow a={[2.85, 0.9, 0.5]} b={[2.25, 0.35, 0.5]} c="#0d9488" r={0.035} />}

      <Label id="mau" p={[-2.6, 0.15, 0.3]} anchor={[-3.15, -0.85, 0.35]} />
      <Label id="tay_rua" p={[3.55, 0.75, 0.2]} anchor={[3.45, -0.35, 0.25]} />
      <Label id="loc" p={[-0.85, 2.35, 0.2]} anchor={[0.05, 1.15, 0.25]} />
      <Label id="con_lanh" p={[3.6, 1.95, 0.4]} anchor={[2.25, 0.15, 0.4]} />
      <Label id="soi_dna" p={[0.35, -2.0, 0.5]} anchor={[1.8, -0.95, 0.5]} onlySelected />
      <Label id="an_toan" p={[-3.55, 2.85, 0.2]} anchor={[-3.55, 2.15, 0.25]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m06_dna_extraction_lab',
  titleVi: 'Thực hành tách chiết DNA',
  titleEn: 'Practical: DNA Extraction',
  source: 'SGK Sinh học 12 KNTT – Bài 6',
  parts,
  stages: [
    { titleVi: 'Nghiền mẫu', titleEn: 'Grinding the sample', descVi: 'Nghiền nát mẫu chuối (hoặc hành tây) trong cối để phá vỡ mô và thành tế bào. Đeo găng tay, kính bảo hộ khi thực hành.', descEn: 'Grind banana or onion to break tissues and cell walls; wear gloves and goggles.' },
    { titleVi: 'Phá tế bào', titleEn: 'Breaking cells open', descVi: 'Cho mẫu vào dung dịch chất tẩy rửa – muối ấm, khuấy nhẹ và để yên: chất tẩy rửa phá màng tế bào, màng nhân; muối giúp DNA tách khỏi protein.', descEn: 'Add warm detergent–salt solution and stir gently: detergent breaks membranes, salt frees DNA from proteins.' },
    { titleVi: 'Lọc bỏ cặn', titleEn: 'Filtration', descVi: 'Lọc hỗn hợp qua giấy lọc, loại bỏ cặn mô, thu dịch lọc trong chứa DNA hoà tan vào ống nghiệm.', descEn: 'Filter out tissue debris and collect the clear DNA-containing extract.' },
    { titleVi: 'Kết tủa DNA bằng cồn lạnh', titleEn: 'Precipitating DNA', descVi: 'Rót nhẹ cồn lạnh dọc thành ống tạo lớp riêng; DNA không tan trong cồn lạnh nên kết tủa thành sợi trắng tại mặt phân cách, quấn lấy bằng que thuỷ tinh.', descEn: 'Layer cold ethanol gently; DNA precipitates as white strands at the interface and can be spooled on a glass rod.' },
  ],
  Scene,
  camera: [0, 0.1, 10.6],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  transitionSec: 4,
};
export default def;
