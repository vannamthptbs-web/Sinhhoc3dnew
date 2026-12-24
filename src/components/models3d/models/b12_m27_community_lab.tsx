import React from 'react';
import { ModelDef, Part, Label, Tag, Damp, Bob, kf } from '../engine';
import { RealAnimal } from '../kits/animals-real';
import { Meadow, RealPlant, Branch } from '../kits/canh-that';
import { Board, Daisies, QuadratFrame, TransectLine, axes, word } from '../kits/sinh-thai';

/** Bài 27 Sinh 12 – Thực hành đặc trưng quần xã. */
const parts: ModelDef['parts'] = [
  { id: 'khao_sat', nameVi: 'Khảo sát ô mẫu – tuyến', nameEn: 'Quadrat and transect survey', ipa: '/ˈkwɒdrət ənd ˈtrænsekt ˈsɜːveɪ/', color: '#db2777', stages: [0], descVi: 'Đặt ô mẫu ngẫu nhiên hoặc đi tuyến, đếm cá thể từng loài, chụp ảnh minh chứng.', descEn: 'Count species in quadrats or along transects.' },
  { id: 'phong_phu', nameVi: 'Độ phong phú tương đối', nameEn: 'Relative abundance', ipa: '/ˈrelətɪv əˈbʌndəns/', color: '#16a34a', stages: [1], descVi: 'Tỉ lệ phần trăm cá thể mỗi loài; cao nhất thường là loài ưu thế.', descEn: 'Percentage of individuals of each species.' },
  { id: 'tang_quan_he', nameVi: 'Phân tầng – quan hệ loài', nameEn: 'Layers and interactions', ipa: '/ˈleɪəz ənd ˌɪntəˈrækʃnz/', color: '#0284c7', stages: [2], descVi: 'Ghi tầng cây cao, bụi, thảm cỏ và quan hệ ong–hoa, sâu–lá, chim–sâu.', descEn: 'Record layers and observed interactions.' },
  { id: 'bao_cao_qx', nameVi: 'Báo cáo – bảo vệ quần xã', nameEn: 'Report and habitat protection', ipa: '/rɪˈpɔːt ənd ˈhæbɪtæt prəˈtekʃn/', color: '#f59e0b', stages: [3], descVi: 'Bảng loài, biểu đồ, nhận xét đa dạng; không phá sinh cảnh, trả mẫu về tự nhiên.', descEn: 'Tables, charts and protecting the surveyed habitat.' },
];

const H = Math.PI / 2;
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* 1. Ô mẫu và tuyến khảo sát */}
      <Damp exact s={w(0)}>
        <group position={[0, 0.7, 0]} rotation={[0.36, 0, 0]}>
          <Part id="khao_sat">
            <Meadow p={[0, -2.3, -0.1]} w={10.8} d={6.2} grass={2900} len={0.2} seed={16} />
            <RealPlant id="ash" h={3.8} p={[-4.1, -2.3, -1.6]} /><RealPlant id="bush" h={1.2} p={[3.4, -2.3, -1.5]} /><RealPlant id="bush" h={0.95} p={[-0.3, -2.3, -1.7]} rotY={2} />
            <QuadratFrame p={[-2.1, -2.2, 0.9]} a={2.0} grid={3} />
            <Daisies p={[-2.1, -2.28, 0.9]} at={[[-0.6, 0.3], [-0.2, -0.5], [0.35, 0.1], [0.7, -0.3], [0.1, 0.7]]} h={0.32} r={0.12} />
            <Daisies p={[-2.1, -2.28, 0.9]} at={[[-0.7, -0.3], [0.55, 0.65], [-0.1, 0.15]]} h={0.3} r={0.1} c="#f3a9c9" />
            <TransectLine a={[0.4, -2.3, 1.9]} b={[4.5, -2.3, -0.5]} n={6} />
            <Daisies p={[2.5, -2.28, 1.1]} at={[[-1.2, 0.6], [-0.4, 0.35], [0.5, -0.3], [1.3, -0.6]]} h={0.3} r={0.11} c="#f5d24c" />
            <RealAnimal id="snail" size={0.6} position={[1.6, -2.28, 1.9]} rotation={[0, 2.6, 0]} />
          </Part>
        </group>
        <Tag show={stage === 0} p={[-2.1, 0.35, 0.8]} tone="rose">Ô mẫu đặt ngẫu nhiên</Tag>
        <Tag show={stage === 0} p={[2.7, 0.25, 0.4]} tone="sky">Đi theo tuyến, ghi loài gặp hai bên dây</Tag>
        <Tag show={stage === 0} p={[0, -3.05, 0.9]} tone="slate">Đếm từng loài, chụp ảnh, ghi thời gian và thời tiết</Tag>
      </Damp>

      {/* 2. Độ phong phú tương đối */}
      <Damp exact s={w(1)}>
        <Part id="phong_phu">
          <Board p={[0, 0.3, 0]} w={5.6} h={3.7} s={1.35} k="b27-cot" draw={(x, W, He) => {
            const L = 190, B = He - 190, T = 210, Y = (v: number) => B - (v / 70) * (B - T - 20), D: [string, number, string][] = [['Cỏ', 60, '#4f8f5b'], ['Cúc dại', 25, '#d9a42a'], ['Cây bụi', 10, '#8a6f9e'], ['Cây gỗ non', 5, '#a5673f']];
            word(x, 'ĐỘ PHONG PHÚ TƯƠNG ĐỐI (số liệu ví dụ)', W / 2, 88, '#14303f', 56, 700); axes(x, L, T, W - 80, B, '', '% số cá thể', true);
            [0, 20, 40, 60].forEach(v => { word(x, String(v), L - 24, Y(v) + 15, '#334155', 42, 600, 'right'); if (v) { x.strokeStyle = '#d5dde6'; x.lineWidth = 3; x.beginPath(); x.moveTo(L + 6, Y(v)); x.lineTo(W - 90, Y(v)); x.stroke(); } });
            D.forEach(([n, v, c], i) => { const cx = L + 200 + i * 330; x.fillStyle = c; x.fillRect(cx - 90, Y(v), 180, B - Y(v) - 3); word(x, `${v}%`, cx, Y(v) - 20, '#1e293b', 54, 700); word(x, n, cx, B + 66, '#1e293b', 48, 600); });
          }} />
        </Part>
        <Tag show={stage === 1} p={[1.6, 1.35, 0.4]} tone="emerald">Cỏ chiếm nhiều nhất: loài ưu thế</Tag>
        <Tag show={stage === 1} p={[0, -2.7, 0.4]} tone="slate">Độ phong phú = số cá thể của loài / tổng số cá thể × 100%</Tag>
      </Damp>

      {/* 3. Phân tầng, quan hệ loài */}
      <Damp exact s={w(2)}>
        <Meadow p={[0, -2.4, -0.2]} w={10.6} d={4.6} grass={2700} len={0.26} seed={18} />
        <Part id="tang_quan_he">
          <RealPlant id="oak" h={5.4} p={[-3.4, -2.4, -1.1]} /><RealPlant id="bush" h={1.7} p={[-0.4, -2.4, -0.6]} /><RealPlant id="ash" h={4.0} p={[3.9, -2.4, -1.5]} />
          <Daisies p={[2.2, -2.38, 0.9]} at={[[-0.5, 0], [0, 0.25], [0.45, -0.1]]} h={0.85} r={0.26} c="#f7c7dd" />
          <Bob amp={0.05}><RealAnimal id="bee" size={0.55} position={[2.35, -1.18, 1.3]} rotation={[0.2, -0.4, 0]} ground={false} /></Bob>
          <RealAnimal id="caterpillar" size={1.05} position={[0.75, -1.2, 0.75]} ground={false} />
          <Branch p={[-1.75, 0.95, 0.1]} len={1.9} r={0.06} rot={[0, 0, H]} /><RealAnimal id="finch" size={0.95} position={[-1.7, 0.98, 0.15]} rotation={[0, -0.3, 0]} />
        </Part>
        <Tag show={stage === 2} p={[-3.4, 3.35, 0]} tone="emerald">Tầng cây cao</Tag>
        <Tag show={stage === 2} p={[-0.9, -0.35, 0.6]} tone="sky">Tầng cây bụi</Tag>
        <Tag show={stage === 2} p={[-3.4, -3.05, 0.9]} tone="slate">Thảm cỏ</Tag>
        <Tag show={stage === 2} p={[2.9, -0.45, 0.8]} tone="amber">Ong hút mật, thụ phấn cho hoa</Tag>
        <Tag show={stage === 2} p={[0.5, 0.35, 0.6]} tone="rose">Sâu ăn lá; chim sẻ bắt sâu</Tag>
      </Damp>

      {/* 4. Báo cáo */}
      <Damp exact s={w(3)}>
        <Part id="bao_cao_qx">
          <Board p={[-2.0, 0.35, 0]} w={5.4} h={4.2} s={1.05} k="b27-bang" draw={(x, W, He) => {
            word(x, 'BẢNG LOÀI TRONG Ô MẪU', W / 2, 96, '#14303f', 66, 700); const c = [70, 640, 980, 1290, W - 60], y0 = 150, rh = 150; x.fillStyle = '#dbe7f3'; x.fillRect(c[0], y0, c[4] - c[0], rh);
            x.strokeStyle = '#46607e'; x.lineWidth = 4; for (let r = 0; r <= 6; r++) { x.beginPath(); x.moveTo(c[0], y0 + r * rh); x.lineTo(c[4], y0 + r * rh); x.stroke(); } c.forEach(a => { x.beginPath(); x.moveTo(a, y0); x.lineTo(a, y0 + 6 * rh); x.stroke(); });
            ['Tên loài', 'Số cá thể', 'Tỉ lệ %', 'Tầng'].forEach((n, i) => word(x, n, (c[i] + c[i + 1]) / 2, y0 + 96, '#14303f', 54, 700));
          }} />
          <Meadow p={[3.2, -1.75, 0]} w={3.4} d={2.4} grass={650} len={0.2} seed={19} /><RealPlant id="ash" h={2.9} p={[3.6, -1.75, -0.4]} rotY={1.5} /><RealAnimal id="rabbit" size={0.95} position={[2.6, -1.75, 0.55]} rotation={[0, Math.PI, 0]} />
        </Part>
        <Tag show={stage === 3} p={[-2.0, -2.25, 0.4]} tone="emerald">Ô trống để nhóm ghi số liệu thật</Tag>
        <Tag show={stage === 3} p={[3.2, -2.6, 0.5]} tone="sky">Trả mẫu về chỗ cũ, không bẻ cây</Tag>
      </Damp>

      <Label id="khao_sat" p={[-4.0, 2.6, 0.4]} anchor={[-3.2, -0.9, 0.9]} onlySelected />
      <Label id="phong_phu" p={[-3.2, 3.1, 0.4]} anchor={[-2.2, 0.9, 0.2]} onlySelected />
      <Label id="tang_quan_he" p={[1.6, 2.4, 0.4]} anchor={[-1.3, 1.3, 0.3]} />
      <Label id="bao_cao_qx" p={[2.6, 2.4, 0.4]} anchor={[0.4, 1.6, 0.2]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m27_community_lab',
  titleVi: 'Thực hành đặc trưng quần xã',
  titleEn: 'Investigating Community Characteristics',
  source: 'SGK Sinh học 12 KNTT – Bài 27',
  parts,
  stages: [
    { titleVi: 'Khảo sát ô mẫu và tuyến', titleEn: 'Quadrat and transect survey', descVi: 'Đếm cá thể từng loài, chụp ảnh minh chứng.', descEn: 'Count species with evidence photos.' },
    { titleVi: 'Độ phong phú tương đối', titleEn: 'Relative abundance', descVi: 'Xác định loài ưu thế và độ đa dạng.', descEn: 'Find dominant species and diversity.' },
    { titleVi: 'Phân tầng và quan hệ loài', titleEn: 'Layers and interactions', descVi: 'Ghi các tầng và quan hệ quan sát được.', descEn: 'Record layers and interactions.' },
    { titleVi: 'Báo cáo, bảo vệ quần xã', titleEn: 'Report and protection', descVi: 'Số liệu thật, không phá sinh cảnh.', descEn: 'Honest reporting, protect habitat.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
