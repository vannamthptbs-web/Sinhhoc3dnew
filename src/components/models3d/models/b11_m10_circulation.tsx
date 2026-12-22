import React from 'react';
import { ModelDef, Part, Label, Flow, Tag, kf } from '../engine';
import {
  HeartGLB, BodyGLB, AirwayGLB, Loft, Membrane, Leaflet, TissueBlob,
  VesselLoft, V3,
} from '../kits/organ';
import { Dots, seeded } from './b11_shared';

const parts: ModelDef['parts'] = [
  { id: 'atrium', nameVi: 'Tâm nhĩ (phải – trái)', nameEn: 'Atria', ipa: '/ˈeɪtriə/', color: '#f472b6', stages: [0], descVi: 'Hai ngăn trên nhận máu từ tĩnh mạch: tâm nhĩ phải nhận máu nghèo O₂ từ cơ thể, tâm nhĩ trái nhận máu giàu O₂ từ phổi.', descEn: 'The upper chambers receive blood: right atrium from the body, left atrium from the lungs.' },
  { id: 'ventricle', nameVi: 'Tâm thất (phải – trái)', nameEn: 'Ventricles', ipa: '/ˈventrɪklz/', color: '#dc2626', stages: [0], descVi: 'Hai ngăn dưới bơm máu vào động mạch; tâm thất trái thành dày nhất vì bơm máu đi khắp cơ thể (vòng lớn).', descEn: 'The lower chambers pump blood into arteries; the left ventricle wall is thickest.' },
  { id: 'valve', nameVi: 'Van tim', nameEn: 'Heart valves', ipa: '/hɑːt vælvz/', color: '#f59e0b', stages: [0], descVi: 'Van nhĩ – thất (ba lá bên phải, hai lá bên trái) và van bán nguyệt giữ máu chảy một chiều: nhĩ → thất → động mạch.', descEn: 'Atrioventricular and semilunar valves keep blood flowing one way.' },
  { id: 'aorta', nameVi: 'Động mạch chủ', nameEn: 'Aorta', ipa: '/eɪˈɔːtə/', color: '#ef4444', stages: [0], descVi: 'Động mạch lớn nhất, đưa máu giàu O₂ từ tâm thất trái đi nuôi cơ thể (vòng tuần hoàn lớn).', descEn: 'The largest artery, carrying oxygen-rich blood from the left ventricle to the body.' },
  { id: 'pulmonary_vessels', nameVi: 'Động – tĩnh mạch phổi', nameEn: 'Pulmonary artery & vein', ipa: '/ˈpʌlmənəri/', color: '#0284c7', stages: [0], descVi: 'Động mạch phổi đưa máu nghèo O₂ từ tâm thất phải lên phổi; tĩnh mạch phổi đưa máu giàu O₂ về tâm nhĩ trái. Đây là ngoại lệ: động mạch chứa máu nghèo O₂.', descEn: 'The pulmonary artery carries oxygen-poor blood to the lungs; the pulmonary vein returns oxygen-rich blood.' },
  { id: 'pulmonary_circuit', nameVi: 'Vòng tuần hoàn nhỏ', nameEn: 'Pulmonary circuit', ipa: '/ˈpʌlmənəri ˈsɜːkɪt/', color: '#38bdf8', stages: [1], descVi: 'Tâm thất phải → động mạch phổi → mao mạch phổi (nhận O₂, thải CO₂) → tĩnh mạch phổi → tâm nhĩ trái.', descEn: 'Right ventricle → pulmonary artery → lung capillaries → pulmonary vein → left atrium.' },
  { id: 'systemic_circuit', nameVi: 'Vòng tuần hoàn lớn', nameEn: 'Systemic circuit', ipa: '/sɪˈstemɪk ˈsɜːkɪt/', color: '#ef4444', stages: [1], descVi: 'Tâm thất trái → động mạch chủ → mao mạch cơ thể (cấp O₂, dinh dưỡng; nhận CO₂, chất thải) → tĩnh mạch chủ → tâm nhĩ phải.', descEn: 'Left ventricle → aorta → body capillaries → vena cava → right atrium.' },
  { id: 'lungs', nameVi: 'Phổi', nameEn: 'Lungs', ipa: '/lʌŋz/', color: '#fb7185', stages: [1], descVi: 'Nơi máu trao đổi khí: nhận O₂, thải CO₂ qua mao mạch quanh phế nang.', descEn: 'Where blood exchanges gases: takes up O₂ and releases CO₂.' },
  { id: 'open_system', nameVi: 'Hệ tuần hoàn hở', nameEn: 'Open circulatory system', ipa: '/ˈəʊpən ˌsɜːkjəˈleɪtəri/', color: '#f59e0b', stages: [2], descVi: 'Tim ống bơm dịch tuần hoàn vào khoang cơ thể, dịch tiếp xúc trực tiếp với tế bào rồi về tim qua lỗ tim. Áp lực thấp, chậm (côn trùng, tôm, ốc…).', descEn: 'A tubular heart pumps fluid into body cavities where it bathes cells directly; low pressure and slow.' },
  { id: 'closed_system', nameVi: 'Hệ tuần hoàn kín', nameEn: 'Closed circulatory system', ipa: '/kləʊzd ˌsɜːkjəˈleɪtəri/', color: '#dc2626', stages: [2], descVi: 'Máu lưu thông trong mạch kín, trao đổi qua thành mao mạch. Áp lực cao, nhanh, điều hoà tốt (giun đốt, mực, động vật có xương sống).', descEn: 'Blood stays inside vessels and exchanges through capillary walls; high pressure and fast.' },
  { id: 'single', nameVi: 'Tuần hoàn đơn (cá)', nameEn: 'Single circulation (fish)', ipa: '/ˈsɪŋɡl ˌsɜːkjəˈleɪʃn/', color: '#0284c7', stages: [3], descVi: 'Một vòng tuần hoàn, tim 2 ngăn (1 tâm nhĩ, 1 tâm thất), máu qua tim một lần; máu ở tim là máu nghèo O₂, qua mang mới giàu O₂.', descEn: 'One circuit, two-chambered heart; blood passes through the heart once and is oxygenated at the gills.' },
  { id: 'amphibian', nameVi: 'Tim 3 ngăn (lưỡng cư)', nameEn: 'Three-chambered heart', ipa: '/θriː ˈtʃeɪmbəd hɑːt/', color: '#7c3aed', stages: [3], descVi: 'Lưỡng cư: 2 tâm nhĩ, 1 tâm thất chung nên máu giàu và nghèo O₂ pha trộn một phần; bò sát có vách hụt ngăn tâm thất (cá sấu 4 ngăn).', descEn: 'Amphibians have two atria and one ventricle, so oxygen-rich and oxygen-poor blood partly mix.' },
  { id: 'double', nameVi: 'Tuần hoàn kép (chim, thú)', nameEn: 'Double circulation', ipa: '/ˈdʌbl ˌsɜːkjəˈleɪʃn/', color: '#dc2626', stages: [3], descVi: 'Hai vòng lớn – nhỏ, tim 4 ngăn, máu qua tim hai lần; máu giàu và nghèo O₂ tách hoàn toàn, hiệu quả trao đổi chất cao.', descEn: 'Two circuits and a four-chambered heart; oxygen-rich and oxygen-poor blood are fully separated.' },
];


/* ------------------------------------------------------------------ */
/* GĐ3 trái: châu chấu — hệ hở (tim ống lưng, dịch tràn khoang)        */
/* ------------------------------------------------------------------ */

const Grasshopper: React.FC = () => {
  const hemolymph = React.useMemo(() => {
    const rnd = seeded(77);
    return Array.from({ length: 46 }, () => {
      const x = -1.25 + rnd() * 2.6;
      const taper = 1 - Math.max(0, x - 0.4) * 0.32;
      return {
        p: [x, -0.28 + rnd() * 0.55 * taper, 0.16 + rnd() * 0.12] as V3,
        s: 0.65 + rnd() * 0.75,
      };
    });
  }, []);
  const leg = (z: number, c: string, key: string) => (
    <group key={key}>
      {/* chân trước + chân giữa: đùi – ống – bàn có đốt */}
      <Loft pts={[[-1.02, -0.28, z], [-1.34, -0.82, z + 0.06], [-1.2, -1.34, z + 0.1]]}
        radii={[0.075, 0.05, 0.028]} c={c} seg={36} radial={12} noise={0.03} seed={21} />
      <Loft pts={[[-0.52, -0.32, z], [-0.78, -0.92, z + 0.07], [-0.42, -1.38, z + 0.1]]}
        radii={[0.08, 0.052, 0.028]} c={c} seg={36} radial={12} noise={0.03} seed={22} />
      {/* chân sau nhảy: đùi to gấp, ống dài mảnh, bàn chân */}
      <Loft pts={[[-0.12, -0.18, z], [0.34, 0.16, z + 0.05], [0.78, 0.34, z + 0.07]]}
        radii={[[0.13, 0.19], [0.15, 0.22], [0.07, 0.1]]} c={c} seg={40} radial={16} noise={0.035} seed={23} />
      <Loft pts={[[0.78, 0.34, z + 0.07], [0.9, -0.55, z + 0.1], [0.96, -1.34, z + 0.12]]}
        radii={[0.042, 0.034, 0.026]} c={c} seg={40} radial={10} noise={0.02} seed={24} />
      <Loft pts={[[0.96, -1.34, z + 0.12], [1.22, -1.42, z + 0.13]]}
        radii={[0.026, 0.014]} c={c} seg={14} radial={8} />
    </group>
  );
  return (
    <group position={[-2.35, -0.05, 0]}>
      {leg(-0.3, '#5f7038', 'far')}
      {/* thân một lưới loft phân đốt, vỏ trong mờ thấy khoang cơ thể */}
      <Loft
        pts={[[-1.52, 0.2, 0], [-1.28, 0.24, 0], [-0.85, 0.24, 0], [-0.3, 0.18, 0], [0.35, 0.1, 0], [0.95, 0.0, 0], [1.42, -0.1, 0], [1.66, -0.14, 0]]}
        radii={[[0.1, 0.16], [0.21, 0.31], [0.31, 0.43], [0.33, 0.45], [0.3, 0.4], [0.24, 0.32], [0.13, 0.19], [0.03, 0.05]]}
        c="#7d8f4a" o={0.38} rough={0.42} seg={84} radial={26} noise={0.028} seed={31} ridge={[0.04, 10]}
      />
      {/* ống tiêu hoá chạy dọc khoang + thể mỡ hai bên */}
      <Loft pts={[[-1.38, 0.12, 0], [-0.7, 0.06, 0], [0.2, -0.02, 0], [1.0, -0.1, 0], [1.5, -0.14, 0]]}
        radii={[0.09, 0.14, 0.15, 0.11, 0.05]} c="#b99b5e" rough={0.55} seg={56} radial={16} noise={0.05} seed={32} ridge={[0.05, 7]} />
      {[[-0.75, -0.18, 0.2], [-0.15, -0.24, 0.22], [0.5, -0.2, 0.19], [1.05, -0.2, 0.14]].map((p, i) => (
        <TissueBlob key={i} p={p as V3} r={0.14} s={[1.35, 0.72, 0.62]} c="#e6d29a" seed={40 + i} rough={0.66} />
      ))}
      {/* tim ống lưng: chuỗi buồng co bóp, lỗ tim hai bên, động mạch chủ ra đầu */}
      <Loft pts={[[-1.42, 0.38, 0], [-0.8, 0.52, 0], [0, 0.46, 0], [0.8, 0.34, 0], [1.45, 0.12, 0]]}
        radii={[0.045, 0.085, 0.095, 0.085, 0.05]} c="#c0453e" rough={0.4} seg={72} radial={16}
        noise={0.02} seed={33} ridge={[0.17, 8]} />
      {[-0.95, -0.45, 0.05, 0.55, 1.0].map((x, i) => (
        <TissueBlob key={i} p={[x, 0.5 - Math.abs(x) * 0.09, 0.085]} r={0.038} s={[1, 0.8, 0.45]} c="#5e1f1c" seed={50 + i} />
      ))}
      {/* chuỗi hạch thần kinh bụng */}
      <Loft pts={[[-1.3, -0.22, 0], [-0.4, -0.3, 0], [0.6, -0.3, 0], [1.4, -0.24, 0]]}
        radii={[0.032, 0.038, 0.034, 0.02]} c="#e8ddc0" rough={0.55} seg={48} radial={10} ridge={[0.22, 9]} />
      {/* dịch tuần hoàn tràn khoang, tiếp xúc trực tiếp tế bào */}
      <Dots items={hemolymph} r={0.033} c="#d9932e" o={0.92} />
      <Flow path={[[1.35, 0.16, 0.16], [0.5, 0.42, 0.18], [-0.5, 0.54, 0.18], [-1.38, 0.4, 0.16]]}
        n={5} c="#f87171" r={0.055} speed={0.42} />
      <Flow path={[[-1.2, -0.05, 0.34], [-0.2, -0.28, 0.38], [0.8, -0.24, 0.34], [1.35, -0.05, 0.26]]}
        n={4} c="#fbbf24" r={0.05} speed={0.3} offset={0.45} />
      {/* đầu: mắt kép, râu dài, miệng */}
      <TissueBlob p={[-1.44, 0.34, 0.17]} r={0.135} s={[0.78, 1.18, 0.55]} c="#6b4a2f" seed={61} rough={0.34} />
      <TissueBlob p={[-1.44, 0.34, -0.17]} r={0.135} s={[0.78, 1.18, 0.55]} c="#5d3f28" seed={62} rough={0.34} />
      <Loft pts={[[-1.56, 0.44, 0.09], [-2.05, 0.88, 0.16], [-2.42, 1.22, 0.2]]}
        radii={[0.02, 0.015, 0.007]} c="#5f7038" seg={36} radial={8} ridge={[0.1, 14]} />
      <Loft pts={[[-1.56, 0.44, -0.09], [-2.0, 0.82, -0.16], [-2.3, 1.12, -0.2]]}
        radii={[0.02, 0.015, 0.007]} c="#556636" seg={36} radial={8} ridge={[0.1, 14]} />
      <Loft pts={[[-1.58, 0.02, 0.06], [-1.7, -0.14, 0.09]]} radii={[0.035, 0.018]} c="#6b7d3e" seg={12} radial={8} />
      {/* cánh xếp dọc lưng, gân cánh */}
      <Membrane origin={[-0.72, 0.56, 0.12]} axisU={[0, 0.3, 1]} axisV={[1, -0.16, -0.04]}
        width={0.4} length={2.25} taper={0.62} curl={0.08} bend={-0.08} c="#e2d4ac" o={0.28} seed={63} />
      <Loft pts={[[-0.72, 0.58, 0.2], [0.3, 0.44, 0.22], [1.42, 0.22, 0.16]]}
        radii={[0.018, 0.015, 0.008]} c="#a68d55" seg={40} radial={7} />
      <Loft pts={[[-0.7, 0.54, 0.05], [0.35, 0.36, 0.07], [1.38, 0.16, 0.05]]}
        radii={[0.014, 0.012, 0.007]} c="#a68d55" seg={40} radial={7} />
      {leg(0.3, '#71823f', 'near')}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* GĐ3 phải: giun đất — hệ kín phân đốt                                */
/* ------------------------------------------------------------------ */

const Earthworm: React.FC = () => {
  const spine: V3[] = [
    [-1.58, 0.62, 0], [-1.08, 0.92, 0.05], [-0.35, 0.86, 0.08], [0.38, 0.48, 0.05],
    [0.88, -0.05, 0], [1.12, -0.68, -0.05], [0.72, -1.22, -0.05], [0.02, -1.34, 0],
  ];
  const dorsal: V3[] = spine.map(([x, y, z]) => [x, y + 0.17, z + 0.1] as V3);
  const ventral: V3[] = spine.map(([x, y, z]) => [x, y - 0.16, z + 0.1] as V3);
  return (
    <group position={[2.35, -0.12, 0]}>
      {/* thân phân đốt một lưới loft, vỏ trong mờ thấy mạch kín bên trong */}
      <Loft pts={spine}
        radii={[[0.09, 0.1], [0.18, 0.2], [0.205, 0.225], [0.205, 0.225], [0.19, 0.21], [0.16, 0.18], [0.125, 0.14], [0.055, 0.065]]}
        c="#b0766a" o={0.5} rough={0.38} seg={110} radial={24} noise={0.02} seed={71} ridge={[0.055, 44]} />
      {/* đai sinh dục (clitellum) gần đầu */}
      <Loft pts={[[-1.24, 0.82, 0.03], [-0.98, 0.93, 0.05], [-0.72, 0.9, 0.07]]}
        radii={[[0.245, 0.265], [0.255, 0.275], [0.245, 0.265]]}
        c="#d9b48f" o={0.92} rough={0.5} seg={28} radial={24} noise={0.015} seed={72} />
      {/* ống tiêu hoá giữa thân */}
      <Loft pts={spine} radii={[0.05, 0.1, 0.115, 0.115, 0.105, 0.09, 0.07, 0.03]}
        c="#9a7a4e" rough={0.58} seg={90} radial={16} noise={0.04} seed={73} ridge={[0.04, 30]} />
      {/* mạch lưng (đỏ) + mạch bụng (xanh): máu luôn trong mạch kín */}
      <VesselLoft pts={dorsal} r={0.045} c="#c0453e" flare={0.7} />
      <VesselLoft pts={ventral} r={0.04} c="#4a6db3" flare={0.7} />
      {/* 5 đôi cung động mạch quanh thực quản gần đầu */}
      {[-1.34, -1.2, -1.06, -0.92, -0.78].map((x, i) => {
        const y = 0.78 + i * 0.035;
        return (
          <VesselLoft key={i} r={0.034} c="#c0453e" flare={1.15}
            pts={[[x, y + 0.16, 0.12], [x - 0.05, y, 0.24], [x, y - 0.17, 0.12]]} />
        );
      })}
      {/* mao mạch phân đốt nối mạch lưng – bụng */}
      {spine.slice(1, -1).map(([x, y, z], i) => (
        <group key={i}>
          <VesselLoft r={0.016} c="#d9776f" flare={0.8}
            pts={[[x, y + 0.16, z + 0.12], [x + 0.14, y + 0.02, z + 0.22], [x + 0.05, y - 0.15, z + 0.12]]} />
          <VesselLoft r={0.014} c="#7d94c4" flare={0.8}
            pts={[[x - 0.12, y + 0.15, z + 0.12], [x - 0.24, y, z + 0.2], [x - 0.1, y - 0.15, z + 0.12]]} />
        </group>
      ))}
      <Flow path={dorsal.map(([x, y, z]) => [x, y, z + 0.09] as V3)} n={6} c="#f87171" r={0.05} speed={0.45} />
      <Flow path={[...ventral].reverse().map(([x, y, z]) => [x, y, z + 0.09] as V3)} n={6} c="#60a5fa" r={0.05} speed={0.45} offset={0.4} />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* GĐ4: tim cá 2 ngăn / ếch 3 ngăn cắt mở + mang, phổi thật            */
/* ------------------------------------------------------------------ */

/** Ngăn tim tự dựng cắt mở mặt trước: vỏ loft hở cung, viền thành, lá van */
const CutChamber: React.FC<{
  p: V3;
  h: number;
  r: number;
  c: string;
  rimC: string;
  seed?: number;
}> = ({ p, h, r, c, rimC, seed = 81 }) => (
  <group position={p}>
    <Loft
      pts={[[0, h / 2, 0], [0, h * 0.12, 0.02], [0, -h * 0.28, 0.01], [0, -h / 2, -0.02]]}
      radii={[[r * 0.62, r * 0.72], [r, r * 1.08], [r * 0.94, r], [r * 0.42, r * 0.5]]}
      c={c} rough={0.46} seg={40} radial={30} noise={0.03} seed={seed}
      thetaStart={0.72} thetaLength={Math.PI * 2 - 1.44} rimC={rimC}
    />
    {/* khoang trong tối màu máu */}
    <TissueBlob p={[0, -h * 0.05, -r * 0.34]} r={r * 0.78} s={[0.92, h / (r * 1.7), 0.62]}
      c={rimC} seed={seed + 1} rough={0.6} />
  </group>
);

const Fish: React.FC = () => (
  <group position={[-2.8, -0.32, 0]}>
    {/* thân cá một lưới loft dẹt bên, vảy loang noise */}
    <Loft
      pts={[[-1.08, 0.58, 0], [-0.72, 0.64, 0], [-0.1, 0.62, 0], [0.52, 0.55, 0], [0.98, 0.48, 0], [1.18, 0.46, 0]]}
      radii={[[0.09, 0.2], [0.17, 0.4], [0.19, 0.46], [0.15, 0.36], [0.07, 0.17], [0.035, 0.09]]}
      c="#7fa8a0" o={0.94} rough={0.36} seg={72} radial={26} noise={0.03} seed={91} ridge={[0.018, 16]}
    />
    {/* bụng sáng */}
    <Membrane origin={[-0.55, 0.3, 0.13]} axisU={[0, 1, 0]} axisV={[1, 0.06, -0.05]}
      width={0.42} length={1.45} taper={0.55} curl={0.1} c="#e8e2cc" o={0.85} seed={92} />
    {/* vây đuôi / vây lưng / vây ngực dạng màng có gân */}
    <Membrane origin={[1.14, 0.46, 0]} axisU={[0, 1, 0]} axisV={[1, 0.02, 0]}
      width={0.92} length={0.52} taper={0.18} curl={0.05} c="#d98a6a" o={0.62} seed={93} />
    <Membrane origin={[-0.15, 1.02, 0]} axisU={[1, 0, 0]} axisV={[0.25, 1, 0]}
      width={0.85} length={0.34} taper={0.5} curl={0.04} c="#c97a5e" o={0.66} seed={94} />
    <Membrane origin={[-0.52, 0.34, 0.16]} axisU={[0, 1, 0.3]} axisV={[-0.55, -0.8, 0.35]}
      width={0.34} length={0.42} taper={0.55} curl={0.06} c="#e0a078" o={0.7} seed={95} />
    {/* mắt + miệng */}
    <TissueBlob p={[-0.9, 0.74, 0.14]} r={0.075} s={[0.85, 1, 0.55]} c="#2f2a24" seed={96} rough={0.25} />
    <Loft pts={[[-1.1, 0.5, 0.1], [-1.02, 0.44, 0.13], [-0.92, 0.44, 0.14]]}
      radii={[0.018, 0.016, 0.014]} c="#5d7a72" seg={16} radial={8} />
    {/* mang: 4 cung mang + lá mang đỏ, nắp mang mở phía trên */}
    {[0, 1, 2, 3].map(i => (
      <group key={i}>
        <Loft pts={[[-0.66 + i * 0.09, 0.98, 0.14], [-0.72 + i * 0.09, 0.62, 0.2], [-0.64 + i * 0.09, 0.3, 0.15]]}
          radii={[0.03, 0.038, 0.03]} c="#c0453e" seg={32} radial={10} noise={0.03} seed={100 + i} ridge={[0.14, 9]} />
        <Membrane origin={[-0.68 + i * 0.09, 0.92, 0.12]} axisU={[0, 0, 1]} axisV={[-0.08, -1, 0.06]}
          width={0.2} length={0.58} taper={0.3} curl={0.05} c="#e08a7a" o={0.82} seed={110 + i} />
      </group>
    ))}
    <Membrane origin={[-0.78, 1.0, 0.1]} axisU={[0, 0, 1]} axisV={[0.5, -0.75, 0.1]}
      width={0.34} length={0.62} taper={0.35} curl={0.12} c="#6f9a90" o={0.88} seed={97} />
    {/* tim 2 ngăn cắt mở: tâm nhĩ trên, tâm thất dưới, van giữa */}
    <CutChamber p={[-0.62, 0.08, 0.18]} h={0.34} r={0.185} c="#7183ad" rimC="#43598c" seed={98} />
    <CutChamber p={[-0.6, -0.34, 0.18]} h={0.42} r={0.205} c="#5f74a8" rimC="#37497a" seed={99} />
    {[0.4, 2.5, 4.6].map((a, i) => (
      <Leaflet key={i} center={[-0.61, -0.1, 0.2]} axisU={[1, 0, 0]} axisV={[0, 0.25, 1]}
        radius={0.13} angleStart={a} angleEnd={a + 1.9} depth={0.09} />
    ))}
    {/* mạch: thất -> mang (xanh), mang -> cơ thể (đỏ), cơ thể -> nhĩ (xanh) */}
    <VesselLoft pts={[[-0.6, -0.28, 0.24], [-0.64, 0.08, 0.26], [-0.66, 0.34, 0.24]]} r={0.055} c="#4a6db3" />
    <VesselLoft pts={[[-0.5, 0.92, 0.18], [0.1, 0.94, 0.16], [0.72, 0.78, 0.12], [1.05, 0.56, 0.08]]} r={0.05} c="#c0453e" />
    <VesselLoft pts={[[0.72, 0.24, 0.14], [0.05, 0.16, 0.18], [-0.48, 0.1, 0.2]]} r={0.045} c="#4a6db3" />
    {[0.0, 0.42].map((x, i) => (
      <VesselLoft key={i} r={0.022} c="#d9776f" flare={0.9}
        pts={[[x, 0.9, 0.17], [x + 0.08, 0.55, 0.2], [x + 0.02, 0.22, 0.18]]} />
    ))}
    <Flow path={[[-0.6, -0.3, 0.36], [-0.65, 0.1, 0.38], [-0.66, 0.4, 0.36]]} n={3} c="#60a5fa" r={0.05} speed={0.6} />
    <Flow path={[[-0.45, 0.95, 0.3], [0.25, 0.92, 0.28], [0.85, 0.72, 0.24]]} n={4} c="#f87171" r={0.05} speed={0.6} offset={0.3} />
    <Flow path={[[0.6, 0.2, 0.3], [0.0, 0.13, 0.32], [-0.48, 0.08, 0.32]]} n={3} c="#60a5fa" r={0.05} speed={0.6} offset={0.55} />
  </group>
);

const Frog: React.FC = () => (
  <group position={[0, -0.42, 0]}>
    {/* phổi thật HRA thu nhỏ phía sau vai */}
    <AirwayGLB scale={4.2} offset={[0, 0.85, -0.72]} partOverride="amphibian" />
    {/* thân ếch một lưới loft, đầu rộng, da loang */}
    <Loft
      pts={[[0, -0.82, 0], [0, -0.42, 0.02], [0, 0.02, 0.02], [0, 0.42, 0], [0, 0.72, -0.03]]}
      radii={[[0.3, 0.42], [0.48, 0.66], [0.5, 0.68], [0.42, 0.6], [0.26, 0.42]]}
      c="#6f9a52" rough={0.42} seg={56} radial={28} noise={0.045} seed={121}
    />
    {/* bụng sáng */}
    <Membrane origin={[0, -0.62, 0.42]} axisU={[1, 0, 0]} axisV={[0, 1, -0.12]}
      width={0.78} length={0.95} taper={0.25} curl={0.16} c="#e9e4c4" o={0.92} seed={122} />
    {/* mắt lồi trên đầu + lỗ mũi */}
    {[-1, 1].map(s => (
      <group key={s}>
        <TissueBlob p={[s * 0.3, 0.74, 0.16]} r={0.14} s={[1, 0.92, 0.9]} c="#c9a44a" seed={123 + s} rough={0.3} />
        <TissueBlob p={[s * 0.3, 0.76, 0.28]} r={0.062} s={[1.25, 0.55, 0.5]} c="#241f18" seed={125 + s} rough={0.25} />
        <TissueBlob p={[s * 0.13, 0.62, 0.34]} r={0.028} s={[1, 0.7, 0.5]} c="#4a5d34" seed={127 + s} />
      </group>
    ))}
    {/* miệng rộng */}
    <Loft pts={[[-0.38, 0.5, 0.3], [0, 0.44, 0.4], [0.38, 0.5, 0.3]]}
      radii={[0.02, 0.024, 0.02]} c="#4a5d34" seg={28} radial={8} />
    {/* chân sau gấp: đùi – ống – bàn ngón dài; chân trước chống */}
    {[-1, 1].map(s => (
      <group key={'leg' + s}>
        <Loft pts={[[s * 0.5, -0.52, 0.08], [s * 0.92, -0.28, 0.22], [s * 1.0, -0.62, 0.28]]}
          radii={[[0.17, 0.2], [0.19, 0.22], [0.09, 0.11]]} c="#648c48" seg={40} radial={16} noise={0.04} seed={130 + s} />
        <Loft pts={[[s * 1.0, -0.62, 0.28], [s * 0.88, -0.98, 0.34]]}
          radii={[0.085, 0.055]} c="#6f9a52" seg={24} radial={12} noise={0.03} seed={132 + s} />
        {[-0.16, -0.05, 0.07, 0.18].map((dx, i) => (
          <Loft key={i} pts={[[s * 0.88, -0.98, 0.36], [s * (0.88 + dx), -1.12, 0.52]]}
            radii={[0.028, 0.014]} c="#7fa85e" seg={14} radial={8} />
        ))}
        <Loft pts={[[s * 0.48, -0.05, 0.3], [s * 0.62, -0.55, 0.4], [s * 0.6, -0.98, 0.46]]}
          radii={[0.075, 0.058, 0.04]} c="#648c48" seg={36} radial={12} noise={0.03} seed={134 + s} />
        {[-0.09, 0, 0.09].map((dx, i) => (
          <Loft key={'toe' + i} pts={[[s * 0.6, -0.98, 0.48], [s * (0.6 + dx), -1.1, 0.62]]}
            radii={[0.022, 0.011]} c="#7fa85e" seg={12} radial={8} />
        ))}
      </group>
    ))}
    {/* tim 3 ngăn cắt mở trước ngực: 2 tâm nhĩ, 1 tâm thất chung */}
    <CutChamber p={[-0.21, 0.24, 0.5]} h={0.36} r={0.17} c="#7183ad" rimC="#43598c" seed={140} />
    <CutChamber p={[0.21, 0.24, 0.5]} h={0.36} r={0.17} c="#b05146" rimC="#7c322b" seed={141} />
    <CutChamber p={[0, -0.3, 0.52]} h={0.52} r={0.25} c="#96606e" rimC="#6d3a4a" seed={142} />
    {[0.4, 2.5, 4.6].map((a, i) => (
      <Leaflet key={i} center={[0, -0.02, 0.54]} axisU={[1, 0, 0]} axisV={[0, 0.25, 1]}
        radius={0.16} angleStart={a} angleEnd={a + 1.9} depth={0.1} />
    ))}
    {/* mạch lên phổi + xuống cơ thể (máu pha trộn tím nhạt) */}
    <VesselLoft pts={[[-0.12, 0.02, 0.56], [-0.5, 0.42, 0.4], [-0.62, 0.78, 0.1]]} r={0.045} c="#7183ad" />
    <VesselLoft pts={[[0.12, 0.02, 0.56], [0.5, 0.42, 0.4], [0.62, 0.78, 0.1]]} r={0.045} c="#7183ad" />
    <VesselLoft pts={[[0, -0.52, 0.56], [0, -0.86, 0.5]]} r={0.055} c="#a86a8a" />
    <Flow path={[[-0.12, 0.05, 0.66], [-0.48, 0.45, 0.52], [-0.6, 0.78, 0.3]]} n={3} c="#93c5fd" r={0.045} speed={0.55} />
    <Flow path={[[0, -0.55, 0.66], [0, -0.88, 0.6]]} n={2} c="#e8a0bf" r={0.05} speed={0.55} offset={0.4} />
  </group>
);

/* ------------------------------------------------------------------ */
/* Cảnh chính                                                          */
/* ------------------------------------------------------------------ */

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* Cảnh 0: tim bốn ngăn cắt phẳng, mạch lớn thật, dòng máu một chiều */}
      <DampScene s={w(0)}>
        <HeartGLB scale={31} offset={[0, -0.18, 0]} rotation={[-0.04, 0.13, 0]} />
        <Flow path={[[-0.68, 2.05, 0.62], [-0.95, 0.95, 0.66], [-0.62, 0.05, 0.7], [-0.3, -0.75, 0.68]]} n={4} c="#93c5fd" r={0.065} speed={0.5} />
        <Flow path={[[-0.28, -0.85, 0.68], [-0.12, 0.05, 0.72], [0.02, 0.72, 0.66], [-0.28, 1.42, 0.55]]} n={4} c="#60a5fa" r={0.065} speed={0.5} offset={0.4} />
        <Flow path={[[1.05, 0.72, 0.6], [0.55, 0.5, 0.66], [0.62, -0.25, 0.7], [0.92, -0.95, 0.66]]} n={4} c="#fca5a5" r={0.065} speed={0.5} offset={0.2} />
        <Flow path={[[0.9, -1.05, 0.66], [0.55, -0.25, 0.72], [0.18, 0.55, 0.66], [0.05, 1.35, 0.55], [0.45, 2.0, 0.45]]} n={4} c="#f87171" r={0.065} speed={0.5} offset={0.6} />
        <Tag show={stage === 0} p={[-3.05, 1.95, 0]} tone="sky">Máu nghèo O₂</Tag>
        <Tag show={stage === 0} p={[3.05, 1.95, 0]} tone="rose">Máu giàu O₂</Tag>
        <Tag show={stage === 0} p={[0, -3.12, 0]} tone="slate">Nhĩ → Thất → Động mạch (van giữ một chiều)</Tag>
      </DampScene>

      {/* Cảnh 1: bóng người trong mờ, phổi–tim–mạch thật đúng vị trí giải phẫu */}
      <DampScene s={w(1)}>
        <BodyGLB />
        <AirwayGLB />
        {/* mạch chi: hệ mạch HRA chỉ tới thân, bổ sung mạch tay/chân + mao mạch */}
        <Part id="systemic_circuit">
          {[-1, 1].map(s => (
            <group key={s}>
              <VesselLoft r={0.026} c="#b84a42" pts={[[s * 0.62, 1.78, 0.12], [s * 1.18, 0.78, 0.14], [s * 1.58, -0.05, 0.14]]} />
              <VesselLoft r={0.023} c="#6276a8" pts={[[s * 1.5, -0.02, 0.2], [s * 1.1, 0.82, 0.22], [s * 0.55, 1.72, 0.2]]} />
              <VesselLoft r={0.034} c="#b84a42" pts={[[s * 0.28, 0.18, 0.14], [s * 0.34, -1.35, 0.16], [s * 0.37, -2.78, 0.14]]} />
              <VesselLoft r={0.03} c="#6276a8" pts={[[s * 0.42, -2.72, 0.2], [s * 0.4, -1.3, 0.22], [s * 0.2, 0.22, 0.2]]} />
              {/* chùm mao mạch bàn tay / bàn chân */}
              {[-0.09, 0, 0.09].map((dx, i) => (
                <VesselLoft key={'h' + i} r={0.014} c="#d9776f" flare={0.8}
                  pts={[[s * 1.58, -0.05, 0.16], [s * (1.66 + dx), -0.34, 0.18]]} />
              ))}
              {[-0.08, 0.02, 0.11].map((dx, i) => (
                <VesselLoft key={'f' + i} r={0.015} c="#d9776f" flare={0.8}
                  pts={[[s * 0.37, -2.78, 0.16], [s * (0.37 + dx), -3.0, 0.3]]} />
              ))}
            </group>
          ))}
        </Part>
        {/* dòng vòng nhỏ: tim -> phổi (xanh), phổi -> tim (đỏ) */}
        <Flow path={[[0.05, 1.68, 0.42], [-0.55, 1.86, 0.4], [-0.95, 1.8, 0.36]]} n={3} c="#93c5fd" r={0.055} speed={0.55} />
        <Flow path={[[0.12, 1.72, 0.42], [0.62, 1.9, 0.4], [0.98, 1.82, 0.36]]} n={3} c="#93c5fd" r={0.055} speed={0.55} offset={0.25} />
        <Flow path={[[-0.85, 1.52, 0.4], [-0.4, 1.58, 0.44], [0.02, 1.6, 0.44]]} n={3} c="#fca5a5" r={0.055} speed={0.55} offset={0.45} />
        <Flow path={[[0.9, 1.55, 0.4], [0.45, 1.6, 0.44], [0.08, 1.62, 0.44]]} n={3} c="#fca5a5" r={0.055} speed={0.55} offset={0.65} />
        {/* dòng vòng lớn: động mạch chủ xuống nuôi cơ thể, tĩnh mạch chủ về tim */}
        <Flow path={[[0.05, 1.95, 0.42], [0.08, 1.1, 0.44], [0.12, 0.25, 0.42], [0.3, -0.9, 0.36], [0.36, -2.4, 0.3]]} n={6} c="#f87171" r={0.06} speed={0.5} />
        <Flow path={[[0.44, -2.5, 0.34], [0.42, -1.1, 0.38], [0.16, 0.3, 0.44], [-0.08, 1.25, 0.44], [-0.05, 1.66, 0.44]]} n={6} c="#60a5fa" r={0.06} speed={0.5} offset={0.4} />
        <Flow path={[[0.62, 1.8, 0.3], [1.2, 0.85, 0.3], [1.56, 0.05, 0.3]]} n={3} c="#f87171" r={0.045} speed={0.5} offset={0.2} />
        <Tag show={stage === 1} p={[0, -3.38, 0]} tone="amber">Cơ thể · Body</Tag>
        {stage === 1 && <Tag p={[1.5, 1.58, 0.6]} tone="slate">Tim · Heart</Tag>}
      </DampScene>

      {/* Cảnh 2: hệ hở châu chấu / hệ kín giun đất */}
      <DampScene s={w(2)}>
        <Part id="open_system">
          <Grasshopper />
          <Tag show={stage === 2} p={[-2.35, -2.05, 0]} tone="amber">Dịch tràn khoang cơ thể · áp lực thấp</Tag>
        </Part>
        <Part id="closed_system">
          <Earthworm />
          <Tag show={stage === 2} p={[2.35, -2.05, 0]} tone="rose">Máu trong mạch kín · áp lực cao</Tag>
        </Part>
      </DampScene>

      {/* Cảnh 3: cá đơn 2 ngăn / ếch 3 ngăn / thú kép 4 ngăn */}
      <DampScene s={w(3)}>
        <Part id="single">
          <Fish />
          <Tag show={stage === 3} p={[-2.8, 1.62, 0]} tone="sky">Mang · Gills</Tag>
          <Tag show={stage === 3} p={[-2.8, -1.98, 0]} tone="sky">Đơn · tim 2 ngăn</Tag>
        </Part>
        <Part id="amphibian">
          <Frog />
          <Tag show={stage === 3} p={[0, 1.62, 0]} tone="slate">Phổi · Lungs</Tag>
          <Tag show={stage === 3} p={[0, -1.98, 0]} tone="slate">3 ngăn · máu pha trộn</Tag>
        </Part>
        <Part id="double">
          <AirwayGLB scale={5.4} offset={[2.8, 0.72, -0.42]} partOverride="double" />
          <HeartGLB scale={11.5} offset={[2.62, -0.66, 0.3]} rotation={[-0.04, 0.13, 0]}
            beatAmp={0.04} partOverride="double" />
          <Flow path={[[2.55, -0.15, 0.85], [2.25, 0.45, 0.6], [2.15, 0.95, 0.35]]} n={3} c="#93c5fd" r={0.05} speed={0.55} />
          <Flow path={[[3.3, 0.85, 0.35], [3.15, 0.25, 0.65], [2.95, -0.25, 0.85]]} n={3} c="#fca5a5" r={0.05} speed={0.55} offset={0.4} />
          <Tag show={stage === 3} p={[2.8, 1.62, 0]} tone="rose">Phổi · Lungs</Tag>
          <Tag show={stage === 3} p={[2.8, -1.98, 0]} tone="rose">Kép · tim 4 ngăn</Tag>
        </Part>
      </DampScene>

      <Label id="atrium" p={[-3.15, 0.75, 0.4]} anchor={[-1.3, 0.72, 0.35]} />
      <Label id="ventricle" p={[3.05, -1.25, 0.4]} anchor={[1.3, -1.3, 0.35]} />
      <Label id="valve" p={[3.1, 0.3, 0.5]} anchor={[0.42, -0.28, 0.55]} />
      <Label id="aorta" p={[2.0, 2.72, 0]} anchor={[0.42, 2.2, 0.2]} />
      <Label id="pulmonary_vessels" p={[-3.1, 2.68, 0]} anchor={[-0.9, 1.85, 0.3]} onlySelected />
      <Label id="pulmonary_circuit" p={[-3.0, 2.62, 0]} anchor={[-0.8, 1.88, 0.4]} />
      <Label id="systemic_circuit" p={[3.05, -0.85, 0.4]} anchor={[0.42, -1.1, 0.35]} />
      <Label id="lungs" p={[-3.1, 1.5, 0]} anchor={[-0.78, 1.72, 0.3]} onlySelected />
      <Label id="open_system" p={[-2.35, 2.28, 0]} anchor={[-2.35, 0.62, 0.35]} />
      <Label id="closed_system" p={[2.35, 2.28, 0]} anchor={[2.35, 0.85, 0.35]} />
      <Label id="single" p={[-2.8, 2.42, 0]} anchor={[-3.42, 0.72, 0.3]} />
      <Label id="amphibian" p={[0, 2.42, 0]} anchor={[0, 0.95, 0.3]} />
      <Label id="double" p={[2.8, 2.42, 0]} anchor={[2.8, 1.15, 0.3]} />
    </group>
  );
};

/** Nhóm giai đoạn: tỉ lệ đúng theo timeline, ẩn hẳn khi sang cảnh khác
    (bản dựng sẵn của engine giữ nguyên hình học/vật liệu đã cache) */
const DampScene: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => (
  <group scale={Math.max(0.0001, s)} visible={s > 0.02}>
    {children}
  </group>
);


const def: ModelDef = {
  id: 'b11_m10_circulation',
  titleVi: 'Tuần hoàn ở động vật',
  titleEn: 'Circulation in Animals',
  source: 'SGK Sinh học 11 KNTT – Bài 10 (Hình 10.1 tr. 62, Hình 10.2 tr. 63, Hình 10.7 tr. 65)',
  parts,
  stages: [
    { titleVi: 'Tim bốn ngăn và van tim', titleEn: 'Four-chambered heart and valves', descVi: 'Tâm nhĩ nhận máu, tâm thất bơm máu; van giữ dòng một chiều. Bên phải máu nghèo O₂ (xanh), bên trái máu giàu O₂ (đỏ).', descEn: 'Atria receive, ventricles pump; valves keep one-way flow. Right side oxygen-poor (blue), left oxygen-rich (red).' },
    { titleVi: 'Vòng tuần hoàn lớn và nhỏ', titleEn: 'Systemic and pulmonary circuits', descVi: 'Vòng nhỏ đưa máu lên phổi trao đổi khí; vòng lớn đưa máu giàu O₂ nuôi cơ thể và đưa máu nghèo O₂ về tim.', descEn: 'The pulmonary circuit exchanges gases in the lungs; the systemic circuit supplies the body.' },
    { titleVi: 'Hệ tuần hoàn hở và kín', titleEn: 'Open and closed circulatory systems', descVi: 'Hệ hở: dịch tràn khoang cơ thể, áp lực thấp. Hệ kín: máu trong mạch kín, áp lực cao, nhanh.', descEn: 'Open: fluid bathes cells at low pressure. Closed: blood in vessels at high pressure.' },
    { titleVi: 'Tuần hoàn đơn và kép', titleEn: 'Single and double circulation', descVi: 'Cá: đơn, tim 2 ngăn. Lưỡng cư: tim 3 ngăn, máu pha trộn. Chim, thú: kép, tim 4 ngăn, tách dòng hoàn toàn.', descEn: 'Fish: single, two chambers. Amphibians: three chambers, mixing. Birds and mammals: double, four chambers.' },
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
