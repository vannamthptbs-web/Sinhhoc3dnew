import React, { useMemo } from 'react';
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MOL_XYZ } from './phan-tu-du-lieu';

/**
 * Phân tử nhỏ dựng từ toạ độ nguyên tử thật (góc và độ dài liên kết đúng), kiểu lấp đầy.
 * Màu quy ước hoá học dùng thống nhất cả app: C xám đen, O đỏ, H trắng, N xanh dương, P cam, S vàng, I tím.
 * k: đơn vị cảnh trên mỗi Å, chọn riêng từng chất để nhìn rõ (các chất không cùng tỉ lệ với nhau).
 */
type V3 = [number, number, number];
const EL: Record<string, [string, number]> = { C: ['#4b525c', 1.7], O: ['#d8392c', 1.52], H: ['#eef1f4', 1.12], N: ['#3f6fd8', 1.55], P: ['#ee8b2f', 1.8], S: ['#e3c234', 1.8], I: ['#7d3fa8', 1.98] };
const K: Record<string, number> = { o2: 0.125, co2: 0.108, h2o: 0.12, glucose: 0.078, galactose: 0.078, lactose: 0.078, atp: 0.042, nadph: 0.036, pyruvate: 0.12, lactate: 0.12, ethanol: 0.12, rubp: 0.055, nitrate: 0.12, ammonium: 0.13, phosphate: 0.105, apg: 0.066, g3p: 0.072 };
export type MolKind = 'o2' | 'co2' | 'h2o' | 'glucose' | 'galactose' | 'lactose' | 'atp' | 'nadph' | 'pyruvate' | 'lactate' | 'ethanol' | 'rubp' | 'apg' | 'g3p' | 'malate' | 'nitrate' | 'ammonium' | 'phosphate' | 'urea' | 'acetylcholine' | 'auxin' | 'adrenaline' | 'thyroxine' | 'ethylene' | 'glycerol' | 'fatty' | 'ga3' | 'zeatin' | 'aba' | 'citrate' | 'isocitrate' | 'akg' | 'succinate' | 'fumarate' | 'oaa';
const cache = new Map<string, THREE.BufferGeometry>();
const sphere = (d: number) => { let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, d); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-4); return g; };
/** lo: lưới thưa cho dòng phân tử nhỏ đang trôi */
export const molGeo = (kind: string, fill = 0.6, lo = false): THREE.BufferGeometry => {
  const key = `${kind}|${fill}|${lo}`, have = cache.get(key); if (have) return have;
  const A = MOL_XYZ[kind].split(' ').map(t => { const [e, x, y, z] = t.split(','); return { e, x: +x / 100, y: +y / 100, z: +z / 100 }; }), S = sphere(lo ? 1 : A.length < 5 ? 4 : A.length < 30 ? 3 : 2), P = S.attributes.position, I = S.index!, k = K[kind] ?? 0.07, pos: number[] = [], nor: number[] = [], col: number[] = [], idx: number[] = [], C = new THREE.Color();
  A.forEach(a => { const [c, w] = EL[a.e], r = w * fill, b = pos.length / 3; C.set(c); for (let i = 0; i < P.count; i++) { pos.push((a.x + P.getX(i) * r) * k, (a.y + P.getY(i) * r) * k, (a.z + P.getZ(i) * r) * k); nor.push(P.getX(i), P.getY(i), P.getZ(i)); col.push(C.r, C.g, C.b); } for (let i = 0; i < I.count; i++) idx.push(I.getX(i) + b); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); cache.set(key, g); return g;
};
export const MolReal: React.FC<{ kind: MolKind; p?: V3; s?: number; rot?: V3; fill?: number }> = ({ kind, p = [0, 0, 0], s = 1, rot, fill }) => {
  const g = useMemo(() => molGeo(kind, fill), [kind, fill]);
  return <mesh geometry={g} position={p} scale={s} rotation={rot ?? (kind === 'o2' ? [0.1, 0.25, 0.15] : kind === 'co2' ? [0, 0.2, -0.3] : [0.3, -0.35, 0.12])} castShadow><meshPhysicalMaterial vertexColors roughness={0.36} clearcoat={0.55} clearcoatRoughness={0.25} /></mesh>;
};
