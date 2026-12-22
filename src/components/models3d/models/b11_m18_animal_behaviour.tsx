import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Caps, Ring, Damp, kf } from '../engine';
import { OrgBall, Sun } from './b11_shared';

const parts: ModelDef['parts'] = [
  { id: 'innate', nameVi: 'Tập tính bẩm sinh', nameEn: 'Innate behaviour', ipa: '/ɪˈneɪt bɪˈheɪvjə/', color: '#7c3aed', stages: [0], descVi: 'Sinh ra đã có, di truyền từ bố mẹ, đặc trưng cho loài, tương đối ổn định, không cần học tập.', descEn: 'Present at birth, inherited, typical of the species and relatively stable.' },
  { id: 'spider_web', nameVi: 'Nhện giăng tơ', nameEn: 'Spider web building', ipa: '/ˈspaɪdə web/', color: '#64748b', stages: [0], descVi: 'Ví dụ tập tính bẩm sinh: nhện giăng lưới tơ để bắt mồi mà không cần học từ bố mẹ.', descEn: 'An innate behaviour: spiders build webs to catch prey without learning.' },
  { id: 'instinct', nameVi: 'Bản năng', nameEn: 'Instinct', ipa: '/ˈɪnstɪŋkt/', color: '#a855f7', stages: [0], descVi: 'Kiểu tập tính di truyền giúp con non phản ứng đúng ngay từ khi mới sinh, như bú mẹ, há miệng đòi ăn.', descEn: 'Inherited behaviour patterns that help newborns respond correctly.' },
  { id: 'conditioning', nameVi: 'Điều kiện hoá', nameEn: 'Conditioning', ipa: '/kənˈdɪʃənɪŋ/', color: '#db2777', stages: [1], descVi: 'Học bằng liên hệ giữa kích thích, hành vi và phần thưởng hoặc hình phạt; cơ sở huấn luyện vật nuôi.', descEn: 'Learning by association between stimulus, behaviour and reward or punishment.' },
  { id: 'bell', nameVi: 'Kích thích có điều kiện', nameEn: 'Conditioned stimulus', ipa: '/kənˈdɪʃnd ˈstɪmjələs/', color: '#f59e0b', stages: [1], descVi: 'Tiếng chuông báo hiệu thức ăn trở thành kích thích có điều kiện làm chó tiết nước bọt.', descEn: 'A bell signalling food becomes a conditioned stimulus for salivation.' },
  { id: 'reward', nameVi: 'Phần thưởng', nameEn: 'Reward', ipa: '/rɪˈwɔːd/', color: '#ea580c', stages: [1], descVi: 'Thức ăn, lời khen đúng lúc củng cố hành vi mong muốn trong điều kiện hoá thao tác.', descEn: 'Food or praise given at the right time reinforces desired behaviour.' },
  { id: 'imprinting', nameVi: 'In dấu', nameEn: 'Imprinting', ipa: '/ɪmˈprɪntɪŋ/', color: '#0284c7', stages: [2], descVi: 'Con non mới nở ghi nhớ và đi theo vật chuyển động đầu tiên nhìn thấy, thường là mẹ, trong giai đoạn nhạy cảm ngắn.', descEn: 'Young animals follow the first moving object they see during a sensitive period.' },
  { id: 'habituation', nameVi: 'Học quen', nameEn: 'Habituation', ipa: '/həˌbɪtʃuˈeɪʃn/', color: '#0d9488', stages: [2], descVi: 'Giảm dần đáp ứng với kích thích lặp lại vô hại, ví dụ chim không còn sợ bù nhìn.', descEn: 'A gradual decrease in response to a repeated harmless stimulus.' },
  { id: 'observational', nameVi: 'Học qua quan sát', nameEn: 'Observational learning', ipa: '/ˌɒbzəˈveɪʃənl ˈlɜːnɪŋ/', color: '#16a34a', stages: [2], descVi: 'Con non học kiếm ăn, tránh kẻ thù bằng quan sát, bắt chước bố mẹ và đồng loại.', descEn: 'Young animals learn by watching and imitating parents and others.' },
  { id: 'social', nameVi: 'Tập tính xã hội', nameEn: 'Social behaviour', ipa: '/ˈsəʊʃl bɪˈheɪvjə/', color: '#f472b6', stages: [3], descVi: 'Sống thành đàn, hợp tác kiếm ăn, bảo vệ nhau, phân công lao động như đàn ong, kiến.', descEn: 'Living in groups, cooperating in feeding, defence and division of labour.' },
  { id: 'migration', nameVi: 'Di cư', nameEn: 'Migration', ipa: '/maɪˈɡreɪʃn/', color: '#0369a1', stages: [3], descVi: 'Di chuyển theo mùa tới nơi sống thuận lợi hơn về thức ăn, khí hậu, sinh sản.', descEn: 'Seasonal movement to habitats with better food, climate or breeding conditions.' },
  { id: 'territorial', nameVi: 'Bảo vệ lãnh thổ', nameEn: 'Territorial behaviour', ipa: '/ˌterɪˈtɔːriəl/', color: '#dc2626', stages: [3], descVi: 'Đánh dấu, bảo vệ khu vực sống, kiếm ăn, sinh sản trước cá thể cùng loài khác.', descEn: 'Marking and defending an area for feeding and breeding.' },
];

const Dog: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <OrgBall r={0.72} c="#d6a35c" s={[1.45, 0.9, 0.78]} amp={0.02} />
    <OrgBall p={[0.98, 0.45, 0.12]} r={0.46} c="#e7c08a" s={[1, 0.95, 0.82]} />
    <Caps p={[0.72, 0.72, 0.18]} len={0.5} r={0.14} c="#92400e" rot={[0, 0, 0.55]} />
    <OrgBall p={[1.42, 0.25, 0.3]} r={0.24} c="#ffedd5" s={[1.15, 0.75, 0.8]} />
    <Ball p={[1.62, 0.34, 0.42]} r={0.09} c="#0f172a" />
    <Ball p={[1.18, 0.62, 0.5]} r={0.09} c="#0f172a" />
    <Tube pts={[[-0.95, 0.3, 0], [-1.45, 0.65, 0.05], [-1.75, 0.45, 0.1]]} r={0.11} c="#b45309" seg={36} />
    {[[-0.62, -0.85], [0.55, -0.85], [-0.35, -0.9], [0.78, -0.8]].map(([x, y], i) => (
      <Caps key={i} p={[x, y, i % 2 ? -0.18 : 0.2]} len={0.55} r={0.14} c="#c68b4e" />
    ))}
    {/* giọt nước bọt */}
    <Ball p={[1.55, -0.08, 0.48]} r={0.09} c="#38bdf8" s={[0.75, 1.35, 0.75]} />
    <Ball p={[1.42, -0.38, 0.48]} r={0.07} c="#7dd3fc" s={[0.75, 1.35, 0.75]} />
  </group>
);

const Duck: React.FC<{ p: [number, number, number]; s?: number; c?: string }> = ({ p, s = 1, c = '#f8fafc' }) => (
  <group position={p} scale={s}>
    <OrgBall r={0.58} c={c} s={[1.45, 0.9, 0.82]} amp={0.02} />
    <OrgBall p={[0.72, 0.52, 0.1]} r={0.34} c={c} s={[1, 0.95, 0.85]} />
    <OrgBall p={[1.12, 0.42, 0.28]} r={0.2} c="#f59e0b" s={[1.45, 0.55, 0.85]} />
    <Ball p={[0.82, 0.66, 0.4]} r={0.07} c="#0f172a" />
    <OrgBall p={[-0.15, 0.12, 0.42]} r={0.42} c={c === '#f8fafc' ? '#e2e8f0' : '#fde68a'} s={[1.35, 0.62, 0.4]} rot={[0, 0, -0.18]} />
    <Tube pts={[[-0.78, 0.18, 0], [-1.1, 0.42, 0.05]]} r={0.1} c={c} seg={20} />
    <Caps p={[0.18, -0.68, 0.12]} len={0.32} r={0.07} c="#f59e0b" />
    <Caps p={[-0.28, -0.68, 0.12]} len={0.32} r={0.07} c="#f59e0b" />
  </group>
);

const Bird: React.FC<{ p: [number, number, number]; s?: number; c?: string }> = ({ p, s = 1, c = '#38bdf8' }) => (
  <group position={p} scale={s}>
    <OrgBall r={0.4} c={c} s={[1.5, 0.82, 0.75]} amp={0.02} />
    <Ball p={[0.55, 0.18, 0.12]} r={0.26} c={c} />
    <OrgBall p={[0.88, 0.12, 0.25]} r={0.14} c="#f59e0b" s={[1.5, 0.55, 0.8]} />
    <Ball p={[0.62, 0.3, 0.34]} r={0.06} c="#0f172a" />
    <OrgBall p={[-0.18, 0.42, 0.05]} r={0.42} c={c} s={[1.45, 0.42, 0.65]} rot={[0, 0, 0.62]} />
    <OrgBall p={[0.05, -0.42, 0.05]} r={0.38} c={c} s={[1.35, 0.4, 0.6]} rot={[0, 0, -0.55]} />
    <Tube pts={[[-0.55, 0.05, 0], [-0.95, 0.18, 0.05]]} r={0.08} c={c} seg={20} />
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* Cảnh 0: bẩm sinh - nhện giăng tơ */}
      <Damp exact s={w(0)}>
        <Tube pts={[[-4.1, 2.55, -0.2], [-2.6, 1.9, -0.1], [-1.15, 2.35, 0]]} r={0.09} c="#65a30d" seg={40} />
        <Tube pts={[[4.1, 2.55, -0.2], [2.7, 1.85, -0.1], [1.25, 2.35, 0]]} r={0.09} c="#65a30d" seg={40} />
        {[-3.5, -2.7, 2.85, 3.6].map((x, i) => (
          <OrgBall key={i} p={[x, 2.35, 0]} r={0.42} c="#22c55e" s={[1.55, 0.6, 0.4]} rot={[0, 0, i % 2 ? -0.45 : 0.5]} />
        ))}
        <Part id="spider_web">
          {Array.from({ length: 10 }).map((_, i) => {
            const a = (i / 10) * Math.PI * 2;
            return <Tube key={i} pts={[[0, 0.15, 0.25], [Math.cos(a) * 1.35, 0.15 + Math.sin(a) * 1.15, 0.28], [Math.cos(a) * 2.65, 0.15 + Math.sin(a) * 2.25, 0.22]]} r={0.022} c="#cbd5e1" seg={28} />;
          })}
          {[0.55, 1.05, 1.6, 2.2, 2.65].map((R, i) => (
            <Ring key={i} p={[0, 0.15, 0.3]} R={R} r={0.022} c="#e2e8f0" />
          ))}
          {/* côn trùng mắc lưới */}
          <group position={[1.85, 1.15, 0.5]}>
            <OrgBall r={0.24} c="#f59e0b" s={[1.3, 0.85, 0.8]} />
            <OrgBall p={[-0.18, 0.28, 0.05]} r={0.3} c="#e0f2fe" o={0.65} s={[1.35, 0.42, 0.6]} rot={[0, 0, 0.65]} />
            <OrgBall p={[0.22, 0.28, 0.05]} r={0.3} c="#e0f2fe" o={0.65} s={[1.35, 0.42, 0.6]} rot={[0, 0, -0.65]} />
          </group>
          <Tag show={stage === 0} p={[2.85, -1.85, 0]} tone="slate">Lưới tơ bắt mồi</Tag>
        </Part>
        <Part id="innate">
          <group position={[-0.55, -0.35, 0.55]}>
            <OrgBall r={0.52} c="#7c3aed" s={[1.15, 0.95, 0.85]} amp={0.02} />
            <OrgBall p={[0.55, 0.08, 0.18]} r={0.34} c="#5b21b6" s={[1, 0.9, 0.85]} />
            <Ball p={[0.72, 0.24, 0.48]} r={0.08} c="#f8fafc" />
            <Ball p={[0.5, 0.34, 0.48]} r={0.06} c="#f8fafc" />
            {[-0.85, -0.45, 0.05, 0.5].map((rz, i) => (
              <React.Fragment key={i}>
                <Tube pts={[[-0.15, 0.25, 0.1], [-0.85, 0.75 + rz * 0.35, 0.12], [-1.35, 0.35 + rz * 0.8, 0.12]]} r={0.045} c="#4c1d95" seg={32} />
                <Tube pts={[[0.25, -0.3, 0.1], [0.95, -0.65 + rz * 0.3, 0.12], [1.45, -1.05 + rz * 0.7, 0.12]]} r={0.045} c="#4c1d95" seg={32} />
              </React.Fragment>
            ))}
          </group>
          <Tag show={stage === 0} p={[-2.85, -2.15, 0]} tone="slate">Sinh ra đã biết giăng tơ</Tag>
        </Part>
        <Part id="instinct">
          {[[-3.35, -1.15], [-2.8, -1.55], [-3.75, -1.7]].map(([x, y], i) => (
            <Ball key={i} p={[x, y, 0.45]} r={0.24} c="#f8fafc" s={[0.85, 1.1, 0.8]} />
          ))}
          <Tag show={stage === 0} p={[-3.3, -2.45, 0]} tone="amber">Trứng · con non phản ứng theo bản năng</Tag>
        </Part>
      </Damp>

      {/* Cảnh 1: điều kiện hoá */}
      <Damp exact s={w(1)}>
        <Part id="bell">
          <group position={[-3.15, 1.55, 0.3]}>
            <OrgBall r={0.55} c="#f59e0b" s={[1.05, 1.2, 0.85]} amp={0.015} />
            <Ball p={[0, 0.72, 0.1]} r={0.16} c="#b45309" />
            <Ball p={[0, -0.72, 0.25]} r={0.17} c="#92400e" />
            {[0.75, 1.05].map((R, i) => (
              <Ring key={i} p={[0.45, 0.25, 0.35]} R={R * 0.55} r={0.035} c="#fbbf24" arc={Math.PI * 1.05} rot={[0, 0, -0.5]} />
            ))}
          </group>
          <Tag show={stage === 1} p={[-3.15, 2.75, 0]} tone="amber">Chuông báo thức ăn</Tag>
          <Flow path={[[-2.45, 1.55, 0.6], [-1.55, 1.35, 0.65], [-0.65, 1.15, 0.6]]} n={4} c="#fbbf24" r={0.065} speed={0.55} />
        </Part>
        <Part id="conditioning">
          <Dog p={[-0.35, -0.55, 0]} s={1.25} />
          <Tag show={stage === 1} p={[-0.35, -2.55, 0]} tone="rose">Nghe chuông → tiết nước bọt</Tag>
        </Part>
        <Part id="reward">
          <OrgBall p={[2.85, -1.55, 0.25]} r={0.62} c="#0284c7" s={[1.45, 0.62, 0.9]} amp={0.02} />
          {[2.45, 2.85, 3.25].map((x, i) => (
            <Ball key={i} p={[x, -1.18, 0.5]} r={0.22} c={i === 1 ? '#92400e' : '#b45309'} s={[1.2, 0.75, 0.85]} />
          ))}
          <Arrow a={[2.15, -0.55, 0.55]} b={[2.65, -1.05, 0.55]} c="#ea580c" r={0.045} />
          <Tag show={stage === 1} p={[2.85, -2.55, 0]} tone="amber">Thức ăn củng cố hành vi</Tag>
          {/* cần gạt điều kiện hoá thao tác */}
          <Caps p={[3.35, 0.55, 0.35]} len={0.85} r={0.09} c="#64748b" rot={[0, 0, -0.45]} />
          <Ball p={[3.62, 1.05, 0.45]} r={0.2} c="#dc2626" />
          <OrgBall p={[3.15, -0.05, 0.2]} r={0.42} c="#cbd5e1" s={[1.25, 0.65, 0.85]} />
          <Tag show={stage === 1} p={[3.15, 1.75, 0]} tone="slate">Ấn cần → nhận thưởng</Tag>
        </Part>
        <Tag show={stage === 1} p={[0.45, 2.55, 0]} tone="slate">Liên hệ kích thích – hành vi – thưởng</Tag>
      </Damp>

      {/* Cảnh 2: in dấu, học quen, quan sát */}
      <Damp exact s={w(2)}>
        <OrgBall p={[0, -2.35, -0.2]} r={0.7} c="#86efac" s={[4.6, 0.65, 0.9]} amp={0.05} />
        <Part id="imprinting">
          <Duck p={[2.35, -0.85, 0]} s={1.25} />
          <Duck p={[0.65, -1.25, 0.15]} s={0.62} c="#fde68a" />
          <Duck p={[-0.55, -1.35, 0.15]} s={0.58} c="#fde68a" />
          <Duck p={[-1.7, -1.45, 0.15]} s={0.54} c="#fef3c7" />
          <Flow path={[[-2.35, -1.85, 0.5], [-0.9, -1.95, 0.55], [0.7, -1.9, 0.5], [2.1, -1.75, 0.45]]} n={5} c="#0284c7" r={0.06} speed={0.5} />
          <Tag show={stage === 2} p={[0.35, -2.85, 0]} tone="sky">Vịt con đi theo mẹ ngay sau khi nở</Tag>
        </Part>
        <Part id="habituation">
          {/* bù nhìn bo tròn + chim đậu gần */}
          <Caps p={[-3.25, 0.35, 0]} len={1.35} r={0.16} c="#92400e" />
          <OrgBall p={[-3.25, 1.55, 0.15]} r={0.42} c="#fde68a" s={[1, 1.05, 0.82]} />
          <OrgBall p={[-3.25, 1.98, 0.2]} r={0.5} c="#f59e0b" s={[1.55, 0.38, 0.9]} />
          <Caps p={[-3.25, 0.85, 0.15]} len={1.25} r={0.13} c="#65a30d" rot={[0, 0, Math.PI / 2]} />
          <Bird p={[-1.95, 1.25, 0.3]} s={0.85} c="#38bdf8" />
          <Tag show={stage === 2} p={[-2.75, 2.65, 0]} tone="emerald">Chim hết sợ bù nhìn</Tag>
        </Part>
        <Part id="observational">
          <Bird p={[1.65, 1.55, 0.2]} s={1.05} c="#f472b6" />
          <Bird p={[2.95, 0.85, 0.3]} s={0.72} c="#fbcfe8" />
          <Ball p={[2.65, 0.05, 0.5]} r={0.17} c="#dc2626" />
          <Ball p={[3.05, -0.08, 0.5]} r={0.15} c="#b91c1c" />
          <Arrow a={[2.35, 1.15, 0.55]} b={[2.75, 0.45, 0.55]} c="#16a34a" r={0.04} />
          <Tag show={stage === 2} p={[2.35, 2.65, 0]} tone="emerald">Chim non học kiếm ăn từ mẹ</Tag>
        </Part>
      </Damp>

      {/* Cảnh 3: xã hội, di cư, lãnh thổ */}
      <Damp exact s={w(3)}>
        <Sun p={[-3.65, 2.35, 0]} target={[-2.2, 1.5, 0]} />
        <Part id="migration">
          <Bird p={[0.35, 1.75, 0.25]} s={1.05} c="#0369a1" />
          <Bird p={[-0.95, 1.15, 0.2]} s={0.9} c="#0284c7" />
          <Bird p={[1.65, 1.15, 0.2]} s={0.9} c="#0ea5e9" />
          <Bird p={[-2.15, 0.55, 0.15]} s={0.78} c="#38bdf8" />
          <Bird p={[2.85, 0.55, 0.15]} s={0.78} c="#7dd3fc" />
          <Arrow a={[-1.65, 2.35, 0.5]} b={[1.85, 2.35, 0.5]} c="#0369a1" r={0.045} />
          <Tag show={stage === 3} p={[0.35, 2.85, 0]} tone="sky">Đàn chim di cư hình chữ V</Tag>
        </Part>
        <Part id="social">
          {/* tổ ong + ong */}
          <group position={[-2.75, -1.15, 0.15]}>
            <OrgBall r={0.72} c="#f59e0b" s={[1.05, 1.3, 0.85]} amp={0.025} />
            {[-0.45, -0.12, 0.22, 0.55].map((dy, i) => (
              <Ring key={i} p={[0, dy, 0.52]} R={0.52 - Math.abs(dy) * 0.35} r={0.035} c="#b45309" />
            ))}
            <Ball p={[0, -0.15, 0.72]} r={0.17} c="#78350f" />
          </group>
          {[[-1.55, -0.55], [-1.25, -1.45], [-3.75, -0.35]].map(([x, y], i) => (
            <group key={i} position={[x, y, 0.5]}>
              <OrgBall r={0.24} c="#facc15" s={[1.3, 0.85, 0.8]} />
              <OrgBall p={[-0.12, 0.28, 0.05]} r={0.28} c="#e0f2fe" o={0.65} s={[1.35, 0.42, 0.6]} rot={[0, 0, 0.65]} />
              <OrgBall p={[0.18, 0.28, 0.05]} r={0.28} c="#e0f2fe" o={0.65} s={[1.35, 0.42, 0.6]} rot={[0, 0, -0.65]} />
            </group>
          ))}
          <Tag show={stage === 3} p={[-2.55, -2.65, 0]} tone="amber">Đàn ong phân công lao động</Tag>
        </Part>
        <Part id="territorial">
          <Ring p={[2.35, -1.45, 0.35]} R={1.25} r={0.05} c="#dc2626" rot={[Math.PI / 2.35, 0, 0]} />
          <Dog p={[2.35, -1.05, 0.15]} s={0.82} />
          <Tube pts={[[3.55, -2.25, 0.2], [3.6, -1.35, 0.25], [3.55, -0.65, 0.25]]} r={0.09} c="#92400e" seg={32} />
          <OrgBall p={[3.55, -0.3, 0.25]} r={0.48} c="#22c55e" s={[1.25, 0.95, 0.8]} amp={0.04} />
          <Tag show={stage === 3} p={[2.35, -2.85, 0]} tone="rose">Đánh dấu, bảo vệ lãnh thổ</Tag>
        </Part>
      </Damp>

      <Label id="innate" p={[-2.15, 2.85, 0.5]} anchor={[-0.7, 0.15, 0.75]} onlySelected />
      <Label id="spider_web" p={[3.15, 2.35, 0.4]} anchor={[1.95, 1.25, 0.6]} />
      <Label id="instinct" p={[-3.65, -0.25, 0.5]} anchor={[-3.3, -1.25, 0.6]} onlySelected />
      <Label id="conditioning" p={[-0.35, 1.85, 0.5]} anchor={[-0.1, 0.25, 0.6]} onlySelected />
      <Label id="bell" p={[-3.35, 0.35, 0.55]} anchor={[-3.15, 1.25, 0.65]} onlySelected />
      <Label id="reward" p={[3.65, -0.75, 0.55]} anchor={[3.0, -1.35, 0.65]} onlySelected />
      <Label id="imprinting" p={[2.85, 0.35, 0.45]} anchor={[2.75, -0.65, 0.55]} />
      <Label id="habituation" p={[-3.65, 0.85, 0.45]} anchor={[-3.25, 1.45, 0.55]} onlySelected />
      <Label id="observational" p={[3.65, 2.15, 0.5]} anchor={[2.85, 1.0, 0.6]} onlySelected />
      <Label id="social" p={[-3.65, 0.25, 0.55]} anchor={[-2.85, -0.75, 0.65]} onlySelected />
      <Label id="migration" p={[0.35, 0.15, 0.5]} anchor={[0.4, 1.55, 0.6]} onlySelected />
      <Label id="territorial" p={[3.75, 0.75, 0.5]} anchor={[2.85, -0.85, 0.6]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m18_animal_behaviour',
  titleVi: 'Tập tính ở động vật – bẩm sinh và học được',
  titleEn: 'Animal Behaviour – Innate and Learned',
  source: 'SGK Sinh học 11 KNTT – Bài 18',
  parts,
  stages: [
    { titleVi: 'Tập tính bẩm sinh', titleEn: 'Innate behaviour', descVi: 'Nhện giăng tơ bắt mồi theo bản năng di truyền, sinh ra đã có, đặc trưng cho loài.', descEn: 'Spiders build webs by inherited instinct, present at birth.' },
    { titleVi: 'Điều kiện hoá', titleEn: 'Conditioning', descVi: 'Chuông báo thức ăn làm chó tiết nước bọt; hành vi được củng cố bằng phần thưởng đúng lúc.', descEn: 'A bell signalling food makes the dog salivate; rewards reinforce behaviour.' },
    { titleVi: 'In dấu, học quen, quan sát', titleEn: 'Imprinting, habituation, observation', descVi: 'Vịt con đi theo mẹ, chim hết sợ bù nhìn, chim non học kiếm ăn qua quan sát bố mẹ.', descEn: 'Ducklings follow their mother, birds habituate to scarecrows and learn by watching.' },
    { titleVi: 'Xã hội, di cư, lãnh thổ', titleEn: 'Social, migratory and territorial behaviour', descVi: 'Đàn ong phân công lao động, chim di cư theo mùa, động vật đánh dấu và bảo vệ lãnh thổ.', descEn: 'Bees divide labour, birds migrate seasonally and animals defend territories.' },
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
