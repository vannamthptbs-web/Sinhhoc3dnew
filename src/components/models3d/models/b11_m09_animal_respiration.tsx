import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Ring, Damp, Rod, kf } from '../engine';
import { OrgBall, Mol, V3 } from './b11_shared';

const parts: ModelDef['parts'] = [
  { id: 'exchange_surface', nameVi: 'Bề mặt trao đổi khí', nameEn: 'Gas exchange surface', ipa: '/ɡæs ɪksˈtʃeɪndʒ/', color: '#38bdf8', stages: [0], descVi: 'Mỏng, ẩm, diện tích lớn, giàu mao mạch, chênh lệch nồng độ khí giúp khuếch tán nhanh.', descEn: 'Thin, moist, large and rich in capillaries.' },
  { id: 'skin_breathing', nameVi: 'Hô hấp qua da (giun đất)', nameEn: 'Skin breathing', ipa: '/skɪn ˈbriːðɪŋ/', color: '#f59e0b', stages: [0], descVi: 'Da giun đất mỏng, ẩm, giàu mao mạch trao đổi khí trực tiếp với môi trường.', descEn: 'Earthworm skin exchanges gases directly.' },
  { id: 'tracheal_system', nameVi: 'Hệ thống ống khí (côn trùng)', nameEn: 'Tracheal system', ipa: '/trəˈkiːəl ˈsɪstəm/', color: '#22c55e', stages: [0], descVi: 'Lỗ thở thông với ống khí phân nhánh đưa O₂ tới tận tế bào, không cần máu vận chuyển.', descEn: 'Air tubes deliver oxygen directly to cells.' },
  { id: 'gill', nameVi: 'Mang cá', nameEn: 'Fish gills', ipa: '/ɡɪl/', color: '#f43f5e', stages: [1], descVi: 'Lá mang, phiến mang mỏng, giàu mao mạch, diện tích lớn lấy O₂ hoà tan trong nước.', descEn: 'Thin gill filaments extract dissolved oxygen.' },
  { id: 'countercurrent', nameVi: 'Cơ chế dòng ngược', nameEn: 'Countercurrent flow', ipa: '/ˈkaʊntəkʌrənt/', color: '#0284c7', stages: [1], descVi: 'Máu chảy ngược chiều dòng nước qua phiến mang nên luôn gặp nước giàu O₂ hơn.', descEn: 'Blood flows opposite to water over gill filaments.' },
  { id: 'lung', nameVi: 'Phổi và đường dẫn khí', nameEn: 'Lungs and airways', ipa: '/lʌŋ/', color: '#fb7185', stages: [2], descVi: 'Khí quản, phế quản phân nhánh vào hai phổi, tận cùng là hàng trăm triệu phế nang.', descEn: 'Airways branch into millions of alveoli.' },
  { id: 'alveolus', nameVi: 'Phế nang và mao mạch', nameEn: 'Alveolus and capillaries', ipa: '/ælˈviːələs/', color: '#e11d48', stages: [2], descVi: 'Thành phế nang, mao mạch rất mỏng, ẩm: O₂ khuếch tán vào máu, CO₂ khuếch tán ra.', descEn: 'Oxygen diffuses in, carbon dioxide diffuses out.' },
  { id: 'diaphragm', nameVi: 'Cơ hoành và thông khí', nameEn: 'Diaphragm and ventilation', ipa: '/ˈdaɪəfræm/', color: '#d97706', stages: [2], descVi: 'Cơ hoành co hạ xuống, lồng ngực mở rộng, không khí tràn vào; giãn ra thì thở ra.', descEn: 'The diaphragm drives inhalation and exhalation.' },
  { id: 'air_sac', nameVi: 'Túi khí chim', nameEn: 'Bird air sacs', ipa: '/eə sæk/', color: '#a78bfa', stages: [3], descVi: 'Túi khí giúp không khí đi một chiều qua phổi cả khi hít vào và thở ra.', descEn: 'Air sacs keep air flowing one way through lungs.' },
  { id: 'regulation', nameVi: 'Điều hoà hô hấp theo CO₂/pH', nameEn: 'Regulation by CO₂ and pH', ipa: '/ˌreɡjuˈleɪʃn/', color: '#0f766e', stages: [3], descVi: 'CO₂ tăng, pH máu giảm kích thích trung khu hô hấp ở hành não tăng nhịp, độ sâu thở.', descEn: 'Rising CO₂ stimulates faster, deeper breathing.' },
];

/** Phế nang chùm nho ôm mao mạch */
const Alveoli: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <Tube pts={[[0, 1.15, 0], [0, 0.55, 0.05], [0, 0.1, 0]]} r={0.14} c="#fda4af" seg={24} />
    {[[-0.62, -0.25], [0, -0.55], [0.62, -0.25], [-0.35, -0.95], [0.35, -0.95]].map(([x, y], i) => (
      <group key={i}>
        <OrgBall p={[x, y, 0.15]} r={0.46} c="#fecdd3" o={0.9} amp={0.03} />
        <Tube pts={[[x - 0.42, y + 0.18, 0.5], [x, y + 0.42, 0.58], [x + 0.42, y + 0.18, 0.5], [x + 0.4, y - 0.3, 0.5], [x, y - 0.45, 0.55], [x - 0.4, y - 0.3, 0.5]]} r={0.055} c={i % 2 ? '#2563eb' : '#dc2626'} closed seg={60} />
      </group>
    ))}
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="skin_breathing">
          <Tube pts={[[-3.9, -0.9, 0], [-3.1, -0.35, 0.15], [-2.35, -0.75, 0], [-1.75, -0.2, 0.15]]} r={0.34} c="#d97706" seg={60} />
          {[-3.55, -3.15, -2.75, -2.35, -2.0].map((x, i) => (
            <Ring key={i} p={[x, -0.72 + (i % 2) * 0.28, 0.28]} R={0.34} r={0.045} c="#92400e" rot={[0.3, 1.1, 0]} />
          ))}
          <Mol kind="o2" p={[-2.9, 0.75, 0.6]} s={1.2} /><Mol kind="co2" p={[-2.15, 0.95, 0.6]} s={1.1} />
          <Flow path={[[-2.85, 0.45, 0.65], [-2.8, 0.0, 0.7], [-2.75, -0.4, 0.65]]} n={3} c="#38bdf8" r={0.06} speed={0.45} />
          <Flow path={[[-2.35, -0.35, 0.7], [-2.25, 0.2, 0.7], [-2.18, 0.65, 0.65]]} n={3} c="#64748b" r={0.06} speed={0.45} offset={0.3} />
          <Tag show={stage === 0} p={[-2.85, -1.85, 0]} tone="amber">Da mỏng, ẩm, giàu mao mạch</Tag>
        </Part>
        <Part id="tracheal_system">
          <OrgBall p={[0.15, 0.1, 0]} r={0.95} c="#86efac" s={[1.45, 0.85, 0.8]} amp={0.04} />
          <OrgBall p={[-1.25, 0.35, 0.2]} r={0.48} c="#16a34a" amp={0.03} />
          {[[-0.5, 0.55], [0.15, 0.7], [0.8, 0.55]].map(([x, y], i) => (
            <group key={i}>
              <Tube pts={[[x, y, 0.55], [x + 0.15, 0.1, 0.7], [x, -0.45, 0.6]]} r={0.07} c="#e0f2fe" seg={24} />
              <Tube pts={[[x + 0.12, 0.1, 0.7], [x + 0.5, -0.15, 0.65]]} r={0.045} c="#bae6fd" seg={16} />
              <Ball p={[x, y + 0.12, 0.62]} r={0.11} c="#14532d" />
            </group>
          ))}
          {[-0.7, 0, 0.7].map((x, i) => (
            <Tube key={i} pts={[[x, -0.55, 0.2], [x - 0.25, -1.2, 0.25], [x - 0.55, -1.6, 0.2]]} r={0.055} c="#15803d" seg={20} />
          ))}
          <Tag show={stage === 0} p={[0.15, -2.25, 0]} tone="emerald">Lỗ thở → ống khí → tận tế bào</Tag>
        </Part>
        <Part id="exchange_surface">
          <OrgBall p={[3.0, 0.35, 0]} r={0.95} c="#bae6fd" o={0.65} s={[1.05, 1.15, 0.7]} amp={0.03} />
          <Tube pts={[[2.35, -0.35, 0.5], [2.8, 0.35, 0.62], [3.25, -0.25, 0.55], [3.65, 0.55, 0.5]]} r={0.07} c="#dc2626" seg={50} />
          <Mol kind="o2" p={[2.55, 1.55, 0.6]} s={1.15} /><Mol kind="co2" p={[3.55, 1.6, 0.6]} s={1.05} />
          <Flow path={[[2.6, 1.25, 0.65], [2.85, 0.8, 0.7], [3.0, 0.45, 0.65]]} n={3} c="#38bdf8" r={0.06} speed={0.45} />
          <Tag show={stage === 0} p={[3.0, -1.55, 0]} tone="sky">Mỏng · ẩm · lớn · giàu mao mạch</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(1)}>
        <Part id="gill">
          <OrgBall p={[-1.4, 0.15, -0.3]} r={1.35} c="#7dd3fc" s={[1.9, 0.95, 0.65]} amp={0.04} />
          <OrgBall p={[1.55, 0.2, -0.15]} r={0.72} c="#38bdf8" s={[0.9, 0.95, 0.7]} amp={0.04} />
          <Ball p={[1.8, 0.45, 0.45]} r={0.14} c="#0c4a6e" /><Ball p={[1.83, 0.5, 0.57]} r={0.055} c="#ffffff" />
          <Tube pts={[[2.1, 0.3, 0.35], [2.24, 0.05, 0.4], [2.1, -0.22, 0.35]]} r={0.04} c="#0c4a6e" seg={24} />
          <Tube pts={[[-3.75, 0.15, -0.2], [-4.35, 0.95, -0.25], [-4.15, 0.15, -0.2], [-4.35, -0.7, -0.25], [-3.75, -0.05, -0.2]]} r={0.16} c="#0284c7" closed seg={60} />
          <OrgBall p={[-0.55, 1.25, -0.1]} r={0.5} c="#0ea5e9" s={[1.5, 0.5, 0.35]} rot={[0, 0, 0.35]} />
          {/* mang nằm ngay sau đầu (đầu ở x≈1,55), dưới nắp mang:
              4 cung mang cong, mỗi cung mang nhiều lá mang mỏng chĩa về phía sau */}
          {[0.88, 0.65, 0.42, 0.19].map((x, i) => (
            <group key={i}>
              <Tube pts={[[x, 0.78, 0.5], [x - 0.14, 0.15, 0.62], [x, -0.52, 0.5]]} r={0.055} c="#be123c" seg={36} />
              {[0.62, 0.38, 0.14, -0.1, -0.34].map((y, k) => (
                <Tube key={k} pts={[[x - 0.05, y, 0.58], [x - 0.24, y - 0.08, 0.62], [x - 0.42, y - 0.2, 0.58]]} r={0.034} c={k % 2 ? '#fb7185' : '#f43f5e'} seg={24} />
              ))}
            </group>
          ))}
          {/* nắp mang: vạt cong phủ phía sau mang, mép sau là khe thoát nước */}
          <OrgBall p={[-0.28, 0.12, 0.42]} r={0.82} c="#0284c7" o={0.94} s={[0.52, 1.08, 0.42]} rot={[0, 0, 0.14]} amp={0.02} />
          <Tube pts={[[-0.52, 0.82, 0.68], [-0.72, 0.12, 0.74], [-0.5, -0.62, 0.68]]} r={0.045} c="#0369a1" seg={40} />
          <Tag show={stage === 1} p={[0.62, -1.65, 0]} tone="rose">Cung mang + lá mang dưới nắp mang</Tag>
          <Tag show={stage === 1} p={[-2.6, 1.95, 0]} tone="sky">Nước vào miệng, ra nắp mang</Tag>
        </Part>
        <Part id="countercurrent">
          {/* nước: vào miệng (phải) → qua lá mang → ra khe nắp mang (trái) */}
          <Flow path={[[3.05, 0.95, 0.8], [2.0, 0.78, 0.85], [0.95, 0.62, 0.88], [-0.15, 0.52, 0.85], [-1.05, 0.5, 0.8]]} n={6} c="#38bdf8" r={0.075} speed={0.45} />
          <Arrow a={[2.85, 1.45, 0.7]} b={[1.6, 1.3, 0.7]} c="#0284c7" r={0.045} />
          <Tag show={stage === 1} p={[2.25, 2.0, 0]} tone="sky">← Dòng nước giàu O₂</Tag>
          {/* máu trong lá mang chảy ngược chiều dòng nước: trái → phải */}
          <Flow path={[[-0.55, -1.05, 0.8], [0.5, -0.92, 0.85], [1.6, -0.85, 0.85], [2.75, -0.8, 0.8]]} n={5} c="#dc2626" r={0.075} speed={0.45} offset={0.25} />
          <Arrow a={[1.5, -1.5, 0.7]} b={[2.75, -1.42, 0.7]} c="#dc2626" r={0.045} />
          <Tag show={stage === 1} p={[2.15, -2.2, 0]} tone="rose">Dòng máu ngược chiều →</Tag>
          <Mol kind="o2" p={[3.55, 0.35, 0.6]} s={1.25} />
          <Tag show={stage === 1} p={[3.55, -0.55, 0]} tone="sky">Lấy tối đa O₂ trong nước</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(2)}>
        <Part id="lung">
          <Tube pts={[[0, 2.15, 0], [0, 1.35, 0.05], [0, 0.85, 0]]} r={0.17} c="#fda4af" seg={28} />
          <Tube pts={[[0, 0.9, 0.05], [-0.75, 0.55, 0.1], [-1.35, 0.25, 0.1]]} r={0.12} c="#fb7185" seg={28} />
          <Tube pts={[[0, 0.9, 0.05], [0.75, 0.55, 0.1], [1.35, 0.25, 0.1]]} r={0.12} c="#fb7185" seg={28} />
          <OrgBall p={[-1.75, -0.45, -0.15]} r={1.15} c="#fecdd3" o={0.88} s={[0.95, 1.35, 0.75]} amp={0.04} />
          <OrgBall p={[1.75, -0.45, -0.15]} r={1.15} c="#fecdd3" o={0.88} s={[0.95, 1.35, 0.75]} amp={0.04} />
          <Flow path={[[0, 2.0, 0.45], [0, 1.3, 0.5], [-0.7, 0.65, 0.55], [-1.45, 0.15, 0.55]]} n={4} c="#38bdf8" r={0.065} speed={0.45} />
          <Flow path={[[0, 2.0, 0.45], [0, 1.3, 0.5], [0.7, 0.65, 0.55], [1.45, 0.15, 0.55]]} n={4} c="#38bdf8" r={0.065} speed={0.45} offset={0.3} />
          <Tag show={stage === 2} p={[0, 2.75, 0]} tone="rose">Khí quản → phế quản → phổi</Tag>
        </Part>
        <Part id="alveolus">
          <Alveoli p={[3.35, 0.55, 0.25]} s={0.95} />
          <Mol kind="o2" p={[2.55, 1.75, 0.65]} s={1.15} /><Mol kind="co2" p={[4.15, 1.8, 0.65]} s={1.05} />
          <Flow path={[[2.75, 1.45, 0.7], [3.05, 0.95, 0.75], [3.3, 0.5, 0.7]]} n={3} c="#38bdf8" r={0.06} speed={0.45} />
          <Flow path={[[3.65, 0.45, 0.75], [3.9, 0.95, 0.75], [4.08, 1.45, 0.7]]} n={3} c="#64748b" r={0.06} speed={0.45} offset={0.3} />
          <Tag show={stage === 2} p={[3.35, -1.75, 0]} tone="rose">O₂ vào máu · CO₂ ra phế nang</Tag>
        </Part>
        <Part id="diaphragm">
          <OrgBall p={[0, -2.05, 0.15]} r={0.75} c="#f59e0b" s={[3.1, 0.5, 0.8]} amp={0.03} />
          <Arrow a={[-3.35, -1.15, 0.55]} b={[-3.35, -1.85, 0.55]} c="#d97706" r={0.05} />
          <Tag show={stage === 2} p={[-3.35, -2.5, 0]} tone="amber">Hít vào: cơ hoành hạ</Tag>
          <Tag show={stage === 2} p={[0, -2.85, 0]} tone="amber">Lồng ngực mở rộng → khí tràn vào</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(3)}>
        <Part id="air_sac">
          <OrgBall p={[-1.15, 0.25, -0.2]} r={1.05} c="#fda4af" s={[1.65, 1.0, 0.7]} amp={0.04} />
          <OrgBall p={[-2.9, 0.95, 0.25]} r={0.68} c="#ddd6fe" o={0.9} s={[1.15, 0.9, 0.7]} amp={0.03} />
          <OrgBall p={[0.65, 1.0, 0.25]} r={0.68} c="#c4b5fd" o={0.9} s={[1.15, 0.9, 0.7]} amp={0.03} />
          <OrgBall p={[-2.65, -0.75, 0.25]} r={0.6} c="#ede9fe" o={0.9} s={[1.1, 0.85, 0.65]} amp={0.03} />
          <OrgBall p={[0.45, -0.8, 0.25]} r={0.6} c="#ddd6fe" o={0.9} s={[1.1, 0.85, 0.65]} amp={0.03} />
          <Tube pts={[[-3.7, 1.65, 0.35], [-2.9, 1.25, 0.5], [-2.0, 0.75, 0.55], [-1.1, 0.4, 0.6], [-0.15, 0.15, 0.55], [0.65, -0.35, 0.5]]} r={0.09} c="#38bdf8" seg={60} />
          <Flow path={[[-3.6, 1.6, 0.65], [-2.7, 1.1, 0.72], [-1.8, 0.65, 0.75], [-0.9, 0.3, 0.75], [0.1, 0.0, 0.7], [0.6, -0.45, 0.65]]} n={6} c="#0284c7" r={0.07} speed={0.45} />
          <Tag show={stage === 3} p={[-1.15, -2.05, 0]} tone="sky">Khí đi một chiều qua phổi chim</Tag>
          <Tag show={stage === 3} p={[-1.15, 2.25, 0]} tone="sky">Trao đổi khí cả hít vào, thở ra</Tag>
        </Part>
        <Part id="regulation">
          <OrgBall p={[2.85, 1.15, 0]} r={0.85} c="#fda4af" s={[1.1, 0.95, 0.8]} amp={0.06} />
          <OrgBall p={[2.7, 0.35, 0.4]} r={0.42} c="#f43f5e" s={[0.9, 1.1, 0.7]} amp={0.04} />
          <Tube pts={[[2.7, 0.0, 0.45], [2.75, -0.65, 0.5], [2.85, -1.2, 0.45]]} r={0.09} c="#fb7185" seg={24} />
          <Mol kind="co2" p={[3.85, 0.15, 0.65]} s={1.2} />
          <Flow path={[[3.65, 0.35, 0.7], [3.25, 0.55, 0.72], [2.95, 0.65, 0.68]]} n={3} c="#64748b" r={0.065} speed={0.45} />
          <Arrow a={[2.85, -1.35, 0.6]} b={[2.85, -1.95, 0.6]} c="#0f766e" r={0.05} />
          <Tag show={stage === 3} p={[2.95, -2.55, 0]} tone="emerald">CO₂↑ pH↓ → thở nhanh, sâu hơn</Tag>
          <Tag show={stage === 3} p={[3.85, 0.95, 0]} tone="slate">Vận động: CO₂ máu tăng</Tag>
        </Part>
      </Damp>

      <Label id="skin_breathing" p={[-2.85, 2.05, 0]} anchor={[-2.85, 0.95, 0.65]} />
      <Label id="tracheal_system" p={[0.15, 2.05, 0]} anchor={[0.15, 0.95, 0.65]} />
      <Label id="exchange_surface" p={[3.0, 2.55, 0]} anchor={[3.0, 1.55, 0.6]} />
      <Label id="gill" p={[-0.7, 2.75, 0]} anchor={[0.45, 0.85, 0.7]} />
      <Label id="countercurrent" p={[2.9, 2.95, 0]} anchor={[2.2, 1.45, 0.7]} onlySelected />
      <Label id="lung" p={[-1.75, 1.75, 0]} anchor={[-1.75, 0.75, 0.6]} />
      <Label id="alveolus" p={[3.35, 2.65, 0]} anchor={[3.35, 1.45, 0.7]} />
      <Label id="diaphragm" p={[1.55, -2.0, 0]} anchor={[0.9, -1.95, 0.6]} onlySelected />
      <Label id="air_sac" p={[-1.15, 3.0, 0]} anchor={[-1.15, 1.35, 0.6]} />
      <Label id="regulation" p={[2.9, 2.75, 0]} anchor={[2.85, 1.9, 0.6]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m09_animal_respiration',
  titleVi: 'Hô hấp ở động vật',
  titleEn: 'Respiration in Animals',
  source: 'SGK Sinh học 11 KNTT – Bài 9',
  parts,
  stages: [
    { titleVi: 'Bề mặt trao đổi khí', titleEn: 'Gas exchange surfaces', descVi: 'Da giun đất, hệ thống ống khí côn trùng và đặc điểm bề mặt trao đổi khí hiệu quả.', descEn: 'Skin, tracheal tubes and efficient exchange surfaces.' },
    { titleVi: 'Mang cá và dòng ngược', titleEn: 'Fish gills and countercurrent flow', descVi: 'Nước chảy một chiều qua mang, máu chảy ngược chiều nên lấy tối đa O₂ hoà tan.', descEn: 'Countercurrent flow maximises oxygen uptake.' },
    { titleVi: 'Phổi người và phế nang', titleEn: 'Human lungs and alveoli', descVi: 'Cơ hoành thông khí; O₂, CO₂ khuếch tán qua thành phế nang và mao mạch rất mỏng.', descEn: 'Ventilation and diffusion across alveoli.' },
    { titleVi: 'Túi khí chim và điều hoà hô hấp', titleEn: 'Bird air sacs and regulation', descVi: 'Khí đi một chiều qua phổi chim; CO₂ tăng, pH giảm kích thích thở nhanh, sâu hơn.', descEn: 'One-way airflow in birds; CO₂ regulates breathing.' },
  ],
  Scene,
  camera: [0, 0.35, 10.2],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
};
export default def;
