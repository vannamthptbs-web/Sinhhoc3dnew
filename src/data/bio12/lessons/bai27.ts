import { LessonPack } from '../../bio10/types';

/** Sinh học 12 KNTT – Bài 27: Thực hành tìm hiểu đặc trưng cơ bản của quần xã. */
export const bai27_12: LessonPack = {
  id: 'b12_bai27_thuc_hanh_dac_trung_quan_xa',
  grade: 12,
  lesson: 27,
  chapter: 'b12_chuong7',
  isPractice: true,
  titleVi: 'Bài 27. Thực hành: Tìm hiểu một số đặc trưng cơ bản của quần xã trong tự nhiên',
  titleEn: 'Practical: Investigating Community Characteristics',
  pages: 'SGK Sinh học 12 – Bài 27',
  modelId: 'b12_m27_community_lab',
  descriptionVi: 'Thực hành khảo sát quần xã trong tự nhiên: xác định thành phần loài, độ phong phú tương đối, loài ưu thế, cấu trúc phân tầng và quan hệ giữa các loài bằng ô mẫu, tuyến khảo sát và quan sát. Mô hình 3D mô phỏng ô mẫu vườn trường, đếm loài cây – côn trùng, phân tầng và biểu đồ độ phong phú.',
  minutes: 45,
  objectives: [
    'Khảo sát được thành phần loài của một quần xã gần trường bằng ô mẫu hoặc tuyến.',
    'Tính được độ phong phú tương đối và xác định loài ưu thế, loài đặc trưng.',
    'Mô tả được cấu trúc phân tầng và một số quan hệ giữa các loài quan sát được.',
    'Báo cáo trung thực số liệu, không phá hoại sinh cảnh, trả mẫu vật về tự nhiên.',
  ],
  keyConcepts: ['Thành phần loài', 'Độ phong phú tương đối', 'Loài ưu thế', 'Phân tầng', 'Tuyến khảo sát', 'Quan hệ giữa loài'],
  sections: [
    {
      heading: 'I. Chuẩn bị và an toàn',
      paragraphs: [
        'Chọn quần xã an toàn, gần trường: vườn trường, bãi cỏ, bờ ao, hàng cây. Chuẩn bị khung ô mẫu, thước dây, phiếu ghi, máy ảnh/điện thoại chụp mẫu, sách nhận dạng hoặc ứng dụng định danh, găng tay. Xin phép, đi theo nhóm, tránh nơi nguy hiểm, không bắt giết động vật, không bẻ cây; mẫu quan sát xong trả lại đúng chỗ.',
        'Thống nhất cách nhận dạng loài: ghi tên thường gọi kèm ảnh chụp, đặc điểm nhận dạng; loài chưa chắc chắn ghi "loài A, B…" kèm mô tả, không bịa tên khoa học.',
      ],
    },
    {
      heading: 'II. Khảo sát thành phần loài và độ phong phú',
      paragraphs: [
        'Đặt các ô mẫu ngẫu nhiên (ví dụ 5–10 ô 1 m² với thảm cỏ) hoặc đi tuyến khảo sát ghi mọi loài gặp. Đếm số cá thể mỗi loài trong từng ô, cộng tổng. Độ phong phú tương đối của một loài = số cá thể loài đó / tổng số cá thể mọi loài × 100%. Loài có độ phong phú cao nhất thường là loài ưu thế.',
        'Ví dụ minh hoạ: tổng 200 cá thể gồm cỏ 120 (60%), rau má 50 (25%), cây khác 30 (15%) thì cỏ là loài ưu thế. Số liệu báo cáo phải là số đếm thật của nhóm, ví dụ chỉ để minh hoạ cách tính.',
      ],
      highlightBox: 'Độ đa dạng cao khi nhiều loài và độ phong phú các loài cân bằng, không bị một loài chiếm gần hết.',
    },
    {
      heading: 'III. Cấu trúc phân tầng và quan hệ giữa loài',
      bulletPoints: [
        'Quan sát chiều cao cây, ghi các tầng: tầng cây cao, cây bụi, thảm cỏ; loài sống ở mỗi tầng và điều kiện ánh sáng tương ứng.',
        'Ghi quan hệ quan sát được: ong thụ phấn hoa (hợp tác), sâu ăn lá (sinh vật ăn thực vật), chim ăn sâu (vật ăn thịt – con mồi), cây bám thân cây khác (hội sinh), cỏ tranh nhau ánh sáng (cạnh tranh).',
        'Chụp ảnh minh chứng, ghi thời gian, thời tiết vì hoạt động của động vật thay đổi theo giờ.',
      ],
    },
    {
      heading: 'IV. Xử lí, báo cáo và bảo vệ quần xã',
      bulletPoints: [
        'Lập bảng loài – số cá thể – độ phong phú tương đối; vẽ biểu đồ cột.',
        'Nhận xét: loài ưu thế, loài đặc trưng, độ đa dạng, phân tầng, quan hệ nổi bật; so sánh giữa các ô mẫu hoặc hai khu vực nếu có.',
        'Nêu hạn chế: thời gian ngắn, loài khó nhận dạng, động vật di chuyển; đề xuất khảo sát lặp lại theo mùa.',
        'Đề xuất bảo vệ quần xã khảo sát: không xả rác, giữ cây xanh, hạn chế thuốc trừ sâu.',
      ],
    },
  ],
  core: [
    'Khảo sát quần xã bằng ô mẫu ngẫu nhiên hoặc tuyến, đếm cá thể từng loài.',
    'Độ phong phú tương đối = số cá thể loài / tổng số cá thể × 100%; cao nhất thường là loài ưu thế.',
    'Đa dạng cao khi nhiều loài, độ phong phú cân bằng.',
    'Ghi cấu trúc phân tầng và quan hệ giữa loài kèm ảnh minh chứng.',
    'Báo cáo số liệu thật, không phá sinh cảnh, trả mẫu về tự nhiên.',
  ],
  mcq: [
    ['Độ phong phú tương đối của một loài bằng', ['số loài / tổng số cá thể', 'số cá thể loài đó / tổng số cá thể mọi loài × 100%', 'diện tích ô mẫu / số loài', 'số cá thể loài đó × 100'], 1, 'Tỉ lệ phần trăm cá thể của loài trong quần xã.'],
    ['Tổng 200 cá thể, cỏ có 120 cá thể thì độ phong phú tương đối của cỏ là', ['12%', '25%', '60%', '120%'], 2, '120/200 × 100% = 60%.'],
    ['Loài ưu thế trong khảo sát thường là loài', ['hiếm nhất', 'độ phong phú, sinh khối cao nhất, vai trò quyết định', 'mới xuất hiện', 'chỉ gặp một lần'], 1, 'Loài ưu thế chiếm ưu thế số lượng, sinh khối.'],
    ['Quần xã đa dạng cao khi', ['một loài chiếm 99% cá thể', 'nhiều loài, độ phong phú cân bằng', 'chỉ có cây', 'không có động vật'], 1, 'Đa dạng gồm số loài và độ cân bằng.'],
    ['Ong lấy mật, phấn hoa đồng thời thụ phấn cho cây là quan hệ', ['kí sinh', 'hợp tác/cộng sinh hỗ trợ', 'cạnh tranh', 'ức chế cảm nhiễm'], 1, 'Hai bên cùng có lợi.'],
    ['Sâu ăn lá cây là quan hệ', ['hội sinh', 'sinh vật ăn sinh vật khác', 'cộng sinh', 'hợp tác'], 1, 'Động vật ăn thực vật.'],
    ['Khi khảo sát quần xã cần', ['bắt giết mẫu để đếm', 'quan sát, chụp ảnh, trả mẫu về tự nhiên', 'bẻ cây mang về', 'xả rác đánh dấu'], 1, 'Không phá hoại sinh cảnh.'],
    ['Loài chưa nhận dạng chắc chắn nên', ['bịa tên khoa học', 'ghi loài A, B kèm ảnh, mô tả đặc điểm', 'bỏ khỏi số liệu', 'ghi tên loài nổi tiếng'], 1, 'Trung thực, ghi kèm minh chứng.'],
    ['Phân tầng của quần xã vườn trường gồm', ['chỉ thảm cỏ', 'tầng cây cao, cây bụi, thảm cỏ', 'tầng nước sâu', 'không có tầng'], 1, 'Cấu trúc thẳng đứng theo chiều cao.'],
    ['Hạn chế của khảo sát một buổi là', ['số liệu quá chính xác', 'động vật hoạt động theo giờ, mùa nên có thể sót loài', 'không cần lặp lại', 'loài không thay đổi'], 1, 'Cần khảo sát lặp lại nhiều thời điểm.'],
  ],
  tf: [
    ['Ô mẫu khảo sát quần xã nên đặt ngẫu nhiên, lặp lại nhiều ô.', true, 'Giảm thiên lệch, đại diện hơn.'],
    ['Loài có độ phong phú tương đối cao nhất luôn là loài đặc trưng.', false, 'Đó thường là loài ưu thế; loài đặc trưng là loài tiêu biểu.'],
    ['Ảnh chụp và ghi thời gian, thời tiết giúp minh chứng kết quả khảo sát.', true, 'Hoạt động sinh vật phụ thuộc điều kiện.'],
    ['Có thể phá sinh cảnh để đếm loài chính xác hơn.', false, 'Phải bảo vệ quần xã khảo sát.'],
  ],
  terms: [
    ['species composition', 'thành phần loài', '/ˈspiːʃiːz ˌkɒmpəˈzɪʃn/', 'The set of species present in a community.', 'Tập hợp các loài có trong quần xã.', 'Record the species composition.'],
    ['relative abundance', 'độ phong phú tương đối', '/ˈrelətɪv əˈbʌndəns/', 'The percentage of individuals belonging to one species.', 'Tỉ lệ phần trăm cá thể thuộc một loài.', 'Grass has 60% relative abundance.'],
    ['transect', 'tuyến khảo sát', '/ˈtrænsekt/', 'A line along which organisms are recorded.', 'Đường tuyến dọc theo đó ghi nhận sinh vật.', 'Walk along the transect and record species.'],
    ['quadrat', 'ô mẫu', '/ˈkwɒdrət/', 'A square frame used for sampling organisms.', 'Khung vuông dùng lấy mẫu sinh vật.', 'Use five quadrats on the lawn.'],
    ['canopy layer', 'tầng tán', '/ˈkænəpi ˈleɪə/', 'The upper layer of tree crowns in a forest.', 'Tầng ngọn cây phía trên của rừng.', 'Birds live in the canopy layer.'],
    ['understorey', 'tầng dưới tán', '/ˈʌndəstɔːri/', 'The layer of smaller trees and shrubs below the canopy.', 'Tầng cây nhỏ, cây bụi dưới tán chính.', 'Ferns grow in the understorey.'],
    ['pollination', 'thụ phấn', '/ˌpɒlɪˈneɪʃn/', 'Transfer of pollen enabling plant reproduction.', 'Chuyển phấn hoa giúp cây sinh sản.', 'Bees help pollination.'],
    ['herbivory', 'động vật ăn thực vật', '/ˈhɜːbɪvəri/', 'Animals feeding on plants.', 'Động vật ăn cây cỏ.', 'Caterpillars show herbivory.'],
    ['field survey', 'khảo sát thực địa', '/fiːld ˈsɜːveɪ/', 'Observation and recording of organisms outdoors.', 'Quan sát, ghi chép sinh vật ngoài tự nhiên.', 'We do a field survey in the garden.'],
    ['identification', 'nhận dạng loài', '/aɪˌdentɪfɪˈkeɪʃn/', 'Determining which species an organism belongs to.', 'Xác định sinh vật thuộc loài nào.', 'Use photos for identification.'],
    ['bar chart', 'biểu đồ cột', '/bɑː tʃɑːt/', 'A chart comparing values with rectangular bars.', 'Biểu đồ so sánh giá trị bằng cột.', 'Draw a bar chart of abundance.'],
    ['habitat protection', 'bảo vệ sinh cảnh', '/ˈhæbɪtæt prəˈtekʃn/', 'Protecting the place where organisms live.', 'Bảo vệ nơi sinh vật sinh sống.', 'Habitat protection keeps diversity.'],
  ],
  summaryEn: [
    'Survey communities with random quadrats or transects, counting individuals of each species.',
    'Relative abundance is a species’ percentage of all individuals; the highest is usually dominant.',
    'Diversity is high when many species have balanced abundances.',
    'Record stratification and species interactions with photographic evidence.',
    'Report real data, avoid damaging habitats and return specimens to nature.',
  ],
};
