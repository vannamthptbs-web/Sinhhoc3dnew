import React from 'react';
import { ModelDef, Part, Label, Tag, Damp, kf } from '../engine';
import { RealAnimal } from '../kits/animals-real';
import { Meadow, rng } from '../kits/canh-that';
import { Board, Daisies, QuadratFrame, axes, curve, word } from '../kits/sinh-thai';

/** Bài 25 Sinh 12 – Thực hành đặc trưng quần thể. */
const parts: ModelDef['parts'] = [
  { id: 'o_mau', nameVi: 'Ô mẫu ngẫu nhiên', nameEn: 'Random quadrat', ipa: '/ˈrændəm ˈkwɒdrət/', color: '#db2777', stages: [0], descVi: 'Đặt khung ô mẫu ngẫu nhiên, lặp lại nhiều ô, đếm cá thể loài nghiên cứu.', descEn: 'Place quadrats randomly and count individuals.' },
  { id: 'mat_do', nameVi: 'Tính mật độ', nameEn: 'Calculating density', ipa: '/ˈkælkjʊleɪtɪŋ ˈdensəti/', color: '#16a34a', stages: [1], descVi: 'Mật độ = tổng số cá thể / tổng diện tích ô mẫu; nhân diện tích toàn khu ước lượng kích thước.', descEn: 'Density equals individuals divided by sampled area.' },
  { id: 'bat_danh_dau', nameVi: 'Bắt – đánh dấu – bắt lại', nameEn: 'Mark–recapture', ipa: '/mɑːk ˌriːˈkæptʃə/', color: '#f59e0b', stages: [2], descVi: 'N ≈ M × C / R cho động vật di chuyển, giả định quần thể kín, dấu không mất.', descEn: 'N ≈ M × C / R for mobile animals in a closed population.' },
  { id: 'bao_cao', nameVi: 'Bảng số liệu – sai số', nameEn: 'Data table and error', ipa: '/ˈdeɪtə ˈteɪbl ənd ˈerə/', color: '#0284c7', stages: [3], descVi: 'Ghi số liệu gốc thật, tính trung bình, vẽ biểu đồ, nêu sai số và cách giảm.', descEn: 'Record real data, calculate means and discuss error.' },
];

const COUNTS = [12, 15, 9, 14, 10];
/** n điểm trong ô vuông cạnh a, cách nhau đủ xa để đếm được */
const scatter = (n: number, seed: number, a: number): [number, number][] => { const q = rng(seed * 97), out: [number, number][] = []; let g = 0; while (out.length < n && g++ < 4000) { const x = (q() - 0.5) * a, z = (q() - 0.5) * a; if (out.every(o => Math.hypot(o[0] - x, o[1] - z) > 0.27 - g * 0.00004)) out.push([x, z]); } return out; };
const FIELD: [number, number][] = (() => { const q = rng(71), o: [number, number][] = []; for (let i = 0; i < 95; i++) { const a = q() * 6.28, r = Math.sqrt(q()) * 0.9; o.push([Math.cos(a) * r * 5.2, Math.sin(a) * r * 2.7 - 0.1]); } return o; })();
const MarkedSnail: React.FC<{ p: [number, number, number]; r: number; mark?: boolean }> = ({ p, r, mark }) => (
  <group position={p} rotation={[0, r, 0]}><RealAnimal id="snail" size={1.15} />{mark && <mesh position={[-0.24, 0.325, 0.02]} rotation={[0.1, 0, 0.12]}><cylinderGeometry args={[0.085, 0.09, 0.022, 28]} /><meshPhysicalMaterial color="#e02b2b" roughness={0.3} clearcoat={0.9} /></mesh>}</group>
);
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* 1. Đặt ô mẫu */}
      <Damp exact s={w(0)}>
        <group position={[0, 0.75, 0]} rotation={[0.42, 0, 0]}>
        <Meadow p={[0, -2.2, -0.1]} w={10.6} d={5.6} grass={2900} len={0.16} seed={6} />
        <Daisies p={[0, -2.2, 0]} at={FIELD} h={0.34} r={0.1} />
        <Part id="o_mau">
          <QuadratFrame p={[-1.4, -2.1, 1.0]} a={1.9} grid={3} />
          <QuadratFrame p={[2.6, -2.1, 0.7]} a={1.6} /><QuadratFrame p={[0.7, -2.1, -1.4]} a={1.35} /><QuadratFrame p={[-3.6, -2.1, -1.0]} a={1.4} />
        </Part>
        </group>
        <Tag show={stage === 0} p={[-1.4, 0.55, 0.9]} tone="rose">Ô mẫu vuông 1 m × 1 m</Tag>
        <Tag show={stage === 0} p={[2.7, 0.95, 0.4]} tone="sky">Đặt ngẫu nhiên, lặp lại nhiều ô</Tag>
        <Tag show={stage === 0} p={[0, -3.1, 0.8]} tone="slate">Đếm cây trong từng ô, không chọn chỗ mọc dày nhất</Tag>
      </Damp>

      {/* 2. Đếm, tính mật độ: số bông trong ô đúng bằng số ghi */}
      <Damp exact s={w(1)}>
        <Part id="mat_do">
          {COUNTS.map((n, i) => (
            <group key={i} position={[(i - 2) * 2.02, -0.45, 0]} rotation={[1.0, 0, 0]}>
              <Meadow w={2.0} d={2.0} grass={420} len={0.1} seed={30 + i} />
              <Daisies at={scatter(n, i + 2, 1.5)} h={0.2} r={0.1} /><QuadratFrame a={1.68} />
            </group>
          ))}
        </Part>
        {COUNTS.map((n, i) => <Tag key={i} show={stage === 1} p={[(i - 2) * 2.02, -1.75, 0.6]} tone="emerald">{`Ô ${i + 1}: ${n} cây`}</Tag>)}
        <Tag show={stage === 1} p={[0, 1.35, 0.4]} tone="amber">Mật độ = (12 + 15 + 9 + 14 + 10) / 5 ô = 12 cây/m²</Tag>
        <Tag show={stage === 1} p={[0, -2.5, 0.4]} tone="slate">Kích thước quần thể ≈ mật độ × diện tích toàn khu (số liệu ví dụ)</Tag>
      </Damp>

      {/* 3. Bắt – đánh dấu – bắt lại */}
      <Damp exact s={w(2)}>
        <group position={[0, 0.9, 0]} rotation={[0.62, 0, 0]}>
        <Meadow p={[-2.75, -1.9, -0.1]} w={4.9} d={4.2} grass={1200} len={0.13} seed={7} /><Meadow p={[2.75, -1.9, -0.1]} w={4.9} d={4.2} grass={1200} len={0.13} seed={8} />
        <Part id="bat_danh_dau">
          {([[-3.9, 0.9, 0.2], [-2.6, 1.1, 2.7], [-1.5, 0.6, 0.4], [-3.4, -0.5, 2.9], [-2.0, -0.6, 0.1]] as number[][]).map(([x, z, r], i) => <MarkedSnail key={i} p={[x, -1.88, z]} r={r} mark />)}
          {([[1.5, 1.0, 0.3, 1], [2.9, 1.1, 2.6, 0], [4.0, 0.5, 0.2, 0], [1.9, -0.4, 2.8, 0], [3.4, -0.5, 0.4, 1], [2.6, 0.25, 3.0, 0]] as number[][]).map(([x, z, r, m], i) => <MarkedSnail key={i} p={[x, -1.88, z]} r={r} mark={!!m} />)}
        </Part>
        </group>
        <Tag show={stage === 2} p={[-2.75, 1.15, 0.3]} tone="rose">Lần 1: bắt M con, chấm sơn lên vỏ, thả lại</Tag>
        <Tag show={stage === 2} p={[2.75, 1.15, 0.3]} tone="sky">Lần 2: bắt C con, đếm R con có dấu</Tag>
        <Tag show={stage === 2} p={[0, 2.5, 0.4]} tone="amber">N ≈ M × C / R</Tag>
        <Tag show={stage === 2} p={[0, 1.9, 0.4]} tone="emerald">Trong hình: 5 × 6 / 2 = 15 con</Tag>
        <Tag show={stage === 2} p={[0, -2.85, 0.6]} tone="slate">Điều kiện: không có nhập cư, di cư; dấu không bị mất</Tag>
      </Damp>

      {/* 4. Báo cáo */}
      <Damp exact s={w(3)}>
        <Part id="bao_cao">
          <Board p={[-2.55, 0.35, 0]} w={4.4} h={4.2} k="b25-bang" draw={(x, W, He) => {
            word(x, 'BẢNG SỐ LIỆU (ví dụ)', W / 2, 92, '#14303f', 62, 700); const y0 = 140, rh = 138; x.fillStyle = '#dbe7f3'; x.fillRect(70, y0, W - 140, rh);
            x.strokeStyle = '#46607e'; x.lineWidth = 4; for (let r = 0; r <= 7; r++) { x.beginPath(); x.moveTo(70, y0 + r * rh); x.lineTo(W - 70, y0 + r * rh); x.stroke(); } [70, W / 2, W - 70].forEach(a => { x.beginPath(); x.moveTo(a, y0); x.lineTo(a, y0 + 7 * rh); x.stroke(); });
            word(x, 'Ô mẫu', W * 0.28, y0 + 88, '#14303f', 56, 700); word(x, 'Số cây', W * 0.72, y0 + 88, '#14303f', 56, 700);
            COUNTS.forEach((n, i) => { word(x, String(i + 1), W * 0.28, y0 + rh * (i + 1) + 90, '#1e293b', 58); word(x, String(n), W * 0.72, y0 + rh * (i + 1) + 90, '#1e293b', 58); });
            word(x, 'Trung bình', W * 0.28, y0 + rh * 6 + 90, '#2f7d4f', 56, 700); word(x, '12', W * 0.72, y0 + rh * 6 + 90, '#2f7d4f', 62, 700);
          }} />
          <Board p={[2.55, 0.35, 0]} w={4.8} h={4.2} k="b25-cot" draw={(x, W, He) => {
            const L = 170, B = He - 150, T = 190, Y = (v: number) => B - (v / 16) * (B - T - 30); word(x, 'SỐ CÂY MỖI Ô (ví dụ)', W / 2, 92, '#14303f', 60, 700); axes(x, L, T, W - 80, B, '', 'Số cây', true);
            [0, 4, 8, 12, 16].forEach(v => { word(x, String(v), L - 24, Y(v) + 16, '#334155', 44, 600, 'right'); if (v) { x.strokeStyle = '#d5dde6'; x.lineWidth = 3; x.beginPath(); x.moveTo(L + 6, Y(v)); x.lineTo(W - 90, Y(v)); x.stroke(); } });
            COUNTS.forEach((n, i) => { const c = L + 125 + i * 212; x.fillStyle = '#4f8f5b'; x.fillRect(c - 62, Y(n), 124, B - Y(n) - 3); word(x, String(n), c, Y(n) - 18, '#1f4d2c', 52, 700); word(x, `Ô ${i + 1}`, c, B + 62, '#1e293b', 48, 600); });
            curve(x, [[L + 10, Y(12)], [W - 90, Y(12)]], '#c2412d', 7, [24, 16]); word(x, 'trung bình 12', W - 92, Y(12) - 16, '#c2412d', 42, 700, 'right');
          }} />
        </Part>
        <Tag show={stage === 3} p={[-2.55, -2.3, 0.4]} tone="sky">Ghi đúng số đếm được</Tag>
        <Tag show={stage === 3} p={[2.55, -2.3, 0.4]} tone="rose">Các ô chênh nhau: tăng số ô để giảm sai số</Tag>
      </Damp>

      <Label id="o_mau" p={[-3.9, 1.2, 0.4]} anchor={[-3.6, -0.75, -1.2]} />
      <Label id="mat_do" p={[3.6, 1.2, 0.4]} anchor={[2.3, -0.1, 0.2]} />
      <Label id="bat_danh_dau" p={[-4.0, 2.0, 0.4]} anchor={[-3.9, -0.7, 0.6]} />
      <Label id="bao_cao" p={[0, 3.1, 0.4]} anchor={[1.0, 1.7, 0.2]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m25_population_lab',
  titleVi: 'Thực hành đặc trưng quần thể',
  titleEn: 'Measuring Population Characteristics',
  source: 'SGK Sinh học 12 KNTT – Bài 25',
  parts,
  stages: [
    { titleVi: 'Đặt ô mẫu ngẫu nhiên', titleEn: 'Random quadrats', descVi: 'Lặp lại nhiều ô, đếm cá thể loài ít di chuyển.', descEn: 'Count organisms in repeated quadrats.' },
    { titleVi: 'Tính mật độ', titleEn: 'Calculating density', descVi: 'Mật độ bằng số cá thể chia diện tích khảo sát.', descEn: 'Density from counts and sampled area.' },
    { titleVi: 'Bắt – đánh dấu – bắt lại', titleEn: 'Mark–recapture', descVi: 'Ước lượng quần thể động vật di chuyển bằng N ≈ M × C / R.', descEn: 'Estimate mobile animal populations.' },
    { titleVi: 'Báo cáo và sai số', titleEn: 'Reporting and error', descVi: 'Số liệu thật, trung bình, biểu đồ và nhận xét sai số.', descEn: 'Honest data with means and errors.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
