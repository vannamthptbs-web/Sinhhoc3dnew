import React, { useMemo } from 'react';
import { ModelDef, Part, Label, Tag, Damp, Spin, kf } from '../engine';
import { HBond, MolBS, mol } from '../kits/cau-que';
import { LipidBilayer } from '../kits/mang-that';
import { Prot } from '../kits/prot-that';
import { ProtHBonds, Ribbon } from '../kits/ruy-bang';
import { DnaAtoms } from '../kits/dna-that';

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
  { id: 'peptide', nameVi: 'Liên kết peptide', nameEn: 'Peptide bond', ipa: '/ˈpeptaɪd bɒnd/', color: '#e0a52f', stages: S.prot, descVi: 'Liên kết cộng hoá trị nối hai amino acid (loại một phân tử nước) → chuỗi polypeptide.', descEn: 'A covalent bond joining two amino acids (removing water) to form a polypeptide.' },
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
 * Bài 5. Mọi phân tử dựng từ toạ độ nguyên tử: phân tử nhỏ dạng cầu và que, đại phân tử dạng lấp đầy hoặc ruy băng.
 * Màu quy ước: C xám đen, O đỏ, H trắng, N xanh dương, P cam. Ví dụ protein lấy hemoglobin, ví dụ RNA lấy tRNA.
 */
/** Cặp base dựng từ hai nucleotide đối diện, liên kết hydrogen nối đúng các nguyên tử N, O của hai base */
const BasePair: React.FC<{ kind: 'capAT' | 'capGC'; c1: string; c2: string; p: V3; s: number }> = ({ kind, c1, c2, p, s }) => {
  const pairs = useMemo(() => {
    const A = mol(kind).A, hb = (e: string) => e === 'N' || e === 'O', L: { i: number; j: number; l: number }[] = [], used = new Set<number>(), out: [V3, V3][] = [];
    A.forEach((a, i) => a.g === 'b1' && hb(a.e) && A.forEach((b, j) => { if (b.g === 'b2' && hb(b.e) && a.e + b.e !== 'OO') { const l = a.p.distanceTo(b.p); if (l < 3.3) L.push({ i, j, l }); } }));
    L.sort((x, y) => x.l - y.l).forEach(({ i, j }) => { if (used.has(i) || used.has(j)) return; used.add(i).add(j); const d = A[j].p.clone().sub(A[i].p).normalize(); out.push([A[i].p.clone().addScaledVector(d, 0.5).toArray() as V3, A[j].p.clone().addScaledVector(d, -0.5).toArray() as V3]); });
    return out;
  }, [kind]);
  return <group position={p} scale={s}><MolBS kind={kind} s={1} tint={{ b1: c1, b2: c2, s1: '#8a8174', s2: '#8a8174' }} stick={0.17} ball={1.12} /><HBond pairs={pairs} r={0.09} n={3} c="#e0a52f" /></group>;
};
const RES = { r0: '#c9607a', r1: '#d9a63a', r2: '#5f86c9', r3: '#6aa86a', r4: '#a96ac0', r5: '#d9803a', r6: '#8a8f98', r7: '#5f86c9', r8: '#8a8f98' };
const HB4 = { A: '#c9607a', B: '#5f86c9', C: '#d98a9e', D: '#86a7dd', heme: '#7a1f1f' };

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* ============ Carbohydrate ============ */}
      <Damp exact s={w(0)}>
        <Part id="glucose"><group position={[-3.55, 1.45, 0]}><MolBS kind="glucose" s={0.3} rot={[0.35, 0.2, 0]} /></group></Part>
        <group position={[-0.85, 1.45, 0]}><MolBS kind="fructose" s={0.3} rot={[0.3, 0.15, 0]} /></group>
        <group position={[2.75, 1.45, 0]}><MolBS kind="maltose" s={0.31} rot={[0.35, 0.15, 0]} only={['']} /><Part id="glycosidic"><MolBS kind="maltose" s={0.31} rot={[0.35, 0.15, 0]} only={['g']} tint={{ g: '#f59e0b' }} ball={1.25} stick={0.19} /></Part></group>
        <Part id="starch"><Prot id="starch" s={0.037} p={[-3.4, -1.25, 0]} rot={[0, 0, 0.12]} c={{ chain: '#e2b25a', branch: '#d98c4a' }} /></Part>
        <Part id="glycogen"><Prot id="glycogen" s={0.0285} p={[0, -1.3, 0]} c="#dba24a" /></Part>
        <Part id="cellulose"><Prot id="cellulose" s={0.041} p={[3.3, -1.3, 0]} rot={[0.1, -0.35, Math.PI / 2]} c="#8fb45a" /></Part>
        <Tag show={stage === 0} p={[-0.85, 2.75, 0.5]} tone="slate">Fructose</Tag>
        <Tag show={stage === 0} p={[2.75, 2.95, 0.5]} tone="amber">Đường đôi: maltose = glucose + glucose</Tag>
        <Label id="glucose" p={[-3.55, 2.95, 0.5]} anchor={[-3.55, 1.75, 0.4]} />
        <Label id="glycosidic" p={[1.3, 0.12, 0.6]} anchor={[2.55, 1.25, 0.3]} />
        <Label id="starch" p={[-3.4, -3.05, 0.5]} anchor={[-3.35, -2.0, 0.3]} />
        <Label id="glycogen" p={[0, -3.05, 0.5]} anchor={[0, -2.0, 0.7]} />
        <Label id="cellulose" p={[3.3, -3.05, 0.5]} anchor={[3.3, -1.75, 0.4]} />
      </Damp>

      {/* ============ Lipid ============ */}
      <Damp exact s={w(1)}>
        <group position={[-2.85, 1.25, 0]}>
          <Part id="glycerol"><MolBS kind="tag" s={0.172} only={['gly']} tint={{ gly: '#e0559a' }} ball={1.35} stick={0.2} /></Part>
          <Part id="fatty_acid"><MolBS kind="tag" s={0.172} only={['fa', 'fa2']} tint={{ fa2: '#c98a1f' }} ball={1.05} stick={0.17} /></Part>
        </group>
        <Part id="steroid"><group position={[-2.85, -1.7, 0]}><MolBS kind="chol" s={0.19} rot={[0.35, 0, 0]} tint={{ ring: '#b8863a' }} ball={1.05} stick={0.17} /></group></Part>
        <Part id="phospholipid">
          <group position={[1.15, 0.1, 0]}><MolBS kind="popc" s={0.168} rot={[0, 0.2, -Math.PI / 2]} tint={{ cho: '#3f7fb5', gly: '#e0559a', fa2: '#c98a1f' }} ball={1.1} stick={0.18} /></group>
          <LipidBilayer s={0.056} w={2.5} d={1.6} p={[3.75, 0.1, 0]} chol={0.08} />
        </Part>
        <Tag show={stage === 1} p={[-2.85, 3.0, 0.5]} tone="amber">Mỡ, dầu (triglyceride)</Tag>
        <Tag show={stage === 1} p={[3.75, 2.05, 0.6]} tone="sky">Lớp kép tạo nên màng tế bào</Tag>
        <Tag show={stage === 1} p={[-0.25, 2.3, 0.5]} tone="sky">Đầu ưa nước</Tag>
        <Tag show={stage === 1} p={[1.2, -2.95, 0.5]} tone="slate">Hai đuôi kị nước</Tag>
        <Tag show={stage === 1} p={[-1.75, -0.85, 0.5]} tone="slate">Bốn vòng carbon</Tag>
        <Label id="glycerol" p={[-4.55, 2.35, 0.5]} anchor={[-4.4, 1.3, 0.2]} />
        <Label id="fatty_acid" p={[-3.75, 0.1, 0.5]} anchor={[-3.1, 0.9, 0.2]} />
        <Label id="steroid" p={[-2.85, -2.85, 0.5]} anchor={[-3.1, -1.75, 0.3]} />
        <Label id="phospholipid" p={[3.55, -2.45, 0.5]} anchor={[1.75, -1.5, 0.2]} />
      </Damp>

      {/* ============ Protein ============ */}
      <Damp exact s={w(2)}>
        <Part id="amino_acid"><group position={[-3.75, 1.55, 0]}><MolBS kind="ala" s={0.36} rot={[0.2, 0.3, 0]} tint={{ amino: '#3f6fd8', r: '#5a9a55' }} /></group></Part>
        <group position={[-0.65, 1.55, 0]}><MolBS kind="dipep" s={0.3} rot={[0.15, 0.2, 0]} only={['x']} /><Part id="peptide"><MolBS kind="dipep" s={0.3} rot={[0.15, 0.2, 0]} only={['pep']} tint={{ pep: '#e0a52f' }} ball={1.2} stick={0.2} /></Part></group>
        <Part id="primary"><Prot id="bac1" s={0.118} p={[3.15, 1.6, 0]} near c={RES} /></Part>
        <Part id="secondary"><group position={[-4.0, -1.35, 0]} scale={0.078}><Ribbon id="xoan" s={1} /><ProtHBonds id="xoan" /></group><group position={[-2.55, -1.35, 0]} scale={0.078}>{[0, 1, 2, 3].map(k => <Ribbon key={k} id={'gap' + k} s={1} />)}<ProtHBonds id="gap" /></group></Part>
        <Part id="tertiary"><Ribbon id="hba" s={0.056} p={[0.2, -1.35, 0]} /><Prot id="hba" s={0.056} p={[0.2, -1.35, 0]} hide={['A']} near c="#a5281f" /></Part>
        <Part id="quaternary"><Prot id="hemoglobin" s={0.0385} p={[3.4, -1.3, 0]} c={HB4} /></Part>
        <Tag show={stage === 2} p={[-4.0, -0.02, 0.5]} tone="slate">Xoắn α</Tag>
        <Tag show={stage === 2} p={[-2.5, -0.02, 0.5]} tone="slate">Phiến β</Tag>
        <Tag show={stage === 2} p={[3.4, 0.38, 0.6]} tone="rose">Bốn chuỗi polypeptide (hemoglobin)</Tag>
        <Label id="amino_acid" p={[-3.75, 2.95, 0.5]} anchor={[-3.75, 1.75, 0.2]} />
        <Label id="peptide" p={[-0.65, 2.95, 0.5]} anchor={[-0.65, 1.7, 0.2]} />
        <Label id="primary" p={[3.15, 2.95, 0.5]} anchor={[3.15, 1.8, 0.4]} />
        <Label id="secondary" p={[-3.3, -2.95, 0.5]} anchor={[-2.8, -1.9, 0.2]} />
        <Label id="tertiary" p={[0.2, -2.95, 0.5]} anchor={[0.2, -1.9, 0.5]} />
        <Label id="quaternary" p={[3.4, -2.95, 0.5]} anchor={[3.4, -2.0, 0.8]} />
      </Damp>

      {/* ============ Nucleic acid ============ */}
      <Damp exact s={w(3)}>
        <Part id="backbone"><group position={[-3.75, 0, 0]}><Spin speed={0.1}><DnaAtoms bp={16} unit={0.3} s={2.4} p={[0, 0, 0]} /></Spin></group></Part>
        <Part id="at_pair"><BasePair kind="capAT" p={[-0.35, 1.45, 0]} s={0.178} c1="#c94a4a" c2="#d9a63a" /></Part>
        <Part id="gc_pair"><BasePair kind="capGC" p={[-0.35, -1.0, 0]} s={0.178} c1="#3f9a5e" c2="#4a7fc4" /></Part>
        <Part id="nucleotide"><group position={[3.45, 1.55, 0]}><MolBS kind="nucleotide" s={0.27} tint={{ b: '#c94a4a', s: '#8a8174' }} ball={1.1} stick={0.17} /></group></Part>
        <Part id="rna"><Prot id="trna" s={0.0325} p={[3.5, -1.1, 0]} c={{ bb: '#b7a07a', A: '#c94a4a', G: '#3f9a5e', C: '#4a7fc4', U: '#8a77c2' }} /></Part>
        <Tag show={stage === 3} p={[-3.75, 2.95, 0.5]} tone="slate">DNA: hai mạch ngược chiều</Tag>
        <Tag show={stage === 3} p={[-0.35, 0.45, 0.6]} tone="amber">2 liên kết hydrogen</Tag>
        <Tag show={stage === 3} p={[-0.35, -2.0, 0.6]} tone="amber">3 liên kết hydrogen</Tag>
        <Label id="backbone" p={[-3.75, -2.95, 0.5]} anchor={[-3.55, -1.8, 0.4]} />
        <Label id="at_pair" p={[-0.35, 2.85, 0.5]} anchor={[-0.7, 1.5, 0.2]} />
        <Label id="gc_pair" p={[-0.35, -2.95, 0.5]} anchor={[-0.7, -1.0, 0.2]} />
        <Label id="nucleotide" p={[3.45, 2.95, 0.5]} anchor={[3.45, 1.6, 0.2]} />
        <Label id="rna" p={[3.9, -2.95, 0.5]} anchor={[3.5, -1.8, 0.4]} />
      </Damp>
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
  camera: [0, 0.1, 9.8],
  timeline: true,
  real: true,
  sceneCuts: [0, 1, 2], // bốn nhóm phân tử khác nhau: chuyển cảnh dứt khoát
  autoRotate: false,
  theme: 'daylight',
  stageInterval: 5000,
};
export default def;
