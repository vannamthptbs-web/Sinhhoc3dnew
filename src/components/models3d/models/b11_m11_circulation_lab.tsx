import React from 'react';
import { ModelDef, Part, Label, Flow, Tag, Arrow, Damp, kf } from '../engine';
import { Loft, Strands, V3 } from '../kits/organ';
import {
  LabBench, ForearmHandReal, PressingFingers, StethoscopeReal, StopwatchReal,
  CuffReal, BPMonitorReal, FrogDissectionReal, ScalpelReal, ForcepsReal,
  DropperReal, SalineBottleReal, StimulatorReal, GloveReal, NerveReal,
  PulseRing, RoundedSlab, FrogHeartReal,
} from '../kits/c1b';
import { Dots } from './b11_shared';

/** Đường điện tim trên giấy: chậm đều lúc nghỉ / nhanh sau vận động */
import { DissectPan, FrogHeart } from '../kits/thuc-hanh';
import { FrogOrgans } from '../kits/con-vat-cat';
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


const EcgStrip: React.FC<{ p: V3; fast?: boolean; c?: string }> = ({ p, fast, c = '#c0392b' }) => {
  const pts = React.useMemo<V3[]>(() => {
    const out: V3[] = [[-0.85, 0, 0.06]];
    const beats = fast ? 5 : 3;
    for (let i = 0; i < beats; i++) {
      const x = -0.85 + (i + 0.5) * (1.7 / beats);
      out.push([x - 0.09, 0.02, 0.06], [x - 0.03, -0.05, 0.06], [x, fast ? 0.3 : 0.24, 0.06],
        [x + 0.04, -0.08, 0.06], [x + 0.1, 0.05, 0.06]);
    }
    out.push([0.85, 0, 0.06]);
    return out;
  }, [fast]);
  return (
    <group position={p}>
      <RoundedSlab s={[1.95, 0.62, 0.05]} c="#fdf6ec" rough={0.85} r={0.04} />
      {/* giấy kẻ ô: lưới ngang + dọc đều nhau */}
      {[-0.24, -0.16, -0.08, 0, 0.08, 0.16, 0.24].map((y, i) => (
        <RoundedSlab key={'h' + i} p={[0, y, 0.035]} s={[1.88, i % 2 ? 0.008 : 0.014, 0.012]} c="#e0b8ac" rough={0.85} r={0.004} />
      ))}
      {Array.from({ length: 17 }, (_, i) => -0.88 + i * 0.11).map((x, i) => (
        <RoundedSlab key={'v' + i} p={[x, 0, 0.035]} s={[i % 2 ? 0.008 : 0.014, 0.56, 0.012]} c="#e0b8ac" rough={0.85} r={0.004} />
      ))}
      <Loft pts={pts} radii={pts.map(() => 0.018)} c={c} rough={0.45} seg={110} radial={7} seed={fast ? 7 : 5} />
    </group>
  );
};

/** Ô phóng to tim ếch đặt hẳn bên trái + đường nối mảnh tới tim nhỏ trong lồng ngực */
const FrogHeartInset: React.FC<{ chest: V3; beatSpeed?: number; beatAmp?: number }> = ({
  chest, beatSpeed = 1, beatAmp = 0.07,
}) => (
  <group>
    <RoundedSlab p={[-3.82, 0.72, 0.05]} s={[1.86, 2.42, 0.09]} c="#e3ebef" rough={0.55} r={0.09} />
    <RoundedSlab p={[-3.82, 0.72, 0.11]} s={[1.68, 2.24, 0.05]} c="#f4f8f3" rough={0.7} r={0.07} />
    <FrogHeartReal p={[-3.82, 0.68, 0.42]} s={0.92} beatSpeed={beatSpeed} beatAmp={beatAmp} />
    {/* đường nối mảnh từ ô phóng to tới tim thật trong lồng ngực */}
    <Loft pts={[[-2.88, 0.62, 0.55], [-2.3, 0.45, 0.7], chest]}
      radii={[0.016, 0.014, 0.012]} c="#64748b" rough={0.5} seg={36} radial={7} seed={621} />
    <Loft pts={[[-2.88, 1.05, 0.55], [-2.35, 0.95, 0.68], [chest[0] - 0.12, chest[1] + 0.42, chest[2]]]}
      radii={[0.011, 0.01, 0.009]} c="#94a3b8" rough={0.5} seg={36} radial={7} seed={622} />
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  const droplets = React.useMemo(
    () => Array.from({ length: 10 }, (_, i) => ({
      p: [2.52 + (i % 3) * 0.12, 0.02 - i * 0.09, 0.95] as V3, s: 0.7 + (i % 3) * 0.25,
    })), []);
  return (
    <group>
      {/* GĐ1: bắt mạch cổ tay + đồng hồ bấm giờ + tim thật + ống nghe */}
      <Damp exact s={w(0)}>
        <Part id="pulse_count">
          <LabBench />
          <ForearmHandReal p={[-0.55, -1.62, 0.25]} s={1.02} />
          <PressingFingers p={[0.92, -1.34, 0.42]} s={0.98} />
          <PulseRing p={[1.02, -1.48, 0.98]} r={0.27} c="#dc2626" speed={1.15} />
          <Flow path={[[-1.6, -1.28, 0.78], [-0.4, -1.3, 0.84], [0.9, -1.32, 0.9]]}
            n={4} c="#dc2626" r={0.055} speed={0.62} />
          <Tag show={stage === 0} p={[0.55, -2.42, 0.6]} tone="rose">Ba ngón ấn rãnh quay cổ tay</Tag>
          <StopwatchReal p={[3.35, -1.28, 0.55]} s={1.05} rot={[-0.18, -0.22, 0.08]} />
          <Tag show={stage === 0} p={[3.35, -2.42, 0]} tone="slate">Đếm trong 1 phút</Tag>
        </Part>
        <Part id="rest_exercise">
          {/* tim thật HRA đập + ống nghe trên bàn + điện tim nghỉ/vận động */}
          <StethoscopeReal p={[-1.55, -1.52, 1.05]} s={0.72} rot={[-1.15, 0, 0.5]} />
          <RoundedSlab p={[0.95, 1.22, 0.08]} s={[2.7, 2.05, 0.09]} c="#e3ebef" rough={0.55} r={0.08} />
          <Loft pts={[[0.05, 0.52, 0.02], [0.05, -2.0, 0.02]]} radii={[0.035, 0.04]} c="#7c8a99" rough={0.3} seg={24} radial={10} />
          <Loft pts={[[1.85, 0.52, 0.02], [1.85, -2.0, 0.02]]} radii={[0.035, 0.04]} c="#7c8a99" rough={0.3} seg={24} radial={10} />
          <EcgStrip p={[0.55, 1.74, 0.35]} />
          <Tag show={stage === 0} p={[0.55, 2.3, 0]} tone="sky">Lúc nghỉ: chậm, đều</Tag>
          <EcgStrip p={[1.35, 0.72, 0.35]} fast />
          <Tag show={stage === 0} p={[1.35, 1.28, 0]} tone="rose">Sau vận động 2 phút: nhanh hơn</Tag>
          <Flow path={[[0.75, 0.28, 0.8], [1.35, 0.42, 0.85], [1.95, 0.5, 0.8]]}
            n={4} c="#dc2626" r={0.055} speed={0.95} />
        </Part>
      </Damp>

      {/* GĐ2: đo huyết áp điện tử, bao đo trên khuỷu, tay ngang mức tim */}
      <Damp exact s={w(1)}>
        <Part id="blood_pressure">
          <LabBench />
          <ForearmHandReal p={[-0.35, -1.5, 0.25]} s={1.02} sleeve="rolled" />
          <CuffReal p={[-2.42, -1.45, 0.27]} s={1.0} />
          {/* ống khí từ bao đo tới máy */}
          <Loft pts={[[-1.7, -1.85, 0.75], [-0.85, -2.05, 0.85], [0.25, -1.98, 0.8], [1.55, -1.72, 0.65], [2.28, -1.35, 0.55]]}
            radii={[0.06, 0.062, 0.062, 0.058, 0.052]} c="#334155" rough={0.5} seg={72} radial={13} seed={601} />
          {/* tim thật cùng độ cao với cánh tay + đường mức ngang */}
          <Strands r={0.018} sag={0.01} c="#d97706" pairs={[
            [[-3.5, -1.08, 0.8], [0.75, -1.08, 0.8]],
          ]} />
          <Tag show={stage === 1} p={[-3.3, -0.55, 0]} tone="rose">Tay ngang mức tim</Tag>
          <Tag show={stage === 1} p={[-2.42, -2.52, 0.6]} tone="sky">Vòng bít phẳng ôm bắp tay, trên khuỷu ~1 cm</Tag>
          <StethoscopeReal p={[0.55, -1.38, 0.95]} s={0.68} rot={[-1.15, 0, -0.45]} />
        </Part>
        <Part id="bp_values">
          <BPMonitorReal p={[3.05, -0.72, 0.35]} s={1.02} rot={[0, -0.14, 0]} />
          <Tag show={stage === 1} p={[3.05, 0.68, 0.95]} tone="sky">118 / 76 mmHg</Tag>
          <Tag show={stage === 1} p={[1.5, -0.35, 0.95]} tone="slate">Tâm thu / tâm trương</Tag>
          <Tag show={stage === 1} p={[3.05, 1.05, 0]} tone="sky">Huyết áp kế điện tử</Tag>
          <Tag show={stage === 1} p={[2.35, -2.62, 0]} tone="slate">Máy tự bơm, xả khí · đo lại sau ~3 phút</Tag>
          <Flow path={[[1.9, -1.55, 0.85], [2.35, -1.3, 0.88], [2.68, -1.05, 0.85]]}
            n={3} c="#38bdf8" r={0.05} speed={0.6} />
        </Part>
      </Damp>

      {/* GĐ3: ếch ghim ngửa mổ lộ tim, tính tự động, an toàn thực hành */}
      <Damp exact s={w(2)}>
        <Part id="frog_heart">
          <LabBench />
          <DissectPan p={[-0.75, -1.78, 0.25]} w={3.7} d={2.0} /><FrogOrgans p={[-0.75, -1.62, 0.25]} s={1.42} />
          <FrogHeart p={[-3.55, 0.85, 0.2]} s={0.95} beat={0.8} />
          <Tag show={stage === 2} p={[-3.55, 2.75, 0]} tone="rose">Tim ếch phóng to: 3 ngăn</Tag>
          <Strands r={0.012} sag={0.01} c="#94a3b8" pairs={[[[-2.85, 0.0, 0.3], [-0.45, -0.95, 0.5]], [[-3.0, 1.9, 0.3], [-0.45, -0.8, 0.5]]]} />
          <SalineBottleReal p={[2.95, -1.28, 0.35]} s={0.95} />
          <RoundedSlab p={[2.05, -2.02, 0.55]} s={[0.85, 0.13, 0.7]} c="#5b7d8c" rough={0.45} metal={0.4} r={0.05} />
          <Loft pts={[[2.05, -1.98, 0.55], [2.05, 0.72, 0.55], [1.35, 0.78, 0.7]]} radii={[0.04, 0.038, 0.032]} c="#7c8a99" rough={0.3} seg={48} radial={10} />
          <DropperReal p={[1.28, 0.62, 0.72]} s={0.9} rot={[0, 0, 0.42]} liquidC="#9fd3e8" />
          <Flow path={[[0.95, 0.05, 0.85], [0.4, -0.4, 0.85], [-0.2, -0.85, 0.8]]}
            n={4} c="#38bdf8" r={0.05} speed={0.55} />
          <Tag show={stage === 2} p={[-0.85, -2.72, 0]} tone="emerald">Ếch đã phá tuỷ, mổ lộ tim, giữ ẩm. Hình vẽ trong suốt để thấy tim</Tag>
        </Part>
        <Part id="automaticity">
          {/* đầu dây thần kinh đã cắt: tim vẫn tự đập nhờ nút xoang nhĩ */}
          <NerveReal pts={[[0.35, 1.2, 0.5], [0.05, 0.4, 0.6], [-0.2, -0.45, 0.6]]} r={0.04} />
          <Arrow a={[0.95, 1.3, 0.55]} b={[0.45, 1.2, 0.55]} c="#d97706" r={0.04} />
          <Tag show={stage === 2} p={[1.12, 1.82, 0]} tone="amber">Đã cắt khỏi thần kinh trung ương</Tag>
          <Tag show={stage === 2} p={[-1.35, 1.35, 0]} tone="rose">Nút xoang nhĩ tự phát xung</Tag>
          <Flow path={[[-3.75, 1.35, 0.7], [-3.55, 0.9, 0.8], [-3.5, 0.3, 0.8]]}
            n={3} c="#dc2626" r={0.05} speed={0.75} />
        </Part>
        <Part id="safety">
          <ScalpelReal p={[3.62, -1.72, 0.85]} s={0.85} rot={[-1.35, 0, -0.4]} />
          <ForcepsReal p={[2.95, -1.78, 0.95]} s={0.82} rot={[-1.35, 0, 0.35]} />
          <GloveReal p={[3.55, -1.55, 0.15]} s={0.78} rot={[-1.25, 0, -0.25]} />
          <Tag show={stage === 2} p={[3.3, -2.48, 0.6]} tone="slate">Dao mổ sắc · điện 6 V · đeo găng</Tag>
        </Part>
      </Damp>

      {/* GĐ4: kích thích dây thần kinh hỗn hợp + nhỏ adrenalin */}
      <Damp exact s={w(3)}>
        <Part id="frog_heart">
          <LabBench />
          <DissectPan p={[-0.85, -1.78, 0.25]} w={3.7} d={2.0} /><FrogOrgans p={[-0.85, -1.62, 0.25]} s={1.42} />
          <FrogHeart p={[-3.55, 0.85, 0.2]} s={0.95} beat={1.55} amp={0.1} />
          <Tag show={stage === 3} p={[-3.55, 2.75, 0]} tone="rose">Tim ếch phóng to: 3 ngăn</Tag>
          <Strands r={0.012} sag={0.01} c="#94a3b8" pairs={[[[-2.85, 0.0, 0.3], [-0.55, -0.95, 0.5]], [[-3.0, 1.9, 0.3], [-0.55, -0.8, 0.5]]]} />
          <Tag show={stage === 3} p={[-0.95, -2.72, 0]} tone="emerald">Đếm nhịp tim ếch trước – sau tác động</Tag>
        </Part>
        <Part id="nerve_control">
          <StimulatorReal p={[2.45, -1.32, 0.25]} s={0.95} rot={[0, -0.12, 0]} />
          <Tag show={stage === 3} p={[2.45, -0.42, 0]} tone="amber">Máy kích thích điện 6 V</Tag>
          {/* điện cực + dây dẫn tới dây thần kinh hỗn hợp vào tim */}
          <Loft pts={[[2.3, -1.05, 0.75], [1.5, -0.35, 0.85], [0.6, -0.3, 0.8], [-0.3, -0.72, 0.7]]}
            radii={[0.035, 0.036, 0.034, 0.03]} c="#c0392b" rough={0.5} seg={64} radial={11} seed={611} />
          <Loft pts={[[2.62, -1.05, 0.72], [1.7, -0.6, 0.88], [0.7, -0.55, 0.85], [-0.28, -0.86, 0.72]]}
            radii={[0.035, 0.036, 0.034, 0.03]} c="#1f2a38" rough={0.5} seg={64} radial={11} seed={612} />
          <NerveReal pts={[[0.0, -0.45, 0.72], [-0.28, -0.75, 0.7], [-0.42, -0.98, 0.6]]} r={0.04} />
          <Flow path={[[1.9, -0.6, 0.92], [1.0, -0.3, 0.95], [0.3, -0.45, 0.9], [-0.35, -0.85, 0.8]]}
            n={5} c="#facc15" r={0.05} speed={0.8} />
          <Tag show={stage === 3} p={[0.62, 0.62, 0]} tone="emerald">Đối giao cảm: chậm lại</Tag>
          <Tag show={stage === 3} p={[1.0, 1.15, 0]} tone="rose">Giao cảm: nhanh hơn</Tag>
        </Part>
        <Part id="adrenaline">
          <RoundedSlab p={[3.85, -2.02, 0.55]} s={[0.8, 0.13, 0.65]} c="#5b7d8c" rough={0.45} metal={0.4} r={0.05} />
          <Loft pts={[[3.85, -1.98, 0.55], [3.85, 0.95, 0.55], [3.05, 1.0, 0.72]]} radii={[0.04, 0.038, 0.032]} c="#7c8a99" rough={0.3} seg={48} radial={10} />
          <DropperReal p={[2.98, 0.82, 0.75]} s={0.95} rot={[0, 0, 0.42]} liquidC="#f2a65a" />
          <Dots items={droplets} r={0.045} c="#f2a65a" o={0.95} />
          <Flow path={[[2.55, 0.12, 0.95], [1.5, 0.3, 0.95], [0.5, 0.05, 0.92], [-0.35, -0.8, 0.85]]}
            n={6} c="#ea580c" r={0.055} speed={0.7} />
          <Tag show={stage === 3} p={[3.3, 1.92, 0]} tone="amber">Nhỏ adrenalin 1/50 000</Tag>
          <Tag show={stage === 3} p={[2.85, -1.72, 0]} tone="rose">Tim đập nhanh, mạnh hơn</Tag>
          <SalineBottleReal p={[4.05, -1.5, 0.1]} s={0.78} />
        </Part>
      </Damp>

      <Label id="pulse_count" p={[0.35, 2.72, 0]} anchor={[1.22, -0.95, 0.95]} />
      <Label id="rest_exercise" p={[1.95, 2.72, 0]} anchor={[1.95, 1.9, 0.6]} onlySelected />
      <Label id="blood_pressure" p={[-1.35, 1.15, 0]} anchor={[-2.42, -0.8, 0.85]} />
      <Label id="bp_values" p={[3.05, 2.72, 0]} anchor={[3.05, 1.45, 0.7]} onlySelected />
      <Label id="frog_heart" p={[kf(t, [5.5, 5.5, -0.85, -0.95]), kf(t, [0, 0, 2.05, 2.05]), 0]}
        anchor={[kf(t, [5.5, 5.5, -0.35, -0.45]), kf(t, [0, 0, -0.85, -0.85]), 0.6]} />
      <Label id="automaticity" p={[0.35, 2.35, 0]} anchor={[-0.95, 0.0, 0.9]} onlySelected />
      <Label id="nerve_control" p={[-0.35, 1.35, 0]} anchor={[-0.2, -0.12, 0.95]} />
      <Label id="adrenaline" p={[3.3, 2.72, 0]} anchor={[2.95, 1.45, 0.85]} onlySelected />
      <Label id="safety" p={[3.55, -0.55, 0]} anchor={[3.55, -1.35, 0.7]} onlySelected />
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
