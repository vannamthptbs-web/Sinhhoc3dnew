import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, M, Damp, Rod, Tag, Tube, Ball, organic, kf, kfV3, lerp } from '../engine';
import { Chromatid, Centromere, Centrosome, Chromatin, MAT, PAT, MAT2, PAT2 } from './chromo';

type V3 = [number, number, number];

const parts: ModelDef['parts'] = [
  { id: 'membrane', nameVi: 'Màng tế bào', nameEn: 'Cell membrane', ipa: '/sel ˈmembreɪn/', color: '#38bdf8', descVi: 'Sau khi phân chia nhân, vùng giữa tế bào động vật co thắt lại chia tế bào thành hai tế bào con.', descEn: 'After the nucleus divides, the middle of an animal cell pinches in to form two daughter cells.' },
  { id: 'nucleus_env', nameVi: 'Màng nhân', nameEn: 'Nuclear envelope', ipa: '/ˈnjuːkliə ˈenvələʊp/', color: '#818cf8', stages: [0, 1, 4, 5], descVi: 'Tiêu biến ở kì đầu và tái xuất hiện ở kì cuối, hình thành hai nhân mới.', descEn: 'It breaks down in prophase and reappears in telophase to form two new nuclei.' },
  { id: 'nucleolus', nameVi: 'Hạch nhân', nameEn: 'Nucleolus', ipa: '/njuːˈkliːələs/', color: '#312e81', stages: [0, 4, 5], descVi: 'Tiêu biến cùng màng nhân ở kì đầu, xuất hiện lại ở kì cuối.', descEn: 'It disappears in prophase and reappears in telophase.' },
  { id: 'chromosome', nameVi: 'Nhiễm sắc thể (NST)', nameEn: 'Chromosome', ipa: '/ˈkrəʊməsəʊm/', color: '#ef4444', descVi: 'Ở pha S mỗi NST đơn nhân đôi thành NST kép gồm hai chromatid. NST co xoắn dần ở kì đầu, co xoắn tối đa ở kì giữa; ở kì sau mỗi NST kép tách thành hai NST đơn về hai cực; ở kì cuối dãn xoắn. (Mô hình: 2n = 4; màu đỏ/cam từ mẹ, xanh/tím từ bố.)', descEn: 'In S phase each chromosome is copied into two chromatids. They condense in prophase, line up in metaphase, separate in anaphase and uncoil in telophase.' },
  { id: 'centromere', nameVi: 'Tâm động', nameEn: 'Centromere', ipa: '/ˈsentrəmɪə/', color: '#fde047', stages: [1, 2, 3], descVi: 'Nơi hai chromatid chị em đính với nhau; vi ống của thoi phân bào đính vào 2 phía tâm động ở kì giữa.', descEn: 'Where the sister chromatids are joined; spindle microtubules attach to both sides of it in metaphase.' },
  { id: 'spindle', nameVi: 'Thoi phân bào', nameEn: 'Spindle', ipa: '/ˈspɪndl/', color: '#cbd5e1', stages: [1, 2, 3], descVi: 'Bắt đầu hình thành ở kì đầu, kéo các NST về hai cực ở kì sau, tiêu biến ở kì cuối.', descEn: 'It starts forming in prophase, pulls chromosomes to the poles in anaphase and disappears in telophase.' },
  { id: 'centrosome', nameVi: 'Trung thể', nameEn: 'Centrosome', ipa: '/ˈsentrəsəʊm/', color: '#fb7185', descVi: 'Nhân đôi ở kì trung gian (tế bào động vật); hai trung thể đi về hai cực, hình thành thoi phân bào.', descEn: 'It is copied in interphase (animal cells); the two centrosomes move to the poles and form the spindle.' },
  { id: 'furrow', nameVi: 'Vùng co thắt (phân chia tế bào chất)', nameEn: 'Cleavage furrow', ipa: '/ˈkliːvɪdʒ ˈfʌrəʊ/', color: '#f472b6', stages: [4], descVi: 'Ở tế bào động vật, vùng giữa tế bào dần co thắt lại; ở tế bào thực vật, vách ngăn xuất hiện ở mặt phẳng xích đạo.', descEn: 'In animal cells the middle pinches in; in plant cells a cell plate forms at the equator.' },
];

/**
 * Bài 16 – Nguyên phân (pilot v4 cụm B): tế bào KHỐI CẦU thật (độ sâu z = chiều cao,
 * không đĩa dẹt), màng + tế bào chất bán trong, nhân 2 lớp màng có lỗ, trung thể
 * 2 cực, NST dày chữ X thấy rõ 2 chromatid, thoi chỉ gồm sợi tâm động nối cực–tâm
 * động (không mạng nhện), kì sau chromatid chữ V kéo về cực, eo thắt rõ. Theme daylight.
 */

const CH = [
  { len: 0.92, col: MAT },
  { len: 0.92, col: PAT },
  { len: 0.62, col: MAT2 },
  { len: 0.62, col: PAT2 },
];
const INTER: V3[] = [[-0.42, 0.36, 0.12], [0.36, 0.3, -0.18], [-0.24, -0.42, 0.24], [0.42, -0.36, -0.12]];
const MY = [1.15, 0.28, -0.62, -1.28];

function chromatidPos(stage: number, k: number, s: number): { to: V3; sc: number; tilt: number } {
  const side = s === 0 ? -1 : 1;
  const b = INTER[k];
  switch (stage) {
    case 0: return { to: [b[0], b[1], b[2]], sc: 0, tilt: 0 };
    case 1: return { to: [b[0] * 1.9 + side * 0.12, b[1] * 1.9, b[2]], sc: 0.95, tilt: side * 0.5 + k * 0.28 };
    case 2: return { to: [side * 0.15, MY[k], (k % 2 ? 0.3 : -0.3)], sc: 1.08, tilt: side * 0.52 };
    case 3: return { to: [side * 1.85, MY[k] * 0.72, 0], sc: 1, tilt: -side * 0.8 };
    case 4: return { to: [side * 2.2, MY[k] * 0.45, 0], sc: 0, tilt: 0 };
    default: return { to: [side * 2.85, 0, 0], sc: 0, tilt: 0 };
  }
}

const POLES: Record<number, [V3, V3]> = {
  0: [[0.05, 1.55, 0.25], [0.42, 1.55, 0.25]],
  1: [[-2.15, 0.25, 0], [2.15, 0.25, 0]],
  2: [[-2.6, 0, 0], [2.6, 0, 0]],
  3: [[-2.6, 0, 0], [2.6, 0, 0]],
  4: [[-3.05, 0, 0], [3.05, 0, 0]],
  5: [[-3.55, 0, 0], [3.55, 0, 0]],
};

function seeded(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

/** Khối cầu hữu cơ */
const OrgBall: React.FC<{ p?: V3; r?: number; c: string; o?: number; s?: V3; amp?: number; rough?: number }> =
  ({ p = [0, 0, 0], r = 0.4, c, o, s, amp = 0.03, rough }) => {
    const geo = useMemo(() => organic(new THREE.SphereGeometry(r, 36, 26), amp * r, 2.2), [r, amp]);
    return (
      <mesh position={p} scale={s} geometry={geo}>
        <M c={c} o={o} r={rough ?? 0.55} side={o !== undefined && o < 0.9 ? THREE.DoubleSide : undefined} />
      </mesh>
    );
  };

/** Nội dung tế bào chất (ribosome + ti thể ven rìa) – màng vẽ riêng để thắt eo liên tục */
const CellContents: React.FC = () => {
  const dots = useMemo(() => {
    const rnd = seeded(1616);
    return Array.from({ length: 44 }, () => {
      const a = rnd() * Math.PI * 2, rr = 1.55 + rnd() * 0.85;
      return [Math.cos(a) * rr * 1.12, Math.sin(a) * rr * 0.92, (rnd() - 0.5) * 1.7] as V3;
    });
  }, []);
  return (
    <group>
      <OrgBall r={2.38} c="#e8dfc8" o={0.16} s={[1.22, 1, 1]} amp={0.035} />
      {dots.map((p, i) => <Ball key={i} p={p} r={0.04} c="#b5a06a" o={0.8} seg={10} />)}
      {([[-1.95, 1.15, -0.5, 0.6], [2.0, -1.1, -0.4, -0.5], [-2.1, -0.95, 0.3, 1.1], [2.05, 1.05, 0.35, 0.2]] as [number, number, number, number][]).map(([x, y, z, rot], i) => (
        <group key={i} position={[x, y, z]} rotation={[0, 0, rot]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.2, 0.42, 14, 32]} />
            <M c="#b5654a" o={0.92} r={0.6} />
          </mesh>
          <Tube pts={[[-0.3, 0.05, 0.15], [-0.12, -0.09, 0.18], [0.08, 0.08, 0.18], [0.3, -0.04, 0.15]]} r={0.028} c="#e0a184" seg={36} />
        </group>
      ))}
    </group>
  );
};

/** Màng tế bào thắt eo theo t: depth/halfLen/opacity nội suy keyframe, không vòng lặp riêng */
const PinchingCell: React.FC<{ depth: number; halfLen: number; o: number }> = ({ depth, halfLen, o }) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 44; i++) {
      const v = -1 + (i / 44) * 2;
      const r = 2.5 * Math.sqrt(Math.max(0.001, 1 - v * v)) * (1 - depth * Math.exp(-(v * v) / 0.055));
      pts.push(new THREE.Vector2(Math.max(0.02, r), v * halfLen));
    }
    return new THREE.LatheGeometry(pts, 72);
  }, [depth, halfLen]);
  if (o < 0.01) return null;
  return (
    <mesh geometry={geo} rotation={[0, 0, Math.PI / 2]}>
      <M c="#7fa8a0" o={o} r={0.35} side={THREE.DoubleSide} />
    </mesh>
  );
};

/** Nhân rõ: 2 lớp màng + lỗ nhân, vị trí/scale theo t */
const Nucleus: React.FC<{ to: V3; s: number }> = ({ to, s }) => {
  const pores = useMemo(() => Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return [Math.cos(a) * 1.34, Math.sin(a) * 1.34, 0.35] as V3;
  }), []);
  return (
    <Damp to={to} s={s} exact>
      <OrgBall r={1.42} c="#8d84b8" o={0.42} amp={0.035} rough={0.35} />
      <OrgBall r={1.3} c="#d8d2ec" o={0.34} amp={0.04} />
      {pores.map((q, i) => (
        <mesh key={i} position={q} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.08, 0.034, 10, 22]} />
          <M c="#6d639e" r={0.55} />
        </mesh>
      ))}
    </Damp>
  );
};

/* Bảng keyframe theo mốc 0..5 – mọi cấu trúc nội suy từ các bảng này theo t */
const CELL_X = [0, 0, 0, 0.55, 1.35, 2.85];        // độ lệch tâm mỗi nửa tế bào
const CELL_S = [1, 1, 1, 0.95, 0.85, 0.68];
const NUC_X = [0, 0, 0, 0, 2.2, 2.85];
const NUC_S = [1, 0.78, 0, 0, 0.6, 0.6];
const POLE_L: V3[] = [POLES[0][0], POLES[1][0], POLES[2][0], POLES[3][0], POLES[4][0], POLES[5][0]];
const POLE_R: V3[] = [POLES[0][1], POLES[1][1], POLES[2][1], POLES[3][1], POLES[4][1], POLES[5][1]];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const cellX = kf(t, CELL_X);
  const cellS = kf(t, CELL_S);
  const nucX = kf(t, NUC_X);
  const poles: [V3, V3] = [kfV3(t, POLE_L), kfV3(t, POLE_R)];
  const pinchDepth = kf(t, [0, 0, 0, 0.16, 0.88, 0.98]);
  const pinchLen = kf(t, [3.05, 3.05, 3.05, 3.45, 3.6, 3.6]);
  const pinchO = kf(t, [0.3, 0.3, 0.3, 0.3, 0.3, 0]);
  const daughterMembraneS = kf(t, [0, 0, 0, 0, 0.35, 1]);
  const furrowS = kf(t, [0, 0, 0, 0, 0.42, 0]);
  const spindleGrow = kf(t, [0, 0.3, 1, 1, 0, 0]);   // thoi mọc dần nối tâm động, tiêu biến kì cuối
  const spindleO = kf(t, [0, 0.45, 0.9, 0.9, 0, 0]);
  const chromatinCenterS = kf(t, [1.25, 0, 0, 0, 0, 0]);
  const chromatinSideS = kf(t, [0, 0, 0, 0, 0.78, 0.78]);
  const chromatinSideX = kf(t, [0, 0, 0, 1.9, 2.2, 2.85]);

  const chr = (k: number, s: number) => {
    const keys = [0, 1, 2, 3, 4, 5].map(st => chromatidPos(st, k, s));
    return {
      to: kfV3(t, keys.map(q => q.to)),
      sc: kf(t, keys.map(q => q.sc)),
      tilt: kf(t, keys.map(q => q.tilt)),
      bend: kf(t, [0, 0, 0, (s === 0 ? -1 : 1) * 0.55, (s === 0 ? -1 : 1) * 0.55, 0]),
    };
  };

  return (
    <group>
      <Part id="membrane">
        <PinchingCell depth={pinchDepth} halfLen={pinchLen} o={pinchO} />
        {[0, 1].map(i => {
          const side = i === 0 ? -1 : 1;
          return (
            <Damp key={i} to={[side * cellX, 0, 0]} s={i === 0 ? cellS : kf(t, [0, 0, 0.25, 0.95, 0.85, 0.68])} exact>
              <CellContents />
              {daughterMembraneS > 0.02 && (
                <group scale={daughterMembraneS}>
                  <OrgBall r={2.5} c="#7fa8a0" o={0.3} s={[1.22, 1, 1]} amp={0.028} rough={0.32} />
                </group>
              )}
            </Damp>
          );
        })}
      </Part>
      <Part id="furrow">
        {furrowS > 0.02 && (
          <group scale={furrowS}>
            <mesh rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[1.12, 0.085, 18, 80]} />
              <M c="#c46a82" e={0.25} r={0.5} />
            </mesh>
          </group>
        )}
      </Part>

      <Part id="nucleus_env">
        {[0, 1].map(i => <Nucleus key={i} to={[(i === 0 ? -1 : 1) * nucX, 0, 0]} s={i === 0 ? kf(t, NUC_S) : kf(t, [0, 0, 0, 0, 0.6, 0.6])} />)}
      </Part>
      <Part id="nucleolus">
        {[0, 1].map(i => (
          <Damp key={i} to={[(i === 0 ? -1 : 1) * nucX + 0.28, 0.48, 0.42]} s={i === 0 ? kf(t, [1, 0, 0, 0, 0.62, 0.62]) : kf(t, [0, 0, 0, 0, 0.62, 0.62])} exact>
            <OrgBall r={0.27} c="#5d548a" amp={0.07} />
          </Damp>
        ))}
      </Part>

      <Part id="chromosome">
        {chromatinCenterS > 0.02 && <Chromatin p={[0, 0, 0]} s={chromatinCenterS} />}
        {chromatinSideS > 0.02 && [-1, 1].map(side => (
          <Chromatin key={side} p={[side * chromatinSideX, 0, 0]} s={chromatinSideS} />
        ))}
        {CH.map((c, k) =>
          [0, 1].map(sd => {
            const p = chr(k, sd);
            return <Chromatid key={`${k}-${sd}`} to={p.to} len={c.len} top={c.col} bottom={c.col} s={p.sc} tilt={p.tilt} bend={p.bend} />;
          })
        )}
      </Part>
      <Part id="centromere">
        {CH.map((_, k) =>
          [0, 1].map(s => {
            const p = chr(k, s);
            return <Centromere key={`${k}-${s}`} to={p.to} s={p.sc} />;
          })
        )}
      </Part>

      <Part id="spindle">
        {spindleO > 0.02 && CH.map((_, k) =>
          [0, 1].map(s => {
            const pole = poles[s];
            const target = chr(k, s).to;
            const end: V3 = [
              lerp(pole[0], target[0], spindleGrow),
              lerp(pole[1], target[1], spindleGrow),
              lerp(pole[2], target[2], spindleGrow),
            ];
            return [-0.05, 0.05].map(dy => (
              <Rod key={`${k}-${s}-${dy}`} a={[pole[0], pole[1] + dy * 0.6, pole[2] + dy]} b={[end[0], end[1] + dy * 0.35, end[2]]} r={0.013} c="#d9c9a3" o={spindleO} />
            ));
          })
        )}
        {spindleO > 0.02 && [-1.5, -0.75, 0.75, 1.5].map((y, i) => (
          <Tube
            key={`p${i}`}
            pts={[poles[0], [poles[0][0] * 0.45, y * 1.05, y * 0.35], [0, y * 1.12, y * 0.4], [poles[1][0] * 0.45, y * 1.05, y * 0.35], poles[1]]}
            r={0.009} c="#cbb98f" o={spindleO * 0.4} seg={48}
          />
        ))}
      </Part>

      <Part id="centrosome">
        {[0, 1].map(i => <Centrosome key={i} to={poles[i]} s={kf(t, [0.9, 1.15, 1.15, 1.15, 1.15, 1.15])} />)}
      </Part>

      <Tag show={t > 1.55 && t < 2.45} p={[0, -2.05, 0]} tone="amber">Mặt phẳng xích đạo · equator</Tag>

      <Label id="membrane" p={kfV3(t, [[3.35, 2.15, 0], [3.35, 2.15, 0], [3.35, 2.15, 0], [3.35, 2.15, 0], [2.7, 2.15, 0], [4.2, 2.15, 0]])} anchor={[cellX + 2.4, 1.55, 0.4]} onlySelected />
      <Label id="nucleus_env" p={[-nucX - 0.4, 1.85, 0.4]} anchor={[-nucX - 0.75, 1.15, 0.4]} onlySelected={stage !== 0} />
      <Label id="nucleolus" p={[-nucX + 1.15, 1.05, 0.5]} anchor={[-nucX + 0.3, 0.5, 0.45]} onlySelected />
      <Label id="chromosome" p={kfV3(t, [[-1.85, -1.7, 0.4], [-1.85, -1.7, 0.4], [-1.85, 1.95, 0.4], [-2.35, 1.95, 0.4], [-2.35, -1.7, 0.4], [-2.35, -1.7, 0.4]])} anchor={chr(0, 0).to} />
      <Label id="centromere" p={[1.35, -0.55, 0.3]} anchor={chr(1, 1).to} onlySelected={stage !== 2} />
      <Label id="spindle" p={[1.95, 1.75, 0.4]} anchor={[lerp(poles[1][0], chr(0, 1).to[0], 0.5), lerp(poles[1][1], chr(0, 1).to[1], 0.5), 0.1]} onlySelected={stage === 1 || stage >= 4} />
      <Label id="centrosome" p={[poles[1][0] + 0.3, poles[1][1] + 0.78, 0]} anchor={poles[1]} onlySelected={stage >= 4} />
      <Label id="furrow" p={[0, 2.0, 0.4]} anchor={[0, 1.15, 0.3]} />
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
  camera: [1.7, 1.05, 9.9],
  theme: 'daylight',
  autoRotate: false,
  timeline: true,
  transitionSec: 4,
};
export default def;
