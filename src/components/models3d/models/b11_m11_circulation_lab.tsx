import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Ring, Damp, Cyl, Rod, kf } from '../engine';
import { OrgBall, V3 } from './b11_shared';

const parts: ModelDef['parts'] = [
  { id: 'pulse_count', nameVi: 'Bắt mạch cổ tay đếm nhịp tim', nameEn: 'Counting the pulse', ipa: '/pʌls/', color: '#f43f5e', stages: [0], descVi: 'Ấn ba ngón trỏ, giữa, áp út vào rãnh quay cổ tay, đếm mạch đập trong 1 phút.', descEn: 'Count wrist pulse beats for one minute.' },
  { id: 'rest_exercise', nameVi: 'Nhịp tim nghỉ và sau vận động', nameEn: 'Rest versus exercise', ipa: '/hɑːt reɪt/', color: '#f59e0b', stages: [0], descVi: 'Sau chạy nhanh tại chỗ 2 phút nhịp tim tăng vì cơ cần nhiều O₂ hơn.', descEn: 'Heart rate rises after exercise.' },
  { id: 'blood_pressure', nameVi: 'Đo huyết áp điện tử', nameEn: 'Measuring blood pressure', ipa: '/blʌd ˈpreʃə/', color: '#0284c7', stages: [1], descVi: 'Tay ngang mức tim, bọc cao su trên khuỷu tay khoảng 1 cm, máy tự bơm và xả khí.', descEn: 'Arm at heart level, cuff above the elbow.' },
  { id: 'bp_values', nameVi: 'Huyết áp tâm thu – tâm trương', nameEn: 'Systolic and diastolic pressure', ipa: '/sɪˈstɒlɪk/', color: '#7c3aed', stages: [1], descVi: 'Tâm thu khi tim co cao hơn tâm trương khi tim giãn; đo lại sau khoảng 3 phút.', descEn: 'Systolic is higher than diastolic pressure.' },
  { id: 'frog_heart', nameVi: 'Tim ếch mổ lộ', nameEn: 'Exposed frog heart', ipa: '/frɒɡ hɑːt/', color: '#16a34a', stages: [2, 3], descVi: 'Phá tuỷ, ghim ếch ngửa, mổ lộ tim, giữ ẩm bằng dung dịch sinh lí.', descEn: 'The frog heart is exposed and kept moist.' },
  { id: 'automaticity', nameVi: 'Tính tự động của tim', nameEn: 'Automaticity of the heart', ipa: '/ˌɔːtəməˈtɪsəti/', color: '#dc2626', stages: [2], descVi: 'Tim vẫn đập nhịp nhàng khi tách khỏi hệ thần kinh trung ương nhờ nút xoang nhĩ tự phát xung.', descEn: 'The heart beats on its own via the pacemaker.' },
  { id: 'nerve_control', nameVi: 'Thần kinh giao cảm – đối giao cảm', nameEn: 'Sympathetic and parasympathetic nerves', ipa: '/ˌsɪmpəˈθetɪk/', color: '#0f766e', stages: [3], descVi: 'Kích thích dây thần kinh hỗn hợp đến tim làm nhịp tim thay đổi: đối giao cảm chậm lại, giao cảm nhanh hơn.', descEn: 'Nerve stimulation changes frog heart rate.' },
  { id: 'adrenaline', nameVi: 'Adrenalin lên tim ếch', nameEn: 'Adrenaline on the frog heart', ipa: '/əˈdrenəlɪn/', color: '#ea580c', stages: [3], descVi: 'Nhỏ dung dịch adrenalin 1/50 000 hoặc 1/100 000 làm tim đập nhanh, mạnh hơn.', descEn: 'Adrenaline speeds and strengthens the heartbeat.' },
  { id: 'safety', nameVi: 'An toàn thực hành', nameEn: 'Lab safety', ipa: '/ˈseɪfti/', color: '#64748b', stages: [2], descVi: 'Cẩn thận dụng cụ mổ sắc nhọn, chỉ dùng điện 6 V, đeo găng, rửa tay, xử lí mẫu vật đúng quy định.', descEn: 'Sharp tools, 6 V only, gloves and hand washing.' },
];

/** Tim bo tròn có mạch lớn */
const Heart: React.FC<{ p?: V3; s?: number; c?: string }> = ({ p = [0, 0, 0], s = 1, c = '#e11d48' }) => (
  <group position={p} scale={s}>
    <OrgBall p={[-0.38, 0.28, 0]} r={0.52} c={c} s={[1, 1.05, 0.85]} amp={0.04} />
    <OrgBall p={[0.38, 0.28, 0]} r={0.52} c={c} s={[1, 1.05, 0.85]} amp={0.04} />
    <OrgBall p={[0, -0.38, 0.05]} r={0.62} c={c} s={[0.95, 1.25, 0.85]} rot={[0, 0, 0.25]} amp={0.04} />
    <Tube pts={[[-0.45, 0.7, 0.15], [-0.55, 1.15, 0.2], [-0.25, 1.45, 0.15]]} r={0.15} c="#2563eb" seg={28} />
    <Tube pts={[[0.3, 0.75, 0.15], [0.55, 1.15, 0.2], [0.85, 1.3, 0.15]]} r={0.16} c="#dc2626" seg={28} />
    <Tube pts={[[-0.55, 0.45, 0.55], [-0.15, -0.05, 0.68], [0.25, -0.65, 0.6]]} r={0.06} c="#fda4af" seg={32} />
  </group>
);

/** Cánh tay bo tròn */
const Arm: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    <Tube pts={[[-1.7, 0, 0], [-0.6, 0.12, 0.05], [0.6, 0.05, 0], [1.55, 0.18, 0.05]]} r={0.42} c="#fbbf24" seg={50} />
    <OrgBall p={[1.95, 0.22, 0.1]} r={0.5} c="#f59e0b" s={[1.25, 0.75, 0.65]} amp={0.03} />
    {[-0.28, -0.1, 0.1, 0.28].map((dy, i) => (
      <Tube key={i} pts={[[2.35, 0.22 + dy, 0.25], [2.8, 0.28 + dy * 1.3, 0.3]]} r={0.09} c="#fbbf24" seg={16} />
    ))}
    <Tube pts={[[-1.65, 0.28, 0.38], [-0.5, 0.42, 0.45], [0.7, 0.35, 0.42], [1.5, 0.45, 0.4]]} r={0.09} c="#dc2626" seg={50} />
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="pulse_count">
          <Arm p={[-1.15, -0.35, 0]} s={1.05} />
          {[-0.32, 0, 0.32].map((dx, i) => (
            <Tube key={i} pts={[[0.15 + dx, 1.55, 0.55], [0.3 + dx, 0.95, 0.68], [0.42 + dx, 0.42, 0.62]]} r={0.13} c="#f59e0b" seg={24} />
          ))}
          <Ring p={[0.42, 0.28, 0.72]} R={0.34} r={0.05} c="#dc2626" />
          <Flow path={[[-1.9, 0.28, 0.62], [-0.7, 0.42, 0.68], [0.42, 0.45, 0.7]]} n={4} c="#dc2626" r={0.07} speed={0.5} />
          <Tag show={stage === 0} p={[-1.15, -1.85, 0]} tone="rose">Ba ngón ấn rãnh quay cổ tay</Tag>
          <group position={[2.85, 1.15, 0.3]}>
            <Ring R={0.62} r={0.09} c="#334155" />
            <OrgBall r={0.55} c="#f8fafc" s={[1, 1, 0.35]} amp={0.01} />
            <Rod a={[0, 0, 0.28]} b={[0, 0.42, 0.28]} r={0.04} c="#dc2626" />
            <Rod a={[0, 0, 0.28]} b={[0.3, -0.18, 0.28]} r={0.04} c="#334155" />
          </group>
          <Tag show={stage === 0} p={[2.85, 0.15, 0]} tone="slate">Đếm trong 1 phút</Tag>
        </Part>
        <Part id="rest_exercise">
          <Heart p={[-3.35, 1.35, 0.25]} s={0.62} />
          <Tag show={stage === 0} p={[-3.35, 0.05, 0]} tone="sky">Lúc nghỉ: chậm, đều</Tag>
          <Heart p={[2.95, -1.45, 0.25]} s={0.78} c="#be123c" />
          <Flow path={[[1.65, -1.0, 0.65], [2.15, -1.25, 0.7], [2.6, -1.35, 0.65]]} n={4} c="#dc2626" r={0.07} speed={0.85} />
          <Tag show={stage === 0} p={[2.95, -2.75, 0]} tone="rose">Sau vận động 2 phút: nhanh hơn</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(1)}>
        <Part id="blood_pressure">
          <Arm p={[-1.35, -0.15, 0]} s={1.1} />
          <Cyl p={[-2.55, 0.0, 0.25]} rt={0.62} rb={0.62} h={1.15} c="#2563eb" rot={[0, 0, Math.PI / 2.15]} />
          <Ring p={[-2.55, 0.0, 0.85]} R={0.55} r={0.07} c="#1d4ed8" rot={[0, 1.25, 0]} />
          <Tag show={stage === 1} p={[-2.55, -1.55, 0]} tone="sky">Bọc cao su trên khuỷu tay ~1 cm</Tag>
          <Tube pts={[[-2.35, 0.55, 0.55], [-1.2, 1.35, 0.6], [0.35, 1.45, 0.55], [1.55, 1.1, 0.5]]} r={0.07} c="#334155" seg={50} />
          <Heart p={[-3.65, 1.55, 0.2]} s={0.55} />
          <Rod a={[-3.0, 1.25, 0.5]} b={[-2.55, 0.65, 0.55]} r={0.035} c="#64748b" />
          <Tag show={stage === 1} p={[-3.35, 2.75, 0]} tone="rose">Tay ngang mức tim</Tag>
        </Part>
        <Part id="bp_values">
          <OrgBall p={[2.75, 0.35, 0]} r={1.05} c="#e0f2fe" s={[1.15, 1.35, 0.55]} amp={0.02} />
          <OrgBall p={[2.75, 0.85, 0.5]} r={0.62} c="#ffffff" s={[1.25, 0.72, 0.3]} amp={0.01} />
          <Tag show={stage === 1} p={[2.75, 0.85, 0.85]} tone="sky">Tâm thu / tâm trương</Tag>
          <Ball p={[2.25, -0.35, 0.62]} r={0.24} c="#22c55e" />
          <Ball p={[3.25, -0.35, 0.62]} r={0.24} c="#f43f5e" />
          <Tag show={stage === 1} p={[2.75, -1.65, 0]} tone="slate">Máy tự bơm, xả khí · đo lại sau ~3 phút</Tag>
          <Tag show={stage === 1} p={[2.75, 2.25, 0]} tone="sky">Huyết áp kế điện tử</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(2)}>
        <OrgBall p={[0, -1.85, -0.25]} r={0.75} c="#d6d3d1" s={[4.6, 0.45, 1.15]} amp={0.02} />
        <Part id="frog_heart">
          <OrgBall p={[-0.35, -0.55, 0]} r={1.35} c="#4ade80" s={[1.55, 0.95, 0.75]} amp={0.05} />
          <OrgBall p={[1.65, -0.25, 0.15]} r={0.68} c="#22c55e" s={[1.05, 0.85, 0.75]} amp={0.04} />
          <Ball p={[1.85, 0.18, 0.65]} r={0.17} c="#14532d" /><Ball p={[1.9, 0.24, 0.78]} r={0.06} c="#ffffff" />
          {[[-1.9, -1.25], [-2.35, -0.55], [0.9, -1.35], [1.35, -0.95]].map(([x, y], i) => (
            <Tube key={i} pts={[[x * 0.55, -0.75, 0.25], [x, y, 0.3], [x * 1.18, y - 0.35, 0.25]]} r={0.17} c="#16a34a" seg={28} />
          ))}
          <OrgBall p={[-0.35, -0.35, 0.62]} r={0.78} c="#fecdd3" o={0.92} s={[1.25, 0.95, 0.5]} amp={0.03} />
          <Heart p={[-0.35, -0.3, 0.85]} s={0.72} />
          <Tag show={stage === 2} p={[-0.35, -2.75, 0]} tone="emerald">Ếch ghim ngửa · tim giữ ẩm dung dịch sinh lí</Tag>
        </Part>
        <Part id="automaticity">
          <Ring p={[-0.35, -0.25, 1.15]} R={0.95} r={0.055} c="#dc2626" />
          <Ring p={[-0.35, -0.25, 1.2]} R={1.25} r={0.04} c="#fda4af" />
          <Flow path={[[-1.55, 0.65, 0.9], [-1.05, 0.35, 1.0], [-0.65, 0.05, 1.05]]} n={3} c="#dc2626" r={0.065} speed={0.7} />
          <Tag show={stage === 2} p={[-2.85, 1.55, 0]} tone="rose">Nút xoang nhĩ tự phát xung</Tag>
          <Tag show={stage === 2} p={[1.95, 1.75, 0]} tone="rose">Tách thần kinh trung ương vẫn đập</Tag>
        </Part>
        <Part id="safety">
          <group position={[3.35, -0.75, 0.35]} rotation={[0, 0, -0.5]}>
            <Rod a={[0, 0.85, 0]} b={[0, -0.35, 0]} r={0.07} c="#94a3b8" />
            <OrgBall p={[0, -0.75, 0]} r={0.34} c="#f59e0b" s={[0.65, 1.25, 0.55]} amp={0.02} />
          </group>
          <Tag show={stage === 2} p={[3.35, -2.25, 0]} tone="slate">Dao mổ sắc · điện 6 V · đeo găng</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(3)}>
        <Part id="frog_heart">
          <OrgBall p={[-1.15, -1.05, -0.2]} r={1.15} c="#4ade80" s={[1.7, 0.8, 0.75]} amp={0.05} />
          <Heart p={[-1.15, -0.25, 0.45]} s={0.95} />
          <Ring p={[-1.15, -0.2, 1.05]} R={1.05} r={0.05} c="#fda4af" />
          <Tag show={stage === 3} p={[-1.15, -2.55, 0]} tone="emerald">Đếm nhịp tim ếch trước – sau tác động</Tag>
        </Part>
        <Part id="nerve_control">
          <Tube pts={[[1.15, 1.85, 0.4], [0.45, 1.15, 0.55], [-0.25, 0.55, 0.65], [-0.75, 0.15, 0.7]]} r={0.075} c="#facc15" seg={50} />
          <Tube pts={[[1.45, 1.65, 0.35], [0.75, 0.95, 0.5], [0.05, 0.35, 0.6], [-0.55, -0.05, 0.65]]} r={0.065} c="#0f766e" seg={50} />
          <OrgBall p={[1.75, 2.05, 0.2]} r={0.55} c="#334155" s={[1.35, 0.8, 0.6]} amp={0.02} />
          <Ball p={[1.55, 2.05, 0.62]} r={0.13} c="#facc15" /><Ball p={[1.95, 2.05, 0.62]} r={0.13} c="#38bdf8" />
          <Flow path={[[1.15, 1.8, 0.65], [0.45, 1.15, 0.75], [-0.3, 0.55, 0.8]]} n={4} c="#facc15" r={0.06} speed={0.7} />
          <Tag show={stage === 3} p={[1.75, 2.95, 0]} tone="amber">Máy kích thích điện 6 V</Tag>
          <Tag show={stage === 3} p={[0.85, 0.15, 0]} tone="emerald">Đối giao cảm: chậm lại</Tag>
          <Tag show={stage === 3} p={[0.95, -0.75, 0]} tone="rose">Giao cảm: nhanh hơn</Tag>
        </Part>
        <Part id="adrenaline">
          <group position={[3.15, 0.75, 0.4]} rotation={[0, 0, 0.45]}>
            <Cyl rt={0.16} rb={0.3} h={1.5} c="#bae6fd" o={0.55} open />
            <Ball p={[0, 0.92, 0]} r={0.3} c="#f43f5e" s={[1, 0.75, 1]} />
            <Ball p={[0, -0.95, 0]} r={0.13} c="#fb923c" />
          </group>
          <Flow path={[[2.65, 0.05, 0.75], [1.75, -0.25, 0.85], [0.65, -0.35, 0.9], [-0.35, -0.3, 0.95]]} n={5} c="#ea580c" r={0.07} speed={0.65} />
          <Tag show={stage === 3} p={[3.15, 2.15, 0]} tone="amber">Nhỏ adrenalin 1/50 000</Tag>
          <Tag show={stage === 3} p={[2.65, -1.65, 0]} tone="rose">Tim đập nhanh, mạnh hơn</Tag>
        </Part>
      </Damp>

      <Label id="pulse_count" p={[-1.15, 2.35, 0]} anchor={[0.3, 0.75, 0.7]} />
      <Label id="rest_exercise" p={[1.15, 2.75, 0]} anchor={[-3.0, 1.75, 0.6]} onlySelected />
      <Label id="blood_pressure" p={[-1.85, 2.35, 0]} anchor={[-2.5, 0.55, 0.8]} />
      <Label id="bp_values" p={[2.75, 3.0, 0]} anchor={[2.75, 1.55, 0.7]} onlySelected />
      <Label id="frog_heart" p={[kf(t, [5.5, 5.5, -0.35, -1.15]), kf(t, [0, 0, 1.65, 1.55]), 0]} anchor={[kf(t, [5.5, 5.5, -0.35, -1.15]), kf(t, [0, 0, 0.55, 0.75]), 0.95]} />
      <Label id="automaticity" p={[-2.85, 2.55, 0]} anchor={[-1.15, 0.45, 1.0]} onlySelected />
      <Label id="nerve_control" p={[-0.15, 2.75, 0]} anchor={[0.35, 1.05, 0.7]} />
      <Label id="adrenaline" p={[3.15, 3.0, 0]} anchor={[3.0, 1.55, 0.7]} onlySelected />
      <Label id="safety" p={[3.15, 0.65, 0]} anchor={[3.35, -0.35, 0.7]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m11_circulation_lab',
  titleVi: 'Thực hành: Một số thí nghiệm về tuần hoàn',
  titleEn: 'Practical: Experiments on Circulation',
  source: 'SGK Sinh học 11 KNTT – Bài 11',
  parts,
  stages: [
    { titleVi: 'Đếm nhịp tim qua bắt mạch', titleEn: 'Counting the pulse', descVi: 'Bắt mạch cổ tay đếm 1 phút lúc nghỉ và ngay sau vận động 2 phút, so sánh kết quả.', descEn: 'Count the wrist pulse at rest and after exercise.' },
    { titleVi: 'Đo huyết áp điện tử', titleEn: 'Measuring blood pressure', descVi: 'Tay ngang mức tim, bọc cao su trên khuỷu tay khoảng 1 cm, đọc tâm thu, tâm trương.', descEn: 'Correct cuff position and reading systolic, diastolic values.' },
    { titleVi: 'Tim ếch và tính tự động', titleEn: 'Frog heart automaticity', descVi: 'Tim ếch mổ lộ vẫn đập nhịp nhàng nhờ nút xoang nhĩ tự phát xung.', descEn: 'The exposed frog heart beats on its own.' },
    { titleVi: 'Thần kinh và adrenalin', titleEn: 'Nerves and adrenaline', descVi: 'Kích thích dây thần kinh hỗn hợp và nhỏ adrenalin làm nhịp tim ếch thay đổi.', descEn: 'Nerve stimulation and adrenaline change heart rate.' },
  ],
  Scene,
  camera: [0, 0.35, 10.2],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
};
export default def;
