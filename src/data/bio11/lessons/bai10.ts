import { LessonPack } from '../../bio10/types';

/** Sinh học 11 KNTT – Bài 10 (pilot). Hình 10.1 tr. 62, Hình 10.2 tr. 63, Hình 10.7 tr. 65. */
export const bai10_11: LessonPack = {
  id: 'b11_bai10_tuan_hoan',
  grade: 11,
  lesson: 10,
  chapter: 'b11_chuong1',
  titleVi: 'Bài 10. Tuần hoàn ở động vật',
  titleEn: 'Circulation in Animals',
  pages: 'SGK Sinh học 11 – Bài 10 (Hình 10.1 tr. 62, Hình 10.2 tr. 63, Hình 10.7 tr. 65)',
  modelId: 'b11_m10_circulation',
  descriptionVi: 'Hệ tuần hoàn ở động vật: hệ tuần hoàn hở và kín, tuần hoàn đơn và kép; cấu tạo tim bốn ngăn, hệ mạch và chu kì tim; điều hoà tim mạch và phòng bệnh tim mạch.',
  minutes: 45,
  objectives: [
    'Nêu được thành phần và chức năng của hệ tuần hoàn ở động vật.',
    'Phân biệt được hệ tuần hoàn hở với hệ tuần hoàn kín, tuần hoàn đơn với tuần hoàn kép; lấy ví dụ.',
    'Trình bày được cấu tạo tim, hệ mạch, chu kì hoạt động của tim và sự vận chuyển máu trong mạch.',
    'Nêu được cơ chế điều hoà tim mạch và biện pháp bảo vệ sức khoẻ tim mạch.',
  ],
  keyConcepts: ['Hệ hở – hệ kín', 'Tuần hoàn đơn – kép', 'Tim 4 ngăn, van tim', 'Vòng tuần hoàn lớn – nhỏ', 'Chu kì tim', 'Huyết áp'],
  sections: [
    {
      heading: 'I. Khái quát về hệ tuần hoàn',
      paragraphs: [
        'Hệ tuần hoàn gồm tim và hệ mạch (động mạch, mao mạch, tĩnh mạch), có chức năng vận chuyển các chất: đưa O₂ và chất dinh dưỡng tới tế bào, đưa CO₂ và chất thải ra khỏi tế bào, đồng thời tham gia điều hoà và bảo vệ cơ thể.',
        'Dịch tuần hoàn là máu (ở hệ kín) hoặc hỗn hợp máu – dịch mô (ở hệ hở). Tim hoạt động như một máy bơm: co bóp đẩy máu vào động mạch, giãn ra để hút máu từ tĩnh mạch về.',
      ],
    },
    {
      heading: 'II. Các dạng hệ tuần hoàn',
      bulletPoints: [
        'Hệ tuần hoàn hở: tim bơm dịch tuần hoàn vào khoang cơ thể, dịch tiếp xúc trực tiếp với tế bào rồi trở về tim qua các lỗ tim. Áp lực thấp, tốc độ chậm. Gặp ở thân mềm, chân khớp (côn trùng, tôm…).',
        'Hệ tuần hoàn kín: máu lưu thông trong mạch kín, trao đổi chất với tế bào qua thành mao mạch. Áp lực cao, tốc độ nhanh, điều hoà tốt hơn. Gặp ở giun đốt, mực, bạch tuộc và động vật có xương sống.',
        'Tuần hoàn đơn: một vòng tuần hoàn, máu qua tim một lần trong một chu trình. Cá: tim 2 ngăn (1 tâm nhĩ, 1 tâm thất), máu từ tim qua mang trao đổi khí rồi đi nuôi cơ thể; máu ở tim là máu nghèo O₂.',
        'Tuần hoàn kép: hai vòng tuần hoàn (vòng nhỏ tim – phổi, vòng lớn tim – cơ thể), máu qua tim hai lần. Lưỡng cư tim 3 ngăn (2 tâm nhĩ, 1 tâm thất) nên máu pha trộn một phần; bò sát tim 3 ngăn có vách hụt (cá sấu 4 ngăn); chim và thú tim 4 ngăn, máu giàu O₂ và máu nghèo O₂ tách hoàn toàn, hiệu quả trao đổi chất cao.',
      ],
      highlightBox: 'Tiến hoá của hệ tuần hoàn: hở → kín, đơn → kép, tim nhiều ngăn và tách dòng máu ngày càng hoàn toàn, đáp ứng nhu cầu trao đổi chất tăng.',
    },
    {
      heading: 'III. Tim và hệ mạch',
      paragraphs: [
        'Tim người có 4 ngăn: tâm nhĩ phải, tâm thất phải, tâm nhĩ trái, tâm thất trái. Giữa tâm nhĩ và tâm thất có van nhĩ – thất (bên trái van hai lá, bên phải van ba lá); giữa tâm thất và động mạch có van bán nguyệt. Van tim chỉ cho máu chảy một chiều: nhĩ → thất → động mạch.',
        'Vòng tuần hoàn nhỏ: tâm thất phải → động mạch phổi (máu nghèo O₂) → mao mạch phổi trao đổi khí → tĩnh mạch phổi (máu giàu O₂) → tâm nhĩ trái.',
        'Vòng tuần hoàn lớn: tâm thất trái → động mạch chủ (máu giàu O₂) → mao mạch cơ thể trao đổi chất → tĩnh mạch chủ (máu nghèo O₂) → tâm nhĩ phải.',
      ],
      bulletPoints: [
        'Động mạch: thành dày, đàn hồi, chịu áp lực cao, dẫn máu từ tim đi.',
        'Mao mạch: thành rất mỏng, phân nhánh dày đặc, là nơi trao đổi chất với tế bào.',
        'Tĩnh mạch: thành mỏng hơn, có van một chiều, dẫn máu về tim; máu chảy nhờ co cơ, hô hấp và van.',
      ],
    },
    {
      heading: 'Chu kì tim và huyết áp',
      paragraphs: [
        'Một chu kì tim gồm: tâm nhĩ co → tâm thất co → giãn chung (toàn bộ tim giãn). Nút xoang nhĩ phát xung điện điều khiển nhịp tim. Khi tâm thất co, huyết áp động mạch cao nhất (huyết áp tâm thu); khi tim giãn, huyết áp thấp nhất (huyết áp tâm trương). Huyết áp giảm dần từ động mạch đến mao mạch rồi tĩnh mạch, giúp máu chảy một chiều.',
      ],
      formulaBox: {
        title: 'Dòng máu một chiều nhờ van tim',
        formulas: ['Tâm nhĩ → (van nhĩ – thất) → Tâm thất → (van bán nguyệt) → Động mạch'],
      },
    },
    {
      heading: 'IV. Điều hoà tim mạch và bảo vệ sức khoẻ',
      bulletPoints: [
        'Điều hoà bằng thần kinh: hệ thần kinh tự chủ tăng/giảm nhịp tim và co giãn mạch theo nhu cầu cơ thể (vận động, xúc cảm…).',
        'Điều hoà bằng thể dịch: adrenaline làm tim đập nhanh, mạnh hơn; CO₂, pH máu thay đổi cũng ảnh hưởng tim mạch.',
        'Bảo vệ tim mạch: vận động hợp lí, ăn giảm muối và chất béo bão hoà, không hút thuốc, kiểm soát huyết áp, tránh căng thẳng kéo dài.',
      ],
    },
  ],
  core: [
    'Hệ tuần hoàn gồm tim và hệ mạch, vận chuyển chất giữa cơ quan trao đổi với môi trường và tế bào.',
    'Hệ hở: dịch tuần hoàn tràn vào khoang cơ thể, áp lực thấp. Hệ kín: máu trong mạch kín, áp lực cao, nhanh và điều hoà tốt.',
    'Tuần hoàn đơn (cá, tim 2 ngăn) một vòng; tuần hoàn kép (lưỡng cư, bò sát, chim, thú) hai vòng lớn – nhỏ; tim 4 ngăn ở chim, thú tách hoàn toàn máu giàu và nghèo O₂.',
    'Van tim giữ dòng máu một chiều; chu kì tim gồm tâm nhĩ co, tâm thất co, giãn chung, do nút xoang nhĩ phát nhịp.',
    'Tim mạch được điều hoà bằng thần kinh và thể dịch; lối sống lành mạnh giúp phòng bệnh tim mạch.',
  ],
  mcq: [
    ['Hệ tuần hoàn gồm', ['tim và hệ mạch', 'tim và phổi', 'mạch máu và dịch mô', 'tim và thận'], 0, 'Tim là máy bơm, hệ mạch là đường dẫn máu.'],
    ['Đặc điểm của hệ tuần hoàn hở là', ['máu luôn ở trong mạch kín', 'dịch tuần hoàn tràn vào khoang cơ thể, tiếp xúc trực tiếp với tế bào', 'áp lực máu rất cao', 'chỉ gặp ở động vật có xương sống'], 1, 'Hệ hở gặp ở thân mềm, chân khớp; áp lực thấp, chậm.'],
    ['Động vật nào có hệ tuần hoàn kín?', ['châu chấu', 'ốc sên', 'giun đất', 'tôm'], 2, 'Giun đốt có hệ tuần hoàn kín; châu chấu, ốc, tôm có hệ hở.'],
    ['Tuần hoàn đơn ở cá có đặc điểm', ['tim 4 ngăn, hai vòng', 'tim 2 ngăn, một vòng, máu qua tim một lần', 'tim 3 ngăn, máu pha trộn', 'không có tim'], 1, 'Máu từ tim qua mang rồi đi nuôi cơ thể.'],
    ['Tim 4 ngăn, máu giàu và nghèo O₂ tách hoàn toàn gặp ở', ['cá và lưỡng cư', 'lưỡng cư và bò sát', 'chim và thú', 'giun đất và mực'], 2, 'Chim và thú có tim 4 ngăn, trao đổi chất mạnh.'],
    ['Máu giàu O₂ từ phổi về tim qua', ['động mạch phổi', 'tĩnh mạch phổi', 'động mạch chủ', 'tĩnh mạch chủ'], 1, 'Tĩnh mạch phổi đưa máu giàu O₂ về tâm nhĩ trái.'],
    ['Van nhĩ – thất có tác dụng', ['ngăn máu chảy ngược từ tâm thất về tâm nhĩ', 'tăng huyết áp', 'tạo nhịp tim', 'trao đổi khí'], 0, 'Van giữ dòng máu một chiều nhĩ → thất → động mạch.'],
    ['Nơi trao đổi chất giữa máu và tế bào là', ['động mạch chủ', 'tĩnh mạch chủ', 'mao mạch', 'tâm thất'], 2, 'Thành mao mạch rất mỏng, phân nhánh dày đặc.'],
    ['Nhịp tim được phát và điều khiển bởi', ['van bán nguyệt', 'nút xoang nhĩ', 'tâm nhĩ trái', 'huyết áp'], 1, 'Nút xoang nhĩ phát xung điện điều khiển chu kì tim.'],
    ['Huyết áp tâm thu là huyết áp khi', ['tim giãn chung', 'tâm thất co, huyết áp động mạch cao nhất', 'tâm nhĩ co', 'máu ở tĩnh mạch'], 1, 'Tâm trương là khi tim giãn, huyết áp thấp nhất.'],
  ],
  tf: [
    ['Ở cá, máu ở tim là máu nghèo O₂.', true, 'Tim cá chỉ nhận máu nghèo O₂ từ cơ thể rồi bơm lên mang.'],
    ['Động mạch luôn chứa máu giàu O₂.', false, 'Động mạch phổi chứa máu nghèo O₂; tĩnh mạch phổi chứa máu giàu O₂.'],
    ['Lưỡng cư có tim 3 ngăn nên máu pha trộn một phần ở tâm thất.', true, '2 tâm nhĩ, 1 tâm thất chung.'],
    ['Tĩnh mạch có van một chiều giúp máu chảy về tim.', true, 'Van tĩnh mạch ngăn máu chảy ngược, nhất là ở chi dưới.'],
  ],
  terms: [
    ['circulatory system', 'hệ tuần hoàn', '/ˌsɜːkjəˈleɪtəri ˈsɪstəm/', 'The system of the heart and blood vessels that transports substances around the body.', 'Hệ gồm tim và mạch máu, vận chuyển các chất khắp cơ thể.', 'The circulatory system delivers oxygen to cells.'],
    ['open circulatory system', 'hệ tuần hoàn hở', '/ˈəʊpən ˌsɜːkjəˈleɪtəri ˈsɪstəm/', 'A system in which circulatory fluid flows into body cavities and bathes the cells directly.', 'Hệ mà dịch tuần hoàn tràn vào khoang cơ thể, tiếp xúc trực tiếp với tế bào.', 'Insects have an open circulatory system.'],
    ['closed circulatory system', 'hệ tuần hoàn kín', '/kləʊzd ˌsɜːkjəˈleɪtəri ˈsɪstəm/', 'A system in which blood stays inside vessels and exchanges substances through capillary walls.', 'Hệ mà máu ở trong mạch kín, trao đổi qua thành mao mạch.', 'Earthworms have a closed circulatory system.'],
    ['single circulation', 'tuần hoàn đơn', '/ˈsɪŋɡl ˌsɜːkjəˈleɪʃn/', 'Circulation with one circuit, in which blood passes through the heart once per cycle.', 'Tuần hoàn một vòng, máu qua tim một lần trong một chu trình.', 'Fish have single circulation.'],
    ['double circulation', 'tuần hoàn kép', '/ˈdʌbl ˌsɜːkjəˈleɪʃn/', 'Circulation with two circuits — pulmonary and systemic — so blood passes through the heart twice.', 'Tuần hoàn hai vòng (nhỏ và lớn), máu qua tim hai lần.', 'Mammals have double circulation.'],
    ['atrium', 'tâm nhĩ', '/ˈeɪtriəm/', 'An upper chamber of the heart that receives blood from veins.', 'Ngăn trên của tim, nhận máu từ tĩnh mạch về.', 'The left atrium receives oxygen-rich blood.'],
    ['ventricle', 'tâm thất', '/ˈventrɪkl/', 'A lower chamber of the heart that pumps blood into arteries.', 'Ngăn dưới của tim, bơm máu vào động mạch.', 'The left ventricle pumps blood into the aorta.'],
    ['heart valve', 'van tim', '/hɑːt vælv/', 'A flap that prevents blood from flowing backwards in the heart.', 'Nắp ngăn máu chảy ngược trong tim.', 'Heart valves keep blood flowing in one direction.'],
    ['artery', 'động mạch', '/ˈɑːtəri/', 'A vessel that carries blood away from the heart.', 'Mạch dẫn máu từ tim đi.', 'Arteries have thick, elastic walls.'],
    ['vein', 'tĩnh mạch', '/veɪn/', 'A vessel that carries blood back to the heart.', 'Mạch dẫn máu về tim.', 'Veins contain one-way valves.'],
    ['capillary', 'mao mạch', '/kəˈpɪləri/', 'A tiny vessel with thin walls where substances are exchanged with cells.', 'Mạch nhỏ thành mỏng, nơi trao đổi chất với tế bào.', 'Exchange occurs across capillary walls.'],
    ['blood pressure', 'huyết áp', '/blʌd ˈpreʃə/', 'The pressure of blood against the walls of arteries.', 'Áp lực của máu lên thành động mạch.', 'Blood pressure rises when the ventricles contract.'],
  ],
  summaryEn: [
    'The circulatory system consists of the heart and blood vessels and transports substances between exchange organs and body cells.',
    'In an open system the fluid bathes cells directly at low pressure; in a closed system blood stays in vessels at high pressure.',
    'Fish have single circulation with a two-chambered heart; amphibians, reptiles, birds and mammals have double circulation, and the four-chambered heart of birds and mammals separates oxygen-rich and oxygen-poor blood completely.',
    'Heart valves keep blood flowing one way; each cardiac cycle is atria contract, ventricles contract, then whole-heart relaxation, paced by the sinoatrial node.',
    'Heart and vessels are regulated by nerves and hormones; a healthy lifestyle protects the cardiovascular system.',
  ],
};
