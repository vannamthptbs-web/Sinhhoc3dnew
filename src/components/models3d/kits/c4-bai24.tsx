/**
 * Kit riêng Bài 24 (khái quát sinh sản) — không sửa kit dùng chung.
 * Kỹ thuật sao từ vi khuẩn Bài 12 / BacteriumReal: thân loft trục cong
 * bán kính thay đổi, vỏ bao trong mờ, pili sợi mảnh, DNA vòng nổi mặt
 * trước, ribosome hạt protein gồ ghề. Mọi vật đều loft / khối mô nhiễu,
 * không khối nguyên thuỷ trơn thay vật thật.
 */
import React, { useMemo } from 'react';
import { Loft, Strands, TissueBlob, Lumen, type V3 } from './organ';
import { ProteinBlob, seeded } from './micro';

export type { V3 };

/* ------------------------------------------------------------------ */
/* Vi khuẩn phân đôi: thân thắt ở giữa, MỘT sợi roi, 2 vòng DNA        */
/* ------------------------------------------------------------------ */

/** Hai vòng DNA (mỗi nửa tế bào một vòng), đặt nổi ở mặt trước thân. */
export const DnaLoops24: React.FC<{ p?: V3; s?: number; rot?: V3; dividing?: boolean }> =
  ({ p = [0, 0, 0], s = 1, rot, dividing = true }) => {
    const loops = useMemo(() => {
      const centres = dividing ? [-0.86, 0.86] : [0];
      return centres.map((cx, li) => Array.from({ length: 34 }, (_, i) => {
        const a = (i / 34) * Math.PI * 2;
        const wob = 1 + 0.1 * Math.sin(a * 3 + li * 1.7);
        return [
          cx + Math.cos(a) * 0.47 * wob,
          Math.sin(a) * 0.3 * wob + 0.035 * Math.sin(a * 2 + li),
          0.4 + 0.045 * Math.cos(a * 2 + li * 2.1),
        ] as V3;
      }));
    }, [dividing]);
    return (
      <group position={p} scale={s} rotation={rot}>
        {loops.map((pts, i) => (
          <Loft key={i} pts={[...pts, pts[0]]}
            radii={pts.map(() => 0.052).concat(0.052)}
            c="#f59e0b" rough={0.38} seg={96} radial={9} noise={0.02} seed={240 + i}
            capStart={false} capEnd={false} />
        ))}
      </group>
    );
  };

export const Bacterium24: React.FC<{
  p?: V3; s?: number; rot?: V3; dividing?: boolean; showDna?: boolean; seed?: number;
}> = ({ p = [0, 0, 0], s = 1, rot, dividing = true, showDna = true, seed = 24 }) => {
  const axis: V3[] = dividing
    ? [[-1.72, 0.05, 0], [-1.34, -0.02, 0], [-0.86, 0.03, 0], [-0.38, -0.01, 0],
       [0, 0, 0], [0.38, 0.01, 0], [0.86, -0.03, 0], [1.34, 0.02, 0], [1.72, -0.04, 0]]
    : [[-1.18, 0.04, 0], [-0.78, -0.02, 0], [-0.3, 0.03, 0], [0.3, -0.02, 0],
       [0.78, 0.02, 0], [1.18, -0.03, 0]];
  const radii = dividing
    ? [0.07, 0.47, 0.62, 0.57, 0.29, 0.57, 0.62, 0.47, 0.07]
    : [0.07, 0.48, 0.58, 0.58, 0.48, 0.07];
  const pili = useMemo<[V3, V3][]>(() => {
    const rnd = seeded(seed * 131 + 7);
    const half = dividing ? 1.62 : 1.1;
    return Array.from({ length: 40 }, () => {
      const x = -half + rnd() * half * 2;
      // bán kính thân nội suy đúng hồ sơ trục (pili bám sát mặt thân,
      // kể cả eo thắt giữa và hai cực thuôn)
      const prof: [number, number][] = dividing
        ? [[-1.72, 0.07], [-1.34, 0.47], [-0.86, 0.62], [-0.38, 0.57], [0, 0.29],
           [0.38, 0.57], [0.86, 0.62], [1.34, 0.47], [1.72, 0.07]]
        : [[-1.18, 0.07], [-0.78, 0.48], [-0.3, 0.58], [0.3, 0.58], [0.78, 0.48], [1.18, 0.07]];
      let lobe = prof[prof.length - 1][1];
      for (let k = 0; k < prof.length - 1; k++) {
        if (x >= prof[k][0] && x <= prof[k + 1][0]) {
          const f = (x - prof[k][0]) / (prof[k + 1][0] - prof[k][0]);
          lobe = prof[k][1] + (prof[k + 1][1] - prof[k][1]) * f;
          break;
        }
      }
      const a = rnd() * Math.PI * 2;
      const from: V3 = [x, Math.cos(a) * lobe * 0.94, Math.sin(a) * lobe * 0.94];
      const to: V3 = [x + (rnd() - 0.5) * 0.14,
        Math.cos(a) * (lobe + 0.2), Math.sin(a) * (lobe + 0.2)];
      return [from, to];
    });
  }, [dividing, seed]);
  const ribo = useMemo(() => {
    const rnd = seeded(seed * 77 + 3);
    const half = dividing ? 1.45 : 0.95;
    return Array.from({ length: 22 }, (_, i) => ({
      p: [-half + rnd() * half * 2, (rnd() - 0.5) * 0.62, 0.3 + rnd() * 0.14] as V3,
      seed: seed * 10 + i,
    }));
  }, [dividing, seed]);
  // MỘT sợi roi duy nhất ở cực trái, lượn sóng trong một mặt phẳng
  const flagellum = useMemo<V3[]>(() => Array.from({ length: 26 }, (_, i) => {
    const u = i / 25;
    return [-1.7 - u * 1.62,
      0.05 + Math.sin(u * Math.PI * 3.1) * 0.2 * (0.2 + u * 0.95),
      0.03 * Math.sin(u * Math.PI * 2)] as V3;
  }), []);
  return (
    <group position={p} scale={s} rotation={rot}>
      {/* vỏ bao trong mờ ngoài cùng */}
      <Loft pts={axis} radii={radii.map(r => r * 1.14 + 0.015)} c="#99f6e4" o={0.24}
        rough={0.28} seg={72} radial={22} noise={0.035} seed={seed + 1} />
      {/* thân hai thuỳ thắt giữa */}
      <Loft pts={axis} radii={radii} c="#0d9488" o={0.88} rough={0.42}
        seg={72} radial={22} noise={0.045} seed={seed} stripe={7} />
      {/* vách ngăn đang hình thành ở eo thắt */}
      {dividing && (
        <Loft pts={[[0, -0.3, 0.06], [0.01, 0, 0.1], [0, 0.3, 0.06]]}
          radii={[0.045, 0.06, 0.045]} c="#ccfbf1" rough={0.45}
          seg={24} radial={9} noise={0.03} seed={seed + 2} />
      )}
      <Strands pairs={pili} r={0.013} c="#5eead4" sag={0.012} />
      {ribo.map((r, i) => (
        <ProteinBlob key={i} p={r.p} r={0.042} c="#fde68a" c2="#fef3c7"
          seed={r.seed} amp={0.16} cleft={0.1} />
      ))}
      {dividing && (
        <Loft pts={flagellum}
          radii={flagellum.map((_, i) => 0.042 * (1 - (i / 25) * 0.62))}
          c="#14b8a6" rough={0.45} seg={80} radial={8} noise={0.02} seed={seed + 3} />
      )}
      {showDna && <DnaLoops24 dividing={dividing} />}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Chồi thuỷ tức: chồi lớn dính thân, có miệng + tua nhỏ ở đầu chồi    */
/* (đặt chồng đúng vị trí chồi của HydraReal, cùng hệ toạ độ cục bộ)   */
/* ------------------------------------------------------------------ */
export const HydraBud24: React.FC<{ p?: V3; s?: number; rot?: V3 }> =
  ({ p = [0, 0, 0], s = 1, rot }) => {
    const tentacles = useMemo(() => Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * Math.PI * 2 + 0.4;
      const dx = Math.cos(a), dy = Math.sin(a);
      return {
        pts: [[1.08 + dx * 0.1, 0.14 + dy * 0.1, 0.24],
              [1.08 + dx * 0.34, 0.14 + dy * 0.34 + 0.08, 0.3],
              [1.08 + dx * 0.55, 0.14 + dy * 0.52 + 0.16, 0.32]] as V3[],
        seed: 260 + i,
      };
    }), []);
    return (
      <group position={p} scale={s} rotation={rot}>
        {/* thân chồi mọc từ thành cơ thể mẹ, gốc chồi liền với thân mẹ */}
        <Loft pts={[[0.34, -0.66, 0.14], [0.66, -0.42, 0.18], [0.92, -0.12, 0.21], [1.08, 0.12, 0.23]]}
          radii={[0.21, 0.19, 0.155, 0.11]} c="#f472b6" o={0.94} rough={0.46}
          seg={44} radial={16} noise={0.04} seed={258} />
        <Loft pts={[[0.44, -0.56, 0.24], [0.72, -0.34, 0.28], [0.96, -0.06, 0.3]]}
          radii={[0.11, 0.1, 0.07]} c="#fdf2f8" o={0.85} rough={0.55}
          seg={32} radial={12} noise={0.03} seed={259} />
        <Lumen center={[1.1, 0.17, 0.26]} normal={[0.45, 0.85, 0.25]}
          radius={0.085} wallC="#f9a8d4" lumenC="#831843" />
        {tentacles.map((t, i) => (
          <Loft key={i} pts={t.pts} radii={[0.04, 0.03, 0.012]} c="#f472b6"
            rough={0.48} seg={32} radial={9} noise={0.04} seed={t.seed} />
        ))}
      </group>
    );
  };

/* ------------------------------------------------------------------ */
/* Sao biển phân mảnh: một cánh đang tái sinh (ngắn, nhạt) + mảnh rời  */
/* đang mọc đĩa trung tâm và cánh mới                                  */
/* ------------------------------------------------------------------ */
export const StarfishRegen24: React.FC<{ p?: V3; s?: number; rot?: V3 }> =
  ({ p = [0, 0, 0], s = 1, rot }) => {
    const arms = useMemo(() => [90, 162, 234, 306, 18].map((deg, i) => {
      const a = (deg * Math.PI) / 180;
      const regen = deg === 306; // cánh dưới-phải đang mọc lại
      const len = regen ? 0.58 : 1.08;
      const dir: V3 = [Math.cos(a), Math.sin(a), 0];
      const pts: V3[] = [
        [dir[0] * 0.12, dir[1] * 0.12, 0],
        [dir[0] * len * 0.55, dir[1] * len * 0.55, 0.03],
        [dir[0] * len, dir[1] * len, 0.06],
      ];
      const tubercles = Array.from({ length: regen ? 3 : 6 }, (_, k) => {
        const u = 0.3 + (k / 6) * 0.62;
        const side = (k % 2 ? 1 : -1) * 0.09 * (1 - u * 0.6);
        return {
          p: [dir[0] * len * u - dir[1] * side,
              dir[1] * len * u + dir[0] * side, 0.16 - u * 0.09] as V3,
          seed: 280 + i * 8 + k,
        };
      });
      return { pts, regen, tubercles, seed: 270 + i };
    }), []);
    return (
      <group position={p} scale={s} rotation={rot}>
        {arms.map((arm, i) => (
          <group key={i}>
            <Loft pts={arm.pts}
              radii={arm.regen
                ? [[0.14, 0.27], [0.12, 0.21], [0.07, 0.1]]
                : [[0.16, 0.31], [0.13, 0.23], [0.05, 0.07]]}
              c={arm.regen ? '#fbbf24' : '#ea580c'} rough={0.58}
              seg={44} radial={16} noise={0.06} seed={arm.seed} />
            {/* rãnh giữa cánh */}
            <Loft pts={arm.pts.map((q, k) => [q[0], q[1], q[2] + [0.15, 0.12, 0.05][k]] as V3)}
              radii={[0.028, 0.024, 0.012]} c={arm.regen ? '#f59e0b' : '#9a3412'}
              rough={0.6} seg={36} radial={8} noise={0.03} seed={arm.seed + 20} />
            {arm.tubercles.map((t, k) => (
              <ProteinBlob key={k} p={t.p} r={0.052} c="#ffedd5" c2="#fdba74"
                seed={t.seed} amp={0.18} cleft={0.08} />
            ))}
          </group>
        ))}
        {/* đĩa trung tâm + tấm sàng (madreporite) */}
        <TissueBlob p={[0, 0, 0.02]} r={0.44} c="#f97316" s={[1, 1, 0.46]} seed={276} rough={0.58} />
        <ProteinBlob p={[0.16, 0.18, 0.22]} r={0.09} c="#fef3c7" c2="#fde68a"
          seed={277} amp={0.14} cleft={0.1} />
        {/* mảnh cánh rời ở dưới-trái, đang tái sinh đĩa + cánh mới */}
        <group position={[-1.02, -1.18, 0]} rotation={[0, 0, 0.7]}>
          <Loft pts={[[0, 0, 0], [0.42, 0.04, 0.02], [0.82, 0.1, 0.04]]}
            radii={[[0.13, 0.24], [0.11, 0.18], [0.05, 0.07]]}
            c="#ea580c" rough={0.58} seg={40} radial={16} noise={0.06} seed={278} />
          <TissueBlob p={[-0.08, 0, 0.03]} r={0.24} c="#fbbf24" s={[1, 1, 0.5]} seed={279} rough={0.55} />
          {[-0.7, 0.15, 1.0].map((a, i) => (
            <Loft key={i}
              pts={[[-0.08, 0, 0.02],
                    [-0.08 + Math.cos(a + 2.6) * 0.3, Math.sin(a + 2.6) * 0.3, 0.05],
                    [-0.08 + Math.cos(a + 2.6) * 0.48, Math.sin(a + 2.6) * 0.48, 0.07]]}
              radii={[[0.07, 0.13], [0.06, 0.1], [0.03, 0.05]]}
              c="#fbbf24" rough={0.55} seg={32} radial={12} noise={0.05} seed={290 + i} />
          ))}
        </group>
      </group>
    );
  };

/* ------------------------------------------------------------------ */
/* Giao tử đực: đầu có thể đỉnh, đoạn giữa ti thể, MỘT roi bơi         */
/* Đầu hướng +x (bơi về phía trứng đặt bên phải).                      */
/* ------------------------------------------------------------------ */
export const Sperm24: React.FC<{ p?: V3; s?: number; rot?: V3 }> =
  ({ p = [0, 0, 0], s = 1, rot }) => {
    const flagellum = useMemo<V3[]>(() => Array.from({ length: 26 }, (_, i) => {
      const u = i / 25;
      return [-0.92 - u * 1.42,
        Math.sin(u * Math.PI * 2.7) * 0.17 * (0.25 + u * 0.9),
        0.02 * Math.sin(u * Math.PI * 2)] as V3;
    }), []);
    const mito = useMemo(() => Array.from({ length: 9 }, (_, i) => {
      const a = i * 2.2;
      return { p: [-0.52 - i * 0.045, Math.cos(a) * 0.1, 0.06 + Math.sin(a) * 0.05] as V3, seed: 310 + i };
    }), []);
    return (
      <group position={p} scale={s} rotation={rot}>
        {/* đầu thuôn nhọn phía trước */}
        <Loft pts={[[-0.48, 0, 0], [-0.24, 0.01, 0], [0.04, 0, 0], [0.3, 0, 0], [0.5, 0, 0]]}
          radii={[[0.1, 0.13], [0.17, 0.22], [0.18, 0.24], [0.12, 0.16], [0.02, 0.03]]}
          c="#38bdf8" o={0.92} rough={0.36} seg={48} radial={18} noise={0.035} seed={301} />
        {/* nhân đậm trong đầu + thể đỉnh ở mũi */}
        <ProteinBlob p={[0.02, 0, 0.1]} r={0.19} c="#1d4ed8" c2="#60a5fa"
          s={[1.25, 0.95, 0.7]} seed={302} amp={0.1} cleft={0.06} />
        <Loft pts={[[0.24, 0, 0.05], [0.42, 0, 0.05], [0.54, 0, 0.04]]}
          radii={[[0.1, 0.13], [0.07, 0.09], [0.015, 0.02]]}
          c="#f472b6" rough={0.4} seg={28} radial={14} noise={0.03} seed={303} />
        {/* đoạn giữa chứa ti thể xoắn quanh trục */}
        <Loft pts={[[-0.46, 0, 0], [-0.68, 0.01, 0], [-0.94, 0, 0]]}
          radii={[0.13, 0.145, 0.07]} c="#f59e0b" o={0.9} rough={0.45}
          seg={36} radial={14} noise={0.04} seed={304} />
        {mito.map((m, i) => (
          <ProteinBlob key={i} p={m.p} r={0.062} c="#d97706" c2="#fbbf24"
            seed={m.seed} amp={0.16} cleft={0.12} />
        ))}
        <Loft pts={flagellum}
          radii={flagellum.map((_, i) => 0.04 * (1 - (i / 25) * 0.66))}
          c="#0284c7" rough={0.42} seg={80} radial={8} noise={0.02} seed={305} />
      </group>
    );
  };

/* ------------------------------------------------------------------ */
/* Giao tử cái + hợp tử: màng trong suốt, tế bào chất hạt, nhân        */
/* Hợp tử có hai tiền nhân chạm nhau (đực xanh, cái hồng).             */
/* ------------------------------------------------------------------ */
const Corona: React.FC<{ r: number; seed: number }> = ({ r, seed }) => {
  const cells = useMemo(() => {
    const rnd = seeded(seed);
    return Array.from({ length: 20 }, (_, i) => {
      const a = (i / 20) * Math.PI * 2 + rnd() * 0.16;
      const rr = r * (1.04 + rnd() * 0.1);
      return {
        from: [Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.88, 0.12] as V3,
        p: [Math.cos(a) * rr, Math.sin(a) * rr * 0.94, 0.14 + rnd() * 0.1] as V3,
        seed: seed + i,
      };
    });
  }, [r, seed]);
  return (
    <group>
      <Strands pairs={cells.map(c => [c.from, c.p])} r={0.016} c="#f9a8d4" sag={0.01} />
      {cells.map((c, i) => (
        <ProteinBlob key={i} p={c.p} r={0.085} c="#fbcfe8" c2="#f472b6"
          seed={c.seed} amp={0.15} cleft={0.08} />
      ))}
    </group>
  );
};

const YolkGranules: React.FC<{ seed: number; n?: number }> = ({ seed, n = 26 }) => {
  const items = useMemo(() => {
    const rnd = seeded(seed);
    return Array.from({ length: n }, (_, i) => {
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 0.58;
      return {
        p: [Math.cos(a) * rr, Math.sin(a) * rr * 0.9, 0.42 + rnd() * 0.18] as V3,
        seed: seed + i,
      };
    });
  }, [seed, n]);
  return (
    <group>
      {items.map((g, i) => (
        <ProteinBlob key={i} p={g.p} r={0.055} c="#f59e0b" c2="#fde68a"
          seed={g.seed} amp={0.16} cleft={0.1} />
      ))}
    </group>
  );
};

export const Ovum24: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <ProteinBlob r={0.8} c="#fbbf24" c2="#f59e0b" s={[1, 0.94, 0.8]}
      seed={321} amp={0.07} cleft={0.03} o={0.94} />
    <YolkGranules seed={330} />
    {/* nhân trứng lệch tâm + hạch nhân */}
    <ProteinBlob p={[-0.18, 0.16, 0.34]} r={0.31} c="#db2777" c2="#f9a8d4"
      s={[1, 0.95, 0.72]} seed={322} amp={0.09} cleft={0.05} />
    <ProteinBlob p={[-0.18, 0.2, 0.58]} r={0.11} c="#831843" c2="#be185d"
      seed={323} amp={0.12} cleft={0.08} />
    {/* màng trong suốt bao ngoài + lớp tế bào hạt quanh trứng */}
    <ProteinBlob r={0.94} c="#fbcfe8" c2="#f9a8d4" s={[1, 0.95, 0.82]}
      seed={324} amp={0.045} cleft={0.02} o={0.34} />
    <Corona r={0.98} seed={340} />
    {/* thể cực nhỏ ở cực trên, trong màng */}
    <ProteinBlob p={[0.34, 0.72, 0.3]} r={0.13} c="#f472b6" c2="#fbcfe8"
      seed={325} amp={0.13} cleft={0.08} />
  </group>
);

export const Zygote24: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <ProteinBlob r={0.82} c="#fda4af" c2="#f472b6" s={[1, 0.95, 0.8]}
      seed={351} amp={0.07} cleft={0.03} o={0.94} />
    <YolkGranules seed={360} n={20} />
    {/* hai tiền nhân chạm nhau ở trung tâm: đực xanh, cái hồng */}
    <ProteinBlob p={[-0.27, 0.05, 0.36]} r={0.3} c="#2563eb" c2="#93c5fd"
      s={[1, 0.96, 0.72]} seed={352} amp={0.09} cleft={0.05} />
    <ProteinBlob p={[0.28, -0.03, 0.36]} r={0.3} c="#db2777" c2="#f9a8d4"
      s={[1, 0.96, 0.72]} seed={353} amp={0.09} cleft={0.05} />
    {/* sợi nhiễm sắc thể cuộn trong từng tiền nhân */}
    {[-0.27, 0.28].map((cx, i) => (
      <Loft key={i}
        pts={Array.from({ length: 16 }, (_, k) => {
          const a = (k / 15) * Math.PI * 3.4 + i * 1.3;
          return [cx + Math.cos(a) * 0.15, (i ? -0.03 : 0.05) + Math.sin(a) * 0.13,
            0.62 + 0.02 * Math.sin(a * 2)] as V3;
        })}
        radii={Array.from({ length: 16 }, () => 0.026)}
        c={i ? '#831843' : '#1e3a8a'} rough={0.45} seg={64} radial={7}
        noise={0.02} seed={354 + i} capStart={false} capEnd={false} />
    ))}
    <ProteinBlob r={0.96} c="#fbcfe8" c2="#f9a8d4" s={[1, 0.95, 0.82]}
      seed={355} amp={0.045} cleft={0.02} o={0.32} />
    <Corona r={1.0} seed={370} />
    <ProteinBlob p={[0.36, 0.74, 0.3]} r={0.13} c="#f472b6" c2="#fbcfe8"
      seed={356} amp={0.13} cleft={0.08} />
  </group>
);

/* ------------------------------------------------------------------ */
/* Gò đất hữu cơ dưới nấm / cây (không khối hộp, không bảng)           */
/* ------------------------------------------------------------------ */
export const SoilMound24: React.FC<{ p?: V3; w?: number; seed?: number }> =
  ({ p = [0, 0, 0], w = 2.2, seed = 381 }) => {
    const stones = useMemo(() => {
      const rnd = seeded(seed);
      return Array.from({ length: 16 }, (_, i) => ({
        p: [(rnd() - 0.5) * w * 0.92, 0.1 + rnd() * 0.1, 0.3 + rnd() * 0.25] as V3,
        r: 0.05 + rnd() * 0.06,
        seed: seed + i,
      }));
    }, [w, seed]);
    return (
      <group position={p}>
        <TissueBlob p={[0, 0, 0]} r={0.62} c="#7c5a36" s={[w / 1.24, 0.42, 0.85]}
          seed={seed} rough={0.95} />
        <TissueBlob p={[-w * 0.28, 0.08, 0.12]} r={0.4} c="#8a6a44" s={[1.3, 0.4, 0.8]}
          seed={seed + 30} rough={0.95} />
        {stones.map((st, i) => (
          <ProteinBlob key={i} p={st.p} r={st.r} c="#a98a5f" c2="#6b4c2e"
            seed={st.seed} amp={0.2} cleft={0.06} />
        ))}
      </group>
    );
  };
