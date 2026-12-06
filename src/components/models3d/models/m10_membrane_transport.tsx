import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ModelDef, Part, Label, M, Ball, Tube, Flow, Tag, Caps, Bob, Damp, stageWeight } from '../engine';

type V3 = [number, number, number];

const parts: ModelDef['parts'] = [
  { id: 'bilayer', nameVi: 'Lớp kép phospholipid', nameEn: 'Phospholipid bilayer', ipa: '/ˌfɒsfəʊˈlɪpɪd ˈbaɪleɪə/', color: '#d98a7a', descVi: 'Đầu ưa nước quay ra ngoài, đuôi kị nước quay vào trong; phospholipid luôn di chuyển → màng linh hoạt (mô hình khảm động).', descEn: 'Hydrophilic heads face out and hydrophobic tails face in; the lipids keep moving (fluid mosaic model).' },
  { id: 'cholesterol', nameVi: 'Cholesterol', nameEn: 'Cholesterol', ipa: '/kəˈlestərɒl/', color: '#c9a227', descVi: 'Chèn giữa lớp kép phospholipid (tế bào động vật) để điều chỉnh độ linh hoạt của màng.', descEn: 'Inserted between phospholipids (animal cells) to adjust membrane fluidity.' },
  { id: 'glycoprotein', nameVi: 'Glycoprotein', nameEn: 'Glycoprotein', ipa: '/ˌɡlaɪkəʊˈprəʊtiːn/', color: '#6da544', descVi: 'Protein màng liên kết chuỗi đường ngắn; tạo đặc điểm nhận diện đặc trưng cho từng loại tế bào.', descEn: 'A membrane protein with short sugar chains; it helps cells recognise each other.' },
  { id: 'channel', nameVi: 'Protein kênh', nameEn: 'Channel protein', ipa: '/ˈtʃænl ˈprəʊtiːn/', color: '#c45a8c', descVi: 'Protein xuyên màng tạo đường ống/lỗ cho từng loại chất đi qua (khuếch tán tăng cường); tính đặc thù cao.', descEn: 'A transmembrane protein forming a pore for specific substances (facilitated diffusion).' },
  { id: 'aquaporin', nameVi: 'Kênh aquaporin', nameEn: 'Aquaporin', ipa: '/ˌækwəˈpɔːrɪn/', color: '#2f8fa3', descVi: 'Kênh chuyên vận chuyển nước với tốc độ khoảng 3 tỉ phân tử nước/giây.', descEn: 'A water channel that moves about 3 billion water molecules per second.' },
  { id: 'carrier', nameVi: 'Protein mang', nameEn: 'Carrier protein', ipa: '/ˈkæriə ˈprəʊtiːn/', color: '#d97a3f', descVi: 'Khi liên kết với chất cần vận chuyển, cấu hình protein mang bị biến đổi để đưa chất qua màng.', descEn: 'It changes shape when it binds a substance and carries it across the membrane.' },
  { id: 'pump', nameVi: 'Bơm Na⁺–K⁺', nameEn: 'Sodium–potassium pump', ipa: '/ˈsəʊdiəm pəˈtæsiəm pʌmp/', color: '#c4453c', descVi: 'Protein dùng năng lượng ATP vận chuyển 3 Na⁺ ra và 2 K⁺ vào tế bào ngược chiều gradient nồng độ (vận chuyển chủ động).', descEn: 'Uses ATP to move 3 Na⁺ out and 2 K⁺ in against their concentration gradients (active transport).' },
  { id: 'simple', nameVi: 'Khuếch tán đơn giản (O₂, CO₂)', nameEn: 'Simple diffusion', ipa: '/ˈsɪmpl dɪˈfjuːʒn/', color: '#c44a5e', stages: [1], descVi: 'Phân tử nhỏ, không phân cực (O₂, CO₂) đi trực tiếp qua lớp kép phospholipid từ nơi nồng độ cao đến nơi nồng độ thấp, không tốn năng lượng.', descEn: 'Small non-polar molecules pass straight through the bilayer from high to low concentration, using no energy.' },
  { id: 'ions', nameVi: 'Ion qua kênh (khuếch tán tăng cường)', nameEn: 'Ions (facilitated diffusion)', ipa: '/ˈaɪənz/', color: '#c45a8c', stages: [2], descVi: 'Ion, chất phân cực không qua được lớp kép phospholipid nên đi qua protein kênh, xuôi gradient; có hiện tượng bão hoà kênh.', descEn: 'Ions cannot cross the bilayer, so they pass through channel proteins down the gradient.' },
  { id: 'atp', nameVi: 'ATP → ADP + Pi', nameEn: 'ATP → ADP + Pi', ipa: '/ˌeɪ tiː ˈpiː/', color: '#c9a227', stages: [3], descVi: 'Vận chuyển chủ động cần năng lượng ATP để bơm chất ngược gradient nồng độ.', descEn: 'Active transport needs ATP to pump substances against the gradient.' },
  { id: 'endo', nameVi: 'Nhập bào (thực bào/ẩm bào)', nameEn: 'Endocytosis', ipa: '/ˌendəʊsaɪˈtəʊsɪs/', color: '#7a6fc4', stages: [4], descVi: 'Màng tế bào lõm vào bao lấy vật cần vận chuyển, thắt cổ túi tạo bóng đi vào tế bào chất; thực bào "ăn" phân tử lớn, ẩm bào lấy chất tan. Tốn năng lượng.', descEn: 'The membrane invaginates around material and pinches off a vesicle into the cell; it uses energy.' },
  { id: 'exo', nameVi: 'Xuất bào', nameEn: 'Exocytosis', ipa: '/ˌeksəʊsaɪˈtəʊsɪs/', color: '#3f9a6e', stages: [4], descVi: 'Bóng vận chuyển dung hợp với màng tế bào, giải phóng chất kích thước lớn ra ngoài (VD protein sữa).', descEn: 'A vesicle fuses with the membrane and releases large substances outside (e.g. milk proteins).' },
];

/**
 * Bài 10 (pilot v4): màng lớp kép lấp đầy khung, đầu ưa nước + 2 đuôi kị nước
 * rõ; kênh (bó xoắn lỗ rộng) / aquaporin (eo hẹp) / protein mang (2 thuỳ đổi
 * hình) / bơm Na–K (khối bất đối xứng + túi ATP) phân biệt bằng hình.
 * Khuếch tán cao→thấp, bơm 3 Na⁺ ra – 2 K⁺ vào kèm ATP→ADP+Pi,
 * nhập bào màng lõm thắt túi, xuất bào dung hợp. Nhãn phụ onlySelected.
 */
const COLS = 17, ROWS = 5;
const X0 = -4.0, DX = 0.5, Z0 = -1.25, DZ = 0.58;
/** Vị trí protein (x, z) – chừa lỗ trong lớp kép */
const PROT = {
  glyco: [-3.15, 0.45] as const,
  channel: [-1.9, 0.5] as const,
  aqua: [-0.6, 0.45] as const,
  carrier: [0.7, 0.5] as const,
  pump: [2.05, 0.45] as const,
};
const ease = (u: number) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const rand = (i: number, j: number) => {
  const x = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Lớp kép: đầu cầu trầm + 2 đuôi sợi kị nước hướng vào giữa, lấp khung */
const Bilayer: React.FC = () => {
  const items = useMemo(() => {
    const out: { p: V3; flip: boolean; w: number }[] = [];
    const holes = Object.values(PROT);
    for (let i = 0; i < COLS; i++)
      for (let j = 0; j < ROWS; j++) {
        const x = X0 + i * DX + (j % 2) * 0.13, z = Z0 + j * DZ;
        if (holes.some(([hx, hz]) => Math.hypot(x - hx, z - hz) < 0.52)) continue;
        out.push({ p: [x, 0.66, z], flip: false, w: rand(i, j) - 0.5 });
        out.push({ p: [x, -0.66, z], flip: true, w: rand(j, i + 9) - 0.5 });
      }
    return out;
  }, []);
  return (
    <>
      {items.map((it, k) => (
        <group key={k} position={it.p} rotation={[it.flip ? Math.PI : 0, 0, it.w * 0.14]}>
          <Ball r={0.185} c={k % 5 ? '#d98a7a' : '#cf7d6b'} seg={22} />
          <Tube pts={[[-0.065, -0.12, 0], [-0.1 + it.w * 0.06, -0.38, 0.02], [-0.06, -0.62, 0]]} r={0.03} c="#b9c2d9" seg={20} />
          <Tube pts={[[0.065, -0.12, 0], [0.1 - it.w * 0.06, -0.38, -0.02], [0.06, -0.62, 0]]} r={0.03} c="#a3aec9" seg={20} />
        </group>
      ))}
    </>
  );
};

/** Protein kênh: bó 6 xoắn alpha quanh lỗ rộng, vành miệng trên/dưới */
const Channel: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <group position={[x, 0, z]}>
    {Array.from({ length: 6 }).map((_, i) => {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      return <Caps key={i} p={[Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3]} len={1.25} r={0.145} c={i % 2 ? '#b04a7c' : '#c45a8c'} />;
    })}
    {[0.88, -0.88].map((y, i) => (
      <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.3, 0.075, 16, 40]} /><M c="#9c3f6c" r={0.55} />
      </mesh>
    ))}
    <mesh>
      <cylinderGeometry args={[0.19, 0.19, 1.7, 28, 1, true]} />
      <M c="#5e2440" o={0.35} side={THREE.DoubleSide} />
    </mesh>
  </group>
);

/** Aquaporin: 5 xoắn nghiêng tạo eo hẹp giữa (nước qua một hàng) */
const Aquaporin: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <group position={[x, 0, z]}>
    {Array.from({ length: 5 }).map((_, i) => {
      const a = (i / 5) * Math.PI * 2;
      const px = Math.cos(a) * 0.26, pz = Math.sin(a) * 0.26;
      return (
        <group key={i}>
          <group position={[px, 0.45, pz]} rotation={[Math.sin(a) * 0.32, 0, -Math.cos(a) * 0.32]}>
            <Caps len={0.62} r={0.13} c={i % 2 ? '#27798c' : '#2f8fa3'} />
          </group>
          <group position={[px, -0.45, pz]} rotation={[-Math.sin(a) * 0.32, 0, Math.cos(a) * 0.32]}>
            <Caps len={0.62} r={0.13} c={i % 2 ? '#2f8fa3' : '#27798c'} />
          </group>
        </group>
      );
    })}
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.17, 0.06, 14, 36]} /><M c="#1f6577" r={0.55} />
    </mesh>
  </group>
);

/** Protein mang: hai thuỳ đổi hình mở/đóng cleft */
const Carrier: React.FC<{ x: number; z: number }> = ({ x, z }) => {
  const l = useRef<THREE.Group>(null);
  const r = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const k = Math.sin(clock.getElapsedTime() * 1.6) * 0.16;
    if (l.current) l.current.rotation.z = k;
    if (r.current) r.current.rotation.z = -k;
  });
  return (
    <group position={[x, 0, z]}>
      <group ref={l} position={[-0.05, 0, 0]}>
        <Ball p={[-0.2, 0.1, 0]} r={0.42} c="#d97a3f" s={[0.85, 2.1, 0.95]} />
        <Ball p={[-0.28, 0.78, 0.1]} r={0.2} c="#c96a32" />
      </group>
      <group ref={r} position={[0.05, 0, 0]}>
        <Ball p={[0.2, -0.1, 0]} r={0.42} c="#e08a4f" s={[0.85, 2.1, 0.95]} />
        <Ball p={[0.28, -0.78, 0.1]} r={0.2} c="#d97a3f" />
      </group>
      <Ball p={[0, 0.05, 0.34]} r={0.13} c="#e8c85a" />
    </group>
  );
};

/** Bơm Na–K: khối bất đối xứng, đầu lớn phía ngoài, túi gắn ATP phía trong */
const Pump: React.FC<{ x: number; z: number }> = ({ x, z }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.z = Math.sin(clock.getElapsedTime() * 1.1) * 0.05;
  });
  return (
    <group position={[x, 0, z]}>
      <group ref={ref}>
        <Ball r={0.5} c="#c4453c" s={[1.05, 1.85, 1.32]} />
        <Ball p={[0.22, 0.72, 0.18]} r={0.3} c="#b03a32" />
        <Ball p={[-0.26, -0.62, 0.22]} r={0.26} c="#d9554c" />
        <Ball p={[0.05, -0.35, 0.46]} r={0.16} c="#6e201c" s={[1, 1, 0.55]} />
        <Ball p={[-0.12, 0.35, 0.44]} r={0.13} c="#e8a09a" />
      </group>
    </group>
  );
};

/** Nhập bào: màng LÕM VÀO bao vật → thắt cổ túi → bóng tách vào tế bào chất */
const Endocytosis: React.FC<{ x: number }> = ({ x }) => {
  const cup = useRef<THREE.Group>(null);
  const cargo = useRef<THREE.Group>(null);
  const start = useRef<number | null>(null);
  useFrame(({ clock }) => {
    const now = clock.getElapsedTime();
    if (start.current === null) start.current = now;
    const t = ((now - start.current) % 7) / 7;
    if (!cup.current || !cargo.current) return;
    if (t < 0.28) {
      const u = ease(t / 0.28);
      cargo.current.position.set(x, 2.0 - u * 0.95, 1.32);
      cup.current.position.set(x, 0.82 - u * 0.32, 1.32);
      cup.current.scale.set(0.45 + u * 0.55, 0.3 + u * 0.7, 0.45 + u * 0.55);
      cup.current.rotation.x = 0;
    } else if (t < 0.58) {
      const u = ease((t - 0.28) / 0.3);
      cargo.current.position.set(x, 1.05 - u * 0.9, 1.32);
      cup.current.position.set(x, 0.5 - u * 0.35, 1.32);
      cup.current.scale.set(1 - u * 0.14, 1, 1 - u * 0.14);
      cup.current.rotation.x = u * Math.PI * 0.94;
    } else {
      const u = ease((t - 0.58) / 0.42);
      cargo.current.position.set(x, 0.15 - u * 1.9, 1.32);
      cup.current.position.set(x, 0.15 - u * 1.9, 1.32);
      cup.current.rotation.x = Math.PI * 0.94;
      const sc = u > 0.82 ? Math.max(0.01, 1 - (u - 0.82) * 5.5) : 1;
      cup.current.scale.setScalar(sc);
      cargo.current.scale.setScalar(sc);
    }
    if (t > 0.985) { cup.current.rotation.x = 0; cargo.current.scale.setScalar(1); }
  });
  return (
    <>
      <group ref={cup} position={[x, 0.82, 1.32]}>
        <mesh rotation={[Math.PI, 0, 0]}>
          <sphereGeometry args={[0.52, 44, 28, 0, Math.PI * 2, 0, Math.PI * 0.68]} />
          <M c="#8d81d4" o={0.7} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.46, 0.055, 16, 44]} /><M c="#7a6fc4" />
        </mesh>
        {Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * Math.PI * 2;
          return <Ball key={i} p={[Math.cos(a) * 0.46, 0.22, Math.sin(a) * 0.46]} r={0.06} c="#d98a7a" seg={14} />;
        })}
      </group>
      <group ref={cargo} position={[x, 2.0, 1.32]}>
        <Ball r={0.28} c="#b8aee0" />
        <Ball p={[0.16, 0.14, 0.1]} r={0.14} c="#cdc4ec" />
        <Ball p={[-0.15, -0.09, 0.12]} r={0.12} c="#9c8fd4" />
        <Ball p={[0.02, -0.2, 0.14]} r={0.1} c="#8d81d4" />
      </group>
    </>
  );
};

/** Xuất bào: bóng tiến tới → dung hợp màng → chất thoát ra ngoài */
const Exocytosis: React.FC<{ x: number }> = ({ x }) => {
  const ves = useRef<THREE.Group>(null);
  const cargo = useRef<THREE.Group>(null);
  const start = useRef<number | null>(null);
  useFrame(({ clock }) => {
    const now = clock.getElapsedTime();
    if (start.current === null) start.current = now;
    const t = ((now - start.current) % 7) / 7;
    if (!ves.current || !cargo.current) return;
    if (t < 0.34) {
      const u = ease(t / 0.34);
      ves.current.position.set(x, -2.0 + u * 1.7, 1.32);
      ves.current.scale.set(1, 1, 1);
      cargo.current.position.set(x, -2.0 + u * 1.7, 1.32);
      cargo.current.scale.setScalar(1);
    } else if (t < 0.62) {
      const u = ease((t - 0.34) / 0.28);
      ves.current.position.set(x, -0.3 + u * 0.64, 1.32);
      ves.current.scale.set(1 + u * 0.8, 1 - u * 0.86, 1 + u * 0.8);
      cargo.current.position.set(x, -0.3 + u * 0.9, 1.32);
    } else {
      const u = ease((t - 0.62) / 0.38);
      ves.current.scale.set(1.8 - u * 0.8, Math.max(0.02, 0.14 - u * 0.12), 1.8 - u * 0.8);
      ves.current.position.set(x, 0.34 + u * 0.42, 1.32);
      cargo.current.position.set(x, 0.6 + u * 1.7, 1.32);
      cargo.current.scale.setScalar(u > 0.8 ? Math.max(0.01, 1 - (u - 0.8) * 5) : 1 + u * 0.5);
    }
  });
  return (
    <>
      <group ref={ves} position={[x, -2.0, 1.32]}>
        <mesh>
          <sphereGeometry args={[0.47, 44, 32]} />
          <M c="#5daa82" o={0.55} side={THREE.DoubleSide} />
        </mesh>
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return <Ball key={i} p={[Math.cos(a) * 0.47, 0, Math.sin(a) * 0.47]} r={0.055} c="#d98a7a" seg={12} />;
        })}
      </group>
      <group ref={cargo} position={[x, -2.0, 1.32]}>
        <Ball r={0.17} c="#e8c85a" />
        <Ball p={[0.19, 0.1, 0.05]} r={0.12} c="#d9a51f" />
        <Ball p={[-0.18, 0.07, -0.04]} r={0.12} c="#c9930a" />
      </group>
    </>
  );
};

/** ATP tách Pi theo nhịp cạnh bơm */
const AtpSplit: React.FC<{ x: number; z: number }> = ({ x, z }) => {
  const pi = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = (clock.getElapsedTime() % 3.4) / 3.4;
    if (!pi.current) return;
    const u = t < 0.45 ? ease(t / 0.45) : 1 - ease((t - 0.45) / 0.55);
    pi.current.position.set(0.62 + u * 0.55, u * 0.42, 0);
    pi.current.scale.setScalar(1 - u * 0.15);
  });
  return (
    <group position={[x, 0, z]}>
      <Bob amp={0.05} speed={2.4}>
        <Ball p={[-0.42, 0.08, 0]} r={0.17} c="#7a6fc4" s={[1.25, 0.85, 0.8]} />
        <Ball p={[-0.1, 0, 0]} r={0.14} c="#c46a96" />
        <Ball p={[0.18, 0.05, 0]} r={0.12} c="#d9a51f" />
        <Ball p={[0.42, -0.02, 0]} r={0.12} c="#d9a51f" />
        <group ref={pi} position={[0.62, 0, 0]}>
          <Ball r={0.12} c="#e8c85a" />
          <Ball p={[0.1, 0.09, 0.04]} r={0.065} c="#c46a5a" />
          <Ball p={[-0.08, 0.1, -0.03]} r={0.06} c="#c46a5a" />
        </group>
      </Bob>
    </group>
  );
};

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const outside = useMemo(() => Array.from({ length: 18 }, (_, i) => [-3.7 + (i % 6) * 0.3, 1.45 + Math.floor(i / 6) * 0.34, -0.75 + (i % 3) * 0.62] as V3), []);
  const naOut = useMemo(() => Array.from({ length: 9 }, (_, i) => [2.85 + (i % 3) * 0.42, 1.5 + Math.floor(i / 3) * 0.34, -0.55 + (i % 3) * 0.55] as V3), []);
  const kIn = useMemo(() => Array.from({ length: 9 }, (_, i) => [2.85 + (i % 3) * 0.42, -1.5 - Math.floor(i / 3) * 0.34, -0.55 + (i % 3) * 0.55] as V3), []);
  const [chX, chZ] = PROT.channel, [aqX, aqZ] = PROT.aqua, [caX, caZ] = PROT.carrier, [puX, puZ] = PROT.pump, [gpX, gpZ] = PROT.glyco;
  // Nhóm theo mốc: scale theo stageWeight quanh tâm nhóm (bù to=c*(1-w)), màng giữ xuyên suốt
  const about = (c: V3, i: number) => { const w = stageWeight(t, i); return { s: w, to: [c[0] * (1 - w), c[1] * (1 - w), c[2] * (1 - w)] as V3 }; };

  return (
    <group rotation={[0.2, 0, 0]}>
      <Part id="bilayer"><Bilayer /></Part>
      <Part id="cholesterol">
        {[[-2.65, 0.18, 0.9], [-1.15, -0.22, -0.65], [0.05, 0.2, 0.95], [1.35, -0.18, -0.6], [3.1, 0.15, 0.7]].map((p, i) => (
          <group key={i} position={p as V3}>
            <Caps len={0.34} r={0.075} c="#c9a227" />
            <Ball p={[0, 0.28, 0]} r={0.085} c="#e0bc3a" />
          </group>
        ))}
      </Part>
      <Part id="glycoprotein">
        <group position={[gpX, 0, gpZ]}>
          <Caps len={1.15} r={0.26} c="#5d9440" />
          <Tube pts={[[0, 0.9, 0], [0.18, 1.2, 0.05], [-0.06, 1.48, 0], [0.22, 1.72, 0.1]]} r={0.052} c="#6da544" seg={52} />
          <Tube pts={[[0.02, 1.25, 0], [-0.3, 1.45, 0.08]]} r={0.045} c="#6da544" seg={24} />
          <Ball p={[0.22, 1.78, 0.1]} r={0.095} c="#a8cc7f" />
          <Ball p={[-0.34, 1.5, 0.08]} r={0.085} c="#a8cc7f" />
          <Ball p={[-0.06, 1.52, 0]} r={0.08} c="#8fbc5f" />
        </group>
      </Part>
      <Part id="channel"><Channel x={chX} z={chZ} /></Part>
      <Part id="aquaporin"><Aquaporin x={aqX} z={aqZ} /></Part>
      <Part id="carrier"><Carrier x={caX} z={caZ} /></Part>
      <Part id="pump"><Pump x={puX} z={puZ} /></Part>

      {/* Khuếch tán đơn giản: cao (ngoài, nhiều) → thấp (trong, ít) */}
      <Part id="simple">
       <Damp exact {...about([-3, 0, 0], 1)}>
        {outside.map((p, i) => <Ball key={i} p={p} r={0.095} c="#c44a5e" seg={18} />)}
        {[[-3.2, -1.7, 0.3], [-2.65, -2.0, -0.3]].map((p, i) => <Ball key={`in${i}`} p={p as V3} r={0.095} c="#c44a5e" seg={18} />)}
        <Flow path={[[-3.05, 1.9, 0.1], [-3.1, 0.5, 0.15], [-3.0, -0.5, 0.1], [-3.15, -2.0, 0.2]]} n={6} c="#c44a5e" r={0.1} speed={0.4} />
        <Flow path={[[-3.35, 2.05, -0.45], [-3.3, 0.4, -0.35], [-3.4, -0.6, -0.45], [-3.3, -2.1, -0.35]]} n={5} c="#a83a4c" r={0.1} speed={0.36} offset={0.3} />
        <Flow path={[[-2.55, 1.95, 0.55], [-2.5, 0.4, 0.55], [-2.6, -0.6, 0.55], [-2.5, -2.0, 0.55]]} n={5} c="#c44a5e" r={0.1} speed={0.46} offset={0.6} />
       </Damp>
      </Part>
      {/* Khuếch tán tăng cường qua kênh / aquaporin / protein mang */}
      <Part id="ions">
       <Damp exact {...about([-0.6, 0, 1], 2)}>
        <Flow path={[[chX, 2.05, chZ + 0.55], [chX, 0.8, chZ + 0.55], [chX, -0.8, chZ + 0.55], [chX, -2.05, chZ + 0.55]]} n={6} c="#c45a8c" r={0.105} speed={0.42} />
        <Flow path={[[aqX, 2.05, aqZ + 0.55], [aqX, 0.8, aqZ + 0.55], [aqX, -0.8, aqZ + 0.55], [aqX, -2.05, aqZ + 0.55]]} n={9} c="#2f7fbf" r={0.075} speed={0.75} />
        <Flow path={[[caX, 2.05, caZ + 0.42], [caX, 0.35, caZ + 0.42], [caX, -0.35, caZ + 0.42], [caX, -2.05, caZ + 0.42]]} n={3} c="#e8c85a" r={0.09} speed={0.24} />
       </Damp>
      </Part>

      {/* Bơm: kho Na⁺ ngoài nhiều, K⁺ trong nhiều; dòng 3 Na⁺ ra / 2 K⁺ vào */}
      <Damp exact {...about([2.6, 0, 0.7], 3)}>
        {naOut.map((p, i) => <Ball key={`na${i}`} p={p} r={0.08} c="#d97a3f" seg={16} />)}
        {kIn.map((p, i) => <Ball key={`k${i}`} p={p} r={0.08} c="#8d6fc4" seg={16} />)}
        {[[1.15, -1.7, -0.3], [1.5, -2.0, 0.2]].map((p, i) => <Ball key={`naIn${i}`} p={p as V3} r={0.08} c="#d97a3f" seg={16} />)}
        {[[3.0, 2.35, 0.2]].map((p, i) => <Ball key={`kOut${i}`} p={p as V3} r={0.08} c="#8d6fc4" seg={16} />)}
        <group>
          <Flow path={[[puX - 0.36, -2.05, puZ + 0.98], [puX - 0.36, -0.6, puZ + 0.98], [puX - 0.36, 0.6, puZ + 0.98], [puX - 0.36, 2.05, puZ + 0.98]]} n={3} c="#d97a3f" r={0.115} speed={0.3} />
          <Flow path={[[puX + 0.38, 2.05, puZ + 0.98], [puX + 0.38, 0.6, puZ + 0.98], [puX + 0.38, -0.6, puZ + 0.98], [puX + 0.38, -2.05, puZ + 0.98]]} n={2} c="#8d6fc4" r={0.115} speed={0.3} offset={0.25} />
        </group>
      </Damp>
      <Part id="atp"><Damp exact {...about([0.5, -1.5, 1.2], 3)}><group scale={1.45} position={[puX - 1.55, -1.5, puZ + 0.75]}><AtpSplit x={0} z={0} /></group></Damp></Part>

      <Part id="endo"><Damp exact {...about([-2.62, 0, 1.32], 4)}><Endocytosis x={-2.62} /></Damp></Part>
      <Part id="exo"><Damp exact {...about([3.2, 0, 1.32], 4)}><Exocytosis x={3.2} /></Damp></Part>

      <Tag p={[3.75, 2.15, 0]} tone="sky">Ngoài tế bào · outside</Tag>
      <Tag p={[-3.85, -2.3, 0]} tone="slate">Tế bào chất · cytoplasm</Tag>
      <Tag show={stage === 1} p={[-2.75, 2.6, 0]} tone="amber">Nồng độ cao → thấp · không tốn ATP</Tag>
      <Tag show={stage === 2} p={[chX - 0.35, 2.6, chZ]} tone="rose">Ion qua kênh</Tag>
      <Tag show={stage === 2} p={[aqX + 0.95, 2.6, aqZ]} tone="sky">H₂O qua aquaporin</Tag>
      <Tag show={stage === 3} p={[2.35, 2.75, 0]} tone="rose">Ngược gradient – cần ATP</Tag>
      <Tag show={stage === 3} p={[puX - 1.15, 1.55, puZ]} tone="amber">3 Na⁺ ra ↑</Tag>
      <Tag show={stage === 3} p={[puX - 1.3, -2.55, puZ]} tone="slate">2 K⁺ vào ↓</Tag>
      <Tag show={stage === 4} p={[-2.62, -2.7, 1.32]} tone="slate">Màng lõm vào, thắt cổ túi</Tag>
      <Tag show={stage === 4} p={[3.2, -2.7, 1.32]} tone="emerald">Bóng dung hợp với màng</Tag>

      {/* Nhãn chính giãn xa; phụ onlySelected */}
      <Label id="bilayer" p={[-3.45, 1.7, 1.1]} anchor={[-3.7, 0.7, 0.9]} />
      <Label id="cholesterol" p={[-1.15, -1.75, -0.65]} anchor={[-1.15, -0.45, -0.65]} onlySelected />
      <Label id="glycoprotein" p={[gpX - 0.55, 2.45, gpZ]} anchor={[gpX, 1.8, gpZ]} onlySelected />
      <Label id="channel" p={[chX - 0.05, 2.05, chZ + 0.6]} anchor={[chX, 0.95, chZ]} />
      <Label id="aquaporin" p={[aqX + 0.15, 2.05, aqZ + 0.6]} anchor={[aqX, 0.95, aqZ]} />
      <Label id="carrier" p={[caX + 0.15, 1.9, caZ + 0.3]} anchor={[caX, 0.95, caZ]} onlySelected />
      <Label id="pump" p={[puX + 1.25, 1.75, puZ + 0.4]} anchor={[puX + 0.35, 0.8, puZ]} />
      <Label id="simple" p={[-2.3, -2.7, 0]} anchor={[-2.9, -1.85, 0]} />
      <Label id="ions" p={[chX - 0.55, -2.65, chZ]} anchor={[chX, -1.85, chZ]} />
      <Label id="atp" p={[puX - 2.6, -1.55, puZ + 0.75]} anchor={[puX - 2.05, -1.45, puZ + 0.75]} />
      <Label id="endo" p={[-3.2, 2.8, 1.32]} anchor={[-2.75, 1.9, 1.32]} />
      <Label id="exo" p={[3.2, 2.8, 1.32]} anchor={[3.2, 1.7, 1.32]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'm10_membrane_transport',
  titleVi: 'Màng tế bào và trao đổi chất qua màng',
  titleEn: 'The cell membrane and membrane transport',
  source: 'SGK Sinh học 10 KNTT – Bài 8 (màng tế bào) & Bài 10, tr. 64–70',
  parts,
  stages: [
    { titleVi: 'Cấu trúc màng – mô hình khảm động', titleEn: 'Fluid mosaic model', descVi: 'Lớp kép phospholipid (đầu ưa nước ra ngoài, đuôi kị nước vào trong) xen protein xuyên màng, cholesterol, glycoprotein (Singer & Nicolson, 1972).', descEn: 'A phospholipid bilayer (heads out, tails in) with transmembrane proteins, cholesterol and glycoproteins.' },
    { titleVi: 'Khuếch tán đơn giản', titleEn: 'Simple diffusion', descVi: 'Vận chuyển thụ động: chất đi từ nơi nồng độ cao đến nơi nồng độ thấp qua lớp kép phospholipid, không tốn năng lượng.', descEn: 'Passive transport from high to low concentration directly through the bilayer, without energy.' },
    { titleVi: 'Khuếch tán tăng cường & thẩm thấu', titleEn: 'Facilitated diffusion & osmosis', descVi: 'Ion, chất phân cực đi qua protein kênh hoặc protein mang; nước đi qua kênh aquaporin (thẩm thấu). Vẫn xuôi gradient, không tốn năng lượng.', descEn: 'Ions and polar molecules pass through channel or carrier proteins; water moves through aquaporins (osmosis).' },
    { titleVi: 'Vận chuyển chủ động', titleEn: 'Active transport', descVi: 'Bơm Na⁺–K⁺ dùng ATP đưa 3 Na⁺ ra, 2 K⁺ vào ngược chiều gradient nồng độ (ATP → ADP + Pi).', descEn: 'The Na⁺–K⁺ pump uses ATP to move 3 Na⁺ out and 2 K⁺ in against their gradients.' },
    { titleVi: 'Nhập bào và xuất bào', titleEn: 'Endocytosis and exocytosis', descVi: 'Phân tử lớn được vận chuyển nhờ biến dạng màng: nhập bào màng lõm vào thắt thành bóng, xuất bào bóng dung hợp với màng; đều tốn năng lượng.', descEn: 'Large molecules move by changing the membrane shape: endocytosis pinches off a vesicle, exocytosis fuses one with the membrane.' },
  ],
  Scene,
  camera: [0, 2.2, 8.8],
  autoRotate: false,
  timeline: true,
  transitionSec: 4,
  theme: 'daylight',
};
export default def;
