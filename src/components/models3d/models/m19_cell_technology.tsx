import React from 'react';
import { ModelDef, Part, Label, Tag, Damp, Bob, kf } from '../engine';
import { RealAnimal } from '../kits/animals-real';
import { OvumCell } from '../kits/nst';
import { CleavageEmbryo } from '../kits/phat-trien';
import { NeuronReal } from '../kits/nang-cap';
import { Rbcs } from '../kits/noi-tang-cat';
import { ImmuneCell } from '../kits/mien-dich';
import { Mirabilis } from '../kits/nst2';
import { CurveArrow } from '../kits/sinh-thai';
import { SeeThroughCell } from '../kits/te-bao-kinh';
import { MolReal } from '../kits/phan-tu-nho';
import { MicroNeedle, Dish, Callus, LeafPiece, CultureJar, GelRoots, HeartMuscleCells, SoftCell } from '../kits/cong-nghe-te-bao';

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
  { id: 'explant', nameVi: 'Mẫu mô thực vật', nameEn: 'Plant explant', ipa: '/plɑːnt ˈeksplɑːnt/', color: '#4ade80', stages: [2], descVi: 'Mô tế bào chuyên hoá tách khỏi cây, nuôi cấy vô trùng với chất dinh dưỡng và hormone thực vật.', descEn: 'Specialised tissue taken from a plant and grown in sterile medium with nutrients and hormones.' },
  { id: 'callus', nameVi: 'Mô sẹo (callus)', nameEn: 'Callus', ipa: '/ˈkæləs/', color: '#d9f99d', stages: [2], descVi: 'Tế bào biệt hoá trở về trạng thái chưa phân hoá, tạo khối mô phân sinh.', descEn: 'Specialised cells return to an undifferentiated mass.' },
  { id: 'plantlet', nameVi: 'Cây con', nameEn: 'Plantlet', ipa: '/ˈplɑːntlət/', color: '#16a34a', stages: [2], descVi: 'Tế bào mô sẹo phân chia, hình thành rễ, thân, lá → cây con có kiểu gene giống nhau.', descEn: 'Callus cells form roots, stems and leaves – plantlets with identical genes.' },
  { id: 'medium', nameVi: 'Môi trường dinh dưỡng + hormone', nameEn: 'Culture medium + hormones', ipa: '/ˈkʌltʃə ˈmiːdɪəm ˈplʌs ˈhɔːməʊnz/', color: '#7dd3fc', stages: [2], descVi: 'Cơ sở khoa học: môi trường dinh dưỡng có bổ sung hormone thực vật thích hợp giúp tế bào tái sinh thành cây.', descEn: 'A nutrient medium with suitable plant hormones lets cells regenerate into plants.' },
];

/**
 * Bài 19. Cừu là mô hình chụp thật (cừu mặt đen, và bản chỉnh da mặt trắng cho cừu A, Dolly).
 * Tế bào, phôi, mô sẹo, lọ nuôi cấy dựng theo hình thái thật; nội dung theo SGK tr. 110–114.
 */
const RBC: V3[] = [[-0.62, 0.42, 0], [0.1, 0.62, -0.15], [0.62, 0.2, 0.1], [-0.25, -0.05, 0.25], [-0.85, -0.28, -0.1]];
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* ============ Nhân bản vô tính ============ */}
      <Damp exact s={w(0)}>
        <RealAnimal id="sheep_white" size={2.15} position={[-3.55, 0.35, 0]} rotation={[0, -0.25, 0]} />
        <RealAnimal id="sheep" size={2.0} position={[-3.75, -2.6, 0]} rotation={[0, -0.25, 0]} />
        <Part id="donor"><SoftCell p={[-1.35, 1.35, 0]} r={0.68} c="#e3a9b4" nuc="#6a56b4" nk={0.44} org={14} seed={4} /></Part>
        <Part id="egg">
          <OvumCell p={[-1.12, -1.35, 0]} r={0.74} c="#efcfa8" />
          <MicroNeedle p={[-1.94, -1.35, 0.1]} blunt r0={0.26} len={0.42} />
          <MicroNeedle p={[-0.68, -1.1, 0.35]} rot={[0, 0, Math.PI + 0.3]} r0={0.05} r1={0.17} len={1.5} />
          <group position={[-0.54, -1.055, 0.36]}><SeeThroughCell scale={[0.15, 0.13, 0.13]} c="#7a68c4" /></group>
        </Part>
        <Part id="embryo"><CleavageEmbryo n={16} p={[0.95, 0.1, 0]} s={0.72} /></Part>
        <RealAnimal id="sheep" size={2.15} position={[3.45, 0.35, 0]} rotation={[0, 0.3, 0]} flip />
        <Part id="clone"><RealAnimal id="sheep_white" size={1.5} position={[3.5, -2.6, 0.2]} rotation={[0, 0.3, 0]} flip /></Part>
        <CurveArrow pts={[[-2.5, 1.35, 0.2], [-2.3, 1.4, 0.2], [-2.1, 1.38, 0.2]]} c="#8b5fa8" r={0.03} />
        <CurveArrow pts={[[-0.6, 1.25, 0.3], [-0.05, 1.1, 0.35], [0.35, 0.68, 0.3]]} c="#8b5fa8" r={0.035} />
        <CurveArrow pts={[[0.55, -1.15, 0.3], [0.85, -1.0, 0.35], [0.95, -0.72, 0.3]]} c="#c98a3a" r={0.035} />
        <CurveArrow pts={[[1.7, 0.3, 0.3], [2.0, 0.55, 0.35], [2.35, 0.75, 0.35]]} c="#3f8f5a" r={0.035} />
        <CurveArrow pts={[[3.45, 0.1, 0.4], [3.55, -0.35, 0.5], [3.5, -1.0, 0.4]]} c="#3f8f5a" r={0.035} />
        <Tag show={stage === 0} p={[-3.55, 2.5, 0.3]} tone="slate">Cừu A mặt trắng: cho nhân</Tag>
        <Tag show={stage === 0} p={[-3.55, -0.5, 0.3]} tone="slate">Cừu B mặt đen: cho trứng</Tag>
        <Tag show={stage === 0} p={[3.45, 2.5, 0.3]} tone="slate">Cừu C mặt đen: mang thai hộ</Tag>
        <Tag show={stage === 0} p={[0.62, 1.25, 0.4]} tone="emerald">Chuyển nhân của A vào trứng của B</Tag>
        <Tag show={stage === 0} p={[0.55, -1.75, 0.4]} tone="slate">Kim hút bỏ nhân</Tag>
        <Tag show={stage === 0} p={[2.35, -0.35, 0.5]} tone="emerald">Cấy phôi vào tử cung</Tag>
        <Label id="donor" p={[-1.3, 2.75, 0.4]} anchor={[-1.35, 1.75, 0.5]} />
        <Label id="egg" p={[-1.15, -2.8, 0.4]} anchor={[-1.15, -1.8, 0.5]} />
        <Label id="embryo" p={[1.9, -1.35, 0.6]} anchor={[0.95, -0.4, 0.5]} />
        <Label id="clone" p={[1.75, -2.75, 0.5]} anchor={[3.1, -1.9, 0.4]} />
      </Damp>

      {/* ============ Tế bào gốc biệt hoá ============ */}
      <Damp exact s={w(1)}>
        <Part id="stem">
          {([[0, 0.05, 0.2, 0.62], [-0.78, 0.42, -0.35, 0.52], [0.74, 0.46, -0.4, 0.5], [-0.6, -0.58, -0.3, 0.5], [0.66, -0.52, -0.25, 0.53]] as number[][]).map(([x, y, z, r], i) => <SoftCell key={i} p={[x, y, z]} r={r} c="#93cbd6" nuc="#5f62b8" nk={0.6} org={5} seed={i + 2} />)}
        </Part>
        <Part id="neuron"><group position={[-3.1, 1.62, 0]} rotation={[0, 0, 0.12]}><NeuronReal s={0.52} /></group></Part>
        <Part id="blood">
          <group position={[3.0, 1.6, 0]}>
            <Rbcs at={RBC} r={0.4} />
            <ImmuneCell p={[0.62, -0.62, 0.2]} s={0.42} kind="lympho" />
            {([[-0.1, -0.72, 0.3], [0.02, -0.62, 0.1], [-0.42, -0.72, 0.1]] as V3[]).map((q, i) => <mesh key={i} position={q} scale={[0.09, 0.055, 0.075]} rotation={[i, i, 0.4 * i]} castShadow><icosahedronGeometry args={[1, 4]} /><meshPhysicalMaterial color="#e6d3c6" roughness={0.6} /></mesh>)}
          </group>
        </Part>
        <Part id="muscle"><HeartMuscleCells p={[-2.95, -1.5, 0]} s={1.02} /></Part>
        <Part id="pancreas">
          {([[2.55, -1.2, 0, 0.55], [3.5, -1.12, -0.15, 0.52], [2.95, -2.02, 0.1, 0.52], [3.86, -1.98, -0.1, 0.48]] as number[][]).map(([x, y, z, r], i) => <SoftCell key={i} p={[x, y, z]} r={r} c="#e4c9a2" nuc="#7a68b4" nk={0.36} grains="#c8843a" ng={70} seed={i + 1} org={6} off={[-0.15, 0.1, 0]} />)}
        </Part>
        <CurveArrow pts={[[-1.05, 0.95, 0.2], [-1.45, 1.25, 0.25], [-1.9, 1.38, 0.2]]} c="#6f63b8" r={0.035} />
        <CurveArrow pts={[[1.05, 0.95, 0.2], [1.45, 1.25, 0.25], [1.95, 1.38, 0.2]]} c="#b8454f" r={0.035} />
        <CurveArrow pts={[[-1.0, -0.85, 0.2], [-1.3, -1.1, 0.25], [-1.62, -1.25, 0.2]]} c="#b8454f" r={0.035} />
        <CurveArrow pts={[[1.05, -0.85, 0.2], [1.4, -1.1, 0.25], [1.85, -1.25, 0.2]]} c="#c08a3a" r={0.035} />
        <Tag show={stage === 1} p={[0, -1.55, 0.6]} tone="emerald">Phân chia rồi biệt hoá</Tag>
        <Tag show={stage === 1} p={[0, -2.35, 0.6]} tone="slate">Tế bào gốc phôi: thành mọi loại tế bào</Tag>
        <Tag show={stage === 1} p={[0, -2.75, 0.6]} tone="slate">Tế bào gốc trưởng thành: chỉ thành một số loại</Tag>
        <Label id="stem" p={[0, 2.45, 0.6]} anchor={[0, 0.35, 0.7]} />
        <Label id="neuron" p={[-3.4, 2.95, 0.4]} anchor={[-3.5, 1.75, 0.2]} />
        <Label id="blood" p={[3.4, 2.95, 0.4]} anchor={[3.1, 2.2, 0.1]} />
        <Label id="muscle" p={[-3.4, -0.35, 0.5]} anchor={[-3.5, -1.05, 0.3]} />
        <Label id="pancreas" p={[4.1, -0.35, 0.5]} anchor={[3.5, -0.8, 0.4]} />
      </Damp>

      {/* ============ Nuôi cấy mô thực vật ============ */}
      <Damp exact s={w(2)}>
        <group position={[-3.05, -1.35, 0]} rotation={[0.42, 0, 0]}>
          <Part id="medium"><Dish r={1.32} lid gel="#e9e0b4" /></Part>
          <Part id="explant">
            <LeafPiece p={[-0.5, 0.16, -0.25]} rot={[0, 0.5, 0]} seed={1} w={0.42} h={0.34} />
            <LeafPiece p={[0.42, 0.16, -0.42]} rot={[0, -0.7, 0]} seed={2} w={0.38} h={0.32} />
            <LeafPiece p={[-0.1, 0.16, 0.42]} rot={[0, 1.7, 0]} seed={3} w={0.4} h={0.34} />
            <LeafPiece p={[0.72, 0.16, 0.38]} rot={[0, 0.2, 0]} seed={4} w={0.3} h={0.26} />
          </Part>
        </group>
        <group position={[0, -1.35, 0]} rotation={[0.42, 0, 0]}>
          <Dish r={1.32} lid gel="#e9e0b4" />
          <Part id="callus">
            <Callus p={[-0.42, 0.32, 0.05]} s={0.52} seed={3} />
            <Callus p={[0.55, 0.32, 0.12]} s={0.5} seed={8} green />
            <Mirabilis kind="green" h={0.32} s={0.55} flower={false} p={[0.42, 0.55, 0.1]} seed={4} />
            <Mirabilis kind="green" h={0.26} s={0.5} flower={false} p={[0.74, 0.5, 0.2]} seed={6} />
          </Part>
        </group>
        <Part id="plantlet">
          <CultureJar p={[3.05, -2.55, 0]} s={1.45} h={2.35} r={0.74}><GelRoots d={0.4} w={0.52} /><Mirabilis kind="green" h={1.05} s={0.98} flower={false} seed={2} /></CultureJar>
        </Part>
        <group>{([['auxin', -1.0, 1.6, 0.3], ['zeatin', 0.55, 1.75, 0.2], ['auxin', 0.05, 2.2, 0], ['zeatin', -0.55, 1.1, 0.6]] as ['auxin' | 'zeatin', number, number, number][]).map(([k, x, y, z], i) => <group key={i} position={[x, y, z]}><Bob amp={0.05} phase={i * 1.4}><MolReal kind={k} s={0.62} rot={[i, i * 1.7, 0.4]} /></Bob></group>)}</group>
        <CurveArrow pts={[[-1.85, -0.35, 0.6], [-1.5, -0.12, 0.65], [-1.12, -0.35, 0.6]]} c="#4f8f45" r={0.04} />
        <CurveArrow pts={[[1.15, -0.35, 0.6], [1.5, -0.12, 0.65], [1.9, -0.35, 0.6]]} c="#4f8f45" r={0.04} />
        <Tag show={stage === 2} p={[0, 2.75, 0.4]} tone="amber">Môi trường dinh dưỡng + hormone thực vật, điều kiện vô trùng</Tag>
        <Tag show={stage === 2} p={[-1.5, 0.3, 0.7]} tone="slate">Trở về trạng thái chưa phân hoá</Tag>
        <Tag show={stage === 2} p={[1.5, 0.3, 0.7]} tone="slate">Hình thành rễ, thân, lá</Tag>
        <Label id="explant" p={[-3.3, 1.9, 0.5]} anchor={[-3.45, -1.05, 0.4]} />
        <Label id="callus" p={[0, -2.8, 0.9]} anchor={[-0.4, -1.1, 0.7]} />
        <Label id="medium" p={[-3.1, -2.85, 0.9]} anchor={[-3.4, -1.75, 1.0]} />
        <Label id="plantlet" p={[3.3, 1.95, 0.5]} anchor={[3.05, -0.4, 0.5]} />
      </Damp>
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
  camera: [0, 0.45, 9.8],
  timeline: true,
  real: true,
  sceneCuts: [0, 1], // chuyển cảnh sạch, không morph: nhân bản vật nuôi / tế bào gốc / nuôi cấy mô thực vật là các ứng dụng khác nhau
  theme: 'daylight',
  autoRotate: false,
  stageInterval: 5000,
};
export default def;
