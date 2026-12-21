import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Caps, Damp, kf } from '../engine';
import { OrgBall } from './b11_shared';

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

const Cell: React.FC<{ p: [number, number, number]; c: string; s?: number; nuc?: string }> = ({ p, c, s = 1, nuc = '#7c3aed' }) => (
  <group position={p} scale={s}>
    <OrgBall r={0.62} c={c} o={0.82} s={[1.25, 0.95, 0.8]} />
    <Ball p={[0, 0, 0.35]} r={0.26} c={nuc} />
    <Tube pts={[[-0.45, 0.3, 0.4], [0, 0.42, 0.42], [0.45, 0.25, 0.4]]} r={0.045} c="#fbbf24" seg={28} />
  </group>
);

const Plantlet: React.FC<{ p: [number, number, number]; c?: string; s?: number }> = ({ p, c = '#22c55e', s = 1 }) => (
  <group position={p} scale={s}>
    <Tube pts={[[0, -0.85, 0], [0.03, -0.1, 0.05], [0, 0.55, 0.1]]} r={0.07} c="#15803d" seg={32} />
    <OrgBall p={[-0.48, 0.35, 0.1]} r={0.36} c={c} s={[1.6, 0.55, 0.35]} rot={[0, 0, 0.55]} />
    <OrgBall p={[0.48, 0.62, 0.1]} r={0.36} c={c} s={[1.6, 0.55, 0.35]} rot={[0, 0, -0.45]} />
    <OrgBall p={[0, -0.95, 0]} r={0.3} c="#92400e" s={[1.7, 0.5, 0.8]} />
  </group>
);

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="parent_cell"><Cell p={[-2.85, 0.55, 0]} c="#5eead4" s={1.25} /></Part>
        <Tag show={stage === 0} p={[-2.85, 2.15, 0]} tone="emerald">Một cơ thể mẹ</Tag>
        <Arrow a={[-1.65, 0.55, 0.45]} b={[-0.55, 0.55, 0.45]} c="#0d9488" r={0.055} />
        <Part id="binary_fission">
          <Cell p={[0.75, 1.15, 0]} c="#2dd4bf" />
          <Cell p={[0.75, -0.55, 0]} c="#2dd4bf" />
          <Tube pts={[[-0.05, 0.3, 0.45], [0.75, 0.32, 0.5], [1.55, 0.28, 0.45]]} r={0.04} c="#0f766e" seg={32} />
          <Tag show={stage === 0} p={[0.75, 2.35, 0]} tone="emerald">Nguyên phân: DNA sao chép, tế bào chia đôi</Tag>
        </Part>
        <Arrow a={[1.95, 0.3, 0.45]} b={[2.65, 0.3, 0.45]} c="#0d9488" r={0.05} />
        {[3.35, 3.35].map((x, i) => <Cell key={i} p={[x, i === 0 ? 1.35 : -0.75, 0]} c="#99f6e4" s={0.9} />)}
        <Tag show={stage === 0} p={[3.35, -2.05, 0]} tone="slate">Hai cá thể con giống hệt mẹ</Tag>
        <Tag show={stage === 0} p={[-2.85, -1.65, 0]} tone="amber">Nhanh · không cần bạn tình</Tag>
      </Damp>

      <Damp exact s={w(1)}>
        <Part id="parent_cell">
          <Caps p={[-2.9, -0.35, 0]} len={1.7} r={0.42} c="#f9a8d4" />
          {[-0.55, -0.2, 0.15, 0.5].map((dx, i) => (
            <Tube key={i} pts={[[-2.9 + dx, 0.75, 0.2], [-3.05 + dx * 1.5, 1.55, 0.3], [-2.85 + dx * 1.7, 2.15, 0.3]]} r={0.055} c="#db2777" seg={32} />
          ))}
        </Part>
        <Part id="budding">
          <Caps p={[-2.05, -0.75, 0.35]} len={0.75} r={0.26} c="#f472b6" rot={[0, 0, -0.7]} />
          <Ball p={[-1.55, -0.25, 0.45]} r={0.2} c="#ec4899" />
          <Arrow a={[-1.75, -1.55, 0.45]} b={[-1.15, -1.95, 0.45]} c="#db2777" r={0.045} />
          <Caps p={[-0.75, -2.05, 0.2]} len={0.8} r={0.24} c="#f9a8d4" />
          <Tag show={stage === 1} p={[-2.75, 2.7, 0]} tone="rose">Thuỷ tức nảy chồi</Tag>
        </Part>
        <Part id="fragmentation">
          <group position={[0.85, 0.85, 0.15]}>
            <OrgBall r={0.42} c="#fbbf24" s={[1, 1, 0.55]} />
            {[0.4, 1.65, 2.9, 4.15, 5.4].map((a, i) => (
              <Caps key={i} p={[Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0.1]} len={0.72} r={0.19} c={i === 0 ? '#fde68a' : '#f59e0b'} rot={[0, 0, a - Math.PI / 2]} />
            ))}
          </group>
          <Arrow a={[1.95, 0.15, 0.45]} b={[2.45, -0.55, 0.45]} c="#f59e0b" r={0.045} />
          <Caps p={[2.85, -1.15, 0.3]} len={0.85} r={0.22} c="#fde68a" rot={[0, 0, 0.9]} />
          <OrgBall p={[3.15, -1.55, 0.25]} r={0.3} c="#fbbf24" s={[1, 1, 0.55]} />
          <Tag show={stage === 1} p={[0.85, 2.65, 0]} tone="amber">Sao biển phân mảnh – tái sinh</Tag>
        </Part>
        <Part id="spore">
          {/* Nấm mũ nâu đốm trắng, thân trắng kem */}
          <Tube pts={[[3.35, -2.35, 0], [3.35, -0.75, 0.1], [3.32, 0.3, 0.15]]} r={0.14} c="#fef3c7" seg={36} />
          <OrgBall p={[3.3, 0.52, 0.2]} r={0.52} c="#fde68a" s={[1.3, 0.42, 0.72]} />
          <OrgBall p={[3.3, 0.78, 0.2]} r={0.56} c="#92400e" s={[1.38, 0.66, 0.78]} />
          <Ball p={[3.0, 1.02, 0.62]} r={0.11} c="#fff7ed" />
          <Ball p={[3.45, 1.12, 0.6]} r={0.13} c="#fff7ed" />
          <Ball p={[3.72, 0.88, 0.58]} r={0.09} c="#fff7ed" />
          <Ball p={[3.22, 0.82, 0.72]} r={0.08} c="#fff7ed" />
          <Flow path={[[3.05, 0.4, 0.55], [2.35, -0.15, 0.55], [1.75, -0.85, 0.5]]} n={4} c="#d6a35c" r={0.075} speed={0.45} />
          <Tag show={stage === 1} p={[3.15, 1.95, 0]} tone="amber">Nấm phóng bào tử</Tag>
        </Part>
        <Tag show={stage === 1} p={[0.15, -2.7, 0]} tone="slate">Đều từ một cơ thể mẹ · con giống mẹ</Tag>
      </Damp>

      <Damp exact s={w(2)}>
        <Part id="gamete">
          <OrgBall p={[2.15, 0.35, 0]} r={0.95} c="#fda4af" o={0.85} s={[1, 1, 0.72]} />
          <Ball p={[2.15, 0.35, 0.55]} r={0.38} c="#be123c" />
          <Tag show={stage === 2} p={[2.15, 2.05, 0]} tone="rose">Trứng (n)</Tag>
          {[-1.15, -0.35, 0.5].map((y, i) => (
            <group key={i}>
              <Ball p={[-3.15, y + 0.6, 0.4]} r={0.2} c="#0284c7" />
              <Tube pts={[[-3.32, y + 0.6, 0.4], [-3.85, y + 0.85, 0.4], [-4.15, y + 0.45, 0.4]]} r={0.04} c="#38bdf8" seg={32} />
            </group>
          ))}
          <Flow path={[[-2.75, 0.65, 0.55], [-1.35, 0.45, 0.55], [0.35, 0.38, 0.55], [1.35, 0.35, 0.55]]} n={5} c="#0284c7" r={0.085} speed={0.5} />
          <Tag show={stage === 2} p={[-3.15, 2.35, 0]} tone="sky">Tinh trùng (n) · giảm phân tạo giao tử</Tag>
        </Part>
        <Part id="fertilisation">
          <Arrow a={[-0.85, -1.25, 0.5]} b={[0.85, -1.25, 0.5]} c="#7c3aed" r={0.05} />
          <Tag show={stage === 2} p={[0, -1.85, 0]} tone="slate">n + n → 2n</Tag>
        </Part>
        <Part id="zygote">
          <OrgBall p={[2.15, -1.95, 0.15]} r={0.52} c="#c4b5fd" s={[1.15, 0.9, 0.75]} />
          <Ball p={[2.15, -1.95, 0.55]} r={0.24} c="#7c3aed" />
          <Tag show={stage === 2} p={[3.45, -2.65, 0]} tone="slate">Hợp tử (2n)</Tag>
        </Part>
        <Tag show={stage === 2} p={[-2.5, -2.65, 0]} tone="amber">Cần hai giao tử · tốn năng lượng hơn</Tag>
      </Damp>

      <Damp exact s={w(3)}>
        <Part id="identical">
          <Plantlet p={[-3.25, 0.35, 0]} s={1.05} />
          <Plantlet p={[-1.95, 0.35, 0]} s={1.05} />
          <Plantlet p={[-2.6, -1.55, 0]} s={0.9} />
          <Tag show={stage === 3} p={[-2.6, 2.55, 0]} tone="emerald">Vô tính: giống hệt nhau</Tag>
          <Tag show={stage === 3} p={[-2.6, -2.85, 0]} tone="rose">Môi trường đổi: dễ thiệt hại đồng loạt</Tag>
        </Part>
        <Tube pts={[[ -0.75, -2.5, 0.2], [-0.75, 0, 0.2], [-0.75, 2.5, 0.2]]} r={0.035} c="#94a3b8" seg={24} />
        <Part id="diversity">
          <Plantlet p={[0.55, 0.35, 0]} c="#4ade80" s={0.9} />
          <Plantlet p={[1.95, 0.55, 0]} c="#a3e635" s={1.2} />
          <Plantlet p={[3.35, 0.2, 0]} c="#16a34a" s={0.78} />
          <Ball p={[1.95, 1.85, 0.45]} r={0.24} c="#f472b6" />
          <Ball p={[0.55, 1.35, 0.45]} r={0.18} c="#fbbf24" />
          <Ball p={[3.35, 1.15, 0.45]} r={0.16} c="#fb7185" />
          <Tag show={stage === 3} p={[1.95, 2.65, 0]} tone="amber">Hữu tính: đa dạng, thích nghi tốt hơn</Tag>
        </Part>
        <Part id="zygote">
          <OrgBall p={[1.95, -1.85, 0.25]} r={0.42} c="#c4b5fd" s={[1.2, 0.85, 0.7]} />
          <Arrow a={[1.95, -1.25, 0.45]} b={[1.95, -0.55, 0.45]} c="#7c3aed" r={0.045} />
          <Tag show={stage === 3} p={[1.95, -2.7, 0]} tone="slate">Hợp tử → phôi → cá thể mới · duy trì loài</Tag>
        </Part>
      </Damp>

      <Label id="binary_fission" p={[0.75, -1.85, 0.5]} anchor={[0.75, -0.45, 0.55]} />
      <Label id="parent_cell" p={[-3.35, -2.75, 0.5]} anchor={[-2.85, -0.1, 0.55]} onlySelected />
      <Label id="budding" p={[-3.45, -2.55, 0.5]} anchor={[-2.0, -0.7, 0.55]} />
      <Label id="fragmentation" p={[0.85, -2.15, 0.5]} anchor={[0.85, 0.35, 0.55]} onlySelected />
      <Label id="spore" p={[3.55, -2.75, 0.5]} anchor={[3.3, 0.65, 0.6]} />
      <Label id="gamete" p={[-2.9, -0.65, 0.6]} anchor={[-3.1, 0.75, 0.6]} />
      <Label id="fertilisation" p={[0.15, 2.65, 0.6]} anchor={[1.3, 0.4, 0.65]} onlySelected />
      <Label id="zygote" p={[3.55, 2.75, 0.6]} anchor={[2.2, -1.75, 0.65]} onlySelected />
      <Label id="diversity" p={[3.55, -2.8, 0.6]} anchor={[2.6, 0.7, 0.6]} />
      <Label id="identical" p={[-3.55, 1.75, 0.6]} anchor={[-2.9, 0.8, 0.6]} onlySelected />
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
