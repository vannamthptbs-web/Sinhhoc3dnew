/**
 * Kit riêng b12_bai05 — Công nghệ DNA tái tổ hợp (R1–R5).
 * - DNA hai mạch thật: khung đường–phosphate xoắn quanh trục, nucleotide
 *   instanced (base phiến lục giác, đường vòng 5 cạnh, phosphate), đầu dính
 *   là đoạn mạch đơn thò ra không bắt cặp.
 * - Enzyme cắt giới hạn: dimer hai tiểu đơn vị bề mặt phân tử gồ ghề ôm DNA,
 *   khe hoạt động hướng vào vị trí cắt. Ligase dùng EnzymeReal hai thuỳ kẹp.
 * - Vi khuẩn hình que thành/màng bán trong, lông roi sợi đơn lượn sóng,
 *   pili, vùng nhân xoắn, ribosome instanced — nhìn xuyên thấy plasmid bên trong.
 * - Đĩa thạch chọn lọc có khuẩn lạc; insulin hai chuỗi gấp nối cầu disulfide;
 *   lọ thuỷ tinh đựng sản phẩm. Không khối trứng/bi/đĩa trơn thay vật thật.
 */
import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Tube, albedoTexture, grainTexture, roughTexture } from '../engine';
import { ProteinBlob, seeded, type V3 } from './micro';
import { InstancedNucleotides, type NucItem } from './c5-bai01';

const BASE_C = ['#38bdf8', '#f472b6', '#34d399', '#fbbf24'];

const quatBasis = (xDir: THREE.Vector3, yDir: THREE.Vector3): [number, number, number, number] => {
  const x = xDir.clone().normalize();
  const y = yDir.clone().sub(x.clone().multiplyScalar(yDir.dot(x))).normalize();
  const z = new THREE.Vector3().crossVectors(x, y);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  return [q.x, q.y, q.z, q.w];
};

export interface DnaSeg { a0: number; a1: number; backbone: string }

/**
 * Cung DNA vòng (plasmid / gene đích): hai mạch xoắn quanh vòng tròn bán kính R.
 * segments tô màu khung theo đoạn (gene đích đỏ, gene kháng kháng sinh vàng).
 * sticky: vẽ đầu dính mạch đơn thò ra ở hai đầu cung.
 */
export const DnaArc: React.FC<{
  center: V3; R: number; segments: DnaSeg[]; sticky?: boolean; nucScale?: number; twist?: number;
}> = ({ center, R, segments, sticky, nucScale = 0.62, twist = 5.2 }) => {
  const a0 = Math.min(...segments.map(s => s.a0));
  const a1 = Math.max(...segments.map(s => s.a1));
  const n = Math.max(10, Math.round((a1 - a0) * R / 0.16));
  const strandPts: V3[][] = [[], []];
  const items: NucItem[] = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + (i / n) * (a1 - a0);
    const radial = new THREE.Vector3(Math.cos(a), Math.sin(a), 0);
    const tangent = new THREE.Vector3(-Math.sin(a), Math.cos(a), 0);
    const c = new THREE.Vector3(...center).add(radial.clone().multiplyScalar(R));
    for (let s = 0; s < 2; s++) {
      const phi = a * twist + s * Math.PI + 0.7;
      const off = radial.clone().multiplyScalar(Math.cos(phi) * 0.13).add(new THREE.Vector3(0, 0, Math.sin(phi) * 0.13));
      const p = c.clone().add(off);
      strandPts[s].push([p.x, p.y, p.z]);
      if (i % 1 === 0) {
        items.push({
          p: [p.x, p.y, p.z],
          q: quatBasis(off.clone().normalize(), tangent),
          c: BASE_C[(i * 2 + s * 3) % 4],
          s: nucScale,
        });
      }
    }
  }
  // Đầu dính: 3 nucleotide mạch đơn thò tiếp tuyến ra ngoài mỗi đầu cung
  const stickyItems: NucItem[] = [];
  const stickyPts: V3[][] = [[], []];
  if (sticky) {
    [a0, a1].forEach((a, end) => {
      const dir = end === 0 ? -1 : 1;
      const radial = new THREE.Vector3(Math.cos(a), Math.sin(a), 0);
      const tangent = new THREE.Vector3(-Math.sin(a), Math.cos(a), 0).multiplyScalar(dir);
      const base = new THREE.Vector3(...center).add(radial.clone().multiplyScalar(R));
      for (let k = 0; k < 3; k++) {
        const p = base.clone().add(tangent.clone().multiplyScalar(0.14 + k * 0.15))
          .add(radial.clone().multiplyScalar(0.1)).add(new THREE.Vector3(0, 0, 0.06));
        stickyPts[end].push([p.x, p.y, p.z]);
        stickyItems.push({ p: [p.x, p.y, p.z], q: quatBasis(radial, tangent), c: '#fde68a', s: nucScale });
      }
    });
  }
  const segPts = (seg: DnaSeg, s: number): V3[] => {
    const i0 = Math.round(((seg.a0 - a0) / (a1 - a0)) * n);
    const i1 = Math.round(((seg.a1 - a0) / (a1 - a0)) * n);
    return strandPts[s].slice(Math.max(0, i0), Math.min(n, i1) + 1);
  };
  return (
    <group>
      {segments.map((seg, si) => [0, 1].map(s => {
        const pts = segPts(seg, s);
        return pts.length > 1 ? <Tube key={`${si}-${s}`} pts={pts} r={0.045} c={seg.backbone} seg={Math.max(24, pts.length * 2)} /> : null;
      }))}
      <InstancedNucleotides items={items} />
      {sticky && stickyPts.map((pts, i) => pts.length > 1 && (
        <Tube key={`st${i}`} pts={pts} r={0.04} c="#f59e0b" seg={16} />
      ))}
      {sticky && <InstancedNucleotides items={stickyItems} />}
    </group>
  );
};

/** Đoạn DNA thẳng (DNA của tế bào cho), gene đích tô đỏ ở giữa. */
export const DnaLinear: React.FC<{
  from: V3; to: V3; geneU: [number, number]; nucScale?: number; bow?: number;
}> = ({ from, to, geneU, nucScale = 0.62, bow = 0.18 }) => {
  const n = 42;
  const A = new THREE.Vector3(...from), B = new THREE.Vector3(...to);
  const axis = B.clone().sub(A);
  const len = axis.length();
  const dir = axis.clone().normalize();
  const side = new THREE.Vector3(0, 1, 0);
  const strandPts: V3[][] = [[], []];
  const items: NucItem[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const c = A.clone().add(axis.clone().multiplyScalar(u))
      .add(side.clone().multiplyScalar(Math.sin(u * Math.PI) * bow));
    for (let s = 0; s < 2; s++) {
      const phi = u * len * 3.4 + s * Math.PI + 0.7;
      const off = side.clone().multiplyScalar(Math.cos(phi) * 0.13)
        .add(new THREE.Vector3(0, 0, Math.sin(phi) * 0.13));
      const p = c.clone().add(off);
      strandPts[s].push([p.x, p.y, p.z]);
      items.push({
        p: [p.x, p.y, p.z], q: quatBasis(off.clone().normalize(), dir),
        c: u >= geneU[0] && u <= geneU[1] ? ['#f87171', '#fca5a5', '#ef4444', '#fecaca'][(i + s) % 4] : BASE_C[(i * 2 + s * 3) % 4],
        s: nucScale,
      });
    }
  }
  const slice = (s: number, u0: number, u1: number) =>
    strandPts[s].slice(Math.round(u0 * n), Math.round(u1 * n) + 1);
  return (
    <group>
      {[0, 1].map(s => (
        <group key={s}>
          <Tube pts={slice(s, 0, geneU[0])} r={0.045} c="#0369a1" seg={60} />
          <Tube pts={slice(s, geneU[0], geneU[1])} r={0.055} c="#dc2626" seg={60} />
          <Tube pts={slice(s, geneU[1], 1)} r={0.045} c="#0369a1" seg={60} />
        </group>
      ))}
      <InstancedNucleotides items={items} />
    </group>
  );
};

/**
 * Enzyme cắt giới hạn: dimer hai tiểu đơn vị đối xứng ôm hai phía DNA,
 * khe hoạt động ở mặt trong hướng vào trình tự cắt. Trục DNA chạy theo x local.
 */
export const RestrictionEnzyme: React.FC<{ p?: V3; rot?: V3; s?: number }> = ({ p = [0, 0, 0], rot, s = 1 }) => (
  <group position={p} rotation={rot} scale={s}>
    {[-1, 1].map(side => (
      <group key={side}>
        <ProteinBlob p={[side * 0.34, 0.3, 0]} r={0.42} c="#b91c1c" c2="#fca5a5" seed={31 + side * 3} amp={0.22} cleft={0.5} s={[1.05, 0.95, 1]} rot={[0, 0, side * 0.5]} />
        <ProteinBlob p={[side * 0.34, -0.32, 0.06]} r={0.4} c="#991b1b" c2="#f87171" seed={37 + side * 3} amp={0.22} cleft={0.5} s={[1.05, 0.95, 1]} rot={[0, 0, -side * 0.5]} />
        <ProteinBlob p={[side * 0.62, 0, -0.18]} r={0.26} c="#dc2626" c2="#fecaca" seed={41 + side * 3} amp={0.24} cleft={0.42} />
      </group>
    ))}
    {/* trung tâm hoạt động Mg2+ trong khe, sát DNA */}
    <ProteinBlob p={[0, 0.16, 0.3]} r={0.13} c="#fbbf24" c2="#fef3c7" seed={43} amp={0.2} cleft={0.3} />
    <ProteinBlob p={[0, -0.16, 0.3]} r={0.13} c="#fbbf24" c2="#fef3c7" seed={47} amp={0.2} cleft={0.3} />
  </group>
);

/** Hình que vi khuẩn: lathe profile đầu tròn, dời đỉnh nhiễu nhẹ cho hết trơn */
function rodGeometry(len: number, r: number): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  const straight = len / 2 - r;
  for (let i = 0; i <= 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * Math.PI / 2;
    pts.push(new THREE.Vector2(Math.max(0.001, Math.cos(a) * r), -straight + Math.sin(a) * r));
  }
  pts.push(new THREE.Vector2(r, straight));
  for (let i = 1; i <= 10; i++) {
    const a = (i / 10) * Math.PI / 2;
    pts.push(new THREE.Vector2(Math.max(0.001, Math.cos(a) * r), straight + Math.sin(a) * r));
  }
  const geo = new THREE.LatheGeometry(pts, 42);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  const rnd = seeded(7);
  const bumps = Array.from({ length: 26 }, () => new THREE.Vector3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize());
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const d = v.clone(); d.y = 0;
    const dir = d.lengthSq() > 0.001 ? d.normalize() : new THREE.Vector3(1, 0, 0);
    let bump = 0;
    bumps.forEach(b => { bump += Math.exp(-Math.pow(dir.angleTo(b), 2) / 0.08) * 0.018; });
    v.x += dir.x * bump; v.z += dir.z * bump;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

const _rodCache = new Map<string, THREE.BufferGeometry>();
function cachedRod(len: number, r: number) {
  const key = `${len}-${r}`;
  if (!_rodCache.has(key)) _rodCache.set(key, rodGeometry(len, r));
  return _rodCache.get(key)!;
}

/**
 * Vi khuẩn hình que bán trong: thành + màng, pili, lông roi sợi đơn lượn sóng,
 * vùng nhân (DNA nhiễm sắc thể xoắn), ribosome instanced. children = plasmid
 * đặt bên trong tế bào. Trục dài theo x.
 */
export const BacteriumReal: React.FC<{
  p?: V3; s?: number; rot?: V3; children?: React.ReactNode; o?: number;
}> = ({ p = [0, 0, 0], s = 1, rot, children, o = 0.34 }) => {
  const wall = useMemo(() => cachedRod(3.6, 1.05), []);
  const membrane = useMemo(() => cachedRod(3.42, 0.96), []);
  const piliRef = useRef<THREE.InstancedMesh>(null);
  const riboRef = useRef<THREE.InstancedMesh>(null);
  const piliGeo = useMemo(() => new THREE.CylinderGeometry(0.012, 0.02, 1, 5), []); // audit-allow: pili mảnh instanced
  const riboGeo = useMemo(() => new THREE.IcosahedronGeometry(0.055, 1), []); // audit-allow: ribosome hạt nhỏ instanced
  const { pili, ribo } = useMemo(() => {
    const rnd = seeded(19);
    const piliItems: { p: V3; q: THREE.Quaternion; len: number }[] = [];
    for (let i = 0; i < 90; i++) {
      const x = (rnd() * 2 - 1) * 1.55;
      const a = rnd() * Math.PI * 2;
      const rr = Math.abs(x) > 1.2 ? 1.05 * Math.sqrt(Math.max(0.05, 1 - Math.pow((Math.abs(x) - 1.2) / 0.62, 2))) : 1.05;
      const dir = new THREE.Vector3((rnd() - 0.5) * 0.7, Math.cos(a), Math.sin(a)).normalize();
      const start = new THREE.Vector3(x, Math.cos(a) * rr * 0.98, Math.sin(a) * rr * 0.98);
      piliItems.push({
        p: [start.x + dir.x * 0.14, start.y + dir.y * 0.14, start.z + dir.z * 0.14],
        q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir),
        len: 0.22 + rnd() * 0.2,
      });
    }
    const riboItems: V3[] = [];
    for (let i = 0; i < 130; i++) {
      const x = (rnd() * 2 - 1) * 1.5;
      const a = rnd() * Math.PI * 2;
      const rr = Math.sqrt(rnd()) * 0.78;
      riboItems.push([x, Math.cos(a) * rr, Math.sin(a) * rr]);
    }
    return { pili: piliItems, ribo: riboItems };
  }, []);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    pili.forEach((it, i) => {
      m.compose(new THREE.Vector3(...it.p), it.q, new THREE.Vector3(1, it.len, 1));
      piliRef.current?.setMatrixAt(i, m);
    });
    if (piliRef.current) piliRef.current.instanceMatrix.needsUpdate = true;
    ribo.forEach((pt, i) => {
      m.compose(new THREE.Vector3(...pt), new THREE.Quaternion(), new THREE.Vector3(1, 0.82, 1));
      riboRef.current?.setMatrixAt(i, m);
    });
    if (riboRef.current) riboRef.current.instanceMatrix.needsUpdate = true;
  }, [pili, ribo]);
  const flagellum: V3[] = Array.from({ length: 41 }, (_, i) => {
    const u = i / 40;
    return [1.78 + u * 1.7, Math.sin(u * Math.PI * 3.2) * 0.34 * (0.4 + u), Math.cos(u * Math.PI * 3.2) * 0.2];
  });
  const nucleoid: V3[] = Array.from({ length: 61 }, (_, i) => {
    const u = i / 60;
    return [
      -1.15 + u * 1.5 + Math.sin(u * 17) * 0.16,
      Math.sin(u * 23) * 0.42,
      Math.cos(u * 19) * 0.34,
    ];
  });
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={wall} rotation={[0, 0, Math.PI / 2]}>
        <meshPhysicalMaterial
          color="#2dd4bf" transparent opacity={o} roughness={0.42}
          map={albedoTexture()} bumpMap={grainTexture()} bumpScale={0.6}
          clearcoat={0.5} clearcoatRoughness={0.35} side={THREE.DoubleSide} depthWrite={false}
        />
      </mesh>
      <mesh geometry={membrane} rotation={[0, 0, Math.PI / 2]}>
        <meshPhysicalMaterial color="#0f766e" transparent opacity={o * 0.55} roughness={0.5} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <instancedMesh ref={piliRef} args={[piliGeo, undefined, pili.length]} frustumCulled={false} raycast={() => null}>
        <meshPhysicalMaterial color="#5eead4" roughness={0.55} transparent opacity={0.8} />
      </instancedMesh>
      <Tube pts={flagellum} r={0.028} c="#0d9488" seg={90} />
      <Tube pts={nucleoid} r={0.05} c="#0369a1" seg={140} />
      <instancedMesh ref={riboRef} args={[riboGeo, undefined, ribo.length]} frustumCulled={false} raycast={() => null}>
        <meshPhysicalMaterial color="#f59e0b" roughness={0.6} map={albedoTexture()} />
      </instancedMesh>
      {children}
    </group>
  );
};

/** Đĩa thạch chọn lọc: đĩa petri lathe, mặt thạch vân, khuẩn lạc instanced */
export const AgarPlate: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => {
  const dish = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.001, 0), new THREE.Vector2(1.28, 0), new THREE.Vector2(1.42, 0.1),
      new THREE.Vector2(1.46, 0.34), new THREE.Vector2(1.4, 0.38), new THREE.Vector2(1.34, 0.16),
      new THREE.Vector2(1.24, 0.1), new THREE.Vector2(0.001, 0.1),
    ];
    return new THREE.LatheGeometry(pts, 56);
  }, []);
  const agar = useMemo(() => {
    const pts = [new THREE.Vector2(0.001, 0.1), new THREE.Vector2(1.3, 0.1), new THREE.Vector2(1.34, 0.2), new THREE.Vector2(0.001, 0.22)];
    return new THREE.LatheGeometry(pts, 56);
  }, []);
  const colRef = useRef<THREE.InstancedMesh>(null);
  const colGeo = useMemo(() => new THREE.IcosahedronGeometry(0.09, 2), []); // audit-allow: khuẩn lạc nhỏ instanced, dẹt
  const colonies = useMemo(() => {
    const rnd = seeded(23);
    return Array.from({ length: 46 }, () => {
      const a = rnd() * Math.PI * 2;
      const rr = Math.sqrt(rnd()) * 1.08;
      return { p: [Math.cos(a) * rr, 0.24, Math.sin(a) * rr] as V3, s: 0.55 + rnd() * 0.95, amber: rnd() > 0.45 };
    });
  }, []);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const col = new THREE.Color();
    colonies.forEach((c, i) => {
      m.compose(new THREE.Vector3(...c.p), new THREE.Quaternion(), new THREE.Vector3(c.s, c.s * 0.42, c.s));
      colRef.current?.setMatrixAt(i, m);
      colRef.current?.setColorAt(i, col.set(c.amber ? '#fbbf24' : '#fef3c7'));
    });
    if (colRef.current) {
      colRef.current.instanceMatrix.needsUpdate = true;
      if (colRef.current.instanceColor) colRef.current.instanceColor.needsUpdate = true;
    }
  }, [colonies]);
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={dish}>
        <meshPhysicalMaterial color="#e0f2fe" transparent opacity={0.4} roughness={0.18} clearcoat={0.7} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh geometry={agar}>
        <meshPhysicalMaterial color="#fde68a" roughness={0.55} map={albedoTexture()} bumpMap={grainTexture()} bumpScale={0.5} roughnessMap={roughTexture()} />
      </mesh>
      <instancedMesh ref={colRef} args={[colGeo, undefined, colonies.length]} frustumCulled={false} raycast={() => null}>
        <meshPhysicalMaterial roughness={0.65} map={albedoTexture()} />
      </instancedMesh>
    </group>
  );
};

/** Insulin: hai chuỗi A/B gấp, nối bằng cầu disulfide */
export const InsulinMol: React.FC<{ p?: V3; s?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, rot }) => {
  const chainA: V3[] = [[-0.34, 0.3, 0], [-0.12, 0.44, 0.12], [0.16, 0.36, 0.05], [0.3, 0.12, -0.08], [0.14, -0.08, 0.1], [-0.14, -0.02, 0.16], [-0.32, 0.12, 0.05]];
  const chainB: V3[] = [[-0.4, -0.34, -0.05], [-0.14, -0.22, 0.14], [0.12, -0.3, 0.02], [0.34, -0.16, -0.12], [0.4, 0.08, 0.02], [0.22, 0.26, 0.14]];
  return (
    <group position={p} rotation={rot} scale={s}>
      <Tube pts={chainA} r={0.075} c="#db2777" seg={60} />
      <Tube pts={chainB} r={0.075} c="#f472b6" seg={60} />
      <Tube pts={[[-0.3, 0.14, 0.05], [-0.36, -0.12, 0], [-0.38, -0.3, -0.04]]} r={0.032} c="#fbbf24" seg={16} />
      <Tube pts={[[0.16, 0.34, 0.06], [0.24, 0.3, 0.1], [0.26, 0.24, 0.13]]} r={0.032} c="#fbbf24" seg={12} />
      <ProteinBlob p={[0.02, 0.08, -0.16]} r={0.17} c="#be185d" c2="#f9a8d4" seed={53} amp={0.22} cleft={0.4} />
    </group>
  );
};

/** Lọ thuỷ tinh đựng insulin: thân lathe, dung dịch, nắp kim loại khía */
export const InsulinVial: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => {
  const glass = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.001, 0), new THREE.Vector2(0.42, 0), new THREE.Vector2(0.48, 0.08),
      new THREE.Vector2(0.48, 0.92), new THREE.Vector2(0.4, 1.12), new THREE.Vector2(0.24, 1.24),
      new THREE.Vector2(0.24, 1.42), new THREE.Vector2(0.3, 1.46),
    ];
    return new THREE.LatheGeometry(pts, 44);
  }, []);
  const liquid = useMemo(() => {
    const pts = [new THREE.Vector2(0.001, 0.04), new THREE.Vector2(0.42, 0.04), new THREE.Vector2(0.43, 0.78), new THREE.Vector2(0.001, 0.8)];
    return new THREE.LatheGeometry(pts, 40);
  }, []);
  const cap = useMemo(() => {
    const pts: THREE.Vector2[] = [new THREE.Vector2(0.001, 1.62)];
    for (let i = 0; i <= 6; i++) pts.push(new THREE.Vector2(i % 2 ? 0.3 : 0.335, 1.62 - i * 0.035));
    pts.push(new THREE.Vector2(0.3, 1.4), new THREE.Vector2(0.001, 1.4));
    return new THREE.LatheGeometry(pts, 44);
  }, []);
  return (
    <group position={p} scale={s}>
      <mesh geometry={liquid}>
        <meshPhysicalMaterial color="#f9a8d4" transparent opacity={0.75} roughness={0.25} clearcoat={0.4} />
      </mesh>
      <mesh geometry={glass}>
        <meshPhysicalMaterial color="#e0f2fe" transparent opacity={0.32} roughness={0.12} clearcoat={0.8} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh geometry={cap}>
        <meshPhysicalMaterial color="#94a3b8" roughness={0.35} metalness={0.75} map={albedoTexture()} />
      </mesh>
    </group>
  );
};
