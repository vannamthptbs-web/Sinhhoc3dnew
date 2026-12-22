import React from 'react';
import { ModelDef, Part, Label, Flow, Tag, Arrow, Damp, kf } from '../engine';
import { SunGlow } from '../kits/nature';
import { SpiderReal, WebReal, FlyReal, EggSac, DogReal, BellReal, MeatBowl, LeverReal, DuckReal, ScarecrowReal, BeeReal, HoneycombReal, GooseReal, GroundReal, TreeReal, TerritoryMark } from '../kits/c2-behaviour';

const parts: ModelDef['parts'] = [
  { id: 'innate', nameVi: 'Tập tính bẩm sinh', nameEn: 'Innate behaviour', ipa: '/ɪˈneɪt bɪˈheɪvjə/', color: '#7c3aed', stages: [0], descVi: 'Sinh ra đã có, di truyền từ bố mẹ, đặc trưng cho loài, tương đối ổn định, không cần học tập.', descEn: 'Present at birth, inherited, typical of the species and relatively stable.' },
  { id: 'spider_web', nameVi: 'Nhện giăng tơ', nameEn: 'Spider web building', ipa: '/ˈspaɪdə web/', color: '#64748b', stages: [0], descVi: 'Ví dụ tập tính bẩm sinh: nhện giăng lưới tơ để bắt mồi mà không cần học từ bố mẹ.', descEn: 'An innate behaviour: spiders build webs to catch prey without learning.' },
  { id: 'instinct', nameVi: 'Bản năng', nameEn: 'Instinct', ipa: '/ˈɪnstɪŋkt/', color: '#a855f7', stages: [0], descVi: 'Kiểu tập tính di truyền giúp con non phản ứng đúng ngay từ khi mới sinh, như bú mẹ, há miệng đòi ăn.', descEn: 'Inherited behaviour patterns that help newborns respond correctly.' },
  { id: 'conditioning', nameVi: 'Điều kiện hoá', nameEn: 'Conditioning', ipa: '/kənˈdɪʃənɪŋ/', color: '#db2777', stages: [1], descVi: 'Học bằng liên hệ giữa kích thích, hành vi và phần thưởng hoặc hình phạt; cơ sở huấn luyện vật nuôi.', descEn: 'Learning by association between stimulus, behaviour and reward or punishment.' },
  { id: 'bell', nameVi: 'Kích thích có điều kiện', nameEn: 'Conditioned stimulus', ipa: '/kənˈdɪʃnd ˈstɪmjələs/', color: '#f59e0b', stages: [1], descVi: 'Tiếng chuông báo hiệu thức ăn trở thành kích thích có điều kiện làm chó tiết nước bọt.', descEn: 'A bell signalling food becomes a conditioned stimulus for salivation.' },
  { id: 'reward', nameVi: 'Phần thưởng', nameEn: 'Reward', ipa: '/rɪˈwɔːd/', color: '#ea580c', stages: [1], descVi: 'Thức ăn, lời khen đúng lúc củng cố hành vi mong muốn trong điều kiện hoá thao tác.', descEn: 'Food or praise given at the right time reinforces desired behaviour.' },
  { id: 'imprinting', nameVi: 'In dấu', nameEn: 'Imprinting', ipa: '/ɪmˈprɪntɪŋ/', color: '#0284c7', stages: [2], descVi: 'Con non mới nở ghi nhớ và đi theo vật chuyển động đầu tiên nhìn thấy, thường là mẹ, trong giai đoạn nhạy cảm ngắn.', descEn: 'Young animals follow the first moving object they see during a sensitive period.' },
  { id: 'habituation', nameVi: 'Học quen', nameEn: 'Habituation', ipa: '/həˌbɪtʃuˈeɪʃn/', color: '#0d9488', stages: [2], descVi: 'Giảm dần đáp ứng với kích thích lặp lại vô hại, ví dụ chim không còn sợ bù nhìn.', descEn: 'A gradual decrease in response to a repeated harmless stimulus.' },
  { id: 'observational', nameVi: 'Học qua quan sát', nameEn: 'Observational learning', ipa: '/ˌɒbzəˈveɪʃənl ˈlɜːnɪŋ/', color: '#16a34a', stages: [2], descVi: 'Con non học kiếm ăn, tránh kẻ thù bằng quan sát, bắt chước bố mẹ và đồng loại.', descEn: 'Young animals learn by watching and imitating parents and others.' },
  { id: 'social', nameVi: 'Tập tính xã hội', nameEn: 'Social behaviour', ipa: '/ˈsəʊʃl bɪˈheɪvjə/', color: '#f472b6', stages: [3], descVi: 'Sống thành đàn, hợp tác kiếm ăn, bảo vệ nhau, phân công lao động như đàn ong, kiến.', descEn: 'Living in groups, cooperating in feeding, defence and division of labour.' },
  { id: 'migration', nameVi: 'Di cư', nameEn: 'Migration', ipa: '/maɪˈɡreɪʃn/', color: '#0369a1', stages: [3], descVi: 'Di chuyển theo mùa tới nơi sống thuận lợi hơn về thức ăn, khí hậu, sinh sản.', descEn: 'Seasonal movement to habitats with better food, climate or breeding conditions.' },
  { id: 'territorial', nameVi: 'Bảo vệ lãnh thổ', nameEn: 'Territorial behaviour', ipa: '/ˌterɪˈtɔːriəl/', color: '#dc2626', stages: [3], descVi: 'Đánh dấu, bảo vệ khu vực sống, kiếm ăn, sinh sản trước cá thể cùng loài khác.', descEn: 'Marking and defending an area for feeding and breeding.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <TreeReal p={[-3.9,-1.15,-0.7]} s={1.05}/><TreeReal p={[4.0,-1.25,-0.8]} s={0.95}/>
        <Part id="spider_web"><WebReal p={[0,0.25,0]} R={2.75}/><FlyReal p={[1.8,1.25,0.35]} s={0.8}/>
          <Tag show={stage===0} p={[2.9,-2.15,0]} tone="slate">Lưới tơ bắt mồi</Tag></Part>
        <Part id="innate"><SpiderReal p={[-0.45,-0.25,0.55]} s={1.05}/>
          <Tag show={stage===0} p={[-2.8,-2.35,0]} tone="slate">Sinh ra đã biết giăng tơ</Tag></Part>
        <Part id="instinct"><EggSac p={[-2.35,-2.15,0.5]} s={1.2}/><EggSac p={[-1.65,-2.4,0.55]} s={0.9}/>
          <Tag show={stage===0} p={[-2.0,-3.05,0]} tone="amber">Kén trứng · bản năng</Tag></Part>
      </Damp>
      <Damp exact s={w(1)}>
        <GroundReal p={[0,-2.15,-0.3]} w={9.5} c="#b9a888"/>
        <Part id="bell"><BellReal p={[-3.15,1.35,0.3]} s={1.15}/>
          <Tag show={stage===1} p={[-3.15,2.8,0]} tone="amber">Chuông báo thức ăn</Tag>
          <Flow path={[[-2.4,1.5,0.6],[-1.5,1.3,0.65],[-0.6,1.1,0.6]]} n={4} c="#f2b84b" r={0.06} speed={0.55}/></Part>
        <Part id="conditioning"><DogReal p={[-0.35,-0.55,0]} s={1.22}/>
          <Tag show={stage===1} p={[-0.35,-2.75,0]} tone="rose">Nghe chuông → tiết nước bọt</Tag></Part>
        <Part id="reward"><MeatBowl p={[2.8,-1.75,0.25]} s={1.05}/><LeverReal p={[3.45,0.15,0.2]} s={1.05}/>
          <Arrow a={[2.1,-0.6,0.55]} b={[2.6,-1.15,0.55]} c="#ea580c" r={0.045}/>
          <Tag show={stage===1} p={[2.8,-2.8,0]} tone="amber">Thức ăn củng cố hành vi</Tag>
          <Tag show={stage===1} p={[3.35,1.65,0]} tone="slate">Ấn cần → nhận thưởng</Tag></Part>
        <Tag show={stage===1} p={[0.45,2.65,0]} tone="slate">Liên hệ kích thích – hành vi – thưởng</Tag>
      </Damp>
      <Damp exact s={w(2)}>
        <GroundReal p={[0,-2.25,-0.3]} w={10}/>
        <Part id="imprinting"><DuckReal p={[2.5,-1.05,0]} s={1.18}/>
          <DuckReal p={[0.75,-1.55,0.15]} s={0.58} duckling/><DuckReal p={[-0.45,-1.65,0.15]} s={0.54} duckling/>
          <DuckReal p={[-1.6,-1.72,0.15]} s={0.5} duckling/>
          <Flow path={[[-2.3,-2.05,0.5],[-0.9,-2.1,0.55],[0.7,-2.05,0.5],[2.15,-1.95,0.45]]} n={5} c="#0284c7" r={0.055} speed={0.5}/>
          <Tag show={stage===2} p={[0.35,-3.0,0]} tone="sky">Vịt con đi theo mẹ ngay sau khi nở</Tag></Part>
        <Part id="habituation"><ScarecrowReal p={[-3.35,-0.35,-0.2]} s={1.05}/>
          <GooseReal p={[-1.85,1.15,0.3]} s={0.62}/>
          <Tag show={stage===2} p={[-2.7,2.75,0]} tone="emerald">Chim hết sợ bù nhìn</Tag></Part>
        <Part id="observational"><GooseReal p={[1.75,1.65,0.2]} s={0.78}/>
          <GooseReal p={[3.05,0.95,0.3]} s={0.52}/>
          <Arrow a={[2.45,1.3,0.55]} b={[2.85,0.65,0.55]} c="#16a34a" r={0.04}/>
          <Tag show={stage===2} p={[2.4,2.75,0]} tone="emerald">Chim non học từ mẹ</Tag></Part>
      </Damp>
      <Damp exact s={w(3)}>
        <SunGlow p={[-3.8,2.5,-0.5]} target={[-2.2,1.6,0]}/>
        <GroundReal p={[0,-2.45,-0.4]} w={10}/>
        <Part id="migration">
          <GooseReal p={[0.35,1.8,0.25]} s={0.95}/><GooseReal p={[-1.15,1.2,0.2]} s={0.82}/>
          <GooseReal p={[1.85,1.2,0.2]} s={0.82}/><GooseReal p={[-2.5,0.6,0.15]} s={0.7}/>
          <GooseReal p={[3.2,0.6,0.15]} s={0.7}/>
          <Arrow a={[-1.7,2.7,0.5]} b={[2.0,2.7,0.5]} c="#0369a1" r={0.045}/>
          <Tag show={stage===3} p={[0.35,3.05,0]} tone="sky">Đàn ngỗng di cư hình chữ V</Tag></Part>
        <Part id="social"><HoneycombReal p={[-2.8,-1.0,0.1]} s={1.02}/>
          <BeeReal p={[-1.35,-0.35,0.55]} s={0.85} rotY={-0.5}/><BeeReal p={[-1.15,-1.55,0.55]} s={0.75} rotY={0.4}/>
          <BeeReal p={[-4.05,-0.15,0.5]} s={0.7} rotY={0.9}/>
          <Tag show={stage===3} p={[-2.6,-2.9,0]} tone="amber">Đàn ong phân công lao động</Tag></Part>
        <Part id="territorial"><TerritoryMark p={[2.45,-2.25,0.3]} R={1.35}/>
          <DogReal p={[2.15,-1.15,0.25]} s={0.8}/><TreeReal p={[4.25,-1.55,-0.6]} s={0.75}/>
          <Tag show={stage===3} p={[2.45,-3.05,0]} tone="rose">Đánh dấu, bảo vệ lãnh thổ</Tag></Part>
      </Damp>
      <Label id="innate" p={[-2.15,2.95,0.5]} anchor={[-0.7,0.05,0.75]} onlySelected/>
      <Label id="spider_web" p={[3.25,2.45,0.4]} anchor={[1.95,1.3,0.6]}/>
      <Label id="instinct" p={[-3.75,-0.35,0.5]} anchor={[-3.2,-1.7,0.6]} onlySelected/>
      <Label id="conditioning" p={[-0.35,1.95,0.5]} anchor={[-0.1,0.2,0.6]} onlySelected/>
      <Label id="bell" p={[-3.45,0.3,0.55]} anchor={[-3.15,1.2,0.65]} onlySelected/>
      <Label id="reward" p={[3.75,-0.85,0.55]} anchor={[3.0,-1.55,0.65]} onlySelected/>
      <Label id="imprinting" p={[3.0,0.3,0.45]} anchor={[2.85,-0.85,0.55]}/>
      <Label id="habituation" p={[-3.75,0.9,0.45]} anchor={[-3.35,1.25,0.55]} onlySelected/>
      <Label id="observational" p={[3.75,2.2,0.5]} anchor={[3.05,1.1,0.6]} onlySelected/>
      <Label id="social" p={[-3.75,0.35,0.55]} anchor={[-2.9,-0.85,0.65]} onlySelected/>
      <Label id="migration" p={[0.35,0.05,0.5]} anchor={[0.4,1.7,0.6]} onlySelected/>
      <Label id="territorial" p={[3.85,0.7,0.5]} anchor={[2.95,-0.95,0.6]} onlySelected/>
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m18_animal_behaviour',
  titleVi: 'Tập tính ở động vật – bẩm sinh và học được',
  titleEn: 'Animal Behaviour – Innate and Learned',
  source: 'SGK Sinh học 11 KNTT – Bài 18',
  parts,
  stages: [
    { titleVi: 'Tập tính bẩm sinh', titleEn: 'Innate behaviour', descVi: 'Nhện giăng tơ bắt mồi theo bản năng di truyền, sinh ra đã có, đặc trưng cho loài.', descEn: 'Spiders build webs by inherited instinct, present at birth.' },
    { titleVi: 'Điều kiện hoá', titleEn: 'Conditioning', descVi: 'Chuông báo thức ăn làm chó tiết nước bọt; hành vi được củng cố bằng phần thưởng đúng lúc.', descEn: 'A bell signalling food makes the dog salivate; rewards reinforce behaviour.' },
    { titleVi: 'In dấu, học quen, quan sát', titleEn: 'Imprinting, habituation, observation', descVi: 'Vịt con đi theo mẹ, chim hết sợ bù nhìn, chim non học kiếm ăn qua quan sát bố mẹ.', descEn: 'Ducklings follow their mother, birds habituate to scarecrows and learn by watching.' },
    { titleVi: 'Xã hội, di cư, lãnh thổ', titleEn: 'Social, migratory and territorial behaviour', descVi: 'Đàn ong phân công lao động, chim di cư theo mùa, động vật đánh dấu và bảo vệ lãnh thổ.', descEn: 'Bees divide labour, birds migrate seasonally and animals defend territories.' },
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
