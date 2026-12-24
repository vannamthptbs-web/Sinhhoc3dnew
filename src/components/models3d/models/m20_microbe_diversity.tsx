import React, { useMemo } from 'react';
import { ModelDef, Part, Label, Tag, Damp, Spin, kf } from '../engine';
import { AmoebaCut } from '../kits/noi-tang-cat';
import { GlassTube, GlassFlask } from '../kits/plant';
import { LabBottle } from '../kits/thi-nghiem';
import { CurveArrow } from '../kits/sinh-thai';
import { Dish } from '../kits/cong-nghe-te-bao';
import { Cocci, Rods, Spirilla, HaloArchaea, GreenFlagellate, GreenFilament, BuddingYeast, Paramecium, Mould, WallBlock, Colonies, colonyField, GlassSpreader } from '../kits/vi-sinh';

type V3 = [number, number, number];
const parts: ModelDef['parts'] = [
  { id: 'bacteria', nameVi: 'Vi khuẩn (cầu, que, xoắn)', nameEn: 'Bacteria (cocci, rods, spirals)', ipa: '/bækˈtɪəriə/', color: '#2e8fa3', stages: [0], descVi: 'Vi sinh vật nhân sơ, nhóm có số lượng lớn nhất (khoảng 1/2 sinh khối Trái Đất); hình dạng phổ biến: cầu, que, xoắn. VD: Bacillus subtilis (que), Deinococcus radiodurans (cầu, chống chịu phóng xạ), Shewanella oneidensis (que, làm sạch nước ô nhiễm kim loại), Alcanivorax borkumensis (que, phân giải dầu).', descEn: 'Prokaryotes; the most numerous group (about half of Earth’s biomass); common shapes are spheres, rods and spirals. Examples: Bacillus subtilis, Deinococcus radiodurans, Shewanella oneidensis, Alcanivorax borkumensis.' },
  { id: 'archaea', nameVi: 'Archaea (cổ khuẩn)', nameEn: 'Archaea', ipa: '/ɑːˈkiːə/', color: '#c96a2e', stages: [0], descVi: 'Nhân sơ đơn bào, giống vi khuẩn nhưng có họ hàng gần với sinh vật nhân thực; nhiều loài sống ở điều kiện cực kì khắc nghiệt (VD: Halobacterium ưa mặn, archaea sinh methane ở hầm biogas).', descEn: 'Single-celled prokaryotes, similar to bacteria but related to eukaryotes; many live in extreme conditions, e.g. salt-loving Halobacterium.' },
  { id: 'algae', nameVi: 'Vi tảo', nameEn: 'Microalgae', ipa: '/ˈmaɪkrəʊˌældʒiː/', color: '#4d8f3a', stages: [0], descVi: 'Vi sinh vật nhân thực quang tự dưỡng (năng lượng ánh sáng, carbon từ CO₂); nhiều loài dạng sợi hoặc đơn bào có lục lạp.', descEn: 'Photoautotrophic eukaryotic microbes (light energy, carbon from CO₂); many are filamentous or single cells with chloroplasts.' },
  { id: 'yeast', nameVi: 'Nấm men', nameEn: 'Yeast', ipa: '/jiːst/', color: '#d98ca6', stages: [0], descVi: 'Nấm đơn bào nhân thực, hoá dị dưỡng; sinh sản bằng nảy chồi. VD: Saccharomyces cerevisiae làm bánh mì, bia, rượu.', descEn: 'A single-celled eukaryotic fungus, a chemoheterotroph that reproduces by budding, e.g. Saccharomyces cerevisiae.' },
  { id: 'protozoa', nameVi: 'Động vật nguyên sinh', nameEn: 'Protozoa', ipa: '/ˌprəʊtəˈzəʊə/', color: '#8a6fc9', stages: [0], descVi: 'Vi sinh vật nhân thực hoá dị dưỡng: trùng amip di chuyển bằng chân giả, trùng giày (Paramecium) bơi bằng lông bơi phủ quanh thân.', descEn: 'Chemoheterotrophic eukaryotic microbes: amoebae move with pseudopods, Paramecium swims with cilia.' },
  { id: 'mold', nameVi: 'Vi nấm (nấm mốc)', nameEn: 'Microfungi (mould)', ipa: '/ˈmaɪkrəʊˌfʌŋɡi ˈməʊld/', color: '#7d8f6a', stages: [0], descVi: 'Vi sinh vật nhân thực dạng sợi nấm phân nhánh; sinh sản bằng bào tử (VD: bào tử đính của Aspergillus oryzae – nấm mốc tương).', descEn: 'Eukaryotic microbes with branching hyphae that reproduce by spores, e.g. Aspergillus oryzae.' },
  { id: 'gram_pos', nameVi: 'Vi khuẩn Gram dương', nameEn: 'Gram-positive bacterium', ipa: '/ˌɡræmˈpɒzɪtɪv bækˈtɪərɪəm/', color: '#6d3fb8', stages: [1], descVi: 'Thành peptidoglycan dày, giữ màu tím kết tinh sau khi rửa cồn → màu tím.', descEn: 'A thick peptidoglycan wall keeps the crystal violet stain → purple.' },
  { id: 'gram_neg', nameVi: 'Vi khuẩn Gram âm', nameEn: 'Gram-negative bacterium', ipa: '/ˌɡræmˈneɡətɪv bækˈtɪərɪəm/', color: '#c23b3b', stages: [1], descVi: 'Thành mỏng, có màng ngoài; mất màu tím khi rửa cồn, bắt màu đỏ fuchsin.', descEn: 'A thin wall with an outer membrane loses the violet stain and takes up red fuchsin.' },
  { id: 'colony', nameVi: 'Khuẩn lạc', nameEn: 'Colony', ipa: '/ˈkɒləni/', color: '#e8e2d0', stages: [2], descVi: 'Tập hợp tế bào sinh ra từ một tế bào ban đầu trên môi trường thạch, nhìn được bằng mắt thường.', descEn: 'A group of cells from one original cell on agar, visible to the naked eye.' },
  { id: 'agar', nameVi: 'Đĩa thạch (phân lập)', nameEn: 'Agar plate', ipa: '/ˈeɪɡɑː pleɪt/', color: '#d9b96a', stages: [2], descVi: 'Pha loãng mẫu, phết lên bề mặt thạch đặc để mỗi tế bào phát triển thành một khuẩn lạc riêng rẽ – thu vi sinh vật thuần khiết.', descEn: 'A diluted sample is spread on solid agar so each cell grows into a separate colony.' },
];

/** Bài 20. Hình thái vi sinh vật theo ảnh hiển vi; nội dung theo SGK tr. 116–121. */
const GP: [V3, V3, number?][] = [[[0.9, 0.35, 0.1], [0.2, 0, 1.2]], [[1.15, -0.28, 0.25], [0, 0.2, 1.9]], [[0.55, -0.6, -0.1], [0.3, 0, 0.7]]];
const GN: [V3, V3, number?][] = [[[-0.9, 0.35, 0], [0, 0, 1.1]], [[-0.25, -0.2, 0.25], [0.2, 0, 1.8]], [[0.5, 0.45, -0.1], [0, 0.3, 1.35]], [[0.95, -0.25, 0.15], [0.1, 0, 0.6]], [[-0.75, -0.6, 0.1], [0, 0, 1.6]], [[0.3, -0.75, 0], [0.2, 0, 1.25]]];
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2].map(k => (k === i ? 1 : 0)));
  const col = useMemo(() => colonyField(46, 1.36, 3, ['#f5edd6', '#efe2b0', '#e9c552', '#f2cdbb', '#f7f3e6']), []);
  const cells = useMemo(() => { const L: [V3, V3, number?][] = []; for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.11 * Math.sqrt(i) + 0.02; L.push([[Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.95, 0.42 - r * r * 0.9 + (i % 3) * 0.05], [0.2 * Math.sin(i), 0.3 * Math.cos(i), i * 1.1], i % 5 === 0 ? 0.35 : 0]); } return L; }, []);
  return (
    <group>
      {/* ============ Sáu nhóm vi sinh vật ============ */}
      <Damp exact s={w(0)}>
        <Part id="bacteria">
          <Cocci p={[-4.05, 1.75, 0]} s={0.78} n={16} />
          <Rods p={[-2.7, 1.95, 0]} s={0.9} at={[[[0, 0.1, 0], [0.2, 0, 1.15]], [[0.15, -0.38, 0.2], [0, 0.2, 1.75]]]} fla={5} />
          <Spirilla p={[-3.1, 0.72, 0.2]} s={1.02} rot={[0, 0, 0.12]} />
        </Part>
        <Part id="archaea"><HaloArchaea p={[0, 1.5, 0]} s={1.18} /></Part>
        <Part id="algae">
          <GreenFlagellate p={[3.6, 1.65, 0]} s={0.74} rot={[0.1, 0.3, -0.25]} />
          <GreenFilament p={[2.35, 0.55, 0.1]} s={0.78} rot={[0, 0, 0.22]} />
        </Part>
        <Part id="yeast"><BuddingYeast p={[-3.1, -1.45, 0]} s={0.92} /></Part>
        <Part id="mold"><Mould p={[0, -2.55, 0]} s={1.2} /></Part>
        <Part id="protozoa">
          <AmoebaCut p={[2.35, -1.15, 0]} s={0.6} />
          <Paramecium p={[3.6, -2.05, 0.2]} s={0.92} rot={[0.15, 0, 0.42]} />
        </Part>
        <Tag show={stage === 0} p={[-1.65, 2.95, 0.3]} tone="sky">Vi sinh vật nhân sơ</Tag>
        <Tag show={stage === 0} p={[2.6, 2.95, 0.3]} tone="emerald">Vi sinh vật nhân thực</Tag>
        <Tag show={stage === 0} p={[0.55, -0.12, 0.3]} tone="emerald">Vi sinh vật nhân thực</Tag>
        <Label id="bacteria" p={[-3.3, -0.02, 0.5]} anchor={[-3.6, 0.72, 0.35]} />
        <Label id="archaea" p={[-0.9, 0.42, 0.6]} anchor={[0.0, 1.15, 0.4]} />
        <Label id="algae" p={[4.3, 0.12, 0.5]} anchor={[3.6, 1.2, 0.5]} />
        <Label id="yeast" p={[-3.2, -2.9, 0.5]} anchor={[-3.05, -1.85, 0.5]} />
        <Label id="mold" p={[0.1, -2.95, 0.6]} anchor={[0.15, -1.9, 0.2]} />
        <Label id="protozoa" p={[2.75, -2.95, 0.5]} anchor={[2.9, -2.2, 0.3]} />
      </Damp>

      {/* ============ Nhuộm Gram ============ */}
      <Damp exact s={w(1)}>
        <Part id="gram_pos">
          <Cocci p={[-3.75, 1.75, 0]} s={0.95} n={13} c1="#7a4fc0" c2="#4b2391" seed={6} />
          <Rods p={[-3.1, 1.75, 0]} at={GP} L={0.62} r={0.16} c1="#7a4fc0" c2="#4b2391" seed={4} />
          <WallBlock p={[-2.65, -2.35, 0]} />
        </Part>
        <Part id="gram_neg">
          <Rods p={[3.1, 1.75, 0]} at={GN} L={0.62} r={0.145} c1="#e2566a" c2="#b02443" seed={7} />
          <WallBlock p={[2.65, -2.35, 0]} neg />
        </Part>
        {([['Tím kết tinh', '#4a1f96', -0.98], ['Iodine', '#8a4a14', -0.33], ['Cồn 95%', '#cfe3ea', 0.33], ['Fuchsin', '#c81f4c', 0.98]] as [string, string, number][]).map(([l, c, x], i) => <group key={l}><LabBottle p={[x, 1.25, 0]} s={0.62} label={l} c={c} cap="#2d3a42" o={i === 2 ? 0.4 : 0.85} /><Tag show={stage === 1} p={[x, 2.55, 0.2]} tone="slate">{i + 1}</Tag></group>)}
        <Tag show={stage === 1} p={[0, 0.95, 0.4]} tone="amber">Tím kết tinh → iodine → cồn 95% → fuchsin</Tag>
        <Tag show={stage === 1} p={[-2.65, 0.05, 0.6]} tone="slate">Thành peptidoglycan dày: giữ màu tím</Tag>
        <Tag show={stage === 1} p={[2.65, 0.05, 0.6]} tone="slate">Thành mỏng, có màng ngoài: mất màu tím, bắt màu đỏ</Tag>
        <Tag show={stage === 1} p={[0, -2.35, 0.6]} tone="slate">Màng sinh chất</Tag>
        <Tag show={stage === 1} p={[4.15, -0.65, 0.7]} tone="slate">Màng ngoài</Tag>
        <Label id="gram_pos" p={[-3.3, 2.95, 0.4]} anchor={[-3.4, 1.95, 0.3]} />
        <Label id="gram_neg" p={[3.3, 2.95, 0.4]} anchor={[3.4, 2.1, 0.2]} />
      </Damp>

      {/* ============ Phân lập và nuôi cấy ============ */}
      <Damp exact s={w(2)}>
        {([[-4.35, '#cdbb86'], [-3.7, '#ddd0a6'], [-3.05, '#ebe5cd']] as [number, string][]).map(([x, c]) => <GlassTube key={x} p={[x, 0.35, 0]} s={0.66} waterY={0.1} waterC={c} />)}
        <CurveArrow pts={[[-2.55, 0.75, 0.3], [-2.15, 0.8, 0.4], [-1.75, 0.45, 0.5]]} c="#c9a24a" r={0.035} />
        <group position={[-0.1, -1.15, 0]} rotation={[0.72, 0, 0]}>
          <Part id="agar"><Dish r={1.55} gel="#dcc98a" gelH={0.16} /></Part>
          <Part id="colony"><Colonies items={col} y={0.16} /></Part>
        </group>
        <GlassSpreader p={[-0.95, 0.25, 0.9]} rot={[-0.35, 0.2, 0.35]} s={0.82} />
        <Part id="colony">
          <group position={[3.0, 1.62, 0]}><Spin speed={0.12} axis="z"><Rods at={cells} L={0.26} r={0.085} c1="#f0e2b4" c2="#d2b464" seed={9} /></Spin></group>
        </Part>
        <GlassFlask p={[3.35, -1.75, 0]} s={1.25} liquidC="#dcc98a" />
        <CurveArrow pts={[[1.15, -0.55, 0.7], [1.65, 0.35, 0.8], [2.1, 1.05, 0.5]]} c="#8fb8c4" r={0.03} />
        <CurveArrow pts={[[1.5, -1.45, 0.7], [1.95, -1.5, 0.75], [2.4, -1.7, 0.6]]} c="#c9a24a" r={0.035} />
        <Tag show={stage === 2} p={[-3.7, 1.75, 0.3]} tone="slate">Pha loãng mẫu</Tag>
        <Tag show={stage === 2} p={[-0.75, 2.05, 0.5]} tone="slate">Phết lên thạch đặc</Tag>
        <Tag show={stage === 2} p={[3.0, 2.75, 0.4]} tone="emerald">Mỗi khuẩn lạc sinh ra từ một tế bào ban đầu</Tag>
        <Tag show={stage === 2} p={[3.4, -3.0, 0.5]} tone="amber">Môi trường lỏng: nhân số lượng lớn</Tag>
        <Label id="colony" p={[1.2, 1.75, 0.6]} anchor={[2.4, 1.6, 0.4]} />
        <Label id="agar" p={[-2.3, -2.6, 0.9]} anchor={[-1.15, -1.85, 0.8]} />
      </Damp>
    </group>
  );
};

const def: ModelDef = {
  id: 'm20_microbe_diversity',
  titleVi: 'Sự đa dạng và phương pháp nghiên cứu vi sinh vật',
  titleEn: 'Diversity of microorganisms and research methods',
  source: 'SGK Sinh học 10 KNTT – Bài 20, tr. 116–121',
  parts,
  stages: [
    { titleVi: 'Các nhóm vi sinh vật', titleEn: 'Groups of microorganisms', descVi: 'Nhân sơ: vi khuẩn, archaea. Nhân thực: vi tảo, nấm đơn bào, vi nấm, động vật nguyên sinh. Kích thước nhỏ → trao đổi chất, sinh trưởng, sinh sản nhanh, phân bố rộng.', descEn: 'Prokaryotes: bacteria, archaea. Eukaryotes: microalgae, yeasts, moulds, protozoa.' },
    { titleVi: 'Phương pháp nhuộm Gram', titleEn: 'Gram staining', descVi: 'Dùng 4 thuốc thử: tím kết tinh, iodine, ethyl alcohol 95%, fuchsin. Gram dương màu tím, Gram âm màu đỏ → giúp chọn thuốc điều trị.', descEn: 'Crystal violet, iodine, 95% alcohol and fuchsin: Gram-positive stays purple, Gram-negative turns red.' },
    { titleVi: 'Phân lập và nuôi cấy', titleEn: 'Isolation and culture', descVi: 'Pha loãng mẫu, phết lên thạch đặc → mỗi tế bào tạo một khuẩn lạc riêng; nuôi khuẩn lạc trong môi trường lỏng để nhân số lượng lớn.', descEn: 'Spread a diluted sample on agar so each cell forms a colony; grow colonies in liquid medium.' },
  ],
  Scene,
  timeline: true,
  real: true,
  sceneCuts: [0, 1], // chuyển cảnh sạch, không morph: các nhóm vi sinh vật / nhuộm Gram / phân lập nuôi cấy là các cảnh khác nhau
  camera: [0, 0.4, 9.8],
  theme: 'microscope',
  autoRotate: false,
};
export default def;
