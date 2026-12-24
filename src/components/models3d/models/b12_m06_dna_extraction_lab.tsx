import React from 'react';
import { ModelDef, Part, Label, Tag, Arrow, Damp, kf } from '../engine';
import { CurveArrow } from '../kits/sinh-thai';
import { Bench, Beaker, MortarPestle, Banana, BananaSlice, OnionHalf, LabBottle, SaltDish, FunnelFlask, DnaClump, DnaTube, IceCubes, Goggles } from '../kits/thi-nghiem';
import { NucleatedCell } from '../kits/nst2';

/**
 * Bài 6 Sinh 12 – Thực hành tách chiết DNA: nghiền mẫu, phá tế bào bằng
 * dung dịch chất tẩy rửa – muối, lọc bỏ cặn, rót cồn lạnh kết tủa sợi DNA
 * trắng. Dụng cụ trên cùng bàn thực hành biến đổi liên tục theo timeline.
 */
const parts: ModelDef['parts'] = [
  { id: 'mau', nameVi: 'Mẫu tế bào (chuối / hành tây)', nameEn: 'Cell sample (banana / onion)', ipa: '/sel ˈsɑːmpl/', color: '#f59e0b', descVi: 'Mẫu giàu tế bào, dễ nghiền như chuối chín, hành tây. Nghiền nát giúp phá vỡ mô và thành tế bào, giải phóng DNA từ nhiều tế bào.', descEn: 'A cell-rich, easy-to-grind sample such as ripe banana or onion; grinding breaks tissues and cell walls.' },
  { id: 'tay_rua', nameVi: 'Dung dịch chất tẩy rửa – muối', nameEn: 'Detergent and salt solution', ipa: '/dɪˈtɜːdʒənt ənd ˈsɒlt səˈluːʃn/', color: '#0284c7', descVi: 'Chất tẩy rửa hoà tan lipid của màng tế bào và màng nhân; muối trung hoà điện tích âm của DNA, giúp DNA tụ lại và tách khỏi protein.', descEn: 'Detergent dissolves membrane lipids; salt neutralises DNA charge and helps it separate from proteins.' },
  { id: 'loc', nameVi: 'Lọc bỏ cặn', nameEn: 'Filtration', ipa: '/fɪlˈtreɪʃn/', color: '#7c3aed', stages: [2, 3], descVi: 'Lọc hỗn hợp qua giấy lọc để loại bỏ cặn mô, thu dịch lọc trong chứa DNA hoà tan.', descEn: 'Filtering removes tissue debris, leaving a clear extract containing dissolved DNA.' },
  { id: 'con_lanh', nameVi: 'Cồn lạnh', nameEn: 'Cold ethanol', ipa: '/kəʊld ˈeθənɒl/', color: '#0d9488', stages: [3], descVi: 'Rót nhẹ cồn lạnh dọc thành ống tạo lớp riêng phía trên dịch lọc. DNA không tan trong cồn lạnh nên kết tủa tại mặt phân cách.', descEn: 'Cold ethanol is layered gently on the extract; DNA is insoluble in it and precipitates at the interface.' },
  { id: 'soi_dna', nameVi: 'Sợi DNA kết tủa', nameEn: 'Precipitated DNA strands', ipa: '/prɪˈsɪpɪteɪtɪd ˌdiː en ˈeɪ/', color: '#f8fafc', stages: [3], descVi: 'DNA của hàng triệu tế bào tụ lại thành sợi trắng đục, quấn được bằng que thuỷ tinh. Đây là DNA thô, còn lẫn một ít RNA và protein.', descEn: 'DNA from millions of cells clumps into white strands that can be spooled on a glass rod.' },
  { id: 'an_toan', nameVi: 'An toàn thực hành', nameEn: 'Laboratory safety', ipa: '/ləˈbɒrətri ˈseɪfti/', color: '#dc2626', descVi: 'Đeo găng tay, kính bảo hộ; không nếm mẫu và hoá chất; để cồn xa ngọn lửa; rửa tay và xử lí chất thải đúng quy định sau khi làm.', descEn: 'Wear gloves and goggles, keep ethanol away from flames, wash hands and dispose of waste properly.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Bench p={[0, -1.68, 0]} w={10} d={3} />
        <Part id="mau"><group position={[-3.95, -1.15, 0.2]} rotation={[-0.12, 0.35, 0.05]}><Banana p={[0, 0, 0]} s={1.35} /></group>{[[-2.0, 0.85, 0], [-1.55, 0.95, 0.4], [-2.4, 1.0, 1.1]].map(([x, z, r], i) => <BananaSlice key={i} p={[x, -1.52, z]} s={1.25} rot={[0.08, r, 0]} />)}<OnionHalf p={[-1.7, -0.92, -0.35]} s={1.1} rot={[-0.12, 0.25, 0]} /><MortarPestle p={[0.75, -1.6, 0]} s={1.5} /></Part>
        <Part id="an_toan"><Goggles p={[3.9, -1.0, 0.1]} s={1.05} rot={[0.1, -0.4, 0]} /></Part>
        <Tag show={stage === 0} p={[-3.4, 1.0, 0]} tone="amber">Chuối chín hoặc hành tây</Tag><Tag show={stage === 0} p={[0.9, 1.9, 0]} tone="slate">Nghiền nát: phá mô và thành tế bào</Tag><Tag show={stage === 0} p={[3.9, 0.1, 0]} tone="rose">Đeo kính, găng tay</Tag><Tag show={stage === 0} p={[0, -2.45, 0]} tone="slate">Mẫu nhiều tế bào, càng nhuyễn càng thu được nhiều DNA</Tag>
      </Damp>
      <Damp exact s={w(1)}>
        <Bench p={[-1.7, -1.68, 0]} w={6.8} d={3} />
        <Part id="tay_rua"><LabBottle p={[-4.3, -1.6, 0]} s={1.35} label="NƯỚC RỬA BÁT" sub="chất tẩy rửa" squeeze cap="#d9534f" c="#7cc26a" /><SaltDish p={[-2.75, -1.6, 0.6]} s={1.0} /></Part>
        <Part id="mau"><Beaker p={[-0.55, -1.6, 0]} s={1.35} level={0.55} c="#e6d18e" foam><mesh position={[0.24, 1.15, 0]} rotation={[0, 0, -0.28]}><cylinderGeometry args={[0.035, 0.035, 2.2, 24]} /><meshPhysicalMaterial color="#d9edf6" transparent opacity={0.6} roughness={0.04} clearcoat={1} /></mesh></Beaker></Part>
        <Arrow a={[0.75, -0.3, 0.2]} b={[1.55, 0.1, 0.2]} c="#475569" r={0.035} /><NucleatedCell p={[3.5, 0.35, 0]} r={1.4} /><DnaClump p={[3.75, 0.55, 0.7]} n={34} w={0.5} h={1.9} rot={[0, 0, -0.6]} />
        <Tag show={stage === 1} p={[-4.3, 1.2, 0]} tone="emerald">Chất tẩy rửa</Tag><Tag show={stage === 1} p={[-2.75, -0.55, 0.6]} tone="slate">Muối ăn</Tag><Tag show={stage === 1} p={[-0.4, 2.2, 0]} tone="sky">Khuấy nhẹ, để yên vài phút</Tag><Tag show={stage === 1} p={[3.5, 2.35, 0]} tone="amber">Màng tế bào, màng nhân tan ra</Tag><Tag show={stage === 1} p={[3.5, -1.5, 0]} tone="emerald">DNA thoát khỏi nhân</Tag><Tag show={stage === 1} p={[0, -2.45, 0]} tone="slate">Muối trung hoà điện tích âm của DNA, giúp DNA tụ lại. Khuấy mạnh làm đứt DNA</Tag>
      </Damp>
      <Damp exact s={w(2)}>
        <Bench p={[0, -1.98, 0]} w={7.5} d={2.8} />
        <Part id="loc"><FunnelFlask p={[0, -1.9, 0]} s={1.4} /></Part><Part id="mau"><group position={[-1.75, 2.0, 0]} rotation={[0, 0, -1.15]}><Beaker p={[0, -0.6, 0]} s={0.95} level={0.3} c="#e6d18e" /></group><mesh position={[-0.62, 1.95, 0]} rotation={[0, 0, 0.12]}><cylinderGeometry args={[0.055, 0.035, 0.85, 20]} /><meshPhysicalMaterial color="#e6d18e" transparent opacity={0.85} roughness={0.12} clearcoat={0.8} /></mesh></Part>
        <Tag show={stage === 2} p={[2.5, 1.75, 0]} tone="slate">Giấy lọc giữ lại cặn mô</Tag><Tag show={stage === 2} p={[2.6, -0.9, 0]} tone="amber">Dịch lọc chứa DNA hoà tan</Tag><Tag show={stage === 2} p={[-2.9, -0.4, 0]} tone="slate">Chưa nhìn thấy DNA ở bước này</Tag>
      </Damp>
      <Damp exact s={w(3)}>
        <Part id="con_lanh"><Beaker p={[-3.6, -2.0, 0]} s={1.45} r={0.8} h={1.25} level={0} ><IceCubes p={[0, 0.08, 0]} r={0.66} /></Beaker><LabBottle p={[-3.6, -1.55, 0]} s={1.35} label="CỒN" sub="để lạnh trước" c="#d9eef6" o={0.5} /></Part>
        <Part id="soi_dna"><DnaTube p={[0.2, -2.05, 0]} s={1.35} /></Part>
        <CurveArrow pts={[[-2.6, 1.3, 0.3], [-1.6, 2.2, 0.3], [-0.55, 2.0, 0.3]]} c="#2c7a9b" r={0.035} />
        <Part id="soi_dna"><group position={[3.7, 0.6, 0]}><mesh rotation={[0, 0, -0.5]}><cylinderGeometry args={[0.06, 0.06, 3.0, 28]} /><meshPhysicalMaterial color="#d9edf6" transparent opacity={0.65} roughness={0.04} clearcoat={1} /></mesh><DnaClump p={[-0.62, -1.05, 0]} n={46} w={0.36} h={0.95} rot={[0, 0, -0.5]} o={0.9} /></group></Part>
        <Tag show={stage === 3} p={[-3.6, 1.15, 0]} tone="sky">Cồn lạnh</Tag><Tag show={stage === 3} p={[1.95, 1.05, 0.4]} tone="sky">Lớp cồn ở trên</Tag><Tag show={stage === 3} p={[2.05, -0.05, 0.4]} tone="emerald">Sợi DNA trắng ở mặt phân cách</Tag><Tag show={stage === 3} p={[1.9, -1.35, 0.4]} tone="amber">Dịch lọc</Tag><Tag show={stage === 3} p={[4.3, 2.3, 0]} tone="slate">Quấn DNA lên que</Tag><Tag show={stage === 3} p={[0.4, -2.65, 0]} tone="rose">Để cồn xa ngọn lửa. Rót nhẹ dọc thành ống, không lắc</Tag>
      </Damp>
      <Label id="mau" p={[-1.6, 2.5, 0.4]} anchor={[-0.8, 0.6, 0.3]} onlySelected /><Label id="tay_rua" p={[-3.6, 2.2, 0.4]} anchor={[-4.2, 0.5, 0.3]} onlySelected /><Label id="loc" p={[2.4, 2.7, 0.4]} anchor={[0.6, 1.4, 0.3]} onlySelected /><Label id="con_lanh" p={[-2.2, 2.7, 0.4]} anchor={[-3.4, 0.2, 0.3]} onlySelected /><Label id="soi_dna" p={[1.6, 2.8, 0.4]} anchor={[0.4, 0.4, 0.4]} onlySelected /><Label id="an_toan" p={[3.9, 1.6, 0.4]} anchor={[3.9, -0.8, 0.3]} onlySelected />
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
  transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
