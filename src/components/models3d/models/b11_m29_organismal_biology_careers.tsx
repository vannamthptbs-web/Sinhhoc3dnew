import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Caps, Damp, kf } from '../engine';
import { OrgBall } from './b11_shared';

const parts: ModelDef['parts'] = [
  { id: 'medicine', nameVi: 'Y dược, chăm sóc sức khoẻ', nameEn: 'Medicine and healthcare', ipa: '/ˈmedsn/', color: '#dc2626', stages: [0], descVi: 'Bác sĩ, dược sĩ, điều dưỡng chẩn đoán, điều trị, phòng bệnh dựa trên sinh lí hệ cơ quan, miễn dịch, hormone.', descEn: 'Doctors, pharmacists and nurses diagnose, treat and prevent disease.' },
  { id: 'lab_tech', nameVi: 'Kĩ thuật viên xét nghiệm', nameEn: 'Laboratory technician', ipa: '/ləˈbɒrətri tekˈnɪʃn/', color: '#7c3aed', stages: [0], descVi: 'Xét nghiệm mẫu máu, dịch cơ thể chính xác hỗ trợ chẩn đoán; cần cẩn thận, an toàn sinh học.', descEn: 'Tests samples accurately to support diagnosis, with biosafety.' },
  { id: 'nutrition', nameVi: 'Chuyên gia dinh dưỡng', nameEn: 'Nutritionist', ipa: '/njuːˈtrɪʃənɪst/', color: '#f59e0b', stages: [0], descVi: 'Tư vấn khẩu phần ăn cân đối dựa trên trao đổi chất, nhu cầu dinh dưỡng theo tuổi, bệnh lí.', descEn: 'Advises balanced diets based on metabolism and health needs.' },
  { id: 'veterinary', nameVi: 'Thú y, chăn nuôi', nameEn: 'Veterinary and livestock', ipa: '/ˈvetrɪnəri/', color: '#0284c7', stages: [1], descVi: 'Phòng trị bệnh, chọn giống, dinh dưỡng, điều khiển sinh sản vật nuôi; bảo vệ phúc lợi động vật.', descEn: 'Animal health, breeding, nutrition and reproduction in livestock.' },
  { id: 'agriculture', nameVi: 'Nông nghiệp, giống cây trồng', nameEn: 'Agriculture and crop breeding', ipa: '/ˈæɡrɪkʌltʃə/', color: '#16a34a', stages: [1], descVi: 'Ứng dụng quang hợp, nước khoáng, hormone, nhân giống để tăng năng suất, chất lượng cây trồng.', descEn: 'Applies plant physiology to raise crop yield and quality.' },
  { id: 'aquaculture', nameVi: 'Nuôi trồng thuỷ sản', nameEn: 'Aquaculture', ipa: '/ˈækwəkʌltʃə/', color: '#0ea5e9', stages: [1], descVi: 'Nuôi cá, tôm trong điều kiện kiểm soát nước, thức ăn, phòng bệnh và sinh sản nhân tạo.', descEn: 'Raises fish and shrimp with controlled water, feed and breeding.' },
  { id: 'biotechnology', nameVi: 'Công nghệ sinh học', nameEn: 'Biotechnology', ipa: '/ˌbaɪəʊtekˈnɒlədʒi/', color: '#db2777', stages: [2], descVi: 'Sản xuất vaccine, thuốc, chế phẩm sinh học, nuôi cấy mô, chẩn đoán phân tử, giống mới.', descEn: 'Produces vaccines, medicines, tissue culture and molecular diagnostics.' },
  { id: 'conservation', nameVi: 'Môi trường, bảo tồn', nameEn: 'Environment and conservation', ipa: '/ˌkɒnsəˈveɪʃn/', color: '#65a30d', stages: [2], descVi: 'Theo dõi quần thể, bảo vệ nơi sống, hỗ trợ sinh sản loài quý hiếm, quản lí khu bảo tồn.', descEn: 'Monitors populations and protects habitats and endangered species.' },
  { id: 'education_research', nameVi: 'Giáo dục, nghiên cứu', nameEn: 'Education and research', ipa: '/ˌedʒuˈkeɪʃn/', color: '#b45309', stages: [3], descVi: 'Giáo viên, giảng viên, nhà nghiên cứu truyền đạt kiến thức và khám phá cơ chế sống mới.', descEn: 'Teachers and researchers share knowledge and discover new mechanisms.' },
  { id: 'ethics_orientation', nameVi: 'Đạo đức và định hướng nghề', nameEn: 'Ethics and career orientation', ipa: '/ˈeθɪks/', color: '#64748b', stages: [3], descVi: 'Trung thực số liệu, an toàn sinh học, bảo mật thông tin; tự đánh giá, trải nghiệm, lập kế hoạch học tập.', descEn: 'Honesty, biosafety and confidentiality; self-assessment and study planning.' },
];

const Person: React.FC<{ p: [number, number, number]; c: string; s?: number }> = ({ p, c, s = 1 }) => (
  <group position={p} scale={s}>
    <Ball p={[0, 0.95, 0.3]} r={0.34} c="#fcd9b8" />
    <OrgBall p={[0, 1.18, 0.18]} r={0.34} c="#78350f" s={[1, 0.62, 0.85]} />
    <Caps p={[0, 0.05, 0.25]} len={1.05} r={0.38} c={c} />
    <Caps p={[-0.55, 0.15, 0.35]} len={0.85} r={0.15} c={c} rot={[0, 0, 0.55]} />
    <Caps p={[0.55, 0.15, 0.35]} len={0.85} r={0.15} c={c} rot={[0, 0, -0.55]} />
    <Caps p={[-0.22, -0.95, 0.25]} len={0.8} r={0.17} c="#334155" />
    <Caps p={[0.22, -0.95, 0.25]} len={0.8} r={0.17} c="#334155" />
  </group>
);

const Leaf: React.FC<{ p: [number, number, number]; rot?: number; s?: number; c?: string }> = ({ p, rot = 0, s = 1, c = '#22c55e' }) => (
  <group position={p} scale={s} rotation={[0, 0, rot]}>
    <OrgBall r={0.5} c={c} s={[1.7, 0.6, 0.35]} />
    <Tube pts={[[-0.8, 0, 0.16], [0, 0.04, 0.18], [0.85, 0.08, 0.14]]} r={0.03} c="#15803d" seg={28} />
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="medicine">
          <Person p={[-2.75, -0.35, 0]} c="#f8fafc" s={1.15} />
          <Tube pts={[[-3.05, 0.45, 0.75], [-3.25, -0.05, 0.82], [-2.9, -0.45, 0.85], [-2.55, -0.15, 0.82]]} r={0.04} c="#334155" seg={40} />
          <Ball p={[-2.5, -0.12, 0.9]} r={0.14} c="#dc2626" />
          <Caps p={[-2.05, 1.75, 0.55]} len={0.62} r={0.14} c="#dc2626" />
          <Caps p={[-2.05, 1.75, 0.55]} len={0.62} r={0.14} c="#dc2626" rot={[0, 0, Math.PI / 2]} />
          <Tag show={stage === 0} p={[-2.75, 2.65, 0]} tone="rose">Bác sĩ · dược sĩ · điều dưỡng</Tag>
          <Tag show={stage === 0} p={[-2.75, -2.75, 0]} tone="slate">Hệ cơ quan · miễn dịch · hormone</Tag>
        </Part>
        <Part id="lab_tech">
          <Person p={[0.15, -0.45, 0]} c="#c4b5fd" s={1.05} />
          <Tube pts={[[0.95, -1.75, 0.5], [0.95, -0.75, 0.55], [0.75, -0.25, 0.6]]} r={0.11} c="#334155" seg={36} />
          <Caps p={[0.68, -0.05, 0.68]} len={0.55} r={0.11} c="#64748b" rot={[0, 0, 0.65]} />
          <OrgBall p={[0.95, -1.95, 0.55]} r={0.42} c="#475569" s={[1.5, 0.45, 0.85]} />
          {[-0.35, 0, 0.35].map((dx, i) => (
            <group key={i}>
              <Caps p={[-0.95 + dx, -1.55, 0.65]} len={0.72} r={0.13} c="#e0f2fe" o={0.75} />
              <Caps p={[-0.95 + dx, -1.78, 0.72]} len={0.34} r={0.105} c={['#dc2626', '#f59e0b', '#7c3aed'][i]} />
            </group>
          ))}
          <Tag show={stage === 0} p={[0.15, 2.45, 0]} tone="slate">Xét nghiệm chính xác · an toàn sinh học</Tag>
        </Part>
        <Part id="nutrition">
          <OrgBall p={[2.95, -0.85, 0.3]} r={0.78} c="#f8fafc" s={[1.35, 0.42, 0.9]} />
          <Ball p={[2.55, -0.45, 0.62]} r={0.34} c="#f97316" />
          <Ball p={[3.35, -0.5, 0.62]} r={0.3} c="#84cc16" />
          <Ball p={[2.95, -0.28, 0.68]} r={0.28} c="#dc2626" />
          <Leaf p={[3.15, 0.05, 0.55]} rot={-0.4} s={0.55} />
          <Person p={[2.95, 0.95, -0.15]} c="#fbbf24" s={0.72} />
          <Tag show={stage === 0} p={[2.95, -2.15, 0]} tone="amber">Dinh dưỡng cân đối theo trao đổi chất</Tag>
          <Tag show={stage === 0} p={[1.55, -2.85, 0]} tone="emerald">Phục hồi chức năng · y học cá thể hoá</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(1)}>
        <OrgBall p={[0, -2.6, -0.25]} r={0.65} c="#86efac" s={[5.2, 0.65, 0.95]} amp={0.04} />
        <Part id="veterinary">
          <Person p={[-3.25, -0.55, 0]} c="#38bdf8" s={0.95} />
          {/* bò */}
          <group position={[-1.55, -0.85, 0.25]}>
            <OrgBall r={0.68} c="#f8fafc" s={[1.65, 0.95, 0.8]} />
            <OrgBall p={[-0.35, 0.22, 0.48]} r={0.34} c="#78350f" s={[1.15, 0.8, 0.4]} />
            <OrgBall p={[0.45, -0.18, 0.48]} r={0.3} c="#92400e" s={[1.1, 0.85, 0.4]} />
            <OrgBall p={[1.25, 0.32, 0.25]} r={0.42} c="#fde68a" s={[1.05, 0.9, 0.8]} />
            <Ball p={[1.42, 0.45, 0.62]} r={0.09} c="#0f172a" />
            <Caps p={[1.05, 0.78, 0.35]} len={0.42} r={0.08} c="#d6a35c" rot={[0, 0, 0.8]} />
            <Caps p={[1.48, 0.78, 0.35]} len={0.42} r={0.08} c="#d6a35c" rot={[0, 0, -0.8]} />
            {[-0.75, -0.35, 0.55, 0.9].map((x, i) => <Caps key={i} p={[x, -0.95, 0.25]} len={0.75} r={0.13} c="#e7e5e4" />)}
          </group>
          <Tag show={stage === 1} p={[-2.35, 1.65, 0]} tone="sky">Thú y: phòng trị bệnh · chọn giống · sinh sản</Tag>
        </Part>
        <Part id="agriculture">
          {[0.85, 1.65, 2.45].map((x, i) => (
            <group key={i}>
              <Tube pts={[[x, -2.15, 0.3], [x, -0.85, 0.38], [x + 0.05, 0.15, 0.42]]} r={0.065} c="#15803d" seg={36} />
              <Leaf p={[x - 0.48, -0.35, 0.3]} rot={0.6} s={0.78} />
              <Leaf p={[x + 0.52, 0.05, 0.3]} rot={-0.45} s={0.78} />
              <Ball p={[x + 0.08, 0.48, 0.55]} r={0.2} c="#fbbf24" />
            </group>
          ))}
          <Person p={[3.55, -0.75, 0]} c="#22c55e" s={0.9} />
          <Tag show={stage === 1} p={[1.65, 1.55, 0]} tone="emerald">Nông học: giống · dinh dưỡng · hormone cây</Tag>
          <Tag show={stage === 1} p={[3.45, 1.35, 0]} tone="slate">Nông nghiệp thông minh</Tag>
        </Part>
        <Part id="aquaculture">
          <OrgBall p={[-2.45, -2.15, 0.45]} r={0.55} c="#38bdf8" o={0.65} s={[2.4, 0.62, 0.85]} />
          <group position={[-2.85, -2.05, 0.75]}>
            <OrgBall r={0.34} c="#fb923c" s={[1.7, 0.75, 0.5]} />
            <OrgBall p={[-0.68, 0, 0]} r={0.27} c="#ea580c" s={[0.7, 1.1, 0.35]} />
            <Ball p={[0.38, 0.1, 0.22]} r={0.07} c="#0f172a" />
          </group>
          <group position={[-1.75, -2.3, 0.8]} scale={0.8}>
            <OrgBall r={0.34} c="#38bdf8" s={[1.7, 0.75, 0.5]} />
            <OrgBall p={[0.68, 0, 0]} r={0.27} c="#0284c7" s={[0.7, 1.1, 0.35]} />
            <Ball p={[-0.38, 0.1, 0.22]} r={0.07} c="#0f172a" />
          </group>
          <Tag show={stage === 1} p={[-2.35, -3.05, 0]} tone="sky">Thuỷ sản: nước · thức ăn · phòng bệnh</Tag>
        </Part>
        <Tag show={stage === 1} p={[1.85, -2.9, 0]} tone="amber">Phúc lợi động vật · an toàn thực phẩm</Tag>
      </Damp>

      <Damp exact s={w(2)}>
        <Part id="biotechnology">
          <Person p={[-3.15, -0.55, 0]} c="#f9a8d4" s={0.95} />
          {/* bình nuôi cấy */}
          <OrgBall p={[-1.55, -1.25, 0.4]} r={0.72} c="#e0f2fe" o={0.55} s={[1.05, 1.2, 0.8]} />
          <OrgBall p={[-1.55, -1.55, 0.62]} r={0.52} c="#4ade80" o={0.8} s={[1.05, 0.75, 0.65]} />
          <Caps p={[-1.55, -0.18, 0.55]} len={0.55} r={0.18} c="#bae6fd" o={0.7} />
          <Tube pts={[[-1.55, -0.95, 0.78], [-1.5, -0.35, 0.82], [-1.42, 0.12, 0.82]]} r={0.045} c="#16a34a" seg={28} />
          <Leaf p={[-1.85, 0.28, 0.65]} rot={0.6} s={0.55} />
          <Leaf p={[-1.1, 0.38, 0.65]} rot={-0.45} s={0.55} />
          {/* ống vaccine */}
          <Caps p={[-0.15, -1.35, 0.65]} len={0.95} r={0.24} c="#e0f2fe" o={0.7} />
          <Caps p={[-0.15, -1.62, 0.74]} len={0.5} r={0.19} c="#db2777" />
          <Caps p={[-0.15, -0.72, 0.72]} len={0.28} r={0.2} c="#94a3b8" />
          <Tag show={stage === 2} p={[-1.65, 1.75, 0]} tone="rose">Nuôi cấy mô · vaccine · thuốc</Tag>
          <Tag show={stage === 2} p={[-1.55, -2.75, 0]} tone="slate">Chẩn đoán phân tử · giống mới</Tag>
        </Part>
        {/* chuỗi DNA */}
        <group position={[0.85, 0.85, 0.45]}>
          {Array.from({ length: 7 }).map((_, i) => {
            const y = -1.05 + i * 0.35;
            const x = Math.sin(i * 1.05) * 0.42;
            return (
              <React.Fragment key={i}>
                <Ball p={[x, y, 0]} r={0.14} c="#0284c7" />
                <Ball p={[-x, y, 0.12]} r={0.14} c="#db2777" />
                <Tube pts={[[x, y, 0.05], [-x, y, 0.1]]} r={0.035} c="#fbbf24" seg={16} />
              </React.Fragment>
            );
          })}
        </group>
        <Tag show={stage === 2} p={[0.85, 2.55, 0]} tone="sky">Công nghệ gen</Tag>
        <Part id="conservation">
          <Tube pts={[[2.85, -2.35, 0.1], [2.9, -0.85, 0.18], [2.8, 0.35, 0.22]]} r={0.13} c="#92400e" seg={36} />
          <OrgBall p={[2.85, 1.05, 0.2]} r={0.85} c="#16a34a" s={[1.25, 1.05, 0.8]} />
          <OrgBall p={[2.15, 0.55, 0.35]} r={0.55} c="#22c55e" />
          <OrgBall p={[3.55, 0.6, 0.35]} r={0.55} c="#4ade80" />
          {/* chim quý */}
          <group position={[1.85, -1.15, 0.55]}>
            <OrgBall r={0.38} c="#38bdf8" s={[1.35, 0.85, 0.65]} />
            <Ball p={[0.52, 0.28, 0.25]} r={0.24} c="#0284c7" />
            <Caps p={[0.82, 0.22, 0.35]} len={0.34} r={0.07} c="#f59e0b" rot={[0, 0, Math.PI / 2]} />
            <OrgBall p={[-0.05, 0.32, 0.3]} r={0.34} c="#7dd3fc" s={[1.4, 0.5, 0.35]} rot={[0, 0, 0.45]} />
            <Tube pts={[[-0.45, -0.05, 0.2], [-0.95, -0.35, 0.2]]} r={0.06} c="#0369a1" seg={20} />
          </group>
          <Person p={[3.65, -1.55, 0]} c="#65a30d" s={0.78} />
          <Tag show={stage === 2} p={[2.85, 2.55, 0]} tone="emerald">Bảo tồn loài quý · nơi sống</Tag>
          <Tag show={stage === 2} p={[2.55, -2.9, 0]} tone="slate">Theo dõi quần thể · hỗ trợ sinh sản</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(3)}>
        <Part id="education_research">
          <Person p={[-2.85, -0.45, 0]} c="#f59e0b" s={1.05} />
          <OrgBall p={[-0.75, 0.85, -0.15]} r={0.85} c="#fef3c7" s={[1.85, 1.25, 0.35]} amp={0.015} />
          <Leaf p={[-1.25, 1.05, 0.35]} rot={0.55} s={0.75} />
          <HeartLike p={[-0.25, 1.05, 0.4]} />
          <Tube pts={[[-1.55, 0.25, 0.4], [-0.75, 0.25, 0.42], [0.05, 0.25, 0.4]]} r={0.04} c="#b45309" seg={28} />
          <Arrow a={[-1.95, 0.35, 0.65]} b={[-1.35, 0.75, 0.65]} c="#b45309" r={0.04} />
          <Tag show={stage === 3} p={[-1.75, 2.55, 0]} tone="amber">Giáo viên · giảng viên · nhà nghiên cứu</Tag>
          <Tag show={stage === 3} p={[-2.75, -2.75, 0]} tone="slate">Truyền đạt kiến thức · khám phá cơ chế sống</Tag>
        </Part>
        <Part id="ethics_orientation">
          {[1.55, 2.65, 3.65].map((x, i) => (
            <group key={i}>
              <Arrow a={[x - 0.35, -1.85 + i * 0.75, 0.65]} b={[x + 0.35, -1.15 + i * 0.75, 0.65]} c={['#16a34a', '#0284c7', '#db2777'][i]} r={0.055} />
              <Ball p={[x - 0.45, -1.95 + i * 0.75, 0.68]} r={0.17} c={['#4ade80', '#38bdf8', '#f472b6'][i]} />
            </group>
          ))}
          <Tag show={stage === 3} p={[2.65, 1.95, 0]} tone="emerald">1. Tự đánh giá năng lực, sở thích</Tag>
          <Tag show={stage === 3} p={[2.65, 1.15, 0]} tone="sky">2. Tìm hiểu ngành, trường, công việc</Tag>
          <Tag show={stage === 3} p={[2.65, 0.35, 0]} tone="rose">3. Trải nghiệm · lập kế hoạch học tập</Tag>
          <Tag show={stage === 3} p={[1.55, -2.85, 0]} tone="slate">Trung thực số liệu · bảo mật · an toàn sinh học</Tag>
        </Part>
        <Flow path={[[-0.45, -1.35, 0.7], [0.45, -1.05, 0.7], [1.25, -1.55, 0.7]]} n={3} c="#b45309" r={0.06} speed={0.45} />
      </Damp>

      <Label id="medicine" p={[-3.65, 1.55, 0.7]} anchor={[-2.75, 0.55, 0.8]} />
      <Label id="lab_tech" p={[1.55, 1.55, 0.8]} anchor={[0.85, -0.45, 0.85]} onlySelected />
      <Label id="nutrition" p={[3.65, 0.15, 0.8]} anchor={[2.95, -0.55, 0.85]} onlySelected />
      <Label id="veterinary" p={[-3.65, 2.75, 0.7]} anchor={[-3.2, 0.35, 0.7]} />
      <Label id="agriculture" p={[0.35, 2.75, 0.7]} anchor={[1.65, 0.25, 0.7]} onlySelected />
      <Label id="aquaculture" p={[-3.65, -1.15, 0.85]} anchor={[-2.6, -2.1, 0.95]} onlySelected />
      <Label id="biotechnology" p={[-3.65, 2.75, 0.7]} anchor={[-1.55, -1.05, 0.85]} />
      <Label id="conservation" p={[3.65, 1.65, 0.7]} anchor={[2.85, 1.05, 0.7]} onlySelected />
      <Label id="education_research" p={[-3.65, 1.85, 0.7]} anchor={[-0.85, 0.95, 0.6]} />
      <Label id="ethics_orientation" p={[3.65, -1.85, 0.8]} anchor={[2.7, -0.65, 0.85]} onlySelected />
    </group>
  );
};

const HeartLike: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p} scale={0.72}>
    <OrgBall p={[-0.28, 0.25, 0]} r={0.42} c="#ef4444" />
    <OrgBall p={[0.28, 0.25, 0]} r={0.42} c="#dc2626" />
    <OrgBall p={[0, -0.32, 0]} r={0.48} c="#b91c1c" s={[0.95, 1.25, 0.8]} />
  </group>
);

const def: ModelDef = {
  id: 'b11_m29_organismal_biology_careers',
  titleVi: 'Ngành nghề liên quan đến sinh học cơ thể',
  titleEn: 'Careers Related to Organismal Biology',
  source: 'SGK Sinh học 11 KNTT – Bài 29',
  parts,
  stages: [
    { titleVi: 'Y dược và xét nghiệm', titleEn: 'Medicine and laboratory work', descVi: 'Bác sĩ, dược sĩ, điều dưỡng, kĩ thuật viên xét nghiệm và chuyên gia dinh dưỡng chăm sóc sức khoẻ người.', descEn: 'Healthcare and laboratory careers apply body physiology.' },
    { titleVi: 'Thú y, nông nghiệp, thuỷ sản', titleEn: 'Veterinary, agriculture and aquaculture', descVi: 'Chăm sóc vật nuôi, cây trồng, cá tôm bằng kiến thức sinh lí, dinh dưỡng, sinh sản và phòng bệnh.', descEn: 'Livestock, crops and aquatic animals need physiology and breeding knowledge.' },
    { titleVi: 'Công nghệ sinh học và bảo tồn', titleEn: 'Biotechnology and conservation', descVi: 'Vaccine, nuôi cấy mô, công nghệ gen, chẩn đoán phân tử và bảo tồn loài quý, môi trường sống.', descEn: 'Vaccines, tissue culture, gene technology and species conservation.' },
    { titleVi: 'Giáo dục, nghiên cứu, định hướng', titleEn: 'Education, research and orientation', descVi: 'Dạy học, nghiên cứu cơ chế sống; định hướng nghề bằng tự đánh giá, tìm hiểu, trải nghiệm, đạo đức nghề.', descEn: 'Teaching and research, with ethical career orientation.' },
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
