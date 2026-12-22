import React from 'react';
import { ModelDef, Part, Label, Flow, Tag, Arrow, Damp, kf } from '../engine';
import {
  EyeGLB, EarReal, ReceptorSkin, PhototropismPlant, NeuronReal,
  MuscleReal, RbcCluster, SoundWaves, Mass, Tube1,
  Granules, innerGranules, V3,
} from '../kits/c1c';
import { SunGlow } from '../kits/nature';
import { BrainGLB, SpinalGLB, HydraReal, FlatwormReal, HumanTubeReal, HypodermisFat, HandWithdraw } from '../kits/c2a';
import { EndocrineReal, EarOuterReal } from '../kits/c2r4';

const parts: ModelDef['parts'] = [
  { id: 'stimulus', nameVi: 'Kích thích', nameEn: 'Stimulus', ipa: '/ˈstɪmjələs/', color: '#f59e0b', stages: [0], descVi: 'Thay đổi của môi trường trong hoặc ngoài cơ thể như ánh sáng, nhiệt, âm thanh, chất hoá học, tiếp xúc cơ học.', descEn: 'A change in the internal or external environment, such as light, heat, sound or touch.' },
  { id: 'receptor', nameVi: 'Thụ thể', nameEn: 'Receptor', ipa: '/rɪˈseptə/', color: '#0284c7', stages: [0], descVi: 'Cấu trúc hoặc tế bào tiếp nhận kích thích đặc hiệu: tế bào cảm quang ở mắt, thụ thể nhiệt, đau ở da, tế bào đỉnh ngọn cây tiếp nhận ánh sáng.', descEn: 'A structure or cell that detects a specific stimulus.' },
  { id: 'threshold', nameVi: 'Ngưỡng kích thích', nameEn: 'Threshold', ipa: '/ˈθreʃhəʊld/', color: '#dc2626', stages: [0], descVi: 'Cường độ kích thích tối thiểu gây được đáp ứng; dưới ngưỡng cơ thể không đáp ứng.', descEn: 'The minimum stimulus intensity needed to cause a response.' },
  { id: 'nerve_signal', nameVi: 'Truyền tin thần kinh', nameEn: 'Nerve signal transmission', ipa: '/nɜːv ˈsɪɡnəl/', color: '#facc15', stages: [1], descVi: 'Xung thần kinh truyền rất nhanh dọc neuron, giúp động vật đáp ứng tức thời.', descEn: 'Nerve impulses travel very fast along neurons for immediate responses.' },
  { id: 'hormone_signal', nameVi: 'Truyền tin hormone', nameEn: 'Hormonal transmission', ipa: '/hɔːˈməʊnl/', color: '#db2777', stages: [1], descVi: 'Hormone theo máu ở động vật hoặc theo mô dẫn ở thực vật, truyền chậm hơn nhưng tác dụng kéo dài.', descEn: 'Hormones travel in blood or plant tissues, acting more slowly but for longer.' },
  { id: 'plant_signal', nameVi: 'Tín hiệu tế bào thực vật', nameEn: 'Plant cell signals', ipa: '/plɑːnt sel ˈsɪɡnəlz/', color: '#16a34a', stages: [1], descVi: 'Ở thực vật, tín hiệu gồm hormone thực vật, tín hiệu điện và thay đổi nồng độ ion Ca²⁺ trong tế bào.', descEn: 'In plants, signals include hormones, electrical signals and Ca²⁺ changes.' },
  { id: 'processing', nameVi: 'Xử lí thông tin', nameEn: 'Information processing', ipa: '/ˌɪnfəˈmeɪʃn ˈprəʊsesɪŋ/', color: '#f472b6', stages: [2], descVi: 'Hệ thần kinh trung ương ở động vật phân tích, tổng hợp tín hiệu và quyết định đáp ứng; ở thực vật tế bào xử lí tín hiệu tại mô liên quan.', descEn: 'The central nervous system analyses signals and decides the response.' },
  { id: 'decision', nameVi: 'Quyết định đáp ứng', nameEn: 'Response decision', ipa: '/dɪˈsɪʒn/', color: '#7c3aed', stages: [2], descVi: 'Mức độ và hình thức đáp ứng phụ thuộc cường độ kích thích, trạng thái cơ thể và kinh nghiệm.', descEn: 'The form and strength of the response depend on the stimulus and body state.' },
  { id: 'feedback', nameVi: 'Điều hoà ngược', nameEn: 'Feedback regulation', ipa: '/ˈfiːdbæk/', color: '#0d9488', stages: [2], descVi: 'Kết quả đáp ứng được cảm nhận trở lại để điều chỉnh, giữ cân bằng nội môi.', descEn: 'The result is sensed again to adjust the response and maintain homeostasis.' },
  { id: 'effector', nameVi: 'Cơ quan đáp ứng', nameEn: 'Effector', ipa: '/ɪˈfektə/', color: '#e11d48', stages: [3], descVi: 'Cơ co, tuyến tiết dịch ở động vật; cơ quan sinh trưởng hoặc tế bào sức trương ở thực vật thực hiện đáp ứng.', descEn: 'Muscles, glands or plant organs carry out the response.' },
  { id: 'plant_response', nameVi: 'Đáp ứng thực vật', nameEn: 'Plant response', ipa: '/plɑːnt rɪˈspɒns/', color: '#22c55e', stages: [3], descVi: 'Cây đáp ứng chậm bằng hướng động và ứng động, ví dụ ngọn cong về phía ánh sáng.', descEn: 'Plants respond slowly by tropisms and nastic movements.' },
  { id: 'animal_response', nameVi: 'Đáp ứng động vật', nameEn: 'Animal response', ipa: '/ˈænɪml rɪˈspɒns/', color: '#ea580c', stages: [3], descVi: 'Động vật đáp ứng nhanh qua phản xạ và tập tính, ví dụ rụt tay, chạy trốn kẻ thù.', descEn: 'Animals respond rapidly through reflexes and behaviour.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* Cảnh 0: kích thích và thụ thể */}
      <Damp exact s={w(0)}>
        <Part id="stimulus">
          <SunGlow p={[-3.95, 2.2, 0]} scale={0.82} target={[-1.75, 1.15, 0.2]} />
          <Mass p={[-3.9, -0.45, 0.35]} r={0.42} c="#f97316" c2="#fdba74" seed={91} amp={0.14} rough={0.4} />
          <Mass p={[-3.9, -0.45, 0.68]} r={0.24} c="#fde68a" c2="#fef3c7" seed={92} amp={0.12} />
          {[-0.25, 0, 0.25].map((dx, i) => (
            <Tube1 key={i} pts={[[-3.9 + dx, 0.05, 0.55], [-3.82 + dx, 0.45, 0.58], [-3.95 + dx, 0.85, 0.55]]}
              r={0.035} c="#f97316" c2="#fdba74" profile={u => 0.6 + Math.sin(u * Math.PI) * 0.6} seg={36} radial={8} seed={93 + i} />
          ))}
          <SoundWaves p={[-4.15, -1.95, 0.35]} s={0.95} />
          <Tag show={stage === 0} p={[-3.9, -1.25, 0]} tone="amber">Ánh sáng · nhiệt · âm thanh</Tag>
        </Part>
        <Arrow a={[-2.95, 1.65, 0.45]} b={[-2.05, 1.25, 0.45]} c="#f59e0b" r={0.04} />
        <Arrow a={[-3.3, -0.45, 0.5]} b={[-2.25, -0.65, 0.5]} c="#f97316" r={0.04} />
        <Arrow a={[-3.15, -1.95, 0.5]} b={[-2.1, -1.75, 0.5]} c="#38bdf8" r={0.04} />
        <Part id="receptor">
          {/* Mắt thật HRA + tai ngoài thật BodyParts3D (tai trong sơ đồ)
              + da cảm giác + đỉnh ngọn cây */}
          <EyeGLB offset={[-1.35, 1.2, 0]} scale={56} rotation={[0, -0.5, 0]} />
          <EarReal p={[1.05, 1.05, -0.1]} s={0.6} hideOuter />
          <EarOuterReal p={[0.09, 1.11, 0.18]} s={1.02} />
          <ReceptorSkin p={[-1.55, -1.2, 0]} s={0.7} />
          <HypodermisFat p={[-1.55, -2.38, 0]} s={0.7} />
          <Tag show={stage === 0} p={[-3.55, -2.95, 0]} tone="amber">Da: biểu bì · bì · hạ bì</Tag>
          <PhototropismPlant p={[2.05, -1.35, -0.1]} s={0.66} bend={0.55} />
        </Part>
        <Part id="threshold">
          <Tube1 pts={[[3.35, -1.55, 0.4], [3.7, -0.85, 0.45], [3.95, -0.1, 0.45], [4.05, 0.65, 0.4]]}
            r={0.045} c="#dc2626" c2="#f87171" profile={u => 0.7 + u * 0.6} seg={48} radial={9} seed={96} />
          <Mass p={[3.88, -0.42, 0.55]} r={0.15} c="#dc2626" c2="#f87171" seed={97} amp={0.12} />
          <Arrow a={[3.2, -1.6, 0.45]} b={[4.35, -1.6, 0.45]} c="#64748b" r={0.032} />
          <Arrow a={[3.2, -1.6, 0.45]} b={[3.2, 0.85, 0.45]} c="#64748b" r={0.032} />
          <Tube1 pts={[[3.2, -0.42, 0.5], [3.88, -0.42, 0.55]]} r={0.025} c="#94a3b8" seg={16} radial={7} seed={98} />
          <Tag show={stage === 0} p={[3.8, 1.25, 0]} tone="rose">Đạt ngưỡng → đáp ứng</Tag>
          
        </Part>
      </Damp>

      {/* Cảnh 1: truyền tin */}
      <Damp exact s={w(1)}>
        <Part id="nerve_signal">
          <NeuronReal p={[-0.15, 1.45, 0]} s={0.92} seed={101} />
          <Flow path={[[-2.6, 1.75, 0.6], [-1.0, 1.62, 0.65], [0.8, 1.72, 0.6], [2.4, 1.6, 0.55], [3.35, 1.5, 0.5]]} n={6} c="#f59e0b" r={0.07} speed={0.65} />
          <Tag show={stage === 1} p={[0.35, 2.75, 0]} tone="amber">Xung thần kinh · nhanh</Tag>
        </Part>
        <Part id="hormone_signal">
          {/* Tuyến nội tiết thật BodyParts3D thay tuyến tự nặn */}
          <EndocrineReal p={[-3.7, -0.2, 0.2]} s={0.82} />
          <Tube1 pts={[[-3.1, -0.35, 0.1], [-1.5, -0.55, 0.2], [0.6, -0.3, 0.2], [2.7, -0.5, 0.15], [3.9, -0.3, 0.1]]}
            r={0.33} c="#e88a9a" c2="#f2b4c0" o={0.72} profile={u => 0.85 + Math.sin(u * Math.PI * 4) * 0.18}
            seg={72} radial={20} noise={0.03} seed={102} rough={0.4} />
          <RbcCluster items={[
            { p: [-2.2, -0.42, 0.42], rot: [0.6, 0.4, 0.2], s: 0.95 }, { p: [-0.6, -0.35, 0.45], rot: [1.2, 0.3, 0.8], s: 0.9 },
            { p: [1.1, -0.42, 0.42], rot: [0.3, 1.0, 0.5], s: 0.95 }, { p: [2.7, -0.38, 0.45], rot: [0.9, 0.6, 0.1], s: 0.9 },
          ]} />
          <Flow path={[[-3.0, -0.3, 0.55], [-1.4, -0.48, 0.6], [0.7, -0.24, 0.6], [2.8, -0.44, 0.55], [3.85, -0.24, 0.5]]} n={7} c="#db2777" r={0.085} speed={0.32} />
          <Tag show={stage === 1} p={[0.4, 0.42, 0]} tone="rose">Hormone theo máu · chậm, kéo dài</Tag>
        </Part>
        <Part id="plant_signal">
          <PhototropismPlant p={[-2.75, -1.95, -0.1]} s={0.6} bend={0.35} />
          <Flow path={[[-2.95, -1.15, 0.45], [-2.85, -1.75, 0.5], [-2.75, -2.45, 0.45]]} n={4} c="#22c55e" r={0.065} speed={0.45} />
          {[[-0.35, -1.85], [0.75, -2.2], [1.85, -1.8], [2.95, -2.2]].map(([x, y], i) => (
            <group key={i} position={[x, y, 0.3]}>
              <Mass r={0.42} c="#b8e6b0" c2="#d8f2cc" s={[1.15, 0.9, 0.7]} seed={110 + i} amp={0.1} o={0.92} />
              <Mass p={[0.05, 0.02, 0.26]} r={0.18} c="#3a7a3a" c2="#5aa85a" seed={114 + i} amp={0.1} />
              <Granules items={innerGranules(16, 0.34, ['#a855f7', '#22c55e', '#facc15'], 118 + i, 0.6, 1.2)} r={0.045} />
            </group>
          ))}
          <Tag show={stage === 1} p={[1.35, -2.9, 0]} tone="emerald">Thực vật: hormone + tín hiệu Ca²⁺</Tag>
        </Part>
      </Damp>

      {/* Cảnh 2: xử lí thông tin */}
      <Damp exact s={w(2)}>
        <EyeGLB offset={[-3.85, 1.75, 0]} scale={34} rotation={[0, -0.5, 0]} partOverride="processing" lids={false} />
        <EarReal p={[-3.55, -1.55, -0.1]} s={0.44} hideOuter />
        <EarOuterReal p={[-4.25, -1.51, 0.1]} s={0.75} partId="processing" />
        <Flow path={[[-3.2, 1.7, 0.5], [-2.2, 1.35, 0.55], [-1.35, 1.05, 0.5]]} n={4} c="#38bdf8" r={0.065} speed={0.55} />
        <Flow path={[[-2.6, -1.7, 0.5], [-1.9, -1.25, 0.55], [-1.3, -0.85, 0.5]]} n={4} c="#f472b6" r={0.065} speed={0.55} offset={0.4} />
        <Tag show={stage === 2} p={[-3.7, 2.7, 0]} tone="sky">Tín hiệu vào</Tag>
        <Part id="processing">
          <BrainGLB scale={16} offset={[0, 0.95, -0.1]} rotation={[0, -0.45, 0]} />
          <SpinalGLB scale={9.5} offset={[-0.55, -1.25, -0.1]} rotation={[0, -0.3, 0]} />
          <Tag show={stage === 2} p={[-1.9, -2.6, 0]} tone="rose">Tuỷ sống HRA</Tag>
        </Part>
        <Part id="decision">
          {/* Ba lựa chọn đáp ứng cụ thể thay 3 cầu tím trừu tượng:
              cơ co, tuyến tiết dịch, bàn tay rụt khỏi vật nóng */}
          <MuscleReal p={[2.95, 1.72, 0.35]} s={0.27} rot={[0, 0, 1.45]} />
          <EndocrineReal p={[2.95, 0.62, 0.35]} s={0.42} partId="decision" />
          <HandWithdraw p={[3.05, -0.42, 0.35]} s={0.62} />
          <Arrow a={[1.7, 1.15, 0.5]} b={[2.3, 1.58, 0.5]} c="#7c3aed" r={0.042} />
          <Arrow a={[1.8, 0.55, 0.5]} b={[2.35, 0.62, 0.5]} c="#7c3aed" r={0.042} />
          <Arrow a={[1.7, -0.05, 0.5]} b={[2.15, -0.3, 0.5]} c="#7c3aed" r={0.042} />
          {/* mũi tên rụt tay: tay rút ra xa vật nóng */}
          <Arrow a={[3.35, 0.02, 0.65]} b={[4.05, 0.32, 0.65]} c="#ea580c" r={0.04} />
          <Tag show={stage === 2} p={[3.25, 2.55, 0]} tone="slate">Chọn đáp ứng phù hợp</Tag>
          <Tag show={stage === 2} p={[4.05, 1.72, 0]} tone="rose">Cơ co</Tag>
          <Tag show={stage === 2} p={[4.05, 0.62, 0]} tone="rose">Tuyến tiết</Tag>
          <Tag show={stage === 2} p={[4.05, -0.72, 0]} tone="amber">Rụt tay</Tag>
        </Part>
        <Part id="feedback">
          <Tube1 pts={[[2.85, -1.15, 0.45], [1.2, -2.05, 0.5], [-0.8, -2.25, 0.5], [-2.3, -1.7, 0.45]]}
            r={0.042} c="#0d9488" c2="#14b8a6" seg={64} radial={9} seed={126} />
          <Arrow a={[-2.05, -1.8, 0.5]} b={[-2.5, -1.6, 0.5]} c="#0d9488" r={0.042} />
          <Mass p={[2.85, -1.15, 0.55]} r={0.16} c="#0d9488" c2="#14b8a6" seed={127} amp={0.12} />
          <Tag show={stage === 2} p={[0.9, -2.8, 0]} tone="emerald">Phản hồi điều chỉnh · cân bằng nội môi</Tag>
        </Part>
      </Damp>

      {/* Cảnh 3: đáp ứng — trên: cây + cơ quan đáp ứng;
          dưới: thuỷ tức / giun dẹp / người ngang hàng cùng một hàng,
          cùng đường đáy, kích thước thị giác tương đương */}
      <Damp exact s={w(3)}>
        <SunGlow p={[-4.15, 2.5, 0]} scale={0.72} target={[-3.35, 1.35, 0.2]} />
        <Part id="plant_response">
          <PhototropismPlant p={[-3.25, 0.85, -0.1]} s={0.55} bend={1} />
          <Arrow a={[-2.45, 1.05, 0.5]} b={[-3.15, 1.75, 0.5]} c="#22c55e" r={0.042} />
          <Tag show={stage === 3} p={[-2.55, 2.45, 0]} tone="emerald">Cây chậm · hướng động</Tag>
        </Part>
        <Part id="effector">
          <MuscleReal p={[0.15, 1.32, 0]} s={0.4} />
          <Arrow a={[0.85, 0.85, 0.55]} b={[0.85, 1.75, 0.55]} c="#e11d48" r={0.042} />
          <EndocrineReal p={[2.15, 1.32, 0.1]} s={0.55} partId="effector" />
          <Tag show={stage === 3} p={[1.15, 0.18, 0]} tone="rose">Cơ co · tuyến tiết dịch</Tag>
        </Part>
        <Part id="animal_response">
          {/* đường đáy chung của hàng ngang */}
          <Tube1 pts={[[-4.35, -2.8, 0.35], [0, -2.8, 0.35], [4.35, -2.8, 0.35]]}
            r={0.028} c="#94a3b8" c2="#cbd5e1" seg={40} radial={8} seed={131} />
          <HydraReal p={[-2.9, -1.72, 0.3]} s={0.82} />
          <FlatwormReal p={[0, -1.68, 0.3]} s={0.95} rot={[0, 0, 1.35]} />
          <HumanTubeReal p={[2.9, -1.78, 0]} s={0.66} partOverride="animal_response" />
          <Tag show={stage === 3} p={[-2.9, -3.12, 0]} tone="emerald">Thuỷ tức · lưới</Tag>
          <Tag show={stage === 3} p={[0, -3.12, 0]} tone="amber">Giun dẹp · chuỗi hạch</Tag>
          <Tag show={stage === 3} p={[2.9, -3.12, 0]} tone="amber">Người · thần kinh ống</Tag>
        </Part>
      </Damp>

      <Label id="stimulus" p={[-4.5, 1.15, 0]} anchor={[-3.95, 1.85, 0.3]} onlySelected />
      <Label id="receptor" p={[-1.35, 2.75, 0]} anchor={[-1.45, 1.95, 0.55]} />
      <Label id="threshold" p={[4.45, 0.55, 0]} anchor={[4.02, 0.35, 0.55]} />
      <Label id="nerve_signal" p={[-3.7, 2.85, 0]} anchor={[-3.15, 2.05, 0.5]} />
      <Label id="hormone_signal" p={[-4.5, 0.75, 0]} anchor={[-3.9, 0.25, 0.5]} />
      <Label id="plant_signal" p={[-3.9, -3.05, 0]} anchor={[-3.15, -2.3, 0.4]} onlySelected />
      <Label id="processing" p={[0, 2.85, 0]} anchor={[0, 2.0, 0.6]} />
      <Label id="decision" p={[4.45, -1.35, 0]} anchor={[3.1, 0.35, 0.55]} onlySelected />
      <Label id="feedback" p={[-3.35, -2.85, 0]} anchor={[-2.45, -1.65, 0.55]} onlySelected />
      <Label id="effector" p={[1.15, 3.05, 0]} anchor={[1.15, 2.1, 0.5]} />
      <Label id="plant_response" p={[-3.65, 2.95, 0]} anchor={[-3.7, 1.7, 0.45]} onlySelected />
      <Label id="animal_response" p={[3.35, 0.35, 0]} anchor={[2.9, -0.55, 0.5]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m14_responsiveness_overview',
  titleVi: 'Khái quát cảm ứng ở sinh vật',
  titleEn: 'Overview of Responsiveness in Organisms',
  source: 'SGK Sinh học 11 KNTT – Bài 14',
  parts,
  stages: [
    { titleVi: 'Tiếp nhận kích thích', titleEn: 'Detecting the stimulus', descVi: 'Thụ thể tiếp nhận kích thích đặc hiệu; kích thích phải đạt ngưỡng mới gây đáp ứng.', descEn: 'Receptors detect specific stimuli; the stimulus must reach a threshold.' },
    { titleVi: 'Truyền tin', titleEn: 'Signal transmission', descVi: 'Động vật truyền tin bằng xung thần kinh nhanh và hormone chậm, kéo dài; thực vật bằng hormone và tín hiệu tế bào.', descEn: 'Animals use fast nerve impulses and slower hormones; plants use hormones and cell signals.' },
    { titleVi: 'Xử lí thông tin', titleEn: 'Processing information', descVi: 'Hệ thần kinh trung ương phân tích tín hiệu, quyết định đáp ứng và điều hoà ngược giữ cân bằng nội môi.', descEn: 'The central nervous system analyses signals, decides the response and regulates by feedback.' },
    { titleVi: 'Đáp ứng và thích nghi', titleEn: 'Response and adaptation', descVi: 'Cơ quan đáp ứng thực hiện phản ứng: cây chậm bằng hướng động, ứng động; động vật nhanh bằng phản xạ, tập tính.', descEn: 'Effectors respond: plants slowly by movements, animals rapidly by reflexes and behaviour.' },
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
