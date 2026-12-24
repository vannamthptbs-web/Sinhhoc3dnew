import React from 'react';
import { ModelDef, Part, Label } from '../engine';
import { BacteriumCut } from '../kits/vi-khuan-cat';

const parts: ModelDef['parts'] = [
  { id: 'flagellum', nameVi: 'Roi', nameEn: 'Flagellum', ipa: '/fləˈdʒeləm/', color: '#5b9bd5', descVi: 'Sợi protein xoắn lò xo, quay tròn như chân vịt nhờ động cơ ở gốc roi cắm trong màng và thành tế bào; sóng xoắn chạy dọc sợi đẩy tế bào tiến về phía trước. Vi khuẩn có thể có một hoặc vài roi.', descEn: 'A helical protein filament spun like a propeller by a motor (basal body) embedded in the membrane and wall; the rotating helix pushes the cell forwards.' },
  { id: 'pili', nameVi: 'Lông nhung', nameEn: 'Pili', ipa: '/ˈpaɪlaɪ/', color: '#a8c4d8', descVi: 'Ngắn hơn nhưng nhiều hơn roi, phủ quanh bề mặt; giúp vi khuẩn bám dính, tiếp hợp hoặc bám vào bề mặt tế bào sinh vật khác. Lông nhung không quay, không phải cơ quan vận động.', descEn: 'Shorter and more numerous than flagella, covering the surface; they help bacteria attach to surfaces and to each other. Pili do not rotate.' },
  { id: 'capsule', nameVi: 'Vỏ nhầy', nameEn: 'Capsule', ipa: '/ˈkæpsjuːl/', color: '#9db8cc', descVi: 'Lớp vỏ nhầy bao ngoài thành tế bào ở một số vi khuẩn, cấu tạo chủ yếu từ polysaccharide; giúp vi khuẩn bám dính và tránh bị tế bào bạch cầu tiêu diệt. (Màng ngoài là cấu trúc khác, chỉ có ở vi khuẩn Gram âm.)', descEn: 'A slimy capsule outside the cell wall in some bacteria, made mainly of polysaccharide; it helps attachment and protects against white blood cells.' },
  { id: 'wall', nameVi: 'Thành tế bào', nameEn: 'Cell wall', ipa: '/sel wɔːl/', color: '#e8a87c', descVi: 'Dày 10–20 nm, cấu tạo bởi peptidoglycan; giữ ổn định hình dạng và bảo vệ tế bào. Gram dương thành dày, Gram âm thành mỏng.', descEn: '10–20 nm thick, made of peptidoglycan; keeps the cell shape and protects it.' },
  { id: 'membrane', nameVi: 'Màng tế bào', nameEn: 'Plasma membrane', ipa: '/ˈplæzmə ˈmembreɪn/', color: '#d97b5a', descVi: 'Lớp kép phospholipid và protein; trao đổi chất có chọn lọc, nơi diễn ra chuyển hoá vật chất và năng lượng. Động cơ gốc roi cắm xuyên qua màng này.', descEn: 'A phospholipid bilayer with proteins; it controls exchange and is a site of energy metabolism. The flagellar motor sits in this membrane.' },
  { id: 'cytoplasm', nameVi: 'Tế bào chất', nameEn: 'Cytoplasm', ipa: '/ˈsaɪtəʊplæzəm/', color: '#e9cf8f', descVi: 'Bào tương dạng keo lỏng (chủ yếu là nước, chất hữu cơ, vô cơ), có hạt dự trữ và ribosome; nơi diễn ra phản ứng hoá sinh.', descEn: 'A jelly-like fluid with storage granules and ribosomes, where biochemical reactions take place.' },
  { id: 'nucleoid', nameVi: 'Vùng nhân', nameEn: 'Nucleoid', ipa: '/ˈnjuːkliɔɪd/', color: '#7c6fd0', descVi: 'Không có màng bao bọc, hầu hết chỉ chứa một phân tử DNA dạng vòng, mạch kép, cuộn xoắn thành khối lớn mang thông tin di truyền.', descEn: 'No membrane; contains one circular double-stranded DNA molecule coiled into a large mass that controls the cell.' },
  { id: 'plasmid', nameVi: 'Plasmid', nameEn: 'Plasmid', ipa: '/ˈplæzmɪd/', color: '#5b8fd6', descVi: 'DNA nhỏ dạng vòng, mạch kép; thường mang gene kháng kháng sinh; dùng làm vector trong kĩ thuật chuyển gene.', descEn: 'Small circular double-stranded DNA; often carries antibiotic-resistance genes; used as a vector in gene transfer.' },
  { id: 'ribosome', nameVi: 'Ribosome', nameEn: 'Ribosome', ipa: '/ˈraɪbəsəʊm/', color: '#7fa8c9', descVi: 'Bào quan duy nhất trong tế bào chất nhân sơ (10 000–100 000 hạt); nơi tổng hợp protein.', descEn: 'The only organelle in the prokaryotic cytoplasm; the site of protein synthesis.' },
];

/** Bài 7. Vi khuẩn cắt mở nửa trước; ba lớp bao (vỏ nhầy, thành, màng) thấy rõ ở mép cắt, roi quay nhờ động cơ ở gốc. */
const on = (id: string, n: React.ReactNode) => <Part id={id}>{n}</Part>;
const Scene: ModelDef['Scene'] = () => (
  <group>
    <BacteriumCut p={[1.15, 0, 0]} rot={[0.16, -0.12, 0]} on={on} />
    <Label id="flagellum" p={[-4.4, 1.25, 0.3]} anchor={[-3.6, 0.2, 0]} />
    <Label id="pili" p={[-0.9, 2.55, 0.3]} anchor={[-0.35, 1.75, -0.2]} />
    <Label id="capsule" p={[3.6, 2.4, 0.3]} anchor={[2.75, 1.32, 0.1]} />
    <Label id="wall" p={[4.95, 1.3, 0.4]} anchor={[3.42, 0.8, 0.12]} />
    <Label id="membrane" p={[5.05, 0.1, 0.4]} anchor={[3.63, 0.12, 0.1]} />
    <Label id="nucleoid" p={[1.3, 2.35, 0.5]} anchor={[1.2, 0.35, 0.05]} />
    <Label id="plasmid" p={[4.3, -2.15, 0.5]} anchor={[2.92, 0.38, 0.1]} />
    <Label id="ribosome" p={[1.7, -2.35, 0.5]} anchor={[1.35, -0.75, 0.05]} />
    <Label id="cytoplasm" p={[-1.3, -2.2, 0.5]} anchor={[-0.55, -0.55, 0.0]} />
  </group>
);

const def: ModelDef = {
  id: 'm07_prokaryote',
  titleVi: 'Tế bào nhân sơ (vi khuẩn)',
  titleEn: 'Prokaryotic cell (bacterium)',
  source: 'SGK Sinh học 10 KNTT – Bài 7, tr. 44–47',
  parts,
  Scene,
  camera: [0, 0.1, 9.8],
  theme: 'daylight',
  real: true,
  autoRotate: false,
};
export default def;
