import React from 'react';
import { ModelDef, Part, Label, Tube, Flow, Tag, Arrow, Damp, kf } from '../engine';
import {
  Perianth25, Stamens25, Carpel25, Ovules25, WholeFlower25, Brush25,
  PollenGrains25, StigmaStyle25, OvuleCut25, Sperm25, Fruit25, SeedSprout25,
  Runner25, Tuber25,
} from '../kits/c4-bai25';
import { SoilBlock } from '../kits/plant';

/* Bài 25 — mỗi bộ phận chỉ thuộc đúng một giai đoạn, nhãn của giai đoạn
   nào chỉ hiện ở giai đoạn đó, tối đa 3 nhãn/chú thích hiện cùng lúc. */
const parts: ModelDef['parts'] = [
  { id: 'perianth', nameVi: 'Đài hoa và cánh hoa', nameEn: 'Sepals and petals', ipa: '/ˈsepəlz/', color: '#ec4899', stages: [0], descVi: 'Đài hoa màu xanh bảo vệ hoa khi còn là nụ; cánh hoa màu sắc, hương thơm và mật hoa thu hút côn trùng tới thụ phấn.', descEn: 'Green sepals protect the bud; colourful petals attract pollinating insects.' },
  { id: 'stamen', nameVi: 'Nhị: chỉ nhị và bao phấn', nameEn: 'Stamen: filament and anther', ipa: '/ˈsteɪmən/', color: '#f59e0b', stages: [0], descVi: 'Bộ phận sinh sản đực của hoa. Chỉ nhị nâng bao phấn; bao phấn tạo hạt phấn, mỗi hạt phấn chứa tế bào sinh sản sẽ tạo hai tinh tử.', descEn: 'The male part of the flower; the anther produces pollen grains.' },
  { id: 'carpel', nameVi: 'Nhuỵ: đầu, vòi và bầu nhuỵ', nameEn: 'Carpel: stigma, style and ovary', ipa: '/ˈkɑːpl/', color: '#16a34a', stages: [0], descVi: 'Bộ phận sinh sản cái của hoa. Đầu nhuỵ dính để nhận hạt phấn, vòi nhuỵ là đường ống phấn mọc qua, bầu nhuỵ chứa các noãn.', descEn: 'The female part: the stigma receives pollen, the style leads to the ovary holding the ovules.' },
  { id: 'ovule', nameVi: 'Noãn trong bầu nhuỵ', nameEn: 'Ovules inside the ovary', ipa: '/ˈɒvjuːlz/', color: '#d97706', stages: [0], descVi: 'Mỗi noãn chứa một túi phôi. Sau thụ tinh noãn phát triển thành hạt, còn bầu nhuỵ phát triển thành quả.', descEn: 'Each ovule contains an embryo sac and becomes a seed after fertilisation.' },
  { id: 'pollination', nameVi: 'Thụ phấn', nameEn: 'Pollination', ipa: '/ˌpɒləˈneɪʃn/', color: '#0284c7', stages: [1], descVi: 'Hạt phấn chuyển từ bao phấn tới đầu nhuỵ nhờ côn trùng, gió, nước hoặc con người thụ phấn nhân tạo bằng cọ. Giao phấn giữa hai cây khác nhau làm tăng đa dạng di truyền.', descEn: 'Pollen moves from anther to stigma by insects, wind, water or by hand with a brush.' },
  { id: 'donor_flower', nameVi: 'Hoa cho hạt phấn', nameEn: 'Pollen donor flower', ipa: '/ˈdəʊnə ˈflaʊə/', color: '#f59e0b', stages: [1], descVi: 'Bao phấn chín nứt ra, hạt phấn bám vào côn trùng hoặc đầu cọ rồi được mang sang hoa khác.', descEn: 'Ripe anthers release pollen that is carried to another flower.' },
  { id: 'receiver_flower', nameVi: 'Đầu nhuỵ nhận hạt phấn', nameEn: 'Stigma receiving pollen', ipa: '/ˈstɪɡmə/', color: '#65a30d', stages: [1], descVi: 'Đầu nhuỵ tiết chất dính giữ hạt phấn; hạt phấn hút nước, nảy mầm thành ống phấn mọc xuyên qua vòi nhuỵ.', descEn: 'The sticky stigma holds pollen grains, which germinate into pollen tubes.' },
  { id: 'pollen_tube', nameVi: 'Ống phấn mang hai tinh tử', nameEn: 'Pollen tube carrying two sperm cells', ipa: '/ˈpɒlən tjuːb/', color: '#d97706', stages: [2], descVi: 'Hạt phấn nảy mầm trên đầu nhuỵ, ống phấn mọc dài xuyên vòi nhuỵ, qua lỗ noãn vào túi phôi và đưa hai tinh tử tới nơi thụ tinh.', descEn: 'The pollen tube grows through the style and ovule opening, delivering two sperm cells.' },
  { id: 'embryo_sac', nameVi: 'Túi phôi trong noãn', nameEn: 'Embryo sac inside the ovule', ipa: '/ˈembriəʊ sæk/', color: '#db2777', stages: [2], descVi: 'Túi phôi gồm tế bào trứng và hai tế bào kèm ở đầu gần lỗ noãn, tế bào trung tâm chứa hai nhân cực ở giữa, ba tế bào đối cực ở đầu còn lại.', descEn: 'The embryo sac holds the egg cell, two synergids, two polar nuclei and three antipodal cells.' },
  { id: 'egg_cell', nameVi: 'Tế bào trứng', nameEn: 'Egg cell', ipa: '/eɡ sel/', color: '#be185d', stages: [2], descVi: 'Giao tử cái đơn bội (n) nằm gần lỗ noãn. Một tinh tử kết hợp với tế bào trứng tạo hợp tử lưỡng bội 2n, phát triển thành phôi.', descEn: 'The haploid female gamete; fertilised by one sperm it forms the diploid zygote.' },
  { id: 'polar_nuclei', nameVi: 'Hai nhân cực', nameEn: 'Two polar nuclei', ipa: '/ˈpəʊlə ˈnjuːkliaɪ/', color: '#7c3aed', stages: [2], descVi: 'Hai nhân cực của tế bào trung tâm hợp thành nhân lưỡng bội; tinh tử thứ hai kết hợp với nhân này tạo nhân nội nhũ tam bội 3n, phát triển thành nội nhũ nuôi phôi.', descEn: 'The second sperm fuses with the polar nuclei to form the triploid endosperm nucleus.' },
  { id: 'fruit', nameVi: 'Quả', nameEn: 'Fruit', ipa: '/fruːt/', color: '#dc2626', stages: [3], descVi: 'Quả hình thành từ bầu nhuỵ sau thụ tinh, bao bọc và bảo vệ hạt, đồng thời giúp phát tán hạt nhờ động vật, gió hoặc nước.', descEn: 'The fruit develops from the ovary, protecting the seeds and helping dispersal.' },
  { id: 'seed', nameVi: 'Hạt nảy mầm', nameEn: 'Germinating seed', ipa: '/siːd/', color: '#b45309', stages: [3], descVi: 'Hạt hình thành từ noãn, gồm vỏ hạt, phôi và chất dự trữ ở nội nhũ hoặc lá mầm. Gặp đủ nước, nhiệt độ và oxygen, hạt nảy mầm thành cây con.', descEn: 'The seed forms from the ovule and germinates into a seedling.' },
  { id: 'vegetative', nameVi: 'Sinh sản sinh dưỡng', nameEn: 'Vegetative reproduction', ipa: '/ˈvedʒətətɪv ˌriːprəˈdʌkʃn/', color: '#0d9488', stages: [3], descVi: 'Cây mới hình thành từ thân bò như dâu tây, thân củ như khoai tây, hoặc bằng giâm, chiết, ghép; cây con giữ nguyên tính trạng của cây mẹ.', descEn: 'New plants grow from runners or tubers, identical to the parent plant.' },
];

const Scene: ModelDef['Scene'] = ({ t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => k === i ? 1 : 0));
  return (<group>
    {/* GĐ1 — hoa cắt dọc: đài, cánh, nhị, nhuỵ, noãn trong bầu */}
    <Damp exact s={w(0)}>
      <group position={[0, -0.1, 0]} scale={1.12}>
        <Part id="perianth"><Perianth25 /></Part>
        <Part id="stamen"><Stamens25 /></Part>
        <Part id="carpel"><Carpel25 /></Part>
        <Part id="ovule"><Ovules25 /></Part>
      </group>
      <Label id="perianth" p={[-3.35, 1.55, .8]} anchor={[-1.85, .75, .4]} />
      <Label id="stamen" p={[3.35, 2.35, .8]} anchor={[.74, 1.42, .5]} />
      <Label id="carpel" p={[3.4, .15, .8]} anchor={[.08, .75, .55]} />
      <Label id="ovule" p={[-3.35, -1.5, .8]} anchor={[-.28, -.72, .8]} onlySelected />
    </Damp>

    {/* GĐ2 — thụ phấn: hạt phấn từ hoa này sang đầu nhuỵ hoa kia */}
    <Damp exact s={w(1)}>
      <Part id="donor_flower"><WholeFlower25 p={[-2.4, -0.5, 0]} s={1.08} /></Part>
      <Part id="receiver_flower"><WholeFlower25 p={[2.4, -0.5, 0]} s={1.08} pale pollenOnStigma /></Part>
      <Part id="pollination">
        <Brush25 p={[.35, 1.35, .75]} s={.95} rot={[0, 0, 2.3]} />
        <PollenGrains25 p={[-.7, .95, .85]} n={55} spread={[1.15, .42, .22]} r={.042} seed={9} />
        <Flow path={[[-2.35, .25, .85], [-1.1, 1.35, .95], [.6, 1.6, .95], [2.35, .3, .85]]} n={18} r={.045} c="#f59e0b" />
      </Part>
      <Label id="pollination" p={[0, 2.95, .8]} anchor={[-.15, 1.7, .9]} />
      <Label id="receiver_flower" p={[3.45, 1.75, .8]} anchor={[2.42, .12, .7]} />
      <Label id="donor_flower" p={[-3.45, 1.75, .8]} anchor={[-2.55, .15, .6]} onlySelected />
    </Damp>

    {/* GĐ3 — thụ tinh kép trong túi phôi của noãn cắt mở */}
    <Damp exact s={w(2)}>
      <Part id="pollen_tube">
        <StigmaStyle25 p={[-3.15, 1.75, 0]} s={.92} />
        <Tube pts={[[-3.3, 2.5, .45], [-2.7, 2.05, .6], [-1.9, 1.62, .68], [-1.18, 1.28, .72], [-1.02, .72, .82], [-1.06, .42, .88]]} r={.062} c="#f59e0b" seg={56} />
        <Flow path={[[-3.25, 2.45, .55], [-2.55, 1.95, .72], [-1.6, 1.45, .8], [-1.08, .95, .9], [-1.05, .5, .95]]} n={7} r={.05} c="#7c3aed" />
        <Sperm25 p={[-.78, .52, .95]} rot={[0, 0, .85]} />
        <Sperm25 p={[-.52, -.02, .95]} rot={[0, 0, 1.15]} />
      </Part>
      <Part id="embryo_sac"><OvuleCut25 p={[-1.05, -0.2, 0]} s={1.02} /></Part>
      <Part id="egg_cell"><group position={[-1.25, .31, .95]} /></Part>
      <Part id="polar_nuclei"><group position={[-1.05, -.38, .95]} /></Part>
      <Tag p={[2.15, 1.55, .8]} tone="rose">1 tinh tử + tế bào trứng → hợp tử 2n</Tag>
      <Arrow a={[.95, 1.32, .85]} b={[-.88, .48, .92]} c="#e11d48" r={.032} />
      <Tag p={[2.15, -1.35, .8]} tone="amber">1 tinh tử + 2 nhân cực → nội nhũ 3n</Tag>
      <Arrow a={[.95, -1.12, .85]} b={[-.72, -.32, .92]} c="#d97706" r={.032} />
      <Label id="pollen_tube" p={[-3.3, -.55, .8]} anchor={[-2.35, 1.85, .7]} />
      <Label id="embryo_sac" p={[-3.3, -2.15, .8]} anchor={[-1.55, -.75, .8]} onlySelected />
      <Label id="egg_cell" p={[2.15, .45, .8]} anchor={[-1.25, .31, .95]} onlySelected />
      <Label id="polar_nuclei" p={[2.15, -2.35, .8]} anchor={[-1.05, -.38, .95]} onlySelected />
    </Damp>

    {/* GĐ4 — quả cắt mịn, hạt nảy mầm, sinh sản sinh dưỡng */}
    <Damp exact s={w(3)}>
      <SoilBlock p={[0, -2.9, -.45]} w={8.8} h={1.25} d={1.1} grains={300} />
      <Part id="fruit"><Fruit25 p={[-2.95, -0.3, .1]} s={1.02} /></Part>
      <Part id="seed"><SeedSprout25 p={[-0.62, -0.72, .45]} s={.98} /></Part>
      <Part id="vegetative">
        <Runner25 p={[2.15, -0.42, 0]} s={.92} />
        <Tuber25 p={[.72, -2.02, .65]} s={.78} />
      </Part>
      <Label id="fruit" p={[-3.05, 2.3, .8]} anchor={[-2.95, .72, .7]} />
      <Label id="seed" p={[-0.62, 1.55, .8]} anchor={[-0.62, .18, .8]} />
      <Label id="vegetative" p={[2.75, 2.3, .8]} anchor={[2.45, .35, .6]} />
    </Damp>
  </group>);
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
