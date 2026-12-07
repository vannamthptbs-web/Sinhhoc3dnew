import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ModelDef, Part, Label, M, Ball, Rod, Damp, Tag, Spin, Tube, kf, kfV3, clamp01, smootherstep } from '../engine';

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

/** Một phân tử nước lớn, chất liệu trầm vân (engine), góc H–O–H đúng 104,5° */
const Water: React.FC<{ p?: V3; rot?: V3; tagged?: boolean; s?: number; lone?: boolean; loneS?: number }> =
  ({ p = [0, 0, 0], rot = [0, 0, 0], tagged, s = 1, lone, loneS = 1 }) => {
    const body = (
      <>
        <Ball r={0.6} c="#a8402f" seg={56} />
        {lone && loneS > 0.02 && (
          <group scale={loneS}>
            {/* Hai cặp electron không liên kết phía δ– (thuỳ mềm, không phải quỹ đạo) */}
            <Ball p={[-0.3, 0.47, 0.16]} r={0.17} c="#7fb3c9" o={0.42} s={[1, 1.25, 0.7]} />
            <Ball p={[0.3, 0.47, 0.16]} r={0.17} c="#7fb3c9" o={0.42} s={[1, 1.25, 0.7]} />
          </group>
        )}
      </>
    );
    const hs = (
      <>
        <Ball p={[HX, HY, 0]} r={0.37} c="#ece7dd" seg={44} />
        <Ball p={[-HX, HY, 0]} r={0.37} c="#ece7dd" seg={44} />
      </>
    );
    const bonds = (
      <>
        <Rod a={[HD[0] * 0.35, HD[1] * 0.35, 0]} b={[HX, HY, 0]} r={0.095} c="#8a8f98" />
        <Rod a={[-HD[0] * 0.35, HD[1] * 0.35, 0]} b={[-HX, HY, 0]} r={0.095} c="#8a8f98" />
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

/** 4 láng giềng quanh phân tử trung tâm (s=0,82): 2 nhận H-bond từ H trung tâm, 2 cho H vào O trung tâm */
const CS = 0.82;
const NEIGH = (() => {
  const out: { p: V3; rz: number; a: V3; b: V3 }[] = [];
  [1, -1].forEach(sg => {
    const h: V3 = [sg * HX * CS, HY * CS, 0];
    const p: V3 = [sg * HX * CS * 3.15, HY * CS * 3.15, 0];
    const ang = Math.atan2(p[1], p[0]);
    const rz = ang + Math.PI / 2;
    const [a, b] = towards(h, p, 0.34, 0.52);
    out.push({ p, rz, a, b });
  });
  [1, -1].forEach(sg => {
    const p: V3 = [sg * 1.35, 2.15, 0];
    const toC = Math.atan2(-p[1], -p[0]);
    const base = Math.atan2(HY, -sg * HX);
    const rz = toC - base;
    const hv = rotZ([-sg * HX * CS, HY * CS], rz);
    const hp: V3 = [p[0] + hv[0], p[1] + hv[1], 0];
    const [b, a] = towards(hp, [0, 0, 0], 0.34, 0.52);
    out.push({ p, rz, a, b });
  });
  return out;
})();

/** Liên kết hydrogen: nét đứt đoạn thẳng H···O */
const Dashes: React.FC<{ a: V3; b: V3; c?: string }> = ({ a, b, c = '#4a9ec4' }) => {
  const segs = useMemo(() => Array.from({ length: 5 }, (_, i) => {
    const t0 = i / 5 + 0.03, t1 = (i + 0.62) / 5;
    const lerp = (t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    return [lerp(t0), lerp(t1)] as [V3, V3];
  }), [a.join(), b.join()]);
  return <>{segs.map(([p, q], i) => <Rod key={i} a={p} b={q} r={0.032} c={c} />)}</>;
};

/** Phân tử nước lỏng trôi + quay nhẹ, không đâm xuyên láng giềng */
const DriftMol: React.FC<{ p: V3; rot: V3; phase: number }> = ({ p, rot, phase }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime(), g = ref.current;
    if (!g) return;
    g.position.set(
      p[0] + Math.sin(t * 0.55 + phase) * 0.12,
      p[1] + Math.sin(t * 0.72 + phase * 1.7) * 0.1,
      p[2] + Math.cos(t * 0.48 + phase) * 0.08,
    );
    g.rotation.set(rot[0] + Math.sin(t * 0.4 + phase) * 0.4, rot[1] + t * 0.14, rot[2] + Math.cos(t * 0.35 + phase) * 0.35);
  });
  return <group ref={ref} position={p} rotation={rot}><Water s={0.52} /></group>;
};

/** Liên kết hydrogen lỏng đứt–nối theo nhịp */
const PulseDashes: React.FC<{ a: V3; b: V3; phase: number }> = ({ a, b, phase }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const g = ref.current; if (!g) return;
    const k = 0.5 + 0.5 * Math.sin(clock.getElapsedTime() * 1.5 + phase);
    g.scale.setScalar(0.5 + k * 0.5);
    g.visible = k > 0.15;
  });
  const mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  return (
    <group position={mid}><group ref={ref} position={[-mid[0], -mid[1], -mid[2]]}>
      <Dashes a={a} b={b} c="#6fb3d4" />
    </group></group>
  );
};

const Carbon: React.FC<{ p: V3 }> = ({ p }) => <Ball p={p} r={0.26} c="#3f4756" seg={44} />;
const H: React.FC<{ p: V3 }> = ({ p }) => <Ball p={p} r={0.14} c="#ece7dd" seg={28} />;

const Scene: ModelDef['Scene'] = ({ t }) => {
  const tet: V3[] = [[0.68, 0.68, 0.68], [-0.68, -0.68, 0.68], [-0.68, 0.68, -0.68], [0.68, -0.68, -0.68]];
  const hex = (cx: number, cy: number, r: number): V3[] =>
    Array.from({ length: 6 }, (_, i) => [cx + Math.cos((i * Math.PI) / 3 + Math.PI / 6) * r, cy + Math.sin((i * Math.PI) / 3 + Math.PI / 6) * r, 0]);
  const iceHex = hex(-2.35, 0.05, 1.5);
  // Mạng đá lục giác: mỗi phân tử xoay một H hướng thẳng về O kề (O–H···O), H còn lại hướng ra ngoài
  const iceMols = iceHex.map((p, i) => {
    const q = iceHex[(i + 1) % 6];
    const dir = Math.atan2(q[1] - p[1], q[0] - p[0]);
    const rz = dir - Math.atan2(HY, HX);
    const hv = rotZ([HX * 0.55, HY * 0.55], rz);
    const hPos: V3 = [p[0] + hv[0], p[1] + hv[1], 0];
    const [a, b] = towards(hPos, q, 0.22, 0.36);
    return { p, rz, a, b };
  });
  const liquid: { p: V3; rot: V3 }[] = [
    { p: [1.5, 0.95, 0], rot: [0.4, 0.2, 0.6] },
    { p: [2.6, 1.05, -0.2], rot: [1.2, 0.5, 2.1] },
    { p: [3.5, 0.25, 0.15], rot: [0.2, 1.1, 3.4] },
    { p: [1.65, -0.25, 0.25], rot: [2.0, 0.3, 1.2] },
    { p: [2.75, -0.35, -0.25], rot: [0.9, 2.2, 0.4] },
    { p: [2.15, -1.3, 0.1], rot: [1.6, 0.8, 2.8] },
    { p: [3.4, -1.15, -0.1], rot: [0.5, 1.7, 5.0] },
  ];
  const chain: V3[] = [[-2.9, 1.35, 0], [-2.15, 1.75, 0], [-1.4, 1.35, 0], [-0.65, 1.75, 0]];
  const branch: V3[] = [[0.7, 1.35, 0], [1.45, 1.75, 0], [2.2, 1.35, 0], [1.45, 2.55, 0]];
  const ring = hex(1.0, -1.25, 0.72);
  // Cung góc 104,5° nằm ngoài mặt O (bán kính 1,02 > r O), phía trước nhẹ
  const arcPts: V3[] = Array.from({ length: 25 }, (_, i) => {
    const a = Math.atan2(HY, HX) - (i / 24) * ((104.5 * Math.PI) / 180);
    return [Math.cos(a) * 0.78, Math.sin(a) * 0.78, 0.3];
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
  const pivot = (w: number, px: number, py: number, dx: number, dy: number): V3 =>
    [px + dx * (1 - w), py + dy * (1 - w), 0];

  return (
    <group>
      {/* Phân tử trung tâm giữ danh tính 0 -> 1 -> 2, co mất ở mốc 3.
          Vỏ bấm chọn (Part) trong suốt nhẹ phủ đúng O/H/liên kết để nhãn
          mốc 0–1 vẫn bấm được trong lúc phân tử thành đỉnh mạng đá. */}
      <Damp exact
        to={kfV3(t, [[0, 0.35, 0], [0, 0, 0], iceHex[0], [iceHex[0][0] - 0.7, iceHex[0][1] - 0.6, 0]])}
        s={kf(t, [1.55, CS, 0.55, 0.001])}
        rot={[0, 0, kf(t, [0, 0, iceMols[0].rz, iceMols[0].rz])]}>
        <Water lone loneS={1 - ss(1.15, 1.75)} />
        <Part id="oxygen"><Ball r={0.62} c="#a8402f" o={0.03} seg={24} /></Part>
        <Part id="hydrogen">
          <Ball p={[HX, HY, 0]} r={0.39} c="#ece7dd" o={0.03} seg={20} />
          <Ball p={[-HX, HY, 0]} r={0.39} c="#ece7dd" o={0.03} seg={20} />
        </Part>
        <Part id="covalent">
          <Rod a={[HD[0] * 0.35, HD[1] * 0.35, 0]} b={[HX, HY, 0]} r={0.11} c="#8a8f98" o={0.03} />
          <Rod a={[-HD[0] * 0.35, HD[1] * 0.35, 0]} b={[-HX, HY, 0]} r={0.11} c="#8a8f98" o={0.03} />
        </Part>
        <Damp exact s={wPol}>
          <Part id="polarity">
            <Tube pts={arcPts} r={0.03} c="#c98a2d" seg={64} />
            <Rod a={[HD[0] * 0.62, HD[1] * 0.62, 0.3]} b={[HD[0] * 0.9, HD[1] * 0.9, 0.3]} r={0.022} c="#c98a2d" />
            <Rod a={[-HD[0] * 0.62, HD[1] * 0.62, 0.3]} b={[-HD[0] * 0.9, HD[1] * 0.9, 0.3]} r={0.022} c="#c98a2d" />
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
          s={kf(t, [CS, CS, 0.55, 0.001]) * ss(0.02 + i * 0.07, 0.75 + i * 0.07)}
          rot={[0, 0, kf(t, [n.rz, n.rz, iceMols[i + 1].rz, iceMols[i + 1].rz])]}>
          <Water />
        </Damp>
      ))}
      {/* Đỉnh đá thứ 6 hiện dần */}
      <Damp exact to={iceHex[5]} s={0.55 * ss(1.5, 2.0) * (1 - ss(2.35, 2.95))}
        rot={[0, 0, iceMols[5].rz]}>
        <Water />
      </Damp>
      <Part id="hbond">
        <Damp exact s={wDash1}>
          {NEIGH.map((n, i) => <Dashes key={i} a={n.a} b={n.b} />)}
        </Damp>
      </Part>

      {/* Mốc 2: nền đá + nước lỏng trôi, trượt vào từ hai phía */}
      <Damp exact s={wIce} to={[-1.6 * (1 - wIce), 0, 0]}>
        <mesh position={[-2.35, 0.05, -0.55]} scale={[1.25, 1.25, 0.4]}>
          <sphereGeometry args={[1.55, 48, 34]} />
          <M c="#bcd9e8" o={0.14} r={0.4} />
        </mesh>
        <Part id="ice">
          <mesh position={[-2.35, 0.05, -0.2]} scale={[1.15, 1.15, 0.35]}>
            <sphereGeometry args={[1.55, 40, 28]} />
            <M c="#bcd9e8" o={0.05} r={0.4} />
          </mesh>
        </Part>
        <Part id="hbond">
          <group position={[-2.35, 0.05, 0]}>
            <group position={[2.35, -0.05, 0]}>
              {iceMols.map((m, i) => <Dashes key={i} a={m.a} b={m.b} />)}
            </group>
          </group>
        </Part>
      </Damp>
      <Damp exact s={wLiq} to={[2.2 * (1 - wLiq), 0, 0]}>
        <mesh position={[2.5, -0.1, -0.6]} scale={[1.3, 1.1, 0.4]}>
          <sphereGeometry args={[1.55, 48, 34]} />
          <M c="#a8cfe0" o={0.16} r={0.35} />
        </mesh>
        <Part id="liquid">
          {liquid.map((m, i) => <DriftMol key={i} p={m.p} rot={m.rot} phase={i * 1.37} />)}
        </Part>
        <Part id="hbond">
          {([[0, 1], [1, 2], [3, 4], [4, 6], [0, 3], [1, 4]] as [number, number][]).map(([i, j], k) => (
            <PulseDashes key={k} phase={k * 1.9}
              a={[liquid[i].p[0] + 0.2, liquid[i].p[1] - 0.12, liquid[i].p[2]]}
              b={[liquid[j].p[0] - 0.2, liquid[j].p[1] + 0.06, liquid[j].p[2]]} />
          ))}
        </Part>
      </Damp>

      {/* Mốc 3: carbon + khung mạch thẳng/nhánh/vòng hiện dần lệch pha */}
      <Damp exact s={wCarbon} to={pivot(wCarbon, -2.15, -1.25, -1.4, -0.9)}>
        <group>
          <Part id="carbon">
            <Spin speed={0.45}>
              <Carbon p={[0, 0, 0]} />
              {tet.map((q, i) => (
                <group key={i}>
                  <Rod a={[0, 0, 0]} b={q} r={0.055} c="#8a8f98" />
                  <H p={q} />
                </group>
              ))}
            </Spin>
          </Part>
        </group>
      </Damp>
      <Damp exact s={wChain} to={pivot(wChain, -1.8, 1.55, -1.8, 0.9)}>
        <group position={[1.8, -1.55, 0]}>
          <Part id="chain">
            {chain.map((p, i) => (
              <group key={i}>
                <Carbon p={p} />
                <Rod a={p} b={[p[0], p[1] - 0.42, p[2]]} r={0.04} c="#8a8f98" />
                <H p={[p[0], p[1] - 0.5, p[2]]} />
                {i < chain.length - 1 && <Rod a={p} b={chain[i + 1]} r={0.06} c="#7a6fc4" />}
              </group>
            ))}
          </Part>
        </group>
      </Damp>
      <Damp exact s={wBranch} to={pivot(wBranch, 1.45, 1.75, 1.8, 0.9)}>
        <group position={[-1.45, -1.75, 0]}>
          <Part id="branch">
            {branch.map((p, i) => <Carbon key={i} p={p} />)}
            <Rod a={branch[0]} b={branch[1]} r={0.06} c="#c46a96" />
            <Rod a={branch[1]} b={branch[2]} r={0.06} c="#c46a96" />
            <Rod a={branch[1]} b={branch[3]} r={0.06} c="#c46a96" />
          </Part>
        </group>
      </Damp>
      <Damp exact s={wRing} to={pivot(wRing, 1.0, -1.25, 0.6, -1.6)}>
        <group position={[-1.0, 1.25, 0]}>
          <Part id="ring">
            {ring.map((p, i) => (
              <group key={i}>
                <Carbon p={p} />
                <Rod a={p} b={ring[(i + 1) % 6]} r={0.06} c="#4c9a6e" />
              </group>
            ))}
          </Part>
        </group>
      </Damp>

      <Tag show={t < 0.6} p={[0, 2.05, 0.4]} tone="rose">δ– phía oxygen</Tag>
      <Tag show={t < 0.6} p={[0, -1.55, 0.4]} tone="amber">Góc H–O–H ≈ 104,5° · δ+ phía hydrogen</Tag>
      <Tag show={t > 0.55 && t < 1.45} p={[0, -2.9, 0]} tone="amber">Tối đa 4 liên kết hydrogen · up to 4 H-bonds</Tag>
      <Tag show={t > 1.45 && t < 2.45} p={[-2.35, 2.15, 0]} tone="sky">Mạng lục giác – phân tử xa nhau</Tag>
      <Tag show={t > 1.45 && t < 2.45} p={[2.95, 2.0, 0]} tone="sky">Trôi tự do – liên kết đứt/nối</Tag>

      {/* Nhãn bám cấu trúc theo t, lệch pha tránh chồng khi chuyển mốc */}
      <Label id="oxygen"
        p={kfV3(t, [[2.05, 1.35, 0], [2.65, 1.25, 0], [-0.75, 2.6, 0], [-0.75, 3.5, 0]])}
        anchor={kfV3(t, [[0.75, 0.85, 0.3], [0.4, 0.35, 0.3], [-0.95, 0.95, 0.3], [-1.4, 0.6, 0.3]])} />
      <Label id="hydrogen"
        p={kfV3(t, [[2.6, -0.9, 0], [2.75, -0.35, 0.3], [0.3, -2.6, 0.3], [0.3, -3.6, 0.3]])}
        anchor={kfV3(t, [[1.45, -0.55, 0.3], [0.75, -0.5, 0.3], [-0.6, 0.45, 0.3], [-1.2, 0.1, 0.3]])} />
      <Label id="covalent"
        p={kfV3(t, [[-2.15, -0.35, 0], [-2.9, 0.6, 0], [-3.6, 1.4, 0], [-2.15, -0.35, 0]])}
        anchor={kfV3(t, [[-0.85, -0.25, 0.3], [-0.55, -0.3, 0.3], [-1.1, 0.7, 0.3], [-2.15, -1.0, 0.3]])} onlySelected />
      <Label id="polarity"
        p={kfV3(t, [[-2.2, 1.25, 0], [-3.4, 2.2, 0], [-3.4, 3.2, 0], [-3.4, 3.2, 0]])}
        anchor={kfV3(t, [[-0.6, 1.15, 0.3], [-0.45, 0.6, 0.3], [-1.0, 1.1, 0.3], [-1.0, 1.1, 0.3]])} onlySelected />
      <Label id="hbond"
        p={kfV3(t, [[-3.7, -2.7, 0.3], [-2.75, -0.85, 0.3], [-2.35, -2.15, 0.2], [-3.7, -3.2, 0.2]])}
        anchor={kfV3(t, [[-2.2, -1.8, 0.3], [-1.55, -1.05, 0.3], [-1.6, -1.15, 0.2], [-2.4, -1.9, 0.2]])} />
      <Label id="ice"
        p={kfV3(t, [[-4.4, -2.6, 0], [-4.2, -2.4, 0], [-3.6, -1.55, 0], [-4.6, -2.8, 0]])}
        anchor={kfV3(t, [[-3.6, -1.6, 0.2], [-3.4, -1.4, 0.2], [-3.35, -0.85, 0.2], [-3.8, -1.8, 0.2]])} />
      <Label id="liquid"
        p={kfV3(t, [[4.6, -3.0, 0], [4.4, -2.8, 0], [3.55, -2.1, 0], [4.7, -3.2, 0]])}
        anchor={kfV3(t, [[4.0, -2.0, 0.2], [3.9, -1.9, 0.2], [3.3, -1.3, 0.2], [4.1, -2.2, 0.2]])} />
      <Label id="carbon"
        p={kfV3(t, [[-2.15, -3.4, 0], [-2.15, -3.2, 0], [-2.15, -3.0, 0], [-2.15, 0.05, 0]])}
        anchor={kfV3(t, [[-2.15, -2.8, 0.3], [-2.15, -2.7, 0.3], [-2.15, -2.4, 0.3], [-2.15, -0.75, 0.3]])} />
      <Label id="chain"
        p={kfV3(t, [[-1.8, 3.05, 0], [-1.8, 2.9, 0], [-1.8, 2.75, 0], [-1.8, 2.5, 0]])}
        anchor={kfV3(t, [[-1.8, 3.0, 0.2], [-1.8, 2.9, 0.2], [-1.8, 2.7, 0.2], [-1.8, 1.85, 0.2]])} />
      <Label id="branch"
        p={kfV3(t, [[3.6, 3.1, 0], [3.5, 3.0, 0], [3.4, 2.85, 0], [2.85, 2.2, 0]])}
        anchor={kfV3(t, [[3.2, 2.6, 0.2], [3.1, 2.5, 0.2], [3.0, 2.4, 0.2], [2.1, 1.6, 0.2]])} />
      <Label id="ring"
        p={kfV3(t, [[3.4, -3.2, 0], [3.3, -3.1, 0], [3.2, -2.9, 0], [2.45, -1.25, 0]])}
        anchor={kfV3(t, [[2.8, -2.6, 0.2], [2.7, -2.5, 0.2], [2.6, -2.3, 0.2], [1.75, -1.25, 0.2]])} />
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
