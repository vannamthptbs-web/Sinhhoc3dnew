import React from 'react';
import { ModelDef, Part, Label, Flow, Tag, Arrow, Damp, Bob, kf } from '../engine';
import { RealAnimal } from '../kits/animals-real';
import { Meadow, RealPlant, OrbWeb, GardenSpider, Branch, HoneyFrame, HandBell, FoodBowl, LeverChamber, Scarecrow, Drops } from '../kits/canh-that';

const parts: ModelDef['parts'] = [
  { id: 'innate', nameVi: 'Tập tính bẩm sinh', nameEn: 'Innate behaviour', ipa: '/ɪˈneɪt bɪˈheɪvjə/', color: '#7c3aed', stages: [0], descVi: 'Sinh ra đã có, di truyền từ bố mẹ, đặc trưng cho loài, tương đối ổn định, không cần học tập.', descEn: 'Present at birth, inherited, typical of the species and relatively stable.' },
  { id: 'spider_web', nameVi: 'Nhện giăng tơ', nameEn: 'Spider web building', ipa: '/ˈspaɪdə web/', color: '#64748b', stages: [0], descVi: 'Ví dụ tập tính bẩm sinh: nhện giăng lưới tơ để bắt mồi mà không cần học từ bố mẹ.', descEn: 'An innate behaviour: spiders build webs to catch prey without learning.' },
  { id: 'instinct', nameVi: 'Bản năng', nameEn: 'Instinct', ipa: '/ˈɪnstɪŋkt/', color: '#a855f7', stages: [0], descVi: 'Kiểu tập tính di truyền giúp con non phản ứng đúng ngay từ khi mới sinh, như bú mẹ, há miệng đòi ăn.', descEn: 'Inherited behaviour patterns that help newborns respond correctly.' },
  { id: 'conditioning', nameVi: 'Điều kiện hoá', nameEn: 'Conditioning', ipa: '/kənˈdɪʃənɪŋ/', color: '#db2777', stages: [1], descVi: 'Học bằng liên hệ giữa kích thích, hành vi và phần thưởng hoặc hình phạt; cơ sở huấn luyện vật nuôi.', descEn: 'Learning by association between stimulus, behaviour and reward or punishment.' },
  { id: 'bell', nameVi: 'Kích thích có điều kiện', nameEn: 'Conditioned stimulus', ipa: '/kənˈdɪʃnd ˈstɪmjələs/', color: '#f59e0b', stages: [1], descVi: 'Tiếng chuông luôn đi trước thức ăn nên trở thành kích thích có điều kiện: chỉ nghe chuông, chó đã tiết nước bọt.', descEn: 'A bell signalling food becomes a conditioned stimulus for salivation.' },
  { id: 'reward', nameVi: 'Phần thưởng', nameEn: 'Reward', ipa: '/rɪˈwɔːd/', color: '#ea580c', stages: [1], descVi: 'Thức ăn, lời khen đúng lúc củng cố hành vi mong muốn trong điều kiện hoá thao tác.', descEn: 'Food or praise given at the right time reinforces desired behaviour.' },
  { id: 'imprinting', nameVi: 'In dấu', nameEn: 'Imprinting', ipa: '/ɪmˈprɪntɪŋ/', color: '#0284c7', stages: [2], descVi: 'Con non mới nở ghi nhớ và đi theo vật chuyển động đầu tiên nhìn thấy, thường là mẹ, trong giai đoạn nhạy cảm ngắn.', descEn: 'Young animals follow the first moving object they see during a sensitive period.' },
  { id: 'habituation', nameVi: 'Học quen', nameEn: 'Habituation', ipa: '/həˌbɪtʃuˈeɪʃn/', color: '#0d9488', stages: [2], descVi: 'Giảm dần đáp ứng với kích thích lặp lại vô hại, ví dụ chim không còn sợ bù nhìn.', descEn: 'A gradual decrease in response to a repeated harmless stimulus.' },
  { id: 'observational', nameVi: 'Học qua quan sát', nameEn: 'Observational learning', ipa: '/ˌɒbzəˈveɪʃənl ˈlɜːnɪŋ/', color: '#16a34a', stages: [2], descVi: 'Con non học kiếm ăn, tránh kẻ thù bằng quan sát, bắt chước bố mẹ và đồng loại.', descEn: 'Young animals learn by watching and imitating parents and others.' },
  { id: 'social', nameVi: 'Tập tính xã hội', nameEn: 'Social behaviour', ipa: '/ˈsəʊʃl bɪˈheɪvjə/', color: '#f472b6', stages: [3], descVi: 'Sống thành đàn, hợp tác kiếm ăn, bảo vệ nhau, phân công lao động như đàn ong, kiến.', descEn: 'Living in groups, cooperating in feeding, defence and division of labour.' },
  { id: 'migration', nameVi: 'Di cư', nameEn: 'Migration', ipa: '/maɪˈɡreɪʃn/', color: '#0369a1', stages: [3], descVi: 'Di chuyển theo mùa tới nơi sống thuận lợi hơn về thức ăn, khí hậu, sinh sản.', descEn: 'Seasonal movement to habitats with better food, climate or breeding conditions.' },
  { id: 'territorial', nameVi: 'Bảo vệ lãnh thổ', nameEn: 'Territorial behaviour', ipa: '/ˌterɪˈtɔːriəl/', color: '#dc2626', stages: [3], descVi: 'Đánh dấu, bảo vệ khu vực sống, kiếm ăn, sinh sản trước cá thể cùng loài khác.', descEn: 'Marking and defending an area for feeding and breeding.' },
];

const H = Math.PI / 2;
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* 1. Bẩm sinh: nhện giăng lưới, bê con bú mẹ */}
      <Damp exact s={w(0)}>
        <Meadow p={[0.9, -2.55, -0.2]} w={9.6} d={4.4} />
        <Part id="spider_web">
          <Branch p={[-4.75, 0.35, -0.1]} len={5.6} r={0.12} rot={[0, 0, 0.06]} /><Branch p={[-0.35, 0.35, -0.25]} len={5.6} r={0.1} rot={[0, 0, -0.05]} />
          <OrbWeb p={[-2.6, 0.7, 0]} R={1.9} />
        </Part>
        <Part id="innate"><GardenSpider p={[-2.6, 0.55, 0.12]} s={0.62} rot={[0.05, 0, Math.PI]} /></Part>
        <Part id="instinct">
          <RealAnimal id="cow" size={4.5} position={[2.75, -2.55, -0.55]} />
          <RealAnimal id="cow" size={2.15} position={[2.72, -2.55, 0.55]} rotation={[0, 2.72, 0]} />
        </Part>
        <Tag show={stage === 0} p={[-2.6, -1.75, 0.6]} tone="slate">Nhện sinh ra đã biết giăng lưới</Tag>
        <Tag show={stage === 0} p={[2.75, 0.55, 0]} tone="amber">Bê con tự tìm vú mẹ để bú</Tag>
      </Damp>
      {/* 2. Điều kiện hoá: chuông – thức ăn; ấn cần – thức ăn */}
      <Damp exact s={w(1)}>
        <Meadow p={[-2.1, -2.2, -0.1]} w={5.6} d={3.6} grass={1500} len={0.2} seed={3} />
        <Part id="bell"><HandBell p={[-4.15, 1.05, 0.2]} s={0.95} rot={[0, 0, -0.42]} />
          <Flow path={[[-3.75, 0.75, 0.5], [-3.45, 0.45, 0.5], [-3.15, 0.15, 0.45]]} n={3} c="#f2b84b" r={0.045} speed={0.5} /></Part>
        <Part id="conditioning"><RealAnimal id="dog" size={3.0} position={[-1.55, -2.2, 0]} rotation={[0, Math.PI, 0]} />
          <Drops pts={[[-2.88, -1.02, 0.02], [-2.86, -1.22, 0.02], [-2.88, -1.45, 0.02]]} /></Part>
        <Part id="reward"><FoodBowl p={[-3.7, -2.18, 0.35]} s={0.72} />
          <LeverChamber p={[2.65, -1.55, 0]} s={1.18}>
            <RealAnimal id="mouse" size={2.0} position={[-0.02, 0.04, 0.16]} rotation={[0, 0.06, 0]} />
          </LeverChamber></Part>
        <Tag show={stage === 1} p={[-2.1, 2.55, 0]} tone="amber">Chuông + thức ăn, lặp lại nhiều lần</Tag>
        <Tag show={stage === 1} p={[-1.9, -2.9, 0.6]} tone="rose">Chỉ nghe chuông → đã tiết nước bọt</Tag>
        <Tag show={stage === 1} p={[2.65, -2.35, 0.8]} tone="slate">Chuột ấn cần → được thưởng thức ăn</Tag>
      </Damp>
      {/* 3. In vết, quen nhờn, học qua quan sát */}
      <Damp exact s={w(2)}>
        <Meadow p={[0, -2.35, -0.2]} w={10.6} d={4.6} grass={2900} len={0.24} seed={5} />
        <Part id="imprinting"><RealAnimal id="chicken" size={2.35} position={[1.15, -2.35, 0.35]} />
          <RealAnimal id="chick" size={0.68} position={[-0.6, -2.35, 0.75]} />
          <RealAnimal id="chick" size={0.66} position={[-1.35, -2.35, 0.55]} rotation={[0, 0.25, 0]} />
          <RealAnimal id="chick" size={0.64} position={[-2.05, -2.35, 0.85]} rotation={[0, -0.2, 0]} /></Part>
        <Part id="habituation"><Scarecrow p={[-3.35, -0.35, -0.75]} s={1.12} rot={[0, 0.2, 0]} />
          <RealAnimal id="crow" size={1.0} position={[-2.55, 0.72, -0.72]} rotation={[0, -0.97, 0]} />
          <RealAnimal id="crow" size={0.95} position={[-4.35, -2.35, 0.35]} rotation={[0, -0.57, 0]} /></Part>
        <Part id="observational"><Branch p={[3.2, 1.25, -0.4]} len={3.6} r={0.1} rot={[0, 0, H - 0.08]} />
          <RealAnimal id="finch" size={1.25} position={[2.6, 1.22, -0.35]} rotation={[0, -0.35, 0]} />
          <RealAnimal id="finch" size={0.92} position={[4.05, 1.22, -0.35]} rotation={[0, Math.PI + 0.35, 0]} /></Part>
        <Tag show={stage === 2} p={[0.35, -3.0, 0.8]} tone="sky">Gà con mới nở đi theo mẹ</Tag>
        <Tag show={stage === 2} p={[-3.3, 2.35, 0]} tone="emerald">Quạ quen dần, hết sợ bù nhìn</Tag>
        <Tag show={stage === 2} p={[3.3, 2.75, 0]} tone="emerald">Chim non nhìn chim lớn mà làm theo</Tag>
      </Damp>
      {/* 4. Xã hội, di cư, lãnh thổ */}
      <Damp exact s={w(3)}>
        <Meadow p={[1.5, -2.45, -0.4]} w={8.4} d={4.2} grass={2300} seed={8} />
        <Part id="migration">
          {([[-0.6, 1.55, 0.2, 1.15, 0.25], [0.75, 2.25, -0.3, 1.0, -0.2], [1.7, 1.35, 0.3, 1.1, 0.1], [2.85, 2.1, -0.4, 0.95, -0.3], [3.75, 1.45, 0.0, 0.9, 0.3], [-1.6, 2.4, -0.6, 0.85, 0.1]] as number[][]).map(([x, y, z, sz, r], i) => (
            <Bob key={i} amp={0.07} speed={1.6 + i * 0.13} phase={i * 1.3}><RealAnimal id="butterfly" size={sz} position={[x, y, z]} rotation={[-0.25, 0.35 + r, -0.35 + r * 0.6]} ground={false} /></Bob>))}
          <Arrow a={[-0.4, 0.62, 0.3]} b={[3.6, 0.62, 0.3]} c="#0369a1" r={0.035} /></Part>
        <Part id="social"><HoneyFrame p={[-3.05, -0.9, -0.1]} s={0.98} w={3.0} h={2.1} rot={[0, 0.16, 0]} />
          <RealAnimal id="bee" size={0.62} position={[-3.5, -0.95, 0.2]} rotation={[H, 0.6, 0]} ground={false} />
          <RealAnimal id="bee" size={0.62} position={[-2.75, -0.35, 0.28]} rotation={[H, -0.8, 0]} ground={false} />
          <RealAnimal id="bee" size={0.62} position={[-2.35, -1.35, 0.32]} rotation={[H, 2.2, 0]} ground={false} />
          <RealAnimal id="bee" size={0.62} position={[-3.95, -0.3, 0.12]} rotation={[H, 2.9, 0]} ground={false} />
          <RealAnimal id="bee" size={0.72} position={[-1.35, -0.1, 0.75]} rotation={[0.1, -0.7, 0]} ground={false} /></Part>
        <Part id="territorial"><RealPlant id="oak" h={4.4} p={[4.35, -2.45, -1.1]} rotY={1.2} />
          <RealAnimal id="dog" size={2.3} position={[2.35, -2.45, 0.35]} /></Part>
        <Tag show={stage === 3} p={[1.2, 3.1, 0]} tone="sky">Bướm vua bay di cư theo mùa</Tag>
        <Tag show={stage === 3} p={[-3.0, -2.55, 0.5]} tone="amber">Đàn ong sống chung, chia việc</Tag>
        <Tag show={stage === 3} p={[2.5, -3.0, 0.6]} tone="rose">Chó đánh dấu gốc cây, giữ lãnh thổ</Tag>
      </Damp>
      <Label id="innate" p={[-3.9, 2.9, 0.5]} anchor={[-2.6, 0.55, 0.3]} onlySelected />
      <Label id="spider_web" p={[-2.6, 3.0, 0.4]} anchor={[-2.2, 1.9, 0.1]} />
      <Label id="instinct" p={[4.1, 1.35, 0.5]} anchor={[2.4, -1.3, 0.4]} />
      <Label id="conditioning" p={[-0.4, 1.2, 0.5]} anchor={[-2.3, -0.75, 0.2]} />
      <Label id="bell" p={[-3.2, 1.85, 0.55]} anchor={[-4.0, 0.9, 0.5]} />
      <Label id="reward" p={[2.65, 1.45, 0.55]} anchor={[3.95, -0.9, 0.3]} />
      <Label id="imprinting" p={[1.1, 0.75, 0.45]} anchor={[0.9, -1.0, 0.5]} />
      <Label id="habituation" p={[-1.5, 1.75, 0.45]} anchor={[-2.6, 1.0, -0.5]} />
      <Label id="observational" p={[4.1, 0.2, 0.5]} anchor={[3.6, 1.35, -0.2]} />
      <Label id="social" p={[-3.9, 1.2, 0.55]} anchor={[-3.0, 0.2, 0.2]} />
      <Label id="migration" p={[-2.9, 2.9, 0.5]} anchor={[-1.6, 2.4, -0.4]} />
      <Label id="territorial" p={[1.2, -0.35, 0.5]} anchor={[2.4, -1.4, 0.5]} />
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
    { titleVi: 'Tập tính bẩm sinh', titleEn: 'Innate behaviour', descVi: 'Nhện giăng lưới bắt mồi, bê con mới sinh tìm vú mẹ để bú: sinh ra đã có, di truyền, đặc trưng cho loài.', descEn: 'Spiders build webs and newborn calves suckle by inherited instinct, present at birth.' },
    { titleVi: 'Điều kiện hoá', titleEn: 'Conditioning', descVi: 'Chuông báo thức ăn làm chó tiết nước bọt; chuột ấn cần được thưởng thức ăn nên lặp lại việc ấn cần.', descEn: 'A bell signalling food makes the dog salivate; rewards reinforce behaviour.' },
    { titleVi: 'In dấu, học quen, quan sát', titleEn: 'Imprinting, habituation, observation', descVi: 'Gà con đi theo mẹ, quạ hết sợ bù nhìn, chim non học kiếm ăn qua quan sát chim bố mẹ.', descEn: 'Chicks follow their mother, crows habituate to scarecrows and learn by watching.' },
    { titleVi: 'Xã hội, di cư, lãnh thổ', titleEn: 'Social, migratory and territorial behaviour', descVi: 'Đàn ong phân công lao động, bướm vua di cư theo mùa, chó đánh dấu và bảo vệ lãnh thổ.', descEn: 'Bees divide labour, monarch butterflies migrate seasonally and animals defend territories.' },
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
