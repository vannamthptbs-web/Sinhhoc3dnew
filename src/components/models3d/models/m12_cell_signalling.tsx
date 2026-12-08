import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ModelDef, Part, Label, M, Ball, Rod, Tube, Damp, Flow, Tag, Bob, organic, kf, kfV3, clamp01, lerp, stageWeight, smootherstep } from '../engine';

type V3 = [number, number, number];

const parts: ModelDef['parts'] = [
  { id: 'direct', nameVi: 'Truyền tin trực tiếp', nameEn: 'Direct contact (gap junction)', ipa: '/dəˈrekt ˈkɒntækt/', color: '#38bdf8', stages: [0], descVi: 'Tín hiệu truyền trực tiếp giữa các tế bào liền kề qua mối liên kết hở.', descEn: 'Signals pass directly between neighbouring cells through gap junctions.' },
  { id: 'paracrine', nameVi: 'Truyền tin cận tiết', nameEn: 'Paracrine signalling', ipa: '/ˈpærəkrɪn ˈsɪɡnəlɪŋ/', color: '#a78bfa', stages: [0], descVi: 'Tế bào tiết phân tử tín hiệu truyền cho các tế bào lân cận.', descEn: 'A cell releases signals that act on nearby cells.' },
  { id: 'endocrine', nameVi: 'Truyền tin nội tiết', nameEn: 'Endocrine signalling', ipa: '/ˈendəʊkraɪn ˈsɪɡnəlɪŋ/', color: '#ef4444', stages: [0], descVi: 'Hormone được tiết vào máu, truyền tới các tế bào đích ở xa.', descEn: 'Hormones are released into the blood and reach distant target cells.' },
  { id: 'synapse', nameVi: 'Truyền tin qua synapse', nameEn: 'Synaptic signalling', ipa: '/sɪˈnæptɪk ˈsɪɡnəlɪŋ/', color: '#f59e0b', stages: [0], descVi: 'Chất dẫn truyền xung thần kinh được truyền qua khe synapse giữa tế bào thần kinh và tế bào đích.', descEn: 'Neurotransmitters cross the synapse between a nerve cell and its target cell.' },
  { id: 'signal', nameVi: 'Phân tử tín hiệu', nameEn: 'Signal molecule', ipa: '/ˈsɪɡnəl ˈmɒlɪkjuːl/', color: '#facc15', stages: [1, 2, 3], descVi: 'Chủ yếu là tín hiệu hoá học: amino acid, peptide, protein, nucleotide, hormone, thậm chí khí NO.', descEn: 'Mostly chemical signals: amino acids, peptides, proteins, nucleotides, hormones, even NO gas.' },
  { id: 'receptor', nameVi: 'Thụ thể', nameEn: 'Receptor', ipa: '/rɪˈseptə/', color: '#22c55e', stages: [1, 2, 3], descVi: 'Protein xuyên màng (hoặc trong tế bào chất); liên kết với tín hiệu phù hợp như chìa khoá với ổ khoá rồi thay đổi cấu hình, chuyển sang trạng thái hoạt động.', descEn: 'A protein that binds a matching signal like a lock and key, then changes shape and becomes active.' },
  { id: 'relay', nameVi: 'Chuỗi protein truyền tin', nameEn: 'Relay molecules', ipa: '/ˈriːleɪ ˈmɒlɪkjuːlz/', color: '#38bdf8', stages: [2, 3], descVi: 'Thụ thể hoạt động lại hoạt hoá phân tử liền kề… cho tới phân tử đích cuối cùng – sự chuyển đổi tín hiệu trong tế bào.', descEn: 'The active receptor activates the next molecule, and so on, until the final target – signal transduction.' },
  { id: 'response', nameVi: 'Đáp ứng của tế bào', nameEn: 'Cellular response', ipa: '/ˈseljələ rɪˈspɒns/', color: '#b5657d', stages: [1, 2, 3], descVi: 'Đóng/mở gene (phiên mã, dịch mã), thay đổi chuyển hoá, hình dạng, vận động hoặc phân bào. Cùng một tín hiệu có thể gây đáp ứng khác nhau ở các tế bào khác nhau.', descEn: 'Turning genes on or off, changing metabolism, shape, movement or division; one signal can cause different responses.' },
  { id: 'membrane', nameVi: 'Màng tế bào đích', nameEn: 'Target cell membrane', ipa: '/ˈtɑːɡɪt sel ˈmembreɪn/', color: '#7dd3fc', stages: [1, 2, 3], descVi: 'Tế bào đích có thụ thể phù hợp mới tiếp nhận được tín hiệu.', descEn: 'Only a target cell with the right receptor can receive the signal.' },
];


/**
 * Bài 12 – Truyền tin tế bào (pilot v4 cụm A): tế bào đích là KHỐI THẬT lấp khung,
 * màng lớp kép phospholipid instancing, thụ thể xuyên màng chữ Y dày có hốc gắn,
 * chuỗi truyền tin khuếch đại dần trong tế bào chất tới nhân DNA. Theme daylight.
 */

function seeded(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

/** Khối cầu hữu cơ phá độ tròn hoàn hảo */
const OrgBall: React.FC<{ p?: V3; r?: number; c: string; o?: number; s?: V3; amp?: number; rough?: number }> =
  ({ p = [0, 0, 0], r = 0.4, c, o, s, amp = 0.03, rough }) => {
    const geo = useMemo(() => organic(new THREE.SphereGeometry(r, 48, 36), amp * r, 2.4), [r, amp]);
    return (
      <mesh position={p} scale={s} geometry={geo}>
        <M c={c} o={o} r={rough ?? 0.55} side={o !== undefined && o < 0.9 ? THREE.DoubleSide : undefined} />
      </mesh>
    );
  };

/** Hạt instancing (đầu phospholipid, ribosome, hạt tế bào chất) */
const Instanced: React.FC<{ items: { p: V3; s?: number }[]; r: number; c: string; o?: number; capsule?: number }> =
  ({ items, r, c, o, capsule }) => {
    const ref = useRef<THREE.InstancedMesh>(null);
    React.useEffect(() => {
      const mesh = ref.current;
      if (!mesh) return;
      const m = new THREE.Matrix4();
      items.forEach((it, i) => {
        const sc = it.s ?? 1;
        m.makeScale(sc, sc, sc).setPosition(it.p[0], it.p[1], it.p[2]);
        mesh.setMatrixAt(i, m);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }, [items]);
    return (
      <instancedMesh ref={ref} args={[undefined, undefined, items.length]} frustumCulled={false}>
        {capsule !== undefined
          ? <capsuleGeometry args={[r, capsule, 4, 8]} />
          : <sphereGeometry args={[r, 18, 14]} />}
        <M c={c} o={o} r={0.6} />
      </instancedMesh>
    );
  };

/** Tế bào khối thật: màng bán trong, tế bào chất, nhân, ti thể, ribosome */
const BigCell: React.FC<{ p?: V3; r?: number; c?: string; nc?: string }> =
  ({ p = [0, 0, 0], r = 0.95, c = '#7fa8a0', nc = '#7d72ad' }) => {
    const dots = useMemo(() => {
      const rnd = seeded(4211);
      return Array.from({ length: 46 }, () => {
        const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * r * 0.78;
        return { p: [Math.cos(a) * rr, Math.sin(a) * rr, (rnd() - 0.2) * r * 0.55] as V3, s: 0.6 + rnd() };
      });
    }, [r]);
    return (
      <group position={p}>
        <OrgBall r={r} c={c} o={0.58} amp={0.05} rough={0.45} />
        <OrgBall r={r * 0.92} c="#ddd2b2" o={0.5} amp={0.06} />
        {Array.from({ length: 18 }).map((_, i) => {
          const a = i * 2.4, u = Math.sin(i * 1.7) * 0.85, q = Math.sqrt(1 - u * u);
          return <Ball key={`mp${i}`} p={[Math.cos(a) * q * r * 0.99, u * r * 0.99, Math.sin(a) * q * r * 0.99]} r={r * 0.042} c="#4f8296" seg={10} />;
        })}
        <OrgBall p={[-r * 0.16, r * 0.1, r * 0.18]} r={r * 0.42} c={nc} o={0.92} amp={0.05} />
        <Ball p={[-r * 0.16, r * 0.1, r * 0.42]} r={r * 0.12} c="#5d548a" />
        <group position={[r * 0.48, -r * 0.42, r * 0.3]} rotation={[0, 0, 0.7]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[r * 0.17, r * 0.34, 12, 28]} />
            <M c="#b5654a" r={0.6} />
          </mesh>
          <Tube pts={[[-r * 0.3, 0, r * 0.1], [-r * 0.1, r * 0.09, r * 0.13], [r * 0.1, -r * 0.09, r * 0.13], [r * 0.3, 0, r * 0.1]]} r={r * 0.035} c="#e0a184" seg={36} />
        </group>
        <group position={[-r * 0.52, -r * 0.48, r * 0.22]} rotation={[0, 0, -0.5]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[r * 0.13, r * 0.26, 10, 24]} />
            <M c="#a65a40" r={0.6} />
          </mesh>
        </group>
        <Instanced items={dots} r={r * 0.04} c="#b5762f" />
      </group>
    );
  };

/** Màng lớp kép cong ngang khung: đầu ưa nước 2 hàng + đuôi kị nước ở giữa (instancing) */
const Bilayer: React.FC = () => {
  const { heads, tails } = useMemo(() => {
    const heads: { p: V3; s?: number }[] = [];
    const tails: { p: V3; s?: number }[] = [];
    const rnd = seeded(777);
    for (let xi = 0; xi <= 28; xi++) {
      const x = -4.76 + xi * 0.34;
      if (Math.abs(x) < 0.62) continue; // chừa chỗ thụ thể xuyên màng
      const y = 1.92 + Math.cos(x * 0.3) * 0.16;
      [-0.52, 0, 0.52].forEach((z, zi) => {
        const jx = x + (zi === 1 ? 0.17 : 0) + (rnd() - 0.5) * 0.03;
        heads.push({ p: [jx, y + 0.36, z], s: 0.92 + rnd() * 0.2 });
        heads.push({ p: [jx, y - 0.36, z], s: 0.92 + rnd() * 0.2 });
        tails.push({ p: [jx - 0.055, y + 0.08, z] });
        tails.push({ p: [jx + 0.055, y + 0.08, z] });
        tails.push({ p: [jx - 0.055, y - 0.08, z] });
        tails.push({ p: [jx + 0.055, y - 0.08, z] });
      });
    }
    return { heads, tails };
  }, []);
  return (
    <group>
      <Instanced items={heads} r={0.18} c="#3f7085" />
      <Instanced items={tails} r={0.032} c="#9dbec9" capsule={0.3} />
    </group>
  );
};

/** Cụm protein truyền tin: khối đám mây hữu cơ + bản sao vệ tinh (khuếch đại) */
const RelayCluster: React.FC<{ p: V3; i: number; act: number; c: string }> = ({ p, i, act, c }) => {
  const R = 0.34 + i * 0.085;
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * 2.0 - i * 0.7;
    ref.current.scale.setScalar(lerp(0.86, 1, act) + Math.max(0, Math.sin(t)) * 0.13 * act);
  });
  const sats = useMemo(() => Array.from({ length: i * 2 }, (_, k) => {
    const a = k * 2.4 + i;
    return [Math.cos(a) * R * 1.75, Math.sin(a) * R * 1.35, 0.12] as V3;
  }), [i, R]);
  return (
    <group position={p}>
      <group ref={ref}>
        <OrgBall r={R} c={c} o={lerp(0.55, 0.96, act)} amp={0.09} />
        <OrgBall p={[R * 0.78, R * 0.42, 0.05]} r={R * 0.7} c={c} o={lerp(0.55, 0.96, act)} amp={0.09} />
        <OrgBall p={[-R * 0.72, R * 0.5, 0.08]} r={R * 0.64} c={c} o={lerp(0.55, 0.96, act)} amp={0.09} />
        <OrgBall p={[R * 0.2, -R * 0.72, 0.12]} r={R * 0.6} c={c} o={lerp(0.55, 0.96, act)} amp={0.09} />
        {act > 0.02 && <OrgBall r={R + 0.17} c={c} o={0.16 * act} amp={0.05} />}
      </group>
      {sats.map((q, k) => <OrgBall key={k} p={q} r={R * 0.3} c={c} o={lerp(0.4, 0.9, act)} amp={0.1} />)}
    </group>
  );
};

const RELAY: V3[] = [[-1.2, 0.05, 0.15], [1.15, -0.35, 0.2], [-0.95, -1.3, 0.2], [0.85, -1.72, 0.2]];
const RELAY_C = ['#5d9a7d', '#5b84ad', '#c9973f', '#b5657d'];

/** Nhân lớn với DNA xoắn kép dày, lỗ nhân, hạch nhân */
const Nucleus: React.FC<{ glow: number }> = ({ glow }) => {
  const dna = useMemo(() => {
    const a: V3[] = [], b: V3[] = [];
    for (let i = 0; i <= 44; i++) {
      const t = i * 0.34, x = -0.82 + i * 0.037;
      a.push([x, Math.cos(t) * 0.27, 0.66 + Math.sin(t) * 0.16]);
      b.push([x, Math.cos(t + Math.PI) * 0.27, 0.66 + Math.sin(t + Math.PI) * 0.16]);
    }
    return { a, b };
  }, []);
  const pores = useMemo(() => Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    return [Math.cos(a) * 1.32, Math.sin(a) * 1.02, 0.35] as V3;
  }), []);
  return (
    <group position={[2.65, -2.42, 0]}>
      <OrgBall r={1.12} c="#8d84b8" o={0.5} s={[1.28, 1, 0.85]} amp={0.04} rough={0.35} />
      <OrgBall r={1.02} c="#cfc8e4" o={0.42} s={[1.28, 1, 0.85]} amp={0.04} />
      {pores.map((q, i) => (
        <mesh key={i} position={q} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.075, 0.032, 10, 22]} />
          <M c="#6d639e" r={0.55} />
        </mesh>
      ))}
      <Tube pts={dna.a} r={0.09} c="#a6556e" seg={140} />
      <Tube pts={dna.b} r={0.09} c="#c98a9a" seg={140} />
      {dna.a.filter((_, i) => i % 3 === 0).map((q, i) => (
        <Rod key={i} a={q} b={dna.b[i * 3]} r={0.042} c={i % 2 ? '#5b84ad' : '#e0c9a0'} />
      ))}
      <OrgBall p={[0.55, 0.45, 0.3]} r={0.24} c="#5d548a" amp={0.07} />
      {glow > 0.02 && <OrgBall r={1.24} c="#e8b64c" o={0.14 * glow} s={[1.28, 1, 0.85]} amp={0.03} />}
    </group>
  );
};

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  // Timeline: tổng quan trượt lên thu nhỏ <-> tế bào đích trượt lên lớn dần;
  // tín hiệu bay vào gắn thụ thể (mốc 1->2 ngồi chặt), chuỗi relay sáng lan
  // từng cụm theo t tới nhân, đáp ứng hiện dần ở mốc 3
  const sigP = kfV3(t, [[-2.7, 4.5, 0.18], [-0.88, 3.92, 0.18], [-0.88, 3.74, 0.18], [-0.88, 3.74, 0.18]]);
  const relayAct = (i: number) => clamp01((t - 1.05 - i * 0.17) / 0.4);
  // Tổng quan mờ/trượt lên trước, tế bào đích lớn dần sau (tránh chồng hình giữa mốc)
  const ovS = 1 - smootherstep(clamp01(t / 0.85));
  const ovY = 2.4 * smootherstep(clamp01(t / 0.85));
  const cellS = smootherstep(clamp01((t - 0.15) / 0.85));
  const cellY = -2.4 * (1 - cellS);
  const ovL = (b: V3): V3 => [b[0] * ovS, ovY + b[1] * ovS, b[2]];
  const cellL = (b: V3): V3 => [b[0] * cellS, cellY + b[1] * cellS, b[2]];
  const granules = useMemo(() => {
    const rnd = seeded(2024);
    return Array.from({ length: 130 }, () => ({
      p: [(rnd() - 0.5) * 8.6, -3.3 + rnd() * 4.4, -0.3 + rnd() * 0.7] as V3,
      s: 0.5 + rnd() * 1.2,
    })).filter(it => Math.hypot(it.p[0] - 2.65, it.p[1] + 2.42) > 1.7);
  }, []);
  return (
    <group>
      {/* ===== Tổng quan: 4 cách truyền tin, tế bào khối thật lớn ===== */}
      <Damp exact s={ovS * 1.07} to={[0, ovY, 0]}>
        <group position={[-3.35, 1.62, 0]}>
          <Part id="direct">
            <BigCell p={[-0.94, 0, 0]} r={0.98} />
            <BigCell p={[0.94, 0, 0]} r={0.98} c="#8aa8b8" />
            {/* Kênh mối liên kết hở nối hai tế bào */}
            {[-0.34, 0, 0.34].map(y => (
              <group key={y} position={[0, y, 0.3]}>
                {Array.from({ length: 6 }).map((_, k) => {
                  const a = (k / 6) * Math.PI * 2;
                  return (
                    <mesh key={k} position={[0, Math.cos(a) * 0.11, Math.sin(a) * 0.11]} rotation={[0, 0, Math.PI / 2]}>
                      <capsuleGeometry args={[0.055, 0.42, 8, 16]} />
                      <M c="#3f7085" r={0.55} />
                    </mesh>
                  );
                })}
                <mesh rotation={[0, 0, Math.PI / 2]}>
                  <capsuleGeometry args={[0.05, 0.46, 8, 16]} />
                  <M c="#e8b64c" o={0.9} r={0.4} />
                </mesh>
              </group>
            ))}
            <Flow path={[[-0.8, 0, 0.45], [0, 0, 0.5], [0.8, 0, 0.45]]} n={3} c="#e8b64c" r={0.085} speed={0.5} />
          </Part>
        </group>
        <group position={[2.75, 1.62, 0]}>
          <Part id="paracrine">
            <BigCell p={[-1.15, 0, 0]} r={0.95} c="#9a8fb8" />
            <BigCell p={[1.15, 0.72, -0.2]} r={0.8} />
            <BigCell p={[1.2, -0.78, 0.1]} r={0.8} c="#8aa8b8" />
            <Flow path={[[-0.35, 0.25, 0.4], [0.3, 0.55, 0.4], [0.75, 0.68, 0.35]]} n={4} c="#e8b64c" r={0.08} speed={0.45} />
            <Flow path={[[-0.35, -0.25, 0.4], [0.3, -0.6, 0.4], [0.78, -0.74, 0.35]]} n={4} c="#e8b64c" r={0.08} speed={0.45} offset={0.45} />
          </Part>
        </group>
        <group position={[-2.85, -1.78, 0]}>
          <Part id="endocrine">
            {/* Mạch máu lớn: thành ống, hồng cầu đĩa lõm, hormone trôi theo dòng */}
            <Tube pts={[[-2.3, -0.15, -0.25], [-0.8, 0.08, -0.25], [0.9, -0.05, -0.25], [2.3, -0.3, -0.25]]} r={0.55} c="#a65a40" o={0.5} seg={72} />
            <mesh position={[-2.3, -0.15, -0.25]} rotation={[0, Math.PI / 2, 0.12]}>
              <torusGeometry args={[0.5, 0.11, 14, 44]} />
              <M c="#8f4a34" r={0.7} />
            </mesh>
            <mesh position={[2.3, -0.3, -0.25]} rotation={[0, Math.PI / 2, -0.1]}>
              <torusGeometry args={[0.5, 0.11, 14, 44]} />
              <M c="#8f4a34" r={0.7} />
            </mesh>
            {Array.from({ length: 9 }).map((_, i) => (
              <group key={i} position={[-2 + i * 0.5, -0.12 + Math.sin(i * 1.4) * 0.14, 0.05]} rotation={[0.5, i * 0.8, 0.3]}>
                <mesh scale={[1, 1, 0.45]}>
                  <sphereGeometry args={[0.22, 30, 22]} />
                  <M c="#9e3535" r={0.55} />
                </mesh>
                <mesh position={[0, 0, 0.07]} scale={[1, 1, 0.3]}>
                  <sphereGeometry args={[0.12, 22, 16]} />
                  <M c="#c46a5a" r={0.6} />
                </mesh>
              </group>
            ))}
            <BigCell p={[-1.55, 1.02, 0]} r={0.72} c="#c98a7d" />
            <BigCell p={[1.95, -1.05, 0.1]} r={0.82} />
            <Flow path={[[-1.55, 0.45, 0.35], [-1.2, 0.05, 0.35], [0.4, -0.02, 0.35], [1.7, -0.42, 0.35]]} n={5} c="#e8b64c" r={0.09} speed={0.32} />
          </Part>
        </group>
        <group position={[2.85, -1.78, 0]}>
          <Part id="synapse">
            {/* Neuron: thân, sợi nhánh, sợi trục bọc myelin, cúc tận cùng */}
            <OrgBall p={[-1.85, 0.25, 0]} r={0.72} c="#c9973f" o={0.94} amp={0.06} />
            <OrgBall p={[-1.85, 0.25, 0.42]} r={0.3} c="#8a6420" amp={0.06} />
            {[[-2.75, 1.0], [-2.6, -0.45], [-1.9, 1.15], [-1.15, 0.95]].map(([x, y], i) => (
              <group key={i}>
                <Tube pts={[[-1.85, 0.25, 0], [(x - 1.85) / 2 - 0.9, (y + 0.25) / 2, 0.1], [x, y, 0]]} r={0.09} c="#a87a28" seg={40} />
                <Tube pts={[[x, y, 0], [x + (i % 2 ? 0.28 : -0.24), y + 0.3, 0.05]]} r={0.045} c="#b5862f" seg={24} />
                <Tube pts={[[x, y, 0], [x + (i % 2 ? -0.2 : 0.26), y - 0.26, -0.05]]} r={0.045} c="#b5862f" seg={24} />
              </group>
            ))}
            <Tube pts={[[-1.2, 0.18, 0], [-0.3, 0.05, 0], [0.55, 0.1, 0]]} r={0.11} c="#c9973f" seg={48} />
            {[-0.85, -0.3, 0.25].map(x => (
              <mesh key={x} position={[x, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
                <capsuleGeometry args={[0.19, 0.3, 10, 24]} />
                <M c="#e6ddc4" r={0.7} />
              </mesh>
            ))}
            {[[0.78, 0.42], [0.92, 0.05], [0.78, -0.32]].map(([x, y], i) => (
              <group key={i}>
                <OrgBall p={[x, y, 0.15]} r={0.26} c="#a87a28" amp={0.08} />
                {Array.from({ length: 7 }).map((_, k) => (
                  <Ball key={k} p={[x + Math.cos(k * 2.4) * 0.13, y + Math.sin(k * 2.4) * 0.13, 0.34]} r={0.045} c="#e8b64c" seg={10} />
                ))}
              </group>
            ))}
            {/* Tế bào cơ đích có vân ngang */}
            <group position={[1.85, 0, 0]}>
              {[-0.42, 0, 0.42].map((dy, fi) => (
                <group key={fi} position={[0, dy, fi === 1 ? 0.12 : -0.08]}>
                  <mesh rotation={[0, 0, Math.PI / 2]}>
                    <capsuleGeometry args={[0.3, 1.15, 14, 36]} />
                    <M c={fi === 1 ? '#a6556e' : '#b5657d'} o={0.96} r={0.62} />
                  </mesh>
                  {[-0.55, -0.28, 0, 0.28, 0.55].map(x => (
                    <mesh key={x} position={[x, 0, 0.24]} rotation={[0, Math.PI / 2, 0]}>
                      <torusGeometry args={[0.2, 0.035, 10, 32]} />
                      <M c="#7d3d52" r={0.65} />
                    </mesh>
                  ))}
                </group>
              ))}
              {/* Thụ thể sau synapse trên màng cơ, hướng về khe synapse */}
              {[-0.35, 0.05, 0.45].map(y => (
                <group key={y} position={[-0.92, y, 0.3]}>
                  <Tube pts={[[0, 0, 0], [-0.16, 0.1, 0]]} r={0.045} c="#5d9a7d" seg={16} />
                  <Tube pts={[[0, 0, 0], [-0.16, -0.1, 0]]} r={0.045} c="#5d9a7d" seg={16} />
                </group>
              ))}
            </group>
            <Flow path={[[1.0, 0.05, 0.4], [1.2, 0.02, 0.45], [1.38, 0, 0.4]]} n={3} c="#e8b64c" r={0.07} speed={0.7} />
          </Part>
        </group>
      </Damp>

      {/* ===== Tế bào đích khối thật: màng lớp kép + thụ thể Y + chuỗi truyền tin ===== */}
      <Damp exact s={cellS} to={[0, cellY, 0]}>
        <Part id="membrane">
          {/* Thân tế bào đích lấp khung phía dưới màng */}
          <OrgBall p={[0, -1.5, -0.85]} r={2.5} c="#93b3a0" o={0.42} s={[2.0, 1.3, 1.0]} amp={0.035} rough={0.35} />
          <OrgBall p={[0, -1.6, -0.5]} r={2.42} c="#e6ddc4" o={0.26} s={[1.97, 1.26, 0.78]} amp={0.04} />
          <Bilayer />
          <Instanced items={granules} r={0.045} c="#b5a06a" o={0.85} />
          {/* Ti thể + lưới nội chất + bộ máy Golgi trong tế bào chất */}
          <group position={[-3.35, -1.35, 0.15]} rotation={[0, 0, 0.5]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <capsuleGeometry args={[0.42, 0.85, 16, 40]} />
              <M c="#b5654a" o={0.95} r={0.6} />
            </mesh>
            <Tube pts={[[-0.62, 0.1, 0.3], [-0.3, -0.18, 0.38], [0, 0.16, 0.4], [0.32, -0.16, 0.38], [0.62, 0.08, 0.3]]} r={0.05} c="#d98a68" seg={56} />
          </group>
          <Tube pts={[[-4.2, -2.9, 0.1], [-3.2, -2.55, 0.25], [-2.2, -2.95, 0.1], [-1.3, -2.6, 0.2]]} r={0.13} c="#7d9a8a" o={0.9} seg={64} />
          <Tube pts={[[-4.1, -3.25, 0], [-3.1, -2.95, 0.15], [-2.1, -3.3, 0]]} r={0.11} c="#93b3a0" o={0.9} seg={56} />
          {[-0.22, 0, 0.22].map((dy, i) => (
            <mesh key={i} position={[-1.55, -3.05 + dy, 0.25]} scale={[1.5 - i * 0.18, 0.32, 0.8]}>
              <sphereGeometry args={[0.42, 36, 26]} />
              <M c="#c9973f" o={0.94} r={0.65} />
            </mesh>
          ))}
          {/* Sợi khung tế bào chằng trong tế bào chất */}
          <Tube pts={[[-4.3, 0.6, -0.2], [-2.6, -0.5, 0.05], [-1.2, -2.2, -0.1]]} r={0.04} c="#8a9a7d" o={0.8} seg={48} />
          <Tube pts={[[4.3, 0.7, -0.2], [3.1, -0.6, 0.05], [3.6, -2.4, -0.1]]} r={0.04} c="#8a9a7d" o={0.8} seg={48} />
          <Tube pts={[[-3.9, -3.3, -0.15], [-1.8, -2.5, 0.1], [0.4, -3.35, -0.05]]} r={0.04} c="#8a9a7d" o={0.8} seg={48} />
          <Tag show p={[-4.35, 3.05, 0]} tone="sky">Ngoài tế bào</Tag>
          <Tag show p={[-4.35, 0.95, 0]} tone="slate">Tế bào chất</Tag>
        </Part>

        <Part id="receptor">
          {/* Thụ thể chữ Y dày: 2 nhánh ngoài màng có hốc gắn, thân xuyên lớp kép, đuôi trong */}
          <Tube pts={[[-0.88, 3.28, 0], [-0.62, 2.62, 0], [-0.3, 2.05, 0], [-0.24, 1.35, 0], [-0.42, 0.62, 0.08]]} r={0.31} c="#7d72ad" seg={72} />
          <Tube pts={[[0.88, 3.28, 0], [0.62, 2.62, 0], [0.3, 2.05, 0], [0.24, 1.35, 0], [0.42, 0.62, 0.08]]} r={0.31} c="#6d639e" seg={72} />
          {/* Ngạnh hốc gắn ở đầu mỗi nhánh */}
          <Tube pts={[[-0.88, 3.28, 0], [-1.08, 3.62, 0.05]]} r={0.13} c="#a39ac4" seg={24} />
          <Tube pts={[[-0.88, 3.28, 0], [-0.68, 3.64, -0.05]]} r={0.13} c="#a39ac4" seg={24} />
          <Tube pts={[[0.88, 3.28, 0], [0.68, 3.64, -0.05]]} r={0.13} c="#968ec0" seg={24} />
          <Tube pts={[[0.88, 3.28, 0], [1.08, 3.62, 0.05]]} r={0.13} c="#968ec0" seg={24} />
          <OrgBall p={[-0.45, 0.55, 0.1]} r={0.2} c="#5d9a7d" amp={0.08} />
          <OrgBall p={[0.45, 0.55, 0.1]} r={0.2} c="#5d9a7d" amp={0.08} />
          <group position={[-0.88, 3.45, 0.1]}>
            <Damp exact s={kf(t, [0, 0.55, 1, 1])}>
              <mesh rotation={[Math.PI / 2.6, 0, 0.4]}>
                <torusGeometry args={[0.42, 0.045, 12, 40]} />
                <M c="#e8b64c" e={0.7} r={0.3} />
              </mesh>
            </Damp>
          </group>
        </Part>

        <Part id="signal">
          <Bob amp={0.05} speed={1.4}>
            <group position={sigP}>
              <OrgBall r={0.34} c="#d99a5b" amp={0.08} />
              <OrgBall p={[0.32, 0.16, 0.08]} r={0.26} c="#e0aa6e" amp={0.08} />
              <OrgBall p={[-0.3, 0.2, 0]} r={0.24} c="#e8bc85" amp={0.08} />
              <OrgBall p={[0.08, -0.3, 0.14]} r={0.23} c="#cf8a4a" amp={0.08} />
              <OrgBall p={[-0.12, 0.02, 0.3]} r={0.2} c="#e8bc85" amp={0.08} />
            </group>
          </Bob>
          {/* Vài phân tử tín hiệu khác trôi ngoài tế bào */}
          {([[-3.1, 3.55, -0.3], [2.9, 3.7, -0.4], [4.3, 3.15, -0.2]] as V3[]).map((q, i) => (
            <Bob key={i} amp={0.09} speed={1 + i * 0.3} phase={i * 2}>
              <group position={q} scale={0.62}>
                <OrgBall r={0.3} c="#d99a5b" o={0.92} amp={0.08} />
                <OrgBall p={[0.28, 0.14, 0]} r={0.22} c="#e8bc85" o={0.92} amp={0.08} />
                <OrgBall p={[-0.24, -0.16, 0.08]} r={0.2} c="#cf8a4a" o={0.92} amp={0.08} />
              </group>
            </Bob>
          ))}
        </Part>

        <Part id="relay">
          {RELAY.map((q, i) => <RelayCluster key={i} p={q} i={i} act={relayAct(i)} c={RELAY_C[i]} />)}
          <Tube pts={[[-0.42, 0.55, 0.12], [-0.7, 0.3, 0.18], RELAY[0]]} r={0.07} c="#9dbec9" o={0.9} seg={36} />
          {RELAY.slice(0, -1).map((q, i) => (
            <Tube key={i} pts={[q, [(q[0] + RELAY[i + 1][0]) / 2 + 0.22, (q[1] + RELAY[i + 1][1]) / 2, 0.32], RELAY[i + 1]]} r={0.07} c="#9dbec9" o={0.9} seg={44} />
          ))}
          <Tube pts={[RELAY[3], [1.85, -2.15, 0.3], [2.3, -2.35, 0.35]]} r={0.07} c="#9dbec9" o={0.9} seg={40} />
          <Damp exact s={kf(t, [0, 0, 1, 1])} to={[0, -0.9 * (1 - kf(t, [0, 0, 1, 1])), 0.25 * (1 - kf(t, [0, 0, 1, 1]))]}><Flow path={[[0, 0.55, 0.3], ...RELAY, [1.9, -2.2, 0.35], [2.5, -2.4, 0.4]]} n={7} c="#e8b64c" r={0.085} speed={0.3} /></Damp>
        </Part>

        <Part id="response">
          <Nucleus glow={stageWeight(t, 3)} />
          <Damp exact s={stageWeight(t, 3)} to={[0.5 * (1 - stageWeight(t, 3)), -3.0 * (1 - stageWeight(t, 3)), 0.5 * (1 - stageWeight(t, 3))]}>
            <Flow path={[[1.6, -2.7, 0.5], [0.6, -3.05, 0.5], [-0.6, -3.2, 0.5]]} n={4} c="#b5657d" r={0.09} speed={0.4} />
          </Damp>
          <Tag show={stage === 3} p={[0.35, -3.78, 0]} tone="rose">mRNA → tổng hợp protein</Tag>
        </Part>
      </Damp>

      <Tag show={stage === 1} p={[-3.55, -3.85, 0]} tone="amber">1. Tiếp nhận · Reception</Tag>
      <Tag show={stage === 2} p={[-3.55, -3.85, 0]} tone="sky">2. Truyền tín hiệu · khuếch đại dần</Tag>
      <Tag show={stage === 3} p={[-3.55, -3.85, 0]} tone="rose">3. Đáp ứng · Response</Tag>

      <Label id="direct" p={ovL([-3.35, 3.15, 0])} anchor={ovL([-3.35, 2.6, 0.3])} />
      <Label id="paracrine" p={ovL([2.75, 3.15, 0])} anchor={ovL([2.2, 2.55, 0.3])} />
      <Label id="endocrine" p={ovL([-2.85, -3.85, 0])} anchor={ovL([-2.85, -2.95, 0.3])} />
      <Label id="synapse" p={ovL([2.85, -3.85, 0])} anchor={ovL([3.6, -2.6, 0.3])} />
      <Label id="signal" p={cellL([-2.95, 4.35, 0])} anchor={cellL([sigP[0] - 0.27, sigP[1] + 0.12, 0.2])} />
      <Label id="receptor" p={cellL([2.45, 4.05, 0])} anchor={cellL([0.95, 3.45, 0.1])} />
      <Label id="relay" p={cellL([-3.1, -0.5, 0.2])} anchor={cellL([-1.45, 0.0, 0.2])} />
      <Label id="response" p={cellL([4.55, -2.42, 0.2])} anchor={cellL([3.95, -2.42, 0.2])} />
      <Label id="membrane" p={cellL([3.9, 3.0, 0])} anchor={cellL([3.55, 2.3, 0.3])} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'm12_cell_signalling',
  titleVi: 'Truyền tin tế bào',
  titleEn: 'Cell signalling',
  source: 'SGK Sinh học 10 KNTT – Bài 12, tr. 73–76',
  parts,
  stages: [
    { titleVi: 'Bốn cách truyền tin giữa các tế bào', titleEn: 'Four types of cell-to-cell signalling', descVi: 'Truyền tin trực tiếp, cận tiết, nội tiết và qua synapse (hình 12.1).', descEn: 'Direct contact, paracrine, endocrine and synaptic signalling.' },
    { titleVi: 'Tiếp nhận tín hiệu', titleEn: 'Reception', descVi: 'Phân tử tín hiệu liên kết vào protein thụ thể làm thụ thể thay đổi hình dạng.', descEn: 'A signal molecule binds to a receptor protein and changes its shape.' },
    { titleVi: 'Truyền tín hiệu', titleEn: 'Transduction', descVi: 'Chuỗi tương tác phân tử chuyển tiếp tín hiệu từ thụ thể tới các phân tử đích trong tế bào.', descEn: 'A chain of molecular interactions relays the signal from the receptor to target molecules.' },
    { titleVi: 'Đáp ứng', titleEn: 'Response', descVi: 'Tế bào phát tín hiệu điều khiển phiên mã, dịch mã hoặc điều hoà hoạt động của tế bào.', descEn: 'The cell controls transcription, translation or other activities.' },
  ],
  Scene,
  camera: [0, 0.05, 9.9],
  theme: 'daylight',
  autoRotate: false,
  timeline: true,
  sceneCuts: [0], // chuyển cảnh sạch, không morph: tổng quan 4 cách truyền tin → tiếp nhận là cảnh khác; tiếp nhận→truyền→đáp ứng là quá trình thật
  transitionSec: 4,
};
export default def;
