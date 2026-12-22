/**
 * Kit riêng b12_bai04 — Đột biến gene.
 * Ba hàng thẳng cột theo từng codon ở MỌI giai đoạn:
 * DNA xoắn kép kiểu bai01 (nucleotide instanced, rãnh lớn/nhỏ) →
 * mRNA có chữ codon → amino acid có tên viết tắt.
 * Hồng cầu đĩa lõm hai mặt mịn; hồng cầu liềm cong mềm liền một lưới.
 */
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Rod, Tag, Tube, albedoTexture, grainTexture } from '../engine';
import { InstancedBonds, InstancedNucleotides, type NucItem } from './c5-bai01';
import { ProteinBlob, type V3 } from './micro';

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
      <Tube pts={backbone1} r={0.05} c="#0369a1" seg={150} />
      <Tube pts={backbone2} r={0.05} c="#075985" seg={150} />
      <Tube pts={mrnaPts} r={0.045} c="#be185d" seg={120} />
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
            {k > 0 && <Rod a={[colX(k - 1), aaY, 0.1]} b={p} r={0.045} c="#bbf7d0" />}
            <ProteinBlob p={p} r={0.3} c={hot ? (variant === 1 ? '#dc2626' : '#ea580c') : AA_C[k]} c2="#ffffff"
              seed={211 + k * 10} amp={0.24} cleft={0.16} s={[1.12, 0.94, 0.92]} />
            <Tag p={[colX(k), aaY - 0.52, 0.3]} tone={hot ? 'rose' : 'emerald'}>{aa}</Tag>
          </group>
        );
      })}
      <Tag p={[-4.72, dnaY, 0.25]} tone="sky">DNA</Tag>
      <Tag p={[-4.72, mrnaY, 0.25]} tone="rose">mRNA</Tag>
      <Tag p={[-4.72, aaY, 0.25]} tone="emerald">Amino acid</Tag>
    </group>
  );
};

function rbcNormalGeo(): THREE.BufferGeometry {
  // Đĩa lõm hai mặt mịn: biên dạng lathe dày ở rìa, mỏng ở tâm, 72 đoạn
  const pts: THREE.Vector2[] = [];
  const N = 36;
  const half = (r: number) => {
    const u = Math.min(1, r / 0.62);
    return 0.035 + 0.105 * Math.pow(Math.sin(Math.PI * (0.14 + 0.72 * u)), 1.6) * (1 - 0.25 * u * u);
  };
  for (let i = 0; i <= N; i++) { const r = (i / N) * 0.62; pts.push(new THREE.Vector2(Math.max(0.012, r), half(r))); }
  for (let i = N; i >= 0; i--) { const r = (i / N) * 0.62; pts.push(new THREE.Vector2(Math.max(0.012, r), -half(r))); }
  const geo = new THREE.LatheGeometry(pts, 72);
  geo.computeVertexNormals();
  return geo;
}

function rbcSickleGeo(): THREE.BufferGeometry {
  // Lưỡi liềm cong mềm liền một lưới: loft mặt cắt elip bo tròn dọc cung
  // cong nhẹ, thuôn dần hai đầu — không mảnh sừng nhọn.
  const SEG = 44, RAD = 20;
  const pos: number[] = []; const col: number[] = []; const idx: number[] = [];
  const cA = new THREE.Color('#991b1b'); const cB = new THREE.Color('#e11d48'); const tmp = new THREE.Color();
  for (let i = 0; i <= SEG; i++) {
    const u = i / SEG, w = 2 * u - 1;
    const cx = 1.05 * w;
    const cy = 0.52 * (w * w - 0.34);
    const taper = Math.pow(Math.max(0.02, 1 - Math.pow(Math.abs(w), 3.2)), 0.55);
    const ry = 0.035 + 0.27 * taper;
    const rz = 0.025 + 0.115 * taper;
    // pháp tuyến của đường cong trong mặt phẳng xy
    const slope = 2 * 0.52 * w / 1.05;
    const inv = 1 / Math.hypot(1, slope);
    const nx = -slope * inv, ny = inv;
    for (let j = 0; j <= RAD; j++) {
      const a = (j / RAD) * Math.PI * 2;
      const off = Math.cos(a) * ry;
      pos.push(cx + nx * off, cy + ny * off, Math.sin(a) * rz);
      tmp.copy(cA).lerp(cB, 0.45 + 0.35 * Math.sin(u * 9 + a * 2));
      col.push(tmp.r, tmp.g, tmp.b);
    }
  }
  for (let i = 0; i < SEG; i++) for (let j = 0; j < RAD; j++) {
    const a = i * (RAD + 1) + j, b = a + RAD + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

const CellMat: React.FC<{ vertexColors?: boolean }> = ({ vertexColors }) => (
  <meshPhysicalMaterial
    color={vertexColors ? '#ffffff' : '#dc2626'} vertexColors={vertexColors}
    map={albedoTexture()} bumpMap={grainTexture()} bumpScale={0.35}
    roughness={0.38} clearcoat={0.6} clearcoatRoughness={0.35}
    sheen={0.45} sheenRoughness={0.75} envMapIntensity={0.9}
  />
);

export const RedCellNormal: React.FC<{ p: V3; s?: number; rot?: V3 }> = ({ p, s = 1, rot = [1.15, 0.2, 0.3] }) => {
  const geo = useMemo(rbcNormalGeo, []);
  return <mesh geometry={geo} position={p} scale={s} rotation={rot}><CellMat /></mesh>;
};

export const RedCellSickle: React.FC<{ p: V3; s?: number; rotZ?: number }> = ({ p, s = 1, rotZ = 0.5 }) => {
  const geo = useMemo(rbcSickleGeo, []);
  return <mesh geometry={geo} position={p} scale={s} rotation={[0.12, 0, rotZ]}><CellMat vertexColors /></mesh>;
};

/** Mao mạch trong mờ bị hồng cầu liềm làm tắc. */
export const CapillaryClog: React.FC<{ p: V3 }> = ({ p }) => {
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.1, 0.25, 0), new THREE.Vector3(-0.9, -0.05, 0),
      new THREE.Vector3(0.4, 0.05, 0), new THREE.Vector3(1.7, -0.3, 0),
    ]);
    return new THREE.TubeGeometry(curve, 56, 0.52, 24, false);
  }, []);
  return (
    <group position={p}>
      <mesh geometry={geo}>
        <meshPhysicalMaterial color="#fda4af" transparent opacity={0.32} roughness={0.25}
          clearcoat={0.7} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <RedCellNormal p={[-1.75, 0.18, 0]} s={0.72} rot={[0.4, 1.2, 0.2]} />
      <RedCellNormal p={[-1.05, -0.02, 0.05]} s={0.72} rot={[1.1, 0.4, 0.5]} />
      <RedCellSickle p={[0.05, 0.02, 0]} s={0.78} rotZ={1.15} />
      <RedCellSickle p={[0.75, -0.12, -0.05]} s={0.7} rotZ={0.35} />
      <RedCellNormal p={[1.55, -0.28, 0]} s={0.66} rot={[0.8, 0.9, 0.1]} />
    </group>
  );
};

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
