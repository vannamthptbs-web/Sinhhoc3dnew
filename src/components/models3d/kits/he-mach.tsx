import React, { useMemo } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { OrganGLB } from './organ';
import { rng } from './canh-that';

/**
 * Hệ tuần hoàn trong cơ thể: tim và các mạch lớn ở thân là mô hình giải phẫu thật (HRA), phần mạch ở đầu, tay, chân nối tiếp
 * theo đường đi giải phẫu của mạch chính, vẽ giản lược.
 */
type V3 = [number, number, number];
const S = 3.35;
const isArt = (n: string) => /artery|aorta|aortic|celiac|coronary_artery|marginal_branch|branch_of_left_anterior|Drummond/i.test(n) && !/vein|pulmonary/i.test(n);
const isVein = (n: string) => /vein|vena|sinus/i.test(n);
const isHeart = (n: string) => /atrium|ventricle|septum/i.test(n);
const map = (n: string) => /skin/i.test(n) ? { id: null, c: '#e6bd97', rough: 0.38, opacity: 0.2, noiseScale: 6 } : isHeart(n) ? { id: null, c: '#a8372f', rough: 0.4 } : /pulmonary_(artery|trunk)/i.test(n) ? { id: null, c: '#3f62ad', rough: 0.4 } : /pulmonary_vein/i.test(n) ? { id: null, c: '#c3342e', rough: 0.4 } : isArt(n) ? { id: null, c: '#c3342e', rough: 0.4 } : isVein(n) ? { id: null, c: '#3f62ad', rough: 0.4 } : { id: null, c: '#e6bd97', hide: true };
const net = (vein: boolean) => {
  const q = rng(vein ? 31 : 17), L: THREE.BufferGeometry[] = [], add = (pts: V3[], r0: number, r1: number, seg = 60) => { const cv = new THREE.CatmullRomCurve3(pts.map(v => new THREE.Vector3(...v))), g = new THREE.TubeGeometry(cv, seg, 1, 8), P = g.attributes.position, U = g.attributes.uv, o = new THREE.Vector3(); for (let i = 0; i < P.count; i++) { const u = U.getX(i); cv.getPointAt(u, o); const r = r0 + (r1 - r0) * u; P.setXYZ(i, o.x + (P.getX(i) - o.x) * r, o.y + (P.getY(i) - o.y) * r, o.z + (P.getZ(i) - o.z) * r); } g.computeVertexNormals(); L.push(g); return cv; };
  const twigs = (cv: THREE.CatmullRomCurve3, n: number, len: number, r: number, u0 = 0.05) => { for (let i = 0; i < n; i++) { const u = u0 + (1 - u0) * ((i + q()) / n), a = cv.getPointAt(Math.min(0.995, u)), t = cv.getTangentAt(Math.min(0.995, u)), d = new THREE.Vector3(q() - 0.5, (q() - 0.5) * 0.6, q() - 0.5).normalize().multiplyScalar(0.8).add(t).normalize(), l = len * (0.6 + q() * 0.7), b = a.clone().addScaledVector(d, l * 0.5), e = b.clone().addScaledVector(d, l * 0.5).add(new THREE.Vector3((q() - 0.5) * 0.02, -0.008, (q() - 0.5) * 0.012)); add([a.toArray() as V3, b.toArray() as V3, e.toArray() as V3], r, r * 0.35, 14); } };
  const o = vein ? 0.013 : 0, R = vein ? 1.12 : 1;
  for (const d of [1, -1]) {
    const sx = d > 0 ? 0.028 : -0.028, arm: V3[] = [[sx + d * o * 0.6, 0.607, 0.012], [d * 0.1, 0.622 - o * 0.6, -0.002], [d * (0.178 - o), 0.588 - o, -0.018], [d * (0.226 - o), 0.485, -0.022], [d * (0.262 - o), 0.36, -0.024], [d * (0.298 - o), 0.255, -0.024]], A = add(arm, 0.0062 * R, 0.0044 * R, 90); twigs(A, 12, 0.055, 0.0018, 0.3);
    for (const k of [-1, 1]) { const F = add([[d * (0.298 - o), 0.255, -0.024], [d * (0.334 + k * 0.012 - o), 0.18, -0.014], [d * (0.382 + k * 0.014 - o), 0.108, 0.006], [d * (0.425 + k * 0.016 - o), 0.06, 0.02], [d * (0.462 + k * 0.02 - o), 0.01, 0.026]], 0.0034 * R, 0.0014, 60); twigs(F, 7, 0.036, 0.0013); }
    const leg: V3[] = [[d * (0.046 + o * 0.4), 0.075, 0.026], [d * (0.075 - o), 0.02, 0.034], [d * (0.112 - o), -0.1, 0.024], [d * (0.134 - o), -0.22, 0.004], [d * (0.142 - o), -0.35, -0.016], [d * (0.146 - o), -0.42, -0.03]], Lg = add(leg, 0.0072 * R, 0.0052 * R, 100); twigs(Lg, 14, 0.07, 0.002, 0.15);
    for (const k of [-1, 1]) { const F = add([[d * (0.146 - o), -0.42, -0.03], [d * (0.152 + k * 0.014 - o), -0.53, -0.062 + k * 0.012], [d * (0.168 + k * 0.014 - o), -0.66, -0.08 + k * 0.01], [d * (0.186 + k * 0.012 - o), -0.8, -0.07], [d * (0.198 + k * 0.014 - o), -0.875, 0.0], [d * (0.21 + k * 0.012 - o), -0.89, 0.07]], 0.0042 * R, 0.0014, 80); twigs(F, 9, 0.05, 0.0015); }
    const H = add([[d * (0.031 + o), 0.68, 0.026], [d * (0.038 + o), 0.735, 0.02], [d * (0.05 + o * 0.5), 0.79, 0.012], [d * 0.058, 0.85, 0.012]], 0.0052 * R, 0.002, 60); twigs(H, 13, 0.055, 0.0015, 0.25);
    if (!vein && d < 0) add([[-0.028, 0.6, 0.024], [-0.03, 0.64, 0.027], [-0.031, 0.68, 0.026]], 0.0052, 0.0052, 20);
    if (vein) add([[d * 0.05, 0.606, 0.026], [d * 0.047, 0.645, 0.028], [d * 0.044, 0.68, 0.026]], 0.006, 0.0058, 20);
    if (!vein) add([[0.008, 0.192, 0.022], [d * 0.026, 0.142, 0.012], [d * 0.046, 0.075, 0.026]], 0.0072, 0.0068, 40);
  }
  return mergeGeometries(L)!;
};
export const CircBody: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => {
  const g = useMemo(() => ({ a: net(false), v: net(true) }), []);
  return <group position={p} scale={s} rotation={rot}><OrganGLB url={`${import.meta.env.BASE_URL}models/body.glb.b64`} mapPart={map} center={[0, 0, 0]} scale={S} /><group scale={S}><mesh geometry={g.a} castShadow><meshPhysicalMaterial color="#c3342e" roughness={0.4} clearcoat={0.4} /></mesh><mesh geometry={g.v} castShadow><meshPhysicalMaterial color="#3f62ad" roughness={0.4} clearcoat={0.4} /></mesh></group></group>;
};
