import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ModelDef, Part, Label, M, Ball, Tube, Flow, Tag, Arrow, Damp, kf } from '../engine';
import { OrgBall, Dots, seeded, V3 } from './b11_shared';

const parts: ModelDef['parts'] = [
  { id: 'atrium', nameVi: 'Tâm nhĩ (phải – trái)', nameEn: 'Atria', ipa: '/ˈeɪtriə/', color: '#f472b6', stages: [0], descVi: 'Hai ngăn trên nhận máu từ tĩnh mạch: tâm nhĩ phải nhận máu nghèo O₂ từ cơ thể, tâm nhĩ trái nhận máu giàu O₂ từ phổi.', descEn: 'The upper chambers receive blood: right atrium from the body, left atrium from the lungs.' },
  { id: 'ventricle', nameVi: 'Tâm thất (phải – trái)', nameEn: 'Ventricles', ipa: '/ˈventrɪklz/', color: '#dc2626', stages: [0], descVi: 'Hai ngăn dưới bơm máu vào động mạch; tâm thất trái thành dày nhất vì bơm máu đi khắp cơ thể (vòng lớn).', descEn: 'The lower chambers pump blood into arteries; the left ventricle wall is thickest.' },
  { id: 'valve', nameVi: 'Van tim', nameEn: 'Heart valves', ipa: '/hɑːt vælvz/', color: '#f59e0b', stages: [0], descVi: 'Van nhĩ – thất (ba lá bên phải, hai lá bên trái) và van bán nguyệt giữ máu chảy một chiều: nhĩ → thất → động mạch.', descEn: 'Atrioventricular and semilunar valves keep blood flowing one way.' },
  { id: 'aorta', nameVi: 'Động mạch chủ', nameEn: 'Aorta', ipa: '/eɪˈɔːtə/', color: '#ef4444', stages: [0], descVi: 'Động mạch lớn nhất, đưa máu giàu O₂ từ tâm thất trái đi nuôi cơ thể (vòng tuần hoàn lớn).', descEn: 'The largest artery, carrying oxygen-rich blood from the left ventricle to the body.' },
  { id: 'pulmonary_vessels', nameVi: 'Động – tĩnh mạch phổi', nameEn: 'Pulmonary artery & vein', ipa: '/ˈpʌlmənəri/', color: '#0284c7', stages: [0], descVi: 'Động mạch phổi đưa máu nghèo O₂ từ tâm thất phải lên phổi; tĩnh mạch phổi đưa máu giàu O₂ về tâm nhĩ trái. Đây là ngoại lệ: động mạch chứa máu nghèo O₂.', descEn: 'The pulmonary artery carries oxygen-poor blood to the lungs; the pulmonary vein returns oxygen-rich blood.' },
  { id: 'pulmonary_circuit', nameVi: 'Vòng tuần hoàn nhỏ', nameEn: 'Pulmonary circuit', ipa: '/ˈpʌlmənəri ˈsɜːkɪt/', color: '#38bdf8', stages: [1], descVi: 'Tâm thất phải → động mạch phổi → mao mạch phổi (nhận O₂, thải CO₂) → tĩnh mạch phổi → tâm nhĩ trái.', descEn: 'Right ventricle → pulmonary artery → lung capillaries → pulmonary vein → left atrium.' },
  { id: 'systemic_circuit', nameVi: 'Vòng tuần hoàn lớn', nameEn: 'Systemic circuit', ipa: '/sɪˈstemɪk ˈsɜːkɪt/', color: '#ef4444', stages: [1], descVi: 'Tâm thất trái → động mạch chủ → mao mạch cơ thể (cấp O₂, dinh dưỡng; nhận CO₂, chất thải) → tĩnh mạch chủ → tâm nhĩ phải.', descEn: 'Left ventricle → aorta → body capillaries → vena cava → right atrium.' },
  { id: 'lungs', nameVi: 'Phổi', nameEn: 'Lungs', ipa: '/lʌŋz/', color: '#fb7185', stages: [1], descVi: 'Nơi máu trao đổi khí: nhận O₂, thải CO₂ qua mao mạch quanh phế nang.', descEn: 'Where blood exchanges gases: takes up O₂ and releases CO₂.' },
  { id: 'open_system', nameVi: 'Hệ tuần hoàn hở', nameEn: 'Open circulatory system', ipa: '/ˈəʊpən ˌsɜːkjəˈleɪtəri/', color: '#f59e0b', stages: [2], descVi: 'Tim ống bơm dịch tuần hoàn vào khoang cơ thể, dịch tiếp xúc trực tiếp với tế bào rồi về tim qua lỗ tim. Áp lực thấp, chậm (côn trùng, tôm, ốc…).', descEn: 'A tubular heart pumps fluid into body cavities where it bathes cells directly; low pressure and slow.' },
  { id: 'closed_system', nameVi: 'Hệ tuần hoàn kín', nameEn: 'Closed circulatory system', ipa: '/kləʊzd ˌsɜːkjəˈleɪtəri/', color: '#dc2626', stages: [2], descVi: 'Máu lưu thông trong mạch kín, trao đổi qua thành mao mạch. Áp lực cao, nhanh, điều hoà tốt (giun đốt, mực, động vật có xương sống).', descEn: 'Blood stays inside vessels and exchanges through capillary walls; high pressure and fast.' },
  { id: 'single', nameVi: 'Tuần hoàn đơn (cá)', nameEn: 'Single circulation (fish)', ipa: '/ˈsɪŋɡl ˌsɜːkjəˈleɪʃn/', color: '#0284c7', stages: [3], descVi: 'Một vòng tuần hoàn, tim 2 ngăn (1 tâm nhĩ, 1 tâm thất), máu qua tim một lần; máu ở tim là máu nghèo O₂, qua mang mới giàu O₂.', descEn: 'One circuit, two-chambered heart; blood passes through the heart once and is oxygenated at the gills.' },
  { id: 'amphibian', nameVi: 'Tim 3 ngăn (lưỡng cư)', nameEn: 'Three-chambered heart', ipa: '/θriː ˈtʃeɪmbəd hɑːt/', color: '#7c3aed', stages: [3], descVi: 'Lưỡng cư: 2 tâm nhĩ, 1 tâm thất chung nên máu giàu và nghèo O₂ pha trộn một phần; bò sát có vách hụt ngăn tâm thất (cá sấu 4 ngăn).', descEn: 'Amphibians have two atria and one ventricle, so oxygen-rich and oxygen-poor blood partly mix.' },
  { id: 'double', nameVi: 'Tuần hoàn kép (chim, thú)', nameEn: 'Double circulation', ipa: '/ˈdʌbl ˌsɜːkjəˈleɪʃn/', color: '#dc2626', stages: [3], descVi: 'Hai vòng lớn – nhỏ, tim 4 ngăn, máu qua tim hai lần; máu giàu và nghèo O₂ tách hoàn toàn, hiệu quả trao đổi chất cao.', descEn: 'Two circuits and a four-chambered heart; oxygen-rich and oxygen-poor blood are fully separated.' },
];

/** Nhịp tim: co bóp nhẹ liên tục */
const Beat: React.FC<{ children: React.ReactNode; amp?: number }> = ({ children, amp = 0.035 }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const s = 1 + amp * Math.pow(Math.max(0, Math.sin(clock.getElapsedTime() * 4.4)), 3);
    ref.current?.scale.setScalar(s);
  });
  return <group ref={ref}>{children}</group>;
};

/** Van lá: các lá mỏng bo tròn chụm xuống */
const Valve: React.FC<{ p: V3; n: number }> = ({ p, n }) => (
  <group position={p}>
    {Array.from({ length: n }).map((_, i) => {
      const a = (i / n) * Math.PI * 2 + 0.4;
      return <OrgBall key={i} p={[Math.cos(a) * 0.17, -0.1, Math.sin(a) * 0.13]} r={0.2} c="#fbbf24" s={[0.85, 1.15, 0.32]} rot={[Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]} amp={0.01} />;
    })}
    <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.3, 0.045, 14, 40]} /><M c="#f59e0b" /></mesh>
  </group>
);

/** Tim 4 ngăn cắt mở mặt trước. Phải của bệnh nhân ở bên trái hình. */
const Heart: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <group scale={s}>
    <Beat>
      {/* thành cơ tim phía sau */}
      <OrgBall p={[0, -0.25, -0.42]} r={1.35} c="#e11d48" s={[1.12, 1.28, 0.72]} amp={0.02} />
      <OrgBall p={[0.18, -1.55, -0.3]} r={0.72} c="#be123c" s={[0.95, 1.25, 0.7]} rot={[0, 0, 0.35]} amp={0.02} />
      {/* tâm nhĩ */}
      <Part id="atrium">
        <OrgBall p={[-0.72, 0.72, 0.12]} r={0.58} c="#60a5fa" o={0.92} s={[1, 0.92, 0.78]} />
        <OrgBall p={[0.72, 0.72, 0.12]} r={0.58} c="#f87171" o={0.92} s={[1, 0.92, 0.78]} />
        <OrgBall p={[-1.18, 0.95, 0.05]} r={0.3} c="#3b82f6" s={[0.8, 1.05, 0.7]} />
        <OrgBall p={[1.18, 0.95, 0.05]} r={0.3} c="#ef4444" s={[0.8, 1.05, 0.7]} />
      </Part>
      {/* tâm thất */}
      <Part id="ventricle">
        <OrgBall p={[-0.68, -0.72, 0.18]} r={0.72} c="#2563eb" o={0.94} s={[0.92, 1.35, 0.8]} rot={[0, 0, -0.12]} />
        <OrgBall p={[0.68, -0.78, 0.18]} r={0.74} c="#dc2626" o={0.96} s={[0.92, 1.42, 0.8]} rot={[0, 0, 0.14]} />
        {/* vách liên thất */}
        <OrgBall p={[0, -0.72, 0.22]} r={0.62} c="#fb7185" s={[0.34, 1.5, 0.72]} amp={0.015} />
      </Part>
      <Part id="valve">
        <Valve p={[-0.7, 0.08, 0.42]} n={3} />
        <Valve p={[0.7, 0.08, 0.42]} n={2} />
      </Part>
      {/* mạch lớn */}
      <Part id="aorta">
        <Tube pts={[[0.55, 0.35, -0.05], [0.62, 1.35, -0.12], [0.25, 2.05, -0.15], [-0.55, 2.2, -0.15], [-1.05, 1.75, -0.12]]} r={0.27} c="#ef4444" seg={64} />
        <Tube pts={[[-0.55, 2.2, -0.15], [-0.6, 2.75, -0.15]]} r={0.13} c="#f87171" seg={24} />
        <Tube pts={[[-0.05, 2.28, -0.15], [-0.02, 2.8, -0.15]]} r={0.13} c="#f87171" seg={24} />
        <Tube pts={[[0.42, 2.12, -0.15], [0.55, 2.68, -0.15]]} r={0.13} c="#f87171" seg={24} />
      </Part>
      <Part id="pulmonary_vessels">
        {/* động mạch phổi (xanh: máu nghèo O2) chẻ hai nhánh */}
        <Tube pts={[[-0.45, 0.3, 0.32], [-0.55, 1.15, 0.3], [-0.95, 1.65, 0.22]]} r={0.24} c="#2563eb" seg={48} />
        <Tube pts={[[-0.95, 1.65, 0.22], [-1.85, 1.8, 0.1]]} r={0.17} c="#3b82f6" seg={32} />
        <Tube pts={[[-0.95, 1.65, 0.22], [0.35, 1.9, 0.05], [1.8, 1.85, 0.05]]} r={0.17} c="#3b82f6" seg={48} />
        {/* tĩnh mạch phổi (đỏ) về tâm nhĩ trái + tĩnh mạch chủ (xanh) về tâm nhĩ phải */}
        <Tube pts={[[1.95, 0.95, 0.05], [1.45, 0.85, 0.1], [1.05, 0.78, 0.12]]} r={0.16} c="#ef4444" seg={32} />
        <Tube pts={[[-1.55, 2.15, -0.05], [-1.35, 1.45, 0], [-1.12, 1.05, 0.05]]} r={0.2} c="#2563eb" seg={40} />
        <Tube pts={[[-1.35, -1.75, -0.05], [-1.2, -0.9, 0.02], [-1.05, -0.1, 0.08]]} r={0.2} c="#2563eb" seg={40} />
      </Part>
      {/* dòng máu trong tim */}
      <Flow path={[[-1.3, 1.7, 0.45], [-0.95, 0.95, 0.5], [-0.72, 0.25, 0.55], [-0.68, -0.6, 0.6]]} n={4} c="#93c5fd" r={0.07} speed={0.5} />
      <Flow path={[[-0.68, -0.85, 0.6], [-0.55, 0.2, 0.62], [-0.6, 1.2, 0.55], [-1.15, 1.7, 0.45]]} n={4} c="#60a5fa" r={0.07} speed={0.5} offset={0.4} />
      <Flow path={[[1.75, 0.95, 0.45], [1.05, 0.8, 0.52], [0.72, 0.25, 0.55], [0.68, -0.65, 0.6]]} n={4} c="#fca5a5" r={0.07} speed={0.5} offset={0.2} />
      <Flow path={[[0.68, -0.9, 0.6], [0.6, 0.25, 0.6], [0.62, 1.4, 0.35], [0.15, 2.05, 0.3]]} n={4} c="#f87171" r={0.07} speed={0.5} offset={0.6} />
    </Beat>
  </group>
);

/** Tim thu nhỏ cho sơ đồ vòng tuần hoàn / tiến hoá.
 *  Tim cá 2 ngăn chỉ chứa máu nghèo O₂ nên toàn bộ tim một màu xanh. */
const MiniHeart: React.FC<{ chambers: 2 | 3 | 4; p: V3; s?: number }> = ({ chambers, p, s = 1 }) => (
  <group position={p} scale={s}>
    <Beat amp={0.05}>
      <OrgBall p={[0, -0.12, -0.18]} r={0.62} c={chambers === 2 ? '#1d4ed8' : '#e11d48'} s={[1.05, 1.2, 0.7]} amp={0.02} />
      {chambers === 2 && (<>
        <OrgBall p={[0, 0.42, 0.12]} r={0.34} c="#60a5fa" s={[1.1, 0.85, 0.75]} />
        <OrgBall p={[0, -0.32, 0.14]} r={0.42} c="#2563eb" s={[0.95, 1.25, 0.78]} />
      </>)}
      {chambers === 3 && (<>
        <OrgBall p={[-0.32, 0.42, 0.12]} r={0.3} c="#60a5fa" s={[1, 0.9, 0.75]} />
        <OrgBall p={[0.32, 0.42, 0.12]} r={0.3} c="#f87171" s={[1, 0.9, 0.75]} />
        <OrgBall p={[0, -0.35, 0.14]} r={0.45} c="#a855f7" s={[1.05, 1.25, 0.78]} />
      </>)}
      {chambers === 4 && (<>
        <OrgBall p={[-0.32, 0.42, 0.12]} r={0.3} c="#60a5fa" s={[1, 0.9, 0.75]} />
        <OrgBall p={[0.32, 0.42, 0.12]} r={0.3} c="#f87171" s={[1, 0.9, 0.75]} />
        <OrgBall p={[-0.3, -0.35, 0.14]} r={0.36} c="#2563eb" s={[0.9, 1.3, 0.78]} />
        <OrgBall p={[0.3, -0.35, 0.14]} r={0.36} c="#dc2626" s={[0.9, 1.3, 0.78]} />
      </>)}
    </Beat>
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  const openDots = React.useMemo(() => {
    const rnd = seeded(77);
    return Array.from({ length: 42 }, () => ({ p: [-3.55 + rnd() * 2.5, -0.85 + rnd() * 1.7, 0.35 + rnd() * 0.25] as V3, s: 0.7 + rnd() * 0.7 }));
  }, []);
  return (
    <group>
      {/* Cảnh 0: tim 4 ngăn */}
      <Damp exact s={w(0)}>
        <group position={[0, -0.35, 0]} scale={1.12}><Heart /></group>
        <Tag show={stage === 0} p={[-2.85, 1.55, 0]} tone="sky">Máu nghèo O₂</Tag>
        <Tag show={stage === 0} p={[2.85, 1.55, 0]} tone="rose">Máu giàu O₂</Tag>
        <Tag show={stage === 0} p={[0, -3.05, 0]} tone="slate">Nhĩ → Thất → Động mạch (van giữ một chiều)</Tag>
      </Damp>

      {/* Cảnh 1: vòng lớn – vòng nhỏ */}
      <Damp exact s={w(1)}>
        <MiniHeart chambers={4} p={[0, 0.15, 0.3]} s={1.15} />
        <Part id="lungs">
          <OrgBall p={[-2.35, 1.35, 0]} r={0.85} c="#fb7185" o={0.92} s={[0.85, 1.35, 0.62]} rot={[0, 0, 0.18]} />
          <OrgBall p={[2.35, 1.35, 0]} r={0.85} c="#f472b6" o={0.92} s={[0.85, 1.35, 0.62]} rot={[0, 0, -0.18]} />
          <Tube pts={[[0, 3.0, 0.1], [0, 2.35, 0.1], [0, 2.0, 0.1]]} r={0.13} c="#cbd5e1" seg={32} />
          <Tube pts={[[0, 2.05, 0.1], [-1.1, 1.95, 0.1], [-2.05, 1.95, 0.1]]} r={0.09} c="#cbd5e1" seg={40} />
          <Tube pts={[[0, 2.05, 0.1], [1.1, 1.95, 0.1], [2.05, 1.95, 0.1]]} r={0.09} c="#cbd5e1" seg={40} />
        </Part>
        <Part id="pulmonary_circuit">
          <Tube pts={[[-0.35, 0.75, 0.25], [-1.35, 1.35, 0.25], [-2.15, 1.55, 0.3]]} r={0.11} c="#2563eb" seg={40} />
          <Tube pts={[[0.35, 0.75, 0.25], [1.35, 1.35, 0.25], [2.15, 1.55, 0.3]]} r={0.11} c="#2563eb" seg={40} />
          <Tube pts={[[-2.2, 0.85, 0.3], [-1.3, 0.45, 0.3], [-0.45, 0.45, 0.3]]} r={0.1} c="#ef4444" seg={40} />
          <Tube pts={[[2.2, 0.85, 0.3], [1.3, 0.45, 0.3], [0.45, 0.45, 0.3]]} r={0.1} c="#ef4444" seg={40} />
          <Flow path={[[-0.35, 0.75, 0.42], [-1.35, 1.35, 0.42], [-2.15, 1.55, 0.45]]} n={3} c="#93c5fd" r={0.065} speed={0.55} />
          <Flow path={[[2.2, 0.85, 0.45], [1.3, 0.45, 0.45], [0.45, 0.45, 0.45]]} n={3} c="#fca5a5" r={0.065} speed={0.55} offset={0.4} />
        </Part>
        {/* cơ thể phía dưới */}
        <group position={[0, -1.95, 0]}>
          <OrgBall r={0.95} c="#fde68a" o={0.5} s={[1.55, 1.12, 0.55]} amp={0.015} />
          <OrgBall p={[-0.75, 0.05, 0.42]} r={0.34} c="#b45309" s={[1.3, 0.8, 0.6]} />
          <OrgBall p={[0.25, -0.15, 0.45]} r={0.3} c="#f472b6" s={[1.15, 0.85, 0.6]} />
          <OrgBall p={[0.95, 0.18, 0.42]} r={0.24} c="#7c3aed" s={[0.8, 1.15, 0.6]} />
          <OrgBall p={[-0.15, 0.32, 0.42]} r={0.2} c="#dc2626" s={[0.85, 1.1, 0.6]} />
        </group>
        <Part id="systemic_circuit">
          <Tube pts={[[0.42, -0.35, 0.3], [1.15, -1.05, 0.3], [0.85, -1.8, 0.35]]} r={0.12} c="#dc2626" seg={40} />
          <Tube pts={[[-0.85, -1.8, 0.35], [-1.15, -1.05, 0.3], [-0.42, -0.35, 0.3]]} r={0.12} c="#2563eb" seg={40} />
          <Flow path={[[0.42, -0.35, 0.48], [1.15, -1.05, 0.48], [0.85, -1.8, 0.5]]} n={4} c="#f87171" r={0.07} speed={0.55} />
          <Flow path={[[-0.85, -1.8, 0.5], [-1.15, -1.05, 0.48], [-0.42, -0.35, 0.48]]} n={4} c="#60a5fa" r={0.07} speed={0.55} offset={0.4} />
        </Part>
        <Tag show={stage === 1} p={[0, -3.15, 0]} tone="amber">Cơ thể · Body</Tag>
      </Damp>

      {/* Cảnh 2: hệ hở / hệ kín */}
      <Damp exact s={w(2)}>
        <Part id="open_system">
          <group position={[-2.3, 0, 0]}>
            <OrgBall r={1.05} c="#fde68a" o={0.4} s={[1.45, 1.05, 0.6]} amp={0.015} />
            {[-1.05, -0.55, 0, 0.55, 1.05].map((x, i) => (
              <OrgBall key={i} p={[x, 0.78 - Math.abs(x) * 0.12, 0.32]} r={0.3} c="#f59e0b" s={[0.85, 0.62, 0.6]} />
            ))}
            <Tube pts={[[-1.25, 0.85, 0.42], [0, 1.02, 0.45], [1.25, 0.85, 0.42]]} r={0.11} c="#dc2626" seg={48} />
            <Flow path={[[-1.2, 0.86, 0.55], [0, 1.03, 0.58], [1.2, 0.86, 0.55]]} n={5} c="#f87171" r={0.06} speed={0.5} />
            <Dots items={openDots.map(d => ({ p: [d.p[0] + 2.3, d.p[1], d.p[2]] as V3, s: d.s }))} r={0.055} c="#f59e0b" o={0.95} />
            <Arrow a={[1.3, 0.6, 0.45]} b={[1.05, -0.35, 0.45]} c="#f59e0b" r={0.04} />
          </group>
          <Tag show={stage === 2} p={[-2.3, -1.75, 0]} tone="amber">Dịch tràn khoang cơ thể · áp lực thấp</Tag>
        </Part>
        <Part id="closed_system">
          <group position={[2.3, 0, 0]}>
            <OrgBall r={1.05} c="#fecdd3" o={0.38} s={[1.45, 1.05, 0.6]} amp={0.015} />
            <MiniHeart chambers={4} p={[-0.85, 0.45, 0.35]} s={0.72} />
            <Tube pts={[[-0.45, 0.75, 0.4], [0.45, 0.95, 0.4], [1.15, 0.55, 0.4], [1.2, -0.25, 0.4]]} r={0.1} c="#dc2626" seg={56} />
            <Tube pts={[[1.2, -0.25, 0.4], [0.45, -0.75, 0.4], [-0.55, -0.55, 0.4], [-0.9, 0.05, 0.4]]} r={0.1} c="#2563eb" seg={56} />
            {[-0.15, 0.35, 0.85].map((x, i) => (
              <Tube key={i} pts={[[x, 0.82 - i * 0.12, 0.42], [x + 0.12, 0.05, 0.45], [x, -0.62 + i * 0.08, 0.42]]} r={0.035} c="#f472b6" seg={32} />
            ))}
            <Flow path={[[-0.45, 0.75, 0.55], [0.45, 0.95, 0.55], [1.15, 0.55, 0.55], [1.2, -0.25, 0.55]]} n={5} c="#f87171" r={0.06} speed={0.6} />
            <Flow path={[[1.2, -0.25, 0.55], [0.45, -0.75, 0.55], [-0.55, -0.55, 0.55], [-0.9, 0.05, 0.55]]} n={5} c="#60a5fa" r={0.06} speed={0.6} offset={0.4} />
          </group>
          <Tag show={stage === 2} p={[2.3, -1.75, 0]} tone="rose">Máu trong mạch kín · áp lực cao</Tag>
        </Part>
      </Damp>

      {/* Cảnh 3: đơn / 3 ngăn / kép */}
      <Damp exact s={w(3)}>
        <Part id="single">
          <MiniHeart chambers={2} p={[-2.8, -0.55, 0.2]} s={1.05} />
          {/* mang cá */}
          {[-0.28, 0, 0.28].map((dx, i) => (
            <OrgBall key={i} p={[-2.8 + dx, 1.15, 0.1]} r={0.42} c="#f43f5e" o={0.9} s={[0.42, 1.15, 0.5]} rot={[0, 0, dx * 0.8]} />
          ))}
          {/* tim → mang: máu nghèo O₂ (xanh); mang → cơ thể: máu giàu O₂ (đỏ);
              cơ thể → tâm nhĩ: máu đã nhả O₂, nghèo O₂ trở lại (xanh) */}
          <Tube pts={[[-2.8, 0.05, 0.3], [-2.8, 0.75, 0.3]]} r={0.09} c="#2563eb" seg={24} />
          <Tube pts={[[-2.45, 1.25, 0.3], [-1.95, 0.75, 0.3], [-2.02, 0.05, 0.3]]} r={0.09} c="#dc2626" seg={48} />
          <OrgBall p={[-1.98, -0.22, 0.12]} r={0.3} c="#fde68a" o={0.85} s={[1.1, 0.95, 0.6]} amp={0.03} />
          <Tube pts={[[-2.02, -0.05, 0.3], [-2.28, -0.38, 0.3], [-2.52, -0.2, 0.3]]} r={0.09} c="#2563eb" seg={36} />
          <Flow path={[[-2.8, 0.05, 0.45], [-2.8, 0.75, 0.45]]} n={3} c="#60a5fa" r={0.06} speed={0.6} />
          <Flow path={[[-2.45, 1.25, 0.45], [-1.95, 0.75, 0.45], [-2.02, 0.05, 0.45]]} n={4} c="#f87171" r={0.06} speed={0.6} offset={0.3} />
          <Flow path={[[-2.02, -0.05, 0.45], [-2.28, -0.38, 0.45], [-2.52, -0.2, 0.45]]} n={2} c="#60a5fa" r={0.06} speed={0.6} offset={0.55} />
          <Tag show={stage === 3} p={[-2.8, 1.95, 0]} tone="sky">Mang · Gills</Tag>
          <Tag show={stage === 3} p={[-2.8, -1.85, 0]} tone="sky">Đơn · tim 2 ngăn</Tag>
        </Part>
        <Part id="amphibian">
          <MiniHeart chambers={3} p={[0, -0.35, 0.2]} s={1.25} />
          <OrgBall p={[-0.95, 1.05, 0]} r={0.52} c="#fb7185" o={0.9} s={[0.8, 1.25, 0.55]} rot={[0, 0, 0.2]} />
          <OrgBall p={[0.95, 1.05, 0]} r={0.52} c="#f472b6" o={0.9} s={[0.8, 1.25, 0.55]} rot={[0, 0, -0.2]} />
          <Tube pts={[[-0.3, 0.45, 0.3], [-0.8, 0.95, 0.3]]} r={0.08} c="#2563eb" seg={24} />
          <Tube pts={[[0.3, 0.45, 0.3], [0.8, 0.95, 0.3]]} r={0.08} c="#2563eb" seg={24} />
          <Tube pts={[[0, -1.05, 0.3], [0, -1.55, 0.3]]} r={0.1} c="#a855f7" seg={24} />
          <Tag show={stage === 3} p={[0, 1.95, 0]} tone="slate">Phổi · Lungs</Tag>
          <Tag show={stage === 3} p={[0, -2.05, 0]} tone="slate">3 ngăn · máu pha trộn</Tag>
        </Part>
        <Part id="double">
          <MiniHeart chambers={4} p={[2.8, -0.35, 0.2]} s={1.25} />
          <OrgBall p={[1.9, 1.05, 0]} r={0.5} c="#fb7185" o={0.9} s={[0.8, 1.25, 0.55]} rot={[0, 0, 0.2]} />
          <OrgBall p={[3.7, 1.05, 0]} r={0.5} c="#f472b6" o={0.9} s={[0.8, 1.25, 0.55]} rot={[0, 0, -0.2]} />
          <Tube pts={[[2.5, 0.45, 0.3], [2.05, 0.95, 0.3]]} r={0.08} c="#2563eb" seg={24} />
          <Tube pts={[[3.1, 0.45, 0.3], [3.55, 0.95, 0.3]]} r={0.08} c="#2563eb" seg={24} />
          <Tube pts={[[2.95, -1.0, 0.3], [2.95, -1.55, 0.3]]} r={0.1} c="#dc2626" seg={24} />
          <Flow path={[[2.5, 0.45, 0.45], [2.05, 0.95, 0.45]]} n={2} c="#60a5fa" r={0.06} speed={0.6} />
          <Flow path={[[2.95, -1.0, 0.45], [2.95, -1.55, 0.45]]} n={2} c="#f87171" r={0.06} speed={0.6} offset={0.4} />
          <Tag show={stage === 3} p={[2.8, 1.95, 0]} tone="rose">Phổi · Lungs</Tag>
          <Tag show={stage === 3} p={[2.8, -2.05, 0]} tone="rose">Kép · tim 4 ngăn</Tag>
        </Part>
      </Damp>

      <Label id="atrium" p={[-2.85, -0.15, 0.4]} anchor={[-0.95, 0.35, 0.4]} />
      <Label id="ventricle" p={[2.6, -0.85, 0.4]} anchor={[0.85, -1.0, 0.4]} />
      <Label id="valve" p={[2.75, 0.35, 0.5]} anchor={[0.8, -0.25, 0.55]} />
      <Label id="aorta" p={[1.85, 2.35, 0]} anchor={[0.55, 1.9, 0.2]} />
      <Label id="pulmonary_vessels" p={[-2.85, 2.3, 0]} anchor={[-1.6, 1.75, 0.25]} onlySelected />
      <Label id="pulmonary_circuit" p={[0, 2.95, 0]} anchor={[-1.35, 1.4, 0.35]} />
      <Label id="systemic_circuit" p={[2.95, -1.35, 0.4]} anchor={[1.1, -1.15, 0.4]} />
      <Label id="lungs" p={[-3.55, 2.15, 0]} anchor={[-2.5, 1.7, 0.25]} onlySelected />
      <Label id="open_system" p={[-2.3, 2.0, 0]} anchor={[-2.3, 1.15, 0.35]} />
      <Label id="closed_system" p={[2.3, 2.0, 0]} anchor={[2.3, 1.15, 0.35]} />
      <Label id="single" p={[-2.8, 2.6, 0]} anchor={[-2.8, 1.65, 0.25]} />
      <Label id="amphibian" p={[0, 2.6, 0]} anchor={[0, 1.65, 0.25]} />
      <Label id="double" p={[2.8, 2.6, 0]} anchor={[2.8, 1.65, 0.25]} />
      {stage === 1 && <Tag p={[0, -0.95, 0.6]} tone="slate">Tim · Heart</Tag>}
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m10_circulation',
  titleVi: 'Tuần hoàn ở động vật',
  titleEn: 'Circulation in Animals',
  source: 'SGK Sinh học 11 KNTT – Bài 10 (Hình 10.1 tr. 62, Hình 10.2 tr. 63, Hình 10.7 tr. 65)',
  parts,
  stages: [
    { titleVi: 'Tim bốn ngăn và van tim', titleEn: 'Four-chambered heart and valves', descVi: 'Tâm nhĩ nhận máu, tâm thất bơm máu; van giữ dòng một chiều. Bên phải máu nghèo O₂ (xanh), bên trái máu giàu O₂ (đỏ).', descEn: 'Atria receive, ventricles pump; valves keep one-way flow. Right side oxygen-poor (blue), left oxygen-rich (red).' },
    { titleVi: 'Vòng tuần hoàn lớn và nhỏ', titleEn: 'Systemic and pulmonary circuits', descVi: 'Vòng nhỏ đưa máu lên phổi trao đổi khí; vòng lớn đưa máu giàu O₂ nuôi cơ thể và đưa máu nghèo O₂ về tim.', descEn: 'The pulmonary circuit exchanges gases in the lungs; the systemic circuit supplies the body.' },
    { titleVi: 'Hệ tuần hoàn hở và kín', titleEn: 'Open and closed circulatory systems', descVi: 'Hệ hở: dịch tràn khoang cơ thể, áp lực thấp. Hệ kín: máu trong mạch kín, áp lực cao, nhanh.', descEn: 'Open: fluid bathes cells at low pressure. Closed: blood in vessels at high pressure.' },
    { titleVi: 'Tuần hoàn đơn và kép', titleEn: 'Single and double circulation', descVi: 'Cá: đơn, tim 2 ngăn. Lưỡng cư: tim 3 ngăn, máu pha trộn. Chim, thú: kép, tim 4 ngăn, tách dòng hoàn toàn.', descEn: 'Fish: single, two chambers. Amphibians: three chambers, mixing. Birds and mammals: double, four chambers.' },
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
