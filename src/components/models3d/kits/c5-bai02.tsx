import React, { useMemo } from 'react';
import { Atoms, residueAtoms } from './phan-tu';
import { InstancedNucleotides, type NucItem } from './c5-bai01';
import { Ball, Rod, Tube } from '../engine';
import { ProteinBlob } from './micro';

export type V3 = [number, number, number];
const BASE_C = ['#38bdf8', '#f59e0b', '#34d399', '#f472b6'];

/** DNA xoắn kép thật: hai mạch lệch pha 140° nên có rãnh lớn/rãnh nhỏ rõ,
 *  cặp base là thanh nối hai nửa màu; bong bóng tháo xoắn quanh polymerase. */
export const DnaHelixReal: React.FC<{
  x0?: number; x1?: number; y?: number; openX?: number; openAmt?: number;
}> = ({ x0 = -4, x1 = 4, y = 0.25, openX = 99, openAmt = 0 }) => {
  const N = 90;
  const pt = (i: number, phase: number): V3 => {
    const x = x0 + ((x1 - x0) * i) / N;
    const a = (x - x0) * 1.55 + phase;
    const open = openAmt * Math.exp(-(((x - openX) / 0.8) ** 2));
    const r = 0.34 + open * 0.38;
    return [x, y + Math.cos(a) * r + (phase === 0 ? open * 0.35 : -open * 0.35), Math.sin(a) * r];
  };
  const s1 = Array.from({ length: N + 1 }, (_, i) => pt(i, 0));
  const s2 = Array.from({ length: N + 1 }, (_, i) => pt(i, 2.44));
  const region = (a: number, b: number, c: string) => {
    const pts = s1.filter(p => p[0] >= a && p[0] <= b);
    return pts.length > 1 ? <Tube pts={pts} r={0.115} c={c} seg={60} /> : null;
  };
  return (
    <group>
      <Tube pts={s1} r={0.075} c="#7dd3fc" seg={160} />
      <Tube pts={s2} r={0.075} c="#0369a1" seg={160} />
      {region(-3.95, -2.45, '#22c55e')}
      {region(-2.3, 2.3, '#0284c7')}
      {region(2.45, 3.85, '#ec4899')}
      {Array.from({ length: 21 }, (_, i) => i * 4 + 2).map((idx, k) => {
        const a = s1[idx]; const b = s2[idx];
        const mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
        const fade = 1 - openAmt * Math.exp(-(((a[0] - openX) / 0.75) ** 2)) * 0.9;
        return (
          <group key={k}>
            <Rod a={a} b={mid} r={0.045} c={BASE_C[k % 4]} o={fade} />
            <Rod a={mid} b={b} r={0.045} c={BASE_C[(k + 2) % 4]} o={fade} />
          </group>
        );
      })}
    </group>
  );
};

/** RNA polymerase: enzyme nhiều thuỳ bề mặt phân tử gồ ghề, khe kênh DNA,
 *  kẹp (clamp) ôm DNA, ion Mg2+ ở trung tâm hoạt động, NTP đang vào. */
export const RnaPolymeraseReal: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <ProteinBlob p={[-0.42, 0.42, -0.1]} r={0.52} c="#c2410c" c2="#fb923c" s={[1.05, 0.95, 0.9]} seed={71} amp={0.24} cleft={0.3} />
    <ProteinBlob p={[0.45, 0.4, -0.12]} r={0.5} c="#ea580c" c2="#fdba74" s={[1, 0.95, 0.9]} seed={73} amp={0.24} cleft={0.3} />
    <ProteinBlob p={[0, -0.42, -0.15]} r={0.46} c="#9a3412" c2="#f97316" s={[1.25, 0.8, 0.85]} seed={79} amp={0.22} cleft={0.26} />
    <ProteinBlob p={[0.72, 0.78, 0.15]} r={0.3} c="#fb923c" c2="#ffedd5" seed={83} amp={0.2} cleft={0.18} />
    {/* kẹp ôm phía trên kênh DNA */}
    <Tube pts={[[-0.75, 0.55, 0.42], [-0.3, 0.95, 0.5], [0.35, 0.95, 0.5], [0.78, 0.5, 0.42]]} r={0.13} c="#f97316" seg={48} />
    {/* kênh hoạt động tối + Mg2+ + NTP vào */}
    <ProteinBlob p={[0, 0.05, 0.38]} r={0.3} c="#431407" c2="#7c2d12" s={[1.15, 0.75, 0.55]} seed={89} amp={0.18} cleft={0.35} />
    <Ball p={[0.12, 0.02, 0.62]} r={0.09} c="#fde68a" />
    <Ball p={[0.48, -0.35, 0.55]} r={0.13} c="#34d399" />
    <Rod a={[0.48, -0.35, 0.55]} b={[0.2, -0.08, 0.6]} r={0.035} c="#a7f3d0" />
  </group>
);

/** Màu base dùng chung với bài 1 và bài 4: A xanh dương, U hồng, G lục, C vàng */
export const RNA_C: Record<string, string> = { A: '#38bdf8', U: '#f472b6', G: '#34d399', C: '#fbbf24' };
/** 9 codon mã hoá đúng Met–Lys–Ser–Leu–Asp–Phe–Ala–Thr–Val của chuỗi polypeptide trong cảnh, rồi codon kết thúc UAA */
export const MRNA_SEQ = 'AUGAAAUCUCUGGAUUUCGCAACCGUUUAA';
/** mRNA: xương sống cong + từng codon là bộ ba nucleotide màu base. */
export const MrnaReal: React.FC<{ x0?: number; x1?: number; y?: number; z?: number; codons?: number }> =
  ({ x0 = -4.1, x1 = 4.15, y = -0.9, z = 0, codons = 10 }) => {
    const pts: V3[] = Array.from({ length: 41 }, (_, i) => {
      const x = x0 + ((x1 - x0) * i) / 40;
      return [x, y + Math.sin(i * 0.55) * 0.07, z + Math.cos(i * 0.4) * 0.05] as V3;
    });
    const n = codons * 3, items: NucItem[] = Array.from({ length: n }, (_, i) => { const c = Math.floor(i / 3), b = i % 3, x = x0 + 0.55 + c * ((x1 - x0 - 1.1) / Math.max(1, codons - 1)) + (b - 1) * 0.2, u = (x - x0) / (x1 - x0), k = u * 40; return { p: [x, y - 0.06 + Math.sin(k * 0.55) * 0.07, z + 0.02 + Math.cos(k * 0.4) * 0.05] as V3, q: [0, 0, -Math.SQRT1_2, Math.SQRT1_2] as [number, number, number, number], c: RNA_C[MRNA_SEQ[(c * 3 + b) % MRNA_SEQ.length]], s: 1.12 }; });
    return (
      <group>
        <Tube pts={pts} r={0.045} c="#3a8ea6" seg={110} />
        <InstancedNucleotides items={items} />
      </group>
    );
  };

/** tRNA hình chữ L thật: thân nhận amino acid (CCA) một đầu, vòng anticodon
 *  đầu kia, hai vòng D/T ở góc L, các cặp base là bậc thang. */
export const TrnaReal: React.FC<{ c: string; aa: string; s?: number; rotZ?: number; showAa?: boolean }> =
  ({ c, aa, s = 1, rotZ = 0, showAa = true }) => (
    <group scale={s} rotation={[0, 0, rotZ]}>
      {/* thân nhận (acceptor stem) đi lên */}
      <Tube pts={[[0.05, -0.05, 0], [0.18, 0.35, 0.03], [0.34, 0.72, 0]]} r={0.085} c={c} seg={36} />
      <Tube pts={[[-0.12, 0.02, 0.05], [0.02, 0.4, 0.08], [0.18, 0.74, 0.05]]} r={0.075} c={c} seg={36} />
      {[0.15, 0.35, 0.55].map((yy, i) => (
        <Rod key={i} a={[-0.06 + yy * 0.28, yy, 0.06]} b={[0.11 + yy * 0.28, yy + 0.03, 0.03]} r={0.03} c="#e0f2fe" />
      ))}
      {/* thân anticodon đi xuống-trái + vòng anticodon */}
      <Tube pts={[[0, -0.02, 0], [-0.16, -0.38, 0.02], [-0.2, -0.68, 0]]} r={0.085} c={c} seg={36} />
      <Tube pts={[[-0.2, -0.68, 0], [-0.42, -0.85, 0.05], [-0.62, -0.72, 0.02], [-0.55, -0.45, 0]]} r={0.07} c={c} seg={40} />
      {[-0.58, -0.44, -0.3].map((x, i) => (
        <Ball key={i} p={[x, -0.86 + Math.abs(i - 1) * 0.05, 0.12]} r={0.085} c={BASE_C[i]} />
      ))}
      {/* vòng D và vòng T ở góc chữ L */}
      <Tube pts={[[-0.05, 0.08, -0.05], [-0.42, 0.22, -0.08], [-0.5, -0.12, -0.05], [-0.22, -0.3, 0]]} r={0.06} c={c} seg={44} />
      <Tube pts={[[0.16, 0.3, -0.06], [0.52, 0.28, -0.08], [0.58, -0.02, -0.05], [0.3, -0.16, 0]]} r={0.06} c={c} seg={44} />
      <ProteinBlob p={[0, 0, 0]} r={0.17} c={c} c2="#ffffff" s={[1.15, 0.9, 0.8]} seed={97} amp={0.2} cleft={0.12} />
      {showAa && (
        <group>
          <Rod a={[0.34, 0.74, 0.03]} b={[0.46, 0.9, 0.08]} r={0.035} c="#e0f2fe" />
          <ProteinBlob p={[0.56, 1.0, 0.1]} r={0.18} c={aa} c2="#ffffff" seed={101} amp={0.22} cleft={0.15} />
        </group>
      )}
    </group>
  );

/** Ribosome hai tiểu đơn vị bề mặt gồ ghề: mấu trung tâm, cuống L1, rãnh
 *  mRNA, ba hốc E-P-A, hầm thoát chuỗi polypeptide. split: tách khi kết thúc. */
export const RibosomeReal: React.FC<{ p: V3; split?: number }> = ({ p, split = 0 }) => (
  <group position={p}>
    {/* tiểu đơn vị lớn */}
    <group position={[split * 0.5, split * 0.85, -0.15]}>
      <ProteinBlob p={[0, 0.62, -0.12]} r={0.98} c="#6d28d9" c2="#c4b5fd" s={[1.28, 0.94, 0.95]} seed={103} amp={0.2} cleft={0.16} o={0.96} />
      <ProteinBlob p={[-0.15, 1.42, 0.05]} r={0.42} c="#7c3aed" c2="#ddd6fe" s={[1.1, 0.85, 0.9]} seed={107} amp={0.22} cleft={0.15} />
      <ProteinBlob p={[0.95, 0.95, 0.15]} r={0.36} c="#8b5cf6" c2="#ede9fe" seed={109} amp={0.22} cleft={0.15} />
      {/* cuống L1 phía vị trí E */}
      <Tube pts={[[-1.05, 0.75, 0.25], [-1.35, 0.35, 0.4], [-1.25, -0.05, 0.5]]} r={0.11} c="#a78bfa" seg={36} />
      <ProteinBlob p={[-1.22, -0.18, 0.52]} r={0.24} c="#8b5cf6" c2="#ede9fe" seed={113} amp={0.2} cleft={0.12} />
      {/* rRNA quấn mặt trước */}
      <Tube pts={[[-0.95, 1.15, 0.72], [-0.35, 1.45, 0.8], [0.45, 1.3, 0.78], [0.95, 0.75, 0.66]]} r={0.055} c="#f9a8d4" seg={60} />
      {/* hầm thoát chuỗi */}
      <ProteinBlob p={[-0.55, 1.28, 0.62]} r={0.2} c="#2e1065" c2="#4c1d95" s={[1, 1, 0.55]} seed={127} amp={0.15} cleft={0.3} />
      {/* ba hốc E-P-A */}
      {[-0.62, 0, 0.62].map((x, i) => (
        <ProteinBlob key={i} p={[x, -0.28, 0.55]} r={0.24} c={['#475569', '#92400e', '#166534'][i]} c2="#e2e8f0"
          s={[1, 0.85, 0.5]} seed={131 + i * 6} amp={0.18} cleft={0.32} />
      ))}
    </group>
    {/* tiểu đơn vị bé: đầu + thân + bệ đỡ mRNA */}
    <group position={[-split * 0.4, -split * 0.7, -0.05]}>
      <ProteinBlob p={[0, -1.28, -0.08]} r={0.72} c="#a78bfa" c2="#ede9fe" s={[1.38, 0.6, 0.92]} seed={137} amp={0.2} cleft={0.14} o={0.97} />
      <ProteinBlob p={[0.72, -0.95, 0.1]} r={0.34} c="#8b5cf6" c2="#ddd6fe" seed={139} amp={0.22} cleft={0.14} />
      <Tube pts={[[-0.95, -1.05, 0.55], [-0.3, -0.88, 0.62], [0.45, -0.9, 0.6], [0.95, -1.12, 0.5]]} r={0.05} c="#fbcfe8" seg={60} />
    </group>
  </group>
);

/** Chuỗi polypeptide: các amino acid nối nhau, carbon theo màu từng loại, O đỏ, N xanh, S vàng */
const PP = ['Met', 'Lys', 'Ser', 'Leu', 'Asp', 'Phe', 'Ala', 'Thr', 'Val', 'Tyr', 'Pro', 'Glu'];
export const PolypeptideReal: React.FC<{ pts: V3[]; colors: string[] }> = ({ pts, colors }) => {
  const at = useMemo(() => pts.flatMap((p, i) => { const L = residueAtoms(PP[i % PP.length], colors[i % colors.length], p, 0.072, i % 2 === 1); if (i) { const a = pts[i - 1]; for (const u of [0.36, 0.62]) L.push({ p: [a[0] + (p[0] - a[0]) * u, a[1] + (p[1] - a[1]) * u, a[2] + (p[2] - a[2]) * u], r: 0.07, c: u < 0.5 ? '#cfd6dc' : '#4d78d6' }); } return L; }), [JSON.stringify(pts), JSON.stringify(colors)]);
  return <Atoms items={at} />;
};

/** Yếu tố giải phóng: protein thuôn có khe nhận codon kết thúc. */
export const ReleaseFactorReal: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <ProteinBlob r={0.36} c="#b91c1c" c2="#fca5a5" s={[0.85, 1.3, 0.85]} seed={157} amp={0.24} cleft={0.3} />
    <ProteinBlob p={[0.05, 0.5, 0.12]} r={0.2} c="#dc2626" c2="#fee2e2" seed={163} amp={0.22} cleft={0.18} />
    <Tube pts={[[0, -0.4, 0.1], [0.08, -0.72, 0.18]]} r={0.07} c="#f87171" seg={20} />
  </group>
);
