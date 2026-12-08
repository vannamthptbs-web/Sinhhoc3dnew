import React, { useMemo, useRef, useLayoutEffect } from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, M, Ball, Rod, Flow, Bob, Spin, Tube, Damp, Tag, organic, clamp01, smootherstep } from '../engine';

type V3 = [number, number, number];

/**
 * Bài 22 – Ứng dụng vi sinh vật (nâng cấp 07/12/2026, học cách trình bày
 * MozaWeb: một cảnh một chủ thể lớn lấp khung, nền trung tính, vật liệu trầm
 * bán trong, nhãn đúng điểm, không icon phẳng): tĩnh vật lên men vật thật
 * (chai/hũ tiện tròn thủy tinh thấy vệt sáng, bánh mì vỏ nứt ruột xốp, chum
 * sành, đĩa mốc xù), nước tương (nấm mốc Aspergillus oryzae) TÁCH RIÊNG
 * nước mắm (lên men cá + muối).
 */

const parts: ModelDef['parts'] = [
  { id: 'fermenter', nameVi: 'Bình lên men (công nghệ lên men)', nameEn: 'Fermenter', ipa: '/fəˈmentə/', color: '#0ea5e9', stages: [1], descVi: 'Công nghệ lên men và công nghệ thu hồi sản phẩm là then chốt của công nghệ vi sinh vật: nuôi vi sinh vật trong bình lên men để thu sinh khối, kháng sinh, vaccine, enzyme…', descEn: 'Fermentation and product-recovery technologies are key: microbes are grown in fermenters to make antibiotics, vaccines and enzymes.' },
  { id: 'yeast', nameVi: 'Nấm men – bánh mì, bia', nameEn: 'Yeast – bread, beer, wine', ipa: '/jiːst/', color: '#c98a3d', stages: [0], descVi: 'Saccharomyces cerevisiae lên men ethanol: tinh bột → glucose → ethanol + CO₂ (CO₂ làm bột nở, tạo lỗ xốp trong bánh mì).', descEn: 'Saccharomyces cerevisiae carries out ethanol fermentation: glucose → ethanol + CO₂ (the CO₂ makes dough rise).' },
  { id: 'lactic', nameVi: 'VK lactic – sữa chua', nameEn: 'Lactic acid bacteria – yogurt', ipa: '/ˈlæktɪk ˈæsɪd bækˈtɪəriə/', color: '#e8e2d0', stages: [0], descVi: 'Vi khuẩn lactic (Lactobacillus) lên men glucose thành lactic acid → sữa chua, pho mát, dưa chua.', descEn: 'Lactic acid bacteria (Lactobacillus) turn glucose into lactic acid → yogurt, cheese and pickles.' },
  { id: 'soy', nameVi: 'Nấm mốc tương – nước tương', nameEn: 'Koji mould – soy sauce', ipa: '/ˈkəʊdʒi məʊld/', color: '#6b4423', stages: [0], descVi: 'Nấm mốc tương Aspergillus oryzae tiết enzyme phân giải ngoại bào, dùng sản xuất nước tương, xì dầu từ đậu nành.', descEn: 'The koji mould Aspergillus oryzae secretes enzymes that digest soybeans to make soy sauce.' },
  { id: 'fishsauce', nameVi: 'Lên men cá – nước mắm', nameEn: 'Fish fermentation – fish sauce', ipa: '/fɪʃ sɔːs/', color: '#a8641e', stages: [0], descVi: 'Nước mắm là sản phẩm lên men cá với muối nhờ enzyme phân giải protein trong ruột cá và vi khuẩn ưa mặn – không phải do nấm mốc.', descEn: 'Fish sauce comes from fermenting fish with salt, driven by protein-digesting enzymes in the fish gut and salt-loving bacteria – not mould.' },
  { id: 'medicine', nameVi: 'Y dược: kháng sinh, vaccine', nameEn: 'Medicine: antibiotics, vaccines, insulin', ipa: '/ˈmedsn/', color: '#c23b54', stages: [1], descVi: 'Sản xuất kháng sinh, vaccine, amino acid, hormone, probiotics; insulin, interferon từ vi khuẩn, nấm men tái tổ hợp; chẩn đoán bằng PCR.', descEn: 'Antibiotics, vaccines, hormones and probiotics; insulin and interferon from recombinant microbes.' },
  { id: 'farming', nameVi: 'Nông nghiệp vi sinh', nameEn: 'Farming: biofertilisers, biopesticides', ipa: '/ˌbaɪəʊˈfɜːtəlaɪzəz/', color: '#5d8f3e', stages: [1], descVi: 'Vi sinh vật cố định N₂, chuyển lân khó tiêu thành dễ tiêu, phân giải mùn → phân bón vi sinh; ức chế sâu bệnh → thuốc trừ sâu vi sinh.', descEn: 'Microbes fix nitrogen, release phosphorus and humus nutrients, and control pests.' },
  { id: 'biogas', nameVi: 'Hầm biogas', nameEn: 'Biogas digester', ipa: '/ˈbaɪəʊɡæs/', color: '#8fae4a', stages: [1], descVi: 'Chất thải chăn nuôi được archaea sinh methane phân giải trong bể kín tạo khí biogas làm chất đốt.', descEn: 'Methane-producing archaea break down manure in a closed tank to make biogas fuel.' },
  { id: 'wastewater', nameVi: 'Xử lí nước thải, tràn dầu', nameEn: 'Wastewater & oil-spill treatment', ipa: '/ˈweɪstwɔːtə ˈtriːtmənt/', color: '#2e7d9e', stages: [1], descVi: 'Bể hiếu khí, thiếu khí, kị khí với hệ vi sinh vật riêng chuyển chất thải thành CH₄, CO₂; vi khuẩn Alcanivorax borkumensis "ăn" dầu.', descEn: 'Aerobic and anaerobic tanks convert waste into CH₄ and CO₂; Alcanivorax borkumensis breaks down oil.' },
];

function seeded(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

const OrgBall: React.FC<{ p?: V3; r?: number; c: string; o?: number; s?: V3; amp?: number; rough?: number; rot?: V3 }> =
  ({ p = [0, 0, 0], r = 0.4, c, o, s, amp = 0.035, rough = 0.8, rot }) => {
    const geo = useMemo(() => organic(new THREE.SphereGeometry(r, 30, 22), amp * r, 2.5), [r, amp]);
    return (
      <mesh position={p} scale={s} rotation={rot} geometry={geo}>
        <M c={c} o={o} r={rough} side={o !== undefined && o < 0.9 ? THREE.DoubleSide : undefined} />
      </mesh>
    );
  };

interface Clump { p: V3; s: V3; c: string; rot?: V3 }
/** Nhiều cục nhỏ (hạt đậu, khuẩn lạc mốc, muối, bọt) bằng 1 draw call */
const Clumps: React.FC<{ items: Clump[]; rough?: number }> = ({ items, rough = 0.92 }) => {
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
      <sphereGeometry args={[1, 12, 9]} />
      <meshStandardMaterial roughness={rough} />
    </instancedMesh>
  );
};

/** Vật thể tiện tròn (chai, hũ, chum, đĩa) từ profile [bán kính, cao] */
const Lathe: React.FC<{ pts: [number, number][]; c: string; o?: number; rough?: number; metal?: number; p?: V3; s?: V3; rot?: V3 }> =
  ({ pts, c, o, rough = 0.65, metal = 0, p, s, rot }) => {
    const geo = useMemo(
      () => new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(Math.max(0.0001, q[0]), q[1])), 60),
      [JSON.stringify(pts)],
    );
    return (
      <mesh position={p} scale={s} rotation={rot} geometry={geo}>
        <M c={c} o={o} r={rough} m={metal} side={o !== undefined && o < 0.95 ? THREE.DoubleSide : undefined} />
      </mesh>
    );
  };

/** Vệt sáng dọc thành thủy tinh */
const GlassHi: React.FC<{ p: V3; h?: number; lean?: number; r?: number }> = ({ p, h = 1, lean = 0.05, r = 0.024 }) => (
  <Tube pts={[[p[0], p[1] - h / 2, p[2]], [p[0] - lean, p[1], p[2] + 0.02], [p[0] - lean * 0.4, p[1] + h / 2, p[2]]]}
    r={r} c="#ffffff" o={0.42} seg={24} />
);

/** Bóng tiếp xúc mềm trên mặt bàn */
const SoftShadow: React.FC<{ p: V3; rx?: number; rz?: number; o?: number }> = ({ p, rx = 0.8, rz = 0.34, o = 0.18 }) => (
  <mesh position={p} rotation={[-Math.PI / 2, 0, 0]} scale={[rx, rz, 1]} raycast={() => null}>
    <circleGeometry args={[1, 40]} />
    <meshBasicMaterial color="#2e2118" transparent opacity={o} depthWrite={false} />
  </mesh>
);

/** Lá thật: phiến nhọn, cong cúp, gân giữa */
const Leaf: React.FC<{ p: V3; s?: number; rot?: V3; c?: string }> = ({ p, s = 1, rot = [0, 0, 0], c = '#557d33' }) => {
  const geo = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0);
    sh.quadraticCurveTo(0.3, 0.2, 0.68, 0);
    sh.quadraticCurveTo(0.3, -0.2, 0, 0);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.016, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 24 });
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      pos.setZ(i, pos.getZ(i) + Math.sin((x / 0.68) * Math.PI) * 0.06 - y * y * 0.9);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <group position={p} scale={s} rotation={rot}>
      <mesh geometry={geo}>
        <M c={c} r={0.85} side={THREE.DoubleSide} />
      </mesh>
      <Tube pts={[[-0.16, 0, -0.01], [0.12, 0, 0.05], [0.4, 0, 0.065], [0.64, 0, 0.015]]} r={0.014} c="#7d9a52" seg={32} />
    </group>
  );
};

/** Chai thủy tinh tiện tròn: đáy lõm, vai cong, cổ, gờ miệng, chất lỏng có
 *  mặt thoáng, nhãn giấy mặt trước có viền + huy hiệu, nắp thiếc, vệt sáng */
const Bottle: React.FC<{ p?: V3; liquid: string; glass?: string; cap?: string; label?: string; stripe?: string; h?: number; fill?: number }> =
  ({ p = [0, 0, 0], liquid, glass = '#cfdcd2', cap = '#7d2a26', label = '#efe3c2', stripe = '#8a5a2e', h = 1, fill = 0.16 }) => (
    <group position={p} scale={h}>
      <Lathe pts={[[0.01, -0.6], [0.13, -0.6], [0.185, -0.56], [0.195, -0.3], [0.195, fill], [0.17, fill + 0.015], [0.01, fill + 0.02]]}
        c={liquid} o={0.97} rough={0.32} />
      <Lathe pts={[[0.01, -0.62], [0.15, -0.63], [0.2, -0.58], [0.21, -0.34], [0.21, -0.02], [0.185, 0.1], [0.115, 0.2], [0.078, 0.27], [0.072, 0.42], [0.088, 0.44], [0.088, 0.5], [0.07, 0.5], [0.066, 0.42], [0.1, 0.2], [0.16, 0.08], [0.185, -0.05], [0.185, -0.5], [0.14, -0.56], [0.01, -0.56]]}
        c={glass} o={0.34} rough={0.14} />
      {/* Nhãn giấy chỉ mặt trước */}
      <mesh position={[0, -0.34, 0]}>
        <cylinderGeometry args={[0.216, 0.216, 0.36, 40, 1, true, -0.95, 1.9]} />
        <M c={label} r={0.92} side={THREE.DoubleSide} />
      </mesh>
      {[-0.185, -0.495].map(y => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[0.219, 0.219, 0.045, 40, 1, true, -0.95, 1.9]} />
          <M c={stripe} r={0.9} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <Ball p={[0, -0.3, 0.215]} r={0.075} c={stripe} s={[1, 1.25, 0.22]} seg={24} />
      <Ball p={[0, -0.3, 0.228]} r={0.045} c={label} s={[1, 1.25, 0.22]} seg={20} />
      {/* Nắp thiếc có gờ */}
      <Lathe pts={[[0.01, 0.56], [0.082, 0.56], [0.09, 0.52], [0.09, 0.44], [0.082, 0.42]]} c={cap} rough={0.42} metal={0.35} />
      <GlassHi p={[-0.16, -0.22, 0.13]} h={0.72} lean={0.035} r={0.02} />
      <GlassHi p={[0.055, 0.33, 0.045]} h={0.2} lean={0.012} r={0.012} />
    </group>
  );

/** Hũ thủy tinh tiện tròn: đáy dày, thành, ren miệng, vệt sáng */
const Jar: React.FC<{ p?: V3; content: React.ReactNode; r?: number; h?: number }> =
  ({ p = [0, 0, 0], content, r = 0.34, h = 0.62 }) => (
    <group position={p}>
      {content}
      <Lathe pts={[[0.01, -h / 2], [r * 0.82, -h / 2], [r * 0.98, -h / 2 + 0.09], [r, -h * 0.18], [r, h * 0.34], [r * 0.96, h / 2 - 0.05], [r * 1.0, h / 2], [r * 0.92, h / 2], [r * 0.9, h * 0.3], [r * 0.9, -h * 0.2], [r * 0.88, -h / 2 + 0.14], [r * 0.72, -h / 2 + 0.1], [0.01, -h / 2 + 0.1]]}
        c="#c8dcd6" o={0.3} rough={0.14} />
      {[h / 2 - 0.09, h / 2 - 0.17].map(y => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[r * 0.99, 0.02, 10, 56]} />
          <M c="#bfd4cc" o={0.6} r={0.2} />
        </mesh>
      ))}
      <GlassHi p={[-r * 0.8, 0, r * 0.55]} h={h * 0.72} lean={0.05} />
      <GlassHi p={[r * 0.86, -h * 0.12, r * 0.42]} h={h * 0.45} lean={-0.03} r={0.016} />
    </group>
  );

/** Con cá thật hơn: thân thuôn, vây đuôi quạt, vây lưng/bụng, mang cong,
 *  đường bên, mắt, vảy sáng lốm đốm */
const Fish: React.FC<{ p?: V3; rot?: V3; s?: number }> = ({ p = [0, 0, 0], rot = [0, 0, 0], s = 1 }) => {
  const finGeo = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0);
    sh.quadraticCurveTo(-0.22, 0.2, -0.3, 0.24);
    sh.quadraticCurveTo(-0.2, 0.02, -0.3, -0.24);
    sh.quadraticCurveTo(-0.22, -0.2, 0, 0);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 1, curveSegments: 20 });
    g.translate(0, 0, -0.009);
    return g;
  }, []);
  const scales = useMemo(() => {
    const rnd = seeded(4242);
    return Array.from({ length: 42 }, () => {
      const x = -0.26 + rnd() * 0.52;
      const y = (rnd() - 0.5) * 0.16 * (1 - Math.abs(x) * 1.4);
      const d = 0.028 + rnd() * 0.02;
      return { p: [x, y, 0.062 - Math.abs(y) * 0.25] as V3, s: [d, d * 0.8, d * 0.35] as V3, c: rnd() > 0.5 ? '#a8b4ba' : '#7d8d96' };
    });
  }, []);
  return (
    <group position={p} rotation={rot} scale={s}>
      <OrgBall r={0.17} c="#8d9aa3" s={[2.25, 0.68, 0.42]} amp={0.03} rough={0.42} />
      <OrgBall p={[0.05, -0.045, 0]} r={0.15} c="#c3ccd0" s={[2.0, 0.55, 0.4]} amp={0.03} rough={0.5} />
      <mesh position={[-0.36, 0, 0]} geometry={finGeo}>
        <M c="#6e7d87" r={0.65} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[-0.02, 0.1, 0]} rotation={[0, 0, 0.35]} scale={[0.75, 0.55, 1]} geometry={finGeo}>
        <M c="#75858f" r={0.65} side={THREE.DoubleSide} />
      </mesh>
      {[1, -1].map(sd => (
        <mesh key={sd} position={[0.14, -0.07, sd * 0.055]} rotation={[sd * 0.7, 0, 2.5]} scale={[0.45, 0.4, 1]} geometry={finGeo}>
          <M c="#7d8d96" r={0.65} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <Tube pts={[[0.2, 0.09, 0.055], [0.14, 0, 0.07], [0.2, -0.09, 0.055]]} r={0.012} c="#5e6d76" seg={24} />
      <Tube pts={[[0.16, 0.01, 0.07], [-0.05, 0.015, 0.072], [-0.3, 0, 0.045]]} r={0.008} c="#67767f" seg={28} />
      <Clumps items={scales} rough={0.38} />
      {[1, -1].map(sd => (
        <group key={sd}>
          <Ball p={[0.27, 0.04, sd * 0.052]} r={0.032} c="#e8e2d0" seg={16} />
          <Ball p={[0.285, 0.04, sd * 0.066]} r={0.02} c="#14181c" seg={14} />
        </group>
      ))}
      <Tube pts={[[0.37, -0.03, 0], [0.33, -0.055, 0], [0.28, -0.06, 0]]} r={0.009} c="#4e5a62" seg={16} />
    </group>
  );
};

/** Ổ bánh mì: vỏ nâu trầm nứt, vết xẻ nở, phủ bột, lát cắt ruột xốp cạnh bên */
const Bread: React.FC = () => {
  const pores = useMemo(() => {
    const rnd = seeded(99);
    const out: Clump[] = [];
    while (out.length < 44) {
      const x = (rnd() - 0.5) * 0.52, y = (rnd() - 0.5) * 0.4;
      if ((x / 0.3) ** 2 + (y / 0.24) ** 2 > 1) continue;
      const d = 0.02 + rnd() * 0.032;
      out.push({ p: [x, y, 0.145], s: [d, d * 0.8, d * 0.4], c: rnd() > 0.45 ? '#d9bd85' : '#c9a86a' });
    }
    return out;
  }, []);
  const flour = useMemo(() => {
    const rnd = seeded(77);
    return Array.from({ length: 26 }, () => {
      const x = (rnd() - 0.5) * 0.95, z = (rnd() - 0.5) * 0.42;
      const d = 0.05 + rnd() * 0.08;
      return { p: [x, 0.36 - Math.abs(x) * 0.14 - Math.abs(z) * 0.2, z] as V3, s: [d, d * 0.22, d * 0.8] as V3, c: '#f0e4c8' };
    });
  }, []);
  return (
    <group rotation={[0, -0.32, 0]}>
      <OrgBall r={0.44} c="#9a5f28" s={[1.72, 0.98, 1.08]} amp={0.045} rough={0.94} />
      <OrgBall p={[0, 0.14, 0]} r={0.44} c="#b5762f" s={[1.58, 0.68, 0.96]} amp={0.05} rough={0.95} />
      <OrgBall p={[0, -0.3, 0]} r={0.42} c="#7d4a20" s={[1.62, 0.5, 1.0]} amp={0.04} rough={0.95} />
      {/* Vết xẻ nở trên vỏ */}
      {[-0.36, -0.02, 0.32].map((x, i) => (
        <group key={i} position={[x, 0.4 - Math.abs(x) * 0.12, 0.04]} rotation={[0.2, 0, 0.55]}>
          <OrgBall r={0.13} c="#8a5222" s={[1.85, 0.3, 0.75]} amp={0.04} rough={0.95} />
          <OrgBall p={[0, 0.025, 0]} r={0.115} c="#ecd3a0" s={[1.8, 0.3, 0.68]} amp={0.05} rough={0.97} />
        </group>
      ))}
      <Clumps items={flour} rough={0.98} />
      {/* Lát cắt tựa vào ổ: ruột xốp + vành vỏ */}
      <group position={[0.72, -0.08, 0.34]} rotation={[-0.12, 0.55, 0.08]}>
        <OrgBall r={0.36} c="#9a5f28" s={[0.92, 0.95, 0.3]} amp={0.04} rough={0.94} />
        <OrgBall p={[0, 0, 0.045]} r={0.325} c="#f0dfba" s={[0.92, 0.95, 0.3]} amp={0.05} rough={0.97} />
        <Clumps items={pores} rough={0.97} />
      </group>
    </group>
  );
};

/** Chùm nho: quả phủ phấn, cuống phân nhánh, lá nho */
const Grapes: React.FC<{ p?: V3 }> = ({ p = [0, 0, 0] }) => {
  const berries = useMemo(() => {
    const rnd = seeded(808);
    const out: Clump[] = [];
    for (let row = 0; row < 6; row++) {
      const n = 6 - Math.floor(row / 1.6);
      for (let i = 0; i < n; i++) {
        const r = 0.165 + rnd() * 0.045;
        out.push({
          p: [(i - (n - 1) / 2) * 0.31 + (rnd() - 0.5) * 0.09, -row * 0.27, (rnd() - 0.5) * 0.36 + (row % 2) * 0.06],
          s: [r, r * (0.92 + rnd() * 0.18), r],
          c: ['#4e2a42', '#5e3350', '#6b3d5a', '#59304e'][Math.floor(rnd() * 4)],
        });
      }
    }
    return out;
  }, []);
  return (
    <group position={p}>
      <Tube pts={[[0.18, 0.82, 0], [0.08, 0.45, 0], [0, 0.12, 0]]} r={0.042} c="#6e5a33" seg={28} />
      {[[-0.5, -0.15], [0.45, -0.3], [-0.3, -0.62], [0.32, -0.78], [0, -1.05]].map(([x, y], i) => (
        <Tube key={i} pts={[[0, 0.1, 0], [x * 0.55, y * 0.55, 0.04], [x, y, 0.05]]} r={0.02} c="#7d6a3d" seg={24} />
      ))}
      <Leaf p={[0.12, 0.68, -0.05]} s={1.25} rot={[-0.5, 0.2, -0.55]} c="#4d7030" />
      <Clumps items={berries} rough={0.42} />
    </group>
  );
};

/** Đĩa petri mốc tương Aspergillus: khuẩn lạc xù xanh xám, viền sợi trắng,
 *  nắp hé phía sau */
const PetriMould: React.FC<{ p?: V3 }> = ({ p = [0, 0, 0] }) => {
  const colonies = useMemo(() => {
    const rnd = seeded(606);
    const out: Clump[] = [];
    for (let k = 0; k < 20; k++) {
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 0.6;
      const cx = Math.cos(a) * rr, cz = Math.sin(a) * rr * 0.85, cr = 0.1 + rnd() * 0.12;
      for (let i = 0; i < 16; i++) {
        const aa = rnd() * Math.PI * 2, r2 = Math.sqrt(rnd()) * cr;
        const d = 0.028 + rnd() * 0.04;
        out.push({
          p: [cx + Math.cos(aa) * r2, 0.1 + (1 - r2 / cr) * 0.055, cz + Math.sin(aa) * r2],
          s: [d, d * 0.75, d],
          c: r2 > cr * 0.78 ? '#e2e6d2' : ['#5f7350', '#4e6344', '#71855e', '#667a54'][Math.floor(rnd() * 4)],
        });
      }
    }
    return out;
  }, []);
  return (
    <group position={p} rotation={[0.34, 0, 0]}>
      <Lathe pts={[[0.01, -0.13], [0.8, -0.13], [0.9, -0.07], [0.92, 0.09], [0.93, 0.13], [0.89, 0.13], [0.88, -0.04], [0.78, -0.08], [0.01, -0.08]]}
        c="#cfe0da" o={0.34} rough={0.16} />
      <Lathe pts={[[0.01, -0.07], [0.84, -0.07], [0.86, 0.03], [0.8, 0.06], [0.01, 0.06]]}
        c="#d9c491" o={0.94} rough={0.7} />
      <Clumps items={colonies} rough={0.98} />
      <group position={[-0.4, 0.3, -0.66]} rotation={[-0.8, 0, 0.2]}>
        <Lathe pts={[[0.01, 0.09], [0.88, 0.09], [0.96, 0.03], [0.97, -0.09], [0.92, -0.1], [0.91, 0.01], [0.85, 0.04], [0.01, 0.04]]}
          c="#d8e8e2" o={0.3} rough={0.16} />
      </group>
      <GlassHi p={[-0.76, 0.02, 0.42]} h={0.2} lean={0.04} r={0.018} />
    </group>
  );
};

/** Đĩa nông đựng đậu nành: hạt bầu có rốn hạt */
const SoyDish: React.FC<{ p?: V3 }> = ({ p = [0, 0, 0] }) => {
  const beans = useMemo(() => {
    const rnd = seeded(1212);
    const out: Clump[] = [];
    while (out.length < 120) {
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd());
      const x = Math.cos(a) * rr * 0.78, z = Math.sin(a) * rr * 0.5;
      const y = 0.1 + (1 - rr * rr) * 0.2 + rnd() * 0.07;
      out.push({
        p: [x, y, z], s: [0.105, 0.088, 0.092],
        c: ['#d9bd85', '#cdb078', '#e2c892', '#c2a468'][Math.floor(rnd() * 4)],
        rot: [rnd() * 3, rnd() * 3, rnd() * 3],
      });
    }
    return out;
  }, []);
  return (
    <group position={p}>
      <Lathe pts={[[0.01, -0.1], [0.55, -0.1], [0.92, 0.02], [1.02, 0.14], [1.04, 0.2], [0.98, 0.2], [0.9, 0.08], [0.5, -0.02], [0.01, -0.02]]}
        c="#e6ddca" rough={0.55} s={[1, 1, 0.72]} />
      <mesh position={[0, 0.17, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.72, 1]}>
        <torusGeometry args={[1.0, 0.028, 12, 64]} />
        <M c="#7d9aa8" r={0.55} />
      </mesh>
      <Clumps items={beans} rough={0.78} />
    </group>
  );
};

const Scene: ModelDef['Scene'] = ({ t }) => {
  /* Timeline 2 mốc: tĩnh vật lên men co + trượt ra lệch pha (nước tương trượt
     sang trái, nước mắm sang phải - giữ tách riêng suốt chuyển đoạn), ứng
     dụng khác trồi lên hiện dần từng nhóm lệch pha. */
  const ss = (a: number, b: number) => smootherstep(clamp01((t - a) / (b - a)));
  const foodW = (i: number) => 1 - ss(0.02 * i, 0.62 + 0.02 * i);
  const foodTo = (i: number, q: V3, dx: number, dy: number): V3 => {
    const w = foodW(i);
    return [q[0] * (1 - w) + dx * (1 - w), q[1] * (1 - w) + dy * (1 - w), q[2] * (1 - w)];
  };
  const appW = (i: number) => ss(0.28 + 0.06 * i, 0.76 + 0.06 * i);
  const appTo = (i: number, q: V3): V3 => {
    const w = appW(i);
    return [q[0] * (1 - w), q[1] * (1 - w) - 1.1 * (1 - w), q[2] * (1 - w)];
  };
  // Nhãn lên men trượt ra sớm, nhãn ứng dụng trồi muộn -> tránh chồng nhãn giữa mốc
  const labOut = (a: V3, b: V3): V3 => { const u = ss(0, 0.55); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; };
  const labIn = (a: V3, b: V3): V3 => { const u = ss(0.35, 0.9); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; };
  const salt = useMemo(() => {
    const rnd = seeded(303);
    return Array.from({ length: 46 }, () => {
      const a = rnd() * Math.PI * 2, rr = 0.3 + rnd() * 0.26;
      const d = 0.035 + rnd() * 0.045;
      return { p: [Math.cos(a) * rr, 1.16 + rnd() * 0.05, Math.sin(a) * rr] as V3, s: [d, d * 0.7, d] as V3, c: rnd() > 0.4 ? '#f7f2e4' : '#e8e0cc' };
    });
  }, []);
  return (
    <group>
      {/* Mặt bàn gỗ trầm: thớt tròn dày, vân vòng, gờ cạnh */}
      <group position={[0, -2.52, -0.55]}>
        <Lathe pts={[[0.01, -0.3], [4.9, -0.3], [5.45, -0.16], [5.55, 0.05], [5.35, 0.18], [4.9, 0.22], [0.01, 0.22]]}
          c="#8a5f3a" rough={0.88} s={[1, 1, 0.6]} />
        {[1.6, 2.7, 3.8, 4.8].map(r => (
          <mesh key={r} position={[0, 0.225, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.6, 1]}>
            <torusGeometry args={[r, 0.022, 8, 80]} />
            <M c="#75502e" r={0.92} />
          </mesh>
        ))}
        {[-3.4, -1.7, 0, 1.7, 3.4].map(x => (
          <Tube key={x} pts={[[x, 0.225, -2.6 + Math.abs(x) * 0.32], [x + 0.15, 0.225, 0], [x, 0.225, 2.6 - Math.abs(x) * 0.32]]} r={0.02} c="#6e4a2a" seg={32} />
        ))}
      </group>

      {/* ===== Bước 1: thực phẩm lên men LỚN như ảnh thật ===== */}
        {/* Hũ sữa chua + thìa kim loại có sữa đọng */}
        <Damp exact s={foodW(0)} to={foodTo(0, [-4.35, -1.32, 0.1], -1.3, -0.5)}>
        <group position={[-4.35, -1.32, 0.1]}>
          <SoftShadow p={[0, -0.96, 0.05]} rx={1.05} rz={0.4} />
          <Part id="lactic">
            <Jar p={[0, 0, 0]} r={0.92} h={1.9} content={
              <>
                <Lathe pts={[[0.01, -0.82], [0.72, -0.82], [0.82, -0.6], [0.83, 0.45], [0.78, 0.58], [0.01, 0.6]]}
                  c="#f3ecd9" rough={0.82} />
                <OrgBall p={[0, 0.62, 0]} r={0.8} c="#faf3e2" s={[1, 0.32, 1]} amp={0.05} rough={0.85} />
                <Tube pts={[[-0.45, 0.82, 0.25], [-0.1, 0.9, 0.38], [0.3, 0.84, 0.3], [0.48, 0.76, 0.05]]} r={0.07} c="#fffaf0" seg={40} />
                <OrgBall p={[0.32, 0.78, 0.2]} r={0.4} c="#fffdf6" s={[1, 0.42, 1]} amp={0.06} rough={0.85} />
                <OrgBall p={[-0.4, 0.74, -0.12]} r={0.34} c="#efe6d0" s={[1, 0.4, 1]} amp={0.06} rough={0.85} />
              </>
            } />
            <group position={[0.46, 1.42, 0.18]} rotation={[0.12, 0, -0.44]}>
              <mesh scale={[0.62, 1, 0.3]}>
                <capsuleGeometry args={[0.07, 1.15, 12, 24]} />
                <M c="#aeb8bc" r={0.28} m={0.85} />
              </mesh>
              <mesh position={[0, -0.78, 0]} scale={[0.78, 1.3, 0.3]}>
                <sphereGeometry args={[0.18, 36, 26]} />
                <M c="#c3ccce" r={0.22} m={0.88} />
              </mesh>
              <OrgBall p={[0, -0.82, 0.05]} r={0.13} c="#fffaf0" s={[0.85, 1.25, 0.55]} amp={0.06} rough={0.85} />
            </group>
          </Part>
        </group>
        </Damp>
        {/* Hũ dưa muối: nước muối, dưa chuột gai, cà rốt, tỏi, ớt, thì là */}
        <Damp exact s={foodW(1)} to={foodTo(1, [-2.45, -1.5, 0.9], -0.9, -1.1)}>
        <group position={[-2.45, -1.5, 0.9]}>
          <SoftShadow p={[0, -0.86, 0.05]} rx={0.95} rz={0.38} />
          <Part id="lactic">
            <Jar p={[0, 0, 0]} r={0.84} h={1.72} content={
              <>
                <Lathe pts={[[0.01, -0.74], [0.68, -0.74], [0.75, -0.5], [0.75, 0.5], [0.7, 0.58], [0.01, 0.58]]}
                  c="#a8b45e" o={0.42} rough={0.35} />
                {([[-0.32, -0.02, 0.24, 0.28], [0.3, -0.28, 0.12, -0.22], [0.02, 0.3, -0.18, 0.95], [-0.16, -0.52, 0.32, 0.62], [0.44, 0.32, 0.3, 0.45]] as [number, number, number, number][]).map(([x, y, z, rz], i) => (
                  <group key={i} position={[x, y, z]} rotation={[0.28, i * 0.7, rz]}>
                    <OrgBall r={0.175} c={i % 2 ? '#4e7030' : '#5d7d33'} s={[0.95, 2.6, 0.95]} amp={0.05} rough={0.72} />
                    {Array.from({ length: 12 }).map((_, k) => (
                      <Ball key={k} p={[Math.cos(k * 2.4) * 0.155, -0.42 + k * 0.078, Math.sin(k * 2.4) * 0.155]} r={0.03} c="#7d9a4a" seg={10} />
                    ))}
                    <Ball p={[0, 0.47, 0]} r={0.07} c="#8fae62" s={[1, 0.55, 1]} seg={14} />
                  </group>
                ))}
                {([[-0.44, 0.44, 0.36], [0.46, 0.16, 0.34], [0.08, -0.64, 0.42]] as V3[]).map((q, i) => (
                  <group key={i} position={q} rotation={[Math.PI / 2.4, 0, i * 0.8]}>
                    <mesh>
                      <cylinderGeometry args={[0.2, 0.2, 0.13, 32]} />
                      <M c="#c96a24" r={0.82} />
                    </mesh>
                    <mesh position={[0, 0.07, 0]}>
                      <cylinderGeometry args={[0.09, 0.09, 0.02, 24]} />
                      <M c="#e09a52" r={0.85} />
                    </mesh>
                  </group>
                ))}
                {([[0.4, 0.58, 0.3], [-0.46, -0.36, 0.4]] as V3[]).map((q, i) => (
                  <group key={i} position={q}>
                    {[0, 1, 2, 3].map(k => (
                      <OrgBall key={k} p={[Math.cos(k * 1.7) * 0.07, 0, Math.sin(k * 1.7) * 0.07]} r={0.085} c="#efe4cc" s={[0.8, 1.3, 0.8]} amp={0.05} rough={0.85} />
                    ))}
                  </group>
                ))}
                <Tube pts={[[-0.5, 0.62, 0.3], [-0.28, 0.78, 0.38], [0.02, 0.72, 0.34]]} r={0.045} c="#a83226" seg={28} />
                <Tube pts={[[0.02, 0.72, 0.34], [0.12, 0.84, 0.3]]} r={0.025} c="#4e7030" seg={12} />
                {[0.4, 0.9, 1.4].map(a => (
                  <Tube key={a} pts={[[0.15, 0.55, 0.25], [0.15 + Math.cos(a) * 0.3, 0.78, 0.3], [0.15 + Math.cos(a) * 0.45, 0.88, 0.26]]} r={0.012} c="#6d8f45" seg={24} />
                ))}
              </>
            } />
          </Part>
        </group>
        </Damp>
        {/* Ổ bánh mì lớn phía sau */}
        <Damp exact s={foodW(2)} to={foodTo(2, [-1.8, -1.28, -0.9], -0.8, 1.0)}>
        <group position={[-1.8, -1.28, -0.9]} scale={1.95}>
          <SoftShadow p={[0, -0.66, 0.05]} rx={0.95} rz={0.42} o={0.2} />
          <Part id="yeast"><Bread /></Part>
        </group>
        </Damp>
        {/* Chai rượu vang thủy tinh xanh + chùm nho */}
        <Damp exact s={foodW(5)} to={foodTo(5, [4.95, -0.58, -0.6], 1.2, 0.5)}>
        <group position={[4.95, -0.58, -0.6]}>
          <SoftShadow p={[0, -1.76, 0.05]} rx={0.62} rz={0.3} />
          <Part id="yeast">
            <Bottle liquid="#38141f" glass="#46512a" cap="#5e3226" label="#e9d9ae" stripe="#6e3a2a" h={2.8} fill={0.1} />
          </Part>
        </group>
        </Damp>
        <Damp exact s={foodW(4)} to={foodTo(4, [4.2, -0.95, 0.8], 1.1, -0.8)}>
        <group position={[4.2, -0.95, 0.8]} scale={0.92}>
          <SoftShadow p={[0, -1.62, 0.05]} rx={0.85} rz={0.36} o={0.2} />
          <Part id="yeast"><Grapes /></Part>
        </group>
        </Damp>
        {/* Chai nước tương + đĩa đậu nành + đĩa mốc tương: trượt sang TRÁI */}
        <Damp exact s={foodW(2)} to={foodTo(2, [0.15, -0.82, -0.2], -1.5, -0.9)}>
        <group position={[0.15, -0.82, -0.2]}>
          <SoftShadow p={[0, -1.52, 0.05]} rx={0.58} rz={0.28} />
          <Part id="soy">
            <Bottle liquid="#241106" glass="#8a6a4a" cap="#8a2420" label="#efe3c2" stripe="#8a2420" h={2.4} fill={0.12} />
          </Part>
        </group>
        </Damp>
        <Part id="soy">
          <Damp exact s={foodW(3)} to={foodTo(3, [-0.55, -2.18, 0.95], -0.6, -1.2)}>
          <group position={[-0.55, -2.18, 0.95]}>
            <SoftShadow p={[0, -0.14, 0.05]} rx={1.05} rz={0.42} o={0.16} />
            <SoyDish />
          </group>
          </Damp>
          <Damp exact s={foodW(3)} to={foodTo(3, [1.35, -2.14, 1.0], -0.6, -1.2)}>
          <group position={[1.35, -2.14, 1.0]}>
            <SoftShadow p={[0, -0.3, 0.08]} rx={0.95} rz={0.4} o={0.16} />
            <PetriMould />
          </group>
          </Damp>
        </Part>
        {/* Nước mắm: chum sành ủ cá muối + chai hổ phách + cá trên đĩa,
            TÁCH RIÊNG mốc tương, trượt sang PHẢI */}
        <Damp exact s={foodW(3)} to={foodTo(3, [2.5, -1.32, -0.55], 1.0, -1.0)}>
        <group position={[2.5, -1.32, -0.55]}>
          <SoftShadow p={[0, -1.04, 0.05]} rx={0.95} rz={0.4} />
          <Part id="fishsauce">
            <Lathe pts={[[0.01, -0.98], [0.52, -0.98], [0.78, -0.78], [0.9, -0.35], [0.92, 0.1], [0.82, 0.52], [0.6, 0.78], [0.52, 0.95], [0.56, 1.08], [0.62, 1.12], [0.6, 1.2], [0.5, 1.2], [0.46, 1.05], [0.52, 0.82]]}
              c="#7a4a26" rough={0.88} />
            {[[-0.55, 0.86], [-0.1, 0.93], [0.38, 0.88]].map(([y, r], i) => (
              <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[r, 0.028, 10, 56]} />
                <M c="#65401f" r={0.9} />
              </mesh>
            ))}
            <Lathe pts={[[0.01, 1.06], [0.44, 1.06], [0.5, 1.14], [0.42, 1.2], [0.01, 1.2]]} c="#e8e0cc" rough={0.95} />
            <Clumps items={salt} rough={0.95} />
            <Fish p={[0.02, 1.34, 0.1]} rot={[0, 0.35, 0.12]} s={1.65} />
            <Fish p={[-0.12, 1.24, -0.18]} rot={[0, -0.5, -0.08]} s={1.3} />
          </Part>
        </group>
        </Damp>
        <Damp exact s={foodW(4)} to={foodTo(4, [3.85, -0.78, 0.1], 1.4, 0.2)}>
        <group position={[3.85, -0.78, 0.1]}>
          <SoftShadow p={[0, -1.56, 0.05]} rx={0.6} rz={0.3} />
          <Part id="fishsauce">
            <Bottle liquid="#7d420e" glass="#c9a86a" cap="#b5762f" label="#f7ecd2" stripe="#a8641e" h={2.5} fill={0.14} />
          </Part>
        </group>
        </Damp>
        <Damp exact s={foodW(4)} to={foodTo(4, [3.1, -2.22, 1.05], 1.2, -1.0)}>
        <group position={[3.1, -2.22, 1.05]}>
          <SoftShadow p={[0, -0.12, 0.05]} rx={0.85} rz={0.36} o={0.16} />
          <Part id="fishsauce">
            <Lathe pts={[[0.01, -0.09], [0.42, -0.09], [0.72, 0.0], [0.82, 0.1], [0.84, 0.15], [0.78, 0.15], [0.66, 0.05], [0.4, -0.02], [0.01, -0.02]]}
              c="#dfe6e2" rough={0.5} s={[1, 1, 0.68]} />
            <Fish p={[0, 0.16, 0.02]} rot={[0, 0.25, 0.05]} s={1.7} />
            <Leaf p={[-0.45, 0.1, 0.22]} s={0.75} rot={[-1.2, 0, 0.4]} c="#4d7030" />
          </Part>
        </group>
        </Damp>
        <Tag show={t < 0.45} p={[3.3, -3.35, 0.6]} tone="rose">Nước mắm: cá + muối, KHÔNG phải nấm mốc</Tag>

      {/* ===== Bước 2: ứng dụng khác, vật LỚN, hiện dần lệch pha ===== */}
        <Damp exact s={appW(0)} to={appTo(0, [-3.55, -0.25, -0.4])}>
        <group position={[-3.55, -0.25, -0.4]} scale={1.5}>
          <Part id="fermenter">
            {/* Bình lên men thép: thân, nắp vòm, đáy, chân, ống, van tay quay */}
            <Lathe pts={[[0.01, -1.28], [0.55, -1.28], [0.88, -1.05], [0.96, -0.7], [0.96, 0.85], [0.88, 1.18], [0.55, 1.38], [0.18, 1.46], [0.16, 1.62], [0.2, 1.66]]}
              c="#a8b8bc" o={0.5} rough={0.32} metal={0.55} />
            <Lathe pts={[[0.01, -1.12], [0.62, -1.12], [0.86, -0.85], [0.88, -0.2], [0.88, 0.35], [0.8, 0.45], [0.01, 0.45]]}
              c="#b5762f" o={0.62} rough={0.55} />
            {[-0.72, 0.05, 0.8].map(y => (
              <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.97, 0.035, 12, 64]} />
                <M c="#8fa5ad" r={0.35} m={0.6} />
              </mesh>
            ))}
            {[[-0.62, -0.45], [0.62, -0.45], [-0.62, 0.45], [0.62, 0.45]].map(([x, z], i) => (
              <Lathe key={i} pts={[[0.07, -0.28], [0.055, 0.05], [0.07, 0.28]]} c="#7d8a90" rough={0.45} metal={0.5} p={[x, -1.45, z]} />
            ))}
            <Spin speed={2.2} position={[0, 0.1, 0]}>
              <Rod a={[0, -0.95, 0]} b={[0, 1.5, 0]} r={0.04} c="#d7e2e6" />
              {[-0.55, 0.3].map(y => (
                <mesh key={y} position={[0, y, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.32]}>
                  <capsuleGeometry args={[0.11, 1.15, 10, 22]} />
                  <M c="#d7e2e6" r={0.35} m={0.55} />
                </mesh>
              ))}
            </Spin>
            {Array.from({ length: 30 }).map((_, i) => (
              <Bob key={i} amp={0.07} speed={1 + (i % 5) * 0.35} phase={i}>
                <Ball p={[Math.cos(i * 1.7) * 0.64, -0.95 + (i % 10) * 0.15, Math.sin(i * 1.7) * 0.64]} r={0.06} c={i % 2 ? '#f3e3bb' : '#e8e2d0'} o={0.9} seg={14} />
              </Bob>
            ))}
            <Tube pts={[[0.95, 0.75, 0.15], [1.3, 0.85, 0.2], [1.42, 0.45, 0.2]]} r={0.055} c="#8fa5ad" seg={32} />
            <group position={[1.42, 0.32, 0.2]} rotation={[Math.PI / 2.6, 0, 0]}>
              <mesh>
                <torusGeometry args={[0.17, 0.032, 12, 40]} />
                <M c="#a83226" r={0.55} />
              </mesh>
              {[0, 1.05, 2.1].map(a => (
                <Rod key={a} a={[Math.cos(a) * -0.16, Math.sin(a) * -0.16, 0]} b={[Math.cos(a) * 0.16, Math.sin(a) * 0.16, 0]} r={0.02} c="#a83226" />
              ))}
            </group>
            <Tube pts={[[-0.96, -0.55, 0.2], [-1.22, -0.75, 0.25], [-1.22, -1.25, 0.25]]} r={0.05} c="#8fa5ad" seg={32} />
            <Flow path={[[0.4, -1.0, 0.3], [0.45, 0.1, 0.35], [0.4, 1.2, 0.3], [0.5, 2.0, 0.3]]} n={6} c="#eaf6fa" r={0.055} speed={0.35} />
          </Part>
        </group>
        </Damp>
        <Damp exact s={appW(1)} to={appTo(1, [0.75, 1.5, 0])}>
        <group position={[0.75, 1.5, 0]} scale={1.85}>
          <Part id="medicine">
            <group rotation={[0, 0, 0.7]} position={[-0.48, 0.12, 0]}>
              <mesh position={[0, 0.17, 0]}>
                <capsuleGeometry args={[0.165, 0.22, 14, 32]} />
                <M c="#a83246" r={0.32} />
              </mesh>
              <mesh position={[0, -0.17, 0]}>
                <capsuleGeometry args={[0.16, 0.22, 14, 32]} />
                <M c="#efe3c2" r={0.38} />
              </mesh>
              <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.163, 0.014, 8, 36]} />
                <M c="#d9c9a0" r={0.5} />
              </mesh>
            </group>
            <group position={[0.22, -0.05, 0]}>
              <Lathe pts={[[0.01, -0.3], [0.16, -0.3], [0.2, -0.24], [0.2, 0.16], [0.16, 0.26], [0.15, 0.34], [0.18, 0.36], [0.18, 0.44], [0.01, 0.44]]}
                c="#cfe4ea" o={0.4} rough={0.16} />
              <Lathe pts={[[0.01, -0.26], [0.16, -0.26], [0.18, -0.18], [0.18, 0.02], [0.01, 0.04]]} c="#6db3c9" o={0.85} rough={0.35} />
              <Lathe pts={[[0.01, 0.46], [0.17, 0.46], [0.19, 0.42], [0.19, 0.34]]} c="#7d8a90" rough={0.4} metal={0.6} />
              <mesh position={[0, -0.08, 0]}>
                <cylinderGeometry args={[0.206, 0.206, 0.24, 40, 1, true, -1.0, 2.0]} />
                <M c="#f3ead2" r={0.92} side={THREE.DoubleSide} />
              </mesh>
              <GlassHi p={[-0.15, 0.02, 0.12]} h={0.42} lean={0.025} r={0.014} />
            </group>
            <group position={[0.8, 0.05, 0.1]} rotation={[0, 0, -0.55]}>
              <Lathe pts={[[0.01, -0.34], [0.055, -0.34], [0.07, -0.28], [0.07, 0.3], [0.1, 0.34], [0.1, 0.38], [0.03, 0.38]]}
                c="#e6eef2" o={0.5} rough={0.18} />
              <Lathe pts={[[0.01, -0.3], [0.055, -0.3], [0.058, 0.02], [0.01, 0.04]]} c="#6db3c9" o={0.85} rough={0.35} />
              <Rod a={[0, 0.38, 0]} b={[0, 0.62, 0]} r={0.02} c="#8d9aa3" />
              <mesh position={[0, 0.66, 0]} scale={[1, 0.4, 1]}>
                <cylinderGeometry args={[0.11, 0.11, 0.06, 28]} />
                <M c="#b8c8ce" r={0.45} />
              </mesh>
              <Rod a={[0, -0.34, 0]} b={[0, -0.68, 0]} r={0.007} c="#aeb8bc" />
              {[-0.15, 0, 0.15].map(y => (
                <mesh key={y} position={[0, y, 0.068]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.006, 0.006, 0.07, 8]} />
                  <M c="#5e6d76" r={0.6} />
                </mesh>
              ))}
            </group>
          </Part>
        </group>
        </Damp>
        <Damp exact s={appW(2)} to={appTo(2, [4.05, 1.35, 0])}>
        <group position={[4.05, 1.35, 0]} scale={1.85}>
          <Part id="farming">
            <group position={[-0.52, -0.14, 0]}>
              <Lathe pts={[[0.01, -0.52], [0.3, -0.52], [0.4, -0.34], [0.42, 0.05], [0.36, 0.34], [0.24, 0.48], [0.26, 0.58], [0.18, 0.62], [0.01, 0.6]]}
                c="#7a8f4a" rough={0.96} s={[1, 1, 0.78]} />
              <mesh position={[0, 0.44, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.78, 1]}>
                <torusGeometry args={[0.27, 0.035, 10, 40]} />
                <M c="#5d7038" r={0.95} />
              </mesh>
              <mesh position={[0, -0.02, 0.3]} scale={[1, 1.25, 0.22]}>
                <sphereGeometry args={[0.21, 36, 26]} />
                <M c="#e9e2c8" r={0.95} />
              </mesh>
              <Leaf p={[-0.09, -0.1, 0.36]} s={0.5} rot={[-0.4, 0, 0.9]} c="#5d8f3e" />
              {[-0.3, -0.12, 0.06, 0.24].map(y => (
                <Tube key={y} pts={[[-0.38, y, 0.22], [0, y + 0.03, 0.33], [0.38, y, 0.22]]} r={0.012} c="#667a3e" seg={28} />
              ))}
            </group>
            <group position={[0.55, -0.38, 0]}>
              <Tube pts={[[0, 0, 0], [0.03, 0.45, 0], [0, 0.88, 0]]} r={0.035} c="#4d7d33" seg={32} />
              <Leaf p={[0.02, 0.55, 0]} s={1.05} rot={[-0.55, 0.1, 0.4]} c="#5d9645" />
              <Leaf p={[0.02, 0.72, 0.05]} s={1.0} rot={[-0.6, -0.15, 2.7]} c="#6aa84f" />
              <Leaf p={[0.0, 0.9, -0.03]} s={0.8} rot={[-0.8, 0, 1.2]} c="#548a42" />
              {([[0.14, -0.14, 0.06], [-0.12, -0.2, 0.1], [0.02, -0.3, 0.02], [0.2, -0.28, -0.05]] as V3[]).map((q, i) => (
                <group key={i}>
                  <Tube pts={[[0, 0, 0], [q[0] * 0.6, q[1] * 0.6, q[2]], q]} r={0.018} c="#c9b48a" seg={20} />
                  <OrgBall p={q} r={0.06} c="#d9a8b6" s={[1, 1.25, 1]} amp={0.06} rough={0.8} />
                </group>
              ))}
            </group>
          </Part>
        </group>
        </Damp>
        <Damp exact s={appW(3)} to={appTo(3, [0.75, -1.95, 0])}>
        <group position={[0.75, -1.95, 0]} scale={1.85}>
          <Part id="biogas">
            <Lathe pts={[[0.01, 0.34], [0.3, 0.3], [0.55, 0.14], [0.64, -0.12], [0.64, -0.34], [0.58, -0.38], [0.01, -0.38]]}
              c="#7d9a42" rough={0.9} />
            {[0.12, -0.14].map(y => (
              <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.63 - Math.abs(y) * 0.35, 0.022, 10, 52]} />
                <M c="#637a34" r={0.9} />
              </mesh>
            ))}
            <Lathe pts={[[0.01, -0.52], [0.6, -0.52], [0.68, -0.44], [0.68, -0.32], [0.01, -0.32]]} c="#6e7d4a" rough={0.92} />
            <Tube pts={[[-0.85, -0.3, 0.1], [-0.6, -0.05, 0.08], [-0.42, 0.18, 0.05]]} r={0.05} c="#7d8a90" seg={32} />
            <Tube pts={[[0, 0.34, 0], [0.14, 0.62, 0], [0.52, 0.7, 0]]} r={0.045} c="#7d8a90" seg={40} />
            <Lathe pts={[[0.01, 0.62], [0.09, 0.62], [0.11, 0.7], [0.07, 0.78]]} c="#5e6d76" rough={0.5} metal={0.5} p={[0.62, 0, 0]} />
            <group position={[0.62, 0.86, 0]}>
              <Bob amp={0.05} speed={3.2}>
                <OrgBall r={0.14} c="#4a94c4" o={0.88} s={[0.72, 1.55, 0.72]} amp={0.05} rough={0.3} />
                <OrgBall p={[0, -0.05, 0.03]} r={0.1} c="#bfe3f5" o={0.92} s={[0.5, 1.0, 0.5]} amp={0.05} rough={0.3} />
              </Bob>
            </group>
            {Array.from({ length: 7 }).map((_, i) => (
              <Bob key={i} amp={0.07} speed={1.6 + i * 0.3} phase={i}>
                <Ball p={[-0.45 + i * 0.15, 0.02 + (i % 3) * 0.12, 0.42]} r={0.045} c="#dcebc0" o={0.8} seg={14} />
              </Bob>
            ))}
          </Part>
        </group>
        </Damp>
        <Damp exact s={appW(4)} to={appTo(4, [4.05, -2.0, 0])}>
        <group position={[4.05, -2.0, 0]} scale={1.7}>
          <Part id="wastewater">
            <Lathe pts={[[0.01, -0.55], [0.68, -0.55], [0.8, -0.42], [0.82, 0.05], [0.86, 0.14], [0.86, 0.22], [0.78, 0.22], [0.74, 0.05], [0.72, -0.3], [0.01, -0.3]]}
              c="#5d7d8a" rough={0.75} />
            <Lathe pts={[[0.01, -0.28], [0.7, -0.28], [0.73, 0.02], [0.68, 0.1], [0.01, 0.1]]} c="#2e7d9e" o={0.88} rough={0.3} />
            <OrgBall p={[0.28, 0.12, 0.16]} r={0.3} c="#33291c" o={0.94} s={[1.55, 0.2, 0.95]} amp={0.06} rough={0.22} />
            <OrgBall p={[-0.3, 0.11, -0.2]} r={0.2} c="#453520" o={0.9} s={[1.4, 0.18, 0.9]} amp={0.06} rough={0.25} />
            {Array.from({ length: 14 }).map((_, i) => (
              <Bob key={i} amp={0.06} speed={2 + i * 0.35} phase={i}>
                <Ball p={[-0.55 + (i % 5) * 0.24, 0.16 + Math.floor(i / 5) * 0.1, -0.25 + (i % 3) * 0.2]} r={0.045} c="#eaf6fa" o={0.85} seg={14} />
              </Bob>
            ))}
            <Tube pts={[[-0.9, 0.6, 0], [-0.5, 0.45, 0], [-0.2, 0.14, 0]]} r={0.045} c="#7d8a90" seg={32} />
            <Flow path={[[-0.85, 0.57, 0], [-0.5, 0.42, 0], [-0.22, 0.16, 0]]} n={3} c="#9fd4e8" r={0.04} speed={0.5} />
          </Part>
        </group>
        </Damp>

      {/* Nhãn bám vật theo t: nhãn lên men trượt ra, nhãn ứng dụng trồi lên */}
      <Label id="lactic" p={labOut([-4.5, 1.05, 0.2], [-5.7, 0.9, 0.2])} anchor={labOut([-4.4, -0.35, 0.5], [-5.6, -0.9, 0.5])} />
      <Label id="yeast" p={labOut([-2.75, 1.15, 0], [-4.0, 2.6, 0])} anchor={labOut([-2.1, -0.15, 0.2], [-3.1, 1.2, 0.2])} />
      <Label id="soy" p={labOut([0.35, 1.65, 0], [-1.7, 0.9, 0])} anchor={labOut([0.2, 0.55, 0.3], [-1.4, -0.4, 0.3])} />
      <Label id="fishsauce" p={labOut([3.95, 1.85, 0], [5.3, 2.5, 0])} anchor={labOut([3.9, 0.55, 0.3], [5.2, 0.4, 0.3])} />
      <Label id="fermenter" p={labIn([-3.55, 1.85, 0], [-3.55, 2.95, 0])} anchor={labIn([-3.55, 0.85, 0.2], [-3.55, 1.95, 0.2])} />
      <Label id="medicine" p={labIn([0.75, 2.05, 0], [0.75, 3.15, 0])} anchor={labIn([0.75, 1.35, 0.2], [0.75, 2.45, 0.2])} />
      <Label id="farming" p={labIn([4.05, 2.05, 0], [4.05, 3.15, 0])} anchor={labIn([4.05, 1.25, 0.2], [4.05, 2.35, 0.2])} />
      <Label id="biogas" p={labIn([0.75, -1.45, 0], [0.75, -0.35, 0])} anchor={labIn([0.95, -2.05, 0.3], [0.95, -0.95, 0.3])} />
      <Label id="wastewater" p={labIn([4.05, -1.45, 0], [4.05, -0.35, 0])} anchor={labIn([4.05, -2.45, 0.3], [4.05, -1.35, 0.3])} />
    </group>
  );
};


const def: ModelDef = {
  id: 'm22_microbe_applications',
  titleVi: 'Vai trò và ứng dụng của vi sinh vật',
  titleEn: 'Roles and applications of microorganisms',
  source: 'SGK Sinh học 10 KNTT – Bài 22, tr. 131–137',
  parts,
  stages: [
    { titleVi: 'Thực phẩm lên men', titleEn: 'Fermented foods', descVi: 'Nấm men làm bánh mì, rượu; vi khuẩn lactic làm sữa chua, dưa muối; nấm mốc tương làm nước tương; nước mắm từ cá + muối (không phải nấm mốc).', descEn: 'Yeast makes bread and wine; lactic bacteria make yogurt and pickles; koji mould makes soy sauce; fish sauce comes from fish and salt, not mould.' },
    { titleVi: 'Ứng dụng khác của vi sinh vật', titleEn: 'Other applications', descVi: 'Bình lên men công nghiệp, y dược, nông nghiệp vi sinh, hầm biogas và xử lí nước thải, tràn dầu.', descEn: 'Industrial fermenters, medicine, farming, biogas and wastewater treatment.' },
  ],
  Scene,
  timeline: true,
  sceneCuts: [0], // chuyển cảnh sạch, không morph: thực phẩm lên men → ứng dụng khác là cảnh khác nhau
  camera: [0.2, 0.35, 11.4],
  theme: 'daylight',
  autoRotate: false,
};
export default def;
