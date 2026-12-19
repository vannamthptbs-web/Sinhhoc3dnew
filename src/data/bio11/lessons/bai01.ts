import { LessonPack } from '../../bio10/types';

/** Sinh học 11 KNTT – Bài 1. Trang SGK chưa đối chiếu chắc nên ghi thận trọng theo bài. */
export const bai01_11: LessonPack = {
  id: 'b11_bai01_khai_quat_trao_doi_chat',
  grade: 11,
  lesson: 1,
  chapter: 'b11_chuong1',
  titleVi: 'Bài 1. Khái quát về trao đổi chất và chuyển hoá năng lượng',
  titleEn: 'Overview of Metabolism and Energy Conversion',
  pages: 'SGK Sinh học 11 – Bài 1',
  modelId: 'b11_m01_metabolism_overview',
  descriptionVi: 'Khái quát trao đổi chất và chuyển hoá năng lượng ở sinh vật: vai trò, các dấu hiệu đặc trưng (thu nhận, biến đổi đồng hoá – dị hoá ở tế bào, thải chất), ba giai đoạn chuyển hoá năng lượng trong sinh giới và hai phương thức tự dưỡng – dị dưỡng.',
  minutes: 45,
  objectives: [
    'Phát biểu được khái niệm trao đổi chất, chuyển hoá năng lượng và nêu được vai trò của chúng đối với sinh vật.',
    'Trình bày được các dấu hiệu đặc trưng của trao đổi chất và chuyển hoá năng lượng: thu nhận chất, biến đổi ở tế bào (đồng hoá, dị hoá), thải chất.',
    'Phân biệt được đồng hoá với dị hoá; tự dưỡng (quang tự dưỡng, hoá tự dưỡng) với dị dưỡng.',
    'Trình bày được ba giai đoạn chuyển hoá năng lượng trong sinh giới và vai trò của ATP.',
  ],
  keyConcepts: ['Thu nhận – biến đổi – thải', 'Đồng hoá (tổng hợp)', 'Dị hoá (phân giải)', 'ATP – đồng tiền năng lượng', 'Tự dưỡng', 'Dị dưỡng'],
  sections: [
    {
      heading: 'I. Vai trò của trao đổi chất và chuyển hoá năng lượng',
      paragraphs: [
        'Trao đổi chất là tập hợp các biến đổi hoá học diễn ra trong cơ thể sinh vật: sinh vật thu nhận các chất từ môi trường, biến đổi chúng thành các chất cần thiết cho cơ thể, đồng thời thải ra môi trường các chất không cần thiết. Chuyển hoá năng lượng là quá trình biến đổi năng lượng từ dạng này sang dạng khác (ví dụ quang năng thành hoá năng, hoá năng thành cơ năng và nhiệt năng). Hai quá trình này luôn diễn ra đồng thời, gắn bó chặt chẽ với nhau.',
        'Trao đổi chất và chuyển hoá năng lượng giúp sinh vật tồn tại và phát triển: cung cấp nguyên liệu để xây dựng, sửa chữa cơ thể và năng lượng cho mọi hoạt động sống như vận động, cảm ứng, sinh trưởng, sinh sản. Ngừng trao đổi chất thì sinh vật ngừng sống.',
      ],
      highlightBox: 'Trao đổi chất và chuyển hoá năng lượng là dấu hiệu cơ bản của sự sống: không có trao đổi chất, không có sự sống.',
    },
    {
      heading: 'II. Các dấu hiệu đặc trưng của trao đổi chất và chuyển hoá năng lượng',
      bulletPoints: [
        'Thu nhận các chất từ môi trường: thực vật hấp thụ nước, ion khoáng qua rễ, lấy CO₂ qua khí khổng và nhận ánh sáng qua lá; động vật lấy thức ăn, nước uống, O₂ qua hệ tiêu hoá và hệ hô hấp.',
        'Biến đổi các chất kèm theo chuyển hoá năng lượng ở tế bào: các chất được vận chuyển tới tế bào và tham gia đồng hoá, dị hoá (xem mục dưới). Đây là khâu trung tâm, nơi các phản ứng hoá học thật sự diễn ra.',
        'Thải các chất vào môi trường: CO₂, hơi nước, chất bài tiết, chất cặn bã… được đưa ra ngoài qua khí khổng, phổi, thận, da, hệ tiêu hoá.',
        'Trao đổi chất ở cấp cơ thể (ăn, thở, vận chuyển, bài tiết) phục vụ trao đổi chất ở cấp tế bào; hai cấp độ liên quan chặt chẽ với nhau.',
      ],
    },
    {
      heading: 'Đồng hoá và dị hoá ở tế bào',
      bulletPoints: [
        'Đồng hoá (tổng hợp): tổng hợp các chất hữu cơ phức tạp từ các chất đơn giản, kèm theo tích luỹ năng lượng trong các liên kết hoá học. Ví dụ: quang hợp tổng hợp glucose từ CO₂ và H₂O; tổng hợp protein từ amino acid.',
        'Dị hoá (phân giải): phân giải các chất hữu cơ phức tạp thành các chất đơn giản, kèm theo giải phóng năng lượng. Ví dụ: hô hấp tế bào phân giải glucose, tạo ATP và toả nhiệt.',
        'Đồng hoá và dị hoá diễn ra đồng thời, đối lập nhưng thống nhất: sản phẩm của quá trình này là nguyên liệu của quá trình kia; năng lượng giải phóng từ dị hoá cung cấp cho đồng hoá.',
      ],
      formulaBox: {
        title: 'ATP – dạng năng lượng tế bào sử dụng trực tiếp',
        formulas: ['ATP ⇌ ADP + Pi + năng lượng (cho hoạt động sống)'],
      },
    },
    {
      heading: 'III. Các giai đoạn chuyển hoá năng lượng trong sinh giới',
      bulletPoints: [
        'Giai đoạn tổng hợp: năng lượng ánh sáng (hoặc năng lượng từ oxi hoá chất vô cơ) được chuyển thành hoá năng tích luỹ trong các phân tử hữu cơ nhờ quang hợp (hoặc hoá tổng hợp).',
        'Giai đoạn phân giải: hô hấp tế bào phân giải các phân tử hữu cơ lớn (carbohydrate, lipid, protein) thành phân tử nhỏ, chuyển hoá năng tích luỹ thành dạng dễ sử dụng như ATP, NADH.',
        'Giai đoạn huy động năng lượng: ATP được dùng cho tổng hợp chất sống, vận động, cảm ứng, sinh trưởng, sinh sản… Cuối cùng các dạng năng lượng đều chuyển thành nhiệt năng toả ra môi trường, nên năng lượng trong sinh giới đi một chiều, còn vật chất được quay vòng.',
      ],
    },
    {
      heading: 'IV. Các phương thức trao đổi chất và chuyển hoá năng lượng',
      bulletPoints: [
        'Tự dưỡng: sinh vật tự tổng hợp chất hữu cơ từ chất vô cơ. Quang tự dưỡng dùng năng lượng ánh sáng (thực vật, tảo, vi khuẩn lam); hoá tự dưỡng dùng năng lượng từ oxi hoá chất vô cơ (một số vi khuẩn).',
        'Dị dưỡng: sinh vật lấy chất hữu cơ có sẵn từ sinh vật tự dưỡng hoặc động vật khác, qua tiêu hoá, hấp thụ và đồng hoá để xây dựng cơ thể và lấy năng lượng (động vật, nấm, đa số vi khuẩn).',
        'Sinh vật tự dưỡng là mắt xích đầu tiên tạo nguồn chất hữu cơ và năng lượng cho hầu hết sinh vật dị dưỡng.',
      ],
    },
  ],
  core: [
    'Trao đổi chất: thu nhận chất từ môi trường, biến đổi trong cơ thể và thải chất không cần thiết; luôn kèm theo chuyển hoá năng lượng.',
    'Đồng hoá tổng hợp chất phức tạp từ chất đơn giản và tích luỹ năng lượng; dị hoá phân giải chất phức tạp và giải phóng năng lượng.',
    'Chuyển hoá năng lượng trong sinh giới gồm ba giai đoạn: tổng hợp, phân giải và huy động năng lượng; ATP là dạng năng lượng tế bào dùng trực tiếp.',
    'Tự dưỡng tự tổng hợp chất hữu cơ từ chất vô cơ (quang tự dưỡng, hoá tự dưỡng); dị dưỡng lấy chất hữu cơ có sẵn từ sinh vật khác.',
    'Trao đổi chất và chuyển hoá năng lượng cung cấp vật chất và năng lượng cho mọi hoạt động sống; ngừng trao đổi chất là ngừng sống.',
  ],
  mcq: [
    ['Trao đổi chất ở sinh vật là quá trình', ['chỉ thu nhận thức ăn từ môi trường', 'thu nhận, biến đổi các chất trong cơ thể và thải chất không cần thiết', 'chỉ thải chất cặn bã ra môi trường', 'biến đổi năng lượng thành nhiệt'], 1, 'Trao đổi chất gồm thu nhận, biến đổi và thải chất, luôn kèm chuyển hoá năng lượng.'],
    ['Quá trình tổng hợp chất hữu cơ phức tạp từ chất đơn giản, tích luỹ năng lượng là', ['dị hoá', 'hô hấp tế bào', 'đồng hoá', 'bài tiết'], 2, 'Đồng hoá (tổng hợp) cần năng lượng và tích luỹ năng lượng trong liên kết hoá học.'],
    ['Dị hoá có đặc điểm nào sau đây?', ['Tổng hợp protein từ amino acid', 'Phân giải chất phức tạp thành chất đơn giản, giải phóng năng lượng', 'Cần cung cấp năng lượng từ bên ngoài', 'Chỉ diễn ra ở thực vật'], 1, 'Dị hoá phân giải chất hữu cơ, giải phóng năng lượng tạo ATP.'],
    ['Dạng năng lượng tế bào sử dụng trực tiếp cho hoạt động sống là', ['quang năng', 'nhiệt năng', 'ATP', 'điện năng'], 2, 'ATP thuỷ phân thành ADP + Pi giải phóng năng lượng cho tế bào.'],
    ['Ba giai đoạn chuyển hoá năng lượng trong sinh giới theo thứ tự là', ['phân giải, tổng hợp, huy động', 'tổng hợp, phân giải, huy động', 'huy động, tổng hợp, phân giải', 'tổng hợp, huy động, phân giải'], 1, 'Tổng hợp tích luỹ hoá năng, phân giải tạo ATP, huy động dùng ATP cho hoạt động sống.'],
    ['Thực vật, tảo và vi khuẩn lam thuộc nhóm', ['hoá dị dưỡng', 'quang tự dưỡng', 'hoá tự dưỡng', 'quang dị dưỡng'], 1, 'Chúng dùng năng lượng ánh sáng tổng hợp chất hữu cơ từ CO₂ và H₂O.'],
    ['Động vật và nấm thuộc nhóm dinh dưỡng nào?', ['Tự dưỡng', 'Quang tự dưỡng', 'Dị dưỡng', 'Hoá tự dưỡng'], 2, 'Chúng lấy chất hữu cơ có sẵn từ sinh vật khác.'],
    ['Ví dụ nào sau đây thuộc đồng hoá?', ['Hô hấp phân giải glucose', 'Quang hợp tạo glucose từ CO₂ và H₂O', 'Tiêu hoá protein thành amino acid', 'Bài tiết urea'], 1, 'Quang hợp tổng hợp chất hữu cơ, tích luỹ quang năng thành hoá năng.'],
    ['Năng lượng trong sinh giới có đặc điểm', ['quay vòng khép kín', 'đi một chiều, cuối cùng toả thành nhiệt', 'không bao giờ mất đi khỏi sinh vật', 'chỉ truyền từ động vật sang thực vật'], 1, 'Năng lượng đi một chiều và dần toả thành nhiệt; vật chất mới quay vòng.'],
    ['Trao đổi chất ở cấp cơ thể có vai trò chủ yếu là', ['thay thế trao đổi chất ở tế bào', 'phục vụ trao đổi chất ở cấp tế bào', 'chỉ để thải chất', 'chỉ diễn ra khi sinh vật vận động'], 1, 'Ăn, thở, vận chuyển, bài tiết đều phục vụ các phản ứng hoá học trong tế bào.'],
  ],
  tf: [
    ['Đồng hoá và dị hoá diễn ra đồng thời và liên quan chặt chẽ với nhau.', true, 'Sản phẩm của quá trình này là nguyên liệu của quá trình kia.'],
    ['Sinh vật tự dưỡng không cần thu nhận bất kì chất nào từ môi trường.', false, 'Cây tự dưỡng vẫn phải hấp thụ nước, ion khoáng và CO₂ từ môi trường.'],
    ['ATP được tạo ra chủ yếu ở giai đoạn phân giải và được dùng ở giai đoạn huy động năng lượng.', true, 'Hô hấp tạo ATP; ATP cung cấp năng lượng cho hoạt động sống.'],
    ['Chuyển hoá năng lượng có thể diễn ra độc lập, không liên quan đến trao đổi chất.', false, 'Hai quá trình luôn diễn ra đồng thời, gắn bó chặt chẽ.'],
  ],
  terms: [
    ['metabolism', 'trao đổi chất', '/məˈtæbəlɪzəm/', 'All the chemical reactions in an organism that take in, transform and release substances.', 'Tập hợp các biến đổi hoá học trong cơ thể: thu nhận, biến đổi và thải chất.', 'Metabolism is a basic sign of life.'],
    ['energy conversion', 'chuyển hoá năng lượng', '/ˈenədʒi kənˈvɜːʃn/', 'The transformation of energy from one form to another in living organisms.', 'Quá trình biến đổi năng lượng từ dạng này sang dạng khác trong sinh vật.', 'Photosynthesis is an energy conversion from light to chemical energy.'],
    ['anabolism', 'đồng hoá', '/əˈnæbəlɪzəm/', 'Reactions that build complex organic compounds from simple substances, storing energy.', 'Quá trình tổng hợp chất hữu cơ phức tạp từ chất đơn giản, tích luỹ năng lượng.', 'Photosynthesis is an anabolic process.'],
    ['catabolism', 'dị hoá', '/kəˈtæbəlɪzəm/', 'Reactions that break down complex organic compounds into simple substances, releasing energy.', 'Quá trình phân giải chất hữu cơ phức tạp thành chất đơn giản, giải phóng năng lượng.', 'Cellular respiration is a catabolic process.'],
    ['autotroph', 'sinh vật tự dưỡng', '/ˈɔːtətrəʊf/', 'An organism that makes its own organic compounds from inorganic substances.', 'Sinh vật tự tổng hợp chất hữu cơ từ chất vô cơ.', 'Green plants are autotrophs.'],
    ['heterotroph', 'sinh vật dị dưỡng', '/ˈhetərətrəʊf/', 'An organism that obtains organic compounds from other organisms.', 'Sinh vật lấy chất hữu cơ có sẵn từ sinh vật khác.', 'Animals and fungi are heterotrophs.'],
    ['photoautotroph', 'sinh vật quang tự dưỡng', '/ˌfəʊtəʊˈɔːtətrəʊf/', 'An autotroph that uses light energy to make organic compounds.', 'Sinh vật tự dưỡng dùng năng lượng ánh sáng để tổng hợp chất hữu cơ.', 'Algae are photoautotrophs.'],
    ['chemoautotroph', 'sinh vật hoá tự dưỡng', '/ˌkiːməʊˈɔːtətrəʊf/', 'An autotroph that uses energy from oxidising inorganic substances.', 'Sinh vật tự dưỡng dùng năng lượng từ oxi hoá chất vô cơ.', 'Some bacteria are chemoautotrophs.'],
    ['ATP (adenosine triphosphate)', 'ATP – đồng tiền năng lượng', '/ˌeɪ tiː ˈpiː/', 'The molecule that stores and supplies energy directly for cell activities.', 'Phân tử tích luỹ và cung cấp năng lượng trực tiếp cho hoạt động của tế bào.', 'ATP hydrolysis releases energy for muscle contraction.'],
    ['uptake', 'sự thu nhận (chất)', '/ˈʌpteɪk/', 'The taking in of substances from the environment by an organism.', 'Sự lấy các chất từ môi trường vào cơ thể sinh vật.', 'Roots carry out the uptake of water and minerals.'],
    ['excretion', 'sự thải chất / bài tiết', '/ɪkˈskriːʃn/', 'The removal of waste substances from the body.', 'Sự đưa các chất thải, chất không cần thiết ra khỏi cơ thể.', 'Excretion removes urea from the blood.'],
    ['chemical energy', 'hoá năng', '/ˈkemɪkl ˈenədʒi/', 'Energy stored in the chemical bonds of compounds.', 'Năng lượng tích luỹ trong các liên kết hoá học của hợp chất.', 'Glucose stores chemical energy.'],
  ],
  summaryEn: [
    'Metabolism is the set of chemical changes by which organisms take in substances, transform them and release wastes, always together with energy conversion.',
    'Anabolism builds complex organic compounds from simple substances and stores energy; catabolism breaks complex compounds down and releases energy.',
    'Energy conversion in the living world has three stages: synthesis, breakdown and mobilisation of energy, with ATP as the directly usable form.',
    'Autotrophs make organic compounds from inorganic substances (photoautotrophs and chemoautotrophs); heterotrophs obtain ready-made organic compounds from other organisms.',
    'Metabolism and energy conversion supply the materials and energy for all life activities; when metabolism stops, life stops.',
  ],
};
