import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ModelDef, Part, Label, M, Ball, Tube, Flow, Tag, Arrow, Damp, kf } from '../engine';
import { OrgBall, Dots, seeded, V3 } from './b11_shared';

const parts: ModelDef['parts'] = [
  { id: 'soma', nameVi: 'Thân neuron', nameEn: 'Cell body (soma)', ipa: '/ˈsəʊmə/', color: '#f59e0b', stages: [0], descVi: 'Chứa nhân và bào quan, là trung tâm dinh dưỡng của neuron; tổng hợp chất dẫn truyền và protein cho sợi trục.', descEn: 'Contains the nucleus and organelles; the metabolic centre of the neuron.' },
  { id: 'dendrite', nameVi: 'Sợi nhánh', nameEn: 'Dendrites', ipa: '/ˈdendraɪts/', color: '#fb923c', stages: [0], descVi: 'Ngắn, phân nhánh nhiều, tiếp nhận xung từ neuron khác và truyền về thân neuron.', descEn: 'Short branched extensions that receive signals and carry them to the cell body.' },
  { id: 'axon', nameVi: 'Sợi trục', nameEn: 'Axon', ipa: '/ˈæksɒn/', color: '#facc15', stages: [0, 1], descVi: 'Dài, dẫn xung thần kinh từ thân tới cúc tận cùng; xung lan truyền không giảm biên độ.', descEn: 'A long extension conducting impulses from the cell body to the terminals without loss of amplitude.' },
  { id: 'myelin', nameVi: 'Bao myelin', nameEn: 'Myelin sheath', ipa: '/ˈmaɪəlɪn ʃiːθ/', color: '#38bdf8', stages: [0, 1], descVi: 'Lớp màng cách điện quấn quanh sợi trục; xung nhảy cóc qua các eo Ranvier nên dẫn truyền nhanh hơn nhiều.', descEn: 'An insulating layer around the axon; impulses jump between nodes, greatly speeding conduction.' },
  { id: 'ranvier', nameVi: 'Eo Ranvier', nameEn: 'Node of Ranvier', ipa: '/nəʊd ɒv ˈrɒnvieɪ/', color: '#0284c7', stages: [0, 1], descVi: 'Khoảng hở giữa hai đoạn myelin, nơi kênh Na⁺ tập trung và điện thế hoạt động được tái tạo.', descEn: 'A gap in the myelin where Na⁺ channels cluster and the action potential is regenerated.' },
  { id: 'terminal', nameVi: 'Cúc tận cùng', nameEn: 'Axon terminals', ipa: '/ˈæksɒn ˈtɜːmɪnlz/', color: '#f43f5e', stages: [0], descVi: 'Đầu sợi trục phân nhánh thành cúc synapse chứa túi chất dẫn truyền, truyền tín hiệu sang tế bào sau.', descEn: 'Branched endings with synaptic vesicles that pass the signal to the next cell.' },
  { id: 'resting', nameVi: 'Điện thế nghỉ −70 mV', nameEn: 'Resting potential', ipa: '/ˈrestɪŋ pəˈtenʃl/', color: '#64748b', stages: [1], descVi: 'Mặt trong màng âm hơn mặt ngoài khoảng 70 mV nhờ bơm Na⁺/K⁺ (3 Na⁺ ra, 2 K⁺ vào) và màng thấm K⁺ nhiều hơn Na⁺.', descEn: 'Inside is about −70 mV relative to outside, maintained by the Na⁺/K⁺ pump and selective permeability.' },
  { id: 'action_potential', nameVi: 'Điện thế hoạt động', nameEn: 'Action potential', ipa: '/ˈækʃn pəˈtenʃl/', color: '#f59e0b', stages: [1], descVi: 'Kích thích đạt ngưỡng mở kênh Na⁺, Na⁺ tràn vào khử cực tới +30…+40 mV; sau đó K⁺ ra tái phân cực. Nguyên lí tất cả hoặc không.', descEn: 'Threshold opens Na⁺ channels, Na⁺ rushes in depolarising to +30…+40 mV; then K⁺ leaves, repolarising the membrane.' },
  { id: 'synapse_pre', nameVi: 'Cúc synapse (trước)', nameEn: 'Presynaptic terminal', ipa: '/ˌpriːsɪˈnæptɪk/', color: '#f43f5e', stages: [2], descVi: 'Chứa túi synapse đựng chất dẫn truyền; xung tới làm kênh Ca²⁺ mở, Ca²⁺ vào kích thích túi giải phóng chất dẫn truyền.', descEn: 'Contains synaptic vesicles; the arriving impulse opens Ca²⁺ channels and triggers transmitter release.' },
  { id: 'calcium', nameVi: 'Ion Ca²⁺', nameEn: 'Calcium ions (Ca²⁺)', ipa: '/ˈkælsiəm/', color: '#22c55e', stages: [2], descVi: 'Ca²⁺ tràn vào cúc tận cùng là tín hiệu làm túi synapse vỡ ra khe synapse, giải phóng chất dẫn truyền.', descEn: 'Ca²⁺ influx triggers synaptic vesicles to release neurotransmitter into the cleft.' },
  { id: 'neurotransmitter', nameVi: 'Chất dẫn truyền thần kinh', nameEn: 'Neurotransmitter', ipa: '/ˌnjʊərəʊtrænzˈmɪtə/', color: '#a855f7', stages: [2], descVi: 'Ví dụ acetylcholine: khuếch tán qua khe synapse, gắn thụ thể màng sau tạo điện thế; sau đó bị phân giải hoặc tái hấp thu.', descEn: 'For example acetylcholine: diffuses across the cleft and binds receptors on the next cell.' },
  { id: 'receptor_post', nameVi: 'Thụ thể màng sau synapse', nameEn: 'Postsynaptic receptors', ipa: '/ˌpəʊstsɪˈnæptɪk/', color: '#7c3aed', stages: [2], descVi: 'Thụ thể đặc hiệu nhận chất dẫn truyền, mở kênh ion làm thay đổi điện thế màng sau, có thể tạo xung mới. Dẫn truyền một chiều.', descEn: 'Specific receptors bind the transmitter and change the postsynaptic potential; transmission is one-way.' },
  { id: 'reflex_receptor', nameVi: 'Thụ thể', nameEn: 'Receptor', ipa: '/rɪˈseptə/', color: '#f59e0b', stages: [3], descVi: 'Tiếp nhận kích thích (nóng, đau, chạm…) và tạo xung thần kinh hướng tâm.', descEn: 'Detects the stimulus and generates a sensory impulse.' },
  { id: 'sensory', nameVi: 'Neuron hướng tâm (cảm giác)', nameEn: 'Sensory neuron', ipa: '/ˈsensəri ˈnjʊərɒn/', color: '#0284c7', stages: [3], descVi: 'Dẫn xung từ thụ thể về trung ương thần kinh (tuỷ sống/não).', descEn: 'Carries impulses from the receptor to the central nervous system.' },
  { id: 'centre', nameVi: 'Trung ương thần kinh', nameEn: 'Central nervous system', ipa: '/ˈsentrəl ˈnɜːvəs ˈsɪstəm/', color: '#f472b6', stages: [3], descVi: 'Tuỷ sống và não bộ xử lí thông tin, thường qua neuron trung gian, rồi phát lệnh đáp ứng.', descEn: 'Spinal cord and brain process information, usually via interneurons, and issue the response.' },
  { id: 'motor', nameVi: 'Neuron li tâm (vận động)', nameEn: 'Motor neuron', ipa: '/ˈməʊtə ˈnjʊərɒn/', color: '#dc2626', stages: [3], descVi: 'Dẫn xung từ trung ương tới cơ quan đáp ứng.', descEn: 'Carries impulses from the centre to the effector.' },
  { id: 'effector', nameVi: 'Cơ quan đáp ứng (cơ)', nameEn: 'Effector (muscle)', ipa: '/ɪˈfektə/', color: '#e11d48', stages: [3], descVi: 'Cơ co hoặc tuyến tiết dịch thực hiện đáp ứng của phản xạ.', descEn: 'Muscle contraction or gland secretion carries out the reflex response.' },
];

/** Xung nhảy cóc eo Ranvier → eo Ranvier: dừng tái tạo điện thế tại mỗi eo,
 *  rồi nhảy nhanh qua đoạn myelin tới eo kế tiếp (không chạy đều dọc sợi) */
const Pulse: React.FC<{ pts: number[]; y?: number; z?: number }> = ({ pts, y = 0, z = 0.55 }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const hops = pts.length - 1;
    const seg = (clock.getElapsedTime() * 0.75) % hops;
    const i = Math.min(hops - 1, Math.floor(seg));
    const f = seg - i;
    if (f < 0.55) {
      // dừng tại eo: điện thế được tái tạo, xung phình sáng
      g.position.set(pts[i], y, z);
      g.scale.setScalar(1 + 0.35 * Math.sin((f / 0.55) * Math.PI));
    } else {
      // nhảy qua đoạn myelin tới eo kế tiếp theo cung nhẹ
      const u = (f - 0.55) / 0.45;
      const e = u * u * (3 - 2 * u);
      g.position.set(pts[i] + (pts[i + 1] - pts[i]) * e, y + Math.sin(u * Math.PI) * 0.38, z);
      g.scale.setScalar(0.8);
    }
  });
  return (
    <group ref={ref}>
      <mesh><sphereGeometry args={[0.17, 20, 14]} /><M c="#fbbf24" e={0.9} r={0.15} /></mesh>
      <mesh><sphereGeometry args={[0.3, 16, 12]} /><meshBasicMaterial color="#fbbf24" transparent opacity={0.3} depthWrite={false} /></mesh>
      <mesh rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.42, 0.035, 12, 40]} /><M c="#f59e0b" e={0.6} /></mesh>
    </group>
  );
};

/** Đoạn sợi trục có bao myelin + eo Ranvier */
const MyelinatedAxon: React.FC<{ x0: number; x1: number; y?: number; r?: number }> = ({ x0, x1, y = 0, r = 0.17 }) => {
  const segs = 5;
  const len = (x1 - x0) / segs;
  return (
    <group>
      <Part id="axon">
        <Tube pts={[[x0 - 0.15, y, 0], [(x0 + x1) / 2, y, 0], [x1 + 0.15, y, 0]]} r={r} c="#facc15" seg={48} />
      </Part>
      <Part id="myelin">
        {Array.from({ length: segs }).map((_, i) => (
          // đoạn myelin chừa hở eo Ranvier ở hai đầu, không phủ kín sợi trục
          <OrgBall key={i} p={[x0 + len * (i + 0.5), y, 0]} r={r * 1.9} c={i % 2 ? '#38bdf8' : '#7dd3fc'} s={[(len / 2 - 0.11) / (r * 1.9), 1, 1]} amp={0.012} />
        ))}
      </Part>
      <Part id="ranvier">
        {Array.from({ length: segs - 1 }).map((_, i) => (
          <mesh key={i} position={[x0 + len * (i + 1), y, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[r * 1.25, 0.045, 12, 36]} /><M c="#0284c7" e={0.35} />
          </mesh>
        ))}
      </Part>
    </group>
  );
};

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  const vesicles = useMemo(() => {
    const rnd = seeded(31);
    return Array.from({ length: 26 }, () => ({ p: [-1.15 + rnd() * 2.3, 0.75 + rnd() * 0.85, 0.35 + rnd() * 0.3] as V3, s: 0.75 + rnd() * 0.7 }));
  }, []);
  const transmitters = useMemo(() => {
    const rnd = seeded(97);
    return Array.from({ length: 30 }, () => ({ p: [-1.5 + rnd() * 3, -0.28 + rnd() * 0.55, 0.45 + rnd() * 0.25] as V3, s: 0.7 + rnd() * 0.8 }));
  }, []);
  return (
    <group>
      {/* Cảnh 0: cấu tạo neuron */}
      <Damp exact s={w(0)}>
        <Part id="dendrite">
          {[[-3.9, 1.35], [-4.05, 0.45], [-3.95, -0.55], [-3.55, -1.45], [-3.15, 1.75]].map(([x, y], i) => (
            <React.Fragment key={i}>
              <Tube pts={[[-2.55, 0.1, 0], [(x - 2.55) / 2 - 0.1, y * 0.55, 0.08], [x, y, 0.12]]} r={0.085 - i * 0.006} c="#fb923c" seg={40} />
              <Ball p={[x, y, 0.12]} r={0.11} c="#fdba74" />
              <Tube pts={[[x, y, 0.12], [x - 0.32, y + (i % 2 ? -0.3 : 0.32), 0.15]]} r={0.045} c="#fb923c" seg={24} />
            </React.Fragment>
          ))}
        </Part>
        <Part id="soma">
          <OrgBall p={[-2.35, 0.1, 0]} r={0.82} c="#fbbf24" o={0.96} s={[1, 1.05, 0.82]} amp={0.025} />
          <OrgBall p={[-2.35, 0.15, 0.42]} r={0.4} c="#b45309" s={[1, 1, 0.62]} />
          <Ball p={[-2.35, 0.15, 0.72]} r={0.17} c="#78350f" />
          {[[-2.75, -0.45], [-1.95, -0.5], [-2.8, 0.62], [-1.9, 0.68]].map(([x, y], i) => (
            <Ball key={i} p={[x, y, 0.55]} r={0.09} c="#f59e0b" />
          ))}
        </Part>
        <Tube pts={[[-1.65, 0.1, 0], [-1.15, 0.12, 0]]} r={0.2} c="#facc15" seg={24} />
        <MyelinatedAxon x0={-1.05} x1={2.55} y={0.12} r={0.17} />
        <Part id="terminal">
          {[[3.55, 0.95], [3.85, 0.25], [3.55, -0.55], [3.15, -1.15]].map(([x, y], i) => (
            <React.Fragment key={i}>
              <Tube pts={[[2.65, 0.12, 0], [3.1, y * 0.55, 0.08], [x, y, 0.12]]} r={0.07} c="#facc15" seg={36} />
              <OrgBall p={[x + 0.12, y, 0.14]} r={0.24} c="#f43f5e" s={[1.15, 0.9, 0.8]} />
              <Ball p={[x + 0.12, y, 0.34]} r={0.09} c="#fda4af" />
            </React.Fragment>
          ))}
        </Part>
        <Flow path={[[-3.3, 0.6, 0.45], [-2.4, 0.35, 0.55], [-0.6, 0.35, 0.55], [1.4, 0.35, 0.55], [3.2, 0.45, 0.5]]} n={6} c="#fbbf24" r={0.065} speed={0.32} />
        <Tag show={stage === 0} p={[0.75, -1.35, 0]} tone="sky">Xung: nhánh → thân → trục → cúc tận cùng</Tag>
      </Damp>

      {/* Cảnh 1: điện thế hoạt động chạy */}
      <Damp exact s={w(1)}>
        <MyelinatedAxon x0={-3.3} x1={3.3} y={0.15} r={0.24} />
        {/* xung nhảy qua đúng các eo Ranvier x = −1,98; −0,66; 0,66; 1,98 */}
        <Pulse pts={[-3.3, -1.98, -0.66, 0.66, 1.98, 3.3]} y={0.15} z={0.62} />
        {/* Na⁺ vào, K⁺ ra CHỈ tại eo Ranvier (kênh ion tập trung ở eo,
            đoạn myelin cách điện không trao đổi ion) */}
        {[-1.98, -0.66, 0.66, 1.98].map((x, i) => (
          <React.Fragment key={i}>
            <Ball p={[x - 0.14, 1.02, 0.35]} r={0.11} c="#22c55e" />
            <Ball p={[x + 0.14, -0.78, 0.35]} r={0.11} c="#a855f7" />
            <Arrow a={[x - 0.14, 0.85, 0.42]} b={[x - 0.05, 0.52, 0.45]} c="#22c55e" r={0.032} />
            <Arrow a={[x + 0.05, -0.22, 0.45]} b={[x + 0.14, -0.58, 0.42]} c="#a855f7" r={0.032} />
          </React.Fragment>
        ))}
        <Tag show={stage === 1} p={[-3.5, 1.3, 0]} tone="emerald">Na⁺ vào · khử cực</Tag>
        <Tag show={stage === 1} p={[2.6, -1.45, 0]} tone="slate">K⁺ ra · tái phân cực</Tag>
        <Tag show={stage === 1} p={[-3.15, -1.45, 0]} tone="slate">Nghỉ −70 mV</Tag>
        <Tag show={stage === 1} p={[0, 2.15, 0]} tone="amber">Điện thế hoạt động +30…+40 mV · tất cả hoặc không</Tag>
        <Part id="resting"><Ball p={[-3.75, -0.75, 0.3]} r={0.16} c="#64748b" /></Part>
        <Part id="action_potential"><Ball p={[0, 1.72, 0.3]} r={0.16} c="#f59e0b" /></Part>
      </Damp>

      {/* Cảnh 2: synapse */}
      <Damp exact s={w(2)}>
        <Part id="synapse_pre">
          <Tube pts={[[0, 2.9, 0], [0, 2.15, 0.05], [0, 1.7, 0.1]]} r={0.34} c="#facc15" seg={32} />
          <OrgBall p={[0, 1.05, 0.1]} r={1.05} c="#f43f5e" o={0.94} s={[1.55, 0.95, 0.72]} amp={0.02} />
          <Dots items={vesicles} r={0.11} c="#fda4af" />
          {[-0.95, -0.32, 0.32, 0.95].map((x, i) => (
            <OrgBall key={i} p={[x, 0.28, 0.55]} r={0.16} c="#0ea5e9" s={[0.8, 1.25, 0.7]} />
          ))}
        </Part>
        <Part id="calcium">
          {[-0.95, -0.32, 0.32, 0.95].map((x, i) => (
            <React.Fragment key={i}>
              <Ball p={[x, 0.62, 0.72]} r={0.1} c="#22c55e" />
              <Arrow a={[x, 0.48, 0.72]} b={[x, 0.12, 0.68]} c="#22c55e" r={0.03} />
            </React.Fragment>
          ))}
          <Flow path={[[-1.9, 1.7, 0.6], [-1.35, 1.0, 0.7], [-0.95, 0.62, 0.72]]} n={3} c="#4ade80" r={0.065} speed={0.5} />
        </Part>
        <Part id="neurotransmitter">
          <Dots items={transmitters} r={0.075} c="#c084fc" />
          <Flow path={[[0, 0.25, 0.65], [0.15, -0.25, 0.7], [0.3, -0.72, 0.68]]} n={4} c="#c084fc" r={0.06} speed={0.5} />
          <Flow path={[[-0.9, 0.2, 0.65], [-1.05, -0.3, 0.7], [-1.15, -0.72, 0.68]]} n={3} c="#c084fc" r={0.06} speed={0.5} offset={0.4} />
        </Part>
        {/* màng sau */}
        <OrgBall p={[0, -1.55, 0]} r={1.15} c="#ddd6fe" o={0.55} s={[1.9, 0.72, 0.62]} amp={0.015} />
        <Part id="receptor_post">
          {[-1.35, -0.7, 0, 0.7, 1.35].map((x, i) => (
            <group key={i} position={[x, -0.92, 0.5]}>
              <OrgBall p={[-0.11, 0, 0]} r={0.15} c="#7c3aed" s={[0.75, 1.35, 0.7]} rot={[0, 0, 0.22]} />
              <OrgBall p={[0.11, 0, 0]} r={0.15} c="#8b5cf6" s={[0.75, 1.35, 0.7]} rot={[0, 0, -0.22]} />
              <Ball p={[0, 0.3, 0.08]} r={0.075} c="#c084fc" />
            </group>
          ))}
        </Part>
        <Tag show={stage === 2} p={[2.85, 0.05, 0]} tone="slate">Khe synapse</Tag>
        <Tag show={stage === 2} p={[0, -2.65, 0]} tone="slate">Màng sau synapse · dẫn truyền một chiều ↓</Tag>
      </Damp>

      {/* Cảnh 3: cung phản xạ */}
      <Damp exact s={w(3)}>
        {/* thụ thể ở da */}
        <Part id="reflex_receptor">
          <OrgBall p={[-3.35, -0.55, 0]} r={0.85} c="#fcd9b8" o={0.95} s={[1.05, 1.25, 0.6]} amp={0.02} />
          <Ball p={[-3.35, -0.35, 0.52]} r={0.2} c="#f59e0b" />
          <Ball p={[-3.35, 1.15, 0.3]} r={0.3} c="#f97316" />
          <Ball p={[-3.35, 1.15, 0.55]} r={0.19} c="#fde68a" />
          <Arrow a={[-3.35, 0.72, 0.45]} b={[-3.35, 0.05, 0.5]} c="#f97316" r={0.04} />
        </Part>
        <Part id="sensory">
          <Tube pts={[[-3.1, -0.35, 0.25], [-2.0, 0.15, 0.3], [-0.95, 0.35, 0.3]]} r={0.11} c="#0284c7" seg={48} />
          <OrgBall p={[-1.85, 0.32, 0.35]} r={0.3} c="#38bdf8" s={[1.1, 0.9, 0.75]} />
          <Flow path={[[-3.1, -0.35, 0.45], [-2.0, 0.15, 0.5], [-0.95, 0.35, 0.5]]} n={5} c="#7dd3fc" r={0.065} speed={0.55} />
        </Part>
        {/* tuỷ sống cắt ngang */}
        <Part id="centre">
          <OrgBall p={[0, 0.15, 0]} r={1.02} c="#fbcfe8" o={0.92} s={[1, 1.12, 0.62]} amp={0.015} />
          <OrgBall p={[-0.3, 0.42, 0.42]} r={0.34} c="#f472b6" s={[0.75, 1.15, 0.5]} rot={[0, 0, 0.35]} />
          <OrgBall p={[0.3, 0.42, 0.42]} r={0.34} c="#f472b6" s={[0.75, 1.15, 0.5]} rot={[0, 0, -0.35]} />
          <OrgBall p={[-0.28, -0.3, 0.42]} r={0.3} c="#ec4899" s={[0.8, 1.05, 0.5]} rot={[0, 0, -0.3]} />
          <OrgBall p={[0.28, -0.3, 0.42]} r={0.3} c="#ec4899" s={[0.8, 1.05, 0.5]} rot={[0, 0, 0.3]} />
          <Tube pts={[[-0.55, 0.35, 0.5], [0, 0.05, 0.55], [0.55, -0.25, 0.5]]} r={0.06} c="#a855f7" seg={36} />
        </Part>
        <Part id="motor">
          <Tube pts={[[0.95, -0.25, 0.3], [2.0, -0.05, 0.3], [3.0, -0.35, 0.3]]} r={0.11} c="#dc2626" seg={48} />
          <OrgBall p={[1.85, 0.12, 0.35]} r={0.3} c="#f87171" s={[1.1, 0.9, 0.75]} />
          <Flow path={[[0.95, -0.25, 0.5], [2.0, -0.05, 0.5], [3.0, -0.35, 0.5]]} n={5} c="#fca5a5" r={0.065} speed={0.55} offset={0.35} />
        </Part>
        <Part id="effector">
          <group position={[3.55, -0.55, 0]}>
            {[-0.42, 0, 0.42].map((dx, i) => (
              <OrgBall key={i} p={[dx, 0, 0.1]} r={0.42} c={i === 1 ? '#e11d48' : '#fb7185'} s={[0.62, 1.65, 0.62]} amp={0.015} />
            ))}
            <Tube pts={[[0, 0.85, 0.25], [0, 1.25, 0.25]]} r={0.09} c="#f8fafc" seg={20} />
          </group>
          <Arrow a={[3.55, 0.75, 0.5]} b={[3.55, 1.35, 0.5]} c="#e11d48" r={0.045} />
        </Part>
        <Tag show={stage === 3} p={[-3.35, 1.85, 0]} tone="amber">Kích thích nóng</Tag>
        <Tag show={stage === 3} p={[0, -1.65, 0]} tone="slate">Tuỷ sống (cắt ngang)</Tag>
        <Tag show={stage === 3} p={[3.55, -1.85, 0]} tone="rose">Cơ co</Tag>
      </Damp>

      <Label id="dendrite" p={[-3.55, 2.15, 0]} anchor={[-3.6, 1.35, 0.2]} />
      <Label id="soma" p={[-2.35, -1.75, 0.3]} anchor={[-2.35, -0.75, 0.4]} />
      <Label id="axon" p={[kf(t, [0.75, 0, 5.5, 5.5]), kf(t, [1.15, -2.15, 0, 0]), 0.3]} anchor={[kf(t, [0.75, 0, 5.5, 5.5]), kf(t, [0.35, -0.15, 0, 0]), 0.3]} onlySelected />
      <Label id="myelin" p={[kf(t, [1.9, 2.35, 5.5, 5.5]), kf(t, [1.2, 1.45, 0, 0]), 0.3]} anchor={[kf(t, [1.85, 2.2, 5.5, 5.5]), kf(t, [0.4, 0.55, 0, 0]), 0.3]} />
      <Label id="ranvier" p={[kf(t, [-0.35, -2.35, 5.5, 5.5]), kf(t, [1.25, 1.5, 0, 0]), 0.3]} anchor={[kf(t, [-0.33, -1.98, 5.5, 5.5]), kf(t, [0.35, 0.5, 0, 0]), 0.3]} />
      <Label id="terminal" p={[3.75, 1.85, 0]} anchor={[3.7, 1.0, 0.25]} />
      <Label id="resting" p={[-3.35, -2.15, 0.3]} anchor={[-3.7, -0.85, 0.35]} onlySelected />
      <Label id="action_potential" p={[0, 2.85, 0.3]} anchor={[0, 1.85, 0.35]} onlySelected />
      <Label id="synapse_pre" p={[-2.95, 1.55, 0.3]} anchor={[-1.35, 1.15, 0.4]} />
      <Label id="calcium" p={[2.95, 1.55, 0.4]} anchor={[1.0, 0.62, 0.7]} />
      <Label id="neurotransmitter" p={[-3.05, -0.15, 0.5]} anchor={[-1.45, -0.05, 0.6]} />
      <Label id="receptor_post" p={[3.0, -1.15, 0.5]} anchor={[1.4, -0.92, 0.55]} />
      <Label id="reflex_receptor" p={[-3.35, -2.15, 0.3]} anchor={[-3.35, -1.25, 0.4]} />
      <Label id="sensory" p={[-1.9, 1.25, 0.4]} anchor={[-1.9, 0.55, 0.45]} />
      <Label id="centre" p={[0, 1.95, 0.3]} anchor={[0, 1.2, 0.4]} />
      <Label id="motor" p={[2.0, 1.25, 0.4]} anchor={[2.0, 0.35, 0.45]} />
      <Label id="effector" p={[3.55, 2.0, 0.3]} anchor={[3.55, 1.35, 0.45]} onlySelected />
      {stage === 3 && <Tag p={[0, -2.75, 0]} tone="slate">Thụ thể → hướng tâm → trung ương → li tâm → cơ</Tag>}
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m17_neuron',
  titleVi: 'Cảm ứng ở động vật – neuron và synapse',
  titleEn: 'Responsiveness in Animals – Neuron and Synapse',
  source: 'SGK Sinh học 11 KNTT – Bài 17 (tr. 103, 106)',
  parts,
  stages: [
    { titleVi: 'Cấu tạo neuron', titleEn: 'Structure of a neuron', descVi: 'Sợi nhánh nhận xung, thân neuron xử lí dinh dưỡng, sợi trục có bao myelin dẫn xung nhảy cóc tới cúc tận cùng.', descEn: 'Dendrites receive, the soma maintains the cell, and the myelinated axon conducts impulses to the terminals.' },
    { titleVi: 'Điện thế hoạt động', titleEn: 'Action potential', descVi: 'Nghỉ −70 mV; đạt ngưỡng, Na⁺ vào khử cực +30…+40 mV, K⁺ ra tái phân cực; xung chạy dọc sợi trục, nhảy qua eo Ranvier.', descEn: 'Resting −70 mV; at threshold Na⁺ rushes in, then K⁺ leaves; the impulse travels and jumps between nodes.' },
    { titleVi: 'Dẫn truyền qua synapse', titleEn: 'Synaptic transmission', descVi: 'Xung tới cúc tận cùng mở kênh Ca²⁺; Ca²⁺ vào làm túi synapse giải phóng chất dẫn truyền gắn thụ thể màng sau.', descEn: 'The impulse opens Ca²⁺ channels; Ca²⁺ triggers neurotransmitter release onto postsynaptic receptors.' },
    { titleVi: 'Cung phản xạ', titleEn: 'Reflex arc', descVi: 'Thụ thể → neuron hướng tâm → trung ương (tuỷ sống) → neuron li tâm → cơ quan đáp ứng (cơ co).', descEn: 'Receptor → sensory neuron → centre → motor neuron → effector.' },
  ],
  Scene,
  camera: [0, 0.3, 9.8],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
};
export default def;
