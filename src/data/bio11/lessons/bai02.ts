import { LessonPack } from '../../bio10/types';

/** Sinh học 11 KNTT – Bài 2. Trang SGK chưa đối chiếu chắc nên ghi thận trọng theo bài. */
export const bai02_11: LessonPack = {
  id: 'b11_bai02_trao_doi_nuoc_khoang',
  grade: 11,
  lesson: 2,
  chapter: 'b11_chuong1',
  titleVi: 'Bài 2. Trao đổi nước và khoáng ở thực vật',
  titleEn: 'Water and Mineral Exchange in Plants',
  pages: 'SGK Sinh học 11 – Bài 2',
  modelId: 'b11_m02_water_minerals',
  descriptionVi: 'Vai trò của nước và khoáng; hấp thụ nước, khoáng ở rễ; vận chuyển theo dòng mạch gỗ và dòng mạch rây; thoát hơi nước ở lá và cơ chế đóng mở khí khổng; dinh dưỡng nitrogen; các nhân tố ảnh hưởng và ứng dụng bón phân, tưới nước hợp lí.',
  minutes: 45,
  objectives: [
    'Nêu được vai trò của nước và các nguyên tố khoáng thiết yếu đối với thực vật.',
    'Trình bày được cơ chế hấp thụ nước (thẩm thấu) và hấp thụ khoáng (thụ động, chủ động) ở rễ.',
    'Phân biệt được dòng mạch gỗ và dòng mạch rây; giải thích được động lực của dòng mạch gỗ.',
    'Trình bày được cơ chế đóng mở khí khổng, vai trò của thoát hơi nước và vận dụng vào tưới nước, bón phân hợp lí.',
  ],
  keyConcepts: ['Lông hút – thẩm thấu', 'Hấp thụ khoáng chủ động', 'Dòng mạch gỗ', 'Dòng mạch rây', 'Khí khổng', 'Dinh dưỡng nitrogen'],
  sections: [
    {
      heading: 'I. Vai trò của nước và khoáng ở thực vật',
      bulletPoints: [
        'Nước: là thành phần cấu tạo tế bào, dung môi hoà tan các chất, môi trường của các phản ứng sinh hoá, nguyên liệu của quang hợp, phương tiện vận chuyển chất trong cây; thoát hơi nước giúp điều hoà nhiệt độ lá và tạo sức trương giữ cây cứng cáp.',
        'Khoáng: khoảng 17 nguyên tố thiết yếu; nguyên tố đa lượng (C, H, O, N, P, K, S, Ca, Mg) cần với lượng lớn, nguyên tố vi lượng (Fe, Mn, B, Cl, Zn, Cu, Mo, Ni) cần với lượng rất nhỏ nhưng không thể thiếu.',
        'Nguyên tố khoáng tham gia cấu trúc cơ thể (N trong protein, nucleic acid; Mg trong diệp lục; Ca trong thành tế bào) và điều tiết quá trình sinh lí (K điều tiết đóng mở khí khổng, hoạt hoá enzyme…). Thiếu nguyên tố thiết yếu, cây không hoàn thành được chu trình sống.',
      ],
    },
    {
      heading: 'II. Hấp thụ nước và khoáng ở rễ',
      paragraphs: [
        'Cơ quan hấp thụ chủ yếu là rễ, đặc biệt là miền lông hút: tế bào lông hút có thành mỏng, không bào lớn, nhiều lông hút len giữa các hạt đất làm tăng diện tích tiếp xúc. Trao đổi nước gồm ba giai đoạn liên quan chặt chẽ: hấp thụ nước ở rễ, vận chuyển nước ở thân và thoát hơi nước ở lá; khoáng hoà tan trong nước dạng ion nên hấp thụ, vận chuyển khoáng gắn liền với nước.',
      ],
      bulletPoints: [
        'Hấp thụ nước theo cơ chế thẩm thấu (thụ động): nước di chuyển từ nơi thế nước cao (đất) đến nơi thế nước thấp (tế bào lông hút rồi vào mạch gỗ), không tiêu tốn ATP.',
        'Hấp thụ khoáng dạng ion theo hai cách: thụ động (theo chiều gradient nồng độ) và chủ động (ngược gradient nồng độ, cần chất mang và tiêu tốn ATP do hô hấp của rễ cung cấp).',
        'Nước và khoáng từ lông hút vào mạch gỗ của rễ theo con đường gian bào (nhanh, bị đai Caspary của nội bì chặn lại) và con đường tế bào chất qua cầu sinh chất (chọn lọc) – nhờ đó cây kiểm soát được chất đi vào mạch gỗ.',
      ],
    },
    {
      heading: 'III. Vận chuyển các chất trong cây',
      bulletPoints: [
        'Dòng mạch gỗ: mạch gỗ gồm quản bào và mạch ống (tế bào chết, rỗng ruột, thành hoá gỗ) nối liền nhau, vận chuyển nước, ion khoáng và một số chất hữu cơ tổng hợp từ rễ theo một chiều từ rễ lên thân, lá.',
        'Động lực của dòng mạch gỗ: lực hút do thoát hơi nước ở lá là động lực chính; lực liên kết giữa các phân tử nước và lực bám với thành mạch giữ cột nước liên tục; lực đẩy của rễ (áp suất rễ) hỗ trợ, rõ ở cây thấp và hiện tượng ứ giọt.',
        'Dòng mạch rây: ống rây (tế bào sống) và tế bào kèm vận chuyển chất hữu cơ (chủ yếu saccharose, amino acid) từ nơi nguồn (lá quang hợp) đến nơi chứa, nơi cần (rễ, quả, hạt, đỉnh sinh trưởng); chiều vận chuyển có thể lên hoặc xuống tuỳ nguồn – đích, động lực là chênh lệch áp suất thẩm thấu giữa nguồn và đích.',
      ],
    },
    {
      heading: 'IV. Thoát hơi nước ở lá',
      bulletPoints: [
        'Thoát hơi nước chủ yếu qua khí khổng ở biểu bì lá (phần lớn ở mặt dưới lá), một phần nhỏ qua lớp cutin và không điều chỉnh được.',
        'Cơ chế đóng mở khí khổng: tế bào bảo vệ (hình hạt đậu) trương nước thì cong ra, khe khí khổng mở; mất nước thì duỗi thẳng, khe đóng. Ánh sáng, nồng độ CO₂ và trạng thái nước của cây điều tiết quá trình này; khi thiếu nước, khí khổng đóng để giảm mất nước.',
        'Vai trò: tạo lực hút đầu trên kéo nước và khoáng từ rễ lên lá, hạ nhiệt độ bề mặt lá, đồng thời mở khí khổng giúp CO₂ vào lá cho quang hợp. Cân bằng nước: lượng nước hấp thụ cân bằng lượng nước thoát ra; thoát nhiều hơn hút thì cây héo.',
      ],
    },
    {
      heading: 'V. Dinh dưỡng nitrogen và ứng dụng',
      bulletPoints: [
        'Cây hấp thụ nitrogen ở dạng ion NH₄⁺ và NO₃⁻. NO₃⁻ được khử dần thành NH₄⁺, rồi NH₄⁺ được đồng hoá thành amino acid (amin hoá, chuyển vị amin, tạo amide) để tổng hợp protein và các hợp chất chứa nitrogen.',
        'Nguồn nitrogen cho cây: phân bón, sự phân giải chất hữu cơ trong đất và cố định nitrogen sinh học (vi khuẩn cố định đạm, nhất là vi khuẩn cộng sinh ở nốt sần rễ cây họ Đậu, chuyển N₂ thành dạng cây dùng được).',
        'Nhân tố ảnh hưởng và ứng dụng: ánh sáng, nhiệt độ, độ ẩm, gió ảnh hưởng thoát hơi nước; độ thoáng khí của đất ảnh hưởng hô hấp rễ và hấp thụ khoáng chủ động (ngập úng lâu làm rễ thiếu O₂). Cần tưới nước và bón phân hợp lí: đúng loại, đúng lượng, đúng lúc, đúng cách; bón thừa gây lãng phí, ngộ độc cây và ô nhiễm môi trường.',
      ],
    },
  ],
  core: [
    'Nước là dung môi, nguyên liệu quang hợp, phương tiện vận chuyển và điều hoà nhiệt; khoáng thiết yếu gồm đa lượng và vi lượng, tham gia cấu trúc và điều tiết.',
    'Rễ hấp thụ nước bằng thẩm thấu qua lông hút; khoáng được hấp thụ thụ động và chủ động (cần ATP), vào mạch gỗ qua con đường gian bào và tế bào chất.',
    'Dòng mạch gỗ đưa nước, khoáng từ rễ lên lá nhờ lực hút thoát hơi nước, lực liên kết của cột nước và áp suất rễ; dòng mạch rây đưa chất hữu cơ từ nguồn đến đích.',
    'Thoát hơi nước qua khí khổng tạo lực hút, làm mát lá và mở đường cho CO₂ vào; tế bào bảo vệ trương nước thì khí khổng mở, mất nước thì đóng.',
    'Cây lấy nitrogen dạng NH₄⁺, NO₃⁻; nguồn từ phân bón, phân giải hữu cơ và cố định đạm sinh học; tưới, bón phải hợp lí.',
  ],
  mcq: [
    ['Nước được rễ hấp thụ chủ yếu qua', ['miền chóp rễ', 'tế bào lông hút', 'mạch rây', 'khí khổng'], 1, 'Lông hút có thành mỏng, diện tích tiếp xúc lớn, là nơi hấp thụ nước và khoáng chủ yếu.'],
    ['Cơ chế hấp thụ nước ở rễ là', ['vận chuyển chủ động cần ATP', 'thẩm thấu từ nơi thế nước cao đến nơi thế nước thấp', 'thực bào', 'khuếch tán qua khí khổng'], 1, 'Nước đi từ đất (thế nước cao) vào tế bào lông hút (thế nước thấp).'],
    ['Hấp thụ khoáng chủ động có đặc điểm', ['theo chiều gradient nồng độ', 'ngược gradient nồng độ, cần ATP', 'không cần chất mang', 'chỉ xảy ra ở lá'], 1, 'Ion khoáng được bơm ngược gradient nhờ chất mang và ATP từ hô hấp của rễ.'],
    ['Dòng mạch gỗ vận chuyển', ['chất hữu cơ từ lá xuống rễ', 'nước và ion khoáng từ rễ lên lá', 'chỉ saccharose', 'khí CO₂'], 1, 'Mạch gỗ đưa nước, khoáng một chiều từ rễ lên các cơ quan trên mặt đất.'],
    ['Động lực chính của dòng mạch gỗ là', ['áp suất rễ', 'lực hút do thoát hơi nước ở lá', 'lực đẩy của mạch rây', 'trọng lực'], 1, 'Thoát hơi nước tạo lực hút kéo cột nước lên cao.'],
    ['Dòng mạch rây vận chuyển chất hữu cơ', ['chỉ từ rễ lên lá', 'từ nơi nguồn đến nơi chứa, nơi cần', 'chỉ xuống rễ', 'theo một chiều cố định lên ngọn'], 1, 'Chất hữu cơ đi từ lá (nguồn) tới rễ, quả, hạt… tuỳ nguồn – đích.'],
    ['Khí khổng mở khi tế bào bảo vệ', ['mất nước, duỗi thẳng', 'trương nước, cong ra', 'chết và hoá gỗ', 'tích luỹ nhiều CO₂'], 1, 'Tế bào bảo vệ trương nước cong ra làm khe khí khổng mở.'],
    ['Thoát hơi nước có vai trò nào sau đây?', ['Tạo lực hút kéo nước, khoáng lên lá và làm mát lá', 'Tổng hợp glucose', 'Cố định nitrogen', 'Tạo ATP trực tiếp'], 0, 'Thoát hơi nước là động lực đầu trên của dòng mạch gỗ và hạ nhiệt lá.'],
    ['Cây hấp thụ nitrogen chủ yếu ở dạng', ['N₂ trong không khí', 'NH₄⁺ và NO₃⁻', 'protein', 'urea nguyên vẹn'], 1, 'Cây chỉ lấy được nitrogen dạng ion ammonium và nitrate.'],
    ['Mg là nguyên tố thiết yếu vì Mg là thành phần của', ['thành tế bào', 'diệp lục', 'ATP', 'DNA'], 1, 'Thiếu Mg cây vàng lá vì không tổng hợp đủ diệp lục.'],
  ],
  tf: [
    ['Đai Caspary ở nội bì giúp cây kiểm soát chất đi vào mạch gỗ của rễ.', true, 'Con đường gian bào bị đai Caspary chặn, chất phải qua màng tế bào chọn lọc.'],
    ['Mạch gỗ gồm các tế bào sống nên vận chuyển chất hữu cơ hai chiều.', false, 'Mạch gỗ là tế bào chết, vận chuyển nước và khoáng một chiều lên lá.'],
    ['Khi thiếu nước, khí khổng đóng giúp cây giảm mất nước nhưng cũng giảm quang hợp.', true, 'Khí khổng đóng giữ nước nhưng CO₂ khó vào lá.'],
    ['Bón càng nhiều phân đạm cây càng tốt.', false, 'Bón thừa gây ngộ độc cây, lãng phí và ô nhiễm môi trường.'],
  ],
  terms: [
    ['root hair', 'lông hút (của rễ)', '/ruːt heə/', 'A thin extension of a root epidermal cell that absorbs water and minerals.', 'Phần kéo dài của tế bào biểu bì rễ, hấp thụ nước và khoáng.', 'Root hairs greatly increase the absorbing surface.'],
    ['osmosis', 'thẩm thấu', '/ɒzˈməʊsɪs/', 'The movement of water from a higher to a lower water potential through a membrane.', 'Sự di chuyển của nước từ nơi thế nước cao đến nơi thế nước thấp qua màng.', 'Roots absorb water by osmosis.'],
    ['water potential', 'thế nước', '/ˈwɔːtə pəˈtenʃl/', 'A measure of the tendency of water to move from one place to another.', 'Đại lượng thể hiện xu hướng di chuyển của nước từ nơi này đến nơi khác.', 'Water moves down a water potential gradient.'],
    ['active transport', 'vận chuyển chủ động', '/ˈæktɪv ˈtrænspɔːt/', 'Movement of substances against a concentration gradient, using ATP.', 'Sự vận chuyển chất ngược gradient nồng độ, tiêu tốn ATP.', 'Mineral ions are often taken up by active transport.'],
    ['xylem', 'mạch gỗ', '/ˈzaɪləm/', 'The tissue that transports water and mineral ions from roots to leaves.', 'Mô vận chuyển nước và ion khoáng từ rễ lên lá.', 'Water travels up the plant in the xylem.'],
    ['phloem', 'mạch rây', '/ˈfləʊem/', 'The tissue that transports organic compounds from sources to sinks.', 'Mô vận chuyển chất hữu cơ từ nơi nguồn đến nơi chứa, nơi cần.', 'Sugars move through the phloem to fruits and roots.'],
    ['transpiration', 'thoát hơi nước', '/ˌtrænspəˈreɪʃn/', 'The loss of water vapour from leaves, mainly through stomata.', 'Sự mất hơi nước ở lá, chủ yếu qua khí khổng.', 'Transpiration pulls water up the xylem.'],
    ['stomata', 'khí khổng', '/ˈstəʊmətə/', 'Pores on leaves, bordered by guard cells, for gas exchange and transpiration.', 'Lỗ trên lá do hai tế bào bảo vệ tạo thành, nơi trao đổi khí và thoát hơi nước.', 'Most stomata are on the lower leaf surface.'],
    ['guard cells', 'tế bào bảo vệ (tế bào khí khổng)', '/ɡɑːd selz/', 'The pair of cells that open and close a stoma.', 'Cặp tế bào hình hạt đậu đóng mở khe khí khổng.', 'Guard cells swell with water and the stoma opens.'],
    ['essential element', 'nguyên tố thiết yếu', '/ɪˈsenʃl ˈelɪmənt/', 'An element a plant must have to complete its life cycle.', 'Nguyên tố cây bắt buộc phải có để hoàn thành chu trình sống.', 'Nitrogen is an essential element for plants.'],
    ['nitrogen fixation', 'cố định nitrogen (đạm)', '/ˈnaɪtrədʒən fɪkˈseɪʃn/', 'The conversion of nitrogen gas into compounds plants can use, by some bacteria.', 'Sự chuyển N₂ thành hợp chất cây dùng được nhờ một số vi khuẩn.', 'Bacteria in legume root nodules carry out nitrogen fixation.'],
    ['root pressure', 'áp suất rễ (lực đẩy của rễ)', '/ruːt ˈpreʃə/', 'The pressure from roots that pushes water up the xylem.', 'Áp lực từ rễ đẩy nước lên mạch gỗ.', 'Root pressure can cause guttation in small plants.'],
  ],
  summaryEn: [
    'Water is a solvent, a raw material for photosynthesis, a transport medium and a temperature regulator; essential minerals include macronutrients and micronutrients.',
    'Roots absorb water by osmosis through root hairs; mineral ions are absorbed passively and actively (using ATP) and enter the xylem via apoplast and symplast pathways.',
    'The xylem stream carries water and minerals from roots to leaves, driven mainly by transpiration pull, cohesion of the water column and root pressure; the phloem stream carries organic compounds from sources to sinks.',
    'Transpiration through stomata creates the pull, cools the leaf and lets CO₂ in; guard cells swell to open stomata and lose water to close them.',
    'Plants take up nitrogen as NH₄⁺ and NO₃⁻ from fertilisers, decomposing organic matter and biological nitrogen fixation; watering and fertilising must be sensible.',
  ],
};
