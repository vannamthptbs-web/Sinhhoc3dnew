import React, { useMemo } from 'react';
import { ModelDef, Part, Label, Tag, Damp, kf } from '../engine';
import { LipidBilayer } from '../kits/mang-that';
import { Prot } from '../kits/prot-that';
import { CutProtein } from '../kits/mat-cat';
import { MolBS } from '../kits/cau-que';
import { MolFlow } from '../kits/dong-phan-tu';
import { along, BendingMembrane, Cloud, Ion, Ride, type CargoItem } from '../kits/qua-mang';

type V3 = [number, number, number];

const parts: ModelDef['parts'] = [
  { id: 'bilayer', nameVi: 'Lớp kép phospholipid', nameEn: 'Phospholipid bilayer', ipa: '/ˌfɒsfəʊˈlɪpɪd ˈbaɪleɪə/', color: '#d98a7a', stages: [0, 1, 3, 4], descVi: 'Đầu ưa nước quay ra ngoài, đuôi kị nước quay vào trong; phospholipid luôn di chuyển → màng linh hoạt (mô hình khảm động).', descEn: 'Hydrophilic heads face out and hydrophobic tails face in; the lipids keep moving (fluid mosaic model).' },
  { id: 'cholesterol', nameVi: 'Cholesterol', nameEn: 'Cholesterol', ipa: '/kəˈlestərɒl/', color: '#c9a227', stages: [0], descVi: 'Chèn giữa lớp kép phospholipid (tế bào động vật) để điều chỉnh độ linh hoạt của màng.', descEn: 'Inserted between phospholipids (animal cells) to adjust membrane fluidity.' },
  { id: 'glycoprotein', nameVi: 'Glycoprotein', nameEn: 'Glycoprotein', ipa: '/ˌɡlaɪkəʊˈprəʊtiːn/', color: '#6da544', stages: [0], descVi: 'Protein màng liên kết chuỗi đường ngắn; tạo đặc điểm nhận diện đặc trưng cho từng loại tế bào.', descEn: 'A membrane protein with short sugar chains; it helps cells recognise each other.' },
  { id: 'channel', nameVi: 'Protein kênh', nameEn: 'Channel protein', ipa: '/ˈtʃænl ˈprəʊtiːn/', color: '#c45a8c', stages: [0, 2], descVi: 'Protein xuyên màng tạo đường ống/lỗ cho từng loại chất đi qua (khuếch tán tăng cường); tính đặc thù cao.', descEn: 'A transmembrane protein forming a pore for specific substances (facilitated diffusion).' },
  { id: 'aquaporin', nameVi: 'Kênh aquaporin', nameEn: 'Aquaporin', ipa: '/ˌækwəˈpɔːrɪn/', color: '#2f8fa3', stages: [0, 2], descVi: 'Kênh chuyên vận chuyển nước với tốc độ khoảng 3 tỉ phân tử nước/giây.', descEn: 'A water channel that moves about 3 billion water molecules per second.' },
  { id: 'carrier', nameVi: 'Protein mang', nameEn: 'Carrier protein', ipa: '/ˈkæriə ˈprəʊtiːn/', color: '#d97a3f', stages: [0, 2], descVi: 'Khi liên kết với chất cần vận chuyển, cấu hình protein mang bị biến đổi để đưa chất qua màng.', descEn: 'It changes shape when it binds a substance and carries it across the membrane.' },
  { id: 'pump', nameVi: 'Bơm Na⁺–K⁺', nameEn: 'Sodium–potassium pump', ipa: '/ˈsəʊdiəm pəˈtæsiəm pʌmp/', color: '#c4453c', stages: [3], descVi: 'Protein dùng năng lượng ATP vận chuyển 3 Na⁺ ra và 2 K⁺ vào tế bào ngược chiều gradient nồng độ (vận chuyển chủ động).', descEn: 'Uses ATP to move 3 Na⁺ out and 2 K⁺ in against their concentration gradients (active transport).' },
  { id: 'simple', nameVi: 'Khuếch tán đơn giản (O₂, CO₂)', nameEn: 'Simple diffusion', ipa: '/ˈsɪmpl dɪˈfjuːʒn/', color: '#c44a5e', stages: [1], descVi: 'Phân tử nhỏ, không phân cực (O₂, CO₂) đi trực tiếp qua lớp kép phospholipid từ nơi nồng độ cao đến nơi nồng độ thấp, không tốn năng lượng.', descEn: 'Small non-polar molecules pass straight through the bilayer from high to low concentration, using no energy.' },
  { id: 'ions', nameVi: 'Ion qua kênh', nameEn: 'Ions (facilitated diffusion)', ipa: '/ˈaɪənz/', color: '#c45a8c', stages: [2], descVi: 'Ion, chất phân cực không qua được lớp kép phospholipid nên đi qua protein kênh, xuôi gradient; có hiện tượng bão hoà kênh.', descEn: 'Ions cannot cross the bilayer, so they pass through channel proteins down the gradient.' },
  { id: 'atp', nameVi: 'ATP → ADP + Pi', nameEn: 'ATP → ADP + Pi', ipa: '/ˌeɪ tiː ˈpiː tə ˌeɪ diː ˈpiː ˈplʌs ˈpaɪ/', color: '#c9a227', stages: [3], descVi: 'Vận chuyển chủ động cần năng lượng ATP để bơm chất ngược gradient nồng độ.', descEn: 'Active transport needs ATP to pump substances against the gradient.' },
  { id: 'endo', nameVi: 'Nhập bào (thực bào/ẩm bào)', nameEn: 'Endocytosis', ipa: '/ˌendəʊsaɪˈtəʊsɪs/', color: '#7a6fc4', stages: [4], descVi: 'Màng tế bào lõm vào bao lấy vật cần vận chuyển, thắt cổ túi tạo bóng đi vào tế bào chất; thực bào "ăn" phân tử lớn, ẩm bào lấy chất tan. Tốn năng lượng.', descEn: 'The membrane invaginates around material and pinches off a vesicle into the cell; it uses energy.' },
  { id: 'exo', nameVi: 'Xuất bào', nameEn: 'Exocytosis', ipa: '/ˌeksəʊsaɪˈtəʊsɪs/', color: '#3f9a6e', stages: [4], descVi: 'Bóng vận chuyển dung hợp với màng tế bào, giải phóng chất kích thước lớn ra ngoài (VD protein sữa).', descEn: 'A vesicle fuses with the membrane and releases large substances outside (e.g. milk proteins).' },
];

/**
 * Bài 10. Protein màng dựng từ toạ độ nguyên tử thật. Cảnh khuếch tán tăng cường và vận chuyển chủ động cắt đôi protein
 * để thấy lòng kênh; bơm Na⁺–K⁺ đổi hình giữa hai cấu trúc đã xác định (gắn Na⁺ và gắn K⁺).
 */
const sm = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const NA = '#f0a02c', KC = '#8d6fc4';
const C_K = { A: '#c45a8c', B: '#c45a8c', C: '#d98ab0', D: '#b04a7c' }, C_Q = { a: '#2f8fa3', b: '#4fa8b8', c: '#3f7f9a', d: '#5fb5c4' }, C_G = { N: '#d97a3f', C: '#e0a05a', ic: '#b8623a' }, C_P = { alpha: '#c9584f', A: '#d99a4a', N: '#d9c05a', beta: '#7a9ac9', gamma: '#8a77c2' };
const AT = 0.153; // xoay aquaporin cho hai lòng ống nằm trên mặt cắt

/* ---- protein mang: hướng ngoài → gắn glucose → hướng trong ---- */
const TG = 7, gu = (T: number) => { const x = (T / TG) % 1; return sm(0.34, 0.48, x) * (1 - sm(0.76, 0.9, x)); };
const gluPos = (T: number): { p: V3; s: number } => { const x = (T / TG) % 1; return { p: along([[0.0, [8, 62, 6]], [0.16, [1, 26, 2]], [0.3, [1.9, 0, 0.5]], [0.5, [1.9, 0, 0.5]], [0.66, [3, -28, 2]], [0.8, [12, -62, 6]]], x), s: sm(0, 0.04, x) * (1 - sm(0.76, 0.8, x)) }; };

/* ---- bơm Na⁺–K⁺ ---- */
const TP = 13, ph = (T: number) => (T / TP) % 1, pu = (T: number) => { const x = ph(T); return sm(0.36, 0.5, x) * (1 - sm(0.75, 0.88, x)); };
const NS: V3[] = [[10.5, -8.6, -4], [6.0, -9.2, -4], [6.2, -14.2, -4]], KS: V3[] = [[7.2, -9.4, -4], [7.8, -3.6, -4]];
const naPos = (i: number) => (T: number) => { const x = ph(T), d = i * 0.035, o = (2 - i) * 0.022; return { p: along([[0.01 + d, [-46 + i * 9, -84 + i * 7, 8]], [0.08 + d, [-14, -50, 0]], [0.13 + d, [-3, -31, -3]], [0.18 + d, NS[i]], [0.5 + o, NS[i]], [0.54 + o, [6, 8, -3]], [0.58 + o, [10, 21, -3]], [0.63 + o, [27, 34, 0]], [0.71 + o, [56 + i * 10, 62 - i * 9, 6]]], x), s: sm(0, 0.03, x) * (1 - sm(0.7 + o, 0.73 + o, x)) }; };
const kPos = (i: number) => (T: number) => { const x = ph(T), d = i * 0.035, o = i * 0.03; return { p: along([[0.5 + d, [52 - i * 22, 72, 6]], [0.57 + d, [27, 34, 0]], [0.61 + d, [10, 21, -3]], [0.64 + d, [6, 8, -3]], [0.68 + d, KS[i]], [0.86 + o, KS[i]], [0.89 + o, [3, -24, -3]], [0.92 + o, [-14, -50, 0]], [0.96 + o, [-44, -78, 8]]], x), s: sm(0.49 + d, 0.52 + d, x) * (1 - sm(0.955 + o, 0.975 + o, x)) }; };
const DOCK: V3 = [36, -62, 17];
const adpPos = (T: number) => { const x = ph(T); return { p: along([[0.17, [100, -82, 20]], [0.29, DOCK], [0.37, DOCK], [0.52, [102, -62, 22]]], x), s: sm(0.16, 0.19, x) * (1 - sm(0.5, 0.53, x)) }; };
const piPos = (T: number) => { const x = ph(T); return { p: along([[0.17, [100, -82, 20]], [0.29, DOCK], [0.36, DOCK], [0.42, [22, -60, 17]], [0.74, [22, -60, 17]], [0.86, [-8, -92, 20]]], x), s: sm(0.16, 0.19, x) * (1 - sm(0.84, 0.87, x)) }; };
/** ion bị lớp kép chặn lại */
const bounce = (T: number): { p: V3 } => { const x = (T / 4.2) % 1, y = 1.42 + 0.75 * Math.abs(Math.cos(x * Math.PI)); return { p: [0.15 + Math.sin(T * 0.6) * 0.18, y, 0.35] }; };

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3, 4].map(k => (k === i ? 1 : 0)));
  const food = useMemo<CargoItem[]>(() => [0, 1, 2, 3, 4].map(i => ({ node: <Prot id="hba" s={0.0098} c={i % 2 ? '#c9607a' : '#d98a4a'} />, d: [Math.cos(i * 1.257) * 0.33, Math.sin(i * 1.257) * 0.33, -0.12 + (i % 2) * 0.14], far: [-1.0 + i * 0.5, 1.15 + (i % 2) * 0.35, 0.1] })), []);
  const milk = useMemo<CargoItem[]>(() => [0, 1, 2, 3, 4].map(i => ({ node: <Prot id="hba" s={0.0098} c={i % 2 ? '#7fa65a' : '#5a9a86'} />, d: [Math.cos(i * 1.257 + 0.4) * 0.33, Math.sin(i * 1.257 + 0.4) * 0.33, -0.12 + (i % 2) * 0.14], far: [-1.1 + i * 0.55, 1.3 + ((i * 2) % 3) * 0.3, 0.15] })), []);
  return (
    <group>
      {/* ============ Mô hình khảm động ============ */}
      <Damp exact s={w(0)}>
        <group rotation={[0.3, 0, 0]} position={[0, -0.05, 0]}>
          <Part id="bilayer"><LipidBilayer s={0.0365} w={9.3} d={2.4} chol={0.16} only="lipid" holes={H0} seed={8} far /></Part>
          <Part id="cholesterol"><LipidBilayer s={0.0365} w={9.3} d={2.4} chol={0.16} only="chol" holes={H0} seed={8} far /></Part>
          <Part id="channel"><Prot id="kchannel" s={0.0365} p={[-3.45, 0.08, 0.85]} rot={[0, 0.4, 0]} c={C_K} /></Part>
          <Part id="glycoprotein"><Prot id="b2ar" s={0.0365} p={[-1.3, 0.05, 0.9]} c="#6f9a4c" />{([[-1.52, 0.92, 1.05, 0.15, 0, 0.4], [-1.02, 0.95, 0.85, -0.1, 2, -0.4]] as number[][]).map((q, i) => <Prot key={i} id="duong" s={0.05} p={[q[0], q[1], q[2]]} rot={[q[3], q[4], q[5]]} near c={{ NAG: '#e0b23a', BMA: '#e0b23a', MAN: '#d98a3a' }} />)}</Part>
          <Part id="carrier"><Prot id="glut" s={0.0365} p={[0.85, 0.08, 0.8]} c={C_G} /></Part>
          <Part id="aquaporin"><Prot id="aquaporin" s={0.0365} p={[3.3, 0, 0.25]} rot={[0, 0.4, 0]} c={C_Q} /></Part>
        </group>
        <Tag show={stage === 0} p={[-4.75, 1.5, 0.5]} tone="sky">Ngoài tế bào</Tag>
        <Tag show={stage === 0} p={[-4.4, -1.95, 0.5]} tone="slate">Tế bào chất</Tag>
      </Damp>

      {/* ============ Khuếch tán đơn giản ============ */}
      <Damp exact s={w(1)}>
        <LipidBilayer s={0.058} w={9.4} d={2.3} seed={12} chol={0.08} />
        <Part id="simple">
          <Cloud kind="o2" n={26} box={[-4.4, -1.1, 1.75, 2.75, -0.8, 0.9]} s={0.62} seed={2} />
          <Cloud kind="o2" n={5} box={[-4.0, -1.1, -2.6, -1.85, -0.6, 0.9]} s={0.62} seed={3} />
          <Cloud kind="co2" n={20} box={[1.2, 4.4, -2.75, -1.75, -0.8, 0.9]} s={0.62} seed={4} />
          <Cloud kind="co2" n={4} box={[1.2, 4.2, 1.9, 2.7, -0.6, 0.9]} s={0.62} seed={5} />
          {[-3.7, -2.8, -1.8].map((x, i) => <MolFlow key={i} kind="o2" path={[[x, 2.3, 0.6 - i * 0.2], [x + 0.12, 0.9, 1.2], [x - 0.05, 0, 1.24], [x + 0.1, -0.9, 1.2], [x + 0.2, -2.3, 0.6]]} n={3} s={0.62} speed={0.11} seed={i + 2} spread={0.04} />)}
          {[1.9, 2.9, 3.8].map((x, i) => <MolFlow key={i} kind="co2" path={[[x, -2.3, 0.6 - i * 0.2], [x + 0.12, -0.9, 1.22], [x - 0.05, 0, 1.26], [x + 0.1, 0.9, 1.22], [x + 0.2, 2.3, 0.6]]} n={3} s={0.62} speed={0.1} seed={i + 7} spread={0.04} />)}
        </Part>
        <Ride f={bounce}><Ion c={NA} r={0.15} /></Ride>
        <Tag show={stage === 1} p={[-2.7, 3.2, 0.5]} tone="rose">O₂: ngoài nhiều, đi vào</Tag>
        <Tag show={stage === 1} p={[2.8, -3.15, 0.5]} tone="slate">CO₂: trong nhiều, đi ra</Tag>
        <Tag show={stage === 1} p={[0.2, 2.75, 0.6]} tone="amber">Ion không qua được</Tag>
        <Label id="simple" p={[-1.35, -2.55, 0.6]} anchor={[-1.75, -0.95, 1.2]} />
      </Damp>

      {/* ============ Khuếch tán tăng cường, thẩm thấu ============ */}
      <Damp exact s={w(2)}>
        <group userData={{ vat: 'bilayer' }}><LipidBilayer s={0.047} w={9.4} d={1.9} p={[0, 0, -0.97]} chol={0.08} seed={21} holes={[{ x: -3.3, z: 0.97, r: 1.02 }, { x: 0.05, z: 0.97, r: 1.2 }, { x: 3.4, z: 0.6, r: 1.62 }]} /></group>
        <Part id="channel"><CutProtein id="kenhk" s={0.047} p={[-3.3, 0.12, 0]} c={C_K} /></Part>
        <Part id="ions">
          {[0, 1, 2, 3, 4, 5].map(i => <Ride key={i} f={T => { const u = (T * 0.085 + i / 6) % 1; return { p: [-3.3 + (u < 0.12 ? (0.12 - u) * 3 : u > 0.9 ? (u - 0.9) * 3 : 0), -2.1 + u * 4.3, 0.06], s: sm(0, 0.06, u) * (1 - sm(0.94, 1, u)) }; }}><Ion c={KC} r={0.115} /></Ride>)}
          <Cloud c={KC} n={15} box={[-4.5, -2.35, -2.7, -1.6, -0.5, 0.7]} s={0.115} seed={6} amp={0.09} /><Cloud c={KC} n={3} box={[-4.4, -2.5, 1.6, 2.2, -0.4, 0.6]} s={0.115} seed={8} amp={0.09} />
        </Part>
        <Part id="carrier"><CutProtein id="glut" s={0.047} p={[0, 0.1, 0]} drive={gu} c={C_G} /></Part>
        <group position={[0, 0.1, 0]} scale={0.047}><Ride f={gluPos}><MolBS kind="glucose" s={1.6} rot={[0.2, 0.3, 0.9]} /></Ride></group>
        <Cloud kind="glucose" n={11} box={[-1.1, 1.3, 1.65, 2.5, -0.5, 0.7]} s={0.5} seed={9} amp={0.09} /><Cloud kind="glucose" n={2} box={[-0.7, 1.0, -2.6, -2.1, -0.3, 0.6]} s={0.5} seed={11} amp={0.09} />
        <Part id="aquaporin"><group position={[3.4, 0.05, -0.58]} rotation={[0, -AT, 0]} scale={0.047}><CutProtein id="aquaporin" s={1} c={C_Q} />
          <MolFlow kind="h2o" path={AQ1} n={13} s={9.5} speed={0.1} spread={0.2} /><MolFlow kind="h2o" path={AQ2} n={13} s={9.5} speed={0.11} spread={0.2} seed={4} /></group></Part>
        <Tag show={stage === 2} p={[-4.6, 1.85, 0.5]} tone="sky">Ngoài tế bào</Tag>
        <Tag show={stage === 2} p={[-4.75, -1.45, 0.5]} tone="slate">Tế bào chất</Tag>
        <Tag show={stage === 2} p={[-3.3, -3.05, 0.6]} tone="slate">K⁺ từ nơi nhiều tới nơi ít</Tag>
        <Tag show={stage === 2} p={[1.05, -1.75, 0.6]} tone="amber">Glucose: protein mang đổi hình</Tag>
        <Tag show={stage === 2} p={[3.6, -2.65, 0.6]} tone="sky">Nước thẩm thấu qua aquaporin</Tag>
        <Label id="ions" p={[-2.05, 1.95, 0.6]} anchor={[-3.25, 1.45, 0.15]} />
      </Damp>

      {/* ============ Bơm Na⁺–K⁺ ============ */}
      <Damp exact s={w(3)}>
        <group position={[-0.35, 0.72, 0]} scale={0.0335}>
          <group userData={{ vat: 'bilayer' }}><LipidBilayer s={1} w={282} d={52} p={[10, 0, -34]} chol={0.08} seed={31} far holes={[{ x: -10, z: 27, r: 27 }]} /></group>
          <Part id="pump"><CutProtein id="bom" s={1} drive={pu} c={C_P} /></Part>
          <Part id="pump">
            {[0, 1, 2].map(i => <Ride key={i} f={naPos(i)}><Ion c={NA} r={3.1} /></Ride>)}
            {[0, 1].map(i => <Ride key={i} f={kPos(i)}><Ion c={KC} r={3.7} /></Ride>)}
          </Part>
          <Part id="atp"><Ride f={adpPos}><MolBS kind="atp" s={1.6} rot={[0.3, 0.3, 0.5]} only={['ade', 'rib', 'p1']} ball={1.25} stick={0.2} /></Ride><Ride f={piPos}><MolBS kind="atp" s={1.6} rot={[0.3, 0.3, 0.5]} only={['p3']} ball={1.4} stick={0.24} /></Ride></Part>
          <Cloud c={NA} n={22} box={[-125, -45, 34, 66, -10, 14]} s={3.1} seed={13} amp={3} /><Cloud c={KC} n={4} box={[-120, -45, 34, 64, -10, 14]} s={3.7} seed={14} amp={3} />
          <Cloud c={KC} n={18} box={[-125, -48, -92, -36, -10, 14]} s={3.7} seed={15} amp={3} /><Cloud c={NA} n={4} box={[-120, -50, -88, -36, -10, 14]} s={3.1} seed={16} amp={3} />
        </group>
        <Tag show={stage === 3} p={[-3.05, 3.15, 0.5]} tone="amber">Na⁺ (vàng): ngoài nhiều</Tag>
        <Tag show={stage === 3} p={[-3.25, -2.75, 0.5]} tone="slate">K⁺ (tím): trong nhiều</Tag>
        <Tag show={stage === 3} p={[2.35, 2.95, 0.5]} tone="rose">3 Na⁺ ra, 2 K⁺ vào, ngược gradient</Tag>
        <Label id="pump" p={[2.9, 1.95, 0.5]} anchor={[0.35, 1.15, 0.1]} />
        <Label id="atp" p={[2.6, -2.95, 0.5]} anchor={[0.95, -1.35, 0.6]} />
      </Damp>

      {/* ============ Nhập bào, xuất bào ============ */}
      {w(4) > 0.01 && <Damp exact s={w(4)}>
        <Part id="endo"><BendingMembrane p={[-2.3, 0.75, 0]} W={2.32} drop={0.55} period={10} cargo={food} /></Part>
        <Part id="exo"><BendingMembrane p={[2.3, 0.75, 0]} W={2.32} drop={0.55} period={10} phase={0.35} exo cargo={milk} /></Part>
        <Tag show={stage === 4} p={[0, 2.35, 0.5]} tone="sky">Ngoài tế bào</Tag>
        <Tag show={stage === 4} p={[0, -1.6, 0.5]} tone="slate">Tế bào chất</Tag>
        <Tag show={stage === 4} p={[-2.6, -2.9, 0.5]} tone="amber">Màng lõm vào, thắt thành bóng</Tag>
        <Tag show={stage === 4} p={[2.6, -2.9, 0.5]} tone="emerald">Bóng dung hợp với màng</Tag>
        <Label id="endo" p={[-2.6, 2.95, 0.5]} anchor={[-2.9, 0.9, 0.1]} />
        <Label id="exo" p={[2.6, 2.95, 0.5]} anchor={[2.9, 0.9, 0.1]} />
      </Damp>}

      {/* nhãn dùng chung nhiều giai đoạn */}
      <Label id="channel" p={[-3.3, 2.35, 0.5]} anchor={[-3.4, 0.7, 1.0]} at={{ 2: { p: [-3.3, 2.95, 0.5], anchor: [-3.75, 0.7, 0.05] } }} />
      <Label id="glycoprotein" p={[-1.1, 2.95, 0.5]} anchor={[-1.0, 1.2, 1.2]} />
      <Label id="carrier" p={[1.1, 2.35, 0.5]} anchor={[0.9, 0.7, 1.0]} at={{ 2: { p: [0.35, 2.95, 0.5], anchor: [0.35, 0.75, 0.05] } }} />
      <Label id="aquaporin" p={[3.5, 2.6, 0.5]} anchor={[3.4, 0.8, 0.9]} at={{ 2: { p: [3.7, 2.95, 0.5], anchor: [3.45, 0.7, 0.05] } }} />
      <Label id="bilayer" p={[-1.7, -2.75, 0.5]} anchor={[-2.4, -0.5, 1.3]} at={{ 1: { p: [-4.2, -2.75, 0.5], anchor: [-4.0, -0.6, 0.8] }, 3: { p: [3.9, -0.5, 0.5], anchor: [3.4, 0.3, 0.1] }, 4: { p: [0, -0.9, 0.5], anchor: [0, 0.45, 0.1] } }} />
      <Label id="cholesterol" p={[1.6, -2.75, 0.5]} anchor={[CH[0], CH[1], CH[2]]} />
    </group>
  );
};
/** một phân tử cholesterol nằm ở mép trước (để nhãn trỏ vào) */
const CH: V3 = [2.0, -0.45, 1.25];
/** chỗ dành cho protein trong màng ở cảnh đầu (đơn vị cảnh) */
const H0 = [{ x: -3.45, z: 0.9, r: 0.74 }, { x: -1.3, z: 0.95, r: 0.7 }, { x: 0.85, z: 0.9, r: 0.88 }, { x: 3.3, z: 0.3, r: 1.2 }, { x: 3.3, z: 1.1, r: 0.95 }];
/** đường nước đi trong hai lòng ống (Å), theo vị trí phân tử nước trong tinh thể */
const AQ1: V3[] = [[-6, 44, 18], [-9, 20, 14], [-9.6, 11, 13.6], [-11.6, 5.6, 14], [-10.9, 1.8, 14.2], [-11.3, -1.1, 14.2], [-10.8, -5.2, 14], [-12.7, -14, 16], [-14, -40, 18]];
const AQ2: V3[] = AQ1.map(([x, y, z]) => [z - 0.5, y, -x + 1.2]);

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
  camera: [0, 0.1, 9.8],
  autoRotate: false,
  timeline: true,
  real: true,
  sceneCuts: [0, 1, 2, 3], // năm cảnh ở các mức phóng khác nhau: chuyển cảnh dứt khoát
  theme: 'daylight',
};
export default def;
