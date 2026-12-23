import React from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, Tube, Tag, Arrow } from '../engine';
import { InstancedNucleotides, InstancedBonds, type NucItem } from '../kits/c5-bai01';
import { NucleosomePdb } from '../kits/pdb';
import type { V3 } from '../kits/micro';

/**
 * Bài 7 Sinh 12 – Cấu trúc nhiễm sắc thể, các mức đóng gói DNA:
 * DNA xoắn kép (2 nm) → nucleosome thật lấy toạ độ phân tử (11 nm,
 * DNA quấn quanh lõi histone) → sợi nhiễm sắc 30 nm → vùng xếp cuộn
 * gắn khung protein → chromatid → nhiễm sắc thể kép kì giữa có tâm
 * động và đầu mút. Mỗi giai đoạn chỉ hiện nhãn của chính giai đoạn đó,
 * không in mã nguồn dữ liệu lên hình.
 */
const parts: ModelDef['parts'] = [
  { id: 'dna', nameVi: 'Sợi DNA xoắn kép', nameEn: 'DNA double helix', ipa: '/ˌdiː en ˈeɪ ˈdʌbl ˈhiːlɪks/', color: '#0284c7', stages: [0], descVi: 'Phân tử DNA đường kính khoảng 2 nm mang các gene xếp dọc theo chiều dài. Nếu duỗi thẳng, DNA trong một tế bào người dài khoảng 2 mét nên phải đóng gói nhiều mức mới vừa trong nhân.', descEn: 'The 2 nm-wide DNA double helix carries genes along its length and must be packaged through several levels to fit inside the nucleus.' },
  { id: 'nucleosome', nameVi: 'Nucleosome', nameEn: 'Nucleosome', ipa: '/ˈnjuːkliəsəʊm/', color: '#f59e0b', stages: [1, 2], descVi: 'Đơn vị cấu trúc cơ bản của nhiễm sắc thể: đoạn DNA khoảng 146 cặp nucleotide quấn gần hai vòng quanh lõi protein histone, tạo hạt đường kính khoảng 11 nm. Các nucleosome nối nhau bằng đoạn DNA nối, trông như chuỗi hạt.', descEn: 'The basic unit of chromatin: about 146 base pairs of DNA wrapped around a histone core, forming an 11 nm bead; beads are joined by linker DNA.' },
  { id: 'histone', nameVi: 'Lõi histone', nameEn: 'Histone core', ipa: '/ˈhɪstəʊn kɔː/', color: '#ea580c', stages: [1], descVi: 'Lõi gồm 8 phân tử protein histone: hai phân tử của mỗi loại H2A, H2B, H3 và H4. DNA mang điện âm quấn chặt quanh histone mang điện dương.', descEn: 'Eight histone proteins — two each of H2A, H2B, H3 and H4 — form the core that negatively charged DNA wraps around.' },
  { id: 'soi30', nameVi: 'Sợi nhiễm sắc 30 nm', nameEn: '30 nm chromatin fibre', ipa: '/ˈkrəʊmətɪn ˈfaɪbə/', color: '#7c3aed', stages: [2], descVi: 'Chuỗi nucleosome xoắn cuộn lại thành sợi nhiễm sắc đường kính khoảng 30 nm. Mức xoắn này còn thay đổi: vùng duỗi xoắn gene hoạt động, vùng xoắn chặt gene thường không phiên mã.', descEn: 'Nucleosomes coil into a 30 nm chromatin fibre; loose regions can be transcribed, tightly coiled regions are usually silent.' },
  { id: 'vung_xep', nameVi: 'Vùng xếp cuộn – khung protein', nameEn: 'Looped domains on a protein scaffold', ipa: '/luːpt dəʊˈmeɪnz/', color: '#db2777', stages: [2], descVi: 'Sợi 30 nm tiếp tục gấp thành các vòng xếp cuộn neo vào khung protein ở giữa, tạo sợi dày khoảng 300 nm rồi cuộn chặt dần thành chromatid.', descEn: 'The 30 nm fibre folds into loops anchored on a protein scaffold, forming a roughly 300 nm fibre that coils further into a chromatid.' },
  { id: 'chromatid', nameVi: 'Chromatid chị em', nameEn: 'Sister chromatids', ipa: '/ˈsɪstə ˈkrəʊmətɪdz/', color: '#db2777', stages: [3], descVi: 'Sau tái bản DNA, mỗi nhiễm sắc thể gồm hai chromatid chị em giống hệt nhau, mỗi chromatid chứa một phân tử DNA đã đóng gói. Ở kì giữa, mỗi chromatid dày khoảng 700 nm và co xoắn cực đại nên quan sát rõ dưới kính hiển vi.', descEn: 'After replication each chromosome has two identical sister chromatids, each containing one packaged DNA molecule, maximally condensed at metaphase.' },
  { id: 'tam_dong', nameVi: 'Tâm động', nameEn: 'Centromere', ipa: '/ˈsentrəmɪə/', color: '#dc2626', stages: [3], descVi: 'Vùng thắt eo nối hai chromatid chị em, nơi thoi phân bào gắn vào để kéo các chromatid về hai cực tế bào khi phân bào. Vị trí tâm động chia nhiễm sắc thể thành tay ngắn và tay dài.', descEn: 'The constricted region joining sister chromatids where spindle fibres attach; it divides the chromosome into short and long arms.' },
  { id: 'dau_mut', nameVi: 'Đầu mút (telomere)', nameEn: 'Telomere', ipa: '/ˈteləmɪə/', color: '#16a34a', stages: [3], descVi: 'Đoạn DNA đặc biệt ở hai đầu nhiễm sắc thể, bảo vệ đầu nhiễm sắc thể khỏi bị phân giải và dính vào nhau.', descEn: 'Special DNA caps protecting the ends of chromosomes from degradation and fusion.' },
  { id: 'bo_nst', nameVi: 'Bộ nhiễm sắc thể (2n / n)', nameEn: 'Chromosome set (2n / n)', ipa: '/ˈkrəʊməsəʊm set/', color: '#0d9488', stages: [3], descVi: 'Tế bào sinh dưỡng có bộ lưỡng bội 2n gồm các cặp nhiễm sắc thể tương đồng; giao tử có bộ đơn bội n. Ở người 2n = 46, n = 23.', descEn: 'Body cells are diploid (2n) with homologous pairs; gametes are haploid (n). In humans 2n = 46, n = 23.' },
];

const BASE_C: Record<string, string> = { A: '#38bdf8', T: '#f472b6', G: '#34d399', C: '#fbbf24' };
const SEQ = 'ATGCGTACGTTAGGCATCGATCGTACGATCGTAGCTAGG';
const COMP: Record<string, string> = { A: 'T', T: 'A', G: 'C', C: 'G' };

const quatFromBasis = (radial: THREE.Vector3, tangent: THREE.Vector3): [number, number, number, number] => {
  const x = radial.clone().normalize();
  const y = tangent.clone().sub(x.clone().multiplyScalar(tangent.dot(x))).normalize();
  const z = new THREE.Vector3().crossVectors(x, y);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  return [q.x, q.y, q.z, q.w];
};

/** Xoắn kép kiểu bài 1: hai khung lệch góc tạo rãnh lớn/rãnh nhỏ. */
function dnaItems(n: number, x0: number, dx: number, r: number, y0: number, s: number): { items: NucItem[]; bonds: { a: V3; b: V3; o: number }[] } {
  const items: NucItem[] = [];
  const bonds: { a: V3; b: V3; o: number }[] = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + i * dx;
    const a = i * 0.62;
    for (const [off, seq] of [[0, SEQ], [2.25, SEQ.split('').map(b => COMP[b]).join('')]] as const) {
      const ang = a + off;
      const radial = new THREE.Vector3(0, Math.cos(ang), Math.sin(ang));
      const tangent = new THREE.Vector3(1, -Math.sin(ang) * 0.35, Math.cos(ang) * 0.35);
      items.push({
        p: [x, y0 + Math.cos(ang) * r, Math.sin(ang) * r],
        q: quatFromBasis(radial, tangent),
        c: BASE_C[seq[i % seq.length]],
        s,
      });
    }
    bonds.push({
      a: [x, y0 + Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3],
      b: [x, y0 + Math.cos(a + 2.25) * r * 0.3, Math.sin(a + 2.25) * r * 0.3],
      o: 0.85,
    });
  }
  return { items, bonds };
}

/** Một tay chromatid: các đoạn ống nối tiếp, màu xen kẽ thành băng, thuôn dần. */
const Arm: React.FC<{ pts: V3[]; c1: string; c2: string }> = ({ pts, c1, c2 }) => (
  <group>
    {pts.slice(0, -1).map((p, i) => {
      const q = pts[i + 1];
      const mid: V3 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
      const r = 0.34 - i * 0.035;
      return <Tube key={i} pts={[p, mid, q]} r={r} c={i % 2 ? c2 : c1} seg={24} />;
    })}
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage }) => {
  const dna = dnaItems(30, -4.1, 0.28, 0.55, 0.55, 1.15);
  // Sợi 30 nm: nucleosome nhỏ xếp xoắn quanh trục đứng
  const fiberNucs = Array.from({ length: 11 }, (_, i) => {
    const a = i * 1.85;
    return { p: [-2.9 + Math.cos(a) * 0.62, -2.15 + i * 0.44, Math.sin(a) * 0.62] as V3, rot: a };
  });
  const linkerPts: V3[] = fiberNucs.map(n => n.p);
  // Vùng xếp cuộn: vòng neo vào khung protein đứng
  const loops = Array.from({ length: 5 }, (_, i) => {
    const y = -1.9 + i * 0.95;
    const side = i % 2 ? 1 : -1;
    const pts: V3[] = Array.from({ length: 17 }, (_, k) => {
      const a = (k / 16) * Math.PI * 2;
      return [2.55 + side * (0.95 + Math.cos(a) * 0.95), y + Math.sin(a) * 0.42, Math.sin(a * 2) * 0.22] as V3;
    });
    return pts;
  });

  return (
    <group>
      {stage === 0 && (
        <>
          <Part id="dna">
            <InstancedNucleotides items={dna.items} />
            <InstancedBonds items={dna.bonds} />
          </Part>
          <Tag p={[-2.2, 2.5, 0.3]} tone="sky">DNA xoắn kép · đường kính khoảng 2 nm</Tag>
          <Tag p={[2.3, 2.5, 0.3]} tone="emerald">Gene xếp dọc phân tử DNA</Tag>
          <Tag p={[0, -1.55, 0.3]} tone="amber">DNA một tế bào người duỗi thẳng dài khoảng 2 mét</Tag>
          <Arrow a={[-0.4, -0.85, 0.3]} b={[0.9, -0.85, 0.3]} c="#0284c7" r={0.045} />
          <Tag p={[0.25, -2.45, 0.3]} tone="slate">Phải đóng gói nhiều mức mới vừa trong nhân</Tag>
          <Label id="dna" p={[-4.5, 1.9, 0.2]} anchor={[-3.9, 1.05, 0.2]} />
        </>
      )}

      {stage === 1 && (
        <>
          <Part id="nucleosome">
            <NucleosomePdb p={[0, 0.25, 0]} s={1} />
            <NucleosomePdb p={[-3.55, -0.55, -0.4]} s={0.52} rot={[0.5, 0.9, 0.2]} />
            <NucleosomePdb p={[3.55, -0.55, -0.4]} s={0.52} rot={[-0.4, -0.8, -0.15]} />
            <Tube pts={[[-2.75, -0.35, -0.1], [-2.05, 0.35, 0.25], [-1.55, 0.75, 0.3]]} r={0.075} c="#0284c7" seg={40} />
            <Tube pts={[[1.55, 0.75, 0.3], [2.05, 0.35, 0.25], [2.75, -0.35, -0.1]]} r={0.075} c="#0284c7" seg={40} />
          </Part>
          <Part id="histone">
            <Tube pts={[[-0.5, -1.15, 0.9], [0, -1.3, 1.0], [0.5, -1.15, 0.9]]} r={0.05} c="#ea580c" seg={24} />
          </Part>
          <Tag p={[0, 2.85, 0.3]} tone="amber">Nucleosome · đường kính khoảng 11 nm</Tag>
          <Tag p={[-3.3, 1.65, 0.3]} tone="sky">DNA quấn gần 2 vòng quanh lõi histone</Tag>
          <Tag p={[3.35, 1.65, 0.3]} tone="rose">146 cặp nucleotide mỗi hạt</Tag>
          <Tag p={[0, -2.75, 0.3]} tone="slate">Lõi 8 histone: 2 × H2A, H2B, H3, H4 · nối nhau bằng DNA nối</Tag>
          <Label id="nucleosome" p={[-4.45, 0.6, 0.3]} anchor={[-1.7, 0.7, 0.3]} />
          <Label id="histone" p={[4.45, -0.9, 0.3]} anchor={[0.75, -0.75, 0.6]} />
        </>
      )}

      {stage === 2 && (
        <>
          <Part id="soi30">
            <Tube pts={linkerPts} r={0.06} c="#0284c7" seg={90} />
            {fiberNucs.map((n, i) => (
              <NucleosomePdb key={i} p={n.p} s={0.34} rot={[0.4, n.rot, 0.15]} />
            ))}
          </Part>
          <Part id="vung_xep">
            <Tube pts={[[2.55, -2.45, 0], [2.5, -0.8, 0.08], [2.6, 0.8, -0.05], [2.55, 2.45, 0]]} r={0.13} c="#475569" seg={50} />
            {loops.map((pts, i) => (
              <Tube key={i} pts={pts} r={0.11} c={i % 2 ? '#db2777' : '#8b5cf6'} seg={80} closed />
            ))}
          </Part>
          <Tag p={[-2.9, 3.05, 0.3]} tone="slate">Sợi nhiễm sắc · đường kính khoảng 30 nm</Tag>
          <Tag p={[2.55, 3.05, 0.3]} tone="rose">Vùng xếp cuộn · sợi khoảng 300 nm</Tag>
          <Tag p={[0, -3.25, 0.3]} tone="amber">Vùng duỗi xoắn: gene hoạt động · vùng xoắn chặt: gene im lặng</Tag>
          <Arrow a={[-1.35, 0.2, 0.3]} b={[-0.35, 0.2, 0.3]} c="#7c3aed" r={0.045} />
          <Label id="soi30" p={[-4.6, -1.4, 0.3]} anchor={[-3.55, -1.2, 0.3]} />
          <Label id="vung_xep" p={[4.6, -1.6, 0.3]} anchor={[3.9, -1.45, 0.3]} />
          <Label id="nucleosome" p={[-4.6, 1.55, 0.3]} anchor={[-3.5, 1.35, 0.3]} onlySelected />
        </>
      )}

      {stage === 3 && (
        <>
          <Part id="chromatid">
            <Arm c1="#ec4899" c2="#f9a8d4" pts={[[-0.12, 0.55, 0], [-0.55, 1.35, 0.1], [-0.85, 2.1, 0.05], [-0.98, 2.75, 0]]} />
            <Arm c1="#ec4899" c2="#f9a8d4" pts={[[-0.12, 0.35, 0], [-0.6, -0.65, 0.12], [-0.92, -1.6, 0.05], [-1.05, -2.35, 0]]} />
            <Arm c1="#db2777" c2="#f472b6" pts={[[0.12, 0.55, 0], [0.55, 1.35, -0.1], [0.85, 2.1, -0.05], [0.98, 2.75, 0]]} />
            <Arm c1="#db2777" c2="#f472b6" pts={[[0.12, 0.35, 0], [0.6, -0.65, -0.12], [0.92, -1.6, -0.05], [1.05, -2.35, 0]]} />
          </Part>
          <Part id="tam_dong">
            <Tube pts={[[-0.42, 0.45, 0.18], [0, 0.45, 0.28], [0.42, 0.45, 0.18]]} r={0.2} c="#dc2626" seg={30} />
          </Part>
          <Part id="dau_mut">
            <Tube pts={[[-0.98, 2.72, 0], [-1.03, 3.02, 0]]} r={0.19} c="#16a34a" seg={16} />
            <Tube pts={[[0.98, 2.72, 0], [1.03, 3.02, 0]]} r={0.19} c="#16a34a" seg={16} />
            <Tube pts={[[-1.05, -2.32, 0], [-1.1, -2.62, 0]]} r={0.19} c="#16a34a" seg={16} />
            <Tube pts={[[1.05, -2.32, 0], [1.1, -2.62, 0]]} r={0.19} c="#16a34a" seg={16} />
          </Part>
          <Part id="bo_nst">
            {Array.from({ length: 6 }, (_, k) => {
              const s = 0.3 - k * 0.028;
              const cx = 2.35 + (k % 3) * 1.05;
              const cy = k < 3 ? 1.55 : -0.55;
              return (
                <group key={k} position={[cx, cy, 0]} scale={s}>
                  {[-0.34, 0.34].map((ox, j) => (
                    <group key={j} position={[ox, 0, 0]}>
                      <Tube pts={[[-0.42, 1.15, 0], [-0.1, 0.1, 0], [-0.42, -1.3, 0]]} r={0.2} c="#0d9488" seg={30} />
                      <Tube pts={[[0.42, 1.15, 0], [0.1, 0.1, 0], [0.42, -1.3, 0]]} r={0.2} c="#14b8a6" seg={30} />
                      <Tube pts={[[-0.24, 0.1, 0.12], [0.24, 0.1, 0.12]]} r={0.15} c="#dc2626" seg={14} />
                    </group>
                  ))}
                </group>
              );
            })}
          </Part>
          <Tag p={[-2.35, 3.35, 0.3]} tone="rose">Nhiễm sắc thể kép kì giữa · mỗi chromatid dày khoảng 700 nm</Tag>
          <Tag p={[3.4, 2.75, 0.3]} tone="emerald">Cặp tương đồng · bộ 2n (người 2n = 46)</Tag>
          <Tag p={[3.4, -2.35, 0.3]} tone="sky">Giao tử chỉ nhận bộ n = 23</Tag>
          <Label id="chromatid" p={[-3.6, 1.9, 0.3]} anchor={[-0.9, 1.9, 0.2]} />
          <Label id="tam_dong" p={[-3.6, 0.45, 0.3]} anchor={[-0.4, 0.45, 0.3]} />
          <Label id="dau_mut" p={[-3.6, -2.5, 0.3]} anchor={[-1.08, -2.5, 0.2]} />
          <Label id="bo_nst" p={[4.65, 0.5, 0.3]} anchor={[4.05, 0.55, 0.2]} onlySelected />
        </>
      )}
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m07_chromosome_structure',
  titleVi: 'Cấu trúc nhiễm sắc thể – các mức đóng gói DNA',
  titleEn: 'Chromosome Structure – Levels of DNA Packaging',
  source: 'SGK Sinh học 12 KNTT – Bài 7',
  parts,
  stages: [
    { titleVi: 'Sợi DNA xoắn kép', titleEn: 'DNA double helix', descVi: 'Phân tử DNA đường kính khoảng 2 nm mang các gene. DNA trong một tế bào người duỗi thẳng dài khoảng 2 mét nên phải đóng gói qua nhiều mức mới vừa trong nhân tế bào.', descEn: 'The 2 nm DNA double helix carries genes; stretched out, one cell’s DNA is about 2 metres long, so it is packaged through several levels.' },
    { titleVi: 'Nucleosome', titleEn: 'Nucleosome', descVi: 'Đoạn DNA khoảng 146 cặp nucleotide quấn gần hai vòng quanh lõi 8 protein histone tạo nucleosome đường kính khoảng 11 nm; các nucleosome nối nhau bằng DNA nối như chuỗi hạt.', descEn: 'About 146 base pairs wrap around an eight-histone core forming an 11 nm nucleosome; linker DNA joins the beads.' },
    { titleVi: 'Sợi 30 nm và vùng xếp cuộn', titleEn: '30 nm fibre and looped domains', descVi: 'Chuỗi nucleosome xoắn thành sợi nhiễm sắc 30 nm, rồi gấp thành các vòng xếp cuộn neo vào khung protein tạo sợi khoảng 300 nm. Mức xoắn điều hoà hoạt động gene: vùng duỗi xoắn gene mới phiên mã.', descEn: 'Nucleosomes coil into a 30 nm fibre, which folds into loops on a protein scaffold; coiling level regulates gene activity.' },
    { titleVi: 'Nhiễm sắc thể kép kì giữa', titleEn: 'Metaphase chromosome', descVi: 'Sau tái bản, nhiễm sắc thể gồm hai chromatid chị em gắn ở tâm động, đầu mút bảo vệ hai đầu, co xoắn cực đại ở kì giữa. Tế bào sinh dưỡng có bộ lưỡng bội 2n, giao tử có bộ đơn bội n.', descEn: 'Two sister chromatids joined at the centromere with telomeres at the ends; body cells are 2n, gametes are n.' },
  ],
  Scene,
  camera: [0, 0.1, 11.2],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  transitionSec: 4,
  sceneCuts: [0, 1, 2],
};
export default def;
