import React, { useMemo } from 'react';
import { ModelDef, Part, Label, Tag, kf, kfV3 } from '../engine';
import { CentrosomeLive, Cyto, Envelope, Kineto, kLines, LiveCell, LiveChromatid, Microtubules, Nucleolus, poleLines, type ChromSpec, type ChromState } from '../kits/phan-bao';

type V3 = [number, number, number];

const parts: ModelDef['parts'] = [
  { id: 'membrane', nameVi: 'Màng tế bào', nameEn: 'Cell membrane', ipa: '/sel ˈmembreɪn/', color: '#38bdf8', descVi: 'Sau khi phân chia nhân, vùng giữa tế bào động vật co thắt lại chia tế bào thành hai tế bào con.', descEn: 'After the nucleus divides, the middle of an animal cell pinches in to form two daughter cells.' },
  { id: 'nucleus_env', nameVi: 'Màng nhân', nameEn: 'Nuclear envelope', ipa: '/ˈnjuːkliə ˈenvələʊp/', color: '#818cf8', stages: [0, 1, 4, 5], descVi: 'Tiêu biến ở kì đầu và tái xuất hiện ở kì cuối, hình thành hai nhân mới.', descEn: 'It breaks down in prophase and reappears in telophase to form two new nuclei.' },
  { id: 'nucleolus', nameVi: 'Hạch nhân', nameEn: 'Nucleolus', ipa: '/njuːˈkliːələs/', color: '#312e81', stages: [0, 4, 5], descVi: 'Tiêu biến cùng màng nhân ở kì đầu, xuất hiện lại ở kì cuối.', descEn: 'It disappears in prophase and reappears in telophase.' },
  { id: 'chromosome', nameVi: 'Nhiễm sắc thể (NST)', nameEn: 'Chromosome', ipa: '/ˈkrəʊməsəʊm/', color: '#ef4444', descVi: 'Ở pha S mỗi NST đơn nhân đôi thành NST kép gồm hai chromatid. NST co xoắn dần ở kì đầu, co xoắn tối đa ở kì giữa; ở kì sau mỗi NST kép tách thành hai NST đơn về hai cực; ở kì cuối dãn xoắn. (Mô hình: 2n = 4; màu đỏ, cam từ mẹ; xanh, tím từ bố.)', descEn: 'In S phase each chromosome is copied into two chromatids. They condense in prophase, line up in metaphase, separate in anaphase and uncoil in telophase.' },
  { id: 'centromere', nameVi: 'Tâm động', nameEn: 'Centromere', ipa: '/ˈsentrəmɪə/', color: '#fde047', stages: [1, 2, 3], descVi: 'Nơi hai chromatid chị em đính với nhau; vi ống của thoi phân bào đính vào 2 phía tâm động ở kì giữa.', descEn: 'Where the sister chromatids are joined; spindle microtubules attach to both sides of it in metaphase.' },
  { id: 'spindle', nameVi: 'Thoi phân bào', nameEn: 'Spindle', ipa: '/ˈspɪndl/', color: '#cbd5e1', stages: [1, 2, 3], descVi: 'Bắt đầu hình thành ở kì đầu, kéo các NST về hai cực ở kì sau, tiêu biến ở kì cuối.', descEn: 'It starts forming in prophase, pulls chromosomes to the poles in anaphase and disappears in telophase.' },
  { id: 'centrosome', nameVi: 'Trung thể', nameEn: 'Centrosome', ipa: '/ˈsentrəsəʊm/', color: '#fb7185', descVi: 'Nhân đôi ở kì trung gian (tế bào động vật); hai trung thể đi về hai cực, hình thành thoi phân bào.', descEn: 'It is copied in interphase (animal cells); the two centrosomes move to the poles and form the spindle.' },
  { id: 'furrow', nameVi: 'Vùng co thắt (phân chia tế bào chất)', nameEn: 'Cleavage furrow', ipa: '/ˈkliːvɪdʒ ˈfʌrəʊ/', color: '#f472b6', stages: [4], descVi: 'Ở tế bào động vật, vùng giữa tế bào dần co thắt lại; ở tế bào thực vật, vách ngăn xuất hiện ở mặt phẳng xích đạo.', descEn: 'In animal cells the middle pinches in; in plant cells a cell plate forms at the equator.' },
];

/**
 * Bài 16. Cả chu kì là một chuyển động liền: sợi nhiễm sắc trong nhân co xoắn thành NST kép, xếp ở mặt phẳng xích đạo,
 * tách thành NST đơn về hai cực rồi dãn xoắn trong hai nhân mới; màng tế bào thắt eo và tách đôi.
 */
const CH: ChromSpec[] = [{ a: 0.42, b: 0.68, r: 0.118, c: '#c8392e' }, { a: 0.42, b: 0.68, r: 0.118, c: '#2f62b8' }, { a: 0.34, b: 0.36, r: 0.112, c: '#dd7f2a' }, { a: 0.34, b: 0.36, r: 0.112, c: '#7450ab' }];
const Y2 = [1.42, 0.3, -0.62, -1.38], Z2 = [-0.1, 0.12, -0.08, 0.1], PRO: V3[] = [[-0.72, 0.52, 0.1], [0.62, 0.62, 0.05], [-0.42, -0.62, 0.15], [0.72, -0.42, 0.12]], TP = [0.5, -0.7, 1.15, -1.0];
/* mốc 0..5: trung gian, đầu, giữa, sau, cuối, hai tế bào con */
const X0 = [0, 0, 0.16, 1.0, 1.7, 2.16], RR = [2.42, 2.42, 2.36, 2.14, 1.88, 1.82], EE = [0.8, 0.8, 0.8, 0.72, 0.13, 0];
const PX = [0.17, 1.62, 1.86, 2.36, 2.72, 2.72], PY = [1.28, 0.25, 0, 0, 0.32, 0.72], PZ = [0.35, 0.2, 0.15, 0.1, 0.1, 0.2];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const x0 = kf(t, X0), r = kf(t, RR), e = kf(t, EE), pole = (sd: number): V3 => [sd * kf(t, PX), kf(t, PY), kf(t, PZ)];
  const cond = kf(t, [0, 0.93, 1, 1, 0.42, 0]), nx = kf(t, [0, 0, 0, 1.2, 1.92, 2.16]), nr = kf(t, [1.15, 1.15, 1.15, 0.6, 0.72, 0.84]);
  const st = (k: number, s: 0 | 1): ChromState => { const sd = s ? 1 : -1; return {
    to: kfV3(t, [[0, 0, 0], PRO[k], [0, Y2[k], Z2[k]], [sd * 1.42, Y2[k] * 0.78, Z2[k]], [sd * 1.96, Y2[k] * 0.4, Z2[k]], [sd * 2.16, 0, 0]]),
    tilt: kf(t, [TP[k], TP[k], (k % 2 ? 0.14 : -0.14), 0, 0, 0]), side: sd * kf(t, [1, 1, 1, 0, 0, 0]), open: kf(t, [0.1, 0.13, 0.24, 0, 0, 0]), bend: sd * kf(t, [0, 0, 0, 1.12, 0.95, 0.4]), cond, nuc: [sd * nx, 0, 0], nr }; };
  const S = CH.map((_, k) => [st(k, 0), st(k, 1)] as const), A = pole(-1), B = pole(1), grow = kf(t, [0, 0.42, 1, 1, 0, 0]), kg = kf(t, [0, 0, 1, 1, 0, 0]);
  const pl = useMemo(() => poleLines(A, B, kf(t, [0.5, 1.2, 1.5, 1.35, 1, 1])), [t]); // eslint-disable-line react-hooks/exhaustive-deps
  const kl = kg > 0.01 ? CH.flatMap((_, k) => [0, 1].flatMap(s => { const q = S[k][s], sd = s ? 1 : -1; return kLines(s ? B : A, [q.to[0] + sd * 0.12, q.to[1], q.to[2]], 4); })) : [];
  const env = kf(t, [1, 0.3, 0, 0, 0.72, 1]), two = t > 3;
  return (
    <group>
      <Part id="membrane"><LiveCell x0={x0} r={r} e={e} />
        <Cyto side={-1} p={[-x0, 0, 0]} s={r / 2.42} seed={1} /><Cyto side={1} p={[x0, 0, 0]} s={r / 2.42} seed={2} />
        {two && <><group scale={kf(t, [0, 0, 0, 0, 0.8, 1])}><Cyto side={1} p={[-x0, 0, 0]} s={r / 2.6} seed={5} rich={false} /><Cyto side={-1} p={[x0, 0, 0]} s={r / 2.6} seed={6} rich={false} /></group></>}
      </Part>
      <Part id="nucleus_env">{two ? <><Envelope p={[-nx, 0, 0]} r={nr} k={env} /><Envelope p={[nx, 0, 0]} r={nr} k={env} /></> : <Envelope p={[0, 0, 0]} r={1.15} k={env} />}</Part>
      <Part id="nucleolus">{two ? <><Nucleolus p={[-nx + 0.12, -0.1, -0.1]} r={kf(t, [0, 0, 0, 0, 0.12, 0.2])} /><Nucleolus p={[nx + 0.12, -0.1, -0.1]} r={kf(t, [0, 0, 0, 0, 0.12, 0.2])} /></> : <Nucleolus p={[0.18, -0.12, -0.05]} r={kf(t, [0.29, 0, 0, 0, 0, 0])} />}</Part>
      <Part id="chromosome">{CH.map((c, k) => [0, 1].map(s => <LiveChromatid key={`${k}${s}`} spec={c} st={S[k][s]} seed={k * 7 + 3} />))}</Part>
      <Part id="centromere">{CH.map((c, k) => [0, 1].map(s => <Kineto key={`${k}${s}`} at={S[k][s].to} dir={s ? 1 : -1} r={c.r} s={kf(t, [0, 0.9, 1, 1, 0, 0])} />))}</Part>
      <Part id="spindle"><Microtubules lines={pl} g={grow} r={0.0115} />{kl.length > 0 && <Microtubules lines={kl} g={kg} r={0.015} c1="#f0d080" c2="#c8923a" />}</Part>
      <Part id="centrosome"><CentrosomeLive p={A} /><CentrosomeLive p={B} /></Part>
      <Part id="furrow">{stage === 4 && <mesh visible={false}><cylinderGeometry args={[1.35, 1.35, 0.7, 20]} /><meshBasicMaterial /></mesh>}</Part>

      <Tag show={stage === 0} p={[0, -2.85, 0.5]} tone="emerald">Pha S: DNA nhân đôi, mỗi NST thành NST kép</Tag>
      <Tag show={stage === 2} p={[0, -2.85, 0.6]} tone="amber">Mặt phẳng xích đạo</Tag>
      <Tag show={stage === 3} p={[0, -2.75, 0.6]} tone="amber">Hai chromatid tách nhau về hai cực</Tag>
      <Tag show={stage === 5} p={[0, -2.75, 0.6]} tone="emerald">2 tế bào con, mỗi tế bào 2n = 4</Tag>
      <Label id="membrane" p={[-3.9, -1.95, 0.5]} anchor={[-1.35, -1.75, 0.95]} at={{ 3: { p: [-4.4, -1.95, 0.5], anchor: [-2.3, -1.45, 0.9] }, 4: { p: [-4.5, -1.95, 0.5], anchor: [-2.7, -1.35, 0.85] }, 5: { p: [-4.6, -2.0, 0.5], anchor: [-3.1, -1.3, 0.8] } }} />
      <Label id="nucleus_env" p={[-3.8, 1.55, 0.5]} anchor={[-0.95, 0.55, 0.35]} at={{ 1: { p: [-3.8, 1.75, 0.5], anchor: [-1.15, 0.75, 0.3] }, 4: { p: [-4.5, 1.75, 0.5], anchor: [-2.4, 0.45, 0.3] }, 5: { p: [-4.6, 1.75, 0.5], anchor: [-2.85, 0.4, 0.3] } }} />
      <Label id="nucleolus" p={[3.8, -1.1, 0.5]} anchor={[0.2, -0.12, 0.25]} at={{ 4: { p: [4.5, -1.6, 0.5], anchor: [2.05, -0.1, 0.0] }, 5: { p: [4.65, -1.6, 0.5], anchor: [2.28, -0.1, 0.05] } }} />
      <Label id="chromosome" p={[3.8, 0.35, 0.5]} anchor={[0.55, 0.25, 0.4]} at={{ 1: { p: [3.8, 1.2, 0.5], anchor: [0.75, 0.85, 0.2] }, 2: { p: [-3.7, 1.95, 0.5], anchor: [-0.15, 1.6, 0.1] }, 3: { p: [-3.9, 2.05, 0.5], anchor: [-1.2, 1.3, 0.1] }, 4: { p: [4.4, 1.7, 0.5], anchor: [2.1, 0.4, 0.2] }, 5: { p: [4.65, 1.75, 0.5], anchor: [2.4, 0.3, 0.3] } }} />
      <Label id="centromere" p={[3.8, -0.9, 0.5]} anchor={[0.72, -0.42, 0.25]} at={{ 2: { p: [3.8, 0.95, 0.5], anchor: [0.12, 0.3, 0.25] }, 3: { p: [0, 2.75, 0.5], anchor: [1.5, 1.1, 0.1] } }} />
      <Label id="spindle" p={[0, 2.85, 0.5]} anchor={[0.9, 0.6, 0.3]} at={{ 2: { p: [-3.7, -0.7, 0.5], anchor: [-0.9, -0.55, 0.25] }, 3: { p: [-4.4, -0.7, 0.5], anchor: [-0.6, -0.55, 0.2] } }} />
      <Label id="centrosome" p={[-1.7, 2.85, 0.5]} anchor={[-0.17, 1.3, 0.45]} at={{ 1: { p: [-3.9, -0.4, 0.5], anchor: [-1.65, 0.22, 0.3] }, 2: { p: [3.8, -0.85, 0.5], anchor: [1.9, -0.05, 0.3] }, 3: { p: [4.4, 0.75, 0.5], anchor: [2.4, 0.05, 0.25] }, 4: { p: [2.7, 2.7, 0.5], anchor: [2.72, 0.42, 0.25] }, 5: { p: [2.7, 2.75, 0.5], anchor: [2.72, 0.85, 0.3] } }} />
      <Label id="furrow" p={[0, 2.75, 0.5]} anchor={[0, 0.95, 0.35]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'm16_mitosis',
  titleVi: 'Chu kì tế bào và nguyên phân (2n = 4)',
  titleEn: 'The cell cycle and mitosis (2n = 4)',
  source: 'SGK Sinh học 10 KNTT – Bài 16, tr. 97–103',
  parts,
  stages: [
    { titleVi: 'Kì trung gian (G1 – S – G2)', titleEn: 'Interphase', descVi: 'Tế bào tăng kích thước, tổng hợp bào quan và các chất (G1); nhân đôi DNA tạo NST kép (S); chuẩn bị phân chia (G2). Trung thể nhân đôi.', descEn: 'The cell grows (G1), copies its DNA to form duplicated chromosomes (S) and prepares to divide (G2).' },
    { titleVi: 'Kì đầu', titleEn: 'Prophase', descVi: 'Thoi phân bào bắt đầu hình thành; NST dần co xoắn; màng nhân và hạch nhân tiêu biến.', descEn: 'The spindle starts to form, chromosomes condense, and the nuclear envelope and nucleolus break down.' },
    { titleVi: 'Kì giữa', titleEn: 'Metaphase', descVi: 'NST co xoắn tối đa, nằm ở mặt phẳng xích đạo; vi ống của thoi phân bào đính vào 2 phía tâm động.', descEn: 'Chromosomes are fully condensed and line up at the equator; microtubules attach to both sides of each centromere.' },
    { titleVi: 'Kì sau', titleEn: 'Anaphase', descVi: 'Hai chromatid của mỗi NST kép tách nhau thành hai NST đơn, di chuyển về hai cực. Kì sau có thời gian ngắn nhất.', descEn: 'Sister chromatids separate into single chromosomes and move to opposite poles. It is the shortest phase.' },
    { titleVi: 'Kì cuối', titleEn: 'Telophase', descVi: 'NST dãn xoắn; màng nhân và hạch nhân tái xuất hiện, hình thành hai nhân mới; thoi phân bào tiêu biến; vùng giữa tế bào co thắt.', descEn: 'Chromosomes uncoil, two new nuclei form, the spindle disappears and the cell begins to pinch in.' },
    { titleVi: 'Kết quả: 2 tế bào con', titleEn: 'Result: two daughter cells', descVi: 'Từ 1 tế bào mẹ tạo 2 tế bào con có bộ NST giống nhau và giống tế bào mẹ (2n) → duy trì ổn định vật chất di truyền.', descEn: 'One parent cell gives two daughter cells with identical chromosome sets (2n), keeping genetic material stable.' },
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
