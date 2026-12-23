/**
 * Kit riêng b12_bai01 — DNA tái bản (R1–R5).
 * - Nucleotide thật theo cấu trúc: base dạng phiến lục giác dẹt, đường
 *   deoxyribose vòng 5 cạnh, nhóm phosphate; instanced hàng trăm đơn vị.
 * - Enzyme là cụm ProteinBlob bề mặt phân tử gồ ghề có khe hoạt động
 *   (helicase 6 tiểu đơn vị vòng quanh DNA, polymerase lòng bàn tay–ngón–
 *   ngón cái ôm mạch khuôn, ligase hai thuỳ kẹp vết nick).
 * Không khối trứng/bi/đĩa trơn thay vật thật.
 */
import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { albedoTexture, grainTexture, roughTexture } from '../engine';
import { ProteinBlob, type V3 } from './micro';

export interface NucItem {
  p: V3;
  /** quaternion [x,y,z,w]: trục x local = hướng ra ngoài trục xoắn, y = dọc mạch */
  q: [number, number, number, number];
  /** màu base */
  c: string;
  s?: number;
}

/** Lăng trụ đa giác bất định (phiến base / vòng đường 5 cạnh), trục z = pháp tuyến */
function prismGeometry(n: number, r: number, thick: number, jitter: number, seed: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + seed;
    const rr = r * (1 + jitter * Math.sin(i * 2.7 + seed * 5));
    const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
    if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: true, bevelThickness: thick * 0.35, bevelSize: r * 0.08, bevelSegments: 2 });
  geo.translate(0, 0, -thick / 2);
  return geo;
}

const _geoCache = new Map<string, THREE.BufferGeometry>();
function nucGeometries() {
  const hit = _geoCache.get('nuc');
  if (hit) return hit as unknown as { base: THREE.BufferGeometry; sugar: THREE.BufferGeometry; phos: THREE.BufferGeometry };
  // Base: phiến dẹt kéo dài theo hướng kính (x local), lệch vào phía trục xoắn
  const base = prismGeometry(6, 0.16, 0.055, 0.16, 0.4);
  base.scale(1.45, 0.78, 1);
  base.translate(-0.21, 0, 0);
  // Đường deoxyribose: vòng 5 cạnh tại gốc nucleotide
  const sugar = prismGeometry(5, 0.105, 0.085, 0.1, 1.1);
  sugar.translate(0.02, 0.02, 0);
  // Phosphate: khối đa diện nhỏ lệch dọc mạch (nối nucleotide kế tiếp)
  const phos = new THREE.IcosahedronGeometry(0.075, 1); // audit-allow: nhóm phosphate phân tử nhỏ, đa diện gồ ghề
  phos.scale(1, 1.25, 1);
  phos.translate(0.1, 0.17, 0.03);
  const out = { base, sugar, phos };
  _geoCache.set('nuc', out as unknown as THREE.BufferGeometry);
  return out;
}

const NucMat: React.FC = () => (
  <meshPhysicalMaterial
    map={albedoTexture()} bumpMap={grainTexture()} bumpScale={0.7}
    roughnessMap={roughTexture()} roughness={0.5} metalness={0}
    clearcoat={0.18} clearcoatRoughness={0.55} sheen={0.35} sheenRoughness={0.85}
    envMapIntensity={0.8}
  />
);

/** Hàng trăm nucleotide instanced: base màu theo loại, đường + phosphate màu khung */
export const InstancedNucleotides: React.FC<{ items: NucItem[] }> = ({ items }) => {
  const geos = useMemo(nucGeometries, []);
  const baseRef = useRef<THREE.InstancedMesh>(null);
  const sugarRef = useRef<THREE.InstancedMesh>(null);
  const phosRef = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const col = new THREE.Color();
    const sugarC = new THREE.Color('#f8e3c2');
    const phosC = new THREE.Color('#fb923c');
    items.forEach((it, i) => {
      const s = it.s ?? 1;
      m.compose(
        new THREE.Vector3(...it.p),
        new THREE.Quaternion(...it.q),
        new THREE.Vector3(s, s, s),
      );
      baseRef.current?.setMatrixAt(i, m);
      sugarRef.current?.setMatrixAt(i, m);
      phosRef.current?.setMatrixAt(i, m);
      baseRef.current?.setColorAt(i, col.set(it.c));
      sugarRef.current?.setColorAt(i, sugarC);
      phosRef.current?.setColorAt(i, phosC);
    });
    [baseRef, sugarRef, phosRef].forEach(r => {
      if (!r.current) return;
      r.current.instanceMatrix.needsUpdate = true;
      if (r.current.instanceColor) r.current.instanceColor.needsUpdate = true;
    });
  }, [items]);
  if (!items.length) return null;
  return (
    <group>
      <instancedMesh ref={baseRef} args={[geos.base, undefined, items.length]} frustumCulled={false}><NucMat /></instancedMesh>
      <instancedMesh ref={sugarRef} args={[geos.sugar, undefined, items.length]} frustumCulled={false}><NucMat /></instancedMesh>
      <instancedMesh ref={phosRef} args={[geos.phos, undefined, items.length]} frustumCulled={false}><NucMat /></instancedMesh>
    </group>
  );
};

/** Liên kết hydrogen giữa hai base: đoạn mảnh instanced, mờ dần khi tách mạch */
export const InstancedBonds: React.FC<{ items: { a: V3; b: V3; o: number }[] }> = ({ items }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.CylinderGeometry(0.016, 0.016, 1, 6), []); // audit-allow: liên kết hydrogen mảnh instanced
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const up = new THREE.Vector3(0, 1, 0);
    items.forEach((it, i) => {
      const a = new THREE.Vector3(...it.a), b = new THREE.Vector3(...it.b);
      const dir = b.clone().sub(a);
      const len = Math.max(0.001, dir.length()) * Math.max(0.001, it.o);
      const q = new THREE.Quaternion().setFromUnitVectors(up, dir.normalize());
      m.compose(a.add(b).multiplyScalar(0.5), q, new THREE.Vector3(1, len, 1));
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [items]);
  if (!items.length) return null;
  return (
    <instancedMesh ref={ref} args={[geo, undefined, items.length]} frustumCulled={false} raycast={() => null}>
      <meshBasicMaterial color="#7dd3fc" transparent opacity={0.75} />
    </instancedMesh>
  );
};

/** Một nucleotide tự do đang vào khe hoạt động của polymerase */
export const FreeNucleotide: React.FC<{ p: V3; rot?: V3; c: string; s?: number }> = ({ p, rot, c, s = 1 }) => {
  const geos = useMemo(nucGeometries, []);
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={geos.base}><meshPhysicalMaterial color={c} roughness={0.45} clearcoat={0.25} /></mesh>
      <mesh geometry={geos.sugar}><meshPhysicalMaterial color="#f8e3c2" roughness={0.55} /></mesh>
      <mesh geometry={geos.phos}><meshPhysicalMaterial color="#fb923c" roughness={0.45} /></mesh>
    </group>
  );
};

/**
 * Enzyme bề mặt phân tử: cụm ProteinBlob gồ ghề ôm khe hoạt động.
 * - helicase: 6 tiểu đơn vị xếp vòng quanh trục DNA (trục x), lỗ giữa cho DNA qua.
 * - polymerase: lòng bàn tay + ngón + ngón cái tạo khe ôm mạch khuôn/mạch mới.
 * - ligase: hai thuỳ kẹp hai phía vết nick.
 * - primase: khối nhỏ hai thuỳ.
 */
export const EnzymeReal: React.FC<{
  kind: 'helicase' | 'polymerase' | 'ligase' | 'primase';
  p?: V3; rot?: V3; s?: number; flip?: boolean;
}> = ({ kind, p = [0, 0, 0], rot, s = 1, flip }) => {
  if (kind === 'helicase') {
    return (
      <group position={p} rotation={rot} scale={s}>
        {Array.from({ length: 6 }, (_, i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <ProteinBlob key={i} p={[0, Math.cos(a) * 0.52, Math.sin(a) * 0.52]} r={0.34}
              c={i % 2 ? '#c2410c' : '#ea580c'} c2="#fdba74" seed={3 + i * 2} amp={0.2} cleft={0.3}
              s={[1.25, 0.95, 0.95]} rot={[a, 0, 0]} />
          );
        })}
        <ProteinBlob p={[0.42, 0.3, 0.25]} r={0.2} c="#9a3412" c2="#fb923c" seed={17} amp={0.22} cleft={0.35} />
        <ProteinBlob p={[0.42, -0.3, -0.2]} r={0.2} c="#9a3412" c2="#fb923c" seed={19} amp={0.22} cleft={0.35} />
      </group>
    );
  }
  if (kind === 'polymerase') {
    const f = flip ? -1 : 1;
    return (
      <group position={p} rotation={rot} scale={[s * f, s, s]}>
        {/* lòng bàn tay dưới khe */}
        <ProteinBlob p={[0, -0.3, 0]} r={0.42} c="#5b21b6" c2="#a78bfa" seed={7} amp={0.2} cleft={0.42} s={[1.3, 0.85, 1]} />
        {/* ngón đóng trên nucleotide mới vào */}
        <ProteinBlob p={[0.28, 0.3, 0.05]} r={0.32} c="#6d28d9" c2="#c4b5fd" seed={11} amp={0.22} cleft={0.4} s={[0.95, 1.15, 0.95]} rot={[0, 0, -0.5]} />
        {/* ngón cái giữ mạch khuôn phía sau */}
        <ProteinBlob p={[-0.42, 0.18, -0.08]} r={0.3} c="#4c1d95" c2="#8b5cf6" seed={13} amp={0.22} cleft={0.38} s={[0.9, 1.2, 0.9]} rot={[0, 0, 0.55]} />
        <ProteinBlob p={[0.05, 0.02, -0.42]} r={0.26} c="#7c3aed" c2="#ddd6fe" seed={15} amp={0.24} cleft={0.45} />
      </group>
    );
  }
  if (kind === 'ligase') {
    return (
      <group position={p} rotation={rot} scale={s}>
        <ProteinBlob p={[-0.3, 0.16, 0]} r={0.34} c="#b45309" c2="#fbbf24" seed={21} amp={0.2} cleft={0.45} s={[1.1, 0.95, 0.95]} />
        <ProteinBlob p={[0.3, -0.14, 0.05]} r={0.34} c="#92400e" c2="#f59e0b" seed={23} amp={0.2} cleft={0.45} s={[1.1, 0.95, 0.95]} />
        <ProteinBlob p={[0, 0.38, -0.15]} r={0.22} c="#d97706" c2="#fde68a" seed={25} amp={0.24} cleft={0.4} />
      </group>
    );
  }
  return (
    <group position={p} rotation={rot} scale={s}>
      <ProteinBlob p={[-0.16, 0.1, 0]} r={0.28} c="#be185d" c2="#f9a8d4" seed={27} amp={0.22} cleft={0.45} />
      <ProteinBlob p={[0.2, -0.12, 0.08]} r={0.24} c="#9d174d" c2="#f472b6" seed={29} amp={0.22} cleft={0.45} />
    </group>
  );
};
