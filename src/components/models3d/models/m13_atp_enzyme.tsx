import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ModelDef, Part, Label, M, Ball, Rod, Tube, Damp, Bob, Tag, kf, kfV3, stageWeight } from '../engine';

type V3 = [number, number, number];

const parts: ModelDef['parts'] = [
  { id: 'adenine', nameVi: 'Adenine (2 vòng)', nameEn: 'Adenine', ipa: '/ˈædəniːn/', color: '#5a6fc4', stages: [0, 1], descVi: 'Base nitơ gồm hai vòng dính nhau (vòng 6 cạnh + vòng 5 cạnh), một trong ba thành phần của ATP.', descEn: 'A nitrogenous base of two fused rings, one of the three parts of ATP.' },
  { id: 'ribose', nameVi: 'Đường ribose', nameEn: 'Ribose sugar', ipa: '/ˈraɪbəʊs/', color: '#c46a5a', stages: [0, 1], descVi: 'Đường 5 carbon (vòng 5 cạnh) trong phân tử ATP.', descEn: 'The 5-carbon sugar (five-membered ring) in ATP.' },
  { id: 'phosphate', nameVi: 'Ba gốc phosphate', nameEn: 'Three phosphate groups', ipa: '/ˈfɒsfeɪt ɡruːps/', color: '#d9a51f', stages: [0, 1], descVi: 'ATP có 3 gốc phosphate; khi liên kết giữa các gốc phosphate bị phá vỡ sẽ giải phóng năng lượng.', descEn: 'ATP has three phosphate groups; breaking the bonds between them releases energy.' },
  { id: 'hebond', nameVi: 'Liên kết giàu năng lượng', nameEn: 'High-energy bond', ipa: '/haɪ ˈenədʒi bɒnd/', color: '#e8c85a', stages: [0, 1], descVi: 'ATP có hai liên kết phosphate giàu năng lượng; liên kết ngoài cùng dễ bị phá vỡ nhất: ATP → ADP + Pi + năng lượng.', descEn: 'ATP has two high-energy phosphate bonds; breaking the outer one gives ADP + Pi and energy.' },
  { id: 'energy', nameVi: 'Năng lượng giải phóng', nameEn: 'Released energy', ipa: '/rɪˈliːst ˈenədʒi/', color: '#e8c85a', stages: [1], descVi: 'ATP như viên pin sạc: liên tục được sinh ra và ngay lập tức được sử dụng cho tổng hợp, vận chuyển các chất, co cơ… → "đồng tiền" năng lượng.', descEn: 'ATP works like a rechargeable battery: constantly made and used at once – the energy currency of the cell.' },
  { id: 'enzyme', nameVi: 'Enzyme', nameEn: 'Enzyme', ipa: '/ˈenzaɪm/', color: '#2f8fa3', stages: [2, 3, 4], descVi: 'Chất xúc tác sinh học, đa số là protein; làm giảm năng lượng hoạt hoá, tăng tốc độ phản ứng; không bị biến đổi sau phản ứng.', descEn: 'A biological catalyst, usually a protein, that lowers activation energy and is unchanged after the reaction.' },
  { id: 'active_site', nameVi: 'Trung tâm hoạt động', nameEn: 'Active site', ipa: '/ˈæktɪv saɪt/', color: '#c45a8c', stages: [2, 3, 4], descVi: 'Hốc lõm đặc biệt liên kết đặc hiệu với cơ chất; khi liên kết cả hai đều biến đổi cấu hình (khớp cảm ứng) → tính đặc hiệu của enzyme.', descEn: 'A pocket that binds the substrate specifically; both change shape slightly when they bind (induced fit).' },
  { id: 'substrate', nameVi: 'Cơ chất', nameEn: 'Substrate', ipa: '/ˈsʌbstreɪt/', color: '#d98a7a', stages: [2, 3], descVi: 'Chất chịu tác động của enzyme.', descEn: 'The substance the enzyme acts on.' },
  { id: 'products', nameVi: 'Sản phẩm', nameEn: 'Products', ipa: '/ˈprɒdʌkts/', color: '#c46a96', stages: [4], descVi: 'Sau phản ứng, hai sản phẩm có cấu hình thay đổi, rời khỏi enzyme; enzyme trở lại hình dạng ban đầu.', descEn: 'After the reaction the two products leave and the enzyme returns to its original shape.' },
];

/**
 * Bài 13 (pilot v4): ATP lớn rõ từng phần — adenine hai vòng dính nhau
 * (6 cạnh + 5 cạnh, nguyên tử + liên kết), ribose vòng 5, chuỗi 3 gốc
 * phosphate zigzag (P vàng + O đỏ); Pi tách ra kèm tia năng lượng.
 * Enzyme khối mềm vân, hốc lõm trung tâm hoạt động, hai hàm khớp cảm ứng
 * ôm cơ chất rồi nhả hai sản phẩm. Nhãn phụ onlySelected.
 */
const P_POS: V3[] = [[1.35, -0.05, 0], [2.2, 0.28, 0], [3.05, -0.05, 0]];

/**
 * Vòng nguyên tử thật: liên kết ống bo tròn + nguyên tử cầu, KHÔNG mặt đĩa phẳng.
 * doubleBonds: chỉ số cạnh có liên kết đôi (thanh phụ lệch vào trong vòng).
 * colors: màu từng nguyên tử (C/N/O phân biệt rõ).
 */
const AtomRing: React.FC<{ atoms: V3[]; colors: string[]; cBond: string; rAtom?: number; doubleBonds?: number[] }> =
  ({ atoms, colors, cBond, rAtom = 0.19, doubleBonds = [] }) => {
    const center: V3 = [
      atoms.reduce((s, p) => s + p[0], 0) / atoms.length,
      atoms.reduce((s, p) => s + p[1], 0) / atoms.length,
      0,
    ];
    const shrink = (p: V3, k: number): V3 => [
      p[0] + (center[0] - p[0]) * k,
      p[1] + (center[1] - p[1]) * k,
      p[2] + 0.05,
    ];
    return (
      <group>
        {atoms.map((p, i) => {
          const q = atoms[(i + 1) % atoms.length];
          return (
            <group key={i}>
              <Rod a={p} b={q} r={0.085} c={cBond} />
              {doubleBonds.includes(i) && <Rod a={shrink(p, 0.24)} b={shrink(q, 0.24)} r={0.042} c={cBond} />}
              <Ball p={p} r={rAtom} c={colors[i]} seg={36} />
            </group>
          );
        })}
      </group>
    );
  };

/** Một gốc phosphate: P hổ phách trung tâm + 3 O đầu mút tứ diện, liên kết rõ */
const Phosphate: React.FC<{ flip?: boolean }> = ({ flip }) => (
  <group>
    {([[0.34, 0.3, 0.14], [-0.1, 0.42, -0.16], [0.08, -0.42, 0.18]] as V3[]).map((p, i) => {
      const q: V3 = flip ? [p[0], -p[1], p[2]] : p;
      return (
        <group key={i}>
          <Rod a={[0, 0, 0]} b={q} r={0.055} c="#a8780e" />
          <Ball p={q} r={0.165} c="#b84a3c" seg={30} />
        </group>
      );
    })}
    <Ball r={0.27} c="#c99618" seg={44} />
  </group>
);

/** Hạt vân protein trên bề mặt enzyme (tránh vùng hốc lõm phía trước-phải) */
const ProteinGrain: React.FC = () => {
  const pts = useMemo(() => {
    let s = 987654;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    const out: { p: V3; r: number; c: string }[] = [];
    for (let i = 0; i < 130 && out.length < 85; i++) {
      const v = new THREE.Vector3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1);
      if (v.lengthSq() > 1 || v.lengthSq() < 0.2) continue;
      v.normalize();
      const p: V3 = [-0.55 + v.x * 1.3, v.y * 1.42, v.z * 1.2];
      if (p[0] > 0.05 && p[2] > 0.35) continue; // chừa hốc trung tâm hoạt động
      out.push({ p, r: 0.06 + rnd() * 0.055, c: rnd() > 0.5 ? '#3a96a8' : '#1f6a7c' });
    }
    return out;
  }, []);
  return (
    <group>
      {pts.map((g, i) => <Ball key={i} p={g.p} r={g.r} c={g.c} seg={16} />)}
    </group>
  );
};

/** Xoắn alpha trên bề mặt enzyme: ống cuộn lò xo nhỏ, gợi cấu trúc protein */
const Helix: React.FC<{ p: V3; rot: V3; len?: number }> = ({ p, rot, len = 0.85 }) => {
  const pts = useMemo<V3[]>(() => Array.from({ length: 42 }, (_, i) => {
    const u = i / 41;
    const a = u * Math.PI * 7;
    return [(u - 0.5) * len, Math.cos(a) * 0.11, Math.sin(a) * 0.11] as V3;
  }), [len]);
  return (
    <group position={p} rotation={rot}>
      <Tube pts={pts} r={0.052} c="#57b3c4" seg={140} />
    </group>
  );
};

/** Hốc lõm trung tâm hoạt động: chén lõm thật (lathe) + vành dày, không đĩa phẳng */
const PocketBowl: React.FC = () => {
  const geo = useMemo(() => {
    const profile: THREE.Vector2[] = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      profile.push(new THREE.Vector2(0.08 + u * 0.62, -0.42 * (1 - u * u)));
    }
    return new THREE.LatheGeometry(profile, 56);
  }, []);
  return (
    <group position={[0.62, 0, 1.02]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh geometry={geo}>
        <M c="#173f4a" r={0.6} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.68, 0.07, 18, 56]} />
        <M c="#8c4a66" r={0.5} />
      </mesh>
    </group>
  );
};

/** Tia năng lượng khi Pi tách: tia vàng toả + hạt bay */
const EnergyBurst: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ref.current) {
      const k = 0.85 + Math.sin(t * 5) * 0.18;
      ref.current.scale.setScalar(k * s);
    }
  });
  return (
    <group position={p}>
      <group ref={ref}>
        {/* Quầng sáng mềm + hạt năng lượng bay ra, không tia sao icon */}
        <Ball r={0.34} c="#f2d98a" o={0.32} seg={36} />
        <Ball r={0.18} c="#f7e3a1" o={0.75} seg={28} />
        {Array.from({ length: 26 }).map((_, i) => {
          const a = i * 2.39996;
          const rr = 0.3 + (i % 5) * 0.13;
          return <Ball key={i} p={[Math.cos(a) * rr, Math.sin(a) * rr * 0.85, ((i * 7) % 5 - 2) * 0.09]} r={0.035 + (i % 3) * 0.016} c={i % 2 ? '#d9a51f' : '#f2d98a'} seg={14} />;
        })}
      </group>
    </group>
  );
};

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  // Timeline: ATP trượt trái thu nhỏ <-> enzyme trượt vào; Pi tách dần; cơ chất vào hốc;
  // hàm khớp cảm ứng khép dần; sản phẩm lớn dần rời hốc trong khi cơ chất thu nhỏ (giữ danh tính)
  const atpTo = kfV3(t, [[-0.55, 0.1, 0], [-0.55, 0.1, 0], [-3.6, 0.1, 0], [-3.6, 0.1, 0], [-3.6, 0.1, 0]]);
  const atpS = kf(t, [1.12, 1.12, 0, 0, 0]);
  const enzTo = kfV3(t, [[3.4, 0, 0], [3.4, 0, 0], [-0.35, 0, 0], [-0.35, 0, 0], [-0.35, 0, 0]]);
  const enzS = kf(t, [0, 0, 1.08, 1.08, 1.08]);
  const piTo = kfV3(t, [P_POS[2], [3.95, 1.05, 0], [3.95, 1.05, 0], [3.95, 1.05, 0], [3.95, 1.05, 0]]);
  const subTo = kfV3(t, [[2.85, 0.2, 0.55], [2.85, 0.2, 0.55], [2.85, 0.2, 0.55], [0.62, 0, 1.12], [0.62, 0, 1.12]]);
  const subS = kf(t, [1, 1, 1, 0.92, 0]);
  const jawY = kf(t, [1.05, 1.05, 1.05, 0.68, 1.05]);
  const jawRot = kf(t, [0.08, 0.08, 0.08, 0.34, 0.08]);
  const prodS = kf(t, [0, 0, 0, 0, 1]);
  const prod1To = kfV3(t, [[0.62, 0.19, 1.12], [0.62, 0.19, 1.12], [0.62, 0.19, 1.12], [0.62, 0.19, 1.12], [2.55, 0.95, 0.55]]);
  const prod2To = kfV3(t, [[0.62, -0.19, 1.12], [0.62, -0.19, 1.12], [0.62, -0.19, 1.12], [0.62, -0.19, 1.12], [2.7, -0.95, 0.55]]);
  // Nhãn bám theo cấu trúc khi ATP/enzyme trượt (delta so với vị trí mốc)
  const atpD: V3 = [atpTo[0] + 0.55, atpTo[1] - 0.1, 0];
  const enzD: V3 = [enzTo[0] + 0.35, enzTo[1], 0];
  const off = (b: V3, d: V3): V3 => [b[0] + d[0], b[1] + d[1], b[2]];
  // Adenine: vòng 6 + vòng 5 DÍNH CHUNG một cạnh (2 nguyên tử chung) đúng cấu trúc purine
  const C_ADE = '#4a5aa8', N_ADE = '#2f3f8f';
  const ade6: V3[] = [
    [-1.85, 0.54, 0.03], [-2.35, 0.83, -0.03], [-2.85, 0.54, 0.03],
    [-2.85, -0.04, -0.03], [-2.35, -0.33, 0.03], [-1.85, -0.04, -0.03],
  ];
  const ade5: V3[] = [
    [-1.85, 0.54, 0.03], [-1.32, 0.74, -0.02], [-1.02, 0.25, 0.03],
    [-1.32, -0.24, -0.02], [-1.85, -0.04, -0.03],
  ];
  // Ribose: vòng 5 có 1 O trong vòng (đỏ), 4 C
  const rib: V3[] = [
    [-0.35, 0.18, 0.03], [0.14, 0.02, -0.02], [0.02, -0.72, 0.03],
    [-0.72, -0.72, -0.02], [-0.84, 0.02, 0.03],
  ];

  return (
    <group>
      {/* ---------- ATP ---------- */}
      <Damp exact s={atpS} to={atpTo}>
        <Part id="adenine">
          <AtomRing atoms={ade6} colors={[C_ADE, N_ADE, C_ADE, N_ADE, C_ADE, N_ADE]} cBond="#6a7ac0" doubleBonds={[1, 3, 5]} />
          <AtomRing atoms={ade5} colors={[C_ADE, N_ADE, C_ADE, N_ADE, N_ADE]} cBond="#7a6ab8" rAtom={0.185} doubleBonds={[1, 3]} />
          {/* Nhóm –NH2 trên vòng 6: N + 2 H nhỏ */}
          <Rod a={ade6[2]} b={[-3.22, 0.92, 0]} r={0.06} c="#6a7ac0" />
          <Ball p={[-3.3, 1.0, 0]} r={0.17} c={N_ADE} seg={30} />
          <Ball p={[-3.52, 0.82, 0.1]} r={0.09} c="#d8dce8" seg={18} />
          <Ball p={[-3.18, 1.24, -0.06]} r={0.09} c="#d8dce8" seg={18} />
        </Part>
        {/* Liên kết glycosidic adenine–ribose */}
        <Rod a={[-1.02, 0.25, 0]} b={[-0.35, 0.18, 0]} r={0.07} c="#8a8f98" />
        <Part id="ribose">
          <AtomRing atoms={rib} colors={['#b85a44', '#b84a3c', '#b85a44', '#b85a44', '#b85a44']} cBond="#c97a66" rAtom={0.19} />
          {/* Hai nhóm –OH dưới vòng ribose */}
          <Rod a={rib[2]} b={[0.14, -1.12, 0.06]} r={0.05} c="#c97a66" />
          <Ball p={[0.18, -1.24, 0.08]} r={0.145} c="#b84a3c" seg={26} />
          <Rod a={rib[3]} b={[-0.84, -1.12, -0.04]} r={0.05} c="#c97a66" />
          <Ball p={[-0.88, -1.24, -0.05]} r={0.145} c="#b84a3c" seg={26} />
          {/* Nhánh –CH2–O– nối sang chuỗi phosphate */}
          <Rod a={rib[2]} b={[0.52, -0.52, 0]} r={0.06} c="#8a8f98" />
          <Ball p={[0.58, -0.48, 0]} r={0.16} c="#b85a44" seg={28} />
          <Rod a={[0.58, -0.48, 0]} b={[0.92, -0.2, 0]} r={0.06} c="#8a8f98" />
          <Ball p={[0.97, -0.16, 0]} r={0.15} c="#b84a3c" seg={28} />
          <Rod a={[0.97, -0.16, 0]} b={P_POS[0]} r={0.06} c="#8a8f98" />
        </Part>
        <Part id="phosphate">
          {/* O cầu nối giữa các gốc phosphate */}
          <Rod a={P_POS[0]} b={[1.78, 0.12, 0]} r={0.06} c="#a8780e" />
          <Ball p={[1.78, 0.12, 0]} r={0.15} c="#b84a3c" seg={28} />
          <Rod a={[1.78, 0.12, 0]} b={P_POS[1]} r={0.06} c="#a8780e" />
          <Damp exact s={kf(t, [1, 0, 0, 0, 0])}>
            <Rod a={P_POS[1]} b={[2.63, 0.12, 0]} r={0.06} c="#a8780e" />
            <Ball p={[2.63, 0.12, 0]} r={0.15} c="#b84a3c" seg={28} />
            <Rod a={[2.63, 0.12, 0]} b={P_POS[2]} r={0.06} c="#a8780e" />
          </Damp>
          {P_POS.map((p, i) => (
            <Damp key={i} exact to={i === 2 ? piTo : p}>
              <Phosphate flip={i === 1} />
            </Damp>
          ))}
        </Part>
        <Part id="hebond">
          {/* Hai liên kết phosphate giàu năng lượng: quầng vàng quanh đoạn P–O–P */}
          <Rod a={[1.55, 0.02, 0.1]} b={[2.0, 0.2, 0.1]} r={0.1} c="#e8c85a" o={0.55} />
          <Damp exact s={kf(t, [1, 0, 0, 0, 0])}>
            <Bob amp={0.02} speed={6}>
              <Rod a={[2.4, 0.2, 0.1]} b={[2.86, 0.02, 0.1]} r={0.11} c="#e8c85a" o={0.7} />
            </Bob>
          </Damp>
        </Part>
        <Part id="energy">
          <EnergyBurst p={[3.35, 0.6, 0.25]} s={stageWeight(t, 1)} />
        </Part>
      </Damp>

      {/* ---------- Enzyme: khối mềm vân, hốc lõm rõ, hàm khớp cảm ứng ---------- */}
      <Damp exact s={enzS} to={enzTo}>
        <Part id="enzyme">
          <Ball p={[-0.55, 0, 0]} r={1.32} c="#3595a8" s={[1, 1.08, 0.92]} seg={56} />
          <Ball p={[-1.25, 0.85, -0.3]} r={0.62} c="#3595a8" seg={44} />
          <Ball p={[-1.1, -0.95, 0.25]} r={0.58} c="#3595a8" seg={44} />
          <Ball p={[-0.1, 1.15, -0.35]} r={0.54} c="#4aabb8" seg={44} />
          <Ball p={[-0.3, -1.2, -0.3]} r={0.52} c="#3595a8" seg={44} />
          <Ball p={[-1.55, 0.05, 0.35]} r={0.5} c="#4aabb8" seg={40} />
          {/* Hai hàm quanh hốc: mở khi chờ/nhả, khép ôm cơ chất khi xúc tác */}
          <Damp exact to={[0.62, jawY, 0.6]} rot={[0, 0, -jawRot]}>
            <Ball r={0.58} c="#4aabb8" s={[1.35, 0.72, 0.95]} seg={44} />
          </Damp>
          <Damp exact to={[0.62, -jawY, 0.6]} rot={[0, 0, jawRot]}>
            <Ball r={0.58} c="#4aabb8" s={[1.35, 0.72, 0.95]} seg={44} />
          </Damp>
          <ProteinGrain />
          <Helix p={[-1.35, 0.55, 0.95]} rot={[0.3, 0.2, 0.7]} />
          <Helix p={[-0.85, -0.95, 0.95]} rot={[-0.2, 0.3, -0.5]} len={0.75} />
          <Helix p={[-1.7, -0.35, 0.75]} rot={[0.5, -0.3, 1.25]} len={0.7} />
        </Part>
        <Part id="active_site">
          {/* Hốc lõm sâu thật + vành + gốc amino acid xúc tác quanh đáy hốc */}
          <PocketBowl />
          <Ball p={[0.62, 0.3, 0.78]} r={0.2} c="#8c2f5a" s={[1, 0.8, 0.6]} seg={28} />
          <Ball p={[0.62, -0.3, 0.78]} r={0.2} c="#8c2f5a" s={[1, 0.8, 0.6]} seg={28} />
          <Ball p={[0.3, 0, 0.84]} r={0.14} c="#a83a6e" s={[0.8, 1, 0.55]} seg={24} />
          <Ball p={[0.95, 0.12, 0.86]} r={0.12} c="#c45a8c" seg={22} />
          <Ball p={[0.92, -0.2, 0.84]} r={0.11} c="#c45a8c" seg={22} />
        </Part>
        <Part id="substrate">
          <Damp exact to={subTo} s={subS}>
            <Bob amp={0.09 * stageWeight(t, 2)}>
              <Ball p={[0, 0.19, 0]} r={0.3} c="#e0a08e" s={[1, 0.72, 1]} seg={40} />
              <Ball p={[0, -0.19, 0]} r={0.3} c="#d98a7a" s={[1, 0.72, 1]} seg={40} />
              <Ball p={[0.14, 0, 0.14]} r={0.17} c="#eec0b2" seg={28} />
              <Ball p={[-0.16, 0.3, 0.16]} r={0.1} c="#c97a66" seg={20} />
              <Ball p={[0.18, -0.32, 0.12]} r={0.09} c="#eec0b2" seg={20} />
              <Ball p={[-0.2, -0.12, 0.2]} r={0.08} c="#b85a44" seg={18} />
              <Rod a={[0, 0.19, 0]} b={[0, -0.19, 0]} r={0.09} c="#c97a66" />
            </Bob>
          </Damp>
        </Part>
        <Part id="products">
          <Damp exact to={prod1To} s={prodS}>
            <Ball r={0.3} c="#d98ab0" s={[1, 0.72, 1]} seg={40} />
            <Ball p={[0.18, 0.14, 0.08]} r={0.17} c="#e8a8c4" seg={28} />
          </Damp>
          <Damp exact to={prod2To} s={prodS}>
            <Ball r={0.3} c="#c46a96" s={[1, 0.72, 1]} seg={40} />
            <Ball p={[-0.17, -0.12, 0.08]} r={0.17} c="#d98ab0" seg={28} />
          </Damp>
        </Part>
      </Damp>

      <Tag show={stage === 0} p={[0, -2.05, 0]} tone="amber">ATP = Adenine + Ribose + 3 Phosphate</Tag>
      <Tag show={stage === 1} p={[0.2, -2.05, 0]} tone="amber">ATP → ADP + Pi + năng lượng</Tag>
      <Tag show={stage === 1} p={[3.85, -0.35, 0]} tone="amber">Pi tách ra</Tag>
      <Tag show={stage === 2} p={[0.35, -2.15, 0]} tone="sky">(1) Enzyme kết hợp cơ chất</Tag>
      <Tag show={stage === 3} p={[0.35, -2.15, 0]} tone="sky">(2) Khớp cảm ứng: enzyme đổi hình ôm cơ chất</Tag>
      <Tag show={stage === 4} p={[0.35, -2.15, 0]} tone="sky">(3) Hai sản phẩm tách khỏi enzyme</Tag>

      {/* Nhãn chính thoáng; liên kết giàu năng lượng onlySelected */}
      <Label id="adenine" p={off([-2.9, 1.85, 0], atpD)} anchor={off([-2.35, 0.7, 0.2], atpD)} />
      <Label id="ribose" p={off([-1.85, -1.7, 0], atpD)} anchor={off([-0.4, -0.55, 0.2], atpD)} />
      <Label id="phosphate" p={off([1.5, 1.5, 0], atpD)} anchor={off([1.45, 0.55, 0.2], atpD)} />
      <Label id="hebond" p={off([2.2, -1.25, 0.2], atpD)} anchor={off([2.55, -0.15, 0.2], atpD)} onlySelected />
      <Label id="energy" p={off([3.1, 2.0, 0], atpD)} anchor={off([3.3, 0.95, 0.2], atpD)} />
      <Label id="enzyme" p={off([-1.6, 2.0, 0], enzD)} anchor={off([-1.35, 1.25, 0.2], enzD)} />
      <Label id="active_site" p={off([0.45, 1.9, 0.6], enzD)} anchor={off([0.3, 1.05, 0.9], enzD)} />
      <Label id="substrate" p={kfV3(t, [[2.9, 1.35, 0], [2.9, 1.35, 0], [2.9, 1.35, 0], [1.95, -0.95, 0.6], [1.95, -0.95, 0.6]])} anchor={kfV3(t, [[2.75, 0.65, 0.5], [2.75, 0.65, 0.5], [2.75, 0.65, 0.5], [0.95, -0.3, 0.95], [0.95, -0.3, 0.95]])} />
      <Label id="products" p={[enzTo[0] + prod1To[0] * enzS + 1.35, 0.15, 0]} anchor={[enzTo[0] + prod1To[0] * enzS + 0.3, prod1To[1] * enzS + 0.2, 0.5]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'm13_atp_enzyme',
  titleVi: 'ATP và cơ chế hoạt động của enzyme',
  titleEn: 'ATP and how enzymes work',
  source: 'SGK Sinh học 10 KNTT – Bài 13, tr. 78–84',
  parts,
  stages: [
    { titleVi: 'Cấu tạo phân tử ATP', titleEn: 'Structure of ATP', descVi: 'ATP gồm adenine (hai vòng), đường ribose (vòng 5 cạnh) và 3 gốc phosphate với hai liên kết phosphate giàu năng lượng.', descEn: 'ATP is made of adenine (two rings), ribose (a five-membered ring) and three phosphates with two high-energy bonds.' },
    { titleVi: 'ATP → ADP: giải phóng năng lượng', titleEn: 'ATP → ADP: releasing energy', descVi: 'Liên kết ngoài cùng bị phá vỡ, gốc phosphate ngoài cùng (Pi) tách ra, ATP chuyển thành ADP và giải phóng năng lượng; ADP lại được nạp năng lượng thành ATP.', descEn: 'Breaking the outer bond releases Pi, turns ATP into ADP and releases energy; ADP is recharged into ATP.' },
    { titleVi: 'Enzyme kết hợp với cơ chất', titleEn: 'Enzyme binds the substrate', descVi: 'Trung tâm hoạt động là hốc lõm có cấu hình phù hợp với cơ chất, liên kết đặc hiệu.', descEn: 'The active site is a pocket that fits the substrate and binds it specifically.' },
    { titleVi: 'Enzyme xúc tác phản ứng', titleEn: 'The enzyme catalyses the reaction', descVi: 'Khớp cảm ứng: khi liên kết, enzyme đổi hình ôm chặt cơ chất, cả hai biến đổi cấu hình; năng lượng hoạt hoá giảm.', descEn: 'Induced fit: the enzyme changes shape to hug the substrate tightly; the activation energy is lowered.' },
    { titleVi: 'Sản phẩm tách khỏi enzyme', titleEn: 'Products are released', descVi: 'Hai sản phẩm rời enzyme, enzyme trở lại hình dạng ban đầu và tiếp tục xúc tác.', descEn: 'The two products leave and the enzyme returns to its original shape to work again.' },
  ],
  Scene,
  camera: [0.2, 0.5, 7.8],
  autoRotate: false,
  timeline: true,
  sceneCuts: [1], // chuyển cảnh sạch, không morph: ATP → enzyme là cảnh khác; ATP→ADP và enzyme xúc tác là quá trình thật
  transitionSec: 4,
  theme: 'daylight',
};
export default def;
