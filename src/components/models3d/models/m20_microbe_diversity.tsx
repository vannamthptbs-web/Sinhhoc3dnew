import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ModelDef, Part, Label, M, Ball, Rod, Tube, Damp, Cyl, Caps, Tag } from '../engine';

type V3 = [number, number, number];

/**
 * Bài 20 – Đa dạng vi sinh vật (dựng lại cụm 4, chuẩn lai hình thái chân thực):
 * màu trầm kiểu ảnh hiển vi điện tử tô màu, bề mặt sần nhẹ (hạt mịn instancing),
 * roughness cao. Mỗi nhóm nhận ra ngay: que/cầu/xoắn, cổ khuẩn, vi tảo sợi,
 * nấm men nảy chồi, trùng amip chân giả + trùng giày lông bơi, nấm mốc sợi bào tử.
 */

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

function seeded(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

/** Hạt sần mịn phủ bề mặt cho cảm giác hiển vi thật (instancing) */
const Grain: React.FC<{ n?: number; r: number; c: string; squash?: V3; seed?: number }> = ({ n = 90, r, c, squash = [1, 1, 1], seed = 7 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const pts = useMemo(() => {
    const rnd = seeded(seed * 131 + 17);
    return Array.from({ length: n }, () => {
      const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, q = Math.sqrt(1 - u * u);
      return [Math.cos(th) * q * r * squash[0], u * r * squash[1], Math.sin(th) * q * r * squash[2]] as V3;
    });
  }, [n, r, squash, seed]);
  React.useEffect(() => {
    const mesh = ref.current; if (!mesh) return;
    const m = new THREE.Matrix4();
    pts.forEach((p, i) => { m.makeTranslation(p[0], p[1], p[2]); mesh.setMatrixAt(i, m); });
    mesh.instanceMatrix.needsUpdate = true;
  }, [pts]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, pts.length]} frustumCulled={false} raycast={() => null}>
      <sphereGeometry args={[0.022, 8, 6]} />
      <M c={c} r={0.95} />
    </instancedMesh>
  );
};

/** Thân sần: cầu/que chất liệu trầm roughness cao */
const RoughBall: React.FC<{ p?: V3; r: number; c: string; s?: V3; seed?: number }> = ({ p = [0, 0, 0], r, c, s = [1, 1, 1], seed }) => (
  <group position={p}>
    <mesh scale={s}>
      <sphereGeometry args={[r, 44, 32]} />
      <M c={c} r={0.88} />
    </mesh>
    <Grain r={r} c={c} squash={s} seed={seed} />
  </group>
);

/** Roi xoắn lò xo gắn ở CỰC tế bào que, quay quanh trục của chính nó */
const PolarFlagellum: React.FC<{ from: V3 }> = ({ from }) => {
  const spin = useRef<THREE.Group>(null);
  useFrame((_, dt) => { if (spin.current) spin.current.rotation.x -= dt * 5; });
  const pts = useMemo(() => Array.from({ length: 90 }, (_, i) => {
    const t = i / 89, a = t * Math.PI * 2 * 2.6;
    const rr = 0.09 * Math.min(1, t * 4 + 0.2);
    return [t * 1.15, Math.cos(a) * rr, Math.sin(a) * rr] as V3;
  }), []);
  return (
    <group position={from}>
      <mesh rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.055, 0.028, 10, 24]} />
        <M c="#1f6b7d" r={0.7} />
      </mesh>
      <group ref={spin}>
        <Tube pts={pts} r={0.024} c="#2e8fa3" seg={180} />
      </group>
    </group>
  );
};

/** Trùng giày: thân dép + rãnh miệng + lông bơi vẫy nhịp */
const Paramecium: React.FC = () => {
  const cilia = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (cilia.current) cilia.current.rotation.z = Math.sin(clock.getElapsedTime() * 6) * 0.05;
  });
  const hairs = useMemo(() => {
    const rnd = seeded(4242);
    return Array.from({ length: 110 }, () => {
      const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, q = Math.sqrt(1 - u * u);
      const dir = new THREE.Vector3(Math.cos(th) * q, u, Math.sin(th) * q);
      const base = new THREE.Vector3(dir.x * 0.62, dir.y * 0.3, dir.z * 0.3);
      const tip = base.clone().addScaledVector(dir, 0.13);
      return { a: base.toArray() as V3, b: tip.toArray() as V3 };
    });
  }, []);
  return (
    <group>
      <RoughBall r={0.42} c="#2e7d8f" s={[1.5, 0.72, 0.72]} seed={31} />
      {/* Rãnh miệng lõm ở mặt dưới */}
      <mesh position={[0.05, -0.2, 0.16]} rotation={[0.5, 0, -0.35]} scale={[1.8, 0.45, 0.6]}>
        <sphereGeometry args={[0.16, 28, 20]} />
        <M c="#17505e" r={0.9} />
      </mesh>
      <Ball p={[-0.1, 0.02, 0.12]} r={0.1} c="#5b3a8a" />
      <group ref={cilia}>
        {hairs.map((h, i) => <Rod key={i} a={h.a} b={h.b} r={0.007} c="#9fd4de" />)}
      </group>
    </group>
  );
};

/** Trùng amip: thân blob + chân giả thò ra co rút chậm */
const Amoeba: React.FC = () => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ref.current) {
      ref.current.scale.set(1 + Math.sin(t * 0.8) * 0.05, 1 + Math.cos(t * 0.65) * 0.06, 1);
      ref.current.position.x = Math.sin(t * 0.4) * 0.08;
    }
  });
  const pods: { p: V3; s: V3; rot: number }[] = [
    { p: [0.62, 0.18, 0], s: [1.9, 0.62, 0.62], rot: 0.35 },
    { p: [0.55, -0.32, 0.1], s: [1.7, 0.55, 0.55], rot: -0.5 },
    { p: [-0.6, 0.3, -0.05], s: [1.6, 0.6, 0.6], rot: 2.75 },
    { p: [-0.45, -0.38, 0.08], s: [1.5, 0.52, 0.52], rot: -2.6 },
    { p: [0.05, 0.52, -0.1], s: [0.6, 1.5, 0.6], rot: 0.2 },
  ];
  return (
    <group ref={ref}>
      <RoughBall r={0.4} c="#8a6fc9" s={[1.15, 0.9, 0.85]} seed={53} />
      {pods.map((pod, i) => (
        <mesh key={i} position={pod.p} rotation={[0, 0, pod.rot]} scale={pod.s}>
          <sphereGeometry args={[0.21, 32, 24]} />
          <M c="#9678d4" r={0.9} />
        </mesh>
      ))}
      <Ball p={[0, 0.05, 0.22]} r={0.11} c="#5b3a8a" />
      {([[0.25, -0.15, 0.25], [-0.3, 0.18, 0.2], [0.1, 0.28, 0.18]] as V3[]).map((p, i) => (
        <Ball key={i} p={p} r={0.05} c="#c9b8ec" o={0.85} />
      ))}
    </group>
  );
};

/** Nấm mốc: sợi nấm phân nhánh + cuống bào tử + đầu bào tử */
const Mold: React.FC = () => {
  const hyphae = useMemo(() => {
    const rnd = seeded(777);
    return Array.from({ length: 9 }, (_, i) => {
      const a = (i / 9) * Math.PI * 2 + rnd() * 0.5;
      const pts: V3[] = [[0, -0.35, 0]];
      for (let k = 1; k <= 4; k++) {
        pts.push([Math.cos(a) * k * 0.22, -0.35 + k * 0.07 + rnd() * 0.08, Math.sin(a) * k * 0.16]);
      }
      return pts;
    });
  }, []);
  return (
    <group>
      {hyphae.map((pts, i) => <Tube key={i} pts={pts} r={0.028} c="#a8b894" seg={48} />)}
      {([[-0.55, 0], [0, 0.1], [0.55, -0.05]] as [number, number][]).map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Tube pts={[[0, -0.35, 0], [0.04, 0.05, 0], [0, 0.42, 0]]} r={0.032} c="#c4cfb2" seg={32} />
          <RoughBall p={[0, 0.58, 0]} r={0.17} c="#5f7350" seed={90 + i} />
          {Array.from({ length: 12 }).map((_, k) => {
            const a = k * 2.4;
            return <Ball key={k} p={[Math.cos(a) * 0.19, 0.58 + Math.sin(k * 1.7) * 0.13, Math.sin(a) * 0.19]} r={0.035} c="#43543a" />;
          })}
        </group>
      ))}
    </group>
  );
};

const POS: V3[] = [
  [-3.4, 1.55, 0], [0, 1.7, 0], [3.4, 1.55, 0],
  [-3.4, -1.55, 0], [0, -1.7, 0], [3.4, -1.55, 0],
];

const Scene: ModelDef['Scene'] = ({ stage }) => (
  <group>
    <Damp s={stage === 0 ? 1 : 0}>
      {/* Vi khuẩn: que có roi ở cực + chùm cầu + xoắn */}
      <group position={POS[0]}>
        <Part id="bacteria">
          <group position={[-0.35, 0.42, 0]} rotation={[0, 0, 0.12]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <capsuleGeometry args={[0.21, 0.72, 14, 36]} />
              <M c="#2e8fa3" r={0.88} />
            </mesh>
            <Grain r={0.21} c="#2e8fa3" squash={[2.6, 1, 1]} seed={11} n={110} />
            <PolarFlagellum from={[0.58, 0, 0]} />
          </group>
          {/* Chùm cầu khuẩn như chùm nho */}
          <group position={[0.55, -0.42, 0.1]}>
            {([[0, 0.18, 0], [0.24, 0.05, 0.08], [-0.22, 0.02, 0.1], [0.1, -0.2, 0.12], [-0.12, -0.22, -0.05], [0.28, 0.28, -0.08], [-0.05, 0.34, 0.12]] as V3[]).map((p, i) => (
              <RoughBall key={i} p={p} r={0.17} c="#7a4fb8" seed={20 + i} />
            ))}
          </group>
          {/* Xoắn khuẩn */}
          <Tube
            pts={Array.from({ length: 60 }, (_, i) => {
              const t = i / 59, a = t * Math.PI * 2 * 3;
              return [-0.95 + t * 1.05, -0.55 + Math.cos(a) * 0.13, Math.sin(a) * 0.13] as V3;
            })}
            r={0.05} c="#37a3b8" seg={180}
          />
        </Part>
      </group>
      {/* Cổ khuẩn */}
      <group position={POS[1]}>
        <Part id="archaea">
          <RoughBall r={0.42} c="#c96a2e" s={[1.25, 0.85, 1]} seed={41} />
          {Array.from({ length: 16 }).map((_, i) => {
            const a = i * 0.83;
            return <Rod key={i} a={[Math.cos(a) * 0.5, Math.sin(a) * 0.32, Math.sin(i * 2.1) * 0.25]} b={[Math.cos(a) * 0.68, Math.sin(a) * 0.44, Math.sin(i * 2.1) * 0.34]} r={0.014} c="#c96a2e" />;
          })}
          <Ball p={[0.15, 0.05, 0.3]} r={0.09} c="#8a4517" />
        </Part>
      </group>
      {/* Vi tảo sợi + đơn bào lục lạp */}
      <group position={POS[2]}>
        <Part id="algae">
          {[0.35, 0.02, -0.32].map((y, row) => (
            <group key={row} position={[-0.1 + row * 0.08, y, row * 0.06]} rotation={[0, 0, row === 1 ? -0.16 : 0.1]}>
              {Array.from({ length: 6 }).map((_, i) => (
                <mesh key={i} position={[-0.75 + i * 0.3, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <capsuleGeometry args={[0.11, 0.16, 10, 24]} />
                  <M c={i % 2 ? '#5da34a' : '#4d8f3a'} r={0.85} />
                </mesh>
              ))}
            </group>
          ))}
          <group position={[0.75, -0.62, 0.15]}>
            <mesh scale={[0.85, 1.15, 0.85]}>
              <sphereGeometry args={[0.26, 36, 28]} />
              <M c="#9fd08a" o={0.55} r={0.6} />
            </mesh>
            <Ball p={[0, -0.05, 0]} r={0.16} c="#3e7d2e" s={[0.9, 1.1, 0.9]} />
            <Tube pts={[[0, 0.28, 0], [-0.14, 0.5, 0], [-0.32, 0.62, 0]]} r={0.016} c="#cdeabb" />
            <Tube pts={[[0, 0.28, 0], [0.14, 0.5, 0], [0.32, 0.62, 0]]} r={0.016} c="#cdeabb" />
          </group>
        </Part>
      </group>
      {/* Nấm men nảy chồi */}
      <group position={POS[3]}>
        <Part id="yeast">
          <RoughBall r={0.46} c="#d98ca6" s={[1, 1.18, 1]} seed={61} />
          <RoughBall p={[0.52, 0.42, 0.08]} r={0.26} c="#e5a8bc" seed={62} />
          <Tube pts={[[0.3, 0.32, 0.05], [0.42, 0.4, 0.07]]} r={0.09} c="#e5a8bc" seg={16} />
          <Ball p={[-0.08, -0.05, 0.34]} r={0.13} c="#a85d78" o={0.9} />
          <RoughBall p={[-0.62, -0.42, 0.1]} r={0.24} c="#d98ca6" s={[1, 1.15, 1]} seed={63} />
        </Part>
      </group>
      {/* Động vật nguyên sinh: amip + trùng giày */}
      <group position={POS[4]}>
        <Part id="protozoa">
          <group position={[-0.55, 0.28, 0]} scale={0.82}><Amoeba /></group>
          <group position={[0.62, -0.5, 0.1]} rotation={[0, -0.3, 0.15]}><Paramecium /></group>
        </Part>
      </group>
      {/* Nấm mốc */}
      <group position={POS[5]}>
        <Part id="mold"><Mold /></Part>
      </group>
    </Damp>

    {/* Nhuộm Gram: cắt lớp thành tế bào */}
    <Damp s={stage === 1 ? 1 : 0}>
      <group position={[-1.9, 0, 0]}>
        <Part id="gram_pos">
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.78, 1.5, 16, 44]} />
            <M c="#6d3fb8" o={0.9} r={0.85} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.52, 1.42, 16, 40]} />
            <M c="#b79ae0" o={0.55} r={0.7} />
          </mesh>
          <Grain r={0.78} c="#6d3fb8" squash={[2.1, 1, 1]} seed={71} n={130} />
        </Part>
      </group>
      <group position={[1.95, 0, 0]}>
        <Part id="gram_neg">
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.72, 1.5, 16, 44]} />
            <M c="#c23b3b" o={0.4} r={0.7} side={THREE.DoubleSide} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.62, 1.46, 16, 40]} />
            <M c="#e08a8a" o={0.75} r={0.8} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.48, 1.38, 16, 40]} />
            <M c="#f2c4c4" o={0.6} r={0.7} />
          </mesh>
          <Grain r={0.72} c="#c23b3b" squash={[2.1, 1, 1]} seed={72} n={110} />
        </Part>
      </group>
      <Tag show={stage === 1} p={[-1.9, -1.45, 0]} tone="slate">Thành peptidoglycan DÀY → giữ tím</Tag>
      <Tag show={stage === 1} p={[1.95, -1.45, 0]} tone="rose">Thành mỏng + màng ngoài → đỏ fuchsin</Tag>
      <Tag show={stage === 1} p={[0, 1.75, 0]} tone="amber">Tím kết tinh → iodine → cồn 95% → fuchsin</Tag>
    </Damp>

    {/* Khuẩn lạc trên đĩa thạch */}
    <Damp s={stage === 2 ? 1 : 0}>
      <Part id="agar">
        <Cyl p={[0, -0.62, 0]} rt={2.3} h={0.22} c="#d9b96a" o={0.92} />
        <Cyl p={[0, -0.38, 0]} rt={2.42} h={0.55} c="#cfe4ea" o={0.14} open />
        <mesh position={[0, -0.66, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.42, 0.045, 12, 72]} />
          <M c="#9fc4cf" o={0.7} r={0.4} />
        </mesh>
      </Part>
      <Part id="colony">
        {Array.from({ length: 26 }).map((_, i) => {
          const rnd = seeded(300 + i * 7);
          const a = i * 2.4, rr = 0.35 + (i % 8) * 0.23;
          const cols = ['#efe8d2', '#e3d3a8', '#d9c48f', '#f4efe0'];
          return (
            <group key={i} position={[Math.cos(a) * rr, -0.48, Math.sin(a) * rr]}>
              <mesh scale={[1, 0.42, 1]}>
                <sphereGeometry args={[0.1 + rnd() * 0.09, 28, 20]} />
                <M c={cols[i % 4]} r={0.95} />
              </mesh>
            </group>
          );
        })}
      </Part>
      <Tag show={stage === 2} p={[0, -1.55, 0]} tone="amber">Mỗi khuẩn lạc ← một tế bào ban đầu</Tag>
    </Damp>

    {['bacteria', 'archaea', 'algae', 'yeast', 'protozoa', 'mold'].map((id, i) => (
      <Label key={id} id={id} p={[POS[i][0], POS[i][1] + 1.02, 0]} anchor={[POS[i][0], POS[i][1] + 0.45, 0.2]} />
    ))}
    <Label id="gram_pos" p={[-1.9, 1.15, 0]} anchor={[-1.9, 0.75, 0.3]} />
    <Label id="gram_neg" p={[1.95, 1.15, 0]} anchor={[1.95, 0.7, 0.3]} />
    <Label id="colony" p={[0.9, 0.35, 0]} anchor={[0.55, -0.42, 0.4]} />
    <Label id="agar" p={[-2.3, -1.35, 0.6]} anchor={[-2.1, -0.6, 0.5]} />
  </group>
);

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
  camera: [0, 1.2, 9.4],
  autoRotate: false,
};
export default def;
