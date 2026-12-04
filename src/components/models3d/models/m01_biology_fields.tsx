import React, { useMemo } from 'react';
import { ModelDef, Part, Label, M, Ball, Tube, Ring, Spin, Caps, BoxM, Cyl, Rod } from '../engine';

type V3 = [number, number, number];

const parts: ModelDef['parts'] = [
  { id: 'biology', nameVi: 'Sinh học', nameEn: 'Biology', ipa: '/baɪˈɒlədʒi/', color: '#22d3ee', descVi: 'Ngành khoa học nghiên cứu về sự sống; đối tượng là các sinh vật cùng các cấp độ tổ chức của thế giới sống.', descEn: 'The science of life; it studies organisms and all levels of organisation of the living world.' },
  { id: 'basic', nameVi: 'Nghiên cứu cơ bản', nameEn: 'Basic research', ipa: '/ˈbeɪsɪk rɪˈsɜːtʃ/', color: '#38bdf8', descVi: 'Tìm hiểu cấu trúc các cấp độ tổ chức sống, phân loại, cách thức vận hành và tiến hoá của thế giới sống.', descEn: 'Studies the structure, classification, functioning and evolution of the living world.' },
  { id: 'applied', nameVi: 'Nghiên cứu ứng dụng', nameEn: 'Applied research', ipa: '/əˈplaɪd rɪˈsɜːtʃ/', color: '#a78bfa', descVi: 'Đưa những phát kiến mới về sinh học vào thực tiễn đời sống; hai lĩnh vực ngày càng giao thoa.', descEn: 'Brings new biological discoveries into everyday life; the two fields increasingly overlap.' },
  { id: 'medicine', nameVi: 'Y – dược học', nameEn: 'Medicine & pharmacy', ipa: '/ˈmedsn ənd ˈfɑːməsi/', color: '#f43f5e', descVi: 'Thuốc hướng đích tác động tới protein riêng biệt chữa bệnh hiểm nghèo như ung thư; vaccine mRNA; y học cá thể hoá.', descEn: 'Targeted drugs act on specific proteins to treat diseases such as cancer; mRNA vaccines; personalised medicine.' },
  { id: 'forensics', nameVi: 'Pháp y', nameEn: 'Forensic science', ipa: '/fəˈrensɪk ˈsaɪəns/', color: '#f59e0b', descVi: 'Giải trình tự DNA từ sợi tóc, vết máu… "dấu vân tay DNA" giúp nhận diện cá thể, xác định quan hệ huyết thống.', descEn: 'DNA from hair or blood is sequenced; a DNA fingerprint identifies individuals and family relationships.' },
  { id: 'agriculture', nameVi: 'Nông – lâm – ngư nghiệp', nameEn: 'Agriculture, forestry & fisheries', ipa: '/ˈæɡrɪkʌltʃə/', color: '#22c55e', descVi: 'Tạo giống năng suất cao, sinh vật biến đổi gene, nhân giống bằng nuôi cấy mô, nhân bản động vật.', descEn: 'Breeding high-yield varieties, GM organisms, tissue-culture propagation and animal cloning.' },
  { id: 'food', nameVi: 'Công nghệ thực phẩm', nameEn: 'Food technology', ipa: '/fuːd tekˈnɒlədʒi/', color: '#fb923c', descVi: 'Sản xuất sữa chua và sản phẩm lên men; biện pháp bảo quản thực phẩm lâu dài.', descEn: 'Making yogurt and other fermented products; methods to preserve food for a long time.' },
  { id: 'environment', nameVi: 'Bảo vệ môi trường', nameEn: 'Environmental protection', ipa: '/ɪnˌvaɪrənˈmentl prəˈtekʃn/', color: '#10b981', descVi: 'Vi sinh vật làm sạch nơi ô nhiễm phóng xạ, kim loại nặng (Deinococcus radiodurans, Shewanella oneidensis); năng lượng sạch.', descEn: 'Microbes clean up radiation and heavy metals (Deinococcus radiodurans, Shewanella oneidensis); clean energy.' },
  { id: 'biomimetics', nameVi: 'Phỏng sinh học', nameEn: 'Biomimetics', ipa: '/ˌbaɪəʊmɪˈmetɪks/', color: '#94a3b8', descVi: 'Công nghệ bắt chước sinh vật, VD robot "giao tiếp" với nhau như loài kiến.', descEn: 'Technology that copies living things, e.g. robots that "communicate" like ants.' },
  { id: 'sustainable', nameVi: 'Phát triển bền vững', nameEn: 'Sustainable development', ipa: '/səˈsteɪnəbl dɪˈveləpmənt/', color: '#4ade80', descVi: 'Đáp ứng nhu cầu hiện tại nhưng không làm tổn hại khả năng đáp ứng nhu cầu của thế hệ tương lai (WCED, 1987).', descEn: 'Meeting present needs without harming the ability of future generations to meet theirs (WCED, 1987).' },
];

const Helix: React.FC = () => {
  const [a, b] = useMemo(() => {
    const p1: V3[] = [], p2: V3[] = [];
    for (let i = 0; i <= 30; i++) {
      const t = i * 0.42;
      const y = -1.1 + i * 0.075;
      p1.push([Math.cos(t) * 0.45, y, Math.sin(t) * 0.45]);
      p2.push([Math.cos(t + Math.PI) * 0.45, y, Math.sin(t + Math.PI) * 0.45]);
    }
    return [p1, p2];
  }, []);
  return (
    <Spin speed={0.6}>
      <Tube pts={a} r={0.05} c="#67e8f9" />
      <Tube pts={b} r={0.05} c="#c4b5fd" />
      {a.filter((_, i) => i % 3 === 0).map((p, i) => (
        <Rod key={i} a={p} b={b[i * 3]} r={0.025} c="#fde68a" />
      ))}
    </Spin>
  );
};

const POS: Record<string, V3> = {
  medicine: [-3.6, -0.45, 0], forensics: [0, -0.45, 0], agriculture: [3.6, -0.45, 0],
  food: [-3.6, -2.25, 0], environment: [0, -2.25, 0], biomimetics: [3.6, -2.25, 0],
};

const Scene: ModelDef['Scene'] = () => (
  <group>
    {/* Sinh học ở trung tâm trên: chuỗi DNA + 2 vòng nghiên cứu cơ bản/ứng dụng */}
    <group position={[0, 1.5, 0]}>
      <Part id="biology">
        <Ball r={0.72} c="#0e7490" o={0.3} />
        <Helix />
      </Part>
      <Part id="basic">
        <Ring R={1.25} r={0.035} c="#38bdf8" rot={[Math.PI / 2, 0, 0]} />
      </Part>
      <Part id="applied">
        <Ring R={1.62} r={0.035} c="#a78bfa" rot={[Math.PI / 2 + 0.22, 0, 0]} />
      </Part>
    </group>
    {/* Phát triển bền vững: Trái Đất + vòng xanh */}
    <group position={[-3.6, 1.5, 0]}>
      <Part id="sustainable">
        <Ball r={0.52} c="#2563eb" />
        <Ball p={[0.24, 0.18, 0.3]} r={0.19} c="#22c55e" s={[1.3, 0.7, 0.6]} />
        <Ball p={[-0.28, -0.12, 0.28]} r={0.16} c="#16a34a" s={[1, 0.9, 0.6]} />
        <Ring R={0.8} r={0.03} c="#4ade80" rot={[Math.PI / 2, 0, 0]} />
      </Part>
    </group>
    <group position={[3.6, 1.5, 0]}>
      <Part id="basic">
        <Ball r={0.34} c="#0ea5e9" o={0.85} />
        <Tube pts={[[-0.3, 0, 0.2], [-0.1, 0.22, 0.3], [0.15, -0.05, 0.32], [0.32, 0.15, 0.18]]} r={0.035} c="#bae6fd" />
        <Ball p={[0.42, 0.32, 0]} r={0.09} c="#facc15" />
        <Ball p={[-0.45, -0.3, 0]} r={0.07} c="#f472b6" />
      </Part>
    </group>

    <group position={POS.medicine}>
      <Part id="medicine">
        <Caps len={0.55} r={0.2} c="#f43f5e" rot={[0, 0, 0.7]} />
        <Caps p={[0.28, -0.28, 0.1]} len={0.3} r={0.14} c="#ffffff" rot={[0, 0, 0.7]} />
        <BoxM p={[-0.42, 0.3, 0.15]} s={[0.34, 0.12, 0.06]} c="#ef4444" />
        <BoxM p={[-0.42, 0.3, 0.15]} s={[0.12, 0.34, 0.06]} c="#ef4444" />
      </Part>
    </group>
    <group position={POS.forensics}>
      <Part id="forensics">
        <Ring R={0.36} r={0.055} c="#f59e0b" />
        <Ball r={0.33} c="#bae6fd" o={0.35} s={[1, 1, 0.15]} />
        <Rod a={[0.25, -0.25, 0]} b={[0.62, -0.62, 0]} r={0.065} c="#78350f" />
        {[0.1, 0.17, 0.24].map((r, i) => (
          <Tube key={i} pts={Array.from({ length: 13 }, (_, k) => {
            const a = -0.6 + (k / 12) * 4.2;
            return [Math.cos(a) * r, Math.sin(a) * r, 0.06] as V3;
          })} r={0.016} c="#92400e" />
        ))}
      </Part>
    </group>
    <group position={POS.agriculture}>
      <Part id="agriculture">
        <Cyl p={[-0.25, 0, 0]} rt={0.045} h={0.75} c="#15803d" />
        <Ball p={[-0.05, 0.18, 0]} r={0.16} c="#22c55e" s={[1.7, 0.55, 0.8]} />
        <Ball p={[-0.45, 0.34, 0]} r={0.16} c="#4ade80" s={[1.7, 0.55, 0.8]} />
        <Cyl p={[-0.25, -0.48, 0]} rt={0.26} rb={0.18} h={0.26} c="#92400e" />
        {/* cá */}
        <Ball p={[0.38, -0.25, 0.1]} r={0.2} c="#38bdf8" s={[1.7, 0.75, 0.45]} />
        <mesh position={[0.72, -0.25, 0.1]} rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[0.14, 0.24, 4]} />
          <M c="#0284c7" />
        </mesh>
        <Ball p={[0.18, -0.18, 0.2]} r={0.035} c="#0f172a" />
      </Part>
    </group>
    <group position={POS.food}>
      <Part id="food">
        {/* hũ sữa chua + thìa */}
        <Cyl rt={0.3} rb={0.24} h={0.55} c="#ffffff" o={0.95} />
        <Cyl p={[0, 0.31, 0]} rt={0.32} h={0.09} c="#fb923c" />
        <Cyl p={[0, -0.02, 0.26]} rt={0.2} h={0.3} c="#fdba74" rot={[Math.PI / 2, 0, 0]} />
        <Rod a={[0.18, 0.3, 0.1]} b={[0.48, 0.72, 0.1]} r={0.03} c="#cbd5e1" />
        <Ball p={[0.52, 0.78, 0.1]} r={0.09} c="#e2e8f0" s={[0.8, 1.2, 0.35]} />
      </Part>
    </group>
    <group position={POS.environment}>
      <Part id="environment">
        <Ball r={0.36} c="#0ea5e9" />
        <Ball p={[0.12, 0.14, 0.26]} r={0.14} c="#22c55e" s={[1.3, 0.8, 0.5]} />
        <Ball p={[-0.18, -0.14, 0.24]} r={0.11} c="#16a34a" s={[1, 0.9, 0.5]} />
        {/* lá cây */}
        <Ball p={[0.48, 0.42, 0.1]} r={0.16} c="#4ade80" s={[1.7, 0.6, 0.35]} />
        <Rod a={[0.3, 0.3, 0.1]} b={[0.62, 0.52, 0.1]} r={0.018} c="#15803d" />
      </Part>
    </group>
    <group position={POS.biomimetics}>
      <Part id="biomimetics">
        {/* robot kiến */}
        <Ball p={[-0.32, 0, 0]} r={0.2} c="#94a3b8" s={[1.25, 0.95, 0.9]} />
        <Ball p={[0.02, 0.02, 0]} r={0.14} c="#cbd5e1" />
        <Ball p={[0.32, 0.08, 0]} r={0.16} c="#94a3b8" />
        <Ball p={[0.38, 0.14, 0.11]} r={0.04} c="#22d3ee" />
        <Ball p={[0.38, 0.14, -0.11]} r={0.04} c="#22d3ee" />
        <Tube pts={[[0.4, 0.22, 0.08], [0.55, 0.42, 0.14], [0.72, 0.46, 0.16]]} r={0.018} c="#64748b" />
        <Tube pts={[[0.4, 0.22, -0.08], [0.55, 0.42, -0.14], [0.72, 0.46, -0.16]]} r={0.018} c="#64748b" />
        {[-0.12, 0.02, 0.16].map(x => (
          <group key={x}>
            <Rod a={[x, -0.1, 0.1]} b={[x - 0.08, -0.42, 0.3]} r={0.02} c="#64748b" />
            <Rod a={[x, -0.1, -0.1]} b={[x - 0.08, -0.42, -0.3]} r={0.02} c="#64748b" />
          </group>
        ))}
      </Part>
    </group>

    <Label id="biology" p={[0, 2.85, 0]} anchor={[0, 2.0, 0]} />
    <Label id="sustainable" p={[-3.6, 2.6, 0]} anchor={[-3.6, 2.05, 0]} />
    <Label id="basic" p={[3.6, 2.6, 0]} anchor={[3.6, 1.95, 0]} />
    <Label id="applied" p={[2.05, 1.05, 0.4]} anchor={[1.45, 1.35, 0.4]} />
    {(Object.keys(POS) as (keyof typeof POS)[]).map(id => (
      <Label key={id} id={id} p={[POS[id][0], POS[id][1] + 0.92, 0]} anchor={[POS[id][0], POS[id][1] + 0.35, 0]} />
    ))}
  </group>
);

const def: ModelDef = {
  id: 'm01_biology_fields',
  titleVi: 'Sinh học, các lĩnh vực và ngành nghề liên quan',
  titleEn: 'Biology, its fields and related careers',
  source: 'SGK Sinh học 10 KNTT – Bài 1, tr. 5–11',
  parts,
  Scene,
  camera: [0, 0.5, 10.8],
  autoRotate: false,
};
export default def;
