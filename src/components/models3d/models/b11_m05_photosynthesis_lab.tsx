import React from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, Ball, Flow, Tag, Arrow, Damp, Rod, Tube, kf } from '../engine';
import { Mol } from './b11_shared';
import { SunGlow, MoonCrater } from '../kits/nature';
import {
  LeafReal, SlideGlass, GlassFlask, GlassJar,
  PaperSheet, PigmentBand, GlassBeaker, PotReal, StemReal,
  PondweedShoot, FunnelGlass, GasCollectTube, FlameReal, DarkCover,
} from '../kits/plant';
import { MicroscopePlate } from './b11_m03_water_minerals_lab';

/* ------------------------------------------------------------------ */
/* Lá thí nghiệm tinh bột dựng cục bộ (không chạm kit): CÙNG một hình */
/* học lá dùng cho cả hai cảnh (bịt giấy đen / thử iodine), cùng góc   */
/* quay + kích thước khi đặt cảnh. Giấy đen là lưới đúng nửa dưới lá  */
/* (v từ -1 tới 0, cùng đường bao + cùng mặt cong với phiến), vùng    */
/* trắng/vàng nhạt sau iodine là đúng nửa dưới đó (v < 0,5 trong UV)  */
/* nên hai vùng trùng khít tuyệt đối. Gân chính là đường thẳng y = 0  */
/* -> ranh giới là dải ngang thẳng rõ khi lá đặt ngang. Cache module.  */
/* ------------------------------------------------------------------ */
const LEAF_LEN = 2.0, LEAF_WID = 1.3, LEAF_X0 = 0.35;
function leafSurf(u: number, v: number): [number, number, number] {
  const halfW = (LEAF_WID / 2) * Math.sin(Math.PI * Math.pow(u, 0.82)) ** 0.72
    * (1 + 0.02 * Math.sin(u * 40));
  const av = Math.abs(v);
  const zc = (Math.sin(u * Math.PI * 0.85) * 0.14 - 0.16 * u * u) * LEAF_LEN;
  const z = zc + 0.045 * LEAF_LEN * av ** 1.6 - 0.04 * LEAF_LEN * av ** 3
    + 0.012 * LEAF_LEN * Math.sin(u * 30 + v * 2) * av ** 3;
  return [LEAF_X0 + u * LEAF_LEN - av * av * 0.05 * LEAF_LEN * u, v * halfW, z];
}
function leafGridGeo(v0: number, v1: number, zOff: number): THREE.BufferGeometry {
  const NU = 36, NV = 14;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= NU; i++) {
    const u = i / NU;
    for (let j = 0; j <= NV; j++) {
      const v = v0 + (j / NV) * (v1 - v0);
      const [x, y, z] = leafSurf(u, v);
      pos.push(x, y, z + zOff);
      uv.push(u, (v + 1) / 2);
    }
  }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
    const a = i * (NV + 1) + j, b = a + NV + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const _iodineCache = new Map<string, THREE.BufferGeometry | THREE.Texture | THREE.Material>();
function iodineBladeGeo(): THREE.BufferGeometry {
  let g = _iodineCache.get('blade') as THREE.BufferGeometry;
  if (!g) { g = leafGridGeo(-1, 1, 0); _iodineCache.set('blade', g); }
  return g;
}
function iodinePaperGeo(side: 1 | -1): THREE.BufferGeometry {
  const k = `paper${side}`;
  let g = _iodineCache.get(k) as THREE.BufferGeometry;
  if (!g) { g = leafGridGeo(-1, 0, side * 0.035); _iodineCache.set(k, g); }
  return g;
}
function iodineTexture(mode: 'covered' | 'stained'): THREE.Texture {
  const k = `tex-${mode}`;
  const hit = _iodineCache.get(k) as THREE.Texture;
  if (hit) return hit;
  const S = 1024;
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const ctx = cv.getContext('2d')!;
  let sd = mode === 'covered' ? 611 : 612;
  const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  if (mode === 'covered') {
    const g = ctx.createLinearGradient(0, 0, S, 0);
    g.addColorStop(0, '#3d9242'); g.addColorStop(0.55, '#2e7d32'); g.addColorStop(1, '#27682c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
  } else {
    // Canvas nửa trên (flipY -> v > 0,5 = nửa trên lá): xanh tím iodine.
    // Canvas nửa dưới (v < 0,5 = nửa bị che): trắng/vàng nhạt, trùng khít
    // đúng vùng giấy đen ở cảnh trước.
    const gTop = ctx.createLinearGradient(0, 0, S, S / 2);
    gTop.addColorStop(0, '#4338ca'); gTop.addColorStop(0.55, '#312e81'); gTop.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = gTop; ctx.fillRect(0, 0, S, S / 2);
    const gBot = ctx.createLinearGradient(0, S / 2, S, S);
    gBot.addColorStop(0, '#f6efce'); gBot.addColorStop(1, '#e7d9ab');
    ctx.fillStyle = gBot; ctx.fillRect(0, S / 2, S, S / 2);
  }
  // Loang mô + gân bên, vẽ riêng từng nửa để không lem qua ranh giới.
  for (const half of [0, 1]) {
    ctx.save();
    ctx.beginPath(); ctx.rect(0, half * S / 2, S, S / 2); ctx.clip();
    for (let i = 0; i < 650; i++) {
      const x = rnd() * S, y = half * S / 2 + rnd() * S / 2, r = 5 + rnd() * 34;
      const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
      const dark = mode === 'stained' && half === 0;
      rg.addColorStop(0, rnd() > 0.5
        ? (dark ? 'rgba(140,150,250,0.14)' : 'rgba(255,252,235,0.16)')
        : (dark ? 'rgba(10,8,50,0.18)' : 'rgba(120,100,50,0.12)'));
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    // gân bên từ gân chính chếch về ngọn, chỉ trong nửa của nó
    const side = half === 0 ? -1 : 1; // canvas: nửa trên ứng phía +y của lá
    ctx.strokeStyle = mode === 'stained'
      ? (half === 0 ? 'rgba(199,210,254,0.7)' : 'rgba(160,138,80,0.65)')
      : 'rgba(169,214,126,0.8)';
    ctx.lineCap = 'round';
    for (let kI = 0; kI < 13; kI++) {
      const u = 0.06 + kI * 0.072;
      const reach = S * 0.46 * Math.sin(Math.PI * Math.min(1, u * 1.12)) ** 0.6;
      ctx.lineWidth = Math.max(1.2, S * 0.0045 * (1 - u * 0.7));
      ctx.beginPath();
      ctx.moveTo(u * S, S / 2);
      ctx.quadraticCurveTo((u + 0.1) * S, S / 2 + side * reach * 0.62, (u + 0.19) * S, S / 2 + side * reach);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (mode === 'stained') {
    // Ranh giới ngang thẳng tuyệt đối ở đúng gân chính.
    ctx.fillStyle = '#171233';
    ctx.fillRect(0, S / 2 - 2, S, 4);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  _iodineCache.set(k, tex);
  return tex;
}
function iodineMat(mode: 'covered' | 'stained' | 'paper'): THREE.Material {
  const k = `mat-${mode}`;
  let m = _iodineCache.get(k) as THREE.Material;
  if (!m) {
    m = mode === 'paper'
      ? new THREE.MeshPhysicalMaterial({
        color: '#151a24', roughness: 0.95, metalness: 0, side: THREE.DoubleSide,
      })
      : new THREE.MeshPhysicalMaterial({
        map: iodineTexture(mode), roughness: mode === 'stained' ? 0.62 : 0.52,
        metalness: 0, side: THREE.DoubleSide, clearcoat: 0.3, clearcoatRoughness: 0.5,
        sheen: 0.4, sheenColor: new THREE.Color(mode === 'stained' ? '#818cf8' : '#9ccc65'),
      });
    _iodineCache.set(k, m);
  }
  return m;
}
const IodineLeaf: React.FC<{
  p: [number, number, number]; rot: [number, number, number]; s: number;
  mode: 'covered' | 'stained';
}> = ({ p, rot, s, mode }) => (
  <group position={p} rotation={rot} scale={s}>
    <mesh geometry={iodineBladeGeo()} material={iodineMat(mode)} />
    {/* gân chính thẳng dọc ranh giới + cuống lá */}
    <Tube pts={Array.from({ length: 9 }, (_, i) => {
      const [x, y, z] = leafSurf(i / 8, 0);
      return [x, y, z + 0.012] as [number, number, number];
    })} r={0.02} c={mode === 'stained' ? '#8a7a4a' : '#7cb342'} seg={32} />
    <Rod a={[-0.32, 0, -0.04]} b={[LEAF_X0 + 0.04, 0, leafSurf(0, 0)[2]]} r={0.032}
      c={mode === 'stained' ? '#a08c58' : '#558b2f'} />
    {mode === 'covered' && (
      <>
        {/* giấy đen kẹp hai mặt đúng nửa dưới lá */}
        <mesh geometry={iodinePaperGeo(1)} material={iodineMat('paper')} />
        <mesh geometry={iodinePaperGeo(-1)} material={iodineMat('paper')} />
        {/* kẹp ở mép ngoài giấy, không che ranh giới gân chính */}
        {[0.3, 0.55, 0.8].map((u, i) => {
          const [x, y, z] = leafSurf(u, -0.96);
          return (
            <mesh key={i} position={[x, y, z]} scale={[0.075, 0.05, 0.11]}>
              <icosahedronGeometry args={[1, 1]} />
              <meshPhysicalMaterial color="#94a3b8" roughness={0.35} metalness={0.55} />
            </mesh>
          );
        })}
      </>
    )}
  </group>
);


import { ChromaJar, BlackCover } from '../kits/thuc-hanh-2';
const parts: ModelDef['parts'] = [
  { id: 'chloroplast_view', nameVi: 'Lục lạp trong tế bào', nameEn: 'Chloroplasts in cells', ipa: '/ˈklɒrəplɑːsts ɪn selz/', color: '#16a34a', stages: [0], descVi: 'Biểu bì lá rong mái chèo dưới kính hiển vi 10×, 40×: lục lạp màu xanh lục, hình bầu dục, chuyển động theo dòng tế bào chất.', descEn: 'Green oval chloroplasts moving with cytoplasmic streaming under the microscope.' },
  { id: 'leaf_sample', nameVi: 'Mẫu biểu bì lá rong', nameEn: 'Leaf epidermis sample', ipa: '/ˈliːf ˌepɪˈdɜːmɪs ˈsɑːmpl/', color: '#4ade80', stages: [0], descVi: 'Bóc lớp biểu bì lá rong mái chèo bằng kim mũi mác, đặt lên lam kính, nhỏ nước cất, đậy lamen.', descEn: 'Peel the epidermis, mount in a drop of water and cover with a coverslip.' },
  { id: 'chromatography', nameVi: 'Sắc kí giấy', nameEn: 'Paper chromatography', ipa: '/ˌkrəʊməˈtɒɡrəfi/', color: '#0f766e', stages: [1], descVi: 'Sắc tố tách theo độ phân cực trên giấy cellulose; vệt sắc tố không chạm dung môi, đậy kín bình khoảng 10 phút.', descEn: 'Pigments separate by polarity on cellulose paper in a sealed jar.' },
  { id: 'pigment_extract', nameVi: 'Dịch chiết sắc tố (acetone)', nameEn: 'Pigment extract in acetone', ipa: '/ˈpɪɡmənt ɪkˈstrækt ɪn ˈæsɪtəʊn/', color: '#15803d', stages: [1], descVi: 'Lá cắt nhỏ ngâm acetone 80% khoảng 1 giờ: dung môi phá vỡ liên kết sắc tố với lipid, protein, hoà tan sắc tố.', descEn: 'Chopped leaves soaked in 80% acetone release their pigments.' },
  { id: 'pigment_bands', nameVi: 'Vệt sắc tố tách riêng', nameEn: 'Separated pigment bands', ipa: '/ˈsepəreɪtɪd ˈpɪɡmənt ˈbændz/', color: '#db2777', stages: [1], descVi: 'Từ dưới lên: diệp lục b (xanh vàng), diệp lục a (xanh lá), xanthophyll (vàng), carotene (vàng cam).', descEn: 'From bottom: chlorophyll b, chlorophyll a, xanthophyll, carotene.' },
  { id: 'covered_leaf', nameVi: 'Phần lá bịt giấy đen', nameEn: 'Leaf part covered with black paper', ipa: '/ˈliːf ˈpɑːt ˈkʌvəd wɪð ˈblæk ˈpeɪpə/', color: '#334155', stages: [2], descVi: 'Cây để tối khoảng 2 ngày cho hết tinh bột cũ, bịt một phần lá hai mặt bằng giấy đen, phơi nắng 4–6 giờ.', descEn: 'After 2 days in darkness, part of the leaf is covered and the plant is put in sunlight.' },
  { id: 'starch_test', nameVi: 'Thử tinh bột bằng iodine', nameEn: 'Iodine starch test', ipa: '/ˈaɪədiːn stɑːtʃ ˈtest/', color: '#7c3aed', stages: [2], descVi: 'Đun cách thuỷ lá trong cồn tẩy diệp lục, rửa nước ấm, nhúng iodine: phần được sáng xanh tím (có tinh bột), phần bị che không đổi màu.', descEn: 'The lit part turns blue-black with iodine; the covered part does not.' },
  { id: 'oxygen_bubbles', nameVi: 'Bọt khí oxygen', nameEn: 'Oxygen bubbles', ipa: '/ˈɒksɪdʒən ˈbʌblz/', color: '#0284c7', stages: [3], descVi: 'Rong ngoài sáng quang hợp thải O₂ tạo bọt khí dồn vào ống nghiệm úp ngược, mực nước trong ống hạ xuống.', descEn: 'Pondweed in light releases oxygen bubbles collecting in the inverted tube.' },
  { id: 'pondweed', nameVi: 'Cành rong đuôi chó', nameEn: 'Pondweed shoot', ipa: '/ˈpɒndwiːd ʃuːt/', color: '#16a34a', stages: [3], descVi: 'Cành rong trong cốc nước, úp phễu và ống nghiệm đầy nước lên trên, đặt ngoài sáng khoảng 30 phút.', descEn: 'Pondweed under a funnel and water-filled tube, placed in light for about 30 minutes.' },
  { id: 'dark_control', nameVi: 'Đối chứng trong tối', nameEn: 'Dark control', ipa: '/dɑːk kənˈtrəʊl/', color: '#475569', stages: [3], descVi: 'Bộ thí nghiệm để trong tối hầu như không có bọt khí vì rong không quang hợp.', descEn: 'The dark setup shows almost no bubbles because there is no photosynthesis.' },
  { id: 'glowing_splint', nameVi: 'Que đóm tàn đỏ bùng cháy', nameEn: 'Glowing splint relights', ipa: '/ˈɡləʊɪŋ ˈsplɪnt ˌriːˈlaɪts/', color: '#f59e0b', stages: [3], descVi: 'Đưa que đóm còn tàn đỏ vào miệng ống nghiệm, que bùng cháy chứng tỏ khí thu được là oxygen.', descEn: 'A glowing splint relights in the collected gas, proving it is oxygen.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* Cảnh 0: lục lạp dưới kính hiển vi */}
      <Damp exact s={w(0)}>
        <Part id="leaf_sample">
          <SlideGlass p={[-2.65, -0.55, 0.1]} rot={[0, 0, -0.18]} />
          <LeafReal p={[-3.55, -0.15, 0.3]} rot={[-0.4, 0.1, 0.35]} s={0.95} len={1.9} wid={0.8} variant={1} droop={0.2} />
          <Rod a={[-1.15, 1.15, 0.45]} b={[-1.85, 0.35, 0.45]} r={0.035} c="#94a3b8" />
          <Tag show={stage === 0} p={[-2.7, -1.85, 0]} tone="emerald">Bóc biểu bì lá rong · lam kính + nước cất</Tag>
          <Arrow a={[-1.15, -0.15, 0.4]} b={[-0.35, -0.05, 0.4]} c="#0f766e" r={0.045} />
        </Part>
        <Part id="chloroplast_view">
          <MicroscopePlate p={[1.75, 0.25, 0.08]} r={1.55} variant="chloroplasts" seed={57} />
          <Tag show={stage === 0} p={[1.75, -2.05, 0]} tone="emerald">Trường kính hiển vi · vật kính 40×</Tag>
        </Part>
      </Damp>

      {/* Cảnh 1: sắc kí giấy */}
      <Damp exact s={w(1)}>
        <Part id="pigment_extract">
          <GlassFlask p={[-2.85, -0.75, 0]} liquidC="#15803d" />
          <LeafReal p={[-3.25, -0.55, 0.5]} rot={[-0.3, 0.2, 0.9]} s={0.42} len={1.5} wid={0.7} variant={0} droop={0.3} petiole={0.15} />
          <LeafReal p={[-2.55, -0.95, 0.55]} rot={[0.2, -0.3, 2.4]} s={0.38} len={1.5} wid={0.7} variant={2} droop={0.3} petiole={0.15} />
          <Tag show={stage === 1} p={[-2.85, -2.15, 0]} tone="emerald">Lá + acetone 80% · khoảng 1 giờ</Tag>
          <Arrow a={[-1.95, 0.15, 0.4]} b={[-1.15, 0.35, 0.4]} c="#15803d" r={0.045} />
        </Part>
        <Part id="chromatography">
          <ChromaJar p={[0.75, 0.05, 0]} s={1.0} />
          <Tag show={stage === 1} p={[0.75, -2.45, 0]} tone="amber">Dung môi · vệt sắc tố không chạm dung dịch</Tag>
        </Part>
        <Part id="pigment_bands">
          {([[-0.57, '#a4bb3c', 'Diệp lục b: vàng lục'], [-0.07, '#2f8f63', 'Diệp lục a: xanh lục'], [0.55, '#e0bb24', 'Xanthophyll: vàng'], [1.15, '#f29a2e', 'Carotene: vàng cam']] as [number, string, string][]).map(([y, c, tx], i) => (
            <React.Fragment key={i}>
              <Tag show={stage === 1} p={[3.0, y, 0.5]} tone="slate">{tx}</Tag>
              <Rod a={[1.2, y, 0.3]} b={[1.98, y, 0.3]} r={0.014} c={c} />
            </React.Fragment>
          ))}
          <Arrow a={[4.35, -0.85, 0.4]} b={[4.35, 1.35, 0.4]} c="#db2777" r={0.04} />
          <Tag show={stage === 1} p={[3.7, 1.95, 0]} tone="rose">Độ phân cực giảm dần ↑</Tag>
        </Part>
      </Damp>

      {/* Cảnh 2: tinh bột trong quang hợp */}
      <Damp exact s={w(2)}>
        <SunGlow p={[-3.6, 2.35, 0]} scale={0.9} target={[-1.55, 1.35, 0.3]} />
        <Part id="covered_leaf">
          <PotReal p={[-2.15, -1.75, -0.1]} s={1.15} />
          <StemReal p={[-2.15, -1.25, 0]} h={1.5} r={0.07} nodes={2} />
          {/* giấy đen kẹp đúng nửa dưới của lá; nửa trên xanh nhận nắng.
              Cùng một lá, cùng góc quay/kích thước với lá iodine bên phải,
              gân chính nằm ngang nên ranh giới là dải ngang thẳng rõ. */}
          <IodineLeaf p={[-2.18, 0.32, 0.3]} rot={[-0.35, 0, 0]} s={0.82} mode="covered" />
          <Tag show={stage === 2} p={[-2.35, -2.85, 0]} tone="slate">Để tối 2 ngày · bịt giấy đen · nắng 4–6 giờ</Tag>
        </Part>
        <Arrow a={[-0.05, 0.95, 0.4]} b={[0.5, 0.95, 0.4]} c="#7c3aed" r={0.05} />
        <Tag show={stage === 2} p={[0.22, 1.45, 0]} tone="slate">Đun cồn cách thuỷ · rửa nước ấm</Tag>
        <Part id="starch_test">
          <GlassBeaker p={[1.95, -1.35, 0]} liquidC="#7c3aed" s={1.35} />
          {/* cùng một lá sau tẩy diệp lục + iodine: nửa trên được sáng xanh
              tím, nửa dưới bị che trắng/vàng nhạt trùng khít vùng giấy đen,
              ranh giới ngang thẳng ở gân chính */}
          <IodineLeaf p={[0.62, 0.32, 0.3]} rot={[-0.35, 0, 0]} s={0.82} mode="stained" />
          <Flow path={[[3.35, 2.15, 0.55], [3.05, 1.65, 0.6], [2.8, 1.25, 0.6]]} n={3} c="#7c3aed" r={0.06} speed={0.5} />
          <Ball p={[3.5, 2.35, 0.5]} r={0.16} c="#7c3aed" />
          <Tag show={stage === 2} p={[3.35, 2.8, 0]} tone="slate">Iodine</Tag>
          <Tag show={stage === 2} p={[1.35, -0.5, 0]} tone="slate">Phần bị che: không đổi màu</Tag>
          <Tag show={stage === 2} p={[2.6, -2.75, 0]} tone="slate">Phần được sáng: xanh tím = có tinh bột</Tag>
        </Part>
      </Damp>

      {/* Cảnh 3: thải oxygen */}
      <Damp exact s={w(3)}>
        <SunGlow p={[-3.65, 2.4, 0]} scale={1} />
        <Flow path={[[-3.3, 2.2, 0.3], [-2.85, 1.7, 0.35], [-2.5, 1.25, 0.35]]} n={3} c="#fbbf24" r={0.05} speed={0.5} />
        <Part id="pondweed">
          <GlassBeaker p={[-2.15, -1.05, 0]} s={1.55} liquidFrac={0.78} />
          <PondweedShoot p={[-2.15, -1.15, 0.35]} />
          <FunnelGlass p={[-2.15, -0.35, 0.45]} />
          <GasCollectTube p={[-2.15, 0.95, 0.45]} gasFrac={0.42} />
          <Tag show={stage === 3} p={[-2.15, -2.75, 0]} tone="sky">Ngoài sáng · khoảng 30 phút</Tag>
        </Part>
        <Part id="oxygen_bubbles">
          {[-0.22, 0.02, 0.24].map((dx, i) => (
            <Flow key={i} path={[[-2.15 + dx, -1.35, 0.75], [-2.1 + dx * 0.6, -0.45, 0.8], [-2.15 + dx * 0.4, 0.75, 0.75]]} n={4} c="#e0f2fe" r={0.065} speed={0.55} offset={i * 0.3} />
          ))}
          <Mol kind="o2" p={[-0.85, 1.65, 0.6]} s={1.5} />
          <Tag show={stage === 3} p={[-0.8, 2.3, 0]} tone="sky">Khí O₂ dồn vào ống</Tag>
        </Part>
        <Part id="glowing_splint">
          <Rod a={[-0.15, 0.55, 0.6]} b={[-1.55, 1.35, 0.6]} r={0.035} c="#a16207" />
          <Ball p={[-1.62, 1.4, 0.6]} r={0.11} c="#f97316" />
          <FlameReal p={[-1.68, 1.42, 0.6]} rot={[0, 0, 0.55]} s={0.85} />
          <Tag show={stage === 3} p={[0.15, 0.05, 0]} tone="amber">Que đóm tàn đỏ bùng cháy</Tag>
        </Part>
        <Part id="dark_control">
          <GlassBeaker p={[2.55, -1.05, 0]} liquidC="#64748b" s={1.55} liquidFrac={0.78} />
          <PondweedShoot p={[2.55, -1.15, 0.35]} />
          <FunnelGlass p={[2.55, -0.35, 0.45]} />
          <GasCollectTube p={[2.55, 0.95, 0.45]} gasFrac={0.04} />
          <BlackCover p={[2.55, -2.35, 0]} />
          <MoonCrater p={[3.75, 2.35, 0]} scale={0.8} />
          <Tag show={stage === 3} p={[2.55, -2.75, 0]} tone="slate">Trong tối: không bọt khí</Tag>
        </Part>
      </Damp>

      <Label id="leaf_sample" p={[-3.35, 1.9, 0]} anchor={[-3.4, 0.4, 0.4]} />
      <Label id="chloroplast_view" p={[1.75, 2.45, 0]} anchor={[2.25, 1.72, 0.35]} />
      <Label id="pigment_extract" p={[-2.85, 1.55, 0]} anchor={[-2.85, 0.45, 0.5]} />
      <Label id="chromatography" p={[0.75, 2.65, 0]} anchor={[0.75, 1.85, 0.4]} />
      <Label id="pigment_bands" p={[3.35, -2.25, 0]} anchor={[1.2, -0.95, 0.55]} onlySelected />
      <Label id="covered_leaf" p={[-0.85, 2.65, 0]} anchor={[-1.15, 0.75, 0.55]} />
      <Label id="starch_test" p={[2.15, 2.65, 0]} anchor={[1.75, 0.85, 0.6]} />
      <Label id="pondweed" p={[-3.7, -0.35, 0]} anchor={[-2.85, -1.25, 0.6]} onlySelected />
      <Label id="oxygen_bubbles" p={[-2.15, 2.6, 0]} anchor={[-2.15, 1.72, 0.6]} />
      <Label id="glowing_splint" p={[-0.1, 2.1, 0]} anchor={[-1.62, 1.44, 0.6]} onlySelected />
      <Label id="dark_control" p={[2.55, 2.6, 0]} anchor={[2.9, 1.72, 0.6]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m05_photosynthesis_lab',
  titleVi: 'Thực hành: Quang hợp ở thực vật',
  titleEn: 'Practical: Photosynthesis in Plants',
  source: 'SGK Sinh học 11 KNTT – Bài 5',
  parts,
  stages: [
    { titleVi: 'Quan sát lục lạp', titleEn: 'Observing chloroplasts', descVi: 'Bóc biểu bì lá rong mái chèo, soi kính hiển vi 10× và 40×: lục lạp xanh lục chuyển động trong tế bào.', descEn: 'Peel pondweed leaf epidermis and observe green chloroplasts under the microscope.' },
    { titleVi: 'Tách chiết sắc tố', titleEn: 'Separating pigments', descVi: 'Chiết sắc tố bằng acetone, chạy sắc kí giấy: diệp lục b, diệp lục a, xanthophyll, carotene tách thành vệt riêng.', descEn: 'Extract pigments with acetone and separate them by paper chromatography.' },
    { titleVi: 'Quang hợp tạo tinh bột', titleEn: 'Photosynthesis makes starch', descVi: 'Phần lá được sáng thử iodine xanh tím, phần bịt giấy đen không đổi màu: có ánh sáng mới tạo tinh bột.', descEn: 'The lit leaf part turns blue-black with iodine; the covered part does not.' },
    { titleVi: 'Quang hợp thải oxygen', titleEn: 'Photosynthesis releases oxygen', descVi: 'Rong ngoài sáng thải bọt khí O₂ vào ống nghiệm, que đóm tàn đỏ bùng cháy; đối chứng trong tối không bọt khí.', descEn: 'Pondweed in light releases oxygen bubbles that relight a glowing splint; dark control shows none.' },
  ],
  Scene,
  camera: [0, 0.35, 9.8],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
};
export default def;
