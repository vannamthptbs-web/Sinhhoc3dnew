import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Ring, Caps, Damp, kf } from '../engine';
import { OrgBall, Sun } from './b11_shared';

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

const Leaf: React.FC<{ p: [number, number, number]; rot?: number; s?: number }> = ({ p, rot = 0, s = 1 }) => (
  <group position={p} scale={s} rotation={[0, 0, rot]}>
    <OrgBall r={0.5} c="#22c55e" s={[1.7, 0.6, 0.35]} />
    <Tube pts={[[-0.8, 0, 0.16], [0, 0.04, 0.18], [0.85, 0.08, 0.14]]} r={0.03} c="#15803d" seg={28} />
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* Cảnh 0: kích thích và thụ thể */}
      <Damp exact s={w(0)}>
        <Part id="stimulus">
          <Sun p={[-3.55, 2.15, 0]} target={[-1.2, 0.9, 0]} />
          <Ball p={[-3.55, -0.55, 0.35]} r={0.42} c="#f97316" />
          <Ball p={[-3.55, -0.55, 0.68]} r={0.26} c="#fde68a" />
          {[0.55, 0.85, 1.15].map((R, i) => (
            <Ring key={i} p={[-3.35, -1.95, 0.35]} R={R * 0.55} r={0.035} c="#38bdf8" arc={Math.PI * 1.1} rot={[0, 0, -0.55]} />
          ))}
          <Tag show={stage === 0} p={[-3.55, -1.35, 0]} tone="amber">Ánh sáng · nhiệt · âm thanh</Tag>
        </Part>
        <Arrow a={[-2.85, 1.75, 0.4]} b={[-1.55, 1.15, 0.45]} c="#f59e0b" r={0.045} />
        <Arrow a={[-3.0, -0.55, 0.45]} b={[-1.65, -0.55, 0.45]} c="#f97316" r={0.045} />
        <Arrow a={[-2.75, -1.95, 0.45]} b={[-1.65, -1.75, 0.45]} c="#38bdf8" r={0.045} />
        <Part id="receptor">
          {/* mắt */}
          <OrgBall p={[-0.55, 1.15, 0]} r={0.85} c="#f8fafc" s={[1.15, 0.95, 0.72]} amp={0.012} />
          <Ball p={[-0.55, 1.15, 0.58]} r={0.42} c="#0284c7" s={[1, 1, 0.45]} />
          <Ball p={[-0.55, 1.15, 0.82]} r={0.2} c="#0f172a" s={[1, 1, 0.4]} />
          <Ball p={[-0.68, 1.32, 0.95]} r={0.07} c="#ffffff" />
          {/* da có thụ thể nhiệt */}
          <OrgBall p={[-0.55, -0.65, 0]} r={0.8} c="#fcd9b8" s={[1.25, 0.85, 0.6]} amp={0.02} />
          <Ball p={[-0.85, -0.55, 0.5]} r={0.17} c="#dc2626" />
          <Ball p={[-0.25, -0.8, 0.5]} r={0.14} c="#f59e0b" />
          {/* đỉnh ngọn cây */}
          <Tube pts={[[1.75, -2.2, 0], [1.8, -0.9, 0.05], [1.65, 0.35, 0.1]]} r={0.1} c="#15803d" seg={36} />
          <Leaf p={[0.95, 0.65, 0]} rot={0.55} />
          <Leaf p={[2.55, 0.95, 0]} rot={-0.35} />
          <Ball p={[1.62, 0.55, 0.35]} r={0.2} c="#facc15" />
          <OrgBall p={[1.75, -2.45, -0.1]} r={0.55} c="#92400e" s={[1.7, 0.55, 0.8]} amp={0.06} />
        </Part>
        <Part id="threshold">
          <Tube pts={[[2.95, -1.95, 0.4], [3.35, -1.15, 0.45], [3.65, -0.25, 0.45], [3.8, 0.75, 0.4]]} r={0.055} c="#dc2626" seg={48} />
          <Ball p={[3.58, -0.55, 0.55]} r={0.17} c="#dc2626" />
          <Arrow a={[2.85, -2.0, 0.45]} b={[3.95, -2.0, 0.45]} c="#64748b" r={0.035} />
          <Arrow a={[2.85, -2.0, 0.45]} b={[2.85, 0.9, 0.45]} c="#64748b" r={0.035} />
          <Tag show={stage === 0} p={[3.35, 1.35, 0]} tone="rose">Đạt ngưỡng → đáp ứng</Tag>
          <Tag show={stage === 0} p={[0.55, -2.7, 0]} tone="slate">Mắt · da · đỉnh ngọn cây tiếp nhận kích thích đặc hiệu</Tag>
        </Part>
      </Damp>

      {/* Cảnh 1: truyền tin */}
      <Damp exact s={w(1)}>
        <Part id="nerve_signal">
          <OrgBall p={[-3.35, 1.45, 0]} r={0.55} c="#fbbf24" s={[1, 1.05, 0.8]} />
          <Ball p={[-3.35, 1.5, 0.42]} r={0.24} c="#b45309" />
          {[-1, 0, 1].map(i => (
            <Tube key={i} pts={[[-3.0, 1.45 + i * 0.28, 0.15], [-3.75, 1.75 + i * 0.5, 0.2], [-4.15, 1.9 + i * 0.62, 0.2]]} r={0.055} c="#fb923c" seg={28} />
          ))}
          <Tube pts={[[-2.85, 1.45, 0.15], [-1.2, 1.6, 0.25], [0.6, 1.45, 0.25], [2.6, 1.6, 0.2], [3.55, 1.45, 0.15]]} r={0.13} c="#facc15" seg={64} />
          {[-1.9, -0.45, 1.05, 2.45].map((x, i) => (
            <OrgBall key={i} p={[x, 1.53, 0.15]} r={0.3} c={i % 2 ? '#38bdf8' : '#7dd3fc'} s={[1.55, 0.95, 0.9]} amp={0.012} />
          ))}
          <Flow path={[[-2.85, 1.45, 0.55], [-1.0, 1.68, 0.6], [0.8, 1.5, 0.6], [2.6, 1.65, 0.55], [3.55, 1.45, 0.5]]} n={6} c="#f59e0b" r={0.075} speed={0.65} />
          <Tag show={stage === 1} p={[0.35, 2.55, 0]} tone="amber">Xung thần kinh · nhanh</Tag>
        </Part>
        <Part id="hormone_signal">
          <Tube pts={[[-3.7, -0.15, 0.1], [-1.6, -0.35, 0.2], [0.6, -0.1, 0.2], [2.7, -0.3, 0.15], [3.75, -0.1, 0.1]]} r={0.34} c="#fda4af" o={0.75} seg={64} />
          <Flow path={[[-3.6, -0.15, 0.45], [-1.4, -0.3, 0.5], [0.8, -0.08, 0.5], [2.8, -0.28, 0.45], [3.7, -0.1, 0.4]]} n={7} c="#db2777" r={0.09} speed={0.32} />
          <OrgBall p={[-3.75, -0.15, 0.25]} r={0.42} c="#db2777" s={[0.85, 1.15, 0.8]} />
          <Tag show={stage === 1} p={[0.35, 0.62, 0]} tone="rose">Hormone theo máu · chậm, kéo dài</Tag>
        </Part>
        <Part id="plant_signal">
          <Tube pts={[[-2.6, -2.45, 0], [-2.45, -1.55, 0.1], [-2.15, -0.95, 0.15]]} r={0.1} c="#15803d" seg={36} />
          <Leaf p={[-3.15, -1.05, 0]} rot={0.5} s={0.9} />
          <Leaf p={[-1.35, -0.8, 0]} rot={-0.4} s={0.9} />
          <Flow path={[[-2.15, -0.95, 0.45], [-2.35, -1.6, 0.5], [-2.55, -2.35, 0.45]]} n={4} c="#22c55e" r={0.07} speed={0.45} />
          {[[-0.4, -1.65], [0.65, -2.05], [1.7, -1.6], [2.75, -2.05]].map(([x, y], i) => (
            <React.Fragment key={i}>
              <Ball p={[x, y, 0.45]} r={0.16} c={i % 2 ? '#a855f7' : '#22c55e'} />
              <Ball p={[x + 0.28, y + 0.22, 0.45]} r={0.1} c="#facc15" />
            </React.Fragment>
          ))}
          <Tag show={stage === 1} p={[1.55, -2.7, 0]} tone="emerald">Thực vật: hormone + tín hiệu Ca²⁺</Tag>
        </Part>
      </Damp>

      {/* Cảnh 2: xử lí thông tin */}
      <Damp exact s={w(2)}>
        <Flow path={[[-3.9, 1.9, 0.5], [-2.6, 1.55, 0.55], [-1.55, 1.25, 0.5]]} n={4} c="#38bdf8" r={0.07} speed={0.55} />
        <Flow path={[[-3.9, -1.9, 0.5], [-2.6, -1.45, 0.55], [-1.55, -1.0, 0.5]]} n={4} c="#f472b6" r={0.07} speed={0.55} offset={0.4} />
        <Tag show={stage === 2} p={[-3.55, 2.45, 0]} tone="sky">Tín hiệu vào</Tag>
        <Part id="processing">
          <OrgBall p={[0, 0.25, -0.1]} r={1.25} c="#f9a8d4" s={[1.35, 1.05, 0.78]} amp={0.035} />
          <OrgBall p={[-0.75, 0.75, 0.55]} r={0.55} c="#f472b6" s={[1.2, 0.75, 0.55]} amp={0.03} />
          <OrgBall p={[0.7, 0.8, 0.55]} r={0.55} c="#ec4899" s={[1.2, 0.75, 0.55]} amp={0.03} />
          <OrgBall p={[-0.65, -0.25, 0.6]} r={0.5} c="#fbcfe8" s={[1.25, 0.7, 0.5]} amp={0.03} />
          <OrgBall p={[0.75, -0.3, 0.6]} r={0.5} c="#f472b6" s={[1.25, 0.7, 0.5]} amp={0.03} />
          <Tube pts={[[-1.15, 0.45, 0.85], [-0.4, 0.95, 0.9], [0.45, 0.45, 0.9], [1.2, 0.9, 0.85]]} r={0.045} c="#be185d" seg={56} />
          <Tube pts={[[-1.2, -0.45, 0.85], [-0.35, -0.05, 0.9], [0.5, -0.55, 0.9], [1.25, -0.1, 0.85]]} r={0.045} c="#be185d" seg={56} />
          <Tube pts={[[0, -0.95, 0.25], [0.05, -1.65, 0.3], [0, -2.35, 0.3]]} r={0.2} c="#fbcfe8" seg={32} />
        </Part>
        <Part id="decision">
          <Ball p={[2.65, 1.55, 0.45]} r={0.34} c="#7c3aed" />
          <Ball p={[3.45, 0.55, 0.45]} r={0.27} c="#a78bfa" />
          <Ball p={[2.65, -0.5, 0.45]} r={0.27} c="#c4b5fd" />
          <Arrow a={[1.55, 0.85, 0.5]} b={[2.35, 1.35, 0.5]} c="#7c3aed" r={0.045} />
          <Arrow a={[1.65, 0.25, 0.5]} b={[3.1, 0.5, 0.5]} c="#7c3aed" r={0.045} />
          <Arrow a={[1.55, -0.35, 0.5]} b={[2.35, -0.45, 0.5]} c="#7c3aed" r={0.045} />
          <Tag show={stage === 2} p={[3.0, 2.35, 0]} tone="slate">Chọn đáp ứng phù hợp</Tag>
        </Part>
        <Part id="feedback">
          <Tube pts={[[2.65, -1.25, 0.45], [1.2, -2.15, 0.5], [-0.8, -2.35, 0.5], [-2.45, -1.75, 0.45]]} r={0.045} c="#0d9488" seg={64} />
          <Arrow a={[-2.2, -1.85, 0.5]} b={[-2.65, -1.65, 0.5]} c="#0d9488" r={0.045} />
          <Ball p={[2.65, -1.25, 0.55]} r={0.16} c="#0d9488" />
          <Tag show={stage === 2} p={[0.9, -2.75, 0]} tone="emerald">Phản hồi điều chỉnh · cân bằng nội môi</Tag>
        </Part>
      </Damp>

      {/* Cảnh 3: đáp ứng */}
      <Damp exact s={w(3)}>
        <Sun p={[-3.65, 2.3, 0]} target={[-2.3, 1.25, 0]} />
        <Part id="plant_response">
          <Tube pts={[[-2.55, -2.25, 0], [-2.5, -0.9, 0.05], [-2.95, 0.45, 0.1], [-3.35, 1.15, 0.15]]} r={0.11} c="#15803d" seg={56} />
          <Leaf p={[-3.75, 1.35, 0]} rot={0.65} s={1.05} />
          <Leaf p={[-2.55, 0.95, 0]} rot={-0.25} s={0.95} />
          <Leaf p={[-3.15, -0.15, 0]} rot={0.45} s={0.9} />
          <OrgBall p={[-2.5, -2.5, -0.1]} r={0.55} c="#92400e" s={[1.8, 0.55, 0.85]} amp={0.06} />
          <Arrow a={[-2.15, 0.25, 0.45]} b={[-2.95, 1.0, 0.45]} c="#22c55e" r={0.045} />
          <Tag show={stage === 3} p={[-2.55, -1.55, 0]} tone="emerald">Chậm · hướng động, ứng động</Tag>
        </Part>
        <Part id="effector">
          {[-0.42, 0, 0.42].map((dx, i) => (
            <OrgBall key={i} p={[dx, 0.15, 0.1]} r={0.45} c={i === 1 ? '#e11d48' : '#fb7185'} s={[0.62, 1.7, 0.62]} amp={0.015} />
          ))}
          <Tube pts={[[0, 1.05, 0.3], [0, 1.55, 0.3]]} r={0.09} c="#f8fafc" seg={20} />
          <Arrow a={[0.75, -0.45, 0.5]} b={[0.75, 0.55, 0.5]} c="#e11d48" r={0.045} />
          <Tag show={stage === 3} p={[0, -1.35, 0]} tone="rose">Cơ co · tuyến tiết dịch</Tag>
        </Part>
        <Part id="animal_response">
          {/* thú nhỏ chạy trốn: thân, đầu, tai, chân, đuôi bo tròn */}
          <group position={[2.65, -0.35, 0]}>
            <OrgBall r={0.72} c="#fb923c" s={[1.45, 0.9, 0.78]} amp={0.02} />
            <OrgBall p={[0.95, 0.42, 0.12]} r={0.45} c="#fdba74" s={[1, 0.95, 0.82]} />
            <Caps p={[0.78, 0.95, 0.05]} len={0.42} r={0.11} c="#ea580c" rot={[0, 0, 0.35]} />
            <Caps p={[1.12, 0.95, 0.05]} len={0.42} r={0.11} c="#ea580c" rot={[0, 0, -0.2]} />
            <Ball p={[1.18, 0.5, 0.48]} r={0.09} c="#0f172a" />
            <OrgBall p={[1.38, 0.22, 0.3]} r={0.2} c="#ffedd5" s={[1.1, 0.75, 0.8]} />
            <Tube pts={[[-0.95, 0.25, 0], [-1.45, 0.55, 0.05], [-1.7, 0.25, 0.1]]} r={0.11} c="#ea580c" seg={36} />
            {[[-0.62, -0.85, 0.55], [0.55, -0.85, -0.5], [-0.35, -0.9, -0.45], [0.78, -0.8, 0.5]].map(([x, y, rz], i) => (
              <Caps key={i} p={[x, y, 0.1]} len={0.55} r={0.13} c="#f97316" rot={[0, 0, rz]} />
            ))}
          </group>
          <Flow path={[[0.85, -1.85, 0.45], [1.8, -1.95, 0.5], [2.9, -1.9, 0.45], [3.95, -1.8, 0.4]]} n={5} c="#ea580c" r={0.065} speed={0.6} />
          <Tag show={stage === 3} p={[2.65, 1.55, 0]} tone="amber">Nhanh · phản xạ, tập tính</Tag>
          <Tag show={stage === 3} p={[0.35, -2.7, 0]} tone="slate">Đáp ứng giúp thích nghi và tồn tại</Tag>
        </Part>
      </Damp>

      <Label id="stimulus" p={[-3.55, 3.0, 0]} anchor={[-3.55, 2.5, 0.2]} onlySelected />
      <Label id="receptor" p={[0.85, 2.35, 0.3]} anchor={[0.05, 1.35, 0.55]} />
      <Label id="threshold" p={[3.45, 2.15, 0.4]} anchor={[3.62, -0.45, 0.55]} />
      <Label id="nerve_signal" p={[-3.35, 2.75, 0.3]} anchor={[-3.35, 2.0, 0.4]} />
      <Label id="hormone_signal" p={[-3.55, 0.85, 0.4]} anchor={[-3.72, -0.05, 0.45]} />
      <Label id="plant_signal" p={[-2.45, -3.05, 0.3]} anchor={[-2.5, -2.25, 0.4]} onlySelected />
      <Label id="processing" p={[0, 2.25, 0.4]} anchor={[0, 1.35, 0.6]} />
      <Label id="decision" p={[3.15, -1.55, 0.5]} anchor={[3.35, 0.45, 0.55]} onlySelected />
      <Label id="feedback" p={[-2.9, -2.75, 0.5]} anchor={[-2.55, -1.7, 0.55]} onlySelected />
      <Label id="effector" p={[0, 2.35, 0.4]} anchor={[0, 1.6, 0.45]} />
      <Label id="plant_response" p={[-2.7, 2.65, 0.3]} anchor={[-3.45, 1.45, 0.4]} onlySelected />
      <Label id="animal_response" p={[2.85, 2.45, 0.3]} anchor={[3.15, 0.35, 0.5]} onlySelected />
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
