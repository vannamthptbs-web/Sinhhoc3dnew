import { LessonPack } from '../../bio10/types';

/** Sinh học 12 KNTT – Bài 14: Thực hành quan sát một số dạng đột biến nhiễm sắc thể. */
export const bai14_12: LessonPack = {
  id: 'b12_bai14_thuc_hanh_dot_bien_nst',
  grade: 12,
  lesson: 14,
  chapter: 'b12_chuong2',
  titleVi: 'Bài 14. Thực hành: Quan sát một số dạng đột biến nhiễm sắc thể',
  titleEn: 'Practical: Observing Chromosomal Mutations',
  pages: 'SGK Sinh học 12 – Bài 14',
  modelId: 'b12_m14_chromosome_mutation_lab',
  descriptionVi: 'Thực hành quan sát tiêu bản nhiễm sắc thể dưới kính hiển vi: nhận diện NST ở kì giữa, đếm số lượng NST, so sánh hình thái NST bình thường với các dạng đột biến mất đoạn, lặp đoạn, đảo đoạn, chuyển đoạn và lệch bội, ghi chép và vẽ lại kết quả. Mô hình 3D mô phỏng kính hiển vi, tiêu bản và bảng so sánh đột biến.',
  minutes: 45,
  isPractice: true,
  objectives: [
    'Sử dụng được kính hiển vi quang học để quan sát tiêu bản nhiễm sắc thể ở các độ phóng đại khác nhau.',
    'Nhận diện được NST ở kì giữa nguyên phân và đếm được số lượng NST trong tế bào quan sát.',
    'Phân biệt được hình thái NST bình thường với các dạng đột biến cấu trúc và số lượng NST trên tiêu bản, tranh ảnh.',
    'Ghi chép, vẽ hình quan sát và viết báo cáo thực hành trung thực theo số liệu thu được.',
  ],
  keyConcepts: ['Kính hiển vi', 'Tiêu bản NST kì giữa', 'Đếm số lượng NST', 'Nhận diện đột biến cấu trúc', 'Lệch bội', 'Báo cáo thực hành'],
  sections: [
    {
      heading: 'I. Chuẩn bị',
      paragraphs: [
        'Dụng cụ gồm kính hiển vi quang học, tiêu bản cố định nhiễm sắc thể (tế bào rễ hành, tế bào động vật hoặc tiêu bản bộ NST người), tranh ảnh karyotype bình thường và các dạng đột biến NST. NST quan sát rõ nhất ở kì giữa nguyên phân khi NST co xoắn cực đại, có hình dạng đặc trưng gồm hai chromatid chị em dính nhau ở tâm động.',
      ],
      bulletPoints: [
        'Kiểm tra kính hiển vi: nguồn sáng, vật kính, thị kính sạch; bắt đầu quan sát ở vật kính nhỏ nhất.',
        'Chuẩn bị phiếu ghi kết quả: số lượng NST đếm được, hình dạng NST bất thường, hình vẽ minh hoạ.',
      ],
    },
    {
      heading: 'II. Quan sát tiêu bản nhiễm sắc thể',
      paragraphs: [
        'Đặt tiêu bản lên bàn kính, quan sát ở độ phóng đại nhỏ để tìm vùng tế bào phân tán đều, sau đó chuyển sang vật kính lớn hơn để quan sát chi tiết. Chỉ dùng ốc vi cấp chỉnh nét khi dùng vật kính lớn, tránh làm vỡ tiêu bản. Tìm tế bào ở kì giữa: NST ngắn, dày, xếp thành từng chiếc rõ ràng, đếm số NST và so sánh với bộ NST lưỡng bội bình thường của loài.',
        'Quan sát hình thái từng NST: chiều dài, vị trí tâm động, sự đối xứng của cặp tương đồng. NST bất thường có thể ngắn hơn do mất đoạn, dài hơn do lặp đoạn, thay đổi vị trí tâm động do đảo đoạn hoặc gắn với NST khác do chuyển đoạn; tế bào thừa hoặc thiếu một NST là dấu hiệu lệch bội.',
      ],
      highlightBox: 'Chỉ kết luận đột biến khi quan sát lặp lại ở nhiều tế bào và đối chiếu với karyotype bình thường; một tế bào đơn lẻ có thể bị chồng NST gây đếm sai.',
    },
    {
      heading: 'III. So sánh và nhận diện dạng đột biến',
      paragraphs: [
        'Đối chiếu tiêu bản và tranh ảnh: karyotype người bình thường có 46 NST xếp thành 23 cặp; karyotype hội chứng Down có ba NST số 21 (47 NST); hội chứng Turner chỉ có một NST giới tính X (45 NST). Với đột biến cấu trúc, so sánh chiều dài và trật tự băng nhuộm của NST đột biến với NST tương đồng bình thường để gọi tên dạng mất đoạn, lặp đoạn, đảo đoạn hay chuyển đoạn.',
      ],
    },
    {
      heading: 'IV. Ghi chép, báo cáo và an toàn',
      paragraphs: [
        'Vẽ lại tế bào quan sát rõ nhất, ghi chú số NST đếm được và dạng đột biến nhận diện kèm căn cứ. Báo cáo trung thực số liệu thật quan sát được, nêu khó khăn như NST chồng chéo, tiêu bản mờ và cách khắc phục. Sau thực hành, tắt đèn kính hiển vi, lau vật kính bằng giấy chuyên dụng, cất tiêu bản đúng hộp, rửa tay sạch.',
      ],
    },
  ],
  core: [
    'NST quan sát rõ nhất ở kì giữa nguyên phân: co xoắn cực đại, hai chromatid dính ở tâm động.',
    'Quan sát từ vật kính nhỏ đến lớn, chỉ chỉnh ốc vi cấp ở độ phóng đại lớn.',
    'Đếm NST, so sánh chiều dài/vị trí tâm động với karyotype bình thường để nhận diện mất đoạn, lặp đoạn, đảo đoạn, chuyển đoạn, lệch bội.',
    'Kết luận dựa trên nhiều tế bào; ghi chép, vẽ hình và báo cáo trung thực.',
  ],
  mcq: [
    ['Nhiễm sắc thể quan sát rõ nhất ở giai đoạn nào của nguyên phân?', ['Kì trung gian', 'Kì giữa', 'Kì cuối', 'Khi tế bào không phân chia'], 1, 'Kì giữa NST co xoắn cực đại, hình dạng rõ nhất.'],
    ['Khi bắt đầu quan sát tiêu bản bằng kính hiển vi cần', ['dùng ngay vật kính lớn nhất', 'quan sát ở vật kính nhỏ nhất rồi tăng dần độ phóng đại', 'chỉnh ốc đại cấp ở vật kính lớn', 'tắt nguồn sáng'], 1, 'Vật kính nhỏ giúp tìm vùng tế bào thích hợp trước.'],
    ['Ở vật kính lớn, chỉ nên chỉnh nét bằng', ['ốc đại cấp', 'ốc vi cấp', 'di chuyển tiêu bản mạnh tay', 'thay thị kính'], 1, 'Ốc đại cấp ở vật kính lớn dễ làm vỡ tiêu bản, hỏng vật kính.'],
    ['Karyotype người bình thường có', ['23 NST', '46 NST xếp thành 23 cặp', '47 NST', '44 NST'], 1, '22 cặp NST thường và 1 cặp NST giới tính.'],
    ['Tiêu bản có ba NST số 21, tổng 47 NST là dấu hiệu của', ['hội chứng Turner', 'hội chứng Down', 'hội chứng Klinefelter', 'bộ NST bình thường'], 1, 'Thể ba nhiễm NST 21.'],
    ['NST ngắn hơn hẳn NST tương đồng bình thường, mất một phần đầu mút, gợi ý đột biến', ['lặp đoạn', 'mất đoạn', 'đảo đoạn', 'đa bội'], 1, 'Mất đoạn làm NST ngắn lại, mất gene.'],
    ['NST có một đoạn lặp lại hai lần, dài hơn bình thường là đột biến', ['mất đoạn', 'lặp đoạn', 'chuyển đoạn', 'lệch bội'], 1, 'Lặp đoạn tăng chiều dài và số bản sao gene.'],
    ['Đếm được 45 NST, chỉ một NST giới tính X, đó là karyotype của', ['hội chứng Down', 'hội chứng Turner', 'hội chứng Klinefelter', 'người nam bình thường'], 1, 'Turner: 45, XO.'],
    ['Vì sao cần quan sát nhiều tế bào trước khi kết luận đột biến?', ['Để tiết kiệm thời gian', 'Tránh sai số do NST chồng chéo, tế bào bị cắt mất NST khi làm tiêu bản', 'Kính hiển vi yêu cầu như vậy', 'Một tế bào không có NST'], 1, 'Lặp lại quan sát giúp loại trừ sai số kĩ thuật.'],
    ['Sau khi thực hành xong cần', ['để nguyên đèn kính hiển vi', 'tắt đèn, lau vật kính bằng giấy chuyên dụng, cất tiêu bản đúng hộp', 'rửa tiêu bản bằng nước', 'tháo rời toàn bộ kính'], 1, 'Bảo quản kính và tiêu bản đúng quy định phòng thực hành.'],
  ],
  tf: [
    ['NST ở kì giữa gồm hai chromatid chị em dính nhau ở tâm động.', true, 'Đó là hình thái đặc trưng để nhận diện và đếm NST.'],
    ['Chỉ cần đếm một tế bào thấy 47 NST là đủ kết luận hội chứng Down.', false, 'Cần quan sát nhiều tế bào và xác định NST thừa là NST 21.'],
    ['Đảo đoạn làm thay đổi chiều dài NST rõ rệt như mất đoạn.', false, 'Đảo đoạn giữ nguyên số gene, chủ yếu thay đổi trật tự và vị trí tâm động.'],
    ['Báo cáo thực hành phải ghi đúng số liệu quan sát được, kể cả khi chưa nhận diện chắc chắn dạng đột biến.', true, 'Trung thực số liệu là yêu cầu cơ bản của thực hành khoa học.'],
  ],
  terms: [
    ['microscope', 'kính hiển vi', '/ˈmaɪkrəskəʊp/', 'An instrument for viewing very small objects.', 'Dụng cụ quan sát vật rất nhỏ.', 'Observe the slide under the microscope.'],
    ['slide', 'tiêu bản', '/slaɪd/', 'A glass plate holding a specimen for microscopy.', 'Lam kính chứa mẫu vật để quan sát.', 'Place the slide on the microscope stage.'],
    ['specimen', 'mẫu vật', '/ˈspesɪmən/', 'A sample prepared for observation.', 'Mẫu được chuẩn bị để quan sát.', 'The specimen contains dividing cells.'],
    ['metaphase', 'kì giữa', '/ˈmetəfeɪz/', 'The stage when chromosomes align and are most condensed.', 'Giai đoạn NST xếp hàng và co xoắn cực đại.', 'Chromosomes are clearest at metaphase.'],
    ['centromere', 'tâm động', '/ˈsentrəmɪə/', 'The region joining sister chromatids.', 'Vùng nối hai chromatid chị em.', 'The centromere position helps identify chromosomes.'],
    ['sister chromatids', 'chromatid chị em', '/ˈsɪstə ˈkrəʊmətɪdz/', 'Two identical copies of a replicated chromosome.', 'Hai bản sao giống nhau của NST đã nhân đôi.', 'Sister chromatids join at the centromere.'],
    ['magnification', 'độ phóng đại', '/ˌmæɡnɪfɪˈkeɪʃn/', 'How much larger an image appears.', 'Mức độ hình ảnh được phóng to.', 'Start at low magnification.'],
    ['objective lens', 'vật kính', '/əbˈdʒektɪv lenz/', 'The lens closest to the specimen.', 'Thấu kính gần mẫu vật nhất.', 'Switch to a higher objective lens.'],
    ['karyotype', 'bộ nhiễm sắc thể (karyotype)', '/ˈkæriətaɪp/', 'The arranged set of chromosomes of a cell.', 'Bộ NST được sắp xếp của một tế bào.', 'Compare with a normal karyotype.'],
    ['observation', 'quan sát', '/ˌɒbzəˈveɪʃn/', 'Careful watching and recording of specimens.', 'Theo dõi và ghi chép mẫu vật cẩn thận.', 'Record every observation honestly.'],
    ['laboratory report', 'báo cáo thực hành', '/ləˈbɒrətri rɪˈpɔːt/', 'A written record of methods, results and conclusions.', 'Bản ghi phương pháp, kết quả và kết luận.', 'Write the laboratory report after the practical.'],
    ['staining', 'nhuộm màu', '/ˈsteɪnɪŋ/', 'Colouring specimens to make structures visible.', 'Nhuộm mẫu để cấu trúc hiện rõ.', 'Staining makes chromosomes visible.'],
  ],
  summaryEn: [
    'Chromosomes are clearest at metaphase, when they are most condensed and consist of two sister chromatids joined at the centromere.',
    'Observe slides from low to high magnification, using only the fine focus at high power.',
    'Counting chromosomes and comparing length and centromere position with a normal karyotype reveals deletions, duplications, inversions, translocations and aneuploidy.',
    'A normal human karyotype has 46 chromosomes; Down syndrome shows three copies of chromosome 21.',
    'Conclusions need repeated observation of many cells and honest recording in the laboratory report.',
  ],
};
