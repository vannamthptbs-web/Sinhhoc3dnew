import React from 'react';
import { ModelDef, Part, Label, Tag, Arrow, Damp, kf } from '../engine';
import { SunGlow } from '../kits/nature';
import { Board, word } from '../kits/sinh-thai';
import { BeanPot, SeedJar } from '../kits/sinh-thai3';

/** Bài 17 Sinh 12 – Thực hành thường biến ở cây trồng. */
import { woodTex } from '../kits/canh-that';
import { Ruler } from '../kits/phat-trien';
const parts: ModelDef['parts'] = [
  { id: 'bo_tri', nameVi: 'Bố trí đối chứng – thí nghiệm', nameEn: 'Control and treatment setup', ipa: '/kənˈtrəʊl ənd ˈtriːtmənt ˈsetʌp/', color: '#0284c7', stages: [0], descVi: 'Cùng giống, cùng đất, chỉ thay đổi một nhân tố; có đối chứng và lặp lại.', descEn: 'Same cultivar, one variable changed, with control and replicates.' },
  { id: 'dieu_kien', nameVi: 'Điều kiện môi trường khác nhau', nameEn: 'Different environments', ipa: '/ˈdɪfərənt ɪnˈvaɪrənmənts/', color: '#f59e0b', stages: [1], descVi: 'Đủ sáng, thiếu sáng, thiếu nước hoặc thiếu phân tạo kiểu hình khác nhau.', descEn: 'Light, water and nutrients alter phenotype.' },
  { id: 'do_dac', nameVi: 'Đo chiều cao, đếm lá', nameEn: 'Measuring growth', ipa: '/ˈmeʒərɪŋ ɡrəʊθ/', color: '#16a34a', stages: [2], descVi: 'Đo định kì cùng cách, ghi bảng số liệu, tính trung bình, vẽ biểu đồ.', descEn: 'Measure regularly, average data, draw charts.' },
  { id: 'ket_luan', nameVi: 'Kết luận thường biến', nameEn: 'Conclusion: plasticity', ipa: '/kənˈkluːʒn plæˈstɪsəti/', color: '#db2777', stages: [3], descVi: 'Cùng kiểu gene, kiểu hình khác do môi trường; thường biến không di truyền.', descEn: 'Same genotype, different phenotype; not inherited.' },
];

/** Bàn gỗ đặt chậu */
const Table3: React.FC = () => <mesh position={[0, -1.78, 0]} castShadow receiveShadow><boxGeometry args={[10.6, 0.2, 2.2]} /><meshStandardMaterial map={woodTex()} color="#d9bd98" roughness={0.7} /></mesh>;
const H = Math.PI / 2;
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* 1. Bố trí */}
      <Damp exact s={w(0)}>
        <Part id="bo_tri">
          <Table3 />
          {[-4.2, -2.95, -1.7].map((x, i) => <BeanPot key={x} p={[x, -1.65, 0]} s={0.8} state="good" h={0.95} seed={i + 2} />)}
          {[1.7, 2.95, 4.2].map((x, i) => <BeanPot key={x} p={[x, -1.65, 0]} s={0.8} state="good" h={0.95} seed={i + 2} />)}
          <SunGlow p={[-4.6, 2.9, -0.5]} target={[-3.0, 0, 0]} />
          <mesh position={[2.95, -0.55, -0.72]} castShadow receiveShadow><boxGeometry args={[4.1, 2.3, 0.07]} /><meshStandardMaterial color="#8a6845" roughness={0.95} /></mesh><mesh position={[2.95, 0.6, -0.05]} castShadow receiveShadow><boxGeometry args={[4.1, 0.07, 1.4]} /><meshStandardMaterial color="#a07c55" roughness={0.95} /></mesh><mesh position={[4.98, -0.55, -0.05]} castShadow><boxGeometry args={[0.07, 2.3, 1.4]} /><meshStandardMaterial color="#94714b" roughness={0.95} /></mesh><mesh position={[0.92, -0.55, -0.05]} castShadow><boxGeometry args={[0.07, 2.3, 1.4]} /><meshStandardMaterial color="#94714b" roughness={0.95} /></mesh>
        </Part>
        <Tag show={stage === 0} p={[-2.95, 1.0, 0]} tone="sky">Đối chứng: 3 chậu, đủ sáng</Tag><Tag show={stage === 0} p={[2.95, 1.2, 0]} tone="amber">Thí nghiệm: 3 chậu, che bớt sáng</Tag>
        <Tag show={stage === 0} p={[0, -2.85, 0.8]} tone="slate">Cùng giống, cùng đất, cùng lượng nước; chỉ khác ánh sáng</Tag>
      </Damp>

      {/* 2. Kết quả ở ba điều kiện */}
      <Damp exact s={w(1)}>
        <Part id="dieu_kien"><Table3 /><BeanPot p={[-3.3, -1.65, 0]} s={1.1} state="good" seed={5} /><BeanPot p={[0, -1.65, 0]} s={1.1} state="dark" seed={5} /><BeanPot p={[3.3, -1.65, 0]} s={1.1} state="dry" seed={5} /></Part>
        <Tag show={stage === 1} p={[-3.3, -2.85, 0.8]} tone="emerald">Đủ sáng, đủ nước: thân chắc, lá xanh đậm</Tag><Tag show={stage === 1} p={[0, 2.75, 0]} tone="amber">Thiếu sáng: vươn cao, lá nhạt</Tag><Tag show={stage === 1} p={[3.3, -2.85, 0.8]} tone="slate">Thiếu nước: thấp, lá rũ</Tag>
      </Damp>

      {/* 3. Đo, ghi */}
      <Damp exact s={w(2)}>
        <Part id="do_dac"><Table3 /><BeanPot p={[-3.4, -1.65, 0]} s={1.15} state="good" seed={5} /><Ruler p={[-2.05, 0.55, 0.15]} rot={[0, 0, H]} len={2.9} />
          <Board p={[2.0, 0.6, 0]} w={5.2} h={3.9} k="b17-bang" draw={(x, W, He) => { word(x, 'BẢNG GHI KẾT QUẢ', W / 2, 92, '#14303f', 64, 700); const c = [60, 470, 860, 1190, W - 60], y0 = 140, rh = 158; x.fillStyle = '#dbe7f3'; x.fillRect(c[0], y0, c[4] - c[0], rh); x.strokeStyle = '#46607e'; x.lineWidth = 4; for (let r = 0; r <= 6; r++) { x.beginPath(); x.moveTo(c[0], y0 + r * rh); x.lineTo(c[4], y0 + r * rh); x.stroke(); } c.forEach(a => { x.beginPath(); x.moveTo(a, y0); x.lineTo(a, y0 + 6 * rh); x.stroke(); }); ['Điều kiện', 'Cao (cm)', 'Số lá', 'Màu lá'].forEach((n, i) => word(x, n, (c[i] + c[i + 1]) / 2, y0 + 100, '#14303f', 52, 700)); ['Đủ sáng', 'Thiếu sáng', 'Thiếu nước'].forEach((n, i) => word(x, n, (c[0] + c[1]) / 2, y0 + rh * (i + 1) + 98, '#1e293b', 50)); }} />
        </Part>
        <Tag show={stage === 2} p={[-3.4, -2.85, 0.8]} tone="amber">Đo từ mặt đất tới ngọn, cùng giờ, cùng cách</Tag><Tag show={stage === 2} p={[2.0, -2.0, 0.4]} tone="slate">Đo cả 3 chậu mỗi nhóm rồi lấy trung bình</Tag>
      </Damp>

      {/* 4. Kết luận */}
      <Damp exact s={w(3)}>
        <Part id="ket_luan"><Table3 /><BeanPot p={[-3.5, -1.65, 0]} s={1.05} state="dark" seed={5} /><SeedJar p={[0, -1.65, 0.1]} s={0.95} c="#b98a4a" /><BeanPot p={[3.5, -1.65, 0]} s={1.2} state="good" seed={5} /><SunGlow p={[4.6, 3.1, -0.6]} target={[3.6, 0.6, 0]} /><Arrow a={[-2.2, -0.9, 0.5]} b={[-0.75, -0.9, 0.5]} c="#c2742d" r={0.045} /><Arrow a={[0.75, -0.9, 0.5]} b={[2.2, -0.9, 0.5]} c="#2f7d4f" r={0.045} /></Part>
        <Tag show={stage === 3} p={[-3.5, 2.6, 0]} tone="amber">Cây lớn lên trong chỗ thiếu sáng</Tag><Tag show={stage === 3} p={[0, 0.1, 0.3]} tone="slate">Lấy hạt của nó</Tag><Tag show={stage === 3} p={[2.7, 2.35, 0]} tone="emerald">Gieo nơi đủ sáng: cây lại bình thường</Tag>
        <Tag show={stage === 3} p={[0, -2.9, 0.8]} tone="rose">Kiểu gene không đổi: thường biến không di truyền</Tag>
      </Damp>
      <Label id="bo_tri" p={[0, 2.4, 0.4]} anchor={[-1.6, -0.2, 0.3]} onlySelected /><Label id="dieu_kien" p={[-3.3, 2.4, 0.4]} anchor={[-3.2, 0.9, 0.3]} onlySelected /><Label id="do_dac" p={[-3.9, 2.8, 0.4]} anchor={[-2.05, 1.7, 0.3]} onlySelected /><Label id="ket_luan" p={[0, 1.4, 0.4]} anchor={[0, -0.7, 0.4]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m17_phenotypic_plasticity_lab', titleVi: 'Thực hành: Thí nghiệm về thường biến ở cây trồng', titleEn: 'Practical: Phenotypic Plasticity in Crop Plants',
  source: 'SGK Sinh học 12 KNTT – Bài 17', parts,
  stages: [
    { titleVi: 'Bố trí thí nghiệm', titleEn: 'Experimental setup', descVi: 'Cùng giống, đối chứng và thí nghiệm lặp lại, chỉ đổi một nhân tố.', descEn: 'Same cultivar, control, replicates, one variable.' },
    { titleVi: 'Điều kiện khác nhau', titleEn: 'Different environments', descVi: 'Đủ sáng, thiếu sáng, thiếu nước cho kiểu hình khác nhau.', descEn: 'Light and water change phenotype.' },
    { titleVi: 'Đo và xử lí số liệu', titleEn: 'Measuring and data', descVi: 'Đo chiều cao, đếm lá, tính trung bình, vẽ biểu đồ.', descEn: 'Measure, average and chart the data.' },
    { titleVi: 'Kết luận', titleEn: 'Conclusion', descVi: 'Thường biến do môi trường, không di truyền.', descEn: 'Plasticity is environmental and not inherited.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
