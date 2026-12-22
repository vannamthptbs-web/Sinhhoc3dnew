/**
 * Kit R4 cụm 2 (b11_m14 · b11_m17): cơ quan người thật BodyParts3D thay
 * hình tự nặn — tuyến nội tiết, tai ngoài, da đầu, tiểu não/cầu não/
 * hành não. GLB: public/models/bp3d-c2.glb(.b64), nút bp3d_*.
 *
 * Nguồn: BodyParts3D, © The Database Center for Life Science licensed
 * under CC Attribution 4.0 International (bản ISA BP3D 4.0, OBJ giảm
 * 99%): thượng thận phải FMA15629 (FJ3130), thượng thận trái FMA15630
 * (FJ3129), tuyến yên FMA13889 (FJ1796), vùng dưới đồi FMA62008
 * (FJ1760+FJ1808), tuyến tùng FMA62033 (FJ1795), tiểu não FMA67944
 * (FJ1781+FJ1830), cầu não FMA67943 (FJ1775+FJ1822), hành não FMA62004
 * (FJ1769+FJ1831), tai ngoài FMA52781 (FJ2811, cắt một bên), da
 * FMA7163 (FJ2810, chỉ cắt phần đầu z>1,40 m rồi giảm lưới mạnh).
 * Toạ độ gốc mm (x ngang, y sâu, z cao) đổi sang mét cảnh (x, z, −y);
 * gom đỉnh theo ô 1–9 mm tuỳ bộ phận. Nhãn cầu FMA12513 không có lưới
 * riêng trong BodyParts3D (chỉ có buồng/lớp nhãn cầu) nên mắt giữ GLB
 * HRA VH_M_Eye_L; tai trong/ốc tai cũng không có lưới BodyParts3D nên
 * giữ sơ đồ thủ công kèm tai ngoài thật.
 */
import React from 'react';
import { OrganGLB, OrganPartStyle, V3 } from './organ';

export type Bp3dName =
  | 'adrenal_r' | 'adrenal_l' | 'pituitary' | 'hypothalamus' | 'pineal'
  | 'cerebellum' | 'pons' | 'medulla' | 'ear' | 'skin_head';

/** Tâm hộp bao từng nút trong bp3d-c2.glb (mét, hệ cảnh) */
const CENTER: Record<Bp3dName, V3> = {
  adrenal_r: [-0.0465, 1.0667, 0.0888],
  adrenal_l: [0.0513, 1.0858, 0.0732],
  pituitary: [-0.0007, 1.5291, 0.1058],
  hypothalamus: [-0.0007, 1.5421, 0.1012],
  pineal: [-0.0005, 1.5441, 0.0649],
  cerebellum: [-0.0006, 1.5138, 0.0404],
  pons: [-0.0006, 1.5163, 0.0797],
  medulla: [-0.0005, 1.4851, 0.0679],
  ear: [-0.0713, 1.5083, 0.0852],
  skin_head: [-0.0008, 1.5192, 0.0893],
};

const COLOR: Record<Bp3dName, string> = {
  adrenal_r: '#d97706', adrenal_l: '#d97706', pituitary: '#db2777',
  hypothalamus: '#c47a8a', pineal: '#a855f7', cerebellum: '#c98d84',
  pons: '#d9b8a3', medulla: '#e0c2a8', ear: '#e9b48f', skin_head: '#e8c39a',
};

/** Một cơ quan BodyParts3D thật, ẩn mọi nút còn lại trong file gộp.
 *  centerOverride: căn theo tâm chung để giữ vị trí giải phẫu tương đối
 *  (cụm tiểu não–cầu não–hành não). */
export const Bp3dPart: React.FC<{
  name: Bp3dName; p?: V3; scale?: number; rot?: V3; partId?: string;
  opacity?: number; centerOverride?: V3;
}> = ({ name, p = [0, 0, 0], scale = 10, rot, partId, opacity, centerOverride }) => {
  const mapPart = (node: string): OrganPartStyle =>
    node === `bp3d_${name}`
      ? { id: partId ?? null, c: COLOR[name], rough: 0.5, opacity, noiseScale: 90 }
      : { id: null, c: '#000000', hide: true };
  return (
    <OrganGLB
      url={`${import.meta.env.BASE_URL}models/bp3d-c2.glb.b64`}
      mapPart={mapPart}
      center={centerOverride ?? CENTER[name]}
      scale={scale}
      offset={p}
      rotation={rot}
    />
  );
};

/** Cụm tuyến nội tiết thật (thay tuyến tự nặn GlandReal ở bài 14):
 *  vùng dưới đồi + tuyến yên + tuyến tùng ở trên, hai thượng thận dưới.
 *  Mỗi tuyến phóng riêng cho nhìn rõ (không theo tỉ lệ thật lẫn nhau). */
export const EndocrineReal: React.FC<{ p?: V3; s?: number; partId?: string }> = ({
  p = [0, 0, 0], s = 1, partId = 'hormone_signal',
}) => (
  <group position={p} scale={s}>
    <Bp3dPart name="hypothalamus" p={[-0.18, 0.66, 0]} scale={34} partId={partId} />
    <Bp3dPart name="pituitary" p={[-0.18, 0.1, 0.12]} scale={40} partId={partId} />
    <Bp3dPart name="pineal" p={[0.52, 0.58, -0.08]} scale={46} partId={partId} />
    <Bp3dPart name="adrenal_r" p={[-0.44, -0.64, 0]} scale={17} partId={partId} />
    <Bp3dPart name="adrenal_l" p={[0.44, -0.64, 0]} scale={13} partId={partId} />
  </group>
);

/** Tiểu não + cầu não + hành não thật, giữ đúng vị trí tương đối gốc
 *  (cùng tâm căn + cùng hệ số phóng). Não Allen HRA gộp lưới nên ba
 *  phần này không tách nhãn được — cụm này là bản tách riêng. */
export const BrainstemReal: React.FC<{ p?: V3; s?: number; partId?: string }> = ({
  p = [0, 0, 0], s = 1, partId = 'brain',
}) => {
  const center: V3 = [-0.0006, 1.505, 0.06];
  const scale = 11 * s;
  return (
    <group position={p}>
      <Bp3dPart name="cerebellum" scale={scale} centerOverride={center} partId={partId} />
      <Bp3dPart name="pons" scale={scale} centerOverride={center} partId={partId} />
      <Bp3dPart name="medulla" scale={scale} centerOverride={center} partId={partId} />
    </group>
  );
};

/** Tai ngoài thật một bên (thay vành tai tự nặn); mặt ngoài hướng +z. */
export const EarOuterReal: React.FC<{ p?: V3; s?: number; partId?: string }> = ({
  p = [0, 0, 0], s = 1, partId = 'receptor',
}) => <Bp3dPart name="ear" p={p} scale={23 * s} rot={[0, 1.35, 0]} partId={partId} />;

/** Da đầu thật (chỉ phần đầu của da FMA7163, giảm lưới mạnh), trong mờ
 *  làm bóng đầu người — thay đầu loft tự nặn. */
export const SkinHeadReal: React.FC<{
  p?: V3; s?: number; rot?: V3; partId?: string; opacity?: number;
}> = ({ p = [0, 0, 0], s = 1, rot, partId, opacity = 0.38 }) => (
  <Bp3dPart name="skin_head" p={p} scale={5 * s} rot={rot} partId={partId} opacity={opacity} />
);
