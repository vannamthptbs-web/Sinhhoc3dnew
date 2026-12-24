import React from 'react';
import { ModelDef, Part, Label, Tag, Arrow, Damp, kf } from '../engine';
import { SunGlow } from '../kits/nature';
import { Meadow } from '../kits/canh-that';
import { Board, RiceField, axes, curve, word } from '../kits/sinh-thai';
import { BeanPot, CornPlant, WatermelonHalf } from '../kits/sinh-thai3';

/** Bài 16 Sinh 12 – Tương tác kiểu gene–môi trường và chọn giống. */
const parts: ModelDef['parts'] = [
  { id: 'muc_phan_ung', nameVi: 'Mức phản ứng của kiểu gene', nameEn: 'Reaction norm', ipa: '/riˈækʃn nɔːm/', color: '#0284c7', stages: [0], descVi: 'Cùng kiểu gene cho kiểu hình khác nhau theo môi trường, trong giới hạn mức phản ứng.', descEn: 'One genotype yields different phenotypes across environments.' },
  { id: 'thuong_bien', nameVi: 'Thường biến không di truyền', nameEn: 'Phenotypic plasticity', ipa: '/ˌfiːnəˈtɪpɪk plæˈstɪsəti/', color: '#16a34a', stages: [1], descVi: 'Môi trường đổi kiểu hình, không đổi kiểu gene nên không di truyền.', descEn: 'Plasticity changes phenotype, not genes.' },
  { id: 'chon_giong', nameVi: 'Phương pháp chọn giống', nameEn: 'Breeding methods', ipa: '/ˈbriːdɪŋ ˈmeθədz/', color: '#f59e0b', stages: [2], descVi: 'Chọn lọc, lai ưu thế lai, gây đột biến, đa bội, công nghệ gene tạo giống tốt.', descEn: 'Selection, hybridisation, mutation, polyploidy and biotechnology.' },
  { id: 'giong_ki_thuat', nameVi: 'Giống tốt + kĩ thuật tốt', nameEn: 'Good genotype, good technique', ipa: '/ˈɡʊd ˈdʒenətaɪp ˈɡʊd tekˈniːk/', color: '#db2777', stages: [3], descVi: 'Năng suất cao cần kiểu gene tốt đi đôi môi trường, kĩ thuật nuôi trồng phù hợp.', descEn: 'High yield needs good genes and good technique.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* 1. Mức phản ứng */}
      <Damp exact s={w(0)}>
        <Part id="muc_phan_ung">
          <BeanPot p={[-4.4, -2.2, 0]} s={0.92} state="poor" seed={3} /><BeanPot p={[-2.95, -2.2, 0]} s={0.92} state="good" h={1.35} seed={3} /><BeanPot p={[-1.4, -2.2, 0]} s={0.92} state="good" h={2.0} seed={3} />
          <Board p={[2.55, 0.25, 0]} w={4.9} h={4.1} k="b16-mpu" draw={(x, W, He) => {
            const L = 150, B = He - 170, T = 210, X = (u: number) => L + 30 + u * (W - 330), Y = (v: number) => B - v * (B - T - 20); word(x, 'MỨC PHẢN ỨNG CỦA HAI KIỂU GENE', W / 2, 92, '#14303f', 58, 700); axes(x, L, T, W - 90, B, 'Lượng phân bón', 'Chiều cao cây');
            const c = (a: number, b: number) => Array.from({ length: 60 }, (_, i) => { const u = i / 59; return [X(u), Y(a + b * (1 - Math.exp(-3 * u)))] as [number, number]; }); curve(x, c(0.16, 0.76), '#2f7d4f', 15); curve(x, c(0.36, 0.17), '#c2742d', 15);
            word(x, 'Kiểu gene 1: mức phản ứng rộng', X(0.98), Y(0.86) - 38, '#2f7d4f', 46, 700, 'right'); word(x, 'Kiểu gene 2: mức phản ứng hẹp', X(0.98), Y(0.42) + 4, '#c2742d', 46, 700, 'right');
          }} />
        </Part>
        <Tag show={stage === 0} p={[-2.9, 1.75, 0]} tone="sky">Ba cây cùng một kiểu gene</Tag>
        <Tag show={stage === 0} p={[-4.4, -2.65, 0.6]} tone="amber">Ít phân</Tag><Tag show={stage === 0} p={[-2.95, -2.65, 0.6]} tone="sky">Vừa</Tag><Tag show={stage === 0} p={[-1.4, -2.65, 0.6]} tone="emerald">Đủ phân</Tag>
        <Tag show={stage === 0} p={[2.55, -2.35, 0.4]} tone="slate">Mỗi đường là các kiểu hình của một kiểu gene</Tag>
      </Damp>

      {/* 2. Thường biến */}
      <Damp exact s={w(1)}>
        <Part id="thuong_bien">
          <SunGlow p={[1.7, 3.2, -0.6]} target={[0.2, 0.6, 0]} />
          <BeanPot p={[-3.3, -2.3, 0]} s={1.15} state="dark" seed={5} /><BeanPot p={[0, -2.3, 0]} s={1.3} state="good" seed={5} /><BeanPot p={[3.3, -2.3, 0]} s={1.3} state="dry" seed={5} />
        </Part>
        <Tag show={stage === 1} p={[-3.3, -2.8, 0.6]} tone="amber">Thiếu sáng: vươn cao, lá nhỏ, nhạt màu</Tag><Tag show={stage === 1} p={[0, -2.8, 0.6]} tone="emerald">Đủ sáng, đủ nước</Tag><Tag show={stage === 1} p={[3.3, -2.8, 0.6]} tone="slate">Thiếu nước: thấp, lá rũ</Tag>
        <Tag show={stage === 1} p={[-1.3, 3.25, 0]} tone="rose">Kiểu gene không đổi nên không di truyền cho đời sau</Tag>
      </Damp>

      {/* 3. Phương pháp chọn giống */}
      <Damp exact s={w(2)}>
        <Part id="chon_giong">
          <Meadow p={[-2.45, -2.3, -0.1]} w={5.4} d={2.8} grass={900} len={0.12} seed={83} />
          <CornPlant p={[-4.4, -2.3, 0]} h={2.35} ear={0.5} seed={1} vigor={0.8} /><CornPlant p={[-3.05, -2.3, 0]} h={2.45} ear={0.55} seed={2} vigor={0.78} /><CornPlant p={[-0.85, -2.3, 0]} h={3.7} ear={1.05} seed={3} vigor={1.15} />
          <Arrow a={[-2.45, -0.7, 0.6]} b={[-1.85, -0.7, 0.6]} c="#2f7d4f" r={0.045} />
          <WatermelonHalf p={[2.45, -0.75, 0]} s={1.0} rot={[0.95, 0, 0]} seeds /><WatermelonHalf p={[4.5, -0.6, 0]} s={1.12} rot={[0.95, 0, 0]} seeds={false} />
        </Part>
        <Tag show={stage === 2} p={[-4.4, -2.85, 0.5]} tone="slate">Dòng thuần A</Tag><Tag show={stage === 2} p={[-3.0, -2.85, 0.5]} tone="slate">× Dòng thuần B</Tag><Tag show={stage === 2} p={[-0.85, -2.85, 0.5]} tone="emerald">F₁: cây cao, bắp to (ưu thế lai)</Tag>
        <Tag show={stage === 2} p={[2.45, -2.1, 0.5]} tone="slate">Dưa 2n: có hạt</Tag><Tag show={stage === 2} p={[4.5, -2.1, 0.5]} tone="sky">Dưa 3n: không hạt</Tag>
        <Tag show={stage === 2} p={[3.4, 1.45, 0]} tone="amber">Đa bội hoá tạo giống dưa tam bội</Tag>
      </Damp>

      {/* 4. Giống tốt đi cùng kĩ thuật tốt */}
      <Damp exact s={w(3)}>
        <Part id="giong_ki_thuat">
          <group position={[-3.75, -1.35, 0]} rotation={[0.28, 0.08, 0]} scale={[0.66, 0.45, 0.8]}><RiceField w={4.4} d={3} nx={6} nz={4} /></group>
          <group position={[0, -1.35, 0]} rotation={[0.28, 0, 0]} scale={[0.66, 0.58, 0.8]}><RiceField w={4.4} d={3} nx={8} nz={5} /></group>
          <group position={[3.75, -1.35, 0]} rotation={[0.28, -0.08, 0]} scale={[0.68, 0.92, 0.8]}><RiceField w={4.4} d={3} nx={11} nz={7} /></group>
        </Part>
        <Tag show={stage === 3} p={[-3.75, 0.2, 0]} tone="slate">Giống thường, chăm tốt</Tag><Tag show={stage === 3} p={[0, 0.35, 0]} tone="amber">Giống tốt, chăm kém</Tag><Tag show={stage === 3} p={[3.75, 0.75, 0]} tone="emerald">Giống tốt, chăm tốt</Tag>
        <Tag show={stage === 3} p={[0, 1.9, 0]} tone="sky">Giống quy định giới hạn năng suất, kĩ thuật quyết định năng suất cụ thể</Tag>
        <Tag show={stage === 3} p={[0, -2.75, 0.8]} tone="slate">Kĩ thuật: nước, phân, cần (chăm sóc), mật độ</Tag>
      </Damp>

      <Label id="muc_phan_ung" p={[-4.0, 2.7, 0.4]} anchor={[-1.5, 0.7, 0.2]} onlySelected /><Label id="thuong_bien" p={[3.9, 1.5, 0.4]} anchor={[0.6, 0.9, 0.3]} onlySelected /><Label id="chon_giong" p={[-3.6, 2.5, 0.4]} anchor={[-0.9, 1.2, 0.2]} onlySelected /><Label id="giong_ki_thuat" p={[-3.6, 2.8, 0.4]} anchor={[2.8, 0.1, 0.4]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m16_genotype_environment', titleVi: 'Tương tác kiểu gene – môi trường và chọn giống', titleEn: 'Genotype–Environment Interaction and Breeding',
  source: 'SGK Sinh học 12 KNTT – Bài 16', parts,
  stages: [
    { titleVi: 'Mức phản ứng', titleEn: 'Reaction norm', descVi: 'Cùng kiểu gene, môi trường khác cho kiểu hình khác trong giới hạn.', descEn: 'One genotype, different phenotypes across environments.' },
    { titleVi: 'Thường biến', titleEn: 'Phenotypic plasticity', descVi: 'Kiểu hình đổi, kiểu gene không đổi, không di truyền.', descEn: 'Phenotype changes without gene change.' },
    { titleVi: 'Phương pháp chọn giống', titleEn: 'Breeding methods', descVi: 'Chọn lọc, lai, gây đột biến, đa bội, công nghệ gene.', descEn: 'Selection, hybridisation, mutation, polyploidy, biotechnology.' },
    { titleVi: 'Giống tốt + kĩ thuật tốt', titleEn: 'Genes plus technique', descVi: 'Năng suất cao cần kiểu gene tốt và môi trường tốt.', descEn: 'High yield needs good genes and good technique.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
