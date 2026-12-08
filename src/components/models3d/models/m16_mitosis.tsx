import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, M, Damp, Rod, Tag, Tube, Ball, organic, kf, kfV3, lerp } from '../engine';
import { MAT, PAT, MAT2, PAT2 } from './chromo';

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
 * Bài 16 – Nguyên phân (tinh chỉnh cụm 3): tế bào khối cầu màng bán trong
 * CẮT MỞ phía trước (mép cắt rõ), NST chữ X dày: 2 chromatid ống cong mờ
 * (roughness cao, vân băng ngang chìm, không bóng ruy băng nhựa) bắt chéo
 * tại tâm động có đĩa kinetochore 2 phía; thoi gồm bó sợi tâm động nối cực
 * tới đúng đĩa kinetochore + sợi cực cong mờ; trung thể 2 trung tử vuông
 * góc trong đám mây quanh trung tử; kì sau chromatid chữ V tâm động dẫn
 * đầu; eo thắt + vòng co thắt ôm đúng đáy eo; kì cuối dãn xoắn thành sợi
 * nhiễm sắc hạt nucleosome trong 2 nhân mới; kết quả 2 tế bào con.
 */

const CH = [
  { len: 0.68, col: MAT, band: '#7e2a22', r: 0.15 },
  { len: 0.68, col: PAT, band: '#213f78', r: 0.15 },
  { len: 0.5, col: MAT2, band: '#9c521f', r: 0.132 },
  { len: 0.5, col: PAT2, band: '#4c3670', r: 0.132 },
];
const INTER: V3[] = [[-0.42, 0.36, 0.12], [0.36, 0.3, -0.18], [-0.24, -0.42, 0.24], [0.42, -0.36, -0.12]];
const MY = [1.45, 0.5, -0.5, -1.45];

function chromatidPos(stage: number, k: number, s: number): { to: V3; sc: number; tilt: number } {
  const side = s === 0 ? -1 : 1;
  const b = INTER[k];
  switch (stage) {
    case 0: return { to: [b[0], b[1], b[2]], sc: 0, tilt: 0 };
    // kì đầu: 2 chromatid bắt chéo tại tâm động thành chữ X, cả NST xoay lệch nhau
    case 1: return { to: [b[0] * 1.7 + side * 0.04, b[1] * 1.85, b[2]], sc: 0.98, tilt: -side * 0.42 + (k - 1.5) * 0.16 };
    // kì giữa: chữ X rõ, tâm động ở mặt phẳng xích đạo, vai toả 4 hướng
    case 2: return { to: [side * 0.04, MY[k], k % 2 ? 0.26 : -0.26], sc: 1.04, tilt: -side * 0.54 };
    // kì sau: NST đơn về cực, tâm động dẫn đầu (bend làm vai quặp thành chữ V)
    case 3: return { to: [side * 1.65, MY[k] * 0.8, 0], sc: 1, tilt: 0 };
    case 4: return { to: [side * 2.15, MY[k] * 0.46, 0], sc: 0, tilt: 0 };
    default: return { to: [side * 2.65, 0, 0], sc: 0, tilt: 0 };
  }
}

const POLES: Record<number, [V3, V3]> = {
  0: [[0.02, 1.58, 0.25], [0.4, 1.58, 0.25]],
  1: [[-2.2, 0.22, 0], [2.2, 0.22, 0]],
  2: [[-2.62, 0, 0], [2.62, 0, 0]],
  3: [[-2.62, 0, 0], [2.62, 0, 0]],
  4: [[-2.95, 0, 0], [2.95, 0, 0]],
  5: [[-3.25, 0, 0], [3.25, 0, 0]],
};

function seeded(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

/** Khối cầu hữu cơ mờ (vân grain của engine, roughness cao – không bóng nhựa) */
const OrgBall: React.FC<{ p?: V3; r?: number; c: string; o?: number; s?: V3; amp?: number; rough?: number }> =
  ({ p = [0, 0, 0], r = 0.4, c, o, s, amp = 0.03, rough }) => {
    const geo = useMemo(() => organic(new THREE.SphereGeometry(r, 36, 26), amp * r, 2.2), [r, amp]);
    return (
      <mesh position={p} scale={s} geometry={geo}>
        <M c={c} o={o} r={rough ?? 0.86} side={o !== undefined && o < 0.9 ? THREE.DoubleSide : undefined} />
      </mesh>
    );
  };

/** Một cánh tay chromatid: ống cong dày mờ + đầu tròn + vân băng ngang chìm */
const Arm: React.FC<{ len: number; dir: 1 | -1; c: string; band: string; r: number; bend?: number }> =
  ({ len, dir, c, band, r, bend = 0 }) => {
    const pt = (f: number): V3 => [Math.sin(f * 2.1) * 0.035, dir * len * f, Math.sin(f * 1.6 + dir) * 0.025];
    const geo = useMemo(() => {
      const curve = new THREE.CatmullRomCurve3([0, 0.3, 0.62, 1].map(f => new THREE.Vector3(...pt(f))));
      return new THREE.TubeGeometry(curve, 36, r, 16, false);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [len, dir, r]);
    return (
      <group rotation={[0, 0, bend]}>
        <mesh geometry={geo}><M c={c} r={0.92} /></mesh>
        <OrgBall p={pt(1)} r={r * 0.98} c={c} amp={0.06} rough={0.92} />
        <OrgBall p={[0, dir * len * 0.06, 0]} r={r * 0.92} c={c} amp={0.06} rough={0.92} />
        {[0.4, 0.68].map((f, i) => (
          <mesh key={i} position={pt(f)} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[r * 0.99, r * 0.15, 8, 28]} />
            <M c={band} o={0.5} r={0.95} />
          </mesh>
        ))}
      </group>
    );
  };

/** Một chromatid: vai ngắn + vai dài thắt ở tâm động, bend quặp vai thành chữ V */
const ThickChromatid: React.FC<{ to: V3; len: number; col: string; band: string; r: number; s?: number; tilt?: number; bend?: number }> =
  ({ to, len, col, band, r, s = 1, tilt = 0, bend = 0 }) => (
    <Damp to={to} s={s} rot={[0, 0, tilt]} exact>
      <Arm len={len * 0.74} dir={1} c={col} band={band} r={r} bend={bend} />
      <Arm len={len * 0.9} dir={-1} c={col} band={band} r={r} bend={-bend} />
    </Damp>
  );

/** Tâm động thắt + 2 đĩa kinetochore hướng về 2 cực (nơi sợi thoi đính) */
const CentromereLocal: React.FC<{ to: V3; s?: number }> = ({ to, s = 1 }) => (
  <Damp to={to} s={s} exact>
    <OrgBall r={0.13} c="#e3cf8f" s={[1.15, 0.82, 0.9]} amp={0.05} rough={0.85} />
    {[-1, 1].map(sg => (
      <OrgBall key={sg} p={[sg * 0.145, 0, 0]} r={0.105} c="#7a5a34" s={[0.38, 1, 1]} amp={0.05} rough={0.8} />
    ))}
  </Damp>
);

/** Trung thể: 2 trung tử vuông góc trong đám mây quanh trung tử + tia sao ngắn */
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

/** Sợi nhiễm sắc dãn xoắn: vòng ống dày mờ + hạt nucleosome dọc sợi */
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

/** Ti thể nhỏ ven rìa: màng ngoài mờ + mào gấp chữ U bên trong */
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

/** Nội dung tế bào chất: ribosome + ti thể + lưới nội chất quanh nhân (mờ dần khi phân bào) */
const CellContents: React.FC<{ erS: number }> = ({ erS }) => {
  const dots = useMemo(() => {
    const rnd = seeded(1616);
    return Array.from({ length: 52 }, () => {
      const a = rnd() * Math.PI * 2, rr = 1.6 + rnd() * 0.8;
      return [Math.cos(a) * rr * 1.12, Math.sin(a) * rr * 0.92, (rnd() - 0.5) * 1.6] as V3;
    });
  }, []);
  const erArc = (r0: number, a0: number, a1: number): V3[] =>
    Array.from({ length: 14 }, (_, i) => {
      const a = a0 + ((a1 - a0) * i) / 13;
      return [Math.cos(a) * r0 * 1.08, Math.sin(a) * r0, -0.35] as V3;
    });
  return (
    <group>
      <OrgBall r={2.38} c="#e8dfc8" o={0.06} s={[1.22, 1, 1]} amp={0.035} rough={0.9} />
      {dots.map((p, i) => <Ball key={i} p={p} r={0.028} c="#a8905a" o={0.55} seg={10} />)}
      {([[-1.95, 1.15, -0.7, 0.6], [2.0, -1.1, -0.65, -0.5], [-2.1, -0.95, -0.55, 1.1], [2.05, 1.05, -0.6, 0.2]] as [number, number, number, number][]).map(([x, y, z, rot], i) => (
        <MitoLocal key={i} p={[x, y, z]} rot={rot} />
      ))}
      {erS > 0.02 && (
        <group scale={erS}>
          <group scale={[1, 1, 0.45]}>
            <Tube pts={erArc(1.68, 0.5, 2.5)} r={0.085} c="#c9a86a" o={0.45} seg={48} />
            <Tube pts={erArc(1.82, 3.4, 5.6)} r={0.085} c="#c9a86a" o={0.45} seg={48} />
          </group>
        </group>
      )}
    </group>
  );
};

/** Màng cắt mở: lathe bỏ một múi phía trước, mép cắt có vành rõ.
 *  depth = độ thắt eo, halfLen = nửa chiều dài trục x. */
const CutMembrane: React.FC<{ depth: number; halfLen: number; o: number; c?: string; rimC?: string }> =
  ({ depth, halfLen, o, c = '#7fa8a0', rimC = '#4f7a70' }) => {
    const PHI0 = 0.55, PHILEN = Math.PI * 2 - 1.1;
    const { geo, rims } = useMemo(() => {
      const prof: [number, number][] = [];
      for (let i = 0; i <= 44; i++) {
        const v = -1 + (i / 44) * 2;
        const r = 2.5 * Math.sqrt(Math.max(0.001, 1 - v * v)) * (1 - depth * Math.exp(-(v * v) / 0.055));
        prof.push([Math.max(0.02, r), v * halfLen]);
      }
      const g = new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), 72, PHI0, PHILEN);
      const rim = (phi: number): V3[] => prof.filter((_, i) => i % 3 === 0 || i === 44)
        .map(([r, y]) => [-y, r * Math.sin(phi), r * Math.cos(phi)] as V3);
      return { geo: g, rims: [rim(PHI0), rim(PHI0 + PHILEN)] };
    }, [depth, halfLen]);
    if (o < 0.01) return null;
    return (
      <group>
        <mesh geometry={geo} rotation={[0, 0, Math.PI / 2]}>
          <M c={c} o={o} r={0.55} side={THREE.DoubleSide} />
        </mesh>
        {rims.map((pts, i) => <Tube key={i} pts={pts} r={0.022} c={rimC} o={Math.min(0.65, o + 0.3)} seg={64} />)}
      </group>
    );
  };

/** Nhân cắt mở: 2 lớp màng lathe bỏ múi trước + lỗ nhân trên mặt còn lại */
const Nucleus: React.FC<{ to: V3; s: number }> = ({ to, s }) => {
  const pores = useMemo(() => {
    const out: { p: V3; q: THREE.Quaternion }[] = [];
    const N = 42;
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const rr = Math.sqrt(Math.max(0, 1 - y * y));
      const th = i * 2.39996;
      const n = new THREE.Vector3(Math.cos(th) * rr, y, Math.sin(th) * rr);
      if (n.z > 0.45 && n.x > -0.55) continue; // chừa múi cắt phía trước
      out.push({
        p: [n.x * 1.42, n.y * 1.42, n.z * 1.42],
        q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n),
      });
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

/* Bảng keyframe theo mốc 0..5 – mọi cấu trúc nội suy từ các bảng này theo t */
const CELL_X = [0, 0, 0, 0.5, 1.3, 2.65];
const CELL_S = [1, 1, 1, 0.96, 0.86, 0.63];
const NUC_X = [0, 0, 0, 0, 2.15, 2.65];
const NUC_S = [1, 0.72, 0, 0, 0.58, 0.58];
const POLE_L: V3[] = [POLES[0][0], POLES[1][0], POLES[2][0], POLES[3][0], POLES[4][0], POLES[5][0]];
const POLE_R: V3[] = [POLES[0][1], POLES[1][1], POLES[2][1], POLES[3][1], POLES[4][1], POLES[5][1]];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const cellX = kf(t, CELL_X);
  const cellS = kf(t, CELL_S);
  const nucX = kf(t, NUC_X);
  const poles: [V3, V3] = [kfV3(t, POLE_L), kfV3(t, POLE_R)];
  const pinchDepth = kf(t, [0, 0, 0, 0.18, 0.86, 0.97]);
  const pinchLen = kf(t, [3.05, 3.05, 3.1, 3.4, 3.55, 3.55]);
  const pinchO = kf(t, [0.27, 0.27, 0.27, 0.27, 0.27, 0]);
  const daughterS = kf(t, [0, 0, 0, 0, 0.25, 1]);
  const furrowO = kf(t, [0, 0, 0, 0.3, 1, 0]);
  const furrowR = 2.5 * (1 - pinchDepth) + 0.05;
  const spindleGrow = kf(t, [0, 0.35, 1, 1, 0, 0]);
  const spindleO = kf(t, [0, 0.5, 0.92, 0.92, 0, 0]);
  const chromatinCenterS = kf(t, [1.25, 0, 0, 0, 0, 0]);
  const chromatinSideS = kf(t, [0, 0, 0, 0, 0.78, 0.78]);
  const chromatinSideX = kf(t, [0, 0, 0, 1.85, 2.15, 2.65]);
  const erS = kf(t, [1, 0.35, 0, 0, 0.5, 0.7]);

  const chr = (k: number, s: number) => {
    const keys = [0, 1, 2, 3, 4, 5].map(st => chromatidPos(st, k, s));
    const side = s === 0 ? -1 : 1;
    return {
      to: kfV3(t, keys.map(q => q.to)),
      sc: kf(t, keys.map(q => q.sc)),
      tilt: kf(t, keys.map(q => q.tilt)),
      bend: kf(t, [0, 0, 0, side * 0.75, side * 0.75, 0]),
    };
  };

  return (
    <group>
      <Part id="membrane">
        <CutMembrane depth={pinchDepth} halfLen={pinchLen} o={pinchO} />
        {[0, 1].map(i => {
          const side = i === 0 ? -1 : 1;
          return (
            <Damp key={i} to={[side * cellX, 0, 0]} s={i === 0 ? cellS : kf(t, [0, 0, 0, 0.55, 0.86, 0.63])} exact>
              <CellContents erS={erS} />
              {daughterS > 0.02 && (
                <group scale={daughterS}>
                  <CutMembrane depth={0} halfLen={3.05} o={0.27} />
                </group>
              )}
            </Damp>
          );
        })}
      </Part>
      <Part id="furrow">
        {furrowO > 0.02 && (
          <group>
            <mesh rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[furrowR, 0.07, 16, 72]} />
              <M c="#c46a82" o={furrowO} e={0.18} r={0.7} />
            </mesh>
            {Array.from({ length: 14 }).map((_, i) => {
              const a = (i / 14) * Math.PI * 2;
              return <Rod key={i} a={[0, Math.cos(a) * furrowR, Math.sin(a) * furrowR]} b={[0.16, Math.cos(a + 0.22) * furrowR, Math.sin(a + 0.22) * furrowR]} r={0.02} c="#a84e68" o={furrowO * 0.85} />;
            })}
          </group>
        )}
      </Part>

      <Part id="nucleus_env">
        {[0, 1].map(i => <Nucleus key={i} to={[(i === 0 ? -1 : 1) * nucX, 0, 0]} s={i === 0 ? kf(t, NUC_S) : kf(t, [0, 0, 0, 0, 0.58, 0.58])} />)}
      </Part>
      <Part id="nucleolus">
        {[0, 1].map(i => (
          <Damp key={i} to={[(i === 0 ? -1 : 1) * nucX + 0.28, 0.48, 0.42]} s={i === 0 ? kf(t, [1, 0, 0, 0, 0.62, 0.62]) : kf(t, [0, 0, 0, 0, 0.62, 0.62])} exact>
            <OrgBall r={0.27} c="#5d548a" amp={0.07} rough={0.9} />
          </Damp>
        ))}
      </Part>

      <Part id="chromosome">
        {chromatinCenterS > 0.02 && <ChromatinLocal p={[0, 0, 0]} s={chromatinCenterS} />}
        {chromatinSideS > 0.02 && [-1, 1].map(side => (
          <ChromatinLocal key={side} p={[side * chromatinSideX, 0, 0]} s={chromatinSideS} />
        ))}
        {CH.map((c, k) =>
          [0, 1].map(sd => {
            const p = chr(k, sd);
            return <ThickChromatid key={`${k}-${sd}`} to={p.to} len={c.len} col={c.col} band={c.band} r={c.r} s={p.sc} tilt={p.tilt} bend={p.bend} />;
          })
        )}
      </Part>
      <Part id="centromere">
        {CH.map((_, k) =>
          [0, 1].map(s => {
            const p = chr(k, s);
            return <CentromereLocal key={`${k}-${s}`} to={p.to} s={p.sc} />;
          })
        )}
      </Part>

      <Part id="spindle">
        {spindleO > 0.02 && CH.map((_, k) =>
          [0, 1].map(s => {
            const side = s === 0 ? -1 : 1;
            const pole = poles[s];
            const c0 = chr(k, s).to;
            const target: V3 = [c0[0] + side * 0.16, c0[1], c0[2]];
            const end: V3 = [
              lerp(pole[0], target[0], spindleGrow),
              lerp(pole[1], target[1], spindleGrow),
              lerp(pole[2], target[2], spindleGrow),
            ];
            return [-0.07, 0.07].map(dy => (
              <Rod key={`${k}-${s}-${dy}`} a={[pole[0], pole[1] + dy * 0.5, pole[2] + dy]} b={[end[0], end[1] + dy * 0.45, end[2] + dy * 0.6]} r={0.009} c="#e2d3ac" o={spindleO * 0.8} />
            ));
          })
        )}
        {spindleO > 0.02 && [-1.45, 1.45].map((y, i) => (
          <Tube
            key={`p${i}`}
            pts={[poles[0], [poles[0][0] * 0.45, y * 1.05, y * 0.32], [0, y * 1.1, y * 0.36], [poles[1][0] * 0.45, y * 1.05, y * 0.32], poles[1]]}
            r={0.008} c="#cbb98f" o={spindleO * 0.2} seg={48}
          />
        ))}
      </Part>

      <Part id="centrosome">
        {[0, 1].map(i => <CentrosomeLocal key={i} to={poles[i]} s={kf(t, [0.95, 1.15, 1.15, 1.15, 1.15, 1.15])} />)}
      </Part>

      <Tag show={t > 1.55 && t < 2.45} p={[0, -2.78, 0]} tone="amber">Mặt phẳng xích đạo · equator</Tag>

      <Label id="membrane" p={kfV3(t, [[3.6, 2.3, 0], [3.6, 2.3, 0], [3.6, 2.3, 0], [3.6, 2.3, 0], [3.2, 2.3, 0], [4.35, 2.0, 0]])} anchor={[cellX + 2.45, 1.6, 0.4]} onlySelected />
      <Label id="nucleus_env" p={[-nucX - 0.5, 2.0, 0.4]} anchor={[-nucX - 0.8, 1.2, 0.4]} onlySelected={stage !== 0} />
      <Label id="nucleolus" p={[-nucX + 1.25, 1.1, 0.5]} anchor={[-nucX + 0.3, 0.5, 0.45]} onlySelected />
      <Label id="chromosome" p={kfV3(t, [[-2.5, -1.95, 0.4], [-2.6, -1.95, 0.4], [-2.75, 2.05, 0.4], [-2.95, 2.05, 0.4], [-3.2, -1.95, 0.4], [-3.4, -1.95, 0.4]])} anchor={chr(0, 0).to} />
      <Label id="centromere" p={[2.55, -0.95, 0.3]} anchor={chr(1, 1).to} onlySelected={stage !== 2} />
      <Label id="spindle" p={[2.2, 2.1, 0.4]} anchor={[lerp(poles[1][0], chr(0, 1).to[0], 0.5), lerp(poles[1][1], chr(0, 1).to[1], 0.5), 0.1]} onlySelected={stage === 1 || stage >= 4} />
      <Label id="centrosome" p={[poles[1][0] + 0.3, poles[1][1] + 0.82, 0]} anchor={poles[1]} onlySelected={stage >= 4} />
      <Label id="furrow" p={[0, 2.2, 0.4]} anchor={[0, furrowR, 0.25]} />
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
  camera: [1.6, 1.0, 10.4],
  theme: 'daylight',
  autoRotate: false,
  timeline: true,
  transitionSec: 4,
};
export default def;
