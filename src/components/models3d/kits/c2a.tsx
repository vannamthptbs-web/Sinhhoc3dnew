/**
 * Kit cụm 2 đợt 3 (b11_m14 khái quát cảm ứng): não + tuỷ sống GLB thật
 * và động vật thần kinh lưới/chuỗi hạch/ống tự dựng.
 *
 * GLB (public/models/brain.glb.b64, spinal.glb.b64) — Human Reference
 * Atlas, 3D Reference Object Library (HuBMAP Consortium), CC BY 4.0:
 * - brain: VH_Male/v1.2/Allen_M_Brain.glb (11.977.312 byte, ~656 nghìn
 *   tam giác) weld → simplify ratio 0,032 → meshopt: 612.580 byte,
 *   32.229 tam giác, giữ tên nút từng vùng não Allen.
 * - spinal: VH_Male/v1.2/VH_M_Spinal_Cord.glb (489.992 byte, 16.358 tam
 *   giác) weld → simplify 0,5 → meshopt: 105.928 byte, 8.162 tam giác,
 *   giữ tên đoạn tuỷ C1…S. Cùng hệ toạ độ HRA với não nên chồng khít.
 * Tải lười + cache một lần qua OrganGLB (kit organ).
 */
import React from 'react';
import { OrganGLB, Loft, Membrane, OrganPartStyle, V3 } from './organ';
import { Mass, Tube1, Granules, surfaceGranules } from './c1c';
import { SkinHeadReal } from './c2r4';

export type { V3 };

/* Não Allen: màu mô theo vùng — vỏ não hồng xám, cấu trúc sâu sẫm hơn,
   tiểu não/thân não (nếu có nút) kem hồng; loang noise qua tissueMaterial */
function brainPart(name: string): OrganPartStyle {
  const n = name.toLowerCase();
  if (n.includes('cerebell') || n.includes('pons') || n.includes('medulla') || n.includes('midbrain'))
    return { id: 'processing', c: '#d9a08e', rough: 0.46, noiseScale: 46 };
  if (n.includes('thalamus') || n.includes('hypothalamus') || n.includes('caudate') ||
      n.includes('putamen') || n.includes('pallid') || n.includes('amygdala') || n.includes('hippocamp'))
    return { id: 'processing', c: '#c47f8d', rough: 0.44, noiseScale: 52 };
  if (n.includes('olfactory') || n.includes('piriform'))
    return { id: 'processing', c: '#e0aa96', rough: 0.48, noiseScale: 46 };
  return { id: 'processing', c: '#d99aa4', rough: 0.44, noiseScale: 40, emissive: 0.055 };
}

function spinalPart(): OrganPartStyle {
  return { id: 'processing', c: '#eec9a8', rough: 0.42, noiseScale: 60, emissive: 0.06 };
}

/** Não thật Allen (HRA CC BY 4.0), tâm hộp bao [0; 0,830; −0,001] m.
    scale ~17 → rộng ~2,3 đơn vị cảnh. */
export const BrainGLB: React.FC<{ scale?: number; offset?: V3; rotation?: V3; partOverride?: string }> = ({
  scale = 17, offset = [0, 0, 0], rotation = [0, 0, 0], partOverride,
}) => (
  <OrganGLB
    url={`${import.meta.env.BASE_URL}models/brain.glb.b64`}
    mapPart={brainPart}
    center={[0, 0.83, -0.001]}
    scale={scale}
    offset={offset}
    rotation={rotation}
    partOverride={partOverride}
  />
);

/** Tuỷ sống thật HRA (CC BY 4.0) cùng hệ toạ độ với não: khi đặt
    center=[0,0,0] và cùng scale/offset với BrainGLB căn theo gốc HRA,
    tuỷ nối đúng dưới não. Mặc định căn tâm riêng để hiện độc lập. */
export const SpinalGLB: React.FC<{ scale?: number; offset?: V3; rotation?: V3; partOverride?: string; center?: V3 }> = ({
  scale = 17, offset = [0, 0, 0], rotation = [0, 0, 0], partOverride, center,
}) => (
  <OrganGLB
    url={`${import.meta.env.BASE_URL}models/spinal.glb.b64`}
    mapPart={spinalPart}
    center={center ?? [-0.003, 0.517, -0.042]}
    scale={scale}
    offset={offset}
    rotation={rotation}
    partOverride={partOverride}
  />
);

/** Não + tuỷ sống chồng đúng giải phẫu HRA (thần kinh ống người):
    gốc toạ độ chung, não ở trên, tuỷ chạy xuống lưng. */
export const BrainSpinalGLB: React.FC<{ scale?: number; offset?: V3; partOverride?: string }> = ({
  scale = 5.2, offset = [0, 0, 0], partOverride,
}) => (
  <group>
    <OrganGLB
      url={`${import.meta.env.BASE_URL}models/brain.glb.b64`}
      mapPart={brainPart}
      center={[0, 0.56, -0.02]}
      scale={scale}
      offset={offset}
      partOverride={partOverride}
    />
    <OrganGLB
      url={`${import.meta.env.BASE_URL}models/spinal.glb.b64`}
      mapPart={spinalPart}
      center={[0, 0.56, -0.02]}
      scale={scale}
      offset={offset}
      partOverride={partOverride}
    />
  </group>
);

/* ------------------------------------------------------------------ */
/* Thuỷ tức: thân ống trong mờ, tua miệng có tế bào gai, lưới thần kinh */
/* ------------------------------------------------------------------ */
export const HydraReal: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    {/* Đế bám + thân trụ loe miệng, thành trong mờ thấy khoang tiêu hoá */}
    <Loft pts={[[0, -1.25, 0], [0.03, -0.7, 0.02], [-0.02, 0, 0], [0.02, 0.62, -0.02], [0, 1.02, 0]]}
      radii={[[0.34, 0.3], [0.3, 0.27], [0.27, 0.24], [0.3, 0.27], [0.4, 0.36]]}
      c="#a8d8c8" o={0.62} rough={0.32} seg={56} radial={22} noise={0.05} seed={501} clearcoat={0.9} />
    <Loft pts={[[0, -1.15, 0], [0.02, -0.4, 0.01], [0, 0.4, 0], [0, 0.95, 0]]}
      radii={[0.17, 0.15, 0.14, 0.2]} c="#7ab89a" o={0.55} rough={0.4} seg={44} radial={16} noise={0.06} seed={502} />
    {/* Lưới thần kinh: sợi vàng chạy dọc + vòng nối quanh thân */}
    {[0, 1, 2, 3, 4, 5].map(i => {
      const a = (i / 6) * Math.PI * 2;
      const x = Math.cos(a) * 0.3, z = Math.sin(a) * 0.27;
      return (
        <Tube1 key={`d${i}`} pts={[[x * 0.9, -1.1, z * 0.9], [x, -0.3, z], [x * 0.95, 0.45, z * 0.95], [x * 1.15, 1.0, z * 1.15]]}
          r={0.022} c="#facc15" c2="#fde68a" seg={40} radial={7} seed={510 + i} />
      );
    })}
    {[-0.75, -0.15, 0.45].map((y, i) => (
      <Tube1 key={`v${i}`} pts={Array.from({ length: 13 }, (_, k) => {
        const a = (k / 12) * Math.PI * 2;
        return [Math.cos(a) * 0.31, y + Math.sin(a * 3) * 0.04, Math.sin(a) * 0.28] as V3;
      })} r={0.018} c="#f59e0b" c2="#fbbf24" seg={64} radial={7} seed={520 + i} />
    ))}
    {/* Tua miệng: 7 tua cong có hạt tế bào gai dọc tua */}
    {[0, 1, 2, 3, 4, 5, 6].map(i => {
      const a = (i / 7) * Math.PI * 2 + 0.3;
      const dx = Math.cos(a), dz = Math.sin(a) * 0.8;
      return (
        <group key={`t${i}`}>
          <Tube1 pts={[[dx * 0.3, 1.02, dz * 0.3], [dx * 0.75, 1.45, dz * 0.75], [dx * 1.05, 1.25, dz * 1.05], [dx * 1.2, 0.82, dz * 1.2]]}
            r={0.055} c="#8fd0b8" c2="#c2ead8" profile={u => 1 - u * 0.55} seg={44} radial={10} seed={530 + i} />
          <Granules items={surfaceGranules(10, 0.09, '#e8f6ee', 540 + i, 0.6, 1.1, 0.8)
            .map(g => ({ ...g, p: [dx * (0.55 + Math.abs(g.p[1]) * 0.5), 1.35 + g.p[1] * 0.35, dz * (0.55 + Math.abs(g.p[0]) * 0.4)] as V3 }))}
            r={0.045} />
        </group>
      );
    })}
    {/* Chồi con bên thân */}
    <Loft pts={[[0.24, -0.35, 0.12], [0.55, -0.15, 0.2], [0.78, 0.12, 0.24]]}
      radii={[0.13, 0.11, 0.15]} c="#a8d8c8" o={0.7} rough={0.35} seg={36} radial={14} noise={0.05} seed={555} clearcoat={0.85} />
  </group>
);

/* ------------------------------------------------------------------ */
/* Giun dẹp: thân lá dẹt, mắt đốm, chuỗi hạch bậc thang dọc thân       */
/* ------------------------------------------------------------------ */
export const FlatwormReal: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    <Loft pts={[[0, 1.55, 0], [0.04, 0.8, 0.02], [-0.03, 0, 0], [0.03, -0.8, -0.02], [0, -1.6, 0]]}
      radii={[[0.52, 0.13], [0.62, 0.15], [0.58, 0.14], [0.42, 0.12], [0.1, 0.05]]}
      c="#b08968" rough={0.5} seg={64} radial={24} noise={0.06} seed={601} clearcoat={0.7} />
    {/* Ruột phân nhánh sẫm hiện qua thân */}
    {[0.55, 0.1, -0.35, -0.8].map((y, i) => (
      <group key={i}>
        <Tube1 pts={[[0, y + 0.3, 0.13], [0.3, y + 0.05, 0.14], [0.48, y - 0.25, 0.12]]}
          r={0.045} c="#6a4a2e" c2="#8a6544" profile={u => 1 - u * 0.5} seg={32} radial={8} seed={610 + i} />
        <Tube1 pts={[[0, y + 0.3, 0.13], [-0.3, y + 0.05, 0.14], [-0.48, y - 0.25, 0.12]]}
          r={0.045} c="#6a4a2e" c2="#8a6544" profile={u => 1 - u * 0.5} seg={32} radial={8} seed={614 + i} />
      </group>
    ))}
    {/* Hạch não đôi + 2 dây thần kinh dọc + thanh ngang bậc thang */}
    <Mass p={[-0.17, 1.32, 0.16]} r={0.14} c="#facc15" c2="#fde68a" s={[1, 1.3, 0.6]} seed={620} amp={0.1} />
    <Mass p={[0.17, 1.32, 0.16]} r={0.14} c="#facc15" c2="#fde68a" s={[1, 1.3, 0.6]} seed={621} amp={0.1} />
    {[-0.2, 0.2].map((x, i) => (
      <Tube1 key={i} pts={[[x, 1.3, 0.17], [x * 1.15, 0.5, 0.17], [x, -0.4, 0.16], [x * 0.6, -1.35, 0.12]]}
        r={0.038} c="#f59e0b" c2="#fbbf24" profile={u => 1 - u * 0.4} seg={56} radial={8} seed={622 + i} />
    ))}
    {[0.95, 0.55, 0.15, -0.25, -0.65, -1.0].map((y, i) => (
      <Tube1 key={`r${i}`} pts={[[-0.21, y, 0.17], [0, y - 0.03, 0.18], [0.21, y, 0.17]]}
        r={0.024} c="#fbbf24" c2="#fde68a" seg={24} radial={7} seed={630 + i} />
    ))}
    {/* Đốm mắt đen trên đầu */}
    <Mass p={[-0.2, 1.52, 0.13]} r={0.07} c="#1f2937" c2="#374151" s={[1, 1.25, 0.55]} seed={640} amp={0.08} rough={0.3} />
    <Mass p={[0.2, 1.52, 0.13]} r={0.07} c="#1f2937" c2="#374151" s={[1, 1.25, 0.55]} seed={641} amp={0.08} rough={0.3} />
  </group>
);

/* ------------------------------------------------------------------ */
/* Người thần kinh ống: bóng đầu–thân trong mờ + não/tuỷ GLB + dây TK  */
/* ------------------------------------------------------------------ */
export const HumanTubeReal: React.FC<{ p?: V3; s?: number; partOverride?: string }> = ({ p = [0, 0, 0], s = 1, partOverride }) => (
  <group position={p} scale={s}>
    {/* Đầu thật: da FMA7163 chỉ phần đầu, giảm mạnh (BodyParts3D, kit
        c2r4) trong mờ thay đầu loft tự nặn; cổ + thân trên giữ bóng loft */}
    <SkinHeadReal p={[0, 1.66, 0.02]} rot={[0, -0.35, 0]} partId={partOverride} />
    <Loft pts={[[0, 0.98, 0], [0, 0.35, 0.02], [0, -0.45, 0.02], [0, -1.25, 0]]}
      radii={[[0.34, 0.3], [0.78, 0.42], [0.7, 0.4], [0.55, 0.36]]}
      c="#e8c39a" o={0.3} rough={0.4} seg={48} radial={24} noise={0.02} seed={702} clearcoat={0.55} />
    {/* Tay buông hai bên thân */}
    {[-1, 1].map(side => (
      <Loft key={side} pts={[[side * 0.72, 0.42, 0.02], [side * 0.92, -0.25, 0.06], [side * 0.95, -0.95, 0.1], [side * 0.9, -1.45, 0.14]]}
        radii={[0.21, 0.17, 0.14, 0.11]} c="#e8c39a" o={0.32} rough={0.4} seg={44} radial={16} noise={0.03} seed={703 + side} />
    ))}
    {/* Não + tuỷ thật chồng đúng toạ độ HRA, phóng vừa bóng người */}
    <BrainGLB scale={5.2} offset={[0, 1.74, 0.02]} rotation={[0, -0.35, 0]} partOverride={partOverride} />
    <SpinalGLB scale={4.6} offset={[0, -0.25, -0.05]} partOverride={partOverride} />
    {/* Dây thần kinh ngoại biên toả từ tuỷ ra tay/thân */}
    {[0.55, 0.05, -0.45, -0.95].map((y, i) => (
      <group key={i}>
        <Tube1 pts={[[0.06, y, -0.02], [0.45, y - 0.14, 0.05], [0.82, y - 0.34, 0.1]]}
          r={0.03} c="#facc15" c2="#fde68a" profile={u => 1 - u * 0.45} seg={36} radial={8} seed={710 + i} />
        <Tube1 pts={[[-0.06, y, -0.02], [-0.45, y - 0.14, 0.05], [-0.82, y - 0.34, 0.1]]}
          r={0.03} c="#facc15" c2="#fde68a" profile={u => 1 - u * 0.45} seg={36} radial={8} seed={714 + i} />
      </group>
    ))}
  </group>
);

/* ------------------------------------------------------------------ */
/* Bàn tay rụt khỏi vật nóng (phản xạ): cổ tay–bàn tay–4 ngón cong    */
/* có khớp, móng; ngón cái đối diện; hơi nóng dưới đầu ngón.          */
/* Trục local: đầu ngón hướng -x (về vật nóng), cổ tay ở +x.          */
/* ------------------------------------------------------------------ */
export const HandWithdraw: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => {
  const skin = '#e8b48f', skin2 = '#f4cdaa';
  // 4 ngón: gốc ở mép bàn tay, cong dần xuống khi rụt lại
  const fingers: { y: number; len: number; r: number; curl: number }[] = [
    { y: 0.34, len: 0.78, r: 0.085, curl: 0.3 },
    { y: 0.13, len: 0.88, r: 0.09, curl: 0.36 },
    { y: -0.09, len: 0.8, r: 0.085, curl: 0.4 },
    { y: -0.29, len: 0.62, r: 0.075, curl: 0.44 },
  ];
  const jointBump = (u: number) =>
    (1 - u * 0.38) * (1
      + 0.13 * Math.exp(-((u - 0.36) ** 2) / 0.004)
      + 0.11 * Math.exp(-((u - 0.66) ** 2) / 0.004)
      - 0.07 * Math.exp(-((u - 0.5) ** 2) / 0.003));
  return (
    <group position={p} scale={s} rotation={rot}>
      {/* cẳng tay + cổ tay thuôn, tay áo ở đầu xa */}
      <Tube1 pts={[[1.3, 0.62, -0.04], [0.88, 0.42, -0.02], [0.5, 0.24, 0]]}
        r={0.27} c={skin} c2={skin2} rough={0.55}
        profile={u => 1.12 - u * 0.34} seg={40} radial={16} noise={0.012} seed={901} />
      <Tube1 pts={[[1.42, 0.68, -0.05], [1.18, 0.56, -0.04]]}
        r={0.31} c="#2f6f8f" c2="#3d86a8" rough={0.8}
        profile={u => 1.05 - u * 0.1} seg={20} radial={16} noise={0.02} seed={902} />
      {/* bàn tay dẹt + mô cái (thenar) phình ở gốc ngón cái */}
      <Mass p={[0.18, 0.05, 0]} r={0.44} c={skin} c2={skin2} s={[1.2, 1.02, 0.46]}
        seed={903} amp={0.045} rough={0.55} />
      <Mass p={[0.02, -0.3, 0.08]} r={0.24} c={skin} c2={skin2} s={[1.25, 0.9, 0.55]}
        rot={[0, 0, -0.5]} seed={904} amp={0.05} rough={0.55} />
      {/* đốt ngón tay cong, khớp phình, móng ở mặt lưng đầu ngón */}
      {fingers.map((f, i) => {
        const bx = -0.22, tipX = bx - f.len, tipY = f.y - f.curl;
        return (
          <group key={i}>
            <Tube1 pts={[
              [bx + 0.12, f.y + 0.04, 0.02],
              [bx - f.len * 0.34, f.y + 0.02, 0.03],
              [bx - f.len * 0.66, f.y - f.curl * 0.42, 0.04],
              [tipX, tipY, 0.05],
            ]} r={f.r} c={skin} c2={skin2} rough={0.55} profile={jointBump}
              seg={48} radial={13} noise={0.01} seed={910 + i} />
            {/* nếp gấp khớp trên mặt lưng */}
            {[0.36, 0.66].map((u, k) => {
              const jx = bx - f.len * u, jy = f.y - f.curl * u * u + 0.03;
              return (
                <Tube1 key={k} pts={[[jx, jy - f.r * 0.85, f.r * 0.72], [jx - 0.02, jy, f.r * 0.98], [jx, jy + f.r * 0.85, f.r * 0.72]]}
                  r={0.013} c="#c98f66" c2="#dda87e" rough={0.65} seg={16} radial={7} seed={920 + i * 2 + k} />
              );
            })}
            {/* móng: phiến dẹt hồng nhạt, viền đầu móng sáng */}
            <Mass p={[tipX + 0.1, tipY + 0.09, 0.1]} r={f.r * 0.92} c="#f2cfc0" c2="#fbe9df"
              s={[1.35, 0.95, 0.38]} rot={[0.25, 0, -0.55]} seed={930 + i} amp={0.02} rough={0.28} />
          </group>
        );
      })}
      {/* ngón cái đối diện, cong vào lòng bàn tay */}
      <Tube1 pts={[[0.08, -0.38, 0.1], [-0.34, -0.58, 0.14], [-0.66, -0.5, 0.16]]}
        r={0.1} c={skin} c2={skin2} rough={0.55} profile={jointBump}
        seg={40} radial={13} noise={0.01} seed={940} />
      <Mass p={[-0.58, -0.42, 0.22]} r={0.085} c="#f2cfc0" c2="#fbe9df"
        s={[1.3, 0.95, 0.38]} rot={[0.3, 0, 0.35]} seed={941} amp={0.02} rough={0.28} />
      {/* vật nóng dưới đầu ngón + vệt hơi nóng bốc lên */}
      <Mass p={[-1.12, -0.78, 0]} r={0.3} c="#ea580c" c2="#fbbf24" s={[1.25, 0.72, 0.8]}
        seed={950} amp={0.16} rough={0.4} />
      <Mass p={[-1.12, -0.62, 0.12]} r={0.17} c="#fde68a" c2="#fef3c7" s={[1.1, 0.85, 0.7]}
        seed={951} amp={0.14} rough={0.35} />
      {[-0.16, 0.05].map((dx, i) => (
        <Tube1 key={i} pts={[[-1.12 + dx, -0.42, 0.18], [-1.2 + dx, -0.12, 0.2], [-1.08 + dx, 0.16, 0.18]]}
          r={0.026} c="#f97316" c2="#fdba74" profile={u => 0.6 + Math.sin(u * Math.PI) * 0.6}
          seg={32} radial={8} seed={952 + i} />
      ))}
    </group>
  );
};

/** Màng da bổ sung hạ bì mỡ dưới khối da thụ thể (biểu bì/bì đã có) */
export const HypodermisFat: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    {[-0.72, -0.36, 0, 0.36, 0.72].map((x, i) => (
      <Mass key={i} p={[x, 0, (i % 2) * 0.1]} r={0.3} c="#f6d98a" c2="#fbeec0"
        s={[1.05, 0.82, 0.85]} seed={801 + i} amp={0.12} rough={0.55} />
    ))}
    <Membrane origin={[0, -0.3, -0.05]} axisU={[1, 0, 0]} axisV={[0, 0, 1]}
      width={2.0} length={0.62} c="#e8b4a0" o={0.9} rough={0.55} curl={0.04} seed={810} />
  </group>
);
