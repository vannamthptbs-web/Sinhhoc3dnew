import React from 'react';
import { ModelDef, Part, Label, Tag, Damp, kf } from '../engine';
import { Board, word } from '../kits/sinh-thai';
import { Pea, PeaPod, GameteCell } from '../kits/nst';

/**
 * Bài 8 Sinh 12 – Học thuyết Mendel: lai đậu Hà Lan một tính trạng
 * (F2 tỉ lệ 3 trội : 1 lặn), lai phân tích và lai hai tính trạng
 * (F2 tỉ lệ 9 : 3 : 3 : 1, biến dị tổ hợp). Hạt đậu biến đổi theo timeline.
 */
const parts: ModelDef['parts'] = [
  { id: 'cay_dau', nameVi: 'Cây đậu Hà Lan', nameEn: 'Pea plant', ipa: '/piː plɑːnt/', color: '#16a34a', descVi: 'Mendel chọn đậu Hà Lan vì có nhiều tính trạng tương phản rõ ràng, tự thụ phấn nghiêm ngặt, dễ lai có kiểm soát, thế hệ ngắn và số hạt nhiều để thống kê.', descEn: 'Mendel chose peas for their clear contrasting traits, strict self-pollination and many seeds for counting.' },
  { id: 'troi', nameVi: 'Tính trạng trội (hạt vàng, trơn)', nameEn: 'Dominant traits (yellow, round)', ipa: '/ˈdɒmɪnənt treɪts/', color: '#f59e0b', descVi: 'Allele trội biểu hiện ngay ở thể dị hợp: hạt vàng trội so với hạt xanh, hạt trơn trội so với hạt nhăn.', descEn: 'Dominant alleles are expressed in heterozygotes: yellow over green, round over wrinkled.' },
  { id: 'lan', nameVi: 'Tính trạng lặn (hạt xanh, nhăn)', nameEn: 'Recessive traits (green, wrinkled)', ipa: '/rɪˈsesɪv treɪts/', color: '#65a30d', descVi: 'Allele lặn bị che lấp ở F1 dị hợp nhưng không mất đi; nó xuất hiện trở lại ở F2 khi hai allele lặn gặp nhau.', descEn: 'Recessive alleles are masked in F1 heterozygotes but reappear in F2.' },
  { id: 'giao_tu', nameVi: 'Giao tử – sự phân li allele', nameEn: 'Gametes – allele segregation', ipa: '/ˈɡæmiːts əˈliːl ˌseɡrɪˈɡeɪʃn/', color: '#0284c7', descVi: 'Khi tạo giao tử, các allele trong cặp phân li đồng đều: cơ thể Aa cho 1/2 giao tử A và 1/2 giao tử a; cơ thể AaBb cho 4 loại giao tử AB, Ab, aB, ab.', descEn: 'Allele pairs segregate equally into gametes: Aa gives half A and half a; AaBb gives AB, Ab, aB and ab.' },
  { id: 'bang_to_hop', nameVi: 'Bảng tổ hợp giao tử', nameEn: 'Punnett square', ipa: '/ˈpʌnɪt skweə/', color: '#7c3aed', stages: [2, 3], descVi: 'Sự tổ hợp ngẫu nhiên của giao tử đực và cái khi thụ tinh tạo tỉ lệ kiểu gene và kiểu hình đặc trưng: 3 : 1 ở lai một tính, 9 : 3 : 3 : 1 ở lai hai tính.', descEn: 'Random fertilisation gives the characteristic 3 : 1 and 9 : 3 : 3 : 1 ratios.' },
  { id: 'bien_di_to_hop', nameVi: 'Biến dị tổ hợp', nameEn: 'Recombinant phenotypes', ipa: '/riːˈkɒmbɪnənt ˈfiːnətaɪps/', color: '#db2777', stages: [3], descVi: 'Kiểu hình mới xuất hiện ở F2 lai hai tính (vàng, nhăn và xanh, trơn) do tổ hợp lại các tính trạng của bố mẹ – nguồn biến dị cho chọn giống và tiến hoá.', descEn: 'New trait combinations in the dihybrid F2, a source of variation for breeding and evolution.' },
];

/** Bảng Punnett: vẽ ô, tên giao tử; hạt/hoa 3D đặt trước mặt bảng */
const Grid: React.FC<{ k: string; gam: string[]; s?: number; p?: [number, number, number]; cell: (r: number, c: number) => React.ReactNode; text: (r: number, c: number) => string }> = ({ k, gam, s = 1, p = [0, 0, 0], cell, text }) => {
  const n = gam.length, W = n + 1.0, u = 1;
  return <group position={p} scale={s}><Board w={W} h={W} k={k} draw={(x, w, h) => { const q = w / W; x.fillStyle = '#f3efe2'; x.fillRect(0, 0, w, h); gam.forEach((g, i) => { [[1 + i, 0], [0, 1 + i]].forEach(([c, r]) => { x.fillStyle = '#dbe7f3'; x.beginPath(); x.arc((c + 0.5) * q, (r + 0.5) * q, q * 0.36, 0, 7); x.fill(); x.strokeStyle = '#46607e'; x.lineWidth = 5; x.stroke(); word(x, g, (c + 0.5) * q, (r + 0.5) * q + q * 0.11, '#14303f', q * 0.32, 700); }); }); for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { x.fillStyle = '#ffffff'; x.fillRect((c + 1) * q + 4, (r + 1) * q + 4, q - 8, q - 8); x.strokeStyle = '#94a3b8'; x.lineWidth = 4; x.strokeRect((c + 1) * q + 4, (r + 1) * q + 4, q - 8, q - 8); word(x, text(r, c), (c + 1.5) * q, (r + 1.93) * q - q * 0.03, '#334155', q * 0.2, 700); } word(x, '♂', 0.72 * q, 0.42 * q, '#46607e', q * 0.3, 600); word(x, '♀', 0.28 * q, 0.85 * q, '#46607e', q * 0.3, 600); }} />{gam.map((_, r) => gam.map((__, c) => <group key={`${r}${c}`} position={[(c + 1.5 - W / 2) * u, (W / 2 - r - 1.42) * u, 0.2]}>{cell(r, c)}</group>))}</group>;
};
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* 1. P thuần chủng */}
      <Damp exact s={w(0)}>
        <Part id="cay_dau">
          <Part id="troi"><PeaPod p={[-2.65, 0.85, 0]} s={1.05} rot={[0.95, 0.05, 0.06]} peas={Array(6).fill({ yellow: true, round: true })} /></Part>
          <Part id="lan"><PeaPod p={[2.65, 0.85, 0]} s={1.05} rot={[0.95, -0.05, -0.06]} peas={Array(6).fill({ yellow: false, round: false })} c="#7fa04a" /></Part>
          <Pea p={[-3.4, -1.25, 0]} s={0.62} /><Pea p={[3.4, -1.25, 0]} s={0.62} yellow={false} round={false} />
        </Part>
        <Part id="giao_tu"><GameteCell p={[-1.55, -1.1, 0]} s={1.05} A B /><GameteCell p={[1.55, -1.1, 0]} s={1.05} A={false} B={false} /></Part>
        <Tag show={stage === 0} p={[-2.75, 1.85, 0]} tone="amber">P: hạt vàng, trơn, AABB</Tag><Tag show={stage === 0} p={[2.75, 1.85, 0]} tone="emerald">P: hạt xanh, nhăn, aabb</Tag><Tag show={stage === 0} p={[0, 0.6, 0.4]} tone="rose">×</Tag>
        <Tag show={stage === 0} p={[-1.55, -2.05, 0.4]} tone="sky">Giao tử AB</Tag><Tag show={stage === 0} p={[1.55, -2.05, 0.4]} tone="sky">Giao tử ab</Tag>
        <Tag show={stage === 0} p={[0, -2.75, 0.4]} tone="slate">Bố mẹ thuần chủng, khác nhau về hai cặp tính trạng</Tag>
      </Damp>
      {/* 2. F1 */}
      <Damp exact s={w(1)}>
        <Part id="troi"><PeaPod p={[0, 1.25, 0]} s={1.35} rot={[0.95, 0, 0]} peas={Array(7).fill({ yellow: true, round: true })} /></Part>
        <Part id="giao_tu"><GameteCell p={[-3.3, -0.75, 0]} s={1.15} A B /><GameteCell p={[-1.1, -0.75, 0]} s={1.15} A B={false} /><GameteCell p={[1.1, -0.75, 0]} s={1.15} A={false} B /><GameteCell p={[3.3, -0.75, 0]} s={1.15} A={false} B={false} /></Part>
        <Tag show={stage === 1} p={[0, 2.45, 0]} tone="amber">F₁: 100% hạt vàng, trơn, AaBb</Tag>
        <Tag show={stage === 1} p={[-3.3, -1.75, 0]} tone="sky">AB: 1/4</Tag><Tag show={stage === 1} p={[-1.1, -1.75, 0]} tone="sky">Ab: 1/4</Tag><Tag show={stage === 1} p={[1.1, -1.75, 0]} tone="sky">aB: 1/4</Tag><Tag show={stage === 1} p={[3.3, -1.75, 0]} tone="sky">ab: 1/4</Tag>
        <Tag show={stage === 1} p={[0, -2.4, 0]} tone="slate">F₁ cho 4 loại giao tử bằng nhau vì hai cặp allele phân li độc lập</Tag><Tag show={stage === 1} p={[0, -3.0, 0]} tone="emerald">Allele a, b vẫn còn, chỉ bị che lấp</Tag>
      </Damp>
      {/* 3. F2 một tính */}
      <Damp exact s={w(2)}>
        <Part id="bang_to_hop"><Grid k="b08-2" gam={['A', 'a']} s={1.5} p={[-2.1, 0.15, 0]} text={(r, c) => ['AA', 'Aa', 'Aa', 'aa'][r * 2 + c]} cell={(r, c) => <Pea s={0.25} yellow={!(r && c)} />} /></Part>
        <Part id="troi">{[0, 1, 2].map(i => <Pea key={i} p={[2.0 + i * 0.95, 0.75, 0]} s={0.4} rot={[0.5, i, 0]} />)}</Part><Part id="lan"><Pea p={[2.95, -0.85, 0]} s={0.4} yellow={false} /></Part>
        <Tag show={stage === 2} p={[2.95, 1.6, 0]} tone="amber">3 hạt vàng (1 AA : 2 Aa)</Tag><Tag show={stage === 2} p={[2.95, -1.6, 0]} tone="emerald">1 hạt xanh (aa)</Tag><Tag show={stage === 2} p={[0, 2.95, 0]} tone="sky">Chỉ xét màu hạt: F₁ Aa × Aa</Tag><Tag show={stage === 2} p={[0, -2.75, 0]} tone="slate">Quy luật phân li: hai allele của một cặp tách đều về các giao tử</Tag>
      </Damp>
      {/* 4. F2 hai tính */}
      <Damp exact s={w(3)}>
        <Part id="bang_to_hop"><Grid k="b08-4" gam={['AB', 'Ab', 'aB', 'ab']} s={1.08} p={[-1.9, 0.1, 0]} text={(r, c) => { const G = ['AB', 'Ab', 'aB', 'ab'], j = (i: number) => [G[r][i], G[c][i]].sort().join(''); return j(0) + j(1); }} cell={(r, c) => { const G = ['AB', 'Ab', 'aB', 'ab']; return <Pea s={0.24} yellow={G[r][0] === 'A' || G[c][0] === 'A'} round={G[r][1] === 'B' || G[c][1] === 'B'} />; }} /></Part>
        <Part id="troi"><Pea p={[2.2, 1.95, 0]} s={0.36} /></Part><Part id="bien_di_to_hop"><Pea p={[2.2, 0.8, 0]} s={0.36} round={false} /><Pea p={[2.2, -0.35, 0]} s={0.36} yellow={false} /></Part><Part id="lan"><Pea p={[2.2, -1.5, 0]} s={0.36} yellow={false} round={false} /></Part>
        <Tag show={stage === 3} p={[3.75, 1.95, 0]} tone="amber">9 vàng, trơn</Tag><Tag show={stage === 3} p={[3.75, 0.8, 0]} tone="rose">3 vàng, nhăn</Tag><Tag show={stage === 3} p={[3.75, -0.35, 0]} tone="rose">3 xanh, trơn</Tag><Tag show={stage === 3} p={[3.75, -1.5, 0]} tone="emerald">1 xanh, nhăn</Tag>
        <Tag show={stage === 3} p={[3.2, -2.35, 0]} tone="slate">Vàng nhăn, xanh trơn: biến dị tổ hợp</Tag>
      </Damp>
      <Label id="cay_dau" p={[0, 2.9, 0.4]} anchor={[-1.5, 0.9, 0.2]} onlySelected /><Label id="troi" p={[-4.0, 2.7, 0.4]} anchor={[-3.0, 0.8, 0.2]} onlySelected /><Label id="lan" p={[4.0, 2.7, 0.4]} anchor={[3.0, 0.6, 0.2]} onlySelected /><Label id="giao_tu" p={[0, 3.1, 0.4]} anchor={[0, 2.4, 0.2]} onlySelected /><Label id="bang_to_hop" p={[-4.2, 3.1, 0.4]} anchor={[-3.0, 1.5, 0.2]} onlySelected /><Label id="bien_di_to_hop" p={[3.4, 2.9, 0.4]} anchor={[2.4, 0.9, 0.2]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m08_mendel',
  titleVi: 'Lai đậu Hà Lan của Mendel',
  titleEn: "Mendel's Pea Crosses",
  source: 'SGK Sinh học 12 KNTT – Bài 8',
  parts,
  stages: [
    { titleVi: 'Lai bố mẹ thuần chủng', titleEn: 'Parental cross', descVi: 'Mendel lai giống đậu thuần chủng hạt vàng, trơn (AABB) với hạt xanh, nhăn (aabb) và theo dõi từng tính trạng qua các thế hệ.', descEn: 'Mendel crossed pure-breeding yellow round peas (AABB) with green wrinkled peas (aabb).' },
    { titleVi: 'F1 đồng tính trội', titleEn: 'F1 all dominant', descVi: 'F1 toàn hạt vàng, trơn (AaBb): allele trội biểu hiện, allele lặn bị che lấp nhưng không mất đi.', descEn: 'All F1 seeds are yellow and round (AaBb); recessive alleles are masked, not lost.' },
    { titleVi: 'F2 lai một tính: 3 : 1', titleEn: 'Monohybrid F2: 3 : 1', descVi: 'F1 tự thụ phấn: cặp allele phân li đồng đều khi tạo giao tử, tổ hợp ngẫu nhiên cho F2 tỉ lệ 3 trội : 1 lặn – quy luật phân li. Lai phân tích với thể lặn cho tỉ lệ 1 : 1 nếu cá thể trội là dị hợp.', descEn: 'Segregation of alleles gives a 3 : 1 ratio in F2; a test cross gives 1 : 1 for a heterozygote.' },
    { titleVi: 'F2 lai hai tính: 9 : 3 : 3 : 1', titleEn: 'Dihybrid F2: 9 : 3 : 3 : 1', descVi: 'Hai cặp allele trên hai cặp nhiễm sắc thể khác nhau phân li độc lập, tạo 4 loại giao tử; F2 có tỉ lệ 9 : 3 : 3 : 1 và xuất hiện biến dị tổ hợp vàng nhăn, xanh trơn.', descEn: 'Independent assortment gives four gamete types and a 9 : 3 : 3 : 1 F2 with new trait combinations.' },
  ],
  Scene,
  camera: [0, 0.15, 10.8],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
