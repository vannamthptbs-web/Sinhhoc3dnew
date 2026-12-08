import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, M, Ball, Rod, Damp, Flow, Tag, Ring, Arrow, Spin, Tube, organic, kf, kfV3, stageWeight } from '../engine';

type V3 = [number, number, number];

const parts: ModelDef['parts'] = [
  { id: 'glycolysis', nameVi: 'Đường phân', nameEn: 'Glycolysis', ipa: '/ɡlaɪˈkɒləsɪs/', color: '#fbbf24', stages: [0], descVi: 'Diễn ra ở tế bào chất, không cần O₂: 1 glucose (6C) → 2 pyruvate (3C) + 2 NADH + 2 ATP.', descEn: 'In the cytoplasm without O₂: one glucose → two pyruvate + 2 NADH + 2 ATP.' },
  { id: 'mito_outer', nameVi: 'Màng ngoài ti thể', nameEn: 'Outer mitochondrial membrane', ipa: '/ˈaʊtə ˌmaɪtəˈkɒndriəl ˈmembreɪn/', color: '#fca5a5', stages: [0, 2], descVi: 'Màng ngoài trơn nhẵn; ti thể có màng kép.', descEn: 'The smooth outer membrane; mitochondria have a double membrane.' },
  { id: 'cristae', nameVi: 'Màng trong – mào (cristae)', nameEn: 'Inner membrane – cristae', ipa: '/ˈkrɪstiː/', color: '#ef4444', stages: [0, 2], descVi: 'Màng trong gấp nếp tạo mào, chứa phức hệ enzyme tổng hợp ATP; nơi diễn ra chuỗi truyền electron – giai đoạn tạo nhiều ATP nhất.', descEn: 'The folded inner membrane holds ATP-making enzymes; the electron transport chain makes the most ATP here.' },
  { id: 'matrix', nameVi: 'Chất nền ti thể', nameEn: 'Mitochondrial matrix', ipa: '/ˈmeɪtrɪks/', color: '#fdba74', stages: [0], descVi: 'Chứa nhiều enzyme hô hấp, DNA và ribosome. Pyruvate → acetyl-CoA đi vào chu trình Krebs, giải phóng CO₂, NADH, FADH₂, ATP.', descEn: 'Contains respiratory enzymes, DNA and ribosomes; pyruvate becomes acetyl-CoA and enters the Krebs cycle.' },
  { id: 'krebs', nameVi: 'Chu trình Krebs', nameEn: 'Krebs cycle', ipa: '/ˈkrebz ˌsaɪkl/', color: '#f97316', stages: [0], descVi: 'Mỗi pyruvate đi vào chu trình giải phóng 2 CO₂, 3 NADH, 1 FADH₂ và 1 ATP.', descEn: 'Each pyruvate releases 2 CO₂, 3 NADH, 1 FADH₂ and 1 ATP in the cycle.' },
  { id: 'chloro_env', nameVi: 'Màng kép lục lạp', nameEn: 'Chloroplast envelope', ipa: '/ˈklɒrəplɑːst ˈenvələʊp/', color: '#86efac', stages: [1, 2], descVi: 'Lục lạp có hai lớp màng; màng trong không gấp khúc.', descEn: 'The chloroplast has two membranes; the inner one is not folded.' },
  { id: 'granum', nameVi: 'Granum (chồng thylakoid)', nameEn: 'Granum (thylakoid stack)', ipa: '/ˈɡreɪnəm/', color: '#15803d', stages: [1, 2], descVi: 'Các túi dẹp thylakoid chứa diệp lục xếp chồng thành granum. Pha sáng diễn ra ở màng thylakoid: tạo ATP, NADPH và giải phóng O₂ từ quang phân li nước.', descEn: 'Stacks of thylakoids with chlorophyll; the light reactions make ATP and NADPH and release O₂ here.' },
  { id: 'stroma', nameVi: 'Chất nền (stroma)', nameEn: 'Stroma', ipa: '/ˈstrəʊmə/', color: '#bbf7d0', stages: [1], descVi: 'Chứa enzyme cố định CO₂, DNA vòng và ribosome; nơi diễn ra pha tối (chu trình Calvin).', descEn: 'Contains CO₂-fixing enzymes, DNA and ribosomes; the Calvin cycle happens here.' },
  { id: 'calvin', nameVi: 'Chu trình Calvin (pha tối)', nameEn: 'Calvin cycle', ipa: '/ˈkælvɪn ˌsaɪkl/', color: '#22c55e', stages: [1], descVi: '3 CO₂ được năng lượng ATP, NADPH chuyển thành 1 G3P; 2 G3P tạo 1 glucose.', descEn: 'ATP and NADPH turn 3 CO₂ into one G3P; two G3P make one glucose.' },
  { id: 'light', nameVi: 'Ánh sáng', nameEn: 'Light', ipa: '/laɪt/', color: '#fde047', stages: [1, 2], descVi: 'Photon ánh sáng đập vào diệp lục làm electron cao năng bật ra, chuyển qua chuỗi truyền electron.', descEn: 'Photons excite chlorophyll electrons, which pass along an electron transport chain.' },
  { id: 'glucose_flow', nameVi: 'Glucose + O₂', nameEn: 'Glucose + O₂', ipa: '/ˈɡluːkəʊs/', color: '#facc15', stages: [2], descVi: 'Sản phẩm quang hợp (glucose, O₂) là nguyên liệu cho hô hấp tế bào ở ti thể.', descEn: 'Products of photosynthesis (glucose, O₂) are raw materials for respiration.' },
  { id: 'co2_flow', nameVi: 'CO₂ + H₂O', nameEn: 'CO₂ + H₂O', ipa: '/ˌsiː əʊ ˈtuː/', color: '#94a3b8', stages: [2], descVi: 'Sản phẩm hô hấp (CO₂, H₂O) lại là nguyên liệu cho quang hợp → hai quá trình liên hệ mật thiết.', descEn: 'Products of respiration (CO₂, H₂O) are raw materials for photosynthesis.' },
];

/**
 * Bài 14 – pilot v4 cụm C: ti thể hạt đậu LỚN cắt mở mặt trước, mào là PHIẾN
 * GẤP liền với màng trong (không gai răng đối xứng), viền mặt cắt thấy độ dày
 * màng kép; lục lạp thấu kính cắt mở, grana chồng đĩa thylakoid nối bằng ống
 * stroma lamellae, hạt tinh bột + plastoglobuli. Hạt phân tử O₂/CO₂/ATP chảy
 * đúng chiều, phương trình rõ không sát mép. Theme daylight, màu trầm.
 */
function seeded(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

const OrgBall: React.FC<{ p?: V3; r?: number; c: string; o?: number; s?: V3; rot?: V3; amp?: number; rough?: number }> =
  ({ p = [0, 0, 0], r = 0.4, c, o, s, rot, amp = 0.03, rough }) => {
    const geo = useMemo(() => organic(new THREE.SphereGeometry(r, 36, 26), amp * r, 2.6), [r, amp]);
    return (
      <mesh position={p} scale={s} rotation={rot} geometry={geo}>
        <M c={c} o={o} r={rough ?? 0.84} side={o !== undefined && o < 0.9 ? THREE.DoubleSide : undefined} />
      </mesh>
    );
  };

const Instanced: React.FC<{ items: { p: V3; s?: number }[]; r: number; c: string; o?: number }> =
  ({ items, r, c, o }) => {
    const ref = useRef<THREE.InstancedMesh>(null);
    React.useEffect(() => {
      const mesh = ref.current;
      if (!mesh) return;
      const m = new THREE.Matrix4();
      items.forEach((it, i) => {
        const sc = it.s ?? 1;
        m.makeScale(sc, sc, sc).setPosition(...it.p);
        mesh.setMatrixAt(i, m);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }, [items]);
    return (
      <instancedMesh ref={ref} args={[undefined, undefined, items.length]} frustumCulled={false}>
        <sphereGeometry args={[r, 14, 10]} />
        <M c={c} o={o} r={0.65} />
      </instancedMesh>
    );
  };

/**
 * Vỏ bào quan cắt mở wedge hướng camera: lathe biên dạng bầu dục, hai mép cắt
 * có ống viền thấy độ dày màng. Trục dài nằm ngang (X).
 */
const CutShell: React.FC<{ len?: number; rad?: number; c: string; o?: number; wedge?: number; rimC?: string }> =
  ({ len = 2.3, rad = 1.05, c, o = 0.42, wedge = 1.9, rimC }) => {
    const geo = useMemo(() => {
      const pts: THREE.Vector2[] = [];
      for (let i = 0; i <= 44; i++) {
        const u = -1 + (i / 44) * 2;
        const r = rad * Math.sqrt(Math.max(0.0004, 1 - u * u)) * (1 + 0.03 * Math.sin(u * 3));
        pts.push(new THREE.Vector2(Math.max(0.02, r), u * len));
      }
      return organic(new THREE.LatheGeometry(pts, 72, wedge / 2, Math.PI * 2 - wedge), 0.012, 2.4);
    }, [len, rad, wedge]);
    const rims = useMemo(() => [wedge / 2, -wedge / 2].map(phi =>
      Array.from({ length: 25 }, (_, i) => {
        const u = -0.985 + (i / 24) * 1.97;
        const r = rad * Math.sqrt(Math.max(0.0004, 1 - u * u));
        return [r * Math.sin(phi), u * len, r * Math.cos(phi)] as V3;
      })), [len, rad, wedge]);
    return (
      <group rotation={[0, 0, Math.PI / 2]}>
        <mesh geometry={geo} raycast={() => null}>
          <M c={c} o={o} r={0.5} side={THREE.DoubleSide} />
        </mesh>
        {rims.map((pts, i) => (
          <Tube key={i} pts={pts} r={0.042} c={rimC ?? c} seg={72} />
        ))}
      </group>
    );
  };

/** Cụm phân tử nhỏ: O₂ xanh, CO₂ đỏ–xám–đỏ, ATP vàng */
const Mol: React.FC<{ kind: 'o2' | 'co2' | 'atp' | 'h2o'; p?: V3; s?: number }> =
  ({ kind, p = [0, 0, 0], s = 1 }) => (
    <group position={p} scale={s}>
      {kind === 'o2' && (<>
        <Ball p={[-0.09, 0, 0]} r={0.09} c="#5d84a8" />
        <Ball p={[0.09, 0.03, 0]} r={0.09} c="#7fa8c4" />
      </>)}
      {kind === 'co2' && (<>
        <Ball p={[-0.15, 0.05, 0]} r={0.085} c="#b23a2e" />
        <Ball r={0.095} c="#5b6670" />
        <Ball p={[0.15, -0.05, 0]} r={0.085} c="#c25e4a" />
      </>)}
      {kind === 'atp' && (<>
        <Ball r={0.1} c="#d9a83c" />
        <Ball p={[0.16, 0.06, 0]} r={0.075} c="#e8c25c" />
        <Ball p={[-0.14, 0.08, 0.04]} r={0.07} c="#c47a3a" />
      </>)}
      {kind === 'h2o' && (<>
        <Ball r={0.09} c="#b23a2e" />
        <Ball p={[-0.11, 0.08, 0]} r={0.055} c="#f4f1e8" />
        <Ball p={[0.11, 0.08, 0]} r={0.055} c="#f4f1e8" />
      </>)}
    </group>
  );

/** Mào ti thể: phiến màng trong GẤP chữ U liền màng trong, không phải đĩa rời.
 *  Ống dẹt theo chiều sâu tạo mặt phiến; vành trước/sau thấy mép màng. */
const CristaFold: React.FC<{ x: number; c: string; flip?: boolean }> = ({ x, c, flip }) => {
  const h = 0.94 * Math.sqrt(Math.max(0.28, 1 - (x / 2.3) ** 2));
  const sg = flip ? -1 : 1;
  const pts: V3[] = [
    [x - 0.16, sg * h, 0], [x - 0.17, sg * h * 0.55, 0], [x - 0.16, sg * h * 0.1, 0],
    [x - 0.15, -sg * h * 0.42, 0], [x - 0.08, -sg * h * 0.72, 0], [x, -sg * h * 0.8, 0],
    [x + 0.08, -sg * h * 0.72, 0], [x + 0.15, -sg * h * 0.42, 0], [x + 0.16, sg * h * 0.1, 0],
    [x + 0.17, sg * h * 0.55, 0], [x + 0.16, sg * h, 0],
  ];
  return (
    <group>
      <group scale={[1, 1, 3.0]}>
        <Tube pts={pts} r={0.125} c={c} seg={90} />
      </group>
      <Tube pts={pts.map(q => [q[0], q[1], 0.38] as V3)} r={0.034} c="#a34e1f" seg={90} />
      <Tube pts={pts.map(q => [q[0], q[1], -0.38] as V3)} r={0.03} c="#a34e1f" seg={90} />
    </group>
  );
};

const Mito: React.FC<{ w: number }> = ({ w }) => {
  const plates = useMemo(() => Array.from({ length: 6 }, (_, i) => ({
    x: -1.55 + i * 0.62,
    y: i % 2 ? -0.16 : 0.16,
    tilt: (i % 2 ? -1 : 1) * 0.14,
    c: ['#d98a4a', '#c97a3e', '#e09a55'][i % 3],
  })), []);
  const synthase = useMemo(() => {
    const rnd = seeded(2024);
    const items: { p: V3; s: number }[] = [];
    plates.forEach(pl => {
      for (let i = 0; i < 9; i++) {
        items.push({
          p: [pl.x + (rnd() > 0.5 ? 0.16 : -0.16) + (rnd() - 0.5) * 0.08,
              (rnd() - 0.5) * 1.25, 0.42 + rnd() * 0.05],
          s: 0.7 + rnd() * 0.7,
        });
      }
    });
    return items;
  }, [plates]);
  const granules = useMemo(() => {
    const rnd = seeded(555);
    return Array.from({ length: 52 }, () => {
      const x = (rnd() - 0.5) * 3.6;
      const maxR = 0.82 * Math.sqrt(Math.max(0.05, 1 - (x / 2.3) ** 2));
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * maxR;
      return { p: [x, Math.cos(a) * rr, Math.abs(Math.sin(a) * rr) * 0.8] as V3, s: 0.6 + rnd() * 0.9 };
    });
  }, []);
  return (
    <group>
      <Part id="mito_outer">
        <CutShell len={2.32} rad={1.06} c="#c97a3e" o={0.34} wedge={1.95} rimC="#a34e1f" />
      </Part>
      <Part id="cristae">
        {/* màng trong lót sát màng ngoài, mép cắt rộng hơn */}
        <CutShell len={2.22} rad={0.97} c="#b85a24" o={0.27} wedge={2.35} rimC="#8c4218" />
        {/* mào: phiến màng trong gấp chữ U, luân phiên hướng gấp, liền màng trong ở hai đầu */}
        {plates.map((pl, i) => (
          <CristaFold key={i} x={pl.x} c={pl.c} flip={i % 2 === 1} />
        ))}
        <Instanced items={synthase} r={0.032} c="#e8d5a8" />
      </Part>
      {w > 0.02 && (
        <Part id="matrix">
        <Damp exact s={w}>
          <mesh scale={[2.15, 0.94, 0.94]} raycast={() => null}>
            <sphereGeometry args={[1, 40, 28]} />
            <M c="#f0c9a0" o={0.13} r={0.5} />
          </mesh>
          <Instanced items={granules} r={0.036} c="#dfb98a" o={0.8} />
          {/* DNA ti thể dạng vòng */}
          <group position={[-1.78, 0.42, 0.42]} rotation={[0.5, 0.4, 0]}>
            <Ring R={0.2} r={0.032} c="#7fa8c4" />
            <Ring R={0.2} r={0.02} c="#c98a9b" rot={[0, 0, 0.5]} arc={Math.PI * 1.4} />
          </group>
        </Damp>
        </Part>
      )}
      {w > 0.02 && (
        <Part id="krebs">
        <Damp exact s={w} to={[0.55 * (1 - w), -0.28 * (1 - w), 0.8 * (1 - w)]}>
          <group position={[0.55, -0.28, 0.8]}>
            <Spin speed={0.85}>
              <Ring R={0.34} r={0.04} c="#c47a3a" />
              {Array.from({ length: 6 }).map((_, i) => {
                const a = (i / 6) * Math.PI * 2;
                return <Ball key={i} p={[Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0.03]} r={0.075}
                  c={i % 2 ? '#d9a83c' : '#e8a85c'} />;
              })}
            </Spin>
            <Mol kind="co2" p={[0.55, 0.42, 0.1]} s={0.9} />
            <Mol kind="atp" p={[-0.58, -0.4, 0.1]} s={0.9} />
          </group>
        </Damp>
        </Part>
      )}
    </group>
  );
};

const Chloro: React.FC<{ w: number }> = ({ w }) => {
  const grana = useMemo(() => [
    { p: [-1.32, -0.08, 0.05] as V3, n: 7, r: 0.36 },
    { p: [-0.52, 0.22, -0.18] as V3, n: 6, r: 0.32 },
    { p: [0.28, -0.18, 0.12] as V3, n: 8, r: 0.38 },
    { p: [1.08, 0.18, -0.12] as V3, n: 6, r: 0.31 },
    { p: [1.62, -0.22, 0.18] as V3, n: 5, r: 0.27 },
  ], []);
  const dots = useMemo(() => {
    const rnd = seeded(909);
    return Array.from({ length: 44 }, () => {
      const x = (rnd() - 0.5) * 3.7;
      const maxR = 0.78 * Math.sqrt(Math.max(0.05, 1 - (x / 2.1) ** 2));
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * maxR;
      return { p: [x, Math.cos(a) * rr, Math.abs(Math.sin(a) * rr) * 0.75] as V3, s: 0.6 + rnd() * 0.9 };
    });
  }, []);
  return (
    <group>
      <Part id="chloro_env">
        <CutShell len={2.12} rad={1.0} c="#5d8a52" o={0.34} wedge={2.0} rimC="#3d6b38" />
        <CutShell len={2.04} rad={0.93} c="#477f42" o={0.24} wedge={2.4} rimC="#2f6132" />
      </Part>
      {w > 0.02 && (
        <Part id="stroma">
        <Damp exact s={w}>
          <mesh scale={[1.98, 0.9, 0.9]} raycast={() => null}>
            <sphereGeometry args={[1, 40, 28]} />
            <M c="#cde3b8" o={0.14} r={0.5} />
          </mesh>
          <Instanced items={dots} r={0.034} c="#9cbc7d" o={0.8} />
          {/* hạt tinh bột + giọt lipid plastoglobuli */}
          <OrgBall p={[-0.95, 0.5, 0.22]} r={0.19} c="#e2d4b4" s={[1.5, 0.55, 0.75]} rot={[0, 0, 0.35]} amp={0.05} />
          {[[0.72, 0.52, 0.4], [-1.6, -0.42, 0.35], [1.45, 0.45, 0.3]].map((p, i) => (
            <Ball key={i} p={p as V3} r={0.075} c="#d98a4a" />
          ))}
          <group position={[1.72, 0.38, 0.35]} rotation={[0.4, 0.3, 0]}>
            <Ring R={0.17} r={0.028} c="#7fa8c4" />
          </group>
        </Damp>
        </Part>
      )}
      <Part id="granum">
        {grana.map((g, gi) => (
          <group key={gi} position={g.p}>
            {Array.from({ length: g.n }).map((_, k) => {
              const y = -((g.n - 1) * 0.12) / 2 + k * 0.12;
              return (
                <group key={k}>
                  <OrgBall
                    p={[Math.sin(k * 2.1 + gi) * 0.035, y, Math.cos(k * 1.7 + gi) * 0.03]}
                    r={g.r} c={k % 2 ? '#2a6134' : '#35703c'} s={[1, 0.3, 1]}
                    rot={[Math.sin(k + gi) * 0.05, 0, Math.cos(k * 1.3 + gi) * 0.05]} amp={0.045} rough={0.82} />
                  <Ring p={[Math.sin(k * 2.1 + gi) * 0.035, y, Math.cos(k * 1.7 + gi) * 0.03]}
                    R={g.r * 0.96} r={0.018} c="#224f2a" rot={[Math.PI / 2, 0, 0]} />
                </group>
              );
            })}
          </group>
        ))}
        {/* ống stroma lamellae nối các grana */}
        {grana.slice(0, -1).map((g, i) => {
          const nx = grana[i + 1];
          return (
            <Tube key={i}
              pts={[[g.p[0], g.p[1] + 0.1, g.p[2] + 0.3],
                    [(g.p[0] + nx.p[0]) / 2, (g.p[1] + nx.p[1]) / 2 + 0.22, 0.38],
                    [nx.p[0], nx.p[1] + 0.08, nx.p[2] + 0.3]]}
              r={0.042} c="#3d6b38" seg={36} />
          );
        })}
        <Tube pts={[[-1.32, -0.35, 0.2], [-0.6, -0.55, 0.3], [0.28, -0.48, 0.25], [1.08, -0.35, 0.15]]}
          r={0.04} c="#548c4a" seg={64} />
      </Part>
      {w > 0.02 && (
        <Part id="calvin">
        <Damp exact s={w} to={[-0.15 * (1 - w), -0.42 * (1 - w), 0.82 * (1 - w)]}>
          <group position={[-0.15, -0.42, 0.82]}>
            <Spin speed={-0.8}>
              <Ring R={0.33} r={0.04} c="#477f42" />
              {Array.from({ length: 6 }).map((_, i) => {
                const a = (i / 6) * Math.PI * 2;
                return <Ball key={i} p={[Math.cos(a) * 0.33, Math.sin(a) * 0.33, 0.03]} r={0.072}
                  c={i % 2 ? '#a9c98d' : '#d9e8b8'} />;
              })}
            </Spin>
            <Mol kind="co2" p={[-0.58, 0.4, 0.08]} s={0.9} />
            <Mol kind="atp" p={[0.56, -0.38, 0.08]} s={0.85} />
          </group>
        </Damp>
        </Part>
      )}
    </group>
  );
};

/** Mặt trời + chùm sáng mờ + photon chảy xuống lục lạp (không tia que icon) */
const Sun: React.FC<{ p: V3; target: V3 }> = ({ p, target }) => {
  const beam = useMemo(() => {
    const a = new THREE.Vector3(p[0], p[1], 0.05);
    const b = new THREE.Vector3(target[0] + 0.4, target[1] + 0.7, 0.05);
    const dir = a.clone().sub(b);
    const len = dir.length();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    const mid = a.clone().add(b).multiplyScalar(0.5);
    return { len, quat, mid: [mid.x, mid.y, mid.z] as V3 };
  }, [p[0], p[1], target[0], target[1]]);
  return (
  <Part id="light">
    <mesh position={beam.mid} quaternion={beam.quat} raycast={() => null}>
      <cylinderGeometry args={[0.16, 1.05, beam.len, 36, 1, true]} />
      <M c="#e8c25c" o={0.09} r={0.9} side={THREE.DoubleSide} />
    </mesh>
    <group position={p}>
      <mesh>
        <sphereGeometry args={[0.36, 36, 26]} />
        <M c="#e8b84a" e={0.55} r={0.6} />
      </mesh>
      <Ball r={0.54} c="#e8c25c" o={0.22} seg={36} />
      <Ball r={0.72} c="#f0d98c" o={0.1} seg={36} />
    </group>
    {[-0.55, 0, 0.55].map((dx, i) => (
      <Flow key={i}
        path={[[p[0] - 0.3 + dx * 0.4, p[1] - 0.45, 0.3], [(p[0] + target[0]) / 2 + dx, (p[1] + target[1]) / 2 + 0.4, 0.35], [target[0] + dx * 1.6, target[1] + 0.85, 0.3]]}
        n={3} c="#d9a83c" r={0.06} speed={0.5} offset={i * 0.33} />
    ))}
  </Part>
  );
};

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  // Timeline: ti thể trượt phải thu nhỏ <-> lục lạp trượt vào; mốc 2 hai bào quan
  // trượt về hai phía co lại, dòng chất giữa chúng hiện dần
  const mitoTo = kfV3(t, [[0.65, 0.15, 0], [4.6, -1.7, 0], [2.05, -0.1, 0]]);
  const chloroTo = kfV3(t, [[-4.6, 1.7, 0], [-0.35, 0.1, 0], [-2.05, 0.05, 0]]);
  const sunP = kfV3(t, [[2.85, 2.2, 0], [2.85, 2.2, 0], [-2.75, 2.15, 0]]);
  const sunTarget = kfV3(t, [[-0.35, 0.1, 0], [-0.35, 0.1, 0], [-2.05, 0.05, 0]]);
  const about = (c: V3, i: number) => { const w = stageWeight(t, i); return { s: w, to: [c[0] * (1 - w), c[1] * (1 - w), c[2] * (1 - w)] as V3 }; };
  const labS = kf(t, [1, 1, 0.5]); // mốc 3 hai bào quan nhỏ lại: nhãn kéo gần, không đè cấu trúc
  const labY = kf(t, [1, 1, 0.95]);
  return (
    <group>
      <Damp exact to={mitoTo} s={kf(t, [1.06, 0, 0.68])}>
        <Mito w={kf(t, [1, 0, 0])} />
      </Damp>
      <Damp exact to={chloroTo} s={kf(t, [0, 1.22, 0.72])}>
        <Chloro w={kf(t, [0, 1, 0])} />
      </Damp>

      {/* Đường phân ở tế bào chất, ngoài ti thể */}
      <Part id="glycolysis">
       <Damp exact to={kfV3(t, [[0, 0, 0], [-2.6, 0, 0], [-2.6, 0, 0]])} s={kf(t, [1, 0, 0])}>
        <group position={[-3.15, 0.35, 0]}>
          <group rotation={[0.3, -0.3, 0]}>
            <Tube pts={Array.from({ length: 6 }, (_, i) => {
              const a = (i / 6) * Math.PI * 2 + Math.PI / 2;
              return [Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0] as V3;
            })} r={0.07} c="#d9a83c" closed seg={72} />
            {Array.from({ length: 6 }).map((_, i) => {
              const a = (i / 6) * Math.PI * 2 + Math.PI / 2;
              return <Ball key={i} p={[Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0]} r={0.14}
                c={i === 0 ? '#b23a2e' : '#e0b44e'} />;
            })}
          </group>
          <Arrow a={[0.55, 0, 0]} b={[1.15, 0, 0]} c="#c47a3a" r={0.035} />
          {[0.36, -0.36].map(y => (
            <group key={y} position={[1.55, y, 0]} rotation={[0.2, -0.3, y > 0 ? 0.25 : -0.25]}>
              <Rod a={[-0.24, 0, 0]} b={[0, 0.06, 0.04]} r={0.045} c="#a34e1f" />
              <Rod a={[0, 0.06, 0.04]} b={[0.24, 0, 0]} r={0.045} c="#a34e1f" />
              <OrgBall p={[-0.27, 0, 0]} r={0.14} c="#b85a24" amp={0.05} />
              <OrgBall p={[0, 0.07, 0.05]} r={0.15} c="#c96a35" amp={0.05} />
              <OrgBall p={[0.27, 0, 0]} r={0.14} c="#d98a4a" amp={0.05} />
              <Ball p={[0.36, 0.14, 0.06]} r={0.085} c="#a83a2e" />
              <Ball p={[0.34, -0.13, -0.02]} r={0.085} c="#c25e4a" />
            </group>
          ))}
          <Mol kind="atp" p={[0.85, 0.52, 0.2]} />
          <Mol kind="atp" p={[0.85, -0.52, 0.2]} s={0.9} />
        </group>
       </Damp>
      </Part>

      {/* Khí vào/ra ti thể */}
      <Damp exact {...about([1.6, 0, 0.45], 0)}>
        <group>
          <Flow path={[[3.3, 1.75, 0.4], [2.6, 1.35, 0.45], [1.9, 1.05, 0.4]]} n={3} c="#7fa8c4" r={0.075} speed={0.35} />
          <Mol kind="o2" p={[3.62, 1.5, 0.4]} s={1.15} />
          <Flow path={[[1.6, -1.15, 0.45], [2.3, -1.5, 0.45], [3.1, -1.7, 0.4]]} n={3} c="#9aa6ad" r={0.07} speed={0.35} offset={0.4} />
          <Mol kind="co2" p={[3.35, -1.72, 0.4]} s={1.1} />
          <Mol kind="atp" p={[-0.6, -1.55, 0.5]} s={1.15} />
          <Flow path={[[-0.1, -1.05, 0.5], [-0.45, -1.35, 0.5], [-0.75, -1.6, 0.5]]} n={2} c="#d9a83c" r={0.065} speed={0.4} />
        </group>
      </Damp>

      <Damp exact s={kf(t, [0, 1, 1])} to={[sunP[0] * (1 - kf(t, [0, 1, 1])), sunP[1] * (1 - kf(t, [0, 1, 1])), 0]}>
        <Sun p={sunP} target={sunTarget} />
      </Damp>
      <Damp exact {...about([-0.6, 0.2, 0.4], 1)}>
        <group>
          <Flow path={[[-3.35, -0.9, 0.4], [-2.8, -0.55, 0.45], [-2.25, -0.25, 0.4]]} n={3} c="#9aa6ad" r={0.07} speed={0.35} />
          <Mol kind="co2" p={[-3.55, -1.0, 0.4]} s={1.1} />
          <Mol kind="h2o" p={[-3.15, -1.55, 0.4]} />
          <Flow path={[[1.35, 1.15, 0.4], [1.95, 1.5, 0.4], [2.5, 1.7, 0.35]]} n={3} c="#7fa8c4" r={0.07} speed={0.4} offset={0.3} />
          <Mol kind="o2" p={[2.45, 1.42, 0.35]} s={1.1} />
        </group>
      </Damp>

      {/* Quan hệ hai bào quan */}
      <Part id="glucose_flow">
       <Damp exact {...about([0, 1.3, 0.35], 2)}>
        <Flow path={[[-0.75, 0.95, 0.35], [0, 1.3, 0.4], [0.85, 0.95, 0.35]]} n={4} c="#d9a83c" r={0.08} speed={0.3} />
        <Arrow a={[-0.7, 1.02, 0.3]} b={[0.78, 1.02, 0.3]} c="#c47a3a" r={0.026} />
        <Mol kind="o2" p={[-0.35, 1.62, 0.4]} />
       </Damp>
      </Part>
      <Part id="co2_flow">
       <Damp exact {...about([0, -1.45, 0.35], 2)}>
        <Flow path={[[0.75, -1.15, 0.35], [0, -1.5, 0.4], [-0.85, -1.15, 0.35]]} n={4} c="#8fa8b8" r={0.08} speed={0.3} offset={0.5} />
        <Arrow a={[0.7, -1.22, 0.3]} b={[-0.78, -1.22, 0.3]} c="#6d84a0" r={0.026} />
        <Mol kind="h2o" p={[0.35, -1.85, 0.4]} s={0.95} />
       </Damp>
      </Part>

      <Tag show={stage === 0} p={[0.45, -2.18, 0]} tone="amber">C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + ATP</Tag>
      <Tag show={stage === 1} p={[-0.75, -1.92, 0]} tone="emerald">6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂</Tag>
      <Tag show={stage === 2} p={[-2.05, -1.98, 0]} tone="emerald">Lục lạp · Chloroplast</Tag>
      <Tag show={stage === 2} p={[2.42, -1.98, 0]} tone="rose">Ti thể · Mitochondrion</Tag>

      <Label id="glycolysis" p={kfV3(t, [[-3.0, 1.35, 0], [-5.85, 1.35, 0], [-5.85, 1.35, 0]])} anchor={kfV3(t, [[-3.15, 0.85, 0], [-6, 0.85, 0], [-6, 0.85, 0]])} />
      <Label id="mito_outer" p={[mitoTo[0] + 1.5 * labS, mitoTo[1] + 1.47 * labY, 0]} anchor={[mitoTo[0] + 1.3 * labS, mitoTo[1] + 0.85 * labS, 0]} />
      <Label id="cristae" p={[mitoTo[0] - 1.4 * kf(t, [1, 1, 0.85]), mitoTo[1] - 1.48 * labY, 0.6]} anchor={[mitoTo[0] - 0.93, mitoTo[1] - 0.55 * labS, 0.45]} />
      <Label id="matrix" p={[mitoTo[0] + 2.05, mitoTo[1] + 0.2, 0.7]} anchor={[mitoTo[0] + 1.0, mitoTo[1] + 0.15, 0.6]} onlySelected />
      <Label id="krebs" p={[mitoTo[0] + 0.7, mitoTo[1] - 1.38, 0.9]} anchor={[mitoTo[0] + 0.55, mitoTo[1] - 0.5, 1.0]} />
      <Label id="chloro_env" p={[chloroTo[0] - 2.1 * labS, chloroTo[1] + 1.4 * labY, 0]} anchor={[chloroTo[0] - 1.7 * labS, chloroTo[1] + 0.8 * labS, 0]} />
      <Label id="granum" p={[chloroTo[0] - 2.0 * labS, chloroTo[1] - 1.35 * labY, 0.5]} anchor={[chloroTo[0] - 1.32 * labS, chloroTo[1] - 0.3 * labS, 0.35]} />
      <Label id="stroma" p={[chloroTo[0] + 2.1, chloroTo[1] + 0.65, 0.6]} anchor={[chloroTo[0] + 1.3, chloroTo[1] + 0.35, 0.55]} onlySelected />
      <Label id="calvin" p={[chloroTo[0] + 1.2, chloroTo[1] - 1.45, 0.9]} anchor={[chloroTo[0] + 0.2, chloroTo[1] - 0.65, 1.0]} />
      <Label id="light" p={[sunP[0], sunP[1] + 0.9, 0]} anchor={[sunP[0], sunP[1] + 0.45, 0]} />
      <Label id="glucose_flow" p={[0.95, 2.0, 0]} anchor={[0.3, 1.45, 0.3]} />
      <Label id="co2_flow" p={[0, -2.35, 0]} anchor={[0, -1.65, 0.3]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'm14_respiration_photosynthesis',
  titleVi: 'Hô hấp tế bào và quang hợp',
  titleEn: 'Cellular respiration and photosynthesis',
  source: 'SGK Sinh học 10 KNTT – Bài 8 & Bài 14, tr. 85–93',
  parts,
  stages: [
    { titleVi: 'Hô hấp tế bào ở ti thể', titleEn: 'Cellular respiration in the mitochondrion', descVi: 'Đường phân (tế bào chất) → chu trình Krebs (chất nền) → chuỗi truyền electron (màng trong). 1 glucose tạo khoảng 30–32 ATP.', descEn: 'Glycolysis → Krebs cycle → electron transport chain; one glucose gives about 30–32 ATP.' },
    { titleVi: 'Quang hợp ở lục lạp', titleEn: 'Photosynthesis in the chloroplast', descVi: 'Pha sáng ở màng thylakoid tạo ATP, NADPH, giải phóng O₂; pha tối (chu trình Calvin) ở chất nền cố định CO₂ thành đường.', descEn: 'Light reactions on thylakoids make ATP, NADPH and O₂; the Calvin cycle in the stroma fixes CO₂ into sugar.' },
    { titleVi: 'Mối quan hệ lục lạp – ti thể', titleEn: 'Chloroplast–mitochondrion link', descVi: 'Tổng hợp cung cấp nguyên liệu cho phân giải; phân giải tạo năng lượng và nguyên liệu cho tổng hợp.', descEn: 'Synthesis supplies materials for breakdown, and breakdown supplies energy and materials for synthesis.' },
  ],
  Scene,
  camera: [0, 0.45, 9.2],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1], // chuyển cảnh sạch, không morph: ti thể ↔ lục lạp ↔ sơ đồ quan hệ là các cảnh khác nhau
  transitionSec: 4,
};
export default def;
