import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, M, Ball, Rod, Cyl, Flow, Bob, Spin, Tube, Damp, Tag, organic, clamp01, smootherstep } from '../engine';

type V3 = [number, number, number];

/**
 * Bài 22 – Ứng dụng vi sinh vật (dựng lại cụm 4, bài hình thái chân thực):
 * thực phẩm lên men như ảnh thật (màu trầm, roughness cao, thủy tinh bán trong),
 * nước tương (nấm mốc Aspergillus oryzae) TÁCH RIÊNG nước mắm (lên men cá + muối).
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

/** Chai thủy tinh: thân + vai + cổ + miệng, chất lỏng bên trong */
const Bottle: React.FC<{ p?: V3; liquid: string; glass?: string; cap?: string; label?: string; h?: number }> =
  ({ p = [0, 0, 0], liquid, glass = '#dfe9e4', cap = '#8a2f2f', label = '#f3ead2', h = 1 }) => (
    <group position={p} scale={h}>
      <Cyl p={[0, -0.32, 0]} rt={0.19} h={0.62} c={liquid} o={0.96} />
      <Cyl p={[0, -0.3, 0]} rt={0.205} h={0.68} c={glass} o={0.22} />
      <Cyl p={[0, 0.12, 0]} rt={0.075} rb={0.19} h={0.2} c={glass} o={0.3} />
      <Cyl p={[0, 0.3, 0]} rt={0.075} h={0.2} c={glass} o={0.3} />
      <mesh position={[0, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.075, 0.02, 10, 28]} />
        <M c={glass} o={0.5} r={0.25} />
      </mesh>
      <Cyl p={[0, 0.46, 0]} rt={0.08} h={0.09} c={cap} />
      <Cyl p={[0, -0.36, 0]} rt={0.21} h={0.34} c={label} o={0.96} />
    </group>
  );

/** Hũ thủy tinh mở miệng chứa thực phẩm */
const Jar: React.FC<{ p?: V3; content: React.ReactNode; r?: number; h?: number }> =
  ({ p = [0, 0, 0], content, r = 0.34, h = 0.62 }) => (
    <group position={p}>
      {content}
      <Cyl p={[0, 0, 0]} rt={r} h={h} c="#cfe0da" o={0.32} open />
      <mesh position={[0, h / 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[r, 0.028, 12, 44]} />
        <M c="#cfded6" o={0.55} r={0.25} />
      </mesh>
      <mesh position={[0, -h / 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[r * 0.96, 0.03, 12, 44]} />
        <M c="#cfded6" o={0.5} r={0.25} />
      </mesh>
    </group>
  );

/** Con cá nhỏ: thân thuôn, đuôi quạt, mắt */
const Fish: React.FC<{ p?: V3; rot?: V3; s?: number }> = ({ p = [0, 0, 0], rot = [0, 0, 0], s = 1 }) => (
  <group position={p} rotation={rot} scale={s}>
    <mesh scale={[2.1, 0.62, 0.42]}>
      <sphereGeometry args={[0.16, 36, 26]} />
      <M c="#8d9aa3" r={0.55} m={0.35} />
    </mesh>
    <mesh position={[-0.4, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.25]}>
      <coneGeometry args={[0.15, 0.24, 24]} />
      <M c="#6e7d87" r={0.7} />
    </mesh>
    <mesh position={[0.02, 0.13, 0]} rotation={[0, 0, -0.5]} scale={[1.4, 0.5, 0.18]}>
      <coneGeometry args={[0.09, 0.16, 20]} />
      <M c="#6e7d87" r={0.7} />
    </mesh>
    <Ball p={[0.24, 0.04, 0.055]} r={0.028} c="#14181c" />
    <Ball p={[0.24, 0.04, -0.055]} r={0.028} c="#14181c" />
  </group>
);

/** Ổ bánh mì vỏ nâu xẻ mặt, ruột xốp */
const Bread: React.FC = () => {
  const pores = useMemo(() => {
    const rnd = seeded(99);
    return Array.from({ length: 26 }, () => [(rnd() - 0.5) * 0.7, (rnd() - 0.5) * 0.34, 0.3] as V3);
  }, []);
  return (
    <group rotation={[0, -0.35, 0]}>
      <mesh scale={[1.65, 0.95, 1.05]}>
        <sphereGeometry args={[0.42, 48, 36]} />
        <M c="#b5762f" r={0.92} />
      </mesh>
      <mesh position={[0, 0.16, 0]} scale={[1.5, 0.62, 0.9]}>
        <sphereGeometry args={[0.42, 44, 32]} />
        <M c="#c98a3d" r={0.95} />
      </mesh>
      {/* Vết xẻ trên vỏ */}
      {[-0.32, 0, 0.32].map((x, i) => (
        <mesh key={i} position={[x, 0.38, 0.05]} rotation={[0.25, 0, 0.5]} scale={[1.7, 0.32, 0.7]}>
          <sphereGeometry args={[0.13, 28, 20]} />
          <M c="#e9cf9f" r={0.95} />
        </mesh>
      ))}
      {/* Mặt cắt ruột xốp phía trước */}
      <mesh position={[0.52, -0.02, 0.18]} rotation={[0, 0.9, 0]} scale={[0.32, 0.82, 0.95]}>
        <sphereGeometry args={[0.4, 40, 30]} />
        <M c="#f0dfba" r={0.97} />
      </mesh>
      {pores.map((p, i) => (
        <mesh key={i} position={[p[0] * 0.4 + 0.55, p[1], p[2] * 0.55]} scale={[0.4, 1, 1]}>
          <sphereGeometry args={[0.035, 14, 10]} />
          <M c="#d9bd85" r={0.97} />
        </mesh>
      ))}
    </group>
  );
};


const OrgBall: React.FC<{ p?: V3; r?: number; c: string; o?: number; s?: V3; amp?: number; rough?: number }> =
  ({ p = [0, 0, 0], r = 0.4, c, o, s, amp = 0.03, rough }) => {
    const geo = useMemo(() => organic(new THREE.SphereGeometry(r, 48, 36), amp * r, 2.4), [r, amp]);
    return (
      <mesh position={p} scale={s} geometry={geo}>
        <M c={c} o={o} r={rough ?? 0.55} side={o !== undefined && o < 0.9 ? THREE.DoubleSide : undefined} />
      </mesh>
    );
  };

/** Chùm nho tím bóng, cuống xanh */
const Grapes: React.FC<{ p?: V3 }> = ({ p = [0, 0, 0] }) => {
  const berries = useMemo(() => {
    const rnd = seeded(808);
    const out: V3[] = [];
    for (let row = 0; row < 5; row++) {
      const n = 5 - Math.floor(row / 2);
      for (let i = 0; i < n; i++) {
        out.push([(i - (n - 1) / 2) * 0.34 + (rnd() - 0.5) * 0.08, -row * 0.3, (rnd() - 0.5) * 0.34]);
      }
    }
    return out;
  }, []);
  return (
    <group position={p}>
      <Tube pts={[[0.15, 0.75, 0], [0.05, 0.35, 0], [0, 0.05, 0]]} r={0.045} c="#6e7d3a" seg={28} />
      <mesh position={[0.42, 0.62, 0]} rotation={[0.3, 0, -0.7]} scale={[1.7, 0.55, 0.3]}>
        <sphereGeometry args={[0.22, 32, 22]} />
        <M c="#5d7d33" r={0.85} />
      </mesh>
      {berries.map((q, i) => (
        <OrgBall key={i} p={q} r={0.19} c={i % 3 ? '#5e3350' : '#71405e'} amp={0.04} rough={0.28} />
      ))}
    </group>
  );
};

/** Đĩa petri mốc tương: khuẩn lạc xanh xám xù lông */
const PetriMould: React.FC<{ p?: V3 }> = ({ p = [0, 0, 0] }) => {
  const colonies = useMemo(() => {
    const rnd = seeded(606);
    return Array.from({ length: 22 }, () => {
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 0.62;
      return { p: [Math.cos(a) * rr, 0.1, Math.sin(a) * rr * 0.82] as V3, r: 0.11 + rnd() * 0.13 };
    });
  }, []);
  return (
    <group position={p} rotation={[0.32, 0, 0]}>
      <Cyl rt={0.92} h={0.16} c="#dfe9e4" o={0.35} open />
      <Cyl p={[0, -0.03, 0]} rt={0.88} h={0.09} c="#e0d3a8" o={0.96} />
      <mesh position={[0, 0.09, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.92, 0.035, 12, 56]} />
        <M c="#cfded6" o={0.6} r={0.25} />
      </mesh>
      {colonies.map((it, i) => (
        <group key={i} position={it.p}>
          <OrgBall r={it.r} c={i % 2 ? '#5f7350' : '#7d9070'} s={[1, 0.42, 1]} amp={0.12} rough={0.97} />
          <OrgBall p={[0, 0.035, 0]} r={it.r * 0.55} c="#d8e0cc" s={[1, 0.4, 1]} amp={0.12} rough={0.97} />
        </group>
      ))}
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
  const soybeans = useMemo(() => {
    const rnd = seeded(1212);
    return Array.from({ length: 130 }, () => {
      const a = rnd() * Math.PI * 2, rr = 0.35 + Math.sqrt(rnd()) * 0.95;
      return [0.15 + Math.cos(a) * rr, -2.62 + rnd() * 0.22, 0.55 + Math.sin(a) * rr * 0.55] as V3;
    });
  }, []);
  return (
    <group>
      {/* Mặt bàn tĩnh vật */}
      <OrgBall p={[0, -3.35, -0.7]} r={2.7} c="#e8e0d0" o={0.97} s={[2.15, 0.42, 0.95]} amp={0.015} rough={0.92} />

      {/* ===== Bước 1: thực phẩm lên men LỚN như ảnh thật ===== */}
        {/* Hũ sữa chua + thìa */}
        <Damp exact s={foodW(0)} to={foodTo(0, [-4.35, -1.15, 0.1], -1.3, -0.5)}>
        <group position={[-4.35, -1.15, 0.1]}>
          <Part id="lactic">
            <Jar p={[0, 0, 0]} r={0.92} h={1.85} content={
              <>
                <Cyl p={[0, -0.18, 0]} rt={0.86} h={1.45} c="#f7f2e4" o={0.98} />
                <OrgBall p={[0, 0.62, 0]} r={0.84} c="#fffaf0" s={[1, 0.34, 1]} amp={0.05} rough={0.85} />
                <OrgBall p={[0.3, 0.74, 0.18]} r={0.42} c="#fffdf6" s={[1, 0.42, 1]} amp={0.06} rough={0.85} />
                <OrgBall p={[-0.38, 0.7, -0.1]} r={0.36} c="#f3ecda" s={[1, 0.4, 1]} amp={0.06} rough={0.85} />
              </>
            } />
            <group position={[0.42, 1.35, 0.15]} rotation={[0, 0, -0.42]}>
              <Cyl rt={0.045} h={1.25} c="#b8c0c4" />
              <mesh position={[0, -0.72, 0]} scale={[0.75, 1.25, 0.3]}>
                <sphereGeometry args={[0.17, 32, 22]} />
                <M c="#c8d0d4" r={0.25} m={0.8} />
              </mesh>
            </group>
          </Part>
        </group>
        </Damp>
        {/* Hũ dưa muối phía trước */}
        <Damp exact s={foodW(1)} to={foodTo(1, [-2.45, -1.75, 0.85], -0.9, -1.1)}>
        <group position={[-2.45, -1.75, 0.85]}>
          <Part id="lactic">
            <Jar p={[0, 0, 0]} r={0.82} h={1.65} content={
              <>
                <Cyl p={[0, -0.1, 0]} rt={0.76} h={1.4} c="#b9c46a" o={0.5} />
                {([[-0.3, -0.05, 0.22, 0.25], [0.28, -0.25, 0.1, -0.2], [0.02, 0.28, -0.15, 0.9], [-0.15, -0.5, 0.3, 0.6]] as [number, number, number, number][]).map(([x, y, z, rz], i) => (
                  <group key={i} position={[x, y, z]} rotation={[0.25, i * 0.7, rz]}>
                    <mesh>
                      <capsuleGeometry args={[0.17, 0.72, 14, 30]} />
                      <M c="#5d7d33" r={0.75} />
                    </mesh>
                    {Array.from({ length: 9 }).map((_, k) => (
                      <Ball key={k} p={[Math.cos(k * 2.2) * 0.16, -0.4 + k * 0.1, Math.sin(k * 2.2) * 0.16]} r={0.032} c="#7d9a4a" seg={10} />
                    ))}
                  </group>
                ))}
                {([[-0.42, 0.42, 0.35], [0.45, 0.18, 0.32], [0.1, -0.62, 0.4]] as V3[]).map((q, i) => (
                  <mesh key={i} position={q} rotation={[Math.PI / 2.4, 0, i]} scale={[1, 1, 0.45]}>
                    <cylinderGeometry args={[0.2, 0.2, 0.14, 28]} />
                    <M c="#d97b2e" r={0.8} />
                  </mesh>
                ))}
                <OrgBall p={[0.38, 0.55, 0.28]} r={0.17} c="#f3ead2" s={[0.85, 1.15, 0.85]} amp={0.05} rough={0.85} />
                <OrgBall p={[-0.45, -0.35, 0.38]} r={0.15} c="#efe4cc" s={[0.85, 1.15, 0.85]} amp={0.05} rough={0.85} />
              </>
            } />
          </Part>
        </group>
        </Damp>
        {/* Ổ bánh mì lớn phía sau */}
        <Damp exact s={foodW(2)} to={foodTo(2, [-1.85, -0.5, -0.85], -0.8, 1.0)}>
        <group position={[-1.85, -0.5, -0.85]} scale={2.05}>
          <Part id="yeast"><Bread /></Part>
        </group>
        </Damp>
        {/* Chai rượu vang + chùm nho */}
        <Damp exact s={foodW(5)} to={foodTo(5, [4.95, -0.28, -0.55], 1.2, 0.5)}>
        <group position={[4.95, -0.28, -0.55]}>
          <Part id="yeast">
            <Bottle liquid="#3d1a24" glass="#4a5526" cap="#6e3a2a" label="#e9d9ae" h={2.75} />
          </Part>
        </group>
        </Damp>
        <Damp exact s={foodW(4)} to={foodTo(4, [4.25, -1.72, 0.75], 1.1, -0.8)}>
        <group position={[4.25, -1.72, 0.75]}>
          <Part id="yeast"><Grapes /></Part>
        </group>
        </Damp>
        {/* Chai nước tương + đậu nành + đĩa mốc tương: trượt sang TRÁI */}
        <Damp exact s={foodW(2)} to={foodTo(2, [0.15, -0.72, -0.15], -1.5, -0.9)}>
        <group position={[0.15, -0.72, -0.15]}>
          <Part id="soy">
            <Bottle liquid="#2e1808" cap="#a52a2a" label="#e9d9ae" h={2.35} />
          </Part>
        </group>
        </Damp>
        <Part id="soy">
          <Damp exact s={foodW(3)} to={foodTo(3, [0.15, -2.55, 0.55], -0.6, -1.2)}>
          {soybeans.map((q, i) => (
            <Ball key={i} p={q} r={0.13} c={i % 3 ? '#d9bd85' : '#c9a86a'} s={[1, 0.85, 0.92]} seg={18} />
          ))}
          </Damp>
          <Damp exact s={foodW(3)} to={foodTo(3, [1.55, -2.42, 0.95], -0.6, -1.2)}>
          <PetriMould p={[1.55, -2.42, 0.95]} />
          </Damp>
        </Part>
        {/* Nước mắm: chum ủ cá muối + chai có cá, TÁCH RIÊNG mốc tương, trượt sang PHẢI */}
        <Damp exact s={foodW(3)} to={foodTo(3, [2.5, -1.55, -0.5], 1.0, -1.0)}>
        <group position={[2.5, -1.55, -0.5]}>
          <Part id="fishsauce">
            <OrgBall r={0.88} c="#7a4a26" s={[1, 1.12, 1]} amp={0.04} rough={0.9} />
            <Cyl p={[0, 0.92, 0]} rt={0.52} rb={0.7} h={0.4} c="#65401f" />
            <Cyl p={[0, 1.14, 0]} rt={0.54} h={0.13} c="#e8e2d0" />
            <Fish p={[0, 1.38, 0.12]} rot={[0, 0.4, 0.15]} s={1.7} />
            {Array.from({ length: 12 }).map((_, i) => (
              <Ball key={i} p={[Math.cos(i * 2.2) * 0.66, 0.68 + (i % 3) * 0.16, Math.sin(i * 2.2) * 0.66]} r={0.075} c="#f7f2e4" seg={14} />
            ))}
          </Part>
        </group>
        </Damp>
        <Damp exact s={foodW(4)} to={foodTo(4, [3.85, -0.62, 0.15], 1.4, 0.2)}>
        <group position={[3.85, -0.62, 0.15]}>
          <Part id="fishsauce">
            <Bottle liquid="#8a4d12" cap="#c98a3d" label="#fff7e8" h={2.45} />
            <Fish p={[0.05, -0.55, 0.3]} rot={[0, 0.15, 1.15]} s={1.55} />
            <Fish p={[-0.18, -0.95, 0.32]} rot={[0, -0.2, 1.35]} s={1.3} />
          </Part>
        </group>
        </Damp>
        <Tag show={t < 0.45} p={[3.35, -3.55, 0.6]} tone="rose">Nước mắm: cá + muối, KHÔNG phải nấm mốc</Tag>

      {/* ===== Bước 2: ứng dụng khác, vật LỚN, hiện dần lệch pha ===== */}
        <Damp exact s={appW(0)} to={appTo(0, [-3.55, -0.25, -0.4])}>
        <group position={[-3.55, -0.25, -0.4]} scale={1.5}>
          <Part id="fermenter">
            <Cyl p={[0, 0.1, 0]} rt={0.95} h={2.3} c="#9fb3ba" o={0.38} />
            <mesh position={[0, 1.28, 0]} scale={[1, 0.42, 1]}>
              <sphereGeometry args={[0.95, 44, 30]} />
              <M c="#b8c8ce" o={0.78} r={0.35} m={0.5} />
            </mesh>
            <mesh position={[0, -1.08, 0]} scale={[1, 0.42, 1]}>
              <sphereGeometry args={[0.95, 44, 30]} />
              <M c="#8fa5ad" o={0.85} r={0.4} m={0.5} />
            </mesh>
            <Cyl p={[0, -0.2, 0]} rt={0.88} h={1.85} c="#c98a3d" o={0.52} />
            <Spin speed={2.2} position={[0, 0.1, 0]}>
              <Rod a={[0, -0.95, 0]} b={[0, 1.45, 0]} r={0.04} c="#d7e2e6" />
              {[-0.55, 0.3].map(y => (
                <mesh key={y} position={[0, y, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.35]}>
                  <capsuleGeometry args={[0.1, 1.15, 8, 18]} />
                  <M c="#d7e2e6" r={0.35} m={0.5} />
                </mesh>
              ))}
            </Spin>
            {Array.from({ length: 30 }).map((_, i) => (
              <Bob key={i} amp={0.07} speed={1 + (i % 5) * 0.35} phase={i}>
                <Ball p={[Math.cos(i * 1.7) * 0.64, -0.95 + (i % 10) * 0.2, Math.sin(i * 1.7) * 0.64]} r={0.06} c={i % 2 ? '#f3e3bb' : '#e8e2d0'} o={0.9} seg={14} />
              </Bob>
            ))}
            <Flow path={[[0.4, -1.0, 0.3], [0.45, 0.1, 0.35], [0.4, 1.2, 0.3], [0.5, 2.0, 0.3]]} n={6} c="#eaf6fa" r={0.055} speed={0.35} />
          </Part>
        </group>
        </Damp>
        <Damp exact s={appW(1)} to={appTo(1, [0.75, 1.5, 0])}>
        <group position={[0.75, 1.5, 0]} scale={1.85}>
          <Part id="medicine">
            <group rotation={[0, 0, 0.7]} position={[-0.45, 0.1, 0]}>
              <mesh position={[0, 0.16, 0]}>
                <capsuleGeometry args={[0.16, 0.22, 12, 28]} />
                <M c="#c23b54" r={0.35} />
              </mesh>
              <mesh position={[0, -0.16, 0]}>
                <capsuleGeometry args={[0.155, 0.22, 12, 28]} />
                <M c="#f3ead2" r={0.4} />
              </mesh>
            </group>
            <group position={[0.25, -0.05, 0]}>
              <Cyl rt={0.2} h={0.55} c="#cfe4ea" o={0.35} />
              <Cyl p={[0, -0.12, 0]} rt={0.18} h={0.32} c="#7fc4d8" o={0.8} />
              <Cyl p={[0, 0.34, 0]} rt={0.21} h={0.12} c="#8d9aa3" />
              <Cyl p={[0, -0.05, 0]} rt={0.205} h={0.26} c="#f3ead2" o={0.96} />
            </group>
            <group position={[0.78, 0.05, 0.1]} rotation={[0, 0, -0.55]}>
              <Cyl rt={0.07} h={0.62} c="#e6eef2" o={0.55} />
              <Cyl p={[0, -0.1, 0]} rt={0.06} h={0.34} c="#7fc4d8" o={0.85} />
              <Cyl p={[0, 0.42, 0]} rt={0.025} h={0.24} c="#8d9aa3" />
              <Cyl p={[0, -0.52, 0]} rt={0.008} h={0.34} c="#b8c8ce" />
            </group>
          </Part>
        </group>
        </Damp>
        <Damp exact s={appW(2)} to={appTo(2, [4.05, 1.35, 0])}>
        <group position={[4.05, 1.35, 0]} scale={1.85}>
          <Part id="farming">
            <group position={[-0.5, -0.12, 0]}>
              <OrgBall r={0.36} c="#7a8f4a" s={[1, 1.25, 0.72]} amp={0.05} rough={0.95} />
              <mesh position={[0, 0.42, 0]} scale={[1.15, 0.35, 0.8]}>
                <sphereGeometry args={[0.3, 32, 22]} />
                <M c="#5d7038" r={0.95} />
              </mesh>
              <mesh position={[0, 0.02, 0.27]} scale={[1, 1.2, 0.25]}>
                <sphereGeometry args={[0.2, 32, 24]} />
                <M c="#e9e2c8" r={0.95} />
              </mesh>
              <Ball p={[0, 0.08, 0.34]} r={0.07} c="#5d8f3e" s={[0.6, 1.3, 0.4]} />
            </group>
            <group position={[0.55, -0.35, 0]}>
              <Tube pts={[[0, 0, 0], [0.03, 0.45, 0], [0, 0.85, 0]]} r={0.035} c="#4d7d33" seg={32} />
              {([[0.28, 0.72, 0, -0.6], [-0.26, 0.6, 0.08, 0.7], [0.2, 0.95, -0.05, -0.35], [-0.18, 0.88, 0.1, 0.45]] as [number, number, number, number][]).map(([x, y, z, rz], i) => (
                <mesh key={i} position={[x, y, z]} rotation={[0.3, 0, rz]} scale={[1.8, 0.55, 0.35]}>
                  <sphereGeometry args={[0.16, 32, 22]} />
                  <M c={i % 2 ? '#6aa84f' : '#5d9645'} r={0.85} />
                </mesh>
              ))}
              {([[0.12, -0.12, 0.05], [-0.1, -0.18, 0.1], [0.02, -0.26, 0]] as V3[]).map((q, i) => (
                <group key={i}>
                  <Tube pts={[[0, 0, 0], q]} r={0.02} c="#c9b48a" seg={16} />
                  <Ball p={q} r={0.055} c="#d9a8b6" />
                </group>
              ))}
            </group>
          </Part>
        </group>
        </Damp>
        <Damp exact s={appW(3)} to={appTo(3, [0.75, -1.95, 0])}>
        <group position={[0.75, -1.95, 0]} scale={1.85}>
          <Part id="biogas">
            <mesh position={[0, -0.35, 0]}>
              <sphereGeometry args={[0.62, 44, 30, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <M c="#8fae4a" r={0.9} side={THREE.DoubleSide} />
            </mesh>
            <Cyl p={[0, -0.42, 0]} rt={0.64} h={0.16} c="#6e7d4a" />
            <Tube pts={[[0, 0.28, 0], [0.15, 0.62, 0], [0.55, 0.7, 0]]} r={0.045} c="#7d8a90" seg={40} />
            <group position={[0.72, 0.72, 0]}>
              <Bob amp={0.05} speed={3.2}>
                <mesh scale={[0.75, 1.5, 0.75]}>
                  <sphereGeometry args={[0.14, 32, 24]} />
                  <M c="#5aa7d6" o={0.85} r={0.3} e={0.7} />
                </mesh>
                <mesh position={[0, -0.05, 0]} scale={[0.45, 0.95, 0.45]}>
                  <sphereGeometry args={[0.13, 28, 20]} />
                  <M c="#bfe3f5" o={0.9} r={0.3} e={0.9} />
                </mesh>
              </Bob>
            </group>
            {Array.from({ length: 7 }).map((_, i) => (
              <Bob key={i} amp={0.07} speed={1.6 + i * 0.3} phase={i}>
                <Ball p={[-0.45 + i * 0.15, 0.05 + (i % 3) * 0.12, 0.3]} r={0.045} c="#dcebc0" o={0.8} seg={14} />
              </Bob>
            ))}
          </Part>
        </group>
        </Damp>
        <Damp exact s={appW(4)} to={appTo(4, [4.05, -2.0, 0])}>
        <group position={[4.05, -2.0, 0]} scale={1.7}>
          <Part id="wastewater">
            <Cyl p={[0, -0.25, 0]} rt={0.78} h={0.55} c="#5d7d8a" o={0.9} />
            <Cyl p={[0, 0.04, 0]} rt={0.72} h={0.08} c="#2e7d9e" o={0.9} />
            <mesh position={[0.25, 0.1, 0.15]} scale={[1.5, 0.18, 0.9]}>
              <sphereGeometry args={[0.3, 36, 24]} />
              <M c="#3a2e1e" o={0.92} r={0.25} />
            </mesh>
            {Array.from({ length: 12 }).map((_, i) => (
              <Bob key={i} amp={0.06} speed={2 + i * 0.35} phase={i}>
                <Ball p={[-0.55 + (i % 5) * 0.24, 0.14 + Math.floor(i / 5) * 0.1, -0.25 + (i % 3) * 0.2]} r={0.045} c="#eaf6fa" o={0.85} seg={14} />
              </Bob>
            ))}
            <Tube pts={[[-0.85, 0.55, 0], [-0.4, 0.4, 0], [-0.15, 0.12, 0]]} r={0.04} c="#7d8a90" seg={32} />
            <Flow path={[[-0.8, 0.52, 0], [-0.45, 0.38, 0], [-0.2, 0.14, 0]]} n={3} c="#9fd4e8" r={0.04} speed={0.5} />
          </Part>
        </group>
        </Damp>

      {/* Nhãn bám vật theo t: nhãn lên men trượt ra, nhãn ứng dụng trồi lên */}
      <Label id="lactic" p={labOut([-4.35, 1.35, 0.2], [-5.6, 1.0, 0.2])} anchor={labOut([-4.35, 0.05, 0.4], [-5.5, -0.6, 0.4])} />
      <Label id="yeast" p={labOut([-2.65, 2.6, 0], [-3.9, 3.8, 0])} anchor={labOut([-2.0, 1.15, 0], [-2.9, 2.2, 0])} />
      <Label id="soy" p={labOut([0.95, 2.3, 0], [-1.6, 1.2, 0])} anchor={labOut([0.25, 0.85, 0.3], [-1.2, -0.2, 0.3])} />
      <Label id="fishsauce" p={labOut([3.85, 2.5, 0], [5.2, 2.9, 0])} anchor={labOut([3.85, 0.95, 0.3], [5.1, 0.6, 0.3])} />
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
