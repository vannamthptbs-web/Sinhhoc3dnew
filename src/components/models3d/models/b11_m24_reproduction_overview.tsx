import React from 'react';
import { ModelDef, Part, Label, Tag, Arrow, Damp, kf } from '../engine';
import { RealAnimal } from '../kits/animals-real';
import { Meadow } from '../kits/canh-that';
import { FlowerReal, Sperm, Ovum, StarfishRegen } from '../kits/nang-cap';
import { HydraCut, RodBacterium } from '../kits/noi-tang-cat';
import { Bacterium24, DnaLoops24, HydraBud24 } from '../kits/c4-bai24';

import { PollenGrains25 } from '../kits/c4-bai25';
const parts: ModelDef['parts'] = [
  { id: 'mother_bacterium', nameVi: 'Vi khuẩn mẹ đang phân đôi', nameEn: 'Dividing mother bacterium', ipa: '/dɪˈvaɪdɪŋ ˈmʌðə bækˈtɪərɪəm/', color: '#0d9488', stages: [0], descVi: 'Tế bào vi khuẩn dài ra, thắt lại ở giữa rồi tách thành hai tế bào con.', descEn: 'The bacterium elongates, constricts in the middle and splits in two.' },
  { id: 'dna_copies', nameVi: 'Hai vòng DNA', nameEn: 'Two circular DNA copies', ipa: '/ˈtuː ˈsɜːkjələ ˌdiː en ˈeɪ ˈkɒpiz/', color: '#d97706', stages: [0], descVi: 'DNA vòng được nhân đôi trước, mỗi nửa tế bào nhận một vòng DNA giống hệt nhau.', descEn: 'The circular DNA is copied first; each half receives an identical copy.' },
  { id: 'binary_fission', nameVi: 'Hai tế bào con giống hệt mẹ', nameEn: 'Two identical daughter cells', ipa: '/ˈtuː aɪˈdentɪkl ˈdɔːtə selz/', color: '#14b8a6', stages: [0], descVi: 'Phân đôi tạo hai cá thể con giống hệt mẹ về di truyền, chỉ từ một cơ thể mẹ.', descEn: 'Binary fission makes two offspring identical to the single parent.' },
  { id: 'budding', nameVi: 'Nảy chồi — thuỷ tức', nameEn: 'Budding — hydra', ipa: '/ˈbʌdɪŋ ˈhaɪdrə/', color: '#db2777', stages: [1], descVi: 'Chồi mọc dính trên thân thuỷ tức, lớn lên rồi tách thành cá thể mới.', descEn: 'A bud grows attached to the hydra body, then separates as a new individual.' },
  { id: 'fragmentation', nameVi: 'Phân mảnh — sao biển tái sinh', nameEn: 'Fragmentation — starfish', ipa: '/ˌfræɡmenˈteɪʃn ˈstɑːfɪʃ/', color: '#ea580c', stages: [1], descVi: 'Cánh sao biển bị đứt tái sinh thành cơ thể hoàn chỉnh; cánh ngắn nhạt màu là phần đang mọc lại.', descEn: 'A detached starfish arm regenerates a whole body; the short pale arm is regrowing.' },
  { id: 'spore', nameVi: 'Bào tử — nấm rải bào tử', nameEn: 'Spores — mushroom', ipa: '/spɔːz ˈmʌʃruːm/', color: '#65a30d', stages: [1], descVi: 'Nấm phóng bào tử ra môi trường; bào tử phát tán và nảy mầm thành cá thể mới.', descEn: 'The mushroom releases spores that disperse and germinate into new individuals.' },
  { id: 'sperm', nameVi: 'Giao tử đực — tinh trùng', nameEn: 'Male gamete — sperm', ipa: '/ˈmeɪl ˈɡæmiːt spɜːm/', color: '#0284c7', stages: [2], descVi: 'Tinh trùng là giao tử đực đơn bội (n), bơi bằng một roi về phía trứng.', descEn: 'The sperm is a haploid male gamete (n) swimming with one flagellum.' },
  { id: 'ovum', nameVi: 'Giao tử cái — trứng', nameEn: 'Female gamete — egg', ipa: '/ˈfiːmeɪl ˈɡæmiːt ˈeɡ/', color: '#d97706', stages: [2], descVi: 'Trứng là giao tử cái đơn bội (n), lớn và chứa chất dinh dưỡng cho phôi ban đầu.', descEn: 'The egg is a large haploid female gamete (n) storing nutrients.' },
  { id: 'zygote', nameVi: 'Hợp tử', nameEn: 'Zygote', ipa: '/ˈzaɪɡəʊt/', color: '#a855f7', stages: [2], descVi: 'Hợp tử lưỡng bội (2n) là tế bào đầu tiên của cơ thể mới, phân chia thành phôi.', descEn: 'The diploid zygote (2n) is the first cell of the new organism.' },
  { id: 'fertilisation', nameVi: 'Thụ tinh', nameEn: 'Fertilisation', ipa: '/ˌfɜːtəlaɪˈzeɪʃn/', color: '#7c3aed', stages: [2], descVi: 'Thụ tinh là sự kết hợp giao tử đực (n) với giao tử cái (n), khôi phục bộ nhiễm sắc thể 2n.', descEn: 'Fertilisation fuses the two haploid gametes, restoring the diploid number.' },
  { id: 'identical_offspring', nameVi: 'Con giống hệt mẹ — vô tính', nameEn: 'Identical offspring — asexual', ipa: '/aɪˈdentɪkl ˈɒfsprɪŋ ˌeɪˈsekʃuəl/', color: '#16a34a', stages: [3], descVi: 'Sinh sản vô tính dựa trên nguyên phân nên con giống hệt mẹ, giữ tính trạng tốt nhưng ít đa dạng.', descEn: 'Asexual offspring are identical to the parent, keeping good traits but with little diversity.' },
  { id: 'diverse_offspring', nameVi: 'Con khác nhau — hữu tính', nameEn: 'Varied offspring — sexual', ipa: '/ˈveərɪd ˈɒfsprɪŋ ˈsekʃuəl/', color: '#ea580c', stages: [3], descVi: 'Giảm phân và thụ tinh tạo tổ hợp gen mới nên con khác nhau và khác bố mẹ, tăng khả năng thích nghi.', descEn: 'Meiosis and fertilisation create new gene combinations, so offspring vary.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="mother_bacterium"><RodBacterium p={[-1.75, 0.45, 0]} s={1.15} L={1.25} pinch={1} dna={2} part="cell" /></Part><Part id="dna_copies"><RodBacterium p={[-1.75, 0.45, 0]} s={1.15} L={1.25} pinch={1} dna={2} part="dna" /></Part><Arrow a={[0.45, 0.45, 0.5]} b={[1.35, 0.45, 0.5]} c="#475569" r={0.05} />
        <Part id="binary_fission"><RodBacterium p={[3.35, 1.3, 0]} s={0.98} L={0.62} rot={[0, 0, 0.12]} seed={3} /><RodBacterium p={[3.35, -0.75, 0]} s={0.98} L={0.62} rot={[0, 0, -0.1]} seed={8} /></Part>
        <Tag show={stage === 0} p={[0, -2.3, 0.6]} tone="emerald">Phân đôi: một tế bào mẹ thành hai tế bào con giống hệt mẹ</Tag>
        <Label id="mother_bacterium" p={[-3.6, 2.5, 0.7]} anchor={[-2.7, 1.0, 0.5]} /><Label id="dna_copies" p={[-3.3, -1.5, 0.7]} anchor={[-2.45, 0.4, 0.3]} /><Label id="binary_fission" p={[3.0, 2.9, 0.7]} anchor={[2.9, 1.9, 0.5]} />
      </Damp>
      <Damp exact s={w(1)}>
        <Part id="budding"><HydraCut p={[-3.4, -0.3, 0]} s={0.95} food={false} cut={false} /><HydraCut p={[-2.82, 0.22, 0.15]} s={0.36} rot={[0.1, 0, -0.95]} food={false} cut={false} stone={false} /></Part>
        <Part id="fragmentation"><StarfishRegen p={[-0.75, 0.75, 0.1]} s={2.0} rot={[-0.25, 0, 0.3]} regen={false} /><StarfishRegen p={[0.95, -0.95, 0.4]} s={1.9} rot={[-0.25, 0, 0]} /></Part>
        <Part id="spore"><Meadow p={[3.75, -1.75, 0]} w={2.5} d={1.9} grass={420} len={0.13} /><RealAnimal id="mushroom" size={2.3} position={[3.75, -1.72, 0]} /><PollenGrains25 p={[3.75, -0.05, 0.4]} n={120} spread={[1.1, 0.6, 0.5]} r={0.022} c1="#f1e6cf" c2="#b99a6a" /><PollenGrains25 p={[4.4, 1.35, 0.3]} n={60} spread={[1.0, 0.7, 0.5]} r={0.018} seed={9} c1="#f1e6cf" c2="#b99a6a" /></Part>
        <Tag show={stage === 1} p={[0.95, -2.2, 0.6]} tone="amber">Một cánh mọc lại bốn cánh còn thiếu</Tag>
        <Label id="budding" p={[-3.95, 2.6, 0.7]} anchor={[-2.5, -0.2, 0.55]} /><Label id="fragmentation" p={[-0.4, 2.7, 0.7]} anchor={[-0.6, 1.4, 0.4]} /><Label id="spore" p={[3.75, 2.75, 0.7]} anchor={[4.1, 1.2, 0.4]} />
      </Damp>
      <Damp exact s={w(2)}>
        <Part id="sperm"><Sperm p={[-2.6, 0.45, 0.15]} s={0.82} /><Sperm p={[-3.0, 1.65, -0.25]} s={0.66} rot={[0, 0, -0.28]} /><Sperm p={[-2.95, -0.75, -0.2]} s={0.68} rot={[0, 0, 0.3]} /></Part>
        <Part id="ovum"><Ovum p={[0.1, 0.45, 0]} s={1.05} /></Part><Part id="fertilisation"><Arrow a={[1.65, 0.45, 0.5]} b={[2.25, 0.45, 0.5]} c="#475569" r={0.05} /></Part><Part id="zygote"><Ovum p={[3.8, 0.45, 0]} s={1.05} zygote /></Part>
        <Tag show={stage === 2} p={[-3.3, -1.75, 0.7]} tone="sky">n</Tag><Tag show={stage === 2} p={[0.1, -1.75, 0.7]} tone="amber">n</Tag><Tag show={stage === 2} p={[3.8, -1.75, 0.7]} tone="rose">2n: nhân đực và nhân cái hợp lại</Tag>
        <Label id="sperm" p={[-3.7, 2.8, 0.7]} anchor={[-2.6, 0.7, 0.4]} /><Label id="ovum" p={[0.1, 2.8, 0.7]} anchor={[0.1, 1.4, 0.5]} /><Label id="zygote" p={[3.8, 2.8, 0.7]} anchor={[3.8, 1.4, 0.5]} /><Label id="fertilisation" p={[1.95, -2.5, 0.7]} anchor={[1.95, 0.4, 0.5]} onlySelected />
      </Damp>
      <Damp exact s={w(3)}>
        <Part id="identical_offspring"><Meadow p={[-2.55, -1.55, 0]} w={4.4} d={2.2} grass={620} len={0.16} />{[-3.8, -2.55, -1.3].map((x, i) => <FlowerReal key={x} p={[x, -0.3, 0.1 * (i % 2)]} s={0.98} petalC="#e8649a" />)}</Part>
        <Part id="diverse_offspring"><Meadow p={[2.55, -1.55, 0]} w={4.4} d={2.2} grass={620} len={0.16} /><FlowerReal p={[1.3, -0.72, 0]} s={0.72} petalC="#f0bf2e" /><FlowerReal p={[2.55, -0.05, 0.1]} s={1.18} petalC="#c33a3f" /><FlowerReal p={[3.8, -0.5, 0]} s={0.88} petalC="#fbfbf6" /></Part>
        <Tag show={stage === 3} p={[-2.55, -2.45, 0.6]} tone="emerald">Vô tính: các cây con giống hệt cây mẹ</Tag><Tag show={stage === 3} p={[2.55, -2.45, 0.6]} tone="amber">Hữu tính: mỗi cây con một khác</Tag>
        <Label id="identical_offspring" p={[-2.55, 2.75, 0.7]} anchor={[-2.55, 1.3, 0.4]} /><Label id="diverse_offspring" p={[2.55, 2.9, 0.7]} anchor={[2.55, 1.7, 0.4]} />
      </Damp>
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m24_reproduction_overview',
  titleVi: 'Khái quát sinh sản – vô tính và hữu tính',
  titleEn: 'Overview of Reproduction – Asexual and Sexual',
  source: 'SGK Sinh học 11 KNTT – Bài 24',
  parts,
  stages: [
    { titleVi: 'Sinh sản vô tính: phân đôi', titleEn: 'Asexual reproduction: binary fission', descVi: 'Vi khuẩn nhân đôi DNA vòng, thắt lại ở giữa và tách thành hai tế bào con giống hệt mẹ, chỉ từ một cơ thể mẹ.', descEn: 'The bacterium copies its circular DNA, constricts and splits into two identical cells.' },
    { titleVi: 'Nảy chồi, phân mảnh, bào tử', titleEn: 'Budding, fragmentation and spores', descVi: 'Thuỷ tức nảy chồi dính trên thân mẹ, sao biển tái sinh từ mảnh cơ thể, nấm rải bào tử — đều không có kết hợp giao tử.', descEn: 'Hydra buds, starfish fragments regenerate and mushrooms release spores, all without gamete fusion.' },
    { titleVi: 'Sinh sản hữu tính: thụ tinh', titleEn: 'Sexual reproduction: fertilisation', descVi: 'Giảm phân tạo giao tử đơn bội: tinh trùng (n) kết hợp với trứng (n) thành hợp tử lưỡng bội (2n).', descEn: 'Meiosis forms haploid gametes: sperm (n) fuses with egg (n) to form a diploid zygote (2n).' },
    { titleVi: 'So sánh hai hình thức', titleEn: 'Comparing the two forms', descVi: 'Vô tính cho con giống hệt mẹ, giữ tính trạng tốt nhưng ít đa dạng; hữu tính cho con khác nhau, tăng thích nghi và tiến hoá.', descEn: 'Asexual offspring are identical to the parent; sexual offspring vary, aiding adaptation.' },
  ],
  Scene,
  camera: [0, 0.25, 10.2],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
};
export default def;
