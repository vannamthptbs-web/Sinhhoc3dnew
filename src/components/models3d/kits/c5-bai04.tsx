/**
 * Kit riêng b12_bai04 — Đột biến gene.
 * Ba hàng thẳng cột theo từng codon ở MỌI giai đoạn:
 * DNA xoắn kép kiểu bai01 (nucleotide instanced, rãnh lớn/nhỏ) →
 * mRNA có chữ codon → amino acid có tên viết tắt.
 * Hồng cầu đĩa lõm hai mặt mịn; hồng cầu liềm cong mềm liền một lưới.
 */
import React, { useMemo } from 'react';
import { VesselOpen } from './cam-ung';
import * as THREE from 'three';
import { Rod, Tag, Tube, albedoTexture, grainTexture } from '../engine';
import { InstancedBonds, InstancedNucleotides, type NucItem } from './c5-bai01';
import { ProteinBlob, type V3 } from './micro';
import { AminoAcid } from './phan-tu';

export type MutationVariant = 0 | 1 | 2; // 0 thường, 1 thay thế, 2 thêm cặp/dịch khung

const BASE_C: Record<string, string> = { A: '#38bdf8', T: '#f472b6', U: '#f472b6', G: '#34d399', C: '#fbbf24' };
const COMP: Record<string, string> = { A: 'T', T: 'A', G: 'C', C: 'G' };
const AA_C = ['#16a34a', '#0284c7', '#f59e0b', '#db2777', '#7c3aed', '#0d9488'];

interface RowData { dna: string[]; mrna: string[]; aa: string[]; hotCodonFrom: number; hotBase?: [number, number]; }
const ROWS: Record<MutationVariant, RowData> = {
  0: {
    dna: ['ATG', 'GAG', 'TCT', 'CCT', 'GCT', 'ACT'],
    mrna: ['AUG', 'GAG', 'UCU', 'CCU', 'GCU', 'ACU'],
    aa: ['Met', 'Glu', 'Ser', 'Pro', 'Ala', 'Thr'],
    hotCodonFrom: 99,
  },
  1: {
    dna: ['ATG', 'GTG', 'TCT', 'CCT', 'GCT', 'ACT'],
    mrna: ['AUG', 'GUG', 'UCU', 'CCU', 'GCU', 'ACU'],
    aa: ['Met', 'Val', 'Ser', 'Pro', 'Ala', 'Thr'],
    hotCodonFrom: 99, hotBase: [1, 1],
  },
  2: {
    // Chèn 1 cặp A–T sau codon 2: khung đọc trượt, mọi codon phía sau đổi.
    dna: ['ATG', 'GAG', 'ATC', 'TCC', 'TGC', 'TAC'],
    mrna: ['AUG', 'GAG', 'AUC', 'UCC', 'UGC', 'UAC'],
    aa: ['Met', 'Glu', 'Ile', 'Ser', 'Cys', 'Tyr'],
    hotCodonFrom: 2, hotBase: [2, 0],
  },
};

const colX = (k: number) => -3.6 + k * 1.44;
const baseX = (k: number, j: number) => colX(k) + (j - 1) * 0.42;

function quatFromBasis(radial: THREE.Vector3, tangent: THREE.Vector3): [number, number, number, number] {
  const x = radial.clone().normalize();
  const y = tangent.clone().sub(x.clone().multiplyScalar(tangent.dot(x))).normalize();
  const z = new THREE.Vector3().crossVectors(x, y);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  return [q.x, q.y, q.z, q.w];
}

/** Ba hàng DNA → mRNA → amino acid, thẳng hàng theo từng codon. */
export const MutationRows: React.FC<{ variant: MutationVariant }> = ({ variant }) => {
  const d = ROWS[variant];
  const dnaY = 2.42, mrnaY = 1.02, aaY = -0.42;
  const items: NucItem[] = [];
  const bonds: { a: V3; b: V3; o: number }[] = [];
  const backbone1: V3[] = [], backbone2: V3[] = [], mrnaPts: V3[] = [];
  d.dna.forEach((codon, k) => {
    codon.split('').forEach((b, j) => {
      const i = k * 3 + j, x = baseX(k, j);
      const hot = d.hotBase && d.hotBase[0] === k && d.hotBase[1] === j;
      const hotCodon = k >= d.hotCodonFrom;
      // Hai khung đường–phosphate lệch góc 129°: rãnh lớn / rãnh nhỏ như bai01
      [0, 2.25].forEach((phase, strand) => {
        const a = i * 0.62 + phase;
        const p: V3 = [x, dnaY + Math.cos(a) * 0.34, Math.sin(a) * 0.34];
        (strand === 0 ? backbone1 : backbone2).push(p);
        const base = strand === 0 ? b : COMP[b];
        items.push({
          p,
          q: quatFromBasis(new THREE.Vector3(0, Math.cos(a), Math.sin(a)), new THREE.Vector3(1, -Math.sin(a) * 0.3, Math.cos(a) * 0.3)),
          c: hot ? '#dc2626' : hotCodon ? '#fb923c' : BASE_C[base],
          s: hot ? 1.3 : 1.08,
        });
      });
      bonds.push({
        a: [x, dnaY + Math.cos(i * 0.62) * 0.13, Math.sin(i * 0.62) * 0.13],
        b: [x, dnaY + Math.cos(i * 0.62 + 2.25) * 0.13, Math.sin(i * 0.62 + 2.25) * 0.13],
        o: 1,
      });
      // mRNA một mạch, nucleotide thẳng cột dưới DNA
      const mb = d.mrna[k][j];
      const mp: V3 = [x, mrnaY, 0.12];
      mrnaPts.push(mp);
      items.push({
        p: mp,
        q: quatFromBasis(new THREE.Vector3(0, -1, 0), new THREE.Vector3(1, 0, 0)),
        c: hot ? '#dc2626' : hotCodon ? '#fb923c' : BASE_C[mb],
        s: hot ? 1.25 : 1.02,
      });
    });
  });
  return (
    <group>
      {/* đường gióng thẳng cột từng codon */}
      {d.dna.map((_, k) => (
        <Rod key={`g${k}`} a={[colX(k), dnaY - 0.55, -0.34]} b={[colX(k), aaY + 0.42, -0.34]} r={0.012}
          c={k >= d.hotCodonFrom || (variant === 1 && k === 1) ? '#fca5a5' : '#cbd5e1'} o={0.55} />
      ))}
      <Tube pts={backbone1} r={0.032} c="#0369a1" seg={150} />
      <Tube pts={backbone2} r={0.032} c="#075985" seg={150} />
      <Tube pts={mrnaPts} r={0.032} c="#be185d" seg={120} />
      <InstancedNucleotides items={items} />
      <InstancedBonds items={bonds} />
      {/* ngoặc codon ôm đúng 3 nucleotide DNA */}
      {d.dna.map((_, k) => {
        const hot = k >= d.hotCodonFrom || (variant === 1 && k === 1);
        return (
          <Tube key={`br${k}`}
            pts={[[colX(k) - 0.63, dnaY - 0.52, 0.18], [colX(k) - 0.63, dnaY - 0.68, 0.18], [colX(k), dnaY - 0.78, 0.18], [colX(k) + 0.63, dnaY - 0.68, 0.18], [colX(k) + 0.63, dnaY - 0.52, 0.18]]}
            r={0.026} c={hot ? '#dc2626' : '#64748b'} seg={36} />
        );
      })}
      {/* chữ codon mRNA + tên viết tắt amino acid, thẳng cột */}
      {d.mrna.map((codon, k) => {
        const hot = k >= d.hotCodonFrom || (variant === 1 && k === 1);
        return <Tag key={`m${k}`} p={[colX(k), mrnaY - 0.42, 0.3]} tone={hot ? 'rose' : 'slate'}>{codon}</Tag>;
      })}
      {d.aa.map((aa, k) => {
        const hot = k >= d.hotCodonFrom || (variant === 1 && k === 1);
        const p: V3 = [colX(k), aaY, 0.18];
        return (
          <group key={`aa${k}`}>
            {k > 0 && <Rod a={[colX(k - 1), aaY, 0.1]} b={p} r={0.03} c="#9fb7aa" />}
            <AminoAcid code={aa} tint={hot ? (variant === 1 ? '#dc2626' : '#ea580c') : AA_C[k]} p={[p[0], p[1] - 0.12, p[2]]} k={0.105} />
            <Tag p={[colX(k), aaY - 0.52, 0.3]} tone={hot ? 'rose' : 'emerald'}>{aa}</Tag>
          </group>
        );
      })}
      <Tag anHep p={[-4.72, dnaY, 0.25]} tone="sky">DNA</Tag>
      <Tag anHep p={[-4.72, mrnaY, 0.25]} tone="rose">mRNA</Tag>
      <Tag anHep p={[-4.72, aaY, 0.25]} tone="emerald">Amino acid</Tag>
    </group>
  );
};

function rbcNormalGeo(): THREE.BufferGeometry {
  // Đĩa lõm hai mặt theo biên dạng Evans–Fung đo trên hồng cầu người
  const pts: THREE.Vector2[] = [], N = 48, R = 0.62;
  const half = (q: number) => 2 * R * Math.sqrt(Math.max(0, 1 - q * q)) * (0.0518 + (2.0026 * q * q) / 4 - (4.491 * q ** 4) / 16);
  const at = (i: number) => Math.sin((i / N) * Math.PI * 0.5);
  for (let i = 0; i <= N; i++) pts.push(new THREE.Vector2(Math.max(0.0005, at(i) * R), -half(at(i))));
  for (let i = N - 1; i >= 0; i--) pts.push(new THREE.Vector2(Math.max(0.0005, at(i) * R), half(at(i))));
  const geo = new THREE.LatheGeometry(pts, 80);
  geo.computeVertexNormals();
  return geo;
}

/** Hồng cầu hình liềm: cong lưỡi liềm, hai đầu nhọn, mặt có gân dọc do sợi hemoglobin S đẩy lên */
function rbcSickleGeo(): THREE.BufferGeometry {
  const SEG = 90, RAD = 40, pos: number[] = [], col: number[] = [], idx: number[] = [], cA = new THREE.Color('#a5221d'), cB = new THREE.Color('#d8443a'), tmp = new THREE.Color();
  for (let i = 0; i <= SEG; i++) {
    const w = (2 * i) / SEG - 1, th = w * 1.32, R = 0.92, k = Math.pow(Math.max(0, 1 - w * w), 0.82), cx = Math.sin(th) * R * 1.12, cy = -Math.cos(th) * R + 0.62, nx = -Math.sin(th), ny = Math.cos(th), ry = 0.004 + 0.265 * k, rz = 0.004 + 0.15 * k;
    for (let j = 0; j <= RAD; j++) {
      const a = (j / RAD) * Math.PI * 2, rib = 1 + 0.014 * Math.sin(a * 9 + 0.8 * Math.sin(w * 5)) * k, off = Math.cos(a) * ry * rib, lom = 1 - 0.22 * k * Math.exp(-((Math.cos(a) / 0.5) ** 2));
      pos.push(cx + nx * off, cy + ny * off, Math.sin(a) * rz * rib * lom);
      tmp.copy(cA).lerp(cB, 0.42 + 0.1 * Math.sin(a * 9 + 0.8 * Math.sin(w * 5)) * k + 0.3 * k); col.push(tmp.r, tmp.g, tmp.b);
    }
  }
  for (let i = 0; i < SEG; i++) for (let j = 0; j < RAD; j++) { const a = i * (RAD + 1) + j, b = a + RAD + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); geo.setIndex(idx); geo.computeVertexNormals(); return geo;
}

const CellMat: React.FC<{ vertexColors?: boolean }> = ({ vertexColors }) => (
  <meshPhysicalMaterial
    color={vertexColors ? '#ffffff' : '#d8352f'} vertexColors={vertexColors}
    map={albedoTexture()} bumpMap={grainTexture()} bumpScale={0.35}
    roughness={0.38} clearcoat={0.6} clearcoatRoughness={0.35}
    sheen={0.45} sheenRoughness={0.75} envMapIntensity={0.9}
  />
);

export const RedCellNormal: React.FC<{ p: V3; s?: number; rot?: V3 }> = ({ p, s = 1, rot = [0.82, 0.1, 0.32] }) => {
  const geo = useMemo(rbcNormalGeo, []);
  return <mesh geometry={geo} position={p} scale={s} rotation={rot}><CellMat /></mesh>;
};

export const RedCellSickle: React.FC<{ p: V3; s?: number; rotZ?: number }> = ({ p, s = 1, rotZ = 0.5 }) => {
  const geo = useMemo(rbcSickleGeo, []);
  return <mesh geometry={geo} position={p} scale={s} rotation={[0.12, 0, rotZ]}><meshPhysicalMaterial vertexColors roughness={0.36} clearcoat={0.6} clearcoatRoughness={0.3} side={THREE.DoubleSide} /></mesh>;
};

/** Mao mạch cắt mở: hồng cầu liềm mắc ngang lòng mạch, hồng cầu thường dồn lại phía trước chỗ tắc. */
export const CapillaryClog: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <VesselOpen bare r={0.56} pts={[[-2.3, 0.2, 0], [-1.0, -0.06, 0], [0.5, 0.05, 0], [2.0, -0.22, 0]]} />
    {([[-1.95, 0.28, 0.05, 0.4, 1.0, 0.2], [-1.62, -0.1, 0.1, 1.2, 0.3, 0.5], [-1.3, 0.2, 0.0, 0.7, 0.9, -0.4], [-0.98, -0.18, 0.12, 1.0, -0.5, 0.3], [-0.78, 0.16, 0.1, 0.3, 0.8, 0.9]] as const).map(([x, y, z, a, b, c], i) => <RedCellNormal key={i} p={[x, y, z]} s={0.33} rot={[a, b, c]} />)}
    <RedCellSickle p={[-0.28, 0.0, 0.12]} s={0.44} rotZ={1.35} />
    <RedCellSickle p={[0.12, -0.02, 0.18]} s={0.46} rotZ={1.75} />
    <RedCellSickle p={[0.45, 0.1, 0.05]} s={0.42} rotZ={0.7} />
    <RedCellNormal p={[1.55, -0.12, 0.05]} s={0.3} rot={[0.9, 0.6, 0.2]} />
  </group>
);

/** Cụm protein biến dạng kết tụ (hậu quả dịch khung). */
export const ProteinAggregate: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    {([[0, 0, 0, 0.42], [0.55, 0.28, 0.1, 0.34], [-0.5, 0.3, -0.05, 0.36],
      [0.35, -0.4, 0.15, 0.32], [-0.42, -0.38, 0.1, 0.3], [0.05, 0.55, -0.1, 0.3]] as const).map(([x, y, z, r], i) => (
      <ProteinBlob key={i} p={[x, y, z]} r={r} c={['#9a3412', '#b91c1c', '#7c2d12'][i % 3]} c2="#fdba74"
        seed={307 + i * 12} amp={0.3} cleft={0.24} s={[1.12, 0.9, 0.9]} />
    ))}
  </group>
);
