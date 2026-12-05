import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ModelDef, Part, Label, M, Ball, Rod, Tube, Damp, Caps, Tag, Arrow, Cyl, Flow } from '../engine';

type V3 = [number, number, number];

/**
 * Bài 21 – Sinh trưởng vi sinh vật (dựng lại cụm 4, bài cơ chế minh họa sạch):
 * phân đôi animated đúng trình tự kéo dài → DNA nhân đôi → vách ngăn thắt →
 * 2 tế bào con; đường cong 4 pha gắn mật độ vi khuẩn; nảy chồi/bào tử/nội bào tử.
 */

const parts: ModelDef['parts'] = [
  { id: 'fission', nameVi: 'Phân đôi', nameEn: 'Binary fission', ipa: '/ˈbaɪnəri ˈfɪʃn/', color: '#38bdf8', stages: [0], descVi: 'Hình thức sinh sản phổ biến nhất ở vi sinh vật: tế bào kéo dài, DNA nhân đôi, vách ngăn hình thành ở giữa rồi tách thành hai tế bào con giống nhau. Vi khuẩn chỉ phân đôi vô tính.', descEn: 'The most common way microbes reproduce: the cell elongates, DNA replicates, a septum forms and two identical cells separate.' },
  { id: 'gen_time', nameVi: 'Thời gian thế hệ (g)', nameEn: 'Generation time (g)', ipa: '/ˌdʒenəˈreɪʃn taɪm/', color: '#fde047', stages: [0], descVi: 'Thời gian từ khi tế bào sinh ra đến khi phân chia (số tế bào tăng gấp đôi). E. coli g = 20 phút; Nₜ = N₀ × 2ⁿ.', descEn: 'The time for the cell number to double; for E. coli g = 20 min; Nt = N0 × 2ⁿ.' },
  { id: 'lag', nameVi: 'Pha tiềm phát', nameEn: 'Lag phase', ipa: '/læɡ feɪz/', color: '#94a3b8', stages: [1], descVi: 'Vi khuẩn thích nghi với môi trường, tổng hợp vật chất chuẩn bị phân chia; số lượng chưa tăng.', descEn: 'Bacteria adapt and prepare to divide; numbers do not increase yet.' },
  { id: 'log', nameVi: 'Pha luỹ thừa', nameEn: 'Log (exponential) phase', ipa: '/lɒɡ feɪz/', color: '#22c55e', stages: [1], descVi: 'Phân chia mạnh mẽ, số lượng tế bào tăng theo luỹ thừa, đạt cực đại cuối pha.', descEn: 'Cells divide rapidly and numbers rise exponentially.' },
  { id: 'stationary', nameVi: 'Pha cân bằng', nameEn: 'Stationary phase', ipa: '/ˈsteɪʃənri feɪz/', color: '#f59e0b', stages: [1], descVi: 'Dinh dưỡng giảm, chất độc tăng; số tế bào sinh ra bằng số tế bào chết đi.', descEn: 'Nutrients fall and toxins build up; new cells equal dying cells.' },
  { id: 'death', nameVi: 'Pha suy vong', nameEn: 'Death phase', ipa: '/deθ feɪz/', color: '#ef4444', stages: [1], descVi: 'Số lượng tế bào giảm dần do dinh dưỡng cạn kiệt, chất độc hại tích luỹ.', descEn: 'Cell numbers fall as nutrients run out and toxins accumulate.' },
  { id: 'continuous', nameVi: 'Nuôi cấy liên tục', nameEn: 'Continuous culture', ipa: '/kənˈtɪnjuəs ˈkʌltʃə/', color: '#0ea5e9', stages: [1], descVi: 'Thường xuyên bổ sung dinh dưỡng, loại bỏ sản phẩm → mật độ vi sinh vật giữ ở mức cân bằng, năng suất cao (sản xuất vitamin, enzyme, kháng sinh).', descEn: 'Nutrients are added and waste removed so the population stays at a productive level.' },
  { id: 'budding', nameVi: 'Nảy chồi (nấm men)', nameEn: 'Budding (yeast)', ipa: '/ˈbʌdɪŋ/', color: '#fde68a', stages: [2], descVi: 'Cá thể con hình thành ở một phía cá thể mẹ rồi tách ra; một cá thể mẹ có thể nảy nhiều chồi.', descEn: 'A new cell grows from one side of the parent and separates; one parent can form many buds.' },
  { id: 'spores', nameVi: 'Bào tử (vi nấm)', nameEn: 'Spores (mould)', ipa: '/spɔːz/', color: '#64748b', stages: [2], descVi: 'Nấm sinh sản bằng bào tử vô tính hoặc hữu tính (bào tử đính, bào tử tiếp hợp…).', descEn: 'Fungi reproduce by asexual or sexual spores.' },
  { id: 'endospore', nameVi: 'Nội bào tử (Bacillus)', nameEn: 'Endospore', ipa: '/ˈendəʊspɔː/', color: '#a855f7', stages: [2], descVi: 'Vỏ dày chứa calcium dipicolinate, giúp vi khuẩn sống tiềm sinh khi điều kiện bất lợi; KHÔNG phải hình thức sinh sản.', descEn: 'A thick-walled resistant form that helps bacteria survive harsh conditions; not a way of reproducing.' },
];

const ease = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };

/** Sợi DNA xoắn kép nhỏ trong tế bào */
const DnaHelix: React.FC<{ len?: number; c?: string }> = ({ len = 0.55, c = '#7c6fd0' }) => {
  const strands = useMemo(() => [0, Math.PI].map(ph =>
    Array.from({ length: 40 }, (_, i) => {
      const t = i / 39, a = t * Math.PI * 4 + ph;
      return [-len / 2 + t * len, Math.cos(a) * 0.055, Math.sin(a) * 0.055] as V3;
    })), [len]);
  return <>{strands.map((pts, i) => <Tube key={i} pts={pts} r={0.02} c={c} seg={80} />)}</>;
};

/**
 * Phân đôi animated vòng lặp 8s đúng trình tự:
 * kéo dài → DNA nhân đôi tách về hai nửa → vách ngăn thắt giữa → 2 tế bào con tách ra.
 */
const FissionCell: React.FC<{ active: boolean }> = ({ active }) => {
  const [phase, setPhase] = useState(0);
  const phaseRef = useRef(0);
  const body = useRef<THREE.Group>(null);
  const dnaL = useRef<THREE.Group>(null);
  const dnaR = useRef<THREE.Group>(null);
  const septum = useRef<THREE.Mesh>(null);
  const daughterL = useRef<THREE.Group>(null);
  const daughterR = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = (clock.getElapsedTime() % 8) / 8;
    const ph = t < 0.3 ? 0 : t < 0.55 ? 1 : t < 0.8 ? 2 : 3;
    if (ph !== phaseRef.current) { phaseRef.current = ph; setPhase(ph); }
    const b = body.current, dl = dnaL.current, dr = dnaR.current, sp = septum.current;
    const gl = daughterL.current, gr = daughterR.current;
    if (!b || !dl || !dr || !sp || !gl || !gr) return;
    const stretch = t < 0.3 ? 1 + ease(t / 0.3) * 0.55 : 1.55;
    const split = t < 0.8 ? 0 : ease((t - 0.8) / 0.2);
    b.scale.set(stretch * (1 - split), 1, 1);
    b.visible = split < 0.98;
    const dnaSep = t < 0.3 ? 0 : ease((t - 0.3) / 0.25);
    dl.position.x = -0.55 * dnaSep;
    dr.position.x = 0.55 * dnaSep;
    dl.visible = dr.visible = split < 0.5;
    const sep = t < 0.55 ? 0 : ease((t - 0.55) / 0.25);
    sp.scale.set(1, Math.max(0.01, sep), Math.max(0.01, sep));
    sp.visible = sep > 0.02 && split < 0.5;
    gl.visible = gr.visible = split > 0.02;
    gl.position.x = -0.85 - split * 0.55;
    gr.position.x = 0.85 + split * 0.55;
    const ds = 0.55 + split * 0.45;
    gl.scale.setScalar(ds); gr.scale.setScalar(ds);
  });
  const cell = (dna: boolean) => (
    <>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.42, 0.85, 16, 40]} />
        <M c="#38bdf8" o={0.5} r={0.45} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.34, 0.8, 16, 36]} />
        <M c="#bae6fd" o={0.35} r={0.5} />
      </mesh>
      {dna && <DnaHelix len={0.6} />}
    </>
  );
  return (
    <>
      <Tag show={active} p={[0, 1.25, 0]} tone="sky">
        {['1 · Tế bào kéo dài', '2 · DNA nhân đôi, tách về hai nửa', '3 · Vách ngăn thắt ở giữa', '4 · Hai tế bào con tách ra'][phase]}
      </Tag>
      <group position={[0, 0.35, 0]}>
        <group ref={body}>{cell(false)}</group>
        <group ref={dnaL}><DnaHelix len={0.55} /></group>
        <group ref={dnaR}><DnaHelix len={0.55} c="#9a8fe0" /></group>
        <mesh ref={septum} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.4, 0.07, 14, 40]} />
          <M c="#0284c7" r={0.5} />
        </mesh>
        <group ref={daughterL}>{cell(true)}</group>
        <group ref={daughterR}>{cell(true)}</group>
      </group>
    </>
  );
};

const Rod2: React.FC<{ p: V3 }> = ({ p }) => <Caps p={p} len={0.3} r={0.1} c="#38bdf8" rot={[0, 0, Math.PI / 2]} />;

const CURVE: V3[] = (() => {
  const out: V3[] = [];
  for (let i = 0; i <= 60; i++) {
    const x = i / 60;
    let y: number;
    if (x < 0.15) y = 0.08;
    else if (x < 0.5) y = 0.08 + Math.pow((x - 0.15) / 0.35, 2.2) * 0.82;
    else if (x < 0.75) y = 0.9 + Math.sin(((x - 0.5) / 0.25) * Math.PI) * 0.02;
    else y = 0.9 - ((x - 0.75) / 0.25) * 0.5;
    out.push([-3.1 + x * 5.6, -1.7 + y * 3.1, 0]);
  }
  return out;
})();
const seg = (a: number, b: number) => CURVE.slice(Math.round(a * 60), Math.round(b * 60) + 1);

/** Vi khuẩn nhỏ bám dọc đường cong, mật độ theo pha */
const CurveBacteria: React.FC = () => {
  const items = useMemo(() => {
    const out: { p: V3; dead: boolean; rot: number }[] = [];
    const counts = [3, 16, 14, 9];
    const ranges: [number, number][] = [[0.02, 0.14], [0.18, 0.48], [0.52, 0.73], [0.77, 0.98]];
    ranges.forEach(([a, b], phase) => {
      for (let i = 0; i < counts[phase]; i++) {
        const t = a + (b - a) * ((i * 0.618) % 1);
        const idx = Math.round(t * 60);
        const base = CURVE[idx];
        out.push({
          p: [base[0] + Math.sin(i * 7.3) * 0.22, base[1] + 0.22 + (i % 3) * 0.14, Math.cos(i * 5.1) * 0.18],
          dead: phase === 3 && i % 2 === 0,
          rot: i * 1.3,
        });
      }
    });
    return out;
  }, []);
  return (
    <>
      {items.map((it, i) => (
        <mesh key={i} position={it.p} rotation={[0, 0, Math.PI / 2 + it.rot]}>
          <capsuleGeometry args={[0.055, 0.14, 8, 18]} />
          <M c={it.dead ? '#9ca3af' : '#38bdf8'} o={it.dead ? 0.55 : 0.95} r={0.55} />
        </mesh>
      ))}
    </>
  );
};

/** Chồi nấm men lớn dần, thắt cổ rồi tách */
const Bud: React.FC = () => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = (clock.getElapsedTime() * 0.22) % 1;
    if (!ref.current) return;
    const grow = ease(Math.min(1, t / 0.7));
    const detach = t < 0.7 ? 0 : ease((t - 0.7) / 0.3);
    ref.current.scale.setScalar(0.2 + grow * 0.8);
    ref.current.position.set(0.45 + detach * 0.75, 0.45 + detach * 0.55, 0);
  });
  return (
    <group ref={ref}>
      <mesh scale={[1, 1.15, 1]}>
        <sphereGeometry args={[0.34, 36, 28]} />
        <M c="#fef3c7" r={0.7} />
      </mesh>
      <Ball p={[0, 0, 0.24]} r={0.09} c="#d97706" />
    </group>
  );
};

const Scene: ModelDef['Scene'] = ({ stage }) => {
  const gens = useMemo(() => [1, 2, 4, 8].map((n, g) =>
    Array.from({ length: n }, (_, i) => [-2.85 + g * 1.9, -1.05 + (i - (n - 1) / 2) * 0.34, 0] as V3)), []);
  return (
    <group>
      <Damp s={stage === 0 ? 1 : 0}>
        <Part id="fission">
          <FissionCell active={stage === 0} />
          {gens.map((g, gi) => g.map((p, i) => <Rod2 key={`${gi}-${i}`} p={p} />))}
          {gens.slice(0, -1).map((g, gi) => g.map((p, i) => (
            <group key={`a${gi}${i}`}>
              <Rod a={[p[0] + 0.28, p[1], 0]} b={[gens[gi + 1][i * 2][0] - 0.28, gens[gi + 1][i * 2][1], 0]} r={0.012} c="#7dd3fc" o={0.55} />
              <Rod a={[p[0] + 0.28, p[1], 0]} b={[gens[gi + 1][i * 2 + 1][0] - 0.28, gens[gi + 1][i * 2 + 1][1], 0]} r={0.012} c="#7dd3fc" o={0.55} />
            </group>
          )))}
        </Part>
        <Part id="gen_time">
          <Arrow a={[-3.15, -2.15, 0]} b={[3.15, -2.15, 0]} c="#fde047" r={0.025} />
          {[0, 1, 2, 3].map(g => <Ball key={g} p={[-2.85 + g * 1.9, -2.15, 0]} r={0.07} c="#fde047" />)}
        </Part>
        {[0, 1, 2, 3].map(g => (
          <Tag key={g} show={stage === 0} p={[-2.85 + g * 1.9, -2.52, 0]} tone="amber">{`${g * 20} phút · ${2 ** g} tế bào`}</Tag>
        ))}
      </Damp>

      <Damp s={stage === 1 ? 1 : 0}>
        <Rod a={[-3.25, -1.75, 0]} b={[2.75, -1.75, 0]} r={0.02} c="#e2e8f0" />
        <Rod a={[-3.15, -1.8, 0]} b={[-3.15, 1.75, 0]} r={0.02} c="#e2e8f0" />
        <Arrow a={[2.55, -1.75, 0]} b={[2.85, -1.75, 0]} c="#e2e8f0" r={0.02} />
        <Arrow a={[-3.15, 1.55, 0]} b={[-3.15, 1.85, 0]} c="#e2e8f0" r={0.02} />
        <Part id="lag"><Tube pts={seg(0, 0.16)} r={0.075} c="#94a3b8" seg={40} /></Part>
        <Part id="log"><Tube pts={seg(0.15, 0.51)} r={0.075} c="#22c55e" seg={80} /></Part>
        <Part id="stationary"><Tube pts={seg(0.5, 0.76)} r={0.075} c="#f59e0b" seg={60} /></Part>
        <Part id="death"><Tube pts={seg(0.75, 1)} r={0.075} c="#ef4444" seg={60} /></Part>
        <CurveBacteria />
        <Part id="continuous">
          <group position={[3.55, 0.9, 0]} scale={0.62}>
            <Cyl rt={0.72} h={1.5} c="#0ea5e9" o={0.3} />
            <mesh position={[0, 0.78, 0]} scale={[1, 0.35, 1]}>
              <sphereGeometry args={[0.72, 36, 24]} />
              <M c="#7dd3fc" o={0.45} r={0.4} />
            </mesh>
            <Flow path={[[-1.7, 0.7, 0], [-0.9, 0.7, 0], [-0.35, 0.35, 0]]} n={3} c="#86efac" r={0.09} speed={0.4} />
            <Flow path={[[0.35, -0.35, 0], [0.95, -0.65, 0], [1.7, -0.65, 0]]} n={3} c="#fca5a5" r={0.09} speed={0.4} />
            {Array.from({ length: 12 }).map((_, i) => (
              <mesh key={i} position={[Math.cos(i * 2.2) * 0.42, -0.55 + (i % 5) * 0.24, Math.sin(i * 2.2) * 0.42]} rotation={[0, 0, i]}>
                <capsuleGeometry args={[0.06, 0.14, 8, 16]} />
                <M c="#38bdf8" r={0.55} />
              </mesh>
            ))}
          </group>
          <Tag show={stage === 1} p={[3.55, 2.15, 0]} tone="sky">Dinh dưỡng vào · sản phẩm ra</Tag>
        </Part>
        <Tag show={stage === 1} p={[-0.2, -2.15, 0]} tone="slate">Thời gian · time →</Tag>
        <Tag show={stage === 1} p={[-3.15, 2.2, 0]} tone="slate">Số tế bào · cells</Tag>
      </Damp>

      <Damp s={stage === 2 ? 1 : 0}>
        <group position={[-2.6, -0.1, 0]}>
          <Part id="budding">
            <mesh scale={[1, 1.15, 1]}>
              <sphereGeometry args={[0.58, 44, 34]} />
              <M c="#fde68a" r={0.75} />
            </mesh>
            <Ball p={[-0.1, 0, 0.42]} r={0.16} c="#d97706" o={0.9} />
            <Bud />
          </Part>
        </group>
        <group position={[0, -0.45, 0]}>
          <Part id="spores">
            <Tube pts={[[-0.7, -0.75, 0], [-0.2, -0.68, 0.08], [0.4, -0.78, 0], [0.8, -0.68, 0]]} r={0.04} c="#a8b894" seg={48} />
            {([-0.45, 0, 0.45]).map((x, i) => (
              <group key={i} position={[x, 0, i * 0.08 - 0.08]}>
                <Tube pts={[[0, -0.72, 0], [0.03, -0.1, 0], [0, 0.45, 0]]} r={0.04} c="#c4cfb2" seg={32} />
                <mesh position={[0, 0.66, 0]}>
                  <sphereGeometry args={[0.24, 36, 28]} />
                  <M c="#5f7350" r={0.9} />
                </mesh>
                {Array.from({ length: 10 }).map((_, k) => {
                  const a = k * 2.4;
                  return <Ball key={k} p={[Math.cos(a) * 0.26, 0.66 + Math.sin(k * 1.7) * 0.17, Math.sin(a) * 0.26]} r={0.045} c="#43543a" />;
                })}
              </group>
            ))}
          </Part>
        </group>
        <group position={[2.6, -0.05, 0]}>
          <Part id="endospore">
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <capsuleGeometry args={[0.42, 1.15, 16, 40]} />
              <M c="#7dd3fc" o={0.35} r={0.5} />
            </mesh>
            <mesh position={[0.42, 0, 0]} scale={[1.35, 1, 1]}>
              <sphereGeometry args={[0.26, 36, 28]} />
              <M c="#a855f7" r={0.65} />
            </mesh>
            <mesh position={[0.42, 0, 0]} scale={[1.5, 1.12, 1.12]}>
              <sphereGeometry args={[0.26, 36, 28]} />
              <M c="#d8b4fe" o={0.35} r={0.6} />
            </mesh>
            <Tube pts={[[-0.75, 0.12, 0.1], [-0.4, -0.15, 0.18], [-0.05, 0.1, 0.12]]} r={0.035} c="#7c6fd0" seg={40} />
          </Part>
          <Tag show={stage === 2} p={[2.6, -1.05, 0]} tone="rose">Chống chịu, KHÔNG phải sinh sản</Tag>
        </group>
      </Damp>

      <Label id="fission" p={[-2.6, 1.55, 0]} anchor={[-1.2, 0.55, 0.3]} />
      <Label id="gen_time" p={[2.7, -1.72, 0]} anchor={[2.85, -2.1, 0]} />
      <Label id="lag" p={[-2.65, -0.75, 0]} anchor={[-2.8, -1.35, 0.2]} />
      <Label id="log" p={[-1.35, 0.55, 0]} anchor={[-1.5, -0.15, 0.2]} />
      <Label id="stationary" p={[0.45, 1.85, 0]} anchor={[0.45, 1.2, 0.2]} />
      <Label id="death" p={[2.15, 0.35, 0]} anchor={[2.05, 0.05, 0.2]} />
      <Label id="continuous" p={[3.55, 1.72, 0]} anchor={[3.55, 1.35, 0.3]} />
      <Label id="budding" p={[-2.6, 1.15, 0]} anchor={[-2.45, 0.55, 0.3]} />
      <Label id="spores" p={[0, 1.15, 0]} anchor={[0, 0.55, 0.3]} />
      <Label id="endospore" p={[2.6, 0.85, 0]} anchor={[2.95, 0.2, 0.3]} />
    </group>
  );
};

const def: ModelDef = {
  id: 'm21_bacterial_growth',
  titleVi: 'Sinh trưởng và sinh sản của vi sinh vật',
  titleEn: 'Microbial growth and reproduction',
  source: 'SGK Sinh học 10 KNTT – Bài 21, tr. 122–130',
  parts,
  stages: [
    { titleVi: 'Phân đôi và thời gian thế hệ', titleEn: 'Binary fission and generation time', descVi: 'Sinh trưởng của quần thể vi khuẩn là sự tăng số lượng tế bào. Với E. coli (g = 20 phút): sau 60 phút từ 1 tế bào có 2³ = 8 tế bào.', descEn: 'Growth means more cells. For E. coli (g = 20 min), one cell becomes 2³ = 8 cells after 60 minutes.' },
    { titleVi: 'Đường cong sinh trưởng (nuôi cấy không liên tục)', titleEn: 'Growth curve (batch culture)', descVi: 'Bốn pha: tiềm phát → luỹ thừa → cân bằng → suy vong. Nuôi cấy liên tục giữ quần thể ở mức cân bằng cho năng suất cao.', descEn: 'Four phases: lag → log → stationary → death. Continuous culture keeps the population at a productive level.' },
    { titleVi: 'Nảy chồi, bào tử và nội bào tử', titleEn: 'Budding, spores and endospores', descVi: 'Ba hình thức sinh sản chính: phân đôi, bào tử, nảy chồi. Nội bào tử chỉ giúp vi khuẩn chống chịu, không phải sinh sản.', descEn: 'Three main ways: fission, spores and budding. Endospores help survival but are not reproduction.' },
  ],
  Scene,
  camera: [0, 0.2, 10.2],
  autoRotate: false,
};
export default def;
