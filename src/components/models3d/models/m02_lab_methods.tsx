import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, M, Ball, Cyl, Rod, Ring, Spin, Arrow, Damp, Flow, Tube, Caps, BoxM, Bob, organic, kfV3, clamp01, smootherstep } from '../engine';

type V3 = [number, number, number];

const EQUIP = [0];
const PROC = [1];

const STEPS = [
  { id: 'observe', vi: 'Quan sát, thu thập dữ liệu', en: 'Observation', ipa: '/ˌɒbzəˈveɪʃn/', c: '#38bdf8', dv: 'Mọi nghiên cứu đều bắt đầu từ quan sát để thu thập dữ liệu; cần kiên trì, thận trọng, dùng công cụ thích hợp.', de: 'Every study begins with observation to collect data, using suitable tools patiently and carefully.' },
  { id: 'question', vi: 'Đặt câu hỏi', en: 'Asking questions', ipa: '/ˈɑːskɪŋ ˈkwestʃənz/', c: '#22d3ee', dv: 'Sau khi thu được số liệu, nhà khoa học đặt câu hỏi và tìm cách lí giải.', de: 'After collecting data, scientists ask questions and try to explain them.' },
  { id: 'hypothesis', vi: 'Hình thành giả thuyết', en: 'Forming a hypothesis', ipa: '/haɪˈpɒθəsɪs/', c: '#a78bfa', dv: 'Giả thuyết khoa học là cách giải thích có thể kiểm chứng bằng thực nghiệm; dùng suy luận diễn giải đưa ra dự đoán "nếu… thì…".', de: 'A hypothesis is a testable explanation; deduction gives "if… then…" predictions.' },
  { id: 'experiment', vi: 'Thiết kế và tiến hành thí nghiệm kiểm chứng', en: 'Testing with experiments', ipa: '/ɪkˈsperɪmənt/', c: '#f59e0b', dv: 'Gồm lô đối chứng và lô thí nghiệm; mọi yếu tố giống nhau trừ yếu tố cần nghiên cứu.', de: 'A control group and an experimental group that differ only in the factor being studied.' },
  { id: 'analyse', vi: 'Phân tích kết quả', en: 'Analysing results', ipa: '/ˈænəlaɪzɪŋ rɪˈzʌlts/', c: '#f472b6', dv: 'Trình bày dữ liệu bằng bảng, đồ thị; trục hoành – biến độc lập, trục tung – biến phụ thuộc; dùng thống kê.', de: 'Data are shown in tables and graphs; the x-axis is the independent variable, the y-axis the dependent one.' },
  { id: 'conclude', vi: 'Rút ra kết luận', en: 'Drawing conclusions', ipa: '/ˈdrɔːɪŋ kənˈkluːʒnz/', c: '#22c55e', dv: 'Chấp nhận hoặc bác bỏ giả thuyết; giả thuyết được kiểm nghiệm rộng rãi, được thừa nhận thì thành học thuyết.', de: 'Accept or reject the hypothesis; a widely tested and accepted one becomes a theory.' },
];

const parts: ModelDef['parts'] = [
  { id: 'microscope', nameVi: 'Kính hiển vi quang học', nameEn: 'Light microscope', ipa: '/laɪt ˈmaɪkrəskəʊp/', color: '#e2e8f0', stages: EQUIP, descVi: 'Dùng nguồn sáng điện hay ánh sáng mặt trời; phóng đại tối đa 1 500 lần, độ phân giải khoảng 200 nm. (Kính hiển vi điện tử dùng chùm electron, phóng đại tới 50 triệu lần.)', descEn: 'Uses electric light or sunlight; up to 1,500× magnification and about 200 nm resolution.' },
  { id: 'eyepiece', nameVi: 'Thị kính', nameEn: 'Eyepiece', ipa: '/ˈaɪpiːs/', color: '#38bdf8', stages: EQUIP, descVi: 'Thấu kính ở đầu trên của ống kính, nơi mắt nhìn vào để quan sát mẫu vật (thường 10x).', descEn: 'The lens at the top of the tube that you look through (usually 10×).' },
  { id: 'objective', nameVi: 'Vật kính', nameEn: 'Objective lens', ipa: '/əbˈdʒektɪv lenz/', color: '#fbbf24', stages: EQUIP, descVi: 'Thấu kính gần mẫu vật (10x, 40x, 100x); khi quan sát dùng vật kính nhỏ trước rồi mới chuyển sang lớn.', descEn: 'The lens near the specimen (10×, 40×, 100×); start with low power, then switch to high power.' },
  { id: 'stage', nameVi: 'Bàn kính', nameEn: 'Stage', ipa: '/steɪdʒ/', color: '#64748b', stages: EQUIP, descVi: 'Nơi đặt tiêu bản (lam kính) để quan sát.', descEn: 'Where the slide is placed for observation.' },
  { id: 'slide', nameVi: 'Tiêu bản (lam kính)', nameEn: 'Slide', ipa: '/slaɪd/', color: '#7dd3fc', stages: EQUIP, descVi: 'Mẫu mô cắt lát đủ mỏng hoặc tiêu bản tươi NST (cố định, nhuộm, dầm ép) để quan sát dưới kính hiển vi.', descEn: 'A thin section or squash preparation placed on glass for viewing under the microscope.' },
  { id: 'centrifuge', nameVi: 'Máy li tâm', nameEn: 'Centrifuge', ipa: '/ˈsentrɪfjuːdʒ/', color: '#38bdf8', stages: EQUIP, descVi: 'Dùng trong kĩ thuật phân đoạn tế bào: lực li tâm ở các tốc độ khác nhau tách các bào quan theo khối lượng.', descEn: 'Used in cell fractionation: spinning at different speeds separates organelles by mass.' },
  { id: 'pipette', nameVi: 'Pipet (ống hút)', nameEn: 'Pipette', ipa: '/pɪˈpet/', color: '#f472b6', stages: EQUIP, descVi: 'Ống hút, có loại điều chỉnh định lượng dung dịch cần lấy rất chính xác.', descEn: 'A dropper; some types measure liquid volumes very precisely.' },
  { id: 'magnifier', nameVi: 'Kính lúp', nameEn: 'Magnifying glass', ipa: '/ˈmæɡnɪfaɪɪŋ ɡlɑːs/', color: '#a3e635', stages: EQUIP, descVi: 'Thiết bị đơn giản giúp quan sát vật nhỏ.', descEn: 'A simple tool for looking at small objects.' },
  ...STEPS.map(s => ({ id: s.id, nameVi: s.vi, nameEn: s.en, ipa: s.ipa, color: s.c, stages: PROC, descVi: s.dv, descEn: s.de })),
];

/**
 * Bài 2 – nâng cấp studio (học cách làm Mozaweb): kính hiển vi là chủ thể
 * lớn lấp khung trái, thiết bị thật màu trầm kim loại/sơn tĩnh điện, không
 * pastel đồ chơi, không đĩa đế; tiêu bản thấy tế bào, rotor li tâm qua nắp
 * trong. Giữ nguyên parts/id/timeline/sceneCuts/nhãn song ngữ.
 * Kính hiển vi lớn đúng cấu tạo (thị kính vành mắt cao su, đầu kính, mâm vật
 * kính 3 vật kính có vạch màu, bàn kính + tiêu bản kẹp, tụ quang, đèn chiếu
 * sáng, ốc chỉnh thô/tinh có gờ), kính lúp lớn trên lá gân, máy li tâm nắp
 * trong suốt thấy rotor quay, giá ống nghiệm, pipet nhỏ giọt, đĩa petri
 * khuẩn lạc, chậu cây + thước. Nhãn chính khớp vật, phụ onlySelected.
 */
function seeded(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

const OrgBall: React.FC<{ p?: V3; r?: number; c: string; o?: number; s?: V3; rot?: V3; amp?: number; rough?: number }> =
  ({ p = [0, 0, 0], r = 0.4, c, o, s, rot, amp = 0.03, rough }) => {
    const geo = useMemo(() => organic(new THREE.SphereGeometry(r, 44, 32), amp * r, 2.6), [r, amp]);
    return (
      <mesh position={p} scale={s} rotation={rot} geometry={geo}>
        <M c={c} o={o} r={rough ?? 0.55} side={o !== undefined && o < 0.9 ? THREE.DoubleSide : undefined} />
      </mesh>
    );
  };

const Instanced: React.FC<{ items: { p: V3; s?: V3 }[]; r: number; c: string; o?: number }> =
  ({ items, r, c, o }) => {
    const ref = useRef<THREE.InstancedMesh>(null);
    React.useEffect(() => {
      const mesh = ref.current;
      if (!mesh) return;
      const m = new THREE.Matrix4();
      items.forEach((it, i) => {
        m.makeScale(...(it.s ?? [1, 1, 1])).setPosition(...it.p);
        mesh.setMatrixAt(i, m);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }, [items]);
    return (
      <instancedMesh ref={ref} args={[undefined, undefined, items.length]} frustumCulled={false}>
        <sphereGeometry args={[r, 14, 10]} />
        <M c={c} o={o} r={0.65} />
      </instancedMesh>
    );
  };

/** Lá thật có gân chính + gân phụ */
const Leaf: React.FC<{ p?: V3; rot?: V3; len?: number; wid?: number; c?: string }> =
  ({ p = [0, 0, 0], rot, len = 0.9, wid = 0.24, c = '#3d7d44' }) => {
    const geo = useMemo(() => {
      const pts: THREE.Vector2[] = [];
      for (let i = 0; i <= 22; i++) {
        const u = i / 22;
        pts.push(new THREE.Vector2(Math.max(0.004, wid * Math.pow(Math.sin(Math.PI * u), 0.72)), (u - 0.5) * len));
      }
      return organic(new THREE.LatheGeometry(pts, 30), 0.006, 3);
    }, [len, wid]);
    return (
      <group position={p} rotation={rot}>
        <mesh geometry={geo} scale={[1, 1, 0.18]}><M c={c} r={0.62} /></mesh>
        <group position={[0, 0, wid * 0.18 + 0.004]}>
          <Rod a={[0, -len * 0.5, 0]} b={[0, len * 0.48, 0]} r={0.014} c="#cfe3b8" />
          {[-0.34, -0.18, -0.02, 0.14, 0.3].map((f, i) => (
            <group key={i}>
              <Rod a={[0, len * f, 0]} b={[wid * 0.74, len * (f + 0.14), 0]} r={0.007} c="#a9c98d" />
              <Rod a={[0, len * f, 0]} b={[-wid * 0.74, len * (f + 0.14), 0]} r={0.007} c="#a9c98d" />
            </group>
          ))}
        </group>
        <Rod a={[0, -len * 0.5, 0]} b={[0, -len * 0.66, 0]} r={0.02} c="#4a7d3a" />
      </group>
    );
  };

const BODY = '#33555f';
const BODY_D = '#243f47';
const METAL = '#8a97a3';
const DARK = '#2b2f33';

/** Ốc chỉnh có gờ bám tay */
const Knob: React.FC<{ p: V3; r?: number; c?: string }> = ({ p, r = 0.19, c = BODY_D }) => (
  <group position={p}>
    <Cyl rt={r} h={0.15} c={c} rot={[Math.PI / 2, 0, 0]} />
    <Ring p={[0, 0, 0.08]} R={r * 0.92} r={0.028} c={DARK} />
    <Ball p={[0, 0, 0.09]} r={r * 0.42} c={METAL} s={[1, 1, 0.45]} />
    {Array.from({ length: 10 }).map((_, i) => {
      const a = (i / 10) * Math.PI * 2;
      return <Ball key={i} p={[Math.cos(a) * r, Math.sin(a) * r, 0]} r={0.032} c={c} s={[1, 1, 2.2]} />;
    })}
  </group>
);

const Microscope: React.FC = () => (
  <group position={[-2.62, -1.58, -0.1]} scale={1.24}>
    <Part id="microscope">
      {/* đế bầu + công tắc + dây điện */}
      <OrgBall p={[0, 0.14, 0]} r={0.72} c={BODY} s={[1.38, 0.34, 0.98]} amp={0.015} rough={0.42} />
      <OrgBall p={[0, 0.05, 0]} r={0.7} c={BODY_D} s={[1.34, 0.2, 0.94]} amp={0.015} rough={0.5} />
      <Ball p={[0.62, 0.3, 0.42]} r={0.055} c="#a83a2c" s={[1, 0.7, 1]} />
      <Tube pts={[[-0.85, 0.12, -0.3], [-1.25, 0.05, -0.55], [-1.55, 0.02, -0.2]]} r={0.035} c={DARK} seg={40} />
      {/* tay kính cong */}
      <Tube pts={[[-0.52, 0.25, -0.08], [-0.74, 1.05, -0.08], [-0.66, 1.9, -0.04], [-0.24, 2.34, 0]]} r={0.21} c={BODY} seg={72} />
      <Tube pts={[[-0.52, 0.25, -0.08], [-0.74, 1.05, -0.08], [-0.66, 1.9, -0.04], [-0.24, 2.34, 0]]} r={0.13} c={BODY_D} seg={72} />
      {/* đầu kính */}
      <OrgBall p={[0.02, 2.42, 0]} r={0.43} c={BODY} s={[1.08, 0.92, 0.92]} amp={0.015} rough={0.42} />
      <Ring p={[0.02, 2.3, 0]} R={0.44} r={0.03} c={BODY_D} rot={[Math.PI / 2, 0, 0]} />
      {/* đèn chiếu sáng dưới bàn kính + chùm sáng */}
      <Cyl p={[0.3, 0.34, 0]} rt={0.3} rb={0.34} h={0.24} c={BODY_D} />
      <mesh position={[0.3, 0.48, 0]} scale={[1, 0.5, 1]}>
        <sphereGeometry args={[0.24, 32, 20]} /><M c="#f2d98c" e={0.85} r={0.2} />
      </mesh>
      <mesh position={[0.3, 0.86, 0]}>
        <coneGeometry args={[0.2, 0.72, 32, 1, true]} />
        <M c="#f2d98c" o={0.14} r={0.2} side={THREE.DoubleSide} />
      </mesh>
      {/* tụ quang */}
      <Cyl p={[0.3, 1.08, 0]} rt={0.13} rb={0.17} h={0.2} c={DARK} />
      <Ring p={[0.3, 1.18, 0]} R={0.14} r={0.025} c={METAL} rot={[Math.PI / 2, 0, 0]} />
      {/* ốc chỉnh thô (lớn) + tinh (nhỏ), hai bên tay kính */}
      <Knob p={[-0.66, 0.92, 0.3]} r={0.2} />
      <Knob p={[-0.66, 0.92, -0.42]} r={0.2} />
      <Knob p={[-0.64, 1.42, 0.28]} r={0.125} c={BODY} />
      <Knob p={[-0.64, 1.42, -0.4]} r={0.125} c={BODY} />
    </Part>

    <Part id="eyepiece">
      <group position={[-0.14, 2.78, 0]} rotation={[0, 0, 0.42]}>
        <Cyl rt={0.155} h={0.66} c={BODY_D} />
        <Cyl p={[0, -0.3, 0]} rt={0.185} h={0.1} c="#39424a" />
        {/* vành mắt cao su */}
        <Cyl p={[0, 0.38, 0]} rt={0.2} rb={0.165} h={0.16} c={DARK} />
        <Ring p={[0, 0.46, 0]} R={0.17} r={0.035} c={DARK} rot={[Math.PI / 2, 0, 0]} />
        <Ball p={[0, 0.44, 0]} r={0.13} c="#bcd9e8" o={0.92} s={[1, 0.38, 1]} />
        <Ball p={[-0.04, 0.48, 0.05]} r={0.035} c="#ffffff" o={0.9} s={[1.4, 0.4, 0.7]} />
      </group>
    </Part>

    <Part id="objective">
      {/* mâm vật kính xoay */}
      <Cyl p={[0.3, 2.04, 0]} rt={0.36} rb={0.42} h={0.17} c={METAL} rot={[0, 0, 0.08]} />
      <Ring p={[0.3, 1.96, 0]} R={0.4} r={0.028} c="#6d7882" rot={[Math.PI / 2, 0, 0]} />
      {([
        [0.0, 0.22, 0.32, '#a83a2c'], [0.3, 0, 0, '#d9a83c'], [0.6, -0.22, -0.32, '#4a7fa5'],
      ] as [number, number, number, string][]).map(([x, z, tilt, band], i) => (
        <group key={i} position={[x, 1.82, z]} rotation={[z * 0.55, 0, tilt]}>
          <Cyl rt={0.095} rb={0.075} h={0.36} c={METAL} />
          <Cyl p={[0, 0.1, 0]} rt={0.1} h={0.08} c={band} />
          <Cyl p={[0, -0.22, 0]} rt={0.058} rb={0.045} h={0.12} c="#39424a" />
          <Ball p={[0, -0.29, 0]} r={0.04} c="#bcd9e8" s={[1, 0.5, 1]} />
        </group>
      ))}
    </Part>

    <Part id="stage">
      <OrgBall p={[0.3, 1.3, 0]} r={0.64} c="#39424a" s={[1.28, 0.14, 0.98]} amp={0.012} rough={0.45} />
      <Cyl p={[0.3, 1.36, 0]} rt={0.17} h={0.03} c={DARK} />
      <Knob p={[0.98, 1.12, 0.3]} r={0.09} c="#39424a" />
    </Part>

    <Part id="slide">
      <group position={[0.3, 1.42, 0]} rotation={[0, 0.1, 0]}>
        <BoxM s={[1.0, 0.035, 0.44]} c="#dfe9ec" o={0.55} />
        <OrgBall p={[0, 0.035, 0]} r={0.16} c="#477a42" s={[1.5, 0.16, 0.8]} amp={0.05} />
        {[[-0.14, 0.07, 0.05], [0.02, 0.075, -0.06], [0.16, 0.07, 0.04], [-0.04, 0.08, 0.1]].map((q, i) => (
          <group key={i} position={q as V3}>
            <OrgBall r={0.052} c="#7fb069" o={0.85} s={[1.25, 0.35, 0.9]} amp={0.06} />
            <Ball r={0.02} c="#356b3c" s={[1, 0.5, 1]} />
          </group>
        ))}
        <BoxM p={[0, 0.055, 0]} s={[0.42, 0.018, 0.36]} c="#eef4f6" o={0.45} />
        {/* kẹp tiêu bản hai đầu */}
        {[-0.42, 0.42].map((x, i) => (
          <group key={i}>
            <Tube pts={[[x * 1.25, 0.02, 0.3], [x * 1.1, 0.1, 0.12], [x, 0.07, 0.02]]} r={0.028} c={METAL} seg={32} />
            <Cyl p={[x * 1.28, 0.05, 0.32]} rt={0.07} h={0.05} c="#6d7882" />
          </group>
        ))}
      </group>
    </Part>
  </group>
);

const Magnifier: React.FC = () => (
  <group position={[0.35, 1.25, 0.5]} rotation={[0.05, -0.12, -0.06]} scale={0.92}>
    <Part id="magnifier">
      <Leaf p={[-0.05, -0.08, -0.22]} rot={[0, 0, 0.72]} len={1.6} wid={0.54} c="#477f42" />
      <Ring R={0.94} r={0.09} c="#6d7882" />
      <Ring p={[0, 0, 0.05]} R={0.87} r={0.028} c="#39424a" />
      <Ball r={0.9} c="#cfe4ea" o={0.16} s={[1, 1, 0.07]} seg={56} />
      <Ball p={[-0.34, 0.42, 0.09]} r={0.09} c="#ffffff" o={0.7} s={[2.1, 0.55, 0.25]} />
      <group position={[0.72, -0.78, 0]} rotation={[0, 0, 0.68]}>
        <Cyl p={[0, 0.18, 0]} rt={0.11} h={0.3} c={METAL} />
        <Caps p={[0, -0.42, 0]} len={0.8} r={0.145} c="#7d512c" />
        <Ball p={[0, -0.86, 0]} r={0.15} c="#68431f" />
      </group>
    </Part>
  </group>
);

const Centrifuge: React.FC = () => (
  <group position={[0.6, -1.55, 0.9]}>
    <Part id="centrifuge">
      <OrgBall p={[0, 0.34, 0]} r={0.64} c="#b9c0c4" s={[1.06, 0.72, 1.06]} amp={0.015} rough={0.45} />
      <Cyl p={[0, 0.06, 0]} rt={0.6} rb={0.64} h={0.12} c="#39424a" />
      <Ring p={[0, 0.72, 0]} R={0.56} r={0.045} c={BODY_D} rot={[Math.PI / 2, 0, 0]} />
      {/* rotor quay thấy qua nắp trong suốt */}
      <Spin speed={3.2} position={[0, 0.74, 0]}>
        <Cyl rt={0.13} h={0.14} c={METAL} />
        {[0, 1, 2, 3].map(i => {
          const a = (i / 4) * Math.PI * 2;
          return (
            <group key={i} position={[Math.cos(a) * 0.34, 0.02, Math.sin(a) * 0.34]}
              rotation={[Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]}>
              <Caps len={0.2} r={0.07} c="#eef4f6" o={0.85} />
              <Ball p={[0, -0.1, 0]} r={0.055} c={i % 2 ? '#c25e7a' : '#d9a83c'} />
              <Cyl p={[0, 0.17, 0]} rt={0.075} h={0.05} c="#a83a2c" />
            </group>
          );
        })}
      </Spin>
      <OrgBall p={[0, 0.72, 0]} r={0.56} c="#cfe4ea" o={0.28} s={[1, 0.42, 1]} amp={0.008} rough={0.15} />
      <Rod a={[0, 0.92, 0]} b={[0, 1.02, 0]} r={0.035} c={BODY_D} />
      <Ball p={[0, 1.05, 0]} r={0.085} c={BODY_D} s={[1.3, 0.65, 1]} />
      {/* bảng điều khiển */}
      <OrgBall p={[0, 0.34, 0.62]} r={0.3} c="#39424a" s={[1.25, 0.72, 0.3]} amp={0.01} />
      <BoxM p={[-0.14, 0.42, 0.72]} s={[0.3, 0.13, 0.03]} c="#59c2d4" o={0.95} />
      <Knob p={[0.24, 0.3, 0.68]} r={0.09} c={METAL} />
      <Ball p={[-0.2, 0.22, 0.72]} r={0.04} c="#7d9b6a" />
      <Ball p={[-0.05, 0.22, 0.72]} r={0.04} c="#d9a83c" />
    </Part>
  </group>
);

const TestTubeRack: React.FC = () => (
  <group position={[2.7, -1.55, -0.4]}>
    {[-0.62, 0.62].map(x => (
      <OrgBall key={x} p={[x, 0.44, 0]} r={0.42} c="#6d7882" s={[0.2, 1.05, 0.78]} amp={0.015} />
    ))}
    <group scale={[1, 1, 0.46]} position={[0, 0.84, 0]}><Cyl rt={0.72} h={0.1} c="#8a97a3" /></group>
    <group scale={[1, 1, 0.46]} position={[0, 0.08, 0]}><Cyl rt={0.72} h={0.1} c="#6d7882" /></group>
    {[-0.45, -0.15, 0.15, 0.45].map((x, i) => (
      <group key={i} position={[x, 0, 0]}>
        <Ring p={[0, 0.9, 0]} R={0.125} r={0.02} c="#525d66" rot={[Math.PI / 2, 0, 0]} />
        <Cyl p={[0, 1.02, 0]} rt={0.115} rb={0.105} h={1.1} c="#dfe9ec" o={0.38} open />
        <Ball p={[0, 0.47, 0]} r={0.105} c="#dfe9ec" o={0.45} s={[1, 0.7, 1]} />
        <Ring p={[0, 1.57, 0]} R={0.115} r={0.018} c="#b9c8ce" rot={[Math.PI / 2, 0, 0]} />
        <Cyl p={[0, 0.72 + i * 0.07, 0]} rt={0.095} h={0.5 + i * 0.12}
          c={['#7fa8c4', '#8fae7d', '#d9c26a', '#c98a9b'][i]} o={0.88} />
        {i === 2 && [0.62, 0.78, 0.94].map((y, k) => (
          <Ball key={k} p={[(k - 1) * 0.04, y, 0.05]} r={0.028} c="#f4ead2" o={0.85} />
        ))}
      </group>
    ))}
  </group>
);

const Petri: React.FC = () => {
  const colonies = useMemo(() => {
    const rnd = seeded(4242);
    return Array.from({ length: 46 }, () => {
      const cl = Math.floor(rnd() * 4);
      const cx = [-0.24, 0.2, -0.05, 0.3][cl], cz = [-0.14, -0.2, 0.24, 0.16][cl];
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 0.17;
      const s = 0.6 + rnd() * 1.1;
      return { p: [cx + Math.cos(a) * rr, 0.1, cz + Math.sin(a) * rr] as V3, s: [s, s * 0.55, s] as V3 };
    });
  }, []);
  return (
    <group position={[2.35, -1.55, 0.95]}>
      <Cyl p={[0, 0.05, 0]} rt={0.6} rb={0.56} h={0.1} c="#dfe9ec" o={0.42} />
      <Ring p={[0, 0.1, 0]} R={0.6} r={0.022} c="#b9c8ce" rot={[Math.PI / 2, 0, 0]} />
      <Cyl p={[0, 0.07, 0]} rt={0.53} h={0.055} c="#e3d3a8" />
      <Instanced items={colonies} r={0.038} c="#f0e2bc" />
      {/* nắp đĩa dựng nghiêng bên cạnh */}
      <group position={[0.7, 0.3, 0.34]} rotation={[1.0, 0, -0.2]}>
        <Cyl rt={0.62} h={0.07} c="#dfe9ec" o={0.3} />
        <Ring p={[0, 0.04, 0]} R={0.62} r={0.02} c="#b9c8ce" rot={[Math.PI / 2, 0, 0]} />
      </group>
    </group>
  );
};

const Pipette: React.FC = () => (
  <group position={[1.62, 0.72, 0.8]} rotation={[0, 0, 0.52]}>
    <Part id="pipette">
      <Cyl p={[0, 0.62, 0]} rt={0.085} rb={0.075} h={0.42} c="#e8ecec" />
      <Cyl p={[0, 0.92, 0]} rt={0.045} h={0.2} c={METAL} />
      <Ball p={[0, 1.06, 0]} r={0.085} c="#33555f" s={[1, 0.75, 1]} />
      <BoxM p={[0, 0.62, 0.085]} s={[0.09, 0.2, 0.02]} c="#39424a" o={0.95} />
      <Cyl p={[0, 0.08, 0]} rt={0.07} rb={0.028} h={0.72} c="#cfdadd" o={0.75} />
      <Cyl p={[0, -0.08, 0]} rt={0.045} rb={0.02} h={0.4} c="#4a7fa5" o={0.9} />
      <mesh position={[0, -0.36, 0]}><coneGeometry args={[0.028, 0.18, 20]} /><M c="#cfdadd" o={0.8} r={0.3} /></mesh>
      <Bob amp={0.05} speed={2.6}>
        <OrgBall p={[0, -0.56, 0]} r={0.055} c="#4a7fa5" o={0.9} s={[0.8, 1.25, 0.8]} amp={0.01} rough={0.15} />
      </Bob>
    </Part>
  </group>
);

const PlantRuler: React.FC = () => (
  <group position={[3.62, -1.55, -0.55]}>
    <Cyl p={[0, 0.28, 0]} rt={0.35} rb={0.26} h={0.56} c="#b06a48" />
    <Cyl p={[0, 0.58, 0]} rt={0.38} h={0.13} c="#c07a52" />
    <Cyl p={[0, 0.63, 0]} rt={0.33} h={0.05} c="#5d4630" />
    <Tube pts={[[0, 0.62, 0], [0.03, 1.05, 0], [0, 1.42, 0]]} r={0.032} c="#4a7d3a" seg={32} />
    <Leaf p={[-0.24, 1.12, 0.06]} rot={[0, 0.4, 0.8]} len={0.62} wid={0.17} c="#548c4a" />
    <Leaf p={[0.26, 1.3, 0.02]} rot={[0, -0.4, -0.75]} len={0.68} wid={0.18} c="#477f42" />
    <Leaf p={[0.05, 1.58, 0]} rot={[0, 0.2, -0.25]} len={0.55} wid={0.15} c="#5d9b52" />
    <group position={[0.52, 0.78, 0.1]} rotation={[0, -0.15, 0.03]}>
      <BoxM s={[0.17, 1.56, 0.045]} c="#e3cda3" />
      {Array.from({ length: 9 }).map((_, i) => (
        <Rod key={i} a={[-0.085, -0.68 + i * 0.17, 0.028]} b={[-0.085 + (i % 2 ? 0.05 : 0.085), -0.68 + i * 0.17, 0.028]} r={0.008} c="#6b5636" />
      ))}
    </group>
  </group>
);

/** Biểu tượng thật cho từng bước quy trình */
const StepIcon: React.FC<{ i: number; c: string }> = ({ i, c }) => {
  switch (i) {
    case 0: return (<group>
      <OrgBall r={0.2} c="#f4f1e8" s={[1.25, 0.8, 0.6]} amp={0.01} />
      <Ball p={[0, 0, 0.12]} r={0.1} c="#4a7fa5" s={[1, 1, 0.5]} />
      <Ball p={[0, 0, 0.16]} r={0.05} c={DARK} s={[1, 1, 0.5]} />
    </group>);
    case 1: return (<group>
      <Tube pts={Array.from({ length: 17 }, (_, k) => {
        const a = Math.PI * 0.95 - (k / 16) * Math.PI * 1.55;
        return [Math.cos(a) * 0.15, 0.1 + Math.sin(a) * 0.15, 0] as V3;
      })} r={0.045} c={c} seg={48} />
      <Rod a={[0.02, -0.04, 0]} b={[0, -0.14, 0]} r={0.045} c={c} />
      <Ball p={[0, -0.27, 0]} r={0.055} c={c} />
    </group>);
    case 2: return (<group>
      <OrgBall p={[0, 0.06, 0]} r={0.19} c="#f2d98c" s={[0.9, 1.05, 0.9]} amp={0.01} rough={0.25} />
      <Cyl p={[0, -0.18, 0]} rt={0.08} h={0.12} c={METAL} />
      <Tube pts={[[-0.05, -0.02, 0.14], [0, 0.1, 0.16], [0.05, -0.02, 0.14]]} r={0.016} c="#c47a3a" seg={24} />
    </group>);
    case 3: return (<group position={[0, -0.28, 0]}>
      <mesh><latheGeometry args={[[new THREE.Vector2(0.01, 0), new THREE.Vector2(0.24, 0), new THREE.Vector2(0.11, 0.36), new THREE.Vector2(0.1, 0.56), new THREE.Vector2(0.13, 0.6)], 36]} /><M c="#dfe9ec" o={0.4} r={0.15} side={THREE.DoubleSide} /></mesh>
      <mesh><latheGeometry args={[[new THREE.Vector2(0.01, 0.02), new THREE.Vector2(0.21, 0.02), new THREE.Vector2(0.17, 0.2), new THREE.Vector2(0.01, 0.2)], 32]} /><M c={c} o={0.9} r={0.3} /></mesh>
      <Ball p={[0.06, 0.72, 0]} r={0.04} c="#dfe9ec" o={0.7} />
    </group>);
    case 4: return (<group>
      {[0.22, 0.42, 0.32, 0.55].map((h, k) => (
        <Caps key={k} p={[-0.21 + k * 0.14, -0.28 + h / 2, 0]} len={h - 0.09} r={0.045} c={k === 3 ? c : '#8a97a3'} />
      ))}
      <Rod a={[-0.3, -0.3, 0.06]} b={[0.3, -0.3, 0.06]} r={0.016} c={DARK} />
    </group>);
    default: return (
      <Tube pts={[[-0.22, -0.02, 0], [-0.06, -0.2, 0], [0.26, 0.24, 0]]} r={0.055} c={c} seg={40} />
    );
  }
};

const Scene: ModelDef['Scene'] = ({ t }) => {
  /* Timeline: thiết bị co + trượt ra lệch pha, 6 bước quy trình hiện dần
     từng bước (mỗi bước trễ 0,09 mốc) trồi lên từ mặt bàn. */
  const equipW = (i: number) => 1 - smootherstep(clamp01((t - i * 0.04) / 0.95));
  const equipTo = (i: number, dx: number, dy: number): V3 =>
    [dx * (1 - equipW(i)), dy * (1 - equipW(i)), 0];
  const stepW = (i: number) => smootherstep(clamp01((t - 0.08 - i * 0.08) / 0.55));
  return (
  <group>
    {/* mặt bàn lab */}
    <group scale={[4.35, 1, 1.3]} position={[0, -1.64, 0.15]}>
      <Cyl rt={1} h={0.17} c="#4a5a63" />
    </group>
    <group scale={[4.35, 1, 1.3]} position={[0, -1.74, 0.15]}>
      <Cyl rt={0.99} h={0.06} c="#37454d" />
    </group>

    <Damp exact s={equipW(0)} to={equipTo(0, -2.4, -0.7)}><Microscope /></Damp>
    <Damp exact s={equipW(1)} to={equipTo(1, -0.6, 2.2)}><Magnifier /></Damp>
    <Damp exact s={equipW(2)} to={equipTo(2, -0.8, -2.0)}><Centrifuge /></Damp>
    <Damp exact s={equipW(3)} to={equipTo(3, 2.2, -0.6)}><TestTubeRack /></Damp>
    <Damp exact s={equipW(4)} to={equipTo(4, 2.4, -1.6)}><Petri /></Damp>
    <Damp exact s={equipW(5)} to={equipTo(5, 1.8, 1.9)}><Pipette /></Damp>
    <Damp exact s={equipW(6)} to={equipTo(6, 2.6, 0.4)}><PlantRuler /></Damp>

    {STEPS.map((s, i) => {
      const x = -3.1 + i * 1.24;
      const h = 0.85 + i * 0.34;
      const w = stepW(i);
      return (
        <group key={s.id}>
          <Damp exact s={w} to={[0, -1.1 * (1 - w), 0]}>
            <Part id={s.id}>
              <Cyl p={[x, -1.55 + h / 2, 0]} rt={0.38} rb={0.45} h={h} c={['#3f6d8c', '#2e6b7a', '#5d548c', '#a35a28', '#96566b', '#416e33'][i]} />
              <OrgBall p={[x, -1.55 + h, 0]} r={0.39} c={['#3f6d8c', '#2e6b7a', '#5d548c', '#a35a28', '#96566b', '#416e33'][i]} s={[1, 0.42, 1]} amp={0.015} rough={0.62} />
              <Ring p={[x, -1.5, 0]} R={0.46} r={0.03} c="#37454d" rot={[Math.PI / 2, 0, 0]} />
              {/* vật biểu tượng 3D đứng trực tiếp trên cột, không bóng icon trắng */}
              <group position={[x, -1.55 + h + 0.42, 0.12]} scale={1.35}><StepIcon i={i} c={['#3f6d8c', '#2e6b7a', '#c99a34', '#a35a28', '#96566b', '#416e33'][i]} /></group>
            </Part>
          </Damp>
          {i < STEPS.length - 1 && (
            <Damp exact s={smootherstep(clamp01((t - 0.3 - i * 0.09) / 0.5))}>
              <Arrow a={[x + 0.42, -0.55 + i * 0.34, 0.35]} b={[x + 0.86, -0.38 + i * 0.34, 0.35]} c="#c47a3a" r={0.032} />
            </Damp>
          )}
        </group>
      );
    })}
    <Damp exact s={smootherstep(clamp01((t - 0.58) / 0.42))}>
      <Flow path={[[-3.1, -0.1, 0.75], [-1.2, 0.55, 0.75], [0.8, 1.2, 0.75], [3.1, 1.85, 0.75]]} n={5} c="#d9a83c" r={0.06} speed={0.14} />
    </Damp>

    {/* Nhãn bám vật theo t: nhãn thiết bị trượt ra ngoài, nhãn bước trồi lên */}
    <Label id="microscope" p={kfV3(t, [[-2.55, 3.12, 0], [-4.6, 3.6, 0]])} anchor={kfV3(t, [[-2.75, 2.25, 0], [-4.2, 2.4, 0]])} />
    <Label id="eyepiece" p={kfV3(t, [[-3.9, 2.35, 0.3], [-5.2, 3.0, 0.3]])} anchor={kfV3(t, [[-2.92, 2.05, 0], [-4.4, 2.3, 0]])} />
    <Label id="objective" p={kfV3(t, [[-1.45, 1.05, 0.5], [-3.4, 1.7, 0.5]])} anchor={kfV3(t, [[-2.1, 0.68, 0.1], [-3.8, 1.1, 0.1]])} />
    <Label id="stage" p={kfV3(t, [[-3.95, -0.3, 0.5], [-5.4, -0.9, 0.5]])} anchor={kfV3(t, [[-3.0, -0.12, 0.2], [-4.6, -0.6, 0.2]])} onlySelected />
    <Label id="slide" p={kfV3(t, [[-1.15, -0.35, 0.6], [-3.2, -1.1, 0.6]])} anchor={kfV3(t, [[-2.1, 0.02, 0.15], [-3.9, -0.5, 0.15]])} onlySelected />
    <Label id="magnifier" p={kfV3(t, [[0.25, 2.68, 0.5], [-0.4, 4.3, 0.5]])} anchor={kfV3(t, [[0.25, 2.28, 0.5], [-0.35, 3.9, 0.5]])} />
    <Label id="centrifuge" p={kfV3(t, [[0.3, -0.12, 0.9], [-0.7, -2.3, 0.9]])} anchor={kfV3(t, [[0.55, -0.6, 0.9], [-0.4, -2.4, 0.9]])} />
    <Label id="pipette" p={kfV3(t, [[2.0, 2.05, 0.8], [4.1, 3.6, 0.8]])} anchor={kfV3(t, [[1.15, 1.6, 0.8], [3.2, 3.1, 0.8]])} />
    {STEPS.map((s, i) => (
      <Label key={s.id} id={s.id}
        p={kfV3(t, [
          [-3.1 + i * 1.24 + (i % 2 ? 0.42 : -0.42), -1.75 + i * 0.34 + (i % 2) * 0.95, 0.5],
          [-3.1 + i * 1.24 + (i % 2 ? 0.42 : -0.42), 0.55 + i * 0.34 + (i % 2) * 0.95, 0.5],
        ])}
        anchor={kfV3(t, [
          [-3.1 + i * 1.24, -2.45 + i * 0.34, 0.3],
          [-3.1 + i * 1.24, -0.35 + i * 0.34, 0.3],
        ])} />
    ))}
  </group>
  );
};

const def: ModelDef = {
  id: 'm02_lab_methods',
  titleVi: 'Thiết bị và quy trình nghiên cứu sinh học',
  titleEn: 'Laboratory equipment and the scientific method',
  source: 'SGK Sinh học 10 KNTT – Bài 2, tr. 12–17',
  parts,
  stages: [
    { titleVi: 'Thiết bị nghiên cứu và học tập', titleEn: 'Research equipment', descVi: 'Kính hiển vi (quang học, điện tử), máy li tâm, kính lúp, pipet… cần hiểu rõ cấu trúc, cách vận hành để tránh hư hỏng và đảm bảo an toàn.', descEn: 'Microscopes, centrifuges, magnifying glasses and pipettes; learn how to operate them safely.' },
    { titleVi: 'Quy trình nghiên cứu khoa học', titleEn: 'The scientific method', descVi: 'Quan sát → đặt câu hỏi → hình thành giả thuyết → thí nghiệm kiểm chứng → phân tích kết quả → rút ra kết luận.', descEn: 'Observe → Ask questions → Form a hypothesis → Test with experiments → Analyse results → Draw conclusions.' },
  ],
  Scene,
  camera: [0, 0.5, 9.0],
  timeline: true,
  sceneCuts: [0], // chuyển cảnh sạch, không morph: thiết bị → quy trình nghiên cứu là hai cảnh khác nhau
  autoRotate: false,
  theme: 'daylight',
};
export default def;
