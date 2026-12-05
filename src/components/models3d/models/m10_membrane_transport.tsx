import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ModelDef, Part, Label, M, Ball, Tube, Flow, Tag, Caps, Bob } from '../engine';

type V3 = [number, number, number];

const parts: ModelDef['parts'] = [
  { id: 'bilayer', nameVi: 'Lớp kép phospholipid', nameEn: 'Phospholipid bilayer', ipa: '/ˌfɒsfəʊˈlɪpɪd ˈbaɪleɪə/', color: '#38bdf8', descVi: 'Đầu ưa nước quay ra ngoài, đuôi kị nước quay vào trong; phospholipid luôn di chuyển → màng linh hoạt (mô hình khảm động).', descEn: 'Hydrophilic heads face out and hydrophobic tails face in; the lipids keep moving (fluid mosaic model).' },
  { id: 'cholesterol', nameVi: 'Cholesterol', nameEn: 'Cholesterol', ipa: '/kəˈlestərɒl/', color: '#facc15', stages: [0], descVi: 'Chèn giữa lớp kép phospholipid (tế bào động vật) để điều chỉnh độ linh hoạt của màng.', descEn: 'Inserted between phospholipids (animal cells) to adjust membrane fluidity.' },
  { id: 'glycoprotein', nameVi: 'Glycoprotein', nameEn: 'Glycoprotein', ipa: '/ˌɡlaɪkəʊˈprəʊtiːn/', color: '#a3e635', stages: [0], descVi: 'Protein màng liên kết chuỗi đường ngắn; tạo đặc điểm nhận diện đặc trưng cho từng loại tế bào.', descEn: 'A membrane protein with short sugar chains; it helps cells recognise each other.' },
  { id: 'channel', nameVi: 'Protein kênh', nameEn: 'Channel protein', ipa: '/ˈtʃænl ˈprəʊtiːn/', color: '#f472b6', descVi: 'Protein xuyên màng tạo đường ống/lỗ cho từng loại chất đi qua (khuếch tán tăng cường); tính đặc thù cao.', descEn: 'A transmembrane protein forming a pore for specific substances (facilitated diffusion).' },
  { id: 'aquaporin', nameVi: 'Kênh aquaporin', nameEn: 'Aquaporin', ipa: '/ˌækwəˈpɔːrɪn/', color: '#22d3ee', stages: [0, 2], descVi: 'Kênh chuyên vận chuyển nước với tốc độ khoảng 3 tỉ phân tử nước/giây.', descEn: 'A water channel that moves about 3 billion water molecules per second.' },
  { id: 'carrier', nameVi: 'Protein mang', nameEn: 'Carrier protein', ipa: '/ˈkæriə ˈprəʊtiːn/', color: '#fb923c', stages: [0, 2], descVi: 'Khi liên kết với chất cần vận chuyển, cấu hình protein mang bị biến đổi để đưa chất qua màng.', descEn: 'It changes shape when it binds a substance and carries it across the membrane.' },
  { id: 'pump', nameVi: 'Bơm Na⁺–K⁺', nameEn: 'Sodium–potassium pump', ipa: '/ˈsəʊdiəm pəˈtæsiəm pʌmp/', color: '#ef4444', descVi: 'Protein dùng năng lượng ATP vận chuyển Na⁺ ra và K⁺ vào tế bào ngược chiều gradient nồng độ (vận chuyển chủ động).', descEn: 'Uses ATP to move Na⁺ out and K⁺ in against their concentration gradients (active transport).' },
  { id: 'simple', nameVi: 'Khuếch tán đơn giản (O₂, CO₂)', nameEn: 'Simple diffusion', ipa: '/ˈsɪmpl dɪˈfjuːʒn/', color: '#fb7185', stages: [1], descVi: 'Phân tử nhỏ, không phân cực (O₂, CO₂, nước) đi trực tiếp qua lớp kép phospholipid từ nơi nồng độ cao đến nơi nồng độ thấp, không tốn năng lượng.', descEn: 'Small non-polar molecules pass straight through the bilayer from high to low concentration, using no energy.' },
  { id: 'ions', nameVi: 'Ion qua kênh (khuếch tán tăng cường)', nameEn: 'Ions (facilitated diffusion)', ipa: '/ˈaɪənz/', color: '#f9a8d4', stages: [2], descVi: 'Ion, chất phân cực không qua được lớp kép phospholipid nên đi qua protein kênh, xuôi gradient; có hiện tượng bão hoà kênh.', descEn: 'Ions cannot cross the bilayer, so they pass through channel proteins down the gradient.' },
  { id: 'atp', nameVi: 'ATP (năng lượng)', nameEn: 'ATP (energy)', ipa: '/ˌeɪ tiː ˈpiː/', color: '#fde047', stages: [3], descVi: 'Vận chuyển chủ động cần năng lượng ATP để bơm chất ngược gradient nồng độ.', descEn: 'Active transport needs ATP to pump substances against the gradient.' },
  { id: 'endo', nameVi: 'Nhập bào (thực bào/ẩm bào)', nameEn: 'Endocytosis', ipa: '/ˌendəʊsaɪˈtəʊsɪs/', color: '#a78bfa', stages: [4], descVi: 'Màng tế bào bao lấy vật cần vận chuyển tạo túi vận chuyển đi vào tế bào chất; thực bào "ăn" phân tử lớn, ẩm bào lấy chất tan. Tốn năng lượng.', descEn: 'The membrane wraps around material to form a vesicle that moves into the cell; it uses energy.' },
  { id: 'exo', nameVi: 'Xuất bào', nameEn: 'Exocytosis', ipa: '/ˌeksəʊsaɪˈtəʊsɪs/', color: '#34d399', stages: [4], descVi: 'Túi vận chuyển liên kết với màng tế bào, giải phóng chất kích thước lớn ra ngoài (VD protein sữa).', descEn: 'A vesicle fuses with the membrane and releases large substances outside (e.g. milk proteins).' },
];

const COLS = 13, ROWS = 4;
const X0 = -3.3, DX = 0.55, Z0 = -0.9, DZ = 0.6;
const HOLES: [number, number][] = [[1, 1], [4, 2], [6, 1], [9, 2], [11, 1]];
const holeX = (i: number, j: number) => X0 + i * DX + (j % 2) * 0.12;
const holeZ = (j: number) => Z0 + j * DZ;
const ease = (u: number) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };

/** Lớp kép pastel: đầu cầu hồng đào, đuôi sợi mềm – bám hình tham chiếu */
const Bilayer: React.FC = () => {
  const items = useMemo(() => {
    const out: { p: V3; flip: boolean }[] = [];
    for (let i = 0; i < COLS; i++)
      for (let j = 0; j < ROWS; j++) {
        if (HOLES.some(([a, b]) => a === i && b === j)) continue;
        const x = X0 + i * DX + (j % 2) * 0.12, z = Z0 + j * DZ;
        out.push({ p: [x, 0.62, z], flip: false });
        out.push({ p: [x, -0.62, z], flip: true });
      }
    return out;
  }, []);
  return (
    <>
      {items.map((it, k) => (
        <group key={k} position={it.p} rotation={[it.flip ? Math.PI : 0, 0, 0]}>
          <Ball r={0.17} c="#fda4af" seg={20} />
          <Tube pts={[[-0.06, -0.1, 0], [-0.09, -0.34, 0.02], [-0.05, -0.56, 0]]} r={0.028} c="#e0e7ff" seg={24} />
          <Tube pts={[[0.06, -0.1, 0], [0.09, -0.34, -0.02], [0.05, -0.56, 0]]} r={0.028} c="#c7d2fe" seg={24} />
        </group>
      ))}
    </>
  );
};

/** Protein xuyên màng dạng bó capsule mềm, lỗ ở giữa */
const ChannelBundle: React.FC<{ x: number; z: number; c: string; c2: string; n?: number; R?: number }> = ({ x, z, c, c2, n = 6, R = 0.24 }) => (
  <group position={[x, 0, z]}>
    {Array.from({ length: n }).map((_, i) => {
      const a = (i / n) * Math.PI * 2;
      return <Caps key={i} p={[Math.cos(a) * R, 0, Math.sin(a) * R]} len={1.15} r={0.13} c={i % 2 ? c2 : c} />;
    })}
    <mesh position={[0, 0.78, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[R, 0.07, 14, 36]} /><M c={c2} o={0.9} />
    </mesh>
    <mesh position={[0, -0.78, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[R, 0.07, 14, 36]} /><M c={c2} o={0.9} />
    </mesh>
  </group>
);

/** Nhập bào: màng LÕM VÀO bao vật -> thắt cổ túi -> tách bóng vào tế bào chất (I4) */
const Endocytosis: React.FC<{ x: number }> = ({ x }) => {
  const cup = useRef<THREE.Group>(null);
  const cargo = useRef<THREE.Group>(null);
  const start = useRef<number | null>(null);
  useFrame(({ clock }) => {
    const now = clock.getElapsedTime();
    if (start.current === null) start.current = now;
    const t = ((now - start.current) % 7) / 7;
    if (!cup.current || !cargo.current) return;
    if (t < 0.28) { // vật tiến tới, màng bắt đầu lõm xuống
      const u = ease(t / 0.28);
      cargo.current.position.set(x, 1.95 - u * 0.95, 0.95);
      cup.current.position.set(x, 0.78 - u * 0.3, 0.95);
      cup.current.scale.set(0.45 + u * 0.55, 0.3 + u * 0.7, 0.45 + u * 0.55);
      cup.current.rotation.x = 0;
    } else if (t < 0.58) { // màng bao khép quanh vật, cổ túi thắt lại
      const u = ease((t - 0.28) / 0.3);
      cargo.current.position.set(x, 1.0 - u * 0.85, 0.95);
      cup.current.position.set(x, 0.48 - u * 0.33, 0.95);
      cup.current.scale.set(1 - u * 0.12, 1, 1 - u * 0.12);
      cup.current.rotation.x = u * Math.PI * 0.94;
    } else { // bóng tách khỏi màng, trôi vào trong rồi mờ dần để lặp
      const u = ease((t - 0.58) / 0.42);
      cargo.current.position.set(x, 0.15 - u * 1.85, 0.95);
      cup.current.position.set(x, 0.15 - u * 1.85, 0.95);
      cup.current.rotation.x = Math.PI * 0.94;
      const sc = u > 0.82 ? Math.max(0.01, 1 - (u - 0.82) * 5.5) : 1;
      cup.current.scale.setScalar(sc);
      cargo.current.scale.setScalar(sc);
    }
    if (t > 0.985) { cup.current.rotation.x = 0; cargo.current.scale.setScalar(1); }
  });
  return (
    <>
      <group ref={cup} position={[x, 0.78, 0.95]}>
        <mesh rotation={[Math.PI, 0, 0]}>
          <sphereGeometry args={[0.5, 40, 26, 0, Math.PI * 2, 0, Math.PI * 0.66]} />
          <M c="#c4b5fd" o={0.72} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.44, 0.05, 14, 40]} /><M c="#a78bfa" />
        </mesh>
      </group>
      <group ref={cargo} position={[x, 1.95, 0.95]}>
        <Ball r={0.27} c="#d8b4fe" />
        <Ball p={[0.15, 0.13, 0.1]} r={0.13} c="#e9d5ff" />
        <Ball p={[-0.14, -0.08, 0.12]} r={0.11} c="#c084fc" />
      </group>
    </>
  );
};

/** Xuất bào: bóng tiến tới -> dung hợp màng -> màng mở ra, chất thoát ra (I4) */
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
      ves.current.position.set(x, -1.95 + u * 1.65, 0.95);
      ves.current.scale.set(1, 1, 1);
      cargo.current.position.set(x, -1.95 + u * 1.65, 0.95);
      cargo.current.scale.setScalar(1);
    } else if (t < 0.62) { // dung hợp: bóng dẹt hoà vào màng, miệng mở dần
      const u = ease((t - 0.34) / 0.28);
      ves.current.position.set(x, -0.3 + u * 0.62, 0.95);
      ves.current.scale.set(1 + u * 0.75, 1 - u * 0.85, 1 + u * 0.75);
      cargo.current.position.set(x, -0.3 + u * 0.85, 0.95);
    } else { // chất thoát ra ngoài, màng phẳng lại
      const u = ease((t - 0.62) / 0.38);
      ves.current.scale.set(1.75 - u * 0.75, Math.max(0.02, 0.15 - u * 0.13), 1.75 - u * 0.75);
      ves.current.position.set(x, 0.32 + u * 0.4, 0.95);
      cargo.current.position.set(x, 0.55 + u * 1.65, 0.95);
      cargo.current.scale.setScalar(u > 0.8 ? Math.max(0.01, 1 - (u - 0.8) * 5) : 1 + u * 0.45);
    }
  });
  return (
    <>
      <group ref={ves} position={[x, -1.95, 0.95]}>
        <mesh>
          <sphereGeometry args={[0.45, 40, 28]} />
          <M c="#6ee7b7" o={0.55} side={THREE.DoubleSide} />
        </mesh>
      </group>
      <group ref={cargo} position={[x, -1.95, 0.95]}>
        <Ball r={0.16} c="#fef08a" />
        <Ball p={[0.18, 0.09, 0.05]} r={0.11} c="#fde047" />
        <Ball p={[-0.17, 0.06, -0.04]} r={0.11} c="#facc15" />
      </group>
    </>
  );
};

const Scene: ModelDef['Scene'] = ({ stage }) => {
  const outside = useMemo(() => Array.from({ length: 16 }, (_, i) => [-3.15 + (i % 4) * 0.32, 1.35 + Math.floor(i / 4) * 0.3, -0.7 + (i % 3) * 0.6] as V3), []);
  const naOut = useMemo(() => Array.from({ length: 9 }, (_, i) => [1.9 + (i % 3) * 0.45, 1.35 + Math.floor(i / 3) * 0.32, -0.6 + (i % 3) * 0.55] as V3), []);
  const kIn = useMemo(() => Array.from({ length: 9 }, (_, i) => [1.9 + (i % 3) * 0.45, -1.35 - Math.floor(i / 3) * 0.32, -0.6 + (i % 3) * 0.55] as V3), []);
  const chX = holeX(4, 2), chZ = holeZ(2);
  const aqX = holeX(6, 1), aqZ = holeZ(1);
  const caX = holeX(9, 2), caZ = holeZ(2);
  const puX = holeX(11, 1), puZ = holeZ(1);
  const gpX = holeX(1, 1), gpZ = holeZ(1);

  return (
    <group rotation={[0.22, 0, 0]}>
      <Part id="bilayer"><Bilayer /></Part>
      <Part id="cholesterol">
        {[[-2.2, 0.15, 0.35], [0.35, -0.2, -0.6], [2.05, 0.2, 0.65]].map((p, i) => (
          <group key={i} position={p as V3}>
            <Caps len={0.3} r={0.07} c="#facc15" />
            <Ball p={[0, 0.26, 0]} r={0.08} c="#fde047" />
          </group>
        ))}
      </Part>
      <Part id="glycoprotein">
        <group position={[gpX, 0, gpZ]}>
          <Caps len={1.1} r={0.3} c="#84cc16" />
          <Tube pts={[[0, 0.85, 0], [0.16, 1.15, 0.05], [-0.05, 1.4, 0], [0.2, 1.6, 0.1]]} r={0.05} c="#a3e635" seg={48} />
          <Ball p={[0.2, 1.66, 0.1]} r={0.09} c="#d9f99d" />
          <Ball p={[-0.16, 1.35, 0]} r={0.08} c="#d9f99d" />
        </group>
      </Part>
      <Part id="channel"><ChannelBundle x={chX} z={chZ} c="#f9a8d4" c2="#f472b6" /></Part>
      <Part id="aquaporin"><ChannelBundle x={aqX} z={aqZ} c="#67e8f9" c2="#22d3ee" n={5} R={0.21} /></Part>
      <Part id="carrier">
        <group position={[caX, 0, caZ]}>
          <Bob amp={0.05} speed={2}>
            <Ball r={0.42} c="#fdba74" s={[1, 1.95, 1]} />
            <Ball p={[0, 0.35, 0.3]} r={0.2} c="#fb923c" />
            <Ball p={[0, -0.4, 0.28]} r={0.18} c="#fb923c" />
            <Ball p={[0, 0.12, 0.42]} r={0.12} c="#fde047" />
          </Bob>
        </group>
      </Part>
      <Part id="pump">
        <group position={[puX, 0, puZ]}>
          <Ball r={0.46} c="#fca5a5" s={[1.1, 1.9, 1.1]} />
          <Ball p={[0.18, 0.45, 0.25]} r={0.22} c="#f87171" />
          <Ball p={[-0.18, -0.5, 0.25]} r={0.2} c="#ef4444" />
          <Ball p={[0, -0.3, 0.45]} r={0.1} c="#fecaca" />
        </group>
      </Part>

      <Part id="simple">
        {outside.map((p, i) => <Ball key={i} p={p} r={0.09} c="#fb7185" seg={16} />)}
        {[[-2.8, -1.65, 0.3], [-2.3, -1.95, -0.3]].map((p, i) => <Ball key={`in${i}`} p={p as V3} r={0.09} c="#fb7185" seg={16} />)}
        <Flow path={[[-2.55, 1.8, 0], [-2.6, 0.5, 0.1], [-2.5, -0.5, 0], [-2.65, -1.95, 0.2]]} n={6} c="#fb7185" r={0.1} speed={0.42} />
        <Flow path={[[-3.05, 2.0, -0.4], [-2.95, 0.4, -0.3], [-3.05, -0.6, -0.4], [-2.95, -2.05, -0.3]]} n={5} c="#f43f5e" r={0.1} speed={0.38} offset={0.3} />
        <Flow path={[[-2.1, 1.9, 0.45], [-2.05, 0.4, 0.45], [-2.15, -0.6, 0.45], [-2.05, -1.95, 0.45]]} n={5} c="#fb7185" r={0.1} speed={0.48} offset={0.6} />
      </Part>
      <Part id="ions">
        <Flow path={[[chX, 2.0, chZ], [chX, 0.8, chZ], [chX, -0.8, chZ], [chX, -2.0, chZ]]} n={6} c="#ec4899" r={0.1} speed={0.42} />
        <Flow path={[[aqX, 2.0, aqZ], [aqX, 0.8, aqZ], [aqX, -0.8, aqZ], [aqX, -2.0, aqZ]]} n={8} c="#0284c7" r={0.075} speed={0.72} />
        <Flow path={[[caX, 2.0, caZ + 0.45], [caX, 0.3, caZ + 0.45], [caX, -0.3, caZ + 0.45], [caX, -2.0, caZ + 0.45]]} n={3} c="#fde047" r={0.09} speed={0.24} />
      </Part>

      <group visible={stage === 3}>
        {naOut.map((p, i) => <Ball key={`na${i}`} p={p} r={0.075} c="#fb923c" seg={14} />)}
        {kIn.map((p, i) => <Ball key={`k${i}`} p={p} r={0.075} c="#c084fc" seg={14} />)}
      </group>
      {stage === 3 && (
        <group>
          <Flow path={[[puX - 0.16, -2.0, puZ], [puX - 0.16, -0.6, puZ], [puX - 0.16, 0.6, puZ], [puX - 0.16, 2.0, puZ]]} n={3} c="#fb923c" r={0.095} speed={0.3} />
          <Flow path={[[puX + 0.16, 2.0, puZ], [puX + 0.16, 0.6, puZ], [puX + 0.16, -0.6, puZ], [puX + 0.16, -2.0, puZ]]} n={2} c="#c084fc" r={0.095} speed={0.3} />
        </group>
      )}
      <Part id="atp">
        <Bob amp={0.08} speed={3}>
          <group position={[puX - 0.85, -1.35, puZ + 0.45]}>
            <Ball r={0.14} c="#fde047" />
            <Ball p={[0.24, 0, 0]} r={0.1} c="#f59e0b" />
            <Ball p={[0.42, 0, 0]} r={0.1} c="#f59e0b" />
            <Ball p={[0.6, 0, 0]} r={0.1} c="#f59e0b" />
          </group>
        </Bob>
      </Part>

      {/* Nhập/xuất bào đặt lệch khỏi protein kênh (I4) */}
      <Part id="endo"><Endocytosis x={-1.75} /></Part>
      <Part id="exo"><Exocytosis x={1.45} /></Part>

      <Tag p={[3.45, 1.95, 0]} tone="sky">Ngoài tế bào · outside</Tag>
      <Tag p={[-3.35, -2.55, 0]} tone="slate">Tế bào chất · cytoplasm</Tag>
      <Tag show={stage === 1} p={[-2.6, 2.45, 0]} tone="amber">Nồng độ cao → thấp</Tag>
      <Tag show={stage === 3} p={[2.35, 2.55, 0]} tone="rose">Ngược gradient – cần ATP</Tag>
      <Tag show={stage === 2} p={[chX - 0.55, 2.5, chZ]} tone="rose">Ion qua kênh</Tag>
      <Tag show={stage === 2} p={[aqX + 0.75, 2.5, aqZ]} tone="sky">H₂O qua aquaporin</Tag>
      <Tag show={stage === 3} p={[puX - 0.95, 1.5, puZ]} tone="amber">3 Na⁺ ra</Tag>
      <Tag show={stage === 3} p={[puX - 1.75, -2.45, puZ]} tone="slate">2 K⁺ vào</Tag>
      <Tag show={stage === 3} p={[puX - 0.1, -2.85, puZ]} tone="amber">ATP → ADP + Pi</Tag>
      <Tag show={stage === 4} p={[-1.75, -2.55, 0.95]} tone="slate">Màng lõm vào bao lấy vật</Tag>
      <Tag show={stage === 4} p={[1.45, -2.55, 0.95]} tone="emerald">Bóng dung hợp với màng</Tag>

      {/* Nhãn giãn xa nhau: Protein kênh / Phospholipid và 2K⁺ / Tế bào chất hết đè (I5) */}
      <Label id="bilayer" p={[-3.35, 1.45, 1.2]} anchor={[-3.2, 0.65, 0.9]} />
      <Label id="cholesterol" p={[0.35, -1.55, -0.9]} anchor={[0.35, -0.35, -0.6]} />
      <Label id="glycoprotein" p={[gpX - 0.35, 2.25, gpZ]} anchor={[gpX, 1.55, gpZ]} />
      <Label id="channel" p={[chX - 0.15, 1.7, chZ + 0.75]} anchor={[chX, 0.85, chZ]} />
      <Label id="aquaporin" p={[aqX + 0.15, -1.7, aqZ + 0.75]} anchor={[aqX, -0.85, aqZ]} />
      <Label id="carrier" p={[caX, 1.75, caZ + 0.3]} anchor={[caX, 0.9, caZ]} />
      <Label id="pump" p={[puX + 0.85, 1.35, puZ + 0.4]} anchor={[puX + 0.25, 0.75, puZ]} />
      <Label id="simple" p={[-2.6, -2.5, 0]} anchor={[-2.6, -1.7, 0]} />
      <Label id="ions" p={[chX - 0.4, -2.5, chZ]} anchor={[chX, -1.7, chZ]} />
      <Label id="atp" p={[puX - 2.35, -1.55, puZ + 0.45]} anchor={[puX - 0.95, -1.35, puZ + 0.45]} />
      <Label id="endo" p={[-2.45, 2.65, 0.95]} anchor={[-1.85, 1.7, 0.95]} />
      <Label id="exo" p={[1.45, 2.6, 0.95]} anchor={[1.45, 1.5, 0.95]} />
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
    { titleVi: 'Cấu trúc màng – mô hình khảm động', titleEn: 'Fluid mosaic model', descVi: 'Lớp kép phospholipid xen protein xuyên màng, protein bám màng, cholesterol, glycoprotein (Singer & Nicolson, 1972).', descEn: 'A phospholipid bilayer with transmembrane and peripheral proteins, cholesterol and glycoproteins.' },
    { titleVi: 'Khuếch tán đơn giản', titleEn: 'Simple diffusion', descVi: 'Vận chuyển thụ động: chất đi từ nơi nồng độ cao đến nơi nồng độ thấp qua lớp kép phospholipid, không tốn năng lượng.', descEn: 'Passive transport from high to low concentration directly through the bilayer, without energy.' },
    { titleVi: 'Khuếch tán tăng cường & thẩm thấu', titleEn: 'Facilitated diffusion & osmosis', descVi: 'Ion, chất phân cực đi qua protein kênh hoặc protein mang; nước đi qua kênh aquaporin (thẩm thấu). Vẫn xuôi gradient, không tốn năng lượng.', descEn: 'Ions and polar molecules pass through channel or carrier proteins; water moves through aquaporins (osmosis).' },
    { titleVi: 'Vận chuyển chủ động', titleEn: 'Active transport', descVi: 'Bơm Na⁺–K⁺ dùng ATP đưa Na⁺ ra, K⁺ vào ngược chiều gradient nồng độ.', descEn: 'The Na⁺–K⁺ pump uses ATP to move ions against their concentration gradients.' },
    { titleVi: 'Nhập bào và xuất bào', titleEn: 'Endocytosis and exocytosis', descVi: 'Phân tử lớn được vận chuyển nhờ biến dạng màng: thực bào, ẩm bào (vào) và xuất bào (ra); đều tốn năng lượng.', descEn: 'Large molecules move by changing the membrane shape: phagocytosis, pinocytosis and exocytosis use energy.' },
  ],
  Scene,
  camera: [0, 2.1, 8.4],
  autoRotate: false,
  stageInterval: 5000,
};
export default def;
