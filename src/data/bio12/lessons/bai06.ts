import { LessonPack } from '../../bio10/types';

/** Sinh học 12 KNTT – Bài 6: Thực hành tách chiết DNA. */
export const bai06_12: LessonPack = {
  id: 'b12_bai06_thuc_hanh_tach_chiet_dna',
  grade: 12,
  lesson: 6,
  chapter: 'b12_chuong1',
  titleVi: 'Bài 6. Thực hành: Tách chiết DNA',
  titleEn: 'Practical: DNA Extraction',
  pages: 'SGK Sinh học 12 – Bài 6',
  modelId: 'b12_m06_dna_extraction_lab',
  descriptionVi: 'Thực hành tách chiết DNA từ tế bào bằng dụng cụ đơn giản: phá vỡ tế bào bằng dung dịch chất tẩy rửa và muối, lọc bỏ cặn, kết tủa DNA bằng cồn lạnh tạo sợi trắng. Mô hình 3D mô phỏng các bước trên bàn thực hành.',
  minutes: 45,
  isPractice: true,
  objectives: [
    'Trình bày được nguyên lí tách chiết DNA: phá màng tế bào và màng nhân, tách DNA khỏi protein và các thành phần khác, kết tủa DNA bằng cồn lạnh.',
    'Thực hiện được các bước tách chiết DNA từ mẫu tế bào bằng dụng cụ, hoá chất đơn giản và quan sát sợi DNA kết tủa.',
    'Giải thích được vai trò của chất tẩy rửa, muối, enzyme phân giải protein (nếu dùng) và cồn lạnh trong quy trình.',
    'Tuân thủ quy tắc an toàn phòng thực hành và xử lí mẫu, hoá chất sau thí nghiệm.',
  ],
  keyConcepts: ['Phá vỡ tế bào', 'Chất tẩy rửa – muối', 'Lọc dịch chiết', 'Kết tủa bằng cồn lạnh', 'Sợi DNA trắng', 'An toàn thực hành'],
  sections: [
    {
      heading: 'I. Nguyên lí tách chiết DNA',
      paragraphs: [
        'DNA nằm trong nhân tế bào, liên kết với protein và được bao bọc bởi màng nhân, màng tế bào. Để thu DNA cần ba việc: phá vỡ các màng để giải phóng DNA, loại bỏ protein và mảnh vụn tế bào, rồi làm DNA kết tủa tách khỏi dung dịch.',
        'Chất tẩy rửa (nước rửa chén) hoà tan lipid của màng tế bào và màng nhân; muối giúp trung hoà điện tích âm của gốc phosphate trên DNA, làm các phân tử DNA dễ tụ lại với nhau và tách khỏi protein. DNA không tan trong cồn lạnh nên khi cho cồn lạnh vào dịch chiết, DNA kết tủa thành các sợi trắng có thể nhìn thấy và quấn lấy bằng que thuỷ tinh.',
      ],
    },
    {
      heading: 'II. Chuẩn bị',
      paragraphs: [
        'Mẫu vật thường dùng là tế bào thực vật giàu DNA và dễ nghiền như chuối chín, hành tây, đậu xanh nảy mầm hoặc tế bào niêm mạc miệng. Dụng cụ gồm cốc, ống nghiệm hoặc ống đong, phễu và giấy lọc (hoặc vải lọc), que khuấy thuỷ tinh, cối nghiền. Hoá chất gồm dung dịch chất tẩy rửa pha muối, cồn lạnh (để trong tủ lạnh hoặc ướp đá), nước ấm.',
      ],
      bulletPoints: [
        'Cồn phải thật lạnh để DNA kết tủa rõ và ít bị phân giải.',
        'Nếu có điều kiện, thêm nước ép dứa hoặc dung dịch enzyme protease để phân giải protein liên kết với DNA, giúp sợi DNA sạch và dài hơn.',
      ],
    },
    {
      heading: 'III. Các bước tiến hành',
      paragraphs: [
        'Nghiền nát mẫu trong cối để phá vỡ thành tế bào và mô. Cho mẫu đã nghiền vào dung dịch chất tẩy rửa – muối ấm, khuấy nhẹ và để yên vài phút cho màng tế bào, màng nhân bị phá, DNA giải phóng vào dung dịch. Tránh khuấy mạnh hoặc lắc dữ vì lực cơ học làm đứt gãy phân tử DNA dài.',
        'Lọc hỗn hợp qua giấy lọc để loại bỏ cặn mô, thu dịch lọc trong. Rót nhẹ cồn lạnh dọc thành ống nghiệm sao cho cồn tạo thành lớp riêng phía trên dịch lọc, không trộn lẫn ngay. Để yên vài phút: tại mặt phân cách hai lớp, DNA kết tủa thành sợi trắng đục, dùng que thuỷ tinh quay nhẹ để quấn và vớt sợi DNA ra quan sát.',
      ],
      highlightBox: 'Khuấy nhẹ tay, rót cồn lạnh nhẹ dọc thành ống: DNA dài và mảnh, thao tác mạnh sẽ làm đứt sợi DNA và khó quan sát kết tủa.',
    },
    {
      heading: 'IV. Quan sát, giải thích và an toàn',
      paragraphs: [
        'Sợi trắng thu được chủ yếu là DNA của hàng triệu tế bào tụ lại, kèm một ít RNA và protein còn sót. Mẫu càng nhiều tế bào, nghiền càng kĩ, cồn càng lạnh thì lượng DNA kết tủa càng nhiều, sợi càng rõ. DNA tách chiết thô này dùng để quan sát tính chất vật lí; muốn nghiên cứu sâu cần tinh sạch thêm bằng các kĩ thuật phòng thí nghiệm chuyên dụng.',
        'Khi thực hành cần đeo găng tay, kính bảo hộ, không nếm mẫu và hoá chất, tránh cồn gần ngọn lửa, rửa tay sau khi làm và đổ bỏ hoá chất, mẫu vật đúng nơi quy định.',
      ],
    },
  ],
  core: [
    'Nguyên lí: phá màng tế bào/màng nhân giải phóng DNA, lọc bỏ cặn, kết tủa DNA bằng cồn lạnh.',
    'Chất tẩy rửa hoà tan lipid của màng; muối trung hoà điện tích phosphate giúp DNA tụ lại, tách khỏi protein.',
    'DNA không tan trong cồn lạnh nên kết tủa thành sợi trắng tại mặt phân cách cồn – dịch lọc.',
    'Thao tác nhẹ tay tránh đứt DNA; tuân thủ an toàn phòng thực hành.',
  ],
  mcq: [
    ['Mục đích của chất tẩy rửa trong tách chiết DNA là', ['kết tủa DNA', 'hoà tan lipid, phá màng tế bào và màng nhân', 'nhuộm màu DNA', 'phân giải DNA thành nucleotide'], 1, 'Chất tẩy rửa phá màng, giải phóng DNA vào dung dịch.'],
    ['Vai trò của muối trong dung dịch tách chiết là', ['làm DNA tan tốt hơn trong cồn', 'trung hoà điện tích âm của DNA, giúp DNA tụ lại và tách khỏi protein', 'giết chết tế bào', 'tạo màu trắng cho DNA'], 1, 'Ion muối trung hoà gốc phosphate mang điện tích âm của DNA.'],
    ['DNA kết tủa khi cho cồn lạnh vào dịch chiết vì', ['DNA tan tốt trong cồn lạnh', 'DNA không tan trong cồn lạnh', 'cồn phân giải DNA', 'cồn làm DNA đổi màu'], 1, 'DNA ít tan trong cồn lạnh nên tách ra thành sợi kết tủa.'],
    ['Vì sao cồn dùng để kết tủa DNA cần để lạnh?', ['Để DNA kết tủa rõ hơn và hạn chế phân giải', 'Để cồn bay hơi nhanh', 'Để giết vi khuẩn trong mẫu', 'Để dung dịch đổi màu'], 0, 'Cồn lạnh giúp DNA kết tủa tốt và bền hơn.'],
    ['Bước lọc hỗn hợp sau khi phá tế bào nhằm', ['thu DNA trên giấy lọc', 'loại bỏ cặn mô, thu dịch chứa DNA', 'làm DNA kết tủa', 'phân giải protein'], 1, 'Dịch lọc trong chứa DNA hoà tan, cặn bị giữ lại.'],
    ['Khi khuấy hỗn hợp tách chiết cần khuấy nhẹ vì', ['khuấy mạnh làm DNA bị đứt gãy', 'khuấy mạnh làm cồn bay hơi', 'khuấy mạnh làm mất muối', 'khuấy mạnh làm mẫu đổi màu'], 0, 'Phân tử DNA dài và mảnh, lực cơ học mạnh làm đứt sợi.'],
    ['Sợi trắng quan sát được sau khi cho cồn lạnh chủ yếu là', ['protein của tế bào', 'DNA của nhiều tế bào kết tủa', 'muối kết tinh', 'chất tẩy rửa đông lại'], 1, 'DNA kết tủa thành sợi trắng tại mặt phân cách hai lớp chất lỏng.'],
    ['Nước ép dứa (chứa enzyme protease) được thêm vào nhằm', ['phá màng tế bào', 'phân giải protein liên kết với DNA', 'kết tủa DNA', 'trung hoà muối'], 1, 'Protease phân giải protein, giúp DNA sạch và dài hơn.'],
    ['Mẫu vật nào sau đây thường được dùng để tách chiết DNA trong bài thực hành?', ['Chuối chín hoặc hành tây', 'Đá vôi', 'Cát sạch', 'Nước cất'], 0, 'Mẫu giàu tế bào, dễ nghiền như chuối, hành tây cho nhiều DNA.'],
    ['Quy tắc an toàn nào đúng khi thực hành tách chiết DNA?', ['Nếm thử hoá chất để kiểm tra', 'Để cồn gần ngọn lửa cho ấm', 'Đeo găng tay, kính bảo hộ và rửa tay sau khi làm', 'Đổ hoá chất xuống bồn rửa tuỳ ý'], 2, 'Cần bảo hộ, tránh lửa gần cồn và xử lí chất thải đúng quy định.'],
  ],
  tf: [
    ['DNA nằm chủ yếu trong nhân tế bào nên phải phá màng nhân mới giải phóng được DNA.', true, 'Ngoài DNA nhân còn có DNA ti thể, lục lạp với lượng nhỏ hơn.'],
    ['Rót cồn lạnh thật mạnh và khuấy đều ngay sẽ giúp DNA kết tủa thành sợi dài rõ hơn.', false, 'Cần rót nhẹ tạo lớp, khuấy mạnh làm đứt sợi DNA.'],
    ['Sợi DNA thu được trong bài thực hành là DNA tinh khiết tuyệt đối.', false, 'Đó là DNA thô, còn lẫn RNA và protein.'],
    ['Nghiền nát mẫu giúp phá vỡ mô và thành tế bào, tăng lượng DNA thu được.', true, 'Nghiền kĩ giúp giải phóng DNA từ nhiều tế bào hơn.'],
  ],
  terms: [
    ['DNA extraction', 'tách chiết DNA', '/ˌdiː en ˈeɪ ɪkˈstrækʃn/', 'The process of isolating DNA from cells.', 'Quá trình tách DNA ra khỏi tế bào.', 'DNA extraction starts by breaking the cells open.'],
    ['cell membrane', 'màng tế bào', '/sel ˈmembreɪn/', 'The lipid layer surrounding the cell.', 'Lớp lipid bao quanh tế bào.', 'Detergent dissolves the cell membrane.'],
    ['detergent', 'chất tẩy rửa', '/dɪˈtɜːdʒənt/', 'A substance that dissolves lipids in membranes.', 'Chất hoà tan lipid của các màng sinh học.', 'Detergent breaks open the membranes.'],
    ['lysis', 'phá vỡ tế bào', '/ˈlaɪsɪs/', 'Breaking open cells to release their contents.', 'Phá vỡ tế bào để giải phóng chất chứa bên trong.', 'Lysis releases DNA into the solution.'],
    ['filtration', 'lọc', '/fɪlˈtreɪʃn/', 'Separating solid debris from a liquid using a filter.', 'Tách cặn rắn khỏi chất lỏng bằng giấy lọc.', 'Filtration removes cell debris.'],
    ['precipitation', 'kết tủa', '/prɪˌsɪpɪˈteɪʃn/', 'The process by which a dissolved substance separates as a solid.', 'Quá trình chất hoà tan tách ra thành dạng rắn.', 'Cold alcohol causes DNA precipitation.'],
    ['ethanol', 'cồn (ethanol)', '/ˈeθənɒl/', 'The alcohol used to precipitate DNA.', 'Cồn dùng để kết tủa DNA.', 'Pour cold ethanol gently down the tube wall.'],
    ['protease', 'protease (enzyme phân giải protein)', '/ˈprəʊtieɪs/', 'An enzyme that breaks down proteins.', 'Enzyme phân giải protein.', 'Protease removes proteins bound to DNA.'],
    ['test tube', 'ống nghiệm', '/test tjuːb/', 'A glass tube used for small-scale experiments.', 'Ống thuỷ tinh dùng trong thí nghiệm quy mô nhỏ.', 'DNA appears at the interface in the test tube.'],
    ['mortar', 'cối nghiền', '/ˈmɔːtə/', 'A bowl used to grind samples.', 'Cối dùng để nghiền mẫu vật.', 'Grind the sample in a mortar.'],
    ['interface', 'mặt phân cách', '/ˈɪntəfeɪs/', 'The boundary between two liquid layers.', 'Ranh giới giữa hai lớp chất lỏng.', 'White DNA strands form at the interface.'],
    ['safety goggles', 'kính bảo hộ', '/ˈseɪfti ˈɡɒɡlz/', 'Protective glasses worn in the laboratory.', 'Kính bảo vệ mắt khi thực hành.', 'Wear safety goggles during the practical.'],
  ],
  summaryEn: [
    'DNA extraction isolates DNA from cells in three steps: breaking membranes, removing debris and proteins, and precipitating the DNA.',
    'Detergent dissolves membrane lipids, while salt neutralises the negative charge of DNA and helps it separate from proteins.',
    'After filtration, cold ethanol is layered gently on the extract; DNA is insoluble in cold alcohol and precipitates as white strands at the interface.',
    'Gentle handling keeps the long DNA molecules intact, and laboratory safety rules must be followed throughout.',
  ],
};
