import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ModelDef, Part, Label, M, Ball, Rod, Tube, Damp, Bob, Tag, Ring } from '../engine';

type V3 = [number, number, number];
const SHAPES = [0];
const CYCLE = [1, 2, 3, 4, 5, 6];

/**
 * Bài 24 – Virus (dựng lại 05/12/2026 theo hình tham chiếu visualize).
 * Chuẩn: khối bo tròn mềm bán trong, capsid đa diện subdivide mịn không sắc cạnh;
 * giai đoạn cấu tạo mỗi virus chỉ 2–3 nhãn chính, nhãn phụ hiện khi bấm chọn;
 * thể thực khuẩn xâm nhập đúng cơ chế: sợi đuôi bám thành → tấm đế áp sát →
 * bao đuôi co lại → ống lõi xuyên thành → DNA qua ống đuôi vào tế bào →
 * vỏ rỗng ở lại bên ngoài. Chuyển động theo pha, easing smoothstep.
 */

const parts: ModelDef['parts'] = [
  { id: 'capsid', nameVi: 'Vỏ capsid', nameEn: 'Capsid', ipa: '/ˈkæpsɪd/', color: '#3d7fa8', stages: SHAPES, descVi: 'Vỏ protein bao bọc lõi nucleic acid – thành phần có ở mọi virus. Ba kiểu cấu trúc: xoắn (khảm thuốc lá; virus cúm có nucleocapsid xoắn trong vỏ ngoài), khối (Adenovirus), hỗn hợp (thể thực khuẩn).', descEn: 'The protein coat around the nucleic acid core, found in all viruses. Three structural types: helical (tobacco mosaic virus; influenza virus, whose helical nucleocapsid sits inside an envelope), polyhedral (adenovirus) and complex (bacteriophages).' },
  { id: 'genome', nameVi: 'Lõi nucleic acid', nameEn: 'Nucleic acid core', ipa: '/njuːˌkliːɪk ˈæsɪd kɔː/', color: '#e05252', stages: SHAPES, descVi: 'Thành phần có ở mọi virus. Vật chất di truyền là DNA hoặc RNA, mạch đơn hoặc mạch kép; hệ gene từ 3 đến khoảng 2 000 gene. Virus cúm có 8 đoạn RNA riêng, mỗi đoạn cuộn xoắn trong nucleocapsid.', descEn: 'DNA or RNA, single- or double-stranded; from 3 to about 2,000 genes. Influenza virus has 8 separate RNA segments, each coiled in its nucleocapsid.' },
  { id: 'envelope', nameVi: 'Vỏ ngoài', nameEn: 'Envelope', ipa: '/ˈenvələʊp/', color: '#c98bb8', stages: SHAPES, descVi: 'Ở một số virus động vật: lớp màng kép phospholipid bên ngoài capsid.', descEn: 'In some animal viruses, a phospholipid membrane outside the capsid.' },
  { id: 'spikes', nameVi: 'Gai glycoprotein', nameEn: 'Glycoprotein spikes', ipa: '/ˌɡlaɪkəʊˈprəʊtiːn spaɪks/', color: '#c9852a', stages: SHAPES, descVi: 'Trên vỏ ngoài, giúp virus tiếp cận và bám vào thụ thể của tế bào chủ.', descEn: 'On the envelope; they help the virus reach and bind host-cell receptors.' },
  { id: 'fibre', nameVi: 'Sợi gai (Adenovirus)', nameEn: 'Fibre spikes', ipa: '/ˈfaɪbə spaɪks/', color: '#e87a3c', stages: SHAPES, descVi: 'Các sợi gai nhô ra từ capsid đa diện của Adenovirus, giúp virus bám vào thụ thể của tế bào chủ.', descEn: 'Spikes projecting from the adenovirus capsid that help it attach to host-cell receptors.' },
  { id: 'tail', nameVi: 'Đuôi và sợi đuôi (thể thực khuẩn)', nameEn: 'Tail and tail fibres', ipa: '/teɪl ənd teɪl ˈfaɪbəz/', color: '#2e7f96', stages: SHAPES, descVi: 'Bộ phận chuyên biệt của thể thực khuẩn: sợi đuôi bám thành tế bào vi khuẩn, bao đuôi co lại đẩy ống lõi xuyên thành để bơm DNA vào trong.', descEn: 'Special parts of a bacteriophage: tail fibres grip the bacterial wall, the sheath contracts and drives the core tube through the wall to inject DNA.' },
  { id: 'bacterium', nameVi: 'Tế bào vi khuẩn (vật chủ)', nameEn: 'Host bacterium', ipa: '/həʊst bækˈtɪəriəm/', color: '#4da33c', stages: CYCLE, descVi: 'Virus chỉ nhân lên được trong tế bào sống; mỗi virus chỉ lây nhiễm một số loài nhất định (phổ vật chủ).', descEn: 'Viruses multiply only inside living cells; each virus infects certain hosts (host range).' },
  { id: 'phage', nameVi: 'Thể thực khuẩn', nameEn: 'Bacteriophage', ipa: '/bækˈtɪəriəfeɪdʒ/', color: '#3d7fa8', stages: [1, 2, 3, 4, 5], descVi: 'Virus kí sinh ở vi khuẩn. Khi xâm nhập: sợi đuôi bám thành, tấm đế áp sát, bao đuôi co, ống lõi xuyên thành, DNA được bơm vào, vỏ rỗng ở lại bên ngoài.', descEn: 'A virus that infects bacteria. On entry its tail fibres grip the wall, the baseplate presses down, the sheath contracts, the core tube pierces the wall and DNA is injected, leaving an empty shell outside.' },
  { id: 'viral_dna', nameVi: 'DNA của virus', nameEn: 'Viral DNA', ipa: '/ˈvaɪrəl ˌdiː en ˈeɪ/', color: '#e05252', stages: [2, 3, 4], descVi: 'Được bơm qua ống đuôi vào tế bào, thu hút enzyme của tế bào phiên mã, dịch mã và nhân bản vật chất di truyền của virus.', descEn: 'Injected through the tail tube into the cell, it uses host enzymes to make viral proteins and copies of itself.' },
  { id: 'parts', nameVi: 'Bộ phận virus mới', nameEn: 'New viral parts', ipa: '/njuː ˈvaɪrəl pɑːts/', color: '#5b96bc', stages: [3], descVi: 'Giai đoạn tổng hợp: tổng hợp protein vỏ và nhân bản nucleic acid.', descEn: 'Synthesis: coat proteins and nucleic acid copies are made.' },
  { id: 'virions', nameVi: 'Virus mới', nameEn: 'New virions', ipa: '/njuː ˈvaɪriɒnz/', color: '#2e8fc4', stages: [4, 5], descVi: 'Lắp lõi nucleic acid vào vỏ protein tạo hạt virus hoàn chỉnh, rồi giải phóng ra ngoài (phá vỡ tế bào).', descEn: 'Nucleic acid is packed into coats to form complete virions, which are then released.' },
  { id: 'prophage', nameVi: 'DNA virus tích hợp (tiềm tan)', nameEn: 'Integrated viral DNA (lysogeny)', ipa: '/ˈprəʊfeɪdʒ/', color: '#e58ab8', stages: [6], descVi: 'Chu kì tiềm tan: DNA virus tích hợp vào hệ gene vi khuẩn, nhân lên cùng sự phân chia tế bào; khi gặp stress, tách ra và chuyển sang sinh tan.', descEn: 'In the lysogenic cycle viral DNA joins the bacterial genome and is copied with it; stress can switch it to the lytic cycle.' },
];

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
const smooth = (t: number, a: number, b: number) => {
  const x = THREE.MathUtils.clamp((t - a) / (b - a), 0, 1);
  return x * x * (3 - 2 * x);
};

/** Khối đa diện subdivide + làm mịn pháp tuyến: đúng bản chất capsid nhưng không sắc cạnh thô */
const SoftIcosa: React.FC<{ r: number; c: string; o?: number; p?: V3 }> = ({ r, c, o = 0.9, p }) => {
  const geo = useMemo(() => {
    const g = mergeVertices(new THREE.IcosahedronGeometry(r, 4));
    g.computeVertexNormals();
    return g;
  }, [r]);
  return (
    <mesh geometry={geo} position={p}>
      <M c={c} o={o} r={0.42} />
    </mesh>
  );
};

/** Nhiều hạt cầu nhỏ bằng instancing (capsomere, ribosome…) */
const InstancedBalls: React.FC<{ pts: V3[]; r: number; c: string; o?: number }> = ({ pts, r, c, o }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  React.useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    pts.forEach((p, i) => {
      const sc = 0.82 + ((i * 37) % 10) / 10 * 0.42;
      m.makeScale(sc, sc, sc).setPosition(p[0], p[1], p[2]);
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [pts]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, pts.length]} frustumCulled={false}>
      <sphereGeometry args={[r, 18, 14]} />
      <M c={c} o={o} r={0.5} />
    </instancedMesh>
  );
};

/** Virus khảm thuốc lá: capsomere xoắn quanh sợi RNA đơn ở trục */
const Tmv: React.FC = () => {
  const capsomeres = useMemo(() => {
    const pts: V3[] = [];
    for (let i = 0; i < 168; i++) {
      const t = i / 168;
      const a = t * Math.PI * 2 * 13;
      pts.push([Math.cos(a) * 0.27, -0.95 + t * 1.9, Math.sin(a) * 0.27]);
    }
    return pts;
  }, []);
  const rna = useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => {
        const t = i / 59;
        const a = t * Math.PI * 2 * 13;
        return [Math.cos(a) * 0.1, -0.95 + t * 1.9, Math.sin(a) * 0.1] as V3;
      }),
    []
  );
  return (
    <group rotation={[0, 0, 0.16]}>
      <Bob amp={0.05} speed={0.9}>
        <Part id="capsid">
          <InstancedBalls pts={capsomeres} r={0.09} c="#4d7a38" />
          <Ball p={[0, 0.98, 0]} r={0.3} c="#6d9a4e" o={0.85} s={[1, 0.45, 1]} seg={36} />
          <Ball p={[0, -0.98, 0]} r={0.3} c="#6d9a4e" o={0.85} s={[1, 0.45, 1]} seg={36} />
        </Part>
        <Part id="genome">
          <Tube pts={rna} r={0.032} c="#c9852a" seg={260} />
        </Part>
      </Bob>
    </group>
  );
};

/** Adenovirus: capsid khối cầu đa diện mịn phủ capsomere + 12 sợi gai ở đỉnh */
const Adenovirus: React.FC = () => {
  const bumps = useMemo(() => {
    const pts: V3[] = [];
    const N = 240;
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const rad = Math.sqrt(Math.max(0, 1 - y * y));
      const th = i * 2.39996;
      pts.push([Math.cos(th) * rad * 0.62, y * 0.62, Math.sin(th) * rad * 0.62]);
    }
    return pts;
  }, []);
  const vertices = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 0);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const seen = new Map<string, THREE.Vector3>();
    for (let i = 0; i < pos.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(pos, i).normalize();
      seen.set(v.toArray().map(n => n.toFixed(3)).join(','), v);
    }
    return [...seen.values()];
  }, []);
  return (
    <Bob amp={0.05} speed={0.8} phase={2}>
      <Part id="capsid">
        <SoftIcosa r={0.64} c="#3d7fa8" o={0.88} />
        <InstancedBalls pts={bumps} r={0.068} c="#5b96bc" />
      </Part>
      <Part id="genome">
        <Tube
          pts={Array.from({ length: 40 }, (_, i) => {
            const t = (i / 40) * Math.PI * 2;
            return [Math.sin(t * 3) * 0.3, Math.sin(t * 5) * 0.28, Math.cos(t * 4) * 0.3] as V3;
          })}
          r={0.035}
          c="#e05252"
          closed
          seg={220}
        />
      </Part>
      <Part id="fibre">
        {vertices.map((v, i) => (
          <group key={i}>
            <Rod a={[v.x * 0.6, v.y * 0.6, v.z * 0.6]} b={[v.x * 0.98, v.y * 0.98, v.z * 0.98]} r={0.02} c="#e87a3c" />
            <Ball p={[v.x * 1.04, v.y * 1.04, v.z * 1.04]} r={0.075} c="#d98a3c" s={[1, 1.25, 1]} seg={20} />
          </group>
        ))}
      </Part>
    </Bob>
  );
};

/** Virus cúm: vỏ ngoài bán trong + gai + 8 đoạn RNA xoắn riêng (kiểu xoắn) */
const Influenza: React.FC = () => {
  const spikes = useMemo(() => {
    const rnd = seeded(334455);
    return Array.from({ length: 72 }, () => {
      const v = new THREE.Vector3().randomDirection();
      // dùng rnd để ổn định hướng gai giữa các lần tải
      v.x += (rnd() - 0.5) * 0.2;
      return v.normalize();
    });
  }, []);
  const segments = useMemo(
    () =>
      Array.from({ length: 8 }, (_, s) => {
        const cx = -0.3 + (s % 4) * 0.2;
        const cy = s < 4 ? 0.22 : -0.22;
        const pts: V3[] = Array.from({ length: 26 }, (_, i) => {
          const t = i / 25;
          const a = t * Math.PI * 5 + s;
          return [cx + (t - 0.5) * 0.34, cy + Math.cos(a) * 0.055, Math.sin(a) * 0.055] as V3;
        });
        return pts;
      }),
    []
  );
  return (
    <Bob amp={0.05} speed={0.85} phase={4}>
      <Part id="envelope">
        <Ball r={0.68} c="#c97b8e" o={0.42} seg={56} />
        <Ball r={0.72} c="#e3b3c2" o={0.18} seg={48} />
      </Part>
      <Part id="capsid">
        {segments.map((pts, s) => (
          <InstancedBalls key={s} pts={pts.filter((_, i) => i % 3 === 0)} r={0.045} c="#5b96bc" o={0.9} />
        ))}
      </Part>
      <Part id="genome">
        {segments.map((pts, s) => (
          <Tube key={s} pts={pts} r={0.042} c="#b83a3a" seg={90} />
        ))}
      </Part>
      <Part id="spikes">
        {spikes.map((v, i) => (
          <group key={i}>
            <Rod a={[v.x * 0.64, v.y * 0.64, v.z * 0.64]} b={[v.x * 0.9, v.y * 0.9, v.z * 0.9]} r={0.02} c="#c9852a" />
            <Ball p={[v.x * 0.94, v.y * 0.94, v.z * 0.94]} r={0.066} c="#d9a441" s={[1, 1.3, 1]} seg={18} />
          </group>
        ))}
      </Part>
    </Bob>
  );
};

/** Đầu thể thực khuẩn chứa DNA cuộn (mờ dần khi DNA đã bơm ra) */
const PhageHead: React.FC<{ dnaRef?: React.RefObject<THREE.Group | null>; empty?: boolean }> = ({ dnaRef, empty }) => {
  const bumps = useMemo(() => {
    const pts: V3[] = [];
    const N = 150;
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const rad = Math.sqrt(Math.max(0, 1 - y * y));
      const th = i * 2.39996;
      pts.push([Math.cos(th) * rad * 0.47, y * 0.47, Math.sin(th) * rad * 0.47]);
    }
    return pts;
  }, []);
  return (
  <group>
    <SoftIcosa r={0.48} c="#3d8fae" o={empty ? 0.45 : 0.6} />
    <InstancedBalls pts={bumps} r={0.052} c="#5ba8c4" o={empty ? 0.5 : 0.85} />
    <group ref={dnaRef} scale={empty ? 0.15 : 1}>
      <Tube
        pts={Array.from({ length: 46 }, (_, i) => {
          const t = (i / 46) * Math.PI * 2;
          return [Math.sin(t * 3) * 0.26, Math.sin(t * 5 + 1) * 0.26, Math.cos(t * 4) * 0.26] as V3;
        })}
        r={0.045}
        c="#b83a3a"
        closed
        seg={260}
      />
    </group>
    {/* Cổ nối đầu – đuôi */}
    <mesh position={[0, -0.5, 0]}>
      <cylinderGeometry args={[0.16, 0.2, 0.16, 36]} />
      <M c="#2e7f96" r={0.45} />
    </mesh>
  </group>
  );
};

/** Thể thực khuẩn tĩnh (giai đoạn cấu tạo + virus mới thu nhỏ) */
const PhageStatic: React.FC<{ s?: number; empty?: boolean; plain?: boolean }> = ({ s = 1, empty, plain }) => {
  // plain: bản thu nhỏ ở chu kì nhân lên, không qua Part (Part capsid/tail chỉ hiện ở giai đoạn cấu tạo)
  const Wrap: React.FC<{ id: string; children: React.ReactNode }> = plain
    ? ({ children }) => <>{children}</>
    : ({ id, children }) => <Part id={id}>{children}</Part>;
  return (
  <group scale={s}>
    <Wrap id="capsid">
      <group position={[0, 0.72, 0]}>
        <PhageHead empty={empty} />
      </group>
    </Wrap>
    <Wrap id="genome">
      <Ball p={[0, 0.72, 0]} r={0.05} c="#e05252" o={0} seg={8} />
    </Wrap>
    <Wrap id="tail">
      {/* Bao đuôi: các vòng xếp chồng */}
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh key={i} position={[0, 0.14 - i * 0.07, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.095, 0.038, 14, 32]} />
          <M c="#2e7f96" r={0.45} />
        </mesh>
      ))}
      <mesh position={[0, -0.18, 0]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.85, 20]} />
        <M c="#226276" r={0.45} />
      </mesh>
      {/* Tấm đế bo tròn */}
      <mesh position={[0, -0.55, 0]}>
        <cylinderGeometry args={[0.24, 0.27, 0.09, 40]} />
        <M c="#2b6a7e" r={0.45} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map(i => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <Tube
            key={i}
            pts={[
              [Math.cos(a) * 0.18, -0.58, Math.sin(a) * 0.18],
              [Math.cos(a) * 0.5, -0.68, Math.sin(a) * 0.5],
              [Math.cos(a) * 0.62, -0.88, Math.sin(a) * 0.62],
              [Math.cos(a) * 0.56, -1.08, Math.sin(a) * 0.56],
            ]}
            r={0.022}
            c="#4d96ac"
            seg={48}
          />
        );
      })}
    </Wrap>
  </group>
  );
};

/**
 * Thể thực khuẩn xâm nhập theo pha (giai đoạn 1 hấp phụ, giai đoạn 2 xâm nhập).
 * Gốc toạ độ local tại tấm đế; vi khuẩn có mặt trên tại y≈1.05 (toạ độ thế giới).
 */
const PhageMechanism: React.FC<{ stage: number }> = ({ stage }) => {
  const phage = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const sheath = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const fibres = useRef<THREE.Group>(null);
  const headDna = useRef<THREE.Group>(null);
  const dnaMesh = useRef<THREE.Mesh>(null);

  const dnaGeo = useMemo(() => {
    const pts: V3[] = [
      [0, 1.24, 0], [0, 0.75, 0], [0, 0.25, 0], [0, -0.2, 0.02], [-0.08, -0.55, 0.06],
      [-0.42, -0.78, 0.1], [-0.85, -0.62, 0.02], [-1.2, -0.85, -0.08], [-1.5, -0.6, 0],
    ];
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
    return new THREE.TubeGeometry(curve, 220, 0.056, 14, false);
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const g = phage.current;
    if (!g) return;
    if (stage === 1) {
      // Hấp phụ: hạ dần xuống, sợi đuôi xoè bám thành, chưa co bao đuôi
      const k = (Math.sin(t * 0.55 - Math.PI / 2) + 1) / 2;
      const e = k * k * (3 - 2 * k);
      g.position.y = THREE.MathUtils.lerp(1.5, 1.14, e);
      if (fibres.current) fibres.current.scale.set(0.82 + e * 0.3, 0.85 + e * 0.25, 0.82 + e * 0.3);
      if (head.current) head.current.position.y = 1.24;
      if (sheath.current) sheath.current.scale.y = 1;
      if (core.current) core.current.visible = false;
      if (dnaMesh.current) dnaMesh.current.visible = false;
      if (headDna.current) headDna.current.scale.setScalar(1);
      return;
    }
    // Xâm nhập: vòng lặp 9 giây theo đúng thứ tự cơ chế
    const lt = t % 9;
    const attach = smooth(lt, 0, 1.2); // sợi đuôi bám + tấm đế hạ sát thành
    const press = smooth(lt, 1.2, 2.1); // tấm đế áp sát thành
    const contract = smooth(lt, 2.1, 3.7); // bao đuôi co lại, đầu hạ xuống
    const pierce = smooth(lt, 3.7, 4.5); // ống lõi xuyên thành
    const inject = smooth(lt, 4.5, 7.0); // DNA qua ống đuôi vào tế bào
    const reset = smooth(lt, 8.1, 9.0); // vỏ rỗng nhấc lên, vòng mới bắt đầu

    const baseY = THREE.MathUtils.lerp(1.62, 1.14, attach) - press * 0.03 + reset * 0.55;
    g.position.y = baseY;
    if (fibres.current) {
      const spread = 0.82 + attach * 0.3;
      fibres.current.scale.set(spread, 0.85 + attach * 0.25, spread);
    }
    if (head.current) head.current.position.y = 1.24 - contract * 0.4;
    if (sheath.current) sheath.current.scale.y = 1 - contract * 0.52;
    if (core.current) {
      const len = pierce * 0.85 * (1 - reset);
      core.current.visible = len > 0.02;
      core.current.scale.y = Math.max(0.001, len);
      core.current.position.y = -len / 2;
    }
    if (dnaMesh.current) {
      const frac = inject * (1 - reset);
      dnaMesh.current.visible = frac > 0.01;
      const idx = dnaGeo.index;
      if (idx) dnaGeo.setDrawRange(0, Math.floor(idx.count * frac));
    }
    if (headDna.current) headDna.current.scale.setScalar(Math.max(0.12, 1 - inject * 0.88 + reset * 0.88));
  });

  return (
    <group ref={phage} position={[0.35, 1.62, 0]}>
      <Part id="phage">
        <group ref={head} position={[0, 1.24, 0]}>
          <PhageHead dnaRef={headDna} />
        </group>
        {/* Bao đuôi vòng xếp chồng, co ngắn khi xâm nhập */}
        <group ref={sheath} position={[0, 0.02, 0]}>
          {Array.from({ length: 9 }).map((_, i) => (
            <mesh key={i} position={[0, 0.08 + i * 0.085, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.1, 0.042, 14, 32]} />
              <M c="#2e7f96" r={0.45} />
            </mesh>
          ))}
        </group>
        {/* Ống lõi xuyên thành */}
        <mesh ref={core} visible={false}>
          <cylinderGeometry args={[0.038, 0.03, 1, 20]} />
          <M c="#226276" r={0.4} />
        </mesh>
        {/* Tấm đế */}
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.25, 0.28, 0.1, 44]} />
          <M c="#2b6a7e" r={0.45} />
        </mesh>
        {/* Sợi đuôi bám thành tế bào */}
        <group ref={fibres}>
          {[0, 1, 2, 3, 4, 5].map(i => {
            const a = (i / 6) * Math.PI * 2 + 0.26;
            return (
              <Tube
                key={i}
                pts={[
                  [Math.cos(a) * 0.2, -0.03, Math.sin(a) * 0.2],
                  [Math.cos(a) * 0.48, -0.09, Math.sin(a) * 0.48],
                  [Math.cos(a) * 0.6, -0.18, Math.sin(a) * 0.6],
                  [Math.cos(a) * 0.58, -0.3, Math.sin(a) * 0.58],
                ]}
                r={0.024}
                c="#4d96ac"
                seg={48}
              />
            );
          })}
        </group>
      </Part>
      <Part id="viral_dna">
        <mesh ref={dnaMesh} geometry={dnaGeo} visible={false}>
          <M c="#b83a3a" r={0.4} e={0.35} />
        </mesh>
      </Part>
    </group>
  );
};

/** Tế bào vi khuẩn vật chủ mềm, cắt mở nhẹ */
const Bacterium: React.FC<{ burst: boolean; stage: number }> = ({ burst, stage }) => {
  const ribos = useMemo(() => {
    const rnd = seeded(667788);
    return Array.from({ length: 60 }, () => [(rnd() - 0.5) * 3.4, (rnd() - 0.5) * 1.3, (rnd() - 0.5) * 1.1] as V3);
  }, []);
  return (
    <Part id="bacterium">
      <group scale={burst ? 1.07 : 1}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[1.12, 2.3, 24, 56]} />
          <M c="#4d7a38" o={burst ? 0.16 : 0.38} r={0.6} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[1.02, 2.3, 24, 56]} />
          <M c="#6d9a4e" o={burst ? 0.12 : 0.3} r={0.6} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.94, 2.3, 20, 48]} />
          <M c="#eef3d8" o={0.3} r={0.7} />
        </mesh>
        {stage !== 6 && (
          <Tube
            pts={Array.from({ length: 60 }, (_, i) => {
              const t = (i / 60) * Math.PI * 2;
              return [Math.sin(t * 3) * 1.15, Math.sin(t * 5 + 1) * 0.42, Math.cos(t * 4) * 0.38] as V3;
            })}
            r={0.038}
            c="#3c8f2e"
            o={0.9}
            closed
            seg={300}
          />
        )}
        <InstancedBalls pts={ribos} r={0.04} c="#7fa8c9" />
      </group>
    </Part>
  );
};

const Scene: ModelDef['Scene'] = ({ stage }) => {
  const burst = stage === 5;
  return (
    <group>
      {/* -------- Giai đoạn 0: cấu tạo và hình dạng virus -------- */}
      <Damp s={stage === 0 ? 1 : 0}>
        <group position={[-3.15, 0.05, 0]} scale={1.18}>
          <Tmv />
        </group>
        <group position={[-1.05, 0.05, 0]} scale={1.18}>
          <Adenovirus />
        </group>
        <group position={[1.15, 0.05, 0]} scale={1.18}>
          <Influenza />
        </group>
        <group position={[3.2, -0.15, 0]}>
          <Bob amp={0.05} speed={0.8} phase={6}>
            <PhageStatic s={1.18} />
          </Bob>
        </group>
      </Damp>

      {/* -------- Chu kì nhân lên -------- */}
      <Damp s={stage >= 1 ? 1 : 0}>
        <Bacterium burst={burst} stage={stage} />

        {(stage === 1 || stage === 2) && <PhageMechanism stage={stage} />}

        {/* Vỏ rỗng còn lại bên ngoài ở các giai đoạn sau */}
        {stage >= 3 && stage <= 5 && (
          <group position={[2.35, 1.85, -0.4]} rotation={[0, 0, 0.5]}>
            <Part id="phage">
              <PhageStatic s={0.72} empty plain />
            </Part>
          </group>
        )}

        <Part id="viral_dna">
          {(stage === 3 || stage === 4) &&
            [0, 1, 2].map(i => (
              <group key={i} position={[-1.15 + i * 1.05, -0.35 + (i % 2) * 0.55, 0.35]}>
                <Tube
                  pts={Array.from({ length: 30 }, (_, k) => {
                    const t = (k / 30) * Math.PI * 2;
                    return [Math.sin(t * 3 + i) * 0.34, Math.sin(t * 5) * 0.2, Math.cos(t * 4) * 0.18] as V3;
                  })}
                  r={0.045}
                  c="#b83a3a"
                  closed
                  seg={160}
                />
              </group>
            ))}
        </Part>

        <Part id="parts">
          {Array.from({ length: 9 }).map((_, i) => (
            <Bob key={i} amp={0.06} speed={1.6 + i * 0.15} phase={i}>
              <group position={[-1.5 + (i % 5) * 0.72, i < 5 ? 0.5 : -0.62, 0.15]}>
                <SoftIcosa r={0.15} c="#5b96bc" o={0.9} />
              </group>
            </Bob>
          ))}
        </Part>

        <Part id="virions">
          {Array.from({ length: 7 }).map((_, i) => {
            const inside: V3 = [-1.5 + (i % 4) * 0.95, i < 4 ? 0.32 : -0.5, 0.1];
            const a = (i / 7) * Math.PI * 2;
            const out: V3 = [Math.cos(a) * 3.1, Math.sin(a) * 2.0, 0.3];
            return (
              <Damp key={i} to={burst ? out : inside} rot={[0, 0, burst ? a - Math.PI / 2 : 0]} speed={1.4}>
                <PhageStatic s={0.62} plain />
              </Damp>
            );
          })}
        </Part>

        <Part id="prophage">
          <group position={[0, 0, 0.25]}>
            <Ring R={0.78} r={0.055} c="#3c8f2e" rot={[0.35, 0, 0]} />
            <mesh rotation={[0.35, 0, 0]}>
              <torusGeometry args={[0.78, 0.085, 16, 48, 1.0]} />
              <M c="#dd6fa8" e={0.4} r={0.45} />
            </mesh>
          </group>
        </Part>
      </Damp>

      <Tag show={stage === 0} p={[-3.15, -1.5, 0]} tone="slate">Xoắn – khảm thuốc lá</Tag>
      <Tag show={stage === 0} p={[-1.05, -1.5, 0]} tone="slate">Khối – Adenovirus</Tag>
      <Tag show={stage === 0} p={[1.15, -1.5, 0]} tone="slate">Xoắn – virus cúm (có vỏ ngoài)</Tag>
      <Tag show={stage === 0} p={[3.2, -1.5, 0]} tone="slate">Hỗn hợp – thể thực khuẩn</Tag>
      <Tag show={stage === 0} p={[0, 2.35, 0]} tone="sky">Mọi virus đều có: lõi nucleic acid + vỏ capsid</Tag>

      {/* Nhãn chính giai đoạn cấu tạo: mỗi virus 2–3 nhãn; nhãn phụ hiện khi bấm chọn bộ phận */}
      <Label id="capsid" p={[-3.95, 0.75, 0]} anchor={[-3.35, 0.45, 0.15]} />
      <Label id="genome" p={[-3.95, -0.55, 0]} anchor={[-3.25, -0.6, 0.1]} />
      <Label id="capsid" p={[-1.75, 1.25, 0]} anchor={[-1.3, 0.6, 0.2]} />
      <Label id="fibre" p={[-0.2, 1.3, 0.3]} anchor={[-0.45, 0.65, 0.3]} />
      <Label id="genome" p={[-1.05, -1.05, 0.3]} anchor={[-1.05, -0.35, 0.3]} onlySelected />
      <Label id="envelope" p={[1.0, 1.9, 0]} anchor={[0.85, 0.65, 0.25]} />
      <Label id="spikes" p={[2.2, 0.75, 0.3]} anchor={[1.85, 0.4, 0.3]} />
      <Label id="genome" p={[1.15, -1.05, 0.4]} anchor={[1.1, -0.3, 0.45]} />
      <Label id="capsid" p={[0.35, -0.75, 0.5]} anchor={[0.8, -0.15, 0.45]} onlySelected />
      <Label id="capsid" p={[4.15, 1.35, 0]} anchor={[3.45, 0.75, 0.15]} />
      <Label id="tail" p={[4.2, -0.6, 0]} anchor={[3.55, -0.5, 0.15]} />
      <Label id="genome" p={[2.45, 1.15, 0.3]} anchor={[3.0, 0.65, 0.2]} onlySelected />

      <Label id="bacterium" p={[-2.35, -1.35, 0]} anchor={[-1.9, -0.8, 0.4]} />
      <Label id="phage" p={stage >= 3 ? [3.45, 2.7, 0] : [1.85, 2.85, 0]} anchor={stage >= 3 ? [2.45, 2.05, 0] : [0.55, 2.35, 0.2]} />
      <Label id="viral_dna" p={stage === 2 ? [-1.35, 0.75, 0.4] : [-2.35, -0.5, 0.4]} anchor={stage === 2 ? [-0.55, 0.35, 0.3] : [-1.15, -0.35, 0.4]} />
      <Label id="parts" p={[1.65, 1.05, 0]} anchor={[1.35, 0.55, 0.2]} />
      <Label id="virions" p={burst ? [2.7, 2.3, 0] : [1.85, 1.05, 0]} anchor={burst ? [2.9, 1.6, 0.2] : [1.4, 0.4, 0.2]} />
      <Label id="prophage" p={[0, 1.25, 0.3]} anchor={[0.35, 0.72, 0.4]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'm24_virus',
  titleVi: 'Cấu tạo virus và quá trình nhân lên',
  titleEn: 'Virus structure and replication',
  source: 'SGK Sinh học 10 KNTT – Bài 24, tr. 141–144',
  parts,
  stages: [
    { titleVi: 'Cấu tạo và hình dạng virus', titleEn: 'Virus structure and shapes', descVi: 'Mọi virus gồm lõi nucleic acid và vỏ capsid; một số có vỏ ngoài với gai glycoprotein. Ba kiểu cấu trúc: xoắn (khảm thuốc lá; virus cúm có nucleocapsid xoắn trong vỏ ngoài, 8 đoạn RNA), khối (Adenovirus, có sợi gai), hỗn hợp (thể thực khuẩn – đầu khối, đuôi xoắn). Kích thước 20–300 nm. Bấm vào từng bộ phận để xem thêm nhãn phụ.', descEn: 'All viruses have a nucleic acid core and a capsid; some have an envelope with spikes. Three structural types: helical (tobacco mosaic virus; influenza virus, whose helical nucleocapsid sits inside an envelope), polyhedral (adenovirus) and complex (bacteriophages). Size: 20–300 nm.' },
    { titleVi: '(1) Hấp phụ', titleEn: '(1) Attachment', descVi: 'Virus bám vào tế bào chủ nhờ gai glycoprotein/protein bề mặt tương tác đặc hiệu với thụ thể (như chìa khoá – ổ khoá). Thể thực khuẩn dùng sợi đuôi bám vào thành tế bào vi khuẩn.', descEn: 'The virus binds specific receptors on the host cell (lock and key). A bacteriophage grips the bacterial wall with its tail fibres.' },
    { titleVi: '(2) Xâm nhập', titleEn: '(2) Penetration', descVi: 'Sợi đuôi bám thành, tấm đế áp sát, bao đuôi co lại đẩy ống lõi xuyên thành, DNA được bơm qua ống đuôi vào tế bào; vỏ protein rỗng ở lại bên ngoài.', descEn: 'Tail fibres grip the wall, the baseplate presses down, the sheath contracts and drives the core tube through the wall; DNA is injected through the tail tube and the empty protein shell stays outside.' },
    { titleVi: '(3) Tổng hợp', titleEn: '(3) Synthesis', descVi: 'DNA virus thu hút enzyme của tế bào phiên mã, dịch mã tạo protein virus và nhân bản vật chất di truyền.', descEn: 'Viral DNA uses host enzymes to make viral proteins and copies of its genome.' },
    { titleVi: '(4) Lắp ráp', titleEn: '(4) Assembly', descVi: 'Lắp lõi nucleic acid vào vỏ protein tạo hạt virus hoàn chỉnh.', descEn: 'Nucleic acid is packed into protein coats to form complete virions.' },
    { titleVi: '(5) Giải phóng – chu kì sinh tan', titleEn: '(5) Release – lytic cycle', descVi: 'Virus thoát ra khỏi tế bào chủ, phá vỡ tế bào.', descEn: 'New viruses leave the host cell, bursting it.' },
    { titleVi: 'Chu kì tiềm tan', titleEn: 'Lysogenic cycle', descVi: 'DNA virus tích hợp vào hệ gene tế bào chủ, nhân lên cùng sự phân chia của tế bào; khi gặp stress, DNA virus tách ra, gene được biểu hiện → chuyển sang sinh tan.', descEn: 'Viral DNA joins the host genome and is copied with it; under stress it leaves and the lytic cycle begins.' },
  ],
  Scene,
  camera: [0.1, 0.7, 9.6],
  theme: 'daylight',
  autoRotate: false,
};
export default def;
