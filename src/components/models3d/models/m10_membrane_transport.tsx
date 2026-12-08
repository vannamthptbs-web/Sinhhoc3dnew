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
const COLS = 19, ROWS = 5;
const X0 = -4.5, DX = 0.5, Z0 = -1.25, DZ = 0.58;
/** Vị trí protein (x, z) – chừa lỗ trong lớp kép */
const PROT = {
  glyco: [-3.15, 0.82] as const,
  channel: [-1.9, 0.84] as const,
  aqua: [-0.6, 0.82] as const,
  carrier: [0.7, 0.84] as const,
  pump: [2.05, 0.82] as const,
};
const ease = (u: number) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const rand = (i: number, j: number) => {
  const x = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Lớp kép: đầu cầu trầm lệch lưới + 2 đuôi sợi kị nước GỢN SÓNG (1 đuôi gập kink cis) hướng vào giữa */
const Bilayer: React.FC = () => {
  const items = useMemo(() => {
    const out: { p: V3; flip: boolean; w: number; w2: number; r: number }[] = [];
    const holes = Object.values(PROT);
    for (let i = 0; i < COLS; i++)
      for (let j = 0; j < ROWS; j++) {
        const x = X0 + i * DX + (j % 2) * 0.13, z = Z0 + j * DZ;
        if (holes.some(([hx, hz]) => Math.hypot(x - hx, z - hz) < 0.6)) continue;
        const jx = (rand(i * 3, j) - 0.5) * 0.13, jz = (rand(j * 7, i) - 0.5) * 0.12;
        out.push({ p: [x + jx, 0.74 + (rand(i, j * 5) - 0.5) * 0.07, z + jz], flip: false, w: rand(i, j) - 0.5, w2: rand(j + 4, i) - 0.5, r: 0.175 + rand(i + 8, j) * 0.035 });
        out.push({ p: [x - jx, -0.74 - (rand(j, i * 5) - 0.5) * 0.07, z - jz], flip: true, w: rand(j, i + 9) - 0.5, w2: rand(i + 2, j + 6) - 0.5, r: 0.175 + rand(j + 8, i) * 0.035 });
      }
    return out;
  }, []);
  const tail = (side: number, w: number, w2: number, kink: boolean): V3[] => {
    const pts: V3[] = [];
    for (let k = 0; k <= 5; k++) {
      const t = k / 5;
      const wave = Math.sin(t * 5.2 + w * 9) * 0.045 * t + w2 * 0.09 * t;
      const bend = kink ? Math.max(0, t - 0.45) * 0.34 * (w >= 0 ? 1 : -1) : 0;
      pts.push([side * 0.07 + wave + bend, -0.13 - t * 0.56, Math.cos(t * 4.4 + w2 * 8) * 0.035 * t]);
    }
    return pts;
  };
  return (
    <>
      {items.map((it, k) => (
        <group key={k} position={it.p} rotation={[it.flip ? Math.PI : 0, it.w * 1.2, it.w * 0.16]}>
          <Ball r={it.r} c={k % 5 ? '#c97e6d' : '#bd7261'} seg={22} s={[1, 0.94, 1]} />
          <Ball p={[0.05, 0.1, 0.09]} r={it.r * 0.42} c="#d99a86" seg={14} />
          <Tube pts={tail(-1, it.w, it.w2, false)} r={0.029} c="#b3a58c" seg={28} />
          <Tube pts={tail(1, it.w2, it.w, true)} r={0.029} c="#a2947a" seg={28} />
        </group>
      ))}
    </>
  );
};

/** Protein kênh: 6 xoắn alpha THẬT (sợi xoắn quanh trục riêng) quấn quanh lỗ rộng, vòng lặp miệng trên/dưới */
const helixPts = (a0: number, rad: number, y0: number, y1: number, twist: number, r1?: number): V3[] =>
  Array.from({ length: 26 }, (_, k) => {
    const t = k / 25, y = y0 + (y1 - y0) * t, a = a0 + twist * t;
    const rr = rad + ((r1 ?? rad) - rad) * t;
    return [Math.cos(a) * rr, y, Math.sin(a) * rr] as V3;
  });
const Channel: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <group position={[x, 0, z]}>
    {Array.from({ length: 6 }).map((_, i) => (
      <Tube key={i} pts={helixPts((i / 6) * Math.PI * 2 + 0.3, 0.32, -1.02, 1.02, 1.15)} r={0.14} c={i % 2 ? '#a84878' : '#bc5888'} seg={72} />
    ))}
    {[1.04, -1.04].map((y, i) => (
      <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.32, 0.065, 16, 44]} /><M c="#8f3a66" r={0.55} />
      </mesh>
    ))}
    <mesh>
      <cylinderGeometry args={[0.2, 0.2, 1.95, 28, 1, true]} />
      <M c="#4e1e36" o={0.32} side={THREE.DoubleSide} />
    </mesh>
  </group>
);

/** Aquaporin: 6 xoắn alpha hai nửa hội tụ eo hẹp giữa (nước qua một hàng), miệng loe rộng */
const Aquaporin: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <group position={[x, 0, z]}>
    {Array.from({ length: 6 }).map((_, i) => {
      const a = (i / 6) * Math.PI * 2 + 0.2;
      return (
        <group key={i}>
          <Tube pts={helixPts(a, 0.34, 1.02, 0.06, 0.85, 0.17)} r={0.125} c={i % 2 ? '#257284' : '#2f8a9c'} seg={56} />
          <Tube pts={helixPts(a + 0.5, 0.17, -0.06, -1.02, 0.85, 0.34)} r={0.125} c={i % 2 ? '#2f8a9c' : '#257284'} seg={56} />
        </group>
      );
    })}
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.16, 0.055, 14, 36]} /><M c="#1c5a6a" r={0.55} />
    </mesh>
    {[1.04, -1.04].map((y, i) => (
      <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.34, 0.055, 14, 40]} /><M c="#1c5a6a" r={0.55} />
      </mesh>
    ))}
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
        <Ball p={[-0.2, 0.1, 0]} r={0.42} c="#cf743c" s={[0.85, 2.45, 0.95]} />
        <Ball p={[-0.28, 0.92, 0.1]} r={0.2} c="#c96a32" />
        {[-0.34, -0.18, -0.02].map((hx, i) => (
          <Tube key={i} pts={helixPts(0, 0, -0.85, 0.95, 0).map((q, k) => [hx + Math.sin(k * 0.85 + i * 2) * 0.045, q[1], 0.3 - Math.abs(hx + 0.18) * 0.55] as V3)} r={0.055} c="#b85f2e" seg={64} />
        ))}
      </group>
      <group ref={r} position={[0.05, 0, 0]}>
        <Ball p={[0.2, -0.1, 0]} r={0.42} c="#d98247" s={[0.85, 2.45, 0.95]} />
        <Ball p={[0.28, -0.92, 0.1]} r={0.2} c="#cf743c" />
        {[0.02, 0.18, 0.34].map((hx, i) => (
          <Tube key={i} pts={helixPts(0, 0, -0.95, 0.85, 0).map((q, k) => [hx + Math.sin(k * 0.85 + i * 2 + 1) * 0.045, q[1], 0.3 - Math.abs(hx - 0.18) * 0.55] as V3)} r={0.055} c="#c96a32" seg={64} />
        ))}
      </group>
      <Ball p={[0, 0.05, 0.36]} r={0.13} c="#e0bc4a" />
    </group>
  );
};

/** Bơm Na–K: bó xoắn xuyên màng bất đối xứng, đầu lớn phía ngoài, miền tế bào chất + túi gắn ATP phía trong */
const Pump: React.FC<{ x: number; z: number }> = ({ x, z }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.z = Math.sin(clock.getElapsedTime() * 1.1) * 0.045;
  });
  const helices: { p: V3; len: number; r: number; c: string; tilt: number }[] = [
    { p: [-0.3, 0.05, 0.05], len: 1.55, r: 0.17, c: '#b83f36', tilt: 0.1 },
    { p: [-0.08, 0.18, 0.24], len: 1.8, r: 0.19, c: '#c4453c', tilt: -0.06 },
    { p: [0.2, 0.1, 0.12], len: 1.65, r: 0.18, c: '#a83630', tilt: 0.14 },
    { p: [0.34, -0.12, -0.14], len: 1.35, r: 0.16, c: '#c9554a', tilt: -0.18 },
    { p: [-0.02, -0.05, -0.26], len: 1.5, r: 0.17, c: '#b03a32', tilt: 0.05 },
    { p: [-0.36, -0.28, -0.16], len: 1.1, r: 0.15, c: '#cf5a4e', tilt: 0.22 },
  ];
  return (
    <group position={[x, 0, z]}>
      <group ref={ref}>
        {helices.map((h, i) => (
          <group key={i} position={h.p} rotation={[h.tilt * 0.6, 0, h.tilt]}>
            <Caps len={h.len} r={h.r} c={h.c} />
          </group>
        ))}
        {/* Đầu ngoài lớn + vòng lặp */}
        <Ball p={[0.18, 0.98, 0.16]} r={0.3} c="#a83630" s={[1.15, 0.85, 1]} />
        <Tube pts={[[-0.3, 0.85, 0.2], [-0.05, 1.18, 0.3], [0.3, 1.05, 0.24]]} r={0.07} c="#c9554a" seg={32} />
        {/* Miền tế bào chất (gắn ATP) nhô xuống trong, túi ATP lõm tối */}
        <Ball p={[-0.3, -0.95, 0.2]} r={0.32} c="#cf5a4e" s={[1.2, 0.9, 1]} />
        <Ball p={[-0.52, -1.08, 0.34]} r={0.19} c="#5e1a16" s={[1, 0.85, 0.6]} />
        <Ball p={[0.28, -0.82, 0.3]} r={0.2} c="#b83f36" />
        {/* Hốc ion giữa bó xoắn */}
        <Ball p={[0.02, 0.42, 0.42]} r={0.15} c="#6e201c" s={[1, 1.3, 0.55]} />
      </group>
    </group>
  );
};

/** Nhập bào: màng LÕM VÀO bao vật → thắt cổ túi → bóng tách vào tế bào chất */
const Endocytosis: React.FC<{ x: number }> = ({ x }) => {
  const cup = useRef<THREE.Group>(null);
  const cargo = useRef<THREE.Group>(null);
  const neck = useRef<THREE.Mesh>(null);
  const start = useRef<number | null>(null);
  useFrame(({ clock }) => {
    const now = clock.getElapsedTime();
    if (start.current === null) start.current = now;
    const t = ((now - start.current) % 7) / 7;
    if (!cup.current || !cargo.current) return;
    if (neck.current) {
      const nk = t < 0.28 ? 1 : t < 0.58 ? 1 - ease((t - 0.28) / 0.3) * 0.62 : 0.38;
      neck.current.scale.set(nk, nk, 1);
    }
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
        <mesh ref={neck} position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.46, 0.07, 16, 44]} /><M c="#6a5fb4" />
        </mesh>
        {Array.from({ length: 30 }, (_, i) => {
          const a = (i / 30) * Math.PI * 2, ph = 0.35 + (i % 5) * 0.3;
          return <Ball key={`h${i}`} p={[Math.cos(a) * Math.sin(ph) * 0.52, -Math.cos(ph) * 0.52 + 0.1, Math.sin(a) * Math.sin(ph) * 0.52]} r={0.055} c="#c97e6d" seg={12} />;
        })}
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
        {Array.from({ length: 34 }, (_, i) => {
          const yy = 1 - (i / 33) * 2, rr = Math.sqrt(Math.max(0, 1 - yy * yy)), a = i * 2.39996;
          return <Ball key={i} p={[Math.cos(a) * rr * 0.47, yy * 0.47, Math.sin(a) * rr * 0.47]} r={0.055} c="#c97e6d" seg={12} />;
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
        <Ball p={[-0.5, 0.1, 0]} r={0.16} c="#6a5fb4" s={[1.15, 0.95, 0.45]} />
        <Ball p={[-0.34, -0.06, 0]} r={0.125} c="#7a6fc4" s={[1, 1, 0.45]} />
        <Ball p={[-0.08, 0.02, 0]} r={0.14} c="#b85f8a" s={[1, 0.92, 0.75]} />
        <Ball p={[-0.08, 0.16, 0.06]} r={0.055} c="#c46a5a" seg={12} />
        {[0.18, 0.42].map((px, i) => (
          <group key={i}>
            <Ball p={[px, i ? -0.02 : 0.05, 0]} r={0.12} c="#c9930a" />
            <Ball p={[px + 0.07, 0.12, 0.05]} r={0.06} c="#c46a5a" seg={12} />
            <Ball p={[px - 0.05, -0.12, 0.04]} r={0.055} c="#c46a5a" seg={12} />
          </group>
        ))}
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
          <group key={i} position={p as V3} rotation={[0, i * 1.3, p[1] > 0 ? 0 : Math.PI]}>
            <Ball p={[0, 0.3, 0]} r={0.08} c="#d9b23a" seg={14} />
            {[0.16, 0.02, -0.12].map((yy, k) => (
              <Ball key={k} p={[(k % 2 ? 0.045 : -0.045), yy, 0]} r={0.105} c="#c9a227" s={[1, 1.25, 0.55]} seg={18} />
            ))}
            <Tube pts={[[0, -0.2, 0], [0.09, -0.34, 0.02], [-0.03, -0.46, 0], [0.06, -0.58, -0.02]]} r={0.04} c="#b8911f" seg={28} />
          </group>
        ))}
      </Part>
      <Part id="glycoprotein">
        <group position={[gpX, 0, gpZ]}>
          <group rotation={[0.06, 0, 0.08]}><Caps p={[-0.14, 0, 0]} len={1.5} r={0.2} c="#548a3c" /></group>
          <group rotation={[-0.05, 0, -0.1]}><Caps p={[0.15, 0.08, 0.06]} len={1.65} r={0.19} c="#5d9440" /></group>
          <Ball p={[0, 0.98, 0.05]} r={0.24} c="#4c7f36" s={[1.1, 0.85, 1]} />
          {([[0, 1.15, 0.05], [0.16, 1.42, 0.1], [-0.02, 1.68, 0.05], [0.2, 1.9, 0.12]] as V3[]).map((p, i) => (
            <Ball key={`g${i}`} p={p} r={0.095 - i * 0.008} c={i % 2 ? '#9cc473' : '#7fae56'} seg={16} />
          ))}
          {([[0.16, 1.42, 0.1], [-0.18, 1.58, 0.14], [-0.38, 1.66, 0.1]] as V3[]).map((p, i) => (
            <Ball key={`h${i}`} p={p} r={0.085 - i * 0.008} c={i % 2 ? '#7fae56' : '#9cc473'} seg={16} />
          ))}
          <Tube pts={[[0, 1.1, 0.05], [0.16, 1.42, 0.1], [-0.02, 1.68, 0.05], [0.2, 1.9, 0.12]]} r={0.032} c="#6da544" seg={40} />
          <Tube pts={[[0.16, 1.42, 0.1], [-0.18, 1.58, 0.14], [-0.38, 1.66, 0.1]]} r={0.03} c="#6da544" seg={24} />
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
        <Flow path={[[chX, 2.05, chZ + 0.12], [chX, 0.8, chZ + 0.12], [chX, -0.8, chZ + 0.12], [chX, -2.05, chZ + 0.12]]} n={6} c="#c45a8c" r={0.105} speed={0.42} />
        <Flow path={[[aqX, 2.05, aqZ + 0.1], [aqX, 0.8, aqZ + 0.1], [aqX, -0.8, aqZ + 0.1], [aqX, -2.05, aqZ + 0.1]]} n={9} c="#2f7fbf" r={0.075} speed={0.75} />
        <Flow path={[[caX, 2.05, caZ + 0.34], [caX, 0.35, caZ + 0.34], [caX, -0.35, caZ + 0.34], [caX, -2.05, caZ + 0.34]]} n={3} c="#e8c85a" r={0.09} speed={0.24} />
       </Damp>
      </Part>

      {/* Bơm: kho Na⁺ ngoài nhiều, K⁺ trong nhiều; dòng 3 Na⁺ ra / 2 K⁺ vào */}
      <Damp exact {...about([2.6, 0, 0.7], 3)}>
        {naOut.map((p, i) => <Ball key={`na${i}`} p={p} r={0.08} c="#d97a3f" seg={16} />)}
        {kIn.map((p, i) => <Ball key={`k${i}`} p={p} r={0.08} c="#8d6fc4" seg={16} />)}
        {[[1.15, -1.7, -0.3], [1.5, -2.0, 0.2]].map((p, i) => <Ball key={`naIn${i}`} p={p as V3} r={0.08} c="#d97a3f" seg={16} />)}
        {[[3.0, 2.35, 0.2]].map((p, i) => <Ball key={`kOut${i}`} p={p as V3} r={0.08} c="#8d6fc4" seg={16} />)}
        <group>
          <Flow path={[[puX - 0.36, -2.05, puZ + 0.6], [puX - 0.36, -0.6, puZ + 0.6], [puX - 0.36, 0.6, puZ + 0.6], [puX - 0.36, 2.05, puZ + 0.6]]} n={3} c="#d97a3f" r={0.115} speed={0.3} />
          <Flow path={[[puX + 0.38, 2.05, puZ + 0.6], [puX + 0.38, 0.6, puZ + 0.6], [puX + 0.38, -0.6, puZ + 0.6], [puX + 0.38, -2.05, puZ + 0.6]]} n={2} c="#8d6fc4" r={0.115} speed={0.3} offset={0.25} />
        </group>
      </Damp>
      <Part id="atp"><Damp exact {...about([0.5, -1.5, 1.2], 3)}><group scale={1.35} position={[puX - 1.12, -1.42, puZ + 0.5]}><AtpSplit x={0} z={0} /></group></Damp></Part>

      <Part id="endo"><Damp exact {...about([-2.62, 0, 1.32], 4)}><Endocytosis x={-2.62} /></Damp></Part>
      <Part id="exo"><Damp exact {...about([3.2, 0, 1.32], 4)}><Exocytosis x={3.2} /></Damp></Part>

      <Tag p={[4.25, 2.3, 0]} tone="sky">Ngoài tế bào · outside</Tag>
      <Tag p={[-3.95, -2.5, 0]} tone="slate">Tế bào chất · cytoplasm</Tag>
      <Tag show={stage === 1} p={[-2.75, 2.6, 0]} tone="amber">Nồng độ cao → thấp · không tốn ATP</Tag>
      <Tag show={stage === 2} p={[chX - 0.35, 2.6, chZ]} tone="rose">Ion qua kênh</Tag>
      <Tag show={stage === 2} p={[aqX + 0.95, 2.6, aqZ]} tone="sky">H₂O qua aquaporin</Tag>
      <Tag show={stage === 3} p={[2.35, 2.75, 0]} tone="rose">Ngược gradient – cần ATP</Tag>
      <Tag show={stage === 3} p={[puX - 1.15, 1.55, puZ]} tone="amber">3 Na⁺ ra ↑</Tag>
      <Tag show={stage === 3} p={[puX - 1.3, -2.55, puZ]} tone="slate">2 K⁺ vào ↓</Tag>
      <Tag show={stage === 4} p={[-2.62, -2.7, 1.32]} tone="slate">Màng lõm vào, thắt cổ túi</Tag>
      <Tag show={stage === 4} p={[3.2, -2.7, 1.32]} tone="emerald">Bóng dung hợp với màng</Tag>

      {/* Nhãn chính giãn xa; phụ onlySelected */}
      <Label id="bilayer" p={[-4.0, 1.9, 1.1]} anchor={[-4.25, 0.8, 0.9]} />
      <Label id="cholesterol" p={[-1.15, -1.75, -0.65]} anchor={[-1.15, -0.45, -0.65]} onlySelected />
      <Label id="glycoprotein" p={[gpX - 0.55, 2.45, gpZ]} anchor={[gpX, 1.8, gpZ]} onlySelected />
      <Label id="channel" p={[chX - 0.1, 2.35, chZ + 0.4]} anchor={[chX, 1.08, chZ]} />
      <Label id="aquaporin" p={[aqX + 0.2, 2.35, aqZ + 0.4]} anchor={[aqX, 1.08, aqZ]} />
      <Label id="carrier" p={[caX + 0.15, 1.9, caZ + 0.3]} anchor={[caX, 0.95, caZ]} onlySelected />
      <Label id="pump" p={[puX + 1.65, 1.15, puZ + 0.3]} anchor={[puX + 0.35, 0.85, puZ]} />
      <Label id="simple" p={[-2.3, -2.7, 0]} anchor={[-2.9, -1.85, 0]} />
      <Label id="ions" p={[chX - 0.55, -2.65, chZ]} anchor={[chX, -1.85, chZ]} />
      <Label id="atp" p={[puX - 2.35, -1.6, puZ + 0.5]} anchor={[puX - 1.75, -1.42, puZ + 0.5]} />
      <Label id="endo" p={[-3.6, 3.05, 1.32]} anchor={[-2.75, 1.9, 1.32]} />
      <Label id="exo" p={[2.95, 3.1, 1.32]} anchor={[3.2, 1.7, 1.32]} />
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
  camera: [0, 1.75, 7.5],
  autoRotate: false,
  timeline: true,
  transitionSec: 4,
  theme: 'daylight',
};
export default def;
