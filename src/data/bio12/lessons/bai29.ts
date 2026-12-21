import { LessonPack } from '../../bio10/types';

/** Sinh học 12 KNTT – Bài 29 (pilot khối 12, mô hình lưới thức ăn / dòng năng lượng). */
export const bai29_12: LessonPack = {
  id: 'b12_bai29_trao_doi_vat_chat_nang_luong',
  grade: 12,
  lesson: 29,
  chapter: 'b12_chuong7',
  titleVi: 'Bài 29. Trao đổi vật chất và chuyển hoá năng lượng trong hệ sinh thái',
  titleEn: 'Matter Exchange and Energy Flow in Ecosystems',
  pages: 'SGK Sinh học 12 – Bài 29',
  modelId: 'b12_m29_food_web',
  descriptionVi: 'Chuỗi thức ăn và lưới thức ăn, bậc dinh dưỡng, tháp sinh thái, dòng năng lượng một chiều và hiệu suất sinh thái, cùng sự tuần hoàn vật chất trong hệ sinh thái. Mô hình 3D lưới thức ăn đồng cỏ với dòng năng lượng từ mặt trời qua các bậc dinh dưỡng.',
  minutes: 45,
  objectives: [
    'Phân biệt được chuỗi thức ăn và lưới thức ăn; xác định được bậc dinh dưỡng của sinh vật trong lưới thức ăn.',
    'Trình bày được đặc điểm dòng năng lượng trong hệ sinh thái: một chiều, giảm dần qua các bậc dinh dưỡng.',
    'Giải thích được tháp sinh thái và hiệu suất sinh thái; nêu ý nghĩa thực tiễn.',
    'Phân biệt được trao đổi vật chất (tuần hoàn) với chuyển hoá năng lượng (một chiều) trong hệ sinh thái.',
  ],
  keyConcepts: ['Chuỗi – lưới thức ăn', 'Bậc dinh dưỡng', 'Sinh vật sản xuất – tiêu thụ – phân giải', 'Dòng năng lượng một chiều', 'Tháp sinh thái', 'Hiệu suất sinh thái'],
  sections: [
    {
      heading: 'I. Chuỗi thức ăn và lưới thức ăn',
      paragraphs: [
        'Chuỗi thức ăn là một dãy sinh vật trong đó mỗi loài là thức ăn của loài đứng sau, thể hiện quan hệ dinh dưỡng và đường đi của năng lượng. Chuỗi thức ăn thường bắt đầu bằng sinh vật sản xuất (thực vật quang hợp) hoặc bằng chất hữu cơ chết (chuỗi thức ăn phế liệu).',
        'Trong tự nhiên, một loài có thể ăn nhiều loài và bị nhiều loài ăn, nên các chuỗi thức ăn đan xen nhau tạo thành lưới thức ăn. Lưới thức ăn càng phức tạp, hệ sinh thái càng ổn định vì khi một loài giảm, loài khác có thể thay thế nguồn thức ăn.',
      ],
      bulletPoints: [
        'Sinh vật sản xuất: thực vật, tảo quang hợp tạo chất hữu cơ từ chất vô cơ nhờ ánh sáng mặt trời.',
        'Sinh vật tiêu thụ: động vật ăn thực vật (bậc 1), ăn thịt (bậc 2, 3…), ăn tạp.',
        'Sinh vật phân giải: vi khuẩn, nấm phân giải chất hữu cơ chết thành chất vô cơ trả lại môi trường.',
        'Bậc dinh dưỡng: vị trí của sinh vật trong chuỗi/lưới thức ăn; sinh vật sản xuất thuộc bậc dinh dưỡng cấp 1.',
      ],
    },
    {
      heading: 'II. Dòng năng lượng trong hệ sinh thái',
      paragraphs: [
        'Năng lượng đi vào hệ sinh thái chủ yếu từ ánh sáng mặt trời, được sinh vật sản xuất cố định thành hoá năng trong chất hữu cơ (sản lượng sơ cấp). Năng lượng truyền qua các bậc dinh dưỡng theo một chiều và giảm dần: phần lớn năng lượng bị mất qua hô hấp, bài tiết, chất thải và phần không được ăn/hấp thụ, chỉ một phần nhỏ chuyển thành sinh khối của bậc tiếp theo.',
        'Hiệu suất sinh thái là tỉ lệ phần trăm năng lượng (sinh khối) truyền từ bậc dinh dưỡng này sang bậc kế tiếp, thường khoảng 10% (dao động tuỳ hệ sinh thái). Vì năng lượng giảm nhanh, chuỗi thức ăn thường chỉ có 4–5 bậc dinh dưỡng.',
      ],
      highlightBox: 'Vật chất tuần hoàn, năng lượng một chiều: chất vô cơ được tái sử dụng qua chu trình, còn năng lượng mặt trời đi qua hệ sinh thái rồi thoát ra dạng nhiệt, không quay vòng.',
    },
    {
      heading: 'III. Tháp sinh thái và sản lượng sinh thái',
      bulletPoints: [
        'Tháp số lượng: số cá thể ở mỗi bậc dinh dưỡng; thường đáy rộng, đỉnh hẹp nhưng có ngoại lệ (cây lớn – nhiều sâu).',
        'Tháp sinh khối: tổng khối lượng sinh vật ở mỗi bậc; thường giảm dần lên bậc cao.',
        'Tháp năng lượng: năng lượng tích luỹ ở mỗi bậc trong một đơn vị thời gian; luôn có dạng đáy rộng, đỉnh hẹp vì năng lượng giảm qua mỗi bậc.',
        'Sản lượng sinh thái là lượng chất hữu cơ (sinh khối) sinh vật tạo ra trong một khoảng thời gian trên một đơn vị diện tích/thể tích.',
      ],
    },
    {
      heading: 'IV. Ý nghĩa thực tiễn',
      paragraphs: [
        'Hiểu dòng năng lượng giúp con người khai thác hợp lí: nuôi trồng ở bậc dinh dưỡng thấp (ăn thực vật, nuôi cá ăn thực vật) thu được nhiều năng lượng hơn; trong chăn nuôi cần giảm thất thoát năng lượng qua hô hấp và vận động; bảo vệ lưới thức ăn tự nhiên (thiên địch) để kiểm soát sâu hại thay vì chỉ dựa vào thuốc trừ sâu.',
        'Chất độc khó phân giải (thuốc trừ sâu, kim loại nặng) tích luỹ sinh học và khuếch đại qua các bậc dinh dưỡng, gây hại lớn nhất cho sinh vật ở bậc cao nhất, kể cả con người.',
      ],
    },
  ],
  core: [
    'Chuỗi thức ăn thể hiện quan hệ ăn – bị ăn; nhiều chuỗi đan xen tạo lưới thức ăn, lưới càng phức tạp hệ càng ổn định.',
    'Sinh vật sản xuất thuộc bậc dinh dưỡng cấp 1; sinh vật tiêu thụ bậc sau ăn sinh vật bậc trước; sinh vật phân giải trả chất vô cơ về môi trường.',
    'Dòng năng lượng đi một chiều từ mặt trời qua các bậc dinh dưỡng và giảm dần, hiệu suất sinh thái thường khoảng 10%.',
    'Tháp năng lượng luôn đáy rộng đỉnh hẹp; chuỗi thức ăn thường chỉ 4–5 bậc.',
    'Vật chất tuần hoàn trong hệ sinh thái, năng lượng không tuần hoàn mà thoát ra dạng nhiệt.',
  ],
  mcq: [
    ['Chuỗi thức ăn thể hiện quan hệ', ['cạnh tranh cùng loài', 'dinh dưỡng: loài này là thức ăn của loài đứng sau', 'hỗ trợ giữa các loài', 'kí sinh – vật chủ'], 1, 'Chuỗi thức ăn là dãy sinh vật ăn nhau theo bậc dinh dưỡng.'],
    ['Lưới thức ăn được tạo thành do', ['một loài chỉ ăn một loài', 'các chuỗi thức ăn đan xen vì một loài ăn nhiều loài và bị nhiều loài ăn', 'sinh vật phân giải', 'ánh sáng mặt trời'], 1, 'Quan hệ ăn – bị ăn nhiều chiều tạo lưới thức ăn.'],
    ['Sinh vật sản xuất trong hệ sinh thái đồng cỏ là', ['châu chấu', 'cỏ', 'ếch', 'rắn'], 1, 'Cỏ quang hợp tạo chất hữu cơ, thuộc bậc dinh dưỡng cấp 1.'],
    ['Trong chuỗi cỏ → châu chấu → ếch → rắn, ếch thuộc', ['sinh vật sản xuất', 'sinh vật tiêu thụ bậc 1', 'sinh vật tiêu thụ bậc 2', 'sinh vật phân giải'], 2, 'Châu chấu ăn cỏ là tiêu thụ bậc 1, ếch ăn châu chấu là bậc 2.'],
    ['Năng lượng trong hệ sinh thái truyền qua các bậc dinh dưỡng theo', ['vòng tuần hoàn khép kín', 'một chiều và giảm dần', 'một chiều và tăng dần', 'hai chiều'], 1, 'Năng lượng đi một chiều, mất dần qua hô hấp, chất thải…'],
    ['Hiệu suất sinh thái thường khoảng', ['1%', '10%', '50%', '90%'], 1, 'Chỉ khoảng 10% năng lượng truyền lên bậc dinh dưỡng kế tiếp.'],
    ['Chuỗi thức ăn thường chỉ có 4–5 bậc dinh dưỡng vì', ['thiếu sinh vật sản xuất', 'năng lượng giảm nhanh qua mỗi bậc, không đủ nuôi bậc cao hơn', 'ánh sáng yếu', 'sinh vật phân giải quá nhiều'], 1, 'Mất năng lượng lớn qua mỗi bậc giới hạn độ dài chuỗi.'],
    ['Tháp năng lượng luôn có dạng đáy rộng, đỉnh hẹp vì', ['số cá thể giảm', 'năng lượng tích luỹ giảm qua mỗi bậc dinh dưỡng', 'sinh khối tăng', 'nhiệt độ giảm'], 1, 'Năng lượng mất dần nên bậc trên luôn ít năng lượng hơn bậc dưới.'],
    ['Điểm khác nhau cơ bản giữa trao đổi vật chất và chuyển hoá năng lượng là', ['vật chất một chiều, năng lượng tuần hoàn', 'vật chất tuần hoàn, năng lượng một chiều', 'cả hai đều tuần hoàn', 'cả hai đều một chiều'], 1, 'Chất vô cơ được tái sử dụng; năng lượng thoát ra dạng nhiệt.'],
    ['Chất độc khó phân giải gây hại lớn nhất cho sinh vật ở bậc dinh dưỡng cao nhất do', ['pha loãng sinh học', 'tích luỹ và khuếch đại sinh học qua các bậc dinh dưỡng', 'quang hợp', 'hô hấp'], 1, 'Chất độc tập trung dần qua chuỗi thức ăn lên bậc cao.'],
  ],
  tf: [
    ['Lưới thức ăn càng phức tạp, hệ sinh thái thường càng ổn định.', true, 'Nhiều đường thay thế nguồn thức ăn khi một loài biến động.'],
    ['Năng lượng được tái sử dụng tuần hoàn trong hệ sinh thái như vật chất.', false, 'Năng lượng đi một chiều và thoát ra dạng nhiệt.'],
    ['Sinh vật phân giải trả chất vô cơ về môi trường cho sinh vật sản xuất sử dụng lại.', true, 'Vi khuẩn, nấm phân giải chất hữu cơ chết thành chất vô cơ.'],
    ['Nuôi cá ăn thực vật thu được hiệu quả năng lượng cao hơn nuôi cá ăn thịt.', true, 'Bậc dinh dưỡng thấp ít thất thoát năng lượng hơn.'],
  ],
  terms: [
    ['food chain', 'chuỗi thức ăn', '/fuːd tʃeɪn/', 'A sequence of organisms in which each is eaten by the next.', 'Dãy sinh vật trong đó mỗi loài là thức ăn của loài đứng sau.', 'Grass, grasshopper, frog and snake form a food chain.'],
    ['food web', 'lưới thức ăn', '/fuːd web/', 'A network of interconnected food chains in an ecosystem.', 'Mạng lưới các chuỗi thức ăn đan xen trong hệ sinh thái.', 'A complex food web makes an ecosystem stable.'],
    ['trophic level', 'bậc dinh dưỡng', '/ˈtrəʊfɪk ˈlevl/', 'The position an organism occupies in a food chain or web.', 'Vị trí của sinh vật trong chuỗi hoặc lưới thức ăn.', 'Producers form the first trophic level.'],
    ['producer', 'sinh vật sản xuất', '/prəˈdjuːsə/', 'An organism that makes organic matter from inorganic substances, usually by photosynthesis.', 'Sinh vật tạo chất hữu cơ từ chất vô cơ, thường bằng quang hợp.', 'Plants are producers in most ecosystems.'],
    ['consumer', 'sinh vật tiêu thụ', '/kənˈsjuːmə/', 'An organism that feeds on other organisms.', 'Sinh vật ăn các sinh vật khác.', 'Herbivores are primary consumers.'],
    ['decomposer', 'sinh vật phân giải', '/ˌdiːkəmˈpəʊzə/', 'An organism that breaks down dead organic matter into inorganic substances.', 'Sinh vật phân giải chất hữu cơ chết thành chất vô cơ.', 'Bacteria and fungi are decomposers.'],
    ['energy flow', 'dòng năng lượng', '/ˈenədʒi fləʊ/', 'The one-way transfer of energy through trophic levels in an ecosystem.', 'Sự truyền năng lượng một chiều qua các bậc dinh dưỡng.', 'Energy flow decreases at each trophic level.'],
    ['ecological pyramid', 'tháp sinh thái', '/ˌiːkəˈlɒdʒɪkl ˈpɪrəmɪd/', 'A diagram showing numbers, biomass or energy at each trophic level.', 'Sơ đồ thể hiện số lượng, sinh khối hoặc năng lượng ở mỗi bậc dinh dưỡng.', 'The pyramid of energy is always upright.'],
    ['ecological efficiency', 'hiệu suất sinh thái', '/ˌiːkəˈlɒdʒɪkl ɪˈfɪʃnsi/', 'The percentage of energy transferred from one trophic level to the next.', 'Tỉ lệ phần trăm năng lượng truyền từ bậc dinh dưỡng này sang bậc kế tiếp.', 'Ecological efficiency is often about ten percent.'],
    ['biomass', 'sinh khối', '/ˈbaɪəʊmæs/', 'The total mass of living organisms in an area or trophic level.', 'Tổng khối lượng sinh vật trong một khu vực hoặc bậc dinh dưỡng.', 'Biomass decreases at higher trophic levels.'],
    ['primary production', 'sản lượng sơ cấp', '/ˈpraɪməri prəˈdʌkʃn/', 'Organic matter produced by producers in a given time and area.', 'Chất hữu cơ sinh vật sản xuất tạo ra trong một thời gian, diện tích nhất định.', 'Primary production depends on sunlight and water.'],
    ['bioaccumulation', 'tích luỹ sinh học', '/ˌbaɪəʊəˌkjuːmjəˈleɪʃn/', 'The build-up of a substance in organisms, increasing along a food chain.', 'Sự tích tụ chất trong sinh vật, tăng dần qua chuỗi thức ăn.', 'Bioaccumulation harms top predators most.'],
  ],
  summaryEn: [
    'A food chain shows feeding relationships; many interlinked chains form a food web, and a more complex web makes an ecosystem more stable.',
    'Producers form the first trophic level; consumers feed on the level below, and decomposers return inorganic substances to the environment.',
    'Energy flows one way from sunlight through trophic levels and decreases at each step, with ecological efficiency often about ten percent.',
    'The pyramid of energy is always upright, and food chains usually have only four or five trophic levels.',
    'Matter cycles within ecosystems, but energy does not: it leaves as heat.',
  ],
};
