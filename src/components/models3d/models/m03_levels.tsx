import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, M, Ball, Rod, Ring, Spin, Cyl, Caps, Tube, Bob, Arrow, Tag } from '../engine';

type V3 = [number, number, number];

const L = [
  { id: 'atom', vi: 'Nguyên tử', en: 'Atom', ipa: '/ˈætəm/', c: '#5b84ad', basic: false, dv: 'Cấp tổ chức trung gian nhỏ nhất; mọi vật sống và không sống đều cấu tạo từ nguyên tố hoá học (nhân proton/neutron và vỏ electron).', de: 'The smallest intermediate level; all matter is made of chemical elements.' },
  { id: 'molecule', vi: 'Phân tử', en: 'Molecule', ipa: '/ˈmɒlɪkjuːl/', c: '#6d8fb8', basic: false, dv: 'Cấp trung gian; các phân tử sinh học chỉ thể hiện đặc tính sống khi được tổ chức trong tế bào.', de: 'An intermediate level; biomolecules show life only when organised inside a cell.' },
  { id: 'organelle', vi: 'Bào quan', en: 'Organelle', ipa: '/ˌɔːɡəˈnel/', c: '#b5654a', basic: false, dv: 'Cấp trung gian cấu thành nên tế bào, thực hiện chức năng chuyên biệt (ví dụ ti thể, lục lạp).', de: 'An intermediate level that makes up the cell, e.g. a mitochondrion.' },
  { id: 'cell', vi: 'Tế bào', en: 'Cell', ipa: '/sel/', c: '#4f8296', basic: true, dv: 'Cấp cơ bản – đơn vị tổ chức nhỏ nhất có đầy đủ các đặc điểm của sự sống (trao đổi chất, sinh trưởng, sinh sản, cảm ứng).', de: 'A basic level – the smallest unit with all the characteristics of life.' },
  { id: 'tissue', vi: 'Mô', en: 'Tissue', ipa: '/ˈtɪʃuː/', c: '#b5657d', basic: false, dv: 'Cấp trung gian của cơ thể đa bào; tập hợp các tế bào cùng loại cùng thực hiện một chức năng nhất định.', de: 'An intermediate level of the body made of many similar cells.' },
  { id: 'organ', vi: 'Cơ quan', en: 'Organ', ipa: '/ˈɔːɡən/', c: '#a63d4d', basic: false, dv: 'Bậc cấu trúc trung gian gồm nhiều loại mô phối hợp thực hiện một chức năng (ví dụ tim, lá cây).', de: 'An intermediate level made of several tissues working together, e.g. the heart.' },
  { id: 'system', vi: 'Hệ cơ quan', en: 'Organ system', ipa: '/ˈɔːɡən ˈsɪstəm/', c: '#96404f', basic: false, dv: 'Bậc cấu trúc trung gian gồm nhiều cơ quan phối hợp thực hiện các quá trình sinh lí sống còn (ví dụ hệ tuần hoàn).', de: 'Several organs working together, e.g. the circulatory system.' },
  { id: 'organism', vi: 'Cơ thể', en: 'Organism', ipa: '/ˈɔːɡənɪzəm/', c: '#5d8f4a', basic: true, dv: 'Cấp cơ bản; một cá thể sống độc lập có các bậc trung gian là mô, cơ quan, hệ cơ quan.', de: 'A basic level with tissues, organs and organ systems inside.' },
  { id: 'population', vi: 'Quần thể', en: 'Population', ipa: '/ˌpɒpjuˈleɪʃn/', c: '#7d9a4a', basic: true, dv: 'Cấp cơ bản; tập hợp các cá thể cùng loài cùng sống trong một khu vực địa lí nhất định, vào thời điểm nhất định.', de: 'Individuals of one species living in one area at the same time.' },
  { id: 'community', vi: 'Quần xã', en: 'Community', ipa: '/kəˈmjuːnəti/', c: '#c9973f', basic: true, dv: 'Cấp cơ bản; các quần thể của nhiều loài khác nhau cùng tồn tại và tương tác trong một khu vực ở cùng thời điểm.', de: 'Populations of different species living together in one area.' },
  { id: 'ecosystem', vi: 'Hệ sinh thái', en: 'Ecosystem', ipa: '/ˈiːkəʊsɪstəm/', c: '#5d9a7d', basic: true, dv: 'Cấp cơ bản; quần xã sinh vật tương tác với nhau và với sinh cảnh (môi trường vô sinh). Năng lượng chủ yếu đến từ mặt trời.', de: 'Communities interacting with each other and the environment; energy comes mainly from the Sun.' },
  { id: 'biosphere', vi: 'Sinh quyển', en: 'Biosphere', ipa: '/ˈbaɪəsfɪə/', c: '#4f7d9e', basic: true, dv: 'Cấp cơ bản lớn nhất: toàn bộ các hệ sinh thái trên Trái Đất, nơi có sự sống.', de: 'The largest basic level: all ecosystems on Earth where life exists.' },
];

const parts: ModelDef['parts'] = [
  ...L.map(l => ({
    id: l.id,
    nameVi: l.vi,
    nameEn: l.en,
    ipa: l.ipa,
    color: l.c,
    descVi: `${l.basic ? '[Cấp cơ bản] ' : '[Cấp trung gian] '}${l.dv}`,
    descEn: l.de,
  })),
  {
    id: 'sun',
    nameVi: 'Mặt trời – nguồn năng lượng',
    nameEn: 'The Sun – energy source',
    ipa: '/sʌn/',
    color: '#fbbf24',
    descVi: 'Năng lượng cung cấp cho thế giới sống chủ yếu đến từ mặt trời và được truyền qua các cấp độ cùng với sự chuyển hoá vật chất.',
    descEn: 'Energy for the living world comes mainly from the Sun and flows through the levels with matter.',
  },
];

/** Bố trí xoắn ốc rộng (Golden Spiral) để 10 cấp độ không bị chồng lấp nhãn từ góc nhìn mặc định */
const pos = (i: number): V3 => {
  // Góc quay 1.45 vòng từ dưới lên trên với bán kính tăng nhẹ theo cấp độ
  const t = -2.35 + i * 0.56;
  const radius = 2.75 + i * 0.08;
  return [Math.cos(t) * radius, -2.35 + i * 0.48, Math.sin(t) * radius * 0.85];
};

/** Cây 3D tán lá đa tầng hiện đại (dùng PBR material <M />) */
const LushTree: React.FC<{ p?: V3; s?: number; c?: string; c2?: string; pine?: boolean }> = ({
  p = [0, 0, 0],
  s = 1,
  c = '#22c55e',
  c2 = '#4ade80',
  pine = false,
}) => (
  <group position={p} scale={s}>
    {/* Thân cây */}
    <Cyl p={[0, 0.16, 0]} rt={0.035} rb={0.055} h={0.32} c="#92400e" />
    {pine ? (
      <>
        <mesh position={[0, 0.34, 0]}>
          <coneGeometry args={[0.22, 0.32, 36]} />
          <M c={c} r={0.35} />
        </mesh>
        <mesh position={[0, 0.5, 0]}>
          <coneGeometry args={[0.16, 0.28, 36]} />
          <M c={c2} r={0.3} />
        </mesh>
      </>
    ) : (
      <>
        <Ball p={[0, 0.42, 0]} r={0.2} c={c} />
        <Ball p={[0.1, 0.36, 0.06]} r={0.14} c={c2} />
        <Ball p={[-0.1, 0.37, -0.05]} r={0.15} c={c2} />
        <Ball p={[0, 0.52, 0]} r={0.13} c="#86efac" />
      </>
    )}
  </group>
);

/** Đế Hologram riêng dưới mỗi cấp độ (vòng kép vàng cho Cấp cơ bản, vòng đơn cho Cấp trung gian) */
const LevelPedestal: React.FC<{ color: string; basic: boolean }> = ({ color, basic }) => (
  <group position={[0, -0.78, 0]}>
    <Cyl p={[0, 0, 0]} rt={0.86} rb={0.7} h={0.09} c="#1e293b" o={0.85} />
    <Ring p={[0, 0.05, 0]} R={0.87} r={basic ? 0.05 : 0.03} c={basic ? '#fbbf24' : color} rot={[Math.PI / 2, 0, 0]} />
    {basic && (
      <Ring p={[0, -0.05, 0]} R={1.0} r={0.025} c="#fde047" o={0.65} rot={[Math.PI / 2, 0, 0]} />
    )}
  </group>
);


/** Hươu mềm như hình tham chiếu: thân bầu, cổ, đầu, tai, gạc, 4 chân, đốm trắng */
const Deer: React.FC<{ p?: V3; s?: number; flip?: boolean }> = ({ p=[0,0,0], s=1, flip }) => (
  <group position={p} scale={[flip?-s:s,s,s]}>
    <Ball p={[0,0.34,0]} r={0.2} c="#d6a05a" s={[1.45,0.95,0.8]} seg={40} />
    <Tube pts={[[0.22,0.42,0],[0.34,0.62,0],[0.4,0.74,0]]} r={0.07} c="#d6a05a" />
    <Ball p={[0.46,0.78,0]} r={0.11} c="#e2b06a" s={[1.25,0.9,0.8]} seg={36} />
    <Ball p={[0.58,0.74,0]} r={0.05} c="#8a5a2b" s={[1.1,0.8,0.8]} />
    <Ball p={[0.48,0.82,0.08]} r={0.028} c="#1f2937" />
    <Ball p={[0.36,0.92,0.1]} r={0.06} c="#e2b06a" s={[0.6,1.3,0.35]} />
    <Ball p={[0.36,0.92,-0.1]} r={0.06} c="#e2b06a" s={[0.6,1.3,0.35]} />
    {[0.09,-0.09].map(z=>(<group key={z}>
      <Tube pts={[[0.42,0.88,z],[0.38,1.08,z*1.4],[0.3,1.2,z*1.6]]} r={0.018} c="#8a5a2b" />
      <Tube pts={[[0.4,1.0,z*1.3],[0.5,1.12,z*1.7]]} r={0.014} c="#8a5a2b" />
    </group>))}
    {[[-0.18,0.09],[-0.18,-0.09],[0.18,0.09],[0.18,-0.09]].map((q,i)=>(
      <Rod key={i} a={[q[0],0.24,q[1]]} b={[q[0],0.0,q[1]]} r={0.032} c="#c98d45" />
    ))}
    <Ball p={[-0.3,0.44,0]} r={0.07} c="#f5deb3" s={[0.7,1.1,0.6]} />
    {[[-0.12,0.42,0.15],[0.05,0.3,0.16],[-0.02,0.48,0.14]].map((q,i)=>(
      <Ball key={i} p={q as V3} r={0.032} c="#fff7ed" s={[1,1,0.4]} />
    ))}
  </group>
);

/** Mô hình 3D chi tiết đại diện cho từng cấp độ tổ chức sống */
const Icon: React.FC<{ id: string }> = ({ id }) => {
  switch (id) {
    case 'atom':
      return (
        <group>
          {/* Hạt nhân gồm proton & neutron */}
          <Ball p={[0.04, 0.02, 0]} r={0.075} c="#ef4444" />
          <Ball p={[-0.04, -0.02, 0.03]} r={0.075} c="#38bdf8" />
          <Ball p={[0, 0.04, -0.04]} r={0.07} c="#f87171" />
          <Ball p={[-0.02, -0.04, -0.03]} r={0.07} c="#94a3b8" />
          {/* 3 quỹ đạo electron 3D */}
          <Spin speed={2.2}>
            <Ring R={0.34} r={0.012} c="#7dd3fc" rot={[1.15, 0, 0]} />
            <Ball p={[0.34, 0, 0]} r={0.045} c="#38bdf8" />
          </Spin>
          <Spin speed={-1.8}>
            <Ring R={0.34} r={0.012} c="#38bdf8" rot={[0.35, 1.05, 0]} />
            <Ball p={[0, 0.34, 0]} r={0.045} c="#67e8f9" />
          </Spin>
          <Spin speed={1.5} axis="z">
            <Ring R={0.34} r={0.012} c="#bae6fd" rot={[0.6, -0.8, 0.4]} />
            <Ball p={[-0.34, 0, 0]} r={0.045} c="#22d3ee" />
          </Spin>
        </group>
      );

    case 'molecule':
      return (
        <Spin speed={0.45}>
          <group>
            {Array.from({length:15},(_,i)=>{
              const t=i*0.62,y=-0.3+i*0.045;
              const a=[Math.cos(t)*0.17,y,Math.sin(t)*0.17] as V3;
              const b=[Math.cos(t+Math.PI)*0.17,y,Math.sin(t+Math.PI)*0.17] as V3;
              return <group key={i}><Ball p={a} r={0.045} c="#38bdf8" /><Ball p={b} r={0.045} c="#f472b6" />{i%2===0&&<Rod a={a} b={b} r={0.02} c="#e2e8f0" />}</group>;
            })}
            <Tube pts={[[-0.3,-0.28,0.12],[-0.12,-0.42,0.18],[0.08,-0.3,0.14],[0.24,-0.44,0.1]]} r={0.045} c="#c4b5fd" />
          </group>
        </Spin>
      );

    case 'organelle':
      return (
        <group rotation={[0.25, 0.3, 0.45]}>
          {/* Ti thể cắt mở có màng ngoài + mào cristae gấp nếp */}
          <Caps len={0.34} r={0.16} c="#ef4444" o={0.55} rot={[0, 0, Math.PI / 2]} />
          <Tube
            pts={[
              [-0.22, 0.07, 0.03],
              [-0.12, -0.08, 0.05],
              [-0.02, 0.08, 0.06],
              [0.08, -0.08, 0.05],
              [0.18, 0.07, 0.03],
            ]}
            r={0.024}
            c="#fde047"
          />
          <Ball p={[-0.08, 0, -0.04]} r={0.035} c="#fef08a" />
          <Ball p={[0.1, 0.02, -0.03]} r={0.035} c="#fef08a" />
        </group>
      );

    case 'cell':
      return (
        <group>
          {/* Tế bào nhân thực thu nhỏ với màng trong suốt, nhân, hạch nhân và bào quan */}
          <Ball r={0.36} c="#22d3ee" o={0.34} />
          <Ring R={0.36} r={0.015} c="#67e8f9" rot={[0.4, 0.2, 0]} />
          <Ball p={[-0.04, 0.02, 0]} r={0.15} c="#6366f1" o={0.85} />
          <Ball p={[-0.02, 0.04, 0.04]} r={0.06} c="#e0e7ff" />
          <Caps p={[0.16, -0.08, 0.08]} len={0.08} r={0.045} c="#ef4444" rot={[0.5, 0.4, 0]} />
          <Caps p={[-0.14, -0.14, 0.1]} len={0.07} r={0.04} c="#f59e0b" rot={[-0.3, 0.6, 0]} />
        </group>
      );

    case 'tissue':
      return (
        <group>
          {/* Mô biểu bì gồm cụm tế bào đa giác xếp khít nhau có nhân bên trong */}
          <Cyl p={[0, -0.14, 0]} rt={0.36} h={0.04} c="#db2777" />
          {[
            [0, 0, 0],
            [0.2, 0, 0],
            [-0.2, 0, 0],
            [0.1, 0, 0.17],
            [-0.1, 0, 0.17],
            [0.1, 0, -0.17],
            [-0.1, 0, -0.17],
          ].map((q, i) => (
            <group key={i} position={q as V3}>
              <Ball p={[0,0.08,0]} r={0.125} c="#c97d97" o={0.92} s={[1,1.05,1]} seg={36} />
              <Ball p={[0, 0.04, 0]} r={0.045} c="#be185d" />
            </group>
          ))}
        </group>
      );

    case 'organ':
      return (
        <Bob amp={0.035} speed={3.2}>
          <group>
            {/* Trái tim giải phẫu 3D + động mạch chủ */}
            <Ball p={[-0.1, 0.06, 0]} r={0.17} c="#e11d48" s={[1, 1.15, 0.9]} />
            <Ball p={[0.1, 0.06, 0]} r={0.17} c="#f43f5e" s={[1, 1.15, 0.9]} />
            <mesh position={[0, -0.12, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.25, 0.34, 40]} />
              <M c="#e11d48" r={0.25} />
            </mesh>
            {/* Quai động mạch chủ & tĩnh mạch chủ */}
            <Tube
              pts={[
                [-0.04, 0.16, 0],
                [-0.02, 0.32, 0],
                [0.1, 0.35, 0],
              ]}
              r={0.045}
              c="#fb7185"
            />
            <Cyl p={[-0.12, 0.25, -0.04]} rt={0.035} h={0.18} c="#38bdf8" rot={[0, 0, 0.2]} />
          </group>
        </Bob>
      );

    case 'organism':
      return (<group position={[0,-0.34,0]}><Cyl p={[0,0.01,0]} rt={0.42} h={0.04} c="#65a30d" /><Deer s={0.72} /></group>);

    case 'population':
      return (
        <group position={[0,-0.34,0]}>
          <Cyl p={[0,0.01,0]} rt={0.46} h={0.04} c="#65a30d" />
          <Deer p={[-0.18,0.03,0.08]} s={0.52} />
          <Deer p={[0.2,0.03,-0.1]} s={0.46} flip />
          <Deer p={[0.02,0.03,0.22]} s={0.36} />
          <LushTree p={[-0.34,0.02,-0.18]} s={0.62} />
        </group>
      );

    case 'community':
      return (
        <group position={[0,-0.34,0]}>
          <Cyl p={[0,0.01,0]} rt={0.48} h={0.05} c="#4d7c0f" />
          <LushTree p={[-0.28,0.03,-0.1]} s={0.85} c="#16a34a" c2="#4ade80" />
          <LushTree p={[0.3,0.03,-0.16]} s={0.72} c="#0d9488" c2="#2dd4bf" pine />
          <Deer p={[-0.02,0.03,0.14]} s={0.42} />
          <Ball p={[0.3,0.1,0.2]} r={0.09} c="#f472b6" />
          <Ball p={[-0.3,0.08,0.22]} r={0.07} c="#facc15" />
          <group position={[0.12,0.52,0.12]}>
            <Ball r={0.055} c="#38bdf8" s={[1.4,0.85,0.8]} />
            <Ball p={[0.07,0.035,0]} r={0.04} c="#7dd3fc" />
            <Ball p={[-0.02,0.05,0.07]} r={0.045} c="#0284c7" s={[1.3,0.35,0.7]} />
          </group>
        </group>
      );

    case 'system':
      // Hệ cơ quan: tim + mạch máu + phổi
      return (
        <group>
          <Ball p={[0, 0.05, 0.08]} r={0.2} c="#e11d48" s={[0.95, 1.1, 0.8]} />
          <mesh position={[0, -0.16, 0.08]} rotation={[0, 0, Math.PI]}>
            <coneGeometry args={[0.16, 0.26, 36]} />
            <M c="#be123c" />
          </mesh>
          <Ball p={[-0.34, 0.02, 0]} r={0.17} c="#fda4af" s={[0.75, 1.25, 0.6]} />
          <Ball p={[0.34, 0.02, 0]} r={0.17} c="#fda4af" s={[0.75, 1.25, 0.6]} />
          <Tube pts={[[0, 0.22, 0.05], [-0.15, 0.38, 0.02], [-0.32, 0.3, 0]]} r={0.03} c="#dc2626" />
          <Tube pts={[[0, 0.22, 0.05], [0.15, 0.38, 0.02], [0.32, 0.3, 0]]} r={0.03} c="#2563eb" />
          <Tube pts={[[0, -0.25, 0.05], [0.05, -0.42, 0.02]]} r={0.035} c="#dc2626" />
          <Tube pts={[[0,0.55,0],[0,0.34,0.02]]} r={0.045} c="#fda4af" />
          {[0.5,0.42,0.34].map(y=>(<Ring key={y} p={[0,y,0.01]} R={0.05} r={0.012} c="#fb7185" rot={[Math.PI/2,0,0]} />))}
        </group>
      );
    case 'biosphere':
      // Sinh quyển: Trái Đất + vành khí quyển
      return (
        <group>
          <Ball r={0.36} c="#0284c7" />
          <Ball p={[0.14, 0.14, 0.26]} r={0.15} c="#22c55e" s={[1.3, 0.8, 0.5]} />
          <Ball p={[-0.18, -0.12, 0.25]} r={0.12} c="#16a34a" s={[1, 0.9, 0.5]} />
          <Ball p={[0.05, -0.24, 0.24]} r={0.09} c="#4ade80" s={[1.2, 0.7, 0.5]} />
          <Ring R={0.5} r={0.025} c="#7dd3fc" rot={[Math.PI / 2.4, 0, 0.3]} />
          <Ball r={0.44} c="#38bdf8" o={0.14} seg={48} />
          {[[-0.3,0.3,0.2],[0.34,0.22,0.18],[0.1,-0.38,0.2]].map((q,i)=>(<group key={i} position={q as V3}><Ball r={0.07} c="#f8fafc" o={0.95} s={[1.5,0.65,0.8]} /><Ball p={[0.07,0.02,0]} r={0.05} c="#f8fafc" o={0.95} /></group>))}
          <LushTree p={[-0.12,0.32,0.18]} s={0.42} />
        </group>
      );
    case 'ecosystem':
      // Hệ sinh thái (Ecosystem): Đảo sinh quyển 3D có địa hình, núi, sông/hồ, thảm thực vật và mây
      return (
        <group position={[0, -0.26, 0]}>
          {/* Đế địa chất và thảm cỏ */}
          <Cyl p={[0, 0, 0]} rt={0.46} rb={0.32} h={0.12} c="#78350f" />
          <Cyl p={[0, 0.07, 0]} rt={0.46} h={0.04} c="#65a30d" />
          {/* Hồ nước xanh */}
          <Cyl p={[0.14, 0.085, 0.12]} rt={0.18} h={0.025} c="#0ea5e9" />
          {/* Ngọn núi đá */}
          <mesh position={[-0.16, 0.22, -0.14]}>
            <coneGeometry args={[0.18, 0.3, 36]} />
            <M c="#64748b" r={0.5} />
          </mesh>
          <mesh position={[-0.16, 0.33, -0.14]}>
            <coneGeometry args={[0.07, 0.1, 28]} />
            <M c="#f8fafc" r={0.2} />
          </mesh>
          {/* Rừng cây */}
          <LushTree p={[0.06, 0.08, -0.16]} s={0.7} pine c="#059669" c2="#34d399" />
          <LushTree p={[-0.22, 0.08, 0.12]} s={0.65} c="#16a34a" c2="#4ade80" />
          <Deer p={[-0.05,0.09,0.2]} s={0.34} />
          <group position={[0.28,0.12,0.24]}><Ball r={0.055} c="#22c55e" s={[1.2,0.75,1]} /><Ball p={[-0.035,0.045,0.035]} r={0.022} c="#14532d" /><Ball p={[0.035,0.045,0.035]} r={0.022} c="#14532d" /></group>
          {/* Đám mây nhỏ lơ lửng */}
          <group position={[0.15, 0.48, -0.05]}>
            <Ball p={[0, 0, 0]} r={0.07} c="#f8fafc" o={0.9} />
            <Ball p={[0.06, -0.01, 0]} r={0.055} c="#f8fafc" o={0.9} />
            <Ball p={[-0.06, -0.01, 0]} r={0.055} c="#f8fafc" o={0.9} />
          </group>
        </group>
      );
  }
};

const Scene: ModelDef['Scene'] = () => {
  // Lưới 6 x 2, mỗi cấp một MÔ HÌNH LỚN riêng (không icon tí hon trên đường kẻ)
  const gridPos = (i: number): V3 => [-5.15 + (i % 6) * 2.06, i < 6 ? 1.72 : -1.88, 0];
  return (
    <group>
      {L.map((l, i) => {
        const p = gridPos(i);
        return (
          <group key={l.id}>
            <group position={p}>
              <LevelPedestal color={l.c} basic={l.basic} />
              <Part id={l.id}>
                <group scale={2.25}><Icon id={l.id} /></group>
              </Part>
            </group>
            <Label id={l.id} p={[p[0], p[1] + 1.32, 0]} anchor={[p[0], p[1] + 0.72, 0.2]} />
            {/* Mũi tên nhỏ chỉ thứ tự cấp tăng dần */}
            {i % 6 < 5 && (
              <Arrow a={[p[0] + 0.88, p[1] - 0.1, -0.35]} b={[p[0] + 1.18, p[1] - 0.1, -0.35]} c="#b5a06a" r={0.035} />
            )}
          </group>
        );
      })}
      <Arrow a={[5.15, 0.55, -0.35]} b={[5.15, -0.35, -0.35]} c="#b5a06a" r={0.04} />
      <Tag show p={[-5.15, -3.35, 0]} tone="amber">Vòng vàng = cấp cơ bản · Basic levels</Tag>
      {/* Mặt trời góc trên: nguồn năng lượng (nhãn phụ) */}
      <group position={[-6.55, 3.3, -0.8]} scale={0.85}>
        <Part id="sun">
          <mesh>
            <sphereGeometry args={[0.4, 36, 26]} />
            <M c="#d9a441" e={0.8} r={0.25} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.54, 28, 20]} />
            <meshBasicMaterial color="#e8c97a" transparent opacity={0.28} depthWrite={false} />
          </mesh>
          {Array.from({ length: 8 }).map((_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return <Rod key={i} a={[Math.cos(a) * 0.48, Math.sin(a) * 0.48, 0]} b={[Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0]} r={0.025} c="#d9a441" />;
          })}
        </Part>
      </group>
      <Label id="sun" p={[-6.55, 4.2, -0.8]} anchor={[-6.55, 3.7, -0.8]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'm03_levels',
  titleVi: 'Các cấp độ tổ chức của thế giới sống',
  titleEn: 'Levels of organisation of the living world',
  source: 'SGK Sinh học 10 KNTT – Bài 3, tr. 18–22',
  parts,
  Scene,
  camera: [0.3, 0.3, 12.2],
  theme: 'daylight',
  autoRotate: false,
};
export default def;
