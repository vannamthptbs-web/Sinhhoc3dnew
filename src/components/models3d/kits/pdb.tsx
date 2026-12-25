import React, { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { Atoms, atomsFromMesh, type Atom } from './phan-tu';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

/**
 * Quy tắc R6: protein/phức hợp phân tử lấy toạ độ thật từ Protein Data Bank
 * (CC0), dựng mặt Gauss (marching cubes, độ phân giải ~5–8 Å), tô màu theo
 * chuỗi/tiểu đơn vị, ambient occlusion vào màu đỉnh, nén meshopt, tải lười
 * dạng .glb.b64. Mã PDB + tác giả ghi ở trang Nguồn mô hình 3D, KHÔNG in
 * mã lên hình cho học sinh.
 * - pdb-ribosome70s: 4V51, tách small/large/trnaA/trnaP/trnaE/mrna.
 * - pdb-trna: 1EHZ tRNA Phe hình chữ L.
 * - pdb-rnap: 2O5I RNA polymerase đang phiên mã, màu theo tiểu đơn vị.
 * - pdb-ecori: 1ERI EcoRI dimer bám DNA (assembly sinh học, chỉ protein,
 *   trục DNA gốc căn theo x, thân enzyme ở phía +y).
 * - pdb-ligase: 1X9N DNA ligase I người ôm DNA đứt mạch (chỉ protein,
 *   màu theo miền, trục DNA gốc căn theo x).
 * - pdb-nucleosome: 1AOI hạt lõi nucleosome, DNA 146 bp (hai mạch xanh)
 *   quấn quanh lõi histone H3/H4/H2A/H2B bốn màu, trục đĩa căn theo z.
 */
const atomCache = new Map<string, { name: string; mat: THREE.Material; core: THREE.BufferGeometry; atoms: Atom[]; tam?: [number, number, number] }[]>();
const cache = new Map<string, Promise<THREE.Group>>();
function load(file: string): Promise<THREE.Group> {
  let p = cache.get(file);
  if (!p) {
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    p = fetch(`${import.meta.env.BASE_URL}models/${file}`)
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.text(); })
      .then(b64 => {
        const bin = atob(b64.replace(/\s/g, ''));
        const buf = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
        return loader.parseAsync(buf.buffer, '');
      })
      .then(g => g.scene);
    p.catch(() => cache.delete(file));
    cache.set(file, p);
  }
  return p;
}

export interface PdbModelProps {
  file: string;
  /** Hệ số phóng từ Å sang đơn vị cảnh */
  scale: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  /** Dịch từng mesh theo tên nút (đơn vị Å gốc), vd tách tiểu đơn vị */
  nodeOffsets?: Record<string, [number, number, number]>;
  /** Cỡ từng mesh theo tên nút, phóng quanh tâm của nó (0: ẩn) */
  nodeGrow?: Record<string, number>;
  /** Ẩn mesh theo tên nút */
  hideNodes?: string[];
  /** Độ mờ từng mesh theo tên nút (0–1), vd tiểu đơn vị lớn ribosome mờ 35% */
  nodeOpacity?: Record<string, number>;
  /** Bán kính quả cầu nguyên tử phủ mặt (Å) */
  grain?: number;
  /** Đổi màu theo tên nút */
  nodeColor?: Record<string, string>;
}

export const PdbModel: React.FC<PdbModelProps> = ({
  file, scale, position = [0, 0, 0], rotation = [0, 0, 0], nodeOffsets, hideNodes, nodeOpacity, grain = 2.7, nodeColor, nodeGrow,
}) => {
  const [scene, setScene] = useState<THREE.Group | null>(null);
  useEffect(() => {
    let alive = true;
    load(file).then(s => alive && setScene(s))
      .catch(err => console.warn('[pdb] Không tải được', file, err));
    return () => { alive = false; };
  }, [file]);
  const meshes = useMemo(() => {
    if (!scene) return null;
    const k = `${file}|${grain}|${nodeColor ? 'm' : ''}`;
    let L = atomCache.get(k);
    if (!L) {
      L = [];
      scene.updateMatrixWorld(true);
      scene.traverse(o => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const par = new THREE.Object3D(); // gom biến đổi của nút cha
        mesh.updateWorldMatrix(true, false);
        let mt = mesh.material as THREE.Material, src = mesh.geometry; if (nodeColor?.[o.name]) { mt = mt.clone(); (mt as THREE.MeshStandardMaterial).color?.set(nodeColor[o.name]); if (src.attributes.color) { src = src.clone(); src.deleteAttribute('color'); (mt as THREE.MeshStandardMaterial).vertexColors = false; } }
        const m2 = new THREE.Mesh(src, mt); m2.matrixAutoUpdate = false; m2.matrix.copy(mesh.matrixWorld); m2.updateMatrix = () => undefined; void par;
        L!.push({ name: o.name, mat: mt, core: shrink(src, mesh.matrixWorld, grain * 0.75), atoms: atomsFromMesh(m2, grain, L!.length + 3) });
      });
      atomCache.set(k, L);
    }
    return L;
  }, [scene, file, grain]);
  if (!meshes) return null;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {meshes.map((q, i) => {
        const { name, mat, core, atoms } = q, co = nodeGrow?.[name] ?? 1;
        if (hideNodes?.includes(name)) return null;
        let cho = nodeOffsets?.[name];
        if (co < 1) { const c = (q.tam ??= [0, 1, 2].map(k => atoms.reduce((n, a) => n + a.p[k], 0) / Math.max(1, atoms.length)) as [number, number, number]); cho = [0, 1, 2].map(k => (cho?.[k] ?? 0) + c[k] * (1 - co)) as [number, number, number]; }
        const op = nodeOpacity?.[name] ?? 1;
        return (
          <group key={name + i} position={cho} scale={Math.max(1e-4, co)} visible={co > 0.004}>
            <mesh geometry={core} material={darkCore(mat)} visible={op > 0.8} />
            <Atoms items={atoms} o={op > 0.8 ? 1 : op} far={grain > 4.5 && scale < 0.02} />
          </group>
        );
      })}
    </group>
  );
};
/** Lõi: mặt protein thật thu vào trong một chút để không trồi qua lớp nguyên tử */
const shrink = (g0: THREE.BufferGeometry, M: THREE.Matrix4, d: number) => { const g = new THREE.BufferGeometry(), P = g0.attributes.position, N = g0.attributes.normal, nm = new THREE.Matrix3().getNormalMatrix(M), a = new Float32Array(P.count * 3), v = new THREE.Vector3(), n = new THREE.Vector3(), b = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); if (N) { n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); v.addScaledVector(n, -d); b.set([n.x, n.y, n.z], i * 3); } a.set([v.x, v.y, v.z], i * 3); } g.setAttribute('position', new THREE.BufferAttribute(a, 3)); if (N) g.setAttribute('normal', new THREE.BufferAttribute(b, 3)); if (g0.attributes.color) g.setAttribute('color', g0.attributes.color); if (g0.index) g.setIndex(g0.index); if (!N) g.computeVertexNormals(); return g; };
/** Mặt protein thật làm lõi sẫm bên trong lớp nguyên tử */
const coreCache = new Map<string, THREE.Material>();
const darkCore = (m: THREE.Material) => { let c = coreCache.get(m.uuid); if (!c) { c = m.clone(); const k = c as THREE.MeshStandardMaterial; if (k.color) k.color.multiplyScalar(0.55); c.transparent = false; c.opacity = 1; coreCache.set(m.uuid, c); } return c; };

/** Ribosome 70S thật, xoay theo đúng vị trí E – P – A từ trái sang phải: tiểu đơn vị bé (tím) ở dưới ôm mRNA,
 *  tiểu đơn vị lớn (xanh ngọc) ở trên; cả hai nhìn xuyên để thấy tRNA và mRNA bên trong.
 *  lift: tiểu đơn vị lớn nhấc lên; away: lớn rời hẳn sang phải (kết thúc dịch mã). */
const UP = [0.127, 0.558, 0.82], RIGHT = [0.028, 0.825, -0.565];
export const RibosomePdb: React.FC<{ p: [number, number, number]; lift?: number; away?: number; hide?: string[]; /** tRNA ở vị trí A và E: 0 chưa có, 1 đã vào chỗ */ ae?: number }> = ({ p, lift = 0, away = 0, hide, ae = 1 }) => {
  const offsets = useMemo(() => { const mk = (u: number, r: number) => UP.map((v, k) => v * u + RIGHT[k] * r) as [number, number, number]; return { small: mk(-10, 0), large: mk(14 + 62 * lift + 78 * away, 70 * away) }; }, [lift, away]);
  const opacity = useMemo(() => ({ large: 0.36, small: 0.5 }), []), to = useMemo(() => ({ trnaA: ae, trnaE: ae }), [ae]);
  return (
    <PdbModel grain={5.2} file="pdb-ribosome70s.glb.b64" scale={0.0099} position={p}
      rotation={[-1.68, -0.602, -1.538]} nodeOffsets={offsets} nodeOpacity={opacity} hideNodes={hide} nodeGrow={to} />
  );
};

/** tRNA tự do hình chữ L thật. */
export const TrnaPdb: React.FC<{ p: [number, number, number]; s?: number; rotZ?: number }> =
  ({ p, s = 1, rotZ = 0 }) => (
    <PdbModel grain={2.3} file="pdb-trna.glb.b64" scale={0.021 * s} position={p} rotation={[0.2, 0.5, rotZ]} />
  );

/** RNA polymerase thật, màu theo tiểu đơn vị α/α/β/β′/ω. */
export const RnaPolymerasePdb: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <PdbModel grain={3.1} file="pdb-rnap.glb.b64" scale={0.032} position={p} rotation={[0.35, 0.75, 0.15]} />
);

/** Protein ức chế lac đang bám operator (toạ độ thật, dimer; trục x là trục
 *  DNA, thân protein ở phía +y, gốc toạ độ tại tâm đoạn operator). */
export const RepressorBoundPdb: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <PdbModel file="pdb-repressor-bound.glb.b64" scale={0.017} position={p} />
);

/** Protein ức chế lac đã gắn chất cảm ứng (vàng trong túi), rời operator. */
export const RepressorInducedPdb: React.FC<{ p: [number, number, number]; rotZ?: number }> =
  ({ p, rotZ = 0 }) => (
    <PdbModel file="pdb-repressor-induced.glb.b64" scale={0.017} position={p} rotation={[0.15, 0.3, rotZ]} />
  );

/** β-galactosidase thật (tetramer bốn chuỗi màu ngọc khác nhau). */
export const BetaGalPdb: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <PdbModel grain={4} file="pdb-betagal.glb.b64" scale={0.0105} position={p} rotation={[0.1, -0.4, 0]} />
);

/** Hemoglobin người thật (tetramer α2β2, hai màu chuỗi α/β). */
export const HemoglobinPdb: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <PdbModel file="pdb-hemoglobin.glb.b64" scale={0.016 * s} position={p} rotation={[0.25, -0.55, 0.1]} />
);

/** Sợi hemoglobin S thật: chuỗi đôi tetramer HbS xếp dọc sợi. */
export const HbsFiberPdb: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <PdbModel file="pdb-hbs-fiber.glb.b64" scale={0.0135 * s} position={p} rotation={[0.2, -0.4, 0.85]} />
);

/** Enzyme cắt giới hạn EcoRI thật (dimer), trục DNA chạy theo x local,
 *  thân enzyme phía +y nên xoay -90° quanh x để enzyme nằm sau DNA. */
export const EcoRiPdb: React.FC<{ p: [number, number, number]; s?: number; rotZ?: number }> =
  ({ p, s = 1, rotZ = 0 }) => (
    <PdbModel file="pdb-ecori.glb.b64" scale={0.017 * s} position={p} rotation={[-Math.PI / 2, 0, rotZ]} />
  );

/** DNA ligase thật ôm quanh chỗ đứt mạch, trục DNA theo x local. */
export const LigasePdb: React.FC<{ p?: [number, number, number]; s?: number }> =
  ({ p = [0, 0, 0], s = 1 }) => (
    <PdbModel file="pdb-ligase.glb.b64" scale={0.013 * s} position={p} rotation={[0.15, 0, 0]} />
  );

/** Hai mạch DNA hai sắc xanh để thấy đường quấn; bốn loại histone màu ấm */
const NUC_C = { dnaI: '#2272b8', dnaJ: '#8fc9ee', h3: '#e2a24a', h4: '#d9694f', h2a: '#cf6f98', h2b: '#f0cf6a' };
/** Nucleosome thật: DNA quấn quanh lõi histone, trục đĩa hướng ra người xem. */
export const NucleosomePdb: React.FC<{ p: [number, number, number]; s?: number; rot?: [number, number, number] }> =
  ({ p, s = 1, rot = [0.28, -0.35, 0.1] }) => (
    <PdbModel file="pdb-nucleosome.glb.b64" scale={0.03 * s} position={p} rotation={rot} grain={s < 0.45 ? 6.6 : s < 0.8 ? 4.8 : 3} nodeColor={NUC_C} />
  );
