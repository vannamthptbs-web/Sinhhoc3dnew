import React from 'react';
import { ModelDef, Part, Label, Tube, Flow, Tag, Arrow, Damp, kf } from '../engine';
import { CuttingReal, AirLayerReal, GraftReal, FlowerCutReal, FruitCutReal, BrushReal, BagReal, BarChartReal } from '../kits/c4';
import { PlantReal, SoilBlock, GlassBeaker } from '../kits/plant';

const parts: ModelDef['parts'] = [
  { id: 'cutting', nameVi: 'Giâm cành', nameEn: 'Stem cutting', ipa: '/ˈkʌtɪŋ/', color: '#16a34a', stages: [0], descVi: 'Đoạn cành bánh tẻ có mắt ngủ cắm vào đất ẩm, tỉa bớt lá giảm thoát hơi nước, ra rễ bất định.', descEn: 'A semi-woody stem piece planted in moist soil forms adventitious roots.' },
  { id: 'adventitious_root', nameVi: 'Rễ bất định', nameEn: 'Adventitious root', ipa: '/ˌædvənˈtɪʃəs ruːt/', color: '#b45309', stages: [0, 1, 3], descVi: 'Rễ mọc từ thân cành giâm hoặc vết chiết, hút nước nuôi cây con.', descEn: 'Roots growing from the stem of a cutting or layered branch.' },
  { id: 'air_layering', nameVi: 'Chiết cành', nameEn: 'Air layering', ipa: '/eə ˈleɪərɪŋ/', color: '#0d9488', stages: [1], descVi: 'Khoanh vỏ, cạo tầng sinh gỗ, bó bầu đất ẩm trên cành còn nối cây mẹ cho ra rễ rồi cắt trồng.', descEn: 'Rooting a ringed branch on the mother plant before cutting it off.' },
  { id: 'grafting', nameVi: 'Ghép cành, ghép mắt', nameEn: 'Grafting', ipa: '/ˈɡrɑːftɪŋ/', color: '#65a30d', stages: [1], descVi: 'Cành ghép hoặc mắt ghép nối vào gốc ghép, tầng sinh gỗ hai phần tiếp xúc khít, buộc giữ ẩm.', descEn: 'Joining a scion or bud onto a rootstock with cambium layers touching.' },
  { id: 'cambium', nameVi: 'Tầng sinh gỗ', nameEn: 'Cambium', ipa: '/ˈkæmbiəm/', color: '#84cc16', stages: [1], descVi: 'Lớp tế bào phân chia giữa gỗ và vỏ; tiếp xúc khít là điều kiện ghép thành công.', descEn: 'The dividing layer between wood and bark; contact is key to grafting.' },
  { id: 'emasculation', nameVi: 'Khử đực', nameEn: 'Emasculation', ipa: '/ɪˌmæskjəˈleɪʃn/', color: '#db2777', stages: [2], descVi: 'Gắp bỏ bao phấn trước khi chín để tránh tự thụ phấn khi lai hoa lưỡng tính.', descEn: 'Removing anthers before maturity to prevent self-pollination.' },
  { id: 'isolation_bag', nameVi: 'Túi bao cách li', nameEn: 'Isolation bag', ipa: '/ˌaɪsəˈleɪʃn bæɡ/', color: '#0284c7', stages: [2, 3], descVi: 'Bao hoa đã khử đực và sau thụ phấn để ngăn hạt phấn lạ, côn trùng; ghi thẻ giống, ngày.', descEn: 'Bagging the flower to keep out unwanted pollen and insects.' },
  { id: 'artificial_pollination', nameVi: 'Thụ phấn nhân tạo', nameEn: 'Artificial pollination', ipa: '/ˌɑːtɪˈfɪʃl ˌpɒləˈneɪʃn/', color: '#f59e0b', stages: [2], descVi: 'Quét hạt phấn chín lên đầu nhụy tiết chất dính bằng bút lông mềm, đúng thời điểm.', descEn: 'Applying ripe pollen to a receptive stigma by hand.' },
  { id: 'fruit_set', nameVi: 'Đậu quả, cây con sống', nameEn: 'Fruit set and survival', ipa: '/fruːt set/', color: '#ea580c', stages: [3], descVi: 'Kết quả ghi chép: tỉ lệ cành ra rễ, sống, hoa đậu quả và giải thích nguyên nhân thành công, thất bại.', descEn: 'Recording rooting, survival and fruit set rates with explanations.' },
  { id: 'safety', nameVi: 'An toàn thực hành', nameEn: 'Practical safety', ipa: '/ˈpræktɪkl ˈseɪfti/', color: '#7c3aed', stages: [0, 1, 2, 3], descVi: 'Cắt hướng ra ngoài, khử trùng dao kéo, đeo găng, tránh dị ứng phấn, rửa tay sau thực hành.', descEn: 'Cut away from the body, sterilise tools, wear gloves and wash hands.' },
];

const Scene: ModelDef['Scene'] = ({ t }) => {
  const w = (i: number) => kf(t, [0,1,2,3].map(k => k === i ? 1 : 0));
  return (<group>
    <Damp exact s={w(0)}>
      <Part id="cutting"><CuttingReal p={[-2.5, -.2, 0]} s={1.25} roots={0} /></Part>
      <Arrow a={[-1, .3, .6]} b={[.1, .3, .6]} c="#16a34a" r={.06} />
      <Part id="adventitious_root"><CuttingReal p={[2.2, -.2, 0]} s={1.25} roots={1} /></Part>
      <Tag p={[0, -2.55, .7]} tone="emerald">đất ẩm · râm mát · tỉa bớt lá</Tag>
      <Label id="cutting" p={[-2.7, 2.7, .8]} anchor={[-2.5, 1.2, .5]} />
      <Label id="adventitious_root" p={[2.6, 2.7, .8]} anchor={[2.2, -1.6, .6]} />
    </Damp>
    <Damp exact s={w(1)}>
      <Part id="air_layering"><AirLayerReal p={[-2.35, -.25, 0]} s={1.2} /></Part>
      <Part id="grafting"><GraftReal p={[2.45, -.3, 0]} s={1.25} /></Part>
      <Label id="air_layering" p={[-2.7, 2.8, .8]} anchor={[-2.4, .1, .6]} />
      <Label id="grafting" p={[2.8, 2.8, .8]} anchor={[2.5, .9, .6]} />
      <Label id="cambium" p={[2.8, -2.5, .8]} anchor={[2.45, -.05, .6]} onlySelected />
    </Damp>
    <Damp exact s={w(2)}>
      <Part id="emasculation"><FlowerCutReal p={[-2.6, -.65, 0]} s={1.2} /></Part>
      <Part id="isolation_bag"><BagReal p={[.15, .15, .35]} s={1.15} /></Part>
      <Part id="artificial_pollination">
        <FlowerCutReal p={[2.75, -.65, 0]} s={1.2} petalC="#fda4af" />
        <BrushReal p={[1.65, 1.15, .8]} s={.95} rot={[0, 0, 2.35]} />
      </Part>
      <Tag p={[0, -2.6, .7]} tone="amber">khử đực → bao cách li → quét phấn → bao lại, ghi thẻ</Tag>
      <Label id="emasculation" p={[-3, 2.4, .8]} anchor={[-2.7, .9, .6]} />
      <Label id="isolation_bag" p={[.1, 2.8, .8]} anchor={[.1, 1.2, .7]} onlySelected />
      <Label id="artificial_pollination" p={[3.2, 2.6, .8]} anchor={[2.8, .9, .7]} />
    </Damp>
    <Damp exact s={w(3)}>
      <SoilBlock p={[0, -2.8, -.3]} w={8.8} h={1.4} d={1.1} grains={300} />
      <Part id="fruit_set">
        <PlantReal p={[-2.8, -1.85, 0]} s={.9} soil={false} leaves={7} seed={71} />
        <FruitCutReal p={[-.85, -.9, .5]} s={.85} />
        <BarChartReal p={[1.65, .35, .2]} s={1.05} vals={[.5, .75, .65, .92]} />
      </Part>
      <Part id="safety"><GlassBeaker p={[3.55, -1.55, .5]} s={.9} /></Part>
      <Tag p={[1.65, 2.25, .8]} tone="sky">tỉ lệ ra rễ · sống · đậu quả</Tag>
      <Label id="fruit_set" p={[-2.4, 2.2, .8]} anchor={[-1.6, -.5, .7]} />
      <Label id="safety" p={[3.55, .4, .8]} anchor={[3.55, -1.2, .7]} onlySelected />
    </Damp>
  </group>);
};

const def: ModelDef = {
  id: 'b11_m26_propagation_pollination_lab',
  titleVi: 'Thực hành nhân giống vô tính và thụ phấn cho cây',
  titleEn: 'Practical: Vegetative Propagation and Pollination',
  source: 'SGK Sinh học 11 KNTT – Bài 26',
  parts,
  stages: [
    { titleVi: 'Giâm cành', titleEn: 'Stem cuttings', descVi: 'Cắt cành bánh tẻ có mắt ngủ, tỉa bớt lá, cắm đất ẩm nơi râm mát; theo dõi rễ bất định và chồi mới.', descEn: 'Plant semi-woody cuttings in moist soil and watch for roots and shoots.' },
    { titleVi: 'Chiết cành và ghép', titleEn: 'Air layering and grafting', descVi: 'Chiết khoanh vỏ bó bầu ẩm trên cây mẹ; ghép cho tầng sinh gỗ tiếp xúc khít, buộc giữ ẩm vết ghép.', descEn: 'Layer ringed branches and graft with cambium layers touching.' },
    { titleVi: 'Thụ phấn nhân tạo', titleEn: 'Artificial pollination', descVi: 'Khử đực, bao cách li, quét phấn chín lên đầu nhụy đúng thời điểm, bao lại và ghi thẻ.', descEn: 'Emasculate, bag, apply ripe pollen, rebag and label.' },
    { titleVi: 'Kết quả và an toàn', titleEn: 'Results and safety', descVi: 'Ghi tỉ lệ ra rễ, sống, đậu quả, giải thích nguyên nhân; rửa tay, khử trùng dụng cụ, thu gom rác.', descEn: 'Record success rates, explain causes, and clean up safely.' },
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
