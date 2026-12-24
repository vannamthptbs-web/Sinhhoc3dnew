import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rng } from './canh-that';

/** Tế bào nhìn xuyên: lòng tế bào đặc có hạt ở nửa sau, màng nửa trước trong ở giữa và đậm dần ra rìa. */
type V3 = [number, number, number];
const hash = (x: number, y: number, z: number, k: number) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + k * 53.3) * 43758.5453; return s - Math.floor(s); };
export const noise = (x: number, y: number, z: number) => { const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), f = (t: number) => t * t * (3 - 2 * t), u = f(x - a), v = f(y - b), w = f(z - c), g = (i: number, j: number, k: number) => hash(a + i, b + j, c + k, 1), L = (p: number, q: number, t: number) => p + (q - p) * t; return L(L(L(g(0, 0, 0), g(1, 0, 0), u), L(g(0, 1, 0), g(1, 1, 0), u), v), L(L(g(0, 0, 1), g(1, 0, 1), u), L(g(0, 1, 1), g(1, 1, 1), u), v), w); };
let _wall: THREE.BufferGeometry | null = null, _skin: THREE.BufferGeometry | null = null, _wallS: THREE.BufferGeometry | null = null, _skinS: THREE.BufferGeometry | null = null;
const lump = (amp: number, f: number, cols: boolean, det = 28) => { let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, det); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-5); const P = g.attributes.position, c = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), n = noise(x * f + 9, y * f + 4, z * f + 7), m = noise(x * f * 3 + 2, y * f * 3 + 8, z * f * 3 + 5), k = 1 + amp * (n - 0.5) + amp * 0.35 * (m - 0.5); P.setXYZ(i, x * k, y * k, z * k); const t = 0.78 + 0.3 * n + 0.16 * (m - 0.5); c.set([t, t, t], i * 3); } if (cols) g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); return g; };
/** Vật liệu màng: độ đục phụ thuộc góc nhìn (rìa đậm, giữa trong) */
export const rimMaterial = (color: string, lo: number, hi: number, pw = 2.2) => { const m = new THREE.MeshPhysicalMaterial({ color, transparent: true, depthWrite: false, roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.3, envMapIntensity: 0.9 }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `diffuseColor.a = mix(${lo.toFixed(3)}, ${hi.toFixed(3)}, pow(1.0 - saturate(abs(dot(normal, normalize(vViewPosition)))), ${pw.toFixed(2)}));\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => `rim${lo}|${hi}|${pw}`; return m; };
const mats = new Map<string, THREE.Material>();
const rim = (c: string, lo: number, hi: number, pw?: number) => { const k = `${c}|${lo}|${hi}|${pw}`; let m = mats.get(k); if (!m) { m = rimMaterial(c, lo, hi, pw); mats.set(k, m); } return m; };
export const SeeThroughCell: React.FC<{ scale: V3; c: string; coat?: string; coatK?: number; o?: number }> = ({ scale, c, coat, coatK = 1.13, o = 1 }) => {
  // tế bào nhỏ trên hình: lưới thưa hơn, mắt không nhận ra
  const small = Math.max(...scale) < 0.62; if (small) { _wallS ??= lump(0.05, 3.2, true, 13); _skinS ??= lump(0.035, 2.6, false, 13); } else { _wall ??= lump(0.05, 3.2, true, 22); _skin ??= lump(0.035, 2.6, false, 22); }
  const wall = (small ? _wallS : _wall)!, skin = (small ? _skinS : _skin)!;
  const dark = '#' + new THREE.Color(c).lerp(new THREE.Color('#8d6f63'), 0.16).getHexString(), edge = '#' + new THREE.Color(c).multiplyScalar(0.78).getHexString();
  return <group scale={scale}>
    <mesh geometry={wall} scale={0.985} userData={{ noCast: true, noRecv: true }}><meshPhysicalMaterial vertexColors color={dark} side={THREE.BackSide} roughness={0.85} transparent={o < 1} opacity={o} /></mesh>
    <mesh geometry={skin} material={rim(edge, 0.05, 0.95, 2.4)} renderOrder={3} userData={{ noCast: true, noRecv: true }} />
    {coat && <mesh geometry={skin} scale={coatK} material={rim(coat, 0.04, 0.62, 1.5)} renderOrder={6} userData={{ noCast: true, noRecv: true }} />}
  </group>;
};
/** Ti thể và túi nhỏ rải sát màng, chừa khoảng giữa cho nhân hoặc nhiễm sắc thể */
export const Organelles: React.FC<{ r: V3; n?: number; r0?: number; k?: number; seed?: number }> = ({ r, n = 16, r0 = 0.66, k = 0.055, seed = 3 }) => {
  const a = useRef<THREE.InstancedMesh>(null!), b = useRef<THREE.InstancedMesh>(null!), nv = n * 5;
  const d = useMemo(() => { const q = rng(seed * 17 + 1), at = (z0: number) => { const u = q() * 2 - 1, t = q() * 6.283, w = Math.sqrt(1 - u * u), R = r0 + (0.92 - r0) * q(); return new THREE.Vector3(Math.cos(t) * w * R, u * R, Math.sin(t) * w * R * z0); }; return { m: Array.from({ length: n }, () => ({ p: at(0.8), e: new THREE.Euler(q() * 6, q() * 6, q() * 6), s: 0.8 + q() * 0.5 })), v: Array.from({ length: nv }, () => ({ p: at(0.9), s: 0.25 + q() * 0.5, c: ['#e7c27a', '#d98d6a', '#c7a0cf', '#efe0c0'][Math.floor(q() * 4)] })) }; }, [n, nv, r0, seed]);
  const K = k * Math.min(...r);
  useLayoutEffect(() => { const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), c = new THREE.Color(), S = new THREE.Vector3(...r); d.m.forEach((o, i) => { M.compose(o.p.clone().multiply(S), Q.setFromEuler(o.e), new THREE.Vector3(K * o.s, K * o.s, K * o.s)); a.current.setMatrixAt(i, M); }); d.v.forEach((o, i) => { const v = o.p.clone().multiply(S); M.makeScale(K * o.s, K * o.s, K * o.s).setPosition(v); b.current.setMatrixAt(i, M); b.current.setColorAt(i, c.set(o.c)); }); a.current.instanceMatrix.needsUpdate = true; b.current.instanceMatrix.needsUpdate = true; if (b.current.instanceColor) b.current.instanceColor.needsUpdate = true; }, [d, K, r]);
  return <group><instancedMesh ref={a} args={[undefined, undefined, n]} frustumCulled={false} userData={{ noCast: true, noRecv: true }}><capsuleGeometry args={[0.62, 1.5, 6, 14]} /><meshPhysicalMaterial color="#c9713a" roughness={0.42} clearcoat={0.4} /></instancedMesh><instancedMesh ref={b} args={[undefined, undefined, nv]} frustumCulled={false} userData={{ noCast: true, noRecv: true }}><sphereGeometry args={[1, 12, 9]} /><meshPhysicalMaterial roughness={0.4} clearcoat={0.4} /></instancedMesh></group>;
};
