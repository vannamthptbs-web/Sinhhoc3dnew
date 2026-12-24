import React, { useMemo } from 'react';
import * as THREE from 'three';
import { rng } from './canh-that';
import { rimMaterial } from './te-bao-kinh';
import { Beads, type Bead } from './te-bao-cat';

type V3 = [number, number, number];
let _dot: THREE.Texture | null = null;
const dot = () => { if (_dot) return _dot; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!, g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return (_dot = new THREE.CanvasTexture(c)); };
/** Nguyên tử carbon: hạt nhân 6 proton, 6 neutron (phóng to cho thấy) và đám mây electron – mật độ theo xác suất, không phải quỹ đạo tròn */
export const CarbonAtom: React.FC<{ p?: V3; s?: number; e?: number; core?: number; r?: number }> = ({ p = [0, 0, 0], s = 1, core = 1, r = 1.1 }) => {
  const d = useMemo(() => {
    const q = rng(9), g = () => { const u = Math.sqrt(-2 * Math.log(1 - q() * 0.9999)), a = q() * 6.2832; return u * Math.cos(a); }, n = 3400, P = new Float32Array(n * 3), C = new Float32Array(n * 3), a = new THREE.Color('#2f6fc4'), b = new THREE.Color('#6fb2e8'), c = new THREE.Color();
    for (let i = 0; i < n; i++) { const in1 = i < n * 0.24, k = in1 ? 0.13 : 0.4 + 0.115 * g(), v = new THREE.Vector3(g(), g(), g()); if (in1) v.multiplyScalar(0.13); else v.normalize().multiplyScalar(Math.abs(k) * 1.75 * (r / 1.1)); P.set([v.x, v.y, v.z], i * 3); c.copy(in1 ? a : b).multiplyScalar(0.85 + q() * 0.3); C.set([c.r, c.g, c.b], i * 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.BufferAttribute(C, 3));
    const N: Bead[] = []; for (let i = 0; i < 12; i++) { const y = 1 - (2 * (i + 0.5)) / 12, w = Math.sqrt(1 - y * y), t = i * 2.39996; N.push({ p: [Math.cos(t) * w * 0.105, y * 0.105, Math.sin(t) * w * 0.105], r: 0.062, c: i % 2 ? '#d8452f' : '#8f9ba5' }); } return { geo, N };
  }, [r]);
  const skin = useMemo(() => rimMaterial('#7fb4e2', 0.02, 0.38, 2.6), []);
  return <group position={p} scale={s}><group scale={core}><Beads items={d.N} /></group><points geometry={d.geo} raycast={() => null}><pointsMaterial map={dot()} vertexColors size={0.055} transparent opacity={0.72} depthWrite={false} sizeAttenuation /></points><mesh material={skin} renderOrder={3} userData={{ noCast: true, noRecv: true }}><icosahedronGeometry args={[r * 0.98, 20]} /></mesh></group>;
};
