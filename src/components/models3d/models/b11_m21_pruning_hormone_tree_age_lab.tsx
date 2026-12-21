import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Caps, Damp, kf, Ring } from '../engine';
import { OrgBall } from './b11_shared';

const parts: ModelDef['parts'] = [
  { id: 'pruning', nameVi: 'Bấm ngọn, tỉa cành', nameEn: 'Pruning', ipa: '/ˈpruːnɪŋ/', color: '#16a34a', stages: [0], descVi: 'Cắt đỉnh ngọn, cành yếu để phá ưu thế ngọn, tạo tán rậm, tập trung dinh dưỡng.', descEn: 'Cutting shoot tips and weak branches to shape the plant.' },
  { id: 'apical_dominance', nameVi: 'Ưu thế ngọn', nameEn: 'Apical dominance', ipa: '/ˈeɪpɪkl ˈdɒmɪnəns/', color: '#db2777', stages: [0], descVi: 'Auxin từ đỉnh ngọn ức chế chồi bên; bấm ngọn loại bỏ nguồn auxin này.', descEn: 'Auxin from the tip suppresses side buds.' },
  { id: 'side_buds', nameVi: 'Chồi bên phát triển', nameEn: 'Growing side buds', ipa: '/saɪd bʌdz/', color: '#65a30d', stages: [0, 3], descVi: 'Sau bấm ngọn, chồi bên mọc nhiều, tán xoè, nhiều cành hoa, quả.', descEn: 'Side buds grow after pruning, forming a bushy crown.' },
  { id: 'rooting_hormone', nameVi: 'Chất kích thích ra rễ', nameEn: 'Rooting hormone', ipa: '/ˈruːtɪŋ ˈhɔːməʊn/', color: '#c026d3', stages: [1], descVi: 'Auxin ngoại sinh đúng liều kích thích cành giâm tạo rễ bất định.', descEn: 'Auxin at the correct dose stimulates adventitious roots.' },
  { id: 'control', nameVi: 'Mẫu đối chứng', nameEn: 'Control sample', ipa: '/kənˈtrəʊl ˈsɑːmpl/', color: '#0284c7', stages: [1, 3], descVi: 'Mẫu không xử lí, điều kiện còn lại giống hệt để so sánh hiệu quả thật.', descEn: 'Untreated sample kept under identical conditions for comparison.' },
  { id: 'annual_rings', nameVi: 'Vòng năm', nameEn: 'Annual rings', ipa: '/ˈænjuəl rɪŋz/', color: '#b45309', stages: [2], descVi: 'Mỗi cặp vòng sáng – tối thường ứng một năm; đếm vòng ước tính tuổi cây gỗ.', descEn: 'Each light–dark ring pair usually represents one year.' },
  { id: 'cambium', nameVi: 'Tượng tầng', nameEn: 'Cambium', ipa: '/ˈkæmbiəm/', color: '#d97706', stages: [2], descVi: 'Hoạt động mạnh, yếu theo mùa tạo gỗ sáng, tối xen kẽ thành vòng năm.', descEn: 'Seasonal cambium activity forms light and dark wood.' },
  { id: 'safety_record', nameVi: 'Ghi kết quả, an toàn', nameEn: 'Recording and lab safety', ipa: '/læb ˈseɪfti/', color: '#0d9488', stages: [3], descVi: 'Chụp ảnh, đo, đếm theo thời gian; cắt xa tay, đeo găng tay, rửa tay sau thực hành.', descEn: 'Record photos and measurements; cut safely and wash hands.' },
];

const Leaf: React.FC<{ p: [number, number, number]; rot?: number; s?: number; c?: string }> = ({ p, rot = 0, s = 1, c = '#22c55e' }) => (
  <group position={p} scale={s} rotation={[0, 0, rot]}>
    <OrgBall r={0.5} c={c} s={[1.7, 0.6, 0.35]} />
    <Tube pts={[[-0.8, 0, 0.16], [0, 0.04, 0.18], [0.85, 0.08, 0.14]]} r={0.03} c="#15803d" seg={28} />
  </group>
);
const Pot: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}>
    <OrgBall r={0.62} c="#c2410c" s={[1.25, 0.95, 0.85]} amp={0.02} />
    <OrgBall p={[0, 0.5, 0.08]} r={0.5} c="#92400e" s={[1.35, 0.35, 0.9]} amp={0.05} />
  </group>
);
const Scissors: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p} rotation={[0, 0, -0.5]}>
    <Caps p={[-0.35, 0.28, 0]} len={0.85} r={0.07} c="#94a3b8" rot={[0, 0, 1.15]} />
    <Caps p={[-0.35, -0.28, 0]} len={0.85} r={0.07} c="#cbd5e1" rot={[0, 0, 1.95]} />
    <Ring p={[0.42, 0.38, 0]} R={0.2} r={0.045} c="#dc2626" />
    <Ring p={[0.42, -0.38, 0]} R={0.2} r={0.045} c="#dc2626" />
    <Ball r={0.09} c="#475569" />
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        {/* cây đối chứng cao, ít chồi bên */}
        <Pot p={[-2.85, -2.4, 0]} />
        <Tube pts={[[-2.85, -1.9, 0.1], [-2.8, -0.4, 0.15], [-2.85, 1.35, 0.2]]} r={0.12} c="#15803d" seg={48} />
        <Leaf p={[-3.55, 0.55, 0.1]} rot={0.55} s={0.85} /><Leaf p={[-2.15, 0.9, 0.1]} rot={-0.45} s={0.85} />
        <Ball p={[-2.85, 1.62, 0.45]} r={0.24} c="#4ade80" />
        <Part id="apical_dominance">
          {[[-2.85, 1.15], [-2.78, 0.55], [-2.88, -0.05]].map(([x, y], i) => <Ball key={i} p={[x, y, 0.5]} r={0.14} c="#db2777" />)}
          <Flow path={[[-2.85, 1.45, 0.6], [-2.8, 0.6, 0.6], [-2.85, -0.35, 0.55]]} n={3} c="#db2777" r={0.055} speed={0.5} />
          <Tag show={stage === 0} p={[-2.85, 2.45, 0]} tone="rose">Đối chứng: ngọn cao, chồi bên bị ức chế</Tag>
        </Part>
        {/* cây bấm ngọn tán rậm */}
        <Pot p={[1.35, -2.4, 0]} />
        <Tube pts={[[1.35, -1.9, 0.1], [1.35, -0.75, 0.15]]} r={0.14} c="#15803d" seg={32} />
        <Part id="pruning">
          <Ball p={[1.35, -0.62, 0.45]} r={0.17} c="#fde68a" />
          <Scissors p={[2.25, 0.15, 0.55]} />
          <Caps p={[0.55, 0.85, 0.4]} len={0.5} r={0.13} c="#86efac" rot={[0, 0, 0.9]} />
          <Leaf p={[0.25, 1.2, 0.25]} rot={0.7} s={0.7} c="#84cc16" />
          <Tag show={stage === 0} p={[1.35, 2.65, 0]} tone="emerald">Bấm trên mắt lá · tỉa cành yếu</Tag>
        </Part>
        <Part id="side_buds">
          {[[0.45, 0.15, 0.85], [2.25, 0.3, -0.8], [0.75, 1.15, 0.55], [1.95, 1.3, -0.5], [1.35, 1.65, 0.1]].map(([x, y, rz], i) => (
            <group key={i}>
              <Tube pts={[[1.35, -0.7, 0.2], [(1.35 + x) / 2, (y - 0.7) / 2, 0.25], [x, y, 0.3]]} r={0.07} c="#16a34a" seg={32} />
              <Leaf p={[x, y + 0.25, 0.25]} rot={rz} s={0.8} />
              <Ball p={[x, y, 0.55]} r={0.15} c="#65a30d" />
            </group>
          ))}
          <Tag show={stage === 0} p={[1.35, -1.25, 0]} tone="emerald">Chồi bên mọc nhiều, tán xoè</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(1)}>
        <Part id="rooting_hormone">
          <OrgBall p={[-1.95, -2.35, 0]} r={0.62} c="#92400e" s={[2.0, 0.65, 0.9]} amp={0.05} />
          {[[-3.05], [-2.35], [-1.65], [-0.95]].map(([x], i) => (
            <group key={i}>
              <Tube pts={[[x, -2.05, 0.2], [x + 0.08, -0.75, 0.25], [x, 0.35, 0.3]]} r={0.08} c="#65a30d" seg={36} />
              <Leaf p={[x - 0.35, 0.05, 0.2]} rot={0.6} s={0.62} /><Leaf p={[x + 0.38, 0.42, 0.2]} rot={-0.45} s={0.62} />
              {[[-0.28, -2.55], [0, -2.75], [0.28, -2.55]].map(([dx, y], j) => (
                <Tube key={j} pts={[[x, -2.05, 0.45], [x + dx, y, 0.5]]} r={0.035} c="#fde68a" seg={20} />
              ))}
              <Ball p={[x, -2.02, 0.55]} r={0.13} c="#c026d3" />
            </group>
          ))}
          <Tag show={stage === 1} p={[-2.0, 1.45, 0]} tone="rose">Xử lí auxin: ra rễ nhiều, nhanh</Tag>
          <Caps p={[-3.55, -0.85, 0.45]} len={0.75} r={0.3} c="#f472b6" o={0.75} />
          <Ball p={[-3.55, -0.28, 0.55]} r={0.17} c="#c026d3" />
          <Tag show={stage === 1} p={[-3.45, -1.95, 0]} tone="slate">Đúng liều, đúng thời gian</Tag>
        </Part>
        <Part id="control">
          <OrgBall p={[2.35, -2.35, 0]} r={0.62} c="#a16207" s={[1.85, 0.65, 0.9]} amp={0.05} />
          {[[1.55], [2.35], [3.15]].map(([x], i) => (
            <group key={i}>
              <Tube pts={[[x, -2.05, 0.2], [x - 0.05, -0.85, 0.25], [x, 0.15, 0.3]]} r={0.08} c="#84cc16" seg={36} />
              <Leaf p={[x + 0.35, 0.25, 0.2]} rot={-0.5} s={0.6} c="#a3e635" />
              <Tube pts={[[x, -2.05, 0.45], [x + 0.12, -2.5, 0.5]]} r={0.032} c="#fef3c7" seg={20} />
            </group>
          ))}
          <OrgBall p={[3.55, -0.95, 0.35]} r={0.42} c="#38bdf8" o={0.7} s={[0.8, 1.15, 0.7]} />
          <Tag show={stage === 1} p={[2.35, 1.45, 0]} tone="sky">Đối chứng nhúng nước: rễ ít, chậm</Tag>
          <Tag show={stage === 1} p={[0.25, 2.55, 0]} tone="slate">Cùng cành, đất, nước, sáng · chỉ khác xử lí</Tag>
          <Tag show={stage === 1} p={[2.35, -3.05, 0]} tone="amber">Quá liều có thể ức chế ra rễ</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(2)}>
        <Part id="annual_rings">
          <OrgBall p={[-0.85, 0.05, 0]} r={1.55} c="#d6a35c" s={[1.35, 1.45, 0.6]} amp={0.02} />
          {[1.62, 1.34, 1.06, 0.79, 0.53, 0.3].map((R, i) => (
            <Ring key={i} p={[-0.85, 0.05, 0.82 + i * 0.015]} R={R} r={i % 2 ? 0.045 : 0.065} c={i % 2 ? '#92400e' : '#b45309'} />
          ))}
          <Ball p={[-0.85, 0.05, 0.95]} r={0.17} c="#78350f" />
          <Arrow a={[-0.85, 0.05, 1.0]} b={[0.95, 1.25, 1.0]} c="#dc2626" r={0.04} />
          <Tag show={stage === 2} p={[-0.85, 2.75, 0]} tone="amber">Đếm từ tâm ra vỏ: mỗi vòng ≈ 1 năm</Tag>
          <Tag show={stage === 2} p={[-0.85, -2.65, 0]} tone="slate">Vòng rộng: năm thuận · vòng hẹp: khô hạn</Tag>
        </Part>
        <Part id="cambium">
          <Ring p={[-0.85, 0.05, 0.78]} R={1.86} r={0.09} c="#65a30d" />
          {/* Cây gỗ hai lá mầm: thân gỗ thẳng, tán phân nhánh nhiều cành, lá bản rộng */}
          <OrgBall p={[2.6, -2.45, 0]} r={0.55} c="#92400e" s={[1.35, 0.45, 0.85]} amp={0.05} />
          <Tube pts={[[2.6, -2.35, 0.15], [2.6, -1.1, 0.2], [2.6, 0.35, 0.25]]} r={0.3} c="#78350f" seg={40} />
          <Tube pts={[[2.6, -2.3, 0.3], [2.15, -2.65, 0.4]]} r={0.09} c="#92400e" seg={24} />
          <Tube pts={[[2.6, -2.3, 0.3], [3.05, -2.65, 0.4]]} r={0.09} c="#92400e" seg={24} />
          <Tube pts={[[2.6, 0.1, 0.25], [2.05, 0.75, 0.3], [1.8, 1.3, 0.3]]} r={0.14} c="#92400e" seg={36} />
          <Tube pts={[[2.6, 0.3, 0.25], [2.6, 1.05, 0.3], [2.65, 1.65, 0.3]]} r={0.15} c="#78350f" seg={36} />
          <Tube pts={[[2.6, 0.1, 0.25], [3.15, 0.75, 0.3], [3.4, 1.3, 0.3]]} r={0.14} c="#92400e" seg={36} />
          <Tube pts={[[2.35, 0.55, 0.28], [2.0, 1.05, 0.32]]} r={0.08} c="#92400e" seg={28} />
          <Tube pts={[[2.85, 0.55, 0.28], [3.25, 1.05, 0.32]]} r={0.08} c="#92400e" seg={28} />
          <OrgBall p={[1.85, 1.55, 0.2]} r={0.62} c="#16a34a" s={[1.25, 0.9, 0.7]} amp={0.04} />
          <OrgBall p={[2.65, 1.95, 0.2]} r={0.68} c="#22c55e" s={[1.3, 0.95, 0.72]} amp={0.04} />
          <OrgBall p={[3.4, 1.55, 0.2]} r={0.62} c="#15803d" s={[1.25, 0.9, 0.7]} amp={0.04} />
          <OrgBall p={[2.25, 1.15, 0.35]} r={0.48} c="#4ade80" s={[1.2, 0.85, 0.65]} amp={0.04} />
          <OrgBall p={[3.05, 1.15, 0.35]} r={0.48} c="#65a30d" s={[1.2, 0.85, 0.65]} amp={0.04} />
          <Leaf p={[1.7, 1.75, 0.55]} rot={0.6} s={0.65} /><Leaf p={[3.55, 1.8, 0.55]} rot={-0.5} s={0.65} />
          <Caps p={[3.5, -0.85, 0.55]} len={0.6} r={0.11} c="#94a3b8" rot={[0, 0, 0.7]} />
          <Ball p={[3.78, -0.42, 0.65]} r={0.24} c="#38bdf8" o={0.75} />
          <Tag show={stage === 2} p={[2.65, -1.75, 0]} tone="emerald">Kính lúp đếm, đánh dấu từng vòng</Tag>
          <Tag show={stage === 2} p={[2.65, 2.85, 0]} tone="rose">Không chặt cây sống để đếm tuổi</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(3)}>
        <Part id="side_buds">
          <Pot p={[-2.55, -2.4, 0]} />
          <Tube pts={[[-2.55, -1.9, 0.1], [-2.55, -0.75, 0.15]]} r={0.13} c="#15803d" seg={32} />
          {[[ -3.35, 0.25], [-1.75, 0.4], [-2.95, 1.25], [-2.1, 1.4]].map(([x, y], i) => (
            <group key={i}>
              <Tube pts={[[-2.55, -0.8, 0.2], [x, y, 0.3]]} r={0.07} c="#16a34a" seg={28} />
              <Leaf p={[x, y + 0.28, 0.25]} rot={i % 2 ? -0.5 : 0.55} s={0.85} />
            </group>
          ))}
          <Tag show={stage === 3} p={[-2.55, 2.45, 0]} tone="emerald">Sau 1–3 tuần: đếm chồi, đo chiều dài</Tag>
        </Part>
        <Part id="control">
          <Pot p={[0.15, -2.4, 0]} />
          <Tube pts={[[0.15, -1.9, 0.1], [0.2, -0.3, 0.15], [0.15, 1.25, 0.2]]} r={0.11} c="#65a30d" seg={40} />
          <Leaf p={[-0.5, 0.65, 0.1]} rot={0.55} s={0.8} c="#84cc16" /><Leaf p={[0.8, 0.95, 0.1]} rot={-0.45} s={0.8} c="#84cc16" />
          <Tag show={stage === 3} p={[0.15, 2.15, 0]} tone="sky">Đối chứng cùng điều kiện</Tag>
        </Part>
        <Part id="safety_record">
          <OrgBall p={[2.75, 0.55, 0.15]} r={0.95} c="#f8fafc" s={[1.05, 1.35, 0.35]} amp={0.01} />
          {[1.25, 0.85, 0.45, 0.05, -0.35].map((y, i) => (
            <Tube key={i} pts={[[2.15, y, 0.55], [3.35, y, 0.55]]} r={0.035} c={i === 0 ? '#0d9488' : '#94a3b8'} seg={20} />
          ))}
          <Ball p={[2.3, 1.25, 0.65]} r={0.11} c="#f59e0b" /><Ball p={[2.3, 0.45, 0.65]} r={0.11} c="#22c55e" /><Ball p={[2.3, -0.35, 0.65]} r={0.11} c="#38bdf8" />
          <Caps p={[2.15, -1.65, 0.5]} len={0.7} r={0.24} c="#2dd4bf" rot={[0, 0, 0.65]} />
          <Caps p={[3.25, -1.85, 0.5]} len={0.7} r={0.24} c="#14b8a6" rot={[0, 0, -0.65]} />
          <Flow path={[[2.65, -0.95, 0.65], [2.7, -1.45, 0.65]]} n={3} c="#38bdf8" r={0.055} speed={0.55} />
          <Tag show={stage === 3} p={[2.75, 2.35, 0]} tone="slate">Bảng, ảnh theo ngày · kết luận theo bằng chứng</Tag>
          <Tag show={stage === 3} p={[2.7, -2.75, 0]} tone="rose">Găng tay · cắt xa tay · rửa tay</Tag>
        </Part>
      </Damp>

      <Label id="pruning" p={[2.85, 2.9, 0.4]} anchor={[2.2, 0.2, 0.65]} />
      <Label id="apical_dominance" p={[-2.85, 3.0, 0.4]} anchor={[-2.85, 1.65, 0.6]} onlySelected />
      <Label id="side_buds" p={[0.15, 3.0, 0.4]} anchor={[1.35, 1.65, 0.6]} />
      <Label id="rooting_hormone" p={[-2.0, 2.65, 0.4]} anchor={[-2.35, -1.9, 0.65]} />
      <Label id="control" p={[2.5, 2.65, 0.4]} anchor={[2.35, 0.2, 0.6]} />
      <Label id="annual_rings" p={[-2.65, 2.9, 0.4]} anchor={[-1.9, 1.35, 0.9]} />
      <Label id="cambium" p={[2.75, 3.05, 0.4]} anchor={[2.6, 0.2, 0.6]} onlySelected />
      <Label id="safety_record" p={[2.8, 3.0, 0.4]} anchor={[2.75, 1.3, 0.65]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m21_pruning_hormone_tree_age_lab',
  titleVi: 'Thực hành bấm ngọn, kích thích tố và tính tuổi cây',
  titleEn: 'Practical: Pruning, Hormone Treatment and Tree Age',
  source: 'SGK Sinh học 11 KNTT – Bài 21',
  parts,
  stages: [
    { titleVi: 'Bấm ngọn, tỉa cành', titleEn: 'Pruning shoot tips and branches', descVi: 'Bấm ngọn loại bỏ auxin ở đỉnh, phá ưu thế ngọn, chồi bên phát triển thành tán rậm.', descEn: 'Pruning removes tip auxin and releases side buds.' },
    { titleVi: 'Xử lí kích thích ra rễ', titleEn: 'Rooting hormone treatment', descVi: 'Cành giâm xử lí auxin đúng liều ra rễ nhiều, nhanh hơn mẫu đối chứng nhúng nước.', descEn: 'Auxin-treated cuttings root more and faster than controls.' },
    { titleVi: 'Tính tuổi cây bằng vòng năm', titleEn: 'Estimating tree age from annual rings', descVi: 'Đếm vòng sáng – tối từ tâm ra vỏ; mỗi vòng thường ứng một năm ở vùng khí hậu mùa rõ.', descEn: 'Count light–dark rings from centre to bark to estimate age.' },
    { titleVi: 'Kết quả, báo cáo, an toàn', titleEn: 'Results, report and safety', descVi: 'So sánh thí nghiệm – đối chứng bằng bảng, ảnh theo thời gian; tuân thủ an toàn cắt, hoá chất.', descEn: 'Compare treatment and control with dated records and follow safety rules.' },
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
