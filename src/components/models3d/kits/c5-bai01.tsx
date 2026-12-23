/**
 * Kit riêng b12_bai01 — DNA tái bản (R1–R5).
 * - Nucleotide thật theo cấu trúc: base dạng phiến lục giác dẹt, đường
 *   deoxyribose vòng 5 cạnh, nhóm phosphate; instanced hàng trăm đơn vị.
 * - Enzyme là cụm ProteinBlob bề mặt phân tử gồ ghề có khe hoạt động
 *   (helicase 6 tiểu đơn vị vòng quanh DNA, polymerase lòng bàn tay–ngón–
 *   ngón cái ôm mạch khuôn, ligase hai thuỳ kẹp vết nick).
 * Không khối trứng/bi/đĩa trơn thay vật thật.
 */
import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { V3 } from './micro';
import { LobeProtein, nucleotideGeos, type Lobe } from './phan-tu';

export interface NucItem {
  p: V3;
  /** quaternion [x,y,z,w]: trục x local = hướng ra ngoài trục xoắn, y = dọc mạch */
  q: [number, number, number, number];
  /** màu base */
  c: string;
  s?: number;
}

/** Hàng trăm nucleotide instanced: khung đường–phosphate màu nguyên tố, base màu theo loại */
const NO_CAST = { noCast: true };
export const InstancedNucleotides: React.FC<{ items: NucItem[] }> = ({ items }) => {
  const lo = items.length > 36, geos = useMemo(() => nucleotideGeos(lo), [lo]);
  const castRef = useRef<THREE.InstancedMesh>(null);
  const baseRef = useRef<THREE.InstancedMesh>(null);
  const frameRef = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), col = new THREE.Color();
    items.forEach((it, i) => {
      const s = it.s ?? 1;
      m.compose(new THREE.Vector3(...it.p), new THREE.Quaternion(...it.q), new THREE.Vector3(s, s, s));
      baseRef.current?.setMatrixAt(i, m);
      frameRef.current?.setMatrixAt(i, m);
      castRef.current?.setMatrixAt(i, m);
      baseRef.current?.setColorAt(i, col.set(it.c));
    });
    [baseRef, frameRef].forEach(r => r.current?.layers.set(1));
    [baseRef, frameRef, castRef].forEach(r => { if (r.current) r.current.instanceMatrix.needsUpdate = true; });
    if (baseRef.current?.instanceColor) baseRef.current.instanceColor.needsUpdate = true;
  }, [items]);
  if (!items.length) return null;
  return (
    <group>
      <instancedMesh ref={baseRef} args={[geos.base, undefined, items.length]} frustumCulled={false} receiveShadow userData={NO_CAST}><meshPhysicalMaterial roughness={0.42} clearcoat={0.35} /></instancedMesh>
      <instancedMesh ref={frameRef} args={[geos.frame, undefined, items.length]} frustumCulled={false} receiveShadow userData={NO_CAST}><meshPhysicalMaterial vertexColors roughness={0.42} clearcoat={0.35} /></instancedMesh>
      {/* bản ít mặt chỉ để đổ bóng */}
      <instancedMesh ref={castRef} args={[geos.cast, undefined, items.length]} frustumCulled={false} castShadow raycast={() => null}><meshBasicMaterial colorWrite={false} depthWrite={false} /></instancedMesh>
    </group>
  );
};

/** Liên kết hydrogen giữa hai base: đoạn mảnh instanced, mờ dần khi tách mạch */
export const InstancedBonds: React.FC<{ items: { a: V3; b: V3; o: number }[] }> = ({ items }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.CylinderGeometry(0.016, 0.016, 1, 6), []); // audit-allow: liên kết hydrogen mảnh instanced
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const up = new THREE.Vector3(0, 1, 0);
    items.forEach((it, i) => {
      const a = new THREE.Vector3(...it.a), b = new THREE.Vector3(...it.b);
      const dir = b.clone().sub(a);
      const len = Math.max(0.001, dir.length()) * Math.max(0.001, it.o);
      const q = new THREE.Quaternion().setFromUnitVectors(up, dir.normalize());
      m.compose(a.add(b).multiplyScalar(0.5), q, new THREE.Vector3(1, len, 1));
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [items]);
  if (!items.length) return null;
  return (
    <instancedMesh ref={ref} args={[geo, undefined, items.length]} frustumCulled={false} raycast={() => null}>
      <meshBasicMaterial color="#7dd3fc" transparent opacity={0.75} />
    </instancedMesh>
  );
};

/** Một nucleotide tự do đang vào khe hoạt động của polymerase */
export const FreeNucleotide: React.FC<{ p: V3; rot?: V3; c: string; s?: number }> = ({ p, rot, c, s = 1 }) => {
  const geos = useMemo(nucleotideGeos, []);
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={geos.base} castShadow><meshPhysicalMaterial color={c} roughness={0.42} clearcoat={0.35} /></mesh>
      <mesh geometry={geos.frame} castShadow><meshPhysicalMaterial vertexColors roughness={0.42} clearcoat={0.35} /></mesh>
    </group>
  );
};

/**
 * Enzyme vẽ sơ đồ theo thuỳ, bề mặt phủ nguyên tử:
 * helicase vòng sáu tiểu đơn vị quanh trục x; polymerase dạng bàn tay (lòng bàn tay, ngón, ngón cái);
 * ligase ba miền ôm vết đứt; primase hai thuỳ nhỏ.
 */
const ENZ: Record<string, { lobes: Lobe[]; grain: number }> = {
  helicase: { grain: 0.066, lobes: Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2, b = a + 0.3, c = i % 2 ? '#d97a35' : '#eab277'; return [{ p: [-0.2, Math.cos(a) * 0.52, Math.sin(a) * 0.52], r: [0.23, 0.25, 0.25], c }, { p: [0.22, Math.cos(b) * 0.47, Math.sin(b) * 0.47], r: [0.22, 0.23, 0.23], c }] as Lobe[]; }).flat() },
  polymerase: { grain: 0.06, lobes: [{ p: [0, -0.32, 0], r: [0.5, 0.3, 0.42], c: '#7f5bc9' }, { p: [0.36, 0.26, 0.04], r: [0.25, 0.38, 0.32], c: '#a688e2', rot: [0, 0, -0.35] }, { p: [-0.42, 0.2, -0.05], r: [0.22, 0.36, 0.28], c: '#6a49b4', rot: [0, 0, 0.35] }, { p: [-0.34, -0.5, -0.22], r: [0.3, 0.25, 0.3], c: '#bba6ea' }, { p: [0.04, 0.02, -0.44], r: [0.34, 0.34, 0.22], c: '#8f6dd4' }] },
  ligase: { grain: 0.055, lobes: [{ p: [-0.32, 0.14, 0], r: [0.28, 0.27, 0.28], c: '#d99a2b' }, { p: [0.3, 0.1, 0.04], r: [0.27, 0.27, 0.28], c: '#c07c20' }, { p: [0, -0.24, -0.05], r: [0.32, 0.2, 0.27], c: '#ebc266' }] },
  primase: { grain: 0.05, lobes: [{ p: [-0.15, 0.09, 0], r: [0.23, 0.2, 0.21], c: '#cf5f92' }, { p: [0.17, -0.07, 0.02], r: [0.2, 0.18, 0.19], c: '#e59bbb' }] },
};
export const EnzymeReal: React.FC<{
  kind: 'helicase' | 'polymerase' | 'ligase' | 'primase';
  p?: V3; rot?: V3; s?: number; flip?: boolean;
}> = ({ kind, p = [0, 0, 0], rot, s = 1, flip }) => (
  <group position={p} rotation={rot} scale={[flip ? -s : s, s, s]}><LobeProtein lobes={ENZ[kind].lobes} grain={ENZ[kind].grain} seed={kind.length} /></group>
);
