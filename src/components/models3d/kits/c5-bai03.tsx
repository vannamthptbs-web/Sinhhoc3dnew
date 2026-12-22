import React from 'react';
import { Ball, Rod, Tube } from '../engine';
import { ProteinBlob } from './micro';

export type V3 = [number, number, number];
const BASE_C = ['#38bdf8', '#f59e0b', '#34d399', '#f472b6'];
export const OPERON_Y = -0.7;
/** Vùng trên DNA operon lac: [x0, x1, màu] lacI | P | O | lacZ | lacY | lacA */
export const OPERON_REGIONS: [number, number, string][] = [
  [-4.3, -3.35, '#8b5cf6'],
  [-3.2, -2.3, '#22c55e'],
  [-2.15, -1.2, '#ef4444'],
  [-1.05, 0.7, '#0284c7'],
  [0.85, 2.2, '#0ea5e9'],
  [2.35, 3.5, '#38bdf8'],
  [3.62, 4.2, '#94a3b8'],
];

/** DNA operon xoắn kép: hai mạch lệch pha 140° tạo rãnh lớn/rãnh nhỏ,
 *  cặp base hai nửa màu, mạch trên tô màu theo vùng gene. */
export const OperonDna: React.FC = () => {
  const x0 = -4.3, x1 = 4.2, N = 110;
  const pt = (i: number, phase: number): V3 => {
    const x = x0 + ((x1 - x0) * i) / N;
    const a = (x - x0) * 1.5 + phase;
    return [x, OPERON_Y + Math.cos(a) * 0.32, Math.sin(a) * 0.32];
  };
  const s1 = Array.from({ length: N + 1 }, (_, i) => pt(i, 0));
  const s2 = Array.from({ length: N + 1 }, (_, i) => pt(i, 2.44));
  return (
    <group>
      <Tube pts={s2} r={0.07} c="#475569" seg={180} />
      {OPERON_REGIONS.map(([a, b, c], i) => {
        const pts = s1.filter(p => p[0] >= a - 0.01 && p[0] <= b + 0.01);
        return pts.length > 1 ? <Tube key={i} pts={pts} r={0.105} c={c} seg={70} /> : null;
      })}
      {Array.from({ length: 27 }, (_, i) => i * 4 + 2).map((idx, k) => {
        const a = s1[idx]; const b = s2[idx];
        const mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
        return (
          <group key={k}>
            <Rod a={a} b={mid} r={0.042} c={BASE_C[k % 4]} />
            <Rod a={mid} b={b} r={0.042} c={BASE_C[(k + 2) % 4]} />
          </group>
        );
      })}
    </group>
  );
};

/** Lactose/allolactose: hai vòng đường sáu cạnh nối liên kết glycoside,
 *  nguyên tử O đỏ nhỏ; split>0 tách thành glucose + galactose. */
export const LactoseMol: React.FC<{ p?: V3; s?: number; split?: number; rotZ?: number }> =
  ({ p = [0, 0, 0], s = 1, split = 0, rotZ = 0 }) => {
    const ring = (cx: number, cy: number, c: string, key: string) => {
      const pts: V3[] = Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2 + 0.5;
        return [cx + Math.cos(a) * 0.21, cy + Math.sin(a) * 0.17, (i % 2 ? 0.045 : -0.045)] as V3;
      });
      return (
        <group key={key}>
          <Tube pts={[...pts, pts[0]]} r={0.045} c={c} seg={60} />
          {/* audit-allow: nguyên tử vòng đường que–cầu r<=0.085 */}
          {pts.map((q, i) => <Ball key={i} p={q} r={i === 0 ? 0.085 : 0.065} c={i === 0 ? '#ef4444' : '#fde68a'} />)}
          <Rod a={pts[2]} b={[pts[2][0] - 0.1, pts[2][1] + 0.16, 0.08]} r={0.028} c="#fca5a5" />
          <Ball p={[pts[2][0] - 0.12, pts[2][1] + 0.2, 0.09]} r={0.06} c="#ef4444" />
        </group>
      );
    };
    return (
      <group position={p} scale={s} rotation={[0, 0, rotZ]}>
        {ring(-0.27 - split * 0.34, 0.05 + split * 0.14, '#f59e0b', 'gal')}
        {ring(0.27 + split * 0.34, -0.05 - split * 0.14, '#fbbf24', 'glu')}
        {split < 0.5 && <Rod a={[-0.08, 0.02, 0.03]} b={[0.08, -0.02, 0.03]} r={0.04} c="#ef4444" />}
      </group>
    );
  };

/** Protein ức chế lac: dimer bề mặt phân tử gồ ghề, hai đầu bám DNA
 *  (helix-turn-helix) thò xuống rãnh lớn operator, hai túi gắn allolactose
 *  ở lõi; bản tetramer mờ phía sau. */
export const RepressorReal: React.FC<{ inducer?: boolean }> = ({ inducer = false }) => (
  <group>
    {[-1, 1].map(side => (
      <group key={side}>
        {/* lõi gắn chất cảm ứng, khe túi ở mặt trước */}
        <ProteinBlob p={[side * 0.34, 0.42, 0]} r={0.44} c="#6d28d9" c2="#c4b5fd"
          s={[1, 1.12, 0.92]} seed={side > 0 ? 211 : 223} amp={0.24} cleft={0.34} />
        <ProteinBlob p={[side * 0.3, 0.44, 0.34]} r={0.2} c="#2e1065" c2="#7c3aed"
          s={[1, 1.15, 0.5]} seed={227 + side} amp={0.18} cleft={0.4} />
        {/* bản lề nối xuống đầu bám DNA */}
        <Tube pts={[[side * 0.3, 0.08, 0.05], [side * 0.38, -0.22, 0.12], [side * 0.34, -0.48, 0.16]]}
          r={0.085} c="#8b5cf6" seg={32} />
        {/* đầu bám DNA: hai xoắn alpha ôm rãnh lớn */}
        <ProteinBlob p={[side * 0.34, -0.62, 0.16]} r={0.24} c="#7c3aed" c2="#ddd6fe"
          s={[0.9, 1.25, 0.9]} seed={229 + side} amp={0.22} cleft={0.2} />
        <Tube pts={[[side * 0.22, -0.42, 0.34], [side * 0.34, -0.66, 0.4], [side * 0.46, -0.9, 0.34]]}
          r={0.055} c="#a78bfa" seg={28} />
        {inducer && <LactoseMol p={[side * 0.3, 0.44, 0.48]} s={0.62} rotZ={side * 0.4} />}
      </group>
    ))}
    {/* dimer thứ hai của tetramer, lùi phía sau */}
    <ProteinBlob p={[-0.3, 0.5, -0.52]} r={0.38} c="#5b21b6" c2="#a78bfa" s={[1, 1.1, 0.9]} seed={233} amp={0.24} cleft={0.3} o={0.82} />
    <ProteinBlob p={[0.32, 0.5, -0.52]} r={0.38} c="#5b21b6" c2="#a78bfa" s={[1, 1.1, 0.9]} seed={239} amp={0.24} cleft={0.3} o={0.82} />
  </group>
);

/** mRNA chung lacZ/Y/A đang mọc: xương sống cong + nucleotide màu base,
 *  len 0..1 theo tiến trình phiên mã. */
export const MrnaGrow: React.FC<{ len: number }> = ({ len }) => {
  const x0 = -1.05, x1 = 3.45;
  const end = x0 + (x1 - x0) * Math.max(0.001, len);
  const pts: V3[] = Array.from({ length: 37 }, (_, i) => {
    const x = x0 + ((end - x0) * i) / 36;
    return [x, 0.28 + Math.sin(i * 0.42) * 0.13 + (x - x0) * 0.05, 0.55 + Math.cos(i * 0.35) * 0.06] as V3;
  });
  const nBase = Math.max(0, Math.floor(len * 18));
  return (
    <group>
      <Tube pts={pts} r={0.062} c="#0e7490" seg={120} />
      {Array.from({ length: nBase }, (_, i) => {
        const x = x0 + 0.25 + i * ((x1 - x0 - 0.5) / 17);
        return <Ball key={i} p={[x, 0.42 + Math.sin(i * 1.9) * 0.08 + (x - x0) * 0.05, 0.68]} r={0.09} c={BASE_C[i % 4]} />;
      })}
    </group>
  );
};

/** β-galactosidase: nhiều thuỳ bề mặt gồ ghề quanh khe hoạt động sẫm,
 *  lactose nằm trong khe rồi tách glucose + galactose (split 0..1). */
export const BetaGalReal: React.FC<{ split?: number }> = ({ split = 0 }) => (
  <group>
    <ProteinBlob p={[-0.48, 0.3, -0.08]} r={0.5} c="#0f766e" c2="#5eead4" s={[1, 1.05, 0.92]} seed={241} amp={0.25} cleft={0.34} />
    <ProteinBlob p={[0.5, 0.34, -0.08]} r={0.48} c="#0d9488" c2="#99f6e4" s={[1, 1, 0.92]} seed={251} amp={0.25} cleft={0.34} />
    <ProteinBlob p={[0, -0.42, -0.12]} r={0.46} c="#115e59" c2="#2dd4bf" s={[1.35, 0.82, 0.9]} seed={257} amp={0.23} cleft={0.28} />
    <ProteinBlob p={[0.68, 0.82, 0.05]} r={0.3} c="#14b8a6" c2="#ccfbf1" seed={263} amp={0.22} cleft={0.2} />
    <ProteinBlob p={[-0.72, 0.78, 0.05]} r={0.28} c="#14b8a6" c2="#ccfbf1" seed={269} amp={0.22} cleft={0.2} />
    {/* khe hoạt động */}
    <ProteinBlob p={[0, 0.28, 0.36]} r={0.34} c="#042f2e" c2="#134e4a" s={[1.25, 0.85, 0.5]} seed={271} amp={0.16} cleft={0.42} />
    <LactoseMol p={[0, 0.3, 0.58]} s={0.95} split={split} />
  </group>
);
