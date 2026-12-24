import React from 'react';
import { ModelDef, Part, Label, Tag, Arrow, Damp, kf } from '../engine';
import { Meadow, RealPlant, Branch } from '../kits/canh-that';
import { CactusReal, Rock, CurveArrow } from '../kits/sinh-thai';
import { SeaBlock } from '../kits/sinh-thai2';
import { ScanFinch } from '../kits/chim-that';
import { FoodItem } from '../kits/nature';

/** Cây nhỏ Galápagos: thân/cành vỏ vân + lá thật + hoa + hạt treo */
const parts: ModelDef['parts'] = [
  { id: 'bien_di', nameVi: 'Biến dị cá thể', nameEn: 'Individual variation', ipa: '/ˌveəriˈeɪʃn/', color: '#0284c7', stages: [0], descVi: 'Cá thể cùng loài khác nhau về mỏ, màu, kích thước: nguyên liệu chọn lọc.', descEn: 'Individuals differ in traits.' },
  { id: 'dau_tranh', nameVi: 'Đấu tranh sinh tồn', nameEn: 'Struggle for existence', ipa: '/ˈstrʌɡl/', color: '#dc2626', stages: [1], descVi: 'Sinh sản thừa, nguồn sống giới hạn gây cạnh tranh, tránh kẻ thù.', descEn: 'Overproduction causes competition.' },
  { id: 'cltn', nameVi: 'Chọn lọc tự nhiên tích luỹ', nameEn: 'Natural selection', ipa: '/ˈnætʃrəl sɪˈlekʃn/', color: '#16a34a', stages: [2], descVi: 'Biến dị có lợi được giữ, có hại bị đào thải qua nhiều thế hệ.', descEn: 'Advantageous variations accumulate.' },
  { id: 'phan_li', nameVi: 'Phân li – hình thành loài', nameEn: 'Divergence and speciation', ipa: '/daɪˈvɜːdʒəns ənd ˌspiːʃiˈeɪʃn/', color: '#db2777', stages: [3], descVi: 'Từ tổ tiên chung, chọn lọc hướng khác nhau tạo loài mới, tiến hoá phân nhánh.', descEn: 'Divergence from common ancestors forms species.' },
];

const H = Math.PI / 2;
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="bien_di"><Branch p={[0, -1.0, 0]} rot={[0, 0, -H]} len={10.2} r={0.13} />
          <ScanFinch p={[-3.9, -0.86, 0]} size={1.55} beak="thin" tone={[1.75, 1.6, 1.35]} rotY={-0.25} /><ScanFinch p={[-1.95, -0.86, 0]} size={1.75} beak="small" tone={[1.55, 1.5, 1.45]} rotY={-0.25} /><ScanFinch p={[0.05, -0.86, 0]} size={1.6} beak="medium" tone={[1.25, 1.1, 0.95]} rotY={-0.25} /><ScanFinch p={[2.05, -0.86, 0]} size={1.85} beak="large" tone={[0.85, 0.8, 0.78]} rotY={-0.25} /><ScanFinch p={[4.05, -0.86, 0]} size={1.6} beak="medium" tone={[1.9, 1.75, 1.45]} rotY={-0.25} /></Part>
        <Tag show={stage === 0} p={[0, 1.55, 0]} tone="sky">Cùng loài nhưng mỏ, màu lông, cỡ thân khác nhau</Tag><Tag show={stage === 0} p={[-3.5, -1.75, 0.4]} tone="slate">Mỏ mảnh</Tag><Tag show={stage === 0} p={[2.5, -1.75, 0.4]} tone="slate">Mỏ to, dày</Tag><Tag show={stage === 0} p={[0, -2.45, 0]} tone="emerald">Biến dị cá thể di truyền được là nguyên liệu của chọn lọc</Tag>
      </Damp>
      <Damp exact s={w(1)}>
        <Part id="dau_tranh"><Meadow p={[0, -1.45, 0]} w={9.5} d={2.6} grass={900} len={0.12} dry /><Branch p={[0, 0.93, -0.45]} rot={[0, 0, -H]} len={9.2} r={0.1} />
          <ScanFinch p={[-3.3, 1.05, -0.45]} size={1.15} beak="small" rotY={-0.3} /><ScanFinch p={[-1.3, 1.05, -0.45]} size={1.15} beak="medium" tone={[1.2, 1.1, 1]} rotY={-0.3} /><ScanFinch p={[1.3, 1.05, -0.45]} size={1.15} beak="medium" rotY={Math.PI + 0.3} /><ScanFinch p={[3.3, 1.05, -0.45]} size={1.15} beak="large" tone={[0.9, 0.85, 0.82]} rotY={Math.PI + 0.3} />
          <ScanFinch p={[-1.45, -1.38, 0.55]} size={1.25} beak="medium" rotY={-0.2} lean={-0.35} /><ScanFinch p={[1.45, -1.38, 0.55]} size={1.25} beak="large" tone={[0.9, 0.85, 0.82]} rotY={Math.PI + 0.2} lean={-0.35} /><ScanFinch p={[-3.5, -1.38, 0.3]} size={1.2} beak="small" tone={[1.75, 1.6, 1.35]} rotY={-0.4} /><ScanFinch p={[3.5, -1.38, 0.3]} size={1.2} beak="thin" rotY={Math.PI + 0.4} />
          {Array.from({ length: 9 }, (_, i) => <FoodItem key={i} kind="nut" scale={0.13} p={[-0.3 + (i % 5) * 0.15, -1.34, 0.6 + ((i * 7) % 4) * 0.09]} rot={[i, i * 2, 0]} />)}</Part>
        <Tag show={stage === 1} p={[0, 2.55, 0]} tone="rose">Sinh nhiều con hơn số có thể sống sót</Tag><Tag show={stage === 1} p={[0, -0.35, 0.9]} tone="amber">Chỉ còn ít hạt</Tag><Tag show={stage === 1} p={[0, -2.4, 0]} tone="slate">Cá thể cùng loài tranh nhau thức ăn, chỗ ở; con yếu thế chết hoặc không sinh sản</Tag>
      </Damp>
      <Damp exact s={w(2)}>
        <Part id="cltn">{([[-3.3, 1], [0, 3], [3.3, 6]] as number[][]).map(([x, big], k) => <group key={k} position={[x, 0, 0]}><Meadow p={[0, -0.95, 0]} w={3.0} d={2.4} grass={380} len={0.1} dry />{Array.from({ length: 7 }, (_, i) => { const L = i < big; return <ScanFinch key={i} p={[-1.0 + (i % 4) * 0.72 + (i > 3 ? 0.36 : 0), i > 3 ? -0.89 : -0.86, i > 3 ? 0.75 : -0.5]} size={0.98} beak={L ? 'large' : 'small'} tone={L ? [0.85, 0.8, 0.78] : [1.8, 1.65, 1.4]} rotY={-0.25} />; })}</group>)}<Arrow a={[-1.75, 0.35, 0.2]} b={[-1.35, 0.35, 0.2]} c="#2f7d4f" r={0.045} /><Arrow a={[1.4, 0.35, 0.2]} b={[1.8, 0.35, 0.2]} c="#2f7d4f" r={0.045} />
          {Array.from({ length: 21 }, (_, i) => <FoodItem key={i} kind="nut" scale={0.15} p={[-4.1 + Math.floor(i / 7) * 3.3 + (i % 7) * 0.26, -0.84, 1.02 + ((i * 5) % 3) * 0.05]} rot={[i, i * 2, 0]} />)}</Part>
        <Tag show={stage === 2} p={[0, 1.35, 0]} tone="amber">Hạn hán: chủ yếu còn hạt to, vỏ cứng</Tag><Tag show={stage === 2} p={[-3.3, -1.8, 0.5]} tone="slate">Ban đầu: mỏ to 1/7</Tag><Tag show={stage === 2} p={[0, -1.8, 0.5]} tone="slate">Vài thế hệ: 3/7</Tag><Tag show={stage === 2} p={[3.3, -1.8, 0.5]} tone="emerald">Nhiều thế hệ: 6/7</Tag><Tag show={stage === 2} p={[0, -2.5, 0]} tone="slate">Ví dụ minh hoạ. Mỏ to cắn vỡ hạt cứng nên sống sót và sinh sản nhiều hơn</Tag>
      </Damp>
      <Damp exact s={w(3)}>
        <Part id="phan_li"><SeaBlock p={[0, -1.0, 0]} w={11} d={3.6} h={0.4} />{([[-3.7, 'thin', [1.75, 1.6, 1.35]], [0, 'medium', [1.4, 1.3, 1.15]], [3.7, 'large', [0.85, 0.8, 0.78]]] as [number, 'thin' | 'medium' | 'large', [number, number, number]][]).map(([x, b, c], i) => <group key={i} position={[x, -0.72, 0]}><Meadow w={2.5} d={2.2} grass={360} len={0.1} dry={i === 2} />{i === 2 ? <CactusReal p={[-0.75, 0.02, -0.45]} s={0.5} /> : <RealPlant id="bush" h={i ? 0.9 : 1.2} p={[-0.75, 0, -0.5]} rotY={i} />}<Rock p={[0.75, 0.05, -0.55]} s={0.3} seed={i + 3} /><ScanFinch p={[0.05, 0.08, 0.35]} size={1.5} beak={b} tone={c} rotY={-0.3} />{Array.from({ length: 6 }, (_, k) => <FoodItem key={k} kind={i === 0 ? 'worm' : i === 1 ? 'seed' : 'nut'} scale={i === 2 ? 0.13 : 0.1} p={[0.55 + (k % 3) * 0.14, 0.12, 0.6 + (k > 2 ? 0.14 : 0)]} rot={[k, k * 2, 0]} />)}</group>)}
          <ScanFinch p={[0, 1.95, 0]} size={1.15} beak="small" tone={[1.55, 1.5, 1.45]} rotY={-0.3} /><CurveArrow pts={[[-0.75, 2.15, 0], [-2.5, 1.9, 0], [-3.7, 0.95, 0.1]]} c="#2f7d4f" r={0.035} /><CurveArrow pts={[[0, 1.85, 0.1], [0.02, 1.5, 0.12], [0, 1.05, 0.14]]} c="#2f7d4f" r={0.035} /><CurveArrow pts={[[0.75, 2.15, 0], [2.5, 1.9, 0], [3.7, 0.95, 0.1]]} c="#2f7d4f" r={0.035} /></Part>
        <Tag show={stage === 3} p={[0, 2.95, 0]} tone="amber">Loài tổ tiên từ đất liền</Tag><Tag show={stage === 3} p={[-3.7, -1.65, 0.8]} tone="sky">Nhiều sâu bọ: mỏ mảnh</Tag><Tag show={stage === 3} p={[0, -1.65, 0.8]} tone="emerald">Hạt vừa: mỏ vừa</Tag><Tag show={stage === 3} p={[3.7, -1.65, 0.8]} tone="rose">Hạt cứng: mỏ to, dày</Tag><Tag show={stage === 3} p={[0, -2.45, 0]} tone="slate">Mỗi đảo chọn lọc theo một hướng, lâu dần thành các loài khác nhau</Tag>
      </Damp>
      <Label id="bien_di" p={[3.4, 2.2, 0.4]} anchor={[2.3, 0.2, 0.3]} onlySelected /><Label id="dau_tranh" p={[-3.6, 2.7, 0.4]} anchor={[-1.4, -0.6, 0.4]} onlySelected /><Label id="cltn" p={[3.6, 1.9, 0.4]} anchor={[3.3, -0.2, 0.3]} onlySelected /><Label id="phan_li" p={[-3.6, 2.7, 0.4]} anchor={[-3.5, 0.4, 0.3]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m20_darwin_natural_selection', titleVi: 'Darwin: chọn lọc tự nhiên và hình thành loài', titleEn: "Darwin's Natural Selection and Speciation",
  source: 'SGK Sinh học 12 KNTT – Bài 20', parts,
  stages: [
    { titleVi: 'Biến dị cá thể', titleEn: 'Individual variation', descVi: 'Cá thể cùng loài luôn khác nhau.', descEn: 'Individuals vary in traits.' },
    { titleVi: 'Đấu tranh sinh tồn', titleEn: 'Struggle for existence', descVi: 'Sinh sản thừa gây cạnh tranh nguồn sống.', descEn: 'Overproduction causes competition.' },
    { titleVi: 'Chọn lọc tự nhiên', titleEn: 'Natural selection', descVi: 'Giữ biến dị có lợi, đào thải có hại, tích luỹ qua thế hệ.', descEn: 'Advantageous variations accumulate.' },
    { titleVi: 'Phân li, hình thành loài', titleEn: 'Divergence and speciation', descVi: 'Các loài chim sẻ Galápagos phân li từ một tổ tiên chung.', descEn: 'Galápagos finches diverged from a common ancestor.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
