import React from 'react';
import { ModelDef, Part, Label, Flow, Tag, kf } from '../engine';
import {
  HeartGLB, BodyGLB, AirwayGLB, Loft, Membrane, Leaflet, TissueBlob,
  VesselLoft, Strands, V3,
} from '../kits/organ';
import { Dots, seeded } from './b11_shared';

import { GrasshopperOrgans, FishOrgans, FrogOrgans } from '../kits/con-vat-cat';
const parts: ModelDef['parts'] = [
  { id: 'atrium', nameVi: 'Tâm nhĩ (phải – trái)', nameEn: 'Atria', ipa: '/ˈeɪtriə/', color: '#f472b6', stages: [0], descVi: 'Hai ngăn trên nhận máu từ tĩnh mạch: tâm nhĩ phải nhận máu nghèo O₂ từ cơ thể, tâm nhĩ trái nhận máu giàu O₂ từ phổi.', descEn: 'The upper chambers receive blood: right atrium from the body, left atrium from the lungs.' },
  { id: 'ventricle', nameVi: 'Tâm thất (phải – trái)', nameEn: 'Ventricles', ipa: '/ˈventrɪklz/', color: '#dc2626', stages: [0], descVi: 'Hai ngăn dưới bơm máu vào động mạch; tâm thất trái thành dày nhất vì bơm máu đi khắp cơ thể (vòng lớn).', descEn: 'The lower chambers pump blood into arteries; the left ventricle wall is thickest.' },
  { id: 'valve', nameVi: 'Van tim', nameEn: 'Heart valves', ipa: '/hɑːt vælvz/', color: '#f59e0b', stages: [0], descVi: 'Van nhĩ – thất (ba lá bên phải, hai lá bên trái) và van bán nguyệt giữ máu chảy một chiều: nhĩ → thất → động mạch.', descEn: 'Atrioventricular and semilunar valves keep blood flowing one way.' },
  { id: 'aorta', nameVi: 'Động mạch chủ', nameEn: 'Aorta', ipa: '/eɪˈɔːtə/', color: '#ef4444', stages: [0], descVi: 'Động mạch lớn nhất, đưa máu giàu O₂ từ tâm thất trái đi nuôi cơ thể (vòng tuần hoàn lớn).', descEn: 'The largest artery, carrying oxygen-rich blood from the left ventricle to the body.' },
  { id: 'pulmonary_vessels', nameVi: 'Động – tĩnh mạch phổi', nameEn: 'Pulmonary artery & vein', ipa: '/ˈpʌlmənəri ˈɑːtəri ənd ˈveɪn/', color: '#0284c7', stages: [0], descVi: 'Động mạch phổi đưa máu nghèo O₂ từ tâm thất phải lên phổi; tĩnh mạch phổi đưa máu giàu O₂ về tâm nhĩ trái. Đây là ngoại lệ: động mạch chứa máu nghèo O₂.', descEn: 'The pulmonary artery carries oxygen-poor blood to the lungs; the pulmonary vein returns oxygen-rich blood.' },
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
    return Array.from({ length: 42 }, () => {
      const x = -1.15 + rnd() * 2.45;
      const taper = 1 - Math.max(0, x - 0.4) * 0.32;
      return {
        // Dịch nằm trong khoang thân (không dán trên mặt vỏ)
        p: [x, -0.24 + rnd() * 0.48 * taper, -0.02 + rnd() * 0.16] as V3,
        s: 0.6 + rnd() * 0.7,
      };
    });
  }, []);
  const leg = (z: number, c: string, key: string) => (
    <group key={key}>
      {/* chân trước + chân giữa: đùi – ống – bàn có đốt, khớp rõ */}
      <Loft pts={[[-1.02, -0.28, z], [-1.3, -0.8, z + 0.05], [-1.18, -1.32, z + 0.09]]}
        radii={[0.07, 0.048, 0.026]} c={c} seg={36} radial={12} noise={0.03} seed={21} />
      <Loft pts={[[-0.52, -0.32, z], [-0.76, -0.9, z + 0.06], [-0.4, -1.36, z + 0.09]]}
        radii={[0.075, 0.05, 0.026]} c={c} seg={36} radial={12} noise={0.03} seed={22} />
      <Loft pts={[[-1.18, -1.32, z + 0.09], [-0.98, -1.4, z + 0.1]]}
        radii={[0.026, 0.013]} c={c} seg={14} radial={8} />
      <Loft pts={[[-0.4, -1.36, z + 0.09], [-0.18, -1.42, z + 0.1]]}
        radii={[0.026, 0.013]} c={c} seg={14} radial={8} />
      {/* chân sau nhảy gấp chữ Z: đùi to chếch lên–ra sau, ống mảnh
          gấp ngược xuống–ra trước song song dưới đùi, bàn chân phẳng */}
      <Loft pts={[[-0.14, -0.2, z], [0.32, 0.14, z + 0.04], [0.8, 0.38, z + 0.06]]}
        radii={[[0.12, 0.18], [0.16, 0.24], [0.07, 0.1]]} c={c} seg={40} radial={16} noise={0.035} seed={23} />
      {/* gân chéo trên đùi sau */}
      {[0.05, 0.3, 0.55].map((x, i) => (
        <Loft key={'chev' + i} pts={[[x, 0.16 - i * 0.02, z + 0.16], [x + 0.16, -0.08 - i * 0.01, z + 0.17]]}
          radii={[0.016, 0.013]} c="#4d5c2e" seg={12} radial={7} />
      ))}
      <TissueBlob p={[0.82, 0.4, z + 0.06]} r={0.085} s={[1, 0.9, 0.8]} c={c} seed={25} rough={0.45} />
      <Loft pts={[[0.8, 0.36, z + 0.07], [0.52, -0.5, z + 0.1], [0.3, -1.3, z + 0.12]]}
        radii={[0.04, 0.032, 0.024]} c={c} seg={40} radial={10} noise={0.02} seed={24} ridge={[0.08, 9]} />
      <Loft pts={[[0.3, -1.3, z + 0.12], [0.62, -1.42, z + 0.13]]}
        radii={[0.024, 0.013]} c={c} seg={14} radial={8} />
    </group>
  );
  return (
    <group position={[-2.35, -0.05, 0]}>
      {leg(-0.3, '#556636', 'far')}
      {/* bụng phân đốt vỏ trong mờ nhẹ: thấy khoang cơ thể + tim ống lưng,
          không mờ đục như khối đặc */}
      <Loft
        pts={[[-0.95, 0.22, 0], [-0.3, 0.18, 0], [0.35, 0.1, 0], [0.95, 0.0, 0], [1.42, -0.1, 0], [1.66, -0.14, 0]]}
        radii={[[0.3, 0.42], [0.33, 0.45], [0.3, 0.4], [0.24, 0.32], [0.13, 0.19], [0.03, 0.05]]}
        c="#8a9a58" o={0.3} rough={0.38} seg={72} radial={26} noise={0.028} seed={31} ridge={[0.045, 9]}
      />
      {/* tấm lưng ngực (pronotum) đặc, yên ngựa che gốc cánh/chân */}
      <Loft pts={[[-1.3, 0.3, 0], [-1.0, 0.36, 0], [-0.62, 0.3, 0]]}
        radii={[[0.27, 0.36], [0.32, 0.44], [0.3, 0.42]]}
        c="#66763c" rough={0.42} seg={40} radial={24} noise={0.03} seed={34} ridge={[0.03, 3]} />
      {/* ống tiêu hoá chạy dọc khoang + thể mỡ hai bên */}
      <Loft pts={[[-1.3, 0.1, 0], [-0.7, 0.04, 0], [0.2, -0.04, 0], [1.0, -0.11, 0], [1.5, -0.14, 0]]}
        radii={[0.085, 0.13, 0.14, 0.1, 0.045]} c="#b99b5e" rough={0.55} seg={56} radial={16} noise={0.05} seed={32} ridge={[0.05, 7]} />
      {[[-0.75, -0.18, 0.16], [-0.15, -0.24, 0.18], [0.5, -0.2, 0.15], [1.05, -0.2, 0.11]].map((p, i) => (
        <TissueBlob key={i} p={p as V3} r={0.13} s={[1.35, 0.72, 0.62]} c="#e6d29a" seed={40 + i} rough={0.66} />
      ))}
      {/* tim ống lưng rõ nét: chuỗi buồng đỏ co bóp sát mặt lưng,
          lỗ tim hai bên, đầu trước nối động mạch chủ ra đầu */}
      <Loft pts={[[-1.44, 0.36, 0], [-0.8, 0.52, 0], [0, 0.47, 0], [0.8, 0.35, 0], [1.45, 0.13, 0]]}
        radii={[0.04, 0.09, 0.1, 0.09, 0.05]} c="#c23b34" rough={0.36} seg={72} radial={16}
        noise={0.02} seed={33} ridge={[0.2, 8]} />
      {[-0.95, -0.45, 0.05, 0.55, 1.0].map((x, i) => (
        <TissueBlob key={i} p={[x, 0.51 - Math.abs(x) * 0.09, 0.09]} r={0.04} s={[1, 0.8, 0.45]} c="#5e1f1c" seed={50 + i} />
      ))}
      {/* chuỗi hạch thần kinh bụng */}
      <Loft pts={[[-1.3, -0.22, 0], [-0.4, -0.3, 0], [0.6, -0.3, 0], [1.4, -0.24, 0]]}
        radii={[0.03, 0.036, 0.032, 0.018]} c="#e8ddc0" rough={0.55} seg={48} radial={10} ridge={[0.22, 9]} />
      {/* dịch tuần hoàn tràn khoang, tiếp xúc trực tiếp tế bào */}
      <Dots items={hemolymph} r={0.032} c="#d9932e" o={0.92} />
      <Flow path={[[1.35, 0.16, 0.14], [0.5, 0.42, 0.16], [-0.5, 0.55, 0.16], [-1.4, 0.38, 0.14]]}
        n={5} c="#f87171" r={0.052} speed={0.42} />
      <Flow path={[[-1.2, -0.05, 0.3], [-0.2, -0.28, 0.34], [0.8, -0.24, 0.3], [1.35, -0.05, 0.22]]}
        n={4} c="#fbbf24" r={0.048} speed={0.3} offset={0.45} />
      {/* đầu riêng rõ dáng: hộp đầu đặc, mặt dốc, mắt kép lớn bóng,
          mắt đơn, râu dài phân đốt, miệng gặm dưới */}
      <Loft pts={[[-1.62, 0.06, 0], [-1.52, 0.34, 0], [-1.34, 0.44, 0]]}
        radii={[[0.17, 0.22], [0.2, 0.3], [0.19, 0.3]]}
        c="#71823f" rough={0.4} seg={36} radial={22} noise={0.03} seed={60} />
      <TissueBlob p={[-1.47, 0.38, 0.18]} r={0.16} s={[0.72, 1.22, 0.52]} c="#7a4a26" seed={61} rough={0.22} />
      <TissueBlob p={[-1.47, 0.38, -0.18]} r={0.16} s={[0.72, 1.22, 0.52]} c="#6b4020" seed={62} rough={0.22} />
      <TissueBlob p={[-1.63, 0.34, 0.07]} r={0.032} s={[0.8, 1, 0.6]} c="#3d2c18" seed={66} rough={0.3} />
      <Loft pts={[[-1.6, 0.5, 0.09], [-2.08, 0.95, 0.17], [-2.48, 1.3, 0.22]]}
        radii={[0.024, 0.017, 0.008]} c="#556636" seg={40} radial={8} ridge={[0.16, 16]} />
      <Loft pts={[[-1.6, 0.5, -0.09], [-2.02, 0.88, -0.17], [-2.36, 1.18, -0.22]]}
        radii={[0.024, 0.017, 0.008]} c="#4d5c2e" seg={40} radial={8} ridge={[0.16, 16]} />
      <Loft pts={[[-1.64, 0.0, 0.07], [-1.78, -0.18, 0.1]]} radii={[0.04, 0.02]} c="#5f7038" seg={12} radial={8} />
      <Loft pts={[[-1.64, 0.0, -0.07], [-1.76, -0.16, -0.1]]} radii={[0.04, 0.02]} c="#556636" seg={12} radial={8} />
      {/* cánh trước (tegmen) xếp dọc lưng hơi mờ thấy tim bên dưới,
          hệ gân dọc + gân ngang rõ; cánh sau quạt mỏng hé dưới mép */}
      <Membrane origin={[-0.7, 0.34, 0.24]} axisU={[0, 1, 0.24]} axisV={[1, -0.2, -0.05]}
        width={0.52} length={2.3} taper={0.55} curl={0.05} bend={-0.05} c="#a9a06b" o={0.5} seed={63} />
      <Membrane origin={[-0.66, 0.28, 0.1]} axisU={[0, 1, 0.3]} axisV={[1, -0.24, -0.02]}
        width={0.62} length={2.15} taper={0.4} curl={0.07} bend={-0.04} c="#e8dfc2" o={0.3} seed={64} />
      {[0.5, 0.36, 0.22, 0.08].map((y0, i) => (
        <Loft key={'vein' + i}
          pts={[[-0.7, y0 + 0.08, 0.27], [0.35, y0 - 0.1, 0.26], [1.5, y0 - 0.3, 0.18]]}
          radii={[0.017, 0.014, 0.007]} c="#7d7448" seg={40} radial={7} />
      ))}
      {[0.1, 0.55, 1.0].map((x, i) => (
        <Loft key={'xvein' + i}
          pts={[[x - 0.55, 0.52 - i * 0.09, 0.26], [x - 0.42, 0.3 - i * 0.09, 0.28], [x - 0.3, 0.1 - i * 0.08, 0.26]]}
          radii={[0.01, 0.009, 0.008]} c="#8d8358" seg={20} radial={6} />
      ))}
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
  // Mạch lưng/bụng nằm TRONG thân (lệch tâm 0,15 < bán kính thân 0,21),
  // chỉ hé qua vỏ ẩm trong mờ — không dán ngoài mặt da
  const dorsal: V3[] = spine.map(([x, y, z]) => [x, y + 0.11, z + 0.1] as V3);
  const ventral: V3[] = spine.map(([x, y, z]) => [x, y - 0.11, z + 0.1] as V3);
  return (
    <group position={[2.35, -0.12, 0]}>
      {/* thân phân đốt nhẵn ẩm bóng: gợn đốt nông (0,03) + mẫu đốt
          shader sẫm nhẹ ở ranh giới, clearcoat cao như da ướt —
          không gợn sâu khô; vỏ hơi trong thấy mạch kín bên trong */}
      <Loft pts={spine}
        radii={[[0.09, 0.1], [0.18, 0.2], [0.205, 0.225], [0.205, 0.225], [0.19, 0.21], [0.16, 0.18], [0.125, 0.14], [0.055, 0.065]]}
        c="#a96a5c" o={0.78} rough={0.2} seg={130} radial={24} noise={0.01} seed={71}
        ridge={[0.03, 42]} pattern="worm" clearcoat={1} />
      {/* thùy đầu (prostomium) + miệng ở đầu trước */}
      <TissueBlob p={[-1.66, 0.56, 0.02]} r={0.085} s={[1.15, 0.8, 0.85]} c="#b57a68" seed={74} rough={0.3} />
      {/* đai sinh dục (clitellum): yên trơn dày, sáng hơn, ôm sát thân
          ở khoảng 1/4 chiều dài thân tính từ đầu (đốt ~32–37/120,
          tâm đai tại ~1,23/4,92 đơn vị cung), không gợn đốt */}
      <Loft pts={[[-0.64, 0.9, 0.07], [-0.36, 0.86, 0.08], [-0.08, 0.73, 0.07]]}
        radii={[[0.235, 0.255], [0.252, 0.272], [0.235, 0.255]]}
        c="#cf9a72" o={0.96} rough={0.24} seg={28} radial={24} noise={0.008} seed={72} clearcoat={0.95} />
      {/* ống tiêu hoá giữa thân */}
      <Loft pts={spine} radii={[0.045, 0.09, 0.1, 0.1, 0.09, 0.078, 0.06, 0.026]}
        c="#9a7a4e" rough={0.58} seg={90} radial={16} noise={0.04} seed={73} ridge={[0.04, 30]} />
      {/* mạch lưng (đỏ, đưa máu ra trước) + mạch bụng (xanh, ra sau):
          máu luôn trong mạch kín, thuôn ở hai đầu thân */}
      <VesselLoft pts={dorsal} r={0.042} c="#c0453e" flare={0.55} />
      <VesselLoft pts={ventral} r={0.037} c="#4a6db3" flare={0.55} />
      {/* 5 đôi cung động mạch ("tim") ôm quanh thực quản gần đầu,
          nối mạch lưng xuống mạch bụng, nằm gọn trong thân */}
      {[-1.36, -1.22, -1.08, -0.94, -0.8].map((x, i) => {
        const y = 0.76 + i * 0.04;
        return (
          <VesselLoft key={i} r={0.036} c="#c0453e" flare={1.25}
            pts={[[x, y + 0.12, 0.08], [x - 0.04, y + 0.02, 0.16], [x, y - 0.12, 0.08]]} />
        );
      })}
      {/* mao mạch phân đốt nối mạch lưng – bụng trong từng đốt */}
      {spine.slice(1, -1).map(([x, y, z], i) => (
        <group key={i}>
          <VesselLoft r={0.015} c="#d9776f" flare={0.8}
            pts={[[x, y + 0.1, z + 0.1], [x + 0.13, y + 0.01, z + 0.15], [x + 0.04, y - 0.1, z + 0.1]]} />
          <VesselLoft r={0.013} c="#7d94c4" flare={0.8}
            pts={[[x - 0.12, y + 0.1, z + 0.1], [x - 0.22, y, z + 0.14], [x - 0.09, y - 0.1, z + 0.1]]} />
        </group>
      ))}
      <Flow path={dorsal.map(([x, y, z]) => [x, y, z + 0.07] as V3)} n={6} c="#f87171" r={0.046} speed={0.45} />
      <Flow path={[...ventral].reverse().map(([x, y, z]) => [x, y, z + 0.07] as V3)} n={6} c="#60a5fa" r={0.046} speed={0.45} offset={0.4} />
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
    {/* khoang trong lõm tối màu máu, lùi sâu sau mặt cắt để thấy
        ngăn rỗng thật chứ không phải khối đặc */}
    <TissueBlob p={[0, -h * 0.05, -r * 0.52]} r={r * 0.72} s={[0.88, h / (r * 1.85), 0.55]}
      c={rimC} seed={seed + 1} rough={0.62} />
    {/* bè cơ trong ngăn */}
    <Strands r={r * 0.07} sag={r * 0.1} c={c} pairs={[
      [[-r * 0.55, h * 0.28, r * 0.1], [r * 0.4, -h * 0.3, r * 0.16]],
      [[r * 0.55, h * 0.24, r * 0.08], [-r * 0.38, -h * 0.34, r * 0.14]],
      [[0, h * 0.34, r * 0.2], [r * 0.12, -h * 0.38, r * 0.1]],
    ]} />
  </group>
);

const Fish: React.FC = () => (
  <group position={[-2.82, -0.3, 0]} scale={1.1}>
    {/* thân cá một lưới loft dẹt bên, mẫu vảy thủ tục: hàng vảy lệch
        nhau, mép vảy sẫm + pháp tuyến gồ ghề, lưng sẫm xanh loang
        xuống bụng sáng kem, bóng ướt clearcoat */}
    <Loft
      pts={[[-1.08, 0.58, 0], [-0.72, 0.64, 0], [-0.1, 0.62, 0], [0.52, 0.55, 0], [0.98, 0.48, 0], [1.18, 0.46, 0]]}
      radii={[[0.09, 0.2], [0.17, 0.48], [0.19, 0.5], [0.15, 0.4], [0.07, 0.17], [0.035, 0.09]]}
      c="#6f9a92" o={0.98} rough={0.3} seg={80} radial={30} noise={0.02} seed={91}
      pattern="scales" clearcoat={0.9}
    />
    {/* vây đuôi / vây lưng / vây ngực dạng màng có gân; vây ngực lùi
        sau cửa sổ tim, không che khoang tim */}
    <Membrane origin={[1.14, 0.46, 0]} axisU={[0, 1, 0]} axisV={[1, 0.02, 0]}
      width={0.92} length={0.52} taper={0.18} curl={0.05} c="#cf7a5c" o={0.78} seed={93} clearcoat={0.6} />
    <Membrane origin={[-0.15, 1.06, 0]} axisU={[1, 0, 0]} axisV={[0.25, 1, 0]}
      width={0.85} length={0.34} taper={0.5} curl={0.04} c="#c97a5e" o={0.66} seed={94} clearcoat={0.6} />
    <Membrane origin={[-0.08, 0.4, 0.17]} axisU={[0, 1, 0.3]} axisV={[0.55, -0.75, 0.35]}
      width={0.32} length={0.4} taper={0.55} curl={0.06} c="#e0a078" o={0.62} seed={95} clearcoat={0.6} />
    {/* mắt + miệng */}
    <TissueBlob p={[-0.9, 0.74, 0.14]} r={0.075} s={[0.85, 1, 0.55]} c="#2f2a24" seed={96} rough={0.18} />
    <Loft pts={[[-1.1, 0.5, 0.1], [-1.02, 0.44, 0.13], [-0.92, 0.44, 0.14]]}
      radii={[0.018, 0.016, 0.014]} c="#5d7a72" seg={16} radial={8} />
    {/* mang lộ rõ phía trước–trên: 4 cung mang, mỗi cung hai hàng lá
        mang đỏ tươi (sợi mang + lá mang) — nơi máu nhận O₂ */}
    {[0, 1, 2, 3].map(i => (
      <group key={i}>
        <Loft pts={[[-0.76 + i * 0.09, 1.0, 0.13], [-0.82 + i * 0.09, 0.66, 0.19], [-0.74 + i * 0.09, 0.36, 0.14]]}
          radii={[0.028, 0.036, 0.028]} c="#a83a34" seg={32} radial={10} noise={0.03} seed={100 + i} />
        <Membrane origin={[-0.78 + i * 0.09, 0.96, 0.11]} axisU={[0, 0, 1]} axisV={[-0.1, -1, 0.08]}
          width={0.22} length={0.56} taper={0.25} curl={0.05} c="#c0392b" o={0.92} seed={110 + i} clearcoat={0.7} />
        {[0.88, 0.75, 0.62, 0.49].map((y, j) => (
          <Loft key={j} pts={[[-0.8 + i * 0.09, y, 0.2], [-0.68 + i * 0.09, y - 0.07, 0.24]]}
            radii={[0.013, 0.008]} c="#d64541" seg={12} radial={7} />
        ))}
      </group>
    ))}
    {/* nắp mang mở lật ra sau–trên, không che lá mang */}
    <Membrane origin={[-0.44, 1.04, -0.06]} axisU={[0, 0, 1]} axisV={[0.62, -0.62, 0.06]}
      width={0.36} length={0.6} taper={0.35} curl={0.14} c="#6f9a90" o={0.45} seed={97} clearcoat={0.7} />
    {/* Cửa sổ cắt thân ở khoang tim: tim nằm TRONG khoang tim ngay
        sau–dưới mang (không treo ngoài bụng) — nền khoang lõm sẫm
        màu phủ lên sườn thân, viền mép cắt thịt/cơ bao quanh, tim
        2 ngăn cắt mở lùi sâu trong cửa sổ */}
    <TissueBlob p={[-0.4, 0.32, 0.13]} r={0.34} s={[1.05, 1.18, 0.34]} c="#5e2f2c" seed={117} rough={0.58} />
    <Loft
      pts={[
        [-0.4, 0.72, 0.2], [-0.13, 0.62, 0.21], [-0.05, 0.32, 0.21], [-0.14, 0.02, 0.2],
        [-0.4, -0.08, 0.19], [-0.66, 0.02, 0.2], [-0.75, 0.32, 0.21], [-0.67, 0.62, 0.21],
        [-0.4, 0.72, 0.2],
      ]}
      radii={[0.032, 0.036, 0.038, 0.036, 0.032, 0.036, 0.038, 0.036, 0.032]}
      c="#c98a76" rough={0.42} seg={72} radial={12} noise={0.03} seed={118} clearcoat={0.7}
    />
    {/* tim 2 ngăn trong khoang: xoang tĩnh mạch mỏng phía sau, tâm
        nhĩ trên, tâm thất dưới thành dày, van giữa hai ngăn.
        Cả tim chỉ một màu máu nghèo O₂ (xanh) */}
    <TissueBlob p={[-0.16, 0.46, 0.17]} r={0.11} s={[1.1, 0.75, 0.65]} c="#7d90b8" seed={115} rough={0.45} />
    <CutChamber p={[-0.4, 0.46, 0.2]} h={0.36} r={0.185} c="#7183ad" rimC="#3d548c" seed={98} />
    <CutChamber p={[-0.4, 0.1, 0.2]} h={0.44} r={0.21} c="#5f74a8" rimC="#31467c" seed={99} />
    {[0.4, 2.5, 4.6].map((a, i) => (
      <Leaflet key={i} center={[-0.4, 0.27, 0.22]} axisU={[1, 0, 0]} axisV={[0, 0.25, 1]}
        radius={0.13} angleStart={a} angleEnd={a + 1.9} depth={0.09} />
    ))}
    {/* bóng động mạch (bulbus arteriosus): bầu cơ nhạt màu phía
        trước tâm thất trong khoang, nối động mạch bụng lên mang */}
    <Loft pts={[[-0.62, 0.06, 0.18], [-0.64, 0.28, 0.2], [-0.62, 0.46, 0.18]]}
      radii={[0.07, 0.095, 0.055]} c="#cbb59a" rough={0.44} seg={32} radial={16} noise={0.03} seed={116} clearcoat={0.6} />
    <VesselLoft pts={[[-0.5, 0.12, 0.2], [-0.6, 0.12, 0.19]]} r={0.05} c="#5f74a8" flare={1.1} />
    {/* mạch: thất -> bóng -> mang (xanh nghèo O₂), mang -> cơ thể
        (đỏ giàu O₂, chỉ sau mang), cơ thể -> xoang/nhĩ (xanh) */}
    <VesselLoft pts={[[-0.62, 0.44, 0.18], [-0.66, 0.58, 0.18]]} r={0.045} c="#4a6db3" flare={1.15} />
    <VesselLoft pts={[[-0.5, 0.92, 0.14], [0.1, 0.92, 0.12], [0.72, 0.76, 0.09], [1.05, 0.56, 0.06]]} r={0.042} c="#c0453e" taperTo={0.5} />
    <VesselLoft pts={[[0.72, 0.32, 0.07], [0.05, 0.34, 0.09], [-0.14, 0.46, 0.13]]} r={0.038} c="#4a6db3" taperTo={1.1} />
    {[0.0, 0.42].map((x, i) => (
      <VesselLoft key={i} r={0.02} c="#d9776f" flare={0.9}
        pts={[[x, 0.88, 0.13], [x + 0.08, 0.55, 0.15], [x + 0.02, 0.26, 0.14]]} />
    ))}
    <Flow path={[[-0.4, 0.1, 0.42], [-0.46, 0.4, 0.44], [-0.6, 0.6, 0.4]]} n={3} c="#60a5fa" r={0.048} speed={0.6} />
    <Flow path={[[-0.42, 0.92, 0.26], [0.25, 0.9, 0.24], [0.85, 0.72, 0.2]]} n={4} c="#f87171" r={0.048} speed={0.6} offset={0.3} />
    <Flow path={[[0.6, 0.24, 0.26], [0.0, 0.34, 0.28], [-0.18, 0.44, 0.32]]} n={3} c="#60a5fa" r={0.048} speed={0.6} offset={0.55} />
  </group>
);

const Frog: React.FC = () => (
  <group position={[0, -0.42, 0]}>
    {/* phổi thật HRA thu nhỏ phía sau vai */}
    <AirwayGLB scale={4.2} offset={[0, 0.85, -0.72]} partOverride="amphibian" />
    {/* thân ếch một lưới loft, đầu rộng, da ẩm loang đốm: mẫu shader
        đốm ô-liu + hạt gồ ghề pháp tuyến, clearcoat cao như da ướt */}
    <Loft
      pts={[[0, -0.82, 0], [0, -0.42, 0.02], [0, 0.02, 0.02], [0, 0.42, 0], [0, 0.72, -0.03]]}
      radii={[[0.3, 0.42], [0.48, 0.66], [0.5, 0.68], [0.42, 0.6], [0.26, 0.42]]}
      c="#6f9a52" rough={0.26} seg={56} radial={30} noise={0.045} seed={121}
      pattern="frog" clearcoat={0.95}
    />
    {/* bụng sáng */}
    <Membrane origin={[0, -0.62, 0.42]} axisU={[1, 0, 0]} axisV={[0, 1, -0.12]}
      width={0.78} length={0.95} taper={0.25} curl={0.16} c="#e9e4c4" o={0.92} seed={122} clearcoat={0.85} />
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
          radii={[[0.17, 0.2], [0.19, 0.22], [0.09, 0.11]]} c="#648c48" rough={0.28} seg={40} radial={16} noise={0.04} seed={130 + s} pattern="frog" clearcoat={0.95} />
        <Loft pts={[[s * 1.0, -0.62, 0.28], [s * 0.88, -0.98, 0.34]]}
          radii={[0.085, 0.055]} c="#6f9a52" rough={0.28} seg={24} radial={12} noise={0.03} seed={132 + s} pattern="frog" clearcoat={0.95} />
        {[-0.16, -0.05, 0.07, 0.18].map((dx, i) => (
          <Loft key={i} pts={[[s * 0.88, -0.98, 0.36], [s * (0.88 + dx), -1.12, 0.52]]}
            radii={[0.028, 0.014]} c="#7fa85e" rough={0.3} seg={14} radial={8} clearcoat={0.9} />
        ))}
        <Loft pts={[[s * 0.48, -0.05, 0.3], [s * 0.62, -0.55, 0.4], [s * 0.6, -0.98, 0.46]]}
          radii={[0.075, 0.058, 0.04]} c="#648c48" rough={0.28} seg={36} radial={12} noise={0.03} seed={134 + s} pattern="frog" clearcoat={0.95} />
        {[-0.09, 0, 0.09].map((dx, i) => (
          <Loft key={'toe' + i} pts={[[s * 0.6, -0.98, 0.48], [s * (0.6 + dx), -1.1, 0.62]]}
            radii={[0.022, 0.011]} c="#7fa85e" rough={0.3} seg={12} radial={8} clearcoat={0.9} />
        ))}
      </group>
    ))}
    {/* tim 3 ngăn cắt mở trước ngực: 2 tâm nhĩ ngăn bởi vách rõ
        (phải xanh nghèo O₂, trái đỏ giàu O₂), 1 tâm thất chung lớn
        màu pha trộn — khác hẳn cá 2 ngăn và thú 4 ngăn */}
    <CutChamber p={[-0.22, 0.26, 0.5]} h={0.4} r={0.19} c="#7183ad" rimC="#3d548c" seed={140} />
    <CutChamber p={[0.22, 0.26, 0.5]} h={0.4} r={0.19} c="#b05146" rimC="#7c322b" seed={141} />
    <Membrane origin={[0, 0.08, 0.52]} axisU={[0, 0, 1]} axisV={[0, 1, 0]}
      width={0.3} length={0.38} taper={0.15} curl={0.02} c="#c9a08a" o={0.95} seed={143} />
    <CutChamber p={[0, -0.32, 0.52]} h={0.56} r={0.27} c="#96606e" rimC="#63364a" seed={142} />
    {[0.4, 2.5, 4.6].map((a, i) => (
      <Leaflet key={i} center={[0, -0.02, 0.54]} axisU={[1, 0, 0]} axisV={[0, 0.25, 1]}
        radius={0.17} angleStart={a} angleEnd={a + 1.9} depth={0.1} />
    ))}
    {/* thân động mạch chung (conus) từ tâm thất chia lên phổi/cơ thể */}
    <Loft pts={[[0, -0.14, 0.56], [0, 0.06, 0.58]]}
      radii={[0.09, 0.07]} c="#a86a8a" rough={0.46} seg={20} radial={14} noise={0.03} seed={144} />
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

      {/* Cảnh 1: thân trên phóng to lấp khung (đầu–ngực–bụng), chân
          cắt dưới gối (cropBelowY = -0,58 m giải phẫu); phổi–tim–hệ
          mạch HRA thật + gan/ruột/thận đúng vị trí, phổi hơi trong
          để không che tim/mạch phổi. Tỉ lệ 4,7 (cũ 3,35), dịch
          xuống 0,8: đầu y≈3,5, mặt cắt chân y≈-3,5; mạch chi/dòng
          máu bổ sung đã đổi toạ độ theo cùng tỉ lệ khung mới. */}
      <DampScene s={w(1)}>
        <BodyGLB scale={4.7} offset={[0, -0.8, 0]} cropBelowY={-0.58} />
        <AirwayGLB scale={4.7} offset={[0, -0.8, 0]} center={[0, 0, 0]} opacityScale={0.84} />
        {/* mạch chi: hệ mạch HRA chỉ tới thân, bổ sung mạch tay/chân + mao mạch */}
        <Part id="systemic_circuit">
          {[-1, 1].map(s => (
            <group key={s}>
              {/* Mạch tay theo đúng trục chi: vai -> khuỷu -> cổ tay,
                  nằm giữa lòng chi, gốc loe, ngọn thuôn vào bàn tay */}
              <VesselLoft r={0.033} c="#d63a2f" flare={1.45} taperTo={0.5}
                pts={[[s * 0.73, 1.67, 0.08], [s * 1.23, 0.77, 0.07], [s * 1.63, -0.07, 0.07], [s * 1.96, -0.74, 0.07]]} />
              <VesselLoft r={0.029} c="#3f66b0" flare={0.55} taperTo={1.5}
                pts={[[s * 1.88, -0.66, 0.15], [s * 1.54, 0.01, 0.15], [s * 1.15, 0.86, 0.15], [s * 0.65, 1.61, 0.15]]} />
              {/* Mạch chân nối liền động mạch chủ bụng/tĩnh mạch chủ dưới:
                  chủ bụng -> chậu chung -> chậu ngoài -> đùi -> dưới gối,
                  không cụt ngang bẹn */}
              <VesselLoft r={0.044} c="#d63a2f" flare={1.25} taperTo={0.62}
                pts={[[s * 0.1, -0.12, 0.08], [s * 0.2, -0.3, 0.08], [s * 0.34, -0.49, 0.08], [s * 0.4, -1.9, 0.08], [s * 0.43, -2.96, 0.08], [s * 0.44, -3.42, 0.08]]} />
              <VesselLoft r={0.039} c="#3f66b0" flare={0.62} taperTo={1.35}
                pts={[[s * 0.53, -3.4, 0.15], [s * 0.52, -2.4, 0.15], [s * 0.34, -0.52, 0.15], [s * 0.18, -0.3, 0.15], [s * 0.02, -0.12, 0.15]]} />
              {/* chùm mao mạch gọn trong bàn tay / ở mỏm cắt chân */}
              {[-0.09, 0, 0.09].map((dx, i) => (
                <VesselLoft key={'h' + i} r={0.016} c="#e08a7d" flare={0.9} taperTo={0.45}
                  pts={[[s * 1.96, -0.74, 0.1], [s * (2.1 + dx), -1.08, 0.11]]} />
              ))}
            </group>
          ))}
        </Part>
        {/* dòng vòng nhỏ: tim -> phổi (xanh), phổi -> tim (đỏ) */}
        <Flow path={[[0.07, 1.56, 0.59], [-0.77, 1.81, 0.56], [-1.33, 1.73, 0.5]]} n={3} c="#93c5fd" r={0.07} speed={0.55} />
        <Flow path={[[0.17, 1.61, 0.59], [0.87, 1.87, 0.56], [1.37, 1.75, 0.5]]} n={3} c="#93c5fd" r={0.07} speed={0.55} offset={0.25} />
        <Flow path={[[-1.19, 1.33, 0.56], [-0.56, 1.42, 0.62], [0.03, 1.44, 0.62]]} n={3} c="#fca5a5" r={0.07} speed={0.55} offset={0.45} />
        <Flow path={[[1.26, 1.37, 0.56], [0.63, 1.44, 0.62], [0.11, 1.47, 0.62]]} n={3} c="#fca5a5" r={0.07} speed={0.55} offset={0.65} />
        {/* dòng vòng lớn: động mạch chủ xuống nuôi cơ thể tới mỏm chân,
            tĩnh mạch chủ đưa máu về tim */}
        <Flow path={[[0.07, 1.94, 0.59], [0.11, 0.74, 0.62], [0.17, -0.45, 0.59], [0.42, -2.0, 0.5], [0.46, -3.35, 0.42]]} n={6} c="#f87171" r={0.078} speed={0.5} />
        <Flow path={[[0.56, -3.35, 0.48], [0.54, -1.8, 0.53], [0.22, -0.38, 0.62], [-0.11, 0.95, 0.62], [-0.07, 1.53, 0.62]]} n={6} c="#60a5fa" r={0.078} speed={0.5} offset={0.4} />
        <Flow path={[[0.76, 1.64, 0.25], [1.26, 0.74, 0.24], [1.66, -0.1, 0.24], [1.96, -0.72, 0.24]]} n={3} c="#f87171" r={0.055} speed={0.5} offset={0.2} />
        <Tag show={stage === 1} p={[2.45, -3.3, 0]} tone="amber">Cơ thể · Body</Tag>
        {stage === 1 && <Tag p={[2.15, 2.05, 0.6]} tone="slate">Tim · Heart</Tag>}
      </DampScene>

      {/* Cảnh 2: hệ hở châu chấu / hệ kín giun đất */}
      <DampScene s={w(2)}>
        <Part id="open_system">
          <GrasshopperOrgans p={[-2.35, -0.25, 0]} s={1.05} inside="heart" />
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
          <FishOrgans p={[-3.15, 0.0, 0]} size={2.9} />
          <Tag show={stage === 3} p={[-3.72, 1.28, 0]} tone="sky">Mang · Gills</Tag>
          <Tag show={stage === 3} p={[-2.8, -1.98, 0]} tone="sky">Đơn · tim 2 ngăn</Tag>
        </Part>
        <Part id="amphibian">
          <FrogOrgans p={[0, -1.1, 0]} size={2.3} rot={[0, -0.35, 0]} />
          <Tag show={stage === 3} p={[0.82, 1.42, 0]} tone="slate">Phổi · Lungs</Tag>
          <Tag show={stage === 3} p={[0, -1.98, 0]} tone="slate">3 ngăn · máu pha trộn</Tag>
        </Part>
        <Part id="double">
          <AirwayGLB scale={4.9} offset={[2.8, 0.78, -0.45]} partOverride="double" />
          <HeartGLB scale={13} offset={[2.66, -0.72, 0.32]} rotation={[-0.04, 0.13, 0]}
            beatAmp={0.04} partOverride="double" />
          <Flow path={[[2.55, -0.15, 0.85], [2.25, 0.45, 0.6], [2.15, 0.95, 0.35]]} n={3} c="#93c5fd" r={0.05} speed={0.55} />
          <Flow path={[[3.3, 0.85, 0.35], [3.15, 0.25, 0.65], [2.95, -0.25, 0.85]]} n={3} c="#fca5a5" r={0.05} speed={0.55} offset={0.4} />
          <Tag show={stage === 3} p={[3.62, 1.42, 0]} tone="rose">Phổi · Lungs</Tag>
          <Tag show={stage === 3} p={[2.8, -1.98, 0]} tone="rose">Kép · tim 4 ngăn</Tag>
        </Part>
      </DampScene>

      <Label id="atrium" p={[-3.15, 0.75, 0.4]} anchor={[-1.3, 0.72, 0.35]} />
      <Label id="ventricle" p={[3.05, -1.25, 0.4]} anchor={[1.3, -1.3, 0.35]} />
      <Label id="valve" p={[3.1, 0.3, 0.5]} anchor={[-0.55, -0.85, 0.6]} />
      <Label id="aorta" p={[2.0, 2.72, 0]} anchor={[0.42, 2.2, 0.2]} />
      <Label id="pulmonary_vessels" p={[-3.1, 2.68, 0]} anchor={[-0.9, 1.85, 0.3]} onlySelected />
      <Label id="pulmonary_circuit" p={[-3.0, 2.72, 0]} anchor={[-1.12, 1.84, 0.56]} />
      <Label id="systemic_circuit" p={[3.05, 0.55, 0.4]} anchor={[0.25, 0.07, 0.49]} />
      <Label id="lungs" p={[-3.1, 1.5, 0]} anchor={[-1.09, 1.61, 0.42]} onlySelected />
      <Label id="open_system" p={[-2.35, 2.28, 0]} anchor={[-2.35, 0.62, 0.35]} />
      <Label id="closed_system" p={[2.35, 2.28, 0]} anchor={[2.35, 0.85, 0.35]} />
      <Label id="single" p={[-2.8, 2.42, 0]} anchor={[-3.3, 0.45, 0.3]} />
      <Label id="amphibian" p={[0, 2.42, 0]} anchor={[0.3, -0.62, 0.45]} />
      <Label id="double" p={[2.8, 2.42, 0]} anchor={[2.66, -0.35, 0.5]} />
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
