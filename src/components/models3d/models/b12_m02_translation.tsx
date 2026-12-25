import React from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Bob, kf, lerp, hien, coHien } from '../engine';
import { MrnaReal, PolypeptideReal, ReleaseFactorReal, V3, RNA_C } from '../kits/c5-bai02';
import { InstancedBonds, InstancedNucleotides, type NucItem } from '../kits/c5-bai01';
import { RibosomePdb, RnaPolymerasePdb, TrnaPdb } from '../kits/pdb';
import { AminoAcid } from '../kits/phan-tu';

/**
 * Bài 2 Sinh 12 – Gene, phiên mã và dịch mã (đợt 3, R1–R5):
 * DNA xoắn kép có rãnh lớn/rãnh nhỏ, RNA polymerase bề mặt phân tử gồ ghề
 * có khe kênh, ribosome hai tiểu đơn vị gồ ghề có hốc E-P-A và hầm thoát,
 * tRNA hình chữ L thật. Mỗi giai đoạn chỉ hiện nhãn của chính nó.
 */
const parts: ModelDef['parts'] = [
  { id: 'gene', nameVi: 'Gene cấu trúc', nameEn: 'Structural gene', ipa: '/ˈstrʌktʃərəl dʒiːn/', color: '#0284c7', stages: [0, 1], descVi: 'Đoạn DNA mang thông tin mã hoá một sản phẩm xác định (chuỗi polypeptide hoặc RNA), gồm vùng điều hoà, vùng mã hoá và vùng kết thúc.', descEn: 'A DNA segment coding for a specific product, with regulatory, coding and terminator regions.' },
  { id: 'promoter', nameVi: 'Vùng điều hoà – promoter', nameEn: 'Regulatory region and promoter', ipa: '/ˈreɡjələtəri ˈriːdʒən ənd prəˈməʊtə/', color: '#16a34a', stages: [0, 1], descVi: 'Vùng điều hoà chứa promoter – vị trí RNA polymerase bám vào để khởi đầu phiên mã.', descEn: 'The regulatory region contains the promoter, where RNA polymerase binds to start transcription.' },
  { id: 'coding_region', nameVi: 'Vùng mã hoá', nameEn: 'Coding region', ipa: '/ˈkəʊdɪŋ ˈriːdʒən/', color: '#0284c7', stages: [0, 1], descVi: 'Vùng mang thông tin mã hoá amino acid; trình tự nucleotide ở đây được phiên mã thành trình tự codon trên mRNA.', descEn: 'Carries the amino-acid coding information, transcribed into the codon sequence of mRNA.' },
  { id: 'terminator', nameVi: 'Vùng kết thúc', nameEn: 'Terminator region', ipa: '/ˈtɜːmɪneɪtə ˈriːdʒən/', color: '#db2777', stages: [0, 1], descVi: 'Vùng mang tín hiệu kết thúc phiên mã; RNA polymerase gặp vùng này thì rời DNA và giải phóng phân tử RNA.', descEn: 'Carries the transcription termination signal where RNA polymerase leaves the DNA.' },
  { id: 'template_strand', nameVi: 'Mạch khuôn (3′ → 5′)', nameEn: 'Template strand', ipa: '/ˈtempleɪt strænd/', color: '#0369a1', stages: [0, 1], descVi: 'Mạch DNA được RNA polymerase đọc theo chiều 3′ → 5′ để tổng hợp RNA theo nguyên tắc bổ sung; mạch còn lại là mạch mã hoá (5′ → 3′).', descEn: 'The DNA strand read 3′ to 5′ by RNA polymerase to synthesise RNA by complementary base pairing.' },
  { id: 'rna_polymerase', nameVi: 'RNA polymerase', nameEn: 'RNA polymerase', ipa: '/ɑːr en ˈeɪ pəˈlɪməreɪz/', color: '#ea580c', stages: [1], descVi: 'Enzyme bám promoter, tháo xoắn DNA cục bộ, trượt dọc mạch khuôn 3′ → 5′ và lắp ribonucleotide bổ sung tạo sợi RNA theo chiều 5′ → 3′.', descEn: 'Binds the promoter, unwinds DNA locally and slides along the template 3′ to 5′, building RNA 5′ to 3′.' },
  { id: 'mrna', nameVi: 'mRNA', nameEn: 'Messenger RNA (mRNA)', ipa: '/ˈmesɪndʒə ɑːr en ˈeɪ/', color: '#0284c7', stages: [1, 2, 3, 4, 5], descVi: 'Sợi RNA được tổng hợp 5′ → 3′ trong phiên mã, mang trình tự codon từ gene tới ribosome; ribosome đọc từng codon (3 nucleotide) theo chiều 5′ → 3′.', descEn: 'Synthesised 5′ to 3′ in transcription, it carries codons from the gene to the ribosome.' },
  { id: 'ribosome', nameVi: 'Ribosome', nameEn: 'Ribosome', ipa: '/ˈraɪbəsəʊm/', color: '#7c3aed', stages: [2, 3, 4, 5], descVi: 'Gồm tiểu đơn vị bé và lớn, có ba vị trí A, P, E gắn tRNA. Ribosome trượt từng codon trên mRNA và xúc tác tạo liên kết peptide.', descEn: 'Small and large subunits with A, P and E sites; it slides codon by codon along mRNA and catalyses peptide bonds.' },
  { id: 'trna', nameVi: 'tRNA mang amino acid', nameEn: 'Transfer RNA (tRNA)', ipa: '/ˈtrænsfɜː ɑːr en ˈeɪ/', color: '#ea580c', stages: [2, 3, 4, 5], descVi: 'tRNA hình chữ L mang amino acid đặc hiệu ở đầu CCA; anticodon của nó bổ sung với codon trên mRNA. Chuỗi polypeptide đang dài gắn với tRNA ở vị trí P; tRNA đã nhường amino acid rời ribosome qua vị trí E.', descEn: 'L-shaped tRNA carries a specific amino acid at its CCA end; the growing polypeptide stays attached to the P-site tRNA.' },
  { id: 'codon', nameVi: 'Codon – anticodon', nameEn: 'Codon and anticodon', ipa: '/ˈkəʊdɒn ənd ˈæntikəʊdɒn/', color: '#db2777', stages: [2, 3, 4, 5], descVi: 'Codon là bộ ba nucleotide trên mRNA; anticodon là bộ ba bổ sung trên tRNA. AUG mở đầu, UAA/UAG/UGA kết thúc dịch mã.', descEn: 'A codon is a nucleotide triplet in mRNA; the anticodon in tRNA pairs with it. AUG starts, UAA/UAG/UGA stop translation.' },
  { id: 'polypeptide', nameVi: 'Chuỗi polypeptide', nameEn: 'Polypeptide chain', ipa: '/ˌpɒliˈpeptaɪd tʃeɪn/', color: '#16a34a', stages: [2, 3, 4, 5], descVi: 'Chuỗi amino acid nối bằng liên kết peptide, gắn với tRNA ở vị trí P và thò ra qua hầm thoát của tiểu đơn vị lớn; dài dần trong giai đoạn kéo dài.', descEn: 'Amino acids joined by peptide bonds, attached to the P-site tRNA and emerging through the large-subunit exit tunnel.' },
  { id: 'release', nameVi: 'Codon kết thúc – yếu tố giải phóng', nameEn: 'Stop codon and release factor', ipa: '/ˈstɒp ˈkəʊdɒn ənd rɪˈliːs ˈfæktə/', color: '#dc2626', stages: [5], descVi: 'Khi ribosome gặp codon kết thúc, yếu tố giải phóng gắn vào, chuỗi polypeptide tách ra và hai tiểu đơn vị ribosome rời nhau.', descEn: 'At a stop codon, a release factor binds, the polypeptide is released and the ribosomal subunits separate.' },
];

const AA_COLORS = ['#f59e0b', '#db2777', '#16a34a', '#0284c7', '#7c3aed', '#ea580c', '#0d9488', '#dc2626', '#65a30d'];


/** DNA xoắn kép dùng lại kiểu bai01: nucleotide instanced (base phiến,
 *  đường vòng 5 cạnh, phosphate), hai khung lệch góc tạo rãnh lớn/rãnh nhỏ,
 *  bong bóng tháo xoắn tại vị trí polymerase. */
const BASE_SEQ2 = 'ATGCGTACGTTAGGCATCGATCGTACGATCGTAGCTAGGCATCGAT';
const COMP2: Record<string, string> = { A: 'T', T: 'A', G: 'C', C: 'G' };
const BASE_C2: Record<string, string> = { A: '#38bdf8', T: '#f472b6', G: '#34d399', C: '#fbbf24' };
const quatBasis2 = (radial: THREE.Vector3, tangent: THREE.Vector3): [number, number, number, number] => {
  const x = radial.clone().normalize();
  const y = tangent.clone().sub(x.clone().multiplyScalar(tangent.dot(x))).normalize();
  const z = new THREE.Vector3().crossVectors(x, y);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  return [q.x, q.y, q.z, q.w];
};
const DnaBai01: React.FC<{ y: number; openX: number; openAmt: number }> = ({ y, openX, openAmt }) => {
  const N = 32, DX = 0.27, X0 = -4.2, R = 0.52, OFF = 2.25;
  const strand = (upper: boolean) => Array.from({ length: N }, (_, i) => {
    const x = X0 + i * DX;
    const a = i * 0.6 + (upper ? 0 : OFF);
    const open = openAmt * Math.exp(-(((x - openX) / 0.85) ** 2));
    const p: V3 = [x, y + Math.cos(a) * R + (upper ? open * 0.42 : -open * 0.42), Math.sin(a) * R];
    const q = quatBasis2(new THREE.Vector3(0, Math.cos(a), Math.sin(a)),
      new THREE.Vector3(1, -Math.sin(a) * 0.31, Math.cos(a) * 0.31));
    return { p, q, open };
  });
  const up = strand(true), lo = strand(false);
  const comp = BASE_SEQ2.split('').map(b => COMP2[b]).join('');
  const items: NucItem[] = [
    ...up.map((pt, i) => ({ p: pt.p, q: pt.q, c: BASE_C2[BASE_SEQ2[i % BASE_SEQ2.length]] })),
    ...lo.map((pt, i) => ({ p: pt.p, q: pt.q, c: BASE_C2[comp[i % comp.length]] })),
  ];
  const bonds = up.map((pt, i) => {
    const a = i * 0.6;
    const tip = (ang: number): V3 => [pt.p[0], y + Math.cos(ang) * 0.14, Math.sin(ang) * 0.14];
    return { a: tip(a), b: tip(a + OFF), o: 1 - pt.open };
  }).filter(b => b.o > 0.05);
  const seg = (pts: { p: V3 }[], a: number, b: number, c: string) => {
    const q = pts.filter(pt => pt.p[0] >= a && pt.p[0] <= b).map(pt => pt.p);
    return q.length > 1 ? <Tube pts={q} r={0.06} c={c} seg={70} /> : null;
  };
  return (
    <group>
      <Tube pts={up.map(pt => pt.p)} r={0.055} c="#0369a1" seg={150} />
      <Tube pts={lo.map(pt => pt.p)} r={0.055} c="#075985" seg={150} />
      {seg(up, -4.25, -2.45, '#22c55e')}{seg(up, 2.45, 4.25, '#ec4899')}
      <InstancedNucleotides items={items} />
      <InstancedBonds items={bonds} />
    </group>
  );
};

/* GĐ1 cấu trúc gene + GĐ2 phiên mã: cùng đoạn DNA biến đổi liên tục */
const GeneScene: React.FC<{ stage: number; t: number }> = ({ stage, t }) => {
  const bubble = kf(t, [0, 1]);
  const polX = kf(t, [-3.2, 1.55]);
  // mRNA: đầu 5′ đứng yên, đầu 3′ dài thêm ngay tại RNA polymerase
  const dai = Math.max(0, polX - 0.2 + 2.25), cao = Math.min(1, dai / 2.4);
  const mrnaPts: V3[] = Array.from({ length: 25 }, (_, i) => {
    const u = i / 24;
    return [polX - 0.2 - u * Math.max(0.02, dai), 0.85 + u * 0.85 * cao + Math.sin(i * 0.8) * 0.06 * cao, 0.55 + u * 0.25 * cao] as V3;
  });
  const nuMrna = () => {
    const cv = new THREE.CatmullRomCurve3(mrnaPts.map(q => new THREE.Vector3(...q))), L = cv.getLength();
    return Array.from({ length: 22 }, (_, i) => {
      const d = (i + 0.5) * 0.2, u = Math.max(0, Math.min(1, 1 - d / L)), o = cv.getPointAt(u), tg = cv.getTangentAt(u);
      const X = new THREE.Vector3(tg.y, -tg.x, 0).normalize(), Z = new THREE.Vector3().crossVectors(X, tg).normalize(), k = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, tg.clone().normalize(), Z));
      return { p: [o.x, o.y, o.z] as V3, q: [k.x, k.y, k.z, k.w] as [number, number, number, number], c: ['#38bdf8', '#f472b6', '#34d399', '#fbbf24'][(i * 3 + (i >> 1)) % 4], s: Math.max(1e-4, 1.05 * Math.min(1, Math.max(0, (L - d) / 0.2 + 0.5))) };
    });
  };
  const mui = hien(t, 0.3, 0.75);
  return (
    <group>
      <Part id="gene">
        <DnaBai01 y={0.25} openX={polX} openAmt={bubble} />
      </Part>
      <Part id="promoter"><group /></Part>
      <Part id="coding_region"><group /></Part>
      <Part id="terminator"><group /></Part>
      <Part id="template_strand"><group /></Part>

      {stage === 0 && (
        <group>
          <Tag p={[-3.2, 1.55, 0.2]} tone="emerald">Vùng điều hoà (promoter)</Tag>
          <Tag p={[0, -1.35, 0.2]} tone="sky">Vùng mã hoá</Tag>
          <Tag p={[3.15, 1.55, 0.2]} tone="rose">Vùng kết thúc</Tag>
          <Tag p={[-4.2, 0.85, 0.2]} tone="slate">5′</Tag>
          <Tag p={[4.2, 0.85, 0.2]} tone="slate">3′ · mạch mã hoá</Tag>
          <Tag p={[-4.2, -0.45, 0.2]} tone="slate">3′</Tag>
          <Tag p={[4.2, -0.45, 0.2]} tone="slate">5′ · mạch khuôn</Tag>
          <Tag p={[0, 2.35, 0.2]} tone="slate">Rãnh lớn · rãnh nhỏ của DNA xoắn kép</Tag>
        </group>
      )}

      {dai > 0.03 && <Part id="mrna">
        <Tube pts={mrnaPts} r={0.04} c="#3a8ea6" seg={90} />
        <InstancedNucleotides items={nuMrna()} />
      </Part>}
      {mui > 0.03 && <Arrow a={[-3.9, -1.7, 0.2]} b={[lerp(-3.9, 3.9, mui), -1.7, 0.2]} c="#0369a1" r={0.035} />}
      {mui > 0.08 && <Arrow a={[-2.25, 2.5, 0.6]} b={[lerp(-2.25, 1.3, mui), 2.5, 0.6]} c="#0d9488" r={0.035} />}
      {stage === 1 && (
        <group>
          <Tag p={[-2.35, 2.05, 0.6]} tone="emerald">5′</Tag>
          <Tag p={[polX - 0.1, 1.75, 0.6]} tone="emerald">3′ · mRNA</Tag>
          <Tag p={[0, -2.15, 0.2]} tone="sky">RNA polymerase đọc mạch khuôn 3′ → 5′</Tag>
          <Tag p={[-0.45, 2.9, 0.6]} tone="emerald">mRNA tổng hợp 5′ → 3′</Tag>
          <Flow path={[[polX + 0.9, -0.9, 0.7], [polX + 0.45, -0.4, 0.7], [polX + 0.15, 0.1, 0.65]]} n={3} c="#34d399" r={0.06} speed={0.5} />
        </group>
      )}

      <Part id="rna_polymerase">
        <group position={[0, 0, -0.55]} scale={Math.max(0.001, bubble)}>
          <RnaPolymerasePdb p={[polX, 0.25, 0.1]} />
        </group>
      </Part>

      <Label id="gene" p={[-3.2, 2.6, 0.2]} anchor={[-3.2, 0.8, 0.2]} onlySelected />
      <Label id="promoter" p={[-3.2, -2.0, 0.2]} anchor={[-3.2, 0.4, 0.2]} onlySelected />
      <Label id="coding_region" p={[0.9, -2.0, 0.2]} anchor={[0.9, 0.4, 0.2]} onlySelected />
      <Label id="terminator" p={[3.15, -2.0, 0.2]} anchor={[3.15, 0.4, 0.2]} onlySelected />
      <Label id="template_strand" p={[-1.9, -2.95, 0.2]} anchor={[-1.9, -0.2, 0.2]} />
      {stage === 1 && <Label id="rna_polymerase" p={[polX + 0.5, 2.2, 0.45]} anchor={[polX + 0.3, 1.1, 0.45]} />}
      {stage === 1 && <Label id="mrna" p={[-1.3, 3.35, 0.6]} anchor={[-1.3, 1.7, 0.7]} />}
    </group>
  );
};

/* GĐ3–6 dịch mã: ribosome trượt liên tục dọc mRNA */
const TranslationScene: React.FC<{ stage: number; t: number }> = ({ stage, t }) => {
  // Vị trí P đứng đúng codon của amino acid mới nhất; kết thúc khi UAA vào vị trí A
  const px = (c: number) => -3.55 + 0.794 * c, chainN = [1, 3, 6, 9];
  const rx = kf(t, chainN.map(n => px(n - 1) - 0.08));
  const rel = kf(t, [0, 0, 0, 1]);
  // i = 0: sát cửa hầm thoát trên đỉnh tiểu đơn vị lớn. Met mở đầu luôn ở đầu xa nhất, amino acid mới nối vào phía ribosome
  const chainPos = (i: number): V3 => [rx + 0.04 - Math.max(0, i) * 0.33 - rel * 0.75, 1.28 + i * (i < 0 ? 0.39 : 0.17) + Math.sin(i * 1.2) * (i < 0 ? 0 : 0.08) + rel * 0.35, i < 0 ? 0.3 + i * 0.13 : 0.3 + Math.min(1, i) * 0.35];
  // Lúc mở đầu Met còn ở đầu tRNA tại vị trí P (chỉ số âm), sau đó đi qua hầm thoát ra đỉnh tiểu đơn vị lớn
  const nAA = Math.max(1, Math.ceil(kf(t, chainN) - 0.02)), count = kf(t, [-2, 3, 6, 9]);
  const ACOD = ['UAC', 'GAC', 'CGU'][stage - 2] ?? '';
  // bộ ba đối mã rời codon cũ rồi bộ ba kế tiếp mới vào khớp, đổi chữ đúng lúc đang ẩn
  const khop = hien(Math.abs(t - Math.floor(t) - 0.5), 0.05, 0.3);
  const chainPts = Array.from({ length: nAA }, (_, k) => chainPos(count - 1 - k));
  return (
    <group>
      <Part id="mrna">
        <MrnaReal y={-0.9} codons={10} />
        <Arrow a={[-3.7, -2.08, 0.2]} b={[3.05, -2.08, 0.2]} c="#0284c7" r={0.03} />
      </Part>
      <Tag p={[-4.15, -2.08, 0.2]} tone="sky">5′</Tag>
      <Tag p={[4.2, -2.08, 0.2]} tone="sky">3′ · mRNA</Tag>
      {stage === 2 && <Tag p={[px(0), -2.6, 0.3]} tone="rose">AUG mở đầu</Tag>}
      {stage === 5 && <Tag p={[px(9), -2.6, 0.3]} tone="rose">UAA kết thúc</Tag>}

      <Part id="ribosome">
        <RibosomePdb p={[rx, -0.46, 0]} lift={kf(t, [1, 0, 0, 0])} away={rel} ae={hien(t, 0.12, 0.6) * (1 - hien(t, 2.1, 2.5))} />
      </Part>
      {(stage === 3 || stage === 4) && (
        <group>
          <Tag p={[rx - 0.71, -2.6, 0.3]} tone="slate">E</Tag>
          <Tag p={[rx + 0.08, -2.6, 0.3]} tone="amber">P</Tag>
          <Tag p={[rx + 0.87, -2.6, 0.3]} tone="emerald">A</Tag>
        </group>
      )}
      {stage === 2 && <Tag p={[-1.15, -2.6, 0.3]} tone="amber">Vị trí P: tRNA mở đầu mang Met</Tag>}

      {t < 2.6 && <Part id="trna">
        <Bob amp={0.07} speed={1.1}>
          <group position={[1.4 * hien(t, 2.05, 2.55), 0.9 * hien(t, 2.05, 2.55), 0]} {...coHien(1 - hien(t, 2.05, 2.55))}>
            <TrnaPdb p={[3.15, 1.55, 0.2]} s={0.95} rotZ={0.25} />
            <AminoAcid code="Lys" tint="#5fb37a" p={[3.62, 2.32, 0.35]} k={0.075} />
          </group>
        </Bob>
      </Part>}

      {/* anticodon khớp codon: tại P lúc mở đầu (AUG–UAC), tại A khi kéo dài */}
      {ACOD && <Part id="codon" position={[rx + 0.08 + kf(t, [0, 0.794, 0.794, 0.794]), -0.3 + 0.5 * (1 - khop), 0.05 + 0.4 * (1 - khop)]} {...coHien(khop)}>
        <InstancedNucleotides items={[0, 1, 2].map(i => ({ p: [-0.2 + i * 0.2, 0.2, 0] as V3, q: [0, 0, Math.SQRT1_2, Math.SQRT1_2] as [number, number, number, number], c: RNA_C[ACOD[i]], s: 0.95 }))} />
      </Part>}

      <Part id="polypeptide">
        {stage !== 2 && <Tube pts={[[rx + 0.08, 0.1, -0.2], [rx + 0.04, 0.7, 0.05], chainPos(0)]}
          r={0.05} c="#bcd9c6" o={Math.max(0.001, 1 - rel)} seg={36} />}
        <PolypeptideReal pts={chainPts} colors={AA_COLORS} />
      </Part>
      {(stage === 3 || stage === 4) && (
        <Flow path={[[2.6, 1.2, 0.5], [(2.6 + rx) / 2 + 0.5, 0.95, 0.5], [rx + 0.95, 0.25, 0.3]]} n={3} c="#fbbf24" r={0.055} speed={0.45} />
      )}

      {t > 2 && (
        <Part id="release" position={[rx + 0.85, lerp(3.1, 0, hien(t, 2.3, 0.95 + 2)), 0.05]} {...coHien(hien(t, 2.2, 2.55))}>
          <ReleaseFactorReal p={[0, 0, 0]} />
        </Part>
      )}

      <Label id="mrna" p={stage === 2 || stage === 3 ? [1.55, 0.55, 0] : [-3.35, 0.75, 0]} anchor={stage === 2 || stage === 3 ? [1.3, -0.72, 0.2] : [-3.45, -0.72, 0.2]} />
      <Label id="ribosome" p={[rx + (stage === 5 ? -2.3 : 1.7), stage === 5 ? 0.55 : 2.6, 0]} anchor={[rx + (stage === 5 ? -0.55 : 0.45), stage === 5 ? -1.0 : 0.6, 0.4]} />
      {stage !== 5 && <Label id="trna" p={[3.15, 3.05, 0.2]} anchor={[3.15, 2.25, 0.3]} />}
      <Label id="codon" p={[rx + 1.85, -1.4, 0.6]} anchor={[rx + 0.45, -0.75, 0.7]} onlySelected />
      {stage !== 2 && <Label id="polypeptide" p={[Math.max(-4.1, rx - 1.6), 3.35, 0.4]} anchor={[chainPos(Math.min(2, count - 1))[0], chainPos(Math.min(2, count - 1))[1] + 0.1, 0.65]} />}
      {stage === 5 && <Label id="release" p={[rx + 1.2, 2.6, 0.5]} anchor={[rx + 0.85, 0.35, 0.3]} />}
    </group>
  );
};

const Scene: ModelDef['Scene'] = ({ stage, t }) =>
  stage <= 1 ? <GeneScene stage={stage} t={t} /> : <TranslationScene stage={stage} t={t - 2} />;

const def: ModelDef = {
  id: 'b12_m02_translation',
  titleVi: 'Gene – phiên mã – dịch mã',
  titleEn: 'Gene, Transcription and Translation',
  source: 'SGK Sinh học 12 KNTT – Bài 2',
  parts,
  stages: [
    { titleVi: 'Cấu trúc gene', titleEn: 'Gene structure', descVi: 'Gene cấu trúc gồm vùng điều hoà (chứa promoter), vùng mã hoá và vùng kết thúc. Mạch khuôn 3′ → 5′ là mạch được đọc khi phiên mã, mạch còn lại là mạch mã hoá 5′ → 3′.', descEn: 'A structural gene has regulatory (promoter), coding and terminator regions; the template strand runs 3′ to 5′.' },
    { titleVi: 'Phiên mã', titleEn: 'Transcription', descVi: 'RNA polymerase bám promoter, tháo xoắn DNA cục bộ và trượt dọc mạch khuôn theo chiều 3′ → 5′, lắp ribonucleotide bổ sung (A–U, T–A, G–C, C–G) tổng hợp mRNA theo chiều 5′ → 3′.', descEn: 'RNA polymerase reads the template strand 3′ to 5′ and synthesises mRNA 5′ to 3′ by complementary base pairing.' },
    { titleVi: 'Dịch mã – khởi đầu', titleEn: 'Translation – initiation', descVi: 'Tiểu đơn vị bé gắn mRNA tại codon mở đầu AUG; tRNA mang methionine vào vị trí P; tiểu đơn vị lớn gắn vào tạo ribosome hoàn chỉnh.', descEn: 'The small subunit binds mRNA at the AUG start codon, initiator tRNA enters the P site and the large subunit joins.' },
    { titleVi: 'Dịch mã – kéo dài', titleEn: 'Translation – elongation', descVi: 'tRNA có anticodon bổ sung với codon ở vị trí A đi vào; liên kết peptide hình thành, chuỗi polypeptide gắn với tRNA ở vị trí P thò ra qua hầm thoát; ribosome trượt một codon, tRNA cũ rời qua vị trí E.', descEn: 'A tRNA pairs with the A-site codon, a peptide bond forms, and the ribosome slides one codon along.' },
    { titleVi: 'Chuỗi dài dần', titleEn: 'Chain growth', descVi: 'Quá trình lặp lại: mỗi codon thêm một amino acid, chuỗi polypeptide dài dần theo đúng trình tự codon trên mRNA.', descEn: 'Each codon adds one amino acid, so the polypeptide grows following the mRNA codon sequence.' },
    { titleVi: 'Dịch mã – kết thúc', titleEn: 'Translation – termination', descVi: 'Ribosome gặp codon kết thúc UAA/UAG/UGA; yếu tố giải phóng gắn vào, chuỗi polypeptide tách ra, hai tiểu đơn vị rời nhau.', descEn: 'At a stop codon, a release factor binds, the polypeptide is freed and the subunits separate.' },
  ],
  Scene,
  camera: [0, 0.35, 10.2],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  transitionSec: 4,
  sceneCuts: [1],
};
export default def;
