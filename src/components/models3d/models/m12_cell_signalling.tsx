import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ModelDef, Part, Label, Ball, Rod, Tube, Damp, Flow, Tag, Caps, Bob } from '../engine';

type V3 = [number, number, number];

const parts: ModelDef['parts'] = [
  { id: 'direct', nameVi: 'Truyền tin trực tiếp', nameEn: 'Direct contact (gap junction)', ipa: '/dəˈrekt ˈkɒntækt/', color: '#38bdf8', stages: [0], descVi: 'Tín hiệu truyền trực tiếp giữa các tế bào liền kề qua mối liên kết hở.', descEn: 'Signals pass directly between neighbouring cells through gap junctions.' },
  { id: 'paracrine', nameVi: 'Truyền tin cận tiết', nameEn: 'Paracrine signalling', ipa: '/ˈpærəkrɪn ˈsɪɡnəlɪŋ/', color: '#a78bfa', stages: [0], descVi: 'Tế bào tiết phân tử tín hiệu truyền cho các tế bào lân cận.', descEn: 'A cell releases signals that act on nearby cells.' },
  { id: 'endocrine', nameVi: 'Truyền tin nội tiết', nameEn: 'Endocrine signalling', ipa: '/ˈendəʊkraɪn ˈsɪɡnəlɪŋ/', color: '#ef4444', stages: [0], descVi: 'Hormone được tiết vào máu, truyền tới các tế bào đích ở xa.', descEn: 'Hormones are released into the blood and reach distant target cells.' },
  { id: 'synapse', nameVi: 'Truyền tin qua synapse', nameEn: 'Synaptic signalling', ipa: '/sɪˈnæptɪk ˈsɪɡnəlɪŋ/', color: '#f59e0b', stages: [0], descVi: 'Chất dẫn truyền xung thần kinh được truyền qua khe synapse giữa tế bào thần kinh và tế bào đích.', descEn: 'Neurotransmitters cross the synapse between a nerve cell and its target cell.' },
  { id: 'signal', nameVi: 'Phân tử tín hiệu', nameEn: 'Signal molecule', ipa: '/ˈsɪɡnəl ˈmɒlɪkjuːl/', color: '#facc15', stages: [1, 2, 3], descVi: 'Chủ yếu là tín hiệu hoá học: amino acid, peptide, protein, nucleotide, hormone, thậm chí khí NO.', descEn: 'Mostly chemical signals: amino acids, peptides, proteins, nucleotides, hormones, even NO gas.' },
  { id: 'receptor', nameVi: 'Thụ thể', nameEn: 'Receptor', ipa: '/rɪˈseptə/', color: '#22c55e', stages: [1, 2, 3], descVi: 'Protein xuyên màng (hoặc trong tế bào chất); liên kết với tín hiệu phù hợp như chìa khoá với ổ khoá rồi thay đổi cấu hình, chuyển sang trạng thái hoạt động.', descEn: 'A protein that binds a matching signal like a lock and key, then changes shape and becomes active.' },
  { id: 'relay', nameVi: 'Chuỗi protein truyền tin', nameEn: 'Relay molecules', ipa: '/ˈriːleɪ ˈmɒlɪkjuːlz/', color: '#38bdf8', stages: [2, 3], descVi: 'Thụ thể hoạt động lại hoạt hoá phân tử liền kề… cho tới phân tử đích cuối cùng – sự chuyển đổi tín hiệu trong tế bào.', descEn: 'The active receptor activates the next molecule, and so on, until the final target – signal transduction.' },
  { id: 'response', nameVi: 'Đáp ứng của tế bào', nameEn: 'Cellular response', ipa: '/ˈseljələ rɪˈspɒns/', color: '#f472b6', stages: [3], descVi: 'Đóng/mở gene (phiên mã, dịch mã), thay đổi chuyển hoá, hình dạng, vận động hoặc phân bào. Cùng một tín hiệu có thể gây đáp ứng khác nhau ở các tế bào khác nhau.', descEn: 'Turning genes on or off, changing metabolism, shape, movement or division; one signal can cause different responses.' },
  { id: 'membrane', nameVi: 'Màng tế bào đích', nameEn: 'Target cell membrane', ipa: '/ˈtɑːɡɪt sel ˈmembreɪn/', color: '#7dd3fc', stages: [1, 2, 3], descVi: 'Tế bào đích có thụ thể phù hợp mới tiếp nhận được tín hiệu.', descEn: 'Only a target cell with the right receptor can receive the signal.' },
];

const Cell: React.FC<{ p: V3; r?: number; c?: string }> = ({ p, r = 0.45, c = '#7dd3fc' }) => (
  <group position={p}>
    <Ball r={r} c={c} o={0.78} />
    <Ball r={r * 0.38} c="#6366f1" />
    <Ball p={[r * 0.45, r * 0.3, r * 0.4]} r={r * 0.16} c="#fda4af" />
  </group>
);

/** Cụm protein truyền tin dạng đám mây mềm, phát sáng lan dần + khuếch đại */
const Cloud: React.FC<{ p: V3; i: number; on: boolean; c: string }> = ({ p, i, on, c }) => {
  const R = 0.19 + i * 0.05;
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * 2.0 - i * 0.65;
    const s = on ? 1 + Math.max(0, Math.sin(t)) * 0.16 : 0.94;
    ref.current.scale.setScalar(s);
  });
  return (
    <group position={p}>
      <group ref={ref}>
        <Ball r={R} c={c} />
        <Ball p={[R * 0.75, R * 0.45, 0]} r={R * 0.72} c={c} />
        <Ball p={[-R * 0.7, R * 0.5, 0.05]} r={R * 0.66} c={c} />
        <Ball p={[R * 0.25, -R * 0.7, 0.1]} r={R * 0.62} c={c} />
      </group>
      {on && <Ball r={R + 0.14} c={c} o={0.18} />}
    </group>
  );
};

const RELAY: V3[] = [[0.35, 0.45, 0], [-0.45, -0.05, 0.1], [0.4, -0.6, 0], [-0.25, -1.15, 0.1]];
const RELAY_C = ['#6ee7b7', '#7dd3fc', '#fde68a', '#f9a8d4'];

const Scene: ModelDef['Scene'] = ({ stage }) => {
  const overview = stage === 0;
  const docked = stage >= 1;
  const dnaPts = useMemo(() => {
    const a: V3[] = [], b: V3[] = [];
    for (let i = 0; i <= 24; i++) {
      const t = i * 0.42, x = -0.55 + i * 0.046;
      a.push([x, Math.cos(t) * 0.17, 0.42 + Math.sin(t) * 0.1]);
      b.push([x, Math.cos(t + Math.PI) * 0.17, 0.42 + Math.sin(t + Math.PI) * 0.1]);
    }
    return { a, b };
  }, []);
  return (
    <group>
      {/* Tổng quan 4 cách truyền tin */}
      <Damp s={overview ? 1 : 0}>
        <group position={[-3.15, 1.0, 0]}>
          <Part id="direct">
            <Cell p={[-0.48, 0, 0]} />
            <Cell p={[0.48, 0, 0]} />
            <Caps len={0.22} r={0.07} c="#38bdf8" rot={[0, 0, Math.PI / 2]} />
            <Flow path={[[-0.32, 0, 0], [0, 0, 0], [0.32, 0, 0]]} n={2} c="#fde047" r={0.05} speed={0.6} />
          </Part>
        </group>
        <group position={[-1.05, 1.0, 0]}>
          <Part id="paracrine">
            <Cell p={[0, 0, 0]} c="#ddd6fe" />
            <Cell p={[1.05, 0.4, 0]} />
            <Cell p={[1.05, -0.5, 0]} />
            <Flow path={[[0.32, 0.05, 0], [0.65, 0.25, 0], [0.82, 0.35, 0]]} n={3} c="#fde047" r={0.05} speed={0.5} />
            <Flow path={[[0.32, -0.1, 0], [0.65, -0.35, 0], [0.82, -0.45, 0]]} n={3} c="#fde047" r={0.05} speed={0.5} offset={0.4} />
          </Part>
        </group>
        <group position={[1.75, 1.0, 0]}>
          <Part id="endocrine">
            <Cell p={[-0.45, 0.6, 0]} c="#fecaca" />
            <Tube pts={[[-1.0, 0, 0], [0, -0.12, 0], [0.9, 0, 0], [1.6, -0.32, 0]]} r={0.17} c="#f87171" o={0.5} seg={72} />
            <Flow path={[[-0.45, 0.22, 0], [-0.1, -0.06, 0], [0.9, 0, 0], [1.5, -0.28, 0]]} n={4} c="#fde047" r={0.06} speed={0.3} />
            <Cell p={[1.7, -0.85, 0]} />
          </Part>
        </group>
        <group position={[-1.05, -1.35, 0]}>
          <Part id="synapse">
            <Ball p={[-1.7, 0, 0]} r={0.42} c="#fcd34d" />
            <Ball p={[-1.85, 0.3, 0.15]} r={0.2} c="#fbbf24" />
            <Tube pts={[[-1.3, 0, 0], [-0.4, 0.12, 0], [0.45, 0, 0]]} r={0.08} c="#f59e0b" seg={64} />
            <Ball p={[0.62, 0, 0]} r={0.2} c="#fbbf24" />
            <Cell p={[1.45, 0, 0]} r={0.52} />
            <Flow path={[[0.78, 0, 0], [0.92, 0.02, 0], [1.02, 0, 0]]} n={3} c="#fde047" r={0.04} speed={0.8} />
          </Part>
        </group>
      </Damp>

      {/* Truyền tin trong tế bào: thụ thể chữ Y xuyên màng như hình tham chiếu */}
      <Damp s={overview ? 0 : 1}>
        <Part id="membrane">
          {Array.from({ length: 19 }).map((_, i) => {
            const x = -3.6 + i * 0.4;
            if (Math.abs(x) < 0.5) return null;
            const y = 1.55 + Math.cos(x * 0.55) * 0.1;
            return (
              <group key={i}>
                <Ball p={[x, y + 0.3, 0]} r={0.16} c="#7dd3fc" seg={20} />
                <Ball p={[x, y - 0.3, 0]} r={0.16} c="#38bdf8" seg={20} />
                <Tube pts={[[x - 0.05, y + 0.18, 0], [x - 0.08, y, 0], [x - 0.05, y - 0.18, 0]]} r={0.026} c="#bae6fd" seg={20} />
                <Tube pts={[[x + 0.05, y + 0.18, 0], [x + 0.08, y, 0], [x + 0.05, y - 0.18, 0]]} r={0.026} c="#bae6fd" seg={20} />
              </group>
            );
          })}
          <Tag show p={[-2.85, 2.35, 0]} tone="sky">Ngoài tế bào</Tag>
          <Tag show p={[-2.85, 0.8, 0]} tone="slate">Tế bào chất</Tag>
        </Part>
        <Part id="receptor">
          {/* Hai nhánh chữ Y ngoài màng, thân xuyên lớp kép, đuôi trong tế bào chất */}
          <Tube pts={[[-0.42, 2.55, 0], [-0.3, 2.1, 0], [-0.12, 1.65, 0], [-0.1, 1.05, 0], [-0.22, 0.62, 0.05]]} r={0.14} c="#c4b5fd" seg={72} />
          <Tube pts={[[0.42, 2.55, 0], [0.3, 2.1, 0], [0.12, 1.65, 0], [0.1, 1.05, 0], [0.22, 0.62, 0.05]]} r={0.14} c="#a78bfa" seg={72} />
          <Ball p={[-0.42, 2.58, 0]} r={0.15} c="#ddd6fe" />
          <Ball p={[0.42, 2.58, 0]} r={0.15} c="#ddd6fe" />
          <Ball p={[-0.24, 0.58, 0.05]} r={0.11} c="#bbf7d0" />
          <Ball p={[0.24, 0.58, 0.05]} r={0.11} c="#bbf7d0" />
        </Part>
        <Part id="signal">
          <Damp to={docked ? [-0.28, 2.72, 0.1] : [1.9, 3.1, 0]}>
            <Bob amp={docked ? 0 : 0.09}>
              <Ball r={0.17} c="#fed7aa" />
              <Ball p={[0.18, 0.1, 0.05]} r={0.13} c="#fdba74" />
              <Ball p={[-0.15, 0.12, 0]} r={0.12} c="#ffedd5" />
              <Ball p={[0.05, -0.15, 0.08]} r={0.12} c="#fdba74" />
            </Bob>
          </Damp>
        </Part>
        <Part id="relay">
          {RELAY.map((p, i) => <Cloud key={i} p={p} i={i} on={stage >= 2} c={RELAY_C[i]} />)}
          {RELAY.slice(0, -1).map((p, i) => (
            <Tube key={`r${i}`} pts={[p, [(p[0] + RELAY[i + 1][0]) / 2 + 0.18, (p[1] + RELAY[i + 1][1]) / 2, 0.15], RELAY[i + 1]]} r={0.035} c="#bae6fd" o={0.75} seg={40} />
          ))}
          {stage >= 2 && <Flow path={[[0.2, 0.6, 0.15], ...RELAY, [-0.1, -1.55, 0.15]]} n={5} c="#fde047" r={0.055} speed={0.32} />}
        </Part>
        <Part id="response">
          <group position={[0, -2.15, 0]}>
            <Ball r={0.72} c="#a5b4fc" o={0.72} s={[1.15, 0.92, 0.9]} />
            <Ball r={0.58} c="#e0e7ff" o={0.5} s={[1.15, 0.92, 0.9]} />
            <Tube pts={dnaPts.a} r={0.05} c="#ec4899" seg={90} />
            <Tube pts={dnaPts.b} r={0.05} c="#f472b6" seg={90} />
            {dnaPts.a.filter((_, i) => i % 3 === 0).map((p, i) => (
              <Rod key={i} a={p} b={dnaPts.b[i * 3]} r={0.028} c={i % 2 ? '#7dd3fc' : '#f9a8d4'} />
            ))}
            {stage === 3 && <Flow path={[[0.6, 0.25, 0.3], [1.25, 0.55, 0.3], [2.0, 0.85, 0.3]]} n={3} c="#f472b6" r={0.06} speed={0.35} />}
          </group>
        </Part>
      </Damp>

      {/* Thẻ bước đặt xa nhãn màng (I8): 1.Tiếp nhận bên trái trên, nhãn màng bên phải */}
      <Tag show={stage === 1} p={[-3.15, 3.1, 0]} tone="amber">1. Tiếp nhận · Reception</Tag>
      <Tag show={stage === 2} p={[1.95, 0.05, 0]} tone="sky">2. Truyền tín hiệu · khuếch đại dần</Tag>
      <Tag show={stage === 3} p={[1.85, -1.85, 0]} tone="rose">3. Đáp ứng · Response</Tag>

      <Label id="direct" p={[-3.15, 1.85, 0]} anchor={[-3.15, 1.45, 0]} />
      <Label id="paracrine" p={[-0.55, 2.0, 0]} anchor={[-0.6, 1.5, 0]} />
      <Label id="endocrine" p={[2.15, 2.15, 0]} anchor={[2.0, 1.6, 0]} />
      <Label id="synapse" p={[-1.05, -0.55, 0]} anchor={[-1.05, -1.05, 0]} />
      <Label id="signal" p={docked ? [-1.05, 3.2, 0] : [1.9, 3.75, 0]} anchor={docked ? [-0.35, 2.8, 0] : [1.9, 3.25, 0]} />
      <Label id="receptor" p={[1.2, 2.55, 0.2]} anchor={[0.42, 2.45, 0]} />
      <Label id="relay" p={[-1.55, -0.35, 0.2]} anchor={[-0.55, -0.15, 0.1]} />
      <Label id="response" p={[-1.7, -2.25, 0.2]} anchor={[-0.75, -2.15, 0.2]} />
      <Label id="membrane" p={[3.25, 2.75, 0]} anchor={[2.85, 1.95, 0]} />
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
  camera: [0, 0.35, 10.2],
  autoRotate: false,
};
export default def;
