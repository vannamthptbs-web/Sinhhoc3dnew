import React, { useMemo } from 'react';
import { ModelDef, Part, Label, Tag, kf, kfV3 } from '../engine';
import { CentrosomeLive, Cyto, Envelope, Kineto, kLines, LiveCell, LiveChromatid, Microtubules, Nucleolus, poleLines, type ChromSpec, type ChromState } from '../kits/phan-bao';

type V3 = [number, number, number];

const parts: ModelDef['parts'] = [
  { id: 'membrane', nameVi: 'Màng tế bào', nameEn: 'Cell membrane', ipa: '/sel ˈmembreɪn/', color: '#38bdf8', descVi: 'Tế bào chất phân chia ở kì cuối I và kì cuối II, tạo tổng cộng 4 tế bào con.', descEn: 'The cytoplasm divides in telophase I and telophase II, giving four daughter cells in total.' },
  { id: 'nucleus_env', nameVi: 'Màng nhân', nameEn: 'Nuclear envelope', ipa: '/ˈnjuːkliə ˈenvələʊp/', color: '#818cf8', stages: [0, 1, 7], descVi: 'Tiêu biến ở kì đầu, xuất hiện lại khi hình thành nhân mới.', descEn: 'It breaks down in prophase and reforms around the new nuclei.' },
  { id: 'chromosome', nameVi: 'NST kép / NST đơn', nameEn: 'Chromosome', ipa: '/ˈkrəʊməsəʊm/', color: '#ef4444', descVi: 'Trước giảm phân I, mỗi NST nhân đôi thành NST kép. Giảm phân có hai lần phân bào nhưng chỉ một lần nhân đôi DNA. (Mô hình 2n = 4: đỏ, cam từ mẹ; xanh, tím từ bố.)', descEn: 'Before meiosis I each chromosome is copied. Meiosis has two divisions but only one round of DNA replication.' },
  { id: 'homolog', nameVi: 'Cặp NST tương đồng', nameEn: 'Homologous pair', ipa: '/həˈmɒləɡəs peə/', color: '#fbbf24', stages: [1, 2], descVi: 'Ở kì đầu I, các NST kép bắt đôi với nhau thành từng cặp tương đồng; ở kì giữa I các cặp xếp thành hai hàng ở mặt phẳng xích đạo.', descEn: 'In prophase I duplicated chromosomes pair up as homologous pairs; in metaphase I they line up in two rows.' },
  { id: 'crossover', nameVi: 'Trao đổi chéo', nameEn: 'Crossing over', ipa: '/ˈkrɒsɪŋ ˈəʊvə/', color: '#f472b6', stages: [1], descVi: 'Các chromatid không chị em trong cặp tương đồng có thể trao đổi đoạn với nhau ở kì đầu I → tạo tổ hợp gene mới.', descEn: 'Non-sister chromatids exchange segments in prophase I, creating new gene combinations.' },
  { id: 'spindle', nameVi: 'Thoi phân bào', nameEn: 'Spindle', ipa: '/ˈspɪndl/', color: '#cbd5e1', stages: [2, 3, 5, 6], descVi: 'Ở kì giữa I, vi ống đính vào một phía tâm động của mỗi NST kép; ở kì giữa II, vi ống gắn cả hai phía tâm động.', descEn: 'In metaphase I microtubules attach to one side of each centromere; in metaphase II to both sides.' },
  { id: 'centrosome', nameVi: 'Trung thể', nameEn: 'Centrosome', ipa: '/ˈsentrəsəʊm/', color: '#fb7185', stages: [0, 1, 2, 3, 5, 6], descVi: 'Hai trung thể đi về hai cực tế bào, hình thành thoi phân bào kéo NST.', descEn: 'The two centrosomes move to opposite poles and form the spindle.' },
  { id: 'centromere', nameVi: 'Tâm động', nameEn: 'Centromere', ipa: '/ˈsentrəmɪə/', color: '#fde047', stages: [1, 2, 3, 5, 6], descVi: 'Vi ống của thoi phân bào đính vào tâm động để kéo NST về hai cực.', descEn: 'Spindle microtubules attach to the centromere to pull chromosomes poleward.' },
  { id: 'gamete', nameVi: 'Tế bào con (n) → giao tử', nameEn: 'Haploid cells (gametes)', ipa: '/ˈhæplɔɪd selz/', color: '#34d399', stages: [7], descVi: 'Từ 1 tế bào tạo 4 tế bào con có số NST giảm một nửa (n), chứa tổ hợp NST khác nhau; sau đó biến đổi thành giao tử.', descEn: 'One cell gives four cells with half the chromosome number (n) and different combinations; they become gametes.' },
];

/**
 * Bài 17. Một tế bào qua hai lần phân bào liên tiếp. Cặp tương đồng bắt đôi, hai chromatid không chị em bắt chéo và đổi đoạn đầu mút;
 * hai cặp phân li độc lập nên bốn tế bào con mang tổ hợp nhiễm sắc thể khác nhau.
 */
const RED = '#c8392e', BLU = '#2f62b8', ORA = '#dd7f2a', PUR = '#7450ab';
/** 0: A mẹ, 1: A bố, 2: B mẹ, 3: B bố; a: vai trên (dài, nơi bắt chéo) */
const CH = [{ a: 0.7, b: 0.4, r: 0.115, c: RED }, { a: 0.7, b: 0.4, r: 0.115, c: BLU }, { a: 0.35, b: 0.35, r: 0.11, c: ORA }, { a: 0.35, b: 0.35, r: 0.11, c: PUR }];
/** phía mỗi NST đi về ở giảm phân I: cặp B xếp ngược cặp A */
const SIDE = [-1, 1, 1, -1], PY1 = [0.5, 0.5, -0.95, -0.95], CHI = 0.3;
/** thời điểm hai đoạn đứt và nối chéo: trước đó hai chromatid còn bắt chéo, sau đó mỗi chromatid mang đoạn đầu mút của bên kia */
const SWAP = 1.45;
/* mốc 0..7: trung gian, đầu I, giữa I, sau I, cuối I, giữa II, sau II, bốn tế bào con */
const X1 = [0, 0, 0.16, 1.0, 2.14, 2.3, 2.5, 2.5], R1 = [2.42, 2.42, 2.36, 2.14, 1.84, 1.84, 1.84, 1.84], E1 = [0.8, 0.8, 0.8, 0.72, 0, 0, 0, 0];
const X2 = [0, 0, 0, 0, 0, 0.08, 0.72, 1.22], R2 = [1.84, 1.84, 1.84, 1.84, 1.84, 1.82, 1.6, 1.14], E2 = [0, 0, 0, 0, 0, 0.5, 0.5, 0];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const second = t > 4, cx = kf(t, X1), r1 = kf(t, R1), e1 = kf(t, E1), x2 = kf(t, X2), r2 = kf(t, R2), e2 = kf(t, E2), r = second ? r2 : r1;
  const cond = kf(t, [0, 0.96, 1, 1, 0.8, 1, 1, 0]);
  const st = (c: number, s: 0 | 1): ChromState => { const sd = s ? 1 : -1, g = SIDE[c], h = c % 2 ? 1 : -1, inner = c === 0 ? s === 1 : c === 1 ? s === 0 : false, yb = c < 2 ? 0.42 : -0.72; return {
    to: kfV3(t, [[0, 0, 0], [h * 0.34, PY1[c] + 0.05, 0.08], [g * 0.37, PY1[c], 0.02], [g * 1.5, PY1[c] * 0.8, 0], [g * 2.14, PY1[c] * 0.75 + 0.05, 0], [g * 2.3, yb, 0.02], [g * 2.5 + sd * 0.98, yb * 0.85, 0], [g * 2.5 + sd * 1.22, 0, 0]]),
    tilt: kf(t, [0, h * -0.03, 0, 0, g * 0.25, 0, 0, 0]), side: sd * kf(t, [1, 1, 1, 1, 1, 1, 0, 0]), open: kf(t, [0.05, 0.05, 0.07, 0.12, 0.2, 0.22, 0, 0]), bend: kf(t, [0, 0, 0, g * 0.7, g * 0.4, 0, sd * 1.1, sd * 0.4]), cond,
    nuc: [second ? g * cx + sd * x2 : 0, 0, 0], nr: kf(t, [1.15, 1.15, 1.15, 0.6, 0.6, 0.6, 0.45, 0.56]),
    cross: inner && t < SWAP ? { at: CHI, dx: (c === 0 ? 1 : -1) * 0.52 * Math.min(1, t), dz: (c === 0 ? 1 : -1) * 0.14 * Math.min(1, t) } : undefined }; };
  const S = CH.map((_, c) => [st(c, 0), st(c, 1)] as const);
  const spec = (c: number, s: number): ChromSpec => { const inner = (c === 0 && s === 1) || (c === 1 && s === 0); return inner && t >= SWAP ? { ...CH[c], swap: { from: CHI, c: c === 0 ? BLU : RED } } : CH[c]; };
  /* cực: giảm phân I hai cực, giảm phân II mỗi tế bào hai cực (k: tế bào, d: phía) */
  const pole = (k: number, d: number): V3 => kfV3(t, [[k * 0.17, 1.28, 0.35], [k * 1.62, 0.25, 0.2], [k * 1.86, 0, 0.15], [k * 2.36, 0, 0.1], [k * 2.14 + k * 0.9, d * k * 0.85, 0.15], [k * 2.3 + d * 1.42, 0, 0.12], [k * 2.5 + d * 1.86, 0, 0.1], [k * 2.5 + d * 1.22 + 0.42, 0.55, 0.15]]);
  const g1 = kf(t, [0, 0.42, 1, 1, 0, 0, 0, 0]), k1 = kf(t, [0, 0, 1, 1, 0, 0, 0, 0]), g2 = kf(t, [0, 0, 0, 0, 0, 1, 1, 0]);
  const pl = useMemo(() => (t < 4 ? poleLines(pole(-1, -1), pole(1, 1), 1.45) : [-1, 1].flatMap(k => poleLines(pole(k, -1), pole(k, 1), 0.95, 5 + k, 14, 16, 0.42))), [t]); // eslint-disable-line react-hooks/exhaustive-deps
  const kin = CH.flatMap((_, c) => ([0, 1] as const).map(s => { const q = S[c][s].to, sd = s ? 1 : -1, g = SIDE[c], d = t < 4 ? g : sd; return { q, d, from: t < 4 ? pole(g, g) : pole(g, sd) }; }));
  const kg = Math.max(k1, g2), kl = kg > 0.01 ? kin.flatMap(o => kLines(o.from, [o.q[0] + o.d * 0.12, o.q[1], o.q[2]], 3, 0.045)) : [];
  const env = kf(t, [1, 0.3, 0, 0, 0, 0, 0, 1]), four = t > 6;
  const cells: [number, number][] = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  return (
    <group>
      <Part id="membrane">
        {second ? [-1, 1].map(k => <LiveCell key={k} p={[k * cx, 0, 0]} x0={x2} r={r2} e={e2} />) : <LiveCell x0={cx} r={r1} e={e1} />}
        {cells.map(([k, d]) => <Cyto key={`${k}${d}`} side={d as 1 | -1} p={[k * cx + (second ? d * x2 : 0), 0, 0]} s={(r / 2.42) * (k === d ? 1 : Math.max(0.001, kf(t, [0, 0, 0, 0.5, 1, 1, 1, 1])))} seed={k * 2 + d + 5} rich={k === d || t > 3.5} few={t > 6.6} />)}
        {four && cells.map(([k, d]) => <Cyto key={`f${k}${d}`} side={-d as 1 | -1} p={[k * cx + d * x2, 0, 0]} s={(r / 2.5) * kf(t, [0, 0, 0, 0, 0, 0, 0, 1])} seed={k + d + 9} rich={false} />)}
      </Part>
      <Part id="nucleus_env">{four ? cells.map(([k, d]) => <Envelope key={`${k}${d}`} p={[k * cx + d * x2, 0, 0]} r={0.6} k={env} />) : <Envelope r={1.15} k={env} />}</Part>
      {t < 1 && <Nucleolus p={[0.18, -0.12, -0.05]} r={kf(t, [0.29, 0, 0, 0, 0, 0, 0, 0])} />}
      <Part id="chromosome">{CH.map((_, c) => ([0, 1] as const).map(s => <LiveChromatid key={`${c}${s}`} spec={spec(c, s)} st={S[c][s]} seed={c * 7 + 3} />))}</Part>
      <Part id="centromere">{kin.map((o, i) => <Kineto key={i} at={o.q} dir={o.d} r={0.115} s={kf(t, [0, 0.9, 1, 1, 0.6, 1, 1, 0])} />)}</Part>
      <Part id="spindle"><Microtubules lines={pl} g={Math.max(g1, g2)} r={0.0115} />{kl.length > 0 && <Microtubules lines={kl} g={kg} r={0.015} c1="#f0d080" c2="#c8923a" />}</Part>
      <Part id="centrosome">{(t > 3.2 ? cells : cells.filter(([k, d]) => k === d)).map(([k, d]) => <CentrosomeLive key={`${k}${d}`} p={pole(k, d)} s={kf(t, [1, 1, 1, 1, 0.8, 0.8, 0.8, 0.6])} />)}</Part>
      <Part id="homolog">{(stage === 1 || stage === 2) && <mesh visible={false} position={[0, -0.95, 0.2]}><boxGeometry args={[1.3, 0.9, 0.3]} /><meshBasicMaterial /></mesh>}</Part>
      <Part id="crossover">{stage === 1 && <mesh visible={false} position={[0, 0.86, 0.25]}><sphereGeometry args={[0.24, 12, 10]} /><meshBasicMaterial /></mesh>}</Part>
      <Part id="gamete">{stage === 7 && cells.map(([k, d]) => <mesh key={`${k}${d}`} visible={false} position={[k * 2.5 + d * 1.22, 0, 0.3]}><sphereGeometry args={[0.62, 14, 10]} /><meshBasicMaterial /></mesh>)}</Part>

      <Tag show={stage === 0} p={[0, -2.85, 0.5]} tone="emerald">Mỗi NST nhân đôi thành NST kép</Tag>
      <Tag show={stage === 2} p={[0, -2.85, 0.6]} tone="amber">Hai hàng ở mặt phẳng xích đạo</Tag>
      <Tag show={stage === 3} p={[0, -2.75, 0.6]} tone="amber">NST kép trong cặp tương đồng tách nhau</Tag>
      <Tag show={stage === 4} p={[0, -2.4, 0.6]} tone="emerald">2 tế bào, mỗi tế bào n = 2 NST kép</Tag>
      <Tag show={stage === 5} p={[0, -2.4, 0.6]} tone="amber">Một hàng ở mặt phẳng xích đạo</Tag>
      <Tag show={stage === 6} p={[0, -2.4, 0.6]} tone="amber">Hai chromatid tách nhau</Tag>
      <Tag show={stage === 7} p={[0, -1.75, 0.6]} tone="emerald">4 tế bào n = 2, tổ hợp NST khác nhau</Tag>
      <Label id="membrane" p={[-3.9, -1.95, 0.5]} anchor={[-1.35, -1.75, 0.95]} at={{ 3: { p: [-4.4, -1.95, 0.5], anchor: [-2.3, -1.45, 0.9] }, 4: { p: [-4.6, -2.0, 0.5], anchor: [-3.1, -1.3, 0.8] }, 5: { p: [-4.7, -2.0, 0.5], anchor: [-3.3, -1.3, 0.8] }, 6: { p: [-4.8, -2.0, 0.5], anchor: [-3.9, -1.15, 0.7] }, 7: { p: [-4.6, -1.75, 0.5], anchor: [-4.0, -0.93, 0.5] } }} />
      <Label id="nucleus_env" p={[-3.8, 1.55, 0.5]} anchor={[-0.95, 0.55, 0.35]} at={{ 1: { p: [-3.8, 1.75, 0.5], anchor: [-1.15, 0.75, 0.3] }, 7: { p: [-4.6, 1.75, 0.5], anchor: [-3.95, 0.4, 0.25] } }} />
      <Label id="chromosome" p={[3.8, 0.35, 0.5]} anchor={[0.55, 0.25, 0.4]} at={{ 1: { p: [3.8, -0.4, 0.5], anchor: [0.45, -0.75, 0.2] }, 2: { p: [-3.7, 1.95, 0.5], anchor: [-0.45, 1.0, 0.15] }, 3: { p: [-3.9, 2.05, 0.5], anchor: [-1.35, 0.75, 0.15] }, 4: { p: [-3.9, 2.35, 0.5], anchor: [-2.1, 0.8, 0.15] }, 5: { p: [-3.9, 2.35, 0.5], anchor: [-2.3, 0.85, 0.15] }, 6: { p: [-3.9, 2.35, 0.5], anchor: [-3.3, 0.6, 0.15] }, 7: { p: [1.6, 1.85, 0.5], anchor: [1.35, 0.25, 0.25] } }} />
      <Label id="homolog" p={[-3.8, -0.6, 0.5]} anchor={[-0.2, -0.95, 0.3]} at={{ 2: { p: [-3.7, -0.75, 0.5], anchor: [-0.3, -0.95, 0.3] } }} />
      <Label id="crossover" p={[2.3, 2.75, 0.5]} anchor={[0.0, 0.86, 0.3]} />
      <Label id="centromere" p={[3.8, 1.25, 0.5]} anchor={[0.42, 0.55, 0.25]} at={{ 2: { p: [3.8, 1.35, 0.5], anchor: [0.45, 0.5, 0.2] }, 3: { p: [0, 2.75, 0.5], anchor: [1.6, 0.42, 0.15] }, 5: { p: [0, 2.35, 0.5], anchor: [2.2, 0.45, 0.2] }, 6: { p: [0, 2.35, 0.5], anchor: [1.45, 0.38, 0.15] } }} />
      <Label id="spindle" p={[3.7, -1.6, 0.5]} anchor={[0.9, -0.55, 0.25]} at={{ 3: { p: [-4.4, -0.7, 0.5], anchor: [-0.6, -0.55, 0.2] }, 5: { p: [4.7, -1.7, 0.5], anchor: [2.8, -0.5, 0.2] }, 6: { p: [4.9, -1.7, 0.5], anchor: [2.5, -0.55, 0.2] } }} />
      <Label id="centrosome" p={[-1.7, 2.85, 0.5]} anchor={[-0.17, 1.3, 0.45]} at={{ 1: { p: [-3.9, 0.55, 0.5], anchor: [-1.65, 0.25, 0.3] }, 2: { p: [3.8, 0.2, 0.5], anchor: [1.9, 0, 0.3] }, 3: { p: [4.4, 0.75, 0.5], anchor: [2.4, 0.05, 0.25] }, 5: { p: [4.7, 1.55, 0.5], anchor: [3.72, 0.05, 0.25] }, 6: { p: [4.9, 1.65, 0.5], anchor: [4.36, 0.05, 0.25] } }} />
      <Label id="gamete" p={[4.4, 1.75, 0.5]} anchor={[3.72, 0.1, 0.5]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'm17_meiosis',
  titleVi: 'Giảm phân (2n = 4)',
  titleEn: 'Meiosis (2n = 4)',
  source: 'SGK Sinh học 10 KNTT – Bài 17, tr. 104–107',
  parts,
  stages: [
    { titleVi: 'Kì trung gian', titleEn: 'Interphase', descVi: 'Trước khi bước vào giảm phân I, mỗi NST được nhân đôi tạo thành NST kép.', descEn: 'Before meiosis I, each chromosome is copied into a duplicated chromosome.' },
    { titleVi: 'Kì đầu I', titleEn: 'Prophase I', descVi: 'Các NST kép bắt đôi thành từng cặp tương đồng và dần co xoắn; các chromatid không chị em có thể trao đổi đoạn (trao đổi chéo); màng nhân, hạch nhân tiêu biến.', descEn: 'Homologous chromosomes pair up and condense; non-sister chromatids may cross over; the nuclear envelope breaks down.' },
    { titleVi: 'Kì giữa I', titleEn: 'Metaphase I', descVi: 'Các cặp NST kép tương đồng co xoắn cực đại, tập trung thành hai hàng ở mặt phẳng xích đạo; vi ống đính vào một phía tâm động.', descEn: 'Homologous pairs line up in two rows at the equator; microtubules attach to one side of each centromere.' },
    { titleVi: 'Kì sau I', titleEn: 'Anaphase I', descVi: 'Hai NST kép trong cặp tương đồng tách rời nhau, mỗi NST đi về một cực (phân li ngẫu nhiên, độc lập giữa các cặp).', descEn: 'The two chromosomes of each homologous pair separate and move to opposite poles.' },
    { titleVi: 'Kì cuối I', titleEn: 'Telophase I', descVi: 'NST dãn xoắn, thoi phân bào tiêu biến; tế bào chất phân chia tạo hai tế bào con có số NST kép giảm một nửa.', descEn: 'Two daughter cells form, each with half the number of duplicated chromosomes.' },
    { titleVi: 'Kì giữa II', titleEn: 'Metaphase II', descVi: 'Trong mỗi tế bào, các NST kép co xoắn cực đại, tập trung thành một hàng ở mặt phẳng xích đạo; vi ống gắn cả hai phía tâm động.', descEn: 'In each cell, chromosomes line up in one row; microtubules attach to both sides of each centromere.' },
    { titleVi: 'Kì sau II', titleEn: 'Anaphase II', descVi: 'Hai chromatid của mỗi NST kép tách rời nhau, di chuyển về hai cực của tế bào.', descEn: 'Sister chromatids separate and move to opposite poles.' },
    { titleVi: 'Kết quả: 4 tế bào n', titleEn: 'Result: four haploid cells', descVi: 'Từ 1 tế bào qua hai lần phân bào tạo 4 tế bào con có số NST giảm đi một nửa, chứa tổ hợp NST khác nhau (nhờ phân li ngẫu nhiên và trao đổi chéo).', descEn: 'One cell produces four cells with half the chromosome number and different combinations of chromosomes.' },
  ],
  Scene,
  camera: [0, 0.1, 8.7],
  real: true,
  theme: 'daylight',
  autoRotate: false,
  timeline: true,
  transitionSec: 4,
};
export default def;
