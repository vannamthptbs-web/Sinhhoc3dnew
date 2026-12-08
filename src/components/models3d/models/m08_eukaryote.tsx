import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ModelDef, Part, Label, M, Ball, Tube, Ring, Damp, organic, kf, kfV3, clamp01, smootherstep } from '../engine';

type V3 = [number, number, number];
const ANIMAL = [0];
const PLANT = [1];

/**
 * Bài 8 – Tế bào nhân thực (dựng lại 05/12/2026 theo hình tham chiếu visualize).
 * Chuẩn: động vật mềm tròn, màng rung rất nhẹ, bào quan trôi nhẹ;
 * thực vật thành dày bo góc mềm (siêu ellipsoid, không hộp sắc cạnh),
 * không bào trung tâm ép nhân sát thành, dòng chảy tế bào chất (cyclosis)
 * chở lục lạp chạy quanh rìa.
 */

const parts: ModelDef['parts'] = [
  { id: 'membrane', nameVi: 'Màng tế bào (màng sinh chất)', nameEn: 'Plasma membrane', ipa: '/ˈplæzmə ˈmembreɪn/', color: '#e58aa5', descVi: 'Lớp kép phospholipid và protein theo mô hình khảm động; ngăn cách tế bào với môi trường, kiểm soát chất ra vào (thấm chọn lọc), tiếp nhận và truyền thông tin.', descEn: 'A phospholipid bilayer with proteins (fluid mosaic model); it is selectively permeable and receives signals.' },
  { id: 'nucleus', nameVi: 'Nhân tế bào', nameEn: 'Nucleus', ipa: '/ˈnjuːkliəs/', color: '#9a7fd4', descVi: 'Thường hình cầu, đường kính khoảng 5 µm; màng kép có nhiều lỗ; chứa chất nhiễm sắc (DNA). Là trung tâm điều khiển mọi hoạt động sống của tế bào. Ở tế bào thực vật, nhân bị không bào trung tâm ép sát thành.', descEn: 'Usually spherical, about 5 µm across, with a double membrane and pores; it contains DNA and controls the cell. In plant cells the central vacuole pushes it against the wall.' },
  { id: 'nucleolus', nameVi: 'Hạch nhân (nhân con)', nameEn: 'Nucleolus', ipa: '/njuːˈkliːələs/', color: '#c25e7e', descVi: 'Nằm trong nhân, là nơi tổng hợp các phân tử rRNA.', descEn: 'Found inside the nucleus; it is where rRNA is made.' },
  { id: 'rer', nameVi: 'Lưới nội chất hạt', nameEn: 'Rough endoplasmic reticulum', ipa: '/rʌf ˌendəʊˈplæzmɪk rɪˈtɪkjələm/', color: '#e58aa5', descVi: 'Hệ thống ống và túi dẹp nối với màng nhân, có ribosome bám; protein tổng hợp được đưa vào túi vận chuyển tới bộ máy Golgi.', descEn: 'Tubes and flat sacs joined to the nuclear envelope, studded with ribosomes; it sends proteins to the Golgi.' },
  { id: 'ser', nameVi: 'Lưới nội chất trơn', nameEn: 'Smooth endoplasmic reticulum', ipa: '/smuːð ˌendəʊˈplæzmɪk rɪˈtɪkjələm/', color: '#5fc4d4', descVi: 'Ít hoặc không có ribosome; tổng hợp lipid, chuyển hoá đường, khử độc, dự trữ Ca²⁺ (phát triển mạnh ở tế bào gan).', descEn: 'Few or no ribosomes; makes lipids, detoxifies and stores Ca²⁺ – well developed in liver cells.' },
  { id: 'ribosome', nameVi: 'Ribosome', nameEn: 'Ribosome', ipa: '/ˈraɪbəsəʊm/', color: '#d8c8e8', descVi: 'Không có màng, đường kính khoảng 150 Å, gồm rRNA và protein với 2 tiểu đơn vị; là "nhà máy" tổng hợp protein.', descEn: 'No membrane, about 150 Å, made of rRNA and protein with two subunits – the protein factory.' },
  { id: 'golgi', nameVi: 'Bộ máy Golgi', nameEn: 'Golgi apparatus', ipa: '/ˈɡɒldʒi ˌæpəˈreɪtəs/', color: '#e8a13c', descVi: 'Các túi dẹp xếp song song, tách rời; chế biến, lắp ráp, đóng gói và phân phối protein, lipid.', descEn: 'Stacked, separate flat sacs that modify, package and send out proteins and lipids.' },
  { id: 'mito', nameVi: 'Ti thể', nameEn: 'Mitochondrion', ipa: '/ˌmaɪtəˈkɒndriən/', color: '#e87a3c', descVi: 'Màng kép, màng trong gấp nếp thành mào (cristae); chứa DNA và ribosome riêng; "nhà máy điện" tổng hợp ATP.', descEn: 'Double membrane with folded cristae; has its own DNA and ribosomes – the power plant that makes ATP.' },
  { id: 'lysosome', nameVi: 'Lysosome', nameEn: 'Lysosome', ipa: '/ˈlaɪsəsəʊm/', color: '#a87fd4', stages: ANIMAL, descVi: 'Túi màng đơn chứa enzyme thuỷ phân; hình thành từ bộ máy Golgi; tái chế bào quan hỏng, tiêu hoá thức ăn theo thực bào (có ở tế bào động vật).', descEn: 'A single-membrane sac of digestive enzymes formed from the Golgi; it recycles old organelles (animal cells).' },
  { id: 'peroxisome', nameVi: 'Peroxisome', nameEn: 'Peroxisome', ipa: '/pəˈrɒksɪsəʊm/', color: '#8fc45a', descVi: 'Hình cầu, màng đơn; chứa enzyme phân giải H₂O₂, khử độc và chuyển hoá lipid.', descEn: 'A small single-membrane sphere with enzymes that break down H₂O₂ and lipids.' },
  { id: 'centrosome', nameVi: 'Trung thể', nameEn: 'Centrosome', ipa: '/ˈsentrəsəʊm/', color: '#e58aa5', stages: ANIMAL, descVi: 'Gồm 2 trung tử xếp vuông góc, mỗi trung tử gồm nhiều bộ ba vi ống; hình thành thoi phân bào (tế bào động vật).', descEn: 'Two centrioles at right angles made of microtubule triplets; it forms the spindle (animal cells).' },
  { id: 'cytoskeleton', nameVi: 'Khung xương tế bào', nameEn: 'Cytoskeleton', ipa: '/ˌsaɪtəʊˈskelɪtn/', color: '#8fb8c9', descVi: 'Mạng vi sợi, sợi trung gian và vi ống; nâng đỡ, duy trì hình dạng, neo giữ bào quan, hỗ trợ di chuyển.', descEn: 'Microfilaments, intermediate filaments and microtubules that support the cell and anchor organelles.' },
  { id: 'wall', nameVi: 'Thành tế bào', nameEn: 'Cell wall', ipa: '/sel wɔːl/', color: '#7ab648', stages: PLANT, descVi: 'Ở thực vật cấu tạo từ cellulose (gia cố lignin); ở nấm là chitin. Chức năng bảo vệ, định hình tế bào.', descEn: 'Made of cellulose in plants (chitin in fungi); it protects the cell and gives it shape.' },
  { id: 'chloroplast', nameVi: 'Lục lạp', nameEn: 'Chloroplast', ipa: '/ˈklɒrəplɑːst/', color: '#4da33c', stages: PLANT, descVi: 'Màng kép; bên trong có thylakoid chứa diệp lục xếp chồng thành granum, chất nền stroma; nơi quang hợp. Lục lạp được dòng chảy tế bào chất chở chạy quanh rìa tế bào.', descEn: 'Double membrane with stacks of thylakoids (grana) in the stroma; the site of photosynthesis. Cytoplasmic streaming carries chloroplasts around the cell edge.' },
  { id: 'vacuole', nameVi: 'Không bào trung tâm', nameEn: 'Central vacuole', ipa: '/ˈsentrəl ˈvækjuəʊl/', color: '#8fc8dd', stages: PLANT, descVi: 'Một lớp màng; không bào lớn giữa tế bào thực vật giúp điều hoà áp suất thẩm thấu, chứa sắc tố, chất dự trữ, chất thải và ép nhân cùng bào quan sát thành.', descEn: 'A large single-membrane sac in plant cells that controls osmotic pressure, stores substances and pushes the nucleus against the wall.' },
];

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Bào quan trôi rất nhẹ quanh vị trí gốc cho tế bào "sống" */
const Drift: React.FC<{ amp?: number; phase?: number; children: React.ReactNode }> = ({ amp = 0.045, phase = 0, children }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const t = clock.getElapsedTime();
    g.position.set(Math.sin(t * 0.5 + phase) * amp, Math.cos(t * 0.42 + phase * 1.7) * amp, Math.sin(t * 0.36 + phase * 2.3) * amp * 0.7);
    g.rotation.z = Math.sin(t * 0.3 + phase) * 0.04;
  });
  return <group ref={ref}>{children}</group>;
};

/** Vỏ cầu mềm cắt mở phía trước, bề mặt gon nhẹ hữu cơ (không đa giác thô) */
const SoftShell: React.FC<{ r: number; c: string; o: number; s?: V3; cut?: number; gon?: number }> = ({ r, c, o, s, cut = 1.25, gon = 0.012 }) => {
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(r, 80, 56, cut, Math.PI * 2 - cut);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const n = 1 + gon * Math.sin(v.x * 2.1 + v.y * 1.7) * Math.cos(v.z * 2.4 - v.y);
      v.multiplyScalar(n);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    return organic(g, 0.02, 2.0);
  }, [r, cut, gon]);
  return (
    <mesh geometry={geo} scale={s} rotation={[0, 0.55, 0]} raycast={() => null}>
      <M c={c} o={o} r={0.5} side={THREE.DoubleSide} />
    </mesh>
  );
};

/**
 * Hộp bo góc mềm kiểu siêu ellipsoid cắt mở phía trước:
 * tế bào thực vật có góc nhưng bo tròn hữu cơ, không cạnh hộp sắc.
 */
const RoundedCellShell: React.FC<{ s: V3; c: string; o: number; cut?: number }> = ({ s, c, o, cut = 1.15 }) => {
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 88, 62, cut, Math.PI * 2 - cut);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    const e = 0.58; // càng nhỏ càng "hộp", 1 là ellipsoid thường
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).normalize();
      pos.setXYZ(
        i,
        Math.sign(v.x) * Math.pow(Math.abs(v.x), e) * s[0],
        Math.sign(v.y) * Math.pow(Math.abs(v.y), e) * s[1],
        Math.sign(v.z) * Math.pow(Math.abs(v.z), e) * s[2]
      );
    }
    g.computeVertexNormals();
    return g;
  }, [s[0], s[1], s[2], cut]);
  return (
    <mesh geometry={geo} rotation={[0, 0.5, 0]} raycast={() => null}>
      <M c={c} o={o} r={0.65} side={THREE.DoubleSide} />
    </mesh>
  );
};

/** Ti thể hạt đậu cắt mở: màng ngoài bán trong, mào là phiến gấp chữ U nối màng trong */
const Mito: React.FC<{ rot?: number }> = ({ rot = 0 }) => (
  <group rotation={[0.15, rot, 0.3]} scale={1.28}>
    <Ball r={0.34} c="#a8431a" o={0.5} s={[1.62, 0.8, 0.8]} seg={48} />
    <Ball r={0.32} c="#e8a06a" o={0.85} s={[1.5, 0.68, 0.66]} seg={44} />
    {[-0.34, -0.12, 0.1, 0.32].map((x, i) => (
      <Tube
        key={i}
        pts={[[x - 0.07, 0.2, 0.12], [x - 0.07, -0.08, 0.18], [x, -0.2, 0.14], [x + 0.07, -0.08, 0.18], [x + 0.07, 0.2, 0.12]]}
        r={0.045}
        c={i % 2 ? '#c95a24' : '#d97a3a'}
        seg={60}
      />
    ))}
    <Tube pts={[[-0.45, 0.1, 0.16], [-0.1, -0.14, 0.22], [0.3, 0.08, 0.14], [0.48, -0.06, 0.06]]} r={0.022} c="#f9d489" seg={60} />
    {([[-0.28, 0.12, 0.2], [0.02, -0.16, 0.2], [0.3, 0.14, 0.18]] as V3[]).map((q, i) => (
      <Ball key={i} p={q} r={0.04} c="#f3e2c8" seg={14} />
    ))}
  </group>
);

/** Lục lạp thấu kính xanh cắt mở: grana là chồng túi thylakoid dẹp bo tròn, nối bằng lamella */
const ChloroplastBody: React.FC = () => (
  <group scale={1.12}>
    <Ball r={0.42} c="#356e28" o={0.55} s={[1.38, 0.64, 0.74]} seg={48} />
    <Ball r={0.4} c="#8fce6e" o={0.5} s={[1.3, 0.56, 0.66]} seg={44} />
    {[-0.38, -0.14, 0.1, 0.34].map((x, gi) => (
      <group key={gi} position={[x, (gi - 1.5) * 0.04, 0.22]}>
        {[0, 1, 2, 3, 4, 5].map(k => (
          <mesh key={k} position={[0, k * 0.036 - 0.09, 0]} scale={[1, 0.24, 0.82]}>
            <sphereGeometry args={[0.105, 28, 20]} />
            <M c={k % 2 ? '#2f7a24' : '#459636'} r={0.55} />
          </mesh>
        ))}
      </group>
    ))}
    <Tube pts={[[-0.38, 0.02, 0.24], [-0.14, -0.04, 0.26], [0.1, 0.0, 0.24], [0.34, 0.04, 0.22]]} r={0.018} c="#6db84e" seg={60} />
    <Tube pts={[[-0.45, 0.1, 0.16], [-0.1, -0.12, 0.24], [0.3, 0.08, 0.18], [0.48, -0.05, 0.1]]} r={0.02} c="#c8e8a8" seg={60} />
  </group>
);

/** Dòng chảy tế bào chất: lục lạp chạy vòng quanh rìa, ôm theo không bào */
const Cyclosis: React.FC = () => {
  const refs = useRef<(THREE.Group | null)[]>([]);
  const N = 6;
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 0.14;
    refs.current.forEach((g, i) => {
      if (!g) return;
      const a = t + (i / N) * Math.PI * 2;
      // quỹ đạo elip quanh không bào, sát rìa trong của thành
      g.position.set(0.35 + Math.cos(a) * 2.62, Math.sin(a) * 1.62, 0.72 + Math.sin(a * 2 + i) * 0.14);
      g.rotation.z = Math.atan2(Math.cos(a) * 1.62, -Math.sin(a) * 2.62) + Math.PI / 2;
    });
  });
  return (
    <group>
      {Array.from({ length: N }).map((_, i) => (
        <group key={i} ref={el => (refs.current[i] = el)}>
          <ChloroplastBody />
        </group>
      ))}
    </group>
  );
};

const Scene: ModelDef['Scene'] = ({ t }) => {
  /* Động vật và thực vật là hai đối tượng khác nhau: sceneCuts [0] khiến
     engine chỉ đưa t = 0 hoặc t = 1 vào Scene (crossfade sạch), không bao
     giờ nội suy trộn cấu trúc hai tế bào. Các kf theo t dưới đây chỉ còn
     tác dụng chọn đúng bố cục của từng cảnh. */
  const ss = (a: number, b: number) => smootherstep(clamp01((t - a) / (b - a)));
  const plant = t > 0.85;
  const membraneRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const g = membraneRef.current;
    if (!g || plant) return;
    const t = clock.getElapsedTime();
    // Màng tế bào động vật rung rất nhẹ, hữu cơ
    const k = 1 + Math.sin(t * 1.15) * 0.008;
    g.scale.set(k, 1 + Math.cos(t * 0.95) * 0.01, 1 + Math.sin(t * 0.8 + 2) * 0.008);
  });

  const freeRibos = useMemo(() => {
    const rnd = seeded(445566);
    return Array.from({ length: 55 }, () => {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(1.2 + rnd() * 1.5);
      return [v.x, v.y * 0.82, Math.abs(v.z) * 0.7] as V3;
    });
  }, []);
  const fibres = useMemo(() => {
    const rnd = seeded(112233);
    return Array.from({ length: 14 }, () => {
      const a = new THREE.Vector3().randomDirection().multiplyScalar(2.55);
      const b = new THREE.Vector3().randomDirection().multiplyScalar(2.55);
      const mid = a.clone().add(b).multiplyScalar(0.32); mid.x += (rnd() - 0.5) * 0.9; mid.y += (rnd() - 0.5) * 0.9; mid.z = Math.abs(mid.z) * 0.6 + 0.25;
      return [[a.x, a.y * 0.85, a.z * 0.7], [mid.x, mid.y, mid.z], [b.x, b.y * 0.85, b.z * 0.7]] as V3[];
    });
  }, []);
  const nucPos: V3 = kfV3(t, [[-0.45, 0.25, 0], [-2.72, 0.18, 0.55]]);
  const pores = useMemo(() => {
    const rnd = seeded(778899);
    return Array.from({ length: 16 }, () => {
      const v = new THREE.Vector3().randomDirection();
      v.z = Math.abs(v.z) * 0.9 + 0.25;
      return v.normalize();
    }).map(v => ({
      p: [v.x * 0.95, v.y * 0.95, v.z * 0.95] as V3,
      q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), v),
    }));
  }, []);

  return (
    <group>
      {/* ---- Vỏ tế bào: động vật mềm tròn / thực vật bo góc mềm ---- */}
      <Part id="membrane">
        <Damp exact s={kf(t, [1, 0.94]) * (1 - ss(0.55, 0.97))} to={[-1.1 * ss(0.55, 0.97), 0, 0]}>
          <group ref={membraneRef}>
            <SoftShell r={3.05} c="#d99aab" o={0.26} s={[1.04, 0.92, 0.72]} cut={1.5} />
            <SoftShell r={2.96} c="#f0d4bc" o={0.12} s={[1.04, 0.92, 0.72]} cut={1.7} />
            {/* Vành cắt mở phía trước: mép màng kép + protein màng nhô ra */}
            <Tube
              pts={Array.from({ length: 40 }, (_, i) => {
                const a = (i / 40) * Math.PI * 2;
                return [Math.cos(a) * 2.62, Math.sin(a) * 2.3, 1.28 + Math.sin(a * 3) * 0.07] as V3;
              })}
              r={0.075} c="#c97b8e" o={0.9} closed seg={160}
            />
            {Array.from({ length: 18 }).map((_, i) => {
              const a = (i / 18) * Math.PI * 2 + 0.17;
              return <Ball key={i} p={[Math.cos(a) * 2.62, Math.sin(a) * 2.3, 1.34]} r={0.09} c={i % 3 ? '#a86a9e' : '#7a9ec4'} seg={18} />;
            })}
          </group>
        </Damp>
        <Damp exact s={kf(t, [0.55, 1])}>
          <RoundedCellShell s={[3.38, 2.18, 1.55]} c="#a8d88a" o={0.16} />
        </Damp>
      </Part>
      <Part id="wall">
        <Damp exact s={kf(t, [0.55, 1])}>
          <RoundedCellShell s={[3.58, 2.38, 1.7]} c="#6d9a4e" o={0.36} />
          <RoundedCellShell s={[3.66, 2.46, 1.78]} c="#9ccb6e" o={0.14} cut={1.35} />
          {/* Sợi cellulose chạy dọc thành, vành cắt mở phía trước */}
          {[-2.9, -1.9, -0.9, 0.1, 1.1, 2.1, 3.0].map((x, i) => (
            <Tube key={i} pts={[[x, -2.25, 1.15], [x + 0.14, -0.7, 1.42], [x - 0.1, 0.8, 1.42], [x + 0.08, 2.25, 1.12]]} r={0.028} c="#557f3a" o={0.55} seg={70} />
          ))}
          <Tube
            pts={Array.from({ length: 44 }, (_, i) => {
              const a = (i / 44) * Math.PI * 2;
              const cx = Math.cos(a), cy = Math.sin(a);
              return [Math.sign(cx) * Math.pow(Math.abs(cx), 0.62) * 3.42, Math.sign(cy) * Math.pow(Math.abs(cy), 0.62) * 2.28, 1.32] as V3;
            })}
            r={0.08} c="#5d8a42" o={0.85} closed seg={180}
          />
        </Damp>
      </Part>

      {/* ---- Nhân + hạch nhân + lưới nội chất hạt ---- */}
      <Damp exact to={nucPos}>
        <Drift amp={0.03} phase={1}>
          <Part id="nucleus">
            <group scale={[kf(t, [1, 0.82]), kf(t, [1, 0.95]), kf(t, [1, 0.9])]}>
              <SoftShell r={0.98} c="#b08aa0" o={0.34} cut={1.65} gon={0.006} />
              <Ball r={0.9} c="#d8bcc0" o={0.3} seg={48} />
              {pores.map(({ p, q }, i) => (
                <mesh key={i} position={p} quaternion={q}>
                  <torusGeometry args={[0.078, 0.032, 12, 24]} />
                  <M c="#e6d9f7" r={0.45} />
                </mesh>
              ))}
              <Tube pts={[[-0.45, 0.25, 0.1], [-0.1, -0.35, 0.3], [0.35, 0.12, 0], [0.12, 0.5, 0.25], [-0.35, 0.45, -0.1], [0.4, -0.4, 0.15]]} r={0.045} c="#7a5fb8" seg={120} />
              <Tube pts={[[0.5, 0.4, 0.05], [0.05, 0.05, 0.38], [-0.5, -0.3, 0.15], [-0.05, -0.55, 0.3], [0.45, -0.35, 0.1]]} r={0.036} c="#9a7fd4" seg={110} />
              {/* Vành màng kép ở mặt cắt */}
              <mesh position={[0, 0, 0.62]} rotation={[0.12, 0.2, 0]}>
                <torusGeometry args={[0.74, 0.055, 16, 56]} />
                <M c="#9a6a86" r={0.5} />
              </mesh>
            </group>
          </Part>
          <Part id="nucleolus">
            <Ball p={[0.18, -0.02, 0.3]} r={0.37} c="#9e4048" o={0.97} seg={48} />
            {([[0.0, 0.22, 0.55], [0.38, 0.16, 0.52], [0.22, -0.26, 0.55], [-0.08, -0.14, 0.58], [0.42, -0.1, 0.5], [0.14, 0.34, 0.48]] as V3[]).map((p, i) => (
              <Ball key={i} p={p} r={0.1} c={i % 2 ? '#c46a7e' : '#d47e9a'} seg={20} />
            ))}
          </Part>
          <Part id="rer">
            <group scale={kf(t, [1, 0.68])}>
            {[0, 1, 2, 3].map(k => {
              const R = 1.18 + k * 0.19;
              const sacs = Array.from({ length: 7 }, (_, i) => {
                const a = Math.PI * 0.62 + (i / 6) * Math.PI * 1.3;
                return { a, p: [Math.cos(a) * R, Math.sin(a) * R * 0.92, 0.48 + Math.sin(i * 1.3 + k * 2) * 0.12] as V3 };
              });
              return (
                <group key={k}>
                  {sacs.map(({ a, p }, i) => (
                    <group key={i} position={p} rotation={[0.15, 0, a + Math.PI / 2]}>
                      <mesh scale={[1.3, 0.22, 0.52]}>
                        <sphereGeometry args={[0.36, 36, 24]} />
                        <M c={k % 2 ? '#e0a0b2' : '#d48aa0'} o={0.96} r={0.55} />
                      </mesh>
                      {[-0.34, -0.22, -0.1, 0.02, 0.14, 0.26, 0.36].map((dx, j) => (
                        <Ball key={j} p={[dx, 0.09, 0.13 - (j % 3) * 0.12]} r={0.042} c="#f7e8f2" seg={12} />
                      ))}
                    </group>
                  ))}
                </group>
              );
            })}
            </group>
          </Part>
        </Drift>
      </Damp>

      {/* Lưới nội chất trơn: mạng ống cuộn vòng, không ribosome */}
      <Part id="ser">
        <Damp exact to={kfV3(t, [[0, 0, 0], [0.35, -0.2, -0.15]])}>
        <Drift amp={0.04} phase={3}>
          {[0, 1, 2].map(k => (
            <Tube
              key={k}
              pts={Array.from({ length: 22 }, (_, i) => {
                const a = (i / 22) * Math.PI * 2;
                const rr = 0.42 + Math.sin(a * 3 + k * 2) * 0.13;
                return [1.55 + k * 0.34 + Math.cos(a) * rr, -1.25 - k * 0.16 + Math.sin(a) * rr * 0.62, 0.62 + Math.cos(a * 2 + k) * 0.14] as V3;
              })}
              r={0.052}
              c="#5d9a94"
              o={0.9}
              closed
              seg={130}
            />
          ))}
        </Drift>
        </Damp>
      </Part>

      {/* Bộ máy Golgi: túi dẹp cong xếp lớp */}
      <Damp exact to={kfV3(t, [[1.85, 0.7, 0.6], [-2.5, 1.62, -0.25]])} rot={[0.25, 0.35, 0.15]}>
        <Drift amp={0.035} phase={5}>
          <Part id="golgi">
            {[0, 1, 2, 3, 4, 5].map(i => (
              <mesh key={i} position={[Math.sin((i - 2.5) * 0.35) * 0.16, i * 0.16 - 0.4, 0]} scale={[1.05 - i * 0.05, 0.26, 0.62 - i * 0.03]} rotation={[0, 0, (i - 2.5) * 0.13]}>
                <sphereGeometry args={[0.62, 48, 32]} />
                <M c={['#c97a1e', '#d98a1f', '#e09a34', '#e8a84a', '#eebd6a', '#f2d08a'][i]} o={0.97} r={0.5} />
              </mesh>
            ))}
            {([[0.72, 0.38, 0.22, 0.09], [0.82, 0.05, 0.3, 0.07], [0.78, -0.22, -0.12, 0.075], [0.6, -0.45, 0.18, 0.06], [-0.7, 0.28, 0.15, 0.07], [-0.78, -0.05, 0.28, 0.06], [-0.62, -0.38, -0.1, 0.055]] as number[][]).map(([x, y, z, r], i) => (
              <Ball key={i} p={[x, y, z]} r={r} c="#f7cd8a" o={0.95} seg={20} />
            ))}
          </Part>
        </Drift>
      </Damp>

      {/* Ti thể giữ danh tính trượt theo t; ti thể thứ 4 co mất dần */}
      <Part id="mito">
        {([
          [[1.35, -0.45, -0.7], [2.95, 0.15, 0.55], 0.4, 1],
          [[-0.95, -1.45, 0.85], [-1.15, -1.95, 0.75], 1.2, 1],
          [[0.1, 1.8, -0.5], [1.5, 1.95, 0.6], 2.0, 1],
          [[-2.0, -0.55, -0.7], [-3.0, -1.3, -0.7], 0.9, 0.001],
        ] as [V3, V3, number, number][]).map(([a, b, r, endS], i) => (
          <Damp key={i} exact to={kfV3(t, [a, b])} s={kf(t, [1, endS])}>
            <Drift amp={0.05} phase={i * 1.9}>
              <Mito rot={r} />
            </Drift>
          </Damp>
        ))}
      </Part>

      <Part id="lysosome">
        <Damp exact s={1 - ss(0.35, 0.95)} to={[-0.7 * ss(0.35, 0.95), -0.9 * ss(0.35, 0.95), 0]}>
        <Drift amp={0.055} phase={2}>
          {([[0.65, -1.25, 1.15, 0.21], [-1.85, 1.25, 0.55, 0.17], [2.15, -0.15, -0.5, 0.18]] as number[][]).map(([x, y, z, r], i) => (
            <group key={i} position={[x, y, z]}>
              <Ball r={r} c="#a87fd4" o={0.82} seg={36} />
              <Ball p={[r * 0.3, r * 0.2, r * 0.75]} r={r * 0.32} c="#cdb2e8" seg={16} />
              <Ball p={[-r * 0.35, -r * 0.25, r * 0.7]} r={r * 0.26} c="#8a6fc9" seg={16} />
            </group>
          ))}
        </Drift>
        </Damp>
      </Part>
      <Part id="peroxisome">
        <Drift amp={0.05} phase={4}>
          <Ball p={[0.25, -1.75, -0.4]} r={0.16} c="#7ab648" o={0.92} seg={32} /><Ball p={[0.25, -1.75, -0.28]} r={0.07} c="#d8edb8" seg={18} />
          <Ball p={[-0.75, 1.55, -0.7]} r={0.15} c="#7ab648" o={0.92} seg={32} /><Ball p={[-0.75, 1.55, -0.58]} r={0.065} c="#d8edb8" seg={18} />
        </Drift>
      </Part>

      <Part id="ribosome">
        {freeRibos.map((p, i) => {
          const inside = Math.abs(p[0] - 0.45) <= 1.9 && Math.abs(p[1]) <= 1.55;
          const rim: V3 = inside
            ? [0.45 + (p[0] - 0.45) * 1.6, p[1] * 1.55, p[2]]
            : p;
          return <Ball key={i} p={kfV3(t, [p, rim])} r={0.052} c="#cbb8e0" seg={14} />;
        })}
      </Part>

      <Part id="centrosome">
        <Damp exact s={1 - ss(0.2, 0.8)} to={[0.6 * ss(0.2, 0.8), 0.9 * ss(0.2, 0.8), 0]}>
        <Drift amp={0.04} phase={6}>
          <group position={[0.95, 0.3, 1.25]}>
            <mesh rotation={[0, 0, 0.5]}>
              <capsuleGeometry args={[0.085, 0.2, 10, 24]} />
              <M c="#e58aa5" r={0.5} />
            </mesh>
            <mesh position={[0.2, 0.05, 0]} rotation={[Math.PI / 2, 0, 0.4]}>
              <capsuleGeometry args={[0.085, 0.2, 10, 24]} />
              <M c="#d47e9a" r={0.5} />
            </mesh>
            {Array.from({ length: 8 }).map((_, i) => {
              const a = (i / 8) * Math.PI * 2;
              return (
                <Tube key={i} pts={[[0.08, 0.02, 0], [Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0.12]]} r={0.014} c="#f3b8c6" o={0.8} seg={24} />
              );
            })}
          </group>
        </Drift>
        </Damp>
      </Part>

      <Part id="cytoskeleton">
        {fibres.map((pts, i) => (
          <Tube key={i} pts={pts} r={0.014} c="#7fa8bc" o={0.45} seg={60} />
        ))}
      </Part>

      {/* Thực vật: không bào trung tâm + lục lạp chạy vòng */}
      <Part id="vacuole">
        <Damp exact to={[0.45, 0, -0.15]} s={kf(t, [0.12, 1])}>
          <Ball r={1} c="#8fc0d0" o={0.5} s={[2.25, 1.78, 1.35]} seg={56} />
          <Ball r={1} c="#d4ecf4" o={0.2} s={[2.4, 1.92, 1.48]} seg={48} />
          <Tube
            pts={Array.from({ length: 40 }, (_, i) => {
              const a = (i / 40) * Math.PI * 2;
              return [Math.cos(a) * 2.28, Math.sin(a) * 1.8, 1.05 + Math.sin(a * 2) * 0.06] as V3;
            })}
            r={0.055} c="#5d94a8" o={0.9} closed seg={150}
          />
          {([[-1.1, 0.7, 0.9], [0.7, -0.9, 1.0], [1.3, 0.55, 0.85], [-0.5, -1.15, 0.95], [0.15, 0.25, 1.15]] as V3[]).map((q, i) => (
            <Ball key={i} p={q} r={0.09} c="#a8c8b8" o={0.7} seg={18} />
          ))}
        </Damp>
      </Part>
      <Part id="chloroplast">
        <Damp exact s={kf(t, [0.35, 1])}>
          <Cyclosis />
        </Damp>
      </Part>

      <Label id="membrane" p={kfV3(t, [[-2.55, 2.25, 0.8], [-1.55, 3.1, 0.8]])} anchor={kfV3(t, [[-2.15, 1.7, 0.85], [-2.45, 2.25, 0.8]])} />
      <Label id="wall" p={kfV3(t, [[3.6, 3.3, 0.6], [2.85, 2.9, 0.6]])} anchor={kfV3(t, [[3.9, 2.7, 0.6], [3.5, 2.3, 0.6]])} />
      <Label id="nucleus" p={kfV3(t, [[-1.4, 1.7, 0], [-3.95, 1.7, 0.55]])} anchor={kfV3(t, [[-0.85, 1.05, 0.2], [-3.12, 0.98, 0.75]])} />
      <Label id="nucleolus" p={kfV3(t, [[1.1, -0.6, 0.6], [-1.45, -3.1, 1.0]])} anchor={kfV3(t, [[-0.23, 0.23, 0.55], [-2.5, 0.16, 1.1]])} onlySelected />
      <Label id="rer" p={kfV3(t, [[-2.45, -0.55, 0.7], [-4.0, -0.6, 0.9]])} anchor={kfV3(t, [[-1.7, -0.2, 0.45], [-3.97, -0.27, 1.0]])} />
      <Label id="ser" p={kfV3(t, [[3.15, -1.5, 0.8], [2.6, -2.35, 0.8]])} anchor={kfV3(t, [[1.5, -1.3, 0.75], [1.85, -1.5, 0.6]])} onlySelected />
      <Label id="golgi" p={kfV3(t, [[2.6, 1.8, 0.3], [-0.55, 2.2, -0.2]])} anchor={kfV3(t, [[1.95, 0.85, 0.65], [-2.25, 1.7, -0.2]])} />
      <Label id="mito" p={kfV3(t, [[-2.3, -2.55, 0.9], [-3.35, -2.5, 0.9]])} anchor={kfV3(t, [[-1.0, -1.5, 0.88], [-1.15, -1.95, 0.8]])} />
      <Label id="lysosome" p={kfV3(t, [[1.65, -2.65, 1.2], [2.6, -3.8, 1.2]])} anchor={kfV3(t, [[0.67, -1.32, 1.18], [0.1, -2.4, 1.18]])} onlySelected />
      <Label id="peroxisome" p={kfV3(t, [[-0.15, -2.95, -0.3], [0.6, -3.3, -0.3]])} anchor={[0.22, -1.8, -0.35]} onlySelected />
      <Label id="ribosome" p={kfV3(t, [[-2.7, 0.85, 1.1], [-4.0, 0.55, 1.0]])} anchor={kfV3(t, [[-2.25, 0.45, 0.95], [-3.15, 0.75, 0.9]])} onlySelected />
      <Label id="centrosome" p={kfV3(t, [[1.5, 0.9, 1.4], [2.7, 2.2, 1.4]])} anchor={kfV3(t, [[1.05, 0.38, 1.3], [1.8, 1.4, 1.3]])} onlySelected />
      <Label id="cytoskeleton" p={kfV3(t, [[-3.55, -1.7, 0.4], [-3.85, -1.85, 0.4]])} anchor={[-2.05, -1.4, 0.45]} onlySelected />
      <Label id="vacuole" p={kfV3(t, [[0.45, -2.9, 2.15], [0.45, -2.85, 2.15]])} anchor={kfV3(t, [[0.45, -1.9, 1.5], [0.45, -1.85, 1.5]])} />
      <Label id="chloroplast" p={kfV3(t, [[4.1, -1.7, 0.9], [3.35, -0.85, 0.9]])} anchor={kfV3(t, [[3.5, -1.2, 0.85], [2.95, -0.45, 0.85]])} />
    </group>
  );
};

const def: ModelDef = {
  id: 'm08_eukaryote',
  titleVi: 'Tế bào nhân thực: động vật và thực vật',
  titleEn: 'Eukaryotic cells: animal and plant',
  source: 'SGK Sinh học 10 KNTT – Bài 8, tr. 48–60',
  parts,
  stages: [
    { titleVi: 'Tế bào động vật', titleEn: 'Animal cell', descVi: 'Có nhân chính thức, hệ thống nội màng, ti thể, lysosome, trung thể, khung xương tế bào; không có thành tế bào. Màng tế bào mềm, bào quan trôi nhẹ trong tế bào chất.', descEn: 'It has a true nucleus, an endomembrane system, mitochondria, lysosomes and a centrosome, but no cell wall.' },
    { titleVi: 'Tế bào thực vật', titleEn: 'Plant cell', descVi: 'Có thêm thành tế bào cellulose, lục lạp và không bào trung tâm lớn ép nhân sát thành; dòng chảy tế bào chất chở lục lạp chạy quanh rìa; không có trung thể.', descEn: 'It also has a cellulose cell wall, chloroplasts and a large central vacuole pushing the nucleus to the wall; cytoplasmic streaming carries chloroplasts around the edge; no centrosome.' },
  ],
  Scene,
  camera: [0, 0.8, 7.6],
  timeline: true,
  sceneCuts: [0], // chuyển cảnh sạch, không morph: tế bào động vật ↔ tế bào thực vật là hai đối tượng khác nhau, không morph trộn
  theme: 'daylight',
  stageInterval: 6000,
};
export default def;
