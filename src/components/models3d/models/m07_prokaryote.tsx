import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ModelDef, Part, Label, M, Ball, Tube, Caps, organic } from '../engine';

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
    return organic(new THREE.LatheGeometry(pts, 96, wedge / 2, Math.PI * 2 - wedge), 0.02, 2.2);
  }, [len, r, wedge]);
  return (
    <mesh geometry={geo} rotation={[0, 0, Math.PI / 2]}>
      <M c={c} o={o} r={0.55} side={THREE.DoubleSide} />
    </mesh>
  );
};

/** Một lớp bao cắt mở: vành cắt (rim) dọc 2 mép wedge để đọc rõ phân tầng vỏ nhầy > thành > màng > chất */
const ShellLayer: React.FC<{ len: number; r: number; c: string; o: number; wedge: number; rimC: string; rimR: number }> = ({ len, r, c, o, wedge, rimC, rimR }) => {
  const edges = useMemo(() => {
    const half = len / 2;
    const prof = (x: number) => {
      const ax = Math.abs(x);
      return ax <= half ? r : Math.sqrt(Math.max(0.002, r * r - (ax - half) * (ax - half)));
    };
    return [1, -1].map(sign =>
      Array.from({ length: 41 }, (_, i) => {
        const x = -(half + r) + 0.03 + (i / 40) * (len + 2 * r - 0.06);
        const rho = prof(x);
        return [x, sign * Math.sin(wedge / 2) * rho, Math.cos(wedge / 2) * rho] as V3;
      }));
  }, [len, r, wedge]);
  return (
    <group>
      <RodShell len={len} r={r} c={c} o={o} wedge={wedge} />
      {edges.map((pts, i) => <Tube key={i} pts={pts} r={rimR} c={rimC} seg={120} />)}
    </group>
  );
};

/** Protein màng cắm trên lớp màng (hạt nhỏ, tránh vùng cắt mở phía trước) */
const MembraneProteins: React.FC = () => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const pts = useMemo(() => {
    const rnd = seeded(246810);
    const arr: V3[] = [];
    while (arr.length < 240) {
      const x = -2.45 + rnd() * 4.9;
      const a = rnd() * Math.PI * 2;
      if (Math.sin(a) > 0.68) continue; // chừa cửa cắt mở hướng camera
      const ax = Math.abs(x);
      const rho = ax <= 1.69 ? 0.97 : Math.sqrt(Math.max(0.04, 0.97 * 0.97 - (ax - 1.69) * (ax - 1.69)));
      arr.push([x, Math.cos(a) * rho, Math.sin(a) * rho]);
    }
    return arr;
  }, []);
  React.useEffect(() => {
    const mesh = ref.current; if (!mesh) return;
    const m = new THREE.Matrix4();
    pts.forEach((q, i) => { m.makeTranslation(q[0], q[1], q[2]); mesh.setMatrixAt(i, m); });
    mesh.instanceMatrix.needsUpdate = true;
  }, [pts]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, pts.length]} frustumCulled={false}>
      <sphereGeometry args={[0.045, 10, 8]} />
      <M c="#c98a4a" r={0.6} />
    </instancedMesh>
  );
};

/** Plasmid: vòng DNA xoắn sóng (supercoil) thay vòng torus trơn */
const Plasmid: React.FC<{ p: V3; R: number; rot: V3; phase: number }> = ({ p, R, rot, phase }) => {
  const pts = useMemo(() => Array.from({ length: 72 }, (_, i) => {
    const t = (i / 72) * Math.PI * 2;
    const wob = Math.sin(t * 3 + phase) * R * 0.22;
    return [Math.cos(t) * (R + wob * 0.4), Math.sin(t) * (R - wob * 0.3), Math.sin(t * 2 + phase) * R * 0.3] as V3;
  }), [R, phase]);
  return (
    <group position={p} rotation={rot}>
      <Tube pts={pts} r={0.036} c="#d14f92" closed seg={180} />
      {pts.filter((_, i) => i % 9 === 0).map((q, i) => <Ball key={i} p={q} r={0.042} c="#e07bab" seg={10} />)}
    </group>
  );
};

/** Roi xoắn lò xo quay quanh trục của chính nó + động cơ gốc roi (basal body) */
const Flagellum: React.FC = () => {
  const spin = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    // Quay quanh trục roi (trục X) như chân vịt – không quật qua lại
    if (spin.current) spin.current.rotation.x -= dt * 5.0;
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
          <torusGeometry args={[0.145 - i * 0.013, 0.052, 16, 40]} />
          <M c={i % 2 ? '#aebec6' : '#667985'} r={0.32} m={0.72} />
        </mesh>
      ))}
      <mesh position={[0.05, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.055, 0.34, 10, 20]} />
        <M c="#6d828e" r={0.4} m={0.35} />
      </mesh>
      {/* Vòng C trong tế bào chất + stator (kênh proton) quanh vòng trong màng */}
      <mesh position={[0.34, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.21, 0.055, 14, 40]} />
        <M c="#54666f" r={0.45} m={0.4} />
      </mesh>
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <group key={i} position={[0.16, Math.cos(a) * 0.24, Math.sin(a) * 0.24]} rotation={[a, 0, 0]}>
            <Caps len={0.16} r={0.05} c="#8fa5ae" />
          </group>
        );
      })}
      {/* Móc nối (hook) cong từ trục động cơ ra sợi roi */}
      <Tube pts={[[-0.12, 0, 0], [-0.3, 0.02, 0], [-0.46, 0.1, 0.02], [-0.58, 0.2, 0.03]]} r={0.07} c="#356b78" seg={40} />
      {/* Sợi roi helix quay quanh trục X, hạt flagellin dọc sợi */}
      <group ref={spin} position={[-0.55, 0.2, 0.03]}>
        <Tube pts={helix} r={0.072} c="#3d7f8c" seg={320} />
        {helix.filter((_, i) => i % 8 === 0).map((q, i) => (
          <Ball key={i} p={q} r={0.082} c={i % 2 ? '#35707d' : '#478f9c'} seg={12} />
        ))}
        <Ball p={helix[helix.length - 1]} r={0.078} c="#3d7f8c" seg={16} />
      </group>
    </group>
  );
};

/** Lông nhung cong mềm như ảnh SEM: ống cong ngẫu nhiên có kiểm soát, 4 biến thể instancing */
const Pili: React.FC = () => {
  const variants = useMemo(() => {
    const rnd = seeded(712367);
    return Array.from({ length: 4 }, (_, v) => {
      const bend = 0.22 + v * 0.13;
      const pts = Array.from({ length: 9 }, (_, i) => {
        const t = i / 8;
        return new THREE.Vector3(Math.sin(t * Math.PI * 0.62) * bend * t, t, Math.sin(t * 2.4 + v) * 0.05 * t);
      });
      const curve = new THREE.CatmullRomCurve3(pts);
      return new THREE.TubeGeometry(curve, 20, 0.0135, 6, false);
    });
  }, []);
  const groups = useMemo(() => {
    const rnd = seeded(445123);
    const up = new THREE.Vector3(0, 1, 0);
    const arr: { pos: THREE.Vector3; quat: THREE.Quaternion; len: number }[][] = [[], [], [], []];
    for (let i = 0; i < 380; i++) {
      const x = -2.5 + rnd() * 5.2;
      const a = rnd() * Math.PI * 2;
      const ax = Math.abs(x);
      const rSurf = ax <= 1.65 ? 1.18 : Math.sqrt(Math.max(0.05, 1.18 * 1.18 - (ax - 1.65) * (ax - 1.65)));
      const dir = new THREE.Vector3((rnd() - 0.5) * 0.4, Math.cos(a), Math.sin(a)).normalize();
      const pos = new THREE.Vector3(x, Math.cos(a) * rSurf * 0.97, Math.sin(a) * rSurf * 0.97);
      const quat = new THREE.Quaternion().setFromUnitVectors(up, dir)
        .multiply(new THREE.Quaternion().setFromAxisAngle(up, rnd() * Math.PI * 2));
      arr[i % 4].push({ pos, quat, len: 0.36 + rnd() * 0.42 });
    }
    return arr;
  }, []);
  const refs = useRef<(THREE.InstancedMesh | null)[]>([]);
  React.useEffect(() => {
    const m = new THREE.Matrix4(); const sc = new THREE.Vector3();
    groups.forEach((items, v) => {
      const mesh = refs.current[v]; if (!mesh) return;
      const col = new THREE.Color();
      items.forEach((it, i) => {
        sc.set(1, it.len, 1);
        m.compose(it.pos, it.quat, sc);
        mesh.setMatrixAt(i, m);
        col.setHSL(0.52, 0.32, 0.34 + ((i * 37) % 10) * 0.016);
        mesh.setColorAt(i, col);
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    });
  }, [groups]);
  return (
    <group>
      {variants.map((geo, v) => (
        <instancedMesh key={v} ref={el => (refs.current[v] = el)} args={[geo, undefined, groups[v].length]} frustumCulled={false}>
          <M c="#5d9aa6" o={0.95} r={0.6} />
        </instancedMesh>
      ))}
    </group>
  );
};

/** Hạt sần trên bề mặt vỏ nhầy như ảnh SEM (instancing, mật độ cao) */
const SurfaceGranules: React.FC = () => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const items = useMemo(() => {
    const rnd = seeded(314159);
    const arr: { p: V3; s: number }[] = [];
    for (let i = 0; i < 950; i++) {
      const x = -2.55 + rnd() * 5.3;
      const a = rnd() * Math.PI * 2;
      const ax = Math.abs(x);
      const rSurf = ax <= 1.65 ? 1.19 : Math.sqrt(Math.max(0.04, 1.19 * 1.19 - (ax - 1.65) * (ax - 1.65)));
      arr.push({ p: [x, Math.cos(a) * rSurf, Math.sin(a) * rSurf], s: 0.45 + rnd() * 1.3 });
    }
    return arr;
  }, []);
  React.useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    items.forEach((it, i) => {
      m.makeScale(it.s, it.s, it.s).setPosition(it.p[0], it.p[1], it.p[2]);
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [items]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} frustumCulled={false}>
      <sphereGeometry args={[0.02, 8, 6]} />
      <M c="#3d828e" r={0.78} />
    </instancedMesh>
  );
};

/** Ribosome hạt tròn nhỏ rải trong tế bào chất (instancing) */
const Ribosomes: React.FC = () => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const ref2 = useRef<THREE.InstancedMesh>(null);
  const pts = useMemo(() => {
    const rnd = seeded(998877);
    const arr: V3[] = [];
    while (arr.length < 420) {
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
    const m = new THREE.Matrix4();
    if (ref.current) {
      pts.forEach((p, i) => { m.makeTranslation(p[0], p[1], p[2]); ref.current!.setMatrixAt(i, m); });
      ref.current.instanceMatrix.needsUpdate = true;
    }
    if (ref2.current) {
      pts.forEach((p, i) => { m.makeTranslation(p[0] + 0.032, p[1] + 0.026, p[2] + 0.012); ref2.current!.setMatrixAt(i, m); });
      ref2.current.instanceMatrix.needsUpdate = true;
    }
  }, [pts]);
  return (
    <group>
      <instancedMesh ref={ref} args={[undefined, undefined, pts.length]} frustumCulled={false}>
        <sphereGeometry args={[0.034, 10, 8]} />
        <M c="#d9a441" r={0.55} />
      </instancedMesh>
      <instancedMesh ref={ref2} args={[undefined, undefined, pts.length]} frustumCulled={false}>
        <sphereGeometry args={[0.023, 10, 8]} />
        <M c="#c28f33" r={0.55} />
      </instancedMesh>
    </group>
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
    g.position.x = Math.sin(t * 0.45) * 0.62;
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
    return [mk(0, 1.05, 0.46, 0.42), mk(2.1, 0.85, 0.52, 0.36), mk(4.2, 1.2, 0.36, 0.46), mk(1.05, 0.7, 0.4, 0.3), mk(3.3, 0.95, 0.3, 0.5)];
  }, []);

  return (
    <group rotation={[0.12, -0.32, 0]}>
      <group ref={drift}>
        {/* Các lớp bao bọc tách riêng: vỏ nhầy > thành > màng > tế bào chất */}
        <Part id="capsule">
          <ShellLayer len={3.3} r={1.2} c="#357a86" o={0.38} wedge={0.95} rimC="#3d828e" rimR={0.045} />
          <SurfaceGranules />
        </Part>
        <Part id="wall">
          <ShellLayer len={3.35} r={1.07} c="#b08a35" o={0.55} wedge={1.25} rimC="#c9a24a" rimR={0.052} />
        </Part>
        <Part id="membrane">
          <ShellLayer len={3.38} r={0.97} c="#1d4a54" o={0.8} wedge={1.55} rimC="#d97b5a" rimR={0.04} />
          <MembraneProteins />
        </Part>
        <Part id="cytoplasm">
          <ShellLayer len={3.4} r={0.9} c="#38665e" o={0.5} wedge={1.85} rimC="#4a7a72" rimR={0.034} />
          {/* Hạt dự trữ */}
          {([[1.85, -0.4, 0.25], [-1.95, 0.35, -0.2], [0.6, -0.62, -0.3]] as V3[]).map((p, i) => (
            <Ball key={i} p={p} r={0.11} c="#c9973f" o={0.95} seg={20} />
          ))}
        </Part>

        <Part id="nucleoid">
          {dna.map((pts, k) => (
            <Tube key={k} pts={pts} r={k === 0 ? 0.048 : 0.036} c={k % 2 ? '#9a6dc0' : '#7f55ab'} closed seg={420} />
          ))}
          {dna[0].filter((_, i) => i % 11 === 0).map((q, i) => (
            <Ball key={i} p={q} r={0.058} c="#b48fd4" seg={12} />
          ))}
        </Part>
        <Part id="plasmid">
          <Plasmid p={[1.75, 0.42, 0.35]} R={0.19} rot={[0.6, 0.4, 0]} phase={0.7} />
          <Plasmid p={[-1.85, -0.42, 0.3]} R={0.16} rot={[1.1, 0.3, 0.5]} phase={2.4} />
          <Plasmid p={[1.25, -0.55, -0.35]} R={0.14} rot={[0.3, 1.0, 0.2]} phase={4.1} />
          <Plasmid p={[-1.35, 0.6, -0.3]} R={0.13} rot={[0.9, 0.8, 0]} phase={5.6} />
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
        <Label id="pili" p={[0.7, 2.05, 0]} anchor={[0.45, 1.32, 0.25]} />
        <Label id="capsule" p={[2.95, 1.5, 0.4]} anchor={[1.5, 0.55, 1.07]} />
        <Label id="wall" p={[2.5, -1.85, 0.5]} anchor={[0.9, -0.63, 0.87]} />
        <Label id="membrane" p={[0.1, -2.0, 0.5]} anchor={[0.35, -0.68, 0.69]} onlySelected />
        <Label id="cytoplasm" p={[-2.3, -1.7, 0.4]} anchor={[-1.6, -0.5, 0.62]} onlySelected />
        <Label id="nucleoid" p={[-0.45, 1.55, 0.7]} anchor={[-0.2, 0.45, 0.45]} />
        <Label id="plasmid" p={[2.05, 0.72, 0.4]} anchor={[1.78, 0.5, 0.38]} onlySelected />
        <Label id="ribosome" p={[-2.0, 1.2, 0.5]} anchor={[-1.55, 0.55, 0.45]} onlySelected />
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
  camera: [0.1, 1.3, 9.6],
  theme: 'microscope',
};
export default def;
