import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, M, Ball, Rod, Tube, Damp, Bob, Tag, kf, kfV3, clamp01, smootherstep } from '../engine';

type V3 = [number, number, number];
const HIV = [0];
const FLU = [1];
const INF = [2];

/**
 * Bài 25 – HIV và virus cúm (pilot v4, cơ chế minh họa sạch, theme daylight):
 * HIV: vỏ ngoài bán trong cắt mở phía trước, MỘT capsid hình nón KHỐI thật
 * (mặt nón cắt mở + vành cắt dày + hạt capsomere trên mặt nón) chứa 2 RNA
 * xoắn và 3 enzyme phân biệt hình/màu; gai glycoprotein đầu chùy gắn trên vỏ.
 * Cúm: vỏ cắt mở phía trên, 8 đoạn RNA xoắn riêng (7 quanh + 1 giữa),
 * gai H đầu tròn nhiều, gai N đầu chùy ít. HIV bám thụ thể T4 → dung hợp
 * màng → lõi nón vào tế bào hướng về nhân. Nhãn phụ onlySelected.
 */

const parts: ModelDef['parts'] = [
  { id: 'hiv_env', nameVi: 'Vỏ ngoài (HIV)', nameEn: 'Envelope (HIV)', ipa: '/ˈenvələʊp/', color: '#4f8fa3', stages: HIV, descVi: 'Phospholipid kép bên ngoài capsid, có các gai glycoprotein; hình cắt mở để nhìn thấy cấu trúc bên trong.', descEn: 'A phospholipid bilayer outside the capsid, with glycoprotein spikes; shown cut away to reveal the inside.' },
  { id: 'hiv_gp', nameVi: 'Gai glycoprotein (HIV)', nameEn: 'Glycoprotein spikes (HIV)', ipa: '/ˌɡlaɪkəʊˈprəʊtiːn spaɪks/', color: '#2f7f96', stages: [0, 2], descVi: 'Giúp HIV liên kết với thụ thể đặc hiệu trên tế bào bạch cầu của hệ miễn dịch (T4, đại thực bào) để xâm nhập.', descEn: 'They bind specific receptors on white blood cells (T4 cells, macrophages) so HIV can enter.' },
  { id: 'hiv_capsid', nameVi: 'Vỏ capsid hình nón (HIV)', nameEn: 'Cone-shaped capsid (HIV)', ipa: '/ˈkæpsɪd/', color: '#c47a45', stages: HIV, descVi: 'Capsid HIV có hình nón, bên trong chứa 2 phân tử RNA và các enzyme.', descEn: 'The HIV capsid is cone-shaped and holds two RNA molecules and enzymes.' },
  { id: 'hiv_rna', nameVi: '2 phân tử RNA', nameEn: 'Two RNA molecules', ipa: '/tuː ˌɑːr en ˈeɪ ˈmɒlɪkjuːlz/', color: '#c9930a', stages: HIV, descVi: 'HIV có vật chất di truyền là RNA; khi nhân lên tạo rất nhiều biến thể mới.', descEn: 'HIV’s genetic material is RNA; it produces many new variants as it multiplies.' },
  { id: 'rt', nameVi: 'Enzyme phiên mã ngược', nameEn: 'Reverse transcriptase', ipa: '/rɪˈvɜːs trænˈskrɪpteɪz/', color: '#7a6fc4', stages: HIV, descVi: 'Tổng hợp DNA từ mạch khuôn RNA. Một số thuốc ức chế enzyme và protein của HIV.', descEn: 'Makes DNA from an RNA template; some drugs block HIV enzymes.' },
  { id: 'integrase', nameVi: 'Enzyme integrase', nameEn: 'Integrase', ipa: '/ˈɪntɪɡreɪz/', color: '#5da05d', stages: HIV, descVi: 'Giúp tích hợp hệ gene virus vào hệ gene tế bào chủ – vì vậy chưa thể loại bỏ HIV khỏi tế bào.', descEn: 'Inserts the viral genome into the host genome, which is why HIV cannot be removed from cells.' },
  { id: 'protease', nameVi: 'Enzyme phân giải protein', nameEn: 'Protease', ipa: '/ˈprəʊtieɪz/', color: '#c46a96', stages: HIV, descVi: 'Enzyme phân giải protein trong hạt HIV, giúp lắp ráp virus mới.', descEn: 'An enzyme that cuts proteins, helping new viruses assemble.' },
  { id: 'flu_env', nameVi: 'Vỏ ngoài (virus cúm)', nameEn: 'Envelope (influenza)', ipa: '/ˈenvələʊp/', color: '#c47a8c', stages: FLU, descVi: 'Lớp kép phospholipid có các gai glycoprotein H và N; hình cắt mở phía trên để thấy 8 đoạn RNA bên trong.', descEn: 'A phospholipid bilayer with H and N glycoprotein spikes; cut open at the top to show the 8 RNA segments.' },
  { id: 'flu_h', nameVi: 'Gai H', nameEn: 'H spikes (haemagglutinin)', ipa: '/ˌhiːməˈɡluːtɪnɪn/', color: '#c96a45', stages: FLU, descVi: 'Nhận biết và liên kết với thụ thể đặc hiệu trên màng tế bào chủ (niêm mạc đường hô hấp). Có 16 phân nhóm H1–H16.', descEn: 'Recognise and bind host-cell receptors in the airway; 16 subtypes H1–H16.' },
  { id: 'flu_n', nameVi: 'Gai N', nameEn: 'N spikes (neuraminidase)', ipa: '/ˌnjʊərəˈmɪnɪdeɪz/', color: '#b84a6e', stages: FLU, descVi: 'Là enzyme phá huỷ tế bào chủ, giải phóng virus sau khi nhân lên. Có 9 phân nhóm N1–N9 (VD: H1N1, H3N2).', descEn: 'An enzyme that releases new viruses from the host cell; 9 subtypes N1–N9 (e.g. H1N1).' },
  { id: 'flu_rna', nameVi: '8 đoạn RNA', nameEn: '8 RNA segments', ipa: '/ˈseɡmənts/', color: '#c9930a', stages: FLU, descVi: 'Virus cúm có 7–8 đoạn RNA (hình vẽ 8 đoạn), mỗi đoạn xoắn nucleocapsid riêng, mã hoá một hoặc hai protein. Virus cúm chỉ nhân lên theo chu kì sinh tan.', descEn: 'Influenza has 7–8 RNA segments (8 shown), each a separate coiled nucleocapsid coding for one or two proteins.' },
  { id: 't4', nameVi: 'Tế bào bạch cầu T4', nameEn: 'T4 white blood cell', ipa: '/ˌtiː ˈfɔː waɪt blʌd sel/', color: '#4a9ec4', stages: INF, descVi: 'HIV tiếp cận bạch cầu nhờ gai glycoprotein liên kết thụ thể; vỏ ngoài dung hợp với màng sinh chất đưa lõi virus vào tế bào. Số lượng T4 giảm dần → suy giảm miễn dịch.', descEn: 'HIV binds receptors on T4 cells; its envelope fuses with the membrane and the core enters. T4 numbers fall over time.' },
  { id: 'receptor', nameVi: 'Thụ thể đặc hiệu', nameEn: 'Specific receptor', ipa: '/spəˈsɪfɪk rɪˈseptə/', color: '#c44a5e', stages: INF, descVi: 'HIV chỉ xâm nhập được tế bào có thụ thể phù hợp với gai glycoprotein của nó.', descEn: 'HIV can only enter cells with receptors that match its spikes.' },
];

const ease = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };

/** Hướng phân bố đều trên mặt cầu; skipFront bỏ vùng cắt mở hướng camera */
function sphereDirs(n: number, skipFront = 0) {
  const cand: THREE.Vector3[] = [];
  const N = n * 4;
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const rad = Math.sqrt(Math.max(0, 1 - y * y));
    const th = i * 2.399;
    const v = new THREE.Vector3(Math.cos(th) * rad, y, Math.sin(th) * rad);
    if (skipFront > 0 && v.z > skipFront) continue;
    cand.push(v);
  }
  // Lấy mẫu đều khắp mặt cầu (không chỉ chỏm trên)
  return Array.from({ length: Math.min(n, cand.length) }, (_, i) => cand[Math.floor((i * cand.length) / n)]);
}

/** Một gai đầu chùy hướng theo pháp tuyến mặt vỏ: cuống + đầu phình tròn */
const ClubSpike: React.FC<{ dir: THREE.Vector3; r: number; c: string; len?: number; head?: number }> =
  ({ dir, r, c, len = 0.34, head = 0.095 }) => {
    const quat = useMemo(
      () => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()),
      [dir.x, dir.y, dir.z],
    );
    return (
      <group position={[dir.x * r, dir.y * r, dir.z * r]} quaternion={quat}>
        <mesh position={[0, 0.01, 0]} scale={[1, 0.55, 1]}>
          <sphereGeometry args={[0.075, 20, 14]} />
          <M c={c} r={0.82} />
        </mesh>
        <mesh position={[0, len * 0.38, 0]}>
          <cylinderGeometry args={[0.034, 0.05, len * 0.76, 14]} />
          <M c={c} r={0.82} />
        </mesh>
        <mesh position={[0, len * 0.86, 0]} scale={[1, 1.3, 1]}>
          <sphereGeometry args={[head, 26, 20]} />
          <M c={c} r={0.8} />
        </mesh>
        <mesh position={[0, len * 1.12, 0]}>
          <sphereGeometry args={[head * 0.62, 20, 14]} />
          <M c={c} r={0.8} />
        </mesh>
      </group>
    );
  };

const Spikes: React.FC<{ n: number; r: number; c: string; skipFront?: number; len?: number; head?: number }> =
  ({ n, r, c, skipFront = 0, len = 0.34, head }) => {
    const dirs = useMemo(() => sphereDirs(n, skipFront), [n, skipFront]);
    return <>{dirs.map((v, i) => <ClubSpike key={i} dir={v} r={r} c={c} len={len} head={head} />)}</>;
  };

/** Gai cúm: H đầu tròn (nhiều) / N đầu chùy (ít), tránh mặt cắt trên */
const FluSpikes: React.FC<{ kind: 'H' | 'N' }> = ({ kind }) => {
  const dirs = useMemo(
    () => sphereDirs(84).filter((v, i) => v.y < 0.5 && (kind === 'N' ? i % 4 === 0 : i % 4 !== 0)),
    [kind],
  );
  const r = 1.5;
  const c = kind === 'N' ? '#b84a6e' : '#c96a45';
  return (
    <>
      {dirs.map((v, i) =>
        kind === 'N' ? (
          <ClubSpike key={i} dir={v} r={r} c={c} len={0.44} head={0.115} />
        ) : (
          <group key={i}>
            <Ball p={[v.x * r, v.y * r, v.z * r]} r={0.065} c={c} />
            <Rod a={[v.x * r, v.y * r, v.z * r]} b={[v.x * (r + 0.3), v.y * (r + 0.3), v.z * (r + 0.3)]} r={0.04} c={c} />
            <Ball p={[v.x * (r + 0.4), v.y * (r + 0.4), v.z * (r + 0.4)]} r={0.095} c={c} />
          </group>
        ),
      )}
    </>
  );
};

/** Một đoạn RNA cúm: sợi xoắn nucleocapsid riêng, có hạt protein dọc sợi */
const FluRnaSegment: React.FC<{ p: V3; len: number; tilt: number; rotY?: number; rot?: V3 }> = ({ p, len, tilt, rotY = 0, rot }) => {
  const pts = useMemo(() => Array.from({ length: 36 }, (_, i) => {
    const t = i / 35, a = t * Math.PI * 6.5;
    return [Math.cos(a) * 0.075, -len / 2 + t * len, Math.sin(a) * 0.075] as V3;
  }), [len]);
  return (
    <group position={p} rotation={rot ?? [tilt, rotY, tilt * 0.7]}>
      <Tube pts={pts} r={0.07} c="#d9a51f" seg={120} />
      {pts.filter((_, i) => i % 3 === 0).map((q, i) => <Ball key={i} p={q} r={0.082} c={i % 2 ? '#c9930a' : '#e0aa12'} seg={16} />)}
    </group>
  );
};

/**
 * Lõi HIV: capsid nón KHỐI — mặt nón cắt mở phía trước (thấy lòng nón),
 * vành cắt dày, hạt capsomere phủ mặt nón phía sau, đáy rộng có nắp bán trong.
 * Bên trong: 2 RNA xoắn vàng + RT tím / integrase xanh / protease hồng.
 */
const CAP_R = 0.82, CAP_H = 2.12, CUT = 0.98; // nửa góc mở phía trước (rad)
const HivCore: React.FC<{ s?: number }> = ({ s = 1 }) => {
  const bumps = useMemo(() => {
    const out: V3[] = [];
    for (let ring = 0; ring < 9; ring++) {
      const y = -0.72 + ring * 0.19;
      const rr = (CAP_R * (y + CAP_H / 2)) / CAP_H;
      const n = Math.max(4, Math.round(rr * 22));
      for (let i = 0; i < n; i++) {
        const th = CUT + 0.18 + ((Math.PI * 2 - CUT * 2 - 0.36) * (i + (ring % 2) * 0.5)) / n;
        out.push([Math.sin(th) * (rr + 0.015), y, Math.cos(th) * (rr + 0.015)]);
      }
    }
    return out;
  }, []);
  const edge = (sg: number): V3 => [sg * Math.sin(CUT) * CAP_R, CAP_H / 2, Math.cos(CUT) * CAP_R];
  return (
    <group scale={s} rotation={[0.52, -0.28, 0.48]}>
      {/* Mặt nón khối (đỉnh xuống dưới), cắt mở phía trước */}
      <mesh scale={[1, -1, 1]}>
        <coneGeometry args={[CAP_R, CAP_H, 64, 1, true, CUT, Math.PI * 2 - CUT * 2]} />
        <M c="#b06a38" o={0.97} r={0.84} side={THREE.DoubleSide} />
      </mesh>
      <mesh scale={[0.93, -0.97, 0.93]}>
        <coneGeometry args={[CAP_R, CAP_H, 56, 1, true, CUT, Math.PI * 2 - CUT * 2]} />
        <M c="#7d4822" o={0.38} r={0.88} side={THREE.DoubleSide} />
      </mesh>
      {/* Hạt capsomere trên mặt nón */}
      {bumps.map((p, i) => <Ball key={i} p={p} r={0.062} c={i % 3 ? '#a05e30' : '#c47a45'} seg={14} />)}
      {/* Vành cắt dày hai bên + vành đáy rộng + chóp nón */}
      <Rod a={[0, -CAP_H / 2, 0]} b={edge(1)} r={0.042} c="#9c5a2e" />
      <Rod a={[0, -CAP_H / 2, 0]} b={edge(-1)} r={0.042} c="#9c5a2e" />
      <mesh position={[0, CAP_H / 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[CAP_R, 0.05, 16, 64]} />
        <M c="#9c5a2e" r={0.55} />
      </mesh>
      <mesh position={[0, CAP_H / 2 - 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[CAP_R, 48]} />
        <M c="#d18a52" o={0.3} side={THREE.DoubleSide} />
      </mesh>
      <Ball p={[0, -CAP_H / 2, 0]} r={0.075} c="#9c5a2e" />
      {/* 2 RNA xoắn trong lòng nón */}
      <Part id="hiv_rna">
        {[-0.17, 0.17].map((x, k) => (
          <group key={k}>
            <Tube
              pts={Array.from({ length: 32 }, (_, i) => {
                const t = i / 31, a = t * Math.PI * 5.5 + k * 2.4;
                const rr = 0.045 + t * 0.085;
                return [x + Math.cos(a) * rr, -0.62 + t * 1.36, 0.27 + Math.sin(a) * rr] as V3;
              })}
              r={0.072} c={k ? '#b8840e' : '#d9a51f'} seg={110}
            />
            {Array.from({ length: 8 }, (_, i) => {
              const t = i / 7, a = t * Math.PI * 5.5 + k * 2.4;
              const rr = 0.045 + t * 0.085;
              return <Ball key={i} p={[x + Math.cos(a) * rr, -0.62 + t * 1.36, 0.27 + Math.sin(a) * rr]} r={0.08} c={k ? '#b8840e' : '#d9a51f'} seg={16} />;
            })}
          </group>
        ))}
      </Part>
      {/* Enzyme phân biệt hình: RT cụm 3 thuỳ tím, integrase cặp xanh, protease cặp hồng */}
      <Part id="rt">
        <Ball p={[0.3, 0.52, 0.24]} r={0.165} c="#7a6fc4" />
        <Ball p={[0.44, 0.36, 0.14]} r={0.135} c="#8d81d4" />
        <Ball p={[0.18, 0.34, 0.32]} r={0.125} c="#6558b8" />
      </Part>
      <Part id="integrase">
        <Ball p={[-0.34, 0.55, 0.22]} r={0.135} c="#5da05d" />
        <Ball p={[-0.46, 0.38, 0.12]} r={0.1} c="#4c8a4c" />
      </Part>
      <Part id="protease">
        <Ball p={[0.16, -0.38, 0.24]} r={0.125} c="#c46a96" />
        <Ball p={[0.3, -0.26, 0.14]} r={0.09} c="#b05884" />
      </Part>
    </group>
  );
};

/**
 * HIV tấn công T4 theo timeline t (không vòng lặp clock): t1→1.45 trượt tới
 * bám thụ thể, t1.45→1.75 vỏ dung hợp dẹt vào màng, t1.75→2 lõi nón vào
 * trong hướng về nhân. Tại mốc t2 lõi đã ở trong tế bào.
 */
const InfectingHiv: React.FC<{ t: number }> = ({ t }) => {
  const u = clamp01(t - 1);
  const bind = smootherstep(clamp01(u / 0.45));
  const fuse = smootherstep(clamp01((u - 0.45) / 0.3));
  const enter = smootherstep(clamp01((u - 0.72) / 0.28));
  const pos: V3 = [2.95 + (0.55 - 2.95) * bind, 1.75 + (1.0 - 1.75) * bind, 0.3];
  const phase = u < 0.45 ? 0 : u < 0.75 ? 1 : 2;
  return (
    <>
      <Tag show={t > 1.12} p={[1.9, -2.25, 0.3]} tone="rose">
        {['1 · Bám thụ thể', '2 · Dung hợp màng', '3 · Lõi nón vào tế bào'][phase]}
      </Tag>
      <Damp exact to={pos} s={kf(t, [0, 0, 1])}>
        <group scale={[1 + fuse * 0.15, 1 - fuse * 0.22, 1 + fuse * 0.15]}>
          <mesh>
            <sphereGeometry args={[0.46, 48, 34]} />
            <M c="#3d7d94" o={0.72} r={0.8} />
          </mesh>
        </group>
        {fuse > 0.05 && (
          <mesh position={[-0.28, -0.3, 0]} scale={[1.25, 0.5, 1.25]} raycast={() => null}>
            <sphereGeometry args={[0.42, 36, 24]} />
            <M c="#6fa8ba" o={0.35 * fuse + 0.1} r={0.85} />
          </mesh>
        )}
        <group scale={1 - fuse * 0.45}>
          <Part id="hiv_gp"><Spikes n={18} r={0.46} c="#2f7f96" len={0.26} head={0.075} /></Part>
        </group>
        <group position={[-1.3 * enter, -0.2 * fuse - 0.8 * enter, 0]} rotation={[0, 0, 0.85 * enter]}>
          <HivCore s={0.44} />
        </group>
      </Damp>
    </>
  );
};

const Scene: ModelDef['Scene'] = ({ t }) => {
  const wHiv = kf(t, [1, 0, 0]);
  const wFlu = kf(t, [0, 1, 0]);
  const wT4 = kf(t, [0, 0, 1]);
  return (
  <group>
    {/* HIV cấu tạo: vỏ bán trong cắt mở, capsid nón khối lộ rõ */}
    <Damp exact s={wHiv * 1.1} to={[-2.6 * (1 - wHiv), 0.7 * (1 - wHiv), 0]}>
      <Part id="hiv_env">
        <mesh rotation={[0, -0.5, 0]}>
          <sphereGeometry args={[1.55, 64, 44, 0.8, Math.PI * 2 - 1.6]} />
          <M c="#3d7d94" o={0.36} r={0.82} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[0, -0.5, 0]}>
          <sphereGeometry args={[1.4, 56, 40, 0.8, Math.PI * 2 - 1.6]} />
          <M c="#a05e30" o={0.22} r={0.86} side={THREE.DoubleSide} />
        </mesh>
        {/* vành cắt dày hai mép: thấy lớp vỏ + matrix */}
        {[0.8, 0.8 + Math.PI * 2 - 1.6].map((phi, k) => (
          <Tube key={`rim${k}`}
            pts={Array.from({ length: 25 }, (_, i) => {
              const th = 0.12 + (i / 24) * (Math.PI - 0.24);
              return [Math.sin(th) * Math.sin(phi - 0.5) * 1.55, Math.cos(th) * 1.55,
                      Math.sin(th) * Math.cos(phi - 0.5) * 1.55] as V3;
            })}
            r={0.045} c="#2f6b80" seg={72} />
        ))}
        {/* Hạt phospholipid dọc vành cắt */}
        {[0.8, 0.8 + Math.PI * 2 - 1.6].map((phi, k) =>
          Array.from({ length: 13 }, (_, i) => {
            const th = 0.25 + (i / 12) * (Math.PI - 0.5);
            const p: V3 = [
              Math.sin(th) * Math.sin(phi - 0.5) * 1.55,
              Math.cos(th) * 1.55,
              Math.sin(th) * Math.cos(phi - 0.5) * 1.55,
            ];
            return <Ball key={`${k}-${i}`} p={p} r={0.055} c="#6fa8ba" seg={14} />;
          }),
        )}
      </Part>
      <Part id="hiv_gp">
        <Spikes n={32} r={1.55} c="#276b80" skipFront={0.22} len={0.38} head={0.105} />
      </Part>
      {sphereDirs(70, 0.3).map((v, i) => (
        <Ball key={`hb${i}`} p={[v.x * 1.55, v.y * 1.55, v.z * 1.55]} r={0.04} c="#5d94a8" o={0.85} seg={12} />
      ))}
      <Part id="hiv_capsid">
        <HivCore />
      </Part>
    </Damp>

    {/* Virus cúm: vỏ bán trong cắt mở phía trên, 8 đoạn RNA xoắn riêng */}
    <Damp exact s={wFlu * 1.1} to={[2.6 * (1 - wFlu), 0.7 * (1 - wFlu), 0]}>
     <group rotation={[0.38, 0, 0]}>
      <Part id="flu_env">
        <mesh>
          <sphereGeometry args={[1.5, 64, 44, 0, Math.PI * 2, 0.92, Math.PI - 0.92]} />
          <M c="#b06a7e" o={0.26} r={0.84} side={THREE.DoubleSide} />
        </mesh>
        <mesh>
          <sphereGeometry args={[1.36, 56, 40, 0, Math.PI * 2, 0.92, Math.PI - 0.92]} />
          <M c="#9c5a6e" o={0.18} r={0.86} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 1.5 * Math.cos(0.92), 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.5 * Math.sin(0.92), 0.05, 16, 72]} />
          <M c="#b06a7e" o={0.92} r={0.5} />
        </mesh>
        {Array.from({ length: 28 }, (_, i) => {
          const a = (i / 28) * Math.PI * 2;
          return (
            <Ball key={i} p={[Math.cos(a) * 1.5 * Math.sin(0.92), 1.5 * Math.cos(0.92), Math.sin(a) * 1.5 * Math.sin(0.92)]} r={0.055} c="#d194a6" seg={14} />
          );
        })}
      </Part>
      {sphereDirs(70).filter(v => v.y < 0.5).map((v, i) => (
        <Ball key={`fb${i}`} p={[v.x * 1.5, v.y * 1.5, v.z * 1.5]} r={0.04} c="#c48a9c" o={0.85} seg={12} />
      ))}
      <Part id="flu_h"><FluSpikes kind="H" /></Part>
      <Part id="flu_n"><FluSpikes kind="N" /></Part>
      <Part id="flu_rna">
        {/* 7 đoạn quanh + 1 đoạn giữa */}
        {Array.from({ length: 7 }, (_, i) => {
          const a = (i / 7) * Math.PI * 2 + 0.4;
          return (
            <FluRnaSegment
              key={i}
              p={[Math.cos(a) * 0.78, 0.18 + (i % 3) * 0.1, Math.sin(a) * 0.78]}
              len={1.34 - (i % 4) * 0.16}
              tilt={0}
              rot={[Math.sin(a) * 0.42, a, -Math.cos(a) * 0.42]}
            />
          );
        })}
        <FluRnaSegment p={[0, 0.36, 0.1]} len={1.42} tilt={0.12} />
      </Part>
     </group>
    </Damp>

    {/* HIV tấn công T4 */}
    <Damp exact s={wT4} to={[-1.4 * (1 - wT4), -0.5 * (1 - wT4), 0]}>
      <group position={[-0.95, -0.3, 0]}>
        <Part id="t4">
          <mesh>
            <sphereGeometry args={[1.7, 64, 46]} />
            <M c="#3d84a8" o={0.3} r={0.84} />
          </mesh>
          <mesh position={[-0.2, -0.15, 0]}>
            <sphereGeometry args={[0.74, 48, 36]} />
            <M c="#453a8c" o={0.97} r={0.86} />
          </mesh>
          <mesh position={[-0.2, -0.15, 0]} raycast={() => null}>
            <sphereGeometry args={[0.8, 48, 36]} />
            <M c="#6d5aa8" o={0.18} r={0.88} />
          </mesh>
          <Tube
            pts={Array.from({ length: 64 }, (_, i) => {
              const t = (i / 63) * Math.PI * 2;
              return [-0.2 + Math.sin(t * 3) * 0.44, -0.15 + Math.sin(t * 5) * 0.38, Math.cos(t * 4) * 0.38] as V3;
            })}
            r={0.045} c="#8d81d4" closed seg={240}
          />
          {sphereDirs(38, 0.55).map((v, i) => (
            <Rod key={i} a={[v.x * 1.68, v.y * 1.68, v.z * 1.68]} b={[v.x * 1.86, v.y * 1.86, v.z * 1.86]} r={0.03} c="#5d94a8" />
          ))}
          {sphereDirs(80, 0.55).map((v, i) => (
            <Ball key={`t4g${i}`} p={[v.x * 1.7, v.y * 1.7, v.z * 1.7]} r={0.035} c="#5d94a8" o={0.7} seg={10} />
          ))}
        </Part>
        <Part id="receptor">
          {[0.5, 0.82, 1.14].map((a, i) => {
            const base: V3 = [Math.cos(a) * 1.7, Math.sin(a) * 1.7, 0.3];
            const tip: V3 = [Math.cos(a) * 2.08, Math.sin(a) * 2.08, 0.3];
            const perp: V3 = [-Math.sin(a), Math.cos(a), 0];
            return (
              <group key={i}>
                <Rod a={base} b={tip} r={0.05} c="#b03a4e" />
                {[0.3, 0.55, 0.8].map((u, k) => (
                  <Ball key={k} p={[base[0] + (tip[0] - base[0]) * u, base[1] + (tip[1] - base[1]) * u, 0.3]}
                    r={0.075} c="#c44a5e" />
                ))}
                <Rod a={tip} b={[tip[0] + perp[0] * 0.14 + Math.cos(a) * 0.12, tip[1] + perp[1] * 0.14 + Math.sin(a) * 0.12, 0.3]} r={0.042} c="#c44a5e" />
                <Rod a={tip} b={[tip[0] - perp[0] * 0.14 + Math.cos(a) * 0.12, tip[1] - perp[1] * 0.14 + Math.sin(a) * 0.12, 0.3]} r={0.042} c="#c44a5e" />
                <Ball p={[tip[0] + perp[0] * 0.16 + Math.cos(a) * 0.14, tip[1] + perp[1] * 0.16 + Math.sin(a) * 0.14, 0.3]} r={0.07} c="#d4657a" />
                <Ball p={[tip[0] - perp[0] * 0.16 + Math.cos(a) * 0.14, tip[1] - perp[1] * 0.16 + Math.sin(a) * 0.14, 0.3]} r={0.07} c="#d4657a" />
              </group>
            );
          })}
        </Part>
      </group>
      {([[2.75, -0.75, -0.4], [2.25, -1.75, 0.35]] as V3[]).map((p, i) => (
        <group key={i} position={p}>
          <Bob amp={0.09} phase={i * 1.7}>
            <mesh>
              <sphereGeometry args={[0.37, 44, 32]} />
              <M c="#3d7d94" o={0.88} r={0.84} />
            </mesh>
            <Spikes n={16} r={0.37} c="#276b80" len={0.24} head={0.075} />
          </Bob>
        </group>
      ))}
      <InfectingHiv t={t} />
      <Tag show={t > 1.82} p={[-0.95, -2.5, 0]} tone="rose">Lây qua máu · tình dục · mẹ sang con</Tag>
    </Damp>

    {/* Nhãn chính thoáng; enzyme phụ onlySelected */}
    <Label id="hiv_env" p={kfV3(t, [[-2.25, 1.6, 0], [-2.9, 1.7, 0]])} anchor={kfV3(t, [[-1.3, 1.1, 0.35], [-2.2, 1.3, 0.35]])} />
    <Label id="hiv_gp" p={kfV3(t, [[2.05, 1.9, 0], [2.3, 1.7, 0], [2.7, 2.45, 0]])} anchor={kfV3(t, [[1.55, 1.35, 0.3], [2.6, 1.9, 0.3], [0.95, 1.5, 0.3]])} />
    <Label id="hiv_capsid" p={kfV3(t, [[2.1, 0.35, 0.3], [0.9, 0.9, 0.3]])} anchor={kfV3(t, [[0.55, 0.72, 0.35], [-0.4, 0.8, 0.35]])} />
    <Label id="hiv_rna" p={kfV3(t, [[-2.2, -0.6, 0.4], [-2.7, 0.2, 0.4]])} anchor={kfV3(t, [[-0.05, -0.05, 0.45], [-1.4, 0.4, 0.45]])} />
    <Label id="rt" p={kfV3(t, [[1.95, -1.05, 0.4], [0.6, 0.1, 0.4]])} anchor={kfV3(t, [[0.35, 0.3, 0.4], [-0.7, 0.5, 0.4]])} />
    <Label id="integrase" p={[-2.05, 0.8, 0.4]} anchor={[-0.4, 0.5, 0.35]} onlySelected />
    <Label id="protease" p={[1.9, -1.65, 0.4]} anchor={[0.25, -0.55, 0.35]} onlySelected />
    <Label id="flu_env" p={kfV3(t, [[-1.2, 1.3, 0], [-2.2, 1.4, 0], [-0.6, 1.5, 0]])} anchor={kfV3(t, [[-0.4, 0.7, 0.4], [-1.35, 0.8, 0.4], [0.6, 1.0, 0.4]])} />
    <Label id="flu_h" p={kfV3(t, [[1.6, 1.4, 0], [2.25, 1.5, 0], [2.9, 1.7, 0]])} anchor={kfV3(t, [[0.9, 0.9, 0.35], [1.5, 1.0, 0.35], [2.2, 1.2, 0.35]])} />
    <Label id="flu_n" p={kfV3(t, [[1.7, -0.7, 0], [2.35, -1.3, 0], [3.0, -0.6, 0]])} anchor={kfV3(t, [[1.0, -0.4, 0.35], [1.55, -0.8, 0.35], [2.3, -0.3, 0.35]])} />
    <Label id="flu_rna" p={kfV3(t, [[0.8, -1.2, 0.5], [0, -2.2, 0.5], [1.6, -1.0, 0.5]])} anchor={kfV3(t, [[0.7, -0.3, 0.5], [0.1, -0.35, 0.65], [1.5, -0.2, 0.5]])} />
    <Label id="t4" p={kfV3(t, [[-2.95, 1.4, 0], [-2.95, 1.4, 0], [-2.95, 1.4, 0]])} anchor={kfV3(t, [[-2.15, 0.8, 0.4], [-2.15, 0.8, 0.4], [-2.15, 0.8, 0.4]])} />
    <Label id="receptor" p={kfV3(t, [[-0.4, 1.9, 0.3], [-0.4, 1.9, 0.3], [0.55, 2.45, 0.3]])} anchor={kfV3(t, [[-0.5, 1.2, 0.3], [-0.5, 1.2, 0.3], [0.45, 1.6, 0.3]])} />
  </group>
  );
};

const def: ModelDef = {
  id: 'm25_hiv_flu',
  titleVi: 'HIV và virus cúm',
  titleEn: 'HIV and influenza viruses',
  source: 'SGK Sinh học 10 KNTT – Bài 25, tr. 145–154',
  parts,
  stages: [
    { titleVi: 'Cấu tạo HIV', titleEn: 'Structure of HIV', descVi: 'Vỏ ngoài cắt mở để thấy capsid hình nón chứa 2 phân tử RNA, enzyme phiên mã ngược, integrase và protease; ngoài là vỏ phospholipid kép có gai glycoprotein.', descEn: 'The envelope is cut away to show the cone-shaped capsid with two RNA molecules and enzymes; outside is a spiked envelope.' },
    { titleVi: 'Cấu tạo virus cúm', titleEn: 'Structure of the influenza virus', descVi: 'Vật chất di truyền 7–8 đoạn RNA xoắn riêng; vỏ ngoài cắt mở có gai H (liên kết thụ thể) và gai N (giải phóng virus). Ba loại A, B, C; cúm A gây đại dịch.', descEn: '7–8 separate coiled RNA segments; the cut-open envelope carries H and N spikes. Types A, B and C; type A causes pandemics.' },
    { titleVi: 'HIV tấn công tế bào bạch cầu T4', titleEn: 'HIV attacks T4 cells', descVi: 'Gai glycoprotein liên kết đặc hiệu với thụ thể; vỏ ngoài dung hợp màng, đưa lõi capsid vào tế bào hướng về nhân. Ba giai đoạn: sơ nhiễm (cửa sổ), không triệu chứng, AIDS.', descEn: 'Spikes bind specific receptors, the envelope fuses with the membrane and the capsid core enters towards the nucleus.' },
  ],
  Scene,
  camera: [0, 0.3, 7.6],
  timeline: true,
  sceneCuts: [0, 1], // chuyển cảnh sạch, không morph: HIV ↔ virus cúm ↔ HIV tấn công T4 là các cảnh khác nhau
  autoRotate: false,
  theme: 'daylight',
};
export default def;
