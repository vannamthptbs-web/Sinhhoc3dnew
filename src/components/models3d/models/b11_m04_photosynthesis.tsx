import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, M, Ball, Tube, Flow, Tag, Ring, Arrow, Spin, Damp, kf } from '../engine';
import { OrgBall, CutShell, Mol, Sun, Dots, seeded, V3 } from './b11_shared';

const parts: ModelDef['parts'] = [
  { id: 'leaf', nameVi: 'Lá', nameEn: 'Leaf', ipa: '/liːf/', color: '#16a34a', stages: [0], descVi: 'Phiến lá mỏng, rộng nhận ánh sáng; tế bào mô giậu chứa nhiều lục lạp. Khí khổng trao đổi CO₂, O₂ và hơi nước.', descEn: 'The thin, broad leaf blade captures light; palisade cells are packed with chloroplasts and stomata exchange gases.' },
  { id: 'chloroplast', nameVi: 'Lục lạp', nameEn: 'Chloroplast', ipa: '/ˈklɒrəplɑːst/', color: '#22c55e', stages: [0, 2], descVi: 'Bào quan màng kép chứa diệp lục: màng thylakoid xếp chồng thành grana (pha sáng) và chất nền stroma (pha tối).', descEn: 'Double-membrane organelle with chlorophyll: thylakoid stacks (grana) for light reactions and stroma for the Calvin cycle.' },
  { id: 'sunlight', nameVi: 'Ánh sáng', nameEn: 'Sunlight', ipa: '/ˈsʌnlaɪt/', color: '#f59e0b', stages: [0, 1], descVi: 'Photon kích thích diệp lục; diệp lục hấp thụ mạnh ánh sáng đỏ và xanh tím, phản xạ xanh lục nên lá có màu xanh.', descEn: 'Photons excite chlorophyll, which absorbs red and blue-violet light and reflects green.' },
  { id: 'thylakoid', nameVi: 'Màng thylakoid (granum)', nameEn: 'Thylakoid membrane (granum)', ipa: '/ˈθaɪləkɔɪd/', color: '#15803d', stages: [0, 1, 2], descVi: 'Túi dẹp chứa diệp lục xếp chồng thành granum. Pha sáng diễn ra trên màng thylakoid: tạo ATP, NADPH và giải phóng O₂.', descEn: 'Flattened sacs with chlorophyll stacked into grana; the light reactions make ATP, NADPH and O₂ on this membrane.' },
  { id: 'photolysis', nameVi: 'Quang phân li nước', nameEn: 'Photolysis of water', ipa: '/fəʊˈtɒləsɪs/', color: '#0284c7', stages: [1], descVi: '2H₂O → 4H⁺ + 4e⁻ + O₂. Electron bù cho diệp lục, H⁺ góp phần tạo ATP, O₂ giải phóng ra ngoài – toàn bộ O₂ quang hợp từ nước.', descEn: '2H₂O → 4H⁺ + 4e⁻ + O₂; all oxygen released in photosynthesis comes from water.' },
  { id: 'atp_nadph', nameVi: 'ATP + NADPH', nameEn: 'ATP + NADPH', ipa: '/ˌeɪ tiː ˈpiː/', color: '#f59e0b', stages: [1, 2], descVi: 'Sản phẩm pha sáng: ATP cung cấp năng lượng, NADPH cung cấp lực khử cho chu trình Calvin cố định CO₂ thành đường.', descEn: 'Products of the light reactions that power CO₂ fixation in the Calvin cycle.' },
  { id: 'stroma', nameVi: 'Chất nền (stroma)', nameEn: 'Stroma', ipa: '/ˈstrəʊmə/', color: '#86efac', stages: [0, 2], descVi: 'Chất lỏng trong lục lạp chứa enzyme cố định CO₂, DNA vòng và ribosome; nơi diễn ra chu trình Calvin.', descEn: 'The fluid inside the chloroplast where the Calvin cycle takes place.' },
  { id: 'calvin', nameVi: 'Chu trình Calvin (pha tối)', nameEn: 'Calvin cycle', ipa: '/ˈkælvɪn ˌsaɪkl/', color: '#059669', stages: [2], descVi: 'CO₂ được Rubisco gắn vào RuBP (5C), rồi ATP và NADPH khử thành G3P tạo glucose/tinh bột; một phần G3P tái tạo RuBP.', descEn: 'Rubisco fixes CO₂ onto RuBP; ATP and NADPH reduce it to G3P for sugar and starch.' },
  { id: 'c3', nameVi: 'Thực vật C3', nameEn: 'C3 plant', ipa: '/ˌsiː ˈθriː plɑːnt/', color: '#22c55e', stages: [3], descVi: 'Cố định CO₂ trực tiếp theo chu trình Calvin, sản phẩm đầu là hợp chất 3C (lúa, đậu…). Nóng, khô dễ bị hô hấp sáng.', descEn: 'Fixes CO₂ directly in the Calvin cycle, first product is a 3C compound; prone to photorespiration when hot and dry.' },
  { id: 'c4', nameVi: 'Thực vật C4', nameEn: 'C4 plant', ipa: '/ˌsiː ˈfɔː plɑːnt/', color: '#ea580c', stages: [3], descVi: 'Cố định CO₂ lần đầu ở tế bào mô giậu thành hợp chất 4C, chuyển vào tế bào bao bó mạch giải phóng CO₂ cho Calvin (ngô, mía…) – tránh hô hấp sáng.', descEn: 'First fixes CO₂ into a 4C compound in mesophyll cells, then releases it in bundle-sheath cells for the Calvin cycle.' },
  { id: 'cam', nameVi: 'Thực vật CAM', nameEn: 'CAM plant', ipa: '/kæm plɑːnt/', color: '#0d9488', stages: [3], descVi: 'Mở khí khổng ban đêm cố định CO₂ thành acid hữu cơ; ban ngày đóng khí khổng, giải phóng CO₂ cho Calvin (xương rồng, dứa…) – tiết kiệm nước.', descEn: 'Opens stomata at night to fix CO₂ into organic acid; by day stomata close and CO₂ is released for the Calvin cycle.' },
];

/** Lá bo mềm có gân chính + gân phụ, cuống lá */
const Leaf: React.FC = () => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -1.9);
    s.bezierCurveTo(1.55, -1.5, 1.85, 0.2, 0.55, 1.55);
    s.bezierCurveTo(0.25, 1.9, 0.05, 2.05, 0, 2.1);
    s.bezierCurveTo(-0.05, 2.05, -0.25, 1.9, -0.55, 1.55);
    s.bezierCurveTo(-1.85, 0.2, -1.55, -1.5, 0, -1.9);
    return new THREE.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.06, bevelSegments: 2, curveSegments: 24 });
  }, []);
  return (
    <group rotation={[0.12, -0.35, -0.5]}>
      <mesh geometry={geo}><M c="#22c55e" r={0.5} /></mesh>
      <Tube pts={[[0, -2.45, 0.05], [0, -1.2, 0.12], [0, 0.4, 0.14], [0, 1.95, 0.1]]} r={0.055} c="#15803d" seg={32} />
      {[-1.25, -0.55, 0.2, 0.9].map((y, i) => (
        <React.Fragment key={i}>
          <Tube pts={[[0, y, 0.13], [0.7, y + 0.35, 0.12], [1.25 - Math.abs(y) * 0.25, y + 0.62, 0.08]]} r={0.026} c="#4ade80" seg={20} />
          <Tube pts={[[0, y, 0.13], [-0.7, y + 0.35, 0.12], [-1.25 + Math.abs(y) * 0.25, y + 0.62, 0.08]]} r={0.026} c="#4ade80" seg={20} />
        </React.Fragment>
      ))}
      {/* lục lạp nhỏ trong mô giậu lộ trên mặt lá */}
      {[[-0.75, 0.75], [0.65, 1.05], [-0.45, -0.15], [0.8, -0.5], [-0.85, -0.95]].map(([x, y], i) => (
        <OrgBall key={i} p={[x, y, 0.16]} r={0.21} c={i % 2 ? '#16a34a' : '#15803d'} s={[1.35, 0.75, 0.5]} rot={[0, 0, i * 0.7]} />
      ))}
    </group>
  );
};

/** Lục lạp cắt mở: màng kép + grana + ống nối */
const Chloroplast: React.FC<{ calvin?: boolean }> = ({ calvin }) => {
  const grana = useMemo(() => [
    { p: [-1.3, -0.1, 0.05] as V3, n: 7, r: 0.37 },
    { p: [-0.5, 0.25, -0.15] as V3, n: 6, r: 0.32 },
    { p: [0.3, -0.2, 0.12] as V3, n: 8, r: 0.39 },
    { p: [1.1, 0.2, -0.1] as V3, n: 6, r: 0.31 },
    { p: [1.65, -0.25, 0.15] as V3, n: 5, r: 0.27 },
  ], []);
  return (
    <group>
      <Part id="chloroplast">
        <CutShell len={2.15} rad={1.02} c="#4ade80" o={0.38} wedge={2.05} rimC="#16a34a" />
        <CutShell len={2.06} rad={0.95} c="#22c55e" o={0.26} wedge={2.45} rimC="#15803d" />
      </Part>
      <Part id="stroma">
        <mesh scale={[2.0, 0.92, 0.92]} raycast={() => null}>
          <sphereGeometry args={[1, 28, 20]} /><M c="#bbf7d0" o={0.16} r={0.5} />
        </mesh>
        <OrgBall p={[-0.95, 0.5, 0.4]} r={0.23} c="#fef3c7" s={[1.5, 0.62, 0.8]} rot={[0, 0, 0.35]} />
      </Part>
      <Part id="thylakoid">
        {grana.map((g, gi) => (
          <group key={gi} position={g.p}>
            {Array.from({ length: g.n }).map((_, k) => (
              <OrgBall key={k} p={[Math.sin(k * 2.1 + gi) * 0.035, -((g.n - 1) * 0.105) / 2 + k * 0.105, Math.cos(k * 1.7 + gi) * 0.03]}
                r={g.r} c={k % 2 ? '#15803d' : '#16a34a'} s={[1, 0.22, 1]} amp={0.03} />
            ))}
          </group>
        ))}
        {grana.slice(0, -1).map((g, i) => {
          const nx = grana[i + 1];
          return <Tube key={i} pts={[g.p, [(g.p[0] + nx.p[0]) / 2, (g.p[1] + nx.p[1]) / 2 + 0.16, (g.p[2] + nx.p[2]) / 2], nx.p]} r={0.045} c="#22c55e" seg={20} />;
        })}
      </Part>
      {calvin && (
        <Part id="calvin">
          <group position={[0.15, -0.55, 1.05]}>
            <Spin speed={-0.75}>
              <Ring R={0.42} r={0.05} c="#059669" />
              {Array.from({ length: 6 }).map((_, i) => {
                const a = (i / 6) * Math.PI * 2;
                return <Ball key={i} p={[Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0.04]} r={0.09} c={i % 2 ? '#34d399' : '#a7f3d0'} />;
              })}
            </Spin>
            <Ball r={0.13} c="#f59e0b" />
          </group>
        </Part>
      )}
    </group>
  );
};

/** Granum phóng to cho pha sáng */
const BigGranum: React.FC = () => {
  const proteins = useMemo(() => {
    const rnd = seeded(417);
    return Array.from({ length: 46 }, () => {
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 1.05;
      const layer = Math.floor(rnd() * 6);
      return { p: [Math.cos(a) * rr, -0.78 + layer * 0.31 + 0.14, Math.sin(a) * rr * 0.82] as V3, s: 0.7 + rnd() * 0.8 };
    });
  }, []);
  return (
    <group>
      <Part id="thylakoid">
        {Array.from({ length: 6 }).map((_, k) => (
          <OrgBall key={k} p={[Math.sin(k * 1.9) * 0.05, -0.78 + k * 0.31, Math.cos(k * 1.6) * 0.04]}
            r={1.28 - Math.abs(k - 2.5) * 0.07} c={k % 2 ? '#16a34a' : '#22c55e'} s={[1, 0.17, 0.86]} amp={0.025} />
        ))}
        <Dots items={proteins} r={0.055} c="#fde68a" />
        <Tube pts={[[-1.15, -0.95, 0.2], [-1.55, -0.2, 0.15], [-1.2, 0.75, 0.1]]} r={0.07} c="#15803d" seg={24} />
        <Tube pts={[[1.15, -0.8, 0.2], [1.55, 0.05, 0.15], [1.15, 0.85, 0.1]]} r={0.07} c="#15803d" seg={24} />
      </Part>
      {/* quang phân li nước ở mặt dưới màng */}
      <Part id="photolysis">
        <Mol kind="h2o" p={[-0.85, -1.45, 0.45]} s={1.5} />
        <Mol kind="h2o" p={[-0.35, -1.6, 0.5]} s={1.3} />
        <Arrow a={[-0.45, -1.3, 0.5]} b={[0.25, -1.05, 0.55]} c="#0284c7" r={0.04} />
        <Mol kind="o2" p={[0.75, -1.35, 0.55]} s={1.6} />
        <Flow path={[[0.75, -1.15, 0.55], [1.15, -0.5, 0.6], [1.45, 0.35, 0.5]]} n={4} c="#38bdf8" r={0.075} speed={0.4} />
        {[0, 1, 2, 3].map(i => <Ball key={i} p={[0.05 + i * 0.22, -1.62 + (i % 2) * 0.14, 0.55]} r={0.06} c="#f43f5e" />)}
      </Part>
      <Part id="atp_nadph">
        <Mol kind="atp" p={[1.95, 0.95, 0.5]} s={1.7} />
        <Mol kind="nadph" p={[2.15, 0.15, 0.5]} s={1.7} />
        <Flow path={[[0.9, 0.75, 0.5], [1.5, 0.95, 0.5], [1.85, 0.95, 0.5]]} n={3} c="#fbbf24" r={0.065} speed={0.45} />
        <Flow path={[[0.95, 0.1, 0.5], [1.55, 0.15, 0.5], [2.0, 0.15, 0.5]]} n={3} c="#a78bfa" r={0.065} speed={0.45} offset={0.4} />
      </Part>
    </group>
  );
};

/** Ô tế bào cho cảnh C3/C4/CAM — viền ống dùng geometry cache (đợt 3):
 *  trước đây mỗi ô tự tạo TubeGeometry seg 96 riêng (3 ô × 4 bản StageCopy),
 *  nay một lưới seg 56 dùng chung, hình elip vẫn mượt. */
let _cellRimGeo: THREE.BufferGeometry | null = null;
function cellRimGeometry(): THREE.BufferGeometry {
  if (_cellRimGeo) return _cellRimGeo;
  const pts = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a) * 0.98, Math.sin(a) * 1.1, 0.3);
  });
  _cellRimGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 56, 0.035, 10, true);
  return _cellRimGeo;
}
const Cell: React.FC<{ p: V3; c: string; n?: number; s?: number }> = ({ p, c, n = 5, s = 1 }) => (
  <group position={p} scale={s}>
    <OrgBall r={0.85} c={c} o={0.34} s={[1.15, 1.3, 0.62]} amp={0.02} />
    <mesh geometry={cellRimGeometry()}><M c="#15803d" /></mesh>
    {Array.from({ length: n }).map((_, i) => {
      const a = (i / n) * Math.PI * 2 + 0.5;
      return <OrgBall key={i} p={[Math.cos(a) * 0.68, Math.sin(a) * 0.82, 0.28]} r={0.17} c="#16a34a" s={[1.45, 0.62, 0.55]} rot={[0, 0, a + Math.PI / 2]} />;
    })}
    <OrgBall p={[0, 0.1, 0.3]} r={0.24} c="#f59e0b" o={0.9} />
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* Cảnh 0: lá + lục lạp phóng to */}
      <Damp exact s={w(0)}>
        <Part id="leaf"><group position={[-1.85, -0.15, 0]} scale={1.02}><Leaf /></group></Part>
        <Sun p={[-3.35, 2.15, 0]} target={[-1.9, 0.2, 0]} partId="sunlight" />
        <group position={[1.95, 0.25, 0]} scale={0.92}><Chloroplast /></group>
        <Arrow a={[-0.35, 0.75, 0.3]} b={[0.55, 0.55, 0.3]} c="#16a34a" r={0.045} />
        <Flow path={[[-3.6, -1.15, 0.4], [-3.0, -0.8, 0.45], [-2.55, -0.45, 0.4]]} n={3} c="#64748b" r={0.07} speed={0.4} />
        <Mol kind="co2" p={[-3.75, -1.3, 0.4]} s={1.3} />
        <Flow path={[[-1.15, 1.15, 0.4], [-0.6, 1.6, 0.4], [-0.05, 1.85, 0.35]]} n={3} c="#38bdf8" r={0.07} speed={0.4} offset={0.3} />
        <Mol kind="o2" p={[0.25, 1.95, 0.35]} s={1.3} />
        <Tag show={stage === 0} p={[1.95, -1.55, 0]} tone="emerald">Lục lạp phóng to · Chloroplast</Tag>
      </Damp>

      {/* Cảnh 1: pha sáng */}
      <Damp exact s={w(1)}>
        <group position={[-0.55, -0.1, 0]}><BigGranum /></group>
        <Sun p={[-3.1, 2.2, 0]} target={[-0.7, 0.4, 0]} partId="sunlight" />
        <Tag show={stage === 1} p={[-0.55, -2.25, 0]} tone="sky">2H₂O → 4H⁺ + 4e⁻ + O₂</Tag>
        <Tag show={stage === 1} p={[2.55, 1.75, 0]} tone="amber">ATP</Tag>
        <Tag show={stage === 1} p={[2.75, -0.65, 0]} tone="slate">NADPH</Tag>
      </Damp>

      {/* Cảnh 2: Calvin trong chất nền */}
      <Damp exact s={w(2)}>
        <group position={[-0.35, 0.3, 0]} scale={1.18}><Chloroplast calvin /></group>
        <Part id="atp_nadph">
          <Mol kind="atp" p={[-2.95, -1.35, 0.6]} s={1.6} />
          <Mol kind="nadph" p={[-2.2, -1.75, 0.6]} s={1.6} />
          <Flow path={[[-2.6, -1.25, 0.6], [-1.6, -0.95, 0.8], [-0.75, -0.65, 1.0]]} n={3} c="#fbbf24" r={0.065} speed={0.45} />
        </Part>
        <Flow path={[[2.85, 1.55, 0.5], [2.1, 1.0, 0.7], [1.35, 0.45, 0.9]]} n={3} c="#64748b" r={0.07} speed={0.4} />
        <Mol kind="co2" p={[3.05, 1.7, 0.5]} s={1.5} />
        <Mol kind="glucose" p={[2.55, -1.5, 0.6]} s={1.9} />
        <Flow path={[[0.55, -0.75, 1.05], [1.45, -1.15, 0.85], [2.2, -1.45, 0.65]]} n={3} c="#fbbf24" r={0.07} speed={0.4} offset={0.3} />
        <Tag show={stage === 2} p={[2.55, -2.25, 0]} tone="amber">Glucose → tinh bột</Tag>
      </Damp>

      {/* Cảnh 3: C3 / C4 / CAM */}
      <Damp exact s={w(3)}>
        <Part id="c3">
          <Cell p={[-2.75, 0.05, 0]} c="#86efac" />
          <Mol kind="co2" p={[-3.75, 1.55, 0.4]} s={1.25} />
          <Arrow a={[-3.45, 1.35, 0.4]} b={[-3.0, 0.95, 0.4]} c="#64748b" r={0.04} />
          <Tag show={stage === 3} p={[-2.75, -1.7, 0]} tone="emerald">C3 · hợp chất 3C</Tag>
        </Part>
        <Part id="c4">
          <Cell p={[-0.62, 0.05, 0]} c="#fed7aa" s={0.82} />
          <Cell p={[0.72, 0.05, 0]} c="#fde68a" n={7} s={0.82} />
          <Arrow a={[-0.05, 0.55, 0.5]} b={[0.45, 0.55, 0.5]} c="#ea580c" r={0.045} />
          <Tag show={stage === 3} p={[-0.62, 1.62, 0]} tone="amber">Mô giậu · 4C</Tag>
          <Tag show={stage === 3} p={[0.72, 1.62, 0]} tone="amber">Bao bó mạch · Calvin</Tag>
          <Tag show={stage === 3} p={[0.05, -1.7, 0]} tone="amber">C4 · cố định 2 lần</Tag>
        </Part>
        <Part id="cam">
          <group position={[2.8, -0.15, 0]}>
            <OrgBall r={0.62} c="#0d9488" s={[0.78, 1.85, 0.78]} amp={0.015} />
            <OrgBall p={[0.62, 0.55, 0]} r={0.34} c="#14b8a6" s={[0.72, 1.5, 0.72]} amp={0.015} />
            <OrgBall p={[-0.58, 0.15, 0]} r={0.3} c="#14b8a6" s={[0.72, 1.35, 0.72]} amp={0.015} />
            {[0.75, 0.25, -0.3, -0.8].map((y, i) => <Ball key={i} p={[0.18 - (i % 2) * 0.36, y, 0.45]} r={0.07} c="#f43f5e" />)}
          </group>
          <Ball p={[3.85, 1.75, 0]} r={0.3} c="#fde68a" />
          <Ball p={[3.7, 1.88, 0.16]} r={0.25} c="#d7e0e7" />
          <Tag show={stage === 3} p={[3.8, 1.05, 0]} tone="slate">Đêm: mở khí khổng</Tag>
          <Tag show={stage === 3} p={[2.8, -1.7, 0]} tone="emerald">CAM · tiết kiệm nước</Tag>
        </Part>
      </Damp>

      <Label id="leaf" p={[-1.7, 2.25, 0]} anchor={[-1.95, 1.35, 0.3]} />
      <Label id="chloroplast" p={[kf(t, [2.2, 5.5, 1.6, 5.5]), kf(t, [1.95, 1.95, 2.05, 1.95]), 0]} anchor={[kf(t, [2.6, 5.5, 1.3, 5.5]), kf(t, [1.05, 1.05, 1.35, 1.05]), 0.3]} />
      <Label id="sunlight" p={[-3.35, 3.15, 0]} anchor={[-3.35, 2.6, 0]} onlySelected />
      <Label id="thylakoid" onlySelected={stage !== 1} p={[kf(t, [3.15, -2.85, -3.15, 5.5]), kf(t, [-0.95, 1.15, -0.95, 0]), 0.4]} anchor={[kf(t, [2.45, -1.7, -1.85, 5.5]), kf(t, [-0.35, 0.75, -0.35, 0]), 0.4]} />
      <Label id="photolysis" p={[-2.75, -1.85, 0.5]} anchor={[-1.35, -1.5, 0.5]} />
      <Label id="atp_nadph" p={[kf(t, [5.5, 2.7, -3.15, 5.5]), kf(t, [0, 0.55, -0.55, 0]), 0.5]} anchor={[kf(t, [5.5, 1.85, -2.7, 5.5]), kf(t, [0, 0.55, -1.15, 0]), 0.5]} />
      <Label id="stroma" p={[2.95, 0.35, 0.6]} anchor={[1.75, 0.55, 0.6]} onlySelected />
      <Label id="calvin" p={[-0.2, -2.15, 1.0]} anchor={[-0.2, -0.95, 1.05]} />
      <Label id="c3" p={[-2.75, 1.95, 0]} anchor={[-2.75, 1.2, 0.3]} />
      <Label id="c4" p={[0.05, 2.25, 0]} anchor={[0.05, 1.15, 0.3]} />
      <Label id="cam" p={[2.8, 1.95, 0]} anchor={[2.8, 1.15, 0.3]} />
      {stage === 0 && <Tag p={[-3.75, -2.05, 0]} tone="slate">CO₂ vào</Tag>}
      {stage === 0 && <Tag p={[0.35, 2.55, 0]} tone="sky">O₂ ra</Tag>}
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m04_photosynthesis',
  titleVi: 'Quang hợp ở thực vật',
  titleEn: 'Photosynthesis in Plants',
  source: 'SGK Sinh học 11 KNTT – Bài 4',
  parts,
  stages: [
    { titleVi: 'Lá và lục lạp', titleEn: 'Leaf and chloroplast', descVi: 'Lá nhận ánh sáng, lấy CO₂ qua khí khổng; lục lạp trong tế bào mô giậu là nơi quang hợp, giải phóng O₂.', descEn: 'The leaf captures light and CO₂; chloroplasts in palisade cells carry out photosynthesis and release O₂.' },
    { titleVi: 'Pha sáng – màng thylakoid', titleEn: 'Light reactions – thylakoid membrane', descVi: 'Quang phân li nước giải phóng O₂; chuỗi truyền electron tạo ATP và NADPH.', descEn: 'Water is split releasing O₂; electron transport produces ATP and NADPH.' },
    { titleVi: 'Pha tối – chu trình Calvin', titleEn: 'Calvin cycle in the stroma', descVi: 'Ở chất nền, Rubisco cố định CO₂; ATP và NADPH khử thành đường, một phần tái tạo RuBP.', descEn: 'In the stroma, Rubisco fixes CO₂ and ATP/NADPH reduce it to sugar.' },
    { titleVi: 'C3 – C4 – CAM', titleEn: 'C3, C4 and CAM plants', descVi: 'C3 cố định trực tiếp; C4 cố định hai lần ở mô giậu và bao bó mạch; CAM cố định ban đêm – thích nghi nóng, khô.', descEn: 'C3 fixes directly, C4 fixes twice in two cell types, CAM fixes at night — adaptations to heat and drought.' },
  ],
  Scene,
  camera: [0, 0.35, 9.6],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
};
export default def;
