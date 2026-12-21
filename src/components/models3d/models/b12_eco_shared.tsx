import React from 'react';
import { Ball, Tube, Rod, Bob } from '../engine';
import { OrgBall, V3 } from './b11_shared';

/** Helper sinh thái Sinh 12 cụm D: khối bo tròn mềm, màu tươi, không hộp thô. */
export const Ground: React.FC<{ c?: string; y?: number; w?: number }> = ({ c = '#86efac', y = -2.45, w = 4.35 }) => (
  <OrgBall p={[0, y, -0.35]} r={1} c={c} o={0.6} s={[w, 0.5, 1.45]} amp={0.012} />
);

export const Tree: React.FC<{ p: V3; s?: number; leaf?: string; trunk?: string }> = ({ p, s = 1, leaf = '#16a34a', trunk = '#92400e' }) => (
  <group position={p} scale={s}>
    <Tube pts={[[0, -1.25, 0], [0.08, -0.35, 0.02], [0, 0.55, 0]]} r={0.13} c={trunk} seg={24} />
    <Tube pts={[[0.02, 0.05, 0], [-0.62, 0.62, 0.05]]} r={0.08} c={trunk} seg={18} />
    <Tube pts={[[0.04, 0.25, 0], [0.66, 0.8, 0.02]]} r={0.08} c={trunk} seg={18} />
    <OrgBall p={[0, 1.25, 0]} r={0.85} c={leaf} s={[1.15, 0.92, 0.85]} amp={0.045} />
    <OrgBall p={[-0.68, 0.82, 0.12]} r={0.55} c="#22c55e" amp={0.045} />
    <OrgBall p={[0.7, 0.95, 0.08]} r={0.58} c="#15803d" amp={0.045} />
    {[[-0.45, 1.35], [0.3, 1.62], [0.68, 1.05]].map(([x, y], i) => <Ball key={i} p={[x, y, 0.62]} r={0.1} c="#ef4444" />)}
  </group>
);

export const Pine: React.FC<{ p: V3; s?: number; c?: string }> = ({ p, s = 1, c = '#15803d' }) => (
  <group position={p} scale={s}>
    <Tube pts={[[0, -1.2, 0], [0, 0.2, 0]]} r={0.11} c="#78350f" seg={16} />
    {[[-0.55, 0.95], [-0.05, 0.78], [0.45, 0.58], [0.9, 0.4]].map(([y, r], i) => (
      <OrgBall key={i} p={[0, y, 0]} r={r} c={i % 2 ? '#16a34a' : c} s={[1.25, 0.55, 0.9]} amp={0.03} />
    ))}
  </group>
);

export const Grass: React.FC<{ p: V3; s?: number; c?: string }> = ({ p, s = 1, c = '#16a34a' }) => (
  <group position={p} scale={s}>
    {[-0.35, -0.15, 0.05, 0.25, 0.42].map((x, i) => (
      <Tube key={i} pts={[[x, -0.55, 0], [x + (i - 2) * 0.06, 0, 0.05], [x + (i - 2) * 0.16, 0.55 - Math.abs(i - 2) * 0.08, 0]]} r={0.055} c={i % 2 ? '#22c55e' : c} seg={24} />
    ))}
    <OrgBall p={[0, -0.62, 0]} r={0.42} c="#65a30d" s={[1.5, 0.45, 0.9]} />
  </group>
);

export const Flower: React.FC<{ p: V3; s?: number; c?: string }> = ({ p, s = 1, c = '#db2777' }) => (
  <group position={p} scale={s}>
    <Tube pts={[[0, -0.7, 0], [0.06, -0.1, 0.03], [0, 0.35, 0]]} r={0.05} c="#15803d" seg={20} />
    <OrgBall p={[-0.28, -0.25, 0.08]} r={0.24} c="#22c55e" s={[1.25, 0.45, 0.6]} rot={[0, 0, 0.45]} />
    {Array.from({ length: 6 }).map((_, i) => {
      const a = (i / 6) * Math.PI * 2;
      return <OrgBall key={i} p={[Math.cos(a) * 0.3, 0.5 + Math.sin(a) * 0.3, 0.08]} r={0.2} c={c} s={[1, 0.75, 0.55]} rot={[0, 0, a]} amp={0.02} />;
    })}
    <Ball p={[0, 0.5, 0.2]} r={0.17} c="#f59e0b" />
  </group>
);

export const Animal: React.FC<{ p: V3; c: string; belly?: string; s?: number; ears?: boolean; tail?: string; flip?: boolean; mark?: string }> =
  ({ p, c, belly = '#fef3c7', s = 1, ears, tail, flip, mark }) => (
    <group position={p} scale={[s * (flip ? -1 : 1), s, s]}>
      <OrgBall r={0.42} c={c} s={[1.35, 0.85, 0.8]} amp={0.025} />
      <OrgBall p={[0.18, -0.18, 0.24]} r={0.3} c={belly} s={[1.2, 0.7, 0.55]} />
      <OrgBall p={[0.62, 0.28, 0.08]} r={0.3} c={c} amp={0.025} />
      <Ball p={[0.78, 0.38, 0.3]} r={0.055} c="#1e293b" />
      <Ball p={[0.88, 0.18, 0.18]} r={0.07} c="#fda4af" />
      {ears && (<>
        <OrgBall p={[0.5, 0.82, 0.05]} r={0.13} c={c} s={[0.55, 1.9, 0.55]} rot={[0, 0, -0.18]} />
        <OrgBall p={[0.72, 0.82, -0.05]} r={0.13} c={c} s={[0.55, 1.9, 0.55]} rot={[0, 0, 0.15]} />
        <OrgBall p={[0.52, 0.82, 0.12]} r={0.07} c="#fda4af" s={[0.45, 1.7, 0.3]} rot={[0, 0, -0.18]} />
      </>)}
      {tail && <Tube pts={[[-0.55, 0.05, 0], [-0.95, 0.3, 0.05], [-1.1, 0.62, 0]]} r={0.11} c={tail} seg={24} />}
      {mark && <Ball p={[0.05, 0.08, 0.42]} r={0.16} c={mark} />}
      {[[-0.32, -0.42], [0.32, -0.42]].map(([x, y], i) => (
        <OrgBall key={i} p={[x, y, 0.18]} r={0.15} c={c} s={[0.8, 0.55, 0.8]} />
      ))}
    </group>
  );

export const Bird: React.FC<{ p: V3; s?: number; c?: string; flip?: boolean }> = ({ p, s = 1, c = '#0284c7', flip }) => (
  <Bob amp={0.07} speed={1.1}>
    <group position={p} scale={[flip ? -s : s, s, s]}>
      <OrgBall r={0.42} c={c} s={[1.3, 0.9, 0.82]} amp={0.02} />
      <OrgBall p={[0.15, -0.18, 0.24]} r={0.28} c="#fef9c3" s={[1.15, 0.65, 0.5]} />
      <Ball p={[0.55, 0.32, 0.1]} r={0.29} c={c} />
      <Ball p={[0.68, 0.42, 0.32]} r={0.055} c="#0f172a" />
      <Tube pts={[[0.8, 0.28, 0.16], [1.12, 0.16, 0.16]]} r={0.08} c="#f59e0b" seg={14} />
      <OrgBall p={[-0.08, 0.12, 0.36]} r={0.36} c="#38bdf8" s={[1.3, 0.5, 0.26]} rot={[0, 0, -0.4]} amp={0.02} />
      <OrgBall p={[-0.68, 0.18, 0]} r={0.3} c="#0369a1" s={[1.25, 0.36, 0.52]} rot={[0, 0, 0.45]} amp={0.02} />
    </group>
  </Bob>
);

export const Fish: React.FC<{ p: V3; s?: number; c?: string; flip?: boolean }> = ({ p, s = 1, c = '#f59e0b', flip }) => (
  <Bob amp={0.06} speed={1.4}>
    <group position={p} scale={[flip ? -s : s, s, s]}>
      <OrgBall r={0.42} c={c} s={[1.55, 0.78, 0.55]} amp={0.02} />
      <OrgBall p={[-0.72, 0, 0]} r={0.34} c="#ea580c" s={[0.55, 1.15, 0.3]} amp={0.02} />
      <Ball p={[0.42, 0.14, 0.24]} r={0.06} c="#0f172a" />
      <OrgBall p={[0.02, -0.3, 0.12]} r={0.22} c="#fbbf24" s={[1.1, 0.45, 0.4]} rot={[0, 0, -0.5]} />
      {[0.18, -0.08, -0.34].map((x, i) => <Tube key={i} pts={[[x, 0.3, 0.22], [x - 0.08, 0, 0.26], [x, -0.3, 0.22]]} r={0.035} c="#fff7ed" seg={16} />)}
    </group>
  </Bob>
);

export const Bee: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <Bob amp={0.09} speed={2.2}>
    <group position={p} scale={s}>
      <OrgBall r={0.3} c="#facc15" s={[1.35, 0.9, 0.85]} amp={0.015} />
      {[-0.18, 0.08].map((x, i) => <OrgBall key={i} p={[x, 0, 0.16]} r={0.24} c="#1e293b" s={[0.42, 1.05, 0.75]} />)}
      <Ball p={[0.42, 0.1, 0.18]} r={0.05} c="#0f172a" />
      <OrgBall p={[-0.05, 0.42, 0.05]} r={0.28} c="#bae6fd" o={0.65} s={[1.25, 0.35, 0.7]} rot={[0, 0, 0.5]} />
      <OrgBall p={[0.22, 0.4, -0.08]} r={0.24} c="#e0f2fe" o={0.6} s={[1.15, 0.32, 0.65]} rot={[0, 0, -0.35]} />
    </group>
  </Bob>
);

export const Mushroom: React.FC<{ p: V3; s?: number; c?: string }> = ({ p, s = 1, c = '#dc2626' }) => (
  <group position={p} scale={s}>
    <OrgBall p={[0, -0.25, 0]} r={0.2} c="#fef3c7" s={[0.75, 1.25, 0.75]} />
    <OrgBall p={[0, 0.12, 0]} r={0.42} c={c} s={[1.25, 0.62, 1.05]} amp={0.02} />
    {[[-0.25, 0.3], [0.1, 0.38], [0.32, 0.26]].map(([x, y], i) => <Ball key={i} p={[x, y, 0.3]} r={0.07} c="#ffffff" />)}
  </group>
);

export const Cloud: React.FC<{ p: V3; s?: number; c?: string }> = ({ p, s = 1, c = '#f8fafc' }) => (
  <Bob amp={0.05} speed={0.7}>
    <group position={p} scale={s}>
      <OrgBall r={0.48} c={c} s={[1.45, 0.72, 0.85]} amp={0.02} />
      <OrgBall p={[-0.55, -0.08, 0.08]} r={0.36} c={c} amp={0.02} />
      <OrgBall p={[0.58, -0.05, 0.05]} r={0.4} c="#e2e8f0" amp={0.02} />
      <OrgBall p={[0.05, 0.3, 0]} r={0.42} c="#ffffff" amp={0.02} />
    </group>
  </Bob>
);

export const Rain: React.FC<{ p: V3; n?: number }> = ({ p, n = 7 }) => (
  <group position={p}>
    {Array.from({ length: n }).map((_, i) => (
      <Rod key={i} a={[-0.9 + i * 0.3, 0, 0.25]} b={[-1.02 + i * 0.3, -0.55, 0.25]} r={0.032} c="#0284c7" />
    ))}
  </group>
);

export const Rock: React.FC<{ p: V3; s?: number; c?: string }> = ({ p, s = 1, c = '#a8a29e' }) => (
  <group position={p} scale={s}>
    <OrgBall r={0.62} c={c} s={[1.35, 0.82, 0.9]} amp={0.07} />
    <OrgBall p={[0.55, -0.28, 0.15]} r={0.4} c="#d6d3d1" amp={0.06} />
    <OrgBall p={[-0.5, 0.3, 0.2]} r={0.3} c="#84cc16" o={0.85} s={[1.2, 0.4, 0.8]} amp={0.04} />
  </group>
);

export const Cactus: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <OrgBall p={[0, 0.15, 0]} r={0.42} c="#15803d" s={[0.72, 1.85, 0.72]} amp={0.02} />
    <Tube pts={[[-0.28, 0.25, 0], [-0.72, 0.3, 0.05], [-0.72, 0.85, 0.05]]} r={0.15} c="#16a34a" seg={24} />
    <Tube pts={[[0.28, -0.05, 0], [0.68, 0, 0.05], [0.68, 0.5, 0.05]]} r={0.14} c="#22c55e" seg={24} />
    <Ball p={[0, 1.02, 0.2]} r={0.14} c="#db2777" />
  </group>
);

/** Khung ô mẫu quadrat: dây bo góc mềm + cọc */
export const Quadrat: React.FC<{ p: V3; w?: number; h?: number; c?: string }> = ({ p, w = 2.6, h = 1.7, c = '#db2777' }) => (
  <group position={p}>
    <Tube pts={[[-w / 2, -h / 2, 0.55], [w / 2, -h / 2, 0.55], [w / 2, h / 2, 0.55], [-w / 2, h / 2, 0.55]]} r={0.045} c={c} closed seg={72} />
    {[[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([x, y], i) => (
      <Ball key={i} p={[x, y, 0.6]} r={0.11} c="#f59e0b" />
    ))}
  </group>
);

/** Cột biểu đồ bo tròn */
export const Bar: React.FC<{ p: V3; h: number; c: string; w?: number }> = ({ p, h, c, w = 0.42 }) => (
  <group position={p}>
    <OrgBall p={[0, h / 2, 0]} r={0.5} c={c} s={[w, h, 0.55]} amp={0.012} />
  </group>
);

/** Đường cong tăng trưởng J/S bằng ống mềm + trục */
export const GrowthCurve: React.FC<{ p: V3; kind: 'J' | 'S' }> = ({ p, kind }) => {
  const pts: V3[] = kind === 'J'
    ? [[-1.5, -1.25, 0.45], [-0.7, -1.18, 0.45], [0, -0.95, 0.45], [0.65, -0.35, 0.45], [1.15, 0.65, 0.45], [1.45, 1.65, 0.45]]
    : [[-1.5, -1.25, 0.45], [-0.8, -1.15, 0.45], [-0.1, -0.55, 0.45], [0.45, 0.45, 0.45], [0.95, 1.05, 0.45], [1.5, 1.18, 0.45]];
  return (
    <group position={p}>
      <Rod a={[-1.65, -1.35, 0.4]} b={[1.7, -1.35, 0.4]} r={0.04} c="#475569" />
      <Rod a={[-1.65, -1.35, 0.4]} b={[-1.65, 1.8, 0.4]} r={0.04} c="#475569" />
      <Tube pts={pts} r={0.075} c={kind === 'J' ? '#db2777' : '#0284c7'} seg={72} />
      {pts.map((q, i) => <Ball key={i} p={q} r={0.11} c="#f59e0b" />)}
      {kind === 'S' && <Rod a={[-1.65, 1.18, 0.38]} b={[1.7, 1.18, 0.38]} r={0.032} c="#16a34a" />}
    </group>
  );
};

export const stageScale = (kfFn: (t: number, vals: number[]) => number, t: number, i: number, n = 4) =>
  Math.max(0.001, kfFn(t, Array.from({ length: n }, (_, j) => (j === i ? 1 : 0.001))));
