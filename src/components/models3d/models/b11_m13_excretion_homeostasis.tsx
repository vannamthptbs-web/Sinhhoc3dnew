import React from 'react';
import { ModelDef, Part, Label, Flow, Tag, Arrow, Damp, kf } from '../engine';
import { Mol } from './b11_shared';
import {
  UrinaryGLB, EndocrineGLB, HypothalamusPituitaryGLB, NephronReal, GlomerulusBig,
  Mass, Tube1, Granules, innerGranules, NEPHRON_FLOW, V3,
} from '../kits/c1c';

const parts: ModelDef['parts'] = [
  { id: 'kidney', nameVi: 'Thận', nameEn: 'Kidney', ipa: '/ˈkɪdni/', color: '#be123c', stages: [0], descVi: 'Thận lọc máu tạo nước tiểu, điều hoà nước, muối, pH; mỗi thận khoảng một triệu nephron.', descEn: 'Kidneys filter blood and regulate water, salts and pH.' },
  { id: 'homeostasis', nameVi: 'Cân bằng nội môi', nameEn: 'Homeostasis', ipa: '/ˌhəʊmiəˈsteɪsɪs/', color: '#0f766e', stages: [0, 3], descVi: 'Giữ nhiệt độ, pH, áp suất thẩm thấu, glucose, ion trong máu ổn định cho tế bào.', descEn: 'Keeping internal conditions stable.' },
  { id: 'nephron', nameVi: 'Nephron', nameEn: 'Nephron', ipa: '/ˈnefrɒn/', color: '#f59e0b', stages: [0, 1, 2], descVi: 'Đơn vị thận gồm cầu thận, nang Bowman, ống lượn gần, quai Henle, ống lượn xa, ống góp.', descEn: 'The functional unit of the kidney.' },
  { id: 'glomerulus', nameVi: 'Cầu thận và nang Bowman', nameEn: 'Glomerulus and Bowman capsule', ipa: '/ɡlɒˈmerjələs/', color: '#dc2626', stages: [1], descVi: 'Áp suất máu cao lọc nước, glucose, ion, urea qua cầu thận; protein lớn, tế bào máu ở lại.', descEn: 'High pressure filters water and small solutes.' },
  { id: 'filtrate', nameVi: 'Dịch lọc đầu tiên', nameEn: 'Initial filtrate', ipa: '/ˈfɪltreɪt/', color: '#38bdf8', stages: [1], descVi: 'Dịch lọc chứa chất cần thiết lẫn chất thải, sẽ được tái hấp thu và bài tiết tiếp ở ống thận.', descEn: 'Filtrate contains useful substances and wastes.' },
  { id: 'reabsorption', nameVi: 'Tái hấp thu ở ống thận', nameEn: 'Reabsorption', ipa: '/ˌriːəbˈzɔːpʃn/', color: '#16a34a', stages: [2], descVi: 'Glucose, amino acid, phần lớn nước, Na⁺ được tái hấp thu trở lại máu ở ống lượn gần, quai Henle.', descEn: 'Useful substances return to blood.' },
  { id: 'secretion', nameVi: 'Bài tiết ở ống thận', nameEn: 'Tubular secretion', ipa: '/sɪˈkriːʃn/', color: '#7c3aed', stages: [2], descVi: 'H⁺, K⁺, chất độc, thuốc được bài tiết thêm vào dịch ống thận, điều hoà pH.', descEn: 'H⁺, K⁺ and toxins are secreted into the tubule.' },
  { id: 'urine', nameVi: 'Nước tiểu và bàng quang', nameEn: 'Urine and bladder', ipa: '/ˈjʊərɪn/', color: '#d97706', stages: [2], descVi: 'Nước tiểu chính thức theo ống dẫn xuống bàng quang, thải qua niệu đạo.', descEn: 'Urine collects in the bladder.' },
  { id: 'adh', nameVi: 'ADH điều hoà nước', nameEn: 'ADH and water balance', ipa: '/ˌeɪ diː ˈeɪtʃ/', color: '#0284c7', stages: [3], descVi: 'Vùng dưới đồi (FMA62008nsn) kích thích tuyến yên (FMA13889) tiết ADH: thiếu nước, ADH tăng tái hấp thu nước, nước tiểu ít, đặc; uống nhiều nước thì ngược lại.', descEn: 'The hypothalamus and pituitary release ADH to conserve water.' },
  { id: 'aldosterone', nameVi: 'Aldosterone điều hoà huyết áp', nameEn: 'Aldosterone', ipa: '/ælˈdɒstərəʊn/', color: '#ea580c', stages: [3], descVi: 'Tuyến trên thận (FMA15629) úp trên cực thận tiết aldosterone: huyết áp giảm, aldosterone tăng tái hấp thu Na⁺ và nước, nâng thể tích máu.', descEn: 'The adrenal gland releases aldosterone to retain sodium and water.' },
  { id: 'glucose_control', nameVi: 'Insulin – glucagon điều hoà glucose', nameEn: 'Insulin and glucagon', ipa: '/ˈɪnsjəlɪn/', color: '#db2777', stages: [3], descVi: 'Insulin hạ glucose máu sau ăn, glucagon nâng glucose máu khi đói.', descEn: 'Insulin lowers, glucagon raises blood glucose.' },
];

const Scene: ModelDef['Scene'] = ({ stage, t }) => {
  const w = (i: number) => kf(t, [0, 1, 2, 3].map(k => (k === i ? 1 : 0)));
  const nephronFlow = (p: V3, s: number): V3[] =>
    NEPHRON_FLOW.map(([x, y, z]) => [p[0] + x * s, p[1] + y * s, p[2] + z * s] as V3);
  return (
    <group>
      <Damp exact s={w(0)}>
        <Part id="kidney">
          {/* Hai thận thật HRA phóng gấp đôi (scale 10 → 20): thận trái
              bên phải màn hình, thận phải lật gương bên trái, rốn thận
              hướng vào giữa nơi động/tĩnh mạch chủ chạy dọc. Nhãn đặt
              ngoài hình thận, không che thận. */}
          <UrinaryGLB mode="kidney" scale={20} offset={[-0.5, 1.15, 0]} rotation={[0, -0.18, 0]} />
          <UrinaryGLB mode="kidney" scale={20} offset={[-2.6, 1.15, 0]} rotation={[0, -0.18, 0]} mirror />
          {/* Động mạch chủ (đỏ, lệch trái cơ thể) + tĩnh mạch chủ dưới
              (xanh, lệch phải cơ thể) giữa hai thận */}
          <Tube1 pts={[[-1.38, 3.0, -0.25], [-1.38, 1.6, -0.25], [-1.38, 0.2, -0.25], [-1.4, -1.25, -0.25]]}
            r={0.17} c="#b91c1c" c2="#dc2626" profile={u => 1.08 - u * 0.22} seg={64} radial={16} seed={61} rough={0.36} />
          <Tube1 pts={[[-1.74, 3.0, -0.18], [-1.74, 1.6, -0.18], [-1.74, 0.2, -0.18], [-1.72, -1.25, -0.18]]}
            r={0.19} c="#1d4ed8" c2="#2563eb" profile={u => 1.05 - u * 0.18} seg={64} radial={16} seed={62} rough={0.38} />
          {/* Chạc ba dưới: động mạch chậu chung / tĩnh mạch chậu chung */}
          <Tube1 pts={[[-1.4, -1.2, -0.25], [-1.15, -1.75, -0.22], [-0.92, -2.25, -0.2]]}
            r={0.11} c="#b91c1c" c2="#dc2626" profile={u => 1 - u * 0.3} seg={36} radial={13} seed={63} rough={0.36} />
          <Tube1 pts={[[-1.4, -1.2, -0.25], [-1.68, -1.75, -0.22], [-1.95, -2.25, -0.2]]}
            r={0.11} c="#b91c1c" c2="#dc2626" profile={u => 1 - u * 0.3} seg={36} radial={13} seed={64} rough={0.36} />
          <Tube1 pts={[[-1.72, -1.2, -0.18], [-1.45, -1.7, -0.15], [-1.2, -2.2, -0.12]]}
            r={0.125} c="#1d4ed8" c2="#2563eb" profile={u => 1 - u * 0.3} seg={36} radial={13} seed={65} rough={0.38} />
          <Tube1 pts={[[-1.72, -1.2, -0.18], [-2.0, -1.7, -0.15], [-2.28, -2.2, -0.12]]}
            r={0.125} c="#1d4ed8" c2="#2563eb" profile={u => 1 - u * 0.3} seg={36} radial={13} seed={66} rough={0.38} />
          {/* Mạch thận: động mạch thận từ động mạch chủ vào rốn thận,
              tĩnh mạch thận về tĩnh mạch chủ (tĩnh mạch thận trái bắt
              chéo trước động mạch chủ, động mạch thận phải đi sau tĩnh
              mạch chủ — đúng giải phẫu) */}
          <Tube1 pts={[[-1.38, 1.38, -0.12], [-1.12, 1.32, 0.08], [-0.92, 1.28, 0.24]]}
            r={0.085} c="#b91c1c" c2="#dc2626" profile={u => 1 - u * 0.25} seg={36} radial={12} seed={67} rough={0.36} />
          <Tube1 pts={[[-0.98, 1.04, 0.26], [-1.32, 0.94, 0.2], [-1.7, 0.96, 0.02]]}
            r={0.075} c="#2563eb" c2="#3b82f6" profile={u => 0.9 + u * 0.2} seg={40} radial={12} seed={68} rough={0.38} />
          <Tube1 pts={[[-1.42, 1.48, -0.38], [-1.85, 1.42, -0.34], [-2.18, 1.36, -0.08]]}
            r={0.085} c="#b91c1c" c2="#dc2626" profile={u => 1 - u * 0.25} seg={40} radial={12} seed={69} rough={0.36} />
          <Tube1 pts={[[-2.12, 1.06, 0.22], [-1.98, 1.0, 0.14], [-1.8, 0.98, 0.02]]}
            r={0.075} c="#2563eb" c2="#3b82f6" profile={u => 0.9 + u * 0.2} seg={32} radial={12} seed={70} rough={0.38} />
          <Flow path={[[-1.38, 2.85, 0.02], [-1.38, 1.9, 0.02], [-1.2, 1.45, 0.14], [-0.95, 1.3, 0.3]]} n={4} c="#fca5a5" r={0.055} speed={0.5} />
          <Flow path={[[-2.15, 1.08, 0.34], [-1.85, 1.02, 0.2], [-1.74, 1.6, 0.08], [-1.74, 2.7, 0.08]]} n={4} c="#93c5fd" r={0.055} speed={0.5} offset={0.3} />
          {/* Ống dẫn nước tiểu từ bể thận xuống bàng quang */}
          <Tube1 pts={[[-0.85, 0.78, 0.2], [-0.95, -0.35, 0.2], [-1.05, -1.25, 0.26], [-1.12, -1.68, 0.32]]}
            r={0.07} c="#d9a05f" c2="#e8bc7e" profile={u => 1.1 - u * 0.25} seg={56} radial={12} seed={71} rough={0.44} />
          <Tube1 pts={[[-2.25, 0.78, 0.2], [-2.15, -0.35, 0.2], [-2.05, -1.25, 0.26], [-1.98, -1.68, 0.32]]}
            r={0.07} c="#d9a05f" c2="#e8bc7e" profile={u => 1.1 - u * 0.25} seg={56} radial={12} seed={72} rough={0.44} />
          {/* partOverride kidney: bàng quang ở GĐ1 thuộc bộ phận thận
              (id urine chỉ hiện ở GĐ3, không ghi đè thì bàng quang ẩn).
              Phóng lớn (18→23), kéo dọc 1,25, đưa hẳn ra trước mạch chậu
              cho bàng quang đứng dáng, thấy rõ kèm nhãn có đường dẫn;
              ống dẫn nước tiểu đổ vào mặt sau-trên bàng quang. */}
          <group position={[-1.55, -1.92, 0.42]} scale={[1, 1.25, 1]}>
            <UrinaryGLB mode="bladder" scale={23} offset={[0, 0.3, 0]} rotation={[0, 0.1, 0]} partOverride="kidney" />
          </group>
          <Tube1 pts={[[-0.62, -1.95, 0.55], [-0.38, -1.95, 0.55]]}
            r={0.02} c="#d97706" c2="#d97706" seg={8} radial={8} seed={73} rough={0.5} />
          <Tag show={stage === 0} p={[-1.56, 3.28, 0]} tone="rose">Động mạch chủ · tĩnh mạch chủ</Tag>
          <Tag show={stage === 0} p={[0.12, -1.15, 0]} tone="amber">Ống dẫn nước tiểu</Tag>
          <Tag show={stage === 0} p={[-0.05, -1.95, 0]} tone="amber">Bàng quang</Tag>
        </Part>
        <Part id="nephron">
          <NephronReal p={[2.95, 0.05, 0]} s={0.72} />
          <Flow path={nephronFlow([2.95, 0.05, 0], 0.72)} n={8} c="#e0f2fe" r={0.05} speed={0.16} />
          <Tag show={stage === 0} p={[2.95, -1.8, 0]} tone="amber">~1 triệu nephron / thận</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(1)}>
        <Part id="glomerulus">
          <GlomerulusBig p={[-1.65, 0.1, 0]} s={1.02} />
          <Tag show={stage === 1} p={[-3.7, 2.2, 0]} tone="rose">Máu vào áp suất cao</Tag>
          <Tag show={stage === 1} p={[0.55, 2.35, 0]} tone="sky">Protein, tế bào máu ở lại</Tag>
        </Part>
        <Part id="filtrate">
          <Flow path={[[-1.3, -0.7, 0.95], [-0.7, -1.35, 1.0], [0.1, -1.55, 0.95], [0.95, -1.35, 0.9]]} n={5} c="#38bdf8" r={0.07} speed={0.45} />
          <Granules items={[
            { p: [-2.3, -1.55, 0.9], s: 1.4, c: '#38bdf8' }, { p: [-1.65, -1.8, 0.9], s: 1.4, c: '#f59e0b' },
            { p: [-1.0, -1.55, 0.9], s: 1.4, c: '#a78bfa' },
          ]} r={0.09} />
          <Tag show={stage === 1} p={[-1.15, -2.6, 0]} tone="sky">Nước · glucose · ion · urea qua màng lọc</Tag>
        </Part>
        <Part id="nephron">
          <NephronReal p={[2.95, 0.6, -0.1]} s={0.68} />
          <Flow path={nephronFlow([2.95, 0.6, -0.1], 0.68)} n={7} c="#e0f2fe" r={0.05} speed={0.18} />
          <Tag show={stage === 1} p={[2.95, -1.95, 0]} tone="amber">Dịch lọc vào ống lượn gần</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(2)}>
        <Part id="nephron">
          <NephronReal p={[-1.75, 0.05, 0]} s={1.0} />
          <Flow path={nephronFlow([-1.75, 0.05, 0], 1.0)} n={9} c="#e0f2fe" r={0.055} speed={0.16} />
          <Tag show={stage === 2} p={[-3.6, 2.0, 0]} tone="amber">Ống lượn gần</Tag>
          <Tag show={stage === 2} p={[-1.75, -2.65, 0]} tone="sky">Quai Henle</Tag>
          <Tag show={stage === 2} p={[0.55, 2.05, 0]} tone="sky">Ống lượn xa · ống góp</Tag>
        </Part>
        <Part id="reabsorption">
          <Tube1 pts={[[-3.3, 1.85, 0.75], [-2.0, 2.3, 0.85], [-0.6, 2.45, 0.8], [0.8, 2.3, 0.75]]}
            r={0.16} c="#c43a3a" c2="#e85a5a" profile={u => 0.85 + Math.sin(u * Math.PI) * 0.35} seg={56} radial={15} seed={71} />
          <Mol kind="glucose" p={[-2.5, 1.15, 0.95]} s={0.85} />
          <Flow path={[[-2.45, 0.85, 0.95], [-2.3, 1.5, 1.0], [-2.1, 2.1, 0.95]]} n={3} c="#16a34a" r={0.065} speed={0.45} />
          <Flow path={[[-1.9, -1.15, 0.9], [-1.7, -0.3, 0.95], [-1.5, 0.7, 0.9], [-1.25, 1.7, 0.9], [-1.0, 2.25, 0.85]]} n={5} c="#38bdf8" r={0.06} speed={0.45} offset={0.25} />
          <Tag show={stage === 2} p={[-0.85, 2.95, 0]} tone="emerald">Glucose, nước, Na⁺ về máu</Tag>
        </Part>
        <Part id="secretion">
          <Flow path={[[1.75, 1.7, 0.85], [1.3, 1.1, 0.9], [0.9, 0.6, 0.85]]} n={3} c="#7c3aed" r={0.065} speed={0.45} />
          <Granules items={[
            { p: [1.95, 1.9, 0.8], s: 1.6, c: '#7c3aed' }, { p: [2.3, 1.5, 0.8], s: 1.4, c: '#a78bfa' },
            { p: [1.6, 2.25, 0.8], s: 1.2, c: '#c4b5fd' },
          ]} r={0.09} />
          <Tag show={stage === 2} p={[2.15, 2.65, 0]} tone="sky">H⁺, K⁺, chất độc vào ống thận</Tag>
        </Part>
        <Part id="urine">
          <Tube1 pts={[[0.35, -1.7, 0.45], [1.35, -1.95, 0.5], [2.3, -1.7, 0.45], [2.92, -1.28, 0.42]]}
            r={0.14} c="#d9a05f" c2="#e8bc7e" profile={u => 0.9 + Math.sin(u * Math.PI) * 0.3} seg={52} radial={14} seed={72} />
          {/* Bàng quang thật HRA cắt gọn mặt trước (mặt phẳng z = 0,032 m
              gốc, xén thật từng tam giác): bỏ phần trước, mép cắt gọn
              theo thành thật, nước tiểu vàng nhạt trong suốt nằm trong lòng
              sau mặt cắt, mặt thoáng phẳng dưới vòm bàng quang. Kéo dọc
              1,22 cho bàng quang đứng dáng, không bẹp thành hình mắt. */}
          <group position={[3.55, -1.46, 0]} rotation={[0, 0.12, 0]} scale={[1, 1.22, 1]}>
            <UrinaryGLB mode="bladder" scale={27} offset={[0, 0.41, 0.1]} cropFrontZ={0.032} />
            <Mass p={[0, -0.12, -0.2]} r={0.62} c="#eec93f" c2="#f7e08a" s={[1.05, 0.55, 0.36]} seed={73} amp={0.04} o={0.5} rough={0.14} />
            <Mass p={[0, 0.18, -0.2]} r={0.62} c="#fde68a" c2="#f7e08a" s={[0.98, 0.14, 0.34]} seed={74} amp={0.03} o={0.55} rough={0.1} />
          </group>
          <Flow path={[[0.55, -1.6, 0.75], [1.5, -1.85, 0.8], [2.45, -1.6, 0.75], [3.05, -1.25, 0.72]]} n={4} c="#d97706" r={0.06} speed={0.45} />
          <Tag show={stage === 2} p={[3.55, -2.65, 0]} tone="amber">Bàng quang chứa nước tiểu</Tag>
        </Part>
      </Damp>

      <Damp exact s={w(3)}>
        <Part id="adh">
          {/* Vùng dưới đồi FMA62008nsn + tuyến yên FMA13889 thật
              BodyParts3D (pituitary.glb, cùng hệ toạ độ STL gốc):
              tuyến yên treo dưới-trước vùng dưới đồi, nối liền cuống
              yên đúng vị trí giải phẫu tương đối. */}
          <HypothalamusPituitaryGLB scale={0.82} offset={[-3.35, 1.42, 0]} rotation={[0, 0.35, 0]} />
          <NephronReal p={[-2.35, -1.25, -0.1]} s={0.56} />
          <Flow path={[[-3.2, 0.45, 0.7], [-2.85, -0.35, 0.75], [-2.6, -1.05, 0.7]]} n={3} c="#0284c7" r={0.06} speed={0.45} />
          <Tag show={stage === 3} p={[-3.35, 2.72, 0]} tone="sky">Vùng dưới đồi → tuyến yên tiết ADH</Tag>
          <Tag show={stage === 3} p={[-2.35, -2.75, 0]} tone="sky">Thiếu nước: tái hấp thu nước · nước tiểu ít, đặc</Tag>
        </Part>
        <Part id="aldosterone">
          <UrinaryGLB mode="kidneyCut" scale={19} offset={[0.35, -0.85, -0.1]} rotation={[0, -0.5, 0]} partOverride="aldosterone" />
          {/* Tuyến trên thận phải FMA15629 thật BodyParts3D, lật gương
              úp lên cực trên thận trái cắt dọc: đáy tuyến ôm cực thận,
              đỉnh hướng lên, mặt trước hơi xoay về người xem. */}
          <EndocrineGLB mode="adrenal" scale={21} offset={[0.32, 0.42, 0.18]} rotation={[0, -0.35, -0.08]} mirror />
          <Flow path={[[0.45, 0.15, 0.7], [0.55, -0.45, 0.75], [0.7, -1.0, 0.7]]} n={3} c="#ea580c" r={0.06} speed={0.45} />
          <Arrow a={[1.65, -1.85, 0.6]} b={[1.65, -1.0, 0.6]} c="#ea580c" r={0.048} />
          <Tag show={stage === 3} p={[0.35, 1.28, 0]} tone="amber">Tuyến trên thận tiết aldosterone</Tag>
          <Tag show={stage === 3} p={[0.85, -2.75, 0]} tone="amber">Giữ Na⁺, nước → huyết áp tăng lại</Tag>
        </Part>
        <Part id="glucose_control">
          <UrinaryGLB mode="pancreas" scale={19} offset={[3.15, 1.15, 0]} rotation={[0, -0.2, 0]} />
          <group position={[3.15, 1.15, 0.72]}>
            <Granules items={innerGranules(24, 0.6, ['#f9a8d4', '#f472b6', '#fbcfe8'], 82, 0.7, 1.3)} r={0.06} />
          </group>
          <Mol kind="glucose" p={[2.55, -0.35, 0.7]} s={0.95} />
          <Mol kind="glucose" p={[3.75, -0.55, 0.7]} s={0.8} />
          <Flow path={[[3.0, 0.55, 0.7], [2.8, 0.05, 0.75], [2.62, -0.28, 0.72]]} n={3} c="#db2777" r={0.06} speed={0.45} />
          <Tag show={stage === 3} p={[3.15, 2.35, 0]} tone="rose">Tuỵ: insulin · glucagon</Tag>
          <Tag show={stage === 3} p={[3.15, -1.5, 0]} tone="rose">Sau ăn insulin hạ glucose</Tag>
          <Tag show={stage === 3} p={[3.15, -2.3, 0]} tone="amber">Khi đói glucagon nâng glucose</Tag>
        </Part>
      </Damp>

      <Label id="kidney" p={[-4.15, 2.6, 0]} anchor={[-3.05, 1.95, 0.6]} />
      <Label id="homeostasis" p={[kf(t, [-1.56, 5.6, 5.6, 0.35]), kf(t, [3.85, 0, 0, 3.3]), 0]} anchor={[kf(t, [-1.56, 5.6, 5.6, 0.35]), kf(t, [3.0, 0, 0, 1.2]), 0.6]} onlySelected />
      <Label id="nephron" p={[kf(t, [2.95, 2.95, -1.75, 5.6]), kf(t, [2.45, 2.7, 2.9, 0]), 0]} anchor={[kf(t, [1.83, 2.55, -2.95, 5.6]), kf(t, [0.85, 1.95, 1.85, 0]), 0.75]} onlySelected />
      <Label id="glomerulus" p={[-1.65, 2.95, 0]} anchor={[-1.75, 1.55, 0.9]} />
      <Label id="filtrate" p={[1.15, -2.6, 0]} anchor={[0.6, -1.5, 0.85]} onlySelected />
      <Label id="reabsorption" p={[-3.9, 2.75, 0]} anchor={[-2.6, 2.05, 0.9]} onlySelected />
      <Label id="secretion" p={[3.35, 3.0, 0]} anchor={[2.05, 2.05, 0.85]} onlySelected />
      <Label id="urine" p={[4.55, -0.35, 0]} anchor={[3.85, -0.75, 0.8]} />
      <Label id="adh" p={[-4.5, 2.35, 0]} anchor={[-3.6, 1.95, 0.7]} onlySelected />
      <Label id="aldosterone" p={[0.35, 2.35, 0]} anchor={[0.35, 1.05, 0.7]} onlySelected />
      <Label id="glucose_control" p={[3.15, 3.0, 0]} anchor={[3.15, 1.8, 0.7]} onlySelected />
    </group>
  );
};

const def: ModelDef = {
  id: 'b11_m13_excretion_homeostasis',
  titleVi: 'Bài tiết và cân bằng nội môi',
  titleEn: 'Excretion and Homeostasis',
  source: 'SGK Sinh học 11 KNTT – Bài 13 · Tuyến trên thận, tuyến yên, vùng dưới đồi: BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International',
  parts,
  stages: [
    { titleVi: 'Thận và nephron', titleEn: 'Kidneys and nephrons', descVi: 'Động mạch chủ đưa máu tới hai thận lọc tạo nước tiểu, tĩnh mạch chủ nhận máu đã lọc; mỗi thận khoảng một triệu nephron.', descEn: 'The aorta supplies the kidneys; the vena cava drains filtered blood.' },
    { titleVi: 'Lọc ở cầu thận', titleEn: 'Filtration at the glomerulus', descVi: 'Áp suất cao lọc nước, glucose, ion, urea; protein lớn và tế bào máu ở lại trong máu.', descEn: 'Water and small solutes are filtered out.' },
    { titleVi: 'Tái hấp thu và bài tiết', titleEn: 'Reabsorption and secretion', descVi: 'Ống thận nhặt lại glucose, nước, Na⁺, bài tiết H⁺, K⁺, chất độc tạo nước tiểu.', descEn: 'Useful substances return, wastes are secreted.' },
    { titleVi: 'Điều hoà nội môi bằng hormone', titleEn: 'Hormonal regulation', descVi: 'ADH điều hoà nước, aldosterone điều hoà huyết áp, insulin – glucagon điều hoà glucose.', descEn: 'ADH, aldosterone, insulin and glucagon keep balance.' },
  ],
  Scene,
  camera: [0, 0.35, 10.2],
  autoRotate: false,
  theme: 'daylight',
  timeline: true,
  sceneCuts: [0, 1, 2],
  transitionSec: 4,
};
export default def;
