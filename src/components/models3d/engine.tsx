/**
 * BioScene 3D Engine (v2 Studio PBR) – khung dùng chung cho 19 mô hình 3D Sinh học 10.
 * - Hệ thống vật liệu PBR (MeshPhysicalMaterial) với Clearcoat, Sheen, Iridescence & IBL RoomEnvironment.
 * - Sân khấu khoa học 3D (Holographic Pedestal, hạt sinh học lơ lửng, 3 chế độ ánh sáng Studio / Kính hiển vi / Phòng Lab).
 * - Nhãn 3D song ngữ Việt–Anh chống chồng lấp, có ghim định vị 3D (Pin Anchor) và phát âm trực tiếp.
 * - Hỗ trợ phóng to toàn màn hình, chọn nhanh góc nhìn camera và trò chơi "Find the part".
 */
import { NHAN_TRO } from './nhan-tro';
import React, { createContext, useContext, useMemo, useRef, useState, useEffect, Suspense } from 'react';
import { Canvas, useFrame, useThree, ThreeEvent, ThreeElements } from '@react-three/fiber';
import { OrbitControls, Html, Environment, Lightformer, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import {
  Volume2, RotateCcw, Play, Pause, ChevronLeft, ChevronRight, Tags, Target, Trophy, Info,
  Box, MousePointerClick, X, Sparkles, Maximize2, Minimize2, Eye, Sun, Compass, Layers,
} from 'lucide-react';
import { speakEnglish, useVoiceGender, useVoiceInfo } from '../../utils/speech';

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
  /** Bài Sinh 10 đã dựng lại theo chuẩn mô hình thật: dùng chung cơ chế chống giật, nhãn rộng, tự đẩy nhãn của Sinh 11/12 */
  real?: boolean;
  /** Môi trường mặc định: microscope = nền tối kiểu hiển vi (hình thái), daylight = nền sáng (cơ chế) */
  theme?: VisualTheme;
}

export type LabelMode = 'both' | 'vi' | 'en' | 'focus' | 'none';
export type VisualTheme = 'studio' | 'microscope' | 'daylight';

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
/** t đưa vào Scene: đoạn chuyển cảnh (sceneCuts) giữ nguyên cảnh cũ tới giữa
 *  đoạn rồi nhảy thẳng sang cảnh mới dưới lớp mờ — không morph trộn cấu trúc */
export function sceneT(cuts: number[] | undefined, t: number): number {
  const i = Math.floor(t);
  if (!cuts?.includes(i)) return t;
  return t - i < 0.5 ? i : i + 1;
}
/** Độ mờ của lớp phủ crossfade ở đoạn chuyển cảnh: 0 ngoài đoạn,
 *  mờ dần tới 1 ở giữa đoạn (lúc đổi cảnh) rồi hiện dần cảnh mới */
export function cutFade(cuts: number[] | undefined, t: number): number {
  const i = Math.floor(t);
  const f = t - i;
  if (!cuts?.includes(i) || f <= 0) return 0;
  return f < 0.5 ? smootherstep((f - 0.2) / 0.3) : 1 - smootherstep((f - 0.5) / 0.3);
}

/** Lớp phủ DOM tự quản lý cho nhãn <Html>, tránh lỗi removeChild khi gỡ mô hình (React 19 + drei) */
const PortalCtx = createContext<React.MutableRefObject<HTMLDivElement | null> | null>(null);

/** Chiếu vị trí 3D -> px và kẹp trong khung canvas để nhãn không bị cắt ở mép (điện thoại) */
const _v = new THREE.Vector3();
function clampCalculatePosition(el: THREE.Object3D, camera: THREE.Camera, size: { width: number; height: number }): number[] {
  el.getWorldPosition(_v).project(camera);
  const x = (_v.x * 0.5 + 0.5) * size.width;
  const y = (-_v.y * 0.5 + 0.5) * size.height;
  const mx = Math.min(104, size.width / 2);
  const my = 52;
  return [
    Math.max(mx, Math.min(size.width - mx, x)),
    Math.max(my, Math.min(size.height - my, y)),
  ];
}
/** Kẹp nhãn Sinh 11/12 (đợt 2 C4): lề rộng hơn theo nhãn tối thiểu 140px
 *  và chiều cao 2 dòng, nhãn không bị cắt ở mép trên/dưới khung */
function clampCalculatePositionPerf(el: THREE.Object3D, camera: THREE.Camera, size: { width: number; height: number }): number[] {
  el.getWorldPosition(_v).project(camera);
  const x = (_v.x * 0.5 + 0.5) * size.width;
  const y = (-_v.y * 0.5 + 0.5) * size.height;
  const mx = Math.min(118, size.width / 2);
  const my = Math.min(66, size.height / 2);
  return [
    Math.max(mx, Math.min(size.width - mx, x)),
    Math.max(my, Math.min(size.height - my, y)),
  ];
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
      pointsRef.current.rotation.y = clock.getElapsedTime() * 0.025;
      pointsRef.current.position.y = Math.sin(clock.getElapsedTime() * 0.4) * 0.12;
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

/** Nhãn 3D song ngữ hiện đại có ghim định vị (3D Anchor Pin) & chống đè nhãn */
export const Label: React.FC<{ id: string; p: V3; side?: 'l' | 'r'; anchor?: V3; onlySelected?: boolean;
  /** vị trí / điểm trỏ riêng cho từng giai đoạn (đếm từ 0) khi bộ phận nằm chỗ khác nhau */
  at?: Record<number, { p?: V3; anchor?: V3 }> }> = ({ id, p: p0, anchor: anchor0, onlySelected, at }) => {
  const { labelMode, quizActive, partsById, selected, hovered, t, stage, perf, preload, onPick, setHovered, tro } = useContext(SceneCtx);
  const info = partsById[id], own = at?.[stage], fix = own ? undefined : tro?.[id]?.[stage];
  const anchor = own?.anchor ?? fix ?? anchor0;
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

  const leader = useMemo(() => {
    if (!anchor) return null;
    const from = new THREE.Vector3(0, 0, 0);
    const to = new THREE.Vector3(anchor[0] - p[0], anchor[1] - p[1], anchor[2] - p[2]);
    const len = to.length();
    if (len < 0.05) return null;
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().normalize());
    return { pos: from.add(to).multiplyScalar(0.5), quat, len, end: to };
  }, [anchor?.[0], anchor?.[1], anchor?.[2], p[0], p[1], p[2]]);

  // Bản giai đoạn dựng sẵn đang ẩn: không dựng nhãn/đường dẫn (đợt 2 B).
  // Đặt sau hooks để số hooks không đổi khi bản này thành giai đoạn hiện.
  if (preload) return null;

  return (
    <group position={p} userData={{ nhan: hiddenByStage || !dampVisible ? null : id, tro: anchor }}>
      {/* Đường dẫn từ nhãn tới đúng bộ phận */}
      {!hidden && info && leader && (
        <>
          <mesh position={leader.pos} quaternion={leader.quat} raycast={() => null} userData={{ noCast: true }}>
            <cylinderGeometry args={[0.008, 0.008, leader.len, 6]} />
            <meshBasicMaterial color={isSel ? '#fbbf24' : info.color} transparent opacity={0.85} />
          </mesh>
          <mesh position={leader.end} raycast={() => null} userData={{ noCast: true }}>
            <sphereGeometry args={[0.034, 12, 10]} />
            <meshBasicMaterial color={isSel ? '#fbbf24' : info.color} />
          </mesh>
        </>
      )}
      {/* Điểm neo 3D phát sáng tại vị trí nhãn */}
      {!hidden && info && (
        <mesh scale={isSel ? 1.45 : isHov ? 1.2 : 1} userData={{ noCast: true }}>
          <sphereGeometry args={[0.042, 16, 12]} />
          <meshBasicMaterial color={isSel ? '#fbbf24' : info.color} />
        </mesh>
      )}
      <Html
        portal={portal}
        position={[0, 0.08, 0]}
        center
        calculatePosition={perf ? clampCalculatePositionPerf : clampCalculatePosition}
        zIndexRange={isSel ? [90, 60] : isHov ? [55, 35] : [25, 0]}
        style={{ pointerEvents: hidden ? 'none' : 'auto' }}
      >
        {!hidden && info && (
          <div className="flex flex-col items-center select-none" {...(perf ? { 'data-bio-label': id, 'data-bio-selected': isSel ? '1' : undefined } : {})}>
            <button
              onClick={() => onPick(id)}
              onMouseEnter={() => setHovered(id)}
              onMouseLeave={() => setHovered(null)}
              style={perf ? { minWidth: 140, maxWidth: 200 } : undefined}
              className={`group relative max-w-[min(44vw,190px)] whitespace-normal break-words rounded px-1.5 py-0.5 sm:px-2 text-left transition-all duration-150 ${
                isSel
                  ? 'bg-teal-950 text-white ring-2 ring-amber-400 shadow-lg scale-110'
                  : isHov
                  ? 'bg-white text-slate-900 ring-1 ring-teal-700 shadow-md scale-105'
                  : 'bg-white/88 text-slate-800 border border-slate-900/15 hover:border-teal-700/60 shadow-sm backdrop-blur-[2px]'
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
                    <span className={`block text-[9px] sm:text-[10px] font-bold leading-tight tracking-tight ${perf ? 'line-clamp-2' : ''} ${isSel ? 'text-white' : 'text-slate-900'}`}>
                      {info.nameVi}
                    </span>
                  )}
                  {labelMode !== 'vi' && (
                    <span
                      className={`block leading-tight ${perf ? 'line-clamp-2' : ''} ${
                        labelMode === 'en'
                          ? `text-[10px] font-bold ${isSel ? 'text-teal-200' : 'text-teal-800'}`
                          : `text-[8.5px] font-semibold ${isSel ? 'text-teal-200/90' : 'text-teal-800/85'}`
                      }`}
                    >
                      {info.nameEn}
                    </span>
                  )}
                </div>
              </div>
            </button>
            {/* Chân kim nối xuống điểm 3D */}
            <div
              className="w-[1.5px] h-2 transition-colors"
              style={{
                background: `linear-gradient(to bottom, ${isSel ? '#fbbf24' : info.color}, transparent)`,
              }}
            />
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
    const t = clock.getElapsedTime() * speed + offset;
    refs.current.forEach((g, i) => {
      if (!g) return;
      const u = (t + i / n) % 1;
      g.position.copy(curve.getPointAt(u));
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
    if (ref.current && !preload) ref.current.position.y = Math.sin(clock.getElapsedTime() * speed + phase) * amp;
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

/** Chữ nổi công thức / chú thích trong không gian */
export const Tag: React.FC<{
  p: V3;
  children: React.ReactNode;
  tone?: 'amber' | 'sky' | 'rose' | 'emerald' | 'slate';
  show?: boolean;
}> = ({ p, children, tone = 'slate', show = true }) => {
  const { labelMode, perf, preload } = useContext(SceneCtx);
  const dampVisible = useContext(DampVisibleCtx);
  const tones: Record<string, string> = {
    amber: 'bg-amber-400/95 text-slate-950 border-amber-200',
    sky: 'bg-sky-500/95 text-white border-sky-300/40',
    rose: 'bg-rose-500/95 text-white border-rose-300/40',
    emerald: 'bg-emerald-500/95 text-white border-emerald-300/40',
    slate: 'bg-slate-900/90 text-slate-100 border-white/20',
  };
  const portal = usePortal();
  if (preload) return null; // bản giai đoạn dựng sẵn đang ẩn (đợt 2 B)
  return (
    <Html portal={portal} position={p} center calculatePosition={perf ? clampCalculatePositionPerf : clampCalculatePosition} zIndexRange={[15, 0]} style={{ pointerEvents: 'none' }}>
      {show && dampVisible && labelMode !== 'none' && (
        <div
          {...(perf ? { 'data-bio-tag': '1' } : {})}
          className={`max-w-[82vw] whitespace-normal text-center sm:max-w-none sm:whitespace-nowrap rounded-lg border px-2 py-0.5 text-[10px] sm:text-[10.5px] font-extrabold tracking-tight shadow-md ${tones[tone]}`}
        >
          {children}
        </div>
      )}
    </Html>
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
}> = ({ groupRef, stage, defCamera, fov, controlsRef, timeline }) => {
  const { camera, size } = useThree();
  useEffect(() => {
    const fit = () => {
      const g = groupRef.current;
      if (!g || size.width < 50) return;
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
      const aspect = size.width / size.height;
      const vFov = (fov * Math.PI) / 180;
      const distH = h / 2 / Math.tan(vFov / 2);
      const distW = w / 2 / (Math.tan(vFov / 2) * aspect);
      const needed = Math.max(distH, distW) + dims.z / 2;
      const defDist = Math.hypot(defCamera[0], defCamera[1], defCamera[2]);
      const dist = Math.min(17, Math.max(needed, defDist * (timeline ? 1 : 0.7)));
      const dir = new THREE.Vector3(defCamera[0], defCamera[1], defCamera[2]).normalize();
      // tâm nhìn: giữ gần gốc nhưng dịch theo tâm mô hình nếu lệch nhiều
      const target = center.clone();
      target.x = THREE.MathUtils.clamp(target.x, -1.2, 1.2);
      target.y = THREE.MathUtils.clamp(target.y, -1.0, 1.0);
      target.z = 0;
      camera.position.copy(target).add(dir.multiplyScalar(dist));
      const ctrl = controlsRef.current;
      if (ctrl) {
        ctrl.target.copy(target);
        ctrl.update();
      } else {
        camera.lookAt(target);
      }
    };
    const t1 = setTimeout(fit, 450);
    const t2 = setTimeout(fit, 1400);
    return () => { clearTimeout(t1); clearTimeout(t2); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, size.width, size.height]);
  return null;
};

/** Bóng đổ gần như đứng yên nên không cần tính lại từng khung hình: cập nhật thưa (~10 lần/giây)
 *  để điện thoại chỉ phải vẽ cảnh một lượt mỗi khung thay vì ba. */
const ShadowThrottle: React.FC = () => {
  const gl = useThree(s => s.gl), scene = useThree(s => s.scene), camera = useThree(s => s.camera);
  useEffect(() => { const W = window as unknown as { __thu?: boolean; __canh?: unknown }; if (W.__thu) W.__canh = { scene, camera }; }, [scene, camera]);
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
  const setTBoth = (v: number) => { tRef.current = v; setT(v); };
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [labelMode, setLabelMode] = useState<LabelMode>('both');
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
        if (controlsRef.current) controlsRef.current.enableZoom = true;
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
    if (canvas) canvas.style.touchAction = zoomActive ? 'none' : 'pan-y';
  }, [zoomActive]);
  const [playing, setPlaying] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [voiceGender, setVoiceGender] = useVoiceGender();
  const voiceInfo = useVoiceInfo(voiceGender);
  const controlsRef = useRef<any>(null);
  const sceneGroupRef = useRef<THREE.Group>(null);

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
  const fadeOpacity = isTl ? cutFade(def.sceneCuts, t) : 0;
  const inCut = isTl && !!def.sceneCuts?.includes(Math.floor(t)) && Math.abs(t - stage) > 0.04;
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

  /* Đợt 2 C2/C4 (Sinh 11/12): tự đẩy nhãn/thẻ chú thích ra khi chồng lấn
     và kẹp trong khung canvas. Chạy trên DOM nhãn thật (≤ ~14 nhãn) mỗi
     160ms; reset transform rồi đo/đẩy đồng bộ trong cùng khung hình nên
     không nhấp nháy. Đường dẫn 3D vẫn chỉ đúng vật, chỉ hộp chữ dịch đi. */
  useEffect(() => {
    if (!perf) return;
    const resolve = () => {
      const host = hostRef.current;
      if (!host) return;
      const els = Array.from(host.querySelectorAll<HTMLElement>('[data-bio-label],[data-bio-tag]'))
        .filter(el => el.offsetWidth > 0 && el.offsetHeight > 0);
      if (!els.length) return;
      els.forEach(el => { el.style.transform = ''; });
      const hostRect = host.getBoundingClientRect();
      if (hostRect.bottom < 0 || hostRect.top > window.innerHeight) return; // ngoài màn hình thì thôi
      const items = els.map(el => {
        const r = el.getBoundingClientRect();
        return { el, x: r.left - hostRect.left, y: r.top - hostRect.top, w: r.width, h: r.height, dx: 0, dy: 0 };
      });
      const pad = 5;
      // Vật cố định trên khung: thẻ thông tin (góc trên trái) và thanh góc nhìn (góc dưới phải)
      const fixed = Array.from(host.querySelectorAll<HTMLElement>('[data-bio-fixed]')).map(el => { const r = el.getBoundingClientRect(); return { card: el.dataset.bioFixed === 'card', l: r.left - hostRect.left, t: r.top - hostRect.top, r: r.right - hostRect.left, b: r.bottom - hostRect.top }; }).filter(f => f.r > f.l);
      for (let iter = 0; iter < 7; iter++) {
        let moved = false;
        for (const a of items) for (const f of fixed) {
          const x = a.x + a.dx, y = a.y + a.dy;
          if (x >= f.r + pad || x + a.w <= f.l - pad || y >= f.b + pad || y + a.h <= f.t - pad) continue;
          moved = true;
          const h = f.card ? f.r + pad - x : f.l - pad - x - a.w, v = f.card ? f.b + pad - y : f.t - pad - y - a.h;
          if (Math.abs(h) < Math.abs(v) && x + h > 4 && x + h + a.w < hostRect.width - 4) a.dx += h; else a.dy += v;
        }
        for (let i = 0; i < items.length; i++) {
          for (let j = i + 1; j < items.length; j++) {
            const a = items[i], b = items[j];
            const ox = Math.min(a.x + a.dx + a.w, b.x + b.dx + b.w) - Math.max(a.x + a.dx, b.x + b.dx) + pad;
            const oy = Math.min(a.y + a.dy + a.h, b.y + b.dy + b.h) - Math.max(a.y + a.dy, b.y + b.dy) + pad;
            if (ox <= 0 || oy <= 0) continue;
            moved = true;
            if (ox < oy) {
              const dir = (a.x + a.dx + a.w / 2) <= (b.x + b.dx + b.w / 2) ? 1 : -1;
              a.dx -= (dir * ox) / 2; b.dx += (dir * ox) / 2;
            } else {
              const dir = (a.y + a.dy + a.h / 2) <= (b.y + b.dy + b.h / 2) ? 1 : -1;
              a.dy -= (dir * oy) / 2; b.dy += (dir * oy) / 2;
            }
          }
        }
        if (!moved) break;
      }
      items.forEach(it => {
        // Kẹp hộp chữ trong khung (C4), chừa lề 4px
        it.dx = Math.max(4 - it.x, Math.min(hostRect.width - 4 - it.w - it.x, it.dx));
        it.dy = Math.max(4 - it.y, Math.min(hostRect.height - 4 - it.h - it.y, it.dy));
        const sel = it.el.dataset.bioSelected ? ' scale(1.1)' : '';
        it.el.style.transform = `translate(${it.dx.toFixed(1)}px, ${it.dy.toFixed(1)}px)${sel}`;
      });
    };
    const iv = setInterval(resolve, 300);
    const t0 = setTimeout(resolve, 60);
    return () => { clearInterval(iv); clearTimeout(t0); };
  }, [perf, def.id]);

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
      /* Đoạn chuyển cảnh sạch chạy nhanh hơn: chỉ mờ dần/hiện dần, không
         cần 4s như đoạn quá trình thật nội suy liên tục. Sinh 11/12 (đợt 2)
         rút còn ~0,9s như nhịp chuyển của b12 bài 1–8, hết mờ kéo dài. */
      const segRate = (cur: number, dir: number) => {
        const seg = dir >= 0 ? Math.floor(cur) : Math.ceil(cur) - 1;
        const cutSec = perf ? 0.9 : 1.4;
        const boost = def.sceneCuts?.includes(seg) ? transSec / cutSec : 1;
        return (speedRef.current / transSec) * boost; // mốc/giây
      };
      if (targetRef.current !== null) {
        const target = targetRef.current;
        const cur = tRef.current;
        const step = segRate(cur, Math.sign(target - cur)) * dt;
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
      const next = cur + segRate(cur, 1) * dt;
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
    targetRef.current = null;
    dwellRef.current = 0;
    playingRef.current = true;
    setPlaying(true);
  };
  const goToStage = (i: number) => {
    if (!isTl) { setStageState(((i % stages.length) + stages.length) % stages.length); return; }
    playingRef.current = false;
    setPlaying(false);
    dwellRef.current = 0;
    targetRef.current = Math.min(maxT, Math.max(0, i));
  };
  const stepStage = (dir: 1 | -1) => {
    if (!isTl) { setStageState(s => (s + dir + stages.length) % stages.length); return; }
    const cur = tRef.current;
    const dest = dir > 0 ? Math.min(maxT, Math.floor(cur + 1e-6) + 1) : Math.max(0, Math.ceil(cur - 1e-6) - 1);
    goToStage(dest);
  };
  const scrubTo = (v: number) => {
    playingRef.current = false;
    setPlaying(false);
    targetRef.current = null;
    dwellRef.current = 0;
    setTBoth(Math.min(maxT, Math.max(0, v)));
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

  const setCameraPreset = (preset: 'default' | 'top' | 'side' | 'close') => {
    const ctrl = controlsRef.current;
    if (!ctrl?.object) return;
    const baseCam = def.camera || [0, 1.5, 7];
    const dist = Math.hypot(baseCam[0], baseCam[1], baseCam[2]) || 7.2;
    ctrl.target.set(0, 0, 0);
    if (preset === 'default') {
      ctrl.object.position.set(baseCam[0], baseCam[1], baseCam[2]);
    } else if (preset === 'top') {
      ctrl.object.position.set(0, dist * 0.95, dist * 0.25);
    } else if (preset === 'side') {
      ctrl.object.position.set(dist * 0.85, dist * 0.25, dist * 0.45);
    } else if (preset === 'close') {
      ctrl.object.position.set(baseCam[0] * 0.68, baseCam[1] * 0.68, baseCam[2] * 0.68);
    }
    ctrl.update();
  };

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
      ? 'bg-[radial-gradient(ellipse_90%_80%_at_50%_42%,_#ffffff_0%,_#e8eef2_55%,_#c3cfd8_100%)]'
      : visualTheme === 'microscope'
      ? 'bg-[radial-gradient(ellipse_85%_75%_at_50%_45%,_#123a44_0%,_#06141c_58%,_#000000_100%)]'
      : 'bg-[radial-gradient(ellipse_85%_75%_at_50%_42%,_#24344d_0%,_#0b1220_62%,_#04070d_100%)]';

  return (
    <div
      className={`space-y-3 ${
        isExpanded
          ? 'fixed inset-0 z-50 bg-slate-950/98 p-3 sm:p-5 overflow-y-auto flex flex-col'
          : ''
      }`}
    >
      {/* Top Studio Header Bar */}
      <div className="flex flex-col gap-2.5 p-3 rounded-md bg-teal-900 border border-teal-950">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-cyan-500 via-sky-500 to-emerald-500 flex items-center justify-center text-white shrink-0 shadow-md shadow-cyan-500/20">
            <Box className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm sm:text-base font-bold text-white leading-tight">{def.titleVi}</div>
            <div className="text-xs font-semibold text-teal-100">
              {def.titleEn} <span className="text-slate-500">·</span>{' '}
              <span className="text-slate-400">{def.source}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="text-[11px] font-bold uppercase tracking-wide text-teal-200">Nhãn</span>
          {/* Chế độ nhãn */}
          <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-slate-950/90 border border-slate-800">
            <Tags className="h-3.5 w-3.5 text-cyan-400 mx-1.5" />
            {(
              [
                { id: 'both', label: 'Song ngữ' },
                { id: 'vi', label: 'Việt' },
                { id: 'en', label: 'English' },
                { id: 'focus', label: 'Gọn' },
                { id: 'none', label: 'Ẩn' },
              ] as { id: LabelMode; label: string }[]
            ).map(m => (
              <button
                key={m.id}
                onClick={() => setLabelMode(m.id)}
                className={`min-h-9 px-2.5 py-1.5 rounded-md font-bold text-xs transition whitespace-nowrap ${
                  labelMode === m.id
                    ? 'bg-cyan-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <span className="text-[11px] font-bold uppercase tracking-wide text-teal-200">Giọng đọc</span>
          {/* Chọn giọng đọc nữ / nam (tên giọng thật hiện ở title) */}
          <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-slate-950/90 border border-slate-800">
            <Volume2 className="h-3.5 w-3.5 text-rose-400 mx-1.5" />
            <button
              onClick={() => {
                setVoiceGender('female');
                speakEnglish(selInfo?.nameEn || def.titleEn, 'female');
              }}
              title={`Giọng nữ – đang đọc bằng: ${voiceInfo.label}`}
              className={`min-h-9 px-2.5 py-1.5 rounded-md font-bold text-xs transition whitespace-nowrap ${
                voiceGender === 'female' ? 'bg-rose-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Giọng nữ
            </button>
            <button
              onClick={() => {
                setVoiceGender('male');
                speakEnglish(selInfo?.nameEn || def.titleEn, 'male');
              }}
              title={`Giọng nam – đang đọc bằng: ${voiceInfo.label}`}
              className={`min-h-9 px-2.5 py-1.5 rounded-md font-bold text-xs transition whitespace-nowrap ${
                voiceGender === 'male' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Giọng nam
            </button>
            <span className="max-w-[220px] px-1.5 text-[11px] leading-tight text-teal-100" title={voiceInfo.warning || undefined}>Đang đọc: {voiceInfo.label}</span>
          </div>

          <span className="text-[11px] font-bold uppercase tracking-wide text-teal-200">Góc máy / Hiển thị</span>
          <button onClick={() => setShowAdvanced(v => !v)} aria-expanded={showAdvanced} className="min-h-9 px-3 py-1.5 rounded-md font-bold bg-white text-teal-900 whitespace-nowrap">{showAdvanced ? 'Ẩn nâng cao' : 'Nâng cao'}</button>
          {showAdvanced && (<>
          {/* Môi trường ánh sáng 3D */}
          <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-slate-950/90 border border-slate-800">
            {(
              [
                { id: 'studio', label: 'Studio', icon: Sparkles },
                { id: 'microscope', label: 'Hiển vi', icon: Eye },
                { id: 'daylight', label: 'Sáng', icon: Sun },
              ] as { id: VisualTheme; label: string; icon: React.FC<{ className?: string }> }[]
            ).map(t => {
              const IconComp = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setVisualTheme(t.id)}
                  className={`min-h-9 px-2.5 py-1.5 rounded-md font-bold text-xs flex items-center gap-1 transition whitespace-nowrap ${
                    visualTheme === t.id
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <IconComp className="h-3 w-3" />
                  <span className="hidden sm:inline">{t.label}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setShowGrid(g => !g)}
            title="Bật/tắt đế hologram"
            className={`min-h-9 px-3 py-1.5 rounded-md font-bold text-xs flex items-center gap-1 border transition whitespace-nowrap ${
              showGrid
                ? 'bg-slate-800 text-cyan-300 border-cyan-500/30'
                : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
            }`}
          >
            <Layers className="h-3.5 w-3.5" /> Đế 3D
          </button>

          <button
            onClick={() => setAutoRotate(a => !a)}
            className={`min-h-9 px-3 py-1.5 rounded-md font-bold text-xs transition whitespace-nowrap ${
              autoRotate
                ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-500/20'
                : 'bg-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            {autoRotate ? 'Đang xoay' : 'Tự xoay'}
          </button>

          <button
            onClick={() => {
              controlsRef.current?.reset?.();
              setResetKey(k => k + 1);
            }}
            className="min-h-9 px-3 py-1.5 rounded-md font-bold text-xs bg-slate-800 text-slate-300 hover:text-white flex items-center gap-1 transition whitespace-nowrap"
          >
            <RotateCcw className="h-3 w-3" /> Đặt lại
          </button>

          <button
            onClick={() => setIsExpanded(e => !e)}
            className="min-h-9 px-3 py-1.5 rounded-md font-bold text-xs bg-slate-800 text-slate-200 hover:bg-sky-600 hover:text-white flex items-center gap-1 transition whitespace-nowrap"
            title={isExpanded ? 'Thu nhỏ' : 'Toàn màn hình'}
          >
            {isExpanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{isExpanded ? 'Thu nhỏ' : 'Mở rộng'}</span>
          </button>
          </>)}
        </div>
      </div>

      <div
        className={`grid grid-cols-1 xl:grid-cols-[1fr_350px] gap-3 ${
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
          className={`relative rounded-2xl overflow-hidden border border-slate-800 shadow-2xl transition-colors duration-300 ${canvasBgClass} ${
            isExpanded ? 'h-[calc(100vh-120px)]' : 'h-[480px] sm:h-[560px]'
          }`}
        >
          <SceneCtx.Provider value={ctx}>
            {overlayReady && (
              <Canvas
                key={resetKey}
                shadows="soft"
                dpr={[1, 1.5]}
                gl={{ antialias: true, powerPreference: 'high-performance' }}
                camera={{ position: def.camera || [0, 1.5, 7], fov: def.fov || 44 }}
                onPointerMissed={() => !quiz?.active && setSelected(null)}
              >
                <PortalCtx.Provider value={overlayRef}>
                  <SceneCtx.Provider value={ctx}>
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
                    />
                    <OrbitControls
                      ref={controlsRef}
                      makeDefault
                      enableDamping
                      dampingFactor={0.07}
                      enablePan={false}
                      enableZoom={zoomActive}
                      autoRotate={autoRotate && !hoverPause && !quiz?.active}
                      autoRotateSpeed={0.55}
                      minDistance={2.2}
                      maxDistance={18}
                      /* Sinh 11/12: nhiều vật bày ngang và cắt mở phía trước, nhìn từ cạnh hay phía
                         sau thì vật và nhãn chồng nhau. Giới hạn góc kéo tay; nút Tự xoay vẫn quay trọn vòng. */
                      minAzimuthAngle={perf && !autoRotate ? -1.0 : -Infinity}
                      maxAzimuthAngle={perf && !autoRotate ? 1.0 : Infinity}
                      minPolarAngle={perf ? 0.35 : 0}
                      maxPolarAngle={perf ? 2.0 : Math.PI}
                    />
                  </SceneCtx.Provider>
                </PortalCtx.Provider>
              </Canvas>
            )}
          </SceneCtx.Provider>

          {/* Vignette hậu kỳ bằng CSS (nhẹ, không thêm dependency postprocessing) */}
          <div className="pointer-events-none absolute inset-0 z-[4]" style={{ background: 'radial-gradient(ellipse 78% 68% at 50% 46%, transparent 62%, rgba(2,6,12,0.34) 100%)' }} />
          {/* Lớp phủ crossfade khi chuyển cảnh khác nhau hoàn toàn: mờ dần cảnh
              cũ, đổi cảnh ở giữa, hiện dần cảnh mới — không morph trộn cấu trúc */}
          {fadeOpacity > 0.001 && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 z-[6]"
              style={{
                opacity: fadeOpacity,
                background: visualTheme === 'daylight' ? '#e9eff3' : visualTheme === 'microscope' ? '#04121a' : '#0b1220',
              }}
            />
          )}
          {/* Thanh chọn nhanh góc nhìn Camera (Bottom-Right) */}
          <div data-bio-fixed="bar" className="absolute right-3 bottom-3 z-10 flex items-center gap-1 rounded-xl bg-teal-900/95 border border-teal-700 p-1 text-xs font-bold text-slate-300 shadow-lg">
            <Compass className="h-3.5 w-3.5 text-cyan-400 mx-1" />
            <button
              onClick={() => setCameraPreset('default')}
              className="min-h-9 px-2.5 py-1.5 rounded-md text-white hover:bg-teal-700 transition"
            >
              Chuẩn
            </button>
            <button
              onClick={() => setCameraPreset('close')}
              className="min-h-9 px-2.5 py-1.5 rounded-md text-white hover:bg-teal-700 transition"
            >
              Cận cảnh
            </button>
            <button
              onClick={() => setCameraPreset('top')}
              className="min-h-9 px-2.5 py-1.5 rounded-md text-white hover:bg-teal-700 transition"
            >
              Từ trên
            </button>
            <button
              onClick={() => setCameraPreset('side')}
              className="min-h-9 px-2.5 py-1.5 rounded-md text-white hover:bg-teal-700 transition"
            >
              Góc nghiêng
            </button>
          </div>


          {/* Hộp thông tin nổi nhanh trên góc trái khi đang chọn bộ phận */}
          {selInfo && !quiz?.active && (
            <div data-bio-fixed="card" className="absolute top-3 left-3 z-10 max-w-xs rounded-xl bg-slate-950/90 border border-white/15 p-2.5 text-white shadow-xl">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ background: selInfo.color, boxShadow: `0 0 8px ${selInfo.color}` }}
                  />
                  <span className="text-xs font-extrabold text-white">{selInfo.nameVi}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => speakEnglish(selInfo.nameEn)}
                    className="p-1 rounded-md bg-sky-500/20 text-sky-300 hover:bg-sky-500 hover:text-white transition"
                    title="Nghe phát âm tiếng Anh"
                  >
                    <Volume2 className="h-3 w-3" />
                  </button>
                  <button
                    onClick={() => setSelected(null)}
                    className="p-1 rounded-md text-slate-400 hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              </div>
              <div className="text-[11px] font-semibold text-sky-300 mt-0.5">
                {selInfo.nameEn}{' '}
                {selInfo.ipa && <span className="font-mono text-[10px] text-slate-400">{selInfo.ipa}</span>}
              </div>
            </div>
          )}

          {quiz?.active && quizTarget && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 w-[92%] max-w-md rounded-2xl bg-slate-950/95 border border-amber-500/60 p-3.5 text-center shadow-2xl">
              <div className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                Find the part · Câu {quiz.idx + 1}/{quiz.queue.length} · Đúng {quiz.correct}
              </div>
              <div className="flex items-center justify-center gap-2 mt-1">
                <span className="text-lg font-black text-white">{quizTarget.nameEn}</span>
                <button
                  onClick={() => speakEnglish(quizTarget.nameEn)}
                  className="p-1.5 rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition"
                  title="Nghe lại"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                </button>
              </div>
              {quizTarget.ipa && <div className="text-[11px] font-mono text-slate-400">{quizTarget.ipa}</div>}
              {!quiz.feedback ? (
                <div className="text-[11px] text-slate-300 mt-1">
                  Bấm vào bộ phận tương ứng trên mô hình 3D
                </div>
              ) : (
                <div className="mt-2 space-y-1.5">
                  <div className={`text-xs font-bold ${quiz.feedback.ok ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {quiz.feedback.ok
                      ? 'Correct! Chính xác.'
                      : `Chưa đúng – em chọn “${partsById[quiz.feedback.picked]?.nameVi || '?'}”. Bộ phận đúng đang phát sáng.`}
                  </div>
                  <div className="text-[11px] text-slate-300">
                    {quizTarget.nameEn} = {quizTarget.nameVi}
                  </div>
                  <button
                    onClick={nextQuiz}
                    className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition"
                  >
                    {quiz.idx + 1 >= quiz.queue.length ? 'Xem kết quả' : 'Tiếp →'}
                  </button>
                </div>
              )}
              <button
                onClick={() => setQuiz(null)}
                className="absolute top-2.5 right-2.5 text-slate-500 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
        <p className="flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700">
          <MousePointerClick className="h-4 w-4 shrink-0 text-teal-700" />
          Kéo để xoay 360° · bấm vào khung rồi cuộn (hoặc giữ Ctrl + cuộn) để phóng to · bấm bộ phận/nhãn để xem giải thích.
        </p>
        <div className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700">
          <p className="font-bold text-slate-800">Chú thích màu cấu trúc</p>
          <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
            {visibleParts.map(p => (
              <li key={p.id} className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: p.color }} />
                {p.nameVi}
              </li>
            ))}
          </ul>
          <p className="mt-2 leading-relaxed">
            Mô hình minh họa, <strong>không theo tỉ lệ thật</strong>: cấu trúc nhỏ được phóng to, cấu trúc lớn được thu nhỏ để nhìn rõ.
            Thang tỉ lệ chỉ mang tính ước lệ — đối chiếu kích thước thật trong SGK ({def.source}).
            {def.id.includes('m08') && ' Lưu ý đơn giản hóa: nói “tế bào thực vật không có trung thể” là cách nói theo SGK lớp 10; tế bào thực vật vẫn tổ chức vi ống để tạo thoi phân bào.'}
          </p>
        </div>
        </div>

        {/* Side Inspector Panel */}
        <div className="space-y-3">
          {stages.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-2.5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black text-slate-500 uppercase tracking-wider">
                  Giai đoạn {stage + 1}/{stages.length}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => stepStage(-1)}
                    aria-label="Giai đoạn trước"
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={togglePlay}
                    className={`px-2.5 py-1.5 rounded-lg flex items-center gap-1 text-xs font-bold transition ${
                      playing ? 'bg-amber-500 text-white' : 'bg-sky-600 hover:bg-sky-500 text-white'
                    }`}
                  >
                    {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span>{playing ? 'Tạm dừng' : isTl && t >= maxT - 1e-6 ? 'Chạy lại' : 'Mô phỏng'}</span>
                  </button>
                  <button
                    onClick={() => stepStage(1)}
                    aria-label="Giai đoạn sau"
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              {isTl ? (
                <div className="space-y-1.5">
                  {/* Thanh trượt tua liên tục: kéo tới đâu hình ở đó */}
                  <input
                    type="range"
                    min={0}
                    max={maxT}
                    step={0.001}
                    value={t}
                    onChange={e => scrubTo(parseFloat(e.target.value))}
                    aria-label="Tua mô phỏng"
                    className="w-full accent-sky-600 cursor-pointer"
                  />
                  <ol className="flex flex-wrap gap-x-2 gap-y-1 text-[11px] text-slate-600" aria-label="Các mốc giai đoạn">
                    {stages.map((s, i) => (
                      <li key={i}><button onClick={() => goToStage(i)} className={i === stage ? 'font-bold text-teal-800 underline underline-offset-2' : 'hover:text-teal-800'}>{i + 1}. {s.titleVi}</button></li>
                    ))}
                  </ol>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1">
                      {stages.map((s, i) => (
                        <button
                          key={i}
                          title={s.titleVi}
                          onClick={() => goToStage(i)}
                          className={`h-1.5 w-6 rounded-full transition-all ${
                            i === stage ? 'bg-sky-600' : i < t ? 'bg-sky-300' : 'bg-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-0.5 text-[10px] font-bold">
                      {[0.5, 1, 2].map(v => (
                        <button
                          key={v}
                          onClick={() => { setSpeed(v); speedRef.current = v; }}
                          className={`px-1.5 py-0.5 rounded-md transition ${
                            speed === v ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          {v}×
                        </button>
                      ))}
                    </div>
                  </div>
                  {Math.abs(t - stage) > 0.04 && (
                    <div className="text-[10.5px] font-semibold text-sky-600">
                      {inCut && !perf ? 'Chuyển cảnh' : 'Đang chuyển'}: {stages[Math.floor(t)].titleVi} → {stages[Math.min(maxT, Math.ceil(t))].titleVi}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-1.5">
                <ol className="flex flex-wrap gap-x-2 gap-y-1 text-[11px] text-slate-600" aria-label="Các mốc giai đoạn">
                  {stages.map((s, i) => (
                    <li key={i}><button onClick={() => goToStage(i)} className={i === stage ? 'font-bold text-teal-800 underline underline-offset-2' : 'hover:text-teal-800'}>{i + 1}. {s.titleVi}</button></li>
                  ))}
                </ol>
                <div className="flex gap-1">
                  {stages.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => goToStage(i)}
                      className={`h-1.5 flex-1 rounded-full transition-all ${
                        i === stage ? 'bg-sky-600' : i < stage ? 'bg-sky-300' : 'bg-slate-200'
                      }`}
                    />
                  ))}
                </div>
                </div>
              )}
              <div>
                <div className="text-sm font-extrabold text-slate-900">{stages[stage].titleVi}</div>
                <div className="text-[11px] font-bold text-sky-600 flex items-center gap-1 mt-0.5">
                  {stages[stage].titleEn}
                  <button
                    onClick={() => speakEnglish(stages[stage].titleEn)}
                    className="text-sky-500 hover:text-sky-700 p-0.5"
                  >
                    <Volume2 className="h-3 w-3" />
                  </button>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{stages[stage].descVi}</p>
                {stages[stage].descEn && (
                  <p className="text-[11px] text-slate-500 italic mt-1 leading-relaxed">
                    {stages[stage].descEn}
                  </p>
                )}
              </div>
            </div>
          )}

          {selInfo && !quiz?.active ? (
            <div
              className="rounded-2xl border bg-white p-3.5 space-y-2 shadow-sm"
              style={{ borderColor: selInfo.color }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <span
                    className="h-3 w-3 rounded-full shrink-0 mt-1"
                    style={{ background: selInfo.color, boxShadow: `0 0 8px ${selInfo.color}` }}
                  />
                  <div>
                    <div className="text-sm font-black text-slate-900">{selInfo.nameVi}</div>
                    <div className="text-xs font-bold text-sky-700">
                      {selInfo.nameEn}{' '}
                      {selInfo.ipa && (
                        <span className="font-mono font-normal text-slate-500">{selInfo.ipa}</span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => speakEnglish(selInfo.nameEn)}
                  className="p-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white shrink-0 transition shadow-sm"
                  title="Nghe phát âm"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">{selInfo.descVi}</p>
              <div className="flex items-start gap-1.5 text-[11px] text-slate-600 italic bg-slate-50 rounded-xl p-2.5 border border-slate-200/80">
                <span className="flex-1 leading-relaxed">{selInfo.descEn}</span>
                <button
                  onClick={() => speakEnglish(selInfo.descEn)}
                  className="text-sky-600 hover:text-sky-800 not-italic p-0.5 shrink-0"
                  title="Nghe câu tiếng Anh"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : (
            !quiz?.active && (
              <div className="rounded-2xl border border-slate-200 bg-white p-3.5 text-xs text-slate-600 flex items-start gap-2.5 shadow-sm">
                <Info className="h-4 w-4 shrink-0 text-sky-500 mt-0.5" />
                <span>
                  Bấm vào bất kỳ cấu trúc 3D nào trên mô hình hoặc chọn trong danh sách bên dưới để xem giải thích song ngữ Việt – Anh và nghe phát âm chuẩn.
                </span>
              </div>
            )
          )}

          <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="text-[11px] font-black text-slate-500 uppercase tracking-wider">
                Cấu trúc / Parts ({visibleParts.length})
              </div>
              {selected && (
                <button
                  onClick={() => setSelected(null)}
                  className="text-[10.5px] font-semibold text-sky-600 hover:text-sky-700"
                >
                  Bỏ chọn
                </button>
              )}
            </div>
            <div className="max-h-[220px] overflow-y-auto space-y-1 pr-1">
              {visibleParts.map(p => {
                const isActive = selected === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => !quiz?.active && onPick(p.id)}
                    onMouseEnter={() => !quiz?.active && setHovered(p.id)}
                    onMouseLeave={() => setHovered(null)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs flex items-center gap-2 transition ${
                      isActive
                        ? 'bg-sky-50 text-slate-900 ring-1 ring-sky-400 font-bold'
                        : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ background: p.color, boxShadow: isActive ? `0 0 6px ${p.color}` : undefined }}
                    />
                    <span className="min-w-0" title={quiz?.active ? undefined : `${p.nameVi} — ${p.nameEn}`}>
                      <span className="block font-bold text-slate-800 leading-snug">{quiz?.active ? '• • •' : p.nameVi}</span>
                      {!quiz?.active && <span className="block text-slate-600 text-[11px] leading-snug">{p.nameEn}</span>}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50/60 p-3.5 space-y-2 shadow-sm">
            <div className="flex items-center gap-1.5 text-xs font-black text-amber-900">
              <Target className="h-4 w-4 text-amber-600" /> Thử thách 3D song ngữ: Find the Part
            </div>
            {quiz && !quiz.active ? (
              <div className="text-xs text-amber-900 flex items-center gap-2 font-semibold">
                <Trophy className="h-4 w-4 text-amber-600 shrink-0" /> Kết quả: {quiz.correct}/
                {quiz.queue.length} bộ phận chính xác!
              </div>
            ) : (
              <p className="text-[11px] text-amber-800 leading-relaxed">
                Luật chơi: {Math.min(5, visibleParts.length)} câu. Mỗi câu nghe/đọc tên tiếng Anh rồi bấm đúng cấu trúc trên mô hình.
                Đúng 1 câu được 1 điểm, sai không trừ điểm; hết câu hiện tổng điểm.
              </p>
            )}
            <button
              onClick={startQuiz}
              disabled={visibleParts.length < 2}
              className="w-full px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black transition shadow-sm disabled:opacity-40"
            >
              {quiz ? 'Chơi lại thử thách' : 'Bắt đầu: Find the part'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
