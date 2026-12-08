import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ModelDef, Part, Label, M, Ball, Rod, Tube, Damp, Bob, Tag, Ring, kf, kfV3, clamp01, smootherstep } from '../engine';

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
  { id: 'phage', nameVi: 'Thể thực khuẩn', nameEn: 'Bacteriophage', ipa: '/bækˈtɪəriəfeɪdʒ/', color: '#3d7fa8', stages: [0, 1, 2, 3, 4, 5], descVi: 'Virus kí sinh ở vi khuẩn. Khi xâm nhập: sợi đuôi bám thành, tấm đế áp sát, bao đuôi co, ống lõi xuyên thành, DNA được bơm vào, vỏ rỗng ở lại bên ngoài.', descEn: 'A virus that infects bacteria. On entry its tail fibres grip the wall, the baseplate presses down, the sheath contracts, the core tube pierces the wall and DNA is injected, leaving an empty shell outside.' },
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
    for (let i = 0; i < 210; i++) {
      const t = i / 210;
      const a = t * Math.PI * 2 * 15;
      const x = Math.cos(a) * 0.27, y = -0.98 + t * 1.96, z = Math.sin(a) * 0.27;
      // Cắt mở cửa sổ phía trước giữa thân để thấy sợi RNA xoắn ở trục
      if (z > 0.13 && Math.abs(y) < 0.58) continue;
      pts.push([x, y, z]);
    }
    return pts;
  }, []);
  const rna = useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => {
        const t = i / 59;
        const a = t * Math.PI * 2 * 15;
        return [Math.cos(a) * 0.11, -0.98 + t * 1.96, Math.sin(a) * 0.11] as V3;
      }),
    []
  );
  return (
    <group rotation={[0, 0, 0.16]}>
      <Bob amp={0.05} speed={0.9}>
        <Part id="capsid">
          <InstancedBalls pts={capsomeres} r={0.092} c="#4d7a38" />
          <mesh position={[0, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.24, 0.075, 16, 36]} />
            <M c="#5d8a42" r={0.5} />
          </mesh>
          <mesh position={[0, -1.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.24, 0.075, 16, 36]} />
            <M c="#5d8a42" r={0.5} />
          </mesh>
        </Part>
        <Part id="genome">
          <Tube pts={rna} r={0.045} c="#b85a1e" seg={300} />
          <InstancedBalls pts={rna.filter((_, i) => i % 3 === 0)} r={0.052} c="#d98a3c" />
          {/* Đầu sợi RNA thò ra ở đỉnh ống */}
          <Tube pts={[[0.05, 0.95, 0.05], [0.16, 1.18, 0.1], [0.3, 1.24, 0.02]]} r={0.04} c="#b85a1e" seg={40} />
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
        <SoftIcosa r={0.64} c="#35708f" o={0.9} />
        <InstancedBalls pts={bumps} r={0.075} c="#5b96bc" />
        {/* Đế penton lớn ở 12 đỉnh, nơi sợi gai mọc ra */}
        {vertices.map((v, i) => (
          <Ball key={i} p={[v.x * 0.63, v.y * 0.63, v.z * 0.63]} r={0.13} c="#2e6a8a" seg={24} />
        ))}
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
            <Rod a={[v.x * 0.62, v.y * 0.62, v.z * 0.62]} b={[v.x * 1.08, v.y * 1.08, v.z * 1.08]} r={0.024} c="#c96a2e" />
            {/* Đầu chùy 3 thùy của sợi gai */}
            <Ball p={[v.x * 1.16, v.y * 1.16, v.z * 1.16]} r={0.085} c="#d98a3c" seg={22} />
            <Ball p={[v.x * 1.16 + 0.07, v.y * 1.16 + 0.05, v.z * 1.16]} r={0.058} c="#e8a65b" seg={18} />
            <Ball p={[v.x * 1.16 - 0.06, v.y * 1.16 - 0.04, v.z * 1.16 + 0.05]} r={0.058} c="#e8a65b" seg={18} />
          </group>
        ))}
      </Part>
    </Bob>
  );
};

/** Virus cúm: vỏ ngoài bán trong cắt mở phía trước, gai HA/NA, 8 đoạn RNA kiểu 7+1 */
const Influenza: React.FC = () => {
  const spikes = useMemo(() => {
    const rnd = seeded(334455);
    return Array.from({ length: 76 }, () => {
      const v = new THREE.Vector3().randomDirection();
      v.x += (rnd() - 0.5) * 0.2;
      return v.normalize();
    });
  }, []);
  // 8 đoạn nucleocapsid xoắn: 7 đoạn quanh + 1 đoạn giữa (đúng cấu trúc virus cúm A), dài ngắn khác nhau
  const segments = useMemo(
    () =>
      Array.from({ length: 8 }, (_, sIdx) => {
        const cx = sIdx === 0 ? 0 : Math.cos(((sIdx - 1) / 7) * Math.PI * 2) * 0.33;
        const cy = sIdx === 0 ? 0 : Math.sin(((sIdx - 1) / 7) * Math.PI * 2) * 0.33;
        const len = 0.62 + ((sIdx * 37) % 5) * 0.09;
        const pts: V3[] = Array.from({ length: 30 }, (_, i) => {
          const t = i / 29;
          const a = t * Math.PI * 6 + sIdx * 1.7;
          return [cx + Math.cos(a) * 0.05, cy + Math.sin(a) * 0.05, (t - 0.5) * len + 0.08] as V3;
        });
        return pts;
      }),
    []
  );
  const shellGeo = useMemo(() => new THREE.SphereGeometry(0.7, 64, 44, 1.15, Math.PI * 2 - 1.15), []);
  return (
    <Bob amp={0.05} speed={0.85} phase={4}>
      <Part id="envelope">
        <mesh geometry={shellGeo} rotation={[0, 0.55, 0]} raycast={() => null}>
          <M c="#c97b8e" o={0.4} r={0.55} side={THREE.DoubleSide} />
        </mesh>
        <Ball r={0.74} c="#e3b3c2" o={0.14} seg={48} />
        {/* Vành cắt vỏ ngoài */}
        <mesh position={[0, 0, 0.42]} rotation={[0.1, 0.25, 0]}>
          <torusGeometry args={[0.56, 0.045, 16, 56]} />
          <M c="#b86a80" o={0.9} r={0.5} />
        </mesh>
        {/* Protein M2 nhỏ trên vỏ */}
        {spikes.filter((_, i) => i % 13 === 0).map((v, i) => (
          <Ball key={i} p={[v.x * 0.7, v.y * 0.7, v.z * 0.7]} r={0.045} c="#7a5fb8" seg={16} />
        ))}
      </Part>
      <Part id="capsid">
        {segments.map((pts, sIdx) => (
          <InstancedBalls key={sIdx} pts={pts.filter((_, i) => i % 2 === 0)} r={0.05} c="#4a86b0" o={0.95} />
        ))}
      </Part>
      <Part id="genome">
        {segments.map((pts, sIdx) => (
          <Tube key={sIdx} pts={pts} r={0.04} c="#a83232" seg={110} />
        ))}
      </Part>
      <Part id="spikes">
        {spikes.map((v, i) => {
          const isNA = i % 4 === 3; // gai NA hình nấm, ít hơn gai HA
          return (
            <group key={i}>
              <Rod a={[v.x * 0.66, v.y * 0.66, v.z * 0.66]} b={[v.x * 0.92, v.y * 0.92, v.z * 0.92]} r={0.021} c={isNA ? '#8a6a9e' : '#b87a1e'} />
              {isNA ? (
                <>
                  <Ball p={[v.x * 0.98, v.y * 0.98, v.z * 0.98]} r={0.062} c="#a87fb8" seg={18} />
                  <Ball p={[v.x * 0.98 + 0.055, v.y * 0.98 + 0.04, v.z * 0.98]} r={0.045} c="#b894c8" seg={16} />
                  <Ball p={[v.x * 0.98 - 0.05, v.y * 0.98 - 0.045, v.z * 0.98 + 0.04]} r={0.045} c="#b894c8" seg={16} />
                </>
              ) : (
                <Ball p={[v.x * 0.97, v.y * 0.97, v.z * 0.97]} r={0.066} c="#d9a441" s={[1, 1.35, 1]} seg={18} />
              )}
            </group>
          );
        })}
      </Part>
    </Bob>
  );
};

/** Đầu thể thực khuẩn chứa DNA cuộn (mờ dần khi DNA đã bơm ra) */
const PhageHead: React.FC<{ dnaScale?: number; empty?: boolean }> = ({ dnaScale = 1, empty }) => {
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
    <InstancedBalls pts={bumps} r={0.06} c="#5ba8c4" o={empty ? 0.5 : 0.9} />
    <group scale={empty ? 0.15 : dnaScale}>
      {[0, Math.PI].map((ph, k) => (
        <Tube
          key={k}
          pts={Array.from({ length: 46 }, (_, i) => {
            const t = (i / 46) * Math.PI * 2;
            return [Math.sin(t * 3 + ph) * 0.25, Math.sin(t * 5 + 1 + ph * 0.6) * 0.25, Math.cos(t * 4 + ph) * 0.25] as V3;
          })}
          r={0.04}
          c={k ? '#d96a5a' : '#a83232'}
          closed
          seg={260}
        />
      ))}
    </group>
    {/* Cổ nối đầu – đuôi + vòng collar */}
    <mesh position={[0, -0.5, 0]}>
      <cylinderGeometry args={[0.15, 0.2, 0.18, 36]} />
      <M c="#2e7f96" r={0.45} />
    </mesh>
    <mesh position={[0, -0.44, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.19, 0.05, 14, 36]} />
      <M c="#226276" r={0.45} />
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
      {/* Tấm đế bo tròn + gai ngắn quanh mép */}
      <mesh position={[0, -0.55, 0]} scale={[1, 0.32, 1]}>
        <sphereGeometry args={[0.27, 40, 28]} />
        <M c="#2b6a7e" r={0.45} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map(i => {
        const a = (i / 6) * Math.PI * 2 + 0.26;
        return <Rod key={i} a={[Math.cos(a) * 0.2, -0.58, Math.sin(a) * 0.2]} b={[Math.cos(a) * 0.3, -0.74, Math.sin(a) * 0.3]} r={0.02} c="#226276" />;
      })}
      {[0, 1, 2, 3, 4, 5].map(i => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <Tube
            key={i}
            pts={[
              [Math.cos(a) * 0.18, -0.58, Math.sin(a) * 0.18],
              [Math.cos(a) * 0.52, -0.66, Math.sin(a) * 0.52],
              [Math.cos(a) * 0.66, -0.9, Math.sin(a) * 0.66],
              [Math.cos(a) * 0.6, -1.12, Math.sin(a) * 0.6],
            ]}
            r={0.028}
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
 * Thể thực khuẩn GIỮ DANH TÍNH suốt timeline (không vòng lặp clock):
 * t0 ở hàng cấu tạo -> t0→1 trượt tới vi khuẩn, sợi đuôi xoè bám thành (hấp phụ)
 * -> t1→2 tấm đế áp sát, bao đuôi co, ống lõi xuyên thành, DNA bơm vào (xâm nhập)
 * -> t2→3 vỏ rỗng rời sang bên, t5→6 thu nhỏ mất. Gốc local tại tấm đế.
 */
const PhageTimeline: React.FC<{ t: number }> = ({ t }) => {
  const dnaGeo = useMemo(() => {
    const pts: V3[] = [
      [0, 1.24, 0], [0, 0.75, 0], [0, 0.25, 0], [0, -0.2, 0.02], [-0.08, -0.55, 0.06],
      [-0.42, -0.78, 0.1], [-0.85, -0.62, 0.02], [-1.2, -0.85, -0.08], [-1.5, -0.6, 0],
    ];
    const curve = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q)));
    return new THREE.TubeGeometry(curve, 220, 0.056, 14, false);
  }, []);
  const attach = smootherstep(clamp01(t)); // 0→1: tới nơi + sợi đuôi xoè bám
  const press = smootherstep(clamp01((t - 1) / 0.2)); // tấm đế áp sát thành
  const contract = smootherstep(clamp01((t - 1.2) / 0.35)); // bao đuôi co, đầu hạ
  const pierce = smootherstep(clamp01((t - 1.5) / 0.2)) * (1 - smootherstep(clamp01(t - 2))); // ống lõi xuyên rồi rút
  const inject = smootherstep(clamp01((t - 1.65) / 0.35)); // DNA qua ống đuôi
  const dnaFrac = inject * (1 - smootherstep(clamp01((t - 2) / 0.45)));
  React.useEffect(() => {
    const idx = dnaGeo.index;
    if (idx) dnaGeo.setDrawRange(0, Math.floor(idx.count * dnaFrac));
  }, [dnaGeo, dnaFrac]);
  const pos = kfV3(t, [[3.2, -0.85, 0], [0.35, 1.14, 0], [0.35, 1.14, 0], [2.35, 1.85, -0.4], [2.35, 1.85, -0.4], [2.35, 1.85, -0.4], [2.95, 2.35, -0.4]]);
  const coreLen = pierce * 0.85;
  return (
    <Damp exact to={[pos[0], pos[1] - press * 0.03, pos[2]]}
      s={kf(t, [1.12, 1, 1, 0.78, 0.78, 0.78, 0])}
      rot={[0, 0, kf(t, [0, 0, 0, 0.5, 0.5, 0.5, 0.5])]}>
      <Part id="phage">
        <group position={[0, 1.24 - contract * 0.4, 0]}>
          <PhageHead dnaScale={Math.max(0.12, 1 - inject * 0.88)} empty={t >= 3} />
        </group>
        {/* Bao đuôi vòng xếp chồng, co ngắn khi xâm nhập */}
        <group position={[0, 0.02, 0]} scale={[1, 1 - contract * 0.52, 1]}>
          {Array.from({ length: 9 }).map((_, i) => (
            <mesh key={i} position={[0, 0.08 + i * 0.085, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.1, 0.042, 14, 32]} />
              <M c="#2e7f96" r={0.45} />
            </mesh>
          ))}
        </group>
        {/* Ống lõi xuyên thành */}
        {coreLen > 0.02 && (
          <mesh position={[0, -coreLen / 2, 0]} scale={[1, coreLen, 1]}>
            <cylinderGeometry args={[0.038, 0.03, 1, 20]} />
            <M c="#226276" r={0.4} />
          </mesh>
        )}
        {/* Tấm đế bo tròn + gai ngắn bám thành */}
        <mesh position={[0, 0, 0]} scale={[1, 0.34, 1]}>
          <sphereGeometry args={[0.28, 44, 30]} />
          <M c="#2b6a7e" r={0.45} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map(i => {
          const a = (i / 6) * Math.PI * 2;
          return <Rod key={i} a={[Math.cos(a) * 0.2, -0.04, Math.sin(a) * 0.2]} b={[Math.cos(a) * 0.31, -0.2, Math.sin(a) * 0.31]} r={0.021} c="#226276" />;
        })}
        {/* Sợi đuôi bám thành tế bào */}
        <group scale={[0.82 + attach * 0.3, 0.85 + attach * 0.25, 0.82 + attach * 0.3]}>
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
                r={0.03}
                c="#4d96ac"
                seg={48}
              />
            );
          })}
        </group>
      </Part>
      <Part id="viral_dna">
        <mesh geometry={dnaGeo} visible={dnaFrac > 0.01}>
          <M c="#b83a3a" r={0.4} e={0.35} />
        </mesh>
      </Part>
    </Damp>
  );
};

/** Tế bào vi khuẩn vật chủ: hiện dần t0→1, vỡ ở giải phóng (t5), lành lại tiềm tan (t6) */
const Bacterium: React.FC<{ t: number }> = ({ t }) => {
  const ribos = useMemo(() => {
    const rnd = seeded(667788);
    return Array.from({ length: 60 }, () => [(rnd() - 0.5) * 3.4, (rnd() - 0.5) * 1.3, (rnd() - 0.5) * 1.1] as V3);
  }, []);
  return (
    <Part id="bacterium">
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[1.12, 2.3, 24, 56]} />
        <M c="#4d7a38" o={kf(t, [0.38, 0.38, 0.38, 0.38, 0.38, 0.16, 0.38])} r={0.6} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[1.02, 2.3, 24, 56]} />
        <M c="#6d9a4e" o={kf(t, [0.3, 0.3, 0.3, 0.3, 0.3, 0.12, 0.3])} r={0.6} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.94, 2.3, 20, 48]} />
        <M c="#eef3d8" o={0.3} r={0.7} />
      </mesh>
      {/* DNA vi khuẩn mờ dần khi DNA virus tích hợp thành vòng tiềm tan */}
      <Tube
        pts={Array.from({ length: 60 }, (_, i) => {
          const u = (i / 60) * Math.PI * 2;
          return [Math.sin(u * 3) * 1.15, Math.sin(u * 5 + 1) * 0.42, Math.cos(u * 4) * 0.38] as V3;
        })}
        r={0.038}
        c="#3c8f2e"
        o={kf(t, [0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0])}
        closed
        seg={300}
      />
      <InstancedBalls pts={ribos} r={0.045} c="#7fa8c9" />
      {/* Lông pili ngắn quanh thành + roi xoắn ở đầu trái */}
      {Array.from({ length: 26 }).map((_, i) => {
        const a = i * 2.39996;
        const x = -1.9 + ((i * 53) % 38) / 10;
        const y = Math.cos(a) * 1.08, z = Math.sin(a) * 1.08;
        return <Rod key={i} a={[x, y * 0.92, z * 0.92]} b={[x + 0.06, y * 1.22, z * 1.22]} r={0.016} c="#5d8a42" o={0.8} />;
      })}
      <Tube
        pts={Array.from({ length: 30 }, (_, i) => {
          const u = i / 29;
          return [-2.25 - u * 1.15, Math.sin(u * Math.PI * 5) * 0.22 - u * 0.25, Math.cos(u * Math.PI * 5) * 0.18] as V3;
        })}
        r={0.03} c="#4d7a38" o={0.9} seg={110}
      />
    </Part>
  );
};

const Scene: ModelDef['Scene'] = ({ t }) => {
  const w0 = kf(t, [1, 0]); // hàng cấu tạo co trượt ra khi phage tới vi khuẩn
  const out = (dx: number, dy: number): V3 => [dx * (1 - w0), dy * (1 - w0), 0];
  return (
    <group>
      {/* -------- Cấu tạo: 3 virus co trượt ra, phage trượt tới vi khuẩn -------- */}
      <Damp exact s={w0} to={out(-1.3, 0.35)}>
        <group position={[-3.15, 0.05, 0]} scale={1.3}><Tmv /></group>
      </Damp>
      <Damp exact s={w0} to={out(-0.5, 0.7)}>
        <group position={[-1.05, 0.05, 0]} scale={1.3}><Adenovirus /></group>
      </Damp>
      <Damp exact s={w0} to={out(0.6, 0.7)}>
        <group position={[1.15, 0.05, 0]} scale={1.3}><Influenza /></group>
      </Damp>

      {/* Vi khuẩn hiện dần, phồng vỡ lúc giải phóng rồi lành lại */}
      <Damp exact s={kf(t, [0, 1, 1, 1, 1, 1.07, 1])}>
        <Bacterium t={t} />
      </Damp>

      {/* Phage giữ danh tính: cấu tạo -> hấp phụ -> xâm nhập -> vỏ rỗng */}
      <PhageTimeline t={t} />

      {/* DNA virus nhân bản hiện dần ở tổng hợp, co vào vỏ ở lắp ráp */}
      <Part id="viral_dna">
        {[0, 1, 2].map(i => {
          const sc = smootherstep(clamp01((t - 2.1 - i * 0.12) / 0.55)) *
            (1 - smootherstep(clamp01((t - 3.3 - i * 0.08) / 0.5)));
          return (
            <Damp key={i} exact to={[-1.15 + i * 1.05, -0.35 + (i % 2) * 0.55, 0.35]} s={sc}>
              <Tube
                pts={Array.from({ length: 30 }, (_, k) => {
                  const u = (k / 30) * Math.PI * 2;
                  return [Math.sin(u * 3 + i) * 0.34, Math.sin(u * 5) * 0.2, Math.cos(u * 4) * 0.18] as V3;
                })}
                r={0.045}
                c="#b83a3a"
                closed
                seg={160}
              />
            </Damp>
          );
        })}
      </Part>

      {/* Bộ phận virus mới hiện dần từng hạt (tổng hợp), co mất khi lắp ráp */}
      <Part id="parts">
        {Array.from({ length: 9 }).map((_, i) => {
          const sc = smootherstep(clamp01((t - 2.15 - i * 0.07) / 0.55)) *
            (1 - smootherstep(clamp01((t - 3.2 - i * 0.05) / 0.5)));
          return (
            <Damp key={i} exact to={[-1.5 + (i % 5) * 0.72, i < 5 ? 0.5 : -0.62, 0.15]} s={sc}>
              <Bob amp={0.06} speed={1.6 + i * 0.15} phase={i}>
                <SoftIcosa r={0.15} c="#5b96bc" o={0.9} />
              </Bob>
            </Damp>
          );
        })}
      </Part>

      {/* Virus mới lắp ráp hiện dần trong tế bào -> thoát ra -> bay xa mất (tiềm tan) */}
      <Part id="virions">
        {Array.from({ length: 7 }).map((_, i) => {
          const inside: V3 = [-1.5 + (i % 4) * 0.95, i < 4 ? 0.32 : -0.5, 0.1];
          const a = (i / 7) * Math.PI * 2;
          const outP: V3 = [Math.cos(a) * 3.1, Math.sin(a) * 2.0, 0.3];
          const far: V3 = [Math.cos(a) * 4.1, Math.sin(a) * 2.7, 0.3];
          const appear = smootherstep(clamp01((t - 3.2 - i * 0.08) / 0.55)) *
            (1 - smootherstep(clamp01((t - 5.3) / 0.7)));
          return (
            <Damp key={i} exact
              to={kfV3(t, [inside, inside, inside, inside, inside, outP, far])}
              rot={[0, 0, kf(t, [0, 0, 0, 0, 0, a - Math.PI / 2, a - Math.PI / 2])]}
              s={appear}>
              <PhageStatic s={0.62} plain />
            </Damp>
          );
        })}
      </Part>

      {/* DNA tích hợp vòng tiềm tan hiện dần */}
      <Part id="prophage">
        <Damp exact to={[0, 0, 0.25]} s={smootherstep(clamp01((t - 5.25) / 0.65))}>
          <Ring R={0.78} r={0.055} c="#3c8f2e" rot={[0.35, 0, 0]} />
          <mesh rotation={[0.35, 0, 0]}>
            <torusGeometry args={[0.78, 0.085, 16, 48, 1.0]} />
            <M c="#dd6fa8" e={0.4} r={0.45} />
          </mesh>
        </Damp>
      </Part>

      <Tag show={t < 0.35} p={[-3.15, -1.72, 0]} tone="slate">Xoắn – khảm thuốc lá</Tag>
      <Tag show={t < 0.35} p={[-1.05, -2.12, 0]} tone="slate">Khối – Adenovirus</Tag>
      <Tag show={t < 0.35} p={[1.15, -1.72, 0]} tone="slate">Xoắn – virus cúm (có vỏ ngoài)</Tag>
      <Tag show={t < 0.35} p={[3.2, -2.12, 0]} tone="slate">Hỗn hợp – thể thực khuẩn</Tag>
      <Tag show={t < 0.35} p={[0, 2.62, 0]} tone="sky">Mọi virus đều có: lõi nucleic acid + vỏ capsid</Tag>

      {/* Nhãn bám cấu trúc theo t */}
      <Label id="capsid" p={kfV3(t, [[-4.05, 1.05, 0], [-3.6, 0.5, 0]])} anchor={kfV3(t, [[-3.4, 0.75, 0.15], [-3.4, 0.3, 0.15]])} />
      <Label id="genome" p={kfV3(t, [[-4.05, -0.85, 0], [-3.6, -0.2, 0]])} anchor={kfV3(t, [[-3.2, -0.35, 0.25], [-3.3, -0.25, 0.1]])} />
      <Label id="capsid" p={kfV3(t, [[-2.05, 1.55, 0], [-1.5, 0.9, 0]])} anchor={kfV3(t, [[-1.45, 0.75, 0.2], [-1.35, 0.5, 0.2]])} />
      <Label id="fibre" onlySelected p={kfV3(t, [[-0.15, 1.75, 0.3], [-0.55, 1.0, 0.3]])} anchor={kfV3(t, [[-0.35, 0.95, 0.3], [-0.7, 0.6, 0.3]])} />
      <Label id="genome" p={[-1.05, -1.05, 0.3]} anchor={[-1.05, -0.35, 0.3]} onlySelected />
      <Label id="envelope" p={kfV3(t, [[0.95, 1.95, 0], [1.2, 1.2, 0]])} anchor={kfV3(t, [[0.8, 0.85, 0.25], [1.1, 0.6, 0.25]])} />
      <Label id="spikes" onlySelected p={kfV3(t, [[2.35, 1.15, 0.3], [1.8, 0.7, 0.3]])} anchor={kfV3(t, [[1.95, 0.65, 0.3], [1.6, 0.45, 0.3]])} />
      <Label id="genome" p={kfV3(t, [[1.15, -1.05, 0.4], [1.25, -0.4, 0.4]])} anchor={kfV3(t, [[1.1, -0.3, 0.45], [1.2, -0.1, 0.45]])} />
      <Label id="capsid" p={[0.35, -0.75, 0.5]} anchor={[0.8, -0.15, 0.45]} onlySelected />
      <Label id="capsid" p={kfV3(t, [[4.1, 1.75, 0], [1.6, 2.6, 0]])} anchor={kfV3(t, [[3.45, 0.85, 0.15], [0.6, 2.3, 0.15]])} onlySelected={t >= 0.6} />
      <Label id="tail" p={kfV3(t, [[4.15, -1.05, 0], [1.7, 1.3, 0]])} anchor={kfV3(t, [[3.5, -0.75, 0.15], [0.7, 1.25, 0.15]])} onlySelected={t >= 0.6} />
      <Label id="genome" p={[2.45, 1.15, 0.3]} anchor={[3.0, 0.65, 0.2]} onlySelected />

      <Label id="bacterium" p={[-2.35, -1.35, 0]} anchor={[-1.9, -0.8, 0.4]} />
      <Label id="phage" onlySelected={t < 0.6}
        p={kfV3(t, [[4.15, 1.35, 0], [1.85, 2.85, 0], [1.85, 2.85, 0], [3.45, 2.7, 0], [3.45, 2.7, 0], [3.45, 2.7, 0]])}
        anchor={kfV3(t, [[3.45, 0.75, 0], [0.55, 2.35, 0.2], [0.55, 2.35, 0.2], [2.45, 2.05, 0], [2.45, 2.05, 0], [2.45, 2.05, 0]])} />
      <Label id="viral_dna" onlySelected={t > 3.9}
        p={kfV3(t, [[-1.35, 0.75, 0.4], [-1.35, 0.75, 0.4], [-1.35, 0.75, 0.4], [-2.35, -0.5, 0.4], [-2.35, -0.5, 0.4]])}
        anchor={kfV3(t, [[-0.55, 0.35, 0.3], [-0.55, 0.35, 0.3], [-0.55, 0.35, 0.3], [-1.15, -0.35, 0.4], [-1.15, -0.35, 0.4]])} />
      <Label id="parts" p={[-1.95, 1.1, 0]} anchor={[-1.35, 0.55, 0.2]} />
      <Label id="virions"
        p={kfV3(t, [[1.85, 1.05, 0], [1.85, 1.05, 0], [1.85, 1.05, 0], [1.85, 1.05, 0], [1.85, 1.05, 0], [2.7, 2.3, 0]])}
        anchor={kfV3(t, [[1.4, 0.4, 0.2], [1.4, 0.4, 0.2], [1.4, 0.4, 0.2], [1.4, 0.4, 0.2], [1.4, 0.4, 0.2], [2.9, 1.6, 0.2]])} />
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
  camera: [0.1, 0.6, 8.8],
  timeline: true,
  sceneCuts: [0, 5], // chuyển cảnh sạch, không morph: hình dạng virus → hấp phụ và sinh tan → tiềm tan là cảnh khác; hấp phụ→…→giải phóng là quá trình thật
  theme: 'daylight',
  autoRotate: false,
};
export default def;
