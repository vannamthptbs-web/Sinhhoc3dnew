import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, Tag, Damp, kf } from '../engine';
import { Chemostat, DividingRod, EndosporeRod, MicroField, RodGroup, type RodState } from '../kits/vi-sinh-ung-dung';
import { BuddingYeast, Mould } from '../kits/vi-sinh';
import { CurveArrow } from '../kits/sinh-thai';

type V3 = [number, number, number];

const parts: ModelDef['parts'] = [
  { id: 'fission', nameVi: 'Phân đôi', nameEn: 'Binary fission', ipa: '/ˈbaɪnəri ˈfɪʃn/', color: '#38bdf8', stages: [0], descVi: 'Hình thức sinh sản phổ biến nhất ở vi sinh vật: tế bào kéo dài, DNA nhân đôi, vách ngăn hình thành ở giữa rồi tách thành hai tế bào con giống nhau. Vi khuẩn chỉ phân đôi vô tính.', descEn: 'The most common way microbes reproduce: the cell elongates, DNA replicates, a septum forms and two identical cells separate.' },
  { id: 'gen_time', nameVi: 'Thời gian thế hệ (g)', nameEn: 'Generation time (g)', ipa: '/ˌdʒenəˈreɪʃn taɪm/', color: '#fde047', stages: [0], descVi: 'Thời gian từ khi tế bào sinh ra đến khi phân chia (số tế bào tăng gấp đôi). E. coli g = 20 phút; Nₜ = N₀ × 2ⁿ.', descEn: 'The time for the cell number to double; for E. coli g = 20 min; Nt = N0 × 2ⁿ.' },
  { id: 'lag', nameVi: 'Pha tiềm phát', nameEn: 'Lag phase', ipa: '/læɡ feɪz/', color: '#94a3b8', stages: [1], descVi: 'Vi khuẩn thích nghi với môi trường, tổng hợp vật chất chuẩn bị phân chia; số lượng chưa tăng.', descEn: 'Bacteria adapt and prepare to divide; numbers do not increase yet.' },
  { id: 'log', nameVi: 'Pha luỹ thừa', nameEn: 'Log (exponential) phase', ipa: '/lɒɡ feɪz/', color: '#22c55e', stages: [1], descVi: 'Phân chia mạnh mẽ, số lượng tế bào tăng theo luỹ thừa, đạt cực đại cuối pha.', descEn: 'Cells divide rapidly and numbers rise exponentially.' },
  { id: 'stationary', nameVi: 'Pha cân bằng', nameEn: 'Stationary phase', ipa: '/ˈsteɪʃənri feɪz/', color: '#f59e0b', stages: [1], descVi: 'Dinh dưỡng giảm, chất độc tăng; số tế bào sinh ra bằng số tế bào chết đi.', descEn: 'Nutrients fall and toxins build up; new cells equal dying cells.' },
  { id: 'death', nameVi: 'Pha suy vong', nameEn: 'Death phase', ipa: '/deθ feɪz/', color: '#ef4444', stages: [1], descVi: 'Số lượng tế bào giảm dần do dinh dưỡng cạn kiệt, chất độc hại tích luỹ.', descEn: 'Cell numbers fall as nutrients run out and toxins accumulate.' },
  { id: 'continuous', nameVi: 'Nuôi cấy liên tục', nameEn: 'Continuous culture', ipa: '/kənˈtɪnjuəs ˈkʌltʃə/', color: '#0ea5e9', stages: [1], descVi: 'Thường xuyên bổ sung dinh dưỡng, loại bỏ sản phẩm → mật độ vi sinh vật giữ ở mức cân bằng, năng suất cao (sản xuất vitamin, enzyme, kháng sinh).', descEn: 'Nutrients are added and waste removed so the population stays at a productive level.' },
  { id: 'budding', nameVi: 'Nảy chồi (nấm men)', nameEn: 'Budding (yeast)', ipa: '/ˈbʌdɪŋ/', color: '#fde68a', stages: [2], descVi: 'Cá thể con hình thành ở một phía cá thể mẹ rồi tách ra; một cá thể mẹ có thể nảy nhiều chồi.', descEn: 'A new cell grows from one side of the parent and separates; one parent can form many buds.' },
  { id: 'spores', nameVi: 'Bào tử (vi nấm)', nameEn: 'Spores (mould)', ipa: '/spɔːz/', color: '#64748b', stages: [2], descVi: 'Nấm sinh sản bằng bào tử vô tính hoặc hữu tính (bào tử đính, bào tử tiếp hợp…).', descEn: 'Fungi reproduce by asexual or sexual spores.' },
  { id: 'endospore', nameVi: 'Nội bào tử (Bacillus)', nameEn: 'Endospore', ipa: '/ˈendəʊspɔː/', color: '#a855f7', stages: [2], descVi: 'Vỏ dày chứa calcium dipicolinate, giúp vi khuẩn sống tiềm sinh khi điều kiện bất lợi; KHÔNG phải hình thức sinh sản.', descEn: 'A thick-walled resistant form that helps bacteria survive harsh conditions; not a way of reproducing.' },
];

/** Bài 21. Vi khuẩn cắt dọc phân đôi theo thời gian; mỗi pha sinh trưởng kèm một vi trường kính hiển vi. */
const sm = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
/** một lần phân đôi trong 15 giây: DNA nhân đôi, tế bào dài ra, vách ngăn, tách */
const fission = (T: number): RodState & { k: number } => { const x = (T / 15 + 0.3) % 1, H = 1.0 + 0.82 * sm(0.04, 0.6, x), s = sm(0.5, 0.78, x), g = 0.34 * sm(0.8, 0.94, x); return { H, s, g, d: 0.86 * sm(0.1, 0.52, x) + 0.02, k: sm(0, 0.03, x) * (1 - sm(0.965, 1, x)) }; };
const GEN: [string, [number, number, number][]][] = [
  ['0 phút: 1 tế bào', [[-4.0, -1.55, 0.35]]],
  ['20 phút: 2 tế bào', [[-1.55, -1.3, 0.3], [-1.5, -1.8, -0.3]]],
  ['40 phút: 4 tế bào', [[0.72, -1.25, 0.35], [1.42, -1.38, -0.4], [0.75, -1.85, -0.25], [1.45, -1.9, 0.3]]],
  ['60 phút: 8 tế bào', [[3.2, -1.05, 0.3], [3.95, -1.12, -0.35], [4.65, -1.2, 0.5], [3.25, -1.55, -0.2], [4.05, -1.62, 0.25], [4.75, -1.72, -0.3], [3.4, -2.02, 0.4], [4.2, -2.08, -0.15]]],
];
/** đường cong sinh trưởng: bốn đoạn */
const CUR: [string, V3[]][] = [['#8a96a3', [[-4.75, -1.85, 0], [-4.3, -1.84, 0], [-3.75, -1.8, 0], [-3.45, -1.68, 0]]], ['#2f9a5e', [[-3.45, -1.68, 0], [-3.0, -1.25, 0], [-2.45, -0.45, 0], [-1.95, 0.05, 0], [-1.6, 0.22, 0]]], ['#e0a02c', [[-1.6, 0.22, 0], [-1.1, 0.32, 0], [-0.3, 0.33, 0], [0.35, 0.24, 0]]], ['#c8453a', [[0.35, 0.24, 0], [0.8, 0.02, 0], [1.3, -0.5, 0], [1.95, -1.15, 0]]]];
const Curve: React.FC<{ k: number; r?: number }> = ({ k, r = 0.05 }) => { const g = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(CUR[k][1].map(v => new THREE.Vector3(...v))), 80, r, 16), [k, r]); return <mesh geometry={g} castShadow><meshPhysicalMaterial color={CUR[k][0]} roughness={0.3} clearcoat={0.7} /></mesh>; };

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* ============ Phân đôi ============ */}
      <Damp exact s={w(0)}>
        <Part id="fission"><DividingRod p={[0, 1.2, 0]} s={1.55} state={fission} /><mesh visible={false} position={[0, 1.2, -0.2]}><boxGeometry args={[5, 1.9, 0.8]} /><meshBasicMaterial /></mesh></Part>
        <Part id="gen_time">{GEN.map(([, L], i) => <RodGroup key={i} at={L} w={0.215} />)}{[[-3.4, -2.2], [-0.9, 0.2], [2.0, 2.65]].map(([a, b], i) => <CurveArrow key={i} pts={[[a, -1.55, 0], [(a + b) / 2, -1.5, 0], [b, -1.55, 0]]} c="#7a8791" r={0.026} />)}</Part>
        {GEN.map(([n], i) => <Tag key={i} show={stage === 0} p={[[-4.0, -1.52, 1.08, 3.95][i], -2.62, 0.4]} tone="amber">{n}</Tag>)}
        <Label id="fission" p={[-3.9, 2.45, 0.5]} anchor={[-1.6, 1.55, 0.05]} />
        <Label id="gen_time" p={[0, -0.45, 0.5]} anchor={[0.0, -1.4, 0.1]} />
      </Damp>

      {/* ============ Đường cong sinh trưởng ============ */}
      <Damp exact s={w(1)}>
        <CurveArrow pts={[[-4.95, -2.2, 0], [-1.5, -2.2, 0], [2.45, -2.2, 0]]} c="#4a5560" r={0.018} /><CurveArrow pts={[[-4.95, -2.2, 0], [-4.95, -0.9, 0], [-4.95, 0.75, 0]]} c="#4a5560" r={0.018} />
        <Part id="lag"><Curve k={0} /><MicroField p={[-4.2, 1.55, 0]} s={0.52} n={6} seed={3} /></Part>
        <Part id="log"><Curve k={1} /><MicroField p={[-2.45, 1.55, 0]} s={0.52} n={34} seed={5} /></Part>
        <Part id="stationary"><Curve k={2} /><MicroField p={[-0.7, 1.55, 0]} s={0.52} n={92} dead={0.16} seed={7} /></Part>
        <Part id="death"><Curve k={3} /><MicroField p={[1.05, 1.55, 0]} s={0.52} n={78} dead={0.82} seed={9} /></Part>
        <Part id="continuous"><Chemostat p={[3.75, -0.25, 0]} s={0.98} /></Part>
        <Tag show={stage === 1} p={[1.65, -2.5, 0.4]} tone="slate">Thời gian</Tag>
        <Tag show={stage === 1} p={[-4.4, 0.55, 0.4]} tone="slate">Số lượng tế bào</Tag>
        <Tag show={stage === 1} p={[2.75, 2.05, 0.5]} tone="sky">Dinh dưỡng vào</Tag>
        <Tag show={stage === 1} p={[4.75, -1.85, 0.5]} tone="amber">Sản phẩm ra</Tag>
        <Label id="lag" p={[-4.2, 2.75, 0.5]} anchor={[-4.2, 2.2, 0.15]} />
        <Label id="log" p={[-2.45, 2.75, 0.5]} anchor={[-2.45, 2.2, 0.15]} />
        <Label id="stationary" p={[-0.7, 2.75, 0.5]} anchor={[-0.7, 2.2, 0.15]} />
        <Label id="death" p={[1.05, 2.75, 0.5]} anchor={[1.05, 2.2, 0.15]} />
        <Label id="continuous" p={[4.25, 2.75, 0.5]} anchor={[3.75, 1.2, 0.4]} />
      </Damp>

      {/* ============ Nảy chồi, bào tử, nội bào tử ============ */}
      <Damp exact s={w(2)}>
        <Part id="budding"><BuddingYeast p={[-3.45, 0.15, 0]} s={1.05} bud={0.62} /></Part>
        <Part id="spores"><Mould p={[-0.1, -1.5, 0]} s={1.35} c="#6f9a86" /></Part>
        <Part id="endospore"><EndosporeRod p={[3.35, 0.15, 0]} s={1.18} /></Part>
        <Tag show={stage === 2} p={[-3.45, -2.15, 0.5]} tone="slate">Chồi lớn dần rồi tách khỏi tế bào mẹ</Tag>
        <Tag show={stage === 2} p={[0, -2.15, 0.5]} tone="slate">Bào tử đính</Tag>
        <Tag show={stage === 2} p={[3.35, -1.15, 0.5]} tone="rose">Để chống chịu, không phải sinh sản</Tag>
        <Label id="budding" p={[-3.5, 2.55, 0.5]} anchor={[-3.0, 0.95, 0.5]} />
        <Label id="spores" p={[0, 2.55, 0.5]} anchor={[0.05, 0.75, 0.3]} />
        <Label id="endospore" p={[3.9, 1.75, 0.5]} anchor={[4.43, 0.35, 0.05]} />
      </Damp>
    </group>
  );
};

const def: ModelDef = {
  id: 'm21_bacterial_growth',
  titleVi: 'Sinh trưởng và sinh sản của vi sinh vật',
  titleEn: 'Microbial growth and reproduction',
  source: 'SGK Sinh học 10 KNTT – Bài 21, tr. 122–130',
  parts,
  stages: [
    { titleVi: 'Phân đôi và thời gian thế hệ', titleEn: 'Binary fission and generation time', descVi: 'Sinh trưởng của quần thể vi khuẩn là sự tăng số lượng tế bào. Với E. coli (g = 20 phút): sau 60 phút từ 1 tế bào có 2³ = 8 tế bào.', descEn: 'Growth means more cells. For E. coli (g = 20 min), one cell becomes 2³ = 8 cells after 60 minutes.' },
    { titleVi: 'Đường cong sinh trưởng (nuôi cấy không liên tục)', titleEn: 'Growth curve (batch culture)', descVi: 'Bốn pha: tiềm phát → luỹ thừa → cân bằng → suy vong. Nuôi cấy liên tục giữ quần thể ở mức cân bằng cho năng suất cao.', descEn: 'Four phases: lag → log → stationary → death. Continuous culture keeps the population at a productive level.' },
    { titleVi: 'Nảy chồi, bào tử và nội bào tử', titleEn: 'Budding, spores and endospores', descVi: 'Ba hình thức sinh sản chính: phân đôi, bào tử, nảy chồi. Nội bào tử chỉ giúp vi khuẩn chống chịu, không phải sinh sản.', descEn: 'Three main ways: fission, spores and budding. Endospores help survival but are not reproduction.' },
  ],
  Scene,
  camera: [0, 0.1, 9.8],
  timeline: true,
  real: true,
  sceneCuts: [0, 1], // chuyển cảnh sạch, không morph: phân đôi → đường cong sinh trưởng → nảy chồi/bào tử là các cảnh khác nhau
  theme: 'daylight',
  autoRotate: false,
};
export default def;
