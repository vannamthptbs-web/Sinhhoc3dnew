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
 * Bài 1 – nâng cấp kiểu mô hình studio (học cách làm Mozaweb, không sao chép
 * tài sản): MỘT chủ thể lớn lấp khung là chuỗi DNA trung tâm, sáu lĩnh vực là
 * vật thật có chiều sâu xếp hai cột quanh DNA, KHÔNG đĩa đế/icon phẳng/thập đỏ.
 * Vật liệu bán trong nhiều lớp, màu trầm; tế bào cắt mở thấy nhân + ti thể.
 * Nhãn leader-line đặt trong khe giữa vật và DNA, không che vật.
 * Giữ nguyên parts/id/nhãn song ngữ; không timeline như bản trước.
 */
function seeded(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

const OrgBall: React.FC<{ p?: V3; r?: number; c: string; o?: number; s?: V3; rot?: V3; amp?: number; rough?: number }> =
  ({ p = [0, 0, 0], r = 0.4, c, o, s, rot, amp = 0.035, rough }) => {
    const geo = useMemo(() => organic(new THREE.SphereGeometry(r, 48, 34), amp * r, 2.6), [r, amp]);
    return (
      <mesh position={p} scale={s} rotation={rot} geometry={geo} castShadow receiveShadow>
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
        <sphereGeometry args={[r, 18, 13]} />
        <M c={c} o={o} r={0.62} />
      </instancedMesh>
    );
  };

/** Lá thật: khối lathe nhọn hai đầu, dẹt, gân chính + gân phụ nổi mặt trước */
const Leaf: React.FC<{ p?: V3; rot?: V3; len?: number; wid?: number; c?: string; vein?: boolean }> =
  ({ p = [0, 0, 0], rot, len = 0.9, wid = 0.2, c = '#356b3c', vein }) => {
    const geo = useMemo(() => {
      const pts: THREE.Vector2[] = [];
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        pts.push(new THREE.Vector2(Math.max(0.004, wid * Math.pow(Math.sin(Math.PI * u), 0.75)), (u - 0.5) * len));
      }
      return organic(new THREE.LatheGeometry(pts, 30), 0.008, 3);
    }, [len, wid]);
    return (
      <group position={p} rotation={rot}>
        <mesh geometry={geo} scale={[1, 1, 0.2]} castShadow>
          <M c={c} r={0.64} />
        </mesh>
        {vein && (
          <group position={[0, 0, wid * 0.2 + 0.004]}>
            <Rod a={[0, -len * 0.48, 0]} b={[0, len * 0.48, 0]} r={0.012} c="#c3d9a4" />
            {[-0.3, -0.12, 0.06, 0.24].map((f, i) => (
              <group key={i}>
                <Rod a={[0, len * f, 0]} b={[wid * 0.72, len * (f + 0.13), 0]} r={0.006} c="#9dbd7e" />
                <Rod a={[0, len * f, 0]} b={[-wid * 0.72, len * (f + 0.13), 0]} r={0.006} c="#9dbd7e" />
              </group>
            ))}
          </group>
        )}
      </group>
    );
  };

/** Bóng tiếp đất mềm (không phải đĩa đế): elip mờ dưới vật */
const GroundShadow: React.FC<{ y?: number; rx?: number; rz?: number }> = ({ y = -0.92, rx = 1.0, rz = 0.55 }) => (
  <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[rx, rz, 1]} raycast={() => null}>
    <circleGeometry args={[1, 40]} />
    <meshBasicMaterial color="#3a4a52" transparent opacity={0.16} depthWrite={false} />
  </mesh>
);

/**
 * DNA chủ thể chính: hai mạch ống dày có rãnh, cặp base hai nửa màu trầm
 * nối tại tâm, nút backbone; quay chậm quanh trục.
 */
const Helix: React.FC = () => {
  const pts = useMemo(() => Array.from({ length: 57 }, (_, i) => {
    const t = i * 0.38, y = -2.5 + i * 0.09;
    return {
      a: [Math.cos(t) * 0.56, y, Math.sin(t) * 0.56] as V3,
      b: [Math.cos(t + Math.PI) * 0.56, y, Math.sin(t + Math.PI) * 0.56] as V3,
    };
  }), []);
  return (
    <Spin speed={0.35}>
      <Tube pts={pts.map(q => q.a)} r={0.115} c="#3f6d8c" seg={220} />
      <Tube pts={pts.map(q => q.b)} r={0.115} c="#96566b" seg={220} />
      {pts.filter((_, i) => i % 3 === 0).map((q, i) => (
        <group key={i}>
          <Rod a={q.a} b={[0, q.a[1], 0]} r={0.06} c={i % 2 ? '#6d93ad' : '#c08b4a'} />
          <Rod a={[0, q.a[1], 0]} b={q.b} r={0.06} c={i % 2 ? '#b57d8f' : '#6d8a58'} />
          <Ball p={q.a} r={0.135} c="#335a75" />
          <Ball p={q.b} r={0.135} c="#7d4458" />
        </group>
      ))}
    </Spin>
  );
};

/** Y–dược: tim thật (hai tâm thất, quai động mạch chủ, mạch vành) + ống nghe + lọ thuốc */
const Medicine: React.FC = () => (
  <group>
    <GroundShadow y={-0.95} />
    {/* tim: khối cơ hữu cơ nghiêng, đỉnh tim chúc xuống trái */}
    <group position={[-0.22, 0.18, -0.1]} rotation={[0.08, -0.25, 0.32]}>
      <OrgBall r={0.52} c="#8c3a34" s={[0.92, 1.18, 0.88]} amp={0.05} rough={0.42} />
      <OrgBall p={[0.2, 0.3, 0.1]} r={0.36} c="#a04a3e" s={[0.95, 0.9, 0.9]} amp={0.05} rough={0.42} />
      <OrgBall p={[-0.08, -0.52, 0.05]} r={0.34} c="#7d322d" s={[0.78, 1.05, 0.78]} amp={0.05} rough={0.45} />
      {/* quai động mạch chủ + thân phổi */}
      <Tube pts={[[0.05, 0.55, 0], [0.02, 0.92, -0.05], [-0.32, 1.02, -0.1], [-0.52, 0.72, -0.12]]} r={0.13} c="#b05a4a" seg={56} />
      <Tube pts={[[0.3, 0.48, 0.12], [0.52, 0.78, 0.05], [0.78, 0.82, -0.05]]} r={0.1} c="#7d6b8c" seg={40} />
      <Tube pts={[[-0.18, 0.62, 0.05], [-0.3, 0.95, 0.02]]} r={0.07} c="#96566b" seg={24} />
      {/* mạch vành nổi trên bề mặt */}
      <Tube pts={[[0.28, 0.42, 0.42], [0.05, 0.05, 0.5], [-0.12, -0.42, 0.36]]} r={0.032} c="#5d2a33" seg={48} />
      <Tube pts={[[0.05, 0.05, 0.5], [0.34, -0.18, 0.4]]} r={0.024} c="#5d2a33" seg={32} />
      <Tube pts={[[0.05, 0.05, 0.5], [-0.3, -0.1, 0.4]]} r={0.024} c="#6b3238" seg={32} />
    </group>
    {/* lọ thuốc amber, nắp vặn, nhãn giấy */}
    <group position={[-0.72, -0.58, 0.42]}>
      <Cyl rt={0.24} rb={0.26} h={0.64} c="#8a4f1a" o={0.94} />
      <Cyl p={[0, -0.05, 0]} rt={0.252} h={0.3} c="#e9dfc9" />
      <Rod a={[-0.14, 0.02, 0.255]} b={[0.14, 0.02, 0.255]} r={0.012} c="#8c3a34" />
      <Rod a={[-0.14, -0.1, 0.255]} b={[0.08, -0.1, 0.255]} r={0.01} c="#6d7a82" />
      <Cyl p={[0, 0.4, 0]} rt={0.26} h={0.16} c="#cfd6da" />
      <Ring p={[0, 0.32, 0]} R={0.26} r={0.02} c="#8a97a3" rot={[Math.PI / 2, 0, 0]} />
    </group>
    {/* ống nghe: ống chữ U, càng tai kim loại, mặt nghe */}
    <Tube pts={[[0.42, 0.72, 0.34], [0.3, 0.05, 0.48], [0.48, -0.48, 0.54], [0.82, -0.62, 0.54]]} r={0.055} c="#1e4541" seg={64} />
    <Rod a={[0.42, 0.72, 0.34]} b={[0.22, 1.02, 0.26]} r={0.027} c="#8a97a3" />
    <Rod a={[0.42, 0.72, 0.34]} b={[0.64, 1.0, 0.42]} r={0.027} c="#8a97a3" />
    <Ball p={[0.2, 1.05, 0.25]} r={0.06} c="#2b2f33" />
    <Ball p={[0.66, 1.03, 0.43]} r={0.06} c="#2b2f33" />
    <group position={[0.92, -0.6, 0.56]} rotation={[Math.PI / 2.4, 0, 0]}>
      <Cyl rt={0.21} h={0.09} c="#8a97a3" />
      <Cyl p={[0, 0.05, 0]} rt={0.155} h={0.03} c="#d7dee3" />
      <Ball p={[0, 0.08, 0]} r={0.05} c="#5b6670" s={[1, 0.5, 1]} />
    </group>
    {/* viên nang hai màu */}
    {[[0.02, -0.86, 0.62, 0.5], [0.36, -0.88, 0.68, -0.4]].map(([x, y, z, rz], i) => (
      <group key={i} position={[x, y, z]} rotation={[Math.PI / 2, 0, rz]}>
        <Caps p={[0, 0.09, 0]} len={0.1} r={0.082} c={i ? '#a85a72' : '#3f6d8c'} />
        <Caps p={[0, -0.09, 0]} len={0.1} r={0.082} c="#e9dfc9" />
      </group>
    ))}
  </group>
);

/** Nông–lâm–ngư: khóm lúa trĩu hạt trên bờ đất + cá chép dưới mặt nước */
const Agriculture: React.FC = () => {
  const grains = useMemo(() => {
    const rnd = seeded(777);
    const items: { p: V3; s: V3; e: V3 }[] = [];
    [-0.66, -0.38, -0.1, 0.16, 0.4].forEach((sx, si) => {
      for (let i = 0; i < 13; i++) {
        const u = i / 12;
        items.push({
          p: [sx + 0.18 + u * 0.36, 0.86 - u * u * 0.46 + (rnd() - 0.5) * 0.05, -0.3 + (si % 2) * 0.16 + (rnd() - 0.5) * 0.08],
          s: [0.55, 1.55, 0.55],
          e: [0, 0, -0.5 - u * 0.7],
        });
      }
    });
    return items;
  }, []);
  return (
    <group>
      <GroundShadow y={-0.98} rx={1.1} />
      {/* mặt nước bán trong, cá bơi dưới lớp nước */}
      <OrgBall p={[0.28, -0.72, 0.34]} r={0.78} c="#356b8c" o={0.55} s={[1.18, 0.2, 0.66]} amp={0.02} rough={0.18} />
      <Ring p={[0.55, -0.6, 0.52]} R={0.3} r={0.013} c="#bcd9e8" o={0.8} rot={[Math.PI / 2, 0, 0]} />
      <Ring p={[0.55, -0.6, 0.52]} R={0.46} r={0.01} c="#9fc4d9" o={0.55} rot={[Math.PI / 2, 0, 0]} />
      <OrgBall p={[-0.28, -0.72, -0.32]} r={0.82} c="#54402c" s={[1.12, 0.34, 0.66]} amp={0.07} rough={0.85} />
      {[-0.66, -0.38, -0.1, 0.16, 0.4].map((sx, si) => (
        <group key={si}>
          <Tube pts={[[sx, -0.55, -0.3 + (si % 2) * 0.16], [sx + 0.04, 0.18, -0.28 + (si % 2) * 0.16], [sx + 0.18, 0.86, -0.3 + (si % 2) * 0.16]]} r={0.026} c="#416e33" seg={40} />
          <Leaf p={[sx - 0.24, 0.3, -0.22 + (si % 2) * 0.16]} rot={[0, 0.3, 0.85]} len={1.0} wid={0.075} c="#4a7d42" />
          <Leaf p={[sx + 0.26, 0.06, -0.2 + (si % 2) * 0.16]} rot={[0, -0.3, -0.95]} len={0.9} wid={0.07} c="#356b3c" />
          <Tube pts={[[sx + 0.18, 0.86, -0.3 + (si % 2) * 0.16], [sx + 0.4, 0.68, -0.3 + (si % 2) * 0.16], [sx + 0.56, 0.42, -0.3 + (si % 2) * 0.16]]} r={0.014} c="#a37c35" seg={32} />
        </group>
      ))}
      <Instanced items={grains} r={0.046} c="#c99a34" />
      {/* cá chép: thân cong, vảy vòng, vây đuôi hai thùy, mắt */}
      <Bob amp={0.04} speed={2.2}>
        <group position={[0.42, -0.44, 0.5]} rotation={[0, -0.35, 0.06]}>
          <OrgBall r={0.44} c="#b85f28" s={[1.45, 0.6, 0.36]} amp={0.02} rough={0.45} />
          <OrgBall p={[0.05, -0.1, 0.02]} r={0.37} c="#dfc096" s={[1.3, 0.42, 0.3]} amp={0.02} rough={0.5} />
          {[-0.28, -0.05, 0.18, 0.38].map((x, i) => (
            <group key={i} position={[x, 0, 0]} scale={[1, 1, 0.55]}>
              <Ring R={0.245 - i * 0.014} r={0.017} c="#94471c" rot={[0, Math.PI / 2, 0]} arc={Math.PI * 1.25} />
            </group>
          ))}
          <group position={[0.7, 0.02, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <mesh position={[0.11, 0.13, 0]} rotation={[0, 0, 0.5]} scale={[1, 1, 0.2]}>
              <coneGeometry args={[0.18, 0.44, 24]} /><M c="#a35020" r={0.55} />
            </mesh>
            <mesh position={[-0.11, 0.13, 0]} rotation={[0, 0, -0.5]} scale={[1, 1, 0.2]}>
              <coneGeometry args={[0.18, 0.44, 24]} /><M c="#a35020" r={0.55} />
            </mesh>
          </group>
          <Leaf p={[0.05, 0.31, 0]} rot={[0, 0, -1.15]} len={0.52} wid={0.13} c="#94471c" />
          <Leaf p={[-0.2, -0.24, 0.12]} rot={[0.5, 0, 0.7]} len={0.36} wid={0.1} c="#a35020" />
          <Ball p={[-0.44, 0.07, 0.13]} r={0.047} c="#1c1c1c" />
          <Ball p={[-0.46, 0.1, 0.16]} r={0.016} c="#ffffff" />
        </group>
      </Bob>
      {[0.86, 1.0].map((x, i) => (
        <Ball key={i} p={[x, -0.52 + i * 0.24, 0.58]} r={0.05 + i * 0.02} c="#cfe4ea" o={0.5} />
      ))}
    </group>
  );
};

/** Môi trường: cây tán nhiều lớp lá, rễ nổi, nấm, mầm, giọt nước */
const Environment: React.FC = () => {
  const leafClusters = useMemo(() => {
    const rnd = seeded(2026);
    return Array.from({ length: 90 }, () => {
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd());
      const cx = -0.08 + Math.cos(a) * rr * 0.78;
      const cy = 0.78 + (rnd() - 0.35) * 0.62;
      const cz = Math.sin(a) * rr * 0.42;
      const s = 0.75 + rnd() * 0.9;
      return { p: [cx, cy, cz] as V3, s: [s, s * 0.82, s] as V3, e: [rnd(), rnd() * 3, rnd()] as V3 };
    });
  }, []);
  return (
    <group>
      <GroundShadow y={-0.98} rx={1.1} />
      <OrgBall p={[0, -0.78, 0]} r={0.88} c="#415c33" s={[1.14, 0.3, 0.8]} amp={0.08} rough={0.85} />
      <Cyl p={[-0.18, -0.2, -0.05]} rt={0.13} rb={0.26} h={1.1} c="#5d4028" />
      {/* rễ nổi + cành */}
      {[[-0.5, -0.72, 0.22], [0.12, -0.74, 0.3], [-0.2, -0.72, -0.38]].map((p, i) => (
        <Tube key={i} pts={[[-0.18, -0.55, -0.05], [(p[0] - 0.18) / 2, -0.68, p[2] / 2], p as V3]} r={0.055} c="#5d4028" seg={32} />
      ))}
      <Tube pts={[[-0.18, 0.22, -0.05], [-0.58, 0.56, 0], [-0.82, 0.74, 0.05]]} r={0.06} c="#5d4028" seg={32} />
      <Tube pts={[[-0.18, 0.3, -0.05], [0.2, 0.64, -0.1], [0.46, 0.84, -0.05]]} r={0.055} c="#68482f" seg={32} />
      <Tube pts={[[-0.18, 0.34, -0.05], [-0.1, 0.78, 0.12], [-0.04, 1.0, 0.15]]} r={0.05} c="#5d4028" seg={32} />
      {([
        [-0.74, 0.8, 0.05, 0.44, '#2c5c33'], [0.48, 0.88, -0.05, 0.48, '#356b3c'],
        [-0.04, 1.06, 0.12, 0.52, '#2f6338'], [-0.44, 0.64, 0.3, 0.38, '#477a42'],
        [0.3, 0.62, 0.32, 0.4, '#3d7040'], [-0.16, 0.86, -0.34, 0.42, '#285431'],
      ] as [number, number, number, number, string][]).map(([x, y, z, r, c], i) => (
        <OrgBall key={i} p={[x, y, z]} r={r} c={c} amp={0.1} rough={0.8} />
      ))}
      <Instanced items={leafClusters} r={0.11} c="#4a7d42" />
      {/* nấm */}
      <group position={[0.68, -0.66, 0.44]}>
        <Cyl rt={0.07} rb={0.1} h={0.3} c="#e9dfc9" />
        <OrgBall p={[0, 0.2, 0]} r={0.25} c="#94402e" s={[1, 0.58, 1]} amp={0.03} rough={0.5} />
        {[[0.1, 0.31, 0.12], [-0.12, 0.29, 0.08], [0.02, 0.35, -0.1]].map((p, i) => (
          <Ball key={i} p={p as V3} r={0.035} c="#f0e4c8" s={[1, 0.5, 1]} />
        ))}
      </group>
      <Leaf p={[-0.72, -0.44, 0.48]} rot={[0, 0.4, 0.5]} len={0.58} wid={0.13} c="#548a4a" vein />
      <Leaf p={[-0.54, -0.47, 0.54]} rot={[0, -0.3, -0.45]} len={0.5} wid={0.12} c="#3d7040" vein />
      {/* giọt nước */}
      <group position={[0.88, 0.08, 0.32]}>
        <OrgBall r={0.17} c="#4a87ad" o={0.72} s={[0.82, 1.05, 0.82]} amp={0.01} rough={0.15} />
        <mesh position={[0, 0.2, 0]}><coneGeometry args={[0.09, 0.24, 24]} /><M c="#4a87ad" o={0.72} r={0.15} /></mesh>
        <Ball p={[-0.06, 0.02, 0.12]} r={0.035} c="#ffffff" o={0.9} s={[0.7, 1.4, 0.4]} />
      </group>
    </group>
  );
};

/** Pháp y: kính lúp lớn soi vân tay nổi trên thẻ, ống máu, sợi tóc */
const Forensics: React.FC = () => {
  const ridges = useMemo(() => Array.from({ length: 8 }, (_, i) => {
    const r = 0.1 + i * 0.078;
    const a0 = -2.5 + i * 0.2, a1 = 2.2 - i * 0.11;
    return Array.from({ length: 27 }, (_, k) => {
      const a = a0 + (k / 26) * (a1 - a0);
      return [-0.24 + Math.cos(a) * r, 0.14 + Math.sin(a) * r * 1.22, 0.02] as V3;
    });
  }), []);
  return (
    <group>
      <GroundShadow y={-0.98} rx={1.05} />
      {/* thẻ vân tay: phiến bo tròn mềm, không đĩa */}
      <OrgBall p={[-0.22, 0.05, -0.14]} r={0.78} c="#e3d7bd" s={[1.02, 1.14, 0.13]} amp={0.015} rough={0.7} />
      <OrgBall p={[-0.22, 0.05, -0.2]} r={0.8} c="#c9b48c" s={[1.04, 1.16, 0.1]} amp={0.015} rough={0.75} />
      {ridges.map((pts, i) => <Tube key={i} pts={pts} r={0.018} c="#4f3220" seg={64} />)}
      <Tube pts={[[-0.7, -0.56, 0.08], [-0.36, -0.4, 0.12], [0.0, -0.58, 0.08], [0.28, -0.44, 0.12]]} r={0.013} c="#241a12" seg={48} />
      {/* kính lúp nghiêng, vành kim loại, tay cầm gỗ */}
      <group position={[0.38, 0.1, 0.42]} rotation={[0.08, -0.18, -0.12]}>
        <Ring R={0.56} r={0.072} c="#414c55" />
        <Ring p={[0, 0, 0.045]} R={0.5} r={0.024} c="#6d7882" />
        <Ball r={0.54} c="#cfe4ea" o={0.16} s={[1, 1, 0.08]} seg={52} />
        <Ball p={[-0.21, 0.25, 0.06]} r={0.07} c="#ffffff" o={0.7} s={[1.9, 0.55, 0.25]} />
        <Caps p={[0.54, -0.64, 0]} len={0.56} r={0.095} c="#7d512c" rot={[0, 0, 0.72]} />
        <Ball p={[0.74, -0.85, 0]} r={0.1} c="#68431f" />
      </group>
      {/* ống nghiệm máu hai lớp */}
      <group position={[-0.86, -0.36, 0.34]} rotation={[0, 0, 0.14]}>
        <Cyl rt={0.11} rb={0.1} h={0.8} c="#dfe9ec" o={0.38} open />
        <Ball p={[0, -0.4, 0]} r={0.1} c="#dfe9ec" o={0.42} s={[1, 0.65, 1]} />
        <Cyl p={[0, -0.24, 0]} rt={0.09} h={0.32} c="#7d241e" o={0.96} />
        <Cyl p={[0, 0.0, 0]} rt={0.09} h={0.16} c="#d9b26a" o={0.9} />
        <Ring p={[0, 0.4, 0]} R={0.11} r={0.018} c="#aebcc4" rot={[Math.PI / 2, 0, 0]} />
      </group>
    </group>
  );
};

/** Thực phẩm: hũ sữa chua + dâu có hạt, ổ bánh mì khía, miếng phô mai */
const Food: React.FC = () => (
  <group>
    <GroundShadow y={-0.98} rx={1.05} />
    <group position={[-0.46, -0.32, 0.24]}>
      <Cyl rt={0.37} rb={0.33} h={0.8} c="#dfe9ec" o={0.32} />
      <Cyl p={[0, -0.06, 0]} rt={0.335} h={0.64} c="#f0e6d2" />
      <Cyl p={[0, -0.14, 0]} rt={0.378} h={0.3} c="#b56e33" o={0.96} />
      <Ring p={[0, 0.42, 0]} R={0.3} r={0.07} c="#f7efdc" rot={[Math.PI / 2, 0, 0]} />
      <Ring p={[0.03, 0.5, 0]} R={0.18} r={0.06} c="#f7efdc" rot={[Math.PI / 2, 0, 0]} />
      <Ball p={[0.05, 0.58, 0]} r={0.09} c="#f7efdc" s={[1, 0.8, 1]} />
      <group position={[0.32, 0.5, 0.16]} rotation={[0, 0, -0.5]}>
        <OrgBall r={0.15} c="#94402e" s={[0.85, 1.18, 0.85]} amp={0.03} rough={0.45} />
        {[[0.07, 0.02, 0.1], [-0.06, -0.06, 0.11], [0.02, 0.1, 0.1], [-0.02, -0.13, 0.09]].map((p, i) => (
          <Ball key={i} p={p as V3} r={0.016} c="#e9d9a8" s={[0.7, 1.2, 0.5]} />
        ))}
        <Leaf p={[0, 0.18, 0]} rot={[0, 0, 0.4]} len={0.24} wid={0.07} c="#356b3c" />
      </group>
    </group>
    {/* bánh mì */}
    <group position={[0.5, -0.52, 0.02]} rotation={[0, -0.35, 0]}>
      <OrgBall r={0.47} c="#9c6832" s={[1.32, 0.62, 0.82]} amp={0.05} rough={0.85} />
      <OrgBall p={[0, 0.13, 0]} r={0.41} c="#b57f42" s={[1.24, 0.5, 0.74]} amp={0.05} rough={0.85} />
      {[-0.32, 0, 0.32].map((x, i) => (
        <Caps key={i} p={[x, 0.31, 0.05]} len={0.24} r={0.045} c="#e6d2a4" rot={[Math.PI / 2.3, 0, 0.5]} />
      ))}
    </group>
    {/* phô mai tam giác có lỗ */}
    <group position={[0.0, -0.74, 0.7]} rotation={[0, 0.7, 0]}>
      <mesh>
        <cylinderGeometry args={[0.45, 0.45, 0.2, 30, 1, false, 0, 1.15]} />
        <M c="#c99a34" r={0.58} />
      </mesh>
      {[[0.18, 0.11, 0.1], [0.3, 0.11, -0.04], [0.1, 0.11, -0.14]].map((p, i) => (
        <Ball key={i} p={p as V3} r={0.05} c="#a37c28" s={[1, 0.35, 1]} />
      ))}
    </group>
    {/* bông lúa mì cạnh hũ */}
    <Tube pts={[[0.86, -0.9, -0.2], [0.9, -0.3, -0.22], [0.84, 0.28, -0.2]]} r={0.022} c="#a37c35" seg={32} />
    {[0, 1, 2, 3, 4].map(i => (
      <group key={i}>
        <Leaf p={[0.76, 0.02 + i * 0.13, -0.2]} rot={[0, 0, 0.65]} len={0.3} wid={0.055} c="#c99a34" />
        <Leaf p={[0.94, 0.08 + i * 0.13, -0.2]} rot={[0, 0, -0.65]} len={0.3} wid={0.055} c="#b8892e" />
      </group>
    ))}
  </group>
);

/** Phỏng sinh học: kiến robot kim loại phân đốt, khớp chân, cõng lá */
const Biomimetics: React.FC = () => (
  <group>
    <GroundShadow y={-0.92} rx={1.15} />
    <group position={[0, -0.16, 0.1]} rotation={[0, -0.25, 0]}>
      <OrgBall p={[-0.56, 0.12, 0]} r={0.45} c="#525d66" s={[1.26, 0.88, 0.88]} amp={0.02} rough={0.34} />
      {[-0.8, -0.54, -0.28].map((x, i) => (
        <group key={i} position={[x, 0.12, 0]} scale={[1, 1, 0.92]}>
          <Ring R={0.38 - Math.abs(i - 1) * 0.03} r={0.023} c="#333c44" rot={[0, Math.PI / 2, 0]} />
        </group>
      ))}
      <OrgBall p={[0.08, 0.16, 0]} r={0.31} c="#646f78" amp={0.02} rough={0.34} />
      <OrgBall p={[0.6, 0.31, 0]} r={0.34} c="#525d66" amp={0.02} rough={0.34} />
      {/* mắt kép + hàm */}
      <OrgBall p={[0.8, 0.42, 0.17]} r={0.085} c="#2e6b7a" amp={0.06} rough={0.25} />
      <OrgBall p={[0.8, 0.42, -0.17]} r={0.085} c="#2e6b7a" amp={0.06} rough={0.25} />
      <Tube pts={[[0.88, 0.16, 0.12], [1.06, 0.08, 0.2]]} r={0.03} c="#333c44" seg={20} />
      <Tube pts={[[0.88, 0.16, -0.12], [1.06, 0.08, -0.2]]} r={0.03} c="#333c44" seg={20} />
      <Tube pts={[[0.74, 0.6, 0.14], [1.0, 0.94, 0.27], [1.2, 1.02, 0.31]]} r={0.022} c="#333c44" seg={40} />
      <Tube pts={[[0.74, 0.6, -0.14], [1.0, 0.94, -0.27], [1.2, 1.02, -0.31]]} r={0.022} c="#333c44" seg={40} />
      <Ball p={[1.22, 1.03, 0.32]} r={0.045} c="#4a9db0" />
      <Ball p={[1.22, 1.03, -0.32]} r={0.045} c="#4a9db0" />
      {/* tấm lưng cảm biến */}
      <OrgBall p={[-0.52, 0.5, 0]} r={0.31} c="#2c5c5e" s={[1.16, 0.32, 0.82]} amp={0.015} rough={0.3} />
      {[-0.7, -0.52, -0.34].map((x, i) => (
        <Ball key={i} p={[x, 0.58, 0.13]} r={0.032} c="#c99a34" />
      ))}
      {[-0.26, 0.05, 0.33].map((x, i) => (
        <group key={i}>
          <Rod a={[x, 0.02, 0.23]} b={[x - 0.17, -0.35, 0.54]} r={0.033} c="#333c44" />
          <Rod a={[x - 0.17, -0.35, 0.54]} b={[x - 0.32, -0.66, 0.69]} r={0.027} c="#414c55" />
          <Ball p={[x - 0.17, -0.35, 0.54]} r={0.052} c="#8a97a3" />
          <Rod a={[x, 0.02, -0.23]} b={[x - 0.17, -0.35, -0.54]} r={0.033} c="#333c44" />
          <Rod a={[x - 0.17, -0.35, -0.54]} b={[x - 0.32, -0.66, -0.69]} r={0.027} c="#414c55" />
          <Ball p={[x - 0.17, -0.35, -0.54]} r={0.052} c="#8a97a3" />
        </group>
      ))}
      <Leaf p={[0.74, 0.95, 0]} rot={[0.2, 0.3, -0.7]} len={0.88} wid={0.25} c="#477a42" vein />
    </group>
  </group>
);

/** Nghiên cứu cơ bản: tế bào CẮT MỞ — vỏ bán trong, nhân cắt, ti thể có mào */
const BasicCell: React.FC = () => {
  const dots = useMemo(() => {
    const rnd = seeded(31337);
    return Array.from({ length: 34 }, () => {
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 0.36;
      return { p: [Math.cos(a) * rr, Math.sin(a) * rr, (rnd() - 0.3) * 0.3] as V3, s: [0.7 + rnd() * 0.8, 0.7 + rnd() * 0.8, 0.7 + rnd() * 0.8] as V3 };
    });
  }, []);
  return (
    <group>
      {/* vỏ tế bào cắt mở phía trước-trên */}
      <mesh rotation={[0.5, -0.7, 0]}>
        <sphereGeometry args={[0.5, 52, 38, 0, Math.PI * 1.55, 0.5, Math.PI * 0.82]} />
        <M c="#3f7d87" o={0.42} r={0.28} side={THREE.DoubleSide} />
      </mesh>
      <OrgBall r={0.47} c="#7fb0a8" o={0.22} amp={0.04} rough={0.35} />
      {/* nhân + hạch nhân */}
      <OrgBall p={[-0.09, 0.05, 0.1]} r={0.21} c="#5d548c" amp={0.04} rough={0.5} />
      <OrgBall p={[-0.09, 0.05, 0.24]} r={0.09} c="#463e70" amp={0.04} />
      {/* ti thể cắt: vỏ ngoài + mào gấp khúc */}
      <group position={[0.26, -0.2, 0.16]} rotation={[0.4, 0.3, 0.9]}>
        <Caps len={0.17} r={0.09} c="#b85f28" />
        {[-0.07, 0, 0.07].map((y, i) => (
          <Ring key={i} p={[0, y, 0.045]} R={0.055} r={0.016} c="#e0a05a" rot={[Math.PI / 2.4, 0, 0]} />
        ))}
      </group>
      <Caps p={[-0.3, -0.26, 0.12]} len={0.12} r={0.07} c="#a35020" rot={[0.2, 0.5, -0.6]} />
      <Instanced items={dots} r={0.028} c="#d9c9a8" />
    </group>
  );
};

/** Nghiên cứu ứng dụng: bình tam giác dung dịch hồng sủi bọt, vạch chia */
const AppliedFlask: React.FC = () => {
  const glass = useMemo(() => new THREE.LatheGeometry([
    new THREE.Vector2(0.01, 0), new THREE.Vector2(0.37, 0), new THREE.Vector2(0.39, 0.06),
    new THREE.Vector2(0.175, 0.6), new THREE.Vector2(0.16, 0.9), new THREE.Vector2(0.205, 0.94),
    new THREE.Vector2(0.205, 1.02),
  ], 48), []);
  const liquid = useMemo(() => new THREE.LatheGeometry([
    new THREE.Vector2(0.01, 0.03), new THREE.Vector2(0.34, 0.03), new THREE.Vector2(0.355, 0.08),
    new THREE.Vector2(0.28, 0.36), new THREE.Vector2(0.01, 0.36),
  ], 44), []);
  return (
    <group position={[0, -0.52, 0]}>
      <mesh geometry={liquid}><M c="#a85a72" o={0.9} r={0.25} /></mesh>
      <mesh geometry={glass}><M c="#dfe9ec" o={0.3} r={0.12} side={THREE.DoubleSide} /></mesh>
      {[0.18, 0.3, 0.42].map((y, i) => (
        <Rod key={i} a={[-0.3 + i * 0.045, y, 0.24 - i * 0.03]} b={[-0.18 + i * 0.045, y, 0.29 - i * 0.03]} r={0.009} c="#5b6670" />
      ))}
      {[[0.12, 0.16, 0.1], [-0.14, 0.25, 0.06], [0.02, 0.31, -0.1], [-0.05, 0.1, 0.16]].map((p, i) => (
        <Ball key={i} p={p as V3} r={0.035 + i * 0.008} c="#f0d3da" o={0.85} />
      ))}
      <Ball p={[0.08, 1.2, 0]} r={0.05} c="#dfe9ec" o={0.55} />
      <Ball p={[-0.06, 1.37, 0.04]} r={0.035} c="#dfe9ec" o={0.45} />
    </group>
  );
};

/** Phát triển bền vững: địa cầu lục địa nổi + mầm cây, vòng quỹ đạo mảnh */
const Sustainable: React.FC = () => (
  <group>
    <Spin speed={0.22}>
      <OrgBall r={0.5} c="#2a5a82" amp={0.02} rough={0.38} />
      {([
        [0.19, 0.17, 0.42, 0.21], [-0.27, -0.08, 0.38, 0.18], [0.05, -0.32, 0.38, 0.15],
        [-0.13, 0.34, 0.36, 0.14], [0.36, -0.15, 0.32, 0.13],
      ] as [number, number, number, number][]).map(([x, y, z, r], i) => (
        <OrgBall key={i} p={[x, y, z]} r={r} c={i % 2 ? '#3d7040' : '#477a42'} s={[1.25, 0.8, 0.42]} amp={0.09} rough={0.7} />
      ))}
    </Spin>
    <Tube pts={[[0, 0.46, 0], [0.02, 0.68, 0], [0, 0.83, 0]]} r={0.028} c="#416e33" seg={24} />
    <Leaf p={[-0.17, 0.85, 0]} rot={[0, 0.3, 0.75]} len={0.44} wid={0.11} c="#548a4a" vein />
    <Leaf p={[0.18, 0.89, 0]} rot={[0, -0.3, -0.7]} len={0.48} wid={0.12} c="#3d7040" vein />
    <Ring R={0.69} r={0.015} c="#6d93ad" o={0.75} rot={[Math.PI / 2.35, 0, 0.35]} />
  </group>
);

const SLOT: Record<string, V3> = {
  medicine: [-3.55, 1.98, 0], agriculture: [3.55, 1.98, 0],
  environment: [-3.55, 0, 0], forensics: [3.55, 0, 0],
  food: [-3.55, -1.98, 0], biomimetics: [3.55, -1.98, 0],
};

const Scene: ModelDef['Scene'] = () => (
  <group>
    <group position={[0, 0, 0.35]}><Part id="biology"><Helix /></Part></group>
    <group position={[0, 2.86, -0.75]} scale={0.82}><Part id="sustainable"><Sustainable /></Part></group>
    <group position={[-1.62, -2.56, 0.25]} scale={1.08}><Part id="basic"><BasicCell /></Part></group>
    <group position={[1.62, -2.56, 0.25]} scale={1.05}><Part id="applied"><AppliedFlask /></Part></group>

    <group position={SLOT.medicine} scale={1.06}><Part id="medicine"><Medicine /></Part></group>
    <group position={SLOT.agriculture} scale={1.06}><Part id="agriculture"><Agriculture /></Part></group>
    <group position={SLOT.environment} scale={1.06}><Part id="environment"><Environment /></Part></group>
    <group position={SLOT.forensics} scale={1.06}><Part id="forensics"><Forensics /></Part></group>
    <group position={SLOT.food} scale={1.06}><Part id="food"><Food /></Part></group>
    <group position={SLOT.biomimetics} scale={1.06}><Part id="biomimetics"><Biomimetics /></Part></group>

    {/* Nhãn chính trong khe giữa vật và DNA, thoáng, không chồng vật */}
    <Label id="biology" p={[-1.08, 3.42, 0]} anchor={[-0.32, 2.3, 0.35]} />
    <Label id="medicine" p={[-1.62, 2.42, 0.3]} anchor={[-2.62, 2.28, 0.3]} />
    <Label id="agriculture" p={[1.62, 2.42, 0.3]} anchor={[2.62, 2.28, 0.3]} />
    <Label id="environment" p={[-1.62, 0.46, 0.3]} anchor={[-2.68, 0.38, 0.3]} />
    <Label id="forensics" p={[1.62, 0.46, 0.3]} anchor={[2.68, 0.38, 0.3]} />
    <Label id="food" p={[-1.62, -1.5, 0.3]} anchor={[-2.68, -1.64, 0.3]} />
    <Label id="biomimetics" p={[1.62, -1.5, 0.3]} anchor={[2.68, -1.64, 0.3]} />
    <Label id="sustainable" p={[1.38, 3.32, 0]} anchor={[0.42, 3.0, -0.4]} onlySelected />
    <Label id="basic" p={[-1.62, -1.84, 0.3]} anchor={[-1.62, -2.18, 0.3]} onlySelected />
    <Label id="applied" p={[1.62, -1.84, 0.3]} anchor={[1.62, -2.16, 0.3]} onlySelected />
  </group>
);

const def: ModelDef = {
  id: 'm01_biology_fields',
  titleVi: 'Sinh học, các lĩnh vực và ngành nghề liên quan',
  titleEn: 'Biology, its fields and related careers',
  source: 'SGK Sinh học 10 KNTT – Bài 1, tr. 5–11',
  parts,
  Scene,
  camera: [0, 0.35, 10.6],
  autoRotate: false,
  theme: 'daylight',
};
export default def;
