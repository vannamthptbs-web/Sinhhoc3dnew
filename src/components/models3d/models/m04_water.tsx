import React from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, Tag, Damp, Spin, kf } from '../engine';
import { MolBS } from '../kits/cau-que';
import { ChargeSurface, CLUSTER, IceBonds, IceWaters, LiquidWater, Waters } from '../kits/nuoc';
import { HBond } from '../kits/cau-que';
import { CarbonAtom } from '../kits/nguyen-tu';

type V3 = [number, number, number];

const parts: ModelDef['parts'] = [
  { id: 'oxygen', nameVi: 'Nguyên tử oxygen', nameEn: 'Oxygen atom', ipa: '/ˈɒksɪdʒən ˈætəm/', color: '#d8392c', stages: [0, 1], descVi: 'Hút electron mạnh hơn hydrogen nên các electron trong liên kết lệch về phía oxygen → phía oxygen tích điện âm (δ–).', descEn: 'Oxygen pulls electrons more strongly than hydrogen, so the oxygen end is slightly negative (δ–).' },
  { id: 'hydrogen', nameVi: 'Nguyên tử hydrogen', nameEn: 'Hydrogen atom', ipa: '/ˈhaɪdrədʒən ˈætəm/', color: '#d8d2c4', stages: [0, 1], descVi: 'Mỗi phân tử nước có 2 nguyên tử H; phía các nguyên tử hydrogen tích điện dương (δ+).', descEn: 'Each water molecule has two hydrogen atoms; the hydrogen end is slightly positive (δ+).' },
  { id: 'covalent', nameVi: 'Liên kết cộng hoá trị', nameEn: 'Covalent bond', ipa: '/kəʊˈveɪlənt bɒnd/', color: '#8a8f98', stages: [0, 3], descVi: 'Trong phân tử nước, 1 nguyên tử O liên kết với 2 nguyên tử H bằng hai liên kết cộng hoá trị. Carbon tạo được 4 liên kết cộng hoá trị.', descEn: 'In water, one O atom is joined to two H atoms by two covalent bonds. Carbon can form four covalent bonds.' },
  { id: 'polarity', nameVi: 'Tính phân cực (δ+ / δ–)', nameEn: 'Polarity', ipa: '/pəˈlærəti/', color: '#c98a2d', stages: [0], descVi: 'Phân tử nước là phân tử phân cực, giống như thanh nam châm: một đầu δ–, một đầu δ+. Nhờ phân cực, nước hoà tan được nhiều chất.', descEn: 'Water is a polar molecule like a tiny magnet; this lets it dissolve many substances.' },
  { id: 'hbond', nameVi: 'Liên kết hydrogen', nameEn: 'Hydrogen bond', ipa: '/ˈhaɪdrədʒən bɒnd/', color: '#4a9ec4', stages: [1, 2], descVi: 'Lực hút giữa các phần mang điện trái dấu của các phân tử; một phân tử nước có thể hình thành tối đa 4 liên kết hydrogen.', descEn: 'The attraction between opposite charges of molecules; one water molecule can form up to four hydrogen bonds.' },
  { id: 'ice', nameVi: 'Nước đá', nameEn: 'Ice', ipa: '/aɪs/', color: '#8fc6dd', stages: [2], descVi: 'Các phân tử nước liên kết hydrogen bền thành mạng lưới, khoảng cách giữa các phân tử xa hơn so với nước lỏng.', descEn: 'Molecules are held in a lattice by stable hydrogen bonds and are farther apart than in liquid water.' },
  { id: 'liquid', nameVi: 'Nước lỏng', nameEn: 'Liquid water', ipa: '/ˈlɪkwɪd ˈwɔːtə/', color: '#2f7f96', stages: [2], descVi: 'Liên kết hydrogen liên tục hình thành và bị phá vỡ; các phân tử ở gần nhau hơn.', descEn: 'Hydrogen bonds constantly form and break; molecules are closer together.' },
  { id: 'carbon', nameVi: 'Nguyên tử carbon', nameEn: 'Carbon atom', ipa: '/ˈkɑːbən ˈætəm/', color: '#3f4756', stages: [3], descVi: 'Có 4 electron hoá trị ở vòng ngoài nên tạo được bốn liên kết cộng hoá trị, hình thành bộ khung carbon đa dạng.', descEn: 'It has four outer electrons, so it forms four covalent bonds and builds varied carbon skeletons.' },
  { id: 'chain', nameVi: 'Mạch thẳng', nameEn: 'Straight chain', ipa: '/streɪt tʃeɪn/', color: '#7a6fc4', stages: [3], descVi: 'Bộ khung hydrocarbon dạng mạch thẳng.', descEn: 'A straight hydrocarbon skeleton.' },
  { id: 'branch', nameVi: 'Mạch nhánh', nameEn: 'Branched chain', ipa: '/brɑːntʃt tʃeɪn/', color: '#c46a96', stages: [3], descVi: 'Bộ khung carbon phân nhánh.', descEn: 'A branched carbon skeleton.' },
  { id: 'ring', nameVi: 'Mạch vòng', nameEn: 'Ring', ipa: '/rɪŋ/', color: '#4c9a6e', stages: [3], descVi: 'Bộ khung carbon dạng vòng; khung hydrocarbon liên kết nhóm chức tạo carbohydrate, lipid, protein, nucleic acid.', descEn: 'A ring of carbon atoms; with functional groups, skeletons form carbohydrates, lipids, proteins and nucleic acids.' },
];

/**
 * Bài 4. Độ dài liên kết và góc liên kết theo toạ độ thật (O–H 0,96 Å; góc H–O–H 104,5°); mạng nước đá dựng theo tinh thể lục giác,
 * mẫu nước lỏng dày hơn nên cùng một khung chứa nhiều phân tử hơn. Màu quy ước: O đỏ, H trắng, C xám đen.
 */
const sm = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
/** Cung chỉ góc H–O–H */
const Arc: React.FC<{ r: number; w?: number }> = ({ r, w = 0.02 }) => { const a = (104.5 * Math.PI) / 180; return <mesh rotation={[0, 0, Math.PI / 2 - a / 2]} userData={{ noCast: true, noRecv: true }}><torusGeometry args={[r, w, 10, 48, a]} /><meshPhysicalMaterial color="#334155" roughness={0.5} /></mesh>; };

/** Tâm của phân tử MolBS lệch khỏi nguyên tử O */
const OY = 0.4;
const FOUR = CLUSTER.W.slice(1);
/** Phân tử giữa và bốn phân tử giữ với nó bằng liên kết hydrogen */
const Cluster: React.FC = () => <group>
  <group matrixAutoUpdate={false} matrix={CLUSTER.M}><group position={[0, OY, 0]}><Part id="oxygen"><MolBS kind="water" s={1} only={['o']} stick={0} ball={1.95} /></Part><Part id="hydrogen"><MolBS kind="water" s={1} only={['h']} stick={0} ball={2} /></Part></group></group>
  <Waters items={FOUR} />
  <Part id="hbond"><HBond pairs={CLUSTER.P} r={0.065} n={5} /></Part>
</group>;

const CS = 0.79, CROT: V3 = [0.1, -0.35, 0.12];
/** Điểm trên cụm phân tử đổi sang toạ độ cảnh (để nhãn trỏ đúng) */
const onC = (a: V3): V3 => { const v = new THREE.Vector3(...a).applyEuler(new THREE.Euler(...CROT)).multiplyScalar(CS); return [v.x, v.y - 0.05, v.z]; };
const mid = (i: number): V3 => { const [a, b] = CLUSTER.P[i]; return onC([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]); };

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* ============ Một phân tử nước ============ */}
      <Damp exact s={w(0)}>
        <group position={[-1.95, -0.35, 0]} scale={1.72}>
          <Part id="covalent"><MolBS kind="water" s={1} ball={0} stick={0.15} /></Part>
          <Part id="oxygen"><MolBS kind="water" s={1} only={['o']} stick={0} ball={1.02} /></Part>
          <Part id="hydrogen"><MolBS kind="water" s={1} only={['h']} stick={0} ball={1.1} /></Part>
          <group position={[0, -OY, 0.02]}><Arc r={0.62} /></group>
        </group>
        <Part id="polarity"><group position={[2.55, -0.45, 0]} scale={1.28}><ChargeSurface o={0.5} /><group position={[0, OY, 0]}><MolBS kind="water" s={1} ball={0.72} stick={0.09} /></group></group></Part>
        <Tag show={stage === 0} p={[-1.95, 0.98, 0.5]} tone="slate">104,5°</Tag>
        <Tag show={stage === 0} p={[2.55, -2.7, 0.6]} tone="rose">Phía oxygen: δ–</Tag>
        <Tag show={stage === 0} p={[2.55, 1.98, 0.6]} tone="sky">Phía hydrogen: δ+</Tag>
        <Label id="oxygen" p={[-3.9, -1.7, 0.5]} anchor={[-2.3, -1.2, 0.55]} />
        <Label id="hydrogen" p={[-4.2, 1.5, 0.5]} anchor={[-3.35, 0.35, 0.4]} />
        <Label id="covalent" p={[-0.15, -1.75, 0.5]} anchor={[-1.3, -0.45, 0.25]} />
        <Label id="polarity" p={[4.35, 1.05, 0.5]} anchor={[3.75, 0.2, 0.7]} />
      </Damp>

      {/* ============ Liên kết hydrogen ============ */}
      <Damp exact s={w(1)}>
        <group position={[0, -0.05, 0]} rotation={CROT} scale={CS}><Cluster /></group>
        <Tag show={stage === 1} p={[0, 3.1, 0.4]} tone="emerald">Một phân tử nước có tối đa 4 liên kết hydrogen</Tag>
        <Label id="oxygen" p={[3.7, 0.2, 0.5]} anchor={[0.35, -0.12, 0.5]} />
        <Label id="hydrogen" p={[-3.7, 0.95, 0.5]} anchor={onC(CLUSTER.W[0].h2)} />
        <Label id="hbond" p={[3.7, 1.5, 0.5]} anchor={mid(0)} />
      </Damp>

      {/* ============ Nước đá và nước lỏng ============ */}
      <Damp exact s={w(2)}>
        <group position={[-2.6, 0.05, 0]} rotation={[0.12, 0.16, 0]} scale={0.25}><Part id="ice"><IceWaters /></Part><Part id="hbond"><IceBonds /></Part></group>
        <group position={[2.6, 0.05, 0]} scale={0.25}><Part id="liquid"><LiquidWater /></Part></group>
        <Tag show={stage === 2} p={[-2.6, 2.62, 0.4]} tone="sky">Mạng lục giác, phân tử xa nhau hơn</Tag>
        <Tag show={stage === 2} p={[2.6, 2.62, 0.4]} tone="slate">Gần nhau hơn, liên kết liên tục đứt, nối</Tag>
        <Label id="ice" p={[-3.9, -2.75, 0.5]} anchor={[-3.95, -1.75, 0.35]} />
        <Label id="hbond" p={[-1.2, -2.75, 0.5]} anchor={[-1.6, -1.35, 0.4]} />
        <Label id="liquid" p={[2.6, -2.75, 0.5]} anchor={[2.6, -1.5, 0.6]} />
      </Damp>

      {/* ============ Carbon và khung carbon ============ */}
      <Damp exact s={w(3)}>
        <Part id="carbon"><CarbonAtom p={[-3.45, 1.0, 0]} s={0.86} /></Part>
        <Part id="covalent"><group position={[-3.45, -1.55, 0]}><Spin speed={0.18}><MolBS kind="methane" s={0.72} rot={[0.3, 0.4, 0.1]} /></Spin></group></Part>
        <Part id="chain"><group position={[1.15, 1.75, 0]}><MolBS kind="hexane" s={0.52} rot={[0.35, 0.25, 0]} /></group></Part>
        <Part id="branch"><group position={[-0.1, -1.05, 0]}><MolBS kind="isohexane" s={0.5} rot={[0.3, 0.35, 0]} /></group></Part>
        <Part id="ring"><group position={[3.3, -1.0, 0]}><MolBS kind="cyclohexane" s={0.52} rot={[0.55, 0.35, 0]} /></group></Part>
        <Tag show={stage === 3} p={[-3.45, -2.95, 0.4]} tone="slate">Bốn liên kết cộng hoá trị</Tag>
        <Label id="carbon" p={[-3.45, 2.75, 0.5]} anchor={[-3.45, 1.2, 0.3]} />
        <Label id="covalent" p={[-4.75, -0.75, 0.5]} anchor={[-3.55, -1.35, 0.4]} />
        <Label id="chain" p={[1.15, 2.85, 0.5]} anchor={[1.15, 1.85, 0.3]} />
        <Label id="branch" p={[0.0, -2.6, 0.5]} anchor={[-0.1, -1.25, 0.4]} />
        <Label id="ring" p={[3.3, -2.6, 0.5]} anchor={[3.3, -1.5, 0.5]} />
      </Damp>
    </group>
  );
};

const def: ModelDef = {
  id: 'm04_water',
  titleVi: 'Phân tử nước và vai trò của carbon',
  titleEn: 'The water molecule and the role of carbon',
  source: 'SGK Sinh học 10 KNTT – Bài 4, tr. 23–27',
  parts,
  stages: [
    { titleVi: 'Cấu trúc phân tử nước', titleEn: 'Structure of a water molecule', descVi: 'Một nguyên tử O liên kết với 2 nguyên tử H bằng hai liên kết cộng hoá trị, góc H–O–H khoảng 104,5°; phía O tích điện âm (δ–), phía H tích điện dương (δ+) → phân tử phân cực.', descEn: 'One O atom bonds covalently to two H atoms at about 104.5°; the O end is δ– and the H end is δ+, so water is polar.' },
    { titleVi: 'Liên kết hydrogen giữa các phân tử nước', titleEn: 'Hydrogen bonds between water molecules', descVi: 'Lực hút giữa các phần mang điện trái dấu tạo liên kết hydrogen; một phân tử nước tạo tối đa 4 liên kết → sức căng bề mặt, nhiệt dung đặc trưng cao, nhiệt bay hơi cao.', descEn: 'Opposite charges attract to form hydrogen bonds (up to four per molecule), giving surface tension and high specific heat.' },
    { titleVi: 'Nước đá và nước lỏng', titleEn: 'Ice and liquid water', descVi: 'Trong nước đá các phân tử liên kết hydrogen bền thành mạng lục giác, khoảng cách xa hơn; trong nước lỏng liên kết liên tục đứt–nối, các phân tử gần nhau hơn.', descEn: 'In ice, molecules form a hexagonal lattice and are farther apart; in liquid water bonds break and reform as molecules drift.' },
    { titleVi: 'Carbon và bộ khung carbon', titleEn: 'Carbon and carbon skeletons', descVi: 'Carbon có 4 electron hoá trị, tạo 4 liên kết cộng hoá trị → khung carbon mạch thẳng, mạch nhánh, mạch vòng, nền tảng của các hợp chất hữu cơ.', descEn: 'Carbon forms four covalent bonds, building straight, branched and ring skeletons – the basis of organic compounds.' },
  ],
  Scene,
  camera: [0, 0.1, 9.8],
  timeline: true,
  real: true,
  sceneCuts: [0, 1, 2], // bốn cảnh ở bốn mức phóng khác nhau: chuyển cảnh dứt khoát
  autoRotate: false,
  theme: 'daylight',
};
export default def;
