import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, BoxM, M, Damp, kf } from '../engine';
import { LeafReal, PotReal } from '../kits/plant';
import { RealSeed, SunGlow } from '../kits/nature';

/* ================================================================== */
/* Bài 16 thực hành cảm ứng — đợt 3: hộp tối giấy thật khoét MỘT lỗ  */
/* sáng, cây con lá gân thật trong chậu đất nung, hạt nảy mầm trên   */
/* bông ẩm trong đĩa petri (rễ có lông hút), trinh nữ lá kép lông   */
/* chim hai lần cụp/xoè, ngón tay thật chạm lá, sổ ghi chép, thước   */
/* đo góc, kéo, bình xịt. Hình học tự chế trong file bài, cache cấp  */
/* module dùng chung mọi bản preload — chuyển giai đoạn không tạo    */
/* geometry/vật liệu mới. Không khối trứng/capsule/torus/đĩa trơn.  */
/* ================================================================== */

type V3 = [number, number, number];

import { MimosaLeaf as MimosaLeaf2, MimosaStem } from '../kits/thuc-hanh-2';
import { ForearmHandReal } from '../kits/c1b';
const parts: ModelDef['parts'] = [
  { id: 'seedling', nameVi: 'Cây con thí nghiệm', nameEn: 'Experimental seedling', ipa: '/ɪkˌsperɪˈmentl ˈsiːdlɪŋ/', color: '#16a34a', stages: [0], descVi: 'Chọn cây con thẳng, khoẻ, chiều cao tương đương nhau, tưới đủ ẩm trước khi bố trí thí nghiệm.', descEn: 'Choose straight, healthy seedlings of similar height and water them well.' },
  { id: 'control', nameVi: 'Mẫu đối chứng', nameEn: 'Control sample', ipa: '/kənˈtrəʊl ˈsɑːmpl/', color: '#65a30d', stages: [0, 1, 2], descVi: 'Mẫu giữ điều kiện bình thường để so sánh; mỗi thí nghiệm chỉ thay đổi một yếu tố.', descEn: 'A sample kept under normal conditions for comparison; change only one variable.' },
  { id: 'record', nameVi: 'Ghi kết quả theo thời gian', nameEn: 'Recording results over time', ipa: '/rɪˈkɔːdɪŋ rɪˈzʌlts ˈəʊvə ˈtaɪm/', color: '#0284c7', stages: [0, 3], descVi: 'Đánh dấu hướng ban đầu, chụp ảnh cùng góc chụp lúc bắt đầu và sau thí nghiệm, đo góc cong của ngọn, rễ.', descEn: 'Mark the starting direction and photograph from the same angle over time.' },
  { id: 'light_hole', nameVi: 'Hộp tối có lỗ sáng', nameEn: 'Dark box with a light hole', ipa: '/ˈdɑːk ˈbɒks wɪð ə laɪt ˈhəʊl/', color: '#f59e0b', stages: [1], descVi: 'Hộp giấy tối chỉ để ánh sáng lọt qua một lỗ nhỏ ở một phía, tạo kích thích sáng một phía.', descEn: 'A dark box letting light through one small hole creates one-sided light.' },
  { id: 'phototropism_result', nameVi: 'Kết quả hướng sáng', nameEn: 'Phototropism result', ipa: '/ˌfəʊtəʊˈtrəʊpɪzəm rɪˈzʌlt/', color: '#22c55e', stages: [1], descVi: 'Sau vài giờ đến 1–2 ngày, ngọn cong về phía lỗ sáng; cây đối chứng sáng đều mọc thẳng.', descEn: 'The shoot bends towards the light hole; the evenly lit control grows straight.' },
  { id: 'gravity_setup', nameVi: 'Bố trí hướng trọng lực', nameEn: 'Gravitropism set-up', ipa: '/ˌɡrævɪˈtrəʊpɪzəm ˈsetʌp/', color: '#7c3aed', stages: [2], descVi: 'Đặt hạt nảy mầm trên bông ẩm sao cho rễ hướng ngang, giữ ẩm, đặt nơi tối hoặc sáng yếu đều để loại trừ hướng sáng.', descEn: 'Place germinated seeds horizontally on moist cotton in even, weak light.' },
  { id: 'root_response', nameVi: 'Rễ cong xuống', nameEn: 'Root bending down', ipa: '/ˈruːt ˈbendɪŋ ˌdaʊn/', color: '#b45309', stages: [2], descVi: 'Rễ mầm cong xuống theo chiều trọng lực vì auxin phía dưới nồng độ cao ức chế sinh trưởng rễ.', descEn: 'The root bends down as high auxin below inhibits root growth.' },
  { id: 'shoot_response', nameVi: 'Thân cong lên', nameEn: 'Shoot bending up', ipa: '/ʃuːt ˈbendɪŋ ˌʌp/', color: '#16a34a', stages: [2], descVi: 'Thân mầm cong lên ngược chiều trọng lực vì auxin phía dưới kích thích tế bào kéo dài.', descEn: 'The shoot bends up as auxin below promotes cell elongation.' },
  { id: 'mimosa', nameVi: 'Cây trinh nữ', nameEn: 'Mimosa plant', ipa: '/mɪˈməʊzə plɑːnt/', color: '#22c55e', stages: [3], descVi: 'Lá chét xoè khi chưa bị chạm; chạm nhẹ một lần, lá cụp nhanh và cuống lá rủ xuống.', descEn: 'Leaflets are open until touched, then fold rapidly and the stalk droops.' },
  { id: 'touch_stimulus', nameVi: 'Kích thích chạm', nameEn: 'Touch stimulus', ipa: '/tʌtʃ ˈstɪmjələs/', color: '#db2777', stages: [3], descVi: 'Chạm nhẹ bằng đầu ngón tay hoặc que mềm; lá đối chứng để nguyên không chạm để so sánh.', descEn: 'Touch gently once; leave a control leaf untouched for comparison.' },
  { id: 'pulvinus', nameVi: 'Thể gối mất sức trương', nameEn: 'Pulvinus losing turgor', ipa: '/pʌlˈvaɪnəs ˈluːzɪŋ ˈtɜːɡə/', color: '#a855f7', stages: [3], descVi: 'Tín hiệu chạm làm K⁺ và nước rời tế bào thể gối, lá cụp; hết kích thích nước trở lại, lá xoè ra.', descEn: 'Touch makes pulvinus cells lose water and turgor; the leaf later reopens.' },
  { id: 'safety', nameVi: 'An toàn thực hành', nameEn: 'Lab safety', ipa: '/læb ˈseɪfti/', color: '#dc2626', stages: [3], descVi: 'Cẩn thận kéo, dao cắt hộp; rửa tay sau khi tiếp xúc đất; đèn học để xa hộp giấy; không bứt phá lá cây.', descEn: 'Take care with cutting tools, wash hands, keep lamps away from paper boxes.' },
];

/* ---------------- hạ tầng hình học/vật liệu cache ---------------- */
const _geo = new Map<string, THREE.BufferGeometry>();
const _mat = new Map<string, THREE.Material>();
const _tex = new Map<string, THREE.Texture>();
function geo(key: string, make: () => THREE.BufferGeometry) {
  const hit = _geo.get(key); if (hit) return hit;
  const g = make(); _geo.set(key, g); return g;
}
function mat(key: string, make: () => THREE.Material) {
  const hit = _mat.get(key); if (hit) return hit;
  const m = make(); _mat.set(key, m); return m;
}
function rngSeed(seed: number) {
  let s = seed % 2147483647; if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
function noise3(x: number, y: number, z: number) {
  return Math.sin(x * 1.7 + Math.sin(y * 2.3) + Math.sin(z * 1.3)) * 0.5
    + Math.sin(y * 3.1 + Math.sin(z * 2.7) + Math.sin(x * 1.9)) * 0.3
    + Math.sin(z * 4.3 + Math.sin(x * 3.7)) * 0.2;
}
function canvasTex(key: string, S: number, draw: (ctx: CanvasRenderingContext2D, S: number) => void) {
  const hit = _tex.get(key); if (hit) return hit;
  const cv = document.createElement('canvas'); cv.width = cv.height = S;
  draw(cv.getContext('2d')!, S);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  _tex.set(key, t); return t;
}
const phys = (o: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(o);

/** Ống loft bán kính thay đổi dọc đường cong + màu đỉnh (ngón tay, rễ, thể gối…) */
function loftGeo(key: string, pts: V3[], rFn: (u: number) => number,
  cFn?: (u: number, a: number) => THREE.Color, radial = 18, segs = 44) {
  return geo(key, () => {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
    const frames = curve.computeFrenetFrames(segs, false);
    const pos: number[] = [], col: number[] = [], idx: number[] = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs, c = curve.getPointAt(u);
      const N = frames.normals[Math.min(i, segs)], B = frames.binormals[Math.min(i, segs)];
      const r = rFn(u);
      for (let j = 0; j <= radial; j++) {
        const a = (j / radial) * Math.PI * 2;
        const d = N.clone().multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a));
        pos.push(c.x + d.x * r, c.y + d.y * r, c.z + d.z * r);
        if (cFn) { const cc = cFn(u, a); col.push(cc.r, cc.g, cc.b); }
      }
    }
    for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j, b = a + radial + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    if (cFn) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  });
}

/** Khối hữu cơ gồ ghề có vân màu (bông ẩm, đất, giọt…) — không phải ellipsoid trơn */
function blobGeo(key: string, s: V3, seed: number, amp: number, c1: string, c2: string, detail = 4) {
  return geo(key, () => {
    const g = new THREE.IcosahedronGeometry(1, detail);
    const p = g.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(p.count * 3);
    const A = new THREE.Color(c1), B = new THREE.Color(c2), v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).normalize();
      const d = 1 + noise3(v.x * 3 + seed, v.y * 3, v.z * 3) * amp
        + noise3(v.x * 9, v.y * 9 + seed, v.z * 9) * amp * 0.45;
      p.setXYZ(i, v.x * d * s[0], v.y * d * s[1], v.z * d * s[2]);
      const cc = A.clone().lerp(B, 0.5 + noise3(v.x * 5, v.y * 5 + seed * 2, v.z * 5) * 0.55);
      col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  });
}
const vMat = (key: string, rough = 0.75, extra: THREE.MeshPhysicalMaterialParameters = {}) =>
  mat(key, () => phys({ vertexColors: true, roughness: rough, sheen: 0.35, ...extra }));

/** Tấm phẳng cong nhẹ (giấy, bìa) */
function sheetGeo(key: string, w: number, h: number, bend = 0.05) {
  return geo(key, () => {
    const g = new THREE.PlaneGeometry(w, h, 24, 16);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i);
      p.setZ(i, bend * (x * x) / (w * w) * 4 + noise3(x * 6, y * 6, 3) * 0.006);
    }
    g.computeVertexNormals();
    return g;
  });
}

/** Lathe có vân màu đỉnh (đĩa petri, bình xịt) */
function latheGeo(key: string, profile: [number, number][], c1: string, c2: string, seg = 56) {
  return geo(key, () => {
    const g = new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), seg);
    const p = g.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(p.count * 3);
    const A = new THREE.Color(c1), B = new THREE.Color(c2);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const cc = A.clone().lerp(B, 0.5 + noise3(x * 6, y * 6, z * 6) * 0.5);
      col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  });
}

/* ---------------- bàn thực hành + cây con trong chậu ---------------- */
const Bench: React.FC = () => (
  <group>
    <mesh position={[0, -2.68, 0]} geometry={geo('bench-top', () => new THREE.BoxGeometry(9.4, 0.22, 3.1))}
      material={mat('bench-wood', () => phys({
        map: canvasTex('bench-wood', 512, (ctx, S) => {
          ctx.fillStyle = '#c9a06b'; ctx.fillRect(0, 0, S, S);
          const rnd = rngSeed(71);
          for (let i = 0; i < 90; i++) {
            ctx.strokeStyle = `rgba(${120 + rnd() * 60},${82 + rnd() * 40},${40 + rnd() * 26},${0.25 + rnd() * 0.3})`;
            ctx.lineWidth = 1 + rnd() * 2.4;
            const y = rnd() * S; ctx.beginPath(); ctx.moveTo(0, y);
            for (let x = 0; x <= S; x += 32) ctx.lineTo(x, y + Math.sin(x / 60 + i) * 3);
            ctx.stroke();
          }
        }), roughness: 0.8,
      }))} />
    {[-4.3, 4.3].map(x => (
      <BoxM key={x} p={[x, -3.35, 0]} s={[0.28, 1.15, 2.7]} c="#8a6a44" />
    ))}
  </group>
);

/**
 * Lá non xanh nõn (xử lí cục bộ trong bài 16, không sửa plant.tsx):
 * phiến mỏng cong, màu xanh nõn tươi (gốc #69b83e → ngọn #a9e26b),
 * gân chính sáng, gân bên mờ — tuyệt đối không xám trắng như lá già
 * (LeafReal variant >= 3 là lá già vàng nhạt nên bài này không dùng).
 * Trục local như LeafReal: +x từ cuống ra ngọn.
 */
const YoungLeaf: React.FC<{
  p: V3; rot?: V3; s?: number; len?: number; wid?: number;
  droop?: number; petiole?: number;
}> = ({ p, rot, s = 1, len = 1.45, wid = 0.72, droop = 0.12, petiole = 0.18 }) => {
  const blade = geo(`young-leaf-${len}-${wid}-${droop}-${petiole}`, () => {
    const NU = 30, NV = 14, pos: number[] = [], col: number[] = [], idx: number[] = [];
    const cBase = new THREE.Color('#5cab36'), cMid = new THREE.Color('#86d94e');
    const cTip = new THREE.Color('#b5e97a'), cVein = new THREE.Color('#dcf5ae');
    const centerAt = (u: number): V3 => [
      petiole + u * len,
      Math.sin(u * Math.PI) * 0.03 * len,
      (Math.sin(u * Math.PI * 0.85) * 0.16 - droop * u * u) * len,
    ];
    for (let i = 0; i <= NU; i++) {
      const u = i / NU, c = centerAt(u);
      const halfW = (wid / 2) * Math.sin(Math.PI * Math.pow(u, 0.82)) ** 0.72;
      for (let j = 0; j <= NV; j++) {
        const v = (j / NV) * 2 - 1, av = Math.abs(v);
        const z = c[2] + 0.16 * len * 0.32 * av ** 1.6 - 0.05 * len * av ** 3;
        pos.push(c[0] - av * av * 0.06 * len * u, c[1] + v * halfW, z);
        let cc = cBase.clone().lerp(cMid, Math.min(1, u * 1.6)).lerp(cTip, Math.max(0, u - 0.55) * 1.4);
        if (av < 0.09) cc = cVein.clone(); // gân chính sáng
        else if (Math.sin((u * 22 - av * 4) * Math.PI) > 0.86) cc.lerp(cVein, 0.35); // gân bên
        cc.multiplyScalar(1 - av * 0.12);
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
  const midribPts: V3[] = [0, 0.35, 0.7, 1].map(u => [
    petiole + u * len,
    Math.sin(u * Math.PI) * 0.03 * len,
    (Math.sin(u * Math.PI * 0.85) * 0.16 - droop * u * u) * len - 0.012,
  ]);
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={blade}
        material={vMat('young-leaf-mat', 0.5, {
          side: THREE.DoubleSide, sheen: 0.5, sheenColor: new THREE.Color('#c6f09a'),
          clearcoat: 0.3, clearcoatRoughness: 0.55,
        })} />
      <Tube pts={midribPts} r={0.016} c="#a5d66d" seg={28} />
      <Tube pts={[[-0.06, 0, -0.04], [petiole * 0.45, 0, -0.015], [petiole + 0.04, 0, -0.01]]}
        r={0.026} c="#7fbf4d" seg={16} />
    </group>
  );
};

/** Cây con thật: chậu đất nung + thân cong theo bend + lá gân thật */
const PottedSeedling: React.FC<{ p: V3; bend?: number; s?: number; seed?: number }> =
  ({ p, bend = 0, s = 1, seed = 0 }) => {
    const top: V3 = [bend * 1.18, 2.42, 0.1];
    const node = (u: number): V3 => [
      bend * 1.18 * u * u, 0.42 + (2.42 - 0.42) * u, 0.04 + 0.06 * u,
    ];
    return (
      <group position={p} scale={s}>
        <PotReal p={[0, 0, 0]} s={1.02} />
        <Tube pts={[[0, 0.36, 0], node(0.35), node(0.68), top]} r={0.068} c="#4a7c43" seg={48} />
        {/* đốt thân hơi phình */}
        {[0.34, 0.62, 0.86].map((u, i) => (
          <mesh key={i} position={node(u)}
            geometry={blobGeo(`stem-node-${i}`, [0.082, 0.07, 0.082], seed + i * 3, 0.08, '#527a45', '#6a9a58', 3)}
            material={vMat('stem-node-mat', 0.62)} />
        ))}
        {/* variant chỉ 0–2 (lá xanh); variant >= 3 của plant.tsx là lá
            già vàng xám, tuyệt đối không dùng cho cây con */}
        <LeafReal p={node(0.36)} rot={[0.55, -0.5, 2.62]} s={0.62} len={1.85} wid={0.95} variant={seed % 3} droop={0.34} petiole={0.34} />
        <LeafReal p={node(0.6)} rot={[0.55, -0.45, 0.5 + bend * 0.35]} s={0.66} len={1.9} wid={0.98} variant={(seed + 1) % 3} droop={0.3} petiole={0.36} />
        <YoungLeaf p={node(0.84)} rot={[0.5, -0.9, 2.35]} s={0.52} len={1.7} wid={0.88} droop={0.24} petiole={0.3} />
        {/* chồi ngọn: hai lá non xanh nõn khép */}
        <YoungLeaf p={top} rot={[0.45, -0.4, 1.05 + bend * 0.5]} s={0.4} len={1.45} wid={0.72} droop={0.1} petiole={0.18} />
        <YoungLeaf p={top} rot={[0.45, 0.7, 1.75 + bend * 0.5]} s={0.36} len={1.4} wid={0.7} droop={0.12} petiole={0.16} />
      </group>
    );
  };

/* ---------------- sổ ghi chép + thước đo góc ---------------- */
function notebookTex(kind: 'plan' | 'report') {
  return canvasTex(`notebook-${kind}`, 512, (ctx, S) => {
    ctx.fillStyle = '#fdfcf6'; ctx.fillRect(0, 0, S, S);
    ctx.strokeStyle = 'rgba(96,165,250,0.55)'; ctx.lineWidth = 2;
    for (let y = 92; y < S - 30; y += 44) { ctx.beginPath(); ctx.moveTo(34, y); ctx.lineTo(S - 30, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(248,113,113,0.7)';
    ctx.beginPath(); ctx.moveTo(66, 20); ctx.lineTo(66, S - 20); ctx.stroke();
    ctx.fillStyle = '#1e3a5f'; ctx.font = 'bold 30px sans-serif';
    ctx.fillText(kind === 'plan' ? 'THỰC HÀNH CẢM ỨNG' : 'BÁO CÁO KẾT QUẢ', 84, 56);
    ctx.font = '24px sans-serif'; ctx.fillStyle = '#334155';
    const lines = kind === 'plan'
      ? ['Mẫu đối chứng: mọc thẳng', 'Hộp tối: ngọn cong về lỗ sáng', 'Hạt đặt ngang: rễ ↓  thân ↑', 'Góc cong đo được: ......°', 'Ảnh trước / sau cùng góc chụp']
      : ['Kết quả: lá cụp khi chạm', 'Giải thích: thể gối mất nước', 'Hồi phục: lá xoè lại', 'Kết luận: ứng động không', 'hướng kích thích'];
    lines.forEach((t, i) => ctx.fillText(t, 84, 128 + i * 44));
    // ô tích + hình cây phác thảo
    lines.forEach((_, i) => {
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 2.5;
      ctx.strokeRect(38, 106 + i * 44, 20, 20);
      ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(41, 117 + i * 44); ctx.lineTo(47, 123 + i * 44); ctx.lineTo(57, 108 + i * 44); ctx.stroke();
    });
    ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(430, 470); ctx.quadraticCurveTo(424, 400, 452, 356); ctx.stroke();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath(); ctx.ellipse(420, 392, 30, 13, -0.7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(466, 368, 30, 13, 0.6, 0, Math.PI * 2); ctx.fill();
  });
}
const Notebook: React.FC<{ p: V3; rot?: V3; kind: 'plan' | 'report' }> = ({ p, rot, kind }) => (
  <group position={p} rotation={rot}>
    <mesh geometry={sheetGeo('notebook-page', 1.85, 1.85, 0.035)}
      material={mat(`notebook-mat-${kind}`, () => phys({
        map: notebookTex(kind), roughness: 0.9, side: THREE.DoubleSide,
      }))} />
    {/* gáy xoắn */}
    {Array.from({ length: 9 }, (_, i) => (
      <Tube key={i} pts={[[-0.98, -0.8 + i * 0.2, 0.02], [-0.9, -0.74 + i * 0.2, 0.1], [-0.82, -0.8 + i * 0.2, 0.02]]}
        r={0.016} c="#64748b" seg={16} />
    ))}
    {/* bút chì */}
    <group position={[0.75, -1.05, 0.12]} rotation={[0, 0, -0.35]}>
      <mesh geometry={loftGeo('pencil', [[-0.55, 0, 0], [0.3, 0, 0], [0.52, 0, 0]],
        u => (u > 0.92 ? 0.045 * (1 - (u - 0.92) * 9) : 0.045), undefined, 6, 20)}>
        <M c="#f59e0b" r={0.55} />
      </mesh>
      <mesh position={[-0.6, 0, 0]} geometry={blobGeo('pencil-eraser', [0.07, 0.05, 0.05], 9, 0.05, '#f9a8d4', '#f472b6', 3)}
        material={vMat('eraser-mat', 0.85)} />
    </group>
  </group>
);

const Protractor: React.FC<{ p: V3; rot?: V3 }> = ({ p, rot }) => {
  const ticks = useMemo(() => Array.from({ length: 19 }, (_, i) => {
    const a = (i / 18) * Math.PI, long = i % 3 === 0;
    const r1 = long ? 0.52 : 0.6, r2 = 0.72;
    return [[Math.cos(a) * r1, Math.sin(a) * r1, 0.045], [Math.cos(a) * r2, Math.sin(a) * r2, 0.045]] as [V3, V3];
  }), []);
  return (
    <group position={p} rotation={rot}>
      <mesh geometry={geo('protractor', () => {
        const shape = new THREE.Shape();
        shape.absarc(0, 0, 0.78, 0, Math.PI, false);
        shape.lineTo(-0.78, 0);
        const hole = new THREE.Path();
        hole.absarc(0, 0, 0.44, 0, Math.PI, false);
        hole.lineTo(-0.44, 0);
        shape.holes.push(hole);
        return new THREE.ExtrudeGeometry(shape, { depth: 0.035, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, curveSegments: 48 });
      })} material={mat('protractor-mat', () => phys({
        color: '#bae6fd', transparent: true, opacity: 0.55, roughness: 0.15, clearcoat: 1, depthWrite: false,
      }))} />
      {ticks.map(([a, b], i) => <Tube key={i} pts={[a, b]} r={0.014} c="#0369a1" seg={8} />)}
      <Tube pts={[[-0.78, 0, 0.045], [0.78, 0, 0.045]]} r={0.016} c="#0369a1" seg={8} />
    </group>
  );
};

/* ---------------- đĩa petri + bông ẩm + hạt hướng trọng lực ---------------- */
const PetriDish: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={[s, s, s * 0.62]}>
    <mesh geometry={latheGeo('petri', [
      [0.001, -0.34], [1.9, -0.34], [2.28, -0.26], [2.42, 0.28], [2.5, 0.34], [2.38, 0.38], [2.3, 0.3],
    ], '#e0f2fe', '#bae6fd')}
      material={mat('petri-glass', () => phys({
        vertexColors: true, transparent: true, opacity: 0.42, roughness: 0.08,
        clearcoat: 1, side: THREE.DoubleSide, depthWrite: false,
      }))} />
  </group>
);

/** Bông ẩm: khối sợi xù + hàng trăm sợi bông instanced + giọt nước */
const WetCotton: React.FC<{ p: V3; s?: V3; seed?: number }> = ({ p, s = [2.05, 0.42, 1.15], seed = 5 }) => {
  const fibres = useMemo(() => {
    const rnd = rngSeed(seed * 331 + 7);
    const g = loftGeo('cotton-fibre', [[0, 0, 0], [0.03, 0.5, 0.01], [0.08, 1, 0]],
      u => 0.006 * (1 - u * 0.55), undefined, 5, 8);
    const m = mat('cotton-fibre-mat', () => phys({ color: '#f4f8ff', roughness: 0.95, sheen: 0.8, transparent: true, opacity: 0.88 }));
    const inst = new THREE.InstancedMesh(g, m, 300);
    const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < 300; i++) {
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd());
      const x = Math.cos(a) * rr * s[0] * 0.92, z = Math.sin(a) * rr * s[2] * 0.92;
      const y = s[1] * Math.sqrt(Math.max(0, 1 - rr * rr)) * 0.92;
      e.set((rnd() - 0.5) * 1.5, rnd() * Math.PI, (rnd() - 0.5) * 1.5);
      q.setFromEuler(e);
      const len = 0.08 + rnd() * 0.13;
      M4.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, len, 1));
      inst.setMatrixAt(i, M4);
    }
    inst.instanceMatrix.needsUpdate = true;
    return inst;
  }, [seed, s[0], s[1], s[2]]);
  return (
    <group position={p}>
      <mesh geometry={blobGeo(`cotton-${seed}-${s.join('-')}`, s, seed, 0.13, '#ffffff', '#dbeafe', 5)}
        material={vMat('cotton-mat', 0.96, { sheen: 0.9, sheenColor: new THREE.Color('#ffffff') })} />
      <primitive object={fibres} />
      {/* giọt nước đọng trên bông */}
      {[[-1.2, 0.34, 0.5], [0.7, 0.4, 0.62], [1.45, 0.26, -0.3], [-0.3, 0.44, -0.55]].map((d, i) => (
        <mesh key={i} position={d as V3}
          geometry={blobGeo(`cotton-drop-${i}`, [0.09, 0.055, 0.09], i * 7 + 2, 0.06, '#bae6fd', '#7dd3fc', 3)}
          material={mat('water-drop', () => phys({
            vertexColors: true, transparent: true, opacity: 0.75, roughness: 0.05, clearcoat: 1,
          }))} />
      ))}
    </group>
  );
};

/** Lông hút dọc rễ cong (instanced) */
const RootHairs: React.FC<{ pts: V3[] }> = ({ pts }) => {
  const inst = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q)));
    const rnd = rngSeed(1234);
    const g = loftGeo('root-hair', [[0, 0, 0], [0.02, 0.5, 0], [0.05, 1, 0]],
      u => 0.007 * (1 - u * 0.6), undefined, 5, 8);
    const m = mat('root-hair-mat', () => phys({ color: '#fdf3d0', roughness: 0.6, transparent: true, opacity: 0.92 }));
    const im = new THREE.InstancedMesh(g, m, 260);
    const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < 260; i++) {
      const u = 0.12 + rnd() * 0.82;
      const c = curve.getPointAt(u);
      const a = rnd() * Math.PI * 2;
      e.set(Math.cos(a) * 1.25, rnd() * 3, Math.sin(a) * 1.25);
      q.setFromEuler(e);
      const len = 0.1 + rnd() * 0.16;
      M4.compose(new THREE.Vector3(c.x, c.y, c.z + 0.02), q, new THREE.Vector3(1, len, 1));
      im.setMatrixAt(i, M4);
    }
    im.instanceMatrix.needsUpdate = true;
    return im;
  }, [JSON.stringify(pts)]);
  return <primitive object={inst} />;
};

/* ---------------- hộp tối giấy thật, MỘT lỗ sáng ---------------- */
function cardboardTex(dark: boolean) {
  return canvasTex(`cardboard-${dark ? 'dark' : 'kraft'}`, 512, (ctx, S) => {
    ctx.fillStyle = dark ? '#232833' : '#b08954'; ctx.fillRect(0, 0, S, S);
    const rnd = rngSeed(dark ? 41 : 42);
    for (let i = 0; i < 2600; i++) {
      ctx.strokeStyle = dark
        ? `rgba(${70 + rnd() * 50},${78 + rnd() * 50},${95 + rnd() * 55},${0.16 + rnd() * 0.25})`
        : `rgba(${130 + rnd() * 70},${95 + rnd() * 50},${55 + rnd() * 35},${0.2 + rnd() * 0.3})`;
      ctx.lineWidth = 1;
      const x = rnd() * S, y = rnd() * S, a = rnd() * Math.PI;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 11, y + Math.sin(a) * 11); ctx.stroke();
    }
    // gân sóng bìa carton mờ
    ctx.strokeStyle = dark ? 'rgba(0,0,0,0.35)' : 'rgba(90,60,30,0.3)';
    ctx.lineWidth = 3;
    for (let x = 0; x < S; x += 26) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, S); ctx.stroke(); }
  });
}
const cardboardMat = (dark: boolean) => mat(`cardboard-mat-${dark}`, () => phys({
  map: cardboardTex(dark), roughness: 0.94, side: THREE.DoubleSide,
}));

/** Thành phải của hộp: tấm bìa khoét đúng một lỗ tròn (extrude có lỗ thật) */
const HOLE: V3 = [0.18, 0.62, 0.62];
const DarkBox: React.FC = () => (
  <group>
    {/* lưng hộp */}
    <mesh position={[-1.55, -0.25, -1.02]} geometry={geo('box-back', () => new THREE.BoxGeometry(3.5, 4.7, 0.12))}
      material={cardboardMat(true)} />
    {/* thành trái */}
    <mesh position={[-3.28, -0.25, 0]} geometry={geo('box-side', () => new THREE.BoxGeometry(0.12, 4.7, 2.16))}
      material={cardboardMat(true)} />
    {/* nóc + đáy */}
    <mesh position={[-1.55, 2.14, 0]} geometry={geo('box-top', () => new THREE.BoxGeometry(3.5, 0.12, 2.16))}
      material={cardboardMat(true)} />
    <mesh position={[-1.55, -2.52, 0]} geometry={geo('box-top', () => new THREE.BoxGeometry(3.5, 0.12, 2.16))}
      material={cardboardMat(true)} />
    {/* thành phải khoét một lỗ tròn duy nhất ngang ngọn cây */}
    <mesh position={[0.18, -0.25, 0]} rotation={[0, Math.PI / 2, 0]}
      geometry={geo('box-holed-wall', () => {
        const shape = new THREE.Shape();
        shape.moveTo(-1.08, -2.35); shape.lineTo(1.08, -2.35);
        shape.lineTo(1.08, 2.35); shape.lineTo(-1.08, 2.35); shape.closePath();
        const hole = new THREE.Path();
        // lỗ ở z=0,18 → sau khi xoay Y 90° trục shape x thành -z
        hole.absarc(-0.62, 0.87, 0.3, 0, Math.PI * 2, true);
        shape.holes.push(hole);
        return new THREE.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: false, curveSegments: 44 });
      })}
      material={cardboardMat(true)} />
    {/* viền lỗ sáng: mép bìa cắt lộ lớp kraft + quầng sáng trong lỗ */}
    <Tube pts={Array.from({ length: 25 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2;
      return [0.3, HOLE[1] + Math.cos(a) * 0.3, HOLE[2] + Math.sin(a) * 0.3] as V3;
    })} r={0.035} c="#c9a06b" seg={72} closed />
    <mesh position={[0.22, HOLE[1], HOLE[2]]} rotation={[0, Math.PI / 2, 0]}
      geometry={geo('hole-glow', () => new THREE.CircleGeometry(0.29, 40))}
      material={mat('hole-glow-mat', () => new THREE.MeshBasicMaterial({
        color: '#fff3c4', transparent: true, opacity: 0.92, side: THREE.DoubleSide, toneMapped: false,
      }))} />
    {/* mép cắt mặt trước (cắt lớp để nhìn cây) lộ lõi bìa sáng */}
    <BoxM p={[-3.28, -0.25, 1.1]} s={[0.16, 4.7, 0.1]} c="#c9a06b" />
    <BoxM p={[-1.55, 2.14, 1.1]} s={[3.5, 0.16, 0.1]} c="#c9a06b" />
    <BoxM p={[0.18, -0.25, 1.1]} s={[0.16, 4.7, 0.1]} c="#c9a06b" />
    <BoxM p={[-1.55, -2.52, 1.1]} s={[3.5, 0.16, 0.1]} c="#c9a06b" />
    {/* băng dính dán góc nóc */}
    <BoxM p={[-3.1, 2.24, 0.75]} s={[0.62, 0.05, 0.34]} c="#e7d8b7" o={0.85} rot={[0, 0.5, 0]} />
    <BoxM p={[0.0, 2.24, -0.75]} s={[0.62, 0.05, 0.34]} c="#e7d8b7" o={0.85} rot={[0, -0.4, 0]} />
    {/* nhãn dán ngoài hộp */}
    <mesh position={[-2.55, 1.55, 1.13]} rotation={[0, 0, -0.06]}
      geometry={sheetGeo('box-label', 1.25, 0.62, 0.01)}
      material={mat('box-label-mat', () => phys({
        map: canvasTex('box-label', 256, (ctx, S) => {
          ctx.fillStyle = '#fef9e7'; ctx.fillRect(0, 0, S, S);
          ctx.strokeStyle = '#b45309'; ctx.lineWidth = 6; ctx.strokeRect(10, 10, S - 20, S - 20);
          ctx.fillStyle = '#7c2d12'; ctx.font = 'bold 44px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('HỘP TỐI', S / 2, 105);
          ctx.font = '30px sans-serif'; ctx.fillText('1 lỗ sáng →', S / 2, 160);
          ctx.fillText('Nhóm: ......', S / 2, 208);
        }), roughness: 0.9,
      }))} />
  </group>
);

/** Chùm sáng qua lỗ: RGBA mờ dần, NormalBlending — không bao giờ tối hơn nền */
const LightBeam: React.FC<{ from: V3; to: V3 }> = ({ from, to }) => {
  const g = useMemo(() => geo('light-beam', () => {
    const radial = 28, segs = 12, pos: number[] = [], col: number[] = [], idx: number[] = [];
    const A = new THREE.Vector3(...from), B = new THREE.Vector3(...to);
    const dir = B.clone().sub(A).normalize();
    const side = new THREE.Vector3(0, 0, 1).cross(dir).normalize();
    const up = dir.clone().cross(side).normalize();
    const base = new THREE.Color('#FFE9A8');
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const c = A.clone().lerp(B, u);
      const r = 0.27 + u * 0.42;
      for (let j = 0; j <= radial; j++) {
        const a = (j / radial) * Math.PI * 2;
        const d = side.clone().multiplyScalar(Math.cos(a)).addScaledVector(up, Math.sin(a));
        pos.push(c.x + d.x * r, c.y + d.y * r, c.z + d.z * r);
        col.push(base.r, base.g, base.b, (1 - u) * 0.85);
      }
    }
    for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j, b = a + radial + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const gg = new THREE.BufferGeometry();
    gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    gg.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
    gg.setIndex(idx); gg.computeVertexNormals();
    return gg;
  }), [from.join(','), to.join(',')]);
  return (
    <mesh geometry={g} raycast={() => null} renderOrder={18}
      material={mat('light-beam-mat', () => new THREE.MeshBasicMaterial({
        vertexColors: true, transparent: true, opacity: 0.34, depthWrite: false,
        blending: THREE.NormalBlending, side: THREE.DoubleSide, toneMapped: false,
      }))} />
  );
};

/* ---------------- trinh nữ: lá kép lông chim hai lần ---------------- */
/** Lá chét nhỏ: phiến cong có gân giữa sẫm, dùng instanced cho cả lá kép */
function leafletGeo() {
  return geo('mimosa-leaflet', () => {
    const NU = 14, NV = 8, pos: number[] = [], col: number[] = [], idx: number[] = [];
    const A = new THREE.Color('#2e9e4f'), B = new THREE.Color('#57c96b'), mid = new THREE.Color('#1d7038');
    for (let i = 0; i <= NU; i++) {
      const u = i / NU;
      const halfW = 0.085 * Math.sin(Math.PI * Math.pow(u, 0.8)) ** 0.7 + 0.001;
      for (let j = 0; j <= NV; j++) {
        const v = (j / NV) * 2 - 1;
        pos.push(u * 0.42, Math.sin(u * Math.PI) * 0.03 - u * u * 0.05, v * halfW + Math.abs(v) * 0.028);
        const cc = Math.abs(v) < 0.18 ? mid : A.clone().lerp(B, u * 0.8 + Math.abs(v) * 0.2);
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

/** Một lá kép trinh nữ: cuống có thể gối → trục chính → 4 lá lông chim → lá chét.
 *  folded=true: lá chét cụp áp trục, trục rủ xuống. */
const MimosaLeaf: React.FC<{ base: V3; dir: number; folded?: boolean; s?: number }> =
  ({ base, dir, folded = false, s = 1 }) => {
    const droop = folded ? -0.98 : 0.5;
    const tip: V3 = [base[0] + dir * 1.55 * s, base[1] + droop * s, base[2]];
    const rachisPts: V3[] = [
      base,
      [base[0] + dir * 0.55 * s, base[1] + (droop * 0.45 + 0.16) * s, base[2] + 0.04],
      [base[0] + dir * 1.08 * s, base[1] + (droop * 0.8 + 0.1) * s, base[2] + 0.06],
      tip,
    ];
    const leaflets = useMemo(() => {
      const curve = new THREE.CatmullRomCurve3(rachisPts.map(q => new THREE.Vector3(...q)));
      const mats: THREE.Matrix4[] = [];
      const rnd = rngSeed(folded ? 77 : 78);
      // 4 cặp lá lông chim dọc trục chính
      for (let pin = 0; pin < 4; pin++) {
        const u0 = 0.3 + pin * 0.2;
        const origin = curve.getPointAt(u0);
        for (const sideSign of [-1, 1]) {
          const pinDir = new THREE.Vector3(
            dir * (folded ? 0.85 : 0.55),
            folded ? -0.5 : 0.42,
            sideSign * (folded ? 0.28 : 0.85),
          ).normalize();
          const pinLen = (0.95 - pin * 0.13) * s;
          // lá chét hai hàng dọc trục lá lông chim
          for (let k = 0; k < 11; k++) {
            const f = 0.12 + (k / 10) * 0.88;
            const c = origin.clone().addScaledVector(pinDir, f * pinLen);
            for (const ls of [-1, 1]) {
              const e = new THREE.Euler(
                folded ? ls * 1.35 : ls * 0.55,
                dir > 0 ? -0.5 : Math.PI + 0.5,
                folded ? -1.15 : 0.5 - f * 0.35,
              );
              const q = new THREE.Quaternion().setFromEuler(e);
              const sc = s * (0.8 + rnd() * 0.35) * (1 - f * 0.25);
              mats.push(new THREE.Matrix4().compose(c, q, new THREE.Vector3(sc, sc, sc)));
            }
          }
        }
      }
      const im = new THREE.InstancedMesh(leafletGeo(),
        mat('mimosa-leaflet-mat', () => phys({
          vertexColors: true, roughness: 0.62, side: THREE.DoubleSide, sheen: 0.4,
        })), mats.length);
      mats.forEach((m, i) => im.setMatrixAt(i, m));
      im.instanceMatrix.needsUpdate = true;
      return im;
    }, [base.join(','), dir, folded, s]);
    const pinnae = useMemo(() => {
      const curve = new THREE.CatmullRomCurve3(rachisPts.map(q => new THREE.Vector3(...q)));
      const out: V3[][] = [];
      for (let pin = 0; pin < 4; pin++) {
        const origin = curve.getPointAt(0.3 + pin * 0.2);
        for (const sideSign of [-1, 1]) {
          const pinDir = new THREE.Vector3(
            dir * (folded ? 0.85 : 0.55), folded ? -0.5 : 0.42,
            sideSign * (folded ? 0.28 : 0.85)).normalize();
          const pinLen = (0.95 - pin * 0.13) * s;
          const end = origin.clone().addScaledVector(pinDir, pinLen);
          const midP = origin.clone().addScaledVector(pinDir, pinLen * 0.55);
          midP.y += folded ? -0.05 : 0.06;
          out.push([origin.toArray() as V3, midP.toArray() as V3, end.toArray() as V3]);
        }
      }
      return out;
    }, [base.join(','), dir, folded, s]);
    return (
      <group>
        {/* thể gối phình ở gốc cuống lá */}
        <mesh position={base} rotation={[0, 0, dir > 0 ? -0.5 : 0.5]}
          geometry={loftGeo(`pulvinus-${folded}`, [[-0.16, 0, 0], [0, 0.02, 0], [0.18, 0.05, 0]],
            u => 0.045 + Math.sin(u * Math.PI) * (folded ? 0.035 : 0.055),
            u => new THREE.Color('#7c5cbf').lerp(new THREE.Color('#4c9a45'), u), 16, 24)}
          material={vMat('pulvinus-mat', 0.5)} />
        <Tube pts={rachisPts} r={0.038} c="#3f9142" seg={44} />
        {pinnae.map((pts, i) => <Tube key={i} pts={pts} r={0.02} c="#4c9a45" seg={28} />)}
        <primitive object={leaflets} />
      </group>
    );
  };

/**
 * Bàn tay thật chạm lá trinh nữ: ngón trỏ ba đốt rõ khớp (khớp phình,
 * nếp gấp da), đệm đầu ngón, móng có biểu bì + quầng trắng + viền đầu
 * móng; ngón giữa cong phía sau, mu bàn tay dẹt nối cổ tay ở góc trên.
 */
const Finger: React.FC = () => {
  const skinMat = vMat('finger-mat', 0.58, { clearcoat: 0.25, sheen: 0.3 });
  const skinCol = (u: number, a: number) => new THREE.Color('#d99a68').lerp(
    new THREE.Color('#eec39e'), 0.5 + Math.sin(a) * 0.3 + u * 0.25);
  /* profile ngón trỏ (u=0 gốc, u=1 đầu ngón): khớp phình u≈0,4/0,7 */
  const fingerR = (u: number) =>
    (0.27 - u * 0.095)
    * (1 + 0.1 * Math.exp(-((u - 0.4) ** 2) / 0.0035)
         + 0.09 * Math.exp(-((u - 0.7) ** 2) / 0.0035)
         - 0.055 * Math.exp(-((u - 0.55) ** 2) / 0.0025));
  return (
    <group>
      {/* mu bàn tay + cổ tay: loft dẹt (scale z) thay khối trứng cũ */}
      <mesh position={[1.42, 2.24, 0.8]} rotation={[0.15, 0.25, -0.62]} scale={[1, 1, 0.68]}
        geometry={loftGeo('palm-loft', [[-0.62, 0, 0], [-0.1, 0.06, 0], [0.55, 0.14, 0]],
          u => 0.3 + Math.sin(u * Math.PI) * 0.14 - u * 0.03, skinCol, 24, 40)}
        material={skinMat} />
      {/* gờ khớp ngón tay trên mu bàn tay */}
      {[[0.98, 2.02], [1.16, 2.16], [1.34, 2.3]].map(([x, y], i) => (
        <mesh key={i} position={[x, y, 0.98]} rotation={[0, 0, -0.6]}
          geometry={blobGeo(`knuckle-${i}`, [0.11, 0.09, 0.07], 20 + i, 0.05, '#e0a878', '#eec39e', 3)}
          material={skinMat} />
      ))}
      {/* ngón giữa cong phía sau ngón trỏ */}
      <mesh geometry={loftGeo('finger-middle',
        [[1.12, 2.18, 0.52], [0.62, 1.86, 0.5], [0.22, 1.62, 0.52], [0.02, 1.48, 0.54]],
        u => (0.22 - u * 0.07) * (1 + 0.09 * Math.exp(-((u - 0.45) ** 2) / 0.004)
          + 0.08 * Math.exp(-((u - 0.75) ** 2) / 0.004)),
        skinCol, 22, 48)}
        material={skinMat} />
      <mesh position={[0.12, 1.56, 0.64]} rotation={[0.45, 0.15, -0.8]}
        geometry={blobGeo('middle-nail', [0.13, 0.04, 0.105], 6, 0.02, '#f2cfc0', '#fbe9df', 4)}
        material={vMat('nail-mat', 0.3, { clearcoat: 0.7 })} />
      {/* ngón trỏ chạm lá */}
      <mesh geometry={loftGeo('finger',
        [[1.18, 2.02, 0.85], [0.64, 1.56, 0.78], [0.16, 1.24, 0.68], [-0.24, 1.04, 0.62]],
        fingerR, skinCol, 26, 60)}
        material={skinMat} />
      {/* đệm đầu ngón */}
      <mesh position={[-0.27, 1.0, 0.58]} rotation={[0, 0, -0.7]}
        geometry={blobGeo('fingertip', [0.185, 0.16, 0.16], 12, 0.035, '#e8ac7e', '#f4cdaa', 4)}
        material={skinMat} />
      {/* móng ngón trỏ + quầng trắng + biểu bì + viền đầu móng */}
      <mesh position={[-0.1, 1.19, 0.76]} rotation={[0.5, 0.2, -0.75]}
        geometry={blobGeo('fingernail', [0.165, 0.042, 0.13], 4, 0.015, '#f2cfc0', '#fbe9df', 4)}
        material={vMat('nail-mat', 0.28, { clearcoat: 0.75 })} />
      <mesh position={[0.03, 1.27, 0.8]} rotation={[0.5, 0.2, -0.75]}
        geometry={blobGeo('lunula', [0.07, 0.03, 0.075], 7, 0.02, '#fdf3ec', '#ffffff', 3)}
        material={vMat('nail-mat', 0.3, { clearcoat: 0.6 })} />
      <Tube pts={[[0.1, 1.18, 0.72], [0.12, 1.3, 0.8], [0.02, 1.38, 0.82], [-0.08, 1.34, 0.78]]}
        r={0.018} c="#d99a72" seg={24} />
      <Tube pts={[[-0.24, 1.08, 0.72], [-0.26, 1.16, 0.8], [-0.18, 1.24, 0.84]]}
        r={0.015} c="#fff6ee" seg={20} />
      {/* nếp gấp khớp: hai đường cong tại mỗi khớp ngón trỏ */}
      {[0.4, 0.7].map((u, i) => {
        const cx = 1.18 + (-0.24 - 1.18) * u, cy = 2.02 + (1.04 - 2.02) * u;
        const cz = 0.85 + (0.62 - 0.85) * u;
        return (
          <group key={i}>
            {[0, 0.06].map((d, k) => (
              <Tube key={k} pts={[
                [cx - 0.13 + d * 0.7, cy + 0.16 + d * 0.7, cz + 0.08],
                [cx + d * 0.7, cy + 0.2 + d * 0.7, cz + 0.14],
                [cx + 0.13 + d * 0.7, cy + 0.13 + d * 0.7, cz + 0.08],
              ]} r={0.013} c="#c98d5f" seg={24} />
            ))}
          </group>
        );
      })}
    </group>
  );
};

/** Kéo cắt hộp + bình xịt nước (an toàn thực hành) */
const Scissors: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p} rotation={[0, 0, 0.5]}>
    {[0.16, -0.16].map((a, i) => (
      <group key={i} rotation={[0, 0, a]}>
        <mesh geometry={geo(`scissor-blade-${i}`, () => {
          const shape = new THREE.Shape();
          shape.moveTo(0, -0.055); shape.lineTo(0.85, -0.012); shape.lineTo(0.98, 0.02);
          shape.lineTo(0.1, 0.075); shape.lineTo(0, 0.05); shape.closePath();
          return new THREE.ExtrudeGeometry(shape, { depth: 0.028, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008 });
        })} material={mat('scissor-steel', () => phys({ color: '#cbd5e1', metalness: 0.85, roughness: 0.28 }))} />
        <Tube pts={Array.from({ length: 21 }, (_, k) => {
          const t = (k / 20) * Math.PI * 2;
          return [-0.34 + Math.cos(t) * 0.24, Math.sin(t) * 0.17, 0.02] as V3;
        })} r={0.045} c="#dc2626" seg={48} closed />
      </group>
    ))}
    {/* audit-allow: ốc pivot nhỏ của kéo */}
    <Ball p={[0.05, 0, 0.06]} r={0.07} c="#64748b" />
  </group>
);

const SprayBottle: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <mesh geometry={latheGeo('spray-bottle', [
      [0.001, -0.62], [0.4, -0.62], [0.47, -0.5], [0.47, 0.28], [0.38, 0.48], [0.17, 0.56], [0.17, 0.72],
    ], '#7dd3fc', '#38bdf8')}
      material={mat('spray-mat', () => phys({
        vertexColors: true, transparent: true, opacity: 0.72, roughness: 0.18, clearcoat: 0.8,
      }))} />
    {/* nước trong bình */}
    <mesh position={[0, -0.18, 0]} geometry={blobGeo('spray-water', [0.42, 0.42, 0.42], 6, 0.02, '#38bdf8', '#0284c7', 4)}
      material={mat('spray-water-mat', () => phys({ vertexColors: true, transparent: true, opacity: 0.8, roughness: 0.1 }))} />
    <BoxM p={[0.05, 0.86, 0]} s={[0.62, 0.2, 0.24]} c="#0369a1" />
    <BoxM p={[-0.28, 0.68, 0]} s={[0.14, 0.42, 0.18]} c="#0284c7" rot={[0, 0, 0.35]} />
    <Tube pts={[[0.34, 0.88, 0], [0.52, 0.88, 0]]} r={0.055} c="#075985" seg={10} />
    {/* tia sương phun ra */}
    <Flow path={[[0.58, 0.88, 0.1], [1.0, 0.95, 0.14], [1.45, 0.82, 0.16]]} n={5} c="#7dd3fc" r={0.045} speed={0.7} />
  </group>
);

/* ---------------- cảnh 4 giai đoạn ---------------- */
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  const rootPts: V3[] = [[-0.95, -0.32, 0.55], [-1.55, -0.62, 0.58], [-1.92, -1.25, 0.6], [-1.98, -1.95, 0.62]];
  return (
    <group>
      <Bench />

      {/* GĐ1: chuẩn bị — cây con, đối chứng, hạt, sổ ghi, thước đo góc */}
      <Damp exact s={w(0)}>
        <Part id="seedling">
          <PottedSeedling p={[-3.15, -2.02, 0]} seed={1} />
          <Tag show={stage === 0} p={[-3.15, 1.75, 0]} tone="emerald">Cây thẳng, khoẻ, đủ ẩm</Tag>
        </Part>
        <Part id="control">
          <PottedSeedling p={[-0.75, -2.02, 0.15]} seed={6} />
          <Tag show={stage === 0} p={[-0.75, 1.75, 0]} tone="slate">Đối chứng</Tag>
          {/* vòng đánh dấu mẫu đối chứng trên mặt bàn */}
          <Tube pts={Array.from({ length: 33 }, (_, i) => {
            const a = (i / 32) * Math.PI * 2;
            return [-0.75 + Math.cos(a) * 0.95, -2.52, 0.15 + Math.sin(a) * 0.62] as V3;
          })} r={0.03} c="#65a30d" seg={72} closed />
        </Part>
        {/* đĩa hạt nảy mầm trên bông ẩm */}
        <PetriDish p={[1.55, -2.18, 0.35]} s={0.62} />
        <WetCotton p={[1.55, -2.28, 0.35]} s={[1.15, 0.24, 0.68]} seed={11} />
        {[1.0, 1.55, 2.1].map((x, i) => (
          <RealSeed key={i} p={[x, -1.92, 0.55]} s={0.62} rot={[0.3, i * 0.8, 1.25]} sprout />
        ))}
        <Tag show={stage === 0} p={[1.55, -0.95, 0]} tone="amber">Hạt nảy mầm đồng đều</Tag>
        <Part id="record">
          <Notebook p={[3.35, 0.55, 0.1]} rot={[-0.08, -0.22, 0.04]} kind="plan" />
          <Protractor p={[2.35, -1.55, 0.75]} rot={[-0.5, 0.15, 0.1]} />
          <Tag show={stage === 0} p={[3.3, 2.15, 0]} tone="sky">Ghi hướng ban đầu · đo góc cong</Tag>
        </Part>
        <SprayBottle p={[-4.15, -1.9, 0.55]} />
        <Tag show={stage === 0} p={[-0.6, -3.15, 0.8]} tone="slate">Chỉ thay đổi một yếu tố mỗi thí nghiệm</Tag>
      </Damp>

      {/* GĐ2: hướng sáng — hộp tối một lỗ sáng + đối chứng sáng đều */}
      <Damp exact s={w(1)}>
        <Part id="light_hole">
          <DarkBox />
          <Tag show={stage === 1} p={[-1.55, 2.85, 0]} tone="slate">Hộp tối đục · một lỗ sáng duy nhất</Tag>
        </Part>
        <SunGlow p={[3.9, 2.5, 0.4]} s={0.85} target={HOLE} />
        <LightBeam from={[0.16, HOLE[1], HOLE[2]]} to={[-0.62, 0.42, 0.4]} />
        <Flow path={[[3.55, 2.15, 0.55], [2.2, 1.45, 0.5], [0.9, 0.95, 0.42], [0.2, 0.64, 0.34], [-0.35, 0.5, 0.36], [-0.62, 0.44, 0.38]]}
          n={6} c="#fbbf24" r={0.06} speed={0.55} />
        <Part id="phototropism_result">
          <PottedSeedling p={[-1.8, -2.02, 0.12]} bend={1.12} seed={2} />
          <Arrow a={[-1.55, -0.15, 0.85]} b={[-0.62, 0.3, 0.85]} c="#22c55e" r={0.045} />
          <Tag show={stage === 1} p={[-1.7, -3.15, 0.9]} tone="emerald">Ngọn cong về phía lỗ sáng</Tag>
        </Part>
        <Part id="control">
          <PottedSeedling p={[2.95, -2.02, 0]} seed={8} />
          <Tag show={stage === 1} p={[2.95, 1.7, 0]} tone="slate">Đối chứng sáng đều: mọc thẳng</Tag>
        </Part>
      </Damp>

      {/* GĐ3: hướng trọng lực — hạt đặt ngang trên bông ẩm */}
      <Damp exact s={w(2)}>
        <Part id="gravity_setup">
          <PetriDish p={[0.15, -1.62, 0]} s={1.18} />
          <WetCotton p={[0.15, -1.78, 0]} s={[2.35, 0.5, 1.32]} seed={5} />
          <Tag show={stage === 2} p={[0.15, 2.55, 0]} tone="sky">Bông ẩm · tối hoặc sáng yếu đều</Tag>
          <Arrow a={[3.85, 1.9, 0.45]} b={[3.85, 0.7, 0.45]} c="#0284c7" r={0.055} />
          <Tag show={stage === 2} p={[3.85, 2.45, 0]} tone="sky">Trọng lực ↓</Tag>
        </Part>
        {/* hạt đặt ngang: vỏ hạt có rốn hạt, mầm thoát ra hai đầu */}
        <RealSeed p={[-0.55, -0.28, 0.55]} s={1.15} rot={[0.15, 0.3, 1.42]} />
        <Part id="shoot_response">
          <Tube pts={[[-0.18, -0.12, 0.58], [0.62, 0.22, 0.58], [1.08, 0.95, 0.58], [1.18, 1.72, 0.58]]}
            r={0.085} c="#3f9142" seg={56} />
          <YoungLeaf p={[1.1, 1.7, 0.55]} rot={[0.55, -0.5, 2.62]} s={0.55} len={1.8} wid={0.92} droop={0.3} petiole={0.3} />
          <YoungLeaf p={[1.24, 1.7, 0.55]} rot={[0.55, -0.5, 0.42]} s={0.58} len={1.85} wid={0.95} droop={0.28} petiole={0.32} />
          <Tag show={stage === 2} p={[2.35, 0.75, 0]} tone="emerald">Thân cong lên ↑</Tag>
        </Part>
        <Part id="root_response">
          <mesh geometry={loftGeo('gravity-root', rootPts,
            u => 0.085 * (1 - u * 0.55),
            u => new THREE.Color('#c98d4e').lerp(new THREE.Color('#f6e7c1'), u * 0.85), 16, 52)}
            material={vMat('gravity-root-mat', 0.66)} />
          <RootHairs pts={rootPts} />
          {/* chóp rễ */}
          <mesh position={[-1.98, -2.02, 0.62]}
            geometry={blobGeo('root-cap', [0.075, 0.13, 0.075], 8, 0.1, '#e8cf9e', '#c9a86a', 3)}
            material={vMat('root-cap-mat', 0.6)} />
          <Tag show={stage === 2} p={[-3.15, -0.7, 0]} tone="amber">Rễ cong xuống ↓</Tag>
        </Part>
        {/* auxin dồn phía dưới chỗ cong (hạt nhỏ) */}
        {[[0.35, -0.02], [0.62, 0.12], [0.88, 0.42], [-1.3, -0.78], [-1.68, -1.18]].map(([x, y], i) => (
          // audit-allow: hạt auxin nhỏ minh hoạ phân bố hormone
          <Ball key={i} p={[x, y, 0.78]} r={0.075} c="#f59e0b" />
        ))}
        <Tag show={stage === 2} p={[1.15, -0.85, 0.6]} tone="amber">Auxin dồn phía dưới</Tag>
        <Part id="control">
          <PetriDish p={[-3.65, -2.2, 0.3]} s={0.52} />
          <WetCotton p={[-3.65, -2.3, 0.3]} s={[0.95, 0.2, 0.55]} seed={13} />
          <RealSeed p={[-3.65, -1.72, 0.45]} s={0.72} rot={[0, 0.4, 0.12]} />
          <Tube pts={[[-3.65, -2.05, 0.5], [-3.68, -2.45, 0.52]]} r={0.045} c="#d6a35c" seg={16} />
          <Tube pts={[[-3.65, -1.35, 0.5], [-3.6, -0.85, 0.52]]} r={0.05} c="#65a30d" seg={16} />
          <YoungLeaf p={[-3.6, -0.82, 0.42]} rot={[0, 0.4, 0.65]} s={0.34} len={1.5} wid={0.78} droop={0.22} petiole={0.22} />
          <Tag show={stage === 2} p={[-3.65, 0.15, 0]} tone="slate">Đối chứng đặt thẳng</Tag>
        </Part>
        <Tag show={stage === 2} p={[0.55, -3.15, 0.8]} tone="slate">Sau khoảng 1 ngày: chụp ảnh, ghi hướng mới</Tag>
      </Damp>

      {/* GĐ4: trinh nữ cụp lá + báo cáo + an toàn */}
      <Damp exact s={w(3)}>
        <PotReal p={[-2.15, -2.02, 0]} s={1.15} />
        <MimosaStem p={[-2.15, -1.6, 0]} s={1.05} />
        <Part id="mimosa">
          <MimosaLeaf2 base={[-2.1, 0.35, 0.05]} dir={2.6} s={1.0} seed={2} /><MimosaLeaf2 base={[-2.12, -0.5, 0.02]} dir={2.95} s={0.85} seed={5} />
          
          <MimosaLeaf2 base={[-2.05, 0.35, 0.1]} dir={0.75} s={1.05} fold={0.95} seed={3} />
          <Tag show={stage === 3} p={[-3.55, 1.85, 0]} tone="emerald">Đối chứng: lá xoè</Tag>
          <Tag show={stage === 3} p={[-0.9, -1.25, 0.5]} tone="rose">Bị chạm: cụp, rủ cuống</Tag>
        </Part>
        <Part id="touch_stimulus">
          <group position={[0.95, 0.65, 0.55]} rotation={[0, 0, 0.42]} scale={0.6}><ForearmHandReal flip sleeve="long" plain /></group>
        </Part>
        <Part id="pulvinus">
          <Flow path={[[-0.35, 0.55, 0.55], [-1.15, 0.18, 0.55], [-1.85, 0.3, 0.5]]} n={3} c="#38bdf8" r={0.055} speed={0.55} />
          <Tag show={stage === 3} p={[-2.15, -3.15, 0.8]} tone="slate">Thể gối mất nước → cụp · hồi phục → xoè lại</Tag>
        </Part>
        <Part id="record">
          <Notebook p={[3.9, 0.0, 0.05]} rot={[-0.08, -0.2, 0.03]} kind="report" />
          <Tag show={stage === 3} p={[3.7, 2.75, 0]} tone="sky">Báo cáo: kết quả · giải thích · kết luận</Tag>
        </Part>
        <Part id="safety">
          <Scissors p={[2.15, -1.95, 0.75]} />
          <SprayBottle p={[3.75, -1.9, 0.45]} />
          <Tag show={stage === 3} p={[2.95, -3.15, 0.8]} tone="rose">Rửa tay · cẩn thận dao, kéo · đèn xa hộp giấy</Tag>
        </Part>
      </Damp>

      <Label id="seedling" p={[-4.15, 0.7, 0.4]} anchor={[-3.45, 0.25, 0.45]} onlySelected />
      <Label id="control" p={[kf(t, [-0.75, 3.9, -3.65, 5.5]), kf(t, [2.6, 2.5, 0.85, 0]), 0.45]}
        anchor={[kf(t, [-0.75, 2.95, -3.65, 5.5]), kf(t, [0.9, 0.9, -0.4, 0]), 0.5]} onlySelected={stage !== 0} />
      <Label id="record" p={[kf(t, [4.35, 5.5, 5.5, 4.35]), kf(t, [0.2, 0, 0, 0.6]), 0.45]}
        anchor={[kf(t, [3.95, 5.5, 5.5, 3.65]), kf(t, [0.55, 0, 0, 0.95]), 0.5]} onlySelected />
      <Label id="light_hole" p={[-3.9, 1.9, 0.5]} anchor={[-2.6, 1.5, 0.6]} />
      <Label id="phototropism_result" p={[0.75, 2.9, 0.5]} anchor={[-0.55, 0.45, 0.55]} onlySelected />
      <Label id="gravity_setup" p={[-2.9, -2.9, 0.55]} anchor={[-1.7, -1.9, 0.6]} onlySelected />
      <Label id="root_response" p={[-3.9, -1.7, 0.6]} anchor={[-2.0, -1.95, 0.7]} onlySelected />
      <Label id="shoot_response" p={[3.1, 2.75, 0.55]} anchor={[1.25, 1.85, 0.65]} onlySelected />
      <Label id="mimosa" p={[-4.2, -0.55, 0.45]} anchor={[-3.55, 0.55, 0.5]} onlySelected />
      <Label id="touch_stimulus" p={[0.2, 2.55, 0.4]} anchor={[-0.35, 0.35, 0.6]} />
      <Label id="pulvinus" p={[-4.15, -1.85, 0.55]} anchor={[-2.05, 0.32, 0.6]} onlySelected />
      <Label id="safety" p={[4.3, -2.3, 0.6]} anchor={[3.55, -1.6, 0.65]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m16_plant_responsiveness_lab',
  titleVi: 'Thực hành cảm ứng ở thực vật',
  titleEn: 'Practical: Responsiveness in Plants',
  source: 'SGK Sinh học 11 KNTT – Bài 16',
  parts,
  stages: [
    { titleVi: 'Chuẩn bị và đối chứng', titleEn: 'Preparation and control', descVi: 'Chọn cây con, hạt nảy mầm đồng đều; bố trí mẫu đối chứng, chỉ thay đổi một yếu tố, ghi ảnh ban đầu.', descEn: 'Select uniform seedlings and seeds, set up a control and record the starting state.' },
    { titleVi: 'Thí nghiệm hướng sáng', titleEn: 'Phototropism experiment', descVi: 'Cây trong hộp tối cong về phía lỗ sáng; cây đối chứng chiếu sáng đều mọc thẳng.', descEn: 'The shoot in the dark box bends to the light hole; the evenly lit control grows straight.' },
    { titleVi: 'Thí nghiệm hướng trọng lực', titleEn: 'Gravitropism experiment', descVi: 'Hạt nảy mầm đặt ngang trên bông ẩm: rễ cong xuống, thân cong lên sau khoảng một ngày.', descEn: 'Horizontal germinated seeds on moist cotton: root bends down, shoot bends up.' },
    { titleVi: 'Ứng động trinh nữ và thu hoạch', titleEn: 'Mimosa movement and reporting', descVi: 'Chạm nhẹ lá trinh nữ cụp do thể gối mất sức trương, hồi phục xoè lại; viết báo cáo, đảm bảo an toàn.', descEn: 'Touch folds mimosa leaflets through pulvinus turgor loss; record results and work safely.' },
  ],
  Scene,
  camera: [0, 0.25, 10.4],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
};
export default def;
