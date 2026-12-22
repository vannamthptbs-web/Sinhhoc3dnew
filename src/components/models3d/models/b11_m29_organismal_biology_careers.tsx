import React from 'react';
import { ModelDef, Part, Label, Tube, Flow, Tag, Arrow, Damp, kf } from '../engine';
import { MicroscopeReal, PetriReal, DnaHelix } from '../kits/c4';
import { WorkRoom, RectChart } from '../kits/c4b';
import { PlantReal, SoilBlock, GlassFlask, GlassBeaker } from '../kits/plant';
import { SyringeReal, VaccineVial } from '../kits/c1c';
import { StethoscopeReal, BPMonitorReal, LabBench, WaterTank } from '../kits/c1b';
import { HeartGLB } from '../kits/organ';

const parts: ModelDef['parts'] = [
  { id: 'medicine', nameVi: 'Y dược, chăm sóc sức khoẻ', nameEn: 'Medicine and healthcare', ipa: '/ˈmedsn/', color: '#dc2626', stages: [0], descVi: 'Bác sĩ, dược sĩ, điều dưỡng chẩn đoán, điều trị, phòng bệnh dựa trên sinh lí hệ cơ quan, miễn dịch, hormone.', descEn: 'Doctors, pharmacists and nurses diagnose, treat and prevent disease.' },
  { id: 'lab_tech', nameVi: 'Kĩ thuật viên xét nghiệm', nameEn: 'Laboratory technician', ipa: '/ləˈbɒrətri tekˈnɪʃn/', color: '#7c3aed', stages: [0], descVi: 'Xét nghiệm mẫu máu, dịch cơ thể chính xác hỗ trợ chẩn đoán; cần cẩn thận, an toàn sinh học.', descEn: 'Tests samples accurately to support diagnosis, with biosafety.' },
  { id: 'nutrition', nameVi: 'Chuyên gia dinh dưỡng', nameEn: 'Nutritionist', ipa: '/njuːˈtrɪʃənɪst/', color: '#f59e0b', stages: [0], descVi: 'Tư vấn khẩu phần ăn cân đối dựa trên trao đổi chất, nhu cầu dinh dưỡng theo tuổi, bệnh lí.', descEn: 'Advises balanced diets based on metabolism and health needs.' },
  { id: 'veterinary', nameVi: 'Thú y, chăn nuôi', nameEn: 'Veterinary and livestock', ipa: '/ˈvetrɪnəri/', color: '#0284c7', stages: [1], descVi: 'Phòng trị bệnh, chọn giống, dinh dưỡng, điều khiển sinh sản vật nuôi; bảo vệ phúc lợi động vật.', descEn: 'Animal health, breeding, nutrition and reproduction in livestock.' },
  { id: 'agriculture', nameVi: 'Nông nghiệp, giống cây trồng', nameEn: 'Agriculture and crop breeding', ipa: '/ˈæɡrɪkʌltʃə/', color: '#16a34a', stages: [1], descVi: 'Ứng dụng quang hợp, nước khoáng, hormone, nhân giống để tăng năng suất, chất lượng cây trồng.', descEn: 'Applies plant physiology to raise crop yield and quality.' },
  { id: 'aquaculture', nameVi: 'Nuôi trồng thuỷ sản', nameEn: 'Aquaculture', ipa: '/ˈækwəkʌltʃə/', color: '#0ea5e9', stages: [1], descVi: 'Nuôi cá, tôm trong điều kiện kiểm soát nước, thức ăn, phòng bệnh và sinh sản nhân tạo.', descEn: 'Raises fish and shrimp with controlled water, feed and breeding.' },
  { id: 'biotechnology', nameVi: 'Công nghệ sinh học', nameEn: 'Biotechnology', ipa: '/ˌbaɪəʊtekˈnɒlədʒi/', color: '#db2777', stages: [2], descVi: 'Sản xuất vaccine, thuốc, chế phẩm sinh học, nuôi cấy mô, chẩn đoán phân tử, giống mới.', descEn: 'Produces vaccines, medicines, tissue culture and molecular diagnostics.' },
  { id: 'conservation', nameVi: 'Môi trường, bảo tồn', nameEn: 'Environment and conservation', ipa: '/ˌkɒnsəˈveɪʃn/', color: '#65a30d', stages: [2], descVi: 'Theo dõi quần thể, bảo vệ nơi sống, hỗ trợ sinh sản loài quý hiếm, quản lí khu bảo tồn.', descEn: 'Monitors populations and protects habitats and endangered species.' },
  { id: 'education_research', nameVi: 'Giáo dục, nghiên cứu', nameEn: 'Education and research', ipa: '/ˌedʒuˈkeɪʃn/', color: '#b45309', stages: [3], descVi: 'Giáo viên, giảng viên, nhà nghiên cứu truyền đạt kiến thức và khám phá cơ chế sống mới.', descEn: 'Teachers and researchers share knowledge and discover new mechanisms.' },
  { id: 'ethics_orientation', nameVi: 'Đạo đức và định hướng nghề', nameEn: 'Ethics and career orientation', ipa: '/ˈeθɪks/', color: '#64748b', stages: [3], descVi: 'Trung thực số liệu, an toàn sinh học, bảo mật thông tin; tự đánh giá, trải nghiệm, lập kế hoạch học tập.', descEn: 'Honesty, biosafety and confidentiality; self-assessment and study planning.' },
];

const Scene: ModelDef['Scene'] = ({ t }) => {
  const w = (i: number) => kf(t, [0,1,2,3].map(k => k === i ? 1 : 0));
  return (<group>
    <Damp exact s={w(0)}>
      <WorkRoom kind="clinic">
        <Part id="medicine">
          <HeartGLB offset={[-3.05, -.55, .25]} scale={15} beatAmp={.045} />
          <StethoscopeReal p={[-1.35, -1.25, .85]} s={.72} />
          <BPMonitorReal p={[.15, -.72, .55]} s={.62} />
        </Part>
        <Part id="lab_tech">
          <MicroscopeReal p={[2.15, -.72, .55]} s={.92} />
          <PetriReal p={[3.55, -1.42, .9]} s={.58} />
        </Part>
        <Part id="nutrition"><RectChart p={[-3.05, 1.55, -1.72]} s={.62} vals={[.55, .85, .65, .4]} labels={['đạm', 'rau', 'quả', 'muối']} /></Part>
      </WorkRoom>
      <Label id="medicine" p={[-3.15, .85, .95]} anchor={[-3.05, -.25, .7]} />
      <Label id="lab_tech" p={[3.15, .95, .95]} anchor={[2.25, -.15, .7]} />
      <Label id="nutrition" p={[-.75, 2.75, .95]} anchor={[-2.4, 1.75, -.6]} onlySelected />
    </Damp>
    <Damp exact s={w(1)}>
      <WorkRoom kind="farm">
        <SoilBlock p={[-2.35, -2.18, .55]} w={4.6} h={.85} d={1.25} grains={240} />
        <Part id="agriculture">
          <PlantReal p={[-3.65, -1.72, .55]} s={.72} soil={false} leaves={8} seed={91} />
          <PlantReal p={[-2.35, -1.72, .65]} s={.62} soil={false} leaves={6} seed={92} />
          <PlantReal p={[-1.05, -1.72, .55]} s={.78} soil={false} leaves={9} seed={93} />
        </Part>
        <Part id="aquaculture"><group position={[2.55, -.55, .15]} scale={.36}><WaterTank p={[0, 0, 0]} /></group></Part>
        <Part id="veterinary">
          <SyringeReal p={[.65, -.78, .95]} s={.62} rot={[0, 0, .55]} />
          <VaccineVial p={[.05, -1.12, .95]} s={.58} />
        </Part>
      </WorkRoom>
      <Label id="agriculture" p={[-2.65, .75, .95]} anchor={[-2.35, -.85, .75]} />
      <Label id="veterinary" p={[.55, .95, .95]} anchor={[.55, -.55, .95]} />
      <Label id="aquaculture" p={[3.45, 1.15, .95]} anchor={[2.65, -.25, .65]} />
    </Damp>
    <Damp exact s={w(2)}>
      <WorkRoom kind="lab">
        <Part id="biotechnology">
          <DnaHelix p={[-3.15, -.35, .45]} s={.82} />
          <GlassFlask p={[-1.35, -1.18, .75]} s={.9} liquidC="#22c55e" />
          <PetriReal p={[.15, -1.42, .95]} s={.68} />
          <GlassBeaker p={[1.35, -1.22, .7]} s={.78} />
          <MicroscopeReal p={[2.65, -.72, .55]} s={.88} />
        </Part>
        <Part id="conservation">
          <SoilBlock p={[3.85, -2.28, .65]} w={1.35} h={.65} d={1.0} grains={90} />
          <PlantReal p={[3.85, -1.9, .65]} s={.58} soil={false} leaves={8} seed={97} />
        </Part>
      </WorkRoom>
      <Label id="biotechnology" p={[-2.15, 1.35, .95]} anchor={[-2.2, .25, .75]} />
      <Label id="conservation" p={[3.65, .75, .95]} anchor={[3.85, -1.15, .8]} />
    </Damp>
    <Damp exact s={w(3)}>
      <WorkRoom kind="class">
        <Part id="education_research">
          <RectChart p={[-2.75, 1.55, -1.72]} s={.72} vals={[.4, .62, .8, .95]} labels={['học', 'hỏi', 'làm', 'nghiên cứu']} />
          <MicroscopeReal p={[-1.65, -.72, .55]} s={.9} />
          <PetriReal p={[-.15, -1.42, .95]} s={.62} />
          <PlantReal p={[1.25, -1.58, .65]} s={.62} soil={false} leaves={7} seed={99} />
          <SoilBlock p={[1.25, -2.25, .65]} w={1.25} h={.6} d={.95} grains={80} />
        </Part>
        <Part id="ethics_orientation">
          <Tag p={[3.05, .55, .9]} tone="amber">trung thực số liệu</Tag>
          <Tag p={[3.05, -.25, .9]} tone="emerald">an toàn sinh học</Tag>
          <Tag p={[3.05, -1.05, .9]} tone="sky">chọn nghề theo năng lực + sở thích</Tag>
        </Part>
      </WorkRoom>
      <Label id="education_research" p={[-1.35, 1.25, .95]} anchor={[-1.65, -.1, .75]} />
      <Label id="ethics_orientation" p={[3.35, 1.55, .95]} anchor={[3.05, .55, .9]} />
    </Damp>
  </group>);
};

const def: ModelDef = {
  id: 'b11_m29_organismal_biology_careers',
  titleVi: 'Ngành nghề liên quan đến sinh học cơ thể',
  titleEn: 'Careers Related to Organismal Biology',
  source: 'SGK Sinh học 11 KNTT – Bài 29',
  parts,
  stages: [
    { titleVi: 'Y dược và xét nghiệm', titleEn: 'Medicine and laboratory work', descVi: 'Bác sĩ, dược sĩ, điều dưỡng, kĩ thuật viên xét nghiệm và chuyên gia dinh dưỡng chăm sóc sức khoẻ người.', descEn: 'Healthcare and laboratory careers apply body physiology.' },
    { titleVi: 'Thú y, nông nghiệp, thuỷ sản', titleEn: 'Veterinary, agriculture and aquaculture', descVi: 'Chăm sóc vật nuôi, cây trồng, cá tôm bằng kiến thức sinh lí, dinh dưỡng, sinh sản và phòng bệnh.', descEn: 'Livestock, crops and aquatic animals need physiology and breeding knowledge.' },
    { titleVi: 'Công nghệ sinh học và bảo tồn', titleEn: 'Biotechnology and conservation', descVi: 'Vaccine, nuôi cấy mô, công nghệ gen, chẩn đoán phân tử và bảo tồn loài quý, môi trường sống.', descEn: 'Vaccines, tissue culture, gene technology and species conservation.' },
    { titleVi: 'Giáo dục, nghiên cứu, định hướng', titleEn: 'Education, research and orientation', descVi: 'Dạy học, nghiên cứu cơ chế sống; định hướng nghề bằng tự đánh giá, tìm hiểu, trải nghiệm, đạo đức nghề.', descEn: 'Teaching and research, with ethical career orientation.' },
  ],
  Scene,
  camera: [0, 0.3, 9.8],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
};
export default def;
