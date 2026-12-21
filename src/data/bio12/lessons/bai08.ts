import { LessonPack } from '../../bio10/types';

/** Sinh học 12 KNTT – Bài 8: Học thuyết di truyền của Mendel. */
export const bai08_12: LessonPack = {
  id: 'b12_bai08_mendel',
  grade: 12,
  lesson: 8,
  chapter: 'b12_chuong2',
  titleVi: 'Bài 8. Học thuyết di truyền của Mendel',
  titleEn: "Mendel's Theory of Inheritance",
  pages: 'SGK Sinh học 12 – Bài 8',
  modelId: 'b12_m08_mendel',
  descriptionVi: 'Thí nghiệm lai đậu Hà Lan của Mendel: lai một tính trạng cho F2 tỉ lệ 3 trội : 1 lặn, quy luật phân li; lai phân tích tỉ lệ 1 : 1; lai hai tính trạng cho F2 tỉ lệ 9 : 3 : 3 : 1, quy luật phân li độc lập. Mô hình 3D minh hoạ cây đậu, giao tử và bảng tổ hợp.',
  minutes: 45,
  objectives: [
    'Trình bày được phương pháp nghiên cứu di truyền của Mendel và lí do ông chọn đậu Hà Lan.',
    'Phát biểu được quy luật phân li và giải thích kết quả lai một tính trạng bằng sự phân li của cặp allele khi tạo giao tử.',
    'Vận dụng được phép lai phân tích để xác định kiểu gene của cá thể mang tính trạng trội.',
    'Phát biểu được quy luật phân li độc lập, giải thích tỉ lệ 9 : 3 : 3 : 1 ở F2 lai hai tính trạng và nêu điều kiện nghiệm đúng.',
  ],
  keyConcepts: ['Lai một tính trạng', 'Quy luật phân li', 'Lai phân tích', 'Lai hai tính trạng', 'Phân li độc lập', 'Kiểu gene – kiểu hình'],
  sections: [
    {
      heading: 'I. Phương pháp nghiên cứu của Mendel',
      paragraphs: [
        'Gregor Mendel nghiên cứu sự di truyền bằng cách lai các giống đậu Hà Lan thuần chủng khác nhau về một hoặc một số tính trạng tương phản, theo dõi riêng từng tính trạng qua nhiều thế hệ và dùng toán thống kê phân tích số lượng cá thể ở đời con. Đậu Hà Lan có nhiều tính trạng tương phản rõ ràng (hạt vàng – hạt xanh, hạt trơn – hạt nhăn, hoa tím – hoa trắng…), tự thụ phấn nghiêm ngặt nên dễ tạo dòng thuần và dễ lai có kiểm soát, thời gian thế hệ ngắn, số lượng hạt nhiều.',
        'Mendel đưa ra khái niệm nhân tố di truyền (nay gọi là gene): mỗi tính trạng do một cặp nhân tố di truyền quy định, tồn tại thành từng cặp trong tế bào; khi tạo giao tử, các nhân tố phân li về các giao tử khác nhau. Cá thể mang hai allele giống nhau gọi là đồng hợp, mang hai allele khác nhau gọi là dị hợp; allele biểu hiện ở thể dị hợp gọi là allele trội, allele bị che lấp gọi là allele lặn.',
      ],
    },
    {
      heading: 'II. Lai một tính trạng – quy luật phân li',
      paragraphs: [
        'Lai hai giống đậu thuần chủng hạt vàng (AA) với hạt xanh (aa), đời F1 toàn hạt vàng. Cho F1 tự thụ phấn, đời F2 xuất hiện cả hạt vàng và hạt xanh với tỉ lệ xấp xỉ 3 vàng : 1 xanh. Tính trạng hạt xanh biến mất ở F1 rồi xuất hiện trở lại ở F2 chứng tỏ nó không bị hoà trộn mà được bảo toàn.',
        'Giải thích: F1 có kiểu gene Aa; khi tạo giao tử, cặp allele A và a phân li đồng đều, cho 1/2 giao tử A và 1/2 giao tử a. Sự tổ hợp ngẫu nhiên của giao tử đực và cái khi thụ tinh cho F2 tỉ lệ kiểu gene 1 AA : 2 Aa : 1 aa, tương ứng tỉ lệ kiểu hình 3 trội : 1 lặn.',
      ],
      highlightBox: 'Quy luật phân li: mỗi tính trạng do một cặp allele quy định; khi tạo giao tử, các allele trong cặp phân li đồng đều về các giao tử, mỗi giao tử chỉ chứa một allele của cặp.',
    },
    {
      heading: 'III. Lai phân tích',
      paragraphs: [
        'Để xác định kiểu gene của cá thể mang tính trạng trội là đồng hợp (AA) hay dị hợp (Aa), Mendel lai nó với cá thể mang tính trạng lặn (aa) – gọi là lai phân tích. Nếu đời con đồng tính (toàn trội) thì cá thể đem lai là đồng hợp; nếu đời con phân tính theo tỉ lệ 1 trội : 1 lặn thì cá thể đem lai là dị hợp.',
      ],
    },
    {
      heading: 'IV. Lai hai tính trạng – quy luật phân li độc lập',
      paragraphs: [
        'Lai giống đậu thuần chủng hạt vàng, trơn (AABB) với hạt xanh, nhăn (aabb), F1 toàn hạt vàng, trơn (AaBb). Cho F1 tự thụ phấn, F2 xuất hiện 4 loại kiểu hình với tỉ lệ xấp xỉ 9 vàng, trơn : 3 vàng, nhăn : 3 xanh, trơn : 1 xanh, nhăn. Ngoài hai kiểu hình giống bố mẹ còn xuất hiện hai kiểu hình mới là vàng, nhăn và xanh, trơn – gọi là biến dị tổ hợp.',
        'Giải thích: khi F1 tạo giao tử, cặp allele quy định màu hạt (A, a) và cặp allele quy định hình dạng hạt (B, b) phân li độc lập với nhau, tạo 4 loại giao tử AB, Ab, aB, ab với tỉ lệ bằng nhau. Tổ hợp ngẫu nhiên của các giao tử cho 16 tổ hợp ở F2, rút gọn thành tỉ lệ kiểu hình 9 : 3 : 3 : 1, đồng thời mỗi tính trạng riêng lẻ vẫn tuân theo tỉ lệ 3 : 1.',
        'Quy luật phân li độc lập chỉ nghiệm đúng khi các cặp gene quy định các tính trạng nằm trên các cặp nhiễm sắc thể tương đồng khác nhau. Ý nghĩa: sự phân li độc lập và tổ hợp tự do của các gene tạo nguồn biến dị tổ hợp phong phú cho chọn giống và tiến hoá.',
      ],
    },
  ],
  core: [
    'Mỗi tính trạng do một cặp allele quy định; allele trội biểu hiện ở thể dị hợp, allele lặn bị che lấp.',
    'Quy luật phân li: các allele trong cặp phân li đồng đều khi tạo giao tử; F2 lai một tính tỉ lệ kiểu hình 3 trội : 1 lặn, kiểu gene 1 AA : 2 Aa : 1 aa.',
    'Lai phân tích (lai với thể lặn aa): đời con 1 : 1 chứng tỏ cá thể trội đem lai là dị hợp Aa.',
    'Quy luật phân li độc lập: các cặp allele trên các cặp NST khác nhau phân li độc lập; F2 lai hai tính tỉ lệ 9 : 3 : 3 : 1, xuất hiện biến dị tổ hợp.',
  ],
  mcq: [
    ['Mendel chọn đậu Hà Lan làm đối tượng nghiên cứu vì', ['cây sống rất lâu', 'có nhiều tính trạng tương phản rõ, tự thụ phấn nghiêm ngặt, dễ lai và đếm số lượng lớn', 'không có nhiễm sắc thể', 'chỉ sinh sản vô tính'], 1, 'Đậu Hà Lan thuận lợi cho lai có kiểm soát và thống kê số lượng.'],
    ['Lai hai giống thuần chủng khác nhau về một tính trạng tương phản, F1 đồng tính và F2 phân tính theo tỉ lệ', ['1 : 1', '3 trội : 1 lặn', '9 : 3 : 3 : 1', '1 : 2 : 1 về kiểu hình'], 1, 'F2 lai một tính trạng có tỉ lệ kiểu hình xấp xỉ 3 : 1.'],
    ['Tỉ lệ kiểu gene ở F2 trong phép lai Aa × Aa là', ['1 AA : 1 aa', '1 AA : 2 Aa : 1 aa', '3 AA : 1 aa', 'toàn Aa'], 1, 'Tổ hợp giao tử A, a cho 1 AA : 2 Aa : 1 aa.'],
    ['Cá thể dị hợp Aa khi tạo giao tử cho các loại giao tử với tỉ lệ', ['toàn A', 'toàn a', '1/2 A : 1/2 a', '3/4 A : 1/4 a'], 2, 'Cặp allele phân li đồng đều về các giao tử.'],
    ['Phép lai phân tích là phép lai giữa cá thể mang tính trạng trội với', ['cá thể đồng hợp trội', 'cá thể mang tính trạng lặn', 'chính nó (tự thụ phấn)', 'cá thể dị hợp'], 1, 'Lai với thể lặn aa để kiểm tra kiểu gene của cá thể trội.'],
    ['Lai phân tích cho đời con tỉ lệ 1 trội : 1 lặn chứng tỏ cá thể đem lai có kiểu gene', ['AA', 'Aa', 'aa', 'không xác định được'], 1, 'Aa × aa cho 1 Aa : 1 aa, kiểu hình 1 trội : 1 lặn.'],
    ['Trong phép lai hai tính trạng AaBb × AaBb, tỉ lệ kiểu hình ở F2 là', ['3 : 1', '1 : 1 : 1 : 1', '9 : 3 : 3 : 1', '1 : 2 : 1'], 2, 'Phân li độc lập cho 16 tổ hợp, tỉ lệ kiểu hình 9 : 3 : 3 : 1.'],
    ['Cơ thể AaBb khi giảm phân bình thường tạo bao nhiêu loại giao tử?', ['2', '4', '8', '16'], 1, 'Bốn loại giao tử AB, Ab, aB, ab với tỉ lệ bằng nhau.'],
    ['Biến dị tổ hợp là', ['biến dị do đột biến gene', 'kiểu hình mới xuất hiện do tổ hợp lại các tính trạng của bố mẹ', 'biến dị do môi trường', 'sự thay đổi số lượng nhiễm sắc thể'], 1, 'Ví dụ hạt vàng, nhăn và xanh, trơn ở F2 lai hai tính.'],
    ['Quy luật phân li độc lập nghiệm đúng khi', ['hai cặp gene nằm trên cùng một nhiễm sắc thể và liên kết chặt', 'các cặp gene nằm trên các cặp nhiễm sắc thể tương đồng khác nhau', 'cá thể đem lai là đồng hợp', 'chỉ xét một tính trạng'], 1, 'Các cặp NST khác nhau phân li độc lập trong giảm phân.'],
  ],
  tf: [
    ['Tính trạng lặn biến mất ở F1 vì allele lặn bị hoà trộn và mất đi.', false, 'Allele lặn vẫn tồn tại ở F1 dị hợp và xuất hiện lại ở F2.'],
    ['Mỗi giao tử chỉ chứa một allele của mỗi cặp allele.', true, 'Đó là nội dung quy luật phân li.'],
    ['Trong lai hai tính trạng, từng tính trạng riêng lẻ ở F2 vẫn có tỉ lệ 3 trội : 1 lặn.', true, 'Tỉ lệ 9 : 3 : 3 : 1 là tích của hai tỉ lệ 3 : 1 độc lập.'],
    ['Lai phân tích đời con toàn tính trạng trội chứng tỏ cá thể đem lai là dị hợp.', false, 'Đời con đồng tính chứng tỏ cá thể đem lai là đồng hợp trội AA.'],
  ],
  terms: [
    ['trait', 'tính trạng', '/treɪt/', 'A characteristic of an organism, such as seed colour.', 'Đặc điểm của cơ thể, ví dụ màu hạt.', 'Seed colour is a trait studied by Mendel.'],
    ['allele', 'allele', '/əˈliːl/', 'One of the different forms of a gene.', 'Một trong các dạng khác nhau của cùng một gene.', 'A and a are two alleles of one gene.'],
    ['dominant allele', 'allele trội', '/ˈdɒmɪnənt əˈliːl/', 'An allele that is expressed in the heterozygote.', 'Allele được biểu hiện ở thể dị hợp.', 'The yellow-seed allele is dominant.'],
    ['recessive allele', 'allele lặn', '/rɪˈsesɪv əˈliːl/', 'An allele that is masked in the heterozygote.', 'Allele bị che lấp ở thể dị hợp.', 'Green seeds appear only with two recessive alleles.'],
    ['genotype', 'kiểu gene', '/ˈdʒenətaɪp/', 'The combination of alleles an organism carries.', 'Tổ hợp các allele mà cơ thể mang.', 'Aa and AA have the same phenotype but different genotypes.'],
    ['phenotype', 'kiểu hình', '/ˈfiːnətaɪp/', 'The observable characteristics of an organism.', 'Đặc điểm biểu hiện ra bên ngoài của cơ thể.', 'Yellow seeds are the dominant phenotype.'],
    ['homozygous', 'đồng hợp', '/ˌhɒməˈzaɪɡəs/', 'Having two identical alleles of a gene.', 'Mang hai allele giống nhau của một gene.', 'AA and aa are homozygous genotypes.'],
    ['heterozygous', 'dị hợp', '/ˌhetərəˈzaɪɡəs/', 'Having two different alleles of a gene.', 'Mang hai allele khác nhau của một gene.', 'Aa is a heterozygous genotype.'],
    ['law of segregation', 'quy luật phân li', '/lɔː əv ˌseɡrɪˈɡeɪʃn/', 'Allele pairs separate equally into gametes, each gamete carrying one allele.', 'Các allele trong cặp phân li đồng đều về giao tử, mỗi giao tử chứa một allele.', 'The law of segregation explains the 3 to 1 ratio.'],
    ['test cross', 'lai phân tích', '/test krɒs/', 'A cross with a recessive individual to determine genotype.', 'Phép lai với cá thể lặn để xác định kiểu gene.', 'A test cross reveals whether the plant is AA or Aa.'],
    ['independent assortment', 'phân li độc lập', '/ˌɪndɪˈpendənt əˈsɔːtmənt/', 'Allele pairs on different chromosomes separate independently into gametes.', 'Các cặp allele trên các NST khác nhau phân li độc lập khi tạo giao tử.', 'Independent assortment produces new combinations of traits.'],
    ['gamete', 'giao tử', '/ˈɡæmiːt/', 'A haploid reproductive cell.', 'Tế bào sinh sản đơn bội.', 'Each gamete carries one allele of each pair.'],
  ],
  summaryEn: [
    'Mendel crossed pure-breeding pea plants differing in contrasting traits and analysed offspring numbers statistically.',
    'Each trait is controlled by a pair of alleles; the dominant allele is expressed in heterozygotes, the recessive allele is masked.',
    'By the law of segregation, allele pairs separate equally into gametes, giving an F2 phenotypic ratio of 3 dominant to 1 recessive in a monohybrid cross.',
    'A test cross with a recessive individual reveals the genotype: a 1 to 1 ratio shows the tested individual is heterozygous.',
    'Allele pairs on different chromosomes assort independently, giving a 9 : 3 : 3 : 1 ratio and new trait combinations in a dihybrid F2.',
  ],
};
