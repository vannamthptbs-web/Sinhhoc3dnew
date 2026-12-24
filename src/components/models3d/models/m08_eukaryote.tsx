import React from 'react';
import { ModelDef, Part, Label, Damp, kf } from '../engine';
import { AnimalCell, PlantCell } from '../kits/te-bao-cat';

const ANIMAL = [0];
const PLANT = [1];

const parts: ModelDef['parts'] = [
  { id: 'membrane', nameVi: 'Màng tế bào (màng sinh chất)', nameEn: 'Plasma membrane', ipa: '/ˈplæzmə ˈmembreɪn/', color: '#e58aa5', descVi: 'Lớp kép phospholipid và protein theo mô hình khảm động; ngăn cách tế bào với môi trường, kiểm soát chất ra vào (thấm chọn lọc), tiếp nhận và truyền thông tin.', descEn: 'A phospholipid bilayer with proteins (fluid mosaic model); it is selectively permeable and receives signals.' },
  { id: 'nucleus', nameVi: 'Nhân tế bào', nameEn: 'Nucleus', ipa: '/ˈnjuːkliəs/', color: '#9a7fd4', descVi: 'Thường hình cầu, đường kính khoảng 5 µm; màng kép có nhiều lỗ; chứa chất nhiễm sắc (DNA). Là trung tâm điều khiển mọi hoạt động sống của tế bào. Ở tế bào thực vật, nhân bị không bào trung tâm ép sát thành.', descEn: 'Usually spherical, about 5 µm across, with a double membrane and pores; it contains DNA and controls the cell. In plant cells the central vacuole pushes it against the wall.' },
  { id: 'nucleolus', nameVi: 'Hạch nhân (nhân con)', nameEn: 'Nucleolus', ipa: '/njuːˈkliːələs/', color: '#c25e7e', descVi: 'Nằm trong nhân, là nơi tổng hợp các phân tử rRNA.', descEn: 'Found inside the nucleus; it is where rRNA is made.' },
  { id: 'rer', nameVi: 'Lưới nội chất hạt', nameEn: 'Rough endoplasmic reticulum', ipa: '/rʌf ˌendəʊˈplæzmɪk rɪˈtɪkjələm/', color: '#e58aa5', descVi: 'Hệ thống ống và túi dẹp nối với màng nhân, có ribosome bám; protein tổng hợp được đưa vào túi vận chuyển tới bộ máy Golgi.', descEn: 'Tubes and flat sacs joined to the nuclear envelope, studded with ribosomes; it sends proteins to the Golgi.' },
  { id: 'ser', nameVi: 'Lưới nội chất trơn', nameEn: 'Smooth endoplasmic reticulum', ipa: '/smuːð ˌendəʊˈplæzmɪk rɪˈtɪkjələm/', color: '#5fc4d4', descVi: 'Ít hoặc không có ribosome; tổng hợp lipid, chuyển hoá đường, khử độc, dự trữ Ca²⁺ (phát triển mạnh ở tế bào gan).', descEn: 'Few or no ribosomes; makes lipids, detoxifies and stores Ca²⁺ – well developed in liver cells.' },
  { id: 'ribosome', nameVi: 'Ribosome', nameEn: 'Ribosome', ipa: '/ˈraɪbəsəʊm/', color: '#d8c8e8', descVi: 'Không có màng, đường kính khoảng 150 Å, gồm rRNA và protein với 2 tiểu đơn vị; là "nhà máy" tổng hợp protein.', descEn: 'No membrane, about 150 Å, made of rRNA and protein with two subunits – the protein factory.' },
  { id: 'golgi', nameVi: 'Bộ máy Golgi', nameEn: 'Golgi apparatus', ipa: '/ˈɡɒldʒi ˌæpəˈreɪtəs/', color: '#e8a13c', descVi: 'Các túi dẹp xếp song song, tách rời; chế biến, lắp ráp, đóng gói và phân phối protein, lipid.', descEn: 'Stacked, separate flat sacs that modify, package and send out proteins and lipids.' },
  { id: 'mito', nameVi: 'Ti thể', nameEn: 'Mitochondrion', ipa: '/ˌmaɪtəˈkɒndriən/', color: '#e87a3c', descVi: 'Màng kép, màng trong gấp nếp thành mào (cristae); chứa DNA và ribosome riêng; "nhà máy điện" tổng hợp ATP.', descEn: 'Double membrane with folded cristae; has its own DNA and ribosomes – the power plant that makes ATP.' },
  { id: 'lysosome', nameVi: 'Lysosome', nameEn: 'Lysosome', ipa: '/ˈlaɪsəsəʊm/', color: '#a87fd4', stages: ANIMAL, descVi: 'Túi màng đơn chứa enzyme thuỷ phân; hình thành từ bộ máy Golgi; tái chế bào quan hỏng, tiêu hoá thức ăn theo thực bào (có ở tế bào động vật).', descEn: 'A single-membrane sac of digestive enzymes formed from the Golgi; it recycles old organelles (animal cells).' },
  { id: 'peroxisome', nameVi: 'Peroxisome', nameEn: 'Peroxisome', ipa: '/pəˈrɒksɪsəʊm/', color: '#8fc45a', descVi: 'Hình cầu, màng đơn; chứa enzyme phân giải H₂O₂, khử độc và chuyển hoá lipid.', descEn: 'A small single-membrane sphere with enzymes that break down H₂O₂ and lipids.' },
  { id: 'centrosome', nameVi: 'Trung thể', nameEn: 'Centrosome', ipa: '/ˈsentrəsəʊm/', color: '#e58aa5', stages: ANIMAL, descVi: 'Gồm 2 trung tử xếp vuông góc, mỗi trung tử gồm nhiều bộ ba vi ống; hình thành thoi phân bào (tế bào động vật).', descEn: 'Two centrioles at right angles made of microtubule triplets; it forms the spindle (animal cells).' },
  { id: 'cytoskeleton', nameVi: 'Khung xương tế bào', nameEn: 'Cytoskeleton', ipa: '/ˌsaɪtəʊˈskelɪtn/', color: '#8fb8c9', descVi: 'Mạng vi sợi, sợi trung gian và vi ống; nâng đỡ, duy trì hình dạng, neo giữ bào quan, hỗ trợ di chuyển.', descEn: 'Microfilaments, intermediate filaments and microtubules that support the cell and anchor organelles.' },
  { id: 'wall', nameVi: 'Thành tế bào', nameEn: 'Cell wall', ipa: '/sel wɔːl/', color: '#7ab648', stages: PLANT, descVi: 'Ở thực vật cấu tạo từ cellulose (gia cố lignin); ở nấm là chitin. Chức năng bảo vệ, định hình tế bào.', descEn: 'Made of cellulose in plants (chitin in fungi); it protects the cell and gives it shape.' },
  { id: 'chloroplast', nameVi: 'Lục lạp', nameEn: 'Chloroplast', ipa: '/ˈklɒrəplɑːst/', color: '#4da33c', stages: PLANT, descVi: 'Màng kép; bên trong có thylakoid chứa diệp lục xếp chồng thành granum, chất nền stroma; nơi quang hợp. Lục lạp được dòng chảy tế bào chất chở chạy quanh rìa tế bào.', descEn: 'Double membrane with stacks of thylakoids (grana) in the stroma; the site of photosynthesis. Cytoplasmic streaming carries chloroplasts around the cell edge.' },
  { id: 'vacuole', nameVi: 'Không bào trung tâm', nameEn: 'Central vacuole', ipa: '/ˈsentrəl ˈvækjuəʊl/', color: '#8fc8dd', stages: PLANT, descVi: 'Một lớp màng; không bào lớn giữa tế bào thực vật giúp điều hoà áp suất thẩm thấu, chứa sắc tố, chất dự trữ, chất thải và ép nhân cùng bào quan sát thành.', descEn: 'A large single-membrane sac in plant cells that controls osmotic pressure, stores substances and pushes the nucleus against the wall.' },
];

/** Bài 8. Hai tế bào cắt mở phía trước; mỗi bào quan cũng cắt để thấy cấu tạo bên trong. */
const ID: Record<string, string> = { centro: 'centrosome', lyso: 'lysosome', ribo: 'ribosome', cyto: 'cytoskeleton', pero: 'peroxisome', chloro: 'chloroplast' };
const on = (id: string, n: React.ReactNode) => <Part id={ID[id] ?? id}>{n}</Part>;

const Scene: ModelDef['Scene'] = ({ stage, t }) => (
  <group>
    <Damp exact s={kf(t, [1, 0])}><AnimalCell s={0.98} on={on} /></Damp>
    <Damp exact s={kf(t, [0, 1])}><PlantCell s={0.96} on={on} /></Damp>
    <Label id="membrane" p={[-4.0, 2.3, 0.6]} anchor={[-2.05, 1.3, 0.75]} at={{ 1: { p: [-0.9, 3.05, 0.6], anchor: [-0.6, 2.0, 0.9] } }} />
    <Label id="wall" p={[3.6, 2.85, 0.6]} anchor={[2.9, 1.95, 0.8]} />
    <Label id="nucleus" p={[-4.2, 0.95, 0.9]} anchor={[-1.15, 0.6, 0.5]} at={{ 1: { p: [-4.7, 1.6, 0.9], anchor: [-2.45, 0.85, 0.4] } }} />
    <Label id="nucleolus" p={[-4.2, 0.2, 0.9]} anchor={[-0.55, 0.25, 0.5]} onlySelected at={{ 1: { p: [-4.7, 0.6, 0.9], anchor: [-2.05, 0.5, 0.4] } }} />
    <Label id="rer" p={[-4.2, -0.6, 0.9]} anchor={[-1.75, -0.4, 0.5]} at={{ 1: { p: [-4.8, -0.35, 0.9], anchor: [-2.7, -0.15, 0.4] } }} />
    <Label id="ser" p={[4.1, -1.75, 0.9]} anchor={[1.5, -1.25, 0.3]} at={{ 1: { p: [-3.3, 2.9, 0.9], anchor: [-2.65, 1.4, 0.4] } }} />
    <Label id="golgi" p={[4.0, 1.05, 0.9]} anchor={[1.65, 0.55, 0.6]} at={{ 1: { p: [-4.7, -1.5, 0.9], anchor: [-1.75, -0.62, 0.7] } }} />
    <Label id="mito" p={[-3.7, -2.1, 0.9]} anchor={[-1.8, -1.1, 0.5]} at={{ 1: { p: [-3.4, -2.65, 0.9], anchor: [-2.6, -1.3, 0.5] } }} />
    <Label id="lysosome" p={[-2.1, 2.95, 0.9]} anchor={[-1.32, 1.52, 0.4]} />
    <Label id="centrosome" p={[1.5, 2.95, 0.9]} anchor={[0.7, 0.72, 0.6]} />
    <Label id="peroxisome" p={[3.5, 2.2, 0.9]} anchor={[1.6, 1.4, 0.4]} onlySelected={stage === 1} at={{ 1: { p: [-1.9, -2.95, 0.9], anchor: [-1.5, -1.3, 0.5] } }} />
    <Label id="ribosome" p={[4.2, -0.4, 0.9]} anchor={[2.1, -0.9, 0.2]} onlySelected at={{ 1: { p: [0.4, -2.95, 0.9], anchor: [-0.6, -1.1, 0.2] } }} />
    <Label id="cytoskeleton" p={[0.2, -2.95, 0.9]} anchor={[-0.6, -1.2, 0.0]} onlySelected />
    <Label id="vacuole" p={[4.7, -0.1, 0.9]} anchor={[1.4, -0.1, 0.8]} />
    <Label id="chloroplast" p={[3.6, -2.65, 0.9]} anchor={[1.62, -1.6, 0.4]} />
  </group>
);

const def: ModelDef = {
  id: 'm08_eukaryote',
  titleVi: 'Tế bào nhân thực: động vật và thực vật',
  titleEn: 'Eukaryotic cells: animal and plant',
  source: 'SGK Sinh học 10 KNTT – Bài 8, tr. 48–60',
  parts,
  stages: [
    { titleVi: 'Tế bào động vật', titleEn: 'Animal cell', descVi: 'Có nhân chính thức, hệ thống nội màng, ti thể, lysosome, trung thể, khung xương tế bào; không có thành tế bào. Màng tế bào mềm, bào quan trôi nhẹ trong tế bào chất.', descEn: 'It has a true nucleus, an endomembrane system, mitochondria, lysosomes and a centrosome, but no cell wall.' },
    { titleVi: 'Tế bào thực vật', titleEn: 'Plant cell', descVi: 'Có thêm thành tế bào cellulose, lục lạp và không bào trung tâm lớn ép nhân sát thành; dòng chảy tế bào chất chở lục lạp chạy quanh rìa; không có trung thể.', descEn: 'It also has a cellulose cell wall, chloroplasts and a large central vacuole pushing the nucleus to the wall; cytoplasmic streaming carries chloroplasts around the edge; no centrosome.' },
  ],
  Scene,
  camera: [0, 0.1, 9.8],
  timeline: true,
  sceneCuts: [0], // chuyển cảnh sạch, không morph: tế bào động vật ↔ tế bào thực vật là hai đối tượng khác nhau, không morph trộn
  real: true,
  theme: 'daylight',
  autoRotate: false,
  stageInterval: 6000,
};
export default def;
