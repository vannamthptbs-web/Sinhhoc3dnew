import React, { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { useFrame } from '@react-three/fiber';
import { rng, tubeG, tint, woodTex, RealPlant } from './canh-that';
import { Rock } from './sinh-thai';
import { LeafReal } from './plant';

/** Vật thể cho sinh quyển, chu trình sinh – địa – hoá, bảo tồn, phát triển bền vững. */
type V3 = [number, number, number];
interface Base { p?: V3; s?: number; rot?: V3 }
const strip = (g: THREE.BufferGeometry) => { g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };

/** Trái Đất: ảnh vệ tinh Blue Marble của NASA (phạm vi công cộng), có lớp khí quyển */
export const Earth: React.FC<Base & { r?: number; spin?: number }> = ({ p = [0, 0, 0], r = 2, spin = 0.05 }) => {
  const [map, setMap] = useState<THREE.Texture | null>(null), ref = React.useRef<THREE.Group>(null);
  useEffect(() => { let ok = true; new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}models/textures/earth-blue-marble.webp`, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (ok) setMap(t); }); return () => { ok = false; }; }, []);
  useFrame((_, dt) => { if (ref.current) ref.current.rotation.y += dt * spin; });
  const halo = useMemo(() => new THREE.ShaderMaterial({ transparent: true, side: THREE.BackSide, depthWrite: false, uniforms: { c: { value: new THREE.Color('#5fb1ea') } }, vertexShader: 'varying vec3 n;varying vec3 v;void main(){n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform vec3 c;varying vec3 n;varying vec3 v;void main(){float a=pow(clamp(-dot(n,v),0.,1.),1.7);gl_FragColor=vec4(c,a*.85);}' }), []);
  return (
    <group position={p} rotation={[0, 0, -0.41]}>
      <group ref={ref} rotation={[0, 2.75, 0]}><mesh castShadow><sphereGeometry args={[r, 96, 64]} />{map ? <meshPhysicalMaterial key="anh" map={map} color="#ffffff" emissiveMap={map} emissive="#ffffff" emissiveIntensity={0.35} roughness={0.55} clearcoat={0.35} clearcoatRoughness={0.35} onBeforeCompile={sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nfloat bi = smoothstep(0.02, 0.10, diffuseColor.b - diffuseColor.r * 0.9) ; float toi = 1.0 - smoothstep(0.02, 0.16, dot(diffuseColor.rgb, vec3(0.3, 0.5, 0.2))); diffuseColor.rgb = pow(diffuseColor.rgb, vec3(0.72)) * 1.12; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.035, 0.17, 0.40) + diffuseColor.rgb * 0.55, clamp(max(bi, toi * step(diffuseColor.g * 0.98, diffuseColor.b)), 0.0, 1.0));'); }} /> : <meshStandardMaterial key="cho" color="#2d5f8a" />}</mesh></group>
      <mesh material={halo} scale={1.12}><sphereGeometry args={[r, 64, 48]} /></mesh>
    </group>
  );
};

/** Khối biển cắt đứng: mặt sóng, thân nước trong dần xuống đáy cát */
export const SeaBlock: React.FC<Base & { w?: number; d?: number; h?: number }> = ({ p = [0, 0, 0], w = 4, d = 3, h = 1.1 }) => {
  const g = useMemo(() => { const x = new THREE.BoxGeometry(w, h, d, 60, 14, 44), P = x.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i), z = P.getZ(i), y = P.getY(i); if (y > h / 2 - 0.02) P.setY(i, y + 0.045 * Math.sin(u * 4.2 + z * 1.7) + 0.03 * Math.sin(z * 5.3 - u * 2.1) + 0.012 * Math.sin(u * 13 + z * 9)); } x.computeVertexNormals(); return tint(x, v => new THREE.Color('#123f5c').lerp(new THREE.Color('#3f9ab5'), Math.max(0, Math.min(1, (v.y + h / 2) / h)))); }, [w, d, h]);
  return <group position={p}><mesh geometry={g} position={[0, -h / 2, 0]} receiveShadow><meshPhysicalMaterial vertexColors roughness={0.08} clearcoat={1} envMapIntensity={1.5} transparent opacity={0.93} /></mesh><mesh position={[0, -h - 0.08, 0]}><boxGeometry args={[w, 0.16, d]} /><meshStandardMaterial color="#c4a874" roughness={0.95} /></mesh></group>;
};
/** Khối đất cắt đứng có tầng đất, sỏi */
const soilTex = (() => { let t: THREE.CanvasTexture | null = null; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d')!, r = rng(5), g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#3a2a1b'); g.addColorStop(0.28, '#5a3f28'); g.addColorStop(0.62, '#7d5b3a'); g.addColorStop(1, '#a07c52'); x.fillStyle = g; x.fillRect(0, 0, 1024, 512); for (let i = 0; i < 5200; i++) { const a = r() * 1024, b = r() * 512, s = 0.8 + r() * 3.2; x.fillStyle = r() > 0.5 ? `rgba(20,12,6,${0.12 + r() * 0.22})` : `rgba(205,170,125,${0.08 + r() * 0.2})`; x.beginPath(); x.ellipse(a, b, s * 1.4, s, r() * 3, 0, 7); x.fill(); } for (let i = 0; i < 70; i++) { const a = r() * 1024, b = 150 + r() * 360, s = 6 + r() * 15; x.fillStyle = ['#8f8478', '#a99b88', '#6d6257'][Math.floor(r() * 3)]; x.beginPath(); x.ellipse(a, b, s * 1.4, s, r() * 3, 0, 7); x.fill(); x.strokeStyle = 'rgba(20,12,6,.45)'; x.lineWidth = 2; x.stroke(); } t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }; })();
export const SoilBlock: React.FC<Base & { w?: number; h?: number; d?: number }> = ({ p = [0, 0, 0], w = 4, h = 1.6, d = 1.2 }) => <mesh position={[p[0], p[1] - h / 2, p[2]]} castShadow receiveShadow><boxGeometry args={[w, h, d]} /><meshStandardMaterial map={soilTex()} roughness={0.97} bumpMap={soilTex()} bumpScale={2} /></mesh>;

/** Cây họ Đậu: thân, lá ba chét, bộ rễ có nốt sần hồng. Gốc cây ở p, rễ đi xuống */
export const LegumePlant: React.FC<Base> = ({ p = [0, 0, 0], s = 1 }) => {
  const { stem, root, nod, tips } = useMemo(() => {
    const q = rng(23), st: THREE.BufferGeometry[] = [], ro: THREE.BufferGeometry[] = [], no: THREE.BufferGeometry[] = [], tp: { p: V3; r: V3 }[] = [];
    st.push(strip(tubeG([[0, 0, 0], [0.03, 0.6, 0.02], [-0.02, 1.2, 0], [0.02, 1.75, 0.02]], 0.05, 0.02, 40, 10)));
    for (let k = 0; k < 7; k++) { const y = 0.45 + k * 0.2, d = k % 2 ? 1 : -1, L = 0.62 - k * 0.045, e: V3 = [d * L, y + 0.2, 0.1 + 0.12 * Math.sin(k * 2.3)]; st.push(strip(tubeG([[0, y, 0], [e[0] * 0.5, y + 0.18, e[2] * 0.6], e], 0.016, 0.009, 14, 6))); [0, 1, -1].forEach(z => tp.push({ p: [e[0] + (z ? -d * 0.04 : d * 0.02), e[1] + (z ? 0.02 : 0), e[2]], r: [z * 0.25, 0, (d > 0 ? 0 : Math.PI) + z * 1.05 - (z ? 0 : d * 0.12)] })); }
    const grow = (o: V3, a: number, L: number, r: number, dep: number) => { const pts: V3[] = [o]; let [x, y, z] = o, c = a; for (let i = 0; i < 6; i++) { c += (q() - 0.5) * 0.55; x += Math.cos(c) * L / 6; y += Math.sin(c) * L / 6; z += (q() - 0.5) * 0.02; pts.push([x, y, z]); } ro.push(strip(tubeG(pts, r, r * 0.35, 30, 7))); if (dep < 3) for (let i = 1; i < 6; i++) if (q() < 0.8) grow(pts[i], c + (q() > 0.5 ? 1 : -1) * (0.6 + q() * 0.6), L * 0.45, r * 0.5, dep + 1); if (dep > 0 && dep < 3) for (let i = 1; i < 6; i++) if (q() < 0.62) { const g = new THREE.IcosahedronGeometry(0.05 + q() * 0.035, 5), P = g.attributes.position; for (let j = 0; j < P.count; j++) { const n = 1 + 0.09 * Math.sin(P.getX(j) * 90) * Math.sin(P.getY(j) * 80); P.setXYZ(j, P.getX(j) * n * 1.2, P.getY(j) * n, P.getZ(j) * n); } g.computeVertexNormals(); g.translate(pts[i][0], pts[i][1], pts[i][2] + 0.03); no.push(strip(g)); } };
    grow([0, 0, 0], -Math.PI / 2, 1.35, 0.055, 0); [-2.5, -0.65, -2.1, -1.0].forEach((a, i) => grow([0, -0.08 - i * 0.12, 0], a, 0.95, 0.032, 1));
    return { stem: mergeGeometries(st)!, root: mergeGeometries(ro)!, nod: mergeGeometries(no)!, tips: tp };
  }, []);
  return (
    <group position={p} scale={s}>
      <mesh geometry={stem} castShadow><meshStandardMaterial color="#5f8b3c" roughness={0.6} /></mesh>
      <mesh geometry={root}><meshStandardMaterial color="#e6d3ad" roughness={0.8} /></mesh>
      <mesh geometry={nod}><meshPhysicalMaterial color="#dd8a86" roughness={0.45} clearcoat={0.4} /></mesh>
      {tips.map((t, i) => <LeafReal key={i} p={t.p} rot={t.r} s={0.2} len={1.75} wid={1.05} petiole={0.1} droop={0.12} />)}
    </group>
  );
};

/** Khói, hơi nước: các mảng mờ bay lên, to dần */
export const Smoke: React.FC<Base & { c?: string; h?: number; n?: number; w?: number; drift?: number }> = ({ p = [0, 0, 0], c = '#6b7076', h = 1.6, n = 9, w = 0.5, drift = 0.5 }) => {
  const tex = useMemo(() => { const k = document.createElement('canvas'); k.width = k.height = 128; const x = k.getContext('2d')!, r = rng(9); for (let i = 0; i < 26; i++) { const a = 64 + (r() - 0.5) * 58, b = 64 + (r() - 0.5) * 58, R = 14 + r() * 24, g = x.createRadialGradient(a, b, 0, a, b, R); g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } return new THREE.CanvasTexture(k); }, []);
  const refs = React.useRef<(THREE.Mesh | null)[]>([]);
  useFrame(({ clock, camera }) => { const t = clock.getElapsedTime(); refs.current.forEach((m, i) => { if (!m) return; const u = (t * 0.11 + i / n) % 1; m.position.set(drift * u * u + 0.06 * Math.sin(i * 3 + u * 5), u * h, 0.02 * i); m.scale.setScalar(w * (0.45 + 1.5 * u)); (m.material as THREE.MeshBasicMaterial).opacity = 0.75 * Math.sin(Math.PI * Math.min(1, u * 1.02)) ** 0.7 * (1 - 0.5 * u); m.quaternion.copy(camera.quaternion); }); });
  return <group position={p}>{Array.from({ length: n }, (_, i) => <mesh key={i} ref={e => { refs.current[i] = e; }} renderOrder={5}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={tex} color={c} transparent depthWrite={false} opacity={0.4} /></mesh>)}</group>;
};
const brick = (() => { let t: THREE.CanvasTexture | null = null; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d')!, r = rng(3); x.fillStyle = '#b9ada0'; x.fillRect(0, 0, 512, 512); for (let j = 0; j < 16; j++) for (let i = -1; i < 8; i++) { const k = 0.8 + r() * 0.35; x.fillStyle = `rgb(${150 * k},${78 * k},${58 * k})`; x.fillRect(i * 64 + (j % 2) * 32 + 2, j * 32 + 2, 60, 28); } t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }; })();
/** Nhà máy gạch có ống khói */
export const Factory: React.FC<Base & { smoke?: boolean }> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], smoke = true }) => {
  const tx = useMemo(() => { const t = brick().clone(); t.repeat.set(2, 1); t.needsUpdate = true; return t; }, []);
  const roof = useMemo(() => { const sh = new THREE.Shape(); sh.moveTo(-0.9, 0); for (let i = 0; i < 3; i++) { sh.lineTo(-0.9 + i * 0.6, 0.34); sh.lineTo(-0.3 + i * 0.6, 0); } sh.closePath(); return new THREE.ExtrudeGeometry(sh, { depth: 1.1, bevelEnabled: false }); }, []);
  return (
    <group position={p} scale={s} rotation={rot}>
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow><boxGeometry args={[1.8, 0.84, 1.1]} /><meshStandardMaterial map={tx} roughness={0.92} /></mesh>
      <mesh geometry={roof} position={[0, 0.84, -0.55]} castShadow><meshStandardMaterial color="#5b6670" roughness={0.6} metalness={0.3} /></mesh>
      {[-0.55, -0.1, 0.35].map(x => <mesh key={x} position={[x, 0.5, 0.556]}><planeGeometry args={[0.28, 0.32]} /><meshPhysicalMaterial color="#2c3d4b" roughness={0.1} clearcoat={1} /></mesh>)}
      <mesh position={[0.72, 0.24, 0.556]}><planeGeometry args={[0.24, 0.48]} /><meshStandardMaterial color="#4a3a2c" /></mesh>
      {[1.12, 1.42].map((x, i) => <group key={x} position={[x, 0, -0.1]}><mesh position={[0, 0.95 + i * 0.1, 0]} castShadow><cylinderGeometry args={[0.085, 0.13, 1.9 + i * 0.2, 28]} /><meshStandardMaterial map={brick()} roughness={0.9} /></mesh><mesh position={[0, 1.72 + i * 0.2, 0]}><cylinderGeometry args={[0.096, 0.1, 0.12, 28]} /><meshStandardMaterial color="#e8e4da" /></mesh>{smoke && <Smoke p={[0, 1.92 + i * 0.2, 0]} h={1.5} w={0.5} />}</group>)}
    </group>
  );
};
/** Ao phú dưỡng: váng tảo xanh dày kín mặt nước */
export const AlgaePond: React.FC<Base & { w?: number; d?: number }> = ({ p = [0, 0, 0], w = 3, d = 1.9 }) => {
  const g = useMemo(() => { const n = 90, seg = 30, pos: number[] = [], idx: number[] = [], c: number[] = [], C = new THREE.Color(); for (let j = 0; j <= seg; j++) for (let i = 0; i <= n; i++) { const a = (i / n) * 6.283, k = (j / seg) * (1 + 0.06 * Math.sin(a * 3) + 0.04 * Math.sin(a * 5 + 1)), x = (Math.cos(a) * k * w) / 2, z = (Math.sin(a) * k * d) / 2, f = Math.sin(x * 4.1 + Math.sin(z * 5) * 1.3) * Math.sin(z * 5.7 + Math.sin(x * 3) * 1.1), f2 = Math.sin(x * 27) * Math.sin(z * 31); pos.push(x, 0.05 + 0.012 * f + 0.006 * f2, z); C.set(f > -0.35 ? '#6fa02a' : '#3e6f3a').lerp(new THREE.Color('#a3c23f'), Math.max(0, f * 0.7 + f2 * 0.2)); c.push(C.r, C.g, C.b); if (j && i) { const A = (j - 1) * (n + 1) + i - 1, B = A + 1, D = j * (n + 1) + i - 1; idx.push(A, B, D, B, D + 1, D); } } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); o.setIndex(idx); o.computeVertexNormals(); return o; }, [w, d]);
  const bank = useMemo(() => { const t = new THREE.TorusGeometry(0.5, 0.055, 14, 90), P = t.attributes.position; for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getY(i), P.getX(i)), k = 1 + 0.06 * Math.sin(a * 3) + 0.04 * Math.sin(a * 5 + 1); P.setXYZ(i, P.getX(i) * w * k * 1.03, P.getZ(i) * 1.6, P.getY(i) * d * k * 1.03); } t.computeVertexNormals(); return t; }, [w, d]);
  return <group position={p}><mesh geometry={g} receiveShadow><meshPhysicalMaterial vertexColors roughness={0.45} clearcoat={0.5} side={THREE.DoubleSide} /></mesh><mesh geometry={bank} receiveShadow><meshStandardMaterial color="#7b6446" roughness={0.95} side={THREE.DoubleSide} /></mesh></group>;
};
/** Bình kính kín trồng cây (terrarium): lớp sỏi, đất, cây bụi, giọt nước đọng */
export const Terrarium: React.FC<Base> = ({ p = [0, 0, 0], s = 1 }) => {
  const g = useMemo(() => {
    const L = (a: [number, number][], n = 72) => { const x = new THREE.LatheGeometry(new THREE.SplineCurve(a.map(q => new THREE.Vector2(...q))).getPoints(80), n); x.computeVertexNormals(); return x; };
    const lay = (y0: number, y1: number, R: number, seed: number) => { const x = new THREE.CylinderGeometry(R, R, y1 - y0, 64, 1), P = x.attributes.position; for (let i = 0; i < P.count; i++) if (P.getY(i) > 0) P.setY(i, P.getY(i) + 0.035 * Math.sin(Math.atan2(P.getZ(i), P.getX(i)) * 3 + seed)); x.translate(0, (y0 + y1) / 2, 0); x.computeVertexNormals(); return x; };
    return { jar: L([[0.001, 0], [0.7, 0.01], [0.92, 0.12], [1.02, 0.6], [1.02, 1.3], [0.92, 1.85], [0.62, 2.15], [0.55, 2.3], [0.6, 2.42]]), cork: L([[0.001, 2.72], [0.56, 2.7], [0.55, 2.5], [0.5, 2.26], [0.001, 2.24]]), a: lay(0.05, 0.22, 0.88, 1), b: lay(0.22, 0.5, 0.95, 2) };
  }, []);
  const drops = useMemo(() => { const q = rng(8); return Array.from({ length: 46 }, () => { const a = q() * 6.28, y = 1.25 + q() * 0.75, R = y < 1.4 ? 1.0 : 1.0 - (y - 1.4) * 0.5; return [Math.cos(a) * R, y, Math.sin(a) * R, 0.012 + q() * 0.02]; }); }, []);
  return (
    <group position={p} scale={s}>
      <mesh geometry={g.a}><meshStandardMaterial color="#a89c8a" roughness={0.9} /></mesh><mesh geometry={g.b}><meshStandardMaterial color="#4a3421" roughness={0.98} /></mesh>
      <RealPlant id="bush" h={0.95} p={[-0.25, 0.48, 0]} /><RealPlant id="bush" h={0.62} p={[0.42, 0.48, 0.2]} rotY={2} /><Rock p={[0.3, 0.52, 0.52]} s={0.17} seed={4} moss /><Rock p={[-0.5, 0.52, 0.5]} s={0.12} seed={7} moss />
      {drops.map((q, i) => <mesh key={i} position={[q[0], q[1], q[2]]}><sphereGeometry args={[q[3], 10, 8]} /><meshPhysicalMaterial color="#eaf7ff" roughness={0.02} clearcoat={1} envMapIntensity={2.2} transparent opacity={0.85} /></mesh>)}
      <mesh geometry={g.jar} renderOrder={9}><meshPhysicalMaterial color="#e6f4f8" transparent opacity={0.17} roughness={0.02} clearcoat={1} envMapIntensity={1.8} depthWrite={false} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={g.cork} castShadow><meshStandardMaterial map={woodTex()} color="#e0b98a" roughness={0.95} /></mesh>
    </group>
  );
};
