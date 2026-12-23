import React from 'react';
import { ModelDef, Part, Label, Tag, Arrow, Damp, kf } from '../engine';
import { CurveArrow } from '../kits/sinh-thai';
import { CornEar, CornPlant } from '../kits/sinh-thai3';
import { SpermCell, OvumCell } from '../kits/nst';
import { PedSym, PedLine, DnaRing, ChloroplastCut, MitoCloud, Mirabilis } from '../kits/nst2';
import { MitochondrionReal } from '../kits/micro';
import { PollenGrains25 } from '../kits/c4-bai25';

/** Bài 15 Sinh 12 – Di truyền gene ngoài nhân: ti thể/lục lạp, dòng mẹ, hoa phấn, CMS. */
const parts: ModelDef['parts'] = [
  { id: 'bao_quan', nameVi: 'DNA ti thể và lục lạp', nameEn: 'Mitochondrial and chloroplast DNA', ipa: '/ˌmaɪtəˈkɒndriəl/', color: '#db2777', stages: [0], descVi: 'Gene ngoài nhân nằm trong ti thể, lục lạp, DNA thường dạng vòng.', descEn: 'Extranuclear genes lie in mitochondria and chloroplasts.' },
  { id: 'hoa_phan', nameVi: 'Lai hoa phấn theo dòng mẹ', nameEn: 'Maternal inheritance in Mirabilis', ipa: '/məˈtɜːnl ɪnˈherɪtəns/', color: '#16a34a', stages: [1], descVi: 'Mẹ lá xanh, trắng hay đốm quyết định màu lá đời con; lai thuận nghịch khác nhau.', descEn: 'The mother determines offspring leaf colour.' },
  { id: 'benh_ti_the', nameVi: 'Bệnh ti thể truyền từ mẹ', nameEn: 'Mitochondrial disease from mother', ipa: '/ˈhetərəʊplæzmi/', color: '#dc2626', stages: [2], descVi: 'Mẹ truyền mtDNA cho mọi con; bố thường không truyền. Mức bệnh phụ thuộc dị tế bào chất.', descEn: 'Mothers pass mtDNA to all children.' },
  { id: 'cms', nameVi: 'Bất dục đực tế bào chất (CMS)', nameEn: 'Cytoplasmic male sterility', ipa: '/ˌsaɪtəˈplæzmɪk meɪl stəˈrɪləti/', color: '#f59e0b', stages: [3], descVi: 'Dòng mẹ bất dục đực dùng sản xuất hạt lai F1 không cần khử đực thủ công.', descEn: 'CMS lines help produce hybrid seed.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="bao_quan"><MitochondrionReal p={[-2.75, 0.35, 0]} s={1.15} rot={[0.35, 0.2, 0.05]} /><DnaRing p={[-2.75, -1.75, 0.3]} R={0.42} r={0.055} rot={[0.5, 0, 0]} c="#c2453d" c2="#f0b24a" /><ChloroplastCut p={[2.6, 0.35, 0]} s={1.3} rot={[0.75, -0.2, 0]} /><DnaRing p={[2.6, -1.75, 0.3]} R={0.52} r={0.055} turns={18} rot={[0.5, 0, 0]} c="#2f7f46" c2="#a8d05a" /></Part>
        <Tag show={stage === 0} p={[-2.75, 2.2, 0]} tone="rose">Ti thể</Tag><Tag show={stage === 0} p={[2.6, 2.4, 0]} tone="emerald">Lục lạp</Tag><Tag show={stage === 0} p={[-4.45, -1.75, 0]} tone="rose">mtDNA dạng vòng</Tag><Tag show={stage === 0} p={[4.45, -1.75, 0]} tone="emerald">cpDNA dạng vòng</Tag><Tag show={stage === 0} p={[0, -2.75, 0]} tone="slate">Gene ngoài nhân nằm trong tế bào chất, nên đi theo trứng của mẹ</Tag>
      </Damp>
      <Damp exact s={w(1)}>
        <Part id="hoa_phan">{([[-3.6, 'green'], [0, 'white'], [3.6, 'var']] as [number, 'green' | 'white' | 'var'][]).map(([x, k], i) => <group key={k}><Mirabilis p={[x - 0.9, -0.85, 0]} kind={k} s={1.3} seed={i + 1} mixed={k === 'var'} /><Arrow a={[x - 0.1, 0.55, 0.3]} b={[x + 0.4, 0.55, 0.3]} c="#475569" r={0.035} />{k === 'var' ? (['green', 'white', 'var'] as const).map((q, j) => <Mirabilis key={q} p={[x + 0.62 + j * 0.62, -0.85, -j * 0.05]} kind={q} s={0.55} h={1.4} flower={false} seed={j + 4} />) : <Mirabilis p={[x + 0.95, -0.85, 0]} kind={k} s={0.8} h={1.5} flower={false} seed={i + 6} />}</group>)}</Part>
        <Tag show={stage === 1} p={[-3.6, 2.55, 0]} tone="emerald">Mẹ cành lá xanh: con đều xanh</Tag><Tag show={stage === 1} p={[0, 2.55, 0]} tone="slate">Mẹ cành lá trắng: con đều trắng</Tag><Tag show={stage === 1} p={[3.6, 2.55, 0]} tone="amber">Mẹ cành lá đốm: con xanh, trắng, đốm</Tag>
        <Tag show={stage === 1} p={[0, -1.5, 0]} tone="rose">Hạt phấn lấy từ cành lá nào cũng cho kết quả như vậy</Tag><Tag show={stage === 1} p={[0, -2.15, 0]} tone="slate">Màu lá do lục lạp của tế bào trứng quyết định: di truyền theo dòng mẹ</Tag><Tag show={stage === 1} p={[0, -2.8, 0]} tone="slate">Cây con trắng không có diệp lục nên chết sớm</Tag>
      </Damp>
      <Damp exact s={w(2)}>
        <Part id="benh_ti_the">
          <OvumCell p={[-3.1, 0.35, 0]} r={1.35} c="#f2d3bd" n={60}><MitoCloud R={1.3} n={40} bad={24} k={0.075} /><mesh><sphereGeometry args={[0.38, 40, 30]} /><meshPhysicalMaterial color="#8a78c4" transparent opacity={0.6} roughness={0.3} depthWrite={false} /></mesh></OvumCell><SpermCell p={[-3.7, 2.55, 0]} s={0.55} rot={[0, 0, -0.5]} />
          <PedLine a={[-0.1, 1.9, 0]} b={[1.6, 1.9, 0]} /><PedLine a={[0.75, 1.9, 0]} b={[0.75, 0.7, 0]} /><PedLine a={[-0.35, 0.7, 0]} b={[1.85, 0.7, 0]} />{[-0.35, 0.75, 1.85].map(x => <PedLine key={x} a={[x, 0.7, 0]} b={[x, 0.3, 0]} />)}<PedSym p={[-0.3, 1.9, 0]} f sick /><PedSym p={[1.8, 1.9, 0]} /><PedSym p={[-0.35, 0, 0]} sick /><PedSym p={[0.75, 0, 0]} f sick /><PedSym p={[1.85, 0, 0]} f sick />
          <PedLine a={[3.1, 1.9, 0]} b={[4.8, 1.9, 0]} /><PedLine a={[3.95, 1.9, 0]} b={[3.95, 0.7, 0]} /><PedLine a={[2.95, 0.7, 0]} b={[4.95, 0.7, 0]} />{[2.95, 3.95, 4.95].map(x => <PedLine key={x} a={[x, 0.7, 0]} b={[x, 0.3, 0]} />)}<PedSym p={[2.9, 1.9, 0]} f /><PedSym p={[5.0, 1.9, 0]} sick /><PedSym p={[2.95, 0, 0]} /><PedSym p={[3.95, 0, 0]} f /><PedSym p={[4.95, 0, 0]} />
        </Part>
        <Tag show={stage === 2} p={[-1.95, 2.55, 0]} tone="sky">Tinh trùng hầu như không góp ti thể</Tag><Tag show={stage === 2} p={[-3.1, -1.5, 0]} tone="rose">Trứng: ti thể đỏ mang đột biến, xanh bình thường</Tag><Tag show={stage === 2} p={[0.75, -0.75, 0]} tone="rose">Mẹ bệnh: mọi con đều nhận</Tag><Tag show={stage === 2} p={[3.95, -0.75, 0]} tone="emerald">Bố bệnh: con không nhận</Tag><Tag show={stage === 2} p={[1.9, -1.5, 0]} tone="slate">Ít ti thể đột biến thì bệnh nhẹ, nhiều thì bệnh nặng</Tag><Tag show={stage === 2} p={[0, -2.4, 0]} tone="amber">Dị tế bào chất: một tế bào có cả hai loại mtDNA</Tag>
      </Damp>
      <Damp exact s={w(3)}>
        <Part id="cms"><CornPlant p={[-3.9, -1.6, 0]} h={3.3} ear={0} vigor={1.0} seed={2} /><CornPlant p={[-1.7, -1.6, 0]} h={3.1} ear={0} vigor={1.0} seed={3} /><PollenGrains25 p={[-1.75, 1.35, 0.2]} n={90} spread={[0.75, 0.55, 0.3]} r={0.026} /><CurveArrow pts={[[-2.0, 1.75, 0.3], [-2.8, 2.05, 0.3], [-3.5, 0.75, 0.3]]} c="#c98a1b" r={0.03} /><Arrow a={[-0.6, 0.3, 0.2]} b={[0.25, 0.3, 0.2]} c="#475569" r={0.045} /><CornPlant p={[1.55, -1.6, 0]} h={3.9} ear={0.8} vigor={1.35} seed={4} /><CornEar p={[3.7, -0.2, 0]} len={2.0} rows={18} rot={[0, 0, -0.15]} s={1.25} /></Part>
        <Tag show={stage === 3} p={[-4.0, 2.45, 0]} tone="rose">Dòng mẹ CMS: bao phấn lép, không có phấn</Tag><Tag show={stage === 3} p={[-0.8, 2.95, 0]} tone="sky">Dòng bố có gene phục hồi Rf</Tag><Tag show={stage === 3} p={[2.6, 2.75, 0]} tone="emerald">Hạt lai F₁: cây hữu thụ, ưu thế lai</Tag><Tag show={stage === 3} p={[-1.2, -2.2, 0]} tone="slate">Không phải rút cờ cây mẹ bằng tay</Tag><Tag show={stage === 3} p={[0, -2.85, 0]} tone="slate">Gene gây bất dục nằm ở ti thể, nên truyền theo dòng mẹ</Tag>
      </Damp>
      <Label id="bao_quan" p={[0, 2.6, 0.4]} anchor={[-1.6, 0.8, 0.4]} onlySelected /><Label id="hoa_phan" p={[1.8, 3.0, 0.4]} anchor={[2.7, 1.0, 0.3]} onlySelected /><Label id="benh_ti_the" p={[-4.4, 1.9, 0.4]} anchor={[-3.4, 0.9, 0.5]} onlySelected /><Label id="cms" p={[-2.6, 3.2, 0.4]} anchor={[-3.7, 1.4, 0.3]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m15_extranuclear_inheritance', titleVi: 'Di truyền gene ngoài nhân', titleEn: 'Extranuclear Inheritance',
  source: 'SGK Sinh học 12 KNTT – Bài 15', parts,
  stages: [
    { titleVi: 'Gene trong ti thể, lục lạp', titleEn: 'Organelle DNA', descVi: 'DNA vòng ngoài nhân trong ti thể và lục lạp.', descEn: 'Circular DNA in mitochondria and chloroplasts.' },
    { titleVi: 'Hoa phấn: con giống mẹ', titleEn: 'Maternal inheritance', descVi: 'Mẹ lá xanh/trắng/đốm cho đời con khác nhau, lai thuận nghịch khác nhau.', descEn: 'Offspring leaf colour follows the mother.' },
    { titleVi: 'Bệnh ti thể theo dòng mẹ', titleEn: 'Mitochondrial disease', descVi: 'Mẹ truyền mtDNA cho mọi con, bố thường không truyền.', descEn: 'Mothers pass mtDNA to all children.' },
    { titleVi: 'Ứng dụng CMS tạo hạt lai', titleEn: 'CMS hybrid seed', descVi: 'Bất dục đực tế bào chất giúp sản xuất hạt lai F1.', descEn: 'Cytoplasmic male sterility aids hybrid seed production.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
