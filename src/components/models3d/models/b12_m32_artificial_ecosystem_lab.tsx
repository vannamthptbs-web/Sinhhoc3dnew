import React from 'react';
import { ModelDef, Part, Label, Tag, Damp, Bob, kf } from '../engine';
import { RealAnimal } from '../kits/animals-real';
import { Meadow, RealPlant, Branch } from '../kits/canh-that';
import { Rock, Board, Daisies, CurveArrow, word } from '../kits/sinh-thai';
import { SoilBlock, Terrarium } from '../kits/sinh-thai2';
import { WaterTank } from '../kits/phat-trien';

/** Bài 32 Sinh 12 – Thực hành thiết kế hệ sinh thái nhân tạo. */
const parts: ModelDef['parts'] = [
  { id: 'thiet_ke', nameVi: 'Thiết kế hệ nhân tạo', nameEn: 'Designing the system', ipa: '/dɪˈzaɪnɪŋ ðə ˈsɪstəm/', color: '#0284c7', stages: [0], descVi: 'Chọn mục tiêu, quy mô, loài bản địa phù hợp và đủ ba nhóm dinh dưỡng.', descEn: 'Choose goals, scale and suitable native species.' },
  { id: 'be_thuy_sinh', nameVi: 'Bể thuỷ sinh', nameEn: 'Aquarium ecosystem', ipa: '/əˈkweəriəm ˈiːkəʊsɪstəm/', color: '#0891b2', stages: [1], descVi: 'Cây tạo O₂, cá – tép tiêu thụ, vi khuẩn phân giải chất thải.', descEn: 'Plants, fish and bacteria balance the tank.' },
  { id: 'terrarium_vuon', nameVi: 'Terrarium và vườn nhỏ', nameEn: 'Terrarium and garden', ipa: '/təˈreəriəm ənd ˈɡɑːdən/', color: '#16a34a', stages: [2], descVi: 'Chu trình nước thu nhỏ, cây – côn trùng thụ phấn – giun, vi sinh vật trong đất.', descEn: 'A mini water cycle with plants and pollinators.' },
  { id: 'theo_doi', nameVi: 'Theo dõi – điều chỉnh', nameEn: 'Monitoring and adjustment', ipa: '/ˈmɒnɪtərɪŋ ənd əˈdʒʌstmənt/', color: '#db2777', stages: [3], descVi: 'Nhật kí, ảnh, số đo thật; điều chỉnh từng yếu tố khi mất cân bằng.', descEn: 'Record real data and adjust one factor at a time.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* 1. Ba nhóm dinh dưỡng cần có */}
      <Damp exact s={w(0)}>
        <Part id="thiet_ke">
          <WaterTank p={[-2.55, -2.1, 0]} w={4.3} h={2.4} d={2.0} level={0.78}><RealAnimal id="fish" size={0.95} position={[-0.5, 1.05, 0.35]} rotation={[0, 0.2, 0]} ground={false} /><RealAnimal id="fish" size={0.75} position={[0.7, 1.35, -0.2]} rotation={[0, Math.PI + 0.3, 0]} ground={false} /><RealAnimal id="snail" size={0.5} position={[1.0, 0.18, 0.55]} rotation={[0, 2.8, 0]} /></WaterTank>
          <Terrarium p={[2.75, -2.1, 0]} s={1.32} />
        </Part>
        <Tag show={stage === 0} p={[-2.55, 0.95, 0]} tone="sky">Bể thuỷ sinh</Tag><Tag show={stage === 0} p={[2.75, 1.95, 0]} tone="emerald">Bình cây kín (terrarium)</Tag>
        <Tag show={stage === 0} p={[0, -2.85, 0.6]} tone="amber">Cần đủ: sinh vật sản xuất, tiêu thụ, phân giải và nguồn sáng</Tag>
      </Damp>

      {/* 2. Bể thuỷ sinh */}
      <Damp exact s={w(1)}>
        <Part id="be_thuy_sinh">
          <WaterTank p={[0, -2.3, 0]} w={7.2} h={3.7} d={2.4} level={0.82}>
            <RealAnimal id="fish" size={1.7} position={[-0.6, 1.95, 0.3]} rotation={[0, 0.15, 0]} ground={false} /><RealAnimal id="fish" size={1.25} position={[1.7, 1.35, -0.2]} rotation={[0, Math.PI + 0.25, 0]} ground={false} /><RealAnimal id="fish" size={1.05} position={[0.6, 2.45, -0.5]} rotation={[0, -0.3, 0]} ground={false} />
            <RealAnimal id="snail" size={0.75} position={[0.9, 0.18, 0.75]} rotation={[0, 2.8, 0]} /><Branch p={[1.7, 0.75, -0.3]} len={2.6} r={0.15} rot={[0.1, 0, 1.0]} /><Rock p={[-1.4, 0.35, 0.2]} s={0.42} seed={5} moss />
          </WaterTank>
          <CurveArrow pts={[[-2.7, -0.2, 0.9], [-1.9, 0.35, 1.0], [-1.1, 0.15, 0.9]]} c="#3b82b0" r={0.035} /><CurveArrow pts={[[-0.7, -0.95, 0.9], [-1.5, -1.3, 1.0], [-2.5, -1.15, 0.9]]} c="#6b7280" r={0.035} />
        </Part>
        <Tag show={stage === 1} p={[-1.9, 0.75, 1.1]} tone="sky">Cây thải O₂</Tag><Tag show={stage === 1} p={[-1.6, -1.65, 1.1]} tone="slate">Cá thải CO₂, phân</Tag>
        <Tag show={stage === 1} p={[2.1, -2.0, 1.2]} tone="rose">Vi khuẩn trong sỏi phân giải phân cá</Tag>
        <Tag show={stage === 1} p={[0, -3.0, 0.6]} tone="amber">Cho ăn vừa đủ, thừa thức ăn làm nước bẩn</Tag>
      </Damp>

      {/* 3. Terrarium và vườn */}
      <Damp exact s={w(2)}>
        <Part id="terrarium_vuon">
          <Terrarium p={[-2.6, -2.2, 0]} s={1.72} />
          <CurveArrow pts={[[-3.5, -0.7, 1.5], [-3.65, 0.3, 1.6], [-3.1, 1.15, 1.4]]} c="#3b82b0" r={0.035} /><CurveArrow pts={[[-2.0, 1.1, 1.4], [-1.55, 0.3, 1.6], [-1.75, -0.7, 1.5]]} c="#3b82b0" r={0.035} />
          <SoilBlock p={[2.6, -1.85, 0]} w={4.5} h={0.8} d={2.4} /><Meadow p={[2.6, -1.78, 0]} w={4.6} d={2.5} grass={800} len={0.16} seed={81} />
          <RealPlant id="bush" h={1.5} p={[1.2, -1.8, -0.4]} /><Daisies p={[2.9, -1.76, 0.4]} at={[[-0.6, 0], [0, 0.2], [0.6, -0.1], [1.1, 0.25]]} h={0.95} r={0.28} c="#f7c7dd" />
          <Bob amp={0.05}><RealAnimal id="bee" size={0.55} position={[3.1, -0.45, 0.85]} rotation={[0.2, -0.4, 0]} ground={false} /></Bob>
        </Part>
        <Tag show={stage === 2} p={[-4.5, 0.35, 1.0]} tone="sky">Hơi nước bay lên</Tag><Tag show={stage === 2} p={[-0.65, 0.35, 1.0]} tone="sky">Đọng giọt, rơi xuống</Tag>
        <Tag show={stage === 2} p={[2.9, 0.4, 0.6]} tone="emerald">Vườn: ong thụ phấn cho hoa</Tag><Tag show={stage === 2} p={[2.6, -2.95, 0.8]} tone="amber">Giun, vi sinh vật làm đất tơi xốp</Tag>
      </Damp>

      {/* 4. Theo dõi */}
      <Damp exact s={w(3)}>
        <Part id="theo_doi">
          <WaterTank p={[-2.75, -1.95, 0]} w={4.0} h={2.6} d={1.9} level={0.8}><RealAnimal id="fish" size={1.05} position={[-0.3, 1.25, 0.3]} rotation={[0, 0.2, 0]} ground={false} /><RealAnimal id="snail" size={0.5} position={[1.0, 0.18, 0.5]} rotation={[0, 2.8, 0]} /></WaterTank>
          <Board p={[2.3, 0.2, 0]} w={5.0} h={4.1} k="b32-nhatki" draw={(x, W, He) => {
            word(x, 'NHẬT KÍ THEO DÕI', W / 2, 96, '#14303f', 66, 700); const c = [60, 300, 610, 900, 1180, W - 60], y0 = 150, rh = 150; x.fillStyle = '#dbe7f3'; x.fillRect(c[0], y0, c[5] - c[0], rh); x.strokeStyle = '#46607e'; x.lineWidth = 4;
            for (let r = 0; r <= 6; r++) { x.beginPath(); x.moveTo(c[0], y0 + r * rh); x.lineTo(c[5], y0 + r * rh); x.stroke(); } c.forEach(a => { x.beginPath(); x.moveTo(a, y0); x.lineTo(a, y0 + 6 * rh); x.stroke(); });
            ['Ngày', 'Nhiệt độ', 'Độ trong', 'Cây', 'Con vật'].forEach((n, i) => word(x, n, (c[i] + c[i + 1]) / 2, y0 + 94, '#14303f', 48, 700));
          }} />
        </Part>
        <Tag show={stage === 3} p={[-2.75, 1.15, 0]} tone="sky">Nước trong? Cây xanh? Cá khoẻ?</Tag>
        <Tag show={stage === 3} p={[2.3, -2.3, 0.4]} tone="slate">Mỗi lần chỉ đổi một yếu tố rồi ghi kết quả</Tag>
        <Tag show={stage === 3} p={[0, -3.0, 0.6]} tone="rose">Không thả sinh vật nuôi ra tự nhiên</Tag>
      </Damp>

      <Label id="thiet_ke" p={[0.2, 2.6, 0.4]} anchor={[-1.0, 0.2, 0.6]} onlySelected />
      <Label id="be_thuy_sinh" p={[2.9, 2.3, 0.4]} anchor={[2.4, 1.2, 0.8]} onlySelected />
      <Label id="terrarium_vuon" p={[0.2, 2.4, 0.4]} anchor={[-1.9, 1.3, 0.8]} onlySelected />
      <Label id="theo_doi" p={[-0.4, 2.7, 0.4]} anchor={[0.4, 1.8, 0.2]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m32_artificial_ecosystem_lab',
  titleVi: 'Thực hành: Thiết kế một hệ sinh thái nhân tạo',
  titleEn: 'Practical: Designing an Artificial Ecosystem',
  source: 'SGK Sinh học 12 KNTT – Bài 32',
  parts,
  stages: [
    { titleVi: 'Thiết kế', titleEn: 'Design', descVi: 'Mục tiêu, quy mô, loài bản địa, đủ ba nhóm dinh dưỡng.', descEn: 'Goals, scale and suitable species.' },
    { titleVi: 'Bể thuỷ sinh', titleEn: 'Aquarium', descVi: 'Cây, cá – tép, vi khuẩn cân bằng O₂, CO₂, chất thải.', descEn: 'Plants, fish and bacteria in balance.' },
    { titleVi: 'Terrarium và vườn', titleEn: 'Terrarium and garden', descVi: 'Chu trình nước thu nhỏ, thụ phấn, phân giải trong đất.', descEn: 'Mini water cycle and pollination.' },
    { titleVi: 'Theo dõi, điều chỉnh', titleEn: 'Monitor and adjust', descVi: 'Nhật kí số liệu thật, chỉnh từng yếu tố.', descEn: 'Real records, one adjustment at a time.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
