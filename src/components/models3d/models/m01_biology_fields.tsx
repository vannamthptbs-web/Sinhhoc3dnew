import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, M, Ball, Tube, Ring, Spin, Caps, Cyl, Rod, Bob, organic } from '../engine';

type V3 = [number, number, number];

const parts: ModelDef['parts'] = [
  { id: 'biology', nameVi: 'Sinh học', nameEn: 'Biology', ipa: '/baɪˈɒlədʒi/', color: '#22d3ee', descVi: 'Ngành khoa học nghiên cứu về sự sống; đối tượng là các sinh vật cùng các cấp độ tổ chức của thế giới sống.', descEn: 'The science of life; it studies organisms and all levels of organisation of the living world.' },
  { id: 'basic', nameVi: 'Nghiên cứu cơ bản', nameEn: 'Basic research', ipa: '/ˈbeɪsɪk rɪˈsɜːtʃ/', color: '#38bdf8', descVi: 'Tìm hiểu cấu trúc các cấp độ tổ chức sống, phân loại, cách thức vận hành và tiến hoá của thế giới sống.', descEn: 'Studies the structure, classification, functioning and evolution of the living world.' },
  { id: 'applied', nameVi: 'Nghiên cứu ứng dụng', nameEn: 'Applied research', ipa: '/əˈplaɪd rɪˈsɜːtʃ/', color: '#a78bfa', descVi: 'Đưa những phát kiến mới về sinh học vào thực tiễn đời sống; hai lĩnh vực ngày càng giao thoa.', descEn: 'Brings new biological discoveries into everyday life; the two fields increasingly overlap.' },
  { id: 'medicine', nameVi: 'Y – dược học', nameEn: 'Medicine & pharmacy', ipa: '/ˈmedsn ənd ˈfɑːməsi/', color: '#f43f5e', descVi: 'Thuốc hướng đích tác động tới protein riêng biệt chữa bệnh hiểm nghèo như ung thư; vaccine mRNA; y học cá thể hoá.', descEn: 'Targeted drugs act on specific proteins to treat diseases such as cancer; mRNA vaccines; personalised medicine.' },
  { id: 'forensics', nameVi: 'Pháp y', nameEn: 'Forensic science', ipa: '/fəˈrensɪk ˈsaɪəns/', color: '#f59e0b', descVi: 'Giải trình tự DNA từ sợi tóc, vết máu… "dấu vân tay DNA" giúp nhận diện cá thể, xác định quan hệ huyết thống.', descEn: 'DNA from hair or blood is sequenced; a DNA fingerprint identifies individuals and family relationships.' },
  { id: 'agriculture', nameVi: 'Nông – lâm – ngư nghiệp', nameEn: 'Agriculture, forestry & fisheries', ipa: '/ˈæɡrɪkʌltʃə/', color: '#22c55e', descVi: 'Tạo giống năng suất cao, sinh vật biến đổi gene, nhân giống bằng nuôi cấy mô, nhân bản động vật.', descEn: 'Breeding high-yield varieties, GM organisms, tissue-culture propagation and animal cloning.' },
  { id: 'food', nameVi: 'Công nghệ thực phẩm', nameEn: 'Food technology', ipa: '/fuːd tekˈnɒlədʒi/', color: '#fb923c', descVi: 'Sản xuất sữa chua và sản phẩm lên men; biện pháp bảo quản thực phẩm lâu dài.', descEn: 'Making yogurt and other fermented products; methods to preserve food for a long time.' },
  { id: 'environment', nameVi: 'Bảo vệ môi trường', nameEn: 'Environmental protection', ipa: '/ɪnˌvaɪrənˈmentl prəˈtekʃn/', color: '#10b981', descVi: 'Vi sinh vật làm sạch nơi ô nhiễm phóng xạ, kim loại nặng (Deinococcus radiodurans, Shewanella oneidensis); năng lượng sạch.', descEn: 'Microbes clean up radiation and heavy metals (Deinococcus radiodurans, Shewanella oneidensis); clean energy.' },
  { id: 'biomimetics', nameVi: 'Phỏng sinh học', nameEn: 'Biomimetics', ipa: '/ˌbaɪəʊmɪˈmetɪks/', color: '#94a3b8', descVi: 'Công nghệ bắt chước sinh vật, VD robot "giao tiếp" với nhau như loài kiến.', descEn: 'Technology that copies living things, e.g. robots that "communicate" like ants.' },
  { id: 'sustainable', nameVi: 'Phát triển bền vững', nameEn: 'Sustainable development', ipa: '/səˈsteɪnəbl dɪˈveləpmənt/', color: '#4ade80', descVi: 'Đáp ứng nhu cầu hiện tại nhưng không làm tổn hại khả năng đáp ứng nhu cầu của thế hệ tương lai (WCED, 1987).', descEn: 'Meeting present needs without harming the ability of future generations to meet theirs (WCED, 1987).' },
];

/**
 * Bài 1 – pilot v4 cụm C: lĩnh vực sinh học bằng VẬT THẬT LỚN lấp khung,
 * bỏ cầu kính/icon phẳng. DNA trung tâm quay chậm; 6 lĩnh vực quanh hai cột
 * (y–dược, môi trường, thực phẩm | nông–ngư, pháp y, phỏng sinh học);
 * nghiên cứu cơ bản/ứng dụng + phát triển bền vững là vật phụ nhỏ,
 * nhãn phụ onlySelected. Theme daylight, màu trầm.
 */
function seeded(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

const OrgBall: React.FC<{ p?: V3; r?: number; c: string; o?: number; s?: V3; rot?: V3; amp?: number; rough?: number }> =
  ({ p = [0, 0, 0], r = 0.4, c, o, s, rot, amp = 0.035, rough }) => {
    const geo = useMemo(() => organic(new THREE.SphereGeometry(r, 44, 32), amp * r, 2.6), [r, amp]);
    return (
      <mesh position={p} scale={s} rotation={rot} geometry={geo}>
        <M c={c} o={o} r={rough ?? 0.58} side={o !== undefined && o < 0.9 ? THREE.DoubleSide : undefined} />
      </mesh>
    );
  };

const Instanced: React.FC<{ items: { p: V3; s?: V3; e?: V3 }[]; r: number; c: string; o?: number }> =
  ({ items, r, c, o }) => {
    const ref = useRef<THREE.InstancedMesh>(null);
    React.useEffect(() => {
      const mesh = ref.current;
      if (!mesh) return;
      const m = new THREE.Matrix4();
      const q = new THREE.Quaternion();
      items.forEach((it, i) => {
        q.setFromEuler(new THREE.Euler(...(it.e ?? [0, 0, 0])));
        m.compose(new THREE.Vector3(...it.p), q, new THREE.Vector3(...(it.s ?? [1, 1, 1])));
        mesh.setMatrixAt(i, m);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }, [items]);
    return (
      <instancedMesh ref={ref} args={[undefined, undefined, items.length]} frustumCulled={false}>
        <sphereGeometry args={[r, 16, 12]} />
        <M c={c} o={o} r={0.6} />
      </instancedMesh>
    );
  };

/** Lá thật: khối lathe nhọn hai đầu, dẹt, có gân chính + gân phụ mặt trước */
const Leaf: React.FC<{ p?: V3; rot?: V3; len?: number; wid?: number; c?: string; vein?: boolean }> =
  ({ p = [0, 0, 0], rot, len = 0.9, wid = 0.2, c = '#3d7d44', vein }) => {
    const geo = useMemo(() => {
      const pts: THREE.Vector2[] = [];
      for (let i = 0; i <= 20; i++) {
        const u = i / 20;
        pts.push(new THREE.Vector2(Math.max(0.004, wid * Math.pow(Math.sin(Math.PI * u), 0.75)), (u - 0.5) * len));
      }
      return organic(new THREE.LatheGeometry(pts, 28), 0.008, 3);
    }, [len, wid]);
    return (
      <group position={p} rotation={rot}>
        <mesh geometry={geo} scale={[1, 1, 0.2]}>
          <M c={c} r={0.62} />
        </mesh>
        {vein && (
          <group position={[0, 0, wid * 0.2 + 0.004]}>
            <Rod a={[0, -len * 0.48, 0]} b={[0, len * 0.48, 0]} r={0.012} c="#cfe3b8" />
            {[-0.3, -0.12, 0.06, 0.24].map((f, i) => (
              <group key={i}>
                <Rod a={[0, len * f, 0]} b={[wid * 0.72, len * (f + 0.13), 0]} r={0.006} c="#a9c98d" />
                <Rod a={[0, len * f, 0]} b={[-wid * 0.72, len * (f + 0.13), 0]} r={0.006} c="#a9c98d" />
              </group>
            ))}
          </group>
        )}
      </group>
    );
  };

const Plinth: React.FC = () => (
  <group position={[0, -0.84, 0]}>
    <Cyl rt={1.02} rb={1.08} h={0.1} c="#aebcc4" />
    <Ring p={[0, 0.055, 0]} R={0.98} r={0.016} c="#8fa3ad" rot={[Math.PI / 2, 0, 0]} />
  </group>
);

/** DNA trung tâm: hai mạch ống dày + bậc thang hai màu, hạt nút backbone */
const Helix: React.FC = () => {
  const pts = useMemo(() => Array.from({ length: 49 }, (_, i) => {
    const t = i * 0.4, y = -2.15 + i * 0.09;
    return {
      a: [Math.cos(t) * 0.52, y, Math.sin(t) * 0.52] as V3,
      b: [Math.cos(t + Math.PI) * 0.52, y, Math.sin(t + Math.PI) * 0.52] as V3,
    };
  }), []);
  return (
    <Spin speed={0.4}>
      <Tube pts={pts.map(q => q.a)} r={0.105} c="#4a7fa5" seg={200} />
      <Tube pts={pts.map(q => q.b)} r={0.105} c="#b5657d" seg={200} />
      {pts.filter((_, i) => i % 3 === 0).map((q, i) => (
        <group key={i}>
          <Rod a={q.a} b={[0, q.a[1], 0]} r={0.055} c={i % 2 ? '#7fa8c4' : '#d9a05b'} />
          <Rod a={[0, q.a[1], 0]} b={q.b} r={0.055} c={i % 2 ? '#c98a9b' : '#7d9b6a'} />
          <Ball p={q.a} r={0.125} c="#3d6b8c" />
          <Ball p={q.b} r={0.125} c="#9c4f66" />
        </group>
      ))}
    </Spin>
  );
};

/** Y–dược: ống nghe thật + lọ thuốc + viên nang + thập đỏ */
const Medicine: React.FC = () => (
  <group>
    <Plinth />
    <group position={[-0.1, 0.44, -0.38]} scale={1.18}>
      <Caps len={0.62} r={0.17} c="#a83a2c" />
      <Caps len={0.62} r={0.17} c="#a83a2c" rot={[0, 0, Math.PI / 2]} />
    </group>
    {/* lọ thuốc amber, nắp vặn, nhãn giấy */}
    <group position={[-0.55, -0.38, 0.32]}>
      <Cyl rt={0.25} rb={0.27} h={0.66} c="#9c5a1e" o={0.92} />
      <Cyl p={[0, -0.04, 0]} rt={0.262} h={0.3} c="#ece2cc" />
      <Cyl p={[0, 0.42, 0]} rt={0.27} h={0.16} c="#d8dde0" />
      <Ring p={[0, 0.34, 0]} R={0.27} r={0.02} c="#9aa6ad" rot={[Math.PI / 2, 0, 0]} />
    </group>
    {/* ống nghe: ống chữ U, càng tai, mặt nghe kim loại */}
    <Tube pts={[[0.02, 0.62, 0.3], [-0.06, 0.05, 0.42], [0.18, -0.42, 0.48], [0.55, -0.55, 0.48]]} r={0.055} c="#1f4e4a" seg={64} />
    <Rod a={[0.02, 0.62, 0.3]} b={[-0.16, 0.92, 0.22]} r={0.028} c="#8a97a3" />
    <Rod a={[0.02, 0.62, 0.3]} b={[0.22, 0.9, 0.38]} r={0.028} c="#8a97a3" />
    <Ball p={[-0.18, 0.95, 0.21]} r={0.06} c="#2b2f33" />
    <Ball p={[0.24, 0.93, 0.39]} r={0.06} c="#2b2f33" />
    <group position={[0.68, -0.52, 0.5]} rotation={[Math.PI / 2.4, 0, 0]}>
      <Cyl rt={0.22} h={0.09} c="#8a97a3" />
      <Cyl p={[0, 0.05, 0]} rt={0.16} h={0.03} c="#d7dee3" />
      <Ball p={[0, 0.08, 0]} r={0.05} c="#5b6670" s={[1, 0.5, 1]} />
    </group>
    {/* viên nang hai màu trên đế */}
    {[[-0.05, -0.72, 0.55, 0.5], [0.28, -0.74, 0.62, -0.4]].map(([x, y, z, rz], i) => (
      <group key={i} position={[x, y, z]} rotation={[Math.PI / 2, 0, rz]}>
        <Caps p={[0, 0.09, 0]} len={0.1} r={0.085} c={i ? '#c25e7a' : '#4a7fa5'} />
        <Caps p={[0, -0.09, 0]} len={0.1} r={0.085} c="#ece2cc" />
      </group>
    ))}
  </group>
);

/** Nông–lâm–ngư: khóm lúa trĩu hạt + cá chép trong ao */
const Agriculture: React.FC = () => {
  const grains = useMemo(() => {
    const rnd = seeded(777);
    const items: { p: V3; s: V3; e: V3 }[] = [];
    [-0.62, -0.34, -0.06, 0.2].forEach((sx, si) => {
      for (let i = 0; i < 11; i++) {
        const u = i / 10;
        items.push({
          p: [sx + 0.16 + u * 0.34, 0.78 - u * u * 0.42 + (rnd() - 0.5) * 0.05, -0.28 + (si % 2) * 0.14 + (rnd() - 0.5) * 0.07],
          s: [0.55, 1.5, 0.55],
          e: [0, 0, -0.5 - u * 0.7],
        });
      }
    });
    return items;
  }, []);
  return (
    <group>
      <Plinth />
      <group scale={[1, 1, 0.72]} position={[0.1, -0.76, 0.28]}>
        <Cyl rt={0.92} h={0.09} c="#3d7ea6" o={0.92} />
      </group>
      <Ring p={[0.35, -0.7, 0.5]} R={0.3} r={0.014} c="#bcd9e8" rot={[Math.PI / 2, 0, 0]} />
      <OrgBall p={[-0.25, -0.68, -0.3]} r={0.8} c="#5d4630" s={[1.1, 0.34, 0.66]} amp={0.06} />
      {[-0.62, -0.34, -0.06, 0.2].map((sx, si) => (
        <group key={si}>
          <Tube pts={[[sx, -0.55, -0.28 + (si % 2) * 0.14], [sx + 0.04, 0.15, -0.26 + (si % 2) * 0.14], [sx + 0.16, 0.78, -0.28 + (si % 2) * 0.14]]} r={0.026} c="#4a7d3a" seg={40} />
          <Leaf p={[sx - 0.22, 0.28, -0.2 + (si % 2) * 0.14]} rot={[0, 0.3, 0.85]} len={0.95} wid={0.075} c="#548c4a" />
          <Leaf p={[sx + 0.24, 0.05, -0.18 + (si % 2) * 0.14]} rot={[0, -0.3, -0.95]} len={0.85} wid={0.07} c="#3d7d44" />
          <Tube pts={[[sx + 0.16, 0.78, -0.28 + (si % 2) * 0.14], [sx + 0.36, 0.62, -0.28 + (si % 2) * 0.14], [sx + 0.52, 0.38, -0.28 + (si % 2) * 0.14]]} r={0.014} c="#b08d3e" seg={32} />
        </group>
      ))}
      <Instanced items={grains} r={0.045} c="#d9a83c" />
      {/* cá chép */}
      <Bob amp={0.045} speed={2.2}>
        <group position={[0.38, -0.42, 0.48]} rotation={[0, -0.35, 0.06]}>
          <OrgBall r={0.42} c="#c96a2e" s={[1.45, 0.6, 0.36]} amp={0.02} />
          <OrgBall p={[0.05, -0.1, 0.02]} r={0.36} c="#e8c9a0" s={[1.3, 0.42, 0.3]} amp={0.02} />
          {[-0.25, 0.02, 0.28].map((x, i) => (
            <group key={i} position={[x, 0, 0]} scale={[1, 1, 0.55]}>
              <Ring R={0.24 - i * 0.015} r={0.018} c="#a34e1f" rot={[0, Math.PI / 2, 0]} arc={Math.PI * 1.25} />
            </group>
          ))}
          <group position={[0.68, 0.02, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <mesh position={[0.1, 0.12, 0]} rotation={[0, 0, 0.5]} scale={[1, 1, 0.22]}>
              <coneGeometry args={[0.17, 0.42, 24]} /><M c="#b85a24" r={0.6} />
            </mesh>
            <mesh position={[-0.1, 0.12, 0]} rotation={[0, 0, -0.5]} scale={[1, 1, 0.22]}>
              <coneGeometry args={[0.17, 0.42, 24]} /><M c="#b85a24" r={0.6} />
            </mesh>
          </group>
          <Leaf p={[0.05, 0.3, 0]} rot={[0, 0, -1.15]} len={0.5} wid={0.13} c="#a34e1f" />
          <Ball p={[-0.42, 0.07, 0.13]} r={0.045} c="#1c1c1c" />
          <Ball p={[-0.44, 0.1, 0.16]} r={0.016} c="#ffffff" />
        </group>
      </Bob>
      {[0.78, 0.92].map((x, i) => (
        <Ball key={i} p={[x, -0.55 + i * 0.22, 0.55]} r={0.05 + i * 0.02} c="#cfe4ea" o={0.55} />
      ))}
    </group>
  );
};

/** Môi trường: cây tán lá hữu cơ, nấm, mầm, giọt nước */
const Environment: React.FC = () => (
  <group>
    <Plinth />
    <OrgBall p={[0, -0.74, 0]} r={0.85} c="#4a6b3a" s={[1.12, 0.3, 0.78]} amp={0.07} />
    <Cyl p={[-0.18, -0.22, -0.05]} rt={0.13} rb={0.24} h={1.05} c="#6b4a2f" />
    <Tube pts={[[-0.18, 0.2, -0.05], [-0.55, 0.55, 0], [-0.78, 0.72, 0.05]]} r={0.06} c="#6b4a2f" seg={32} />
    <Tube pts={[[-0.18, 0.28, -0.05], [0.18, 0.62, -0.1], [0.42, 0.8, -0.05]]} r={0.055} c="#75543a" seg={32} />
    <Tube pts={[[-0.18, 0.32, -0.05], [-0.1, 0.75, 0.12], [-0.05, 0.98, 0.15]]} r={0.05} c="#6b4a2f" seg={32} />
    {([
      [-0.72, 0.78, 0.05, 0.42, '#2f6b3a'], [0.45, 0.85, -0.05, 0.46, '#3d7d44'],
      [-0.05, 1.02, 0.12, 0.5, '#356f3e'], [-0.42, 0.62, 0.28, 0.36, '#548c4a'],
      [0.28, 0.6, 0.3, 0.38, '#477f42'], [-0.15, 0.82, -0.32, 0.4, '#2c6336'],
    ] as [number, number, number, number, string][]).map(([x, y, z, r, c], i) => (
      <OrgBall key={i} p={[x, y, z]} r={r} c={c} amp={0.09} rough={0.75} />
    ))}
    {/* nấm */}
    <group position={[0.62, -0.62, 0.42]}>
      <Cyl rt={0.07} rb={0.1} h={0.3} c="#ece2cc" />
      <OrgBall p={[0, 0.2, 0]} r={0.24} c="#a83a2c" s={[1, 0.58, 1]} amp={0.03} />
      {[[0.1, 0.3, 0.12], [-0.12, 0.28, 0.08], [0.02, 0.34, -0.1]].map((p, i) => (
        <Ball key={i} p={p as V3} r={0.035} c="#f4ead2" s={[1, 0.5, 1]} />
      ))}
    </group>
    <Leaf p={[-0.68, -0.42, 0.45]} rot={[0, 0.4, 0.5]} len={0.55} wid={0.13} c="#5d9b52" vein />
    <Leaf p={[-0.52, -0.45, 0.5]} rot={[0, -0.3, -0.45]} len={0.48} wid={0.12} c="#477f42" vein />
    {/* giọt nước */}
    <group position={[0.82, 0.05, 0.3]}>
      <OrgBall r={0.17} c="#5b9bc4" o={0.75} s={[0.82, 1.05, 0.82]} amp={0.01} rough={0.15} />
      <mesh position={[0, 0.2, 0]}><coneGeometry args={[0.09, 0.24, 24]} /><M c="#5b9bc4" o={0.75} r={0.15} /></mesh>
      <Ball p={[-0.06, 0.02, 0.12]} r={0.035} c="#ffffff" o={0.9} s={[0.7, 1.4, 0.4]} />
    </group>
  </group>
);

/** Pháp y: kính lúp lớn trên thẻ vân tay + ống máu + sợi tóc */
const Forensics: React.FC = () => {
  const ridges = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const r = 0.1 + i * 0.075;
    const a0 = -2.5 + i * 0.22, a1 = 2.2 - i * 0.12;
    return Array.from({ length: 25 }, (_, k) => {
      const a = a0 + (k / 24) * (a1 - a0);
      return [-0.18 + Math.cos(a) * r, 0.12 + Math.sin(a) * r * 1.22, -0.02] as V3;
    });
  }), []);
  return (
    <group>
      <Plinth />
      <group position={[-0.15, 0.02, -0.22]} rotation={[0, 0.12, 0]}>
        <Cyl rt={0.8} h={0.06} c="#e8ddc8" rot={[Math.PI / 2, 0, 0]} />
        <Ring R={0.8} r={0.025} c="#b09a72" />
      </group>
      {ridges.map((pts, i) => <Tube key={i} pts={pts} r={0.017} c="#5a3a26" seg={64} />)}
      <Tube pts={[[-0.62, -0.5, 0.02], [-0.3, -0.34, 0.06], [0.05, -0.52, 0.02], [0.3, -0.38, 0.06]]} r={0.012} c="#2b2118" seg={48} />
      {/* kính lúp nghiêng, tay cầm gỗ */}
      <group position={[0.34, 0.08, 0.38]} rotation={[0.08, -0.18, -0.12]}>
        <Ring R={0.54} r={0.07} c="#4a5560" />
        <Ball r={0.52} c="#cfe4ea" o={0.2} s={[1, 1, 0.09]} seg={48} />
        <Ball p={[-0.2, 0.24, 0.06]} r={0.07} c="#ffffff" o={0.75} s={[1.9, 0.55, 0.25]} />
        <Caps p={[0.52, -0.62, 0]} len={0.55} r={0.095} c="#8a5a33" rot={[0, 0, 0.72]} />
        <Ball p={[0.72, -0.82, 0]} r={0.1} c="#75502c" />
      </group>
      {/* ống nghiệm máu */}
      <group position={[-0.78, -0.32, 0.3]} rotation={[0, 0, 0.14]}>
        <Cyl rt={0.11} rb={0.1} h={0.78} c="#dfe9ec" o={0.4} open />
        <Ball p={[0, -0.39, 0]} r={0.1} c="#dfe9ec" o={0.45} s={[1, 0.65, 1]} />
        <Cyl p={[0, -0.18, 0]} rt={0.09} h={0.42} c="#8c2b23" o={0.95} />
        <Ring p={[0, 0.39, 0]} R={0.11} r={0.018} c="#b9c8ce" rot={[Math.PI / 2, 0, 0]} />
      </group>
    </group>
  );
};

/** Thực phẩm: hũ sữa chua + dâu, ổ bánh mì, miếng phô mai */
const Food: React.FC = () => (
  <group>
    <Plinth />
    <group position={[-0.42, -0.34, 0.22]}>
      <Cyl rt={0.36} rb={0.32} h={0.78} c="#dfe9ec" o={0.35} />
      <Cyl p={[0, -0.06, 0]} rt={0.325} h={0.62} c="#f4ead8" />
      <Cyl p={[0, -0.12, 0]} rt={0.368} h={0.3} c="#c47a3a" o={0.95} />
      <Ring p={[0, 0.4, 0]} R={0.3} r={0.07} c="#faf3e3" rot={[Math.PI / 2, 0, 0]} />
      <Ring p={[0.03, 0.48, 0]} R={0.18} r={0.06} c="#faf3e3" rot={[Math.PI / 2, 0, 0]} />
      <Ball p={[0.05, 0.56, 0]} r={0.09} c="#faf3e3" s={[1, 0.8, 1]} />
      <group position={[0.3, 0.48, 0.14]} rotation={[0, 0, -0.5]}>
        <OrgBall r={0.14} c="#a83a3a" s={[0.85, 1.15, 0.85]} amp={0.03} />
        <Leaf p={[0, 0.17, 0]} rot={[0, 0, 0.4]} len={0.22} wid={0.07} c="#3d7d44" />
      </group>
    </group>
    {/* bánh mì */}
    <group position={[0.48, -0.52, 0.05]} rotation={[0, -0.35, 0]}>
      <OrgBall r={0.46} c="#a8743a" s={[1.3, 0.62, 0.82]} amp={0.045} rough={0.8} />
      <OrgBall p={[0, 0.12, 0]} r={0.4} c="#c08b4a" s={[1.22, 0.5, 0.74]} amp={0.045} rough={0.8} />
      {[-0.3, 0, 0.3].map((x, i) => (
        <Caps key={i} p={[x, 0.3, 0.05]} len={0.24} r={0.045} c="#ecd9ae" rot={[Math.PI / 2.3, 0, 0.5]} />
      ))}
    </group>
    {/* phô mai tam giác */}
    <group position={[0.02, -0.72, 0.68]} rotation={[0, 0.7, 0]}>
      <mesh rotation={[0, 0, 0]}>
        <cylinderGeometry args={[0.44, 0.44, 0.2, 28, 1, false, 0, 1.15]} />
        <M c="#d9a83c" r={0.55} />
      </mesh>
      {[[0.18, 0.11, 0.1], [0.3, 0.11, -0.04], [0.1, 0.11, -0.14]].map((p, i) => (
        <Ball key={i} p={p as V3} r={0.05} c="#b8892e" s={[1, 0.35, 1]} />
      ))}
    </group>
  </group>
);

/** Phỏng sinh học: kiến robot kim loại cõng lá */
const Biomimetics: React.FC = () => (
  <group>
    <Plinth />
    <group position={[0, -0.18, 0.1]} rotation={[0, -0.25, 0]}>
      <OrgBall p={[-0.55, 0.12, 0]} r={0.44} c="#5b6670" s={[1.25, 0.88, 0.88]} amp={0.02} rough={0.35} />
      {[-0.78, -0.52, -0.26].map((x, i) => (
        <group key={i} position={[x, 0.12, 0]} scale={[1, 1, 0.92]}>
          <Ring R={0.37 - Math.abs(i - 1) * 0.03} r={0.022} c="#39424a" rot={[0, Math.PI / 2, 0]} />
        </group>
      ))}
      <OrgBall p={[0.08, 0.16, 0]} r={0.3} c="#6d7882" amp={0.02} rough={0.35} />
      <OrgBall p={[0.58, 0.3, 0]} r={0.33} c="#5b6670" amp={0.02} rough={0.35} />
      <Ball p={[0.78, 0.4, 0.16]} r={0.075} c="#59c2d4" />
      <Ball p={[0.78, 0.4, -0.16]} r={0.075} c="#59c2d4" />
      <Tube pts={[[0.72, 0.58, 0.14], [0.98, 0.92, 0.26], [1.18, 1.0, 0.3]]} r={0.022} c="#39424a" seg={40} />
      <Tube pts={[[0.72, 0.58, -0.14], [0.98, 0.92, -0.26], [1.18, 1.0, -0.3]]} r={0.022} c="#39424a" seg={40} />
      <Ball p={[1.2, 1.01, 0.31]} r={0.045} c="#59c2d4" />
      <Ball p={[1.2, 1.01, -0.31]} r={0.045} c="#59c2d4" />
      <OrgBall p={[-0.5, 0.48, 0]} r={0.3} c="#2f6b6e" s={[1.15, 0.32, 0.8]} amp={0.015} rough={0.3} />
      {[-0.68, -0.5, -0.32].map((x, i) => (
        <Ball key={i} p={[x, 0.56, 0.12]} r={0.032} c="#d9a83c" />
      ))}
      {[-0.25, 0.05, 0.32].map((x, i) => (
        <group key={i}>
          <Rod a={[x, 0.02, 0.22]} b={[x - 0.16, -0.34, 0.52]} r={0.032} c="#39424a" />
          <Rod a={[x - 0.16, -0.34, 0.52]} b={[x - 0.3, -0.62, 0.66]} r={0.026} c="#4a5560" />
          <Ball p={[x - 0.16, -0.34, 0.52]} r={0.05} c="#8a97a3" />
          <Rod a={[x, 0.02, -0.22]} b={[x - 0.16, -0.34, -0.52]} r={0.032} c="#39424a" />
          <Rod a={[x - 0.16, -0.34, -0.52]} b={[x - 0.3, -0.62, -0.66]} r={0.026} c="#4a5560" />
          <Ball p={[x - 0.16, -0.34, -0.52]} r={0.05} c="#8a97a3" />
        </group>
      ))}
      <Leaf p={[0.72, 0.92, 0]} rot={[0.2, 0.3, -0.7]} len={0.85} wid={0.24} c="#548c4a" vein />
    </group>
  </group>
);

/** Nghiên cứu cơ bản: tế bào thật có nhân + ti thể */
const BasicCell: React.FC = () => {
  const dots = useMemo(() => {
    const rnd = seeded(31337);
    return Array.from({ length: 30 }, () => {
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 0.34;
      return { p: [Math.cos(a) * rr, Math.sin(a) * rr, (rnd() - 0.3) * 0.3] as V3, s: [0.7 + rnd() * 0.8, 0.7 + rnd() * 0.8, 0.7 + rnd() * 0.8] as V3 };
    });
  }, []);
  return (
    <group>
      <OrgBall r={0.46} c="#4d8a94" o={0.45} amp={0.05} rough={0.3} />
      <OrgBall p={[-0.08, 0.04, 0.08]} r={0.2} c="#6d639e" amp={0.04} />
      <Caps p={[0.24, -0.18, 0.14]} len={0.16} r={0.085} c="#c96a2e" rot={[0.4, 0.3, 0.9]} />
      <Instanced items={dots} r={0.028} c="#d9c9a8" />
    </group>
  );
};

/** Nghiên cứu ứng dụng: bình tam giác dung dịch hồng sủi bọt */
const AppliedFlask: React.FC = () => {
  const glass = useMemo(() => new THREE.LatheGeometry([
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.36, 0), new THREE.Vector2(0.38, 0.06),
    new THREE.Vector2(0.17, 0.58), new THREE.Vector2(0.155, 0.88), new THREE.Vector2(0.2, 0.92),
    new THREE.Vector2(0.2, 1.0),
  ], 44), []);
  const liquid = useMemo(() => new THREE.LatheGeometry([
    new THREE.Vector2(0.01, 0.03), new THREE.Vector2(0.33, 0.03), new THREE.Vector2(0.345, 0.08),
    new THREE.Vector2(0.27, 0.34), new THREE.Vector2(0.01, 0.34),
  ], 40), []);
  return (
    <group position={[0, -0.5, 0]}>
      <mesh geometry={liquid}><M c="#c25e7a" o={0.88} r={0.25} /></mesh>
      <mesh geometry={glass}><M c="#dfe9ec" o={0.32} r={0.12} side={THREE.DoubleSide} /></mesh>
      {[[0.12, 0.16, 0.1], [-0.14, 0.24, 0.06], [0.02, 0.3, -0.1], [-0.05, 0.1, 0.16]].map((p, i) => (
        <Ball key={i} p={p as V3} r={0.035 + i * 0.008} c="#f2d7de" o={0.8} />
      ))}
      <Ball p={[0.08, 1.18, 0]} r={0.05} c="#dfe9ec" o={0.6} />
      <Ball p={[-0.06, 1.34, 0.04]} r={0.035} c="#dfe9ec" o={0.5} />
    </group>
  );
};

/** Phát triển bền vững: địa cầu + mầm cây, vòng quỹ đạo */
const Sustainable: React.FC = () => (
  <group>
    <Spin speed={0.25}>
      <OrgBall r={0.48} c="#2e5f8a" amp={0.02} rough={0.4} />
      {([
        [0.18, 0.16, 0.4, 0.2], [-0.26, -0.08, 0.36, 0.17], [0.05, -0.3, 0.36, 0.14],
        [-0.12, 0.32, 0.34, 0.13], [0.34, -0.14, 0.3, 0.12],
      ] as [number, number, number, number][]).map(([x, y, z, r], i) => (
        <OrgBall key={i} p={[x, y, z]} r={r} c={i % 2 ? '#477f42' : '#548c4a'} s={[1.25, 0.8, 0.42]} amp={0.08} />
      ))}
    </Spin>
    <Tube pts={[[0, 0.44, 0], [0.02, 0.66, 0], [0, 0.8, 0]]} r={0.028} c="#4a7d3a" seg={24} />
    <Leaf p={[-0.16, 0.82, 0]} rot={[0, 0.3, 0.75]} len={0.42} wid={0.11} c="#5d9b52" vein />
    <Leaf p={[0.17, 0.86, 0]} rot={[0, -0.3, -0.7]} len={0.46} wid={0.12} c="#477f42" vein />
    <Ring R={0.66} r={0.016} c="#7fa8c4" o={0.8} rot={[Math.PI / 2.35, 0, 0.35]} />
  </group>
);

const SLOT: Record<string, V3> = {
  medicine: [-3.45, 1.92, 0], agriculture: [3.45, 1.92, 0],
  environment: [-3.45, 0, 0], forensics: [3.45, 0, 0],
  food: [-3.45, -1.92, 0], biomimetics: [3.45, -1.92, 0],
};

const Scene: ModelDef['Scene'] = () => (
  <group>
    <group position={[0, 0, 0.3]}><Part id="biology"><Helix /></Part></group>
    <group position={[0, 2.72, -0.7]} scale={0.8}><Part id="sustainable"><Sustainable /></Part></group>
    <group position={[-1.6, -2.48, 0.2]}><Part id="basic"><BasicCell /></Part></group>
    <group position={[1.6, -2.48, 0.2]}><Part id="applied"><AppliedFlask /></Part></group>

    <group position={SLOT.medicine}><Part id="medicine"><Medicine /></Part></group>
    <group position={SLOT.agriculture}><Part id="agriculture"><Agriculture /></Part></group>
    <group position={SLOT.environment}><Part id="environment"><Environment /></Part></group>
    <group position={SLOT.forensics}><Part id="forensics"><Forensics /></Part></group>
    <group position={SLOT.food}><Part id="food"><Food /></Part></group>
    <group position={SLOT.biomimetics}><Part id="biomimetics"><Biomimetics /></Part></group>

    {/* Nhãn chính đặt trong khe giữa vật và DNA, thoáng, không chồng vật */}
    <Label id="biology" p={[-1.05, 3.35, 0]} anchor={[-0.3, 2.1, 0.3]} />
    <Label id="medicine" p={[-1.58, 2.34, 0.3]} anchor={[-2.55, 2.2, 0.3]} />
    <Label id="agriculture" p={[1.58, 2.34, 0.3]} anchor={[2.55, 2.2, 0.3]} />
    <Label id="environment" p={[-1.58, 0.44, 0.3]} anchor={[-2.6, 0.35, 0.3]} />
    <Label id="forensics" p={[1.58, 0.44, 0.3]} anchor={[2.6, 0.35, 0.3]} />
    <Label id="food" p={[-1.58, -1.46, 0.3]} anchor={[-2.6, -1.6, 0.3]} />
    <Label id="biomimetics" p={[1.58, -1.46, 0.3]} anchor={[2.6, -1.6, 0.3]} />
    <Label id="sustainable" p={[1.35, 3.2, 0]} anchor={[0.4, 2.85, -0.4]} onlySelected />
    <Label id="basic" p={[-1.6, -1.8, 0.3]} anchor={[-1.6, -2.15, 0.3]} onlySelected />
    <Label id="applied" p={[1.6, -1.8, 0.3]} anchor={[1.6, -2.1, 0.3]} onlySelected />
  </group>
);

const def: ModelDef = {
  id: 'm01_biology_fields',
  titleVi: 'Sinh học, các lĩnh vực và ngành nghề liên quan',
  titleEn: 'Biology, its fields and related careers',
  source: 'SGK Sinh học 10 KNTT – Bài 1, tr. 5–11',
  parts,
  Scene,
  camera: [0, 0.4, 11],
  autoRotate: false,
  theme: 'daylight',
};
export default def;
