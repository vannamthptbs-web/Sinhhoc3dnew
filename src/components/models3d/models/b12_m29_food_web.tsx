import React from 'react';
import { ModelDef, Part, Label, Flow, Tag, Damp, kf } from '../engine';
import { SunGlow } from '../kits/nature';
import { RealAnimal } from '../kits/animals-real';
import { Meadow, RealPlant } from '../kits/canh-that';
import { Daisies, RottenLog, CurveArrow } from '../kits/sinh-thai';

/**
 * Bài 29 Sinh 12 – Lưới thức ăn đồng cỏ + dòng năng lượng: cùng một hệ
 * sinh thái, timeline nội suy: lưới thức ăn -> bậc dinh dưỡng -> tháp năng
 * lượng (hiệu suất ~10%) -> phân giải, vật chất tuần hoàn.
 */
const parts: ModelDef['parts'] = [
  { id: 'sun', nameVi: 'Ánh sáng mặt trời', nameEn: 'Sunlight', ipa: '/ˈsʌnlaɪt/', color: '#f59e0b', stages: [2, 3], descVi: 'Nguồn năng lượng chủ yếu đi vào hệ sinh thái; chỉ một phần nhỏ được sinh vật sản xuất cố định qua quang hợp.', descEn: 'The main energy input; only a small part is fixed by producers through photosynthesis.' },
  { id: 'producer', nameVi: 'Sinh vật sản xuất (cỏ)', nameEn: 'Producers (grass)', ipa: '/prəˈdjuːsəz/', color: '#16a34a', descVi: 'Thực vật quang hợp tạo chất hữu cơ từ CO₂ và nước, thuộc bậc dinh dưỡng cấp 1, là nền của lưới thức ăn.', descEn: 'Photosynthetic plants making organic matter; the first trophic level and base of the food web.' },
  { id: 'herbivore', nameVi: 'Sinh vật tiêu thụ bậc 1 (châu chấu, thỏ, chuột)', nameEn: 'Primary consumers', ipa: '/ˈpraɪməri kənˈsjuːməz/', color: '#65a30d', descVi: 'Động vật ăn thực vật: châu chấu, thỏ, chuột đồng. Chỉ khoảng 10% năng lượng của cỏ chuyển thành sinh khối của chúng.', descEn: 'Herbivores such as grasshoppers, rabbits and field mice; only about 10% of grass energy becomes their biomass.' },
  { id: 'carnivore', nameVi: 'Sinh vật tiêu thụ bậc 2–3 (ếch, rắn, cáo, cú)', nameEn: 'Secondary and tertiary consumers', ipa: '/ˈsekəndri ənd ˈtɜːʃəri kənˈsjuːməz/', color: '#ea580c', descVi: 'Động vật ăn thịt: ếch ăn châu chấu, rắn ăn ếch/chuột, cáo ăn thỏ, cú ở bậc cao nhất. Năng lượng giảm dần nên số lượng ít hơn bậc dưới.', descEn: 'Carnivores: frogs, snakes, foxes and owls; less energy remains, so their numbers are smaller.' },
  { id: 'decomposer', nameVi: 'Sinh vật phân giải (nấm, vi khuẩn)', nameEn: 'Decomposers', ipa: '/ˌdiːkəmˈpəʊzəz/', color: '#92400e', stages: [3], descVi: 'Nấm và vi khuẩn phân giải xác sinh vật, chất thải thành chất vô cơ trả lại đất cho cây hấp thụ – vật chất tuần hoàn.', descEn: 'Fungi and bacteria break down dead matter into inorganic substances recycled by plants.' },
  { id: 'pyramid', nameVi: 'Tháp năng lượng', nameEn: 'Pyramid of energy', ipa: '/ˈpɪrəmɪd ɒv ˈenədʒi/', color: '#db2777', stages: [2], descVi: 'Năng lượng tích luỹ giảm qua mỗi bậc dinh dưỡng (hiệu suất sinh thái thường ~10%): 1000 → 100 → 10 → 1. Tháp luôn đáy rộng, đỉnh hẹp.', descEn: 'Energy decreases at each trophic level (about 10% efficiency): 1000 → 100 → 10 → 1; always upright.' },
];

/** Lưới thức ăn: mũi tên đi từ thức ăn tới con ăn nó */
const Turf: React.FC<{ p: [number, number, number]; seed: number; w?: number; tall?: boolean }> = ({ p, seed, w = 2.1, tall }) => <Meadow p={p} w={w} d={1.25} grass={tall ? 520 : 240} len={tall ? 0.5 : 0.1} seed={seed} />;
const Web: React.FC = () => (
  <group>
    <Part id="producer"><Turf p={[-4.5, -0.75, 0]} seed={41} w={1.9} tall /><Daisies p={[-4.5, -0.75, 0.2]} at={[[-0.45, 0], [0.4, 0.1]]} h={0.55} r={0.13} /></Part>
    <Part id="herbivore">
      <Turf p={[-1.9, 1.35, 0]} seed={42} /><RealAnimal id="rabbit" size={1.15} position={[-1.95, 1.35, 0.1]} rotation={[0, Math.PI, 0]} />
      <Turf p={[-1.6, -0.6, 0]} seed={43} /><RealAnimal id="mouse" size={1.35} position={[-1.6, -0.6, 0.15]} rotation={[0, -0.2, 0]} />
      <Turf p={[-2.5, -2.45, 0]} seed={44} /><RealAnimal id="grasshopper" size={1.35} position={[-2.5, -2.42, 0.1]} rotation={[0, -0.15, 0]} />
    </Part>
    <Part id="carnivore">
      <Turf p={[1.75, 1.35, 0]} seed={45} w={2.5} /><RealAnimal id="fox" size={2.1} position={[1.75, 1.35, 0.05]} rotation={[0, Math.PI - 0.15, 0]} />
      <Turf p={[0.1, -2.45, 0]} seed={46} w={1.8} /><RealAnimal id="frog" size={1.0} position={[0.1, -2.43, 0.05]} rotation={[0, -0.9, 0]} />
      <Turf p={[2.55, -2.45, 0]} seed={47} /><RealAnimal id="snake" size={1.55} position={[2.55, -2.43, 0.05]} rotation={[0, 0.3, 0]} />
      <Turf p={[4.45, -0.6, 0]} seed={48} w={1.9} /><RealAnimal id="owl" size={1.6} position={[4.45, -0.62, 0]} rotation={[0, -1.9, 0]} />
    </Part>
    {([[[-3.7, 0.05, 0.3], [-3.3, 0.9, 0.3], [-2.75, 1.4, 0.3]], [[-3.45, -0.5, 0.3], [-3.1, -0.4, 0.3], [-2.65, -0.42, 0.3]], [[-4.2, -1.2, 0.3], [-4.0, -1.8, 0.3], [-3.5, -2.15, 0.3]]] as [number, number, number][][]).map((q, i) => <CurveArrow key={i} pts={q} c="#2f7d4f" r={0.035} />)}
    {([[[-0.95, 1.75, 0.3], [-0.3, 1.85, 0.3], [0.45, 1.8, 0.3]], [[-0.8, 0.1, 0.3], [-0.1, 0.65, 0.3], [0.65, 1.05, 0.3]], [[-0.5, -0.35, 0.3], [1.4, -0.15, 0.3], [3.4, -0.25, 0.3]], [[-0.85, -0.85, 0.3], [0.6, -1.35, 0.3], [1.65, -1.85, 0.3]], [[-1.65, -2.15, 0.3], [-1.2, -2.1, 0.3], [-0.6, -2.15, 0.3]], [[0.85, -2.15, 0.3], [1.2, -2.1, 0.3], [1.6, -2.15, 0.3]], [[3.45, -2.0, 0.3], [3.95, -1.7, 0.3], [4.25, -1.15, 0.3]]] as [number, number, number][][]).map((q, i) => <CurveArrow key={i} pts={q} c="#c2742d" r={0.035} />)}
  </group>
);
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}><Web />
        <Tag show={stage === 0} p={[-4.5, -1.35, 0.5]} tone="emerald">Cỏ</Tag><Tag show={stage === 0} p={[-1.9, 0.95, 0.6]} tone="slate">Thỏ</Tag><Tag show={stage === 0} p={[-1.6, -1.0, 0.6]} tone="slate">Chuột</Tag><Tag show={stage === 0} p={[-2.5, -2.88, 0.6]} tone="slate">Châu chấu</Tag>
        <Tag show={stage === 0} p={[1.75, 0.95, 0.6]} tone="slate">Cáo</Tag><Tag show={stage === 0} p={[0.1, -2.88, 0.6]} tone="slate">Ếch</Tag><Tag show={stage === 0} p={[2.55, -2.88, 0.6]} tone="slate">Rắn</Tag><Tag show={stage === 0} p={[4.45, -1.05, 0.6]} tone="slate">Cú</Tag>
        <Tag show={stage === 0} p={[0, 3.1, 0]} tone="sky">Chuột bị cáo, rắn, cú ăn: nhiều chuỗi đan nhau thành lưới</Tag>
      </Damp>
      <Damp exact s={w(1)}><Web />
        <Tag show={stage === 1} p={[-4.5, -1.35, 0.5]} tone="emerald">Bậc 1</Tag>
        <Tag show={stage === 1} p={[-1.9, 0.95, 0.6]} tone="sky">Bậc 2</Tag><Tag show={stage === 1} p={[-1.6, -1.0, 0.6]} tone="sky">Bậc 2</Tag><Tag show={stage === 1} p={[-2.5, -2.88, 0.6]} tone="sky">Bậc 2</Tag>
        <Tag show={stage === 1} p={[1.75, 0.95, 0.6]} tone="amber">Bậc 3</Tag><Tag show={stage === 1} p={[0.1, -2.88, 0.6]} tone="amber">Bậc 3</Tag><Tag show={stage === 1} p={[2.55, -2.88, 0.6]} tone="rose">Bậc 3 hoặc 4</Tag><Tag show={stage === 1} p={[4.45, -1.05, 0.6]} tone="rose">Bậc 3, 4 hoặc 5</Tag>
        <Tag show={stage === 1} p={[0, 3.1, 0]} tone="slate">Bậc 1: sinh vật sản xuất; bậc 2: ăn thực vật; từ bậc 3: ăn thịt</Tag>
      </Damp>

      {/* 3. Tháp năng lượng */}
      <Damp exact s={w(2)}>
        <Part id="sun"><SunGlow p={[-4.4, 2.7, -0.4]} target={[-3.4, -1.4, 0]} /></Part>
        <Part id="pyramid">
          {([[7.6, '#4f8f4a', -2.35], [5.2, '#86a84a', -1.45], [3.0, '#d29a3c', -0.55], [1.35, '#bd5a3c', 0.35]] as [number, string, number][]).map(([wd, c, y], i) => <mesh key={i} position={[0, y, 0]} castShadow receiveShadow><boxGeometry args={[wd, 0.84, 1.5 - i * 0.12]} /><meshPhysicalMaterial color={c} roughness={0.55} clearcoat={0.3} /></mesh>)}
        </Part>
        <Part id="producer"><Daisies p={[3.2, -1.93, 0.25]} at={[[-0.35, 0], [0, 0.15], [0.35, -0.05]]} h={0.5} r={0.13} /><Meadow p={[-3.2, -1.95, 0]} w={1.15} d={1.3} grass={260} len={0.4} seed={51} /></Part>
        <Part id="herbivore"><RealAnimal id="mouse" size={1.0} position={[-2.1, -1.03, 0.2]} rotation={[0, Math.PI + 0.2, 0]} /><RealAnimal id="grasshopper" size={0.95} position={[2.1, -1.03, 0.2]} rotation={[0, -0.2, 0]} /></Part>
        <Part id="carnivore"><RealAnimal id="frog" size={0.72} position={[1.1, -0.13, 0.25]} rotation={[0, -1.0, 0]} /><RealAnimal id="snake" size={0.78} position={[-1.1, -0.13, 0.2]} rotation={[0, 0.3, 0]} /><RealAnimal id="owl" size={1.35} position={[0, 0.76, 0]} rotation={[0, -1.7, 0]} /></Part>
        {[0, 1, 2].map(i => <CurveArrow key={i} pts={[[[3.95, 3.0, 1.9][i], -2.0 + i * 0.9, 0.3], [[4.3, 3.4, 2.35][i], -1.6 + i * 0.9, 0.3], [[4.35, 3.5, 2.5][i], -1.05 + i * 0.9, 0.3]]} c="#d1553a" r={0.03} />)}
        <Tag show={stage === 2} p={[0, -2.35, 0.95]} tone="emerald">Bậc 1: 1000</Tag><Tag show={stage === 2} p={[0, -1.45, 0.9]} tone="sky">Bậc 2: 100</Tag><Tag show={stage === 2} p={[0, -0.55, 0.85]} tone="amber">Bậc 3: 10</Tag><Tag show={stage === 2} p={[0, 0.35, 0.8]} tone="rose">Bậc 4: 1</Tag>
        <Tag show={stage === 2} p={[3.6, 1.5, 0.3]} tone="rose">Khoảng 90% mất đi: hô hấp toả nhiệt, chất thải</Tag>
        <Tag show={stage === 2} p={[0.3, 2.95, 0]} tone="slate">Ví dụ hiệu suất 10%; bề rộng các tầng không vẽ đúng tỉ lệ</Tag>
      </Damp>

      {/* 4. Phân giải, tuần hoàn vật chất */}
      <Damp exact s={w(3)}>
        <Meadow p={[0, -2.2, -0.2]} w={10.4} d={4.6} grass={2500} len={0.24} seed={53} />
        <Part id="sun"><SunGlow p={[-4.3, 2.9, -0.6]} target={[-3.2, -0.6, 0]} /></Part>
        <Part id="producer"><RealPlant id="oak" h={4.4} p={[-3.0, -2.2, -0.9]} /></Part>
        <Part id="decomposer"><RottenLog p={[2.5, -1.88, 0.35]} rot={[0, 0.2, 0]} len={2.9} /><RealAnimal id="mushroom" size={1.05} position={[1.6, -2.2, 1.2]} /><RealAnimal id="mushroom" size={0.72} position={[2.5, -2.2, 1.35]} rotation={[0, 1, 0.06]} /><RealAnimal id="mushroom" size={0.5} position={[3.25, -2.2, 1.25]} rotation={[0, 2, -0.08]} /><RealAnimal id="mushroom" size={0.42} position={[2.9, -1.55, 0.6]} rotation={[0.2, 0, 0]} /></Part>
        <Part id="herbivore"><RealAnimal id="rabbit" size={1.15} position={[-0.6, -2.2, 0.9]} rotation={[0, Math.PI, 0]} /></Part>
        <CurveArrow pts={[[-1.6, 0.2, 0.4], [0.4, 0.75, 0.5], [2.2, -0.75, 0.6]]} c="#8a6f3f" /><CurveArrow pts={[[1.7, -2.75, 1.0], [-0.7, -3.05, 1.0], [-2.8, -2.65, 0.6]]} c="#2f7d4f" />
        <CurveArrow pts={[[3.7, -1.0, 0.4], [4.2, 0.0, 0.4], [4.2, 1.2, 0.4]]} c="#d1553a" r={0.035} />
        <Tag show={stage === 3} p={[0.9, 1.25, 0.5]} tone="amber">Lá rụng, xác, chất thải</Tag>
        <Tag show={stage === 3} p={[-0.6, -3.3, 1.0]} tone="emerald">Chất vô cơ trả lại đất, cây hấp thụ: vật chất tuần hoàn</Tag>
        <Tag show={stage === 3} p={[3.9, 1.65, 0.4]} tone="rose">Nhiệt toả ra: năng lượng đi một chiều</Tag>
      </Damp>

      <Label id="sun" p={[-2.2, 3.3, 0.4]} anchor={[-4.1, 2.6, 0]} onlySelected />
      <Label id="producer" p={[-4.3, 1.9, 0.4]} anchor={[-4.4, 0.0, 0.2]} onlySelected />
      <Label id="herbivore" p={[-3.6, 2.6, 0.4]} anchor={[-1.95, 1.9, 0.3]} onlySelected />
      <Label id="carnivore" p={[3.9, 2.5, 0.4]} anchor={[2.0, 1.9, 0.3]} onlySelected />
      <Label id="decomposer" p={[3.6, 0.5, 0.4]} anchor={[2.4, -1.4, 1.2]} />
      <Label id="pyramid" p={[2.7, 2.2, 0.4]} anchor={[0.7, 0.4, 0.6]} onlySelected />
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
    { titleVi: 'Lưới thức ăn đồng cỏ', titleEn: 'Grassland food web', descVi: 'Cỏ nuôi châu chấu, thỏ, chuột; ếch, rắn, cáo, cú ăn các loài bậc dưới. Nhiều chuỗi đan xen thành lưới thức ăn.', descEn: 'Grass feeds grasshoppers, rabbits and mice; frogs, snakes, foxes and owls feed on lower levels.' },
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
  sceneCuts: [0, 1, 2],
};
export default def;
