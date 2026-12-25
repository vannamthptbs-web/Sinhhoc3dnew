import React from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, Tube, Tag, Arrow, kf, lerp, clamp01, smootherstep, hien } from '../engine';
import { EnzymeReal, FreeNucleotide, InstancedBonds, InstancedNucleotides, type NucItem } from '../kits/c5-bai01';
import type { V3 } from '../kits/micro';

/**
 * Bài 1 Sinh 12 – DNA và cơ chế tái bản DNA.
 * - Xoắn kép B-DNA: hai khung đường–phosphate lệch góc ~129° nên có rãnh
 *   lớn (major groove) và rãnh nhỏ (minor groove) thật, base A–T/G–C bắt cặp
 *   bằng liên kết hydrogen ở giữa.
 * - Chạc tái bản mở dần: helicase tháo xoắn, primase tạo mồi RNA.
 * - Mạch dẫn đầu mọc liên tục 5′→3′ đuổi theo chạc; mạch chậm mọc ngược
 *   hướng mở chạc thành đoạn Okazaki (mồi ở đầu 5′ phía chạc, polymerase
 *   chạy ra xa chạc), ligase nối vết nick ở giai đoạn cuối.
 * Enzyme bề mặt phân tử gồ ghề có khe hoạt động; mỗi giai đoạn chỉ hiện
 * nhãn của chính giai đoạn đó.
 */
const parts: ModelDef['parts'] = [
  { id: 'dna_me', nameVi: 'DNA mẹ – hai mạch khuôn', nameEn: 'Parental DNA – template strands', ipa: '/pəˈrentl ˌdiː en ˈeɪ ˈtempleɪt strændz/', color: '#0284c7', descVi: 'Hai mạch polynucleotide ngược chiều xoắn kép; A bắt cặp T (2 liên kết hydrogen), G bắt cặp C (3 liên kết hydrogen). Mỗi mạch mẹ làm khuôn tổng hợp một mạch mới bổ sung.', descEn: 'Two antiparallel strands; A pairs with T and G with C. Each parental strand templates a new complementary strand.' },
  { id: 'ranh', nameVi: 'Rãnh lớn – rãnh nhỏ', nameEn: 'Major and minor grooves', ipa: '/ˈmeɪdʒə ənd ˈmaɪnə ˈɡruːvz/', color: '#0ea5e9', stages: [0], descVi: 'Hai khung đường–phosphate không đối diện thẳng hàng nên xoắn kép có một rãnh lớn và một rãnh nhỏ chạy dọc phân tử; protein điều hoà thường nhận diện trình tự base qua rãnh lớn.', descEn: 'The offset backbones create a wide major groove and a narrow minor groove along the double helix.' },
  { id: 'helicase', nameVi: 'Helicase tháo xoắn', nameEn: 'Helicase', ipa: '/ˈhelɪkeɪs/', color: '#ea580c', stages: [0, 1, 2], descVi: 'Enzyme phá liên kết hydrogen, tách hai mạch DNA tạo chạc tái bản hình chữ Y và trượt dọc phân tử DNA.', descEn: 'The enzyme that breaks hydrogen bonds and separates the two strands, forming the replication fork.' },
  { id: 'primase', nameVi: 'Primase – mồi RNA', nameEn: 'Primase – RNA primer', ipa: '/ˈpraɪmeɪs ˌɑː en ˈeɪ ˈpraɪmə/', color: '#db2777', stages: [0, 2], descVi: 'DNA polymerase không tự bắt đầu được; primase tổng hợp đoạn mồi RNA ngắn để polymerase bám vào và kéo dài tiếp bằng nucleotide DNA.', descEn: 'Primase makes a short RNA primer that DNA polymerase can extend.' },
  { id: 'polymerase', nameVi: 'DNA polymerase', nameEn: 'DNA polymerase', ipa: '/ˌdiː en ˈeɪ pəˈlɪməreɪs/', color: '#7c3aed', stages: [1, 2], descVi: 'Lắp nucleotide tự do vào mạch mới theo nguyên tắc bổ sung với mạch khuôn, luôn kéo dài mạch mới theo chiều 5′ → 3′.', descEn: 'Adds nucleotides complementary to the template, always extending the new strand 5′ to 3′.' },
  { id: 'mach_dan_dau', nameVi: 'Mạch dẫn đầu', nameEn: 'Leading strand', ipa: '/ˈliːdɪŋ strænd/', color: '#16a34a', stages: [1, 2, 3], descVi: 'Mạch mới được tổng hợp liên tục theo hướng mở của chạc tái bản, chỉ cần một đoạn mồi.', descEn: 'The new strand synthesised continuously towards the opening fork, needing only one primer.' },
  { id: 'mach_cham', nameVi: 'Mạch chậm – đoạn Okazaki', nameEn: 'Lagging strand – Okazaki fragments', ipa: '/ˈlæɡɪŋ strænd ˌəʊkəˈzɑːki ˈfræɡmənts/', color: '#db2777', stages: [2, 3], descVi: 'Mạch mới tổng hợp gián đoạn ngược hướng mở chạc thành các đoạn Okazaki ngắn, mỗi đoạn cần một mồi RNA riêng ở đầu 5′.', descEn: 'The new strand made discontinuously away from the fork as short Okazaki fragments, each with its own primer at its 5′ end.' },
  { id: 'ligase', nameVi: 'Ligase nối đoạn Okazaki', nameEn: 'DNA ligase', ipa: '/ˌdiː en ˈeɪ ˈlɪɡeɪs/', color: '#f59e0b', stages: [3], descVi: 'Sau khi mồi RNA được thay bằng nucleotide DNA, ligase nối các đoạn Okazaki thành mạch liên tục, hoàn thiện phân tử DNA con.', descEn: 'Ligase joins Okazaki fragments into a continuous strand, completing the daughter DNA molecule.' },
];

const BASE_SEQ = 'ATGCGTACGTTAGGCATCGATCGTACGATCGTAGCTAGGCAT';
const COMP: Record<string, string> = { A: 'T', T: 'A', G: 'C', C: 'G' };
const BASE_C: Record<string, string> = { A: '#38bdf8', T: '#f472b6', G: '#34d399', C: '#fbbf24' };
const N = 34;
const DX = 0.27;
const X0 = -4.45;
const R_HELIX = 0.52;
/** Lệch góc hai khung đường–phosphate: tạo rãnh nhỏ ~129° và rãnh lớn ~231° */
const GROOVE_OFF = 2.25;

const quatFromBasis = (radial: THREE.Vector3, tangent: THREE.Vector3): [number, number, number, number] => {
  const x = radial.clone().normalize();
  const y = tangent.clone().sub(x.clone().multiplyScalar(tangent.dot(x))).normalize();
  const z = new THREE.Vector3().crossVectors(x, y);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  return [q.x, q.y, q.z, q.w];
};
const slerpQ = (a: [number, number, number, number], b: [number, number, number, number], u: number): [number, number, number, number] => {
  const q = new THREE.Quaternion(...a).slerp(new THREE.Quaternion(...b), u);
  return [q.x, q.y, q.z, q.w];
};

/** Đoạn Okazaki thứ k kéo dài khi g đi từ k·0,85 tới k·0,85 + 0,48; phần còn lại là lúc polymerase sang đoạn kế */
const KY = 0.85, MOC = 0.48;

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const fork = kf(t, [-1.55, -0.15, 1.25, 2.6]);
  const xs = Array.from({ length: N }, (_, i) => X0 + i * DX);
  const sep = (x: number) => clamp01((fork - x) / 1.05);

  // Hai mạch khuôn: phải chạc còn xoắn kép có rãnh, trái chạc tách thành mạch đơn
  const template = (upper: boolean) => xs.map((x, i) => {
    const s = sep(x);
    const a = i * 0.6 + (upper ? 0 : GROOVE_OFF);
    const helixP: V3 = [x, Math.cos(a) * R_HELIX, Math.sin(a) * R_HELIX];
    const openP: V3 = [x, upper ? 1.18 : -1.18, 0.08];
    const p: V3 = [x, lerp(helixP[1], openP[1], s), lerp(helixP[2], openP[2], s)];
    const radialH = new THREE.Vector3(0, Math.cos(a), Math.sin(a));
    const tangentH = new THREE.Vector3(1, -Math.sin(a) * 0.31, Math.cos(a) * 0.31);
    const qH = quatFromBasis(radialH, tangentH);
    const qO = quatFromBasis(new THREE.Vector3(0, upper ? 1 : -1, 0), new THREE.Vector3(1, 0, 0));
    return { p, q: slerpQ(qH, qO, s), s };
  });
  const up = template(true);
  const lo = template(false);
  const nucOf = (pts: { p: V3; q: [number, number, number, number] }[], seq: string, scale = 1): NucItem[] =>
    pts.map((pt, i) => ({ p: pt.p, q: pt.q, c: BASE_C[seq[i % seq.length]], s: scale }));
  const compSeq = BASE_SEQ.split('').map(b => COMP[b]).join('');

  // Liên kết hydrogen chỉ còn ở phần xoắn kép chưa tách
  const bonds = xs.map((x, i) => {
    const a = i * 0.6;
    const tip = (ang: number): V3 => [x, Math.cos(ang) * 0.14, Math.sin(ang) * 0.14];
    return { a: tip(a), b: tip(a + GROOVE_OFF), o: 1 - sep(x) };
  }).filter(b => b.o > 0.04);

  // Mạch dẫn đầu (trên): mồi RNA ở đầu 5′ bên trái, mọc liên tục 5′→3′ đuổi theo chạc
  const leadTip = kf(t, [-3.75, -0.55, 0.85, 2.2]);
  // Mỗi nucleotide lớn dần đúng lúc đầu mọc đi qua, nên mạch dài ra đều chứ không nhảy từng nấc
  const tach = (x: number) => smootherstep((sep(x) - 0.4) / 0.25);
  const leadPts = xs.map(x => ({ p: [x, 0.74, 0.2] as V3, q: quatFromBasis(new THREE.Vector3(0, -1, 0), new THREE.Vector3(1, 0, 0)), s: Math.max(1e-4, clamp01((leadTip - x) / DX + 0.35) * tach(x)) }));
  const leadEnd = Math.max(X0 + 0.02, Math.min(leadTip, fork - 0.5));
  // đoạn mồi được thay bằng DNA ở cuối quá trình: màu chuyển dần
  const thay = hien(t, 2.35, 2.75), mauMoi = (c: string) => (thay <= 0 ? '#f9a8d4' : thay >= 1 ? c : `#${new THREE.Color('#f9a8d4').lerp(new THREE.Color(c), thay).getHexString()}`);

  // Mạch chậm (dưới): mỗi đoạn Okazaki mồi ở đầu 5′ phía chạc (bên phải đoạn),
  // polymerase chạy ra xa chạc (sang trái) nên đoạn dài dần về phía trái.
  const fragGrow = kf(t, [0, 0, 2.18, 3.08]);
  const FR = [0, 1, 2, 3].map(k => {
    const xRight = -1.15 + k * 1.28, grow = clamp01((fragGrow - k * KY) / MOC), len = 0.18 + grow * 0.92, tipX = xRight - len;
    const pts = xs.filter(x => x <= xRight && x > xRight - 1.1).map(x => ({ p: [x, -0.74, 0.2] as V3, q: quatFromBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-1, 0, 0)), s: Math.max(1e-4, clamp01((x - tipX) / DX + 0.35) * clamp01(grow * 12) * tach(x)) }));
    return { k, xRight, grow, pts, tipX, phai: Math.min(xRight, fork - 0.5) };
  });
  // Polymerase mạch chậm: kéo dài xong một đoạn thì rời khuôn, vòng về phía chạc và bám vào mồi kế tiếp
  const kA = Math.min(3, Math.max(0, Math.floor(fragGrow / KY))), doan = FR[kA], ke = FR[Math.min(3, kA + 1)];
  const sang = kA < 3 ? smootherstep((fragGrow - kA * KY - MOC) / (KY - MOC)) : 0, xChay = doan.tipX - 0.1, xKe = ke.xRight - 0.28;
  const polX = lerp(xChay, xKe, sang), vong = Math.sin(Math.PI * sang);
  const wLead = hien(t, 0.02, 0.32), wLag = hien(t, 1.0, 1.2) * (1 - hien(t, 2.12, 2.42));
  const wPri0 = 1 - hien(t, 0.06, 0.4), wPri2 = hien(t, 1.0, 1.2) * (1 - hien(t, 2.06, 2.36)), wLig = hien(t, 2.35, 2.78);

  const tubePts = (pts: { p: V3 }[]): V3[] => pts.map(pt => pt.p);

  const machDau = (
    <group>
        {leadEnd - X0 > 0.1 && <Tube pts={[[X0, 0.74, 0.2], [(X0 + leadEnd) / 2, 0.74, 0.2], [leadEnd, 0.74, 0.2]]} r={0.034} c="#15803d" seg={90} />}
        <InstancedNucleotides items={leadPts.map((pt, j) => ({ p: pt.p, q: pt.q, s: pt.s, c: j < 3 ? mauMoi(BASE_C[compSeq[j % compSeq.length]]) : BASE_C[compSeq[j % compSeq.length]] }))} />
    </group>
  );

  return (
    <group>
      <Part id="dna_me">
        <Tube pts={tubePts(up)} r={0.032} c="#0369a1" seg={150} />
        <Tube pts={tubePts(lo)} r={0.032} c="#075985" seg={150} />
        <InstancedNucleotides items={[...nucOf(up, BASE_SEQ), ...nucOf(lo, compSeq)]} />
        <InstancedBonds items={bonds} />
      </Part>

      {/* Chú thích rãnh chỉ ở GĐ1, neo vào phần xoắn kép bên phải chạc */}
      <Part id="ranh">
        <Tag show={stage === 0} p={[3.35, 1.55, 0.3]} tone="sky">Rãnh lớn</Tag>
        <Tag show={stage === 0} p={[3.35, -1.6, 0.3]} tone="sky">Rãnh nhỏ</Tag>
        <Tag show={stage === 0} p={[3.35, 0.95, 0.3]} tone="slate">A–T · G–C</Tag>
      </Part>
      <Tag show={stage <= 1} p={[-3.9, 1.72, 0.2]} tone="sky">Mạch khuôn 3′ → 5′</Tag>
      <Tag show={stage <= 1} p={[-3.9, -1.78, 0.2]} tone="sky">Mạch khuôn 5′ → 3′</Tag>

      {/* Helicase vòng quanh DNA tại chạc */}
      <Part id="helicase" position={[fork + 0.15, 0, 0.05]}>
        <EnzymeReal kind="helicase" s={0.92} />
      </Part>

      {/* Primase + mồi RNA mạch dẫn đầu: tổng hợp mồi xong thì rời ra */}
      {t < 1.0 && <Part id="primase" position={[-3.3 - 0.5 * (1 - wPri0), 0.5 - 0.7 * (1 - wPri0), 0.5 + 0.5 * (1 - wPri0)]} scale={Math.max(1e-4, wPri0)} visible={wPri0 > 0.004}>
        <EnzymeReal kind="primase" s={0.9} />
      </Part>}
      {t >= 1.0 && <Part id="primase" position={[fork - 0.75, -0.72 - 0.9 * (1 - wPri2), 0.5 + 0.3 * (1 - wPri2)]} scale={Math.max(1e-4, wPri2)} visible={wPri2 > 0.004}><EnzymeReal kind="primase" s={0.8} /></Part>}
      <Tag show={stage <= 2} p={[-3.85, 0.05, 0.35]} tone="rose">Mồi RNA</Tag>

      {/* Mạch dẫn đầu liên tục */}
      {/* ở giai đoạn đầu mới có đoạn mồi, chưa tính là mạch dẫn đầu */}
      {t < 0.001 ? machDau : <Part id="mach_dan_dau">{machDau}</Part>}
      <Arrow a={[-3.4, 0.42, 0.35]} b={[Math.min(leadTip, 1.9), 0.42, 0.35]} c="#16a34a" r={0.03} />
      <Tag show={stage >= 1 && stage <= 2} p={[-1.15, 0.18, 0.35]} tone="emerald">Mạch dẫn đầu 5′ → 3′</Tag>

      {/* Polymerase mạch dẫn đầu ôm đầu mọc, nucleotide tự do vào khe */}
      <Part id="polymerase" position={[leadTip + 0.1 - 0.5 * (1 - wLead), 0.82 + 1.5 * (1 - wLead), 0.3 + 0.5 * (1 - wLead)]} scale={Math.max(1e-4, wLead)} visible={wLead > 0.004}>
        <EnzymeReal kind="polymerase" s={0.95} />
        <FreeNucleotide p={[0.55, 0.62, 0.35]} rot={[0.4, 0.3, -0.7]} c="#34d399" s={1.15} />
        <FreeNucleotide p={[0.95, 1.05, 0.15]} rot={[-0.3, 0.8, 0.4]} c="#38bdf8" s={1.15} />
      </Part>

      {/* Đoạn Okazaki: mồi hồng ở đầu 5′ (phải), thân đoạn mọc về trái */}
      <Part id="mach_cham">
        {FR.map(f => (
          <group key={f.k} visible={f.grow > 0.004 && f.phai - f.tipX > 0.06}>
            <Tube pts={[[Math.min(f.tipX, f.phai - 0.05), -0.74, 0.2], [(Math.min(f.tipX, f.phai - 0.05) + f.phai) / 2, -0.74, 0.2], [f.phai, -0.74, 0.2]]} r={0.05} c={f.k % 2 ? '#ec4899' : '#be185d'} seg={40} />
            <InstancedNucleotides items={f.pts.map((pt, j) => { const c = BASE_C[BASE_SEQ[xs.indexOf(pt.p[0]) % BASE_SEQ.length]]; return { p: pt.p, q: pt.q, s: pt.s, c: j >= f.pts.length - 2 ? mauMoi(c) : c }; })} />
          </group>
        ))}
      </Part>
      {t >= 1 && t <= 3 && (
        <Part id="polymerase" position={[polX, -0.82 - 0.55 * vong - 1.3 * (1 - wLag), 0.3 + 0.5 * vong + 0.4 * (1 - wLag)]} scale={Math.max(1e-4, wLag)} visible={wLag > 0.004}>
          <EnzymeReal kind="polymerase" s={0.9} flip />
          <FreeNucleotide p={[-0.55, -0.62, 0.35]} rot={[0.4, -0.3, 0.7]} c="#fbbf24" s={1.15} />
        </Part>
      )}
      {t > 2.55 && <Arrow a={[0.9, -0.42, 0.35]} b={[lerp(0.6, -2.6, hien(t, 2.55, 2.95)), -0.42, 0.35]} c="#db2777" r={0.03} />}
      <Tag show={stage === 2} p={[-0.85, -0.12, 0.35]} tone="rose">Đoạn Okazaki mọc ngược hướng mở chạc</Tag>

      {/* Ligase kẹp vết nick giữa hai đoạn ở giai đoạn cuối */}
      <Part id="ligase" position={[-0.15, -0.78 - 1.2 * (1 - wLig), 0.45 + 0.4 * (1 - wLig)]} scale={Math.max(1e-4, wLig)} visible={wLig > 0.004}>
        <EnzymeReal kind="ligase" s={0.95} />
      </Part>
      <Tag show={stage === 3} p={[-1.7, 2.05, 0.2]} tone="emerald">2 DNA con: 1 mạch cũ + 1 mạch mới</Tag>
      <Tag show={stage === 3} p={[0.6, -2.05, 0.3]} tone="amber">Ligase nối vết nick</Tag>

      <Label id="dna_me" p={[3.5, 2.3, 0]} anchor={[3.55, 0.5, 0.2]} />
      <Label id="ranh" p={[2.15, 2.3, 0.2]} anchor={[2.6, 0.45, 0.35]} onlySelected />
      <Label id="helicase" p={[fork + 0.2, 2.45, 0.3]} anchor={[fork + 0.15, 0.75, 0.3]} />
      <Label id="primase" p={stage === 0 ? [-2.6, -0.45, 0.4] : [0.9, -2.35, 0.4]} anchor={stage === 0 ? [-3.2, 0.35, 0.7] : [fork - 0.75, -0.95, 0.6]} onlySelected />
      <Label id="polymerase" p={[leadTip - 1.15, 2.3, 0.35]} anchor={[leadTip + 0.05, 1.15, 0.35]} />
      <Label id="mach_dan_dau" p={[-2.3, 1.95, 0.25]} anchor={[-2.4, 0.8, 0.25]} onlySelected />
      <Label id="mach_cham" p={[-2.6, -2.5, 0.3]} anchor={[-2.75, -0.82, 0.3]} />
      <Label id="ligase" p={[1.15, -2.55, 0.5]} anchor={[-0.1, -0.95, 0.5]} />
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
    { titleVi: 'Mạch chậm – đoạn Okazaki', titleEn: 'Lagging strand', descVi: 'Mạch còn lại phải tổng hợp ngược hướng mở chạc thành các đoạn Okazaki ngắn, mỗi đoạn cần một mồi RNA riêng ở đầu 5′.', descEn: 'The other strand is made away from the fork as short Okazaki fragments, each starting with its own primer at its 5′ end.' },
    { titleVi: 'Nối đoạn, hoàn thiện DNA con', titleEn: 'Joining fragments', descVi: 'Ligase nối các đoạn Okazaki thành mạch liên tục. Kết quả là hai phân tử DNA con, mỗi phân tử gồm một mạch cũ và một mạch mới – nguyên tắc bán bảo toàn.', descEn: 'Ligase joins the fragments; each daughter DNA keeps one old strand and one new strand – semi-conservative replication.' },
  ],
  Scene,
  camera: [0, 0.25, 10.6],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  transitionSec: 4,
};
export default def;
