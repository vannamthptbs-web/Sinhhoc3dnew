import React, { useMemo } from 'react';
import { ModelDef, Part, Label, Tag, Damp, Bob, Spin, kf } from '../engine';
import { DnaAtoms } from '../kits/dna-that';
import { AnimalCell } from '../kits/te-bao-cat';
import { LabMicroscope, GelSlab, BloodTube, FieldDisc } from '../kits/nst2';
import { Syringe, MedVial } from '../kits/mien-dich';
import { Mirabilis } from '../kits/nst2';
import { RealAnimal } from '../kits/animals-real';
import { RealPlant, Meadow } from '../kits/canh-that';
import { CornPlant, WatermelonHalf, SolarPanel, WindTurbine } from '../kits/sinh-thai3';
import { Earth } from '../kits/sinh-thai2';
import { CurveArrow } from '../kits/sinh-thai';
import { CultureJar, GelRoots, SoftCell } from '../kits/cong-nghe-te-bao';
import { Beaker } from '../kits/thi-nghiem';
import { LipidVesicle } from '../kits/mang-that';
import { MrnaStrand } from '../kits/tin-hieu';
import { Prot, LigandAtoms } from '../kits/prot-that';
import { Cocci, Rods } from '../kits/vi-sinh';
import { YogurtJar } from '../kits/thuc-pham';
import { PropReal } from '../kits/do-that';
import { Ant, AntRobot } from '../kits/kien';

type V3 = [number, number, number];
const parts: ModelDef['parts'] = [
  { id: 'biology', nameVi: 'Sinh học', nameEn: 'Biology', ipa: '/baɪˈɒlədʒi/', color: '#22d3ee', stages: [0], descVi: 'Ngành khoa học nghiên cứu về sự sống; đối tượng là các sinh vật cùng các cấp độ tổ chức của thế giới sống.', descEn: 'The science of life; it studies organisms and all levels of organisation of the living world.' },
  { id: 'basic', nameVi: 'Nghiên cứu cơ bản', nameEn: 'Basic research', ipa: '/ˈbeɪsɪk rɪˈsɜːtʃ/', color: '#38bdf8', stages: [0], descVi: 'Tìm hiểu cấu trúc các cấp độ tổ chức sống, phân loại, cách thức vận hành và tiến hoá của thế giới sống.', descEn: 'Studies the structure, classification, functioning and evolution of the living world.' },
  { id: 'applied', nameVi: 'Nghiên cứu ứng dụng', nameEn: 'Applied research', ipa: '/əˈplaɪd rɪˈsɜːtʃ/', color: '#a78bfa', stages: [0], descVi: 'Đưa những phát kiến mới về sinh học vào thực tiễn đời sống; hai lĩnh vực ngày càng giao thoa.', descEn: 'Brings new biological discoveries into everyday life; the two fields increasingly overlap.' },
  { id: 'medicine', nameVi: 'Y – dược học', nameEn: 'Medicine & pharmacy', ipa: '/ˈmedsn ənd ˈfɑːməsi/', color: '#f43f5e', stages: [1], descVi: 'Thuốc hướng đích tác động tới protein riêng biệt chữa bệnh hiểm nghèo như ung thư; vaccine mRNA; y học cá thể hoá.', descEn: 'Targeted drugs act on specific proteins to treat diseases such as cancer; mRNA vaccines; personalised medicine.' },
  { id: 'forensics', nameVi: 'Pháp y', nameEn: 'Forensic science', ipa: '/fəˈrensɪk ˈsaɪəns/', color: '#f59e0b', stages: [1], descVi: 'Giải trình tự DNA từ sợi tóc, vết máu… "dấu vân tay DNA" giúp nhận diện cá thể, xác định quan hệ huyết thống.', descEn: 'DNA from hair or blood is sequenced; a DNA fingerprint identifies individuals and family relationships.' },
  { id: 'agriculture', nameVi: 'Nông – lâm – ngư nghiệp', nameEn: 'Agriculture, forestry & fisheries', ipa: '/ˈæɡrɪkʌltʃə ˈfɒrɪstri ənd ˈfɪʃəriz/', color: '#22c55e', stages: [2], descVi: 'Tạo giống năng suất cao, sinh vật biến đổi gene, nhân giống bằng nuôi cấy mô, nhân bản động vật.', descEn: 'Breeding high-yield varieties, GM organisms, tissue-culture propagation and animal cloning.' },
  { id: 'food', nameVi: 'Công nghệ thực phẩm', nameEn: 'Food technology', ipa: '/fuːd tekˈnɒlədʒi/', color: '#fb923c', stages: [2], descVi: 'Sản xuất sữa chua và sản phẩm lên men; biện pháp bảo quản thực phẩm lâu dài.', descEn: 'Making yogurt and other fermented products; methods to preserve food for a long time.' },
  { id: 'environment', nameVi: 'Bảo vệ môi trường', nameEn: 'Environmental protection', ipa: '/ɪnˌvaɪrənˈmentl prəˈtekʃn/', color: '#10b981', stages: [3], descVi: 'Vi sinh vật làm sạch nơi ô nhiễm phóng xạ, kim loại nặng (Deinococcus radiodurans, Shewanella oneidensis); năng lượng sạch.', descEn: 'Microbes clean up radiation and heavy metals (Deinococcus radiodurans, Shewanella oneidensis); clean energy.' },
  { id: 'biomimetics', nameVi: 'Phỏng sinh học', nameEn: 'Biomimetics', ipa: '/ˌbaɪəʊmɪˈmetɪks/', color: '#94a3b8', stages: [3], descVi: 'Công nghệ bắt chước sinh vật, VD robot "giao tiếp" với nhau như loài kiến.', descEn: 'Technology that copies living things, e.g. robots that "communicate" like ants.' },
  { id: 'sustainable', nameVi: 'Phát triển bền vững', nameEn: 'Sustainable development', ipa: '/səˈsteɪnəbl dɪˈveləpmənt/', color: '#4ade80', stages: [3], descVi: 'Đáp ứng nhu cầu hiện tại nhưng không làm tổn hại khả năng đáp ứng nhu cầu của thế hệ tương lai (WCED, 1987).', descEn: 'Meeting present needs without harming the ability of future generations to meet theirs (WCED, 1987).' },
];

/** Bài 1. Mỗi lĩnh vực, ngành nghề là vật thật gắn với ví dụ của SGK tr. 5–11. */
const LANES = [[0.12, 0.3, 0.52, 0.74], [0.2, 0.36, 0.6, 0.82], [0.12, 0.3, 0.52, 0.74], [0.16, 0.44, 0.58, 0.9]];
const TETRAD: V3[] = [[0, 0, 0], [0.4, 0.3, 0.2], [-0.42, 0.28, -0.1]];
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  const rna = useMemo(() => Array.from({ length: 34 }, (_, i) => { const a = i * 0.9, r = 0.36 + 0.14 * Math.sin(i * 1.7); return [Math.cos(a) * r, 0.42 * Math.sin(i * 0.37), Math.sin(a) * r * 0.7 - 0.05] as V3; }), []);
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="biology">
          <Spin speed={0.22} position={[-0.95, 1.35, 0]}><DnaAtoms bp={10} unit={0.36} /></Spin>
          <AnimalCell p={[0.95, 1.4, 0]} s={0.4} rich={false} />
          <group position={[0, -2.35, 0]}><Meadow w={3.5} d={2.0} grass={800} len={0.15} /><RealPlant id="oak" h={2.0} p={[-0.95, 0, -0.45]} /><RealAnimal id="deer" size={1.0} position={[0.45, 0.02, 0.05]} /><RealAnimal id="rabbit" size={0.34} position={[-0.5, 0.02, 0.55]} /></group>
        </Part>
        <Part id="basic">
          <LabMicroscope p={[-3.55, -2.2, 0]} s={0.86} />
          <FieldDisc p={[-3.45, 1.65, 0]} R={0.95} k="onion" />
          {([[-3.72, 1.95, 0.27], [-3.15, 1.98, 0.25], [-3.42, 1.48, 0.29], [-3.95, 1.4, 0.23], [-2.92, 1.42, 0.24]] as number[][]).map(([x, y, r], i) => <SoftCell key={i} p={[x, y, 0.22]} r={r} c="#e3b3bd" nuc="#6a56b4" nk={0.42} org={5} seed={i + 1} />)}
        </Part>
        <Part id="applied">
          <MedVial p={[3.0, -2.3, 0]} s={0.92} title="VACCINE" sub="mRNA" />
          <Syringe p={[3.95, -1.35, 0.1]} s={0.78} rot={[0, 0, 0.5]} />
          <CultureJar p={[3.45, 0.75, 0]} s={0.82} h={2.2}><GelRoots /><Mirabilis kind="green" h={0.95} s={0.9} flower={false} seed={2} /></CultureJar>
        </Part>
        <CurveArrow pts={[[-2.35, -0.35, 0.3], [-2.0, -0.2, 0.4], [-1.65, -0.35, 0.3]]} c="#5f8fb0" r={0.03} />
        <CurveArrow pts={[[1.75, -0.35, 0.3], [2.1, -0.2, 0.4], [2.45, -0.35, 0.3]]} c="#8a75b8" r={0.03} />
        <Tag show={stage === 0} p={[0, 0.12, 0.6]} tone="emerald">Từ phân tử, tế bào đến cơ thể, quần xã</Tag>
        <Tag show={stage === 0} p={[-3.45, 0.38, 0.4]} tone="slate">Tìm hiểu cấu trúc, cách vận hành, tiến hoá</Tag>
        <Tag show={stage === 0} p={[3.45, 0.38, 0.4]} tone="slate">Đưa phát kiến vào thực tiễn</Tag>
        <Label id="biology" p={[0, 2.95, 0.4]} anchor={[0.8, 1.9, 0.5]} />
        <Label id="basic" p={[-3.6, 2.98, 0.4]} anchor={[-3.5, 2.2, 0.2]} />
        <Label id="applied" p={[2.05, -0.95, 0.5]} anchor={[2.85, -1.5, 0.3]} />
      </Damp>

      <Damp exact s={w(1)}>
        <Part id="medicine">
          <LipidVesicle p={[-3.25, 1.2, 0]} R={1.02} s={0.0138} gap={1.0}><MrnaStrand pts={rna} r={0.034} n={92} /></LipidVesicle>
          <Syringe p={[-3.55, -1.75, 0]} s={0.95} rot={[0, 0, 0.42]} />
          <MedVial p={[-2.1, -2.35, 0.1]} s={0.95} title="VACCINE" sub="mRNA" />
          <Prot id="kinase" s={0.033} p={[-0.25, 1.15, 0]} rot={[0.1, 0.3, 0]} c="#8a77c2" />
          <group position={[0.05, 1.5, 0.78]}><Bob amp={0.05}><LigandAtoms s={0.05} c="#e8a53a" fat={1.1} at={[[0, 0, 0, 'C'], [1.4, 0, 0.2, 'C'], [2.1, 1.2, 0.2, 'N'], [1.4, 2.4, 0, 'C'], [0, 2.4, 0, 'C'], [-0.7, 1.2, 0, 'N'], [-2.2, 1.2, 0, 'C'], [-2.9, 0, 0.3, 'C'], [-4.3, 0, 0.3, 'O'], [2.1, 3.6, 0, 'O'], [3.5, 1.2, 0.4, 'C'], [4.2, 0, 0.5, 'C'], [5.6, 0, 0.6, 'C']]} /></Bob></group>
        </Part>
        <Part id="forensics">
          <GelSlab p={[3.05, 0.95, 0]} s={0.92} lanes={LANES} names={['Hiện trường', 'A', 'B', 'C']} w={2.6} h={2.7} />
          <BloodTube p={[2.1, -1.85, 0.2]} s={0.95} />
          <Spin speed={0.3} position={[3.75, -1.85, 0]}><DnaAtoms bp={11} unit={0.34} /></Spin>
        </Part>
        <CurveArrow pts={[[-2.95, -0.65, 0.4], [-2.95, -0.3, 0.5], [-3.05, -0.02, 0.4]]} c="#c9607a" r={0.03} />
        <CurveArrow pts={[[2.5, -1.7, 0.4], [2.85, -1.55, 0.5], [3.25, -1.7, 0.4]]} c="#c98a2f" r={0.03} />
        <Tag show={stage === 1} p={[-3.25, 2.7, 0.4]} tone="rose">Vaccine mRNA: mRNA bọc trong màng phospholipid</Tag>
        <Tag show={stage === 1} p={[-0.2, -0.25, 0.6]} tone="slate">Thuốc hướng đích gắn vào một protein riêng biệt</Tag>
        <Tag show={stage === 1} p={[3.05, 2.72, 0.4]} tone="amber">Dấu vân tay DNA: mẫu hiện trường trùng với B</Tag>
        <Tag show={stage === 1} p={[2.95, -2.95, 0.5]} tone="slate">Vết máu, sợi tóc → DNA</Tag>
        <Label id="medicine" p={[-0.6, -1.6, 0.5]} anchor={[-1.85, -1.75, 0.4]} />
        <Label id="forensics" p={[4.5, -0.85, 0.4]} anchor={[4.0, 0.0, 0.1]} />
      </Damp>

      <Damp exact s={w(2)}>
        <Part id="agriculture">
          <group position={[-2.55, -2.45, 0]}><Meadow w={5.0} d={2.4} grass={700} len={0.13} seed={3} /><CornPlant p={[-1.9, 0, -0.35]} h={2.9} seed={1} /><CornPlant p={[-1.35, 0, -0.55]} h={2.7} seed={2} /><RealAnimal id="cow" size={1.75} position={[-0.1, 0.02, -0.15]} /><RealAnimal id="sheep_white" size={0.95} position={[0.55, 0.02, 0.62]} /><RealAnimal id="sheep_white" size={0.95} position={[1.55, 0.02, 0.5]} flip /></group>
          <CultureJar p={[-0.35, 0.55, 0]} s={0.72} h={2.2}><GelRoots /><Mirabilis kind="green" h={0.95} s={0.9} flower={false} seed={2} /></CultureJar>
          <RealAnimal id="fish" size={1.15} position={[-1.85, 1.75, 0.2]} ground={false} rotation={[0, 0.2, 0]} />
          <WatermelonHalf p={[-0.45, -2.35, 0.95]} s={0.36} seeds={false} rot={[0.5, 0, 0]} />
        </Part>
        <Part id="food">
          <PropReal id="wooden_cutting_board" size={3.2} p={[2.75, -2.35, 0]} rot={[0, 0.05, 0]} />
          <YogurtJar p={[1.95, -2.16, 0.1]} s={1.02} /><PropReal id="croissant" size={1.05} p={[3.3, -2.16, 0.35]} rot={[0, 0.35, 0]} />
          <Rods p={[2.75, 0.95, 0]} s={1.05} at={[[[-0.65, 0.35, 0], [0, 0, 1.1]], [[0.1, 0.55, 0.2], [0.2, 0, 1.8]], [[-0.15, -0.15, 0.3], [0, 0.2, 1.45]], [[0.75, 0.15, 0], [0, 0, 0.7]], [[0.45, -0.55, 0.1], [0.1, 0, 1.6]], [[-0.7, -0.55, 0], [0, 0, 2.0]]]} L={0.6} r={0.12} c1="#e6cfa0" c2="#c09a5c" seed={3} />
        </Part>
        <CurveArrow pts={[[2.6, 0.02, 0.4], [2.4, -0.3, 0.5], [2.15, -0.62, 0.4]]} c="#c9954a" r={0.03} />
        <Tag show={stage === 2} p={[-1.85, 2.65, 0.4]} tone="emerald">Giống năng suất cao, vật nuôi nhân bản</Tag>
        <Tag show={stage === 2} p={[0.45, 2.35, 0.4]} tone="slate">Nuôi cấy mô</Tag>
        <Tag show={stage === 2} p={[2.85, 2.05, 0.4]} tone="amber">Vi khuẩn lactic lên men sữa thành sữa chua</Tag>
        <Label id="agriculture" p={[-3.9, 1.35, 0.4]} anchor={[-4.05, 0.1, 0.0]} />
        <Label id="food" p={[4.3, -0.75, 0.5]} anchor={[3.4, -1.75, 0.5]} />
      </Damp>

      <Damp exact s={w(3)}>
        <Part id="environment">
          <Beaker p={[-4.1, -2.35, 0]} s={0.95} c="#8a6a35" o={0.85} level={0.62} />
          <Beaker p={[-2.35, -2.35, 0]} s={0.95} c="#a9dcec" o={0.6} level={0.62} />
          {TETRAD.map((q, i) => <Cocci key={i} p={[-3.95 + q[0] * 1.1, 1.45 + q[1] * 1.6 - (i === 0 ? 0.3 : 0), q[2]]} s={0.9} rot={[0.2 * i, 0.4 - 0.4 * i, 0.5 * i]} tetrad c1="#e88a86" c2="#b8434d" seed={i + 3} />)}
          <Rods p={[-2.35, 1.35, 0]} at={[[[-0.3, 0.3, 0], [0, 0, 1.2]], [[0.35, 0.1, 0.1], [0, 0, 1.9]], [[-0.05, -0.4, 0.2], [0, 0.2, 1.5]]]} L={0.62} r={0.125} c1="#8fb7cf" c2="#4f86a8" fla={3} />
        </Part>
        <Part id="biomimetics"><Ant p={[-0.15, 0.85, 0]} s={1.05} rot={[0.15, -0.35, 0]} /><AntRobot p={[-0.05, -2.05, 0]} s={1.2} rot={[0.15, -0.35, 0]} /></Part>
        <Part id="sustainable">
          <Earth p={[3.35, 1.35, 0]} r={1.1} />
          <group position={[3.35, -2.45, 0]}><Meadow w={3.2} d={1.9} grass={650} len={0.13} seed={5} /><WindTurbine p={[0.75, 0, -0.4]} h={1.95} /><SolarPanel p={[-0.75, 0, 0.1]} s={0.62} /><RealPlant id="oak" h={1.25} p={[1.3, 0, 0.15]} /></group>
        </Part>
        <CurveArrow pts={[[-3.45, -1.55, 0.4], [-3.2, -1.4, 0.5], [-2.95, -1.55, 0.4]]} c="#2f9a78" r={0.03} />
        <CurveArrow pts={[[-0.1, 0.45, 0.6], [-0.15, 0.05, 0.7], [-0.1, -0.4, 0.6]]} c="#7d8b96" r={0.03} />
        <Tag show={stage === 3} p={[-4.0, 2.55, 0.4]} tone="rose">Deinococcus: chịu phóng xạ</Tag>
        <Tag show={stage === 3} p={[-2.3, 0.4, 0.4]} tone="sky">Shewanella: làm sạch nước nhiễm kim loại nặng</Tag>
        <Tag show={stage === 3} p={[0.1, -2.75, 0.5]} tone="slate">Robot bắt chước tập tính của kiến</Tag>
        <Tag show={stage === 3} p={[3.35, -0.1, 0.5]} tone="emerald">Đáp ứng hiện tại, không làm hại thế hệ sau</Tag>
        <Label id="environment" p={[-3.2, -0.55, 0.5]} anchor={[-2.45, -1.6, 0.4]} />
        <Label id="biomimetics" p={[-0.1, 2.35, 0.4]} anchor={[-0.4, 1.4, 0.2]} />
        <Label id="sustainable" p={[3.4, 2.98, 0.4]} anchor={[3.5, 2.1, 0.6]} />
      </Damp>
    </group>
  );
};

const def: ModelDef = {
  id: 'm01_biology_fields',
  titleVi: 'Sinh học, các lĩnh vực và ngành nghề liên quan',
  titleEn: 'Biology, its fields and related careers',
  source: 'SGK Sinh học 10 KNTT – Bài 1, tr. 5–11',
  parts,
  stages: [
    { titleVi: 'Sinh học và các lĩnh vực nghiên cứu', titleEn: 'Biology and its research fields', descVi: 'Sinh học nghiên cứu về sự sống ở mọi cấp độ tổ chức; gồm nghiên cứu cơ bản và nghiên cứu ứng dụng, hai lĩnh vực ngày càng giao thoa.', descEn: 'Biology studies life at every level; basic and applied research increasingly overlap.' },
    { titleVi: 'Y – dược học và pháp y', titleEn: 'Medicine and forensic science', descVi: 'Vaccine mRNA, thuốc hướng đích tác động lên protein riêng biệt; dấu vân tay DNA giúp nhận diện cá thể, xác định huyết thống.', descEn: 'mRNA vaccines and targeted drugs; DNA fingerprints identify individuals and relatives.' },
    { titleVi: 'Nông – lâm – ngư nghiệp và công nghệ thực phẩm', titleEn: 'Farming and food technology', descVi: 'Tạo giống năng suất cao, nuôi cấy mô, nhân bản động vật; sữa chua và các sản phẩm lên men.', descEn: 'High-yield varieties, tissue culture, animal cloning; yogurt and fermented foods.' },
    { titleVi: 'Môi trường, phỏng sinh học và phát triển bền vững', titleEn: 'Environment, biomimetics and sustainability', descVi: 'Vi khuẩn làm sạch nơi ô nhiễm, robot bắt chước tập tính của kiến; phát triển phải giữ được nguồn sống cho thế hệ sau.', descEn: 'Bacteria clean up pollution, robots copy ants; development must protect future generations.' },
  ],
  Scene,
  camera: [0, 0.35, 9.8],
  timeline: true,
  real: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
  autoRotate: false,
  theme: 'daylight',
};
export default def;
