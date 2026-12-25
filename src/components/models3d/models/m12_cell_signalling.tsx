import React from 'react';
import { ModelDef, Part, Label, Tag, Damp, Bob, kf, hien } from '../engine';
import { NucleatedCell } from '../kits/nst2';
import { SynapseCut } from '../kits/thuc-hanh';
import { VesselOpen } from '../kits/cam-ung';
import { SeeThroughCell } from '../kits/te-bao-kinh';
import { CurveArrow } from '../kits/sinh-thai';
import { DnaAtoms } from '../kits/dna-that';
import { RnaPolymerasePdb } from '../kits/pdb';
import { MolReal } from '../kits/phan-tu-nho';
import { MolFlow } from '../kits/dong-phan-tu';
import { LipidBilayer } from '../kits/mang-that';
import { Prot, LigandAtoms } from '../kits/prot-that';
import { GapJunction, MrnaStrand } from '../kits/tin-hieu';

type V3 = [number, number, number];
const parts: ModelDef['parts'] = [
  { id: 'direct', nameVi: 'Truyền tin trực tiếp', nameEn: 'Direct contact (gap junction)', ipa: '/dəˈrekt ˈkɒntækt/', color: '#38bdf8', stages: [0], descVi: 'Tín hiệu truyền trực tiếp giữa các tế bào liền kề qua mối liên kết hở.', descEn: 'Signals pass directly between neighbouring cells through gap junctions.' },
  { id: 'paracrine', nameVi: 'Truyền tin cận tiết', nameEn: 'Paracrine signalling', ipa: '/ˈpærəkrɪn ˈsɪɡnəlɪŋ/', color: '#a78bfa', stages: [0], descVi: 'Tế bào tiết phân tử tín hiệu truyền cho các tế bào lân cận.', descEn: 'A cell releases signals that act on nearby cells.' },
  { id: 'endocrine', nameVi: 'Truyền tin nội tiết', nameEn: 'Endocrine signalling', ipa: '/ˈendəʊkraɪn ˈsɪɡnəlɪŋ/', color: '#ef4444', stages: [0], descVi: 'Hormone được tiết vào máu, truyền tới các tế bào đích ở xa.', descEn: 'Hormones are released into the blood and reach distant target cells.' },
  { id: 'synapse', nameVi: 'Truyền tin qua synapse', nameEn: 'Synaptic signalling', ipa: '/sɪˈnæptɪk ˈsɪɡnəlɪŋ/', color: '#f59e0b', stages: [0], descVi: 'Chất dẫn truyền xung thần kinh được truyền qua khe synapse giữa tế bào thần kinh và tế bào đích.', descEn: 'Neurotransmitters cross the synapse between a nerve cell and its target cell.' },
  { id: 'signal', nameVi: 'Phân tử tín hiệu', nameEn: 'Signal molecule', ipa: '/ˈsɪɡnəl ˈmɒlɪkjuːl/', color: '#facc15', stages: [1, 2, 3], descVi: 'Chủ yếu là tín hiệu hoá học: amino acid, peptide, protein, nucleotide, hormone, thậm chí khí NO.', descEn: 'Mostly chemical signals: amino acids, peptides, proteins, nucleotides, hormones, even NO gas.' },
  { id: 'receptor', nameVi: 'Thụ thể', nameEn: 'Receptor', ipa: '/rɪˈseptə/', color: '#22c55e', stages: [1, 2, 3], descVi: 'Protein xuyên màng (hoặc trong tế bào chất); liên kết với tín hiệu phù hợp như chìa khoá với ổ khoá rồi thay đổi cấu hình, chuyển sang trạng thái hoạt động.', descEn: 'A protein that binds a matching signal like a lock and key, then changes shape and becomes active.' },
  { id: 'relay', nameVi: 'Chuỗi protein truyền tin', nameEn: 'Relay molecules', ipa: '/ˈriːleɪ ˈmɒlɪkjuːlz/', color: '#38bdf8', stages: [2, 3], descVi: 'Thụ thể hoạt động lại hoạt hoá phân tử liền kề… cho tới phân tử đích cuối cùng – sự chuyển đổi tín hiệu trong tế bào.', descEn: 'The active receptor activates the next molecule, and so on, until the final target – signal transduction.' },
  { id: 'response', nameVi: 'Đáp ứng của tế bào', nameEn: 'Cellular response', ipa: '/ˈseljələ rɪˈspɒns/', color: '#b5657d', stages: [1, 2, 3], descVi: 'Đóng/mở gene (phiên mã, dịch mã), thay đổi chuyển hoá, hình dạng, vận động hoặc phân bào. Cùng một tín hiệu có thể gây đáp ứng khác nhau ở các tế bào khác nhau.', descEn: 'Turning genes on or off, changing metabolism, shape, movement or division; one signal can cause different responses.' },
  { id: 'membrane', nameVi: 'Màng tế bào đích', nameEn: 'Target cell membrane', ipa: '/ˈtɑːɡɪt sel ˈmembreɪn/', color: '#7dd3fc', stages: [1, 2, 3], descVi: 'Tế bào đích có thụ thể phù hợp mới tiếp nhận được tín hiệu.', descEn: 'Only a target cell with the right receptor can receive the signal.' },
];

/**
 * Bài 12. Ví dụ xuyên suốt lấy theo SGK: epinephrine (adrenaline) tác động lên tế bào gan, phân giải glycogen thành glucose.
 * Thụ thể, protein G và các enzyme trong chuỗi truyền tin dựng từ toạ độ nguyên tử thật; thụ thể đổi hình đúng theo hai cấu trúc
 * đã xác định (bất hoạt và hoạt động). Kích thước các protein cùng một tỉ lệ (đơn vị Å trong nhóm ZOOM).
 */
/** Adrenaline nằm trong hốc thụ thể (toạ độ thật, Å) */
const ADR: [number, number, number, 'C' | 'N' | 'O'][] = [[3.32, 8.94, -1.1, 'C'], [4.53, 9.47, -1.5, 'C'], [5.71, 8.85, -1.12, 'C'], [5.68, 7.7, -0.35, 'C'], [4.47, 7.16, 0.06, 'C'], [3.29, 7.78, -0.32, 'C'], [6.94, 9.32, -1.48, 'O'], [6.88, 7.15, -0.02, 'O'], [1.01, 8.71, -1.19, 'O'], [0.61, 12.83, -0.38, 'C'], [0.73, 11.56, -1.11, 'N'], [1.97, 10.88, -0.73, 'C'], [2.13, 9.56, -1.48, 'C']];
const GOLD = '#f2b632';
/** Mở hốc gắn tín hiệu: bỏ nguyên tử phía trước hốc */
const pocket = (x: number, y: number, z: number) => z > 1.5 && y > 1 && Math.abs(x - 3.2) < 11 + (y - 9) * 0.25;
const sm = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

/* Bước 2: vị trí các protein trong chuỗi (Å, gốc là tâm thụ thể) */
const G0: V3 = [-5.4, -43.8, 16.6], CYC: V3 = [104, -58, 14], KIN: V3 = [172, -118, 18], PHO: V3 = [262, -92, 6];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  // 1 → 2: cùng một mảng màng, lùi máy ra để thấy cả chuỗi
  const mol = Math.min(1, Math.max(0, t)) >= 0.5 && t < 2.5, z = sm(1, 2, t), K = 0.047 - 0.0245 * z, ox = -0.35 - 2.75 * z, oy = 0.25 + 1.25 * z;
  const bind = sm(0.5, 1, t), act = sm(1, 1.45, t), dock = sm(1.3, 1.75, t), casc = sm(1.55, 2, t);
  // từng protein của chuỗi lần lượt tới đứng vào chỗ, không hiện ra đột ngột
  const toiG = hien(t, 1, 1.3), toi = (a: number) => hien(t, a, a + 0.34), noi = hien(t, 1.02, 1.42);
  return (
    <group>
      {/* ============ Bốn cách truyền tin ============ */}
      <Damp exact s={w(0)}>
        <Part id="direct">
          <NucleatedCell p={[-3.93, 1.52, 0]} r={0.98} c="#e6b9a0" />
          <NucleatedCell p={[-1.93, 1.52, 0]} r={0.98} c="#e6b9a0" />
          <GapJunction p={[-2.93, 1.52, 0.15]} />
          <MolFlow kind="atp" path={[[-3.5, 1.35, 0.45], [-2.93, 1.45, 0.5], [-2.35, 1.6, 0.45]]} n={5} s={0.34} spread={0.05} />
          <MolFlow kind="glucose" path={[[-3.45, 1.75, 0.45], [-2.93, 1.7, 0.5], [-2.4, 1.4, 0.45]]} n={4} s={0.26} seed={4} spread={0.05} />
        </Part>
        <Part id="paracrine">
          <NucleatedCell p={[1.35, 1.5, 0]} r={0.86} c="#c3b0dc" />
          <NucleatedCell p={[3.35, 2.4, 0]} r={0.5} c="#e6c9a0" />
          <NucleatedCell p={[3.85, 1.35, 0]} r={0.52} c="#e6c9a0" />
          <NucleatedCell p={[2.85, 0.5, 0]} r={0.46} c="#e6c9a0" />
          <MolFlow kind="thyroxine" path={[[1.95, 1.7, 0.5], [2.4, 2.05, 0.6], [2.95, 2.25, 0.5]]} n={6} s={0.3} />
          <MolFlow kind="thyroxine" path={[[2.05, 1.5, 0.5], [2.65, 1.5, 0.6], [3.35, 1.35, 0.5]]} n={7} s={0.3} seed={3} />
          <MolFlow kind="thyroxine" path={[[1.95, 1.25, 0.5], [2.25, 0.95, 0.6], [2.55, 0.68, 0.5]]} n={5} s={0.3} seed={5} />
        </Part>
        <Part id="endocrine">
          <NucleatedCell p={[-4.15, -0.78, 0]} r={0.6} c="#e8a9a0" />
          <VesselOpen pts={[[-4.75, -2.1, 0], [-3.2, -1.92, 0], [-1.7, -2.12, 0], [-0.35, -1.95, 0]]} r={0.44} n={16} />
          <NucleatedCell p={[-1.0, -0.76, 0]} r={0.62} c="#a9c7a0" />
          <MolFlow kind="adrenaline" path={[[-4.0, -1.1, 0.4], [-3.85, -1.7, 0.42], [-3.0, -1.92, 0.42], [-1.9, -2.05, 0.42], [-1.25, -1.75, 0.42], [-1.02, -1.15, 0.45]]} n={16} s={0.42} speed={0.07} spread={0.07} />
        </Part>
        <Part id="synapse"><SynapseCut p={[2.75, -1.78, 0]} s={0.52} /></Part>
        <Tag show={stage === 0} p={[-2.93, 0.25, 0.4]} tone="slate">Qua mối nối hở, hai tế bào liền kề</Tag>
        <Tag show={stage === 0} p={[1.3, 0.36, 0.9]} tone="slate">Tới các tế bào lân cận</Tag>
        <Tag show={stage === 0} p={[-2.6, -2.82, 0.4]} tone="slate">Hormone theo máu tới tế bào đích ở xa</Tag>
        <Tag show={stage === 0} p={[2.75, -2.98, 0.4]} tone="slate">Chất dẫn truyền qua khe synapse</Tag>
        <Label id="direct" p={[-4.4, 2.95, 0.5]} anchor={[-2.93, 1.9, 0.4]} />
        <Label id="paracrine" p={[1.7, 2.95, 0.5]} anchor={[1.6, 1.95, 0.6]} />
        <Label id="endocrine" p={[-2.58, -0.98, 0.5]} anchor={[-2.6, -1.75, 0.45]} />
        <Label id="synapse" p={[4.4, -1.2, 0.5]} anchor={[2.95, -1.75, 0.4]} />
      </Damp>

      {/* ============ Tiếp nhận → truyền tín hiệu: cùng một mảng màng ============ */}
      <Damp exact s={mol ? 1 : 0}>
        <group position={[ox, oy, 0]} scale={K}>
          <Part id="membrane"><LipidBilayer s={1} w={196} d={32} p={[8, 0, -8]} chol={0.1} holes={[{ x: -8, z: 8, r: 19 }]} />{t > 1.002 && <group position={[150 * (1 - noi), 0, 0]}><LipidBilayer s={1} far w={232} d={32} p={[229, 0, -8]} chol={0.1} seed={9} /></group>}</Part>
          <Part id="receptor"><Prot id="b2ar" s={1} u={act} c="#3f9d78" near cut={pocket} cutKey="hoc" /></Part>
          <Part id="signal">
            <group position={[14 * (1 - bind), 34 * (1 - bind), 10 * (1 - bind)]}><LigandAtoms at={ADR} s={1} c={GOLD} fat={1.12} /></group>
            {[[-46, 48, 6], [-14, 53, 12], [44, 47, 4], [66, 55, 10], [-74, 50, 0]].map((q, i) => <group key={i} position={q as V3}><Bob amp={3} speed={0.8} phase={i * 1.7}><LigandAtoms at={ADR.map(a => [a[0] - 3.6, a[1] - 9.2, a[2] + 0.8, a[3]])} s={1} rot={[i, i * 2.1, i * 0.7]} c={GOLD} fat={1.12} /></Bob></group>)}
          </Part>
          <Part id="relay">
            <Prot id="gprotein" s={Math.max(1e-4, toiG)} p={[G0[0] + 8 * (1 - dock) - 14 * (1 - toiG), G0[1] - 26 * (1 - dock) - 46 * (1 - toiG), G0[2]]} c={{ alpha: '#d98c4a', beta: '#6f86c9', gamma: '#b06fae' }} hide={casc > 0.02 ? ['alpha'] : undefined} />
            {casc > 0.02 && <Prot id="gprotein" s={1} p={[G0[0] + (62 * casc), G0[1] - 4 * casc, G0[2] + 6 * casc]} c="#d98c4a" hide={['beta', 'gamma']} />}
            {t > 1.12 && <group>
              <Prot id="cyclase" s={Math.max(1e-4, toi(1.14))} p={[CYC[0] + 10 * (1 - toi(1.14)), CYC[1] - 60 * (1 - toi(1.14)), CYC[2]]} rot={[0, 0.3, 0]} hide={['C']} c={{ A: '#4f94c7', B: '#58a89a' }} />
              <Prot id="kinase" s={Math.max(1e-4, toi(1.26))} p={[KIN[0] + 20 * (1 - toi(1.26)), KIN[1] - 60 * (1 - toi(1.26)), KIN[2]]} rot={[0, 0.4, 0.3]} c="#c2637f" />
              <Prot id="phosphorylase" s={Math.max(1e-4, toi(1.38))} p={[PHO[0] + 50 * (1 - toi(1.38)), PHO[1] - 50 * (1 - toi(1.38)), PHO[2]]} rot={[0, -0.25, 0]} c={{ A0: '#8a77c2', A1: '#ad99da' }} />
            </group>}
          </Part>
          {casc > 0.5 && <group>
            <CurveArrow pts={[[36, -88, 30], [56, -98, 32], [78, -90, 32]]} c="#c98a1f" r={1.7 * hien(casc, 0.5, 0.9)} />
            <CurveArrow pts={[[112, -100, 34], [122, -112, 36], [136, -118, 36]]} c="#c98a1f" r={1.7 * hien(casc, 0.5, 0.9)} />
            <CurveArrow pts={[[196, -130, 36], [208, -132, 36], [222, -122, 36]]} c="#c98a1f" r={1.7 * hien(casc, 0.5, 0.9)} />
          </group>}
        </group>
        <Tag show={stage === 1} p={[-0.4, 3.1, 0.6]} tone="amber">Epinephrine (adrenaline) từ máu tới</Tag>
        <Tag show={stage === 1} p={[3.5, -1.5, 0.6]} tone="slate">Trong tế bào</Tag>
        <Tag show={stage === 1} p={[3.6, 2.75, 0.6]} tone="slate">Ngoài tế bào</Tag>
        <Tag show={stage === 1} p={[-0.2, -2.55, 0.6]} tone="emerald">Khớp nhau như chìa khoá với ổ khoá, thụ thể đổi hình dạng</Tag>
        <Tag show={stage === 2} p={[-3.1, -0.62, 0.8]} tone="slate">① Thụ thể hoạt động</Tag>
        <Tag show={stage === 2} p={[-0.95, -0.95, 0.8]} tone="slate">② Hoạt hoá phân tử liền kề</Tag>
        <Tag show={stage === 2} p={[1.0, -2.05, 0.8]} tone="slate">③ Tiếp tục hoạt hoá</Tag>
        <Tag show={stage === 2} p={[3.0, -1.95, 0.8]} tone="emerald">④ Phân tử đích</Tag>
        <Label id="signal" p={[-3.3, 2.55, 0.5]} anchor={[-0.18, 0.72, 0.2]} at={{ 2: { p: [-1.6, 2.85, 0.5], anchor: [-3.0, 1.75, 0.2] } }} />
        <Label id="receptor" p={[-3.4, -1.35, 0.5]} anchor={[-0.85, -0.45, 0.7]} at={{ 2: { p: [-4.4, 2.75, 0.5], anchor: [-3.45, 1.6, 0.35] } }} />
        <Label id="membrane" p={[3.6, 1.95, 0.5]} anchor={[2.6, 1.0, 0.35]} at={{ 2: { p: [2.6, 2.7, 0.5], anchor: [2.0, 1.9, 0.2] } }} />
        <Label id="relay" p={[0.4, 0.55, 0.9]} anchor={[-0.8, 0.0, 0.7]} />
      </Damp>

      {/* ============ Đáp ứng ============ */}
      <Damp exact s={w(3)}>
        <Part id="response">
          {/* nhân tế bào: mở gene */}
          <group position={[-2.35, 0.15, 0]}>
            <SeeThroughCell scale={[2.05, 2.0, 1.5]} c="#a99ad6" />
            <group rotation={[0, 0, -0.18]}><DnaAtoms rot={[0, 0, Math.PI / 2]} bp={30} unit={0.33} p={[0, 0.35, 0]} /></group>
            <group position={[0.25, 0.36, 0.05]} scale={0.42}><RnaPolymerasePdb p={[0, 0, 0]} /></group>
            <MrnaStrand pts={[[0.15, 0.1, 0.55], [0.0, -0.35, 0.8], [0.35, -0.75, 0.75], [0.0, -1.1, 0.7], [0.5, -1.45, 0.5]]} />
          </group>
          {/* tế bào gan: glycogen → glucose */}
          <group position={[2.45, 0.35, 0]}>
            <Prot id="glycogen" s={0.0285} p={[-0.55, 0.15, 0]} c="#dba24a" />
            <Prot id="phosphorylase" s={0.0165} p={[1.05, 0.55, 0.35]} rot={[0.1, -0.3, 0.35]} c={{ A0: '#8a77c2', A1: '#ad99da' }} />
            <Prot id="phosphorylase" s={0.0165} p={[-0.55, -1.25, 0.45]} rot={[0.2, 0.5, 1.4]} c={{ A0: '#8a77c2', A1: '#ad99da' }} />
            <MolFlow kind="glucose" path={[[0.55, 0.1, 0.8], [1.1, -0.45, 0.9], [1.7, -1.1, 0.8], [2.1, -1.75, 0.6]]} n={9} s={0.55} spread={0.14} />
            <MolFlow kind="glucose" path={[[-0.1, -0.9, 0.9], [0.4, -1.5, 1.0], [1.0, -2.05, 0.8]]} n={5} s={0.55} spread={0.12} seed={6} />
          </group>
        </Part>
        <Tag show={stage === 3} p={[-2.35, 2.55, 0.5]} tone="rose">Đóng, mở gene: phiên mã rồi dịch mã</Tag>
        <Tag show={stage === 3} p={[2.1, 2.55, 0.5]} tone="amber">Thay đổi chuyển hoá (tế bào gan)</Tag>
        <Tag show={stage === 3} p={[1.9, 1.62, 0.9]} tone="slate">Glycogen</Tag>
        <Tag show={stage === 3} p={[4.35, -0.85, 0.9]} tone="slate">Glucose</Tag>
        <Tag show={stage === 3} p={[-1.55, -2.3, 0.6]} tone="slate">mRNA đi ra tế bào chất</Tag>
        <Label id="response" p={[0.1, -2.75, 0.5]} anchor={[1.6, -0.5, 0.8]} />
      </Damp>
    </group>
  );
};

const def: ModelDef = {
  id: 'm12_cell_signalling',
  titleVi: 'Truyền tin tế bào',
  titleEn: 'Cell signalling',
  source: 'SGK Sinh học 10 KNTT – Bài 12, tr. 73–76',
  parts,
  stages: [
    { titleVi: 'Bốn cách truyền tin giữa các tế bào', titleEn: 'Four types of cell-to-cell signalling', descVi: 'Truyền tin trực tiếp, cận tiết, nội tiết và qua synapse (hình 12.1).', descEn: 'Direct contact, paracrine, endocrine and synaptic signalling.' },
    { titleVi: 'Tiếp nhận tín hiệu', titleEn: 'Reception', descVi: 'Phân tử tín hiệu liên kết vào protein thụ thể làm thụ thể thay đổi hình dạng.', descEn: 'A signal molecule binds to a receptor protein and changes its shape.' },
    { titleVi: 'Truyền tín hiệu', titleEn: 'Transduction', descVi: 'Chuỗi tương tác phân tử chuyển tiếp tín hiệu từ thụ thể tới các phân tử đích trong tế bào.', descEn: 'A chain of molecular interactions relays the signal from the receptor to target molecules.' },
    { titleVi: 'Đáp ứng', titleEn: 'Response', descVi: 'Tế bào phát tín hiệu điều khiển phiên mã, dịch mã hoặc điều hoà hoạt động của tế bào.', descEn: 'The cell controls transcription, translation or other activities.' },
  ],
  Scene,
  camera: [0, 0.1, 9.8],
  theme: 'daylight',
  autoRotate: false,
  timeline: true,
  sceneCuts: [0, 2], // tiếp nhận → truyền tín hiệu là quá trình liên tục trên cùng một mảng màng
  real: true,
  transitionSec: 4,
};
export default def;

