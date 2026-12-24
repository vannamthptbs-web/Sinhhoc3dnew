import React from 'react';
import { ModelDef, Part, Label, Tag, Damp, BoxM, kf } from '../engine';
import { RealAnimal } from '../kits/animals-real';
import { Meadow, RealPlant } from '../kits/canh-that';
import { WaterTank } from '../kits/phat-trien';
import { BeanPot, CornEar, CornPlant } from '../kits/sinh-thai3';
import { BloodTube, GenePiece, LabMicroscope, Clipboard } from '../kits/nst2';
import { Bench, Beaker, Banana } from '../kits/thi-nghiem';
import { TomatoFruit } from '../kits/nang-cap';
import { SyringeReal, VaccineVial } from '../kits/c1c';
import { StethoscopeReal, BPMonitorReal } from '../kits/c1b';
import { HeartGLB } from '../kits/organ';
import { AgarPlate } from '../kits/c5-bai05';

const parts: ModelDef['parts'] = [
  { id: 'medicine', nameVi: 'Y dược, chăm sóc sức khoẻ', nameEn: 'Medicine and healthcare', ipa: '/ˈmedsn ənd ˈhelθkeə/', color: '#dc2626', stages: [0], descVi: 'Bác sĩ, dược sĩ, điều dưỡng chẩn đoán, điều trị, phòng bệnh dựa trên sinh lí hệ cơ quan, miễn dịch, hormone.', descEn: 'Doctors, pharmacists and nurses diagnose, treat and prevent disease.' },
  { id: 'lab_tech', nameVi: 'Kĩ thuật viên xét nghiệm', nameEn: 'Laboratory technician', ipa: '/ləˈbɒrətri tekˈnɪʃn/', color: '#7c3aed', stages: [0], descVi: 'Xét nghiệm mẫu máu, dịch cơ thể chính xác hỗ trợ chẩn đoán; cần cẩn thận, an toàn sinh học.', descEn: 'Tests samples accurately to support diagnosis, with biosafety.' },
  { id: 'nutrition', nameVi: 'Chuyên gia dinh dưỡng', nameEn: 'Nutritionist', ipa: '/njuːˈtrɪʃənɪst/', color: '#f59e0b', stages: [0], descVi: 'Tư vấn khẩu phần ăn cân đối dựa trên trao đổi chất, nhu cầu dinh dưỡng theo tuổi, bệnh lí.', descEn: 'Advises balanced diets based on metabolism and health needs.' },
  { id: 'veterinary', nameVi: 'Thú y, chăn nuôi', nameEn: 'Veterinary and livestock', ipa: '/ˈvetrɪnəri ənd ˈlaɪvstɒk/', color: '#0284c7', stages: [1], descVi: 'Phòng trị bệnh, chọn giống, dinh dưỡng, điều khiển sinh sản vật nuôi; bảo vệ phúc lợi động vật.', descEn: 'Animal health, breeding, nutrition and reproduction in livestock.' },
  { id: 'agriculture', nameVi: 'Nông nghiệp, giống cây trồng', nameEn: 'Agriculture and crop breeding', ipa: '/ˈæɡrɪkʌltʃə ənd ˈkrɒp ˈbriːdɪŋ/', color: '#16a34a', stages: [1], descVi: 'Ứng dụng quang hợp, nước khoáng, hormone, nhân giống để tăng năng suất, chất lượng cây trồng.', descEn: 'Applies plant physiology to raise crop yield and quality.' },
  { id: 'aquaculture', nameVi: 'Nuôi trồng thuỷ sản', nameEn: 'Aquaculture', ipa: '/ˈækwəkʌltʃə/', color: '#0ea5e9', stages: [1], descVi: 'Nuôi cá, tôm trong điều kiện kiểm soát nước, thức ăn, phòng bệnh và sinh sản nhân tạo.', descEn: 'Raises fish and shrimp with controlled water, feed and breeding.' },
  { id: 'biotechnology', nameVi: 'Công nghệ sinh học', nameEn: 'Biotechnology', ipa: '/ˌbaɪəʊtekˈnɒlədʒi/', color: '#db2777', stages: [2], descVi: 'Sản xuất vaccine, thuốc, chế phẩm sinh học, nuôi cấy mô, chẩn đoán phân tử, giống mới.', descEn: 'Produces vaccines, medicines, tissue culture and molecular diagnostics.' },
  { id: 'conservation', nameVi: 'Môi trường, bảo tồn', nameEn: 'Environment and conservation', ipa: '/ɪnˈvaɪrənmənt ənd ˌkɒnsəˈveɪʃn/', color: '#65a30d', stages: [2], descVi: 'Theo dõi quần thể, bảo vệ nơi sống, hỗ trợ sinh sản loài quý hiếm, quản lí khu bảo tồn.', descEn: 'Monitors populations and protects habitats and endangered species.' },
  { id: 'education_research', nameVi: 'Giáo dục, nghiên cứu', nameEn: 'Education and research', ipa: '/ˌedjʊˈkeɪʃən ənd rɪˈsɜːtʃ/', color: '#b45309', stages: [3], descVi: 'Giáo viên, giảng viên, nhà nghiên cứu truyền đạt kiến thức và khám phá cơ chế sống mới.', descEn: 'Teachers and researchers share knowledge and discover new mechanisms.' },
  { id: 'ethics_orientation', nameVi: 'Đạo đức và định hướng nghề', nameEn: 'Ethics and career orientation', ipa: '/ˈeθɪks ənd kəˈrɪə ˌɔːrɪənˈteɪʃən/', color: '#64748b', stages: [3], descVi: 'Trung thực số liệu, an toàn sinh học, bảo mật thông tin; tự đánh giá, trải nghiệm, lập kế hoạch học tập.', descEn: 'Honesty, biosafety and confidentiality; self-assessment and study planning.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  return (
    <group>
      <Damp exact s={w(0)}>
        <Bench p={[0, -1.68, 0]} w={10.6} d={2.8} />
        <Part id="medicine"><HeartGLB scale={11} offset={[-4.0, -0.55, 0]} beatAmp={0.04} /><BoxM p={[-2.35, -1.5, -0.35]} s={[1.5, 0.32, 0.9]} c="#7d2f38" /><BoxM p={[-2.35, -1.5, -0.33]} s={[1.44, 0.24, 0.92]} c="#efe7d6" /><StethoscopeReal p={[-2.2, -1.3, 0.05]} s={0.75} rot={[-1.22, 0, 0]} /><BPMonitorReal p={[-0.75, -0.72, -0.1]} s={0.85} /></Part>
        <Part id="lab_tech"><LabMicroscope p={[1.05, -0.12, 0]} s={0.98} rot={[0, 0.45, 0]} /><BloodTube p={[2.25, -0.75, 0.35]} s={0.62} /><BloodTube p={[2.7, -0.75, 0.25]} s={0.62} cap="#c0392b" spun={false} /></Part>
        <Part id="nutrition"><group position={[4.25, -1.1, 0.25]} rotation={[-0.1, 0.4, 0]}><Banana s={0.8} /></group><TomatoFruit p={[3.65, -1.28, 0.75]} s={0.8} /><TomatoFruit p={[4.35, -1.3, 0.95]} s={0.72} ripe={0.8} rot={[0.3, 0, 0.3]} /><CornEar p={[4.85, -1.35, 0.6]} len={0.95} s={0.72} rot={[0, 0.3, 1.45]} /></Part>
        <Tag show={stage === 0} p={[0, -2.45, 0.8]} tone="slate">Hiểu cơ thể hoạt động thế nào thì mới chẩn đoán, chữa bệnh, tư vấn ăn uống được</Tag>
        <Label id="medicine" p={[-3.4, 1.9, 0.9]} anchor={[-3.9, 0.2, 0.4]} /><Label id="lab_tech" p={[1.2, 2.35, 0.9]} anchor={[0.95, 1.1, 0.4]} /><Label id="nutrition" p={[4.3, 1.2, 0.9]} anchor={[4.3, -0.6, 0.6]} />
      </Damp>
      <Damp exact s={w(1)}>
        <Meadow p={[-0.6, -1.75, 0]} w={7.4} d={3} grass={1100} len={0.12} />
        <Part id="veterinary"><RealAnimal id="cow" size={2.9} position={[-0.45, -1.7, -0.2]} rotation={[0, 0.2, 0]} /><SyringeReal p={[1.25, 0.6, 0.7]} s={0.55} rot={[0, 0, 0.9]} /></Part>
        <Part id="agriculture">{[-4.0, -3.45, -2.9].map((x, i) => <CornPlant key={x} p={[x, -1.72, i % 2 ? 0.45 : -0.35]} h={2.7} ear={0.6} seed={i + 2} />)}</Part>
        <Part id="aquaculture"><WaterTank p={[4.1, -1.6, 0]} w={2.9} h={2.2} d={1.7} level={0.88} /><RealAnimal id="fish" size={1.25} position={[3.9, -0.75, 0.2]} /><RealAnimal id="fish" size={1.1} position={[4.35, -0.2, -0.25]} rotation={[0, 3.0, 0]} /></Part>
        <Tag show={stage === 1} p={[0.4, -2.45, 0.8]} tone="slate">Trồng trọt, chăn nuôi, thuỷ sản đều dựa trên sinh lí cây trồng và vật nuôi</Tag>
        <Label id="agriculture" p={[-3.5, 2.6, 0.9]} anchor={[-3.4, 1.1, 0.4]} /><Label id="veterinary" p={[0.2, 2.35, 0.9]} anchor={[0.0, 0.4, 0.4]} /><Label id="aquaculture" p={[4.1, 1.75, 0.9]} anchor={[4.0, -0.3, 0.5]} />
      </Damp>
      <Damp exact s={w(2)}>
        <Bench p={[-2.55, -1.68, 0]} w={5.6} d={2.8} />
        <Part id="biotechnology"><GenePiece p={[-4.1, 0.75, 0]} len={2.2} s={0.95} rot={[0, 0, 0.5]} r={0.2} /><Beaker p={[-4.2, -1.6, 0.3]} s={0.85} level={0.5} c="#8fc9a0" /><AgarPlate p={[-2.75, -1.45, 0.5]} s={0.62} /><LabMicroscope p={[-1.25, -0.12, 0]} s={0.98} rot={[0, 0.45, 0]} /><VaccineVial p={[-3.3, -1.1, -0.3]} s={0.62} /></Part>
        <Part id="conservation"><Meadow p={[2.95, -1.65, 0]} w={4.6} d={3} grass={800} len={0.16} /><RealPlant id="oak" h={3.4} p={[3.9, -1.62, -0.6]} rotY={0.4} /><RealAnimal id="deer" size={2.1} position={[2.1, -1.6, 0.3]} rotation={[0, Math.PI, 0]} /></Part>
        <Tag show={stage === 2} p={[0, -2.45, 0.8]} tone="slate">Tạo vaccine, thuốc, giống mới; theo dõi và bảo vệ loài, nơi sống</Tag>
        <Label id="biotechnology" p={[-2.6, 2.4, 0.9]} anchor={[-3.8, 1.0, 0.3]} /><Label id="conservation" p={[1.8, 2.5, 0.9]} anchor={[2.3, -0.1, 0.4]} />
      </Damp>
      <Damp exact s={w(3)}>
        <Bench p={[-2.2, -1.68, 0]} w={5.6} d={2.8} />
        <Part id="education_research"><LabMicroscope p={[-3.9, -0.12, 0]} s={0.98} rot={[0, 0.45, 0]} /><BeanPot p={[-2.35, -1.6, 0]} state="good" h={1.6} s={1.0} /><Beaker p={[-0.7, -1.6, 0.2]} s={0.85} level={0.45} c="#9cc9e6" /></Part>
        <Part id="ethics_orientation"><Clipboard p={[2.9, 0.15, 0]} s={1.25} k="b29-kh" title="KẾ HOẠCH CỦA EM" rows={['Nghề em quan tâm', 'Năng lực, sở thích của em', 'Môn học cần giỏi', 'Việc em làm trong năm nay']} /></Part>
        <Tag show={stage === 3} p={[-2.2, -2.45, 0.8]} tone="slate">Dạy học, nghiên cứu: trung thực số liệu, an toàn sinh học</Tag><Tag show={stage === 3} p={[2.9, -2.45, 0.8]} tone="amber">Dòng trống để em tự điền</Tag>
        <Label id="education_research" p={[-2.6, 2.3, 0.9]} anchor={[-3.8, 1.0, 0.4]} /><Label id="ethics_orientation" p={[4.9, 2.6, 0.9]} anchor={[3.8, 1.7, 0.2]} />
      </Damp>
    </group>
  );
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
