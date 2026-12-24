import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Atoms, type Atom } from './phan-tu';
import { rng } from './canh-that';

type V3 = [number, number, number];
/** Mối nối hở: các kênh protein nối thẳng hai màng tế bào áp sát nhau. Mỗi kênh là hai nửa, mỗi nửa 6 tiểu đơn vị */
export const GapJunction: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => {
  const at = useMemo(() => { const L: Atom[] = [], q = rng(5), c = new THREE.Color(); [[0.42, 0.3], [0.2, 0.42], [-0.04, 0.46], [-0.28, 0.4], [-0.5, 0.26]].forEach(([y, z]) => { for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.283, cy = Math.cos(a) * 0.062, cz = Math.sin(a) * 0.062; for (let i = 0; i < 9; i++) { const x = (i - 4) * 0.034; c.set(i < 4 ? '#3c93b8' : i > 4 ? '#3aa58d' : '#8fc7c4').multiplyScalar(0.85 + q() * 0.3); L.push({ p: [x + (q() - 0.5) * 0.012, y + cy + (q() - 0.5) * 0.016, z + cz + (q() - 0.5) * 0.016], r: 0.03 + (i < 2 || i > 6 ? 0.006 : 0), c: `#${c.getHexString()}` }); } } }); return L; }, []);
  return <group position={p} scale={s}><Atoms items={at} /><mesh visible={false}><boxGeometry args={[0.5, 1.2, 1]} /><meshBasicMaterial /></mesh></group>;
};
/** Mạch mRNA đang được tổng hợp: khung đường – phosphate và base ở mức hạt nguyên tử */
export const MrnaStrand: React.FC<{ pts: V3[]; r?: number; n?: number }> = ({ pts, r = 0.042, n = 46 }) => {
  const at = useMemo(() => { const cv = new THREE.CatmullRomCurve3(pts.map(v => new THREE.Vector3(...v))), L: Atom[] = [], B = ['#4f86d6', '#d96a8a', '#5aa845', '#e2b93b'], q = rng(11); const T = new THREE.Vector3(), N = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, v = cv.getPointAt(u); cv.getTangentAt(u, T); N.crossVectors(T, Z).normalize().applyAxisAngle(T, i * 0.55); const b = B[Math.floor(q() * 4)]; L.push({ p: [v.x, v.y, v.z], r: r, c: '#e8872e' }); for (const k of [-1, 1]) L.push({ p: [v.x + T.x * r * 0.8 * k + N.x * r * 0.5, v.y + T.y * r * 0.8 * k + N.y * r * 0.5, v.z + T.z * r * 0.8 * k + N.z * r * 0.5], r: r * 0.82, c: k > 0 ? '#d9463c' : '#8d97a1' }); for (let j = 1; j < 4; j++) L.push({ p: [v.x + N.x * r * (0.6 + j * 0.95), v.y + N.y * r * (0.6 + j * 0.95), v.z + N.z * r * (0.6 + j * 0.95)], r: r * 0.92, c: b }); } return L; }, [JSON.stringify(pts), r, n]);
  return <Atoms items={at} />;
};
