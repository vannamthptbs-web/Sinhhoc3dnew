import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ModelDef, Part, Label, M, Ball, Tube, Ring } from '../engine';

type V3 = [number, number, number];

/**
 * Bài 7 – Tế bào nhân sơ (dựng lại 05/12/2026 theo hình tham chiếu visualize).
 * Chuẩn: khối bo tròn mềm bán trong, thân cắt mở phía trước như hình SGK,
 * roi là sợi xoắn lò xo (helix) quay quanh trục của chính nó nhờ động cơ
 * gốc roi (basal body) cắm trong màng/thành, tế bào trôi chậm về phía trước
 * ngược hướng roi; lông nhung ngắn thẳng phủ quanh, không quật.
 */

const parts: ModelDef['parts'] = [
  { id: 'flagellum', nameVi: 'Roi', nameEn: 'Flagellum', ipa: '/fləˈdʒeləm/', color: '#5b9bd5', descVi: 'Sợi protein xoắn lò xo, quay tròn như chân vịt nhờ động cơ ở gốc roi cắm trong màng và thành tế bào; sóng xoắn chạy dọc sợi đẩy tế bào tiến về phía trước. Vi khuẩn có thể có một hoặc vài roi.', descEn: 'A helical protein filament spun like a propeller by a motor (basal body) embedded in the membrane and wall; the rotating helix pushes the cell forwards.' },
  { id: 'pili', nameVi: 'Lông nhung', nameEn: 'Pili', ipa: '/ˈpaɪlaɪ/', color: '#a8c4d8', descVi: 'Ngắn hơn nhưng nhiều hơn roi, phủ quanh bề mặt; giúp vi khuẩn bám dính, tiếp hợp hoặc bám vào bề mặt tế bào sinh vật khác. Lông nhung không quay, không phải cơ quan vận động.', descEn: 'Shorter and more numerous than flagella, covering the surface; they help bacteria attach to surfaces and to each other. Pili do not rotate.' },
  { id: 'capsule', nameVi: 'Vỏ nhầy', nameEn: 'Capsule', ipa: '/ˈkæpsjuːl/', color: '#9db8cc', descVi: 'Lớp vỏ nhầy bao ngoài thành tế bào ở một số vi khuẩn, cấu tạo chủ yếu từ polysaccharide; giúp vi khuẩn bám dính và tránh bị tế bào bạch cầu tiêu diệt. (Màng ngoài là cấu trúc khác, chỉ có ở vi khuẩn Gram âm.)', descEn: 'A slimy capsule outside the cell wall in some bacteria, made mainly of polysaccharide; it helps attachment and protects against white blood cells.' },
  { id: 'wall', nameVi: 'Thành tế bào', nameEn: 'Cell wall', ipa: '/sel wɔːl/', color: '#e8a87c', descVi: 'Dày 10–20 nm, cấu tạo bởi peptidoglycan; giữ ổn định hình dạng và bảo vệ tế bào. Gram dương thành dày, Gram âm thành mỏng.', descEn: '10–20 nm thick, made of peptidoglycan; keeps the cell shape and protects it.' },
  { id: 'membrane', nameVi: 'Màng tế bào', nameEn: 'Plasma membrane', ipa: '/ˈplæzmə ˈmembreɪn/', color: '#d97b5a', descVi: 'Lớp kép phospholipid và protein; trao đổi chất có chọn lọc, nơi diễn ra chuyển hoá vật chất và năng lượng. Động cơ gốc roi cắm xuyên qua màng này.', descEn: 'A phospholipid bilayer with proteins; it controls exchange and is a site of energy metabolism. The flagellar motor sits in this membrane.' },
  { id: 'cytoplasm', nameVi: 'Tế bào chất', nameEn: 'Cytoplasm', ipa: '/ˈsaɪtəʊplæzəm/', color: '#e9cf8f', descVi: 'Bào tương dạng keo lỏng (chủ yếu là nước, chất hữu cơ, vô cơ), có hạt dự trữ và ribosome; nơi diễn ra phản ứng hoá sinh.', descEn: 'A jelly-like fluid with storage granules and ribosomes, where biochemical reactions take place.' },
  { id: 'nucleoid', nameVi: 'Vùng nhân', nameEn: 'Nucleoid', ipa: '/ˈnjuːkliɔɪd/', color: '#7c6fd0', descVi: 'Không có màng bao bọc, hầu hết chỉ chứa một phân tử DNA dạng vòng, mạch kép, cuộn xoắn thành khối lớn mang thông tin di truyền.', descEn: 'No membrane; contains one circular double-stranded DNA molecule coiled into a large mass that controls the cell.' },
  { id: 'plasmid', nameVi: 'Plasmid', nameEn: 'Plasmid', ipa: '/ˈplæzmɪd/', color: '#5b8fd6', descVi: 'DNA nhỏ dạng vòng, mạch kép; thường mang gene kháng kháng sinh; dùng làm vector trong kĩ thuật chuyển gene.', descEn: 'Small circular double-stranded DNA; often carries antibiotic-resistance genes; used as a vector in gene transfer.' },
  { id: 'ribosome', nameVi: 'Ribosome', nameEn: 'Ribosome', ipa: '/ˈraɪbəsəʊm/', color: '#7fa8c9', descVi: 'Bào quan duy nhất trong tế bào chất nhân sơ (10 000–100 000 hạt); nơi tổng hợp protein.', descEn: 'The only organelle in the prokaryotic cytoplasm; the site of protein synthesis.' },
];

/** Số giả ngẫu nhiên có hạt giống cố định để mô hình ổn định giữa các lần tải */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Thân hình que bo tròn cắt mở một góc phía trước (như hình tham chiếu/SGK)
 * bằng LatheGeometry: biên dạng que đầu bán cầu, mở góc wedge hướng về camera.
 */
const RodShell: React.FC<{ len: number; r: number; c: string; o: number; wedge?: number }> = ({ len, r, c, o, wedge = 1.15 }) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const half = len / 2;
    // đầu bán cầu dưới -> thân trụ -> đầu bán cầu trên (trục Y, sau đó xoay sang trục X)
    for (let i = 0; i <= 14; i++) {
      const a = -Math.PI / 2 + (i / 14) * (Math.PI / 2);
      pts.push(new THREE.Vector2(Math.max(0.001, Math.cos(a) * r), -half + Math.sin(a) * r));
    }
    for (let i = 1; i < 8; i++) pts.push(new THREE.Vector2(r, -half + (i / 8) * len));
    for (let i = 0; i <= 14; i++) {
      const a = (i / 14) * (Math.PI / 2);
      pts.push(new THREE.Vector2(Math.max(0.001, Math.cos(a) * r), half + Math.sin(a) * r));
    }
    // phi = 0 hướng +Z (về camera): chừa góc mở wedge ở phía trước
    return new THREE.LatheGeometry(pts, 72, wedge / 2, Math.PI * 2 - wedge);
  }, [len, r, wedge]);
  return (
    <mesh geometry={geo} rotation={[0, 0, Math.PI / 2]}>
      <M c={c} o={o} r={0.55} side={THREE.DoubleSide} />
    </mesh>
  );
};

/** Roi xoắn lò xo quay quanh trục của chính nó + động cơ gốc roi (basal body) */
const Flagellum: React.FC = () => {
  const spin = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    // Quay quanh trục roi (trục X) như chân vịt – không quật qua lại
    if (spin.current) spin.current.rotation.x -= dt * 6.5;
  });
  const helix = useMemo(() => {
    const pts: V3[] = [];
    const turns = 3.4;
    const length = 2.7;
    const radius = 0.23;
    for (let i = 0; i <= 160; i++) {
      const t = i / 160;
      const a = t * turns * Math.PI * 2;
      // biên độ xoắn lớn dần từ gốc ra ngọn cho tự nhiên
      const rr = radius * Math.min(1, t * 4 + 0.15);
      pts.push([-t * length, Math.cos(a) * rr, Math.sin(a) * rr]);
    }
    return pts;
  }, []);
  return (
    <group position={[-2.72, 0, 0]}>
      {/* Động cơ gốc roi: các vòng nhẫn cắm xuyên màng – thành – vỏ nhầy */}
      {[0.22, 0.1, -0.02, -0.14].map((x, i) => (
        <mesh key={i} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.13 - i * 0.012, 0.045, 14, 36]} />
          <M c={i % 2 ? '#5b8fd6' : '#7c6fd0'} r={0.4} />
        </mesh>
      ))}
      <mesh position={[0.05, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.055, 0.34, 10, 20]} />
        <M c="#4a6fa5" r={0.4} />
      </mesh>
      {/* Sợi roi helix quay quanh trục X */}
      <group ref={spin} position={[-0.18, 0, 0]}>
        <Tube pts={helix} r={0.05} c="#4a90c4" seg={320} />
        <Ball p={helix[helix.length - 1]} r={0.052} c="#4a90c4" seg={16} />
      </group>
    </group>
  );
};

/** Lông nhung: sợi ngắn thẳng phủ quanh thân (instancing), không chuyển động quật */
const Pili: React.FC = () => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const items = useMemo(() => {
    const rnd = seeded(712367);
    const arr: { pos: THREE.Vector3; quat: THREE.Quaternion; len: number; dir: THREE.Vector3 }[] = [];
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < 170; i++) {
      const x = -2.45 + rnd() * 5.1;
      const a = rnd() * Math.PI * 2;
      // bán kính thân tại vị trí x (que đầu bán cầu, lớp vỏ nhầy r≈1.18)
      const ax = Math.abs(x);
      const rSurf = ax <= 1.65 ? 1.18 : Math.sqrt(Math.max(0.05, 1.18 * 1.18 - (ax - 1.65) * (ax - 1.65)));
      const dir = new THREE.Vector3((rnd() - 0.5) * 0.35, Math.cos(a), Math.sin(a)).normalize();
      const pos = new THREE.Vector3(x, Math.cos(a) * rSurf * 0.98, Math.sin(a) * rSurf * 0.98);
      const quat = new THREE.Quaternion().setFromUnitVectors(up, dir);
      arr.push({ pos, quat, len: 0.2 + rnd() * 0.12, dir });
    }
    return arr;
  }, []);
  React.useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const sc = new THREE.Vector3();
    items.forEach((it, i) => {
      sc.set(1, it.len, 1);
      m.compose(it.pos.clone().addScaledVector(it.dir, it.len / 2), it.quat, sc);
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [items]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} frustumCulled={false}>
      <cylinderGeometry args={[0.008, 0.016, 1, 6]} />
      <M c="#8fb4cc" o={0.8} r={0.6} />
    </instancedMesh>
  );
};

/** Ribosome hạt tròn nhỏ rải trong tế bào chất (instancing) */
const Ribosomes: React.FC = () => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const pts = useMemo(() => {
    const rnd = seeded(998877);
    const arr: V3[] = [];
    while (arr.length < 120) {
      const x = (rnd() - 0.5) * 4.6;
      const a = rnd() * Math.PI * 2;
      const rr = Math.sqrt(rnd()) * 0.78;
      const y = Math.cos(a) * rr;
      const z = Math.sin(a) * rr;
      // tránh chui vào giữa khối DNA vùng nhân
      if (Math.abs(x) < 1.15 && Math.hypot(y, z) < 0.42 && rnd() < 0.8) continue;
      arr.push([x, y, z]);
    }
    return arr;
  }, []);
  React.useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    pts.forEach((p, i) => {
      m.makeTranslation(p[0], p[1], p[2]);
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [pts]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, pts.length]} frustumCulled={false}>
      <sphereGeometry args={[0.042, 14, 10]} />
      <M c="#7fa8c9" r={0.5} />
    </instancedMesh>
  );
};

const Scene: ModelDef['Scene'] = () => {
  const drift = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const g = drift.current;
    if (!g) return;
    const t = clock.getElapsedTime();
    // Roi ở phía sau (-X) quay đẩy tế bào trôi chậm về phía trước (+X),
    // biên độ lớn để nhìn rõ chuyển động bơi, dao động sin mượt lặp vô hạn
    // không giật reset; thân hơi nghiêng theo hướng bơi (nghiêng theo vận tốc)
    g.position.x = Math.sin(t * 0.45) * 0.85;
    g.position.y = Math.sin(t * 0.7 + 1) * 0.09;
    g.rotation.x = Math.sin(t * 0.35) * 0.05;
    g.rotation.z = Math.cos(t * 0.45) * 0.07 + Math.sin(t * 0.3) * 0.02;
  });

  // Vùng nhân: một phân tử DNA vòng cuộn rối thành khối lớn (không nối vào gốc roi)
  const dna = useMemo(() => {
    const mk = (phase: number, sx: number, sy: number, sz: number): V3[] => {
      const pts: V3[] = [];
      for (let i = 0; i < 150; i++) {
        const t = (i / 150) * Math.PI * 2;
        pts.push([
          Math.sin(t * 3 + phase) * sx + Math.sin(t * 7 + phase * 2) * 0.22,
          Math.sin(t * 5 + phase) * sy + Math.cos(t * 3) * 0.14,
          Math.cos(t * 4 + phase) * sz + Math.sin(t * 6) * 0.12,
        ]);
      }
      return pts;
    };
    return [mk(0, 1.05, 0.46, 0.4), mk(2.1, 0.85, 0.52, 0.34), mk(4.2, 1.2, 0.36, 0.44)];
  }, []);

  return (
    <group rotation={[0.12, -0.32, 0]}>
      <group ref={drift}>
        {/* Các lớp bao bọc tách riêng: vỏ nhầy > thành > màng > tế bào chất */}
        <Part id="capsule">
          <RodShell len={3.3} r={1.18} c="#7fa8c9" o={0.26} />
        </Part>
        <Part id="wall">
          <RodShell len={3.35} r={1.06} c="#e8a87c" o={0.5} />
        </Part>
        <Part id="membrane">
          <RodShell len={3.38} r={0.97} c="#e8a87c" o={0.38} />
        </Part>
        <Part id="cytoplasm">
          <RodShell len={3.4} r={0.9} c="#f0d48a" o={0.42} wedge={1.5} />
          {/* Hạt dự trữ */}
          {([[1.85, -0.4, 0.25], [-1.95, 0.35, -0.2], [0.6, -0.62, -0.3]] as V3[]).map((p, i) => (
            <Ball key={i} p={p} r={0.11} c="#e9cf8f" o={0.9} seg={20} />
          ))}
        </Part>

        <Part id="nucleoid">
          {dna.map((pts, k) => (
            <Tube key={k} pts={pts} r={k === 0 ? 0.04 : 0.033} c={k % 2 ? '#9a8fe0' : '#7c6fd0'} closed seg={420} />
          ))}
        </Part>
        <Part id="plasmid">
          <Ring p={[1.75, 0.42, 0.35]} R={0.17} r={0.028} c="#5b8fd6" rot={[0.6, 0.4, 0]} />
          <Ring p={[-1.85, -0.42, 0.3]} R={0.14} r={0.026} c="#5b8fd6" rot={[1.1, 0.3, 0.5]} />
          <Ring p={[1.25, -0.55, -0.35]} R={0.12} r={0.024} c="#5b8fd6" rot={[0.3, 1.0, 0.2]} />
          <Ring p={[-1.35, 0.6, -0.3]} R={0.11} r={0.024} c="#5b8fd6" rot={[0.9, 0.8, 0]} />
        </Part>
        <Part id="ribosome">
          <Ribosomes />
        </Part>
        <Part id="pili">
          <Pili />
        </Part>
        <Part id="flagellum">
          <Flagellum />
        </Part>

        <Label id="flagellum" p={[-4.35, 1.05, 0]} anchor={[-4.15, 0.25, 0]} />
        <Label id="pili" p={[0.55, 1.85, 0]} anchor={[0.45, 1.32, 0.25]} />
        <Label id="capsule" p={[3.05, 1.35, 0]} anchor={[2.55, 0.8, 0.35]} />
        <Label id="wall" p={[3.25, -1.2, 0]} anchor={[2.6, -0.75, 0.4]} />
        <Label id="membrane" p={[1.15, -1.75, 0.3]} anchor={[1.0, -0.98, 0.45]} />
        <Label id="cytoplasm" p={[-2.15, -1.55, 0.3]} anchor={[-1.8, -0.7, 0.5]} />
        <Label id="nucleoid" p={[-0.35, 1.15, 0.7]} anchor={[-0.2, 0.45, 0.45]} />
        <Label id="plasmid" p={[2.05, 0.72, 0.4]} anchor={[1.78, 0.5, 0.38]} />
        <Label id="ribosome" p={[-2.0, 1.2, 0.5]} anchor={[-1.55, 0.55, 0.45]} />
      </group>
    </group>
  );
};

const def: ModelDef = {
  id: 'm07_prokaryote',
  titleVi: 'Tế bào nhân sơ (vi khuẩn)',
  titleEn: 'Prokaryotic cell (bacterium)',
  source: 'SGK Sinh học 10 KNTT – Bài 7, tr. 44–47',
  parts,
  Scene,
  camera: [0.2, 1.6, 11.4],
};
export default def;
