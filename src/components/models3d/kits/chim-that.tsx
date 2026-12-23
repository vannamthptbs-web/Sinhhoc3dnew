import React, { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { loadAnimal, realAnimalSource } from './animals-real';
import { tubeG, tint } from './canh-that';

/** Chim sẻ quét laser (bộ lông thật), chỉnh kích thước mỏ để minh hoạ biến dị; thêm mắt và chân đậu. Đầu hướng +x. */
type V3 = [number, number, number];
export type BeakKind = 'thin' | 'small' | 'medium' | 'large';
/** Hệ số dài, sâu, rộng của mỏ so với mẫu quét */
const BEAK: Record<BeakKind, [number, number, number]> = { thin: [1.75, 0.55, 0.6], small: [0.95, 0.72, 0.78], medium: [1.2, 1.15, 1.1], large: [1.45, 1.95, 1.6] };
const PITCH = 0.42;
interface Baked { parts: { g: THREE.BufferGeometry; m: THREE.Material }[]; eye: V3[]; foot: V3; legs: THREE.BufferGeometry }
const cache = new Map<BeakKind, Baked>();
function bake(scene: THREE.Group, beak: BeakKind): Baked {
  const hit = cache.get(beak); if (hit) return hit;
  const src = realAnimalSource('finch')!, wrap = new THREE.Group(), root = scene.clone(true); wrap.rotation.set(...src.rotation); wrap.add(root); wrap.updateMatrixWorld(true);
  const raw: { g: THREE.BufferGeometry; m: THREE.Material }[] = [], v = new THREE.Vector3(), box = new THREE.Box3();
  root.traverse(o => { const me = o as THREE.Mesh; if (!me.isMesh) return; const P = me.geometry.attributes.position, pos = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(me.matrixWorld); pos.set([v.x, v.y, v.z], i * 3); box.expandByPoint(v); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); for (const k of ['uv', 'color'] as const) if (me.geometry.attributes[k]) g.setAttribute(k, me.geometry.attributes[k]); if (me.geometry.index) g.setIndex(me.geometry.index); raw.push({ g, m: Array.isArray(me.material) ? me.material[0] : me.material }); });
  const L = box.max.x - box.min.x, c = box.getCenter(new THREE.Vector3()); let tip = new THREE.Vector3(-9, 0, 0);
  raw.forEach(({ g }) => { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { P.setXYZ(i, (P.getX(i) - c.x) / L, (P.getY(i) - c.y) / L, (P.getZ(i) - c.z) / L); if (P.getX(i) > tip.x) tip = new THREE.Vector3().fromBufferAttribute(P, i); } });
  // mỏ: phần trước cùng, dài chừng 7% thân
  if (tip.x < 0) throw new Error('chim'); const [kl, kd, kw] = BEAK[beak], ex = tip.x - 0.172, ey = tip.y + 0.052, zs = [-9, 9]; let bx = 9, by = 9;
  raw.forEach(({ g }) => { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), d = tip.x - x; if (Math.hypot(x - ex, y - ey) < 0.022) { zs[0] = Math.max(zs[0], z); zs[1] = Math.min(zs[1], z); } if (Math.abs(x - (tip.x - 0.55)) < 0.02 && y < by) { by = y; bx = x; } if (d < 0.1) { const w = 1 - THREE.MathUtils.smoothstep(d, 0.052, 0.1), yc = tip.y + 0.27 * d, u = Math.min(1, d / 0.07), cur = beak === 'large' ? 0.012 * (1 - u) : 0; P.setXYZ(i, x + w * (0.07 - Math.min(d, 0.07)) * (kl - 1), yc + (y - yc) * (1 + (kd - 1) * w * (0.35 + 0.65 * u)) - cur, tip.z + (z - tip.z) * (1 + (kw - 1) * w * (0.4 + 0.6 * u))); } } g.computeVertexNormals(); });
  // ngẩng đầu lên tư thế đậu
  const R = new THREE.Matrix4().makeRotationZ(PITCH); raw.forEach(({ g }) => g.applyMatrix4(R)); const eye = [zs[0], zs[1]].map((z, i) => { const q = new THREE.Vector3(ex, ey, z * 0.955 + (i ? 0.001 : -0.001)).applyMatrix4(R); return [q.x, q.y, q.z] as V3; }), hip = new THREE.Vector3(bx, by + 0.02, 0).applyMatrix4(R);
  // chân: ống chân và bốn ngón có vuốt
  const gs: THREE.BufferGeometry[] = [], add = (pts: V3[], r0: number, r1: number, col = '#5a4a40') => { const g = tint(tubeG(pts, r0, r1, 12, 8), q => new THREE.Color(col).multiplyScalar(0.85 + 0.25 * Math.abs(Math.sin(q.y * 260)))); g.deleteAttribute('uv'); gs.push(g.toNonIndexed()); }, fy = hip.y - 0.125;
  for (const s of [1, -1]) { const z = s * 0.045; add([[hip.x - 0.01, hip.y + 0.03, z], [hip.x - 0.035, hip.y - 0.03, z], [hip.x + 0.012, fy + 0.008, z]], 0.012, 0.0075); for (const [a, l] of [[0, 0.075], [0.55, 0.062], [-0.55, 0.062], [3.14, 0.05]]) { const e: V3 = [hip.x + 0.012 + Math.cos(a) * l, fy + 0.002, z + Math.sin(a) * l]; add([[hip.x + 0.012, fy + 0.008, z], [hip.x + 0.012 + Math.cos(a) * l * 0.55, fy + 0.012, z + Math.sin(a) * l * 0.55], e], 0.0068, 0.005); add([e, [e[0] + Math.cos(a) * 0.012, fy, e[2] + Math.sin(a) * 0.012], [e[0] + Math.cos(a) * 0.02, fy - 0.008, e[2] + Math.sin(a) * 0.02]], 0.004, 0.001, '#241c17'); } }
  const out: Baked = { parts: raw, eye, foot: [hip.x, fy, 0], legs: mergeGeometries(gs)! }; cache.set(beak, out); return out;
}
/** size: chiều dài thân; p là chỗ bàn chân chạm; tone: nhân màu lông (có thể sáng hơn 1) */
export const ScanFinch: React.FC<{ p?: V3; size?: number; rotY?: number; beak?: BeakKind; tone?: V3; lean?: number; ghost?: number }> = ({ p = [0, 0, 0], size = 1.2, rotY = 0, beak = 'medium', tone = [1.5, 1.45, 1.35], lean = 0, ghost = 1 }) => {
  const [sc, setSc] = useState<THREE.Group | null>(null);
  useEffect(() => { let on = true; loadAnimal(realAnimalSource('finch')!.file).then(s => on && setSc(s)).catch(e => console.warn('[chim-that]', e)); return () => { on = false; }; }, []);
  const key = tone.join(), b = useMemo(() => { if (!sc) return null; const q = bake(sc, beak); return { ...q, mats: q.parts.map(o => { const m = o.m.clone() as THREE.MeshStandardMaterial; m.color.setRGB(m.color.r * tone[0], m.color.g * tone[1], m.color.b * tone[2]); m.roughness = 0.85; m.metalness = 0; m.side = ghost < 1 ? THREE.FrontSide : THREE.DoubleSide; if (ghost < 1) { m.transparent = true; m.opacity = ghost; m.depthWrite = false; } return m; }) }; }, [sc, beak, key, ghost]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!b) return null;
  return <group position={p} rotation={[0, rotY, lean]} scale={size}><group position={[-b.foot[0], -b.foot[1], 0]}>{b.parts.map((o, i) => <mesh key={i} geometry={o.g} material={b.mats[i]} renderOrder={ghost < 1 ? 6 : 0} castShadow={ghost >= 1} receiveShadow={ghost >= 1} />)}<mesh geometry={b.legs} castShadow><meshStandardMaterial vertexColors roughness={0.6} /></mesh>{b.eye.map((e, i) => <group key={i} position={e}><mesh><sphereGeometry args={[0.0165, 24, 18]} /><meshPhysicalMaterial color="#0d0a08" roughness={0.08} clearcoat={1} envMapIntensity={1.6} /></mesh></group>)}</group></group>;
};
