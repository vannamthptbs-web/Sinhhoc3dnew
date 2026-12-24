import React, { useMemo } from 'react';
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MOL_BS } from './phan-tu-lien-ket';

/**
 * Phân tử dạng cầu và que, toạ độ nguyên tử thật. Màu quy ước: C xám đen, O đỏ, H trắng, N xanh dương, P cam.
 * only: chỉ vẽ một số nhóm nguyên tử (để gắn bộ phận riêng); tint: đổi màu carbon theo nhóm cho dễ phân biệt.
 */
type V3 = [number, number, number];
interface At { e: string; p: THREE.Vector3; g: string }
const EL: Record<string, [string, number]> = { C: ['#4b525c', 0.4], O: ['#d8392c', 0.4], H: ['#eef1f4', 0.26], N: ['#3f6fd8', 0.4], P: ['#ee8b2f', 0.52], S: ['#e3c234', 0.5] };
const parsed = new Map<string, { A: At[]; B: [number, number, number][] }>();
export const mol = (k: string) => { let m = parsed.get(k); if (!m) { const d = MOL_BS[k]; m = { A: d.a.split(';').map(t => { const [e, x, y, z, g] = t.split(','); return { e, p: new THREE.Vector3(+x / 100, +y / 100, +z / 100), g }; }), B: d.b.split(' ').map(t => t.split('-').map(Number) as [number, number, number]) }; parsed.set(k, m); } return m; };
const geoCache = new Map<string, THREE.BufferGeometry>();
const ico = (d: number) => { let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, d); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-4); return g; };
/** ball: hệ số bán kính cầu; stick: bán kính que (Å); space: vẽ kiểu lấp đầy */
export const bsGeo = (kind: string, only: string[] | undefined, tint: Record<string, string> | undefined, ball: number, stick: number, noH: boolean): THREE.BufferGeometry => {
  const key = JSON.stringify([kind, only, tint, ball, stick, noH]), have = geoCache.get(key); if (have) return have;
  const { A, B } = mol(kind), pos: number[] = [], nor: number[] = [], col: number[] = [], idx: number[] = [], C = new THREE.Color(), ok = (i: number) => (!only || only.includes(A[i].g)) && !(noH && A[i].e === 'H'), S = ico(A.length > 90 ? 2 : A.length > 40 ? 3 : 5), P = S.attributes.position, I = S.index!, cl = (i: number) => C.set(A[i].e === 'C' && tint?.[A[i].g] ? tint[A[i].g] : EL[A[i].e][0]);
  A.forEach((a, i) => { if (!ok(i)) return; const r = EL[a.e][1] * ball, b = pos.length / 3; cl(i); for (let k = 0; k < P.count; k++) { pos.push(a.p.x + P.getX(k) * r, a.p.y + P.getY(k) * r, a.p.z + P.getZ(k) * r); nor.push(P.getX(k), P.getY(k), P.getZ(k)); col.push(C.r, C.g, C.b); } for (let k = 0; k < I.count; k++) idx.push(I.getX(k) + b); });
  if (stick > 0) B.forEach(([i, j, o]) => { if (noH && (A[i].e === 'H' || A[j].e === 'H')) return; const d = A[j].p.clone().sub(A[i].p), L = d.length(); d.normalize(); const u = new THREE.Vector3(0, 0, 1).cross(d); if (u.length() < 0.1) u.set(1, 0, 0); u.normalize(); const w = d.clone().cross(u), n = o === 2 ? 2 : 1, r = o === 2 ? stick * 0.62 : stick; for (const [k, h] of [[i, 0], [j, 1]] as [number, number][]) { if (!ok(k)) continue; for (let q = 0; q < n; q++) { const off = n === 2 ? (q ? 1 : -1) * stick * 0.95 : 0, b = pos.length / 3, N = 12; cl(k); for (let s = 0; s <= N; s++) { const a = (s / N) * 6.28319, nx = u.x * Math.cos(a) + w.x * Math.sin(a), ny = u.y * Math.cos(a) + w.y * Math.sin(a), nz = u.z * Math.cos(a) + w.z * Math.sin(a); for (const t of [h * 0.5, h * 0.5 + 0.5]) { const c = A[i].p; pos.push(c.x + d.x * L * t + nx * r + u.x * off, c.y + d.y * L * t + ny * r + u.y * off, c.z + d.z * L * t + nz * r + u.z * off); nor.push(nx, ny, nz); col.push(C.r, C.g, C.b); } if (s < N) { const z = b + s * 2; idx.push(z, z + 2, z + 1, z + 1, z + 2, z + 3); } } } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); geoCache.set(key, g); return g;
};
export const MolBS: React.FC<{ kind: string; p?: V3; s?: number; rot?: V3; only?: string[]; tint?: Record<string, string>; ball?: number; stick?: number; noH?: boolean; o?: number }> = ({ kind, p = [0, 0, 0], s = 0.3, rot, only, tint, ball = 1, stick = 0.13, noH = false, o = 1 }) => {
  const g = useMemo(() => bsGeo(kind, only, tint, ball, stick, noH), [kind, JSON.stringify(only), JSON.stringify(tint), ball, stick, noH]);
  return <mesh geometry={g} position={p} rotation={rot} scale={s} castShadow={o >= 1}><meshPhysicalMaterial vertexColors roughness={0.32} clearcoat={0.55} clearcoatRoughness={0.25} side={THREE.DoubleSide} transparent={o < 1} opacity={o} /></mesh>;
};
/** Liên kết hydrogen: dãy đoạn ngắn đứt quãng giữa hai điểm */
export const HBond: React.FC<{ pairs: [V3, V3][]; r?: number; c?: string; n?: number }> = ({ pairs, r = 0.02, c = '#4a9ec4', n = 5 }) => {
  const g = useMemo(() => { const pos: number[] = [], nor: number[] = [], idx: number[] = []; pairs.forEach(([a, b]) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), u = new THREE.Vector3(0.3, 0.2, 1).cross(d).normalize(), w = d.clone().normalize().cross(u); for (let k = 0; k < n; k++) { const t0 = (k + 0.18) / n, t1 = (k + 0.82) / n, o = pos.length / 3; for (let s = 0; s <= 8; s++) { const q = (s / 8) * 6.28319, nx = u.clone().multiplyScalar(Math.cos(q)).addScaledVector(w, Math.sin(q)); for (const t of [t0, t1]) { pos.push(A.x + d.x * t + nx.x * r, A.y + d.y * t + nx.y * r, A.z + d.z * t + nx.z * r); nor.push(nx.x, nx.y, nx.z); } if (s < 8) { const z = o + s * 2; idx.push(z, z + 2, z + 1, z + 1, z + 2, z + 3); } } } }); const g0 = new THREE.BufferGeometry(); g0.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g0.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g0.setIndex(idx); return g0; }, [JSON.stringify(pairs), r, n]);
  return <mesh geometry={g} userData={{ noCast: true, noRecv: true }}><meshPhysicalMaterial color={c} roughness={0.4} emissive={c} emissiveIntensity={0.25} side={THREE.DoubleSide} /></mesh>;
};
