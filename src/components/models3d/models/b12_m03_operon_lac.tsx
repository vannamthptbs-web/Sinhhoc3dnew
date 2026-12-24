import React from 'react';
import { ModelDef, Part, Label, Tag, Arrow, Flow, kf } from '../engine';
import { OperonDna, LactoseMol, MrnaGrow, OPERON_Y, OPERATOR_X, PROMOTER_X } from '../kits/c5-bai03';
import { BetaGalPdb, RepressorBoundPdb, RepressorInducedPdb, RnaPolymerasePdb } from '../kits/pdb';

/**
 * Bài 3 Sinh 12 – Operon lac: DNA liền một mạch kiểu bai01 tô màu theo
 * vùng lacI/P/O/lacZ/lacY/lacA. Protein ức chế, RNA polymerase và
 * β-galactosidase là mặt Gauss từ toạ độ thật (quy tắc R6, mã ghi ở trang
 * Nguồn mô hình, không in lên hình). Mỗi giai đoạn một ý: cấu trúc →
 * đóng (không lactose) → mở (có lactose, phiên mã) → enzyme cắt lactose.
 * Nhãn/thẻ chỉ hiện ở giai đoạn của chính nó.
 */
const parts: ModelDef['parts'] = [
  { id: 'promoter', nameVi: 'Promoter (P)', nameEn: 'Promoter', ipa: '/prəˈməʊtə/', color: '#16a34a', stages: [0], descVi: 'Vị trí RNA polymerase bám vào để khởi đầu phiên mã các gene cấu trúc của operon.', descEn: 'Where RNA polymerase binds to start transcribing the structural genes.' },
  { id: 'operator', nameVi: 'Operator (O)', nameEn: 'Operator', ipa: '/ˈɒpəreɪtə/', color: '#dc2626', stages: [0, 1], descVi: 'Vị trí protein ức chế bám vào; khi operator bị chiếm, RNA polymerase không phiên mã được lacZ, lacY, lacA.', descEn: 'Where the repressor binds; when occupied, RNA polymerase cannot transcribe lacZ, lacY and lacA.' },
  { id: 'structural', nameVi: 'Gene cấu trúc lacZ – lacY – lacA', nameEn: 'Structural genes lacZ, lacY, lacA', ipa: '/ˈstrʌktʃərəl dʒiːnz ˌlæk ˈzed ˌlæk ˈwaɪ ˌlæk ˈeɪ/', color: '#0284c7', stages: [0, 2, 3], descVi: 'Ba gene mã hoá enzyme vận chuyển và phân giải lactose; lacZ mã hoá β-galactosidase cắt lactose thành glucose và galactose.', descEn: 'Code for lactose transport and breakdown enzymes; lacZ codes for beta-galactosidase.' },
  { id: 'repressor', nameVi: 'Protein ức chế (lacI)', nameEn: 'Repressor protein', ipa: '/rɪˈpresə ˈprəʊtiːn/', color: '#7c3aed', stages: [1, 2], descVi: 'Do gene điều hoà lacI mã hoá. Không có lactose: bám operator đóng operon. Có allolactose gắn vào: biến đổi cấu hình, rời operator.', descEn: 'Coded by lacI. Without lactose it blocks the operator; allolactose inactivates it and it leaves.' },
  { id: 'polymerase', nameVi: 'RNA polymerase', nameEn: 'RNA polymerase', ipa: '/ɑːr en ˈeɪ pəˈlɪməreɪz/', color: '#ea580c', stages: [1, 2, 3], descVi: 'Enzyme bám promoter, trượt dọc DNA tổng hợp mRNA theo nguyên tắc bổ sung khi operon mở.', descEn: 'Binds the promoter and slides along DNA synthesising mRNA when the operon is on.' },
  { id: 'lactose', nameVi: 'Lactose – allolactose', nameEn: 'Lactose and allolactose', ipa: '/ˈlæktəʊs ənd ˌæləʊˈlæktəʊs/', color: '#f59e0b', stages: [2], descVi: 'Lactose trong môi trường chuyển thành allolactose – chất cảm ứng gắn protein ức chế, mở operon để vi khuẩn dùng lactose làm nguồn năng lượng.', descEn: 'Lactose is converted to allolactose, the inducer that inactivates the repressor and switches the operon on.' },
  { id: 'mrna', nameVi: 'mRNA chung lacZ/Y/A', nameEn: 'Shared lac mRNA', ipa: '/ˈʃeəd ˈlæk ˌem ɑː en ˈeɪ/', color: '#0d9488', stages: [2, 3], descVi: 'Ba gene cấu trúc được phiên mã thành một phân tử mRNA chung, sau đó dịch mã tạo các enzyme hấp thụ và phân giải lactose.', descEn: 'The three structural genes are transcribed into one shared mRNA, then translated into lactose enzymes.' },
  { id: 'enzyme', nameVi: 'β-galactosidase', nameEn: 'Beta-galactosidase', ipa: '/ˈbiːtə ɡəˈlæktəʊsaɪdeɪz/', color: '#0f766e', stages: [3], descVi: 'Enzyme do lacZ mã hoá; khe hoạt động giữ lactose và cắt thành glucose + galactose để vi khuẩn lấy năng lượng.', descEn: 'Coded by lacZ; its active-site cleft holds lactose and splits it into glucose and galactose.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  // RNA polymerase: GĐ2 chờ ở promoter, cách xa protein ức chế ở operator
  // (không đè/xuyên nhau); GĐ3 trượt qua lacZ phiên mã; GĐ4 tới cuối lacA.
  const polX = kf(t, [PROMOTER_X - 0.85, PROMOTER_X - 0.85, 0.1, 2.75]);
  const mrnaLen = kf(t, [0.001, 0.001, 0.55, 1]);
  const split = kf(t, [0, 0, 0, 1]);
  return (
    <group>
      <OperonDna />

      {/* GĐ1 – Cấu trúc: chỉ DNA + thẻ vùng gene, chưa protein nào bám */}
      {stage === 0 && (
        <>
          <Tag p={[-3.82, -1.62, 0.2]} tone="slate">lacI</Tag>
          <Tag p={[PROMOTER_X, -1.62, 0.2]} tone="emerald">P</Tag>
          <Tag p={[OPERATOR_X, -1.62, 0.2]} tone="rose">O</Tag>
          <Tag p={[-0.44, -1.62, 0.2]} tone="sky">lacZ</Tag>
          <Tag p={[1.3, -1.62, 0.2]} tone="sky">lacY</Tag>
          <Tag p={[2.7, -1.62, 0.2]} tone="sky">lacA</Tag>
          <Arrow a={[-3.3, -2.18, 0.2]} b={[3.4, -2.18, 0.2]} c="#64748b" r={0.03} />
          <Tag p={[0.05, -2.55, 0.2]} tone="slate">Chiều phiên mã 5′ → 3′</Tag>
          <Label id="promoter" p={[PROMOTER_X, 0.55, 0.2]} anchor={[PROMOTER_X, OPERON_Y + 0.35, 0.2]} />
          <Label id="operator" p={[OPERATOR_X, 0.7, 0.2]} anchor={[OPERATOR_X, OPERON_Y + 0.35, 0.2]} />
          <Label id="structural" p={[2.0, 0.55, 0.2]} anchor={[1.8, OPERON_Y + 0.35, 0.2]} />
        </>
      )}

      {/* GĐ2 – Đóng: protein ức chế bám operator, polymerase bị chặn ở
          promoter, không mRNA, không lactose */}
      {stage === 1 && (
        <>
          <Part id="repressor">
            <RepressorBoundPdb p={[OPERATOR_X, OPERON_Y, 0]} />
          </Part>
          <Part id="polymerase">
            <group position={[polX, OPERON_Y + 0.12, 0.1]} scale={0.6}><RnaPolymerasePdb p={[0, 0, 0]} /></group>
          </Part>
          <Tag p={[0.9, 1.15, 0.4]} tone="rose">Operon ĐÓNG – không phiên mã</Tag>
          <Label id="repressor" p={[OPERATOR_X, 2.15, 0.4]} anchor={[OPERATOR_X, 0.95, 0.4]} />
          <Label id="polymerase" p={[polX - 0.35, 1.15, 0.4]} anchor={[polX - 0.4, 0.25, 0.4]} />
          <Label id="operator" p={[-0.7, -1.95, 0.2]} anchor={[OPERATOR_X, OPERON_Y - 0.4, 0.2]} />
        </>
      )}

      {/* GĐ3 – Mở: lactose tới, allolactose gắn protein ức chế (vàng trong
          túi) làm nó rời operator; polymerase trượt phiên mã, mRNA mọc */}
      {stage === 2 && (
        <>
          <Part id="repressor">
            <RepressorInducedPdb p={[-3.15, 1.85, 0.25]} rotZ={-0.3} />
          </Part>
          <Part id="polymerase">
            <group position={[polX, OPERON_Y + 0.12, 0.1]} scale={0.6}><RnaPolymerasePdb p={[0, 0, 0]} /></group>
          </Part>
          <Part id="lactose">
            <LactoseMol p={[3.35, 2.35, 0.4]} s={0.9} rotZ={0.3} />
            <LactoseMol p={[4.05, 1.6, 0.25]} s={0.75} rotZ={-0.5} />
            <LactoseMol p={[2.65, 1.75, 0.3]} s={0.7} rotZ={0.9} />
            <Flow path={[[3.1, 2.1, 0.45], [0.4, 2.65, 0.5], [-2.5, 2.35, 0.55]]} n={3} c="#fbbf24" r={0.05} speed={0.35} />
          </Part>
          <Part id="mrna">
            <MrnaGrow len={mrnaLen} />
          </Part>
          <Tag p={[1.15, 2.9, 0.3]} tone="emerald">Operon MỞ – phiên mã lacZ/Y/A</Tag>
          <Label id="repressor" p={[-3.15, 3.05, 0.4]} anchor={[-3.15, 2.35, 0.4]} />
          <Label id="lactose" p={[3.55, 3.1, 0.4]} anchor={[3.4, 2.5, 0.4]} />
          <Label id="mrna" p={[-0.55, 1.45, 0.6]} anchor={[-0.2, 0.68, 0.6]} />
        </>
      )}

      {/* GĐ4 – Enzyme: mRNA hoàn chỉnh, β-galactosidase cắt lactose */}
      {stage === 3 && (
        <>
          <Part id="polymerase">
            <group position={[polX, OPERON_Y + 0.12, 0.1]} scale={0.6}><RnaPolymerasePdb p={[0, 0, 0]} /></group>
          </Part>
          <Part id="mrna">
            <MrnaGrow len={mrnaLen} />
          </Part>
          <Part id="enzyme">
            <BetaGalPdb p={[2.45, 1.85, 0.35]} />
            <LactoseMol p={[2.45, 1.8, 1.15]} s={0.95} split={split} />
          </Part>
          <Tag p={[2.45, 0.55, 0.6]} tone="emerald">Lactose → glucose + galactose</Tag>
          <Label id="enzyme" p={[2.45, 3.15, 0.5]} anchor={[2.45, 2.6, 0.5]} />
          <Label id="mrna" p={[-0.85, 1.5, 0.6]} anchor={[-0.25, 0.68, 0.6]} />
          <Label id="structural" p={[1.35, -1.95, 0.2]} anchor={[1.5, OPERON_Y - 0.4, 0.2]} />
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
  khung: [-5.7, -2.6, 5.5, 2.9],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  transitionSec: 4,
};
export default def;
