import React from 'react';
import * as THREE from 'three';

/** Mặt Trời: đĩa sáng chói có rìa ấm, quầng nhật hoa toả ra với tia mảnh; luôn quay về người xem. */
let _t: THREE.CanvasTexture | null = null, _m: THREE.SpriteMaterial | null = null;
const tex = () => {
  if (_t) return _t; const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d')!, H = S / 2;
  let g = x.createRadialGradient(H, H, 0, H, H, H); ([[0, 'rgba(255,214,96,.95)'], [0.2, 'rgba(255,206,84,.72)'], [0.34, 'rgba(255,196,72,.34)'], [0.6, 'rgba(255,190,70,.12)'], [1, 'rgba(255,190,70,0)']] as [number, string][]).forEach(([k, v]) => g.addColorStop(k, v)); x.fillStyle = g; x.fillRect(0, 0, S, S);
  x.save(); x.translate(H, H); for (let i = 0; i < 150; i++) { const a = i * 2.39996, L = H * (0.34 + 0.44 * Math.abs(Math.sin(i * 7.31))), w = 2 + 6 * Math.abs(Math.sin(i * 3.7)); x.save(); x.rotate(a); const r = x.createLinearGradient(0, 0, L, 0); r.addColorStop(0, 'rgba(255,226,140,.34)'); r.addColorStop(1, 'rgba(255,214,110,0)'); x.fillStyle = r; x.beginPath(); x.moveTo(H * 0.1, -w); x.lineTo(L, 0); x.lineTo(H * 0.1, w); x.fill(); x.restore(); } x.restore();
  g = x.createRadialGradient(H, H, 0, H, H, H * 0.262); ([[0, '#fffef4'], [0.55, '#fff7cf'], [0.82, '#ffe37e'], [0.94, '#ffc83f'], [1, 'rgba(255,184,40,0)']] as [number, string][]).forEach(([k, v]) => g.addColorStop(k, v)); x.fillStyle = g; x.beginPath(); x.arc(H, H, H * 0.262, 0, 7); x.fill();
  _t = new THREE.CanvasTexture(c); _t.colorSpace = THREE.SRGBColorSpace; _t.anisotropy = 4; return _t;
};
/** r: bán kính đĩa sáng */
export const SunDisc: React.FC<{ r?: number }> = ({ r = 0.34 }) => {
  _m ??= new THREE.SpriteMaterial({ map: tex(), transparent: true, depthWrite: false, fog: false, toneMapped: false });
  return <sprite material={_m} scale={[r * 7.6, r * 7.6, 1]} raycast={() => null} renderOrder={17} />;
};
