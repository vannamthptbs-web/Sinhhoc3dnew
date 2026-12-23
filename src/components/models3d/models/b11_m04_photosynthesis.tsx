import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { LobeProtein } from '../kits/phan-tu';
import * as THREE from 'three';
import { RealFlower } from '../kits/nang-cap';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ModelDef, Part, Label, M, Ball, Tube, Flow, Tag, Arrow, Damp, kf } from '../engine';
import { CutShell, Mol, Dots, seeded, V3 } from './b11_shared';
import { LeafReal, StomaReal, CactusReal } from '../kits/plant';
import { ProteinBlob, AtpSynthaseReal } from '../kits/micro';
import { LeafSlab, GranumCut } from '../kits/la-cay';
import { ChloroplastCut } from '../kits/nst2';
import { SunGlow, MoonCrater } from '../kits/nature';

/* Đợt 4: kit thực vật/vi mô cho cả 4 giai đoạn, bỏ trứng/bi/đĩa/capsule trơn.
 * Mọi hình học tự dựng đều cache module dùng chung (giữ sửa khựng GĐ4 đợt 3:
 * không tạo lưới riêng từng cá thể/bản giai đoạn), chuyển giai đoạn chỉ
 * bật/tắt bản dựng sẵn nên không upload buffer mới. */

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


/* ---------- hình học cache dùng chung ---------- */
let _thylakoidGeo: THREE.BufferGeometry | null = null;
/** Túi thylakoid dẹp: lathe hai mặt màng + mép phồng gợn sóng, bán kính 1 */
function thylakoidGeometry(): THREE.BufferGeometry {
  if (_thylakoidGeo) return _thylakoidGeo;
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 20; i++) {
    const u = i / 20; // 0 mặt dưới -> 1 mặt trên, qua mép túi
    const a = u * Math.PI;
    pts.push(new THREE.Vector2(Math.max(0.02, Math.sin(a) ** 0.62), -Math.cos(a) * 0.085));
  }
  const g = new THREE.LatheGeometry(pts, 44);
  g.deleteAttribute('uv');
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.55) { // mép túi gợn như màng thật
      const w = 1 + 0.035 * Math.sin(Math.atan2(z, x) * 9 + 1.3) * (r - 0.55);
      pos.setX(i, x * w); pos.setZ(i, z * w);
    }
  }
  g.computeVertexNormals();
  _thylakoidGeo = g;
  return g;
}
let _discRimGeo: THREE.BufferGeometry | null = null;
/** Viền mép túi thylakoid (ống cong kín) */
function discRimGeometry(): THREE.BufferGeometry {
  if (_discRimGeo) return _discRimGeo;
  const pts = Array.from({ length: 40 }, (_, i) => {
    const a = (i / 40) * Math.PI * 2;
    const r = 0.985 * (1 + 0.018 * Math.sin(a * 9 + 1.3));
    return new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
  });
  _discRimGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 72, 0.030, 8, true);
  _discRimGeo.deleteAttribute('uv');
  return _discRimGeo;
}
/** Một đĩa thylakoid trong granum */
const ThylakoidDisc: React.FC<{ p: V3; r: number; c: string; tilt?: number }> = ({ p, r, c, tilt = 0 }) => (
  <group position={p} rotation={[tilt, 0, tilt * 0.7]} scale={[r, r, r * 0.88]}>
    <mesh geometry={thylakoidGeometry()}><M c={c} r={0.48} /></mesh>
    <mesh geometry={discRimGeometry()}><M c="#14532d" r={0.55} /></mesh>
  </group>
);
/** Granum: chồng túi thylakoid + protein màng bám mặt đĩa */
const Granum: React.FC<{ p: V3; n: number; r: number; seed?: number }> = ({ p, n, r, seed = 5 }) => {
  const proteins = useMemo(() => {
    const rnd = seeded(seed * 131 + n);
    return Array.from({ length: n * 7 }, () => {
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * r * 0.82;
      const layer = Math.floor(rnd() * n);
      return { p: [Math.cos(a) * rr, -((n - 1) * 0.105) / 2 + layer * 0.105 + 0.055, Math.sin(a) * rr * 0.85] as V3, s: 0.6 + rnd() * 0.9 };
    });
  }, [n, r, seed]);
  return (
    <group position={p}>
      {Array.from({ length: n }).map((_, k) => (
        <ThylakoidDisc key={k}
          p={[Math.sin(k * 2.1 + seed) * 0.035, -((n - 1) * 0.105) / 2 + k * 0.105, Math.cos(k * 1.7 + seed) * 0.03]}
          r={r * (0.94 + 0.08 * Math.sin(k * 1.9 + seed))} c={k % 2 ? '#15803d' : '#16a34a'} tilt={Math.sin(k * 2.3 + seed) * 0.05} />
      ))}
      <Dots items={proteins} r={0.032} c="#fde68a" />
    </group>
  );
};

/** Lá thật (kit thực vật) + khí khổng + lục lạp trong mô giậu */
const LeafScene: React.FC = () => (
  <group>
    <LeafReal p={[-0.15, -1.85, 0]} rot={[0.08, -0.28, 1.22]} s={1.02} len={2.15} wid={1.05} droop={0.22} fold={0.2} variant={0} />
    <StomaReal p={[0.53, -0.60, 0.34]} rot={[0, -0.2, 0.35]} s={0.34} open={1} />
    {/* lục lạp nhỏ áp mặt lá: chồng đĩa thu nhỏ, không bi trơn */}
    {[[-0.08, -1.03], [0.11, -0.45], [0.35, 0.09], [0.62, 0.30]].map(([x, y], i) => (
      <group key={i} position={[x, y, 0.30]} rotation={[1.25, 0, i * 0.8]} scale={0.62}>
        <Granum p={[0, 0, 0]} n={4} r={0.30} seed={20 + i} />
      </group>
    ))}
  </group>
);

/** Lục lạp cắt mở: màng kép + grana thật + lamellae + stroma/ribosome/DNA/tinh bột */
const Chloroplast: React.FC = () => {
  const grana = useMemo(() => [
    { p: [-1.3, -0.1, 0.05] as V3, n: 7, r: 0.37 },
    { p: [-0.5, 0.25, -0.15] as V3, n: 6, r: 0.32 },
    { p: [0.3, -0.2, 0.12] as V3, n: 8, r: 0.39 },
    { p: [1.1, 0.2, -0.1] as V3, n: 6, r: 0.31 },
    { p: [1.65, -0.25, 0.15] as V3, n: 5, r: 0.27 },
  ], []);
  const ribosomes = useMemo(() => {
    const rnd = seeded(904);
    return Array.from({ length: 70 }, () => {
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd());
      return { p: [Math.cos(a) * rr * 1.85, Math.sin(a) * rr * 0.78, 0.25 + rnd() * 0.5] as V3, s: 0.55 + rnd() * 0.8 };
    });
  }, []);
  const dnaPts = useMemo(() => Array.from({ length: 26 }, (_, i) => {
    const a = (i / 25) * Math.PI * 2;
    return [-0.95 + Math.cos(a) * 0.34, 0.52 + Math.sin(a) * 0.20, 0.55 + Math.sin(a * 3) * 0.05] as V3;
  }), []);
  return (
    <group>
      <Part id="chloroplast">
        <CutShell len={2.15} rad={1.02} c="#4ade80" o={0.34} wedge={2.05} rimC="#16a34a" />
        <CutShell len={2.04} rad={0.94} c="#22c55e" o={0.22} wedge={2.45} rimC="#15803d" />
        {/* protein vận chuyển xuyên màng kép */}
        {[[-1.55, 0.55, 0.45], [0.2, 0.92, 0.35], [1.6, 0.5, 0.42]].map(([x, y, z], i) => (
          <ProteinBlob key={i} p={[x, y, z]} r={0.13} c="#0d9488" c2="#5eead4" s={[0.8, 1.5, 0.8]} rot={[0.4, 0, i * 0.9 - 0.7]} seed={300 + i * 7} amp={0.18} cleft={0.3} />
        ))}
      </Part>
      <Part id="stroma">
        <CutShell len={1.92} rad={0.86} c="#bbf7d0" o={0.13} wedge={2.9} rimC="#86efac" />
        <Dots items={ribosomes} r={0.030} c="#fef3c7" />
        <Tube pts={dnaPts} r={0.026} c="#db2777" closed seg={64} />
        {/* hạt tinh bột dự trữ */}
        <ProteinBlob p={[-0.95, -0.52, 0.42]} r={0.24} c="#fef3c7" c2="#fde68a" s={[1.55, 0.62, 0.8]} rot={[0, 0, 0.35]} seed={77} amp={0.10} cleft={0.08} />
        <ProteinBlob p={[1.35, -0.58, 0.40]} r={0.17} c="#fef9c3" c2="#fde68a" s={[1.4, 0.6, 0.75]} rot={[0, 0, -0.3]} seed={78} amp={0.10} cleft={0.08} />
      </Part>
      <Part id="thylakoid">
        {grana.map((g, gi) => <Granum key={gi} p={g.p} n={g.n} r={g.r} seed={40 + gi * 3} />)}
        {grana.slice(0, -1).map((g, i) => {
          const nx = grana[i + 1];
          return <Tube key={i} pts={[g.p, [(g.p[0] + nx.p[0]) / 2, (g.p[1] + nx.p[1]) / 2 + 0.16, (g.p[2] + nx.p[2]) / 2], nx.p]} r={0.045} c="#22c55e" seg={20} />;
        })}
      </Part>
    </group>
  );
};

/** Granum phóng to cho pha sáng: chồng túi + phức hệ màng + ATP synthase */
const BigGranum: React.FC = () => {
  const proteins = useMemo(() => {
    const rnd = seeded(417);
    return Array.from({ length: 60 }, () => {
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 1.05;
      const layer = Math.floor(rnd() * 6);
      return { p: [Math.cos(a) * rr, -0.78 + layer * 0.31 + 0.15, Math.sin(a) * rr * 0.82] as V3, s: 0.7 + rnd() * 0.8 };
    });
  }, []);
  return (
    <group>
      <Part id="thylakoid">
        <GranumCut rot={[0.16, 0, 0]} />
        {/* phức hệ quang hợp xuyên màng đĩa trên cùng */}
        {[[-0.72, '#15803d', '#86efac'], [-0.05, '#0d9488', '#5eead4'], [0.58, '#16a34a', '#bbf7d0']].map(([x, c, c2], i) => (
          <ProteinBlob key={i} p={[x as number, 0.82, 0.42 - i * 0.18]} r={0.21} c={c as string} c2={c2 as string}
            s={[1.15, 0.85, 0.95]} rot={[0.3, i * 0.8, 0.2]} seed={500 + i * 11} amp={0.2} cleft={0.36} />
        ))}
        <group position={[1.02, 0.86, 0.30]} rotation={[Math.PI, 0, 0]}>
          <AtpSynthaseReal s={0.42} />
        </group>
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

/** Mặt trời kit thiên nhiên + photon chảy xuống đích */
const SunScene: React.FC<{ p: V3; target: V3 }> = ({ p, target }) => (
  <Part id="sunlight">
    <SunGlow p={p} scale={0.62} target={target} />
  </Part>
);

/** Ô tế bào lá: thành/màng ống lượn + chất tế bào + lục lạp đĩa + nhân + không bào.
 *  Viền dùng geometry cache module (giữ sửa khựng GĐ4 đợt 3). */
let _cellRimGeo: THREE.BufferGeometry | null = null;
function cellRimGeometry(): THREE.BufferGeometry {
  if (_cellRimGeo) return _cellRimGeo;
  const pts = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    const w = 1 + 0.03 * Math.sin(a * 5 + 0.7);
    return new THREE.Vector3(Math.cos(a) * 0.98 * w, Math.sin(a) * 1.1 * w, 0.3);
  });
  _cellRimGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 72, 0.045, 10, true);
  _cellRimGeo.deleteAttribute('uv');
  return _cellRimGeo;
}
const Cell: React.FC<{ p: V3; c: string; n?: number; s?: number; seed?: number }> = ({ p, c, n = 5, s = 1, seed = 1 }) => (
  <group position={p} scale={s}>
    <ProteinBlob r={0.85} c={c} c2="#f0fdf4" s={[1.15, 1.3, 0.42]} seed={seed * 17} amp={0.07} cleft={0.05} o={0.55} />
    <mesh geometry={cellRimGeometry()}><M c="#15803d" r={0.6} /></mesh>
    <mesh geometry={cellRimGeometry()} scale={[0.92, 0.92, 1]} position={[0, 0, 0.02]}><M c="#4ade80" r={0.55} /></mesh>
    {/* không bào trung tâm */}
    <ProteinBlob p={[-0.18, -0.28, 0.22]} r={0.34} c="#bae6fd" c2="#e0f2fe" s={[1.1, 1.25, 0.4]} seed={seed * 23} amp={0.08} cleft={0.04} o={0.75} />
    {Array.from({ length: n }).map((_, i) => {
      const a = (i / n) * Math.PI * 2 + 0.5;
      return (
        <group key={i} position={[Math.cos(a) * 0.68, Math.sin(a) * 0.82, 0.34]} rotation={[1.2, 0, a + Math.PI / 2]} scale={0.8}>
          <Granum p={[0, 0, 0]} n={4} r={0.20} seed={seed * 31 + i} />
        </group>
      );
    })}
    {/* nhân + nhân con */}
    <ProteinBlob p={[0.22, 0.38, 0.36]} r={0.25} c="#f59e0b" c2="#fde68a" s={[1, 1.08, 0.72]} seed={seed * 41} amp={0.12} cleft={0.14} />
    <Ball p={[0.22, 0.38, 0.55]} r={0.09} c="#b45309" />
  </group>
);

/** Chu trình Calvin khép kín: RuBP -> APG -> G3P -> tái sinh RuBP.
 *  Ba cung nối liền giữa ba nút, mũi tên tiếp tuyến chỉ chiều chu trình,
 *  hạt chảy vòng quanh; CO2 vào đúng nút RuBP (Rubisco ở tâm). */
const CALVIN_R = 1.0;
const calvinPt = (deg: number): V3 => {
  const a = (deg * Math.PI) / 180;
  return [Math.cos(a) * CALVIN_R, Math.sin(a) * CALVIN_R, 0];
};
const calvinArc = (fromDeg: number, toDeg: number): V3[] =>
  Array.from({ length: 25 }, (_, i) => calvinPt(fromDeg + ((toDeg - fromDeg) * i) / 24));
const CalvinCycle: React.FC = () => {
  const nodes: { deg: number; c: string; c2: string; r: number; seed: number }[] = [
    { deg: 100, c: '#059669', c2: '#a7f3d0', r: 0.19, seed: 411 },  // RuBP
    { deg: 5, c: '#0891b2', c2: '#a5f3fc', r: 0.17, seed: 412 },    // APG
    { deg: -115, c: '#d97706', c2: '#fde68a', r: 0.17, seed: 413 }, // G3P
  ];
  const arcs: { from: number; to: number; c: string }[] = [
    { from: 88, to: 17, c: '#059669' },    // cố định CO2: RuBP -> APG
    { from: -7, to: -103, c: '#0d9488' },  // khử bằng ATP/NADPH: APG -> G3P
    { from: -127, to: -260, c: '#65a30d' },// tái sinh: G3P -> RuBP (khép vòng)
  ];
  return (
    <group>
      {arcs.map((arc, i) => (
        <Tube key={i} pts={calvinArc(arc.from, arc.to)} r={0.048} c={arc.c} seg={40} />
      ))}
      {/* mũi tên chu trình ở giữa mỗi cung, hướng tiếp tuyến theo chiều quay */}
      {arcs.map((arc, i) => {
        const mid = (arc.from + arc.to) / 2;
        const a = (mid * Math.PI) / 180;
        const c = calvinPt(mid);
        const tan: V3 = [Math.sin(a), -Math.cos(a), 0]; // chiều kim đồng hồ
        return (
          <Arrow key={`a${i}`}
            a={[c[0] - tan[0] * 0.17, c[1] - tan[1] * 0.17, 0.02]}
            b={[c[0] + tan[0] * 0.17, c[1] + tan[1] * 0.17, 0.02]}
            c={arc.c} r={0.05} />
        );
      })}
      {/* hạt chảy vòng quanh chu trình theo đúng chiều */}
      <Flow path={Array.from({ length: 25 }, (_, i) => calvinPt(100 - (i / 24) * 360))}
        n={6} c="#34d399" r={0.055} speed={0.16} />
      {nodes.map((nd, i) => (
        <group key={i}>
          <Mol kind={(['rubp', 'apg', 'g3p'] as const)[i]} p={[calvinPt(nd.deg)[0], calvinPt(nd.deg)[1], 0.12]} s={0.85} rot={[0.3, -0.2, i * 0.8]} />
        </group>
      ))}
      {/* Rubisco ở tâm chu trình */}
      <LobeProtein grain={0.036} amp={0.1} seed={7} rot={[0.35, 0.3, 0]} lobes={[...Array.from({ length: 8 }, (_, i) => ({ p: [Math.cos(i * 0.785) * 0.17, Math.sin(i * 0.785) * 0.17, (i % 2 ? 1 : -1) * 0.07] as V3, r: [0.105, 0.095, 0.14] as V3, c: i % 2 ? "#4f9a55" : "#7cc07f" })), ...Array.from({ length: 8 }, (_, i) => ({ p: [Math.cos((i % 4) * 1.571 + 0.39) * 0.14, Math.sin((i % 4) * 1.571 + 0.39) * 0.14, i < 4 ? 0.2 : -0.2] as V3, r: [0.07, 0.07, 0.06] as V3, c: "#e0a24a" }))]} />
      <Tag p={[-0.42, 1.32, 0.1]} tone="emerald">RuBP</Tag>
      <Tag p={[1.42, 0.12, 0.1]} tone="sky">APG</Tag>
      <Tag p={[-0.85, -1.28, 0.1]} tone="amber">G3P</Tag>
      <Tag p={[-1.5, -0.1, 0.1]} tone="emerald">Tái sinh RuBP</Tag>
      <Tag p={[0, -0.42, 0.15]} tone="slate">Rubisco</Tag>
    </group>
  );
};

/** Xương rồng CAM: thân mọng có múi/gai/areole (kit), hoa thật trên đỉnh + tay */
const Cactus: React.FC = () => (
  <group>
    <ProteinBlob p={[0, -1.28, -0.05]} r={0.55} c="#8a6a44" c2="#c2ab84"
      s={[1.5, 0.32, 1]} seed={913} amp={0.14} cleft={0.05} />
    <CactusReal p={[0, -1.25, 0]} />
    <RealFlower p={[0.05, 1.1, 0.2]} scale={0.52} rot={[0.5, 0, 0.2]} stem={false} />
    <RealFlower p={[0.72, 0.58, 0.16]} scale={0.34} rot={[0.45, 0.3, -0.3]} stem={false} c="#fbbf24" c2="#fef3c7" />
  </group>
);


/* ------------------------------------------------------------------ */
/* C4 (ngô) dựng cục bộ trong file bài (không chạm kit): lá dài hẹp   */
/* gân song song + mặt cắt Kranz — vòng tế bào mô giậu ngoài, vòng tế */
/* bào bao bó mạch giàu lục lạp trong, bó mạch ở giữa; các tế bào có  */
/* khe hở rõ, không xuyên/chạm nhau. Toàn bộ tế bào gộp MỘT mesh,     */
/* lục lạp một InstancedMesh, geometry/texture/material cache module  */
/* dùng chung mọi bản preload -> chuyển giai đoạn chỉ bật/tắt visible. */
/* ------------------------------------------------------------------ */
const _c4Cache = new Map<string, unknown>();
function c4Cached<T>(key: string, make: () => T): T {
  let v = _c4Cache.get(key) as T;
  if (!v) { v = make(); _c4Cache.set(key, v); }
  return v;
}

/** Lá ngô: phiến dài hẹp, cong rũ, gân song song dọc phiến (texture). */
const CornLeaf: React.FC<{ p: V3; rot: V3; s: number }> = ({ p, rot, s }) => {
  const geometry = c4Cached('corn-leaf-geo', () => {
    const NU = 36, NV = 12, len = 3.3, wid = 0.46;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= NU; i++) {
      const u = i / NU;
      const cx = u * len;
      const cy = Math.sin(u * Math.PI) * 0.22 - u * u * 0.62; // cong vồng rồi rũ ngọn
      const cz = Math.sin(u * Math.PI * 0.8) * 0.1;
      const halfW = (wid / 2) * Math.min(1, u * 4 + 0.12) ** 0.6 * (1 - u) ** 0.42;
      for (let j = 0; j <= NV; j++) {
        const v = (j / NV) * 2 - 1, av = Math.abs(v);
        pos.push(cx - av * av * 0.04 * u, cy + v * halfW,
          cz + 0.16 * av ** 1.5 - 0.03 * av ** 3 + 0.012 * Math.sin(u * 36) * av ** 3);
        uv.push(u, (v + 1) / 2);
      }
    }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
      const a = i * (NV + 1) + j, b = a + NV + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });
  const material = c4Cached('corn-leaf-mat', () => {
    const S = 512;
    const cv = document.createElement('canvas');
    cv.width = cv.height = S;
    const ctx = cv.getContext('2d')!;
    const g = ctx.createLinearGradient(0, 0, S, 0);
    g.addColorStop(0, '#43a047'); g.addColorStop(0.55, '#2e7d32'); g.addColorStop(1, '#558b2f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
    // gân song song: đường dọc phiến cách đều ngang phiến (canvas: ngang)
    ctx.lineCap = 'round';
    for (let k = -15; k <= 15; k++) {
      if (k === 0) continue;
      const y = S / 2 + (k / 15) * S * 0.47;
      ctx.strokeStyle = k % 3 === 0 ? 'rgba(200,230,160,0.85)' : 'rgba(170,215,140,0.55)';
      ctx.lineWidth = k % 3 === 0 ? 3.4 : 1.8;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(S, y); ctx.stroke();
    }
    // gân chính giữa phiến, thuôn về ngọn
    ctx.strokeStyle = '#c5e1a5';
    for (let i = 0; i < 40; i++) {
      const u0 = i / 40, u1 = (i + 1) / 40;
      ctx.lineWidth = Math.max(1, S * 0.022 * (1 - u0) ** 0.8);
      ctx.beginPath(); ctx.moveTo(u0 * S, S / 2); ctx.lineTo(u1 * S, S / 2); ctx.stroke();
    }
    // gân ngang mảnh nối các gân dọc
    ctx.strokeStyle = 'rgba(190,225,160,0.28)';
    ctx.lineWidth = 1;
    for (let x = S * 0.04; x < S; x += S * 0.045) {
      ctx.beginPath(); ctx.moveTo(x, S * 0.05); ctx.lineTo(x, S * 0.95); ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return new THREE.MeshPhysicalMaterial({
      map: tex, roughness: 0.55, metalness: 0, side: THREE.DoubleSide,
      clearcoat: 0.3, clearcoatRoughness: 0.5,
      sheen: 0.4, sheenColor: new THREE.Color('#9ccc65'),
    });
  });
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={geometry} material={material} />
    </group>
  );
};

/** Một ô tế bào viền lượn sóng đùn mỏng (nền cho vòng Kranz). */
function kranzCellGeo(w: number, h: number, seed: number): THREE.BufferGeometry {
  let sd = seed % 2147483647;
  if (sd <= 0) sd += 2147483646;
  const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const ph = rnd() * Math.PI * 2;
  const sh = new THREE.Shape();
  const N = 36;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    const px = Math.sign(ca) * Math.abs(ca) ** 0.62 * (w / 2);
    const py = Math.sign(sa) * Math.abs(sa) ** 0.62 * (h / 2);
    const wob = 1 + 0.04 * Math.sin(a * 5 + ph) + 0.025 * Math.sin(a * 9 + ph * 2);
    const x = px * wob, y = py * wob;
    if (i === 0) sh.moveTo(x, y); else sh.lineTo(x, y);
  }
  const g = new THREE.ExtrudeGeometry(sh, {
    depth: 0.15, bevelEnabled: true, bevelThickness: 0.03,
    bevelSize: Math.min(w, h) * 0.06, bevelSegments: 1, curveSegments: 4,
  });
  g.translate(0, 0, -0.075);
  return g;
}

interface KranzBuilt {
  cells: THREE.BufferGeometry;
  ground: THREE.BufferGeometry;
  chloroplasts: THREE.Matrix4[];
}
function buildKranz(): KranzBuilt {
  const parts: THREE.BufferGeometry[] = [];
  const chloroplasts: THREE.Matrix4[] = [];
  const addCell = (
    cx: number, cy: number, w: number, h: number, rotZ: number,
    color: string, seed: number, nChloro: number,
  ) => {
    const g = kranzCellGeo(w, h, seed);
    const col = new THREE.Color(color);
    const posA = g.attributes.position as THREE.BufferAttribute;
    const colA = new Float32Array(posA.count * 3);
    for (let i = 0; i < posA.count; i++) {
      colA[i * 3] = col.r; colA[i * 3 + 1] = col.g; colA[i * 3 + 2] = col.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(colA, 3));
    g.applyMatrix4(new THREE.Matrix4().compose(
      new THREE.Vector3(cx, cy, 0),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, rotZ)),
      new THREE.Vector3(1, 1, 1),
    ));
    parts.push(g);
    // lục lạp bầu dục nằm gọn trong lòng tế bào, không tràn qua thành
    for (let k = 0; k < nChloro; k++) {
      const a = (k / Math.max(1, nChloro)) * Math.PI * 2 + seed;
      const lx = Math.cos(a) * w * 0.27, ly = Math.sin(a) * h * 0.27;
      const wx = cx + lx * Math.cos(rotZ) - ly * Math.sin(rotZ);
      const wy = cy + lx * Math.sin(rotZ) + ly * Math.cos(rotZ);
      chloroplasts.push(new THREE.Matrix4().compose(
        new THREE.Vector3(wx, wy, 0.1),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, rotZ + a)),
        new THREE.Vector3(0.058, 0.037, 0.03),
      ));
    }
  };
  // Vòng mô giậu (mesophyll) ngoài: R 0,86, 14 tế bào, khe hở rõ.
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.11;
    addCell(Math.cos(a) * 0.86, Math.sin(a) * 0.86, 0.34, 0.3, a + Math.PI / 2,
      i % 2 ? '#a9d97c' : '#97cc68', 500 + i * 17, 3);
  }
  // Vòng bao bó mạch (bundle sheath) trong: R 0,50, 8 tế bào lớn giàu
  // lục lạp; mép ngoài 0,68 < mép trong mô giậu 0,70, không chạm nhau.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.32;
    addCell(Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.34, 0.34, a + Math.PI / 2,
      i % 2 ? '#5da653' : '#4c9a45', 900 + i * 23, 6);
  }
  // Bó mạch giữa: mạch gỗ lớn sáng + mạch rây nhỏ cam, gọn trong R 0,24
  // (mép trong bao bó mạch 0,32) nên không xuyên vào vòng bao.
  for (let i = 0; i < 3; i++) {
    const a = Math.PI / 2 + (i / 3) * Math.PI * 2;
    addCell(Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0.16, 0.16, a, '#d7e9f2', 1300 + i * 7, 0);
  }
  for (let i = 0; i < 3; i++) {
    const a = Math.PI / 6 + (i / 3) * Math.PI * 2;
    addCell(Math.cos(a) * 0.19, Math.sin(a) * 0.19, 0.1, 0.1, a, '#e8a15c', 1400 + i * 7, 0);
  }
  const cells = mergeGeometries(parts, false)!;
  // Nền mô mặt cắt lá phía sau hai vòng tế bào.
  const SEG = 64, pos: number[] = [0, 0, -0.1], uv: number[] = [0.5, 0.5], idx: number[] = [];
  for (let j = 0; j <= SEG; j++) {
    const a = (j / SEG) * Math.PI * 2;
    pos.push(Math.cos(a) * 1.04, Math.sin(a) * 1.04, -0.1);
    uv.push(0.5 + Math.cos(a) * 0.5, 0.5 + Math.sin(a) * 0.5);
  }
  for (let j = 0; j < SEG; j++) idx.push(0, j + 1, j + 2); // pháp tuyến +z về phía camera
  const ground = new THREE.BufferGeometry();
  ground.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  ground.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  ground.setIndex(idx);
  ground.computeVertexNormals();
  return { cells, ground, chloroplasts };
}

const KranzSection: React.FC<{ p: V3; s: number }> = ({ p, s }) => {
  const built = c4Cached('kranz', buildKranz);
  const cellMat = c4Cached('kranz-cell-mat', () => new THREE.MeshPhysicalMaterial({
    vertexColors: true, roughness: 0.62, metalness: 0,
    clearcoat: 0.25, clearcoatRoughness: 0.5,
    sheen: 0.4, sheenColor: new THREE.Color('#c5e1a5'),
  }));
  const groundMat = c4Cached('kranz-ground-mat', () => new THREE.MeshPhysicalMaterial({
    color: '#eef3d8', roughness: 0.85, metalness: 0,
  }));
  const chloroGeo = c4Cached('kranz-chloro-geo', () => new THREE.IcosahedronGeometry(1, 1));
  const chloroMat = c4Cached('kranz-chloro-mat', () => new THREE.MeshPhysicalMaterial({
    color: '#1b8a2e', roughness: 0.5, metalness: 0,
    clearcoat: 0.3, emissive: new THREE.Color('#14532d'), emissiveIntensity: 0.25,
  }));
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    built.chloroplasts.forEach((mtx, i) => m.setMatrixAt(i, mtx));
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  }, [built]);
  return (
    <group position={p} scale={s}>
      <mesh geometry={built.ground} material={groundMat} />
      <mesh geometry={built.cells} material={cellMat} />
      <instancedMesh ref={ref} args={[chloroGeo, chloroMat, built.chloroplasts.length]}
        frustumCulled={false} />
    </group>
  );
};


const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* Cảnh 0: lá + lục lạp phóng to */}
      <Damp exact s={w(0)}>
        <Part id="leaf"><LeafReal p={[-3.55, -1.95, 0]} rot={[0.08, -0.2, 1.3]} s={1.18} len={2.15} wid={1.1} droop={0.22} fold={0.18} variant={0} /><LeafSlab kind="c3" p={[-0.85, -0.55, 0]} s={0.78} rot={[0.1, 0.28, 0]} /></Part>
        <Tag show={stage === 0} p={[-0.85, -1.5, 0.5]} tone="emerald">Lá cắt ngang: mô giậu nhiều lục lạp</Tag>
        <SunScene p={[-4.3, 2.3, 0]} target={[-3.1, 0.3, 0]} />
        <ChloroplastCut p={[2.75, 0.2, 0]} s={1.18} rot={[0.72, -0.12, 0.06]} />
        <Arrow a={[-2.35, -0.55, 0.4]} b={[-1.9, -0.55, 0.4]} c="#3f8a35" r={0.035} /><Arrow a={[0.2, -0.3, 0.4]} b={[0.72, -0.05, 0.4]} c="#3f8a35" r={0.035} />
        <Flow path={[[-4.75, -1.3, 0.4], [-4.3, -0.95, 0.45], [-3.7, -0.7, 0.4]]} n={3} c="#64748b" r={0.07} speed={0.4} />
        <Mol kind="co2" p={[-4.9, -1.45, 0.4]} s={1.3} />
        <Flow path={[[-2.6, 0.75, 0.4], [-2.0, 1.2, 0.4], [-1.35, 1.5, 0.35]]} n={3} c="#38bdf8" r={0.07} speed={0.4} offset={0.3} />
        <Mol kind="o2" p={[-1.0, 1.62, 0.35]} s={1.3} />
        <Tag show={stage === 0} p={[2.75, -1.35, 0]} tone="emerald">Một lục lạp phóng to, cắt bỏ nửa trên</Tag>
      </Damp>

      {/* Cảnh 1: pha sáng */}
      <Damp exact s={w(1)}>
        <group position={[-0.55, -0.1, 0]}><BigGranum /></group>
        <SunScene p={[-3.1, 2.2, 0]} target={[-0.7, 0.4, 0]} />
        <Tag show={stage === 1} p={[-0.55, -2.25, 0]} tone="sky">2H₂O → 4H⁺ + 4e⁻ + O₂</Tag>
        <Tag show={stage === 1} p={[2.55, 1.75, 0]} tone="amber">ATP</Tag>
        <Tag show={stage === 1} p={[2.75, -0.65, 0]} tone="slate">NADPH</Tag>
      </Damp>

      {/* Cảnh 2: Calvin trong chất nền */}
      <Damp exact s={w(2)}>
        <ChloroplastCut p={[-0.35, 0.45, -0.4]} s={1.72} rot={[0.85, 0, 0.03]} />
        <Part id="calvin">
          <group position={[-0.55, -0.5, 1.25]}><CalvinCycle /></group>
        </Part>
        <Part id="atp_nadph">
          <Mol kind="atp" p={[-2.95, -1.35, 0.6]} s={1.6} />
          <Mol kind="nadph" p={[-2.2, -1.85, 0.6]} s={1.6} />
          {/* ATP + NADPH cấp cho cung khử APG -> G3P */}
          <Flow path={[[-2.6, -1.3, 0.7], [-1.35, -1.75, 1.0], [-0.15, -1.42, 1.25]]} n={3} c="#fbbf24" r={0.065} speed={0.45} />
          <Flow path={[[-1.95, -1.9, 0.7], [-1.0, -2.0, 1.0], [0.05, -1.55, 1.25]]} n={3} c="#a78bfa" r={0.065} speed={0.45} offset={0.4} />
        </Part>
        {/* CO2 vào đúng nút RuBP ở đỉnh chu trình */}
        <Flow path={[[2.85, 1.55, 0.6], [1.5, 1.15, 0.95], [0.1, 0.72, 1.2], [-0.62, 0.52, 1.25]]} n={4} c="#64748b" r={0.07} speed={0.4} />
        <Arrow a={[0.35, 0.85, 1.15]} b={[-0.5, 0.58, 1.25]} c="#64748b" r={0.045} />
        <Mol kind="co2" p={[3.05, 1.7, 0.5]} s={1.5} />
        <Mol kind="glucose" p={[2.55, -1.5, 0.6]} s={1.9} />
        {/* G3P ra tạo glucose */}
        <Flow path={[[-0.9, -1.45, 1.2], [0.7, -1.75, 0.9], [2.15, -1.55, 0.65]]} n={3} c="#fbbf24" r={0.07} speed={0.4} offset={0.3} />
        <Tag show={stage === 2} p={[2.55, -2.25, 0]} tone="amber">Glucose → tinh bột</Tag>
      </Damp>

      {/* Cảnh 3: C3 / C4 / CAM */}
      <Damp exact s={w(3)}>
        <Part id="c3">
          <LeafSlab kind="c3" p={[-3.65, -0.3, 0]} s={0.98} rot={[0.1, 0.2, 0]} /><LeafReal p={[-4.7, 1.25, -0.3]} rot={[0.1, -0.2, 0.1]} s={0.62} len={1.9} wid={0.95} variant={1} />
          <Mol kind="co2" p={[-4.75, 2.25, 0.4]} s={1.1} />
          <Arrow a={[-4.55, 2.0, 0.4]} b={[-4.2, 1.55, 0.4]} c="#64748b" r={0.03} />
          <Tag show={stage === 3} p={[-3.65, -1.75, 0]} tone="emerald">C3: mô giậu cố định CO₂, tạo chất 3C</Tag>
        </Part>
        <Part id="c4">
          {/* lá ngô dài hẹp gân song song cong phía trên + mặt cắt Kranz:
              vòng mô giậu ngoài, vòng bao bó mạch trong, bó mạch giữa,
              các tế bào không xuyên nhau */}
          <CornLeaf p={[-1.75, 1.45, -0.45]} rot={[0.08, -0.12, -0.12]} s={0.95} />
          <LeafSlab kind="c4" p={[-0.4, -0.3, 0]} s={0.98} rot={[0.1, 0.04, 0]} w={2.5} />
          {/* hợp chất 4C từ mô giậu chuyển vào bao bó mạch (hướng vào trong) */}
          <Arrow a={[-0.4, 0.62, 0.55]} b={[-0.4, 0.02, 0.55]} c="#ea580c" r={0.03} />
          <Tag show={stage === 3} p={[-1.35, 0.85, 0.4]} tone="amber">Mô giậu: chất 4C</Tag>
          <Tag show={stage === 3} p={[0.65, 0.85, 0.4]} tone="amber">Bao bó mạch: Calvin</Tag>
          <Tag show={stage === 3} p={[-0.4, -1.75, 0]} tone="amber">C4 (ngô): cố định CO₂ hai lần</Tag>
        </Part>
        <Part id="cam">
          <group position={[2.9, -0.15, 0]}><Cactus /></group>
          <MoonCrater p={[4.75, 1.85, -0.1]} scale={0.7} rot={[0.4, 0.3, 0]} />
          {/* đêm: khí khổng mở (khe hở rõ) */}
          <StomaReal p={[4.75, 0.75, 0.45]} s={0.2} open={1} />
          <Tag show={stage === 3} p={[4.7, 1.28, 0]} tone="slate">Đêm: mở khí khổng</Tag>
          <SunGlow p={[4.75, -0.2, 0]} scale={0.34} photons={false} />
          {/* ngày: khí khổng đóng khít */}
          <StomaReal p={[4.75, -0.95, 0.45]} s={0.2} open={0} />
          <Tag show={stage === 3} p={[4.7, -1.42, 0]} tone="amber">Ngày: đóng khí khổng</Tag>
          <Tag show={stage === 3} p={[2.9, -1.85, 0]} tone="emerald">CAM · tiết kiệm nước</Tag>
        </Part>
      </Damp>

      <Label id="leaf" p={[-2.4, 2.6, 0]} anchor={[-3.0, 0.6, 0.3]} />
      <Label id="chloroplast" p={[kf(t, [2.9, 5.5, 2.6, 5.5]), kf(t, [2.2, 1.95, 2.6, 1.95]), 0]} anchor={[kf(t, [3.0, 5.5, 1.3, 5.5]), kf(t, [0.75, 1.05, 1.35, 1.05]), 0.3]} />
      <Label id="sunlight" p={[-3.35, 3.15, 0]} anchor={[-3.35, 2.6, 0]} onlySelected />
      <Label id="thylakoid" onlySelected={stage !== 1} p={[kf(t, [3.3, -3.35, -3.35, 5.5]), kf(t, [-0.95, 0.5, -0.95, 0]), 0.4]} anchor={[kf(t, [2.45, -1.75, -1.85, 5.5]), kf(t, [-0.35, 0.55, -0.35, 0]), 0.4]} />
      <Label id="photolysis" p={[-2.75, -1.85, 0.5]} anchor={[-1.35, -1.5, 0.5]} />
      <Label id="atp_nadph" p={[kf(t, [5.5, 4.45, -3.35, 5.5]), kf(t, [0, 0.55, -0.35, 0]), 0.5]} anchor={[kf(t, [5.5, 2.65, -2.95, 5.5]), kf(t, [0, 0.55, -1.15, 0]), 0.5]} />
      <Label id="stroma" p={[3.35, 0.3, 0.6]} anchor={[1.9, 0.6, 0.6]} onlySelected />
      <Label id="calvin" p={[-0.55, -2.55, 1.2]} anchor={[-0.8, -1.6, 1.25]} />
      <Label id="c3" p={[-3.0, 1.95, 0]} anchor={[-3.4, 0.5, 0.3]} />
      <Label id="c4" p={[0.35, 2.3, 0]} anchor={[-0.2, 1.3, 0]} />
      <Label id="cam" p={[2.9, 2.25, 0]} anchor={[2.9, 1.15, 0.3]} />
      {stage === 0 && <Tag p={[-4.75, -2.1, 0]} tone="slate">CO₂ vào</Tag>}
      {stage === 0 && <Tag p={[-0.35, 2.15, 0]} tone="sky">O₂ ra</Tag>}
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
