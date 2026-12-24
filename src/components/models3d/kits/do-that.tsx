import React, { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

/** Đồ vật quét ảnh thật của Poly Haven (CC0): giảm lưới, ảnh 512 webp, nén meshopt, tải lười. Nguồn ghi ở PROP_SOURCES và trang Nguồn mô hình 3D. */
export const PROP_SOURCES = [
  { id: 'croissant', nameVi: 'Bánh sừng bò', title: 'Croissant', url: 'https://polyhaven.com/a/croissant', usedIn: 'Sinh học 10 – Bài 1, Bài 22' },
  { id: 'wine_bottles_01', nameVi: 'Chai rượu vang', title: 'Wine Bottles 01', url: 'https://polyhaven.com/a/wine_bottles_01', usedIn: 'Sinh học 10 – Bài 22' },
  { id: 'wooden_cutting_board', nameVi: 'Thớt gỗ', title: 'Wooden Cutting Board', url: 'https://polyhaven.com/a/wooden_cutting_board', usedIn: 'Sinh học 10 – Bài 1, Bài 22' },
] as const;
export type PropId = (typeof PROP_SOURCES)[number]['id'];
const cache = new Map<string, Promise<THREE.Group>>();
const load = (id: string) => { let p = cache.get(id); if (!p) { const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); p = fetch(`${import.meta.env.BASE_URL}models/props/${id}.glb.b64`).then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.text(); }).then(t => { const s = atob(t.replace(/\s/g, '')), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return L.parseAsync(b.buffer, ''); }).then(g => g.scene); p.catch(() => cache.delete(id)); cache.set(id, p); } return p; };
/** size: chiều dài nhất (đơn vị cảnh); đáy đặt tại p; only: chỉ lấy một vật trong bộ (thứ tự theo trục x) */
export const PropReal: React.FC<{ id: PropId; size?: number; p?: [number, number, number]; rot?: [number, number, number]; ground?: boolean; box?: [number, number] }> = ({ id, size = 1, p = [0, 0, 0], rot = [0, 0, 0], ground = true, box }) => {
  const [sc, set] = useState<THREE.Group | null>(null);
  useEffect(() => { let on = true; load(id).then(s => on && set(s)).catch(e => console.warn('[do-that]', id, e)); return () => { on = false; }; }, [id]);
  const node = useMemo(() => { if (!sc) return null; const r = sc.clone(true); r.updateMatrixWorld(true); if (box) { r.traverse(o => { const m = o as THREE.Mesh; if (!m.isMesh || !m.geometry.index) return; const g = m.geometry.clone(), P = g.attributes.position, I = g.index!, v = new THREE.Vector3(), keep: number[] = []; for (let i = 0; i < I.count; i += 3) { let x = 0; for (let k = 0; k < 3; k++) x += v.fromBufferAttribute(P, I.getX(i + k)).applyMatrix4(m.matrixWorld).x / 3; if (x >= box[0] && x <= box[1]) keep.push(I.getX(i), I.getX(i + 1), I.getX(i + 2)); } g.setIndex(keep); g.boundingBox = null; const n = new Float32Array(keep.length * 3); keep.forEach((q, i) => { v.fromBufferAttribute(P, q); n.set([v.x, v.y, v.z], i * 3); }); const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.BufferAttribute(n, 3)); t.computeBoundingBox(); g.boundingBox = t.boundingBox; m.geometry = g; }); } r.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); const w = new THREE.Group(); w.add(r); const b = new THREE.Box3(); r.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox!.clone().applyMatrix4(m.matrixWorld)); } }); const d = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()); r.position.set(-c.x, ground ? -b.min.y : -c.y, -c.z); w.scale.setScalar(size / Math.max(d.x, d.y, d.z)); return w; }, [sc, size, ground, box?.[0], box?.[1]]);
  return node ? <group position={p} rotation={rot}><primitive object={node} /></group> : null;
};
