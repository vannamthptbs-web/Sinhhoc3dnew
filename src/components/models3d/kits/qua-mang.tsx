import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { molGeo, type MolKind } from './phan-tu-nho';
import { mergeBalls } from './mang-that';
import { rng } from './canh-that';

/** Vận chuyển qua màng: đám phân tử khuếch tán, vật chạy theo chu trình, màng lõm vào thành túi */
type V3 = [number, number, number];
const noPick = () => null, NO = { noCast: true, noRecv: true, dong: true }, FIT = { ...NO, fitInst: true };
const sm = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

let _ion: THREE.BufferGeometry | null = null;
const ionGeo = () => (_ion ??= new THREE.SphereGeometry(1, 20, 14));
/** Đám phân tử (hoặc ion: c) chuyển động nhiệt trong một hộp */
export const Cloud: React.FC<{ kind?: MolKind; c?: string; n: number; box: [number, number, number, number, number, number]; s?: number; seed?: number; amp?: number; speed?: number }> = ({ kind, c, n, box, s = 1, seed = 1, amp = 0.12, speed = 1 }) => {
  const ref = useRef<THREE.InstancedMesh>(null), g = useMemo(() => (kind ? molGeo(kind, 0.6, true) : ionGeo()), [kind]), bk = JSON.stringify(box);
  const it = useMemo(() => { const q = rng(seed * 17 + 5), o: { p: V3; f: number[]; e: V3 }[] = [], [x0, x1, y0, y1, z0, z1] = box, md = Math.cbrt(((x1 - x0) * (y1 - y0) * (z1 - z0)) / n) * 0.72; let g0 = 0; while (o.length < n && g0++ < n * 200) { const p: V3 = [x0 + q() * (x1 - x0), y0 + q() * (y1 - y0), z0 + q() * (z1 - z0)]; if (g0 < n * 120 && o.some(a => Math.hypot(a.p[0] - p[0], a.p[1] - p[1], a.p[2] - p[2]) < md)) continue; o.push({ p, f: [q() * 6, q() * 6, q() * 6, 0.5 + q() * 0.6], e: [q() * 6, q() * 6, q() * 6] }); } return o; }, [n, bk, seed]);
  const T = useMemo(() => ({ M: new THREE.Matrix4(), Q: new THREE.Quaternion(), E: new THREE.Euler(), v: new THREE.Vector3(), S: new THREE.Vector3() }), []);
  const set = (t: number) => { const m = ref.current; if (!m) return; it.forEach((a, i) => { const w = a.f[3] * speed; T.v.set(a.p[0] + (Math.sin(t * w + a.f[0]) + 0.5 * Math.sin(t * w * 2.3 + a.f[1])) * amp, a.p[1] + (Math.sin(t * w * 0.9 + a.f[1]) + 0.5 * Math.sin(t * w * 2.1 + a.f[2])) * amp, a.p[2] + Math.cos(t * w * 0.8 + a.f[2]) * amp); T.Q.setFromEuler(T.E.set(a.e[0] + t * w * 0.7, a.e[1] + t * w * 0.5, a.e[2])); m.setMatrixAt(i, T.M.compose(T.v, T.Q, T.S.setScalar(s))); }); m.instanceMatrix.needsUpdate = true; };
  useLayoutEffect(() => set(0), [it, s]);
  useFrame(({ clock }) => set(clock.elapsedTime));
  return <instancedMesh key={it.length} ref={ref} args={[g, undefined, it.length]} frustumCulled={false} raycast={noPick} userData={NO}><meshPhysicalMaterial vertexColors={!!kind} color={kind ? '#ffffff' : c} roughness={0.3} clearcoat={0.6} clearcoatRoughness={0.2} /></instancedMesh>;
};
/** Dòng ion (hoặc electron) chạy dọc một đường */
export const IonStream: React.FC<{ path: V3[]; c: string; n?: number; r?: number; speed?: number; spread?: number; seed?: number; glow?: number }> = ({ path, c, n = 6, r = 0.05, speed = 0.15, spread = 0.02, seed = 1, glow = 0.15 }) => {
  const ref = useRef<THREE.InstancedMesh>(null), k = JSON.stringify(path), cv = useMemo(() => new THREE.CatmullRomCurve3(path.map(q => new THREE.Vector3(...q))), [k]), it = useMemo(() => { const q = rng(seed * 7 + 2); return Array.from({ length: n }, (_, i) => ({ u: (i + q() * 0.4) / n, o: [(q() - 0.5) * 2 * spread, (q() - 0.5) * 2 * spread, (q() - 0.5) * 2 * spread] })); }, [n, spread, seed]), M = useMemo(() => new THREE.Matrix4(), []), v = useMemo(() => new THREE.Vector3(), []);
  const set = (t: number) => { const m = ref.current; if (!m) return; it.forEach((a, i) => { const u = (a.u + t * speed) % 1, f = Math.min(1, Math.min(u, 1 - u) * 10); cv.getPointAt(u, v); const z = Math.max(0.001, r * f); M.makeScale(z, z, z); M.setPosition(v.x + a.o[0], v.y + a.o[1], v.z + a.o[2]); m.setMatrixAt(i, M); }); m.instanceMatrix.needsUpdate = true; };
  useLayoutEffect(() => set(0), [it, cv]); useFrame(({ clock }) => set(clock.elapsedTime));
  return <instancedMesh key={n} ref={ref} args={[ionGeo(), undefined, n]} frustumCulled={false} raycast={noPick} userData={NO}><meshPhysicalMaterial color={c} roughness={0.3} clearcoat={0.6} emissive={c} emissiveIntensity={glow} /></instancedMesh>;
};
/** Ion đơn lẻ */
export const Ion: React.FC<{ c: string; r?: number; p?: V3 }> = ({ c, r = 0.1, p }) => <mesh geometry={ionGeo()} position={p} scale={r} userData={NO}><meshPhysicalMaterial color={c} roughness={0.25} clearcoat={0.8} clearcoatRoughness={0.15} emissive={c} emissiveIntensity={0.12} /></mesh>;
/** Đặt vật theo hàm thời gian: trả về vị trí và cỡ (0 = ẩn) */
export const Ride: React.FC<{ f: (T: number) => { p: V3; s?: number }; children: React.ReactNode }> = ({ f, children }) => { const ref = useRef<THREE.Group>(null); useFrame(({ clock }) => { const g = ref.current; if (!g) return; const a = f(clock.elapsedTime), s = a.s ?? 1; g.visible = s > 0.02; g.position.set(...a.p); g.scale.setScalar(Math.max(0.001, s)); }); return <group ref={ref}>{children}</group>; };
/** Nội suy điểm theo mốc thời gian [t, [x,y,z]] có làm mượt */
export const along = (K: [number, V3][], t: number): V3 => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const f = sm(K[i - 1][0], K[i][0], t), a = K[i - 1][1], b = K[i][1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; } return K[K.length - 1][1]; };

/* ======== Màng biến dạng: nhập bào, xuất bào ======== */
const TAU = 6.283185;
let _mini: THREE.BufferGeometry | null = null, _mini2: THREE.BufferGeometry | null = null;
/** phospholipid rút gọn (đơn vị Å như lipidGeo): 2 cầu đầu, 2 đuôi */
const mini = (v: 0 | 1) => { const mk = (sd: number) => { const L: [number, number, number, number, string][] = [[0.3, 7.2, sd, 3.3, '#6f8fd0'], [0.5, 3.4, -sd * 0.6, 3.2, '#e2703a']]; for (const k of [-1, 1]) for (let i = 0; i < 3; i++) L.push([k * 2.3 + sd * i * 0.35, -2.2 - i * 6, k * sd * 0.8 * i, 3.1, i % 2 ? '#cfc39c' : '#d9d0b0']); return mergeBalls(L, a => a[1] > 6); }; return v ? (_mini2 ??= mk(-1)) : (_mini ??= mk(1)); };
interface Prof { rc: number; b1: number; h: number; As: number; Af: number; Ss: number; Sf: number; T: { a: number; s: number; b: number }[] }
const profile = (h: number, R: number, f: number): Prof => {
  const rc = Math.sqrt(Math.max(0, (R + f) ** 2 - (h - f) ** 2)), dr = rc / (R + f), dy = (h - f) / (R + f), b1 = Math.atan2(dr, -dy), T: Prof['T'] = [], n = 40; let a = 0;
  for (let i = 0; i <= n; i++) { const b = b1 * (1 - i / n); if (i) { const bm = b + b1 / n / 2; a += Math.max(0, rc - f * Math.sin(bm)) * f * (b1 / n); } T.push({ a, s: (b1 - b) * f, b }); }
  return { rc, b1, h, As: R * R * (1 - Math.cos(b1)), Af: a, Ss: R * b1, Sf: b1 * f, T };
};
/** điểm trên mặt giữa màng theo diện tích tích luỹ (key a) hoặc chiều dài cung (key s): [r, y, nr, ny] */
const at = (P: Prof, R: number, f: number, v: number, key: 'a' | 's', out: number[]) => {
  const S0 = key === 'a' ? P.As : P.Ss, F = key === 'a' ? P.Af : P.Sf;
  if (v <= S0) { const th = key === 'a' ? Math.acos(Math.max(-1, 1 - v / (R * R))) : v / R; out[0] = R * Math.sin(th); out[1] = -P.h - R * Math.cos(th); out[2] = -Math.sin(th); out[3] = Math.cos(th); return; }
  const u = v - S0; if (u < F && F > 1e-6) { let i = 1; while (i < P.T.length - 1 && P.T[i][key] < u) i++; const A = P.T[i - 1], B = P.T[i], k = (u - A[key]) / Math.max(1e-9, B[key] - A[key]), b = A.b + (B.b - A.b) * k; out[0] = P.rc - f * Math.sin(b); out[1] = -f + f * Math.cos(b); out[2] = -Math.sin(b); out[3] = Math.cos(b); return; }
  const w = u - F; out[0] = key === 'a' ? Math.sqrt(P.rc * P.rc + 2 * w) : P.rc + w; out[1] = 0; out[2] = 0; out[3] = 1;
};
export interface CargoItem { node: React.ReactNode; d: V3; far: V3 }
/**
 * Một nửa mảng màng nhìn từ mặt cắt. Phân tử lipid chảy theo mặt màng (giữ nguyên diện tích), nên màng không giãn rách khi lõm.
 * exo = true: chạy ngược chiều thời gian (túi dung hợp với màng, giải phóng chất ra ngoài).
 */
export const BendingMembrane: React.FC<{ p?: V3; exo?: boolean; period?: number; phase?: number; s?: number; R?: number; f?: number; W?: number; cargo: CargoItem[]; drop?: number }> = ({ p = [0, 0, 0], exo, period = 11, phase = 0, s = 0.0175, R = 0.92, f = 0.44, W = 2.25, cargo, drop = 0.9 }) => {
  const H = 19.5 * s, L = useMemo(() => {
    const q = rng(exo ? 5 : 9), o: { v: number; key: 'a' | 's'; phi: number; sd: 1 | -1; yaw: number; t: V3; k: 0 | 1 }[] = [], a0 = 9.6 * s, amax = 2 * R * R + W * W / 2 + 0.9, smax = Math.PI * R + W + 1.4;
    for (const sd of [1, -1] as const) {
      const n = Math.round((TAU * amax) / (a0 * a0 * 0.866)); for (let i = 0; i < n; i++) { const phi = (i * 2.399963) % TAU; if (phi < Math.PI + 0.02 || phi > TAU - 0.02) continue; o.push({ v: ((i + 0.5) / n) * amax, key: 'a', phi, sd, yaw: q() * TAU, t: [(q() - 0.5) * 0.16, (q() - 0.5) * 0.16, 0], k: q() < 0.5 ? 0 : 1 }); }
      for (const phi of [Math.PI, 0]) for (let v = phi ? a0 * 0.5 : 0; v < smax; v += a0 * 0.92) o.push({ v, key: 's', phi, sd, yaw: q() * TAU, t: [0, (q() - 0.5) * 0.1, 0.02], k: q() < 0.5 ? 0 : 1 });
    }
    return o;
  }, [s, R, W, exo]);
  const sets = useMemo(() => [0, 1].map(k => L.filter(a => a.k === k)), [L]), r0 = useRef<THREE.InstancedMesh>(null), r1 = useRef<THREE.InstancedMesh>(null), cg = useRef<(THREE.Group | null)[]>([]);
  const Z = useMemo(() => ({ M: new THREE.Matrix4(), q: new THREE.Quaternion(), y: new THREE.Quaternion(), U: new THREE.Vector3(0, 1, 0), n: new THREE.Vector3(), t: new THREE.Vector3(), S: new THREE.Vector3(), o: [0, 0, 0, 0], o2: [0, 0, 0, 0] }), []);
  const hEnd = R + 2 * f, pEnd = useMemo(() => profile(hEnd - 1e-4, R, f), [R, f, hEnd]);
  const set = (T: number) => {
    let u = ((T / period + phase) % 1 + 1) % 1; if (exo) u = 1 - u;
    const h = -R + (hEnd + R) * sm(0.14, 0.6, u), pinched = u > 0.6, heal = sm(0.6, 0.7, u), down = sm(0.62, 0.95, u) * drop, gone = sm(0.955, 0.995, u), P = pinched ? pEnd : profile(Math.min(h, hEnd - 1e-4), R, f), Vs = { a: 2 * R * R, s: Math.PI * R };
    [r0.current, r1.current].forEach((m, k) => { if (!m) return; sets[k].forEach((a, i) => {
      const o = Z.o; let sc = s, dy = 0; at(P, R, f, a.v, a.key, o);
      if (pinched) { if (a.v < Vs[a.key]) { dy = -down; sc *= gone > 0.9 ? 0 : 1 - gone; if (gone) { o[0] *= 1 - gone; o[1] = -P.h + (o[1] + P.h) * (1 - gone); } } else { const w = a.v - Vs[a.key], r = a.key === 'a' ? Math.sqrt(2 * w) : w; o[0] += (r - o[0]) * heal; o[1] *= 1 - heal; o[2] *= 1 - heal; o[3] += (1 - o[3]) * heal; const l = Math.hypot(o[2], o[3]) || 1; o[2] /= l; o[3] /= l; } }
      const edge = 1 - sm(W - 0.12, W, o[0]); sc *= edge < 0.3 ? 0 : edge; const rr = Math.min(W, o[0]) + o[2] * H * a.sd, c = Math.cos(a.phi), z = Math.sin(a.phi);
      Z.n.set(o[2] * c * a.sd + a.t[0], o[3] * a.sd, o[2] * z * a.sd + a.t[1]).normalize(); Z.q.setFromUnitVectors(Z.U, Z.n).multiply(Z.y.setFromAxisAngle(Z.U, a.yaw));
      m.setMatrixAt(i, Z.M.compose(Z.t.set(rr * c, o[1] + dy + o[3] * H * a.sd, rr * z + a.t[2]), Z.q, Z.S.setScalar(Math.max(1e-5, sc)))); }); m.instanceMatrix.needsUpdate = true; });
    // hàng: đi cùng tâm túi; lúc màng còn phẳng thì ở ngoài tế bào
    const inn = sm(0.0, 0.2, u), cy = -h * 1 - (pinched ? down : 0);
    cargo.forEach((c, i) => { const g = cg.current[i]; if (!g) return; const k = inn; g.position.set(c.d[0] * k + c.far[0] * (1 - k), (cy + c.d[1]) * k + c.far[1] * (1 - k), c.d[2] * k + c.far[2] * (1 - k)); g.rotation.set(T * 0.15 + i, T * 0.1 + i * 2, 0); g.scale.setScalar(Math.max(0.001, 1 - gone)); });
  };
  useLayoutEffect(() => { [r0.current, r1.current].forEach((m, k) => { if (!m) return; m.layers.set(1); const q = rng(k + 3), C = new THREE.Color(); sets[k].forEach((_, i) => m.setColorAt(i, C.setScalar(0.78 + q() * 0.26))); if (m.instanceColor) m.instanceColor.needsUpdate = true; }); set(0); }, [sets]);
  useFrame(({ clock }) => set(clock.elapsedTime));
  return <group position={p}>{[r0, r1].map((r, k) => <instancedMesh key={`${k}-${sets[k].length}`} ref={r} args={[mini(k as 0 | 1), undefined, sets[k].length]} frustumCulled={false} raycast={noPick} userData={FIT}><meshStandardMaterial vertexColors roughness={0.55} /></instancedMesh>)}{cargo.map((c, i) => <group key={i} ref={g => { cg.current[i] = g; }}>{c.node}</group>)}<mesh visible={false} position={[0, -0.6, 0]}><boxGeometry args={[W * 1.8, 2.2, 0.8]} /><meshBasicMaterial /></mesh></group>;
};
