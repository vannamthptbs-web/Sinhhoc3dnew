import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ModelDef, Part, Label, M, Ball, Rod, Tube, Damp, Cyl, Tag, Bob, organic, kfV3, clamp01, smootherstep, stageWeight } from '../engine';

type V3 = [number, number, number];

const parts: ModelDef['parts'] = [
  { id: 'bacteria', nameVi: 'Vi khuẩn (cầu, que, xoắn)', nameEn: 'Bacteria (cocci, rods, spirals)', ipa: '/bækˈtɪəriə/', color: '#2e8fa3', stages: [0], descVi: 'Vi sinh vật nhân sơ, nhóm có số lượng lớn nhất (khoảng 1/2 sinh khối Trái Đất); hình dạng phổ biến: cầu, que, xoắn. VD: Bacillus subtilis (que), Deinococcus radiodurans (cầu, chống chịu phóng xạ), Shewanella oneidensis (que, làm sạch nước ô nhiễm kim loại), Alcanivorax borkumensis (que, phân giải dầu).', descEn: 'Prokaryotes; the most numerous group (about half of Earth’s biomass); common shapes are spheres, rods and spirals. Examples: Bacillus subtilis, Deinococcus radiodurans, Shewanella oneidensis, Alcanivorax borkumensis.' },
  { id: 'archaea', nameVi: 'Archaea (cổ khuẩn)', nameEn: 'Archaea', ipa: '/ɑːˈkiːə/', color: '#c96a2e', stages: [0], descVi: 'Nhân sơ đơn bào, giống vi khuẩn nhưng có họ hàng gần với sinh vật nhân thực; nhiều loài sống ở điều kiện cực kì khắc nghiệt (VD: Halobacterium ưa mặn, archaea sinh methane ở hầm biogas).', descEn: 'Single-celled prokaryotes, similar to bacteria but related to eukaryotes; many live in extreme conditions, e.g. salt-loving Halobacterium.' },
  { id: 'algae', nameVi: 'Vi tảo', nameEn: 'Microalgae', ipa: '/ˈmaɪkrəʊˌældʒiː/', color: '#4d8f3a', stages: [0], descVi: 'Vi sinh vật nhân thực quang tự dưỡng (năng lượng ánh sáng, carbon từ CO₂); nhiều loài dạng sợi hoặc đơn bào có lục lạp.', descEn: 'Photoautotrophic eukaryotic microbes (light energy, carbon from CO₂); many are filamentous or single cells with chloroplasts.' },
  { id: 'yeast', nameVi: 'Nấm men', nameEn: 'Yeast', ipa: '/jiːst/', color: '#d98ca6', stages: [0], descVi: 'Nấm đơn bào nhân thực, hoá dị dưỡng; sinh sản bằng nảy chồi. VD: Saccharomyces cerevisiae làm bánh mì, bia, rượu.', descEn: 'A single-celled eukaryotic fungus, a chemoheterotroph that reproduces by budding, e.g. Saccharomyces cerevisiae.' },
  { id: 'protozoa', nameVi: 'Động vật nguyên sinh', nameEn: 'Protozoa', ipa: '/ˌprəʊtəˈzəʊə/', color: '#8a6fc9', stages: [0], descVi: 'Vi sinh vật nhân thực hoá dị dưỡng: trùng amip di chuyển bằng chân giả, trùng giày (Paramecium) bơi bằng lông bơi phủ quanh thân.', descEn: 'Chemoheterotrophic eukaryotic microbes: amoebae move with pseudopods, Paramecium swims with cilia.' },
  { id: 'mold', nameVi: 'Vi nấm (nấm mốc)', nameEn: 'Microfungi (mould)', ipa: '/məʊld/', color: '#7d8f6a', stages: [0], descVi: 'Vi sinh vật nhân thực dạng sợi nấm phân nhánh; sinh sản bằng bào tử (VD: bào tử đính của Aspergillus oryzae – nấm mốc tương).', descEn: 'Eukaryotic microbes with branching hyphae that reproduce by spores, e.g. Aspergillus oryzae.' },
  { id: 'gram_pos', nameVi: 'Vi khuẩn Gram dương', nameEn: 'Gram-positive bacterium', ipa: '/ˌɡræm ˈpɒzətɪv/', color: '#6d3fb8', stages: [1], descVi: 'Thành peptidoglycan dày, giữ màu tím kết tinh sau khi rửa cồn → màu tím.', descEn: 'A thick peptidoglycan wall keeps the crystal violet stain → purple.' },
  { id: 'gram_neg', nameVi: 'Vi khuẩn Gram âm', nameEn: 'Gram-negative bacterium', ipa: '/ˌɡræm ˈneɡətɪv/', color: '#c23b3b', stages: [1], descVi: 'Thành mỏng, có màng ngoài; mất màu tím khi rửa cồn, bắt màu đỏ fuchsin.', descEn: 'A thin wall with an outer membrane loses the violet stain and takes up red fuchsin.' },
  { id: 'colony', nameVi: 'Khuẩn lạc', nameEn: 'Colony', ipa: '/ˈkɒləni/', color: '#e8e2d0', stages: [2], descVi: 'Tập hợp tế bào sinh ra từ một tế bào ban đầu trên môi trường thạch, nhìn được bằng mắt thường.', descEn: 'A group of cells from one original cell on agar, visible to the naked eye.' },
  { id: 'agar', nameVi: 'Đĩa thạch (phân lập)', nameEn: 'Agar plate', ipa: '/ˈeɪɡɑː pleɪt/', color: '#d9b96a', stages: [2], descVi: 'Pha loãng mẫu, phết lên bề mặt thạch đặc để mỗi tế bào phát triển thành một khuẩn lạc riêng rẽ – thu vi sinh vật thuần khiết.', descEn: 'A diluted sample is spread on solid agar so each cell grows into a separate colony.' },
];

/**
 * Bài 20 – Đa dạng vi sinh vật (pilot v4 cụm B): hình thái THẬT lớn lấp khung
 * kiểu ảnh SEM tô màu trầm, bề mặt sần hữu cơ + hạt instancing, theme microscope.
 * Vi khuẩn que roi gắn cực / cầu tụ chùm / xoắn; cổ khuẩn tấm vuông + que ưa mặn;
 * tảo sợi chuỗi tế bào thùng; nấm men nảy chồi có sẹo chồi; amip chân giả thò co;
 * trùng giày lông bơi + rãnh miệng; nấm mốc sợi phân nhánh + đầu bào tử.
 * Không biểu tượng sao biển / mặt trời gai / cây.
 */

function seeded(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

/** Khối cầu hữu cơ sần (phá độ tròn hoàn hảo) */
const OrgBall: React.FC<{ p?: V3; r?: number; c: string; o?: number; s?: V3; amp?: number; rough?: number; rot?: V3 }> =
  ({ p = [0, 0, 0], r = 0.4, c, o, s, amp = 0.055, rough = 0.82, rot }) => {
    const geo = useMemo(() => organic(new THREE.SphereGeometry(r, 34, 24), amp * r, 3.1), [r, amp]);
    return (
      <mesh position={p} scale={s} rotation={rot} geometry={geo}>
        <M c={c} o={o} r={rough} side={o !== undefined && o < 0.9 ? THREE.DoubleSide : undefined} />
      </mesh>
    );
  };

/** Hạt sần mịn phủ bề mặt ellipsoid (instancing) */
const Grain: React.FC<{ n?: number; r: number; c: string; squash?: V3; seed?: number; gr?: number }> =
  ({ n = 130, r, c, squash = [1, 1, 1], seed = 7, gr = 0.03 }) => {
    const ref = useRef<THREE.InstancedMesh>(null);
    const pts = useMemo(() => {
      const rnd = seeded(seed * 131 + 17);
      return Array.from({ length: n }, () => {
        const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, q = Math.sqrt(1 - u * u);
        return {
          p: [Math.cos(th) * q * r * squash[0], u * r * squash[1], Math.sin(th) * q * r * squash[2]] as V3,
          s: 0.6 + rnd() * 0.9,
        };
      });
    }, [n, r, squash, seed]);
    React.useEffect(() => {
      const mesh = ref.current; if (!mesh) return;
      const m = new THREE.Matrix4();
      pts.forEach((it, i) => { m.makeScale(it.s, it.s, it.s).setPosition(it.p[0], it.p[1], it.p[2]); mesh.setMatrixAt(i, m); });
      mesh.instanceMatrix.needsUpdate = true;
    }, [pts]);
    return (
      <instancedMesh ref={ref} args={[undefined, undefined, pts.length]} frustumCulled={false} raycast={() => null}>
        <sphereGeometry args={[gr, 8, 6]} />
        <M c={c} r={0.95} />
      </instancedMesh>
    );
  };


/** Nhiều sợi mảnh (lông nhung/lông bơi) bằng 1 instancedMesh */
const InstancedRods: React.FC<{ items: { a: V3; b: V3 }[]; r: number; c: string; o?: number }> = ({ items, r, c, o }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  React.useEffect(() => {
    const mesh = ref.current; if (!mesh) return;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    const va = new THREE.Vector3(), vb = new THREE.Vector3(), mid = new THREE.Vector3(), dir = new THREE.Vector3();
    items.forEach((it, i) => {
      va.fromArray(it.a); vb.fromArray(it.b);
      mid.addVectors(va, vb).multiplyScalar(0.5);
      dir.subVectors(vb, va);
      const len = dir.length();
      q.setFromUnitVectors(up, dir.normalize());
      m.compose(mid, q, new THREE.Vector3(1, len, 1));
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [items]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} frustumCulled={false} raycast={() => null}>
      <cylinderGeometry args={[r, r * 0.6, 1, 6]} />
      <M c={c} r={0.8} o={o} />
    </instancedMesh>
  );
};

/** Roi xoắn lò xo gắn ở CỰC tế bào que, quay quanh trục của chính nó */
const PolarFlagellum: React.FC<{ from: V3; len?: number; c?: string }> = ({ from, len = 1.5, c = '#2e8fa3' }) => {
  const spin = useRef<THREE.Group>(null);
  useFrame((_, dt) => { if (spin.current) spin.current.rotation.x -= dt * 5; });
  const pts = useMemo(() => Array.from({ length: 100 }, (_, i) => {
    const t = i / 99, a = t * Math.PI * 2 * 2.8;
    const rr = 0.11 * Math.min(1, t * 4 + 0.15);
    return [t * len, Math.cos(a) * rr, Math.sin(a) * rr] as V3;
  }), [len]);
  return (
    <group position={from}>
      <mesh rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.075, 0.038, 12, 28]} />
        <M c="#1f6b7d" r={0.65} />
      </mesh>
      <group ref={spin}>
        <Tube pts={pts} r={0.03} c={c} seg={200} />
      </group>
    </group>
  );
};

/** Lông nhung ngắn thẳng quanh thân que (pili) */
const Pili: React.FC<{ len: number; r: number; c: string }> = ({ len, r, c }) => {
  const hairs = useMemo(() => {
    const rnd = seeded(999);
    return Array.from({ length: 70 }, () => {
      const x = (rnd() - 0.5) * len, a = rnd() * Math.PI * 2;
      const base: V3 = [x, Math.cos(a) * r, Math.sin(a) * r];
      return { a: base, b: [x + (rnd() - 0.5) * 0.05, Math.cos(a) * (r + 0.13), Math.sin(a) * (r + 0.13)] as V3 };
    });
  }, [len, r]);
  return <InstancedRods items={hairs} r={0.009} c={c} o={0.85} />;
};


/** Cổ khuẩn Haloarcula: đĩa mỏng gợn sóng, rìa lượn thùy (không khối hộp) */
const SquareCell: React.FC<{ p: V3; rot: V3; c: string; seed: number }> = ({ p, rot, c, seed }) => {
  const rim = useMemo(() => Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    const rr = 0.52 + Math.sin(a * 4 + seed) * 0.07;
    return [Math.cos(a) * rr, Math.sin(a) * rr, 0] as V3;
  }), [seed]);
  return (
    <group position={p} rotation={rot}>
      <OrgBall r={0.56} c={c} s={[1.08, 1.08, 0.34]} amp={0.1} rough={0.9} />
      <OrgBall r={0.46} c="#e89a55" s={[1.05, 1.05, 0.3]} amp={0.09} rough={0.92} />
      {rim.map((q, i) => <OrgBall key={i} p={q} r={0.13} c={c} s={[1, 1, 0.55]} amp={0.12} rough={0.92} />)}
      <Grain r={0.56} c="#e08a4a" squash={[1.08, 1.08, 0.36]} seed={seed} n={80} gr={0.024} />
    </group>
  );
};

/** Trùng giày: thân dép lớn + rãnh miệng lõm + lông bơi dày vẫy nhịp */
const Paramecium: React.FC = () => {
  const cilia = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (cilia.current) cilia.current.rotation.z = Math.sin(t * 6) * 0.045;
    if (body.current) body.current.position.y = Math.sin(t * 1.6) * 0.05;
  });
  const hairs = useMemo(() => {
    const rnd = seeded(4242);
    return Array.from({ length: 170 }, () => {
      const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, q = Math.sqrt(1 - u * u);
      const dir = new THREE.Vector3(Math.cos(th) * q, u, Math.sin(th) * q);
      const base = new THREE.Vector3(dir.x * 0.86, dir.y * 0.42, dir.z * 0.42);
      const tip = base.clone().addScaledVector(dir, 0.17).add(new THREE.Vector3(-0.05, 0, 0));
      return { a: base.toArray() as V3, b: tip.toArray() as V3 };
    });
  }, []);
  return (
    <group ref={body}>
      <OrgBall r={0.62} c="#226b7d" s={[1.55, 0.74, 0.74]} amp={0.04} />
      <Grain r={0.58} c="#3a93a8" squash={[1.55, 0.74, 0.74]} seed={31} n={110} gr={0.024} />
      {/* Rãnh miệng lõm sâu ở mặt dưới + hầu */}
      <mesh position={[0.08, -0.3, 0.22]} rotation={[0.5, 0, -0.4]} scale={[2.0, 0.5, 0.65]}>
        <sphereGeometry args={[0.2, 32, 22]} />
        <M c="#14424e" r={0.9} />
      </mesh>
      <Tube pts={[[0.28, -0.34, 0.2], [0.1, -0.18, 0.24], [-0.05, -0.02, 0.2]]} r={0.045} c="#1c5a6b" seg={32} />
      {/* Nhân lớn + nhân nhỏ + không bào co bóp */}
      <OrgBall p={[-0.14, 0.04, 0.18]} r={0.15} c="#5b3a8a" amp={0.06} />
      <Ball p={[0.08, 0.16, 0.24]} r={0.06} c="#7a55b8" />
      <Ball p={[-0.55, 0.14, 0.26]} r={0.09} c="#bfe6ee" o={0.8} />
      <Ball p={[0.58, -0.08, 0.26]} r={0.08} c="#bfe6ee" o={0.8} />
      <group ref={cilia}>
        <InstancedRods items={hairs} r={0.009} c="#9fd4de" o={0.9} />
      </group>
    </group>
  );
};

/** Trùng amip: thân blob lớn + chân giả thò ra co rút chậm, không bào thức ăn */
const Amoeba: React.FC = () => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ref.current) {
      ref.current.scale.set(1 + Math.sin(t * 0.8) * 0.045, 1 + Math.cos(t * 0.65) * 0.055, 1);
      ref.current.position.x = Math.sin(t * 0.4) * 0.07;
    }
  });
  const pods: { pts: V3[]; tip: V3; tr: number; r: number }[] = [
    { pts: [[0.32, 0.1, 0], [0.85, 0.28, 0.04], [1.28, 0.24, 0]], tip: [1.36, 0.23, 0], tr: 0.2, r: 0.18 },
    { pts: [[0.24, -0.32, 0.06], [0.58, -0.52, 0.1], [0.78, -0.78, 0.04]], tip: [0.82, -0.83, 0.04], tr: 0.15, r: 0.14 },
    { pts: [[-0.34, 0.24, -0.03], [-0.72, 0.44, 0], [-0.98, 0.62, 0.05]], tip: [-1.04, 0.65, 0.05], tr: 0.16, r: 0.15 },
    { pts: [[-0.36, -0.24, 0.05], [-0.68, -0.44, 0.08], [-0.88, -0.62, 0.02]], tip: [-0.93, -0.66, 0.02], tr: 0.14, r: 0.13 },
  ];
  return (
    <group ref={ref}>
      <OrgBall r={0.58} c="#6d549e" s={[1.2, 0.94, 0.72]} amp={0.09} rough={0.92} />
      <Grain r={0.52} c="#8a6fc9" squash={[1.18, 0.92, 0.88]} seed={53} n={100} gr={0.026} />
      {pods.map((pod, i) => (
        <group key={i}>
          <Tube pts={pod.pts} r={pod.r} c="#6d549e" seg={40} />
          <OrgBall p={pod.tip} r={pod.tr} c="#8672b5" amp={0.09} rough={0.92} />
        </group>
      ))}
      <OrgBall p={[0, 0.06, 0.3]} r={0.15} c="#4c2f7d" amp={0.06} />
      {([[0.3, -0.18, 0.34], [-0.36, 0.22, 0.28], [0.12, 0.34, 0.24], [-0.15, -0.34, 0.3]] as V3[]).map((p, i) => (
        <Ball key={i} p={p} r={0.065} c="#c9b8ec" o={0.85} />
      ))}
    </group>
  );
};

/** Nấm mốc: hệ sợi phân nhánh bò lan + cuống thẳng đứng + đầu bào tử xù */
const Mold: React.FC = () => {
  const hyphae = useMemo(() => {
    const rnd = seeded(777);
    return Array.from({ length: 18 }, (_, i) => {
      const a = (i / 18) * Math.PI * 2 + rnd() * 0.45;
      const pts: V3[] = [[0, -0.62, 0]];
      for (let k = 1; k <= 5; k++) {
        pts.push([Math.cos(a + Math.sin(k * 1.3 + i) * 0.22) * k * 0.26, -0.62 + k * 0.09 + rnd() * 0.07, Math.sin(a) * k * 0.18]);
      }
      return pts;
    });
  }, []);
  return (
    <group>
      {hyphae.map((pts, i) => <Tube key={i} pts={pts} r={0.034} c="#9aa884" seg={56} />)}
      {([[-0.78, 0.05, 0.85], [-0.08, 0.18, 1.12], [0.72, -0.02, 0.95], [0.34, -0.3, 0.7]] as [number, number, number][]).map(([x, z, h], i) => (
        <group key={i} position={[x, 0, z]}>
          <Tube pts={[[0, -0.62, 0], [0.05, -0.62 + h * 0.55, 0], [0, -0.62 + h, 0]]} r={0.04} c="#b8c4a2" seg={36} />
          <OrgBall p={[0, -0.5 + h, 0]} r={0.22} c="#5f7350" amp={0.1} rough={0.92} />
          {Array.from({ length: 18 }).map((_, k) => {
            const a = k * 2.4, u = Math.sin(k * 1.9);
            return <Ball key={k} p={[Math.cos(a) * 0.23, -0.5 + h + u * 0.16, Math.sin(a) * 0.23]} r={0.042} c="#43543a" seg={14} />;
          })}
          {/* Chuỗi bào tử đính rủ xuống */}
          {Array.from({ length: 5 }).map((_, k) => (
            <Ball key={`c${k}`} p={[0.16 + k * 0.045, -0.42 + h - k * 0.075, 0.08]} r={0.038} c="#77875f" seg={14} />
          ))}
        </group>
      ))}
    </group>
  );
};

/** Tảo sợi: chuỗi tế bào thùng có vách ngăn + lục lạp xoắn bên trong */
const AlgaeFilament: React.FC<{ y: number; z: number; tilt: number; n?: number }> = ({ y, z, tilt, n = 7 }) => (
  <group position={[0, y, z]} rotation={[0, 0, tilt]}>
    {Array.from({ length: n }).map((_, i) => (
      <group key={i} position={[-1.05 + i * 0.35, Math.sin(i * 0.9 + y * 3) * 0.045, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.155, 0.17, 12, 28]} />
          <M c={i % 2 ? '#4c8f3a' : '#3f7d2e'} o={0.88} r={0.7} />
        </mesh>
        <mesh rotation={[0, Math.PI / 2, 0]} position={[0.16, 0, 0]}>
          <torusGeometry args={[0.14, 0.022, 8, 26]} />
          <M c="#356b27" r={0.8} />
        </mesh>
        <Ball r={0.085} c="#2e6b22" s={[1.25, 0.85, 0.85]} />
      </group>
    ))}
  </group>
);

const POS: V3[] = [
  [-3.35, 1.55, 0], [0.15, 1.95, 0], [3.45, 1.65, 0],
  [-3.55, -1.6, 0], [0.05, -1.65, 0], [3.55, -1.6, 0],
];

const Scene: ModelDef['Scene'] = ({ t }) => {
  /* Timeline 3 mốc: nhóm vi sinh co trượt ra lệch pha; vi khuẩn GIỮ DANH TÍNH
     sang nhuộm Gram (cầu tím -> Gram dương, que teal -> tím kết tinh -> mất
     màu khi rửa cồn -> đỏ fuchsin sang Gram âm) rồi tan vào cắt lớp thành;
     đĩa thạch trồi lên, khuẩn lạc mọc dần từng cái lệch pha. */
  const ss = (a: number, b: number) => smootherstep(clamp01((t - a) / (b - a)));
  const mix = (c1: string, c2: string, u: number) =>
    '#' + new THREE.Color(c1).lerp(new THREE.Color(c2), clamp01(u)).getHexString();
  const exitW = (i: number) => 1 - ss(0.03 * i, 0.8 + 0.03 * i);
  const exitTo = (i: number): V3 => {
    const w = exitW(i), q = POS[i];
    return [q[0] * (1 - w) + Math.sign(q[0]) * 1.15 * (1 - w), q[1] * (1 - w) + Math.sign(q[1]) * 0.75 * (1 - w), 0];
  };
  // Que khuẩn: hành trình bezier từ ô vi khuẩn sang vị trí Gram âm, lớn dần
  const rodU = ss(0.06, 0.8);
  const rodPos: V3 = [
    (1 - rodU) * (1 - rodU) * -2.85 + 2 * (1 - rodU) * rodU * -0.4 + rodU * rodU * 2.6,
    (1 - rodU) * (1 - rodU) * 1.55 + 2 * (1 - rodU) * rodU * 2.7 + rodU * rodU * 0.1,
    -0.8 * rodU * (1 - rodU),
  ];
  const rodS = (1 + 1.55 * ss(0.25, 0.85)) * (1 - ss(0.78, 0.97));
  const rodC = t < 0.58
    ? mix('#1e7d94', '#6d3fb8', ss(0.3, 0.55))
    : mix(mix('#d9c8e8', '#c23b3b', ss(0.72, 0.92)), '#6d3fb8', 1 - ss(0.58, 0.7));
  const rodGrainC = mix('#2b93a8', '#d96a6a', ss(0.55, 0.92));
  const appendS = Math.max(0.001, 1 - ss(0.45, 0.8));
  // Chùm cầu khuẩn: trượt sang vị trí Gram dương, tím đậm dần theo thuốc thử
  const cocU = ss(0.06, 0.75);
  const cocPos: V3 = [-4.15 + 1.6 * cocU, 0.5 - 0.4 * cocU, 0.12 - 0.12 * cocU];
  const cocS = (1 + 1.3 * ss(0.25, 0.8)) * (1 - ss(0.72, 0.95));
  const cocC = mix('#6a3fae', '#5e349e', ss(0.3, 0.8));
  const cocGrainC = mix('#7d52c4', '#7d52c4', ss(0.3, 0.8));
  const spiralW = 1 - ss(0.02, 0.65);
  // Cắt lớp Gram: hiện dần khi vi khuẩn tới nơi, co trượt đi ở chuyển đoạn sau
  const gramGrow = ss(0.45, 0.92);
  const gramExit = ss(1.08, 1.78);
  const gramS = gramGrow * (1 - gramExit);
  const gramTo = (cx: number): V3 => [cx * (1 - gramS) + Math.sign(cx) * 1.2 * gramExit, 0.1 * (1 - gramS) - 1.0 * gramExit, 0];
  // Đĩa thạch trồi lên theo stageWeight mốc 2
  const gramLabP = (cx: number): V3 => [cx + Math.sign(cx) * 1.05 * ss(1.1, 1.7), 0.9 + 0.82 * ss(0.55, 1) - 0.85 * ss(1.1, 1.7), 0];
  const gramLabA = (cx: number): V3 => [cx + Math.sign(cx) * 1.05 * ss(1.1, 1.7), 0.5 + 0.55 * ss(0.55, 1) - 0.95 * ss(1.1, 1.7), 0.35];
  const plateW = stageWeight(t, 2);
  const plateS = 0.3 + 0.7 * plateW;
  return (
  <group>
      {/* Vi khuẩn: que roi cực lớn + chùm cầu tụ + xoắn dày */}
        <Part id="bacteria">
          <Damp exact s={rodS} to={rodPos} rot={[0, 0, 0.1 - 0.2 * rodU]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <capsuleGeometry args={[0.36, 1.2, 16, 44]} />
              <M c={rodC} r={0.82} />
            </mesh>
            <Grain r={0.36} c={rodGrainC} squash={[2.65, 1, 1]} seed={11} n={190} gr={0.036} />
            <group scale={appendS}>
              <Pili len={1.3} r={0.36} c="#6fb3c4" />
              <PolarFlagellum from={[0.97, 0, 0]} len={1.55} c={rodC} />
            </group>
          </Damp>
          {/* Chùm cầu khuẩn tụ như chùm nho */}
          <Damp exact s={cocS} to={cocPos} rot={[0, 0, 0.12 * cocU]}>
            {([[0, 0.26, 0], [0.34, 0.08, 0.1], [-0.32, 0.04, 0.12], [0.15, -0.28, 0.14], [-0.18, -0.3, -0.06], [0.4, 0.38, -0.1], [-0.08, 0.48, 0.14], [0.05, -0.02, 0.3], [-0.42, -0.28, 0.18]] as V3[]).map((p, i) => (
              <group key={i} position={p}>
                <OrgBall r={0.3} c={cocC} amp={0.09} />
                <Grain r={0.3} c={cocGrainC} seed={20 + i} n={70} gr={0.03} />
              </group>
            ))}
          </Damp>
          {/* Xoắn khuẩn dày: co trượt ra cùng các nhóm còn lại */}
          <Damp exact s={spiralW} to={[-1.1 * (1 - spiralW), -0.5 * (1 - spiralW), 0]}>
            <Tube
              pts={Array.from({ length: 80 }, (_, i) => {
                const u = i / 79, a = u * Math.PI * 2 * 3.2;
                return [-2.7 + u * 1.7, 0.35 + Math.cos(a) * 0.2, Math.sin(a) * 0.2] as V3;
              })}
              r={0.085} c="#22859c" seg={240}
            />
          </Damp>
        </Part>

      {/* Cổ khuẩn: tấm vuông Haloarcula + que Halobacterium, không gai sao */}
      <Damp exact s={exitW(1) * 1.3} to={exitTo(1)}>
      <group position={POS[1]}>
        <Part id="archaea">
          <SquareCell p={[-0.72, 0.42, 0]} rot={[0.25, 0.2, 0.3]} c="#d97c3a" seed={41} />
          <SquareCell p={[0.42, 0.62, -0.2]} rot={[0.4, -0.25, -0.15]} c="#e08a4a" seed={42} />
          <SquareCell p={[-0.5, -0.5, 0.15]} rot={[0.15, 0.35, 0.6]} c="#d97c3a" seed={43} />
          <group position={[0.72, -0.55, 0.1]} rotation={[0, 0, -0.35]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <capsuleGeometry args={[0.24, 0.85, 16, 38]} />
              <M c="#b85a28" r={0.85} />
            </mesh>
            <Grain r={0.24} c="#c96a2e" squash={[2.8, 1, 1]} seed={45} n={110} />
            <PolarFlagellum from={[0.68, 0, 0]} len={0.95} c="#d97c3a" />
          </group>
        </Part>
      </group>
      </Damp>
      {/* Vi tảo sợi + đơn bào có lục lạp hình chén, 2 roi */}
      <Damp exact s={exitW(2) * 1.22} to={exitTo(2)}>
      <group position={POS[2]}>
        <Part id="algae">
          <AlgaeFilament y={0.58} z={-0.12} tilt={0.07} />
          <AlgaeFilament y={0.12} z={0.08} tilt={-0.13} n={6} />
          <AlgaeFilament y={-0.34} z={-0.05} tilt={0.16} n={7} />
          <group position={[0.92, -0.82, 0.22]}>
            <OrgBall r={0.34} c="#9fd08a" o={0.5} s={[0.88, 1.18, 0.88]} amp={0.04} rough={0.5} />
            <OrgBall p={[0, -0.1, 0]} r={0.23} c="#3e7d2e" s={[0.92, 1.05, 0.92]} amp={0.06} />
            <Ball p={[0.14, 0.16, 0.16]} r={0.055} c="#c0392b" />
            <Tube pts={[[0, 0.38, 0], [-0.2, 0.66, 0], [-0.44, 0.8, 0]]} r={0.02} c="#cdeabb" seg={32} />
            <Tube pts={[[0, 0.38, 0], [0.2, 0.66, 0], [0.44, 0.8, 0]]} r={0.02} c="#cdeabb" seg={32} />
          </group>
        </Part>
      </group>
      </Damp>

      {/* Nấm men nảy chồi lớn: chồi + cổ chồi + sẹo chồi + không bào */}
      <Damp exact s={exitW(3) * 1.32} to={exitTo(3)}>
      <group position={POS[3]}>
        <Part id="yeast">
          <Bob amp={0.04} speed={1.1}>
            <OrgBall r={0.7} c="#b96a8a" s={[1, 1.16, 1]} amp={0.06} rough={0.9} />
            <Grain r={0.66} c="#d98ca6" squash={[1, 1.16, 1]} seed={61} n={150} />
            <OrgBall p={[0.7, 0.55, 0.1]} r={0.37} c="#cd8aa2" amp={0.06} rough={0.9} />
            <Tube pts={[[0.42, 0.42, 0.06], [0.58, 0.52, 0.08]]} r={0.14} c="#d98ca6" seg={20} />
            <mesh position={[-0.48, 0.38, 0.42]} rotation={[0.7, -0.55, 0]}>
              <torusGeometry args={[0.1, 0.03, 12, 32]} />
              <M c="#a85d78" r={0.8} />
            </mesh>
            <Ball p={[-0.12, -0.16, 0.3]} r={0.22} c="#e8c4d2" o={0.55} />
            <OrgBall p={[0.18, 0.28, 0.48]} r={0.13} c="#8a4460" amp={0.06} />
          </Bob>
          <group position={[-0.95, -0.68, 0.15]}>
            <OrgBall r={0.34} c="#c97a96" s={[1, 1.15, 1]} amp={0.05} />
            <OrgBall p={[0.36, 0.3, 0.05]} r={0.19} c="#d98ca6" amp={0.05} />
          </group>
        </Part>
      </group>
      </Damp>

      {/* Động vật nguyên sinh: amip + trùng giày lớn */}
      <Damp exact s={exitW(4) * 1.3} to={exitTo(4)}>
      <group position={POS[4]}>
        <Part id="protozoa">
          <group position={[-0.8, 0.5, 0]} scale={0.85}><Amoeba /></group>
          <group position={[0.8, -0.42, 0.12]} rotation={[-0.3, -0.2, 0.08]} scale={1.05}><Paramecium /></group>
        </Part>
      </group>
      </Damp>

      {/* Nấm mốc */}
      <Damp exact s={exitW(5) * 1.38} to={exitTo(5)}>
      <group position={POS[5]}>
        <Part id="mold"><Mold /></Part>
      </group>
      </Damp>

    {/* Nhuộm Gram: cắt lớp thành tế bào lớn, lớp thành hiện dần lệch pha */}
      <Damp exact s={gramS} to={gramTo(-2.55)}>
      <group position={[-2.55, 0.1, 0]} rotation={[0, 0, 0.12]}>
        <Part id="gram_pos">
          <Damp exact s={ss(0.5, 0.95)}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[1.02, 2.1, 18, 48]} />
            <M c="#6d3fb8" o={0.92} r={0.85} />
          </mesh>
          <Grain r={1.02} c="#7d52c4" squash={[2.05, 1, 1]} seed={71} n={190} gr={0.04} />
          </Damp>
          <Damp exact s={ss(0.6, 0.98)}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.72, 2.0, 18, 44]} />
            <M c="#a888d9" o={0.6} r={0.7} />
          </mesh>
          </Damp>
          <Damp exact s={ss(0.68, 1)}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.55, 1.92, 18, 44]} />
            <M c="#d9c8f2" o={0.55} r={0.65} />
          </mesh>
          </Damp>
          <Damp exact s={ss(0.75, 1)}>
          <Tube pts={[[-0.7, 0.1, 0.45], [-0.25, -0.3, 0.52], [0.3, 0.28, 0.5], [0.72, -0.08, 0.42]]} r={0.05} c="#e8b64c" seg={64} />
          {/* Mặt cắt đầu tế bào: vòng thành peptidoglycan DÀY */}
          <mesh position={[1.62, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.78, 0.24, 18, 52]} />
            <M c="#5e349e" r={0.88} />
          </mesh>
          <mesh position={[1.62, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <circleGeometry args={[0.56, 44]} />
            <M c="#d9c8f2" o={0.85} r={0.7} side={THREE.DoubleSide} />
          </mesh>
          {Array.from({ length: 26 }).map((_, k) => {
            const a = k * 2.4, rr = 0.14 + (k % 5) * 0.09;
            return <Ball key={k} p={[1.66, Math.cos(a) * rr, Math.sin(a) * rr]} r={0.045} c="#c9973f" seg={10} />;
          })}
          </Damp>
        </Part>
      </group>
      </Damp>
      <Damp exact s={gramS} to={gramTo(2.6)}>
      <group position={[2.6, 0.1, 0]} rotation={[0, 0, -0.1]}>
        <Part id="gram_neg">
          <Damp exact s={ss(0.5, 0.95)}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.98, 2.1, 18, 48]} />
            <M c="#c23b3b" o={0.38} r={0.65} side={THREE.DoubleSide} />
          </mesh>
          <Grain r={0.98} c="#d96a6a" squash={[2.05, 1, 1]} seed={72} n={160} gr={0.038} />
          </Damp>
          <Damp exact s={ss(0.6, 0.98)}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.84, 2.04, 18, 44]} />
            <M c="#d96a6a" o={0.8} r={0.8} />
          </mesh>
          </Damp>
          <Damp exact s={ss(0.68, 1)}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.64, 1.96, 18, 44]} />
            <M c="#f2c4c4" o={0.6} r={0.65} />
          </mesh>
          </Damp>
          <Damp exact s={ss(0.75, 1)}>
          <Tube pts={[[-0.7, -0.12, 0.42], [-0.2, 0.3, 0.48], [0.35, -0.26, 0.46], [0.72, 0.1, 0.4]]} r={0.05} c="#e8b64c" seg={64} />
          {/* Mặt cắt: màng ngoài + thành MỎNG, khoảng chu chất */}
          <mesh position={[1.58, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.9, 0.09, 14, 52]} />
            <M c="#a62e2e" r={0.8} />
          </mesh>
          <mesh position={[1.58, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.72, 0.055, 12, 48]} />
            <M c="#d96a6a" r={0.85} />
          </mesh>
          <mesh position={[1.58, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <circleGeometry args={[0.68, 44]} />
            <M c="#f2c4c4" o={0.85} r={0.7} side={THREE.DoubleSide} />
          </mesh>
          {Array.from({ length: 26 }).map((_, k) => {
            const a = k * 2.4, rr = 0.14 + (k % 5) * 0.11;
            return <Ball key={k} p={[1.62, Math.cos(a) * rr, Math.sin(a) * rr]} r={0.045} c="#c9973f" seg={10} />;
          })}
          </Damp>
        </Part>
      </group>
      </Damp>
      <Tag show={t > 0.55 && t < 1.5} p={[-2.55, -1.85, 0]} tone="slate">Thành peptidoglycan DÀY → giữ tím</Tag>
      <Tag show={t > 0.55 && t < 1.5} p={[2.6, -1.85, 0]} tone="rose">Thành mỏng + màng ngoài → đỏ fuchsin</Tag>
      <Tag show={t > 0.35 && t < 1.45} p={[0, 2.25, 0]} tone="amber">Tím kết tinh → iodine → cồn 95% → fuchsin</Tag>

    {/* Khuẩn lạc trên đĩa thạch lớn: đĩa trồi lên, khuẩn lạc mọc dần */}
    <Damp exact s={plateS} to={[0, 0.25 * (1 - plateS) - 1.7 * (1 - plateW), 0]}>
      <group position={[0, 0.25, 0]} rotation={[0.42, 0, 0]}>
        <Part id="agar">
          <Cyl p={[0, -0.55, 0]} rt={3.05} h={0.26} c="#d9b96a" o={0.95} />
          <Cyl p={[0, -0.28, 0]} rt={3.2} h={0.62} c="#cfe4ea" o={0.13} open />
          <mesh position={[0, -0.58, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[3.2, 0.055, 14, 90]} />
            <M c="#9fc4cf" o={0.75} r={0.35} />
          </mesh>
          <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[3.2, 0.04, 12, 90]} />
            <M c="#b8d8e2" o={0.6} r={0.35} />
          </mesh>
        </Part>
        {/* Vệt cấy pha loãng zigzag trên mặt thạch */}
        {Array.from({ length: 5 }).map((_, k) => (
          <Tube key={`st${k}`}
            pts={Array.from({ length: 9 }, (_, j) => [-2.5 + j * 0.62, -0.4, -1.9 + k * 0.42 + (j % 2 ? 0.16 : -0.16)] as V3)}
            r={0.035} c="#efe3c2" o={0.55} seg={72} />
        ))}
        <Part id="colony">
          {Array.from({ length: 34 }).map((_, i) => {
            const rnd = seeded(300 + i * 7);
            const a = i * 2.4, rr = 0.4 + (i % 9) * 0.3;
            const cols = ['#efe8d2', '#e3d3a8', '#d9c48f', '#f4efe0', '#e8d8b8'];
            const cr = 0.13 + rnd() * 0.13;
            return (
              <Damp key={i} exact s={ss(1.3 + i * 0.007, 1.72 + i * 0.007)} to={[Math.cos(a) * rr, -0.4, Math.sin(a) * rr]}>
                <OrgBall r={cr} c={cols[i % 5]} s={[1, 0.62, 1]} amp={0.08} rough={0.95} />
                <Ball p={[0, cr * 0.32, 0]} r={cr * 0.45} c={cols[(i + 2) % 5]} s={[1, 0.5, 1]} />
              </Damp>
            );
          })}
        </Part>
      </group>
      <Tag show={t > 1.5} p={[0, -2.35, 0]} tone="amber">Mỗi khuẩn lạc ← một tế bào ban đầu</Tag>
    </Damp>

    {/* Nhãn bám cấu trúc theo t, trượt ra ngoài tránh chồng nhãn mốc sau */}
    <Label id="bacteria" p={kfV3(t, [[-4.55, 2.9, 0], [-1.7, 3.3, 0], [-1.7, 3.3, 0]])} anchor={kfV3(t, [[-3.3, 1.9, 0.25], [-0.6, 2.5, 0.25], [-0.6, 2.5, 0.25]])} />
    <Label id="archaea" p={kfV3(t, [[0.15, 3.25, 0], [0.4, 3.6, 0], [0.4, 3.6, 0]])} anchor={kfV3(t, [[0.15, 2.75, 0.25], [0.4, 3.0, 0.25], [0.4, 3.0, 0.25]])} />
    <Label id="algae" p={kfV3(t, [[3.45, 3.0, 0], [4.5, 3.5, 0], [4.5, 3.5, 0]])} anchor={kfV3(t, [[3.45, 2.5, 0.25], [4.4, 2.9, 0.25], [4.4, 2.9, 0.25]])} />
    <Label id="yeast" p={kfV3(t, [[-4.6, -2.95, 0], [-4.5, -3.6, 0], [-4.5, -3.6, 0]])} anchor={kfV3(t, [[-3.55, -2.5, 0.25], [-4.4, -3.0, 0.25], [-4.4, -3.0, 0.25]])} />
    <Label id="protozoa" p={kfV3(t, [[-0.75, -3.1, 0], [0, -3.8, 0], [0, -3.8, 0]])} anchor={kfV3(t, [[0.05, -2.6, 0.25], [0, -3.2, 0.25], [0, -3.2, 0.25]])} />
    <Label id="mold" p={kfV3(t, [[4.45, -3.0, 0], [4.5, -3.6, 0], [4.5, -3.6, 0]])} anchor={kfV3(t, [[3.55, -2.5, 0.25], [4.4, -3.0, 0.25], [4.4, -3.0, 0.25]])} />
    <Label id="gram_pos" p={gramLabP(-2.55)} anchor={gramLabA(-2.55)} />
    <Label id="gram_neg" p={gramLabP(2.6)} anchor={gramLabA(2.6)} />
    <Label id="colony" p={kfV3(t, [[1.6, -0.6, 0.6], [1.6, -0.6, 0.6], [1.6, 0.75, 0.6]])} anchor={kfV3(t, [[0.95, -1.2, 0.9], [0.95, -1.2, 0.9], [0.95, -0.05, 0.9]])} />
    <Label id="agar" p={kfV3(t, [[-3.15, -3.0, 0.6], [-3.15, -3.0, 0.6], [-3.15, -1.7, 0.6]])} anchor={kfV3(t, [[-2.75, -2.1, 0.7], [-2.75, -2.1, 0.7], [-2.75, -0.85, 0.7]])} onlySelected />
  </group>
  );
};

const def: ModelDef = {
  id: 'm20_microbe_diversity',
  titleVi: 'Sự đa dạng và phương pháp nghiên cứu vi sinh vật',
  titleEn: 'Diversity of microorganisms and research methods',
  source: 'SGK Sinh học 10 KNTT – Bài 20, tr. 116–121',
  parts,
  stages: [
    { titleVi: 'Các nhóm vi sinh vật', titleEn: 'Groups of microorganisms', descVi: 'Nhân sơ: vi khuẩn, archaea. Nhân thực: vi tảo, nấm đơn bào, vi nấm, động vật nguyên sinh. Kích thước nhỏ → trao đổi chất, sinh trưởng, sinh sản nhanh, phân bố rộng.', descEn: 'Prokaryotes: bacteria, archaea. Eukaryotes: microalgae, yeasts, moulds, protozoa.' },
    { titleVi: 'Phương pháp nhuộm Gram', titleEn: 'Gram staining', descVi: 'Dùng 4 thuốc thử: tím kết tinh, iodine, ethyl alcohol 95%, fuchsin. Gram dương màu tím, Gram âm màu đỏ → giúp chọn thuốc điều trị.', descEn: 'Crystal violet, iodine, 95% alcohol and fuchsin: Gram-positive stays purple, Gram-negative turns red.' },
    { titleVi: 'Phân lập và nuôi cấy', titleEn: 'Isolation and culture', descVi: 'Pha loãng mẫu, phết lên thạch đặc → mỗi tế bào tạo một khuẩn lạc riêng; nuôi khuẩn lạc trong môi trường lỏng để nhân số lượng lớn.', descEn: 'Spread a diluted sample on agar so each cell forms a colony; grow colonies in liquid medium.' },
  ],
  Scene,
  timeline: true,
  sceneCuts: [0, 1], // chuyển cảnh sạch, không morph: các nhóm vi sinh vật / nhuộm Gram / phân lập nuôi cấy là các cảnh khác nhau
  camera: [0, 0.25, 8.9],
  theme: 'microscope',
  autoRotate: false,
};
export default def;
