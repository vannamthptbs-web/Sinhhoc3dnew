import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Ring, Damp, Cyl, Rod, Bob, kf } from '../engine';
import { OrgBall, Mol, Sun, V3 } from './b11_shared';

const parts: ModelDef['parts'] = [
  { id: 'chloroplast_view', nameVi: 'Lục lạp trong tế bào', nameEn: 'Chloroplasts in cells', ipa: '/ˈklɒrəplɑːsts/', color: '#16a34a', stages: [0], descVi: 'Biểu bì lá rong mái chèo dưới kính hiển vi 10×, 40×: lục lạp màu xanh lục, hình bầu dục, chuyển động theo dòng tế bào chất.', descEn: 'Green oval chloroplasts moving with cytoplasmic streaming under the microscope.' },
  { id: 'leaf_sample', nameVi: 'Mẫu biểu bì lá rong', nameEn: 'Leaf epidermis sample', ipa: '/ˌepɪˈdɜːmɪs/', color: '#4ade80', stages: [0], descVi: 'Bóc lớp biểu bì lá rong mái chèo bằng kim mũi mác, đặt lên lam kính, nhỏ nước cất, đậy lamen.', descEn: 'Peel the epidermis, mount in a drop of water and cover with a coverslip.' },
  { id: 'chromatography', nameVi: 'Sắc kí giấy', nameEn: 'Paper chromatography', ipa: '/ˌkrəʊməˈtɒɡrəfi/', color: '#0f766e', stages: [1], descVi: 'Sắc tố tách theo độ phân cực trên giấy cellulose; vệt sắc tố không chạm dung môi, đậy kín bình khoảng 10 phút.', descEn: 'Pigments separate by polarity on cellulose paper in a sealed jar.' },
  { id: 'pigment_extract', nameVi: 'Dịch chiết sắc tố (acetone)', nameEn: 'Pigment extract in acetone', ipa: '/ˈpɪɡmənt ˈekstrækt/', color: '#15803d', stages: [1], descVi: 'Lá cắt nhỏ ngâm acetone 80% khoảng 1 giờ: dung môi phá vỡ liên kết sắc tố với lipid, protein, hoà tan sắc tố.', descEn: 'Chopped leaves soaked in 80% acetone release their pigments.' },
  { id: 'pigment_bands', nameVi: 'Vệt sắc tố tách riêng', nameEn: 'Separated pigment bands', ipa: '/ˈpɪɡmənt bændz/', color: '#db2777', stages: [1], descVi: 'Từ dưới lên: diệp lục b (xanh vàng), diệp lục a (xanh lá), xanthophyll (vàng), carotene (vàng cam).', descEn: 'From bottom: chlorophyll b, chlorophyll a, xanthophyll, carotene.' },
  { id: 'covered_leaf', nameVi: 'Phần lá bịt giấy đen', nameEn: 'Leaf part covered with black paper', ipa: '/blæk ˈpeɪpə/', color: '#334155', stages: [2], descVi: 'Cây để tối khoảng 2 ngày cho hết tinh bột cũ, bịt một phần lá hai mặt bằng giấy đen, phơi nắng 4–6 giờ.', descEn: 'After 2 days in darkness, part of the leaf is covered and the plant is put in sunlight.' },
  { id: 'starch_test', nameVi: 'Thử tinh bột bằng iodine', nameEn: 'Iodine starch test', ipa: '/ˈaɪədiːn test/', color: '#7c3aed', stages: [2], descVi: 'Đun cách thuỷ lá trong cồn tẩy diệp lục, rửa nước ấm, nhúng iodine: phần được sáng xanh tím (có tinh bột), phần bị che không đổi màu.', descEn: 'The lit part turns blue-black with iodine; the covered part does not.' },
  { id: 'oxygen_bubbles', nameVi: 'Bọt khí oxygen', nameEn: 'Oxygen bubbles', ipa: '/ˈɒksɪdʒən ˈbʌblz/', color: '#0284c7', stages: [3], descVi: 'Rong ngoài sáng quang hợp thải O₂ tạo bọt khí dồn vào ống nghiệm úp ngược, mực nước trong ống hạ xuống.', descEn: 'Pondweed in light releases oxygen bubbles collecting in the inverted tube.' },
  { id: 'pondweed', nameVi: 'Cành rong đuôi chó', nameEn: 'Pondweed shoot', ipa: '/ˈpɒndwiːd/', color: '#16a34a', stages: [3], descVi: 'Cành rong trong cốc nước, úp phễu và ống nghiệm đầy nước lên trên, đặt ngoài sáng khoảng 30 phút.', descEn: 'Pondweed under a funnel and water-filled tube, placed in light for about 30 minutes.' },
  { id: 'dark_control', nameVi: 'Đối chứng trong tối', nameEn: 'Dark control', ipa: '/dɑːk kənˈtrəʊl/', color: '#475569', stages: [3], descVi: 'Bộ thí nghiệm để trong tối hầu như không có bọt khí vì rong không quang hợp.', descEn: 'The dark setup shows almost no bubbles because there is no photosynthesis.' },
  { id: 'glowing_splint', nameVi: 'Que đóm tàn đỏ bùng cháy', nameEn: 'Glowing splint relights', ipa: '/ˈɡləʊɪŋ splɪnt/', color: '#f59e0b', stages: [3], descVi: 'Đưa que đóm còn tàn đỏ vào miệng ống nghiệm, que bùng cháy chứng tỏ khí thu được là oxygen.', descEn: 'A glowing splint relights in the collected gas, proving it is oxygen.' },
];

const Beaker: React.FC<{ p?: V3; liquidC?: string; s?: number }> = ({ p = [0, 0, 0], liquidC = '#38bdf8', s = 1 }) => (
  <group position={p} scale={s}>
    <Cyl rt={0.85} rb={0.75} h={1.9} c="#bae6fd" o={0.26} open />
    <OrgBall p={[0, -0.95, 0]} r={0.76} c="#bae6fd" o={0.28} s={[1, 0.3, 1]} amp={0.01} />
    <Ring p={[0, 0.95, 0]} R={0.85} r={0.04} c="#7dd3fc" rot={[Math.PI / 2, 0, 0]} />
    <Cyl p={[0, -0.3, 0]} rt={0.78} rb={0.7} h={1.3} c={liquidC} o={0.45} />
    <OrgBall p={[0, 0.35, 0]} r={0.78} c={liquidC} o={0.6} s={[1, 0.14, 1]} amp={0.01} />
  </group>
);

/** Cành rong: thân cong + lá nhỏ vòng quanh */
const Pondweed: React.FC<{ p?: V3 }> = ({ p = [0, 0, 0] }) => (
  <group position={p}>
    <Tube pts={[[0, -0.85, 0], [0.12, -0.2, 0.05], [-0.05, 0.55, 0]]} r={0.045} c="#15803d" seg={28} />
    {[-0.55, -0.15, 0.25, 0.6].map((y, i) => (
      <React.Fragment key={i}>
        <OrgBall p={[-0.32, y, 0.12]} r={0.22} c="#22c55e" s={[1.5, 0.5, 0.4]} rot={[0, 0, 0.55]} />
        <OrgBall p={[0.34, y + 0.14, 0.12]} r={0.22} c="#16a34a" s={[1.5, 0.5, 0.4]} rot={[0, 0, -0.55]} />
      </React.Fragment>
    ))}
  </group>
);

/** Lá lớn cho thí nghiệm tinh bột */
const BigLeaf: React.FC<{ p?: V3; covered?: boolean; iodine?: boolean }> = ({ p = [0, 0, 0], covered, iodine }) => (
  <group position={p}>
    <OrgBall r={0.85} c={iodine ? '#fef3c7' : '#22c55e'} s={[1.55, 1.05, 0.3]} rot={[0, 0, -0.2]} />
    {iodine && <OrgBall p={[0.55, 0.05, 0.22]} r={0.62} c="#3730a3" s={[1.05, 1.15, 0.28]} rot={[0, 0, -0.2]} amp={0.03} />}
    {covered && <OrgBall p={[-0.55, 0.12, 0.28]} r={0.55} c="#1e293b" s={[1.05, 1.2, 0.22]} rot={[0, 0, -0.2]} amp={0.01} />}
    <Tube pts={[[-1.25, 0.28, 0.3], [0, 0.05, 0.34], [1.3, -0.2, 0.28]]} r={0.035} c={iodine ? '#d6a35c' : '#15803d'} seg={32} />
    <Tube pts={[[-1.3, 0.3, 0.05], [-1.75, 0.55, 0], [-2.05, 0.95, 0]]} r={0.05} c="#15803d" seg={24} />
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* Cảnh 0: lục lạp dưới kính hiển vi */}
      <Damp exact s={w(0)}>
        <Part id="leaf_sample">
          <group position={[-2.7, -0.35, 0]} rotation={[0, 0, -0.35]}>
            <OrgBall r={0.8} c="#4ade80" s={[1.9, 0.62, 0.3]} />
            <Tube pts={[[-1.45, 0, 0.25], [0, 0.05, 0.28], [1.5, 0, 0.22]]} r={0.035} c="#15803d" seg={32} />
            <OrgBall p={[0.75, 0.28, 0.32]} r={0.4} c="#bbf7d0" o={0.75} s={[1.3, 0.75, 0.18]} amp={0.01} />
          </group>
          <Rod a={[-1.15, 1.15, 0.45]} b={[-1.85, 0.35, 0.45]} r={0.035} c="#94a3b8" />
          <Tag show={stage === 0} p={[-2.7, -1.85, 0]} tone="emerald">Bóc biểu bì lá rong · lam kính + nước cất</Tag>
          <Arrow a={[-1.15, -0.15, 0.4]} b={[-0.35, -0.05, 0.4]} c="#0f766e" r={0.045} />
        </Part>
        <Part id="chloroplast_view">
          <group position={[1.75, 0.25, 0.2]}>
            <OrgBall r={1.55} c="#ecfdf5" s={[1, 1, 0.28]} amp={0.012} />
            {/* lưới tế bào biểu bì xếp khít: mỗi tế bào có thành bao quanh,
                lục lạp nằm gọn bên trong từng tế bào */}
            {([
              [-0.48, 0.86], [0.48, 0.86],
              [-0.95, 0.29], [0, 0.29], [0.95, 0.29],
              [-0.95, -0.29], [0, -0.29], [0.95, -0.29],
              [-0.48, -0.86], [0.48, -0.86],
            ] as [number, number][]).map(([cx, cy], ci) => (
              <group key={ci} position={[cx, cy, 0]}>
                {/* chất tế bào nhạt màu lấp đầy ô */}
                <OrgBall p={[0, 0, 0.34]} r={0.5} c={ci % 2 ? '#dcfce7' : '#bbf7d0'} s={[0.92, 0.55, 0.18]} amp={0.01} />
                {/* thành tế bào: viền bo góc khép kín quanh ô */}
                <Tube closed seg={72} r={0.03} c="#15803d"
                  pts={Array.from({ length: 20 }, (_, i) => {
                    const a = (i / 20) * Math.PI * 2;
                    const px = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.55) * 0.46;
                    const py = Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.55) * 0.275;
                    return [px, py, 0.46] as V3;
                  })} />
                {/* lục lạp bầu dục trong tế bào, trôi nhẹ theo dòng tế bào chất */}
                {[[-0.25, 0.1], [0.02, -0.11], [0.25, 0.09], [-0.04, 0.11]].map(([dx, dy], i) => (
                  <Bob key={i} amp={0.025} speed={1.1} phase={ci * 0.9 + i * 0.8}>
                    <OrgBall p={[dx, dy, 0.48]} r={0.11} c={(ci + i) % 2 ? '#16a34a' : '#22c55e'} s={[1.5, 0.72, 0.5]} rot={[0, 0, ((ci + i) % 3 - 1) * 0.45]} />
                  </Bob>
                ))}
              </group>
            ))}
            <Ring R={1.55} r={0.09} c="#0f766e" />
          </group>
          <Tag show={stage === 0} p={[1.75, -2.05, 0]} tone="emerald">Trường kính hiển vi · vật kính 40×</Tag>
        </Part>
      </Damp>

      {/* Cảnh 1: sắc kí giấy */}
      <Damp exact s={w(1)}>
        <Part id="pigment_extract">
          <group position={[-2.85, -0.75, 0]}>
            <Cyl rt={0.34} rb={0.78} h={1.55} c="#bae6fd" o={0.3} open />
            <Cyl p={[0, 0.95, 0]} rt={0.34} h={0.55} c="#bae6fd" o={0.3} open />
            <Cyl p={[0, -0.35, 0]} rt={0.55} rb={0.72} h={0.85} c="#15803d" o={0.75} />
            <OrgBall p={[0, -0.82, 0]} r={0.72} c="#bae6fd" o={0.3} s={[1, 0.28, 1]} amp={0.01} />
            {[-0.3, 0.05, 0.35].map((x, i) => <OrgBall key={i} p={[x, 0.28 + (i % 2) * 0.18, 0.45]} r={0.2} c="#22c55e" s={[1.4, 0.55, 0.4]} rot={[0, 0, i * 0.7]} />)}
          </group>
          <Tag show={stage === 1} p={[-2.85, -2.15, 0]} tone="emerald">Lá + acetone 80% · khoảng 1 giờ</Tag>
          <Arrow a={[-1.95, 0.15, 0.4]} b={[-1.15, 0.35, 0.4]} c="#15803d" r={0.045} />
        </Part>
        <Part id="chromatography">
          <group position={[0.75, -0.15, 0]}>
            <Cyl rt={1.0} rb={0.92} h={3.3} c="#bae6fd" o={0.22} open />
            <OrgBall p={[0, -1.65, 0]} r={0.92} c="#bae6fd" o={0.25} s={[1, 0.28, 1]} amp={0.01} />
            <OrgBall p={[0, 1.72, 0]} r={1.02} c="#0f766e" s={[1, 0.22, 1]} amp={0.01} />
            <Cyl p={[0, -1.38, 0]} rt={0.88} rb={0.84} h={0.5} c="#fde68a" o={0.65} />
            {/* giấy sắc kí */}
            <OrgBall p={[0, 0.15, 0.35]} r={0.62} c="#ffffff" s={[0.78, 2.35, 0.1]} amp={0.008} />
          </group>
          <Tag show={stage === 1} p={[0.75, -2.45, 0]} tone="amber">Dung môi · vệt sắc tố không chạm dung dịch</Tag>
        </Part>
        <Part id="pigment_bands">
          {([[-0.95, '#84cc16', 'Diệp lục b'], [-0.25, '#16a34a', 'Diệp lục a'], [0.5, '#eab308', 'Xanthophyll'], [1.2, '#f97316', 'Carotene']] as [number, string, string][]).map(([y, c, tx], i) => (
            <React.Fragment key={i}>
              <OrgBall p={[0.75, y, 0.52]} r={0.34} c={c} s={[1.25, 0.5, 0.22]} amp={0.02} />
              <Tag show={stage === 1} p={[2.75, y, 0.5]} tone="slate">{tx}</Tag>
              <Rod a={[1.25, y, 0.5]} b={[1.95, y, 0.5]} r={0.02} c={c} />
            </React.Fragment>
          ))}
          <Arrow a={[3.65, -1.15, 0.4]} b={[3.65, 1.45, 0.4]} c="#db2777" r={0.04} />
          <Tag show={stage === 1} p={[3.35, 1.95, 0]} tone="rose">Độ phân cực giảm dần ↑</Tag>
        </Part>
      </Damp>

      {/* Cảnh 2: tinh bột trong quang hợp */}
      <Damp exact s={w(2)}>
        <Sun p={[-3.6, 2.35, 0]} target={[-2.2, 1.0, 0]} />
        <Part id="covered_leaf">
          <Tube pts={[[-2.15, -1.85, 0], [-2.1, -0.7, 0], [-2.15, 0.15, 0]]} r={0.08} c="#15803d" seg={28} />
          <OrgBall p={[-2.15, -2.05, -0.1]} r={0.55} c="#b45309" s={[1.5, 0.75, 0.8]} amp={0.03} />
          <BigLeaf p={[-2.0, 0.85, 0.2]} covered />
          <Tag show={stage === 2} p={[-2.35, -2.85, 0]} tone="slate">Để tối 2 ngày · bịt giấy đen · nắng 4–6 giờ</Tag>
        </Part>
        <Arrow a={[-0.45, 0.75, 0.4]} b={[0.35, 0.75, 0.4]} c="#7c3aed" r={0.05} />
        <Tag show={stage === 2} p={[-0.05, 1.35, 0]} tone="slate">Đun cồn cách thuỷ · rửa nước ấm</Tag>
        <Part id="starch_test">
          <Beaker p={[1.95, -1.35, 0]} liquidC="#7c3aed" s={1.05} />
          <BigLeaf p={[1.95, 0.95, 0.35]} iodine />
          <Flow path={[[3.35, 2.15, 0.55], [3.05, 1.65, 0.6], [2.8, 1.25, 0.6]]} n={3} c="#7c3aed" r={0.06} speed={0.5} />
          <Ball p={[3.5, 2.35, 0.5]} r={0.16} c="#7c3aed" />
          <Tag show={stage === 2} p={[3.35, 2.8, 0]} tone="slate">Iodine</Tag>
          <Tag show={stage === 2} p={[1.35, -0.15, 0]} tone="slate">Phần bị che: không đổi màu</Tag>
          <Tag show={stage === 2} p={[2.75, -2.75, 0]} tone="slate">Phần được sáng: xanh tím = có tinh bột</Tag>
        </Part>
      </Damp>

      {/* Cảnh 3: thải oxygen */}
      <Damp exact s={w(3)}>
        <Sun p={[-3.65, 2.4, 0]} target={[-2.3, 0.8, 0]} />
        <Part id="pondweed">
          <Beaker p={[-2.15, -1.05, 0]} s={1.25} />
          <Pondweed p={[-2.15, -1.15, 0.35]} />
          {/* phễu úp + ống nghiệm úp ngược */}
          <Cyl p={[-2.15, -0.35, 0.45]} rt={0.16} rb={0.62} h={0.85} c="#bae6fd" o={0.35} open />
          <Cyl p={[-2.15, 0.85, 0.45]} rt={0.34} h={1.55} c="#bae6fd" o={0.3} open />
          <OrgBall p={[-2.15, 1.63, 0.45]} r={0.34} c="#bae6fd" o={0.3} s={[1, 0.5, 1]} amp={0.01} />
          <Cyl p={[-2.15, 0.55, 0.45]} rt={0.29} h={0.95} c="#38bdf8" o={0.5} />
          <OrgBall p={[-2.15, 1.35, 0.45]} r={0.29} c="#e0f2fe" o={0.9} s={[1, 0.85, 1]} amp={0.01} />
          <Tag show={stage === 3} p={[-2.15, -2.75, 0]} tone="sky">Ngoài sáng · khoảng 30 phút</Tag>
        </Part>
        <Part id="oxygen_bubbles">
          {[-0.22, 0.02, 0.24].map((dx, i) => (
            <Flow key={i} path={[[-2.15 + dx, -1.35, 0.75], [-2.1 + dx * 0.6, -0.45, 0.8], [-2.15 + dx * 0.4, 0.75, 0.75]]} n={4} c="#e0f2fe" r={0.065} speed={0.55} offset={i * 0.3} />
          ))}
          <Mol kind="o2" p={[-0.85, 1.65, 0.6]} s={1.5} />
          <Tag show={stage === 3} p={[-0.8, 2.3, 0]} tone="sky">Khí O₂ dồn vào ống</Tag>
        </Part>
        <Part id="glowing_splint">
          <Rod a={[-0.15, 0.55, 0.6]} b={[-1.55, 1.35, 0.6]} r={0.035} c="#a16207" />
          <Ball p={[-1.62, 1.4, 0.6]} r={0.11} c="#f97316" />
          <OrgBall p={[-1.75, 1.58, 0.6]} r={0.2} c="#fbbf24" o={0.75} s={[0.75, 1.35, 0.6]} rot={[0, 0, 0.5]} />
          <Tag show={stage === 3} p={[0.15, 0.05, 0]} tone="amber">Que đóm tàn đỏ bùng cháy</Tag>
        </Part>
        <Part id="dark_control">
          <Beaker p={[2.55, -1.05, 0]} liquidC="#64748b" s={1.25} />
          <Pondweed p={[2.55, -1.15, 0.35]} />
          <Cyl p={[2.55, -0.35, 0.45]} rt={0.16} rb={0.62} h={0.85} c="#bae6fd" o={0.35} open />
          <Cyl p={[2.55, 0.85, 0.45]} rt={0.34} h={1.55} c="#bae6fd" o={0.3} open />
          <OrgBall p={[2.55, 1.63, 0.45]} r={0.34} c="#bae6fd" o={0.3} s={[1, 0.5, 1]} amp={0.01} />
          <Cyl p={[2.55, 0.85, 0.45]} rt={0.29} h={1.5} c="#38bdf8" o={0.5} />
          <OrgBall p={[2.55, 0.35, -0.35]} r={1.05} c="#1e293b" o={0.32} s={[1.25, 1.85, 0.55]} amp={0.01} />
          <Ball p={[3.75, 2.3, 0]} r={0.3} c="#fde68a" />
          <Ball p={[3.6, 2.43, 0.18]} r={0.25} c="#334155" />
          <Tag show={stage === 3} p={[2.55, -2.75, 0]} tone="slate">Trong tối: không bọt khí</Tag>
        </Part>
      </Damp>

      <Label id="leaf_sample" p={[-2.85, 1.65, 0]} anchor={[-2.9, 0.15, 0.4]} />
      <Label id="chloroplast_view" p={[1.75, 2.35, 0]} anchor={[1.75, 1.75, 0.5]} />
      <Label id="pigment_extract" p={[-2.85, 1.55, 0]} anchor={[-2.85, 0.45, 0.5]} />
      <Label id="chromatography" p={[0.75, 2.65, 0]} anchor={[0.75, 1.85, 0.4]} />
      <Label id="pigment_bands" p={[2.8, -1.95, 0]} anchor={[1.15, -0.6, 0.55]} onlySelected />
      <Label id="covered_leaf" p={[-2.15, 2.55, 0]} anchor={[-2.55, 1.35, 0.5]} />
      <Label id="starch_test" p={[1.95, 2.65, 0]} anchor={[2.5, 1.35, 0.6]} />
      <Label id="pondweed" p={[-3.35, -0.55, 0]} anchor={[-2.45, -1.15, 0.6]} onlySelected />
      <Label id="oxygen_bubbles" p={[-2.15, 2.55, 0]} anchor={[-2.15, 1.65, 0.6]} />
      <Label id="glowing_splint" p={[0.35, 1.55, 0]} anchor={[-1.55, 1.45, 0.6]} onlySelected />
      <Label id="dark_control" p={[2.55, 2.55, 0]} anchor={[2.55, 1.65, 0.6]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m05_photosynthesis_lab',
  titleVi: 'Thực hành: Quang hợp ở thực vật',
  titleEn: 'Practical: Photosynthesis in Plants',
  source: 'SGK Sinh học 11 KNTT – Bài 5',
  parts,
  stages: [
    { titleVi: 'Quan sát lục lạp', titleEn: 'Observing chloroplasts', descVi: 'Bóc biểu bì lá rong mái chèo, soi kính hiển vi 10× và 40×: lục lạp xanh lục chuyển động trong tế bào.', descEn: 'Peel pondweed leaf epidermis and observe green chloroplasts under the microscope.' },
    { titleVi: 'Tách chiết sắc tố', titleEn: 'Separating pigments', descVi: 'Chiết sắc tố bằng acetone, chạy sắc kí giấy: diệp lục b, diệp lục a, xanthophyll, carotene tách thành vệt riêng.', descEn: 'Extract pigments with acetone and separate them by paper chromatography.' },
    { titleVi: 'Quang hợp tạo tinh bột', titleEn: 'Photosynthesis makes starch', descVi: 'Phần lá được sáng thử iodine xanh tím, phần bịt giấy đen không đổi màu: có ánh sáng mới tạo tinh bột.', descEn: 'The lit leaf part turns blue-black with iodine; the covered part does not.' },
    { titleVi: 'Quang hợp thải oxygen', titleEn: 'Photosynthesis releases oxygen', descVi: 'Rong ngoài sáng thải bọt khí O₂ vào ống nghiệm, que đóm tàn đỏ bùng cháy; đối chứng trong tối không bọt khí.', descEn: 'Pondweed in light releases oxygen bubbles that relight a glowing splint; dark control shows none.' },
  ],
  Scene,
  camera: [0, 0.35, 9.8],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
};
export default def;
