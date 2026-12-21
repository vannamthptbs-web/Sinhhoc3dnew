import { LessonPack } from '../../bio10/types';

/** Sinh học 12 KNTT – Bài 32: Thực hành thiết kế hệ sinh thái nhân tạo. */
export const bai32_12: LessonPack = {
  id: 'b12_bai32_thuc_hanh_he_sinh_thai_nhan_tao',
  grade: 12,
  lesson: 32,
  chapter: 'b12_chuong7',
  isPractice: true,
  titleVi: 'Bài 32. Thực hành: Thiết kế một hệ sinh thái nhân tạo',
  titleEn: 'Practical: Designing an Artificial Ecosystem',
  pages: 'SGK Sinh học 12 – Bài 32',
  modelId: 'b12_m32_artificial_ecosystem_lab',
  descriptionVi: 'Thực hành thiết kế hệ sinh thái nhân tạo như bể thuỷ sinh, terrarium hoặc vườn nhỏ: xác định mục tiêu, chọn sinh vật sản xuất – tiêu thụ – phân giải, bố trí ánh sáng, nước, giá thể, dự kiến chu trình vật chất và kế hoạch theo dõi, điều chỉnh để hệ ổn định. Mô hình 3D mô phỏng bể thuỷ sinh và terrarium với các mắt xích dinh dưỡng.',
  minutes: 45,
  objectives: [
    'Thiết kế được một hệ sinh thái nhân tạo có đủ sinh vật sản xuất, tiêu thụ, phân giải.',
    'Giải thích được vai trò của ánh sáng, nước, giá thể, khí CO₂ và O₂ trong hệ.',
    'Dự kiến được chu trình vật chất, dòng năng lượng và các yếu tố gây mất cân bằng.',
    'Lập được kế hoạch theo dõi, ghi chép và điều chỉnh; chăm sóc sinh vật có trách nhiệm.',
  ],
  keyConcepts: ['Hệ sinh thái nhân tạo', 'Sinh vật sản xuất', 'Sinh vật tiêu thụ', 'Sinh vật phân giải', 'Cân bằng sinh thái', 'Theo dõi – điều chỉnh'],
  sections: [
    {
      heading: 'I. Mục tiêu và nguyên tắc thiết kế',
      paragraphs: [
        'Hệ sinh thái nhân tạo là hệ do con người tạo ra và duy trì, như bể thuỷ sinh, terrarium (hệ cây trong bình kín hoặc hở), ao nuôi, vườn rau. Dù nhỏ, hệ vẫn cần quần xã sinh vật và sinh cảnh phù hợp: ánh sáng, nước, nhiệt độ, giá thể, không gian sống.',
        'Nguyên tắc thiết kế: chọn loài phù hợp điều kiện sẵn có và không xâm hại; đủ ba nhóm dinh dưỡng; tỉ lệ sinh vật hợp lí để không quá tải; nguồn năng lượng rõ ràng (ánh sáng mặt trời hoặc đèn); có kế hoạch chăm sóc lâu dài, không thả sinh vật lạ ra tự nhiên sau thực hành.',
      ],
      bulletPoints: [
        'Xác định mục tiêu: quan sát chu trình vật chất, nuôi cá cảnh, trồng cây, hay mô hình vườn.',
        'Chọn quy mô vừa sức chăm sóc; hệ càng nhỏ càng dễ biến động.',
        'Ưu tiên loài bản địa, dễ nuôi; tránh loài xâm hại, loài có độc, loài cần giấy phép.',
      ],
    },
    {
      heading: 'II. Thiết kế bể thuỷ sinh',
      paragraphs: [
        'Bể thuỷ sinh gồm nước, nền cát sỏi, cây thuỷ sinh (sinh vật sản xuất), cá hoặc tép, ốc (sinh vật tiêu thụ), vi khuẩn và nấm trong nền, bộ lọc (sinh vật phân giải). Cây quang hợp hấp thụ CO₂, thải O₂, hấp thụ chất thải chứa đạm; cá hô hấp, ăn thức ăn, thải chất thải; vi khuẩn phân giải chất thải, chuyển hoá amoni thành nitrat cho cây.',
        'Cần bố trí ánh sáng đủ cho cây nhưng tránh nắng gắt gây tảo nở hoa; mật độ cá vừa phải; cho ăn ít, đúng lượng; thay một phần nước định kì; theo dõi nhiệt độ, độ trong, hành vi cá. Cho ăn quá nhiều, quá nhiều cá, thiếu sáng hoặc thừa sáng đều làm hệ mất cân bằng.',
      ],
      highlightBox: 'Cân bằng bể thuỷ sinh: cây tạo O₂ và hấp thụ chất thải, cá – tép tiêu thụ, vi khuẩn phân giải; con người điều tiết ánh sáng, thức ăn, nước.',
    },
    {
      heading: 'III. Thiết kế terrarium và vườn nhỏ',
      paragraphs: [
        'Terrarium gồm lớp sỏi thoát nước, đất, cây nhỏ, rêu, có thể thêm ốc sên nhỏ hoặc giun đất tuỳ thiết kế. Cây quang hợp, thoát hơi nước; hơi nước ngưng tụ trên thành bình, chảy xuống đất tạo chu trình nước thu nhỏ. Vi sinh vật trong đất phân giải lá rụng, trả dinh dưỡng cho cây.',
        'Vườn nhỏ có cây trồng, cỏ, côn trùng thụ phấn như ong, bướm, giun đất và vi sinh vật. Trồng xen nhiều loài, giữ thảm phủ, hạn chế thuốc trừ sâu giúp vườn ổn định, ít sâu bệnh và thu hút sinh vật có ích.',
      ],
    },
    {
      heading: 'IV. Theo dõi, đánh giá và điều chỉnh',
      paragraphs: [
        'Ghi nhật kí theo dõi: ngày, nhiệt độ, ánh sáng, lượng thức ăn, mức nước, sự phát triển của cây, số lượng và hành vi động vật, dấu hiệu bất thường như nước đục, tảo xanh, cây vàng lá, cá nổi đầu. Chụp ảnh cùng góc để so sánh theo thời gian.',
        'Khi hệ lệch cân bằng, điều chỉnh từng yếu tố một: giảm thức ăn, tăng hoặc giảm sáng, tỉa cây, thay một phần nước, giảm mật độ. Báo cáo nêu rõ thiết kế, số liệu thật của nhóm, nguyên nhân thành công hoặc thất bại và cách cải tiến; không bịa số liệu cho đẹp.',
      ],
    },
  ],
  core: [
    'Hệ sinh thái nhân tạo do con người tạo và duy trì, vẫn cần quần xã + sinh cảnh phù hợp.',
    'Đủ ba nhóm: sản xuất (cây), tiêu thụ (cá, tép, côn trùng), phân giải (vi khuẩn, nấm, giun).',
    'Ánh sáng là nguồn năng lượng; vật chất tuần hoàn giữa cây, động vật, vi sinh vật, môi trường.',
    'Quá tải cá, thừa thức ăn, sáng không phù hợp làm hệ mất cân bằng, tảo nở hoa, thiếu oxy.',
    'Theo dõi bằng nhật kí, ảnh, số đo thật; điều chỉnh từng yếu tố và chăm sóc có trách nhiệm.',
  ],
  mcq: [
    ['Hệ sinh thái nhân tạo là', ['hệ hoàn toàn không cần con người', 'hệ do con người tạo ra và duy trì như bể thuỷ sinh, vườn', 'chỉ có trong phòng thí nghiệm', 'hệ không có sinh vật phân giải'], 1, 'Con người thiết kế và chăm sóc hệ.'],
    ['Trong bể thuỷ sinh, cây thuỷ sinh đóng vai trò', ['sinh vật tiêu thụ', 'sinh vật phân giải', 'sinh vật sản xuất', 'vật vô sinh'], 2, 'Cây quang hợp tạo chất hữu cơ và O₂.'],
    ['Vi khuẩn trong nền bể và bộ lọc chủ yếu', ['quang hợp', 'phân giải chất thải, chuyển hoá hợp chất đạm', 'ăn cá', 'tạo ánh sáng'], 1, 'Phân giải và nitrat hoá giúp cây hấp thụ đạm.'],
    ['Cho cá ăn quá nhiều thường gây', ['nước trong hơn', 'chất thải thừa, nước đục, thiếu oxy', 'cây mọc nhanh vô hạn', 'không ảnh hưởng gì'], 1, 'Thừa thức ăn phân huỷ tiêu thụ oxy.'],
    ['Terrarium kín mô phỏng rõ nhất chu trình', ['nitrogen', 'nước: thoát hơi, ngưng tụ, chảy xuống đất', 'phosphorus từ đá', 'carbon hoá thạch'], 1, 'Hơi nước ngưng tụ trên thành bình.'],
    ['Thiết kế hệ nhân tạo nên ưu tiên loài', ['xâm hại, sinh sản rất nhanh', 'bản địa, phù hợp điều kiện, dễ chăm sóc', 'có độc mạnh', 'cần không gian rất lớn'], 1, 'An toàn và bền vững.'],
    ['Ánh sáng quá mạnh, kéo dài trong bể thuỷ sinh dễ gây', ['tảo nở hoa', 'cá lớn nhanh vô hạn', 'nước đóng băng', 'mất vi khuẩn hoàn toàn'], 0, 'Tảo phát triển mạnh khi thừa sáng và dinh dưỡng.'],
    ['Khi hệ mất cân bằng, cách điều chỉnh đúng là', ['thay đổi mọi yếu tố cùng lúc', 'điều chỉnh từng yếu tố và theo dõi kết quả', 'thả thêm thật nhiều cá', 'ngừng ghi chép'], 1, 'Đổi từng yếu tố mới biết nguyên nhân.'],
    ['Sau thực hành, sinh vật trong hệ nhân tạo', ['thả hết ra sông, hồ tự nhiên', 'tiếp tục chăm sóc hoặc bàn giao có trách nhiệm, không thả loài lạ', 'bỏ mặc cho chết', 'đổ ra vườn bất kể loài'], 1, 'Tránh xâm hại hệ sinh thái tự nhiên.'],
    ['Báo cáo thực hành đạt yêu cầu khi', ['số liệu đẹp dù không đo', 'ghi số liệu thật, ảnh theo thời gian, phân tích nguyên nhân', 'chỉ chép lí thuyết', 'không nêu thất bại'], 1, 'Trung thực và có bằng chứng.'],
  ],
  tf: [
    ['Hệ sinh thái nhân tạo vẫn cần sinh vật sản xuất, tiêu thụ và phân giải.', true, 'Ba nhóm dinh dưỡng giữ chu trình vật chất.'],
    ['Bể càng nhiều cá càng cân bằng vì cá tạo oxy.', false, 'Cá hô hấp tiêu thụ oxy; quá tải gây thiếu oxy.'],
    ['Cây thuỷ sinh hấp thụ CO₂ và chất thải chứa đạm, thải O₂.', true, 'Quang hợp và hấp thụ dinh dưỡng.'],
    ['Thả cá cảnh lạ ra hồ tự nhiên là cách bảo tồn tốt.', false, 'Loài lạ có thể xâm hại loài bản địa.'],
  ],
  terms: [
    ['artificial ecosystem', 'hệ sinh thái nhân tạo', '/ˌɑːtɪˈfɪʃl ˈiːkəʊsɪstəm/', 'An ecosystem created and maintained by humans.', 'Hệ sinh thái do con người tạo ra và duy trì.', 'An aquarium is an artificial ecosystem.'],
    ['aquarium', 'bể thuỷ sinh', '/əˈkweəriəm/', 'A tank where aquatic organisms are kept.', 'Bể nuôi sinh vật thuỷ sinh.', 'Plants oxygenate the aquarium.'],
    ['terrarium', 'terrarium (hệ cây trong bình)', '/təˈreəriəm/', 'A container with plants and soil forming a small ecosystem.', 'Bình chứa cây, đất tạo hệ sinh thái nhỏ.', 'Water condenses inside the terrarium.'],
    ['producer', 'sinh vật sản xuất', '/prəˈdjuːsə/', 'An organism that makes organic matter by photosynthesis.', 'Sinh vật tạo chất hữu cơ bằng quang hợp.', 'Aquatic plants are producers.'],
    ['consumer', 'sinh vật tiêu thụ', '/kənˈsjuːmə/', 'An organism that eats other organisms.', 'Sinh vật ăn sinh vật khác.', 'Fish are consumers in the tank.'],
    ['decomposer', 'sinh vật phân giải', '/ˌdiːkəmˈpəʊzə/', 'An organism that breaks down dead matter and waste.', 'Sinh vật phân huỷ xác chết và chất thải.', 'Bacteria act as decomposers.'],
    ['ecological balance', 'cân bằng sinh thái', '/ˌiːkəˈlɒdʒɪkl ˈbæləns/', 'A stable state where populations and resources are in harmony.', 'Trạng thái ổn định giữa quần thể và nguồn sống.', 'Overfeeding breaks ecological balance.'],
    ['substrate', 'giá thể, nền', '/ˈsʌbstreɪt/', 'Material such as soil or gravel that organisms live on or in.', 'Vật liệu như đất, sỏi làm nền sống.', 'Gravel forms the tank substrate.'],
    ['algal bloom', 'tảo nở hoa', '/ˈælɡl bluːm/', 'Rapid growth of algae in nutrient-rich water.', 'Tảo phát triển nhanh trong nước thừa dinh dưỡng.', 'Excess light causes an algal bloom.'],
    ['water change', 'thay nước', '/ˈwɔːtə tʃeɪndʒ/', 'Replacing part of tank water to remove waste.', 'Thay một phần nước bể để loại chất thải.', 'A partial water change helps fish.'],
    ['monitoring', 'theo dõi, giám sát', '/ˈmɒnɪtərɪŋ/', 'Regular observation and recording of changes.', 'Quan sát, ghi chép thay đổi thường xuyên.', 'Monitoring shows if the system is stable.'],
    ['invasive species', 'loài xâm hại', '/ɪnˈveɪsɪv ˈspiːʃiːz/', 'A non-native species that harms local ecosystems.', 'Loài ngoại lai gây hại hệ sinh thái địa phương.', 'Never release invasive species.'],
  ],
  summaryEn: [
    'An artificial ecosystem is created and maintained by humans, such as an aquarium or garden.',
    'It needs producers, consumers and decomposers linked by food chains.',
    'Light supplies energy while matter cycles between plants, animals, microbes and the environment.',
    'Overstocking, overfeeding and unsuitable light cause algal blooms and oxygen shortage.',
    'Monitor with real records and photos, adjust one factor at a time, and never release alien species.',
  ],
};
