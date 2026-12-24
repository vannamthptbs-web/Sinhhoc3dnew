import React from 'react';
import { ModelDef, Part, Label, Arrow, Damp, Tube, kf } from '../engine';
import { LeafReal } from '../kits/plant';
import {
  SoilProfile, CuttingStem, RootCluster, AirLayerUnit, GraftUnit, CambiumMark,
  FlowerUnit, Tweezers, PaperBagUnit, PollenBrush, YoungPlant, FruitBranch, ResultsBoard,
} from '../kits/c4-bai26';

/* Mỗi bộ phận chỉ thuộc một giai đoạn; mỗi giai đoạn hiện đúng 3 nhãn,
   đặt ở mép trống phía trên/dưới, đường dẫn tới đúng vật. */
import { PaperBag, FruitingBranch } from '../kits/thuc-hanh';
const parts: ModelDef['parts'] = [
  { id: 'cutting', nameVi: 'Giâm cành', nameEn: 'Stem cutting', ipa: '/ˈstem ˈkʌtɪŋ/', color: '#16a34a', stages: [0], descVi: 'Đoạn cành bánh tẻ có mắt ngủ, cắt vát đầu dưới, tỉa bớt lá rồi cắm vào đất ẩm nơi râm mát.', descEn: 'A semi-woody stem piece with buds, trimmed of leaves and planted in moist soil.' },
  { id: 'adventitious_root', nameVi: 'Rễ bất định', nameEn: 'Adventitious roots', ipa: '/ˌædvənˈtɪʃəs ruːts/', color: '#b45309', stages: [0], descVi: 'Rễ trắng mọc từ các đốt thân chôn trong đất, phân nhánh kèm lông hút để hút nước nuôi chồi mới.', descEn: 'White roots growing from buried stem nodes, branching with root hairs to absorb water.' },
  { id: 'moist_soil', nameVi: 'Đất ẩm, tơi xốp', nameEn: 'Moist loose soil', ipa: '/mɔɪst luːs sɔɪl/', color: '#92400e', stages: [0], descVi: 'Đất giữ ẩm vừa phải, không úng: mặt cắt đất cho thấy rễ lan trong các lớp đất.', descEn: 'Soil kept moist but not waterlogged; the cut face shows roots spreading through the layers.' },
  { id: 'air_layering', nameVi: 'Chiết cành', nameEn: 'Air layering', ipa: '/eə ˈleɪərɪŋ/', color: '#0d9488', stages: [1], descVi: 'Khoanh vỏ, cạo sạch tầng sinh gỗ, bó bầu đất ẩm bọc nilon trong và buộc chặt hai đầu; rễ trắng mọc trong bầu ngay trên cây mẹ.', descEn: 'Ring the bark, scrape the cambium, wrap a moist soil ball in clear plastic and tie both ends; white roots grow inside the ball on the mother plant.' },
  { id: 'grafting', nameVi: 'Ghép cành', nameEn: 'Grafting', ipa: '/ˈɡrɑːftɪŋ/', color: '#65a30d', stages: [1], descVi: 'Cành ghép vát nêm cắm vào gốc ghép đã chẻ, dây quấn chặt giữ ẩm vết ghép; mắt ghép nảy chồi khi mô liền nhau.', descEn: 'A wedge-cut scion is inserted into the split rootstock and bound tightly to keep the union moist.' },
  { id: 'cambium', nameVi: 'Tầng sinh gỗ', nameEn: 'Cambium', ipa: '/ˈkæmbiəm/', color: '#84cc16', stages: [1], descVi: 'Lớp tế bào phân chia mỏng giữa gỗ và vỏ; tầng sinh gỗ của cành ghép phải áp sát tầng sinh gỗ của gốc ghép thì ghép mới thành công.', descEn: 'The thin dividing layer between wood and bark; the cambium of scion and rootstock must touch for grafting to succeed.' },
  { id: 'emasculation', nameVi: 'Khử đực bằng kẹp', nameEn: 'Emasculation with tweezers', ipa: '/ɪˌmæskjəˈleɪʃn wɪð ˈtwiːzəz/', color: '#db2777', stages: [2], descVi: 'Dùng kẹp gắp bỏ bao phấn trước khi bao phấn chín, tránh làm tổn thương nhụy, để hoa không tự thụ phấn.', descEn: 'Use tweezers to remove the anthers before they mature, without damaging the pistil, so the flower cannot self-pollinate.' },
  { id: 'isolation_bag', nameVi: 'Bao giấy cách li', nameEn: 'Paper isolation bag', ipa: '/ˈpeɪpə ˌaɪsəˈleɪʃn bæɡ/', color: '#0284c7', stages: [2], descVi: 'Bao giấy trùm hoa đã khử đực, buộc chặt ở cuống, treo thẻ ghi giống mẹ, giống bố và ngày bao để ngăn hạt phấn lạ, côn trùng.', descEn: 'Cover the emasculated flower with a paper bag tied at the stalk, with a tag recording the parents and the date.' },
  { id: 'artificial_pollination', nameVi: 'Quét phấn bằng chổi', nameEn: 'Brushing on pollen', ipa: '/ˈbrʌʃɪŋ ɒn ˈpɒlən/', color: '#f59e0b', stages: [2], descVi: 'Khi đầu nhụy tiết chất dính, dùng chổi mềm quét hạt phấn chín của cây bố lên đầu nhụy, rồi bao lại và ghi thẻ.', descEn: 'When the stigma is sticky, brush ripe pollen from the father plant onto it, then rebag and label.' },
  { id: 'young_plant', nameVi: 'Cây con sống', nameEn: 'Surviving young plant', ipa: '/səˈvaɪvɪŋ jʌŋ plɑːnt/', color: '#16a34a', stages: [3], descVi: 'Cành đã ra rễ, ra chồi và sống độc lập sau khi tách khỏi cây mẹ hoặc đem trồng.', descEn: 'A rooted cutting with new shoots living independently after planting.' },
  { id: 'fruit_set', nameVi: 'Đậu quả', nameEn: 'Fruit set', ipa: '/fruːt set/', color: '#ea580c', stages: [3], descVi: 'Bầu hoa được thụ phấn lớn dần thành quả non; đếm số hoa đậu quả để tính tỉ lệ.', descEn: 'The pollinated ovary grows into a young fruit; count set fruits to work out the rate.' },
  { id: 'results_chart', nameVi: 'Bảng kết quả', nameEn: 'Results chart', ipa: '/rɪˈzʌlts tʃɑːt/', color: '#0369a1', stages: [3], descVi: 'Ghi ngày, số cành hoặc hoa thí nghiệm, số thành công và tỉ lệ phần trăm; giải thích nguyên nhân thành công, thất bại.', descEn: 'Record dates, numbers tried, numbers succeeding and percentages, and explain the causes.' },
];

const Scene: ModelDef['Scene'] = ({ t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* Giai đoạn 1 — Giâm cành: mới cắm -> ra rễ bất định trong đất cắt mở */}
      <Damp exact s={w(0)}>
        <Part id="moist_soil">
          <SoilProfile p={[-2.5, -0.72, 0]} w={3} h={2} seed={5} />
          <SoilProfile p={[2.35, -0.72, 0]} w={3} h={2} seed={11} />
        </Part>
        <Part id="cutting">
          <CuttingStem p={[-2.5, -0.72, 0.52]} seed={3} />
          <CuttingStem p={[2.35, -0.72, 0.52]} seed={4} shoot />
        </Part>
        <Part id="adventitious_root">
          <RootCluster p={[2.35, -0.72, 0.56]} nodes={[-0.42, -0.95, -1.42]} spread={1.18} depth={1.05} seed={9} n={11} box={[1.36, 1.86]} />
        </Part>
        <Arrow a={[-0.78, 0.25, 0.7]} b={[0.58, 0.25, 0.7]} c="#16a34a" r={0.055} />
        <Label id="cutting" p={[-3.3, 2.5, 0.9]} anchor={[-2.55, 0.72, 0.62]} />
        <Label id="moist_soil" p={[-2.6, -3.28, 0.9]} anchor={[-3.3, -2.35, 0.55]} />
        <Label id="adventitious_root" p={[2.45, -3.28, 0.9]} anchor={[3.05, -2.05, 0.66]} />
      </Damp>

      {/* Giai đoạn 2 — Chiết cành (khoanh vỏ + bầu nilon có rễ) và ghép cành */}
      <Damp exact s={w(1)}>
        <Part id="air_layering">
          <AirLayerUnit p={[-2.3, 0.35, 0]} rot={[0, 0, 0.34]} s={0.88} />
        </Part>
        <Part id="grafting">
          <GraftUnit p={[2.75, -0.55, 0]} s={1.05} />
        </Part>
        <Part id="cambium">
          <CambiumMark p={[2.75, -0.55, 0]} s={1.05} />
        </Part>
        <Label id="air_layering" p={[-3.25, 2.68, 0.9]} anchor={[-2.28, 0.48, 0.62]} />
        <Label id="grafting" p={[3.3, 2.72, 0.9]} anchor={[2.88, 1.32, 0.55]} />
        <Label id="cambium" p={[2.75, -2.92, 0.9]} anchor={[2.92, 0.55, 0.62]} />
      </Damp>

      {/* Giai đoạn 3 — Khử đực bằng kẹp -> bao giấy -> chổi quét phấn */}
      <Damp exact s={w(2)}>
        <Part id="emasculation">
          <FlowerUnit p={[-3.05, 0.35, 0]} s={0.92} anthers="part" />
          <Tweezers p={[-1.95, 1.55, 0.72]} rot={[0, 0, -0.7]} s={0.9} />
        </Part>
        <Part id="isolation_bag">
          <PaperBag p={[0, 0.55, 0]} s={1.02} /><LeafReal p={[0.02, -0.95, 0]} rot={[0.1, 0.2, 2.7]} s={0.5} len={1.5} wid={0.76} variant={0} droop={0.35} petiole={0.3} /><LeafReal p={[0.02, -0.75, 0]} rot={[0, -0.2, 0.4]} s={0.46} len={1.5} wid={0.76} variant={1} droop={0.35} petiole={0.3} /><Tube pts={[[0, -0.25, 0], [0.03, -0.9, 0], [0, -1.55, 0]]} r={0.045} c="#6d9448" />
        </Part>
        <Part id="artificial_pollination">
          <FlowerUnit p={[3.05, 0.35, 0]} s={0.92} anthers="none" petalC="#fda4af" />
          <PollenBrush p={[2.88, 1.63, 0.58]} rot={[0, 0, 0.55]} s={0.95} />
        </Part>
        <Arrow a={[-1.72, -2.05, 0.6]} b={[-1.18, -2.05, 0.6]} c="#0284c7" r={0.045} />
        <Arrow a={[1.18, -2.05, 0.6]} b={[1.72, -2.05, 0.6]} c="#f59e0b" r={0.045} />
        <Label id="emasculation" p={[-3.05, 2.88, 0.9]} anchor={[-2.42, 1.05, 0.82]} />
        <Label id="isolation_bag" p={[0, 2.88, 0.9]} anchor={[0, 1.62, 0.5]} />
        <Label id="artificial_pollination" p={[3.05, 2.88, 0.9]} anchor={[3.08, 1.42, 0.68]} />
      </Damp>

      {/* Giai đoạn 4 — Cây con sống, đậu quả, bảng kết quả cột chữ nhật */}
      <Damp exact s={w(3)}>
        <Part id="young_plant">
          <YoungPlant p={[-3.45, -0.75, 0]} />
        </Part>
        <Part id="fruit_set">
          <FruitingBranch p={[-2.12, 0.98, 0.28]} s={0.95} />
        </Part>
        <Part id="results_chart">
          <ResultsBoard p={[1.55, 0.15, -0.15]} />
        </Part>
        <Label id="young_plant" p={[-3.62, 2.68, 0.9]} anchor={[-3.42, 0.92, 0.5]} />
        <Label id="fruit_set" p={[-1.68, 2.68, 0.9]} anchor={[-2.44, 0.85, 0.6]} />
        <Label id="results_chart" p={[1.72, 2.78, 0.9]} anchor={[1.55, 1.98, 0.3]} />
      </Damp>
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m26_propagation_pollination_lab',
  titleVi: 'Thực hành nhân giống vô tính và thụ phấn cho cây',
  titleEn: 'Practical: Vegetative Propagation and Pollination',
  source: 'SGK Sinh học 11 KNTT – Bài 26',
  parts,
  stages: [
    { titleVi: 'Giâm cành', titleEn: 'Stem cuttings', descVi: 'Cắt cành bánh tẻ có mắt ngủ, tỉa bớt lá, cắm đất ẩm nơi râm mát; rễ bất định mọc từ đốt thân trong đất, chồi mới nảy ở mắt trên.', descEn: 'Plant semi-woody cuttings in moist soil; adventitious roots grow from buried nodes and new shoots sprout.' },
    { titleVi: 'Chiết cành và ghép cành', titleEn: 'Air layering and grafting', descVi: 'Chiết: khoanh vỏ, bó bầu đất ẩm bọc nilon cho ra rễ trên cây mẹ. Ghép: cành ghép áp sát gốc ghép, dây quấn chặt, tầng sinh gỗ hai phần tiếp xúc khít.', descEn: 'Layer a ringed branch in a wrapped soil ball; graft a scion onto a rootstock with cambium layers touching and the union bound.' },
    { titleVi: 'Thụ phấn nhân tạo', titleEn: 'Artificial pollination', descVi: 'Khử đực bằng kẹp, bao giấy cách li kèm thẻ ghi, quét phấn chín lên đầu nhụy bằng chổi mềm, bao lại sau thụ phấn.', descEn: 'Emasculate with tweezers, cover with a labelled paper bag, brush ripe pollen onto the stigma, then rebag.' },
    { titleVi: 'Kết quả thực hành', titleEn: 'Practical results', descVi: 'Đếm cành ra rễ, cây con sống, hoa đậu quả; lập bảng tỉ lệ phần trăm và giải thích nguyên nhân. Rửa tay, khử trùng dụng cụ sau thực hành.', descEn: 'Count rooted cuttings, surviving plants and set fruits; chart the percentages and explain the causes. Wash hands and sterilise tools afterwards.' },
  ],
  Scene,
  camera: [0, 0.1, 10.6],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
};
export default def;
