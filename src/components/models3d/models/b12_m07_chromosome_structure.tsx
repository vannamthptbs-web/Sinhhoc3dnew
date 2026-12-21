import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Tag, Arrow, Bob, kf } from '../engine';
import { OrgBall, V3 } from './b11_shared';

/**
 * Bài 7 Sinh 12 – Các mức xoắn của nhiễm sắc thể: sợi DNA → nucleosome
 * (DNA quấn quanh histone) → sợi nhiễm sắc → nhiễm sắc thể kép kì giữa
 * gồm hai chromatid chị em gắn ở tâm động, đầu mút hai đầu.
 */
const parts: ModelDef['parts'] = [
  { id: 'dna', nameVi: 'Sợi DNA', nameEn: 'DNA strand', ipa: '/ˌdiː en ˈeɪ strænd/', color: '#0284c7', descVi: 'Phân tử DNA rất dài mang các gene; nếu duỗi thẳng, DNA trong một tế bào người dài khoảng 2 mét nên phải được đóng gói nhiều mức.', descEn: 'The very long DNA molecule carrying genes must be packaged through several levels of coiling.' },
  { id: 'nucleosome', nameVi: 'Nucleosome – histone', nameEn: 'Nucleosome and histones', ipa: '/ˈnjuːkliəsəʊm/', color: '#f59e0b', descVi: 'Đơn vị cấu trúc cơ bản của nhiễm sắc thể: đoạn DNA quấn quanh khối protein histone, trông như chuỗi hạt.', descEn: 'The basic unit of chromatin: DNA wrapped around a core of histone proteins, like beads on a string.' },
  { id: 'soi_nhiem_sac', nameVi: 'Sợi nhiễm sắc', nameEn: 'Chromatin fibre', ipa: '/ˈkrəʊmətɪn ˈfaɪbə/', color: '#7c3aed', descVi: 'Chuỗi nucleosome xoắn lại thành sợi nhiễm sắc, tiếp tục gấp xoắn nhiều mức. Vùng xoắn chặt gene thường không hoạt động, vùng duỗi xoắn gene mới phiên mã.', descEn: 'Nucleosomes coil into a chromatin fibre; tightly coiled regions are usually inactive.' },
  { id: 'chromatid', nameVi: 'Chromatid chị em', nameEn: 'Sister chromatids', ipa: '/ˈsɪstə ˈkrəʊmətɪdz/', color: '#db2777', descVi: 'Sau tái bản DNA, nhiễm sắc thể gồm hai chromatid chị em giống hệt nhau, mỗi chromatid chứa một phân tử DNA.', descEn: 'After replication, a chromosome consists of two identical sister chromatids, each with one DNA molecule.' },
  { id: 'tam_dong', nameVi: 'Tâm động', nameEn: 'Centromere', ipa: '/ˈsentrəmɪə/', color: '#dc2626', stages: [3], descVi: 'Vùng thắt eo nối hai chromatid chị em, nơi thoi phân bào gắn vào để kéo các chromatid về hai cực tế bào khi phân bào.', descEn: 'The constricted region joining sister chromatids where spindle fibres attach.' },
  { id: 'dau_mut', nameVi: 'Đầu mút (telomere)', nameEn: 'Telomere', ipa: '/ˈteləmɪə/', color: '#16a34a', stages: [3], descVi: 'Đoạn DNA đặc biệt ở hai đầu nhiễm sắc thể, bảo vệ đầu nhiễm sắc thể khỏi bị phân giải và dính vào nhau.', descEn: 'Special DNA caps protecting the ends of chromosomes.' },
  { id: 'bo_nst', nameVi: 'Bộ nhiễm sắc thể (2n / n)', nameEn: 'Chromosome set (2n / n)', ipa: '/ˈkrəʊməsəʊm set/', color: '#0d9488', stages: [3], descVi: 'Tế bào sinh dưỡng có bộ lưỡng bội 2n gồm các cặp tương đồng; giao tử có bộ đơn bội n. Ở người 2n = 46, n = 23.', descEn: 'Body cells are diploid (2n) with homologous pairs; gametes are haploid (n). In humans 2n = 46, n = 23.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  // Mức hiện diện của từng mức cấu trúc theo timeline
  const wDna = kf(t, [1, 0.62, 0.48, 0.38]);
  const wNuc = kf(t, [0.58, 1, 0.62, 0.45]);
  const wFib = kf(t, [0.5, 0.58, 1, 0.58]);
  const wChr = kf(t, [0.52, 0.55, 0.65, 1]);
  const helixPts = (phase: number): V3[] => Array.from({ length: 41 }, (_, i) => {
    const y = -1.7 + (i / 40) * 3.4;
    const a = i * 0.55 + phase;
    return [Math.cos(a) * 0.34, y, Math.sin(a) * 0.34];
  });
  const fiberPts: V3[] = Array.from({ length: 61 }, (_, i) => {
    const y = -1.75 + (i / 60) * 3.5;
    const a = i * 0.62;
    return [Math.cos(a) * 0.42, y, Math.sin(a) * 0.42];
  });
  // Một chromatid: hai tay cong từ tâm động ra hai đầu
  const arm = (sx: number, sy: number): V3[] => [
    [sx * 0.08, sy * 0.05, 0],
    [sx * 0.34, sy * 0.75, 0.08],
    [sx * 0.52, sy * 1.45, 0.02],
    [sx * 0.58, sy * 1.95, 0],
  ];
  return (
    <group>
      {/* Mức 1: sợi DNA xoắn kép */}
      <group position={[-3.35, 0.25, 0]} scale={wDna}>
        <Part id="dna">
          <Tube pts={helixPts(0)} r={0.075} c="#0284c7" seg={110} />
          <Tube pts={helixPts(Math.PI)} r={0.075} c="#38bdf8" seg={110} />
          {Array.from({ length: 13 }, (_, i) => {
            const y = -1.55 + i * 0.26; const a = i * 1.7;
            return <Tube key={i} pts={[[Math.cos(a) * 0.32, y, Math.sin(a) * 0.32], [0, y, 0], [-Math.cos(a) * 0.32, y, -Math.sin(a) * 0.32]]} r={0.035} c={['#f472b6', '#fbbf24', '#34d399'][i % 3]} seg={12} />;
          })}
        </Part>
      </group>
      <Arrow a={[-2.55, 0.25, 0.2]} b={[-2.05, 0.25, 0.2]} c="#0284c7" r={0.04} />

      {/* Mức 2: nucleosome chuỗi hạt */}
      <group position={[-1.15, 0.25, 0]} scale={wNuc}>
        <Part id="nucleosome">
          <Tube pts={Array.from({ length: 33 }, (_, i) => {
            const y = -1.8 + (i / 32) * 3.6;
            return [Math.sin(i * 0.85) * 0.5, y, Math.cos(i * 0.85) * 0.18] as V3;
          })} r={0.055} c="#0284c7" seg={100} />
          {Array.from({ length: 6 }, (_, i) => {
            const y = -1.5 + i * 0.6;
            const x = Math.sin((i * 5.33 + 2.7) * 0.85) * 0.5;
            return (
              <group key={i} position={[x, y, 0.12]}>
                <OrgBall r={0.3} c="#f59e0b" s={[1.15, 0.9, 0.9]} amp={0.04} />
                <Ball p={[-0.14, 0.13, 0.2]} r={0.13} c="#fbbf24" />
                <Ball p={[0.16, -0.1, 0.2]} r={0.12} c="#ea580c" />
                <Tube pts={Array.from({ length: 17 }, (_, k) => {
                  const a = (k / 16) * Math.PI * 3.4;
                  return [Math.cos(a) * 0.36, (k / 16 - 0.5) * 0.42, Math.sin(a) * 0.3 + 0.05] as V3;
                })} r={0.045} c="#38bdf8" seg={60} />
              </group>
            );
          })}
        </Part>
      </group>
      <Arrow a={[-0.15, 0.25, 0.2]} b={[0.35, 0.25, 0.2]} c="#f59e0b" r={0.04} />

      {/* Mức 3: sợi nhiễm sắc xoắn */}
      <group position={[1.25, 0.25, -0.1]} scale={Math.max(wFib, 0.001)}>
        <Part id="soi_nhiem_sac">
          <Tube pts={fiberPts} r={0.17} c="#8b5cf6" seg={140} />
          {fiberPts.filter((_, i) => i % 5 === 0).map((p, i) => (
            <Ball key={i} p={[p[0], p[1], p[2] + 0.13]} r={0.13} c={i % 2 ? '#c4b5fd' : '#f59e0b'} />
          ))}
        </Part>
      </group>
      <Arrow a={[2.05, 0.25, 0.2]} b={[2.5, 0.25, 0.2]} c="#7c3aed" r={0.04} />

      {/* Mức 4: nhiễm sắc thể kép kì giữa */}
      <group position={[3.35, 0.35, 0.15]} scale={Math.max(wChr, 0.001)}>
        <Part id="chromatid">
          {([[-1, 1], [-1, -1], [1, 1], [1, -1]] as const).map(([sx, sy], i) => (
            <group key={i}>
              <Tube pts={arm(sx, sy)} r={0.21} c={sx < 0 ? '#ec4899' : '#db2777'} seg={50} />
              {arm(sx, sy).slice(1).map((p, k) => (
                <Ball key={k} p={[p[0], p[1], p[2] + 0.15]} r={0.11} c={k % 2 ? '#f9a8d4' : '#fbbf24'} />
              ))}
            </group>
          ))}
        </Part>
        <Part id="tam_dong">
          <OrgBall r={0.3} c="#dc2626" s={[1.25, 0.8, 0.9]} amp={0.03} />
          <Ball p={[0, 0, 0.24]} r={0.13} c="#fca5a5" />
        </Part>
        <Part id="dau_mut">
          {([[-1, 1], [-1, -1], [1, 1], [1, -1]] as const).map(([sx, sy], i) => (
            <Ball key={i} p={[sx * 0.58, sy * 2.02, 0.05]} r={0.17} c="#16a34a" s={[0.9, 1.15, 0.9]} />
          ))}
        </Part>
      </group>
      <Tag show={stage === 3} p={[3.35, 2.95, 0.3]} tone="rose">NST kép kì giữa</Tag>
      <Tag show={stage === 0} p={[-3.35, 2.55, 0.2]} tone="sky">DNA duỗi thẳng rất dài</Tag>
      <Tag show={stage === 1} p={[-1.15, 2.75, 0.2]} tone="amber">Chuỗi hạt nucleosome</Tag>
      <Tag show={stage === 2} p={[1.25, 2.75, 0.2]} tone="slate">Sợi nhiễm sắc xoắn nhiều mức</Tag>

      {/* Bộ NST đồ thu nhỏ phía dưới ở giai đoạn cuối */}
      <Part id="bo_nst" position={[-1.5, -2.32, 0.2]} scale={Math.max(0.001, kf(t, [0.001, 0.001, 0.001, 1]))}>
        {Array.from({ length: 6 }, (_, k) => {
          const s = 0.34 - k * 0.032;
          return (
            <group key={k} position={[-2.1 + k * 0.85, 0, 0]}>
              {[0, 1].map(j => (
                <group key={j} position={[-0.16 + j * 0.32, 0, 0]} scale={s}>
                  <Tube pts={[[-0.35, 1, 0], [-0.1, 0, 0], [-0.35, -1, 0]]} r={0.17} c="#0d9488" seg={30} />
                  <Tube pts={[[0.35, 1, 0], [0.1, 0, 0], [0.35, -1, 0]]} r={0.17} c="#14b8a6" seg={30} />
                  <Ball r={0.16} c="#dc2626" />
                </group>
              ))}
            </group>
          );
        })}
      </Part>
      <Tag show={stage === 3} p={[-1.5, -3.02, 0.3]} tone="emerald">Cặp NST tương đồng: 2n (người 2n = 46)</Tag>
      <Bob amp={0.05} speed={1.1}>
        <Ball p={[-4.15, -2.2, 0.2]} r={0.13} c="#38bdf8" />
        <Ball p={[-3.65, -2.55, 0.3]} r={0.11} c="#f59e0b" />
      </Bob>

      <Label id="dna" p={[-3.5, -2.35, 0.1]} anchor={[-3.35, -1.55, 0.1]} />
      <Label id="nucleosome" p={[-1.25, -2.5, 0.15]} anchor={[-1.15, -1.7, 0.15]} />
      <Label id="soi_nhiem_sac" p={[1.3, -2.45, 0.1]} anchor={[1.25, -1.65, 0.1]} />
      <Label id="chromatid" p={[4.15, 1.7, 0.3]} anchor={[3.85, 1.35, 0.3]} />
      <Label id="tam_dong" p={[4.25, 0.3, 0.4]} anchor={[3.55, 0.35, 0.4]} onlySelected />
      <Label id="dau_mut" p={[4.15, -1.55, 0.3]} anchor={[3.9, -1.6, 0.3]} />
      <Label id="bo_nst" p={[1.65, -2.55, 0.3]} anchor={[0.85, -2.55, 0.3]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m07_chromosome_structure',
  titleVi: 'Cấu trúc nhiễm sắc thể – các mức xoắn',
  titleEn: 'Chromosome Structure – Levels of Coiling',
  source: 'SGK Sinh học 12 KNTT – Bài 7',
  parts,
  stages: [
    { titleVi: 'Sợi DNA', titleEn: 'DNA strand', descVi: 'Phân tử DNA mang các gene rất dài, phải được đóng gói gọn trong nhân tế bào qua nhiều mức xoắn.', descEn: 'The long DNA molecule carrying genes must be packaged compactly inside the nucleus.' },
    { titleVi: 'Nucleosome', titleEn: 'Nucleosome', descVi: 'DNA quấn quanh khối protein histone tạo nucleosome – đơn vị cấu trúc cơ bản của nhiễm sắc thể, trông như chuỗi hạt.', descEn: 'DNA wraps around histone proteins forming nucleosomes, like beads on a string.' },
    { titleVi: 'Sợi nhiễm sắc', titleEn: 'Chromatin fibre', descVi: 'Chuỗi nucleosome xoắn thành sợi nhiễm sắc và gấp xoắn nhiều mức; mức xoắn điều hoà hoạt động của gene.', descEn: 'Nucleosomes coil into a chromatin fibre; the degree of coiling regulates gene activity.' },
    { titleVi: 'Nhiễm sắc thể kép kì giữa', titleEn: 'Metaphase chromosome', descVi: 'Sau tái bản, nhiễm sắc thể gồm hai chromatid chị em gắn ở tâm động, đầu mút bảo vệ hai đầu; co xoắn cực đại ở kì giữa. Tế bào sinh dưỡng có bộ 2n, giao tử có bộ n.', descEn: 'Two sister chromatids joined at the centromere, with telomeres at the ends; body cells are 2n, gametes are n.' },
  ],
  Scene,
  camera: [0, 0.1, 10.8],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  transitionSec: 4,
};
export default def;
