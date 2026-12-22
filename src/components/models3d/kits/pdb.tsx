import React, { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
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
 */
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
  /** Ẩn mesh theo tên nút */
  hideNodes?: string[];
}

export const PdbModel: React.FC<PdbModelProps> = ({
  file, scale, position = [0, 0, 0], rotation = [0, 0, 0], nodeOffsets, hideNodes,
}) => {
  const [scene, setScene] = useState<THREE.Group | null>(null);
  useEffect(() => {
    let alive = true;
    load(file).then(s => alive && setScene(s))
      .catch(err => console.warn('[pdb] Không tải được', file, err));
    return () => { alive = false; };
  }, [file]);
  const node = useMemo(() => {
    if (!scene) return null;
    const root = scene.clone(true);
    root.traverse(o => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const off = nodeOffsets?.[o.name];
      if (off) o.position.add(new THREE.Vector3(...off));
      if (hideNodes?.includes(o.name)) o.visible = false;
    });
    return root;
  }, [scene, nodeOffsets, hideNodes]);
  if (!node) return null;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <primitive object={node} />
    </group>
  );
};

/** Ribosome 70S thật: tiểu đơn vị bé tím, lớn xanh ngọc (đục), 3 tRNA
 *  A/P/E và mRNA ở giữa; tách nhẹ hai tiểu đơn vị để thấy tRNA bên trong. */
export const RibosomePdb: React.FC<{ p: [number, number, number]; split?: number }> = ({ p, split = 0 }) => {
  const offsets = useMemo(() => ({
    small: [-28 - split * 55, -18 - split * 30, -48 - split * 40] as [number, number, number],
    large: [24 + split * 45, 14 + split * 35, 42 + split * 35] as [number, number, number],
  }), [split]);
  return (
    <PdbModel file="pdb-ribosome70s.glb.b64" scale={0.0165} position={p}
      rotation={[0.15, -0.35, -1.25]} nodeOffsets={offsets} />
  );
};

/** tRNA tự do hình chữ L thật. */
export const TrnaPdb: React.FC<{ p: [number, number, number]; s?: number; rotZ?: number }> =
  ({ p, s = 1, rotZ = 0 }) => (
    <PdbModel file="pdb-trna.glb.b64" scale={0.021 * s} position={p} rotation={[0.2, 0.5, rotZ]} />
  );

/** RNA polymerase thật, màu theo tiểu đơn vị α/α/β/β′/ω. */
export const RnaPolymerasePdb: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <PdbModel file="pdb-rnap.glb.b64" scale={0.016} position={p} rotation={[0.35, 0.75, 0.15]} />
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
  <PdbModel file="pdb-betagal.glb.b64" scale={0.0105} position={p} rotation={[0.1, -0.4, 0]} />
);

/** Hemoglobin người thật (tetramer α2β2, hai màu chuỗi α/β). */
export const HemoglobinPdb: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <PdbModel file="pdb-hemoglobin.glb.b64" scale={0.016 * s} position={p} rotation={[0.25, -0.55, 0.1]} />
);

/** Sợi hemoglobin S thật: chuỗi đôi tetramer HbS xếp dọc sợi. */
export const HbsFiberPdb: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <PdbModel file="pdb-hbs-fiber.glb.b64" scale={0.0135 * s} position={p} rotation={[0.2, -0.4, 0.85]} />
);
