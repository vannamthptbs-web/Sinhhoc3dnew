import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Damp, M, Rod, Tube, Ball, organic } from '../engine';

type V3 = [number, number, number];

/* Màu trầm phân biệt nguồn gốc: mẹ đỏ gạch / cam đất, bố xanh dương đậm / tím.
   Pilot v4: chromatid DÀY, bề mặt hữu cơ (organic), thắt rõ ở tâm động,
   vân băng ngang mờ như NST thật nhuộm băng. */
export const MAT = '#c0392b';
export const PAT = '#2f5fb3';
export const MAT2 = '#d97c2b';
export const PAT2 = '#6d4fa1';

/** Một cánh tay chromatid: capsule hữu cơ + 2 vân băng ngang */
const Arm: React.FC<{ len: number; dir: 1 | -1; c: string; tip?: string; tipScale?: number; r: number; bend?: number }> =
  ({ len, dir, c, tip, tipScale = 1, r, bend = 0 }) => {
    const geo = useMemo(
      () => organic(new THREE.CapsuleGeometry(r, len * 0.52, 10, 22), r * 0.1, 3.2),
      [len, r]
    );
    return (
      <group rotation={[0, 0, bend]}>
        <mesh position={[0, dir * len * 0.3, 0]} geometry={geo}>
          <M c={c} r={0.48} />
        </mesh>
        {[0.34, 0.52].map((f, i) => (
          <mesh key={i} position={[0, dir * len * f, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[r * 0.99, r * 0.1, 8, 28]} />
            <M c={c} r={0.6} o={0.55} />
          </mesh>
        ))}
        {tip && tipScale > 0.02 && (
          <mesh position={[0, dir * len * 0.58, 0]} scale={tipScale}>
            <capsuleGeometry args={[r * 1.02, len * 0.2, 10, 22]} />
            <M c={tip} r={0.48} />
          </mesh>
        )}
      </group>
    );
  };

/** Một chromatid: vai ngắn + vai dài thắt ở tâm động; `tip` là đoạn đầu vai dài
 *  mang màu của NST tương đồng sau trao đổi chéo (chỉ đoạn đầu, không cả vai). */
export const Chromatid: React.FC<{
  to: V3;
  len: number;
  top: string;
  bottom: string;
  tip?: string;
  tipScale?: number;
  s?: number;
  tilt?: number;
  r?: number;
  /** Cánh tay quặp ngược hướng kéo (chữ V kì sau), nội suy theo t */
  bend?: number;
}> = ({ to, len, top, bottom, tip, tipScale, s = 1, tilt = 0, r = 0.135, bend = 0 }) => (
  <Damp to={to} s={s} rot={[0, 0, tilt]} exact>
    <Arm len={len * 0.82} dir={1} c={top} r={r} bend={bend} />
    <Arm len={len} dir={-1} c={bottom} tip={tip} tipScale={tipScale} r={r} bend={-bend} />
  </Damp>
);

export const Centromere: React.FC<{ to: V3; s?: number }> = ({ to, s = 1 }) => (
  <Damp to={to} s={s} exact>
    <mesh>
      <sphereGeometry args={[0.115, 28, 20]} />
      <M c="#e8c84a" e={0.35} r={0.35} />
    </mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.12, 0.028, 10, 28]} />
      <M c="#c9a227" r={0.45} />
    </mesh>
  </Damp>
);

/** Sợi nhiễm sắc dãn xoắn (kì trung gian / kì cuối): vòng DNA dày cuộn lỏng mềm */
export const Chromatin: React.FC<{ p?: V3; s?: number; colors?: string[] }> = ({ p = [0, 0, 0], s = 1, colors = [MAT, PAT, MAT2, PAT2] }) => {
  const loops = useMemo(
    () =>
      colors.map((c, k) => ({
        c,
        pts: Array.from({ length: 34 }, (_, i) => {
          const t = i / 33;
          const a = t * Math.PI * (5 + k) + k * 1.7;
          const r = 0.58 - Math.abs(t - 0.5) * 0.52;
          return [
            Math.cos(a) * r + (k % 2 ? 0.3 : -0.3),
            Math.sin(a * 1.3 + k) * 0.46 + (k < 2 ? 0.27 : -0.27),
            Math.sin(a) * r * 0.75,
          ] as V3;
        }),
      })),
    [colors]
  );
  return (
    <group position={p} scale={s}>
      {loops.map((l, i) => (
        <Tube key={i} pts={l.pts} r={0.045} c={l.c} seg={110} o={0.95} />
      ))}
    </group>
  );
};

/** Trung thể: 2 trung tử capsule vuông góc rõ + tia sao ngắn (không mạng nhện) */
export const Centrosome: React.FC<{ to: V3; s?: number }> = ({ to, s = 1 }) => (
  <Damp to={to} s={s} exact>
    <mesh>
      <capsuleGeometry args={[0.095, 0.2, 14, 24]} />
      <M c="#d96a5a" r={0.5} />
    </mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0.16, 0, 0]}>
      <capsuleGeometry args={[0.095, 0.2, 14, 24]} />
      <M c="#c45444" r={0.5} />
    </mesh>
    <Ball r={0.07} c="#f2d5c4" />
    {Array.from({ length: 8 }).map((_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return <Rod key={i} a={[0, 0, 0]} b={[Math.cos(a) * 0.34, Math.sin(a) * 0.34, (i % 2 ? 0.12 : -0.12)]} r={0.011} c="#e8a08a" o={0.8} />;
    })}
  </Damp>
);

/** Chromatid bị kéo về cực (kì sau): tâm động dẫn đầu, hai cánh tay quặp lại
 *  thành chữ V (bend tăng dần), easing smootherstep, giữ ở cực rồi lặp. */
export const AnimatedChromatid: React.FC<{
  from: V3; to: V3; len: number; top: string; bottom: string; tip?: string;
  tiltFrom?: number; tiltTo?: number; period?: number; r?: number; bend?: number;
}> = ({ from, to, len, top, bottom, tip, tiltFrom = 0, tiltTo = 0, period = 4.5, r = 0.135, bend = 0.5 }) => {
  const g = useRef<THREE.Group>(null);
  const armT = useRef<THREE.Group>(null);
  const armB = useRef<THREE.Group>(null);
  const start = useRef<number | null>(null);
  useFrame(({ clock }) => {
    const now = clock.getElapsedTime();
    if (start.current === null) start.current = now;
    const t = ((now - start.current) % period) / period;
    const u = Math.min(1, t / 0.72);
    const e = u * u * u * (u * (u * 6 - 15) + 10);
    if (!g.current) return;
    g.current.position.set(
      from[0] + (to[0] - from[0]) * e,
      from[1] + (to[1] - from[1]) * e,
      from[2] + (to[2] - from[2]) * e
    );
    g.current.rotation.z = tiltFrom + (tiltTo - tiltFrom) * e;
    // cánh tay trailing: quặp ngược hướng kéo → dáng chữ V rõ
    const dir = Math.sign(to[0] - from[0]) || 1;
    if (armT.current) armT.current.rotation.z = dir * bend * e;
    if (armB.current) armB.current.rotation.z = -dir * bend * e;
  });
  return (
    <group ref={g} position={from}>
      <group ref={armT}><Arm len={len * 0.82} dir={1} c={top} r={r} /></group>
      <group ref={armB}><Arm len={len} dir={-1} c={bottom} tip={tip} r={r} /></group>
      <Ball r={0.115} c="#e8c84a" />
    </group>
  );
};
