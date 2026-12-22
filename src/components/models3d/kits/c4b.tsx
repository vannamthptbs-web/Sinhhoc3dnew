import React from 'react';
import { Tube, Tag } from '../engine';
import { OrganGLB, OrganPartStyle, V3 } from './organ';
import { RoundedSlab } from './c1b';
import { Granules, CellCut } from './c4';

/* Bài 27–29 làm lại: cơ quan riêng lẻ mức SGK, một bóng người bốn hệ,
   góc làm việc thật. Mô hình repro27.glb.b64 gồm tinh hoàn FMA7211
   (BodyParts3D, © The Database Center for Life Science licensed under
   CC Attribution 4.0 International) và tử cung/buồng trứng/ống dẫn trứng
   nữ VH_F (HuBMAP/Human Reference Atlas, CC BY 4.0), tải lười. */
const hide = (): OrganPartStyle => ({ id: null, c: '#000000', hide: true });
function reproStyle(mode: string) {
  return (name: string): OrganPartStyle => {
    const n = name.toLowerCase();
    if (mode === 'testis') return n.includes('fma7211')
      ? { id: 'testis', c: '#c96f7d', rough: .42, opacity: .58, noiseScale: 95 } : hide();
    if (n.includes('fma7211')) return hide();
    if (n.includes('ovary')) return { id: 'ovary', c: '#e59a7d', rough: .42, noiseScale: 80 };
    if (n.includes('fallopian') || n.includes('uterine_tube') || n.includes('fimbria') || n.includes('ampulla') || n.includes('isthmus') || n.includes('infundibulum'))
      return { id: 'ovary', c: '#d97b8c', rough: .44, noiseScale: 75 };
    if (n.includes('anterior_wall')) return { id: 'ovary', c: '#b85c6e', rough: .46, opacity: .16, noiseScale: 70 };
    if (n.includes('posterior_wall')) return { id: 'ovary', c: '#e8a0a8', rough: .48, noiseScale: 70 };
    if (n.includes('cervix') || n.includes('cervical')) return { id: 'ovary', c: '#c46a7d', rough: .46, noiseScale: 70 };
    return { id: 'ovary', c: '#cf7185', rough: .45, noiseScale: 70 };
  };
}
const mapTestis = reproStyle('testis');
const mapFemale = reproStyle('female');

/** Tinh hoàn thật cắt mặt trước: ống sinh tinh cuộn + mào tinh + ống dẫn tinh. */
export const TestisCutReal: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <OrganGLB url={`${import.meta.env.BASE_URL}models/repro27.glb.b64`} mapPart={mapTestis}
      center={[-0.0206, 0.7045, 0.1522]} scale={92} cropFrontZ={0.154} />
    {/* các tiểu thuỳ ống sinh tinh cuộn hướng về lưới tinh ở rốn */}
    {[-.62, -.34, -.06, .22, .5].map((x, i) => (
      <Tube key={i} r={.055} c={i % 2 ? '#f2b8c1' : '#e58aa5'} seg={72}
        pts={[[x, -1.02, .62], [x + .22, -.55, .72], [x - .16, -.05, .76], [x + .18, .48, .7], [.72, .78, .55]]} />
    ))}
    <Tube r={.09} c="#a855f7" seg={64} pts={[[.78, -1.05, .35], [.98, -.35, .42], [.92, .45, .42], [.72, .9, .4]]} />
    <Tube r={.075} c="#7c3aed" seg={48} pts={[[.72, .9, .4], [.95, 1.45, .3], [1.05, 2.0, .2]]} />
    <Granules p={[0, 0, .82]} n={90} spread={[.72, 1.0, .08]} r={.035} c1="#fff1f2" c2="#f9a8d4" seed={271} />
  </group>
);

/** Tử cung–ống dẫn trứng–buồng trứng thật; thành trước trong mờ thấy niêm mạc,
    nang trứng các giai đoạn + thể vàng đặt trên mặt cắt buồng trứng. */
export const FemaleOrgansReal: React.FC<{ p?: V3; s?: number; follicles?: boolean }> =
  ({ p = [0, 0, 0], s = 1, follicles = true }) => (
    <group position={p} scale={s}>
      <OrganGLB url={`${import.meta.env.BASE_URL}models/repro27.glb.b64`} mapPart={mapFemale}
        center={[-0.01, 0.045, -0.05]} scale={40} />
      {/* khoang tử cung + niêm mạc dày mặt trong */}
      <Tube r={.34} c="#f6c9d4" o={.82} seg={48} pts={[[0, .78, .48], [-.08, .18, .58], [.02, -.55, .52], [0, -1.18, .42]]} />
      <Tube r={.17} c="#fff1f2" o={.9} seg={48} pts={[[0, .72, .72], [-.05, .1, .8], [.02, -.62, .72], [0, -1.15, .6]]} />
      {follicles && <>
        <Granules p={[-2.42, .68, .42]} n={26} spread={[.34, .42, .1]} r={.11} c1="#fef3c7" c2="#f59e0b" seed={272} />
        <Granules p={[2.18, .68, .42]} n={22} spread={[.32, .4, .1]} r={.1} c1="#fde68a" c2="#d97706" seed={273} />
        <CellCut p={[2.28, .42, .62]} s={.34} c1="#fde68a" c2="#f59e0b" nuc="#92400e" seed={274} />
        <CellCut p={[-2.55, .95, .6]} s={.28} c1="#fff7ed" c2="#fdba74" nuc="#9a3412" seed={275} />
      </>}
    </group>
  );

/** Thai trong tử cung: tử cung thật trong mờ, thai cong, nhau + dây rốn. */
export const PlacentaUterusReal: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <FemaleOrgansReal s={.92} follicles={false} />
    <Tube r={.3} c="#f2a7b8" seg={64} pts={[[.25, .75, .72], [-.28, .38, .82], [-.34, -.28, .82], [.18, -.72, .72]]} />
    <CellCut p={[.38, .82, .88]} s={.48} c1="#fbcfe8" c2="#f472b6" nuc="#9d174d" seed={276} />
    <Granules p={[-.72, .72, .78]} n={70} spread={[.42, .3, .12]} r={.11} c1="#b91c1c" c2="#f87171" seed={277} />
    <Tube r={.055} c="#dc2626" seg={64} pts={[[-.55, .62, .9], [-.05, .42, 1.0], [.22, .55, .95]]} />
  </group>
);

/** Góc làm việc thật: sàn, tường, bàn dài, ghế, tủ/kệ và bảng treo tường.
    Mọi vật đặt trên sàn/bàn, không lơ lửng, cây không xuyên bàn. */
export const WorkRoom: React.FC<{ kind: 'clinic' | 'lab' | 'farm' | 'class'; children?: React.ReactNode }> =
  ({ kind, children }) => (
    <group>
      <RoundedSlab p={[0, -2.72, -.55]} s={[9.6, .22, 4.6]} c={kind === 'farm' ? '#9a7b52' : '#cbd5e1'} rough={.85} r={.04} />
      <RoundedSlab p={[0, .35, -2.15]} s={[9.6, 6.0, .22]} c={kind === 'clinic' ? '#e8f3f1' : kind === 'class' ? '#f3ead8' : '#e6edf3'} rough={.9} r={.04} />
      <RoundedSlab p={[-4.72, .35, -.2]} s={[.22, 6.0, 4.0]} c="#d7e0e8" rough={.9} r={.04} />
      {/* bàn làm việc + chân + ngăn kéo */}
      <RoundedSlab p={[0, -1.72, .35]} s={[8.6, .28, 2.35]} c={kind === 'class' ? '#b98955' : '#eef2f5'} rough={.55} r={.05} />
      {[-3.9, 3.9].map(x => <RoundedSlab key={x} p={[x, -2.22, .85]} s={[.3, .78, .3]} c="#64748b" rough={.5} metal={.35} r={.04} />)}
      <RoundedSlab p={[-3.25, -2.18, .92]} s={[1.7, .72, .18]} c="#94a3b8" rough={.55} r={.04} />
      <RoundedSlab p={[3.25, -2.18, .92]} s={[1.7, .72, .18]} c="#94a3b8" rough={.55} r={.04} />
      {/* ghế trước bàn */}
      <RoundedSlab p={[-4.05, -2.18, 1.35]} s={[1.15, .18, 1.0]} c="#475569" rough={.7} r={.06} />
      <RoundedSlab p={[-4.05, -1.55, 1.78]} s={[1.15, 1.15, .16]} c="#475569" rough={.7} r={.06} />
      {[-.42, .42].map(dx => <RoundedSlab key={dx} p={[-4.05 + dx, -2.48, 1.35]} s={[.14, .48, .14]} c="#334155" rough={.5} metal={.4} r={.03} />)}
      {/* bảng/kệ treo tường đúng vị trí, chữ chỉ là tên góc làm việc */}
      <RoundedSlab p={[-2.75, 1.72, -1.98]} s={[3.5, 2.15, .12]} c={kind === 'class' ? '#245b4a' : '#f8fafc'} rough={.75} r={.04} />
      <Tag p={[-2.75, 2.35, -1.82]} tone={kind === 'class' ? 'emerald' : 'sky'}>
        {kind === 'clinic' ? 'PHÒNG KHÁM' : kind === 'lab' ? 'PHÒNG THÍ NGHIỆM' : kind === 'farm' ? 'TRẠI GIỐNG' : 'LỚP HỌC'}
      </Tag>
      {[.65, 1.45].map(y => <RoundedSlab key={y} p={[3.35, y, -1.9]} s={[2.35, .14, .55]} c="#94a3b8" rough={.55} r={.03} />)}
      {children}
    </group>
  );

/** Biểu đồ cột chữ nhật có trục và số, đặt trên bàn/kệ. */
export const RectChart: React.FC<{ p?: V3; s?: number; vals?: number[]; labels?: string[] }> =
  ({ p = [0, 0, 0], s = 1, vals = [.45, .8, .62, .95], labels = ['A', 'B', 'C', 'D'] }) => (
    <group position={p} scale={s}>
      <RoundedSlab s={[2.7, 2.15, .1]} c="#fffdf5" rough={.8} r={.03} />
      {vals.map((v, i) => (
        <group key={i}>
          <RoundedSlab p={[-.88 + i * .58, -.82 + v * .78, .12]} s={[.38, v * 1.56, .16]}
            c={['#38bdf8', '#22c55e', '#f59e0b', '#db2777'][i % 4]} rough={.55} r={.02} />
          <Tag p={[-.88 + i * .58, -.82 + v * 1.56 + .28, .25]} tone="slate">{Math.round(v * 100)}</Tag>
          <Tag p={[-.88 + i * .58, -1.08, .25]} tone="slate">{labels[i] ?? ''}</Tag>
        </group>
      ))}
      <Tube pts={[[-1.18, -.82, .16], [1.18, -.82, .16]]} r={.025} c="#334155" seg={8} />
      <Tube pts={[[-1.18, -.82, .16], [-1.18, .92, .16]]} r={.025} c="#334155" seg={8} />
    </group>
  );
