import React from 'react';
import { ModelDef, Part, Label, Tag, Damp, kf } from '../engine';
import { AnchovyPlate, AntibioticPlate, BeerMug, BiogasCut, ClayJar, Fermenter, MicroField, TreatmentTanks } from '../kits/vi-sinh-ung-dung';
import { BuddingYeast, Mould } from '../kits/vi-sinh';
import { KojiDish, PickleJar, SauceBottle, YogurtJar } from '../kits/thuc-pham';
import { PropReal } from '../kits/do-that';
import { NoduleCut, Nodules } from '../kits/than-re';
import { MedVial } from '../kits/mien-dich';
import { CurveArrow } from '../kits/sinh-thai';

const parts: ModelDef['parts'] = [
  { id: 'fermenter', nameVi: 'Bình lên men (công nghệ lên men)', nameEn: 'Fermenter', ipa: '/fəˈmentə/', color: '#0ea5e9', stages: [1], descVi: 'Công nghệ lên men và công nghệ thu hồi sản phẩm là then chốt của công nghệ vi sinh vật: nuôi vi sinh vật trong bình lên men để thu sinh khối, kháng sinh, vaccine, enzyme…', descEn: 'Fermentation and product-recovery technologies are key: microbes are grown in fermenters to make antibiotics, vaccines and enzymes.' },
  { id: 'yeast', nameVi: 'Nấm men – bánh mì, bia', nameEn: 'Yeast – bread, beer, wine', ipa: '/jiːst ˈbred ˈbɪə ˈwaɪn/', color: '#c98a3d', stages: [0], descVi: 'Saccharomyces cerevisiae lên men ethanol: tinh bột → glucose → ethanol + CO₂ (CO₂ làm bột nở, tạo lỗ xốp trong bánh mì).', descEn: 'Saccharomyces cerevisiae carries out ethanol fermentation: glucose → ethanol + CO₂ (the CO₂ makes dough rise).' },
  { id: 'lactic', nameVi: 'VK lactic – sữa chua', nameEn: 'Lactic acid bacteria – yogurt', ipa: '/ˈlæktɪk ˈæsɪd bækˈtɪəriə ˈjɒɡət/', color: '#e8e2d0', stages: [0], descVi: 'Vi khuẩn lactic (Lactobacillus) lên men glucose thành lactic acid → sữa chua, pho mát, dưa chua.', descEn: 'Lactic acid bacteria (Lactobacillus) turn glucose into lactic acid → yogurt, cheese and pickles.' },
  { id: 'soy', nameVi: 'Nấm mốc tương – nước tương', nameEn: 'Koji mould – soy sauce', ipa: '/ˈkəʊdʒi ˈməʊld ˈsɔɪ ˈsɔːs/', color: '#6b4423', stages: [0], descVi: 'Nấm mốc tương Aspergillus oryzae tiết enzyme phân giải ngoại bào, dùng sản xuất nước tương, xì dầu từ đậu nành.', descEn: 'The koji mould Aspergillus oryzae secretes enzymes that digest soybeans to make soy sauce.' },
  { id: 'fishsauce', nameVi: 'Lên men cá – nước mắm', nameEn: 'Fish fermentation – fish sauce', ipa: '/ˈfɪʃ ˌfɜːmenˈteɪʃn ˈfɪʃ ˈsɔːs/', color: '#a8641e', stages: [0], descVi: 'Nước mắm là sản phẩm lên men cá với muối nhờ enzyme phân giải protein trong ruột cá và vi khuẩn ưa mặn – không phải do nấm mốc.', descEn: 'Fish sauce comes from fermenting fish with salt, driven by protein-digesting enzymes in the fish gut and salt-loving bacteria – not mould.' },
  { id: 'medicine', nameVi: 'Y dược: kháng sinh, vaccine', nameEn: 'Medicine: antibiotics, vaccines, insulin', ipa: '/ˈmedsn ˌæntibaɪˈɒtɪks ˈvæksiːnz ˈɪnsjəlɪn/', color: '#c23b54', stages: [1], descVi: 'Sản xuất kháng sinh, vaccine, amino acid, hormone, probiotics; insulin, interferon từ vi khuẩn, nấm men tái tổ hợp; chẩn đoán bằng PCR.', descEn: 'Antibiotics, vaccines, hormones and probiotics; insulin and interferon from recombinant microbes.' },
  { id: 'farming', nameVi: 'Nông nghiệp vi sinh', nameEn: 'Farming: biofertilisers, biopesticides', ipa: '/ˈfɑːmɪŋ ˌbaɪəʊˈfɜːtəlaɪzəz ˌbaɪəʊˈpestɪsaɪdz/', color: '#5d8f3e', stages: [1], descVi: 'Vi sinh vật cố định N₂, chuyển lân khó tiêu thành dễ tiêu, phân giải mùn → phân bón vi sinh; ức chế sâu bệnh → thuốc trừ sâu vi sinh.', descEn: 'Microbes fix nitrogen, release phosphorus and humus nutrients, and control pests.' },
  { id: 'biogas', nameVi: 'Hầm biogas', nameEn: 'Biogas digester', ipa: '/ˈbaɪəʊɡæs daɪˈdʒestə/', color: '#8fae4a', stages: [1], descVi: 'Chất thải chăn nuôi được archaea sinh methane phân giải trong bể kín tạo khí biogas làm chất đốt.', descEn: 'Methane-producing archaea break down manure in a closed tank to make biogas fuel.' },
  { id: 'wastewater', nameVi: 'Xử lí nước thải, tràn dầu', nameEn: 'Wastewater & oil-spill treatment', ipa: '/ˈweɪstwɔːtə ənd ˌɔɪlˈspɪl ˈtriːtmənt/', color: '#2e7d9e', stages: [1], descVi: 'Bể hiếu khí, thiếu khí, kị khí với hệ vi sinh vật riêng chuyển chất thải thành CH₄, CO₂; vi khuẩn Alcanivorax borkumensis "ăn" dầu.', descEn: 'Aerobic and anaerobic tanks convert waste into CH₄ and CO₂; Alcanivorax borkumensis breaks down oil.' },
];

/** Bài 22. Hàng trên là vi sinh vật dưới kính hiển vi, hàng dưới là sản phẩm tương ứng. */
const X = [-3.75, -1.25, 1.25, 3.75];
const Down: React.FC<{ x: number }> = ({ x }) => <CurveArrow pts={[[x, 0.55, 0.2], [x, 0.35, 0.2], [x, 0.08, 0.2]]} c="#7a8791" r={0.028} />;

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* ============ Thực phẩm lên men ============ */}
      <Damp exact s={w(0)}>
        <Part id="yeast"><MicroField p={[X[0], 1.45, 0]} s={0.52} n={0}><BuddingYeast p={[-0.05, 0, 0.25]} s={0.66} bud={0.6} /></MicroField><Down x={X[0]} />
          <PropReal id="wooden_cutting_board" size={2.25} p={[X[0], -1.75, 0]} /><PropReal id="croissant" size={1.2} p={[X[0] - 0.42, -1.58, 0.25]} /><BeerMug p={[X[0] + 0.62, -1.58, -0.05]} s={0.92} /></Part>
        <Part id="lactic"><MicroField p={[X[1], 1.45, 0]} s={0.52} n={46} w={0.1} seed={11} c="#8a6fc0" c2="#6a4fa0" /><Down x={X[1]} />
          <YogurtJar p={[X[1] - 0.55, -1.72, 0]} s={0.78} /><PickleJar p={[X[1] + 0.58, -1.72, 0]} s={0.78} /></Part>
        <Part id="soy"><MicroField p={[X[2], 1.45, 0]} s={0.52} n={0}><Mould p={[-0.05, -1.05, 0.2]} s={1.0} c="#b3ae4a" /></MicroField><Down x={X[2]} />
          <SauceBottle p={[X[2] - 0.42, -1.72, 0]} s={0.78} text="NƯỚC TƯƠNG" /><KojiDish p={[X[2] + 0.55, -1.72, 0.25]} s={0.72} /></Part>
        <Part id="fishsauce"><MicroField p={[X[3], 1.45, 0]} s={0.52} n={40} w={0.085} seed={13} c="#c9805a" c2="#a85f3f" /><Down x={X[3]} />
          <ClayJar p={[X[3] - 0.5, -1.72, -0.15]} s={0.95} /><SauceBottle p={[X[3] + 0.62, -1.72, 0]} s={0.72} text="NƯỚC MẮM" c="#7a2f0c" /><AnchovyPlate p={[X[3] - 0.05, -1.75, 0.85]} s={0.7} rot={[0.12, 0, 0]} /></Part>
        <Tag show={stage === 0} p={[X[0], -2.25, 0.7]} tone="slate">Bánh mì, bia</Tag>
        <Tag show={stage === 0} p={[X[1], -2.25, 0.7]} tone="slate">Sữa chua, dưa chua</Tag>
        <Tag show={stage === 0} p={[X[2], -2.25, 0.7]} tone="slate">Nước tương từ đậu nành</Tag>
        <Tag show={stage === 0} p={[X[3], -2.45, 0.9]} tone="rose">Cá và muối, không phải nấm mốc</Tag>
        <Label id="yeast" p={[X[0], 2.7, 0.5]} anchor={[X[0], 2.1, 0.15]} />
        <Label id="lactic" p={[X[1], 2.7, 0.5]} anchor={[X[1], 2.1, 0.15]} />
        <Label id="soy" p={[X[2], 2.7, 0.5]} anchor={[X[2], 2.1, 0.15]} />
        <Label id="fishsauce" p={[X[3], 2.7, 0.5]} anchor={[X[3], 2.1, 0.15]} />
      </Damp>

      {/* ============ Ứng dụng khác ============ */}
      <Damp exact s={w(1)}>
        <Part id="fermenter"><Fermenter p={[-3.85, 0.05, 0]} s={0.98} rot={[0, 0.12, 0]} /></Part>
        <Part id="medicine"><AntibioticPlate p={[-0.95, 1.0, 0]} s={0.72} rot={[0.95, 0, 0]} /><MedVial p={[0.42, 1.15, 0]} s={0.82} title="VACCINE" /></Part>
        <Part id="farming"><Nodules p={[2.45, 0.75, 0]} s={0.92} /><NoduleCut p={[4.05, 1.2, 0]} s={0.72} /></Part>
        <Part id="biogas"><BiogasCut p={[-0.35, -1.45, 0]} s={0.78} rot={[0.12, 0.05, 0]} /></Part>
        <Part id="wastewater"><TreatmentTanks p={[3.45, -2.15, 0]} s={0.72} rot={[0.14, -0.08, 0]} /></Part>
        <Tag show={stage === 1} p={[-0.95, 0.12, 0.6]} tone="slate">Kháng sinh ức chế vi khuẩn xung quanh</Tag>
        <Tag show={stage === 1} p={[4.05, 0.12, 0.6]} tone="slate">Nốt sần: vi khuẩn cố định N₂</Tag>
        <Tag show={stage === 1} p={[-0.35, -2.85, 0.6]} tone="slate">Khí methane làm chất đốt</Tag>
        <Tag show={stage === 1} p={[3.45, -2.62, 0.7]} tone="slate">Bể kị khí, thiếu khí, hiếu khí</Tag>
        <Label id="fermenter" p={[-3.7, 2.85, 0.5]} anchor={[-3.6, 1.55, 0.7]} />
        <Label id="medicine" p={[-0.4, 2.55, 0.5]} anchor={[-0.75, 1.35, 0.4]} />
        <Label id="farming" p={[3.3, 2.75, 0.5]} anchor={[2.55, 1.55, 0.25]} />
        <Label id="biogas" p={[-1.05, -0.38, 0.6]} anchor={[-0.6, -1.35, 0.1]} />
        <Label id="wastewater" p={[4.35, -0.6, 0.6]} anchor={[3.75, -1.4, 0.1]} />
      </Damp>
    </group>
  );
};

const def: ModelDef = {
  id: 'm22_microbe_applications',
  titleVi: 'Vai trò và ứng dụng của vi sinh vật',
  titleEn: 'Roles and applications of microorganisms',
  source: 'SGK Sinh học 10 KNTT – Bài 22, tr. 131–137',
  parts,
  stages: [
    { titleVi: 'Thực phẩm lên men', titleEn: 'Fermented foods', descVi: 'Nấm men làm bánh mì, rượu; vi khuẩn lactic làm sữa chua, dưa muối; nấm mốc tương làm nước tương; nước mắm từ cá + muối (không phải nấm mốc).', descEn: 'Yeast makes bread and wine; lactic bacteria make yogurt and pickles; koji mould makes soy sauce; fish sauce comes from fish and salt, not mould.' },
    { titleVi: 'Ứng dụng khác của vi sinh vật', titleEn: 'Other applications', descVi: 'Bình lên men công nghiệp, y dược, nông nghiệp vi sinh, hầm biogas và xử lí nước thải, tràn dầu.', descEn: 'Industrial fermenters, medicine, farming, biogas and wastewater treatment.' },
  ],
  Scene,
  timeline: true,
  sceneCuts: [0], // chuyển cảnh sạch, không morph: thực phẩm lên men → ứng dụng khác là cảnh khác nhau
  camera: [0, 0.1, 9.8],
  real: true,
  theme: 'daylight',
  autoRotate: false,
};
export default def;
