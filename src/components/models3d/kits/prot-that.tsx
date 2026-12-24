import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { atomGeo } from './phan-tu';

/**
 * Protein từ toạ độ nguyên tử thật (Protein Data Bank, CC0): mỗi quả cầu là một nguyên tử lộ ra mặt ngoài.
 * Gói public/models/prot-<id>.json: toạ độ (0,02 Å), nhóm (chuỗi), nguyên tố, độ sáng theo độ khuất.
 * Gói nhiều trạng thái (st > 1) dùng cho protein đổi hình thật (thụ thể, bơm, protein mang, enzyme): u chạy 0 → st−1.
 * Mã PDB và cách xử lí ghi ở trang Nguồn mô hình 3D, không in lên hình.
 */
type V3 = [number, number, number];
interface Pack { n: number; pos: Float32Array[]; grp: Uint8Array; el: Uint8Array; sh: Uint8Array; ch: string[]; c: V3; r: V3 }
const cache = new Map<string, Promise<Pack>>(), ready = new Map<string, Pack>();
const load = (id: string): Promise<Pack> => {
  let p = cache.get(id);
  if (!p) {
    p = fetch(`${import.meta.env.BASE_URL}models/prot-${id}.json`).then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); }).then((j: { n: number; st: number; ch: string[]; d: string }) => {
      const s = atob(j.d), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
      const n = j.n, q = new Int16Array(b.buffer, 0, n * 3 * j.st), pos = Array.from({ length: j.st }, (_, k) => { const a = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) a[i] = q[k * n * 3 + i] / 50; return a; }), o = n * 6 * j.st;
      const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < n * 3; i++) { lo[i % 3] = Math.min(lo[i % 3], pos[0][i]); hi[i % 3] = Math.max(hi[i % 3], pos[0][i]); }
      const P: Pack = { n, pos, grp: b.slice(o, o + n), el: b.slice(o + n, o + 2 * n), sh: b.slice(o + 2 * n, o + 3 * n), ch: j.ch, c: [0, 1, 2].map(k => (lo[k] + hi[k]) / 2) as V3, r: [0, 1, 2].map(k => (hi[k] - lo[k]) / 2) as V3 };
      ready.set(id, P); return P;
    });
    p.catch(() => cache.delete(id)); cache.set(id, p);
  }
  return p;
};
export const useProt = (id: string): Pack | null => { const [P, set] = useState<Pack | null>(ready.get(id) ?? null); useEffect(() => { let on = true; load(id).then(p => on && set(p)).catch(e => console.warn('[prot]', id, e)); return () => { on = false; }; }, [id]); return P; };
const RAD = [1.72, 1.58, 1.54, 1.82, 1.82], NO_CAST = { noCast: true, noRecv: true }, noPick = () => null;
/** Cầu 32 mặt pháp tuyến mượt cho protein rất nhiều nguyên tử nhìn ở cỡ nhỏ */
let _tiny: THREE.BufferGeometry | null = null;
const tiny = () => { if (_tiny) return _tiny; let g: THREE.BufferGeometry = new THREE.OctahedronGeometry(1.06, 1); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-4); const P = g.attributes.position, v = new THREE.Vector3(), n = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).normalize(); n.set([v.x, v.y, v.z], i * 3); } g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); return (_tiny = g); };
/** Màu theo nguyên tố kiểu sách sinh học phân tử: C nhạt, N và O đậm hơn, S vàng nhạt; giữ màu chung của chuỗi */
const tone = (c: THREE.Color, e: number, sh: number, out: THREE.Color) => { out.copy(c); if (e === 0) out.lerp(W, 0.14); else if (e === 1) out.lerp(N, 0.24); else if (e === 2) out.lerp(O, 0.26); else if (e === 3) out.lerp(S, 0.5); else out.lerp(Ph, 0.6); return out.multiplyScalar(sh); };
const W = new THREE.Color('#ffffff'), N = new THREE.Color('#3f62c8'), O = new THREE.Color('#d2382c'), S = new THREE.Color('#e3c234'), Ph = new THREE.Color('#ee8b2f');
export interface ProtProps {
  id: string; p?: V3; rot?: V3;
  /** đơn vị cảnh trên mỗi Å */
  s?: number;
  /** trạng thái (thập phân = đang đổi hình) */
  u?: number;
  /** một màu, hoặc màu theo tên nhóm */
  c: string | Record<string, string>;
  hide?: string[]; o?: number;
  /** hệ số bán kính nguyên tử */
  fat?: number;
  /** nhìn rất gần: cầu nhiều mặt hơn */
  near?: boolean;
  /** dời riêng một nhóm (Å) */
  move?: Record<string, V3>;
  /** bỏ nguyên tử thoả điều kiện (Å, trạng thái 0) để mở hốc bên trong; ck: tên phân biệt điều kiện */
  cut?: (x: number, y: number, z: number) => boolean; cutKey?: string;
  /** độ sáng theo vị trí (Å): làm tối phần nằm sâu sau mặt cắt để lòng kênh hiện rõ */
  shade?: (x: number, y: number, z: number) => number;
  /** đổi hình theo thời gian (giây) → trạng thái; dùng cho chu trình lặp */
  drive?: (T: number) => number;
}
export const Prot: React.FC<ProtProps> = ({ id, p = [0, 0, 0], rot, s = 0.02, u = 0, c, hide, o = 1, fat = 1.06, near = false, move, cut, cutKey, drive, shade }) => {
  const P = useProt(id), ref = useRef<THREE.InstancedMesh>(null), ck = JSON.stringify([c, hide, move, cutKey]);
  const idx = useMemo(() => { if (!P) return null; const L: number[] = []; for (let i = 0; i < P.n; i++) if (!hide?.includes(P.ch[P.grp[i]]) && !cut?.(P.pos[0][i * 3], P.pos[0][i * 3 + 1], P.pos[0][i * 3 + 2])) L.push(i); return L; }, [P, ck]);
  useLayoutEffect(() => {
    const m = ref.current; if (!m || !P || !idx) return;
    m.layers.set(1); const cs = P.ch.map(n => new THREE.Color(typeof c === 'string' ? c : c[n] ?? '#9aa7b0')), k = new THREE.Color();
    idx.forEach((i, j) => m.setColorAt(j, tone(cs[P.grp[i]], P.el[i], shade ? shade(P.pos[0][i * 3], P.pos[0][i * 3 + 1], P.pos[0][i * 3 + 2]) : P.sh[i] / 200, k)));
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [P, idx, ck]);
  const uu = P ? Math.max(0, Math.min(P.pos.length - 1, u)) : 0;
  const last = useRef(-9);
  const write = (v: number) => {
    const m = ref.current; if (!m || !P || !idx) return; last.current = v;
    const a = Math.min(P.pos.length - 1, Math.floor(v)), b = Math.min(P.pos.length - 1, a + 1), f = v - a, A = P.pos[a], B = P.pos[b], M = m.instanceMatrix.array as Float32Array, mv = P.ch.map(n => move?.[n]);
    idx.forEach((i, j) => { const r = RAD[P.el[i]] * fat, q = j * 16, d = mv[P.grp[i]]; M.fill(0, q, q + 16); M[q] = M[q + 5] = M[q + 10] = r; M[q + 15] = 1; for (let k = 0; k < 3; k++) M[q + 12 + k] = A[i * 3 + k] + (B[i * 3 + k] - A[i * 3 + k]) * f + (d ? d[k] : 0); });
    m.instanceMatrix.needsUpdate = true;
  };
  useLayoutEffect(() => write(uu), [P, idx, uu, fat]);
  useFrame(({ clock }) => { if (!drive || !P) return; const v = Math.max(0, Math.min(P.pos.length - 1, drive(clock.elapsedTime))); if (Math.abs(v - last.current) > 0.012 || (v !== last.current && (v === 0 || v === 1))) write(v); });
  if (!P || !idx) return null;
  return (
    <group position={p} rotation={rot} scale={s}>
      <instancedMesh key={`${id}${idx.length}`} ref={ref} args={[near ? atomGeo(false, true) : idx.length > 1400 ? tiny() : atomGeo(true), undefined, idx.length]} frustumCulled={false} raycast={noPick} userData={NO_CAST} renderOrder={o < 1 ? 3 : 0}>
        <meshPhysicalMaterial roughness={0.5} clearcoat={0.22} clearcoatRoughness={0.45} transparent={o < 1} opacity={o} />
      </instancedMesh>
      <mesh position={P.c} scale={[P.r[0] * 0.82, P.r[1] * 0.82, P.r[2] * 0.82]} visible={false}><sphereGeometry args={[1, 12, 9]} /><meshBasicMaterial /></mesh>
    </group>
  );
};

/** Độ sáng cho protein cắt đôi: sát mặt cắt sáng, càng sâu càng tối (d: Å tính từ mặt cắt vào trong) */
export const deep = (d: number, k = 15) => { const u = Math.max(0, Math.min(1, (d - 2) / k)); return 1.08 - 0.72 * u; };

/** Một nhóm nguyên tử cho sẵn toạ độ Å (phối tử trong hốc protein) */
export const LigandAtoms: React.FC<{ at: [number, number, number, 'C' | 'N' | 'O' | 'P' | 'H' | 'S'][]; p?: V3; s?: number; rot?: V3; c?: string; fat?: number; o?: number }> = ({ at, p = [0, 0, 0], s = 0.02, rot, c, fat = 1.0, o = 1 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => { const m = ref.current; if (!m) return; const M = new THREE.Matrix4(), CL = { C: c ?? '#4b525c', N: '#3f6fd8', O: '#d8392c', P: '#ee8b2f', H: '#eef1f4', S: '#e3c234' }, RD = { C: 1.6, N: 1.5, O: 1.46, P: 1.75, H: 1.05, S: 1.75 }, k = new THREE.Color(); at.forEach(([x, y, z, e], i) => { M.makeScale(RD[e] * fat, RD[e] * fat, RD[e] * fat); M.setPosition(x, y, z); m.setMatrixAt(i, M); m.setColorAt(i, k.set(CL[e])); }); m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }, [at, c, fat]);
  return <group position={p} rotation={rot} scale={s}><instancedMesh ref={ref} args={[atomGeo(), undefined, at.length]} frustumCulled={false} castShadow={o >= 1}><meshPhysicalMaterial roughness={0.36} clearcoat={0.55} clearcoatRoughness={0.25} transparent={o < 1} opacity={o} /></instancedMesh></group>;
};
