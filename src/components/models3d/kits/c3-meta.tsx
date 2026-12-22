import React, { useMemo } from 'react';
import * as THREE from 'three';
/** Kit biến thái cụm 3: thân loft một lưới liền + vân màu theo đỉnh,
 *  cánh mỏng có gân/hoa văn texture. Không ellipsoid/capsule/torus. */
export type V3 = [number, number, number];
const noise = (x: number, y: number) => .5 + .28 * Math.sin(x * 3.1 + y * 5.3) + .22 * Math.sin(x * 7.7 - y * 4.1 + 1.7);
const MAT = {
  body: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .62, sheen: .55, sheenRoughness: .6, sheenColor: new THREE.Color('#fff2dd'), envMapIntensity: .7 }),
  glossy: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .3, clearcoat: .7, clearcoatRoughness: .32, envMapIntensity: .95 }),
  wet: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .22, clearcoat: .95, clearcoatRoughness: .25, envMapIntensity: 1 }),
  eye: new THREE.MeshPhysicalMaterial({ color: '#17100b', roughness: .08, clearcoat: 1, envMapIntensity: 1.2 }),
  fin: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .35, transparent: true, opacity: .62, side: THREE.DoubleSide, depthWrite: false, clearcoat: .5 }),
  glass: new THREE.MeshPhysicalMaterial({ color: '#cfe9f5', roughness: .08, transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false }),
  frame: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .45, metalness: .35, envMapIntensity: .8 }),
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
/** loft dọc trục X: profile [x, cy, ry, rz]; cz lệch trục z tuỳ chọn */
function loft(profile: number[][], c: string, fn?: (p: THREE.Vector3) => string, radial = 22) {
  const pos: number[] = [], idx: number[] = [];
  profile.forEach(([x, cy, ry, rz, cz = 0], ri) => {
    for (let j = 0; j < radial; j++) {
      const th = j / radial * Math.PI * 2, rr = 1 + .02 * Math.sin(th * 7 + x * 9);
      pos.push(x, cy + Math.sin(th) * ry * rr, cz + Math.cos(th) * rz * rr);
      if (ri) { const A = (ri - 1) * radial + j, B = (ri - 1) * radial + (j + 1) % radial, C = ri * radial + j, D = ri * radial + (j + 1) % radial; idx.push(A, C, B, B, C, D); }
    }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals(); return paint(g, c, .13, fn);
}
function seg(a: V3, b: V3, r1: number, r2: number, c: string, radial = 10) {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), ax = vb.clone().sub(va).normalize();
  const h = Math.abs(ax.y) < .9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const u = new THREE.Vector3().crossVectors(ax, h).normalize(), v = new THREE.Vector3().crossVectors(ax, u).normalize();
  const pos: number[] = [], idx: number[] = [];
  [[va, r1], [va.clone().lerp(vb, .5), (r1 + r2) / 2], [vb, r2]].forEach(([ctr, r]: any, ri) => {
    for (let j = 0; j < radial; j++) {
      const th = j / radial * Math.PI * 2;
      const pt = ctr.clone().addScaledVector(u, Math.cos(th) * r * (1 + .05 * Math.sin(th * 5 + ri))).addScaledVector(v, Math.sin(th) * r);
      pos.push(pt.x, pt.y, pt.z);
      if (ri) { const A = (ri - 1) * radial + j, B = (ri - 1) * radial + (j + 1) % radial, C = ri * radial + j, D = ri * radial + (j + 1) % radial; idx.push(A, C, B, B, C, D); }
    }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals(); return paint(g, c, .12);
}
function tube(pts: V3[], r: number, c: string, r2?: number) {
  const gs: THREE.BufferGeometry[] = [];
  for (let i = 0; i < pts.length - 1; i++) gs.push(seg(pts[i], pts[i + 1], r * (1 - i * .1), (r2 ?? r) * (1 - (i + 1) * .1), c, 8));
  return merge(gs);
}
const Eye: React.FC<{ p: V3; r?: number; c?: string }> = ({ p, r = .07, c }) => (
  <group position={p}>
    <mesh geometry={useMemo(() => paint(new THREE.IcosahedronGeometry(r, 2), c ?? '#17100b', .05), [r, c])} material={c ? MAT.glossy : MAT.eye} />
    <mesh position={[r * .35, r * .42, r * .72]} geometry={useMemo(() => paint(new THREE.IcosahedronGeometry(r * .27, 1), '#ffffff', 0), [r])} material={MAT.glossy} />
  </group>);

/* ---------- Sâu bướm vua (monarch): sọc đen–trắng–vàng, râu xúc giác ---------- */
export const CaterpillarReal: React.FC<{ p?: V3; s?: number; rotY?: number }> = ({ p = [0, 0, 0], s = 1, rotY = 0 }) => {
  const geo = useMemo(() => {
    const prof: number[][] = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, x = -1.35 + u * 2.7;
      const taper = Math.sin(Math.PI * Math.min(1, .12 + u * .92)) ** .55;
      const segBulge = 1 + .075 * Math.sin(u * Math.PI * 2 * 11);
      const r = .3 * taper * segBulge + .015;
      prof.push([x, Math.sin(u * 2.4) * .1 + u * u * .22, r, r * .94]);
    }
    const gs = [loft(prof, '#f5d90a', v => {
      const band = ((v.x + 1.35) / 2.7 * 11) % 1;
      if (v.y < -.12) return '#e8e3c8';
      return band < .34 ? '#1c1c22' : band < .55 ? '#f7f3e2' : '#f5c90a';
    }, 26)];
    // đầu đen sọc trắng + hàm
    gs.push(loft([[1.28, .24, .2, .19], [1.48, .3, .23, .21], [1.64, .32, .15, .14], [1.72, .3, .05, .05]], '#1c1c22',
      v => Math.abs(v.z) > .12 ? '#f7f3e2' : '#26262e', 20));
    // râu xúc giác đen trước + sau (đặc trưng sâu bướm vua)
    for (const sd of [-1, 1]) {
      gs.push(tube([[1.42, .48, sd * .12], [1.62, .86, sd * .2], [1.7, 1.14, sd * .24]], .028, '#17171c', .01));
      gs.push(tube([[-1.28, .18, sd * .1], [-1.52, .52, sd * .16], [-1.6, .78, sd * .2]], .024, '#17171c', .009));
      // 3 đôi chân ngực thật gần đầu
      [1.05, .82, .6].forEach((x, i) => gs.push(tube([[x, -.08 + i * .02, sd * .2], [x + .06, -.34, sd * .3], [x + .16, -.48, sd * .32]], .04, '#26262e', .018)));
      // 4 đôi chân giả bụng + chân hậu môn
      [.18, -.2, -.58, -.94].forEach(x => gs.push(tube([[x, -.2, sd * .2], [x - .03, -.46, sd * .27]], .075, '#e8e3c8', .085)));
      gs.push(tube([[-1.28, -.12, sd * .16], [-1.38, -.4, sd * .24]], .07, '#e8e3c8', .08));
    }
    return merge(gs);
  }, []);
  return <group position={p} scale={s} rotation={[0, rotY, 0]}><mesh geometry={geo} material={MAT.glossy} /></group>;
};

/* ---------- Nhộng bướm vua: xanh ngọc, đai chấm vàng, vỏ cánh ---------- */
export const ChrysalisReal: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => {
  const geo = useMemo(() => {
    const prof: number[][] = [];
    const shape: [number, number][] = [[0, .03], [.14, .3], [.34, .46], [.55, .52], [.74, .47], [.88, .34], [.97, .17], [1, .04]];
    shape.forEach(([u, r]) => prof.push([-u * 1.7, -u * .12, r * .92, r * .8]));
    const gs = [loft(prof, '#57b06a', v => {
      const u = -v.x / 1.7;
      if (u > .8) return '#3f8a52';
      return noise(v.x * 6, v.y * 6) > .66 ? '#79c47e' : '#4da563';
    }, 26)];
    // gờ vỏ cánh hai bên + đường gân cánh mờ
    for (const sd of [-1, 1]) {
      gs.push(tube([[-.25, .34, sd * .3], [-.8, .3, sd * .42], [-1.35, .05, sd * .34], [-1.62, -.14, sd * .14]], .035, '#3f8a52', .015));
      gs.push(tube([[-.35, .1, sd * .44], [-.95, .02, sd * .46], [-1.5, -.18, sd * .26]], .02, '#79c47e', .01));
      // chấm vàng đai giữa
      for (let i = 0; i < 4; i++) {
        const a = .5 + i * .55;
        gs.push(loft([[0, 0, .045, .04], [.07, 0, .05, .045], [.13, 0, .02, .02]], '#e9c33c')
          .applyMatrix4(new THREE.Matrix4().makeTranslation(-.72 - i * .05, Math.sin(a) * .48, sd * Math.cos(a) * .4)));
      }
    }
    // cuống treo + đệm tơ
    gs.push(tube([[.02, .02, 0], [.3, .3, 0], [.52, .52, 0]], .045, '#2f6b3e', .03));
    gs.push(tube([[.52, .52, 0], [.66, .72, .06]], .09, '#f3ead8', .05));
    return merge(gs);
  }, []);
  return <group position={p} scale={s} rotation={[0, 0, -1.15]}><mesh geometry={geo} material={MAT.glossy} /></group>;
};

/* ---------- Cánh bướm: phiến mỏng viền thật + texture gân/đốm ---------- */
let wingTexCache: THREE.CanvasTexture | null = null;
function monarchTex() {
  if (wingTexCache) return wingTexCache;
  const cv = document.createElement('canvas'); cv.width = cv.height = 512;
  const g = cv.getContext('2d')!;
  const grad = g.createRadialGradient(40, 256, 30, 40, 256, 520);
  grad.addColorStop(0, '#f59e0b'); grad.addColorStop(.55, '#ea7c1e'); grad.addColorStop(1, '#c2570f');
  g.fillStyle = grad; g.fillRect(0, 0, 512, 512);
  // gân đen toả từ gốc cánh
  g.strokeStyle = '#1c1410'; g.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const a = -1.15 + i * .29; g.lineWidth = 13 - Math.abs(i - 4);
    g.beginPath(); g.moveTo(18, 256);
    g.quadraticCurveTo(240, 256 + Math.sin(a) * 190, 512, 256 + Math.sin(a) * 330); g.stroke();
  }
  // viền đen + đốm trắng hai hàng
  g.fillStyle = '#17110d';
  g.beginPath(); g.ellipse(560, 256, 190, 330, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fdf6e8';
  for (let i = 0; i < 11; i++) {
    const a = -1.25 + i * .25;
    g.beginPath(); g.arc(452 + Math.cos(a) * 6, 256 + Math.sin(a) * 268, 13, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(408, 256 + Math.sin(a) * 232, 9, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  wingTexCache = t; return t;
}
function wingGeo(fore: boolean) {
  // outline cánh trong mặt XY, gốc ở (0,0), ngọn +X
  const pts: [number, number][] = fore
    ? [[0, .1], [.5, .62], [1.15, .95], [1.75, .92], [2.05, .55], [1.95, .05], [1.55, -.32], [.9, -.42], [.35, -.3], [0, -.12]]
    : [[0, .08], [.55, .34], [1.15, .3], [1.5, -.05], [1.42, -.55], [1.0, -.92], [.45, -.95], [.1, -.6], [0, -.2]];
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const cx = .85, cy = fore ? .18 : -.28;
  pos.push(cx, cy, .05); uv.push(cx / 2.1, (cy + 1) / 2);
  pts.forEach(([x, y]) => { pos.push(x, y, Math.sin(x * 1.4) * .05 - Math.abs(y) * .04); uv.push(x / 2.1, (y + 1) / 2); });
  for (let i = 0; i < pts.length; i++) idx.push(0, 1 + i, 1 + (i + 1) % pts.length);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
export const ButterflyReal: React.FC<{ p?: V3; s?: number; flap?: number }> = ({ p = [0, 0, 0], s = 1, flap = .25 }) => {
  const body = useMemo(() => {
    const gs = [loft([[-1.15, -.05, .05, .05], [-.8, 0, .17, .15], [-.35, .06, .24, .21], [.1, .12, .27, .24], [.45, .2, .24, .22], [.68, .28, .2, .19], [.85, .34, .13, .12]], '#211a16',
      v => noise(v.x * 16, v.y * 16 + v.z * 9) > .72 ? '#f7f3e2' : '#211a16', 20)];
    for (const sd of [-1, 1]) {
      // râu đầu chùy
      gs.push(tube([[.8, .46, sd * .09], [1.18, .86, sd * .2], [1.42, 1.05, sd * .27]], .024, '#17110d', .016));
      gs.push(loft([[0, 0, .03, .03], [.12, .05, .055, .05], [.2, .09, .02, .02]], '#17110d')
        .applyMatrix4(new THREE.Matrix4().makeTranslation(1.4, 1.03, sd * .27)));
      // 6 chân có đốt gắn ngực, xoè xuống bám hoa/lá
      [.42, .18, -.06].forEach((x, i) => {
        gs.push(tube([[x, -.05, sd * .18], [x + .14 - i * .18, -.42, sd * .48], [x + .3 - i * .3, -.78, sd * .62], [x + .44 - i * .34, -.92, sd * .66]], .032, '#211a16', .013));
      });
    }
    // vòi hút cuộn
    const coil: V3[] = [];
    for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 3.4, r = .17 - i * .007; coil.push([.92 + Math.cos(a) * r, .08 + Math.sin(a) * r, .1]); }
    gs.push(tube(coil, .026, '#2c211a', .014));
    return merge(gs);
  }, []);
  const fore = useMemo(() => wingGeo(true), []), hind = useMemo(() => wingGeo(false), []);
  const wingMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    map: monarchTex(), roughness: .58, side: THREE.DoubleSide, sheen: .7,
    sheenColor: new THREE.Color('#ffb26b'), envMapIntensity: .65,
  }), []);
  return (
    <group position={p} scale={s} rotation={[-.18, 0, .1]}>
      {/* cánh xoè trong mặt phẳng màn hình phía trên thân (kiểu tranh SGK):
          cánh trước hướng lên–sau, cánh sau hướng xuống–sau, hai lớp gần/xa */}
      {[-1, 1].map(sd => (
        <group key={sd} position={[.3, .24, sd * .13]} rotation={[0, sd * flap, 0]}>
          <mesh geometry={fore} material={wingMat} rotation={[0, 0, 2.42]} />
          <mesh geometry={hind} material={wingMat} position={[-.06, -.08, -.02]} rotation={[0, 0, 3.72]} scale={.94} />
        </group>
      ))}
      <mesh geometry={body} material={MAT.glossy} />
      <Eye p={[.78, .4, .15]} r={.11} /><Eye p={[.78, .4, -.15]} r={.11} />
    </group>
  );
};

/* ---------- Nòng nọc: thân + đuôi vây liền, miệng, lỗ thở ---------- */
export const TadpoleReal: React.FC<{ p?: V3; s?: number; legs?: number }> = ({ p = [0, 0, 0], s = 1, legs = 0 }) => {
  const geo = useMemo(() => {
    const gs = [loft([[-.35, 0, .2, .17], [-.05, .04, .42, .36], [.35, .08, .5, .43], [.72, .08, .44, .4], [.98, .04, .3, .3], [1.12, 0, .12, .14]], '#4a5a33',
      v => v.y < -.14 ? '#c9c39a' : noise(v.x * 9, v.y * 9 + v.z * 7) > .6 ? '#5d703f' : '#3e4f2b', 24)];
    // cơ đuôi thuôn dần từ thân
    gs.push(loft([[-.3, 0, .19, .13], [-.9, -.04, .15, .09], [-1.5, -.02, .1, .055], [-2.05, .04, .045, .025], [-2.3, .08, .012, .01]], '#55663a',
      v => noise(v.x * 12, v.y * 12) > .62 ? '#6b7f47' : '#47582f', 16));
    if (legs > 0) for (const sd of [-1, 1]) {
      // chân sau mọc dần: đùi–cẳng–bàn ngón
      gs.push(tube([[-.28, -.22, sd * .3], [-.62, -.5, sd * .48], [-.5, -.86, sd * .55]], .09 * legs + .02, '#5d703f', .05));
      [-.12, 0, .12].forEach(dz => gs.push(tube([[-.5, -.86, sd * .55], [-.28, -1.04, sd * (.55 + dz)]], .026, '#6b7f47', .01)));
    }
    return merge(gs);
  }, [legs]);
  const fin = useMemo(() => {
    const pos: number[] = [], idx: number[] = [], N = 22;
    for (let i = 0; i <= N; i++) {
      const u = i / N, x = -.25 - u * 2.05;
      const h = .34 * Math.sin(Math.PI * Math.min(1, .15 + u * .95)) ** .7 + .02;
      pos.push(x, h, 0, x, -h * .92, 0);
      if (i) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx); g.computeVertexNormals();
    return paint(g, '#8a9a5e', .16, v => noise(v.x * 8, v.y * 8) > .6 ? '#a8b878' : '#75854e');
  }, []);
  return (
    <group position={p} scale={s}>
      <mesh geometry={fin} material={MAT.fin} />
      <mesh geometry={geo} material={MAT.wet} />
      <Eye p={[.72, .34, .3]} r={.09} /><Eye p={[.72, .34, -.3]} r={.09} />
      {/* miệng đĩa hút + lỗ thở bên trái */}
      <mesh geometry={useMemo(() => paint(new THREE.IcosahedronGeometry(.13, 1), '#2f3d22', .1), [])}
        material={MAT.glossy} position={[1.08, -.16, 0]} scale={[.7, .8, 1]} />
    </group>
  );
};

/* ---------- Châu chấu non / trưởng thành (cánh ngắn ↔ cánh dài) ---------- */
export const GrasshopperReal: React.FC<{ p?: V3; s?: number; adult?: boolean }> = ({ p = [0, 0, 0], s = 1, adult }) => {
  const geo = useMemo(() => {
    const gs: THREE.BufferGeometry[] = [];
    // bụng phân đốt thuôn về sau, đầu ở +X
    const prof: number[][] = [];
    for (let i = 0; i <= 26; i++) {
      const u = i / 26, x = -1.55 + u * 2.1;
      const r = (.1 + .3 * Math.sin(Math.PI * Math.min(1, .18 + u * .9)) ** .8) * (1 + .05 * Math.sin(u * Math.PI * 2 * 8));
      prof.push([x, u * .18, r, r * .82]);
    }
    gs.push(loft(prof, '#7d9448', v => {
      const band = ((v.x + 1.55) / 2.1 * 8) % 1;
      return v.y < -.12 ? '#c2c98e' : band < .18 ? '#5d7038' : noise(v.x * 8, v.y * 8) > .64 ? '#93a95c' : '#7d9448';
    }, 22));
    // ngực yên ngựa + đầu dốc
    gs.push(loft([[.42, .16, .36, .3], [.72, .3, .42, .34], [.98, .38, .36, .3]], '#6b843f',
      v => v.y > .55 ? '#93a95c' : '#617a39', 20));
    gs.push(loft([[.92, .34, .3, .26], [1.16, .42, .34, .27], [1.34, .3, .24, .2], [1.42, .12, .13, .12]], '#7d9448',
      v => Math.abs(v.z) < .08 && v.y > .4 ? '#5d7038' : '#7d9448', 20));
    for (const sd of [-1, 1]) {
      gs.push(tube([[1.24, .68, sd * .1], [1.72, 1.18, sd * .18], [2.06, 1.42, sd * .24]], .026, '#4d5c2e', .01));
      // chân nhảy: đùi phình to gấp lên, cẳng mảnh gai, bàn
      gs.push(loft([[.55, .05, .17, .13, sd * .3], [.05, .42, .24, .16, sd * .38], [-.62, .62, .17, .12, sd * .42], [-1.0, .58, .08, .07, sd * .44]], '#87a04e',
        v => v.y > .45 ? '#a8bc72' : '#718c40', 16));
      gs.push(tube([[-1.0, .58, sd * .44], [-.72, -.3, sd * .5], [-.6, -.92, sd * .54]], .045, '#5d7038', .022));
      gs.push(tube([[-.6, -.92, sd * .54], [-.28, -1.0, sd * .56]], .03, '#4d5c2e', .014));
      // chân trước + giữa
      gs.push(tube([[.88, -.08, sd * .24], [1.06, -.52, sd * .42], [1.22, -.94, sd * .5]], .045, '#617a39', .02));
      gs.push(tube([[.5, -.14, sd * .28], [.42, -.58, sd * .5], [.56, -.96, sd * .58]], .048, '#617a39', .02));
    }
    return merge(gs);
  }, []);
  const wing = useMemo(() => {
    // cánh xếp dọc lưng: non = mầm cánh ngắn, trưởng thành = dài quá bụng
    const L = adult ? 2.5 : .95, pos: number[] = [], idx: number[] = [], N = 18;
    for (let i = 0; i <= N; i++) {
      const u = i / N, x = .78 - u * L, w = (adult ? .34 : .26) * Math.sin(Math.PI * Math.min(1, .12 + u * .95)) ** .65;
      pos.push(x, .52 - u * .3, -w, x, .58 - u * .3, 0, x, .52 - u * .3, w);
      if (i) { const a = (i - 1) * 3; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx); g.computeVertexNormals();
    return paint(g, '#a9b06b', .14, v => Math.abs(v.z) < .05 ? '#8a9455' : '#b3ba7d');
  }, [adult]);
  return (
    <group position={p} scale={s}>
      <mesh geometry={geo} material={MAT.glossy} />
      <mesh geometry={wing} material={MAT.fin} />
      <Eye p={[1.2, .52, .2]} r={.13} c="#7a4a26" /><Eye p={[1.2, .52, -.2]} r={.13} c="#7a4a26" />
    </group>
  );
};

/* ---------- Hộp nuôi thoáng: khung + kính trong + nắp lưới ---------- */
export const RearingBox: React.FC<{ p?: V3; w?: number; h?: number; d?: number }> = ({ p = [0, 0, 0], w = 6.4, h = 4.4, d = 2.2 }) => {
  const frame = useMemo(() => {
    const gs: THREE.BufferGeometry[] = [], x = w / 2, y = h / 2, z = d / 2, r = .055;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) gs.push(seg([sx * x, -y, sz * z], [sx * x, y, sz * z], r, r, '#5b7a68'));
    for (const sy of [-1, 1]) for (const sz of [-1, 1]) gs.push(seg([-x, sy * y, sz * z], [x, sy * y, sz * z], r, r, '#5b7a68'));
    for (const sy of [-1, 1]) for (const sx of [-1, 1]) gs.push(seg([sx * x, sy * y, -z], [sx * x, sy * y, z], r, r, '#5b7a68'));
    // nắp lưới thoáng khí
    for (let i = 1; i < 12; i++) gs.push(seg([-x + i * w / 12, y, -z], [-x + i * w / 12, y, z], .014, .014, '#8aa894'));
    for (let i = 1; i < 5; i++) gs.push(seg([-x, y, -z + i * d / 5], [x, y, -z + i * d / 5], .014, .014, '#8aa894'));
    return merge(gs);
  }, [w, h, d]);
  const pane = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, h); return g;
  }, [w, h]);
  return (
    <group position={p}>
      <mesh geometry={frame} material={MAT.frame} />
      <mesh geometry={pane} material={MAT.glass} position={[0, 0, -d / 2]} />
      <mesh geometry={useMemo(() => new THREE.PlaneGeometry(w, d), [w, d])} material={MAT.glass}
        position={[0, -h / 2, 0]} rotation={[-Math.PI / 2, 0, 0]} />
    </group>
  );
};

/* ---------- Mặt nước ao + lá sen + gợn sóng ---------- */
export const PondReal: React.FC<{ p?: V3; w?: number }> = ({ p = [0, 0, 0], w = 6.6 }) => {
  const geo = useMemo(() => {
    const pos: number[] = [], idx: number[] = [], NX = 30, NZ = 12;
    for (let i = 0; i <= NX; i++) for (let j = 0; j <= NZ; j++) {
      const x = (i / NX - .5) * w, z = (j / NZ - .5) * 2.4;
      pos.push(x, Math.sin(x * 2.2 + z * 3) * .035, z);
      if (i && j) { const a = (i - 1) * (NZ + 1) + j - 1, b = i * (NZ + 1) + j - 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx); g.computeVertexNormals();
    return paint(g, '#5db8d6', .1, v => noise(v.x * 3, v.z * 3) > .62 ? '#8fd4ea' : '#4aa8c8');
  }, [w]);
  const ripples = useMemo(() => {
    const gs: THREE.BufferGeometry[] = [];
    [[-1.8, .3, .55], [.6, -.4, .8], [2.3, .35, .45]].forEach(([cx, cz, R]) => {
      const pts: V3[] = [];
      for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2; pts.push([cx + Math.cos(a) * R, .045, cz + Math.sin(a) * R * .42]); }
      for (let i = 0; i < 28; i++) gs.push(seg(pts[i], pts[i + 1], .016, .016, '#dff4fb', 6));
    });
    return merge(gs);
  }, []);
  return (
    <group position={p}>
      <mesh geometry={geo} material={new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .16, transparent: true, opacity: .82, clearcoat: .8, depthWrite: false })} />
      <mesh geometry={ripples} material={MAT.body} />
    </group>
  );
};
export const LilyPad: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => {
  const geo = useMemo(() => {
    const pos: number[] = [0, .03, 0], idx: number[] = [], N = 30;
    for (let i = 0; i <= N; i++) {
      const a = .32 + i / N * (Math.PI * 2 - .64), r = .85 * (1 + .05 * Math.sin(a * 7));
      pos.push(Math.cos(a) * r, .05 + Math.abs(Math.sin(a)) * .07, Math.sin(a) * r * .8);
      if (i) idx.push(0, i, i + 1);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx); g.computeVertexNormals();
    return paint(g, '#3e8a4e', .13, v => Math.hypot(v.x, v.z) < .3 ? '#57a864' : '#357a43');
  }, []);
  return <mesh position={p} scale={s} geometry={geo}
    material={new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .42, clearcoat: .45, side: THREE.DoubleSide })} />;
};

/* ---------- Bảng ghi quan sát: giấy kẻ bảng thật + thước ---------- */
let recordTexCache: THREE.CanvasTexture | null = null;
function recordTex() {
  if (recordTexCache) return recordTexCache;
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 640;
  const g = cv.getContext('2d')!;
  g.fillStyle = '#fdfbf4'; g.fillRect(0, 0, 512, 640);
  g.fillStyle = '#166534'; g.font = 'bold 34px sans-serif'; g.fillText('BẢN GHI QUAN SÁT', 92, 52);
  const rows = [['Ngày', 'Giai đoạn', 'Dài (cm)'], ['1', 'Sâu ăn lá', '2,1'], ['5', 'Lột xác', '3,4'], ['9', 'Hoá nhộng', '—'], ['19', 'Bướm nở', '—']];
  rows.forEach((r, i) => {
    const y = 92 + i * 74;
    g.fillStyle = i === 0 ? '#dcfce7' : i % 2 ? '#f4f7ee' : '#ffffff'; g.fillRect(36, y, 440, 66);
    g.strokeStyle = '#9db8a4'; g.lineWidth = 2; g.strokeRect(36, y, 440, 66);
    g.beginPath(); g.moveTo(150, y); g.lineTo(150, y + 66); g.moveTo(360, y); g.lineTo(360, y + 66); g.stroke();
    g.fillStyle = '#243528'; g.font = (i === 0 ? 'bold ' : '') + '30px sans-serif';
    g.fillText(r[0], 58, y + 44); g.fillText(r[1], 170, y + 44); g.fillText(r[2], 392, y + 44);
  });
  // thước cm cạnh bảng
  g.fillStyle = '#f5d90a'; g.fillRect(36, 500, 440, 44);
  g.fillStyle = '#243528'; g.font = '22px sans-serif';
  for (let i = 0; i <= 10; i++) { g.fillRect(46 + i * 42, 500, 3, i % 5 === 0 ? 30 : 18); g.fillText(String(i), 40 + i * 42, 580); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  recordTexCache = t; return t;
}
export const RecordBoard: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s} rotation={[0, -.14, 0]}>
    <mesh geometry={useMemo(() => new THREE.PlaneGeometry(2.15, 2.7), [])}
      material={useMemo(() => new THREE.MeshPhysicalMaterial({ map: recordTex(), roughness: .8, side: THREE.DoubleSide }), [])} />
    <mesh geometry={useMemo(() => merge([
      seg([-1.1, -1.38, -.03], [1.1, -1.38, -.03], .045, .045, '#8a6a42'),
      seg([-1.1, 1.38, -.03], [1.1, 1.38, -.03], .045, .045, '#8a6a42'),
      seg([-1.1, -1.38, -.03], [-1.1, 1.38, -.03], .045, .045, '#8a6a42'),
      seg([1.1, -1.38, -.03], [1.1, 1.38, -.03], .045, .045, '#8a6a42'),
    ]), [])} material={MAT.body} />
  </group>
);
/** cành cây có vỏ vân + chồi lá, để nhộng treo / sâu bám */
export const TwigReal: React.FC<{ p?: V3; s?: number; rotZ?: number }> = ({ p = [0, 0, 0], s = 1, rotZ = 0 }) => {
  const geo = useMemo(() => merge([
    tube([[-2.2, -.5, 0], [-.8, -.12, .06], [.7, .22, -.04], [2.1, .62, 0]], .13, '#6e4f30', .05),
    tube([[.2, .08, 0], [.85, .62, .18], [1.25, 1.05, .26]], .06, '#7d5a38', .025),
    tube([[-.9, -.18, 0], [-1.45, .3, -.2]], .055, '#7d5a38', .022),
  ]), []);
  return <group position={p} scale={s} rotation={[0, 0, rotZ]}><mesh geometry={geo} material={MAT.body} /></group>;
};
