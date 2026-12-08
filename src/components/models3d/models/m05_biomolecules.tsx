import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, M, Ball, Rod, Tube, Damp, Spin, Bob, Tag, Cyl, organic, kfV3, clamp01, smootherstep } from '../engine';

type V3 = [number, number, number];

const S = { carb: [0], lipid: [1], prot: [2], nucl: [3] };

const parts: ModelDef['parts'] = [
  // Carbohydrate
  { id: 'glucose', nameVi: 'Glucose (đường đơn)', nameEn: 'Glucose (monosaccharide)', ipa: '/ˈɡluːkəʊs/', color: '#fbbf24', stages: S.carb, descVi: 'Đường đơn 6 carbon; cùng fructose, galactose là nguồn năng lượng và nguyên liệu cấu tạo các phân tử khác. Carbohydrate có C : H : O = 1 : 2 : 1.', descEn: 'A 6-carbon simple sugar; a source of energy and a building block. Carbohydrates have C : H : O = 1 : 2 : 1.' },
  { id: 'glycosidic', nameVi: 'Liên kết glycosidic', nameEn: 'Glycosidic bond', ipa: '/ˌɡlaɪkəˈsɪdɪk bɒnd/', color: '#f97316', stages: S.carb, descVi: 'Liên kết cộng hoá trị nối hai đường đơn (loại đi một phân tử nước) tạo đường đôi như maltose, sucrose, lactose.', descEn: 'A covalent bond joining two sugars (removing water) to form disaccharides such as maltose.' },
  { id: 'starch', nameVi: 'Tinh bột', nameEn: 'Starch', ipa: '/stɑːtʃ/', color: '#fde68a', stages: S.carb, descVi: 'Đường đa dự trữ năng lượng ở thực vật, gồm hàng trăm đến hàng nghìn glucose, ít phân nhánh.', descEn: 'The energy store of plants: hundreds to thousands of glucose units, little branching.' },
  { id: 'glycogen', nameVi: 'Glycogen', nameEn: 'Glycogen', ipa: '/ˈɡlaɪkədʒən/', color: '#fb923c', stages: S.carb, descVi: 'Phân nhánh rất mạnh, tan tốt hơn tinh bột; dự trữ năng lượng ở động vật và nấm (gan, cơ).', descEn: 'Highly branched; stores energy in animals and fungi (liver and muscle).' },
  { id: 'cellulose', nameVi: 'Cellulose', nameEn: 'Cellulose', ipa: '/ˈseljuləʊs/', color: '#a3e635', stages: S.carb, descVi: 'Mạch thẳng, không phân nhánh; nhiều phân tử xếp song song thành bó sợi vững chắc – thành phần chính của thành tế bào thực vật.', descEn: 'Straight unbranched chains lying side by side in strong fibres – the main part of plant cell walls.' },
  // Lipid
  { id: 'glycerol', nameVi: 'Glycerol', nameEn: 'Glycerol', ipa: '/ˈɡlɪsərɒl/', color: '#f472b6', stages: S.lipid, descVi: 'Mỡ, dầu (triglyceride) gồm 1 glycerol liên kết với 3 acid béo.', descEn: 'A fat or oil (triglyceride) is one glycerol joined to three fatty acids.' },
  { id: 'fatty_acid', nameVi: 'Acid béo', nameEn: 'Fatty acid', ipa: '/ˈfæti ˈæsɪd/', color: '#fde047', stages: S.lipid, descVi: 'Mạch hydrocarbon dài kị nước. Acid béo no → mỡ rắn; acid béo không no (mạch gấp khúc) → dầu lỏng.', descEn: 'A long hydrophobic hydrocarbon chain. Saturated → solid fat; unsaturated (kinked) → liquid oil.' },
  { id: 'phospholipid', nameVi: 'Phospholipid', nameEn: 'Phospholipid', ipa: '/ˌfɒsfəʊˈlɪpɪd/', color: '#38bdf8', stages: S.lipid, descVi: 'Glycerol + 2 acid béo + nhóm phosphate: đầu ưa nước, hai đuôi kị nước → phân tử lưỡng cực, cấu tạo màng tế bào.', descEn: 'Glycerol + two fatty acids + a phosphate group: a hydrophilic head and two hydrophobic tails that form membranes.' },
  { id: 'steroid', nameVi: 'Steroid (cholesterol)', nameEn: 'Steroid (cholesterol)', ipa: '/ˈstɪərɔɪd/', color: '#c084fc', stages: S.lipid, descVi: 'Không chứa acid béo; các nguyên tử carbon tạo 4 vòng. Cholesterol là thành phần màng, tiền thân testosterone, estrogen.', descEn: 'No fatty acids; four carbon rings. Cholesterol is part of membranes and a precursor of sex hormones.' },
  // Protein
  { id: 'amino_acid', nameVi: 'Amino acid', nameEn: 'Amino acid', ipa: '/əˌmiːnəʊ ˈæsɪd/', color: '#22d3ee', stages: S.prot, descVi: 'Carbon trung tâm liên kết với nhóm amino (–NH₂), nhóm carboxyl (–COOH), nguyên tử H và nhóm R. Có 20 loại, 9 loại không thay thế.', descEn: 'A central carbon with an amino group, a carboxyl group, an H atom and an R group. There are 20 kinds.' },
  { id: 'peptide', nameVi: 'Liên kết peptide', nameEn: 'Peptide bond', ipa: '/ˈpeptaɪd bɒnd/', color: '#f8fafc', stages: S.prot, descVi: 'Liên kết cộng hoá trị nối hai amino acid (loại một phân tử nước) → chuỗi polypeptide.', descEn: 'A covalent bond joining two amino acids (removing water) to form a polypeptide.' },
  { id: 'primary', nameVi: 'Cấu trúc bậc 1', nameEn: 'Primary structure', ipa: '/ˈpraɪməri ˈstrʌktʃə/', color: '#60a5fa', stages: S.prot, descVi: 'Trình tự các amino acid trong chuỗi polypeptide.', descEn: 'The sequence of amino acids in the polypeptide chain.' },
  { id: 'secondary', nameVi: 'Cấu trúc bậc 2', nameEn: 'Secondary structure', ipa: '/ˈsekəndri ˈstrʌktʃə/', color: '#a78bfa', stages: S.prot, descVi: 'Chuỗi polypeptide cuộn thành xoắn α hoặc gấp thành phiến gấp β, được giữ bởi liên kết hydrogen giữa các nhóm –CO và –NH.', descEn: 'The chain coils into an α-helix or folds into a β-pleated sheet, held by hydrogen bonds.' },
  { id: 'tertiary', nameVi: 'Cấu trúc bậc 3', nameEn: 'Tertiary structure', ipa: '/ˈtɜːʃəri ˈstrʌktʃə/', color: '#f472b6', stages: S.prot, descVi: 'Cấu trúc không gian ba chiều đặc trưng do tương tác giữa các nhóm R; được duy trì bởi liên kết yếu, disulphide, ion.', descEn: 'A specific 3D shape from interactions between R groups, held by weak bonds, disulphide and ionic bonds.' },
  { id: 'quaternary', nameVi: 'Cấu trúc bậc 4', nameEn: 'Quaternary structure', ipa: '/kwəˈtɜːnəri ˈstrʌktʃə/', color: '#fb7185', stages: S.prot, descVi: 'Hai hay nhiều chuỗi polypeptide liên kết với nhau. Khi pH, nhiệt độ thay đổi, protein bị biến tính, mất chức năng.', descEn: 'Two or more polypeptide chains joined together. Changes in pH or temperature cause denaturation.' },
  // Nucleic acid
  { id: 'backbone', nameVi: 'Khung đường – phosphate', nameEn: 'Sugar–phosphate backbone', ipa: '/ˈʃʊɡə ˈfɒsfeɪt ˈbækbəʊn/', color: '#94a3b8', stages: S.nucl, descVi: 'Các nucleotide nối với nhau bằng liên kết phosphodiester; hai chuỗi polynucleotide song song, ngược chiều.', descEn: 'Nucleotides are linked by phosphodiester bonds; the two strands are antiparallel.' },
  { id: 'at_pair', nameVi: 'Cặp A – T', nameEn: 'A–T base pair', ipa: '/eɪ tiː beɪs peə/', color: '#ef4444', stages: S.nucl, descVi: 'A của mạch này liên kết với T của mạch kia bằng 2 liên kết hydrogen.', descEn: 'Adenine pairs with thymine by two hydrogen bonds.' },
  { id: 'gc_pair', nameVi: 'Cặp G – C', nameEn: 'G–C base pair', ipa: '/dʒiː siː beɪs peə/', color: '#22c55e', stages: S.nucl, descVi: 'G liên kết với C bằng 3 liên kết hydrogen. Số A = T, số G = C.', descEn: 'Guanine pairs with cytosine by three hydrogen bonds; A = T and G = C.' },
  { id: 'nucleotide', nameVi: 'Nucleotide', nameEn: 'Nucleotide', ipa: '/ˈnjuːkliətaɪd/', color: '#f59e0b', stages: S.nucl, descVi: 'Gồm gốc phosphate, đường 5 carbon (deoxyribose ở DNA, ribose ở RNA) và một base nitơ.', descEn: 'A phosphate group, a 5-carbon sugar (deoxyribose in DNA, ribose in RNA) and a nitrogenous base.' },
  { id: 'rna', nameVi: 'RNA (một mạch)', nameEn: 'RNA (single strand)', ipa: '/ˌɑːr en ˈeɪ/', color: '#c084fc', stages: S.nucl, descVi: 'Một chuỗi polynucleotide; base A, U, G, C (không có T). mRNA làm khuôn, tRNA vận chuyển amino acid, rRNA cấu tạo ribosome.', descEn: 'One polynucleotide chain with bases A, U, G, C. mRNA, tRNA and rRNA have different roles.' },
];

/**
 * Bài 5 – pilot v4 cụm C: phân tử lớn lấp khung, phân biệt rõ bản chất,
 * theme daylight, màu trầm. Glucose vòng 6 cạnh có nhóm –OH; tinh bột chuỗi
 * XOẮN; glycogen PHÂN NHÁNH nhiều tầng; cellulose BÓ SỢI THẲNG song song có
 * liên kết H; triglyceride glycerol + ĐÚNG 3 đuôi (1 đuôi gấp khúc không no);
 * phospholipid đầu phosphate + ĐÚNG 2 đuôi kèm LỚP KÉP; steroid 4 vòng dính
 * nhau (3 vòng 6 + 1 vòng 5); protein xoắn α + phiến β mũi tên; DNA bậc
 * thang A–T 2 / G–C 3 liên kết H, RNA một mạch gấp kẹp tóc.
 */
const OrgBall: React.FC<{ p?: V3; r?: number; c: string; o?: number; s?: V3; rot?: V3; amp?: number; rough?: number }> =
  ({ p = [0, 0, 0], r = 0.3, c, o, s, rot, amp = 0.03, rough }) => {
    const geo = useMemo(() => organic(new THREE.SphereGeometry(r, 40, 30), amp * r, 2.6), [r, amp]);
    return (
      <mesh position={p} scale={s} rotation={rot} geometry={geo}>
        <M c={c} o={o} r={rough ?? 0.5} side={o !== undefined && o < 0.9 ? THREE.DoubleSide : undefined} />
      </mesh>
    );
  };

/** Chuỗi hạt phân tử: ống nối + hạt tại mỗi đơn vị */
const Chain: React.FC<{ pts: V3[]; r?: number; tubeR?: number; c: string; tubeC?: string; seg?: number }> =
  ({ pts, r = 0.14, tubeR = 0.07, c, tubeC, seg }) => (
    <group>
      <Tube pts={pts} r={tubeR} c={tubeC ?? c} seg={seg ?? Math.max(48, pts.length * 10)} />
      {pts.map((p, i) => <Ball key={i} p={p} r={r} c={c} />)}
    </group>
  );

const ringPts = (r: number, n: number, a0 = 0): V3[] =>
  Array.from({ length: n }, (_, i) => [Math.cos(a0 + (i / n) * Math.PI * 2) * r, Math.sin(a0 + (i / n) * Math.PI * 2) * r, 0] as V3);

/** Vòng glucose 6 cạnh: 5C + 1O trong vòng, nhóm –OH chĩa ra, nhánh –CH2OH */
const SugarRing: React.FC<{ p?: V3; r?: number; c?: string; rot?: V3; oh?: boolean }> =
  ({ p = [0, 0, 0], r = 0.55, c = '#d9a83c', rot, oh = true }) => {
    const pts = ringPts(r, 6, Math.PI / 2);
    return (
      <group position={p} rotation={rot}>
        <Tube pts={pts} r={r * 0.2} c={c} closed seg={96} />
        {pts.map((q, i) => (
          <Ball key={i} p={q} r={r * 0.4} c={i === 0 ? '#b23a2e' : c} />
        ))}
        {oh && pts.slice(1).map((q, i) => {
          const d = Math.hypot(q[0], q[1]) || 1;
          const o: V3 = [q[0] + (q[0] / d) * r * 0.52, q[1] + (q[1] / d) * r * 0.52, 0.06];
          return (
            <group key={i}>
              <Rod a={q} b={o} r={r * 0.11} c="#c9b896" />
              <Ball p={o} r={r * 0.24} c="#b23a2e" />
              <Ball p={[o[0] + (q[0] / d) * r * 0.3, o[1] + (q[1] / d) * r * 0.3, 0.1]} r={r * 0.15} c="#f4f1e8" />
            </group>
          );
        })}
        {/* nhánh –CH2OH ở đỉnh */}
        <Rod a={pts[1]} b={[pts[1][0] + r * 0.25, pts[1][1] + r * 0.85, 0]} r={r * 0.13} c={c} />
        <Ball p={[pts[1][0] + r * 0.28, pts[1][1] + r * 0.95, 0]} r={r * 0.34} c={c} />
        <Ball p={[pts[1][0] + r * 0.62, pts[1][1] + r * 1.2, 0.05]} r={r * 0.24} c="#b23a2e" />
      </group>
    );
  };

/** Đuôi acid béo: chuỗi hạt gợn sóng, tùy chọn gấp khúc (không no) + nối đôi */
const Tail: React.FC<{ from: V3; len?: number; c: string; kink?: boolean; dir?: V3 }> =
  ({ from, len = 1.9, c, kink, dir = [1, 0, 0] }) => {
    const n = 9;
    const pts: V3[] = Array.from({ length: n }, (_, i) => {
      const u = i / (n - 1);
      const bend = kink && u > 0.5 ? (u - 0.5) * 1.15 : 0;
      return [
        from[0] + dir[0] * u * len - dir[1] * bend * len * 0.55,
        from[1] + dir[1] * u * len + dir[0] * bend * len * 0.55 + Math.sin(i * 1.15) * 0.045 * dir[0],
        from[2] + Math.cos(i * 0.9) * 0.04,
      ] as V3;
    });
    return (
      <group>
        <Chain pts={pts} r={0.125} tubeR={0.06} c={c} />
        {kink && (
          <Rod a={[pts[4][0], pts[4][1] + 0.09, 0.07]} b={[pts[5][0], pts[5][1] + 0.09, 0.07]} r={0.028} c="#8c6a2e" />
        )}
      </group>
    );
  };

/** Mũi tên phiến β: dải dẹt đầu nhọn (extrude có vát mềm) */
const BetaArrow: React.FC<{ p: V3; len?: number; flip?: boolean; c?: string }> =
  ({ p, len = 2.9, flip, c = '#c47a6a' }) => {
    const geo = useMemo(() => {
      const w = 0.17, hl = 0.42, hw = 0.3;
      const sh = new THREE.Shape();
      sh.moveTo(-w, -len / 2);
      sh.lineTo(w, -len / 2);
      sh.lineTo(w, len / 2 - hl);
      sh.lineTo(hw, len / 2 - hl);
      sh.lineTo(0, len / 2);
      sh.lineTo(-hw, len / 2 - hl);
      sh.lineTo(-w, len / 2 - hl);
      sh.closePath();
      return new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.035, bevelSegments: 3 });
    }, [len]);
    return (
      <mesh position={p} rotation={[0, 0, flip ? Math.PI : 0]} geometry={geo}>
        <M c={c} r={0.5} />
      </mesh>
    );
  };

/** Tấm base nitơ lục giác dẹt */
const BasePlate: React.FC<{ p?: V3; r?: number; c: string; rot?: V3 }> =
  ({ p = [0, 0, 0], r = 0.34, c, rot }) => {
    const geo = useMemo(() => {
      const sh = new THREE.Shape();
      ringPts(r, 6, Math.PI / 6).forEach((q, i) => (i === 0 ? sh.moveTo(q[0], q[1]) : sh.lineTo(q[0], q[1])));
      sh.closePath();
      return new THREE.ExtrudeGeometry(sh, { depth: 0.09, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3 });
    }, [r]);
    return (
      <mesh position={p} rotation={rot} geometry={geo}>
        <M c={c} r={0.5} />
      </mesh>
    );
  };

const Scene: ModelDef['Scene'] = ({ t }) => {
  /* Timeline: từng phân nhóm phân tử trượt + co giãn lệch pha khi chuyển
     mốc (nhóm ra trượt một phía, nhóm vào trượt từ phía ngược lại). */
  const gw = (st: number, ph: number, px: number, py: number, dx: number, dy: number) => {
    const enter = st === 0 ? 1 : smootherstep(clamp01((t - (st - 1) - 0.15 - ph) / 0.7));
    const exit = st === 3 ? 1 : 1 - smootherstep(clamp01((t - st - 0.1 - ph) / 0.6));
    const w = enter * exit;
    const u = Math.max(-1, Math.min(1, t - st));
    return { s: w, to: [px + dx * u * (1.15 - w), py + dy * u * (1.15 - w), 0] as V3 };
  };
  /* Tinh bột: chuỗi glucose xoắn ốc đều, một nhánh ngắn (ít phân nhánh) */
  const starch = useMemo(() => Array.from({ length: 30 }, (_, i) => {
    const t = i * 0.62;
    return [Math.cos(t) * 0.46, -1.75 + i * 0.121, Math.sin(t) * 0.46] as V3;
  }), []);
  const starchBranch = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const t = 9.3 + i * 0.62;
    return [0.32 + Math.cos(t) * 0.3 + i * 0.05, -0.55 + i * 0.13, Math.sin(t) * 0.3] as V3;
  }), []);
  /* Glycogen: cây phân nhánh 3 tầng từ lõi trung tâm */
  const glyco = useMemo(() => {
    const segs: V3[][] = [];
    const ends: V3[] = [];
    const grow = (from: V3, dir: V3, len: number, depth: number, seed: number) => {
      const pts: V3[] = [from];
      let p = from;
      const steps = 3;
      for (let i = 1; i <= steps; i++) {
        p = [p[0] + dir[0] * (len / steps), p[1] + dir[1] * (len / steps), p[2] + dir[2] * (len / steps) * 0.5];
        pts.push(p);
      }
      segs.push(pts);
      if (depth === 0) { ends.push(p); return; }
      const base = Math.atan2(dir[1], dir[0]);
      [-0.62, 0.1, 0.66].forEach((da, k) => {
        if (depth < 3 && k === 1 && seed % 2 === 0) return;
        const a = base + da + Math.sin(seed * 3.1 + k) * 0.14;
        grow(p, [Math.cos(a), Math.sin(a), Math.sin(seed + k * 2.2) * 0.4], len * 0.72, depth - 1, seed + k + 1);
      });
    };
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.5;
      grow([0, 0, 0], [Math.cos(a), Math.sin(a), Math.sin(i * 2.4) * 0.35], 0.62, 2, i + 1);
    }
    return { segs, ends };
  }, []);
  /* Protein bậc 1 + bậc 3 */
  const prim = useMemo(() => Array.from({ length: 10 }, (_, i) =>
    [-0.95 + i * 0.21, Math.sin(i * 1.2) * 0.12, 0] as V3), []);
  const helix = useMemo(() => Array.from({ length: 64 }, (_, i) => {
    const t = i * 0.52;
    return [Math.cos(t) * 0.3, -1.55 + i * 0.049, Math.sin(t) * 0.3] as V3;
  }), []);
  const fold = useMemo(() => [
    [-0.5, -0.7, 0], [0.25, -0.85, 0.3], [0.62, -0.25, -0.25], [0.15, 0.35, 0.4],
    [-0.55, 0.3, -0.15], [-0.25, -0.15, 0.5], [0.4, 0.65, 0.05], [0.05, -0.45, -0.5],
    [-0.4, 0.8, 0.15], [0.3, 0.95, -0.2],
  ] as V3[], []);
  /* DNA / RNA */
  const seq = 'ATGCGTACGATCGC';
  const comp: Record<string, string> = { A: 'T', T: 'A', G: 'C', C: 'G' };
  const BASE_COL: Record<string, string> = { A: '#b23a2e', T: '#4a7fa5', G: '#5d8a4a', C: '#d9a83c' };
  const dna = useMemo(() => seq.split('').map((b, i) => {
    const t = i * 0.6, y = -1.95 + i * 0.3;
    return {
      b, y,
      a: [Math.cos(t) * 0.68, y, Math.sin(t) * 0.68] as V3,
      c: [Math.cos(t + Math.PI) * 0.68, y, Math.sin(t + Math.PI) * 0.68] as V3,
    };
  }), []);
  const rna = useMemo(() => {
    const pts: V3[] = [];
    for (let i = 0; i < 11; i++) pts.push([Math.sin(i * 0.75) * 0.3, -1.9 + i * 0.32, Math.cos(i * 0.75) * 0.18]);
    /* vòng kẹp tóc ở đỉnh: mạch gập ngược xuống */
    for (let i = 1; i <= 5; i++) {
      const a = (i / 5) * Math.PI;
      pts.push([0.42 + Math.sin(a) * 0.42, 1.62 + Math.cos(a) * 0.1 + Math.sin(a) * 0.28, 0.05]);
    }
    for (let i = 1; i <= 4; i++) pts.push([0.86 + Math.sin(i) * 0.08, 1.55 - i * 0.3, 0.05]);
    return pts;
  }, []);
  /* Steroid: 3 vòng 6 + 1 vòng 5 dính nhau chung cạnh */
  const steroidRings = useMemo(() => {
    const R = 0.56;
    return [
      ringPts(R, 6, 0).map(q => [q[0] - 1.06, q[1], 0] as V3),
      ringPts(R, 6, 0).map(q => [q[0] - 0.22, q[1] + 0.02, 0] as V3),
      ringPts(R, 6, 0).map(q => [q[0] + 0.62, q[1], 0] as V3),
      ringPts(0.46, 5, Math.PI / 2).map(q => [q[0] + 1.42, q[1] + 0.05, 0] as V3),
    ];
  }, []);

  return (
    <group>
      {/* ================= Carbohydrate ================= */}
      <>
        <Damp exact {...gw(0, 0.0, -3.3, 0, 2.6, 0.9)}>
          <Part id="glucose">
            <Bob amp={0.05} speed={1.3}>
              <SugarRing p={[0, 0.95, 0]} r={0.58} rot={[0.32, -0.25, 0]} />
            </Bob>
          </Part>
          <Part id="glycosidic">
            <SugarRing p={[-0.52, -1.35, 0]} r={0.34} oh={false} rot={[0.2, 0.2, 0]} />
            <SugarRing p={[0.52, -1.35, 0]} r={0.34} c="#c9a24a" oh={false} rot={[0.2, -0.2, 0]} />
            <Rod a={[-0.18, -1.35, 0.05]} b={[0, -1.28, 0.08]} r={0.05} c="#c47a3a" />
            <Rod a={[0, -1.28, 0.08]} b={[0.18, -1.35, 0.05]} r={0.05} c="#c47a3a" />
            <Ball p={[0, -1.27, 0.09]} r={0.11} c="#b23a2e" />
          </Part>
        </Damp>
        <Damp exact {...gw(0, 0.06, -1.1, 0, 2.6, 0.9)}>
          <Part id="starch">
            <Spin speed={0.35}>
              <Chain pts={starch} r={0.165} tubeR={0.085} c="#d9b45c" tubeC="#c9a24a" seg={220} />
              <Chain pts={starchBranch} r={0.14} tubeR={0.07} c="#d9b45c" tubeC="#c9a24a" />
            </Spin>
          </Part>
        </Damp>
        <Damp exact {...gw(0, 0.12, 1.1, 0.05, 2.6, 0.9)}>
          <Part id="glycogen">
            <Spin speed={0.22}>
              <OrgBall r={0.24} c="#a85a2e" amp={0.05} />
              {glyco.segs.map((pts, i) => (
                <Chain key={i} pts={pts} r={0.115} tubeR={0.055} c="#d98a4a" tubeC="#c47a3a" seg={36} />
              ))}
              {glyco.ends.map((p, i) => <Ball key={`e${i}`} p={p} r={0.14} c="#e8a85c" />)}
            </Spin>
          </Part>
        </Damp>
        <Damp exact {...gw(0, 0.18, 3.3, 0, 2.6, 0.9)}>
          <Part id="cellulose">
            {[-0.34, 0.34].map(z => [-0.36, 0, 0.36].map(x => {
              const pts: V3[] = Array.from({ length: 11 }, (_, i) => [x, -1.8 + i * 0.36, z]);
              return (
                <group key={`${x}${z}`}>
                  <Tube pts={pts} r={0.045} c="#5d7d3e" seg={48} />
                  {pts.map((p, i) => (
                    <OrgBall key={i} p={p} r={0.15} c={i % 2 ? '#7d9b52' : '#6d8f4a'}
                      s={[1.3, 0.72, 0.62]} rot={[0, 0, i % 2 ? 0.38 : -0.38]} amp={0.02} />
                  ))}
                </group>
              );
            }))}
            {/* liên kết hydrogen giữa các sợi song song */}
            {[-1.25, -0.15, 0.95].map(y => [-0.18, 0.18].map(x => (
              <Rod key={`${x}${y}`} a={[x - 0.12, y, 0.36]} b={[x + 0.12, y, 0.36]} r={0.016} c="#dfe9ec" />
            )))}
          </Part>
        </Damp>
        <Tag show={t < 0.45} p={[-1.1, -2.3, 0]} tone="amber">Chuỗi xoắn · helix</Tag>
        <Tag show={t < 0.45} p={[1.1, -2.3, 0]} tone="amber">Phân nhánh nhiều · branched</Tag>
        <Tag show={t < 0.45} p={[3.3, -2.3, 0]} tone="emerald">Bó sợi thẳng · straight fibres</Tag>
      </>

      {/* ================= Lipid ================= */}
      <>
        {/* Triglyceride: glycerol 3C + đúng 3 đuôi */}
        <Damp exact {...gw(1, 0.0, -3.5, 0.1, 2.6, 0.9)}>
          <Part id="glycerol">
            <Chain pts={[[0, 0.95, 0], [0, 0, 0], [0, -0.95, 0]]} r={0.21} tubeR={0.09} c="#c46a7d" tubeC="#a85568" />
          </Part>
          <Part id="fatty_acid">
            <Tail from={[0.32, 0.95, 0]} len={1.85} c="#7d9b6a" />
            <Tail from={[0.32, 0, 0]} len={1.85} c="#6d8f5a" />
            <Tail from={[0.32, -0.95, 0]} len={1.8} c="#8fae7d" kink />
            {[0.95, 0, -0.95].map((y, i) => (
              <group key={i}>
                <Rod a={[0.12, y, 0]} b={[0.32, y, 0]} r={0.05} c="#c9b896" />
                <Ball p={[0.22, y, 0.04]} r={0.095} c="#b23a2e" />
              </group>
            ))}
          </Part>
        </Damp>
        {/* Phospholipid: 1 phân tử lớn + lớp kép màng */}
        <Damp exact {...gw(1, 0.08, 0.25, 0, 2.6, 0.9)}>
          <Part id="phospholipid">
            <group position={[-0.95, 0, 0]}>
              <OrgBall p={[0, 1.15, 0]} r={0.36} c="#7d6ba8" amp={0.03} />
              <Ball p={[-0.2, 1.42, 0.18]} r={0.13} c="#b23a2e" />
              <Ball p={[0.24, 1.4, 0.1]} r={0.13} c="#b23a2e" />
              <Ball p={[0, 0.78, 0]} r={0.17} c="#c46a7d" />
              <Tail from={[-0.14, 0.62, 0]} len={1.85} c="#5d84a8" dir={[-0.16, -1, 0]} />
              <Tail from={[0.16, 0.62, 0]} len={1.85} c="#6d94b8" dir={[0.16, -1, 0]} />
            </group>
            {/* lớp kép: đầu ưa nước quay ra, đuôi kị nước quay vào */}
            {[0.05, 0.52, 0.99, 1.46].map(x => (
              <group key={x}>
                <Ball p={[x, 0.62, 0]} r={0.19} c="#7d6ba8" />
                <Chain pts={[[x - 0.08, 0.45, 0], [x - 0.1, 0.12, 0.03], [x - 0.06, -0.14, 0]]} r={0.075} tubeR={0.04} c="#5d84a8" seg={32} />
                <Chain pts={[[x + 0.08, 0.45, 0], [x + 0.1, 0.12, -0.03], [x + 0.06, -0.14, 0]]} r={0.075} tubeR={0.04} c="#6d94b8" seg={32} />
                <Ball p={[x, -0.78, 0]} r={0.19} c="#7d6ba8" />
                <Chain pts={[[x - 0.08, -0.61, 0], [x - 0.1, -0.3, -0.03], [x - 0.06, -0.04, 0]]} r={0.075} tubeR={0.04} c="#5d84a8" seg={32} />
                <Chain pts={[[x + 0.08, -0.61, 0], [x + 0.1, -0.3, 0.03], [x + 0.06, -0.04, 0]]} r={0.075} tubeR={0.04} c="#6d94b8" seg={32} />
              </group>
            ))}
            {[0.28, 0.75, 1.22].map(x => (
              <group key={`w${x}`}>
                <Ball p={[x, 1.05, 0.15]} r={0.07} c="#7fa8c4" o={0.8} />
                <Ball p={[x, -1.2, 0.15]} r={0.07} c="#7fa8c4" o={0.8} />
              </group>
            ))}
          </Part>
        </Damp>
        {/* Steroid 4 vòng dính */}
        <Damp exact {...gw(1, 0.16, 3.02, 0.15, 2.6, 0.9)}>
          <Part id="steroid">
            <group scale={0.62} rotation={[0.1, -0.28, 0.06]}>
              {steroidRings.map((pts, ri) => (
                <group key={ri}>
                  <Tube pts={pts} r={0.075} c={ri === 3 ? '#8a6bb8' : '#a88fc4'} closed seg={96} />
                  {pts.map((p, i) => <Ball key={i} p={p} r={0.105} c="#6d549e" />)}
                </group>
              ))}
              <Rod a={[-1.62, 0.28, 0]} b={[-1.92, 0.52, 0]} r={0.05} c="#c9b896" />
              <Ball p={[-2.0, 0.58, 0]} r={0.13} c="#b23a2e" />
              <Ball p={[-2.18, 0.72, 0]} r={0.085} c="#f4f1e8" />
              <Chain pts={[[1.82, 0.42, 0], [2.08, 0.64, 0], [2.34, 0.46, 0]]}
                r={0.1} tubeR={0.055} c="#8a6bb8" seg={48} />
            </group>
          </Part>
        </Damp>
        <Tag show={t > 0.5 && t < 1.45} p={[1.15, -1.85, 0]} tone="sky">Lớp kép màng · bilayer</Tag>
        <Tag show={t > 0.5 && t < 1.45} p={[-2.5, -2.15, 0]} tone="emerald">Đuôi gấp khúc = không no · unsaturated</Tag>
      </>

      {/* ================= Protein ================= */}
      <>
        <Damp exact {...gw(2, 0.0, -3.35, 0, 2.6, 0.9)}>
          <Part id="amino_acid">
            <group position={[0, 1.05, 0]}>
              <Ball r={0.22} c="#5b6670" />
              <Rod a={[0, 0, 0]} b={[-0.52, 0.12, 0]} r={0.05} c="#8a97a3" />
              <Ball p={[-0.68, 0.15, 0]} r={0.19} c="#4a7fa5" />
              <Ball p={[-0.88, 0.34, 0.08]} r={0.09} c="#f4f1e8" />
              <Ball p={[-0.9, -0.04, -0.05]} r={0.09} c="#f4f1e8" />
              <Rod a={[0, 0, 0]} b={[0.52, 0.12, 0]} r={0.05} c="#8a97a3" />
              <Ball p={[0.68, 0.15, 0]} r={0.18} c="#8a6a4a" />
              <Ball p={[0.86, 0.38, 0.05]} r={0.13} c="#b23a2e" />
              <Ball p={[0.9, -0.1, -0.02]} r={0.13} c="#c25e4a" />
              <Rod a={[0, 0, 0]} b={[0, 0.48, 0]} r={0.04} c="#8a97a3" />
              <Ball p={[0, 0.6, 0]} r={0.11} c="#f4f1e8" />
              <Rod a={[0, 0, 0]} b={[0, -0.5, 0.08]} r={0.05} c="#8a97a3" />
              <OrgBall p={[0, -0.72, 0.12]} r={0.24} c="#3d8a94" s={[1.15, 0.85, 0.9]} amp={0.06} />
            </group>
          </Part>
          <group position={[0, -1.15, 0]}>
            <Part id="primary">
              <Chain pts={prim} r={0.145} tubeR={0.05} c="#7fa8c4" tubeC="#d8dde0" seg={96} />
              {prim.map((p, i) => (
                <Ball key={i} p={[p[0], p[1] + (i % 2 ? 0.24 : -0.24), 0.05]} r={0.1}
                  c={['#c46a7d', '#d9a83c', '#7d9b6a', '#7d6ba8'][i % 4]} />
              ))}
            </Part>
            <Part id="peptide">
              {prim.slice(0, -1).map((p, i) => (
                <Ball key={i} p={[(p[0] + prim[i + 1][0]) / 2, (p[1] + prim[i + 1][1]) / 2, 0.07]} r={0.065} c="#f4f1e8" />
              ))}
            </Part>
          </group>
        </Damp>
        <Damp exact {...gw(2, 0.05, -1.55, 0, 2.6, 0.9)}>
          <Part id="secondary">
            <Spin speed={0.4}>
              <Tube pts={helix} r={0.155} c="#c46a7d" seg={220} />
              {Array.from({ length: 7 }).map((_, i) => {
                const a = helix[i * 8], b = helix[i * 8 + 7];
                return <Rod key={i} a={[a[0] * 0.55, a[1], a[2] * 0.55]} b={[b[0] * 0.55, b[1], b[2] * 0.55]} r={0.018} c="#dfe9ec" />;
              })}
            </Spin>
          </Part>
        </Damp>
        <Damp exact {...gw(2, 0.1, -0.05, 0, 2.6, 0.9)}>
          <Part id="secondary">
            {[-0.54, -0.18, 0.18, 0.54].map((x, k) => (
              <BetaArrow key={k} p={[x, 0, k % 2 ? 0.1 : -0.04]} len={3.1} flip={k % 2 === 1}
                c={k % 2 ? '#b85f4e' : '#c47a6a'} />
            ))}
            {[-0.36, 0, 0.36].map(x => [-1.05, -0.35, 0.35, 1.05].map(y => (
              <Rod key={`${x}${y}`} a={[x - 0.09, y, 0.12]} b={[x + 0.09, y, 0.12]} r={0.016} c="#dfe9ec" />
            )))}
          </Part>
        </Damp>
        <Damp exact {...gw(2, 0.15, 1.65, 0, 2.6, 0.9)}>
          <Part id="tertiary">
            <Spin speed={0.3}>
              <Tube pts={fold} r={0.16} c="#b85a74" seg={160} />
              <Tube pts={Array.from({ length: 26 }, (_, i) => {
                const t = i * 0.55;
                return [0.52 + Math.cos(t) * 0.16, -0.75 + i * 0.045, 0.35 + Math.sin(t) * 0.16] as V3;
              })} r={0.085} c="#c46a7d" seg={120} />
              <Rod a={[-0.5, -0.7, 0.1]} b={[0.3, 0.95, -0.1]} r={0.03} c="#d9a83c" />
              <Ball p={[-0.5, -0.7, 0.1]} r={0.07} c="#d9a83c" />
              <Ball p={[0.3, 0.95, -0.1]} r={0.07} c="#d9a83c" />
            </Spin>
          </Part>
        </Damp>
        <Damp exact {...gw(2, 0.2, 3.4, 0, 2.6, 0.9)}>
          <Part id="quaternary">
            <Spin speed={0.28}>
              {([[-0.42, 0.48, 0.1], [0.44, 0.5, -0.12], [-0.44, -0.5, -0.1], [0.42, -0.48, 0.14]] as V3[]).map((p, i) => (
                <group key={i} position={p}>
                  <group scale={0.54} rotation={[0, i * 1.7, i * 0.6]}>
                    <Tube pts={fold} r={0.3} c={i % 2 ? '#7d84a8' : '#b85a5a'} seg={110} />
                  </group>
                  <Cyl p={[0.1, 0.0, 0.4]} rt={0.13} h={0.05} c="#8c2b23" rot={[Math.PI / 2, 0, 0]} />
                  <Ball p={[0.1, 0.0, 0.44]} r={0.05} c="#d98a4a" s={[1, 1, 0.5]} />
                </group>
              ))}
            </Spin>
          </Part>
        </Damp>
        <Tag show={t > 1.5 && t < 2.45} p={[-1.55, -2.15, 0]} tone="rose">Xoắn α · α-helix</Tag>
        <Tag show={t > 1.5 && t < 2.45} p={[-0.05, -2.15, 0]} tone="rose">Phiến β · β-sheet</Tag>
      </>

      {/* ================= Nucleic acid ================= */}
      <>
        <Damp exact {...gw(3, 0.0, -3.25, 0.1, 2.6, 0.9)}>
          <Part id="nucleotide">
            <OrgBall p={[0, 1.25, 0]} r={0.3} c="#c47a3a" amp={0.03} />
            <Ball p={[-0.3, 1.5, 0.12]} r={0.14} c="#b23a2e" />
            <Ball p={[0.32, 1.48, 0.05]} r={0.14} c="#b23a2e" />
            <Ball p={[0.05, 1.62, -0.15]} r={0.14} c="#c25e4a" />
            <Rod a={[0, 1.0, 0]} b={[0, 0.45, 0]} r={0.06} c="#8a97a3" />
            <group position={[0, 0, 0]}>
              <Tube pts={ringPts(0.36, 5, Math.PI / 2)} r={0.07} c="#d8dde0" closed seg={80} />
              {ringPts(0.36, 5, Math.PI / 2).map((p, i) => (
                <Ball key={i} p={p} r={0.13} c={i === 0 ? '#b23a2e' : '#e8e2d2'} />
              ))}
            </group>
            <Rod a={[0.3, -0.25, 0]} b={[0.62, -0.62, 0]} r={0.06} c="#8a97a3" />
            <BasePlate p={[0.78, -1.05, -0.05]} r={0.42} c="#b23a2e" rot={[0.15, -0.2, 0.3]} />
          </Part>
        </Damp>
        <Damp exact {...gw(3, 0.08, -0.45, 0, 2.6, 0.9)}>
          <Spin speed={0.3}>
            <Part id="backbone">
              <Tube pts={dna.map(d => d.a)} r={0.085} c="#5d84a8" seg={180} />
              <Tube pts={dna.map(d => d.c)} r={0.085} c="#7fa8c4" seg={180} />
              {dna.map((d, i) => (
                <group key={i}>
                  <Ball p={d.a} r={0.13} c={i % 2 ? '#c47a3a' : '#e8e2d2'} />
                  <Ball p={d.c} r={0.13} c={i % 2 ? '#e8e2d2' : '#c47a3a'} />
                </group>
              ))}
            </Part>
            {dna.map((d, i) => {
              const pair = d.b === 'A' || d.b === 'T' ? 'at_pair' : 'gc_pair';
              const nH = pair === 'at_pair' ? 2 : 3;
              const dir: V3 = [d.c[0] - d.a[0], 0, d.c[2] - d.a[2]];
              const dl = Math.hypot(dir[0], dir[2]) || 1;
              const perp: V3 = [-dir[2] / dl, 0, dir[0] / dl];
              const mid: V3 = [0, d.y, 0];
              return (
                <Part key={i} id={pair}>
                  <Rod a={d.a} b={[mid[0] - dir[0] / dl * 0.09, d.y, mid[2] - dir[2] / dl * 0.09]} r={0.075} c={BASE_COL[d.b]} />
                  <Rod a={[mid[0] + dir[0] / dl * 0.09, d.y, mid[2] + dir[2] / dl * 0.09]} b={d.c} r={0.075} c={BASE_COL[comp[d.b]]} />
                  {Array.from({ length: nH }).map((_, k) => {
                    const off = (k - (nH - 1) / 2) * 0.11;
                    return (
                      <Rod key={k}
                        a={[mid[0] - dir[0] / dl * 0.09 + perp[0] * off, d.y + off * 0.4, mid[2] - dir[2] / dl * 0.09 + perp[2] * off]}
                        b={[mid[0] + dir[0] / dl * 0.09 + perp[0] * off, d.y + off * 0.4, mid[2] + dir[2] / dl * 0.09 + perp[2] * off]}
                        r={0.02} c="#f4f1e8" />
                    );
                  })}
                </Part>
              );
            })}
          </Spin>
        </Damp>
        <Damp exact {...gw(3, 0.16, 2.55, 0, 2.6, 0.9)}>
          <Part id="rna">
            <Bob amp={0.05} speed={1.1}>
              <Tube pts={rna} r={0.08} c="#8a6bb8" seg={200} />
              {rna.map((p, i) => (
                <group key={i}>
                  <Ball p={p} r={0.125} c={i % 2 ? '#a88fc4' : '#c47a3a'} />
                  {i < 11 && (
                    <group>
                      <Rod a={p} b={[p[0] + 0.36, p[1], p[2] + 0.05]} r={0.05}
                        c={['#b23a2e', '#7d6ba8', '#5d8a4a', '#d9a83c'][i % 4]} />
                      <Ball p={[p[0] + 0.44, p[1], p[2] + 0.06]} r={0.1}
                        c={['#b23a2e', '#7d6ba8', '#5d8a4a', '#d9a83c'][i % 4]} s={[1.25, 0.8, 0.55]} />
                    </group>
                  )}
                </group>
              ))}
            </Bob>
          </Part>
        </Damp>
        <Tag show={t > 2.5} p={[-0.45, -2.45, 0]} tone="sky">A–T: 2 liên kết H · G–C: 3 liên kết H</Tag>
        <Tag show={t > 2.5} p={[2.9, -2.45, 0]} tone="slate">A · U · G · C (không có T)</Tag>
      </>

      {/* Nhãn chính thoáng; phụ onlySelected */}
      <Label id="glucose" p={kfV3(t, [[-3.3, 2.6, 0], [-4.85, 3.87, 0], [-5.37, 4.27, 0], [-5.89, 4.67, 0]])} anchor={kfV3(t, [[-3.3, 1.95, 0], [-4.18, 2.67, 0], [-4.47, 2.89, 0], [-4.76, 3.12, 0]])} />
      <Label id="glycosidic" p={kfV3(t, [[-3.3, -2.35, 0], [-4.85, -1.09, 0], [-5.37, -0.68, 0], [-5.89, -0.28, 0]])} anchor={kfV3(t, [[-3.3, -1.55, 0], [-4.18, -0.83, 0], [-4.47, -0.61, 0], [-4.76, -0.38, 0]])} />
      <Label id="starch" p={kfV3(t, [[-1.1, 2.6, 0], [-2.65, 3.87, 0], [-3.17, 4.27, 0], [-3.69, 4.67, 0]])} anchor={kfV3(t, [[-1.1, 1.95, 0], [-1.98, 2.67, 0], [-2.27, 2.89, 0], [-2.56, 3.12, 0]])} />
      <Label id="glycogen" p={kfV3(t, [[1.1, 2.6, 0], [2.65, 3.87, 0], [3.17, 4.27, 0], [3.69, 4.67, 0]])} anchor={kfV3(t, [[1.1, 1.85, 0], [1.98, 2.57, 0], [2.27, 2.79, 0], [2.56, 3.02, 0]])} />
      <Label id="cellulose" p={kfV3(t, [[3.3, 2.6, 0], [4.85, 3.87, 0], [5.37, 4.27, 0], [5.89, 4.67, 0]])} anchor={kfV3(t, [[3.3, 1.95, 0], [4.18, 2.67, 0], [4.47, 2.89, 0], [4.76, 3.12, 0]])} />

      <Label id="glycerol" p={kfV3(t, [[-5.45, 0.69, 0], [-3.9, 1.95, 0], [-5.45, 3.21, 0], [-5.97, 3.62, 0]])} anchor={kfV3(t, [[-4.38, 0.48, 0], [-3.5, 1.2, 0], [-4.38, 1.92, 0], [-4.67, 2.14, 0]])} />
      <Label id="fatty_acid" p={kfV3(t, [[-3.7, -2.96, 0.3], [-2.15, -1.7, 0.3], [-3.7, -0.44, 0.3], [-4.22, -0.03, 0.3]])} anchor={kfV3(t, [[-2.98, -1.56, 0.1], [-2.1, -0.85, 0.1], [-2.98, -0.13, 0.1], [-3.27, 0.09, 0.1]])} />
      <Label id="phospholipid" p={kfV3(t, [[-1.65, 1.19, 0], [-0.1, 2.45, 0], [-1.65, 3.71, 0], [-2.17, 4.12, 0]])} anchor={kfV3(t, [[-1.58, 0.89, 0], [-0.7, 1.6, 0], [-1.58, 2.32, 0], [-1.87, 2.54, 0]])} />
      <Label id="steroid" p={kfV3(t, [[4.57, 0.34, 0], [3.02, 1.6, 0], [4.57, 2.87, 0], [5.09, 3.27, 0]])} anchor={kfV3(t, [[3.9, 0.03, 0], [3.02, 0.75, 0], [3.9, 1.47, 0], [4.19, 1.69, 0]])} />

      <Label id="amino_acid" p={kfV3(t, [[-5.42, 0.98, 0], [-4.9, 1.39, 0], [-3.35, 2.65, 0], [-4.9, 3.92, 0]])} anchor={kfV3(t, [[-4.52, 0.91, 0], [-4.23, 1.14, 0], [-3.35, 1.85, 0], [-4.23, 2.57, 0]])} />
      <Label id="primary" p={kfV3(t, [[-5.42, -3.72, 0], [-4.9, -3.31, 0], [-3.35, -2.05, 0], [-4.9, -0.78, 0]])} anchor={kfV3(t, [[-4.52, -2.29, 0], [-4.23, -2.07, 0], [-3.35, -1.35, 0], [-4.23, -0.64, 0]])} />
      <Label id="peptide" p={kfV3(t, [[-4.32, -2.52, 0.4], [-3.8, -2.11, 0.4], [-2.25, -0.85, 0.4], [-3.8, 0.41, 0.4]])} anchor={kfV3(t, [[-3.92, -2.04, 0.1], [-3.63, -1.82, 0.1], [-2.75, -1.1, 0.1], [-3.63, -0.39, 0.1]])} onlySelected />
      <Label id="secondary" p={kfV3(t, [[-2.87, 0.93, 0], [-2.35, 1.34, 0], [-0.8, 2.6, 0], [-2.35, 3.87, 0]])} anchor={kfV3(t, [[-2.07, 0.86, 0], [-1.78, 1.08, 0], [-0.9, 1.8, 0], [-1.78, 2.52, 0]])} />
      <Label id="tertiary" p={kfV3(t, [[3.72, 0.68, 0], [3.2, 1.09, 0], [1.65, 2.35, 0], [3.2, 3.62, 0]])} anchor={kfV3(t, [[2.82, 0.21, 0], [2.53, 0.43, 0], [1.65, 1.15, 0], [2.53, 1.86, 0]])} />
      <Label id="quaternary" p={kfV3(t, [[5.47, 0.48, 0], [4.95, 0.89, 0], [3.4, 2.15, 0], [4.95, 3.42, 0]])} anchor={kfV3(t, [[4.57, 0.16, 0], [4.28, 0.39, 0], [3.4, 1.1, 0], [4.28, 1.82, 0]])} />

      <Label id="nucleotide" p={kfV3(t, [[-5.84, 0.53, 0], [-5.32, 0.93, 0], [-4.8, 1.34, 0], [-3.25, 2.6, 0]])} anchor={kfV3(t, [[-4.71, 0.68, 0], [-4.42, 0.91, 0], [-4.13, 1.14, 0], [-3.25, 1.85, 0]])} />
      <Label id="backbone" p={kfV3(t, [[-3.04, 0.68, 0], [-2.52, 1.08, 0], [-2, 1.49, 0], [-0.45, 2.75, 0]])} anchor={kfV3(t, [[-1.91, 0.88, 0], [-1.62, 1.11, 0], [-1.33, 1.33, 0], [-0.45, 2.05, 0]])} />
      <Label id="at_pair" p={kfV3(t, [[-4.54, -1.32, 0.4], [-4.02, -0.92, 0.4], [-3.5, -0.51, 0.4], [-1.95, 0.75, 0.4]])} anchor={kfV3(t, [[-2.51, -0.62, 0.2], [-2.22, -0.39, 0.2], [-1.93, -0.17, 0.2], [-1.05, 0.55, 0.2]])} />
      <Label id="gc_pair" p={kfV3(t, [[3.64, -2.82, 0.4], [3.12, -2.42, 0.4], [2.6, -2.01, 0.4], [1.05, -0.75, 0.4]])} anchor={kfV3(t, [[1.61, -1.72, 0.2], [1.32, -1.49, 0.2], [1.03, -1.27, 0.2], [0.15, -0.55, 0.2]])} />
      <Label id="rna" p={kfV3(t, [[5.44, 0.68, 0], [4.92, 1.08, 0], [4.4, 1.49, 0], [2.85, 2.75, 0]])} anchor={kfV3(t, [[4.31, 0.88, 0], [4.02, 1.11, 0], [3.73, 1.33, 0], [2.85, 2.05, 0]])} />
    </group>
  );
};

const def: ModelDef = {
  id: 'm05_biomolecules',
  titleVi: 'Các phân tử sinh học',
  titleEn: 'Biological molecules',
  source: 'SGK Sinh học 10 KNTT – Bài 5, tr. 28–40',
  parts,
  stages: [
    { titleVi: 'Carbohydrate – chất đường bột', titleEn: 'Carbohydrates', descVi: 'Đường đơn (glucose, fructose, galactose), đường đôi (liên kết glycosidic), đường đa (tinh bột, glycogen, cellulose, chitin).', descEn: 'Monosaccharides, disaccharides (glycosidic bond) and polysaccharides (starch, glycogen, cellulose, chitin).' },
    { titleVi: 'Lipid – chất béo', titleEn: 'Lipids', descVi: 'Đặc tính chung là kị nước: mỡ và dầu (glycerol + 3 acid béo), phospholipid (lưỡng cực, tạo màng), steroid (4 vòng carbon).', descEn: 'All are hydrophobic: fats and oils, phospholipids (form membranes) and steroids (four carbon rings).' },
    { titleVi: 'Protein – chất đạm', titleEn: 'Proteins', descVi: 'Đơn phân là amino acid nối bằng liên kết peptide; 4 bậc cấu trúc; cấu trúc không gian quy định chức năng.', descEn: 'Amino acids joined by peptide bonds; four levels of structure; the 3D shape determines function.' },
    { titleVi: 'Nucleic acid – DNA và RNA', titleEn: 'Nucleic acids – DNA and RNA', descVi: 'DNA: hai chuỗi polynucleotide song song ngược chiều, A–T (2 liên kết H), G–C (3 liên kết H). RNA: một chuỗi, base A, U, G, C.', descEn: 'DNA: two antiparallel strands with A–T and G–C pairs. RNA: one strand with A, U, G, C.' },
  ],
  Scene,
  camera: [0, 0.35, 9.6],
  timeline: true,
  sceneCuts: [0, 1, 2], // chuyển cảnh sạch, không morph: carbohydrate/lipid/protein/nucleic acid là các nhóm phân tử khác nhau
  autoRotate: false,
  theme: 'daylight',
  stageInterval: 5000,
};
export default def;
