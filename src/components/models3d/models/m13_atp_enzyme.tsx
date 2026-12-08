import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ModelDef, Part, Label, M, Ball, Rod, Damp, Bob, Tag, Spin, kf, kfV3, stageWeight } from '../engine';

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
const P_POS: V3[] = [[0.95, 0.18, 0], [1.78, -0.14, 0], [2.61, 0.18, 0]];

const ringAtoms = (cx: number, cy: number, r: number, n: number, a0: number): V3[] =>
  Array.from({ length: n }, (_, i) => [cx + Math.cos(a0 + (i / n) * Math.PI * 2) * r, cy + Math.sin(a0 + (i / n) * Math.PI * 2) * r, 0] as V3);

/** Vòng nguyên tử: hạt nguyên tử + thanh liên kết + mặt vòng bán trong */
const AtomRing: React.FC<{ atoms: V3[]; cAtom: string; cAlt: string; cBond: string; rAtom?: number }> =
  ({ atoms, cAtom, cAlt, cBond, rAtom = 0.17 }) => {
    const center = useMemo<V3>(() => [
      atoms.reduce((s, p) => s + p[0], 0) / atoms.length,
      atoms.reduce((s, p) => s + p[1], 0) / atoms.length,
      0,
    ], [atoms]);
    const R = Math.hypot(atoms[0][0] - center[0], atoms[0][1] - center[1]);
    return (
      <group>
        <mesh position={[center[0], center[1], -0.03]}>
          <circleGeometry args={[R * 0.92, 40]} />
          <M c={cAtom} o={0.16} side={THREE.DoubleSide} />
        </mesh>
        {atoms.map((p, i) => (
          <group key={i}>
            <Rod a={p} b={atoms[(i + 1) % atoms.length]} r={0.062} c={cBond} />
            <Ball p={p} r={rAtom} c={i % 2 ? cAlt : cAtom} seg={32} />
          </group>
        ))}
      </group>
    );
  };

/** Một gốc phosphate: P vàng trung tâm + 3 O đỏ quanh, liên kết rõ */
const Phosphate: React.FC = () => (
  <group>
    {([[0.3, 0.24, 0.1], [-0.28, 0.26, -0.08], [0.02, -0.36, 0.12]] as V3[]).map((p, i) => (
      <group key={i}>
        <Rod a={[0, 0, 0]} b={p} r={0.05} c="#b8840e" />
        <Ball p={p} r={0.145} c="#c46a5a" seg={28} />
      </group>
    ))}
    <Ball r={0.26} c="#d9a51f" seg={40} />
    <Ball p={[0.09, 0.1, 0.2]} r={0.09} c="#e8c85a" seg={20} />
  </group>
);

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
        <Spin speed={1.4} axis="z">
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            const r0 = 0.16, r1 = i % 2 ? 0.48 : 0.66;
            return <Rod key={i} a={[Math.cos(a) * r0, Math.sin(a) * r0, 0]} b={[Math.cos(a) * r1, Math.sin(a) * r1, 0]} r={0.032} c="#e8c85a" />;
          })}
        </Spin>
        <Ball r={0.15} c="#f2d98a" seg={28} />
        {Array.from({ length: 10 }).map((_, i) => {
          const a = i * 2.4;
          return <Ball key={i} p={[Math.cos(a) * 0.78, Math.sin(a) * 0.78, (i % 3 - 1) * 0.14]} r={0.045} c="#d9a51f" seg={14} />;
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
  const piTo = kfV3(t, [P_POS[2], [3.75, 0.95, 0], [3.75, 0.95, 0], [3.75, 0.95, 0], [3.75, 0.95, 0]]);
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
  // Adenine: vòng 6 (trái) + vòng 5 (phải) dính nhau; ribose vòng 5
  const ade6 = ringAtoms(-2.15, 0.15, 0.52, 6, Math.PI / 6);
  const ade5 = ringAtoms(-1.42, 0.42, 0.38, 5, Math.PI / 2 + 0.5);
  const rib = ringAtoms(-0.55, -0.28, 0.42, 5, Math.PI / 2);

  return (
    <group>
      {/* ---------- ATP ---------- */}
      <Damp exact s={atpS} to={atpTo}>
        <Part id="adenine">
          <AtomRing atoms={ade6} cAtom="#5a6fc4" cAlt="#42539e" cBond="#7a8ad4" />
          <AtomRing atoms={ade5} cAtom="#7a6fc4" cAlt="#5a4fae" cBond="#9c8fd4" rAtom={0.155} />
          {/* Nhóm –NH₂ trên vòng 6 */}
          <Rod a={ade6[2]} b={[-2.95, 0.95, 0]} r={0.05} c="#7a8ad4" />
          <Ball p={[-3.05, 1.05, 0]} r={0.15} c="#42539e" seg={28} />
        </Part>
        <Rod a={[-1.18, 0.05, 0]} b={[-0.82, -0.05, 0]} r={0.055} c="#8a8f98" />
        <Part id="ribose">
          <AtomRing atoms={rib} cAtom="#d98a7a" cAlt="#c46a5a" cBond="#e0a08e" rAtom={0.16} />
          {/* Nhóm –OH của ribose */}
          <Rod a={rib[2]} b={[-1.15, -0.85, 0]} r={0.045} c="#e0a08e" />
          <Ball p={[-1.25, -0.98, 0]} r={0.13} c="#c4453c" seg={24} />
          <Rod a={rib[3]} b={[-0.25, -0.95, 0]} r={0.045} c="#e0a08e" />
          <Ball p={[-0.18, -1.08, 0]} r={0.13} c="#c4453c" seg={24} />
        </Part>
        <Rod a={[-0.15, -0.1, 0]} b={[0.3, -0.02, 0]} r={0.055} c="#8a8f98" />
        <Ball p={[0.34, -0.01, 0]} r={0.14} c="#d98a7a" seg={26} />
        <Rod a={[0.42, 0.02, 0]} b={[0.74, 0.12, 0]} r={0.055} c="#8a8f98" />
        <Part id="phosphate">
          {P_POS.map((p, i) => (
            <Damp key={i} exact to={i === 2 ? piTo : p}>
              <Phosphate />
            </Damp>
          ))}
        </Part>
        <Part id="hebond">
          <Rod a={[1.2, 0.1, 0]} b={[1.55, -0.06, 0]} r={0.085} c="#e8c85a" />
          <Damp exact s={kf(t, [1, 0, 0, 0, 0])} to={[2.2 * (1 - kf(t, [1, 0, 0, 0, 0])), 0, 0]}>
            <Bob amp={0.025} speed={6}>
              <Rod a={[2.03, -0.06, 0]} b={[2.38, 0.1, 0]} r={0.085} c="#e8c85a" />
            </Bob>
          </Damp>
        </Part>
        <Part id="energy">
          <EnergyBurst p={[3.05, 0.55, 0.2]} s={stageWeight(t, 1)} />
        </Part>
      </Damp>

      {/* ---------- Enzyme: khối mềm vân, hốc lõm rõ, hàm khớp cảm ứng ---------- */}
      <Damp exact s={enzS} to={enzTo}>
        <Part id="enzyme">
          <Ball p={[-0.55, 0, 0]} r={1.32} c="#27798c" s={[1, 1.08, 0.92]} seg={56} />
          <Ball p={[-1.25, 0.85, -0.3]} r={0.62} c="#27798c" seg={44} />
          <Ball p={[-1.1, -0.95, 0.25]} r={0.58} c="#27798c" seg={44} />
          <Ball p={[-0.1, 1.15, -0.35]} r={0.54} c="#3fa3b8" seg={44} />
          <Ball p={[-0.3, -1.2, -0.3]} r={0.52} c="#27798c" seg={44} />
          <Ball p={[-1.55, 0.05, 0.35]} r={0.5} c="#3fa3b8" seg={40} />
          {/* Hai hàm quanh hốc: mở khi chờ/nhả, khép ôm cơ chất khi xúc tác */}
          <Damp exact to={[0.62, jawY, 0.6]} rot={[0, 0, -jawRot]}>
            <Ball r={0.58} c="#3fa3b8" s={[1.35, 0.72, 0.95]} seg={44} />
          </Damp>
          <Damp exact to={[0.62, -jawY, 0.6]} rot={[0, 0, jawRot]}>
            <Ball r={0.58} c="#3fa3b8" s={[1.35, 0.72, 0.95]} seg={44} />
          </Damp>
        </Part>
        <Part id="active_site">
          {/* Đáy hốc lõm sâu + vành hốc + gốc amino acid xúc tác */}
          <mesh position={[0.62, 0, 0.82]}>
            <circleGeometry args={[0.66, 52]} />
            <M c="#14424e" side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0.62, 0, 0.9]}>
            <ringGeometry args={[0.42, 0.66, 52]} />
            <M c="#1f6577" side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0.62, 0, 0.97]}>
            <torusGeometry args={[0.66, 0.065, 18, 56]} />
            <M c="#c45a8c" r={0.5} />
          </mesh>
          <Ball p={[0.62, 0.26, 0.88]} r={0.21} c="#8c2f5a" s={[1, 0.8, 0.45]} seg={28} />
          <Ball p={[0.62, -0.26, 0.88]} r={0.21} c="#8c2f5a" s={[1, 0.8, 0.45]} seg={28} />
          <Ball p={[0.34, 0, 0.9]} r={0.14} c="#a83a6e" s={[0.8, 1, 0.45]} seg={24} />
        </Part>
        <Part id="substrate">
          <Damp exact to={subTo} s={subS}>
            <Bob amp={0.09 * stageWeight(t, 2)}>
              <Ball p={[0, 0.19, 0]} r={0.3} c="#e0a08e" s={[1, 0.72, 1]} seg={40} />
              <Ball p={[0, -0.19, 0]} r={0.3} c="#d98a7a" s={[1, 0.72, 1]} seg={40} />
              <Ball p={[0.14, 0, 0.14]} r={0.17} c="#eec0b2" seg={28} />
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

      <Tag show={stage === 0} p={[0, -1.75, 0]} tone="amber">ATP = Adenine + Ribose + 3 Phosphate</Tag>
      <Tag show={stage === 1} p={[0.2, -1.75, 0]} tone="amber">ATP → ADP + Pi + năng lượng</Tag>
      <Tag show={stage === 1} p={[3.55, -0.15, 0]} tone="amber">Pi tách ra</Tag>
      <Tag show={stage === 2} p={[0.35, -2.15, 0]} tone="sky">(1) Enzyme kết hợp cơ chất</Tag>
      <Tag show={stage === 3} p={[0.35, -2.15, 0]} tone="sky">(2) Khớp cảm ứng: enzyme đổi hình ôm cơ chất</Tag>
      <Tag show={stage === 4} p={[0.35, -2.15, 0]} tone="sky">(3) Hai sản phẩm tách khỏi enzyme</Tag>

      {/* Nhãn chính thoáng; liên kết giàu năng lượng onlySelected */}
      <Label id="adenine" p={off([-3.15, 1.75, 0], atpD)} anchor={off([-2.75, 1.05, 0.2], atpD)} />
      <Label id="ribose" p={off([-1.7, -1.6, 0], atpD)} anchor={off([-1.25, -0.85, 0.2], atpD)} />
      <Label id="phosphate" p={off([0.75, 1.35, 0], atpD)} anchor={off([0.55, 0.65, 0.2], atpD)} />
      <Label id="hebond" p={off([0.85, -1.15, 0.2], atpD)} anchor={off([0.7, -0.15, 0.2], atpD)} onlySelected />
      <Label id="energy" p={off([2.75, 1.85, 0], atpD)} anchor={off([2.55, 0.95, 0.2], atpD)} />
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
