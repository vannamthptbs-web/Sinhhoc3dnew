import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { M, Ball, Rod, Tube, Flow, Part } from '../engine';

export type V3 = [number, number, number];

/** Khối bo tròn mềm, bề mặt hữu cơ (không hộp/đa giác thô) */
/* Cache geometry dùng chung (đợt 3, chữa khựng GĐ4 b11_m04): cùng (r, amp)
 * dùng chung MỘT lưới cho mọi cá thể + mọi bản giai đoạn dựng sẵn — trước đây
 * mỗi OrgBall tự tạo SphereGeometry 44×32 riêng (b11_m04: ~103 cá thể/bản ×
 * 4 bản StageCopy), lần đầu hiện giai đoạn phải upload hàng chục buffer mới
 * trong một khung hình. Giảm seg 44×32 → 30×22: sóng hữu cơ amp tần số thấp,
 * pháp tuyến mượt nên hình không đổi đáng kể, đỉnh giảm ~52%. */
const _orgBallCache = new Map<string, THREE.BufferGeometry>();
function orgBallGeometry(r: number, amp: number): THREE.BufferGeometry {
  const key = `${r}|${amp}`;
  const hit = _orgBallCache.get(key);
  if (hit) return hit;
  const g = new THREE.SphereGeometry(r, 30, 22);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const d = amp * r * (Math.sin(v.x * 4.4 + v.y * 2.6) * 0.55 + Math.sin(v.y * 6 - v.z * 3.4) * 0.3 + Math.sin(v.z * 8 + v.x * 2) * 0.15);
    v.addScaledVector(v.clone().normalize(), d);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  _orgBallCache.set(key, g);
  return g;
}

export const OrgBall: React.FC<{ p?: V3; r?: number; c: string; o?: number; s?: V3; rot?: V3; amp?: number; rough?: number }> =
  ({ p = [0, 0, 0], r = 0.4, c, o, s, rot, amp = 0.03, rough }) => {
    const geo = useMemo(() => orgBallGeometry(r, amp), [r, amp]);
    return (
      <mesh position={p} scale={s} rotation={rot} geometry={geo}>
        <M c={c} o={o} r={rough ?? 0.55} side={o !== undefined && o < 0.9 ? THREE.DoubleSide : undefined} />
      </mesh>
    );
  };

/* Cache + giảm seg vỏ cắt mở (đợt 3): lathe 72 → 48, profile 44 → 32 */
const _cutShellCache = new Map<string, THREE.BufferGeometry>();
function cutShellGeometry(len: number, rad: number, wedge: number): THREE.BufferGeometry {
  const key = `${len}|${rad}|${wedge}`;
  const hit = _cutShellCache.get(key);
  if (hit) return hit;
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 32; i++) {
    const u = -1 + (i / 32) * 2;
    const r = rad * Math.sqrt(Math.max(0.0004, 1 - u * u)) * (1 + 0.03 * Math.sin(u * 3));
    pts.push(new THREE.Vector2(Math.max(0.02, r), u * len));
  }
  const g = new THREE.LatheGeometry(pts, 48, wedge / 2, Math.PI * 2 - wedge);
  _cutShellCache.set(key, g);
  return g;
}

/** Vỏ bào quan cắt mở hướng camera, mép cắt có viền thấy độ dày màng */
export const CutShell: React.FC<{ len?: number; rad?: number; c: string; o?: number; wedge?: number; rimC?: string }> =
  ({ len = 2.1, rad = 1.0, c, o = 0.42, wedge = 2.0, rimC }) => {
    const geo = useMemo(() => cutShellGeometry(len, rad, wedge), [len, rad, wedge]);
    const rims = useMemo(() => [wedge / 2, -wedge / 2].map(phi =>
      Array.from({ length: 25 }, (_, i) => {
        const u = -0.985 + (i / 24) * 1.97;
        const r = rad * Math.sqrt(Math.max(0.0004, 1 - u * u));
        return [r * Math.sin(phi), u * len, r * Math.cos(phi)] as V3;
      })), [len, rad, wedge]);
    return (
      <group rotation={[0, 0, Math.PI / 2]}>
        <mesh geometry={geo} raycast={() => null}>
          <M c={c} o={o} r={0.45} side={THREE.DoubleSide} />
        </mesh>
        {rims.map((pts, i) => <Tube key={i} pts={pts} r={0.04} c={rimC ?? c} seg={40} />)}
      </group>
    );
  };

/** Cụm phân tử nhỏ màu tươi: O₂ xanh dương, CO₂ đỏ–xám, ATP vàng, NADPH tím, H₂O, glucose lục giác */
export const Mol: React.FC<{ kind: 'o2' | 'co2' | 'atp' | 'nadph' | 'h2o' | 'glucose'; p?: V3; s?: number }> =
  ({ kind, p = [0, 0, 0], s = 1 }) => (
    <group position={p} scale={s}>
      {kind === 'o2' && (<><Ball p={[-0.09, 0, 0]} r={0.09} c="#0284c7" /><Ball p={[0.09, 0.03, 0]} r={0.09} c="#38bdf8" /></>)}
      {kind === 'co2' && (<><Ball p={[-0.15, 0.05, 0]} r={0.085} c="#dc2626" /><Ball r={0.095} c="#475569" /><Ball p={[0.15, -0.05, 0]} r={0.085} c="#f87171" /></>)}
      {kind === 'atp' && (<><Ball r={0.1} c="#f59e0b" /><Ball p={[0.16, 0.06, 0]} r={0.075} c="#fbbf24" /><Ball p={[-0.14, 0.08, 0.04]} r={0.07} c="#ea580c" /></>)}
      {kind === 'nadph' && (<><Ball r={0.1} c="#7c3aed" /><Ball p={[0.16, 0.05, 0]} r={0.075} c="#a78bfa" /><Ball p={[-0.13, -0.07, 0.04]} r={0.07} c="#db2777" /></>)}
      {kind === 'h2o' && (<><Ball r={0.09} c="#dc2626" /><Ball p={[-0.11, 0.08, 0]} r={0.055} c="#f8fafc" /><Ball p={[0.11, 0.08, 0]} r={0.055} c="#f8fafc" /></>)}
      {kind === 'glucose' && (
        <group rotation={[0.2, -0.3, 0]}>
          <Tube pts={Array.from({ length: 6 }, (_, i) => {
            const a = (i / 6) * Math.PI * 2 + Math.PI / 2;
            return [Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0] as V3;
          })} r={0.045} c="#f59e0b" closed seg={36} />
          {Array.from({ length: 6 }).map((_, i) => {
            const a = (i / 6) * Math.PI * 2 + Math.PI / 2;
            return <Ball key={i} p={[Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0]} r={0.09} c={i === 0 ? '#dc2626' : '#fbbf24'} />;
          })}
        </group>
      )}
    </group>
  );

/** Mặt trời + photon chảy xuống điểm đích */
export const Sun: React.FC<{ p: V3; target: V3; partId?: string }> = ({ p, target, partId }) => {
  const inner = (
    <>
      <group position={p}>
        <mesh><sphereGeometry args={[0.34, 28, 20]} /><M c="#f59e0b" e={0.75} r={0.3} /></mesh>
        <Ball r={0.5} c="#fde68a" o={0.32} seg={24} />
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return <Rod key={i} a={[Math.cos(a) * 0.44, Math.sin(a) * 0.44, 0]} b={[Math.cos(a) * 0.64, Math.sin(a) * 0.64, 0]} r={0.028} c="#f59e0b" />;
        })}
      </group>
      {[-0.5, 0, 0.5].map((dx, i) => (
        <Flow key={i}
          path={[[p[0] - 0.25 + dx * 0.4, p[1] - 0.42, 0.3], [(p[0] + target[0]) / 2 + dx, (p[1] + target[1]) / 2 + 0.35, 0.35], [target[0] + dx * 1.5, target[1] + 0.8, 0.3]]}
          n={3} c="#fbbf24" r={0.055} speed={0.5} offset={i * 0.33} />
      ))}
    </>
  );
  return partId ? <Part id={partId}>{inner}</Part> : <group>{inner}</group>;
};

/** Hạt nhỏ instanced (protein màng, ribosome…) */
export const Dots: React.FC<{ items: { p: V3; s?: number }[]; r: number; c: string; o?: number }> = ({ items, r, c, o }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  React.useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    items.forEach((it, i) => {
      const sc = it.s ?? 1;
      m.makeScale(sc, sc, sc).setPosition(...it.p);
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [items]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} frustumCulled={false}>
      <sphereGeometry args={[r, 14, 10]} />
      <M c={c} o={o} r={0.6} />
    </instancedMesh>
  );
};

export function seeded(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
