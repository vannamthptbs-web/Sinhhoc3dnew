import React, { useMemo } from 'react';
import * as THREE from 'three';
import { RIBBON, HBONDS } from './ruy-bang-du-lieu';
import { HBond } from './cau-que';

/** Ruy băng theo khung xương protein thật: xoắn α là dải uốn, phiến β là mũi tên dẹt, đoạn nối là ống mảnh */
type V3 = [number, number, number];
export const ribbonGeo = (rows: number[][], cH: string, cE: string, cC: string): THREE.BufferGeometry => {
  const n = rows.length, CA = rows.map(r => new THREE.Vector3(r[0], r[1], r[2])), NV: THREE.Vector3[] = []; rows.forEach((r, i) => { const t = CA[Math.min(n - 1, i + 1)].clone().sub(CA[Math.max(0, i - 1)]).normalize(), o = new THREE.Vector3(r[3], r[4], r[5]); const s = t.clone().cross(o).normalize(); if (i && s.dot(NV[i - 1]) < 0) s.negate(); NV.push(s); });
  const sm = CA.map((c, i) => (rows[i][6] === 2 && i && i < n - 1 ? c.clone().multiplyScalar(0.5).addScaledVector(CA[i - 1], 0.25).addScaledVector(CA[i + 1], 0.25) : c)), cv = new THREE.CatmullRomCurve3(sm, false, 'centripetal'), K = 8, N = (n - 1) * K, S = 12, pos: number[] = [], col: number[] = [], idx: number[] = [], c = new THREE.Color(), t = new THREE.Vector3(), p = new THREE.Vector3(), w = new THREE.Vector3(), h = new THREE.Vector3(), CO = [new THREE.Color(cC), new THREE.Color(cH), new THREE.Color(cE)];
  const dim = (k: number, f: number): [number, number] => { const y = rows[k][6]; if (y === 1) return [1.35, 0.24]; if (y === 2) { let e = 0; while (k + e + 1 < n && rows[k + e + 1][6] === 2) e++; const left = e - f; return left < 1.4 ? [Math.max(0.15, (2.1 * Math.max(0, left)) / 1.4), 0.24] : [1.15, 0.24]; } return [0.3, 0.3]; };
  for (let i = 0; i <= N; i++) { const u = i / N, x = u * (n - 1), k = Math.min(n - 2, Math.floor(x)), f = x - k; cv.getPoint(u, p); cv.getTangent(u, t); w.copy(NV[k]).lerp(NV[k + 1], f); w.addScaledVector(t, -w.dot(t)).normalize(); h.crossVectors(t, w); const a = dim(k, f), b = dim(Math.min(n - 1, k + 1), 0), same = rows[k][6] === rows[Math.min(n - 1, k + 1)][6], W = same ? a[0] : a[0] + (b[0] - a[0]) * f, H = same ? a[1] : a[1] + (b[1] - a[1]) * f; c.copy(CO[rows[f > 0.5 ? Math.min(n - 1, k + 1) : k][6]]); for (let j = 0; j < S; j++) { const q = (j / S) * 6.28319, cx = Math.sign(Math.cos(q)) * Math.pow(Math.abs(Math.cos(q)), 0.6), sy = Math.sin(q); pos.push(p.x + w.x * cx * W + h.x * sy * H, p.y + w.y * cx * W + h.y * sy * H, p.z + w.z * cx * W + h.z * sy * H); const l = sy < 0 ? 0.82 : 1; col.push(c.r * l, c.g * l, c.b * l); if (i < N) { const v = i * S + j, z = i * S + ((j + 1) % S); idx.push(v, z, v + S, z, z + S, v + S); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
export const Ribbon: React.FC<{ id: string; p?: V3; s?: number; rot?: V3; c?: [string, string, string]; o?: number }> = ({ id, p = [0, 0, 0], s = 0.02, rot, c = ['#c2566f', '#4f94c7', '#b9c2c9'], o = 1 }) => {
  const g = useMemo(() => ribbonGeo(RIBBON[id], c[0], c[1], c[2]), [id, c[0], c[1], c[2]]);
  return <mesh geometry={g} position={p} rotation={rot} scale={s} castShadow={o >= 1}><meshPhysicalMaterial vertexColors roughness={0.35} clearcoat={0.5} side={THREE.DoubleSide} transparent={o < 1} opacity={o} /></mesh>;
};
export const ProtHBonds: React.FC<{ id: string; r?: number; c?: string }> = ({ id, r = 0.13, c = '#e0a52f' }) => { const P = useMemo(() => HBONDS[id].map(a => [[a[0], a[1], a[2]], [a[3], a[4], a[5]]] as [V3, V3]), [id]); return <HBond pairs={P} r={r} c={c} n={4} />; };
