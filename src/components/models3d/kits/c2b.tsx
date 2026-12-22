import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Part } from '../engine';
import { Loft, Membrane, OrganGLB, OrganPartStyle, Strands, TissueBlob, V3 } from './organ';
import { ProteinBlob } from './micro';

/* Kit cụm 2 – thần kinh (b11_bai17, dùng lại cho bai14):
   não Allen + tuỷ sống HRA (CC BY 4.0, neuro.glb.b64), neuron thật,
   sợi trục có bao myelin/eo Ranvier, synapse, da cắt lớp có thụ thể,
   tuỷ sống cắt ngang cho cung phản xạ, cơ vân. Không khối trứng/bi trơn:
   mọi thân vật là loft/màng/khối mô nhiễu; cầu nhỏ chỉ là ion/túi synapse. */

function neuroPart(name: string): OrganPartStyle {
  const n = name.toLowerCase();
  if (n.includes('white_matter')) return { id: null, c: '#e8dcc8', hide: true };
  if (n.includes('spinal')) return { id: 'centre', c: '#e6d3ae', rough: 0.55, noiseScale: 90 };
  if (n.includes('cerebell')) return { id: 'brain', c: '#c98d84', rough: 0.58, noiseScale: 140 };
  if (n.includes('thalamus') || n.includes('hypothalamus') || n.includes('caudate') || n.includes('putamen') || n.includes('pallidum') || n.includes('amygdala') || n.includes('hippocamp'))
    return { id: 'brain', c: '#b97a72', rough: 0.6, noiseScale: 120 };
  if (n.includes('pons') || n.includes('medulla') || n.includes('midbrain') || n.includes('tegmentum'))
    return { id: 'brain', c: '#d9b8a3', rough: 0.58, noiseScale: 110 };
  return { id: 'brain', c: '#d69a90', rough: 0.62, noiseScale: 160 };
}

/** Não Allen (656k → ~20k tam giác) + tuỷ sống HRA, cắt hộp theo vùng */
export const BrainSpinalGLB: React.FC<{
  p?: V3; s?: number; region?: 'brain' | 'spinal' | 'both'; rot?: V3;
}> = ({ p = [0, 0, 0], s = 1, region = 'both', rot }) => {
  const crop = region === 'brain'
    ? { min: [-0.09, 0.735, -0.1] as V3, max: [0.09, 0.92, 0.1] as V3 }
    : region === 'spinal'
      ? { min: [-0.05, 0.52, -0.1] as V3, max: [0.05, 0.77, 0.05] as V3 }
      : undefined;
  const center: V3 = region === 'brain' ? [0, 0.83, 0] : region === 'spinal' ? [-0.003, 0.645, -0.04] : [0, 0.62, -0.01];
  const scale = (region === 'both' ? 7.6 : 15.5) * s;
  return (
    <OrganGLB url="models/neuro.glb.b64" mapPart={neuroPart} center={center}
      scale={scale} offset={p} rotation={rot} cropBox={crop} />
  );
};

/* Hạt nhỏ instanced: ion / túi synapse / chất dẫn truyền (audit cho phép) */
export const MicroDots: React.FC<{ items: { p: V3; s?: number; c: string }[]; r?: number }> = ({ items, r = 0.07 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(r, 12, 9); // audit-allow: ion/túi synapse nhỏ instanced
    const pos = g.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const d = v.clone().normalize();
      v.multiplyScalar(1 + 0.14 * Math.sin(d.x * 7 + d.y * 5) * Math.sin(d.z * 6));
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
  }, [r]);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4(); const q = new THREE.Quaternion();
    const col = new THREE.Color();
    items.forEach((it, i) => {
      m.compose(new THREE.Vector3(...it.p), q, new THREE.Vector3(it.s ?? 1, (it.s ?? 1) * 0.88, it.s ?? 1));
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, col.set(it.c));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [items]);
  return (
    <instancedMesh ref={ref} args={[geo, undefined, items.length]} frustumCulled={false}>
      <meshPhysicalMaterial roughness={0.42} clearcoat={0.5} />
    </instancedMesh>
  );
};

const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

/** Nhánh cây sợi nhánh/sợi trục: loft thuôn phân nhánh 2 cấp, có gai nhỏ */
const Branch: React.FC<{ a: V3; b: V3; r: number; c: string; seed: number; depth?: number }> =
  ({ a, b, r, c, seed, depth = 0 }) => {
    const rnd = seeded(seed);
    const mid: V3 = [(a[0] + b[0]) / 2 + (rnd() - 0.5) * 0.22, (a[1] + b[1]) / 2 + (rnd() - 0.5) * 0.22, (a[2] + b[2]) / 2 + (rnd() - 0.5) * 0.14];
    const kids = depth < 2 ? [0, 1].map(k => {
      const ang = (k ? 1 : -1) * (0.45 + rnd() * 0.35);
      const dir: V3 = [b[0] - mid[0], b[1] - mid[1], b[2] - mid[2]];
      const len = Math.hypot(...dir) * (0.62 + rnd() * 0.2);
      const base = Math.atan2(dir[1], dir[0]) + ang;
      return { a: b, b: [b[0] + Math.cos(base) * len, b[1] + Math.sin(base) * len, b[2] + (rnd() - 0.5) * 0.2] as V3 };
    }) : [];
    return (
      <group>
        <Loft pts={[a, mid, b]} radii={[r, r * 0.78, r * 0.55]} c={c} rough={0.5} seg={26} radial={10} noise={0.07} seed={seed} />
        {kids.map((k, i) => <Branch key={i} {...k} r={r * 0.58} c={c} seed={seed + 17 + i * 31} depth={depth + 1} />)}
      </group>
    );
  };

/** Đoạn bao myelin: nhiều lớp màng quấn (loft gợn vòng + mép xoắn), chừa eo */
export const MyelinSeg: React.FC<{ x0: number; x1: number; y?: number; r?: number; seed?: number }> =
  ({ x0, x1, y = 0, r = 0.42, seed = 5 }) => (
    <group>
      <Loft pts={[[x0, y, 0], [(x0 + x1) / 2, y + 0.015, 0], [x1, y, 0]]}
        radii={[r * 0.82, r, r * 0.82]} c="#e9d9ae" rough={0.46} seg={42} radial={22}
        noise={0.035} seed={seed} ridge={[0.055, 9]} stripe={0.5} />
      {/* nhân tế bào Schwann ép ngoài bao */}
      <TissueBlob p={[(x0 + x1) / 2 + 0.12, y + r * 0.92, 0.1]} r={r * 0.34} c="#c9a86a" s={[1.5, 0.62, 0.9]} seed={seed + 3} />
    </group>
  );

/** Neuron hoàn chỉnh: thân có nhân/hạch nhân, sợi nhánh, trục myelin, cúc */
export const NeuronReal: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <Part id="dendrite">
      {[[-1.55, 1.05], [-1.75, 0.25], [-1.6, -0.65], [-1.15, -1.3], [-0.85, 1.45]].map(([x, y], i) => (
        <Branch key={i} a={[-0.35, 0.05, 0]} b={[x, y, (i % 2 ? 0.14 : -0.1)]} r={0.085} c="#d98a4b" seed={40 + i * 13} />
      ))}
    </Part>
    <Part id="soma">
      <TissueBlob p={[0, 0.05, 0]} r={0.72} c="#e0a458" s={[1.05, 1.12, 0.86]} seed={7} rough={0.5} />
      <ProteinBlob p={[0.02, 0.1, 0.34]} r={0.34} c="#9a5a2e" c2="#c07a3e" seed={11} amp={0.2} />
      <ProteinBlob p={[0.02, 0.1, 0.58]} r={0.15} c="#6e3d1c" seed={12} amp={0.24} />
      {/* lưới nội chất hạt quanh nhân */}
      {[[-0.42, -0.34], [0.44, -0.3], [-0.4, 0.48], [0.42, 0.5]].map(([x, y], i) => (
        <Membrane key={i} origin={[x, y, 0.42]} axisU={[1, 0.3, 0]} axisV={[0.2, 1, 0]}
          width={0.42} length={0.3} c="#b97a3e" o={0.9} curl={0.1} seed={20 + i} />
      ))}
    </Part>
    {/* gò sợi trục + đoạn đầu không myelin */}
    <Part id="axon">
      <Loft pts={[[0.55, 0.05, 0], [1.0, 0.06, 0], [1.45, 0.06, 0]]} radii={[0.3, 0.17, 0.15]}
        c="#e8c268" rough={0.48} seg={30} radial={14} noise={0.05} seed={9} />
      <Loft pts={[[1.35, 0.06, 0], [2.6, 0.06, 0], [3.9, 0.06, 0]]} radii={[0.15, 0.15, 0.14]}
        c="#e8c268" rough={0.48} seg={40} radial={14} noise={0.04} seed={10} />
    </Part>
    <Part id="myelin">
      <MyelinSeg x0={1.5} x1={2.35} y={0.06} r={0.34} seed={21} />
      <MyelinSeg x0={2.55} x1={3.4} y={0.06} r={0.34} seed={22} />
    </Part>
    <Part id="ranvier">
      <Loft pts={[[2.36, 0.06, 0], [2.45, 0.06, 0], [2.54, 0.06, 0]]} radii={[0.17, 0.19, 0.17]}
        c="#b45309" rough={0.42} seg={14} radial={14} noise={0.1} seed={23} />
    </Part>
    <Part id="terminal">
      {[[4.55, 0.85], [4.8, 0.1], [4.5, -0.7]].map(([x, y], i) => (
        <group key={i}>
          <Branch a={[3.9, 0.06, 0]} b={[x, y, 0.08]} r={0.07} c="#e8c268" seed={80 + i * 19} depth={1} />
          <TissueBlob p={[x + 0.18, y, 0.1]} r={0.21} c="#c94f5e" s={[1.2, 0.92, 0.85]} seed={90 + i} />
        </group>
      ))}
    </Part>
  </group>
);

/** Sợi trục phóng đại: màng, kênh ion chỉ ở eo Ranvier */
export const AxonCloseup: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => {
  const nodes = [-2.2, 0, 2.2];
  return (
    <group position={p} scale={s}>
      <Part id="axon">
        <Loft pts={[[-3.6, 0, 0], [0, 0.02, 0], [3.6, 0, 0]]} radii={[0.34, 0.36, 0.34]}
          c="#e8c268" rough={0.46} seg={56} radial={20} noise={0.045} seed={31} />
        {/* sợi thần kinh đệm trong lòng trục */}
        <Strands pairs={[[[-3.5, 0.1, 0.2], [3.5, 0.12, 0.2]], [[-3.5, -0.14, 0.22], [3.5, -0.1, 0.22]]]}
          r={0.022} c="#b97a3e" sag={0.01} />
      </Part>
      <Part id="myelin">
        <MyelinSeg x0={-3.55} x1={-2.45} r={0.62} seed={41} />
        <MyelinSeg x0={-1.95} x1={-0.25} r={0.62} seed={42} />
        <MyelinSeg x0={0.25} x1={1.95} r={0.62} seed={43} />
        <MyelinSeg x0={2.45} x1={3.55} r={0.62} seed={44} />
      </Part>
      <Part id="ranvier">
        {nodes.map((x, i) => (
          <group key={i}>
            <Loft pts={[[x - 0.2, 0, 0], [x, 0, 0], [x + 0.2, 0, 0]]} radii={[0.37, 0.4, 0.37]}
              c="#d97706" rough={0.4} seg={16} radial={18} noise={0.09} seed={50 + i} />
            {/* kênh Na+ (xanh) và K+ (tím) cắm trên màng eo */}
            {[-0.11, 0.02, 0.14].map((dx, k) => (
              <ProteinBlob key={`na${k}`} p={[x + dx, 0.42, 0.14]} r={0.11} c="#16a34a" c2="#4ade80" seed={60 + i * 7 + k} amp={0.3} cleft={0.5} />
            ))}
            {[-0.08, 0.09].map((dx, k) => (
              <ProteinBlob key={`k${k}`} p={[x + dx, -0.42, 0.14]} r={0.11} c="#9333ea" c2="#c084fc" seed={70 + i * 7 + k} amp={0.3} cleft={0.5} />
            ))}
          </group>
        ))}
      </Part>
    </group>
  );
};

/** Synapse phóng đại: cúc trước cắt mở, túi, khe, gai sau + thụ thể */
export const SynapseReal: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => {
  const ves = useMemo(() => {
    const rnd = seeded(123);
    return Array.from({ length: 34 }, () => ({
      p: [-1.35 + rnd() * 2.7, 0.55 + rnd() * 1.05, 0.15 + rnd() * 0.45] as V3,
      s: 0.8 + rnd() * 0.55, c: rnd() > 0.3 ? '#f2a7b3' : '#e88a9a',
    }));
  }, []);
  const trans = useMemo(() => {
    const rnd = seeded(321);
    return Array.from({ length: 36 }, () => ({
      p: [-1.5 + rnd() * 3, -0.42 + rnd() * 0.5, 0.3 + rnd() * 0.35] as V3,
      s: 0.65 + rnd() * 0.6, c: '#c084fc',
    }));
  }, []);
  return (
    <group position={p} scale={s}>
      <Part id="synapse_pre">
        <Loft pts={[[0, 2.75, -0.1], [0, 2.1, 0], [0, 1.75, 0.05]]} radii={[0.3, 0.42, 0.62]}
          c="#e8c268" rough={0.48} seg={30} radial={16} noise={0.05} seed={61} />
        {/* cúc tận cùng: vỏ cắt mở phía trước thấy túi bên trong */}
        <Loft pts={[[-1.65, 1.05, -0.15], [0, 1.12, -0.18], [1.65, 1.05, -0.15]]}
          radii={[[0.55, 0.78], [0.72, 0.95], [0.55, 0.78]]} c="#c94f5e" rough={0.5}
          seg={44} radial={24} noise={0.06} seed={62} thetaStart={Math.PI * 0.72} thetaLength={Math.PI * 1.35} rimC="#e88a9a" />
        <MicroDots items={ves} r={0.105} />
        {/* vùng hoạt động + kênh Ca2+ ở màng trước */}
        {[-1.0, -0.35, 0.35, 1.0].map((x, i) => (
          <ProteinBlob key={i} p={[x, 0.22, 0.42]} r={0.14} c="#0284c7" c2="#38bdf8" seed={66 + i} amp={0.3} cleft={0.55} />
        ))}
      </Part>
      <Part id="neurotransmitter"><MicroDots items={trans} r={0.07} /></Part>
      {/* gai đuôi gai tế bào sau */}
      <Loft pts={[[-1.9, -1.75, -0.1], [0, -1.62, -0.12], [1.9, -1.75, -0.1]]}
        radii={[[0.5, 0.62], [0.66, 0.78], [0.5, 0.62]]} c="#a78bca" rough={0.55}
        seg={44} radial={24} noise={0.06} seed={63} thetaStart={Math.PI * 0.72} thetaLength={Math.PI * 1.35} rimC="#c4b5e0" />
      <Part id="receptor_post">
        {[-1.35, -0.68, 0, 0.68, 1.35].map((x, i) => (
          <group key={i}>
            <ProteinBlob p={[x - 0.1, -0.82, 0.42]} r={0.14} c="#7c3aed" c2="#a78bfa" seed={72 + i} amp={0.3} cleft={0.5} s={[0.8, 1.3, 0.8]} />
            <ProteinBlob p={[x + 0.1, -0.82, 0.42]} r={0.14} c="#8b5cf6" c2="#c4b5fd" seed={78 + i} amp={0.3} cleft={0.5} s={[0.8, 1.3, 0.8]} />
          </group>
        ))}
      </Part>
    </group>
  );
};

/** Khối da cắt lớp: biểu bì gợn, bì, hạ bì mỡ, lông, tuyến mồ hôi,
    thụ thể Meissner (chồng đĩa), Pacini (vỏ hành), đầu mút tự do */
export const SkinBlock: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    {/* hạ bì + mô mỡ */}
    <Loft pts={[[-1.05, -1.55, 0], [0, -1.62, 0], [1.05, -1.55, 0]]} radii={[[0.42, 0.34], [0.5, 0.4], [0.42, 0.34]]}
      c="#e8c9a0" rough={0.6} seg={36} radial={18} noise={0.12} seed={81} />
    {[[-0.7, -1.5], [-0.15, -1.62], [0.45, -1.52], [0.85, -1.62]].map(([x, y], i) => (
      <TissueBlob key={i} p={[x, y, 0.3]} r={0.24} c="#f2d492" s={[1.15, 0.85, 0.8]} seed={82 + i} />
    ))}
    {/* bì: sợi collagen đan */}
    <Loft pts={[[-1.05, -0.75, 0], [0, -0.82, 0], [1.05, -0.75, 0]]} radii={[[0.5, 0.72], [0.58, 0.8], [0.5, 0.72]]}
      c="#e3a88f" rough={0.62} seg={36} radial={18} noise={0.1} seed={83} />
    <Strands pairs={Array.from({ length: 9 }, (_, i) => [[-0.95 + i * 0.24, -1.25, 0.42], [-0.8 + i * 0.24, -0.35, 0.42]] as [V3, V3])}
      r={0.016} c="#f0c4ac" sag={0.05} />
    {/* biểu bì: mặt trên gợn vân da, nhú bì lồi lên */}
    <Loft pts={[[-1.05, 0.28, 0], [0, 0.36, 0], [1.05, 0.28, 0]]} radii={[[0.44, 0.34], [0.52, 0.4], [0.44, 0.34]]}
      c="#d99a76" rough={0.58} seg={40} radial={18} noise={0.09} seed={84} ridge={[0.05, 14]} />
    {[-0.8, -0.45, -0.1, 0.25, 0.6, 0.9].map((x, i) => (
      <TissueBlob key={i} p={[x, 0.02, 0.34]} r={0.13} c="#e3a88f" s={[0.8, 1.5, 0.7]} seed={85 + i} />
    ))}
    {/* lông + nang lông + cơ dựng lông */}
    <Loft pts={[[0.62, -0.75, 0.25], [0.72, 0.25, 0.3], [0.95, 1.35, 0.34]]} radii={[0.085, 0.045, 0.014]}
      c="#5b4232" rough={0.5} seg={30} radial={10} noise={0.04} seed={86} />
    <TissueBlob p={[0.6, -0.85, 0.25]} r={0.17} c="#c98a5e" s={[0.85, 1.35, 0.8]} seed={87} />
    <Loft pts={[[0.28, -0.95, 0.3], [0.48, -0.35, 0.32], [0.66, 0.05, 0.32]]} radii={[0.06, 0.075, 0.05]}
      c="#c96f5e" rough={0.55} seg={24} radial={10} noise={0.06} seed={88} />
    {/* tuyến mồ hôi cuộn + ống dẫn xoắn lên mặt da */}
    <Loft pts={Array.from({ length: 26 }, (_, i) => {
      const a = i * 0.85;
      return [-0.62 + Math.cos(a) * 0.17, -1.28 + Math.sin(a) * 0.13, 0.38] as V3;
    })} radii={Array.from({ length: 26 }, () => 0.045)} c="#d97b8c" rough={0.5} seg={90} radial={9} noise={0.05} seed={89} />
    <Loft pts={Array.from({ length: 20 }, (_, i) => {
      const u = i / 19;
      return [-0.62 + Math.sin(u * 9) * 0.09, -1.15 + u * 1.75, 0.4] as V3;
    })} radii={Array.from({ length: 20 }, () => 0.032)} c="#e59aa8" rough={0.5} seg={70} radial={8} noise={0.04} seed={90} />
    {/* thụ thể Meissner trong nhú bì: chồng đĩa dẹt */}
    <group position={[-0.28, 0.08, 0.48]}>
      {[0, 1, 2, 3, 4].map(i => (
        <TissueBlob key={i} p={[0, i * 0.075, 0]} r={0.11 - i * 0.012} c="#f0b429" s={[1.15, 0.42, 0.85]} seed={91 + i} />
      ))}
    </group>
    {/* thụ thể Pacini sâu trong bì: vỏ hành đồng tâm */}
    <group position={[0.18, -0.95, 0.46]}>
      {[0.3, 0.24, 0.18, 0.12].map((r, i) => (
        <TissueBlob key={i} p={[0, 0, i * 0.02]} r={r} c={i % 2 ? '#e8d9ae' : '#d9c48f'} s={[0.85, 1.25, 0.62]} seed={96 + i} />
      ))}
      <TissueBlob p={[0, 0, 0.1]} r={0.06} c="#b45309" s={[0.8, 1.4, 0.8]} seed={100} />
    </group>
    {/* đầu mút thần kinh tự do + sợi cảm giác đi xuống */}
    <Strands pairs={[[[-0.28, -0.05, 0.48], [-0.3, -1.7, 0.4]], [[0.18, -1.3, 0.46], [0.14, -1.85, 0.4]],
      [[-0.85, 0.35, 0.45], [-0.8, -0.5, 0.42]], [[0.95, 0.3, 0.45], [0.9, -0.6, 0.42]]]}
      r={0.02} c="#e8c268" sag={0.02} />
    {/* mao mạch bì */}
    <Loft pts={[[-1.0, -0.45, 0.44], [-0.4, -0.3, 0.48], [0.3, -0.42, 0.48], [1.0, -0.32, 0.44]]}
      radii={[0.035, 0.042, 0.042, 0.035]} c="#c0392b" rough={0.42} seg={48} radial={9} noise={0.05} seed={101} />
  </group>
);

let _grayMatterGeo: THREE.BufferGeometry | null = null;
/** Chất xám là MỘT khối đùn liền hình H (không ghép các khối rời):
 *  sừng sau hẹp, cầu nối giữa và sừng trước rộng thuộc cùng một lưới. */
function grayMatterGeometry() {
  if (_grayMatterGeo) return _grayMatterGeo;
  const outline: [number, number][] = [
    [-0.5, 0.8], [-0.31, 0.74], [-0.25, 0.4], [-0.2, 0.17],
    [0.2, 0.17], [0.25, 0.4], [0.31, 0.74], [0.5, 0.8],
    [0.47, 0.42], [0.57, -0.16], [0.62, -0.6], [0.43, -0.78],
    [0.2, -0.68], [0.18, -0.17], [-0.18, -0.17], [-0.2, -0.68],
    [-0.43, -0.78], [-0.62, -0.6], [-0.57, -0.16], [-0.47, 0.42],
  ];
  const shape = new THREE.Shape();
  outline.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
  shape.closePath();
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16, bevelEnabled: true, bevelThickness: 0.045,
    bevelSize: 0.04, bevelSegments: 3, curveSegments: 8,
  });
  g.translate(0, 0, 0.43);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    // gợn mô rất nhẹ trên mặt cắt, không phá đường bao H liền khối
    pos.setZ(i, z + 0.012 * Math.sin(x * 9.1 + y * 5.3) * Math.sin(y * 7.7 - x * 3.2));
  }
  g.computeVertexNormals();
  _grayMatterGeo = g;
  return g;
}

/** Tuỷ sống cắt ngang: chất trắng, chất xám hình H, rễ lưng/bụng, hạch.
 *  motorTarget là điểm cuối trong hệ toạ độ cục bộ; dùng để nối thẳng
 *  rễ bụng/dây li tâm vào cơ ở bài 17, không để đứt quãng giữa cảnh. */
export const SpinalCross: React.FC<{ p?: V3; s?: number; motorTarget?: V3 }> =
  ({ p = [0, 0, 0], s = 1, motorTarget = [2.35, -0.3, 0.18] }) => (
  <group position={p} scale={s}>
    {/* chất trắng */}
    <Loft pts={[[0, 0, -0.42], [0, 0, 0], [0, 0, 0.42]]} radii={[[1.02, 0.88], [1.08, 0.94], [1.02, 0.88]]}
      c="#efe3c8" rough={0.56} seg={24} radial={36} noise={0.045} seed={111} />
    {/* rãnh giữa sau + khe giữa trước */}
    <Loft pts={[[0, 0.92, 0.3], [0, 0.45, 0.44], [0, 0.12, 0.46]]} radii={[0.045, 0.055, 0.04]}
      c="#cbb894" rough={0.6} seg={20} radial={8} noise={0.05} seed={112} />
    {/* chất xám H: một mesh duy nhất, sừng sau nhỏ và sừng trước to */}
    <mesh geometry={grayMatterGeometry()} castShadow receiveShadow>
      <meshPhysicalMaterial color="#c26a7d" roughness={0.58} clearcoat={0.18}
        clearcoatRoughness={0.55} sheen={0.35} sheenColor="#e8a7b4" />
    </mesh>
    {/* ống trung tâm */}
    <Loft pts={[[0, 0.02, 0.42], [0, 0.02, 0.66]]} radii={[0.055, 0.055]} c="#7a4a56" rough={0.5} seg={8} radial={12} noise={0.03} seed={118} />
    {/* neuron trung gian trong chất xám */}
    <TissueBlob p={[-0.18, 0.12, 0.68]} r={0.11} c="#8b5cf6" seed={119} />
    <Strands pairs={[[[-0.62, 0.52, 0.64], [-0.26, 0.18, 0.68]], [[-0.1, 0.02, 0.68], [0.3, -0.3, 0.68]]]}
      r={0.026} c="#a78bfa" sag={0.015} />
    {/* thân neuron vận động ở sừng trước */}
    <TissueBlob p={[0.42, -0.42, 0.68]} r={0.16} c="#dc2626" seed={120} />
    <ProteinBlob p={[0.42, -0.42, 0.8]} r={0.07} c="#7f1d1d" seed={121} amp={0.25} />
    {/* rễ lưng (trên, cảm giác) + hạch rễ lưng chứa thân neuron cảm giác */}
    <Strands pairs={Array.from({ length: 6 }, (_, i) => [[-0.42 + i * 0.05, 0.72, 0.25], [-1.25, 1.28 + i * 0.045, 0.2]] as [V3, V3])}
      r={0.024} c="#38bdf8" sag={0.03} />
    <TissueBlob p={[-1.42, 1.42, 0.2]} r={0.3} c="#7dd3fc" s={[1.35, 0.85, 0.8]} rot={[0, 0, 0.5]} seed={122} />
    {[[-1.55, 1.5], [-1.38, 1.34], [-1.28, 1.52]].map(([x, y], i) => (
      <TissueBlob key={i} p={[x, y, 0.42]} r={0.1} c="#0284c7" seed={123 + i} />
    ))}
    {/* Rễ bụng + dây li tâm: vỏ dây và từng bó sợi đỏ chạy LIÊN TỤC
        từ sừng trước, qua rễ bụng, tới tận điểm cắm vào cơ. */}
    <Loft pts={[[0.48, -0.52, 0.08], [1.02, -0.9, 0.08], [1.48, -1.08, 0.1],
      [2.05, -0.72, 0.12], [2.55, -0.46, 0.14], motorTarget]}
      radii={[0.1, 0.13, 0.15, 0.15, 0.13, 0.11]}
      c="#e8d9ae" rough={0.52} seg={64} radial={16} noise={0.05} seed={127} ridge={[0.05, 10]} />
    {[-0.075, -0.025, 0.025, 0.075].map((dy, i) => (
      <Loft key={i} pts={[[0.42, -0.46 + dy, 0.3], [0.98, -0.86 + dy, 0.28],
        [1.46, -1.04 + dy, 0.27], [2.04, -0.68 + dy, 0.27],
        [2.54, -0.43 + dy, 0.26], [motorTarget[0], motorTarget[1] + dy, motorTarget[2] + 0.08]]}
        radii={[0.032, 0.038, 0.042, 0.042, 0.038, 0.032]}
        c={i % 2 ? '#ef4444' : '#dc2626'} rough={0.44} seg={64} radial={10}
        noise={0.04} seed={128 + i} />
    ))}
    {/* dây thần kinh sống phía cảm giác */}
    <Loft pts={[[-1.55, 1.3, 0.15], [-2.05, 0.75, 0.12], [-2.35, 0.1, 0.1]]} radii={[0.13, 0.15, 0.13]}
      c="#e8d9ae" rough={0.52} seg={32} radial={14} noise={0.06} seed={126} ridge={[0.05, 8]} />
  </group>
);

/** Cơ vân: bó sợi thuôn có vân ngang, gân hai đầu */
export const MuscleReal: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    {[-0.34, -0.12, 0.12, 0.34].map((dx, i) => (
      <Loft key={i} pts={[[dx * 0.5, 1.15, 0], [dx, 0.25, 0.06], [dx, -0.55, 0.04], [dx * 0.45, -1.25, 0]]}
        radii={[0.13, 0.24, 0.22, 0.11]} c={i % 2 ? '#b23a48' : '#c94f5e'} rough={0.5}
        seg={44} radial={16} noise={0.05} seed={131 + i} ridge={[0.045, 22]} />
    ))}
    <Strands pairs={Array.from({ length: 7 }, (_, i) => [[-0.24 + i * 0.08, 1.1, 0.08], [-0.1 + i * 0.035, 1.75, 0.05]] as [V3, V3])}
      r={0.02} c="#f3e5c3" sag={0.01} />
    <Strands pairs={Array.from({ length: 7 }, (_, i) => [[-0.24 + i * 0.08, -1.2, 0.08], [-0.08 + i * 0.03, -1.8, 0.05]] as [V3, V3])}
      r={0.02} c="#f3e5c3" sag={0.01} />
  </group>
);
