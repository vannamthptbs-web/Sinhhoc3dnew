import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Bề mặt phân tử của protein thật, cắt phẳng qua lòng kênh. Dựng từ toạ độ nguyên tử (Protein Data Bank);
 * lối đi của ion, nước, đường được nới nhẹ cho dễ thấy. Hai trạng thái: lưới biến dạng theo độ dời của nguyên tử.
 */
type V3 = [number, number, number];
interface Piece { cap: boolean; n: number; pos: Float32Array; dis: Float32Array; grp: Uint8Array; sh: Uint8Array; lum: Uint8Array; idx: Uint16Array | Uint32Array }
interface Pack { ch: string[]; st: Piece[][] }
const cache = new Map<string, Promise<Pack>>(), ready = new Map<string, Pack>();
const load = (id: string) => { let p = cache.get(id); if (!p) { p = fetch(`${import.meta.env.BASE_URL}models/mat-${id}.json`).then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then((j: { ch: string[]; st: { k: number; n: number; t: number; w: number; d: string }[][] }) => { const P: Pack = { ch: j.ch, st: j.st.map(S => S.map(a => { const b = Uint8Array.from(atob(a.d), c => c.charCodeAt(0)), n = a.n, i16 = new Int16Array(b.buffer, 0, n * 6), o = n * 12, e = o + n * 3, z = e + ((4 - (e % 4)) % 4); const f = (k: number) => { const r = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) r[i] = i16[k * n * 3 + i] / 50; return r; }; return { cap: a.k === 1, n, pos: f(0), dis: f(1), grp: b.subarray(o, o + n), sh: b.subarray(o + n, o + 2 * n), lum: b.subarray(o + 2 * n, e), idx: a.w === 4 ? new Uint32Array(b.buffer, z, a.t * 3) : new Uint16Array(b.buffer, z, a.t * 3) }; })) }; ready.set(id, P); return P; }); p.catch(() => cache.delete(id)); cache.set(id, p); } return p; };
const NO = { noCast: true, noRecv: true };
export const CutProtein: React.FC<{ id: string; c: string | Record<string, string>; p?: V3; rot?: V3; s?: number; u?: number; drive?: (T: number) => number }> = ({ id, c, p = [0, 0, 0], rot, s = 0.04, u = 0, drive }) => {
  const [P, set] = useState<Pack | null>(ready.get(id) ?? null), ck = JSON.stringify(c), g0 = useRef<THREE.Group>(null), last = useRef(-1);
  useEffect(() => { let on = true; load(id).then(v => on && set(v)).catch(e => console.warn('[mat]', id, e)); return () => { on = false; }; }, [id]);
  const G = useMemo(() => P?.st.map(S => S.map(a => { const g = new THREE.BufferGeometry(), col = new Float32Array(a.n * 3), k = new THREE.Color(), W = new THREE.Color('#fff7ea'), D = new THREE.Color('#2a2430'), cs = P.ch.map(n => new THREE.Color(typeof c === 'string' ? c : c[n] ?? '#9aa7b0')); for (let i = 0; i < a.n; i++) { k.copy(cs[a.grp[i]]); if (a.cap) k.lerp(W, 0.24); else if (a.lum[i]) k.lerp(D, 0.18); if (!a.cap) k.multiplyScalar(Math.min(1.08, a.sh[i] / 200)); col.set([k.r, k.g, k.b], i * 3); } g.setAttribute('position', new THREE.BufferAttribute(a.pos.slice(), 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(a.idx, 1)); g.computeVertexNormals(); return g; })) ?? null, [P, ck]);
  const write = (v: number) => { if (!P || !G || !g0.current) return; last.current = v; const two = P.st.length > 1, k = two && v >= 0.5 ? 1 : 0; g0.current.children.forEach((o, i) => { o.visible = i === k; }); if (!two) return; const f = k ? 1 - v : v; P.st[k].forEach((a, i) => { const A = G[k][i].attributes.position as THREE.BufferAttribute, X = A.array as Float32Array; for (let j = 0; j < X.length; j++) X[j] = a.pos[j] + a.dis[j] * f; A.needsUpdate = true; }); };
  useEffect(() => write(u), [G, u]);
  useFrame(({ clock }) => { if (!drive || !G) return; const v = Math.max(0, Math.min(1, drive(clock.elapsedTime))); if (Math.abs(v - last.current) > 0.008 || (v !== last.current && (v === 0 || v === 1))) write(v); });
  if (!G) return null;
  return <group ref={g0} position={p} rotation={rot} scale={s}>{G.map((S, k) => <group key={k} visible={k === 0}>{S.map((g, i) => <mesh key={i} geometry={g} frustumCulled={false} userData={NO}><meshPhysicalMaterial vertexColors roughness={P!.st[k][i].cap ? 0.62 : 0.42} clearcoat={P!.st[k][i].cap ? 0.1 : 0.35} clearcoatRoughness={0.4} /></mesh>)}</group>)}</group>;
};

/** Lưới một mảnh (đơn vị lặp lại của vỏ virus, gai, enzyme) đã tô màu theo nhóm, dùng cho instancing */
export const useMat = (id: string, c: string | Record<string, string>, soft = 0): THREE.BufferGeometry | null => {
  const [P, set] = useState<Pack | null>(ready.get(id) ?? null), ck = JSON.stringify(c);
  useEffect(() => { let on = true; load(id).then(v => on && set(v)).catch(e => console.warn('[mat]', id, e)); return () => { on = false; }; }, [id]);
  return useMemo(() => { if (!P) return null; const a = P.st[0][0], g = new THREE.BufferGeometry(), col = new Float32Array(a.n * 3), k = new THREE.Color(), cs = P.ch.map(n => new THREE.Color(typeof c === 'string' ? c : c[n] ?? '#9aa7b0')); for (let i = 0; i < a.n; i++) { k.copy(cs[a.grp[i]]).multiplyScalar(Math.min(1.08, a.sh[i] / 200 + soft)); col.set([k.r, k.g, k.b], i * 3); } g.setAttribute('position', new THREE.BufferAttribute(a.pos.slice(), 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(a.idx, 1)); g.computeVertexNormals(); return g; }, [P, ck, soft]);
};
