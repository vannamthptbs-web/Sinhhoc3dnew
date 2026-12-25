/**
 * BioScene 3D Engine (v2 Studio PBR) – khung dùng chung cho 19 mô hình 3D Sinh học 10.
 * - Hệ thống vật liệu PBR (MeshPhysicalMaterial) với Clearcoat, Sheen, Iridescence & IBL RoomEnvironment.
 * - Sân khấu khoa học 3D (Holographic Pedestal, hạt sinh học lơ lửng, 3 chế độ ánh sáng Studio / Kính hiển vi / Phòng Lab).
 * - Nhãn 3D song ngữ Việt–Anh chống chồng lấp, có ghim định vị 3D (Pin Anchor) và phát âm trực tiếp.
 * - Hỗ trợ phóng to toàn màn hình, chọn nhanh góc nhìn camera và trò chơi "Find the part".
 */
import { NHAN_TRO, THE_TRO } from './nhan-tro';
import { XepNhan } from './xep-nhan';
import { flushSync } from 'react-dom';
import { chuyenCanh, vatChung, type Canh, type KieuChuyen, lapKich } from './chuyen-canh';
import { KIEU_CHUYEN } from './kieu-chuyen';
import { KHUNG_NHIN } from './khung-nhin';
import { GiuGocNhin, GocNhin, hopBoPhan, type Vua } from './goc-nhin';
import React, { createContext, useContext, useMemo, useRef, useState, useEffect, Suspense } from 'react';
import { Canvas, addAfterEffect, useFrame, useThree, ThreeEvent, ThreeElements } from '@react-three/fiber';
import { OrbitControls, Html, Environment, Lightformer, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { Volume2, Play, Pause, ChevronLeft, ChevronRight, X, Maximize2, Minimize2, Settings2, Hand, Rotate3d } from 'lucide-react';
import { speakEnglish, useVoiceGender } from '../../utils/speech';

/* ------------------------------------------------------------------ */
/* Kiểu dữ liệu                                                        */
/* ------------------------------------------------------------------ */
export interface PartInfo {
  id: string;
  nameVi: string;
  nameEn: string;
  ipa?: string;
  color: string;
  descVi: string;
  descEn: string;
  /** Chỉ hiện/được hỏi ở các bước này (chỉ số 0-based). Bỏ trống = mọi bước */
  stages?: number[];
}

export interface StageInfo {
  titleVi: string;
  titleEn: string;
  descVi: string;
  descEn?: string;
}

export interface SceneProps {
  /** Mốc giai đoạn gần nhất (0-based) – thuyết minh/nhãn theo mốc này */
  stage: number;
  /** Thời gian timeline liên tục: số nguyên = mốc giai đoạn, phần lẻ = đang chuyển.
   *  Bài chưa bật timeline thì t === stage. Scene timeline nội suy mọi cấu trúc theo t. */
  t: number;
}

export interface ModelDef {
  id: string;
  titleVi: string;
  titleEn: string;
  source: string;
  parts: PartInfo[];
  stages?: StageInfo[];
  Scene: React.FC<SceneProps>;
  camera?: [number, number, number];
  fov?: number;
  autoRotate?: boolean;
  /** Tự chạy các bước khi bấm Play (ms mỗi bước) */
  stageInterval?: number;
  /** Chuyển động liên tục: giai đoạn là keyframe trên timeline t, nội suy giữa mốc
   *  (không nhảy cóc). Bật cho bài cơ chế nhiều giai đoạn. Pilot: Bài 16, 17. */
  timeline?: boolean;
  /** Giây cho mỗi chuyển đoạn timeline ở tốc độ 1× (mặc định 4) */
  transitionSec?: number;
  /** Chuyển đoạn là CẢNH KHÁC NHAU HOÀN TOÀN (động vật↔thực vật, các nhóm
   *  phân tử, thiết bị, ứng dụng…): chỉ số i nghĩa là đoạn i→i+1 chuyển cảnh
   *  sạch crossfade, KHÔNG nội suy/morph trộn cấu trúc của hai cảnh.
   *  Chỉ nội suy liên tục khi cùng một đối tượng biến đổi theo quá trình
   *  thật (nguyên phân, giảm phân, phage xâm nhập, bơm màng, phân đôi…). */
  sceneCuts?: number[];
  /** Khoảng phải thấy trọn [trái, dưới, phải, trên]: dùng khi vật dựng bằng nhiều bản sao nên máy không tự đo được cỡ */
  khung?: [number, number, number, number];
  /** Bài Sinh 10 đã dựng lại theo chuẩn mô hình thật: dùng chung cơ chế chống giật, nhãn rộng, tự đẩy nhãn của Sinh 11/12 */
  real?: boolean;
  /** Môi trường mặc định: microscope = nền tối kiểu hiển vi (hình thái), daylight = nền sáng (cơ chế) */
  theme?: VisualTheme;
}

export type LabelMode = 'both' | 'vi' | 'en' | 'focus' | 'none';
export type VisualTheme = 'studio' | 'microscope' | 'daylight';

interface TheTro { tro?: V3; p?: V3 }
/** Chữ thuần của nội dung thẻ, dùng làm khoá tra bảng THE_TRO */
const chuCua = (n: React.ReactNode): string => Array.isArray(n) ? n.map(chuCua).join('') : typeof n === 'string' || typeof n === 'number' ? String(n)
  : React.isValidElement(n) ? chuCua((n.props as { children?: React.ReactNode }).children) : '';
interface Ctx {
  selected: string | null;
  hovered: string | null;
  labelMode: LabelMode;
  quizActive: boolean;
  partsById: Record<string, PartInfo>;
  stage: number;
  t: number;
  onPick: (id: string) => void;
  setHovered: (id: string | null) => void;
  /** Đợt 2 chống giật + nhãn (chỉ Sinh 11/12, id b11_/b12_): preload mọi
   *  giai đoạn, tái dùng vật liệu, nhãn rộng/tự đẩy/ẩn theo giai đoạn.
   *  Sinh 10 không bật cờ này nên giữ nguyên hành vi cũ. */
  perf?: boolean;
  /** Bản giai đoạn dựng sẵn đang ẩn (preload): không nhãn, không bấm,
   *  không chạy hiệu ứng vòng lặp — chỉ giữ hình học/vật liệu sẵn sàng */
  preload?: boolean;
  /** điểm trỏ nhãn riêng theo giai đoạn (nhan-tro.ts) */
  tro?: Record<string, Record<number, V3 | null>>;
  /** đường kẻ và chỗ đặt thẻ tên theo giai đoạn (nhan-tro.ts) */
  the?: Record<number, Record<string, TheTro>>;
  /** bộ xếp nhãn và kẻ đường trỏ (xep-nhan.ts) */
  xep?: XepNhan;
}

const SceneCtx = createContext<Ctx>({
  selected: null,
  hovered: null,
  labelMode: 'both',
  quizActive: false,
  partsById: {},
  stage: 0,
  t: 0,
  onPick: () => {},
  setHovered: () => {},
});

const PartIdCtx = createContext<string | null>(null);
const DampVisibleCtx = createContext(true);

/* ------------------------------------------------------------------ */
/* Timeline liên tục: giai đoạn = keyframe, nội suy giữa hai mốc       */
/* Cách dùng cho bài mới: def.timeline = true; Scene nhận { stage, t }; */
/* mọi vị trí/scale/opacity tính bằng kf/kfV3 theo t (không mount/unmount */
/* theo stage, không vòng lặp clock riêng) -> scrub tua được, không nhảy. */
/* ------------------------------------------------------------------ */
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
/** Easing chậm đầu – nhanh giữa – chậm cuối */
export const smootherstep = (u: number) => { const x = clamp01(u); return x * x * x * (x * (x * 6 - 15) + 10); };
/** 0 → 1 êm khi t đi từ a tới b: cho vật bay vào, hiện dần, rời đi trong một phần của chặng */
export const hien = (t: number, a: number, b: number) => smootherstep((t - a) / (b - a));
/** Phóng một nhóm theo độ hiện k (0: ẩn hẳn) */
export const coHien = (k: number) => ({ scale: Math.max(1e-4, k), visible: k > 0.004 });
/** Nội suy vô hướng qua các mốc: kf(t, [v0, v1, v2, …]) */
export function kf(t: number, vals: number[]): number {
  const max = vals.length - 1;
  const x = Math.min(max, Math.max(0, t));
  const i = Math.min(max - 1, Math.floor(x));
  return lerp(vals[i], vals[i + 1], smootherstep(x - i));
}
/** Nội suy điểm 3D qua các mốc */
export function kfV3(t: number, pts: [number, number, number][]): [number, number, number] {
  const max = pts.length - 1;
  const x = Math.min(max, Math.max(0, t));
  const i = Math.min(max - 1, Math.floor(x));
  const u = smootherstep(x - i);
  return [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u), lerp(pts[i][2], pts[i + 1][2], u)];
}
/** Trọng số hiện diện của mốc i tại t (1 ở đúng mốc, mờ dần sang mốc kề) – cho scale/opacity */
export const stageWeight = (t: number, i: number) => smootherstep(1 - Math.abs(t - i));
/** Bộ phận có hiện ở t không: hiện suốt chuyển đoạn nếu thuộc mốc đầu hoặc mốc cuối */
export function visibleAtT(stages: number[] | undefined, t: number): boolean {
  if (!stages) return true;
  return stages.includes(Math.floor(t)) || stages.includes(Math.ceil(t));
}
/** t đưa vào Scene: đoạn nằm trong sceneCuts là hai cảnh khác nhau nên không nội suy cấu trúc,
 *  việc di chuyển giữa hai cảnh do chuyen-canh.ts lo */
export function sceneT(cuts: number[] | undefined, t: number): number {
  const i = Math.floor(t);
  if (!cuts?.includes(i)) return t;
  return t - i < 0.5 ? i : i + 1;
}
/** Lớp phủ DOM tự quản lý cho nhãn <Html>, tránh lỗi removeChild khi gỡ mô hình (React 19 + drei) */
const PortalCtx = createContext<React.MutableRefObject<HTMLDivElement | null> | null>(null);

/** Chiếu vị trí 3D sang px. Không kẹp lề ở đây: xep-nhan.ts giữ hộp chữ trong khung theo đúng cỡ của nó */
const _v = new THREE.Vector3();
function viTriNhan(el: THREE.Object3D, camera: THREE.Camera, size: { width: number; height: number }): number[] {
  el.getWorldPosition(_v).project(camera);
  return [(_v.x * 0.5 + 0.5) * size.width, (-_v.y * 0.5 + 0.5) * size.height];
}
function usePortal() {
  const ref = useContext(PortalCtx);
  return ref && ref.current ? (ref as React.MutableRefObject<HTMLElement>) : undefined;
}

/* ------------------------------------------------------------------ */
/* Studio Environment & Ambient Bio-Stage                              */
/* ------------------------------------------------------------------ */
const StudioLighting: React.FC<{ theme: VisualTheme }> = ({ theme }) => {
  const { gl } = useThree();

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = theme === 'daylight' ? 1.22 : theme === 'microscope' ? 1.3 : 1.18;
    gl.outputColorSpace = THREE.SRGBColorSpace;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
  }, [gl, theme]);

  return (
    <>
      {/* IBL từ Lightformers (không tải HDR ngoài): vệt sáng dài tạo highlight ướt trên màng */}
      <Environment resolution={256}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer form="rect" intensity={theme === 'microscope' ? 2.2 : 1.5} position={[0, 5, -9]} scale={[10, 2.2, 1]} color="#f4f6f2" />
          <Lightformer form="rect" intensity={0.8} position={[-6, 2, -2]} rotation-y={Math.PI / 2} scale={[7, 1.4, 1]} color="#d8e2e2" />
          <Lightformer form="rect" intensity={0.6} position={[6, -1, -2]} rotation-y={-Math.PI / 2} scale={[7, 1.2, 1]} color="#e8ddcb" />
          <Lightformer form="circle" intensity={theme === 'microscope' ? 1.6 : 0.9} position={[3, 4, 6]} scale={[2.4, 2.4, 1]} color="#ffffff" />
        </group>
      </Environment>
      <hemisphereLight
        args={[
          theme === 'daylight' ? '#ffffff' : theme === 'microscope' ? '#bae6fd' : '#e0f2fe',
          theme === 'daylight' ? '#cbd5e1' : theme === 'microscope' ? '#082f49' : '#0f172a',
          theme === 'daylight' ? 1.05 : 0.9,
        ]}
      />
      {/* Key Light (Warm Sunlight) */}
      <directionalLight
        position={[6, 10, 7]}
        intensity={theme === 'daylight' ? 3.4 : 3.0}
        color={theme === 'microscope' ? '#e6eef0' : '#fdf3e3'}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={4}
      />
      {/* Cool Rim / Backlight */}
      <directionalLight
        position={[-7, 4, -6]}
        intensity={theme === 'microscope' ? 1.0 : 0.65}
        color={theme === 'microscope' ? '#9fc4cc' : '#b9cdd2'}
      />
      {/* Sub-surface Bottom Fill */}
      <directionalLight
        position={[0, -8, 4]}
        intensity={0.28}
        color={theme === 'daylight' ? '#c9d4d2' : '#8d9aa4'}
      />
      {/* Accent Specular Point Lights */}
      <pointLight position={[4, 3, 5]} intensity={theme === 'microscope' ? 7 : 4} distance={22} decay={2} color="#eef0e8" />
    </>
  );
};

/** Hạt sinh học lơ lửng + Đế Hologram khoa học làm nền không gian 3D */
const BioStageDecor: React.FC<{ theme: VisualTheme; showGrid: boolean }> = ({ theme, showGrid }) => {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, colors } = useMemo(() => {
    const count = 55;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#38bdf8'),
      new THREE.Color('#34d399'),
      new THREE.Color('#a78bfa'),
      new THREE.Color('#fbbf24'),
    ];
    for (let i = 0; i < count; i++) {
      const r = 4.2 + Math.random() * 5.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = (Math.random() - 0.5) * 7.5;
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      const c = palette[i % palette.length];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, []);

  useFrame(({ clock }) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = clock.elapsedTime * 0.025;
      pointsRef.current.position.y = Math.sin(clock.elapsedTime * 0.4) * 0.12;
    }
  });

  // Hạt nền phải TRÒN (pointsMaterial mặc định vẽ ô vuông – lỗi I10 Bài 13)
  const dotTexture = useMemo(() => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 64;
    const ctx = cv.getContext('2d')!;
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.85)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(cv);
  }, []);

  const ringColor = theme === 'daylight' ? '#0284c7' : theme === 'microscope' ? '#06b6d4' : '#38bdf8';

  return (
    <group>
      {/* Hạt vi sinh / phân tử lơ lửng trong không gian */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={theme === 'daylight' ? 0.055 : 0.07}
          map={dotTexture}
          alphaTest={0.01}
          vertexColors
          transparent
          opacity={theme === 'daylight' ? 0.22 : 0.38}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      {/* Đế Hologram khoa học dưới đáy */}
      {showGrid && (
        <group position={[0, -3.15, 0]}>
          {/* Đĩa nền mờ */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <circleGeometry args={[4.8, 64]} />
            <meshBasicMaterial
              color={theme === 'daylight' ? '#e2e8f0' : '#082f49'}
              transparent
              opacity={theme === 'daylight' ? 0.35 : 0.16}
              depthWrite={false}
            />
          </mesh>
          {/* Các vòng tròn đồng tâm định vị không gian */}
          {[1.6, 2.9, 4.2, 4.78].map((radius, idx) => (
            <mesh key={idx} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01 * (idx + 1), 0]}>
              <ringGeometry args={[radius - (idx === 3 ? 0.03 : 0.015), radius, 64]} />
              <meshBasicMaterial
                color={ringColor}
                transparent
                opacity={idx === 3 ? 0.32 : 0.15}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Vân bề mặt hữu cơ procedural (canvas noise, dùng chung mọi vật liệu) */
/* ------------------------------------------------------------------ */
let _grainTex: THREE.Texture | null = null;
let _roughTex: THREE.Texture | null = null;
function makeNoiseCanvas(size: number, base: number, amp: number, blobs: number): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = `rgb(${base},${base},${base})`;
  ctx.fillRect(0, 0, size, size);
  // value-noise nhiều lớp: đốm mềm chồng nhau -> vân sần sinh học, không nhiễu hạt số
  let seed = 1234567;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let layer = 0; layer < 8; layer++) {
    const n = blobs * (layer + 1);
    const rad = size / (4 + layer * 6);
    for (let i = 0; i < n; i++) {
      const x = rnd() * size, y = rnd() * size;
      const v = Math.round(base + (rnd() - 0.5) * 2 * amp);
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad * (0.5 + rnd()));
      g.addColorStop(0, `rgba(${v},${v},${v},${0.42 - layer * 0.04})`);
      g.addColorStop(1, 'rgba(128,128,128,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, rad * 1.6, 0, Math.PI * 2); ctx.fill();
      // quấn mép để texture lặp không lộ đường nối
      ctx.beginPath(); ctx.arc(x - size, y, rad * 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y - size, rad * 1.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  return cv;
}
export function grainTexture(): THREE.Texture {
  if (!_grainTex) {
    _grainTex = new THREE.CanvasTexture(makeNoiseCanvas(512, 128, 118, 110));
    _grainTex.wrapS = _grainTex.wrapT = THREE.RepeatWrapping;
    _grainTex.repeat.set(11, 11);
    _grainTex.anisotropy = 4;
  }
  return _grainTex;
}
export function roughTexture(): THREE.Texture {
  if (!_roughTex) {
    _roughTex = new THREE.CanvasTexture(makeNoiseCanvas(512, 175, 85, 90));
    _roughTex.wrapS = _roughTex.wrapT = THREE.RepeatWrapping;
    _roughTex.repeat.set(11, 11);
    _roughTex.anisotropy = 4;
  }
  return _roughTex;
}
let _albedoTex: THREE.Texture | null = null;
/** Biến thiên màu nền gần trắng (nhân với color): bề mặt loang nhẹ như mô thật, hết phẳng một màu */
export function albedoTexture(): THREE.Texture {
  if (!_albedoTex) {
    _albedoTex = new THREE.CanvasTexture(makeNoiseCanvas(512, 232, 26, 100));
    _albedoTex.wrapS = _albedoTex.wrapT = THREE.RepeatWrapping;
    _albedoTex.repeat.set(5, 5);
    _albedoTex.colorSpace = THREE.SRGBColorSpace;
    _albedoTex.anisotropy = 4;
  }
  return _albedoTex;
}
/** Màu tươi sáng rõ nét (Nam duyệt hướng 09/12): giữ bão hòa gốc, sáng hơn nhẹ */
const _mutedCache = new Map<string, string>();
export function mutedColor(c: string): string {
  const hit = _mutedCache.get(c);
  if (hit) return hit;
  const col = new THREE.Color(c);
  const hsl = { h: 0, s: 0, l: 0 };
  col.getHSL(hsl);
  col.setHSL(hsl.h, Math.min(1, hsl.s * 1.08), Math.min(0.94, hsl.l * 1.04 + 0.02));
  const out = `#${col.getHexString()}`;
  _mutedCache.set(c, out);
  return out;
}
/** Phá độ tròn hoàn hảo: dời đỉnh theo nhiễu sin nhiều tần số, tính lại pháp tuyến */
export function organic(geo: THREE.BufferGeometry, amp = 0.014, freq = 2.6): THREE.BufferGeometry {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    n.copy(v).normalize();
    const d = amp * (
      Math.sin(v.x * freq * 1.7 + v.y * freq) * 0.55 +
      Math.sin(v.y * freq * 2.3 - v.z * freq * 1.3) * 0.3 +
      Math.sin(v.z * freq * 3.1 + v.x * freq * 0.8) * 0.15
    );
    v.addScaledVector(n, d);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

/* ------------------------------------------------------------------ */
/* Primitive helpers (Nâng cấp MeshPhysicalMaterial & High-Poly)       */
/* ------------------------------------------------------------------ */
type V3 = [number, number, number];

/* Cache vật liệu dùng chung (đợt 2, Sinh 11/12): cùng thông số thì dùng
 * chung một MeshPhysicalMaterial cho mọi mesh/mọi giai đoạn dựng sẵn */
const _matCache = new Map<string, THREE.MeshPhysicalMaterial>();
function cachedMaterial(p: {
  c: string; o: number; r: number; m: number; intensity: number;
  isTranslucent: boolean; opacity: number; envMapIntensity: number;
  side: THREE.Side; wire: boolean;
}): THREE.MeshPhysicalMaterial {
  const key = [p.c, p.o, p.r, p.m, p.intensity, p.opacity, p.envMapIntensity, p.side, p.wire].join('|');
  let mat = _matCache.get(key);
  if (!mat) {
    mat = new THREE.MeshPhysicalMaterial({
      color: p.c,
      map: albedoTexture(),
      roughness: p.r,
      metalness: p.m,
      clearcoat: p.isTranslucent ? 0.22 : 0.06,
      clearcoatRoughness: 0.62,
      sheen: 0.35,
      sheenRoughness: 0.85,
      sheenColor: new THREE.Color(p.c),
      iridescence: 0,
      ior: 1.38,
      thickness: 0,
      attenuationColor: new THREE.Color(p.c),
      attenuationDistance: 100,
      bumpMap: grainTexture(),
      bumpScale: p.isTranslucent ? 0.35 : 1.2,
      roughnessMap: roughTexture(),
      envMapIntensity: p.envMapIntensity,
      transparent: p.isTranslucent,
      opacity: p.opacity,
      depthWrite: p.o >= 0.92,
      emissive: new THREE.Color(p.c),
      emissiveIntensity: p.intensity,
      side: p.side,
      wireframe: p.wire,
    });
    _matCache.set(key, mat);
  }
  return mat;
}

/** Vật liệu PBR sinh học cao cấp: có độ bóng màng (clearcoat), tán xạ nhẹ (sheen) & tự phát sáng khi chọn */
export const M: React.FC<{
  c: string;
  o?: number;
  r?: number;
  m?: number;
  e?: number;
  side?: THREE.Side;
  wire?: boolean;
}> = ({ c: cRaw, o = 1, r = 0.68, m = 0.0, e = 0, side, wire }) => {
  const c = mutedColor(cRaw);
  const { selected, hovered, perf } = useContext(SceneCtx);
  const pid = useContext(PartIdCtx);
  const isSelected = Boolean(pid && selected === pid);
  const isHovered = Boolean(pid && hovered === pid);
  const active = isSelected || isHovered;

  // Không tự phát sáng nền (emissive cao là nguyên nhân màu pastel rửa trôi, mất chiều sâu)
  const baseEmissive = e > 0 ? e : 0.05;
  const intensity = isSelected ? 0.55 : isHovered ? 0.3 : baseEmissive;
  const isTranslucent = o < 1;

  // Đợt 2 (Sinh 11/12): tái dùng vật liệu từ cache dùng chung — chuyển giai
  // đoạn không tạo vật liệu mới, không biên dịch lại chương trình đổ bóng.
  // Trạng thái chọn/hover nằm trong khóa cache nên highlight vẫn đúng bộ phận.
  if (perf) {
    const mat = cachedMaterial({
      c, o, r: active ? Math.max(0.22, r * 0.72) : r, m, intensity, isTranslucent,
      opacity: isSelected && isTranslucent ? Math.min(0.92, o + 0.18) : isTranslucent ? o * 0.72 : o,
      envMapIntensity: active ? 1.0 : 0.75,
      side: side ?? THREE.FrontSide, wire: !!wire,
    });
    return <primitive object={mat} attach="material" dispose={null} />;
  }

  return (
    <meshPhysicalMaterial
      color={c}
      map={albedoTexture()}
      roughness={active ? Math.max(0.22, r * 0.72) : r}
      metalness={m}
      clearcoat={isTranslucent ? 0.22 : 0.06}
      clearcoatRoughness={0.62}
      sheen={0.35}
      sheenRoughness={0.85}
      sheenColor={c}
      iridescence={0}
      ior={1.38}
      thickness={0}
      attenuationColor={c}
      attenuationDistance={100}
      bumpMap={grainTexture()}
      bumpScale={isTranslucent ? 0.35 : 1.2}
      roughnessMap={roughTexture()}
      envMapIntensity={active ? 1.0 : 0.75}
      transparent={isTranslucent}
      opacity={isSelected && isTranslucent ? Math.min(0.92, o + 0.18) : isTranslucent ? o * 0.72 : o}
      depthWrite={o >= 0.92}
      emissive={c}
      emissiveIntensity={intensity}
      side={side ?? THREE.FrontSide}
      wireframe={wire}
    />
  );
};

/** Nhóm bộ phận bấm được với hiệu ứng phản hồi mượt khi chọn */
export const Part: React.FC<{ id: string; children: React.ReactNode } & Omit<ThreeElements['group'], 'id'>> = ({
  id: ownId,
  children,
  ...rest
}) => {
  const { onPick, setHovered, partsById, t, preload } = useContext(SceneCtx);
  // Nội tạng dùng chung mang tên bộ phận của bài gốc: bài này không có tên đó thì tính vào bộ phận bao ngoài
  const outer = useContext(PartIdCtx);
  const id = !partsById[ownId] && outer && partsById[outer] ? outer : ownId;
  const info = partsById[id];
  if (!visibleAtT(info?.stages, t)) return null;

  return (
    <PartIdCtx.Provider value={id}>
      <group
        userData={{ part: id }}
        {...rest}
        onClick={preload ? undefined : (e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          if (e.delta > 6) return; // vừa kéo xoay xong, không tính là bấm chọn
          onPick(id);
        }}
        onPointerOver={preload ? undefined : (e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          setHovered(id);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={preload ? undefined : () => {
          setHovered(null);
          document.body.style.cursor = 'auto';
        }}
      >
        {children}
      </group>
    </PartIdCtx.Provider>
  );
};

/** Thời gian một lần chuyển cảnh (ms). Khoảng một giây là vừa mắt: nhanh hơn thì không kịp theo, chậm hơn thì sốt ruột */
const MS_CHUYEN = 1250;

/** Giữ bộ vẽ để chụp cảnh cũ lúc chuyển giai đoạn */
const LuuCanh: React.FC<{ vao: React.MutableRefObject<Canh | null>; moc: number }> = ({ vao, moc }) => {
  const gl = useThree(s => s.gl), scene = useThree(s => s.scene), camera = useThree(s => s.camera), clock = useThree(s => s.clock);
  useEffect(() => {
    const goc = gl.render, dem = clock.getDelta, ve = goc.bind(gl);
    const c: Canh = {
      gl, scene, camera, moc: -1, ve, nghi: false,
      dung: () => { if (c.nghi) return; c.nghi = true; clock.getDelta = () => 0; },
      chay: () => { if (!c.nghi) return; c.nghi = false; clock.getDelta = dem; clock.oldTime = performance.now(); },
    };
    gl.render = ((s: THREE.Scene, k: THREE.Camera) => { if (!c.nghi) ve(s, k); }) as typeof gl.render;
    vao.current = c;
    { const W = window as unknown as { __thu?: boolean; __canhC?: Canh }; if (W.__thu) W.__canhC = c; }
    return () => { c.chay(); gl.render = goc; vao.current = null; };
  }, [gl, scene, camera, clock, vao]);
  useEffect(() => { if (vao.current) vao.current.moc = moc; }, [moc, vao, gl, scene, camera]);
  return null;
};

const CHUOT_XOAY = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.PAN, RIGHT: THREE.MOUSE.PAN }, CHUOT_KEO = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.PAN, RIGHT: THREE.MOUSE.ROTATE };
const NGON_XOAY = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }, NGON_KEO = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_PAN };

/** Máy yếu thì giảm độ nét từng nấc để hình chạy đều; nhớ lại cho những bài mở sau */
const NET = [1.5, 1.15, 0.85];
const nacNho = (): number => { try { return Math.min(NET.length - 1, Math.max(0, Number(sessionStorage.getItem('net3d')) || 0)); } catch { return 0; } };
const TuChinhNet: React.FC<{ nac: number; doi: (n: number) => void; canh: React.MutableRefObject<Canh | null> }> = ({ nac, doi, canh }) => {
  const d = useRef({ truoc: 0, tong: 0, n: 0, tu: performance.now() + 2500 });
  useEffect(() => { d.current = { truoc: 0, tong: 0, n: 0, tu: performance.now() + 1500 }; }, [nac]);
  useFrame(() => {
    const q = d.current, now = performance.now(), dt = now - q.truoc; q.truoc = now;
    if ((window as unknown as { __thu?: boolean }).__thu || nac >= NET.length - 1 || now < q.tu || document.hidden) return;
    if (canh.current?.nghi || dt > 400) { q.tong = 0; q.n = 0; return; } // đang chuyển cảnh, hay vừa quay lại trang
    q.tong += dt;
    if (++q.n >= 50) { const tb = q.tong / q.n; q.tong = 0; q.n = 0; if (tb > 27) { try { sessionStorage.setItem('net3d', String(nac + 1)); } catch { /* không lưu được thì thôi */ } doi(nac + 1); } }
  });
  return null;
};

/** Xếp nhãn ngay sau khi khung hình vẽ xong (ảnh mô hình còn trong bộ đệm nên dò được chỗ trống) */
const GiuNhan: React.FC<{ xep: XepNhan; host: React.RefObject<HTMLDivElement | null>; lop: React.RefObject<HTMLDivElement | null>; moc: number; canh: React.MutableRefObject<Canh | null> }> = ({ xep, host, lop, moc, canh }) => {
  const gl = useThree(s => s.gl), camera = useThree(s => s.camera), m = useRef(moc);
  m.current = moc;
  useEffect(() => addAfterEffect(() => { if (host.current && lop.current && !canh.current?.nghi) xep.khung(host.current, lop.current, gl, camera, m.current); }), [xep, gl, camera, host, lop, canh]);
  return null;
};

/** Báo khi mô hình đã vẽ xong khung hình đầu tiên */
const BaoDaVe: React.FC<{ xong: () => void }> = ({ xong }) => {
  const dem = useRef(0);
  useFrame(() => { if (dem.current < 3 && ++dem.current === 3) xong(); });
  return null;
};

/** Nhãn 3D song ngữ hiện đại có ghim định vị (3D Anchor Pin) & chống đè nhãn */
export const Label: React.FC<{ id: string; p: V3; side?: 'l' | 'r'; anchor?: V3; onlySelected?: boolean;
  /** vị trí / điểm trỏ riêng cho từng giai đoạn (đếm từ 0) khi bộ phận nằm chỗ khác nhau */
  at?: Record<number, { p?: V3; anchor?: V3 }> }> = ({ id, p: p0, anchor: anchor0, onlySelected, at }) => {
  const { labelMode, quizActive, partsById, selected, hovered, t, stage, perf, preload, onPick, setHovered, tro, xep } = useContext(SceneCtx);
  const info = partsById[id], own = at?.[stage], fix = tro?.[id]?.[stage];
  const anchor = fix ?? own?.anchor ?? anchor0;
  // điểm trỏ dời xa thì dời nhãn theo để đường kẻ không băng ngang cả hình
  const far = fix && anchor0 && Math.hypot(fix[0] - anchor0[0], fix[1] - anchor0[1]) > 1.6;
  const p: V3 = own?.p ?? (far ? [Math.max(-4.4, Math.min(4.4, p0[0] + fix[0] - anchor0[0])), Math.max(-2.9, Math.min(3, p0[1] + fix[1] - anchor0[1])), p0[2]] : p0);
  const isSel = selected === id;
  const isHov = hovered === id;

  // C3: Sinh 11/12 nhãn ẩn theo đúng giai đoạn hiện tại (mốc gần nhất),
  // không treo sang giai đoạn bộ phận đã ẩn trong lúc chuyển
  const hiddenByStage = !info || fix === null || (perf
    ? (!!info.stages && !info.stages.includes(stage))
    : !visibleAtT(info.stages, t));
  const hiddenByMode =
    labelMode === 'none' ||
    quizActive ||
    (labelMode === 'focus' && !isSel && !isHov) ||
    // Nhãn phụ: chỉ hiện khi học sinh bấm chọn đúng bộ phận (giảm chen chúc nhãn)
    (onlySelected && !isSel && !isHov);
  const dampVisible = useContext(DampVisibleCtx);
  const hidden = hiddenByStage || hiddenByMode || !dampVisible;

  const portal = usePortal();

  const khoa = `n:${id}:${React.useId()}`, nhom = useRef<THREE.Group>(null);
  const gan = React.useCallback((el: HTMLElement | null) => xep?.gan(khoa, el), [xep, khoa]);
  const mau = info?.color ?? '#334155';
  useEffect(() => { if (!preload && !hidden) xep?.dat(khoa, { nhom: nhom.current, diem: anchor ?? null, mau, chon: isSel, the: false }); },
    [xep, khoa, preload, hidden, labelMode, mau, isSel, anchor?.[0], anchor?.[1], anchor?.[2], p[0], p[1], p[2]]);
  useEffect(() => () => xep?.bo(khoa), [xep, khoa]);

  // Bản giai đoạn dựng sẵn đang ẩn: không dựng nhãn/đường dẫn (đợt 2 B).
  // Đặt sau hooks để số hooks không đổi khi bản này thành giai đoạn hiện.
  if (preload) return null;

  return (
    <group ref={nhom} position={p} userData={{ nhan: hiddenByStage || !dampVisible ? null : id, tro: anchor }}>
      {/* Điểm neo 3D phát sáng tại vị trí nhãn */}
      {!hidden && info && !anchor && (
        <mesh scale={isSel ? 1.45 : isHov ? 1.2 : 1} userData={{ noCast: true }}>
          <sphereGeometry args={[0.042, 16, 12]} />
          <meshBasicMaterial color={isSel ? '#fbbf24' : info.color} />
        </mesh>
      )}
      <Html
        portal={portal}
        position={[0, 0.08, 0]}
        center
        calculatePosition={viTriNhan}
        zIndexRange={isSel ? [90, 60] : isHov ? [55, 35] : [25, 0]}
        style={{ pointerEvents: hidden ? 'none' : 'auto' }}
      >
        {!hidden && info && (
          <div ref={gan} className="flex flex-col items-center select-none" data-bio-label={id}>
            <button
              onClick={() => onPick(id)}
              onMouseEnter={() => setHovered(id)}
              onMouseLeave={() => setHovered(null)}
              style={{ width: 'max-content', maxWidth: labelMode === 'both' ? 190 : 150 }}
              className={`group relative max-w-[min(44vw,190px)] whitespace-normal break-words rounded px-1.5 py-0.5 sm:px-2 text-left transition-all duration-150 ${
                isSel
                  ? 'bg-teal-950 text-white ring-2 ring-amber-300'
                  : isHov
                  ? 'bg-white text-slate-900 ring-1 ring-teal-700 shadow-md scale-105'
                  : 'bg-white text-slate-800 border border-slate-900/15 hover:border-teal-700/60 shadow-sm'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{
                    backgroundColor: info.color,
                    boxShadow: `0 0 8px ${info.color}`,
                  }}
                />
                <div>
                  {labelMode !== 'en' && (
                    <span className={`block text-[11px] sm:text-xs font-semibold leading-tight tracking-tight ${perf ? 'line-clamp-2' : ''} ${isSel ? 'text-white' : 'text-slate-900'}`}>
                      {info.nameVi}
                    </span>
                  )}
                  {labelMode !== 'vi' && (
                    <span
                      className={`block leading-tight ${perf ? 'line-clamp-2' : ''} ${
                        labelMode === 'en'
                          ? `text-[11px] sm:text-xs font-semibold ${isSel ? 'text-teal-200' : 'text-teal-800'}`
                          : `text-[10px] sm:text-[11px] font-medium ${isSel ? 'text-teal-200/90' : 'text-teal-800/85'}`
                      }`}
                    >
                      {info.nameEn}
                    </span>
                  )}
                </div>
              </div>
            </button>
          </div>
        )}
      </Html>
    </group>
  );
};

export const Ball: React.FC<{ p?: V3; r?: number; c: string; o?: number; seg?: number; s?: V3 }> = ({
  p = [0, 0, 0],
  r = 0.2,
  c,
  o,
  seg = r < 0.12 ? 16 : 28,
  s,
}) => (
  <mesh position={p} scale={s}>
    <sphereGeometry args={[r, Math.max(16, seg), Math.max(12, Math.round(seg * 0.75))]} />
    <M c={c} o={o} />
  </mesh>
);

const UP = new THREE.Vector3(0, 1, 0);
/** Thanh trụ nối 2 điểm */
export const Rod: React.FC<{ a: V3; b: V3; r?: number; c: string; o?: number; noCast?: boolean }> = ({
  a,
  b,
  r = 0.04,
  c,
  o,
  noCast,
}) => {
  const { pos, quat, len } = useMemo(() => {
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
    const dir = vb.clone().sub(va);
    const len = Math.max(0.0001, dir.length());
    const quat = new THREE.Quaternion().setFromUnitVectors(UP, dir.clone().normalize());
    return { pos: va.add(vb).multiplyScalar(0.5), quat, len };
  }, [a[0], a[1], a[2], b[0], b[1], b[2]]);
  return (
    <mesh position={pos} quaternion={quat} userData={{ noCast }}>
      <cylinderGeometry args={[r, r, len, 20]} />
      <M c={c} o={o} />
    </mesh>
  );
};

/** Ống cong mượt qua các điểm */
export const Tube: React.FC<{ pts: V3[]; r?: number; c: string; o?: number; closed?: boolean; seg?: number }> = ({
  pts,
  r = 0.05,
  c,
  o,
  closed,
  seg,
}) => {
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q)), !!closed);
    return new THREE.TubeGeometry(curve, seg || Math.max(28, pts.length * 11), r, 12, !!closed);
  }, [JSON.stringify(pts), r, closed, seg]);
  return (
    <mesh geometry={geo}>
      <M c={c} o={o} />
    </mesh>
  );
};

export const Caps: React.FC<{ p?: V3; len?: number; r?: number; c: string; o?: number; rot?: V3 }> = ({
  p = [0, 0, 0],
  len = 1,
  r = 0.2,
  c,
  o,
  rot,
}) => (
  <mesh position={p} rotation={rot}>
    <capsuleGeometry args={[r, len, 10, 20]} />
    <M c={c} o={o} />
  </mesh>
);

export const BoxM: React.FC<{ p?: V3; s?: V3; c: string; o?: number; rot?: V3 }> = ({
  p = [0, 0, 0],
  s = [1, 1, 1],
  c,
  o,
  rot,
}) => (
  <mesh position={p} rotation={rot}>
    <boxGeometry args={s} />
    <M c={c} o={o} r={0.32} m={0.12} />
  </mesh>
);

export const Ring: React.FC<{
  p?: V3;
  R?: number;
  r?: number;
  c: string;
  o?: number;
  rot?: V3;
  arc?: number;
}> = ({ p = [0, 0, 0], R = 1, r = 0.05, c, o, rot, arc }) => (
  <mesh position={p} rotation={rot}>
    <torusGeometry args={[R, r, 18, 64, arc ?? Math.PI * 2]} />
    <M c={c} o={o} e={0.22} />
  </mesh>
);

export const Cyl: React.FC<{
  p?: V3;
  rt?: number;
  rb?: number;
  h?: number;
  c: string;
  o?: number;
  rot?: V3;
  seg?: number;
  open?: boolean;
}> = ({ p = [0, 0, 0], rt = 0.3, rb, h = 1, c, o, rot, seg = 32, open }) => (
  <mesh position={p} rotation={rot}>
    <cylinderGeometry args={[rt, rb ?? rt, h, seg, 1, !!open]} />
    <M c={c} o={o} side={open ? THREE.DoubleSide : undefined} />
  </mesh>
);

/** Bán cầu/hình cầu cắt để nhìn vào bên trong tế bào – nâng cấp độ mịn & độ bóng màng sinh chất */
export const Shell: React.FC<{ p?: V3; r?: number; c: string; o?: number; s?: V3; cut?: number }> = ({
  p = [0, 0, 0],
  r = 1,
  c,
  o = 0.26,
  s,
  cut = 1.35,
}) => (
  <group position={p} scale={s} rotation={[0, 0.6, 0]}>
    <mesh raycast={() => null}>
      <sphereGeometry args={[r, 48, 36, cut, Math.PI * 2 - cut]} />
      <M c={c} o={o} side={THREE.DoubleSide} r={0.18} />
    </mesh>
    {/* Lớp màng trong tạo chiều sâu mặt cắt */}
    <mesh scale={0.985} raycast={() => null}>
      <sphereGeometry args={[r, 48, 32, cut, Math.PI * 2 - cut]} />
      <M c={c} o={o * 0.55} side={THREE.BackSide} r={0.35} />
    </mesh>
  </group>
);

/** Nhóm tự chuyển động mượt tới vị trí/tỉ lệ/góc quay đích.
 *  exact=true (timeline): đặt đúng giá trị nội suy theo t mỗi khung hình,
 *  scrub tua tới đâu hình ở đó, không trễ damp. */
export const Damp: React.FC<{
  to?: V3;
  s?: number;
  rot?: V3;
  speed?: number;
  exact?: boolean;
  children: React.ReactNode;
}> = ({ to = [0, 0, 0], s = 1, rot = [0, 0, 0], speed = 3, exact, children }) => {
  const { preload } = useContext(SceneCtx);
  const parentVisible = useContext(DampVisibleCtx);
  const ref = useRef<THREE.Group>(null);
  const tp = useMemo(() => new THREE.Vector3(...to), [to[0], to[1], to[2]]);
  const te = useMemo(() => new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), [rot[0], rot[1], rot[2]]);
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g || exact || preload) return;
    const k = 1 - Math.exp(-dt * speed);
    g.position.lerp(tp, k);
    const cs = g.scale.x + (Math.max(0.0001, s) - g.scale.x) * k;
    g.scale.setScalar(cs);
    g.quaternion.slerp(te, k);
    g.visible = cs > 0.02;
  });
  if (exact) {
    return (
      <DampVisibleCtx.Provider value={parentVisible && s > 0.5}>
        <group position={to} scale={Math.max(0.0001, s)} rotation={rot} visible={s > 0.02}>
          {children}
        </group>
      </DampVisibleCtx.Provider>
    );
  }
  return (
    <DampVisibleCtx.Provider value={parentVisible && s > 0.02}>
      <group ref={ref} position={to} scale={Math.max(0.0001, s)}>
        {children}
      </group>
    </DampVisibleCtx.Provider>
  );
};

/** Nhóm quay liên tục */
export const Spin: React.FC<{ speed?: number; axis?: 'x' | 'y' | 'z'; children: React.ReactNode } & ThreeElements['group']> = ({
  speed = 0.4,
  axis = 'y',
  children,
  ...rest
}) => {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation[axis] += dt * speed;
  });
  return (
    <group ref={ref} {...rest}>
      {children}
    </group>
  );
};

/** Hạt năng lượng / phân tử chuyển động theo đường (vòng lặp) – có hào quang phát sáng */
export const Flow: React.FC<{
  path: V3[];
  n?: number;
  r?: number;
  c: string;
  speed?: number;
  offset?: number;
}> = ({ path, n = 6, r = 0.08, c, speed = 0.25, offset = 0 }) => {
  const { preload } = useContext(SceneCtx);
  const curve = useMemo(() => new THREE.CatmullRomCurve3(path.map(q => new THREE.Vector3(...q))), [JSON.stringify(path)]);
  const refs = useRef<(THREE.Group | null)[]>([]);
  useFrame(({ clock }) => {
    if (preload) return;
    const t = clock.elapsedTime * speed + offset;
    refs.current.forEach((g, i) => {
      if (!g) return;
      const u = (t + i / n) % 1;
      curve.getPointAt(u, g.position);
      // hiện dần ở đầu đường, mờ dần ở cuối đường: hạt không nhảy từ cuối về đầu
      const x = Math.min(1, Math.min(u, 1 - u) * 9);
      g.scale.setScalar(Math.max(0.001, x * x * (3 - 2 * x)));
    });
  });
  return (
    <group userData={{ dong: true }}>
      {Array.from({ length: n }).map((_, i) => (
        <group key={i} ref={el => (refs.current[i] = el)}>
          <mesh>
            <sphereGeometry args={[r, 16, 12]} />
            <M c={c} e={0.65} r={0.15} />
          </mesh>
          <mesh>
            <sphereGeometry args={[r * 1.65, 12, 10]} />
            <meshBasicMaterial color={c} transparent opacity={0.28} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** Dao động nhẹ (bập bềnh) */
export const Bob: React.FC<{ amp?: number; speed?: number; phase?: number; children: React.ReactNode }> = ({
  amp = 0.08,
  speed = 1.2,
  phase = 0,
  children,
}) => {
  const { preload } = useContext(SceneCtx);
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current && !preload) ref.current.position.y = Math.sin(clock.elapsedTime * speed + phase) * amp;
  });
  return <group ref={ref}>{children}</group>;
};

/** Mũi tên chỉ hướng 3D phát sáng */
export const Arrow: React.FC<{ a: V3; b: V3; c?: string; r?: number }> = ({ a, b, c = '#fbbf24', r = 0.035 }) => {
  const { tip, quat } = useMemo(() => {
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
    const dir = vb.clone().sub(va).normalize();
    return { tip: vb, quat: new THREE.Quaternion().setFromUnitVectors(UP, dir) };
  }, [a.join(), b.join()]);
  // thân mũi tên luôn chạm vào đầu nhọn, kể cả mũi tên dài
  const L = Math.max(1e-6, Math.hypot(tip.x - a[0], tip.y - a[1], tip.z - a[2])), kk = Math.min(0.5, (r * 2.6) / L);
  const shaftEnd: V3 = [tip.x - (tip.x - a[0]) * kk, tip.y - (tip.y - a[1]) * kk, tip.z - (tip.z - a[2]) * kk];
  return (
    <group>
      <Rod a={a} b={shaftEnd} r={r} c={c} noCast />
      <mesh position={tip} quaternion={quat} userData={{ noCast: true }}>
        <coneGeometry args={[r * 3.2, r * 7.5, 20]} />
        <M c={c} e={0.35} />
      </mesh>
    </group>
  );
};

const MAU_THE = { amber: '#b45309', sky: '#0369a1', rose: '#be123c', emerald: '#047857', slate: '#334155' };
/** Chữ nổi công thức / chú thích trong không gian */
export const Tag: React.FC<{
  p: V3;
  children: React.ReactNode;
  tone?: 'amber' | 'sky' | 'rose' | 'emerald' | 'slate';
  show?: boolean;
  /** khung hẹp (điện thoại) thì cất đi vì đã có nhãn cùng nghĩa */
  anHep?: boolean;
  /** khung hẹp: bề ngang tối đa (px) để cả hàng thẻ vẫn đứng thẳng cột với vật của nó */
  rongHep?: number;
}> = ({ p: p0, children, tone = 'slate', show = true, anHep, rongHep }) => {
  const hep = useThree(s => s.size.width < 600);
  const { labelMode, quizActive, perf, preload, the, stage, xep } = useContext(SceneCtx);
  const chu = chuCua(children).trim(), bang = the?.[stage], rieng = bang?.[chu + '|' + tone] ?? bang?.[chu], p = rieng?.p ?? p0, tro = rieng?.tro;
  const dampVisible = useContext(DampVisibleCtx);
  const tones: Record<string, string> = {
    amber: 'bg-amber-400/95 text-slate-950 border-amber-200',
    sky: 'bg-sky-500/95 text-white border-sky-300/40',
    rose: 'bg-rose-500/95 text-white border-rose-300/40',
    emerald: 'bg-emerald-500/95 text-white border-emerald-300/40',
    slate: 'bg-slate-900/90 text-slate-100 border-white/20',
  };
  const portal = usePortal();
  // đang chơi tìm bộ phận thì cất cả thẻ chú thích
  const hien = show && dampVisible && !(anHep && hep) && labelMode !== 'none' && !quizActive, khoa = 't' + React.useId(), nhom = useRef<THREE.Group>(null);
  const gan = React.useCallback((el: HTMLElement | null) => xep?.gan(khoa, el), [xep, khoa]);
  useEffect(() => { if (!preload && hien) xep?.dat(khoa, { nhom: nhom.current, diem: tro ?? null, mau: MAU_THE[tone], chon: false, the: true }); },
    [xep, khoa, preload, hien, chu, tone, tro?.[0], tro?.[1], tro?.[2], p[0], p[1], p[2]]);
  useEffect(() => () => xep?.bo(khoa), [xep, khoa]);
  if (preload) return null; // bản giai đoạn dựng sẵn đang ẩn (đợt 2 B)
  return (
    <group ref={nhom} position={p} userData={{ the: show && dampVisible ? chu : null, tro }}>
    <Html portal={portal} center calculatePosition={viTriNhan} zIndexRange={[15, 0]} style={{ pointerEvents: 'none' }}>
      {hien && (
        <div
          ref={gan}
          data-bio-tag="1"
          style={hep && rongHep ? { maxWidth: rongHep, paddingInline: 4 } : undefined}
          className={`w-max max-w-[min(40vw,164px)] whitespace-normal text-balance text-center leading-tight sm:max-w-none sm:whitespace-nowrap sm:leading-normal rounded-lg border px-2 py-1 sm:py-0.5 text-[10px] sm:text-[11.5px] font-semibold shadow-md ${tones[tone]}`}
        >
          {children}
        </div>
      )}
    </Html>
    </group>
  );
};

export function useStage() {
  return useContext(SceneCtx).stage;
}
/** Thời gian timeline liên tục t (số nguyên = mốc giai đoạn) */
export function useTimeline() {
  return useContext(SceneCtx).t;
}

/* ------------------------------------------------------------------ */
/* Shell – Khung giao diện Studio 3D quanh Canvas                      */
/* ------------------------------------------------------------------ */
interface ShellProps {
  def: ModelDef;
  onQuizFinish?: (correct: number, total: number) => void;
}

/** Tự fit khung hình theo bounding box của mô hình (+ lề cho nhãn) để vật/nhãn không bị cắt ở camera mặc định.
 *  Chỉ lùi camera ra xa hơn vị trí tác giả đã đặt (không tiến gần hơn), giữ nguyên hướng nhìn. */
const AutoFitCamera: React.FC<{
  groupRef: React.RefObject<THREE.Group | null>;
  stage: number;
  defCamera: [number, number, number];
  fov: number;
  controlsRef: React.RefObject<any>;
  /** Timeline: fit một lần, không tiến gần hơn camera tác giả (mốc sau trải rộng hơn mốc đầu) */
  timeline?: boolean;
  /** đã vẽ xong mô hình: bài nặng tải lâu nên phải căn lại, nếu không khung hình lệch */
  daVe?: boolean;
  khung?: [number, number, number, number];
  /** nơi ghi lại góc nhìn đã căn, để các nút Chuẩn, Gần, Từ trên, Nghiêng dùng chung */
  vua: React.MutableRefObject<Vua | null>;
}> = ({ groupRef, stage, defCamera, fov, controlsRef, timeline, daVe, khung, vua }) => {
  const { camera, size } = useThree();
  const daKeo = useRef(false); // học sinh đã tự xoay thì không giật góc nhìn về nữa
  useEffect(() => { daKeo.current = false; }, [stage, size.width, size.height]);
  useEffect(() => {
    const ctrl = controlsRef.current, keo = () => { daKeo.current = true; };
    ctrl?.addEventListener?.('start', keo);
    const fit = () => {
      if (size.width < 50 || daKeo.current) return;
      const dat = (target: THREE.Vector3, dist: number) => {
        vua.current = { tam: target.clone(), xa: dist, khung };
        camera.position.copy(target).add(new THREE.Vector3(...defCamera).normalize().multiplyScalar(dist));
        const ctrl = controlsRef.current;
        if (ctrl) { ctrl.target.copy(target); ctrl.update(); } else camera.lookAt(target);
      };
      const tanV = Math.tan((fov * Math.PI) / 360), tyLe = size.width / size.height, xaGoc = Math.hypot(...defCamera) * (timeline ? 1 : 0.7);
      if (khung) {
        // cỡ đã đo sẵn trên hình vẽ thật: không phụ thuộc mạng nhanh hay chậm, máy nào cũng thấy trọn mô hình
        const [x0, y0, x1, y1] = khung, tx = THREE.MathUtils.clamp((x0 + x1) / 2, -1.2, 1.2), ty = THREE.MathUtils.clamp((y0 + y1) / 2, -1, 1);
        const nuaRong = Math.max(x1 - tx, tx - x0) + (tyLe < 1 ? 0.2 : 0.95), nuaCao = Math.max(y1 - ty, ty - y0) + 0.6; // chừa chỗ cho nhãn quanh mô hình
        dat(new THREE.Vector3(tx, ty, 0), Math.min(24, Math.max(xaGoc * 0.7, nuaCao / tanV, nuaRong / (tanV * tyLe))));
        return;
      }
      const g = groupRef.current;
      if (!g) return;
      const box = new THREE.Box3();
      let has = false;
      g.traverse(o => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh && mesh.geometry && mesh.visible && !mesh.userData.noFit) {
          // bỏ qua vật đã thu nhỏ về 0 (giai đoạn khác)
          const sc = new THREE.Vector3();
          mesh.getWorldScale(sc);
          if (Math.abs(sc.x) < 0.02) return;
          const im = mesh as unknown as THREE.InstancedMesh, inst = im.isInstancedMesh && mesh.userData.fitInst; // cỡ thật nằm ở ma trận từng bản sao
          if (inst) im.computeBoundingBox(); else mesh.geometry.computeBoundingBox();
          const bb = inst ? im.boundingBox : mesh.geometry.boundingBox;
          if (!bb) return;
          const b = bb.clone().applyMatrix4(mesh.matrixWorld);
          // bỏ qua hộp quá lớn bất thường (mặt nền trang trí)
          const sz = b.getSize(new THREE.Vector3());
          if (sz.x > 30 || sz.y > 30) return;
          box.union(b);
          has = true;
        }
      });
      if (!has || box.isEmpty()) return;
      const center = box.getCenter(new THREE.Vector3());
      const dims = box.getSize(new THREE.Vector3());
      // lề cho nhãn HTML quanh mô hình
      const w = dims.x + 0.85;
      const h = dims.y + 0.75;
      const distH = h / 2 / tanV;
      const distW = w / 2 / (tanV * tyLe);
      const needed = Math.max(distH, distW) + dims.z / 2;
      const dist = Math.min(17, Math.max(needed, xaGoc));
      // tâm nhìn: giữ gần gốc nhưng dịch theo tâm mô hình nếu lệch nhiều
      const target = center.clone();
      target.x = THREE.MathUtils.clamp(target.x, -1.2, 1.2);
      target.y = THREE.MathUtils.clamp(target.y, -1.0, 1.0);
      target.z = 0;
      dat(target, dist);
    };
    if (daVe || khung) fit();
    const t1 = khung ? undefined : setTimeout(fit, 450), t2 = khung ? undefined : setTimeout(fit, 1400);
    return () => { clearTimeout(t1); clearTimeout(t2); ctrl?.removeEventListener?.('start', keo); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, size.width, size.height, khung ? true : daVe, khung]);
  return null;
};

/** Bóng đổ gần như đứng yên nên không cần tính lại từng khung hình: cập nhật thưa (~10 lần/giây)
 *  để điện thoại chỉ phải vẽ cảnh một lượt mỗi khung thay vì ba. */
const ShadowThrottle: React.FC = () => {
  const gl = useThree(s => s.gl), scene = useThree(s => s.scene), camera = useThree(s => s.camera);
  useEffect(() => { const W = window as unknown as { __thu?: boolean; __canh?: unknown }; if (W.__thu) W.__canh = { scene, camera, lapKich }; }, [scene, camera]);
  const st = useRef({ n: 0, last: 0 });
  useEffect(() => { gl.shadowMap.autoUpdate = false; gl.shadowMap.needsUpdate = true; return () => { gl.shadowMap.autoUpdate = true; }; }, [gl]);
  useFrame(() => { const s = st.current, now = performance.now(); if (++s.n < 3 || now - s.last < 95) return; s.n = 0; s.last = now; gl.shadowMap.needsUpdate = true; });
  return null;
};
/** Bóng tiếp đất: mỗi lần tick chỉ vẽ lại một khung (frames=1) */
const ThrottledContact: React.FC<{ children: (tick: number) => React.ReactElement }> = ({ children }) => {
  const [tick, setTick] = useState(0);
  useEffect(() => { const id = setInterval(() => { if (!document.hidden) setTick(v => (v + 1) % 1000); }, 450); return () => clearInterval(id); }, []);
  return children(tick);
};

/** Bật cast/receive shadow cho mọi mesh của mô hình (vật trong suốt nhẹ không đổ bóng đặc) */
const Shadowify: React.FC<{ groupRef: React.RefObject<THREE.Group | null>; stage: number }> = ({ groupRef, stage }) => {
  // Lớp 1: lưới nhiều mặt chỉ vẽ ở máy quay chính, không vẽ lại ở lượt bóng tiếp đất
  const cam = useThree(s => s.camera);
  React.useLayoutEffect(() => { cam.layers.enable(1); }, [cam]);
  useEffect(() => {
    const apply = () => {
      groupRef.current?.traverse(o => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const mat = mesh.material as THREE.MeshPhysicalMaterial;
        const op = mat && 'opacity' in mat ? mat.opacity : 1;
        mesh.castShadow = op > 0.55 && !mesh.userData.noCast;
        mesh.receiveShadow = op > 0.55 && !mesh.userData.noRecv;
      });
    };
    const t1 = setTimeout(apply, 350);
    const t2 = setTimeout(apply, 1300);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [groupRef, stage]);
  return null;
};

/** Một bản giai đoạn dựng sẵn (đợt 2 B, Sinh 11/12): mọi giai đoạn mount
 *  một lần khi mở bài (hình học + vật liệu tạo sẵn), chuyển giai đoạn chỉ
 *  bật/tắt `visible` — không tạo mesh/texture/đèn mới lúc chuyển.
 *  Bản đang ẩn: tắt raycast để không chặn bấm vào cảnh hiện, không nhãn,
 *  không hiệu ứng vòng lặp (ctx.preload). React.memo: bản ẩn không render
 *  lại trong lúc timeline chạy. */
const StageCopy = React.memo(function StageCopy({ def, index, active, stage, tScene, ctx, idleCtx }: {
  def: ModelDef;
  index: number;
  active: boolean;
  stage: number;
  tScene: number;
  ctx: Ctx;
  idleCtx: Ctx;
}) {
  const ref = useRef<THREE.Group>(null);
  useEffect(() => {
    const g = ref.current;
    if (!g) return;
    g.userData.__stageCopy = true;
    g.traverse(o => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      if (active) {
        const orig = mesh.userData.__origRaycast as THREE.Mesh['raycast'] | undefined;
        if (orig) mesh.raycast = orig;
      } else {
        if (!mesh.userData.__origRaycast) mesh.userData.__origRaycast = mesh.raycast;
        mesh.raycast = () => null;
      }
    });
  }, [active]);
  return (
    <group ref={ref} visible={active}>
      <SceneCtx.Provider value={active ? ctx : idleCtx}>
        <def.Scene stage={active ? stage : index} t={active ? tScene : index} />
      </SceneCtx.Provider>
    </group>
  );
});

/** Biên dịch sẵn chương trình đổ bóng của mọi giai đoạn dựng sẵn ngay khi
 *  mở bài (lúc máy rảnh), để lần chuyển
 *  giai đoạn đầu không khựng vì compile shader/vật liệu mới */
const PreloadWarm: React.FC<{ defId: string }> = ({ defId }) => {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let cancelled = false;
    const run = () => {
      if (cancelled) return;
      // compile chỉ duyệt vật đang hiện: bật tạm mọi bản giai đoạn,
      // biên dịch xong tắt lại ngay (không nhấp nháy)
      const copies: THREE.Object3D[] = [];
      scene.traverse(o => { if (o.userData.__stageCopy) copies.push(o); });
      const prev = copies.map(o => o.visible);
      copies.forEach(o => { o.visible = true; });
      try {
        // dùng compile thay compileAsync: vẫn biên dịch nền, nhưng không có vòng chờ
        // kiểm tra lại vật liệu (vòng đó báo lỗi isReady khi vật liệu vừa bị gỡ)
        gl.compile(scene, camera);
      } catch { /* compile là tối ưu, lỗi thì bỏ qua */ }
      copies.forEach((o, i) => { o.visible = prev[i]; });
    };
    const ric = (window as any).requestIdleCallback as ((cb: () => void, opts?: { timeout: number }) => number) | undefined;
    const handle = ric ? ric(run, { timeout: 1500 }) : window.setTimeout(run, 350);
    return () => {
      cancelled = true;
      if (ric) (window as any).cancelIdleCallback?.(handle);
      else clearTimeout(handle);
    };
  }, [gl, scene, camera, defId]);
  return null;
};

export const ModelShell: React.FC<ShellProps> = ({ def, onQuizFinish }) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const [overlayReady, setOverlayReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const d = document.createElement('div');
    d.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:5';
    host.appendChild(d);
    overlayRef.current = d;
    setOverlayReady(true);
    return () => {
      setTimeout(() => d.remove(), 1500);
    };
  }, []);

  const [stageState, setStageState] = useState(0);
  /* Timeline liên tục: t float, số nguyên = mốc. playing chạy chuyển đoạn
     ~transitionSec giây rồi dừng ~1s ở mốc; target = đích animate của nút
     trước/sau/chọn mốc (không nhảy). Scrub đặt t trực tiếp. */
  const [t, setT] = useState(0);
  const [speed, setSpeed] = useState(1);
  const tRef = useRef(0);
  const playingRef = useRef(false);
  const speedRef = useRef(1);
  const targetRef = useRef<number | null>(null);
  const dwellRef = useRef(0);
  const doiCanhRef = useRef<(toi: number, ms: number) => void>(() => {});
  const setTBoth = (v: number) => { tRef.current = v; setT(v); };
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [labelMode, setLabelMode] = useState<LabelMode>(() => (typeof window !== 'undefined' && window.innerWidth < 640 ? 'vi' : 'both'));
  const [visualTheme, setVisualTheme] = useState<VisualTheme>(def.theme || 'studio');
  const [showGrid, setShowGrid] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false); // mặc định đứng yên để bấm nhãn/bộ phận cho trúng
  const [hoverPause, setHoverPause] = useState(false);
  const [zoomActive, setZoomActive] = useState(false);
  const zoomActiveRef = useRef(false);
  useEffect(() => { zoomActiveRef.current = zoomActive; }, [zoomActive]);

  // Chống bẫy cuộn: chưa bấm kích hoạt khung và không giữ Ctrl thì
  // chặn sự kiện wheel ở pha capture (không cho OrbitControls/canvas
  // nhận) và KHÔNG preventDefault -> trình duyệt cuộn trang bình thường.
  // Giữ Ctrl hoặc đã bấm vào khung thì để wheel đi tiếp để phóng to.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) {
        zoomActiveRef.current = true;
        setZoomActive(true);
        return;
      }
      if (!zoomActiveRef.current) e.stopPropagation();
    };
    host.addEventListener('wheel', onWheel, { capture: true, passive: false });
    return () => host.removeEventListener('wheel', onWheel, { capture: true });
  }, []);

  // Điện thoại: chưa kích hoạt thì vuốt dọc trên khung vẫn cuộn trang
  useEffect(() => {
    const canvas = hostRef.current?.querySelector('canvas');
    const cham = zoomActive ? 'none' : 'pan-y';
    if (canvas) canvas.style.touchAction = cham;
    if (overlayRef.current) overlayRef.current.style.touchAction = cham; // thẻ tên cũng theo, để hai ngón đặt trúng thẻ vẫn phóng và kéo được
  }, [zoomActive, overlayReady]);
  const [playing, setPlaying] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [daVe, setDaVe] = useState('');
  const khoaVe = `${def.id}-${resetKey}`;
  const [voiceGender, setVoiceGender] = useVoiceGender();
  const controlsRef = useRef<any>(null);
  const vuaRef = useRef<Vua | null>(null);
  const [goc] = useState(() => new GocNhin());
  const [nac, setNac] = useState(nacNho);
  // Kéo chuột trái (hay một ngón) để xoay, hoặc để dời cả hình qua lại. Phóng to thì tự sang "Kéo", về toàn cảnh thì tự
  // về "Xoay", trừ khi học sinh đã tự chọn
  const [cheDoKeo, setCheDoKeo] = useState<'xoay' | 'keo'>('xoay'), tuChonKeo = useRef(false);
  useEffect(() => { goc.khiPhong = tiLe => { if (!tuChonKeo.current) setCheDoKeo(tiLe < 0.86 ? 'keo' : 'xoay'); }; return () => { goc.khiPhong = null; }; }, [goc]);
  const sceneGroupRef = useRef<THREE.Group>(null);
  const canhRef = useRef<Canh | null>(null);
  const [xep] = useState(() => new XepNhan());
  /** đang lướt sang cảnh khác: giấu đường kẻ nhãn, chờ hình đứng yên mới hiện cùng nhãn */

  // Quiz
  const [quiz, setQuiz] = useState<{
    active: boolean;
    queue: string[];
    idx: number;
    correct: number;
    feedback: null | { ok: boolean; picked: string };
  } | null>(null);

  const stages = def.stages || [];
  const isTl = !!def.timeline && stages.length > 1;
  // Đợt 2 chống giật + nhãn: chỉ Sinh 11/12 (Sinh 10 giữ nguyên)
  const perf = (/^b1[12]_/.test(def.id) || !!def.real) && isTl;
  const maxT = Math.max(0, stages.length - 1);
  const stage = isTl ? Math.min(maxT, Math.max(0, Math.round(t))) : stageState;
  /* Đoạn chuyển cảnh sạch: Scene/nhãn/danh sách bộ phận chỉ thấy t đã chốt
     về mốc cũ hoặc mốc mới, lớp phủ mờ che khoảnh khắc đổi cảnh */
  const tScene = isTl ? sceneT(def.sceneCuts, t) : stage;
  const partsById = useMemo(() => Object.fromEntries(def.parts.map(p => [p.id, p])), [def]);
  const visibleParts = def.parts.filter(p => visibleAtT(p.stages, tScene));
  const selInfo = selected ? partsById[selected] : null;

  useEffect(() => {
    setStageState(0);
    setTBoth(0);
    targetRef.current = null;
    dwellRef.current = 0;
    setPlaying(false);
    playingRef.current = false;
    setSelected(null);
    setQuiz(null);
    setAutoRotate(false);
    setZoomActive(false);
    setVisualTheme(def.theme || 'studio');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [def.id]);

  useEffect(() => {
    if (selected && !visibleAtT(partsById[selected]?.stages, tScene)) {
      setSelected(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  /* Vòng rAF timeline: chạy chuyển đoạn, dừng ở mốc, animate tới target */
  useEffect(() => {
    if (!isTl) return;
    let raf = 0;
    let last = performance.now();
    const transSec = def.transitionSec || 4;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      // __dtMax: chỉ đặt khi thử tự động trên máy không có card đồ hoạ, để hoạt cảnh không bị trễ
      const dt = Math.min((window as unknown as { __dtMax?: number }).__dtMax ?? 0.05, (now - last) / 1000);
      last = now;
      const buoc = (speedRef.current / transSec) * dt; // mốc/giây
      if (targetRef.current !== null) {
        const target = targetRef.current;
        const cur = tRef.current;
        const step = buoc;
        if (Math.abs(target - cur) <= step) {
          setTBoth(target);
          targetRef.current = null;
        } else {
          setTBoth(cur + Math.sign(target - cur) * step);
        }
        return;
      }
      if (!playingRef.current) return;
      if (dwellRef.current > 0) {
        dwellRef.current -= dt;
        return;
      }
      const cur = tRef.current;
      const doan = Math.floor(cur + 1e-6);
      if (def.sceneCuts?.includes(doan)) {
        // Sang cảnh khác: chuyển cảnh rồi dừng ở mốc mới để đọc
        const ms = MS_CHUYEN / speedRef.current;
        doiCanhRef.current(doan + 1, ms);
        dwellRef.current = ms / 1000 + 1.5 / speedRef.current;
        if (doan + 1 >= maxT) { playingRef.current = false; setPlaying(false); }
        return;
      }
      const next = cur + buoc;
      const nextInt = Math.floor(cur) + 1;
      if (next >= maxT) {
        setTBoth(maxT);
        playingRef.current = false;
        setPlaying(false);
      } else if (next >= nextInt) {
        setTBoth(nextInt);
        dwellRef.current = 1.5 / speedRef.current; // dừng ~1.5s ở mốc để đọc thuyết minh
      } else {
        setTBoth(next);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTl, def.id]);

  const togglePlay = () => {
    if (!isTl) { setPlaying(p => !p); return; }
    if (playingRef.current) {
      playingRef.current = false;
      setPlaying(false);
      return;
    }
    if (tRef.current >= maxT - 1e-6) setTBoth(0); // chạy lại từ đầu
    if (goc.lech) goc.toanCanh();
    targetRef.current = null;
    dwellRef.current = 0;
    playingRef.current = true;
    setPlaying(true);
  };
  /** Đổi sang mốc khác bằng chuyển động liền mạch (chuyen-canh.ts) */
  const doiCanh = (toi: number, ms: number) => {
    const tu = Math.round(sceneT(def.sceneCuts, tRef.current)), den = Math.round(toi), host = hostRef.current, canh = canhRef.current;
    const doi = () => flushSync(() => setTBoth(toi));
    if (!host || !canh || tu === den) { setTBoth(toi); return; }
    const kieu = Math.abs(den - tu) === 1 ? KIEU_CHUYEN[def.id.slice(0, 7)]?.[Math.min(tu, den)] : undefined;
    chuyenCanh({ host, nhan: overlayRef.current, canh, huong: den > tu ? 1 : -1, tu, den, chung: vatChung(def.parts, tu, den), kieu, ms, doi: () => { doi(); goc.datToanCanh(); }, xong: () => {} });
  };
  doiCanhRef.current = doiCanh;
  const goToStage = (i: number) => {
    if (!isTl) { setStageState(((i % stages.length) + stages.length) % stages.length); return; }
    playingRef.current = false;
    setPlaying(false);
    dwellRef.current = 0;
    const dich = Math.min(maxT, Math.max(0, i));
    const a = Math.min(tRef.current, dich), b = Math.max(tRef.current, dich);
    // Trên đường tới đích có chỗ sang cảnh khác: chuyển thẳng một lần, không lướt qua từng cảnh
    if (def.sceneCuts?.some(c => c + 1 > a + 1e-6 && c < b - 1e-6)) { targetRef.current = null; doiCanh(dich, MS_CHUYEN); return; }
    if (goc.lech) goc.toanCanh();
    targetRef.current = dich;
  };
  const stepStage = (dir: 1 | -1) => {
    if (!isTl) { setStageState(s => (s + dir + stages.length) % stages.length); return; }
    const cur = targetRef.current ?? tRef.current; // đang trên đường tới một mốc mà bấm tiếp thì tính từ mốc đó
    const dest = dir > 0 ? Math.min(maxT, Math.floor(cur + 1e-6) + 1) : Math.max(0, Math.ceil(cur - 1e-6) - 1);
    goToStage(dest);
  };
  const scrubTo = (v: number) => {
    playingRef.current = false;
    setPlaying(false);
    targetRef.current = null;
    dwellRef.current = 0;
    const moi = Math.min(maxT, Math.max(0, v)), a = sceneT(def.sceneCuts, tRef.current), b = sceneT(def.sceneCuts, moi);
    if (def.sceneCuts?.some(c => (a <= c && b >= c + 1) || (b <= c && a >= c + 1))) doiCanh(moi, 520);
    else setTBoth(moi);
  };

  useEffect(() => {
    if (isTl || !playing || stages.length < 2) return;
    const iv = setInterval(() => setStageState(s => (s + 1) % stages.length), def.stageInterval || 3500);
    return () => clearInterval(iv);
  }, [playing, stages.length, isTl]);

  const startQuiz = () => {
    const pool = visibleParts.map(p => p.id);
    const queue = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(5, pool.length));
    setSelected(null);
    if (goc.lech) goc.toanCanh();
    setPlaying(false);
    setQuiz({ active: true, queue, idx: 0, correct: 0, feedback: null });
    if (queue[0]) setTimeout(() => speakEnglish(partsById[queue[0]].nameEn, voiceGender), 250);
  };

  const onPick = (id: string) => {
    if (quiz?.active) {
      if (quiz.feedback) return;
      const target = quiz.queue[quiz.idx];
      const ok = id === target;
      setSelected(target);
      setQuiz({ ...quiz, correct: quiz.correct + (ok ? 1 : 0), feedback: { ok, picked: id } });
      return;
    }
    setSelected(prev => (prev === id ? null : id));
  };

  const nextQuiz = () => {
    if (!quiz) return;
    const ni = quiz.idx + 1;
    setSelected(null);
    if (ni >= quiz.queue.length) {
      onQuizFinish?.(quiz.correct, quiz.queue.length);
      setQuiz({ ...quiz, active: false, idx: ni, feedback: null });
    } else {
      setQuiz({ ...quiz, idx: ni, feedback: null });
      setTimeout(() => speakEnglish(partsById[quiz.queue[ni]].nameEn, voiceGender), 200);
    }
  };

  /** Đưa bộ phận vào giữa khung. Bộ phận không có hình riêng thì lấy điểm mà nhãn trỏ tới */
  const toiBoPhan = (id: string) => {
    const g = sceneGroupRef.current; if (!g) return;
    let hop = hopBoPhan(g, id);
    if (!hop) { const q = xep.viTri(id); if (!q) return; hop = new THREE.Box3().setFromCenterAndSize(q, new THREE.Vector3(1.2, 1.2, 0)); }
    goc.toi(hop);
  };
  const setCameraPreset = (preset: 'default' | 'top' | 'side' | 'close') => {
    if (preset === 'close') { if (selected && !quiz?.active) toiBoPhan(selected); else goc.toanCanh(undefined, 0.68); return; }
    goc.toanCanh(preset === 'top' ? new THREE.Vector3(0, 0.95, 0.25) : preset === 'side' ? new THREE.Vector3(0.85, 0.25, 0.45) : new THREE.Vector3(...(def.camera || [0, 1.5, 7])));
  };
  // Chạm vật nào thì máy quay lướt tới vật đó; bỏ chọn thì về lại toàn cảnh
  useEffect(() => {
    if (quiz?.active) return;
    if (selected) toiBoPhan(selected); else if (goc.dangGan) goc.toanCanh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  const ctx: Ctx = {
    selected,
    hovered,
    labelMode,
    quizActive: !!quiz?.active,
    partsById,
    stage,
    t: tScene,
    onPick,
    setHovered,
    perf,
    tro: NHAN_TRO[def.id.slice(0, 7)],
    the: THE_TRO[def.id.slice(0, 7)],
    xep,
  };
  /* Ctx tĩnh cho bản giai đoạn dựng sẵn đang ẩn: không đổi theo timeline
     nên React.memo giữ nguyên bản ẩn, không render lại lúc chuyển */
  const idleCtxs = useMemo<Ctx[]>(
    () => stages.map((_, i) => ({
      selected: null,
      hovered: null,
      labelMode: 'none' as LabelMode,
      quizActive: false,
      partsById,
      stage: i,
      t: i,
      onPick: () => {},
      setHovered: () => {},
      perf: true,
      preload: true,
    })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [def.id, partsById],
  );
  const quizTarget = quiz?.active ? partsById[quiz.queue[quiz.idx]] : null;

  const canvasBgClass =
    visualTheme === 'daylight'
      ? 'bg-[radial-gradient(ellipse_90%_80%_at_50%_42%,_#ffffff_0%,_#f1f5f3_58%,_#dce6e1_100%)]'
      : visualTheme === 'microscope'
      ? 'bg-[radial-gradient(ellipse_85%_75%_at_50%_45%,_#123a44_0%,_#06141c_58%,_#000000_100%)]'
      : 'bg-[radial-gradient(ellipse_85%_75%_at_50%_42%,_#24344d_0%,_#0b1220_62%,_#04070d_100%)]';

  return (
    <div
      className={`space-y-3 ${
        isExpanded
          ? 'fixed inset-0 z-50 bg-white p-3 sm:p-4 overflow-y-auto flex flex-col'
          : ''
      }`}
    >
      {/* Thanh công cụ: nhãn, giọng đọc, tuỳ chọn, toàn màn hình */}
      <div className="flex flex-wrap items-center gap-2 text-slate-800">
        <div className="nhom" role="group" aria-label="Nhãn trên mô hình">
          {(
            [
              { id: 'both', label: 'Song ngữ' },
              { id: 'vi', label: 'Việt' },
              { id: 'en', label: 'Anh' },
              { id: 'focus', label: 'Gọn' },
              { id: 'none', label: 'Ẩn' },
            ] as { id: LabelMode; label: string }[]
          ).map(m => (
            <button key={m.id} onClick={() => setLabelMode(m.id)} aria-pressed={labelMode === m.id} className={`max-sm:!px-2 max-sm:!text-[13px] ${m.id === 'focus' ? 'max-sm:!hidden' : ''}`}>{m.label}</button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <button onClick={() => setShowAdvanced(v => !v)} aria-expanded={showAdvanced} className="nut nut-phu !min-h-11 !px-3"><Settings2 className="h-5 w-5" aria-hidden="true" /><span className="sr-only sm:not-sr-only">Tuỳ chọn</span></button>
          <button onClick={() => setIsExpanded(e => !e)} className="nut nut-phu !min-h-11 !px-3">
            {isExpanded ? <Minimize2 className="h-5 w-5" aria-hidden="true" /> : <Maximize2 className="h-5 w-5" aria-hidden="true" />}
            <span className="sr-only sm:not-sr-only">{isExpanded ? 'Thu nhỏ' : 'Toàn màn hình'}</span>
          </button>
        </div>
        {showAdvanced && (
          <div className="khay flex w-full flex-wrap items-center gap-2 p-3">
            <div className="nhom" role="group" aria-label="Giọng đọc tiếng Anh">
              {(['female', 'male'] as const).map(g => (
                <button key={g} aria-pressed={voiceGender === g}
                  onClick={() => { setVoiceGender(g); speakEnglish(selInfo?.nameEn || def.titleEn, g); }}>{g === 'female' ? 'Giọng nữ' : 'Giọng nam'}</button>
              ))}
            </div>
            <div className="nhom" role="group" aria-label="Nền">
              {(
                [
                  { id: 'daylight', label: 'Nền sáng' },
                  { id: 'studio', label: 'Nền tối' },
                  { id: 'microscope', label: 'Kính hiển vi' },
                ] as { id: VisualTheme; label: string }[]
              ).map(t => (
                <button key={t.id} onClick={() => setVisualTheme(t.id)} aria-pressed={visualTheme === t.id}>{t.label}</button>
              ))}
            </div>
            <button onClick={() => setAutoRotate(a => !a)} aria-pressed={autoRotate} className="nut nut-phu !min-h-11">{autoRotate ? 'Dừng xoay' : 'Tự xoay'}</button>
            <button onClick={() => setShowGrid(g => !g)} aria-pressed={showGrid} className="nut nut-phu !min-h-11">{showGrid ? 'Bỏ đế' : 'Hiện đế'}</button>
            <button onClick={() => { controlsRef.current?.reset?.(); setResetKey(k => k + 1); }} className="nut nut-phu !min-h-11">Đặt lại góc nhìn</button>
          </div>
        )}
      </div>

      <div
        className={`grid grid-cols-1 gap-x-6 gap-y-6 xl:grid-cols-[minmax(0,1fr)_340px] xl:grid-rows-[auto_1fr] ${
          isExpanded ? 'flex-1 min-h-0' : ''
        }`}
      >
        {/* 3D Viewport Canvas */}
        <div className="min-w-0 space-y-2">
        <div
          ref={hostRef}
          onPointerEnter={() => setHoverPause(true)}
          onPointerLeave={() => { setHoverPause(false); setZoomActive(false); }}
          onPointerDown={() => setZoomActive(true)}
          className={`relative rounded-xl overflow-hidden border border-slate-200 transition-colors duration-300 ${canvasBgClass} ${
            isExpanded ? 'h-[calc(100dvh-90px)] min-h-[360px]' : 'h-[clamp(400px,62vh,480px)] sm:h-[560px] lg:h-[clamp(440px,calc(100vh-300px),900px)]'
          }`}
        >
          <SceneCtx.Provider value={ctx}>
            {overlayReady && (
              <Canvas
                key={resetKey}
                shadows="soft"
                dpr={[Math.min(1, NET[nac]), NET[nac]]}
                gl={{ antialias: true, powerPreference: 'high-performance' }}
                camera={{ position: def.camera || [0, 1.5, 7], fov: def.fov || 44 }}
                onPointerMissed={() => !quiz?.active && setSelected(null)}
              >
                <PortalCtx.Provider value={overlayRef}>
                  <SceneCtx.Provider value={ctx}>
                    <LuuCanh vao={canhRef} moc={Math.round(tScene)} />
                    <GiuNhan xep={xep} host={hostRef} lop={overlayRef} moc={Math.round(tScene)} canh={canhRef} />
                    <TuChinhNet nac={nac} doi={setNac} canh={canhRef} />
                    <StudioLighting theme={visualTheme} />
                    <BioStageDecor theme={visualTheme} showGrid={showGrid} />
                    {/* Bóng tiếp xúc mềm dưới mô hình: neo vật vào không gian, hết cảm giác dán phẳng */}
                    {perf ? <><ShadowThrottle /><ThrottledContact>{() => <ContactShadows position={[0, -3.05, 0]} scale={15} far={4.6} blur={2.6} opacity={visualTheme === 'daylight' ? 0.34 : 0.62} resolution={512} color="#0a1620" frames={1} />}</ThrottledContact></> : <ContactShadows position={[0, -3.05, 0]} scale={15} far={4.6} blur={2.6} opacity={visualTheme === 'daylight' ? 0.34 : 0.62} resolution={512} color="#0a1620" />}
                    <Suspense fallback={null}>
                      <group ref={sceneGroupRef}>
                        {perf ? (
                          /* Đợt 2 B: dựng sẵn mọi giai đoạn khi mở bài, chuyển
                             chỉ bật/tắt hiện bản tương ứng (StageCopy) */
                          stages.map((_, i) => (
                            <StageCopy
                              key={i}
                              def={def}
                              index={i}
                              active={i === stage}
                              stage={i === stage ? stage : i}
                              tScene={i === stage ? tScene : i}
                              ctx={i === stage ? ctx : idleCtxs[i]}
                              idleCtx={idleCtxs[i]}
                            />
                          ))
                        ) : (
                          <def.Scene stage={stage} t={tScene} />
                        )}
                      </group>
                      <BaoDaVe xong={() => setDaVe(khoaVe)} />
                    </Suspense>
                    {perf && <PreloadWarm defId={def.id} />}
                    <Shadowify groupRef={sceneGroupRef} stage={isTl ? 0 : stage} />
                    <AutoFitCamera
                      groupRef={sceneGroupRef}
                      stage={isTl ? 0 : stage}
                      defCamera={def.camera || [0, 1.5, 7]}
                      fov={def.fov || 44}
                      controlsRef={controlsRef}
                      timeline={isTl}
                      daVe={daVe === khoaVe}
                      khung={KHUNG_NHIN[def.id.slice(0, 7)] ?? def.khung}
                      vua={vuaRef}
                    />
                    <OrbitControls
                      ref={controlsRef}
                      makeDefault
                      enableDamping
                      dampingFactor={0.07}
                      enablePan
                      mouseButtons={cheDoKeo === 'keo' ? CHUOT_KEO : CHUOT_XOAY}
                      touches={cheDoKeo === 'keo' ? NGON_KEO : NGON_XOAY}
                      enableZoom={false /* phóng to do goc-nhin.tsx lo: êm và theo đúng chỗ đang chỉ */}
                      autoRotate={autoRotate && !hoverPause && !quiz?.active}
                      autoRotateSpeed={0.55}
                      minDistance={1}
                      maxDistance={26}
                      /* Sinh 11/12: nhiều vật bày ngang và cắt mở phía trước, nhìn từ cạnh hay phía
                         sau thì vật và nhãn chồng nhau. Giới hạn góc kéo tay; nút Tự xoay vẫn quay trọn vòng. */
                      minAzimuthAngle={perf && !autoRotate ? -1.0 : -Infinity}
                      maxAzimuthAngle={perf && !autoRotate ? 1.0 : Infinity}
                      minPolarAngle={perf ? 0.35 : 0}
                      maxPolarAngle={perf ? 2.0 : Math.PI}
                    />
                    <GiuGocNhin goc={goc} ctrl={controlsRef} vua={vuaRef} host={hostRef} />
                  </SceneCtx.Provider>
                </PortalCtx.Provider>
              </Canvas>
            )}
            {daVe !== khoaVe && (
              <p role="status" className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center text-[15px] font-medium text-slate-600">Đang dựng mô hình…</p>
            )}
          </SceneCtx.Provider>

          {/* Vignette hậu kỳ bằng CSS (nhẹ, không thêm dependency postprocessing) */}
          {visualTheme !== 'daylight' && <div className="pointer-events-none absolute inset-0 z-[4]" style={{ background: 'radial-gradient(ellipse 78% 68% at 50% 46%, transparent 62%, rgba(2,6,12,0.34) 100%)' }} />}
          {/* Chọn nhanh góc nhìn */}
          <div data-bio-fixed="bar" role="group" aria-label="Góc nhìn" className="absolute bottom-3 right-3 z-10 flex rounded-lg bg-white/95 p-1 text-sm font-medium text-slate-800 ring-1 ring-slate-900/10">
            <span role="group" aria-label="Kéo chuột để" className="mr-1 flex gap-0.5 border-r border-slate-300 pr-1">
              {([['xoay', 'Xoay', Rotate3d], ['keo', 'Kéo', Hand]] as const).map(([k, t, Hinh]) => (
                <button key={k} onClick={() => { tuChonKeo.current = true; setCheDoKeo(k); }} aria-pressed={cheDoKeo === k} title={k === 'xoay' ? 'Kéo để xoay mô hình' : 'Kéo để dời hình qua lại'}
                  className={`inline-flex min-h-10 items-center gap-1.5 rounded-md px-2 sm:px-3 ${cheDoKeo === k ? 'bg-teal-700 text-white' : 'hover:bg-teal-50 hover:text-teal-900'}`}><Hinh className="h-[18px] w-[18px]" aria-hidden="true" /><span className="max-sm:sr-only">{t}</span></button>
              ))}
            </span>
            {([['default', 'Chuẩn'], ['close', 'Gần'], ['top', 'Từ trên'], ['side', 'Nghiêng']] as const).map(([k, t]) => (
              <button key={k} onClick={() => setCameraPreset(k)} className="min-h-10 rounded-md px-2 hover:bg-teal-50 hover:text-teal-900 sm:px-3">{t}</button>
            ))}
          </div>

          {/* Tên bộ phận đang chọn, hiện ngay trên khung khi phần giải thích nằm dưới (điện thoại, máy tính bảng) */}
          {selInfo && !quiz?.active && (
            <div data-bio-fixed="card" className="absolute left-3 top-3 z-10 flex max-w-[min(20rem,calc(100%-1.5rem))] items-center gap-2 rounded-lg bg-teal-950 py-1.5 pl-3 pr-1 text-white xl:hidden">
              <span className="min-w-0">
                <span className="block font-semibold leading-snug">{selInfo.nameVi}</span>
                <span className="block text-sm leading-snug text-teal-100"><span lang="en">{selInfo.nameEn}</span> {selInfo.ipa && <span className="ipa">{selInfo.ipa}</span>}</span>
              </span>
              <button onClick={() => speakEnglish(selInfo.nameEn)} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg hover:bg-white/10" aria-label={`Nghe ${selInfo.nameEn}`}><Volume2 className="h-5 w-5" /></button>
              <button onClick={() => setSelected(null)} className="inline-flex h-11 w-9 shrink-0 items-center justify-center rounded-lg hover:bg-white/10" aria-label="Bỏ chọn"><X className="h-5 w-5" /></button>
            </div>
          )}

          {quiz?.active && quizTarget && (
            <div className="absolute left-1/2 top-3 z-20 w-[94%] max-w-md -translate-x-1/2 rounded-xl bg-teal-950 p-4 text-center text-white">
              <p className="text-sm text-teal-200">Câu {quiz.idx + 1}/{quiz.queue.length}, đúng {quiz.correct}</p>
              <div className="mt-0.5 flex items-center justify-center gap-1">
                <span lang="en" className="text-xl font-bold">{quizTarget.nameEn}</span>
                <button onClick={() => speakEnglish(quizTarget.nameEn)} className="inline-flex h-11 w-11 items-center justify-center rounded-lg hover:bg-white/10" aria-label="Nghe lại"><Volume2 className="h-5 w-5" /></button>
              </div>
              {quizTarget.ipa && <p className="ipa -mt-1 text-teal-100">{quizTarget.ipa}</p>}
              {!quiz.feedback ? <p className="mt-1 text-sm text-teal-100">Bấm đúng bộ phận này trên mô hình</p> : (
                <div className="mt-2" aria-live="polite">
                  <p className="font-semibold">{quiz.feedback.ok ? 'Đúng rồi.' : `Chưa đúng, em vừa bấm ${partsById[quiz.feedback.picked]?.nameVi || 'chỗ khác'}.`}</p>
                  <p className="text-sm text-teal-100">{quizTarget.nameEn} là {quizTarget.nameVi}{quiz.feedback.ok ? '' : ', đang phát sáng trên mô hình'}.</p>
                  <button onClick={nextQuiz} className="nut nut-bang mt-3">{quiz.idx + 1 >= quiz.queue.length ? 'Xem kết quả' : 'Câu tiếp theo'}</button>
                </div>
              )}
              <button onClick={() => setQuiz(null)} aria-label="Thoát trò chơi" className="absolute right-1.5 top-1.5 inline-flex h-10 w-10 items-center justify-center rounded-lg text-teal-100 hover:bg-white/10"><X className="h-5 w-5" /></button>
            </div>
          )}
        </div>
        <p className="text-sm text-slate-600"><span className="sm:hidden">Chạm vào vật để đưa nó vào giữa. Hai ngón để phóng to và kéo qua lại.</span><span className="hidden sm:inline">Bấm vào vật để đưa nó vào giữa, cuộn để phóng to chỗ đang chỉ. Chọn Xoay hay Kéo ở góc dưới; chuột phải làm việc còn lại.</span></p>
        </div>

        {/* Cột bên: các giai đoạn, giải thích, danh sách bộ phận */}
        <div className="space-y-6 text-slate-800 xl:col-start-2 xl:row-span-2 xl:row-start-1">
          {stages.length > 0 && (
            <section aria-label="Các giai đoạn">
              {stages.length > 1 && (
                <>
                  <div className="flex items-center gap-2">
                    <button onClick={togglePlay} className="nut nut-chinh flex-1">
                      {playing ? <Pause className="h-5 w-5" aria-hidden="true" /> : <Play className="h-5 w-5" aria-hidden="true" />}
                      {playing ? 'Tạm dừng' : isTl && t >= maxT - 1e-6 ? 'Chạy lại' : 'Chạy mô phỏng'}
                    </button>
                    <button onClick={() => stepStage(-1)} aria-label="Giai đoạn trước" className="nut nut-phu !px-3"><ChevronLeft className="h-5 w-5" /></button>
                    <button onClick={() => stepStage(1)} aria-label="Giai đoạn sau" className="nut nut-phu !px-3"><ChevronRight className="h-5 w-5" /></button>
                  </div>
                  {isTl && (
                    <div className="mt-3 flex items-center gap-3">
                      {/* Thanh trượt tua liên tục: kéo tới đâu hình ở đó */}
                      <input type="range" min={0} max={maxT} step={0.001} value={t} onChange={e => scrubTo(parseFloat(e.target.value))} aria-label="Tua mô phỏng" className="min-w-0 flex-1 accent-teal-700" />
                      <select value={speed} onChange={e => { const v = Number(e.target.value); setSpeed(v); speedRef.current = v; }} aria-label="Tốc độ" className="h-10 rounded-lg border border-slate-300 bg-white px-2 text-sm">
                        <option value={0.5}>0,5×</option><option value={1}>1×</option><option value={2}>2×</option>
                      </select>
                    </div>
                  )}
                </>
              )}
              {stages.length > 1 && (
                <ol className="mt-3 space-y-0.5" aria-label="Các mốc giai đoạn">
                  {stages.map((s, i) => (
                    <li key={i}>
                      <button onClick={() => goToStage(i)} aria-current={i === stage ? 'step' : undefined}
                        className={`w-full rounded-lg px-3 py-2 text-left text-[15px] leading-snug ${i === stage ? 'bg-teal-100 font-semibold text-teal-900' : 'text-slate-700 hover:bg-slate-100'}`}>{i + 1}. {s.titleVi}</button>
                    </li>
                  ))}
                </ol>
              )}
              {!(selInfo && !quiz?.active) && (
              <div className="mt-4">
                  <h2 className="text-lg leading-snug">{stages[stage].titleVi}</h2>
                  <p className="mt-0.5 flex items-center gap-1 text-[15px] text-slate-600">
                    <i lang="en">{stages[stage].titleEn}</i>
                    <button onClick={() => speakEnglish(stages[stage].titleEn)} aria-label={`Nghe ${stages[stage].titleEn}`} className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-teal-700 hover:bg-teal-50"><Volume2 className="h-4.5 w-4.5" /></button>
                  </p>
                  <p className="mt-1.5 leading-relaxed">{stages[stage].descVi}</p>
                  {stages[stage].descEn && <p lang="en" className="mt-1.5 text-[15px] leading-relaxed text-slate-600">{stages[stage].descEn}</p>}
                </div>
              )}
            </section>
          )}

          {selInfo && !quiz?.active && (
            <section aria-label="Bộ phận đang chọn" className="khay p-4">
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <h2 className="flex items-start gap-2 text-lg leading-snug"><span className="mt-1.5 h-3.5 w-3.5 shrink-0 rounded-full" style={{ background: selInfo.color }} />{selInfo.nameVi}</h2>
                  <p className="mt-0.5 text-[15px] text-slate-600"><i lang="en">{selInfo.nameEn}</i> {selInfo.ipa && <span className="ipa">{selInfo.ipa}</span>}</p>
                </div>
                <button onClick={() => speakEnglish(selInfo.nameEn)} aria-label={`Nghe ${selInfo.nameEn}`} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white text-teal-700 hover:bg-teal-100"><Volume2 className="h-5 w-5" /></button>
              </div>
              <p className="mt-2 leading-relaxed">{selInfo.descVi}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-600"><span lang="en">{selInfo.descEn}</span>{' '}
                <button onClick={() => speakEnglish(selInfo.descEn)} className="lien-ket">Nghe câu</button></p>
            </section>
          )}

          {visibleParts.length >= 2 && !quiz?.active && (
            <section aria-label="Trò chơi tìm bộ phận" className="border-t border-slate-200 pt-5">
              <h2 className="text-lg">Tìm bộ phận</h2>
              <p className="mt-1 text-[15px] text-slate-600">{quiz ? `Em tìm đúng ${quiz.correct}/${quiz.queue.length} bộ phận.` : `Nghe tên tiếng Anh rồi bấm đúng chỗ trên mô hình, ${Math.min(5, visibleParts.length)} câu.`}</p>
              <button onClick={startQuiz} className="nut nut-phu mt-3">{quiz ? 'Chơi lại' : 'Chơi thử'}</button>
            </section>
          )}
        </div>

          <section aria-label="Các bộ phận" className="text-slate-800 xl:col-start-1 xl:row-start-2">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-lg">Các bộ phận</h2>
              {selected && !quiz?.active && <button onClick={() => setSelected(null)} className="lien-ket text-sm">Bỏ chọn</button>}
            </div>
            <ul className="mt-2 grid gap-x-4 gap-y-0.5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleParts.map(p => {
                const isActive = selected === p.id;
                return (
                  <li key={p.id}>
                    <button onClick={() => !quiz?.active && onPick(p.id)} onMouseEnter={() => !quiz?.active && setHovered(p.id)} onMouseLeave={() => setHovered(null)} aria-pressed={isActive}
                      className={`flex w-full items-start gap-3 rounded-lg px-3 py-2 text-left leading-snug ${isActive ? 'bg-teal-100' : 'hover:bg-slate-100'}`}>
                      <span className="mt-1 h-3.5 w-3.5 shrink-0 rounded-full" style={{ background: p.color }} />
                      <span className="min-w-0">
                        <span className="block text-[15px] font-semibold text-slate-900">{quiz?.active ? 'Tên ẩn khi đang chơi' : p.nameVi}</span>
                        {!quiz?.active && <span lang="en" className="block text-sm text-slate-600">{p.nameEn}</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
      </div>
      <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
        Mô hình để minh hoạ, không theo tỉ lệ thật: cấu trúc nhỏ được phóng to, cấu trúc lớn được thu nhỏ cho dễ nhìn. Kích thước thật xem trong {def.source}.
        {def.id.includes('m08') && ' Nói “tế bào thực vật không có trung thể” là cách nói theo SGK lớp 10; tế bào thực vật vẫn tổ chức vi ống để tạo thoi phân bào.'}
      </p>
    </div>
  );
};
