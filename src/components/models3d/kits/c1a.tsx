/**
 * Kit cụm 1 đợt 3 (c1a) — dùng cho b11_m01 (khái quát trao đổi chất) và
 * b11_m08 (tiêu hoá động vật). Không sửa kit cũ/engine.
 *
 * GLB tiêu hoá: public/models/c1a-digestive.glb.b64 — gộp 5 cơ quan cùng
 * hệ toạ độ giải phẫu HRA (Human Reference Atlas, HuBMAP Consortium),
 * giấy phép CC BY 4.0 (badge giấy phép trong README repo gốc, kiểm
 * 22/12/2026): https://github.com/hubmapconsortium/ccf-3d-reference-object-library
 * Nguồn trong VH_Male/v1.2/: VH_M_Small_Intestine.glb (618.560 B),
 * SBU_M_Intestine_Large.glb (686.888 B), VH_M_Liver.glb (1.135.892 B),
 * VH_M_Pancreas.glb (265.276 B), VH_M_Gallbladder.glb (64.152 B).
 * Bỏ nút chồng lớp (phân đoạn gan, ấn lõm, hồi tràng tận…), giữ vỏ bao
 * gan + dây chằng liềm/tròn, ruột non, đại tràng + manh tràng + ruột
 * thừa, tuỵ, túi mật. Xử lý glTF Transform 4.5.1: weld → simplify
 * (ratio 0,38) → meshopt; kết quả 388.384 B, 71.362 tam giác, 25 nút,
 * hộp bao x[-0,133;0,143] y[-0,039;0,455] z[-0,086;0,139] (mét).
 * Chỉ để bản .glb.b64 (kênh đẩy code UTF-8), web giải mã tại chỗ qua
 * OrganGLB của kit organ (cache một lần, mọi bản giai đoạn dùng chung).
 *
 * GLB thật Bài 8: public/models/c1a-bai08-real.glb.b64 (tải lười, meshopt,
 * pháp tuyến mượt gộp đỉnh). Nửa sọ trái + hàm + 14 răng + lợi + khí quản,
 * thực quản FMA7131, dạ dày FMA7148 nguyên dáng chữ J cắt cửa sổ gọn
 * mặt trước (không dựng cơ hoành FMA13295 — tấm lớn che dạ dày như vải),
 * lách FMA7196 sau đáy vị, từ BodyParts3D: "BodyParts3D, © The Database Center for Life
 * Science licensed under CC Attribution 4.0 International" (STL qua
 * github.com/Kevin-Mattheus-Moerman/BodyParts3D). Sọ Canis dirus Leidy
 * (USNM V8306) và sọ + hàm hươu đuôi trắng Odocoileus virginianus
 * (EO404749) từ Smithsonian Open Access, CC0 (3d.si.edu). Lưỡi, khẩu cái,
 * hầu, nắp thanh quản, 3 tuyến nước bọt không có trong bộ STL nên dựng bổ
 * sung hồng be đúng vị trí giải phẫu trên nền sọ thật.
 *
 * Hình tự dựng: loft trục cong bán kính thay đổi (kit organ), màng,
 * sợi, khối mô nhiễu, protein gồ ghề (kit micro), lưới tham số biến
 * dạng + màu đỉnh (amip, mũ nấm, răng). Không ellipsoid/capsule trơn
 * ghép thay vật thật; hạt nhỏ duy nhất là enzyme/lysosome/vi nhung mao
 * instanced. Mọi geometry/material tự dựng đều cache cấp module.
 */
import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Flow, M, Tag } from '../engine';
import {
  OrganGLB, Loft, Membrane, TissueBlob, Strands, VesselLoft, Lumen,
  type OrganPartStyle, type V3,
} from './organ';
import { ProteinBlob, seeded } from './micro';

export type { V3 };

/* ------------------------------------------------------------------ */
/* Cache dùng chung + vật liệu màu đỉnh                                */
/* ------------------------------------------------------------------ */
const _geo = new Map<string, THREE.BufferGeometry>();
function cachedGeo(key: string, build: () => THREE.BufferGeometry): THREE.BufferGeometry {
  const hit = _geo.get(key);
  if (hit) return hit;
  const g = build();
  _geo.set(key, g);
  return g;
}
const _mat = new Map<string, THREE.Material>();
function vMat(key: string, rough = 0.55, opacity = 1): THREE.Material {
  const k = `${key}|${rough}|${opacity}`;
  const hit = _mat.get(k);
  if (hit) return hit;
  const m = new THREE.MeshPhysicalMaterial({
    vertexColors: true, roughness: rough, metalness: 0,
    clearcoat: opacity < 1 ? 0.5 : 0.18, clearcoatRoughness: 0.5,
    sheen: 0.45, sheenRoughness: 0.7, sheenColor: new THREE.Color('#fff7ed'),
    envMapIntensity: 0.8, transparent: opacity < 1, opacity,
    depthWrite: opacity >= 0.92, side: THREE.DoubleSide,
  });
  _mat.set(k, m);
  return m;
}
const mixC = (a: string, b: string, u: number) =>
  new THREE.Color(a).lerp(new THREE.Color(b), THREE.MathUtils.clamp(u, 0, 1));
const noise3 = (x: number, y: number, z: number) =>
  Math.sin(x * 3.1 + y * 1.7) * 0.45 + Math.sin(y * 4.3 - z * 2.9) * 0.32 + Math.sin(z * 5.7 + x * 2.3) * 0.23;

/** Lưới tham số cầu biến dạng theo hướng (thuỳ giả túc, sần bề mặt) + màu đỉnh */
function deformedGeo(
  key: string, r: number,
  disp: (d: THREE.Vector3) => number,
  color: (d: THREE.Vector3, rr: number) => THREE.Color,
  seg = 44,
): THREE.BufferGeometry {
  return cachedGeo(key, () => {
    const nu = seg, nv = Math.round(seg * 0.72);
    const pos: number[] = [], col: number[] = [], idx: number[] = [];
    for (let j = 0; j <= nv; j++) {
      const phi = (j / nv) * Math.PI;
      for (let i = 0; i <= nu; i++) {
        const th = (i / nu) * Math.PI * 2;
        const d = new THREE.Vector3(Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th));
        const rr = r * disp(d);
        pos.push(d.x * rr, d.y * rr, d.z * rr);
        const c = color(d, rr);
        col.push(c.r, c.g, c.b);
      }
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + 1, c2 = a + nu + 1, d2 = c2 + 1;
      idx.push(a, c2, b, b, c2, d2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });
}

/** Lathe hồ sơ [bán kính, y] + màu đỉnh theo vị trí (mũ nấm, răng) */
function latheGeo(
  key: string, profile: [number, number][],
  color: (p: THREE.Vector3) => THREE.Color, seg = 40,
): THREE.BufferGeometry {
  return cachedGeo(key, () => {
    const pts = profile.map(([x, y]) => new THREE.Vector2(Math.max(0.001, x), y));
    const g = new THREE.LatheGeometry(pts, seg);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(pos.count * 3);
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const c = color(v);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  });
}

/** Hạt instanced thuôn (vi nhung mao, nhú dạ cỏ): một draw call, cache chung */
const InstancedTips: React.FC<{
  items: { p: V3; dir: V3; len: number; r: number; c: string }[];
}> = ({ items }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = cachedGeo('c1a-tip', () => {
    // nón thuôn bo đầu dựng bằng lathe, trục +y, cao 1, bán kính gốc 1
    const pts = [[0.001, 0], [0.92, 0.02], [1, 0.18], [0.78, 0.55], [0.45, 0.85], [0.16, 0.98], [0.001, 1]]
      .map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 9);
  });
  const mat = useMemo(() => {
    const k = 'c1a-tip-mat';
    const hit = _mat.get(k);
    if (hit) return hit as THREE.MeshPhysicalMaterial;
    const m = new THREE.MeshPhysicalMaterial({
      roughness: 0.52, clearcoat: 0.3, sheen: 0.4, sheenColor: new THREE.Color('#fff7ed'),
      envMapIntensity: 0.75,
    });
    _mat.set(k, m);
    return m;
  }, []);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    items.forEach((it, i) => {
      const dir = new THREE.Vector3(...it.dir).normalize();
      q.setFromUnitVectors(up, dir);
      m4.compose(new THREE.Vector3(...it.p), q, new THREE.Vector3(it.r, it.len, it.r));
      mesh.setMatrixAt(i, m4);
      mesh.setColorAt(i, new THREE.Color(it.c));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [items]);
  return <instancedMesh ref={ref} args={[geo, mat, items.length]} frustumCulled={false} castShadow receiveShadow />;
};

/* ------------------------------------------------------------------ */
/* Hệ tiêu hoá người GLB (HRA CC BY 4.0)                               */
/* ------------------------------------------------------------------ */
function digestiveStyle(name: string, variant: 'tract' | 'absorb'): OrganPartStyle {
  const n = name.toLowerCase();
  const colon = n.includes('colon') || n.includes('rectum') || n.includes('caecum') || n.includes('appendix');
  if (n.includes('liver_capsule')) return { id: variant === 'absorb' ? 'enzymes_bile' : 'digestive_tract', c: '#7c3a34', rough: 0.42, noiseScale: 95 };
  if (n.includes('ligament')) return { id: variant === 'absorb' ? null : 'digestive_tract', c: '#c9a58a', rough: 0.6, opacity: variant === 'absorb' ? 0.5 : 1, noiseScale: 120 };
  if (n.includes('gallbladder')) return { id: variant === 'absorb' ? 'enzymes_bile' : 'digestive_tract', c: '#5b7f2e', rough: 0.4, noiseScale: 150 };
  if (n.includes('pancreas')) return { id: variant === 'absorb' ? 'enzymes_bile' : 'digestive_tract', c: '#d9a05b', rough: 0.52, noiseScale: 140 };
  if (colon) {
    return variant === 'absorb'
      ? { id: null, c: '#b98a6e', rough: 0.55, opacity: 0.3, noiseScale: 100 }
      : { id: 'digestive_tract', c: '#b98a6e', rough: 0.5, noiseScale: 100 };
  }
  // ruột non: hồi tràng, hỗng tràng, tá tràng
  return { id: variant === 'absorb' ? 'small_intestine' : 'digestive_tract', c: '#c98a76', rough: 0.48, noiseScale: 105 };
}
const tractPart = (name: string) => digestiveStyle(name, 'tract');
const absorbPart = (name: string) => digestiveStyle(name, 'absorb');

/** Tâm hộp bao GLB tiêu hoá (mét, hệ toạ độ HRA) */
export const DIGESTIVE_CENTER: V3 = [0.005, 0.208, 0.027];

/**
 * Gan + túi mật + tuỵ + ruột non + đại tràng đúng vị trí giải phẫu.
 * variant 'tract': mọi cơ quan thuộc part digestive_tract (GĐ1 b11_m08).
 * variant 'absorb': ruột non = small_intestine, gan/mật/tuỵ =
 * enzymes_bile, đại tràng mờ làm nền không bấm (GĐ3 b11_m08).
 * scale 8,6 → cao ~4,25 đơn vị cảnh.
 */
export const DigestiveGLB: React.FC<{
  variant: 'tract' | 'absorb'; scale?: number; offset?: V3; rotation?: V3;
}> = ({ variant, scale = 8.6, offset = [0, 0, 0], rotation = [0, 0, 0] }) => (
  <OrganGLB
    url={`${import.meta.env.BASE_URL}models/c1a-digestive.glb.b64`}
    mapPart={variant === 'absorb' ? absorbPart : tractPart}
    center={DIGESTIVE_CENTER}
    scale={scale}
    offset={offset}
    rotation={rotation}
  />
);

/* ------------------------------------------------------------------ */
/* Nấm mũ thật: mũ lathe đốm, phiến tia dưới mũ, chân + vòng, sợi nấm  */
/* ------------------------------------------------------------------ */
export const MushroomReal: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => {
  const cap = latheGeo('c1a-mushroom-cap',
    [[0.001, 0.62], [0.3, 0.6], [0.55, 0.52], [0.76, 0.38], [0.88, 0.2], [0.9, 0.08], [0.84, 0.0], [0.62, -0.04], [0.34, -0.05], [0.16, -0.04]],
    v => {
      const spot = noise3(v.x * 6.5, v.y * 9, v.z * 6.5);
      const base = mixC('#8a3b22', '#c05a32', THREE.MathUtils.clamp(0.35 + v.y, 0, 1));
      return spot > 0.42 && v.y > 0.05 ? base.lerp(new THREE.Color('#f3e2c2'), 0.85) : base;
    }, 44);
  const gills = useMemo<[V3, V3][]>(() => Array.from({ length: 36 }, (_, i) => {
    const a = (i / 36) * Math.PI * 2;
    return [[Math.cos(a) * 0.17, -0.03, Math.sin(a) * 0.17], [Math.cos(a) * 0.8, -0.07, Math.sin(a) * 0.8]];
  }), []);
  const mycelium = useMemo<[V3, V3][]>(() => {
    const rnd = seeded(9182);
    return Array.from({ length: 26 }, () => {
      const a = rnd() * Math.PI * 2, r0 = 0.12 + rnd() * 0.25, r1 = r0 + 0.35 + rnd() * 0.5;
      return [[Math.cos(a) * r0, -1.02, Math.sin(a) * r0 * 0.7],
              [Math.cos(a + 0.3) * r1, -1.06 - rnd() * 0.08, Math.sin(a + 0.3) * r1 * 0.7]] as [V3, V3];
    });
  }, []);
  return (
    <group position={p} scale={s} rotation={rot}>
      <Loft pts={[[0, -1.05, 0], [0.03, -0.6, 0], [-0.02, -0.15, 0], [0, 0.18, 0]]}
        radii={[0.3, 0.24, 0.2, 0.24]} c="#e8d9bd" rough={0.72} seg={36} radial={18} noise={0.05} seed={31} />
      {/* vòng nấm (annulus) rủ quanh chân */}
      <Membrane origin={[0, -0.12, 0]} axisU={[1, 0, 0]} axisV={[0, -1, 0.25]} width={0.62} length={0.3}
        c="#f0e3c8" rough={0.8} taper={0.25} curl={0.1} seed={32} />
      <group position={[0, 0.16, 0]}>
        <mesh geometry={cap} material={vMat('mushroom-cap', 0.58)} castShadow receiveShadow />
        <Strands pairs={gills} r={0.016} c="#e6d3ae" sag={0.005} />
      </group>
      <Strands pairs={mycelium} r={0.018} c="#f5efe0" sag={0.03} />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Vi khuẩn thật: thân loft cong, pili, roi xoắn, DNA vòng, ribosome   */
/* ------------------------------------------------------------------ */
export const BacteriumReal: React.FC<{
  p?: V3; s?: number; rot?: V3; c?: string; c2?: string; flagella?: number; seed?: number;
}> = ({ p = [0, 0, 0], s = 1, rot, c = '#0d9488', c2 = '#5eead4', flagella = 3, seed = 5 }) => {
  const pili = useMemo<[V3, V3][]>(() => {
    const rnd = seeded(seed * 131 + 7);
    return Array.from({ length: 42 }, () => {
      const x = -0.52 + rnd() * 1.04, a = rnd() * Math.PI * 2;
      const rr = 0.21 * Math.sqrt(Math.max(0.15, 1 - (x / 0.72) ** 2));
      const from: V3 = [x, Math.cos(a) * rr, Math.sin(a) * rr];
      const to: V3 = [x + (rnd() - 0.5) * 0.16, Math.cos(a) * (rr + 0.17), Math.sin(a) * (rr + 0.17)];
      return [from, to];
    });
  }, [seed]);
  const dna = useMemo<V3[]>(() => Array.from({ length: 30 }, (_, i) => {
    const a = (i / 30) * Math.PI * 2;
    return [Math.cos(a) * 0.34, Math.sin(a) * 0.11 + 0.03 * Math.sin(a * 3), 0.1 + 0.04 * Math.cos(a * 2)] as V3;
  }), []);
  const ribo = useMemo(() => {
    const rnd = seeded(seed * 77 + 3);
    return Array.from({ length: 16 }, (_, i) => ({
      p: [-0.45 + rnd() * 0.9, (rnd() - 0.5) * 0.2, 0.12 + rnd() * 0.06] as V3,
      seed: seed * 10 + i,
    }));
  }, [seed]);
  return (
    <group position={p} scale={s} rotation={rot}>
      <Loft pts={[[-0.68, 0.05, 0], [-0.35, -0.03, 0], [0.05, 0.04, 0], [0.42, -0.02, 0], [0.7, 0.06, 0]]}
        radii={[0.05, 0.2, 0.23, 0.21, 0.05]} c={c} o={0.94} rough={0.42} seg={52} radial={20}
        noise={0.045} seed={seed} stripe={7} />
      <Strands pairs={pili} r={0.012} c={c2} sag={0.012} />
      {Array.from({ length: flagella }).map((_, f) => (
        <Loft key={f}
          pts={Array.from({ length: 22 }, (_, i) => {
            const u = i / 21, a = u * Math.PI * 5 + f * 2.1;
            return [-0.66 - u * 0.95, 0.05 + Math.cos(a) * 0.14 * (0.4 + u), Math.sin(a) * 0.14 * (0.4 + u)] as V3;
          })}
          radii={Array.from({ length: 22 }, (_, i) => 0.02 * (1 - (i / 21) * 0.55))}
          c={c2} rough={0.5} seg={64} radial={7} noise={0.02} seed={seed + f} />
      ))}
      <Loft pts={[...dna, dna[0]]} radii={dna.map(() => 0.02).concat(0.02)} c="#fef3c7" rough={0.5}
        seg={72} radial={7} capStart={false} capEnd={false} />
      {ribo.map((r, i) => (
        <ProteinBlob key={i} p={r.p} r={0.035} c="#fde68a" c2="#fbcfe8" seed={r.seed} amp={0.16} cleft={0.1} />
      ))}
    </group>
  );
};

/** Sợi vi khuẩn lam: chuỗi tế bào thùng + tế bào dị hình + bao nhầy */
export const CyanobacteriaFilament: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    <Loft pts={[[-1.15, 0.12, 0], [-0.55, -0.05, 0], [0.1, 0.08, 0], [0.7, -0.04, 0], [1.18, 0.1, 0]]}
      radii={[0.1, 0.27, 0.28, 0.27, 0.1]} c="#99f6e4" o={0.3} rough={0.3} seg={56} radial={18} noise={0.03} seed={41} />
    {[-0.92, -0.55, -0.18, 0.2, 0.57, 0.94].map((x, i) => (
      <Loft key={i} pts={[[x - 0.16, i % 2 ? -0.02 : 0.05, 0], [x, i % 2 ? 0.03 : -0.01, 0], [x + 0.16, i % 2 ? -0.02 : 0.05, 0]]}
        radii={[0.1, i === 3 ? 0.27 : 0.22, 0.1]}
        c={i === 3 ? '#d9f99d' : i % 2 ? '#0d9488' : '#14b8a6'} rough={0.45} seg={28} radial={16}
        noise={0.05} seed={42 + i} />
    ))}
  </group>
);

/* ------------------------------------------------------------------ */
/* Amip: màng thuỳ giả túc, nhân, không bào tiêu hoá chứa vi khuẩn,   */
/* lysosome, không bào co bóp; hai giả túc đang ôm con mồi            */
/* ------------------------------------------------------------------ */
export const AmoebaReal: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => {
  const lobes: [THREE.Vector3, number][] = [
    [new THREE.Vector3(0.85, 0.45, 0.25).normalize(), 0.34],
    [new THREE.Vector3(0.95, -0.35, 0.3).normalize(), 0.3],
    [new THREE.Vector3(-0.8, 0.55, 0.2).normalize(), 0.26],
    [new THREE.Vector3(-0.55, -0.75, 0.35).normalize(), 0.3],
    [new THREE.Vector3(0.1, -0.95, 0.25).normalize(), 0.24],
    [new THREE.Vector3(-0.95, -0.1, -0.2).normalize(), 0.22],
  ];
  const membrane = deformedGeo('c1a-amoeba', 1.0,
    d => {
      let rr = 0.86 + 0.07 * noise3(d.x * 3, d.y * 3, d.z * 3);
      for (const [dir, amp] of lobes) {
        const dot = d.dot(dir);
        rr += amp * Math.exp(-((1 - dot) ** 2) / 0.055);
      }
      return rr;
    },
    d => mixC('#65a30d', '#bef264', THREE.MathUtils.clamp(0.45 + d.y * 0.35 + noise3(d.x * 5, d.y * 5, d.z * 5) * 0.3, 0, 1)),
    52);
  const granules = useMemo(() => {
    const rnd = seeded(5150);
    return Array.from({ length: 22 }, (_, i) => ({
      p: [(rnd() - 0.5) * 1.35, (rnd() - 0.5) * 1.25, 0.28 + rnd() * 0.3] as V3,
      seed: 600 + i, c: i % 3 ? '#fde68a' : '#fda4af',
    }));
  }, []);
  return (
    <group position={p} scale={s} rotation={rot}>
      <mesh geometry={membrane} material={vMat('amoeba', 0.38, 0.5)} raycast={() => null} />
      <ProteinBlob p={[-0.38, 0.34, 0.3]} r={0.34} c="#7c3aed" c2="#c4b5fd" s={[1, 1.12, 0.72]} seed={611} amp={0.1} cleft={0.05} o={0.92} />
      <ProteinBlob p={[-0.38, 0.4, 0.56]} r={0.13} c="#4c1d95" c2="#8b5cf6" seed={612} amp={0.12} cleft={0.1} />
      {/* không bào tiêu hoá: túi trong chứa vi khuẩn đang bị phân giải */}
      <TissueBlob p={[0.34, -0.3, 0.34]} r={0.46} c="#fef9c3" o={0.42} s={[1.05, 0.95, 0.7]} seed={613} rough={0.3} />
      <BacteriumReal p={[0.34, -0.3, 0.42]} s={0.42} rot={[0.2, -0.3, 0.5]} c="#b45309" c2="#fbbf24" flagella={1} seed={9} />
      {/* lysosome tím quanh không bào */}
      {[[0.02, 0.18, 0.62], [0.78, 0.05, 0.58], [0.6, -0.78, 0.55], [-0.05, -0.62, 0.6]].map((q, i) => (
        <ProteinBlob key={i} p={q as V3} r={0.13} c="#a855f7" c2="#e9d5ff" seed={620 + i} amp={0.16} cleft={0.14} />
      ))}
      {/* không bào co bóp trong suốt */}
      <TissueBlob p={[-0.62, -0.42, 0.4]} r={0.24} c="#e0f2fe" o={0.5} seed={614} rough={0.22} />
      {granules.map((g, i) => (
        <ProteinBlob key={i} p={g.p} r={0.045} c={g.c} c2="#ffffff" seed={g.seed} amp={0.16} cleft={0.1} />
      ))}
      {/* giả túc ôm con mồi ngoài màng (thực bào) */}
      <Loft pts={[[0.82, 0.5, 0.3], [1.25, 0.72, 0.34], [1.62, 0.58, 0.36]]}
        radii={[0.2, 0.15, 0.08]} c="#84cc16" o={0.72} rough={0.42} seg={36} radial={14} noise={0.06} seed={615} />
      <Loft pts={[[0.9, -0.28, 0.32], [1.32, -0.42, 0.36], [1.64, -0.18, 0.36]]}
        radii={[0.19, 0.14, 0.07]} c="#84cc16" o={0.72} rough={0.42} seg={36} radial={14} noise={0.06} seed={616} />
      <BacteriumReal p={[1.52, 0.2, 0.38]} s={0.5} rot={[0, 0, 1.15]} c="#0369a1" c2="#7dd3fc" flagella={2} seed={11} />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Thuỷ tức: thân túi cắt mở thấy khoang tiêu hoá, miệng một lỗ,       */
/* tua miệng có tế bào gai, đế bám, chồi con                           */
/* ------------------------------------------------------------------ */
export const HydraReal: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => {
  const tentacles = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2 + 0.35;
    const dx = Math.cos(a), dz = Math.sin(a) * 0.55;
    return {
      pts: [[dx * 0.2, 1.28, dz * 0.2], [dx * 0.62, 1.72, dz * 0.62], [dx * 1.02, 1.95 - (i % 3) * 0.14, dz * 1.02]] as V3[],
      seed: 700 + i,
    };
  }), []);
  const stings = useMemo(() => {
    const rnd = seeded(7171);
    const out: { p: V3; seed: number }[] = [];
    tentacles.forEach((t, ti) => {
      for (let k = 0; k < 5; k++) {
        const u = 0.25 + k * 0.17;
        out.push({
          p: [t.pts[0][0] + (t.pts[2][0] - t.pts[0][0]) * u + (rnd() - 0.5) * 0.06,
              t.pts[0][1] + (t.pts[2][1] - t.pts[0][1]) * u,
              t.pts[0][2] + (t.pts[2][2] - t.pts[0][2]) * u + 0.05],
          seed: 720 + ti * 5 + k,
        });
      }
    });
    return out;
  }, [tentacles]);
  return (
    <group position={p} scale={s} rotation={rot}>
      {/* đá đế bám */}
      <TissueBlob p={[0, -1.32, -0.1]} r={0.62} c="#78716c" s={[1.7, 0.5, 0.95]} seed={701} rough={0.92} />
      {/* thành túi hai lớp cắt mở mặt trước */}
      <Loft pts={[[0, -1.18, 0], [0.04, -0.55, 0], [-0.03, 0.15, 0], [0.02, 0.8, 0], [0, 1.24, 0]]}
        radii={[[0.3, 0.3], [0.56, 0.56], [0.62, 0.62], [0.52, 0.52], [0.3, 0.3]]}
        c="#ec4899" o={0.88} rough={0.45} seg={56} radial={26} noise={0.035} seed={702}
        thetaStart={0.95} thetaLength={Math.PI * 2 - 1.9} rimC="#f9a8d4" capStart capEnd={false} />
      <Loft pts={[[0, -1.05, 0], [0.03, -0.45, 0], [-0.02, 0.2, 0], [0.01, 0.78, 0], [0, 1.16, 0]]}
        radii={[[0.24, 0.24], [0.46, 0.46], [0.51, 0.51], [0.42, 0.42], [0.22, 0.22]]}
        c="#fdf2f8" o={0.92} rough={0.55} seg={48} radial={22} noise={0.03} seed={703}
        thetaStart={0.95} thetaLength={Math.PI * 2 - 1.9} rimC="#fbcfe8" capStart capEnd={false} />
      {/* thức ăn trong khoang + enzyme */}
      <TissueBlob p={[0.05, 0.05, 0.16]} r={0.3} c="#f59e0b" s={[1.15, 0.9, 0.75]} seed={704} rough={0.6} />
      {[[ -0.3, 0.62, 0.34], [0.34, 0.5, 0.36], [-0.24, -0.48, 0.36], [0.3, -0.55, 0.34]].map((q, i) => (
        <ProteinBlob key={i} p={q as V3} r={0.09} c="#a855f7" c2="#e9d5ff" seed={730 + i} amp={0.16} cleft={0.14} />
      ))}
      {/* miệng một lỗ trên đỉnh */}
      <Lumen center={[0, 1.3, 0]} normal={[0, 1, 0.12]} radius={0.2} wallC="#f9a8d4" lumenC="#831843" />
      {tentacles.map((t, i) => (
        <Loft key={i} pts={t.pts} radii={[0.075, 0.055, 0.022]} c="#f472b6" rough={0.48}
          seg={40} radial={12} noise={0.04} seed={t.seed} />
      ))}
      {stings.map((st, i) => (
        <ProteinBlob key={i} p={st.p} r={0.045} c="#fdf2f8" c2="#f9a8d4" seed={st.seed} amp={0.14} cleft={0.08} />
      ))}
      {/* chồi con bên thân */}
      <Loft pts={[[0.5, -0.5, 0.12], [0.82, -0.28, 0.16], [0.98, 0.02, 0.18]]}
        radii={[0.16, 0.13, 0.07]} c="#f472b6" o={0.92} rough={0.48} seg={32} radial={14} noise={0.04} seed={705} />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Miệng cắt dọc: hàm trên/dưới, răng, lưỡi, tuyến nước bọt + ống dẫn */
/* ------------------------------------------------------------------ */
const Tooth: React.FC<{ p: V3; kind: 'molar' | 'incisor' | 'canine'; flip?: boolean; s?: number }> =
  ({ p, kind, flip, s = 1 }) => {
    if (kind === 'canine') {
      return (
        <group position={p} scale={[s, flip ? -s : s, s]}>
          <Loft pts={[[0, 0.12, 0], [0.03, -0.16, 0], [0.1, -0.42, 0]]}
            radii={[[0.1, 0.1], [0.085, 0.085], [0.015, 0.015]]} c="#fff7e0" rough={0.32}
            seg={30} radial={14} noise={0.02} seed={801} />
        </group>
      );
    }
    const geo = latheGeo(`c1a-tooth-${kind}`,
      kind === 'molar'
        ? [[0.001, 0.16], [0.09, 0.15], [0.13, 0.05], [0.14, -0.08], [0.12, -0.2], [0.07, -0.27], [0.001, -0.29]]
        : [[0.001, 0.15], [0.08, 0.14], [0.11, 0.02], [0.1, -0.16], [0.06, -0.3], [0.001, -0.34]],
      v => mixC('#e7d9b8', '#fffaf0', THREE.MathUtils.clamp(0.55 - v.y, 0, 1)), 22);
    return (
      <group position={p} scale={[s, flip ? -s : s, s * (kind === 'incisor' ? 0.55 : 0.9)]}>
        <mesh geometry={geo} material={vMat('tooth', 0.3)} castShadow receiveShadow />
        {kind === 'molar' && [[-0.06, -0.27, 0.05], [0.06, -0.27, 0.05], [-0.06, -0.27, -0.05], [0.06, -0.27, -0.05]].map((q, i) => (
          <TissueBlob key={i} p={q as V3} r={0.045} c="#fffaf0" seed={810 + i} rough={0.32} />
        ))}
      </group>
    );
  };

export const MouthReal: React.FC<{
  p?: V3; s?: number; rot?: V3; kind?: 'omnivore' | 'carnivore'; glands?: boolean;
}> = ({ p = [0, 0, 0], s = 1, rot, kind = 'omnivore', glands = true }) => (
  <group position={p} scale={s} rotation={rot}>
    {/* khối đầu/má phía sau, da + cơ hàm */}
    <TissueBlob p={[-1.05, 0.28, -0.12]} r={0.78} c="#d99a76" s={[0.95, 1.15, 0.78]} seed={820} rough={0.62} />
    <TissueBlob p={[-0.78, -0.62, -0.08]} r={0.52} c="#c97e5e" s={[1.15, 0.8, 0.72]} seed={821} rough={0.66} />
    {/* hàm trên: xương + lợi hồng, mặt cắt phía camera */}
    <Loft pts={[[-0.95, 0.72, 0], [-0.35, 0.86, 0], [0.35, 0.8, 0], [0.95, 0.58, 0], [1.22, 0.38, 0]]}
      radii={[[0.34, 0.34], [0.38, 0.36], [0.36, 0.34], [0.3, 0.3], [0.18, 0.2]]}
      c="#e8b08c" rough={0.58} seg={48} radial={20} noise={0.035} seed={822} />
    <Loft pts={[[-0.8, 0.5, 0.08], [-0.2, 0.6, 0.1], [0.45, 0.56, 0.1], [0.98, 0.38, 0.08]]}
      radii={[[0.3, 0.16], [0.32, 0.17], [0.3, 0.16], [0.22, 0.13]]}
      c="#e56b7f" rough={0.45} seg={44} radial={18} noise={0.03} seed={823} />
    {/* hàm dưới mở hé */}
    <group rotation={[0, 0, -0.1]}>
      <Loft pts={[[-0.95, -0.72, 0], [-0.3, -0.86, 0], [0.4, -0.82, 0], [0.98, -0.62, 0], [1.2, -0.42, 0]]}
        radii={[[0.3, 0.3], [0.34, 0.32], [0.32, 0.3], [0.26, 0.26], [0.16, 0.18]]}
        c="#e0a37e" rough={0.58} seg={48} radial={20} noise={0.035} seed={824} />
      <Loft pts={[[-0.75, -0.52, 0.08], [-0.15, -0.6, 0.1], [0.5, -0.56, 0.1], [0.98, -0.4, 0.08]]}
        radii={[[0.28, 0.14], [0.3, 0.15], [0.28, 0.14], [0.2, 0.12]]}
        c="#e56b7f" rough={0.45} seg={44} radial={18} noise={0.03} seed={825} />
      {/* lưỡi: loft dẹt, mặt trên sần gai vị giác */}
      <Loft pts={[[-0.72, -0.38, 0.1], [-0.1, -0.3, 0.12], [0.55, -0.34, 0.12], [1.02, -0.42, 0.1]]}
        radii={[[0.3, 0.17], [0.34, 0.19], [0.32, 0.16], [0.2, 0.1]]}
        c="#d94f63" rough={0.42} seg={48} radial={20} noise={0.07} seed={826} />
      {[-0.5, -0.15, 0.2, 0.55, 0.85].map((x, i) => (
        <ProteinBlob key={i} p={[x, -0.13 - (i % 2) * 0.04, 0.34]} r={0.05} c="#fda4af" c2="#fff1f2" seed={830 + i} amp={0.18} cleft={0.12} />
      ))}
      {/* răng hàm dưới hướng lên */}
      {kind === 'carnivore' ? (
        <>
          <Tooth p={[0.92, -0.34, 0.12]} kind="canine" flip s={1.15} />
          <Tooth p={[0.45, -0.38, 0.12]} kind="molar" flip s={0.95} />
          <Tooth p={[-0.05, -0.4, 0.12]} kind="molar" flip s={1.05} />
          <Tooth p={[-0.55, -0.42, 0.12]} kind="molar" flip s={0.9} />
        </>
      ) : (
        <>
          <Tooth p={[1.0, -0.36, 0.12]} kind="incisor" flip />
          <Tooth p={[0.68, -0.38, 0.12]} kind="incisor" flip s={0.92} />
          <Tooth p={[0.3, -0.4, 0.12]} kind="molar" flip />
          <Tooth p={[-0.18, -0.42, 0.12]} kind="molar" flip s={1.08} />
          <Tooth p={[-0.62, -0.44, 0.12]} kind="molar" flip s={0.95} />
        </>
      )}
    </group>
    {/* răng hàm trên hướng xuống */}
    {kind === 'carnivore' ? (
      <>
        <Tooth p={[0.95, 0.42, 0.12]} kind="canine" s={1.3} />
        <Tooth p={[0.48, 0.46, 0.12]} kind="molar" s={1.0} />
        <Tooth p={[-0.02, 0.48, 0.12]} kind="molar" s={1.12} />
        <Tooth p={[-0.52, 0.5, 0.12]} kind="molar" s={0.95} />
      </>
    ) : (
      <>
        <Tooth p={[1.02, 0.44, 0.12]} kind="incisor" />
        <Tooth p={[0.7, 0.46, 0.12]} kind="incisor" s={0.92} />
        <Tooth p={[0.32, 0.48, 0.12]} kind="molar" />
        <Tooth p={[-0.16, 0.5, 0.12]} kind="molar" s={1.08} />
        <Tooth p={[-0.6, 0.52, 0.12]} kind="molar" s={0.95} />
      </>
    )}
    {/* viên thức ăn đang nhai giữa hai hàm */}
    <TissueBlob p={[0.28, 0.02, 0.3]} r={0.24} c="#d97706" s={[1.25, 0.8, 0.8]} seed={835} rough={0.7} />
    <TissueBlob p={[0.52, -0.08, 0.36]} r={0.15} c="#b45309" seed={836} rough={0.72} />
    {glands && (
      <group>
        {/* tuyến mang tai + tuyến dưới hàm: thùy lobulated, ống dẫn vào miệng */}
        {[[ -1.18, 0.62, 0.34], [-0.98, 0.86, 0.3], [-1.3, 0.34, 0.3], [-1.02, 0.42, 0.42]].map((q, i) => (
          <TissueBlob key={i} p={q as V3} r={0.24} c={i % 2 ? '#38bdf8' : '#7dd3fc'} seed={840 + i} rough={0.48} />
        ))}
        {[[-0.72, -1.08, 0.32], [-0.42, -1.18, 0.28], [-0.58, -0.88, 0.4]].map((q, i) => (
          <TissueBlob key={i} p={q as V3} r={0.2} c={i % 2 ? '#0ea5e9' : '#7dd3fc'} seed={845 + i} rough={0.48} />
        ))}
        <VesselLoft pts={[[-1.05, 0.55, 0.42], [-0.55, 0.42, 0.46], [0.05, 0.3, 0.44], [0.42, 0.18, 0.4]]}
          r={0.045} c="#bae6fd" flare={1.25} taperTo={0.7} />
        <VesselLoft pts={[[-0.55, -0.95, 0.42], [-0.1, -0.62, 0.46], [0.38, -0.42, 0.42]]}
          r={0.04} c="#bae6fd" flare={1.25} taperTo={0.7} />
        <Flow path={[[-0.9, 0.5, 0.55], [-0.3, 0.38, 0.58], [0.3, 0.2, 0.55]]} n={3} c="#38bdf8" r={0.045} speed={0.5} />
        <Flow path={[[-0.4, -0.85, 0.55], [0.05, -0.55, 0.58], [0.42, -0.35, 0.55]]} n={3} c="#38bdf8" r={0.045} speed={0.5} offset={0.35} />
      </group>
    )}
  </group>
);


/* ------------------------------------------------------------------ */
/* GLB thật Bài 8 (BodyParts3D CC BY 4.0 + Smithsonian CC0)            */
/* ------------------------------------------------------------------ */
const BAI08_URL = `${import.meta.env.BASE_URL}models/c1a-bai08-real.glb.b64`;
const hidePart = (): OrganPartStyle => ({ id: null, c: '#e7dcc3', hide: true });
const headPart = (name: string): OrganPartStyle => {
  if (name === 'head_bone') return { id: 'mouth_saliva', c: '#e9dcc0', rough: 0.62, noiseScale: 14 };
  if (name === 'head_teeth') return { id: 'mouth_saliva', c: '#fff6e0', rough: 0.3, noiseScale: 22 };
  if (name === 'head_gingiva') return { id: 'mouth_saliva', c: '#d98a7d', rough: 0.5, noiseScale: 16 };
  if (name === 'trachea_head') return { id: 'mouth_saliva', c: '#d9bda6', rough: 0.55, noiseScale: 18 };
  return hidePart();
};
const esoPart = (name: string): OrganPartStyle =>
  name === 'esophagus' ? { id: 'esophagus', c: '#d98a7d', rough: 0.48, noiseScale: 16 } : hidePart();
const stomachPart = (name: string): OrganPartStyle => {
  if (name === 'stomach') return { id: 'stomach', c: '#c65b63', rough: 0.46, noiseScale: 12 };
  if (name === 'spleen') return { id: 'stomach', c: '#8e4a63', rough: 0.5, noiseScale: 14 };
  // Cơ hoành FMA13295: ẩn hẳn — tấm cơ lớn phủ trên/trước dạ dày,
  // che mất dáng chữ J và cửa sổ cắt (chấm đợt 3: "không tấm vải").
  if (name === 'diaphragm') return hidePart();
  return hidePart();
};
const deerPart = (name: string): OrganPartStyle =>
  name === 'deer_skull' ? { id: 'caecum', c: '#e7dcc3', rough: 0.66, noiseScale: 8 } : hidePart();
const canisPart = (name: string): OrganPartStyle =>
  name === 'canis_skull' ? { id: 'carnivore_gut', c: '#e2d3b8', rough: 0.66, noiseScale: 8 } : hidePart();

/* Bóng người HRA (chỉ da trong mờ của body.glb, ẩn mạch/cơ quan trùng) */
const skinOnly = (name: string): OrganPartStyle =>
  name.toLowerCase().includes('skin')
    ? { id: null, c: '#e6bd97', rough: 0.38, opacity: 0.13, noiseScale: 6 }
    : { id: null, c: '#e6bd97', hide: true };
export const DigestiveBody: React.FC<{ scale?: number; offset?: V3 }> = ({ scale = 2.35, offset = [0, 0, 0] }) => (
  <OrganGLB url={`${import.meta.env.BASE_URL}models/body.glb.b64`} mapPart={skinOnly}
    center={[0, 0, 0]} scale={scale} offset={offset} cropBelowY={-0.25} />
);

/* Mặt cắt dọc giữa đầu người: nửa sọ trái + hàm + răng thật BodyParts3D
   (mặt cắt hướng camera, mặt quay phải), lưỡi/khẩu cái/hầu/nắp thanh quản
   và 3 tuyến nước bọt hồng be dựng bổ sung đúng chỗ, khí quản thật. */
export const HeadSagittalReal: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <OrganGLB url={BAI08_URL} mapPart={headPart} center={[0, 0, 0]} scale={1} />
    {/* niêm mạc mũi hồng be trong khoang mũi (cuốn mũi thật ở dưới) */}
    <Loft pts={[[-0.28, -0.18, 0.02], [0.02, -0.12, 0.03], [0.3, -0.2, 0.02]]}
      radii={[[0.13, 0.1], [0.15, 0.11], [0.1, 0.08]]} c="#dfa58c" o={0.92} rough={0.52}
      seg={40} radial={14} noise={0.04} seed={1101} thetaStart={0.85} thetaLength={Math.PI * 2 - 1.7}
      rimC="#f0c8ae" capStart={false} capEnd={false} />
    {/* khẩu cái cứng + khẩu cái mềm + lưỡi gà */}
    <Loft pts={[[-0.1, -0.57, 0.03], [0.14, -0.55, 0.04], [0.37, -0.59, 0.03]]}
      radii={[[0.15, 0.055], [0.16, 0.06], [0.12, 0.05]]} c="#e3b096" rough={0.5}
      seg={40} radial={14} noise={0.03} seed={1102} />
    <Loft pts={[[-0.4, -0.72, 0.03], [-0.24, -0.61, 0.04], [-0.1, -0.57, 0.03]]}
      radii={[[0.09, 0.07], [0.1, 0.065], [0.11, 0.06]]} c="#dfa58c" rough={0.5}
      seg={36} radial={14} noise={0.03} seed={1103} />
    <TissueBlob p={[-0.42, -0.79, 0.04]} r={0.062} c="#dfa58c" s={[0.85, 1.35, 0.85]} seed={1104} rough={0.5} />
    {/* lưỡi: gốc sau dưới khẩu cái mềm, đầu lưỡi chạm răng cửa dưới */}
    <Loft pts={[[-0.4, -0.82, 0.03], [-0.08, -0.75, 0.05], [0.2, -0.73, 0.05], [0.37, -0.79, 0.03]]}
      radii={[[0.17, 0.12], [0.2, 0.13], [0.17, 0.11], [0.09, 0.065]]} c="#d98a7d" rough={0.46}
      seg={52} radial={18} noise={0.055} seed={1105} />
    {[-0.22, 0.02, 0.24].map((x, i) => (
      <TissueBlob key={i} p={[x, -0.63 - (i % 2) * 0.02, 0.14]} r={0.038} c="#e8b09a" seed={1106 + i} rough={0.5} />
    ))}
    {/* hầu sau miệng/mũi, nắp thanh quản trước miệng thanh quản */}
    <Loft pts={[[-0.54, -0.34, 0], [-0.58, -0.72, 0], [-0.54, -1.1, 0]]}
      radii={[[0.16, 0.14], [0.18, 0.15], [0.16, 0.14]]} c="#cf7f72" o={0.95} rough={0.5}
      seg={44} radial={16} noise={0.03} seed={1110} thetaStart={0.85} thetaLength={Math.PI * 2 - 1.7}
      rimC="#e8b09a" capStart={false} capEnd={false} />
    <Membrane origin={[-0.42, -1.04, 0.1]} axisU={[0.42, 0.78, 0]} axisV={[0, 0, 1]} width={0.3} length={0.2}
      c="#e0a58e" o={0.97} rough={0.48} taper={0.5} curl={0.35} seed={1111} />
    {/* 3 tuyến nước bọt hồng be thùy: mang tai (trước tai/trên cành hàm),
        dưới hàm (dưới thân hàm), dưới lưỡi (sàn miệng dưới lưỡi) + ống dẫn */}
    {[[-0.52, -0.28, 0.1], [-0.36, -0.16, 0.12], [-0.56, -0.52, 0.1], [-0.34, -0.44, 0.14]].map((q, i) => (
      <TissueBlob key={i} p={q as V3} r={0.145} c={i % 2 ? '#dcb287' : '#e6c39a'} seed={1112 + i} rough={0.55} />
    ))}
    {[[-0.24, -1.04, 0.1], [-0.02, -1.1, 0.09], [0.14, -1.02, 0.1]].map((q, i) => (
      <TissueBlob key={i} p={q as V3} r={0.125} c={i % 2 ? '#e6c39a' : '#dcb287'} seed={1116 + i} rough={0.55} />
    ))}
    {[[0.02, -0.9, 0.12], [0.18, -0.88, 0.11], [0.3, -0.9, 0.1]].map((q, i) => (
      <TissueBlob key={i} p={q as V3} r={0.085} c={i % 2 ? '#dcb287' : '#e6c39a'} seed={1119 + i} rough={0.55} />
    ))}
    <VesselLoft pts={[[-0.38, -0.4, 0.18], [-0.05, -0.48, 0.2], [0.16, -0.56, 0.18]]} r={0.028} c="#f0d7b8" flare={1.2} taperTo={0.7} />
    <VesselLoft pts={[[-0.02, -1.0, 0.16], [0.14, -0.9, 0.18], [0.3, -0.84, 0.16]]} r={0.026} c="#f0d7b8" flare={1.2} taperTo={0.7} />
    <VesselLoft pts={[[0.18, -0.86, 0.16], [0.28, -0.8, 0.16]]} r={0.02} c="#f0d7b8" flare={1.15} taperTo={0.75} />
    <Flow path={[[-0.3, -0.42, 0.24], [0.02, -0.5, 0.26], [0.2, -0.58, 0.24]]} n={3} c="#f59e0b" r={0.032} speed={0.5} />
    <Flow path={[[0.02, -0.96, 0.22], [0.18, -0.87, 0.24], [0.32, -0.82, 0.22]]} n={3} c="#f59e0b" r={0.03} speed={0.5} offset={0.35} />
  </group>
);

/* Sọ thật Smithsonian CC0: ăn cỏ = hươu đuôi trắng (sọ + hàm, răng hàm
   phẳng, khoảng trống răng nanh), ăn thịt = Canis dirus (nanh + răng thịt).
   Hốc mắt là lỗ thật của sọ, không gắn bi đen. */
export const SkullReal: React.FC<{ p?: V3; s?: number; kind: 'carnivore' | 'herbivore' }> =
  ({ p = [0, 0, 0], s = 1, kind }) => (
    <group position={p} scale={s}>
      <OrganGLB url={BAI08_URL} mapPart={kind === 'carnivore' ? canisPart : deerPart}
        center={[0, 0, 0]} scale={1} rotation={kind === 'carnivore' ? [0, Math.PI - 0.18, 0] : [0, -0.14, 0]} />
    </group>
  );

/* ------------------------------------------------------------------ */
/* Thực quản nhu động + viên thức ăn                                   */
/* ------------------------------------------------------------------ */
export const EsophagusReal: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    {/* thực quản thật FMA7131 cắt mở mặt trước, viên thức ăn trong lòng */}
    <group scale={[1.9, 1, 1.9]}>
      <OrganGLB url={BAI08_URL} mapPart={esoPart} center={[0, 0, 0]} scale={1} />
    </group>
    <TissueBlob p={[0.02, 0.08, 0.1]} r={0.17} c="#d97706" s={[0.95, 1.3, 0.85]} seed={852} rough={0.7} />
    {/* vòng co thắt nhu động phía trên viên thức ăn */}
    <Loft pts={[[0.03, 0.52, 0.02], [0.02, 0.36, 0.03], [0.02, 0.24, 0.02]]}
      radii={[[0.2, 0.18], [0.23, 0.2], [0.2, 0.18]]} c="#be6a5e" rough={0.5} seg={32} radial={16}
      noise={0.04} seed={851} thetaStart={0.85} thetaLength={Math.PI * 2 - 1.7} rimC="#e8b09a" capStart={false} capEnd={false} />
  </group>
);

/* ------------------------------------------------------------------ */
/* Dạ dày chữ J cắt mở: nếp gấp niêm mạc, dưỡng trấp, HCl/pepsin      */
/* ------------------------------------------------------------------ */
export const StomachReal: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => {
  const rugae = useMemo(() => [-0.3, -0.11, 0.08, 0.27].map((x, i) => ({
    pts: [[x - 0.06, 0.3, 0.1], [x + 0.04, 0.04, 0.15], [x - 0.02, -0.22, 0.16], [x + 0.1, -0.4, 0.12]] as V3[],
    seed: 860 + i,
  })), []);
  // Viền thành dạ dày quanh cửa sổ cắt mặt trước: vòng elip gọn ôm đúng
  // biên cửa sổ của lưới FMA7148 (x[-0,30;0,49] y[-0,41;0,33]), z bám
  // mặt trước cong của thành dạ dày — mép cắt rõ độ dày, không rách.
  const rimPts = useMemo<V3[]>(() => Array.from({ length: 25 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    return [0.1 + Math.cos(a) * 0.4, -0.04 + Math.sin(a) * 0.37,
      0.42 - Math.abs(Math.sin(a)) * 0.18 + Math.cos(a) * 0.05] as V3;
  }), []);
  return (
    <group position={p} scale={s} rotation={rot}>
      {/* dạ dày thật FMA7148 nguyên dáng chữ J, cửa sổ cắt gọn mặt trước
          lộ lòng dạ dày + lách FMA7196 sau đáy vị (cùng hệ toạ độ
          BodyParts3D); cơ hoành ẩn để không thành tấm vải che dạ dày */}
      <OrganGLB url={BAI08_URL} mapPart={stomachPart} center={[0, 0, 0]} scale={1} />
      <Loft pts={rimPts} radii={rimPts.map(() => 0.038)} c="#a84a52" rough={0.5}
        seg={96} radial={10} noise={0.02} seed={859} />
      {/* nếp niêm mạc (rugae) dọc trên thành sau, trong cửa sổ cắt */}
      {rugae.map((r, i) => (
        <Loft key={i} pts={r.pts} radii={[0.035, 0.05, 0.05, 0.034]} c="#e8a0a6" rough={0.52}
          seg={40} radial={10} noise={0.05} seed={r.seed} />
      ))}
      {/* dưỡng trấp + mảnh thức ăn ở đáy dạ dày, nằm trong lòng */}
      <TissueBlob p={[0.02, -0.46, 0.1]} r={0.34} c="#fbbf24" o={0.94} s={[1.35, 0.6, 0.7]} seed={865} rough={0.55} />
      {[[-0.24, -0.34, 0.3], [0.2, -0.4, 0.32], [0.48, -0.5, 0.26]].map((q, i) => (
        <TissueBlob key={i} p={q as V3} r={0.1} c={i % 2 ? '#b45309' : '#65a30d'} seed={866 + i} rough={0.7} />
      ))}
      {/* HCl + pepsin (hạt enzyme nhỏ trong lòng dạ dày, sau mặt cửa sổ) */}
      {[[-0.28, 0.22, 0.3], [0.1, 0.32, 0.3], [0.34, 0.0, 0.3], [-0.1, -0.08, 0.34]].map((q, i) => (
        <ProteinBlob key={i} p={q as V3} r={0.075} c="#38bdf8" c2="#e0f2fe" seed={870 + i} amp={0.16} cleft={0.12} />
      ))}
      {[[-0.12, 0.4, 0.28], [0.26, 0.22, 0.32], [0.02, 0.08, 0.36], [0.46, -0.24, 0.28]].map((q, i) => (
        <ProteinBlob key={i} p={q as V3} r={0.08} c="#a855f7" c2="#e9d5ff" seed={875 + i} amp={0.16} cleft={0.2} />
      ))}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Lông nhung ruột non: biểu mô trong mờ, mao mạch, mạch bạch huyết,   */
/* vi nhung mao instanced, tế bào đài                                  */
/* ------------------------------------------------------------------ */
export const VillusCluster: React.FC<{ p?: V3; s?: number; rot?: V3; tagShow?: boolean }> = ({ p = [0, 0, 0], s = 1, rot, tagShow = false }) => {
  // Lớp tế bào trụ biểu mô: tế bào ngắn, rộng, xếp khít quanh lông nhung
  // (bề mặt lông nhung nhẵn; vi nhung mao chỉ ở ô phóng to một tế bào).
  const columnar = useMemo(() => {
    const rnd = seeded(4242);
    const items: { p: V3; dir: V3; len: number; r: number; c: string }[] = [];
    [-0.78, 0, 0.78].forEach(cx => {
      for (let row = 0; row < 13; row++) {
        const y = -0.72 + row * 0.135;
        const taper = 1 - Math.max(0, y - 0.45) * 0.62;
        const n = 11;
        for (let i = 0; i < n; i++) {
          const a = -1.15 + (i / (n - 1)) * 2.3 + (row % 2) * 0.1;
          const rr = 0.27 * taper;
          items.push({
            p: [cx + Math.sin(a) * rr * 0.9, y + (rnd() - 0.5) * 0.02, Math.cos(a) * rr * 0.76],
            dir: [Math.sin(a) * 0.85, 0.5, Math.cos(a)],
            len: 0.085, r: 0.052,
            c: (row + i) % 3 ? '#f6c1b4' : '#eeb09e',
          });
        }
      }
    });
    return items;
  }, []);
  // Vi nhung mao mịn trên đỉnh một tế bào trụ trong ô phóng to (bàn chải)
  const brush = useMemo(() => {
    const rnd = seeded(5151);
    const items: { p: V3; dir: V3; len: number; r: number; c: string }[] = [];
    for (let i = 0; i < 15; i++) for (let j = 0; j < 7; j++) {
      const x = -0.24 + i * 0.034, z = -0.13 + j * 0.043;
      items.push({
        p: [x + (rnd() - 0.5) * 0.008, 0.52, z + (rnd() - 0.5) * 0.008],
        dir: [(rnd() - 0.5) * 0.14, 1, (rnd() - 0.5) * 0.14],
        len: 0.27 + rnd() * 0.04, r: 0.016,
        c: (i + j) % 3 ? '#dd7a63' : '#eda58c',
      });
    }
    return items;
  }, []);
  return (
    <group position={p} scale={s} rotation={rot}>
      {/* lớp niêm mạc nền + lớp cơ dưới */}
      <Loft pts={[[-1.45, -1.02, 0], [-0.5, -0.92, 0], [0.5, -0.92, 0], [1.45, -1.02, 0]]}
        radii={[[0.62, 0.3], [0.66, 0.32], [0.66, 0.32], [0.62, 0.3]]} c="#eeb09e" rough={0.52}
        seg={48} radial={20} noise={0.04} seed={880} />
      <Loft pts={[[-1.45, -1.38, -0.05], [0, -1.3, -0.05], [1.45, -1.38, -0.05]]}
        radii={[[0.58, 0.24], [0.62, 0.26], [0.58, 0.24]]} c="#be6a5e" rough={0.58}
        seg={40} radial={18} noise={0.04} seed={881} />
      {[-0.78, 0, 0.78].map((cx, i) => (
        <group key={i} position={[cx, 0, 0]}>
          {/* mạch bạch huyết trung tâm (kem) + vòng mao mạch đỏ/xanh */}
          <Loft pts={[[0, -0.95, 0.08], [0.02, -0.2, 0.1], [0, 0.55, 0.08], [0, 0.9, 0.06]]}
            radii={[0.09, 0.11, 0.1, 0.05]} c="#fef08a" rough={0.45} seg={40} radial={12} noise={0.03} seed={882 + i} />
          <VesselLoft pts={[[-0.16, -0.95, 0.14], [-0.19, -0.1, 0.17], [-0.13, 0.7, 0.15], [0.02, 0.97, 0.11]]}
            r={0.048} c="#dc2626" flare={1.15} taperTo={0.75} />
          <VesselLoft pts={[[0.16, -0.95, 0.14], [0.19, -0.1, 0.17], [0.13, 0.7, 0.15], [0.02, 0.97, 0.11]]}
            r={0.048} c="#2563eb" flare={1.15} taperTo={0.75} />
          {/* thân lông nhung nhẵn, hơi trong để thấy mạch bên trong */}
          <Loft pts={[[0, -0.98, 0], [0.03, -0.25, 0], [-0.02, 0.5, 0], [0, 1.02, 0]]}
            radii={[[0.3, 0.3], [0.29, 0.29], [0.26, 0.26], [0.1, 0.1]]} c="#f0a08e" o={0.52} rough={0.42}
            seg={48} radial={20} noise={0.02} seed={885 + i} />
        </group>
      ))}
      <InstancedTips items={columnar} />
      {/* tế bào đài tiết nhầy xen trong lớp biểu mô */}
      {[-0.4, 0.4].map((x, i) => (
        <TissueBlob key={i} p={[x, -0.6, 0.3]} r={0.15} c="#e0f2fe" o={0.92} s={[0.85, 1.25, 0.8]} seed={890 + i} rough={0.35} />
      ))}
      {/* ô phóng to: một tế bào trụ với bàn chải vi nhung mao mịn trên đỉnh */}
      <group position={[1.72, 0.02, 0.1]} scale={1.12}>
        <Membrane origin={[0, 0, -0.24]} axisU={[1, 0, 0]} axisV={[0, 1, 0]} width={1.06} length={1.86}
          c="#fdf3ec" o={0.96} rough={0.7} taper={0} curl={0.02} seed={891} />
        <VesselLoft pts={[[-0.53, -0.93, -0.18], [0.53, -0.93, -0.18], [0.53, 0.93, -0.18], [-0.53, 0.93, -0.18], [-0.53, -0.93, -0.18]]}
          r={0.022} c="#b45309" flare={1} taperTo={1} />
        <Loft pts={[[0, -0.62, 0], [0.02, -0.05, 0], [0, 0.52, 0]]}
          radii={[[0.27, 0.21], [0.31, 0.24], [0.28, 0.22]]} c="#f3b8a6" rough={0.48}
          seg={44} radial={18} noise={0.025} seed={892} />
        <TissueBlob p={[0, -0.24, 0.15]} r={0.155} c="#7c5cbf" s={[1, 1.3, 0.72]} seed={893} rough={0.45} />
        {[[ -0.15, 0.18, 0.17], [0.16, 0.3, 0.16], [0.13, -0.52, 0.15]].map((q, i) => (
          <TissueBlob key={i} p={q as V3} r={0.07} c="#e07856" s={[1.5, 0.75, 0.7]} seed={894 + i} rough={0.5} />
        ))}
        <InstancedTips items={brush} />
        <Tag show={tagShow} p={[0, 1.08, 0]} tone="amber">Ô phóng to: 1 tế bào trụ</Tag>
      </group>
      <Strands pairs={[[[0.82, 0.95, 0.25], [1.24, 0.92, 0.2]], [[0.86, 0.62, 0.25], [1.24, -0.55, 0.2]]]} r={0.014} c="#b45309" sag={0.01} />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Ruột cuộn loft có gờ (ruột ngắn ăn thịt / đoạn ruột minh hoạ)       */
/* ------------------------------------------------------------------ */
export const GutCoil: React.FC<{
  p?: V3; s?: number; rot?: V3; c?: string; long?: boolean;
}> = ({ p = [0, 0, 0], s = 1, rot, c = '#fb923c', long = true }) => (
  <group position={p} scale={s} rotation={rot}>
    <Loft
      pts={long
        ? [[-1.35, 0.95, 0], [-0.55, 1.12, 0.08], [0.35, 0.85, 0], [0.72, 0.3, 0.08], [0.15, -0.08, 0], [-0.75, -0.22, 0.08], [-1.2, -0.72, 0], [-0.4, -1.08, 0.08], [0.55, -1.02, 0], [1.35, -1.18, 0]]
        : [[-1.1, 0.8, 0], [-0.3, 0.95, 0.06], [0.45, 0.62, 0], [0.55, 0.05, 0.06], [-0.05, -0.35, 0], [-0.55, -0.85, 0.05], [0.25, -1.05, 0], [1.05, -1.12, 0]]}
      radii={(long ? [0.26, 0.3, 0.3, 0.29, 0.3, 0.3, 0.29, 0.3, 0.29, 0.24] : [0.3, 0.34, 0.34, 0.33, 0.34, 0.33, 0.32, 0.26])
        .map(r => [r, r] as [number, number])}
      c={c} rough={0.48} seg={110} radial={20} noise={0.035} seed={895} ridge={[0.045, long ? 26 : 14]}
      capStart={false} capEnd={false} />
    {/* mạc treo + mạch máu nuôi ruột */}
    <Membrane origin={[0, 0.15, -0.3]} axisU={[1, 0, 0]} axisV={[0, 1, 0.15]} width={2.5} length={1.9}
      c="#fde68a" o={0.22} rough={0.6} taper={0.12} curl={0.12} seed={896} />
    <VesselLoft pts={[[-1.25, 0.75, 0.22], [-0.4, 0.9, 0.26], [0.45, 0.55, 0.22]]} r={0.045} c="#dc2626" flare={1.2} taperTo={0.7} />
    <VesselLoft pts={[[-0.9, -0.5, 0.24], [0, -0.78, 0.28], [0.9, -0.9, 0.22]]} r={0.045} c="#2563eb" flare={1.2} taperTo={0.7} />
  </group>
);

/* ------------------------------------------------------------------ */
/* Dạ dày bốn ngăn trâu/bò: dạ cỏ (nhú + cỏ + vi sinh vật), dạ tổ ong  */
/* (lưới tổ ong), dạ lá sách (lá màng), dạ múi khế (nếp gấp)          */
/* ------------------------------------------------------------------ */
export const RuminantStomach: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => {
  const papillae = useMemo(() => {
    const rnd = seeded(6060);
    const items: { p: V3; dir: V3; len: number; r: number; c: string }[] = [];
    for (let i = 0; i < 120; i++) {
      const a = (rnd() - 0.5) * 1.9, y = -0.62 + rnd() * 1.45;
      const rr = 0.54 * Math.sqrt(Math.max(0.2, 1 - ((y - 0.1) / 0.95) ** 2));
      items.push({
        p: [-0.85 + Math.sin(a) * rr, y, Math.cos(a) * rr * 0.8 - 0.05],
        dir: [-Math.sin(a) * 0.7, 0.25, -Math.cos(a)],
        len: 0.1 + rnd() * 0.07, r: 0.034, c: i % 4 ? '#d8b4a0' : '#c9a189',
      });
    }
    return items;
  }, []);
  const honeycomb = useMemo<[V3, V3][]>(() => {
    const pairs: [V3, V3][] = [];
    for (let r = 0; r < 4; r++) for (let cIdx = 0; cIdx < 4; cIdx++) {
      const cx = -0.05 + (cIdx - 1.5) * 0.19, cy = -0.98 + r * 0.17;
      for (let k = 0; k < 6; k++) {
        const a1 = (k / 6) * Math.PI * 2, a2 = ((k + 1) / 6) * Math.PI * 2;
        pairs.push([[cx + Math.cos(a1) * 0.09, cy + Math.sin(a1) * 0.08, 0.36],
                    [cx + Math.cos(a2) * 0.09, cy + Math.sin(a2) * 0.08, 0.36]]);
      }
    }
    return pairs;
  }, []);
  return (
    <group position={p} scale={s} rotation={rot}>
      {/* thực quản đổ vào dạ cỏ */}
      <Loft pts={[[-0.78, 1.5, -0.05], [-0.84, 1.14, 0], [-0.88, 0.88, 0]]}
        radii={[[0.15, 0.15], [0.18, 0.18], [0.22, 0.22]]} c="#d98a7d" rough={0.48}
        seg={32} radial={16} noise={0.03} seed={900} capStart={false} />
      {/* 1 · dạ cỏ lớn hồng xám cắt cửa sổ: nhú niêm mạc + cỏ lên men */}
      <Loft pts={[[-0.85, -0.92, 0], [-0.92, -0.25, 0], [-0.88, 0.45, 0], [-0.82, 0.95, 0]]}
        radii={[[0.5, 0.52], [0.68, 0.7], [0.66, 0.68], [0.44, 0.46]]} c="#c39a86" rough={0.58}
        seg={56} radial={26} noise={0.035} seed={901} thetaStart={0.95} thetaLength={Math.PI * 2 - 1.9}
        rimC="#e3c2ae" />
      <InstancedTips items={papillae} />
      <TissueBlob p={[-0.85, -0.58, 0.18]} r={0.44} c="#6b7c2e" s={[1.12, 0.7, 0.68]} seed={902} rough={0.85} />
      {[-0.3, 0, 0.3].map((dx, i) => (
        <Loft key={i} pts={[[-0.85 + dx, -0.72, 0.44], [-0.8 + dx, -0.3, 0.5], [-0.9 + dx, 0.08, 0.44]]}
          radii={[0.032, 0.042, 0.028]} c={i % 2 ? '#84cc16' : '#a3b86b'} rough={0.7}
          seg={32} radial={8} noise={0.06} seed={903 + i} />
      ))}
      <BacteriumReal p={[-0.58, 0.34, 0.46]} s={0.32} rot={[0.2, 0.4, 0.7]} c="#5b8c3e" c2="#b7d977" flagella={2} seed={13} />
      <BacteriumReal p={[-1.12, 0.02, 0.44]} s={0.26} rot={[0, -0.4, -0.5]} c="#4d7c6f" c2="#9fd8c9" flagella={1} seed={14} />
      {/* ống nối dạ cỏ → dạ tổ ong (chồng lấn, liền một khối) */}
      <Loft pts={[[-0.42, -0.62, 0.02], [-0.2, -0.7, 0.04]]} radii={[[0.3, 0.3], [0.32, 0.32]]}
        c="#bd8f7c" rough={0.58} seg={28} radial={16} noise={0.03} seed={904} />
      {/* 2 · dạ tổ ong: túi nhỏ, mặt trong lưới tổ ong */}
      <Loft pts={[[-0.05, -1.18, 0], [-0.03, -0.78, 0], [-0.05, -0.4, 0]]}
        radii={[[0.28, 0.28], [0.44, 0.44], [0.32, 0.32]]} c="#bd8f7c" rough={0.58}
        seg={44} radial={22} noise={0.035} seed={905} thetaStart={0.95} thetaLength={Math.PI * 2 - 1.9} rimC="#e8cdb8" />
      <Strands pairs={honeycomb} r={0.015} c="#e8cdb8" sag={0.002} />
      {/* ống nối dạ tổ ong → dạ lá sách */}
      <Loft pts={[[0.16, -0.48, 0.02], [0.4, -0.1, 0.04], [0.56, 0.16, 0.02]]}
        radii={[[0.2, 0.2], [0.21, 0.21], [0.22, 0.22]]} c="#c9a189" rough={0.58}
        seg={36} radial={16} noise={0.03} seed={915} />
      {/* 3 · dạ lá sách: các lá màng xếp chồng ép nước */}
      <Loft pts={[[0.66, -0.08, 0], [0.7, 0.34, 0], [0.66, 0.72, 0]]}
        radii={[[0.32, 0.32], [0.48, 0.48], [0.34, 0.34]]} c="#c9a189" o={0.94} rough={0.58}
        seg={44} radial={22} noise={0.035} seed={906} thetaStart={0.95} thetaLength={Math.PI * 2 - 1.9} rimC="#ecd6c4" />
      {[-0.26, -0.13, 0, 0.13, 0.26].map((dx, i) => (
        <Membrane key={i} origin={[0.66 + dx, -0.02, 0.14]} axisU={[0.25, 0, 1]} axisV={[0, 1, 0.12]}
          width={0.5} length={0.66} c={i % 2 ? '#e8cdb8' : '#dfbda6'} o={0.95} rough={0.6}
          taper={0.3} curl={0.16} seed={907 + i} />
      ))}
      {/* ống nối dạ lá sách → dạ múi khế */}
      <Loft pts={[[0.68, -0.12, 0.02], [0.78, -0.38, 0.04]]} radii={[[0.22, 0.22], [0.24, 0.24]]}
        c="#cf9a8d" rough={0.56} seg={28} radial={16} noise={0.03} seed={916} />
      {/* 4 · dạ múi khế: dạ dày tuyến thật, nếp gấp xoắn, ra tá tràng */}
      <Loft pts={[[0.72, -0.42, 0], [1.02, -0.72, 0.03], [1.38, -0.82, 0], [1.66, -0.66, 0]]}
        radii={[[0.28, 0.28], [0.4, 0.4], [0.36, 0.36], [0.2, 0.2]]} c="#cf9a8d" rough={0.52}
        seg={52} radial={22} noise={0.035} seed={912} ridge={[0.06, 7]}
        thetaStart={0.9} thetaLength={Math.PI * 2 - 1.8} rimC="#f0d2c2" capStart={false} capEnd={false} />
      {[-0.1, 0.12].map((dy, i) => (
        <Loft key={i} pts={[[0.86, -0.54 + dy, 0.3], [1.16, -0.8 + dy, 0.35], [1.48, -0.86 + dy, 0.3]]}
          radii={[0.04, 0.05, 0.036]} c="#dfa58c" rough={0.52} seg={40} radial={10} noise={0.05} seed={913 + i} />
      ))}
      <Loft pts={[[1.66, -0.66, 0], [1.9, -0.52, 0]]} radii={[[0.19, 0.19], [0.17, 0.17]]}
        c="#e0a58e" rough={0.5} seg={28} radial={14} noise={0.03} seed={917} ridge={[0.04, 4]} capStart={false} capEnd={false} />
      {/* dòng thức ăn qua 4 ngăn đúng thứ tự */}
      <Flow path={[[-0.85, 0.55, 0.62], [-0.45, -0.35, 0.62], [-0.05, -0.75, 0.6], [0.38, -0.12, 0.6], [0.68, 0.3, 0.58], [0.8, -0.42, 0.58], [1.3, -0.78, 0.55]]}
        n={7} c="#65a30d" r={0.05} speed={0.34} />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Manh tràng lớn thỏ/ngựa: ruột non cuộn, manh tràng túi gờ xoắn chứa  */
/* vi sinh vật, đại tràng ra                                           */
/* ------------------------------------------------------------------ */
export const CaecumGut: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    <GutCoil p={[0.15, 0.78, -0.15]} s={0.62} c="#fdba74" />
    {/* manh tràng lớn cắt mở: nếp xoắn + chất chứa + vi khuẩn */}
    <Loft pts={[[-0.85, 0.28, 0.1], [-0.62, -0.3, 0.14], [-0.15, -0.78, 0.16], [0.45, -0.92, 0.14], [0.95, -0.68, 0.1]]}
      radii={[[0.34, 0.34], [0.52, 0.52], [0.58, 0.58], [0.5, 0.5], [0.3, 0.3]]} c="#c08a6d" rough={0.52}
      seg={64} radial={24} noise={0.04} seed={920} ridge={[0.06, 9]}
      thetaStart={0.92} thetaLength={Math.PI * 2 - 1.84} rimC="#e3c2ae" capStart={false} />
    <TissueBlob p={[0.05, -0.72, 0.34]} r={0.46} c="#854d0e" s={[1.5, 0.66, 0.66]} seed={921} rough={0.85} />
    <Loft pts={[[-0.55, -0.18, 0.52], [-0.05, -0.52, 0.58], [0.5, -0.66, 0.52]]}
      radii={[0.05, 0.065, 0.045]} c="#f59e0b" rough={0.55} seg={40} radial={10} noise={0.05} seed={922} />
    <BacteriumReal p={[-0.28, -0.28, 0.62]} s={0.3} rot={[0.2, 0.3, 0.4]} c="#65a30d" c2="#bef264" flagella={2} seed={15} />
    <BacteriumReal p={[0.42, -0.42, 0.6]} s={0.26} rot={[0, -0.5, -0.8]} c="#0d9488" c2="#5eead4" flagella={1} seed={16} />
    {/* đại tràng đi ra phía phải */}
    <Loft pts={[[0.95, -0.68, 0.05], [1.35, -0.42, 0], [1.58, -0.02, 0]]}
      radii={[[0.3, 0.3], [0.32, 0.32], [0.28, 0.28]]} c="#a97a63" rough={0.52}
      seg={40} radial={18} noise={0.04} seed={923} ridge={[0.06, 6]} capStart={false} capEnd={false} />
  </group>
);

/* ------------------------------------------------------------------ */
/* Sóng nhiệt toả ra (huy động năng lượng → nhiệt)                     */
/* ------------------------------------------------------------------ */
export const HeatWaves: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    {[-0.42, 0, 0.42].map((x, i) => (
      <Loft key={i}
        pts={Array.from({ length: 9 }, (_, k) => [x + Math.sin(k * 1.25 + i) * 0.13, k * 0.17, 0] as V3)}
        radii={Array.from({ length: 9 }, (_, k) => 0.045 * (1 - k / 14))}
        c="#fb923c" o={0.62} rough={0.4} seg={48} radial={10} noise={0.03} seed={930 + i} />
    ))}
    <Flow path={[[0, -0.15, 0.25], [0.08, 0.55, 0.28], [-0.05, 1.25, 0.25]]} n={3} c="#f97316" r={0.055} speed={0.55} />
  </group>
);

/* ------------------------------------------------------------------ */
/* Mặt trời + chùm sáng chuẩn mới: NormalBlending vàng nhạt            */
/* alpha ≤ 0,35, depthWrite tắt, toneMapped tắt, chùm hở không nắp.   */
/* KHÔNG AdditiveBlending (chùm cộng sáng gây cháy trắng/xuyên vật).   */
/* ------------------------------------------------------------------ */
const _sunHaloTex = (): THREE.Texture => {
  const hit = _mat.get('c1a-sun-halo-tex') as unknown as THREE.Texture | undefined;
  if (hit) return hit;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 256;
  const ctx = cv.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
  g.addColorStop(0, 'rgba(254,240,138,0.85)');
  g.addColorStop(0.35, 'rgba(253,224,71,0.38)');
  g.addColorStop(1, 'rgba(253,224,71,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  _mat.set('c1a-sun-halo-tex', t as unknown as THREE.Material);
  return t;
};
const _beamGeo = (): THREE.BufferGeometry => cachedGeo('c1a-sun-beam', () => {
  // Nón hở hai đầu (không nắp), màu đỉnh 4 thành phần: alpha tắt dần về đích
  const g = new THREE.CylinderGeometry(0.17, 0.88, 1, 36, 6, true); // audit-allow: chùm sáng hở không nắp, không phải vật thật
  const pos = g.attributes.position as THREE.BufferAttribute;
  const col = new Float32Array(pos.count * 4);
  const c = new THREE.Color('#fde68a');
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getY(i) + 0.5; // 1 ở mặt trời, 0 ở đích
    col[i * 4] = c.r; col[i * 4 + 1] = c.g; col[i * 4 + 2] = c.b;
    col[i * 4 + 3] = 0.12 + 0.23 * u; // alpha 0,12–0,35
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 4));
  return g;
});
const _beamMat = (): THREE.Material => {
  const hit = _mat.get('c1a-sun-beam-mat');
  if (hit) return hit;
  const m = new THREE.MeshBasicMaterial({
    vertexColors: true, transparent: true, opacity: 1,
    blending: THREE.NormalBlending, depthWrite: false,
    side: THREE.DoubleSide, fog: false, toneMapped: false,
  });
  _mat.set('c1a-sun-beam-mat', m);
  return m;
};

export const SunReal: React.FC<{ p: V3; target: V3; s?: number; scale?: number }> = ({ p, target, s, scale }) => {
  const sc = s ?? scale ?? 1;
  const beam = useMemo(() => {
    const from = new THREE.Vector3(...p);
    const to = new THREE.Vector3(...target);
    const dir = from.clone().sub(to); // trục nón: đỉnh nhỏ hướng mặt trời
    const len = dir.length();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return { mid: from.clone().add(to).multiplyScalar(0.5), quat, len };
  }, [p[0], p[1], p[2], target[0], target[1], target[2]]); // eslint-disable-line react-hooks/exhaustive-deps
  const core = deformedGeo('c1a-sun-core', 0.34,
    d => 1 + 0.05 * noise3(d.x * 9, d.y * 9, d.z * 9) + 0.025 * noise3(d.x * 22, d.y * 22, d.z * 22),
    d => mixC('#f97316', '#fde047', THREE.MathUtils.clamp(0.55 + noise3(d.x * 7, d.y * 7, d.z * 7) * 0.55, 0, 1)),
    40);
  const coreMat = useMemo(() => {
    const hit = _mat.get('c1a-sun-core-mat');
    if (hit) return hit;
    const m = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false });
    _mat.set('c1a-sun-core-mat', m);
    return m;
  }, []);
  const haloMat = useMemo(() => {
    const hit = _mat.get('c1a-sun-halo-mat');
    if (hit) return hit as THREE.SpriteMaterial;
    const m = new THREE.SpriteMaterial({
      map: _sunHaloTex(), transparent: true, opacity: 0.8, depthWrite: false,
      blending: THREE.NormalBlending, fog: false, toneMapped: false,
    });
    _mat.set('c1a-sun-halo-mat', m);
    return m;
  }, []);
  return (
    <group>
      <mesh geometry={_beamGeo()} material={_beamMat()} position={beam.mid} quaternion={beam.quat}
        scale={[sc, beam.len, sc]} raycast={() => null} renderOrder={18} />
      <group position={p} scale={sc}>
        <sprite scale={[2.3, 2.3, 1]} material={haloMat} raycast={() => null} renderOrder={17} />
        <mesh geometry={core} material={coreMat} raycast={() => null} />
      </group>
      {[-0.45, 0, 0.45].map((dx, i) => (
        <Flow key={i}
          path={[[p[0] - 0.2 + dx * 0.4, p[1] - 0.4, 0.35],
            [(p[0] + target[0]) / 2 + dx, (p[1] + target[1]) / 2 + 0.3, 0.4],
            [target[0] + dx * 1.4, target[1] + 0.75, 0.35]]}
          n={3} c="#fbbf24" r={0.055} speed={0.5} offset={i * 0.33} />
      ))}
    </group>
  );
};

/** Chuỗi amino acid đang nối thành protein (đồng hoá) / đứt ra (dị hoá) */
export const ProteinChain: React.FC<{
  p?: V3; s?: number; rot?: V3; broken?: boolean;
}> = ({ p = [0, 0, 0], s = 1, rot, broken }) => {
  const beads = useMemo(() => Array.from({ length: 9 }, (_, i) => {
    const u = i / 8;
    const gap = broken && i >= 5 ? 0.34 : 0;
    const drop = broken && i >= 5 ? -0.22 : 0;
    return {
      p: [-1.05 + u * 2.1 + gap, Math.sin(u * Math.PI * 2.2) * 0.34 + drop, (i % 2 ? 0.12 : -0.06)] as V3,
      c: ['#16a34a', '#38bdf8', '#f59e0b', '#db2777', '#7c3aed'][i % 5],
      c2: ['#86efac', '#bae6fd', '#fde68a', '#fbcfe8', '#ddd6fe'][i % 5],
      seed: 940 + i * 3,
    };
  }), [broken]);
  const links = useMemo<[V3, V3][]>(() => beads.slice(0, -1)
    .filter((_, i) => !(broken && i === 4))
    .map((b, i) => [b.p, beads[i + (broken && i >= 4 ? 2 : 1)].p] as [V3, V3]), [beads, broken]);
  return (
    <group position={p} scale={s} rotation={rot}>
      <Strands pairs={links} r={0.045} c="#e2e8f0" sag={0.01} />
      {beads.map((b, i) => (
        <ProteinBlob key={i} p={b.p} r={0.19} c={b.c} c2={b.c2} s={[1.12, 0.92, 0.9]}
          rot={[0, 0, i * 0.7]} seed={b.seed} amp={0.17} cleft={0.2} />
      ))}
    </group>
  );
};

// M giữ cho component con cần vật liệu engine (highlight chọn) khi mở rộng
export { M };
