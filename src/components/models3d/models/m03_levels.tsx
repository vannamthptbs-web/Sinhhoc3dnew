import React from 'react';
import { ModelDef, Part, Label, Tag, Damp, Spin, kf } from '../engine';
import { DnaAtoms } from '../kits/dna-that';
import { MitoCut, AnimalCell } from '../kits/te-bao-cat';
import { HeartMuscleCells } from '../kits/cong-nghe-te-bao';
import { HeartGLB, BodyGLB, AirwayGLB } from '../kits/organ';
import { BrainGLB } from '../kits/c2a';
import { CircBody } from '../kits/he-mach';
import { CarbonAtom } from '../kits/nguyen-tu';
import { CurveArrow, Pond, RainFall, CloudSoft } from '../kits/sinh-thai';
import { Earth } from '../kits/sinh-thai2';
import { Meadow, RealPlant } from '../kits/canh-that';
import { RealAnimal } from '../kits/animals-real';
import { SunDisc } from '../kits/mat-troi';

type V3 = [number, number, number];
const L = [
  { id: 'atom', vi: 'Nguyên tử', en: 'Atom', ipa: '/ˈætəm/', c: '#5b84ad', basic: false, dv: 'Cấp tổ chức trung gian nhỏ nhất; mọi vật sống và không sống đều cấu tạo từ nguyên tố hoá học (nhân proton/neutron và vỏ electron).', de: 'The smallest intermediate level; all matter is made of chemical elements.' },
  { id: 'molecule', vi: 'Phân tử', en: 'Molecule', ipa: '/ˈmɒlɪkjuːl/', c: '#6d8fb8', basic: false, dv: 'Cấp trung gian; các phân tử sinh học chỉ thể hiện đặc tính sống khi được tổ chức trong tế bào.', de: 'An intermediate level; biomolecules show life only when organised inside a cell.' },
  { id: 'organelle', vi: 'Bào quan', en: 'Organelle', ipa: '/ˌɔːɡəˈnel/', c: '#b5654a', basic: false, dv: 'Cấp trung gian cấu thành nên tế bào, thực hiện chức năng chuyên biệt (ví dụ ti thể, lục lạp).', de: 'An intermediate level that makes up the cell, e.g. a mitochondrion.' },
  { id: 'cell', vi: 'Tế bào', en: 'Cell', ipa: '/sel/', c: '#4f8296', basic: true, dv: 'Cấp cơ bản – đơn vị tổ chức nhỏ nhất có đầy đủ các đặc điểm của sự sống (trao đổi chất, sinh trưởng, sinh sản, cảm ứng).', de: 'A basic level – the smallest unit with all the characteristics of life.' },
  { id: 'tissue', vi: 'Mô', en: 'Tissue', ipa: '/ˈtɪʃuː/', c: '#b5657d', basic: false, dv: 'Cấp trung gian của cơ thể đa bào; tập hợp các tế bào cùng loại cùng thực hiện một chức năng nhất định.', de: 'An intermediate level of the body made of many similar cells.' },
  { id: 'organ', vi: 'Cơ quan', en: 'Organ', ipa: '/ˈɔːɡən/', c: '#a63d4d', basic: false, dv: 'Bậc cấu trúc trung gian gồm nhiều loại mô phối hợp thực hiện một chức năng (ví dụ tim, lá cây).', de: 'An intermediate level made of several tissues working together, e.g. the heart.' },
  { id: 'system', vi: 'Hệ cơ quan', en: 'Organ system', ipa: '/ˈɔːɡən ˈsɪstəm/', c: '#96404f', basic: false, dv: 'Bậc cấu trúc trung gian gồm nhiều cơ quan phối hợp thực hiện các quá trình sinh lí sống còn (ví dụ hệ tuần hoàn).', de: 'Several organs working together, e.g. the circulatory system.' },
  { id: 'organism', vi: 'Cơ thể', en: 'Organism', ipa: '/ˈɔːɡənɪzəm/', c: '#5d8f4a', basic: true, dv: 'Cấp cơ bản; một cá thể sống độc lập có các bậc trung gian là mô, cơ quan, hệ cơ quan.', de: 'A basic level with tissues, organs and organ systems inside.' },
  { id: 'population', vi: 'Quần thể', en: 'Population', ipa: '/ˌpɒpjuˈleɪʃn/', c: '#7d9a4a', basic: true, dv: 'Cấp cơ bản; tập hợp các cá thể cùng loài cùng sống trong một khu vực địa lí nhất định, vào thời điểm nhất định.', de: 'Individuals of one species living in one area at the same time.' },
  { id: 'community', vi: 'Quần xã', en: 'Community', ipa: '/kəˈmjuːnəti/', c: '#c9973f', basic: true, dv: 'Cấp cơ bản; các quần thể của nhiều loài khác nhau cùng tồn tại và tương tác trong một khu vực ở cùng thời điểm.', de: 'Populations of different species living together in one area.' },
  { id: 'ecosystem', vi: 'Hệ sinh thái', en: 'Ecosystem', ipa: '/ˈiːkəʊsɪstəm/', c: '#5d9a7d', basic: true, dv: 'Cấp cơ bản; quần xã sinh vật tương tác với nhau và với sinh cảnh (môi trường vô sinh). Năng lượng chủ yếu đến từ mặt trời.', de: 'Communities interacting with each other and the environment; energy comes mainly from the Sun.' },
  { id: 'biosphere', vi: 'Sinh quyển', en: 'Biosphere', ipa: '/ˈbaɪəsfɪə/', c: '#4f7d9e', basic: true, dv: 'Cấp cơ bản lớn nhất: toàn bộ các hệ sinh thái trên Trái Đất, nơi có sự sống.', de: 'The largest basic level: all ecosystems on Earth where life exists.' },
];

const parts: ModelDef['parts'] = [
  ...L.map((l, i) => ({
    id: l.id,
    stages: [Math.floor(i / 4)],
    nameVi: l.vi,
    nameEn: l.en,
    ipa: l.ipa,
    color: l.c,
    descVi: `${l.basic ? '[Cấp cơ bản] ' : '[Cấp trung gian] '}${l.dv}`,
    descEn: l.de,
  })),
  {
    id: 'sun',
    stages: [2],
    nameVi: 'Mặt trời – nguồn năng lượng',
    nameEn: 'The Sun – energy source',
    ipa: '/ðə ˈsʌn ˈenədʒi ˈsɔːs/',
    color: '#fbbf24',
    descVi: 'Năng lượng cung cấp cho thế giới sống chủ yếu đến từ mặt trời và được truyền qua các cấp độ cùng với sự chuyển hoá vật chất.',
    descEn: 'Energy for the living world comes mainly from the Sun and flows through the levels with matter.',
  },
];

/** Bài 3. Mỗi cấp độ là một vật thật; xếp từ nhỏ đến lớn theo sơ đồ thứ bậc của SGK tr. 18–22. Các vật không cùng tỉ lệ. */
const Next: React.FC<{ a: V3; b: V3 }> = ({ a, b }) => <CurveArrow pts={[a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.1, a[2]], b]} c="#7d93a0" r={0.03} />;
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="atom"><CarbonAtom p={[-3.75, 0.25, 0]} s={0.82} /></Part>
        <Part id="molecule"><Spin speed={0.25} position={[-1.75, 0.25, 0]}><DnaAtoms bp={15} unit={0.44} /></Spin></Part>
        <Part id="organelle"><MitoCut p={[0.35, 0.25, 0]} rot={[0.12, 0, 0.28]} s={1.45} n={9} /></Part>
        <Part id="cell"><AnimalCell p={[3.15, 0.25, 0]} s={0.62} rich={false} /></Part>
        <Next a={[-2.85, 0.25, 0.4]} b={[-2.35, 0.25, 0.4]} /><Next a={[-1.15, 0.25, 0.4]} b={[-0.65, 0.25, 0.4]} /><Next a={[1.2, 0.25, 0.4]} b={[1.62, 0.25, 0.4]} />
        <Tag show={stage === 0} p={[-1.75, 2.75, 0.4]} tone="slate">Các cấp tổ chức trung gian</Tag>
        <Tag show={stage === 0} p={[3.15, 2.75, 0.4]} tone="emerald">Cấp tổ chức cơ bản nhỏ nhất</Tag>
        <Tag show={stage === 0} p={[-3.75, -0.95, 0.4]} tone="slate">Nguyên tử carbon</Tag>
        <Tag show={stage === 0} p={[-1.75, -1.5, 0.4]} tone="slate">Phân tử DNA</Tag>
        <Tag show={stage === 0} p={[0.35, -0.95, 0.4]} tone="slate">Ti thể</Tag>
        <Label id="atom" p={[-3.85, -2.2, 0.5]} anchor={[-3.75, -0.2, 0.5]} />
        <Label id="molecule" p={[-1.75, -2.55, 0.5]} anchor={[-1.75, -0.75, 0.3]} />
        <Label id="organelle" p={[0.4, -2.2, 0.5]} anchor={[0.35, -0.1, 0.3]} />
        <Label id="cell" p={[3.2, -2.55, 0.5]} anchor={[3.15, -1.1, 0.5]} />
      </Damp>

      <Damp exact s={w(1)}>
        <Part id="tissue"><HeartMuscleCells p={[-3.75, 0.35, 0]} s={0.86} /></Part>
        <Part id="organ"><HeartGLB scale={14} offset={[-1.45, 0.3, 0]} beatAmp={0.03} /></Part>
        <Part id="system"><CircBody p={[1.05, -0.12, 0]} s={0.82} /></Part>
        <Part id="organism"><group position={[3.6, -0.12, 0]} scale={0.82}><BodyGLB /><AirwayGLB center={[0, 0, 0]} /><BrainGLB scale={3.35} offset={[0, 2.78, 0]} /></group></Part>
        <Next a={[-2.72, 0.35, 0.4]} b={[-2.32, 0.35, 0.4]} /><Next a={[-0.75, 0.35, 0.4]} b={[-0.35, 0.35, 0.4]} /><Next a={[2.08, 1.35, 0.4]} b={[2.52, 1.35, 0.4]} />
        <Tag show={stage === 1} p={[-3.75, 1.45, 0.4]} tone="slate">Mô cơ tim</Tag>
        <Tag show={stage === 1} p={[-1.45, 1.85, 0.4]} tone="slate">Tim</Tag>
        <Tag show={stage === 1} p={[1.05, 2.98, 0.4]} tone="slate">Hệ tuần hoàn</Tag>
        <Tag show={stage === 1} p={[3.6, 2.98, 0.4]} tone="emerald">Cấp tổ chức cơ bản</Tag>
        <Label id="tissue" p={[-3.75, -1.35, 0.5]} anchor={[-3.75, -0.25, 0.3]} />
        <Label id="organ" p={[-1.45, -1.75, 0.5]} anchor={[-1.45, -0.45, 0.4]} />
        <Label id="system" p={[-0.35, -2.75, 0.5]} anchor={[0.72, -1.5, 0.1]} />
        <Label id="organism" p={[2.35, -2.75, 0.5]} anchor={[3.25, -1.7, 0.1]} />
      </Damp>

      <Damp exact s={w(2)}>
        <Part id="population">
          <group position={[-2.55, 0.5, 0]}>
            <Meadow w={3.7} d={2.2} grass={900} len={0.16} />
            {([[-1.15, -0.25, 1.05, 0.3], [-0.2, -0.45, 1.0, -0.5], [0.85, -0.2, 1.05, 0.2], [-0.55, 0.42, 1.1, 0.1], [0.5, 0.5, 0.75, -0.2]] as number[][]).map(([x, z, s, r], i) => <RealAnimal key={i} id="deer" size={s} position={[x, 0.02, z]} rotation={[0, r, 0]} flip={i % 2 === 1} />)}
          </group>
        </Part>
        <Part id="community">
          <group position={[2.55, 0.5, 0]}>
            <Meadow w={3.9} d={2.3} grass={900} len={0.16} seed={4} />
            <RealPlant id="oak" h={2.1} p={[-1.1, 0, -0.55]} /><RealPlant id="pine" h={1.9} p={[1.25, 0, -0.6]} /><RealPlant id="bush" h={0.55} p={[0.35, 0, -0.55]} />
            <RealAnimal id="deer" size={0.95} position={[-0.25, 0.02, 0.05]} /><RealAnimal id="fox" size={0.62} position={[0.95, 0.02, 0.45]} flip /><RealAnimal id="rabbit" size={0.32} position={[-1.05, 0.02, 0.55]} />
            <RealAnimal id="mushroom" size={0.2} position={[-1.45, 0.02, 0.3]} /><RealAnimal id="butterfly" size={0.22} position={[0.35, 0.95, 0.5]} ground={false} />
          </group>
        </Part>
        <Part id="ecosystem">
          <group position={[-2.45, -2.5, 0]}>
            <Meadow w={4.4} d={2.5} grass={800} len={0.15} seed={7} holes={[[0.75, 0.25, 1.2, 0.72]]} />
            <Pond p={[0.75, 0.02, 0.25]} w={2.2} d={1.25} />
            <RealPlant id="oak" h={1.55} p={[-1.55, 0, -0.45]} /><RealPlant id="pine" h={1.35} p={[-0.75, 0, -0.75]} /><RealPlant id="bush" h={0.4} p={[1.65, 0, -0.65]} />
            <RealAnimal id="deer" size={0.72} position={[-0.95, 0.02, 0.35]} /><RealAnimal id="duck" size={0.26} position={[0.75, 0.04, 0.25]} /><RealAnimal id="frog" size={0.17} position={[-0.32, 0.03, 0.75]} />
            <CloudSoft p={[1.1, 1.85, -0.5]} s={0.62} dark /><RainFall p={[1.1, 0.75, -0.4]} w={1.0} h={1.5} d={0.4} n={60} />
          </group>
        </Part>
        <Part id="biosphere"><Earth p={[2.75, -1.75, 0]} r={1.12} /></Part>
        <Part id="sun"><group position={[-0.15, 2.45, -0.5]}><SunDisc r={0.36} /></group></Part>
        <Next a={[-0.45, 0.95, 0.6]} b={[0.25, 0.95, 0.6]} /><CurveArrow pts={[[0.75, 0.2, 0.8], [0.25, -0.35, 0.9], [-0.35, -0.75, 0.8]]} c="#7d93a0" r={0.03} /><Next a={[0.25, -1.9, 0.6]} b={[1.15, -1.9, 0.6]} />
        <Tag show={stage === 2} p={[1.45, 2.85, 0.4]} tone="amber">Nguồn năng lượng chủ yếu cho thế giới sống</Tag>
        <Label id="population" p={[-4.15, 2.05, 0.5]} anchor={[-3.5, 1.0, 0.3]} />
        <Label id="community" p={[4.35, 2.35, 0.5]} anchor={[3.4, 1.0, 0.3]} />
        <Label id="ecosystem" p={[-4.2, -0.45, 0.5]} anchor={[-3.6, -1.9, 0.3]} />
        <Label id="biosphere" p={[4.4, -0.55, 0.5]} anchor={[3.3, -1.0, 0.7]} />
        <Label id="sun" p={[-1.75, 2.75, 0.4]} anchor={[-0.35, 2.4, -0.4]} />
      </Damp>
    </group>
  );
};

const def: ModelDef = {
  id: 'm03_levels',
  titleVi: 'Các cấp độ tổ chức của thế giới sống',
  titleEn: 'Levels of organisation of the living world',
  source: 'SGK Sinh học 10 KNTT – Bài 3, tr. 18–22',
  parts,
  stages: [
    { titleVi: 'Từ nguyên tử đến tế bào', titleEn: 'From atom to cell', descVi: 'Nguyên tử, phân tử, bào quan là các cấp tổ chức trung gian; tế bào là đơn vị tổ chức nhỏ nhất có đầy đủ các đặc điểm của sự sống.', descEn: 'Atoms, molecules and organelles are intermediate levels; the cell is the smallest unit with all the characteristics of life.' },
    { titleVi: 'Từ mô đến cơ thể', titleEn: 'From tissue to organism', descVi: 'Cơ thể có các bậc cấu trúc trung gian là mô, cơ quan, hệ cơ quan; các bộ phận tương tác tạo nên đặc tính nổi trội.', descEn: 'The organism has tissues, organs and organ systems; interacting parts give emergent properties.' },
    { titleVi: 'Từ quần thể đến sinh quyển', titleEn: 'From population to biosphere', descVi: 'Quần thể, quần xã, hệ sinh thái là các cấp tổ chức cơ bản trên cơ thể; năng lượng chủ yếu đến từ Mặt Trời.', descEn: 'Populations, communities and ecosystems are basic levels above the organism; energy comes mainly from the Sun.' },
  ],
  Scene,
  camera: [0, 0.35, 9.8],
  timeline: true,
  real: true,
  sceneCuts: [0, 1],
  transitionSec: 4,
  theme: 'daylight',
  autoRotate: false,
};
export default def;
