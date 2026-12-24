import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { molGeo, type MolKind } from './phan-tu-nho';
import { rng } from './canh-that';

type V3 = [number, number, number];
const noPick = () => null, NO = { noCast: true, noRecv: true, dong: true };
/** Dòng phân tử thật trôi dọc một đường, vừa đi vừa xoay và lắc nhẹ. s: hệ số cỡ của MolReal */
export const MolFlow: React.FC<{ kind: MolKind; path: V3[]; n?: number; s?: number; speed?: number; spread?: number; seed?: number; ease?: boolean }> = ({ kind, path, n = 8, s = 1, speed = 0.12, spread = 0.06, seed = 1, ease = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null), g = useMemo(() => molGeo(kind, 0.6, true), [kind]), k = JSON.stringify(path), cv = useMemo(() => new THREE.CatmullRomCurve3(path.map(q => new THREE.Vector3(...q))), [k]);
  const it = useMemo(() => { const q = rng(seed * 13 + 1); return Array.from({ length: n }, (_, i) => ({ u: (i + q() * 0.5) / n, o: new THREE.Vector3(q() - 0.5, q() - 0.5, q() - 0.5).multiplyScalar(spread * 2), e: [q() * 6, q() * 6, q() * 6], w: 0.4 + q() * 0.8 })); }, [n, spread, seed]);
  const M = useMemo(() => new THREE.Matrix4(), []), Q = useMemo(() => new THREE.Quaternion(), []), E = useMemo(() => new THREE.Euler(), []), v = useMemo(() => new THREE.Vector3(), []), S = useMemo(() => new THREE.Vector3(), []);
  const set = (t: number) => { const m = ref.current; if (!m) return; it.forEach((a, i) => { const u = (a.u + t * speed) % 1, f = ease ? Math.min(1, Math.min(u, 1 - u) * 14) : 1; cv.getPointAt(u, v).add(a.o); v.y += Math.sin(t * a.w * 2 + i) * spread * 0.3; Q.setFromEuler(E.set(a.e[0] + t * a.w * 0.6, a.e[1] + t * a.w * 0.5, a.e[2])); m.setMatrixAt(i, M.compose(v, Q, S.setScalar(Math.max(0.001, s * f)))); }); m.instanceMatrix.needsUpdate = true; };
  useLayoutEffect(() => set(0), [it, cv, s]);
  useFrame(({ clock }) => set(clock.elapsedTime));
  return <instancedMesh key={n} ref={ref} args={[g, undefined, n]} frustumCulled={false} raycast={noPick} userData={NO}><meshPhysicalMaterial vertexColors roughness={0.36} clearcoat={0.5} clearcoatRoughness={0.25} /></instancedMesh>;
};
