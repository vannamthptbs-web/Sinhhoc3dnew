import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Bob, kf } from '../engine';
import { OrgBall, Sun, V3 } from './b11_shared';

/**
 * Bài 29 Sinh 12 – Lưới thức ăn đồng cỏ + dòng năng lượng: cùng một hệ
 * sinh thái, timeline nội suy: lưới thức ăn -> bậc dinh dưỡng -> tháp năng
 * lượng (hiệu suất ~10%) -> phân giải, vật chất tuần hoàn.
 */
const parts: ModelDef['parts'] = [
  { id: 'sun', nameVi: 'Ánh sáng mặt trời', nameEn: 'Sunlight', ipa: '/ˈsʌnlaɪt/', color: '#f59e0b', descVi: 'Nguồn năng lượng chủ yếu đi vào hệ sinh thái; chỉ một phần nhỏ được sinh vật sản xuất cố định qua quang hợp.', descEn: 'The main energy input; only a small part is fixed by producers through photosynthesis.' },
  { id: 'producer', nameVi: 'Sinh vật sản xuất (cỏ)', nameEn: 'Producers (grass)', ipa: '/prəˈdjuːsəz/', color: '#16a34a', descVi: 'Thực vật quang hợp tạo chất hữu cơ từ CO₂ và nước, thuộc bậc dinh dưỡng cấp 1, là nền của lưới thức ăn.', descEn: 'Photosynthetic plants making organic matter; the first trophic level and base of the food web.' },
  { id: 'herbivore', nameVi: 'Sinh vật tiêu thụ bậc 1 (châu chấu, thỏ, chuột)', nameEn: 'Primary consumers', ipa: '/ˈpraɪməri kənˈsjuːməz/', color: '#65a30d', descVi: 'Động vật ăn thực vật: châu chấu, thỏ, chuột đồng. Chỉ khoảng 10% năng lượng của cỏ chuyển thành sinh khối của chúng.', descEn: 'Herbivores such as grasshoppers, rabbits and field mice; only about 10% of grass energy becomes their biomass.' },
  { id: 'carnivore', nameVi: 'Sinh vật tiêu thụ bậc 2–3 (ếch, rắn, cáo, diều hâu)', nameEn: 'Secondary and tertiary consumers', ipa: '/ˈkɑːnɪvɔːz/', color: '#ea580c', descVi: 'Động vật ăn thịt: ếch ăn châu chấu, rắn ăn ếch/chuột, cáo ăn thỏ, diều hâu ở bậc cao nhất. Năng lượng giảm dần nên số lượng ít hơn bậc dưới.', descEn: 'Carnivores: frogs, snakes, foxes and hawks; less energy remains, so their numbers are smaller.' },
  { id: 'decomposer', nameVi: 'Sinh vật phân giải (nấm, vi khuẩn)', nameEn: 'Decomposers', ipa: '/ˌdiːkəmˈpəʊzəz/', color: '#92400e', descVi: 'Nấm và vi khuẩn phân giải xác sinh vật, chất thải thành chất vô cơ trả lại đất cho cây hấp thụ – vật chất tuần hoàn.', descEn: 'Fungi and bacteria break down dead matter into inorganic substances recycled by plants.' },
  { id: 'pyramid', nameVi: 'Tháp năng lượng', nameEn: 'Pyramid of energy', ipa: '/ˈpɪrəmɪd ɒv ˈenədʒi/', color: '#db2777', stages: [2, 3], descVi: 'Năng lượng tích luỹ giảm qua mỗi bậc dinh dưỡng (hiệu suất sinh thái thường ~10%): 1000 → 100 → 10 → 1. Tháp luôn đáy rộng, đỉnh hẹp.', descEn: 'Energy decreases at each trophic level (about 10% efficiency): 1000 → 100 → 10 → 1; always upright.' },
];

/** Cỏ: cụm lá cong mềm */
const Grass: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    {[-0.35, -0.15, 0.05, 0.25, 0.42].map((x, i) => (
      <Tube key={i} pts={[[x, -0.55, 0], [x + (i - 2) * 0.06, 0, 0.05], [x + (i - 2) * 0.16, 0.55 - Math.abs(i - 2) * 0.08, 0]]} r={0.055} c={i % 2 ? '#22c55e' : '#16a34a'} seg={28} />
    ))}
    <OrgBall p={[0, -0.62, 0]} r={0.42} c="#65a30d" s={[1.5, 0.45, 0.9]} />
  </group>
);

/** Động vật cách điệu bo tròn: thân, đầu, tai/mắt, đuôi */
const Animal: React.FC<{ p: V3; c: string; belly?: string; s?: number; ears?: boolean; tail?: string; flip?: boolean }> =
  ({ p, c, belly = '#fef3c7', s = 1, ears, tail, flip }) => (
    <group position={p} scale={[s * (flip ? -1 : 1), s, s]}>
      <OrgBall r={0.42} c={c} s={[1.35, 0.85, 0.8]} amp={0.03} />
      <OrgBall p={[0.18, -0.18, 0.24]} r={0.3} c={belly} s={[1.2, 0.7, 0.55]} />
      <OrgBall p={[0.62, 0.28, 0.08]} r={0.3} c={c} amp={0.03} />
      <Ball p={[0.78, 0.38, 0.3]} r={0.055} c="#1e293b" />
      <Ball p={[0.88, 0.18, 0.18]} r={0.07} c="#fda4af" />
      {ears && (<>
        <OrgBall p={[0.5, 0.78, 0.05]} r={0.13} c={c} s={[0.55, 1.9, 0.55]} rot={[0, 0, -0.18]} />
        <OrgBall p={[0.72, 0.78, -0.05]} r={0.13} c={c} s={[0.55, 1.9, 0.55]} rot={[0, 0, 0.15]} />
      </>)}
      {tail && <Tube pts={[[-0.55, 0.05, 0], [-0.95, 0.3, 0.05], [-1.1, 0.62, 0]]} r={0.11} c={tail} seg={28} />}
      {[[-0.32, -0.42], [0.32, -0.42]].map(([x, y], i) => (
        <OrgBall key={i} p={[x, y, 0.18]} r={0.15} c={c} s={[0.8, 0.55, 0.8]} />
      ))}
    </group>
  );

/** Ếch xanh bo tròn */
const Frog: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <OrgBall r={0.4} c="#22c55e" s={[1.25, 0.8, 0.85]} amp={0.03} />
    <OrgBall p={[0.12, -0.16, 0.26]} r={0.28} c="#fef9c3" s={[1.15, 0.65, 0.5]} />
    {[-0.2, 0.28].map((x, i) => (
      <group key={i} position={[x, 0.36, 0.22]}>
        <Ball r={0.13} c="#4ade80" /><Ball p={[0.03, 0.04, 0.1]} r={0.06} c="#1e293b" />
      </group>
    ))}
    <Tube pts={[[-0.45, -0.3, 0.1], [-0.8, -0.15, 0.15], [-0.85, -0.45, 0.2]]} r={0.11} c="#16a34a" seg={28} />
    <Tube pts={[[0.45, -0.32, 0.15], [0.72, -0.5, 0.2]]} r={0.1} c="#16a34a" seg={20} />
  </group>
);

/** Rắn cuộn mềm */
const Snake: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Tube pts={[[-0.85, -0.35, 0], [-0.35, -0.5, 0.15], [0.25, -0.38, -0.05], [0.55, -0.05, 0.1], [0.85, 0.35, 0.15]]} r={0.16} c="#65a30d" seg={60} />
    {[[-0.6, -0.42], [-0.05, -0.45], [0.42, -0.2]].map(([x, y], i) => <Ball key={i} p={[x, y, 0.14]} r={0.1} c="#facc15" />)}
    <OrgBall p={[0.95, 0.45, 0.18]} r={0.22} c="#84cc16" s={[1.25, 0.8, 0.85]} />
    <Ball p={[1.05, 0.55, 0.34]} r={0.045} c="#1e293b" />
    <Tube pts={[[1.18, 0.42, 0.2], [1.38, 0.45, 0.22]]} r={0.028} c="#ef4444" seg={12} />
  </group>
);

/** Diều hâu sải cánh */
const Hawk: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <OrgBall r={0.36} c="#92400e" s={[1.3, 0.8, 0.75]} amp={0.03} />
    <OrgBall p={[0.55, 0.22, 0.1]} r={0.26} c="#f8fafc" amp={0.03} />
    <Ball p={[0.72, 0.3, 0.28]} r={0.05} c="#1e293b" />
    <Tube pts={[[0.82, 0.18, 0.15], [1.0, 0.05, 0.18]]} r={0.06} c="#f59e0b" seg={14} />
    <Tube pts={[[-0.1, 0.25, 0], [-0.85, 0.75, -0.1], [-1.55, 0.95, -0.15]]} r={0.17} c="#b45309" seg={36} />
    <Tube pts={[[0.15, 0.3, 0.05], [0.75, 0.85, 0], [1.35, 1.15, -0.05]]} r={0.17} c="#b45309" seg={36} />
    <Tube pts={[[-0.45, -0.05, 0], [-0.95, -0.3, 0.05]]} r={0.13} c="#78350f" seg={20} />
  </group>
);

/** Nấm phân giải */
const Mushroom: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <OrgBall p={[0, -0.25, 0]} r={0.2} c="#fef3c7" s={[0.75, 1.25, 0.75]} />
    <OrgBall p={[0, 0.12, 0]} r={0.42} c="#dc2626" s={[1.25, 0.62, 1.05]} amp={0.02} />
    {[[-0.25, 0.3], [0.1, 0.38], [0.32, 0.26]].map(([x, y], i) => <Ball key={i} p={[x, y, 0.3]} r={0.07} c="#ffffff" />)}
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const pyr = kf(t, [0.001, 0.001, 1, 1]);
  const decomp = kf(t, [0.55, 0.55, 0.55, 1.15]);
  return (
    <group>
      {/* Mặt đất đồng cỏ */}
      <OrgBall p={[-0.7, -2.55, -0.35]} r={1} c="#86efac" o={0.55} s={[4.3, 0.55, 1.5]} amp={0.015} />
      <Sun p={[-3.9, 2.55, 0]} target={[-2.9, -1.2, 0]} partId="sun" />

      <Part id="producer">
        <Grass p={[-3.15, -1.35, 0.25]} s={1.25} />
        <Grass p={[-1.85, -1.55, 0.45]} s={1.05} />
        <Grass p={[-0.55, -1.7, 0.3]} s={0.9} />
      </Part>

      <Part id="herbivore">
        {/* châu chấu */}
        <Bob amp={0.09} speed={1.6}>
          <group position={[-2.15, -0.35, 0.55]}>
            <OrgBall r={0.3} c="#65a30d" s={[1.7, 0.7, 0.7]} rot={[0, 0, 0.25]} />
            <Ball p={[0.52, 0.22, 0.18]} r={0.09} c="#1e293b" />
            <Tube pts={[[-0.35, -0.05, 0.1], [-0.7, 0.35, 0.15], [-0.95, -0.25, 0.2]]} r={0.06} c="#4d7c0f" seg={28} />
            <Tube pts={[[0.35, -0.15, 0.12], [0.55, -0.5, 0.18]]} r={0.05} c="#4d7c0f" seg={16} />
          </group>
        </Bob>
        <Animal p={[-0.75, -0.95, 0.55]} c="#cbd5e1" belly="#ffffff" s={0.92} ears tail="#f1f5f9" />
        <Animal p={[0.95, -1.45, 0.6]} c="#a8a29e" belly="#fef3c7" s={0.62} tail="#fda4af" />
      </Part>

      <Part id="carnivore">
        <Frog p={[-1.15, 0.55, 0.45]} />
        <Snake p={[0.65, -0.15, 0.45]} />
        <Animal p={[2.4, -1.05, 0.5]} c="#ea580c" belly="#ffedd5" s={1.0} tail="#c2410c" flip />
        <Bob amp={0.1} speed={0.9}>
          <group scale={0.82}><Hawk p={[1.65, 2.35, 0.2]} /></group>
        </Bob>
      </Part>

      {/* Mũi tên năng lượng: thức ăn -> vật ăn */}
      <Arrow a={[-2.75, -0.95, 0.6]} b={[-2.35, -0.55, 0.6]} c="#16a34a" r={0.04} />
      <Arrow a={[-1.95, -0.1, 0.6]} b={[-1.45, 0.35, 0.6]} c="#65a30d" r={0.04} />
      <Arrow a={[-0.6, 0.75, 0.6]} b={[0.15, 0.15, 0.6]} c="#ea580c" r={0.04} />
      <Arrow a={[-1.15, -1.35, 0.65]} b={[-0.95, -1.1, 0.65]} c="#16a34a" r={0.04} />
      <Arrow a={[-0.15, -0.75, 0.65]} b={[1.35, -0.85, 0.65]} c="#ea580c" r={0.04} />
      <Arrow a={[1.25, -1.2, 0.65]} b={[1.05, -0.7, 0.65]} c="#a16207" r={0.04} />
      <Arrow a={[1.15, 0.25, 0.55]} b={[1.45, 1.25, 0.45]} c="#92400e" r={0.04} />
      <Flow path={[[-3.15, -0.7, 0.7], [-2.4, -0.25, 0.7], [-1.5, 0.45, 0.7], [0.2, 0.2, 0.7], [1.4, 1.3, 0.6]]} n={5} c="#fbbf24" r={0.06} speed={0.32} />

      <Tag show={stage === 1} p={[-2.55, -2.25, 0.5]} tone="emerald">Bậc 1 · sản xuất</Tag>
      <Tag show={stage === 1} p={[-0.55, -2.25, 0.5]} tone="emerald">Bậc 2 · ăn thực vật</Tag>
      <Tag show={stage === 1} p={[1.65, -2.25, 0.5]} tone="amber">Bậc 3–4 · ăn thịt</Tag>
      <Tag show={stage === 0} p={[-1.15, 3.35, 0.3]} tone="sky">Lưới thức ăn: một loài ăn nhiều loài, bị nhiều loài ăn</Tag>

      {/* Sinh vật phân giải + vòng vật chất */}
      <Part id="decomposer">
        <group position={[-3.35, -2.0, 0.75]} scale={decomp}><Mushroom p={[0, 0, 0]} /></group>
        <group position={[-2.55, -2.15, 0.85]} scale={decomp * 0.75}><Mushroom p={[0, 0, 0]} /></group>
        {[[-3.0, -1.55], [-2.75, -1.75], [-3.25, -1.7]].map(([x, y], i) => (
          <Ball key={i} p={[x, y, 0.85]} r={0.09 * decomp} c="#f59e0b" />
        ))}
      </Part>
      <Flow path={[[-3.1, -1.8, 0.9], [-3.35, -1.15, 0.8], [-3.15, -0.55, 0.6]]} n={3} c="#a16207" r={0.055} speed={0.4} />
      <Tag show={stage === 3} p={[-2.35, -2.7, 0.7]} tone="amber">Chất vô cơ trả lại đất → cây hấp thụ (vật chất tuần hoàn)</Tag>

      {/* Tháp năng lượng bên phải, hiện ở giai đoạn 2-3 */}
      <Part id="pyramid">
        <group position={[3.55, -1.95, 0.35]} scale={Math.max(0.001, pyr)}>
          {[
            { w: 1.55, c: '#16a34a', label: '1000' },
            { w: 1.15, c: '#65a30d', label: '100' },
            { w: 0.75, c: '#f59e0b', label: '10' },
            { w: 0.38, c: '#dc2626', label: '1' },
          ].map((b, i) => (
            <group key={i} position={[0, i * 0.52, 0]}>
              <OrgBall r={0.5} c={b.c} s={[b.w, 0.46, 0.72]} amp={0.015} />
            </group>
          ))}
        </group>
      </Part>
      <Tag show={stage >= 2} p={[3.55, 0.55, 0.4]} tone="rose">1000 → 100 → 10 → 1 (≈10%/bậc)</Tag>
      <Tag show={stage >= 2} p={[3.55, -2.55, 0.4]} tone="slate">Tháp năng lượng</Tag>

      <Label id="sun" p={[-3.9, 3.55, 0]} anchor={[-3.9, 3.0, 0]} onlySelected />
      <Label id="producer" p={[-3.5, 0.65, 0.4]} anchor={[-3.2, -0.8, 0.4]} />
      <Label id="herbivore" p={[-0.75, 0.35, 0.6]} anchor={[-0.75, -0.55, 0.6]} onlySelected />
      <Label id="carnivore" p={[2.55, 3.45, 0.3]} anchor={[1.85, 2.6, 0.3]} />
      <Label id="decomposer" p={[-3.35, -0.95, 0.8]} anchor={[-3.35, -1.65, 0.8]} onlySelected />
      <Label id="pyramid" p={[3.55, 1.25, 0.4]} anchor={[3.55, 0.15, 0.4]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m29_food_web',
  titleVi: 'Lưới thức ăn và dòng năng lượng',
  titleEn: 'Food Web and Energy Flow',
  source: 'SGK Sinh học 12 KNTT – Bài 29',
  parts,
  stages: [
    { titleVi: 'Lưới thức ăn đồng cỏ', titleEn: 'Grassland food web', descVi: 'Cỏ nuôi châu chấu, thỏ, chuột; ếch, rắn, cáo, diều hâu ăn các loài bậc dưới. Nhiều chuỗi đan xen thành lưới thức ăn.', descEn: 'Grass feeds grasshoppers, rabbits and mice; frogs, snakes, foxes and hawks feed on lower levels.' },
    { titleVi: 'Bậc dinh dưỡng', titleEn: 'Trophic levels', descVi: 'Sinh vật sản xuất bậc 1, động vật ăn thực vật bậc 2, động vật ăn thịt bậc 3–4. Mũi tên chỉ chiều năng lượng: thức ăn → vật ăn.', descEn: 'Producers are level 1, herbivores level 2, carnivores levels 3–4; arrows show energy flow.' },
    { titleVi: 'Dòng năng lượng và tháp năng lượng', titleEn: 'Energy flow and pyramid', descVi: 'Năng lượng giảm dần qua mỗi bậc, hiệu suất sinh thái thường khoảng 10%: 1000 → 100 → 10 → 1, nên chuỗi chỉ 4–5 bậc.', descEn: 'Energy decreases at each level with about 10% efficiency: 1000 → 100 → 10 → 1.' },
    { titleVi: 'Phân giải – vật chất tuần hoàn', titleEn: 'Decomposition and matter cycling', descVi: 'Nấm, vi khuẩn phân giải xác và chất thải thành chất vô cơ cho cây; vật chất tuần hoàn, năng lượng một chiều thoát ra dạng nhiệt.', descEn: 'Decomposers recycle matter to plants, while energy flows one way and leaves as heat.' },
  ],
  Scene,
  camera: [0, 0.25, 10.6],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  transitionSec: 4,
};
export default def;
