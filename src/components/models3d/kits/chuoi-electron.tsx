import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CutProtein } from './mat-cat';
import { LipidBilayer, type Hole } from './mang-that';
import { Cloud, IonStream } from './qua-mang';
import { MolFlow } from './dong-phan-tu';

/** Chuỗi truyền electron ở màng trong ti thể và ở màng thylakoid: các phức hệ là cấu trúc protein thật, cùng một tỉ lệ (đơn vị Å) */
type V3 = [number, number, number];
type Wrap = (id: string, n: React.ReactNode) => React.ReactNode;
const plain: Wrap = (_, n) => n;
/** Phức hệ tổng hợp ATP: vòng c và trục quay, phần đầu đứng yên */
export const AtpSynthase: React.FC<{ p?: V3; rot?: V3; speed?: number }> = ({ p = [0, 0, 0], rot, speed = 1.1 }) => { const g = useRef<THREE.Group>(null); useFrame(({ clock }) => { if (g.current) g.current.rotation.y = clock.elapsedTime * speed; }); return <group position={p} rotation={rot}><group ref={g}><CutProtein id="atpase_roto" s={1} c={{ vong: '#e2a73a', truc: '#c96a2f' }} /></group><CutProtein id="atpase_stato" s={1} c={{ alpha: '#cf6a58', beta: '#e6b272', a: '#6f8fb8', cuong: '#a9b7c4' }} /></group>; };
export const ETC = { I: [-300, 0, 0] as V3, II: [-92, 0, 0] as V3, III: [22, 0, 0] as V3, IV: [168, 0, 0] as V3, V: [318, 0, 0] as V3 };
const holeE: Hole[] = [{ x: -285, z: 0, r: 40 }, { x: -225, z: 0, r: 40 }, { x: -165, z: 0, r: 38 }, { x: -92, z: 0, r: 26 }, { x: 0, z: 0, r: 34 }, { x: 40, z: 0, r: 34 }, { x: 168, z: 0, r: 46 }, { x: 318, z: 0, r: 34 }, { x: 365, z: 0, r: 34 }];
const front = (H: Hole[]): Hole[] => [...H, ...H.map(h => ({ ...h, z: h.z + 30 }))];
const HP = '#d9465a', EL = '#ffd21f';
/** Màng trong ti thể: trên là khoang gian màng, dưới là chất nền */
export const EtcMito: React.FC<{ p?: V3; s?: number; on?: Wrap }> = ({ p = [0, 0, 0], s = 0.0118, on = plain }) => <group position={p} scale={s}>
  {on('mang', <LipidBilayer s={1} w={820} d={92} p={[10, 0, -14]} gap={9.6} coarse holes={front(holeE)} seed={41} />)}
  {on('chuoi', <><CutProtein id="phuc1" s={1} p={ETC.I} c={{ mang: '#5f7fc4', tay: '#93abde', phu: '#7787b8' }} /><CutProtein id="phuc2" s={1} p={ETC.II} rot={[0, 0.5, 0]} c={{ fp: '#5fa88a', ip: '#8cc7a8', mang: '#3f8a6a' }} /><CutProtein id="phuc3" s={1} p={ETC.III} c={{ loi: '#d98a6a', cytb: '#c4604a', cytc1: '#e0a83a', phu: '#dba58c' }} /><CutProtein id="phuc4" s={1} p={ETC.IV} c={{ s1: '#9a5fb0', s2: '#c98ac9', s3: '#8f5aa0', phu: '#c4a5cf' }} />
    <IonStream c={EL} r={5.5} n={9} speed={0.11} glow={0.9} spread={0.5} path={[[-152, -128, 62], [-160, -80, 66], [-150, -20, 62], [-92, 2, 52], [-20, 6, 66], [30, 34, 62], [100, 46, 52], [160, 34, 52], [168, 4, 48]]} />
    {[[-262, 1], [22, 2], [172, 3]].map(([x, k]) => <IonStream key={x} c={HP} r={5} n={4} speed={0.13} seed={k} spread={3} path={[[x - 8, -78, 40], [x, -30, 62], [x, 20, 62], [x + 6, 72, 40], [x + 12, 96, 20]]} />)}</>)}
  {on('atp', <><AtpSynthase p={ETC.V} /><IonStream c={HP} r={5} n={5} speed={0.12} spread={2} path={[[330, 98, 20], [340, 60, 44], [342, 6, 46], [334, -40, 46], [352, -84, 40]]} /><MolFlow kind="atp" path={[[270, -120, 62], [246, -156, 72], [238, -196, 66], [246, -232, 50]]} n={3} s={34} speed={0.09} spread={3} /></>)}
  <Cloud c={HP} n={46} box={[-380, 400, 72, 122, -40, 40]} s={5} seed={5} amp={6} />
  <Cloud c={HP} n={9} box={[-380, 400, -190, -60, -50, -10]} s={5} seed={7} amp={6} />
</group>;
export const THY = { PS2: [-285, 0, 0] as V3, B6F: [-110, 0, 0] as V3, PS1: [85, 0, 0] as V3, V: [292, 0, 0] as V3 };
const holeT: Hole[] = [{ x: -308, z: 0, r: 44 }, { x: -262, z: 0, r: 44 }, { x: -128, z: 0, r: 36 }, { x: -92, z: 0, r: 36 }, { x: 45, z: 0, r: 54 }, { x: 120, z: 0, r: 54 }, { x: 292, z: 0, r: 34 }, { x: 245, z: 0, r: 34 }];
/** Màng thylakoid: trên là chất nền (stroma), dưới là xoang thylakoid */
export const EtcThylakoid: React.FC<{ p?: V3; s?: number; on?: Wrap }> = ({ p = [0, 0, 0], s = 0.0122, on = plain }) => <group position={p} scale={s}>
  {on('mang', <LipidBilayer s={1} w={780} d={92} p={[0, 0, -14]} gap={9.6} coarse holes={front(holeT)} seed={43} />)}
  {on('chuoi', <><CutProtein id="ps2" s={1} p={THY.PS2} c={{ loi: '#3f9a5e', anten: '#7fbf7a', nuoc: '#5f8fc4', phu: '#a5c98f', dlt: '#1f7a3a' }} /><CutProtein id="b6f" s={1} p={THY.B6F} c={{ cytb6: '#c98a3a', cytf: '#d9705a', fes: '#b85a4a', phu: '#dcb27a' }} /><CutProtein id="ps1" s={1} p={THY.PS1} c={{ loi: '#4a9ab0', chat_nen: '#7a8fd0', phu: '#8fc4c9', lhc: '#8fbf6a', dlt: '#1f7a3a' }} />
    <IonStream c={EL} r={5.5} n={10} speed={0.11} glow={0.9} spread={0.5} path={[[-285, -44, 58], [-280, 0, 62], [-240, 12, 58], [-160, 6, 56], [-110, -20, 58], [-60, -44, 50], [20, -36, 64], [85, 0, 84], [92, 44, 60], [120, 78, 40]]} /></>)}
  {on('atp', <><AtpSynthase p={THY.V} rot={[Math.PI, 0, 0]} /><IonStream c={HP} r={5} n={5} speed={0.12} spread={2} path={[[282, -96, 20], [272, -58, 44], [270, -6, 46], [278, 40, 46], [258, 84, 40]]} /><MolFlow kind="atp" path={[[340, 120, 62], [360, 150, 70], [366, 186, 60], [352, 214, 50]]} n={3} s={34} speed={0.09} spread={3} /></>)}
  <Cloud c={HP} n={40} box={[-370, 370, -124, -76, -40, 40]} s={5} seed={9} amp={6} />
  <IonStream c={HP} r={5} n={4} speed={0.13} spread={3} path={[[-120, 76, 40], [-112, 24, 56], [-110, -30, 60], [-104, -92, 40]]} />
</group>;
