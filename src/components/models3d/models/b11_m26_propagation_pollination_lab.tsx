import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Caps, Damp, kf } from '../engine';
import { OrgBall } from './b11_shared';

const parts: ModelDef['parts'] = [
  { id: 'cutting', nameVi: 'Giâm cành', nameEn: 'Stem cutting', ipa: '/ˈkʌtɪŋ/', color: '#16a34a', stages: [0], descVi: 'Đoạn cành bánh tẻ có mắt ngủ cắm vào đất ẩm, tỉa bớt lá giảm thoát hơi nước, ra rễ bất định.', descEn: 'A semi-woody stem piece planted in moist soil forms adventitious roots.' },
  { id: 'adventitious_root', nameVi: 'Rễ bất định', nameEn: 'Adventitious root', ipa: '/ˌædvənˈtɪʃəs ruːt/', color: '#b45309', stages: [0, 1, 3], descVi: 'Rễ mọc từ thân cành giâm hoặc vết chiết, hút nước nuôi cây con.', descEn: 'Roots growing from the stem of a cutting or layered branch.' },
  { id: 'air_layering', nameVi: 'Chiết cành', nameEn: 'Air layering', ipa: '/eə ˈleɪərɪŋ/', color: '#0d9488', stages: [1], descVi: 'Khoanh vỏ, cạo tầng sinh gỗ, bó bầu đất ẩm trên cành còn nối cây mẹ cho ra rễ rồi cắt trồng.', descEn: 'Rooting a ringed branch on the mother plant before cutting it off.' },
  { id: 'grafting', nameVi: 'Ghép cành, ghép mắt', nameEn: 'Grafting', ipa: '/ˈɡrɑːftɪŋ/', color: '#65a30d', stages: [1], descVi: 'Cành ghép hoặc mắt ghép nối vào gốc ghép, tầng sinh gỗ hai phần tiếp xúc khít, buộc giữ ẩm.', descEn: 'Joining a scion or bud onto a rootstock with cambium layers touching.' },
  { id: 'cambium', nameVi: 'Tầng sinh gỗ', nameEn: 'Cambium', ipa: '/ˈkæmbiəm/', color: '#84cc16', stages: [1], descVi: 'Lớp tế bào phân chia giữa gỗ và vỏ; tiếp xúc khít là điều kiện ghép thành công.', descEn: 'The dividing layer between wood and bark; contact is key to grafting.' },
  { id: 'emasculation', nameVi: 'Khử đực', nameEn: 'Emasculation', ipa: '/ɪˌmæskjəˈleɪʃn/', color: '#db2777', stages: [2], descVi: 'Gắp bỏ bao phấn trước khi chín để tránh tự thụ phấn khi lai hoa lưỡng tính.', descEn: 'Removing anthers before maturity to prevent self-pollination.' },
  { id: 'isolation_bag', nameVi: 'Túi bao cách li', nameEn: 'Isolation bag', ipa: '/ˌaɪsəˈleɪʃn bæɡ/', color: '#0284c7', stages: [2, 3], descVi: 'Bao hoa đã khử đực và sau thụ phấn để ngăn hạt phấn lạ, côn trùng; ghi thẻ giống, ngày.', descEn: 'Bagging the flower to keep out unwanted pollen and insects.' },
  { id: 'artificial_pollination', nameVi: 'Thụ phấn nhân tạo', nameEn: 'Artificial pollination', ipa: '/ˌɑːtɪˈfɪʃl ˌpɒləˈneɪʃn/', color: '#f59e0b', stages: [2], descVi: 'Quét hạt phấn chín lên đầu nhụy tiết chất dính bằng bút lông mềm, đúng thời điểm.', descEn: 'Applying ripe pollen to a receptive stigma by hand.' },
  { id: 'fruit_set', nameVi: 'Đậu quả, cây con sống', nameEn: 'Fruit set and survival', ipa: '/fruːt set/', color: '#ea580c', stages: [3], descVi: 'Kết quả ghi chép: tỉ lệ cành ra rễ, sống, hoa đậu quả và giải thích nguyên nhân thành công, thất bại.', descEn: 'Recording rooting, survival and fruit set rates with explanations.' },
  { id: 'safety', nameVi: 'An toàn thực hành', nameEn: 'Practical safety', ipa: '/ˈpræktɪkl ˈseɪfti/', color: '#7c3aed', stages: [0, 1, 2, 3], descVi: 'Cắt hướng ra ngoài, khử trùng dao kéo, đeo găng, tránh dị ứng phấn, rửa tay sau thực hành.', descEn: 'Cut away from the body, sterilise tools, wear gloves and wash hands.' },
];

const Leaf: React.FC<{ p: [number, number, number]; rot?: number; s?: number; c?: string }> = ({ p, rot = 0, s = 1, c = '#22c55e' }) => (
  <group position={p} scale={s} rotation={[0, 0, rot]}>
    <OrgBall r={0.5} c={c} s={[1.7, 0.6, 0.35]} />
    <Tube pts={[[-0.8, 0, 0.16], [0, 0.04, 0.18], [0.85, 0.08, 0.14]]} r={0.03} c="#15803d" seg={28} />
  </group>
);

const Pot: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <OrgBall r={0.68} c="#c2410c" s={[1.3, 1, 0.9]} amp={0.02} />
    <OrgBall p={[0, 0.55, 0.08]} r={0.55} c="#92400e" s={[1.4, 0.38, 0.95]} amp={0.05} />
  </group>
);

const Flower: React.FC<{ p: [number, number, number]; s?: number; c?: string }> = ({ p, s = 1, c = '#f472b6' }) => (
  <group position={p} scale={s}>
    {[0, 1, 2, 3, 4, 5].map(i => {
      const a = (i / 6) * Math.PI * 2;
      return <OrgBall key={i} p={[Math.cos(a) * 0.62, Math.sin(a) * 0.62, -0.12]} r={0.42} c={i % 2 ? '#f9a8d4' : c} s={[1.35, 0.75, 0.4]} rot={[0, 0, a]} />;
    })}
    <Ball r={0.26} c="#fbbf24" />
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Pot p={[-2.45, -2.25, 0]} s={1.25} />
        <Pot p={[0.15, -2.25, 0]} s={1.25} />
        <Part id="cutting">
          {[-2.85, -2.1, -0.25, 0.5].map((x, i) => (
            <group key={i}>
              <Tube pts={[[x, -1.55, 0.3], [x + 0.18, -0.45, 0.38], [x + 0.3, 0.55, 0.42]]} r={0.075} c="#65a30d" seg={36} />
              <Leaf p={[x + 0.72, 0.72, 0.3]} rot={-0.4} s={0.72} />
              <Ball p={[x + 0.22, -0.05, 0.55]} r={0.11} c="#365314" />
            </group>
          ))}
          <Tag show={stage === 0} p={[-1.15, 1.95, 0]} tone="emerald">Cành bánh tẻ 15–20 cm · 2–3 mắt · tỉa bớt lá</Tag>
          <Tag show={stage === 0} p={[-1.15, -3.05, 0]} tone="sky">Đất ẩm, râm mát · không úng</Tag>
        </Part>
        <Part id="adventitious_root">
          {[-2.75, -0.15].map((x, i) => (
            <group key={i}>
              {[-0.25, 0, 0.25].map((dx, j) => (
                <Tube key={j} pts={[[x + dx * 0.4, -1.5, 0.62], [x + dx, -1.95, 0.66], [x + dx * 1.4, -2.3, 0.62]]} r={0.035} c="#fde68a" seg={28} />
              ))}
            </group>
          ))}
          <Tag show={stage === 0} p={[2.15, -0.55, 0]} tone="amber">Sau 1–vài tuần: rễ bất định trắng</Tag>
        </Part>
        <Part id="safety">
          <Caps p={[3.05, 1.55, 0.45]} len={1.05} r={0.13} c="#94a3b8" rot={[0, 0, 0.85]} />
          <Caps p={[3.55, 1.15, 0.45]} len={0.8} r={0.11} c="#64748b" rot={[0, 0, 0.35]} />
          <Ball p={[2.65, 2.05, 0.55]} r={0.16} c="#7c3aed" />
          <Tag show={stage === 0} p={[3.05, 0.35, 0]} tone="slate">Dao kéo khử trùng · cắt hướng ra ngoài</Tag>
        </Part>
        <Flow path={[[1.55, 1.75, 0.6], [0.65, 1.15, 0.6], [-0.15, 0.85, 0.6]]} n={3} c="#38bdf8" r={0.065} speed={0.45} />
        <Tag show={stage === 0} p={[2.15, 2.55, 0]} tone="sky">Tưới giữ ẩm vừa phải</Tag>
      </Damp>

      <Damp exact s={w(1)}>
        {/* cây mẹ chiết bên trái */}
        <Tube pts={[[-2.75, -2.85, -0.15], [-2.7, -0.9, 0], [-2.55, 0.65, 0.1], [-1.85, 1.75, 0.2]]} r={0.14} c="#92400e" seg={48} />
        <Leaf p={[-3.55, 1.15, 0]} rot={0.6} s={1.05} />
        <Leaf p={[-1.55, 2.05, 0]} rot={-0.4} s={1.05} />
        <Leaf p={[-3.35, -0.15, 0]} rot={0.35} s={0.95} />
        <Part id="air_layering">
          <OrgBall p={[-2.28, 1.18, 0.42]} r={0.52} c="#78350f" s={[1.05, 1.3, 0.85]} />
          <OrgBall p={[-2.28, 1.18, 0.72]} r={0.4} c="#e0f2fe" o={0.45} s={[1.1, 1.35, 0.55]} />
          <Tube pts={[[-2.62, 1.72, 0.72], [-2.28, 1.82, 0.78], [-1.94, 1.7, 0.72]]} r={0.04} c="#dc2626" seg={28} />
          <Tube pts={[[-2.62, 0.68, 0.72], [-2.28, 0.58, 0.78], [-1.94, 0.7, 0.72]]} r={0.04} c="#dc2626" seg={28} />
          <Tag show={stage === 1} p={[-2.55, -1.85, 0]} tone="emerald">Chiết: khoanh vỏ · cạo tầng sinh gỗ · bó bầu ẩm</Tag>
        </Part>
        <Part id="adventitious_root">
          {[-0.22, 0, 0.22].map((dx, i) => (
            <Tube key={i} pts={[[-2.28 + dx, 0.95, 0.85], [-2.35 + dx * 1.4, 0.55, 0.88], [-2.25 + dx * 1.7, 0.22, 0.85]]} r={0.032} c="#fef3c7" seg={28} />
          ))}
        </Part>
        {/* ghép bên phải */}
        <Pot p={[2.35, -2.35, 0]} s={1.15} />
        <Tube pts={[[2.35, -1.75, 0.25], [2.35, -0.65, 0.35], [2.35, 0.15, 0.4]]} r={0.16} c="#92400e" seg={36} />
        <Part id="grafting">
          <Tube pts={[[2.35, 0.15, 0.45], [2.42, 1.05, 0.5], [2.55, 1.85, 0.5]]} r={0.11} c="#65a30d" seg={36} />
          <Leaf p={[1.65, 1.75, 0.3]} rot={0.55} s={0.95} c="#4ade80" />
          <Leaf p={[3.35, 2.0, 0.3]} rot={-0.45} s={0.95} c="#4ade80" />
          <Tube pts={[[2.08, 0.42, 0.68], [2.35, 0.3, 0.72], [2.62, 0.42, 0.68]]} r={0.045} c="#dc2626" seg={28} />
          <Tube pts={[[2.1, -0.18, 0.68], [2.35, -0.3, 0.72], [2.6, -0.18, 0.68]]} r={0.045} c="#dc2626" seg={28} />
          <Tag show={stage === 1} p={[2.35, 2.85, 0]} tone="emerald">Cành ghép giữ giống tốt</Tag>
          <Tag show={stage === 1} p={[2.35, -3.05, 0]} tone="slate">Gốc ghép khoẻ · buộc chặt, giữ ẩm vết ghép</Tag>
        </Part>
        <Part id="cambium">
          <Ball p={[2.35, 0.12, 0.78]} r={0.17} c="#84cc16" />
          <Arrow a={[3.65, 0.75, 0.7]} b={[2.62, 0.25, 0.75]} c="#65a30d" r={0.04} />
          <Tag show={stage === 1} p={[3.55, 1.15, 0]} tone="amber">Tầng sinh gỗ tiếp xúc khít</Tag>
        </Part>
        <Part id="safety">
          <Ball p={[0.05, -2.55, 0.55]} r={0.18} c="#7c3aed" />
          <Tag show={stage === 1} p={[0.05, -3.05, 0]} tone="slate">Khử trùng dao giữa các cây</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(2)}>
        <Tube pts={[[-2.9, -2.9, -0.15], [-2.85, -0.9, 0], [-2.9, 0.35, 0.1]]} r={0.1} c="#15803d" seg={40} />
        <Leaf p={[-3.75, -1.55, 0]} rot={0.55} s={0.95} />
        <Part id="emasculation">
          <Flower p={[-2.9, 1.35, 0]} s={1.35} />
          <Caps p={[-1.85, 2.15, 0.6]} len={1.15} r={0.07} c="#94a3b8" rot={[0, 0, 0.95]} />
          <Caps p={[-1.75, 1.95, 0.6]} len={1.15} r={0.07} c="#64748b" rot={[0, 0, 1.15]} />
          <Ball p={[-2.35, 1.7, 0.72]} r={0.15} c="#f59e0b" />
          <Tag show={stage === 2} p={[-2.9, 2.95, 0]} tone="rose">1. Khử đực: gắp bao phấn chưa chín</Tag>
        </Part>
        <Part id="isolation_bag">
          <OrgBall p={[0.15, 1.15, 0.25]} r={0.78} c="#e0f2fe" o={0.42} s={[1, 1.3, 0.8]} />
          <Flower p={[0.15, 1.05, 0.35]} s={0.95} />
          <Tube pts={[[-0.28, 0.28, 0.72], [0.15, 0.18, 0.78], [0.58, 0.3, 0.72]]} r={0.04} c="#0284c7" seg={28} />
          <Caps p={[0.85, -0.25, 0.65]} len={0.55} r={0.2} c="#fef3c7" rot={[0, 0, 0.35]} />
          <Tag show={stage === 2} p={[0.15, 2.75, 0]} tone="sky">2. Bao cách li · ghi thẻ giống, ngày</Tag>
        </Part>
        <Tube pts={[[3.05, -2.9, -0.15], [3.0, -0.9, 0], [3.05, 0.35, 0.1]]} r={0.1} c="#15803d" seg={40} />
        <Leaf p={[3.85, -1.55, 0]} rot={-0.55} s={0.95} />
        <Flower p={[3.05, 1.35, 0]} s={1.3} c="#fb923c" />
        <Part id="artificial_pollination">
          <Caps p={[2.05, 2.35, 0.65]} len={1.25} r={0.09} c="#b45309" rot={[0, 0, 0.9]} />
          <Ball p={[2.62, 1.9, 0.78]} r={0.2} c="#f59e0b" />
          <Flow path={[[2.75, 1.75, 0.85], [2.15, 1.25, 0.85], [1.35, 1.05, 0.85], [0.55, 1.15, 0.85]]} n={4} c="#f59e0b" r={0.07} speed={0.42} />
          <Tag show={stage === 2} p={[2.95, 2.95, 0]} tone="amber">3. Quét phấn chín lên đầu nhụy dính</Tag>
          <Tag show={stage === 2} p={[0.15, -1.35, 0]} tone="emerald">4. Bao lại · ghi ngày thụ phấn</Tag>
        </Part>
        <Part id="safety">
          <Tag show={stage === 2} p={[-2.65, -2.75, 0]} tone="slate">Dị ứng phấn: đeo khẩu trang, găng tay</Tag>
          <Ball p={[3.15, -2.45, 0.55]} r={0.18} c="#7c3aed" />
        </Part>
      </Damp>

      <Damp exact s={w(3)}>
        <Pot p={[-2.75, -2.3, 0]} s={1.2} />
        <Tube pts={[[-2.75, -1.7, 0.3], [-2.7, -0.55, 0.38], [-2.75, 0.55, 0.42]]} r={0.085} c="#65a30d" seg={36} />
        <Leaf p={[-3.55, 0.45, 0.25]} rot={0.6} />
        <Leaf p={[-1.95, 0.85, 0.25]} rot={-0.45} />
        <Part id="adventitious_root">
          {[-0.28, 0, 0.28].map((dx, i) => (
            <Tube key={i} pts={[[-2.75 + dx * 0.4, -1.62, 0.68], [-2.75 + dx, -2.05, 0.72], [-2.75 + dx * 1.35, -2.4, 0.68]]} r={0.035} c="#fef3c7" seg={28} />
          ))}
          <Tag show={stage === 3} p={[-2.75, 2.05, 0]} tone="emerald">Cành giâm sống, ra chồi mới</Tag>
        </Part>
        <Tube pts={[[0.55, -2.9, -0.15], [0.5, -0.9, 0], [0.55, 0.3, 0.1]]} r={0.1} c="#15803d" seg={40} />
        <Leaf p={[-0.25, -1.6, 0]} rot={0.55} s={0.95} />
        <Leaf p={[1.35, -1.85, 0]} rot={-0.5} s={0.95} />
        <Part id="fruit_set">
          <OrgBall p={[0.55, 1.05, 0.35]} r={0.72} c="#f97316" s={[0.95, 1.15, 0.85]} />
          <Tube pts={[[0.55, 1.75, 0.45], [0.62, 2.15, 0.45]]} r={0.055} c="#92400e" seg={24} />
          <OrgBall p={[2.55, -0.35, 0.3]} r={0.55} c="#fb923c" s={[0.95, 1.1, 0.85]} />
          <Tag show={stage === 3} p={[0.55, 2.75, 0]} tone="amber">Hoa thụ phấn nhân tạo đậu quả</Tag>
          <Tag show={stage === 3} p={[1.55, -2.75, 0]} tone="slate">Báo cáo: tỉ lệ ra rễ, sống, đậu quả (%)</Tag>
        </Part>
        <Part id="isolation_bag">
          <Caps p={[1.45, 0.55, 0.68]} len={0.6} r={0.21} c="#fef3c7" rot={[0, 0, 0.3]} />
          <Tag show={stage === 3} p={[2.75, 1.15, 0]} tone="sky">Thẻ ghi giống bố, mẹ, ngày</Tag>
        </Part>
        <Part id="safety">
          <OrgBall p={[3.35, -2.15, 0.35]} r={0.52} c="#bae6fd" o={0.8} s={[1.35, 0.75, 0.8]} />
          <Flow path={[[3.05, -1.45, 0.65], [3.2, -1.85, 0.68], [3.35, -2.15, 0.68]]} n={3} c="#38bdf8" r={0.06} speed={0.5} />
          <Tag show={stage === 3} p={[3.25, -3.0, 0]} tone="slate">Rửa tay · thu gom rác, nilon</Tag>
          <Tag show={stage === 3} p={[-2.65, -3.05, 0]} tone="rose">Thất bại: úng, khô, nấm, sai thời điểm</Tag>
        </Part>
      </Damp>

      <Label id="cutting" p={[-3.55, 2.75, 0.6]} anchor={[-2.55, 0.35, 0.6]} />
      <Label id="adventitious_root" p={[3.55, -1.55, 0.7]} anchor={[-0.15, -1.95, 0.75]} onlySelected />
      <Label id="air_layering" p={[-3.65, 2.85, 0.7]} anchor={[-2.3, 1.25, 0.85]} />
      <Label id="grafting" p={[3.65, -1.75, 0.7]} anchor={[2.45, 1.15, 0.7]} onlySelected />
      <Label id="cambium" p={[0.15, 2.85, 0.8]} anchor={[2.35, 0.15, 0.85]} onlySelected />
      <Label id="emasculation" p={[-3.65, -2.15, 0.7]} anchor={[-2.9, 1.45, 0.65]} />
      <Label id="isolation_bag" p={[-1.35, -2.15, 0.8]} anchor={[0.15, 1.25, 0.85]} onlySelected />
      <Label id="artificial_pollination" p={[3.65, -2.35, 0.8]} anchor={[2.7, 1.85, 0.9]} />
      <Label id="fruit_set" p={[-3.65, 2.95, 0.7]} anchor={[0.55, 1.15, 0.8]} />
      <Label id="safety" p={[3.65, 2.95, 0.7]} anchor={[3.1, 1.55, 0.7]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m26_propagation_pollination_lab',
  titleVi: 'Thực hành nhân giống vô tính và thụ phấn cho cây',
  titleEn: 'Practical: Vegetative Propagation and Pollination',
  source: 'SGK Sinh học 11 KNTT – Bài 26',
  parts,
  stages: [
    { titleVi: 'Giâm cành', titleEn: 'Stem cuttings', descVi: 'Cắt cành bánh tẻ có mắt ngủ, tỉa bớt lá, cắm đất ẩm nơi râm mát; theo dõi rễ bất định và chồi mới.', descEn: 'Plant semi-woody cuttings in moist soil and watch for roots and shoots.' },
    { titleVi: 'Chiết cành và ghép', titleEn: 'Air layering and grafting', descVi: 'Chiết khoanh vỏ bó bầu ẩm trên cây mẹ; ghép cho tầng sinh gỗ tiếp xúc khít, buộc giữ ẩm vết ghép.', descEn: 'Layer ringed branches and graft with cambium layers touching.' },
    { titleVi: 'Thụ phấn nhân tạo', titleEn: 'Artificial pollination', descVi: 'Khử đực, bao cách li, quét phấn chín lên đầu nhụy đúng thời điểm, bao lại và ghi thẻ.', descEn: 'Emasculate, bag, apply ripe pollen, rebag and label.' },
    { titleVi: 'Kết quả và an toàn', titleEn: 'Results and safety', descVi: 'Ghi tỉ lệ ra rễ, sống, đậu quả, giải thích nguyên nhân; rửa tay, khử trùng dụng cụ, thu gom rác.', descEn: 'Record success rates, explain causes, and clean up safely.' },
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
