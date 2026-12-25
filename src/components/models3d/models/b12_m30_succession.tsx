import React from 'react';
import { ModelDef, Part, Label, Tag, Damp, Bob, kf } from '../engine';
import { RealAnimal } from '../kits/animals-real';
import { Meadow, RealPlant } from '../kits/canh-that';
import { Rock, Daisies } from '../kits/sinh-thai';

/** Bài 30 Sinh 12 – Diễn thế: cùng một cảnh biến đổi liên tục đá trần → rừng đỉnh cực. */
const parts: ModelDef['parts'] = [
  { id: 'tien_phong', nameVi: 'Quần xã tiên phong (địa y, rêu)', nameEn: 'Pioneer community', ipa: '/ˌpaɪəˈnɪə kəˈmjuːnəti/', color: '#84cc16', stages: [0, 1], descVi: 'Địa y, rêu chiếm đá trần, phong hoá đá, tích luỹ chất hữu cơ tạo đất ban đầu.', descEn: 'Lichens and mosses colonise bare rock and start soil.' },
  { id: 'co_cay_bui', nameVi: 'Cỏ và cây bụi', nameEn: 'Grasses and shrubs', ipa: '/ɡrɑːsɪz ənd ʃrʌbz/', color: '#22c55e', stages: [1, 2], descVi: 'Đất dày, giàu mùn dần; cỏ, cây bụi thay thế, động vật nhỏ xuất hiện.', descEn: 'Soil deepens as grasses and shrubs replace pioneers.' },
  { id: 'rung_tre', nameVi: 'Rừng trẻ – cạnh tranh ánh sáng', nameEn: 'Young forest', ipa: '/jʌŋ ˈfɒrɪst/', color: '#15803d', stages: [2, 3], descVi: 'Cây gỗ che bóng làm cây ưa sáng giảm; cạnh tranh thúc đẩy thay thế loài.', descEn: 'Trees shade out light-loving plants.' },
  { id: 'dinh_cuc', nameVi: 'Quần xã đỉnh cực', nameEn: 'Climax community', ipa: '/ˈklaɪmæks kəˈmjuːnəti/', color: '#db2777', stages: [3], descVi: 'Đa dạng, cấu trúc phức tạp, sinh khối lớn, tương đối ổn định với khí hậu.', descEn: 'Diverse, complex and relatively stable.' },
];

/** Nền đá gốc giữ nguyên qua cả bốn giai đoạn để thấy cùng một chỗ biến đổi theo thời gian */
const Bed: React.FC<{ moss?: boolean; low?: boolean }> = ({ moss, low }) => (
  <group>{([[-3.3, 0.2, 1.25, 1], [-1.2, 0.5, 1.05, 2], [0.9, 0.1, 1.3, 3], [3.0, 0.45, 1.1, 4], [-2.2, -0.9, 1.1, 5], [2.0, -0.9, 1.2, 6], [0, -1.0, 1.0, 7]] as number[][]).map(([x, z, s, k], i) => <Rock key={i} p={[x, (low ? -3.1 : -2.75) + (i % 2) * 0.1, z]} s={s} seed={k} moss={moss} rot={[0, k, 0]} />)}</group>
);
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="tien_phong"><Bed moss /></Part>
        <Tag show={stage === 0} p={[0, 0.6, 0]} tone="amber">Đá trần: địa y, rêu đến trước tiên</Tag>
        <Tag show={stage === 0} p={[0, 0.0, 0]} tone="slate">Chúng làm mủn đá, tích mùn, tạo lớp đất mỏng</Tag>
      </Damp>
      <Damp exact s={w(1)}>
        <Part id="tien_phong"><Bed moss low /></Part>
        <Part id="co_cay_bui">
          <Meadow p={[0, -2.42, -0.2]} w={9.6} d={4.0} grass={2100} len={0.3} seed={61} />
          <RealPlant id="bush" h={1.2} p={[-2.7, -2.42, -0.4]} /><RealPlant id="bush" h={0.95} p={[2.5, -2.42, -0.7]} rotY={2} /><RealPlant id="bush" h={0.75} p={[0.4, -2.42, 0.4]} rotY={4} />
          <Daisies p={[-0.8, -2.4, 0.9]} at={[[-0.6, 0], [0, 0.2], [0.5, -0.1], [1.9, 0.1], [2.4, -0.2]]} h={0.45} r={0.13} c="#f5d24c" />
          <RealAnimal id="grasshopper" size={0.85} position={[1.7, -2.3, 1.1]} rotation={[0, 0.3, 0]} /><Bob amp={0.06}><RealAnimal id="butterfly" size={0.6} position={[-0.7, -1.2, 1.0]} rotation={[-0.4, 0.4, 0.2]} ground={false} /></Bob>
        </Part>
        <Tag show={stage === 1} p={[0, 0.75, 0]} tone="emerald">Đất dày dần, giàu mùn: cỏ rồi cây bụi mọc lên</Tag>
        <Tag show={stage === 1} p={[1.9, -2.95, 0.9]} tone="slate">Côn trùng, động vật nhỏ kéo đến</Tag>
      </Damp>
      <Damp exact s={w(2)}>
        <Part id="co_cay_bui"><Meadow p={[0, -2.42, -0.2]} w={10} d={4.6} grass={2600} len={0.26} seed={62} /><RealPlant id="bush" h={1.25} p={[0.6, -2.42, 0.5]} /><RealPlant id="bush" h={1.0} p={[-3.6, -2.42, 0.5]} rotY={3} /></Part>
        <Part id="rung_tre">
          <RealPlant id="ash" h={3.3} p={[-3.4, -2.42, -0.9]} /><RealPlant id="ash" h={2.7} p={[-1.6, -2.42, -0.5]} rotY={2} /><RealPlant id="pine" h={3.0} p={[0.3, -2.42, -1.2]} /><RealPlant id="ash" h={3.1} p={[2.0, -2.42, -0.8]} rotY={4} /><RealPlant id="pine" h={2.6} p={[3.7, -2.42, -0.6]} rotY={1} />
        </Part>
        <RealAnimal id="rabbit" size={1.0} position={[-0.7, -2.42, 1.1]} rotation={[0, Math.PI, 0]} /><RealAnimal id="finch" size={0.7} position={[2.7, -2.38, 1.0]} rotation={[0, -0.6, 0]} />
        <Tag show={stage === 2} p={[0, 1.7, 0]} tone="sky">Cây gỗ ưa sáng vươn cao, che bóng cỏ và cây bụi</Tag>
        <Tag show={stage === 2} p={[0, -3.05, 0.9]} tone="slate">Cạnh tranh ánh sáng làm loài này thay loài kia</Tag>
      </Damp>
      <Damp exact s={w(3)}>
        <Part id="dinh_cuc">
          <Meadow p={[0, -2.5, -0.2]} w={11} d={5.4} grass={2900} len={0.24} seed={63} />
          <RealPlant id="oak" h={5.8} p={[-3.5, -2.5, -1.1]} /><RealPlant id="oak" h={5.2} p={[0.1, -2.5, -1.7]} rotY={2} /><RealPlant id="oak" h={5.5} p={[3.6, -2.5, -1.3]} rotY={4} /><RealPlant id="ash" h={3.2} p={[-1.7, -2.5, -0.4]} rotY={1} /><RealPlant id="bush" h={1.2} p={[1.8, -2.5, 0.1]} /><RealPlant id="bush" h={0.95} p={[-4.6, -2.5, 0.7]} rotY={2} />
          <RealAnimal id="fox" size={1.8} position={[0.4, -2.5, 1.0]} rotation={[0, Math.PI - 0.15, 0]} /><RealAnimal id="deer" size={1.9} position={[3.0, -2.5, 0.8]} rotation={[0, Math.PI + 0.35, 0]} /><RealAnimal id="crow" size={0.65} position={[-2.0, -2.47, 1.2]} rotation={[0, -0.5, 0]} /><RealAnimal id="mushroom" size={0.5} position={[-3.3, -2.48, 0.9]} /><RealAnimal id="mushroom" size={0.34} position={[-2.95, -2.48, 1.05]} />
        </Part>
        <Part id="rung_tre"><RealPlant id="ash" h={3.0} p={[1.8, -2.5, -0.9]} rotY={5} /></Part>
        <Tag show={stage === 3} p={[0, 3.35, 0]} tone="rose">Quần xã đỉnh cực: nhiều loài, nhiều tầng, tương đối ổn định</Tag>
        <Tag show={stage === 3} p={[0, -3.15, 0.9]} tone="slate">Từ đá trần đến rừng thường mất hàng trăm năm</Tag>
      </Damp>
      <Label id="tien_phong" p={[-3.9, -0.4, 0.4]} anchor={[-3.0, -1.7, 0.7]} onlySelected />
      <Label id="co_cay_bui" p={[3.8, -0.4, 0.4]} anchor={[2.5, -1.7, -0.4]} onlySelected />
      <Label id="rung_tre" p={[-3.9, 1.5, 0.4]} anchor={[-3.2, -0.2, -0.6]} onlySelected />
      <Label id="dinh_cuc" p={[2.0, 2.7, 0.4]} anchor={[3.2, 1.6, -0.6]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m30_succession',
  titleVi: 'Diễn thế sinh thái',
  titleEn: 'Ecological Succession',
  source: 'SGK Sinh học 12 KNTT – Bài 30',
  parts,
  stages: [
    { titleVi: 'Đá trần – tiên phong', titleEn: 'Bare rock pioneers', descVi: 'Địa y, rêu chiếm đá trần, bắt đầu tạo đất.', descEn: 'Lichens and mosses start soil formation.' },
    { titleVi: 'Cỏ và cây bụi', titleEn: 'Grasses and shrubs', descVi: 'Đất dày, giàu mùn; cỏ, cây bụi, động vật nhỏ xuất hiện.', descEn: 'Soil deepens and diversity rises.' },
    { titleVi: 'Rừng trẻ', titleEn: 'Young forest', descVi: 'Cây gỗ che bóng, cạnh tranh thúc đẩy thay thế loài.', descEn: 'Trees replace light-loving plants.' },
    { titleVi: 'Quần xã đỉnh cực', titleEn: 'Climax community', descVi: 'Đa dạng, phức tạp, tương đối ổn định với khí hậu.', descEn: 'A diverse, stable climax community.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4,
  sceneCuts: [0, 1, 2],
};
export default def;
