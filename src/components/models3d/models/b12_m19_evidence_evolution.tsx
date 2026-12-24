import React from 'react';
import { ModelDef, Part, Label, Tag, Damp, kf } from '../engine';
import { RealAnimal } from '../kits/animals-real';
import { Meadow } from '../kits/canh-that';
import { Board, CurveArrow, word } from '../kits/sinh-thai';
import { SeaBlock } from '../kits/sinh-thai2';
import { Forelimb, ArchaeopteryxSlab, StrataBlock, VertEmbryo, HOMO } from '../kits/tien-hoa';
import { HemoglobinPdb } from '../kits/pdb';

/** Bài 19 Sinh 12 – Các bằng chứng tiến hoá. */
const parts: ModelDef['parts'] = [
  { id: 'hoa_thach', nameVi: 'Hoá thạch và hoá thạch chuyển tiếp', nameEn: 'Fossils and transitional forms', ipa: '/ˈfɒsəlz ənd trænˈzɪʃənəl ˈfɔːmz/', color: '#b45309', stages: [0], descVi: 'Lớp đất đá lưu di tích sinh vật xưa; Archaeopteryx nối bò sát với chim.', descEn: 'Fossil layers record past life and transitions.' },
  { id: 'giai_phau', nameVi: 'Cơ quan tương đồng – tương tự', nameEn: 'Homologous and analogous organs', ipa: '/həˈmɒləɡəs ənd əˈnæləɡəs ˈɔːɡənz/', color: '#0284c7', stages: [1], descVi: 'Tương đồng cùng nguồn gốc; tương tự cùng chức năng khác nguồn gốc; thoái hoá là di tích tổ tiên.', descEn: 'Homology shows ancestry; analogy shows convergence.' },
  { id: 'phoi_dia_li', nameVi: 'Phôi sinh học và địa lí sinh vật', nameEn: 'Embryology and biogeography', ipa: '/ˌembriˈɒlədʒi ənd ˌbaɪəʊdʒiˈɒɡrəfi/', color: '#16a34a', stages: [2], descVi: 'Phôi có xương sống giống nhau giai đoạn sớm; loài đảo họ hàng loài đất liền gần nhất.', descEn: 'Embryos and island distribution reveal ancestry.' },
  { id: 'phan_tu', nameVi: 'Bằng chứng sinh học phân tử', nameEn: 'Molecular evidence', ipa: '/məˈlekjələ ˈevɪdəns/', color: '#db2777', stages: [3], descVi: 'Mã di truyền chung; DNA càng giống, họ hàng càng gần.', descEn: 'Shared genetic code and DNA similarity.' },
];

type P3 = [number, number, number];
/** Đoạn đầu chuỗi beta hemoglobin (18 amino acid đầu, kí hiệu một chữ cái); ô đỏ là chỗ khác người */
const SEQ: [string, string][] = [['Người', 'VHLTPEEKSAVTALWGKV'], ['Tinh tinh', 'VHLTPEEKSAVTALWGKV'], ['Gorilla', 'VHLTPEEKSAVTALWGKV'], ['Khỉ rhesus', 'VHLTPEEKNAVTTLWGKV']];
const DIFF: [string, number][] = [['Tinh tinh', 0], ['Gorilla', 1], ['Vượn gibbon', 3], ['Khỉ rhesus', 8]];
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="hoa_thach"><ArchaeopteryxSlab p={[-2.45, 0.15, 0]} s={1.18} rot={[-0.04, 0.12, 0]} /><StrataBlock p={[2.75, 0.05, 0]} s={1.08} rot={[0.06, -0.32, 0]} /></Part>
        <Tag show={stage === 0} p={[-2.4, 2.85, 0]} tone="amber">Archaeopteryx: hoá thạch chuyển tiếp</Tag><Tag show={stage === 0} p={[-4.95, 0.95, 0]} tone="slate">Lông vũ: giống chim</Tag><Tag show={stage === 0} p={[-0.45, 1.55, 0.5]} tone="rose">Hàm có răng</Tag><Tag show={stage === 0} p={[-4.95, 2.0, 0]} tone="rose">Ngón cánh có vuốt</Tag><Tag show={stage === 0} p={[-0.8, -1.95, 0.5]} tone="rose">Đuôi dài có đốt xương</Tag>
        <Tag show={stage === 0} p={[4.95, 0.8, 0.5]} tone="slate">Cúc đá</Tag><Tag show={stage === 0} p={[4.95, -0.45, 0.5]} tone="slate">Cá</Tag><Tag show={stage === 0} p={[4.95, -1.45, 0.5]} tone="slate">Bọ ba thuỳ</Tag><Tag show={stage === 0} p={[2.8, 2.55, 0]} tone="emerald">Lớp trên trẻ hơn, lớp dưới cổ hơn</Tag>
      </Damp>
      <Damp exact s={w(1)}>
        <Part id="giai_phau">
          <Forelimb p={[-4.75, -1.15, 0]} s={0.98} kind="human" /><Forelimb p={[-3.1, -1.15, 0]} s={0.98} kind="dog" /><Forelimb p={[-1.45, -0.9, 0]} s={0.93} kind="whale" /><Forelimb p={[0.95, -1.3, 0]} s={1.05} kind="bat" />
          <RealAnimal id="bat" size={1.9} position={[4.3, 0.95, 0]} rotation={[1.15, 0, 0]} /><RealAnimal id="butterfly" size={1.5} position={[4.3, -0.95, 0]} rotation={[0, 0.4, 0]} />
        </Part>
        {(Object.entries({ humerus: 'Xương cánh tay', radius: 'Xương quay', ulna: 'Xương trụ', carpus: 'Xương cổ tay', digit: 'Bàn và ngón' })).map(([k, n], i) => <group key={k} position={[-4.9 + i * 1.95, -2.25, 0]}><mesh><sphereGeometry args={[0.1, 24, 18]} /><meshStandardMaterial color={HOMO[k]} roughness={0.5} /></mesh><Tag rongHep={54} show={stage === 1} p={[0, -0.62, 0]} tone="slate">{n}</Tag></group>)}
        <Tag show={stage === 1} p={[-1.9, 2.7, 0]} tone="sky">Cơ quan tương đồng: cùng kiểu xương vì cùng tổ tiên, khác chức năng</Tag><Tag show={stage === 1} p={[4.3, 2.55, 0]} tone="rose">Cơ quan tương tự</Tag><Tag rongHep={76} show={stage === 1} p={[4.3, -1.7, 0]} tone="rose">Cùng để bay, khác nguồn gốc</Tag>
        <Tag show={stage === 1} p={[-4.75, -1.55, 0]} tone="slate">Người</Tag><Tag show={stage === 1} p={[-3.1, -1.55, 0]} tone="slate">Chó</Tag><Tag show={stage === 1} p={[-1.35, -1.55, 0]} tone="slate">Cá voi</Tag><Tag show={stage === 1} p={[0.9, -1.55, 0]} tone="slate">Dơi</Tag><Tag show={stage === 1} p={[-0.9, -3.75, 0]} tone="slate">Tỉ lệ xương các loài vẽ theo sơ đồ</Tag>
      </Damp>
      <Damp exact s={w(2)}>
        <Part id="phoi_dia_li">
          <VertEmbryo p={[-4.2, 0.65, 0]} s={0.92} kind="fish" /><VertEmbryo p={[-2.1, 0.55, 0]} s={0.98} kind="chick" /><VertEmbryo p={[-0.2, 0.55, 0]} s={1.0} kind="human" />
          <SeaBlock p={[3.5, -0.55, 0]} w={4.3} d={2.6} h={0.45} /><Meadow p={[4.95, -0.3, -0.35]} w={1.35} d={1.9} grass={500} len={0.09} /><Meadow p={[2.35, -0.3, -0.4]} w={0.95} d={0.8} grass={240} len={0.07} dry /><Meadow p={[2.95, -0.3, 0.72]} w={0.85} d={0.7} grass={200} len={0.07} dry />
          <RealAnimal id="finch" size={0.95} position={[4.95, -0.24, -0.2]} rotation={[0, Math.PI, 0]} /><RealAnimal id="finch" size={0.75} position={[2.35, -0.24, -0.4]} rotation={[0, 0.3, 0]} tint="#8f7f6c" /><RealAnimal id="finch" size={0.65} position={[2.95, -0.24, 0.75]} rotation={[0, 0.2, 0]} tint="#d8cba6" />
          <CurveArrow pts={[[4.45, 0.75, 0], [3.6, 1.35, 0], [2.6, 0.65, -0.1]]} c="#2f7d4f" r={0.03} />
        </Part>
        <Tag show={stage === 2} p={[-4.2, 1.95, 0]} tone="sky">Phôi cá</Tag><Tag show={stage === 2} p={[-2.0, 1.95, 0]} tone="amber">Phôi gà</Tag><Tag show={stage === 2} p={[0.0, 1.95, 0]} tone="rose">Phôi người</Tag><Tag show={stage === 2} p={[-2.1, -0.85, 0]} tone="slate">Giai đoạn sớm: đều có khe mang, đuôi, tim ở cổ</Tag><Tag show={stage === 2} p={[-2.1, -1.5, 0]} tone="emerald">Phát triển giống nhau vì cùng tổ tiên</Tag>
        <Tag show={stage === 2} p={[5.0, 1.0, 0]} tone="slate">Đất liền</Tag><Tag show={stage === 2} p={[2.0, 1.0, 0]} tone="slate">Đảo</Tag><Tag show={stage === 2} p={[3.5, 1.95, 0]} tone="emerald">Chim ra đảo rồi biến đổi</Tag><Tag show={stage === 2} p={[3.5, -1.5, 0]} tone="slate">Loài trên đảo giống loài ở đất liền gần nhất</Tag>
      </Damp>
      <Damp exact s={w(3)}>
        <Part id="phan_tu">
          <HemoglobinPdb p={[-3.75, 0.95, 0]} s={0.85} />
          <Board p={[1.35, 1.25, 0]} w={6.4} h={2.2} k="b19-seq" draw={(x, W, Hh) => { word(x, '18 AMINO ACID ĐẦU CỦA CHUỖI BETA HEMOGLOBIN', W / 2, Hh * 0.12, '#1e3a5f', Hh * 0.075, 700); const L = W * 0.2, q = (W * 0.77) / 18, rh = Hh * 0.19; SEQ.forEach(([n, a], r) => { const Y = Hh * 0.21 + r * rh; x.textAlign = 'left'; x.fillStyle = '#1e293b'; x.font = `700 ${Hh * 0.075}px "Be Vietnam Pro", Arial`; x.fillText(n, W * 0.02, Y + rh * 0.58); a.split('').forEach((c, i) => { const d = c !== SEQ[0][1][i]; x.fillStyle = d ? '#d0433c' : i % 2 ? '#e4edf6' : '#eef3f8'; x.fillRect(L + i * q + 2, Y + 4, q - 4, rh - 8); word(x, c, L + (i + 0.5) * q, Y + rh * 0.66, d ? '#ffffff' : '#1e293b', Hh * 0.095, 700); }); }); }} />
          <Board p={[-0.3, -1.35, 0]} w={7.4} h={1.95} k="b19-bar" draw={(x, W, Hh) => { word(x, 'SỐ AMINO ACID KHÁC NGƯỜI TRONG CẢ CHUỖI BETA (146)', W / 2, Hh * 0.13, '#1e3a5f', Hh * 0.085, 700); DIFF.forEach(([n, v], i) => { const Y = Hh * (0.27 + i * 0.175); x.textAlign = 'left'; x.fillStyle = '#1e293b'; x.font = `600 ${Hh * 0.095}px "Be Vietnam Pro", Arial`; x.fillText(n, W * 0.03, Y + Hh * 0.09); x.fillStyle = ['#4d9d6b', '#7fb069', '#e0a02c', '#d0433c'][i]; x.fillRect(W * 0.22, Y, Math.max(6, (v / 8) * W * 0.66), Hh * 0.115); word(x, String(v), W * 0.22 + Math.max(6, (v / 8) * W * 0.66) + W * 0.025, Y + Hh * 0.095, '#1e293b', Hh * 0.1, 700); }); }} />
        </Part>
        <Tag show={stage === 3} p={[-3.75, 2.45, 0]} tone="rose">Hemoglobin</Tag><Tag show={stage === 3} p={[0, -2.75, 0]} tone="emerald">Càng ít khác biệt, họ hàng càng gần. Mọi loài dùng chung mã di truyền</Tag>
      </Damp>
      <Label id="hoa_thach" p={[0.4, 3.1, 0.4]} anchor={[-1.6, 1.4, 0.2]} onlySelected /><Label id="giai_phau" p={[2.4, 2.4, 0.4]} anchor={[1.2, 1.0, 0.2]} onlySelected /><Label id="phoi_dia_li" p={[-3.1, 2.9, 0.4]} anchor={[-2.1, 1.3, 0.3]} onlySelected /><Label id="phan_tu" p={[-2.0, 3.0, 0.4]} anchor={[-3.4, 1.4, 0.3]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m19_evidence_evolution', titleVi: 'Các bằng chứng tiến hoá', titleEn: 'Evidence for Evolution',
  source: 'SGK Sinh học 12 KNTT – Bài 19', parts,
  stages: [
    { titleVi: 'Bằng chứng hoá thạch', titleEn: 'Fossil evidence', descVi: 'Hoá thạch chuyển tiếp nối các nhóm sinh vật.', descEn: 'Transitional fossils link groups.' },
    { titleVi: 'Giải phẫu so sánh', titleEn: 'Comparative anatomy', descVi: 'Tương đồng cùng nguồn gốc, tương tự cùng chức năng.', descEn: 'Homology versus analogy.' },
    { titleVi: 'Phôi và địa lí sinh vật', titleEn: 'Embryology and biogeography', descVi: 'Phôi giống nhau sớm, loài đảo phân li từ tổ tiên chung.', descEn: 'Embryos and island species.' },
    { titleVi: 'Bằng chứng phân tử', titleEn: 'Molecular evidence', descVi: 'DNA giống nhau càng nhiều, họ hàng càng gần.', descEn: 'DNA similarity reveals relatedness.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
