import React from 'react';
import * as THREE from 'three';
import { ModelDef, Part, Label, Tag, Arrow, Damp, Bob, kf } from '../engine';
import { RealAnimal } from '../kits/animals-real';
import { Meadow, RealPlant, tubeG } from '../kits/canh-that';
import { Rock, Daisies, Orchid, Mussels } from '../kits/sinh-thai';

/** Bài 26 Sinh 12 – Quần xã sinh vật. */
const parts: ModelDef['parts'] = [
  { id: 'quan_xa', nameVi: 'Quần xã – thành phần loài', nameEn: 'Community and species composition', ipa: '/kəˈmjuːnəti/', color: '#16a34a', stages: [0], descVi: 'Nhiều quần thể khác loài cùng nơi, cùng thời điểm, gắn bó thành thể thống nhất.', descEn: 'Many species living and interacting together.' },
  { id: 'loai_uu_the', nameVi: 'Loài ưu thế – đặc trưng – chủ chốt', nameEn: 'Dominant, characteristic, keystone species', ipa: '/ˈkiːstəʊn ˈspiːʃiːz/', color: '#f59e0b', stages: [1], descVi: 'Ưu thế quyết định cấu trúc; đặc trưng tiêu biểu; chủ chốt ít nhưng ảnh hưởng lớn.', descEn: 'Dominant, characteristic and keystone roles.' },
  { id: 'phan_tang', nameVi: 'Phân tầng – độ đa dạng', nameEn: 'Stratification and diversity', ipa: '/ˌstrætɪfɪˈkeɪʃn/', color: '#0284c7', stages: [2], descVi: 'Tầng vượt tán, tán chính, dưới tán, cây bụi, thảm tươi tận dụng nguồn sống.', descEn: 'Layers use light and space efficiently.' },
  { id: 'quan_he', nameVi: 'Quan hệ giữa loài – khống chế sinh học', nameEn: 'Species interactions and biological control', ipa: '/ˌbaɪəˈlɒdʒɪkl kənˈtrəʊl/', color: '#db2777', stages: [3], descVi: 'Cộng sinh, hội sinh, cạnh tranh, kí sinh, ăn thịt; thiên địch kìm hãm sâu hại.', descEn: 'Mutualism to predation; natural enemies control pests.' },
];

/** Đoạn thân cây có vỏ nứt để lan bám */
const TreeTrunk: React.FC = () => {
  const g = React.useMemo(() => { const x = tubeG([[0.05, -2.2, 0], [0, -0.8, 0], [0.06, 0.9, 0], [0, 2.4, 0]], 0.52, 0.42, 90, 60), P = x.attributes.position, N = x.attributes.normal; const c = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getZ(i), P.getX(i)), y = P.getY(i), f = Math.min(1, Math.abs(Math.sin(a * 6.5 + 0.5 * Math.sin(y * 1.4 + a * 2) + 0.22 * Math.sin(y * 5.3 + a * 5))) + 0.25 * Math.max(0, Math.sin(y * 3.7 + a * 11))), k = 0.07 * Math.pow(f, 0.6) + 0.012 * Math.sin(y * 17 + a * 23) * Math.sin(y * 29 - a * 9); P.setXYZ(i, P.getX(i) + N.getX(i) * k, y, P.getZ(i) + N.getZ(i) * k); const s = 0.35 + 0.65 * Math.pow(f, 0.6); c.set([0.2 * s, 0.135 * s, 0.085 * s], i * 3); } x.computeVertexNormals(); x.setAttribute('color', new THREE.BufferAttribute(c, 3)); return x; }, []);
  return <mesh geometry={g} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={0.95} /></mesh>;
};
const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      {/* 1. Quần xã rừng */}
      <Damp exact s={w(0)}>
        <Part id="quan_xa">
          <Meadow p={[0, -2.35, -0.2]} w={11} d={5.4} grass={2900} len={0.24} seed={4} />
          <RealPlant id="oak" h={5.2} p={[-3.7, -2.35, -1.2]} /><RealPlant id="pine" h={5.4} p={[3.9, -2.35, -1.4]} /><RealPlant id="ash" h={4.2} p={[0.7, -2.35, -1.7]} rotY={1} />
          <RealPlant id="bush" h={1.35} p={[-1.4, -2.35, -0.9]} /><RealPlant id="bush" h={1.1} p={[2.3, -2.35, -0.5]} rotY={2} />
          <RealAnimal id="rabbit" size={1.15} position={[-1.7, -2.35, 1.0]} rotation={[0, Math.PI, 0]} />
          <RealAnimal id="fox" size={2.1} position={[3.4, -2.35, 0.8]} rotation={[0, Math.PI - 0.2, 0]} />
          <RealAnimal id="crow" size={0.8} position={[0.5, -2.32, 0.9]} rotation={[0, -0.6, 0]} />
          <RealAnimal id="mushroom" size={0.55} position={[-3.1, -2.33, 0.9]} /><RealAnimal id="mushroom" size={0.36} position={[-2.75, -2.33, 1.1]} />
          <Daisies p={[1.6, -2.33, 1.2]} at={[[0, 0], [0.3, 0.2], [-0.25, 0.25], [0.55, -0.1]]} />
          <Bob amp={0.06}><RealAnimal id="butterfly" size={0.6} position={[1.75, -0.95, 1.2]} rotation={[-0.4, 0.4, 0.2]} ground={false} /></Bob>
        </Part>
        <Tag show={stage === 0} p={[0, 3.25, 0]} tone="emerald">Nhiều loài, cùng nơi, cùng thời gian, gắn bó thành một thể</Tag>
        <Tag show={stage === 0} p={[0, -3.1, 0.8]} tone="slate">Thành phần loài càng đa dạng, quần xã càng ổn định</Tag>
      </Damp>

      {/* 2. Ba vai trò loài ở ba quần xã khác nhau */}
      <Damp exact s={w(1)}>
        <Part id="loai_uu_the">
          <Meadow p={[-3.65, -1.95, -0.2]} w={3.6} d={3.0} grass={950} len={0.2} seed={5} />
          <RealPlant id="oak" h={3.7} p={[-4.35, -1.95, -0.7]} /><RealPlant id="oak" h={3.2} p={[-3.0, -1.95, -0.9]} rotY={2} /><RealPlant id="oak" h={2.7} p={[-3.6, -1.95, 0.35]} rotY={4} />
          <Meadow p={[0, -1.95, -0.2]} w={3.4} d={3.0} grass={700} len={0.13} dry seed={6} />
          <RealAnimal id="deer" size={2.0} position={[-0.35, -1.95, 0.2]} rotation={[0, -0.5, 0]} /><RealAnimal id="deer" size={1.6} position={[0.55, -1.95, -0.7]} rotation={[0, Math.PI + 0.4, 0]} />
          <Rock p={[0.95, -1.9, 0.75]} s={0.3} seed={3} moss /><Rock p={[-1.1, -1.92, 0.8]} s={0.24} seed={8} moss />
          <group position={[3.65, -1.45, -0.1]} rotation={[0.35, 0, 0]} scale={0.92}><Rock p={[0, -0.38, 0]} s={1.5} seed={12} /><Mussels p={[0.45, 0.66, 0.15]} n={34} r={0.62} /><RealAnimal id="starfish" size={1.35} position={[-0.42, 0.62, 0.42]} rotation={[0.25, 0.4, 0.1]} /></group>
        </Part>
        <Tag show={stage === 1} p={[-3.65, 2.1, 0]} tone="emerald">Loài ưu thế: sồi, sinh khối lớn nhất</Tag>
        <Tag show={stage === 1} p={[0, 0.75, 0]} tone="sky">Loài đặc trưng: tuần lộc ở đài nguyên</Tag>
        <Tag show={stage === 1} p={[3.65, 0.15, 0.4]} tone="amber">Loài chủ chốt: sao biển ăn trai</Tag>
        <Tag show={stage === 1} p={[3.3, -3.0, 0.5]} tone="slate">Bớt sao biển, trai lấn hết chỗ của loài khác</Tag>
      </Damp>

      {/* 3. Phân tầng thẳng đứng */}
      <Damp exact s={w(2)}>
        <Part id="phan_tang">
          <Meadow p={[-0.9, -2.45, -0.2]} w={8.8} d={3.8} grass={2300} len={0.26} seed={11} />
          <RealPlant id="oak" h={5.9} p={[-3.7, -2.45, -0.9]} /><RealPlant id="ash" h={4.3} p={[-1.3, -2.45, -0.9]} /><RealPlant id="oak" h={4.0} p={[1.6, -2.45, -1.1]} rotY={3} />
          <RealPlant id="ash" h={2.7} p={[0.2, -2.45, -0.2]} rotY={2} /><RealPlant id="bush" h={1.25} p={[-2.6, -2.45, 0.7]} /><RealPlant id="bush" h={1.05} p={[1.5, -2.45, 0.6]} rotY={1} />
          {[3.05, 1.5, 0.0, -1.35, -2.1].map((y, i) => <group key={i}>{Array.from({ length: 16 }, (_, k) => <mesh key={k} position={[-5.1 + k * 0.56, y, 0.9]}><boxGeometry args={[0.3, 0.014, 0.014]} /><meshBasicMaterial color="#5b7186" /></mesh>)}</group>)}
        </Part>
        <Tag show={stage === 2} p={[4.35, 3.05, 0.4]} tone="emerald">Tầng vượt tán</Tag>
        <Tag show={stage === 2} p={[4.35, 1.5, 0.4]} tone="emerald">Tầng tán chính</Tag>
        <Tag show={stage === 2} p={[4.35, 0.0, 0.4]} tone="sky">Tầng dưới tán</Tag>
        <Tag show={stage === 2} p={[4.35, -1.35, 0.4]} tone="amber">Tầng cây bụi</Tag>
        <Tag show={stage === 2} p={[4.35, -2.1, 0.4]} tone="slate">Tầng thảm tươi</Tag>
      </Damp>

      {/* 4. Quan hệ giữa các loài */}
      <Damp exact s={w(3)}>
        <Part id="quan_he">
          <Meadow p={[-3.75, -1.95, 0]} w={3.0} d={2.2} grass={520} len={0.15} seed={14} />
          <Daisies p={[-3.75, -1.93, 0.1]} at={[[-0.5, 0], [0.1, 0.15], [0.6, -0.1], [-0.1, -0.3]]} h={0.95} r={0.3} c="#f7c7dd" />
          <Bob amp={0.04}><RealAnimal id="bee" size={0.62} position={[-3.6, -0.72, 0.45]} rotation={[0.2, -0.5, 0]} ground={false} /></Bob>
          <group position={[-0.95, -0.5, -0.2]}><TreeTrunk /><Orchid p={[0.05, 0.25, 0.42]} s={1.5} /></group>
          <Meadow p={[2.95, -1.95, 0]} w={4.6} d={2.6} grass={900} len={0.16} seed={15} />
          <RealAnimal id="frog" size={1.35} position={[2.0, -1.93, 0.4]} rotation={[0, -0.15, 0]} />
          <RealAnimal id="grasshopper" size={1.15} position={[4.1, -1.9, 0.35]} rotation={[0, 0.2, 0]} />
          <Arrow a={[3.4, -1.05, 0.5]} b={[2.75, -1.15, 0.5]} c="#c2412d" r={0.04} />
        </Part>
        <Tag show={stage === 3} p={[-3.75, 0.3, 0.4]} tone="emerald">Hợp tác: ong được mật, hoa được thụ phấn</Tag>
        <Tag show={stage === 3} p={[-0.75, 2.45, 0.4]} tone="sky">Hội sinh: lan được lợi, cây gỗ không hại</Tag>
        <Tag show={stage === 3} p={[3.1, -0.35, 0.4]} tone="rose">Vật ăn thịt, con mồi: ếch ăn châu chấu</Tag>
        <Tag show={stage === 3} p={[2.9, -2.75, 0.6]} tone="slate">Ếch kìm hãm châu chấu: khống chế sinh học</Tag>
      </Damp>

      <Label id="quan_xa" p={[-1.6, 2.4, 0.4]} anchor={[-3.0, 1.2, -0.6]} onlySelected />
      <Label id="loai_uu_the" p={[-1.7, 2.9, 0.4]} anchor={[-3.0, 0.9, -0.4]} onlySelected />
      <Label id="phan_tang" p={[-4.2, -3.0, 0.8]} anchor={[-3.0, -2.2, 0.8]} onlySelected />
      <Label id="quan_he" p={[-3.9, 1.2, 0.4]} anchor={[-3.6, -0.6, 0.6]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b12_m26_community',
  titleVi: 'Quần xã sinh vật',
  titleEn: 'Biological Communities',
  source: 'SGK Sinh học 12 KNTT – Bài 26',
  parts,
  stages: [
    { titleVi: 'Quần xã và thành phần loài', titleEn: 'Community composition', descVi: 'Nhiều loài gắn bó; đa dạng cao giúp ổn định.', descEn: 'Diverse species living together.' },
    { titleVi: 'Loài ưu thế – đặc trưng – chủ chốt', titleEn: 'Species roles', descVi: 'Ba vai trò loài quan trọng trong quần xã.', descEn: 'Dominant, characteristic and keystone species.' },
    { titleVi: 'Phân tầng và độ đa dạng', titleEn: 'Stratification', descVi: 'Các tầng cây tận dụng ánh sáng, nguồn sống.', descEn: 'Layers reduce competition for light.' },
    { titleVi: 'Quan hệ giữa loài', titleEn: 'Species interactions', descVi: 'Hỗ trợ và đối kháng; khống chế sinh học giữ cân bằng.', descEn: 'Interactions and biological control.' },
  ],
  Scene, camera: [0, 0.15, 10.8], autoRotate: false, theme: 'daylight', timeline: true, transitionSec: 4, sceneCuts: [0, 1, 2],
};
export default def;
