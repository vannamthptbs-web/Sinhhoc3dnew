import React from 'react';
import { Damp, M, Ring } from '../engine';

type V3 = [number, number, number];

/** Một chromatid gồm vai trên + vai dưới (để thể hiện trao đổi chéo), băng telomere và tâm động phát sáng */
export const Chromatid: React.FC<{
  to: V3;
  len: number;
  top: string;
  bottom: string;
  s?: number;
  tilt?: number;
  r?: number;
}> = ({ to, len, top, bottom, s = 1, tilt = 0, r = 0.082 }) => (
  <Damp to={to} s={s} rot={[0, 0, tilt]} speed={2.6}>
    {/* Vai ngắn (p arm) */}
    <mesh position={[0, len * 0.28, 0]}>
      <capsuleGeometry args={[r, len * 0.45, 14, 24]} />
      <M c={top} r={0.22} />
    </mesh>
    {/* Vai dài (q arm) */}
    <mesh position={[0, -len * 0.33, 0]}>
      <capsuleGeometry args={[r, len * 0.55, 14, 24]} />
      <M c={bottom} r={0.22} />
    </mesh>
    {/* Vòng băng nhiễm sắc (G-banding) tạo chiều sâu khoa học */}
    <Ring p={[0, len * 0.34, 0]} R={r * 1.02} r={0.012} c="#f8fafc" o={0.55} rot={[Math.PI / 2, 0, 0]} />
    <Ring p={[0, -len * 0.38, 0]} R={r * 1.02} r={0.012} c="#f8fafc" o={0.55} rot={[Math.PI / 2, 0, 0]} />
  </Damp>
);

export const Centromere: React.FC<{ to: V3; s?: number }> = ({ to, s = 1 }) => (
  <Damp to={to} s={s} speed={2.6}>
    <mesh>
      <sphereGeometry args={[0.088, 24, 18]} />
      <M c="#fde047" e={0.65} r={0.15} />
    </mesh>
  </Damp>
);

export const MAT = '#dc2626';
export const PAT = '#2563eb';
export const MAT2 = '#ea580c';
export const PAT2 = '#7c3aed';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Tube, Rod, Ball } from '../engine';

/** Sợi nhiễm sắc dãn xoắn (kì trung gian / kì cuối): nhiều vòng DNA mảnh cuộn lỏng, không phải NST que */
export const Chromatin: React.FC<{ p?: V3; s?: number; colors?: string[] }> = ({ p = [0, 0, 0], s = 1, colors = [MAT, PAT, MAT2, PAT2] }) => {
  const loops = useMemo(
    () =>
      colors.map((c, k) => ({
        c,
        pts: Array.from({ length: 26 }, (_, i) => {
          const t = i / 25;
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
        <Tube key={i} pts={l.pts} r={0.028} c={l.c} seg={72} />
      ))}
    </group>
  );
};

/** Trung thể: 2 trung tử vuông góc + tia sao (aster) */
export const Centrosome: React.FC<{ to: V3; s?: number }> = ({ to, s = 1 }) => (
  <Damp to={to} s={s} speed={2.6}>
    <mesh>
      <cylinderGeometry args={[0.075, 0.075, 0.26, 10]} />
      <M c="#fb7185" />
    </mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0.13, 0, 0]}>
      <cylinderGeometry args={[0.075, 0.075, 0.26, 10]} />
      <M c="#f43f5e" />
    </mesh>
    {Array.from({ length: 8 }).map((_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return <Rod key={i} a={[0, 0, 0]} b={[Math.cos(a) * 0.34, Math.sin(a) * 0.34, (i % 2 ? 0.12 : -0.12)]} r={0.008} c="#fda4af" o={0.7} />;
    })}
  </Damp>
);

/** Chromatid chuyển động lặp: từ vị trí from tới to (kì sau bị kéo về cực), nghiêng dần thành hình chữ V */
export const AnimatedChromatid: React.FC<{
  from: V3; to: V3; len: number; top: string; bottom: string;
  tiltFrom?: number; tiltTo?: number; period?: number; r?: number;
}> = ({ from, to, len, top, bottom, tiltFrom = 0, tiltTo = 0, period = 4.5, r = 0.085 }) => {
  const g = useRef<THREE.Group>(null);
  const start = useRef<number | null>(null);
  useFrame(({ clock }) => {
    const now = clock.getElapsedTime();
    if (start.current === null) start.current = now;
    const t = ((now - start.current) % period) / period;
    const u = t < 0.75 ? (t / 0.75) : 1; // kéo 75% chu trình, giữ ở cực 25%
    const e = u * u * (3 - 2 * u);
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
      <mesh position={[0, len * 0.28, 0]}>
        <capsuleGeometry args={[r, len * 0.45, 14, 24]} />
        <M c={top} r={0.22} />
      </mesh>
      <mesh position={[0, -len * 0.33, 0]}>
        <capsuleGeometry args={[r, len * 0.55, 14, 24]} />
        <M c={bottom} r={0.22} />
      </mesh>
      <Ball r={0.09} c="#fde047" />
    </group>
  );
};
