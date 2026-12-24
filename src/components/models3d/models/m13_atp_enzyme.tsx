import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ModelDef, Part, Label, Tag, Damp, Bob, kf } from '../engine';
import { MolBS, mol } from '../kits/cau-que';
import { Prot } from '../kits/prot-that';
import { Ride } from '../kits/qua-mang';

type V3 = [number, number, number];

const parts: ModelDef['parts'] = [
  { id: 'adenine', nameVi: 'Adenine (2 vòng)', nameEn: 'Adenine', ipa: '/ˈædəniːn/', color: '#4a7fc4', stages: [0, 1], descVi: 'Base nitơ gồm hai vòng dính nhau (vòng 6 cạnh + vòng 5 cạnh), một trong ba thành phần của ATP.', descEn: 'A nitrogenous base of two fused rings, one of the three parts of ATP.' },
  { id: 'ribose', nameVi: 'Đường ribose', nameEn: 'Ribose sugar', ipa: '/ˈraɪbəʊz ˈʃʊɡə/', color: '#c46a5a', stages: [0, 1], descVi: 'Đường 5 carbon (vòng 5 cạnh) trong phân tử ATP.', descEn: 'The 5-carbon sugar (five-membered ring) in ATP.' },
  { id: 'phosphate', nameVi: 'Ba gốc phosphate', nameEn: 'Three phosphate groups', ipa: '/θriː ˈfɒsfeɪt ɡruːps/', color: '#d9a51f', stages: [0, 1], descVi: 'ATP có 3 gốc phosphate; khi liên kết giữa các gốc phosphate bị phá vỡ sẽ giải phóng năng lượng.', descEn: 'ATP has three phosphate groups; breaking the bonds between them releases energy.' },
  { id: 'hebond', nameVi: 'Liên kết giàu năng lượng', nameEn: 'High-energy bond', ipa: '/haɪ ˈenədʒi bɒnd/', color: '#e8c85a', stages: [0, 1], descVi: 'ATP có hai liên kết phosphate giàu năng lượng; liên kết ngoài cùng dễ bị phá vỡ nhất: ATP → ADP + Pi + năng lượng.', descEn: 'ATP has two high-energy phosphate bonds; breaking the outer one gives ADP + Pi and energy.' },
  { id: 'energy', nameVi: 'Năng lượng giải phóng', nameEn: 'Released energy', ipa: '/rɪˈliːst ˈenədʒi/', color: '#e8c85a', stages: [1], descVi: 'ATP như viên pin sạc: liên tục được sinh ra và ngay lập tức được sử dụng cho tổng hợp, vận chuyển các chất, co cơ… → "đồng tiền" năng lượng.', descEn: 'ATP works like a rechargeable battery: constantly made and used at once – the energy currency of the cell.' },
  { id: 'enzyme', nameVi: 'Enzyme', nameEn: 'Enzyme', ipa: '/ˈenzaɪm/', color: '#2f8fa3', stages: [2, 3, 4], descVi: 'Chất xúc tác sinh học, đa số là protein; làm giảm năng lượng hoạt hoá, tăng tốc độ phản ứng; không bị biến đổi sau phản ứng.', descEn: 'A biological catalyst, usually a protein, that lowers activation energy and is unchanged after the reaction.' },
  { id: 'active_site', nameVi: 'Trung tâm hoạt động', nameEn: 'Active site', ipa: '/ˈæktɪv saɪt/', color: '#c45a8c', stages: [2, 3, 4], descVi: 'Hốc lõm đặc biệt liên kết đặc hiệu với cơ chất; khi liên kết cả hai đều biến đổi cấu hình (khớp cảm ứng) → tính đặc hiệu của enzyme.', descEn: 'A pocket that binds the substrate specifically; both change shape slightly when they bind (induced fit).' },
  { id: 'substrate', nameVi: 'Cơ chất', nameEn: 'Substrate', ipa: '/ˈsʌbstreɪt/', color: '#d98a7a', stages: [2, 3], descVi: 'Chất chịu tác động của enzyme.', descEn: 'The substance the enzyme acts on.' },
  { id: 'products', nameVi: 'Sản phẩm', nameEn: 'Products', ipa: '/ˈprɒdʌkts/', color: '#c46a96', stages: [4], descVi: 'Sau phản ứng, hai sản phẩm có cấu hình thay đổi, rời khỏi enzyme; enzyme trở lại hình dạng ban đầu.', descEn: 'After the reaction the two products leave and the enzyme returns to its original shape.' },
];

/**
 * Bài 13. ATP dựng từ toạ độ nguyên tử. Ví dụ về enzyme lấy hexokinase: hai trạng thái mở và khép là hai cấu trúc protein đã xác định;
 * cơ chất glucose nằm đúng vị trí trong trung tâm hoạt động. Vị trí của ATP trong khe là minh hoạ.
 */
const sm = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const mix = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const S = 0.45, TINT = { ade: '#4a7fc4', rib: '#c46a5a' };

/** Vỏ vàng ôm hai liên kết phosphate giàu năng lượng; k: thứ tự liên kết */
const Bond: React.FC<{ k: 0 | 1 }> = ({ k }) => {
  const g = useMemo(() => { const A = mol('atp').A, [a, b, c] = k ? [19, 22, 23] : [15, 18, 19]; return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([A[a].p.clone().lerp(A[b].p, 0.34), A[b].p.clone(), A[c].p.clone().lerp(A[b].p, 0.34)]), 24, 0.52, 16, false); }, [k]);
  return <mesh geometry={g} scale={S} renderOrder={3} userData={{ noCast: true, noRecv: true }}><meshPhysicalMaterial color="#ffc21f" transparent opacity={0.5} roughness={0.15} clearcoat={0.9} emissive="#ffae00" emissiveIntensity={0.45} depthWrite={false} side={THREE.DoubleSide} /></mesh>;
};
/** Chu kì 8 giây: đứt liên kết ngoài cùng → Pi tách ra → nạp lại năng lượng */
const TC = 8, off = (T: number) => { const x = (T / TC) % 1; return sm(0.16, 0.42, x) * (1 - sm(0.76, 0.96, x)); };
let _halo: THREE.Texture | null = null;
const halo = () => { if (_halo) return _halo; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!, g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,248,214,1)'); g.addColorStop(0.18, 'rgba(255,214,92,.95)'); g.addColorStop(0.5, 'rgba(255,170,30,.38)'); g.addColorStop(1, 'rgba(255,150,20,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return (_halo = new THREE.CanvasTexture(c)); };
/** Năng lượng toả ra khi đứt liên kết: quầng sáng và các hạt nhiệt bay ra */
const Burst: React.FC<{ p: V3 }> = ({ p }) => {
  const a = useRef<THREE.Sprite>(null), b = useRef<THREE.Points>(null), N = 70;
  const d = useMemo(() => Array.from({ length: N }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / N, t = i * 2.39996, w = Math.sqrt(1 - y * y), k = 0.6 + ((i * 37) % 40) / 50; return [Math.cos(t) * w * k, y * k, Math.sin(t) * w * k * 0.6]; }), []), pos = useMemo(() => new Float32Array(N * 3), []);
  useFrame(({ clock }) => { const x = (clock.elapsedTime / TC) % 1, u = sm(0.14, 0.24, x) * (1 - sm(0.3, 0.6, x)), v = Math.max(0, Math.min(1, (x - 0.17) / 0.4)); if (a.current) { a.current.scale.setScalar(0.001 + 3.0 * u); a.current.material.opacity = 0.95 * u; } if (b.current) { const R = 0.3 + 1.9 * (1 - (1 - v) ** 2); d.forEach((q, i) => { pos[i * 3] = q[0] * R; pos[i * 3 + 1] = q[1] * R; pos[i * 3 + 2] = q[2] * R; }); b.current.geometry.attributes.position.needsUpdate = true; (b.current.material as THREE.PointsMaterial).opacity = v > 0 && v < 1 ? 0.95 * (1 - v) : 0; } });
  return <group position={p}><sprite ref={a} raycast={() => null} renderOrder={4}><spriteMaterial map={halo()} transparent depthWrite={false} /></sprite><points ref={b} raycast={() => null} frustumCulled={false} renderOrder={5}><bufferGeometry><bufferAttribute attach="attributes-position" args={[pos, 3]} /></bufferGeometry><pointsMaterial map={halo()} color="#ff9d1c" size={0.2} transparent depthWrite={false} sizeAttenuation /></points></group>;
};

/* ---- enzyme: toạ độ tính bằng Å, gốc là vị trí glucose trong trung tâm hoạt động ---- */
const KE = 0.0655, CE = { lon: '#2f8a9c', nho: '#6cbf9f', khe: '#cf5b8d' };
/** bỏ các nguyên tử phía trước khe để thấy trung tâm hoạt động */
const mouth = (x: number, y: number, z: number) => z > 3 && y > -7 - (z - 3) * 0.2 && Math.abs(x - 1) < 10 + (y > 0 ? y * 0.25 : 0);
const path = (K: [number, V3][], t: number): V3 => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return mix(K[i - 1][1], K[i][1], sm(K[i - 1][0], K[i][0], t)); return K[K.length - 1][1]; };

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3, 4].map(k => (k === i ? 1 : 0))), wa = Math.min(1, w(0) + w(1)), we = Math.min(1, w(2) + w(3) + w(4)), brk = sm(0.55, 1, t);
  const close = sm(2.45, 2.85, t) * (1 - sm(3.35, 3.7, t)), done = t > 3.2;
  const glu = path([[2, [-4, 27, 8]], [2.4, [0, 0, 1.6]], [3.55, [0, 0, 1.6]], [4, [-9, 44, 8]]], t), atp = path([[2, [18, 38, 9]], [2.15, [18, 38, 9]], [2.6, [3.6, 15.5, 7]], [3.5, [3.6, 15.5, 7]], [4, [24, 40, 10]]], t);
  const flo = Math.max(1 - sm(2, 2.2, t), sm(3.85, 4, t));
  return (
    <group>
      {/* ============ ATP ============ */}
      <Damp exact s={wa}>
        <group position={[-0.25 - 0.85 * brk, 0.1, 0]}>
          <Part id="adenine"><MolBS kind="atp" s={S} only={['ade']} tint={TINT} ball={1.12} stick={0.16} /></Part>
          <Part id="ribose"><MolBS kind="atp" s={S} only={['rib']} tint={TINT} ball={1.12} stick={0.16} /></Part>
          <Part id="phosphate"><MolBS kind="atp" s={S} only={['p1']} ball={1.15} stick={0.17} />
            {brk < 0.02 ? <MolBS kind="atp" s={S} only={['p3']} ball={1.15} stick={0.17} /> : <Ride f={T => { const u = off(T) * brk; return { p: [1.45 * u, -0.5 * u, 0.25 * u] }; }}><MolBS kind="atp" s={S} only={['p3']} ball={1.15} stick={0.17} /></Ride>}</Part>
          <Part id="hebond"><Bond k={0} />{brk < 0.02 ? <Bond k={1} /> : <Ride f={T => ({ p: [0, 0, 0], s: off(T) * brk > 0.02 ? 0 : 1 })}><Bond k={1} /></Ride>}</Part>
          {brk > 0.5 && <Part id="energy"><Burst p={[3.05, 0.0, 0.35]} /></Part>}
        </group>
        <Tag show={stage === 0} p={[2.6, -1.75, 0.5]} tone="amber">Hai liên kết giàu năng lượng (vàng)</Tag>
        <Tag show={stage === 1} p={[-1.0, 2.45, 0.5]} tone="slate">ADP</Tag>
        <Tag show={stage === 1} p={[3.7, -1.75, 0.5]} tone="slate">Pi</Tag>
        <Tag show={stage === 1} p={[0.2, -2.5, 0.5]} tone="amber">ATP → ADP + Pi + năng lượng, rồi nạp lại thành ATP</Tag>
        <Label id="adenine" p={[-3.3, 2.2, 0.5]} anchor={[-3.0, 0.55, 0.2]} at={{ 1: { p: [-3.9, 1.95, 0.5], anchor: [-3.85, 0.55, 0.2] } }} />
        <Label id="ribose" p={[-1.35, -1.85, 0.5]} anchor={[-0.95, -0.75, 0.2]} at={{ 1: { p: [-2.1, -1.85, 0.5], anchor: [-1.8, -0.75, 0.2] } }} />
        <Label id="phosphate" p={[1.2, 2.2, 0.5]} anchor={[1.05, 0.65, 0.2]} at={{ 1: { p: [0.75, 1.95, 0.5], anchor: [0.2, 0.65, 0.2] } }} />
        <Label id="hebond" p={[3.4, 1.75, 0.5]} anchor={[2.72, 0.15, 0.25]} at={{ 1: { p: [0.9, -1.35, 0.5], anchor: [0.75, 0.15, 0.25] } }} />
        <Label id="energy" p={[3.0, 1.75, 0.5]} anchor={[1.95, 0.1, 0.4]} />
      </Damp>

      {/* ============ Enzyme: kết hợp → xúc tác → nhả sản phẩm (một quá trình liền) ============ */}
      <Damp exact s={we}>
        <group position={[0.15, -0.35, 0]} scale={KE}>
          <Part id="enzyme"><Prot id="hexokinase" s={1} u={close} c={CE} near cut={mouth} cutKey="khe" /></Part>
          <Part id="active_site"><mesh visible={false}><sphereGeometry args={[7.5, 16, 12]} /><meshBasicMaterial /></mesh></Part>
          <Part id={done ? 'products' : 'substrate'}>
            <group position={glu}><Bob amp={0.9 * flo} speed={0.8}><MolBS kind={done ? 'g6p' : 'glucose'} s={1.4} rot={[0.35, 0.2, done ? 1.35 : 0.3]} tint={{ '': done ? '#c46a96' : '#c98a2d', p: '#ee8b2f' }} ball={1.35} stick={0.24} /></Bob></group>
            <group position={atp}><Bob amp={0.9 * flo} speed={0.7} phase={2}><MolBS kind="atp" s={1.05} rot={[0.2, 0.25, -1.75]} only={done ? ['ade', 'rib', 'p1'] : undefined} tint={TINT} ball={1.3} stick={0.23} /></Bob></group>
          </Part>
        </group>
        <Tag show={stage >= 2} p={[-3.95, 2.85, 0.5]} tone="slate">Ví dụ: enzyme hexokinase</Tag>
        <Tag show={stage === 2} p={[-0.95, 2.2, 0.6]} tone="amber">Glucose</Tag>
        <Tag show={stage === 2} p={[2.35, 2.45, 0.6]} tone="sky">ATP</Tag>
        <Tag show={stage === 3} p={[2.7, 2.6, 0.6]} tone="emerald">Enzyme đổi hình, ôm chặt cơ chất</Tag>
        <Tag show={stage === 4} p={[-2.0, 2.55, 0.6]} tone="rose">Glucose gắn phosphate</Tag>
        <Tag show={stage === 4} p={[2.6, 2.5, 0.6]} tone="sky">ADP</Tag>
        <Tag show={stage === 4} p={[3.3, -2.35, 0.6]} tone="emerald">Enzyme trở lại hình dạng ban đầu</Tag>
        <Label id="enzyme" p={[-4.2, -2.3, 0.5]} anchor={[-1.6, -1.2, 1.0]} />
        <Label id="active_site" p={[4.1, 0.9, 0.5]} anchor={[0.4, -0.45, 1.1]} />
        <Label id="substrate" p={[-4.1, 1.95, 0.5]} anchor={[-0.2, 1.4, 0.6]} at={{ 3: { p: [-4.1, 1.95, 0.5], anchor: [0.1, -0.3, 1.0] } }} />
        <Label id="products" p={[-4.2, 1.75, 0.5]} anchor={[-0.55, 2.4, 0.6]} />
      </Damp>
    </group>
  );
};

const def: ModelDef = {
  id: 'm13_atp_enzyme',
  titleVi: 'ATP và cơ chế hoạt động của enzyme',
  titleEn: 'ATP and how enzymes work',
  source: 'SGK Sinh học 10 KNTT – Bài 13, tr. 78–84',
  parts,
  stages: [
    { titleVi: 'Cấu tạo phân tử ATP', titleEn: 'Structure of ATP', descVi: 'ATP gồm adenine (hai vòng), đường ribose (vòng 5 cạnh) và 3 gốc phosphate với hai liên kết phosphate giàu năng lượng.', descEn: 'ATP is made of adenine (two rings), ribose (a five-membered ring) and three phosphates with two high-energy bonds.' },
    { titleVi: 'ATP → ADP: giải phóng năng lượng', titleEn: 'ATP → ADP: releasing energy', descVi: 'Liên kết ngoài cùng bị phá vỡ, gốc phosphate ngoài cùng (Pi) tách ra, ATP chuyển thành ADP và giải phóng năng lượng; ADP lại được nạp năng lượng thành ATP.', descEn: 'Breaking the outer bond releases Pi, turns ATP into ADP and releases energy; ADP is recharged into ATP.' },
    { titleVi: 'Enzyme kết hợp với cơ chất', titleEn: 'Enzyme binds the substrate', descVi: 'Trung tâm hoạt động là hốc lõm có cấu hình phù hợp với cơ chất, liên kết đặc hiệu.', descEn: 'The active site is a pocket that fits the substrate and binds it specifically.' },
    { titleVi: 'Enzyme xúc tác phản ứng', titleEn: 'The enzyme catalyses the reaction', descVi: 'Khớp cảm ứng: khi liên kết, enzyme đổi hình ôm chặt cơ chất, cả hai biến đổi cấu hình; năng lượng hoạt hoá giảm.', descEn: 'Induced fit: the enzyme changes shape to hug the substrate tightly; the activation energy is lowered.' },
    { titleVi: 'Sản phẩm tách khỏi enzyme', titleEn: 'Products are released', descVi: 'Hai sản phẩm rời enzyme, enzyme trở lại hình dạng ban đầu và tiếp tục xúc tác.', descEn: 'The two products leave and the enzyme returns to its original shape to work again.' },
  ],
  Scene,
  camera: [0, 0.1, 9.8],
  autoRotate: false,
  timeline: true,
  real: true,
  sceneCuts: [1], // chuyển cảnh sạch, không morph: ATP → enzyme là cảnh khác; ATP→ADP và enzyme xúc tác là quá trình thật
  transitionSec: 4,
  theme: 'daylight',
};
export default def;
