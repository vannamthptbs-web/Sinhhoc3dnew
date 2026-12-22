/**
 * Kit cụm 2 đợt 3 (b11_m15 cảm ứng thực vật): hộp tối thật (bìa các-tông,
 * khe sáng một bên, mặt trước cắt mở để học sinh nhìn vào), lá kép lông
 * chim hai lần của trinh nữ (cuống lá + thể gối + trục lá chét + lá chét
 * nhỏ xếp hai hàng), mặt cắt thể gối (vòng tế bào trương/xẹp quanh bó
 * mạch), ngón tay chạm, quả cà chua chín. Tự dựng loft/màng, không mô
 * hình ngoài; lá dùng LeafReal của kit plant.
 */
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { LeafReal } from './plant';
import { Mass, Tube1 } from './c1c';
import type { V3 } from './organ';

export type { V3 };

/* Bìa các-tông: texture canvas vân sợi + mép cắt sáng */
function cardboardTexture(): THREE.CanvasTexture {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const g = cv.getContext('2d')!;
  g.fillStyle = '#8a6b4a'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(${90 + Math.random() * 90 | 0},${64 + Math.random() * 62 | 0},${36 + Math.random() * 40 | 0},0.35)`;
    g.fillRect(Math.random() * 256, Math.random() * 256, 6 + Math.random() * 14, 1.2);
  }
  g.strokeStyle = 'rgba(60,42,24,0.5)'; g.lineWidth = 3;
  g.strokeRect(4, 4, 248, 248);
  const tx = new THREE.CanvasTexture(cv);
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
}
let _card: THREE.MeshStandardMaterial | null = null;
const cardMat = () => (_card ??= new THREE.MeshStandardMaterial({
  map: cardboardTexture(), roughness: 0.94, side: THREE.DoubleSide,
}));
let _cardIn: THREE.MeshStandardMaterial | null = null;
/* Mặt trong hộp: bìa các-tông nâu ấm có vân sợi, chỉ sẫm hơn mặt ngoài
   một chút — không còn mảng/vệt đen đặc sau cây. */
const cardInMat = () => (_cardIn ??= new THREE.MeshStandardMaterial({
  map: cardboardTexture(), color: '#c9a87c', roughness: 0.96, side: THREE.DoubleSide,
}));

/**
 * Hộp tối thí nghiệm hướng sáng: thành bìa các-tông, mặt trước cắt mở
 * (chỉ còn khung viền) để nhìn cây bên trong, khe sáng hẹp ở thành phải,
 * băng dính ở các góc, nắp trên hơi hé. Gốc ở tâm đáy hộp, w×h×d.
 */
export const DarkBoxReal: React.FC<{ p?: V3; w?: number; h?: number; d?: number }> = ({
  p = [0, 0, 0], w = 2.5, h = 3.6, d = 1.7,
}) => {
  const t = 0.055; // độ dày bìa
  const slitW = 0.34, slitH = 1.15, slitY = h * 0.68;
  /* Không castShadow: bóng nóc/thành hộp đổ vệt đen cứng lên cây và
     lưng hộp; chỉ nhận bóng để hộp vẫn có chiều sâu. */
  const panel = (key: string, pos: V3, size: V3, inner = false) => (
    <mesh key={key} position={pos} material={inner ? cardInMat() : cardMat()} receiveShadow>
      <boxGeometry args={size} />
    </mesh>
  );
  return (
    <group position={p}>
      {/* đáy + lưng + trái + nóc */}
      {panel('floor', [0, t / 2, 0], [w, t, d])}
      {panel('back', [0, h / 2, -d / 2], [w, h, t], true)}
      {panel('left', [-w / 2, h / 2, 0], [t, h, d])}
      {panel('roof', [0, h, 0], [w, t, d])}
      {/* thành phải có khe sáng: 4 mảnh quanh khe */}
      {panel('r-low', [w / 2, slitY / 2 - slitH / 4, 0], [t, slitY - slitH / 2, d])}
      {panel('r-high', [w / 2, (h + slitY + slitH / 2) / 2, 0], [t, h - slitY - slitH / 2, d])}
      {/* hai mảnh trước/sau khe: tâm đúng giữa mép khe và mép hộp,
          không thò ra ngoài mặt trước/sau thành vệt bìa thừa */}
      {panel('r-front', [w / 2, slitY, (d / 2 + slitW / 2) / 2], [t, slitH, d / 2 - slitW / 2])}
      {panel('r-back', [w / 2, slitY, -(d / 2 + slitW / 2) / 2], [t, slitH, d / 2 - slitW / 2])}
      {/* khung mặt trước cắt mở */}
      {panel('f-top', [0, h - 0.14, d / 2], [w, 0.28, t])}
      {panel('f-bot', [0, 0.14, d / 2], [w, 0.28, t])}
      {panel('f-left', [-w / 2 + 0.14, h / 2, d / 2], [0.28, h, t])}
      {panel('f-right', [w / 2 - 0.14, h / 2, d / 2], [0.28, h, t])}
      {/* băng dính góc nóc */}
      {[-1, 1].map(sx => (
        <mesh key={sx} position={[sx * (w / 2 - 0.3), h + 0.035, 0]} rotation={[0, 0, sx * 0.06]}>
          <boxGeometry args={[0.62, 0.03, d * 0.92]} />
          <meshStandardMaterial color="#d8cfc0" roughness={0.55} transparent opacity={0.85} />
        </mesh>
      ))}
    </group>
  );
};

/* Lá chét trinh nữ: một geometry phiến mỏng cong, instanced toàn bộ
   lá chét của một lá kép trong 1 draw call (tránh hàng trăm mesh). */
let _leafletGeo: THREE.BufferGeometry | null = null;
function leafletGeo(): THREE.BufferGeometry {
  if (_leafletGeo) return _leafletGeo;
  const NU = 10, NV = 6, pos: number[] = [], idx: number[] = [], col: number[] = [];
  const cA = new THREE.Color('#4e9440'), cB = new THREE.Color('#79b657');
  for (let i = 0; i <= NU; i++) {
    const u = i / NU;
    const halfW = 0.045 * Math.sin(Math.PI * Math.pow(u, 0.8)) ** 0.7;
    for (let j = 0; j <= NV; j++) {
      const v = (j / NV) * 2 - 1;
      pos.push(u * 0.3, v * halfW, Math.sin(u * Math.PI) * 0.02 - u * u * 0.035 + Math.abs(v) ** 2 * 0.012);
      const c = cA.clone().lerp(cB, u); col.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
    const a = i * (NV + 1) + j, b = a + NV + 1; idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return (_leafletGeo = g);
}
let _leafletMat: THREE.MeshStandardMaterial | null = null;
const leafletMat = () => (_leafletMat ??= new THREE.MeshStandardMaterial({
  vertexColors: true, roughness: 0.62, side: THREE.DoubleSide,
}));

/**
 * Lá trinh nữ (Mimosa pudica): cuống lá dài, thể gối phình ở gốc cuống
 * và gốc mỗi trục lá chét, 4 cặp trục lá chét lông chim, mỗi trục ~9 cặp
 * lá chét nhỏ. fold 0 = xoè phẳng, 1 = cụp: lá chét khép lên, trục rũ,
 * cả lá gập xuống ở thể gối gốc.
 */
export const MimosaLeaf: React.FC<{ p?: V3; rotZ?: number; s?: number; fold?: number }> = ({
  p = [0, 0, 0], rotZ = 0.5, s = 1, fold = 0,
}) => {
  const pinnae = useMemo(() => {
    const out: { ang: number; len: number; side: number }[] = [];
    for (let i = 0; i < 4; i++) for (const side of [-1, 1])
      out.push({ ang: side * (0.95 - i * 0.16), len: 0.95 - i * 0.1, side });
    return out;
  }, []);
  const droop = fold * 0.85;
  const leafletsRef = React.useRef<THREE.InstancedMesh>(null);
  const matrices = useMemo(() => {
    const mats: THREE.Matrix4[] = [];
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (const pn of pinnae) {
      const a = pn.ang - pn.side * fold * 0.55;
      for (let k = 1; k <= 9; k++) {
        const u = k / 10;
        const bx = 0.85 + Math.cos(a) * pn.len * u, by = 0.1 + Math.sin(a) * pn.len * u;
        const open = 1.15 - fold * 1.5;
        for (const sgn of [1, -1]) {
          e.set(sgn > 0 ? 0 : Math.PI, 0, a + sgn * open);
          q.setFromEuler(e);
          m.compose(new THREE.Vector3(bx, by, sgn * 0.012), q, new THREE.Vector3(1, 1, 1));
          mats.push(m.clone());
        }
      }
    }
    return mats;
  }, [pinnae, fold]);
  React.useLayoutEffect(() => {
    const im = leafletsRef.current; if (!im) return;
    matrices.forEach((mm, i) => im.setMatrixAt(i, mm));
    im.instanceMatrix.needsUpdate = true;
  }, [matrices]);
  return (
    <group position={p} rotation={[0, 0, rotZ - droop * 0.55]} scale={s}>
      <Mass p={[0.02, 0, 0]} r={0.11} c="#7d9b4a" c2="#a8bf6e" s={[1.5, 0.95, 0.95]} seed={7} amp={0.06} ridged={0.5} />
      <Tube1 pts={[[0, 0, 0], [0.45, 0.05, 0], [0.85, 0.1, 0]]} r={0.035} c="#5d8a3c" c2="#7fae52" profile={u => 1 - u * 0.35} />
      <group rotation={[0, 0, -droop * 0.35]} position={[0, 0, 0]}>
        {pinnae.map((pn, i) => {
          const a = pn.ang - pn.side * fold * 0.55;
          const ex = 0.85 + Math.cos(a) * pn.len, ey = 0.1 + Math.sin(a) * pn.len;
          return (
            <group key={i}>
              <Mass p={[0.85 + 0.02 * Math.cos(a), 0.1 + 0.02 * Math.sin(a), 0]} r={0.045} c="#8fae57" c2="#b5cc7d" s={[1.4, 1, 1]} seed={11 + i} amp={0.05} />
              <Tube1 pts={[[0.85, 0.1, 0], [(0.85 + ex) / 2, (0.1 + ey) / 2, 0], [ex, ey, 0]]} r={0.016} c="#6d9c46" c2="#8fbc5e" profile={u => 1 - u * 0.5} />
            </group>
          );
        })}
        <Tube1 pts={[[0.85, 0.1, 0], [1.19, 0.16, 0]]} r={0.02} c="#6d9c46" c2="#8fbc5e" profile={u => 1 - u * 0.6} />
        <instancedMesh ref={leafletsRef} args={[leafletGeo(), leafletMat(), matrices.length]} frustumCulled={false} />
      </group>
    </group>
  );
};

/**
 * Mặt cắt ngang thể gối phóng đại: vòng tế bào nhu mô quanh bó mạch trung
 * tâm. turgid=true tế bào căng tròn đẩy cuống dựng; false tế bào xẹp,
 * nhăn, nước thoát ra (mũi tên do bài vẽ).
 */
export const PulvinusSection: React.FC<{ p?: V3; s?: number; turgid?: boolean }> = ({
  p = [0, 0, 0], s = 1, turgid = true,
}) => {
  const cells = useMemo(() => {
    const out: { x: number; y: number; r: number; seed: number }[] = [];
    for (let ring = 0; ring < 2; ring++) {
      const n = ring === 0 ? 8 : 13, rad = ring === 0 ? 0.3 : 0.56;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + ring * 0.24;
        out.push({ x: Math.cos(a) * rad, y: Math.sin(a) * rad, r: ring === 0 ? 0.16 : 0.185, seed: ring * 31 + i * 3 + 5 });
      }
    }
    return out;
  }, []);
  const k = turgid ? 1 : 0.68;
  return (
    <group position={p} scale={s}>
      {/* vỏ ngoài thể gối */}
      <Mass r={0.78} c="#86a860" c2="#a9c47c" s={[1, 1, 0.34]} seed={19} amp={0.05} ridged={0.35} />
      {cells.map((c, i) => (
        <Mass key={i} p={[c.x * (turgid ? 1 : 0.9), c.y * (turgid ? 1 : 0.9), 0.2]}
          r={c.r * k} c={turgid ? '#8fbf5e' : '#7d9b62'} c2={turgid ? '#c4e39a' : '#a9bd8d'}
          s={[1, 1, 0.55]} seed={c.seed} amp={turgid ? 0.04 : 0.16} ridged={turgid ? 0 : 0.6} />
      ))}
      {/* bó mạch trung tâm: gỗ trong, rây ngoài */}
      <Tube1 pts={[[0, 0, -0.1], [0, 0, 0.34]]} r={0.17} c="#b7d977" c2="#d9edae" />
      <Tube1 pts={[[0, 0, 0.3], [0, 0, 0.42]]} r={0.1} c="#e8d9a0" c2="#f7ecc4" />
    </group>
  );
};

/**
 * Ngón tay thật chạm lá: ba đốt ngón rõ khớp (khớp phình, nếp gấp da
 * hai bên khớp), đầu ngón có đệm thịt, móng hồng có biểu bì (cuticle),
 * quầng trắng (lunula) và viền đầu móng. Gốc local ở đầu ngón chạm lá,
 * ngón vươn theo +y, mặt lưng (+z) mang móng.
 */
export const FingerTouch: React.FC<{ p?: V3; rotZ?: number; s?: number }> = ({
  p = [0, 0, 0], rotZ = -0.8, s = 1,
}) => {
  const skin = '#e8b48f', skin2 = '#f4cdaa';
  /* profile dọc ngón (u=0 ở gốc xa, u=1 ở đầu ngón): khớp phình tại
     u≈0,38 và 0,68, thắt nhẹ ở nếp gấp, thuôn tròn về đầu ngón */
  const profile = (u: number) =>
    (1.08 - u * 0.42)
    * (1 + 0.1 * Math.exp(-((u - 0.38) ** 2) / 0.0035)
         + 0.09 * Math.exp(-((u - 0.68) ** 2) / 0.0035)
         - 0.06 * Math.exp(-((u - 0.52) ** 2) / 0.0025))
    * (u > 0.9 ? 1 - (u - 0.9) * 3.2 : 1);
  return (
    <group position={p} rotation={[0, 0, rotZ]} scale={s}>
      {/* thân ngón cong nhẹ, ba đốt */}
      <Tube1 pts={[[0.1, 1.72, -0.04], [0.05, 1.12, -0.01], [0.01, 0.58, 0.01], [0, 0.14, 0.02], [0, 0, 0.02]]}
        r={0.205} c={skin} c2={skin2} rough={0.55}
        profile={profile} seg={64} radial={17} noise={0.01} seed={23} />
      {/* đệm đầu ngón (mặt bụng) hơi phình, hồng hơn */}
      <Mass p={[0, 0.1, -0.05]} r={0.155} c="#eda87e" c2="#f7c9a3" s={[0.95, 1.2, 0.8]}
        seed={24} amp={0.03} rough={0.5} />
      {/* vân tay: cung mảnh trên đệm đầu ngón */}
      {[0.05, 0.11, 0.17].map((y, i) => (
        <Tube1 key={`v${i}`} pts={[[-0.09 + i * 0.015, y, -0.16], [0, y + 0.035, -0.185], [0.09 - i * 0.015, y, -0.16]]}
          r={0.009} c="#d69a6e" c2="#e8b48f" rough={0.65} seg={20} radial={6} seed={25 + i} />
      ))}
      {/* móng tay mặt lưng: phiến cong ôm đầu ngón */}
      <Mass p={[0, 0.27, 0.145]} r={0.135} c="#f2cfc0" c2="#fbe9df" s={[0.92, 1.32, 0.36]}
        rot={[0.22, 0, 0]} seed={29} amp={0.015} rough={0.26} />
      {/* quầng trắng ở gốc móng + biểu bì ôm gốc móng + viền đầu móng */}
      <Mass p={[0, 0.42, 0.175]} r={0.07} c="#fdf3ec" c2="#ffffff" s={[0.95, 0.62, 0.3]}
        seed={30} amp={0.02} rough={0.35} />
      <Tube1 pts={[[-0.115, 0.4, 0.15], [-0.06, 0.475, 0.175], [0.06, 0.475, 0.175], [0.115, 0.4, 0.15]]}
        r={0.02} c="#d99a72" c2="#eec39e" rough={0.6} seg={28} radial={8} seed={31} />
      <Tube1 pts={[[-0.105, 0.115, 0.16], [0, 0.075, 0.185], [0.105, 0.115, 0.16]]}
        r={0.016} c="#fff6ee" c2="#ffffff" rough={0.32} seg={24} radial={7} seed={32} />
      {/* nếp gấp khớp: hai đường cong ôm mặt lưng tại mỗi khớp */}
      {[0.62, 1.08].map((y, i) => (
        <group key={`k${i}`}>
          {[0, 0.055].map((dy, k) => (
            <Tube1 key={k} pts={[[-0.175, y + dy, 0.1], [-0.09, y + dy - 0.025, 0.175], [0.09, y + dy - 0.025, 0.175], [0.175, y + dy, 0.1]]}
              r={0.014} c="#c98f66" c2="#dda87e" rough={0.65} seg={28} radial={7} seed={33 + i * 2 + k} />
          ))}
          {/* gờ khớp hai bên */}
          {[-1, 1].map(side => (
            <Mass key={side} p={[side * 0.17, y + 0.02, 0.02]} r={0.075} c={skin} c2={skin2}
              s={[0.7, 1.05, 0.95]} seed={37 + i * 2 + (side > 0 ? 1 : 0)} amp={0.04} rough={0.55} />
          ))}
        </group>
      ))}
    </group>
  );
};

/** Quả cà chua trên cuống: vỏ NHẴN BÓNG (không gồ, không khía),
    đài lá xanh, vết rốn quả */
export const TomatoFruit: React.FC<{ p?: V3; s?: number; ripe?: number }> = ({
  p = [0, 0, 0], s = 1, ripe = 1,
}) => {
  const c = ripe > 0.66 ? '#c1271b' : ripe > 0.33 ? '#e8762a' : '#7fae3f';
  const c2 = ripe > 0.66 ? '#e84a30' : ripe > 0.33 ? '#f5a04e' : '#a5c65e';
  return (
    <group position={p} scale={s}>
      {/* amp gần 0 + ridged 0 + rough thấp: mặt quả trơn, bắt sáng bóng */}
      <Mass r={0.46} c={c} c2={c2} s={[1.08, 0.92, 1]} seed={37} amp={0.006} ridged={0} rough={0.13} />
      {/* vệt sáng bóng trên vai quả */}
      <Mass p={[-0.17, 0.2, 0.36]} r={0.1} c="#ffffff" c2="#fff1e8" s={[1.25, 0.75, 0.3]}
        rot={[0.3, -0.35, 0.5]} seed={38} amp={0.01} o={0.16} rough={0.1} />
      <Tube1 pts={[[0, 0.38, 0], [0.03, 0.62, 0], [0.12, 0.8, 0]]} r={0.045} c="#4d7c2e" c2="#6d9c46" profile={u => 1 - u * 0.3} />
      {[0, 1, 2, 3, 4].map(i => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <group key={i} position={[Math.cos(a) * 0.1, 0.4, Math.sin(a) * 0.1]}
            rotation={[Math.sin(a) * 0.9, -a, Math.cos(a) * -0.9]}>
            <LeafReal len={0.34} wid={0.13} droop={0.5} fold={0.35} petiole={0.02} variant={1} />
          </group>
        );
      })}
      <Mass p={[0, -0.42, 0.06]} r={0.05} c="#8a5a34" c2="#b07f4c" s={[1, 0.5, 1]} seed={41} amp={0.1} />
    </group>
  );
};
