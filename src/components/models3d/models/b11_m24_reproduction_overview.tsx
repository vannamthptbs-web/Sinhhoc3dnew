import React from 'react';
import { ModelDef, Part, Label, Flow, Tag, Arrow, Damp, kf } from '../engine';
import { HydraReal, MushroomReal } from '../kits/c1a';
import { Granules } from '../kits/c4';
import { FlowerReal } from '../kits/plant';
import {
  Bacterium24, DnaLoops24, HydraBud24, StarfishRegen24,
  Sperm24, Ovum24, Zygote24, SoilMound24,
} from '../kits/c4-bai24';

/* Mỗi bộ phận thuộc đúng MỘT giai đoạn (stages một phần tử) để nhãn
   không in sang giai đoạn khác. Mỗi giai đoạn tối đa 3 nhãn hiện,
   nhãn phụ để onlySelected. */
const parts: ModelDef['parts'] = [
  { id: 'mother_bacterium', nameVi: 'Vi khuẩn mẹ đang phân đôi', nameEn: 'Dividing mother bacterium', ipa: '/bækˈtɪəriəm/', color: '#0d9488', stages: [0], descVi: 'Tế bào vi khuẩn dài ra, thắt lại ở giữa rồi tách thành hai tế bào con.', descEn: 'The bacterium elongates, constricts in the middle and splits in two.' },
  { id: 'dna_copies', nameVi: 'Hai vòng DNA', nameEn: 'Two circular DNA copies', ipa: '/ˈsɜːkjələ diː en eɪ/', color: '#d97706', stages: [0], descVi: 'DNA vòng được nhân đôi trước, mỗi nửa tế bào nhận một vòng DNA giống hệt nhau.', descEn: 'The circular DNA is copied first; each half receives an identical copy.' },
  { id: 'binary_fission', nameVi: 'Hai tế bào con giống hệt mẹ', nameEn: 'Two identical daughter cells', ipa: '/ˈbaɪnəri ˈfɪʃn/', color: '#14b8a6', stages: [0], descVi: 'Phân đôi tạo hai cá thể con giống hệt mẹ về di truyền, chỉ từ một cơ thể mẹ.', descEn: 'Binary fission makes two offspring identical to the single parent.' },
  { id: 'budding', nameVi: 'Nảy chồi — thuỷ tức', nameEn: 'Budding — hydra', ipa: '/ˈbʌdɪŋ/', color: '#db2777', stages: [1], descVi: 'Chồi mọc dính trên thân thuỷ tức, lớn lên rồi tách thành cá thể mới.', descEn: 'A bud grows attached to the hydra body, then separates as a new individual.' },
  { id: 'fragmentation', nameVi: 'Phân mảnh — sao biển tái sinh', nameEn: 'Fragmentation — starfish', ipa: '/ˌfræɡmenˈteɪʃn/', color: '#ea580c', stages: [1], descVi: 'Cánh sao biển bị đứt tái sinh thành cơ thể hoàn chỉnh; cánh ngắn nhạt màu là phần đang mọc lại.', descEn: 'A detached starfish arm regenerates a whole body; the short pale arm is regrowing.' },
  { id: 'spore', nameVi: 'Bào tử — nấm rải bào tử', nameEn: 'Spores — mushroom', ipa: '/spɔː/', color: '#65a30d', stages: [1], descVi: 'Nấm phóng bào tử ra môi trường; bào tử phát tán và nảy mầm thành cá thể mới.', descEn: 'The mushroom releases spores that disperse and germinate into new individuals.' },
  { id: 'sperm', nameVi: 'Giao tử đực — tinh trùng', nameEn: 'Male gamete — sperm', ipa: '/spɜːm/', color: '#0284c7', stages: [2], descVi: 'Tinh trùng là giao tử đực đơn bội (n), bơi bằng một roi về phía trứng.', descEn: 'The sperm is a haploid male gamete (n) swimming with one flagellum.' },
  { id: 'ovum', nameVi: 'Giao tử cái — trứng', nameEn: 'Female gamete — egg', ipa: '/eɡ/', color: '#d97706', stages: [2], descVi: 'Trứng là giao tử cái đơn bội (n), lớn và chứa chất dinh dưỡng cho phôi ban đầu.', descEn: 'The egg is a large haploid female gamete (n) storing nutrients.' },
  { id: 'zygote', nameVi: 'Hợp tử', nameEn: 'Zygote', ipa: '/ˈzaɪɡəʊt/', color: '#a855f7', stages: [2], descVi: 'Hợp tử lưỡng bội (2n) là tế bào đầu tiên của cơ thể mới, phân chia thành phôi.', descEn: 'The diploid zygote (2n) is the first cell of the new organism.' },
  { id: 'fertilisation', nameVi: 'Thụ tinh', nameEn: 'Fertilisation', ipa: '/ˌfɜːtəlaɪˈzeɪʃn/', color: '#7c3aed', stages: [2], descVi: 'Thụ tinh là sự kết hợp giao tử đực (n) với giao tử cái (n), khôi phục bộ nhiễm sắc thể 2n.', descEn: 'Fertilisation fuses the two haploid gametes, restoring the diploid number.' },
  { id: 'identical_offspring', nameVi: 'Con giống hệt mẹ — vô tính', nameEn: 'Identical offspring — asexual', ipa: '/aɪˈdentɪkl ˈɒfsprɪŋ/', color: '#16a34a', stages: [3], descVi: 'Sinh sản vô tính dựa trên nguyên phân nên con giống hệt mẹ, giữ tính trạng tốt nhưng ít đa dạng.', descEn: 'Asexual offspring are identical to the parent, keeping good traits but with little diversity.' },
  { id: 'diverse_offspring', nameVi: 'Con khác nhau — hữu tính', nameEn: 'Varied offspring — sexual', ipa: '/ˈveərid ˈɒfsprɪŋ/', color: '#ea580c', stages: [3], descVi: 'Giảm phân và thụ tinh tạo tổ hợp gen mới nên con khác nhau và khác bố mẹ, tăng khả năng thích nghi.', descEn: 'Meiosis and fertilisation create new gene combinations, so offspring vary.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* GĐ1 — Phân đôi ở vi khuẩn: mẹ thắt giữa, 1 roi, 2 vòng DNA → 2 con */}
      <Damp exact s={w(0)}>
        <Part id="mother_bacterium">
          <Bacterium24 p={[-1.35, 0.65, 0]} s={0.92} dividing showDna={false} />
        </Part>
        <Part id="dna_copies">
          <DnaLoops24 p={[-1.35, 0.65, 0]} s={0.92} dividing />
        </Part>
        <Arrow a={[0.4, 0.65, 0.55]} b={[1.42, 0.65, 0.55]} c="#0d9488" r={0.055} />
        <Part id="binary_fission">
          <Bacterium24 p={[2.6, 1.42, 0]} s={0.78} rot={[0, 0, 0.16]} dividing={false} seed={31} />
          <Bacterium24 p={[2.6, -0.72, 0]} s={0.78} rot={[0, 0, -0.13]} dividing={false} seed={37} />
        </Part>
        <Tag show={stage === 0} p={[0.1, -2.35, 0.6]} tone="emerald">1 mẹ → 2 con giống hệt mẹ</Tag>
        <Label id="mother_bacterium" p={[-3.35, 2.6, 0.7]} anchor={[-2.35, 1.2, 0.5]} />
        <Label id="dna_copies" p={[-3.1, -1.7, 0.7]} anchor={[-2.14, 0.4, 0.55]} />
        <Label id="binary_fission" p={[2.75, 2.85, 0.7]} anchor={[2.6, 1.95, 0.5]} />
      </Damp>

      {/* GĐ2 — Nảy chồi (thuỷ tức), phân mảnh (sao biển), bào tử (nấm) */}
      <Damp exact s={w(1)}>
        <Part id="budding">
          <HydraReal p={[-3.05, -0.45, 0]} s={0.78} />
          <HydraBud24 p={[-3.05, -0.45, 0]} s={0.78} />
        </Part>
        <Part id="fragmentation">
          <StarfishRegen24 p={[0.05, 0.3, 0]} s={1.0} />
        </Part>
        <Part id="spore">
          <SoilMound24 p={[3.1, -2.2, -0.15]} w={2.1} seed={391} />
          <MushroomReal p={[3.1, -1.0, 0]} s={1.05} />
          <Granules p={[3.1, 0.35, 0.45]} n={110} spread={[1.05, 0.75, 0.3]} r={0.045} c1="#fef3c7" c2="#d97706" seed={5} />
          <Flow path={[[2.75, -0.05, 0.6], [2.05, 0.75, 0.7], [1.55, 1.65, 0.7]]} n={10} r={0.04} c="#f59e0b" />
          <Flow path={[[3.45, -0.05, 0.6], [4.05, 0.8, 0.7], [4.45, 1.7, 0.7]]} n={10} r={0.04} c="#f59e0b" />
          <Flow path={[[3.1, 0.05, 0.65], [3.15, 1.0, 0.75], [3.2, 1.95, 0.75]]} n={8} r={0.04} c="#fbbf24" />
        </Part>
        <Label id="budding" p={[-3.85, 2.5, 0.7]} anchor={[-2.2, -0.3, 0.55]} />
        <Label id="fragmentation" p={[0.05, 2.7, 0.7]} anchor={[0.05, 1.42, 0.5]} />
        <Label id="spore" p={[3.75, 2.55, 0.7]} anchor={[3.35, 0.8, 0.6]} />
      </Damp>

      {/* GĐ3 — Tinh trùng (n) + trứng (n) → hợp tử (2n) */}
      <Damp exact s={w(2)}>
        <Part id="sperm">
          <Sperm24 p={[-2.95, 0.5, 0.15]} s={0.82} />
          <Sperm24 p={[-3.35, 1.65, -0.25]} s={0.58} rot={[0, 0, -0.22]} />
          <Sperm24 p={[-3.3, -0.62, -0.2]} s={0.62} rot={[0, 0, 0.24]} />
        </Part>
        <Tag show={stage === 2} p={[-2.95, -1.55, 0.7]} tone="sky">n</Tag>
        <Tag show={stage === 2} p={[-1.92, 0.5, 0.7]} tone="slate">+</Tag>
        <Part id="ovum">
          <Ovum24 p={[-0.5, 0.45, 0]} s={0.98} />
        </Part>
        <Tag show={stage === 2} p={[-0.5, -1.55, 0.7]} tone="amber">n</Tag>
        <Part id="fertilisation">
          <Arrow a={[0.72, 0.45, 0.55]} b={[1.62, 0.45, 0.55]} c="#7c3aed" r={0.055} />
          <Flow path={[[0.72, 0.45, 0.75], [1.17, 0.45, 0.8], [1.62, 0.45, 0.75]]} n={6} r={0.045} c="#a855f7" />
        </Part>
        <Part id="zygote">
          <Zygote24 p={[2.8, 0.45, 0]} s={0.98} />
        </Part>
        <Tag show={stage === 2} p={[2.8, -1.55, 0.7]} tone="rose">2n</Tag>
        <Label id="sperm" p={[-3.55, 2.75, 0.7]} anchor={[-2.95, 0.78, 0.55]} />
        <Label id="ovum" p={[-0.5, 2.8, 0.7]} anchor={[-0.5, 1.42, 0.55]} />
        <Label id="zygote" p={[2.9, 2.8, 0.7]} anchor={[2.8, 1.42, 0.55]} />
        <Label id="fertilisation" p={[1.17, -2.45, 0.7]} anchor={[1.17, 0.45, 0.65]} onlySelected />
      </Damp>

      {/* GĐ4 — Con giống hệt (vô tính) đối lập con khác nhau (hữu tính) */}
      <Damp exact s={w(3)}>
        <Part id="identical_offspring">
          <SoilMound24 p={[-2.3, -1.85, -0.15]} w={3.6} seed={401} />
          <FlowerReal p={[-3.45, -0.44, 0]} s={0.95} petalC="#f472b6" />
          <FlowerReal p={[-2.3, -0.44, 0.12]} s={0.95} petalC="#f472b6" />
          <FlowerReal p={[-1.15, -0.44, 0]} s={0.95} petalC="#f472b6" />
        </Part>
        <Part id="diverse_offspring">
          <SoilMound24 p={[2.3, -1.85, -0.15]} w={3.6} seed={411} />
          <FlowerReal p={[1.15, -0.84, 0]} s={0.7} petalC="#facc15" />
          <FlowerReal p={[2.3, -0.2, 0.12]} s={1.16} petalC="#a855f7" />
          <FlowerReal p={[3.45, -0.62, 0]} s={0.86} petalC="#fb923c" />
        </Part>
        <Tag show={stage === 3} p={[-2.3, -2.6, 0.6]} tone="emerald">vô tính: con giống hệt mẹ</Tag>
        <Tag show={stage === 3} p={[2.3, -2.6, 0.6]} tone="amber">hữu tính: con khác nhau</Tag>
        <Label id="identical_offspring" p={[-2.3, 2.65, 0.7]} anchor={[-2.3, 0.85, 0.5]} />
        <Label id="diverse_offspring" p={[2.3, 2.85, 0.7]} anchor={[2.3, 1.3, 0.5]} />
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
