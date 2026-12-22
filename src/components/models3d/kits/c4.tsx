import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Tube, Flow, Tag } from '../engine';
import { LeafReal, FlowerReal, PlantReal, SoilBlock } from './plant';
import { RealSeed, PotatoTuber } from './nature';

/* Cụm 4 (bai24–29): tế bào/giao tử, hoa cắt dọc, nhân giống, sơ đồ mặt cắt
   SGK (bai27 — không cơ thể trần), hệ cơ quan, dụng cụ nghề. Không tự nặn
   con vật (R5); không khối trứng/capsule/đĩa trơn (R1). Cache cấp module. */
export type V3 = [number, number, number];
const _g = new Map<string, THREE.BufferGeometry>();
const _m = new Map<string, THREE.Material>();
const _t = new Map<string, THREE.Texture>();
const geo = (k: string, f: () => THREE.BufferGeometry) => { const h = _g.get(k); if (h) return h; const g = f(); _g.set(k, g); return g; };
const mat = (k: string, f: () => THREE.Material) => { const h = _m.get(k); if (h) return h; const m = f(); _m.set(k, m); return m; };
const noise = (x: number, y: number, z: number) => Math.sin(x * 1.9 + Math.sin(y * 2.4)) * .5 + Math.sin(y * 3.2 + Math.sin(z * 2.6)) * .3 + Math.sin(z * 4.1 + Math.sin(x * 3.5)) * .2;
const vMat = (k: string, rough = .55, extra: THREE.MeshPhysicalMaterialParameters = {}) =>
  mat(k, () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: rough, sheen: .4, clearcoat: .18, ...extra }));
const sMat = (c: string, rough = .5, extra: THREE.MeshPhysicalMaterialParameters = {}) =>
  mat(`s${c}${rough}${JSON.stringify(extra)}`, () => new THREE.MeshPhysicalMaterial({ color: c, roughness: rough, sheen: .3, ...extra }));

function blobGeo(key: string, s: V3, seed: number, c1: string, c2: string, amp = .06) {
  return geo(key, () => {
    const g = new THREE.IcosahedronGeometry(1, 4);
    const p = g.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(p.count * 3);
    const A = new THREE.Color(c1), B = new THREE.Color(c2), v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).normalize();
      const d = 1 + noise(v.x * 3 + seed, v.y * 3, v.z * 3) * amp + noise(v.x * 9, v.y * 9 + seed, v.z * 9) * amp * .4;
      p.setXYZ(i, v.x * d * s[0], v.y * d * s[1], v.z * d * s[2]);
      const cc = A.clone().lerp(B, .5 + noise(v.x * 5, v.y * 5 + seed, v.z * 5) * .55);
      col.set([cc.r, cc.g, cc.b], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  });
}
const Blob: React.FC<{ p?: V3; s: V3; seed?: number; c1: string; c2: string; rot?: V3; rough?: number; o?: number }> =
  ({ p = [0, 0, 0], s, seed = 3, c1, c2, rot, rough = .5, o }) => (
    <mesh position={p} rotation={rot} geometry={blobGeo(`b${s}${seed}${c1}${c2}`, s, seed, c1, c2)}
      material={vMat(`vm${rough}${o ?? 1}`, rough, o ? { transparent: true, opacity: o } : {})} />
  );

function loftGeo(key: string, pts: V3[], rFn: (u: number) => number, c1: string, c2: string, radial = 14, segs = 36) {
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
        const w = 1 + noise(c.x * 7 + Math.cos(a) * 2, c.y * 7, Math.sin(a) * 2) * .05;
        pos.push(c.x + d.x * r * w, c.y + d.y * r * w, c.z + d.z * r * w);
        const cc = A.clone().lerp(B, .5 + noise(u * 10, Math.cos(a) * 3, Math.sin(a) * 3) * .5);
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
const Loft: React.FC<{ pts: V3[]; r: (u: number) => number; c1: string; c2: string; rough?: number; o?: number }> =
  ({ pts, r, c1, c2, rough = .55, o }) => (
    <mesh geometry={loftGeo(`l${JSON.stringify(pts)}${c1}`, pts, r, c1, c2)}
      material={vMat(`vm${rough}${o ?? 1}`, rough, o ? { transparent: true, opacity: o } : {})} />
  );

/** Hạt nhỏ instanced (bào tử, phấn, hạt giống, trứng cá…) */
export const Granules: React.FC<{ p?: V3; n?: number; spread?: V3; r?: number; c1: string; c2: string; seed?: number }> =
  ({ p = [0, 0, 0], n = 60, spread = [1, .6, .4], r = .05, c1, c2, seed = 7 }) => {
    const mats = useMemo(() => {
      let s = seed * 7919 % 2147483647; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
      return Array.from({ length: n }, () => {
        const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 3, rnd() * 3, 0));
        const sc = r * (.7 + rnd() * .7);
        m.compose(new THREE.Vector3((rnd() - .5) * 2 * spread[0], (rnd() - .5) * 2 * spread[1], (rnd() - .5) * 2 * spread[2]), q, new THREE.Vector3(sc, sc * .82, sc));
        return m;
      });
    }, [n, spread, r, seed]);
    return (
      <instancedMesh args={[undefined, undefined, n]} position={p}
        ref={(im: THREE.InstancedMesh | null) => { if (im) { mats.forEach((m, i) => im.setMatrixAt(i, m)); im.instanceMatrix.needsUpdate = true; } }}
        geometry={blobGeo(`gr${c1}${c2}`, [1, 1, 1], seed, c1, c2, .12)} material={vMat('vm.6', .6)} />
    );
  };

/** Tế bào cắt mở: màng gồ ghề trong mờ, nhân, bào quan hạt */
export const CellCut: React.FC<{ p?: V3; s?: number; c1?: string; c2?: string; nuc?: string; seed?: number }> =
  ({ p = [0, 0, 0], s = 1, c1 = '#f6c9d4', c2 = '#e58aa5', nuc = '#7c3aed', seed = 11 }) => (
    <group position={p} scale={s}>
      <Blob s={[1.05, .88, .72]} seed={seed} c1={c1} c2={c2} o={.55} rough={.35} />
      <Blob p={[-.18, .08, .28]} s={[.42, .38, .3]} seed={seed + 1} c1={nuc} c2="#a78bfa" rough={.45} />
      <Tube pts={[[-.42, .3, .52], [-.15, .42, .55], [.08, .28, .52]]} r={.035} c="#fbbf24" seg={24} />
      <Granules p={[.35, -.25, .35]} n={36} spread={[.5, .4, .2]} r={.055} c1="#f59e0b" c2="#fde68a" seed={seed + 2} />
      <Granules p={[-.45, -.4, .3]} n={24} spread={[.4, .3, .18]} r={.045} c1="#38bdf8" c2="#bae6fd" seed={seed + 3} />
    </group>
  );

export const SpermReal: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    <Blob s={[.34, .2, .18]} seed={21} c1="#93c5fd" c2="#3b82f6" rough={.35} />
    <Blob p={[-.05, 0, .1]} s={[.2, .13, .1]} seed={22} c1="#1d4ed8" c2="#60a5fa" />
    <Loft pts={[[.3, 0, 0], [.62, .05, 0], [.95, -.08, .05], [1.35, .12, 0], [1.75, -.05, .05]]}
      r={u => .075 * (1 - u * .75)} c1="#60a5fa" c2="#bfdbfe" rough={.4} />
    <Granules p={[.48, 0, .05]} n={10} spread={[.12, .08, .06]} r={.04} c1="#f59e0b" c2="#fde68a" seed={23} />
  </group>
);
export const OvumReal: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <Blob s={[.78, .74, .66]} seed={31} c1="#fde68a" c2="#f59e0b" o={.8} rough={.35} />
    <Blob p={[0, 0, .3]} s={[.34, .32, .24]} seed={32} c1="#db2777" c2="#f9a8d4" />
    <Granules n={90} spread={[.95, .9, .55]} r={.06} c1="#fbcfe8" c2="#f472b6" seed={33} />
  </group>
);

/** Hoa cắt dọc: cánh thật + nhị + nhụy + bầu cắt thấy noãn */
export const FlowerCutReal: React.FC<{ p?: V3; s?: number; petalC?: string }> = ({ p = [0, 0, 0], s = 1, petalC = '#f9a8d4' }) => (
  <group position={p} scale={s}>
    <FlowerReal p={[0, -.4, -.25]} s={1.25} petalC={petalC} />
    {[-.55, -.3, .3, .55].map((x, i) => (
      <group key={i}>
        <Loft pts={[[x * .4, .35, .15], [x, .95, .2], [x * 1.15, 1.35, .22]]} r={u => .035 - u * .012} c1="#fde68a" c2="#f59e0b" />
        <Blob p={[x * 1.15, 1.45, .22]} s={[.13, .09, .09]} seed={40 + i} c1="#f59e0b" c2="#fbbf24" rough={.7} />
      </group>
    ))}
    <Loft pts={[[0, .1, .3], [.03, .8, .34], [0, 1.5, .36]]} r={u => .07 - u * .025} c1="#86efac" c2="#22c55e" />
    <Blob p={[0, 1.62, .36]} s={[.16, .1, .12]} seed={45} c1="#fde68a" c2="#84cc16" rough={.6} />
    <Blob p={[0, -.05, .32]} s={[.42, .55, .34]} seed={46} c1="#bbf7d0" c2="#4ade80" o={.75} rough={.4} />
    {[[-.16, .12], [.16, .12], [-.16, -.28], [.16, -.28]].map(([x, y], i) => (
      <Blob key={i} p={[x, y, .55]} s={[.13, .17, .08]} seed={47 + i} c1="#fef3c7" c2="#f59e0b" />
    ))}
  </group>
);
export const FruitCutReal: React.FC<{ p?: V3; s?: number; c1?: string; c2?: string }> =
  ({ p = [0, 0, 0], s = 1, c1 = '#ef4444', c2 = '#b91c1c' }) => (
    <group position={p} scale={s}>
      <Blob s={[.85, .95, .7]} seed={51} c1={c1} c2={c2} rough={.28} />
      <Blob p={[0, 0, .45]} s={[.62, .74, .3]} seed={52} c1="#fef3c7" c2="#fde68a" rough={.5} />
      <Granules p={[0, 0, .68]} n={26} spread={[.34, .5, .06]} r={.07} c1="#92400e" c2="#d97706" seed={53} />
      <Loft pts={[[0, .9, 0], [.08, 1.25, .05], [.25, 1.45, 0]]} r={u => .06 - u * .03} c1="#65a30d" c2="#3f6212" />
      <LeafReal p={[.45, 1.35, .1]} s={.55} />
    </group>
  );
export const StrawberryRunner: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <SoilBlock p={[0, -1.15, 0]} s={.62} />
    <PlantReal p={[-1.7, -.55, 0]} s={.62} soil={false} leaves={6} seed={61} />
    <Tube pts={[[-1.5, -.15, .25], [-.5, -.55, .45], [.6, -.6, .4], [1.55, -.35, .25]]} r={.035} c="#65a30d" seg={40} />
    <PlantReal p={[1.75, -.75, .2]} s={.42} soil={false} leaves={5} seed={62} />
    <FruitCutReal p={[-1.15, -.55, .65]} s={.34} />
  </group>
);

/** Giâm / chiết / ghép */
export const CuttingReal: React.FC<{ p?: V3; s?: number; roots?: number }> = ({ p = [0, 0, 0], s = 1, roots = 1 }) => (
  <group position={p} scale={s}>
    <SoilBlock p={[0, -1.25, 0]} s={.55} />
    <Loft pts={[[0, -1.05, 0], [.04, -.2, .05], [0, .75, .1]]} r={u => .09 - u * .035} c1="#8a5a33" c2="#5b3a1e" rough={.85} />
    <LeafReal p={[-.55, .55, .15]} s={.6} rot={[0, 0, .5]} />
    <LeafReal p={[.55, .9, .15]} s={.66} rot={[0, 0, -.45]} />
    {roots > 0 && [-.35, -.15, .1, .32].map((x, i) => (
      <Tube key={i} pts={[[0, -.95, .1], [x, -1.35, .25], [x * 1.5, -1.7, .3]]} r={.022} c="#fde68a" seg={20} />
    ))}
  </group>
);
export const AirLayerReal: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <Loft pts={[[-1.5, -1.2, 0], [-.6, -.35, .05], [.2, .45, .1], [1.1, 1.25, .05]]} r={u => .13 - u * .06} c1="#8a5a33" c2="#5b3a1e" rough={.85} />
    <LeafReal p={[1.35, 1.45, .15]} s={.62} rot={[0, 0, -.5]} />
    <LeafReal p={[.75, 1.15, .2]} s={.5} rot={[0, 0, .45]} />
    <Blob p={[-.05, .18, .18]} s={[.48, .42, .4]} seed={71} c1="#4a3520" c2="#2e2013" rough={.95} />
    <Blob p={[-.05, .18, .3]} s={[.54, .48, .42]} seed={72} c1="#dbeafe" c2="#93c5fd" o={.28} rough={.2} />
    <Tube pts={[[-.45, -.18, .45], [0, -.3, .55], [.4, -.15, .45]]} r={.03} c="#dc2626" seg={24} />
    <Granules p={[-.05, -.35, .3]} n={22} spread={[.3, .22, .15]} r={.035} c1="#fde68a" c2="#f59e0b" seed={73} />
  </group>
);
export const GraftReal: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <SoilBlock p={[0, -1.35, 0]} s={.5} />
    <Loft pts={[[0, -1.15, 0], [.02, -.45, .03], [0, .05, .05]]} r={u => .14 - u * .03} c1="#7c4a24" c2="#4c2c12" rough={.9} />
    <Loft pts={[[.03, .02, .06], [.1, .65, .1], [.05, 1.2, .12]]} r={u => .085 - u * .04} c1="#a06a35" c2="#6b4423" rough={.85} />
    {[.02, .2, .38].map((y, i) => (
      <Tube key={i} pts={[[-.16, y, .18], [0, y + .05, .24], [.18, y, .18], [.1, y - .06, .02], [-.12, y - .05, .03]]} r={.045} c="#facc15" seg={36} closed />
    ))}
    <LeafReal p={[.55, 1.05, .2]} s={.58} rot={[0, 0, -.5]} />
    <LeafReal p={[-.45, 1.3, .15]} s={.5} rot={[0, 0, .55]} />
  </group>
);
export const BrushReal: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    <Loft pts={[[0, -1, 0], [.02, -.2, 0], [0, .45, 0]]} r={u => .055 - u * .015} c1="#b45309" c2="#92400e" rough={.7} />
    <Loft pts={[[0, .45, 0], [0, .68, 0]]} r={() => .075} c1="#cbd5e1" c2="#64748b" rough={.3} />
    <Granules p={[0, .88, 0]} n={70} spread={[.09, .18, .09]} r={.035} c1="#fde68a" c2="#f59e0b" seed={81} />
  </group>
);
export const BagReal: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <Blob s={[.85, 1.05, .7]} seed={83} c1="#fef9c3" c2="#fde68a" o={.32} rough={.35} />
    <Tube pts={[[-.3, -1.05, .2], [0, -1.2, .3], [.3, -1.05, .2]]} r={.035} c="#dc2626" seg={24} />
    <Tag p={[.75, -.55, .55]} tone="emerald">THẺ GHI</Tag>
  </group>
);

/* ---- Sơ đồ mặt cắt kiểu SGK vẽ trên tấm bảng (bai27, chu kì, hệ cơ quan) ---- */
function diagramTex(kind: string) {
  const hit = _t.get(kind); if (hit) return hit;
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = 800;
  const c = cv.getContext('2d')!;
  c.fillStyle = '#fffdf5'; c.fillRect(0, 0, 640, 800);
  c.strokeStyle = '#334155'; c.lineWidth = 5; c.lineCap = 'round';
  const line = (pts: [number, number][], col = '#334155', w = 5) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
  const ell = (x: number, y: number, rx: number, ry: number, fill: string, col = '#334155') => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = fill; c.fill(); c.strokeStyle = col; c.lineWidth = 4; c.stroke(); };
  const txt = (t: string, x: number, y: number, col = '#0f172a', size = 30) => { c.fillStyle = col; c.font = `700 ${size}px sans-serif`; c.textAlign = 'center'; c.fillText(t, x, y); };
  if (kind === 'male') {
    txt('MẶT CẮT DỌC — NAM', 320, 60);
    ell(210, 640, 85, 115, '#fda4af'); ell(430, 640, 85, 115, '#fda4af');
    for (let i = 0; i < 5; i++) { line([[175 + i * 18, 560], [165 + i * 20, 640], [180 + i * 18, 720]], '#be123c', 4); line([[395 + i * 18, 560], [385 + i * 20, 640], [400 + i * 18, 720]], '#be123c', 4); }
    line([[210, 525], [235, 380], [300, 300], [320, 210]], '#2563eb', 9);
    line([[430, 525], [405, 380], [345, 300], [325, 210]], '#2563eb', 9);
    ell(322, 285, 62, 48, '#fde68a'); line([[322, 210], [322, 110]], '#2563eb', 10);
    txt('tinh hoàn', 210, 790, '#be123c', 28); txt('ống dẫn tinh', 470, 360, '#2563eb', 28); txt('tuyến tiền liệt', 322, 365, '#92400e', 26);
  } else if (kind === 'female') {
    txt('MẶT CẮT — NỮ', 320, 60);
    ell(320, 430, 105, 135, '#fbcfe8');
    ell(320, 430, 48, 78, '#fff1f2');
    line([[250, 350], [150, 300], [95, 340]], '#db2777', 10); line([[390, 350], [490, 300], [545, 340]], '#db2777', 10);
    ell(105, 395, 62, 48, '#fda4af'); ell(535, 395, 62, 48, '#fda4af');
    [[85, 380], [120, 405], [100, 425], [515, 380], [550, 405], [530, 425]].forEach(([x, y]) => ell(x, y, 14, 14, '#fef3c7', '#d97706'));
    line([[320, 565], [320, 720]], '#db2777', 16);
    txt('buồng trứng', 105, 485, '#be123c', 28); txt('tử cung', 320, 445, '#9d174d', 30); txt('ống dẫn trứng', 480, 255, '#db2777', 26);
  } else if (kind === 'cycle') {
    txt('CHU KÌ: FSH · LH · ESTROGEN', 320, 60, '#0f172a', 32);
    line([[80, 680], [80, 140], [80, 680], [580, 680]], '#334155', 4);
    const curve = (col: string, fn: (x: number) => number) => { c.strokeStyle = col; c.lineWidth = 7; c.beginPath(); for (let x = 0; x <= 480; x += 8) { const y = fn(x / 480); x ? c.lineTo(90 + x, y) : c.moveTo(90 + x, y); } c.stroke(); };
    curve('#2563eb', u => 560 - Math.exp(-((u - .5) ** 2) / .004) * 330 - u * 40);
    curve('#db2777', u => 600 - Math.sin(u * Math.PI) * 190 - Math.exp(-((u - .48) ** 2) / .01) * 90);
    curve('#d97706', u => 640 - Math.max(0, Math.sin((u - .45) * Math.PI * 1.4)) * 300);
    txt('LH', 345, 190, '#2563eb'); txt('estrogen', 210, 350, '#db2777'); txt('progesterone', 455, 330, '#d97706');
    txt('rụng trứng', 330, 735, '#0f766e'); line([[330, 690], [330, 240]], '#0f766e', 3);
  } else if (kind === 'placenta') {
    txt('NHAU THAI — MẶT CẮT', 320, 60);
    ell(320, 420, 215, 250, '#fbcfe8');
    ell(320, 450, 130, 165, '#fff7ed');
    ell(320, 450, 72, 105, '#fda4af');
    ell(300, 385, 42, 42, '#fecdd3');
    line([[320, 520], [250, 300], [205, 235]], '#dc2626', 9);
    ell(185, 215, 105, 52, '#b91c1c');
    for (let i = 0; i < 7; i++) line([[110 + i * 25, 195], [120 + i * 22, 245]], '#fca5a5', 5);
    txt('phôi', 320, 465, '#9d174d'); txt('dây rốn', 180, 360, '#dc2626', 28); txt('nhau thai', 185, 150, '#b91c1c', 28);
  } else if (kind === 'egg') {
    txt('TRỨNG — MẶT CẮT', 320, 60);
    ell(320, 430, 205, 270, '#fff7ed');
    ell(320, 470, 135, 160, '#fbbf24', '#d97706');
    ell(320, 330, 58, 58, '#fda4af');
    line([[320, 390], [320, 455]], '#be123c', 6);
    ell(320, 700, 150, 42, '#e0f2fe', '#0284c7');
    txt('phôi', 320, 340, '#9d174d'); txt('lòng đỏ', 320, 560, '#92400e'); txt('khoang khí', 320, 715, '#0369a1', 28);
  } else {
    txt('HỆ CƠ QUAN LIÊN HỆ', 320, 60, '#0f172a', 34);
    const nodes: [string, number, number, string][] = [['tiêu hoá', 320, 180, '#f59e0b'], ['hô hấp', 130, 360, '#38bdf8'], ['tuần hoàn', 320, 420, '#ef4444'], ['bài tiết', 510, 360, '#a78bfa'], ['thần kinh', 320, 640, '#22c55e']];
    nodes.forEach(([t, x, y, col]) => { if (t !== 'tuần hoàn') line([[320, 420], [x, y]], '#64748b', 5); });
    nodes.forEach(([t, x, y, col]) => { ell(x, y, 92, 58, col + '33', col); txt(t, x, y + 10, '#0f172a', 27); });
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  _t.set(kind, t); return t;
}
export const DiagramSheet: React.FC<{ p?: V3; s?: number; kind: 'male' | 'female' | 'cycle' | 'placenta' | 'egg' | 'systems'; rot?: V3 }> =
  ({ p = [0, 0, 0], s = 1, kind, rot }) => (
    <group position={p} scale={s} rotation={rot}>
      <mesh geometry={geo('sheet', () => new THREE.PlaneGeometry(2.3, 2.9))}
        material={mat(`sheet${kind}`, () => new THREE.MeshPhysicalMaterial({ map: diagramTex(kind), roughness: .65, side: THREE.DoubleSide }))} />
      <Tube pts={[[-1.18, 1.48, -.03], [1.18, 1.48, -.03], [1.18, -1.48, -.03], [-1.18, -1.48, -.03]]} r={.035} c="#8a5a33" seg={8} closed />
    </group>
  );

/** Dụng cụ nghề: kính hiển vi, ống nghiệm, đĩa petri, biểu đồ cột */
export const MicroscopeReal: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}>
    <Blob p={[0, -1.05, 0]} s={[.75, .16, .5]} seed={91} c1="#334155" c2="#0f172a" rough={.35} />
    <Loft pts={[[-.45, -1, -.1], [-.5, -.2, -.12], [-.3, .55, -.05]]} r={u => .13 - u * .04} c1="#475569" c2="#1e293b" rough={.35} />
    <Loft pts={[[-.25, .75, 0], [.05, .25, .08], [.28, -.25, .12]]} r={u => .17 - u * .05} c1="#e2e8f0" c2="#94a3b8" rough={.25} />
    <Blob p={[.32, -.42, .14]} s={[.16, .2, .16]} seed={92} c1="#f59e0b" c2="#b45309" rough={.3} />
    <Blob p={[.05, -.68, .1]} s={[.62, .07, .45]} seed={93} c1="#1e293b" c2="#334155" rough={.35} />
    <Blob p={[.1, -.6, .22]} s={[.34, .025, .2]} seed={94} c1="#bae6fd" c2="#7dd3fc" o={.6} rough={.15} />
    <Granules p={[.1, -.57, .22]} n={16} spread={[.2, .01, .1]} r={.035} c1="#db2777" c2="#f9a8d4" seed={95} />
    {/* thị kính nghiêng, mâm vật kính xoay 3 ống, núm chỉnh nét, tay cầm cong */}
    <Loft pts={[[-.25, .75, 0], [-.42, 1.08, .02], [-.55, 1.32, .04]]} r={u => .11 - u * .02} c1="#1e293b" c2="#0f172a" rough={.3} />
    <Blob p={[-.58, 1.38, .05]} s={[.14, .07, .14]} seed={96} c1="#0f172a" c2="#334155" rough={.25} />
    <Blob p={[.3, -.3, .14]} s={[.24, .09, .24]} seed={97} c1="#475569" c2="#1e293b" rough={.3} />
    {[[-.12, 0], [.12, .1], [.05, -.14]].map(([dx, dz], i) => (
      <Loft key={i} pts={[[.3 + dx, -.34, .14 + dz], [.3 + dx * .6, -.52, .14 + dz * .6]]} r={u => .055 - u * .02} c1="#cbd5e1" c2="#64748b" rough={.25} />
    ))}
    {[-.22, .22].map((dz, i) => <Blob key={i} p={[-.48, -.05, dz]} s={[.09, .16, .16]} seed={98 + i} c1="#1e293b" c2="#475569" rough={.4} />)}
  </group>
);
export const PetriReal: React.FC<{ p?: V3; s?: number; c1?: string }> = ({ p = [0, 0, 0], s = 1, c1 = '#fde68a' }) => (
  <group position={p} scale={s}>
    <Blob s={[.85, .14, .85]} seed={97} c1="#e0f2fe" c2="#bae6fd" o={.45} rough={.15} />
    <Blob p={[0, .06, 0]} s={[.74, .09, .74]} seed={98} c1={c1} c2="#f59e0b" rough={.55} />
    <Granules p={[0, .16, 0]} n={42} spread={[.55, .02, .55]} r={.06} c1="#fef3c7" c2="#fbbf24" seed={99} />
  </group>
);
export const BarChartReal: React.FC<{ p?: V3; s?: number; vals?: number[] }> = ({ p = [0, 0, 0], s = 1, vals = [.45, .8, .62, .95] }) => (
  <group position={p} scale={s}>
    <Blob p={[0, 0, -.08]} s={[1.35, 1.05, .06]} seed={101} c1="#fffdf5" c2="#f1f5f9" rough={.8} />
    {vals.map((v, i) => (
      <Blob key={i} p={[-.85 + i * .55, -0.85 + v * .85, .05]} s={[.19, v * .85, .12]} seed={102 + i}
        c1={['#38bdf8', '#22c55e', '#f59e0b', '#db2777'][i % 4]} c2="#ffffff" rough={.55} />
    ))}
    <Tube pts={[[-1.15, -.88, .1], [1.15, -.88, .1]]} r={.025} c="#334155" seg={8} />
    <Tube pts={[[-1.15, -.88, .1], [-1.15, .9, .1]]} r={.025} c="#334155" seg={8} />
  </group>
);
export const DnaHelix: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => {
  const a: V3[] = [], b: V3[] = [];
  for (let i = 0; i <= 40; i++) { const u = i / 40, t = u * Math.PI * 5; a.push([Math.cos(t) * .42, -1.3 + u * 2.6, Math.sin(t) * .42]); b.push([Math.cos(t + Math.PI) * .42, -1.3 + u * 2.6, Math.sin(t + Math.PI) * .42]); }
  return (
    <group position={p} scale={s}>
      <Tube pts={a} r={.055} c="#2563eb" seg={90} />
      <Tube pts={b} r={.055} c="#db2777" seg={90} />
      {Array.from({ length: 11 }, (_, i) => i * 4).map(i => (
        <Tube key={i} pts={[a[i], b[i]]} r={.035} c={i % 8 ? '#f59e0b' : '#22c55e'} seg={6} />
      ))}
    </group>
  );
};
export { RealSeed, PotatoTuber, Flow };
