import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, M, Ball, Rod, Tube, Damp, Tag, Arrow, Cyl, Flow, Spin, organic, kfV3, clamp01, smootherstep } from '../engine';

type V3 = [number, number, number];

/**
 * Bài 21 – Sinh trưởng vi sinh vật (dựng lại cụm 4, bài cơ chế minh họa sạch):
 * phân đôi animated đúng trình tự kéo dài → DNA nhân đôi → vách ngăn thắt →
 * 2 tế bào con; đường cong 4 pha gắn mật độ vi khuẩn; nảy chồi/bào tử/nội bào tử.
 */

const parts: ModelDef['parts'] = [
  { id: 'fission', nameVi: 'Phân đôi', nameEn: 'Binary fission', ipa: '/ˈbaɪnəri ˈfɪʃn/', color: '#38bdf8', stages: [0], descVi: 'Hình thức sinh sản phổ biến nhất ở vi sinh vật: tế bào kéo dài, DNA nhân đôi, vách ngăn hình thành ở giữa rồi tách thành hai tế bào con giống nhau. Vi khuẩn chỉ phân đôi vô tính.', descEn: 'The most common way microbes reproduce: the cell elongates, DNA replicates, a septum forms and two identical cells separate.' },
  { id: 'gen_time', nameVi: 'Thời gian thế hệ (g)', nameEn: 'Generation time (g)', ipa: '/ˌdʒenəˈreɪʃn taɪm/', color: '#fde047', stages: [0], descVi: 'Thời gian từ khi tế bào sinh ra đến khi phân chia (số tế bào tăng gấp đôi). E. coli g = 20 phút; Nₜ = N₀ × 2ⁿ.', descEn: 'The time for the cell number to double; for E. coli g = 20 min; Nt = N0 × 2ⁿ.' },
  { id: 'lag', nameVi: 'Pha tiềm phát', nameEn: 'Lag phase', ipa: '/læɡ feɪz/', color: '#94a3b8', stages: [1], descVi: 'Vi khuẩn thích nghi với môi trường, tổng hợp vật chất chuẩn bị phân chia; số lượng chưa tăng.', descEn: 'Bacteria adapt and prepare to divide; numbers do not increase yet.' },
  { id: 'log', nameVi: 'Pha luỹ thừa', nameEn: 'Log (exponential) phase', ipa: '/lɒɡ feɪz/', color: '#22c55e', stages: [1], descVi: 'Phân chia mạnh mẽ, số lượng tế bào tăng theo luỹ thừa, đạt cực đại cuối pha.', descEn: 'Cells divide rapidly and numbers rise exponentially.' },
  { id: 'stationary', nameVi: 'Pha cân bằng', nameEn: 'Stationary phase', ipa: '/ˈsteɪʃənri feɪz/', color: '#f59e0b', stages: [1], descVi: 'Dinh dưỡng giảm, chất độc tăng; số tế bào sinh ra bằng số tế bào chết đi.', descEn: 'Nutrients fall and toxins build up; new cells equal dying cells.' },
  { id: 'death', nameVi: 'Pha suy vong', nameEn: 'Death phase', ipa: '/deθ feɪz/', color: '#ef4444', stages: [1], descVi: 'Số lượng tế bào giảm dần do dinh dưỡng cạn kiệt, chất độc hại tích luỹ.', descEn: 'Cell numbers fall as nutrients run out and toxins accumulate.' },
  { id: 'continuous', nameVi: 'Nuôi cấy liên tục', nameEn: 'Continuous culture', ipa: '/kənˈtɪnjuəs ˈkʌltʃə/', color: '#0ea5e9', stages: [1], descVi: 'Thường xuyên bổ sung dinh dưỡng, loại bỏ sản phẩm → mật độ vi sinh vật giữ ở mức cân bằng, năng suất cao (sản xuất vitamin, enzyme, kháng sinh).', descEn: 'Nutrients are added and waste removed so the population stays at a productive level.' },
  { id: 'budding', nameVi: 'Nảy chồi (nấm men)', nameEn: 'Budding (yeast)', ipa: '/ˈbʌdɪŋ/', color: '#fde68a', stages: [2], descVi: 'Cá thể con hình thành ở một phía cá thể mẹ rồi tách ra; một cá thể mẹ có thể nảy nhiều chồi.', descEn: 'A new cell grows from one side of the parent and separates; one parent can form many buds.' },
  { id: 'spores', nameVi: 'Bào tử (vi nấm)', nameEn: 'Spores (mould)', ipa: '/spɔːz/', color: '#64748b', stages: [2], descVi: 'Nấm sinh sản bằng bào tử vô tính hoặc hữu tính (bào tử đính, bào tử tiếp hợp…).', descEn: 'Fungi reproduce by asexual or sexual spores.' },
  { id: 'endospore', nameVi: 'Nội bào tử (Bacillus)', nameEn: 'Endospore', ipa: '/ˈendəʊspɔː/', color: '#a855f7', stages: [2], descVi: 'Vỏ dày chứa calcium dipicolinate, giúp vi khuẩn sống tiềm sinh khi điều kiện bất lợi; KHÔNG phải hình thức sinh sản.', descEn: 'A thick-walled resistant form that helps bacteria survive harsh conditions; not a way of reproducing.' },
];


const ease = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };

function seeded(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

const OrgBall: React.FC<{ p?: V3; r?: number; c: string; o?: number; s?: V3; amp?: number; rough?: number }> =
  ({ p = [0, 0, 0], r = 0.4, c, o, s, amp = 0.03, rough }) => {
    const geo = useMemo(() => organic(new THREE.SphereGeometry(r, 48, 36), amp * r, 2.4), [r, amp]);
    return (
      <mesh position={p} scale={s} geometry={geo}>
        <M c={c} o={o} r={rough ?? 0.55} side={o !== undefined && o < 0.9 ? THREE.DoubleSide : undefined} />
      </mesh>
    );
  };

/** Vi khuẩn que thật: vỏ nhầy + thành + màng + tế bào chất + DNA vùng nhân + ribosome */
const RodBacterium: React.FC<{ len?: number; r?: number; dna?: boolean; pili?: boolean }> =
  ({ len = 2.4, r = 0.92, dna = true, pili = true }) => {
    const piliItems = useMemo(() => {
      if (!pili) return [];
      const rnd = seeded(9182);
      const up = new THREE.Vector3(0, 1, 0);
      return Array.from({ length: 170 }, () => {
        const x = (rnd() - 0.5) * (len + r * 1.2);
        const a = rnd() * Math.PI * 2;
        const ax = Math.abs(x);
        const rSurf = ax <= len / 2 ? r : Math.sqrt(Math.max(0.05, r * r - (ax - len / 2) * (ax - len / 2)));
        const pos = new THREE.Vector3(x, Math.cos(a) * rSurf * 0.98, Math.sin(a) * rSurf * 0.98);
        const dir = new THREE.Vector3((rnd() - 0.5) * 0.5, Math.cos(a), Math.sin(a)).normalize();
        const quat = new THREE.Quaternion().setFromUnitVectors(up, dir);
        return { pos, quat, len: 0.07 + rnd() * 0.1 };
      });
    }, [len, r, pili]);
    const piliRef = useRef<THREE.InstancedMesh>(null);
    React.useEffect(() => {
      const mesh = piliRef.current;
      if (!mesh) return;
      const m = new THREE.Matrix4(); const sc = new THREE.Vector3();
      piliItems.forEach((it, i) => {
        sc.set(1, it.len, 1);
        m.compose(it.pos, it.quat, sc);
        mesh.setMatrixAt(i, m);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }, [piliItems]);
    const ribo = useMemo(() => {
      const rnd = seeded(555);
      return Array.from({ length: 52 }, () => {
        const x = (rnd() - 0.5) * len * 0.95;
        const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * r * 0.72;
        return [x, Math.cos(a) * rr, r * 0.84 + Math.abs(Math.sin(a)) * r * 0.05] as V3;
      });
    }, [len, r]);
    const dnaPts = useMemo(() => [0, 2.2, 4.1].map(ph =>
      Array.from({ length: 60 }, (_, i) => {
        const t = (i / 60) * Math.PI * 2;
        return [
          Math.sin(t * 3 + ph) * len * 0.3 + Math.sin(t * 6 + ph) * 0.12,
          Math.sin(t * 4 + ph) * r * 0.42,
          r * 0.82 + Math.cos(t * 3 + ph) * r * 0.06,
        ] as V3;
      })), [len, r]);
    return (
      <group>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[r, len, 18, 48]} />
          <M c="#3d93a8" o={0.16} r={0.5} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[r * 0.93, len * 0.98, 18, 44]} />
          <M c="#c9a44c" o={0.22} r={0.7} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[r * 0.85, len * 0.96, 18, 44]} />
          <M c="#93bfa8" o={0.18} r={0.55} side={THREE.DoubleSide} />
        </mesh>
        {/* Mặt cắt mở phía trước: tế bào chất + viền thành/màng */}
        <mesh position={[0, 0, r * 0.28]} scale={[len / 2 + r * 0.62, r * 0.8, r * 0.22]}>
          <sphereGeometry args={[1, 44, 32]} />
          <M c="#e6ebc9" o={0.98} r={0.9} />
        </mesh>
        <mesh position={[0, 0, r * 0.58]} scale={[len / 2 + r * 0.66, r * 0.84, 1]}>
          <torusGeometry args={[1, 0.026, 12, 64]} />
          <M c="#7d5f22" r={0.75} />
        </mesh>
        <mesh position={[0, 0, r * 0.6]} scale={[len / 2 + r * 0.58, r * 0.76, 1]}>
          <torusGeometry args={[1, 0.018, 10, 64]} />
          <M c="#3f7d6b" r={0.65} />
        </mesh>
        {dna && dnaPts.map((pts, k) => (
          <Tube key={k} pts={pts} r={r * 0.07} c={k % 2 ? '#9678d6' : '#7c5cbf'} closed seg={220} />
        ))}
        {ribo.map((q, i) => <Ball key={i} p={q} r={r * 0.048} c="#b5762f" seg={10} />)}
        {pili && (
          <instancedMesh ref={piliRef} args={[undefined, undefined, piliItems.length]} frustumCulled={false}>
            <capsuleGeometry args={[0.011, 1, 4, 6]} />
            <M c="#5d9aa6" o={0.95} r={0.6} />
          </instancedMesh>
        )}
      </group>
    );
  };

/**
 * Phân đôi theo timeline t (không vòng lặp clock): t0→0.85 kéo dài -> DNA
 * nhân đôi tách hai nửa -> vách ngăn thắt -> hai tế bào con tách ra.
 */
const FissionCell: React.FC<{ t: number }> = ({ t }) => {
  const p = clamp01(t / 0.85);
  const phase = p < 0.3 ? 0 : p < 0.55 ? 1 : p < 0.8 ? 2 : 3;
  const stretch = 1 + ease(Math.min(1, p / 0.3)) * 0.5;
  const split = p < 0.8 ? 0 : ease((p - 0.8) / 0.2);
  const dnaSep = p < 0.3 ? 0 : ease((p - 0.3) / 0.25);
  const sep = p < 0.55 ? 0 : ease((p - 0.55) / 0.25);
  const ds = 0.62 + split * 0.38;
  const dnaTangle = (c: string) => [0, 2.4].map(ph => {
    const pts = Array.from({ length: 60 }, (_, i) => {
      const u = (i / 60) * Math.PI * 2;
      return [
        Math.sin(u * 3 + ph) * 0.98 + Math.sin(u * 6 + ph) * 0.16,
        Math.sin(u * 4 + ph) * 0.5,
        0.95 + Math.cos(u * 3 + ph) * 0.06,
      ] as V3;
    });
    return <Tube key={ph} pts={pts} r={0.088} c={c} closed seg={220} />;
  });
  return (
    <>
      <Tag show={t < 0.9} p={[0, 3.05, 0]} tone="sky">
        {['1 · Tế bào kéo dài', '2 · DNA nhân đôi, tách về hai nửa', '3 · Vách ngăn thắt ở giữa', '4 · Hai tế bào con tách ra'][phase]}
      </Tag>
      <group position={[0, 1.45, 0]} rotation={[0.08, -0.18, 0]} scale={1.24}>
        {split < 0.98 && (
          <group scale={[stretch * (1 - split), 1, 1]}><RodBacterium len={2.9} r={1.0} dna={false} /></group>
        )}
        {split < 0.5 && (
          <>
            <group position={[-1.25 * dnaSep, 0, 0]} scale={0.72 + dnaSep * 0.28}>{dnaTangle('#b794e0')}</group>
            <group position={[1.25 * dnaSep, 0, 0]} scale={0.72 + dnaSep * 0.28}>{dnaTangle('#b794e0')}</group>
          </>
        )}
        {sep > 0.02 && split < 0.5 && (
          <group scale={[1, Math.max(0.01, sep), Math.max(0.01, sep)]}>
            <mesh rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.88, 0.14, 16, 48]} />
              <M c="#1f5560" r={0.55} />
            </mesh>
            <mesh rotation={[0, Math.PI / 2, 0]}>
              <circleGeometry args={[0.86, 40]} />
              <M c="#7fae9e" o={0.55} r={0.6} side={THREE.DoubleSide} />
            </mesh>
          </group>
        )}
        {split > 0.02 && (
          <>
            <group position={[-1.85 - split * 0.85, 0, 0]} scale={ds}><RodBacterium len={1.7} r={0.92} /></group>
            <group position={[1.85 + split * 0.85, 0, 0]} scale={ds}><RodBacterium len={1.7} r={0.92} /></group>
          </>
        )}
      </group>
    </>
  );
};

/** Vi khuẩn que nhỏ thật cho cột thế hệ / đường cong */
const MiniRod: React.FC<{ p: V3; rot?: number; dead?: boolean; s?: number }> = ({ p, rot = 0, dead, s = 1 }) => (
  <group position={p} rotation={[0.3, rot * 0.4, Math.PI / 2 + rot]} scale={s * (dead ? 0.82 : 1)}>
    <mesh>
      <capsuleGeometry args={[0.11, 0.3, 10, 22]} />
      <M c={dead ? '#8a8d90' : '#2b7d8f'} o={dead ? 0.6 : 0.97} r={0.62} />
    </mesh>
    <mesh scale={[0.82, 0.96, 0.82]}>
      <capsuleGeometry args={[0.11, 0.3, 10, 20]} />
      <M c={dead ? '#a8abae' : '#a8c4b2'} o={0.75} r={0.65} />
    </mesh>
    {!dead && <Ball p={[0, 0, 0.09]} r={0.045} c="#7c5cbf" s={[1, 1.8, 0.6]} seg={12} />}
  </group>
);

const CURVE: V3[] = (() => {
  const out: V3[] = [];
  for (let i = 0; i <= 60; i++) {
    const x = i / 60;
    let y: number;
    if (x < 0.15) y = 0.07;
    else if (x < 0.5) y = 0.07 + Math.pow((x - 0.15) / 0.35, 2.2) * 0.83;
    else if (x < 0.75) y = 0.9 + Math.sin(((x - 0.5) / 0.25) * Math.PI) * 0.02;
    else y = 0.9 - ((x - 0.75) / 0.25) * 0.52;
    out.push([-4.5 + x * 6.9, -2.35 + y * 4.5, 0]);
  }
  return out;
})();
const seg = (a: number, b: number) => CURVE.slice(Math.round(a * 60), Math.round(b * 60) + 1);

/** Đoạn đường cong vẽ dần theo frac (drawRange trên ống) */
const CurveTube: React.FC<{ pts: V3[]; c: string; frac: number; segN: number }> = ({ pts, c, frac, segN }) => {
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q)));
    return new THREE.TubeGeometry(curve, segN, 0.16, 18, false);
  }, [pts, segN]);
  React.useEffect(() => {
    const idx = geo.index;
    if (idx) geo.setDrawRange(0, Math.floor(idx.count * clamp01(frac)));
  }, [geo, frac]);
  return (
    <mesh geometry={geo} visible={frac > 0.01}>
      <M c={c} />
    </mesh>
  );
};

/** Vi khuẩn thật bám dọc đường cong, mật độ tăng rõ theo pha */
const CurveBacteria: React.FC<{ draw: number }> = ({ draw }) => {
  const items = useMemo(() => {
    const rnd = seeded(31415);
    const out: { p: V3; dead: boolean; rot: number; s: number; tp: number }[] = [];
    const counts = [4, 44, 32, 18];
    const ranges: [number, number][] = [[0.02, 0.14], [0.17, 0.49], [0.52, 0.74], [0.77, 0.99]];
    ranges.forEach(([a, b], phase) => {
      for (let i = 0; i < counts[phase]; i++) {
        const t = a + (b - a) * ((i * 0.618 + rnd() * 0.08) % 1);
        const base = CURVE[Math.round(t * 60)];
        out.push({
          p: [base[0] + (rnd() - 0.5) * 0.55, base[1] + 0.28 + rnd() * 0.42, 0.25 + (rnd() - 0.5) * 0.5],
          dead: phase === 3 && i % 2 === 0,
          rot: rnd() * Math.PI,
          s: 1.05 + rnd() * 0.55,
          tp: t,
        });
      }
    });
    return out;
  }, []);
  return <>{items.map((it, i) => (
    <MiniRod key={i} p={it.p} rot={it.rot} dead={it.dead}
      s={it.s * smootherstep(clamp01((draw - it.tp) * 7 + 0.4))} />
  ))}</>;
};

/** Chồi nấm men lớn dần rồi tách ra theo t (t1→2) */
const Bud: React.FC<{ t: number }> = ({ t }) => {
  const u = clamp01(t - 1);
  const grow = ease(clamp01((u - 0.1) / 0.55));
  const detach = ease(clamp01((u - 0.72) / 0.28));
  return (
    <group scale={0.18 + grow * 0.82} position={[0.78 + detach * 1.0, 0.72 + detach * 0.7, 0.1]}>
      <OrgBall r={0.52} c="#e8d9ae" s={[1, 1.15, 1]} amp={0.05} rough={0.8} />
      <OrgBall p={[0, 0, 0.36]} r={0.15} c="#b5762f" amp={0.06} />
    </group>
  );
};

const Scene: ModelDef['Scene'] = ({ t }) => {
  const wFission = 1 - smootherstep(clamp01((t - 0.4) / 0.6));
  const draw = smootherstep(clamp01((t - 0.4) / 0.6)); // đường cong vẽ dần
  const wCurve = smootherstep(clamp01((t - 0.35) / 0.65)) * (1 - smootherstep(clamp01((t - 1.15) / 0.85)));
  const wBud = smootherstep(clamp01((t - 1.2) / 0.7));
  const wSpore = smootherstep(clamp01((t - 1.3) / 0.65));
  const wEndo = smootherstep(clamp01((t - 1.42) / 0.58));
  const gens = useMemo(() => [1, 2, 4, 8].map((n, g) => {
    const cols = n >= 4 ? 2 : 1;
    const rows = n / cols;
    return Array.from({ length: n }, (_, i) => ({
      p: [-4.05 + g * 2.7 + ((i % cols) - (cols - 1) / 2) * 0.72, -1.3 + (Math.floor(i / cols) - (rows - 1) / 2) * 0.44, 0] as V3,
      rot: ((i * 37) % 10 - 5) * 0.09,
    }));
  }), []);
  return (
    <group>
      <Damp exact s={wFission} to={[0, 1.6 * (1 - wFission), 0]}>
        <Part id="fission">
          <FissionCell t={t} />
          {gens.map((g, gi) => g.map((it, i) => <MiniRod key={`${gi}-${i}`} p={it.p} rot={it.rot} s={1.5} />))}
          {[0, 1, 2].map(g => (
            <Arrow key={g} a={[-3.35 + g * 2.7, -1.37, 0]} b={[-2.05 + g * 2.7, -1.37, 0]} c="#5d9aa6" r={0.04} />
          ))}
        </Part>
        <Part id="gen_time">
          <Arrow a={[-4.4, -2.6, 0]} b={[4.4, -2.6, 0]} c="#c9973f" r={0.035} />
          {[0, 1, 2, 3].map(g => <Ball key={g} p={[-4.05 + g * 2.7, -2.6, 0]} r={0.1} c="#c9973f" />)}
        </Part>
        {[0, 1, 2, 3].map(g => (
          <Tag key={g} show={t < 0.55} p={[-4.05 + g * 2.7, -3.08, 0]} tone="amber">{`${g * 20} phút · ${2 ** g} tế bào`}</Tag>
        ))}
      </Damp>

      <Damp exact s={wCurve} to={[-1.8 * (1 - wCurve) * (t > 1 ? 1 : -0.4), -0.6 * (1 - wCurve), 0]}>
        {/* Tấm nền mềm như hình tham chiếu, đường cong ống dày nổi trên nền */}
        {/* Lưới mờ phía sau thay tấm nền đặc */}
        {[-2.35, -1.15, 0.05, 1.25].map(y => (
          <Rod key={y} a={[-4.55, y, -0.55]} b={[2.6, y, -0.55]} r={0.016} c="#b8ab90" o={0.55} />
        ))}
        <Rod a={[-4.65, -2.5, 0.1]} b={[2.75, -2.5, 0.1]} r={0.028} c="#8a7a5f" />
        <Rod a={[-4.55, -2.55, 0.1]} b={[-4.55, 2.55, 0.1]} r={0.028} c="#8a7a5f" />
        <Arrow a={[2.45, -2.5, 0.1]} b={[2.85, -2.5, 0.1]} c="#8a7a5f" r={0.028} />
        <Arrow a={[-4.55, 2.25, 0.1]} b={[-4.55, 2.65, 0.1]} c="#8a7a5f" r={0.028} />
        <Part id="lag"><CurveTube pts={seg(0, 0.16)} c="#8a8d90" segN={40} frac={clamp01(draw / 0.16)} /></Part>
        <Part id="log"><CurveTube pts={seg(0.15, 0.51)} c="#5d9a7d" segN={80} frac={clamp01((draw - 0.15) / 0.36)} /></Part>
        <Part id="stationary"><CurveTube pts={seg(0.5, 0.76)} c="#c9973f" segN={60} frac={clamp01((draw - 0.5) / 0.26)} /></Part>
        <Part id="death"><CurveTube pts={seg(0.75, 1)} c="#b5654a" segN={60} frac={clamp01((draw - 0.75) / 0.25)} /></Part>
        <CurveBacteria draw={draw} />
        <Part id="continuous">
          <Damp exact to={[4.35, 0.15, 0]} s={smootherstep(clamp01((t - 0.72) / 0.28))}>
            <Cyl p={[0, 0, 0]} rt={0.88} h={2.5} c="#9fb3ba" o={0.38} />
            <mesh position={[0, 1.28, 0]} scale={[1, 0.42, 1]}>
              <sphereGeometry args={[0.88, 44, 30]} />
              <M c="#b8c8ce" o={0.8} r={0.35} m={0.5} />
            </mesh>
            <mesh position={[0, -1.28, 0]} scale={[1, 0.42, 1]}>
              <sphereGeometry args={[0.88, 44, 30]} />
              <M c="#8fa5ad" o={0.85} r={0.4} m={0.5} />
            </mesh>
            <Cyl p={[0, -0.25, 0]} rt={0.8} h={1.95} c="#c9973f" o={0.5} />
            <Spin speed={2.4} position={[0, 0, 0]}>
              <Rod a={[0, -1.05, 0]} b={[0, 1.5, 0]} r={0.04} c="#d7e2e6" />
              {[-0.6, 0.3].map(y => (
                <mesh key={y} position={[0, y, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.35]}>
                  <capsuleGeometry args={[0.1, 1.05, 8, 18]} />
                  <M c="#d7e2e6" r={0.35} m={0.5} />
                </mesh>
              ))}
            </Spin>
            {Array.from({ length: 16 }).map((_, i) => (
              <MiniRod key={i} p={[Math.cos(i * 2.1) * 0.48, -1.0 + (i % 6) * 0.36, Math.sin(i * 2.1) * 0.48]} rot={i * 1.1} s={0.95} />
            ))}
            <Tube pts={[[-1.7, 1.35, 0.2], [-1.0, 1.35, 0.2], [-0.5, 0.85, 0.2]]} r={0.09} c="#8fa5ad" o={0.85} seg={40} />
            <Tube pts={[[0.5, -0.85, 0.2], [1.05, -1.3, 0.2], [1.7, -1.3, 0.2]]} r={0.09} c="#8fa5ad" o={0.85} seg={40} />
            {Array.from({ length: 22 }).map((_, i) => (
              <Ball key={`b${i}`} p={[Math.cos(i * 2.7) * 0.55, -1.05 + (i % 7) * 0.32, Math.sin(i * 2.7) * 0.55]} r={0.05 + (i % 3) * 0.02} c="#e8f0ee" o={0.65} seg={12} />
            ))}
            <Flow path={[[-1.55, 1.35, 0.2], [-0.95, 1.35, 0.2], [-0.5, 0.85, 0.2]]} n={3} c="#5d9a7d" r={0.1} speed={0.45} />
            <Flow path={[[0.5, -0.85, 0.2], [1.05, -1.3, 0.2], [1.55, -1.3, 0.2]]} n={3} c="#b5654a" r={0.1} speed={0.45} />
          </Damp>
          <Tag show={t > 0.8 && t < 1.35} p={[4.35, -2.15, 0]} tone="sky">Dinh dưỡng vào · sản phẩm ra</Tag>
        </Part>
        <Tag show={t > 0.55 && t < 1.35} p={[-1.0, -3.05, 0]} tone="slate">Thời gian · time →</Tag>
        <Tag show={t > 0.55 && t < 1.35} p={[-4.55, 3.1, 0]} tone="slate">Số tế bào · cells</Tag>
      </Damp>

      <>
        <Damp exact to={[-3.7, -0.25, 0]} s={wBud}>
          <Part id="budding">
            <OrgBall r={1.08} c="#d3b878" s={[1, 1.15, 1]} amp={0.045} rough={0.8} />
            <OrgBall r={0.92} c="#f0e2ba" o={0.45} s={[1, 1.15, 1]} amp={0.05} />
            <OrgBall p={[-0.18, -0.05, 0.72]} r={0.3} c="#b5762f" amp={0.06} />
            <Bud t={t} />
            {Array.from({ length: 24 }).map((_, i) => {
              const a = i * 2.4;
              return <Ball key={i} p={[Math.cos(a) * 0.62, Math.sin(a * 1.3) * 0.75, 0.55]} r={0.05} c="#c9973f" seg={12} />;
            })}
          </Part>
        </Damp>
        <Damp exact to={[0, -0.55, 0]} s={wSpore}>
          <Part id="spores">
            {/* Sợi nấm lan trên bề mặt + cuống bào tử đầu tròn xù */}
            <Tube pts={[[-1.25, -1.15, 0], [-0.5, -1.02, 0.15], [0.35, -1.18, 0], [1.25, -1.05, 0]]} r={0.07} c="#a8b894" seg={56} />
            <Tube pts={[[-1.0, -1.3, 0.25], [-0.2, -1.18, 0.35], [0.8, -1.32, 0.2]]} r={0.055} c="#93a87e" seg={48} />
            {([-0.78, 0, 0.78]).map((x, i) => (
              <group key={i} position={[x, 0, i * 0.12 - 0.12]}>
                <Tube pts={[[0, -1.1, 0], [0.05, -0.2, 0], [0, 0.72, 0]]} r={0.065} c="#c4cfb2" seg={40} />
                <OrgBall p={[0, 1.08, 0]} r={0.47} c="#4c5f3c" amp={0.1} rough={0.95} />
                {Array.from({ length: 26 }).map((_, k) => {
                  const a = k * 2.4, b = Math.sin(k * 1.7);
                  return <Ball key={k} p={[Math.cos(a) * 0.44, 1.08 + b * 0.32, Math.sin(a) * 0.44]} r={0.075} c="#43543a" seg={12} />;
                })}
              </group>
            ))}
            {Array.from({ length: 14 }).map((_, i) => (
              <Ball key={i} p={[-1.1 + (i % 7) * 0.36, 0.35 + Math.floor(i / 7) * 0.55, 0.45]} r={0.055} c="#6e8260" o={0.9} seg={12} />
            ))}
          </Part>
        </Damp>
        <Damp exact to={[3.7, -0.15, 0]} rot={[0.1, -0.25, 0.12]} s={wEndo}>
          <Part id="endospore">
            <RodBacterium len={1.9} r={0.82} pili={false} />
            {/* Nội bào tử vỏ dày ở một đầu tế bào */}
            <Damp exact to={[0.82, 0, 0.18]} s={smootherstep(clamp01((t - 1.6) / 0.4))}>
            <OrgBall r={0.46} c="#7a5ba6" s={[1.4, 1, 1]} amp={0.05} rough={0.65} />
            <OrgBall r={0.54} c="#b39ddb" o={0.4} s={[1.42, 1.05, 1.05]} amp={0.04} />
            <mesh position={[0, 0, 0.37]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.4, 0.05, 12, 36]} />
              <M c="#5d4485" r={0.6} />
            </mesh>
            </Damp>
          </Part>
        </Damp>
        <Tag show={t > 1.55} p={[3.7, -1.85, 0]} tone="rose">Chống chịu, KHÔNG phải sinh sản</Tag>
      </>

      <Label id="fission" p={kfV3(t, [[-3.9, 2.85, 0], [-3.4, 3.2, 0]])} anchor={kfV3(t, [[-2.6, 1.9, 0.4], [-2.2, 2.3, 0.4]])} />
      <Label id="gen_time" p={[3.9, 2.85, 0]} anchor={[4.05, -2.55, 0]} onlySelected />
      <Label id="lag" p={kfV3(t, [[-3.2, -1.6, 0.2], [-3.95, -1.35, 0.2], [-4.4, -1.5, 0.2]])} anchor={kfV3(t, [[-3.3, -2.0, 0.2], [-4.05, -2.0, 0.2], [-4.5, -2.1, 0.2]])} />
      <Label id="log" p={kfV3(t, [[-2.3, 0.6, 0.2], [-2.85, 0.85, 0.2], [-3.6, 0.6, 0.2]])} anchor={kfV3(t, [[-1.9, -0.1, 0.25], [-2.35, -0.15, 0.25], [-3.1, -0.3, 0.25]])} />
      <Label id="stationary" p={kfV3(t, [[0.3, 2.6, 0.2], [-0.15, 3.05, 0.2], [-1.2, 2.7, 0.2]])} anchor={kfV3(t, [[0.2, 1.8, 0.25], [-0.15, 2.05, 0.25], [-1.0, 1.9, 0.25]])} />
      <Label id="death" p={kfV3(t, [[1.5, 0.8, 0.2], [1.85, 0.95, 0.2], [1.1, 0.7, 0.2]])} anchor={kfV3(t, [[1.6, 0.45, 0.25], [1.95, 0.55, 0.25], [1.2, 0.4, 0.25]])} />
      <Label id="continuous" p={[4.35, 2.35, 0]} anchor={[4.35, 1.75, 0.3]} />
      <Label id="budding" p={[-3.7, 1.95, 0]} anchor={[-3.85, 0.95, 0.4]} />
      <Label id="spores" p={[0, 2.35, 0]} anchor={[0, 1.5, 0.3]} />
      <Label id="endospore" p={[3.7, 1.6, 0]} anchor={[4.35, 0.35, 0.4]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'm21_bacterial_growth',
  titleVi: 'Sinh trưởng và sinh sản của vi sinh vật',
  titleEn: 'Microbial growth and reproduction',
  source: 'SGK Sinh học 10 KNTT – Bài 21, tr. 122–130',
  parts,
  stages: [
    { titleVi: 'Phân đôi và thời gian thế hệ', titleEn: 'Binary fission and generation time', descVi: 'Sinh trưởng của quần thể vi khuẩn là sự tăng số lượng tế bào. Với E. coli (g = 20 phút): sau 60 phút từ 1 tế bào có 2³ = 8 tế bào.', descEn: 'Growth means more cells. For E. coli (g = 20 min), one cell becomes 2³ = 8 cells after 60 minutes.' },
    { titleVi: 'Đường cong sinh trưởng (nuôi cấy không liên tục)', titleEn: 'Growth curve (batch culture)', descVi: 'Bốn pha: tiềm phát → luỹ thừa → cân bằng → suy vong. Nuôi cấy liên tục giữ quần thể ở mức cân bằng cho năng suất cao.', descEn: 'Four phases: lag → log → stationary → death. Continuous culture keeps the population at a productive level.' },
    { titleVi: 'Nảy chồi, bào tử và nội bào tử', titleEn: 'Budding, spores and endospores', descVi: 'Ba hình thức sinh sản chính: phân đôi, bào tử, nảy chồi. Nội bào tử chỉ giúp vi khuẩn chống chịu, không phải sinh sản.', descEn: 'Three main ways: fission, spores and budding. Endospores help survival but are not reproduction.' },
  ],
  Scene,
  camera: [0, 0.05, 9.7],
  timeline: true,
  sceneCuts: [0, 1], // chuyển cảnh sạch, không morph: phân đôi → đường cong sinh trưởng → nảy chồi/bào tử là các cảnh khác nhau
  theme: 'daylight',
  autoRotate: false,
};
export default def;
