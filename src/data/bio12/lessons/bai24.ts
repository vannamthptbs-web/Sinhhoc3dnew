import { LessonPack } from '../../bio10/types';

/** Sinh học 12 KNTT – Bài 24: Sinh thái học quần thể. */
export const bai24_12: LessonPack = {
  id: 'b12_bai24_sinh_thai_quan_the',
  grade: 12,
  lesson: 24,
  chapter: 'b12_chuong6',
  titleVi: 'Bài 24. Sinh thái học quần thể',
  titleEn: 'Population Ecology',
  pages: 'SGK Sinh học 12 – Bài 24',
  modelId: 'b12_m24_population_ecology',
  descriptionVi: 'Quần thể sinh vật và các đặc trưng cơ bản: kích thước, mật độ, kiểu phân bố, cấu trúc tuổi và giới tính; tăng trưởng quần thể theo đường cong chữ J và chữ S, sức chứa của môi trường và biến động số lượng cá thể. Mô hình 3D đàn thỏ đồng cỏ với phân bố, tháp tuổi và đường cong tăng trưởng.',
  minutes: 45,
  objectives: [
    'Nêu được khái niệm quần thể và các đặc trưng cơ bản của quần thể.',
    'Phân biệt được ba kiểu phân bố cá thể và ý nghĩa sinh thái của chúng.',
    'Giải thích được tăng trưởng mũ (chữ J), tăng trưởng logistic (chữ S) và sức chứa K.',
    'Nêu được nguyên nhân biến động số lượng cá thể và cơ chế điều hoà mật độ quần thể.',
  ],
  keyConcepts: ['Quần thể', 'Mật độ', 'Kiểu phân bố', 'Cấu trúc tuổi', 'Tăng trưởng chữ J – chữ S', 'Sức chứa K'],
  sections: [
    {
      heading: 'I. Quần thể và các đặc trưng cơ bản',
      paragraphs: [
        'Quần thể là tập hợp các cá thể cùng loài, cùng sống trong một khoảng không gian xác định, vào một thời điểm nhất định, có khả năng sinh sản tạo thành thế hệ mới. Quần thể là đơn vị tồn tại, sinh sản của loài và là đơn vị tiến hoá cơ sở.',
        'Các đặc trưng cơ bản của quần thể gồm: kích thước (tổng số cá thể), mật độ (số cá thể trên một đơn vị diện tích hoặc thể tích), kiểu phân bố cá thể, cấu trúc tuổi, tỉ lệ giới tính, sức sinh sản và tỉ lệ tử vong. Mật độ là đặc trưng quan trọng nhất vì nó ảnh hưởng tới mức sử dụng nguồn sống, cạnh tranh và sinh sản.',
      ],
      bulletPoints: [
        'Kích thước quần thể biến động theo sinh sản, tử vong, nhập cư, xuất cư.',
        'Cấu trúc tuổi gồm nhóm tuổi trước sinh sản, đang sinh sản, sau sinh sản; tháp tuổi cho biết quần thể đang phát triển, ổn định hay suy thoái.',
        'Tỉ lệ giới tính thường xấp xỉ 1:1, thay đổi theo điều kiện môi trường và giai đoạn sống.',
      ],
    },
    {
      heading: 'II. Kiểu phân bố cá thể',
      bulletPoints: [
        'Phân bố đều: cá thể cách đều nhau, gặp khi cạnh tranh gay gắt hoặc lãnh thổ rõ (cây trong rừng trồng, chim làm tổ); giảm cạnh tranh.',
        'Phân bố ngẫu nhiên: cá thể phân bố không theo quy luật, khi môi trường đồng nhất, ít cạnh tranh (một số cây, sâu trên đồng ruộng).',
        'Phân bố theo nhóm: phổ biến nhất, cá thể tụ thành nhóm ở nơi điều kiện thuận lợi (đàn cá, bụi cây, đàn thú); hỗ trợ nhau chống kẻ thù, tìm thức ăn.',
      ],
    },
    {
      heading: 'III. Tăng trưởng của quần thể',
      paragraphs: [
        'Khi nguồn sống dồi dào, không bị giới hạn, quần thể tăng trưởng theo tiềm năng sinh học: số lượng tăng theo cấp số nhân, đường cong hình chữ J. Trong tự nhiên, nguồn sống có hạn nên tăng trưởng chậm dần khi mật độ tăng, đường cong hình chữ S (logistic) và ổn định quanh sức chứa của môi trường (K) – số cá thể tối đa môi trường có thể nuôi dưỡng lâu dài.',
        'Quan hệ cùng loài gồm hỗ trợ (sống thành đàn, chia sẻ thức ăn, bảo vệ nhau) và cạnh tranh (tranh thức ăn, nơi ở, bạn tình khi mật độ cao). Cạnh tranh cùng loài là cơ chế điều hoà mật độ: mật độ càng cao, sinh sản giảm, tử vong và xuất cư tăng, đưa quần thể về trạng thái cân bằng.',
      ],
      highlightBox: 'Đường chữ J: tăng không giới hạn. Đường chữ S: tăng rồi chậm lại, dao động quanh sức chứa K của môi trường.',
    },
    {
      heading: 'IV. Biến động số lượng cá thể',
      paragraphs: [
        'Số lượng cá thể biến động theo chu kì (theo mùa, theo năm: sâu hại mùa xuân, cá cơm theo chu kì nhiều năm) hoặc không theo chu kì (lũ lụt, hạn hán, cháy rừng, dịch bệnh làm giảm đột ngột). Nguyên nhân do thay đổi nhân tố vô sinh, nguồn thức ăn, kẻ thù, dịch bệnh và tác động của con người.',
        'Quần thể có xu hướng tự điều chỉnh về trạng thái cân bằng nhờ quan hệ hỗ trợ – cạnh tranh cùng loài và quan hệ với loài khác (vật ăn thịt – con mồi). Hiểu biến động giúp dự báo sâu hại, khai thác thuỷ sản, bảo tồn loài quý hiếm không để quần thể tụt dưới kích thước tối thiểu.',
      ],
    },
  ],
  core: [
    'Quần thể là tập hợp cá thể cùng loài, cùng nơi, cùng thời điểm, có khả năng sinh sản.',
    'Đặc trưng cơ bản: kích thước, mật độ, phân bố, cấu trúc tuổi, tỉ lệ giới tính; mật độ quan trọng nhất.',
    'Ba kiểu phân bố: đều, ngẫu nhiên, theo nhóm (phổ biến nhất).',
    'Tăng trưởng chữ J khi không giới hạn; chữ S ổn định quanh sức chứa K trong tự nhiên.',
    'Cạnh tranh cùng loài điều hoà mật độ, đưa quần thể về cân bằng; số lượng biến động theo chu kì hoặc không chu kì.',
  ],
  mcq: [
    ['Quần thể sinh vật là tập hợp các cá thể', ['khác loài, cùng nơi sống', 'cùng loài, cùng không gian, cùng thời điểm, có khả năng sinh sản', 'cùng loài ở mọi nơi trên Trái Đất', 'khác loài cùng ăn một thức ăn'], 1, 'Định nghĩa quần thể gồm cùng loài, nơi, thời điểm, sinh sản.'],
    ['Đặc trưng quan trọng nhất của quần thể là', ['tỉ lệ giới tính', 'mật độ cá thể', 'màu sắc cá thể', 'kích thước cơ thể'], 1, 'Mật độ chi phối nguồn sống, cạnh tranh, sinh sản.'],
    ['Kiểu phân bố phổ biến nhất trong tự nhiên là', ['phân bố đều', 'phân bố ngẫu nhiên', 'phân bố theo nhóm', 'phân bố theo hàng'], 2, 'Cá thể thường tụ nhóm nơi thuận lợi.'],
    ['Phân bố đều thường gặp khi', ['môi trường rất đồng nhất', 'cạnh tranh gay gắt, có lãnh thổ', 'thức ăn thừa thãi', 'không có kẻ thù'], 1, 'Cạnh tranh, lãnh thổ làm cá thể cách đều.'],
    ['Tháp tuổi có đáy rộng, đỉnh hẹp cho thấy quần thể', ['đang suy thoái', 'đang phát triển', 'ổn định tuyệt đối', 'sắp tuyệt chủng'], 1, 'Nhiều cá thể trẻ, quần thể đang lớn lên.'],
    ['Đường cong tăng trưởng hình chữ J xuất hiện khi', ['nguồn sống bị giới hạn', 'nguồn sống dồi dào, không bị giới hạn', 'mật độ quá cao', 'dịch bệnh bùng phát'], 1, 'Tăng theo tiềm năng sinh học.'],
    ['Sức chứa của môi trường (K) là', ['số cá thể sinh ra mỗi năm', 'số cá thể tối đa môi trường nuôi dưỡng lâu dài', 'mật độ thấp nhất', 'tốc độ tăng trưởng tối đa'], 1, 'Quần thể dao động quanh K.'],
    ['Trong tự nhiên, tăng trưởng quần thể thường theo đường', ['chữ J mãi mãi', 'chữ S, chậm dần khi gần sức chứa', 'đường thẳng đứng', 'không thay đổi'], 1, 'Nguồn sống có hạn nên logistic chữ S.'],
    ['Khi mật độ quần thể tăng quá cao, cạnh tranh cùng loài làm', ['sinh sản tăng, tử vong giảm', 'sinh sản giảm, tử vong và xuất cư tăng', 'không thay đổi gì', 'quần thể tăng vô hạn'], 1, 'Đây là cơ chế điều hoà mật độ.'],
    ['Biến động số lượng không theo chu kì thường do', ['mùa sinh sản hằng năm', 'lũ lụt, hạn hán, cháy rừng, dịch bệnh', 'chu kì ngày đêm', 'thuỷ triều'], 1, 'Tai biến bất thường gây giảm đột ngột.'],
  ],
  tf: [
    ['Mật độ quần thể là số cá thể trên một đơn vị diện tích hoặc thể tích.', true, 'Đúng định nghĩa mật độ.'],
    ['Quần thể trong tự nhiên tăng trưởng theo chữ J không giới hạn.', false, 'Nguồn sống có hạn nên theo chữ S quanh K.'],
    ['Quan hệ hỗ trợ cùng loài giúp cá thể chống kẻ thù, tìm thức ăn tốt hơn.', true, 'Sống thành đàn có lợi thế.'],
    ['Tỉ lệ giới tính của quần thể luôn cố định 1:1 trong mọi điều kiện.', false, 'Tỉ lệ thay đổi theo môi trường, giai đoạn sống.'],
  ],
  terms: [
    ['population', 'quần thể', '/ˌpɒpjuˈleɪʃn/', 'A group of individuals of the same species living in one area at one time.', 'Tập hợp cá thể cùng loài, cùng nơi, cùng thời điểm.', 'The rabbit population grows in spring.'],
    ['population density', 'mật độ quần thể', '/ˌpɒpjuˈleɪʃn ˈdensəti/', 'The number of individuals per unit area or volume.', 'Số cá thể trên một đơn vị diện tích hoặc thể tích.', 'Population density affects competition.'],
    ['population size', 'kích thước quần thể', '/ˌpɒpjuˈleɪʃn saɪz/', 'The total number of individuals in a population.', 'Tổng số cá thể của quần thể.', 'Population size changes over time.'],
    ['distribution pattern', 'kiểu phân bố', '/ˌdɪstrɪˈbjuːʃn ˈpætn/', 'How individuals are spaced within a population.', 'Cách các cá thể sắp xếp trong không gian quần thể.', 'Clumped distribution is most common.'],
    ['age structure', 'cấu trúc tuổi', '/eɪdʒ ˈstrʌktʃə/', 'The proportion of individuals in each age group.', 'Tỉ lệ cá thể ở các nhóm tuổi.', 'Age structure predicts population growth.'],
    ['sex ratio', 'tỉ lệ giới tính', '/seks ˈreɪʃiəʊ/', 'The proportion of males to females in a population.', 'Tỉ lệ đực so với cái trong quần thể.', 'The sex ratio is often near one to one.'],
    ['exponential growth', 'tăng trưởng mũ (chữ J)', '/ˌekspəˈnenʃl ɡrəʊθ/', 'Unlimited growth forming a J-shaped curve.', 'Tăng không giới hạn, đường cong chữ J.', 'Bacteria show exponential growth.'],
    ['logistic growth', 'tăng trưởng logistic (chữ S)', '/ləˈdʒɪstɪk ɡrəʊθ/', 'Growth that slows as a population nears carrying capacity.', 'Tăng trưởng chậm dần khi gần sức chứa, đường chữ S.', 'Most natural populations show logistic growth.'],
    ['carrying capacity', 'sức chứa của môi trường', '/ˈkæriɪŋ kəˈpæsəti/', 'The maximum population size an environment can support long-term.', 'Số cá thể tối đa môi trường nuôi dưỡng lâu dài.', 'The meadow has a carrying capacity for rabbits.'],
    ['competition', 'cạnh tranh', '/ˌkɒmpəˈtɪʃn/', 'Rivalry for limited resources such as food or space.', 'Tranh giành nguồn sống có hạn như thức ăn, nơi ở.', 'Competition increases at high density.'],
    ['birth rate', 'sức sinh sản (tỉ lệ sinh)', '/bɜːθ reɪt/', 'The number of offspring produced per unit time.', 'Số con sinh ra trong một đơn vị thời gian.', 'Birth rate falls when food is scarce.'],
    ['fluctuation', 'biến động số lượng', '/ˌflʌktʃuˈeɪʃn/', 'Rise and fall in population size over time.', 'Sự tăng giảm số lượng cá thể theo thời gian.', 'Pest populations show seasonal fluctuation.'],
  ],
  summaryEn: [
    'A population is a group of the same species in one area at one time, able to reproduce.',
    'Key features are size, density, distribution, age structure and sex ratio; density matters most.',
    'Distribution may be uniform, random or clumped, with clumped being most common.',
    'Growth is J-shaped when unlimited and S-shaped around carrying capacity K in nature.',
    'Intraspecific competition regulates density and returns populations towards balance.',
  ],
};
