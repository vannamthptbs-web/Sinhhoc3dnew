import React from 'react';
import { ModelDef, Part, Label, Tag, Arrow, Flow, kf } from '../engine';
import { RnaPolymeraseReal } from '../kits/c5-bai02';
import { OperonDna, RepressorReal, LactoseMol, MrnaGrow, BetaGalReal } from '../kits/c5-bai03';

/**
 * Bài 3 Sinh 12 – Operon lac: cùng một đoạn DNA, protein ức chế đóng/mở
 * operator theo lactose, RNA polymerase trượt phiên mã, β-galactosidase
 * cắt lactose. Timeline nội suy liên tục (quá trình thật), không chuyển cảnh.
 * Nhãn/thẻ chỉ hiện ở giai đoạn của chính nó.
 */
const parts: ModelDef['parts'] = [
  { id: 'promoter', nameVi: 'Promoter (P)', nameEn: 'Promoter', ipa: '/prəˈməʊtə/', color: '#16a34a', stages: [0, 1], descVi: 'Vị trí RNA polymerase bám vào để khởi đầu phiên mã các gene cấu trúc của operon.', descEn: 'Where RNA polymerase binds to start transcribing the structural genes.' },
  { id: 'operator', nameVi: 'Operator (O)', nameEn: 'Operator', ipa: '/ˈɒpəreɪtə/', color: '#dc2626', stages: [0, 1], descVi: 'Vị trí protein ức chế bám vào; khi operator bị chiếm, RNA polymerase không phiên mã được lacZ, lacY, lacA.', descEn: 'Where the repressor binds; when occupied, RNA polymerase cannot transcribe lacZ, lacY and lacA.' },
  { id: 'structural', nameVi: 'Gene cấu trúc lacZ – lacY – lacA', nameEn: 'Structural genes lacZ, lacY, lacA', ipa: '/ˈstrʌktʃərəl dʒiːnz/', color: '#0284c7', stages: [0, 2, 3], descVi: 'Ba gene mã hoá enzyme vận chuyển và phân giải lactose; lacZ mã hoá β-galactosidase cắt lactose thành glucose và galactose.', descEn: 'Code for lactose transport and breakdown enzymes; lacZ codes for beta-galactosidase.' },
  { id: 'repressor', nameVi: 'Protein ức chế (lacI)', nameEn: 'Repressor protein', ipa: '/rɪˈpresə/', color: '#7c3aed', stages: [0, 1, 2], descVi: 'Do gene điều hoà lacI mã hoá. Không có lactose: bám operator đóng operon. Có allolactose gắn vào: biến đổi cấu hình, rời operator.', descEn: 'Coded by lacI. Without lactose it blocks the operator; allolactose inactivates it and it leaves.' },
  { id: 'polymerase', nameVi: 'RNA polymerase', nameEn: 'RNA polymerase', ipa: '/ɑːr en ˈeɪ pəˈlɪməreɪz/', color: '#ea580c', stages: [1, 2, 3], descVi: 'Enzyme bám promoter, trượt dọc DNA tổng hợp mRNA theo nguyên tắc bổ sung khi operon mở.', descEn: 'Binds the promoter and slides along DNA synthesising mRNA when the operon is on.' },
  { id: 'lactose', nameVi: 'Lactose – allolactose', nameEn: 'Lactose and allolactose', ipa: '/ˈlæktəʊs/', color: '#f59e0b', stages: [2], descVi: 'Lactose trong môi trường chuyển thành allolactose – chất cảm ứng gắn protein ức chế, mở operon để vi khuẩn dùng lactose làm nguồn năng lượng.', descEn: 'Lactose is converted to allolactose, the inducer that inactivates the repressor and switches the operon on.' },
  { id: 'mrna', nameVi: 'mRNA chung lacZ/Y/A', nameEn: 'Shared lac mRNA', ipa: '/em ɑːr en ˈeɪ/', color: '#0d9488', stages: [2, 3], descVi: 'Ba gene cấu trúc được phiên mã thành một phân tử mRNA chung, sau đó dịch mã tạo các enzyme hấp thụ và phân giải lactose.', descEn: 'The three structural genes are transcribed into one shared mRNA, then translated into lactose enzymes.' },
  { id: 'enzyme', nameVi: 'β-galactosidase', nameEn: 'Beta-galactosidase', ipa: '/ˈbiːtə ɡəˈlæktəʊsaɪdeɪz/', color: '#0f766e', stages: [3], descVi: 'Enzyme do lacZ mã hoá; khe hoạt động giữ lactose và cắt thành glucose + galactose để vi khuẩn lấy năng lượng.', descEn: 'Coded by lacZ; its active-site cleft holds lactose and splits it into glucose and galactose.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  // Protein ức chế: GĐ1 tự do gần lacI → GĐ2 bám operator (đầu bám DNA chạm
  // rãnh lớn) → GĐ3 allolactose vào túi, rời operator → GĐ4 trôi xa.
  const repX = kf(t, [-3.85, -1.68, -2.95, -3.45]);
  const repY = kf(t, [1.25, 0.32, 1.55, 1.8]);
  const repRot = kf(t, [0.15, 0, -0.35, -0.5]);
  // RNA polymerase: chờ ở promoter (GĐ2) → trượt phiên mã (GĐ3) → cuối lacA (GĐ4)
  const polX = kf(t, [-2.75, -2.75, 0.45, 2.75]);
  const mrnaLen = kf(t, [0.001, 0.001, 0.62, 1]);
  const enzS = kf(t, [0.001, 0.001, 0.001, 1]);
  const split = kf(t, [0, 0, 0, 1]);
  return (
    <group>
      <OperonDna />
      {/* thẻ vùng gene: chỉ ở giai đoạn cấu trúc */}
      {stage === 0 && (
        <>
          <Tag p={[-3.82, -1.5, 0.2]} tone="slate">lacI</Tag>
          <Tag p={[-2.75, -1.5, 0.2]} tone="emerald">P</Tag>
          <Tag p={[-1.68, -1.5, 0.2]} tone="rose">O</Tag>
          <Tag p={[-0.18, -1.5, 0.2]} tone="sky">lacZ</Tag>
          <Tag p={[1.52, -1.5, 0.2]} tone="sky">lacY</Tag>
          <Tag p={[2.92, -1.5, 0.2]} tone="sky">lacA</Tag>
          <Arrow a={[-3.1, -2.05, 0.2]} b={[3.55, -2.05, 0.2]} c="#64748b" r={0.03} />
          <Tag p={[0.25, -2.42, 0.2]} tone="slate">Chiều phiên mã 5′ → 3′</Tag>
        </>
      )}

      {/* Protein ức chế */}
      <Part id="repressor" position={[repX, repY, 0.25]} rotation={[0, 0, repRot]}>
        <RepressorReal inducer={stage >= 2} />
      </Part>

      {/* RNA polymerase ôm DNA, kênh hoạt động quanh mạch khuôn */}
      <Part id="polymerase">
        <RnaPolymeraseReal p={[polX, -0.72, 0.1]} />
      </Part>

      {/* Lactose tự do trong môi trường tới gắn túi protein ức chế */}
      {stage === 2 && (
        <Part id="lactose">
          <LactoseMol p={[3.35, 2.3, 0.4]} s={0.9} rotZ={0.3} />
          <LactoseMol p={[4.0, 1.55, 0.25]} s={0.75} rotZ={-0.5} />
          <LactoseMol p={[2.7, 1.7, 0.3]} s={0.7} rotZ={0.9} />
          <Flow path={[[3.1, 2.05, 0.45], [0.6, 2.5, 0.5], [-2.35, 2.1, 0.55]]} n={3} c="#fbbf24" r={0.05} speed={0.35} />
        </Part>
      )}

      {/* mRNA chung mọc sau polymerase */}
      {stage >= 2 && (
        <Part id="mrna">
          <MrnaGrow len={mrnaLen} />
        </Part>
      )}

      {/* β-galactosidase cắt lactose ở khe hoạt động */}
      {stage === 3 && (
        <Part id="enzyme" position={[2.55, 1.65, 0.35]} scale={enzS}>
          <BetaGalReal split={split} />
        </Part>
      )}

      {/* thẻ trạng thái từng giai đoạn */}
      {stage === 1 && <Tag p={[0.7, 1.35, 0.4]} tone="rose">Operon ĐÓNG – không phiên mã</Tag>}
      {stage === 2 && <Tag p={[1.15, 2.75, 0.3]} tone="emerald">Operon MỞ – phiên mã lacZ/Y/A</Tag>}
      {stage === 3 && <Tag p={[2.55, 0.35, 0.6]} tone="emerald">Lactose → glucose + galactose</Tag>}

      {/* nhãn: mỗi giai đoạn chỉ nhãn của chính nó, tối đa 3 nhãn hiện */}
      {stage === 0 && (
        <>
          <Label id="promoter" p={[-2.75, 0.65, 0.2]} anchor={[-2.75, -0.45, 0.2]} />
          <Label id="operator" p={[-1.68, 0.75, 0.2]} anchor={[-1.68, -0.45, 0.2]} />
          <Label id="structural" p={[2.2, 0.7, 0.2]} anchor={[1.9, -0.45, 0.2]} />
        </>
      )}
      {stage === 1 && (
        <>
          <Label id="repressor" p={[-1.68, 2.15, 0.4]} anchor={[repX, repY + 0.85, 0.4]} />
          <Label id="polymerase" p={[-3.55, 0.75, 0.4]} anchor={[polX - 0.45, -0.25, 0.4]} />
          <Label id="operator" p={[-0.55, -1.85, 0.2]} anchor={[-1.68, -0.85, 0.2]} />
        </>
      )}
      {stage === 2 && (
        <>
          <Label id="repressor" p={[-3.15, 2.95, 0.4]} anchor={[repX, repY + 0.85, 0.4]} />
          <Label id="lactose" p={[3.5, 3.05, 0.4]} anchor={[3.4, 2.45, 0.4]} />
          <Label id="mrna" p={[-0.35, 1.55, 0.6]} anchor={[0.15, 0.62, 0.6]} />
        </>
      )}
      {stage === 3 && (
        <>
          <Label id="enzyme" p={[2.55, 3.15, 0.5]} anchor={[2.55, 2.55, 0.5]} />
          <Label id="mrna" p={[-0.7, 1.6, 0.6]} anchor={[-0.1, 0.62, 0.6]} />
          <Label id="structural" p={[1.5, -1.85, 0.2]} anchor={[1.6, -0.85, 0.2]} />
        </>
      )}
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m03_operon_lac',
  titleVi: 'Operon lac ở E. coli',
  titleEn: 'The lac Operon in E. coli',
  source: 'SGK Sinh học 12 KNTT – Bài 3',
  parts,
  stages: [
    { titleVi: 'Cấu trúc operon lac', titleEn: 'Structure of the lac operon', descVi: 'Promoter (P) – operator (O) – ba gene cấu trúc lacZ, lacY, lacA; gene điều hoà lacI mã hoá protein ức chế.', descEn: 'Promoter, operator and structural genes lacZ, lacY, lacA; lacI codes for the repressor.' },
    { titleVi: 'Không có lactose – operon đóng', titleEn: 'No lactose – operon off', descVi: 'Protein ức chế bám operator, RNA polymerase không phiên mã được gene cấu trúc; vi khuẩn không lãng phí tạo enzyme.', descEn: 'The repressor blocks the operator, so the structural genes are not transcribed.' },
    { titleVi: 'Có lactose – operon mở', titleEn: 'Lactose present – operon on', descVi: 'Allolactose gắn protein ức chế làm nó rời operator; RNA polymerase trượt phiên mã lacZ, lacY, lacA tạo mRNA chung.', descEn: 'Allolactose inactivates the repressor; RNA polymerase transcribes lacZ, lacY and lacA.' },
    { titleVi: 'Enzyme phân giải lactose', titleEn: 'Enzymes break down lactose', descVi: 'mRNA được dịch mã tạo enzyme hấp thụ và phân giải lactose thành glucose + galactose để lấy năng lượng; hết lactose, operon đóng lại.', descEn: 'Enzymes take up and split lactose into glucose and galactose; when lactose runs out, the operon switches off.' },
  ],
  Scene,
  camera: [0, 0.35, 10.6],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  transitionSec: 4,
};
export default def;
