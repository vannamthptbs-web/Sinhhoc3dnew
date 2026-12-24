import React from 'react';
import { ModelDef, Part, Label, Tag, Damp, kf } from '../engine';
import { SunGlow } from '../kits/nature';
import { Meadow, RealPlant } from '../kits/canh-that';
import { Board, RiceField, CurveArrow, word } from '../kits/sinh-thai';
import { Earth } from '../kits/sinh-thai2';
import { BeanPot, CornEar, SolarPanel, WindTurbine, House, Bin, PlasticBottle, Bus } from '../kits/sinh-thai3';

/** Bài 34 Sinh 12 – Phát triển bền vững. */
const parts: ModelDef['parts'] = [
  { id: 'ba_tru_cot', nameVi: 'Ba trụ cột bền vững', nameEn: 'Three pillars', ipa: '/θriː ˈpɪləz/', color: '#0284c7', stages: [0], descVi: 'Kinh tế, xã hội, môi trường cân bằng cho hôm nay và thế hệ tương lai.', descEn: 'Economy, society and environment in balance.' },
  { id: 'nang_luong_sach', nameVi: 'Tài nguyên – năng lượng sạch', nameEn: 'Clean energy', ipa: '/ˈkliːn ˈenədʒi/', color: '#f59e0b', stages: [1], descVi: 'Mặt trời, gió thay nhiên liệu hoá thạch; tiết kiệm năng lượng.', descEn: 'Solar and wind replace fossil fuels.' },
  { id: 'tuan_hoan', nameVi: 'Kinh tế tuần hoàn', nameEn: 'Circular economy', ipa: '/ˈsɜːkjələ ɪˈkɒnəmi/', color: '#16a34a', stages: [2], descVi: 'Sửa chữa, tái sử dụng, tái chế, compost giữ vật liệu trong vòng lặp.', descEn: 'Repair, reuse, recycle, compost.' },
  { id: 'do_thi_xanh', nameVi: 'Nông nghiệp – đô thị xanh', nameEn: 'Green farming and cities', ipa: '/ˈɡriːn ˈfɑːmɪŋ ənd ˈsɪtiz/', color: '#db2777', stages: [3], descVi: 'Luân canh, cây xanh, giao thông công cộng, tiêu dùng có trách nhiệm.', descEn: 'Green farms, cities and responsible consumption.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="ba_tru_cot">
          <Board p={[-2.3, 0.2, 0]} w={5.0} h={4.7} k="b34-venn" draw={(x, W, He) => { const C: [number, number, string, string][] = [[W / 2, 470, '#3b82b0', 'KINH TẾ'], [W / 2 - 235, 860, '#d9822b', 'XÃ HỘI'], [W / 2 + 235, 860, '#3f8f63', 'MÔI TRƯỜNG']]; x.globalCompositeOperation = 'multiply'; C.forEach(([a, b, c]) => { x.globalAlpha = 0.42; x.fillStyle = c; x.beginPath(); x.arc(a, b, 385, 0, 7); x.fill(); }); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; word(x, 'KINH TẾ', W / 2, 330, '#123c56', 72, 700); word(x, 'XÃ HỘI', W / 2 - 350, 990, '#5e3208', 72, 700); word(x, 'MÔI', W / 2 + 370, 940, '#143c26', 68, 700); word(x, 'TRƯỜNG', W / 2 + 370, 1015, '#143c26', 68, 700); word(x, 'BỀN', W / 2, 720, '#0f172a', 78, 700); word(x, 'VỮNG', W / 2, 805, '#0f172a', 78, 700); }} />
          <Earth p={[2.95, 0.35, 0]} r={1.75} />
        </Part>
        <Tag show={stage === 0} p={[2.95, -2.05, 0]} tone="amber">Đáp ứng nhu cầu hôm nay, không lấy mất phần của thế hệ sau</Tag>
      </Damp>
      <Damp exact s={w(1)}>
        <SunGlow p={[-4.5, 3.0, -0.6]} target={[-3.0, -0.6, 0]} />
        <Part id="nang_luong_sach"><Meadow p={[0, -2.2, -0.1]} w={10.8} d={5.0} grass={2300} len={0.15} seed={141} />{[-4.1, -1.7].map(x => <SolarPanel key={x} p={[x, -2.2, 0.55]} s={1.05} />)}<SolarPanel p={[-2.9, -2.2, -1.2]} s={1.05} /><WindTurbine p={[1.4, -2.2, -0.8]} h={3.7} /><WindTurbine p={[3.1, -2.2, -1.4]} h={3.4} speed={0.75} /><WindTurbine p={[4.5, -2.2, -0.4]} h={3.1} speed={1.05} /></Part>
        <Tag show={stage === 1} p={[-2.8, 0.45, 0]} tone="amber">Pin mặt trời đổi ánh sáng thành điện</Tag><Tag show={stage === 1} p={[2.9, -2.85, 0.9]} tone="sky">Tua-bin gió: gió quay cánh, phát điện</Tag><Tag show={stage === 1} p={[-2.6, -2.85, 0.9]} tone="slate">Giảm dùng than, dầu, khí; tiết kiệm điện</Tag>
      </Damp>
      <Damp exact s={w(2)}>
        <Part id="tuan_hoan">
          <PlasticBottle p={[-0.35, 1.05, 0]} s={1.25} /><PlasticBottle p={[0.35, 1.05, 0.1]} s={1.25} c="#bfe0c8" />
          <Bin p={[2.75, -0.45, 0]} s={1.05} c="#2f7dc0" rot={[0, -0.3, 0]} /><Bin p={[1.75, -2.6, 0]} s={1.05} c="#5b4a33" rot={[0, -0.15, 0]} /><BeanPot p={[-1.75, -2.6, 0]} s={0.82} state="good" seed={4} /><CornEar p={[-2.75, 0.15, 0]} s={1.05} rot={[0, 0, 0.35]} />
          {([[[1.0, 1.75, 0.1], [2.0, 1.55, 0.1], [2.65, 0.95, 0.1]], [[3.15, -0.85, 0.1], [3.1, -1.5, 0.1], [2.55, -2.0, 0.1]], [[1.05, -2.35, 0.2], [0.0, -2.6, 0.2], [-1.0, -2.35, 0.2]], [[-2.4, -1.75, 0.1], [-2.95, -1.35, 0.1], [-3.0, -0.8, 0.1]], [[-2.65, 1.05, 0.1], [-2.0, 1.6, 0.1], [-1.0, 1.75, 0.1]]] as [number, number, number][][]).map((q, i) => <CurveArrow key={i} pts={q} c="#2f7d4f" r={0.05} />)}
        </Part>
        <Tag show={stage === 2} p={[0, 2.7, 0]} tone="sky">Dùng lại, sửa chữa</Tag><Tag show={stage === 2} p={[4.3, 0.3, 0]} tone="sky">Thu gom, tái chế</Tag><Tag show={stage === 2} p={[3.9, -2.2, 0]} tone="amber">Rác hữu cơ ủ phân</Tag><Tag show={stage === 2} p={[-3.4, -2.2, 0]} tone="emerald">Phân nuôi cây</Tag><Tag show={stage === 2} p={[-4.3, 0.3, 0]} tone="slate">Nông sản</Tag><Tag show={stage === 2} p={[0, 0.1, 0]} tone="emerald">Kinh tế tuần hoàn</Tag><Tag show={stage === 2} p={[0, -2.75, 0]} tone="slate">Rác khâu này là nguyên liệu khâu kia</Tag>
      </Damp>
      <Damp exact s={w(3)}>
        <Part id="do_thi_xanh">
          <Meadow p={[0, -2.2, -0.4]} w={10.8} d={4.6} grass={2000} len={0.14} seed={142} /><House p={[-3.6, -2.2, -0.9]} s={1.25} rot={[0, 0.2, 0]} /><House p={[-1.0, -2.2, -1.2]} s={1.1} rot={[0, -0.05, 0]} wall="#dfe6df" /><RealPlant id="ash" h={2.9} p={[0.9, -2.2, -1.2]} /><RealPlant id="oak" h={3.1} p={[-4.95, -2.2, -0.5]} />
          <mesh position={[0, -2.13, 1.15]} receiveShadow><boxGeometry args={[10.6, 0.08, 1.15]} /><meshStandardMaterial color="#4b5157" roughness={0.95} /></mesh>{Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-4.6 + i * 1.15, -2.085, 1.15]}><boxGeometry args={[0.5, 0.01, 0.06]} /><meshStandardMaterial color="#f4f4ee" /></mesh>)}
          <Bus p={[-0.6, -2.1, 1.15]} s={0.88} /><group position={[3.4, -2.08, -0.9]} scale={[0.72, 0.62, 0.62]}><RiceField w={4.0} d={2.4} nx={9} nz={4} /></group>
        </Part>
        <Tag show={stage === 3} p={[-2.6, 0.75, 0]} tone="sky">Nhà gắn pin mặt trời, có cây che mát</Tag><Tag show={stage === 3} p={[-0.6, -2.85, 1.2]} tone="amber">Xe buýt điện thay cho nhiều xe riêng</Tag><Tag show={stage === 3} p={[3.4, -0.75, 0]} tone="emerald">Luân canh, ít thuốc trừ sâu</Tag>
      </Damp>
      <Label id="ba_tru_cot" p={[0.6, 2.9, 0.4]} anchor={[-1.2, 1.3, 0.2]} onlySelected /><Label id="nang_luong_sach" p={[-0.6, 2.4, 0.4]} anchor={[1.4, 1.4, -0.4]} onlySelected /><Label id="tuan_hoan" p={[3.6, 2.4, 0.4]} anchor={[1.9, 1.5, 0.2]} onlySelected /><Label id="do_thi_xanh" p={[3.4, 1.4, 0.4]} anchor={[-0.6, -0.4, -0.6]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m34_sustainable_development',
  titleVi: 'Phát triển bền vững',
  titleEn: 'Sustainable Development',
  source: 'SGK Sinh học 12 KNTT – Bài 34',
  parts,
  stages: [
    { titleVi: 'Ba trụ cột', titleEn: 'Three pillars', descVi: 'Kinh tế, xã hội, môi trường cân bằng.', descEn: 'Economy, society, environment.' },
    { titleVi: 'Năng lượng sạch', titleEn: 'Clean energy', descVi: 'Mặt trời, gió; tiết kiệm năng lượng.', descEn: 'Solar, wind and efficiency.' },
    { titleVi: 'Kinh tế tuần hoàn', titleEn: 'Circular economy', descVi: 'Sửa, dùng lại, tái chế, compost.', descEn: 'Repair, reuse, recycle.' },
    { titleVi: 'Nông nghiệp, đô thị xanh', titleEn: 'Green farming and cities', descVi: 'Luân canh, cây xanh, giao thông công cộng.', descEn: 'Sustainable farms and cities.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
