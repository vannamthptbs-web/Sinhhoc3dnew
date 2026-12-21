import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Caps, Ring, Damp, kf } from '../engine';
import { OrgBall, Sun } from './b11_shared';

const parts: ModelDef['parts'] = [
  { id: 'seedling', nameVi: 'Cây con thí nghiệm', nameEn: 'Experimental seedling', ipa: '/ˈsiːdlɪŋ/', color: '#16a34a', stages: [0], descVi: 'Chọn cây con thẳng, khoẻ, chiều cao tương đương nhau, tưới đủ ẩm trước khi bố trí thí nghiệm.', descEn: 'Choose straight, healthy seedlings of similar height and water them well.' },
  { id: 'control', nameVi: 'Mẫu đối chứng', nameEn: 'Control sample', ipa: '/kənˈtrəʊl ˈsɑːmpl/', color: '#65a30d', stages: [0, 1, 2], descVi: 'Mẫu giữ điều kiện bình thường để so sánh; mỗi thí nghiệm chỉ thay đổi một yếu tố.', descEn: 'A sample kept under normal conditions for comparison; change only one variable.' },
  { id: 'record', nameVi: 'Ghi kết quả theo thời gian', nameEn: 'Recording results over time', ipa: '/rɪˈkɔːdɪŋ/', color: '#0284c7', stages: [0, 3], descVi: 'Đánh dấu hướng ban đầu, chụp ảnh cùng góc chụp lúc bắt đầu và sau thí nghiệm, đo góc cong của ngọn, rễ.', descEn: 'Mark the starting direction and photograph from the same angle over time.' },
  { id: 'light_hole', nameVi: 'Hộp tối có lỗ sáng', nameEn: 'Dark box with a light hole', ipa: '/dɑːk bɒks/', color: '#f59e0b', stages: [1], descVi: 'Hộp giấy tối chỉ để ánh sáng lọt qua một lỗ nhỏ ở một phía, tạo kích thích sáng một phía.', descEn: 'A dark box letting light through one small hole creates one-sided light.' },
  { id: 'phototropism_result', nameVi: 'Kết quả hướng sáng', nameEn: 'Phototropism result', ipa: '/ˌfəʊtəʊˈtrəʊpɪzəm/', color: '#22c55e', stages: [1], descVi: 'Sau vài giờ đến 1–2 ngày, ngọn cong về phía lỗ sáng; cây đối chứng sáng đều mọc thẳng.', descEn: 'The shoot bends towards the light hole; the evenly lit control grows straight.' },
  { id: 'gravity_setup', nameVi: 'Bố trí hướng trọng lực', nameEn: 'Gravitropism set-up', ipa: '/ˌɡrævɪˈtrəʊpɪzəm/', color: '#7c3aed', stages: [2], descVi: 'Đặt hạt nảy mầm trên bông ẩm sao cho rễ hướng ngang, giữ ẩm, đặt nơi tối hoặc sáng yếu đều để loại trừ hướng sáng.', descEn: 'Place germinated seeds horizontally on moist cotton in even, weak light.' },
  { id: 'root_response', nameVi: 'Rễ cong xuống', nameEn: 'Root bending down', ipa: '/ruːt/', color: '#b45309', stages: [2], descVi: 'Rễ mầm cong xuống theo chiều trọng lực vì auxin phía dưới nồng độ cao ức chế sinh trưởng rễ.', descEn: 'The root bends down as high auxin below inhibits root growth.' },
  { id: 'shoot_response', nameVi: 'Thân cong lên', nameEn: 'Shoot bending up', ipa: '/ʃuːt/', color: '#16a34a', stages: [2], descVi: 'Thân mầm cong lên ngược chiều trọng lực vì auxin phía dưới kích thích tế bào kéo dài.', descEn: 'The shoot bends up as auxin below promotes cell elongation.' },
  { id: 'mimosa', nameVi: 'Cây trinh nữ', nameEn: 'Mimosa plant', ipa: '/mɪˈməʊzə/', color: '#22c55e', stages: [3], descVi: 'Lá chét xoè khi chưa bị chạm; chạm nhẹ một lần, lá cụp nhanh và cuống lá rủ xuống.', descEn: 'Leaflets are open until touched, then fold rapidly and the stalk droops.' },
  { id: 'touch_stimulus', nameVi: 'Kích thích chạm', nameEn: 'Touch stimulus', ipa: '/tʌtʃ ˈstɪmjələs/', color: '#db2777', stages: [3], descVi: 'Chạm nhẹ bằng đầu ngón tay hoặc que mềm; lá đối chứng để nguyên không chạm để so sánh.', descEn: 'Touch gently once; leave a control leaf untouched for comparison.' },
  { id: 'pulvinus', nameVi: 'Thể gối mất sức trương', nameEn: 'Pulvinus losing turgor', ipa: '/pʌlˈvaɪnəs/', color: '#a855f7', stages: [3], descVi: 'Tín hiệu chạm làm K⁺ và nước rời tế bào thể gối, lá cụp; hết kích thích nước trở lại, lá xoè ra.', descEn: 'Touch makes pulvinus cells lose water and turgor; the leaf later reopens.' },
  { id: 'safety', nameVi: 'An toàn thực hành', nameEn: 'Lab safety', ipa: '/læb ˈseɪfti/', color: '#dc2626', stages: [3], descVi: 'Cẩn thận kéo, dao cắt hộp; rửa tay sau khi tiếp xúc đất; đèn học để xa hộp giấy; không bứt phá lá cây.', descEn: 'Take care with cutting tools, wash hands, keep lamps away from paper boxes.' },
];

const Leaf: React.FC<{ p: [number, number, number]; rot?: number; s?: number; c?: string }> = ({ p, rot = 0, s = 1, c = '#22c55e' }) => (
  <group position={p} scale={s} rotation={[0, 0, rot]}>
    <OrgBall r={0.5} c={c} s={[1.7, 0.6, 0.35]} />
    <Tube pts={[[-0.8, 0, 0.16], [0, 0.04, 0.18], [0.85, 0.08, 0.14]]} r={0.03} c="#15803d" seg={28} />
  </group>
);

const PotPlant: React.FC<{ p: [number, number, number]; bend?: number; c?: string }> = ({ p, bend = 0, c = '#22c55e' }) => (
  <group position={p}>
    <OrgBall p={[0, -0.55, 0]} r={0.6} c="#c2410c" s={[1.25, 0.95, 0.85]} amp={0.02} />
    <OrgBall p={[0, -0.08, 0.08]} r={0.48} c="#92400e" s={[1.35, 0.35, 0.9]} amp={0.05} />
    <Tube pts={[[0, 0, 0], [bend * 0.25, 0.95, 0.05], [bend * 0.75, 1.75, 0.1], [bend * 1.25, 2.3, 0.15]]} r={0.1} c="#15803d" seg={56} />
    <Leaf p={[-0.72 + bend * 0.35, 1.25, 0]} rot={0.55} s={0.9} c={c} />
    <Leaf p={[0.72 + bend * 0.65, 1.65, 0]} rot={-0.4} s={0.9} c={c} />
    <Leaf p={[bend * 1.25 - 0.45, 2.45, 0]} rot={0.65} s={0.8} c={c} />
    <Leaf p={[bend * 1.25 + 0.5, 2.5, 0]} rot={-0.45} s={0.8} c={c} />
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* Cảnh 0: chuẩn bị, đối chứng, ghi chép */}
      <Damp exact s={w(0)}>
        <Part id="seedling">
          <PotPlant p={[-2.35, -1.85, 0]} />
          <Tag show={stage === 0} p={[-2.35, 1.85, 0]} tone="emerald">Cây thẳng, khoẻ, đủ ẩm</Tag>
        </Part>
        <Part id="control">
          <PotPlant p={[0.15, -1.85, 0]} c="#84cc16" />
          <Tag show={stage === 0} p={[0.15, 1.85, 0]} tone="slate">Đối chứng</Tag>
          <Ring p={[0.15, 0.15, 0.45]} R={1.05} r={0.04} c="#65a30d" />
        </Part>
        {/* hạt nảy mầm + dụng cụ */}
        <OrgBall p={[2.35, -1.95, 0.15]} r={0.62} c="#e0f2fe" o={0.8} s={[1.5, 0.5, 0.9]} amp={0.02} />
        {[1.85, 2.35, 2.85].map((x, i) => (
          <React.Fragment key={i}>
            <OrgBall p={[x, -1.55, 0.35]} r={0.28} c="#fde68a" s={[1.15, 0.85, 0.8]} />
            <Tube pts={[[x, -1.75, 0.4], [x + 0.12, -2.05, 0.42]]} r={0.04} c="#d6a35c" seg={20} />
          </React.Fragment>
        ))}
        <Caps p={[3.35, -0.35, 0.35]} len={1.15} r={0.13} c="#facc15" rot={[0, 0, 0.5]} />
        {[0, 1, 2, 3].map(i => (
          <Ball key={i} p={[3.02 + i * 0.22, -0.68 + i * 0.19, 0.52]} r={0.045} c="#92400e" />
        ))}
        <Tag show={stage === 0} p={[2.65, 0.75, 0]} tone="amber">Hạt nảy mầm · thước đo góc cong</Tag>
        <Part id="record">
          <OrgBall p={[2.55, 1.75, 0.1]} r={0.62} c="#f8fafc" s={[1.35, 1.05, 0.28]} amp={0.01} />
          {[-0.32, 0, 0.32].map((dy, i) => (
            <Tube key={i} pts={[[1.95, 1.75 + dy, 0.38], [2.55, 1.78 + dy, 0.4], [3.15, 1.75 + dy, 0.38]]} r={0.035} c="#38bdf8" seg={28} />
          ))}
          <Ball p={[2.05, 2.28, 0.42]} r={0.11} c="#dc2626" />
          <Tag show={stage === 0} p={[2.55, 2.75, 0]} tone="sky">Ảnh trước – sau, cùng góc chụp</Tag>
        </Part>
        <Tag show={stage === 0} p={[-0.85, -2.85, 0]} tone="slate">Chỉ thay đổi một yếu tố mỗi thí nghiệm</Tag>
      </Damp>

      {/* Cảnh 1: hướng sáng trong hộp tối */}
      <Damp exact s={w(1)}>
        <Part id="light_hole">
          {/* hộp giấy tối ĐỤC hoàn toàn, mở mặt trước kiểu cắt lớp để nhìn cây bên trong;
              thành phải chỉ có MỘT lỗ sáng duy nhất ở ngang ngọn cây */}
          <OrgBall p={[-1.28, -1.02, -0.72]} r={1} c="#1e293b" s={[1.62, 2.18, 0.12]} amp={0.01} />
          <OrgBall p={[-2.9, -1.02, 0]} r={1} c="#273449" s={[0.12, 2.18, 0.72]} amp={0.01} />
          <OrgBall p={[-1.28, 1.16, 0]} r={1} c="#273449" s={[1.62, 0.12, 0.72]} amp={0.01} />
          <OrgBall p={[-1.28, -3.2, 0]} r={1} c="#273449" s={[1.62, 0.12, 0.72]} amp={0.01} />
          {/* thành phải: hai đoạn trên/dưới chừa đúng một lỗ tròn y≈0,55 */}
          <OrgBall p={[0.34, 1.0, 0]} r={1} c="#273449" s={[0.12, 0.16, 0.72]} amp={0.01} />
          <OrgBall p={[0.34, -1.48, 0]} r={1} c="#273449" s={[0.12, 1.73, 0.72]} amp={0.01} />
          {/* mép cắt mặt trước của hộp */}
          <OrgBall p={[-2.9, -1.02, 0.72]} r={1} c="#3b4a63" s={[0.09, 2.18, 0.07]} amp={0.01} />
          <OrgBall p={[-1.28, 1.16, 0.72]} r={1} c="#3b4a63" s={[1.62, 0.09, 0.07]} amp={0.01} />
          <OrgBall p={[0.34, -1.48, 0.72]} r={1} c="#3b4a63" s={[0.09, 1.73, 0.07]} amp={0.01} />
          {/* lỗ sáng duy nhất trên thành phải + vệt sáng lọt vào tới ngọn cây */}
          <Ring p={[0.36, 0.55, 0.15]} R={0.3} r={0.06} c="#f59e0b" rot={[0, Math.PI / 2, 0]} />
          <Ball p={[0.36, 0.55, 0.15]} r={0.27} c="#fde68a" s={[0.3, 1, 1]} />
          <Tube pts={[[0.34, 0.55, 0.4], [-0.05, 0.45, 0.42], [-0.38, 0.36, 0.42]]} r={0.1} c="#fde68a" o={0.35} seg={28} />
          <Flow path={[[3.35, 1.7, 0.5], [2.1, 1.15, 0.52], [0.85, 0.72, 0.5], [0.38, 0.56, 0.48], [-0.15, 0.42, 0.46], [-0.42, 0.34, 0.45]]} n={6} c="#fbbf24" r={0.07} speed={0.55} />
          <Tag show={stage === 1} p={[-1.28, 1.65, 0]} tone="slate">Hộp tối đục · một lỗ sáng</Tag>
        </Part>
        <Sun p={[3.65, 2.35, 0]} target={[1.6, 1.55, 0]} />
        <Part id="phototropism_result">
          <PotPlant p={[-1.35, -2.0, 0.15]} bend={0.85} />
          <Arrow a={[-1.25, 0.05, 0.6]} b={[-0.4, 0.38, 0.6]} c="#22c55e" r={0.045} />
          <Tag show={stage === 1} p={[-1.28, -2.95, 0.8]} tone="emerald">Ngọn cong về lỗ sáng</Tag>
        </Part>
        <Part id="control">
          <PotPlant p={[2.55, -2.0, 0]} c="#84cc16" />
          <Tag show={stage === 1} p={[2.55, 1.35, 0]} tone="slate">Đối chứng sáng đều: mọc thẳng</Tag>
        </Part>
      </Damp>

      {/* Cảnh 2: hướng trọng lực trên bông ẩm */}
      <Damp exact s={w(2)}>
        <Part id="gravity_setup">
          <OrgBall p={[0, -0.35, -0.25]} r={1.15} c="#e0f2fe" o={0.65} s={[2.5, 1.55, 0.6]} amp={0.02} />
          <OrgBall p={[0, -0.45, 0.12]} r={0.95} c="#f8fafc" s={[2.35, 1.35, 0.45]} amp={0.045} />
          <Tag show={stage === 2} p={[0, 2.0, 0]} tone="sky">Bông ẩm · tối hoặc sáng yếu đều</Tag>
          <Arrow a={[3.65, 1.85, 0.45]} b={[3.65, 0.75, 0.45]} c="#0284c7" r={0.055} />
          <Tag show={stage === 2} p={[3.65, 2.35, 0]} tone="sky">Trọng lực ↓</Tag>
        </Part>
        {/* hạt giữa: rễ ngang ban đầu cong xuống, thân cong lên */}
        <OrgBall p={[-0.35, -0.25, 0.45]} r={0.55} c="#fde68a" s={[1.25, 0.9, 0.8]} amp={0.02} />
        <Part id="shoot_response">
          <Tube pts={[[-0.05, -0.05, 0.55], [0.75, 0.2, 0.55], [1.15, 0.95, 0.55], [1.25, 1.65, 0.55]]} r={0.1} c="#16a34a" seg={56} />
          <Leaf p={[0.7, 1.75, 0.4]} rot={0.6} s={0.9} />
          <Leaf p={[1.8, 1.85, 0.4]} rot={-0.4} s={0.9} />
          <Tag show={stage === 2} p={[1.85, 0.55, 0]} tone="emerald">Thân cong lên ↑</Tag>
        </Part>
        <Part id="root_response">
          <Tube pts={[[-0.7, -0.45, 0.55], [-1.45, -0.7, 0.55], [-1.85, -1.45, 0.55], [-1.9, -2.15, 0.55]]} r={0.09} c="#d6a35c" seg={56} />
          <Ball p={[-1.9, -2.22, 0.65]} r={0.16} c="#b45309" />
          <Tag show={stage === 2} p={[-2.75, -0.85, 0]} tone="amber">Rễ cong xuống ↓</Tag>
        </Part>
        <Part id="control">
          <OrgBall p={[-3.25, 0.85, 0.3]} r={0.42} c="#fde68a" s={[1.15, 0.85, 0.8]} />
          <Tube pts={[[-3.25, 0.5, 0.45], [-3.2, -0.15, 0.48], [-3.25, -0.75, 0.48]]} r={0.06} c="#d6a35c" seg={32} />
          <Tube pts={[[-3.25, 1.2, 0.45], [-3.2, 1.7, 0.48]]} r={0.06} c="#65a30d" seg={20} />
          <Tag show={stage === 2} p={[-3.25, 2.25, 0]} tone="slate">Đối chứng đặt thẳng</Tag>
        </Part>
        <Tag show={stage === 2} p={[0.65, -2.75, 0]} tone="slate">Sau khoảng 1 ngày: chụp ảnh, ghi hướng mới</Tag>
      </Damp>

      {/* Cảnh 3: trinh nữ, ghi kết quả, an toàn */}
      <Damp exact s={w(3)}>
        <OrgBall p={[-1.85, -2.45, 0]} r={0.6} c="#c2410c" s={[1.3, 0.95, 0.85]} amp={0.02} />
        <Tube pts={[[-1.85, -1.95, 0], [-1.8, -0.85, 0.05], [-1.7, 0.2, 0.1]]} r={0.1} c="#15803d" seg={40} />
        <Part id="mimosa">
          {/* lá xoè trái */}
          <group position={[-3.05, 1.0, 0.15]}>
            <Tube pts={[[1.25, -0.75, 0], [0.55, -0.3, 0.05], [0, 0, 0.1]]} r={0.055} c="#16a34a" seg={32} />
            {[-0.55, -0.28, 0, 0.28, 0.55].map((dx, i) => (
              <React.Fragment key={i}>
                <Leaf p={[dx, 0.28, 0.1]} rot={0.9 - Math.abs(dx)} s={0.42} />
                <Leaf p={[dx, -0.28, 0.1]} rot={-0.9 + Math.abs(dx)} s={0.42} />
              </React.Fragment>
            ))}
          </group>
          {/* lá cụp phải */}
          <group position={[-0.55, 0.7, 0.15]}>
            <Tube pts={[[-1.1, -0.5, 0], [-0.5, -0.32, 0.05], [0, 0, 0.1]]} r={0.055} c="#16a34a" seg={32} />
            {[-0.45, -0.22, 0, 0.22, 0.45].map((dx, i) => (
              <Caps key={i} p={[dx, -0.34, 0.15]} len={0.42} r={0.085} c="#22c55e" rot={[0, 0, dx * 0.7]} />
            ))}
          </group>
          <Tag show={stage === 3} p={[-3.05, 2.1, 0]} tone="emerald">Đối chứng: xoè</Tag>
          <Tag show={stage === 3} p={[-0.5, 2.1, 0]} tone="rose">Bị chạm: cụp, rủ cuống</Tag>
        </Part>
        <Part id="touch_stimulus">
          <Caps p={[0.55, 1.55, 0.5]} len={0.85} r={0.17} c="#fcd9b8" rot={[0, 0, 0.85]} />
          <Arrow a={[0.1, 1.15, 0.55]} b={[-0.35, 0.9, 0.55]} c="#db2777" r={0.045} />
        </Part>
        <Part id="pulvinus">
          <Ball p={[-1.7, 0.28, 0.45]} r={0.2} c="#a855f7" />
          <Ball p={[-0.58, 0.74, 0.45]} r={0.17} c="#c084fc" />
          <Flow path={[[-0.55, 0.62, 0.6], [-1.05, 0.2, 0.6], [-1.6, 0.0, 0.55]]} n={3} c="#38bdf8" r={0.06} speed={0.55} />
          <Tag show={stage === 3} p={[-1.75, -1.2, 0]} tone="slate">Thể gối mất nước → cụp; hồi phục → xoè lại</Tag>
        </Part>
        <Part id="record">
          <OrgBall p={[2.45, 0.95, 0.1]} r={0.72} c="#f8fafc" s={[1.45, 1.25, 0.28]} amp={0.01} />
          {[-0.42, -0.14, 0.14, 0.42].map((dy, i) => (
            <Tube key={i} pts={[[1.75, 0.95 + dy, 0.4], [2.45, 0.98 + dy, 0.42], [3.15, 0.95 + dy, 0.4]]} r={0.035} c={i === 0 ? '#dc2626' : '#38bdf8'} seg={28} />
          ))}
          <Tag show={stage === 3} p={[2.45, 2.35, 0]} tone="sky">Báo cáo: kết quả · giải thích · kết luận</Tag>
        </Part>
        <Part id="safety">
          <Ball p={[1.85, -1.55, 0.5]} r={0.34} c="#38bdf8" />
          <Ball p={[2.45, -1.75, 0.5]} r={0.27} c="#7dd3fc" />
          <Flow path={[[1.85, -1.25, 0.6], [2.15, -1.65, 0.6], [2.45, -2.05, 0.55]]} n={3} c="#38bdf8" r={0.06} speed={0.5} />
          <Caps p={[3.35, -1.35, 0.4]} len={0.7} r={0.12} c="#94a3b8" rot={[0, 0, -0.6]} />
          <Tag show={stage === 3} p={[2.55, -2.75, 0]} tone="rose">Rửa tay · cẩn thận dao, kéo · đèn xa hộp giấy</Tag>
        </Part>
      </Damp>

      <Label id="seedling" p={[-3.55, 0.85, 0.3]} anchor={[-2.75, 0.35, 0.4]} onlySelected />
      <Label id="control" p={[kf(t, [0.15, 2.55, -3.25, 5.5]), kf(t, [2.85, 2.45, 2.95, 0]), 0.4]} anchor={[kf(t, [0.15, 2.55, -3.25, 5.5]), kf(t, [1.15, 1.15, 1.75, 0]), 0.45]} onlySelected={stage !== 0} />
      <Label id="record" p={[kf(t, [3.75, 5.5, 5.5, 3.85]), kf(t, [1.35, 0, 0, 0.55]), 0.45]} anchor={[kf(t, [3.25, 5.5, 5.5, 3.3]), kf(t, [1.75, 0, 0, 0.95]), 0.5]} onlySelected />
      <Label id="light_hole" p={[-3.45, 1.65, 0.45]} anchor={[-1.9, 1.15, 0.5]} />
      <Label id="phototropism_result" p={[0.35, 2.75, 0.5]} anchor={[-0.35, 0.4, 0.55]} onlySelected />
      <Label id="gravity_setup" p={[-2.85, -2.55, 0.5]} anchor={[-1.55, -1.35, 0.55]} onlySelected />
      <Label id="root_response" p={[-3.55, -1.85, 0.55]} anchor={[-1.95, -2.15, 0.65]} onlySelected />
      <Label id="shoot_response" p={[2.85, 2.55, 0.55]} anchor={[1.3, 1.75, 0.65]} onlySelected />
      <Label id="mimosa" p={[-3.35, -0.45, 0.4]} anchor={[-3.0, 0.85, 0.5]} onlySelected />
      <Label id="touch_stimulus" p={[0.95, 2.55, 0.55]} anchor={[0.35, 1.35, 0.6]} />
      <Label id="pulvinus" p={[-3.6, -1.65, 0.55]} anchor={[-1.78, 0.22, 0.6]} onlySelected />
      <Label id="safety" p={[3.75, -2.15, 0.55]} anchor={[3.3, -1.35, 0.6]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m16_plant_responsiveness_lab',
  titleVi: 'Thực hành cảm ứng ở thực vật',
  titleEn: 'Practical: Responsiveness in Plants',
  source: 'SGK Sinh học 11 KNTT – Bài 16',
  parts,
  stages: [
    { titleVi: 'Chuẩn bị và đối chứng', titleEn: 'Preparation and control', descVi: 'Chọn cây con, hạt nảy mầm đồng đều; bố trí mẫu đối chứng, chỉ thay đổi một yếu tố, ghi ảnh ban đầu.', descEn: 'Select uniform seedlings and seeds, set up a control and record the starting state.' },
    { titleVi: 'Thí nghiệm hướng sáng', titleEn: 'Phototropism experiment', descVi: 'Cây trong hộp tối cong về phía lỗ sáng; cây đối chứng chiếu sáng đều mọc thẳng.', descEn: 'The shoot in the dark box bends to the light hole; the evenly lit control grows straight.' },
    { titleVi: 'Thí nghiệm hướng trọng lực', titleEn: 'Gravitropism experiment', descVi: 'Hạt nảy mầm đặt ngang trên bông ẩm: rễ cong xuống, thân cong lên sau khoảng một ngày.', descEn: 'Horizontal germinated seeds on moist cotton: root bends down, shoot bends up.' },
    { titleVi: 'Ứng động trinh nữ và thu hoạch', titleEn: 'Mimosa movement and reporting', descVi: 'Chạm nhẹ lá trinh nữ cụp do thể gối mất sức trương, hồi phục xoè lại; viết báo cáo, đảm bảo an toàn.', descEn: 'Touch folds mimosa leaflets through pulvinus turgor loss; record results and work safely.' },
  ],
  Scene,
  camera: [0, 0.3, 9.8],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
};
export default def;
