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

export const MAT = '#ef4444';
export const PAT = '#3b82f6';
export const MAT2 = '#f97316';
export const PAT2 = '#8b5cf6';
