import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Tube } from '../engine';
import { InstancedNucleotides, type NucItem } from './c5-bai01';

/**
 * DNA hai mạch vẽ theo từng cặp base trên một đường bất kì (thẳng hoặc vòng), mỗi mạch có đoạn riêng
 * nên cắt so le được: đầu dính là phần mạch đơn thò ra thật, ghép lại thì khít vì cùng một đường xoắn.
 */
type V3 = [number, number, number];
const BASE: Record<string, string> = { A: '#38bdf8', T: '#f472b6', G: '#34d399', C: '#fbbf24' }, COMP: Record<string, string> = { A: 'T', T: 'A', G: 'C', C: 'G' };
const GROOVE = 2.25;
export const DX = 0.27;
/** Đường đi của trục: trả về tâm, hướng tiến, hướng ngang tại cặp base thứ i */
export type Axis = (i: number) => { c: THREE.Vector3; T: THREE.Vector3; N: THREE.Vector3 };
export const lineAxis = (x0: number, y: number, k: number): Axis => i => ({ c: new THREE.Vector3(x0 + i * DX * k, y, 0), T: new THREE.Vector3(1, 0, 0), N: new THREE.Vector3(0, 1, 0) });
/** Đường cong qua các điểm; trả về cả số cặp base vừa chiều dài */
export const curveAxis = (pts: V3[], k: number): { axis: Axis; n: number } => { const cv = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q))), n = Math.floor(cv.getLength() / (DX * k)); return { n, axis: i => { const u = Math.max(0, Math.min(1, i / n)), T = cv.getTangentAt(u), N = new THREE.Vector3(-T.y, T.x, 0).normalize(); return { c: cv.getPointAt(u), T, N }; } }; };
/** Vòng tròn M cặp base, cặp base số iTop nằm trên đỉnh, đi theo chiều kim đồng hồ */
export const ringR = (M: number, k: number) => (M * DX * k) / (2 * Math.PI);
export const ringAxis = (M: number, k: number, iTop: number, at: V3 = [0, 0, 0]): Axis => { const R = ringR(M, k); return i => { const a = Math.PI / 2 - ((i - iTop) / M) * Math.PI * 2, n = new THREE.Vector3(Math.cos(a), Math.sin(a), 0); return { c: n.clone().multiplyScalar(R).add(new THREE.Vector3(...at)), T: new THREE.Vector3(Math.sin(a), -Math.cos(a), 0), N: n }; }; };
/** Góc xoắn mỗi cặp base để vòng khép kín khớp */
export const ringTwist = (M: number) => (Math.round((M * 0.6) / (2 * Math.PI)) * 2 * Math.PI) / M;
const quat = (x: THREE.Vector3, y0: THREE.Vector3): [number, number, number, number] => { const y = y0.clone().addScaledVector(x, -y0.dot(x)).normalize(), q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, new THREE.Vector3().crossVectors(x, y))); return [q.x, q.y, q.z, q.w]; };
/** Chuỗi base có trình tự GAATTC tại các vị trí cho trước */
export const seqWith = (n: number, sites: number[], seed = 3) => { const s = Array.from({ length: n }, (_, i) => 'ATGCGTACGTTAGGCATCGATCGTACGATC'[(i * 7 + seed * 5 + (i >> 2)) % 30]); sites.forEach(a => 'GAATTC'.split('').forEach((c, j) => { s[(a + j) % n] = c; })); return s; };

export const DnaDuplex: React.FC<{ axis: Axis; top: [number, number]; bot: [number, number]; seq: string[]; k?: number; twist?: number; bb: (i: number, strand: 0 | 1) => string; r?: number; tint?: string }> = ({ axis, top, bot, seq, k = 0.6, twist = 0.6, bb, r = 0.036, tint }) => {
  const key = `${top}|${bot}|${k}|${twist}|${seq.length}`;
  const d = useMemo(() => {
    const items: NucItem[] = [], runs: { c: string; pts: V3[] }[] = [];
    ([top, bot] as const).forEach((rg, s) => {
      let last = '';
      const pt = (i: number) => { const { c, T, N } = axis(i), B = new THREE.Vector3().crossVectors(T, N), f = i * twist + (s ? GROOVE : 0), n = N.clone().multiplyScalar(Math.cos(f)).addScaledVector(B, Math.sin(f)), tg = T.clone().addScaledVector(N, -Math.sin(f) * 1.1).addScaledVector(B, Math.cos(f) * 1.1).multiplyScalar(s ? -1 : 1); return { p: c.addScaledVector(n, 0.52 * k), n, tg }; };
      for (let i = rg[0]; i <= rg[1]; i++) {
        const { p, n, tg } = pt(i), b = seq[((i % seq.length) + seq.length) % seq.length], c = bb(i, s as 0 | 1), v: V3 = [p.x, p.y, p.z];
        items.push({ p: v, q: quat(n, tg), c: tint ? '#' + new THREE.Color(BASE[s ? COMP[b] : b]).lerp(new THREE.Color(tint), 0.62).getHexString() : BASE[s ? COMP[b] : b], s: k });
        if (c !== last) { if (runs.length && last) runs[runs.length - 1].pts.push(v); runs.push({ c, pts: [v] }); last = c; } else runs[runs.length - 1].pts.push(v);
        if (i < rg[1]) { const h = pt(i + 0.5).p; runs[runs.length - 1].pts.push([h.x, h.y, h.z]); }
      }
    });
    return { items, runs: runs.filter(q => q.pts.length > 1) };
  }, [key]);
  return <group>{d.runs.map((q, i) => <Tube key={i} pts={q.pts} r={r * k * 1.6} c={q.c} seg={q.pts.length * 3} />)}<InstancedNucleotides items={d.items} /></group>;
};

/** Plasmid cỡ nhỏ: hai mạch xoắn mảnh, đoạn gene đích đỏ, gene kháng kháng sinh vàng */
export const MiniPlasmid: React.FC<{ p?: V3; R?: number; rot?: V3; gene?: boolean }> = ({ p = [0, 0, 0], R = 0.4, rot, gene = true }) => {
  const g = useMemo(() => {
    const N = 336, turns = 15, w = R * 0.1, out: { c: string; pts: V3[] }[] = [];
    [0, 1].forEach(s => { let last = ''; for (let i = 0; i <= N; i++) { const a = (i / N) * 2 * Math.PI, f = turns * a + (s ? GROOVE : 0), rr = R + Math.cos(f) * w, c = gene && a > 1.1 && a < 2.05 ? '#ff4a3d' : a > 4.2 && a < 5.2 ? '#ffc23d' : s ? '#2f8fd0' : '#7cc8f0', v: V3 = [Math.cos(a) * rr, Math.sin(a) * rr, Math.sin(f) * w]; if (c !== last) { if (last) out[out.length - 1].pts.push(v); out.push({ c, pts: [v] }); last = c; } else out[out.length - 1].pts.push(v); } });
    return out.filter(q => q.pts.length > 1);
  }, [R, gene]);
  return <group position={p} rotation={rot}>{g.map((q, i) => <Tube key={i} pts={q.pts} r={R * 0.05} c={q.c} seg={q.pts.length} />)}</group>;
};

const sm = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
/**
 * Chuyển động lặp có nghỉ dài ở trạng thái cuối: from → to trong khoảng [t0, t1] của chu kì,
 * giữ nguyên tới gần hết chu kì, thu nhỏ rồi hiện lại ở trạng thái đầu.
 */
export const Loop: React.FC<{ from?: V3; to?: V3; r0?: number; r1?: number; t0?: number; t1?: number; T?: number; pivot?: V3; blink?: boolean; hideFrom?: boolean; children: React.ReactNode }> = ({ from = [0, 0, 0], to = [0, 0, 0], r0 = 0, r1 = 0, t0 = 1.5, t1 = 3.5, T = 14, pivot = [0, 0, 0], blink, hideFrom, children }) => {
  const ref = useRef<THREE.Group>(null!), set = (c: number) => { const g = ref.current; if (!g) return; const u = sm(t0, t1, c), a = r0 + (r1 - r0) * u, k = Math.max(0.001, blink ? Math.min(1 - sm(T - 0.8, T - 0.45, c), 1) + sm(T - 0.4, T, c) : 1) * (hideFrom ? Math.max(0.001, sm(t0, t0 + 0.4, c)) : 1); g.rotation.z = a; g.scale.setScalar(k); g.position.set(from[0] + (to[0] - from[0]) * u + pivot[0] * k - (pivot[0] * Math.cos(a) - pivot[1] * Math.sin(a)) * k, from[1] + (to[1] - from[1]) * u + pivot[1] * k - (pivot[0] * Math.sin(a) + pivot[1] * Math.cos(a)) * k, from[2] + (to[2] - from[2]) * u); };
  useLayoutEffect(() => set(t1), []);
  useFrame(({ clock }) => set((clock.elapsedTime + T - 2) % T));
  return <group ref={ref}>{children}</group>;
};
