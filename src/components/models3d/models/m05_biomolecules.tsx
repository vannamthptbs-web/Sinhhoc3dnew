import React, { useMemo } from 'react';
import { ModelDef, Part, Label, Ball, Rod, Tube, Damp, Spin, Bob } from '../engine';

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

const BASE_COL: Record<string, string> = { A: '#ef4444', T: '#3b82f6', G: '#22c55e', C: '#f59e0b' };

/* Dựng lại cụm 2 theo hình tham chiếu: khối cầu/chuỗi hạt pastel bo tròn, cấm đĩa lục giác thô */
const ringPts = (cx: number, cy: number, r: number, n: number, a0 = 0): V3[] =>
  Array.from({ length: n }, (_, i) => [cx + Math.cos(a0 + (i / n) * Math.PI * 2) * r, cy + Math.sin(a0 + (i / n) * Math.PI * 2) * r, 0] as V3);

/** Vòng đường 6 cạnh dạng chuỗi hạt mềm (glucose) */
const SugarRing: React.FC<{ p: V3; c: string; r?: number; rot?: V3 }> = ({ p, c, r = 0.34, rot }) => {
  const pts = ringPts(0, 0, r, 6, Math.PI / 2);
  return (
    <group position={p} rotation={rot}>
      <Tube pts={pts} r={r * 0.22} c={c} closed seg={72} />
      {pts.map((q, i) => <Ball key={i} p={q} r={r * 0.42} c={i === 0 ? '#fb923c' : c} />)}
      <Ball p={[0, r * 1.55, 0]} r={r * 0.45} c="#fb923c" />
      <Rod a={[0, r, 0]} b={[0, r * 1.45, 0]} r={r * 0.16} c="#fb923c" />
    </group>
  );
};

/** Chuỗi hạt acid béo mềm */
const Tail: React.FC<{ from: V3; dir?: number; c: string; kink?: boolean; n?: number }> = ({ from, dir = 1, c, kink, n = 7 }) => {
  const pts: V3[] = Array.from({ length: n }, (_, i) => [
    from[0] + dir * i * 0.21,
    from[1] + Math.sin(i * 1.1) * 0.05 - (kink && i > 3 ? (i - 3) * 0.16 : 0),
    from[2] + Math.cos(i * 0.9) * 0.04,
  ]);
  return (
    <group>
      <Tube pts={pts} r={0.055} c={c} seg={64} />
      {pts.map((q, i) => <Ball key={i} p={q} r={0.105} c={c} />)}
    </group>
  );
};

const Scene: ModelDef['Scene'] = ({ stage }) => {
  const starch = useMemo(() => Array.from({ length: 22 }, (_, i) => [Math.cos(i * 0.75) * 0.34, -1.05 + i * 0.1, Math.sin(i * 0.75) * 0.34] as V3), []);
  const glyco = useMemo(() => [
    Array.from({ length: 8 }, (_, i) => [Math.sin(i * 0.8) * 0.12, -1.05 + i * 0.3, 0] as V3),
    Array.from({ length: 5 }, (_, i) => [0.1 + i * 0.24, -0.25 + i * 0.2, 0.06] as V3),
    Array.from({ length: 5 }, (_, i) => [-0.08 - i * 0.24, 0.35 + i * 0.2, -0.06] as V3),
    Array.from({ length: 4 }, (_, i) => [0.05 + i * 0.22, 0.75 + i * 0.18, 0.1] as V3),
  ], []);
  const prim = useMemo(() => Array.from({ length: 9 }, (_, i) => [-0.95 + i * 0.24, Math.sin(i * 1.15) * 0.13, 0] as V3), []);
  const helix = useMemo(() => Array.from({ length: 60 }, (_, i) => [Math.cos(i * 0.55) * 0.27, -0.95 + i * 0.033, Math.sin(i * 0.55) * 0.27] as V3), []);
  const fold = useMemo(() => [[-0.45, -0.55, 0], [0.3, -0.65, 0.25], [0.55, 0, -0.2], [0, 0.45, 0.35], [-0.55, 0.25, -0.1], [-0.2, -0.1, 0.45], [0.35, 0.55, 0], [0.1, -0.35, -0.45], [-0.35, 0.65, 0.1]] as V3[], []);
  const seq = 'ATGCGTACGATC';
  const dna = useMemo(() => seq.split('').map((b, i) => {
    const t = i * 0.62, y = -1.65 + i * 0.29;
    return { b, y, a: [Math.cos(t) * 0.68, y, Math.sin(t) * 0.68] as V3, c: [Math.cos(t + Math.PI) * 0.68, y, Math.sin(t + Math.PI) * 0.68] as V3 };
  }), []);
  const comp: Record<string, string> = { A: 'T', T: 'A', G: 'C', C: 'G' };
  const rna = useMemo(() => Array.from({ length: 12 }, (_, i) => [2.55 + Math.sin(i * 0.85) * 0.32, -1.55 + i * 0.27, Math.cos(i * 0.85) * 0.25] as V3), []);
  // Steroid: 3 vòng 6 + 1 vòng 5 dính nhau, chung cạnh (không phải 5 vòng như hình tham chiếu vẽ thừa)
  const steroidRings = useMemo(() => {
    const R = 0.36;
    return [ringPts(-0.68, 0, R, 6), ringPts(-0.14, 0.31, R, 6), ringPts(0.4, 0, R, 6), ringPts(0.9, 0.12, 0.29, 5, Math.PI)];
  }, []);

  return (
    <group>
      {/* ---------- Carbohydrate ---------- */}
      <Damp s={stage === 0 ? 1 : 0}>
        <group position={[-3.25, 0.35, 0]}>
          <Part id="glucose"><Bob amp={0.05}><SugarRing p={[0, 0.35, 0]} c="#fde047" r={0.42} /></Bob></Part>
          <Part id="glycosidic">
            <SugarRing p={[-0.42, -1.15, 0]} c="#fde047" r={0.3} />
            <SugarRing p={[0.42, -1.15, 0]} c="#facc15" r={0.3} />
            <Rod a={[-0.12, -1.15, 0]} b={[0.12, -1.15, 0]} r={0.055} c="#f97316" />
            <Ball p={[0, -1.15, 0]} r={0.09} c="#ef4444" />
          </Part>
        </group>
        <group position={[-1.25, 0, 0]}>
          <Part id="starch">
            <Spin speed={0.35}>
              <Tube pts={starch} r={0.09} c="#fde68a" seg={140} />
              {starch.filter((_, i) => i % 2 === 0).map((p, i) => <Ball key={i} p={p} r={0.14} c="#fde047" />)}
            </Spin>
          </Part>
        </group>
        <group position={[0.75, 0, 0]}>
          <Part id="glycogen">
            {glyco.map((arr, k) => (
              <group key={k}>
                <Tube pts={arr} r={0.07} c="#fb923c" seg={64} />
                {arr.map((p, i) => <Ball key={i} p={p} r={0.12} c="#fdba74" />)}
              </group>
            ))}
          </Part>
        </group>
        <group position={[2.85, 0, 0]}>
          <Part id="cellulose">
            {[-0.38, 0, 0.38].map(z => [-0.24, 0.24].map(x => {
              const pts: V3[] = Array.from({ length: 7 }, (_, i) => [x, -1.05 + i * 0.35, z]);
              return (
                <group key={`${x}${z}`}>
                  <Tube pts={pts} r={0.055} c="#84cc16" seg={48} />
                  {pts.map((p, i) => <Ball key={i} p={p} r={0.11} c="#a3e635" />)}
                </group>
              );
            }))}
          </Part>
        </group>
      </Damp>

      {/* ---------- Lipid ---------- */}
      <Damp s={stage === 1 ? 1 : 0}>
        {/* Triglyceride: glycerol 3 carbon, đúng 3 đuôi acid béo nối vào 3 C, không đoạn thừa */}
        <group position={[-3.1, 0.15, 0]}>
          <Part id="glycerol">
            <Tube pts={[[0, 0.55, 0], [0, 0, 0], [0, -0.55, 0]]} r={0.09} c="#f9a8d4" seg={32} />
            {[0.55, 0, -0.55].map((y, i) => <Ball key={i} p={[0, y, 0]} r={0.19} c="#f472b6" />)}
          </Part>
          <Part id="fatty_acid">
            <Tail from={[0.28, 0.55, 0]} c="#86efac" />
            <Tail from={[0.28, 0, 0]} c="#4ade80" />
            <Tail from={[0.28, -0.55, 0]} c="#86efac" kink />
            {[0.55, 0, -0.55].map((y, i) => <Ball key={i} p={[0.2, y, 0]} r={0.085} c="#ef4444" />)}
          </Part>
        </group>
        {/* Phospholipid: đầu phosphate tím + đúng 2 đuôi, kèm lớp kép thu nhỏ */}
        <group position={[0.55, 0.1, 0]}>
          <Part id="phospholipid">
            <Ball p={[-0.75, 0.95, 0]} r={0.3} c="#c084fc" />
            <Ball p={[-0.75, 0.62, 0]} r={0.16} c="#f9a8d4" />
            <group position={[-0.55, 0.45, 0]} rotation={[0, 0, -Math.PI / 2 + 0.18]}><Tail from={[0, 0, 0]} c="#60a5fa" n={6} /></group>
            <group position={[-0.95, 0.45, 0]} rotation={[0, 0, -Math.PI / 2 - 0.18]}><Tail from={[0, 0, 0]} c="#93c5fd" n={6} /></group>
            {/* lớp kép thu nhỏ bên phải */}
            {[0.35, 0.85, 1.35].map(x => (
              <group key={x}>
                <Ball p={[x, 0.55, 0]} r={0.17} c="#c084fc" />
                <Rod a={[x - 0.07, 0.42, 0]} b={[x - 0.07, -0.05, 0]} r={0.035} c="#93c5fd" />
                <Rod a={[x + 0.07, 0.42, 0]} b={[x + 0.07, -0.05, 0]} r={0.035} c="#93c5fd" />
                <Ball p={[x, -0.55, 0]} r={0.17} c="#c084fc" />
                <Rod a={[x - 0.07, -0.42, 0]} b={[x - 0.07, 0.02, 0]} r={0.035} c="#60a5fa" />
                <Rod a={[x + 0.07, -0.42, 0]} b={[x + 0.07, 0.02, 0]} r={0.035} c="#60a5fa" />
              </group>
            ))}
          </Part>
        </group>
        <group position={[2.95, -0.15, 0]}>
          <Part id="steroid">
            <group rotation={[0.12, -0.3, 0]}>
              {steroidRings.map((pts, ri) => (
                <group key={ri}>
                  <Tube pts={pts} r={0.05} c={ri === 3 ? '#a855f7' : '#d8b4fe'} closed seg={72} />
                  {pts.map((p, i) => <Ball key={i} p={p} r={0.075} c="#9333ea" />)}
                </group>
              ))}
              <Ball p={[-1.12, 0.3, 0]} r={0.1} c="#ef4444" />
              <Ball p={[-1.26, 0.45, 0]} r={0.065} c="#f8fafc" />
              <Tube pts={[[1.15, 0.3, 0], [1.38, 0.5, 0], [1.58, 0.35, 0]]} r={0.045} c="#d8b4fe" seg={32} />
            </group>
          </Part>
        </group>
      </Damp>

      {/* ---------- Protein ---------- */}
      <Damp s={stage === 2 ? 1 : 0}>
        <group position={[-3.1, 1.0, 0]}>
          <Part id="amino_acid">
            <Ball r={0.17} c="#64748b" />
            <Rod a={[0, 0, 0]} b={[-0.42, 0.05, 0]} r={0.04} c="#94a3b8" /><Ball p={[-0.52, 0.06, 0]} r={0.15} c="#60a5fa" />
            <Rod a={[0, 0, 0]} b={[0.42, 0.05, 0]} r={0.04} c="#94a3b8" /><Ball p={[0.52, 0.06, 0]} r={0.15} c="#f87171" />
            <Rod a={[0, 0, 0]} b={[0, 0.38, 0]} r={0.03} c="#94a3b8" /><Ball p={[0, 0.46, 0]} r={0.09} c="#f8fafc" />
            <Rod a={[0, 0, 0]} b={[0, -0.42, 0]} r={0.04} c="#94a3b8" /><Ball p={[0, -0.56, 0]} r={0.17} c="#22d3ee" />
          </Part>
        </group>
        <group position={[-2.95, -0.95, 0]}>
          <Part id="primary">
            <Tube pts={prim} r={0.045} c="#e2e8f0" seg={72} />
            {prim.map((p, i) => <Ball key={i} p={p} r={0.12} c={['#60a5fa', '#f9a8d4', '#fde047', '#6ee7b7'][i % 4]} />)}
          </Part>
          <Part id="peptide">
            {prim.slice(0, -1).map((p, i) => <Ball key={i} p={[(p[0] + prim[i + 1][0]) / 2, (p[1] + prim[i + 1][1]) / 2, 0]} r={0.055} c="#f8fafc" />)}
          </Part>
        </group>
        <group position={[-1.0, 0, 0]}>
          <Part id="secondary">
            <Spin speed={0.45}><Tube pts={helix} r={0.11} c="#f9a8d4" seg={180} /></Spin>
          </Part>
        </group>
        <group position={[0.15, 0, 0]}>
          <Part id="secondary">
            {/* Phiến gấp β: 3 dải mũi tên hồng đào song song */}
            {[-0.34, 0, 0.34].map((x, k) => (
              <group key={k}>
                <Tube pts={Array.from({ length: 9 }, (_, i) => [x + (i % 2 ? 0.07 : -0.07), -0.9 + i * 0.2, 0] as V3)} r={0.085} c="#fda4af" seg={72} />
                <mesh position={[x, 0.88, 0]}>
                  <coneGeometry args={[0.16, 0.34, 32]} />
                  <meshPhysicalMaterial color="#fb7185" roughness={0.3} clearcoat={0.6} />
                </mesh>
              </group>
            ))}
            {Array.from({ length: 5 }).map((_, i) => (
              <group key={i}>
                <Rod a={[-0.24, -0.65 + i * 0.32, 0]} b={[-0.1, -0.65 + i * 0.32, 0]} r={0.016} c="#e0f2fe" />
                <Rod a={[0.1, -0.65 + i * 0.32, 0]} b={[0.24, -0.65 + i * 0.32, 0]} r={0.016} c="#e0f2fe" />
              </group>
            ))}
          </Part>
        </group>
        <group position={[1.35, 0, 0]}>
          <Part id="tertiary"><Spin speed={0.3}><Tube pts={fold} r={0.13} c="#f472b6" seg={120} /></Spin></Part>
        </group>
        <group position={[3.05, 0, 0]}>
          <Part id="quaternary">
            <Spin speed={0.3}>
              {[[-0.36, 0.36, 0], [0.36, 0.36, 0], [-0.36, -0.36, 0], [0.36, -0.36, 0]].map((p, i) => (
                <group key={i} position={p as V3} scale={0.52}>
                  <Tube pts={fold} r={0.16} c={i % 2 ? '#fb7185' : '#f43f5e'} seg={90} />
                </group>
              ))}
            </Spin>
          </Part>
        </group>
      </Damp>

      {/* ---------- Nucleic acid ---------- */}
      <Damp s={stage === 3 ? 1 : 0}>
        <group position={[-0.7, 0, 0]}>
          <Spin speed={0.32}>
            <Part id="backbone">
              <Tube pts={dna.map(d => d.a)} r={0.09} c="#7dd3fc" seg={120} />
              <Tube pts={dna.map(d => d.c)} r={0.09} c="#bae6fd" seg={120} />
              {dna.map((d, i) => <Ball key={i} p={d.a} r={0.11} c="#38bdf8" />)}
              {dna.map((d, i) => <Ball key={`c${i}`} p={d.c} r={0.11} c="#7dd3fc" />)}
            </Part>
            {dna.map((d, i) => {
              const mid: V3 = [(d.a[0] + d.c[0]) / 2, d.y, (d.a[2] + d.c[2]) / 2];
              const pair = d.b === 'A' || d.b === 'T' ? 'at_pair' : 'gc_pair';
              return (
                <Part key={i} id={pair}>
                  <Rod a={d.a} b={mid} r={0.07} c={BASE_COL[d.b]} />
                  <Rod a={mid} b={d.c} r={0.07} c={BASE_COL[comp[d.b]]} />
                </Part>
              );
            })}
          </Spin>
        </group>
        <group position={[-3.1, 0.25, 0]}>
          <Part id="nucleotide">
            <Ball p={[0, 0.55, 0]} r={0.2} c="#f59e0b" />
            <Rod a={[0, 0.4, 0]} b={[0, 0.05, 0]} r={0.045} c="#94a3b8" />
            <group position={[0, -0.2, 0]}>
              <Tube pts={ringPts(0, 0, 0.24, 5, Math.PI / 2)} r={0.05} c="#e2e8f0" closed seg={60} />
              {ringPts(0, 0, 0.24, 5, Math.PI / 2).map((p, i) => <Ball key={i} p={p} r={0.09} c="#f1f5f9" />)}
            </group>
            <Rod a={[0.2, -0.25, 0]} b={[0.65, -0.55, 0]} r={0.07} c="#f87171" />
            <Ball p={[0.72, -0.6, 0]} r={0.12} c="#ef4444" />
          </Part>
        </group>
        <Part id="rna">
          <Tube pts={rna} r={0.08} c="#d8b4fe" seg={120} />
          {rna.map((p, i) => (
            <group key={i}>
              <Ball p={p} r={0.12} c="#c084fc" />
              <Rod a={p} b={[p[0] + 0.34, p[1], p[2]]} r={0.05} c={['#f87171', '#a855f7', '#4ade80', '#fbbf24'][i % 4]} />
            </group>
          ))}
        </Part>
      </Damp>

      <Label id="glucose" p={[-3.25, 1.75, 0]} anchor={[-3.25, 1.05, 0]} />
      <Label id="glycosidic" p={[-3.25, -1.85, 0]} anchor={[-3.25, -0.8, 0]} />
      <Label id="starch" p={[-1.25, 1.5, 0]} anchor={[-1.25, 1.05, 0]} />
      <Label id="glycogen" p={[0.75, 1.65, 0]} anchor={[0.75, 1.1, 0]} />
      <Label id="cellulose" p={[2.85, 1.55, 0]} anchor={[2.85, 1.05, 0]} />
      <Label id="glycerol" p={[-3.55, 1.25, 0]} anchor={[-3.1, 0.7, 0]} />
      <Label id="fatty_acid" p={[-1.9, -1.25, 0]} anchor={[-2.0, -0.35, 0]} />
      <Label id="phospholipid" p={[-0.2, 1.75, 0]} anchor={[-0.2, 1.05, 0]} />
      <Label id="steroid" p={[3.15, 1.0, 0]} anchor={[3.1, 0.35, 0]} />
      <Label id="amino_acid" p={[-3.1, 1.95, 0]} anchor={[-3.1, 1.45, 0]} />
      <Label id="primary" p={[-2.95, -0.5, 0]} anchor={[-2.95, -0.85, 0]} />
      <Label id="peptide" p={[-2.95, -1.55, 0]} anchor={[-2.95, -1.05, 0]} />
      <Label id="secondary" p={[-0.45, 1.45, 0]} anchor={[-0.6, 0.95, 0]} />
      <Label id="tertiary" p={[1.35, 1.25, 0]} anchor={[1.35, 0.7, 0]} />
      <Label id="quaternary" p={[3.05, 1.3, 0]} anchor={[3.05, 0.75, 0]} />
      <Label id="backbone" p={[-0.7, 2.15, 0]} anchor={[-0.7, 1.6, 0]} />
      <Label id="at_pair" p={[0.75, -1.0, 0.4]} anchor={[0.0, -0.7, 0.3]} />
      <Label id="gc_pair" p={[0.75, 0.55, 0.4]} anchor={[0.0, 0.35, 0.3]} />
      <Label id="nucleotide" p={[-3.1, 1.3, 0]} anchor={[-3.1, 0.8, 0]} />
      <Label id="rna" p={[2.6, 2.0, 0]} anchor={[2.55, 1.45, 0]} />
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
  camera: [0, 0.5, 8],
  autoRotate: false,
  stageInterval: 5000,
};
export default def;
