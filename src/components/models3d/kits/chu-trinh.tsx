import React from 'react';
import { Part } from '../engine';
import { MolReal, type MolKind } from './phan-tu-nho';
import { CurveArrow } from './sinh-thai';

/** Chu trình các chất: phân tử thật xếp quanh vòng, mũi tên cong nối tiếp */
type V3 = [number, number, number];
export const Cycle: React.FC<{ p: V3; r: number; c: string; mols: [MolKind, number][]; w?: number; a0?: number }> = ({ p, r, c, mols, w = 0.03, a0 = Math.PI / 2 }) => <group position={p}>{mols.map(([k, s], i) => { const n = mols.length, a = a0 - (i / n) * 6.28319, d = 6.28319 / n, g = 0.27, at = (u: number): V3 => [Math.cos(a - u) * r, Math.sin(a - u) * r, 0]; return <group key={i}><MolReal kind={k} p={at(0)} s={s} rot={[0.3, 0.3 * i, a]} /><CurveArrow pts={[0, 0.25, 0.5, 0.75, 1].map(u => at(d * (g + (1 - 2 * g) * u)))} c={c} r={w} /></group>; })}</group>;
/** Gắn các phần của một bộ mô hình vào bộ phận (nhãn) của bài */
export const wrapIds = (m: Record<string, string>) => (id: string, n: React.ReactNode) => <Part id={m[id] ?? id}>{n}</Part>;
