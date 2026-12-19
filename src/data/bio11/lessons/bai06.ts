import { LessonPack } from '../../bio10/types';

/** Sinh học 11 KNTT – Bài 6. Trang SGK chưa đối chiếu chắc nên ghi thận trọng theo bài. */
export const bai06_11: LessonPack = {
  id: 'b11_bai06_ho_hap_thuc_vat',
  grade: 11,
  lesson: 6,
  chapter: 'b11_chuong1',
  titleVi: 'Bài 6. Hô hấp ở thực vật',
  titleEn: 'Respiration in Plants',
  pages: 'SGK Sinh học 11 – Bài 6',
  modelId: 'b11_m06_plant_respiration',
  descriptionVi: 'Khái quát hô hấp ở thực vật, hai con đường hô hấp hiếu khí (đường phân, chu trình Krebs, chuỗi truyền electron) và lên men khi thiếu oxygen, các yếu tố ảnh hưởng và ứng dụng trong bảo quản nông sản.',
  minutes: 45,
  objectives: [
    'Phát biểu được khái niệm hô hấp ở thực vật và viết được phương trình tổng quát của hô hấp hiếu khí.',
    'Trình bày được ba giai đoạn hô hấp hiếu khí: nơi diễn ra, diễn biến chính và sản phẩm.',
    'Phân biệt được hô hấp hiếu khí với lên men về điều kiện, sản phẩm và hiệu quả năng lượng.',
    'Phân tích được ảnh hưởng của nhiệt độ, oxygen, carbon dioxide, nước đến hô hấp và vận dụng vào bảo quản nông sản.',
  ],
  keyConcepts: ['Hô hấp hiếu khí', 'Đường phân', 'Chu trình Krebs', 'Chuỗi truyền electron', 'Lên men', 'Bảo quản nông sản'],
  sections: [
    {
      heading: 'I. Khái quát về hô hấp ở thực vật',
      paragraphs: [
        'Hô hấp ở thực vật là quá trình phân giải chất hữu cơ (chủ yếu là glucose) thành các chất đơn giản, tạo ra ATP và nhiệt năng. Hô hấp diễn ra ở mọi tế bào sống của cây (lá, thân, rễ, hoa, quả, hạt), suốt ngày đêm, mạnh ở các cơ quan đang hoạt động sinh lí mạnh như hạt nảy mầm, hoa đang nở, đỉnh sinh trưởng.',
        'Năng lượng từ hô hấp cung cấp cho hấp thụ khoáng chủ động, tổng hợp chất sống, sinh trưởng, vận chuyển chất…; một phần năng lượng toả ra dạng nhiệt. Hô hấp và quang hợp là hai quá trình đối lập nhưng liên quan chặt chẽ: sản phẩm của quá trình này là nguyên liệu của quá trình kia.',
      ],
      formulaBox: {
        title: 'Phương trình tổng quát của hô hấp hiếu khí',
        formulas: ['C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + năng lượng (ATP + nhiệt)'],
      },
    },
    {
      heading: 'II. Hô hấp hiếu khí',
      bulletPoints: [
        'Đường phân (tế bào chất, không cần O₂): glucose (6C) bị tách thành 2 pyruvate (3C), thu 2 ATP và 2 NADH.',
        'Oxi hoá pyruvate và chu trình Krebs (chất nền ti thể): 2 pyruvate chuyển thành 2 acetyl-CoA, giải phóng 2 CO₂ và 2 NADH; 2 acetyl-CoA qua chu trình Krebs tạo 4 CO₂, 2 ATP, 6 NADH và 2 FADH₂.',
        'Chuỗi truyền electron (màng trong ti thể): NADH và FADH₂ chuyển electron qua chuỗi chất mang tới O₂; O₂ là chất nhận electron cuối cùng, kết hợp H⁺ tạo H₂O; năng lượng giải phóng dùng tổng hợp phần lớn ATP.',
        'Tổng cộng, phân giải hoàn toàn 1 glucose theo hô hấp hiếu khí thu khoảng 30–32 ATP (theo cách tính hiện nay), phần năng lượng còn lại toả nhiệt.',
      ],
    },
    {
      heading: 'III. Lên men khi thiếu oxygen',
      bulletPoints: [
        'Khi thiếu O₂ (rễ ngập úng, hạt ngâm nước lâu), chuỗi truyền electron ngừng hoạt động; pyruvate từ đường phân nhận electron từ NADH và biến đổi thành ethanol + CO₂ (lên men rượu, thường gặp ở thực vật) hoặc lactate (lên men lactic, ở một số mô).',
        'Lên men chỉ gồm đường phân và bước khử pyruvate nên mỗi glucose chỉ thu 2 ATP, chất hữu cơ phân giải không hoàn toàn, còn nhiều năng lượng trong ethanol.',
        'Lên men giúp cây tồn tại tạm thời khi thiếu O₂, nhưng ethanol tích luỹ gây độc cho tế bào; ngập úng lâu ngày rễ thiếu năng lượng, thối rễ, vàng lá rồi chết.',
      ],
      highlightBox: 'Hô hấp hiếu khí cho khoảng 30–32 ATP/glucose, lên men chỉ cho 2 ATP/glucose – hiếu khí hiệu quả gấp khoảng 15 lần.',
    },
    {
      heading: 'IV. Yếu tố ảnh hưởng và ứng dụng bảo quản nông sản',
      bulletPoints: [
        'Nhiệt độ: trong giới hạn, nhiệt độ tăng làm hô hấp tăng theo hoạt tính enzyme; quá nóng enzyme mất hoạt tính, hô hấp giảm và tế bào tổn thương.',
        'Oxygen: thiếu O₂ hô hấp hiếu khí giảm, tế bào chuyển sang lên men; CO₂ nồng độ cao ức chế hô hấp; nước: tế bào đủ nước, hạt hút nước nảy mầm thì hô hấp tăng mạnh, hạt khô hô hấp rất yếu.',
        'Ứng dụng bảo quản nông sản: giảm cường độ hô hấp tới mức tối thiểu để hạn chế hao hụt chất hữu cơ và nhiệt sinh ra, bằng cách phơi, sấy khô hạt; bảo quản lạnh rau quả; tăng CO₂, giảm O₂ trong kho, bao gói kín phù hợp. Không giảm hô hấp tới mức làm tế bào chết hoặc lên men gây hư hỏng.',
      ],
    },
  ],
  core: [
    'Hô hấp phân giải chất hữu cơ tạo ATP và nhiệt, diễn ra ở mọi tế bào sống suốt ngày đêm: C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + năng lượng.',
    'Hô hấp hiếu khí gồm đường phân (tế bào chất), oxi hoá pyruvate và chu trình Krebs (chất nền ti thể), chuỗi truyền electron (màng trong ti thể).',
    'Chuỗi truyền electron tạo phần lớn ATP, O₂ là chất nhận electron cuối cùng tạo H₂O; tổng khoảng 30–32 ATP cho 1 glucose.',
    'Thiếu O₂, tế bào lên men tạo ethanol + CO₂ (hoặc lactate), chỉ thu 2 ATP/glucose, ethanol tích luỹ gây độc.',
    'Nhiệt độ, O₂, CO₂, nước ảnh hưởng hô hấp; bảo quản nông sản bằng cách giảm hô hấp: khô, lạnh, tăng CO₂, giảm O₂.',
  ],
  mcq: [
    ['Hô hấp ở thực vật là quá trình', ['tổng hợp glucose từ CO₂', 'phân giải chất hữu cơ tạo ATP và nhiệt', 'hấp thụ nước ở rễ', 'thoát hơi nước ở lá'], 1, 'Hô hấp phân giải chất hữu cơ, giải phóng năng lượng dạng ATP và nhiệt.'],
    ['Hô hấp ở cây diễn ra', ['chỉ ban đêm', 'chỉ ở lá', 'ở mọi tế bào sống, suốt ngày đêm', 'chỉ khi cây thiếu sáng'], 2, 'Mọi tế bào sống đều hô hấp liên tục để có ATP.'],
    ['Đường phân diễn ra ở', ['chất nền ti thể', 'màng trong ti thể', 'tế bào chất', 'lục lạp'], 2, 'Đường phân xảy ra trong tế bào chất, không cần O₂.'],
    ['Sản phẩm của đường phân từ 1 glucose là', ['6 CO₂ và 6 H₂O', '2 pyruvate, 2 ATP và 2 NADH', '2 acetyl-CoA', 'ethanol và CO₂'], 1, 'Glucose (6C) tách thành 2 pyruvate (3C).'],
    ['Chu trình Krebs diễn ra ở', ['tế bào chất', 'chất nền ti thể', 'màng thylakoid', 'nhân tế bào'], 1, 'Oxi hoá pyruvate và chu trình Krebs ở chất nền ti thể.'],
    ['Giai đoạn tạo nhiều ATP nhất trong hô hấp hiếu khí là', ['đường phân', 'chu trình Krebs', 'chuỗi truyền electron', 'lên men'], 2, 'Phần lớn ATP được tổng hợp nhờ chuỗi truyền electron ở màng trong ti thể.'],
    ['Chất nhận electron cuối cùng của chuỗi truyền electron là', ['CO₂', 'O₂', 'glucose', 'pyruvate'], 1, 'O₂ nhận electron và H⁺ tạo thành H₂O.'],
    ['Lên men ở thực vật khi thiếu O₂ thường tạo sản phẩm', ['glucose và O₂', 'ethanol và CO₂', 'tinh bột', 'protein'], 1, 'Pyruvate biến đổi thành ethanol và CO₂ trong lên men rượu.'],
    ['Số ATP thu được từ 1 glucose qua lên men là', ['2 ATP', 'khoảng 30–32 ATP', '8 ATP', '0 ATP'], 0, 'Lên men chỉ gồm đường phân nên thu 2 ATP/glucose.'],
    ['Biện pháp bảo quản hạt giống lâu, ít hao hụt là', ['ngâm hạt trong nước ấm', 'phơi, sấy khô và để nơi mát', 'để hạt nơi nóng ẩm', 'tăng oxygen quanh hạt'], 1, 'Hạt khô, mát hô hấp rất yếu nên ít hao hụt chất hữu cơ.'],
  ],
  tf: [
    ['Ban ngày cây quang hợp nên không hô hấp.', false, 'Hô hấp diễn ra suốt ngày đêm ở mọi tế bào sống.'],
    ['Đường phân không cần oxygen và diễn ra trong tế bào chất.', true, 'Đường phân là giai đoạn chung của hô hấp hiếu khí và lên men.'],
    ['Ngập úng lâu ngày cây chết một phần vì rễ lên men, thiếu ATP và tích luỹ ethanol độc.', true, 'Thiếu O₂ rễ chuyển sang lên men kém hiệu quả, ethanol gây độc.'],
    ['Tăng nồng độ CO₂ trong kho bảo quản giúp giảm cường độ hô hấp của rau quả.', true, 'CO₂ cao ức chế hô hấp, ứng dụng trong bảo quản.'],
  ],
  terms: [
    ['respiration', 'hô hấp (ở thực vật)', '/ˌrespəˈreɪʃn/', 'The breakdown of organic compounds to release energy as ATP and heat.', 'Quá trình phân giải chất hữu cơ giải phóng năng lượng dạng ATP và nhiệt.', 'Respiration happens day and night in living cells.'],
    ['aerobic respiration', 'hô hấp hiếu khí', '/eəˈrəʊbɪk ˌrespəˈreɪʃn/', 'Respiration using oxygen, producing carbon dioxide, water and much ATP.', 'Hô hấp dùng oxygen, tạo CO₂, H₂O và nhiều ATP.', 'Aerobic respiration yields about 30–32 ATP per glucose.'],
    ['glycolysis', 'đường phân', '/ɡlaɪˈkɒləsɪs/', 'The splitting of glucose into two pyruvate molecules in the cytoplasm.', 'Sự tách glucose thành 2 pyruvate trong tế bào chất.', 'Glycolysis does not need oxygen.'],
    ['pyruvate', 'pyruvate', '/paɪˈruːveɪt/', 'The three-carbon product of glycolysis.', 'Sản phẩm 3C của đường phân.', 'Pyruvate enters the mitochondrion when oxygen is present.'],
    ['Krebs cycle', 'chu trình Krebs', '/krebz ˈsaɪkl/', 'The cycle in the mitochondrial matrix that releases CO₂ and produces NADH, FADH₂ and ATP.', 'Chu trình ở chất nền ti thể giải phóng CO₂, tạo NADH, FADH₂ và ATP.', 'The Krebs cycle takes place in the mitochondrial matrix.'],
    ['electron transport chain', 'chuỗi truyền electron', '/ɪˈlektrɒn ˈtrænspɔːt tʃeɪn/', 'A chain of carriers on the inner mitochondrial membrane that makes most ATP.', 'Chuỗi chất mang trên màng trong ti thể, tạo phần lớn ATP.', 'Oxygen is the final electron acceptor in the electron transport chain.'],
    ['mitochondrion', 'ti thể', '/ˌmaɪtəˈkɒndriən/', 'The organelle where aerobic respiration takes place.', 'Bào quan diễn ra hô hấp hiếu khí.', 'Germinating seeds have many mitochondria.'],
    ['fermentation', 'lên men', '/ˌfɜːmenˈteɪʃn/', 'Breakdown of glucose without oxygen, yielding only 2 ATP per glucose.', 'Phân giải glucose không cần oxygen, chỉ thu 2 ATP mỗi glucose.', 'Fermentation helps roots survive flooding temporarily.'],
    ['ethanol', 'ethanol (rượu ethylic)', '/ˈeθənɒl/', 'The product of alcoholic fermentation in plants.', 'Sản phẩm của lên men rượu ở thực vật.', 'Ethanol build-up is toxic to root cells.'],
    ['germinating seed', 'hạt nảy mầm', '/ˈdʒɜːmɪneɪtɪŋ siːd/', 'A seed that has started to grow and respires strongly.', 'Hạt bắt đầu sinh trưởng, hô hấp mạnh.', 'Germinating seeds release much carbon dioxide.'],
    ['food storage', 'bảo quản nông sản', '/fuːd ˈstɔːrɪdʒ/', 'Keeping harvested produce by reducing its respiration rate.', 'Giữ nông sản sau thu hoạch bằng cách giảm cường độ hô hấp.', 'Cool, dry food storage reduces losses.'],
    ['heat energy', 'nhiệt năng', '/hiːt ˈenədʒi/', 'Energy released as heat during respiration.', 'Năng lượng toả ra dạng nhiệt trong hô hấp.', 'Part of the energy from respiration becomes heat energy.'],
  ],
  summaryEn: [
    'Respiration breaks down organic compounds to produce ATP and heat in every living cell, day and night: C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + energy.',
    'Aerobic respiration consists of glycolysis (cytoplasm), pyruvate oxidation and the Krebs cycle (mitochondrial matrix), and the electron transport chain (inner mitochondrial membrane).',
    'The electron transport chain makes most of the ATP, with oxygen as the final electron acceptor forming water; the total is about 30–32 ATP per glucose.',
    'Without oxygen, cells ferment glucose to ethanol and CO₂ (or lactate), gaining only 2 ATP per glucose, and ethanol build-up is toxic.',
    'Temperature, oxygen, carbon dioxide and water affect respiration; produce is stored by reducing respiration: drying, cooling, raising CO₂ and lowering O₂.',
  ],
};
