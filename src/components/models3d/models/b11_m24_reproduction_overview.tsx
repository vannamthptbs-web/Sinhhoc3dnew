import React from 'react';
import { ModelDef, Part, Label, Tube, Flow, Tag, Arrow, Damp, kf } from '../engine';
import { BacteriumReal, MushroomReal } from '../kits/c1a';
import { CellCut, SpermReal, OvumReal, Granules, StrawberryRunner } from '../kits/c4';
import { PlantReal, SoilBlock } from '../kits/plant';

const parts: ModelDef['parts'] = [
  { id: 'binary_fission', nameVi: 'Phân đôi', nameEn: 'Binary fission', ipa: '/ˈbaɪnəri ˈfɪʃn/', color: '#0d9488', stages: [0], descVi: 'Cơ thể mẹ phân chia thành hai cá thể con giống hệt mẹ, gặp ở vi khuẩn và sinh vật đơn bào.', descEn: 'One parent divides into two identical offspring, as in bacteria.' },
  { id: 'parent_cell', nameVi: 'Cơ thể mẹ (một)', nameEn: 'Single parent', ipa: '/ˈsɪŋɡl ˈpeərənt/', color: '#14b8a6', stages: [0, 1], descVi: 'Sinh sản vô tính chỉ cần một cơ thể mẹ, không có sự kết hợp giao tử.', descEn: 'Asexual reproduction needs only one parent, with no gamete fusion.' },
  { id: 'budding', nameVi: 'Nảy chồi', nameEn: 'Budding', ipa: '/ˈbʌdɪŋ/', color: '#db2777', stages: [1], descVi: 'Chồi mọc trên cơ thể mẹ, lớn lên tách thành cá thể mới, ví dụ thuỷ tức.', descEn: 'A bud grows on the parent and separates as a new individual.' },
  { id: 'fragmentation', nameVi: 'Phân mảnh', nameEn: 'Fragmentation', ipa: '/ˌfræɡmenˈteɪʃn/', color: '#f59e0b', stages: [1], descVi: 'Mảnh cơ thể mẹ tái sinh thành cơ thể hoàn chỉnh, ví dụ sao biển.', descEn: 'Fragments of the parent regenerate into whole organisms.' },
  { id: 'spore', nameVi: 'Bào tử', nameEn: 'Spore', ipa: '/spɔː/', color: '#65a30d', stages: [1], descVi: 'Bào tử phát tán và nảy mầm thành cá thể mới ở nấm, rêu, dương xỉ.', descEn: 'Spores disperse and germinate into new individuals.' },
  { id: 'gamete', nameVi: 'Giao tử đực và cái', nameEn: 'Male and female gametes', ipa: '/ˈɡæmiːt/', color: '#0284c7', stages: [2], descVi: 'Giao tử đơn bội (n) tạo ra nhờ giảm phân, mang một nửa bộ nhiễm sắc thể của loài.', descEn: 'Haploid gametes formed by meiosis carry half the chromosome set.' },
  { id: 'fertilisation', nameVi: 'Thụ tinh', nameEn: 'Fertilisation', ipa: '/ˌfɜːtəlaɪˈzeɪʃn/', color: '#7c3aed', stages: [2], descVi: 'Giao tử đực kết hợp giao tử cái thành hợp tử, khôi phục bộ nhiễm sắc thể 2n.', descEn: 'Male and female gametes fuse, restoring the diploid number.' },
  { id: 'zygote', nameVi: 'Hợp tử', nameEn: 'Zygote', ipa: '/ˈzaɪɡəʊt/', color: '#a855f7', stages: [2, 3], descVi: 'Tế bào đầu tiên của cơ thể mới, phân chia thành phôi rồi thành cá thể hoàn chỉnh.', descEn: 'The first cell of the new organism, dividing into an embryo.' },
  { id: 'diversity', nameVi: 'Đa dạng di truyền', nameEn: 'Genetic diversity', ipa: '/dʒəˈnetɪk daɪˈvɜːsəti/', color: '#ea580c', stages: [3], descVi: 'Giảm phân và thụ tinh tạo tổ hợp gen mới, con khác bố mẹ, tăng khả năng thích nghi.', descEn: 'Meiosis and fertilisation create new gene combinations in offspring.' },
  { id: 'identical', nameVi: 'Con giống hệt mẹ', nameEn: 'Identical offspring', ipa: '/aɪˈdentɪkl ˈɒfsprɪŋ/', color: '#16a34a', stages: [3], descVi: 'Sinh sản vô tính dựa trên nguyên phân nên con giống mẹ, giữ tính trạng tốt nhưng ít đa dạng.', descEn: 'Asexual offspring are identical to the parent, with little diversity.' },
];

const Scene: ModelDef['Scene'] = ({ t }) => {
  const w = (i: number) => kf(t, [0,1,2,3].map(k => k === i ? 1 : 0));
  return (<group>
    <Damp exact s={w(0)}>
      <Part id="parent_cell"><BacteriumReal p={[-2.4, .9, 0]} s={1.5} /></Part>
      <Arrow a={[-.9, .9, .4]} b={[.2, .9, .4]} c="#0d9488" r={.06} />
      <Part id="binary_fission">
        <BacteriumReal p={[1.7, 1.55, 0]} s={1.15} seed={8} />
        <BacteriumReal p={[1.7, .25, 0]} s={1.15} seed={9} />
      </Part>
      <Tag p={[0, -1.15, .6]} tone="emerald">1 mẹ → 2 con giống hệt</Tag>
      <Label id="parent_cell" p={[-2.6, 2.7, .7]} anchor={[-2.4, 1.2, .4]} />
      <Label id="binary_fission" p={[2.4, 2.9, .7]} anchor={[1.8, 1.7, .4]} />
    </Damp>
    <Damp exact s={w(1)}>
      <SoilBlock p={[0, -2.75, -.3]} w={8.8} h={1.5} d={1.1} grains={320} />
      <Part id="budding"><StrawberryRunner p={[-2.5, -.5, 0]} s={1.05} /></Part>
      <Part id="spore">
        <MushroomReal p={[2.3, -1.15, 0]} s={1.5} />
        <Granules p={[2.3, .35, .5]} n={90} spread={[1.1, .7, .35]} r={.045} c1="#fef3c7" c2="#d97706" seed={5} />
        <Flow path={[[2.3, .2, .6], [3.1, 1.2, .7], [3.7, 2.1, .7]]} n={14} r={.04} c="#f59e0b" />
      </Part>
      <Part id="fragmentation"><PlantReal p={[.1, -1.7, .2]} s={.75} soil={false} leaves={5} seed={31} /></Part>
      <Label id="budding" p={[-3.2, 2.2, .7]} anchor={[-2.6, .2, .5]} />
      <Label id="fragmentation" p={[.1, 2.6, .7]} anchor={[.1, -.6, .5]} onlySelected />
      <Label id="spore" p={[3.1, 2.9, .7]} anchor={[2.5, .8, .6]} />
    </Damp>
    <Damp exact s={w(2)}>
      <Part id="gamete">
        <OvumReal p={[1.6, .4, 0]} s={1.35} />
        <SpermReal p={[-2.9, 1.5, .4]} s={.9} rot={[0, 0, -.35]} />
        <SpermReal p={[-3.1, .2, .4]} s={.8} rot={[0, 0, .15]} />
        <SpermReal p={[-2.7, -1.1, .4]} s={.85} rot={[0, 0, .5]} />
      </Part>
      <Flow path={[[-1.2, .4, .7], [-.2, .45, .8], [.7, .45, .8]]} n={10} r={.05} c="#38bdf8" />
      <Part id="fertilisation"><CellCut p={[3.35, -1.55, .2]} s={.85} /></Part>
      <Tag p={[1.6, 2.35, .7]} tone="rose">n + n → 2n</Tag>
      <Label id="gamete" p={[-2.9, 2.8, .7]} anchor={[-2.8, 1.5, .5]} />
      <Label id="fertilisation" p={[3.3, -.1, .7]} anchor={[3.3, -1.3, .6]} />
      <Label id="zygote" p={[1.8, -2.6, .7]} anchor={[2.9, -1.8, .6]} onlySelected />
    </Damp>
    <Damp exact s={w(3)}>
      <Part id="identical">
        <PlantReal p={[-3, -1.8, 0]} s={.8} soil={false} leaves={6} seed={41} />
        <PlantReal p={[-1.55, -1.8, 0]} s={.8} soil={false} leaves={6} seed={41} />
      </Part>
      <Part id="diversity">
        <PlantReal p={[1.3, -1.8, 0]} s={.95} soil={false} leaves={8} seed={42} />
        <PlantReal p={[2.9, -1.9, 0]} s={.62} soil={false} leaves={4} seed={43} />
      </Part>
      <SoilBlock p={[0, -2.8, -.3]} w={8.8} h={1.4} d={1.1} grains={300} />
      <Tag p={[-2.3, 1.7, .7]} tone="emerald">vô tính: giống hệt mẹ</Tag>
      <Tag p={[2.1, 1.7, .7]} tone="amber">hữu tính: đa dạng</Tag>
      <Label id="identical" p={[-2.3, 2.7, .7]} anchor={[-2.3, -.6, .5]} />
      <Label id="diversity" p={[2.1, 2.7, .7]} anchor={[2.1, -.5, .5]} />
    </Damp>
  </group>);
};

const def: ModelDef = {
  id: 'b11_m24_reproduction_overview',
  titleVi: 'Khái quát sinh sản – vô tính và hữu tính',
  titleEn: 'Overview of Reproduction – Asexual and Sexual',
  source: 'SGK Sinh học 11 KNTT – Bài 24',
  parts,
  stages: [
    { titleVi: 'Sinh sản vô tính: phân đôi', titleEn: 'Asexual reproduction: binary fission', descVi: 'Một cơ thể mẹ nguyên phân tạo hai cá thể con giống hệt mẹ, nhanh và không cần bạn tình.', descEn: 'One parent divides by mitosis into two identical offspring.' },
    { titleVi: 'Nảy chồi, phân mảnh, bào tử', titleEn: 'Budding, fragmentation and spores', descVi: 'Thuỷ tức nảy chồi, sao biển phân mảnh tái sinh, nấm phóng bào tử — đều từ một cơ thể mẹ.', descEn: 'Budding, fragmentation and spores all come from a single parent.' },
    { titleVi: 'Sinh sản hữu tính: thụ tinh', titleEn: 'Sexual reproduction: fertilisation', descVi: 'Giảm phân tạo giao tử n, thụ tinh kết hợp giao tử đực và cái thành hợp tử 2n.', descEn: 'Meiosis forms haploid gametes; fertilisation restores the diploid zygote.' },
    { titleVi: 'So sánh hai hình thức', titleEn: 'Comparing the two forms', descVi: 'Vô tính giữ tính trạng tốt nhưng ít đa dạng; hữu tính tạo đa dạng di truyền, tăng thích nghi và tiến hoá.', descEn: 'Asexual keeps traits but lacks diversity; sexual creates variation for adaptation.' },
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
