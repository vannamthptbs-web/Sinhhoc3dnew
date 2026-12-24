import React from 'react';
import { ModelDef, Part, Label, Flow, Tag, Arrow, Damp, Bob, kf } from '../engine';
import { SunGlow } from '../kits/nature';
import { RealAnimal } from '../kits/animals-real';
import { Meadow, RealPlant, Branch } from '../kits/canh-that';
import { Pond, CloudSoft, RainFall, CactusReal, Sand, Rock, Board, axes, curve, word } from '../kits/sinh-thai';

/** Bài 23 Sinh 12 – Môi trường, nhân tố sinh thái, giới hạn, ổ sinh thái. */
const parts: ModelDef['parts'] = [
  { id: 'moi_truong', nameVi: 'Môi trường sống', nameEn: 'Environment / habitat', ipa: '/ɪnˈvaɪrənmənt ɔː ˈhæbɪtæt/', color: '#0891b2', stages: [0], descVi: 'Đất, nước, trên cạn và sinh vật: tất cả những gì bao quanh, tác động lên sinh vật.', descEn: 'Soil, water, land and other organisms surrounding a species.' },
  { id: 'nhan_to', nameVi: 'Nhân tố vô sinh – hữu sinh', nameEn: 'Abiotic and biotic factors', ipa: '/ˌeɪbaɪˈɒtɪk ənd baɪˈɒtɪk ˈfæktəz/', color: '#f59e0b', stages: [1], descVi: 'Ánh sáng, nhiệt độ, mưa (vô sinh) và thức ăn, kẻ thù, bạn cùng loài (hữu sinh) tác động tổng hợp.', descEn: 'Light, temperature and rain plus food, enemies and companions act together.' },
  { id: 'gioi_han', nameVi: 'Giới hạn sinh thái', nameEn: 'Tolerance range', ipa: '/ˈtɒlərəns reɪndʒ/', color: '#db2777', stages: [2], descVi: 'Khoảng thuận lợi ở giữa, hai khoảng chống chịu hai bên; ngoài giới hạn sinh vật chết.', descEn: 'Optimum in the middle, stress zones at both sides; outside, organisms die.' },
  { id: 'o_sinh_thai', nameVi: 'Ổ sinh thái – thích nghi', nameEn: 'Ecological niche and adaptation', ipa: '/ˌiːkəˈlɒdʒɪkl niːʃ ənd ˌædæpˈteɪʃn/', color: '#16a34a', stages: [3], descVi: 'Ổ sinh thái là vai trò của loài; phân li ổ và thích nghi giúp nhiều loài cùng tồn tại.', descEn: 'A niche is a species’ role; separation and adaptation allow coexistence.' },
];

const H = Math.PI / 2;
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* 1. Bốn loại môi trường */}
      <Damp exact s={w(0)}>
        <Part id="moi_truong">
          <Meadow p={[0, -2.3, -0.2]} w={10.8} d={5.0} grass={2700} len={0.24} seed={2} holes={[[2.75, 0.55, 2.2, 1.2]]} />
          <RealPlant id="oak" h={5.0} p={[-3.4, -2.3, -1.0]} />
          <Pond p={[2.75, -2.3, 0.35]} w={3.9} d={2.1} />
          <RealAnimal id="frog" size={0.75} position={[1.05, -2.2, 1.05]} rotation={[0, -0.6, 0]} />
          <RealAnimal id="fish" size={1.15} position={[2.9, -2.12, 0.45]} rotation={[0, 0.25, 0]} ground={false} />
          <RealAnimal id="rabbit" size={1.35} position={[-1.15, -2.3, 0.7]} rotation={[0, Math.PI, 0]} />
          <RealAnimal id="snail" size={0.8} position={[-3.9, -2.28, 1.2]} rotation={[0, -0.4, 0]} />
          <RealAnimal id="crow" size={0.85} position={[-2.15, 0.05, -0.55]} rotation={[0, -0.4, 0]} />
        </Part>
        <Tag show={stage === 0} p={[-3.4, 3.05, 0]} tone="emerald">Môi trường trên cạn</Tag>
        <Tag show={stage === 0} p={[2.9, -0.95, 0.4]} tone="sky">Môi trường nước</Tag>
        <Tag show={stage === 0} p={[-3.7, -3.05, 0.9]} tone="amber">Môi trường đất: giun, vi khuẩn, rễ cây</Tag>
        <Tag show={stage === 0} p={[0.9, 0.45, 0.4]} tone="slate">Môi trường sinh vật: cơ thể vật chủ của kí sinh</Tag>
      </Damp>

      {/* 2. Nhân tố vô sinh, hữu sinh */}
      <Damp exact s={w(1)}>
        <SunGlow p={[-4.1, 2.75, -0.8]} target={[-2.2, -1.2, 0]} />
        <Meadow p={[0, -2.3, -0.2]} w={10.6} d={4.8} grass={2700} len={0.24} seed={9} />
        <Part id="nhan_to">
          <RealPlant id="ash" h={4.6} p={[-2.6, -2.3, -1.0]} rotY={0.6} />
          <CloudSoft p={[3.1, 2.55, -0.6]} s={1.15} dark /><RainFall p={[3.1, 0.2, -0.4]} w={2.4} h={4.4} />
          <RealAnimal id="rabbit" size={1.35} position={[0.25, -2.3, 0.75]} rotation={[0, Math.PI, 0]} />
          <RealAnimal id="fox" size={2.5} position={[2.95, -2.3, 0.2]} rotation={[0, Math.PI - 0.15, 0]} />
        </Part>
        <Tag show={stage === 1} p={[-3.7, 1.0, 0.5]} tone="amber">Vô sinh: ánh sáng, nhiệt độ</Tag>
        <Tag show={stage === 1} p={[3.3, 0.95, 0.5]} tone="sky">Vô sinh: mưa, độ ẩm</Tag>
        <Tag show={stage === 1} p={[0.2, -2.95, 0.8]} tone="emerald">Hữu sinh: cỏ là thức ăn của thỏ</Tag>
        <Tag show={stage === 1} p={[3.1, -2.95, 0.8]} tone="rose">Hữu sinh: cáo săn thỏ</Tag>
      </Damp>

      {/* 3. Đồ thị giới hạn sinh thái */}
      <Damp exact s={w(2)}>
        <Part id="gioi_han">
          <Board p={[0, 0.15, 0]} w={5.6} h={3.4} s={1.5} k="b23-gioihan2" draw={(x, W, He) => {
            const L = 130, R = W - 90, B = He - 175, T = 130, X = (u: number) => L + 60 + u * (R - L - 130), Y = (v: number) => B - v * (B - T - 60);
            const f = (u: number) => Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.9);
            const zone = (a: number, b: number, c: string) => { x.fillStyle = c; x.fillRect(X(a), T, X(b) - X(a), B - T); };
            zone(0, 0.27, '#dcebf7'); zone(0.27, 0.73, '#dff1df'); zone(0.73, 1, '#fae3da');
            axes(x, L, T, R, B, 'Nhiệt độ', 'Mức sinh trưởng');
            curve(x, Array.from({ length: 101 }, (_, i) => [X(i / 100), Y(f(i / 100))]), '#1f6b3a', 13);
            curve(x, [[X(0.5), Y(1)], [X(0.5), B]], '#1f6b3a', 5, [16, 14]);
            [[0, '#1d5f92'], [1, '#b3392b'], [0.5, '#1f6b3a']].forEach(([u, c]) => { x.fillStyle = c as string; x.beginPath(); x.arc(X(u as number), u === 0.5 ? Y(1) : B, 17, 0, 7); x.fill(); });
            word(x, 'Điểm cực thuận', X(0.5), Y(1) - 34, '#1f6b3a', 42, 700);
            word(x, 'Khoảng thuận lợi', X(0.5), Y(0.42), '#1f6b3a', 44, 700);
            word(x, 'Khoảng', X(0.135), T + 60, '#1d5f92', 38, 600); word(x, 'chống chịu', X(0.135), T + 106, '#1d5f92', 38, 600);
            word(x, 'Khoảng', X(0.865), T + 60, '#b3392b', 38, 600); word(x, 'chống chịu', X(0.865), T + 106, '#b3392b', 38, 600);
            word(x, 'Giới hạn dưới', X(0), B + 58, '#1d5f92', 38, 700); word(x, '(điểm gây chết)', X(0), B + 104, '#1d5f92', 34, 500);
            word(x, 'Giới hạn trên', X(1) - 50, B + 100, '#b3392b', 38, 700); word(x, '(điểm gây chết)', X(1) - 50, B + 142, '#b3392b', 34, 500);
            word(x, 'GIỚI HẠN SINH THÁI VỀ NHIỆT ĐỘ', W / 2, 78, '#14303f', 50, 700);
          }} />
        </Part>
        <Tag show={stage === 2} p={[0, -2.6, 0.4]} tone="slate">Ra ngoài hai giới hạn, sinh vật chết</Tag>
      </Damp>

      {/* 4. Ổ sinh thái, thích nghi */}
      <Damp exact s={w(3)}>
        <Meadow p={[-2.6, -2.3, -0.2]} w={5.2} d={4.4} grass={1500} len={0.24} seed={12} />
        <Sand p={[2.75, -2.3, -0.2]} w={5.2} d={4.0} />
        <Part id="o_sinh_thai">
          <RealPlant id="oak" h={5.4} p={[-2.9, -2.3, -0.9]} rotY={2.1} />
          <RealAnimal id="finch" size={1.0} position={[-1.7, 1.75, 0.2]} rotation={[0, 0.3, 0]} />
          <RealAnimal id="crow" size={0.9} position={[-3.95, -2.28, 0.95]} rotation={[0, -0.5, 0]} />
          <Branch p={[-1.6, 1.68, 0.05]} len={1.8} r={0.06} rot={[0, 0, H]} />
          <CactusReal p={[2.3, -2.32, -0.5]} s={1.35} /><CactusReal p={[4.2, -2.32, -0.9]} s={0.8} rot={[0, 1.2, 0]} />
          <Rock p={[3.75, -2.2, 0.55]} s={0.42} seed={4} />
          <RealAnimal id="snake" size={1.35} position={[2.5, -2.28, 0.95]} rotation={[0, 0.4, 0]} />
        </Part>
        <Tag show={stage === 3} p={[-1.35, 2.85, 0.4]} tone="sky">Chim sẻ kiếm ăn trên tán</Tag>
        <Tag show={stage === 3} p={[-3.55, -2.95, 0.8]} tone="slate">Quạ kiếm ăn dưới đất: khác ổ, ít cạnh tranh</Tag>
        <Tag show={stage === 3} p={[3.1, 1.65, 0.4]} tone="amber">Xương rồng: lá thành gai, thân mọng nước</Tag>
      </Damp>

      <Label id="moi_truong" p={[0.8, 2.3, 0.4]} anchor={[-1.9, 0.9, -0.4]} />
      <Label id="nhan_to" p={[0.3, 2.2, 0.4]} anchor={[0.25, -1.1, 0.8]} />
      <Label id="gioi_han" p={[4.1, 2.95, 0.4]} anchor={[1.6, 1.0, 0.1]} onlySelected />
      <Label id="o_sinh_thai" p={[0.2, 0.7, 0.4]} anchor={[-1.6, 0.6, 0.0]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m23_ecological_factors',
  titleVi: 'Môi trường và nhân tố sinh thái',
  titleEn: 'Environment and Ecological Factors',
  source: 'SGK Sinh học 12 KNTT – Bài 23',
  parts,
  stages: [
    { titleVi: 'Môi trường sống', titleEn: 'Environment', descVi: 'Đất, nước, trên cạn và sinh vật bao quanh, tác động lên sinh vật.', descEn: 'Soil, water, land and other organisms.' },
    { titleVi: 'Nhân tố vô sinh – hữu sinh', titleEn: 'Abiotic and biotic factors', descVi: 'Nắng, nhiệt, mưa cùng thức ăn, kẻ thù tác động đồng thời, tổng hợp.', descEn: 'Physical factors and living factors act together.' },
    { titleVi: 'Giới hạn sinh thái', titleEn: 'Tolerance range', descVi: 'Khoảng thuận lợi ở giữa, chống chịu hai bên, ngoài giới hạn sinh vật chết.', descEn: 'Optimum, stress zones and lethal limits.' },
    { titleVi: 'Ổ sinh thái và thích nghi', titleEn: 'Niche and adaptation', descVi: 'Phân li ổ sinh thái và thích nghi giúp nhiều loài cùng tồn tại.', descEn: 'Niche separation reduces competition.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
