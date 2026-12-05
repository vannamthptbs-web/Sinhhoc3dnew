import React, { useMemo } from 'react';
import { ModelDef, Part, Label, M, Ball, Tube, Ring, Spin, Caps, Cyl, Rod, Bob } from '../engine';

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

/** DNA mềm như hình tham chiếu: hai mạch hạt bo tròn nối bậc thang, quay chậm */
const Helix: React.FC = () => {
  const pts = useMemo(() => Array.from({ length: 37 }, (_, i) => {
    const t = i * 0.42, y = -1.15 + i * 0.064;
    return { a: [Math.cos(t) * 0.42, y, Math.sin(t) * 0.42] as V3, b: [Math.cos(t + Math.PI) * 0.42, y, Math.sin(t + Math.PI) * 0.42] as V3 };
  }), []);
  return (
    <Spin speed={0.45}>
      <Tube pts={pts.map(q => q.a)} r={0.075} c="#7dd3fc" seg={160} />
      <Tube pts={pts.map(q => q.b)} r={0.075} c="#f9a8d4" seg={160} />
      {pts.filter((_, i) => i % 3 === 0).map((q, i) => (
        <group key={i}>
          <Rod a={q.a} b={[0, q.a[1], 0]} r={0.045} c="#bae6fd" />
          <Rod a={[0, q.a[1], 0]} b={q.b} r={0.045} c="#fbcfe8" />
          <Ball p={q.a} r={0.09} c="#38bdf8" /><Ball p={q.b} r={0.09} c="#f472b6" />
        </group>
      ))}
    </Spin>
  );
};

/** Bong bóng lĩnh vực bán trong như hình tham chiếu */
const Bubble: React.FC<{ c: string; children: React.ReactNode }> = ({ c, children }) => (
  <group>
    <Ball r={0.78} c={c} o={0.16} s={[1.18, 0.92, 0.72]} seg={48} />
    <Ring R={0.8} r={0.018} c={c} o={0.55} rot={[0.25, 0, 0]} />
    {children}
  </group>
);

const Leaf: React.FC<{ p?: V3; s?: number; c?: string; rot?: V3 }> = ({ p=[0,0,0], s=1, c='#22c55e', rot=[0,0,0.6] }) => (
  <group position={p} rotation={rot} scale={s}>
    <Ball r={0.2} c={c} s={[1.8, 0.62, 0.28]} seg={40} />
    <Rod a={[-0.34,0,0.045]} b={[0.36,0,0.045]} r={0.014} c="#bbf7d0" />
  </group>
);

const POS: Record<string, V3> = {
  medicine: [-3.55, -0.35, 0], forensics: [0, -0.35, 0], agriculture: [3.55, -0.35, 0],
  food: [-3.55, -2.15, 0], environment: [0, -2.15, 0], biomimetics: [3.55, -2.15, 0],
};

const Scene: ModelDef['Scene'] = () => (
  <group>
    <group position={[0, 1.45, 0]}>
      <Part id="biology"><Bubble c="#22d3ee"><Helix /></Bubble></Part>
      <Part id="basic"><Ring R={1.02} r={0.03} c="#38bdf8" o={0.8} rot={[Math.PI/2,0,0]} /></Part>
      <Part id="applied"><Ring R={1.3} r={0.03} c="#a78bfa" o={0.8} rot={[Math.PI/2+0.2,0,0]} /></Part>
    </group>
    <group position={[-3.55, 1.45, 0]}><Part id="sustainable"><Bubble c="#4ade80">
      <Ball r={0.5} c="#2563eb" seg={48} />
      <Ball p={[0.22,0.16,0.36]} r={0.18} c="#22c55e" s={[1.35,0.75,0.45]} />
      <Ball p={[-0.26,-0.14,0.34]} r={0.15} c="#16a34a" s={[1.1,0.9,0.45]} />
      <Ball p={[0.02,-0.32,0.32]} r={0.1} c="#86efac" s={[1.4,0.6,0.4]} />
      <Leaf p={[0.48,0.48,0.25]} s={0.8} />
    </Bubble></Part></group>
    <group position={[3.55, 1.45, 0]}><Part id="basic"><Bubble c="#38bdf8">
      <Ball r={0.42} c="#7dd3fc" o={0.45} seg={48} />
      <Ball p={[-0.05,0.03,0.12]} r={0.17} c="#6366f1" o={0.9} />
      <Caps p={[0.2,-0.16,0.16]} len={0.12} r={0.07} c="#ef4444" rot={[0.4,0.3,0.8]} />
      <Ball p={[0.42,0.34,0.1]} r={0.09} c="#facc15" /><Ball p={[-0.45,-0.32,0.1]} r={0.07} c="#f472b6" />
    </Bubble></Part></group>

    <group position={POS.medicine}><Part id="medicine"><Bubble c="#f43f5e"><Bob amp={0.03} speed={1.4}>
      <Caps p={[-0.28,0.08,0.12]} len={0.34} r={0.09} c="#ef4444" />
      <Caps p={[-0.28,0.08,0.12]} len={0.34} r={0.09} c="#ef4444" rot={[0,0,Math.PI/2]} />
      <Caps p={[0.3,-0.18,0.14]} len={0.42} r={0.16} c="#f43f5e" rot={[0,0,0.75]} />
      <Caps p={[0.48,-0.34,0.16]} len={0.2} r={0.12} c="#ffffff" rot={[0,0,0.75]} />
      <Tube pts={[[-0.05,0.42,0.1],[0.12,0.18,0.18],[0.05,-0.08,0.2]]} r={0.028} c="#334155" />
      <Ball p={[0.05,-0.14,0.2]} r={0.09} c="#94a3b8" s={[1,1,0.45]} />
    </Bob></Bubble></Part></group>

    <group position={POS.forensics}><Part id="forensics"><Bubble c="#f59e0b">
      <Ring p={[-0.08,0.08,0.12]} R={0.38} r={0.055} c="#92400e" />
      <Ball p={[-0.08,0.08,0.1]} r={0.35} c="#bae6fd" o={0.32} s={[1,1,0.14]} seg={48} />
      <Rod a={[0.18,-0.18,0.12]} b={[0.58,-0.58,0.12]} r={0.07} c="#78350f" />
      {[0.09,0.16,0.23,0.3].map((r,i)=>(<Tube key={i} pts={Array.from({length:17},(_,k)=>{const a=-0.7+(k/16)*4.4;return [-0.08+Math.cos(a)*r,0.08+Math.sin(a)*r*1.18,0.17] as V3;})} r={0.017} c="#7c2d12" />))}
    </Bubble></Part></group>

    <group position={POS.agriculture}><Part id="agriculture"><Bubble c="#22c55e">
      <Cyl p={[-0.34,-0.42,0.08]} rt={0.3} rb={0.22} h={0.24} c="#92400e" />
      {[-0.14,0,0.14].map((dx,i)=>(<group key={i}>
        <Tube pts={[[-0.34+dx,-0.3,0.1],[-0.36+dx*1.5,0.05,0.12],[-0.3+dx*2.2,0.42,0.1]]} r={0.028} c="#15803d" />
        <Leaf p={[-0.2+dx*2.2,0.28,0.14]} s={0.72} rot={[0,0,0.35+i*0.25]} />
        <Ball p={[-0.28+dx*2.2,0.48,0.14]} r={0.07} c="#fde047" s={[0.7,1.7,0.7]} />
      </group>))}
      <Bob amp={0.035} speed={2.1}><group position={[0.38,-0.3,0.16]}>
        <Ball r={0.19} c="#fb923c" s={[1.75,0.78,0.45]} seg={40} />
        <mesh position={[0.36,0,0]} rotation={[0,0,-Math.PI/2]} scale={[1,1,0.35]}><coneGeometry args={[0.16,0.26,28]} /><M c="#f97316" /></mesh>
        <Ball p={[-0.2,0.06,0.09]} r={0.035} c="#0f172a" />
        <Ball p={[0.02,0.16,0]} r={0.09} c="#f97316" s={[1.3,0.55,0.3]} />
      </group></Bob>
    </Bubble></Part></group>

    <group position={POS.food}><Part id="food"><Bubble c="#fb923c">
      <Cyl p={[-0.18,-0.08,0.1]} rt={0.3} rb={0.23} h={0.58} c="#ffffff" o={0.96} />
      <Cyl p={[-0.18,0.25,0.1]} rt={0.33} h={0.1} c="#fb923c" />
      <Ball p={[-0.18,0.34,0.1]} r={0.2} c="#fff7ed" s={[1.25,0.45,1]} />
      <Ball p={[-0.18,-0.08,0.4]} r={0.16} c="#fdba74" s={[1.15,1.25,0.22]} />
      <Caps p={[0.42,-0.22,0.12]} len={0.42} r={0.2} c="#d97706" rot={[0,0,Math.PI/2]} />
      {[-0.14,0,0.14].map(dx=>(<Rod key={dx} a={[0.42+dx,-0.08,0.3]} b={[0.5+dx,0.02,0.3]} r={0.018} c="#fef3c7" />))}
    </Bubble></Part></group>

    <group position={POS.environment}><Part id="environment"><Bubble c="#10b981">
      <Ball p={[-0.18,-0.05,0.08]} r={0.38} c="#0ea5e9" seg={48} />
      <Ball p={[-0.02,0.1,0.36]} r={0.14} c="#22c55e" s={[1.3,0.8,0.45]} />
      <Ball p={[-0.34,-0.2,0.32]} r={0.11} c="#16a34a" s={[1,0.9,0.45]} />
      <Leaf p={[0.42,0.34,0.18]} s={1.05} c="#4ade80" />
      <Tube pts={[[0.18,-0.42,0.12],[0.3,-0.05,0.16],[0.42,0.3,0.18]]} r={0.03} c="#15803d" />
      <Ball p={[0.48,-0.38,0.14]} r={0.13} c="#38bdf8" o={0.75} s={[0.8,1.25,0.8]} />
    </Bubble></Part></group>

    <group position={POS.biomimetics}><Part id="biomimetics"><Bubble c="#94a3b8"><Bob amp={0.025} speed={2.4}>
      <Ball p={[-0.36,0,0.08]} r={0.21} c="#94a3b8" s={[1.3,0.95,0.9]} seg={40} />
      <Ball p={[0,0.03,0.08]} r={0.15} c="#cbd5e1" seg={40} />
      <Ball p={[0.34,0.1,0.08]} r={0.17} c="#94a3b8" seg={40} />
      <Ball p={[0.42,0.16,0.2]} r={0.045} c="#22d3ee" /><Ball p={[0.42,0.16,-0.04]} r={0.045} c="#22d3ee" />
      <Tube pts={[[0.42,0.25,0.16],[0.58,0.46,0.22],[0.76,0.5,0.24]]} r={0.018} c="#64748b" />
      <Tube pts={[[0.42,0.25,0],[0.58,0.46,-0.06],[0.76,0.5,-0.08]]} r={0.018} c="#64748b" />
      {[-0.12,0.02,0.16].map(x=>(<group key={x}>
        <Rod a={[x,-0.1,0.16]} b={[x-0.1,-0.44,0.36]} r={0.02} c="#64748b" />
        <Rod a={[x,-0.1,0]} b={[x-0.1,-0.44,-0.2]} r={0.02} c="#64748b" />
      </group>))}
    </Bob></Bubble></Part></group>

    <Label id="biology" p={[0,2.95,0]} anchor={[0,2.15,0]} />
    <Label id="sustainable" p={[-3.55,2.68,0]} anchor={[-3.55,2.1,0]} />
    <Label id="basic" p={[3.55,2.68,0]} anchor={[3.55,2.1,0]} />
    <Label id="applied" p={[1.3,0.3,0.4]} anchor={[1.05,1.0,0.4]} onlySelected />
    {(Object.keys(POS) as (keyof typeof POS)[]).map(id=>(
      <Label key={id} id={id} p={[POS[id][0],POS[id][1]+0.92,0]} anchor={[POS[id][0],POS[id][1]+0.62,0]} />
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
