import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, M, Ball, Rod, Ring, Spin, Caps, Tube, Bob, Tag, Shell, Flow, organic } from '../engine';

type V3 = [number, number, number];

/**
 * Bài 3 – Các cấp độ tổ chức của thế giới sống (dựng lại 07/12/2026).
 * Học cách làm mô hình của Mozaweb (không sao chép tài sản): một cảnh bậc thang
 * phóng dần như zoom-out liên tục từ nguyên tử (nhỏ, dưới-trái) tới sinh quyển
 * (lớn, trên-phải); cắt mở/cắt lớp là mặc định — mỗi cấp thấy cấp dưới bên trong
 * (tế bào chứa ti thể, mô chứa tế bào, tim cắt mở thấy buồng tim, cơ thể bán
 * trong thấy tim/phổi); vật liệu bán trong nhiều lớp, màu trầm, khối bo tròn mềm
 * có vân mờ; không icon phẳng, không đĩa đế màu. Nhãn leader-line so le hai phía
 * bậc thang, nhãn phụ (Mặt trời) chỉ hiện khi chọn. Giữ nguyên dữ liệu/id bộ phận.
 */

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

/* ------------------------- tiện ích hình khối mềm ------------------------- */

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Khối cầu hữu cơ gồ ghề nhẹ (địa hình, tán cây, phổi…) – không đa giác thô */
const Blob: React.FC<{ p?: V3; r?: number; c: string; o?: number; s?: V3; amp?: number; seed?: number }> = ({
  p = [0, 0, 0], r = 0.3, c, o, s, amp = 0.05, seed = 7,
}) => {
  const geo = useMemo(() => organic(new THREE.SphereGeometry(r, 34, 24), r * amp, 2.4 + (seed % 5) * 0.35), [r, amp, seed]);
  return (
    <mesh position={p} scale={s} geometry={geo}>
      <M c={c} o={o} r={0.62} />
    </mesh>
  );
};

/** Đám hạt mờ (mây electron, ribosome, hạt chất nền) */
const Points: React.FC<{ pts: V3[]; c: string; size?: number; o?: number }> = ({ pts, c, size = 0.035, o = 0.6 }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3));
    return g;
  }, [JSON.stringify(pts)]);
  return (
    <points geometry={geo}>
      <pointsMaterial color={c} size={size} transparent opacity={o} depthWrite={false} sizeAttenuation />
    </points>
  );
};

/** Bậc đất mềm dưới mỗi cấp (thay đĩa đế): gò hữu cơ màu trầm chuyển dần lạnh→ấm→xanh */
const Step: React.FC<{ c: string; basic: boolean; w?: number }> = ({ c, basic, w = 0.98 }) => (
  <group position={[0, -0.7, -0.08]}>
    <Blob r={1} c={c} s={[w, 0.3, w * 0.74]} amp={0.06} seed={11} />
    <Blob p={[-w * 0.45, 0.05, 0.14]} r={1} c={c} s={[w * 0.55, 0.22, w * 0.5]} amp={0.08} seed={23} />
    <Blob p={[w * 0.48, 0.03, -0.1]} r={1} c={c} s={[w * 0.5, 0.2, w * 0.46]} amp={0.08} seed={29} />
    {basic && <Ball p={[0, 0.1, w * 0.66]} r={0.055} c="#d9a441" seg={20} />}
  </group>
);

/** Cây tán nhiều lớp, thân có cành */
const Tree: React.FC<{ p?: V3; s?: number; pine?: boolean; tone?: number }> = ({ p = [0, 0, 0], s = 1, pine, tone = 0 }) => {
  const greens = [['#4e7d3a', '#67954c', '#87b06a'], ['#3f7050', '#57875f', '#7ba87e'], ['#6b8f3e', '#86a854', '#a9bf74']][tone % 3];
  return (
    <group position={p} scale={s}>
      <Tube pts={[[0, 0, 0], [0.02, 0.3, 0], [0, 0.52, 0]]} r={0.045} c="#7a5a3d" />
      <Tube pts={[[0, 0.34, 0], [0.16, 0.52, 0.05]]} r={0.026} c="#7a5a3d" />
      <Tube pts={[[0, 0.4, 0], [-0.15, 0.58, -0.04]]} r={0.024} c="#7a5a3d" />
      {pine ? (
        <>
          <Blob p={[0, 0.62, 0]} r={0.3} c={greens[0]} s={[1, 1.25, 1]} amp={0.09} seed={31} />
          <Blob p={[0, 0.92, 0]} r={0.22} c={greens[1]} s={[1, 1.3, 1]} amp={0.09} seed={37} />
          <Blob p={[0, 1.16, 0]} r={0.14} c={greens[2]} s={[1, 1.35, 1]} amp={0.09} seed={41} />
        </>
      ) : (
        <>
          <Blob p={[0, 0.78, 0]} r={0.34} c={greens[0]} amp={0.1} seed={43} />
          <Blob p={[0.2, 0.64, 0.08]} r={0.24} c={greens[1]} amp={0.1} seed={47} />
          <Blob p={[-0.2, 0.66, -0.06]} r={0.25} c={greens[1]} amp={0.1} seed={53} />
          <Blob p={[0.02, 0.98, 0.02]} r={0.23} c={greens[2]} amp={0.1} seed={59} />
          <Blob p={[-0.08, 0.6, 0.16]} r={0.18} c={greens[2]} amp={0.1} seed={61} />
        </>
      )}
    </group>
  );
};

/** Bụi cỏ / bụi cây thấp + hoa điểm */
const Shrub: React.FC<{ p?: V3; s?: number; flower?: string }> = ({ p = [0, 0, 0], s = 1, flower }) => (
  <group position={p} scale={s}>
    <Blob p={[0, 0.09, 0]} r={0.16} c="#5d8f4a" s={[1.25, 0.72, 1]} amp={0.12} seed={67} />
    <Blob p={[0.11, 0.07, 0.06]} r={0.11} c="#7ba35c" s={[1.2, 0.7, 1]} amp={0.12} seed={71} />
    {flower && [[-0.08, 0.18, 0.08], [0.06, 0.2, 0.02], [0.14, 0.14, 0.1]].map((q, i) => (
      <Ball key={i} p={q as V3} r={0.032} c={flower} seg={16} />
    ))}
  </group>
);

/** Mây mềm nhiều khối */
const Cloud: React.FC<{ p?: V3; s?: number; o?: number }> = ({ p = [0, 0, 0], s = 1, o = 0.92 }) => (
  <group position={p} scale={s}>
    <Blob r={0.16} c="#eef2f4" o={o} s={[1.5, 0.72, 0.95]} amp={0.07} seed={73} />
    <Blob p={[0.16, 0.04, 0.02]} r={0.12} c="#f7fafb" o={o} s={[1.3, 0.75, 0.9]} amp={0.07} seed={79} />
    <Blob p={[-0.17, 0.02, -0.02]} r={0.11} c="#e2eaee" o={o} s={[1.3, 0.7, 0.9]} amp={0.07} seed={83} />
  </group>
);

/* --------------------------- cấu trúc lồng nhau --------------------------- */

/** Ti thể cắt mở: màng ngoài bán trong, màng trong gấp mào, hạt chất nền, vòng DNA */
const Mito: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot = [0.15, 0.35, 0.45] }) => {
  const granules = useMemo(() => {
    const rnd = seeded(97);
    return Array.from({ length: 26 }, () => [(rnd() - 0.5) * 0.72, (rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.26] as V3);
  }, []);
  return (
    <group position={p} scale={s} rotation={rot}>
      {/* màng ngoài cắt mở phía trước */}
      <mesh scale={[1.55, 1, 1]} rotation={[0, 0.5, 0]}>
        <sphereGeometry args={[0.34, 44, 30, 1.15, Math.PI * 2 - 1.15]} />
        <M c="#b5654a" o={0.5} side={THREE.DoubleSide} r={0.34} />
      </mesh>
      <mesh scale={[1.5, 0.94, 0.94]} rotation={[0, 0.5, 0]}>
        <sphereGeometry args={[0.34, 48, 34, 1.3, Math.PI * 2 - 1.3]} />
        <M c="#c97a58" o={0.34} side={THREE.DoubleSide} r={0.4} />
      </mesh>
      {/* mào cristae: màng trong gấp nếp dày, mềm */}
      {[-0.34, -0.17, 0, 0.17, 0.34].map((x, i) => (
        <Blob key={i} p={[x, i % 2 ? -0.03 : 0.03, 0]} r={0.19} c={i % 2 ? '#c97a4a' : '#d9905f'} o={0.97} s={[0.3, 1.02, 0.88]} amp={0.1} seed={101 + i * 6} />
      ))}
      <Tube pts={[[-0.44, 0.1, 0.1], [-0.2, -0.12, 0.14], [0.05, 0.12, 0.12], [0.3, -0.1, 0.1], [0.46, 0.06, 0.06]]} r={0.035} c="#e8b57e" />
      <Points pts={granules} c="#f2d5a0" size={0.045} o={0.85} />
      <Ring p={[0.12, -0.05, 0.14]} R={0.075} r={0.016} c="#8a5a8f" rot={[0.7, 0.4, 0]} />
    </group>
  );
};

/** Tim cắt mở: vỏ cơ tim mở phía trước, thấy buồng tim, vách ngăn, van, mạch vào/ra */
const Heart: React.FC<{ p?: V3; s?: number; cut?: boolean }> = ({ p = [0, 0, 0], s = 1, cut = true }) => (
  <group position={p} scale={s}>
    {/* khối cơ tim chính + mỏm tim */}
    <mesh scale={[0.92, 1.08, 0.86]} rotation={[0, 0.95, 0.12]}>
      <sphereGeometry args={[0.42, 48, 34, cut ? 1.25 : 0, cut ? Math.PI * 2 - 1.25 : Math.PI * 2]} />
      <M c="#a63d4d" o={cut ? 0.97 : 1} side={THREE.DoubleSide} r={0.42} />
    </mesh>
    <Blob p={[-0.1, -0.42, 0.02]} r={0.3} c="#96404f" s={[0.92, 1.15, 0.85]} amp={0.04} seed={107} />
    <Blob p={[0.16, 0.3, -0.05]} r={0.26} c="#b04a5a" s={[1, 0.85, 0.9]} amp={0.04} seed={109} />
    <Blob p={[-0.22, 0.28, -0.02]} r={0.24} c="#a63d4d" s={[1, 0.85, 0.9]} amp={0.04} seed={113} />
    {cut && (
      <>
        {/* buồng tim trái/phải + vách ngăn */}
        <Blob p={[-0.15, -0.08, 0.14]} r={0.2} c="#7e2c3a" s={[0.85, 1.25, 0.8]} amp={0.05} seed={127} />
        <Blob p={[0.17, -0.02, 0.13]} r={0.17} c="#8f3547" s={[0.85, 1.15, 0.8]} amp={0.05} seed={131} />
        <Blob p={[0.01, -0.06, 0.16]} r={0.2} c="#c26a74" s={[0.3, 1.3, 0.75]} amp={0.05} seed={137} />
        {/* van tim */}
        <Blob p={[-0.14, 0.16, 0.2]} r={0.09} c="#e8d8c8" s={[1.15, 0.4, 0.8]} amp={0.08} seed={139} />
        <Blob p={[0.17, 0.18, 0.19]} r={0.08} c="#e8d8c8" s={[1.15, 0.4, 0.8]} amp={0.08} seed={149} />
        {/* cột cơ + dây chằng van */}
        <Tube pts={[[-0.14, 0.14, 0.2], [-0.2, -0.2, 0.18]]} r={0.014} c="#e8d8c8" />
        <Tube pts={[[0.17, 0.16, 0.19], [0.24, -0.16, 0.17]]} r={0.014} c="#e8d8c8" />
      </>
    )}
    {/* quai động mạch chủ + nhánh lên đầu/tay */}
    <Tube pts={[[0.02, 0.34, 0], [0.04, 0.62, -0.02], [0.24, 0.72, -0.06], [0.4, 0.56, -0.1], [0.42, 0.3, -0.12]]} r={0.085} c="#b8545f" />
    <Tube pts={[[0.12, 0.7, -0.04], [0.1, 0.88, -0.04]]} r={0.04} c="#b8545f" />
    <Tube pts={[[0.26, 0.71, -0.06], [0.3, 0.88, -0.06]]} r={0.036} c="#b8545f" />
    {/* động mạch phổi + tĩnh mạch chủ */}
    <Tube pts={[[-0.12, 0.36, 0.08], [-0.3, 0.56, 0.02], [-0.46, 0.5, -0.04]]} r={0.07} c="#7d94b8" />
    <Tube pts={[[0.3, 0.34, -0.14], [0.34, 0.66, -0.16]]} r={0.062} c="#6d84a8" />
    <Tube pts={[[0.32, -0.3, -0.14], [0.36, -0.58, -0.16]]} r={0.058} c="#6d84a8" />
    {/* mạch vành trên bề mặt */}
    <Tube pts={[[-0.3, 0.18, 0.3], [-0.12, -0.05, 0.4], [-0.02, -0.38, 0.3]]} r={0.026} c="#d98a8a" />
    <Tube pts={[[0.28, 0.22, 0.26], [0.16, -0.02, 0.36], [0.08, -0.3, 0.28]]} r={0.022} c="#d98a8a" />
  </group>
);

/** Hươu khối mềm: thân bán trong (thấy tim/phổi) khi ghost=true */
const Deer: React.FC<{ p?: V3; s?: number; flip?: boolean; graze?: boolean; ghost?: boolean; young?: boolean }> = ({
  p = [0, 0, 0], s = 1, flip, graze, ghost, young,
}) => {
  const coat = '#c9975e';
  const coat2 = '#dbb078';
  return (
    <group position={p} scale={[flip ? -s : s, s, s]}>
      {/* thân bầu mềm */}
      <Blob p={[0, 0.52, 0]} r={0.34} c={coat} o={ghost ? 0.27 : 1} s={[1.5, 0.98, 0.82]} amp={0.03} seed={151} />
      <Blob p={[0.34, 0.56, 0]} r={0.26} c={coat2} o={ghost ? 0.27 : 1} s={[1, 1.05, 0.85]} amp={0.03} seed={157} />
      <Blob p={[-0.36, 0.56, 0]} r={0.27} c={coat} o={ghost ? 0.27 : 1} s={[1, 1.02, 0.85]} amp={0.03} seed={163} />
      {ghost && (
        <>
          <Heart p={[0.26, 0.52, 0.04]} s={0.44} cut={false} />
          <Blob p={[0.08, 0.6, 0.1]} r={0.16} c="#c98a94" o={0.9} s={[0.8, 1.15, 0.55]} amp={0.06} seed={167} />
          <Blob p={[0.08, 0.6, -0.1]} r={0.16} c="#c98a94" o={0.9} s={[0.8, 1.15, 0.55]} amp={0.06} seed={173} />
          <Tube pts={[[0.3, 0.68, 0], [0.5, 0.86, 0], [0.62, 1.0, 0]]} r={0.035} c="#b8545f" />
          <Tube pts={[[0.24, 0.42, 0], [-0.1, 0.4, 0], [-0.38, 0.46, 0]]} r={0.03} c="#b8545f" />
        </>
      )}
      {/* cổ + đầu */}
      <group position={[0.44, 0.66, 0]} rotation={[0, 0, graze ? -0.95 : 0]}>
        <Tube pts={[[0, 0, 0], [0.14, 0.24, 0], [0.22, 0.42, 0]]} r={0.115} c={coat} />
        <Blob p={[0.3, 0.52, 0]} r={0.17} c={coat2} s={[1.3, 0.92, 0.78]} amp={0.03} seed={179} />
        <Blob p={[0.48, 0.46, 0]} r={0.09} c="#e8c898" s={[1.25, 0.85, 0.8]} amp={0.03} seed={181} />
        <Ball p={[0.58, 0.47, 0]} r={0.038} c="#5a4030" seg={18} />
        <Ball p={[0.34, 0.56, 0.11]} r={0.032} c="#2e2620" seg={18} />
        <Ball p={[0.34, 0.56, -0.11]} r={0.032} c="#2e2620" seg={18} />
        {/* tai */}
        <Blob p={[0.18, 0.66, 0.14]} r={0.09} c={coat2} s={[0.55, 1.25, 0.32]} amp={0.05} seed={191} />
        <Blob p={[0.18, 0.66, -0.14]} r={0.09} c={coat2} s={[0.55, 1.25, 0.32]} amp={0.05} seed={193} />
        {/* gạc phân nhánh */}
        {!young && [0.09, -0.09].map(z => (
          <group key={z}>
            <Tube pts={[[0.24, 0.64, z], [0.16, 0.92, z * 1.7], [0.06, 1.12, z * 2]]} r={0.026} c="#8a6a44" />
            <Tube pts={[[0.2, 0.82, z * 1.45], [0.34, 0.98, z * 1.9]]} r={0.019} c="#8a6a44" />
            <Tube pts={[[0.12, 1.0, z * 1.85], [0.02, 1.2, z * 2.2]]} r={0.016} c="#8a6a44" />
          </group>
        ))}
      </group>
      {/* chân có khớp */}
      {[[-0.34, 0.13], [-0.34, -0.13], [0.34, 0.13], [0.34, -0.13]].map((q, i) => (
        <group key={i}>
          <Tube pts={[[q[0], 0.44, q[1]], [q[0] + (i < 2 ? -0.03 : 0.02), 0.22, q[1]], [q[0], 0.03, q[1]]]} r={0.05} c={coat} />
          <Ball p={[q[0] + 0.02, 0.025, q[1]]} r={0.045} c="#6b4c30" s={[1.3, 0.6, 0.9]} seg={18} />
        </group>
      ))}
      {/* đuôi + đốm */}
      <Blob p={[-0.56, 0.66, 0]} r={0.1} c="#f0e0c0" s={[0.65, 1.15, 0.6]} amp={0.06} seed={197} />
      {!ghost && [[-0.2, 0.66, 0.26], [0.02, 0.48, 0.28], [-0.38, 0.52, 0.24], [0.16, 0.7, 0.24]].map((q, i) => (
        <Ball key={i} p={q as V3} r={0.05} c="#f7ecd8" s={[1, 1, 0.35]} seg={18} />
      ))}
    </group>
  );
};

/* ------------------------- mô hình từng cấp độ ------------------------- */

const Model: React.FC<{ id: string }> = ({ id }) => {
  switch (id) {
    case 'atom': {
      const cloud = useMemo(() => {
        const rnd = seeded(211);
        return Array.from({ length: 240 }, () => {
          const u = rnd() * 2 - 1;
          const th = rnd() * Math.PI * 2;
          const rr = 0.52 * Math.pow(rnd(), 0.42);
          const sq = Math.sqrt(1 - u * u);
          return [rr * sq * Math.cos(th), rr * u, rr * sq * Math.sin(th)] as V3;
        });
      }, []);
      return (
        <group>
          <Ball r={0.56} c="#7fa8c9" o={0.15} seg={48} />
          <Spin speed={0.25}>
            <Points pts={cloud} c="#7aa8cc" size={0.065} o={0.75} />
          </Spin>
          {/* hạt nhân cụm proton/neutron */}
          {[[0.09, 0.05, 0.02], [-0.08, 0.07, -0.03], [0.01, -0.1, 0.05], [-0.05, -0.04, -0.09], [0.1, -0.05, -0.06], [-0.11, -0.02, 0.07], [0.02, 0.12, -0.05]].map((q, i) => (
            <Ball key={i} p={q as V3} r={0.115} c={i % 2 ? '#7d8aa0' : '#b5543f'} seg={28} />
          ))}
          {/* vài electron rõ trong mây */}
          <Spin speed={0.7}>
            <Ball p={[0.42, 0.14, 0.1]} r={0.05} c="#5b84ad" seg={20} />
            <Ball p={[-0.3, -0.34, 0.18]} r={0.05} c="#5b84ad" seg={20} />
            <Ball p={[-0.12, 0.4, -0.24]} r={0.05} c="#6d97bd" seg={20} />
          </Spin>
        </group>
      );
    }
    case 'molecule': {
      const n = 17;
      const strand = (phase: number): V3[] =>
        Array.from({ length: n }, (_, i) => {
          const t = i * 0.58 + phase;
          return [Math.cos(t) * 0.25, -0.56 + i * 0.07, Math.sin(t) * 0.25] as V3;
        });
      const pairCols: [string, string][] = [['#7d9cc4', '#c9a86a'], ['#a87ba8', '#7ba87e']];
      return (
        <group rotation={[0.12, 0, 0.34]}>
          <Spin speed={0.4}>
            <Tube pts={strand(0)} r={0.052} c="#6d8fb8" />
            <Tube pts={strand(Math.PI)} r={0.052} c="#b87d8f" />
            {strand(0).map((a, i) => {
              const b = strand(Math.PI)[i];
              const mid: V3 = [(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2];
              const cols = pairCols[i % 2];
              return (
                <group key={i}>
                  <Ball p={a} r={0.078} c="#87a9cc" seg={22} />
                  <Ball p={b} r={0.078} c="#c99aa8" seg={22} />
                  <Rod a={a} b={mid} r={0.034} c={cols[0]} />
                  <Rod a={mid} b={b} r={0.034} c={cols[1]} />
                </group>
              );
            })}
          </Spin>
          {/* phân tử nước nhỏ quanh DNA */}
          {[[0.48, -0.3, 0.15], [-0.46, 0.22, 0.2], [0.4, 0.44, -0.18]].map((q, i) => (
            <group key={i} position={q as V3}>
              <Ball r={0.07} c="#b5543f" seg={20} />
              <Ball p={[0.08, 0.06, 0]} r={0.045} c="#e8ecec" seg={16} />
              <Ball p={[-0.08, 0.06, 0]} r={0.045} c="#e8ecec" seg={16} />
            </group>
          ))}
        </group>
      );
    }
    case 'organelle':
      return (
        <group>
          <Mito s={1.45} />
          {/* ribosome + protein quanh ti thể */}
          <Points pts={[[0.55, 0.4, 0.2], [-0.6, -0.35, 0.25], [0.2, -0.55, 0.3], [-0.35, 0.5, 0.1]]} c="#c9b8a8" size={0.07} o={0.9} />
        </group>
      );
    case 'cell': {
      const ribo = useMemo(() => {
        const rnd = seeded(223);
        return Array.from({ length: 60 }, () => {
          const u = rnd() * 2 - 1;
          const th = rnd() * Math.PI * 2;
          const rr = 0.34 + rnd() * 0.2;
          const sq = Math.sqrt(1 - u * u);
          return [rr * sq * Math.cos(th), rr * u, rr * sq * Math.sin(th)] as V3;
        });
      }, []);
      return (
        <group>
          <Shell r={0.62} c="#7fb3c4" o={0.3} cut={1.3} />
          <Ball r={0.58} c="#a8ccd4" o={0.13} seg={48} />
          {/* nhân + hạch nhân + chất nhiễm sắc */}
          <group position={[-0.1, 0.05, 0.05]}>
            <Ball r={0.27} c="#7a6ba8" o={0.82} seg={44} />
            <Ball p={[0.05, 0.04, 0.1]} r={0.11} c="#5d4f8a" seg={32} />
            <Tube pts={[[-0.14, 0.1, 0.16], [0, -0.02, 0.22], [0.14, 0.08, 0.15]]} r={0.028} c="#a794cc" />
            <Tube pts={[[-0.1, -0.14, 0.15], [0.06, -0.18, 0.2], [0.16, -0.06, 0.14]]} r={0.026} c="#a794cc" />
          </group>
          {/* cấp dưới bên trong: ti thể, lưới nội chất, Golgi */}
          <Mito p={[0.3, -0.26, 0.18]} s={0.52} rot={[0.3, 0.5, 0.9]} />
          <Mito p={[-0.34, -0.3, 0.05]} s={0.42} rot={[-0.2, 0.2, -0.5]} />
          <Tube pts={[[0.12, 0.28, 0.1], [0.34, 0.36, 0.05], [0.44, 0.18, 0.12]]} r={0.045} c="#c98a9a" />
          <Tube pts={[[0.1, 0.2, 0.16], [0.3, 0.26, 0.16], [0.42, 0.08, 0.18]]} r={0.04} c="#d4a0ae" />
          {[-0.05, 0, 0.05].map((dy, i) => (
            <Blob key={i} p={[0.36, -0.02 + dy * 1.6, 0.24]} r={0.13} c="#d9a05b" s={[1.25, 0.34, 0.8]} amp={0.08} seed={227 + i * 4} />
          ))}
          <Ball p={[-0.4, 0.28, 0.14]} r={0.09} c="#a87ba8" o={0.9} seg={28} />
          <Points pts={ribo} c="#e4dcc8" size={0.04} o={0.8} />
        </group>
      );
    }
    case 'tissue': {
      // mô biểu mô: tế bào trụ xếp lớp trên màng đáy gợn sóng, một tế bào cắt mở
      const cells: V3[] = [];
      for (let row = 0; row < 2; row++)
        for (let i = 0; i < 5; i++)
          cells.push([-0.52 + i * 0.26 + (row ? 0.13 : 0), row * 0.34 - 0.08, row ? -0.2 : 0.08]);
      return (
        <group rotation={[0.08, -0.18, 0]}>
          {/* màng đáy */}
          <Tube pts={[[-0.72, -0.42, 0.05], [-0.36, -0.34, 0.1], [0, -0.44, 0.05], [0.36, -0.34, 0], [0.72, -0.42, 0.05]]} r={0.07} c="#a87a8a" />
          <Blob p={[0, -0.52, -0.05]} r={0.5} c="#c4a0a8" o={0.85} s={[1.55, 0.34, 0.85]} amp={0.07} seed={229} />
          {cells.map((q, i) => (
            <group key={i} position={q}>
              <Caps len={0.3} r={0.125} c={i % 2 ? '#c98a9e' : '#d49cae'} o={i === 2 ? 0.55 : 0.97} />
              <Ball p={[0, -0.1, 0.05]} r={0.062} c="#8a4a68" seg={24} />
              {i === 2 && <Mito p={[0.02, 0.14, 0.06]} s={0.2} rot={[0.4, 0.3, 1.2]} />}
              {/* vi nhung mao mặt trên */}
              {q[1] > 0 && [-0.06, 0, 0.06].map((dx, j) => (
                <Rod key={j} a={[dx, 0.26, 0]} b={[dx * 1.4, 0.38, 0.02]} r={0.016} c="#b87d94" />
              ))}
            </group>
          ))}
          {/* mạch máu nuôi mô phía dưới */}
          <Tube pts={[[-0.7, -0.58, 0.18], [-0.2, -0.5, 0.24], [0.3, -0.58, 0.2], [0.7, -0.5, 0.16]]} r={0.045} c="#b8545f" />
        </group>
      );
    }
    case 'organ':
      return (
        <Bob amp={0.03} speed={2.6}>
          <Heart s={1.05} />
        </Bob>
      );
    case 'system':
      return (
        <group>
          {/* phổi hai bên, phân thùy */}
          {[-1, 1].map(side => (
            <group key={side} position={[side * 0.44, 0.02, -0.08]}>
              <Blob r={0.34} c="#c98a94" o={0.96} s={[0.78, 1.3, 0.68]} amp={0.05} seed={233 + side} />
              <Blob p={[side * 0.05, -0.3, 0.04]} r={0.26} c="#bd7d8a" s={[0.8, 0.95, 0.66]} amp={0.05} seed={239 + side} />
              <Tube pts={[[0, 0.24, 0.1], [side * 0.04, -0.05, 0.16], [side * 0.02, -0.34, 0.12]]} r={0.03} c="#a86876" />
            </group>
          ))}
          {/* khí quản + phế quản */}
          <Tube pts={[[0, 0.78, -0.04], [0, 0.42, -0.02]]} r={0.075} c="#d8b8ae" />
          {[0.7, 0.6, 0.5].map(y => (
            <Ring key={y} p={[0, y, -0.03]} R={0.078} r={0.016} c="#c4a094" rot={[Math.PI / 2, 0, 0]} />
          ))}
          <Tube pts={[[0, 0.44, -0.02], [-0.26, 0.3, -0.04], [-0.42, 0.16, -0.05]]} r={0.045} c="#d8b8ae" />
          <Tube pts={[[0, 0.44, -0.02], [0.26, 0.3, -0.04], [0.42, 0.16, -0.05]]} r={0.045} c="#d8b8ae" />
          {/* tim ở giữa, mạch nối khắp hệ */}
          <Heart p={[0, -0.08, 0.14]} s={0.62} />
          <Tube pts={[[-0.14, 0.3, 0.1], [-0.36, 0.34, 0.02], [-0.5, 0.2, -0.02]]} r={0.04} c="#b8545f" />
          <Tube pts={[[0.14, 0.3, 0.1], [0.36, 0.34, 0.02], [0.5, 0.2, -0.02]]} r={0.04} c="#7d94b8" />
          <Tube pts={[[0.16, -0.42, 0], [0.1, -0.72, -0.04], [0.02, -0.88, -0.06]]} r={0.05} c="#b8545f" />
          <Tube pts={[[-0.2, -0.4, -0.02], [-0.3, -0.7, -0.06], [-0.42, -0.86, -0.08]]} r={0.04} c="#7d94b8" />
          {/* cơ hoành */}
          <Blob p={[0, -0.62, -0.1]} r={0.5} c="#b87d6a" o={0.9} s={[1.5, 0.36, 0.8]} amp={0.05} seed={241} />
        </group>
      );
    case 'organism':
      return (
        <group position={[0, -0.58, 0]}>
          <Deer s={0.92} ghost />
          <Shrub p={[-0.62, 0, 0.3]} s={0.8} flower="#d9a0b8" />
          <Shrub p={[0.66, 0, 0.34]} s={0.65} />
        </group>
      );
    case 'population':
      return (
        <group position={[0, -0.56, 0]} scale={0.94}>
          <Tree p={[-0.62, 0, -0.34]} s={0.78} tone={1} />
          <Deer p={[-0.3, 0, 0.16]} s={0.72} />
          <Deer p={[0.42, 0, -0.12]} s={0.66} flip />
          <Deer p={[0.08, 0, 0.38]} s={0.44} young graze />
          <Deer p={[-0.66, 0, -0.08]} s={0.5} young />
          <Shrub p={[0.68, 0, 0.3]} s={0.7} flower="#e8c87a" />
        </group>
      );
    case 'community':
      return (
        <group position={[0, -0.6, 0]}>
          <Tree p={[-0.56, 0, -0.3]} s={0.95} tone={0} />
          <Tree p={[0.6, 0, -0.36]} s={0.8} pine tone={1} />
          <Deer p={[-0.08, 0, 0.14]} s={0.62} />
          {/* thỏ */}
          <group position={[0.52, 0.02, 0.34]}>
            <Blob p={[0, 0.13, 0]} r={0.15} c="#b8a894" s={[1.3, 0.9, 0.85]} amp={0.04} seed={251} />
            <Ball p={[0.17, 0.24, 0]} r={0.1} c="#c4b6a2" seg={28} />
            <Blob p={[0.13, 0.42, 0.05]} r={0.07} c="#c4b6a2" s={[0.45, 1.7, 0.3]} amp={0.05} seed={257} />
            <Blob p={[0.13, 0.42, -0.05]} r={0.07} c="#b8a894" s={[0.45, 1.7, 0.3]} amp={0.05} seed={263} />
            <Ball p={[-0.2, 0.16, 0]} r={0.06} c="#f2ece2" seg={18} />
            <Ball p={[0.23, 0.27, 0.07]} r={0.02} c="#2e2620" seg={14} />
          </group>
          {/* chim trên cành */}
          <group position={[-0.42, 0.92, 0.06]} rotation={[0, 0.5, 0]}>
            <Blob r={0.11} c="#6d97bd" s={[1.35, 0.95, 0.85]} amp={0.04} seed={269} />
            <Ball p={[0.13, 0.08, 0]} r={0.075} c="#87a9cc" seg={24} />
            <Blob p={[0.22, 0.06, 0]} r={0.04} c="#d9a441" s={[1.5, 0.55, 0.55]} amp={0.04} seed={271} />
            <Blob p={[-0.16, 0.03, 0]} r={0.08} c="#5b84ad" s={[1.5, 0.4, 0.6]} amp={0.04} seed={277} />
            <Blob p={[-0.01, 0.05, 0.09]} r={0.09} c="#5b84ad" s={[1.25, 0.4, 0.7]} amp={0.04} seed={281} />
          </group>
          {/* bướm + hoa */}
          <group position={[0.3, 0.62, 0.4]}>
            <Blob p={[-0.07, 0.03, 0]} r={0.07} c="#c98ab8" o={0.92} s={[1.1, 0.75, 0.22]} amp={0.05} seed={283} />
            <Blob p={[0.07, 0.03, 0]} r={0.07} c="#d9a0c4" o={0.92} s={[1.1, 0.75, 0.22]} amp={0.05} seed={293} />
            <Caps len={0.1} r={0.02} c="#5a4a5e" rot={[0, 0, Math.PI / 2.4]} />
          </group>
          <Shrub p={[-0.66, 0, 0.36]} s={0.75} flower="#d9a0b8" />
          <Shrub p={[0.14, 0, 0.48]} s={0.6} flower="#e8c87a" />
        </group>
      );
    case 'ecosystem':
      return (
        <group position={[0, -0.5, 0]} scale={0.88}>
          {/* địa hình nhiều lớp: đất, cỏ, đồi */}
          <Blob p={[0, 0.02, -0.05]} r={0.72} c="#8a6a4c" s={[1.25, 0.42, 0.95]} amp={0.06} seed={307} />
          <Blob p={[0, 0.16, -0.05]} r={0.7} c="#67954c" s={[1.28, 0.4, 0.98]} amp={0.07} seed={311} />
          <Blob p={[-0.44, 0.34, -0.34]} r={0.36} c="#57875f" s={[1.1, 0.85, 0.9]} amp={0.08} seed={313} />
          <Blob p={[-0.46, 0.58, -0.36]} r={0.2} c="#8a9296" s={[1, 0.9, 0.9]} amp={0.1} seed={317} />
          {/* hồ nước bóng */}
          <mesh position={[0.34, 0.3, 0.26]} scale={[1.25, 0.16, 0.85]}>
            <sphereGeometry args={[0.34, 44, 30]} />
            <M c="#5b94b8" o={0.88} r={0.12} />
          </mesh>
          <Tree p={[-0.18, 0.3, -0.4]} s={0.72} pine tone={1} />
          <Tree p={[0.58, 0.26, -0.3]} s={0.62} tone={2} />
          <Tree p={[-0.68, 0.22, 0.08]} s={0.55} tone={0} />
          <Deer p={[-0.12, 0.3, 0.3]} s={0.42} />
          {/* ếch bên hồ */}
          <group position={[0.62, 0.34, 0.42]}>
            <Blob r={0.09} c="#6ba854" s={[1.2, 0.75, 1]} amp={0.05} seed={331} />
            <Ball p={[-0.045, 0.07, 0.05]} r={0.028} c="#3e5e30" seg={16} />
            <Ball p={[0.045, 0.07, 0.05]} r={0.028} c="#3e5e30" seg={16} />
          </group>
          <Cloud p={[0.3, 1.12, -0.2]} s={0.85} />
          <Shrub p={[0.72, 0.26, 0.08]} s={0.6} flower="#d9a0b8" />
        </group>
      );
    case 'biosphere':
      return (
        <group>
          <Spin speed={0.05}>
            {/* đại dương */}
            <Blob r={0.62} c="#4f7d9e" amp={0.012} seed={337} />
            {/* lục địa nổi trên bề mặt */}
            <Blob p={[0.2, 0.3, 0.48]} r={0.3} c="#67954c" s={[1.25, 0.85, 0.42]} amp={0.14} seed={347} />
            <Blob p={[-0.34, -0.08, 0.44]} r={0.24} c="#7ba35c" s={[0.95, 1.15, 0.42]} amp={0.14} seed={349} />
            <Blob p={[0.34, -0.34, 0.4]} r={0.2} c="#a9a86a" s={[1.2, 0.8, 0.42]} amp={0.14} seed={353} />
            <Blob p={[-0.12, 0.48, 0.36]} r={0.18} c="#87b06a" s={[1.3, 0.75, 0.42]} amp={0.14} seed={359} />
            <Blob p={[0.52, 0.08, 0.3]} r={0.16} c="#5d8f4a" s={[0.8, 1.1, 0.42]} amp={0.14} seed={367} />
            {/* chỏm băng */}
            <Blob p={[0, 0.6, 0.08]} r={0.2} c="#eef4f6" s={[1.15, 0.42, 1]} amp={0.08} seed={373} />
            <Blob p={[0.05, -0.6, 0.05]} r={0.17} c="#e6eff2" s={[1.1, 0.4, 0.95]} amp={0.08} seed={379} />
            {/* cây nhỏ trên lục địa: sự sống phủ khắp */}
            <Tree p={[0.16, 0.52, 0.42]} s={0.3} tone={0} />
            <Tree p={[-0.36, 0.14, 0.46]} s={0.26} pine tone={1} />
          </Spin>
          {/* mây + khí quyển bán trong */}
          <Cloud p={[0.42, 0.42, 0.42]} s={0.62} o={0.88} />
          <Cloud p={[-0.48, -0.3, 0.36]} s={0.52} o={0.85} />
          <Cloud p={[0.05, -0.52, 0.4]} s={0.46} o={0.82} />
          <Ball r={0.7} c="#8fc0dc" o={0.13} seg={56} />
          <Ball r={0.76} c="#a8d0e8" o={0.06} seg={48} />
        </group>
      );
    default:
      return null;
  }
};

/* ------------------------------ bố cục cảnh ------------------------------ */

// Bậc thang 3 hàng x 4 cột đi lên: đọc trái->phải, dưới->trên; cấp càng cao càng lớn
const posOf = (i: number): V3 => {
  const col = i % 4;
  const row = Math.floor(i / 4);
  return [-3.57 + col * 2.38, -2.28 + row * 2.3, (col % 2 ? -0.28 : 0.18) - row * 0.12];
};
const scaleOf = (i: number) => 0.95 + i * 0.045;
const stepColors = ['#7e97a8', '#7590a6', '#a8846c', '#6f9aa0', '#ad8894', '#a2747e', '#9c6e7a', '#7d9a68', '#86a26c', '#a2986a', '#6f9a7a', '#6f92ac'];

const Scene: ModelDef['Scene'] = () => {
  const pathPts = useMemo<V3[]>(() => L.map((_, i) => {
    const p = posOf(i);
    return [p[0], p[1] - 0.55 * scaleOf(i), -0.95];
  }), []);
  return (
    <group>
      {/* đường năng lượng/vật chất chảy qua các cấp (sau mô hình) */}
      <Tube pts={pathPts} r={0.032} c="#c9a86a" o={0.5} />
      <Flow path={pathPts} n={7} r={0.05} c="#d9a441" speed={0.045} />

      {L.map((l, i) => {
        const p = posOf(i);
        const s = scaleOf(i);
        const lp: V3 = [p[0], p[1] + 1.08 * s, p[2] + 0.35];
        const anchor: V3 = [p[0], p[1] + 0.72 * s, p[2] + 0.35];
        return (
          <group key={l.id}>
            <group position={p} scale={s}>
              <Step c={stepColors[i]} basic={l.basic} />
              <Part id={l.id}>
                <Model id={l.id} />
              </Part>
            </group>
            <Label id={l.id} p={lp} anchor={anchor} />
          </group>
        );
      })}

      {/* Mặt trời góc trên-trái: nguồn năng lượng (nhãn phụ, chỉ hiện khi chọn) */}
      <group position={[-4.62, 3.42, -0.9]} scale={0.62}>
        <Part id="sun">
          <Blob r={0.42} c="#d9a441" amp={0.03} seed={383} />
          <Ball r={0.56} c="#e8c97a" o={0.2} seg={40} />
          <Ball r={0.68} c="#f0dc9e" o={0.08} seg={36} />
          {Array.from({ length: 10 }).map((_, i) => {
            const a = (i / 10) * Math.PI * 2 + 0.3;
            const r1 = 0.52;
            const r2 = i % 2 ? 0.78 : 0.92;
            return (
              <Tube
                key={i}
                pts={[[Math.cos(a) * r1, Math.sin(a) * r1, 0], [Math.cos(a + 0.06) * ((r1 + r2) / 2), Math.sin(a + 0.06) * ((r1 + r2) / 2), 0], [Math.cos(a) * r2, Math.sin(a) * r2, 0]]}
                r={0.032}
                c="#d9a441"
                o={0.85}
              />
            );
          })}
          {/* tia năng lượng hướng xuống hệ sinh thái */}
          <Tube pts={[[0.5, -0.4, 0], [1.3, -1.1, 0.1], [2.2, -1.7, 0.2]]} r={0.022} c="#e8c97a" o={0.45} />
        </Part>
      </group>
      <Label id="sun" p={[-4.62, 4.28, -0.9]} anchor={[-4.62, 3.82, -0.9]} onlySelected />

      <Tag show p={[3.35, -3.58, 0]} tone="amber">Chấm vàng = cấp cơ bản · Basic levels</Tag>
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
  camera: [0.35, 0.3, 12.4],
  fov: 42,
  theme: 'daylight',
  autoRotate: false,
};
export default def;
