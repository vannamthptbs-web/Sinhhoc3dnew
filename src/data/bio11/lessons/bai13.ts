import { LessonPack } from '../../bio10/types';

/** Sinh học 11 KNTT – Bài 13. Trang SGK chưa đối chiếu chắc nên ghi thận trọng theo bài. */
export const bai13_11: LessonPack = {
  id: 'b11_bai13_bai_tiet_can_bang_noi_moi',
  grade: 11,
  lesson: 13,
  chapter: 'b11_chuong1',
  titleVi: 'Bài 13. Bài tiết và cân bằng nội môi',
  titleEn: 'Excretion and Homeostasis',
  pages: 'SGK Sinh học 11 – Bài 13',
  modelId: 'b11_m13_excretion_homeostasis',
  descriptionVi: 'Bài tiết và cân bằng nội môi: vai trò của thận và nephron trong lọc máu, tái hấp thu, bài tiết tạo nước tiểu; điều hoà áp suất thẩm thấu nhờ ADH, thể tích và huyết áp nhờ aldosterone, điều hoà glucose máu và pH nội môi.',
  minutes: 45,
  objectives: [
    'Nêu được khái niệm cân bằng nội môi và vai trò của thận, gan, phổi, da trong bài tiết, duy trì nội môi.',
    'Trình bày được cấu tạo nephron và quá trình lọc ở cầu thận, tái hấp thu, bài tiết ở ống thận tạo nước tiểu.',
    'Giải thích được điều hoà áp suất thẩm thấu nhờ ADH và điều hoà thể tích, huyết áp nhờ aldosterone.',
    'Nêu được điều hoà glucose máu bằng insulin, glucagon; hậu quả mất cân bằng nội môi và biện pháp bảo vệ thận.',
  ],
  keyConcepts: ['Cân bằng nội môi', 'Nephron', 'Lọc ở cầu thận', 'Tái hấp thu', 'ADH', 'Insulin – glucagon'],
  sections: [
    {
      heading: 'I. Bài tiết và cân bằng nội môi',
      paragraphs: [
        'Nội môi là môi trường bên trong cơ thể (máu, dịch mô, bạch huyết) bao quanh tế bào. Cân bằng nội môi là duy trì các điều kiện lí, hoá của nội môi (nhiệt độ, pH, áp suất thẩm thấu, nồng độ glucose, ion…) ổn định trong giới hạn cho phép, đảm bảo tế bào hoạt động bình thường.',
        'Bài tiết là quá trình thải các chất cặn bã, chất độc, chất thừa ra khỏi cơ thể: phổi thải CO₂, da thải mồ hôi chứa muối và urea, gan chuyển hoá chất độc và tạo urea, thận là cơ quan bài tiết chủ yếu, lọc máu tạo nước tiểu thải urea, acid uric, ion thừa và điều hoà nước, muối, pH.',
      ],
    },
    {
      heading: 'II. Thận và nephron – lọc máu tạo nước tiểu',
      paragraphs: [
        'Mỗi thận chứa khoảng một triệu nephron. Mỗi nephron gồm cầu thận nằm trong nang Bowman, ống lượn gần, quai Henle, ống lượn xa và ống góp. Máu đến cầu thận với áp suất cao, nước và chất hoà tan nhỏ (glucose, amino acid, ion, urea) được lọc qua thành mao mạch cầu thận và nang Bowman tạo dịch lọc; tế bào máu và protein lớn ở lại trong máu.',
      ],
      bulletPoints: [
        'Lọc ở cầu thận: tạo dịch lọc đầu tiên chứa cả chất cần thiết lẫn chất thải.',
        'Tái hấp thu ở ống thận: gần như toàn bộ glucose, amino acid, phần lớn nước, Na⁺, ion cần thiết được tái hấp thu trở lại máu, chủ yếu ở ống lượn gần và quai Henle.',
        'Bài tiết ở ống thận: ion H⁺, K⁺, một số chất độc, thuốc được bài tiết thêm vào dịch ống thận, giúp điều hoà pH và thải chất độc.',
        'Dịch còn lại ở ống góp là nước tiểu chính thức, theo ống dẫn nước tiểu xuống bàng quang, thải ra ngoài qua niệu đạo.',
      ],
      highlightBox: 'Nephron lọc gần như mọi chất nhỏ ra khỏi máu rồi “nhặt lại” chất cần thiết: lọc – tái hấp thu – bài tiết là ba bước tạo nước tiểu và giữ nội môi ổn định.',
    },
    {
      heading: 'III. Điều hoà áp suất thẩm thấu, thể tích và huyết áp',
      bulletPoints: [
        'Khi cơ thể thiếu nước hoặc ăn mặn, áp suất thẩm thấu máu tăng, vùng dưới đồi kích thích tuyến yên tiết ADH (hormone chống bài niệu). ADH làm ống lượn xa và ống góp tăng tái hấp thu nước, nước tiểu ít và đặc, đồng thời gây cảm giác khát để uống nước.',
        'Khi uống nhiều nước, áp suất thẩm thấu giảm, ADH tiết ít, ống thận tái hấp thu ít nước, nước tiểu nhiều và loãng, thải bớt nước thừa.',
        'Khi thể tích máu, huyết áp giảm, thận tiết renin khởi động hệ renin – angiotensin – aldosterone: aldosterone từ tuyến trên thận làm ống thận tăng tái hấp thu Na⁺ và nước, tăng thể tích máu và huyết áp trở lại bình thường.',
      ],
    },
    {
      heading: 'IV. Điều hoà glucose, pH và bảo vệ thận',
      bulletPoints: [
        'Sau bữa ăn, glucose máu tăng, tuỵ tiết insulin giúp tế bào lấy glucose, gan chuyển glucose thành glycogen dự trữ. Khi đói, glucagon từ tuỵ kích thích gan phân giải glycogen thành glucose đưa vào máu. Thiếu insulin hoặc tế bào kháng insulin gây bệnh đái tháo đường.',
        'pH máu được giữ ổn định nhờ hệ đệm trong máu, phổi thải CO₂ và thận bài tiết H⁺, tái hấp thu HCO₃⁻.',
        'Mất cân bằng nội môi gây rối loạn chuyển hoá, suy thận, phù, tăng huyết áp, hôn mê do glucose máu quá cao hoặc quá thấp.',
        'Bảo vệ thận: uống đủ nước, ăn nhạt vừa phải, không lạm dụng thuốc giảm đau, kháng sinh, kiểm soát huyết áp và đường huyết, khám sức khoẻ định kì; suy thận nặng cần lọc máu (chạy thận) hoặc ghép thận.',
      ],
    },
  ],
  core: [
    'Cân bằng nội môi giữ nhiệt độ, pH, áp suất thẩm thấu, glucose, ion trong máu ổn định cho tế bào hoạt động.',
    'Thận lọc máu qua khoảng một triệu nephron mỗi thận: lọc ở cầu thận, tái hấp thu chất cần thiết, bài tiết chất độc ở ống thận.',
    'ADH tăng khi thiếu nước, làm ống thận tái hấp thu nhiều nước, nước tiểu ít và đặc; uống nhiều nước thì ngược lại.',
    'Aldosterone tăng tái hấp thu Na⁺ và nước khi thể tích máu, huyết áp giảm.',
    'Insulin hạ glucose máu sau ăn, glucagon nâng glucose máu khi đói; mất cân bằng gây đái tháo đường, suy thận.',
  ],
  mcq: [
    ['Cân bằng nội môi là duy trì ổn định', ['môi trường bên ngoài cơ thể', 'điều kiện lí, hoá của máu và dịch mô', 'nhiệt độ không khí', 'lượng thức ăn'], 1, 'Nội môi gồm máu, dịch mô, bạch huyết quanh tế bào.'],
    ['Cơ quan bài tiết chủ yếu ở người là', ['gan', 'thận', 'da', 'phổi'], 1, 'Thận lọc máu tạo nước tiểu, điều hoà nước, muối, pH.'],
    ['Đơn vị cấu tạo và chức năng của thận là', ['phế nang', 'nephron', 'lông nhung', 'nang lông'], 1, 'Mỗi thận có khoảng một triệu nephron.'],
    ['Dịch lọc đầu tiên được tạo ở', ['ống góp', 'cầu thận và nang Bowman', 'bàng quang', 'quai Henle'], 1, 'Áp suất máu cao đẩy nước, chất nhỏ qua cầu thận.'],
    ['Chất nào không có trong dịch lọc cầu thận bình thường?', ['glucose', 'urea', 'protein lớn và tế bào máu', 'ion Na⁺'], 2, 'Protein lớn, tế bào máu không qua được màng lọc.'],
    ['Glucose trong dịch lọc được tái hấp thu gần như toàn bộ ở', ['ống lượn gần', 'bàng quang', 'niệu đạo', 'cầu thận'], 0, 'Ống lượn gần tái hấp thu glucose, amino acid, nước, Na⁺.'],
    ['Khi thiếu nước, hormone nào tăng làm nước tiểu ít và đặc?', ['insulin', 'ADH', 'glucagon', 'adrenalin'], 1, 'ADH tăng tái hấp thu nước ở ống lượn xa, ống góp.'],
    ['Uống rất nhiều nước sẽ làm', ['ADH tăng, nước tiểu đặc', 'ADH giảm, nước tiểu nhiều và loãng', 'ngừng tạo nước tiểu', 'tăng aldosterone tối đa'], 1, 'Áp suất thẩm thấu giảm nên ADH tiết ít.'],
    ['Aldosterone có tác dụng', ['tăng tái hấp thu Na⁺ và nước, nâng thể tích máu, huyết áp', 'hạ glucose máu', 'tăng bài tiết nước', 'phân giải glycogen'], 0, 'Aldosterone giữ Na⁺, nước khi huyết áp giảm.'],
    ['Sau bữa ăn, glucose máu tăng được điều hoà nhờ', ['glucagon', 'insulin của tuỵ', 'ADH', 'aldosterone'], 1, 'Insulin giúp tế bào lấy glucose, gan tạo glycogen.'],
  ],
  tf: [
    ['Protein lớn và hồng cầu bình thường không qua màng lọc cầu thận.', true, 'Màng lọc chỉ cho nước và chất hoà tan nhỏ qua.'],
    ['Khi ăn mặn, ADH giảm làm nước tiểu nhiều, loãng.', false, 'Ăn mặn tăng áp suất thẩm thấu, ADH tăng, nước tiểu ít, đặc.'],
    ['Insulin và glucagon tác dụng đối lập nhau trong điều hoà glucose máu.', true, 'Insulin hạ, glucagon nâng glucose máu.'],
    ['Thận tham gia điều hoà pH máu bằng bài tiết H⁺.', true, 'Ống thận bài tiết H⁺, tái hấp thu HCO₃⁻ giữ pH ổn định.'],
  ],
  terms: [
    ['excretion', 'bài tiết', '/ɪkˈskriːʃn/', 'Removal of waste and excess substances from the body.', 'Sự thải chất cặn bã, chất thừa ra khỏi cơ thể.', 'The kidneys are the main excretory organs.'],
    ['homeostasis', 'cân bằng nội môi', '/ˌhəʊmiəˈsteɪsɪs/', 'Keeping internal conditions stable within narrow limits.', 'Giữ điều kiện bên trong cơ thể ổn định trong giới hạn hẹp.', 'Homeostasis keeps blood pH stable.'],
    ['kidney', 'thận', '/ˈkɪdni/', 'The organ that filters blood and produces urine.', 'Cơ quan lọc máu, tạo nước tiểu.', 'Each kidney contains about a million nephrons.'],
    ['nephron', 'nephron (đơn vị thận)', '/ˈnefrɒn/', 'The functional unit of the kidney: glomerulus and tubule.', 'Đơn vị chức năng của thận gồm cầu thận và ống thận.', 'Filtration occurs in the nephron.'],
    ['glomerulus', 'cầu thận', '/ɡlɒˈmerjələs/', 'A ball of capillaries where blood is filtered.', 'Cuộn mao mạch nơi lọc máu.', 'High pressure in the glomerulus forces filtration.'],
    ['filtration', 'lọc (ở cầu thận)', '/fɪlˈtreɪʃn/', 'Forcing water and small solutes out of blood into the capsule.', 'Đẩy nước và chất hoà tan nhỏ từ máu vào nang Bowman.', 'Filtration produces the initial filtrate.'],
    ['reabsorption', 'tái hấp thu', '/ˌriːəbˈzɔːpʃn/', 'Taking useful substances from the tubule back into blood.', 'Đưa chất cần thiết từ ống thận trở lại máu.', 'Glucose is reabsorbed in the proximal tubule.'],
    ['urine', 'nước tiểu', '/ˈjʊərɪn/', 'The final fluid excreted by kidneys containing urea and excess ions.', 'Dịch cuối cùng thận thải ra, chứa urea và ion thừa.', 'Urine collects in the bladder.'],
    ['ADH (antidiuretic hormone)', 'hormone chống bài niệu ADH', '/ˌeɪ diː ˈeɪtʃ/', 'A hormone increasing water reabsorption when the body lacks water.', 'Hormone tăng tái hấp thu nước khi cơ thể thiếu nước.', 'ADH makes urine concentrated.'],
    ['aldosterone', 'aldosterone', '/ælˈdɒstərəʊn/', 'A hormone increasing sodium and water reabsorption, raising blood pressure.', 'Hormone tăng tái hấp thu Na⁺, nước, nâng huyết áp.', 'Aldosterone acts on the kidney tubules.'],
    ['insulin', 'insulin', '/ˈɪnsjəlɪn/', 'Pancreatic hormone lowering blood glucose after meals.', 'Hormone tuỵ hạ glucose máu sau bữa ăn.', 'Insulin helps cells take up glucose.'],
    ['glucagon', 'glucagon', '/ˈɡluːkəɡɒn/', 'Pancreatic hormone raising blood glucose during fasting.', 'Hormone tuỵ nâng glucose máu khi đói.', 'Glucagon releases glucose from glycogen.'],
  ],
  summaryEn: [
    'Homeostasis keeps temperature, pH, osmotic pressure, glucose and ions in blood and tissue fluid stable for cells.',
    'Each kidney has about a million nephrons that filter blood at the glomerulus, reabsorb useful substances and secrete wastes in the tubule.',
    'ADH rises when water is lacking, increasing water reabsorption so urine is small in volume and concentrated; drinking much water does the opposite.',
    'Aldosterone increases sodium and water reabsorption when blood volume and pressure fall.',
    'Insulin lowers blood glucose after meals and glucagon raises it during fasting; imbalance causes diabetes and kidney failure.',
  ],
};
