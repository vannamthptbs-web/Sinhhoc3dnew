import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ModelDef, Part, Label, Flow, Tag, Arrow, Damp, kf } from '../engine';
import { AxonCloseup, BrainSpinalGLB, MicroDots, MuscleReal, NeuronReal, SkinBlock, SpinalCross, SynapseReal } from '../kits/c2b';
import { TissueBlob } from '../kits/organ';
import { BrainstemReal } from '../kits/c2r4';

const parts: ModelDef['parts'] = [
  { id: 'brain', nameVi: 'Não bộ và tuỷ sống', nameEn: 'Brain and spinal cord', ipa: '/breɪn/', color: '#d69a90', stages: [0], descVi: 'Trung ương thần kinh gồm não bộ và tuỷ sống, tạo bởi hàng tỉ neuron liên kết với nhau.', descEn: 'The central nervous system — brain and spinal cord — is built from billions of interconnected neurons.' },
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


/** Xung nhảy cóc eo Ranvier → eo Ranvier: dừng tái tạo tại mỗi eo,
 *  rồi nhảy nhanh qua đoạn myelin (không chạy đều, không trao đổi ion ở myelin) */
const Pulse: React.FC<{ pts: number[]; y?: number; z?: number }> = ({ pts, y = 0, z = 0.62 }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const hops = pts.length - 1;
    const seg = (clock.getElapsedTime() * 0.7) % hops;
    const i = Math.min(hops - 1, Math.floor(seg));
    const f = seg - i;
    if (f < 0.55) {
      g.position.set(pts[i], y, z);
      g.scale.setScalar(1 + 0.4 * Math.sin((f / 0.55) * Math.PI));
    } else {
      const u = (f - 0.55) / 0.45;
      const e = u * u * (3 - 2 * u);
      g.position.set(pts[i] + (pts[i + 1] - pts[i]) * e, y + Math.sin(u * Math.PI) * 0.42, z);
      g.scale.setScalar(0.75);
    }
  });
  return (
    <group ref={ref}>
      <TissueBlob p={[0, 0, 0]} r={0.17} c="#fbbf24" seed={201} rough={0.25} />
      <TissueBlob p={[0, 0, -0.06]} r={0.3} c="#fbbf24" o={0.28} seed={202} rough={0.2} />
    </group>
  );
};

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  const nodes = [-2.2, 0, 2.2];
  return (
    <group>
      {/* Cảnh 0: não + tuỷ sống HRA và một neuron phóng đại */}
      <Damp exact s={w(0)}>
        <BrainSpinalGLB p={[-3.35, 0.45, -0.5]} s={0.94} region="both" rot={[0, 0.5, 0]} />
        {/* Tiểu não · cầu não · hành não thật BodyParts3D tách riêng
            (não Allen HRA gộp lưới, không tách nhãn ba phần này) */}
        <BrainstemReal p={[-3.35, -2.05, 0.25]} s={0.92} />
        <Tag show={stage === 0} p={[-3.35, -2.72, 0.3]} tone="rose">Tiểu não · cầu não · hành não</Tag>
        <NeuronReal p={[0.05, -0.1, 0.15]} s={0.86} />
        <Flow path={[[-1.9, 0.75, 0.6], [-0.7, 0.35, 0.7], [0.9, 0.25, 0.7], [2.6, 0.2, 0.65], [4.15, 0.35, 0.6]]}
          n={6} c="#fbbf24" r={0.06} speed={0.3} />
        <Tag show={stage === 0} p={[1.15, -1.95, 0]} tone="sky">Xung: sợi nhánh → thân → sợi trục → cúc tận cùng</Tag>
      </Damp>

      {/* Cảnh 1: điện thế hoạt động — Na+ vào, K+ ra CHỈ ở eo Ranvier */}
      <Damp exact s={w(1)}>
        <AxonCloseup p={[0, 0.05, 0]} s={1.02} />
        <Pulse pts={[-3.55, -2.2, 0, 2.2, 3.55]} y={0.05} z={0.72} />
        {nodes.map((x, i) => (
          <React.Fragment key={i}>
            <MicroDots r={0.1} items={[
              { p: [x - 0.16, 1.28, 0.4], c: '#22c55e' }, { p: [x + 0.14, 1.42, 0.35], c: '#4ade80' },
              { p: [x - 0.1, -1.3, 0.4], c: '#a855f7' }, { p: [x + 0.18, -1.18, 0.35], c: '#c084fc' },
            ]} />
            <Arrow a={[x - 0.12, 1.08, 0.48]} b={[x - 0.04, 0.62, 0.5]} c="#16a34a" r={0.035} />
            <Arrow a={[x + 0.06, -0.58, 0.5]} b={[x + 0.14, -1.02, 0.48]} c="#9333ea" r={0.035} />
          </React.Fragment>
        ))}
        <Tag show={stage === 1} p={[-2.2, 2.05, 0]} tone="emerald">Na⁺ vào · khử cực (chỉ ở eo)</Tag>
        <Tag show={stage === 1} p={[2.2, -2.05, 0]} tone="slate">K⁺ ra · tái phân cực (chỉ ở eo)</Tag>
        <Tag show={stage === 1} p={[-3.3, -1.7, 0]} tone="slate">Nghỉ −70 mV</Tag>
        <Tag show={stage === 1} p={[0.6, 2.35, 0]} tone="amber">Điện thế hoạt động +30…+40 mV · tất cả hoặc không</Tag>
        <Part id="resting"><TissueBlob p={[-3.85, -1.05, 0.35]} r={0.16} c="#64748b" seed={203} /></Part>
        <Part id="action_potential"><TissueBlob p={[0, 1.78, 0.35]} r={0.16} c="#f59e0b" seed={204} /></Part>
      </Damp>

      {/* Cảnh 2: synapse */}
      <Damp exact s={w(2)}>
        <SynapseReal p={[0, 0.05, 0]} s={1.05} />
        <Part id="calcium">
          {[-1.0, -0.35, 0.35, 1.0].map((x, i) => (
            <React.Fragment key={i}>
              <MicroDots r={0.095} items={[{ p: [x * 1.05, 0.95, 0.75], c: '#22c55e' }]} />
              <Arrow a={[x * 1.05, 0.78, 0.75]} b={[x * 1.05, 0.38, 0.68]} c="#16a34a" r={0.032} />
            </React.Fragment>
          ))}
          <Flow path={[[-2.3, 1.9, 0.7], [-1.7, 1.3, 0.75], [-1.05, 0.95, 0.75]]} n={3} c="#4ade80" r={0.06} speed={0.5} />
        </Part>
        <Flow path={[[0, 0.3, 0.75], [0.12, -0.25, 0.8], [0.2, -0.72, 0.75]]} n={4} c="#c084fc" r={0.055} speed={0.5} />
        <Tag show={stage === 2} p={[3.0, -0.1, 0]} tone="slate">Khe synapse</Tag>
        <Tag show={stage === 2} p={[0, -2.75, 0]} tone="slate">Màng sau synapse · dẫn truyền một chiều ↓</Tag>
      </Damp>

      {/* Cảnh 3: cung phản xạ — da có thụ thể → tuỷ cắt ngang → cơ */}
      <Damp exact s={w(3)}>
        <Part id="reflex_receptor">
          <SkinBlock p={[-3.35, 0.05, 0]} s={0.98} />
          {/* kích thích nóng trên mặt da */}
          <TissueBlob p={[-3.6, 1.15, 0.55]} r={0.26} c="#f97316" seed={205} rough={0.3} />
          <TissueBlob p={[-3.6, 1.15, 0.72]} r={0.15} c="#fde68a" seed={206} rough={0.25} />
          <Arrow a={[-3.6, 0.82, 0.6]} b={[-3.62, 0.42, 0.55]} c="#ea580c" r={0.04} />
        </Part>
        <Part id="sensory">
          <Flow path={[[-3.1, -1.55, 0.55], [-2.35, -0.75, 0.6], [-1.75, 0.55, 0.6], [-1.35, 1.35, 0.55]]}
            n={5} c="#38bdf8" r={0.06} speed={0.55} />
        </Part>
        <Part id="centre">
          <SpinalCross p={[0.15, 0.05, 0]} s={1.02} motorTarget={[3.12, -0.24, 0.18]} />
        </Part>
        <Part id="motor">
          <Flow path={[[0.62, -0.42, 0.72], [1.55, -1.0, 0.62], [2.45, -0.58, 0.62], [3.3, -0.2, 0.58]]}
            n={5} c="#f87171" r={0.06} speed={0.55} offset={0.35} />
        </Part>
        <Part id="effector">
          <MuscleReal p={[3.75, -0.15, 0]} s={0.95} rot={[0, 0, -0.12]} />
          <Arrow a={[3.75, 1.15, 0.55]} b={[3.75, 1.75, 0.55]} c="#e11d48" r={0.045} />
        </Part>
        <Tag show={stage === 3} p={[-3.6, 1.95, 0]} tone="amber">Kích thích nóng</Tag>
        <Tag show={stage === 3} p={[0.15, -1.95, 0]} tone="slate">Tuỷ sống cắt ngang · rễ lưng trên, rễ bụng dưới</Tag>
        <Tag show={stage === 3} p={[3.75, -2.15, 0]} tone="rose">Cơ co</Tag>
      </Damp>

      <Label id="brain" p={[-3.35, 2.35, 0]} anchor={[-3.2, 1.75, 0.2]} />
      <Label id="dendrite" p={[-1.55, 2.2, 0]} anchor={[-1.75, 1.25, 0.25]} />
      <Label id="soma" p={[-0.35, -1.95, 0.3]} anchor={[-0.35, -0.85, 0.4]} />
      <Label id="axon" p={[kf(t, [1.15, 0, 5.5, 5.5]), kf(t, [1.35, -2.2, 0, 0]), 0.3]} anchor={[kf(t, [1.15, 0, 5.5, 5.5]), kf(t, [0.3, -0.25, 0, 0]), 0.3]} onlySelected />
      <Label id="myelin" p={[kf(t, [2.35, 1.25, 5.5, 5.5]), kf(t, [1.45, 1.75, 0, 0]), 0.3]} anchor={[kf(t, [2.25, 1.1, 5.5, 5.5]), kf(t, [0.55, 0.72, 0, 0]), 0.3]} />
      <Label id="ranvier" p={[kf(t, [0.35, -1.25, 5.5, 5.5]), kf(t, [1.55, 1.9, 0, 0]), 0.3]} anchor={[kf(t, [1.9, -2.2, 5.5, 5.5]), kf(t, [0.35, 0.55, 0, 0]), 0.3]} />
      <Label id="terminal" p={[4.35, 1.85, 0]} anchor={[4.35, 0.95, 0.3]} />
      <Label id="resting" p={[-3.45, -2.25, 0.3]} anchor={[-3.8, -1.2, 0.4]} onlySelected />
      <Label id="action_potential" p={[0, 2.9, 0.3]} anchor={[0, 1.92, 0.4]} onlySelected />
      <Label id="synapse_pre" p={[-3.05, 1.75, 0.3]} anchor={[-1.55, 1.35, 0.45]} />
      <Label id="calcium" p={[3.05, 1.75, 0.4]} anchor={[1.1, 0.95, 0.75]} />
      <Label id="neurotransmitter" p={[-3.15, -0.25, 0.5]} anchor={[-1.6, -0.15, 0.65]} />
      <Label id="receptor_post" p={[3.1, -1.25, 0.5]} anchor={[1.45, -0.82, 0.6]} />
      <Label id="reflex_receptor" p={[-3.35, -2.5, 0.3]} anchor={[-3.5, -1.75, 0.45]} />
      <Label id="sensory" p={[-2.15, 1.65, 0.4]} anchor={[-1.6, 1.25, 0.5]} />
      <Label id="centre" p={[0.15, 2.15, 0.3]} anchor={[0.15, 1.05, 0.45]} />
      <Label id="motor" p={[2.35, 0.65, 0.4]} anchor={[2.3, -0.55, 0.55]} />
      <Label id="effector" p={[3.75, 2.35, 0.3]} anchor={[3.75, 1.75, 0.55]} onlySelected />
      {stage === 3 && <Tag p={[0.15, -2.9, 0]} tone="slate">Thụ thể → hướng tâm → trung ương → li tâm → cơ</Tag>}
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
  camera: [0, 0.3, 10.2],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
};
export default def;
