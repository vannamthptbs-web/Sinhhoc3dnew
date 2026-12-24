import React from 'react';
import { ModelDef, Part, Label, Tag, Arrow, Damp, kf } from '../engine';
import { RealAnimal } from '../kits/animals-real';
import { tubeG } from '../kits/canh-that';
import { CurveArrow } from '../kits/sinh-thai';
import { SoilBlock } from '../kits/sinh-thai2';
import { RealFlower, TomatoFruit } from '../kits/nang-cap';
import { FlowerCut, OvuleSac, TomatoCut, StrawberryRunner, PotatoSprout } from '../kits/thuc-hanh';
import { SeedlingReal } from '../kits/plant';
import { PollenGrains25 } from '../kits/c4-bai25';

import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { lump } from '../kits/nang-cap';
import { tint } from '../kits/canh-that';
const parts: ModelDef['parts'] = [
  { id: 'perianth', nameVi: 'Đài hoa và cánh hoa', nameEn: 'Sepals and petals', ipa: '/ˈsepəlz ənd ˈpetəlz/', color: '#ec4899', stages: [0], descVi: 'Đài hoa màu xanh bảo vệ hoa khi còn là nụ; cánh hoa màu sắc, hương thơm và mật hoa thu hút côn trùng tới thụ phấn.', descEn: 'Green sepals protect the bud; colourful petals attract pollinating insects.' },
  { id: 'stamen', nameVi: 'Nhị: chỉ nhị và bao phấn', nameEn: 'Stamen: filament and anther', ipa: '/ˈsteɪmən ˈfɪləmənt ənd ˈænθə/', color: '#f59e0b', stages: [0], descVi: 'Bộ phận sinh sản đực của hoa. Chỉ nhị nâng bao phấn; bao phấn tạo hạt phấn, mỗi hạt phấn chứa tế bào sinh sản sẽ tạo hai tinh tử.', descEn: 'The male part of the flower; the anther produces pollen grains.' },
  { id: 'carpel', nameVi: 'Nhuỵ: đầu, vòi và bầu nhuỵ', nameEn: 'Carpel: stigma, style and ovary', ipa: '/ˈkɑːpl ˈstɪɡmə ˈstaɪl ənd ˈəʊvəri/', color: '#16a34a', stages: [0], descVi: 'Bộ phận sinh sản cái của hoa. Đầu nhuỵ dính để nhận hạt phấn, vòi nhuỵ là đường ống phấn mọc qua, bầu nhuỵ chứa các noãn.', descEn: 'The female part: the stigma receives pollen, the style leads to the ovary holding the ovules.' },
  { id: 'ovule', nameVi: 'Noãn trong bầu nhuỵ', nameEn: 'Ovules inside the ovary', ipa: '/ˈɒvjuːlz ˌɪnˈsaɪd ði ˈəʊvəri/', color: '#d97706', stages: [0], descVi: 'Mỗi noãn chứa một túi phôi. Sau thụ tinh noãn phát triển thành hạt, còn bầu nhuỵ phát triển thành quả.', descEn: 'Each ovule contains an embryo sac and becomes a seed after fertilisation.' },
  { id: 'pollination', nameVi: 'Thụ phấn', nameEn: 'Pollination', ipa: '/ˌpɒləˈneɪʃn/', color: '#0284c7', stages: [1], descVi: 'Hạt phấn chuyển từ bao phấn tới đầu nhuỵ nhờ côn trùng, gió, nước hoặc con người thụ phấn nhân tạo bằng cọ. Giao phấn giữa hai cây khác nhau làm tăng đa dạng di truyền.', descEn: 'Pollen moves from anther to stigma by insects, wind, water or by hand with a brush.' },
  { id: 'donor_flower', nameVi: 'Hoa cho hạt phấn', nameEn: 'Pollen donor flower', ipa: '/ˈpɒlən ˈdəʊnə ˈflaʊə/', color: '#f59e0b', stages: [1], descVi: 'Bao phấn chín nứt ra, hạt phấn bám vào côn trùng hoặc đầu cọ rồi được mang sang hoa khác.', descEn: 'Ripe anthers release pollen that is carried to another flower.' },
  { id: 'receiver_flower', nameVi: 'Đầu nhuỵ nhận hạt phấn', nameEn: 'Stigma receiving pollen', ipa: '/ˈstɪɡmə rɪˈsiːvɪŋ ˈpɒlən/', color: '#65a30d', stages: [1], descVi: 'Đầu nhuỵ tiết chất dính giữ hạt phấn; hạt phấn hút nước, nảy mầm thành ống phấn mọc xuyên qua vòi nhuỵ.', descEn: 'The sticky stigma holds pollen grains, which germinate into pollen tubes.' },
  { id: 'pollen_tube', nameVi: 'Ống phấn mang hai tinh tử', nameEn: 'Pollen tube carrying two sperm cells', ipa: '/ˈpɒlən ˈtjuːb ˈkæriɪŋ ˈtuː spɜːm selz/', color: '#d97706', stages: [2], descVi: 'Hạt phấn nảy mầm trên đầu nhuỵ, ống phấn mọc dài xuyên vòi nhuỵ, qua lỗ noãn vào túi phôi và đưa hai tinh tử tới nơi thụ tinh.', descEn: 'The pollen tube grows through the style and ovule opening, delivering two sperm cells.' },
  { id: 'embryo_sac', nameVi: 'Túi phôi trong noãn', nameEn: 'Embryo sac inside the ovule', ipa: '/ˈembriəʊ ˈsæk ˌɪnˈsaɪd ði ˈɒvjuːl/', color: '#db2777', stages: [2], descVi: 'Túi phôi gồm tế bào trứng và hai tế bào kèm ở đầu gần lỗ noãn, tế bào trung tâm chứa hai nhân cực ở giữa, ba tế bào đối cực ở đầu còn lại.', descEn: 'The embryo sac holds the egg cell, two synergids, two polar nuclei and three antipodal cells.' },
  { id: 'egg_cell', nameVi: 'Tế bào trứng', nameEn: 'Egg cell', ipa: '/eɡ sel/', color: '#be185d', stages: [2], descVi: 'Giao tử cái đơn bội (n) nằm gần lỗ noãn. Một tinh tử kết hợp với tế bào trứng tạo hợp tử lưỡng bội 2n, phát triển thành phôi.', descEn: 'The haploid female gamete; fertilised by one sperm it forms the diploid zygote.' },
  { id: 'polar_nuclei', nameVi: 'Hai nhân cực', nameEn: 'Two polar nuclei', ipa: '/ˈtuː ˈpəʊlə ˈnjuːklɪaɪ/', color: '#7c3aed', stages: [2], descVi: 'Hai nhân cực của tế bào trung tâm hợp thành nhân lưỡng bội; tinh tử thứ hai kết hợp với nhân này tạo nhân nội nhũ tam bội 3n, phát triển thành nội nhũ nuôi phôi.', descEn: 'The second sperm fuses with the polar nuclei to form the triploid endosperm nucleus.' },
  { id: 'fruit', nameVi: 'Quả', nameEn: 'Fruit', ipa: '/fruːt/', color: '#dc2626', stages: [3], descVi: 'Quả hình thành từ bầu nhuỵ sau thụ tinh, bao bọc và bảo vệ hạt, đồng thời giúp phát tán hạt nhờ động vật, gió hoặc nước.', descEn: 'The fruit develops from the ovary, protecting the seeds and helping dispersal.' },
  { id: 'seed', nameVi: 'Hạt nảy mầm', nameEn: 'Germinating seed', ipa: '/siːd/', color: '#b45309', stages: [3], descVi: 'Hạt hình thành từ noãn, gồm vỏ hạt, phôi và chất dự trữ ở nội nhũ hoặc lá mầm. Gặp đủ nước, nhiệt độ và oxygen, hạt nảy mầm thành cây con.', descEn: 'The seed forms from the ovule and germinates into a seedling.' },
  { id: 'vegetative', nameVi: 'Sinh sản sinh dưỡng', nameEn: 'Vegetative reproduction', ipa: '/ˈvedʒətətɪv ˌriːprəˈdʌkʃn/', color: '#0d9488', stages: [3], descVi: 'Cây mới hình thành từ thân bò như dâu tây, thân củ như khoai tây, hoặc bằng giâm, chiết, ghép; cây con giữ nguyên tính trạng của cây mẹ.', descEn: 'New plants grow from runners or tubers, identical to the parent plant.' },
];

const mk = (q: [number, number, number][], a: number, b: number, c: string) => { const g = tint(tubeG(q, a, b, 80, 18), () => c); g.deleteAttribute('uv'); return g.toNonIndexed(); };
/** Vòi và đầu nhuỵ thu nhỏ, bên trái; ống phấn đi từ hạt phấn tới lỗ noãn */
const PISTIL = mergeGeometries([mk([[-3.5, 0.2, -0.15], [-3.5, 1.2, -0.15], [-3.52, 2.2, -0.1]], 0.2, 0.17, '#a9c86a'), lump([0.45, 0.17, 0.36], [-3.52, 2.28, -0.06], '#93b04c', 3, 0.14, 4, 16)])!;
const TUBE = tubeG([[-3.45, 2.42, 0.12], [-2.9, 2.55, 0.2], [-1.8, 2.3, 0.22], [-0.5, 1.95, 0.2], [-0.02, 1.5, 0.12], [0.0, 0.9, 0.16], [-0.04, 0.45, 0.32]], 0.085, 0.06, 150, 16);
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <FlowerCut p={[0, 0.25, 0]} s={1.35} />
        <Tag show={stage === 0} p={[0, -3.1, 0.8]} tone="slate">Hoa cắt dọc, bỏ bớt cánh phía trước để thấy bên trong</Tag>
        <Label id="perianth" p={[-3.7, 1.5, 0.8]} anchor={[-1.9, 0.6, 0.2]} /><Label id="stamen" p={[3.5, 2.5, 0.8]} anchor={[1.1, 1.75, 0.2]} /><Label id="carpel" p={[3.7, 0.4, 0.8]} anchor={[0.05, 1.0, 0.2]} /><Label id="ovule" p={[-3.6, -1.3, 0.8]} anchor={[-0.25, -0.5, 0.2]} />
      </Damp>
      <Damp exact s={w(1)}>
        <Part id="donor_flower"><RealFlower p={[-2.7, -0.35, 0]} s={2.1} rot={[-0.1, 0.35, 0]} petals={5} c="#e0659a" c2="#fbe3ec" /></Part><Part id="receiver_flower"><RealFlower p={[2.7, -0.35, 0]} s={2.1} rot={[-0.1, -0.35, 0.3]} petals={5} c="#e0659a" c2="#fbe3ec" /><PollenGrains25 p={[2.45, -0.3, 0.85]} n={26} spread={[0.12, 0.12, 0.05]} r={0.024} /></Part>
        <Part id="pollination"><RealAnimal id="bee" size={1.25} position={[0.1, 1.2, 0.5]} rotation={[0, 0.2, 0]} /><PollenGrains25 p={[0.0, 1.25, 0.7]} n={30} spread={[0.35, 0.2, 0.15]} r={0.022} /><CurveArrow pts={[[-2.3, 0.75, 0.6], [-1.6, 1.55, 0.6], [-0.75, 1.65, 0.6]]} c="#c98a1b" r={0.03} /><CurveArrow pts={[[0.95, 1.6, 0.6], [1.75, 1.45, 0.6], [2.35, 0.65, 0.6]]} c="#c98a1b" r={0.03} /></Part>
        <Tag show={stage === 1} p={[-2.7, -2.5, 0.8]} tone="amber">Bao phấn chín, hạt phấn bám vào ong</Tag><Tag show={stage === 1} p={[2.7, -2.5, 0.8]} tone="emerald">Hạt phấn rơi lên đầu nhuỵ</Tag><Tag show={stage === 1} p={[0, -3.1, 0.8]} tone="slate">Cũng có thể nhờ gió, nước hoặc người dùng chổi quét phấn</Tag>
        <Label id="pollination" p={[0, 2.95, 0.8]} anchor={[0.1, 1.9, 0.6]} /><Label id="receiver_flower" p={[4.4, 1.9, 0.8]} anchor={[2.6, -0.1, 0.8]} /><Label id="donor_flower" p={[-4.4, 1.9, 0.8]} anchor={[-2.7, 0.1, 0.8]} onlySelected />
      </Damp>
      <Damp exact s={w(2)}>
        <OvuleSac p={[0, -0.75, 0]} s={1.55} />
        <Part id="pollen_tube"><mesh geometry={PISTIL} castShadow><meshPhysicalMaterial vertexColors roughness={0.5} clearcoat={0.4} /></mesh><mesh geometry={TUBE} castShadow><meshPhysicalMaterial color="#e7a83a" roughness={0.35} clearcoat={0.6} /></mesh><PollenGrains25 p={[-3.55, 2.42, 0.1]} n={24} spread={[0.36, 0.05, 0.14]} r={0.055} />{([[-0.1, 0.32, 0.45], [0.16, -0.32, 0.45]] as [number, number, number][]).map((q, i) => <group key={i} position={q} rotation={[0, 0, i ? 0.5 : 0.2]}><mesh scale={[0.055, 0.115, 0.055]}><sphereGeometry args={[1, 24, 18]} /><meshPhysicalMaterial color="#2f74c0" roughness={0.3} clearcoat={0.7} /></mesh></group>)}</Part>
        <Arrow a={[2.35, 0.95, 0.5]} b={[0.4, 0.1, 0.5]} c="#c22f63" r={0.025} /><Arrow a={[2.35, -1.0, 0.5]} b={[0.38, -0.82, 0.5]} c="#7a55c0" r={0.025} />
        <Tag show={stage === 2} p={[3.75, 1.15, 0.8]} tone="rose">Tinh tử 1 + tế bào trứng: hợp tử 2n</Tag><Tag show={stage === 2} p={[3.75, -1.05, 0.8]} tone="sky">Tinh tử 2 + hai nhân cực: nội nhũ 3n</Tag><Tag show={stage === 2} p={[-2.6, 1.0, 0.8]} tone="slate">Lỗ noãn ở phía trên</Tag><Tag show={stage === 2} p={[-3.1, -1.6, 0.8]} tone="emerald">Hai lớp vỏ noãn bao túi phôi</Tag><Tag show={stage === 2} p={[3.6, -2.2, 0.8]} tone="slate">Xanh dương: hai tinh tử</Tag>
        <Label id="pollen_tube" p={[-1.2, 2.9, 0.8]} anchor={[-1.5, 2.05, 0.3]} /><Label id="embryo_sac" p={[-3.6, -0.3, 0.8]} anchor={[-0.75, -0.7, 0.3]} /><Label id="egg_cell" p={[2.5, 2.3, 0.8]} anchor={[0.05, -0.05, 0.5]} onlySelected /><Label id="polar_nuclei" p={[2.5, -2.9, 0.8]} anchor={[0.1, -0.83, 0.5]} onlySelected />
      </Damp>
      <Damp exact s={w(3)}>
        <Part id="fruit"><TomatoFruit p={[-4.35, 0.15, -0.3]} s={1.75} /><TomatoCut p={[-3.2, -0.25, 0.35]} s={0.86} rot={[-0.15, 0.2, 0]} /></Part>
        <SoilBlock p={[1.15, -1.66, -0.68]} w={7.4} h={1.55} d={1.3} />
        <Part id="seed"><SeedlingReal p={[-1.1, -1.55, 0.1]} s={0.95} /></Part><Part id="vegetative"><StrawberryRunner p={[2.0, -1.65, 0.1]} s={1.12} /><PotatoSprout p={[4.3, -1.95, 0.2]} s={0.75} /></Part>
        <Tag show={stage === 3} p={[-3.7, -1.65, 0.8]} tone="rose">Bầu nhuỵ thành quả, noãn thành hạt</Tag><Tag show={stage === 3} p={[1.9, 0.75, 0.8]} tone="emerald">Dâu tây: thân bò mọc cây con</Tag><Tag show={stage === 3} p={[4.5, -0.75, 0.8]} tone="amber">Khoai tây: mầm từ thân củ</Tag>
        <Label id="fruit" p={[-3.9, 2.2, 0.8]} anchor={[-3.4, 0.4, 0.5]} /><Label id="seed" p={[-1.1, 1.9, 0.8]} anchor={[-1.1, -0.4, 0.3]} /><Label id="vegetative" p={[2.6, 2.2, 0.8]} anchor={[2.0, -0.6, 0.4]} />
      </Damp>
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m25_plant_reproduction',
  titleVi: 'Sinh sản ở thực vật – hoa, thụ tinh kép, hạt và quả',
  titleEn: 'Reproduction in Plants – Flower, Double Fertilisation, Seed and Fruit',
  source: 'SGK Sinh học 11 KNTT – Bài 25',
  parts,
  stages: [
    { titleVi: 'Cấu tạo hoa', titleEn: 'Structure of the flower', descVi: 'Đài hoa bảo vệ nụ, cánh hoa thu hút côn trùng; nhị gồm chỉ nhị và bao phấn tạo hạt phấn, nhuỵ gồm đầu, vòi và bầu chứa noãn.', descEn: 'Sepals protect the bud and petals attract insects; stamens make pollen and the carpel holds the ovules.' },
    { titleVi: 'Thụ phấn', titleEn: 'Pollination', descVi: 'Hạt phấn chuyển từ bao phấn tới đầu nhuỵ nhờ côn trùng, gió, nước hoặc con người; giao phấn giữa các cây làm tăng đa dạng di truyền.', descEn: 'Pollen is transferred from anther to stigma by insects, wind, water or humans.' },
    { titleVi: 'Thụ tinh kép', titleEn: 'Double fertilisation', descVi: 'Ống phấn đưa hai tinh tử vào túi phôi: một tinh tử kết hợp với tế bào trứng tạo hợp tử 2n, tinh tử còn lại kết hợp với hai nhân cực tạo nội nhũ 3n.', descEn: 'One sperm fertilises the egg to form the 2n zygote; the other fuses with the polar nuclei to form the 3n endosperm.' },
    { titleVi: 'Hạt, quả và sinh sản sinh dưỡng', titleEn: 'Seed, fruit and vegetative reproduction', descVi: 'Noãn thành hạt, bầu nhuỵ thành quả giúp bảo vệ và phát tán hạt; cây còn nhân giống vô tính bằng thân bò, thân củ, giâm, chiết, ghép.', descEn: 'Ovules become seeds and the ovary becomes fruit; plants also propagate by runners, tubers and cuttings.' },
  ],
  Scene,
  camera: [0, 0.2, 10.2],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
};
export default def;
