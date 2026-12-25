import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, Damp, Tag, kf, clamp01, smootherstep } from '../engine';
import { AdenoReal, FluReal, PhageLite, PhageT4, TmvReal, mat4 } from '../kits/vi-rut';
import { EcoliWall, HostRod, InjectedDna, ProphageRing, ViralCoil } from '../kits/vi-rut-nhiem';
import { CurveArrow } from '../kits/sinh-thai';
import { rng } from '../kits/canh-that';

type V3 = [number, number, number];
const SHAPES = [0];
const CYCLE = [1, 2, 3, 4, 5, 6];

const parts: ModelDef['parts'] = [
  { id: 'capsid', nameVi: 'Vỏ capsid', nameEn: 'Capsid', ipa: '/ˈkæpsɪd/', color: '#3d7fa8', stages: SHAPES, descVi: 'Vỏ protein bao bọc lõi nucleic acid – thành phần có ở mọi virus. Ba kiểu cấu trúc: xoắn (khảm thuốc lá; virus cúm có nucleocapsid xoắn trong vỏ ngoài), khối (Adenovirus), hỗn hợp (thể thực khuẩn).', descEn: 'The protein coat around the nucleic acid core, found in all viruses. Three structural types: helical (tobacco mosaic virus; influenza virus, whose helical nucleocapsid sits inside an envelope), polyhedral (adenovirus) and complex (bacteriophages).' },
  { id: 'genome', nameVi: 'Lõi nucleic acid', nameEn: 'Nucleic acid core', ipa: '/njuːˌkliːɪk ˈæsɪd kɔː/', color: '#e05252', stages: SHAPES, descVi: 'Thành phần có ở mọi virus. Vật chất di truyền là DNA hoặc RNA, mạch đơn hoặc mạch kép; hệ gene từ 3 đến khoảng 2 000 gene. Virus cúm có 8 đoạn RNA riêng, mỗi đoạn cuộn xoắn trong nucleocapsid.', descEn: 'DNA or RNA, single- or double-stranded; from 3 to about 2,000 genes. Influenza virus has 8 separate RNA segments, each coiled in its nucleocapsid.' },
  { id: 'envelope', nameVi: 'Vỏ ngoài', nameEn: 'Envelope', ipa: '/ˈenvələʊp/', color: '#c98bb8', stages: SHAPES, descVi: 'Ở một số virus động vật: lớp màng kép phospholipid bên ngoài capsid.', descEn: 'In some animal viruses, a phospholipid membrane outside the capsid.' },
  { id: 'spikes', nameVi: 'Gai glycoprotein', nameEn: 'Glycoprotein spikes', ipa: '/ˌɡlaɪkəʊˈprəʊtiːn spaɪks/', color: '#6a9fd0', stages: SHAPES, descVi: 'Trên vỏ ngoài, giúp virus tiếp cận và bám vào thụ thể của tế bào chủ.', descEn: 'On the envelope; they help the virus reach and bind host-cell receptors.' },
  { id: 'fibre', nameVi: 'Sợi gai (Adenovirus)', nameEn: 'Fibre spikes', ipa: '/ˈfaɪbə spaɪks/', color: '#e87a3c', stages: SHAPES, descVi: 'Các sợi gai nhô ra từ capsid đa diện của Adenovirus, giúp virus bám vào thụ thể của tế bào chủ.', descEn: 'Spikes projecting from the adenovirus capsid that help it attach to host-cell receptors.' },
  { id: 'tail', nameVi: 'Đuôi và sợi đuôi (thể thực khuẩn)', nameEn: 'Tail and tail fibres', ipa: '/teɪl ənd teɪl ˈfaɪbəz/', color: '#2e7f96', stages: SHAPES, descVi: 'Bộ phận chuyên biệt của thể thực khuẩn: sợi đuôi bám thành tế bào vi khuẩn, bao đuôi co lại đẩy ống lõi xuyên thành để bơm DNA vào trong.', descEn: 'Special parts of a bacteriophage: tail fibres grip the bacterial wall, the sheath contracts and drives the core tube through the wall to inject DNA.' },
  { id: 'bacterium', nameVi: 'Tế bào vi khuẩn (vật chủ)', nameEn: 'Host bacterium', ipa: '/həʊst bækˈtɪəriəm/', color: '#4da33c', stages: CYCLE, descVi: 'Virus chỉ nhân lên được trong tế bào sống; mỗi virus chỉ lây nhiễm một số loài nhất định (phổ vật chủ).', descEn: 'Viruses multiply only inside living cells; each virus infects certain hosts (host range).' },
  { id: 'phage', nameVi: 'Thể thực khuẩn', nameEn: 'Bacteriophage', ipa: '/bækˈtɪəriəfeɪdʒ/', color: '#3d7fa8', stages: [0, 1, 2, 3, 4, 5], descVi: 'Virus kí sinh ở vi khuẩn. Khi xâm nhập: sợi đuôi bám thành, tấm đế áp sát, bao đuôi co, ống lõi xuyên thành, DNA được bơm vào, vỏ rỗng ở lại bên ngoài.', descEn: 'A virus that infects bacteria. On entry its tail fibres grip the wall, the baseplate presses down, the sheath contracts, the core tube pierces the wall and DNA is injected, leaving an empty shell outside.' },
  { id: 'viral_dna', nameVi: 'DNA của virus', nameEn: 'Viral DNA', ipa: '/ˈvaɪrəl ˌdiː en ˈeɪ/', color: '#e05252', stages: [2, 3, 4], descVi: 'Được bơm qua ống đuôi vào tế bào, thu hút enzyme của tế bào phiên mã, dịch mã và nhân bản vật chất di truyền của virus.', descEn: 'Injected through the tail tube into the cell, it uses host enzymes to make viral proteins and copies of itself.' },
  { id: 'parts', nameVi: 'Bộ phận virus mới', nameEn: 'New viral parts', ipa: '/njuː ˈvaɪrəl pɑːts/', color: '#5b96bc', stages: [3], descVi: 'Giai đoạn tổng hợp: tổng hợp protein vỏ và nhân bản nucleic acid.', descEn: 'Synthesis: coat proteins and nucleic acid copies are made.' },
  { id: 'virions', nameVi: 'Virus mới', nameEn: 'New virions', ipa: '/njuː ˈvaɪriɒnz/', color: '#2e8fc4', stages: [4, 5], descVi: 'Lắp lõi nucleic acid vào vỏ protein tạo hạt virus hoàn chỉnh, rồi giải phóng ra ngoài (phá vỡ tế bào).', descEn: 'Nucleic acid is packed into coats to form complete virions, which are then released.' },
  { id: 'prophage', nameVi: 'DNA virus tích hợp (tiềm tan)', nameEn: 'Integrated viral DNA (lysogeny)', ipa: '/ˈɪntɪɡreɪtɪd ˈvaɪrəl ˌdiː en ˈeɪ laɪˈsɒdʒəni/', color: '#e58ab8', stages: [6], descVi: 'Chu kì tiềm tan: DNA virus tích hợp vào hệ gene vi khuẩn, nhân lên cùng sự phân chia tế bào; khi gặp stress, tách ra và chuyển sang sinh tan.', descEn: 'In the lysogenic cycle viral DNA joins the bacterial genome and is copied with it; stress can switch it to the lytic cycle.' },
];

/** Các virus vẽ cùng nguyên tắc: đơn vị vỏ thật lặp lại; phage giữ nguyên hình từ lúc bám, co bao đuôi tới lúc bơm DNA. */
const KP = 0.00135, FEET = Array.from({ length: 6 }, (_, i) => [Math.cos((i / 6) * 6.283185) * 980, Math.sin((i / 6) * 6.283185) * 980] as [number, number]);
const INJ: V3[] = [[0, -300, 20], [0, -390, 25], [0, -480, 40], [40, -600, 120], [260, -740, 260], [540, -880, 330], [420, -1080, 380], [0, -1120, 420], [-420, -1000, 400], [-560, -800, 340], [-240, -720, 330], [140, -840, 430], [460, -1020, 460], [240, -1260, 440], [-220, -1280, 420], [-600, -1120, 380], [-760, -900, 330]];
const on = (id: string, n: React.ReactNode) => <Part id={id}>{n}</Part>;
const ss = (a: number, b: number, x: number) => smootherstep(clamp01((x - a) / (b - a)));

/* ---- tế bào vật chủ ở giai đoạn 3–5 ---- */
const KC = 0.000158, CELL = 2.36; // phage và tế bào cùng tỉ lệ thật (tế bào dài khoảng 2 µm)
const spots = (n: number, seed: number) => { const q = rng(seed), o: [number, number, number][] = []; let g = 0; while (o.length < n && g++ < 6000) { const x = (q() * 2 - 1) * 1.22, y = (q() * 2 - 1) * 0.34; if (o.some(p => Math.hypot(p[0] - x, (p[1] - y) * 1.15) < 0.31)) continue; o.push([x, y, q() * 6.28]); } return o; };
const LytCell: React.FC<{ t: number }> = ({ t }) => {
  const burst = ss(4.05, 4.75, t), d = useMemo(() => { const P = spots(15, 5), q = rng(8), H = P.map(([x, y]) => [x + (q() - 0.5) * 0.12, y + (q() - 0.5) * 0.08, q() * 6.28]), T = P.map(([x, y]) => [Math.max(-1.2, Math.min(1.2, x + (q() - 0.5) * 0.5)), Math.max(-0.36, Math.min(0.36, y + (q() - 0.5) * 0.34)), q() * 6.28]); return { P, H, T }; }, []);
  const make = ss(2.05, 2.85, t), asm = ss(3.05, 3.85, t), away = ss(4.3, 5, t);
  // vị trí hạt virus khi thoát ra qua chỗ vỡ
  const out = useMemo(() => { const n = [0, 0, 0]; return d.P.map((_, i) => { if (i % 5 === 4) return null; const k = (n[0] + n[1] + n[2]) % 3, h = [[0.72, 1], [-0.95, -1], [-0.35, 1]][k], j = n[k]++, q = rng(i + 40), col = [0, 1, -1, 2, -2, 0.5, -0.5, 1.5][j % 8], up = j > 4 ? 0.36 : 0.12 + 0.1 * (j % 2), an = col * 0.42 + (q() - 0.5) * 0.4; return [h[0] + col * 0.3, h[1] * (0.68 + up), h[1] < 0 ? Math.PI - an : -an] as [number, number, number]; }); }, [d]);
  const m = useMemo(() => {
    const L = (a: number, b: number, k: number) => a + (b - a) * k, phage: THREE.Matrix4[] = [], head: THREE.Matrix4[] = [], tail: THREE.Matrix4[] = [];
    d.P.forEach(([x, y, r], i) => {
      const e = ss(i * 0.02, 0.55 + i * 0.02, asm), f = ss(i * 0.018, 0.6 + i * 0.018, make), h = d.H[i], g = d.T[i], ca = Math.cos(r), sa = Math.sin(r);
      if (e < 0.999) { const up = 1700 * KC; if (f > 0.02) { head.push(mat4([L(h[0], x - sa * (up - 1000 * KC), e), L(h[1], y + ca * (up - 1000 * KC), e), 0.02 + (i % 3) * 0.05], [0, i, L(h[2], r, e)], KC * f)); tail.push(mat4([L(g[0], x + sa * 1000 * KC, e), L(g[1], y - ca * 1000 * KC, e), 0.04], [0, 0, L(g[2], r, e)], KC * f)); } }
      else { const o = out[i], k = o ? away : 0, X = o ? L(x, o[0], k) : x, Y = o ? L(y, o[1], k) : y, R = o ? L(r, o[2], k) : r; phage.push(mat4([X + Math.sin(R) * 1000 * KC, Y - Math.cos(R) * 1000 * KC, 0.02 + (i % 3) * 0.05 + (o ? 0.1 * k : 0)], [0, i * 1.1, R], KC)); }
    });
    return { phage, head, tail };
  }, [d, Math.round(make * 60), Math.round(asm * 90), Math.round(away * 90)]);
  const coil = make * (1 - ss(0.25, 0.8, asm));
  return (
    <group position={[0, 0.05 - 0.15 * burst, 0]}>
      <Part id="bacterium"><HostRod s={CELL} burst={burst} dna={1 - ss(2.0, 2.6, t)} /><mesh visible={false} position={[0, 0, -0.4]}><boxGeometry args={[7.2, 2.8, 0.9]} /><meshBasicMaterial /></mesh></Part>
      <group scale={CELL}>
        <Part id="viral_dna">{make * (1 - ss(4.0, 4.3, t)) > 0.02 && [[-0.85, 0.14, 2], [-0.25, -0.16, 3], [0.4, 0.15, 4], [0.95, -0.08, 5]].map(([x, y, k]) => <ViralCoil key={k} p={[x, y, 0.0]} s={1.15 * (k === 3 ? Math.max(coil, make * (1 - ss(4.0, 4.3, t))) : coil)} seed={k} />)}</Part>
        <Part id="parts">{m.head.length > 0 && <><PhageLite kind="head" at={m.head} /><PhageLite kind="tail" at={m.tail} /></>}</Part>
        <Part id="virions">{m.phage.length > 0 && <PhageLite at={m.phage} />}{asm > 0.9 && <mesh visible={false} position={[0, 0, 0.12]}><boxGeometry args={[2.6, 0.7, 0.1]} /><meshBasicMaterial /></mesh>}{away > 0.6 && out.map((o, i) => o && <mesh key={i} visible={false} position={[o[0], o[1], 0.15]}><sphereGeometry args={[0.16, 8, 6]} /><meshBasicMaterial /></mesh>)}</Part>
        <Part id="phage"><group scale={1 - ss(4.1, 4.4, t)} position={[0, 0.63 * ss(4.1, 4.4, t), 0]}><PhageLite kind="phage" at={GHOST} /><mesh visible={false} position={[0.02, 0.8, 0]}><boxGeometry args={[0.3, 0.42, 0.2]} /><meshBasicMaterial /></mesh></group></Part>
      </group>
    </group>
  );
};
const GHOST = [mat4([0, 0.632, -0.05], [0, 0.3, 0], KC)];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (a: number, b = a) => kf(t, [0, 1, 2, 3, 4, 5, 6].map(k => (k >= a && k <= b ? 1 : 0)));
  const land = ss(0.15, 0.95, t), press = ss(1.02, 1.25, t), con = ss(1.2, 1.6, t), inj = ss(1.62, 2.0, t);
  return (
    <group>
      {/* ============ Bốn hình dạng ============ */}
      <Damp exact s={w(0)}>
        <TmvReal p={[-4.05, 0, 0]} s={0.0046} rot={[0, 0, 0.05]} on={on} />
        <AdenoReal p={[-1.72, -0.02, 0]} s={0.0017} on={on} />
        <FluReal p={[1.12, 0, 0]} s={0.00185} on={on} />
        <group userData={{ vat: 'phage' }}><PhageT4 p={[3.85, -1.62, 0]} s={0.00148} cut={0.75} on={on} /></group>
        <Tag show={stage === 0} p={[-4.05, -2.35, 0.3]} tone="slate">Xoắn: khảm thuốc lá</Tag>
        <Tag show={stage === 0} p={[-1.72, -2.35, 0.3]} tone="slate">Khối: Adenovirus</Tag>
        <Tag show={stage === 0} p={[1.12, -2.35, 0.3]} tone="slate">Xoắn, có vỏ ngoài: virus cúm</Tag>
        <Tag show={stage === 0} p={[3.85, -2.35, 0.3]} tone="slate">Hỗn hợp: thể thực khuẩn</Tag>
      </Damp>

      {/* ============ Hấp phụ, xâm nhập ============ */}
      <Damp exact s={w(1, 2)}>
        <group position={[0, -0.55, 0]}>
          <Part id="bacterium"><EcoliWall s={KP} feet={FEET} /><mesh visible={false} position={[0, -0.5, 0.2]}><boxGeometry args={[8.6, 1.0, 1.9]} /><meshBasicMaterial /></mesh></Part>
          <group position={[0, (1 - land) * 1.1, 0]}>
            <PhageT4 p={[0, 0.135 - 0.02 * press, 0]} s={KP} c={con} dna={1 - 0.94 * inj} cut={0.75} fo={0.35 + 0.65 * land} footY={-118} on={(_, n) => <Part id="phage">{n}</Part>} />
          </group>
          <Part id="viral_dna"><group scale={KP}><InjectedDna f={inj} pts={INJ} r={19} /></group>{stage === 2 && <mesh visible={false} position={[0, -1.35, 0.5]}><boxGeometry args={[1.6, 0.9, 0.2]} /><meshBasicMaterial /></mesh>}</Part>
        </group>
        <Tag show={stage === 1} p={[2.95, 1.0, 0.6]} tone="sky">Sợi đuôi khớp thụ thể như chìa khoá với ổ khoá</Tag>
        <Tag show={stage === 2} p={[2.55, 0.85, 0.6]} tone="amber">Bao đuôi co, ống lõi xuyên thành</Tag>
        <Tag show={stage === 2} p={[-2.6, 1.25, 0.6]} tone="slate">Vỏ protein ở lại bên ngoài</Tag>
      </Damp>

      {/* ============ Tổng hợp, lắp ráp, giải phóng ============ */}
      <Damp exact s={w(3, 5)}>{t > 2.02 && <LytCell t={t} />}</Damp>

      {/* ============ Chu trình tiềm tan ============ */}
      <Damp exact s={w(6)}>
        <Part id="bacterium"><HostRod p={[-3.0, 0.75, 0]} s={1.22} dna={0} ribo={200} /><HostRod p={[2.35, 1.72, 0]} s={0.98} dna={0} ribo={160} /><HostRod p={[2.35, 0.1, 0]} s={0.98} dna={0} ribo={160} /><HostRod p={[2.35, -1.62, 0]} s={0.98} dna={0} ribo={160} burst={0.8} /></Part>
        <Part id="prophage"><ProphageRing p={[-3.0, 0.75, 0.02]} s={1.22} u0={0.16} u1={0.28} r={0.021} /><ProphageRing p={[2.35, 1.72, 0.02]} s={0.98} u0={0.16} u1={0.28} r={0.021} /><ProphageRing p={[2.35, 0.1, 0.02]} s={0.98} u0={0.16} u1={0.28} r={0.021} /></Part>
        <PhageLite at={LYSO} />
        <CurveArrow pts={[[-0.95, 0.95, 0.1], [-0.15, 1.35, 0.1], [0.65, 1.6, 0.1]]} c="#5d7f8f" r={0.03} /><CurveArrow pts={[[-0.95, 0.6, 0.1], [-0.15, 0.35, 0.1], [0.65, 0.15, 0.1]]} c="#5d7f8f" r={0.03} /><CurveArrow pts={[[-2.2, -0.2, 0.1], [-1.2, -1.2, 0.1], [0.55, -1.62, 0.1]]} c="#c8453a" r={0.03} />
        <Tag show={stage === 6} p={[-1.0, 1.95, 0.4]} tone="sky">Nhân lên cùng tế bào</Tag>
        <Tag show={stage === 6} p={[-1.75, -1.85, 0.4]} tone="rose">Gặp stress: chuyển sang sinh tan</Tag>
        <Label id="prophage" p={[-3.4, 2.35, 0.5]} anchor={[-2.55, 1.08, 0.05]} />
      </Damp>

      {/* ============ Nhãn ============ */}
      <Label id="capsid" p={[-4.3, 2.55, 0.5]} anchor={[-4.0, -0.75, 0.42]} />
      <Label id="genome" p={[-2.5, 2.2, 0.5]} anchor={[-1.75, 0.2, 0.55]} />
      <Label id="fibre" p={[-0.75, 2.62, 0.5]} anchor={[-0.98, 1.02, 0.4]} />
      <Label id="envelope" p={[0.9, 2.2, 0.5]} anchor={[0.62, 0.62, 0.55]} />
      <Label id="spikes" p={[2.35, 2.6, 0.5]} anchor={[1.75, 0.92, 0.2]} />
      <Label id="tail" p={[5.2, -0.15, 0.5]} anchor={[3.96, -0.55, 0.14]} />
      <Label id="phage" onlySelected={stage === 0 || stage === 5} p={[-2.3, 2.1, 0.5]} anchor={[-0.4, 1.7, 0.2]} at={{ 2: { p: [-2.3, 2.0, 0.5], anchor: [-0.4, 1.0, 0.2] }, 3: { p: [1.9, 2.35, 0.5], anchor: [0.22, 2.2, 0] }, 4: { p: [1.9, 2.35, 0.5], anchor: [0.22, 2.2, 0] } }} />
      <Label id="bacterium" p={[-3.9, 0.55, 0.6]} anchor={[-2.8, -0.75, 1.2]} at={{ 3: { p: [-3.6, 2.25, 0.5], anchor: [-2.9, 1.3, 0] }, 4: { p: [-3.6, 2.25, 0.5], anchor: [-2.9, 1.3, 0] }, 5: { p: [-3.9, 2.35, 0.5], anchor: [-3.0, 1.05, 0] }, 6: { p: [3.9, 2.75, 0.5], anchor: [3.4, 2.2, 0.05] } }} />
      <Label id="viral_dna" p={[3.0, -2.45, 0.6]} anchor={[0.65, -1.95, 0.6]} at={{ 3: { p: [0.2, -2.25, 0.5], anchor: [-0.55, -0.35, 0.05] }, 4: { p: [-1.9, -2.25, 0.5], anchor: [-0.6, -0.35, 0.05] } }} />
      <Label id="parts" p={[3.1, -2.25, 0.5]} anchor={[1.9, -0.45, 0.15]} />
      <Label id="virions" p={[1.0, -2.35, 0.5]} anchor={[0.75, -0.35, 0.3]} at={{ 5: { p: [5.0, 0.75, 0.5], anchor: [3.22, 1.9, 0.35] } }} />
    </group>
  );
};
const LYSO = [mat4([-4.35, 1.62, 0], [0, 0.4, 0.62], 0.00016), ...([[1.6, -1.55, 0.6], [2.1, -1.8, -0.8], [2.7, -1.5, 2.2], [3.2, -1.75, 0.2], [2.6, -0.75, -0.5], [3.35, -0.62, 0.6], [1.75, -0.78, 0.3], [1.35, -2.45, 2.7], [2.0, -2.55, 3.6]] as V3[]).map(([x, y, r]) => mat4([x + Math.sin(r) * 0.15, y - Math.cos(r) * 0.15, 0.12], [0, r * 3, r], 0.000155))];

const def: ModelDef = {
  id: 'm24_virus',
  titleVi: 'Cấu tạo virus và quá trình nhân lên',
  titleEn: 'Virus structure and replication',
  source: 'SGK Sinh học 10 KNTT – Bài 24, tr. 141–144',
  parts,
  stages: [
    { titleVi: 'Cấu tạo và hình dạng virus', titleEn: 'Virus structure and shapes', descVi: 'Mọi virus gồm lõi nucleic acid và vỏ capsid; một số có vỏ ngoài với gai glycoprotein. Ba kiểu cấu trúc: xoắn (khảm thuốc lá; virus cúm có nucleocapsid xoắn trong vỏ ngoài, 8 đoạn RNA), khối (Adenovirus, có sợi gai), hỗn hợp (thể thực khuẩn – đầu khối, đuôi xoắn). Kích thước 20–300 nm. Bấm vào từng bộ phận để xem thêm nhãn phụ.', descEn: 'All viruses have a nucleic acid core and a capsid; some have an envelope with spikes. Three structural types: helical (tobacco mosaic virus; influenza virus, whose helical nucleocapsid sits inside an envelope), polyhedral (adenovirus) and complex (bacteriophages). Size: 20–300 nm.' },
    { titleVi: '(1) Hấp phụ', titleEn: '(1) Attachment', descVi: 'Virus bám vào tế bào chủ nhờ gai glycoprotein/protein bề mặt tương tác đặc hiệu với thụ thể (như chìa khoá – ổ khoá). Thể thực khuẩn dùng sợi đuôi bám vào thành tế bào vi khuẩn.', descEn: 'The virus binds specific receptors on the host cell (lock and key). A bacteriophage grips the bacterial wall with its tail fibres.' },
    { titleVi: '(2) Xâm nhập', titleEn: '(2) Penetration', descVi: 'Sợi đuôi bám thành, tấm đế áp sát, bao đuôi co lại đẩy ống lõi xuyên thành, DNA được bơm qua ống đuôi vào tế bào; vỏ protein rỗng ở lại bên ngoài.', descEn: 'Tail fibres grip the wall, the baseplate presses down, the sheath contracts and drives the core tube through the wall; DNA is injected through the tail tube and the empty protein shell stays outside.' },
    { titleVi: '(3) Tổng hợp', titleEn: '(3) Synthesis', descVi: 'DNA virus thu hút enzyme của tế bào phiên mã, dịch mã tạo protein virus và nhân bản vật chất di truyền.', descEn: 'Viral DNA uses host enzymes to make viral proteins and copies of its genome.' },
    { titleVi: '(4) Lắp ráp', titleEn: '(4) Assembly', descVi: 'Lắp lõi nucleic acid vào vỏ protein tạo hạt virus hoàn chỉnh.', descEn: 'Nucleic acid is packed into protein coats to form complete virions.' },
    { titleVi: '(5) Giải phóng – chu kì sinh tan', titleEn: '(5) Release – lytic cycle', descVi: 'Virus thoát ra khỏi tế bào chủ, phá vỡ tế bào.', descEn: 'New viruses leave the host cell, bursting it.' },
    { titleVi: 'Chu kì tiềm tan', titleEn: 'Lysogenic cycle', descVi: 'DNA virus tích hợp vào hệ gene tế bào chủ, nhân lên cùng sự phân chia của tế bào; khi gặp stress, DNA virus tách ra, gene được biểu hiện → chuyển sang sinh tan.', descEn: 'Viral DNA joins the host genome and is copied with it; under stress it leaves and the lytic cycle begins.' },
  ],
  Scene,
  camera: [0, 0.1, 9.8],
  timeline: true,
  real: true,
  sceneCuts: [0, 2, 5], // chuyển cảnh sạch, không morph: hình dạng virus → cận cảnh bám và bơm DNA → cả tế bào → tiềm tan là các cảnh khác; trong mỗi cảnh quá trình diễn ra liền mạch
  theme: 'daylight',
  autoRotate: false,
};
export default def;
