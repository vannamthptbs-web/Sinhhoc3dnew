import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, M, Damp, Rod, Tag, Tube, Ball, organic, kf, kfV3, lerp } from '../engine';
import { MAT, PAT, MAT2, PAT2 } from './chromo';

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
 * Bài 17 – Giảm phân (tinh chỉnh cụm 3): tế bào khối cầu màng cắt mở,
 * cặp tương đồng PHÓNG TO kì đầu I: 4 chromatid ống cong dày mờ đứng sát
 * nhau, 2 chromatid không chị em phía trong bắt chéo thật qua nhau tạo
 * vòng chiasma, đoạn đầu vai sau điểm chéo đổi màu; kì giữa I hai hàng,
 * kì sau I cặp tương đồng tách về 2 cực (chromatid chị em còn dính),
 * kì giữa II một hàng mỗi tế bào, kì sau II chromatid chữ V tách,
 * kết quả 4 tế bào đơn bội khối cầu có nhân + sợi nhiễm sắc dãn xoắn.
 * Nhãn ra rìa, không che cặp NST. Không vòng torus icon.
 */

// c: 0 A mẹ, 1 A bố, 2 B mẹ, 3 B bố
const CH = [
  { len: 1.0, col: MAT, band: '#7e2a22', r: 0.16, pair: 0 },
  { len: 1.0, col: PAT, band: '#213f78', r: 0.16, pair: 0 },
  { len: 0.7, col: MAT2, band: '#9c521f', r: 0.14, pair: 1 },
  { len: 0.7, col: PAT2, band: '#4c3670', r: 0.14, pair: 1 },
];
const INTER: V3[] = [[-0.42, 0.36, 0.12], [0.36, 0.3, -0.18], [-0.24, -0.42, 0.24], [0.42, -0.36, -0.12]];
// sau kì đầu I: cặp A trao đổi chéo giữa chromatid trong (A mẹ s=1, A bố s=0)
function tipColor(c: number, s: number) {
  if (c === 0 && s === 1) return PAT;
  if (c === 1 && s === 0) return MAT;
  return undefined;
}
// phía của mỗi NST ở giảm phân I (cặp B xếp ngược – phân li độc lập)
const SIDE = [-1, 1, 1, -1];
const PAIR_Y = [0.66, 0.66, -0.66, -0.66];

type ChrKey = { to: V3; sc: number; tilt: number; topLat: number; botLat: number };
function pos(stage: number, c: number, s: number): ChrKey {
  const sd = s === 0 ? -1 : 1;
  const side = SIDE[c];
  const cx = side * 2.6;
  const rowY = CH[c].pair === 0 ? 0.55 : -0.6;
  const base = { topLat: 0, botLat: 0 };
  switch (stage) {
    case 0: return { ...base, to: [INTER[c][0], INTER[c][1], INTER[c][2]], sc: 0, tilt: 0 };
    case 1: {
      // cặp tương đồng bắt đôi sát: 4 chromatid song song; 2 chromatid trong
      // của cặp A bắt chéo qua nhau (botLat vượt qua trục giữa) tạo chiasma
      const hx = c % 2 === 0 ? -0.36 : 0.36;
      const x = hx + sd * 0.17;
      const inner = (c === 0 && s === 1) || (c === 1 && s === 0);
      return {
        to: [x, CH[c].pair === 0 ? 1.02 : -1.05, sd * 0.05],
        sc: CH[c].pair === 0 ? 1.18 : 1.12,
        tilt: c % 2 === 0 ? 0.1 : -0.1,
        topLat: Math.sign(x) * 0.2,
        botLat: inner ? -Math.sign(x) * 0.62 : Math.sign(x) * 0.28,
      };
    }
    // kì giữa I: hai hàng, mỗi NST kép chữ X hướng tâm động về một cực
    case 2: return { ...base, to: [side * 0.38 + sd * 0.04, PAIR_Y[c], 0], sc: 1.05, tilt: -sd * 0.44 };
    // kì sau I: cả NST kép (2 chromatid còn dính) về một cực
    case 3: return { ...base, to: [side * 1.78 + sd * 0.04, PAIR_Y[c] * 0.85, 0], sc: 1.05, tilt: -sd * 0.34 };
    case 4: return { ...base, to: [cx + sd * 0.05, PAIR_Y[c] * 0.72, 0], sc: 0.88, tilt: -sd * 0.3 };
    // kì giữa II: một hàng trong mỗi tế bào
    case 5: return { ...base, to: [cx + sd * 0.04, rowY, 0], sc: 0.98, tilt: -sd * 0.44 };
    // kì sau II: chromatid đơn chữ V về cực (bend)
    case 6: return { ...base, to: [cx + sd * 0.95, rowY * 0.85, 0], sc: 0.92, tilt: sd * 0.1 };
    default: return { ...base, to: [cx + sd * 0.92, 0, 0], sc: 0, tilt: 0 };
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
        <M c={c} o={o} r={rough ?? 0.86} side={o !== undefined && o < 0.9 ? THREE.DoubleSide : undefined} />
      </mesh>
    );
  };

/** Cánh tay chromatid ống cong dày mờ; lat = độ lệch ngang đầu vai (bắt chéo),
 *  tip = đoạn đầu vai đổi màu sau trao đổi chéo, hiện dần theo tipScale */
const Arm: React.FC<{ len: number; dir: 1 | -1; c: string; band: string; r: number; bend?: number; lat?: number; tip?: string; tipScale?: number }> =
  ({ len, dir, c, band, r, bend = 0, lat = 0, tip, tipScale = 1 }) => {
    const pt = (f: number): V3 => [
      lat * f * f * (3 - 2 * f) + Math.sin(f * 2.1) * 0.03,
      dir * len * f,
      Math.sin(f * 1.6 + dir) * 0.025 + (tip ? f * 0.06 : 0),
    ];
    const geo = useMemo(() => {
      const curve = new THREE.CatmullRomCurve3([0, 0.3, 0.62, 1].map(f => new THREE.Vector3(...pt(f))));
      return new THREE.TubeGeometry(curve, 36, r, 16, false);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [len, dir, r, lat]);
    const tipGeo = useMemo(() => {
      if (!tip) return null;
      const fEnd = 0.55 + 0.45 * Math.max(0.02, tipScale);
      const curve = new THREE.CatmullRomCurve3([0.55, 0.72, 0.88, fEnd].map(f => new THREE.Vector3(...pt(f))));
      return new THREE.TubeGeometry(curve, 28, r * 1.04, 16, false);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [len, dir, r, lat, tip, tipScale]);
    return (
      <group rotation={[0, 0, bend]}>
        <mesh geometry={geo}><M c={c} r={0.92} /></mesh>
        <OrgBall p={pt(1)} r={r * 0.98} c={tip && tipScale > 0.5 ? tip : c} amp={0.06} rough={0.92} />
        <OrgBall p={[0, dir * len * 0.06, 0]} r={r * 0.92} c={c} amp={0.06} rough={0.92} />
        {[0.4, 0.68].map((f, i) => (
          <mesh key={i} position={pt(f)} rotation={[Math.PI / 2, 0, -dir * Math.atan2(lat, len)]}>
            <torusGeometry args={[r * 0.99, r * 0.15, 8, 28]} />
            <M c={band} o={0.5} r={0.95} />
          </mesh>
        ))}
        {tip && tipGeo && tipScale > 0.05 && (
          <mesh geometry={tipGeo}><M c={tip} r={0.92} /></mesh>
        )}
      </group>
    );
  };

const ThickChromatid: React.FC<{
  to: V3; len: number; col: string; band: string; r: number;
  tip?: string; tipScale?: number; s?: number; tilt?: number; bend?: number; topLat?: number; botLat?: number;
}> = ({ to, len, col, band, r, tip, tipScale, s = 1, tilt = 0, bend = 0, topLat = 0, botLat = 0 }) => (
  <Damp to={to} s={s} rot={[0, 0, tilt]} exact>
    <Arm len={len * 0.74} dir={1} c={col} band={band} r={r} bend={bend} lat={topLat} />
    <Arm len={len * 0.9} dir={-1} c={col} band={band} r={r} bend={-bend} lat={botLat} tip={tip} tipScale={tipScale} />
  </Damp>
);

const CentromereLocal: React.FC<{ to: V3; s?: number }> = ({ to, s = 1 }) => (
  <Damp to={to} s={s} exact>
    <OrgBall r={0.13} c="#e3cf8f" s={[1.15, 0.82, 0.9]} amp={0.05} rough={0.85} />
    {[-1, 1].map(sg => (
      <OrgBall key={sg} p={[sg * 0.145, 0, 0]} r={0.105} c="#7a5a34" s={[0.38, 1, 1]} amp={0.05} rough={0.8} />
    ))}
  </Damp>
);

const CentrosomeLocal: React.FC<{ to: V3; s?: number }> = ({ to, s = 1 }) => (
  <Damp to={to} s={s} exact>
    <OrgBall r={0.3} c="#e0b096" o={0.22} amp={0.08} rough={0.9} />
    <group position={[-0.09, 0.06, 0]} rotation={[0, 0, 0.5]}>
      <mesh><capsuleGeometry args={[0.085, 0.24, 12, 24]} /><M c="#c96a52" r={0.82} /></mesh>
      {[-0.11, 0, 0.11].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.086, 0.016, 8, 24]} /><M c="#8c4230" r={0.85} />
        </mesh>
      ))}
    </group>
    <group position={[0.15, -0.05, 0.07]} rotation={[Math.PI / 2, 0, 0.3]}>
      <mesh><capsuleGeometry args={[0.085, 0.24, 12, 24]} /><M c="#b85a44" r={0.82} /></mesh>
      {[-0.11, 0.11].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.086, 0.016, 8, 24]} /><M c="#7e3828" r={0.85} />
        </mesh>
      ))}
    </group>
    {Array.from({ length: 10 }).map((_, i) => {
      const a = (i / 10) * Math.PI * 2 + 0.3;
      return <Rod key={i} a={[Math.cos(a) * 0.14, Math.sin(a) * 0.14, (i % 2 ? 0.07 : -0.07)]} b={[Math.cos(a) * 0.44, Math.sin(a) * 0.44, (i % 2 ? 0.13 : -0.13)]} r={0.008} c="#d9b48f" o={0.5} />;
    })}
  </Damp>
);

const ChromatinLocal: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => {
  const loops = useMemo(() => [MAT, PAT, MAT2, PAT2].map((c, k) => ({
    c,
    pts: Array.from({ length: 36 }, (_, i) => {
      const tt = i / 35;
      const a = tt * Math.PI * (5 + k) + k * 1.7;
      const rr = 0.58 - Math.abs(tt - 0.5) * 0.52;
      return [Math.cos(a) * rr + (k % 2 ? 0.3 : -0.3), Math.sin(a * 1.3 + k) * 0.46 + (k < 2 ? 0.27 : -0.27), Math.sin(a) * rr * 0.75] as V3;
    }),
  })), []);
  return (
    <group position={p} scale={s}>
      {loops.map((l, i) => (
        <group key={i}>
          <Tube pts={l.pts} r={0.05} c={l.c} seg={110} o={0.96} />
          {l.pts.filter((_, j) => j % 5 === 2).map((q, j) => (
            <OrgBall key={j} p={q} r={0.068} c={l.c} amp={0.07} rough={0.9} />
          ))}
        </group>
      ))}
    </group>
  );
};

const MitoLocal: React.FC<{ p: V3; rot: number }> = ({ p, rot }) => (
  <group position={p} rotation={[0, 0, rot]}>
    <mesh rotation={[0, 0, Math.PI / 2]}>
      <capsuleGeometry args={[0.15, 0.3, 14, 28]} />
      <M c="#b07155" o={0.8} r={0.82} />
    </mesh>
    {[-0.2, 0, 0.2].map((x, i) => (
      <Tube key={i} pts={[[x, 0.13, 0.09], [x + 0.03, 0.02, 0.13], [x, -0.11, 0.1]]} r={0.026} c="#d99a76" seg={24} />
    ))}
  </group>
);

/** Màng tế bào cắt mở phía trước (lathe bỏ múi, vành mép cắt) */
const CutMembrane: React.FC<{ o: number; c?: string; rimC?: string }> = ({ o, c = '#a8a184', rimC = '#7a7355' }) => {
  const PHI0 = 0.55, PHILEN = Math.PI * 2 - 1.1;
  const { geo, rims } = useMemo(() => {
    const prof: [number, number][] = [];
    for (let i = 0; i <= 40; i++) {
      const v = -1 + (i / 40) * 2;
      prof.push([Math.max(0.02, 2.5 * Math.sqrt(Math.max(0.001, 1 - v * v))), v * 3.05]);
    }
    const g = new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), 72, PHI0, PHILEN);
    const rim = (phi: number): V3[] => prof.filter((_, i) => i % 3 === 0 || i === 40)
      .map(([r, y]) => [-y, r * Math.sin(phi), r * Math.cos(phi)] as V3);
    return { geo: g, rims: [rim(PHI0), rim(PHI0 + PHILEN)] };
  }, []);
  return (
    <group>
      <mesh geometry={geo} rotation={[0, 0, Math.PI / 2]}>
        <M c={c} o={o} r={0.55} side={THREE.DoubleSide} />
      </mesh>
      {rims.map((pts, i) => <Tube key={i} pts={pts} r={0.022} c={rimC} o={0.55} seg={64} />)}
    </group>
  );
};

/** Tế bào khối cầu thật: màng cắt mở + tế bào chất + ribosome + ti thể ven rìa */
const CellBody: React.FC<{ tint?: string }> = ({ tint = '#a8a184' }) => {
  const dots = useMemo(() => {
    const rnd = seeded(1717);
    return Array.from({ length: 44 }, () => {
      const a = rnd() * Math.PI * 2, rr = 1.65 + rnd() * 0.75;
      return [Math.cos(a) * rr * 1.1, Math.sin(a) * rr * 0.92, (rnd() - 0.5) * 1.6] as V3;
    });
  }, []);
  return (
    <group>
      <CutMembrane o={0.26} c={tint} />
      <OrgBall r={2.38} c="#ece0c4" o={0.06} s={[1.22, 1, 1]} amp={0.035} rough={0.9} />
      {dots.map((p, i) => <Ball key={i} p={p} r={0.032} c="#a8905a" o={0.72} seg={10} />)}
      {([[-2.0, 1.1, -0.5, 0.6], [2.05, -1.05, -0.4, -0.5], [-2.15, -0.9, 0.3, 1.1]] as [number, number, number, number][]).map(([x, y, z, rot], i) => (
        <MitoLocal key={i} p={[x, y, z]} rot={rot} />
      ))}
    </group>
  );
};

/** Nhân cắt mở 2 lớp màng + lỗ nhân */
const Nucleus: React.FC<{ to: V3; s: number }> = ({ to, s }) => {
  const pores = useMemo(() => {
    const out: { p: V3; q: THREE.Quaternion }[] = [];
    const N = 42;
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const rr = Math.sqrt(Math.max(0, 1 - y * y));
      const th = i * 2.39996;
      const n = new THREE.Vector3(Math.cos(th) * rr, y, Math.sin(th) * rr);
      if (n.z > 0.45 && n.x > -0.55) continue;
      out.push({ p: [n.x * 1.42, n.y * 1.42, n.z * 1.42], q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n) });
    }
    return out;
  }, []);
  const shell = (r: number, c: string, o: number) => {
    const prof: THREE.Vector2[] = [];
    for (let i = 0; i <= 30; i++) {
      const v = -1 + (i / 30) * 2;
      prof.push(new THREE.Vector2(Math.max(0.02, r * Math.sqrt(Math.max(0.001, 1 - v * v))), v * r));
    }
    return (
      <mesh geometry={new THREE.LatheGeometry(prof, 56, 0.55, Math.PI * 2 - 1.1)} rotation={[0, 0, Math.PI / 2]}>
        <M c={c} o={o} r={0.6} side={THREE.DoubleSide} />
      </mesh>
    );
  };
  return (
    <Damp to={to} s={s} exact>
      {shell(1.42, '#8d84b8', 0.34)}
      {shell(1.3, '#d8d2ec', 0.22)}
      {pores.map((q, i) => (
        <mesh key={i} position={q.p} quaternion={q.q} scale={[1, 1, 0.4]}>
          <sphereGeometry args={[0.062, 16, 12]} />
          <M c="#5d548a" r={0.8} />
        </mesh>
      ))}
    </Damp>
  );
};

/* Bảng keyframe tế bào theo mốc 0..7: 1 tế bào -> 2 (kì cuối I) -> 4 (kết quả) */
function cellKey(i: number): { pts: V3[]; sc: number[] } {
  const sx = i < 2 ? -1 : 1;
  const sd = i % 2 === 0 ? -1 : 1;
  const pts: V3[] = [
    [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0],
    [sx * 2.6, 0, 0], [sx * 2.6, 0, 0], [sx * 2.6, 0, 0],
    [sx * 2.6 + sd * 0.92, 0, 0],
  ];
  const sc = i === 0
    ? [0.94, 0.94, 0.94, 0.94, 0.58, 0.58, 0.58, 0.37]
    : i === 2
    ? [0, 0, 0, 0, 0.58, 0.58, 0.58, 0.37]
    : [0, 0, 0, 0, 0, 0, 0.15, 0.37];
  return { pts, sc };
}
/* Trung thể: 2 cặp trùng ở 2 cực (giảm phân I) -> tách vào 2 tế bào (giảm phân II) */
function centroKey(i: number): V3[] {
  const sx = i < 2 ? -1 : 1;
  const inner = i % 2 === 1;
  return [
    [sx * (inner ? 0.05 : 0.3), 1.62, 0.25],
    [sx * 2.55, 0, 0], [sx * 2.55, 0, 0], [sx * 2.55, 0, 0],
    [sx * 2.6, 0, 0],
    [sx * 2.6 + (inner ? -sx * 1.4 : sx * 1.4), 0, 0],
    [sx * 2.6 + (inner ? -sx * 1.4 : sx * 1.4), 0, 0],
    [sx * 2.6 + (i % 2 === 0 ? -0.92 : 0.92), 0, 0],
  ];
}

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const cells = [0, 1, 2, 3].map(i => {
    const k = cellKey(i);
    return { to: kfV3(t, k.pts), s: kf(t, k.sc) };
  });
  const spindleGrow = kf(t, [0, 0, 1, 1, 0, 1, 1, 0]);
  const spindleO = kf(t, [0, 0, 0.92, 0.92, 0, 0.92, 0.92, 0]);
  const tipScale = kf(t, [0, 1, 1, 1, 1, 1, 1, 1]); // đoạn trao đổi chéo hiện dần ở kì đầu I
  const homologS = kf(t, [0, 1, 0.7, 0, 0, 0, 0, 0]);
  const crossoverS = kf(t, [0, 1, 0, 0, 0, 0, 0, 0]);
  const chromatinCenterS = kf(t, [1.25, 0, 0, 0, 0, 0, 0, 0]);
  const chromatinSideS = kf(t, [0, 0, 0, 0, 0, 0, 0, 0.58]);

  const chr = (c: number, s: number) => {
    const keys = [0, 1, 2, 3, 4, 5, 6, 7].map(st => pos(st, c, s));
    const sd = s === 0 ? -1 : 1;
    return {
      to: kfV3(t, keys.map(q => q.to)),
      sc: kf(t, keys.map(q => q.sc)),
      tilt: kf(t, keys.map(q => q.tilt)),
      topLat: kf(t, keys.map(q => q.topLat)),
      botLat: kf(t, keys.map(q => q.botLat)),
      bend: kf(t, [0, 0, 0, SIDE[c] * 0.28, SIDE[c] * 0.28, 0, sd * 0.62, sd * 0.62]),
    };
  };
  const poleOf = (c: number, s: number): V3 => {
    const cx = SIDE[c] * 2.6;
    return kfV3(t, [
      [SIDE[c] * 2.55, 0, 0], [SIDE[c] * 2.55, 0, 0], [SIDE[c] * 2.55, 0, 0], [SIDE[c] * 2.55, 0, 0],
      [cx + (s === 0 ? -1.4 : 1.4), 0, 0], [cx + (s === 0 ? -1.4 : 1.4), 0, 0],
      [cx + (s === 0 ? -1.4 : 1.4), 0, 0], [cx + (s === 0 ? -1.4 : 1.4), 0, 0],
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
          <Damp key={i} to={c.to} s={kf(t, [0, 0, 0, 0, 0, 0, 0, 0.39])} exact>
            <OrgBall r={2.35} c="#9db98a" o={0.16} amp={0.03} rough={0.8} />
          </Damp>
        ))}
      </Part>

      <Part id="nucleus_env">
        {cells.map((c, i) => (
          <Nucleus
            key={i}
            to={c.to}
            s={i === 0 ? kf(t, [1, 0.04, 0, 0, 0, 0, 0, 0.39]) : kf(t, [0, 0, 0, 0, 0, 0, 0, 0.39])}
          />
        ))}
      </Part>

      <Part id="chromosome">
        {chromatinCenterS > 0.02 && <ChromatinLocal p={[0, 0, 0]} s={chromatinCenterS} />}
        {chromatinSideS > 0.02 && cells.map((c, i) => (
          <ChromatinLocal key={i} p={c.to} s={chromatinSideS} />
        ))}
        {CH.map((ch, c) =>
          [0, 1].map(sd => {
            const p = chr(c, sd);
            return (
              <ThickChromatid
                key={`${c}-${sd}`}
                to={p.to} len={ch.len} col={ch.col} band={ch.band} r={ch.r}
                tip={tipColor(c, sd)} tipScale={tipScale}
                s={p.sc} tilt={p.tilt} bend={p.bend} topLat={p.topLat} botLat={p.botLat}
              />
            );
          })
        )}
      </Part>
      <Part id="centromere">
        {CH.map((ch, c) =>
          [0, 1].map(sd => {
            const p = chr(c, sd);
            return <CentromereLocal key={`${c}-${sd}`} to={p.to} s={p.sc * kf(t, [0, 1, 1, 1, 0, 1, 1, 0])} />;
          })
        )}
      </Part>
      <Part id="centrosome">
        {[0, 1, 2, 3].map(i => (
          <CentrosomeLocal key={i} to={kfV3(t, centroKey(i))} s={kf(t, [1.12, 1.12, 1.12, 1.12, 0.5, 0.9, 0.9, 0])} />
        ))}
      </Part>

      {/* Quầng mờ ôm cặp tương đồng (kì đầu I / giữa I), không vòng icon */}
      <Part id="homolog">
        {homologS > 0.02 && [0, 1].map(pair => (
          <Damp key={pair} exact
            to={kfV3(t, [[0, pair === 0 ? 1.02 : -1.05, -0.15], [0, pair === 0 ? 1.02 : -1.05, -0.15], [0, pair === 0 ? 0.66 : -0.66, -0.15], [0, 0, -0.15], [0, 0, -0.15], [0, 0, -0.15], [0, 0, -0.15], [0, 0, -0.15]])}
            s={homologS}>
            <OrgBall r={1} c="#d9b45a" o={0.06} s={pair === 0 ? [0.82, 1.22, 0.52] : [0.74, 0.9, 0.48]} amp={0.04} rough={0.9} />
          </Damp>
        ))}
      </Part>

      {/* Nút chiasma tại điểm 2 chromatid trong bắt chéo qua nhau */}
      <Part id="crossover">
        {crossoverS > 0.02 && (
          <Damp exact to={[0, 0.59, 0.2]} s={crossoverS}>
            <OrgBall r={0.11} c="#c46a82" amp={0.06} rough={0.75} />
            <OrgBall r={0.17} c="#d98aa6" o={0.3} amp={0.08} rough={0.9} />
          </Damp>
        )}
      </Part>

      <Part id="spindle">
        {spindleO > 0.02 && CH.map((ch, c) =>
          [0, 1].map(s => {
            const pole = poleOf(c, s);
            const c0 = chr(c, s).to;
            const poleSide = t < 4 ? SIDE[c] : (s === 0 ? -1 : 1);
            const target: V3 = [c0[0] + poleSide * 0.16, c0[1], c0[2]];
            const end: V3 = [
              lerp(pole[0], target[0], spindleGrow),
              lerp(pole[1], target[1], spindleGrow),
              lerp(pole[2], target[2], spindleGrow),
            ];
            return [-0.07, 0.07].map(dy => (
              <Rod key={`${c}-${s}-${dy}`} a={[pole[0], dy * 0.5, dy]} b={[end[0], end[1] + dy * 0.45, end[2] + dy * 0.6]} r={0.009} c="#e2d3ac" o={spindleO * 0.8} />
            ));
          })
        )}
      </Part>

      <Tag show={t > 0.55 && t < 1.45} p={[0, -2.62, 0]} tone="rose">Đoạn đầu đổi màu = trao đổi chéo · exchanged segment</Tag>
      <Tag show={t > 1.55 && t < 2.45} p={[0, -2.35, 0]} tone="amber">Hai hàng · two rows</Tag>
      <Tag show={t > 4.55 && t < 5.45} p={[0, -2.1, 0]} tone="amber">Một hàng trong mỗi tế bào · one row</Tag>
      <Tag show={t > 6.55} p={[0, -1.65, 0]} tone="emerald">2n = 4 → 4 tế bào n = 2</Tag>

      <Label id="membrane" p={kfV3(t, [[3.55, 2.25, 0], [3.55, 2.25, 0], [3.55, 2.25, 0], [3.55, 2.25, 0], [4.4, 1.75, 0], [4.4, 1.75, 0], [4.4, 1.75, 0], [4.4, 1.75, 0]])} anchor={[cells[3].to[0] + 1.25, 1.1, 0.3]} onlySelected />
      <Label id="nucleus_env" p={kfV3(t, [[-0.55, 2.0, 0.4], [-0.55, 2.0, 0.4], [-0.55, 2.0, 0.4], [-0.55, 2.0, 0.4], [-0.55, 2.0, 0.4], [-0.55, 2.0, 0.4], [-0.55, 2.0, 0.4], [1.58, 1.3, 0]])} anchor={stage === 7 ? [1.58, 0.58, 0.2] : [-0.85, 1.25, 0.4]} onlySelected={stage !== 0 && stage !== 7} />
      <Label id="chromosome" p={kfV3(t, [[-2.7, -1.95, 0.4], [-3.15, -1.6, 0.4], [2.75, -1.95, 0.4], [2.75, -1.95, 0.4], [2.6, -1.95, 0.4], [2.6, -1.95, 0.4], [2.6, -1.95, 0.4], [1.68, -1.55, 0.4]])} anchor={chr(2, 0).to} />
      <Label id="homolog" p={[-3.15, kf(t, [1.95, 1.95, 1.6, 1.6, 1.6, 1.6, 1.6, 1.6]), 0.3]} anchor={[-0.58, 1.4, 0.2]} />
      <Label id="crossover" p={[3.2, 1.8, 0.3]} anchor={[0.05, 0.59, 0.22]} />
      <Label id="spindle" p={kfV3(t, [[2.35, 2.2, 0.3], [2.35, 2.2, 0.3], [2.35, 2.2, 0.3], [2.35, 2.2, 0.3], [3.65, 1.6, 0.3], [3.65, 1.6, 0.3], [3.65, 1.6, 0.3], [3.65, 1.6, 0.3]])} anchor={poleOf(1, 1)} onlySelected={stage === 1} />
      <Label id="gamete" p={[-3.52, -1.55, 0]} anchor={[-3.52, -0.82, 0.2]} />
      <Label id="centrosome" p={kfV3(t, [[3.5, 0.7, 0], [3.5, 0.7, 0], [3.5, 0.7, 0], [3.5, 0.7, 0], [4.4, 0.75, 0], [4.4, 0.75, 0], [4.4, 0.75, 0], [4.4, 0.75, 0]])} anchor={kfV3(t, centroKey(3))} onlySelected={stage === 1} />
      <Label id="centromere" p={kfV3(t, [[2.9, 1.2, 0.3], [3.05, -1.0, 0.3], [2.9, 1.2, 0.3], [2.9, 1.2, 0.3], [-2.6, 1.7, 0.3], [-2.6, 1.7, 0.3], [-2.6, 1.7, 0.3], [-2.6, 1.7, 0.3]])} anchor={chr(1, 1).to} onlySelected={stage !== 5} />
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
  camera: [1.5, 0.95, 11.0],
  theme: 'daylight',
  autoRotate: false,
  timeline: true,
  transitionSec: 4,
};
export default def;
