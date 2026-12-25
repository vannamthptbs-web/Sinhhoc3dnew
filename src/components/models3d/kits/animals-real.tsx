/**
 * Thư viện động vật THẬT (quy tắc R5) — không tự nặn con vật nữa.
 * Nguồn: Objaverse (chỉ giấy phép "by" = CC BY 4.0 hoặc "cc0") và
 * BarramundiFish CC0 của Khronos. Mỗi con: giảm lưới ~8–20k tam giác,
 * texture 512–1024 webp, nén meshopt, < 600 KB, để dạng .glb.b64
 * (kênh đẩy code chỉ nhận UTF-8), tải lười khi mở bài, cache một lần.
 * Tác giả/đường dẫn/giấy phép từng mô hình: REAL_ANIMAL_SOURCES dưới
 * đây + public/models/animals/README.md + trang Nguồn mô hình 3D.
 *
 * Cách dùng:
 *   <RealAnimal id="frog" size={2.2} position={[0,0,0]} rotation={[0,0.4,0]} partId="frog" />
 * - size: chiều dài nhất của hộp bao sau chuẩn hoá (đơn vị cảnh).
 * - ground: true = đáy hộp bao chạm mặt phẳng y = position[1].
 * - opacity < 1: thân bán trong (vd chim thấy phổi/túi khí bên trong).
 * - flip: lật gương trục x (đổi hướng đầu) khi mô hình gốc quay ngược.
 */
import React, { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { Part } from '../engine';

import { REAL_ANIMAL_SOURCES } from './animals-sources';
export { REAL_ANIMAL_SOURCES };
export type { RealAnimalSource } from './animals-sources';

const byId = new Map(REAL_ANIMAL_SOURCES.map(s => [s.id, s]));
export const realAnimalSource = (id: string) => byId.get(id);

const _cache = new Map<string, Promise<THREE.Group>>();
export function loadAnimal(file: string): Promise<THREE.Group> {
  let p = _cache.get(file);
  if (!p) {
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    const url = `${import.meta.env.BASE_URL}models/animals/${file}?v=2`;
    p = fetch(url)
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.text(); })
      .then(b64 => {
        const bin = atob(b64.replace(/\s/g, ''));
        const buf = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
        return loader.parseAsync(buf.buffer, '');
      })
      .then(g => g.scene);
    p.catch(() => _cache.delete(file));
    _cache.set(file, p);
  }
  return p;
}

export interface RealAnimalProps {
  id: string;
  /** Chiều dài nhất sau chuẩn hoá (đơn vị cảnh), mặc định 2 */
  size?: number;
  position?: [number, number, number];
  /** Xoay thêm sau xoay mặc định của mô hình (radian) */
  rotation?: [number, number, number];
  /** Đáy chạm y của position (mặc định true) */
  ground?: boolean;
  opacity?: number;
  flip?: boolean;
  partId?: string;
  /** Nhân màu lên da (tạo thể màu khác của cùng loài) */
  tint?: string;
}

export const RealAnimal: React.FC<RealAnimalProps> = ({
  id, size = 2, position = [0, 0, 0], rotation = [0, 0, 0],
  ground = true, opacity = 1, flip = false, partId, tint,
}) => {
  const src = byId.get(id);
  const [scene, setScene] = useState<THREE.Group | null>(null);
  useEffect(() => {
    if (!src) return;
    let alive = true;
    loadAnimal(src.file).then(s => alive && setScene(s))
      .catch(err => console.warn('[animals-real] Không tải được', id, err));
    return () => { alive = false; };
  }, [src, id]);

  const node = useMemo(() => {
    if (!scene || !src) return null;
    const root = scene.clone(true);
    // Bỏ xương/animation phụ trợ giữ nguyên hình; giữ texture gốc.
    root.traverse(o => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = opacity >= 0.9;
      mesh.receiveShadow = opacity >= 0.9;
      if (tint) { const f = (m: THREE.Material) => { const c = m.clone() as THREE.MeshStandardMaterial; c.color.multiply(new THREE.Color(tint)); return c; }; mesh.material = Array.isArray(mesh.material) ? mesh.material.map(f) : f(mesh.material); }
      if (opacity < 1) {
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        const cloned = mats.map(m => {
          const c = (m as THREE.Material).clone();
          c.transparent = true;
          c.opacity = opacity;
          c.depthWrite = false;
          return c;
        });
        mesh.material = Array.isArray(mesh.material) ? cloned : cloned[0];
        mesh.renderOrder = 6;
      }
    });
    const inner = new THREE.Group();
    inner.rotation.set(...src.rotation);
    inner.add(root);
    const wrap = new THREE.Group();
    wrap.add(inner);
    // Chuẩn hoá: tâm hộp bao về gốc, chiều dài nhất = size, đáy về 0.
    const box = new THREE.Box3().setFromObject(wrap);
    const dims = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(dims.x, dims.y, dims.z) || 1;
    const s = size / maxDim;
    const center = box.getCenter(new THREE.Vector3());
    inner.position.set(-center.x, ground ? -box.min.y : -center.y, -center.z);
    wrap.scale.setScalar(s);
    if (flip) wrap.scale.x = -s;
    return wrap;
  }, [scene, src, size, ground, opacity, flip, tint]);

  if (!src || !node) return null;
  const el = (
    <group position={position} rotation={rotation}>
      <primitive object={node} />
    </group>
  );
  return partId ? <Part id={partId}>{el}</Part> : el;
};
