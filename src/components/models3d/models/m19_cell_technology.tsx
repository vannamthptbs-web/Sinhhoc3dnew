import React, { useMemo, useRef, useLayoutEffect } from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, M, Ball, Damp, Tag, Tube, Bob, organic, kfV3, clamp01, smootherstep } from '../engine';

type V3 = [number, number, number];

const parts: ModelDef['parts'] = [
  { id: 'donor', nameVi: 'Tế bào tuyến vú (cừu A)', nameEn: 'Mammary cell (sheep A)', ipa: '/ˈmæməri sel/', color: '#f472b6', stages: [0], descVi: 'Lấy nhân của tế bào tuyến vú cừu cái A.', descEn: 'The nucleus is taken from a mammary gland cell of ewe A.' },
  { id: 'egg', nameVi: 'Tế bào trứng đã loại nhân (cừu B)', nameEn: 'Enucleated egg (sheep B)', ipa: '/ɪˈnjuːklieɪtɪd eɡ/', color: '#fde68a', stages: [0], descVi: 'Loại bỏ nhân tế bào trứng của cừu cái B rồi chuyển nhân tế bào tuyến vú vào.', descEn: 'The egg of ewe B has its nucleus removed, and the mammary nucleus is inserted.' },
  { id: 'embryo', nameVi: 'Phôi', nameEn: 'Embryo', ipa: '/ˈembriəʊ/', color: '#fb923c', stages: [0], descVi: 'Tế bào trứng chuyển nhân phát triển thành phôi rồi được cấy vào tử cung cừu C.', descEn: 'The egg with the new nucleus develops into an embryo implanted into ewe C.' },
  { id: 'clone', nameVi: 'Cừu nhân bản (Dolly)', nameEn: 'Cloned sheep (Dolly)', ipa: '/kləʊnd ʃiːp/', color: '#e2e8f0', stages: [0], descVi: 'Cừu Dolly (1996) – động vật có vú nhân bản đầu tiên; mặt trắng giống cừu A (cho nhân), không giống cừu B/C mặt đen, vì kiểu gene lấy từ cừu A. Ở Việt Nam đã nhân bản thành công lợn Ỉ.', descEn: 'Dolly (1996), the first cloned mammal, is genetically identical to sheep A.' },
  { id: 'stem', nameVi: 'Tế bào gốc', nameEn: 'Stem cell', ipa: '/stem sel/', color: '#22d3ee', stages: [1], descVi: 'Có thể phân chia và biệt hoá thành nhiều loại tế bào. Tế bào gốc phôi (vạn năng) → mọi loại tế bào; tế bào gốc trưởng thành (đa tiềm năng) → một số loại.', descEn: 'It can divide and differentiate into many cell types: embryonic stem cells into all types, adult ones into some.' },
  { id: 'neuron', nameVi: 'Tế bào thần kinh', nameEn: 'Nerve cell', ipa: '/nɜːv sel/', color: '#a78bfa', stages: [1], descVi: 'Liệu pháp tế bào gốc kì vọng chữa tổn thương tế bào thần kinh, bệnh parkinson.', descEn: 'Stem-cell therapy aims to repair damaged nerve cells, e.g. in Parkinson’s disease.' },
  { id: 'blood', nameVi: 'Tế bào máu', nameEn: 'Blood cells', ipa: '/blʌd selz/', color: '#ef4444', stages: [1], descVi: 'Tế bào gốc tuỷ xương được nuôi cấy rồi truyền lại để tái tạo tế bào máu, chữa ung thư máu.', descEn: 'Bone-marrow stem cells are grown and returned to rebuild blood cells.' },
  { id: 'muscle', nameVi: 'Tế bào cơ tim', nameEn: 'Heart muscle cell', ipa: '/hɑːt ˈmʌsl sel/', color: '#fb7185', stages: [1], descVi: 'Kì vọng chữa cơ tim bị tổn thương do đột quỵ.', descEn: 'Hoped to repair heart muscle damaged by stroke.' },
  { id: 'pancreas', nameVi: 'Tế bào tuyến tuỵ', nameEn: 'Pancreatic cell', ipa: '/ˌpæŋkriˈætɪk sel/', color: '#fbbf24', stages: [1], descVi: 'Liệu pháp tế bào gốc chữa tiểu đường type 1 (hình 19.3).', descEn: 'Stem-cell therapy for type 1 diabetes.' },
  { id: 'explant', nameVi: 'Mẫu mô thực vật', nameEn: 'Plant explant', ipa: '/ˈeksplɑːnt/', color: '#4ade80', stages: [2], descVi: 'Mô tế bào chuyên hoá tách khỏi cây, nuôi cấy vô trùng với chất dinh dưỡng và hormone thực vật.', descEn: 'Specialised tissue taken from a plant and grown in sterile medium with nutrients and hormones.' },
  { id: 'callus', nameVi: 'Mô sẹo (callus)', nameEn: 'Callus', ipa: '/ˈkæləs/', color: '#d9f99d', stages: [2], descVi: 'Tế bào biệt hoá trở về trạng thái chưa phân hoá, tạo khối mô phân sinh.', descEn: 'Specialised cells return to an undifferentiated mass.' },
  { id: 'plantlet', nameVi: 'Cây con', nameEn: 'Plantlet', ipa: '/ˈplɑːntlət/', color: '#16a34a', stages: [2], descVi: 'Tế bào mô sẹo phân chia, hình thành rễ, thân, lá → cây con có kiểu gene giống nhau.', descEn: 'Callus cells form roots, stems and leaves – plantlets with identical genes.' },
  { id: 'medium', nameVi: 'Môi trường dinh dưỡng + hormone', nameEn: 'Culture medium + hormones', ipa: '/ˈkʌltʃə ˈmiːdiəm/', color: '#7dd3fc', stages: [2], descVi: 'Cơ sở khoa học: môi trường dinh dưỡng có bổ sung hormone thực vật thích hợp giúp tế bào tái sinh thành cây.', descEn: 'A nutrient medium with suitable plant hormones lets cells regenerate into plants.' },
];

/**
 * Bài 19 – Công nghệ tế bào (nâng cấp 07/12/2026, học cách trình bày MozaWeb:
 * một cảnh một chủ thể lớn lấp khung, nền trung tính, cắt mở, vật liệu trầm
 * bán trong, nhãn đúng điểm, không icon phẳng): cừu khối mềm lông xù dày
 * (instanced curls), đầu/mặt trắng-đen rõ mắt-mũi-tai, chân có khớp + móng
 * chẻ; tế bào cắt mở thấy nhân/chromatin/hạt bào tương; đĩa petri + lọ cây
 * con thủy tinh có vành, gờ miệng, vệt sáng; lá thật có phiến cong + gân.
 */

function seeded(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

const OrgBall: React.FC<{ p?: V3; r?: number; c: string; o?: number; s?: V3; amp?: number; rough?: number; rot?: V3; freq?: number }> =
  ({ p = [0, 0, 0], r = 0.4, c, o, s, amp = 0.05, rough = 0.85, rot, freq = 3.4 }) => {
    const geo = useMemo(() => organic(new THREE.SphereGeometry(r, 30, 22), amp * r, freq), [r, amp, freq]);
    return (
      <mesh position={p} scale={s} rotation={rot} geometry={geo}>
        <M c={c} o={o} r={rough} side={o !== undefined && o < 0.9 ? THREE.DoubleSide : undefined} />
      </mesh>
    );
  };

interface Clump { p: V3; s: V3; c: string; rot?: V3 }
/** Nhiều cục nhỏ (lông xù, hạt bào tương, nốt mô sẹo) bằng 1 draw call */
const Clumps: React.FC<{ items: Clump[]; rough?: number }> = ({ items, rough = 0.96 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    const mat = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    items.forEach((it, i) => {
      e.set(it.rot?.[0] ?? 0, it.rot?.[1] ?? 0, it.rot?.[2] ?? 0); q.setFromEuler(e);
      mat.compose(new THREE.Vector3(...it.p), q, new THREE.Vector3(...it.s));
      m.setMatrixAt(i, mat); m.setColorAt(i, new THREE.Color(it.c));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [items]);
  return (
    <instancedMesh ref={ref} args={[undefined as never, undefined as never, items.length]} frustumCulled={false}>
      <sphereGeometry args={[1, 11, 8]} />
      <meshStandardMaterial roughness={rough} />
    </instancedMesh>
  );
};

/** Vật thể tiện tròn (lọ, đĩa, chai) từ profile [bán kính, cao] */
const Lathe: React.FC<{ pts: [number, number][]; c: string; o?: number; rough?: number; metal?: number; p?: V3; s?: V3; rot?: V3 }> =
  ({ pts, c, o, rough = 0.6, metal = 0, p, s, rot }) => {
    const geo = useMemo(
      () => new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(Math.max(0.0001, q[0]), q[1])), 56),
      [JSON.stringify(pts)],
    );
    return (
      <mesh position={p} scale={s} rotation={rot} geometry={geo}>
        <M c={c} o={o} r={rough} m={metal} side={o !== undefined && o < 0.95 ? THREE.DoubleSide : undefined} />
      </mesh>
    );
  };

/** Vệt sáng dọc thành thủy tinh – giúp mắt nhận ra chất liệu kính */
const GlassHi: React.FC<{ p: V3; h?: number; lean?: number }> = ({ p, h = 1, lean = 0.06 }) => (
  <Tube pts={[[p[0], p[1] - h / 2, p[2]], [p[0] - lean, p[1], p[2] + 0.02], [p[0] - lean * 0.4, p[1] + h / 2, p[2]]]}
    r={0.022} c="#ffffff" o={0.4} seg={24} />
);

/** Bóng tiếp xúc mềm dưới vật */
const SoftShadow: React.FC<{ p: V3; rx?: number; rz?: number; o?: number }> = ({ p, rx = 1, rz = 0.42, o = 0.15 }) => (
  <mesh position={p} rotation={[-Math.PI / 2, 0, 0]} scale={[rx, rz, 1]} raycast={() => null}>
    <circleGeometry args={[1, 40]} />
    <meshBasicMaterial color="#3a3428" transparent opacity={o} depthWrite={false} />
  </mesh>
);

/** Mũi tên cong mảnh */
const CurvedArrow: React.FC<{ a: V3; b: V3; lift?: number; c?: string }> = ({ a, b, lift = 0.35, c = '#8a7a5c' }) => {
  const mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + lift, (a[2] + b[2]) / 2];
  const quat = useMemo(() => {
    const dir = new THREE.Vector3(b[0] - mid[0], b[1] - mid[1], b[2] - mid[2]).normalize();
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  }, [a.join(), b.join(), lift]);
  return (
    <group>
      <Tube pts={[a, mid, b]} r={0.03} c={c} seg={36} />
      <mesh position={b} quaternion={quat}>
        <coneGeometry args={[0.1, 0.28, 24]} />
        <M c={c} r={0.6} />
      </mesh>
    </group>
  );
};

/** Lá thật: phiến nhọn hai đầu, cong cúp, gân giữa + gân phụ */
const Leaf: React.FC<{ p: V3; s?: number; rot?: V3; c?: string }> = ({ p, s = 1, rot = [0, 0, 0], c = '#4a7d3a' }) => {
  const geo = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0);
    sh.quadraticCurveTo(0.3, 0.19, 0.66, 0);
    sh.quadraticCurveTo(0.3, -0.19, 0, 0);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.016, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 24 });
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      pos.setZ(i, pos.getZ(i) + Math.sin((x / 0.66) * Math.PI) * 0.055 - y * y * 0.9);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <group position={p} scale={s} rotation={rot}>
      <mesh geometry={geo}>
        <M c={c} r={0.82} side={THREE.DoubleSide} />
      </mesh>
      <Tube pts={[[-0.14, 0, -0.01], [0.1, 0, 0.045], [0.36, 0, 0.06], [0.62, 0, 0.015]]} r={0.013} c="#7d9a52" seg={32} />
      {[0.14, 0.28, 0.42].map(x => (
        <group key={x}>
          <Tube pts={[[x, 0, 0.055], [x + 0.1, 0.09, 0.03]]} r={0.006} c="#8fae62" seg={12} />
          <Tube pts={[[x, 0, 0.055], [x + 0.1, -0.09, 0.03]]} r={0.006} c="#8fae62" seg={12} />
        </group>
      ))}
    </group>
  );
};

/** Lông xù dày phủ một ellipsoid (thân cừu) */
function fleece(seed: number, a: number, b: number, cc: number, n: number, palette: string[], yMin = -0.72): Clump[] {
  const rnd = seeded(seed);
  const out: Clump[] = [];
  while (out.length < n) {
    const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, q = Math.sqrt(1 - u * u);
    const y = u * b;
    if (y < yMin * b) continue;
    const r = 0.085 + rnd() * 0.065;
    out.push({
      p: [Math.cos(th) * q * a, y + 0.03, Math.sin(th) * q * cc],
      s: [r * (1.1 + rnd() * 0.5), r * (0.8 + rnd() * 0.4), r * (1 + rnd() * 0.4)],
      c: palette[Math.floor(rnd() * palette.length)],
      rot: [rnd() * 3, rnd() * 3, rnd() * 3],
    });
  }
  return out;
}

/** Cừu khối mềm: thân lông xù dày, cổ bờm, đầu rõ sọ–mõm–mũi–mắt–tai rủ,
 *  chân đùi lông + khớp + ống chân thuôn + móng chẻ, đuôi bông */
const Sheep: React.FC<{ p: V3; s?: number; c?: string; face?: string; leg?: string; flip?: boolean }> =
  ({ p, s = 1, c = '#efe6d2', face = '#2e2a28', leg, flip }) => {
    const legC = leg ?? face;
    const coat = useMemo(() => fleece(1919, 0.74, 0.5, 0.47, 180, [c, c, '#e7dbc2', '#f6efdd', '#ded0b2']), [c]);
    const mane = useMemo(() => fleece(777, 0.3, 0.36, 0.32, 48, [c, '#e7dbc2', '#f6efdd'], -0.9), [c]);
    const cap = useMemo(() => fleece(555, 0.2, 0.14, 0.2, 30, [c, '#f6efdd', '#e7dbc2'], -0.2), [c]);
    const tail = useMemo(() => fleece(31, 0.13, 0.2, 0.13, 18, [c, '#e7dbc2'], -1), [c]);
    const cheeks = useMemo(() => [1, -1].map(sd => fleece(90 + sd, 0.13, 0.17, 0.1, 16, [c, '#e7dbc2'], -1)), [c]);
    const thighs = useMemo(() => [0, 1, 2, 3].map(i => fleece(400 + i, 0.14, 0.2, 0.13, 22, [c, '#e7dbc2', '#ded0b2'], -1)), [c]);
    const dark = face === '#2e2a28';
    return (
      <group position={p} scale={[flip ? -s : s, s, s]}>
        <SoftShadow p={[0.1, -1.1, 0]} rx={1.15} rz={0.4} o={0.16} />
        {/* Thân dưới lớp lông (tông trầm tạo chiều sâu) + lớp lông xù */}
        <OrgBall r={0.52} c="#d9cbae" s={[1.5, 1.02, 0.94]} amp={0.05} rough={0.97} />
        <Clumps items={coat} />
        {/* Đuôi bông rủ */}
        <group position={[-0.82, 0.24, 0]}>
          <Clumps items={tail} />
        </group>
        {/* Cổ bờm lông nối thân–đầu */}
        <group position={[0.62, 0.28, 0]}>
          <OrgBall r={0.3} c="#e2d5b8" s={[1, 1.15, 0.95]} amp={0.06} rough={0.97} />
          <Clumps items={mane} />
        </group>
        {/* Đầu: sọ dài + trán + má */}
        <OrgBall p={[0.94, 0.46, 0]} r={0.3} c={face} s={[1.28, 1.06, 0.84]} amp={0.025} rough={0.62} />
        <OrgBall p={[0.82, 0.3, 0.17]} r={0.17} c={face} s={[1, 0.95, 0.8]} amp={0.03} rough={0.65} />
        <OrgBall p={[0.82, 0.3, -0.17]} r={0.17} c={face} s={[1, 0.95, 0.8]} amp={0.03} rough={0.65} />
        {/* Mõm thuôn + sống mũi */}
        <OrgBall p={[1.24, 0.3, 0]} r={0.165} c={face} s={[1.55, 0.82, 0.74]} amp={0.02} rough={0.6} />
        <Tube pts={[[1.02, 0.5, 0], [1.24, 0.42, 0], [1.42, 0.36, 0]]} r={0.055} c={face} seg={24} />
        {/* Mũi: da mũi + 2 lỗ mũi + miệng + cằm */}
        <OrgBall p={[1.47, 0.31, 0]} r={0.062} c={dark ? '#4a3a38' : '#c08a7d'} s={[0.7, 0.72, 1.25]} amp={0.02} rough={0.5} />
        {[0.038, -0.038].map(z => (
          <Ball key={z} p={[1.5, 0.32, z]} r={0.017} c="#1c1512" s={[0.7, 0.55, 1.15]} seg={12} />
        ))}
        <Tube pts={[[1.46, 0.22, 0], [1.38, 0.16, 0], [1.26, 0.15, 0]]} r={0.013} c={dark ? '#171312' : '#9a7460'} seg={20} />
        <OrgBall p={[1.3, 0.13, 0]} r={0.07} c={face} s={[1.3, 0.65, 0.9]} amp={0.03} rough={0.65} />
        {/* Tai rủ dài hai bên: mặt ngoài màu mặt, mặt trong hồng trầm */}
        {[1, -1].map(sd => (
          <group key={sd} position={[0.76, 0.6, sd * 0.27]} rotation={[sd * 0.85, 0, -0.55]}>
            <OrgBall r={0.17} c={face} s={[0.58, 0.34, 1.65]} amp={0.03} rough={0.68} />
            <OrgBall p={[0.02, -0.03, sd * 0.1]} r={0.11} c={dark ? '#8a6a66' : '#d9a8a0'} s={[0.5, 0.26, 1.3]} amp={0.03} rough={0.7} />
          </group>
        ))}
        {/* Mắt: củng mạc + con ngươi ngang (đặc trưng cừu) + mí + đốm sáng */}
        {[1, -1].map(sd => (
          <group key={sd} position={[1.05, 0.52, sd * 0.215]} rotation={[0, sd * 0.55, 0]}>
            <Ball r={0.058} c="#f4ead8" s={[1.15, 0.82, 0.5]} seg={20} />
            <Ball p={[0.012, 0, 0.032]} r={0.034} c="#241a12" s={[1.7, 0.62, 0.55]} seg={16} />
            <Ball p={[0.03, 0.02, 0.05]} r={0.011} c="#ffffff" seg={10} />
            <mesh position={[0, 0.038, 0.012]} rotation={[0.5, 0, 0]} scale={[1.15, 0.5, 0.6]}>
              <sphereGeometry args={[0.06, 20, 14]} />
              <M c={face} r={0.65} />
            </mesh>
          </group>
        ))}
        {/* Chỏm lông trên đầu + má lông */}
        <group position={[0.8, 0.72, 0]}><Clumps items={cap} /></group>
        {[1, -1].map(sd => (
          <group key={sd} position={[0.68, 0.34, sd * 0.3]}>
            <Clumps items={cheeks[sd > 0 ? 0 : 1]} />
          </group>
        ))}
        {/* Chân: đùi lông, khớp, ống thuôn, cổ chân, móng chẻ hai ngón */}
        {([[-0.46, -0.21, true], [0.44, -0.21, false], [-0.46, 0.21, true], [0.44, 0.21, false]] as [number, number, boolean][]).map(([x, z, hind], i) => {
          const far = z < 0;
          const lc = far ? (dark ? '#211d1c' : '#c9a887') : legC;
          const kneeX = hind ? x + 0.05 : x;
          const footX = hind ? x - 0.02 : x + 0.01;
          return (
            <group key={i}>
              <group position={[x, -0.42, z]}>
                <Clumps items={thighs[i]} />
              </group>
              <OrgBall p={[kneeX, -0.66, z]} r={0.085} c={lc} s={[1, 1.1, 0.9]} amp={0.03} rough={0.65} />
              <Lathe pts={[[0.052, -0.2], [0.062, -0.05], [0.07, 0.12], [0.078, 0.2]]} c={lc} rough={0.65}
                p={[(kneeX + footX) / 2, -0.85, z]} rot={[0, 0, Math.atan2(kneeX - footX, 0.4)]} />
              <Ball p={[footX, -1.03, z]} r={0.058} c={lc} s={[1, 0.85, 0.95]} seg={16} />
              {[0.04, -0.04].map(dz => (
                <OrgBall key={dz} p={[footX + 0.045, -1.08, z + dz]} r={0.052} c="#574a3e" s={[1.45, 0.62, 0.78]} amp={0.02} rough={0.55} />
              ))}
            </group>
          );
        })}
      </group>
    );
  };

/** Đĩa petri thủy tinh: đáy dày, thành, gờ miệng, thạch bán trong có bọt khí,
 *  nắp hé mở phía sau đọng giọt nước */
const Petri: React.FC<{ p: V3; r?: number; agar?: string }> = ({ p, r = 1.18, agar = '#dfe3b4' }) => {
  const bubbles = useMemo(() => {
    const rnd = seeded(2024);
    return Array.from({ length: 36 }, () => {
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * r * 0.82;
      return { p: [Math.cos(a) * rr, 0.045, Math.sin(a) * rr] as V3, s: [0.02 + rnd() * 0.03, 0.014, 0.02 + rnd() * 0.03] as V3, c: '#f2f4dc' };
    });
  }, [r]);
  const drops = useMemo(() => {
    const rnd = seeded(88);
    return Array.from({ length: 30 }, () => {
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * r * 0.8;
      const d = 0.018 + rnd() * 0.026;
      return { p: [Math.cos(a) * rr, -0.05, Math.sin(a) * rr] as V3, s: [d, d * 0.7, d] as V3, c: '#e8f2f4' };
    });
  }, [r]);
  return (
    <group position={p}>
      <SoftShadow p={[0, -0.24, 0.1]} rx={r * 1.05} rz={r * 0.42} o={0.14} />
      <group rotation={[0.42, 0, 0]}>
        <Lathe pts={[[0.01, -0.16], [r * 0.9, -0.16], [r * 0.99, -0.1], [r, 0.1], [r * 1.01, 0.14], [r * 0.97, 0.15], [r * 0.96, -0.06], [r * 0.88, -0.1], [0.01, -0.1]]}
          c="#cfe0e2" o={0.34} rough={0.16} />
        <Lathe pts={[[0.01, -0.08], [r * 0.92, -0.08], [r * 0.94, 0.02], [r * 0.9, 0.05], [0.01, 0.05]]}
          c={agar} o={0.88} rough={0.55} />
        <Clumps items={bubbles} rough={0.4} />
        {/* Nắp hé mở, đọng giọt ngưng tụ */}
        <group position={[-r * 0.35, 0.34, -r * 0.72]} rotation={[-0.85, 0, 0.18]}>
          <Lathe pts={[[0.01, 0.1], [r * 0.95, 0.1], [r * 1.04, 0.04], [r * 1.05, -0.1], [r * 1.0, -0.11], [r * 0.99, 0.02], [r * 0.92, 0.05], [0.01, 0.05]]}
            c="#d8e8ea" o={0.3} rough={0.16} />
          <Clumps items={drops} rough={0.2} />
        </group>
        <GlassHi p={[-r * 0.82, 0.02, r * 0.42]} h={0.24} lean={0.05} />
      </group>
    </group>
  );
};

/** Tế bào cắt mở: màng ruffles, bào tương hạt, nhân + chromatin + nhân con */
const BigCell: React.FC<{ p: V3; r: number; c: string; nc: string; noNucleus?: boolean; granule?: string }> =
  ({ p, r, c, nc, noNucleus, granule = '#c9973f' }) => {
    const grains = useMemo(() => {
      const rnd = seeded(314);
      const out: Clump[] = [];
      while (out.length < 110) {
        const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, q = Math.sqrt(1 - u * u), rr = (0.35 + rnd() * 0.55) * r;
        const pos: V3 = [Math.cos(th) * q * rr, u * rr, Math.sin(th) * q * rr];
        if (!noNucleus && Math.hypot(pos[0] - r * 0.1, pos[1] - r * 0.08, pos[2] - r * 0.22) < r * 0.52) continue;
        const d = r * (0.035 + rnd() * 0.05);
        out.push({ p: pos, s: [d, d * 0.85, d], c: rnd() > 0.4 ? granule : '#e8d9b8' });
      }
      return out;
    }, [r, noNucleus, granule]);
    const ruffles = useMemo(() => {
      const rnd = seeded(271);
      return Array.from({ length: 90 }, () => {
        const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, q = Math.sqrt(1 - u * u);
        const d = r * (0.03 + rnd() * 0.035);
        return { p: [Math.cos(th) * q * r * 0.99, u * r * 0.99, Math.sin(th) * q * r * 0.99] as V3, s: [d, d, d] as V3, c };
      });
    }, [r, c]);
    const chromatin = useMemo(() => {
      const rnd = seeded(161);
      return Array.from({ length: 46 }, () => {
        const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, q = Math.sqrt(1 - u * u);
        const d = r * (0.03 + rnd() * 0.045);
        return {
          p: [r * 0.1 + Math.cos(th) * q * r * 0.4, r * 0.08 + u * r * 0.4, r * 0.22 + Math.sin(th) * q * r * 0.4] as V3,
          s: [d, d, d] as V3, c: '#4a3570',
        };
      });
    }, [r]);
    return (
      <group position={p}>
        <OrgBall r={r} c={c} o={0.42} amp={0.045} rough={0.38} freq={2.6} />
        <OrgBall r={r * 0.9} c="#f0e2cc" o={0.38} amp={0.06} rough={0.7} />
        <Clumps items={grains} rough={0.8} />
        <Clumps items={ruffles} rough={0.6} />
        {!noNucleus && (
          <>
            <OrgBall p={[r * 0.1, r * 0.08, r * 0.22]} r={r * 0.43} c={nc} o={0.92} amp={0.05} rough={0.55} />
            <Clumps items={chromatin} rough={0.7} />
            <OrgBall p={[r * 0.22, r * 0.2, r * 0.5]} r={r * 0.15} c="#3d2a5e" amp={0.05} rough={0.6} />
          </>
        )}
        <Tube pts={[[-r * 0.62, -r * 0.2, r * 0.4], [-r * 0.2, r * 0.25, r * 0.48], [r * 0.3, -r * 0.12, r * 0.46], [r * 0.64, r * 0.2, r * 0.34]]}
          r={r * 0.035} c="#b87a8a" o={0.6} seg={48} />
      </group>
    );
  };

const Scene: ModelDef['Scene'] = ({ t }) => {
  const wClone = 1 - smootherstep(clamp01((t - 0.35) / 0.65));
  const nucU = smootherstep(clamp01((t - 0.05) / 0.45)); // nhân chuyển donor -> phôi
  const nucPos: V3 = [-1.15 + (0.78 + 1.15) * nucU, 1.55 + (0.05 - 1.55) * nucU + Math.sin(nucU * Math.PI) * 0.35, 0.45];
  const wStem = smootherstep(clamp01((t - 0.3) / 0.7)) * (1 - smootherstep(clamp01((t - 1.05) / 0.7)));
  const diffW = (i: number) =>
    smootherstep(clamp01((t - 0.45 - i * 0.08) / 0.55)) * (1 - smootherstep(clamp01((t - 1.05 - i * 0.04) / 0.7)));
  const wExplant = smootherstep(clamp01((t - 1.05) / 0.55));
  const wCallus = smootherstep(clamp01((t - 1.28) / 0.58));
  const wPlant = smootherstep(clamp01((t - 1.65) / 0.35));
  const callusNodules = useMemo(() => {
    const rnd = seeded(60606);
    const out: Clump[] = [];
    while (out.length < 170) {
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd());
      const x = Math.cos(a) * rr * 0.78, z = Math.sin(a) * rr * 0.58;
      const y = 0.08 + (1 - rr * rr) * 0.62 + rnd() * 0.12;
      const d = 0.07 + rnd() * 0.09;
      out.push({
        p: [x, y, z], s: [d * (1 + rnd() * 0.4), d * 0.85, d],
        c: ['#cdd69a', '#bcc987', '#dde3ae', '#a9bd76', '#e6eac0'][Math.floor(rnd() * 5)],
        rot: [rnd() * 3, rnd() * 3, rnd() * 3],
      });
    }
    return out;
  }, []);
  return (
  <group>
    {/* Nhân bản vô tính: A (trắng) + B (đen) → phôi → C (đen) → Dolly (trắng) */}
    <Damp exact s={wClone} to={[-2.2 * (1 - wClone), 0.8 * (1 - wClone), 0]}>
      <Sheep p={[-3.45, 1.72, 0]} s={0.92} face="#e0bd96" leg="#d3ab7e" />
      <Tag show={t < 0.55} p={[-3.45, 3.02, 0]} tone="slate">Cừu A · mặt trắng (cho nhân)</Tag>
      <Sheep p={[-3.45, -1.38, 0]} s={0.92} face="#2e2a28" />
      <Tag show={t < 0.55} p={[-3.45, -0.14, 0]} tone="slate">Cừu B · mặt đen (cho trứng)</Tag>
      <Part id="donor">
        <Bob amp={0.05} speed={1.2}><BigCell p={[-1.15, 1.55, 0]} r={0.54} c="#c97e96" nc="#6d4fa1" /></Bob>
      </Part>
      <Part id="egg">
        <Bob amp={0.05} speed={1.1} phase={2}>
          <group position={[-1.15, -1.45, 0]}>
            {/* Lớp vỏ zona pellucida + bào tương nhiều hạt noãn hoàng */}
            <OrgBall r={0.66} c="#e3c88f" o={0.3} amp={0.03} rough={0.35} />
            <BigCell p={[0, 0, 0]} r={0.58} c="#dfba72" nc="#6d4fa1" noNucleus granule="#c99a4a" />
            <OrgBall p={[0.42, 0.42, 0.3]} r={0.13} c="#e8d3a0" amp={0.05} rough={0.6} />
          </group>
        </Bob>
        {/* Nhân trứng đã loại bỏ, để riêng bên ngoài */}
        <OrgBall p={[-0.38, -0.82, 0.35]} r={0.12} c="#5d548a" amp={0.06} rough={0.6} />
        <Tube pts={[[-0.62, -1.05, 0.3], [-0.5, -0.92, 0.33], [-0.42, -0.86, 0.35]]} r={0.012} c="#8d84b8" seg={16} />
      </Part>
      <CurvedArrow a={[-0.5, 1.32, 0]} b={[0.3, 0.45, 0]} lift={0.28} c="#8a6fb8" />
      <CurvedArrow a={[-0.45, -1.28, 0]} b={[0.3, -0.38, 0]} lift={-0.22} c="#b8934a" />
      {/* Nhân tế bào tuyến vú chuyển vào trứng/phôi theo t */}
      <Damp exact to={nucPos} s={smootherstep(clamp01(t / 0.12)) * (1 - smootherstep(clamp01((t - 0.48) / 0.15)))}>
        <OrgBall r={0.2} c="#6d4fa1" amp={0.06} rough={0.55} />
        <OrgBall p={[0.06, 0.06, 0.13]} r={0.075} c="#453070" amp={0.05} rough={0.6} />
      </Damp>
      <Part id="embryo">
        <Damp exact to={[0.78, 0.05, 0]} s={0.72 + 0.38 * smootherstep(clamp01((t - 0.4) / 0.35))}>
          <OrgBall r={0.6} c="#ecd9b8" o={0.3} amp={0.03} rough={0.32} />
          {([[0, 0.22, 0.08, 0.23], [0.24, -0.1, 0.14, 0.21], [-0.24, -0.1, 0.12, 0.22], [0.02, 0.02, 0.32, 0.2], [-0.08, -0.3, -0.06, 0.19], [0.26, 0.26, -0.1, 0.18], [-0.28, 0.28, -0.08, 0.18], [0.05, -0.05, -0.3, 0.2]] as [number, number, number, number][]).map(([x, y, z, r], i) => (
            <group key={i}>
              <OrgBall p={[x, y, z]} r={r} c={i % 2 ? '#cf8348' : '#da9558'} amp={0.07} rough={0.62} />
              <Ball p={[x + r * 0.25, y + r * 0.3, z + r * 0.72]} r={r * 0.34} c="#a85f30" seg={14} />
            </group>
          ))}
        </Damp>
      </Part>
      <CurvedArrow a={[1.5, 0.02, 0]} b={[2.1, -0.6, 0]} lift={0.18} c="#c47a3e" />
      <Sheep p={[3.15, -1.38, 0]} s={0.92} face="#2e2a28" c="#eae0c8" flip />
      <Tag show={t < 0.55} p={[3.15, -0.14, 0]} tone="slate">Cừu C · mặt đen (mang thai hộ)</Tag>
      <CurvedArrow a={[3.55, -0.3, 0]} b={[3.6, 0.5, 0]} lift={0.02} c="#7d9470" />
      <Part id="clone">
        <Damp exact to={[3.25, 1.62, 0]} s={0.5 + 0.5 * smootherstep(clamp01((t - 0.3) / 0.45))}>
          <Bob amp={0.04} speed={1.3}><Sheep p={[0, 0, 0]} s={0.85} face="#e0bd96" leg="#d3ab7e" flip /></Bob>
        </Damp>
      </Part>
    </Damp>

    {/* Tế bào gốc → 4 loại tế bào lớn, cắt mở chi tiết */}
    <>
      <Damp exact s={wStem}>
        <Part id="stem">
          <Bob amp={0.07} speed={1.2}><BigCell p={[0, 0, 0]} r={1.0} c="#5d8fa8" nc="#2f5f7d" granule="#7db0c4" /></Bob>
        </Part>
      </Damp>
      <Damp exact s={wStem}>
        {([[-2.9, 1.75, 0], [2.9, 1.75, 0], [-2.9, -1.75, 0], [2.9, -1.75, 0]] as V3[]).map((q, i) => (
          <CurvedArrow key={i} a={[q[0] * 0.36, q[1] * 0.36, 0]} b={[q[0] * 0.66, q[1] * 0.66, 0]} lift={q[1] > 0 ? 0.16 : -0.16} c="#6d9ab0" />
        ))}
      </Damp>
      <Damp exact s={diffW(0)}>
      <Part id="neuron">
        <group position={[-3.35, 1.95, 0]}>
          <OrgBall r={0.44} c="#7d6cae" amp={0.07} rough={0.62} />
          <OrgBall p={[0.04, 0.04, 0.3]} r={0.19} c="#4e4278" amp={0.06} rough={0.6} />
          <Ball p={[0.1, 0.1, 0.44]} r={0.07} c="#372c58" seg={14} />
          {/* Sợi nhánh phân cành thuôn dần */}
          {[0.5, 1.35, 2.25, 3.3, 4.25, 5.35].map((a, i) => {
            const d1: V3 = [Math.cos(a) * 0.58, Math.sin(a) * 0.58, 0.1];
            const d2: V3 = [Math.cos(a + 0.4) * 0.92, Math.sin(a + 0.4) * 0.92, 0.02];
            const d3: V3 = [Math.cos(a - 0.45) * 0.88, Math.sin(a - 0.45) * 0.88, 0.06];
            return (
              <group key={i}>
                <Tube pts={[[0, 0, 0.08], d1, d2]} r={0.038} c="#9788c2" seg={32} />
                <Tube pts={[d1, [(d1[0] + d3[0]) / 2, (d1[1] + d3[1]) / 2, 0.1], d3]} r={0.024} c="#a89ad0" seg={28} />
                <Ball p={d2} r={0.045} c="#b3a4d6" seg={12} />
                <Ball p={d3} r={0.038} c="#b3a4d6" seg={12} />
              </group>
            );
          })}
          {/* Sợi trục + bao myelin từng đoạn, eo Ranvier, tận cùng phân nhánh */}
          <Tube pts={[[0.36, -0.16, 0], [0.95, -0.32, 0], [1.6, -0.46, 0]]} r={0.045} c="#7d6cae" seg={40} />
          {[0.62, 0.98, 1.34].map(x => (
            <mesh key={x} position={[x, -0.23 - (x - 0.62) * 0.3, 0]} rotation={[0, 0, Math.PI / 2 - 0.3]}>
              <capsuleGeometry args={[0.125, 0.15, 12, 28]} />
              <M c="#e2d6ba" r={0.72} />
            </mesh>
          ))}
          {[-0.25, 0.05, 0.35].map(dy => (
            <group key={dy}>
              <Tube pts={[[1.6, -0.46, 0], [1.85, -0.46 + dy * 0.7, 0.05], [2.02, -0.46 + dy, 0.08]]} r={0.022} c="#9788c2" seg={24} />
              <Ball p={[2.04, -0.46 + dy, 0.08]} r={0.055} c="#8a7ab8" seg={14} />
            </group>
          ))}
        </group>
      </Part>
      </Damp>
      <Damp exact s={diffW(1)}>
      <Part id="blood">
        <group position={[3.3, 1.95, 0]}>
          {/* Hồng cầu lõm hai mặt (profile tiện) */}
          {([[0, 0.18, 0, 0.4, 0.2], [0.66, -0.3, 0.15, 1.1, 0.6], [-0.58, -0.44, -0.1, -0.5, 0.9], [0.18, 0.68, -0.15, 0.9, 1.3], [-0.62, 0.42, 0.12, 1.5, 0.3]] as [number, number, number, number, number][]).map(([x, y, z, rx, ry], i) => (
            <Lathe key={i} pts={[[0.01, -0.055], [0.16, -0.1], [0.29, -0.075], [0.35, 0], [0.29, 0.075], [0.16, 0.1], [0.01, 0.055]]}
              c={i % 2 ? '#a83232' : '#b83a34'} rough={0.48} p={[x, y, z]} rot={[rx, ry, 0.3]} />
          ))}
          {/* Bạch cầu: màng hạt, nhân chia múi thấy qua bào tương */}
          <group position={[-0.12, -0.88, 0.25]}>
            <OrgBall r={0.27} c="#e6ddca" o={0.75} amp={0.09} rough={0.75} />
            {[[-0.09, 0.05, 0.12], [0.08, -0.04, 0.14], [0.0, 0.12, 0.08]].map((q, i) => (
              <OrgBall key={i} p={q as V3} r={0.1} c="#6d5a96" amp={0.07} rough={0.65} />
            ))}
          </group>
          <Ball p={[0.55, -0.85, 0.3]} r={0.09} c="#d9a8b0" s={[1.2, 0.8, 0.8]} seg={16} />
        </group>
      </Part>
      </Damp>
      <Damp exact s={diffW(2)}>
      <Part id="muscle">
        <group position={[-3.3, -1.95, 0]}>
          {/* Sợi cơ tim phân nhánh, vân ngang, đĩa gian, nhân dài */}
          {[-0.36, 0, 0.36].map((y, i) => (
            <group key={y} position={[0, y, i * 0.07]}>
              <Tube pts={[[-1.0, 0, 0], [-0.35, 0.05, 0.02], [0.35, -0.04, 0], [1.0, 0.02, 0]]} r={0.165} c={i === 1 ? '#b85a6e' : '#a84e62'} seg={48} />
              {[-0.78, -0.58, -0.38, -0.18, 0.02, 0.22, 0.42, 0.62, 0.82].map(x => (
                <mesh key={x} position={[x, 0, 0.02]} rotation={[0, Math.PI / 2, 0]}>
                  <torusGeometry args={[0.155, 0.02, 10, 32]} />
                  <M c="#7d3548" r={0.68} />
                </mesh>
              ))}
              {[-0.48, 0.32].map(x => (
                <mesh key={`d${x}`} position={[x, 0, 0.02]} rotation={[0, Math.PI / 2, 0]}>
                  <torusGeometry args={[0.16, 0.032, 10, 32]} />
                  <M c="#5e2838" r={0.65} />
                </mesh>
              ))}
              <Ball p={[-0.08 + i * 0.18, 0.04, 0.14]} r={0.075} c="#5e2a3a" s={[1.7, 0.65, 0.65]} seg={16} />
            </group>
          ))}
          <Tube pts={[[-0.55, 0.36, 0.1], [-0.3, 0.12, 0.12], [-0.05, 0, 0.1]]} r={0.11} c="#a84e62" seg={28} />
          <Tube pts={[[0.45, -0.36, 0.14], [0.62, -0.14, 0.12], [0.8, 0, 0.08]]} r={0.11} c="#b85a6e" seg={28} />
        </group>
      </Part>
      </Damp>
      <Damp exact s={diffW(3)}>
      <Part id="pancreas">
        <group position={[3.3, -1.95, 0]}>
          {/* Nang tuyến (acini): cụm tế bào quanh lòng nang + ống dẫn phân nhánh */}
          {([[0, 0.25, 0], [0.62, -0.15, 0.1], [-0.6, -0.2, 0.05]] as V3[]).map((ctr, ci) => (
            <group key={ci} position={ctr}>
              {[0, 1, 2, 3, 4, 5, 6, 7].map(k => {
                const a = (k / 8) * Math.PI * 2;
                return (
                  <group key={k}>
                    <OrgBall p={[Math.cos(a) * 0.3, Math.sin(a) * 0.3, (k % 2 ? 0.1 : -0.06)]} r={0.19}
                      c={k % 2 ? '#d9a84a' : '#e3ba62'} amp={0.08} rough={0.68} />
                    <Ball p={[Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0.16]} r={0.06} c="#8a5f24" seg={12} />
                  </group>
                );
              })}
              <Ball r={0.13} c="#f2e3ba" o={0.85} seg={18} />
            </group>
          ))}
          <Tube pts={[[-0.95, -0.72, 0], [-0.45, -0.5, 0.08], [0.1, -0.62, 0.05], [0.7, -0.48, 0], [0.98, -0.66, 0]]} r={0.065} c="#c9973f" seg={56} />
          <Tube pts={[[0, 0.05, 0], [-0.08, -0.3, 0.05], [-0.2, -0.55, 0.06]]} r={0.04} c="#d9b96a" seg={28} />
          <Tube pts={[[0.62, -0.32, 0.1], [0.6, -0.5, 0.06]]} r={0.038} c="#d9b96a" seg={16} />
        </group>
      </Part>
      </Damp>
    </>

    {/* Nuôi cấy mô: đĩa mẫu mô lá → đĩa mô sẹo → lọ cây con thủy tinh */}
    <>
      <Part id="medium">
        <Damp exact to={[-3.15, -1.05, 0]} s={wExplant}><Petri p={[0, 0, 0]} r={1.32} /></Damp>
        <Damp exact to={[0, -1.05, 0]} s={wCallus}><Petri p={[0, 0, 0]} r={1.32} agar="#e6e0b0" /></Damp>
      </Part>
      <Part id="explant">
        <Damp exact to={[-3.15, -0.82, 0]} s={wExplant}>
          {/* Mẩu lá cắt đặt trên thạch: phiến lá, mặt cắt sáng, chồi mô sẹo ở mép cắt */}
          <Leaf p={[-0.62, 0.12, 0.3]} s={1.35} rot={[-1.25, 0.15, 0.5]} />
          <Leaf p={[0.05, 0.16, -0.42]} s={1.1} rot={[-1.35, -0.1, 2.6]} c="#3e7038" />
          <Leaf p={[-0.15, 0.2, 0.62]} s={0.8} rot={[-1.15, 0.3, 1.4]} c="#548a42" />
          {([[-0.3, 0.1, 0.05], [0.42, 0.08, 0.35], [-0.55, 0.06, -0.4], [0.55, 0.06, -0.25]] as V3[]).map((q, i) => (
            <group key={i} position={q}>
              <mesh rotation={[0.42, i * 0.8, 0]}>
                <cylinderGeometry args={[0.17, 0.17, 0.045, 32]} />
                <M c="#4a7d3a" r={0.85} />
              </mesh>
              <mesh position={[0, 0.035, 0]} rotation={[0.42, i * 0.8, 0]}>
                <torusGeometry args={[0.155, 0.018, 8, 32]} />
                <M c="#cdd69a" r={0.9} />
              </mesh>
            </group>
          ))}
        </Damp>
      </Part>
      <Part id="callus">
        <Damp exact to={[0, -0.92, 0]} s={wCallus}>
          <OrgBall p={[0, 0.18, 0]} r={0.72} c="#b9c684" s={[1.15, 0.62, 0.88]} amp={0.1} rough={0.95} />
          <Clumps items={callusNodules} />
          {/* Mầm chồi xanh nhú trên mô sẹo */}
          {([[0.32, 0.82, 0.18], [-0.4, 0.72, 0.05], [0.02, 0.95, -0.15]] as V3[]).map((q, i) => (
            <group key={i} position={q}>
              <OrgBall r={0.09} c="#6d9a4a" s={[0.75, 1.5, 0.75]} amp={0.06} rough={0.85} />
              <Leaf p={[0.02, 0.1, 0]} s={0.42} rot={[-0.7, 0, 0.5 + i * 0.7]} c="#548a42" />
            </group>
          ))}
        </Damp>
      </Part>
      <Part id="plantlet">
        <Damp exact to={[3.2, -1.55, 0]} s={wPlant}>
          <SoftShadow p={[0, -0.06, 0.08]} rx={0.95} rz={0.4} o={0.14} />
          {/* Lọ thủy tinh: đáy dày, thân, vai, cổ ren, miệng loe */}
          <Lathe pts={[[0.01, 0.02], [0.62, 0.02], [0.76, 0.1], [0.8, 0.35], [0.8, 1.15], [0.74, 1.42], [0.58, 1.58], [0.56, 1.82], [0.62, 1.88], [0.62, 1.96], [0.55, 1.96], [0.53, 1.8], [0.68, 1.4], [0.73, 1.1], [0.73, 0.3], [0.66, 0.16], [0.01, 0.14]]}
            c="#c4dde6" o={0.3} rough={0.15} />
          {[1.66, 1.76].map(y => (
            <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.57, 0.022, 10, 52]} />
              <M c="#b8d4de" o={0.65} r={0.2} />
            </mesh>
          ))}
          {/* Môi trường thạch trong lọ */}
          <Lathe pts={[[0.01, 0.14], [0.68, 0.14], [0.72, 0.3], [0.72, 0.58], [0.66, 0.64], [0.01, 0.64]]}
            c="#d8e2b0" o={0.72} rough={0.5} />
          <GlassHi p={[-0.62, 0.95, 0.48]} h={1.15} lean={0.1} />
          <GlassHi p={[0.68, 0.7, 0.38]} h={0.7} lean={-0.05} />
          {/* Rễ trắng phân nhánh 3 cấp trong thạch */}
          {[-0.45, -0.22, 0, 0.24, 0.46].map((a, i) => (
            <group key={i}>
              <Tube pts={[[0, 0.68, 0], [a * 0.6, 0.42, i % 2 ? 0.16 : -0.14], [a, 0.18, i % 2 ? 0.22 : -0.18]]} r={0.024} c="#f6efdd" seg={28} />
              <Tube pts={[[a * 0.6, 0.42, i % 2 ? 0.16 : -0.14], [a * 0.95 + 0.14, 0.26, 0.06]]} r={0.014} c="#efe4cc" seg={18} />
              <Tube pts={[[a * 0.6, 0.42, i % 2 ? 0.16 : -0.14], [a * 0.9 - 0.15, 0.28, -0.05]]} r={0.014} c="#efe4cc" seg={18} />
              <Tube pts={[[a, 0.18, i % 2 ? 0.22 : -0.18], [a + 0.1, 0.1, 0.1]]} r={0.009} c="#fbf7ee" seg={12} />
            </group>
          ))}
          {/* Thân có đốt + lá thật + ngọn chồi */}
          <Tube pts={[[0, 0.62, 0], [0.03, 1.5, 0], [-0.02, 2.35, 0], [0, 2.78, 0]]} r={0.042} c="#3e7038" seg={40} />
          {[1.15, 1.62, 2.08, 2.45].map(y => (
            <Ball key={y} p={[0.01, y, 0]} r={0.058} c="#548a42" s={[1, 0.72, 1]} seg={16} />
          ))}
          <Leaf p={[0.05, 1.3, 0]} s={1.25} rot={[-0.55, -0.2, 0.35]} />
          <Leaf p={[-0.04, 1.72, 0.06]} s={1.3} rot={[-0.6, 0.25, 2.75]} c="#548a42" />
          <Leaf p={[0.04, 2.12, -0.05]} s={1.1} rot={[-0.65, -0.3, 0.65]} c="#3e7038" />
          <Leaf p={[-0.03, 2.48, 0]} s={0.92} rot={[-0.7, 0.15, 2.5]} c="#5d9648" />
          <Leaf p={[0.02, 2.72, 0.04]} s={0.66} rot={[-0.9, 0, 1.15]} c="#6da854" />
          <OrgBall p={[0, 2.9, 0]} r={0.085} c="#7db45e" s={[0.72, 1.45, 0.72]} amp={0.06} rough={0.85} />
        </Damp>
      </Part>
      <Damp exact s={wCallus}><CurvedArrow a={[-1.62, -0.3, 0]} b={[-0.98, -0.3, 0]} lift={0.22} c="#6d9a5e" /></Damp>
      <Damp exact s={wPlant}><CurvedArrow a={[1.08, -0.3, 0]} b={[1.95, -0.3, 0]} lift={0.22} c="#6d9a5e" /></Damp>
      <Tag show={t > 1.35} p={[-3.15, 0.62, 0]} tone="emerald">1 · Mẫu mô lá</Tag>
      <Tag show={t > 1.6} p={[0, 0.85, 0]} tone="slate">2 · Mô sẹo (callus)</Tag>
      <Tag show={t > 1.82} p={[3.2, 2.2, 0]} tone="emerald">3 · Cây con trong lọ</Tag>
    </>

    <Label id="donor" p={[-1.15, 2.5, 0]} anchor={[-1.15, 2.08, 0.2]} onlySelected />
    <Label id="egg" p={[-1.15, -2.5, 0]} anchor={[-1.15, -2.05, 0.2]} onlySelected />
    <Label id="embryo" p={[0.78, 1.2, 0]} anchor={[0.78, 0.62, 0.2]} onlySelected />
    <Label id="clone" p={kfV3(t, [[3.25, 3.05, 0], [1.8, 3.2, 0]])} anchor={kfV3(t, [[3.0, 2.4, 0.2], [1.7, 2.6, 0.2]])} />
    <Label id="stem" p={kfV3(t, [[0, 1.0, 0], [0, 1.5, 0], [0, 1.0, 0]])} anchor={kfV3(t, [[0, 0.6, 0.2], [0, 1.0, 0.2], [0, 0.6, 0.2]])} />
    <Label id="neuron" p={kfV3(t, [[-2.2, 2.2, 0], [-3.35, 3.2, 0], [-2.4, 2.3, 0]])} anchor={kfV3(t, [[-2.0, 1.7, 0.2], [-3.35, 2.45, 0.2], [-2.2, 1.8, 0.2]])} />
    <Label id="blood" p={kfV3(t, [[2.2, 2.2, 0], [3.3, 3.2, 0], [2.4, 2.3, 0]])} anchor={kfV3(t, [[2.0, 1.7, 0.2], [3.3, 2.5, 0.2], [2.2, 1.8, 0.2]])} />
    <Label id="muscle" p={kfV3(t, [[-2.2, -2.2, 0], [-3.3, -3.1, 0], [-2.4, -2.3, 0]])} anchor={kfV3(t, [[-2.0, -1.7, 0.2], [-3.3, -2.45, 0.2], [-2.2, -1.8, 0.2]])} />
    <Label id="pancreas" p={kfV3(t, [[2.2, -2.2, 0], [3.3, -3.1, 0], [2.4, -2.3, 0]])} anchor={kfV3(t, [[2.0, -1.7, 0.2], [3.3, -2.5, 0.2], [2.2, -1.8, 0.2]])} />
    <Label id="explant" p={[-3.15, -2.4, 0]} anchor={[-3.2, -1.15, 0.3]} onlySelected />
    <Label id="callus" p={[0, -2.4, 0]} anchor={[0, -1.2, 0.3]} onlySelected />
    <Label id="plantlet" p={[3.2, -2.4, 0]} anchor={[3.2, -1.35, 0.3]} onlySelected />
    <Label id="medium" p={[-1.55, -2.4, 0]} anchor={[-1.9, -1.25, 0.3]} onlySelected />
  </group>
  );
};


const def: ModelDef = {
  id: 'm19_cell_technology',
  titleVi: 'Công nghệ tế bào động vật và thực vật',
  titleEn: 'Animal and plant cell technology',
  source: 'SGK Sinh học 10 KNTT – Bài 19, tr. 110–114',
  parts,
  stages: [
    { titleVi: 'Nhân bản vô tính vật nuôi', titleEn: 'Animal cloning', descVi: 'Chuyển nhân tế bào tuyến vú cừu A vào trứng đã loại nhân của cừu B → phôi → cấy vào tử cung cừu C → cừu Dolly (1996).', descEn: 'A mammary nucleus from sheep A is put into an enucleated egg from sheep B; the embryo grows in sheep C → Dolly.' },
    { titleVi: 'Tế bào gốc và liệu pháp tế bào gốc', titleEn: 'Stem cells and stem-cell therapy', descVi: 'Nuôi cấy tế bào gốc trong môi trường thích hợp để phân chia rồi biệt hoá thành các loại tế bào khác nhau, thay thế tế bào bệnh.', descEn: 'Stem cells are grown to divide and differentiate into different cell types to replace diseased cells.' },
    { titleVi: 'Nuôi cấy mô tế bào thực vật', titleEn: 'Plant tissue culture', descVi: 'Mẫu mô → mô sẹo (callus) → rễ, thân, lá → cây con có kiểu gene giống nhau; nhân nhanh giống quý, cây sạch bệnh.', descEn: 'Explant → callus → roots, shoots and leaves → genetically identical plantlets.' },
  ],
  Scene,
  camera: [0, 0.55, 10.6],
  timeline: true,
  sceneCuts: [0, 1], // chuyển cảnh sạch, không morph: nhân bản vật nuôi / tế bào gốc / nuôi cấy mô thực vật là các ứng dụng khác nhau
  theme: 'daylight',
  autoRotate: false,
  stageInterval: 5000,
};
export default def;
