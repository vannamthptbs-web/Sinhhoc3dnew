import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Ball, Rod, Tube } from '../engine';
import { InstancedBonds, InstancedNucleotides, type NucItem } from './c5-bai01';

export type V3 = [number, number, number];
const BASE_C = ['#38bdf8', '#f59e0b', '#34d399', '#f472b6'];
export const OPERON_Y = -0.7;
/** Vùng liên tục trên DNA operon lac: [x0, x1, màu, tên]
 *  lacI | P | O | lacZ | lacY | lacA | đuôi — các vùng kề nhau, không hở. */
export const OPERON_REGIONS: [number, number, string, string][] = [
  [-4.32, -3.32, '#8b5cf6', 'lacI'],
  [-3.32, -2.38, '#22c55e', 'P'],
  [-2.38, -1.44, '#ef4444', 'O'],
  [-1.44, 0.56, '#0284c7', 'lacZ'],
  [0.56, 2.04, '#0ea5e9', 'lacY'],
  [2.04, 3.36, '#38bdf8', 'lacA'],
  [3.36, 4.08, '#94a3b8', ''],
];
export const PROMOTER_X = -2.85;
export const OPERATOR_X = -1.91;

const regionColor = (x: number): string =>
  (OPERON_REGIONS.find(([a, b]) => x >= a && x < b) ?? OPERON_REGIONS[OPERON_REGIONS.length - 1])[2];

const quatFromBasis = (radial: THREE.Vector3, tangent: THREE.Vector3): [number, number, number, number] => {
  const x = radial.clone().normalize();
  const y = tangent.clone().sub(x.clone().multiplyScalar(tangent.dot(x))).normalize();
  const z = new THREE.Vector3().crossVectors(x, y);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  return [q.x, q.y, q.z, q.w];
};

/**
 * DNA operon lac liền một mạch kiểu bai01: nucleotide instanced (phiến base,
 * vòng đường, phosphate), hai khung đường–phosphate lệch góc ~129° tạo
 * rãnh lớn/rãnh nhỏ, liên kết hydrogen ở giữa. Màu base + khung tô theo
 * vùng lacI/P/O/lacZ/lacY/lacA, chuyển màu đúng ranh giới, không đứt khúc.
 */
export const OperonDna: React.FC = () => {
  const { items, bonds, tubes } = useMemo(() => {
    const N = 36, DX = 0.235, X0 = -4.32, R = 0.4, OFF = 2.25;
    const xs = Array.from({ length: N }, (_, i) => X0 + i * DX);
    const strand = (phase: number) => xs.map((x, i) => {
      const a = i * 0.6 + phase;
      return {
        p: [x, OPERON_Y + Math.cos(a) * R, Math.sin(a) * R] as V3,
        q: quatFromBasis(
          new THREE.Vector3(0, Math.cos(a), Math.sin(a)),
          new THREE.Vector3(1, -Math.sin(a) * 0.28, Math.cos(a) * 0.28)),
        x,
      };
    });
    const s1 = strand(0), s2 = strand(OFF);
    const items: NucItem[] = [...s1, ...s2].map(pt => ({ p: pt.p, q: pt.q, c: regionColor(pt.x), s: 0.92 }));
    const bonds = xs.map((x, i) => {
      const a = i * 0.6;
      const tip = (ang: number): V3 => [x, OPERON_Y + Math.cos(ang) * 0.11, Math.sin(ang) * 0.11];
      return { a: tip(a), b: tip(a + OFF), o: 1 };
    });
    // Khung đường–phosphate liền: mỗi vùng một đoạn ống, hai đầu chồng lên
    // vùng kề một nucleotide nên không hở giữa các vùng gene.
    const tubes: { pts: V3[]; c: string }[] = [];
    for (const s of [s1, s2]) {
      OPERON_REGIONS.forEach(([a, b, c]) => {
        const pts = s.filter(pt => pt.x >= a - DX && pt.x <= b + DX).map(pt => pt.p);
        if (pts.length > 1) tubes.push({ pts, c });
      });
    }
    return { items, bonds, tubes };
  }, []);
  return (
    <group>
      {tubes.map((tb, i) => <Tube key={i} pts={tb.pts} r={0.052} c={tb.c} seg={60} />)}
      <InstancedNucleotides items={items} />
      <InstancedBonds items={bonds} />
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

/** mRNA chung lacZ/Y/A đang mọc: xương sống cong + nucleotide màu base,
 *  len 0..1 theo tiến trình phiên mã. */
export const MrnaGrow: React.FC<{ len: number }> = ({ len }) => {
  const x0 = -1.44, x1 = 3.36;
  const end = x0 + (x1 - x0) * Math.max(0.001, len);
  const pts: V3[] = Array.from({ length: 37 }, (_, i) => {
    const x = x0 + ((end - x0) * i) / 36;
    return [x, 0.34 + Math.sin(i * 0.42) * 0.13 + (x - x0) * 0.04, 0.55 + Math.cos(i * 0.35) * 0.06] as V3;
  });
  const nBase = Math.max(0, Math.floor(len * 18));
  return (
    <group>
      <Tube pts={pts} r={0.062} c="#0e7490" seg={120} />
      {Array.from({ length: nBase }, (_, i) => {
        const x = x0 + 0.25 + i * ((x1 - x0 - 0.5) / 17);
        return <Ball key={i} p={[x, 0.48 + Math.sin(i * 1.9) * 0.08 + (x - x0) * 0.04, 0.68]} r={0.09} c={BASE_C[i % 4]} />;
      })}
    </group>
  );
};
