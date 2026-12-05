import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Damp, M, Rod, Tube, Ball } from '../engine';

type V3 = [number, number, number];

/* Màu pastel mềm theo hình tham chiếu visualize: mẹ đỏ san hô / cam đào,
   bố xanh dương / tím oải hương — vẫn phân biệt rõ nguồn gốc. */
export const MAT = '#d63a31';
export const PAT = '#3f74d6';
export const MAT2 = '#e07f2e';
export const PAT2 = '#7e5cc9';

/** Một chromatid mềm bo tròn: vai ngắn + vai dài; `tip` là đoạn đầu vai dài
 *  mang màu của NST tương đồng sau trao đổi chéo (chỉ đoạn đầu, không cả vai). */
export const Chromatid: React.FC<{
  to: V3;
  len: number;
  top: string;
  bottom: string;
  tip?: string;
  s?: number;
  tilt?: number;
  r?: number;
}> = ({ to, len, top, bottom, tip, s = 1, tilt = 0, r = 0.095 }) => (
  <Damp to={to} s={s} rot={[0, 0, tilt]} speed={2.6}>
    <mesh position={[0, len * 0.27, 0]}>
      <capsuleGeometry args={[r, len * 0.44, 16, 28]} />
      <M c={top} r={0.42} />
    </mesh>
    <mesh position={[0, -len * 0.3, 0]}>
      <capsuleGeometry args={[r, len * 0.48, 16, 28]} />
      <M c={bottom} r={0.42} />
    </mesh>
    {tip && (
      <mesh position={[0, -len * 0.56, 0]}>
        <capsuleGeometry args={[r * 1.01, len * 0.16, 16, 28]} />
        <M c={tip} r={0.42} />
      </mesh>
    )}
  </Damp>
);

export const Centromere: React.FC<{ to: V3; s?: number }> = ({ to, s = 1 }) => (
  <Damp to={to} s={s} speed={2.6}>
    <mesh>
      <sphereGeometry args={[0.095, 28, 20]} />
      <M c="#f7d774" e={0.5} r={0.3} />
    </mesh>
  </Damp>
);

/** Sợi nhiễm sắc dãn xoắn (kì trung gian / kì cuối): vòng DNA mảnh cuộn lỏng mềm */
export const Chromatin: React.FC<{ p?: V3; s?: number; colors?: string[] }> = ({ p = [0, 0, 0], s = 1, colors = [MAT, PAT, MAT2, PAT2] }) => {
  const loops = useMemo(
    () =>
      colors.map((c, k) => ({
        c,
        pts: Array.from({ length: 30 }, (_, i) => {
          const t = i / 29;
          const a = t * Math.PI * (5 + k) + k * 1.7;
          const r = 0.55 - Math.abs(t - 0.5) * 0.5;
          return [
            Math.cos(a) * r + (k % 2 ? 0.28 : -0.28),
            Math.sin(a * 1.3 + k) * 0.42 + (k < 2 ? 0.25 : -0.25),
            Math.sin(a) * r * 0.7,
          ] as V3;
        }),
      })),
    [colors]
  );
  return (
    <group position={p} scale={s}>
      {loops.map((l, i) => (
        <Tube key={i} pts={l.pts} r={0.032} c={l.c} seg={96} o={0.92} />
      ))}
    </group>
  );
};

/** Trung thể: 2 trung tử capsule vuông góc màu hồng đào + tia sao mảnh */
export const Centrosome: React.FC<{ to: V3; s?: number }> = ({ to, s = 1 }) => (
  <Damp to={to} s={s} speed={2.6}>
    <mesh>
      <capsuleGeometry args={[0.075, 0.16, 12, 20]} />
      <M c="#fb9a8a" r={0.4} />
    </mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0.13, 0, 0]}>
      <capsuleGeometry args={[0.075, 0.16, 12, 20]} />
      <M c="#f77f6e" r={0.4} />
    </mesh>
    <Ball r={0.05} c="#fde8d8" />
    {Array.from({ length: 10 }).map((_, i) => {
      const a = (i / 10) * Math.PI * 2;
      return <Rod key={i} a={[0, 0, 0]} b={[Math.cos(a) * 0.36, Math.sin(a) * 0.36, (i % 2 ? 0.13 : -0.13)]} r={0.007} c="#fbc4b2" o={0.75} />;
    })}
  </Damp>
);

/** Chromatid bị kéo về cực (kì sau): easing smootherstep, nghiêng dần thành chữ V,
 *  giữ ở cực cuối chu trình rồi lặp — chuyển động mượt không giật. */
export const AnimatedChromatid: React.FC<{
  from: V3; to: V3; len: number; top: string; bottom: string; tip?: string;
  tiltFrom?: number; tiltTo?: number; period?: number; r?: number;
}> = ({ from, to, len, top, bottom, tip, tiltFrom = 0, tiltTo = 0, period = 4.5, r = 0.095 }) => {
  const g = useRef<THREE.Group>(null);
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
  });
  return (
    <group ref={g} position={from}>
      <mesh position={[0, len * 0.27, 0]}>
        <capsuleGeometry args={[r, len * 0.44, 16, 28]} />
        <M c={top} r={0.42} />
      </mesh>
      <mesh position={[0, -len * 0.3, 0]}>
        <capsuleGeometry args={[r, len * 0.48, 16, 28]} />
        <M c={bottom} r={0.42} />
      </mesh>
      {tip && (
        <mesh position={[0, -len * 0.56, 0]}>
          <capsuleGeometry args={[r * 1.01, len * 0.16, 16, 28]} />
          <M c={tip} r={0.42} />
        </mesh>
      )}
      <Ball r={0.095} c="#f7d774" />
    </group>
  );
};
