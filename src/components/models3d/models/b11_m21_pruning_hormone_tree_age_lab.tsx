import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, BoxM, M, Damp, kf } from '../engine';
import { LeafReal, PotReal, SoilBlock, PaperSheet } from '../kits/plant';

/* Bài 21 thực hành — đợt 3: cây lá gân thật, kéo cắt cành kim loại
   đùn có lưỡi cong/pivot/lò xo/tay cầm bọc, cành giâm rễ phân nhánh,
   khúc gỗ mặt cắt vòng năm vân thật + vỏ nứt + kính lúp, sổ/biểu đồ.
   R4: không cơ quan người nên không dùng HRA/BodyParts3D. */

type V3 = [number, number, number];
import { RealPlant } from '../kits/canh-that';
const parts: ModelDef['parts'] = [
  { id: 'pruning', nameVi: 'Bấm ngọn, tỉa cành', nameEn: 'Pruning', ipa: '/ˈpruːnɪŋ/', color: '#16a34a', stages: [0], descVi: 'Cắt đỉnh ngọn trên một mắt lá và tỉa cành yếu để phá ưu thế ngọn, tạo tán rậm.', descEn: 'Cut the shoot tip above a node and remove weak branches.' },
  { id: 'apical_dominance', nameVi: 'Ưu thế ngọn', nameEn: 'Apical dominance', ipa: '/ˈeɪpɪkl ˈdɒmɪnəns/', color: '#db2777', stages: [0], descVi: 'Auxin từ đỉnh ngọn vận chuyển xuống ức chế chồi bên; bấm ngọn loại bỏ nguồn auxin này.', descEn: 'Auxin from the tip suppresses side buds.' },
  { id: 'side_buds', nameVi: 'Chồi bên phát triển', nameEn: 'Growing side buds', ipa: '/saɪd bʌdz/', color: '#65a30d', stages: [0, 3], descVi: 'Sau bấm ngọn, chồi bên mọc nhiều, tán xoè, nhiều cành mang hoa và quả.', descEn: 'Side buds grow after pruning, forming a bushy crown.' },
  { id: 'rooting_hormone', nameVi: 'Chất kích thích ra rễ', nameEn: 'Rooting hormone', ipa: '/ˈruːtɪŋ ˈhɔːməʊn/', color: '#c026d3', stages: [1], descVi: 'Auxin ngoại sinh đúng liều kích thích cành giâm tạo rễ bất định.', descEn: 'Auxin at the correct dose stimulates adventitious roots.' },
  { id: 'control', nameVi: 'Mẫu đối chứng', nameEn: 'Control sample', ipa: '/kənˈtrəʊl ˈsɑːmpl/', color: '#0284c7', stages: [0, 1, 3], descVi: 'Mẫu không xử lí, các điều kiện còn lại giống hệt để so sánh hiệu quả thật.', descEn: 'Untreated sample kept under identical conditions.' },
  { id: 'annual_rings', nameVi: 'Vòng năm', nameEn: 'Annual rings', ipa: '/ˈænjuəl rɪŋz/', color: '#b45309', stages: [2], descVi: 'Mỗi cặp vòng sáng–tối thường ứng một năm; đếm từ tâm ra vỏ để ước tính tuổi cây gỗ.', descEn: 'Each light–dark ring pair usually represents one year.' },
  { id: 'cambium', nameVi: 'Tượng tầng', nameEn: 'Cambium', ipa: '/ˈkæmbiəm/', color: '#d97706', stages: [2], descVi: 'Tượng tầng hoạt động mạnh yếu theo mùa tạo gỗ sáng, tối xen kẽ thành vòng năm.', descEn: 'Seasonal cambium activity forms light and dark wood.' },
  { id: 'safety_record', nameVi: 'Ghi kết quả, an toàn', nameEn: 'Recording and lab safety', ipa: '/læb ˈseɪfti/', color: '#0d9488', stages: [3], descVi: 'Chụp ảnh, đo, đếm theo thời gian; cắt xa tay, đeo găng, rửa tay sau thực hành.', descEn: 'Record dated measurements, cut safely and wash hands.' },
];

const _geo = new Map<string, THREE.BufferGeometry>();
const _mat = new Map<string, THREE.Material>();
const _tex = new Map<string, THREE.Texture>();
const geo = (k: string, make: () => THREE.BufferGeometry) => { const h = _geo.get(k); if (h) return h; const g = make(); _geo.set(k, g); return g; };
const mat = (k: string, make: () => THREE.Material) => { const h = _mat.get(k); if (h) return h; const m = make(); _mat.set(k, m); return m; };
const phys = (o: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(o);
function rng(seed: number) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = s * 16807 % 2147483647) / 2147483647; }
function noise(x: number, y: number, z: number) { return Math.sin(x * 2.1 + Math.sin(y * 2.7) + Math.sin(z * 1.7)) * .55 + Math.sin(y * 4.3 + Math.sin(z * 3.1)) * .3 + Math.sin(z * 5.7 + x) * .15; }
function canvasTex(k: string, S: number, draw: (c: CanvasRenderingContext2D, S: number) => void) {
  const h = _tex.get(k); if (h) return h;
  const cv = document.createElement('canvas'); cv.width = cv.height = S; draw(cv.getContext('2d')!, S);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; _tex.set(k, t); return t;
}
function loft(k: string, pts: V3[], rFn: (u: number) => number, c1?: string, c2?: string, radial = 16, segs = 42) {
  return geo(k, () => {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
    const fr = curve.computeFrenetFrames(segs, false), pos: number[] = [], col: number[] = [], idx: number[] = [];
    const A = new THREE.Color(c1 || '#fff'), B = new THREE.Color(c2 || c1 || '#fff');
    for (let i = 0; i <= segs; i++) {
      const u = i / segs, c = curve.getPointAt(u), N = fr.normals[i], Bv = fr.binormals[i], r = rFn(u);
      for (let j = 0; j <= radial; j++) {
        const a = j / radial * Math.PI * 2, d = N.clone().multiplyScalar(Math.cos(a)).addScaledVector(Bv, Math.sin(a));
        const rr = r * (1 + noise(Math.cos(a) * 2, u * 9, Math.sin(a) * 2) * .045);
        pos.push(c.x + d.x * rr, c.y + d.y * rr, c.z + d.z * rr);
        const cc = A.clone().lerp(B, .5 + noise(u * 8, Math.cos(a) * 3, Math.sin(a) * 3) * .5); col.push(cc.r, cc.g, cc.b);
      }
    }
    for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) { const a = i * (radial + 1) + j, b = a + radial + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  });
}
const vMat = (k: string, rough = .78, extra: THREE.MeshPhysicalMaterialParameters = {}) => mat(k, () => phys({ vertexColors: true, roughness: rough, sheen: .3, ...extra }));
function extrude(k: string, shape: THREE.Shape, depth: number, bevel = .018) {
  return geo(k, () => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 36 }); g.translate(0, 0, -depth / 2); g.computeVertexNormals(); return g; });
}
function blob(k: string, s: V3, seed: number, amp: number, c1: string, c2: string) {
  return geo(k, () => {
    const g = new THREE.IcosahedronGeometry(1, 4), p = g.attributes.position as THREE.BufferAttribute, col = new Float32Array(p.count * 3);
    const A = new THREE.Color(c1), B = new THREE.Color(c2), v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const d = 1 + noise(v.x * 3 + seed, v.y * 3, v.z * 3) * amp + noise(v.x * 9, v.y * 9 + seed, v.z * 9) * amp * .4; p.setXYZ(i, v.x * d * s[0], v.y * d * s[1], v.z * d * s[2]); const cc = A.clone().lerp(B, .5 + noise(v.x * 5, v.y * 5 + seed, v.z * 5) * .55); col.set([cc.r, cc.g, cc.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
  });
}

const Bench = () => (
  <group>
    <mesh position={[0, -2.72, -.15]} geometry={geo('b21-bench', () => new THREE.BoxGeometry(9.5, .22, 3.15))}
      material={mat('b21-bench-mat', () => phys({ map: canvasTex('b21-wood-table', 512, (ctx, S) => {
        ctx.fillStyle = '#bd925f'; ctx.fillRect(0, 0, S, S); const r = rng(421);
        for (let i = 0; i < 120; i++) { ctx.strokeStyle = `rgba(${105 + r() * 65},${68 + r() * 42},${30 + r() * 28},${.22 + r() * .32})`; ctx.lineWidth = .8 + r() * 2.6; const y = r() * S; ctx.beginPath(); ctx.moveTo(0, y); for (let x = 0; x <= S; x += 28) ctx.lineTo(x, y + Math.sin(x / 55 + i) * 3.2); ctx.stroke(); }
        for (let i = 0; i < 9; i++) { const x = r() * S, y = r() * S; ctx.strokeStyle = 'rgba(90,55,25,.5)'; for (let q = 2; q < 18; q += 4) { ctx.beginPath(); ctx.ellipse(x, y, q * 1.8, q, .2, 0, Math.PI * 2); ctx.stroke(); } }
      }), roughness: .82 }))} />
    {[-4.35, 4.35].map(x => <BoxM key={x} p={[x, -3.38, -.15]} s={[.3, 1.12, 2.75]} c="#7c5a36" />)}
  </group>
);

/* Kéo cắt cành bypass thật: lưỡi cong sắc, lưỡi đỡ móc, pivot bu lông,
   lò xo xoắn, hai tay cầm kim loại bọc cao su đỏ có vân. */
const Secateurs: React.FC<{ p: V3; rot?: V3; s?: number; open?: number }> = ({ p, rot, s = 1, open = .34 }) => {
  const blade = useMemo(() => { const sh = new THREE.Shape(); sh.moveTo(-.12, -.16); sh.quadraticCurveTo(.55, -.22, 1.28, .16); sh.quadraticCurveTo(1.42, .25, 1.3, .34); sh.quadraticCurveTo(.62, .18, .02, .24); sh.quadraticCurveTo(-.22, .18, -.12, -.16); return extrude('b21-blade', sh, .075, .012); }, []);
  const hook = useMemo(() => { const sh = new THREE.Shape(); sh.moveTo(-.14, .18); sh.quadraticCurveTo(.52, .34, 1.2, .48); sh.quadraticCurveTo(1.38, .5, 1.28, .34); sh.quadraticCurveTo(.62, .05, .02, -.12); sh.quadraticCurveTo(-.24, -.02, -.14, .18); return extrude('b21-hook', sh, .09, .014); }, []);
  const grip = (k: string, pts: V3[]) => loft(k, pts, u => .105 - Math.sin(u * Math.PI) * .018, '#b91c1c', '#7f1d1d', 18, 36);
  const springPts: V3[] = Array.from({ length: 49 }, (_, i) => { const u = i / 48, a = u * Math.PI * 10; return [-.55 + u * .5, -.02 + Math.cos(a) * .09, Math.sin(a) * .09]; });
  return (
    <group position={p} rotation={rot} scale={s}>
      <group rotation={[0, 0, open]}><mesh geometry={blade} material={mat('b21-steel', () => phys({ color: '#d7dee8', metalness: .92, roughness: .24, clearcoat: .35 }))} />
        <mesh geometry={loft('b21-handle-a', [[-.05, -.02, 0], [-.72, -.2, 0], [-1.42, -.48, 0]], u => .085, '#9ca3af', '#6b7280')} material={vMat('b21-handle-metal', .42, { metalness: .75 })} />
        <mesh geometry={grip('b21-grip-a', [[-.62, -.17, 0], [-1.05, -.34, 0], [-1.5, -.52, 0]])} material={vMat('b21-grip', .72)} /></group>
      <group rotation={[0, 0, -open]}><mesh geometry={hook} material={mat('b21-steel-dark', () => phys({ color: '#aeb9c6', metalness: .9, roughness: .34 }))} />
        <mesh geometry={loft('b21-handle-b', [[-.05, .05, -.02], [-.72, .24, -.02], [-1.42, .52, -.02]], u => .085, '#9ca3af', '#6b7280')} material={vMat('b21-handle-metal', .42, { metalness: .75 })} />
        <mesh geometry={grip('b21-grip-b', [[-.62, .2, -.02], [-1.05, .38, -.02], [-1.5, .56, -.02]])} material={vMat('b21-grip', .72)} /></group>
      <Tube pts={springPts} r={.018} c="#64748b" seg={120} />
      <mesh position={[0, .02, .09]} rotation={[Math.PI / 2, 0, 0]} geometry={geo('b21-pivot', () => new THREE.LatheGeometry([[.001, -.055], [.13, -.055], [.16, 0], [.13, .055], [.001, .055]].map(q => new THREE.Vector2(q[0], q[1])), 6))}
        material={mat('b21-bolt', () => phys({ color: '#475569', metalness: .9, roughness: .3 }))} />
      <Ball p={[0, .02, .17]} r={.045} c="#1f2937" />
    </group>
  );
};

const Bud: React.FC<{ p: V3; rot?: V3; s?: number }> = ({ p, rot, s = 1 }) => (
  <group position={p} rotation={rot} scale={s}>
    <mesh geometry={loft('b21-bud', [[0, -.16, 0], [.015, -.02, 0], [.025, .15, 0], [.04, .3, 0]], u => .025 + .085 * Math.sin(Math.min(1, u * 1.12) * Math.PI) ** .75, '#65a30d', '#365314', 16, 30)} material={vMat('b21-bud-mat', .58)} />
    <LeafReal p={[.02, .1, 0]} rot={[0, .6, .9]} s={.34} len={1.45} wid={.68} droop={.12} variant={1} petiole={.18} />
    <LeafReal p={[-.02, .06, 0]} rot={[0, -2.1, .78]} s={.3} len={1.45} wid={.68} droop={.1} variant={2} petiole={.16} />
  </group>
);

const BranchPlant: React.FC<{ p: V3; mode: 'control' | 'pruned' | 'result'; seed?: number }> = ({ p, mode, seed = 1 }) => {
  const branches: { pts: V3[]; leaf: V3; rz: number; ry: number; s: number }[] = mode === 'control'
    ? [{ pts: [[0, 1.25, .05], [-.55, 1.75, .12], [-.95, 2.12, .18]], leaf: [-.92, 2.08, .18], rz: 2.55, ry: .25, s: .62 },
       { pts: [[0, 1.75, .05], [.55, 2.2, .1], [.92, 2.55, .16]], leaf: [.9, 2.5, .16], rz: .48, ry: -.2, s: .6 },
       { pts: [[0, 2.25, .05], [-.42, 2.68, .1], [-.68, 3.02, .14]], leaf: [-.66, 2.98, .14], rz: 2.7, ry: .15, s: .54 }]
    : [{ pts: [[0, 1.05, .05], [-.85, 1.45, .14], [-1.45, 1.95, .2]], leaf: [-1.42, 1.9, .2], rz: 2.5, ry: .3, s: .68 },
       { pts: [[0, 1.18, .05], [.85, 1.58, .12], [1.45, 2.08, .18]], leaf: [1.42, 2.02, .18], rz: .5, ry: -.25, s: .68 },
       { pts: [[0, 1.42, .05], [-.62, 2.05, .16], [-.92, 2.68, .2]], leaf: [-.9, 2.62, .2], rz: 2.15, ry: .2, s: .62 },
       { pts: [[0, 1.5, .05], [.58, 2.16, .14], [.82, 2.82, .18]], leaf: [.8, 2.76, .18], rz: .92, ry: -.15, s: .62 },
       { pts: [[0, 1.62, .05], [.08, 2.3, .12], [.02, 2.95, .16]], leaf: [.02, 2.9, .16], rz: 1.45, ry: 0, s: .58 }];
  const topY = mode === 'control' ? 3.55 : 1.78;
  return (
    <group position={p}>
      <PotReal p={[0, -.18, 0]} s={1.05} />
      <mesh geometry={loft(`b21-stem-${mode}-${seed}`, [[0, .18, 0], [.04, 1.05, .04], [mode === 'control' ? -.02 : .02, topY, .08]], u => .13 * (1 - u * .48) + Math.sin(u * 22) * .008, '#5b7c2e', '#365314', 20, 52)} material={vMat('b21-stem-mat', .72)} />
      {[.75, 1.18, 1.58].map((y, i) => <mesh key={i} position={[.02, y, .1]} geometry={blob(`b21-node-${i}`, [.16, .075, .15], seed + i, .12, '#84cc16', '#3f6212')} material={vMat('b21-node-mat', .68)} />)}
      {branches.map((b, i) => (
        <group key={i}>
          <mesh geometry={loft(`b21-branch-${mode}-${seed}-${i}`, b.pts, u => .075 * (1 - u * .55), '#5b7c2e', '#3f6212', 15, 38)} material={vMat('b21-stem-mat', .72)} />
          <LeafReal p={b.leaf} rot={[0, b.ry, b.rz]} s={b.s} len={1.75} wid={.88} variant={i % 3} droop={.3} petiole={.3} />
          <LeafReal p={[b.leaf[0] * .72, b.leaf[1] - .28, .28]} rot={[.08, b.ry + .7, b.rz + .55]} s={b.s * .72} len={1.65} wid={.82} variant={(i + 1) % 3} droop={.36} petiole={.26} />
          <Bud p={[b.pts[2][0], b.pts[2][1] + .08, .28]} rot={[0, 0, b.rz - 1.35]} s={.72} />
        </group>
      ))}
      {mode === 'control' ? <Bud p={[-.02, 3.58, .16]} s={1.05} /> : (
        <group>
          <mesh position={[.02, 1.82, .14]} rotation={[-Math.PI / 2, 0, 0]} geometry={geo('b21-cut-face', () => {
            const pos: number[] = [0, 0, 0], uv: number[] = [.5, .5], idx: number[] = [];
            for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, r = .085 * (1 + noise(Math.cos(a) * 3, Math.sin(a) * 3, 1) * .08); pos.push(Math.cos(a) * r, Math.sin(a) * r, 0); uv.push(.5 + Math.cos(a) * .48, .5 + Math.sin(a) * .48); if (i) idx.push(0, i, i + 1); }
            const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
          })} material={mat('b21-cut-mat', () => phys({ map: canvasTex('b21-stem-cut', 256, (ctx, S) => {
            ctx.fillStyle = '#d9e6a3'; ctx.fillRect(0, 0, S, S);
            for (let r = 112; r > 8; r -= 13) { ctx.strokeStyle = r % 26 ? 'rgba(101,163,13,.75)' : 'rgba(63,98,18,.8)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(S / 2, S / 2, r, r * .92, .15, 0, Math.PI * 2); ctx.stroke(); }
            ctx.fillStyle = '#f7fee7'; ctx.beginPath(); ctx.arc(S / 2, S / 2, 18, 0, Math.PI * 2); ctx.fill();
          }), roughness: .72, side: THREE.DoubleSide }))} />
          {mode === 'pruned' && <group position={[.78, 2.42, .42]} rotation={[0, 0, -.72]}>
            <mesh geometry={loft('b21-cut-tip', [[0, -.42, 0], [.03, 0, 0], [.02, .42, 0]], u => .065 * (1 - u * .35), '#65a30d', '#365314', 16, 34)} material={vMat('b21-stem-mat', .72)} />
            <Bud p={[.02, .45, .05]} s={.9} /><LeafReal p={[0, .05, .05]} rot={[0, .2, .65]} s={.5} len={1.6} wid={.8} variant={2} petiole={.24} />
          </group>}
        </group>
      )}
    </group>
  );
};

const Cutting: React.FC<{ p: V3; roots: number; seed: number; treated?: boolean }> = ({ p, roots, seed, treated }) => {
  const rootPaths = useMemo(() => {
    const r = rng(seed * 977 + 13), out: V3[][] = [];
    for (let i = 0; i < roots; i++) {
      const a = (i / Math.max(1, roots)) * Math.PI * 1.5 - Math.PI * .75 + (r() - .5) * .25;
      const len = .48 + r() * .42, dx = Math.sin(a) * len, dy = -Math.cos(a * .55) * len;
      out.push([[0, -.18, .34], [dx * .42, -.18 + dy * .45, .42], [dx, -.18 + dy, .46]]);
      if (roots > 3) out.push([[dx * .45, -.18 + dy * .48, .44], [dx * .72 + (r() - .5) * .22, -.3 + dy * .78, .48], [dx * .9 + (r() - .5) * .3, -.22 + dy * 1.02, .5]]);
    }
    return out;
  }, [roots, seed]);
  return (
    <group position={p}>
      <mesh geometry={loft(`b21-cutting-${seed}`, [[0, -.24, .3], [.035, .55, .32], [-.02, 1.28, .34]], u => .075 * (1 - u * .38) + Math.sin(u * 18) * .006, '#6b8e23', '#3f6212', 17, 44)} material={vMat('b21-stem-mat', .72)} />
      {[.18, .68, 1.08].map((y, i) => <mesh key={i} position={[0, y, .36]} geometry={blob(`b21-cut-node-${seed}-${i}`, [.105, .055, .1], seed + i, .13, '#a3e635', '#4d7c0f')} material={vMat('b21-node-mat', .68)} />)}
      <LeafReal p={[-.03, .72, .34]} rot={[0, .25, 2.55]} s={.52} len={1.65} wid={.82} variant={seed % 3} droop={.34} petiole={.24} />
      <LeafReal p={[.02, 1.12, .34]} rot={[0, -.2, .52]} s={.5} len={1.65} wid={.82} variant={(seed + 1) % 3} droop={.3} petiole={.24} />
      <Bud p={[-.02, 1.32, .4]} s={.68} />
      {rootPaths.map((pts, i) => <mesh key={i} geometry={loft(`b21-root-${seed}-${i}`, pts, u => .032 * (1 - u * .72), '#f5e6bd', '#b45309', 10, 30)} material={vMat('b21-root-mat', .82)} />)}
      {treated && Array.from({ length: 18 }).map((_, i) => { const r = rng(seed * 31 + i); return <Ball key={i} p={[(r() - .5) * .2, -.22 + r() * .18, .48]} r={.018 + r() * .014} c="#e879f9" />; })}
    </group>
  );
};

const Jar: React.FC<{ p: V3; c: string; label: string; powder?: boolean }> = ({ p, c, label, powder }) => (
  <group position={p}>
    <mesh geometry={geo('b21-jar', () => new THREE.LatheGeometry([[.001, -.48], [.42, -.48], [.52, -.36], [.54, .28], [.47, .42], [.5, .52], [.42, .56]].map(q => new THREE.Vector2(q[0], q[1])), 52))}
      material={mat('b21-glass', () => phys({ color: '#dbeafe', transparent: true, opacity: .34, roughness: .08, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false }))} />
    <mesh position={[0, powder ? -.28 : -.12, 0]} geometry={geo(`b21-jar-fill-${powder ? 'p' : 'w'}`, () => new THREE.LatheGeometry([[.001, -.2], [.4, -.2], [.48, -.08], [.48, powder ? .08 : .3], [.001, powder ? .14 : .3]].map(q => new THREE.Vector2(q[0], q[1])), 44))}
      material={mat(`b21-jar-fill-mat-${c}`, () => phys({ color: c, transparent: !powder, opacity: powder ? 1 : .62, roughness: powder ? .95 : .16, clearcoat: powder ? 0 : .7 }))} />
    <mesh position={[0, .62, 0]} geometry={geo('b21-jar-lid', () => new THREE.LatheGeometry([[.001, -.07], [.46, -.07], [.52, 0], [.46, .09], [.001, .09]].map(q => new THREE.Vector2(q[0], q[1])), 36))}
      material={mat(`b21-lid-${c}`, () => phys({ color: c, roughness: .48, clearcoat: .35 }))} />
    <PaperSheet p={[0, -.02, .56]} w={.72} h={.42} c="#ffffff" curve={.025} seed={powder ? 8 : 9} />
    {label && <Tag p={[0, -.02, .68]} tone={powder ? 'rose' : 'sky'}>{label}</Tag>}
  </group>
);

/* Khúc gỗ: mặt cắt texture 1024 vòng năm không đều, tia gỗ, vết nứt,
   vỏ ngoài gồ ghề; ghim đánh dấu từng vòng và kính lúp thật. */
const LogSection: React.FC<{ p: V3 }> = ({ p }) => {
  const face = useMemo(() => geo('b21-log-face', () => {
    const rings = 30, seg = 128, pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= rings; i++) { const f = i / rings; for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2; const rr = 1.72 * f * (1 + noise(Math.cos(a) * 2.4, Math.sin(a) * 2.4, f * 2) * .018 * f); pos.push(Math.cos(a) * rr, Math.sin(a) * rr, .035 * (1 - f * f)); uv.push(.5 + Math.cos(a) * f * .5, .5 + Math.sin(a) * f * .5); } }
    for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }), []);
  const side = useMemo(() => geo('b21-log-bark', () => {
    const seg = 160, rows = 18, pos: number[] = [], col: number[] = [], idx: number[] = [], uv: number[] = [];
    const A = new THREE.Color('#4a2f1d'), B = new THREE.Color('#8a5a33');
    for (let i = 0; i <= rows; i++) { const u = i / rows, z = -.62 + u * .66; for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2; const crack = Math.pow(Math.abs(Math.sin(a * 17 + noise(a * 3, u * 4, 1) * 1.4)), 7); const rr = 1.74 + noise(Math.cos(a) * 5, Math.sin(a) * 5, u * 5) * .055 - crack * .075; pos.push(Math.cos(a) * rr, Math.sin(a) * rr, z); uv.push(j / seg * 8, u); const cc = A.clone().lerp(B, .35 + crack * .45 + noise(a * 4, u * 7, 2) * .25); col.push(cc.r, cc.g, cc.b); } }
    for (let i = 0; i < rows; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }), []);
  const tex = canvasTex('b21-annual-rings', 1024, (ctx, S) => {
    const cx = S * .485, cy = S * .515, r = rng(2021);
    const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, S * .52); grad.addColorStop(0, '#e8c98d'); grad.addColorStop(.55, '#d7ab67'); grad.addColorStop(.88, '#bd843f'); grad.addColorStop(1, '#8a5a2b'); ctx.fillStyle = grad; ctx.fillRect(0, 0, S, S);
    const widths = [.028, .038, .034, .052, .046, .03, .058, .064, .04, .026, .048, .07, .055, .036, .062, .044, .03, .05];
    let f = .035;
    widths.forEach((w, i) => {
      for (let q = 0; q < 18; q++) { const ff = f + w * q / 18; ctx.strokeStyle = q > 13 ? `rgba(105,58,22,${.72})` : `rgba(226,184,112,${.5})`; ctx.lineWidth = q > 13 ? 4.5 : 2.2; ctx.beginPath(); for (let j = 0; j <= 180; j++) { const a = j / 180 * Math.PI * 2; const rr = ff * S * .5 * (1 + Math.sin(a * 3 + i) * .012 + Math.sin(a * 7 - i * 1.7) * .007); const x = cx + Math.cos(a) * rr * 1.015, y = cy + Math.sin(a) * rr * .985; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
      f += w;
    });
    for (let i = 0; i < 150; i++) { const a = r() * Math.PI * 2, r0 = 25 + r() * 70, r1 = S * (.34 + r() * .15); ctx.strokeStyle = `rgba(122,72,30,${.12 + r() * .22})`; ctx.lineWidth = .8 + r() * 1.6; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a + (r() - .5) * .025) * r1, cy + Math.sin(a + (r() - .5) * .025) * r1); ctx.stroke(); }
    for (let i = 0; i < 2600; i++) { const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * S * .49; ctx.fillStyle = r() > .5 ? 'rgba(255,232,178,.28)' : 'rgba(105,58,22,.22)'; ctx.fillRect(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 1.6, 1.6); }
    ctx.strokeStyle = 'rgba(70,38,18,.82)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(cx + 24, cy - 8); ctx.quadraticCurveTo(cx + S * .25, cy - S * .1, cx + S * .47, cy - S * .18); ctx.stroke();
    ctx.fillStyle = '#7c4a21'; ctx.beginPath(); ctx.ellipse(cx, cy, 17, 14, .3, 0, Math.PI * 2); ctx.fill();
  });
  const pins: V3[] = Array.from({ length: 10 }, (_, i) => { const f = .16 + i * .082, a = -.72 + i * .055; return [Math.cos(a) * 1.72 * f, Math.sin(a) * 1.72 * f, .18]; });
  return (
    <group position={p} rotation={[0, -.12, -.04]}>
      <mesh geometry={side} material={vMat('b21-bark-mat', .96)} />
      <mesh geometry={face} position={[0, 0, .045]} material={mat('b21-ring-mat', () => phys({ map: tex, roughness: .82, bumpMap: tex, bumpScale: .22 }))} />
      <mesh geometry={face} position={[0, 0, -.62]} rotation={[0, Math.PI, 0]} material={mat('b21-ring-mat', () => phys({ map: tex, roughness: .82 }))} />
      {pins.map((q, i) => <group key={i}><Tube pts={[[q[0], q[1], .06], [q[0], q[1], .24]]} r={.014} c="#475569" seg={8} /><Ball p={q} r={.052} c={i % 2 ? '#f59e0b' : '#dc2626'} /></group>)}
      <Arrow a={[-.03, .03, .22]} b={[1.25, .92, .22]} c="#dc2626" r={.032} />
    </group>
  );
};

const Magnifier: React.FC<{ p: V3; rot?: V3 }> = ({ p, rot }) => {
  const rim = useMemo(() => geo('b21-magnifier-rim', () => {
    const shape = new THREE.Shape(); shape.absarc(0, 0, .62, 0, Math.PI * 2, false); const hole = new THREE.Path(); hole.absarc(0, 0, .52, 0, Math.PI * 2, true); shape.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(shape, { depth: .09, bevelEnabled: true, bevelThickness: .025, bevelSize: .025, bevelSegments: 3, curveSegments: 72 }); g.translate(0, 0, -.045); return g;
  }), []);
  const lens = useMemo(() => geo('b21-lens', () => {
    const pos: number[] = [], idx: number[] = [], rings = 18, seg = 64;
    for (let i = 0; i <= rings; i++) { const f = i / rings; for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2; pos.push(Math.cos(a) * .52 * f, Math.sin(a) * .52 * f, .055 * (1 - f * f)); } }
    for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }), []);
  return <group position={p} rotation={rot}>
    <mesh geometry={rim} material={mat('b21-magnifier-metal', () => phys({ color: '#334155', metalness: .78, roughness: .34 }))} />
    <mesh geometry={lens} material={mat('b21-lens-mat', () => phys({ color: '#dbeafe', transparent: true, opacity: .28, roughness: .04, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false }))} />
    <mesh geometry={loft('b21-magnifier-handle', [[.42, -.42, 0], [.82, -.86, 0], [1.18, -1.28, 0]], u => .085 - u * .018, '#7c2d12', '#451a03', 18, 34)} material={vMat('b21-handle-wood', .68)} />
  </group>;
};

const TreeReal: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <SoilBlock p={[0, -2.18, -.25]} w={2.7} h={.72} d={1.15} seed={83} grains={260} />
    <mesh geometry={loft('b21-tree-trunk', [[0, -1.95, 0], [.06, -.55, .02], [-.03, .85, .04], [.08, 1.75, .05]], u => .34 * (1 - u * .52) * (1 + noise(u * 12, 2, 3) * .08), '#6b4423', '#3f2817', 28, 64)} material={vMat('b21-trunk-mat', .95)} />
    {[[0, .75, -.95, 1.65], [0, 1.05, .92, 1.78], [.02, 1.45, -.35, 2.35], [.04, 1.55, .42, 2.42]].map(([x, y, dx, ty], i) => (
      <group key={i}><mesh geometry={loft(`b21-tree-branch-${i}`, [[x, y, .05], [x + dx * .55, (y + ty) / 2, .12], [x + dx, ty, .16]], u => .16 * (1 - u * .68), '#6b4423', '#4a2f1d', 18, 42)} material={vMat('b21-trunk-mat', .95)} />
        {Array.from({ length: 7 }).map((_, j) => <LeafReal key={j} p={[x + dx + Math.cos(j * 2.4) * .38, ty + Math.sin(j * 1.7) * .28, .2 + (j % 3) * .12]} rot={[0, j * .75, .45 + (j % 4) * .55]} s={.58} len={1.65} wid={.85} variant={j % 3} droop={.34} petiole={.24} />)}
      </group>
    ))}
    {[-.55, 0, .55].map((x, i) => <mesh key={i} geometry={loft(`b21-tree-root-${i}`, [[0, -1.9, .18], [x * .7, -2.18, .34], [x * 1.35, -2.34, .42]], u => .13 * (1 - u * .7), '#6b4423', '#3f2817', 14, 30)} material={vMat('b21-trunk-mat', .95)} />)}
  </group>
);

const Notebook: React.FC<{ p: V3 }> = ({ p }) => {
  const tex = canvasTex('b21-notebook', 640, (ctx, S) => {
    ctx.fillStyle = '#fffdf4'; ctx.fillRect(0, 0, S, S); ctx.strokeStyle = 'rgba(56,189,248,.45)'; ctx.lineWidth = 2;
    for (let y = 72; y < S; y += 46) { ctx.beginPath(); ctx.moveTo(42, y); ctx.lineTo(S - 36, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(244,114,182,.65)'; ctx.beginPath(); ctx.moveTo(72, 24); ctx.lineTo(72, S - 24); ctx.stroke();
    ctx.fillStyle = '#164e63'; ctx.font = 'bold 34px sans-serif'; ctx.fillText('BÁO CÁO THỰC HÀNH', 96, 54);
    ctx.font = '27px sans-serif'; ctx.fillStyle = '#334155';
    ['Ngày 0: chụp ảnh, đo chiều cao', 'Ngày 7: đếm chồi bên', 'Ngày 14: đo chồi dài nhất', 'Đối chứng: giữ nguyên ngọn', 'Kết luận: chồi bên tăng rõ'].forEach((s, i) => ctx.fillText(s, 96, 112 + i * 46));
    ctx.strokeStyle = '#0f766e'; ctx.lineWidth = 4; ctx.strokeRect(96, 372, 410, 190);
    [48, 82, 128, 172].forEach((h, i) => { ctx.fillStyle = i % 2 ? '#22c55e' : '#38bdf8'; ctx.fillRect(132 + i * 88, 552 - h, 52, h); });
    ctx.fillStyle = '#334155'; ctx.font = '22px sans-serif'; ctx.fillText('Số chồi bên theo ngày', 150, 600);
  });
  const page = geo('b21-notebook-page', () => { const g = new THREE.PlaneGeometry(1.85, 2.35, 24, 24); const q = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < q.count; i++) { const x = q.getX(i); q.setZ(i, Math.pow(Math.abs(x), 2) * .055); } g.computeVertexNormals(); return g; });
  return <group position={p} rotation={[0, -.16, -.03]}>
    <BoxM p={[0, 0, -.06]} s={[1.98, 2.48, .09]} c="#0f766e" />
    <mesh geometry={page} position={[0, 0, .015]} material={mat('b21-notebook-mat', () => phys({ map: tex, roughness: .88, side: THREE.DoubleSide }))} />
    {Array.from({ length: 9 }).map((_, i) => <Tube key={i} pts={[[-1.02, 1.02 - i * .25, .08], [-.9, 1.08 - i * .25, .16], [-.78, 1.02 - i * .25, .08]]} r={.018} c="#64748b" seg={18} />)}
  </group>;
};

const Glove: React.FC<{ p: V3; rot?: V3; flip?: boolean }> = ({ p, rot, flip }) => {
  const shape = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-.34, -.72); s.lineTo(.34, -.72); s.quadraticCurveTo(.42, -.25, .36, .12); s.lineTo(.34, .58); s.quadraticCurveTo(.34, .76, .22, .76); s.lineTo(.18, .34); s.lineTo(.13, .82); s.quadraticCurveTo(.12, .98, 0, .96); s.lineTo(-.04, .38); s.lineTo(-.1, .86); s.quadraticCurveTo(-.12, 1, -.24, .94); s.lineTo(-.28, .34); s.quadraticCurveTo(-.58, .48, -.62, .3); s.quadraticCurveTo(-.58, .05, -.38, -.12); s.quadraticCurveTo(-.42, -.45, -.34, -.72); return extrude(`b21-glove-${flip ? 'f' : 'n'}`, s, .13, .035); }, [flip]);
  return <group position={p} rotation={rot} scale={[flip ? -1 : 1, 1, 1]}>
    <mesh geometry={shape} material={mat('b21-glove-mat', () => phys({ color: '#14b8a6', roughness: .82, sheen: .45, sheenColor: new THREE.Color('#99f6e4') }))} />
    <BoxM p={[0, -.72, .02]} s={[.76, .2, .18]} c="#0f766e" />
  </group>;
};

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => k === i ? 1 : 0));
  return <group>
    <Bench />
    <Damp exact s={w(0)}>
      <Part id="control"><BranchPlant p={[-2.75, -2.32, -.15]} mode="control" seed={3} />
        <Flow path={[[-2.77, 1.18, .42], [-2.72, .35, .42], [-2.78, -.45, .38]]} n={5} c="#db2777" r={.052} speed={.48} />
        <Tag show={stage === 0} p={[-2.75, 2.72, 0]} tone="rose">Đối chứng: ngọn cao, chồi bên bị ức chế</Tag></Part>
      <Part id="apical_dominance"><Tag show={stage === 0} p={[-2.75, -1.15, .25]} tone="slate">Auxin từ đỉnh ngọn đi xuống</Tag></Part>
      <Part id="pruning"><BranchPlant p={[1.15, -2.32, -.12]} mode="pruned" seed={5} />
        <Secateurs p={[2.72, .22, .72]} rot={[0, -.12, 2.72]} s={.92} open={.3} />
        <Tag show={stage === 0} p={[1.15, 2.78, 0]} tone="emerald">Bấm trên mắt lá · tỉa cành yếu</Tag></Part>
      <Part id="side_buds"><Tag show={stage === 0} p={[1.15, -1.18, .25]} tone="emerald">Mất đỉnh ngọn → chồi bên mọc, tán xoè</Tag></Part>
      <PaperSheet p={[3.55, -2.28, .42]} rot={[-Math.PI / 2, 0, -.18]} w={1.15} h={.78} c="#fef3c7" seed={21} />
      <Tag show={stage === 0} p={[3.55, -1.72, .45]} tone="amber">Nhãn A thí nghiệm · B đối chứng</Tag>
    </Damp>

    <Damp exact s={w(1)}>
      <Part id="rooting_hormone">
        <SoilBlock p={[-2.15, -2.28, -.2]} w={3.25} h={1.05} d={1.15} seed={61} grains={420} />
        {[-3.25, -2.55, -1.85, -1.15].map((x, i) => <Cutting key={x} p={[x, -1.72, .02]} roots={7} seed={11 + i} treated />)}
        <Jar p={[-3.72, -1.72, .62]} c="#c026d3" label="Kích thích ra rễ" powder />
        <Tag show={stage === 1} p={[-2.15, 1.52, 0]} tone="rose">Xử lí auxin đúng liều: rễ nhiều, nhanh</Tag>
      </Part>
      <Part id="control">
        <SoilBlock p={[2.15, -2.28, -.2]} w={3.05} h={1.05} d={1.15} seed={67} grains={420} />
        {[1.35, 2.15, 2.95].map((x, i) => <Cutting key={x} p={[x, -1.72, .02]} roots={2} seed={31 + i} />)}
        <Jar p={[3.72, -1.72, .62]} c="#0284c7" label="" />
        <Tag show={stage === 1} p={[2.15, 1.52, 0]} tone="sky">Đối chứng nhúng nước: rễ ít, chậm</Tag>
        <Tag show={stage === 1} p={[0, 2.62, 0]} tone="slate">Cùng cành, đất, nước, sáng · chỉ khác xử lí</Tag>
        <Tag show={stage === 1} p={[0, -2.18, .55]} tone="amber">Quá liều có thể ức chế ra rễ</Tag>
      </Part>
    </Damp>

    <Damp exact s={w(2)}>
      <Part id="annual_rings"><LogSection p={[-1.55, .18, .05]} />
        <Magnifier p={[.62, 1.28, .72]} rot={[0, -.1, -.08]} />
        <Tag show={stage === 2} p={[-1.55, 2.78, 0]} tone="amber">Đếm từ tâm ra vỏ: mỗi vòng ≈ 1 năm</Tag>
        <Tag show={stage === 2} p={[-1.55, -2.18, .3]} tone="slate">Vòng rộng: năm thuận · vòng hẹp: khô hạn</Tag></Part>
      <Part id="cambium"><RealPlant id="oak" h={4.7} p={[3.0, -2.3, -0.5]} rotY={0.6} />
        <Tag show={stage === 2} p={[2.85, 2.88, 0]} tone="rose">Không chặt cây sống để đếm tuổi</Tag>
        <Tag show={stage === 2} p={[2.85, -2.18, .3]} tone="emerald">Tượng tầng tạo gỗ sáng–tối theo mùa</Tag></Part>
    </Damp>

    <Damp exact s={w(3)}>
      <Part id="side_buds"><BranchPlant p={[-3.05, -2.32, -.15]} mode="result" seed={7} />
        <Tag show={stage === 3} p={[-3.05, 2.55, 0]} tone="emerald">Sau 1–3 tuần: đếm chồi, đo chiều dài</Tag></Part>
      <Part id="control"><BranchPlant p={[-.55, -2.32, -.18]} mode="control" seed={9} />
        <Tag show={stage === 3} p={[-.55, 2.55, 0]} tone="sky">Đối chứng cùng điều kiện</Tag></Part>
      <Part id="safety_record"><Notebook p={[2.45, .28, .18]} />
        <Glove p={[3.72, -1.72, .55]} rot={[0, 0, -.42]} />
        <Glove p={[2.72, -2.02, .62]} rot={[0, 0, .72]} flip />
        <Secateurs p={[1.18, -2.08, .72]} rot={[0, 0, .28]} s={.72} open={.12} />
        <Tag show={stage === 3} p={[2.45, 2.62, 0]} tone="slate">Bảng, ảnh theo ngày · kết luận theo bằng chứng</Tag>
        <Tag show={stage === 3} p={[2.75, -2.52, .45]} tone="rose">Găng tay · cắt xa tay · rửa tay</Tag></Part>
    </Damp>

    <Label id="pruning" p={[3.15, 3.02, .4]} anchor={[2.45, .25, .8]} />
    <Label id="apical_dominance" p={[-3.25, 3.08, .4]} anchor={[-2.77, 1.2, .55]} onlySelected />
    <Label id="side_buds" p={[.1, 3.08, .4]} anchor={[1.15, .55, .45]} />
    <Label id="rooting_hormone" p={[-2.45, 2.82, .4]} anchor={[-2.55, -1.85, .55]} />
    <Label id="control" p={[2.75, 2.82, .4]} anchor={[2.15, -.35, .5]} />
    <Label id="annual_rings" p={[-3.25, 3.08, .4]} anchor={[-2.55, 1.25, .45]} />
    <Label id="cambium" p={[3.25, 3.08, .4]} anchor={[2.85, .35, .35]} onlySelected />
    <Label id="safety_record" p={[3.15, 3.02, .4]} anchor={[2.45, 1.25, .35]} />
  </group>;
};

const def: ModelDef = {
  id: 'b11_m21_pruning_hormone_tree_age_lab',
  titleVi: 'Thực hành bấm ngọn, kích thích tố và tính tuổi cây',
  titleEn: 'Practical: Pruning, Hormone Treatment and Tree Age',
  source: 'SGK Sinh học 11 KNTT – Bài 21',
  parts,
  stages: [
    { titleVi: 'Bấm ngọn, tỉa cành', titleEn: 'Pruning shoot tips and branches', descVi: 'Bấm ngọn loại bỏ auxin ở đỉnh, phá ưu thế ngọn, chồi bên phát triển thành tán rậm.', descEn: 'Pruning removes tip auxin and releases side buds.' },
    { titleVi: 'Xử lí kích thích ra rễ', titleEn: 'Rooting hormone treatment', descVi: 'Cành giâm xử lí auxin đúng liều ra rễ nhiều, nhanh hơn mẫu đối chứng nhúng nước.', descEn: 'Auxin-treated cuttings root more and faster than controls.' },
    { titleVi: 'Tính tuổi cây bằng vòng năm', titleEn: 'Estimating tree age from annual rings', descVi: 'Đếm vòng sáng–tối từ tâm ra vỏ; mỗi vòng thường ứng một năm ở vùng khí hậu mùa rõ.', descEn: 'Count light–dark rings from centre to bark to estimate age.' },
    { titleVi: 'Kết quả, báo cáo, an toàn', titleEn: 'Results, report and safety', descVi: 'So sánh thí nghiệm–đối chứng bằng bảng, ảnh theo thời gian; tuân thủ an toàn cắt, hoá chất.', descEn: 'Compare treatment and control with dated records and follow safety rules.' },
  ],
  Scene, camera: [0, .25, 10.2], autoRotate: false, theme: 'daylight', timeline: true, sceneCuts: [0, 1, 2], transitionSec: 4,
};
export default def;
