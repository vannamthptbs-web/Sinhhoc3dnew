import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
/** Kit cụm 3 sinh trưởng/phát triển động vật: loft liền, thẻ lông, cánh mỏng có gân.
 *  Không ellipsoid/capsule/bi thay vật thật. Cơ quan người (tuyến yên/vùng dưới đồi)
 *  dùng GLB BodyParts3D ở public/models/pituitary.glb.b64 (R4). */
export type V3 = [number, number, number];
const noise = (x: number, y: number) => .5 + .28 * Math.sin(x * 3.1 + y * 5.3) + .22 * Math.sin(x * 7.7 - y * 4.1 + 1.7);
const MAT = {
  body: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .82, sheen: .65, sheenRoughness: .65, sheenColor: new THREE.Color('#fff2dd'), envMapIntensity: .65 }),
  glossy: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .34, clearcoat: .6, clearcoatRoughness: .3, envMapIntensity: .95 }),
  wet: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .22, clearcoat: .85, clearcoatRoughness: .22, envMapIntensity: 1 }),
  card: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .92, sheen: .85, sheenRoughness: .55, sheenColor: new THREE.Color('#fff2dd'), side: THREE.DoubleSide, envMapIntensity: .6 }),
  wing: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .5, sheen: .7, sheenColor: new THREE.Color('#ffe9f4'), side: THREE.DoubleSide, envMapIntensity: .8 }),
  membrane: new THREE.MeshPhysicalMaterial({ vertexColors: true, transparent: true, opacity: .5, roughness: .28, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: .8 }),
  shell: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .55, clearcoat: .25, side: THREE.DoubleSide, envMapIntensity: .7 }),
  albumen: new THREE.MeshPhysicalMaterial({ vertexColors: true, transparent: true, opacity: .38, roughness: .15, clearcoat: .7, depthWrite: false, envMapIntensity: .9 }),
  eye: new THREE.MeshPhysicalMaterial({ color: '#17100b', roughness: .08, clearcoat: 1, envMapIntensity: 1.2 }),
};
function paint(g: THREE.BufferGeometry, c: string, vary = .12, fn?: (p: THREE.Vector3) => string) {
  g.deleteAttribute('uv'); const p = g.attributes.position, col = new Float32Array(p.count * 3), tmp = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i)); tmp.set(fn ? fn(v) : c).multiplyScalar(1 + vary * (noise(v.x * 7, v.y * 7 + v.z * 5) - .5)); col.set([tmp.r, tmp.g, tmp.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
}
function merge(gs: THREE.BufferGeometry[]) {
  let vc = 0, ic = 0; for (const g of gs) { vc += g.attributes.position.count; ic += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(vc * 3), nor = new Float32Array(vc * 3), col = new Float32Array(vc * 3), idx = new Uint32Array(ic); let vo = 0, io = 0;
  for (const g of gs) {
    const p = g.attributes.position; pos.set(p.array as Float32Array, vo * 3);
    if (g.attributes.normal) nor.set(g.attributes.normal.array as Float32Array, vo * 3);
    if (g.attributes.color) col.set(g.attributes.color.array as Float32Array, vo * 3); else col.fill(1, vo * 3, (vo + p.count) * 3);
    if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i++) idx[io++] = a[i] + vo; } else for (let i = 0; i < p.count; i++) idx[io++] = i + vo;
    vo += p.count;
  }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  o.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); o.setAttribute('color', new THREE.BufferAttribute(col, 3));
  o.setIndex(new THREE.BufferAttribute(idx, 1)); return o;
}
/** loft dọc trục X: profile [x,cy,ry,rz]; ring = gợn đốt */
function loft(profile: number[][], c: string, fn?: (p: THREE.Vector3) => string, radial = 20, ring = 0) {
  const pos: number[] = [], idx: number[] = [];
  profile.forEach(([x, cy, ry, rz], ri) => {
    for (let j = 0; j < radial; j++) {
      const th = j / radial * Math.PI * 2;
      const rr = 1 + .025 * Math.sin(th * 7 + x * 9) + ring * Math.sin(x * 26);
      pos.push(x, cy + Math.sin(th) * ry * rr, Math.cos(th) * rz * rr);
      if (ri) { const A = (ri - 1) * radial + j, B = (ri - 1) * radial + (j + 1) % radial, C = ri * radial + j, D = ri * radial + (j + 1) % radial; idx.push(A, C, B, B, C, D); }
    }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return paint(g, c, .14, fn);
}
function seg(a: V3, b: V3, r1: number, r2: number, c: string, radial = 10) {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), ax = vb.clone().sub(va).normalize();
  const h = Math.abs(ax.y) < .9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const u = new THREE.Vector3().crossVectors(ax, h).normalize(), v = new THREE.Vector3().crossVectors(ax, u).normalize();
  const pos: number[] = [], idx: number[] = [];
  [[va, r1], [va.clone().lerp(vb, .5), (r1 + r2) / 2], [vb, r2]].forEach(([ctr, r]: any, ri) => {
    for (let j = 0; j < radial; j++) {
      const th = j / radial * Math.PI * 2;
      const pt = ctr.clone().addScaledVector(u, Math.cos(th) * r * (1 + .06 * Math.sin(th * 5 + ri))).addScaledVector(v, Math.sin(th) * r);
      pos.push(pt.x, pt.y, pt.z);
      if (ri) { const A = (ri - 1) * radial + j, B = (ri - 1) * radial + (j + 1) % radial, C = ri * radial + j, D = ri * radial + (j + 1) % radial; idx.push(A, C, B, B, C, D); }
    }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return paint(g, c, .12);
}
function tube(pts: V3[], r: number, c: string, r2?: number) {
  const gs: THREE.BufferGeometry[] = [];
  for (let i = 0; i < pts.length - 1; i++) gs.push(seg(pts[i], pts[i + 1], r * (1 - i * .1), (r2 ?? r) * (1 - (i + 1) * .1), c, 8));
  return merge(gs);
}
function lathe(pts: [number, number][], c: string, fn?: (p: THREE.Vector3) => string, phiStart = 0, phiLength = Math.PI * 2) {
  const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(Math.max(.001, p[0]), p[1])), 40, phiStart, phiLength);
  g.computeVertexNormals(); return paint(g, c, .1, fn);
}
function cardGeo() {
  const pos: number[] = [], idx: number[] = [], rows = 5;
  for (let i = 0; i < rows; i++) {
    const u = i / (rows - 1), w = .5 * Math.sin(Math.PI * Math.min(1, u * 1.08)) + .02;
    pos.push(-w, u, .12 * u * u, 0, u, .18 * u * u, w, u, .12 * u * u);
    if (i) { const a = (i - 1) * 3; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return paint(g, '#ffffff', .08);
}
const CARD = cardGeo();
interface Inst { p: V3; rot: V3; s: [number, number, number]; c: string }
const Cards: React.FC<{ items: Inst[] }> = ({ items }) => {
  const ref = useRef<THREE.InstancedMesh>(null!);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
    items.forEach((it, i) => { e.set(...it.rot); q.setFromEuler(e); m.compose(new THREE.Vector3(...it.p), q, new THREE.Vector3(...it.s)); ref.current.setMatrixAt(i, m); ref.current.setColorAt(i, col.set(it.c)); });
    ref.current.instanceMatrix.needsUpdate = true; if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  }, [items]);
  return <instancedMesh ref={ref} args={[CARD, undefined, items.length]} material={MAT.card} frustumCulled={false} />;
};
function fur(cx: number, cy: number, rx: number, ry: number, rz: number, n: number, cols: string[], len = .34, back = -1): Inst[] {
  const out: Inst[] = [];
  for (let i = 0; i < n; i++) {
    const u = (i + .5) / n, th = i * 2.39996, ph = Math.acos(1 - 2 * u);
    const x = cx + Math.cos(ph) * rx, y = cy + Math.sin(ph) * Math.sin(th) * ry, z = Math.sin(ph) * Math.cos(th) * rz;
    if (y < cy - ry * .15) continue;
    out.push({ p: [x, y, z], rot: [Math.cos(th) * .45, 0, back * (.55 + Math.abs(Math.sin(ph)) * .35)], s: [.04, len * (.42 + noise(i, 3) * .25), 1], c: cols[i % cols.length] });
  }
  return out;
}
const Eye: React.FC<{ p: V3; r?: number }> = ({ p, r = .07 }) => (
  <group position={p}>
    <mesh geometry={useMemo(() => paint(new THREE.IcosahedronGeometry(r, 2), '#17100b', 0), [r])} material={MAT.eye} />
    <mesh position={[r * .35, r * .4, r * .75]} geometry={useMemo(() => paint(new THREE.IcosahedronGeometry(r * .28, 1), '#ffffff', 0), [r])} material={MAT.glossy} />
  </group>);

/* ---------- trứng gà cắt cửa sổ: vỏ, lòng trắng, lòng đỏ, phôi, mạch máu ---------- */
export const EggEmbryoReal: React.FC<{ p?: V3; s?: number; embryo?: number }> = ({ p = [0, 0, 0], s = 1, embryo = 1 }) => {
  const shell = useMemo(() => {
    // vỏ trứng lathe, khoét cửa sổ mặt trước (phi thiếu một cung)
    const prof: [number, number][] = [[.02, -1.25], [.55, -1.12], [.88, -.75], [1.0, -.2], [.98, .35], [.82, .85], [.52, 1.2], [.02, 1.38]];
    return lathe(prof, '#f6e7ce', undefined, Math.PI * .62, Math.PI * 1.76);
  }, []);
  const inner = useMemo(() => {
    const gs: THREE.BufferGeometry[] = [];
    // lòng trắng trong mờ bao lòng đỏ
    gs.push(lathe([[.02, -1.05], [.6, -.9], [.85, -.4], [.86, .15], [.7, .65], [.4, 1.0], [.02, 1.15]], '#fdf6e3'));
    return merge(gs);
  }, []);
  const yolk = useMemo(() => {
    const gs: THREE.BufferGeometry[] = [];
    // lòng đỏ dẹt mặt trên, màng lòng đỏ bóng
    gs.push(lathe([[.02, -.72], [.45, -.66], [.68, -.42], [.72, -.12], [.6, .12], [.34, .26], [.02, .3]], '#f2a81d',
      v => v.y > .05 ? '#f7bc3a' : '#e8930c'));
    // đĩa phôi + mạch máu phân nhánh trên lòng đỏ
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * Math.PI * 2 + .4;
      gs.push(tube([[0, .3, 0], [Math.cos(a) * .3, .27, Math.sin(a) * .3], [Math.cos(a + .25) * .58, .16, Math.sin(a + .25) * .58]], .022, '#c0392b', .01));
    }
    if (embryo > 0) {
      // phôi cong chữ C: đầu to, thân cong, chồi chi, đuôi thuôn
      gs.push(tube([[.22, .52, .1], [.02, .62, .16], [-.2, .55, .18], [-.34, .38, .16], [-.3, .3, .1]], .085, '#e88ca0', .045));
      gs.push(loft([[-.16, 0, .05, .05], [-.05, .02, .17, .15], [.1, .02, .18, .16], [.24, 0, .08, .08]], '#eda0b4')
        .applyMatrix4(new THREE.Matrix4().makeRotationZ(-.5).setPosition(.3, .5, .12)));
      for (const [x, y] of [[.02, .42], [-.22, .34]] as [number, number][])
        gs.push(seg([x, y, .22], [x + .1, y - .14, .3], .045, .025, '#e88ca0'));
      // tim phôi đỏ đập dưới đầu
      gs.push(loft([[-.1, 0, .04, .04], [0, 0, .11, .1], [.1, 0, .04, .04]], '#c0392b')
        .applyMatrix4(new THREE.Matrix4().makeTranslation(.14, .34, .26)));
    }
    // dây chằng xoắn hai đầu lòng đỏ + buồng khí ở đầu tù
    gs.push(tube([[0, -.25, .1], [.35, -.55, .12], [.62, -.85, .1]], .035, '#fff7e0', .02));
    gs.push(tube([[0, .28, .1], [-.3, .55, .12], [-.5, .85, .1]], .035, '#fff7e0', .02));
    gs.push(lathe([[.02, -1.22], [.42, -1.14], [.58, -.92], [.4, -.78], [.02, -.74]], '#e8f2f5'));
    return merge(gs);
  }, [embryo]);
  return <group position={p} scale={s}>
    <mesh geometry={inner} material={MAT.albumen} />
    <mesh geometry={yolk} material={MAT.wet} />
    <mesh geometry={shell} material={MAT.shell} />
    {embryo > 0 && <Eye p={[.38, .58, .26]} r={.055} />}
  </group>;
};
/** Cụm tế bào phôi phân chia (phôi dâu) — tế bào gồ ghề instanced, nhân rõ */
export const BlastomereCluster: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => {
  const geo = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(.34, 3);
    const pp = g.attributes.position;
    for (let i = 0; i < pp.count; i++) {
      const v = new THREE.Vector3(pp.getX(i), pp.getY(i), pp.getZ(i));
      v.multiplyScalar(1 + .07 * Math.sin(v.x * 14 + v.y * 11) + .05 * Math.sin(v.z * 17));
      pp.setXYZ(i, v.x, v.y * .92, v.z);
    }
    g.computeVertexNormals(); return paint(g, '#f2a7bb', .16, v => noise(v.x * 8, v.y * 8) > .6 ? '#e88ca0' : '#f6bccb');
  }, []);
  const cells: V3[] = [[-.36, .3, 0], [.36, .3, .05], [-.36, -.32, .08], [.36, -.32, -.02], [0, .62, -.18], [0, -.02, .34], [-.05, -.62, -.15], [.02, .05, -.36]];
  return <group position={p} scale={s}>
    {cells.map((c, i) => <group key={i} position={c} rotation={[i * .7, i * 1.1, 0]}>
      <mesh geometry={geo} material={MAT.wet} />
      <mesh position={[.05, .04, .3]} geometry={useMemo(() => paint(new THREE.IcosahedronGeometry(.13, 2), '#9d2c4e', .1), [])} material={MAT.glossy} />
    </group>)}
  </group>;
};

/* ---------- gà con lông tơ + gà trưởng thành ---------- */
export const ChickReal: React.FC<{ p?: V3; s?: number; adult?: boolean }> = ({ p = [0, 0, 0], s = 1, adult = false }) => {
  const cols = adult ? ['#b5651d', '#8a4a1a', '#d98a4a', '#6e3a14'] : ['#f7d774', '#f2c94c', '#fbe7a1'];
  const geo = useMemo(() => {
    const gs: THREE.BufferGeometry[] = [];
    gs.push(loft([[-1.0, .3, .06, .05], [-.88, .32, .34, .3], [-.5, .3, .56, .47], [0, .32, .62, .5], [.42, .48, .5, .42], [.66, .78, .36, .31], [.8, 1.05, .34, .3], [.96, 1.1, .27, .24], [1.08, 1.02, .14, .13]], cols[0],
      v => v.y < .05 ? (adult ? '#e8d3ae' : '#fbe7a1') : cols[0]));
    // mỏ nhọn cong xuống
    gs.push(loft([[.98, .96, .1, .09], [1.2, .92, .07, .07], [1.4, .84, .03, .035]], adult ? '#d9a441' : '#e8912d'));
    gs.push(loft([[.98, .84, .07, .07], [1.16, .82, .05, .05], [1.3, .8, .02, .025]], '#c97b1e'));
    if (adult) {
      // mào đỏ răng cưa + tích dưới mỏ
      for (let i = 0; i < 4; i++)
        gs.push(loft([[-.09, 0, .04, .03], [0, .1, .13, .045], [.09, 0, .04, .03]], '#c0392b')
          .applyMatrix4(new THREE.Matrix4().makeTranslation(.78 + i * .11, 1.34 + Math.sin(i * 1.4) * .05, 0)));
      gs.push(loft([[-.07, 0, .03, .03], [0, -.16, .1, .05], [.07, 0, .03, .03]], '#c0392b')
        .applyMatrix4(new THREE.Matrix4().makeTranslation(1.02, .74, 0)));
      // đuôi lông dài vểnh
      for (let i = 0; i < 5; i++)
        gs.push(tube([[-.92, .48, (i - 2) * .09], [-1.35, .95, (i - 2) * .14], [-1.62, 1.3 - Math.abs(i - 2) * .14, (i - 2) * .18]], .07, i % 2 ? '#5d3a1a' : '#8a4a1a', .03));
    } else {
      gs.push(loft([[-.9, .42, .16, .18], [-1.14, .56, .08, .1], [-1.26, .66, .03, .05]], cols[1]));
    }
    // chân + ngón + vuốt
    for (const side of [-1, 1]) {
      gs.push(seg([.02, -.2, side * .22], [.04, -.78, side * .24], .055, .045, '#e8912d'));
      for (let toe = -1; toe <= 1; toe++) {
        gs.push(seg([.04, -.8, side * .24], [.34, -.86, side * .24 + toe * .17], .04, .025, '#d98a2b'));
        gs.push(seg([.34, -.86, side * .24 + toe * .17], [.46, -.88, side * .24 + toe * .21], .022, .006, '#8a5a2b'));
      }
      gs.push(seg([.04, -.8, side * .24], [-.16, -.86, side * .24], .035, .02, '#d98a2b'));
    }
    return merge(gs);
  }, [adult]);
  const feathers = useMemo(() => [...fur(-.08, .34, .95, .58, .48, adult ? 150 : 170, cols, adult ? .46 : .34),
    ...fur(.82, 1.06, .34, .33, .29, 45, cols, .26),
    // cánh gấp lớp lông hai bên
    ...[-1, 1].flatMap(side => Array.from({ length: 20 }, (_, i) => ({
      p: [-.66 + (i % 10) * .07, .52 - Math.floor(i / 10) * .16, side * (.47 + Math.floor(i / 10) * .02)] as V3,
      rot: [side * .3, side * .12, -1.2] as V3, s: [.15, adult ? .68 : .5, 1] as [number, number, number], c: cols[i % cols.length],
    })))], [adult]);
  return <group position={p} scale={s}><mesh geometry={geo} material={MAT.body} /><Cards items={feathers} />
    <Eye p={[.94, 1.16, .23]} r={.065} /><Eye p={[.94, 1.16, -.23]} r={.065} /></group>;
};

/* ---------- châu chấu: đầu, ngực yên ngựa, bụng đốt, đùi sau to, cánh ---------- */
export const GrasshopperReal: React.FC<{ p?: V3; s?: number; wing?: number }> = ({ p = [0, 0, 0], s = 1, wing = 1 }) => {
  const geo = useMemo(() => {
    const gs: THREE.BufferGeometry[] = [];
    // bụng phân đốt thuôn dần + ngực + đầu liền một loft, gợn đốt
    gs.push(loft([[-1.75, .28, .05, .04], [-1.55, .3, .2, .17], [-1.15, .34, .3, .25], [-.7, .38, .36, .29], [-.25, .42, .4, .32], [.2, .46, .44, .35], [.55, .5, .46, .36], [.85, .56, .4, .32], [1.1, .62, .34, .28], [1.32, .6, .26, .22], [1.48, .5, .14, .12]], '#5d8a2d',
      v => Math.sin(v.x * 13) > .45 ? '#476b20' : (v.y < .18 ? '#a8c46d' : '#6fa34c'), 22, .035));
    // yên ngực (pronotum) phủ hai bên
    gs.push(loft([[.35, .78, .2, .4], [.62, .84, .24, .44], [.92, .8, .2, .38], [1.05, .7, .12, .28]], '#476b20'));
    // miệng nhai + xúc giác dài
    gs.push(loft([[1.36, .42, .12, .14], [1.52, .38, .08, .1]], '#3d5c1a'));
    for (const side of [-1, 1]) {
      gs.push(tube([[1.28, .82, side * .12], [1.85, 1.35, side * .2], [2.5, 1.55, side * .26]], .028, '#3d5c1a', .01));
      // chân trước/giữa đốt, gai nhỏ
      gs.push(tube([[.78, .18, side * .3], [.95, -.32, side * .52], [1.12, -.78, side * .6]], .055, '#4d7526', .03));
      gs.push(tube([[.35, .14, side * .34], [.3, -.4, side * .6], [.42, -.8, side * .68]], .06, '#4d7526', .03));
      // chân sau nhảy: đùi to dẹt vân chéo + cẳng mảnh gai + bàn chân
      gs.push(loft([[-1.05, 0, .1, .06], [-.6, .1, .24, .11], [-.05, .14, .27, .12], [.42, .05, .16, .09], [.62, 0, .07, .05]], '#6fa34c',
        v => Math.sin((v.x + v.y) * 16) > .3 ? '#476b20' : '#7fb34f')
        .applyMatrix4(new THREE.Matrix4().makeRotationZ(.32).setPosition(-.18, .42, side * .4)));
      gs.push(tube([[.38, .62, side * .44], [-.55, -.15, side * .52], [-1.15, -.72, side * .56]], .045, '#476b20', .028));
      for (let i = 0; i < 6; i++) {
        const t = i / 5, x = .1 - t * 1.05, y = .28 - t * .85;
        gs.push(seg([x, y, side * .5], [x - .09, y + .1, side * .56], .016, .005, '#2e4a14', 5));
      }
      gs.push(seg([-1.15, -.72, side * .56], [-.82, -.84, side * .58], .035, .02, '#4d7526'));
    }
    return merge(gs);
  }, []);
  const wingGeo = useMemo(() => {
    // cánh trước da mỏng dài dọc lưng, gân dọc; wing=0..1 độ dài (non cánh ngắn)
    const L = .5 + wing * 1.9;
    const shape = new THREE.Shape();
    shape.moveTo(0, 0); shape.quadraticCurveTo(L * .45, .3, L, .1); shape.quadraticCurveTo(L * .5, -.2, 0, -.12); shape.closePath();
    const g = new THREE.ShapeGeometry(shape, 14);
    const pp = g.attributes.position;
    for (let i = 0; i < pp.count; i++) pp.setZ(i, .05 * Math.sin(pp.getX(i) * 6));
    g.computeVertexNormals();
    return paint(g, '#cfe3a8', .15, v => Math.sin(v.x * 22) > .55 ? '#a8c46d' : '#dcebbd');
  }, [wing]);
  return <group position={p} scale={s}><mesh geometry={geo} material={MAT.glossy} />
    {[1, -1].map(side => <mesh key={side} geometry={wingGeo} material={MAT.membrane}
      position={[.72, .82, side * .14]} rotation={[side * .42, 0, Math.PI - .1]} />)}
    <Eye p={[1.26, .72, .24]} r={.11} /><Eye p={[1.26, .72, -.24]} r={.11} /></group>;
};
/** Vỏ lột xác châu chấu: xác rỗng nứt lưng, chân gập */
export const MoultShell: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => {
  const geo = useMemo(() => {
    const gs: THREE.BufferGeometry[] = [];
    gs.push(loft([[-1.3, .2, .04, .03], [-1.05, .22, .17, .14], [-.55, .26, .27, .22], [0, .3, .32, .25], [.45, .36, .34, .26], [.8, .42, .28, .22], [1.05, .44, .2, .16], [1.22, .38, .1, .09]], '#d9c9a3',
      v => v.y > .55 ? '#f3ead2' : '#cbb98f', 20, .04));
    for (const side of [-1, 1]) {
      gs.push(tube([[.6, .08, side * .24], [.75, -.3, side * .42], [.9, -.62, side * .5]], .04, '#b8a377', .02));
      gs.push(tube([[-.1, .1, side * .28], [-.7, .42, side * .4], [-1.05, -.5, side * .46]], .05, '#b8a377', .025));
      gs.push(tube([[1.0, .58, side * .1], [1.45, .95, side * .16]], .02, '#b8a377', .008));
    }
    return merge(gs);
  }, []);
  return <mesh position={p} scale={s} geometry={geo} material={MAT.shell} />;
};

/* ---------- sâu bướm, nhộng, bướm ---------- */
export const CaterpillarReal: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => {
  const geo = useMemo(() => {
    const gs: THREE.BufferGeometry[] = [];
    // thân đốt rõ, sọc dọc + đốm mắt giả từng đốt
    gs.push(loft([[-1.55, .32, .1, .09], [-1.35, .34, .26, .24], [-.95, .36, .34, .31], [-.5, .38, .37, .34], [0, .38, .38, .35], [.5, .38, .37, .34], [.9, .4, .34, .31], [1.18, .42, .28, .26], [1.38, .44, .2, .19]], '#4d9a3d',
      v => Math.sin(v.x * 11) > .62 ? '#35702a' : (v.y > .62 ? '#8fd06d' : '#55aa44'), 22, .05));
    // đầu nang cứng nâu + hàm
    gs.push(loft([[1.3, .44, .2, .19], [1.52, .46, .24, .22], [1.7, .44, .16, .15], [1.8, .4, .07, .07]], '#6e4a1f',
      v => noise(v.x * 12, v.y * 12) > .55 ? '#8a5f2b' : '#5d3d18'));
    // 3 đôi chân thật ở ngực + chân giả bụng có móc
    for (const side of [-1, 1]) {
      [1.05, .78, .52].forEach(x => gs.push(tube([[x, .12, side * .24], [x + .06, -.22, side * .36], [x + .14, -.48, side * .4]], .045, '#2e5c24', .025)));
      [-.15, -.55, -.95, -1.3].forEach(x => {
        gs.push(loft([[-.13, 0, .1, .1], [0, -.16, .14, .13], [.13, -.3, .12, .11]], '#6fbf55')
          .applyMatrix4(new THREE.Matrix4().makeTranslation(x, .08, side * .2)));
      });
      // lỗ thở bên hông
      for (let i = 0; i < 7; i++)
        gs.push(loft([[-.05, 0, .02, .02], [0, 0, .055, .03], [.05, 0, .02, .02]], '#1e3d16')
          .applyMatrix4(new THREE.Matrix4().makeTranslation(-1.15 + i * .36, .34, side * .33)));
    }
    return merge(gs);
  }, []);
  const setae = useMemo(() => fur(-.1, .4, 1.35, .36, .33, 110, ['#d9e8b8', '#a8c46d'], .2), []);
  return <group position={p} scale={s}><mesh geometry={geo} material={MAT.glossy} /><Cards items={setae} />
    <Eye p={[1.66, .56, .16]} r={.045} /><Eye p={[1.66, .56, -.16]} r={.045} /></group>;
};
export const PupaReal: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => {
  const geo = useMemo(() => {
    const gs: THREE.BufferGeometry[] = [];
    // nhộng treo: đầu tù, bụng đốt thuôn nhọn, vỏ cánh áp thân, gờ răng cưa
    gs.push(loft([[0, -1.5, .03, .03], [0, -1.25, .17, .15], [0, -.85, .27, .24], [0, -.4, .33, .29], [0, .05, .36, .31], [0, .45, .34, .3], [0, .8, .29, .26], [0, 1.05, .2, .18], [0, 1.22, .08, .07]], '#7a8a3d',
      v => Math.sin(v.y * 14) > .5 ? '#5d6b2a' : (noise(v.x * 9, v.y * 9) > .62 ? '#a8b46d' : '#84964a'), 22, .03));
    // đường vỏ cánh hai bên + râu áp thân
    for (const side of [-1, 1]) {
      gs.push(tube([[side * .2, .95, .22], [side * .3, .35, .26], [side * .26, -.35, .22], [side * .14, -.85, .16]], .028, '#4d5c22', .018));
      gs.push(tube([[side * .1, 1.08, .2], [side * .17, .55, .28], [side * .15, .05, .27]], .02, '#4d5c22', .012));
      for (let i = 0; i < 5; i++)
        gs.push(seg([side * .3, .55 - i * .3, .12], [side * .42, .62 - i * .3, .14], .03, .008, '#5d6b2a', 6));
    }
    // tơ treo + cành
    gs.push(seg([0, 1.2, 0], [.06, 1.75, 0], .035, .05, '#e8e0cc', 7));
    gs.push(tube([[-1.15, 1.85, -.1], [-.3, 1.72, 0], [.75, 1.82, .05]], .09, '#6b4a2b', .06));
    return merge(gs);
  }, []);
  return <mesh position={p} scale={s} geometry={geo} material={MAT.glossy} />;
};
function butterflyWing(fore: boolean, side: number) {
  const shape = new THREE.Shape();
  if (fore) {
    shape.moveTo(0, 0);
    shape.bezierCurveTo(.5, .75, 1.35, 1.05, 1.85, .72);
    shape.bezierCurveTo(2.15, .5, 1.9, -.05, 1.25, -.28);
    shape.bezierCurveTo(.7, -.42, .25, -.3, 0, 0);
  } else {
    shape.moveTo(0, 0);
    shape.bezierCurveTo(.65, .25, 1.35, .05, 1.45, -.55);
    shape.bezierCurveTo(1.5, -1.05, .85, -1.35, .4, -1.15);
    shape.bezierCurveTo(.05, -1.0, -.12, -.45, 0, 0);
  }
  const g = new THREE.ShapeGeometry(shape, 20);
  const pp = g.attributes.position;
  for (let i = 0; i < pp.count; i++) {
    const x = pp.getX(i), y = pp.getY(i);
    pp.setZ(i, .1 * Math.sin(x * 2.2) + .05 * Math.sin(y * 4));
  }
  g.computeVertexNormals();
  // hoa văn: nền cam, viền đen, đốm trắng, vệt đen theo gân (kiểu bướm vua)
  return paint(g, '#e8821e', .1, v => {
    const d = Math.hypot(v.x * .62, v.y + (fore ? 0 : .55));
    if (d > 1.02) return noise(v.x * 26, v.y * 26) > .72 ? '#ffffff' : '#241a12';
    if (Math.abs(Math.sin(Math.atan2(v.y + (fore ? 0 : .55), v.x + .15) * 5)) < .16) return '#3a2410';
    return noise(v.x * 7, v.y * 7) > .6 ? '#f49a35' : '#e8821e';
  });
}
export const ButterflyReal: React.FC<{ p?: V3; s?: number; open?: number }> = ({ p = [0, 0, 0], s = 1, open = 1 }) => {
  const geo = useMemo(() => {
    const gs: THREE.BufferGeometry[] = [];
    // ngực lông + bụng đốt thuôn + đầu
    gs.push(loft([[-1.35, -.05, .04, .04], [-1.05, 0, .16, .14], [-.6, .04, .22, .19], [-.15, .08, .26, .22], [.25, .14, .3, .26], [.55, .2, .26, .23], [.78, .24, .2, .18], [.95, .24, .1, .09]], '#2e2018',
      v => Math.sin(v.x * 12) > .55 ? '#4a3421' : '#2e2018', 20, .03));
    for (const side of [-1, 1]) {
      // râu chùy
      gs.push(tube([[.85, .38, side * .09], [1.25, .85, side * .18], [1.6, 1.05, side * .24]], .025, '#1c1410', .018));
      gs.push(loft([[-.09, 0, .03, .03], [0, .03, .075, .07], [.09, .05, .03, .03]], '#1c1410')
        .applyMatrix4(new THREE.Matrix4().makeTranslation(1.66, 1.08, side * .25)));
      // 6 chân đốt
      [.42, .18, -.06].forEach((x, i) =>
        gs.push(tube([[x, -.12, side * .18], [x - .12, -.55, side * .42], [x - .3 - i * .08, -.95, side * .5]], .035, '#1c1410', .02)));
    }
    // vòi hút cuộn xoắn
    const prob: V3[] = [];
    for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 4.2, r = .2 - i * .009; prob.push([1.02 + Math.cos(a) * r, .02 + Math.sin(a) * r, .14]); }
    gs.push(tube(prob, .028, '#3a2410', .02));
    return merge(gs);
  }, []);
  const fore = useMemo(() => butterflyWing(true, 1), []);
  const hind = useMemo(() => butterflyWing(false, 1), []);
  const fuzz = useMemo(() => fur(.3, .16, .5, .3, .26, 60, ['#4a3421', '#6e4a2b'], .22), []);
  const tilt = .25 + (1 - open) * 1.15;
  return <group position={p} scale={s}><mesh geometry={geo} material={MAT.body} /><Cards items={fuzz} />
    {[1, -1].map(side => <group key={side} position={[.28, .32, side * .12]} rotation={[side * tilt, 0, .12]}>
      <mesh geometry={fore} material={MAT.wing} scale={[1, 1, side]} rotation={[0, side > 0 ? 0 : Math.PI, 0]} />
      <mesh geometry={hind} material={MAT.wing} position={[-.12, -.08, -.02]} rotation={[0, side > 0 ? 0 : Math.PI, 0]} />
    </group>)}
    <Eye p={[.88, .34, .16]} r={.09} /><Eye p={[.88, .34, -.16]} r={.09} /></group>;
};
/** Trứng bướm trên lá: chùm trứng gân dọc */
export const ButterflyEggs: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => {
  const geo = useMemo(() => {
    const gs: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 14; i++) {
      const x = (noise(i, 1) - .5) * 1.5, z = (noise(i, 7) - .5) * .8;
      gs.push(lathe([[.02, 0], [.11, .04], [.13, .18], [.1, .34], [.04, .44], [.01, .48]], '#f7e8b8',
        v => Math.sin(Math.atan2(v.z, v.x) * 12) > .4 ? '#e8d28f' : '#fbf0cd')
        .applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0, z)));
    }
    return merge(gs);
  }, []);
  return <mesh position={p} scale={s} geometry={geo} material={MAT.glossy} />;
};

/* ---------- nòng nọc -> ếch (thyroxine) ---------- */
export const TadpoleReal: React.FC<{ p?: V3; s?: number; legs?: number }> = ({ p = [0, 0, 0], s = 1, legs = 0 }) => {
  const geo = useMemo(() => {
    const gs: THREE.BufferGeometry[] = [];
    gs.push(loft([[-1.9, .05, .03, .02], [-1.55, .06, .16, .05], [-1.1, .08, .3, .09], [-.6, .1, .4, .16], [-.1, .12, .46, .3], [.35, .14, .44, .34], [.72, .14, .34, .27], [1.0, .1, .18, .15], [1.12, .06, .06, .05]], '#4a5d3a',
      v => v.x < -.55 ? '#6b7d4f' : (noise(v.x * 9, v.y * 9) > .58 ? '#5d7046' : '#435434'), 20));
    // vây đuôi màng mỏng trên/dưới trục cơ
    const fin = new THREE.Shape();
    fin.moveTo(-.55, .18); fin.quadraticCurveTo(-1.3, .55, -1.95, .08); fin.quadraticCurveTo(-1.3, -.38, -.55, -.14); fin.closePath();
    const fg = new THREE.ShapeGeometry(fin, 12);
    gs.push(paint(fg, '#a8b98a', .18, v => noise(v.x * 10, v.y * 10) > .6 ? '#c4d4a8' : '#93a878'));
    if (legs > 0) for (const side of [-1, 1]) {
      gs.push(tube([[-.35, -.18, side * .26], [-.72, -.5, side * .44], [-.55, -.82, side * .5]], .07, '#4a5d3a', .04));
      if (legs > 1) gs.push(tube([[.42, -.2, side * .28], [.62, -.55, side * .46], [.85, -.8, side * .5]], .055, '#4a5d3a', .035));
    }
    return merge(gs);
  }, [legs]);
  return <group position={p} scale={s}><mesh geometry={geo} material={MAT.wet} />
    <Eye p={[.78, .3, .22]} r={.07} /><Eye p={[.78, .3, -.22]} r={.07} /></group>;
};
export const FrogReal: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => {
  const geo = useMemo(() => {
    const gs: THREE.BufferGeometry[] = [];
    gs.push(loft([[-1.05, .28, .08, .07], [-.85, .3, .42, .38], [-.4, .34, .58, .52], [.1, .4, .6, .54], [.55, .48, .52, .47], [.92, .52, .4, .38], [1.18, .46, .24, .24], [1.32, .4, .08, .08]], '#4d7a35',
      v => v.y < .12 ? '#e8e4c8' : (noise(v.x * 8, v.y * 8 + v.z * 6) > .6 ? '#3d6128' : '#598a3f'), 24));
    for (const side of [-1, 1]) {
      // đùi sau gấp chữ Z + bàn chân màng dài
      gs.push(tube([[-.7, .18, side * .42], [-1.25, .05, side * .72], [-.72, -.42, side * .8]], .17, '#4d7a35', .11));
      gs.push(tube([[-.72, -.42, side * .8], [-.15, -.62, side * .84]], .09, '#598a3f', .06));
      for (let toe = 0; toe < 4; toe++)
        gs.push(seg([-.15, -.64, side * .84], [.28, -.68, side * (.62 + toe * .16)], .04, .018, '#6fa34c'));
      // chân trước
      gs.push(tube([[.55, .05, side * .4], [.68, -.42, side * .52], [.85, -.66, side * .56]], .09, '#598a3f', .06));
      for (let toe = 0; toe < 3; toe++)
        gs.push(seg([.85, -.68, side * .56], [1.12, -.7, side * (.44 + toe * .13)], .032, .015, '#6fa34c'));
      // màng nhĩ sau mắt
      gs.push(lathe([[.02, 0], [.16, .02], [.2, .06]], '#3d6128')
        .applyMatrix4(new THREE.Matrix4().makeRotationX(side * Math.PI / 2).setPosition(.62, .62, side * .42)));
    }
    return merge(gs);
  }, []);
  return <group position={p} scale={s}><mesh geometry={geo} material={MAT.wet} />
    <Eye p={[.88, .82, .3]} r={.13} /><Eye p={[.88, .82, -.3]} r={.13} /></group>;
};

/* ---------- xương dài cắt dọc: đầu xương, đĩa sụn tăng trưởng, tuỷ ---------- */
export const LongBoneReal: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => {
  const geo = useMemo(() => {
    const gs: THREE.BufferGeometry[] = [];
    // nửa xương cắt dọc (lathe nửa cung): đầu phình, thân hẹp, mặt cắt thấy tuỷ
    const prof: [number, number][] = [[.02, -1.9], [.34, -1.86], [.52, -1.62], [.46, -1.3], [.3, -.9], [.27, -.2], [.27, .6], [.32, 1.05], [.5, 1.38], [.56, 1.66], [.4, 1.88], [.02, 1.98]];
    gs.push(lathe(prof, '#efe3cc', v => noise(v.x * 10, v.y * 10) > .62 ? '#e0cfa8' : '#f4ead4', Math.PI * .5, Math.PI));
    // tuỷ vàng trong thân + xương xốp đầu xương
    gs.push(lathe([[.02, -1.55], [.3, -1.45], [.24, -1.0], [.18, -.2], [.18, .7], [.26, 1.2], [.34, 1.5], [.02, 1.68]], '#e8b84b',
      v => (v.y > 1.15 || v.y < -1.25) ? (noise(v.x * 22, v.y * 22) > .5 ? '#d9a441' : '#f2d492') : '#eebd55', Math.PI * .5, Math.PI));
    // đĩa sụn tăng trưởng xanh trong gần hai đầu
    for (const y of [1.28, -1.22])
      gs.push(lathe([[.3, y - .07], [.44, y - .04], [.46, y + .04], [.3, y + .08]], '#7fb6c9', undefined, Math.PI * .5, Math.PI));
    return merge(gs);
  }, []);
  return <mesh position={p} scale={s} geometry={geo} material={MAT.glossy} />;
};
