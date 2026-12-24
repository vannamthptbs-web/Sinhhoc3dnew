import React from 'react';
import { ModelDef, Part, Label, Tag, Damp, kf } from '../engine';
import { RealAnimal } from '../kits/animals-real';
import { Meadow, RealPlant } from '../kits/canh-that';
import { Board, QuadratFrame, TransectLine, RottenLog, word } from '../kits/sinh-thai';
import { SeaBlock } from '../kits/sinh-thai2';
import { Stump, Bin, PlasticBottle, Sapling } from '../kits/sinh-thai3';

/** Bài 35 Sinh 12 – Dự án bảo tồn, phục hồi hệ sinh thái địa phương. */
const parts: ModelDef['parts'] = [
  { id: 'khao_sat', nameVi: 'Khảo sát hiện trạng', nameEn: 'Field survey', ipa: '/fiːld ˈsɜːveɪ/', color: '#0284c7', stages: [0], descVi: 'Quan sát, đếm đo, ảnh có ngày, phỏng vấn cộng đồng địa phương.', descEn: 'Observe, count, photograph, interview.' },
  { id: 'nguyen_nhan', nameVi: 'Phân tích nguyên nhân', nameEn: 'Root causes', ipa: '/ruːt kɔːz/', color: '#dc2626', stages: [1], descVi: 'Nguyên nhân trực tiếp, sâu xa và các bên liên quan.', descEn: 'Direct and root causes, stakeholders.' },
  { id: 'giai_phap', nameVi: 'Giải pháp khả thi', nameEn: 'Feasible solutions', ipa: '/ˈfiːzəbl səˈluːʃn/', color: '#16a34a', stages: [2], descVi: 'Trồng cây bản địa, dọn rác, tuyên truyền, hài hoà sinh kế.', descEn: 'Native trees, clean-up, livelihoods.' },
  { id: 'bao_cao', nameVi: 'Báo cáo – theo dõi', nameEn: 'Report and follow-up', ipa: '/rɪˈpɔːt ənd ˈfɒləʊʌp/', color: '#db2777', stages: [3], descVi: 'Trình bày có bằng chứng, truyền thông, theo dõi kết quả lâu dài.', descEn: 'Evidence-based report and follow-up.' },
];

/** Cùng một khúc suối ở ba thời điểm: 0 hiện trạng, 1 bị tàn phá, 2 đang phục hồi */
const Land: React.FC<{ n: 0 | 1 | 2 }> = ({ n }) => (
  <group>
    <Meadow p={[-2.55, -2.0, 0]} w={5.6} d={4.6} grass={n === 1 ? 500 : 1500} len={n === 1 ? 0.12 : 0.2} dry={n === 1} seed={145} />
    <SeaBlock p={[2.2, -2.02, 0]} w={2.3} d={4.3} h={0.45} />
    <Meadow p={[4.45, -2.0, 0]} w={2.7} d={4.4} grass={650} len={0.18} seed={146} />
    {n === 0 && <><RealPlant id="oak" h={3.9} p={[-4.3, -2.0, -1.0]} /><RealPlant id="ash" h={3.5} p={[-2.7, -2.0, -1.4]} /><RealPlant id="oak" h={3.2} p={[-1.1, -2.0, -1.0]} rotY={2} /></>}
    <RealPlant id={n === 1 ? 'bush' : 'ash'} h={n === 1 ? 0.8 : 2.6} p={[4.7, -2.0, -1.1]} />
    <RealAnimal id="fish" size={0.85} position={[2.25, n === 1 ? -1.88 : -2.1, 0.2]} rotation={n === 1 ? [1.4, 0.4, 0] : [0, 1.2, 0]} ground={false} />
  </group>
);
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="khao_sat"><Land n={0} /><QuadratFrame p={[-2.2, -1.92, 0.95]} a={1.3} grid={3} /><TransectLine a={[-4.7, -2.0, 1.5]} b={[-0.4, -2.0, 1.75]} n={5} /><RealAnimal id="deer" size={1.35} position={[-3.8, -2.0, 0.3]} rotation={[0, 0.3, 0]} /></Part>
        <Tag show={stage === 0} p={[-2.0, 2.3, 0]} tone="emerald">Rừng và suối ở địa phương</Tag><Tag show={stage === 0} p={[-2.2, -0.75, 1.0]} tone="sky">Ô mẫu, tuyến khảo sát: đếm, đo, chụp ảnh</Tag><Tag show={stage === 0} p={[0, -2.95, 0.9]} tone="amber">Xin phép, đi theo nhóm, ghi đúng những gì thấy</Tag>
      </Damp>
      <Damp exact s={w(1)}>
        <Part id="nguyen_nhan"><Land n={1} />{([[-4.2, 0.5, 0.6], [-3.1, -0.4, 0.7], [-2.0, 0.6, 0.62], [-1.0, -0.6, 0.66]] as number[][]).map(([x, z, k], i) => <Stump key={i} p={[x, -2.0, z]} s={k} rot={[0, i * 1.7, 0]} />)}<RottenLog p={[-2.6, -1.72, -1.1]} rot={[0, 0.25, 0]} len={2.4} /><PlasticBottle p={[2.6, -1.8, 0.35]} s={0.62} rot={[0, 0.6, 1.5]} /><PlasticBottle p={[2.75, -1.8, -0.5]} s={0.62} rot={[0, -0.8, 1.5]} c="#bfe0c8" /><PlasticBottle p={[1.9, -1.8, 0.9]} s={0.62} rot={[0, 1.7, 1.5]} /><PlasticBottle p={[-0.35, -1.88, 0.95]} s={0.58} rot={[0, 0.5, 1.5]} /></Part>
        <Tag show={stage === 1} p={[-2.6, -0.2, 0.3]} tone="rose">Trực tiếp: chặt cây làm đất trôi</Tag><Tag show={stage === 1} p={[2.5, -0.75, 0.6]} tone="emerald">Trực tiếp: rác, nước thải xuống suối</Tag><Tag show={stage === 1} p={[0, -2.95, 0.9]} tone="slate">Sâu xa: thiếu việc làm, thiếu hiểu biết, quản lí chưa chặt</Tag>
      </Damp>
      <Damp exact s={w(2)}>
        <Part id="giai_phap"><Land n={2} />{([[-4.3, 0.7], [-3.4, 0.2], [-2.5, 0.8], [-1.6, 0.25], [-0.7, 0.85], [-3.0, -0.7], [-1.9, -0.7]] as [number, number][]).map(([x, z], i) => <Sapling key={i} p={[x, -2.0, z]} s={0.9} seed={i + 1} />)}<Bin p={[4.0, -2.0, 0.6]} s={0.72} c="#3f8f4f" /><Bin p={[4.65, -2.0, 0.45]} s={0.72} c="#2f7dc0" /><Bin p={[5.25, -2.0, 0.3]} s={0.72} c="#d08a2b" /></Part>
        <Tag show={stage === 2} p={[-2.6, -0.1, 0.4]} tone="emerald">Trồng và chăm cây bản địa</Tag><Tag show={stage === 2} p={[4.1, -0.65, 0.6]} tone="sky">Dọn rác, phân loại tại nguồn</Tag><Tag show={stage === 2} p={[0, -2.95, 0.9]} tone="amber">Ghi rõ: ai làm, khi nào, đo kết quả bằng gì</Tag>
      </Damp>
      <Damp exact s={w(3)}>
        <Part id="bao_cao">
          <Board p={[-2.4, 0.5, 0]} w={5.0} h={4.0} k="b35-poster" draw={(x, W, He) => { x.fillStyle = '#e7f1ea'; x.fillRect(0, 0, W, He); x.fillStyle = '#1f5a3c'; x.fillRect(0, 0, W, 190); word(x, 'CỨU LẤY CON SUỐI QUÊ EM', W / 2, 125, '#ffffff', 80, 700); ([['1. Hiện trạng', '#b3452f'], ['2. Nguyên nhân', '#b9791f'], ['3. Giải pháp', '#2f7d4f'], ['4. Theo dõi', '#2a6b96']] as [string, string][]).forEach(([n, c], i) => { const X = 60 + (i % 2) * (W / 2 - 25), Y = 240 + Math.floor(i / 2) * 460; x.fillStyle = '#ffffff'; x.fillRect(X, Y, W / 2 - 95, 420); x.fillStyle = c; x.fillRect(X, Y, W / 2 - 95, 100); word(x, n, X + 34, Y + 70, '#ffffff', 56, 700, 'left'); x.strokeStyle = '#b8c2c9'; x.lineWidth = 4; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(X + 34, Y + 175 + k * 66); x.lineTo(X + W / 2 - 130, Y + 175 + k * 66); x.stroke(); } }); }} />
          <Meadow p={[3.1, -1.75, 0]} w={4.0} d={2.9} grass={900} len={0.18} seed={148} /><RealPlant id="oak" h={3.2} p={[4.0, -1.75, -0.6]} /><RealPlant id="ash" h={2.7} p={[2.5, -1.75, -0.7]} /><RealPlant id="bush" h={0.8} p={[3.2, -1.75, 0.3]} /><RealAnimal id="rabbit" size={0.8} position={[2.3, -1.75, 0.8]} rotation={[0, Math.PI, 0]} /><RealAnimal id="crow" size={0.6} position={[4.2, -1.75, 0.8]} rotation={[0, -0.7, 0]} />
        </Part>
        <Tag show={stage === 3} p={[-2.4, -2.05, 0.4]} tone="slate">Poster: chỗ kẻ dòng để nhóm tự điền bằng chứng</Tag><Tag show={stage === 3} p={[3.1, 1.8, 0]} tone="emerald">Theo dõi nhiều năm: tỉ lệ cây sống, lượng rác giảm</Tag>
      </Damp>
      <Label id="khao_sat" p={[1.4, 1.5, 0.4]} anchor={[-1.7, -1.7, 0.9]} onlySelected /><Label id="nguyen_nhan" p={[-4.0, 1.2, 0.4]} anchor={[-3.1, -1.4, -0.3]} onlySelected /><Label id="giai_phap" p={[-4.0, 1.2, 0.4]} anchor={[-3.4, -1.2, 0.3]} onlySelected /><Label id="bao_cao" p={[0.9, 3.1, 0.4]} anchor={[-0.4, 2.0, 0.2]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m35_local_conservation_project',
  titleVi: 'Dự án: Bảo tồn và phục hồi hệ sinh thái tại địa phương',
  titleEn: 'Project: Local Ecosystem Conservation and Restoration',
  source: 'SGK Sinh học 12 KNTT – Bài 35',
  parts,
  stages: [
    { titleVi: 'Khảo sát hiện trạng', titleEn: 'Field survey', descVi: 'Quan sát, đếm đo, ảnh, phỏng vấn.', descEn: 'Observe, count, interview.' },
    { titleVi: 'Phân tích nguyên nhân', titleEn: 'Root causes', descVi: 'Trực tiếp, sâu xa, bên liên quan.', descEn: 'Causes and stakeholders.' },
    { titleVi: 'Giải pháp khả thi', titleEn: 'Feasible solutions', descVi: 'Cây bản địa, dọn rác, sinh kế bền vững.', descEn: 'Native trees and clean-up.' },
    { titleVi: 'Báo cáo, theo dõi', titleEn: 'Report and follow-up', descVi: 'Bằng chứng, truyền thông, duy trì lâu dài.', descEn: 'Evidence and long-term follow-up.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
