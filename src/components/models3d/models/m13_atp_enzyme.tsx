import React from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, M, Ball, Rod, Tube, Damp, Bob, Tag, Spin } from '../engine';

type V3 = [number, number, number];

const parts: ModelDef['parts'] = [
  { id: 'adenine', nameVi: 'Adenine', nameEn: 'Adenine', ipa: '/ˈædəniːn/', color: '#3b82f6', stages: [0, 1], descVi: 'Một trong ba thành phần của ATP (base nitơ).', descEn: 'One of the three parts of ATP (a nitrogenous base).' },
  { id: 'ribose', nameVi: 'Đường ribose', nameEn: 'Ribose sugar', ipa: '/ˈraɪbəʊs/', color: '#e2e8f0', stages: [0, 1], descVi: 'Đường 5 carbon trong phân tử ATP.', descEn: 'The 5-carbon sugar in ATP.' },
  { id: 'phosphate', nameVi: 'Ba gốc phosphate', nameEn: 'Three phosphate groups', ipa: '/ˈfɒsfeɪt ɡruːps/', color: '#f59e0b', stages: [0, 1], descVi: 'ATP có 3 gốc phosphate; khi liên kết giữa các gốc phosphate bị phá vỡ sẽ giải phóng năng lượng.', descEn: 'ATP has three phosphate groups; breaking the bonds between them releases energy.' },
  { id: 'hebond', nameVi: 'Liên kết giàu năng lượng', nameEn: 'High-energy bond', ipa: '/haɪ ˈenədʒi bɒnd/', color: '#facc15', stages: [0, 1], descVi: 'ATP có hai liên kết phosphate giàu năng lượng; liên kết ngoài cùng dễ bị phá vỡ nhất: ATP → ADP + năng lượng.', descEn: 'ATP has two high-energy phosphate bonds; breaking the outer one gives ADP and energy.' },
  { id: 'energy', nameVi: 'Năng lượng giải phóng', nameEn: 'Released energy', ipa: '/rɪˈliːst ˈenədʒi/', color: '#fde047', stages: [1], descVi: 'ATP như viên pin sạc: liên tục được sinh ra và ngay lập tức được sử dụng cho tổng hợp, vận chuyển các chất, co cơ… → "đồng tiền" năng lượng.', descEn: 'ATP works like a rechargeable battery: constantly made and used at once – the energy currency of the cell.' },
  { id: 'enzyme', nameVi: 'Enzyme', nameEn: 'Enzyme', ipa: '/ˈenzaɪm/', color: '#38bdf8', stages: [2, 3, 4], descVi: 'Chất xúc tác sinh học, đa số là protein; làm giảm năng lượng hoạt hoá, tăng tốc độ phản ứng; không bị biến đổi sau phản ứng.', descEn: 'A biological catalyst, usually a protein, that lowers activation energy and is unchanged after the reaction.' },
  { id: 'active_site', nameVi: 'Trung tâm hoạt động', nameEn: 'Active site', ipa: '/ˈæktɪv saɪt/', color: '#f472b6', stages: [2, 3, 4], descVi: 'Vùng không gian đặc biệt liên kết đặc hiệu với cơ chất; khi liên kết cả hai đều biến đổi cấu hình → tính đặc hiệu của enzyme.', descEn: 'A special region that binds the substrate specifically; both change shape slightly when they bind.' },
  { id: 'substrate', nameVi: 'Cơ chất', nameEn: 'Substrate', ipa: '/ˈsʌbstreɪt/', color: '#38bdf8', stages: [2, 3], descVi: 'Chất chịu tác động của enzyme.', descEn: 'The substance the enzyme acts on.' },
  { id: 'products', nameVi: 'Sản phẩm', nameEn: 'Products', ipa: '/ˈprɒdʌkts/', color: '#a78bfa', stages: [4], descVi: 'Sau phản ứng, sản phẩm có cấu hình thay đổi, rời khỏi enzyme; enzyme trở lại hình dạng ban đầu.', descEn: 'After the reaction the products leave and the enzyme returns to its original shape.' },
];

const P_X = [0.95, 1.72, 2.49];
const ringPts = (cx: number, cy: number, r: number, n: number, a0 = 0): V3[] =>
  Array.from({ length: n }, (_, i) => [cx + Math.cos(a0 + (i / n) * Math.PI * 2) * r, cy + Math.sin(a0 + (i / n) * Math.PI * 2) * r, 0] as V3);

/** Cụm phosphate vàng mềm */
const Phosphate: React.FC = () => (
  <group>
    <Ball r={0.27} c="#fcd34d" />
    <Ball p={[0.16, 0.2, 0.08]} r={0.15} c="#fde68a" />
    <Ball p={[-0.15, 0.22, -0.05]} r={0.14} c="#fbbf24" />
    <Ball p={[0.02, -0.27, 0.1]} r={0.14} c="#f59e0b" />
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage }) => {
  const split = stage === 1;
  const atpOn = stage <= 1;
  const enzOn = stage >= 2;
  const subTo: V3 = stage === 2 ? [2.75, 0.15, 0.55] : [0.5, 0, 1.02];
  return (
    <group>
      {/* ---------- ATP ---------- */}
      <Damp s={atpOn ? 1 : 0} to={[-1.05, 0, 0]}>
        <Part id="adenine">
          {/* Adenine: 2 vòng dính nhau dạng chuỗi hạt tím/hồng như hình tham chiếu */}
          <Tube pts={ringPts(-1.85, 0.1, 0.42, 6, 0.3)} r={0.11} c="#a78bfa" closed seg={72} />
          {ringPts(-1.85, 0.1, 0.42, 6, 0.3).map((p, i) => <Ball key={i} p={p} r={0.16} c={i % 2 ? '#c4b5fd' : '#8b5cf6'} />)}
          <Tube pts={ringPts(-1.28, 0.32, 0.3, 5, 0.6)} r={0.1} c="#f472b6" closed seg={60} />
          {ringPts(-1.28, 0.32, 0.3, 5, 0.6).map((p, i) => <Ball key={`b${i}`} p={p} r={0.14} c="#f9a8d4" />)}
        </Part>
        <Rod a={[-1.15, 0.05, 0]} b={[-0.72, -0.1, 0]} r={0.05} c="#cbd5e1" />
        <Part id="ribose">
          <Tube pts={ringPts(-0.38, -0.12, 0.34, 5, Math.PI / 2)} r={0.1} c="#fb7185" closed seg={60} />
          {ringPts(-0.38, -0.12, 0.34, 5, Math.PI / 2).map((p, i) => <Ball key={i} p={p} r={0.15} c={i === 0 ? '#ef4444' : '#fda4af'} />)}
        </Part>
        <Rod a={[-0.05, -0.08, 0]} b={[0.68, 0, 0]} r={0.05} c="#cbd5e1" />
        <Part id="phosphate">
          {P_X.map((x, i) => (
            <Damp key={i} to={split && i === 2 ? [3.55, 0.75, 0] : [x, 0, 0]}>
              <Phosphate />
            </Damp>
          ))}
        </Part>
        <Part id="hebond">
          <Bob amp={0.03} speed={6}>
            <Rod a={[1.28, 0, 0]} b={[1.42, 0, 0]} r={0.08} c="#facc15" />
          </Bob>
          <Damp s={split ? 0 : 1}>
            <Bob amp={0.03} speed={6} phase={1}>
              <Rod a={[2.05, 0, 0]} b={[2.19, 0, 0]} r={0.08} c="#facc15" />
            </Bob>
          </Damp>
        </Part>
        <Part id="energy">
          <group position={[2.95, 0.45, 0]}>
            <Spin speed={1.6}>
              {Array.from({ length: 10 }).map((_, i) => (
                <Rod key={i} a={[Math.cos(i * 0.628) * 0.18, Math.sin(i * 0.628) * 0.18, 0]} b={[Math.cos(i * 0.628) * 0.52, Math.sin(i * 0.628) * 0.52, 0]} r={0.03} c="#fde047" />
              ))}
            </Spin>
            <Ball r={0.13} c="#fef08a" />
          </group>
        </Part>
      </Damp>

      {/* ---------- Enzyme: khối mềm xanh ngọc, hốc lõm rõ như hình tham chiếu ---------- */}
      <Damp s={enzOn ? 1 : 0}>
        <Part id="enzyme">
          <Ball p={[-0.45, 0, 0]} r={1.22} c="#38bdf8" s={[1, 1.06, 0.92]} />
          <Ball p={[-1.05, 0.78, -0.3]} r={0.58} c="#38bdf8" />
          <Ball p={[-0.95, -0.85, 0.25]} r={0.54} c="#0ea5e9" />
          <Ball p={[0.05, 1.02, -0.35]} r={0.5} c="#7dd3fc" />
          <Ball p={[-0.15, -1.05, -0.3]} r={0.48} c="#0ea5e9" />
          {/* Hai hàm quanh hốc khép ôm cơ chất khi xúc tác (khớp cảm ứng) */}
          <Damp to={stage === 3 ? [0.5, 0.52, 0.55] : [0.5, 0.86, 0.55]} rot={[0, 0, stage === 3 ? -0.32 : -0.08]}>
            <Ball r={0.54} c="#67e8f9" s={[1.3, 0.72, 0.95]} />
          </Damp>
          <Damp to={stage === 3 ? [0.5, -0.52, 0.55] : [0.5, -0.86, 0.55]} rot={[0, 0, stage === 3 ? 0.32 : 0.08]}>
            <Ball r={0.54} c="#67e8f9" s={[1.3, 0.72, 0.95]} />
          </Damp>
        </Part>
        <Part id="active_site">
          {/* Đáy hốc lõm sâu, vành hốc bo tròn */}
          <mesh position={[0.5, 0, 0.78]}>
            <circleGeometry args={[0.55, 48]} />
            <M c="#164e63" side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0.5, 0, 0.86]}>
            <ringGeometry args={[0.36, 0.55, 48]} />
            <M c="#155e75" side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0.5, 0, 0.92]}>
            <torusGeometry args={[0.55, 0.06, 16, 48]} />
            <M c="#f472b6" e={0.4} />
          </mesh>
          <Ball p={[0.5, 0.21, 0.84]} r={0.2} c="#9d174d" s={[1, 0.8, 0.45]} />
          <Ball p={[0.5, -0.21, 0.84]} r={0.2} c="#9d174d" s={[1, 0.8, 0.45]} />
        </Part>
        <Part id="substrate">
          <Damp to={subTo}>
            <Bob amp={stage === 2 ? 0.09 : 0}>
              {/* Cơ chất hai thuỳ hồng đào khớp hốc */}
              <Ball p={[0, 0.17, 0]} r={0.27} c="#fda4af" s={[1, 0.72, 1]} />
              <Ball p={[0, -0.17, 0]} r={0.27} c="#fb7185" s={[1, 0.72, 1]} />
              <Ball p={[0.12, 0, 0.12]} r={0.15} c="#fecdd3" />
            </Bob>
          </Damp>
        </Part>
        <Part id="products">
          <Damp to={stage === 4 ? [2.65, 0.9, 0.55] : [0.5, 0.17, 1.02]}>
            <Ball r={0.27} c="#f9a8d4" s={[1, 0.72, 1]} />
            <Ball p={[0.16, 0.12, 0.08]} r={0.15} c="#f9a8d4" />
          </Damp>
          <Damp to={stage === 4 ? [2.8, -0.9, 0.55] : [0.5, -0.17, 1.02]}>
            <Ball r={0.27} c="#f472b6" s={[1, 0.72, 1]} />
            <Ball p={[-0.15, -0.1, 0.08]} r={0.15} c="#f9a8d4" />
          </Damp>
        </Part>
      </Damp>

      <Tag show={stage === 0} p={[0, -1.15, 0]} tone="amber">ATP = Adenine + Ribose + 3 Phosphate</Tag>
      <Tag show={stage === 1} p={[0.4, -1.15, 0]} tone="amber">ATP → ADP + Pi + năng lượng</Tag>
      <Tag show={stage === 2} p={[0.35, -1.95, 0]} tone="sky">(1) Enzyme kết hợp cơ chất</Tag>
      <Tag show={stage === 3} p={[0.35, -1.95, 0]} tone="sky">(2) Khớp cảm ứng: enzyme đổi hình ôm cơ chất</Tag>
      <Tag show={stage === 4} p={[0.35, -1.95, 0]} tone="sky">(3) Sản phẩm tách khỏi enzyme</Tag>

      <Label id="adenine" p={[-2.75, 1.15, 0]} anchor={[-2.5, 0.55, 0]} />
      <Label id="ribose" p={[-1.55, -0.95, 0]} anchor={[-1.45, -0.35, 0]} />
      <Label id="phosphate" p={[0.55, 0.95, 0]} anchor={[0.35, 0.35, 0]} />
      <Label id="hebond" p={[0.55, -0.75, 0.2]} anchor={[0.35, -0.1, 0]} />
      <Label id="energy" p={[1.95, 1.45, 0]} anchor={[1.9, 0.55, 0]} />
      <Label id="enzyme" p={[-1.05, 1.75, 0]} anchor={[-0.85, 1.05, 0]} />
      <Label id="active_site" p={[0.5, 1.55, 0.6]} anchor={[0.5, 0.6, 0.9]} />
      <Label id="substrate" p={stage === 2 ? [2.75, 1.05, 0] : [1.65, -0.75, 0.6]} anchor={stage === 2 ? [2.75, 0.45, 0.5] : [0.75, -0.2, 0.95]} />
      <Label id="products" p={[3.35, 0, 0]} anchor={[2.8, 0.35, 0.5]} />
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
    { titleVi: 'Cấu tạo phân tử ATP', titleEn: 'Structure of ATP', descVi: 'ATP gồm adenine, đường ribose và 3 gốc phosphate với hai liên kết phosphate giàu năng lượng.', descEn: 'ATP is made of adenine, ribose and three phosphates with two high-energy bonds.' },
    { titleVi: 'ATP → ADP: giải phóng năng lượng', titleEn: 'ATP → ADP: releasing energy', descVi: 'Liên kết ngoài cùng bị phá vỡ, ATP chuyển thành ADP, giải phóng năng lượng cho hoạt động sống; ADP lại được nạp năng lượng thành ATP.', descEn: 'Breaking the outer bond turns ATP into ADP and releases energy; ADP is recharged into ATP.' },
    { titleVi: 'Enzyme kết hợp với cơ chất', titleEn: 'Enzyme binds the substrate', descVi: 'Trung tâm hoạt động có cấu hình phù hợp với cơ chất, liên kết đặc hiệu.', descEn: 'The active site fits the substrate and binds it specifically.' },
    { titleVi: 'Enzyme xúc tác phản ứng', titleEn: 'The enzyme catalyses the reaction', descVi: 'Khi liên kết, cả enzyme và cơ chất đều biến đổi cấu hình làm liên kết chặt hơn; năng lượng hoạt hoá giảm.', descEn: 'Both change shape and bind tightly; the activation energy is lowered.' },
    { titleVi: 'Sản phẩm tách khỏi enzyme', titleEn: 'Products are released', descVi: 'Sản phẩm rời enzyme, enzyme trở lại hình dạng ban đầu và tiếp tục xúc tác.', descEn: 'The products leave and the enzyme returns to its original shape to work again.' },
  ],
  Scene,
  camera: [1.5, 0.6, 7],
  autoRotate: false,
};
export default def;
