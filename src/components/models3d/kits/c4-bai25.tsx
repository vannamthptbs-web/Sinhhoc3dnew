import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Tube } from '../engine';

/* Bài 25 — Sinh sản ở thực vật. Kit riêng: hoa cắt dọc (đài, cánh, nhị
   chỉ nhị + bao phấn, nhuỵ đầu/vòi/bầu/noãn trên mặt cắt đặc, không vỏ
   trong suốt), hoa nguyên thụ phấn, noãn cắt mở thấy túi phôi (tế bào
   trứng, 2 nhân cực, ống phấn mang 2 tinh tử), quả cắt mịn, hạt nảy
   mầm, thân bò dâu tây, thân củ khoai tây. Mọi khối đều là hình học
   biến dạng có màu đỉnh, không khối nguyên thuỷ trơn. */
export type V3 = [number, number, number];
const _g = new Map<string, THREE.BufferGeometry>();
const _m = new Map<string, THREE.Material>();
const geo = (k: string, f: () => THREE.BufferGeometry) => { const h = _g.get(k); if (h) return h; const g = f(); _g.set(k, g); return g; };
const mat = (k: string, f: () => THREE.Material) => { const h = _m.get(k); if (h) return h; const m = f(); _m.set(k, m); return m; };
const noise = (x: number, y: number, z: number) =>
  Math.sin(x * 1.9 + Math.sin(y * 2.4)) * .5 + Math.sin(y * 3.2 + Math.sin(z * 2.6)) * .3 + Math.sin(z * 4.1 + Math.sin(x * 3.5)) * .2;
const vMat = (rough = .55, side?: THREE.Side) =>
  mat(`v${rough}${side ?? 0}`, () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: rough, sheen: .45, clearcoat: .16, side }));

/** Khối hữu cơ biến dạng, màu đỉnh hai tông; taper>0 thuôn ngọn trên */
function blobGeo(key: string, s: V3, seed: number, c1: string, c2: string, amp = .045, taper = 0) {
  return geo(key, () => {
    const g = new THREE.IcosahedronGeometry(1, 4);
    const p = g.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(p.count * 3);
    const A = new THREE.Color(c1), B = new THREE.Color(c2), v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).normalize();
      const d = 1 + noise(v.x * 3 + seed, v.y * 3, v.z * 3) * amp + noise(v.x * 9, v.y * 9 + seed, v.z * 9) * amp * .35;
      const tw = 1 - taper * Math.max(0, v.y) ** 1.6;
      p.setXYZ(i, v.x * d * s[0] * tw, v.y * d * s[1], v.z * d * s[2] * tw);
      const cc = A.clone().lerp(B, .5 + noise(v.x * 5, v.y * 5 + seed, v.z * 5) * .55);
      col.set([cc.r, cc.g, cc.b], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  });
}
const Blob: React.FC<{ p?: V3; s: V3; seed?: number; c1: string; c2: string; rot?: V3; rough?: number; amp?: number; taper?: number }> =
  ({ p = [0, 0, 0], s, seed = 3, c1, c2, rot, rough = .5, amp, taper }) => (
    <mesh position={p} rotation={rot} geometry={blobGeo(`b${s}${seed}${c1}${c2}${amp ?? ''}${taper ?? ''}`, s, seed, c1, c2, amp, taper)} material={vMat(rough)} />
  );

/** Ống/thân cong theo đường, bán kính thay đổi, màu đỉnh */
function loftGeo(key: string, pts: V3[], rFn: (u: number) => number, c1: string, c2: string, radial = 14, segs = 40) {
  return geo(key, () => {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
    const fr = curve.computeFrenetFrames(segs, false);
    const pos: number[] = [], col: number[] = [], idx: number[] = [];
    const A = new THREE.Color(c1), B = new THREE.Color(c2);
    for (let i = 0; i <= segs; i++) {
      const u = i / segs, c = curve.getPointAt(u), r = rFn(u);
      const N = fr.normals[Math.min(i, segs)], Bv = fr.binormals[Math.min(i, segs)];
      for (let j = 0; j <= radial; j++) {
        const a = j / radial * Math.PI * 2;
        const d = N.clone().multiplyScalar(Math.cos(a)).addScaledVector(Bv, Math.sin(a));
        const w = 1 + noise(c.x * 7 + Math.cos(a) * 2, c.y * 7, Math.sin(a) * 2) * .04;
        pos.push(c.x + d.x * r * w, c.y + d.y * r * w, c.z + d.z * r * w);
        const cc = A.clone().lerp(B, u * .8 + noise(u * 10, Math.cos(a) * 3, Math.sin(a) * 3) * .2);
        col.push(cc.r, cc.g, cc.b);
      }
    }
    for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) { const a = i * (radial + 1) + j, b = a + radial + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  });
}
const Loft: React.FC<{ pts: V3[]; r: (u: number) => number; c1: string; c2: string; rough?: number }> =
  ({ pts, r, c1, c2, rough = .55 }) => (
    <mesh geometry={loftGeo(`l${JSON.stringify(pts)}${c1}${c2}`, pts, r, c1, c2)} material={vMat(rough)} />
  );

/** Phiến cánh hoa / lá đài / lá: gốc ở gốc toạ độ, vươn theo +Y, gân giữa,
 *  mép cúp về phía người xem, ngọn cong nhẹ ra sau, màu chuyển gốc→ngọn */
function bladeGeo(key: string, len: number, wid: number, cBase: string, cTip: string, cVein: string, cup: number, seed: number) {
  return geo(key, () => {
    const NU = 30, NV = 18, pos: number[] = [], col: number[] = [], idx: number[] = [];
    const A = new THREE.Color(cBase), B = new THREE.Color(cTip), Vn = new THREE.Color(cVein);
    for (let i = 0; i <= NU; i++) {
      const u = i / NU;
      const halfW = wid / 2 * Math.sin(Math.PI * Math.pow(u, .78)) ** .72 * (1 + .03 * Math.sin(u * 40 + seed));
      for (let j = 0; j <= NV; j++) {
        const v = j / NV * 2 - 1, av = Math.abs(v);
        const x = v * halfW;
        const y = u * len;
        const z = cup * av ** 2 * wid * .42 - .16 * len * u ** 2.2 + (1 - av) * .022 * Math.sin(Math.PI * u);
        pos.push(x, y, z);
        let cc = A.clone().lerp(B, Math.pow(u, .8));
        const vein = Math.max(0, 1 - av * 9) * .55 + Math.max(0, Math.sin(u * 26 - av * 7 + seed)) ** 8 * .22 * (1 - av);
        cc = cc.lerp(Vn, Math.min(.7, vein));
        col.push(cc.r, cc.g, cc.b);
      }
    }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  });
}
const Blade: React.FC<{ p?: V3; rot?: V3; len: number; wid: number; cBase: string; cTip: string; cVein: string; cup?: number; seed?: number }> =
  ({ p = [0, 0, 0], rot, len, wid, cBase, cTip, cVein, cup = .5, seed = 1 }) => (
    <mesh position={p} rotation={rot}
      geometry={bladeGeo(`bl${len}${wid}${cBase}${cTip}${cup}${seed}`, len, wid, cBase, cTip, cVein, cup, seed)}
      material={vMat(.5, THREE.DoubleSide)} />
  );
const petal = (p: V3, rotZ: number, len: number, wid: number, seed: number, pale = false) => (
  <Blade key={`${p}${rotZ}${seed}`} p={p} rot={[0, 0, rotZ]} len={len} wid={wid} seed={seed} cup={.55}
    cBase={pale ? '#fff7f9' : '#fff1f2'} cTip={pale ? '#f9a8d4' : '#ec4899'} cVein="#be185d" />
);
const sepal = (p: V3, rotZ: number, len: number, wid: number, seed: number) => (
  <Blade key={`${p}${rotZ}${seed}`} p={p} rot={[0, 0, rotZ]} len={len} wid={wid} seed={seed} cup={.4}
    cBase="#166534" cTip="#4ade80" cVein="#14532d" />
);
const leaf = (p: V3, rotZ: number, len: number, wid: number, seed: number, rotY = 0) => (
  <Blade key={`${p}${rotZ}${seed}`} p={p} rot={[0, rotY, rotZ]} len={len} wid={wid} seed={seed} cup={.35}
    cBase="#15803d" cTip="#65a30d" cVein="#14532d" />
);

/** Mặt cắt phẳng mịn (bầu, noãn, quả): đĩa elip tự dựng, màu theo bán kính */
function cutFaceGeo(key: string, rx: number, ry: number, cIn: string, cOut: string, seed: number, dome = .05) {
  return geo(key, () => {
    const NR = 12, NS = 56, pos: number[] = [], col: number[] = [], idx: number[] = [];
    const A = new THREE.Color(cIn), B = new THREE.Color(cOut);
    for (let i = 0; i <= NR; i++) {
      const r = i / NR;
      for (let j = 0; j <= NS; j++) {
        const a = j / NS * Math.PI * 2;
        const wob = 1 + noise(Math.cos(a) * 2 + seed, Math.sin(a) * 2, r * 3) * .015;
        pos.push(Math.cos(a) * rx * r * wob, Math.sin(a) * ry * r * wob, dome * (1 - r * r));
        const cc = A.clone().lerp(B, r ** 1.6).offsetHSL(0, 0, noise(a * 4, r * 9, seed) * .018);
        col.push(cc.r, cc.g, cc.b);
      }
    }
    for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) { const a = i * (NS + 1) + j, b = a + NS + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  });
}
const CutFace: React.FC<{ p: V3; rx: number; ry: number; cIn: string; cOut: string; seed?: number; dome?: number; rough?: number }> =
  ({ p, rx, ry, cIn, cOut, seed = 5, dome, rough = .5 }) => (
    <mesh position={p} geometry={cutFaceGeo(`cf${rx}${ry}${cIn}${cOut}${seed}`, rx, ry, cIn, cOut, seed, dome)} material={vMat(rough)} />
  );
const rim = (cx: number, cy: number, z: number, rx: number, ry: number, r: number, c: string) => (
  <Tube pts={Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, z] as V3; })}
    r={r} c={c} seg={84} closed />
);

/** Hạt phấn / hạt nhỏ instanced */
export const PollenGrains25: React.FC<{ p?: V3; n?: number; spread?: V3; r?: number; seed?: number; c1?: string; c2?: string }> =
  ({ p = [0, 0, 0], n = 50, spread = [.6, .4, .2], r = .04, seed = 7, c1 = '#fde68a', c2 = '#f59e0b' }) => {
    const mats = useMemo(() => {
      let s = seed * 7919 % 2147483647; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
      return Array.from({ length: n }, () => {
        const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 3, rnd() * 3, 0));
        const sc = r * (.75 + rnd() * .6);
        m.compose(new THREE.Vector3((rnd() - .5) * 2 * spread[0], (rnd() - .5) * 2 * spread[1], (rnd() - .5) * 2 * spread[2]), q, new THREE.Vector3(sc, sc * .85, sc));
        return m;
      });
    }, [n, spread, r, seed]);
    return (
      <instancedMesh args={[undefined, undefined, n]} position={p}
        ref={(im: THREE.InstancedMesh | null) => { if (im) { mats.forEach((m, i) => im.setMatrixAt(i, m)); im.instanceMatrix.needsUpdate = true; } }}
        geometry={blobGeo(`gr${c1}${c2}${seed}`, [1, 1, 1], seed, c1, c2, .14)} material={vMat(.65)} />
    );
  };

/* ---- GĐ1: hoa cắt dọc, từng bộ phận tách riêng để gắn Part ---- */
/** Cuống, đế hoa, đài hoa, cánh hoa */
export const Perianth25: React.FC = () => (
  <group>
    <Loft pts={[[0, -2.35, -.12], [.06, -1.45, -.06], [0, -.62, 0]]} r={u => .095 - u * .025} c1="#3f6212" c2="#65a30d" rough={.7} />
    {leaf([-.04, -1.6, -.18], 2.05, 1.35, .62, 21)}
    {leaf([.05, -1.25, -.2], -1.95, 1.15, .55, 22)}
    <Blob p={[0, -.52, -.02]} s={[.36, .3, .3]} seed={23} c1="#65a30d" c2="#3f6212" rough={.65} />
    {sepal([0, -.5, -.34], 3.05, 1.15, .46, 24)}
    {sepal([-.2, -.48, -.1], 2.0, 1.3, .52, 25)}
    {sepal([.2, -.48, -.1], -2.0, 1.3, .52, 26)}
    {petal([0, -.34, -.38], .1, 1.95, .92, 27, true)}
    {petal([-.14, -.36, -.3], .58, 2.0, .95, 28, true)}
    {petal([.14, -.36, -.3], -.58, 2.0, .95, 29, true)}
    {petal([-.18, -.32, -.06], .98, 2.15, 1.05, 30)}
    {petal([.18, -.32, -.06], -.98, 2.15, 1.05, 31)}
  </group>
);
/** Nhị: chỉ nhị + bao phấn hai thuỳ phủ hạt phấn */
export const Stamens25: React.FC = () => (
  <group>
    {[-.66, -.32, .32, .66].map((x, i) => {
      const topY = i % 2 ? 1.34 : 1.12;
      return (
        <group key={i}>
          <Loft pts={[[x * .32, -.4, .16], [x * .85, .32, .24], [x, topY - .22, .27]]}
            r={u => .034 - u * .01} c1="#fef9c3" c2="#fde68a" rough={.5} />
          <Blob p={[x - .075, topY, .27]} s={[.078, .25, .08]} seed={40 + i} c1="#f59e0b" c2="#fbbf24" rot={[0, 0, .16]} rough={.65} amp={.08} />
          <Blob p={[x + .075, topY, .27]} s={[.078, .25, .08]} seed={44 + i} c1="#d97706" c2="#f59e0b" rot={[0, 0, -.16]} rough={.65} amp={.08} />
          <PollenGrains25 p={[x, topY, .38]} n={16} spread={[.14, .2, .05]} r={.03} seed={48 + i} />
        </group>
      );
    })}
  </group>
);
/** Nhuỵ: bầu cắt mở mặt đặc, vòi nhuỵ, đầu nhuỵ */
export const Carpel25: React.FC = () => (
  <group>
    <Blob p={[0, -.42, .1]} s={[.56, .67, .45]} seed={55} c1="#4ade80" c2="#15803d" rough={.5} amp={.03} />
    <CutFace p={[0, -.42, .5]} rx={.45} ry={.56} cIn="#fef9c3" cOut="#bbf7d0" seed={56} dome={.05} />
    {rim(0, -.42, .51, .46, .57, .034, '#15803d')}
    <Loft pts={[[0, -.98, .54], [0, -.42, .58], [0, .1, .54]]} r={() => .05} c1="#d9f99d" c2="#a3e635" rough={.55} />
    <Loft pts={[[0, .16, .18], [.04, .95, .24], [0, 1.7, .27]]} r={u => .088 - u * .026} c1="#86efac" c2="#22c55e" rough={.5} />
    <Blob p={[0, 1.84, .27]} s={[.25, .145, .18]} seed={57} c1="#bef264" c2="#65a30d" rough={.6} amp={.07} />
    <PollenGrains25 p={[0, 1.95, .34]} n={18} spread={[.17, .05, .07]} r={.032} seed={58} />
  </group>
);
/** Noãn trong bầu, gắn cuống noãn vào giá noãn giữa */
export const Ovules25: React.FC = () => (
  <group>
    {[[-.25, -.16], [.25, -.16], [-.25, -.68], [.25, -.68]].map(([x, y], i) => (
      <group key={i}>
        <Loft pts={[[0, y, .56], [x * .55, y + .02, .6], [x * .82, y, .62]]} r={() => .026} c1="#fde68a" c2="#f59e0b" />
        <Blob p={[x, y, .63]} s={[.175, .24, .11]} seed={60 + i} c1="#fff7ed" c2="#fcd34d" rot={[0, 0, x > 0 ? -.38 : .38]} rough={.45} taper={.32} />
      </group>
    ))}
  </group>
);

/* ---- GĐ2: hoa nguyên + cọ thụ phấn ---- */
export const WholeFlower25: React.FC<{ p?: V3; s?: number; pale?: boolean; pollenOnStigma?: boolean }> =
  ({ p = [0, 0, 0], s = 1, pale, pollenOnStigma }) => (
    <group position={p} scale={s}>
      <Loft pts={[[0, -2.0, -.15], [.05, -1.0, -.08], [0, -.18, -.02]]} r={u => .085 - u * .02} c1="#3f6212" c2="#65a30d" rough={.7} />
      {leaf([-.03, -1.35, -.2], 2.1, 1.25, .58, 71)}
      {leaf([.04, -1.05, -.22], -2.0, 1.05, .5, 72)}
      {[0, 1, 2, 3, 4].map(k => sepal([0, -.12, -.22], k / 5 * Math.PI * 2 + .3, .88, .4, 73 + k))}
      {[0, 1, 2, 3, 4, 5, 6, 7].map(k => petal([0, 0, -.08 - (k % 2) * .07], k / 8 * Math.PI * 2 + .22, 1.22, .66, 80 + k, pale))}
      <Blob p={[0, 0, .1]} s={[.31, .31, .19]} seed={90} c1="#fbbf24" c2="#d97706" rough={.65} amp={.09} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map(k => {
        const a = k / 8 * Math.PI * 2 + .45, x = Math.cos(a) * .3, y = Math.sin(a) * .3;
        return (
          <group key={k}>
            <Loft pts={[[x * .4, y * .4, .2], [x, y, .34]]} r={() => .026} c1="#fef9c3" c2="#fde68a" />
            <Blob p={[x, y, .38]} s={[.07, .11, .07]} seed={91 + k} c1="#f59e0b" c2="#fbbf24" rot={[0, 0, a]} rough={.65} amp={.08} />
          </group>
        );
      })}
      <Loft pts={[[0, 0, .18], [0, .02, .48]]} r={() => .05} c1="#86efac" c2="#22c55e" />
      <Blob p={[0, .03, .54]} s={[.14, .14, .1]} seed={99} c1="#bef264" c2="#65a30d" rough={.6} amp={.07} />
      {pollenOnStigma && <PollenGrains25 p={[0, .05, .66]} n={26} spread={[.16, .16, .05]} r={.04} seed={100} />}
    </group>
  );
export const Brush25: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    <Loft pts={[[0, -1.2, 0], [.03, -.25, 0], [0, .34, 0]]} r={u => .062 - u * .014} c1="#b45309" c2="#92400e" rough={.65} />
    <Loft pts={[[0, .32, 0], [0, .64, 0]]} r={() => .088} c1="#cbd5e1" c2="#64748b" rough={.3} />
    <Loft pts={[[0, .6, 0], [.01, .95, 0], [0, 1.22, 0]]} r={u => .095 * (1 - u * .6)} c1="#fef3c7" c2="#f59e0b" rough={.8} />
    <PollenGrains25 p={[0, .98, .06]} n={60} spread={[.1, .27, .1]} r={.034} seed={105} />
  </group>
);

/* ---- GĐ3: noãn cắt mở, túi phôi, tinh tử ---- */
/** Đầu + vòi nhuỵ phóng to, hạt phấn đang nảy mầm trên đầu nhuỵ */
export const StigmaStyle25: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <Loft pts={[[0, -1.5, 0], [.04, -.5, .04], [0, .42, .06]]} r={u => .13 - u * .035} c1="#86efac" c2="#22c55e" rough={.5} />
    <Blob p={[0, .58, .08]} s={[.42, .26, .3]} seed={110} c1="#bef264" c2="#65a30d" rough={.6} amp={.07} />
    <Blob p={[-.18, .86, .3]} s={[.17, .15, .13]} seed={111} c1="#fbbf24" c2="#d97706" rough={.7} amp={.12} />
    <Blob p={[.22, .82, .26]} s={[.14, .13, .11]} seed={112} c1="#f59e0b" c2="#b45309" rough={.7} amp={.12} />
    <PollenGrains25 p={[0, .82, .34]} n={20} spread={[.3, .1, .08]} r={.04} seed={113} />
  </group>
);
/** Noãn cắt mở: vỏ noãn, lỗ noãn ở đỉnh, túi phôi chứa tế bào trứng,
 *  hai tế bào kèm, hai nhân cực ở giữa, ba tế bào đối cực ở đáy */
export const OvuleCut25: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <Loft pts={[[.5, -1.0, -.05], [1.05, -1.45, -.15], [1.55, -1.7, -.2]]} r={u => .1 - u * .03} c1="#d6a35c" c2="#a16207" rough={.65} />
    <Blob p={[0, 0, 0]} s={[1.04, 1.34, .74]} seed={120} c1="#fde8d7" c2="#e8a87c" rough={.5} amp={.025} taper={.3} />
    <CutFace p={[0, 0, .64]} rx={.87} ry={1.15} cIn="#fff7ed" cOut="#fed7aa" seed={121} dome={.04} />
    {rim(0, 0, .65, .88, 1.16, .045, '#c2703d')}
    <CutFace p={[0, -.02, .72]} rx={.59} ry={.84} cIn="#fdf2f8" cOut="#f9a8d4" seed={122} dome={.035} />
    {rim(0, -.02, .73, .6, .85, .03, '#db2777')}
    {/* hai mép vỏ noãn chừa lỗ noãn ở đỉnh cho ống phấn chui vào */}
    <Blob p={[-.3, 1.3, .42]} s={[.24, .34, .2]} seed={123} c1="#f3c79b" c2="#d97706" rot={[0, 0, .4]} rough={.55} taper={.35} />
    <Blob p={[.3, 1.3, .42]} s={[.24, .34, .2]} seed={124} c1="#f3c79b" c2="#d97706" rot={[0, 0, -.4]} rough={.55} taper={.35} />
    {/* tế bào trứng + nhân, hai tế bào kèm bên cạnh */}
    <Blob p={[-.2, .5, .8]} s={[.31, .37, .17]} seed={125} c1="#f9a8d4" c2="#db2777" rough={.42} taper={.18} />
    <Blob p={[-.2, .5, .94]} s={[.145, .145, .08]} seed={126} c1="#be185d" c2="#831843" rough={.45} />
    <Blob p={[.3, .64, .78]} s={[.14, .21, .1]} seed={127} c1="#fbcfe8" c2="#f472b6" rot={[0, 0, -.3]} rough={.5} />
    <Blob p={[.34, .28, .78]} s={[.14, .21, .1]} seed={128} c1="#fbcfe8" c2="#f472b6" rot={[0, 0, .25]} rough={.5} />
    {/* hai nhân cực ở giữa túi phôi */}
    <Blob p={[-.16, -.1, .82]} s={[.18, .18, .11]} seed={129} c1="#a78bfa" c2="#6d28d9" rough={.42} />
    <Blob p={[.17, -.26, .82]} s={[.18, .18, .11]} seed={130} c1="#a78bfa" c2="#6d28d9" rough={.42} />
    {/* ba tế bào đối cực ở đáy túi phôi */}
    {[-.32, 0, .32].map((x, i) => (
      <Blob key={i} p={[x, -.66 - (i === 1 ? .08 : 0), .76]} s={[.13, .16, .09]} seed={131 + i} c1="#e9d5ff" c2="#c084fc" rough={.5} />
    ))}
  </group>
);
/** Một tinh tử (giao tử đực) của thực vật có hoa */
export const Sperm25: React.FC<{ p: V3; rot?: V3; s?: number }> = ({ p, rot, s = 1 }) => (
  <group position={p} rotation={rot} scale={s}>
    <Blob s={[.1, .22, .09]} seed={140} c1="#c4b5fd" c2="#7c3aed" rough={.4} taper={.3} />
    <Blob p={[0, -.04, .07]} s={[.055, .09, .04]} seed={141} c1="#5b21b6" c2="#4c1d95" rough={.45} />
  </group>
);

/* ---- GĐ4: quả cắt mịn, hạt nảy mầm, sinh sản sinh dưỡng ---- */
export const Fruit25: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <Blob s={[1.0, 1.1, .84]} seed={150} c1="#f87171" c2="#991b1b" rough={.3} amp={.022} />
    <CutFace p={[0, 0, .74]} rx={.82} ry={.92} cIn="#fffbeb" cOut="#fde68a" seed={151} dome={.035} rough={.42} />
    {rim(0, 0, .75, .83, .93, .04, '#b91c1c')}
    <CutFace p={[0, -.02, .82]} rx={.35} ry={.5} cIn="#fef3c7" cOut="#fcd34d" seed={152} dome={.03} rough={.5} />
    {[[-.14, .24], [.15, .2], [-.16, -.12], [.16, -.16], [0, -.36]].map(([x, y], i) => (
      <Blob key={i} p={[x, y, .9]} s={[.105, .17, .06]} seed={153 + i} c1="#92400e" c2="#451a03" rot={[0, 0, x > 0 ? -.3 : .3]} rough={.4} taper={.4} />
    ))}
    <Loft pts={[[0, 1.04, 0], [.1, 1.4, .05], [.3, 1.6, 0]]} r={u => .065 - u * .03} c1="#65a30d" c2="#3f6212" rough={.7} />
    {leaf([.32, 1.52, .08], -1.2, 1.15, .55, 160)}
  </group>
);
export const SeedSprout25: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <Blob p={[-.26, 0, -.02]} s={[.4, .56, .3]} seed={165} c1="#b45309" c2="#78350f" rot={[0, 0, .42]} rough={.5} taper={.3} />
    <Blob p={[.26, 0, -.02]} s={[.4, .56, .3]} seed={166} c1="#d97706" c2="#92400e" rot={[0, 0, -.42]} rough={.5} taper={.3} />
    <Blob p={[-.15, .04, .2]} s={[.28, .43, .19]} seed={167} c1="#fef3c7" c2="#fcd34d" rot={[0, 0, .3]} rough={.5} taper={.25} />
    <Blob p={[.15, .04, .2]} s={[.28, .43, .19]} seed={168} c1="#fff7ed" c2="#fde68a" rot={[0, 0, -.3]} rough={.5} taper={.25} />
    <Loft pts={[[0, -.38, .18], [.06, -.88, .24], [-.04, -1.3, .24]]} r={u => .055 - u * .032} c1="#fef9c3" c2="#fde68a" rough={.55} />
    <PollenGrains25 p={[0, -1.05, .3]} n={18} spread={[.22, .3, .06]} r={.026} seed={169} c1="#fef9c3" c2="#fde68a" />
    <Loft pts={[[0, .34, .18], [.02, .88, .22]]} r={u => .05 - u * .018} c1="#86efac" c2="#22c55e" rough={.5} />
    {leaf([0, .86, .22], .85, .78, .4, 170)}
    {leaf([0, .86, .22], -.85, .78, .4, 171)}
  </group>
);
const rosette = (cx: number, cy: number, len: number, seed: number, n = 6) => (
  <group>
    {Array.from({ length: n }, (_, k) => {
      const a = -.15 + k / (n - 1) * (Math.PI + .3);
      return leaf([cx, cy, -.05 + (k % 2) * .1], Math.PI / 2 - a, len * (.85 + (k % 3) * .12), len * .52, seed + k);
    })}
  </group>
);
/** Dâu tây: cây mẹ — thân bò — cây con bén rễ */
export const Runner25: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <Blob p={[0, -1.28, -.15]} s={[2.05, .45, .8]} seed={175} c1="#5b3a1e" c2="#2e2013" rough={.95} amp={.09} />
    <PollenGrains25 p={[0, -1.02, .35]} n={50} spread={[1.8, .14, .4]} r={.05} seed={176} c1="#8a5a33" c2="#4a3520" />
    {rosette(-1.4, -.78, 1.15, 180, 7)}
    <Loft pts={[[-1.35, -.72, .2], [-1.15, -.1, .35], [-.95, .32, .4]]} r={() => .032} c1="#65a30d" c2="#3f6212" />
    {[0, 1, 2, 3, 4].map(k => petal([-.95, .38, .42], k / 5 * Math.PI * 2, .34, .2, 190 + k, true))}
    <Blob p={[-.95, .38, .52]} s={[.1, .1, .07]} seed={196} c1="#fbbf24" c2="#d97706" rough={.65} amp={.09} />
    <Blob p={[-1.95, -.55, .45]} s={[.3, .44, .28]} seed={197} c1="#f87171" c2="#b91c1c" rot={[0, 0, Math.PI]} rough={.38} taper={.45} />
    <PollenGrains25 p={[-1.95, -.55, .72]} n={26} spread={[.2, .32, .05]} r={.032} seed={198} c1="#fef3c7" c2="#fde68a" />
    <Loft pts={[[-1.15, -.85, .3], [-.25, -1.05, .45], [.65, -1.0, .4], [1.42, -.82, .3]]} r={() => .037} c1="#84cc16" c2="#4d7c0f" rough={.55} />
    {rosette(1.55, -.78, .88, 200, 6)}
    {[-.22, 0, .22].map((dx, i) => (
      <Loft key={i} pts={[[1.55, -.85, .25], [1.55 + dx, -1.2, .35], [1.55 + dx * 1.6, -1.5, .4]]} r={u => .026 - u * .014} c1="#fef9c3" c2="#fde68a" />
    ))}
  </group>
);
/** Thân củ khoai tây nảy mầm từ mắt củ */
export const Tuber25: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <Blob s={[.88, .56, .56]} seed={210} c1="#d97706" c2="#92400e" rough={.75} amp={.075} />
    {[[-.5, .18], [-.15, .34], [.3, .26], [.58, -.05], [-.35, -.22], [.12, -.3]].map(([x, y], i) => (
      <Blob key={i} p={[x, y, .5]} s={[.09, .06, .05]} seed={211 + i} c1="#78350f" c2="#451a03" rough={.85} amp={.1} />
    ))}
    {[[-.42, .42, .8], [0, .52, .15], [.45, .4, -.7]].map(([x, y, rz], i) => (
      <group key={i}>
        <Loft pts={[[x, y, .2], [x + rz * -.18, y + .42, .26]]} r={u => .055 - u * .025} c1="#f9a8d4" c2="#65a30d" rough={.55} />
        {leaf([x + rz * -.18, y + .42, .26], rz, .62, .34, 220 + i)}
      </group>
    ))}
  </group>
);
