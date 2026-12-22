/**
 * Bộ dùng chung cho cơ quan 3D thật (GLB) + hình học loft tự dựng — đợt 3.
 *
 * GLB (public/models/*.glb.b64, giải mã base64 tại chỗ vì kênh đẩy code
 * chỉ nhận UTF-8; tải lười khi mở bài, cache một lần, mọi bản giai đoạn
 * dựng sẵn dùng chung hình học/vật liệu — chuyển giai đoạn không tạo
 * geometry/material mới):
 * - heart.glb.b64: tim HRA VH_M_Heart cắt phẳng mặt trán z = 0,046 m
 *   bằng boolean offline (manifold3d trim_by_plane), mặt cắt bịt kín
 *   thành nút *_cap riêng (vòng thành cơ, khoang vẫn mở); mạch lớn +
 *   động mạch vành từ VH_M_Blood_Vasculature_Heart (cùng hệ toạ độ),
 *   vành bị cắt theo cùng mặt phẳng; mảnh vụn đã loại. CC BY 4.0.
 * - airway.glb.b64: phổi + khí quản HRA VH_Male v1.4, bỏ sụn tiểu
 *   phế quản dạng mây điểm và rốn phổi chồng lớp. CC BY 4.0.
 * - body.glb.b64: da (bóng trong mờ) + hệ mạch toàn thân + gan + ruột
 *   non + thận trái + tim nguyên, cùng hệ toạ độ giải phẫu HRA nên
 *   đặt chồng là đúng vị trí. CC BY 4.0.
 * Xử lý: weld → simplify → meshopt (glTF Transform 4.5.1), mỗi file
 * ≤ 0,6 MB trước base64. Nguồn/giấy phép: trang Nguồn mô hình 3D.
 *
 * Hình học tự dựng (Loft/Membrane/Leaflet/TissueBlob): lưới loft theo
 * trục cong với bán kính thay đổi, màng tham số, lá van mỏng — không
 * dùng khối nguyên thủy trơn thay vật thật. Mọi geometry đều cache
 * theo khoá tham số, dùng chung cho các bản giai đoạn.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { Part, M, grainTexture } from '../engine';

export type V3 = [number, number, number];

/* ------------------------------------------------------------------ */
/* Vật liệu mô                                                         */
/* ------------------------------------------------------------------ */

let _grainClone: THREE.Texture | null = null;
function organGrain(): THREE.Texture {
  if (!_grainClone) {
    _grainClone = grainTexture().clone();
    _grainClone.repeat.set(1, 1);
    _grainClone.wrapS = _grainClone.wrapT = THREE.RepeatWrapping;
    _grainClone.needsUpdate = true;
  }
  return _grainClone;
}

export interface TissueOpts {
  c: string;
  rough?: number;
  /** Độ mờ (bóng người, phổi, vỏ cơ thể côn trùng…) */
  opacity?: number;
  /** Vân vòng mạch máu: hệ số sin theo uv.x (0 = không vân) */
  stripe?: number;
  /** Tần số noise loang màu theo toạ độ cục bộ của hình học */
  noiseScale?: number;
  /** Phát sáng nền nhẹ (mặc định 0,05) */
  emissive?: number;
  /** Mẫu bề mặt thủ tục trong shader: hàng vảy cá (loang lưng–bụng),
      da ếch ẩm loang đốm gồ ghề, đốt giun nhẵn bóng */
  pattern?: 'scales' | 'frog' | 'worm';
  /** Lớp bóng ẩm bề mặt (mặc định 0,55; da ẩm/vảy ướt ~0,9–1) */
  clearcoat?: number;
}

const _tissueCache = new Map<string, THREE.MeshPhysicalMaterial>();

/** Vật liệu mô ẩm: clearcoat + sheen + loang màu noise + bump hạt mịn */
export function tissueMaterial(opts: TissueOpts): THREE.MeshPhysicalMaterial {
  const rough = opts.rough ?? 0.44;
  const stripe = opts.stripe ?? 0;
  const noiseScale = opts.noiseScale ?? 90;
  const opacity = opts.opacity ?? 1;
  const emissive = opts.emissive ?? 0.045;
  const pattern = opts.pattern === 'scales' ? 1 : opts.pattern === 'frog' ? 2 : opts.pattern === 'worm' ? 3 : 0;
  const clearcoat = opts.clearcoat ?? 0.55;
  const key = [opts.c, rough, stripe.toFixed(2), noiseScale, opacity, emissive, pattern, clearcoat].join('|');
  const hit = _tissueCache.get(key);
  if (hit) return hit;

  const col = new THREE.Color(opts.c);
  const mat = new THREE.MeshPhysicalMaterial({
    color: col,
    roughness: rough,
    metalness: 0,
    clearcoat,
    clearcoatRoughness: 0.4,
    sheen: 0.5,
    sheenRoughness: 0.62,
    sheenColor: col.clone().lerp(new THREE.Color('#ffffff'), 0.35),
    ior: 1.38,
    envMapIntensity: 0.8,
    bumpMap: organGrain(),
    bumpScale: 0.35,
    emissive: col,
    emissiveIntensity: emissive,
    transparent: opacity < 1,
    opacity,
    // Không dùng blending cộng màu cho mô/mạch (chùm sáng cộng màu làm
    // cháy hình trên nền sáng): luôn trộn thường, alpha theo opacity
    blending: THREE.NormalBlending,
    depthWrite: opacity >= 0.92,
    side: THREE.DoubleSide,
  });
  mat.onBeforeCompile = shader => {
    shader.uniforms.uOrganNoiseScale = { value: noiseScale };
    shader.uniforms.uOrganStripe = { value: stripe };
    shader.uniforms.uOrganPattern = { value: pattern };
    shader.vertexShader =
      'varying vec3 vOrganPos;\nvarying vec2 vOrganUv;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvOrganPos = position;\nvOrganUv = uv;',
      );
    shader.fragmentShader =
      `varying vec3 vOrganPos;
       varying vec2 vOrganUv;
       uniform float uOrganNoiseScale;
       uniform float uOrganStripe;
       uniform float uOrganPattern;
       float organHash(vec3 p) {
         p = fract(p * 0.3183099 + vec3(0.1, 0.17, 0.13));
         p *= 17.0;
         return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
       }
       float organNoise(vec3 p) {
         vec3 i = floor(p);
         vec3 f = fract(p);
         f = f * f * (3.0 - 2.0 * f);
         return mix(
           mix(mix(organHash(i), organHash(i + vec3(1, 0, 0)), f.x),
               mix(organHash(i + vec3(0, 1, 0)), organHash(i + vec3(1, 1, 0)), f.x), f.y),
           mix(mix(organHash(i + vec3(0, 0, 1)), organHash(i + vec3(1, 0, 1)), f.x),
               mix(organHash(i + vec3(0, 1, 1)), organHash(i + vec3(1, 1, 1)), f.x), f.y),
           f.z);
       }
       float organFbm(vec3 p) {
         return organNoise(p) * 0.55 + organNoise(p * 2.13 + 5.2) * 0.3
              + organNoise(p * 4.41 + 9.7) * 0.15;
       }\n` +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
           float organN = organFbm(vOrganPos * uOrganNoiseScale);
           float organFiber = organFbm(vOrganPos * uOrganNoiseScale * 3.1 + 7.3);
           diffuseColor.rgb *= (0.84 + 0.32 * organN) * (0.93 + 0.14 * organFiber);
           if (uOrganStripe > 0.0) {
             diffuseColor.rgb *= 0.95 + 0.05 * sin(vOrganUv.x * uOrganStripe);
           }
           if (!gl_FrontFacing) diffuseColor.rgb *= vec3(0.8, 0.7, 0.7);
           // Mẫu bề mặt thủ tục (vảy cá / da ếch / đốt giun): màu +
           // gradient chiều cao cho pháp tuyến ở normal_fragment_maps
           vec2 organPatGrad = vec2(0.0);
           if (uOrganPattern > 0.5 && uOrganPattern < 1.5) {
             // Hàng vảy lệch nhau nửa vảy mỗi hàng; mép vảy tối,
             // giữa vảy bắt sáng; lưng sẫm xanh, bụng sáng kem
             vec2 sp = vec2(vOrganUv.x * 7.0, vOrganUv.y * 26.0);
             sp.x += mod(floor(sp.y), 2.0) * 0.5;
             vec2 cell = fract(sp) - 0.5;
             float sd = length(vec2(cell.x * 1.15, cell.y * 1.5));
             float edge = smoothstep(0.3, 0.5, sd);
             float grad = smoothstep(0.12, 0.95, vOrganPos.y);
             diffuseColor.rgb *= mix(vec3(1.6, 1.52, 1.3), vec3(0.5, 0.74, 0.8), grad);
             diffuseColor.rgb *= mix(1.14, 0.58, edge);
             organPatGrad = cell * (0.25 + 0.75 * edge);
           } else if (uOrganPattern > 1.5 && uOrganPattern < 2.5) {
             // Da ếch: đốm loang ô-liu sẫm trên nền xanh, hạt mịn
             // gồ ghề; mặt lưng (z âm) sẫm hơn mặt bụng
             float spot = organFbm(vOrganPos * 5.2 + 3.7);
             float blotch = smoothstep(0.5, 0.63, spot);
             diffuseColor.rgb *= mix(vec3(1.06, 1.04, 0.94), vec3(0.4, 0.48, 0.28), blotch);
             diffuseColor.rgb *= mix(0.82, 1.1, smoothstep(-0.35, 0.4, vOrganPos.z));
             float bumpN = organNoise(vOrganPos * 24.0);
             diffuseColor.rgb *= 0.9 + 0.2 * bumpN;
             organPatGrad = vec2(
               organNoise(vOrganPos * 24.0 + vec3(0.18, 0.0, 0.0)) - bumpN,
               organNoise(vOrganPos * 24.0 + vec3(0.0, 0.18, 0.0)) - bumpN) * 1.6;
           } else if (uOrganPattern > 2.5) {
             // Đốt giun: rãnh đốt nông, chỉ sẫm nhẹ ở ranh giới đốt,
             // bề mặt nhẵn ẩm (bóng do clearcoat, không gợn sâu khô)
             float segF = fract(vOrganUv.x * 3.89 + 0.25);
             float groove = smoothstep(0.0, 0.16, segF) * (1.0 - smoothstep(0.84, 1.0, segF));
             diffuseColor.rgb *= 0.9 + 0.12 * groove;
             diffuseColor.rgb *= 0.96 + 0.07 * organNoise(vOrganPos * 16.0);
             organPatGrad = vec2((groove - 0.5) * 0.22, 0.0);
           }`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
           roughnessFactor = clamp(roughnessFactor + (organN - 0.5) * 0.18, 0.08, 1.0);`,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
           // Gồ ghề thủ tục của vảy/da/đốt: nghiêng pháp tuyến theo
           // gradient mẫu (xấp xỉ không gian nhìn, biên độ nhỏ)
           normal = normalize(normal + vec3(organPatGrad, 0.0) * 0.38);`,
        );
  };
  mat.customProgramCacheKey = () => 'organ-tissue-v3';
  _tissueCache.set(key, mat);
  return mat;
}

/* ------------------------------------------------------------------ */
/* Tải GLB lười + cache                                                */
/* ------------------------------------------------------------------ */

const _sceneCache = new Map<string, Promise<THREE.Group>>();

function loadOrganScene(url: string): Promise<THREE.Group> {
  let p = _sceneCache.get(url);
  if (!p) {
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    // File .b64: GLB mã hoá base64 (kênh đẩy code chỉ nhận UTF-8);
    // tải lười rồi giải mã tại chỗ.
    const load = url.endsWith('.b64')
      ? fetch(url).then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.text(); })
          .then(b64 => {
            const bin = atob(b64.replace(/\s/g, ''));
            const buf = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
            return loader.parseAsync(buf.buffer, '');
          })
      : loader.loadAsync(url);
    p = load.then(gltf => {
      const scene = gltf.scene;
      // GLB cơ quan thường không có UV: sinh UV chiếu từ vị trí cho bump hạt
      scene.traverse(o => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const geo = mesh.geometry as THREE.BufferGeometry;
        if (!geo.attributes.uv && geo.attributes.position) {
          const pos = geo.attributes.position as THREE.BufferAttribute;
          const uv = new Float32Array(pos.count * 2);
          for (let i = 0; i < pos.count; i++) {
            uv[i * 2] = pos.getX(i) * 24 + pos.getZ(i) * 8;
            uv[i * 2 + 1] = pos.getY(i) * 24 + pos.getZ(i) * 6;
          }
          geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
        }
      });
      return scene;
    });
    // Lỗi tải thì bỏ cache để lần mở sau thử lại
    p.catch(() => _sceneCache.delete(url));
    _sceneCache.set(url, p);
  }
  return p;
}

function useOrganScene(url: string): THREE.Group | null {
  const [scene, setScene] = useState<THREE.Group | null>(null);
  useEffect(() => {
    let alive = true;
    loadOrganScene(url)
      .then(s => alive && setScene(s))
      .catch(err => console.warn('[organ] Không tải được GLB', url, err));
    return () => { alive = false; };
  }, [url]);
  return scene;
}

/* ------------------------------------------------------------------ */
/* Cơ quan GLB, bọc theo part id                                       */
/* ------------------------------------------------------------------ */

export interface OrganPartStyle {
  /** Part id của bài học; null = hiện nhưng không bấm, không chặn bấm */
  id: string | null;
  c: string;
  rough?: number;
  opacity?: number;
  noiseScale?: number;
  /** Phát sáng nền (mạch đỏ/xanh rõ nét hơn trên bóng trong mờ) */
  emissive?: number;
  /** Ẩn hẳn mesh: mảnh mạch bị mặt cắt phẳng chặt cụt (vành), thay bằng
      mạch loft loe nối liền dựng tay trong HeartDetails */
  hide?: boolean;
}

export interface OrganGLBProps {
  url: string;
  /** Ánh xạ tên nút GLB -> bộ phận của bài (hàm hằng, định nghĩa ngoài component) */
  mapPart: (nodeName: string) => OrganPartStyle;
  /** Tâm hộp bao của GLB (toạ độ gốc file) để đưa về gốc cảnh */
  center: V3;
  /** Hệ số phóng từ đơn vị GLB sang đơn vị cảnh */
  scale: number;
  /** Dịch thêm sau khi căn tâm (đơn vị cảnh) */
  offset?: V3;
  /** Xoay toàn bộ cơ quan (radian) */
  rotation?: V3;
  /** Nhịp đập nhẹ (biên độ co bóp, 0 = tĩnh) */
  beatAmp?: number;
  /** Chi tiết thủ công vẽ trong toạ độ gốc GLB (van, dây chằng, lòng mạch…) */
  children?: React.ReactNode;
  /** Gộp mọi mesh bấm được vào một part id (vd tim thú ở GĐ4 dùng id 'double'
      thay cho atrium/ventricle của GĐ1, vì part theo giai đoạn) */
  partOverride?: string;
  /** Cắt bỏ phần hình học dưới cao độ này (toạ độ gốc GLB, mét):
      đỉnh dưới mặt cắt được ép về mặt cắt trên bản sao hình học
      (cache dùng chung mọi bản giai đoạn preload), hộp bao co lại
      đúng phần còn hiện để camera tự fit không bị chân dài kéo xa.
      Dùng cho GĐ2: phóng thân trên, cắt chân dưới gối. */
  cropBelowY?: number;
  /** Cắt bỏ phần hình học phía trước mặt phẳng z này (toạ độ gốc GLB,
      mét), xén thật từng tam giác như cropBelowY: mặt cắt phẳng gọn,
      thấy lòng cơ quan rỗng bên trong (vd bàng quang cắt mặt trước
      thấy nước tiểu, bài 13 GĐ3). */
  cropFrontZ?: number;
  /** Chỉ giữ tam giác có tâm nằm trong hộp này (toạ độ gốc GLB, mét):
      cắt cẳng tay/bàn tay thật từ body.glb cho bài 11. Cache dùng chung. */
  cropBox?: { min: V3; max: V3 };
  /** Nhân độ mờ mọi bộ phận (vd phổi GĐ2 hơi trong để không che tim) */
  opacityScale?: number;
}

/* Bản sao hình học đã xén theo mặt phẳng trục (toạ độ gốc GLB):
   axis 'y' giữ phần trên cut (cắt chân), axis 'z' giữ phần sau cut
   (cắt mặt trước cơ quan rỗng). Cache theo uuid hình học gốc + mặt cắt:
   các bản giai đoạn preload dùng chung một bản sao, không tạo hình học
   mới khi chuyển cảnh. */
const _cropCache = new Map<string, THREE.BufferGeometry>();
function croppedGeometry(mesh: THREE.Mesh, cut: number, axis: 'y' | 'z' = 'y'): THREE.BufferGeometry {
  const src = mesh.geometry as THREE.BufferGeometry;
  const key = `${src.uuid}|clip|${axis}|${cut}`;
  const hit = _cropCache.get(key);
  if (hit) return hit;
  const pos = src.attributes.position as THREE.BufferAttribute;
  const uv = src.attributes.uv as THREE.BufferAttribute | undefined;
  const idx = src.index;
  const m = new THREE.Matrix4().compose(mesh.position, mesh.quaternion, mesh.scale);
  const inv = m.clone().invert();
  type Vtx = { p: THREE.Vector3; uv: [number, number] };
  const vertex = (i: number): Vtx => ({
    p: new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)).applyMatrix4(m),
    uv: uv ? [uv.getX(i), uv.getY(i)] : [0, 0],
  });
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const weld = new Map<string, number>();
  const push = (v: Vtx) => {
    const local = v.p.clone().applyMatrix4(inv);
    const key = [local.x, local.y, local.z].map(n => n.toFixed(6)).join(',');
    let n = weld.get(key);
    if (n === undefined) {
      n = positions.length / 3;
      weld.set(key, n);
      positions.push(local.x, local.y, local.z);
      uvs.push(v.uv[0], v.uv[1]);
    }
    indices.push(n);
  };
  const triCount = Math.floor((idx ? idx.count : pos.count) / 3);
  for (let t = 0; t < triCount; t++) {
    let poly = [0, 1, 2].map(k => vertex(idx ? idx.getX(t * 3 + k) : t * 3 + k));
    // Sutherland–Hodgman với mặt phẳng trục = cut: xén thật từng tam
    // giác, không ép đỉnh xuống mặt cắt nên không sinh nắp bịt đầu chi.
    const inside = (p: THREE.Vector3) => (axis === 'y' ? p.y >= cut : p.z <= cut);
    const clipped: Vtx[] = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      const aIn = inside(a.p), bIn = inside(b.p);
      if (aIn) clipped.push(a);
      if (aIn !== bIn) {
        const u = (cut - a.p[axis]) / (b.p[axis] - a.p[axis]);
        clipped.push({
          p: a.p.clone().lerp(b.p, u),
          uv: [a.uv[0] + (b.uv[0] - a.uv[0]) * u, a.uv[1] + (b.uv[1] - a.uv[1]) * u],
        });
      }
    }
    poly = clipped;
    for (let i = 1; i + 1 < poly.length; i++) {
      push(poly[0]); push(poly[i]); push(poly[i + 1]);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  _cropCache.set(key, geo);
  return geo;
}

/* Hình học chỉ gồm tam giác có tâm trong hộp cắt (toạ độ gốc GLB).
   Thuộc tính sao chép dạng float đã giải lượng tử; cache theo hộp. */
const _boxCache = new Map<string, THREE.BufferGeometry>();
function boxedGeometry(mesh: THREE.Mesh, box: { min: V3; max: V3 }): THREE.BufferGeometry {
  const src = mesh.geometry as THREE.BufferGeometry;
  const key = `${src.uuid}|box|${box.min.join(',')}|${box.max.join(',')}`;
  const hit = _boxCache.get(key);
  if (hit) return hit;
  const pos = src.attributes.position as THREE.BufferAttribute;
  const m = new THREE.Matrix4().compose(mesh.position, mesh.quaternion, mesh.scale);
  const idx = src.index;
  const triCount = Math.floor((idx ? idx.count : pos.count) / 3);
  const vi = (t: number, k: number) => (idx ? idx.getX(t * 3 + k) : t * 3 + k);
  const v = new THREE.Vector3();
  const keep: number[] = [];
  for (let t = 0; t < triCount; t++) {
    let cx = 0, cy = 0, cz = 0;
    for (let k = 0; k < 3; k++) {
      const i = vi(t, k);
      v.set(pos.getX(i), pos.getY(i), pos.getZ(i)).applyMatrix4(m);
      cx += v.x / 3; cy += v.y / 3; cz += v.z / 3;
    }
    if (cx >= box.min[0] && cx <= box.max[0] && cy >= box.min[1] && cy <= box.max[1] && cz >= box.min[2] && cz <= box.max[2]) keep.push(t);
  }
  // Hàn đỉnh trùng vị trí rồi mới tính pháp tuyến: lưới cắt (tay thật)
  // mượt như lưới gốc, không răng cưa từng mặt tam giác.
  const weld = new Map<string, number>();
  const remap: number[] = [];
  const uniq: number[] = [];
  keep.forEach(t => {
    for (let k = 0; k < 3; k++) {
      const i = vi(t, k);
      const key = `${pos.getX(i).toFixed(5)},${pos.getY(i).toFixed(5)},${pos.getZ(i).toFixed(5)}`;
      let n = weld.get(key);
      if (n === undefined) { n = uniq.length; weld.set(key, n); uniq.push(i); }
      remap.push(n);
    }
  });
  const geo = new THREE.BufferGeometry();
  for (const name of Object.keys(src.attributes)) {
    if (name === 'normal') continue;
    const attr = src.attributes[name] as THREE.BufferAttribute;
    const out = new Float32Array(uniq.length * attr.itemSize);
    uniq.forEach((i, n) => {
      for (let c = 0; c < attr.itemSize; c++) {
        const val = c === 0 ? attr.getX(i) : c === 1 ? attr.getY(i) : c === 2 ? attr.getZ(i) : attr.getW(i);
        out[n * attr.itemSize + c] = val;
      }
    });
    geo.setAttribute(name, new THREE.BufferAttribute(out, attr.itemSize));
  }
  geo.setIndex(remap);
  geo.computeVertexNormals();
  _boxCache.set(key, geo);
  return geo;
}

export const OrganGLB: React.FC<OrganGLBProps> = ({
  url, mapPart, center, scale, offset = [0, 0, 0], rotation = [0, 0, 0], beatAmp = 0, children, partOverride,
  cropBelowY, cropFrontZ, cropBox, opacityScale = 1,
}) => {
  const scene = useOrganScene(url);
  const rootRef = useRef<THREE.Group>(null);

  // Clone dùng chung hình học; tách mesh theo part id, giữ biến đổi thế giới.
  // Vật liệu lấy từ cache dùng chung nên các bản giai đoạn không tạo mới.
  const partGroups = useMemo(() => {
    if (!scene) return null;
    const root = scene.clone(true);
    root.updateMatrixWorld(true);
    const invRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
    const groups = new Map<string, THREE.Mesh[]>();
    const loose: THREE.Mesh[] = [];
    const meshes: THREE.Mesh[] = [];
    root.traverse(o => {
      if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh);
    });
    for (const mesh of meshes) {
      const style = mapPart(mesh.name);
      if (style.hide) continue;
      const m = new THREE.Matrix4().multiplyMatrices(invRoot, mesh.matrixWorld);
      m.decompose(mesh.position, mesh.quaternion, mesh.scale);
      if (cropBelowY !== undefined) {
        const geo = mesh.geometry as THREE.BufferGeometry;
        if (!geo.boundingBox) geo.computeBoundingBox();
        const bb = geo.boundingBox!.clone().applyMatrix4(m);
        if (bb.min.y < cropBelowY) mesh.geometry = croppedGeometry(mesh, cropBelowY);
      }
      if (cropFrontZ !== undefined) {
        const geo = mesh.geometry as THREE.BufferGeometry;
        if (!geo.boundingBox) geo.computeBoundingBox();
        const bb = geo.boundingBox!.clone().applyMatrix4(m);
        if (bb.max.z > cropFrontZ) mesh.geometry = croppedGeometry(mesh, cropFrontZ, 'z');
      }
      if (cropBox) { mesh.geometry = boxedGeometry(mesh, cropBox); mesh.frustumCulled = false; }
      const opacity = (style.opacity ?? 1) * opacityScale;
      mesh.material = tissueMaterial({
        c: style.c, rough: style.rough, opacity, noiseScale: style.noiseScale,
        emissive: style.emissive,
      });
      const ghost = opacity < 0.55;
      mesh.castShadow = !ghost;
      mesh.receiveShadow = !ghost;
      if (ghost) mesh.renderOrder = 6;
      if (style.id) {
        const gid = partOverride ?? style.id;
        const arr = groups.get(gid) ?? [];
        arr.push(mesh);
        groups.set(gid, arr);
      } else {
        // Bộ phận nền (da trong mờ, tim trong bóng người…): không chặn bấm
        mesh.raycast = () => null;
        loose.push(mesh);
      }
    }
    return { groups: [...groups.entries()], loose };
    // mapPart là hàm hằng của từng cơ quan (định nghĩa ngoài component)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene]);

  useFrame(({ clock }) => {
    const root = rootRef.current;
    if (!root || beatAmp <= 0) return;
    const s = 1 + beatAmp * Math.pow(Math.max(0, Math.sin(clock.getElapsedTime() * 4.4)), 3);
    root.scale.setScalar(s);
  });

  return (
    <group ref={rootRef} position={offset} rotation={rotation}>
      <group
        scale={scale}
        position={[-center[0] * scale, -center[1] * scale, -center[2] * scale]}
      >
        {partGroups?.groups.map(([id, meshes]) => (
          <Part key={id} id={id}>
            {meshes.map(mesh => (
              <primitive key={mesh.uuid} object={mesh} dispose={null} />
            ))}
          </Part>
        ))}
        {partGroups?.loose.map(mesh => (
          <primitive key={mesh.uuid} object={mesh} dispose={null} />
        ))}
        {children}
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Hình học loft tự dựng (cache dùng chung)                            */
/* ------------------------------------------------------------------ */

const _geoCache = new Map<string, THREE.BufferGeometry>();
function cachedGeo(key: string, build: () => THREE.BufferGeometry): THREE.BufferGeometry {
  const hit = _geoCache.get(key);
  if (hit) return hit;
  const geo = build();
  _geoCache.set(key, geo);
  return geo;
}

/** Nhiễu hữu cơ xác định theo vị trí (không dùng Math.random) */
function organNoise3(x: number, y: number, z: number, seed: number): number {
  return (
    Math.sin(x * 3.1 + seed + y * 2.3) * 0.5 +
    Math.sin(y * 4.7 - seed + z * 3.9) * 0.3 +
    Math.sin(z * 6.3 + x * 2.9 + seed * 1.7) * 0.2
  );
}

export interface LoftProps {
  /** Điểm trục cong */
  pts: V3[];
  /** Bán kính tại từng điểm trục: số (tròn) hoặc [ngang, dọc] (elip) */
  radii: (number | [number, number])[];
  c: string;
  o?: number;
  rough?: number;
  /** Số đoạn dọc trục */
  seg?: number;
  /** Số đoạn quanh trục */
  radial?: number;
  /** Góc bắt đầu / độ dài cung quanh trục (mặc định trọn vòng);
      cung hở = vỏ cắt mở nhìn vào khoang, mép cắt có viền thành */
  thetaStart?: number;
  thetaLength?: number;
  capStart?: boolean;
  capEnd?: boolean;
  /** Biên độ sóng hữu cơ bề mặt (tỉ lệ bán kính) */
  noise?: number;
  seed?: number;
  /** Gợn phân đốt dọc trục: biên độ + số gợn */
  ridge?: [number, number];
  /** Màu viền mép cắt (khi cung hở) */
  rimC?: string;
  /** Vân vòng mạch máu */
  stripe?: number;
  /** Mẫu bề mặt thủ tục: vảy cá / da ếch / đốt giun */
  pattern?: 'scales' | 'frog' | 'worm';
  /** Lớp bóng ẩm bề mặt */
  clearcoat?: number;
}

function loftGeometry(p: LoftProps): { body: THREE.BufferGeometry; rims: THREE.BufferGeometry[] } {
  const seg = p.seg ?? 56;
  const radial = p.radial ?? 22;
  const thetaStart = p.thetaStart ?? 0;
  const thetaLength = p.thetaLength ?? Math.PI * 2;
  const closed = thetaLength >= Math.PI * 2 - 0.001;
  const curve = new THREE.CatmullRomCurve3(p.pts.map(q => new THREE.Vector3(...q)));
  const radii = p.radii.map(r => (Array.isArray(r) ? r : [r, r] as [number, number]));
  const radiusAt = (u: number): [number, number] => {
    const x = u * (radii.length - 1);
    const i = Math.min(radii.length - 2, Math.floor(x));
    const f = x - i;
    const s = f * f * (3 - 2 * f);
    return [
      radii[i][0] + (radii[i + 1][0] - radii[i][0]) * s,
      radii[i][1] + (radii[i + 1][1] - radii[i][1]) * s,
    ];
  };
  // Khung song song dọc trục (parallel transport) để mặt cắt không xoắn
  const frames: { c: THREE.Vector3; n: THREE.Vector3; b: THREE.Vector3; t: THREE.Vector3 }[] = [];
  let normal = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i <= seg; i++) {
    const u = i / seg;
    const c = curve.getPointAt(u);
    const t = curve.getTangentAt(u).normalize();
    normal = normal.clone().sub(t.clone().multiplyScalar(normal.dot(t)));
    if (normal.lengthSq() < 1e-6) normal = new THREE.Vector3(0, 1, 0).sub(t.clone().multiplyScalar(t.y));
    normal.normalize();
    const b = new THREE.Vector3().crossVectors(t, normal).normalize();
    frames.push({ c, n: normal.clone(), b, t });
  }
  const ringPts: THREE.Vector3[][] = [];
  const positions: number[] = [];
  const uvs: number[] = [];
  const cols = closed ? radial : radial + 1;
  for (let i = 0; i <= seg; i++) {
    const u = i / seg;
    const { c, n, b } = frames[i];
    let [rx, ry] = radiusAt(u);
    if (p.ridge) {
      const g = 1 + p.ridge[0] * Math.sin(u * p.ridge[1] * Math.PI * 2);
      rx *= g; ry *= g;
    }
    const ring: THREE.Vector3[] = [];
    for (let j = 0; j < cols; j++) {
      const th = thetaStart + (j / radial) * thetaLength;
      const dir = n.clone().multiplyScalar(Math.cos(th)).add(b.clone().multiplyScalar(Math.sin(th)));
      const rr = 1 + (p.noise ?? 0) * organNoise3(c.x * 2 + Math.cos(th), c.y * 2 + Math.sin(th), c.z * 2 + u * 3, p.seed ?? 1);
      const v = c.clone()
        .add(n.clone().multiplyScalar(Math.cos(th) * rx * rr))
        .add(b.clone().multiplyScalar(Math.sin(th) * ry * rr));
      ring.push(v);
      positions.push(v.x, v.y, v.z);
      uvs.push(u * Math.max(1, curve.getLength() * 2.2), j / radial);
      void dir;
    }
    ringPts.push(ring);
  }
  const index: number[] = [];
  for (let i = 0; i < seg; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * cols + j;
      const b2 = i * cols + ((j + 1) % cols);
      const c2 = (i + 1) * cols + j;
      const d = (i + 1) * cols + ((j + 1) % cols);
      index.push(a, c2, b2, b2, c2, d);
    }
  }
  // Nắp đầu/cuối: quạt về điểm tâm lùi nhẹ vào trong (đầu bo, không đĩa phẳng)
  const addCap = (ring: THREE.Vector3[], center: THREE.Vector3, tangent: THREE.Vector3, flip: boolean) => {
    const base = positions.length / 3;
    const apex = center.clone().add(tangent);
    positions.push(apex.x, apex.y, apex.z);
    uvs.push(0, 0.5);
    ring.forEach(v => { positions.push(v.x, v.y, v.z); uvs.push(0, 0); });
    for (let j = 0; j < radial; j++) {
      const a = base + 1 + j;
      const b2 = base + 1 + ((j + 1) % cols);
      if (flip) index.push(base, b2, a); else index.push(base, a, b2);
    }
  };
  if (p.capStart !== false && closed) {
    const f0 = frames[0];
    addCap(ringPts[0], f0.c, f0.t.clone().multiplyScalar(-radiusAt(0)[0] * 0.55), true);
  }
  if (p.capEnd !== false && closed) {
    const f1 = frames[seg];
    addCap(ringPts[seg], f1.c, f1.t.clone().multiplyScalar(radiusAt(1)[0] * 0.55), false);
  }
  const body = new THREE.BufferGeometry();
  body.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  body.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  body.setIndex(index);
  body.computeVertexNormals();

  // Viền mép cắt: ống mỏng chạy dọc hai mép cung hở (thấy độ dày thành)
  const rims: THREE.BufferGeometry[] = [];
  if (!closed) {
    for (const j of [0, radial]) {
      const edge = ringPts.map(ring => ring[j]);
      const rimCurve = new THREE.CatmullRomCurve3(edge);
      const rimR = Math.max(0.014, radiusAt(0.5)[0] * 0.14);
      rims.push(new THREE.TubeGeometry(rimCurve, seg, rimR, 8, false));
    }
  }
  return { body, rims };
}

/** Ống/vỏ loft theo trục cong: mạch máu loe đầu, thân động vật, chân đốt,
    tim cá/ếch cắt mở (thetaLength < 2π), ruột, khí quản tự dựng… */
export const Loft: React.FC<LoftProps> = props => {
  const key = useMemo(() => 'loft|' + JSON.stringify([
    props.pts, props.radii, props.seg, props.radial, props.thetaStart,
    props.thetaLength, props.capStart, props.capEnd, props.noise, props.seed, props.ridge,
  ]), [JSON.stringify(props.pts), JSON.stringify(props.radii), props.seg, props.radial,
    props.thetaStart, props.thetaLength, props.capStart, props.capEnd, props.noise, props.seed,
    JSON.stringify(props.ridge)]);
  const { body, rims } = useMemo(() => {
    const hit = _geoCache.get(key);
    if (hit) return hit as unknown as { body: THREE.BufferGeometry; rims: THREE.BufferGeometry[] };
    const built = loftGeometry(props);
    _geoCache.set(key, built as unknown as THREE.BufferGeometry);
    return built;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const mat = tissueMaterial({
    c: props.c, rough: props.rough ?? 0.46, opacity: props.o ?? 1,
    stripe: props.stripe ?? 0, noiseScale: 2.6,
    pattern: props.pattern, clearcoat: props.clearcoat,
  });
  const rimMat = tissueMaterial({ c: props.rimC ?? props.c, rough: 0.6, noiseScale: 2.6 });
  return (
    <group>
      <mesh geometry={body} material={mat} castShadow={(props.o ?? 1) > 0.55} receiveShadow />
      {rims.map((g, i) => (
        <mesh key={i} geometry={g} material={rimMat} castShadow receiveShadow />
      ))}
    </group>
  );
};

/** Màng tham số mỏng: cánh, vây, lá mang, màng phổi tự dựng */
export const Membrane: React.FC<{
  origin: V3;
  axisU: V3;
  axisV: V3;
  width: number;
  length: number;
  c: string;
  o?: number;
  rough?: number;
  /** Thu hẹp dần về đầu xa (0–1) */
  taper?: number;
  /** Độ cong phồng giữa màng */
  curl?: number;
  /** Độ uốn dọc chiều dài */
  bend?: number;
  seed?: number;
  clearcoat?: number;
}> = props => {
  const key = 'membrane|' + JSON.stringify([props.origin, props.axisU, props.axisV, props.width, props.length, props.taper, props.curl, props.bend, props.seed]);
  const geo = cachedGeo(key, () => {
    const U = new THREE.Vector3(...props.axisU).normalize();
    const V = new THREE.Vector3(...props.axisV).normalize();
    const N = new THREE.Vector3().crossVectors(U, V).normalize();
    const O = new THREE.Vector3(...props.origin);
    const nu = 18, nv = 14;
    const positions: number[] = []; const uvs: number[] = []; const index: number[] = [];
    for (let j = 0; j <= nv; j++) {
      const v = j / nv;
      const w = props.width * (1 - (props.taper ?? 0) * v) * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, v * 1.15)));
      for (let i = 0; i <= nu; i++) {
        const u = i / nu;
        const p = O.clone()
          .add(U.clone().multiplyScalar((u - 0.5) * w))
          .add(V.clone().multiplyScalar(v * props.length))
          .add(N.clone().multiplyScalar(
            (props.curl ?? 0.06) * Math.sin(Math.PI * u) * Math.sin(Math.PI * v * 0.72) +
            (props.bend ?? 0) * v * v +
            0.012 * organNoise3(u * 3, v * 3, props.seed ?? 2, props.seed ?? 2),
          ));
        positions.push(p.x, p.y, p.z);
        uvs.push(u * 2, v * 2);
      }
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + 1, c2 = a + nu + 1, d = c2 + 1;
      index.push(a, c2, b, b, c2, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  });
  const mat = tissueMaterial({ c: props.c, rough: props.rough ?? 0.5, opacity: props.o ?? 1, noiseScale: 3.2, clearcoat: props.clearcoat });
  return <mesh geometry={geo} material={mat} castShadow={(props.o ?? 1) > 0.55} receiveShadow />;
};

/** Lá van mỏng: quạt từ vòng van về mép tự do, phồng nhẹ như lá van thật */
export const Leaflet: React.FC<{
  center: V3;
  axisU: V3;
  axisV: V3;
  radius: number;
  angleStart: number;
  angleEnd: number;
  /** Mép tự do lùi về phía thất (theo pháp tuyến vòng van) */
  depth: number;
  c?: string;
  o?: number;
}> = props => {
  const key = 'leaflet|' + JSON.stringify(props);
  const geo = cachedGeo(key, () => {
    const U = new THREE.Vector3(...props.axisU).normalize();
    const V = new THREE.Vector3(...props.axisV).normalize();
    const N = new THREE.Vector3().crossVectors(U, V).normalize();
    const C = new THREE.Vector3(...props.center);
    const na = 16, nr = 8;
    const positions: number[] = []; const uvs: number[] = []; const index: number[] = [];
    for (let j = 0; j <= nr; j++) {
      const r = j / nr; // 0 = vòng van, 1 = mép tự do gần tâm
      for (let i = 0; i <= na; i++) {
        const a = props.angleStart + (i / na) * (props.angleEnd - props.angleStart);
        const rad = props.radius * (1 - r * 0.92);
        const p = C.clone()
          .add(U.clone().multiplyScalar(Math.cos(a) * rad))
          .add(V.clone().multiplyScalar(Math.sin(a) * rad))
          .add(N.clone().multiplyScalar(-props.depth * r * r + props.radius * 0.07 * Math.sin(Math.PI * r) * Math.sin(Math.PI * (i / na))));
        positions.push(p.x, p.y, p.z);
        uvs.push(i / na, r);
      }
    }
    for (let j = 0; j < nr; j++) for (let i = 0; i < na; i++) {
      const a = j * (na + 1) + i, b = a + 1, c2 = a + na + 1, d = c2 + 1;
      index.push(a, b, c2, b, d, c2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  });
  const mat = tissueMaterial({ c: props.c ?? '#dfc491', rough: 0.34, opacity: props.o ?? 0.96, noiseScale: 14 });
  return <mesh geometry={geo} material={mat} castShadow receiveShadow />;
};

/** Khối mô hữu cơ nhỏ (mỡ quanh tim, thể mỡ côn trùng, mắt kép):
    lưới tham số biến dạng nhiễu + dẹt bất đối xứng, không phải bi trơn */
export const TissueBlob: React.FC<{
  p: V3;
  r: number;
  c: string;
  o?: number;
  s?: V3;
  rot?: V3;
  seed?: number;
  rough?: number;
}> = props => {
  const seed = props.seed ?? 3;
  const key = `blob|${props.r}|${seed}`;
  const geo = cachedGeo(key, () => {
    const nu = 26, nv = 18;
    const positions: number[] = []; const uvs: number[] = []; const index: number[] = [];
    for (let j = 0; j <= nv; j++) {
      const phi = (j / nv) * Math.PI;
      for (let i = 0; i <= nu; i++) {
        const th = (i / nu) * Math.PI * 2;
        const dir = new THREE.Vector3(Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th));
        const rr = props.r * (1 + 0.16 * organNoise3(dir.x * 1.6, dir.y * 1.6, dir.z * 1.6, seed));
        const p = dir.multiplyScalar(rr);
        positions.push(p.x, p.y, p.z);
        uvs.push(i / nu * 3, j / nv * 3);
      }
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + 1, c2 = a + nu + 1, d = c2 + 1;
      index.push(a, c2, b, b, c2, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  });
  const mat = tissueMaterial({ c: props.c, rough: props.rough ?? 0.52, opacity: props.o ?? 1, noiseScale: 3.4 });
  return (
    <mesh geometry={geo} material={mat} position={props.p} scale={props.s} rotation={props.rot}
      castShadow={(props.o ?? 1) > 0.55} receiveShadow />
  );
};

/** Đầu mạch cắt hở: vành thành mạch + lòng mạch lõm tối bên trong */
export const Lumen: React.FC<{
  center: V3;
  normal: V3;
  radius: number;
  wallC: string;
  lumenC: string;
}> = props => {
  const key = 'lumen|' + JSON.stringify(props);
  const geo = cachedGeo(key, () => {
    const N = new THREE.Vector3(...props.normal).normalize();
    const U = new THREE.Vector3(0, 1, 0).cross(N).lengthSq() < 0.01
      ? new THREE.Vector3(1, 0, 0)
      : new THREE.Vector3(0, 1, 0).cross(N).normalize();
    const V = new THREE.Vector3().crossVectors(N, U).normalize();
    const C = new THREE.Vector3(...props.center);
    // Hồ sơ mặt cắt: vành ngoài -> mép trong -> lòng lõm dần về tâm
    const profile: [number, number][] = [
      [1.06, -0.34], [1.0, 0], [0.84, -0.1], [0.62, -0.34], [0.34, -0.52], [0.02, -0.6],
    ];
    const na = 28;
    const positions: number[] = []; const uvs: number[] = []; const index: number[] = [];
    profile.forEach(([rr, dd], j) => {
      for (let i = 0; i <= na; i++) {
        const a = (i / na) * Math.PI * 2;
        const p = C.clone()
          .add(U.clone().multiplyScalar(Math.cos(a) * rr * props.radius))
          .add(V.clone().multiplyScalar(Math.sin(a) * rr * props.radius))
          .add(N.clone().multiplyScalar(dd * props.radius));
        positions.push(p.x, p.y, p.z);
        uvs.push(i / na, j / (profile.length - 1));
      }
    });
    // Hai nhóm vật liệu: 2 dải ngoài = vành thành mạch sáng màu,
    // các dải trong = lòng mạch lõm tối — đầu cắt hở, không phải đĩa đặc
    const bandIndex: number[][] = profile.slice(0, -1).map(() => []);
    for (let j = 0; j < profile.length - 1; j++) for (let i = 0; i < na; i++) {
      const a = j * (na + 1) + i, b = a + 1, c2 = a + na + 1, d = c2 + 1;
      bandIndex[j].push(a, b, c2, b, d, c2);
    }
    bandIndex.forEach(band => index.push(...band));
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(index);
    let offset = 0;
    bandIndex.forEach((band, j) => {
      g.addGroup(offset, band.length, j < 2 ? 0 : 1);
      offset += band.length;
    });
    g.computeVertexNormals();
    return g;
  });
  const wallMat = tissueMaterial({ c: props.wallC, rough: 0.5, noiseScale: 18 });
  const lumenMat = tissueMaterial({ c: props.lumenC, rough: 0.62, noiseScale: 18 });
  return <mesh geometry={geo} material={[wallMat, lumenMat]} castShadow={false} receiveShadow />;
};

/** Dây chằng van tim / sợi mảnh: nhiều sợi loft thuôn nối hai điểm, võng nhẹ */
export const Strands: React.FC<{
  pairs: [V3, V3][];
  r?: number;
  c?: string;
  sag?: number;
}> = ({ pairs, r = 0.012, c = '#f3e5c3', sag = 0.02 }) => (
  <group>
    {pairs.map(([a, b], i) => {
      const mid: V3 = [
        (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - sag, (a[2] + b[2]) / 2 + sag * 0.4,
      ];
      return (
        <Loft key={i} pts={[a, mid, b]} radii={[r * 0.7, r, r * 0.7]}
          c={c} rough={0.4} seg={18} radial={7} noise={0.04} seed={i + 5} />
      );
    })}
  </group>
);

/* ------------------------------------------------------------------ */
/* Tim cắt mở (GĐ1 + thú GĐ4)                                          */
/* ------------------------------------------------------------------ */

/** Màu mô tự nhiên; xanh/đỏ chỉ phủ nhẹ để phân biệt máu nghèo/giàu O₂ */
function heartPart(name: string): OrganPartStyle {
  const n = name.toLowerCase();
  const cap = n.endsWith('_cap');
  // Mảnh vành bị mặt cắt trán chặt thành đoạn cụt ngắn trên mặt cắt
  // (LAD, nhánh chéo ngắn, tĩnh mạch tim lớn, thân vành trái, tĩnh mạch
  // sau thất trái): ẩn, thay bằng mạch vành loft loe–thuôn trong
  // HeartDetails chạy dọc rãnh tới mỏm, không để ống cụt trên mặt cắt.
  if (
    n === 'vh_m_left_anterior_descending_artery' ||
    n.includes('diagonal_branch_of_anterior_descending') ||
    n.includes('great_cardiac_vein') ||
    n === 'vh_m_left_coronary_artery' ||
    n.includes('posterior_vein_of_left_ventricle') ||
    n === 'vh_m_descending_aorta_a'
  ) return { id: null, c: '#c05a4a', hide: true };
  if (n.includes('papillary')) return { id: 'ventricle', c: '#8f443c', rough: 0.5, noiseScale: 160 };
  if (n.includes('right_cardiac_atrium')) return { id: 'atrium', c: cap ? '#b9786c' : '#7e4f58', rough: cap ? 0.66 : 0.46, noiseScale: 130 };
  if (n.includes('left_cardiac_atrium')) return { id: 'atrium', c: cap ? '#c47a62' : '#96463c', rough: cap ? 0.66 : 0.46, noiseScale: 130 };
  if (n.includes('right_ventricle')) return { id: 'ventricle', c: cap ? '#bc7568' : '#8a554e', rough: cap ? 0.66 : 0.48, noiseScale: 130 };
  if (n.includes('left_ventricle')) return { id: 'ventricle', c: cap ? '#c97e5e' : '#8e3a34', rough: cap ? 0.66 : 0.48, noiseScale: 130 };
  if (n.includes('septum')) return { id: 'ventricle', c: cap ? '#cb8264' : '#96463c', rough: cap ? 0.66 : 0.48, noiseScale: 130 };
  if (n.includes('pulmonary_trunk') || n.includes('pulmonary_artery'))
    return { id: 'pulmonary_vessels', c: '#7183ad', rough: 0.4, noiseScale: 150 };
  if (n.includes('pulmonary_vein'))
    return { id: 'pulmonary_vessels', c: '#b05146', rough: 0.4, noiseScale: 150 };
  if (n.includes('vena_cava'))
    return { id: 'pulmonary_vessels', c: '#6276a8', rough: 0.42, noiseScale: 150 };
  if (n.includes('coronary_sinus') || n.includes('cardiac_vein') || n.includes('vein_of_left'))
    return { id: 'ventricle', c: '#7d6d9e', rough: 0.44, noiseScale: 220 };
  if (n.includes('coronary') || n.includes('descending_artery') || n.includes('marginal_branch') || n.includes('diagonal'))
    return { id: 'ventricle', c: '#c05a4a', rough: 0.42, noiseScale: 220 };
  // Động mạch chủ + cung + ba nhánh + động mạch chủ xuống
  return { id: 'aorta', c: '#b84a42', rough: 0.4, noiseScale: 150 };
}

/** Vòng van nhĩ–thất: vành mô mảnh khép kín trong mặt cắt trán */
const ValveAnnulus: React.FC<{ center: V3; radius: number }> = ({ center, radius }) => {
  const pts: V3[] = Array.from({ length: 25 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    return [center[0] + Math.cos(a) * radius, center[1] + Math.sin(a) * radius * 0.82, center[2] + Math.sin(a) * radius * 0.08];
  });
  return <Loft pts={pts} radii={pts.map(() => 0.00135)} c="#e7d7b8" rough={0.42} seg={72} radial={8} noise={0.015} seed={41} />;
};

/** Van lá mỏng + dây chằng nối cơ nhú, toạ độ gốc GLB (mét).
    Lá van nằm trong mặt cắt trán, mép tự do hướng vào lòng thất;
    không còn đĩa vàng nằm ngang giữa tâm thất. */
const HeartValves: React.FC<{ partId?: string }> = ({ partId }) => (
  <Part id={partId ?? 'valve'}>
    {/* Van ba lá (phải): vòng van ở ranh giới nhĩ–thất, 3 lá mỏng,
        dây chằng từ mép tự do xuống cơ nhú trước/giữa/sau */}
    <ValveAnnulus center={[-0.0024, 0.468, 0.0475]} radius={0.016} />
    {[0.45, 2.55, 4.65].map((a, i) => (
      <Leaflet key={'t' + i} center={[-0.0024, 0.468, 0.0475]} axisU={[1, 0, 0]} axisV={[0, 1, 0.08]}
        radius={0.0155} angleStart={a} angleEnd={a + 1.92} depth={0.006} c="#eadfc6" o={0.97} />
    ))}
    <Strands r={0.00055} sag={0.0008} pairs={[
      [[-0.012, 0.459, 0.05], [0.016, 0.453, 0.052]],
      [[-0.002, 0.454, 0.051], [0.019, 0.455, 0.052]],
      [[0.009, 0.46, 0.05], [0.023, 0.446, 0.052]],
      [[-0.014, 0.47, 0.05], [0.013, 0.438, 0.052]],
      [[0.004, 0.455, 0.051], [0.014, 0.439, 0.052]],
      [[0.011, 0.472, 0.05], [0.022, 0.447, 0.052]],
    ]} />
    {/* Van hai lá (trái): 2 lá lớn, dây chằng về cơ nhú trước–bên/sau–giữa */}
    <ValveAnnulus center={[0.0261, 0.477, 0.0475]} radius={0.0145} />
    {[0.35, 3.5].map((a, i) => (
      <Leaflet key={'m' + i} center={[0.0261, 0.477, 0.0475]} axisU={[1, 0, 0]} axisV={[0, 1, 0.08]}
        radius={0.014} angleStart={a} angleEnd={a + 2.95} depth={0.006} c="#eadfc6" o={0.97} />
    ))}
    <Strands r={0.00055} sag={0.0008} pairs={[
      [[0.017, 0.47, 0.05], [0.044, 0.472, 0.047]],
      [[0.027, 0.466, 0.051], [0.046, 0.473, 0.047]],
      [[0.036, 0.47, 0.05], [0.045, 0.464, 0.047]],
      [[0.018, 0.482, 0.05], [0.044, 0.463, 0.047]],
      [[0.034, 0.484, 0.05], [0.045, 0.472, 0.047]],
    ]} />
    {/* Van động mạch chủ + van động mạch phổi: 3 lá bán nguyệt mỏng */}
    {[0.2, 2.3, 4.4].map((a, i) => (
      <Leaflet key={'a' + i} center={[0.0089, 0.502, 0.0475]} axisU={[1, 0, 0]} axisV={[0, 1, 0.08]}
        radius={0.0085} angleStart={a} angleEnd={a + 1.92} depth={0.004} c="#eadfc6" o={0.95} />
    ))}
    {[0.8, 2.9, 5.0].map((a, i) => (
      <Leaflet key={'p' + i} center={[0.0179, 0.513, 0.0475]} axisU={[1, 0, 0]} axisV={[0, 1, 0.08]}
        radius={0.0085} angleStart={a} angleEnd={a + 1.92} depth={0.004} c="#e4d8ea" o={0.95} />
    ))}
  </Part>
);

/** Đầu mạch cắt hở thấy lòng mạch + vành loe nối liền + vệt mỡ mỏng dọc rãnh */
const HeartDetails: React.FC<{ partId?: string }> = ({ partId }) => (
  <group>
    <Part id={partId ?? 'aorta'}>
      {/* Ba nhánh cung động mạch chủ: vành thành
          sáng, lòng lõm tối, cỡ khớp miệng cắt thật của GLB */}
      <Lumen center={[-0.0088, 0.579, 0.0231]} normal={[-0.25, 1, 0.05]} radius={0.0054} wallC="#d99a86" lumenC="#5e1f1c" />
      <Lumen center={[0.0113, 0.584, 0.0185]} normal={[0.15, 1, -0.1]} radius={0.0037} wallC="#d99a86" lumenC="#5e1f1c" />
      <Lumen center={[0.0169, 0.585, 0.0044]} normal={[0.3, 1, -0.15]} radius={0.0044} wallC="#d99a86" lumenC="#5e1f1c" />
    </Part>
    <Part id={partId ?? 'pulmonary_vessels'}>
      <Lumen center={[-0.0224, 0.565, 0.0262]} normal={[-0.1, 1, 0.15]} radius={0.0104} wallC="#8fa0c4" lumenC="#26335c" />
      <Lumen center={[-0.0252, 0.4008, -0.0129]} normal={[0, -1, -0.1]} radius={0.0104} wallC="#8fa0c4" lumenC="#26335c" />
      <Lumen center={[0.0565, 0.521, -0.0141]} normal={[1, 0.1, -0.2]} radius={0.0098} wallC="#b3c0dc" lumenC="#2c3a63" />
      <Lumen center={[-0.0255, 0.5239, 0.0038]} normal={[-1, 0.1, 0]} radius={0.0088} wallC="#b3c0dc" lumenC="#2c3a63" />
      <Lumen center={[-0.0319, 0.4921, -0.0129]} normal={[-1, 0, -0.1]} radius={0.0078} wallC="#d99a86" lumenC="#5e1f1c" />
      <Lumen center={[-0.0382, 0.493, 0.0042]} normal={[-1, 0.05, 0]} radius={0.007} wallC="#d99a86" lumenC="#5e1f1c" />
      <Lumen center={[0.0423, 0.4905, -0.0145]} normal={[1, 0, -0.1]} radius={0.0068} wallC="#d99a86" lumenC="#5e1f1c" />
      <Lumen center={[0.047, 0.5224, 0.0067]} normal={[1, 0.15, 0]} radius={0.0068} wallC="#d99a86" lumenC="#5e1f1c" />
    </Part>
    <Part id={partId ?? 'ventricle'}>
      {/* Động mạch vành trái: gốc loe ra từ gốc động mạch chủ, chia
          nhánh xuống trước (dọc rãnh liên thất tới mỏm) và nhánh mũ
          (dọc rãnh nhĩ–thất), thuôn dần — nối liền, không ống cụt */}
      <Loft pts={[[0.006, 0.509, 0.027], [0.017, 0.504, 0.034], [0.027, 0.498, 0.038]]}
        radii={[0.0034, 0.0027, 0.0023]} c="#c05a4a" rough={0.42} seg={28} radial={12} noise={0.02} seed={17} />
      <Loft pts={[[0.027, 0.498, 0.038], [0.034, 0.478, 0.042], [0.041, 0.458, 0.04], [0.047, 0.44, 0.034], [0.05, 0.432, 0.026]]}
        radii={[0.0022, 0.0019, 0.0016, 0.0012, 0.0007]} c="#c05a4a" rough={0.42} seg={48} radial={12} noise={0.02} seed={18} />
      <Loft pts={[[0.027, 0.498, 0.038], [0.04, 0.494, 0.032], [0.054, 0.488, 0.024], [0.066, 0.478, 0.016], [0.072, 0.466, 0.01]]}
        radii={[0.0021, 0.0019, 0.0016, 0.0013, 0.0008]} c="#c05a4a" rough={0.42} seg={48} radial={12} noise={0.02} seed={19} />
    </Part>
    {/* Mỡ tim: chỉ vệt mỏng dọc rãnh nhĩ–thất và rãnh liên thất,
        nép sau mặt cắt — không mảng vàng che ngăn/van trên mặt cắt */}
    <Loft pts={[[-0.042, 0.48, 0.014], [-0.026, 0.49, 0.017], [-0.008, 0.496, 0.018]]}
      radii={[0.0008, 0.0016, 0.001]} c="#dcbf85" rough={0.72} seg={32} radial={10} noise={0.06} seed={21} />
    <Loft pts={[[0.014, 0.503, 0.018], [0.036, 0.498, 0.016], [0.056, 0.488, 0.012]]}
      radii={[0.001, 0.0016, 0.0008]} c="#dcbf85" rough={0.72} seg={32} radial={10} noise={0.06} seed={22} />
    <Loft pts={[[0.022, 0.492, 0.03], [0.029, 0.472, 0.032], [0.036, 0.452, 0.03]]}
      radii={[0.0011, 0.0012, 0.0007]} c="#dcbf85" rough={0.72} seg={36} radial={10} noise={0.06} seed={23} />
  </group>
);

/**
 * Tim bốn ngăn cắt phẳng mặt trán, bịt kín mặt cắt (boolean offline):
 * thành thất trái dày rõ hơn thất phải, van lá mỏng + dây chằng,
 * mạch lớn thật loe nối liền tim, vành + mỡ mặt ngoài.
 * Hộp bao gồm mạch: tâm (0,019; 0,492; 0,020).
 */
export const HeartGLB: React.FC<{ scale?: number; offset?: V3; rotation?: V3; beatAmp?: number; partOverride?: string }> = ({
  scale = 30, offset = [0, 0, 0], rotation = [0, 0, 0], beatAmp = 0.026, partOverride,
}) => (
  <OrganGLB
    url={`${import.meta.env.BASE_URL}models/heart.glb.b64`}
    mapPart={heartPart}
    center={[0.019, 0.492, 0.02]}
    scale={scale}
    offset={offset}
    rotation={rotation}
    beatAmp={beatAmp}
    partOverride={partOverride}
  >
    <HeartValves partId={partOverride} />
    <HeartDetails partId={partOverride} />
  </OrganGLB>
);

/* ------------------------------------------------------------------ */
/* Bóng người + hệ mạch + cơ quan bụng (GĐ2) và phổi–khí quản          */
/* ------------------------------------------------------------------ */

function bodyPart(name: string): OrganPartStyle {
  const n = name.toLowerCase();
  if (n.includes('skin')) return { id: null, c: '#e6bd97', rough: 0.38, opacity: 0.12, noiseScale: 6 };
  if (n.includes('liver') || n.includes('falciform')) return { id: 'systemic_circuit', c: '#8a3b32', rough: 0.4, opacity: 0.94, noiseScale: 26 };
  if (n.includes('ileum') || n.includes('jejunum') || n.includes('duodenum'))
    return { id: 'systemic_circuit', c: '#d29a7e', rough: 0.46, opacity: 0.92, noiseScale: 30 };
  if (n.includes('kidney') || n.includes('hilum_of_kidney'))
    return { id: 'systemic_circuit', c: '#a34a52', rough: 0.42, opacity: 0.98, noiseScale: 40, emissive: 0.07 };
  if (n.includes('atrium') || n.includes('ventricle') || n.includes('septum'))
    return { id: null, c: '#b03a32', rough: 0.42, noiseScale: 60 };
  // Hệ mạch HRA thật: động mạch đỏ tươi, tĩnh mạch xanh rõ —
  // ngoại lệ mạch phổi (động mạch phổi xanh nghèo O₂, tĩnh mạch
  // phổi đỏ giàu O₂) giữ đúng sinh lí, phát sáng nhẹ để nổi trên
  // bóng da trong mờ mà không cháy màu
  if (n.includes('pulmonary_trunk') || n.includes('pulmonary_artery'))
    return { id: 'pulmonary_circuit', c: '#4a6db3', rough: 0.38, noiseScale: 60, emissive: 0.14 };
  if (n.includes('pulmonary_vein'))
    return { id: 'pulmonary_circuit', c: '#c9402f', rough: 0.38, noiseScale: 60, emissive: 0.14 };
  if (n.includes('vein') || n.includes('vena_cava'))
    return { id: 'systemic_circuit', c: '#3f66b0', rough: 0.4, noiseScale: 60, emissive: 0.13 };
  // Động mạch hệ thống + vành
  return { id: 'systemic_circuit', c: '#d63a2f', rough: 0.38, noiseScale: 60, emissive: 0.13 };
}

function airwayPart(name: string): OrganPartStyle {
  const n = name.toLowerCase();
  if (n.includes('trachea') || n.includes('carina'))
    return { id: null, c: '#e0cdb2', rough: 0.5, noiseScale: 70 };
  if (n.includes('bronchus') || n.includes('bronchi'))
    return { id: 'lungs', c: '#d9c3a5', rough: 0.52, noiseScale: 80 };
  // Nhu mô phổi theo phân thùy phế quản–phổi
  return { id: 'lungs', c: n.includes('_l') || n.includes('left') ? '#cf8a7c' : '#d69584', rough: 0.48, noiseScale: 55 };
}

/** Tỉ lệ bóng người GĐ2: cao 1,83 m × 3,35 ≈ 6,1 đơn vị cảnh */
export const BODY_SCALE = 3.35;

/** Bóng người trong mờ + hệ mạch thật + gan/ruột/thận/tim đúng vị trí giải phẫu.
    scale/offset/cropBelowY: phóng thân trên lấp khung + cắt chân dưới
    gối (GĐ2 bài 10) mà vẫn giữ nguyên hệ toạ độ giải phẫu HRA. */
export const BodyGLB: React.FC<{ scale?: number; offset?: V3; cropBelowY?: number }> = ({
  scale = BODY_SCALE, offset = [0, 0, 0], cropBelowY,
}) => (
  <OrganGLB
    url={`${import.meta.env.BASE_URL}models/body.glb.b64`}
    mapPart={bodyPart}
    center={[0, 0, 0]}
    scale={scale}
    offset={offset}
    cropBelowY={cropBelowY}
  />
);

/** Phổi + khí quản thật; GĐ2 chồng đúng toạ độ cơ thể, GĐ4 thu nhỏ riêng */
export const AirwayGLB: React.FC<{
  scale?: number; offset?: V3; rotation?: V3; partOverride?: string;
  /** Tâm hộp bao ghi đè: truyền [0,0,0] khi phóng theo thân người
      (cùng hệ toạ độ HRA với BodyGLB) thay vì căn tâm phổi riêng */
  center?: V3;
  opacityScale?: number;
}> = ({
  scale = BODY_SCALE, offset = [0, 0, 0], rotation = [0, 0, 0], partOverride, center, opacityScale,
}) => (
  <OrganGLB
    url={`${import.meta.env.BASE_URL}models/airway.glb.b64`}
    mapPart={airwayPart}
    center={center ?? (scale === BODY_SCALE ? [0, 0, 0] : [0.0047, 0.52, 0.0026])}
    scale={scale}
    offset={offset}
    rotation={rotation}
    partOverride={partOverride}
    opacityScale={opacityScale}
  />
);

/** Ống mạch tự dựng có vân vòng + đầu loe (mạch nối bổ sung GĐ2–GĐ4).
    taperTo < 1: gốc loe nối liền, ngọn thuôn dần vào chi/cơ quan
    (mạch tay/chân) thay vì loe cả hai đầu thành ống cụt. */
export const VesselLoft: React.FC<{
  pts: V3[];
  r: number;
  c: string;
  flare?: number;
  taperTo?: number;
  o?: number;
}> = ({ pts, r, c, flare = 1.35, taperTo, o }) => {
  const radii = pts.map((_, i) => {
    if (taperTo !== undefined) {
      const u = pts.length > 1 ? i / (pts.length - 1) : 0;
      const base = 1 + (taperTo - 1) * u;
      return r * base * (i === 0 ? flare : 1);
    }
    const end = i === 0 || i === pts.length - 1;
    return r * (end ? flare : 1);
  });
  const len = pts.reduce((s, p, i) => (i === 0 ? 0 : s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2])), 0);
  return (
    <Loft pts={pts} radii={radii} c={c} o={o} rough={0.38} seg={Math.max(24, Math.round(len * 26))}
      radial={16} noise={0.015} seed={7} stripe={Math.max(6, len * 34)} />
  );
};

// M giữ lại cho component dùng vật liệu engine khi cần highlight chọn
export { M };
