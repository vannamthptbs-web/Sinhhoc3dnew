import React from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, M, Ball, Rod, Damp, Arrow, Tag, Tube, Bob } from '../engine';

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

/* Cừu mềm như hình tham chiếu: thân lông xù nhiều cục bông bo tròn,
   mặt trắng (A, Dolly) hoặc đen (B, C) rõ ràng, tai hồng trong, mắt đen có đốm sáng */
/* Cục lông sần: cầu roughness cao + jitter đỉnh nhẹ, chất liệu chân thực hơn */
const Wool: React.FC<{ p?: V3; r?: number; c: string; s?: V3 }> = ({ p = [0, 0, 0], r = 0.21, c, s }) => {
  const geo = React.useMemo(() => {
    const g = new THREE.SphereGeometry(r, 28, 20);
    const pos = g.attributes.position; const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const n = Math.sin(v.x * 42 + v.y * 35) * Math.cos(v.y * 38 + v.z * 31);
      v.multiplyScalar(1 + n * 0.05); pos.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals(); return g;
  }, [r]);
  return <mesh geometry={geo} position={p} scale={s}><M c={c} r={0.92} /></mesh>;
};

const Sheep: React.FC<{ p: V3; s?: number; c?: string; face?: string }> = ({ p, s = 1, c = '#f7f3ea', face = '#2b2b30' }) => (
  <group position={p} scale={s}>
    <Wool r={0.45} c={c} s={[1.45, 0.98, 0.98]} />
    {[[-0.42, 0.3, 0.14], [-0.08, 0.42, -0.1], [0.3, 0.34, 0.18], [-0.28, 0.08, 0.4], [0.16, -0.02, -0.4], [-0.55, -0.05, -0.15], [0.05, 0.18, 0.42], [-0.2, -0.32, 0.2]].map((q, i) => (
      <Wool key={i} p={q as V3} r={0.21} c={c} />
    ))}
    <Wool p={[-0.68, 0.12, 0]} r={0.15} c={c} />
    {/* Đầu */}
    <Ball p={[0.74, 0.28, 0]} r={0.27} c={face} s={[1.2, 1.05, 0.9]} />
    <Ball p={[0.99, 0.15, 0]} r={0.14} c={face} s={[1.2, 0.78, 0.78]} />
    <Ball p={[1.1, 0.12, 0]} r={0.045} c="#e8a0a8" s={[0.8, 0.6, 1]} />
    {/* Tai: ngoài màu mặt, trong hồng */}
    {[0.26, -0.26].map(z => (
      <group key={z}>
        <Ball p={[0.58, 0.38, z]} r={0.12} c={face} s={[0.65, 0.42, 1.35]} />
        <Ball p={[0.62, 0.38, z * 1.04]} r={0.075} c="#f3c6cc" s={[0.6, 0.35, 1.1]} />
      </group>
    ))}
    {/* Mắt đen + đốm sáng */}
    {[0.14, -0.14].map(z => (
      <group key={z}>
        <Ball p={[0.86, 0.34, z]} r={0.04} c="#17171c" seg={16} />
        <Ball p={[0.885, 0.365, z * 1.05]} r={0.013} c="#ffffff" seg={10} />
      </group>
    ))}
    {/* Chỏm lông trên đầu */}
    <Wool p={[0.62, 0.52, 0]} r={0.16} c={c} />
    <Wool p={[0.5, 0.44, 0.12]} r={0.12} c={c} />
    <Wool p={[0.5, 0.44, -0.12]} r={0.12} c={c} />
    {/* Chân capsule mềm + móng */}
    {[[-0.36, -0.15], [0.36, -0.15], [-0.36, 0.15], [0.36, 0.15]].map(([x, z], i) => (
      <group key={i}>
        <mesh position={[x, -0.52, z]}>
          <capsuleGeometry args={[0.055, 0.3, 10, 18]} />
          <M c={face} r={0.45} />
        </mesh>
        <Ball p={[x + 0.02, -0.72, z]} r={0.06} c="#8a7f72" s={[1.1, 0.6, 1]} />
      </group>
    ))}
  </group>
);

/* Lá mềm: phiến bầu dẹt + gân giữa */
const Leaf: React.FC<{ p: V3; s?: number; rot?: V3; c?: string }> = ({ p, s = 1, rot = [0, 0, 0], c = '#1f7a3d' }) => (
  <group position={p} scale={s} rotation={rot}>
    <mesh scale={[1.7, 0.28, 0.85]}>
      <sphereGeometry args={[0.22, 36, 24]} />
      <M c={c} e={0.32} r={0.7} />
    </mesh>
    <Rod a={[-0.34, 0.01, 0]} b={[0.36, 0.01, 0]} r={0.012} c="#a5d6a7" />
  </group>
);

/* Đĩa petri thủy tinh: đáy bầu + vành torus + môi trường thạch */
const Petri: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Ball p={[0, -0.02, 0]} r={0.88} c="#eef6ee" o={0.5} s={[1, 0.16, 1]} />
    <Ball p={[0, 0.03, 0]} r={0.8} c="#e8f3d8" o={0.85} s={[1, 0.1, 1]} />
    <mesh position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.88, 0.045, 14, 64]} />
      <M c="#cfe8ef" o={0.65} r={0.25} />
    </mesh>
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage }) => (
  <group>
    {/* Nhân bản vô tính */}
    <Damp s={stage === 0 ? 1 : 0}>
      <Sheep p={[-3.0, 1.3, 0]} s={0.75} face="#f3e2d0" />
      <Tag show={stage === 0} p={[-3.0, 2.15, 0]} tone="slate">Cừu A · mặt trắng (cho nhân)</Tag>
      <Sheep p={[-3.0, -1.3, 0]} s={0.75} face="#2b2b30" />
      <Tag show={stage === 0} p={[-3.0, -0.45, 0]} tone="slate">Cừu B · mặt đen (cho trứng)</Tag>
      <Part id="donor">
        <Ball p={[-1.6, 1.0, 0]} r={0.35} c="#f472b6" o={0.6} />
        <Ball p={[-1.6, 1.0, 0]} r={0.14} c="#7c3aed" />
      </Part>
      <Part id="egg">
        <Ball p={[-1.6, -1.0, 0]} r={0.42} c="#fde68a" o={0.75} />
        <Bob amp={0.05}><Ball p={[-1.35, -0.6, 0.3]} r={0.08} c="#475569" /></Bob>
      </Part>
      <Arrow a={[-1.4, 0.7, 0]} b={[-0.55, 0.05, 0]} c="#c084fc" />
      <Arrow a={[-1.2, -0.85, 0]} b={[-0.55, -0.15, 0]} c="#fde68a" />
      <Part id="embryo">
        <group position={[0.1, 0, 0]}>
          {[[0, 0.12, 0], [0.12, -0.08, 0], [-0.12, -0.08, 0], [0, 0, 0.12]].map((p, i) => (
            <Ball key={i} p={p as V3} r={0.14} c="#fb923c" />
          ))}
          <Ball r={0.35} c="#fed7aa" o={0.3} />
        </group>
      </Part>
      <Arrow a={[0.55, 0, 0]} b={[1.4, 0, 0]} c="#fb923c" />
      <Sheep p={[2.0, -0.95, 0]} s={0.75} face="#2b2b30" c="#e9e2d4" />
      <Tag show={stage === 0} p={[2.0, -1.85, 0]} tone="slate">Cừu C · mặt đen (mang thai hộ)</Tag>
      <Arrow a={[2.4, -0.2, 0]} b={[2.8, 0.55, 0]} c="#e2e8f0" />
      <Part id="clone">
        <Bob amp={0.05}><Sheep p={[3.1, 1.2, 0]} s={0.68} face="#f3e2d0" /></Bob>
      </Part>
      <Tag show={stage === 0} p={[3.1, 0.45, 0]} tone="emerald">Dolly · mặt trắng giống cừu A</Tag>
    </Damp>

    {/* Tế bào gốc */}
    <Damp s={stage === 1 ? 1 : 0}>
      <Part id="stem">
        <Bob amp={0.08}>
          <Ball r={0.65} c="#22d3ee" o={0.6} />
          <Ball r={0.25} c="#0e7490" />
        </Bob>
      </Part>
      {([[-2.4, 1.2, 0], [2.4, 1.2, 0], [-2.4, -1.3, 0], [2.4, -1.3, 0]] as V3[]).map((p, i) => (
        <Arrow key={i} a={[p[0] * 0.3, p[1] * 0.3, 0]} b={[p[0] * 0.72, p[1] * 0.72, 0]} c="#67e8f9" />
      ))}
      <Part id="neuron">
        <group position={[-2.6, 1.3, 0]}>
          <Ball r={0.25} c="#a78bfa" />
          <Tube pts={[[0.2, 0, 0], [0.6, 0.1, 0], [1.0, -0.05, 0]]} r={0.04} c="#a78bfa" />
          {[0.8, 2.2, 3.6, 5.0].map(a => <Rod key={a} a={[0, 0, 0]} b={[Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0]} r={0.025} c="#c4b5fd" />)}
        </group>
      </Part>
      <Part id="blood">
        <group position={[2.5, 1.3, 0]}>
          {[[0, 0, 0], [0.4, 0.15, 0.1], [0.15, -0.35, -0.1]].map((p, i) => (
            <mesh key={i} position={p as V3} rotation={[0.4 * i, 0.8, 0]}>
              <torusGeometry args={[0.16, 0.08, 10, 20]} />
              <M c="#ef4444" />
            </mesh>
          ))}
        </group>
      </Part>
      <Part id="muscle">
        <group position={[-2.6, -1.3, 0]}>
          {[-0.2, 0, 0.2].map(y => <Ball key={y} p={[0, y, 0]} r={0.16} c="#fb7185" s={[3.2, 0.9, 0.9]} />)}
        </group>
      </Part>
      <Part id="pancreas">
        <group position={[2.6, -1.3, 0]}>
          {[[0, 0, 0], [0.3, 0.1, 0], [-0.25, 0.15, 0.1], [0.05, -0.28, 0]].map((p, i) => <Ball key={i} p={p as V3} r={0.17} c="#fbbf24" />)}
        </group>
      </Part>
    </Damp>

    {/* Nuôi cấy mô thực vật: đĩa mẫu lá → đĩa mô sẹo → lọ cây con (I9) */}
    <Damp s={stage === 2 ? 1 : 0}>
      <Part id="medium">
        <Petri p={[-2.4, -0.85, 0]} />
        <Petri p={[0, -0.85, 0]} />
      </Part>
      <Part id="explant">
        <Leaf p={[-2.55, -0.68, 0.1]} s={0.95} rot={[0.15, 0.4, 0.1]} />
        <Leaf p={[-2.15, -0.66, -0.18]} s={0.7} rot={[-0.1, -0.7, -0.05]} c="#43a05c" />
        <Leaf p={[-2.35, -0.6, 0.32]} s={0.55} rot={[0.3, 1.4, 0.2]} c="#278a52" />
        <Ball p={[-2.7, -0.64, -0.3]} r={0.11} c="#a5d6a7" s={[1.3, 0.5, 1]} />
        <Ball p={[-2.05, -0.64, 0.28]} r={0.09} c="#c5e1a5" s={[1.2, 0.5, 1]} />
      </Part>
      <Part id="callus">
        <group position={[0, -0.68, 0]}>
          {[[0, 0.08, 0], [0.24, 0.05, 0.12], [-0.23, 0.05, -0.1], [0.08, 0.22, -0.14], [-0.12, 0.2, 0.16], [0.3, 0.02, -0.18], [-0.32, 0.02, 0.14], [0.02, 0.34, 0.02]].map((q, i) => (
            <Ball key={i} p={q as V3} r={0.2} c={i % 2 ? '#d9e29a' : '#c9d686'} />
          ))}
        </group>
      </Part>
      <Part id="plantlet">
        <group position={[2.4, -0.9, 0]}>
          {/* Lọ thủy tinh + dung dịch */}
          <mesh position={[0, 0.42, 0]}>
            <capsuleGeometry args={[0.62, 0.55, 18, 40]} />
            <M c="#bcdce8" o={0.18} r={0.2} />
          </mesh>
          <Ball p={[0, 0.12, 0]} r={0.58} c="#cfe8d8" o={0.55} s={[1, 0.42, 1]} />
          <mesh position={[0, 0.98, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.44, 0.05, 14, 48]} />
            <M c="#cfe8ef" o={0.7} r={0.25} />
          </mesh>
          {/* Rễ trắng phân nhánh trong dung dịch */}
          {[-0.35, -0.15, 0.05, 0.25].map((a, i) => (
            <Tube key={i} pts={[[0, 0.42, 0], [a * 0.7, 0.2, (i % 2 ? 0.12 : -0.1)], [a, 0.02, (i % 2 ? 0.18 : -0.14)]]} r={0.018} c="#fbf7ee" seg={20} />
          ))}
          {/* Thân + lá rõ */}
          <Tube pts={[[0, 0.4, 0], [0.03, 0.95, 0], [0, 1.5, 0]]} r={0.035} c="#278a52" seg={24} />
          <Leaf p={[0.3, 1.05, 0]} s={0.85} rot={[0, 0, 0.5]} />
          <Leaf p={[-0.3, 1.25, 0.05]} s={0.9} rot={[0, 0.4, -0.45]} c="#66bb6a" />
          <Leaf p={[0.26, 1.48, -0.05]} s={0.75} rot={[0, -0.3, 0.75]} c="#43a05c" />
          <Leaf p={[-0.2, 1.66, 0]} s={0.65} rot={[0, 0.2, -0.7]} />
          <Ball p={[0, 1.78, 0]} r={0.07} c="#a5d6a7" s={[0.8, 1.3, 0.8]} />
        </group>
      </Part>
      <Arrow a={[-1.5, -0.25, 0]} b={[-0.85, -0.25, 0]} c="#86efac" />
      <Arrow a={[0.85, -0.25, 0]} b={[1.5, -0.25, 0]} c="#86efac" />
    </Damp>

    <Label id="donor" p={[-1.6, 1.6, 0]} />
    <Label id="egg" p={[-1.6, -1.65, 0]} />
    <Label id="embryo" p={[0.1, 0.65, 0]} />
    <Label id="clone" p={[3.1, 2.0, 0]} />
    <Label id="stem" p={[0, 0.95, 0]} />
    <Label id="neuron" p={[-2.6, 2.0, 0]} />
    <Label id="blood" p={[2.6, 2.0, 0]} />
    <Label id="muscle" p={[-2.6, -1.85, 0]} />
    <Label id="pancreas" p={[2.6, -1.9, 0]} />
    <Label id="explant" p={[-2.4, 0.15, 0]} anchor={[-2.45, -0.62, 0.1]} />
    <Label id="callus" p={[0, 0.3, 0]} anchor={[0, -0.35, 0]} />
    <Label id="plantlet" p={[2.4, 1.25, 0]} anchor={[2.45, 0.65, 0]} />
    <Label id="medium" p={[-1.2, -1.5, 0]} anchor={[-1.6, -0.95, 0]} />
  </group>
);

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
  camera: [0, 0.4, 8],
  autoRotate: false,
  stageInterval: 5000,
};
export default def;
