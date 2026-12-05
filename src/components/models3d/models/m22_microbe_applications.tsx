import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, M, Ball, Rod, Cyl, Flow, Bob, Spin, Tube } from '../engine';

type V3 = [number, number, number];

/**
 * Bài 22 – Ứng dụng vi sinh vật (dựng lại cụm 4, bài hình thái chân thực):
 * thực phẩm lên men như ảnh thật (màu trầm, roughness cao, thủy tinh bán trong),
 * nước tương (nấm mốc Aspergillus oryzae) TÁCH RIÊNG nước mắm (lên men cá + muối).
 */

const parts: ModelDef['parts'] = [
  { id: 'fermenter', nameVi: 'Bình lên men (công nghệ lên men)', nameEn: 'Fermenter', ipa: '/fəˈmentə/', color: '#0ea5e9', descVi: 'Công nghệ lên men và công nghệ thu hồi sản phẩm là then chốt của công nghệ vi sinh vật: nuôi vi sinh vật trong bình lên men để thu sinh khối, kháng sinh, vaccine, enzyme…', descEn: 'Fermentation and product-recovery technologies are key: microbes are grown in fermenters to make antibiotics, vaccines and enzymes.' },
  { id: 'yeast', nameVi: 'Nấm men – bánh mì, bia', nameEn: 'Yeast – bread, beer, wine', ipa: '/jiːst/', color: '#c98a3d', descVi: 'Saccharomyces cerevisiae lên men ethanol: tinh bột → glucose → ethanol + CO₂ (CO₂ làm bột nở, tạo lỗ xốp trong bánh mì).', descEn: 'Saccharomyces cerevisiae carries out ethanol fermentation: glucose → ethanol + CO₂ (the CO₂ makes dough rise).' },
  { id: 'lactic', nameVi: 'VK lactic – sữa chua', nameEn: 'Lactic acid bacteria – yogurt', ipa: '/ˈlæktɪk ˈæsɪd bækˈtɪəriə/', color: '#e8e2d0', descVi: 'Vi khuẩn lactic (Lactobacillus) lên men glucose thành lactic acid → sữa chua, pho mát, dưa chua.', descEn: 'Lactic acid bacteria (Lactobacillus) turn glucose into lactic acid → yogurt, cheese and pickles.' },
  { id: 'soy', nameVi: 'Nấm mốc tương – nước tương', nameEn: 'Koji mould – soy sauce', ipa: '/ˈkəʊdʒi məʊld/', color: '#6b4423', descVi: 'Nấm mốc tương Aspergillus oryzae tiết enzyme phân giải ngoại bào, dùng sản xuất nước tương, xì dầu từ đậu nành.', descEn: 'The koji mould Aspergillus oryzae secretes enzymes that digest soybeans to make soy sauce.' },
  { id: 'fishsauce', nameVi: 'Lên men cá – nước mắm', nameEn: 'Fish fermentation – fish sauce', ipa: '/fɪʃ sɔːs/', color: '#a8641e', descVi: 'Nước mắm là sản phẩm lên men cá với muối nhờ enzyme phân giải protein trong ruột cá và vi khuẩn ưa mặn – không phải do nấm mốc.', descEn: 'Fish sauce comes from fermenting fish with salt, driven by protein-digesting enzymes in the fish gut and salt-loving bacteria – not mould.' },
  { id: 'medicine', nameVi: 'Y dược: kháng sinh, vaccine', nameEn: 'Medicine: antibiotics, vaccines, insulin', ipa: '/ˈmedsn/', color: '#c23b54', descVi: 'Sản xuất kháng sinh, vaccine, amino acid, hormone, probiotics; insulin, interferon từ vi khuẩn, nấm men tái tổ hợp; chẩn đoán bằng PCR.', descEn: 'Antibiotics, vaccines, hormones and probiotics; insulin and interferon from recombinant microbes.' },
  { id: 'farming', nameVi: 'Nông nghiệp vi sinh', nameEn: 'Farming: biofertilisers, biopesticides', ipa: '/ˌbaɪəʊˈfɜːtəlaɪzəz/', color: '#5d8f3e', descVi: 'Vi sinh vật cố định N₂, chuyển lân khó tiêu thành dễ tiêu, phân giải mùn → phân bón vi sinh; ức chế sâu bệnh → thuốc trừ sâu vi sinh.', descEn: 'Microbes fix nitrogen, release phosphorus and humus nutrients, and control pests.' },
  { id: 'biogas', nameVi: 'Hầm biogas', nameEn: 'Biogas digester', ipa: '/ˈbaɪəʊɡæs/', color: '#8fae4a', descVi: 'Chất thải chăn nuôi được archaea sinh methane phân giải trong bể kín tạo khí biogas làm chất đốt.', descEn: 'Methane-producing archaea break down manure in a closed tank to make biogas fuel.' },
  { id: 'wastewater', nameVi: 'Xử lí nước thải, tràn dầu', nameEn: 'Wastewater & oil-spill treatment', ipa: '/ˈweɪstwɔːtə ˈtriːtmənt/', color: '#2e7d9e', descVi: 'Bể hiếu khí, thiếu khí, kị khí với hệ vi sinh vật riêng chuyển chất thải thành CH₄, CO₂; vi khuẩn Alcanivorax borkumensis "ăn" dầu.', descEn: 'Aerobic and anaerobic tanks convert waste into CH₄ and CO₂; Alcanivorax borkumensis breaks down oil.' },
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
      <Cyl p={[0, 0, 0]} rt={r} h={h} c="#dfe9e4" o={0.18} open />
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

const POS: V3[] = [
  [-4.2, 1.5, 0], [-1.4, 1.5, 0], [1.4, 1.5, 0], [4.2, 1.5, 0],
  [-4.2, -1.65, 0], [-1.4, -1.65, 0], [1.4, -1.65, 0], [4.2, -1.65, 0],
];

const Scene: ModelDef['Scene'] = () => (
  <group>
    {/* Bình lên men thép trung tâm phía sau */}
    <group position={[0, 0.1, -1.9]} scale={0.8}>
      <Part id="fermenter">
        <Cyl p={[0, 0.1, 0]} rt={0.95} h={2.3} c="#9fb3ba" o={0.4} />
        <mesh position={[0, 1.28, 0]} scale={[1, 0.42, 1]}>
          <sphereGeometry args={[0.95, 44, 30]} />
          <M c="#b8c8ce" o={0.75} r={0.35} m={0.5} />
        </mesh>
        <mesh position={[0, -1.08, 0]} scale={[1, 0.42, 1]}>
          <sphereGeometry args={[0.95, 44, 30]} />
          <M c="#8fa5ad" o={0.8} r={0.4} m={0.5} />
        </mesh>
        <Cyl p={[0, -0.15, 0]} rt={0.88} h={1.7} c="#c98a3d" o={0.55} />
        <Spin speed={2.2} position={[0, 0.1, 0]}>
          <Rod a={[0, -0.95, 0]} b={[0, 1.35, 0]} r={0.035} c="#d7e2e6" />
          {[-0.55, 0.25].map(y => (
            <group key={y} position={[0, y, 0]}>
              <mesh rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.35]}>
                <capsuleGeometry args={[0.09, 1.15, 8, 18]} />
                <M c="#d7e2e6" r={0.35} m={0.5} />
              </mesh>
            </group>
          ))}
        </Spin>
        {Array.from({ length: 26 }).map((_, i) => (
          <Bob key={i} amp={0.06} speed={1 + (i % 5) * 0.35} phase={i}>
            <Ball p={[Math.cos(i * 1.7) * 0.62, -0.85 + (i % 9) * 0.2, Math.sin(i * 1.7) * 0.62]} r={0.055} c={i % 2 ? '#f3e3bb' : '#e8e2d0'} o={0.9} />
          </Bob>
        ))}
        <Flow path={[[0.35, -0.9, 0.25], [0.4, 0.1, 0.3], [0.35, 1.1, 0.25], [0.45, 1.9, 0.25]]} n={6} c="#eaf6fa" r={0.05} speed={0.35} />
      </Part>
    </group>

    {/* Nấm men: bánh mì + chai bia/rượu nho */}
    <group position={POS[0]}>
      <Part id="yeast">
        <group position={[-0.25, -0.05, 0]}><Bread /></group>
        <Bottle p={[0.85, -0.05, 0.1]} liquid="#5a3a14" glass="#7a5a26" cap="#c9a227" label="#f3ead2" h={1.05} />
        {([[0.62, 0.42, 0.35], [0.82, 0.55, 0.3], [0.72, 0.3, 0.42]] as V3[]).map((p, i) => (
          <Ball key={i} p={p} r={0.09} c="#6e3a5e" />
        ))}
      </Part>
    </group>

    {/* Lactic: hũ sữa chua + hũ dưa muối */}
    <group position={POS[1]}>
      <Part id="lactic">
        <Jar p={[-0.42, -0.05, 0]} r={0.34} h={0.68} content={
          <>
            <Cyl p={[-0.42, -0.12, 0]} rt={0.31} h={0.52} c="#f7f2e4" o={0.98} />
            <mesh position={[-0.42, 0.16, 0]} scale={[1, 0.32, 1]}>
              <sphereGeometry args={[0.31, 36, 24]} />
              <M c="#fffaf0" r={0.85} />
            </mesh>
            <mesh position={[-0.3, 0.2, 0.08]} scale={[1, 0.4, 1]}>
              <sphereGeometry args={[0.16, 28, 20]} />
              <M c="#fffdf6" r={0.85} />
            </mesh>
          </>
        } />
        <Jar p={[0.48, -0.1, 0.05]} r={0.32} h={0.6} content={
          <>
            <Cyl p={[0.48, -0.14, 0.05]} rt={0.29} h={0.5} c="#b9c46a" o={0.55} />
            {([[0.38, -0.05, 0.12], [0.58, -0.2, 0], [0.48, 0.08, -0.05]] as V3[]).map((p, i) => (
              <mesh key={i} position={p} rotation={[0.4, i, 0.9]}>
                <capsuleGeometry args={[0.07, 0.3, 10, 20]} />
                <M c="#5d7d33" r={0.8} />
              </mesh>
            ))}
            {([[0.36, 0.12, 0.16], [0.6, 0.05, 0.14], [0.5, -0.3, 0.18]] as V3[]).map((p, i) => (
              <Ball key={i} p={p} r={0.07} c="#d97b2e" s={[1, 0.55, 1]} />
            ))}
            <Ball p={[0.44, 0.16, 0.1]} r={0.06} c="#f3ead2" s={[0.8, 1.1, 0.8]} />
          </>
        } />
      </Part>
    </group>

    {/* Nước tương: chai sẫm + đậu nành + đĩa mốc tương */}
    <group position={POS[2]}>
      <Part id="soy">
        <Bottle p={[-0.35, 0, 0]} liquid="#2e1808" cap="#a52a2a" label="#e9d9ae" h={1.15} />
        {Array.from({ length: 16 }).map((_, i) => {
          const rnd = seeded(500 + i);
          return <Ball key={i} p={[0.25 + rnd() * 0.65, -0.52 + rnd() * 0.14, (rnd() - 0.5) * 0.55]} r={0.065} c="#d9bd85" s={[1, 0.82, 0.9]} />;
        })}
        <group position={[0.55, -0.18, 0.25]}>
          <Cyl rt={0.34} h={0.07} c="#e6ddc4" o={0.95} />
          {Array.from({ length: 9 }).map((_, i) => {
            const a = i * 2.4;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.17, 0.06, Math.sin(a) * 0.17]} scale={[1, 0.5, 1]}>
                <sphereGeometry args={[0.1, 24, 18]} />
                <M c={i % 2 ? '#5f7350' : '#7d9070'} r={0.97} />
              </mesh>
            );
          })}
        </group>
      </Part>
    </group>

    {/* Nước mắm: chum ủ cá muối + chai thành phẩm (không nấm mốc) */}
    <group position={POS[3]}>
      <Part id="fishsauce">
        <group position={[-0.42, -0.12, 0]}>
          <mesh scale={[1, 1.12, 1]}>
            <sphereGeometry args={[0.4, 44, 34]} />
            <M c="#7a4a26" r={0.9} />
          </mesh>
          <Cyl p={[0, 0.42, 0]} rt={0.24} rb={0.32} h={0.18} c="#65401f" />
          <Cyl p={[0, 0.52, 0]} rt={0.25} h={0.06} c="#e8e2d0" />
          <Fish p={[0, 0.62, 0.05]} rot={[0, 0.4, 0.12]} s={0.85} />
          {Array.from({ length: 8 }).map((_, i) => (
            <Ball key={i} p={[Math.cos(i * 2.2) * 0.3, 0.3 + (i % 3) * 0.08, Math.sin(i * 2.2) * 0.3]} r={0.035} c="#f7f2e4" />
          ))}
        </group>
        <Bottle p={[0.55, -0.08, 0.1]} liquid="#8a4d12" cap="#c98a3d" label="#fff7e8" h={1.05} />
        <Fish p={[0.15, -0.55, 0.35]} rot={[0, -0.5, 0]} s={0.7} />
      </Part>
    </group>

    {/* Y dược: viên nang + lọ vaccine + ống tiêm */}
    <group position={POS[4]}>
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

    {/* Nông nghiệp: bao phân vi sinh + cây + nốt sần rễ */}
    <group position={POS[5]}>
      <Part id="farming">
        <group position={[-0.5, -0.12, 0]}>
          <mesh scale={[1, 1.25, 0.72]}>
            <sphereGeometry args={[0.36, 40, 30]} />
            <M c="#7a8f4a" r={0.95} />
          </mesh>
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
          {([[0.12, -0.12, 0.05], [-0.1, -0.18, 0.1], [0.02, -0.26, 0]] as V3[]).map((p, i) => (
            <group key={i}>
              <Tube pts={[[0, 0, 0], p]} r={0.02} c="#c9b48a" seg={16} />
              <Ball p={p} r={0.055} c="#d9a8b6" />
            </group>
          ))}
        </group>
      </Part>
    </group>

    {/* Biogas: bể vòm + ống dẫn + ngọn lửa */}
    <group position={POS[6]}>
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
            <Ball p={[-0.45 + i * 0.15, 0.05 + (i % 3) * 0.12, 0.3]} r={0.045} c="#dcebc0" o={0.8} />
          </Bob>
        ))}
      </Part>
    </group>

    {/* Nước thải: bể tròn sục khí + vệt dầu */}
    <group position={POS[7]}>
      <Part id="wastewater">
        <Cyl p={[0, -0.25, 0]} rt={0.78} h={0.55} c="#5d7d8a" o={0.9} />
        <Cyl p={[0, 0.04, 0]} rt={0.72} h={0.08} c="#2e7d9e" o={0.9} />
        <mesh position={[0.25, 0.1, 0.15]} scale={[1.5, 0.18, 0.9]}>
          <sphereGeometry args={[0.3, 36, 24]} />
          <M c="#3a2e1e" o={0.92} r={0.25} />
        </mesh>
        {Array.from({ length: 10 }).map((_, i) => (
          <Bob key={i} amp={0.06} speed={2 + i * 0.35} phase={i}>
            <Ball p={[-0.55 + (i % 5) * 0.24, 0.14 + Math.floor(i / 5) * 0.1, -0.25 + (i % 3) * 0.2]} r={0.045} c="#eaf6fa" o={0.85} />
          </Bob>
        ))}
        <Tube pts={[[-0.85, 0.55, 0], [-0.4, 0.4, 0], [-0.15, 0.12, 0]]} r={0.04} c="#7d8a90" seg={32} />
        <Flow path={[[-0.8, 0.52, 0], [-0.45, 0.38, 0], [-0.2, 0.14, 0]]} n={3} c="#9fd4e8" r={0.04} speed={0.5} />
      </Part>
    </group>

    {POS.map((p, i) => (
      <Rod key={i} a={[0, 0.1, -1.55]} b={[p[0] * 0.9, p[1], -0.25]} r={0.014} c="#7dd3fc" o={0.4} />
    ))}

    <Label id="fermenter" p={[0, -0.12, -0.7]} anchor={[0, 0.35, -1.2]} />
    {['yeast', 'lactic', 'soy', 'fishsauce'].map((id, i) => (
      <Label key={id} id={id} p={[POS[i][0], POS[i][1] + 1.02 + (i % 2) * 0.36, 0]} anchor={[POS[i][0], POS[i][1] + 0.45, 0.25]} />
    ))}
    {['medicine', 'farming', 'biogas', 'wastewater'].map((id, j) => (
      <Label key={id} id={id} p={[POS[j + 4][0], POS[j + 4][1] - 1.05 - (j % 2) * 0.36, 0]} anchor={[POS[j + 4][0], POS[j + 4][1] - 0.5, 0.25]} />
    ))}
  </group>
);

const def: ModelDef = {
  id: 'm22_microbe_applications',
  titleVi: 'Vai trò và ứng dụng của vi sinh vật',
  titleEn: 'Roles and applications of microorganisms',
  source: 'SGK Sinh học 10 KNTT – Bài 22, tr. 131–137',
  parts,
  Scene,
  camera: [0, 0.6, 11.6],
  autoRotate: false,
};
export default def;
