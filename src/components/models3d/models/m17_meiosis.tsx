import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, M, Damp, Rod, Tag, Tube, Ball, organic, kf, kfV3, lerp } from '../engine';
import { Chromatid, Centromere, Centrosome, Chromatin, MAT, PAT, MAT2, PAT2 } from './chromo';

type V3 = [number, number, number];

const parts: ModelDef['parts'] = [
  { id: 'membrane', nameVi: 'Màng tế bào', nameEn: 'Cell membrane', ipa: '/sel ˈmembreɪn/', color: '#38bdf8', descVi: 'Tế bào chất phân chia ở kì cuối I và kì cuối II, tạo tổng cộng 4 tế bào con.', descEn: 'The cytoplasm divides in telophase I and telophase II, giving four daughter cells in total.' },
  { id: 'nucleus_env', nameVi: 'Màng nhân', nameEn: 'Nuclear envelope', ipa: '/ˈnjuːkliə ˈenvələʊp/', color: '#818cf8', stages: [0, 1, 7], descVi: 'Tiêu biến ở kì đầu, xuất hiện lại khi hình thành nhân mới.', descEn: 'It breaks down in prophase and reforms around the new nuclei.' },
  { id: 'chromosome', nameVi: 'NST kép / NST đơn', nameEn: 'Chromosome', ipa: '/ˈkrəʊməsəʊm/', color: '#ef4444', descVi: 'Trước giảm phân I, mỗi NST nhân đôi thành NST kép. Giảm phân có hai lần phân bào nhưng chỉ một lần nhân đôi DNA. (Mô hình 2n = 4: đỏ/cam từ mẹ, xanh/tím từ bố.)', descEn: 'Before meiosis I each chromosome is copied. Meiosis has two divisions but only one round of DNA replication.' },
  { id: 'homolog', nameVi: 'Cặp NST tương đồng', nameEn: 'Homologous pair', ipa: '/həˈmɒləɡəs peə/', color: '#fbbf24', stages: [1, 2], descVi: 'Ở kì đầu I, các NST kép bắt đôi với nhau thành từng cặp tương đồng; ở kì giữa I các cặp xếp thành hai hàng ở mặt phẳng xích đạo.', descEn: 'In prophase I duplicated chromosomes pair up as homologous pairs; in metaphase I they line up in two rows.' },
  { id: 'crossover', nameVi: 'Trao đổi chéo', nameEn: 'Crossing over', ipa: '/ˈkrɒsɪŋ ˈəʊvə/', color: '#f472b6', stages: [1], descVi: 'Các chromatid không chị em trong cặp tương đồng có thể trao đổi đoạn với nhau ở kì đầu I → tạo tổ hợp gene mới.', descEn: 'Non-sister chromatids exchange segments in prophase I, creating new gene combinations.' },
  { id: 'spindle', nameVi: 'Thoi phân bào', nameEn: 'Spindle', ipa: '/ˈspɪndl/', color: '#cbd5e1', stages: [2, 3, 5, 6], descVi: 'Ở kì giữa I, vi ống đính vào một phía tâm động của mỗi NST kép; ở kì giữa II, vi ống gắn cả hai phía tâm động.', descEn: 'In metaphase I microtubules attach to one side of each centromere; in metaphase II to both sides.' },
  { id: 'centrosome', nameVi: 'Trung thể', nameEn: 'Centrosome', ipa: '/ˈsentrəsəʊm/', color: '#fb7185', stages: [0, 1, 2, 3, 5, 6], descVi: 'Hai trung thể đi về hai cực tế bào, hình thành thoi phân bào kéo NST.', descEn: 'The two centrosomes move to opposite poles and form the spindle.' },
  { id: 'centromere', nameVi: 'Tâm động', nameEn: 'Centromere', ipa: '/ˈsentrəmɪə/', color: '#fde047', stages: [1, 2, 3, 5, 6], descVi: 'Vi ống của thoi phân bào đính vào tâm động để kéo NST về hai cực.', descEn: 'Spindle microtubules attach to the centromere to pull chromosomes poleward.' },
  { id: 'gamete', nameVi: 'Tế bào con (n) → giao tử', nameEn: 'Haploid cells (gametes)', ipa: '/ˈhæplɔɪd selz/', color: '#34d399', stages: [7], descVi: 'Từ 1 tế bào tạo 4 tế bào con có số NST giảm một nửa (n), chứa tổ hợp NST khác nhau; sau đó biến đổi thành giao tử.', descEn: 'One cell gives four cells with half the chromosome number (n) and different combinations; they become gametes.' },
];

/**
 * Bài 17 – Giảm phân (pilot v4 cụm B): tế bào KHỐI CẦU thật, NST dày chữ X,
 * cặp tương đồng bắt đôi sát nhau với chiasma — chromatid không chị em bắt chéo
 * và đoạn đầu đổi màu; thoi chỉ sợi tâm động; kì sau chromatid chữ V; kết quả
 * 4 tế bào đơn bội khối cầu có nhân. Nhãn chính ra rìa, nhãn phụ onlySelected.
 * Theme daylight.
 */

// c: 0 A mẹ, 1 A bố, 2 B mẹ, 3 B bố
const CH = [
  { len: 1.0, col: MAT, pair: 0 },
  { len: 1.0, col: PAT, pair: 0 },
  { len: 0.68, col: MAT2, pair: 1 },
  { len: 0.68, col: PAT2, pair: 1 },
];
const INTER: V3[] = [[-0.42, 0.36, 0.12], [0.36, 0.3, -0.18], [-0.24, -0.42, 0.24], [0.42, -0.36, -0.12]];
// sau kì đầu I: cặp A trao đổi chéo giữa chromatid trong (A mẹ s=1, A bố s=0)
function tipColor(stage: number, c: number, s: number) {
  if (stage >= 1 && c === 0 && s === 1) return PAT;
  if (stage >= 1 && c === 1 && s === 0) return MAT;
  return undefined;
}
// phía của mỗi NST ở giảm phân I (cặp B xếp ngược – phân li độc lập)
const SIDE = [-1, 1, 1, -1];
const PAIR_Y = [0.62, 0.62, -0.62, -0.62];

function pos(stage: number, c: number, s: number): { to: V3; sc: number; tilt: number } {
  const sd = s === 0 ? -1 : 1;
  const side = SIDE[c];
  const cx = side * 2.65;
  const rowY = CH[c].pair === 0 ? 0.52 : -0.58;
  switch (stage) {
    case 0: return { to: [INTER[c][0], INTER[c][1], INTER[c][2]], sc: 0, tilt: 0 };
    case 1: {
      // cặp tương đồng bắt đôi sát: hai NST song song, chromatid trong bắt chéo nhau
      const base = c % 2 === 0 ? -0.3 : 0.3;
      return { to: [base + sd * 0.14, CH[c].pair === 0 ? 0.92 : -1.0, sd * 0.06], sc: 1.18, tilt: c % 2 === 0 ? 0.16 : -0.16 };
    }
    case 2: return { to: [side * 0.34 + sd * 0.13, PAIR_Y[c], 0], sc: 1.05, tilt: sd * 0.48 };
    case 3: return { to: [side * 1.75 + sd * 0.11, PAIR_Y[c] * 0.82, 0], sc: 1.05, tilt: side * 0.25 };
    case 4: return { to: [cx + sd * 0.11, PAIR_Y[c] * 0.72, 0], sc: 0.8, tilt: 0.5 };
    case 5: return { to: [cx + sd * 0.13, rowY, 0], sc: 0.95, tilt: sd * 0.48 };
    case 6: return { to: [cx + sd * 0.92, rowY * 0.82, 0], sc: 0.9, tilt: sd * 0.2 };
    default: return { to: [cx + sd * 1.12, 0, 0], sc: 0, tilt: 0 };
  }
}

function seeded(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

const OrgBall: React.FC<{ p?: V3; r?: number; c: string; o?: number; s?: V3; amp?: number; rough?: number }> =
  ({ p = [0, 0, 0], r = 0.4, c, o, s, amp = 0.03, rough }) => {
    const geo = useMemo(() => organic(new THREE.SphereGeometry(r, 36, 26), amp * r, 2.2), [r, amp]);
    return (
      <mesh position={p} scale={s} geometry={geo}>
        <M c={c} o={o} r={rough ?? 0.55} side={o !== undefined && o < 0.9 ? THREE.DoubleSide : undefined} />
      </mesh>
    );
  };

/** Tế bào khối cầu thật: màng + tế bào chất + ribosome + ti thể ven rìa */
const CellBody: React.FC<{ tint?: string }> = ({ tint = '#a8a184' }) => {
  const dots = useMemo(() => {
    const rnd = seeded(1717);
    return Array.from({ length: 40 }, () => {
      const a = rnd() * Math.PI * 2, rr = 1.6 + rnd() * 0.8;
      return [Math.cos(a) * rr * 1.1, Math.sin(a) * rr * 0.92, (rnd() - 0.5) * 1.6] as V3;
    });
  }, []);
  return (
    <group>
      <OrgBall r={2.5} c={tint} o={0.28} s={[1.22, 1, 1]} amp={0.028} rough={0.32} />
      <OrgBall r={2.38} c="#ece0c4" o={0.18} s={[1.22, 1, 1]} amp={0.035} />
      {dots.map((p, i) => <Ball key={i} p={p} r={0.04} c="#b5a06a" o={0.75} seg={10} />)}
      {([[-2.0, 1.1, -0.5, 0.6], [2.05, -1.05, -0.4, -0.5], [-2.15, -0.9, 0.3, 1.1]] as [number, number, number, number][]).map(([x, y, z, rot], i) => (
        <group key={i} position={[x, y, z]} rotation={[0, 0, rot]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.2, 0.42, 14, 32]} />
            <M c="#b5654a" o={0.9} r={0.6} />
          </mesh>
          <Tube pts={[[-0.3, 0.05, 0.15], [-0.12, -0.09, 0.18], [0.08, 0.08, 0.18], [0.3, -0.04, 0.15]]} r={0.028} c="#e0a184" seg={36} />
        </group>
      ))}
    </group>
  );
};

/* Bảng keyframe tế bào theo mốc 0..7: 1 tế bào -> 2 (kì cuối I) -> 4 (kết quả) */
function cellKey(i: number): { pts: V3[]; sc: number[] } {
  const sx = i < 2 ? -1 : 1;
  const sd = i % 2 === 0 ? -1 : 1;
  const pts: V3[] = [
    [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0],
    [sx * 2.65, 0, 0], [sx * 2.65, 0, 0], [sx * 2.65, 0, 0],
    [sx * 2.65 + sd * 1.12, 0, 0],
  ];
  const sc = i === 0
    ? [0.92, 0.92, 0.92, 0.92, 0.58, 0.58, 0.58, 0.42]
    : i === 2
    ? [0, 0, 0, 0.3, 0.58, 0.58, 0.58, 0.42]
    : [0, 0, 0, 0, 0, 0, 0.25, 0.42];
  return { pts, sc };
}
/* Trung thể: 2 cặp trùng ở 2 cực (giảm phân I) -> tách vào 2 tế bào (giảm phân II) */
function centroKey(i: number): V3[] {
  const sx = i < 2 ? -1 : 1;
  const inner = i % 2 === 1;
  return [
    [sx * (inner ? 0.05 : 0.3), 1.6, 0.25],
    [sx * 2.55, 0, 0], [sx * 2.55, 0, 0], [sx * 2.55, 0, 0],
    [sx * 2.65, 0, 0],
    [sx * 2.65 + (inner ? -sx * 1.42 : sx * 1.42), 0, 0],
    [sx * 2.65 + (inner ? -sx * 1.42 : sx * 1.42), 0, 0],
    [sx * 2.65 + (i % 2 === 0 ? -1.12 : 1.12), 0, 0],
  ];
}

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const cells = [0, 1, 2, 3].map(i => {
    const k = cellKey(i);
    return { to: kfV3(t, k.pts), s: kf(t, k.sc) };
  });
  const spindleGrow = kf(t, [0, 0, 1, 1, 0, 1, 1, 0]);
  const spindleO = kf(t, [0, 0, 0.9, 0.9, 0, 0.9, 0.9, 0]);
  const tipScale = kf(t, [0, 1, 1, 1, 1, 1, 1, 1]); // đoạn trao đổi chéo hiện dần ở kì đầu I
  const homologS = kf(t, [0, 1, 1, 0, 0, 0, 0, 0]);
  const crossoverS = kf(t, [0, 1, 0, 0, 0, 0, 0, 0]);
  const chromatinCenterS = kf(t, [1.25, 0, 0, 0, 0, 0, 0, 0]);
  const chromatinSideS = kf(t, [0, 0, 0, 0, 0, 0, 0, 0.62]);

  const chr = (c: number, s: number) => {
    const keys = [0, 1, 2, 3, 4, 5, 6, 7].map(st => pos(st, c, s));
    const sd = s === 0 ? -1 : 1;
    return {
      to: kfV3(t, keys.map(q => q.to)),
      sc: kf(t, keys.map(q => q.sc)),
      tilt: kf(t, keys.map(q => q.tilt)),
      bend: kf(t, [0, 0, 0, SIDE[c] * 0.55, SIDE[c] * 0.55, 0, sd * 0.55, sd * 0.55]),
    };
  };
  const poleOf = (c: number, s: number): V3 => {
    const cx = SIDE[c] * 2.65;
    return kfV3(t, [
      [SIDE[c] * 2.55, 0, 0], [SIDE[c] * 2.55, 0, 0], [SIDE[c] * 2.55, 0, 0], [SIDE[c] * 2.55, 0, 0],
      [cx + (s === 0 ? -1.42 : 1.42), 0, 0], [cx + (s === 0 ? -1.42 : 1.42), 0, 0],
      [cx + (s === 0 ? -1.42 : 1.42), 0, 0], [cx + (s === 0 ? -1.42 : 1.42), 0, 0],
    ]);
  };

  return (
    <group>
      <Part id="membrane">
        {cells.map((c, i) => (
          <Damp key={i} to={c.to} s={c.s} exact>
            <CellBody tint={stage === 7 ? '#8fae94' : '#a8a184'} />
          </Damp>
        ))}
      </Part>
      <Part id="gamete">
        {cells.map((c, i) => (
          <Damp key={i} to={c.to} s={kf(t, [0, 0, 0, 0, 0, 0, 0, 0.44])} exact>
            <OrgBall r={2.35} c="#9db98a" o={0.22} amp={0.03} rough={0.35} />
          </Damp>
        ))}
      </Part>

      <Part id="nucleus_env">
        {cells.map((c, i) => (
          <Damp
            key={i}
            to={c.to}
            s={i === 0 ? kf(t, [1, 0.38, 0, 0, 0, 0, 0, 0.42]) : kf(t, [0, 0, 0, 0, 0, 0, 0, 0.42])}
            exact
          >
            <OrgBall r={1.42} c="#8d84b8" o={0.4} amp={0.035} rough={0.35} />
            <OrgBall r={1.3} c="#d8d2ec" o={0.32} amp={0.04} />
          </Damp>
        ))}
      </Part>

      <Part id="chromosome">
        {chromatinCenterS > 0.02 && <Chromatin p={[0, 0, 0]} s={chromatinCenterS} />}
        {chromatinSideS > 0.02 && cells.map((c, i) => (
          <Chromatin key={i} p={c.to} s={chromatinSideS} />
        ))}
        {CH.map((ch, c) =>
          [0, 1].map(sd => {
            const p = chr(c, sd);
            return (
              <Chromatid
                key={`${c}-${sd}`}
                to={p.to} len={ch.len} top={ch.col} bottom={ch.col}
                tip={tipColor(1, c, sd)} tipScale={tipScale}
                s={p.sc} tilt={p.tilt} bend={p.bend}
              />
            );
          })
        )}
      </Part>
      <Part id="centromere">
        {CH.map((ch, c) =>
          [0, 1].map(sd => {
            const p = chr(c, sd);
            return <Centromere key={`${c}-${sd}`} to={p.to} s={p.sc * kf(t, [0, 1, 1, 1, 0, 1, 1, 0])} />;
          })
        )}
      </Part>
      <Part id="centrosome">
        {[0, 1, 2, 3].map(i => (
          <Centrosome key={i} to={kfV3(t, centroKey(i))} s={kf(t, [1.12, 1.12, 1.12, 1.12, 0.5, 0.9, 0.9, 0])} />
        ))}
      </Part>

      {/* Vòng bao cặp tương đồng (kì đầu I / giữa I), mờ dần khi cặp tách */}
      <Part id="homolog">
        {homologS > 0.02 && [0, 1].map(pair => {
          const a = chr(pair * 2, 0).to;
          const b = chr(pair * 2 + 1, 1).to;
          return (
            <mesh
              key={pair}
              position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0]}
              scale={[homologS, homologS * (pair === 0 ? 1.25 : 0.95), homologS]}
            >
              <torusGeometry args={[0.62, 0.022, 12, 56]} />
              <M c="#c9a227" o={0.75 * homologS} e={0.3} r={0.4} />
            </mesh>
          );
        })}
      </Part>

      <Part id="crossover">
        {crossoverS > 0.02 && (
          <mesh position={[0, 0.38, 0.38]} rotation={[0.3, 0, 0.22]} scale={crossoverS}>
            <torusGeometry args={[0.27, 0.05, 14, 44]} />
            <M c="#c46a82" e={0.5} r={0.4} />
          </mesh>
        )}
      </Part>

      <Part id="spindle">
        {spindleO > 0.02 && CH.map((ch, c) =>
          [0, 1].map(s => {
            const pole = poleOf(c, s);
            const target = chr(c, s).to;
            const end: V3 = [
              lerp(pole[0], target[0], spindleGrow),
              lerp(pole[1], target[1], spindleGrow),
              lerp(pole[2], target[2], spindleGrow),
            ];
            return [-0.05, 0.05].map(dy => (
              <Rod key={`${c}-${s}-${dy}`} a={[pole[0], dy * 0.7, dy]} b={[end[0], end[1] + dy * 0.3, end[2]]} r={0.013} c="#d9c9a3" o={spindleO} />
            ));
          })
        )}
      </Part>

      <Tag show={t > 0.55 && t < 1.45} p={[0, -2.25, 0]} tone="rose">Đoạn đầu đổi màu = trao đổi chéo · exchanged segment</Tag>
      <Tag show={t > 1.55 && t < 2.45} p={[0, -1.85, 0]} tone="amber">Hai hàng · two rows</Tag>
      <Tag show={t > 4.55 && t < 5.45} p={[0, -2.1, 0]} tone="amber">Một hàng trong mỗi tế bào · one row</Tag>
      <Tag show={t > 6.55} p={[0, -1.6, 0]} tone="emerald">2n = 4 → 4 tế bào n = 2</Tag>

      <Label id="membrane" p={kfV3(t, [[3.4, 2.2, 0], [3.4, 2.2, 0], [3.4, 2.2, 0], [3.4, 2.2, 0], [4.35, 1.7, 0], [4.35, 1.7, 0], [4.35, 1.7, 0], [4.35, 1.7, 0]])} anchor={[cells[3].to[0] + 1.2, 1.05, 0.3]} onlySelected />
      <Label id="nucleus_env" p={kfV3(t, [[-0.5, 1.9, 0.4], [-0.5, 1.9, 0.4], [-0.5, 1.9, 0.4], [-0.5, 1.9, 0.4], [-0.5, 1.9, 0.4], [-0.5, 1.9, 0.4], [-0.5, 1.9, 0.4], [1.53, 1.25, 0]])} anchor={stage === 7 ? [1.53, 0.55, 0.2] : [-0.8, 1.2, 0.4]} onlySelected={stage !== 0 && stage !== 7} />
      <Label id="chromosome" p={kfV3(t, [[-2.15, -1.75, 0.4], [-2.7, -0.85, 0.4], [-2.15, -1.75, 0.4], [-2.15, -1.75, 0.4], [-2.65, -1.85, 0.4], [-2.65, -1.85, 0.4], [-2.65, -1.85, 0.4], [-1.53, -1.35, 0.4]])} anchor={chr(2, 0).to} />
      <Label id="homolog" p={[-2.75, kf(t, [1.65, 1.65, 1.45, 1.45, 1.45, 1.45, 1.45, 1.45]), 0.3]} anchor={chr(0, 0).to} />
      <Label id="crossover" p={[2.85, 1.5, 0.3]} anchor={[0.08, 0.32, 0.22]} />
      <Label id="spindle" p={kfV3(t, [[1.7, 1.95, 0.3], [1.7, 1.95, 0.3], [1.7, 1.95, 0.3], [1.7, 1.95, 0.3], [3.6, 1.55, 0.3], [3.6, 1.55, 0.3], [3.6, 1.55, 0.3], [3.6, 1.55, 0.3]])} anchor={poleOf(1, 1)} onlySelected={stage === 1} />
      <Label id="gamete" p={[-3.77, -1.35, 0]} anchor={[-3.77, -0.8, 0.2]} />
      <Label id="centrosome" p={kfV3(t, [[3.35, 0.55, 0], [3.35, 0.55, 0], [3.35, 0.55, 0], [3.35, 0.55, 0], [4.35, 0.65, 0], [4.35, 0.65, 0], [4.35, 0.65, 0], [4.35, 0.65, 0]])} anchor={kfV3(t, centroKey(3))} onlySelected={stage === 1} />
      <Label id="centromere" p={kfV3(t, [[2.3, 1.35, 0.3], [2.75, -0.85, 0.3], [2.3, 1.35, 0.3], [2.3, 1.35, 0.3], [-2.65, 1.6, 0.3], [-2.65, 1.6, 0.3], [-2.65, 1.6, 0.3], [-2.65, 1.6, 0.3]])} anchor={chr(1, 1).to} onlySelected={stage !== 5} />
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
  camera: [1.6, 1.0, 10.1],
  theme: 'daylight',
  autoRotate: false,
  timeline: true,
  transitionSec: 4,
};
export default def;
