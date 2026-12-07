import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, M, Ball, Rod, Damp, Arrow, Tag, Tube, Bob, organic, kfV3, clamp01, smootherstep } from '../engine';

type V3 = [number, number, number];

const parts: ModelDef['parts'] = [
  { id: 'donor', nameVi: 'Tế bào tuyến vú (cừu A)', nameEn: 'Mammary cell (sheep A)', ipa: '/ˈmæməri sel/', color: '#f472b6', stages: [0], descVi: 'Lấy nhân của tế bào tuyến vú cừu cái A.', descEn: 'The nucleus is taken from a mammary gland cell of ewe A.' },
  { id: 'egg', nameVi: 'Tế bào trứng đã loại nhân (cừu B)', nameEn: 'Enucleated egg (sheep B)', ipa: '/ɪˈnjuːklieɪtɪd eɡ/', color: '#fde68a', stages: [0], descVi: 'Loại bỏ nhân tế bào trứng của cừu cái B rồi chuyển nhân tế bào tuyến vú vào.', descEn: 'The egg of ewe B has its nucleus removed, and the mammary nucleus is inserted.' },
  { id: 'embryo', nameVi: 'Phôi', nameEn: 'Embryo', ipa: '/ˈembriəʊ/', color: '#fb923c', stages: [0], descVi: 'Tế bào trứng chuyển nhân phát triển thành phôi rồi được cấy vào tử cung cừu C.', descEn: 'The egg with the new nucleus develops into an embryo implanted into ewe C.' },
  { id: 'clone', nameVi: 'Cừu nhân bản (Dolly)', nameEn: 'Cloned sheep (Dolly)', ipa: '/kləʊnd ʃiːp/', color: '#e2e8f0', stages: [0], descVi: 'Cừu Dolly (1996) – động vật có vú nhân bản đầu tiên; mặt trắng giống cừu A (cho nhân), không giống cừu B/C mặt đen, vì kiểu gene lấy từ cừu A. Ở Việt Nam đã nhân bản thành công lợn Ỉ.', descEn: 'Dolly (1996), the first cloned mammal, is genetically identical to sheep A.' },
  { id: 'stem', nameVi: 'Tế bào gốc', nameEn: 'Stem cell', ipa: '/stem sel/', color: '#22d3ee', stages: [1], descVi: 'Có thể phân chia và biệt hoá thành nhiều loại tế bào. Tế bào gốc phôi (vạn năng) → mọi loại tế bào; tế bào gốc trưởng thành (đa tiềm năng) → một số loại.', descEn: 'It can divide and differentiate into many cell types: embryonic stem cells into all types, adult ones into some.' },
  { id: 'neuron', nameVi: 'Tế bào thần kinh', nameEn: 'Nerve cell', ipa: '/nɜːv sel/', color: '#a78bfa', stages: [1], descVi: 'Liệu pháp tế bào gốc kì vọng chữa tổn thương tế bào thần kinh, bệnh parkinson.', descEn: 'Stem-cell therapy aims to repair damaged nerve cells, e.g. in Parkinson’s disease.' },
  { id: 'blood', nameVi: 'Tế bào máu', nameEn: 'Blood cells', ipa: '/blʌd selz/', color: '#ef4444', stages: [1], descVi: 'Tế bào gốc tuỷ xương được nuôi cấy rồi truyền lại để tái tạo tế bào máu, chữa ung thư máu.', descEn: 'Bone-marrow stem cells are grown and returned to rebuild blood cells.' },
  { id: 'muscle', nameVi: 'Tế bào cơ tim', nameEn: 'Heart muscle cell', ipa: '/hɑːt ˈmʌsl sel/', color: '#fb7185', stages: [1], descVi: 'Kì vọng chữa cơ tim bị tổn thương do đột quỵ.', descEn: 'Hoped to repair heart muscle damaged by stroke.' },
  { id: 'pancreas', nameVi: 'Tế bào tuyến tuỵ', nameEn: 'Pancreatic cell', ipa: '/ˌpæŋkriˈætɪk sel/', color: '#fbbf24', stages: [1], descVi: 'Liệu pháp tế bào gốc chữa tiểu đường type 1 (hình 19.3).', descEn: 'Stem-cell therapy for type 1 diabetes.' },
  { id: 'explant', nameVi: 'Mẫu mô thực vật', nameEn: 'Plant explant', ipa: '/ˈeksplɑːnt/', color: '#4ade80', stages: [2], descVi: 'Mô tế bào chuyên hoá tách khỏi cây, nuôi cấy vô trùng với chất dinh dưỡng và hormone thực vật.', descEn: 'Specialised tissue taken from a plant and grown in sterile medium with nutrients and hormones.' },
  { id: 'callus', nameVi: 'Mô sẹo (callus)', nameEn: 'Callus', ipa: '/ˈkæləs/', color: '#d9f99d', stages: [2], descVi: 'Tế bào biệt hoá trở về trạng thái chưa phân hoá, tạo khối mô phân sinh.', descEn: 'Specialised cells return to an undifferentiated mass.' },
  { id: 'plantlet', nameVi: 'Cây con', nameEn: 'Plantlet', ipa: '/ˈplɑːntlət/', color: '#16a34a', stages: [2], descVi: 'Tế bào mô sẹo phân chia, hình thành rễ, thân, lá → cây con có kiểu gene giống nhau.', descEn: 'Callus cells form roots, stems and leaves – plantlets with identical genes.' },
  { id: 'medium', nameVi: 'Môi trường dinh dưỡng + hormone', nameEn: 'Culture medium + hormones', ipa: '/ˈkʌltʃə ˈmiːdiəm/', color: '#7dd3fc', stages: [2], descVi: 'Cơ sở khoa học: môi trường dinh dưỡng có bổ sung hormone thực vật thích hợp giúp tế bào tái sinh thành cây.', descEn: 'A nutrient medium with suitable plant hormones lets cells regenerate into plants.' },
];

/**
 * Bài 19 – Công nghệ tế bào (pilot v4 cụm B): cừu LỚN rõ đầu/mặt/tai/chân/thân
 * lông xù nhiều cục bông; A + Dolly mặt trắng, B/C mặt đen; một nhãn Dolly duy
 * nhất, nhãn phụ onlySelected; đĩa mẫu mô mẩu lá có gân, mô sẹo súp lơ, cây con
 * lá + rễ phân nhánh trong lọ thủy tinh. Theme daylight.
 */

function seeded(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

const OrgBall: React.FC<{ p?: V3; r?: number; c: string; o?: number; s?: V3; amp?: number; rough?: number; rot?: V3 }> =
  ({ p = [0, 0, 0], r = 0.4, c, o, s, amp = 0.05, rough = 0.85, rot }) => {
    const geo = useMemo(() => organic(new THREE.SphereGeometry(r, 32, 22), amp * r, 3.4), [r, amp]);
    return (
      <mesh position={p} scale={s} rotation={rot} geometry={geo}>
        <M c={c} o={o} r={rough} side={o !== undefined && o < 0.9 ? THREE.DoubleSide : undefined} />
      </mesh>
    );
  };

/** Cục lông xù sần */
const Wool: React.FC<{ p?: V3; r?: number; c: string; s?: V3 }> = ({ p = [0, 0, 0], r = 0.2, c, s }) => (
  <OrgBall p={p} r={r} c={c} s={s} amp={0.11} rough={0.95} />
);

/** Cừu rõ hình: thân lông xù, đầu + mõm + mũi + miệng, tai rủ trong hồng,
 *  mắt có mí + đốm sáng, 4 chân có khớp + móng, đuôi bông */
const Sheep: React.FC<{ p: V3; s?: number; c?: string; face?: string; flip?: boolean }> =
  ({ p, s = 1, c = '#f2ead8', face = '#2b2b30', flip }) => {
    const curls = useMemo(() => {
      const rnd = seeded(1919);
      return Array.from({ length: 30 }, () => {
        const a = rnd() * Math.PI * 2, u = rnd() * 2 - 1, q = Math.sqrt(1 - u * u);
        return {
          p: [Math.cos(a) * q * 0.62, u * 0.42 + 0.06, Math.sin(a) * q * 0.44] as V3,
          r: 0.13 + rnd() * 0.09,
        };
      }).filter(it => it.p[1] > -0.34);
    }, []);
    return (
      <group position={p} scale={[flip ? -s : s, s, s]}>
        {/* Thân + lớp lông xù */}
        <Wool r={0.5} c={c} s={[1.42, 0.98, 0.96]} />
        {curls.map((it, i) => <Wool key={i} p={it.p} r={it.r} c={i % 5 === 0 ? '#e6dcc4' : c} />)}
        <Wool p={[-0.74, 0.18, 0]} r={0.17} c={c} />
        {/* Cổ */}
        <Wool p={[0.58, 0.3, 0]} r={0.3} c={c} s={[1, 1.1, 0.95]} />
        {/* Đầu: sọ + mõm thuôn + mũi hồng + miệng */}
        <OrgBall p={[0.9, 0.44, 0]} r={0.33} c={face} s={[1.18, 1.08, 0.88]} amp={0.03} rough={0.55} />
        <OrgBall p={[1.2, 0.29, 0]} r={0.18} c={face} s={[1.35, 0.8, 0.8]} amp={0.03} rough={0.55} />
        <Ball p={[1.4, 0.31, 0]} r={0.06} c="#d98a94" s={[0.75, 0.62, 1.15]} />
        {[0.045, -0.045].map(z => <Ball key={z} p={[1.35, 0.31, z]} r={0.018} c="#8a4a54" seg={10} />)}
        <Tube pts={[[1.3, 0.2, 0], [1.24, 0.15, 0], [1.14, 0.14, 0]]} r={0.014} c={face === '#2b2b30' ? '#101014' : '#b89a86'} seg={20} />
        {/* Tai rủ hai bên: ngoài màu mặt, trong hồng */}
        {[1, -1].map(sd => (
          <group key={sd} position={[0.72, 0.55, sd * 0.36]} rotation={[sd * 0.65, 0, -0.45]}>
            <OrgBall r={0.16} c={face} s={[0.62, 0.4, 1.5]} amp={0.04} rough={0.6} />
            <Ball p={[0.03, 0.015, sd * 0.05]} r={0.09} c="#eec3ca" s={[0.55, 0.32, 1.15]} />
          </group>
        ))}
        {/* Mắt: mí + tròng đen + đốm sáng */}
        {[1, -1].map(sd => (
          <group key={sd}>
            <Ball p={[1.06, 0.53, sd * 0.2]} r={0.058} c="#141418" seg={18} />
            <Ball p={[1.035, 0.53, sd * 0.185]} r={0.017} c="#ffffff" seg={10} />
            <mesh position={[0.99, 0.565, sd * 0.17]} rotation={[0, 0, 0.25]} scale={[1, 0.45, 1]}>
              <sphereGeometry args={[0.06, 18, 12]} />
              <M c={face} r={0.6} />
            </mesh>
          </group>
        ))}
        {/* Chỏm lông trên đầu */}
        <Wool p={[0.74, 0.7, 0]} r={0.19} c={c} />
        <Wool p={[0.6, 0.62, 0.14]} r={0.14} c={c} />
        <Wool p={[0.6, 0.62, -0.14]} r={0.14} c={c} />
        <Wool p={[0.88, 0.66, 0.08]} r={0.13} c={c} />
        {/* Chân: đùi lông + ống chân + móng chẻ */}
        {[[-0.42, -0.2], [0.42, -0.2], [-0.42, 0.2], [0.42, 0.2]].map(([x, z], i) => (
          <group key={i}>
            <Wool p={[x, -0.42, z]} r={0.17} c={c} s={[0.9, 1.15, 0.9]} />
            <mesh position={[x, -0.72, z]}>
              <capsuleGeometry args={[0.078, 0.34, 12, 20]} />
              <M c={face} r={0.55} />
            </mesh>
            {[0.035, -0.035].map(dz => (
              <Ball key={dz} p={[x + 0.045, -0.98, z + dz]} r={0.05} c="#6e6257" s={[1.35, 0.62, 0.8]} />
            ))}
          </group>
        ))}
      </group>
    );
  };

/** Lá rõ: phiến bầu + gân giữa + gân phụ + cuống */
const Leaf: React.FC<{ p: V3; s?: number; rot?: V3; c?: string }> = ({ p, s = 1, rot = [0, 0, 0], c = '#4d8f4a' }) => (
  <group position={p} scale={s} rotation={rot}>
    <OrgBall r={0.24} c={c} s={[1.85, 0.3, 0.92]} amp={0.05} rough={0.82} />
    <Rod a={[-0.42, 0.045, 0]} b={[0.44, 0.045, 0]} r={0.016} c="#a9c98a" />
    {[-0.26, -0.08, 0.1, 0.27].map((x, i) => (
      <group key={i}>
        <Rod a={[x, 0.04, 0]} b={[x + 0.13, 0.035, 0.16]} r={0.008} c="#8fbc72" />
        <Rod a={[x, 0.04, 0]} b={[x + 0.13, 0.035, -0.16]} r={0.008} c="#8fbc72" />
      </group>
    ))}
    <Rod a={[-0.44, 0.02, 0]} b={[-0.62, -0.02, 0]} r={0.02} c="#5d8a4a" />
  </group>
);

/** Đĩa petri thủy tinh lớn: đáy + thạch + vành */
const Petri: React.FC<{ p: V3; r?: number }> = ({ p, r = 1.18 }) => (
  <group position={p} rotation={[0.38, 0, 0]}>
    <mesh position={[0, -0.09, 0]}>
      <cylinderGeometry args={[r, r * 0.96, 0.16, 64]} />
      <M c="#dcebf0" o={0.45} r={0.25} />
    </mesh>
    <mesh position={[0, 0.0, 0]}>
      <cylinderGeometry args={[r * 0.93, r * 0.93, 0.07, 64]} />
      <M c="#e4efc8" o={0.92} r={0.6} />
    </mesh>
    <mesh position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[r, 0.05, 14, 72]} />
      <M c="#b8d8e2" o={0.7} r={0.25} />
    </mesh>
    <mesh position={[0, -0.17, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[r * 0.97, 0.04, 12, 72]} />
      <M c="#a8ccd8" o={0.65} r={0.3} />
    </mesh>
  </group>
);

/** Tế bào lớn có nhân + bào quan (tế bào tuyến vú / trứng / gốc) */
const BigCell: React.FC<{ p: V3; r: number; c: string; nc: string; noNucleus?: boolean }> =
  ({ p, r, c, nc, noNucleus }) => (
    <group position={p}>
      <OrgBall r={r} c={c} o={0.55} amp={0.05} rough={0.4} />
      <OrgBall r={r * 0.88} c="#f2e4d4" o={0.4} amp={0.06} />
      {!noNucleus && <OrgBall p={[r * 0.12, r * 0.1, r * 0.3]} r={r * 0.42} c={nc} amp={0.06} rough={0.55} />}
      {([[0.55, -0.4, 0.35], [-0.6, 0.3, 0.3], [-0.35, -0.62, 0.4], [0.62, 0.42, 0.25]] as V3[]).map((q, i) => (
        <Ball key={i} p={[q[0] * r, q[1] * r, q[2] * r]} r={r * 0.11} c="#c9973f" seg={14} />
      ))}
      <Tube pts={[[-r * 0.6, -r * 0.15, r * 0.42], [-r * 0.2, r * 0.22, r * 0.5], [r * 0.3, -r * 0.1, r * 0.48], [r * 0.62, r * 0.18, r * 0.38]]} r={r * 0.04} c="#c48a9a" o={0.55} seg={48} />
    </group>
  );

const Scene: ModelDef['Scene'] = ({ t }) => {
  const wClone = 1 - smootherstep(clamp01((t - 0.35) / 0.65));
  const nucU = smootherstep(clamp01((t - 0.05) / 0.45)); // nhân chuyển donor -> phôi
  const nucPos: V3 = [-1.15 + (0.78 + 1.15) * nucU, 1.55 + (0.05 - 1.55) * nucU + Math.sin(nucU * Math.PI) * 0.35, 0.45];
  const wStem = smootherstep(clamp01((t - 0.3) / 0.7)) * (1 - smootherstep(clamp01((t - 1.05) / 0.7)));
  const diffW = (i: number) =>
    smootherstep(clamp01((t - 0.45 - i * 0.08) / 0.55)) * (1 - smootherstep(clamp01((t - 1.05 - i * 0.04) / 0.7)));
  const wExplant = smootherstep(clamp01((t - 1.05) / 0.55));
  const wCallus = smootherstep(clamp01((t - 1.28) / 0.58));
  const wPlant = smootherstep(clamp01((t - 1.65) / 0.35));
  return (
  <group>
    {/* Nhân bản vô tính: A (trắng) + B (đen) → phôi → C (đen) → Dolly (trắng) */}
    <Damp exact s={wClone} to={[-2.2 * (1 - wClone), 0.8 * (1 - wClone), 0]}>
      <Sheep p={[-3.45, 1.72, 0]} s={0.92} face="#e3c39c" />
      <Tag show={t < 0.55} p={[-3.45, 2.95, 0]} tone="slate">Cừu A · mặt trắng (cho nhân)</Tag>
      <Sheep p={[-3.45, -1.38, 0]} s={0.92} face="#2b2b30" />
      <Tag show={t < 0.55} p={[-3.45, -0.22, 0]} tone="slate">Cừu B · mặt đen (cho trứng)</Tag>
      <Part id="donor">
        <Bob amp={0.05} speed={1.2}><BigCell p={[-1.15, 1.55, 0]} r={0.52} c="#d98ca6" nc="#6d4fa1" /></Bob>
      </Part>
      <Part id="egg">
        <Bob amp={0.05} speed={1.1} phase={2}><BigCell p={[-1.15, -1.45, 0]} r={0.6} c="#e8c87a" nc="#6d4fa1" noNucleus /></Bob>
        <Ball p={[-0.42, -0.85, 0.35]} r={0.11} c="#5d548a" />
        <Rod a={[-0.55, -1.0, 0.3]} b={[-0.42, -0.85, 0.35]} r={0.016} c="#8d84b8" />
      </Part>
      <Arrow a={[-0.55, 1.3, 0]} b={[0.28, 0.42, 0]} c="#a888d9" r={0.05} />
      <Arrow a={[-0.5, -1.25, 0]} b={[0.28, -0.35, 0]} c="#d9b96a" r={0.05} />
      {/* Nhân tế bào tuyến vú chuyển vào trứng/phôi theo t */}
      <Damp exact to={nucPos} s={smootherstep(clamp01(t / 0.12)) * (1 - smootherstep(clamp01((t - 0.48) / 0.15)))}>
        <OrgBall r={0.2} c="#6d4fa1" amp={0.06} rough={0.55} />
        <Ball p={[0.05, 0.05, 0.14]} r={0.07} c="#8d6fc4" />
      </Damp>
      <Part id="embryo">
        <Damp exact to={[0.78, 0.05, 0]} s={0.72 + 0.38 * smootherstep(clamp01((t - 0.4) / 0.35))}>
          <OrgBall r={0.56} c="#f2d5ae" o={0.35} amp={0.04} rough={0.35} />
          {([[0, 0.2, 0.1], [0.2, -0.12, 0.12], [-0.2, -0.12, 0.1], [0.02, 0.02, 0.3], [-0.05, -0.28, -0.08], [0.24, 0.22, -0.12]] as V3[]).map((q, i) => (
            <OrgBall key={i} p={q} r={0.21} c={i % 2 ? '#d98a4a' : '#e09a58'} amp={0.07} rough={0.6} />
          ))}
        </Damp>
      </Part>
      <Arrow a={[1.45, 0.05, 0]} b={[2.05, -0.55, 0]} c="#d98a4a" r={0.05} />
      <Sheep p={[3.15, -1.38, 0]} s={0.92} face="#2b2b30" c="#e9e0cc" flip />
      <Tag show={t < 0.55} p={[3.15, -0.22, 0]} tone="slate">Cừu C · mặt đen (mang thai hộ)</Tag>
      <Arrow a={[3.3, -0.35, 0]} b={[3.35, 0.55, 0]} c="#a8b8a0" r={0.05} />
      <Part id="clone">
        <Damp exact to={[3.25, 1.62, 0]} s={0.5 + 0.5 * smootherstep(clamp01((t - 0.3) / 0.45))}>
          <Bob amp={0.04} speed={1.3}><Sheep p={[0, 0, 0]} s={0.85} face="#e3c39c" flip /></Bob>
        </Damp>
      </Part>
    </Damp>

    {/* Tế bào gốc → 4 loại tế bào lớn */}
    <>
      <Damp exact s={wStem}>
        <Part id="stem">
          <Bob amp={0.07} speed={1.2}><BigCell p={[0, 0, 0]} r={0.95} c="#5d9ab8" nc="#2f5f7d" /></Bob>
        </Part>
      </Damp>
      <Damp exact s={wStem}>
        {([[-2.9, 1.75, 0], [2.9, 1.75, 0], [-2.9, -1.75, 0], [2.9, -1.75, 0]] as V3[]).map((q, i) => (
          <Arrow key={i} a={[q[0] * 0.34, q[1] * 0.34, 0]} b={[q[0] * 0.68, q[1] * 0.68, 0]} c="#7db8cc" r={0.05} />
        ))}
      </Damp>
      <Damp exact s={diffW(0)}>
      <Part id="neuron">
        <group position={[-3.35, 1.95, 0]}>
          <OrgBall r={0.42} c="#8a7ab8" amp={0.07} rough={0.6} />
          <OrgBall p={[0.05, 0.05, 0.28]} r={0.18} c="#5d548a" amp={0.06} />
          {[0.6, 1.5, 2.4, 3.4, 4.3, 5.3].map(a => (
            <Tube key={a} pts={[[0, 0, 0.1], [Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0.12], [Math.cos(a + 0.35) * 0.85, Math.sin(a + 0.35) * 0.85, 0.05]]} r={0.035} c="#a89ad0" seg={32} />
          ))}
          <Tube pts={[[0.35, -0.15, 0], [0.95, -0.3, 0], [1.55, -0.42, 0]]} r={0.07} c="#8a7ab8" seg={40} />
          {[0.62, 0.98, 1.34].map(x => (
            <mesh key={x} position={[x, -0.22 - (x - 0.62) * 0.28, 0]} rotation={[0, 0, Math.PI / 2 - 0.28]}>
              <capsuleGeometry args={[0.13, 0.16, 12, 24]} />
              <M c="#e6ddc4" r={0.7} />
            </mesh>
          ))}
        </group>
      </Part>
      </Damp>
      <Damp exact s={diffW(1)}>
      <Part id="blood">
        <group position={[3.3, 1.95, 0]}>
          {([[0, 0.15, 0, 0.4], [0.62, -0.28, 0.15, 1.1], [-0.55, -0.42, -0.1, -0.5], [0.15, 0.62, -0.15, 0.9]] as [number, number, number, number][]).map(([x, y, z, rot], i) => (
            <group key={i} position={[x, y, z]} rotation={[rot, rot * 1.4, 0.3]}>
              <OrgBall r={0.34} c="#b83a3a" s={[1, 1, 0.42]} amp={0.03} rough={0.55} />
              <Ball p={[0, 0, 0.1]} r={0.17} c="#8f2a2a" s={[1, 1, 0.35]} />
            </group>
          ))}
          <OrgBall p={[-0.15, -0.75, 0.2]} r={0.22} c="#e8e2d4" amp={0.07} rough={0.7} />
        </group>
      </Part>
      </Damp>
      <Damp exact s={diffW(2)}>
      <Part id="muscle">
        <group position={[-3.3, -1.95, 0]}>
          {[-0.34, 0, 0.34].map((y, i) => (
            <group key={y} position={[0, y, i * 0.08]}>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <capsuleGeometry args={[0.17, 1.55, 14, 32]} />
                <M c={i === 1 ? '#c46a7d' : '#b85a6e'} r={0.6} />
              </mesh>
              {[-0.65, -0.4, -0.15, 0.1, 0.35, 0.6].map(x => (
                <mesh key={x} position={[x, 0, 0.1]} rotation={[0, Math.PI / 2, 0]}>
                  <torusGeometry args={[0.15, 0.028, 10, 30]} />
                  <M c="#8f4256" r={0.65} />
                </mesh>
              ))}
              <Ball p={[-0.2 + i * 0.22, 0.05, 0.15]} r={0.07} c="#6d3a4a" s={[1.5, 0.7, 0.7]} />
            </group>
          ))}
        </group>
      </Part>
      </Damp>
      <Damp exact s={diffW(3)}>
      <Part id="pancreas">
        <group position={[3.3, -1.95, 0]}>
          {([[0, 0.1, 0], [0.45, 0.32, 0.1], [-0.42, 0.35, 0.08], [0.1, -0.38, 0.15], [-0.38, -0.3, -0.05], [0.5, -0.25, -0.08], [0.02, 0.55, -0.12]] as V3[]).map((q, i) => (
            <OrgBall key={i} p={q} r={0.27} c={i % 2 ? '#d9a84a' : '#e0b85e'} amp={0.08} rough={0.65} />
          ))}
          <Tube pts={[[-0.8, -0.65, 0], [-0.3, -0.5, 0.1], [0.25, -0.62, 0.05], [0.8, -0.5, 0]]} r={0.07} c="#c9973f" seg={48} />
        </group>
      </Part>
      </Damp>
    </>

    {/* Nuôi cấy mô: đĩa mẩu lá → đĩa mô sẹo → lọ cây con */}
    <>
      <Part id="medium">
        <Damp exact to={[-3.15, -1.05, 0]} s={wExplant}><Petri p={[0, 0, 0]} r={1.3} /></Damp>
        <Damp exact to={[0, -1.05, 0]} s={wCallus}><Petri p={[0, 0, 0]} r={1.3} /></Damp>
      </Part>
      <Part id="explant">
        <Damp exact to={[-3.15, -0.8, 0]} s={wExplant}>
          <Leaf p={[-0.35, 0.1, 0.28]} s={1.25} rot={[0.25, 0.5, 0.12]} />
          <Leaf p={[0.4, 0.14, -0.3]} s={1.0} rot={[-0.15, -0.8, -0.08]} c="#4d8f4a" />
          <Leaf p={[0.1, 0.2, 0.55]} s={0.68} rot={[0.4, 1.5, 0.25]} c="#35703a" />
          <OrgBall p={[-0.55, 0.02, -0.42]} r={0.15} c="#8fbc72" s={[1.35, 0.5, 1]} amp={0.07} />
          <OrgBall p={[0.6, 0.04, 0.42]} r={0.12} c="#a9c98a" s={[1.25, 0.5, 1]} amp={0.07} />
        </Damp>
      </Part>
      <Part id="callus">
        <Damp exact to={[0, -0.95, 0]} s={wCallus}>
          {([[0, 0.22, 0.1, 0.42], [0.48, 0.12, 0.22, 0.34], [-0.46, 0.12, -0.14, 0.35], [0.18, 0.55, -0.2, 0.36], [-0.26, 0.5, 0.26, 0.33], [0.62, 0.02, -0.3, 0.28], [-0.64, 0.02, 0.24, 0.29], [0.04, 0.82, 0.04, 0.34], [0.4, 0.42, 0.38, 0.27], [-0.42, 0.4, -0.38, 0.26]] as [number, number, number, number][]).map(([x, y, z, r], i) => (
            <OrgBall key={i} p={[x, y, z]} r={r} c={i % 2 ? '#d9e2a8' : '#c9d68f'} amp={0.13} rough={0.92} />
          ))}
          {([[0.3, 0.62, 0.3], [-0.35, 0.68, 0.18], [0.62, 0.38, 0.05], [-0.62, 0.34, -0.05], [0.05, 1.02, 0.18], [0.45, 0.18, 0.45], [-0.5, 0.16, 0.4]] as V3[]).map((q, i) => (
            <OrgBall key={`s${i}`} p={q} r={0.17} c={i % 2 ? '#e6edba' : '#d3de9e'} amp={0.14} rough={0.92} />
          ))}
        </Damp>
      </Part>
      <Part id="plantlet">
        <Damp exact to={[3.2, -1.55, 0]} s={wPlant}>
          {/* Lọ thủy tinh + dung dịch + miệng lọ */}
          <mesh position={[0, 0.75, 0]}>
            <capsuleGeometry args={[0.78, 0.85, 20, 44]} />
            <M c="#bcdce8" o={0.16} r={0.18} />
          </mesh>
          <mesh position={[0, 0.32, 0]}>
            <cylinderGeometry args={[0.72, 0.68, 0.72, 44]} />
            <M c="#cfe4c8" o={0.5} r={0.4} />
          </mesh>
          <mesh position={[0, 1.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.56, 0.065, 16, 56]} />
            <M c="#b8d8e2" o={0.75} r={0.25} />
          </mesh>
          <mesh position={[0, 1.78, 0]}>
            <cylinderGeometry args={[0.58, 0.58, 0.22, 44, 1, true]} />
            <M c="#cfe8ef" o={0.35} r={0.25} side={THREE.DoubleSide} />
          </mesh>
          {/* Rễ trắng phân nhánh trong dung dịch */}
          {[-0.42, -0.2, 0.02, 0.24, 0.44].map((a, i) => (
            <group key={i}>
              <Tube pts={[[0, 0.72, 0], [a * 0.65, 0.38, i % 2 ? 0.14 : -0.12], [a, 0.05, i % 2 ? 0.2 : -0.16]]} r={0.022} c="#fbf7ee" seg={28} />
              <Tube pts={[[a * 0.65, 0.38, i % 2 ? 0.14 : -0.12], [a * 0.9 + 0.12, 0.2, 0.05]]} r={0.013} c="#f2ead8" seg={20} />
              <Tube pts={[[a * 0.65, 0.38, i % 2 ? 0.14 : -0.12], [a * 0.85 - 0.13, 0.22, -0.04]]} r={0.013} c="#f2ead8" seg={20} />
            </group>
          ))}
          {/* Thân + lá rõ gân */}
          <Tube pts={[[0, 0.68, 0], [0.04, 1.45, 0], [0, 2.3, 0]]} r={0.045} c="#35703a" seg={32} />
          <Leaf p={[0.42, 1.55, 0]} s={1.0} rot={[-0.85, 0, 0.45]} />
          <Leaf p={[-0.42, 1.82, 0.06]} s={1.05} rot={[-0.85, 0.2, 2.7]} c="#4d8f4a" />
          <Leaf p={[0.38, 2.12, -0.05]} s={0.9} rot={[-0.9, -0.15, 0.7]} c="#3e7d3a" />
          <Leaf p={[-0.3, 2.42, 0]} s={0.78} rot={[-0.9, 0.1, 2.45]} c="#5da34a" />
          <OrgBall p={[0, 2.62, 0]} r={0.09} c="#8fbc72" s={[0.8, 1.35, 0.8]} amp={0.06} />
        </Damp>
      </Part>
      <Damp exact s={wCallus}><Arrow a={[-1.65, -0.35, 0]} b={[-0.95, -0.35, 0]} c="#7db87a" r={0.055} /></Damp>
      <Damp exact s={wPlant}><Arrow a={[1.05, -0.35, 0]} b={[1.95, -0.35, 0]} c="#7db87a" r={0.055} /></Damp>
      <Tag show={t > 1.35} p={[-3.15, 0.55, 0]} tone="emerald">1 · Mẫu mô lá</Tag>
      <Tag show={t > 1.6} p={[0, 0.75, 0]} tone="slate">2 · Mô sẹo (callus)</Tag>
      <Tag show={t > 1.82} p={[3.2, 2.15, 0]} tone="emerald">3 · Cây con trong lọ</Tag>
    </>

    <Label id="donor" p={[-1.15, 2.45, 0]} anchor={[-1.15, 2.05, 0.2]} onlySelected />
    <Label id="egg" p={[-1.15, -2.45, 0]} anchor={[-1.15, -2.0, 0.2]} onlySelected />
    <Label id="embryo" p={[0.78, 1.15, 0]} anchor={[0.78, 0.6, 0.2]} onlySelected />
    <Label id="clone" p={kfV3(t, [[3.25, 3.0, 0], [1.8, 3.2, 0]])} anchor={kfV3(t, [[3.0, 2.35, 0.2], [1.7, 2.6, 0.2]])} />
    <Label id="stem" p={kfV3(t, [[0, 1.0, 0], [0, 1.45, 0], [0, 1.0, 0]])} anchor={kfV3(t, [[0, 0.6, 0.2], [0, 0.95, 0.2], [0, 0.6, 0.2]])} />
    <Label id="neuron" p={kfV3(t, [[-2.2, 2.2, 0], [-3.35, 3.15, 0], [-2.4, 2.3, 0]])} anchor={kfV3(t, [[-2.0, 1.7, 0.2], [-3.35, 2.4, 0.2], [-2.2, 1.8, 0.2]])} />
    <Label id="blood" p={kfV3(t, [[2.2, 2.2, 0], [3.3, 3.15, 0], [2.4, 2.3, 0]])} anchor={kfV3(t, [[2.0, 1.7, 0.2], [3.3, 2.45, 0.2], [2.2, 1.8, 0.2]])} />
    <Label id="muscle" p={kfV3(t, [[-2.2, -2.2, 0], [-3.3, -3.05, 0], [-2.4, -2.3, 0]])} anchor={kfV3(t, [[-2.0, -1.7, 0.2], [-3.3, -2.4, 0.2], [-2.2, -1.8, 0.2]])} />
    <Label id="pancreas" p={kfV3(t, [[2.2, -2.2, 0], [3.3, -3.05, 0], [2.4, -2.3, 0]])} anchor={kfV3(t, [[2.0, -1.7, 0.2], [3.3, -2.45, 0.2], [2.2, -1.8, 0.2]])} />
    <Label id="explant" p={[-3.15, -2.35, 0]} anchor={[-3.2, -1.15, 0.3]} onlySelected />
    <Label id="callus" p={[0, -2.35, 0]} anchor={[0, -1.2, 0.3]} onlySelected />
    <Label id="plantlet" p={[3.2, -2.35, 0]} anchor={[3.2, -1.35, 0.3]} onlySelected />
    <Label id="medium" p={[-1.55, -2.35, 0]} anchor={[-1.9, -1.25, 0.3]} onlySelected />
  </group>
  );
};

const def: ModelDef = {
  id: 'm19_cell_technology',
  titleVi: 'Công nghệ tế bào động vật và thực vật',
  titleEn: 'Animal and plant cell technology',
  source: 'SGK Sinh học 10 KNTT – Bài 19, tr. 110–114',
  parts,
  stages: [
    { titleVi: 'Nhân bản vô tính vật nuôi', titleEn: 'Animal cloning', descVi: 'Chuyển nhân tế bào tuyến vú cừu A vào trứng đã loại nhân của cừu B → phôi → cấy vào tử cung cừu C → cừu Dolly (1996).', descEn: 'A mammary nucleus from sheep A is put into an enucleated egg from sheep B; the embryo grows in sheep C → Dolly.' },
    { titleVi: 'Tế bào gốc và liệu pháp tế bào gốc', titleEn: 'Stem cells and stem-cell therapy', descVi: 'Nuôi cấy tế bào gốc trong môi trường thích hợp để phân chia rồi biệt hoá thành các loại tế bào khác nhau, thay thế tế bào bệnh.', descEn: 'Stem cells are grown to divide and differentiate into different cell types to replace diseased cells.' },
    { titleVi: 'Nuôi cấy mô tế bào thực vật', titleEn: 'Plant tissue culture', descVi: 'Mẫu mô → mô sẹo (callus) → rễ, thân, lá → cây con có kiểu gene giống nhau; nhân nhanh giống quý, cây sạch bệnh.', descEn: 'Explant → callus → roots, shoots and leaves → genetically identical plantlets.' },
  ],
  Scene,
  camera: [0, 0.55, 10.6],
  timeline: true,
  sceneCuts: [0, 1], // chuyển cảnh sạch, không morph: nhân bản vật nuôi / tế bào gốc / nuôi cấy mô thực vật là các ứng dụng khác nhau
  theme: 'daylight',
  autoRotate: false,
  stageInterval: 5000,
};
export default def;
