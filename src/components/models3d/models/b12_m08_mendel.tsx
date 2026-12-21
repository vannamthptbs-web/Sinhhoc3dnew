import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Tag, Arrow, Bob, kf, clamp01 } from '../engine';
import { OrgBall, V3 } from './b11_shared';

/**
 * Bài 8 Sinh 12 – Học thuyết Mendel: lai đậu Hà Lan một tính trạng
 * (F2 tỉ lệ 3 trội : 1 lặn), lai phân tích và lai hai tính trạng
 * (F2 tỉ lệ 9 : 3 : 3 : 1, biến dị tổ hợp). Hạt đậu biến đổi theo timeline.
 */
const parts: ModelDef['parts'] = [
  { id: 'cay_dau', nameVi: 'Cây đậu Hà Lan', nameEn: 'Pea plant', ipa: '/piː plɑːnt/', color: '#16a34a', descVi: 'Mendel chọn đậu Hà Lan vì có nhiều tính trạng tương phản rõ ràng, tự thụ phấn nghiêm ngặt, dễ lai có kiểm soát, thế hệ ngắn và số hạt nhiều để thống kê.', descEn: 'Mendel chose peas for their clear contrasting traits, strict self-pollination and many seeds for counting.' },
  { id: 'troi', nameVi: 'Tính trạng trội (hạt vàng, trơn)', nameEn: 'Dominant traits (yellow, round)', ipa: '/ˈdɒmɪnənt treɪts/', color: '#f59e0b', descVi: 'Allele trội biểu hiện ngay ở thể dị hợp: hạt vàng trội so với hạt xanh, hạt trơn trội so với hạt nhăn.', descEn: 'Dominant alleles are expressed in heterozygotes: yellow over green, round over wrinkled.' },
  { id: 'lan', nameVi: 'Tính trạng lặn (hạt xanh, nhăn)', nameEn: 'Recessive traits (green, wrinkled)', ipa: '/rɪˈsesɪv treɪts/', color: '#65a30d', descVi: 'Allele lặn bị che lấp ở F1 dị hợp nhưng không mất đi; nó xuất hiện trở lại ở F2 khi hai allele lặn gặp nhau.', descEn: 'Recessive alleles are masked in F1 heterozygotes but reappear in F2.' },
  { id: 'giao_tu', nameVi: 'Giao tử – sự phân li allele', nameEn: 'Gametes – allele segregation', ipa: '/ˈɡæmiːts/', color: '#0284c7', descVi: 'Khi tạo giao tử, các allele trong cặp phân li đồng đều: cơ thể Aa cho 1/2 giao tử A và 1/2 giao tử a; cơ thể AaBb cho 4 loại giao tử AB, Ab, aB, ab.', descEn: 'Allele pairs segregate equally into gametes: Aa gives half A and half a; AaBb gives AB, Ab, aB and ab.' },
  { id: 'bang_to_hop', nameVi: 'Bảng tổ hợp giao tử', nameEn: 'Punnett square', ipa: '/ˈpʌnɪt skweə/', color: '#7c3aed', stages: [2, 3], descVi: 'Sự tổ hợp ngẫu nhiên của giao tử đực và cái khi thụ tinh tạo tỉ lệ kiểu gene và kiểu hình đặc trưng: 3 : 1 ở lai một tính, 9 : 3 : 3 : 1 ở lai hai tính.', descEn: 'Random fertilisation gives the characteristic 3 : 1 and 9 : 3 : 3 : 1 ratios.' },
  { id: 'bien_di_to_hop', nameVi: 'Biến dị tổ hợp', nameEn: 'Recombinant phenotypes', ipa: '/riːˈkɒmbɪnənt/', color: '#db2777', stages: [3], descVi: 'Kiểu hình mới xuất hiện ở F2 lai hai tính (vàng, nhăn và xanh, trơn) do tổ hợp lại các tính trạng của bố mẹ – nguồn biến dị cho chọn giống và tiến hoá.', descEn: 'New trait combinations in the dihybrid F2, a source of variation for breeding and evolution.' },
];

/** Hạt đậu: vàng/xanh, trơn/nhăn */
const Seed: React.FC<{ p: V3; yellow: boolean; round: boolean; s?: number }> = ({ p, yellow, round, s = 1 }) => (
  <group position={p} scale={s}>
    <OrgBall r={0.3} c={yellow ? '#fbbf24' : '#84cc16'} s={round ? [1, 0.92, 0.9] : [1.05, 0.78, 0.85]} amp={round ? 0.015 : 0.09} />
    <Ball p={[0.1, 0.13, 0.2]} r={0.09} c="#ffffff" o={0.85} />
    {!round && <Tube pts={[[-0.22, 0.05, 0.24], [0, -0.08, 0.27], [0.22, 0.05, 0.24]]} r={0.035} c={yellow ? '#d97706' : '#4d7c0f'} seg={24} />}
  </group>
);

/** Cây đậu đơn giản: thân leo, lá, hoa, quả */
const PeaPlant: React.FC<{ p: V3; s?: number; flower: string }> = ({ p, s = 1, flower }) => (
  <group position={p} scale={s}>
    <Tube pts={[[0, -1.5, 0], [0.12, -0.5, 0.05], [-0.1, 0.5, 0], [0.08, 1.45, 0.05]]} r={0.07} c="#16a34a" seg={60} />
    {[-1.0, -0.25, 0.5, 1.15].map((y, i) => (
      <group key={i}>
        <OrgBall p={[-0.42, y, 0.12]} r={0.3} c="#22c55e" s={[1.35, 0.55, 0.7]} rot={[0, 0, 0.5]} amp={0.03} />
        <OrgBall p={[0.45, y + 0.32, 0.1]} r={0.3} c="#4ade80" s={[1.35, 0.55, 0.7]} rot={[0, 0, -0.5]} amp={0.03} />
      </group>
    ))}
    <group position={[0.35, 1.55, 0.25]}>
      {[0, 1, 2, 3, 4].map(i => {
        const a = (i / 5) * Math.PI * 2;
        return <OrgBall key={i} p={[Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0]} r={0.17} c={flower} s={[1, 1, 0.55]} amp={0.03} />;
      })}
      <Ball r={0.13} c="#fde68a" />
    </group>
    <Tube pts={[[-0.35, 0.85, 0.3], [-0.62, 0.35, 0.35], [-0.58, -0.2, 0.3]]} r={0.16} c="#65a30d" seg={40} />
    {[-0.45, -0.58, -0.6].map((x, i) => <Ball key={i} p={[x, 0.62 - i * 0.38, 0.42]} r={0.13} c="#a3e635" />)}
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const plantW = kf(t, [1, 0.85, 0.4, 0.3]);
  const gridW = Math.max(0.001, kf(t, [0.001, 0.35, 1, 1]));
  // F2 lai một tính: 12 hạt = 9 vàng : 3 xanh ; lai hai tính: 16 hạt 9:3:3:1
  const seeds12 = Array.from({ length: 12 }, (_, i) => ({ yellow: i < 9, round: true }));
  const seeds16 = [
    ...Array.from({ length: 9 }, () => ({ yellow: true, round: true })),
    ...Array.from({ length: 3 }, () => ({ yellow: true, round: false })),
    ...Array.from({ length: 3 }, () => ({ yellow: false, round: true })),
    { yellow: false, round: false },
  ];
  const show16 = clamp01(t - 2);
  // Giao tử luôn mang tổ hợp allele của cơ thể tạo ra nó:
  // P AABB -> AB, aabb -> ab; F1 AaBb -> AB, Ab, aB, ab.
  // Riêng mốc lai một tính chỉ xét một cặp allele nên giao tử chỉ là A hoặc a.
  const alleleColor: Record<string, string> = { A: '#f59e0b', a: '#84cc16', B: '#0284c7', b: '#a78bfa' };
  const orbit = (labels: string[], radius: number) => labels.map((label, i) => {
    const a = i * (Math.PI * 2 / labels.length) + 0.6 + t * 0.35;
    return { label, p: [Math.cos(a) * radius, Math.sin(a) * radius * 0.78, 0.55] as V3 };
  });
  const gameteSets: { center: V3; gametes: { label: string; p: V3 }[] }[] = [
    { center: [-2.45, 0.1, 0], gametes: [{ label: 'AB', p: [-0.52, 0, 0.6] }, { label: 'ab', p: [0.52, 0, 0.6] }] },
    { center: [-3.35, 0.55, 0], gametes: orbit(['AB', 'Ab', 'aB', 'ab'], 1.3) },
    { center: [-3.35, 0.55, 0], gametes: orbit(['A', 'a'], 1.15) },
    { center: [-3.35, 0.55, 0], gametes: orbit(['AB', 'Ab', 'aB', 'ab'], 1.3) },
  ];
  return (
    <group>
      {/* Hai cây bố mẹ P */}
      <Part id="cay_dau">
        <group position={[-3.35, 0.15, 0]} scale={plantW}><PeaPlant p={[0, 0, 0]} flower="#a855f7" /></group>
        <group position={[-1.55, 0.15, -0.2]} scale={plantW * kf(t, [1, 0.001, 0.001, 0.001])}><PeaPlant p={[0, 0, 0]} flower="#f8fafc" /></group>
      </Part>
      <Tag show={stage === 0} p={[-3.35, 2.45, 0.3]} tone="amber">P: vàng, trơn AABB</Tag>
      <Tag show={stage === 0} p={[-1.55, 2.45, 0.3]} tone="emerald">P: xanh, nhăn aabb</Tag>
      {stage === 0 && <Arrow a={[-2.75, 0.9, 0.4]} b={[-2.15, 0.9, 0.4]} c="#db2777" r={0.04} />}
      <Tag show={stage === 0} p={[-2.45, 1.3, 0.4]} tone="rose">× lai</Tag>
      <Tag show={stage === 1} p={[-3.35, 2.45, 0.3]} tone="amber">F1: toàn vàng, trơn AaBb</Tag>
      <Tag show={stage >= 2} p={[-3.5, 2.3, 0.3]} tone="slate">F1 tự thụ phấn</Tag>

      {/* Giao tử: mỗi quả cầu mang trọn tổ hợp allele ghi trên nhãn của nó */}
      <Part id="giao_tu">
        {gameteSets.map((set, si) => (
          <group key={si} position={set.center} scale={Math.max(0.001, kf(t, [0, 1, 2, 3].map(j => (j === si ? 1 : 0.001))))}>
            {set.gametes.map(g => (
              <group key={g.label} position={g.p}>
                <OrgBall r={0.28} c="#e0f2fe" o={0.88} amp={0.02} />
                {g.label.split('').map((allele, ai, arr) => (
                  <Ball key={ai} p={[arr.length === 1 ? 0 : (ai === 0 ? -0.12 : 0.12), 0, 0.2]} r={arr.length === 1 ? 0.14 : 0.12} c={alleleColor[allele]} />
                ))}
                <Ball p={[0.1, 0.14, 0.2]} r={0.06} c="#ffffff" o={0.9} />
              </group>
            ))}
          </group>
        ))}
      </Part>
      {gameteSets.map((set, si) => set.gametes.map(g => (
        <Tag key={`${si}-${g.label}`} show={stage === si} p={[set.center[0] + g.p[0], set.center[1] + g.p[1] + 0.5, 0.65]} tone="slate">{g.label}</Tag>
      )))}

      {/* Bảng tổ hợp hạt F2 */}
      <group position={[1.55, 0.55, 0.1]} scale={gridW}>
        <OrgBall p={[0, 0, -0.42]} r={1} c="#ede9fe" o={0.65} s={[2.35, 1.95, 0.3]} amp={0.008} />
        <Part id="bang_to_hop">
          {seeds12.map((sd, i) => {
            const col = i % 4, row = Math.floor(i / 4);
            const fade = 1 - show16;
            return (
              <group key={`a${i}`} scale={Math.max(0.001, fade)}>
                <Seed p={[-1.35 + col * 0.9, 1.05 - row * 0.95, 0.15]} yellow={sd.yellow} round={sd.round} s={1.05} />
              </group>
            );
          })}
          {seeds16.map((sd, i) => {
            const col = i % 4, row = Math.floor(i / 4);
            const grow = clamp01(show16 * 1.6 - i * 0.035);
            return (
              <group key={`b${i}`} scale={Math.max(0.001, grow)}>
                <Seed p={[-1.35 + col * 0.9, 1.32 - row * 0.88, 0.15]} yellow={sd.yellow} round={sd.round} s={0.98} />
              </group>
            );
          })}
        </Part>
        {/* nhấn biến dị tổ hợp ở hàng giữa */}
        <Part id="bien_di_to_hop" scale={Math.max(0.001, show16)}>
          <Tube pts={[[-1.78, 0.02, 0.35], [1.78, 0.02, 0.35], [1.78, -0.86, 0.35], [-1.78, -0.86, 0.35]]} r={0.04} c="#db2777" closed seg={60} />
        </Part>
      </group>
      <Tag show={stage === 2} p={[1.55, 2.75, 0.3]} tone="amber">F2: 3 vàng : 1 xanh</Tag>
      <Tag show={stage === 3} p={[1.55, 2.85, 0.3]} tone="rose">F2: 9 : 3 : 3 : 1</Tag>
      <Tag show={stage === 3} p={[1.55, -0.62, 0.5]} tone="rose">Biến dị tổ hợp: vàng nhăn, xanh trơn</Tag>
      <Tag show={stage === 1} p={[1.55, 1.6, 0.3]} tone="emerald">Tính trạng lặn bị che lấp ở F1</Tag>
      <Bob amp={0.05} speed={1.1}>
        <Part id="troi"><Seed p={[-4.05, -2.15, 0.3]} yellow round s={0.85} /></Part>
        <Part id="lan"><Seed p={[-3.35, -2.45, 0.3]} yellow={false} round={false} s={0.85} /></Part>
      </Bob>

      <Label id="cay_dau" p={[-4.25, -1.35, 0.2]} anchor={[-3.6, -1.1, 0.2]} />
      <Label id="troi" p={[0.15, 2.35, 0.3]} anchor={[0.45, 1.75, 0.3]} onlySelected />
      <Label id="lan" p={[3.85, 2.1, 0.3]} anchor={[3.3, 1.55, 0.3]} onlySelected />
      <Label id="giao_tu" p={[-1.7, -2.35, 0.5]} anchor={[-2.6, -0.75, 0.55]} />
      <Label id="bang_to_hop" p={[1.55, -2.5, 0.3]} anchor={[1.55, -1.55, 0.3]} />
      <Label id="bien_di_to_hop" p={[4.15, -0.5, 0.5]} anchor={[3.4, -0.15, 0.5]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m08_mendel',
  titleVi: 'Lai đậu Hà Lan của Mendel',
  titleEn: "Mendel's Pea Crosses",
  source: 'SGK Sinh học 12 KNTT – Bài 8',
  parts,
  stages: [
    { titleVi: 'Lai bố mẹ thuần chủng', titleEn: 'Parental cross', descVi: 'Mendel lai giống đậu thuần chủng hạt vàng, trơn (AABB) với hạt xanh, nhăn (aabb) và theo dõi từng tính trạng qua các thế hệ.', descEn: 'Mendel crossed pure-breeding yellow round peas (AABB) with green wrinkled peas (aabb).' },
    { titleVi: 'F1 đồng tính trội', titleEn: 'F1 all dominant', descVi: 'F1 toàn hạt vàng, trơn (AaBb): allele trội biểu hiện, allele lặn bị che lấp nhưng không mất đi.', descEn: 'All F1 seeds are yellow and round (AaBb); recessive alleles are masked, not lost.' },
    { titleVi: 'F2 lai một tính: 3 : 1', titleEn: 'Monohybrid F2: 3 : 1', descVi: 'F1 tự thụ phấn: cặp allele phân li đồng đều khi tạo giao tử, tổ hợp ngẫu nhiên cho F2 tỉ lệ 3 trội : 1 lặn – quy luật phân li. Lai phân tích với thể lặn cho tỉ lệ 1 : 1 nếu cá thể trội là dị hợp.', descEn: 'Segregation of alleles gives a 3 : 1 ratio in F2; a test cross gives 1 : 1 for a heterozygote.' },
    { titleVi: 'F2 lai hai tính: 9 : 3 : 3 : 1', titleEn: 'Dihybrid F2: 9 : 3 : 3 : 1', descVi: 'Hai cặp allele trên hai cặp nhiễm sắc thể khác nhau phân li độc lập, tạo 4 loại giao tử; F2 có tỉ lệ 9 : 3 : 3 : 1 và xuất hiện biến dị tổ hợp vàng nhăn, xanh trơn.', descEn: 'Independent assortment gives four gamete types and a 9 : 3 : 3 : 1 F2 with new trait combinations.' },
  ],
  Scene,
  camera: [0, 0.15, 10.8],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  transitionSec: 4,
};
export default def;
