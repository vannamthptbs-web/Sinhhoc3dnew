import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ModelDef, Part, Label, M, Ball, Rod, Tube, Damp, Bob, Tag } from '../engine';

type V3 = [number, number, number];
const HIV = [0];
const FLU = [1];
const INF = [2];

/**
 * Bài 25 – HIV và virus cúm (dựng lại cụm 4, bài cơ chế minh họa sạch, I1):
 * HIV cắt nửa vỏ ngoài bán trong → thấy MỘT capsid hình nón chứa 2 RNA +
 * enzyme phiên mã ngược/integrase/protease, nhãn dời ra ngoài leader line;
 * gai chỉ gắn trên bề mặt vỏ; cúm 8 đoạn RNA xoắn riêng trong vỏ cắt mở;
 * HIV bám thụ thể → dung hợp màng → lõi nón vào tế bào hướng về nhân.
 */

const parts: ModelDef['parts'] = [
  { id: 'hiv_env', nameVi: 'Vỏ ngoài (HIV)', nameEn: 'Envelope (HIV)', ipa: '/ˈenvələʊp/', color: '#7fb8c9', stages: HIV, descVi: 'Phospholipid kép bên ngoài capsid, có các gai glycoprotein; hình cắt nửa để nhìn thấy cấu trúc bên trong.', descEn: 'A phospholipid bilayer outside the capsid, with glycoprotein spikes; shown cut away to reveal the inside.' },
  { id: 'hiv_gp', nameVi: 'Gai glycoprotein (HIV)', nameEn: 'Glycoprotein spikes (HIV)', ipa: '/ˌɡlaɪkəʊˈprəʊtiːn spaɪks/', color: '#3f9db8', stages: [0, 2], descVi: 'Giúp HIV liên kết với thụ thể đặc hiệu trên tế bào bạch cầu của hệ miễn dịch (T4, đại thực bào) để xâm nhập.', descEn: 'They bind specific receptors on white blood cells (T4 cells, macrophages) so HIV can enter.' },
  { id: 'hiv_capsid', nameVi: 'Vỏ capsid hình nón (HIV)', nameEn: 'Cone-shaped capsid (HIV)', ipa: '/ˈkæpsɪd/', color: '#e8a87c', stages: HIV, descVi: 'Capsid HIV có hình nón, bên trong chứa 2 phân tử RNA và các enzyme.', descEn: 'The HIV capsid is cone-shaped and holds two RNA molecules and enzymes.' },
  { id: 'hiv_rna', nameVi: '2 phân tử RNA', nameEn: 'Two RNA molecules', ipa: '/tuː ˌɑːr en ˈeɪ ˈmɒlɪkjuːlz/', color: '#e8c85a', stages: HIV, descVi: 'HIV có vật chất di truyền là RNA; khi nhân lên tạo rất nhiều biến thể mới.', descEn: 'HIV’s genetic material is RNA; it produces many new variants as it multiplies.' },
  { id: 'rt', nameVi: 'Enzyme phiên mã ngược', nameEn: 'Reverse transcriptase', ipa: '/rɪˈvɜːs trænˈskrɪpteɪz/', color: '#9a8fe0', stages: HIV, descVi: 'Tổng hợp DNA từ mạch khuôn RNA. Một số thuốc ức chế enzyme và protein của HIV.', descEn: 'Makes DNA from an RNA template; some drugs block HIV enzymes.' },
  { id: 'integrase', nameVi: 'Enzyme integrase', nameEn: 'Integrase', ipa: '/ˈɪntɪɡreɪz/', color: '#7fc97f', stages: HIV, descVi: 'Giúp tích hợp hệ gene virus vào hệ gene tế bào chủ – vì vậy chưa thể loại bỏ HIV khỏi tế bào.', descEn: 'Inserts the viral genome into the host genome, which is why HIV cannot be removed from cells.' },
  { id: 'protease', nameVi: 'Enzyme phân giải protein', nameEn: 'Protease', ipa: '/ˈprəʊtieɪz/', color: '#e08ab8', stages: HIV, descVi: 'Enzyme phân giải protein trong hạt HIV, giúp lắp ráp virus mới.', descEn: 'An enzyme that cuts proteins, helping new viruses assemble.' },
  { id: 'flu_env', nameVi: 'Vỏ ngoài (virus cúm)', nameEn: 'Envelope (influenza)', ipa: '/ˈenvələʊp/', color: '#e8a8b8', stages: FLU, descVi: 'Lớp kép phospholipid có các gai glycoprotein H và N; hình cắt mở phía trên để thấy 8 đoạn RNA bên trong.', descEn: 'A phospholipid bilayer with H and N glycoprotein spikes; cut open at the top to show the 8 RNA segments.' },
  { id: 'flu_h', nameVi: 'Gai H', nameEn: 'H spikes (haemagglutinin)', ipa: '/ˌhiːməˈɡluːtɪnɪn/', color: '#e88a6a', stages: FLU, descVi: 'Nhận biết và liên kết với thụ thể đặc hiệu trên màng tế bào chủ (niêm mạc đường hô hấp). Có 16 phân nhóm H1–H16.', descEn: 'Recognise and bind host-cell receptors in the airway; 16 subtypes H1–H16.' },
  { id: 'flu_n', nameVi: 'Gai N', nameEn: 'N spikes (neuraminidase)', ipa: '/ˌnjʊərəˈmɪnɪdeɪz/', color: '#d96a8a', stages: FLU, descVi: 'Là enzyme phá huỷ tế bào chủ, giải phóng virus sau khi nhân lên. Có 9 phân nhóm N1–N9 (VD: H1N1, H3N2).', descEn: 'An enzyme that releases new viruses from the host cell; 9 subtypes N1–N9 (e.g. H1N1).' },
  { id: 'flu_rna', nameVi: '8 đoạn RNA', nameEn: '8 RNA segments', ipa: '/ˈseɡmənts/', color: '#e8c85a', stages: FLU, descVi: 'Virus cúm có 7–8 đoạn RNA (hình vẽ 8 đoạn), mỗi đoạn xoắn nucleocapsid riêng, mã hoá một hoặc hai protein. Virus cúm chỉ nhân lên theo chu kì sinh tan.', descEn: 'Influenza has 7–8 RNA segments (8 shown), each a separate coiled nucleocapsid coding for one or two proteins.' },
  { id: 't4', nameVi: 'Tế bào bạch cầu T4', nameEn: 'T4 white blood cell', ipa: '/ˌtiː ˈfɔː waɪt blʌd sel/', color: '#7dd3fc', stages: INF, descVi: 'HIV tiếp cận bạch cầu nhờ gai glycoprotein liên kết thụ thể; vỏ ngoài dung hợp với màng sinh chất đưa lõi virus vào tế bào. Số lượng T4 giảm dần → suy giảm miễn dịch.', descEn: 'HIV binds receptors on T4 cells; its envelope fuses with the membrane and the core enters. T4 numbers fall over time.' },
  { id: 'receptor', nameVi: 'Thụ thể đặc hiệu', nameEn: 'Specific receptor', ipa: '/spəˈsɪfɪk rɪˈseptə/', color: '#fb7185', stages: INF, descVi: 'HIV chỉ xâm nhập được tế bào có thụ thể phù hợp với gai glycoprotein của nó.', descEn: 'HIV can only enter cells with receptors that match its spikes.' },
];

const ease = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };

/** Hướng phân bố đều trên mặt cầu, bỏ vùng cắt mở (hướng về camera +Z) */
function sphereDirs(n: number, skipFront = 0) {
  const out: THREE.Vector3[] = [];
  for (let i = 0; i < n * 2 && out.length < n; i++) {
    const y = 1 - (i / (n * 2 - 1)) * 2;
    const rad = Math.sqrt(Math.max(0, 1 - y * y));
    const th = i * 2.399;
    const v = new THREE.Vector3(Math.cos(th) * rad, y, Math.sin(th) * rad);
    if (skipFront > 0 && v.z > skipFront) continue;
    out.push(v);
  }
  return out;
}

/** Gai glycoprotein gắn đúng trên bề mặt vỏ (cuống + chùm đầu tròn) */
const Spikes: React.FC<{ n: number; r: number; c: string; skipFront?: number; len?: number }> =
  ({ n, r, c, skipFront = 0, len = 0.3 }) => {
    const dirs = useMemo(() => sphereDirs(n, skipFront), [n, skipFront]);
    return (
      <>
        {dirs.map((v, i) => (
          <group key={i}>
            <Rod a={[v.x * r, v.y * r, v.z * r]} b={[v.x * (r + len * 0.75), v.y * (r + len * 0.75), v.z * (r + len * 0.75)]} r={0.032} c={c} />
            <Ball p={[v.x * (r + len), v.y * (r + len), v.z * (r + len)]} r={0.075} c={c} />
            <Ball p={[v.x * (r + len) + 0.05, v.y * (r + len) + 0.04, v.z * (r + len)]} r={0.05} c={c} />
            <Ball p={[v.x * (r + len) - 0.05, v.y * (r + len) + 0.04, v.z * (r + len) + 0.03]} r={0.05} c={c} />
          </group>
        ))}
      </>
    );
  };

/** Gai H (đầu tròn) và gai N (đầu chùy) của virus cúm, gắn trên vỏ, tránh mặt cắt trên */
const FluSpikes: React.FC<{ kind: 'H' | 'N' }> = ({ kind }) => {
  const dirs = useMemo(() => sphereDirs(52).filter((_, i) => (kind === 'N' ? i % 4 === 0 : i % 4 !== 0)), [kind]);
  const r = 1.45;
  const c = kind === 'N' ? '#d96a8a' : '#e88a6a';
  return (
    <>
      {dirs.filter(v => v.y < 0.72).map((v, i) => (
        <group key={i}>
          <Rod a={[v.x * r, v.y * r, v.z * r]} b={[v.x * (r + 0.26), v.y * (r + 0.26), v.z * (r + 0.26)]} r={0.04} c={c} />
          {kind === 'N' ? (
            <mesh position={[v.x * (r + 0.36), v.y * (r + 0.36), v.z * (r + 0.36)]} scale={[1, 1.25, 1]}>
              <sphereGeometry args={[0.085, 24, 18]} />
              <M c={c} r={0.55} />
            </mesh>
          ) : (
            <Ball p={[v.x * (r + 0.34), v.y * (r + 0.34), v.z * (r + 0.34)]} r={0.075} c={c} />
          )}
        </group>
      ))}
    </>
  );
};

/** Một đoạn RNA cúm: sợi xoắn nucleocapsid riêng */
const FluRnaSegment: React.FC<{ p: V3; len: number; tilt: number }> = ({ p, len, tilt }) => {
  const pts = useMemo(() => Array.from({ length: 34 }, (_, i) => {
    const t = i / 33, a = t * Math.PI * 6;
    return [Math.cos(a) * 0.085, -len / 2 + t * len, Math.sin(a) * 0.085] as V3;
  }), [len]);
  return (
    <group position={p} rotation={[tilt, 0, tilt * 0.8]}>
      <Tube pts={pts} r={0.05} c="#e0aa12" seg={110} />
      {pts.filter((_, i) => i % 4 === 0).map((q, i) => <Ball key={i} p={q} r={0.058} c="#c9930a" />)}
    </group>
  );
};

/** Capsid nón HIV chứa 2 RNA + enzyme (dùng cho giai đoạn cấu tạo và lõi xâm nhập) */
const HivCore: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <group scale={s} rotation={[0, 0, 0.3]}>
    <mesh rotation={[Math.PI, 0, 0]}>
      <coneGeometry args={[0.58, 1.65, 48, 1, true]} />
      <M c="#d98a54" o={0.62} r={0.5} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 0.83, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.58, 0.045, 14, 48]} />
      <M c="#d98a54" r={0.5} />
    </mesh>
    <mesh position={[0, -0.83, 0]}>
      <sphereGeometry args={[0.07, 20, 14]} />
      <M c="#d98a54" r={0.5} />
    </mesh>
    {/* 2 RNA xoắn trong lòng nón */}
    <Part id="hiv_rna">
    {[-0.14, 0.14].map((x, k) => (
      <Tube
        key={k}
        pts={Array.from({ length: 30 }, (_, i) => {
          const t = i / 29, a = t * Math.PI * 5 + k * 2.2;
          const rr = 0.05 + t * 0.09;
          return [x + Math.cos(a) * rr, -0.55 + t * 1.2, Math.sin(a) * rr] as V3;
        })}
        r={0.055} c={k ? '#c9930a' : '#e0aa12'} seg={100}
      />
    ))}
    </Part>
    {/* Enzyme phiên mã ngược: cụm hạt tím */}
    <Part id="rt">
      {([[0.3, 0.35, 0.18], [0.42, 0.22, 0.05], [0.24, 0.2, 0.3], [-0.32, -0.1, 0.2], [-0.42, -0.24, 0.05]] as V3[]).map((p, i) => (
        <Ball key={i} p={p} r={0.1} c="#9a8fe0" />
      ))}
    </Part>
    <Part id="integrase">
      <Ball p={[-0.28, 0.42, 0.15]} r={0.09} c="#7fc97f" />
      <Ball p={[-0.38, 0.3, 0.02]} r={0.075} c="#7fc97f" />
    </Part>
    <Part id="protease">
      <Ball p={[0.18, -0.42, 0.15]} r={0.08} c="#e08ab8" />
      <Ball p={[0.3, -0.32, 0.02]} r={0.065} c="#e08ab8" />
    </Part>
  </group>
);

/** HIV bám thụ thể → dung hợp vỏ → lõi nón vào tế bào hướng về nhân (vòng lặp 8s) */
const InfectingHiv: React.FC<{ active: boolean }> = ({ active }) => {
  const [phase, setPhase] = useState(0);
  const phaseRef = useRef(0);
  const hiv = useRef<THREE.Group>(null);
  const env = useRef<THREE.Group>(null);
  const core = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = (clock.getElapsedTime() % 8) / 8;
    const ph = t < 0.3 ? 0 : t < 0.55 ? 1 : 2;
    if (ph !== phaseRef.current) { phaseRef.current = ph; setPhase(ph); }
    const g = hiv.current, e = env.current, c = core.current;
    if (!g || !e || !c) return;
    const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
    // Điểm bám trên màng T4 (tâm [-0.9,-0.3], r=1.65, góc ~40°)
    const bind: V3 = [0.62, 0.95, 0.25];
    if (t < 0.3) {
      const u = ease(t / 0.3);
      g.position.set(lerp(2.9, bind[0], u), lerp(1.7, bind[1], u), 0.25);
      e.scale.setScalar(1); e.visible = true;
      c.position.set(0, 0, 0); c.scale.setScalar(0.42); c.visible = true;
    } else if (t < 0.55) {
      const u = ease((t - 0.3) / 0.25);
      g.position.set(bind[0], bind[1], 0.25);
      // Vỏ dẹt và hoà vào màng tế bào
      e.scale.set(1 + u * 0.65, 1 - u * 0.8, 1 + u * 0.65);
      c.position.set(0, -u * 0.18, 0);
    } else if (t < 0.87) {
      const u = ease((t - 0.55) / 0.32);
      g.position.set(bind[0], bind[1], 0.25);
      e.scale.set(1.65, 0.2, 1.65);
      c.position.set(lerp(0, -1.35, u), lerp(-0.18, -1.05, u), 0);
      c.rotation.z = lerp(0, 0.9, u);
    } else {
      const u = ease((t - 0.87) / 0.13);
      e.scale.setScalar(Math.max(0.01, 1 - u));
      c.scale.setScalar(0.42 * (1 - u * 0.5));
      if (u > 0.92) { g.position.set(2.9, 1.7, 0.25); c.position.set(0, 0, 0); c.rotation.z = 0; }
    }
  });
  return (
    <>
      <Tag show={active} p={[1.85, -2.2, 0.25]} tone="rose">
        {['1 · HIV bám thụ thể đặc hiệu', '2 · Vỏ ngoài dung hợp với màng tế bào', '3 · Lõi capsid nón vào trong, hướng về nhân'][phase]}
      </Tag>
      <group ref={hiv} position={[2.9, 1.7, 0.25]}>
        <group ref={env}>
          <mesh>
            <sphereGeometry args={[0.44, 44, 32]} />
            <M c="#7fb8c9" o={0.55} r={0.45} />
          </mesh>
          <Part id="hiv_gp"><Spikes n={18} r={0.44} c="#3f9db8" len={0.24} /></Part>
        </group>
        <group ref={core}>
          <HivCore s={0.42} />
        </group>
      </group>
    </>
  );
};

const Scene: ModelDef['Scene'] = ({ stage }) => (
  <group>
    {/* HIV cấu tạo: cắt nửa vỏ, capsid nón lộ rõ */}
    <Damp s={stage === 0 ? 1 : 0}>
      <Part id="hiv_env">
        {/* Vỏ ngoài cắt mở phía trước (wedge hướng camera) */}
        <mesh rotation={[0, -0.55, 0]}>
          <sphereGeometry args={[1.5, 56, 40, 0.85, Math.PI * 2 - 1.7]} />
          <M c="#5d9db2" o={0.16} r={0.45} side={THREE.DoubleSide} />
        </mesh>
        {/* Lớp matrix trong vỏ */}
        <mesh rotation={[0, -0.55, 0]}>
          <sphereGeometry args={[1.34, 52, 38, 0.85, Math.PI * 2 - 1.7]} />
          <M c="#e8a87c" o={0.14} r={0.55} side={THREE.DoubleSide} />
        </mesh>
        {/* Vành mặt cắt */}
        {[0.85, 0.85 + Math.PI * 2 - 1.7].map((phi, i) => (
          <mesh key={i} rotation={[0, -0.55 - phi + Math.PI / 2, 0]} position={[0, 0, 0]}>
            <torusGeometry args={[1.42, 0.035, 12, 64, Math.PI]} />
            <M c="#5d9db2" o={0.85} r={0.45} />
          </mesh>
        ))}
      </Part>
      <Part id="hiv_gp">
        <Spikes n={30} r={1.5} c="#3f9db8" skipFront={0.25} len={0.34} />
      </Part>
      <Part id="hiv_capsid">
        <HivCore />
      </Part>
    </Damp>

    {/* Virus cúm: cắt mở phía trên, 8 đoạn RNA */}
    <Damp s={stage === 1 ? 1 : 0}>
      <Part id="flu_env">
        <mesh>
          <sphereGeometry args={[1.45, 56, 40, 0, Math.PI * 2, 0.95, Math.PI - 0.95]} />
          <M c="#d98aa0" o={0.2} r={0.5} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 1.45 * Math.cos(0.95), 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.45 * Math.sin(0.95), 0.045, 14, 64]} />
          <M c="#d98aa0" o={0.9} r={0.5} />
        </mesh>
      </Part>
      <Part id="flu_h"><FluSpikes kind="H" /></Part>
      <Part id="flu_n"><FluSpikes kind="N" /></Part>
      <Part id="flu_rna">
        {[
          { p: [-0.62, 0.35, 0.15], len: 0.95, tilt: 0.3 },
          { p: [-0.3, 0.2, -0.25], len: 1.1, tilt: -0.18 },
          { p: [0.05, 0.42, 0.28], len: 0.85, tilt: 0.5 },
          { p: [0.38, 0.18, -0.12], len: 1.0, tilt: -0.4 },
          { p: [0.68, 0.38, 0.18], len: 0.72, tilt: 0.22 },
          { p: [-0.5, -0.28, -0.15], len: 0.64, tilt: -0.55 },
          { p: [0.08, -0.35, 0.22], len: 0.56, tilt: 0.14 },
          { p: [0.58, -0.3, -0.22], len: 0.5, tilt: -0.28 },
        ].map((s, i) => (
          <FluRnaSegment key={i} p={s.p as V3} len={s.len} tilt={s.tilt} />
        ))}
      </Part>
    </Damp>

    {/* HIV tấn công T4 */}
    <Damp s={stage === 2 ? 1 : 0}>
      <group position={[-0.9, -0.3, 0]}>
        <Part id="t4">
          <mesh>
            <sphereGeometry args={[1.65, 56, 42]} />
            <M c="#38a8d8" o={0.16} r={0.45} />
          </mesh>
          <mesh position={[-0.15, -0.1, 0]}>
            <sphereGeometry args={[0.72, 44, 34]} />
            <M c="#4338ca" o={0.95} r={0.55} />
          </mesh>
          <Tube
            pts={Array.from({ length: 60 }, (_, i) => {
              const t = i / 59 * Math.PI * 2;
              return [-0.15 + Math.sin(t * 3) * 0.42, -0.1 + Math.sin(t * 5) * 0.36, Math.cos(t * 4) * 0.36] as V3;
            })}
            r={0.045} c="#8b7fe0" closed seg={220}
          />
          {/* Lông vi nhung bề mặt bạch cầu */}
          {sphereDirs(36, 0.55).map((v, i) => (
            <Rod key={i} a={[v.x * 1.65, v.y * 1.65, v.z * 1.65]} b={[v.x * 1.82, v.y * 1.82, v.z * 1.82]} r={0.02} c="#a8dcf5" />
          ))}
        </Part>
        <Part id="receptor">
          {[0.45, 0.78, 1.12].map((a, i) => {
            const base: V3 = [Math.cos(a) * 1.65, Math.sin(a) * 1.65, 0.25];
            const tip: V3 = [Math.cos(a) * 2.02, Math.sin(a) * 2.02, 0.25];
            return (
              <group key={i}>
                <Rod a={base} b={tip} r={0.05} c="#fb7185" />
                <Ball p={[tip[0] + 0.09, tip[1] + 0.07, tip[2]]} r={0.085} c="#fb7185" />
                <Ball p={[tip[0] - 0.09, tip[1] + 0.07, tip[2]]} r={0.085} c="#fb7185" />
              </group>
            );
          })}
        </Part>
      </group>
      {([[2.7, -0.7, -0.4], [2.2, -1.7, 0.35]] as V3[]).map((p, i) => (
        <group key={i} position={p}>
          <Bob amp={0.09} phase={i * 1.7}>
            <mesh>
              <sphereGeometry args={[0.36, 40, 30]} />
              <M c="#7fb8c9" o={0.6} r={0.45} />
            </mesh>
            <Spikes n={14} r={0.36} c="#3f9db8" len={0.2} />
          </Bob>
        </group>
      ))}
      <InfectingHiv active={stage === 2} />
      <Tag show={stage === 2} p={[-0.9, -2.45, 0]} tone="rose">HIV lây qua: máu · tình dục không an toàn · mẹ sang con</Tag>
    </Damp>

    {/* Nhãn dời hẳn ra ngoài, leader line vào đúng cấu trúc (I1) */}
    <Label id="hiv_env" p={[-2.15, 1.55, 0]} anchor={[-1.25, 1.05, 0.35]} />
    <Label id="hiv_gp" p={stage === 2 ? [2.95, 2.35, 0] : [2.2, 1.65, 0]} anchor={stage === 2 ? [2.75, 1.95, 0.25] : [1.55, 1.25, 0.3]} />
    <Label id="hiv_capsid" p={[2.05, 0.55, 0.3]} anchor={[0.45, 0.55, 0.35]} />
    <Label id="hiv_rna" p={[-2.1, -0.55, 0.4]} anchor={[-0.18, -0.15, 0.45]} />
    <Label id="rt" p={[1.95, -0.75, 0.4]} anchor={[0.35, 0.1, 0.4]} />
    <Label id="integrase" p={[-1.95, 0.75, 0.4]} anchor={[-0.35, 0.45, 0.35]} onlySelected />
    <Label id="protease" p={[1.8, -1.55, 0.4]} anchor={[0.25, -0.5, 0.35]} onlySelected />
    <Label id="flu_env" p={[-2.1, 1.35, 0]} anchor={[-1.3, 0.75, 0.4]} />
    <Label id="flu_h" p={[2.15, 1.45, 0]} anchor={[1.45, 0.95, 0.35]} />
    <Label id="flu_n" p={[2.25, -1.25, 0]} anchor={[1.5, -0.75, 0.35]} />
    <Label id="flu_rna" p={[0, -2.05, 0.5]} anchor={[0.05, -0.55, 0.5]} />
    <Label id="t4" p={[-2.85, 1.35, 0]} anchor={[-2.1, 0.75, 0.4]} />
    <Label id="receptor" p={[0.55, 2.35, 0.3]} anchor={[0.45, 1.55, 0.3]} />
  </group>
);

const def: ModelDef = {
  id: 'm25_hiv_flu',
  titleVi: 'HIV và virus cúm',
  titleEn: 'HIV and influenza viruses',
  source: 'SGK Sinh học 10 KNTT – Bài 25, tr. 145–154',
  parts,
  stages: [
    { titleVi: 'Cấu tạo HIV', titleEn: 'Structure of HIV', descVi: 'Vỏ ngoài cắt nửa để thấy capsid hình nón chứa 2 phân tử RNA, enzyme phiên mã ngược, integrase và protease; ngoài là vỏ phospholipid kép có gai glycoprotein.', descEn: 'The envelope is cut away to show the cone-shaped capsid with two RNA molecules and enzymes; outside is a spiked envelope.' },
    { titleVi: 'Cấu tạo virus cúm', titleEn: 'Structure of the influenza virus', descVi: 'Vật chất di truyền 7–8 đoạn RNA xoắn riêng; vỏ ngoài cắt mở có gai H (liên kết thụ thể) và gai N (giải phóng virus). Ba loại A, B, C; cúm A gây đại dịch.', descEn: '7–8 separate coiled RNA segments; the cut-open envelope carries H and N spikes. Types A, B and C; type A causes pandemics.' },
    { titleVi: 'HIV tấn công tế bào bạch cầu T4', titleEn: 'HIV attacks T4 cells', descVi: 'Gai glycoprotein liên kết đặc hiệu với thụ thể; vỏ ngoài dung hợp màng, đưa lõi capsid vào tế bào hướng về nhân. Ba giai đoạn: sơ nhiễm (cửa sổ), không triệu chứng, AIDS.', descEn: 'Spikes bind specific receptors, the envelope fuses with the membrane and the capsid core enters towards the nucleus.' },
  ],
  Scene,
  camera: [0, 0.3, 7.4],
  autoRotate: false,
};
export default def;
