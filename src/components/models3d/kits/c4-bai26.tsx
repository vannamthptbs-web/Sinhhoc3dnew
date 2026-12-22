import React, { useMemo } from 'react';
import * as THREE from 'three';
import { LeafReal } from './plant';

/* Kit riêng Bài 26 (thực hành nhân giống + thụ phấn).
   Mọi vật dựng bằng loft gồ ghề/màu đỉnh, mặt parametric, hộp cắt mặt,
   canvas texture — không khối trứng/capsule/trụ/torus/đĩa trơn.
   Đất cắt mở kiểu mặt cắt: rễ nằm trên mặt cắt, nhìn thấy trực tiếp. */
export type V3 = [number, number, number];
const _g = new Map<string, THREE.BufferGeometry>();
const _m = new Map<string, THREE.Material>();
const _t = new Map<string, THREE.Texture>();
const geo = (k: string, f: () => THREE.BufferGeometry) => { const h = _g.get(k); if (h) return h; const g = f(); _g.set(k, g); return g; };
const mat = (k: string, f: () => THREE.Material) => { const h = _m.get(k); if (h) return h; const m = f(); _m.set(k, m); return m; };
const seeded = (seed: number) => { let s = (seed * 7919) % 2147483647 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const noise = (x: number, y: number, z: number) =>
  Math.sin(x * 2.3 + Math.sin(y * 2.9)) * .45 + Math.sin(y * 3.7 + Math.sin(z * 2.4)) * .32 + Math.sin(z * 4.6 + Math.sin(x * 3.1)) * .23;
const phys = (o: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(o);
const vMat = (rough = .6, extra: THREE.MeshPhysicalMaterialParameters = {}) =>
  mat(`v${rough}${JSON.stringify(extra)}`, () => phys({ vertexColors: true, roughness: rough, sheen: .35, clearcoat: .12, ...extra }));
const sMat = (c: string, rough = .55, extra: THREE.MeshPhysicalMaterialParameters = {}) =>
  mat(`s${c}${rough}${JSON.stringify(extra)}`, () => phys({ color: c, roughness: rough, sheen: .25, ...extra }));

function canvasTex(k: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const hit = _t.get(k); if (hit) return hit;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  _t.set(k, t); return t;
}

/* ---------- loft: ống cong tiết diện thay đổi, gồ ghề, màu đỉnh ---------- */
interface LoftOpts {
  flat?: number; radial?: number; segs?: number; wrinkle?: number; cap?: boolean;
  colorAt?: (u: number, a: number) => [number, number, number];
}
function loftGeo(k: string, pts: V3[], rFn: (u: number) => number, c1: string, c2: string, o: LoftOpts = {}) {
  return geo(k, () => {
    const radial = o.radial ?? 16, segs = o.segs ?? 44, flat = o.flat ?? 1;
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
    const fr = curve.computeFrenetFrames(segs, false);
    const pos: number[] = [], col: number[] = [], idx: number[] = [];
    const A = new THREE.Color(c1), B = new THREE.Color(c2);
    for (let i = 0; i <= segs; i++) {
      const u = i / segs, c = curve.getPointAt(u), r = Math.max(.004, rFn(u));
      const N = fr.normals[Math.min(i, segs)], Bv = fr.binormals[Math.min(i, segs)];
      for (let j = 0; j <= radial; j++) {
        const a = (j / radial) * Math.PI * 2;
        const w = 1 + noise(c.x * 6 + Math.cos(a) * 2.2, c.y * 6, Math.sin(a) * 2.2) * .045
          + (o.wrinkle ? Math.sin(a * 9 + u * 26) * o.wrinkle : 0);
        const d = N.clone().multiplyScalar(Math.cos(a) * r * w).addScaledVector(Bv, Math.sin(a) * r * flat * w);
        pos.push(c.x + d.x, c.y + d.y, c.z + d.z);
        if (o.colorAt) { const cc = o.colorAt(u, a); col.push(cc[0], cc[1], cc[2]); }
        else {
          const cc = A.clone().lerp(B, .5 + noise(u * 11, Math.cos(a) * 3, Math.sin(a) * 3) * .5);
          col.push(cc.r, cc.g, cc.b);
        }
      }
    }
    for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j, b = a + radial + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    if (o.cap) {
      const c0 = curve.getPointAt(0), c1p = curve.getPointAt(1);
      const i0 = pos.length / 3; pos.push(c0.x, c0.y, c0.z); col.push(A.r, A.g, A.b);
      const i1 = pos.length / 3; pos.push(c1p.x, c1p.y, c1p.z); col.push(B.r, B.g, B.b);
      const last = segs * (radial + 1);
      for (let j = 0; j < radial; j++) { idx.push(i0, j + 1, j); idx.push(i1, last + j, last + j + 1); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  });
}
const L: React.FC<{
  k: string; pts: V3[]; r: (u: number) => number; c1: string; c2: string;
  rough?: number; opacity?: number; p?: V3; rot?: V3; s?: number;
} & LoftOpts> = ({ k, pts, r, c1, c2, rough = .6, opacity, p, rot, s, ...o }) => (
  <mesh position={p} rotation={rot} scale={s} geometry={loftGeo(k, pts, r, c1, c2, o)}
    material={vMat(rough, opacity !== undefined ? { transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false } : {})} />
);

/* Hộp gồ ghề màu đỉnh (đất, bảng, thẻ) */
function boxGeo(k: string, w: number, h: number, d: number, c1: string, c2: string, jitter = .02) {
  return geo(k, () => {
    const g = new THREE.BoxGeometry(w, h, d, Math.max(4, Math.round(w * 7)), Math.max(4, Math.round(h * 7)), 3);
    const p = g.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(p.count * 3);
    const A = new THREE.Color(c1), B = new THREE.Color(c2);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const n = noise(x * 4.5, y * 4.5, z * 4.5);
      p.setXYZ(i, x + n * jitter * .5, y + noise(y * 5, z * 5, x * 5) * jitter * .5, z + (Math.abs(z) > d * .49 ? n * jitter : 0));
      const cc = A.clone().lerp(B, .5 + n * .5);
      col.set([cc.r, cc.g, cc.b], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  });
}
const Box: React.FC<{ k: string; p?: V3; s: V3; c1: string; c2: string; rough?: number; rot?: V3; jitter?: number }> =
  ({ k, p = [0, 0, 0], s, c1, c2, rough = .8, rot, jitter }) => (
    <mesh position={p} rotation={rot} geometry={boxGeo(k, s[0], s[1], s[2], c1, c2, jitter)} material={vMat(rough)} />
  );

/* Mặt cắt tròn tự dựng (quạt tam giác + uv) cho đầu cành cắt */
function discGeo(k: string, r: number, squash = 1) {
  return geo(k, () => {
    const pos: number[] = [0, 0, 0], uv: number[] = [.5, .5], idx: number[] = [];
    const N = 36;
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2, rr = r * (1 + noise(Math.cos(a) * 3, Math.sin(a) * 3, 1) * .05);
      pos.push(Math.cos(a) * rr, Math.sin(a) * rr * squash, 0);
      uv.push(.5 + Math.cos(a) * .5, .5 + Math.sin(a) * .5);
    }
    for (let i = 1; i <= N; i++) idx.push(0, i, i + 1);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  });
}
const cutTex = () => canvasTex('b26-cutface', 256, 256, (c, w, h) => {
  const rnd = seeded(41);
  c.fillStyle = '#e8cf9f'; c.fillRect(0, 0, w, h);
  for (let r = 118; r > 8; r -= 11) {
    c.strokeStyle = r > 104 ? '#6b4423' : 'rgba(146,104,58,.65)';
    c.lineWidth = r > 104 ? 13 : 3;
    c.beginPath(); c.ellipse(128, 128, r, r * .96, .3, 0, 7); c.stroke();
  }
  for (let i = 0; i < 500; i++) {
    c.fillStyle = rnd() > .5 ? 'rgba(120,82,42,.4)' : 'rgba(255,240,200,.5)';
    c.beginPath(); c.arc(rnd() * w, rnd() * h, 1 + rnd() * 2, 0, 7); c.fill();
  }
});
const CutFace: React.FC<{ p: V3; r: number; rot?: V3 }> = ({ p, r, rot }) => (
  <mesh position={p} rotation={rot} geometry={discGeo(`disc${r}`, r)}
    material={mat('cutface', () => phys({ map: cutTex(), roughness: .8, side: THREE.DoubleSide }))} />
);

/* Hạt nhỏ bất định hình (đất, phấn) — instanced bát diện lệch */
const Granules: React.FC<{ p?: V3; n?: number; spread: V3; r?: number; c1: string; c2: string; seed?: number }> =
  ({ p = [0, 0, 0], n = 60, spread, r = .045, c1, c2, seed = 7 }) => {
    const mats = useMemo(() => {
      const rnd = seeded(seed);
      return Array.from({ length: n }, () => {
        const m = new THREE.Matrix4();
        const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 3, rnd() * 3, rnd() * 3));
        const sc = r * (.65 + rnd() * .8);
        m.compose(
          new THREE.Vector3((rnd() - .5) * 2 * spread[0], (rnd() - .5) * 2 * spread[1], (rnd() - .5) * 2 * spread[2]),
          q, new THREE.Vector3(sc, sc * (.7 + rnd() * .5), sc));
        return m;
      });
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [n, spread.join(','), r, seed]);
    const g = geo(`gran${c1}`, () => {
      const gg = new THREE.OctahedronGeometry(1, 1);
      const pp = gg.attributes.position as THREE.BufferAttribute;
      const col = new Float32Array(pp.count * 3);
      const A = new THREE.Color(c1), B = new THREE.Color(c2);
      for (let i = 0; i < pp.count; i++) {
        const v = new THREE.Vector3().fromBufferAttribute(pp, i);
        const d = 1 + noise(v.x * 3 + seed, v.y * 3, v.z * 3) * .22;
        pp.setXYZ(i, v.x * d, v.y * d, v.z * d);
        const cc = A.clone().lerp(B, .5 + noise(v.x * 4, v.y * 4 + seed, v.z * 4) * .5);
        col.set([cc.r, cc.g, cc.b], i * 3);
      }
      gg.setAttribute('color', new THREE.BufferAttribute(col, 3));
      gg.computeVertexNormals();
      return gg;
    });
    return (
      <instancedMesh args={[undefined, undefined, n]} position={p} frustumCulled={false}
        ref={(im: THREE.InstancedMesh | null) => { if (im) { mats.forEach((m, i) => im.setMatrixAt(i, m)); im.instanceMatrix.needsUpdate = true; } }}
        geometry={g} material={vMat(.85)} />
    );
  };

/* ---------- Đất cắt mở: mặt cắt có lớp, hạt, sỏi; rễ nằm trên mặt ---------- */
const soilTex = () => canvasTex('b26-soilface', 768, 512, (c, w, h) => {
  const rnd = seeded(2026);
  const grad = c.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#4c3420'); grad.addColorStop(.35, '#5f422a');
  grad.addColorStop(.68, '#7a5a38'); grad.addColorStop(1, '#8f6f45');
  c.fillStyle = grad; c.fillRect(0, 0, w, h);
  for (const fy of [.33, .66]) {
    c.strokeStyle = 'rgba(38,24,12,.55)'; c.lineWidth = 5; c.beginPath();
    for (let x = 0; x <= w; x += 14) {
      const y = fy * h + Math.sin(x * .02 + fy * 9) * 8 + (rnd() - .5) * 6;
      x === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
    }
    c.stroke();
  }
  for (let i = 0; i < 260; i++) { // loang ẩm
    const x = rnd() * w, y = rnd() * h, r = 12 + rnd() * 60;
    const rg = c.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, rnd() > .45 ? 'rgba(28,17,9,.26)' : 'rgba(196,156,104,.2)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = rg; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
  for (let i = 0; i < 5200; i++) { // hạt đất
    const t = rnd();
    c.fillStyle = t > .78 ? 'rgba(214,188,146,.85)' : t > .42 ? 'rgba(32,20,11,.8)' : 'rgba(126,96,62,.85)';
    c.beginPath(); c.arc(rnd() * w, rnd() * h, .8 + rnd() * 2.6, 0, 7); c.fill();
  }
  for (let i = 0; i < 46; i++) { // sỏi nhỏ
    const x = rnd() * w, y = rnd() * h, r = 4 + rnd() * 9;
    c.fillStyle = ['#9b8b74', '#7d6a52', '#b3a184'][i % 3];
    c.beginPath(); c.ellipse(x, y, r, r * .72, rnd() * 3, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,244,214,.35)';
    c.beginPath(); c.ellipse(x - r * .3, y - r * .3, r * .45, r * .3, 0, 0, 7); c.fill();
  }
  for (let i = 0; i < 60; i++) { // vệt rễ cũ / khe nứt mảnh
    const x = rnd() * w, y = rnd() * h;
    c.strokeStyle = 'rgba(40,26,14,.4)'; c.lineWidth = 1.6; c.beginPath();
    c.moveTo(x, y); c.quadraticCurveTo(x + (rnd() - .5) * 30, y + 26, x + (rnd() - .5) * 44, y + 52 + rnd() * 30); c.stroke();
  }
});

/** Khối đất mặt cắt: gốc tọa độ ở giữa mặt đất (y=0 là mặt đất), thân/rễ đặt z≈0.5 */
export const SoilProfile: React.FC<{ p?: V3; w?: number; h?: number; seed?: number }> =
  ({ p = [0, 0, 0], w = 3, h = 2, seed = 5 }) => (
    <group position={p}>
      {/* thân khối đất */}
      <mesh position={[0, -h / 2, 0]} geometry={boxGeo(`soilbody${w}${h}`, w, h, .82, '#5a3d24', '#7d5a36', .03)}
        material={vMat(.95)} />
      {/* mặt cắt trước */}
      <mesh position={[0, -h / 2, .425]} geometry={geo(`soilface${w}${h}`, () => new THREE.PlaneGeometry(w - .06, h - .06, 24, 16))}
        material={mat('soilface', () => phys({ map: soilTex(), bumpMap: soilTex(), bumpScale: 1.4, roughness: .96 }))} />
      {/* viền mặt cắt sáng quanh mép */}
      <Box k={`soilrimT${w}`} p={[0, -.035, .44]} s={[w, .07, .05]} c1="#a9744f" c2="#8a5a33" jitter={.008} />
      <Box k={`soilrimB${w}`} p={[0, -h + .035, .44]} s={[w, .07, .05]} c1="#a9744f" c2="#8a5a33" jitter={.008} />
      <Box k={`soilrimL${h}`} p={[-w / 2 + .035, -h / 2, .44]} s={[.07, h, .05]} c1="#a9744f" c2="#8a5a33" jitter={.008} />
      <Box k={`soilrimR${h}`} p={[w / 2 - .035, -h / 2, .44]} s={[.07, h, .05]} c1="#a9744f" c2="#8a5a33" jitter={.008} />
      {/* mặt đất ẩm trên cùng + hạt đất */}
      <Box k={`soiltop${w}`} p={[0, .045, 0]} s={[w, .1, .86]} c1="#3f2a18" c2="#5d4028" jitter={.035} />
      <Granules p={[0, .11, .1]} n={130} spread={[w / 2 - .15, .035, .34]} r={.05} c1="#4c3420" c2="#8a6a44" seed={seed} />
      <Granules p={[0, -h / 2, .47]} n={70} spread={[w / 2 - .2, h / 2 - .15, .015]} r={.038} c1="#6b4a2c" c2="#a97c50" seed={seed + 3} />
    </group>
  );

/* ---------- Rễ bất định phân nhánh + lông hút, mọc từ các đốt thân ---------- */
export const RootCluster: React.FC<{ p?: V3; nodes?: number[]; spread?: number; depth?: number; seed?: number; n?: number }> =
  ({ p = [0, 0, 0], nodes = [-.5, -1.05, -1.45], spread = 1.15, depth = 1.15, seed = 9, n = 11 }) => {
    const { branches, hairs } = useMemo(() => {
      const rnd = seeded(seed);
      const br: { pts: V3[]; r: number }[] = [];
      const hairPts: number[] = [];
      const grow = (from: V3, dir: V3, len: number, r: number, lvl: number) => {
        const pts: V3[] = [from];
        let cur: V3 = [...from] as V3;
        let d: V3 = [...dir] as V3;
        const steps = 4;
        for (let i = 1; i <= steps; i++) {
          d = [d[0] + (rnd() - .5) * .5, d[1] - .16 - rnd() * .14, d[2] + (rnd() - .5) * .16];
          const m = Math.hypot(d[0], d[1], d[2]) || 1;
          cur = [cur[0] + (d[0] / m) * (len / steps), cur[1] + (d[1] / m) * (len / steps), cur[2] + (d[2] / m) * (len / steps) * .4];
          pts.push([...cur] as V3);
          // lông hút quanh đoạn rễ
          for (let q = 0; q < 7; q++) {
            const a = rnd() * Math.PI * 2, hl = .05 + rnd() * .07;
            hairPts.push(cur[0], cur[1], cur[2] + .012,
              cur[0] + Math.cos(a) * hl, cur[1] + Math.sin(a) * hl - .02, cur[2] + .03);
          }
        }
        br.push({ pts, r });
        if (lvl < 2) {
          const kids = lvl === 0 ? 3 : 2;
          for (let i = 0; i < kids; i++) {
            const at = pts[1 + Math.floor(rnd() * 3)];
            grow(at, [dir[0] + (rnd() - .5) * 1.5, dir[1] - rnd() * .5, (rnd() - .5) * .4],
              len * (.42 + rnd() * .25), r * .55, lvl + 1);
          }
        }
      };
      for (let i = 0; i < n; i++) {
        const nodeY = nodes[i % nodes.length];
        const side = i % 2 === 0 ? 1 : -1;
        const ang = .35 + rnd() * .95;
        grow([0, nodeY, 0], [side * Math.sin(ang) * spread, -Math.cos(ang) * .85, (rnd() - .5) * .3],
          depth * (.75 + rnd() * .55), .034 - (i % 3) * .005, 0);
      }
      const hg = new THREE.BufferGeometry();
      hg.setAttribute('position', new THREE.Float32BufferAttribute(hairPts, 3));
      const line = new THREE.LineSegments(hg,
        new THREE.LineBasicMaterial({ color: '#f7ead0', transparent: true, opacity: .6 }));
      return { branches: br, hairs: line };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [nodes.join(','), spread, depth, seed, n]);
    return (
      <group position={p}>
        {branches.map((b, i) => (
          <L key={i} k={`root${seed}-${i}`} pts={b.pts} r={u => b.r * (1 - u * .78) + .004}
            c1="#f3e3c2" c2="#d9b77c" rough={.62} radial={9} segs={30} />
        ))}
        <primitive object={hairs} />
      </group>
    );
  };

/* ---------- Cành giâm: thân bánh tẻ có đốt/mắt ngủ, lá tỉa bớt, chồi mới ---------- */
const barkColor = (base: [number, number, number], dark: [number, number, number]) =>
  (u: number, a: number): [number, number, number] => {
    const stripe = .5 + Math.sin(a * 7 + u * 30) * .28 + noise(u * 16, Math.cos(a) * 3, Math.sin(a) * 3) * .22;
    return [dark[0] + (base[0] - dark[0]) * stripe, dark[1] + (base[1] - dark[1]) * stripe, dark[2] + (base[2] - dark[2]) * stripe];
  };
const BARK = barkColor([.62, .42, .24], [.3, .18, .09]);
const BARK_GREEN = barkColor([.45, .52, .22], [.22, .32, .12]);

/** Thân cành giâm, gốc tọa độ ở mặt đất; phần chôn hiện trên mặt cắt đất (z do nơi đặt quyết định) */
export const CuttingStem: React.FC<{ p?: V3; shoot?: boolean; seed?: number }> =
  ({ p = [0, 0, 0], shoot, seed = 3 }) => (
    <group position={p}>
      {/* thân: phình nhẹ ở các đốt (mắt), thuôn dần lên ngọn */}
      <L k={`cutstem${seed}`} pts={[[0, -1.52, 0], [.03, -.95, .01], [-.02, -.4, 0], [.02, .25, .01], [0, .95, 0], [.05, 1.55, .02]]}
        r={u => .085 - u * .032 + .02 * Math.exp(-((u - .19) ** 2) / .0016) + .02 * Math.exp(-((u - .37) ** 2) / .0016)
          + .017 * Math.exp(-((u - .58) ** 2) / .0016) + .015 * Math.exp(-((u - .8) ** 2) / .0016)}
        c1="#9a6a3a" c2="#5b3a1e" rough={.88} colorAt={BARK} radial={18} segs={72} />
      {/* mặt cắt vát đầu dưới + đầu trên */}
      <CutFace p={[0, -1.53, .01]} r={.082} rot={[.5, 0, .25]} />
      <CutFace p={[.05, 1.56, .03]} r={.052} rot={[-.45, 0, -.2]} />
      {/* mắt ngủ ở đốt trên mặt đất */}
      {[.42, 1.02].map((y, i) => (
        <L key={i} k={`bud${seed}-${i}`} pts={[[.05, y, .05], [.15, y + .1, .09], [.2, y + .22, .1]]}
          r={u => .012 + .042 * Math.sin(Math.PI * Math.min(1, u * 1.15)) ** .8}
          c1="#7a9a3a" c2="#4d6b24" rough={.7} radial={12} segs={24} />
      ))}
      {/* lá đã tỉa bớt: hai lá vừa, cuống rõ */}
      <LeafReal p={[-.04, .78, .06]} rot={[.1, .15, 2.55]} s={.62} len={1.5} wid={.78} variant={seed % 3} droop={.34} petiole={.3} />
      <LeafReal p={[.05, 1.22, .06]} rot={[-.08, -.2, .5]} s={.68} len={1.55} wid={.8} variant={(seed + 1) % 3} droop={.3} petiole={.3} />
      {shoot && (
        <group>
          {/* chồi mới xanh non từ mắt trên cùng */}
          <L k={`shoot${seed}`} pts={[[.06, 1.42, .05], [.22, 1.78, .1], [.34, 2.12, .12]]}
            r={u => .04 * (1 - u * .55)} c1="#8fce58" c2="#4d9b35" rough={.6} radial={12} segs={36} />
          <LeafReal p={[.3, 2.02, .14]} rot={[0, -.25, .85]} s={.42} len={1.35} wid={.7} variant={1} droop={.22} petiole={.22} />
          <LeafReal p={[.24, 1.86, .12]} rot={[.12, .3, 2.3]} s={.38} len={1.3} wid={.66} variant={0} droop={.26} petiole={.2} />
        </group>
      )}
    </group>
  );

/* ---------- Chiết cành: khoanh vỏ lộ gỗ, bầu đất trong nilon trong, rễ trắng ---------- */
/** Trục local dọc +x; khoanh vỏ ở x∈[-.18,.42], bầu đất bọc nilon quanh khoanh.
    Mặt trước bầu mở (đất lùi sau, nilon trong) nên thấy khoanh + rễ trong bầu. */
export const AirLayerUnit: React.FC<{ p?: V3; rot?: V3; s?: number }> = ({ p = [0, 0, 0], rot, s = 1 }) => {
  const branchColor = (u: number, a: number): [number, number, number] => {
    // u theo chiều dài cành x -2.1..2.05: khoanh vỏ x∈[-.18,.42] -> u∈[.463,.607]
    if (u > .463 && u < .607) {
      const scrape = .82 + Math.sin(a * 14 + u * 90) * .1 + noise(u * 60, Math.cos(a) * 4, 0) * .08;
      return [.92 * scrape, .78 * scrape, .55 * scrape]; // gỗ lộ sau khi cạo tầng sinh gỗ
    }
    return BARK(u, a);
  };
  return (
    <group position={p} rotation={rot} scale={s}>
      {/* thân cây mẹ ở đầu trái, cành chiết nối liền */}
      <L k="air-trunk" pts={[[-2.35, -1.15, -.08], [-2.2, -.45, -.04], [-2.08, .02, 0]]}
        r={u => .21 - u * .07} c1="#8a5a33" c2="#4c2c12" rough={.92} colorAt={BARK} radial={18} segs={40} />
      <LeafReal p={[-2.25, -.75, .12]} rot={[.1, .2, 2.7]} s={.55} len={1.45} wid={.74} variant={2} droop={.4} petiole={.28} />
      {/* cành chiết: gờ vỏ hai mép khoanh */}
      <L k="air-branch" pts={[[-2.1, 0, 0], [-1.2, .05, .02], [-.2, .02, .03], [.45, .05, .03], [1.25, .14, .02], [2.05, .3, 0]]}
        r={u => .125 - u * .045
          + .022 * Math.exp(-((u - .458) ** 2) / .0007) + .022 * Math.exp(-((u - .612) ** 2) / .0007)}
        c1="#9a6a3a" c2="#5b3a1e" rough={.88} colorAt={branchColor} radial={20} segs={90} />
      {/* lá phía ngọn cành chiết */}
      <LeafReal p={[1.55, .24, .1]} rot={[-.05, -.25, .55]} s={.66} len={1.55} wid={.8} variant={0} droop={.3} petiole={.3} />
      <LeafReal p={[1.95, .34, .08]} rot={[.1, .15, 1.15]} s={.58} len={1.45} wid={.74} variant={1} droop={.26} petiole={.26} />
      <LeafReal p={[1.15, .16, .12]} rot={[.15, .35, 2.75]} s={.52} len={1.4} wid={.7} variant={2} droop={.42} petiole={.26} />
      {/* bầu đất ẩm: khối đất gồ ghề lùi hẳn về sau mặt cành, khoanh vỏ + rễ lộ rõ phía trước */}
      <L k="air-soil" pts={[[-.72, .02, -.37], [-.25, .05, -.39], [.35, .04, -.39], [.85, .08, -.35]]}
        r={u => .16 + .5 * Math.sin(Math.PI * Math.min(1, .12 + u * .82)) ** .75}
        c1="#4c3420" c2="#7d5a36" rough={.97} flat={.72} radial={24} segs={56} wrinkle={.035} />
      <Granules p={[.08, .02, .1]} n={90} spread={[.62, .42, .05]} r={.05} c1="#4c3420" c2="#96703f" seed={31} />
      {/* rễ trắng mọc từ mép trên khoanh, lan trong bầu */}
      <RootCluster p={[.4, .1, .34]} nodes={[0]} spread={.8} depth={.85} seed={37} n={9} />
      <RootCluster p={[-.05, .02, .36]} nodes={[.05]} spread={.65} depth={.7} seed={43} n={7} />
      {/* nilon trong bọc bầu: vỏ nhăn trong suốt + vệt sáng */}
      <L k="air-plastic" pts={[[-1.02, .0, .02], [-.55, .03, .04], [.1, .05, .05], [.72, .08, .04], [1.08, .12, .02]]}
        r={u => .13 + .58 * Math.sin(Math.PI * Math.min(1, .06 + u * .9)) ** .8}
        c1="#eaf6ff" c2="#bfe3f7" rough={.16} opacity={.3} flat={.88} radial={28} segs={64} wrinkle={.05} />
      {[[-.5, .52, .42], [.15, .66, .45], [.68, .5, .4]].map((q, i) => (
        <L key={i} k={`air-shine${i}`} pts={[[q[0] - .28, q[1] - .18, q[2]], [q[0], q[1], q[2] + .04], [q[0] + .3, q[1] - .12, q[2]]]}
          r={u => .016 * Math.sin(Math.PI * u)} c1="#ffffff" c2="#e0f2fe" rough={.2} opacity={.75} radial={8} segs={24} />
      ))}
      {/* dây buộc chặt hai đầu bầu: vòng xoắn quanh cành */}
      {[-.92, 1.0].map((x0, e) => {
        const pts: V3[] = [];
        for (let i = 0; i <= 40; i++) {
          const t = i / 40, a = t * Math.PI * 7;
          pts.push([x0 + (t - .5) * .17, .03 + Math.cos(a) * .155, .03 + Math.sin(a) * .145]);
        }
        return <L key={e} k={`air-tie${e}`} pts={pts} r={() => .032} c1="#dc2626" c2="#991b1b" rough={.6} radial={9} segs={90} />;
      })}
      {/* đầu nilon túm thừa */}
      <L k="air-flap" pts={[[1.05, .14, .05], [1.28, .34, .12], [1.42, .3, .2]]}
        r={u => .09 * (1 - u * .6)} c1="#eaf6ff" c2="#bfe3f7" rough={.2} opacity={.45} flat={.45} radial={14} segs={30} wrinkle={.08} />
    </group>
  );
};

/* ---------- Ghép cành: gốc ghép chẻ, cành ghép nêm, dây quấn, tầng sinh gỗ ---------- */
/** Gốc tọa độ ở mặt đất của gốc ghép; vết ghép quanh y .55–1.15 */
export const GraftUnit: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <SoilProfile p={[0, -.02, -.28]} w={2.15} h={1.5} seed={17} />
    {/* rễ gốc ghép trên mặt cắt đất */}
    <RootCluster p={[0, -.28, .24]} nodes={[0, -.32]} spread={.72} depth={.8} seed={53} n={8} />
    {/* gốc ghép to, vỏ sần */}
    <L k="graft-stock" pts={[[0, -.55, .22], [.02, -.05, .23], [0, .5, .24], [0, .78, .24]]}
      r={u => .21 - u * .05 + .03 * Math.exp(-((u - .12) ** 2) / .01)}
      c1="#8a5a33" c2="#4c2c12" rough={.92} colorAt={BARK} radial={20} segs={56} />
    {/* hai vai gốc ghép ôm nêm cành ghép (mặt cắt lộ gỗ hai bên) */}
    {[-1, 1].map(side => (
      <group key={side}>
        <L k={`graft-shoulder${side}`} pts={[[side * .13, .62, .24], [side * .15, .92, .25], [side * .14, 1.14, .25]]}
          r={u => .085 - u * .02} c1="#8a5a33" c2="#5b3a1e" rough={.9} colorAt={BARK} flat={.8} radial={16} segs={36} />
        <CutFace p={[side * .14, 1.15, .26]} r={.068} rot={[-.5, 0, side * .15]} />
      </group>
    ))}
    {/* cành ghép: nêm cắm xuống giữa, thân xanh nâu, mắt ngủ + lá */}
    <L k="graft-scion" pts={[[0, .58, .27], [.01, 1.0, .28], [.03, 1.5, .28], [.08, 1.98, .27]]}
      r={u => .045 + .05 * Math.min(1, u * 3.2) - u * .028 + .014 * Math.exp(-((u - .62) ** 2) / .004)}
      c1="#a97c46" c2="#6b7a2e" rough={.8} colorAt={BARK_GREEN} radial={18} segs={64} />
    <CutFace p={[.08, 1.99, .28]} r={.05} rot={[-.45, 0, -.15]} />
    <L k="graft-bud" pts={[[.1, 1.62, .33], [.2, 1.74, .37], [.26, 1.88, .38]]}
      r={u => .01 + .04 * Math.sin(Math.PI * Math.min(1, u * 1.15)) ** .8}
      c1="#8fce58" c2="#4d7c0f" rough={.65} radial={12} segs={24} />
    <LeafReal p={[.06, 1.78, .34]} rot={[-.05, -.2, .6]} s={.6} len={1.5} wid={.76} variant={0} droop={.3} petiole={.28} />
    <LeafReal p={[.02, 1.42, .34]} rot={[.12, .25, 2.6]} s={.52} len={1.42} wid={.72} variant={1} droop={.38} petiole={.26} />
    {/* dây quấn vết ghép: xoắn chặt, chừa khe thấy mặt tiếp xúc phía trên */}
    {(() => {
      const pts: V3[] = [];
      for (let i = 0; i <= 90; i++) {
        const t = i / 90, a = t * Math.PI * 11;
        pts.push([Math.cos(a) * .205, .52 + t * .42, .25 + Math.sin(a) * .19]);
      }
      return <L k="graft-wrap" pts={pts} r={() => .042} c1="#facc15" c2="#d9a406" rough={.55} flat={.72} radial={10} segs={160} />;
    })()}
    {/* đầu dây thừa thắt nút */}
    <L k="graft-knot" pts={[[.2, .56, .42], [.36, .44, .5], [.44, .3, .46]]}
      r={u => .035 * (1 - u * .4)} c1="#facc15" c2="#b45309" rough={.6} radial={9} segs={28} />
  </group>
);

/** Hai vệt tầng sinh gỗ xanh nơi cành ghép áp sát gốc ghép (trên dây quấn) */
export const CambiumMark: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    {[-1, 1].map(side => (
      <L key={side} k={`cambium${side}`} pts={[[side * .075, .94, .37], [side * .08, 1.08, .38], [side * .078, 1.2, .37]]}
        r={u => .02 * (1 - Math.abs(u - .5)) + .008} c1="#a3e635" c2="#65a30d" rough={.5} radial={10} segs={28} />
    ))}
  </group>
);

/* ---------- Hoa lưỡng tính: cánh parametric có gân, nhị, nhụy, bầu ---------- */
function petalGeo(k: string, len: number, wid: number, cup: number, bend: number, cBase: string, cTip: string) {
  return geo(k, () => {
    const NU = 26, NV = 14, pos: number[] = [], col: number[] = [], idx: number[] = [];
    const A = new THREE.Color(cBase), B = new THREE.Color(cTip), vein = new THREE.Color('#be185d');
    for (let i = 0; i <= NU; i++) {
      const u = i / NU;
      const halfW = (wid / 2) * Math.sin(Math.PI * Math.pow(u, .78)) ** .8 * (1 + .03 * Math.sin(u * 30));
      for (let j = 0; j <= NV; j++) {
        const v = (j / NV) * 2 - 1, av = Math.abs(v);
        const x = u * len - av * av * .05 * len * u;
        const y = v * halfW;
        const z = cup * av ** 1.7 * wid - bend * u * u * len + .02 * Math.sin(u * 22 + v * 3) * av ** 3;
        pos.push(x, y, z);
        const cc = A.clone().lerp(B, Math.pow(u, .8));
        const veinAmt = Math.exp(-(v * v) / .012) * .35 + Math.max(0, Math.sin((av * 9 - u * 4) * Math.PI)) * .1 * (1 - u);
        cc.lerp(vein, Math.min(.45, veinAmt));
        col.push(cc.r, cc.g, cc.b);
      }
    }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
      const a = i * (NV + 1) + j, b = a + NV + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  });
}
const Petal: React.FC<{ p: V3; rot: V3; len: number; wid: number; cBase: string; cTip: string; k: string }> =
  ({ p, rot, len, wid, cBase, cTip, k }) => (
    <mesh position={p} rotation={rot} geometry={petalGeo(k, len, wid, .34, .16, cBase, cTip)}
      material={vMat(.58, { side: THREE.DoubleSide, sheen: .6 })} />
  );

/** Bao phấn thuôn hai thùy, có rãnh giữa */
const Anther: React.FC<{ p: V3; rot?: V3; s?: number }> = ({ p, rot, s = 1 }) => (
  <group position={p} rotation={rot} scale={s}>
    {[-1, 1].map(side => (
      <L key={side} k={`anther${side}`} pts={[[side * .035, -.13, 0], [side * .045, 0, .012], [side * .035, .13, 0]]}
        r={u => .012 + .045 * Math.sin(Math.PI * Math.min(1, .08 + u * .86)) ** .75}
        c1="#f59e0b" c2="#d97706" rough={.72} flat={.8} radial={12} segs={28} />
    ))}
    <Granules p={[0, .05, .05]} n={16} spread={[.05, .1, .02]} r={.02} c1="#fde68a" c2="#f59e0b" seed={61} />
  </group>
);

/** Hoa trên cành: gốc tọa độ ở tâm hoa; anthers: full | part (đang khử) | none (đã khử) */
export const FlowerUnit: React.FC<{ p?: V3; s?: number; anthers?: 'full' | 'part' | 'none'; petalC?: string }> =
  ({ p = [0, 0, 0], s = 1, anthers = 'full', petalC = '#f9a8d4' }) => {
    const stamenAngles = [-.95, -.58, -.2, .2, .58, .95];
    const keep = anthers === 'full' ? 6 : anthers === 'part' ? 3 : 0;
    return (
      <group position={p} scale={s}>
        {/* cuống hoa + lá */}
        <L k="flower-stem" pts={[[0, -2.05, -.12], [.05, -1.3, -.06], [-.02, -.62, 0], [0, -.3, .02]]}
          r={u => .055 - u * .018} c1="#4d7c0f" c2="#65a30d" rough={.7} radial={12} segs={48} />
        <LeafReal p={[.02, -1.45, .02]} rot={[.1, .2, 2.65]} s={.58} len={1.5} wid={.76} variant={0} droop={.38} petiole={.3} />
        <LeafReal p={[.04, -1.05, .04]} rot={[-.06, -.25, .35]} s={.52} len={1.42} wid={.72} variant={1} droop={.32} petiole={.28} />
        {/* bầu nhụy xanh có khía + đài lá */}
        <L k="flower-ovary" pts={[[0, -.42, .04], [.01, -.16, .06], [0, .06, .07]]}
          r={u => .05 + .13 * Math.sin(Math.PI * Math.min(1, .1 + u * .85)) ** .8}
          c1="#65a30d" c2="#a3d65c" rough={.6} radial={18} segs={36} wrinkle={.03} />
        {[0, 1, 2, 3, 4].map(i => {
          const a = (i / 5) * Math.PI * 2 + .4;
          return <Petal key={i} k="sepal" p={[Math.cos(a) * .08, -.12 + Math.sin(a) * .08, -.04]}
            rot={[0, 0, a]} len={.52} wid={.2} cBase="#4d7c0f" cTip="#84cc16" />;
        })}
        {/* 6 cánh hoa mở quanh tâm, hơi cúp về phía người xem */}
        {[0, 1, 2, 3, 4, 5].map(i => {
          const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
          return <Petal key={i} k={`petal${petalC}`} p={[Math.cos(a) * .1, .14 + Math.sin(a) * .1, -.02]}
            rot={[-.18, .12, a]} len={.98} wid={.52} cBase="#fdf2f8" cTip={petalC} />;
        })}
        {/* nhị: chỉ nhị + bao phấn (cắt cụt khi đã khử đực) */}
        {stamenAngles.map((a, i) => {
          const tipX = Math.sin(a) * .52, tipY = .16 + Math.cos(a) * .62;
          const has = i < keep;
          const end: V3 = has ? [tipX, tipY, .3] : [tipX * .55, .16 + (tipY - .16) * .55, .24];
          return (
            <group key={i}>
              <L k={`filament${i}-${has}`} pts={[[Math.sin(a) * .07, .1, .14], [tipX * .55, .14 + (tipY - .14) * .55, .26], end]}
                r={u => .026 - u * .01} c1="#fef3c7" c2="#fde68a" rough={.6} radial={9} segs={28} />
              {has && <Anther p={[tipX, tipY + .1, .32]} rot={[0, 0, -a * .7]} s={1.05} />}
            </group>
          );
        })}
        {/* nhụy giữa: vòi dài, đầu nhụy ba thùy dính phấn */}
        <L k="style" pts={[[0, .04, .16], [.02, .48, .26], [0, .86, .34]]}
          r={u => .05 - u * .02} c1="#84cc16" c2="#bef264" rough={.55} radial={12} segs={36} />
        {[-.5, 0, .5].map((a, i) => (
          <L key={i} k={`stigma${i}`} pts={[[0, .86, .34], [Math.sin(a) * .13, 1.0, .4], [Math.sin(a) * .2, 1.1, .42]]}
            r={u => .02 + .04 * Math.sin(Math.PI * Math.min(1, .15 + u * .8)) ** .8}
            c1="#fde68a" c2="#f59e0b" rough={.5} radial={11} segs={24} />
        ))}
        <Granules p={[0, 1.02, .46]} n={26} spread={[.16, .09, .03]} r={.026} c1="#fde68a" c2="#f59e0b" seed={67} />
      </group>
    );
  };

/* ---------- Kẹp (panh) gắp bao phấn ---------- */
/** Hai càng thép dẹt hội tụ, đầu kẹp giữ một bao phấn vừa gắp ra */
export const Tweezers: React.FC<{ p?: V3; rot?: V3; s?: number }> = ({ p = [0, 0, 0], rot, s = 1 }) => (
  <group position={p} rotation={rot} scale={s}>
    {[-1, 1].map(side => (
      <group key={side}>
        <L k={`tweezer${side}`} pts={[[side * .16, 1.25, 0], [side * .13, .55, .01], [side * .06, -.15, .02], [side * .018, -.62, .03]]}
          r={u => .075 - u * .045} c1="#e2e8f0" c2="#94a3b8" rough={.28} flat={.42} radial={14} segs={48} />
        {/* gân chống trượt trên càng */}
        {[.72, .86, 1.0].map((y, i) => (
          <Box key={i} k={`tweezer-ridge${side}${i}`} p={[side * .145, y, .045]} s={[.1, .035, .03]}
            c1="#cbd5e1" c2="#64748b" rough={.35} rot={[0, 0, side * .06]} jitter={.004} />
        ))}
      </group>
    ))}
    {/* khớp nối đầu trên */}
    <Box k="tweezer-joint" p={[0, 1.3, 0]} s={[.34, .16, .09]} c1="#cbd5e1" c2="#7d8ea3" rough={.32} jitter={.006} />
    {/* bao phấn bị kẹp ở đầu */}
    <Anther p={[0, -.78, .05]} rot={[0, 0, .35]} s={1.1} />
  </group>
);

/* ---------- Bao giấy cách li + thẻ ghi ---------- */
const paperTex = () => canvasTex('b26-paper', 512, 512, (c, w, h) => {
  const rnd = seeded(71);
  c.fillStyle = '#f7efdc'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 240; i++) { // sợi giấy
    c.strokeStyle = rnd() > .5 ? 'rgba(196,172,128,.35)' : 'rgba(255,255,250,.5)';
    c.lineWidth = 1.2;
    const x = rnd() * w, y = rnd() * h;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + (rnd() - .5) * 46, y + (rnd() - .5) * 14); c.stroke();
  }
  for (let i = 0; i < 26; i++) { // nếp gấp dọc
    const x = rnd() * w;
    c.strokeStyle = 'rgba(170,148,108,.4)'; c.lineWidth = 2 + rnd() * 3;
    c.beginPath(); c.moveTo(x, 0);
    c.bezierCurveTo(x + (rnd() - .5) * 30, h * .33, x + (rnd() - .5) * 30, h * .66, x + (rnd() - .5) * 20, h);
    c.stroke();
  }
});
const tagTex = () => canvasTex('b26-tag', 512, 320, (c, w, h) => {
  c.fillStyle = '#fffdf5'; c.fillRect(0, 0, w, h);
  c.strokeStyle = '#0d9488'; c.lineWidth = 10; c.strokeRect(10, 10, w - 20, h - 20);
  c.fillStyle = '#0f172a'; c.textAlign = 'center';
  c.font = '800 96px sans-serif';
  c.fillText('Mẹ × Bố', w / 2, 138);
  c.font = '700 62px sans-serif'; c.fillStyle = '#334155';
  c.fillText('Ngày bao: ……', w / 2, 248);
});

/** Bao giấy trùm hoa, túm buộc ở cuống, thẻ ghi treo phía trước */
export const PaperBagUnit: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    {/* cuống + lá dưới bao */}
    <L k="bag-stem" pts={[[0, -2.05, -.1], [.04, -1.3, -.05], [0, -.78, 0]]}
      r={u => .055 - u * .015} c1="#4d7c0f" c2="#65a30d" rough={.7} radial={12} segs={40} />
    <LeafReal p={[.02, -1.5, .02]} rot={[.1, .2, 2.7]} s={.56} len={1.48} wid={.74} variant={2} droop={.4} petiole={.3} />
    <LeafReal p={[.04, -1.12, .04]} rot={[-.06, -.25, .3]} s={.5} len={1.4} wid={.7} variant={0} droop={.34} petiole={.28} />
    {/* thân bao giấy nhăn, phồng giữa, túm ở cổ */}
    <mesh geometry={loftGeo('paper-bag',
      [[0, -.82, .02], [.02, -.35, .04], [-.02, .35, .05], [.01, 1.0, .04], [0, 1.42, .02]],
      u => .14 + .72 * Math.sin(Math.PI * Math.min(1, .05 + u * .88)) ** .85,
      '#f7efdc', '#e7d9ba', { flat: .74, radial: 30, segs: 64, wrinkle: .055, cap: true })}
      material={mat('paper', () => phys({ map: paperTex(), bumpMap: paperTex(), bumpScale: .8, roughness: .92, side: THREE.DoubleSide }))} />
    {/* mép gấp trên miệng bao */}
    <Box k="bag-fold" p={[0, 1.47, .02]} s={[.78, .13, .34]} c1="#efe3c8" c2="#d9c69c" rough={.92} rot={[0, 0, .05]} jitter={.012} />
    {/* dây buộc cổ bao + nơ */}
    {(() => {
      const pts: V3[] = [];
      for (let i = 0; i <= 44; i++) {
        const t = i / 44, a = t * Math.PI * 6;
        pts.push([Math.cos(a) * .17, -.78 + (t - .5) * .13, .03 + Math.sin(a) * .14]);
      }
      return <L k="bag-string" pts={pts} r={() => .03} c1="#dc2626" c2="#991b1b" rough={.6} radial={9} segs={80} />;
    })()}
    <L k="bag-bow1" pts={[[.14, -.8, .16], [.36, -.66, .24], [.44, -.86, .2]]}
      r={u => .026 * (1 - u * .35)} c1="#ef4444" c2="#b91c1c" rough={.6} radial={8} segs={28} />
    <L k="bag-bow2" pts={[[.14, -.82, .16], [.3, -1.02, .22], [.24, -1.24, .18]]}
      r={u => .026 * (1 - u * .35)} c1="#ef4444" c2="#b91c1c" rough={.6} radial={8} segs={28} />
    {/* thẻ ghi treo bằng dây */}
    <L k="tag-string" pts={[[.1, -.84, .18], [.42, -1.06, .3], [.55, -1.28, .34]]}
      r={() => .014} c1="#b45309" c2="#92400e" rough={.7} radial={7} segs={28} />
    <group position={[.58, -1.62, .36]} rotation={[0, -.12, -.06]}>
      <Box k="tag-card" p={[0, 0, -.015]} s={[1.02, .64, .03]} c1="#fffdf5" c2="#f1e8d2" rough={.85} jitter={.004} />
      <mesh position={[0, 0, .005]} geometry={geo('tag-face', () => new THREE.PlaneGeometry(.98, .6))}
        material={mat('tagface', () => phys({ map: tagTex(), roughness: .85 }))} />
    </group>
  </group>
);

/* ---------- Chổi quét phấn: cán gỗ, cổ kim loại, lông mềm dính phấn ---------- */
/** Đầu lông ở gốc tọa độ, cán hướng +y; nơi đặt xoay cho đầu lông chạm đầu nhụy */
export const PollenBrush: React.FC<{ p?: V3; rot?: V3; s?: number }> = ({ p = [0, 0, 0], rot, s = 1 }) => (
  <group position={p} rotation={rot} scale={s}>
    {/* lông chổi: nhiều sợi cong chụm ở đầu, xòe ở gốc */}
    {Array.from({ length: 26 }, (_, i) => {
      const a = (i / 26) * Math.PI * 2, rr = .028 + (i % 3) * .026;
      const x = Math.cos(a) * rr, z = Math.sin(a) * rr * .8;
      return (
        <L key={i} k={`bristle${i}`} pts={[[x * .35, -.34, z * .35], [x * 1.15, -.1, z * 1.15], [x, .22, z]]}
          r={u => .006 + .013 * u} c1="#fde68a" c2="#b45309" rough={.75} radial={6} segs={20} />
      );
    })}
    {/* hạt phấn dính đầu lông */}
    <Granules p={[0, -.3, .02]} n={60} spread={[.075, .1, .06]} r={.026} c1="#fde68a" c2="#f59e0b" seed={73} />
    {/* cổ kim loại */}
    <L k="brush-ferrule" pts={[[0, .2, 0], [0, .52, 0]]} r={u => .105 - u * .018}
      c1="#e2e8f0" c2="#94a3b8" rough={.26} radial={18} segs={24} wrinkle={.012} />
    {/* cán gỗ thuôn, vân dọc */}
    <L k="brush-handle" pts={[[0, .48, 0], [.015, 1.05, .01], [0, 1.62, 0]]}
      r={u => .082 - u * .03} c1="#c98a4b" c2="#8a5a33" rough={.62} colorAt={BARK} radial={16} segs={44} cap />
  </group>
);

/* ---------- Cây con sống + cành đậu quả (kết quả) ---------- */
export const YoungPlant: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <SoilProfile p={[0, -.02, -.3]} w={2.3} h={1.7} seed={79} />
    <RootCluster p={[0, -.18, .22]} nodes={[0, -.42, -.8]} spread={.82} depth={1.0} seed={83} n={10} />
    <L k="young-stem" pts={[[0, -.75, .22], [.03, -.1, .23], [-.02, .65, .24], [.04, 1.35, .24], [.1, 1.85, .23]]}
      r={u => .075 - u * .04} c1="#7a9a3a" c2="#4d6b24" rough={.72} colorAt={BARK_GREEN} radial={16} segs={60} />
    <LeafReal p={[-.02, .55, .3]} rot={[.1, .2, 2.6]} s={.62} len={1.52} wid={.78} variant={0} droop={.36} petiole={.3} />
    <LeafReal p={[.03, 1.0, .3]} rot={[-.06, -.22, .45]} s={.66} len={1.55} wid={.8} variant={1} droop={.3} petiole={.3} />
    <LeafReal p={[.06, 1.45, .3]} rot={[.08, .3, 2.35]} s={.54} len={1.45} wid={.74} variant={2} droop={.28} petiole={.26} />
    <LeafReal p={[.1, 1.8, .3]} rot={[0, -.3, .95]} s={.44} len={1.35} wid={.68} variant={1} droop={.22} petiole={.22} />
  </group>
);

/** Quả non có khía, đài lá, cuống — treo trên cành */
const YoungFruit: React.FC<{ p: V3; s?: number; ripe?: boolean }> = ({ p, s = 1, ripe }) => (
  <group position={p} scale={s}>
    <L k={`fruit-${ripe}`} pts={[[0, .52, 0], [.02, .18, .01], [0, -.25, 0], [-.02, -.58, 0]]}
      r={u => .03 + .34 * Math.sin(Math.PI * Math.min(1, .06 + u * .9)) ** .72 * (1 - u * .12)}
      c1={ripe ? '#f97316' : '#65a30d'} c2={ripe ? '#c2410c' : '#a3d65c'}
      rough={.42} radial={26} segs={52} wrinkle={.028} />
    {[0, 1, 2, 3, 4].map(i => {
      const a = (i / 5) * Math.PI * 2 + .3;
      return <Petal key={i} k="fruit-sepal" p={[Math.cos(a) * .07, .46 + Math.sin(a) * .05, .05]}
        rot={[0, 0, a]} len={.34} wid={.14} cBase="#4d7c0f" cTip="#84cc16" />;
    })}
    <L k="fruit-stalk" pts={[[0, .5, 0], [.06, .78, .02], [.18, .95, 0]]}
      r={u => .04 - u * .018} c1="#65a30d" c2="#3f6212" rough={.7} radial={10} segs={28} />
    <L k={`fruit-shine-${ripe}`} pts={[[-.2, .28, .3], [-.26, -.05, .33], [-.2, -.36, .28]]}
      r={u => .02 * Math.sin(Math.PI * u)} c1="#ffffff" c2="#ffedd5" rough={.25} opacity={.55} radial={8} segs={28} />
  </group>
);

export const FruitBranch: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <L k="fruit-branch" pts={[[-.85, .75, 0], [-.3, .62, .04], [.35, .7, .05], [.9, .95, .02]]}
      r={u => .075 - u * .035} c1="#8a5a33" c2="#5b3a1e" rough={.88} colorAt={BARK} radial={16} segs={52} />
    <LeafReal p={[-.55, .72, .1]} rot={[.1, .2, 2.5]} s={.56} len={1.48} wid={.74} variant={0} droop={.36} petiole={.28} />
    <LeafReal p={[.55, .82, .1]} rot={[-.05, -.25, .55]} s={.6} len={1.52} wid={.78} variant={1} droop={.3} petiole={.3} />
    <YoungFruit p={[-.28, -.28, .18]} s={1.0} />
    <YoungFruit p={[.52, -.12, .14]} s={.78} ripe />
  </group>
);

/* ---------- Bảng kết quả: cột chữ nhật 3D, trục có số trên mặt bảng ---------- */
const CHART = {
  W: 1320, H: 884, boardW: 5.3, boardH: 3.55,
  left: 178, right: 1252, top: 196, bottom: 692,
  vals: [75, 85, 70, 80],
  labels: [['Giâm cành', 'ra rễ'], ['Chiết cành', 'ra rễ'], ['Ghép cành', 'nảy chồi'], ['Thụ phấn', 'đậu quả']],
  colors: ['#16a34a', '#0d9488', '#65a30d', '#ea580c'],
};
const chartTex = () => canvasTex('b26-chart', CHART.W, CHART.H, (c, w, h) => {
  const { left, right, top, bottom, vals, labels } = CHART;
  c.fillStyle = '#fffdf5'; c.fillRect(0, 0, w, h);
  c.strokeStyle = '#e2e8f0'; c.lineWidth = 3; c.strokeRect(14, 14, w - 28, h - 28);
  c.textAlign = 'center'; c.fillStyle = '#0f172a';
  c.font = '800 62px sans-serif';
  c.fillText('KẾT QUẢ THỰC HÀNH', w / 2, 84);
  c.font = '600 40px sans-serif'; c.fillStyle = '#475569';
  c.fillText('Tỉ lệ thành công (%) — số liệu mẫu để ghi chép', w / 2, 142);
  const plotH = bottom - top;
  // lưới ngang + số trục tung
  c.font = '700 42px sans-serif';
  for (const v of [0, 25, 50, 75, 100]) {
    const y = bottom - (v / 100) * plotH;
    c.strokeStyle = v === 0 ? '#334155' : '#cbd5e1';
    c.lineWidth = v === 0 ? 5 : 2.5;
    c.beginPath(); c.moveTo(left, y); c.lineTo(right, y); c.stroke();
    c.fillStyle = '#1e293b'; c.textAlign = 'right';
    c.fillText(String(v), left - 22, y + 15);
    c.strokeStyle = '#334155'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(left - 12, y); c.lineTo(left, y); c.stroke();
  }
  // trục tung + mũi tên + đơn vị
  c.strokeStyle = '#334155'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(left, bottom); c.lineTo(left, top - 34); c.stroke();
  c.fillStyle = '#334155';
  c.beginPath(); c.moveTo(left, top - 58); c.lineTo(left - 14, top - 26); c.lineTo(left + 14, top - 26); c.closePath(); c.fill();
  c.font = '800 44px sans-serif'; c.textAlign = 'center';
  c.fillText('%', left - 62, top - 34);
  // nhãn cột + số trên đầu cột
  const slot = (right - left) / vals.length;
  vals.forEach((v, i) => {
    const cx = left + slot * (i + .5);
    const barTop = bottom - (v / 100) * plotH;
    c.fillStyle = '#0f172a'; c.font = '800 52px sans-serif';
    c.fillText(`${v}%`, cx, barTop - 24);
    c.font = '700 44px sans-serif';
    c.fillText(labels[i][0], cx, bottom + 62);
    c.font = '600 42px sans-serif'; c.fillStyle = '#334155';
    c.fillText(labels[i][1], cx, bottom + 118);
  });
});

/** Bảng trắng khung xám, 4 cột hộp chữ nhật đứng trước mặt bảng, có chân đế */
export const ResultsBoard: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => {
  const { W, H, boardW, boardH, left, right, top, bottom, vals, colors } = CHART;
  const slot = (right - left) / vals.length;
  const xLocal = (px: number) => (px / W - .5) * boardW;
  const yLocal = (py: number) => (.5 - py / H) * boardH;
  const barW = (158 / W) * boardW;
  const baseY = yLocal(bottom);
  return (
    <group position={p} scale={s}>
      {/* khung + mặt bảng */}
      <Box k="chart-frame" p={[0, 0, -.07]} s={[boardW + .18, boardH + .18, .14]} c1="#475569" c2="#334155" rough={.5} jitter={.004} />
      <mesh position={[0, 0, .005]} geometry={geo('chart-face', () => new THREE.PlaneGeometry(boardW, boardH))}
        material={mat('chartface', () => phys({ map: chartTex(), roughness: .62 }))} />
      {/* cột chữ nhật */}
      {vals.map((v, i) => {
        const cx = xLocal(left + slot * (i + .5));
        const hgt = (v / 100) * ((bottom - top) / H) * boardH;
        return (
          <group key={i}>
            <Box k={`chart-bar${i}`} p={[cx, baseY + hgt / 2, .15]} s={[barW, hgt, .26]}
              c1={colors[i]} c2={colors[i]} rough={.48} jitter={.003} />
            <Box k={`chart-bartop${i}`} p={[cx, baseY + hgt + .018, .15]} s={[barW + .015, .036, .275]}
              c1="#ffffff" c2={colors[i]} rough={.4} jitter={.002} />
          </group>
        );
      })}
      {/* chân đế */}
      {[-1.85, 1.85].map((x, i) => (
        <group key={i}>
          <Box k={`chart-leg${i}`} p={[x, -boardH / 2 - .22, -.05]} s={[.16, .5, .16]} c1="#475569" c2="#334155" rough={.5} jitter={.004} />
          <Box k={`chart-foot${i}`} p={[x, -boardH / 2 - .49, .05]} s={[.72, .09, .62]} c1="#64748b" c2="#475569" rough={.5} jitter={.004} />
        </group>
      ))}
    </group>
  );
};
