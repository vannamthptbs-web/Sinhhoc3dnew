import React from 'react';
import { ModelDef, Part, Label, Tag, Arrow, Damp, Bob, kf } from '../engine';
import { RealAnimal } from '../kits/animals-real';
import { Meadow, RealPlant } from '../kits/canh-that';
import { Pond, CactusReal, Sand, RottenLog } from '../kits/sinh-thai';
import { Factory, AlgaePond } from '../kits/sinh-thai2';
import { Stump, SeedJar, PlasticBottle, Sapling } from '../kits/sinh-thai3';

/** Bài 33 Sinh 12 – Sinh thái học phục hồi và bảo tồn đa dạng sinh vật. */
import { woodTex } from '../kits/canh-that';
const parts: ModelDef['parts'] = [
  { id: 'da_dang', nameVi: 'Đa dạng sinh học', nameEn: 'Biodiversity', ipa: '/ˌbaɪəʊdaɪˈvɜːsəti/', color: '#16a34a', stages: [0], descVi: 'Đa dạng gene, loài, hệ sinh thái giữ ổn định và dịch vụ cho con người.', descEn: 'Genes, species and ecosystems.' },
  { id: 'suy_giam', nameVi: 'Suy giảm đa dạng', nameEn: 'Biodiversity loss', ipa: '/ˌbaɪəʊdaɪˈvɜːsəti ˈlɒs/', color: '#dc2626', stages: [1], descVi: 'Mất sinh cảnh, khai thác quá mức, ô nhiễm, loài xâm hại, biến đổi khí hậu.', descEn: 'Habitat loss is the leading cause.' },
  { id: 'phuc_hoi', nameVi: 'Phục hồi hệ sinh thái', nameEn: 'Ecosystem restoration', ipa: '/ˈiːkəʊsɪstəm ˌrestəˈreɪʃn/', color: '#0891b2', stages: [2], descVi: 'Bỏ tác nhân hại, tái tạo sinh cảnh, trồng loài bản địa, theo dõi lâu dài.', descEn: 'Remove harm, replant natives, monitor.' },
  { id: 'bao_ton', nameVi: 'Bảo tồn tại chỗ – chuyển chỗ', nameEn: 'In situ and ex situ conservation', ipa: '/ˌɪn ˈsɪtuː ənd ˈeks ˈsɪtuː ˌkɒnsəˈveɪʃn/', color: '#db2777', stages: [3], descVi: 'Khu bảo tồn, hành lang sinh thái; vườn thú, ngân hàng hạt giống hỗ trợ.', descEn: 'Protected areas, corridors, seed banks.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* 1. Ba cấp độ đa dạng */}
      <Damp exact s={w(0)}>
        <Part id="da_dang">
          <Meadow p={[-3.7, -1.7, 0]} w={3.2} d={2.4} grass={600} len={0.14} seed={131} /><RealAnimal id="frog" size={0.95} position={[-4.55, -1.7, 0.4]} rotation={[0, -0.8, 0]} /><RealAnimal id="frog" size={0.95} position={[-3.6, -1.7, 0.6]} rotation={[0, -1.3, 0]} tint="#c98a4a" /><RealAnimal id="frog" size={0.95} position={[-2.75, -1.7, 0.3]} rotation={[0, -1.7, 0]} tint="#7fa8c9" />
          <Meadow p={[0, -1.7, 0]} w={3.4} d={2.4} grass={600} len={0.14} seed={132} /><RealAnimal id="rabbit" size={0.95} position={[-0.95, -1.7, 0.4]} rotation={[0, Math.PI, 0]} /><RealAnimal id="fox" size={1.4} position={[0.5, -1.7, -0.3]} rotation={[0, -0.15, 0]} /><RealAnimal id="crow" size={0.65} position={[0.35, -1.7, 0.75]} rotation={[0, -0.7, 0]} /><RealAnimal id="mushroom" size={0.45} position={[1.2, -1.7, 0.6]} /><Bob amp={0.06}><RealAnimal id="butterfly" size={0.6} position={[-0.3, -0.3, 0.3]} rotation={[-0.4, 0.4, 0.2]} ground={false} /></Bob>
          <Meadow p={[2.8, -1.7, -0.35]} w={1.7} d={1.5} grass={300} len={0.2} seed={133} /><RealPlant id="oak" h={2.0} p={[2.8, -1.7, -0.4]} /><Sand p={[4.75, -1.7, -0.35]} w={1.6} d={1.4} /><CactusReal p={[4.75, -1.72, -0.4]} s={0.5} /><Pond p={[3.75, -1.95, 1.35]} w={2.3} d={1.0} />
        </Part>
        <Tag show={stage === 0} p={[-3.7, 0.2, 0]} tone="sky">Đa dạng gene: cùng loài, khác nhau</Tag><Tag show={stage === 0} p={[0, 0.65, 0]} tone="emerald">Đa dạng loài</Tag><Tag show={stage === 0} p={[3.8, 0.95, 0]} tone="amber">Đa dạng hệ sinh thái</Tag>
        <Tag show={stage === 0} p={[0, -2.75, 0.8]} tone="slate">Lợi ích: thức ăn, thuốc, thụ phấn, giữ nước, điều hoà khí hậu</Tag>
      </Damp>
      {/* 2. Suy giảm */}
      <Damp exact s={w(1)}>
        <Part id="suy_giam">
          <Meadow p={[-2.7, -2.0, -0.1]} w={5.6} d={3.6} grass={500} len={0.12} dry seed={134} />{([[-4.5, 0.4, 0.62], [-3.4, -0.7, 0.75], [-2.4, 0.7, 0.66], [-1.2, -0.3, 0.7]] as number[][]).map(([x, z, k], i) => <Stump key={i} p={[x, -2.0, z]} s={k} rot={[0, i * 1.7, 0]} />)}<RottenLog p={[-2.4, -1.72, -1.0]} rot={[0, 0.25, 0]} len={2.6} /><RealPlant id="oak" h={2.6} p={[-4.6, -2.0, -1.2]} />
          <Meadow p={[2.75, -2.0, -0.1]} w={5.4} d={3.6} grass={1000} len={0.16} seed={135} holes={[[-0.3, 0.35, 1.75, 1.05]]} /><AlgaePond p={[2.45, -1.98, 0.25]} w={3.1} d={1.8} /><RealAnimal id="fish" size={0.95} position={[1.9, -1.84, 0.35]} rotation={[1.4, 0.4, 0]} ground={false} /><RealAnimal id="fish" size={0.75} position={[3.1, -1.86, 0.1]} rotation={[1.4, 2.4, 0]} ground={false} /><Factory p={[3.9, -2.0, -1.25]} s={0.85} /><PlasticBottle p={[1.25, -1.88, 1.25]} s={0.62} rot={[0, 0.6, 1.5]} /><PlasticBottle p={[4.2, -1.88, 0.95]} s={0.62} rot={[0, -0.7, 1.5]} c="#bfe0c8" />
        </Part>
        <Tag show={stage === 1} p={[-2.7, 0.35, 0]} tone="rose">Phá rừng: mất và chia cắt nơi ở</Tag><Tag show={stage === 1} p={[1.7, 0.35, 0.3]} tone="emerald">Ô nhiễm: tảo nở hoa, cá chết</Tag><Tag show={stage === 1} p={[0, -2.95, 0.8]} tone="slate">Thêm: săn bắt quá mức, loài ngoại lai xâm hại, biến đổi khí hậu</Tag>
      </Damp>
      {/* 3. Phục hồi */}
      <Damp exact s={w(2)}>
        <Part id="phuc_hoi">
          <Meadow p={[-2.8, -2.0, -0.1]} w={5.2} d={3.8} grass={900} len={0.14} seed={136} />{([[-4.4, 0.5], [-3.3, 0.7], [-2.2, 0.55], [-3.9, -0.5], [-2.8, -0.4], [-1.6, -0.5], [-1.2, 0.7]] as [number, number][]).map(([x, z], i) => <Sapling key={i} p={[x, -2.0, z]} s={0.95} seed={i + 1} />)}
          <Meadow p={[2.8, -2.0, -0.1]} w={5.2} d={3.8} grass={1400} len={0.22} seed={137} /><RealPlant id="oak" h={4.3} p={[1.8, -2.0, -0.9]} /><RealPlant id="ash" h={3.8} p={[3.3, -2.0, -1.2]} /><RealPlant id="oak" h={3.9} p={[4.5, -2.0, -0.7]} rotY={2} /><RealPlant id="bush" h={1.0} p={[2.7, -2.0, 0.3]} /><RealAnimal id="deer" size={1.5} position={[3.6, -2.0, 0.9]} rotation={[0, Math.PI + 0.3, 0]} /><RealAnimal id="rabbit" size={0.75} position={[1.6, -2.0, 1.1]} rotation={[0, Math.PI, 0]} />
          <Arrow a={[-0.35, -0.2, 0.4]} b={[0.45, -0.2, 0.4]} c="#2f7d4f" r={0.05} />
        </Part>
        <Tag show={stage === 2} p={[-2.8, 0.15, 0]} tone="sky">Trồng cây bản địa, có cọc giữ</Tag><Tag show={stage === 2} p={[3.0, 2.75, 0]} tone="emerald">Nhiều năm sau: rừng khép tán, thú trở lại</Tag><Tag show={stage === 2} p={[0, -2.95, 0.8]} tone="amber">Khảo sát → loại bỏ nguyên nhân gây hại → trồng lại → theo dõi lâu dài</Tag>
      </Damp>
      {/* 4. Bảo tồn */}
      <Damp exact s={w(3)}>
        <Part id="bao_ton">
          <group position={[-1.7, 0.3, 0]} rotation={[0.28, 0, 0]}><Meadow p={[-2.2, -2.0, 0]} w={2.9} d={2.8} grass={650} len={0.18} seed={138} /><Meadow p={[1.8, -2.0, 0]} w={2.9} d={2.8} grass={650} len={0.18} seed={139} /><Meadow p={[-0.2, -2.02, 0]} w={2.2} d={0.85} grass={260} len={0.15} seed={140} /><RealPlant id="oak" h={2.6} p={[-2.8, -2.0, -0.5]} /><RealPlant id="ash" h={2.4} p={[-1.7, -2.0, -0.7]} /><RealPlant id="oak" h={2.5} p={[2.2, -2.0, -0.6]} rotY={2} /><RealPlant id="ash" h={2.3} p={[1.2, -2.0, -0.6]} rotY={3} /><RealPlant id="bush" h={0.6} p={[-0.6, -2.0, -0.15]} /><RealPlant id="bush" h={0.55} p={[0.3, -2.0, -0.15]} rotY={2} /><RealAnimal id="deer" size={0.95} position={[-0.2, -2.0, 0.2]} rotation={[0, 0.1, 0]} /><RealAnimal id="fox" size={0.95} position={[-2.2, -2.0, 0.7]} rotation={[0, -0.2, 0]} /></group>
          <mesh position={[3.95, -1.62, 0]} castShadow receiveShadow><boxGeometry args={[2.7, 0.12, 0.9]} /><meshStandardMaterial map={woodTex()} color="#d9bd98" roughness={0.7} /></mesh><mesh position={[3.95, -0.1, -0.1]} castShadow receiveShadow><boxGeometry args={[2.7, 0.1, 0.75]} /><meshStandardMaterial map={woodTex()} color="#d9bd98" roughness={0.7} /></mesh>
          {(['#d9a441', '#7a4a2a', '#e8dcc0'] as string[]).map((c, i) => <SeedJar key={c} p={[3.05 + i * 0.9, -1.56, 0.05]} s={0.85} c={c} kind={i === 2 ? 'long' : 'round'} />)}{(['#5b3a22', '#c9b26a', '#a3452f'] as string[]).map((c, i) => <SeedJar key={c} p={[3.05 + i * 0.9, -0.05, -0.05]} s={0.85} c={c} kind={i === 1 ? 'long' : 'round'} />)}
        </Part>
        <Tag show={stage === 3} p={[-1.8, 1.85, 0]} tone="emerald">Bảo tồn tại chỗ: giữ loài trong rừng của chúng</Tag><Tag show={stage === 3} p={[-1.85, -2.6, 0.9]} tone="sky">Hành lang nối hai khu rừng cho thú qua lại</Tag><Tag show={stage === 3} p={[3.95, 1.55, 0]} tone="rose">Bảo tồn chuyển chỗ: ngân hàng hạt giống</Tag>
      </Damp>
      <Label id="da_dang" p={[0, 1.8, 0.4]} anchor={[0.6, -0.8, 0.2]} onlySelected /><Label id="suy_giam" p={[-4.0, 1.4, 0.4]} anchor={[-3.4, -1.4, -0.4]} onlySelected /><Label id="phuc_hoi" p={[-3.8, 1.3, 0.4]} anchor={[-3.2, -1.1, 0.7]} onlySelected /><Label id="bao_ton" p={[1.5, 2.6, 0.4]} anchor={[0.3, 0.2, 0]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m33_restoration_conservation',
  titleVi: 'Sinh thái học phục hồi và bảo tồn đa dạng sinh vật',
  titleEn: 'Restoration Ecology and Biodiversity Conservation',
  source: 'SGK Sinh học 12 KNTT – Bài 33',
  parts,
  stages: [
    { titleVi: 'Đa dạng sinh học', titleEn: 'Biodiversity', descVi: 'Gene, loài, hệ sinh thái và giá trị.', descEn: 'Genes, species, ecosystems.' },
    { titleVi: 'Suy giảm đa dạng', titleEn: 'Biodiversity loss', descVi: 'Mất sinh cảnh là nguyên nhân hàng đầu.', descEn: 'Habitat loss leads the causes.' },
    { titleVi: 'Phục hồi hệ sinh thái', titleEn: 'Restoration', descVi: 'Trồng loài bản địa, tái tạo sinh cảnh.', descEn: 'Replant natives, rebuild habitat.' },
    { titleVi: 'Bảo tồn', titleEn: 'Conservation', descVi: 'Tại chỗ, hành lang sinh thái, chuyển chỗ hỗ trợ.', descEn: 'In situ, corridors, ex situ support.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
