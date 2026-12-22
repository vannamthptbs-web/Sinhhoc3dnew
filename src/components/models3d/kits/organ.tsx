/**
 * Bộ dùng chung cho cơ quan 3D thật (GLB) — đợt 3.
 *
 * - Tải lười GLB bằng GLTFLoader + MeshoptDecoder đóng gói sẵn trong three
 *   (EXT_meshopt_compression, không cần decoder ngoài/CDN như Draco).
 *   File chỉ tải khi bài học mở; cache một lần, mỗi bản giai đoạn clone
 *   dùng chung hình học/vật liệu.
 * - Vật liệu mô theo tên nút: MeshPhysicalMaterial clearcoat ẩm + sheen,
 *   loang màu/độ nhám bằng noise 3D trong shader (không cần UV),
 *   bump hạt mịn từ grainTexture của engine.
 * - Cắt mở bằng clipping plane mặt trán: bỏ nửa trước của thành ngăn,
 *   giữ nguyên van/cơ nhú bên trong để thấy 4 ngăn + van.
 * - Bọc mesh theo part id của bài (<Part>) nên bấm/hover/nhãn hoạt động;
 *   raycast của mesh bị cắt lọc theo mặt cắt (không bấm trúng phần đã cắt).
 *
 * Tim: public/models/heart.glb — VH_M_Heart, Human Reference Atlas
 * (HuBMAP), VH_Male v1.2, CC BY 4.0. Động mạch chủ/mạch phổi không có
 * trong file gốc nên dựng ống cong bổ sung (VesselTube, có vân vòng).
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { Part, grainTexture } from '../engine';

export type V3 = [number, number, number];

/* ------------------------------------------------------------------ */
/* Vật liệu mô                                                         */
/* ------------------------------------------------------------------ */

/** Mặt cắt dùng chung cho cơ quan đang cắt mở trên cảnh (cập nhật mỗi khung hình) */
const organClipPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);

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
  /** Bị mặt cắt mặt trán cắt bỏ nửa trước (thành ngăn), van/cơ nhú thì không */
  clip?: boolean;
  /** Vân vòng mạch máu: hệ số sin theo uv.x (0 = không vân) */
  stripe?: number;
  /** Tần số noise loang màu theo toạ độ cục bộ của hình học */
  noiseScale?: number;
}

const _tissueCache = new Map<string, THREE.MeshPhysicalMaterial>();

/** Vật liệu mô ẩm: clearcoat + sheen + loang màu noise + bump hạt mịn */
export function tissueMaterial(opts: TissueOpts): THREE.MeshPhysicalMaterial {
  const rough = opts.rough ?? 0.42;
  const stripe = opts.stripe ?? 0;
  const noiseScale = opts.noiseScale ?? 150;
  const key = [opts.c, rough, opts.clip ? 1 : 0, stripe.toFixed(2), noiseScale].join('|');
  const hit = _tissueCache.get(key);
  if (hit) return hit;

  const col = new THREE.Color(opts.c);
  const mat = new THREE.MeshPhysicalMaterial({
    color: col,
    roughness: rough,
    metalness: 0,
    clearcoat: 0.6,
    clearcoatRoughness: 0.38,
    sheen: 0.55,
    sheenRoughness: 0.6,
    sheenColor: col.clone().lerp(new THREE.Color('#ffffff'), 0.35),
    ior: 1.38,
    envMapIntensity: 0.85,
    bumpMap: organGrain(),
    bumpScale: 0.4,
    emissive: col,
    emissiveIntensity: 0.05,
    side: THREE.DoubleSide,
    clippingPlanes: opts.clip ? [organClipPlane] : null,
    clipShadows: !!opts.clip,
  });
  mat.onBeforeCompile = shader => {
    shader.uniforms.uOrganNoiseScale = { value: noiseScale };
    shader.uniforms.uOrganStripe = { value: stripe };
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
           diffuseColor.rgb *= (0.86 + 0.28 * organN) * (0.94 + 0.12 * organFiber);
           if (uOrganStripe > 0.0) {
             diffuseColor.rgb *= 0.95 + 0.05 * sin(vOrganUv.x * uOrganStripe);
           }
           if (!gl_FrontFacing) diffuseColor.rgb *= vec3(0.82, 0.72, 0.72);`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
           roughnessFactor = clamp(roughnessFactor + (organN - 0.5) * 0.18, 0.08, 1.0);`,
        );
  };
  mat.customProgramCacheKey = () => 'organ-tissue-v1';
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
    // tải lười rồi giải mã tại chỗ, dung lượng tải ~540 KB.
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

function useOrganScene(url: string): { scene: THREE.Group | null; failed: boolean } {
  const [scene, setScene] = useState<THREE.Group | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    loadOrganScene(url)
      .then(s => alive && setScene(s))
      .catch(err => {
        console.warn('[organ] Không tải được GLB', url, err);
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
    };
  }, [url]);
  return { scene, failed };
}

/* ------------------------------------------------------------------ */
/* Cơ quan GLB cắt mở, bọc theo part id                                */
/* ------------------------------------------------------------------ */

export interface OrganPartStyle {
  /** Part id của bài học (bấm/nhãn theo id này) */
  id: string;
  c: string;
  rough?: number;
  clip?: boolean;
}

export interface OrganGLBProps {
  url: string;
  /** Ánh xạ tên nút GLB -> bộ phận của bài; null = hiện nhưng không bấm được */
  mapPart: (nodeName: string) => OrganPartStyle | null;
  /** Tâm hộp bao của GLB (toạ độ gốc file) để đưa về gốc cảnh */
  center: V3;
  /** Hệ số phóng từ đơn vị GLB sang đơn vị cảnh */
  scale: number;
  /** Dịch dọc sau khi căn tâm */
  offsetY?: number;
  /** Vị trí mặt cắt trong toạ độ cảnh (giữ phần z <= cutZ, bỏ nửa trước) */
  cutZ: number;
  /** Nhịp đập nhẹ (biên độ co bóp, 0 = tĩnh) */
  beatAmp?: number;
  children?: React.ReactNode;
}

/** Khối chờ tải: quả cầu mô mờ đập nhẹ, không chặn bấm */
const OrganFallback: React.FC = () => {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const s = 1 + 0.04 * Math.pow(Math.max(0, Math.sin(clock.getElapsedTime() * 4.4)), 3);
    ref.current?.scale.set(1.55 * s, 1.45 * s, 1.3 * s);
  });
  return (
    <mesh ref={ref} position={[0, -0.3, 0]} raycast={() => null}>
      <sphereGeometry args={[1, 40, 28]} />
      <meshPhysicalMaterial color="#e11d48" transparent opacity={0.3} roughness={0.4} clearcoat={0.5} depthWrite={false} />
    </mesh>
  );
};

export const OrganGLB: React.FC<OrganGLBProps> = ({
  url, mapPart, center, scale, offsetY = 0, cutZ, beatAmp = 0.03, children,
}) => {
  const { scene } = useOrganScene(url);
  const gl = useThree(s => s.gl);
  const rootRef = useRef<THREE.Group>(null);
  const localPlane = useMemo(
    () => new THREE.Plane(new THREE.Vector3(0, 0, -1), cutZ),
    [cutZ],
  );

  useEffect(() => {
    gl.localClippingEnabled = true;
  }, [gl]);

  // Clone dùng chung hình học; tách mesh theo part id, giữ biến đổi thế giới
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
      const m = new THREE.Matrix4().multiplyMatrices(invRoot, mesh.matrixWorld);
      m.decompose(mesh.position, mesh.quaternion, mesh.scale);
      mesh.material = tissueMaterial(
        style
          ? { c: style.c, rough: style.rough, clip: style.clip }
          : { c: '#b8453f', clip: true },
      );
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      if (style?.clip) {
        // Bấm chuột không trúng nửa trước đã bị mặt cắt bỏ
        mesh.raycast = (raycaster, intersects) => {
          const tmp: THREE.Intersection[] = [];
          THREE.Mesh.prototype.raycast.call(mesh, raycaster, tmp);
          for (const hit of tmp) {
            if (organClipPlane.distanceToPoint(hit.point) >= -0.02) intersects.push(hit);
          }
        };
      }
      if (style) {
        const arr = groups.get(style.id) ?? [];
        arr.push(mesh);
        groups.set(style.id, arr);
      } else {
        loose.push(mesh);
      }
    }
    return { groups: [...groups.entries()], loose };
    // mapPart là hàm hằng của từng cơ quan (định nghĩa ngoài component)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene]);

  useFrame(({ clock }) => {
    const root = rootRef.current;
    if (!root) return;
    if (beatAmp > 0) {
      const s = 1 + beatAmp * Math.pow(Math.max(0, Math.sin(clock.getElapsedTime() * 4.4)), 3);
      root.scale.setScalar(s);
    }
    root.updateWorldMatrix(true, false);
    // Bản giai đoạn dựng sẵn đang ẩn có tỉ lệ ~0: không để nó ghi đè mặt cắt
    const ws = root.getWorldScale(new THREE.Vector3());
    if (ws.x < 0.15) return;
    organClipPlane.copy(localPlane).applyMatrix4(root.matrixWorld);
  });

  return (
    <group ref={rootRef}>
      {partGroups ? (
        <group
          scale={scale}
          position={[-center[0] * scale, -center[1] * scale + offsetY, -center[2] * scale]}
        >
          {partGroups.groups.map(([id, meshes]) => (
            <Part key={id} id={id}>
              {meshes.map(mesh => (
                <primitive key={mesh.uuid} object={mesh} dispose={null} />
              ))}
            </Part>
          ))}
          {partGroups.loose.map(mesh => (
            <primitive key={mesh.uuid} object={mesh} dispose={null} />
          ))}
        </group>
      ) : (
        <OrganFallback />
      )}
      {children}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Ống mạch máu cong có vân vòng, đầu bo tròn                          */
/* ------------------------------------------------------------------ */

export const VesselTube: React.FC<{
  pts: V3[];
  r: number;
  c: string;
  seg?: number;
}> = ({ pts, r, c, seg = 64 }) => {
  const { geo, mat, capMat } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
    const geo = new THREE.TubeGeometry(curve, seg, r, 20, false);
    // Vân vòng cách nhau ~0,16 đơn vị cảnh dọc theo ống
    const stripe = (curve.getLength() / 0.16) * Math.PI * 2;
    return {
      geo,
      mat: tissueMaterial({ c, rough: 0.34, stripe, noiseScale: 2.4 }),
      capMat: tissueMaterial({ c, rough: 0.34, noiseScale: 2.4 }),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(pts), r, c, seg]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <group>
      <mesh geometry={geo} material={mat} castShadow receiveShadow />
      {[pts[0], pts[pts.length - 1]].map((p, i) => (
        <mesh key={i} position={p} material={capMat} castShadow receiveShadow>
          <sphereGeometry args={[r, 24, 18]} />
        </mesh>
      ))}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Tim người (HRA VH_M_Heart) + mạch lớn dựng bổ sung                  */
/* ------------------------------------------------------------------ */

/** Tên nút GLB -> bộ phận Bài 11. Phải bệnh nhân ở bên trái hình. */
function heartPart(name: string): OrganPartStyle | null {
  const n = name.toLowerCase();
  if (n.includes('valve')) return { id: 'valve', c: '#eed9a4', rough: 0.32 };
  if (n.includes('papillary')) return { id: 'ventricle', c: '#9e2f2f', rough: 0.46 };
  if (n.includes('septum')) return { id: 'ventricle', c: '#df8f7d', rough: 0.44, clip: true };
  if (n.includes('right_cardiac_atrium')) return { id: 'atrium', c: '#6683c2', rough: 0.44, clip: true };
  if (n.includes('left_cardiac_atrium')) return { id: 'atrium', c: '#d9776f', rough: 0.44, clip: true };
  if (n.includes('right_ventricle')) return { id: 'ventricle', c: '#4668b4', rough: 0.46, clip: true };
  if (n.includes('left_ventricle')) return { id: 'ventricle', c: '#c23e38', rough: 0.46, clip: true };
  return null;
}

/**
 * Mạch lớn nối đúng vị trí van (toạ độ cảnh, tim đã căn tâm/phóng ×30):
 * van động mạch chủ ≈ (-0,26; 0,33), van động mạch phổi ≈ (-0,02; 0,66).
 * Cung động mạch chủ vòng ra sau–sang trái bệnh nhân (phải hình);
 * thân động mạch phổi ở trước, chẻ hai nhánh dưới cung.
 */
const HeartVessels: React.FC = () => (
  <>
    <Part id="aorta">
      <VesselTube
        pts={[[-0.26, 0.25, -0.28], [-0.22, 1.05, -0.32], [0.05, 1.78, -0.38], [0.62, 2.08, -0.45], [1.12, 1.78, -0.5], [1.25, 1.0, -0.55]]}
        r={0.3} c="#d63a30" seg={80}
      />
      {/* ba nhánh cung: thân cánh tay–đầu, cảnh chung trái, dưới đòn trái */}
      <VesselTube pts={[[0.28, 1.98, -0.42], [0.22, 2.72, -0.45]]} r={0.105} c="#e05247" seg={24} />
      <VesselTube pts={[[0.62, 2.06, -0.45], [0.68, 2.78, -0.48]]} r={0.105} c="#e05247" seg={24} />
      <VesselTube pts={[[0.95, 1.95, -0.48], [1.12, 2.66, -0.5]]} r={0.105} c="#e05247" seg={24} />
    </Part>
    <Part id="pulmonary_vessels">
      {/* thân + hai nhánh động mạch phổi (xanh: máu nghèo O₂) */}
      <VesselTube pts={[[-0.02, 0.6, 0.16], [-0.18, 1.25, 0.12], [-0.42, 1.62, 0.02]]} r={0.27} c="#4668b4" seg={48} />
      <VesselTube pts={[[-0.42, 1.62, 0.0], [-1.25, 1.72, -0.12], [-2.0, 1.66, -0.16]]} r={0.18} c="#5578c4" seg={48} />
      <VesselTube pts={[[-0.42, 1.62, 0.0], [0.35, 1.82, -0.18], [1.15, 1.86, -0.28], [1.95, 1.72, -0.35]]} r={0.18} c="#5578c4" seg={64} />
      {/* tĩnh mạch phổi (đỏ) về tâm nhĩ trái phía sau */}
      <VesselTube pts={[[-2.05, 0.95, -0.3], [-1.45, 0.8, -0.28]]} r={0.15} c="#d63a30" seg={32} />
      <VesselTube pts={[[2.05, 0.85, -0.35], [0.8, 0.62, -0.32]]} r={0.15} c="#d63a30" seg={40} />
      {/* tĩnh mạch chủ trên/dưới (xanh) về tâm nhĩ phải */}
      <VesselTube pts={[[-1.35, 2.55, 0.05], [-1.32, 1.75, 0.02], [-1.26, 1.15, 0.0]]} r={0.21} c="#4668b4" seg={40} />
      <VesselTube pts={[[-1.55, -2.5, -0.05], [-1.44, -1.75, -0.02], [-1.36, -1.3, 0.0]]} r={0.21} c="#4668b4" seg={40} />
    </Part>
  </>
);

/**
 * Tim 4 ngăn cắt mở mặt trán: mặt cắt z = 0,034 (toạ độ GLB) đi qua
 * cả hai tâm nhĩ, hai tâm thất và vách liên thất; van hai lá/ba lá,
 * van bán nguyệt và cơ nhú giữ nguyên bên trong.
 * Hộp bao GLB: tâm (0,0187; 0,4761; 0,0376), phóng ×30, hạ 0,3.
 */
export const HeartGLB: React.FC = () => (
  <OrganGLB
    url={`${import.meta.env.BASE_URL}models/heart.glb.b64`}
    mapPart={heartPart}
    center={[0.0187, 0.4761, 0.0376]}
    scale={30}
    offsetY={-0.3}
    cutZ={(0.034 - 0.0376) * 30}
    beatAmp={0.03}
  >
    <HeartVessels />
  </OrganGLB>
);
