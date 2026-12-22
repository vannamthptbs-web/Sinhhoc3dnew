/**
 * Kit cụm 1 đợt 3 (b11_m09 hô hấp động vật + b11_m11 thực hành tuần hoàn).
 *
 * Nguyên tắc: mọi vật thật dựng bằng lưới loft/màng tham số/lathe có
 * profile thật (cung mang + lá mang instanced, túi khí chim nối phế quản,
 * da ếch ẩm + lưới mao mạch, ống nghe/huyết áp kế/đồng hồ bấm giờ có
 * chi tiết dụng cụ, khay mổ + tim ếch 3 ngăn đập). Không bi/trứng/đĩa/
 * một màu/lơ lửng: mỗi cảnh có nền đỡ (đất, bể nước, bàn thí nghiệm).
 * Mọi geometry/vật liệu cache cấp module dùng chung cho các bản giai
 * đoạn preload — chuyển giai đoạn không tạo/upload lại.
 * Phổi/khí quản và tim người dùng GLB HRA CC BY 4.0 qua kits/organ
 * (airway.glb.b64, heart.glb.b64 — nguồn ở public/models/README.md).
 */
import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Loft, Membrane, TissueBlob, VesselLoft, Strands, tissueMaterial, OrganGLB, OrganPartStyle, V3 } from './organ';

export type { V3 };

/* ------------------------------------------------------------------ */
/* Cache geometry + vật liệu dụng cụ                                   */
/* ------------------------------------------------------------------ */

const _geo = new Map<string, THREE.BufferGeometry>();
function cached(key: string, build: () => THREE.BufferGeometry): THREE.BufferGeometry {
  const hit = _geo.get(key);
  if (hit) return hit;
  const g = build();
  _geo.set(key, g);
  return g;
}

const _mat = new Map<string, THREE.MeshPhysicalMaterial>();
/** Vật liệu dụng cụ: nhựa/metal/kính/vải có clearcoat, cache dùng chung */
export function deviceMaterial(c: string, rough = 0.42, metal = 0, opacity = 1): THREE.MeshPhysicalMaterial {
  const key = `${c}|${rough}|${metal}|${opacity}`;
  const hit = _mat.get(key);
  if (hit) return hit;
  const col = new THREE.Color(c);
  const m = new THREE.MeshPhysicalMaterial({
    color: col, roughness: rough, metalness: metal,
    clearcoat: metal > 0.5 ? 0.25 : 0.55, clearcoatRoughness: 0.32,
    sheen: 0.25, sheenColor: col.clone().lerp(new THREE.Color('#ffffff'), 0.3),
    envMapIntensity: metal > 0.5 ? 1.15 : 0.8,
    transparent: opacity < 1, opacity, depthWrite: opacity >= 0.92,
    side: THREE.DoubleSide,
  });
  _mat.set(key, m);
  return m;
}

/** Tấm bo góc thật (extrude profile bo + bevel): thân máy, khay, bàn, màn hình */
export const RoundedSlab: React.FC<{
  p?: V3; s: V3; c: string; rough?: number; metal?: number; o?: number; rot?: V3; r?: number;
}> = ({ p = [0, 0, 0], s, c, rough = 0.45, metal = 0, o = 1, rot, r }) => {
  const rad = Math.min(r ?? 0.09, s[0] / 2 - 0.01, s[1] / 2 - 0.01);
  const bev = Math.min(0.045, s[2] / 2 - 0.005);
  const geo = cached(`slab|${s.join(',')}|${rad.toFixed(3)}`, () => {
    const w = s[0] / 2 - bev, h = s[1] / 2 - bev;
    const sh = new THREE.Shape();
    sh.moveTo(-w + rad, -h);
    sh.lineTo(w - rad, -h); sh.quadraticCurveTo(w, -h, w, -h + rad);
    sh.lineTo(w, h - rad); sh.quadraticCurveTo(w, h, w - rad, h);
    sh.lineTo(-w + rad, h); sh.quadraticCurveTo(-w, h, -w, h - rad);
    sh.lineTo(-w, -h + rad); sh.quadraticCurveTo(-w, -h, -w + rad, -h);
    const g = new THREE.ExtrudeGeometry(sh, {
      depth: Math.max(0.01, s[2] - bev * 2), bevelEnabled: true,
      bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 10,
    });
    g.translate(0, 0, -s[2] / 2 + bev);
    return g;
  });
  return <mesh geometry={geo} material={deviceMaterial(c, rough, metal, o)} position={p} rotation={rot} castShadow receiveShadow />;
};

/** Đĩa/vỏ lathe theo profile bán kính–chiều cao: mặt đồng hồ, đầu ống nghe,
    núm vặn, chai, phế nang dạng cốc hở (profile lõm)… */
export const DiscLathe: React.FC<{
  p?: V3; profile: [number, number][]; c: string; rough?: number; metal?: number; o?: number; rot?: V3; tissue?: boolean;
}> = ({ p = [0, 0, 0], profile, c, rough = 0.4, metal = 0, o = 1, rot, tissue }) => {
  const geo = cached(`lathe|${JSON.stringify(profile)}`, () => {
    const pts = profile.map(([r, y]) => new THREE.Vector2(Math.max(0.001, r), y));
    const g = new THREE.LatheGeometry(pts, 44);
    g.computeVertexNormals();
    return g;
  });
  const mat = tissue
    ? tissueMaterial({ c, rough, opacity: o, noiseScale: 4.5 })
    : deviceMaterial(c, rough, metal, o);
  return <mesh geometry={geo} material={mat} position={p} rotation={rot} castShadow receiveShadow />;
};

/** Vòng xung nhịp: ống loft khép vòng, phồng–mờ theo nhịp (không torus trơn) */
export const PulseRing: React.FC<{ p: V3; r: number; c: string; speed?: number }> = ({ p, r, c, speed = 1 }) => {
  const ref = useRef<THREE.Group>(null);
  const pts = useMemo<V3[]>(() => Array.from({ length: 20 }, (_, i) => {
    const a = (i / 20) * Math.PI * 2;
    return [Math.cos(a) * r, Math.sin(a) * r * 0.82, 0] as V3;
  }), [r]);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const u = (clock.getElapsedTime() * speed) % 1;
    const s = 0.72 + u * 0.55;
    g.scale.set(s, s, 1);
  });
  return (
    <group ref={ref} position={p}>
      <Loft pts={[...pts, pts[0]]} radii={pts.map(() => 0.022).concat([0.022])}
        c={c} rough={0.35} seg={64} radial={8} noise={0.02} seed={9} />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Nền đỡ cảnh: đất / bể nước / bàn thí nghiệm / lá ướt                */
/* ------------------------------------------------------------------ */

export const SoilBed: React.FC<{ p?: V3; w?: number }> = ({ p = [0, -2.18, -0.25], w = 9.2 }) => (
  <group position={p}>
    <RoundedSlab s={[w, 0.5, 2.5]} c="#66503a" rough={0.92} r={0.24} />
    <Membrane origin={[-w / 2 + 0.3, 0.24, 0.55]} axisU={[0, 0, 1]} axisV={[1, 0.02, 0]}
      width={2.1} length={w - 0.6} taper={0.02} curl={0.1} bend={0.03} c="#77563a" o={0.96} rough={0.95} seed={11} />
    {[-3.6, -2.2, -0.7, 0.9, 2.4, 3.7].map((x, i) => (
      <TissueBlob key={i} p={[x, 0.26, 0.45 - (i % 3) * 0.4]} r={0.17 + (i % 3) * 0.05}
        s={[1.5, 0.42, 0.9]} c={i % 2 ? '#6b5138' : '#86755e'} seed={20 + i} rough={0.95} />
    ))}
    {[-3.1, -1.2, 1.6, 3.2].map((x, i) => (
      <Membrane key={'leaf' + i} origin={[x, 0.32, 0.62]} axisU={[0.5, 0.12, 0.4]} axisV={[1, 0.05, -0.2]}
        width={0.5} length={0.85} taper={0.75} curl={0.14} c={i % 2 ? '#7d8f43' : '#a08a4a'} o={0.94} rough={0.8} seed={30 + i} />
    ))}
  </group>
);

export const WaterTank: React.FC<{ p?: V3 }> = ({ p = [0, 0, -0.55] }) => (
  <group position={p}>
    {/* khối nước trong mờ + mặt nước gợn + đáy cát + sỏi + rong */}
    <RoundedSlab p={[0, -0.18, 0]} s={[9.3, 4.9, 1.7]} c="#7fc4de" rough={0.12} o={0.16} r={0.3} />
    <Membrane origin={[-4.4, 2.24, 0.35]} axisU={[0, 0, 1]} axisV={[1, 0, 0]}
      width={1.5} length={8.8} taper={0.01} curl={0.09} bend={0.02} c="#bfe6f2" o={0.5} rough={0.15} seed={41} />
    <RoundedSlab p={[0, -2.5, 0.1]} s={[9.3, 0.65, 2.1]} c="#c9b489" rough={0.95} r={0.24} />
    {[-3.9, -2.6, 2.9, 4.0].map((x, i) => (
      <TissueBlob key={i} p={[x, -2.12, 0.35]} r={0.3} s={[1.45, 0.62, 0.9]} c="#8d9291" seed={45 + i} rough={0.85} />
    ))}
    {[-4.15, 4.25].map((x, i) => (
      <group key={'weed' + i}>
        {[0, 1, 2].map(k => (
          <Membrane key={k} origin={[x + (k - 1) * 0.16, -2.15, 0.15]} axisU={[0.4, 0, 0.3]}
            axisV={[(k - 1) * 0.22, 1, 0]} width={0.24} length={1.7 + k * 0.35}
            taper={0.7} curl={0.16} bend={0.22} c="#4d8a5a" o={0.9} rough={0.6} seed={50 + i * 3 + k} />
        ))}
      </group>
    ))}
  </group>
);

export const LabBench: React.FC<{ p?: V3; w?: number }> = ({ p = [0, -2.32, -0.3], w = 9.4 }) => (
  <group position={p}>
    <RoundedSlab s={[w, 0.34, 3.1]} c="#d8dde2" rough={0.32} r={0.1} />
    <RoundedSlab p={[0, -0.34, 0.75]} s={[w - 0.5, 0.36, 0.22]} c="#9aa7b4" rough={0.5} metal={0.35} r={0.06} />
    {[-w / 2 + 0.55, w / 2 - 0.55].map((x, i) => (
      <RoundedSlab key={i} p={[x, -0.85, 0.55]} s={[0.34, 1.05, 0.34]} c="#7c8a99" rough={0.45} metal={0.5} r={0.07} />
    ))}
    {/* giấy ghi kết quả + bút trên bàn */}
    <RoundedSlab p={[-3.55, 0.2, 0.95]} s={[1.35, 0.045, 1.0]} c="#f7f4ea" rough={0.85} rot={[-Math.PI / 2 + 0.06, 0, 0.16]} r={0.03} />
    {[-0.28, -0.1, 0.08, 0.26].map((dy, i) => (
      <Loft key={i} pts={[[-4.05, 0.24, 0.95 + dy], [-3.15, 0.24, 0.9 + dy]]}
        radii={[0.012, 0.012]} c="#8fa3b8" rough={0.7} seg={10} radial={6} />
    ))}
    <Loft pts={[[-2.72, 0.24, 1.28], [-2.18, 0.24, 1.02]]} radii={[0.035, 0.02]}
      c="#2456a6" rough={0.35} seg={18} radial={10} />
  </group>
);

export const WetLeafPad: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <Membrane origin={[-1.05, 0, 0]} axisU={[0, 0.1, 1]} axisV={[1, 0.06, 0]}
      width={1.65} length={2.15} taper={0.62} curl={0.22} bend={0.1} c="#4f8a4c" o={0.97} rough={0.42} seed={61} />
    <Loft pts={[[-1.05, 0.03, 0], [0, 0.1, 0], [1.08, 0.12, 0]]} radii={[0.03, 0.035, 0.014]}
      c="#7fae62" rough={0.5} seg={36} radial={8} />
    {[[-0.6, 0.42], [-0.1, -0.5], [0.45, 0.38], [0.75, -0.3]].map(([x, z], i) => (
      <TissueBlob key={i} p={[x, 0.13, z]} r={0.075} s={[1, 0.42, 1]} c="#cfeaf2" o={0.72} seed={65 + i} rough={0.08} />
    ))}
  </group>
);

/* ------------------------------------------------------------------ */
/* Giun đất: thân phân đốt ẩm + mao mạch dưới da                       */
/* ------------------------------------------------------------------ */

export const EarthwormReal: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => {
  const spine: V3[] = [
    [-1.4, 0.1, 0], [-0.9, 0.36, 0.06], [-0.2, 0.4, 0.1], [0.42, 0.18, 0.06],
    [0.84, -0.24, 0], [0.74, -0.7, -0.04], [0.2, -0.96, 0], [-0.44, -0.9, 0.04],
  ];
  return (
    <group position={p} scale={s}>
      <Loft pts={spine}
        radii={[[0.08, 0.09], [0.17, 0.19], [0.2, 0.22], [0.2, 0.22], [0.185, 0.2], [0.155, 0.17], [0.12, 0.13], [0.05, 0.06]]}
        c="#a96a5c" o={0.78} rough={0.22} seg={140} radial={24} noise={0.016} seed={71} ridge={[0.09, 44]} />
      {/* đai sinh dục trơn dày gần đầu */}
      <Loft pts={[[-1.12, 0.24, 0.03], [-0.9, 0.36, 0.06], [-0.64, 0.4, 0.08]]}
        radii={[[0.205, 0.225], [0.215, 0.235], [0.205, 0.225]]}
        c="#c48a6a" o={0.96} rough={0.3} seg={30} radial={24} noise={0.01} seed={72} />
      <TissueBlob p={[-1.48, 0.06, 0.02]} r={0.07} s={[1.2, 0.8, 0.85]} c="#a96a5c" seed={74} rough={0.28} />
      {/* mạch lưng + lưới mao mạch sát da mặt trước: da mỏng ẩm giàu mao mạch */}
      <VesselLoft pts={spine.map(([x, y, z]) => [x, y + 0.1, z + 0.1] as V3)} r={0.04} c="#c0453e" flare={0.5} />
      {spine.slice(1, -1).map(([x, y, z], i) => (
        <group key={i}>
          <VesselLoft r={0.014} c="#d64541" flare={0.85}
            pts={[[x - 0.14, y + 0.13, z + 0.14], [x + 0.02, y + 0.02, z + 0.2], [x + 0.15, y - 0.12, z + 0.14]]} />
          <VesselLoft r={0.012} c="#7d94c4" flare={0.85}
            pts={[[x - 0.12, y - 0.14, z + 0.13], [x + 0.03, y - 0.03, z + 0.19], [x + 0.14, y + 0.1, z + 0.13]]} />
        </group>
      ))}
      {/* giọt ẩm trên da */}
      {[[-0.5, 0.58], [0.25, 0.36], [0.88, -0.12]].map(([x, y], i) => (
        <TissueBlob key={'dew' + i} p={[x, y, 0.18]} r={0.055} s={[1, 0.5, 0.8]} c="#d9eef5" o={0.7} seed={76 + i} rough={0.08} />
      ))}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Châu chấu: lỗ thở + hệ ống khí phân nhánh tới tận mô                */
/* ------------------------------------------------------------------ */

export const GrasshopperTrachea: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => {
  const leg = (z: number, c: string, key: string) => (
    <group key={key}>
      <Loft pts={[[-0.95, -0.3, z], [-1.22, -0.85, z + 0.05], [-1.08, -1.38, z + 0.09]]}
        radii={[0.065, 0.045, 0.024]} c={c} seg={36} radial={12} noise={0.03} seed={21} />
      <Loft pts={[[-0.45, -0.34, z], [-0.68, -0.95, z + 0.06], [-0.32, -1.4, z + 0.09]]}
        radii={[0.07, 0.047, 0.024]} c={c} seg={36} radial={12} noise={0.03} seed={22} />
      <Loft pts={[[-0.1, -0.22, z], [0.36, 0.16, z + 0.04], [0.84, 0.4, z + 0.06]]}
        radii={[[0.11, 0.17], [0.15, 0.23], [0.065, 0.095]]} c={c} seg={40} radial={16} noise={0.035} seed={23} />
      <TissueBlob p={[0.86, 0.42, z + 0.06]} r={0.08} s={[1, 0.9, 0.8]} c={c} seed={25} rough={0.45} />
      <Loft pts={[[0.84, 0.38, z + 0.07], [0.55, -0.52, z + 0.1], [0.34, -1.34, z + 0.12]]}
        radii={[0.038, 0.03, 0.022]} c={c} seg={40} radial={10} noise={0.02} seed={24} ridge={[0.08, 9]} />
      <Loft pts={[[0.34, -1.34, z + 0.12], [0.66, -1.44, z + 0.13]]}
        radii={[0.022, 0.012]} c={c} seg={14} radial={8} />
    </group>
  );
  const spiracles = [-0.72, -0.32, 0.08, 0.48, 0.88, 1.22];
  return (
    <group position={p} scale={s}>
      {leg(-0.3, '#556636', 'far')}
      {/* bụng phân đốt vỏ trong mờ: thấy ống khí bên trong */}
      <Loft pts={[[-0.95, 0.22, 0], [-0.3, 0.18, 0], [0.35, 0.1, 0], [0.95, 0, 0], [1.42, -0.1, 0], [1.66, -0.14, 0]]}
        radii={[[0.3, 0.42], [0.33, 0.45], [0.3, 0.4], [0.24, 0.32], [0.13, 0.19], [0.03, 0.05]]}
        c="#8a9a58" o={0.34} rough={0.36} seg={72} radial={26} noise={0.028} seed={31} ridge={[0.05, 9]} />
      <Loft pts={[[-1.3, 0.3, 0], [-1.0, 0.36, 0], [-0.62, 0.3, 0]]}
        radii={[[0.27, 0.36], [0.32, 0.44], [0.3, 0.42]]}
        c="#66763c" rough={0.42} seg={40} radial={24} noise={0.03} seed={34} ridge={[0.03, 3]} />
      {/* ống tiêu hoá + thể mỡ làm nền mô được cấp O2 */}
      <Loft pts={[[-1.3, 0.08, 0], [-0.7, 0.02, 0], [0.2, -0.06, 0], [1.0, -0.13, 0], [1.5, -0.16, 0]]}
        radii={[0.08, 0.125, 0.135, 0.095, 0.042]} c="#b99b5e" rough={0.55} seg={56} radial={16} noise={0.05} seed={32} ridge={[0.05, 7]} />
      {[[-0.72, -0.2, 0.15], [-0.12, -0.26, 0.17], [0.52, -0.22, 0.14], [1.05, -0.22, 0.1]].map((q, i) => (
        <TissueBlob key={i} p={q as V3} r={0.125} s={[1.35, 0.72, 0.62]} c="#e6d29a" seed={40 + i} rough={0.66} />
      ))}
      {/* HỆ ỐNG KHÍ: 2 thân dọc sáng bạc có gờ vòng (taenidia), nhánh ngang
          nối lỗ thở, nhánh nhỏ toả tới cơ/mô — không qua máu */}
      {[0.17, -0.17].map((z, i) => (
        <Loft key={'trunk' + i}
          pts={[[-1.42, 0.3, z], [-0.8, 0.4, z], [0, 0.36, z], [0.8, 0.24, z], [1.48, 0.02, z * 0.7]]}
          radii={[0.045, 0.062, 0.06, 0.05, 0.028]} c="#e8f1f4" rough={0.3} seg={72} radial={14}
          noise={0.015} seed={81 + i} ridge={[0.16, 26]} />
      ))}
      {spiracles.map((x, i) => {
        const y = 0.36 - Math.max(0, x) * 0.14;
        return (
          <group key={'sp' + i}>
            {/* lỗ thở: miệng loe tối có vành kitin trên sườn bụng */}
            <DiscLathe p={[x, y - 0.18, 0.34]} rot={[Math.PI / 2.25, 0, 0]}
              profile={[[0.012, 0], [0.055, 0.015], [0.085, 0.045], [0.07, 0.075]]}
              c="#3d4a26" rough={0.5} tissue />
            <Loft pts={[[x, y - 0.14, 0.3], [x + 0.03, y - 0.02, 0.2], [x, y, 0.17]]}
              radii={[0.04, 0.045, 0.04]} c="#dfeaf0" rough={0.32} seg={20} radial={10} ridge={[0.14, 6]} seed={90 + i} />
            {/* nhánh tới mô: chẻ đôi nhỏ dần */}
            <Loft pts={[[x, y, 0.17], [x + 0.14, y - 0.3, 0.2], [x + 0.3, y - 0.48, 0.16]]}
              radii={[0.028, 0.02, 0.01]} c="#e8f1f4" rough={0.32} seg={28} radial={9} ridge={[0.12, 8]} seed={96 + i} />
            <Loft pts={[[x + 0.14, y - 0.3, 0.2], [x - 0.08, y - 0.52, 0.18]]}
              radii={[0.016, 0.008]} c="#e8f1f4" rough={0.32} seg={20} radial={8} seed={102 + i} />
            {/* túi khí nhỏ dọc thân ống */}
            {i % 2 === 0 && (
              <TissueBlob p={[x + 0.2, y + 0.1, 0.12]} r={0.1} s={[1.35, 0.75, 0.6]} c="#f2f7f5" o={0.72} seed={108 + i} rough={0.25} />
            )}
          </group>
        );
      })}
      {/* đầu + mắt kép + râu + miệng gặm */}
      <Loft pts={[[-1.62, 0.06, 0], [-1.52, 0.34, 0], [-1.34, 0.44, 0]]}
        radii={[[0.17, 0.22], [0.2, 0.3], [0.19, 0.3]]}
        c="#71823f" rough={0.4} seg={36} radial={22} noise={0.03} seed={60} />
      <TissueBlob p={[-1.47, 0.38, 0.18]} r={0.155} s={[0.72, 1.22, 0.52]} c="#7a4a26" seed={61} rough={0.2} />
      <TissueBlob p={[-1.47, 0.38, -0.18]} r={0.155} s={[0.72, 1.22, 0.52]} c="#6b4020" seed={62} rough={0.2} />
      <Loft pts={[[-1.6, 0.5, 0.09], [-2.08, 0.95, 0.17], [-2.48, 1.3, 0.22]]}
        radii={[0.024, 0.017, 0.008]} c="#556636" seg={40} radial={8} ridge={[0.16, 16]} />
      <Loft pts={[[-1.6, 0.5, -0.09], [-2.02, 0.88, -0.17], [-2.36, 1.18, -0.22]]}
        radii={[0.024, 0.017, 0.008]} c="#4d5c2e" seg={40} radial={8} ridge={[0.16, 16]} />
      <Loft pts={[[-1.64, 0, 0.07], [-1.78, -0.18, 0.1]]} radii={[0.04, 0.02]} c="#5f7038" seg={12} radial={8} />
      {/* cánh trước xếp dọc lưng hơi mờ, gân rõ */}
      <Membrane origin={[-0.7, 0.4, 0.26]} axisU={[0, 1, 0.24]} axisV={[1, -0.2, -0.05]}
        width={0.5} length={2.25} taper={0.55} curl={0.05} bend={-0.05} c="#a9a06b" o={0.42} seed={63} />
      {[0.56, 0.42, 0.28].map((y0, i) => (
        <Loft key={'vein' + i} pts={[[-0.7, y0 + 0.06, 0.29], [0.35, y0 - 0.12, 0.28], [1.5, y0 - 0.32, 0.2]]}
          radii={[0.015, 0.012, 0.006]} c="#7d7448" seg={40} radial={7} />
      ))}
      {leg(0.3, '#71823f', 'near')}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Ếch da ẩm: da bóng ướt, gờ lưng, đốm, mao mạch sát da, màng bơi    */
/* ------------------------------------------------------------------ */

export const FrogSkinReal: React.FC<{ p?: V3; s?: number; flip?: boolean }> = ({ p = [0, 0, 0], s = 1, flip }) => (
  <group position={p} scale={[flip ? -s : s, s, s]}>
    {/* thân + đầu một khối loft ngồi xổm, lưng cong, bụng sáng */}
    <Loft pts={[[-0.95, 0.18, 0], [-0.45, 0.42, 0], [0.15, 0.52, 0], [0.68, 0.52, 0], [1.04, 0.44, 0]]}
      radii={[[0.3, 0.36], [0.45, 0.52], [0.48, 0.56], [0.42, 0.5], [0.27, 0.33]]}
      c="#6f9a52" rough={0.26} seg={64} radial={30} noise={0.045} seed={121} pattern="frog" clearcoat={0.95} />
    <Membrane origin={[0.18, 0.06, 0.42]} axisU={[0, 1, 0.15]} axisV={[1, 0.1, -0.1]}
      width={0.6} length={1.25} taper={0.4} curl={0.18} c="#e9e4c4" o={0.94} rough={0.38} seed={122} />
    {/* gờ lưng hai bên + đốm sẫm + vệt ẩm bóng */}
    {[-1, 1].map(sd => (
      <Loft key={'ridge' + sd}
        pts={[[-0.9, 0.52, sd * 0.3], [-0.3, 0.92, sd * 0.34], [0.35, 0.98, sd * 0.32], [0.8, 0.82, sd * 0.26]]}
        radii={[0.035, 0.045, 0.045, 0.03]} c="#7fae62" rough={0.3} seg={44} radial={10} noise={0.04} seed={124 + sd} />
    ))}
    {[[-0.62, 0.72, 0.4], [-0.1, 0.88, 0.42], [0.42, 0.8, 0.4], [-0.35, 0.5, 0.52], [0.2, 0.42, 0.54]].map((q, i) => (
      <TissueBlob key={'spot' + i} p={q as V3} r={0.11} s={[1.3, 0.7, 0.4]} c="#40632f" seed={128 + i} rough={0.35} />
    ))}
    {/* lưới mao mạch đỏ–xanh sát dưới da sườn/throat: hô hấp qua da */}
    {[0, 1, 2, 3].map(i => (
      <group key={'cap' + i}>
        <VesselLoft r={0.016} c="#d64541" flare={0.85}
          pts={[[-0.55 + i * 0.36, 0.18, 0.52], [-0.4 + i * 0.36, 0.48, 0.58], [-0.58 + i * 0.36, 0.76, 0.5]]} />
        <VesselLoft r={0.013} c="#7d94c4" flare={0.85}
          pts={[[-0.38 + i * 0.36, 0.16, 0.53], [-0.24 + i * 0.36, 0.46, 0.59], [-0.4 + i * 0.36, 0.74, 0.51]]} />
      </group>
    ))}
    {/* mắt lồi mống vàng + đồng tử ngang + màng nhĩ + lỗ mũi + miệng */}
    {[-1, 1].map(sd => (
      <group key={'eye' + sd}>
        <TissueBlob p={[0.8, 0.88, sd * 0.3]} r={0.19} s={[1, 0.95, 0.9]} c="#c9a44a" seed={136 + sd} rough={0.22} />
        <TissueBlob p={[0.9, 0.9, sd * 0.44]} r={0.082} s={[0.7, 0.5, 1.25]} c="#241f18" seed={138 + sd} rough={0.18} />
        <DiscLathe p={[0.52, 0.58, sd * 0.5]} rot={[Math.PI / 2, 0, 0]}
          profile={[[0.02, 0], [0.13, 0.012], [0.16, 0.04], [0.13, 0.06]]}
          c="#87a860" rough={0.4} tissue />
        <TissueBlob p={[1.06, 0.52, sd * 0.16]} r={0.032} s={[1, 0.7, 0.7]} c="#3c5a2c" seed={140 + sd} />
      </group>
    ))}
    <Loft pts={[[0.72, 0.3, 0.42], [1.08, 0.28, 0.2], [1.16, 0.32, 0]]}
      radii={[0.02, 0.022, 0.018]} c="#3c5a2c" seg={28} radial={8} />
    {/* túi kêu dưới cằm phồng nhẹ */}
    <TissueBlob p={[0.82, 0.08, 0.18]} r={0.24} s={[1.1, 0.75, 0.9]} c="#d8d9a8" o={0.92} seed={143} rough={0.3} />
    {/* chân sau gấp đùi to + ống + bàn màng bơi; chân trước chống */}
    {[-1, 1].map(sd => (
      <group key={'leg' + sd}>
        <Loft pts={[[-0.72, 0.28, sd * 0.42], [-0.18, 0.52, sd * 0.62], [0.28, 0.2, sd * 0.66]]}
          radii={[[0.2, 0.24], [0.23, 0.27], [0.11, 0.13]]} c="#648c48" rough={0.28} pattern="frog" clearcoat={0.95} seg={42} radial={16} noise={0.04} seed={146 + sd} />
        <Loft pts={[[0.28, 0.2, sd * 0.66], [0.05, -0.18, sd * 0.7]]}
          radii={[0.1, 0.065]} c="#6f9a52" rough={0.28} pattern="frog" clearcoat={0.95} seg={24} radial={12} noise={0.03} seed={148 + sd} />
        <Membrane origin={[0.02, -0.2, sd * 0.72]} axisU={[0.3, 0, sd]} axisV={[1, -0.08, sd * 0.25]}
          width={0.55} length={0.72} taper={0.25} curl={0.06} c="#87a860" o={0.82} rough={0.4} seed={150 + sd} />
        {[-0.2, -0.06, 0.09, 0.24].map((dz, i) => (
          <Loft key={i} pts={[[0.05, -0.18, sd * 0.7], [0.72, -0.26, sd * (0.7 + dz)]]}
            radii={[0.032, 0.015]} c="#6f9a52" seg={16} radial={8} />
        ))}
        <Loft pts={[[0.62, 0.22, sd * 0.42], [0.78, -0.12, sd * 0.52], [0.8, -0.24, sd * 0.56]]}
          radii={[0.085, 0.062, 0.045]} c="#648c48" rough={0.28} pattern="frog" clearcoat={0.95} seg={32} radial={12} noise={0.03} seed={152 + sd} />
        {[-0.1, 0, 0.1].map((dz, i) => (
          <Loft key={'toe' + i} pts={[[0.8, -0.24, sd * 0.56], [1.12, -0.28, sd * (0.56 + dz)]]}
            radii={[0.024, 0.012]} c="#7fa85e" seg={12} radial={8} />
        ))}
      </group>
    ))}
    {/* giọt nước trên da ẩm */}
    {[[-0.3, 1.02, 0.25], [0.35, 0.98, 0.3], [0.7, 0.68, 0.45]].map((q, i) => (
      <TissueBlob key={'wet' + i} p={q as V3} r={0.06} s={[1, 0.45, 1]} c="#d9eef5" o={0.72} seed={156 + i} rough={0.08} />
    ))}
  </group>
);

/* ------------------------------------------------------------------ */
/* Bề mặt trao đổi khí phóng đại: màng mỏng + lưới mao mạch            */
/* ------------------------------------------------------------------ */

export const ExchangeMembraneReal: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    {/* khung kính phóng đại */}
    <RoundedSlab p={[0, 0, -0.16]} s={[1.9, 1.55, 0.12]} c="#e8f2f5" rough={0.15} o={0.55} r={0.16} />
    <RoundedSlab p={[0, 0, -0.24]} s={[2.02, 1.67, 0.08]} c="#5b7d8c" rough={0.4} metal={0.4} r={0.18} />
    {/* màng biểu mô mỏng gợn sóng, tế bào dẹt xếp lớp */}
    <Membrane origin={[-0.82, -0.55, 0.02]} axisU={[0, 1, 0.12]} axisV={[1, 0.04, 0]}
      width={1.25} length={1.68} taper={0.04} curl={0.16} bend={0.05} c="#f3c6bd" o={0.9} rough={0.32} seed={161} />
    {[-0.62, -0.2, 0.22, 0.62].map((x, i) => (
      <group key={i}>
        {[-0.38, 0, 0.38].map((y, j) => (
          <TissueBlob key={j} p={[x + (j % 2) * 0.08, y, 0.1]} r={0.13} s={[1.35, 0.8, 0.32]}
            c={j % 2 ? '#eeb3a8' : '#f6d2c8'} seed={164 + i * 3 + j} rough={0.4} />
        ))}
      </group>
    ))}
    {/* lưới mao mạch chằng chịt ngay dưới màng: đỏ giàu O2 / xanh nghèo O2 */}
    {[0, 1, 2].map(i => (
      <group key={'net' + i}>
        <VesselLoft r={0.032} c="#c0392b" flare={0.9}
          pts={[[-0.85, -0.45 + i * 0.45, 0.18], [-0.3, -0.28 + i * 0.45, 0.24], [0.3, -0.5 + i * 0.45, 0.22], [0.85, -0.32 + i * 0.45, 0.18]]} />
        <VesselLoft r={0.028} c="#4a6db3" flare={0.9}
          pts={[[-0.85, -0.24 + i * 0.45, 0.16], [-0.25, -0.42 + i * 0.45, 0.2], [0.35, -0.22 + i * 0.45, 0.19], [0.85, -0.46 + i * 0.45, 0.16]]} />
      </group>
    ))}
    {/* lớp ẩm bóng trên bề mặt */}
    <Membrane origin={[-0.8, -0.52, 0.3]} axisU={[0, 1, 0.1]} axisV={[1, 0.03, 0]}
      width={1.18} length={1.62} taper={0.04} curl={0.13} c="#cfeaf2" o={0.34} rough={0.1} seed={178} />
  </group>
);

/* ------------------------------------------------------------------ */
/* Cá + mang: cung mang, hai hàng lá mang instanced, nắp mang mở       */
/* ------------------------------------------------------------------ */

/** Lá mang đơn: sợi cong thuôn có gờ lamellae, instanced hàng trăm sợi */
function filamentGeometry(): THREE.BufferGeometry {
  return cached('gill-filament', () => {
    const seg = 14, radial = 7;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= seg; i++) {
      const u = i / seg;
      const cx = u * 0.62, cy = -u * u * 0.3;
      const r = 0.026 * (1 - u * 0.72) * (1 + 0.22 * Math.sin(u * 44));
      for (let j = 0; j <= radial; j++) {
        const th = (j / radial) * Math.PI * 2;
        pos.push(cx, cy + Math.cos(th) * r, Math.sin(th) * r * 0.72);
        uv.push(u * 3, j / radial);
      }
    }
    for (let i = 0; i < seg; i++) for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j, b = a + 1, c2 = a + radial + 1, d = c2 + 1;
      idx.push(a, c2, b, b, c2, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });
}

const GillFilaments: React.FC = () => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const items = useMemo(() => {
    const out: { m: THREE.Matrix4; c: THREE.Color }[] = [];
    const q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
    // 4 cung mang, mỗi cung 2 hàng lá mang chĩa ra sau–ngoài
    for (let arch = 0; arch < 4; arch++) {
      const ax = 1.52 - arch * 0.3;
      for (let row = 0; row < 2; row++) {
        for (let i = 0; i < 17; i++) {
          const u = i / 16;
          const y = 0.92 - u * 1.72;
          const bow = Math.sin(u * Math.PI) * 0.16;
          v.set(ax - bow + row * 0.07, y, 0.34 + row * 0.13);
          e.set(0, -0.35 - row * 0.22, Math.PI - 0.5 + u * 0.95);
          q.setFromEuler(e);
          const len = 0.82 + Math.sin(u * Math.PI) * 0.42;
          sc.set(len, 1, 1);
          const m = new THREE.Matrix4().compose(v.clone(), q.clone(), sc.clone());
          // gốc lá mang đỏ sẫm (máu nghèo O2 vào) -> ngọn đỏ tươi
          const c = new THREE.Color('#8e2f35').lerp(new THREE.Color('#e0524d'), u * 0.6 + row * 0.25);
          out.push({ m, c });
        }
      }
    }
    return out;
  }, []);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    items.forEach((it, i) => { mesh.setMatrixAt(i, it.m); mesh.setColorAt(i, it.c); });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [items]);
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({
    roughness: 0.34, clearcoat: 0.65, clearcoatRoughness: 0.3,
    sheen: 0.4, envMapIntensity: 0.85,
  }), []);
  return <instancedMesh ref={ref} args={[filamentGeometry(), mat, items.length]} frustumCulled={false} castShadow />;
};

/** Cá đầu hướng +x, nắp mang lật mở lộ 4 cung mang + lá mang đỏ */
export const FishGillReal: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    {/* thân dẹt bên một lưới loft, lưng xanh xám, bụng sáng, đường bên */}
    <Loft pts={[[-3.1, 0.1, 0], [-2.2, 0.28, 0], [-0.9, 0.38, 0], [0.45, 0.36, 0], [1.55, 0.3, 0], [2.45, 0.22, 0], [3.0, 0.14, 0]]}
      radii={[[0.1, 0.3], [0.24, 0.72], [0.32, 0.98], [0.34, 1.04], [0.32, 0.96], [0.26, 0.74], [0.15, 0.42]]}
      c="#5d8a7e" o={0.97} rough={0.3} seg={88} radial={28} noise={0.026} seed={191} ridge={[0.02, 22]} />
    <Membrane origin={[-2.3, -0.52, 0.2]} axisU={[0, 1, 0.1]} axisV={[1, 0.05, -0.04]}
      width={0.85} length={3.6} taper={0.45} curl={0.16} c="#e8e2cc" o={0.82} rough={0.42} seed={192} />
    <Loft pts={[[-2.9, 0.22, 0.24], [-1.2, 0.42, 0.34], [0.6, 0.42, 0.35], [1.7, 0.36, 0.3]]}
      radii={[0.018, 0.022, 0.022, 0.016]} c="#4d7368" rough={0.45} seg={56} radial={8} />
    {/* vảy: hàng cung nhỏ chồng nhau ở sườn trước */}
    {[-0.9, -0.35, 0.2, 0.72].map((x, i) => (
      <group key={'scale' + i}>
        {[0.68, 0.34, 0, -0.34].map((y, j) => (
          <Membrane key={j} origin={[x, y, 0.3]} axisU={[0, 1, 0.25]} axisV={[-0.85, -0.25, 0.12]}
            width={0.27} length={0.34} taper={0.35} curl={0.06} c={j % 2 ? '#7fae9f' : '#679184'}
            o={0.35} rough={0.32} seed={196 + i * 4 + j} />
        ))}
      </group>
    ))}
    {/* vây đuôi chẻ hai thuỳ + vây lưng/bụng/ngực có tia vây */}
    <Membrane origin={[-3.05, 0.42, 0]} axisU={[0, 1, 0]} axisV={[-1, 0.42, 0]}
      width={0.95} length={0.95} taper={0.3} curl={0.06} c="#cf7a5c" o={0.8} rough={0.45} seed={214} />
    <Membrane origin={[-3.05, -0.22, 0]} axisU={[0, 1, 0]} axisV={[-1, -0.42, 0]}
      width={0.95} length={0.95} taper={0.3} curl={0.06} c="#c97a5e" o={0.8} rough={0.45} seed={215} />
    <Membrane origin={[-0.75, 1.18, 0]} axisU={[1, 0, 0]} axisV={[0.3, 1, 0]}
      width={1.9} length={0.42} taper={0.55} curl={0.05} c="#c97a5e" o={0.72} rough={0.45} seed={216} />
    <Membrane origin={[0.95, -0.62, 0.3]} axisU={[0, 1, 0.35]} axisV={[-0.6, -0.85, 0.4]}
      width={0.55} length={0.72} taper={0.6} curl={0.08} c="#e0a078" o={0.78} rough={0.45} seed={217} />
    <Membrane origin={[-1.15, -0.72, 0.12]} axisU={[1, 0, 0.2]} axisV={[-0.35, -1, 0.15]}
      width={0.8} length={0.5} taper={0.6} curl={0.06} c="#d98d68" o={0.72} rough={0.45} seed={218} />
    {[0.55, 0.3, 0.05, -0.2].map((dy, i) => (
      <Loft key={'ray' + i} pts={[[-3.1, 0.1, 0.04], [-3.85, 0.1 + dy * 1.7, 0.05]]}
        radii={[0.02, 0.008]} c="#a85f45" rough={0.5} seg={18} radial={7} />
    ))}
    {/* mắt + miệng mở hút nước + lỗ mũi */}
    <TissueBlob p={[2.42, 0.52, 0.3]} r={0.15} s={[0.9, 1, 0.6]} c="#c9a44a" seed={220} rough={0.22} />
    <TissueBlob p={[2.46, 0.52, 0.42]} r={0.085} s={[0.85, 1, 0.55]} c="#241f18" seed={221} rough={0.16} />
    <DiscLathe p={[3.02, 0.08, 0.1]} rot={[0, 0, -Math.PI / 2.15]}
      profile={[[0.02, 0], [0.14, 0.05], [0.2, 0.14], [0.16, 0.22]]} c="#8a5a52" rough={0.42} tissue />
    <TissueBlob p={[2.78, 0.62, 0.24]} r={0.035} s={[1, 0.7, 0.7]} c="#4d7368" seed={222} />
    {/* MANG LỘ: khoang mang tối phía sau, 4 cung mang cong + gai mang
        hướng vào trong + lá mang instanced chĩa ra sau */}
    <Membrane origin={[1.62, -0.85, 0.1]} axisU={[0, 0, 1]} axisV={[0, 1, 0.05]}
      width={0.5} length={1.85} taper={0.1} curl={0.2} c="#5e2b30" o={0.96} rough={0.55} seed={224} />
    {[0, 1, 2, 3].map(arch => {
      const ax = 1.52 - arch * 0.3;
      return (
        <group key={'arch' + arch}>
          <Loft pts={[[ax, 1.02, 0.3], [ax - 0.2, 0.35, 0.42], [ax - 0.18, -0.35, 0.42], [ax, -0.92, 0.3]]}
            radii={[0.045, 0.058, 0.058, 0.045]} c="#a83a34" rough={0.42} seg={48} radial={12} noise={0.03} seed={226 + arch} />
          {[0.72, 0.42, 0.12, -0.18, -0.48].map((y, j) => (
            <Loft key={j} pts={[[ax + 0.04, y, 0.36], [ax + 0.3, y - 0.06, 0.34]]}
              radii={[0.02, 0.008]} c="#d9c8b8" rough={0.55} seg={14} radial={7} />
          ))}
        </group>
      );
    })}
    <GillFilaments />
    {/* động mạch bụng (xanh, máu nghèo O2 tới mang) + động mạch lưng
        (đỏ, máu giàu O2 rời mang đi nuôi cơ thể) */}
    <VesselLoft pts={[[1.85, -0.95, 0.3], [1.35, -0.78, 0.38], [0.8, -0.7, 0.36]]} r={0.055} c="#4a6db3" flare={1.1} />
    <VesselLoft pts={[[0.72, 0.95, 0.3], [0.1, 1.0, 0.28], [-0.9, 0.92, 0.24], [-2.0, 0.68, 0.16]]} r={0.05} c="#c0453e" taperTo={0.55} />
    {/* nắp mang lật mở ra sau–trên, mép khe thoát nước rõ, không che lá mang */}
    <group position={[0.55, 0.9, 0.18]} rotation={[0, -0.3, 0.28]}>
      <Membrane origin={[0, -0.95, 0]} axisU={[0, 0, 1]} axisV={[0, 1, 0.1]}
        width={0.62} length={1.95} taper={0.22} curl={0.3} bend={0.18} c="#4f7d70" o={0.96} rough={0.34} seed={232} />
      <Loft pts={[[0.05, -0.9, 0.3], [0.14, 0, 0.36], [0.05, 0.92, 0.3]]}
        radii={[0.03, 0.04, 0.03]} c="#4d7368" rough={0.4} seg={40} radial={9} />
    </group>
  </group>
);

/** Phiến mang phóng đại: lá mỏng song song, máu chảy ngược dòng nước */
export const CountercurrentInset: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <RoundedSlab p={[0, 0, -0.2]} s={[2.5, 1.5, 0.1]} c="#dff1f7" rough={0.15} o={0.6} r={0.16} />
    <RoundedSlab p={[0, 0, -0.28]} s={[2.62, 1.62, 0.08]} c="#3f6d80" rough={0.4} metal={0.35} r={0.18} />
    {[0.48, 0.16, -0.16, -0.48].map((y, i) => (
      <group key={i}>
        <Membrane origin={[-1.05, y - 0.11, 0.02]} axisU={[0, 1, 0.15]} axisV={[1, 0.02, 0]}
          width={0.24} length={2.12} taper={0.08} curl={0.08} c="#e58a84" o={0.94} rough={0.38} seed={236 + i} />
        {/* mao mạch trong phiến: vào xanh bên trái, ra đỏ bên phải */}
        <VesselLoft r={0.03} c="#4a6db3" flare={0.9}
          pts={[[-1.08, y, 0.14], [-0.45, y + 0.05, 0.18], [0.05, y, 0.18]]} />
        <VesselLoft r={0.03} c="#c0392b" flare={0.9}
          pts={[[0.05, y, 0.18], [0.55, y - 0.05, 0.18], [1.08, y, 0.14]]} />
      </group>
    ))}
  </group>
);

/* ------------------------------------------------------------------ */
/* Chim: phổi parabronchi cứng + hệ túi khí nối phế quản               */
/* ------------------------------------------------------------------ */

export const BirdAirSacReal: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => {
  const sacRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const g = sacRef.current;
    if (!g) return;
    const k = 1 + 0.045 * Math.sin(clock.getElapsedTime() * 1.7);
    g.scale.set(k, k, 1);
  });
  const sac = (q: V3, r: number, sc: V3, c: string, seed: number) => (
    <TissueBlob p={q} r={r} s={[sc[0], sc[1], sc[2] * 0.55]} c={c} o={0.42} seed={seed} rough={0.16} />
  );
  return (
    <group position={p} scale={s}>
      {/* thân chim cắt mở: vỏ lông trong mờ, đầu + mỏ + mắt + cánh + đuôi */}
      <Loft pts={[[-1.85, -0.15, -0.25], [-1.1, 0.28, -0.25], [-0.2, 0.52, -0.25], [0.75, 0.62, -0.25], [1.45, 0.95, -0.25], [1.85, 1.32, -0.25]]}
        radii={[[0.3, 0.38], [0.55, 0.72], [0.64, 0.85], [0.56, 0.78], [0.36, 0.48], [0.24, 0.32]]}
        c="#9a7d5c" o={0.34} rough={0.7} seg={72} radial={26} noise={0.04} seed={241} />
      <Loft pts={[[1.98, 1.34, -0.1], [2.42, 1.26, -0.08], [2.78, 1.14, -0.06]]}
        radii={[[0.13, 0.16], [0.09, 0.11], [0.02, 0.035]]}
        c="#5c4a34" rough={0.42} seg={32} radial={14} noise={0.02} seed={242} />
      <Loft pts={[[1.95, 1.16, -0.1], [2.36, 1.1, -0.08], [2.66, 1.06, -0.06]]}
        radii={[[0.1, 0.09], [0.07, 0.06], [0.018, 0.025]]}
        c="#7d6547" rough={0.45} seg={28} radial={12} seed={243} />
      <TissueBlob p={[1.86, 1.48, 0.02]} r={0.095} s={[1, 1, 0.65]} c="#241f18" seed={244} rough={0.16} />
      <TissueBlob p={[1.89, 1.53, 0.09]} r={0.032} s={[1, 1, 0.6]} c="#ffffff" seed={245} rough={0.1} />
      {/* cánh gấp lông xếp lớp + đuôi lông lái */}
      {[0, 1, 2, 3].map(i => (
        <Membrane key={'wing' + i} origin={[0.55 - i * 0.14, 0.72 - i * 0.17, 0.42]}
          axisU={[0, 1, 0.2]} axisV={[-1, -0.32, 0.05]} width={0.42} length={1.75 - i * 0.12}
          taper={0.6} curl={0.1} c={i % 2 ? '#7d6547' : '#8f7452'} o={0.94} rough={0.78} seed={248 + i} />
      ))}
      {[-0.22, -0.07, 0.08, 0.23].map((dy, i) => (
        <Membrane key={'tail' + i} origin={[-1.8, -0.05 + dy, -0.05]} axisU={[0, 1, 0.15]}
          axisV={[-1, -0.38 + dy * 0.5, 0]} width={0.2} length={1.25} taper={0.35} curl={0.05}
          c="#6b543c" o={0.95} rough={0.78} seed={254 + i} />
      ))}
      {/* chân + ngón quặp */}
      <Loft pts={[[0.25, -0.55, 0.15], [0.32, -1.15, 0.2], [0.3, -1.62, 0.24]]}
        radii={[0.075, 0.05, 0.04]} c="#a8845c" rough={0.6} seg={32} radial={12} ridge={[0.1, 8]} seed={259} />
      {[-0.22, 0, 0.22].map((dx, i) => (
        <Loft key={'toe' + i} pts={[[0.3, -1.62, 0.26], [0.3 + dx, -1.78, 0.48], [0.32 + dx * 1.2, -1.86, 0.62]]}
          radii={[0.032, 0.024, 0.01]} c="#8f7452" rough={0.55} seg={22} radial={9} />
      ))}
      {/* khí quản vòng sụn + minh quản (syrinx) + phế quản chính */}
      <Loft pts={[[1.78, 1.22, 0.12], [1.45, 0.82, 0.18], [1.05, 0.52, 0.2], [0.72, 0.34, 0.2]]}
        radii={[0.075, 0.08, 0.082, 0.09]} c="#e0cdb2" rough={0.48} seg={56} radial={16} ridge={[0.14, 18]} seed={262} />
      <TissueBlob p={[0.66, 0.3, 0.2]} r={0.14} s={[1.15, 0.9, 0.9]} c="#c9a887" seed={263} rough={0.45} />
      <Loft pts={[[0.66, 0.3, 0.2], [0.3, 0.42, 0.18], [-0.25, 0.5, 0.14], [-0.85, 0.48, 0.1]]}
        radii={[0.07, 0.062, 0.055, 0.042]} c="#d9c3a5" rough={0.5} seg={52} radial={14} ridge={[0.1, 14]} seed={264} />
      {/* PHỔI cứng áp lưng: khối dẹt + parabronchi song song (khí một chiều) */}
      <Loft pts={[[0.55, 0.62, -0.02], [0, 0.72, -0.02], [-0.65, 0.68, -0.02], [-1.15, 0.52, -0.02]]}
        radii={[[0.3, 0.42], [0.36, 0.5], [0.34, 0.46], [0.22, 0.32]]}
        c="#c4746a" rough={0.46} seg={56} radial={24} noise={0.035} seed={266} />
      {[0.92, 0.72, 0.52, 0.32].map((y, i) => (
        <Loft key={'para' + i} pts={[[0.5, y, 0.3], [-0.1, y + 0.04, 0.34], [-0.95, y - 0.04, 0.28]]}
          radii={[0.042, 0.046, 0.038]} c="#e8b4a8" rough={0.4} seg={44} radial={11} ridge={[0.12, 16]} seed={268 + i} />
      ))}
      {/* HỆ TÚI KHÍ (phồng–xẹp như ống bễ): cổ, đòn, ngực trước/sau, bụng;
          cổ túi nối vào phế quản/phổi */}
      <group ref={sacRef}>
        {sac([1.28, 0.28, 0.28], 0.3, [1.15, 0.95, 0.7], '#b8c8cc', 274)}
        {sac([0.78, -0.08, 0.3], 0.38, [1.25, 1, 0.72], '#a9bcc2', 275)}
        {sac([0.18, -0.28, 0.3], 0.42, [1.3, 1.02, 0.74], '#c3d2d4', 276)}
        {sac([-0.55, -0.34, 0.28], 0.44, [1.32, 1.04, 0.74], '#b2c4c8', 277)}
        {sac([-1.28, -0.3, 0.24], 0.48, [1.38, 1.08, 0.76], '#ccd9da', 278)}
        {[[1.28, 0.5], [0.78, 0.24], [0.18, 0.08], [-0.55, 0.04], [-1.28, 0.12]].map(([x, y], i) => (
          <Loft key={'neck' + i} pts={[[x, y, 0.3], [x - 0.08, y + 0.3, 0.26]]}
            radii={[0.05, 0.036]} c="#c3d2d4" o={0.5} rough={0.35} seg={20} radial={10} seed={280 + i} />
        ))}
      </group>
      {/* xương ức + xương đòn làm khung đỡ */}
      <Loft pts={[[0.95, -0.42, 0.05], [0.2, -0.68, 0.05], [-0.7, -0.62, 0.05]]}
        radii={[0.05, 0.065, 0.045]} c="#e8ddc8" rough={0.55} seg={40} radial={10} seed={286} />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Não + hành não: bán cầu có rãnh, tiểu não gợn, trung khu hô hấp     */
/* ------------------------------------------------------------------ */

function brainGeometry(): THREE.BufferGeometry {
  return cached('brain', () => {
    const nu = 44, nv = 30;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let j = 0; j <= nv; j++) {
      const phi = (j / nv) * Math.PI;
      for (let i = 0; i <= nu; i++) {
        const th = (i / nu) * Math.PI * 2;
        const dir = new THREE.Vector3(Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th));
        // rãnh cuộn não: sóng gấp theo hướng, khe dọc giữa hai bán cầu
        const fold = 0.055 * Math.sin(dir.x * 9 + dir.y * 6) * Math.sin(dir.z * 11 - dir.y * 4)
          + 0.03 * Math.sin(dir.y * 16 + dir.x * 7);
        const fissure = -0.14 * Math.exp(-Math.pow(dir.z / 0.16, 2)) * Math.max(0, dir.y);
        const r = 1 + fold + fissure;
        pos.push(dir.x * r * 1.18, dir.y * r * 0.88, dir.z * r * 0.94);
        uv.push(i / nu * 3, j / nv * 3);
      }
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + 1, c2 = a + nu + 1, d = c2 + 1;
      idx.push(a, c2, b, b, c2, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });
}

export const BrainStemReal: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <mesh geometry={brainGeometry()} material={tissueMaterial({ c: '#d9a08e', rough: 0.42, noiseScale: 5.5 })}
      scale={0.78} position={[0, 0.55, 0]} castShadow receiveShadow />
    {/* tiểu não gợn ngang sau–dưới */}
    <Loft pts={[[-0.62, -0.12, -0.1], [-0.2, -0.22, -0.05], [0.25, -0.2, -0.05], [0.6, -0.08, -0.1]]}
      radii={[[0.2, 0.26], [0.26, 0.32], [0.26, 0.32], [0.19, 0.25]]}
      c="#c98a76" rough={0.46} seg={48} radial={20} noise={0.03} seed={291} ridge={[0.07, 14]} />
    {/* cầu não + hành não + tuỷ sống; trung khu hô hấp phát sáng ở hành não */}
    <Loft pts={[[0.18, -0.05, 0.12], [0.12, -0.42, 0.14], [0.08, -0.85, 0.12], [0.08, -1.5, 0.08]]}
      radii={[[0.24, 0.28], [0.19, 0.23], [0.155, 0.19], [0.12, 0.15]]}
      c="#e3b49c" rough={0.44} seg={52} radial={20} noise={0.03} seed={292} />
    <TissueBlob p={[0.1, -0.62, 0.34]} r={0.14} s={[1.1, 1.3, 0.7]} c="#f59e0b" seed={293} rough={0.35} />
    <PulseRing p={[0.1, -0.62, 0.52]} r={0.24} c="#d97706" speed={0.8} />
    {/* mạch cảnh đưa máu (CO2/pH) lên não */}
    <VesselLoft pts={[[0.52, -1.55, 0.2], [0.48, -0.9, 0.26], [0.42, -0.35, 0.3], [0.3, 0.1, 0.32]]} r={0.045} c="#c0453e" taperTo={0.7} />
    <VesselLoft pts={[[0.68, -1.55, 0.12], [0.64, -0.85, 0.18], [0.56, -0.3, 0.22]]} r={0.038} c="#6276a8" taperTo={1.25} />
    {/* dây thần kinh hoành xuống cơ hoành */}
    <Strands r={0.02} sag={0.03} c="#f2d38a" pairs={[
      [[0.02, -0.7, 0.3], [-0.3, -1.75, 0.3]],
      [[0.18, -0.72, 0.3], [0.45, -1.75, 0.3]],
    ]} />
  </group>
);

/* ------------------------------------------------------------------ */
/* Phế nang: chùm cốc hở ôm lưới mao mạch + tiểu phế quản              */
/* ------------------------------------------------------------------ */

export const AlveoliReal: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => {
  const cups: { q: V3; r: number; rot: V3 }[] = [
    { q: [-0.62, -0.28, 0.1], r: 0.44, rot: [0.5, 0.2, 0.7] },
    { q: [0, -0.58, 0.16], r: 0.5, rot: [0.65, 0, 0.1] },
    { q: [0.62, -0.28, 0.1], r: 0.44, rot: [0.5, -0.2, -0.7] },
    { q: [-0.38, -1.0, 0.05], r: 0.42, rot: [0.4, 0.3, 0.45] },
    { q: [0.38, -1.0, 0.05], r: 0.42, rot: [0.4, -0.3, -0.45] },
    { q: [0, -0.08, -0.18], r: 0.4, rot: [0.3, 0, 0] },
  ];
  return (
    <group position={p} scale={s}>
      {/* tiểu phế quản tận chia nhánh vào từng túi phế nang */}
      <Loft pts={[[0, 1.35, 0], [0, 0.8, 0.04], [0, 0.35, 0.05]]}
        radii={[0.17, 0.15, 0.12]} c="#d9c3a5" rough={0.5} seg={36} radial={16} ridge={[0.04, 6]} seed={301} />
      {cups.map(({ q }, i) => (
        <Loft key={'duct' + i} pts={[[0, 0.38, 0.05], [q[0] * 0.55, (q[1] + 0.38) / 2, 0.08], [q[0], q[1] + 0.3, q[2]]]}
          radii={[0.075, 0.06, 0.045]} c="#e3cdb4" rough={0.5} seg={30} radial={12} seed={304 + i} />
      ))}
      {cups.map(({ q, r, rot }, i) => (
        <group key={'cup' + i} position={q} rotation={rot}>
          {/* cốc phế nang hở miệng: profile lathe lõm, thành mỏng, mép vành */}
          <DiscLathe tissue c="#f3c6bd" rough={0.34} o={0.94}
            profile={[[0.02, -r], [r * 0.55, -r * 0.92], [r * 0.88, -r * 0.55], [r, -r * 0.1], [r * 0.97, r * 0.28], [r * 0.86, r * 0.3], [r * 0.8, -r * 0.05], [r * 0.62, -r * 0.48], [r * 0.3, -r * 0.72], [0.02, -r * 0.76]]} />
          {/* lưới mao mạch ôm ngoài cốc: vòng + nhánh dọc */}
          {[0.12, -0.22, -0.52].map((yy, j) => {
            const rr = r * (0.99 - Math.abs(yy) * 0.35);
            const pts: V3[] = Array.from({ length: 13 }, (_, k) => {
              const a = (k / 12) * Math.PI * 2;
              return [Math.cos(a) * rr, yy * r, Math.sin(a) * rr] as V3;
            });
            return (
              <Loft key={j} pts={pts} radii={pts.map(() => 0.024)}
                c={j % 2 ? '#4a6db3' : '#c0392b'} rough={0.38} seg={56} radial={8} seed={312 + i * 3 + j} />
            );
          })}
          {[0.4, 2.2, 4.1].map((a, j) => (
            <VesselLoft key={'v' + j} r={0.026} c={j % 2 ? '#7d94c4' : '#d64541'} flare={0.9}
              pts={[[Math.cos(a) * r * 0.92, r * 0.24, Math.sin(a) * r * 0.92],
                    [Math.cos(a + 0.35) * r, -r * 0.25, Math.sin(a + 0.35) * r],
                    [Math.cos(a + 0.6) * r * 0.8, -r * 0.72, Math.sin(a + 0.6) * r * 0.8]]} />
          ))}
        </group>
      ))}
      {/* động–tĩnh mạch phổi nhỏ nuôi chùm phế nang */}
      <VesselLoft pts={[[-1.05, 0.55, 0.2], [-0.7, 0.05, 0.28], [-0.55, -0.5, 0.3]]} r={0.055} c="#6276a8" taperTo={0.6} />
      <VesselLoft pts={[[1.05, 0.55, 0.2], [0.7, 0.05, 0.28], [0.55, -0.5, 0.3]]} r={0.055} c="#c0453e" taperTo={0.6} />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Cơ hoành vòm + cung sườn: thở vào hạ xuống, lồng ngực mở            */
/* ------------------------------------------------------------------ */

export const DiaphragmReal: React.FC<{ p?: V3; w?: number }> = ({ p = [0, 0, 0], w = 3.4 }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const u = 0.5 + 0.5 * Math.sin(clock.getElapsedTime() * 1.35);
    g.position.y = -0.16 * u;
    g.scale.y = 1 - 0.22 * u;
  });
  const dome = cached(`dome|${w}`, () => {
    const nu = 36, nv = 16;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let j = 0; j <= nv; j++) {
      const v = j / nv;
      for (let i = 0; i <= nu; i++) {
        const a = (i / nu) * Math.PI * 2;
        const rr = v * w * 0.5;
        pos.push(Math.cos(a) * rr, 0.68 * (1 - v * v) + 0.05 * Math.sin(a * 3) * v, Math.sin(a) * rr * 0.52);
        uv.push(i / nu * 3, v * 2);
      }
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + 1, c2 = a + nu + 1, d = c2 + 1;
      idx.push(a, b, c2, b, d, c2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });
  return (
    <group position={p}>
      <group ref={ref}>
        <mesh geometry={dome} material={tissueMaterial({ c: '#a84f3e', rough: 0.48, noiseScale: 3.4 })} castShadow receiveShadow />
        {/* gân trung tâm nhạt màu + sợi cơ toả tia */}
        <TissueBlob p={[0, 0.66, 0]} r={0.42} s={[1.5, 0.32, 0.85]} c="#e8d9c0" seed={321} rough={0.55} />
        {[-1.35, -0.85, -0.4, 0.4, 0.85, 1.35].map((x, i) => (
          <Strands key={i} r={0.028} sag={0.02} c="#9c4636" pairs={[
            [[x * 0.25, 0.62, 0.28], [x, 0.02, 0.42]],
          ]} />
        ))}
      </group>
      {/* cung sườn hai bên ôm trên cơ hoành */}
      {[-1, 1].map(sd => (
        <group key={'rib' + sd}>
          {[0, 1, 2].map(i => (
            <Loft key={i}
              pts={[[sd * 0.28, 1.42 - i * 0.4, 0.42], [sd * (w * 0.38), 1.16 - i * 0.42, 0.48], [sd * (w * 0.46), 0.62 - i * 0.38, 0.3]]}
              radii={[0.045, 0.052, 0.04]} c="#e8ddc8" rough={0.52} seg={44} radial={10} noise={0.02} seed={326 + i} />
          ))}
        </group>
      ))}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Cẳng tay + bàn tay thật: da, gân, tĩnh mạch, động mạch quay         */
/* ------------------------------------------------------------------ */

const SKIN = '#e0aa84';
const SKIN_D = '#c98f66';

function Finger({ pts, r, nail = true }: { pts: V3[]; r: number; nail?: boolean }) {
  const tip = pts[pts.length - 1];
  return (
    <group>
      <Loft pts={pts} radii={pts.map((_, i) => r * (1 - i * 0.14))}
        c={SKIN} rough={0.52} seg={40} radial={14} noise={0.025} seed={331 + Math.round(r * 100)} ridge={[0.05, 3]} />
      {pts.slice(1, -1).map((q, i) => (
        <TissueBlob key={i} p={q} r={r * 1.02} s={[1, 0.92, 1]} c={SKIN_D} seed={336 + i} rough={0.55} />
      ))}
      {nail && (
        <TissueBlob p={[tip[0] + 0.02, tip[1] + r * 0.55, tip[2] + r * 0.35]} r={r * 0.62}
          s={[1.15, 0.38, 0.85]} c="#f2d7c9" seed={340} rough={0.3} />
      )}
    </group>
  );
}

/** Da người thật cắt từ body.glb (HRA VH_M_skin, CC BY 4.0):
    chỉ giữ nút skin, mọi nút mạch/cơ quan ẩn. */
function skinOnlyPart(name: string): OrganPartStyle {
  return name.toLowerCase().includes('skin')
    ? { id: null, c: '#dfa87e', rough: 0.5, noiseScale: 34 }
    : { id: null, c: '#dfa87e', hide: true };
}

/** Cẳng tay + bàn tay thật cắt từ body.glb: tay trái (x>0 trong file)
    xoay ngang nằm trên bàn, cổ tay ở x≈1,75, bàn tay tới x≈2,55.
    Điểm bắt mạch quay ở cổ tay phía ngón cái. */
export const ForearmHandReal: React.FC<{ p?: V3; s?: number; flip?: boolean }> = ({ p = [0, 0, 0], s = 1, flip }) => (
  <group position={p} scale={[flip ? -s : s, s, s]}>
    <OrganGLB
      url={`${import.meta.env.BASE_URL}models/body.glb.b64`}
      mapPart={skinOnlyPart}
      center={[0.38, 0.25, 0]}
      scale={8.5}
      rotation={[Math.PI, 0, 1.15]}
      cropBox={{ min: [0.235, -0.1, -0.13], max: [0.56, 0.6, 0.13] }}
    />
    {/* động mạch quay nổi nhẹ ở rãnh quay cổ tay + tĩnh mạch nông */}
    <VesselLoft pts={[[1.15, 0.22, 0.3], [1.55, 0.2, 0.34], [1.95, 0.22, 0.3]]}
      r={0.04} c="#c0453e" flare={0.85} taperTo={0.75} />
    <VesselLoft pts={[[-0.9, 0.3, 0.34], [0.1, 0.28, 0.38], [1.1, 0.24, 0.36]]}
      r={0.03} c="#7d94b8" flare={0.8} taperTo={0.7} />
    {/* tay áo ngắn ở đầu cánh tay */}
    <Loft pts={[[-2.62, 0.05, 0], [-2.2, 0.05, 0]]}
      radii={[[0.56, 0.6], [0.54, 0.58]]} c="#3f6d8c" rough={0.78} seg={24} radial={24} noise={0.03} seed={364} ridge={[0.04, 5]} />
  </group>
);

/** Bàn tay thật của tay kia (cắt từ body.glb, phía x<0) ấn xuống
    rãnh quay cổ tay: ngón hướng xuống, mu tay phía trên. */
export const PressingFingers: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <OrganGLB
      url={`${import.meta.env.BASE_URL}models/body.glb.b64`}
      mapPart={skinOnlyPart}
      center={[-0.44, 0.1, 0]}
      scale={8.5}
      offset={[0, 0.75, 0]}
      rotation={[0, 0, 0.55]}
      cropBox={{ min: [-0.56, -0.1, -0.13], max: [-0.32, 0.2, 0.13] }}
    />
    {/* tay áo ở cổ tay phía trên */}
    <Loft pts={[[-0.42, 1.7, -0.05], [-0.22, 1.28, 0]]}
      radii={[[0.44, 0.48], [0.4, 0.44]]} c="#3f6d8c" rough={0.78} seg={24} radial={20} noise={0.03} seed={373} ridge={[0.04, 5]} />
  </group>
);

/* ------------------------------------------------------------------ */
/* Dụng cụ thật: ống nghe, đồng hồ bấm giờ, huyết áp kế + bao đo      */
/* ------------------------------------------------------------------ */

export const StethoscopeReal: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    {/* đầu nghe hai mặt: màng lớn + chuông nhỏ, vành kim loại, thân xoay */}
    <group position={[-0.85, 0.12, 0.25]} rotation={[Math.PI / 2.4, 0, 0.3]}>
      <DiscLathe profile={[[0.02, -0.09], [0.2, -0.09], [0.3, -0.04], [0.34, 0.03], [0.32, 0.09], [0.24, 0.11]]}
        c="#b9c4ce" rough={0.24} metal={0.9} />
      <DiscLathe p={[0, 0.1, 0]} profile={[[0.02, 0], [0.2, 0.008], [0.27, 0.03], [0.24, 0.055]]}
        c="#e8eef2" rough={0.32} />
      <DiscLathe p={[0, -0.16, 0]} profile={[[0.02, 0], [0.13, 0.01], [0.18, 0.05], [0.15, 0.09]]}
        c="#9fb0bd" rough={0.26} metal={0.9} />
    </group>
    <Loft pts={[[-0.72, 0.3, 0.22], [-0.45, 0.42, 0.18]]} radii={[0.055, 0.045]}
      c="#8fa2b2" rough={0.28} seg={20} radial={12} />
    {/* ống dẫn dày uốn vòng trên bàn, chẻ Y kim loại */}
    <Loft pts={[[-0.45, 0.42, 0.18], [0.05, 0.52, 0.1], [0.55, 0.3, 0.16], [0.62, -0.18, 0.24], [0.2, -0.48, 0.3], [-0.35, -0.42, 0.28], [-0.62, -0.05, 0.26]]}
      radii={[0.075, 0.078, 0.078, 0.075, 0.072, 0.07, 0.066]}
      c="#24344d" rough={0.42} seg={96} radial={16} noise={0.012} seed={381} />
    <Loft pts={[[-0.35, -0.42, 0.28], [-0.15, -0.72, 0.3]]} radii={[0.06, 0.045]}
      c="#24344d" rough={0.42} seg={24} radial={14} seed={382} />
    {/* hai ống tai kim loại cong + đệm tai mềm + lò xo headset */}
    {[-1, 1].map(sd => (
      <group key={sd}>
        <Loft pts={[[-0.15, -0.72, 0.3], [sd * 0.28, -1.02, 0.3], [sd * 0.52, -1.42, 0.28]]}
          radii={[0.038, 0.034, 0.03]} c="#aebcc8" rough={0.24} seg={40} radial={12} seed={384 + sd} />
        <TissueBlob p={[sd * 0.56, -1.5, 0.28]} r={0.085} s={[1, 1.25, 1]} c="#e8e2d8" seed={386 + sd} rough={0.6} />
      </group>
    ))}
    <Loft pts={[[-0.42, -1.18, 0.22], [0, -1.34, 0.2], [0.42, -1.18, 0.22]]}
      radii={[0.022, 0.025, 0.022]} c="#7c8a99" rough={0.3} seg={40} radial={9} seed={388} />
  </group>
);

export const StopwatchReal: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    {/* vỏ kim loại bo profile + mặt số + vành kính */}
    <DiscLathe rot={[Math.PI / 2, 0, 0]}
      profile={[[0.02, -0.11], [0.42, -0.11], [0.56, -0.06], [0.6, 0.02], [0.56, 0.1], [0.46, 0.13]]}
      c="#aebcc8" rough={0.22} metal={0.92} />
    <DiscLathe p={[0, 0, 0.1]} rot={[Math.PI / 2, 0, 0]}
      profile={[[0.02, 0], [0.44, 0.005], [0.5, 0.03]]} c="#f7f4ea" rough={0.5} />
    <DiscLathe p={[0, 0, 0.14]} rot={[Math.PI / 2, 0, 0]}
      profile={[[0.02, 0.035], [0.36, 0.025], [0.5, 0]]} c="#dff1f7" rough={0.08} o={0.35} />
    {/* vạch chia giây + vạch phút dài */}
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return (
        <RoundedSlab key={i} p={[Math.sin(a) * 0.42, Math.cos(a) * 0.42, 0.135]}
          s={[0.028, i % 3 === 0 ? 0.11 : 0.07, 0.018]} c="#334155" rough={0.5} rot={[0, 0, -a]} r={0.01} />
      );
    })}
    {/* kim giây đỏ + kim phút + trục giữa */}
    <Loft pts={[[0, -0.12, 0.15], [0.1, 0.34, 0.15]]} radii={[0.016, 0.008]} c="#c0392b" rough={0.4} seg={16} radial={8} />
    <Loft pts={[[0, 0, 0.145], [-0.24, 0.18, 0.145]]} radii={[0.024, 0.012]} c="#334155" rough={0.4} seg={16} radial={8} />
    <DiscLathe p={[0, 0, 0.14]} rot={[Math.PI / 2, 0, 0]}
      profile={[[0.045, 0], [0.05, 0.035], [0.02, 0.05]]} c="#334155" rough={0.35} metal={0.6} />
    {/* núm vặn có gờ + nút bấm + quai treo */}
    <DiscLathe p={[0, 0.68, 0]} profile={[[0.05, 0], [0.11, 0.03], [0.12, 0.12], [0.09, 0.17]]}
      c="#8fa2b2" rough={0.3} metal={0.9} />
    <DiscLathe p={[0.34, 0.58, 0]} rot={[0, 0, -0.6]} profile={[[0.04, 0], [0.08, 0.03], [0.075, 0.11]]}
      c="#7c8a99" rough={0.3} metal={0.9} />
    <Loft pts={[[-0.14, 0.78, 0], [0, 1.02, 0], [0.14, 0.78, 0]]} radii={[0.028, 0.03, 0.028]}
      c="#aebcc8" rough={0.24} seg={36} radial={10} seed={391} />
  </group>
);

/** Bao đo huyết áp quấn quanh cánh tay: vải, mép may, miếng dán, vạch động mạch */
export const CuffReal: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <Loft pts={[[-0.55, 0, 0], [0, 0.01, 0], [0.55, 0, 0]]}
      radii={[[0.6, 0.64], [0.62, 0.66], [0.6, 0.64]]}
      c="#2456a6" rough={0.82} seg={36} radial={30} noise={0.02} seed={401} ridge={[0.025, 4]} />
    {/* mép vải + đường may hai đầu bao */}
    {[-0.52, 0.52].map((x, i) => (
      <Loft key={'edge' + i} pts={[[x, 0.58, 0.24], [x, 0.1, 0.62], [x, -0.42, 0.42]]}
        radii={[0.035, 0.04, 0.035]} c="#1b4076" rough={0.85} seg={36} radial={10} seed={403 + i} />
    ))}
    {/* miếng dán velcro + vạch chỉ động mạch cánh tay */}
    <RoundedSlab p={[0.18, 0.28, 0.6]} s={[0.72, 0.5, 0.07]} c="#2f6bc0" rough={0.9} rot={[0.35, 0, 0.05]} r={0.05} />
    <RoundedSlab p={[-0.28, -0.18, 0.62]} s={[0.09, 0.62, 0.05]} c="#f2f5f8" rough={0.7} rot={[0.25, 0, 0]} r={0.03} />
    {/* đầu nối ống khí */}
    <Loft pts={[[0.42, -0.42, 0.42], [0.62, -0.66, 0.5]]} radii={[0.07, 0.055]}
      c="#334155" rough={0.5} seg={20} radial={12} seed={406} />
  </group>
);


/** Số 7 đoạn trên màn hình huyết áp kế: 118 / 76 */
const SEG7: Record<string, number[]> = {
  '1': [1, 2], '7': [0, 1, 2], '8': [0, 1, 2, 3, 4, 5, 6], '6': [0, 2, 3, 4, 5, 6], '2': [0, 1, 6, 4, 3],
};
const Digit7: React.FC<{ d: string; p: V3; s?: number }> = ({ d, p, s = 1 }) => {
  const on = SEG7[d] || [];
  const seg: { p: V3; s: V3 }[] = [
    { p: [0, 0.16, 0], s: [0.13, 0.035, 0.02] }, { p: [0.075, 0.08, 0], s: [0.035, 0.13, 0.02] },
    { p: [0.075, -0.08, 0], s: [0.035, 0.13, 0.02] }, { p: [0, -0.16, 0], s: [0.13, 0.035, 0.02] },
    { p: [-0.075, -0.08, 0], s: [0.035, 0.13, 0.02] }, { p: [-0.075, 0.08, 0], s: [0.035, 0.13, 0.02] },
    { p: [0, 0, 0], s: [0.13, 0.035, 0.02] },
  ];
  return (
    <group position={p} scale={s}>
      {seg.map((g, i) => on.includes(i) && (
        <RoundedSlab key={i} p={g.p} s={g.s} c="#17352e" rough={0.4} r={0.012} />
      ))}
    </group>
  );
};

export const BPMonitorReal: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    {/* thân máy bo góc đứng trên bàn, chân đế, mặt trước nghiêng nhẹ */}
    <RoundedSlab s={[1.55, 1.95, 0.62]} c="#eef2f5" rough={0.38} r={0.2} />
    <RoundedSlab p={[0, -1.02, 0.12]} s={[1.35, 0.22, 0.95]} c="#c9d4de" rough={0.5} r={0.08} />
    <RoundedSlab p={[0, 0.42, 0.3]} s={[1.22, 1.02, 0.1]} c="#20303e" rough={0.16} r={0.1} />
    <RoundedSlab p={[0, 0.42, 0.36]} s={[1.08, 0.88, 0.04]} c="#bfe0d8" rough={0.22} r={0.07} />
    {/* số đo thật trên màn hình: tâm thu 118, tâm trương 76, mạch 72 */}
    <Digit7 d="1" p={[-0.36, 0.62, 0.4]} /><Digit7 d="1" p={[-0.14, 0.62, 0.4]} /><Digit7 d="8" p={[0.1, 0.62, 0.4]} />
    <Digit7 d="7" p={[-0.36, 0.18, 0.4]} s={0.85} /><Digit7 d="6" p={[-0.12, 0.18, 0.4]} s={0.85} />
    <Digit7 d="7" p={[0.28, 0.18, 0.4]} s={0.85} /><Digit7 d="2" p={[0.5, 0.18, 0.4]} s={0.85} />
    {/* nút nguồn + nút bộ nhớ + đèn báo */}
    <DiscLathe p={[-0.42, -0.48, 0.3]} rot={[Math.PI / 2, 0, 0]}
      profile={[[0.02, 0], [0.17, 0.01], [0.19, 0.06], [0.15, 0.09]]} c="#22a06b" rough={0.35} />
    <DiscLathe p={[0.08, -0.48, 0.3]} rot={[Math.PI / 2, 0, 0]}
      profile={[[0.02, 0], [0.14, 0.01], [0.16, 0.055], [0.12, 0.08]]} c="#5b7d8c" rough={0.4} />
    <TissueBlob p={[0.48, -0.48, 0.36]} r={0.055} s={[1, 1, 0.6]} c="#f59e0b" seed={411} rough={0.3} />
    {/* cổng ống khí bên hông */}
    <Loft pts={[[-0.78, -0.62, 0.1], [-1.0, -0.72, 0.16]]} radii={[0.075, 0.06]}
      c="#334155" rough={0.5} seg={18} radial={12} seed={412} />
  </group>
);

/* ------------------------------------------------------------------ */
/* Ếch mổ lộ tim trên khay: ghim, vạt da mở, tim 3 ngăn đập             */
/* ------------------------------------------------------------------ */

export const FrogHeartReal: React.FC<{ p?: V3; s?: number; beatSpeed?: number; beatAmp?: number }> = ({
  p = [0, 0, 0], s = 1, beatSpeed = 1, beatAmp = 0.07,
}) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const u = Math.pow(Math.max(0, Math.sin(clock.getElapsedTime() * 3.4 * beatSpeed)), 3);
    const k = 1 + beatAmp * u;
    g.scale.set(k, k, 1);
  });
  return (
    <group position={p} scale={s}>
      <group ref={ref}>
        {/* xoang tĩnh mạch mỏng sau + 2 tâm nhĩ + 1 tâm thất chung hình nón */}
        <TissueBlob p={[0, 0.34, -0.08]} r={0.2} s={[1.25, 0.7, 0.7]} c="#7d90b8" seed={421} rough={0.45} />
        <Loft pts={[[-0.2, 0.34, 0.06], [-0.22, 0.12, 0.12], [-0.16, -0.04, 0.1]]}
          radii={[[0.15, 0.17], [0.18, 0.2], [0.13, 0.15]]} c="#7183ad" rough={0.44} seg={36} radial={18} noise={0.035} seed={422} />
        <Loft pts={[[0.2, 0.34, 0.06], [0.22, 0.12, 0.12], [0.16, -0.04, 0.1]]}
          radii={[[0.15, 0.17], [0.18, 0.2], [0.13, 0.15]]} c="#b05146" rough={0.44} seg={36} radial={18} noise={0.035} seed={423} />
        <Loft pts={[[0, 0.02, 0.12], [0, -0.34, 0.16], [0, -0.66, 0.1]]}
          radii={[[0.27, 0.29], [0.3, 0.32], [0.1, 0.12]]} c="#96606e" rough={0.44} seg={44} radial={22} noise={0.04} seed={424} />
        {/* bè cơ + rãnh nhĩ–thất */}
        <Strands r={0.02} sag={0.03} c="#7c4556" pairs={[
          [[-0.18, -0.1, 0.38], [0.14, -0.5, 0.4]],
          [[0.18, -0.12, 0.38], [-0.12, -0.52, 0.4]],
        ]} />
        {/* thân động mạch chung chia hai cung lên phổi/cơ thể */}
        <Loft pts={[[0, -0.08, 0.3], [0.04, 0.22, 0.34], [0.02, 0.48, 0.28]]}
          radii={[0.11, 0.095, 0.075]} c="#a86a8a" rough={0.44} seg={36} radial={16} noise={0.03} seed={426} />
        <VesselLoft pts={[[0.02, 0.48, 0.28], [-0.34, 0.66, 0.2], [-0.62, 0.72, 0.12]]} r={0.05} c="#7183ad" taperTo={0.65} />
        <VesselLoft pts={[[0.02, 0.48, 0.28], [0.38, 0.68, 0.2], [0.66, 0.74, 0.12]]} r={0.05} c="#a86a8a" taperTo={0.65} />
      </group>
    </group>
  );
};

export const FrogDissectionReal: React.FC<{
  p?: V3; s?: number; beatSpeed?: number; beatAmp?: number;
}> = ({ p = [0, 0, 0], s = 1, beatSpeed = 1, beatAmp = 0.07 }) => (
  <group position={p} scale={s}>
    {/* khay mổ kim loại + lớp sáp/cork + gờ khay */}
    <RoundedSlab p={[0, -0.32, -0.1]} s={[4.3, 0.22, 2.9]} c="#aebcc8" rough={0.3} metal={0.85} r={0.14} />
    <RoundedSlab p={[0, -0.18, -0.05]} s={[3.95, 0.16, 2.55]} c="#8a6f4d" rough={0.9} r={0.1} />
    <group position={[0, 0.52, -0.18]} rotation={[-1.02, 0, 0]}>
    {/* thân ếch ngửa: bụng sáng, đầu + mắt + miệng, da ẩm bóng */}
    <Loft pts={[[0, -1.25, 0.05], [0, -0.55, 0.12], [0, 0.25, 0.14], [0, 0.85, 0.1], [0, 1.28, 0.02]]}
      radii={[[0.42, 0.5], [0.62, 0.72], [0.64, 0.74], [0.52, 0.62], [0.32, 0.42]]}
      c="#7fa85e" rough={0.28} seg={64} radial={28} noise={0.04} seed={431} />
    <Membrane origin={[0, -1.05, 0.62]} axisU={[1, 0, 0]} axisV={[0, 1, -0.08]}
      width={0.95} length={1.7} taper={0.35} curl={0.2} c="#efe9c8" o={0.96} rough={0.38} seed={432} />
    {[-1, 1].map(sd => (
      <group key={'eye' + sd}>
        <TissueBlob p={[sd * 0.34, 1.3, 0.3]} r={0.16} s={[1, 0.95, 0.9]} c="#c9a44a" seed={434 + sd} rough={0.22} />
        <TissueBlob p={[sd * 0.34, 1.32, 0.44]} r={0.07} s={[1.25, 0.55, 0.5]} c="#241f18" seed={436 + sd} rough={0.18} />
      </group>
    ))}
    <Loft pts={[[-0.4, 1.08, 0.42], [0, 1.0, 0.52], [0.4, 1.08, 0.42]]}
      radii={[0.02, 0.024, 0.02]} c="#4a5d34" seg={32} radial={8} />
    {/* chi duỗi ghim cố định: đùi–ống–bàn ngón, ghim đầu thuỷ tinh */}
    {[-1, 1].map(sd => (
      <group key={'limb' + sd}>
        <Loft pts={[[sd * 0.5, -0.85, 0.18], [sd * 1.25, -1.05, 0.22], [sd * 1.72, -0.72, 0.24]]}
          radii={[[0.2, 0.23], [0.16, 0.18], [0.09, 0.11]]} c="#648c48" seg={42} radial={16} noise={0.04} seed={440 + sd} />
        <Loft pts={[[sd * 1.72, -0.72, 0.24], [sd * 1.95, -1.25, 0.28]]}
          radii={[0.085, 0.055]} c="#6f9a52" seg={24} radial={12} seed={442 + sd} />
        {[-0.16, -0.05, 0.07, 0.18].map((dx, i) => (
          <Loft key={i} pts={[[sd * 1.95, -1.25, 0.3], [sd * (1.95 + dx), -1.62, 0.36]]}
            radii={[0.03, 0.014]} c="#7fa85e" seg={14} radial={8} />
        ))}
        <Loft pts={[[sd * 0.55, 0.62, 0.22], [sd * 1.3, 0.95, 0.26], [sd * 1.78, 0.78, 0.3]]}
          radii={[0.1, 0.075, 0.05]} c="#648c48" seg={36} radial={13} noise={0.035} seed={444 + sd} />
        {[-0.09, 0, 0.09].map((dx, i) => (
          <Loft key={'toe' + i} pts={[[sd * 1.78, 0.78, 0.32], [sd * (2.08 + dx), 0.62, 0.38]]}
            radii={[0.024, 0.011]} c="#7fa85e" seg={12} radial={8} />
        ))}
        {/* ghim qua bàn chân vào sáp */}
        {[[sd * 1.95, -1.3], [sd * 1.82, 0.82]].map(([x, y], i) => (
          <group key={'pin' + i}>
            <Loft pts={[[x, y, 0.62], [x, y, 0.18]]} radii={[0.016, 0.01]}
              c="#c7d2dc" rough={0.22} seg={14} radial={8} seed={448 + i} />
            <TissueBlob p={[x, y, 0.68]} r={0.07} s={[1, 1, 0.85]} c={i ? '#e0524d' : '#f2c14e'} seed={450 + i} rough={0.25} />
          </group>
        ))}
      </group>
    ))}
    {/* vạt da + cơ ngực lật mở hai bên, xương ức cắt, khoang ngực lộ tim */}
    {[-1, 1].map(sd => (
      <group key={'flap' + sd}>
        <Membrane origin={[sd * 0.34, -0.15, 0.62]} axisU={[0, 1, 0.1]} axisV={[sd, 0.12, 0.22]}
          width={1.15} length={0.85} taper={0.3} curl={0.24} bend={0.12}
          c="#d9b8a4" o={0.96} rough={0.45} seed={454 + sd} />
        <Membrane origin={[sd * 0.36, 0.62, 0.6]} axisU={[0, 1, 0.1]} axisV={[sd, -0.05, 0.2]}
          width={0.62} length={0.72} taper={0.35} curl={0.2}
          c="#c98a76" o={0.95} rough={0.48} seed={456 + sd} />
      </group>
    ))}
    <Membrane origin={[0, -0.32, 0.52]} axisU={[1, 0, 0]} axisV={[0, 1, -0.05]}
      width={0.85} length={1.25} taper={0.2} curl={0.14} c="#8e4a42" o={0.97} rough={0.55} seed={458} />
    {/* phổi ếch hai túi hồng hai bên tim + gan nâu dưới */}
    {[-1, 1].map(sd => (
      <TissueBlob key={'lung' + sd} p={[sd * 0.64, 0.1, 0.5]} r={0.27} s={[0.85, 1.35, 0.7]}
        c="#d98d84" o={0.94} seed={460 + sd} rough={0.4} />
    ))}
    <TissueBlob p={[0.28, -0.62, 0.58]} r={0.34} s={[1.35, 0.8, 0.65]} c="#7c3a34" seed={463} rough={0.45} />
    <TissueBlob p={[-0.34, -0.58, 0.56]} r={0.28} s={[1.2, 0.75, 0.6]} c="#8a463c" seed={464} rough={0.45} />
    {/* TIM ẾCH lộ rõ đập nhịp nhàng, giữ ẩm dung dịch sinh lí */}
    <FrogHeartReal p={[0, 0.42, 1.0]} s={1.55} beatSpeed={beatSpeed} beatAmp={beatAmp} />
    {/* ô kính lúp viền kim loại phóng to tim ếch */}
    <Loft pts={Array.from({ length: 25 }, (_, i) => { const a = i / 24 * Math.PI * 2; return [Math.cos(a) * 1.05, 0.42 + Math.sin(a) * 1.05, 1.28] as V3; })}
      radii={Array.from({ length: 25 }, () => 0.045)} c="#5b7d8c" rough={0.25} seg={96} radial={10} seed={467} />
    <Membrane origin={[0, 0.42, 1.24]} axisU={[1, 0, 0]} axisV={[0, 1, 0]} width={1.8} length={0.9} taper={0} curl={0} c="#dff2f7" o={0.14} rough={0.08} seed={468} />
    <Loft pts={[[0.65, -0.22, 1.28], [1.25, -0.85, 1.28]]} radii={[0.055, 0.045]} c="#5b7d8c" rough={0.3} seg={20} radial={10} seed={469} />
    {[[-0.3, 0.85], [0.34, 0.72], [0.1, -0.05]].map(([x, y], i) => (
      <TissueBlob key={'saline' + i} p={[x, y, 0.92]} r={0.06} s={[1, 0.5, 0.8]} c="#d9eef5" o={0.72} seed={466 + i} rough={0.08} />
    ))}
    </group>
  </group>
);

/* ------------------------------------------------------------------ */
/* Dụng cụ mổ + kích thích + nhỏ giọt                                  */
/* ------------------------------------------------------------------ */

export const ScalpelReal: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    <Loft pts={[[0, -0.85, 0], [0, -0.2, 0], [0, 0.32, 0]]}
      radii={[[0.055, 0.04], [0.06, 0.045], [0.045, 0.035]]}
      c="#8fa2b2" rough={0.3} seg={36} radial={14} noise={0.015} seed={471} ridge={[0.06, 6]} />
    {/* lưỡi dao cong sắc, sống dày, mũi nhọn */}
    <Membrane origin={[0, 0.3, 0]} axisU={[1, 0, 0]} axisV={[0.12, 1, 0]}
      width={0.17} length={0.72} taper={0.82} curl={0.03} bend={0.05}
      c="#d7e1e9" o={1} rough={0.16} seed={472} />
    <Loft pts={[[-0.075, 0.32, 0.02], [-0.05, 0.68, 0.02], [0.06, 1.0, 0.02]]}
      radii={[0.02, 0.016, 0.006]} c="#aebcc8" rough={0.22} seg={30} radial={8} seed={473} />
  </group>
);

export const ForcepsReal: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    {[-1, 1].map(sd => (
      <group key={sd}>
        <Loft pts={[[sd * 0.09, -0.8, 0], [sd * 0.13, -0.25, 0.01], [sd * 0.07, 0.35, 0.02], [sd * 0.025, 0.88, 0.03]]}
          radii={[[0.045, 0.03], [0.052, 0.035], [0.04, 0.028], [0.018, 0.014]]}
          c="#b9c4ce" rough={0.24} seg={48} radial={12} noise={0.012} seed={476 + sd} />
        {[0, 1, 2].map(i => (
          <Loft key={i} pts={[[sd * 0.16, -0.42 + i * 0.14, 0.045], [sd * 0.1, -0.36 + i * 0.14, 0.05]]}
            radii={[0.012, 0.012]} c="#7c8a99" rough={0.35} seg={10} radial={7} />
        ))}
      </group>
    ))}
    <RoundedSlab p={[0, -0.86, 0]} s={[0.24, 0.14, 0.09]} c="#8fa2b2" rough={0.3} metal={0.85} r={0.04} />
  </group>
);

export const DropperReal: React.FC<{ p?: V3; s?: number; rot?: V3; liquidC?: string }> = ({
  p = [0, 0, 0], s = 1, rot, liquidC = '#f2a65a',
}) => (
  <group position={p} scale={s} rotation={rot}>
    {/* ống thuỷ tinh trong, cột dung dịch, đầu thuôn + giọt */}
    <Loft pts={[[0, -0.95, 0], [0, -0.55, 0], [0, 0.25, 0], [0, 0.62, 0]]}
      radii={[0.018, 0.075, 0.085, 0.07]} c="#dff1f7" o={0.42} rough={0.1} seg={48} radial={18} noise={0.008} seed={481} />
    <Loft pts={[[0, -0.78, 0], [0, -0.4, 0], [0, 0.05, 0]]}
      radii={[0.012, 0.055, 0.06]} c={liquidC} o={0.9} rough={0.3} seg={36} radial={14} seed={482} />
    <TissueBlob p={[0, -1.06, 0]} r={0.055} s={[0.8, 1.3, 0.8]} c={liquidC} o={0.92} seed={483} rough={0.2} />
    {/* núm cao su bóp + cổ nối */}
    <TissueBlob p={[0, 0.88, 0]} r={0.21} s={[1, 1.3, 1]} c="#c0392b" seed={484} rough={0.62} />
    <DiscLathe p={[0, 0.58, 0]} profile={[[0.07, 0], [0.11, 0.04], [0.1, 0.14], [0.075, 0.18]]}
      c="#8e2f35" rough={0.6} tissue />
    {[0.32, 0.12, -0.08].map((y, i) => (
      <Loft key={i} pts={[[0.07, y, 0.055], [0.11, y, 0.04]]} radii={[0.008, 0.008]}
        c="#5b7d8c" rough={0.5} seg={8} radial={6} />
    ))}
  </group>
);

export const SalineBottleReal: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <DiscLathe profile={[[0.02, -0.72], [0.34, -0.72], [0.42, -0.6], [0.42, 0.28], [0.34, 0.52], [0.17, 0.62], [0.17, 0.78]]}
      c="#cfe6ee" rough={0.14} o={0.55} />
    <DiscLathe p={[0, -0.68, 0]} profile={[[0.02, 0], [0.36, 0.01], [0.38, 0.75], [0.3, 0.92]]}
      c="#9fd3e8" rough={0.2} o={0.75} />
    <DiscLathe p={[0, 0.78, 0]} profile={[[0.19, 0], [0.21, 0.05], [0.2, 0.2], [0.16, 0.24]]}
      c="#2456a6" rough={0.45} />
    <RoundedSlab p={[0, -0.05, 0.4]} s={[0.58, 0.62, 0.05]} c="#f7f4ea" rough={0.8} r={0.04} />
    {[-0.16, 0, 0.16].map((dy, i) => (
      <Loft key={i} pts={[[-0.2, -0.05 + dy, 0.44], [0.2, -0.05 + dy, 0.44]]}
        radii={[0.012, 0.012]} c="#5b7d8c" rough={0.7} seg={10} radial={6} />
    ))}
  </group>
);

export const StimulatorReal: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    <RoundedSlab s={[1.7, 1.25, 0.72]} c="#334155" rough={0.45} r={0.14} />
    <RoundedSlab p={[0, 0.18, 0.35]} s={[1.42, 0.72, 0.08]} c="#e8eef2" rough={0.4} r={0.08} />
    {/* núm chỉnh điện áp có vạch + đèn báo */}
    <DiscLathe p={[-0.42, 0.18, 0.38]} rot={[Math.PI / 2, 0, 0]}
      profile={[[0.02, 0], [0.24, 0.01], [0.27, 0.1], [0.22, 0.16]]} c="#1f2a38" rough={0.5} />
    <Loft pts={[[-0.42, 0.3, 0.56], [-0.3, 0.42, 0.56]]} radii={[0.018, 0.014]} c="#f2c14e" rough={0.4} seg={12} radial={7} />
    {Array.from({ length: 7 }, (_, i) => {
      const a = -2.2 + i * 0.73;
      return (
        <RoundedSlab key={i} p={[-0.42 + Math.sin(a) * 0.38, 0.18 + Math.cos(a) * 0.38, 0.4]}
          s={[0.025, 0.08, 0.02]} c="#5b7d8c" rough={0.5} rot={[0, 0, -a]} r={0.01} />
      );
    })}
    <TissueBlob p={[0.48, 0.38, 0.42]} r={0.07} s={[1, 1, 0.6]} c="#e0524d" seed={491} rough={0.3} />
    {/* hai cọc điện cực đỏ/đen + công tắc */}
    {[0.28, 0.62].map((x, i) => (
      <DiscLathe key={i} p={[x, -0.38, 0.36]} rot={[Math.PI / 2, 0, 0]}
        profile={[[0.02, 0], [0.1, 0.01], [0.11, 0.1], [0.08, 0.14]]}
        c={i ? '#1f2a38' : '#c0392b'} rough={0.4} />
    ))}
    <RoundedSlab p={[-0.52, -0.42, 0.38]} s={[0.34, 0.18, 0.1]} c="#f2c14e" rough={0.45} rot={[0.25, 0, 0]} r={0.04} />
  </group>
);

export const GloveReal: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    {/* găng tay cao su phẳng trên bàn: lòng + 5 ngón + cổ găng */}
    <Membrane origin={[0, -0.55, 0]} axisU={[1, 0, 0]} axisV={[0, 1, 0.06]}
      width={0.85} length={1.05} taper={0.18} curl={0.1} c="#7fc4de" o={0.96} rough={0.55} seed={501} />
    {[-0.32, -0.11, 0.11, 0.32].map((x, i) => (
      <Loft key={i} pts={[[x, 0.42, 0.06], [x * 1.12, 0.95 - Math.abs(x) * 0.35, 0.08]]}
        radii={[0.085, 0.062]} c="#8ecfe6" rough={0.55} seg={28} radial={13} noise={0.02} seed={503 + i} />
    ))}
    <Loft pts={[[-0.42, -0.05, 0.06], [-0.78, 0.28, 0.08]]} radii={[0.095, 0.07]}
      c="#8ecfe6" rough={0.55} seg={28} radial={13} noise={0.02} seed={508} />
    <RoundedSlab p={[0, -0.68, 0.04]} s={[0.92, 0.3, 0.1]} c="#5aa8c4" rough={0.6} r={0.08} />
  </group>
);

/** Dây thần kinh hỗn hợp tới tim: thân vàng nhạt có bó sợi + nhánh */
export const NerveReal: React.FC<{ pts: V3[]; r?: number }> = ({ pts, r = 0.045 }) => (
  <group>
    <Loft pts={pts} radii={pts.map((_, i) => r * (1 - i * 0.1))}
      c="#f2d38a" rough={0.5} seg={64} radial={13} noise={0.03} seed={511} ridge={[0.09, 18]} />
    <Strands r={r * 0.32} sag={0.02} c="#e8bd6a" pairs={[
      [pts[1], [pts[1][0] + 0.35, pts[1][1] - 0.42, pts[1][2] + 0.08]],
      [pts[2], [pts[2][0] - 0.3, pts[2][1] - 0.4, pts[2][2] + 0.08]],
    ]} />
  </group>
);
