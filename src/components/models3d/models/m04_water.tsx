import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ModelDef, Part, Label, M, Ball, Rod, Damp, Tag, Spin, Tube, kf, kfV3, clamp01, smootherstep, organic } from '../engine';

type V3 = [number, number, number];
/** Hướng O→H: góc H–O–H = 104,5° (nửa góc 52,25° so với trục phân giác hướng xuống) */
const HD: [number, number] = [Math.sin((52.25 * Math.PI) / 180), -Math.cos((52.25 * Math.PI) / 180)];
const BOND = 1.05;
const HX = HD[0] * BOND, HY = HD[1] * BOND;

const parts: ModelDef['parts'] = [
  { id: 'oxygen', nameVi: 'Nguyên tử oxygen', nameEn: 'Oxygen atom', ipa: '/ˈɒksɪdʒən ˈætəm/', color: '#b84a39', stages: [0, 1], descVi: 'Hút electron mạnh hơn hydrogen nên các electron trong liên kết lệch về phía oxygen → phía oxygen tích điện âm (δ–).', descEn: 'Oxygen pulls electrons more strongly than hydrogen, so the oxygen end is slightly negative (δ–).' },
  { id: 'hydrogen', nameVi: 'Nguyên tử hydrogen', nameEn: 'Hydrogen atom', ipa: '/ˈhaɪdrədʒən ˈætəm/', color: '#d8d2c4', stages: [0, 1], descVi: 'Mỗi phân tử nước có 2 nguyên tử H; phía các nguyên tử hydrogen tích điện dương (δ+).', descEn: 'Each water molecule has two hydrogen atoms; the hydrogen end is slightly positive (δ+).' },
  { id: 'covalent', nameVi: 'Liên kết cộng hoá trị', nameEn: 'Covalent bond', ipa: '/kəʊˈveɪlənt bɒnd/', color: '#8a8f98', stages: [0, 3], descVi: 'Trong phân tử nước, 1 nguyên tử O liên kết với 2 nguyên tử H bằng hai liên kết cộng hoá trị. Carbon tạo được 4 liên kết cộng hoá trị.', descEn: 'In water, one O atom is joined to two H atoms by two covalent bonds. Carbon can form four covalent bonds.' },
  { id: 'polarity', nameVi: 'Tính phân cực (δ+ / δ–)', nameEn: 'Polarity', ipa: '/pəˈlærəti/', color: '#c98a2d', stages: [0], descVi: 'Phân tử nước là phân tử phân cực, giống như thanh nam châm: một đầu δ–, một đầu δ+. Nhờ phân cực, nước hoà tan được nhiều chất.', descEn: 'Water is a polar molecule like a tiny magnet; this lets it dissolve many substances.' },
  { id: 'hbond', nameVi: 'Liên kết hydrogen', nameEn: 'Hydrogen bond', ipa: '/ˈhaɪdrədʒən bɒnd/', color: '#4a9ec4', stages: [1, 2], descVi: 'Lực hút giữa các phần mang điện trái dấu của các phân tử; một phân tử nước có thể hình thành tối đa 4 liên kết hydrogen.', descEn: 'The attraction between opposite charges of molecules; one water molecule can form up to four hydrogen bonds.' },
  { id: 'ice', nameVi: 'Nước đá', nameEn: 'Ice', ipa: '/aɪs/', color: '#8fc6dd', stages: [2], descVi: 'Các phân tử nước liên kết hydrogen bền thành mạng lưới, khoảng cách giữa các phân tử xa hơn so với nước lỏng.', descEn: 'Molecules are held in a lattice by stable hydrogen bonds and are farther apart than in liquid water.' },
  { id: 'liquid', nameVi: 'Nước lỏng', nameEn: 'Liquid water', ipa: '/ˈlɪkwɪd ˈwɔːtə/', color: '#2f7f96', stages: [2], descVi: 'Liên kết hydrogen liên tục hình thành và bị phá vỡ; các phân tử ở gần nhau hơn.', descEn: 'Hydrogen bonds constantly form and break; molecules are closer together.' },
  { id: 'carbon', nameVi: 'Nguyên tử carbon', nameEn: 'Carbon atom', ipa: '/ˈkɑːbən ˈætəm/', color: '#3f4756', stages: [3], descVi: 'Có 4 electron hoá trị ở vòng ngoài nên tạo được bốn liên kết cộng hoá trị, hình thành bộ khung carbon đa dạng.', descEn: 'It has four outer electrons, so it forms four covalent bonds and builds varied carbon skeletons.' },
  { id: 'chain', nameVi: 'Mạch thẳng', nameEn: 'Straight chain', ipa: '/streɪt tʃeɪn/', color: '#7a6fc4', stages: [3], descVi: 'Bộ khung hydrocarbon dạng mạch thẳng.', descEn: 'A straight hydrocarbon skeleton.' },
  { id: 'branch', nameVi: 'Mạch nhánh', nameEn: 'Branched chain', ipa: '/brɑːntʃt tʃeɪn/', color: '#c46a96', stages: [3], descVi: 'Bộ khung carbon phân nhánh.', descEn: 'A branched carbon skeleton.' },
  { id: 'ring', nameVi: 'Mạch vòng', nameEn: 'Ring', ipa: '/rɪŋ/', color: '#4c9a6e', stages: [3], descVi: 'Bộ khung carbon dạng vòng; khung hydrocarbon liên kết nhóm chức tạo carbohydrate, lipid, protein, nucleic acid.', descEn: 'A ring of carbon atoms; with functional groups, skeletons form carbohydrates, lipids, proteins and nucleic acids.' },
];

/**
 * Bài 4 – Nước & carbon (tinh chỉnh cụm 3): phân tử H2O lớn lấp khung,
 * O đỏ trầm / H trắng ngà bề mặt mờ vân thật (không bóng nhựa, không vòng
 * electron icon), cung góc 104,5° ngoài mặt O; mạng liên kết hydrogen
 * O–H···O đúng hướng (H của phân tử này chỉ thẳng vào O phân tử kia);
 * nước đá mạng lục giác 2 lớp có chiều sâu, nước lỏng trôi dao động nhỏ
 * không đâm xuyên, liên kết đứt–nối mờ dần; khung carbon dày, đủ H.
 */

const OrgBall: React.FC<{ p?: V3; r?: number; c: string; o?: number; rough?: number }> =
  ({ p = [0, 0, 0], r = 0.4, c, o, rough }) => {
    const geo = useMemo(() => organic(new THREE.SphereGeometry(r, 40, 30), r * 0.018, 2.6), [r]);
    return (
      <mesh position={p} geometry={geo}>
        <M c={c} o={o} r={rough ?? 0.88} />
      </mesh>
    );
  };

/** Một phân tử nước: O đỏ trầm, H trắng ngà, góc H–O–H đúng 104,5° */
const Water: React.FC<{ p?: V3; rot?: V3; tagged?: boolean; s?: number; o?: number }> =
  ({ p = [0, 0, 0], rot = [0, 0, 0], tagged, s = 1, o }) => {
    const body = <OrgBall r={0.62} c="#b04a38" o={o} rough={0.85} />;
    const hs = (
      <>
        <OrgBall p={[HX, HY, 0]} r={0.38} c="#f0eadc" o={o} rough={0.9} />
        <OrgBall p={[-HX, HY, 0]} r={0.38} c="#f0eadc" o={o} rough={0.9} />
      </>
    );
    const bonds = (
      <>
        <Rod a={[HD[0] * 0.3, HD[1] * 0.3, 0]} b={[HX, HY, 0]} r={0.088} c="#8f979e" o={o} />
        <Rod a={[-HD[0] * 0.3, HD[1] * 0.3, 0]} b={[-HX, HY, 0]} r={0.088} c="#8f979e" o={o} />
      </>
    );
    return (
      <group position={p} rotation={rot} scale={s}>
        {tagged ? <Part id="oxygen">{body}</Part> : body}
        {tagged ? <Part id="hydrogen">{hs}</Part> : hs}
        {tagged ? <Part id="covalent">{bonds}</Part> : bonds}
      </group>
    );
  };

function rotZ(v: [number, number], rz: number): [number, number] {
  return [v[0] * Math.cos(rz) - v[1] * Math.sin(rz), v[0] * Math.sin(rz) + v[1] * Math.cos(rz)];
}
function towards(a: V3, b: V3, da: number, db: number): [V3, V3] {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = Math.hypot(d[0], d[1], d[2]);
  const u = d.map(x => x / L);
  return [[a[0] + u[0] * da, a[1] + u[1] * da, a[2] + u[2] * da], [b[0] - u[0] * db, b[1] - u[1] * db, b[2] - u[2] * db]];
}

/** 4 láng giềng quanh phân tử trung tâm (s=0,78): 2 nhận H-bond từ H trung tâm
 *  (O của chúng nằm trên đường kéo dài O–H trung tâm), 2 cho H chỉ thẳng vào O trung tâm */
const CS = 0.78;
const NEIGH = (() => {
  const out: { p: V3; rz: number; a: V3; b: V3 }[] = [];
  [1, -1].forEach(sg => {
    const h: V3 = [sg * HX * CS, HY * CS, 0];
    const p: V3 = [sg * HX * CS * 3.0, HY * CS * 3.0, 0];
    const ang = Math.atan2(p[1], p[0]);
    const rz = ang + Math.PI / 2;
    const [a, b] = towards(h, p, 0.32, 0.5);
    out.push({ p, rz, a, b });
  });
  [1, -1].forEach(sg => {
    const p: V3 = [sg * 1.22, 1.92, 0];
    const toC = Math.atan2(-p[1], -p[0]);
    const base = Math.atan2(HY, -sg * HX);
    const rz = toC - base;
    const hv = rotZ([-sg * HX * CS, HY * CS], rz);
    const hp: V3 = [p[0] + hv[0], p[1] + hv[1], 0];
    const [b, a] = towards(hp, [0, 0, 0], 0.32, 0.5);
    out.push({ p, rz, a, b });
  });
  return out;
})();

/** Liên kết hydrogen: nét đứt đoạn thẳng H···O */
const Dashes: React.FC<{ a: V3; b: V3; c?: string; o?: number }> = ({ a, b, c = '#4a9ec4', o }) => {
  const segs = useMemo(() => Array.from({ length: 5 }, (_, i) => {
    const t0 = i / 5 + 0.03, t1 = (i + 0.62) / 5;
    const lerp = (t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    return [lerp(t0), lerp(t1)] as [V3, V3];
  }), [a.join(), b.join()]);
  return <>{segs.map(([p, q], i) => <Rod key={i} a={p} b={q} r={0.036} c={c} o={o} />)}</>;
};

/** Phân tử nước lỏng trôi dao động nhỏ quanh vị trí cân bằng, quay lắc nhẹ —
 *  biên độ nhỏ hơn khoảng cách láng giềng nên không đâm xuyên nhau */
const DriftMol: React.FC<{ p: V3; rot: V3; phase: number }> = ({ p, rot, phase }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const tt = clock.getElapsedTime(), g = ref.current;
    if (!g) return;
    g.position.set(
      p[0] + Math.sin(tt * 0.55 + phase) * 0.07,
      p[1] + Math.sin(tt * 0.72 + phase * 1.7) * 0.06,
      p[2] + Math.cos(tt * 0.48 + phase) * 0.05,
    );
    g.rotation.set(
      rot[0] + Math.sin(tt * 0.4 + phase) * 0.22,
      rot[1] + Math.sin(tt * 0.3 + phase * 2.1) * 0.25,
      rot[2] + Math.cos(tt * 0.35 + phase) * 0.2,
    );
  });
  return <group ref={ref} position={p} rotation={rot}><Water s={0.42} /></group>;
};

/** Liên kết hydrogen lỏng đứt–nối: mờ dần rồi rõ lại theo nhịp (không co giãn) */
const PulseDashes: React.FC<{ a: V3; b: V3; phase: number }> = ({ a, b, phase }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const g = ref.current; if (!g) return;
    const k = 0.5 + 0.5 * Math.sin(clock.getElapsedTime() * 1.5 + phase);
    g.visible = k > 0.12;
    g.traverse(obj => {
      const mesh = obj as THREE.Mesh;
      const mat = mesh.material as THREE.MeshPhysicalMaterial | undefined;
      if (mat && 'opacity' in mat) { mat.transparent = true; mat.opacity = 0.25 + k * 0.7; }
    });
  });
  return <group ref={ref}><Dashes a={a} b={b} c="#6fb3d4" o={0.8} /></group>;
};

const Carbon: React.FC<{ p: V3 }> = ({ p }) => <OrgBall p={p} r={0.29} c="#3a414e" rough={0.85} />;
const H: React.FC<{ p: V3 }> = ({ p }) => <OrgBall p={p} r={0.15} c="#f0eadc" rough={0.9} />;

const Scene: ModelDef['Scene'] = ({ t }) => {
  const tet: V3[] = [[0.78, 0.78, 0.78], [-0.78, -0.78, 0.78], [-0.78, 0.78, -0.78], [0.78, -0.78, -0.78]];
  const hex = (cx: number, cy: number, r: number, z = 0, rot = Math.PI / 6): V3[] =>
    Array.from({ length: 6 }, (_, i) => [cx + Math.cos((i * Math.PI) / 3 + rot) * r, cy + Math.sin((i * Math.PI) / 3 + rot) * r, z]);
  const iceHex = hex(-1.8, 0, 1.3);
  // Mạng đá lục giác: mỗi phân tử xoay một H hướng thẳng về O kề (O–H···O), H còn lại hướng ra ngoài
  const iceLayer = (verts: V3[], s: number) => verts.map((p, i) => {
    const q = verts[(i + 1) % 6];
    const dir = Math.atan2(q[1] - p[1], q[0] - p[0]);
    const rz = dir - Math.atan2(HY, HX);
    const hv = rotZ([HX * s, HY * s], rz);
    const hPos: V3 = [p[0] + hv[0], p[1] + hv[1], p[2]];
    const [a, b] = towards(hPos, q, 0.2, 0.36);
    return { p, rz, a, b };
  });
  const iceMols = iceLayer(iceHex, 0.5);
  const iceBack = iceLayer(hex(-1.8, 0, 1.3, -1.05, Math.PI / 6 + Math.PI / 6), 0.45);
  const liquid: { p: V3; rot: V3 }[] = [
    { p: [1.3, 0.95, 0], rot: [0.3, 0.2, 0.6] },
    { p: [2.4, 1.1, -0.2], rot: [0.35, 0.4, 2.1] },
    { p: [3.3, 0.35, 0.15], rot: [0.2, 0.3, 3.4] },
    { p: [1.4, -0.35, 0.25], rot: [0.4, 0.25, 1.2] },
    { p: [2.5, -0.3, -0.25], rot: [0.3, 0.45, 0.4] },
    { p: [1.9, -1.3, 0.1], rot: [0.35, 0.3, 2.8] },
    { p: [3.2, -1.15, -0.1], rot: [0.25, 0.35, 5.0] },
  ];
  // Liên kết H lỏng: lấy H gần phân tử kia nhất của phân tử cho, chỉ vào O nhận
  const liquidBond = (i: number, j: number): [V3, V3] => {
    const m = liquid[i], n = liquid[j];
    const hs = [1, -1].map(sg => {
      const hv = rotZ([sg * HX * 0.42, HY * 0.42], m.rot[2]);
      return [m.p[0] + hv[0], m.p[1] + hv[1], m.p[2]] as V3;
    });
    const h = hs.reduce((best, q) =>
      Math.hypot(q[0] - n.p[0], q[1] - n.p[1]) < Math.hypot(best[0] - n.p[0], best[1] - n.p[1]) ? q : best);
    return towards(h, n.p, 0.17, 0.28);
  };
  const chain: V3[] = [[-2.95, 1.4, 0], [-2.15, 1.82, 0], [-1.35, 1.4, 0], [-0.55, 1.82, 0]];
  const branch: V3[] = [[0.75, 1.4, 0], [1.55, 1.82, 0], [2.35, 1.4, 0], [1.55, 2.66, 0]];
  const ring = hex(1.15, -1.25, 0.8);
  // Cung góc 104,5° nằm ngoài mặt O (bán kính 0,98 > r O 0,62), phía trước
  const arcPts: V3[] = Array.from({ length: 25 }, (_, i) => {
    const a = Math.atan2(HY, HX) - (i / 24) * ((104.5 * Math.PI) / 180);
    return [Math.cos(a) * 0.8, Math.sin(a) * 0.8, 0.52];
  });

  /* Timeline giữ danh tính: phân tử trung tâm lớn (mốc 0) thu nhỏ thành
     tâm mạng H-bond (mốc 1) rồi trượt thành một đỉnh mạng đá lục giác
     (mốc 2); 4 láng giềng mọc ra từ trung tâm rồi thành 4 đỉnh đá còn
     lại (+1 phân tử mới); khung carbon hiện dần lệch pha ở mốc 3. */
  const ss = (a: number, b: number) => smootherstep(clamp01((t - a) / (b - a)));
  const wPol = 1 - ss(0.15, 0.75);
  const wDash1 = ss(0.45, 0.95) * (1 - ss(1.3, 1.85));
  const wIce = ss(1.1, 1.75) * (1 - ss(2.15, 2.75));
  const wLiq = ss(1.15, 1.8) * (1 - ss(2.15, 2.75));
  const wCarbon = ss(2.1, 2.7);
  const wChain = ss(2.2, 2.8);
  const wBranch = ss(2.2, 2.8);
  const wRing = ss(2.3, 2.9);
  const transitDip = 1 - 0.3 * Math.sin(Math.PI * clamp01(t - 1)); // thu nhỏ giữa chuyển đoạn 1->2 tránh đâm xuyên
  const pivot = (w: number, px: number, py: number, dx: number, dy: number): V3 =>
    [px + dx * (1 - w), py + dy * (1 - w), 0];

  return (
    <group>
      {/* Phân tử trung tâm giữ danh tính 0 -> 1 -> 2, co mất ở mốc 3.
          Vỏ bấm chọn (Part) trong suốt nhẹ phủ đúng O/H/liên kết để nhãn
          mốc 0–1 vẫn bấm được trong lúc phân tử thành đỉnh mạng đá. */}
      <Damp exact
        to={kfV3(t, [[0, 0.45, 0], [0, 0, 0], iceHex[0], [iceHex[0][0] - 0.7, iceHex[0][1] - 0.6, 0]])}
        s={kf(t, [1.72, CS, 0.5, 0.001]) * transitDip}
        rot={[0, 0, kf(t, [0, 0, iceMols[0].rz, iceMols[0].rz])]}>
        <Water />
        <Part id="oxygen"><Ball r={0.64} c="#9e3b2c" o={0.03} seg={24} /></Part>
        <Part id="hydrogen">
          <Ball p={[HX, HY, 0]} r={0.4} c="#f0eadc" o={0.03} seg={20} />
          <Ball p={[-HX, HY, 0]} r={0.4} c="#f0eadc" o={0.03} seg={20} />
        </Part>
        <Part id="covalent">
          <Rod a={[HD[0] * 0.3, HD[1] * 0.3, 0]} b={[HX, HY, 0]} r={0.11} c="#8f979e" o={0.03} />
          <Rod a={[-HD[0] * 0.3, HD[1] * 0.3, 0]} b={[-HX, HY, 0]} r={0.11} c="#8f979e" o={0.03} />
        </Part>
        <Damp exact s={wPol}>
          <Part id="polarity">
            <Tube pts={arcPts} r={0.032} c="#c98a2d" seg={64} />
            <Rod a={[HD[0] * 0.6, HD[1] * 0.6, 0.52]} b={[HD[0] * 0.92, HD[1] * 0.92, 0.52]} r={0.024} c="#c98a2d" />
            <Rod a={[-HD[0] * 0.6, HD[1] * 0.6, 0.52]} b={[-HD[0] * 0.92, HD[1] * 0.92, 0.52]} r={0.024} c="#c98a2d" />
          </Part>
        </Damp>
      </Damp>

      {/* 4 láng giềng: mọc ra quanh trung tâm (mốc 1) -> 4 đỉnh đá (mốc 2) */}
      {NEIGH.map((n, i) => (
        <Damp key={i} exact
          to={kfV3(t, [
            [n.p[0] * 0.35, n.p[1] * 0.35, 0], n.p, iceHex[i + 1],
            [iceHex[i + 1][0] - 0.6, iceHex[i + 1][1] - 0.5, 0],
          ])}
          s={kf(t, [CS, CS, 0.5, 0.001]) * transitDip * ss(0.02 + i * 0.07, 0.75 + i * 0.07)}
          rot={[0, 0, kf(t, [n.rz, n.rz, iceMols[i + 1].rz, iceMols[i + 1].rz])]}>
          <Water />
        </Damp>
      ))}
      {/* Đỉnh đá thứ 6 hiện dần */}
      <Damp exact to={iceHex[5]} s={0.5 * ss(1.5, 2.0) * (1 - ss(2.35, 2.95))}
        rot={[0, 0, iceMols[5].rz]}>
        <Water />
      </Damp>
      <Part id="hbond">
        <Damp exact s={wDash1}>
          {NEIGH.map((n, i) => <Dashes key={i} a={n.a} b={n.b} />)}
        </Damp>
      </Part>

      {/* Mốc 2: mạng đá lục giác 2 lớp + nước lỏng trôi, trượt vào từ hai phía */}
      <Damp exact s={wIce} to={[-1.6 * (1 - wIce), 0, 0]}>
        <Part id="ice">
          {iceBack.map((m, i) => (
            <group key={i} position={m.p} rotation={[0, 0, m.rz]}>
              <Water s={0.45} o={0.34} />
            </group>
          ))}
        </Part>
        <Part id="hbond">
          {iceMols.map((m, i) => <Dashes key={i} a={m.a} b={m.b} />)}
          {iceBack.map((m, i) => <Dashes key={`b${i}`} a={m.a} b={m.b} o={0.4} />)}
        </Part>
      </Damp>
      <Damp exact s={wLiq} to={[2.2 * (1 - wLiq), 0, 0]}>
        <Part id="liquid">
          {liquid.map((m, i) => <DriftMol key={i} p={m.p} rot={m.rot} phase={i * 1.37} />)}
        </Part>
        <Part id="hbond">
          {([[0, 1], [1, 2], [3, 4], [4, 6], [0, 3], [1, 4]] as [number, number][]).map(([i, j], k) => {
            const [a, b] = liquidBond(i, j);
            return <PulseDashes key={k} phase={k * 1.9} a={a} b={b} />;
          })}
        </Part>
      </Damp>

      {/* Mốc 3: carbon + khung mạch thẳng/nhánh/vòng hiện dần lệch pha */}
      <Damp exact s={wCarbon} to={pivot(wCarbon, -2.2, -1.2, -1.4, -0.9)}>
        <group>
          <Part id="carbon">
            <Spin speed={0.45}>
              <Carbon p={[0, 0, 0]} />
              {tet.map((q, i) => (
                <group key={i}>
                  <Rod a={[0, 0, 0]} b={q} r={0.062} c="#8f979e" />
                  <H p={q} />
                </group>
              ))}
            </Spin>
          </Part>
        </group>
      </Damp>
      <Damp exact s={wChain} to={pivot(wChain, -1.75, 1.6, -1.8, 0.9)}>
        <group position={[1.75, -1.6, 0]}>
          <Part id="chain">
            {chain.map((p, i) => {
              const hy = i % 2 === 0 ? -0.52 : 0.52;
              return (
                <group key={i}>
                  <Carbon p={p} />
                  <Rod a={p} b={[p[0], p[1] + hy, p[2]]} r={0.045} c="#8f979e" />
                  <H p={[p[0], p[1] + hy * 1.12, p[2]]} />
                  {i < chain.length - 1 && <Rod a={p} b={chain[i + 1]} r={0.072} c="#6a5fb0" />}
                </group>
              );
            })}
          </Part>
        </group>
      </Damp>
      <Damp exact s={wBranch} to={pivot(wBranch, 1.55, 1.8, 1.8, 0.9)}>
        <group position={[-1.55, -1.8, 0]}>
          <Part id="branch">
            {branch.map((p, i) => <Carbon key={i} p={p} />)}
            <Rod a={branch[0]} b={branch[1]} r={0.072} c="#b85a84" />
            <Rod a={branch[1]} b={branch[2]} r={0.072} c="#b85a84" />
            <Rod a={branch[1]} b={branch[3]} r={0.072} c="#b85a84" />
            {([[branch[0], -0.55, -0.3], [branch[2], 0.55, -0.3], [branch[3], 0, 0.58]] as [V3, number, number][]).map(([p, dx, dy], i) => (
              <group key={i}>
                <Rod a={p} b={[p[0] + dx, p[1] + dy, p[2]]} r={0.045} c="#8f979e" />
                <H p={[p[0] + dx * 1.12, p[1] + dy * 1.12, p[2]]} />
              </group>
            ))}
          </Part>
        </group>
      </Damp>
      <Damp exact s={wRing} to={pivot(wRing, 1.15, -1.25, 0.6, -1.6)}>
        <group position={[-1.15, 1.25, 0]}>
          <Part id="ring">
            {ring.map((p, i) => {
              const dx = p[0] - 1.15, dy = p[1] + 1.25;
              const L = Math.hypot(dx, dy);
              const hp: V3 = [p[0] + (dx / L) * 0.58, p[1] + (dy / L) * 0.58, p[2]];
              return (
                <group key={i}>
                  <Carbon p={p} />
                  <Rod a={p} b={ring[(i + 1) % 6]} r={0.072} c="#41875c" />
                  <Rod a={p} b={hp} r={0.045} c="#8f979e" />
                  <H p={hp} />
                </group>
              );
            })}
          </Part>
        </group>
      </Damp>

      <Tag show={t < 0.6} p={[0, 2.3, 0.4]} tone="rose">δ– phía oxygen</Tag>
      <Tag show={t < 0.6} p={[0, -1.95, 0.4]} tone="amber">Góc H–O–H ≈ 104,5° · δ+ phía hydrogen</Tag>
      <Tag show={t > 0.55 && t < 1.45} p={[0, -2.6, 0]} tone="amber">Tối đa 4 liên kết hydrogen · up to 4 H-bonds</Tag>
      <Tag show={t > 1.45 && t < 2.45} p={[-1.8, 2.3, 0]} tone="sky">Mạng lục giác – phân tử xa nhau</Tag>
      <Tag show={t > 1.45 && t < 2.45} p={[2.45, 2.25, 0]} tone="sky">Trôi tự do – liên kết đứt/nối</Tag>

      {/* Nhãn bám cấu trúc theo t, lệch pha tránh chồng khi chuyển mốc */}
      <Label id="oxygen"
        p={kfV3(t, [[2.35, 1.55, 0], [2.7, 1.35, 0], [-0.7, 2.9, 0], [-0.7, 3.8, 0]])}
        anchor={kfV3(t, [[0.85, 1.15, 0.3], [0.42, 0.38, 0.3], [-0.92, 1.05, 0.3], [-1.4, 0.6, 0.3]])} />
      <Label id="hydrogen"
        p={kfV3(t, [[2.85, -1.15, 0], [2.85, -0.45, 0.3], [0.35, -2.75, 0.3], [0.35, -3.7, 0.3]])}
        anchor={kfV3(t, [[1.75, -0.5, 0.3], [0.8, -0.55, 0.3], [-0.55, 0.55, 0.3], [-1.2, 0.1, 0.3]])} />
      <Label id="covalent"
        p={kfV3(t, [[-2.45, -0.5, 0], [-2.95, 0.65, 0], [-3.7, 1.5, 0], [-2.2, -0.15, 0]])}
        anchor={kfV3(t, [[-1.05, -0.15, 0.3], [-0.55, -0.32, 0.3], [-1.1, 0.8, 0.3], [-2.2, -0.85, 0.3]])} onlySelected />
      <Label id="polarity"
        p={kfV3(t, [[-2.5, 1.5, 0], [-3.5, 2.3, 0], [-3.5, 3.3, 0], [-3.5, 3.3, 0]])}
        anchor={kfV3(t, [[-0.7, 1.35, 0.3], [-0.45, 0.6, 0.3], [-1.0, 1.2, 0.3], [-1.0, 1.2, 0.3]])} onlySelected />
      <Label id="hbond"
        p={kfV3(t, [[-3.8, -2.8, 0.3], [-3.15, -0.5, 0.3], [-1.8, -2.6, 0.2], [-3.8, -3.3, 0.2]])}
        anchor={kfV3(t, [[-2.3, -1.9, 0.3], [-1.45, -1.05, 0.3], [-1.35, -1.15, 0.2], [-2.4, -1.9, 0.2]])} />
      <Label id="ice"
        p={kfV3(t, [[-4.5, -2.7, 0], [-4.3, -2.5, 0], [-3.1, -1.95, 0], [-4.7, -2.9, 0]])}
        anchor={kfV3(t, [[-3.7, -1.7, 0.2], [-3.5, -1.5, 0.2], [-2.85, -0.8, 0.2], [-3.8, -1.8, 0.2]])} />
      <Label id="liquid"
        p={kfV3(t, [[4.7, -3.1, 0], [4.5, -2.9, 0], [3.4, -2.2, 0], [4.8, -3.3, 0]])}
        anchor={kfV3(t, [[4.1, -2.1, 0.2], [4.0, -2.0, 0.2], [3.2, -1.3, 0.2], [4.1, -2.2, 0.2]])} />
      <Label id="carbon"
        p={kfV3(t, [[-2.2, -3.5, 0], [-2.2, -3.3, 0], [-2.2, -3.1, 0], [-2.2, 0.15, 0]])}
        anchor={kfV3(t, [[-2.2, -2.9, 0.3], [-2.2, -2.8, 0.3], [-2.2, -2.5, 0.3], [-2.2, -0.8, 0.3]])} />
      <Label id="chain"
        p={kfV3(t, [[-1.75, 3.15, 0], [-1.75, 3.0, 0], [-1.75, 2.85, 0], [-1.75, 2.65, 0]])}
        anchor={kfV3(t, [[-1.75, 3.1, 0.2], [-1.75, 3.0, 0.2], [-1.75, 2.8, 0.2], [-1.75, 1.95, 0.2]])} />
      <Label id="branch"
        p={kfV3(t, [[3.7, 3.2, 0], [3.6, 3.1, 0], [3.5, 2.95, 0], [3.0, 2.35, 0]])}
        anchor={kfV3(t, [[3.3, 2.7, 0.2], [3.2, 2.6, 0.2], [3.1, 2.5, 0.2], [2.35, 1.7, 0.2]])} />
      <Label id="ring"
        p={kfV3(t, [[3.5, -3.3, 0], [3.4, -3.2, 0], [3.3, -3.0, 0], [2.7, -1.25, 0]])}
        anchor={kfV3(t, [[2.9, -2.7, 0.2], [2.8, -2.6, 0.2], [2.7, -2.4, 0.2], [1.95, -1.25, 0.2]])} />
    </group>
  );
};

const def: ModelDef = {
  id: 'm04_water',
  titleVi: 'Phân tử nước và vai trò của carbon',
  titleEn: 'The water molecule and the role of carbon',
  source: 'SGK Sinh học 10 KNTT – Bài 4, tr. 23–27',
  parts,
  stages: [
    { titleVi: 'Cấu trúc phân tử nước', titleEn: 'Structure of a water molecule', descVi: 'Một nguyên tử O liên kết với 2 nguyên tử H bằng hai liên kết cộng hoá trị, góc H–O–H khoảng 104,5°; phía O tích điện âm (δ–), phía H tích điện dương (δ+) → phân tử phân cực.', descEn: 'One O atom bonds covalently to two H atoms at about 104.5°; the O end is δ– and the H end is δ+, so water is polar.' },
    { titleVi: 'Liên kết hydrogen giữa các phân tử nước', titleEn: 'Hydrogen bonds between water molecules', descVi: 'Lực hút giữa các phần mang điện trái dấu tạo liên kết hydrogen; một phân tử nước tạo tối đa 4 liên kết → sức căng bề mặt, nhiệt dung đặc trưng cao, nhiệt bay hơi cao.', descEn: 'Opposite charges attract to form hydrogen bonds (up to four per molecule), giving surface tension and high specific heat.' },
    { titleVi: 'Nước đá và nước lỏng', titleEn: 'Ice and liquid water', descVi: 'Trong nước đá các phân tử liên kết hydrogen bền thành mạng lục giác, khoảng cách xa hơn; trong nước lỏng liên kết liên tục đứt–nối, các phân tử gần nhau hơn.', descEn: 'In ice, molecules form a hexagonal lattice and are farther apart; in liquid water bonds break and reform as molecules drift.' },
    { titleVi: 'Carbon và bộ khung carbon', titleEn: 'Carbon and carbon skeletons', descVi: 'Carbon có 4 electron hoá trị, tạo 4 liên kết cộng hoá trị → khung carbon mạch thẳng, mạch nhánh, mạch vòng, nền tảng của các hợp chất hữu cơ.', descEn: 'Carbon forms four covalent bonds, building straight, branched and ring skeletons – the basis of organic compounds.' },
  ],
  Scene,
  camera: [0, 0.5, 8.8],
  timeline: true,
  sceneCuts: [2], // chuyển cảnh sạch, không morph: nước → bộ khung carbon là cảnh khác nhau; cấu trúc nước→liên kết H→nước đá/nước lỏng là cùng phân tử nước biến đổi
  autoRotate: false,
  theme: 'daylight',
};
export default def;
