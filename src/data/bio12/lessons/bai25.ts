import { LessonPack } from '../../bio10/types';

/** Sinh học 12 KNTT – Bài 25: Thực hành xác định một số đặc trưng của quần thể. */
export const bai25_12: LessonPack = {
  id: 'b12_bai25_thuc_hanh_dac_trung_quan_the',
  grade: 12,
  lesson: 25,
  chapter: 'b12_chuong6',
  isPractice: true,
  titleVi: 'Bài 25. Thực hành: Xác định một số đặc trưng của quần thể',
  titleEn: 'Practical: Measuring Population Characteristics',
  pages: 'SGK Sinh học 12 – Bài 25',
  modelId: 'b12_m25_population_lab',
  descriptionVi: 'Thực hành xác định mật độ, kiểu phân bố và cấu trúc tuổi của quần thể bằng ô mẫu (quadrat), phương pháp bắt – đánh dấu – thả – bắt lại và quan sát trực tiếp; ghi số liệu, tính trung bình và nhận xét. Mô hình 3D mô phỏng ô mẫu trên đồng cỏ, đếm cây, bắt đánh dấu thỏ và bảng số liệu.',
  minutes: 45,
  objectives: [
    'Xác định được mật độ quần thể cây/động vật ít di chuyển bằng ô mẫu ngẫu nhiên.',
    'Ước lượng được kích thước quần thể động vật di chuyển bằng bắt – đánh dấu – thả – bắt lại.',
    'Nhận biết được kiểu phân bố và cấu trúc tuổi qua số liệu thu thập.',
    'Ghi, xử lí số liệu trung thực, tính trung bình, nêu sai số và biện pháp giảm sai số.',
  ],
  keyConcepts: ['Ô mẫu (quadrat)', 'Mật độ', 'Bắt – đánh dấu – bắt lại', 'Kiểu phân bố', 'Cấu trúc tuổi', 'Sai số'],
  sections: [
    {
      heading: 'I. Chuẩn bị và nguyên tắc',
      paragraphs: [
        'Chuẩn bị: khung ô mẫu (ví dụ 1 m × 1 m), thước dây, cọc, dây, phiếu ghi, máy tính, dụng cụ đánh dấu an toàn (màu, thẻ) nếu làm với động vật. Chọn khu vực khảo sát an toàn, xin phép, không phá hoại sinh cảnh, không làm hại sinh vật; động vật bắt được phải thả lại đúng nơi sau khi đánh dấu.',
        'Nguyên tắc: lấy mẫu ngẫu nhiên, lặp lại nhiều ô mẫu, ghi số liệu gốc trung thực, không sửa số cho "đẹp". Kết quả là ước lượng, kèm nhận xét sai số.',
      ],
      bulletPoints: [
        'Ô mẫu dùng cho sinh vật ít di chuyển: cây, cỏ, ốc, giun đất.',
        'Bắt – đánh dấu – bắt lại dùng cho động vật di chuyển: cá, côn trùng, thú nhỏ.',
        'Lặp lại ít nhất 5–10 ô mẫu để giảm sai số do phân bố không đều.',
      ],
    },
    {
      heading: 'II. Xác định mật độ bằng ô mẫu',
      paragraphs: [
        'Đặt khung ô mẫu ngẫu nhiên trong khu vực, đếm số cá thể của loài nghiên cứu trong ô. Mật độ = tổng số cá thể đếm được / tổng diện tích các ô mẫu. Ví dụ minh hoạ: 5 ô 1 m² đếm được 12, 15, 9, 14, 10 cây cỏ thì mật độ trung bình = 60/5 = 12 cây/m²; nhân với diện tích toàn khu vực để ước lượng kích thước quần thể.',
        'Quan sát vị trí cá thể trong các ô để nhận xét kiểu phân bố: số đếm các ô gần bằng nhau gợi ý phân bố đều; chênh lệch lớn, nhiều ô trống và ô đông gợi ý phân bố theo nhóm.',
      ],
      highlightBox: 'Số liệu ví dụ chỉ để minh hoạ cách tính; báo cáo thực hành phải dùng số liệu đo thật của nhóm.',
    },
    {
      heading: 'III. Bắt – đánh dấu – thả – bắt lại',
      paragraphs: [
        'Lần 1 bắt M cá thể, đánh dấu an toàn rồi thả lại, để chúng hoà trộn với quần thể. Sau thời gian đủ lâu, lần 2 bắt C cá thể, trong đó R cá thể có dấu. Kích thước quần thể ước lượng N ≈ M × C / R (chỉ số Lincoln). Ví dụ minh hoạ: M = 40, C = 50, R = 10 thì N ≈ 200 cá thể.',
        'Phương pháp giả định quần thể kín (không sinh, chết, nhập, xuất cư đáng kể trong thời gian khảo sát), dấu không mất, cá thể đánh dấu trộn đều và khả năng bị bắt như cá thể khác.',
      ],
    },
    {
      heading: 'IV. Cấu trúc tuổi, xử lí số liệu và báo cáo',
      bulletPoints: [
        'Phân loại cá thể theo nhóm tuổi (non, trưởng thành, già) bằng kích thước, đặc điểm ngoài; vẽ tháp tuổi, nhận xét quần thể phát triển, ổn định hay suy thoái.',
        'Tính giá trị trung bình, độ lệch giữa các ô mẫu; trình bày bảng số liệu gốc kèm kết quả tính.',
        'Nêu nguồn sai số: ô mẫu ít, đếm sót, sinh vật di chuyển, dấu bị mất; đề xuất cách giảm sai số.',
        'Kết luận gắn với đặc trưng quần thể và ý nghĩa: dự báo, quản lí, bảo tồn.',
      ],
    },
  ],
  core: [
    'Ô mẫu ngẫu nhiên, lặp lại nhiều lần dùng xác định mật độ sinh vật ít di chuyển.',
    'Mật độ = số cá thể / diện tích; nhân diện tích toàn khu ước lượng kích thước quần thể.',
    'Bắt – đánh dấu – bắt lại: N ≈ M × C / R cho động vật di chuyển, giả định quần thể kín.',
    'Số đếm giữa các ô cho biết kiểu phân bố; tháp tuổi cho biết xu hướng quần thể.',
    'Báo cáo số liệu thật, tính trung bình, nêu sai số; không làm hại sinh vật, thả lại đúng nơi.',
  ],
  mcq: [
    ['Phương pháp ô mẫu phù hợp nhất với', ['chim bay nhanh', 'cây cỏ, ốc ít di chuyển', 'cá biển sâu', 'thú lớn'], 1, 'Ô mẫu cho sinh vật ít di chuyển.'],
    ['Mật độ quần thể được tính bằng', ['số cá thể × diện tích', 'số cá thể / diện tích khảo sát', 'diện tích / số cá thể', 'số loài / diện tích'], 1, 'Mật độ là số cá thể trên đơn vị diện tích.'],
    ['5 ô mẫu 1 m² đếm được tổng 60 cây thì mật độ trung bình là', ['5 cây/m²', '12 cây/m²', '60 cây/m²', '300 cây/m²'], 1, '60/5 = 12 cây/m².'],
    ['Bắt lần 1 đánh dấu 40 cá thể, lần 2 bắt 50 cá thể có 10 con dấu, quần thể ước lượng khoảng', ['90', '100', '200', '400'], 2, 'N ≈ 40 × 50 / 10 = 200.'],
    ['Điều kiện quan trọng của phương pháp bắt – đánh dấu – bắt lại là', ['quần thể mở, nhập cư nhiều', 'quần thể kín, dấu không mất, cá thể trộn đều', 'đánh dấu làm cá thể dễ bị bắt hơn', 'chỉ bắt một lần'], 1, 'Giả định quần thể kín và trộn đều.'],
    ['Nhiều ô mẫu trống xen ô rất đông gợi ý phân bố', ['đều', 'ngẫu nhiên tuyệt đối', 'theo nhóm', 'theo hàng'], 2, 'Chênh lệch lớn giữa các ô là dấu hiệu tụ nhóm.'],
    ['Lặp lại nhiều ô mẫu ngẫu nhiên nhằm', ['tăng sai số', 'giảm sai số, đại diện hơn', 'đếm nhanh hơn', 'tránh ghi số liệu'], 1, 'Mẫu lớn, ngẫu nhiên cho ước lượng tin cậy.'],
    ['Tháp tuổi đáy rộng cho thấy quần thể', ['suy thoái', 'đang phát triển', 'không sinh sản', 'toàn cá thể già'], 1, 'Nhiều cá thể non.'],
    ['Sau khi đánh dấu động vật cần', ['giữ nuôi lâu dài', 'thả lại đúng nơi bắt, không làm hại', 'thả nơi khác', 'loại bỏ dấu của con khác'], 1, 'Đảm bảo an toàn và tính đúng phương pháp.'],
    ['Báo cáo thực hành đúng là', ['sửa số liệu cho đẹp', 'ghi số liệu gốc thật, tính trung bình, nêu sai số', 'chỉ ghi kết quả cuối', 'bỏ ô mẫu có số đếm khác'], 1, 'Trung thực số liệu là nguyên tắc khoa học.'],
  ],
  tf: [
    ['Ô mẫu phải đặt ngẫu nhiên, không chọn chỗ đông nhất.', true, 'Chọn chỗ đông làm mật độ bị ước lượng cao.'],
    ['Phương pháp bắt – đánh dấu – bắt lại dùng tốt cho cây cỏ.', false, 'Cây dùng ô mẫu; bắt lại cho động vật di chuyển.'],
    ['Kết quả khảo sát quần thể là ước lượng, có sai số.', true, 'Không đếm được toàn bộ quần thể.'],
    ['Có thể sửa số liệu đo để kết quả đẹp hơn.', false, 'Phải báo cáo trung thực số liệu thật.'],
  ],
  terms: [
    ['quadrat', 'ô mẫu', '/ˈkwɒdrət/', 'A square frame used to sample organisms in an area.', 'Khung vuông dùng lấy mẫu sinh vật trong khu vực.', 'Place the quadrat randomly on the grass.'],
    ['sampling', 'lấy mẫu', '/ˈsɑːmplɪŋ/', 'Measuring a part to estimate the whole population.', 'Đo một phần để ước lượng toàn bộ quần thể.', 'Sampling saves time and effort.'],
    ['random sample', 'mẫu ngẫu nhiên', '/ˈrændəm ˈsɑːmpl/', 'A sample chosen without bias.', 'Mẫu chọn không thiên lệch.', 'Random samples represent the area better.'],
    ['mark–recapture', 'bắt – đánh dấu – bắt lại', '/mɑːk ˌriːˈkæptʃə/', 'A method estimating animal numbers by marking and recapturing.', 'Phương pháp ước lượng số động vật bằng đánh dấu rồi bắt lại.', 'Mark–recapture estimates fish numbers.'],
    ['estimate', 'ước lượng', '/ˈestɪmət/', 'An approximate value calculated from samples.', 'Giá trị gần đúng tính từ mẫu.', 'We estimate the population size.'],
    ['mean', 'giá trị trung bình', '/miːn/', 'The average of measured values.', 'Giá trị trung bình của các số đo.', 'Calculate the mean density.'],
    ['error', 'sai số', '/ˈerə/', 'The difference between measured and true values.', 'Chênh lệch giữa giá trị đo và giá trị thật.', 'More quadrats reduce error.'],
    ['age pyramid', 'tháp tuổi', '/eɪdʒ ˈpɪrəmɪd/', 'A diagram of age groups in a population.', 'Sơ đồ các nhóm tuổi trong quần thể.', 'The age pyramid has a wide base.'],
    ['clumped distribution', 'phân bố theo nhóm', '/klʌmpt ˌdɪstrɪˈbjuːʃn/', 'Individuals gathered in groups in favourable places.', 'Cá thể tụ nhóm ở nơi thuận lợi.', 'Ants show clumped distribution.'],
    ['uniform distribution', 'phân bố đều', '/ˈjuːnɪfɔːm ˌdɪstrɪˈbjuːʃn/', 'Individuals spaced evenly apart.', 'Cá thể cách đều nhau.', 'Planted trees show uniform distribution.'],
    ['survey', 'khảo sát', '/ˈsɜːveɪ/', 'A systematic observation and recording of organisms.', 'Quan sát, ghi chép sinh vật có hệ thống.', 'We survey the school garden.'],
    ['data table', 'bảng số liệu', '/ˈdeɪtə ˈteɪbl/', 'A table recording measured values.', 'Bảng ghi các giá trị đo được.', 'Record results in a data table.'],
  ],
  summaryEn: [
    'Random quadrats repeated many times measure density of organisms that move little.',
    'Density equals individuals divided by area; multiplying by total area estimates population size.',
    'Mark–recapture gives N ≈ M × C / R for mobile animals, assuming a closed population.',
    'Variation among quadrats indicates distribution pattern; age pyramids show population trends.',
    'Report real data with means and errors, and release animals unharmed where they were caught.',
  ],
};
