import React from 'react';
import { ModelDef, Part, Label, Ball, Tube, Flow, Tag, Arrow, Bob, kf, lerp, clamp01 } from '../engine';
import { OrgBall, V3 } from './b11_shared';

/**
 * Bài 1 Sinh 12 – Tái bản DNA tại chạc tái bản: helicase tháo xoắn mở chạc
 * liên tục, mạch dẫn đầu mọc liên tục, mạch chậm thành đoạn Okazaki được
 * ligase nối lại. Cùng một phân tử DNA biến đổi thật theo timeline.
 */
const parts: ModelDef['parts'] = [
  { id: 'dna_me', nameVi: 'DNA mẹ – hai mạch khuôn', nameEn: 'Parental DNA – template strands', ipa: '/ˈpeərəntl ˌdiː en ˈeɪ/', color: '#0284c7', descVi: 'Hai mạch polynucleotide ngược chiều xoắn kép; A bắt cặp T (2 liên kết hydrogen), G bắt cặp C (3 liên kết hydrogen). Mỗi mạch mẹ làm khuôn tổng hợp một mạch mới bổ sung.', descEn: 'Two antiparallel strands; A pairs with T and G with C. Each parental strand templates a new complementary strand.' },
  { id: 'helicase', nameVi: 'Helicase tháo xoắn', nameEn: 'Helicase', ipa: '/ˈhelɪkeɪs/', color: '#ea580c', descVi: 'Enzyme phá liên kết hydrogen, tách hai mạch DNA tạo chạc tái bản hình chữ Y và trượt dọc phân tử DNA.', descEn: 'The enzyme that breaks hydrogen bonds and separates the two strands, forming the replication fork.' },
  { id: 'polymerase', nameVi: 'DNA polymerase', nameEn: 'DNA polymerase', ipa: '/ˌdiː en ˈeɪ pəˈlɪməreɪs/', color: '#7c3aed', descVi: 'Lắp nucleotide tự do vào mạch mới theo nguyên tắc bổ sung với mạch khuôn, luôn kéo dài mạch mới theo chiều 5′ → 3′; cần đoạn mồi RNA do primase tạo ra để bắt đầu.', descEn: 'Adds nucleotides complementary to the template, always extending the new strand 5′ to 3′, starting from an RNA primer.' },
  { id: 'mach_dan_dau', nameVi: 'Mạch dẫn đầu', nameEn: 'Leading strand', ipa: '/ˈliːdɪŋ strænd/', color: '#16a34a', descVi: 'Mạch mới được tổng hợp liên tục theo hướng mở của chạc tái bản, chỉ cần một đoạn mồi.', descEn: 'The new strand synthesised continuously towards the opening fork, needing only one primer.' },
  { id: 'mach_cham', nameVi: 'Mạch chậm – đoạn Okazaki', nameEn: 'Lagging strand – Okazaki fragments', ipa: '/ˈlæɡɪŋ strænd/', color: '#db2777', descVi: 'Mạch mới tổng hợp gián đoạn ngược hướng mở chạc thành các đoạn Okazaki ngắn, mỗi đoạn cần một mồi RNA riêng.', descEn: 'The new strand made discontinuously away from the fork as short Okazaki fragments, each with its own primer.' },
  { id: 'ligase', nameVi: 'Ligase nối đoạn Okazaki', nameEn: 'DNA ligase', ipa: '/ˈlɪɡeɪs/', color: '#f59e0b', stages: [2, 3], descVi: 'Sau khi mồi RNA được thay bằng nucleotide DNA, ligase nối các đoạn Okazaki thành mạch liên tục, hoàn thiện phân tử DNA con.', descEn: 'Ligase joins Okazaki fragments into a continuous strand, completing the daughter DNA molecule.' },
];

const BASE_C = ['#38bdf8', '#f472b6', '#34d399', '#fbbf24'];
const N = 26;

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const fork = kf(t, [-1.7, -0.3, 1.1, 2.35]);
  const xs = Array.from({ length: N }, (_, i) => -4.05 + i * 0.325);
  // Mức tách mạch: 1 ở phía trái chạc (đã tách), 0 ở phía phải (còn xoắn kép)
  const sep = (x: number) => clamp01((fork - x) / 1.15);
  const upper: V3[] = xs.map((x, i) => {
    const s = sep(x); const a = i * 0.62;
    return [x, lerp(Math.sin(a) * 0.42, 1.12, s), lerp(Math.cos(a) * 0.42, 0.05, s)];
  });
  const lower: V3[] = xs.map((x, i) => {
    const s = sep(x); const a = i * 0.62;
    return [x, lerp(-Math.sin(a) * 0.42, -1.12, s), lerp(-Math.cos(a) * 0.42, 0.05, s)];
  });
  // Mạch dẫn đầu: mọc liên tục dưới mạch khuôn trên, đầu mọc đuổi theo chạc
  const leadTip = kf(t, [-3.4, -1.15, 0.45, 1.95]);
  const lead: V3[] = xs.filter(x => x < leadTip).map(x => [x, 0.68 + Math.sin(x * 2.1) * 0.05, 0.22]);
  // Đoạn Okazaki trên mạch khuôn dưới: xuất hiện dần từ trái sang
  const fragN = kf(t, [0, 1.6, 3.2, 4]);
  return (
    <group>
      <Part id="dna_me">
        <Tube pts={upper} r={0.085} c="#0284c7" seg={120} />
        <Tube pts={lower} r={0.085} c="#0369a1" seg={120} />
        {xs.map((x, i) => {
          const s = sep(x);
          return (
            <group key={i}>
              <Ball p={[x, lerp(upper[i][1] * 0.55, 0.86, s), lerp(upper[i][2] * 0.55, 0.14, s)]} r={0.115} c={BASE_C[i % 4]} s={[1, 1.25, 0.8]} />
              <Ball p={[x, lerp(lower[i][1] * 0.55, -0.86, s), lerp(lower[i][2] * 0.55, 0.14, s)]} r={0.115} c={BASE_C[(i + 2) % 4]} s={[1, 1.25, 0.8]} />
              {s < 0.45 && <Tube pts={[[x, upper[i][1] * 0.5, upper[i][2] * 0.5], [x, 0, 0], [x, lower[i][1] * 0.5, lower[i][2] * 0.5]]} r={0.028} c="#bae6fd" seg={12} />}
            </group>
          );
        })}
      </Part>
      <Tag p={[3.55, 1.05, 0.3]} tone="sky">DNA mẹ xoắn kép</Tag>
      <Tag p={[-3.75, 1.62, 0.2]} tone="sky">Mạch khuôn 3′ → 5′</Tag>
      <Tag p={[-3.75, -1.68, 0.2]} tone="sky">Mạch khuôn 5′ → 3′</Tag>

      {/* Helicase tại chạc */}
      <Part id="helicase" position={[fork, 0, 0.25]}>
        <OrgBall r={0.46} c="#f97316" s={[0.95, 1.3, 0.95]} amp={0.05} />
        <OrgBall p={[0.3, 0.42, 0.18]} r={0.24} c="#fdba74" amp={0.04} />
        <OrgBall p={[0.3, -0.42, 0.18]} r={0.24} c="#ea580c" amp={0.04} />
      </Part>

      {/* Mạch dẫn đầu + polymerase ở đầu mọc */}
      <Part id="mach_dan_dau">
        {lead.length > 1 && <Tube pts={lead} r={0.075} c="#16a34a" seg={80} />}
        {lead.filter((_, i) => i % 2 === 0).map((p, i) => <Ball key={i} p={[p[0], p[1] - 0.17, p[2]]} r={0.1} c={BASE_C[(i + 1) % 4]} s={[1, 1.2, 0.8]} />)}
        <Tube pts={[[-3.95, 0.68, 0.22], [-3.55, 0.72, 0.22]]} r={0.09} c="#f472b6" seg={16} />
      </Part>
      <Tag p={[-3.72, 0.28, 0.3]} tone="rose">Mồi RNA</Tag>
      <Part id="polymerase" position={[leadTip + 0.12, 0.72, 0.35]}>
        <OrgBall r={0.34} c="#8b5cf6" s={[1.15, 0.95, 0.95]} amp={0.05} />
        <Ball p={[0.18, 0.24, 0.2]} r={0.13} c="#c4b5fd" />
      </Part>
      <Flow path={[[leadTip + 0.85, 1.55, 0.4], [leadTip + 0.45, 1.1, 0.4], [leadTip + 0.15, 0.8, 0.38]]} n={3} c="#4ade80" r={0.055} speed={0.5} />

      {/* Đoạn Okazaki + polymerase mạch chậm */}
      <Part id="mach_cham">
        {[0, 1, 2, 3].map(k => {
          const grow = clamp01(fragN - k);
          const x0 = -3.75 + k * 1.55;
          const pts: V3[] = Array.from({ length: 6 }, (_, i) => [x0 + (i / 5) * 1.15 * Math.max(grow, 0.001), -0.68 + Math.sin(i * 1.4 + k) * 0.045, 0.22]);
          return (
            <group key={k}>
              {grow > 0.02 && <Tube pts={pts} r={0.075} c={k % 2 ? '#ec4899' : '#db2777'} seg={40} />}
              {grow > 0.02 && <Tube pts={[[x0 - 0.32, -0.68, 0.22], [x0 - 0.02, -0.66, 0.22]]} r={0.085} c="#f9a8d4" seg={12} />}
            </group>
          );
        })}
      </Part>
      <Part id="polymerase" position={[kf(t, [-3.9, -2.35, -0.75, 0.95]), -0.72, 0.38]}>
        <OrgBall r={0.3} c="#a78bfa" s={[1.15, 0.95, 0.95]} amp={0.05} />
        <Ball p={[-0.16, -0.22, 0.18]} r={0.11} c="#ddd6fe" />
      </Part>
      <Arrow a={[1.9, -1.62, 0.3]} b={[-1.4, -1.62, 0.3]} c="#db2777" r={0.032} />
      <Tag show={stage >= 1} p={[0.25, -2.0, 0.3]} tone="rose">Mạch chậm mọc ngược hướng mở chạc</Tag>

      {/* Ligase nối các đoạn ở giai đoạn cuối */}
      <Part id="ligase" position={[kf(t, [-4.6, -4.6, -2.15, -0.55]), -0.68, 0.55]} scale={Math.max(0.001, kf(t, [0.001, 0.001, 1, 1]))}>
        <OrgBall r={0.3} c="#f59e0b" s={[0.9, 1.15, 0.9]} amp={0.05} />
        <Ball p={[0, 0.34, 0.14]} r={0.13} c="#fde68a" />
      </Part>
      <Bob amp={0.06} speed={1.2}>
        <Ball p={[3.3, -1.7, 0.2]} r={0.14} c="#4ade80" />
        <Ball p={[2.85, -1.95, 0.3]} r={0.12} c="#f472b6" />
        <Ball p={[3.7, -2.05, 0.1]} r={0.12} c="#38bdf8" />
      </Bob>
      <Tag show={stage === 3} p={[-1.9, 2.15, 0.2]} tone="emerald">2 DNA con: 1 mạch cũ + 1 mạch mới</Tag>

      <Label id="dna_me" p={[3.35, 2.35, 0]} anchor={[3.5, 0.55, 0.2]} />
      <Label id="helicase" p={[fork + 0.15, 2.5, 0.3]} anchor={[fork, 0.55, 0.3]} />
      <Label id="polymerase" p={[leadTip - 0.9, 2.35, 0.35]} anchor={[leadTip + 0.05, 1.0, 0.35]} />
      <Label id="mach_dan_dau" p={[-2.2, 1.95, 0.25]} anchor={[-2.35, 0.78, 0.25]} onlySelected />
      <Label id="mach_cham" p={[-2.5, -2.55, 0.3]} anchor={[-2.7, -0.8, 0.3]} />
      <Label id="ligase" p={[0.9, -2.6, 0.5]} anchor={[-0.55, -0.85, 0.55]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m01_dna_replication',
  titleVi: 'Tái bản DNA – chạc tái bản',
  titleEn: 'DNA Replication – The Replication Fork',
  source: 'SGK Sinh học 12 KNTT – Bài 1',
  parts,
  stages: [
    { titleVi: 'Tháo xoắn, tạo chạc', titleEn: 'Unwinding', descVi: 'Helicase phá liên kết hydrogen, tách hai mạch DNA tại điểm khởi đầu tạo chạc tái bản; primase tạo đoạn mồi RNA để DNA polymerase bắt đầu.', descEn: 'Helicase breaks hydrogen bonds and separates the strands at the origin; primase lays down an RNA primer.' },
    { titleVi: 'Mạch dẫn đầu mọc liên tục', titleEn: 'Leading strand', descVi: 'DNA polymerase lắp nucleotide bổ sung với mạch khuôn, kéo dài mạch dẫn đầu liên tục theo chiều 5′ → 3′ đuổi theo chạc đang mở.', descEn: 'DNA polymerase extends the leading strand continuously in the 5′ to 3′ direction, following the opening fork.' },
    { titleVi: 'Mạch chậm – đoạn Okazaki', titleEn: 'Lagging strand', descVi: 'Mạch còn lại phải tổng hợp ngược hướng mở chạc thành các đoạn Okazaki ngắn, mỗi đoạn cần một mồi RNA riêng.', descEn: 'The other strand is made away from the fork as short Okazaki fragments, each starting with its own primer.' },
    { titleVi: 'Nối đoạn, hoàn thiện DNA con', titleEn: 'Joining fragments', descVi: 'Ligase nối các đoạn Okazaki thành mạch liên tục. Kết quả là hai phân tử DNA con, mỗi phân tử gồm một mạch cũ và một mạch mới – nguyên tắc bán bảo toàn.', descEn: 'Ligase joins the fragments; each daughter DNA keeps one old strand and one new strand – semi-conservative replication.' },
  ],
  Scene,
  camera: [0, 0.25, 10.4],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  transitionSec: 4,
};
export default def;
