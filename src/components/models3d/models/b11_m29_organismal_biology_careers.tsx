import React from 'react';
import { ModelDef, Part, Label, Tube, Flow, Tag, Arrow, Damp, kf } from '../engine';
import { MicroscopeReal, PetriReal, DnaHelix, BarChartReal, DiagramSheet } from '../kits/c4';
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
      <LabBench />
      <Part id="medicine">
        <HeartGLB offset={[-2.9, .55, 0]} scale={1.15} beatAmp={.05} />
        <StethoscopeReal p={[-1.15, .15, .55]} s={.95} />
        <BPMonitorReal p={[.75, -.55, .35]} s={.95} />
      </Part>
      <Part id="lab_tech">
        <MicroscopeReal p={[2.65, -.35, .3]} s={1.15} />
        <PetriReal p={[3.7, -1.75, .7]} s={.72} />
      </Part>
      <Part id="nutrition"><BarChartReal p={[-3.35, -1.35, .35]} s={.72} vals={[.55, .85, .65, .4]} /></Part>
      <Label id="medicine" p={[-2.9, 2.65, .9]} anchor={[-2.9, 1.25, .6]} />
      <Label id="lab_tech" p={[3.15, 2.45, .9]} anchor={[2.75, .75, .6]} />
      <Label id="nutrition" p={[-3.4, .55, .9]} anchor={[-3.35, -.85, .6]} onlySelected />
    </Damp>
    <Damp exact s={w(1)}>
      <SoilBlock p={[-1.9, -2.8, -.3]} w={5.2} h={1.4} d={1.1} grains={280} />
      <Part id="agriculture">
        <PlantReal p={[-3.15, -1.95, 0]} s={.95} soil={false} leaves={8} seed={91} />
        <PlantReal p={[-1.55, -1.95, .15]} s={.78} soil={false} leaves={6} seed={92} />
        <PlantReal p={[-.15, -1.95, 0]} s={1.05} soil={false} leaves={9} seed={93} />
      </Part>
      <Part id="aquaculture"><WaterTank p={[2.75, -.35, -.55]} /></Part>
      <Part id="veterinary">
        <SyringeReal p={[1.15, 1.25, .8]} s={.85} rot={[0, 0, .7]} />
        <VaccineVial p={[.35, .75, .8]} s={.8} />
        <Tag p={[2.75, 2.35, .8]} tone="sky">thuỷ sản: nước · oxy · thức ăn</Tag>
      </Part>
      <Label id="veterinary" p={[.7, 2.75, .9]} anchor={[.85, 1.35, .8]} />
      <Label id="agriculture" p={[-2.2, 1.65, .9]} anchor={[-1.7, -.55, .6]} />
      <Label id="aquaculture" p={[3.55, -2.65, .9]} anchor={[2.9, -1.2, .6]} onlySelected />
    </Damp>
    <Damp exact s={w(2)}>
      <LabBench />
      <Part id="biotechnology">
        <DnaHelix p={[-2.85, .35, .3]} s={1.05} />
        <GlassFlask p={[-.85, -.95, .5]} s={1.15} liquidC="#22c55e" />
        <PetriReal p={[.75, -1.8, .75]} s={.85} />
        <GlassBeaker p={[1.85, -1.25, .45]} s={.95} />
      </Part>
      <Part id="conservation">
        <PlantReal p={[3.35, -1.95, -.1]} s={1.05} soil={false} leaves={9} seed={97} />
        <Tag p={[3.3, 1.55, .8]} tone="emerald">bảo tồn đa dạng sinh học</Tag>
      </Part>
      <Label id="biotechnology" p={[-2.2, 2.8, .9]} anchor={[-2.2, 1.35, .7]} />
      <Label id="conservation" p={[3.4, 2.55, .9]} anchor={[3.35, -.4, .6]} />
    </Damp>
    <Damp exact s={w(3)}>
      <Part id="education_research">
        <DiagramSheet kind="systems" p={[-2.5, .1, 0]} s={1.05} />
        <MicroscopeReal p={[.55, -.55, .35]} s={1.05} />
        <BarChartReal p={[2.75, .75, .15]} s={.95} vals={[.4, .62, .8, .95]} />
      </Part>
      <Part id="ethics_orientation">
        <Tag p={[2.75, -1.35, .8]} tone="amber">đạo đức nghề · an toàn sinh học</Tag>
        <Tag p={[2.75, -2.05, .8]} tone="sky">chọn nghề theo năng lực + sở thích</Tag>
      </Part>
      <Label id="education_research" p={[-2.8, 2.75, .9]} anchor={[-2.5, 1.35, .5]} />
      <Label id="ethics_orientation" p={[3.35, 2.6, .9]} anchor={[2.85, 1.45, .6]} onlySelected />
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
