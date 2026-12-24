import React from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, Tag, Arrow, Damp, kf } from '../engine';
import { Mol, V3 } from './b11_shared';
import { ProteinBlob } from '../kits/micro';
import { RealFlower } from '../kits/nang-cap';
import { LeafReal, StomaReal, CactusReal } from '../kits/plant';
import { LeafSlab } from '../kits/la-cay';
import { SunGlow, MoonCrater } from '../kits/nature';
import { ChloroBig } from '../kits/bao-quan-lon';
import { EtcThylakoid } from '../kits/chuoi-electron';
import { CutProtein } from '../kits/mat-cat';
import { MolReal } from '../kits/phan-tu-nho';
import { MolFlow } from '../kits/dong-phan-tu';
import { CurveArrow } from '../kits/sinh-thai';
import { Cycle, wrapIds } from '../kits/chu-trinh';

const parts: ModelDef['parts'] = [
  { id: 'leaf', nameVi: 'Lá', nameEn: 'Leaf', ipa: '/liːf/', color: '#16a34a', stages: [0], descVi: 'Phiến lá mỏng, rộng nhận ánh sáng; tế bào mô giậu chứa nhiều lục lạp. Khí khổng trao đổi CO₂, O₂ và hơi nước.', descEn: 'The thin, broad leaf blade captures light; palisade cells are packed with chloroplasts and stomata exchange gases.' },
  { id: 'chloroplast', nameVi: 'Lục lạp', nameEn: 'Chloroplast', ipa: '/ˈklɒrəplɑːst/', color: '#22c55e', stages: [0, 2], descVi: 'Bào quan màng kép chứa diệp lục: màng thylakoid xếp chồng thành grana (pha sáng) và chất nền stroma (pha tối).', descEn: 'Double-membrane organelle with chlorophyll: thylakoid stacks (grana) for light reactions and stroma for the Calvin cycle.' },
  { id: 'sunlight', nameVi: 'Ánh sáng', nameEn: 'Sunlight', ipa: '/ˈsʌnlaɪt/', color: '#f59e0b', stages: [0, 1], descVi: 'Photon kích thích diệp lục; diệp lục hấp thụ mạnh ánh sáng đỏ và xanh tím, phản xạ xanh lục nên lá có màu xanh.', descEn: 'Photons excite chlorophyll, which absorbs red and blue-violet light and reflects green.' },
  { id: 'thylakoid', nameVi: 'Màng thylakoid (granum)', nameEn: 'Thylakoid membrane (granum)', ipa: '/ˈθaɪləkɔɪd ˈmembreɪn ˈɡreɪnəm/', color: '#15803d', stages: [0, 1, 2], descVi: 'Túi dẹp chứa diệp lục xếp chồng thành granum. Pha sáng diễn ra trên màng thylakoid: tạo ATP, NADPH và giải phóng O₂.', descEn: 'Flattened sacs with chlorophyll stacked into grana; the light reactions make ATP, NADPH and O₂ on this membrane.' },
  { id: 'photolysis', nameVi: 'Quang phân li nước', nameEn: 'Photolysis of water', ipa: '/fəʊˈtɒləsɪs/', color: '#0284c7', stages: [1], descVi: '2H₂O → 4H⁺ + 4e⁻ + O₂. Electron bù cho diệp lục, H⁺ góp phần tạo ATP, O₂ giải phóng ra ngoài – toàn bộ O₂ quang hợp từ nước.', descEn: '2H₂O → 4H⁺ + 4e⁻ + O₂; all oxygen released in photosynthesis comes from water.' },
  { id: 'atp_nadph', nameVi: 'ATP + NADPH', nameEn: 'ATP + NADPH', ipa: '/ˌeɪ tiː ˈpiː ˈplʌs ˌen eɪ diː piː ˈeɪtʃ/', color: '#f59e0b', stages: [1, 2], descVi: 'Sản phẩm pha sáng: ATP cung cấp năng lượng, NADPH cung cấp lực khử cho chu trình Calvin cố định CO₂ thành đường.', descEn: 'Products of the light reactions that power CO₂ fixation in the Calvin cycle.' },
  { id: 'stroma', nameVi: 'Chất nền (stroma)', nameEn: 'Stroma', ipa: '/ˈstrəʊmə/', color: '#86efac', stages: [0, 2], descVi: 'Chất lỏng trong lục lạp chứa enzyme cố định CO₂, DNA vòng và ribosome; nơi diễn ra chu trình Calvin.', descEn: 'The fluid inside the chloroplast where the Calvin cycle takes place.' },
  { id: 'calvin', nameVi: 'Chu trình Calvin (pha tối)', nameEn: 'Calvin cycle', ipa: '/ˈkælvɪn ˌsaɪkl/', color: '#059669', stages: [2], descVi: 'CO₂ được Rubisco gắn vào RuBP (5C), rồi ATP và NADPH khử thành G3P tạo glucose/tinh bột; một phần G3P tái tạo RuBP.', descEn: 'Rubisco fixes CO₂ onto RuBP; ATP and NADPH reduce it to G3P for sugar and starch.' },
  { id: 'c3', nameVi: 'Thực vật C3', nameEn: 'C3 plant', ipa: '/ˌsiː ˈθriː plɑːnt/', color: '#22c55e', stages: [3], descVi: 'Cố định CO₂ trực tiếp theo chu trình Calvin, sản phẩm đầu là hợp chất 3C (lúa, đậu…). Nóng, khô dễ bị hô hấp sáng.', descEn: 'Fixes CO₂ directly in the Calvin cycle, first product is a 3C compound; prone to photorespiration when hot and dry.' },
  { id: 'c4', nameVi: 'Thực vật C4', nameEn: 'C4 plant', ipa: '/ˌsiː ˈfɔː plɑːnt/', color: '#ea580c', stages: [3], descVi: 'Cố định CO₂ lần đầu ở tế bào mô giậu thành hợp chất 4C, chuyển vào tế bào bao bó mạch giải phóng CO₂ cho Calvin (ngô, mía…) – tránh hô hấp sáng.', descEn: 'First fixes CO₂ into a 4C compound in mesophyll cells, then releases it in bundle-sheath cells for the Calvin cycle.' },
  { id: 'cam', nameVi: 'Thực vật CAM', nameEn: 'CAM plant', ipa: '/kæm plɑːnt/', color: '#0d9488', stages: [3], descVi: 'Mở khí khổng ban đêm cố định CO₂ thành acid hữu cơ; ban ngày đóng khí khổng, giải phóng CO₂ cho Calvin (xương rồng, dứa…) – tiết kiệm nước.', descEn: 'Opens stomata at night to fix CO₂ into organic acid; by day stomata close and CO₂ is released for the Calvin cycle.' },
];

const C0 = wrapIds({ chloro_env: 'chloroplast', stroma: 'stroma', granum: 'thylakoid' }), C1 = wrapIds({ mang: 'thylakoid', chuoi: 'thylakoid', atp: 'atp_nadph' }), C2 = C0;

const SunScene: React.FC<{ p: V3; target: V3 }> = ({ p, target }) => (
  <Part id="sunlight">
    <SunGlow p={p} scale={0.62} target={target} />
  </Part>
);

const Cactus: React.FC = () => (
  <group>
    <ProteinBlob p={[0, -1.28, -0.05]} r={0.55} c="#8a6a44" c2="#c2ab84"
      s={[1.5, 0.32, 1]} seed={913} amp={0.14} cleft={0.05} />
    <CactusReal p={[0, -1.25, 0]} />
    <RealFlower p={[0.05, 1.1, 0.2]} scale={0.52} rot={[0.5, 0, 0.2]} stem={false} />
    <RealFlower p={[0.72, 0.58, 0.16]} scale={0.34} rot={[0.45, 0.3, -0.3]} stem={false} c="#fbbf24" c2="#fef3c7" />
  </group>
);

const _c4Cache = new Map<string, unknown>();
function c4Cached<T>(key: string, make: () => T): T {
  let v = _c4Cache.get(key) as T;
  if (!v) { v = make(); _c4Cache.set(key, v); }
  return v;
}

/** Lá ngô: phiến dài hẹp, cong rũ, gân song song dọc phiến (texture). */
const CornLeaf: React.FC<{ p: V3; rot: V3; s: number }> = ({ p, rot, s }) => {
  const geometry = c4Cached('corn-leaf-geo', () => {
    const NU = 36, NV = 12, len = 3.3, wid = 0.46;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= NU; i++) {
      const u = i / NU;
      const cx = u * len;
      const cy = Math.sin(u * Math.PI) * 0.22 - u * u * 0.62; // cong vồng rồi rũ ngọn
      const cz = Math.sin(u * Math.PI * 0.8) * 0.1;
      const halfW = (wid / 2) * Math.min(1, u * 4 + 0.12) ** 0.6 * (1 - u) ** 0.42;
      for (let j = 0; j <= NV; j++) {
        const v = (j / NV) * 2 - 1, av = Math.abs(v);
        pos.push(cx - av * av * 0.04 * u, cy + v * halfW,
          cz + 0.16 * av ** 1.5 - 0.03 * av ** 3 + 0.012 * Math.sin(u * 36) * av ** 3);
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
  });
  const material = c4Cached('corn-leaf-mat', () => {
    const S = 512;
    const cv = document.createElement('canvas');
    cv.width = cv.height = S;
    const ctx = cv.getContext('2d')!;
    const g = ctx.createLinearGradient(0, 0, S, 0);
    g.addColorStop(0, '#43a047'); g.addColorStop(0.55, '#2e7d32'); g.addColorStop(1, '#558b2f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
    // gân song song: đường dọc phiến cách đều ngang phiến (canvas: ngang)
    ctx.lineCap = 'round';
    for (let k = -15; k <= 15; k++) {
      if (k === 0) continue;
      const y = S / 2 + (k / 15) * S * 0.47;
      ctx.strokeStyle = k % 3 === 0 ? 'rgba(200,230,160,0.85)' : 'rgba(170,215,140,0.55)';
      ctx.lineWidth = k % 3 === 0 ? 3.4 : 1.8;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(S, y); ctx.stroke();
    }
    // gân chính giữa phiến, thuôn về ngọn
    ctx.strokeStyle = '#c5e1a5';
    for (let i = 0; i < 40; i++) {
      const u0 = i / 40, u1 = (i + 1) / 40;
      ctx.lineWidth = Math.max(1, S * 0.022 * (1 - u0) ** 0.8);
      ctx.beginPath(); ctx.moveTo(u0 * S, S / 2); ctx.lineTo(u1 * S, S / 2); ctx.stroke();
    }
    // gân ngang mảnh nối các gân dọc
    ctx.strokeStyle = 'rgba(190,225,160,0.28)';
    ctx.lineWidth = 1;
    for (let x = S * 0.04; x < S; x += S * 0.045) {
      ctx.beginPath(); ctx.moveTo(x, S * 0.05); ctx.lineTo(x, S * 0.95); ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return new THREE.MeshPhysicalMaterial({
      map: tex, roughness: 0.55, metalness: 0, side: THREE.DoubleSide,
      clearcoat: 0.3, clearcoatRoughness: 0.5,
      sheen: 0.4, sheenColor: new THREE.Color('#9ccc65'),
    });
  });
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={geometry} material={material} />
    </group>
  );
};

/** Một ô tế bào viền lượn sóng đùn mỏng (nền cho vòng Kranz). */

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* Cảnh 0: lá, lát cắt lá, lục lạp cắt mở */}
      <Damp exact s={w(0)}>
        <Part id="leaf"><LeafReal p={[-3.95, -1.95, 0]} rot={[0.08, -0.2, 1.3]} s={1.18} len={2.15} wid={1.1} droop={0.22} fold={0.18} variant={0} /><LeafSlab kind="c3" p={[-1.35, -0.55, 0]} s={0.78} rot={[0.1, 0.28, 0]} /></Part>
        <Tag show={stage === 0} p={[-1.35, -1.5, 0.5]} tone="emerald">Lá cắt ngang: mô giậu nhiều lục lạp</Tag>
        <SunScene p={[-4.7, 2.3, 0]} target={[-3.5, 0.3, 0]} />
        <ChloroBig p={[2.7, 0.15, 0]} s={0.86} on={C0} />
        <Arrow a={[-2.85, -0.55, 0.4]} b={[-2.4, -0.55, 0.4]} c="#3f8a35" r={0.035} /><Arrow a={[-0.35, -0.3, 0.4]} b={[0.12, -0.15, 0.4]} c="#3f8a35" r={0.035} />
        <MolFlow kind="co2" path={[[-5.3, -1.5, 0.4], [-4.8, -1.1, 0.45], [-4.1, -0.7, 0.4]]} n={3} s={0.8} speed={0.12} />
        <MolFlow kind="o2" path={[[-3.0, 0.75, 0.4], [-2.4, 1.2, 0.4], [-1.6, 1.6, 0.35]]} n={3} s={0.8} speed={0.12} seed={3} />
        <Tag show={stage === 0} p={[2.7, -1.75, 0.5]} tone="emerald">Một lục lạp phóng to, cắt mở</Tag>
        <Tag show={stage === 0} p={[-5.0, -2.1, 0]} tone="slate">CO₂ vào</Tag>
        <Tag show={stage === 0} p={[-1.3, 2.1, 0]} tone="sky">O₂ ra</Tag>
      </Damp>

      {/* Cảnh 1: pha sáng trên màng thylakoid, protein thật */}
      <Damp exact s={w(1)}>
        <EtcThylakoid p={[0, -0.6, 0]} s={0.0118} on={C1} />
        <Part id="sunlight"><SunGlow p={[-4.1, 2.35, 0]} target={[-3.3, 0.05, 0.3]} fit={false} /></Part>
        <Part id="photolysis"><MolReal kind="h2o" p={[-4.0, -1.95, 0.6]} s={0.85} rot={[0, 0, 0.4]} /><MolReal kind="h2o" p={[-3.55, -2.2, 0.6]} s={0.85} rot={[0.3, 0, 2]} /><MolReal kind="o2" p={[-2.45, -2.05, 0.6]} s={0.9} /><CurveArrow pts={[[-3.3, -2.0, 0.6], [-3.05, -1.95, 0.6], [-2.8, -2.0, 0.6]]} c="#2f7fc4" r={0.028} /></Part>
        <Part id="atp_nadph"><MolReal kind="nadph" p={[1.65, 1.45, 0.5]} s={0.95} rot={[0.2, 0.3, 0.2]} /></Part><CurveArrow pts={[[1.1, 0.5, 0.5], [1.25, 0.8, 0.5], [1.45, 1.05, 0.5]]} c="#5f6fc4" r={0.028} />
        <Tag show={stage === 1} p={[-1.0, 1.75, 0.5]} tone="slate">Chất nền lục lạp</Tag>
        <Tag show={stage === 1} p={[0.9, -2.35, 0.5]} tone="rose">Xoang thylakoid: nhiều H⁺ (đỏ)</Tag>
        <Tag show={stage === 1} p={[-3.1, -2.85, 0.5]} tone="sky">2H₂O → 4H⁺ + 4e⁻ + O₂</Tag>
        <Tag show={stage === 1} p={[1.65, 2.2, 0.5]} tone="slate">NADPH</Tag>
        <Tag show={stage === 1} p={[4.35, 1.05, 0.9]} tone="emerald">ATP</Tag>
      </Damp>

      {/* Cảnh 2: chu trình Calvin trong chất nền */}
      <Damp exact s={w(2)}>
        <ChloroBig p={[0, 0, 0]} s={1.36} clear={[0, 0, 0.82]} on={C2} />
        <Part id="calvin"><Cycle p={[0, 0, 0.2]} r={0.92} c="#2f9a5e" w={0.034} a0={2.2} mols={[['rubp', 0.85], ['apg', 0.95], ['g3p', 0.95], ['g3p', 0.95]]} /><CutProtein id="rubisco" s={0.0062} p={[0, 0, 0.15]} c={{ lon: '#4f9ab0', nho: '#e2b25a' }} /></Part>
        <Part id="atp_nadph"><MolReal kind="atp" p={[-4.35, -0.55, 0.6]} s={0.95} rot={[0.2, 0.2, 0.2]} /><MolReal kind="nadph" p={[-4.3, -1.55, 0.6]} s={0.95} rot={[0.2, 0.3, -0.1]} /><MolFlow kind="atp" path={[[-3.8, -0.8, 0.7], [-2.7, -1.0, 0.9], [-1.6, -0.9, 0.8], [-0.85, -0.55, 0.55]]} n={4} s={0.5} speed={0.09} /></Part>
        <MolFlow kind="co2" path={[[-4.6, 1.95, 0.6], [-3.2, 1.6, 0.8], [-1.8, 1.0, 0.7], [-0.75, 0.72, 0.45]]} n={6} s={0.62} speed={0.1} />
        <MolFlow kind="g3p" path={[[0.85, -0.55, 0.45], [1.9, -0.9, 0.7], [3.0, -1.35, 0.8], [3.9, -1.75, 0.6]]} n={5} s={0.62} speed={0.09} /><MolReal kind="glucose" p={[4.35, -2.1, 0.5]} s={1.3} rot={[0.3, 0.3, 0]} />
        <Tag show={stage === 2} p={[-4.2, 2.4, 0.5]} tone="slate">CO₂</Tag>
        <Tag show={stage === 2} p={[0, -0.4, 0.95]} tone="slate">Rubisco</Tag>
        <Tag show={stage === 2} p={[-0.95, 1.05, 0.7]} tone="emerald">RuBP</Tag>
        <Tag show={stage === 2} p={[0.98, 1.0, 0.7]} tone="sky">APG</Tag>
        <Tag show={stage === 2} p={[1.55, -0.35, 0.7]} tone="amber">G3P</Tag>
        <Tag show={stage === 2} p={[3.6, -2.75, 0.6]} tone="amber">Glucose → tinh bột</Tag>
      </Damp>

      {/* Cảnh 3: C3 / C4 / CAM */}
      <Damp exact s={w(3)}>
        <Part id="c3">
          <LeafSlab kind="c3" p={[-3.65, -0.3, 0]} s={0.98} rot={[0.1, 0.2, 0]} /><LeafReal p={[-4.7, 1.25, -0.3]} rot={[0.1, -0.2, 0.1]} s={0.62} len={1.9} wid={0.95} variant={1} />
          <Mol kind="co2" p={[-4.75, 2.25, 0.4]} s={1.1} />
          <Arrow a={[-4.55, 2.0, 0.4]} b={[-4.2, 1.55, 0.4]} c="#64748b" r={0.03} />
          <Tag show={stage === 3} p={[-3.65, -1.75, 0]} tone="emerald">C3: mô giậu cố định CO₂, tạo chất 3C</Tag>
        </Part>
        <Part id="c4">
          {/* lá ngô dài hẹp gân song song cong phía trên + mặt cắt Kranz:
              vòng mô giậu ngoài, vòng bao bó mạch trong, bó mạch giữa,
              các tế bào không xuyên nhau */}
          <CornLeaf p={[-1.75, 1.45, -0.45]} rot={[0.08, -0.12, -0.12]} s={0.95} />
          <LeafSlab kind="c4" p={[-0.4, -0.3, 0]} s={0.98} rot={[0.1, 0.04, 0]} w={2.5} />
          {/* hợp chất 4C từ mô giậu chuyển vào bao bó mạch (hướng vào trong) */}
          <Arrow a={[-0.4, 0.62, 0.55]} b={[-0.4, 0.02, 0.55]} c="#ea580c" r={0.03} />
          <Tag show={stage === 3} p={[-1.35, 0.85, 0.4]} tone="amber">Mô giậu: chất 4C</Tag>
          <Tag show={stage === 3} p={[0.65, 0.85, 0.4]} tone="amber">Bao bó mạch: Calvin</Tag>
          <Tag show={stage === 3} p={[-0.4, -1.75, 0]} tone="amber">C4 (ngô): cố định CO₂ hai lần</Tag>
        </Part>
        <Part id="cam">
          <group position={[2.9, -0.15, 0]}><Cactus /></group>
          <MoonCrater p={[4.75, 1.85, -0.1]} scale={0.7} rot={[0.4, 0.3, 0]} />
          {/* đêm: khí khổng mở (khe hở rõ) */}
          <StomaReal p={[4.75, 0.75, 0.45]} s={0.2} open={1} />
          <Tag show={stage === 3} p={[4.7, 1.28, 0]} tone="slate">Đêm: mở khí khổng</Tag>
          <SunGlow p={[4.75, -0.2, 0]} scale={0.34} photons={false} />
          {/* ngày: khí khổng đóng khít */}
          <StomaReal p={[4.75, -0.95, 0.45]} s={0.2} open={0} />
          <Tag show={stage === 3} p={[4.7, -1.42, 0]} tone="amber">Ngày: đóng khí khổng</Tag>
          <Tag show={stage === 3} p={[2.9, -1.85, 0]} tone="emerald">CAM · tiết kiệm nước</Tag>
        </Part>
      </Damp>

      <Label id="leaf" p={[-3.1, 2.55, 0]} anchor={[-3.4, 0.6, 0.3]} />
      <Label id="chloroplast" p={[3.6, 2.35, 0.5]} anchor={[3.2, 1.02, 0.1]} at={{ 2: { p: [2.7, 2.6, 0.5], anchor: [2.45, 1.35, 0.05] } }} />
      <Label id="sunlight" p={[-3.35, 3.15, 0]} anchor={[-4.6, 2.3, 0]} onlySelected at={{ 1: { p: [-2.6, 2.75, 0.5], anchor: [-3.8, 2.2, 0.1] } }} />
      <Label id="thylakoid" p={[5.1, -1.1, 0.5]} anchor={[3.55, -0.1, 0.1]} at={{ 1: { p: [-1.35, 0.95, 0.5], anchor: [-1.3, -0.35, 0.5] }, 2: { p: [4.7, 0.9, 0.5], anchor: [2.25, 0.6, 0.05] } }} />
      <Label id="photolysis" p={[-5.1, -1.2, 0.5]} anchor={[-4.0, -1.8, 0.6]} />
      <Label id="atp_nadph" p={[3.3, 2.75, 0.5]} anchor={[1.9, 1.5, 0.5]} at={{ 2: { p: [-4.7, -2.45, 0.5], anchor: [-4.3, -1.6, 0.6] } }} />
      <Label id="stroma" p={[1.0, -2.45, 0.6]} anchor={[1.75, -0.6, 0]} onlySelected={stage === 0} at={{ 2: { p: [-1.9, -2.6, 0.5], anchor: [-1.3, -0.95, -0.2] } }} />
      <Label id="calvin" p={[0, 2.6, 0.5]} anchor={[-0.35, 0.85, 0.3]} />
      <Label id="c3" p={[-3.0, 1.95, 0]} anchor={[-3.4, 0.5, 0.3]} />
      <Label id="c4" p={[0.35, 2.3, 0]} anchor={[-0.2, 1.3, 0]} />
      <Label id="cam" p={[2.9, 2.25, 0]} anchor={[2.9, 1.15, 0.3]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m04_photosynthesis',
  titleVi: 'Quang hợp ở thực vật',
  titleEn: 'Photosynthesis in Plants',
  source: 'SGK Sinh học 11 KNTT – Bài 4',
  parts,
  stages: [
    { titleVi: 'Lá và lục lạp', titleEn: 'Leaf and chloroplast', descVi: 'Lá nhận ánh sáng, lấy CO₂ qua khí khổng; lục lạp trong tế bào mô giậu là nơi quang hợp, giải phóng O₂.', descEn: 'The leaf captures light and CO₂; chloroplasts in palisade cells carry out photosynthesis and release O₂.' },
    { titleVi: 'Pha sáng – màng thylakoid', titleEn: 'Light reactions – thylakoid membrane', descVi: 'Quang phân li nước giải phóng O₂; chuỗi truyền electron tạo ATP và NADPH.', descEn: 'Water is split releasing O₂; electron transport produces ATP and NADPH.' },
    { titleVi: 'Pha tối – chu trình Calvin', titleEn: 'Calvin cycle in the stroma', descVi: 'Ở chất nền, Rubisco cố định CO₂; ATP và NADPH khử thành đường, một phần tái tạo RuBP.', descEn: 'In the stroma, Rubisco fixes CO₂ and ATP/NADPH reduce it to sugar.' },
    { titleVi: 'C3 – C4 – CAM', titleEn: 'C3, C4 and CAM plants', descVi: 'C3 cố định trực tiếp; C4 cố định hai lần ở mô giậu và bao bó mạch; CAM cố định ban đêm – thích nghi nóng, khô.', descEn: 'C3 fixes directly, C4 fixes twice in two cell types, CAM fixes at night — adaptations to heat and drought.' },
  ],
  Scene,
  camera: [0, 0.1, 9.8],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
};
export default def;
