import React from 'react';
import { ModelDef, Part, Label, Tag, Damp, kf } from '../engine';
import { RealAnimal } from '../kits/animals-real';
import { Meadow, RealPlant } from '../kits/canh-that';
import { Board, AgePyramid, axes, curve, word } from '../kits/sinh-thai';

/** Bài 24 Sinh 12 – Sinh thái học quần thể. */
const parts: ModelDef['parts'] = [
  { id: 'quan_the', nameVi: 'Quần thể – mật độ', nameEn: 'Population and density', ipa: '/ˌpɒpjuˈleɪʃn ənd ˈdensəti/', color: '#16a34a', stages: [0], descVi: 'Tập hợp cá thể cùng loài, cùng nơi, cùng thời điểm; mật độ là đặc trưng quan trọng nhất.', descEn: 'Same species in one area; density is the key feature.' },
  { id: 'phan_bo', nameVi: 'Kiểu phân bố cá thể', nameEn: 'Distribution patterns', ipa: '/ˌdɪstrɪˈbjuːʃn ˈpætnz/', color: '#0284c7', stages: [1], descVi: 'Đều, ngẫu nhiên và theo nhóm; phân bố theo nhóm phổ biến nhất trong tự nhiên.', descEn: 'Uniform, random and clumped; clumped is most common.' },
  { id: 'cau_truc_tuoi', nameVi: 'Cấu trúc tuổi – giới tính', nameEn: 'Age structure and sex ratio', ipa: '/ˈeɪdʒ ˈstrʌktʃə ənd ˈseks ˈreɪʃiəʊ/', color: '#db2777', stages: [2], descVi: 'Tháp tuổi đáy rộng: quần thể phát triển; đáy hẹp: suy thoái.', descEn: 'A wide-based age pyramid means a growing population.' },
  { id: 'tang_truong', nameVi: 'Tăng trưởng J – S, sức chứa K', nameEn: 'J and S growth, carrying capacity', ipa: '/ˈdʒeɪ ənd ˈes ɡrəʊθ ˈkæriɪŋ kəˈpæsəti/', color: '#f59e0b', stages: [3], descVi: 'Chữ J khi không giới hạn; chữ S chậm dần, dao động quanh sức chứa K.', descEn: 'J-shaped when unlimited, S-shaped around carrying capacity K.' },
];

const RABBITS: [number, number, number, number][] = [[-2.3, 0.6, 1.25, Math.PI], [-1.0, -0.6, 1.1, Math.PI + 0.35], [0.15, 0.95, 1.3, Math.PI - 0.3], [1.35, -0.2, 1.15, Math.PI + 0.3], [2.65, 0.65, 1.3, Math.PI + 0.2], [3.7, -0.5, 1.05, Math.PI - 0.4], [0.95, 1.55, 0.62, Math.PI], [1.6, 1.45, 0.58, Math.PI + 0.4]];
const UNIFORM: [number, number][] = [-1, 0, 1].flatMap(a => [-1, 0, 1].map(b => [a * 0.98, b * 0.98 + 0.05] as [number, number]));
const RANDOM: [number, number][] = [[-1.1, -0.75], [-0.25, -1.15], [1.05, -0.95], [0.45, -0.25], [-0.85, 0.35], [1.2, 0.45], [-0.15, 0.75], [-1.0, 1.15], [0.7, 1.25]];
const CLUMP: [number, number][] = [[-0.95, -0.95], [-0.5, -0.7], [-1.05, -0.45], [-0.45, -1.2], [0.75, 0.35], [1.15, 0.65], [0.65, 0.85], [1.05, 1.15], [0.35, 0.6]];
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* 1. Quần thể thỏ */}
      <Damp exact s={w(0)}>
        <Meadow p={[0, -2.35, -0.2]} w={10.8} d={5.2} grass={2900} len={0.22} seed={3} />
        <RealPlant id="oak" h={4.6} p={[-4.0, -2.35, -1.2]} />
        <Part id="quan_the">
          {RABBITS.map(([x, z, s, r], i) => <RealAnimal key={i} id="rabbit" size={s} position={[x, -2.35, z]} rotation={[0, r, 0]} />)}
        </Part>
        <Tag show={stage === 0} p={[0.9, 0.75, 0.4]} tone="emerald">Cùng loài, cùng nơi, cùng thời điểm, sinh sản với nhau</Tag>
        <Tag show={stage === 0} p={[0.4, -3.05, 0.8]} tone="amber">Mật độ = số cá thể / đơn vị diện tích</Tag>
      </Damp>

      {/* 2. Ba kiểu phân bố, nhìn từ trên xuống */}
      <Damp exact s={w(1)}>
        <Part id="phan_bo">
          {([[-3.55, UNIFORM, 21], [0, RANDOM, 22], [3.55, CLUMP, 23]] as [number, [number, number][], number][]).map(([x, pts, sd], k) => (
            <group key={k} position={[x, -0.35, 0]} rotation={[0.82, 0, 0]}>
              <Meadow p={[0, 0, 0]} w={3.35} d={3.5} grass={900} len={0.13} seed={sd} />
              {pts.map(([a, b], i) => <RealAnimal key={i} id="rabbit" size={0.52} position={[a, 0, b]} rotation={[0, k === 0 ? Math.PI : Math.PI + Math.sin(i * 5 + k) * 0.8, 0]} />)}
            </group>
          ))}
        </Part>
        <Tag show={stage === 1} p={[-3.55, 1.7, 0]} tone="sky">Phân bố đều</Tag>
        <Tag show={stage === 1} p={[0, 1.7, 0]} tone="amber">Phân bố ngẫu nhiên</Tag>
        <Tag show={stage === 1} p={[3.55, 1.7, 0]} tone="emerald">Phân bố theo nhóm</Tag>
        <Tag show={stage === 1} p={[-3.55, -2.35, 0.6]} tone="slate">Cạnh tranh gay gắt</Tag>
        <Tag show={stage === 1} p={[0, -2.35, 0.6]} tone="slate">Không cạnh tranh, không tụ họp</Tag>
        <Tag show={stage === 1} p={[3.55, -2.35, 0.6]} tone="slate">Phổ biến nhất, hỗ trợ nhau</Tag>
      </Damp>

      {/* 3. Ba dạng tháp tuổi */}
      <Damp exact s={w(2)}>
        <Part id="cau_truc_tuoi">
          <AgePyramid p={[-3.6, -1.45, 0]} s={0.92} rows={[1.6, 1.25, 0.92, 0.6, 0.28]} />
          <AgePyramid p={[0, -1.45, 0]} s={0.92} rows={[1.05, 1.03, 0.98, 0.85, 0.5]} />
          <AgePyramid p={[3.6, -1.45, 0]} s={0.92} rows={[0.5, 0.72, 0.98, 1.08, 0.75]} />
        </Part>
        <Tag show={stage === 2} p={[-3.6, -2.0, 0.5]} tone="emerald">Đáy rộng: quần thể phát triển</Tag>
        <Tag show={stage === 2} p={[0, -2.0, 0.5]} tone="sky">Đáy vừa: quần thể ổn định</Tag>
        <Tag show={stage === 2} p={[3.6, -2.0, 0.5]} tone="rose">Đáy hẹp: quần thể suy thoái</Tag>
        <Tag show={stage === 2} p={[-2.9, 2.15, 0]} tone="emerald">Xanh: tuổi trước sinh sản</Tag>
        <Tag show={stage === 2} p={[0.2, 2.15, 0]} tone="amber">Vàng: tuổi sinh sản</Tag>
        <Tag show={stage === 2} p={[3.2, 2.15, 0]} tone="rose">Đỏ: tuổi sau sinh sản</Tag>
        <Tag show={stage === 2} p={[0, -2.6, 0.5]} tone="slate">Mỗi tầng: bên trái là đực, bên phải là cái</Tag>
      </Damp>

      {/* 4. Đường cong tăng trưởng */}
      <Damp exact s={w(3)}>
        <Part id="tang_truong">
          <Board p={[-2.6, 0.3, 0]} w={4.8} h={4.1} k="b24-J" draw={(x, W, He) => {
            axes(x, 150, 200, W - 90, He - 130, 'Thời gian', 'Số lượng cá thể');
            const X = (u: number) => 170 + u * (W - 300), Y = (v: number) => He - 140 - v * (He - 390);
            curve(x, Array.from({ length: 60 }, (_, i) => { const u = i / 59; return [X(u * 0.92), Y(0.04 * Math.exp(u * 3.2))]; }), '#c2412d', 16);
            word(x, 'Tăng trưởng chữ J', W / 2, 92, '#8f2c1d', 66, 700); word(x, 'theo tiềm năng sinh học', W / 2, 150, '#475569', 44, 500);
          }} />
          <Board p={[2.6, 0.3, 0]} w={4.8} h={4.1} k="b24-S" draw={(x, W, He) => {
            axes(x, 150, 200, W - 90, He - 130, 'Thời gian', 'Số lượng cá thể');
            const X = (u: number) => 170 + u * (W - 300), Y = (v: number) => He - 140 - v * (He - 390);
            curve(x, [[X(0), Y(0.82)], [X(1), Y(0.82)]], '#2f7d4f', 7, [22, 16]);
            curve(x, Array.from({ length: 90 }, (_, i) => { const u = i / 89, l = 0.82 / (1 + Math.exp(-13 * (u - 0.42))); return [X(u), Y(l + (u > 0.72 ? 0.028 * Math.sin((u - 0.72) * 44) : 0))]; }), '#1d5f92', 16);
            word(x, 'Tăng trưởng chữ S', W / 2, 92, '#164a73', 66, 700); word(x, 'trong môi trường bị giới hạn', W / 2, 150, '#475569', 44, 500); word(x, 'K: sức chứa của môi trường', X(0.03), Y(0.82) - 24, '#2f7d4f', 42, 700, 'left');
          }} />
        </Part>
        <Tag show={stage === 3} p={[0, -2.35, 0.4]} tone="slate">Mật độ cao → thiếu thức ăn, chỗ ở → sinh giảm, tử tăng</Tag>
      </Damp>

      <Label id="quan_the" p={[3.7, 0.0, 0.4]} anchor={[2.7, -1.6, 0.6]} />
      <Label id="phan_bo" p={[0.2, 2.7, 0.4]} anchor={[0, 0.9, 0.2]} />
      <Label id="cau_truc_tuoi" p={[-1.9, 1.35, 0.4]} anchor={[-3.2, -0.4, 0.3]} />
      <Label id="tang_truong" p={[0, 3.1, 0.4]} anchor={[1.3, 1.2, 0.2]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m24_population_ecology',
  titleVi: 'Sinh thái học quần thể',
  titleEn: 'Population Ecology',
  source: 'SGK Sinh học 12 KNTT – Bài 24',
  parts,
  stages: [
    { titleVi: 'Quần thể và mật độ', titleEn: 'Population and density', descVi: 'Cùng loài, cùng nơi, cùng thời điểm; mật độ chi phối cạnh tranh, sinh sản.', descEn: 'Density drives competition and reproduction.' },
    { titleVi: 'Kiểu phân bố cá thể', titleEn: 'Distribution patterns', descVi: 'Đều, ngẫu nhiên, theo nhóm; theo nhóm phổ biến nhất.', descEn: 'Uniform, random and clumped distribution.' },
    { titleVi: 'Cấu trúc tuổi', titleEn: 'Age structure', descVi: 'Tháp tuổi cho biết quần thể phát triển, ổn định hay suy thoái.', descEn: 'Age pyramids show population trends.' },
    { titleVi: 'Tăng trưởng J – S và sức chứa K', titleEn: 'Growth curves and K', descVi: 'Tự nhiên theo chữ S, dao động quanh sức chứa của môi trường.', descEn: 'Logistic growth around carrying capacity.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
