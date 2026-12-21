import { LessonPack } from '../../bio10/types';

/** Sinh học 12 KNTT – Bài 10: Di truyền giới tính và di truyền liên kết với giới tính. */
export const bai10_12: LessonPack = {
  id: 'b12_bai10_di_truyen_gioi_tinh',
  grade: 12,
  lesson: 10,
  chapter: 'b12_chuong2',
  titleVi: 'Bài 10. Di truyền giới tính và di truyền liên kết với giới tính',
  titleEn: 'Sex Determination and Sex-Linked Inheritance',
  pages: 'SGK Sinh học 12 – Bài 10',
  modelId: 'b12_m10_sex_linkage',
  descriptionVi: 'Nhiễm sắc thể giới tính X và Y quyết định giới tính theo cơ chế XX – XY (ở người, động vật có vú) hoặc ZW ở chim; tỉ lệ đực : cái xấp xỉ 1 : 1. Gene trên NST X như gene gây mù màu, máu khó đông di truyền chéo, gene trên NST Y truyền thẳng từ bố sang con trai. Mô hình 3D minh hoạ cặp NST giới tính, giao tử và phả hệ.',
  minutes: 45,
  objectives: [
    'Trình bày được vai trò của nhiễm sắc thể giới tính và cơ chế xác định giới tính XX – XY, ZW.',
    'Giải thích được tỉ lệ giới tính xấp xỉ 1 : 1 ở đời con bằng sự phân li của cặp NST giới tính khi tạo giao tử.',
    'Phân tích được sự di truyền của gene lặn trên NST X (mù màu, máu khó đông) và gene trên NST Y qua phả hệ, sơ đồ lai.',
    'Nêu được ý nghĩa của di truyền liên kết với giới tính trong y học và chăn nuôi.',
  ],
  keyConcepts: ['NST giới tính X, Y', 'Cơ chế XX – XY', 'Tỉ lệ giới tính 1 : 1', 'Gene trên NST X', 'Di truyền chéo', 'Gene trên NST Y'],
  sections: [
    {
      heading: 'I. Nhiễm sắc thể giới tính và cơ chế xác định giới tính',
      paragraphs: [
        'Trong bộ nhiễm sắc thể lưỡng bội, ngoài các cặp NST thường còn có một cặp NST giới tính chứa gene quy định giới tính và một số tính trạng khác. Ở người và nhiều động vật có vú, con cái có cặp NST giới tính XX, con đực có cặp XY; NST X lớn hơn, mang nhiều gene, NST Y nhỏ, mang ít gene, trong đó có gene SRY khởi động quá trình phát triển tinh hoàn.',
        'Ở chim, bướm và một số loài, cơ chế ngược lại: con cái là giới dị giao tử ZW, con đực đồng giao tử ZZ. Giới đồng giao tử chỉ tạo một loại giao tử về NST giới tính, giới dị giao tử tạo hai loại giao tử với tỉ lệ bằng nhau.',
      ],
    },
    {
      heading: 'II. Tỉ lệ giới tính 1 : 1',
      paragraphs: [
        'Ở người, mẹ (XX) chỉ tạo giao tử chứa NST X; bố (XY) tạo hai loại tinh trùng chứa X và chứa Y với tỉ lệ 1 : 1. Tinh trùng X kết hợp với trứng X tạo hợp tử XX phát triển thành con gái, tinh trùng Y tạo hợp tử XY phát triển thành con trai. Vì hai loại tinh trùng bằng nhau và thụ tinh ngẫu nhiên nên tỉ lệ con trai : con gái xấp xỉ 1 : 1. Giới tính của con do loại tinh trùng quyết định.',
      ],
      highlightBox: 'Giới dị giao tử tạo hai loại giao tử bằng nhau là cơ sở của tỉ lệ giới tính xấp xỉ 1 : 1.',
    },
    {
      heading: 'III. Di truyền liên kết với giới tính – gene trên NST X',
      paragraphs: [
        'Nhiều gene nằm trên vùng không tương đồng của NST X, không có allele tương ứng trên NST Y. Con đực chỉ có một NST X nên chỉ cần một allele lặn là tính trạng đã biểu hiện; con cái cần hai allele lặn mới biểu hiện. Ví dụ bệnh mù màu đỏ – lục và bệnh máu khó đông ở người do allele lặn trên NST X quy định, gặp ở nam nhiều hơn nữ.',
        'Gene trên NST X di truyền chéo: bố truyền NST X cho con gái, mẹ truyền NST X cho con trai. Người mẹ bình thường nhưng mang allele bệnh (dị hợp) có thể sinh con trai mắc bệnh với xác suất 1/2 trong số con trai; người bố mắc bệnh truyền allele bệnh cho tất cả con gái, con gái thường không mắc bệnh nhưng mang allele bệnh.',
      ],
    },
    {
      heading: 'IV. Gene trên NST Y và ý nghĩa',
      paragraphs: [
        'Gene nằm trên vùng không tương đồng của NST Y chỉ có ở con đực và di truyền thẳng từ bố sang tất cả con trai, ví dụ gene quy định tật dính ngón tay, có túm lông ở vành tai. Tính trạng do gene trên NST Y không xuất hiện ở con gái.',
        'Hiểu biết di truyền liên kết với giới tính giúp tư vấn di truyền, dự đoán nguy cơ mắc bệnh theo giới tính trong gia đình; trong chăn nuôi, người ta điều chỉnh tỉ lệ đực – cái và chọn lọc sớm giới tính theo mục đích sản xuất, ví dụ nuôi gà mái lấy trứng, tằm đực cho nhiều tơ hơn.',
      ],
    },
  ],
  core: [
    'NST giới tính: người nữ XX, nam XY; chim cái ZW, đực ZZ. Giới dị giao tử tạo hai loại giao tử bằng nhau.',
    'Tỉ lệ giới tính xấp xỉ 1 : 1 vì bố tạo tinh trùng X và Y bằng nhau, thụ tinh ngẫu nhiên.',
    'Gene lặn trên NST X (mù màu, máu khó đông) biểu hiện ở nam chỉ với một allele, di truyền chéo bố → con gái, mẹ → con trai.',
    'Gene trên NST Y chỉ có ở nam và di truyền thẳng bố → con trai.',
  ],
  mcq: [
    ['Ở người, cặp nhiễm sắc thể giới tính của nữ và nam lần lượt là', ['XY và XX', 'XX và XY', 'ZW và ZZ', 'XX và XO'], 1, 'Nữ đồng giao tử XX, nam dị giao tử XY.'],
    ['Giới tính của con ở người được quyết định bởi', ['trứng của mẹ', 'loại tinh trùng chứa X hay Y của bố', 'môi trường tử cung', 'số lượng NST thường'], 1, 'Tinh trùng X tạo con gái XX, tinh trùng Y tạo con trai XY.'],
    ['Tỉ lệ con trai : con gái xấp xỉ 1 : 1 vì', ['mẹ tạo hai loại trứng bằng nhau', 'bố tạo tinh trùng X và Y với tỉ lệ 1 : 1 và thụ tinh ngẫu nhiên', 'con gái luôn sống sót tốt hơn', 'NST Y trội hơn NST X'], 1, 'Hai loại tinh trùng bằng nhau kết hợp ngẫu nhiên với trứng X.'],
    ['Ở chim, con cái có cặp NST giới tính', ['XX', 'XY', 'ZW', 'ZZ'], 2, 'Chim cái dị giao tử ZW, chim đực đồng giao tử ZZ.'],
    ['Bệnh mù màu đỏ – lục do allele lặn trên NST X quy định, gặp ở nam nhiều hơn nữ vì', ['nam có hai NST X', 'nam chỉ có một NST X nên một allele lặn đã biểu hiện', 'nữ không có NST X', 'allele bệnh chỉ có ở nam'], 1, 'Nam không có allele tương ứng trên NST Y để che lấp allele lặn.'],
    ['Mẹ bình thường mang allele máu khó đông (XHXh), bố bình thường (XHY). Xác suất con trai mắc bệnh là', ['0%', '25% số con trai', '50% số con trai', '100% số con trai'], 2, 'Con trai nhận X từ mẹ: 1/2 nhận Xh gây bệnh.'],
    ['Bố mắc bệnh mù màu (XaY), mẹ bình thường đồng hợp (XAXA). Con gái của họ', ['tất cả mắc bệnh', 'tất cả bình thường nhưng mang allele bệnh', 'một nửa mắc bệnh', 'không nhận NST X từ bố'], 1, 'Con gái nhận Xa từ bố và XA từ mẹ nên dị hợp, mang allele bệnh.'],
    ['Tính trạng do gene trên vùng không tương đồng của NST Y có đặc điểm', ['chỉ biểu hiện ở nữ', 'truyền từ bố cho tất cả con trai', 'truyền chéo từ mẹ sang con trai', 'biểu hiện ở cả hai giới như nhau'], 1, 'NST Y chỉ truyền từ bố sang con trai.'],
    ['Gene SRY trên NST Y có vai trò', ['quy định nhóm máu', 'khởi động quá trình phát triển tinh hoàn, hình thành giới tính nam', 'gây bệnh mù màu', 'quy định màu mắt'], 1, 'SRY là gene chủ chốt xác định giới tính nam ở người.'],
    ['Hiện tượng di truyền chéo của gene trên NST X nghĩa là', ['bố truyền tính trạng cho con trai', 'bố truyền NST X cho con gái, mẹ truyền NST X cho con trai', 'tính trạng bỏ qua một thế hệ', 'gene chuyển từ NST X sang NST thường'], 1, 'Đường truyền NST X chéo giới giữa bố mẹ và con.'],
  ],
  tf: [
    ['Người mẹ quyết định giới tính của con vì mẹ mang thai.', false, 'Loại tinh trùng X hay Y của bố quyết định giới tính.'],
    ['Con trai nhận NST X từ mẹ và NST Y từ bố.', true, 'Đó là cơ sở của di truyền chéo gene trên NST X.'],
    ['Phụ nữ chỉ mắc bệnh do allele lặn trên NST X khi mang hai allele lặn.', true, 'Nữ có hai NST X nên allele trội trên NST X còn lại che lấp allele lặn.'],
    ['Tính trạng do gene trên NST Y có thể xuất hiện ở con gái nếu mẹ mang gene.', false, 'Con gái không có NST Y nên không mang gene trên NST Y.'],
  ],
  terms: [
    ['sex chromosome', 'nhiễm sắc thể giới tính', '/seks ˈkrəʊməsəʊm/', 'A chromosome involved in determining sex.', 'Nhiễm sắc thể tham gia xác định giới tính.', 'Humans have X and Y sex chromosomes.'],
    ['autosome', 'nhiễm sắc thể thường', '/ˈɔːtəsəʊm/', 'Any chromosome that is not a sex chromosome.', 'Nhiễm sắc thể không phải NST giới tính.', 'Humans have 22 pairs of autosomes.'],
    ['sex determination', 'xác định giới tính', '/seks dɪˌtɜːmɪˈneɪʃn/', 'The mechanism that decides male or female development.', 'Cơ chế quyết định phát triển thành đực hay cái.', 'Sex determination in humans depends on the Y chromosome.'],
    ['homogametic sex', 'giới đồng giao tử', '/ˌhɒməɡəˈmetɪk seks/', 'The sex producing only one type of gamete for sex chromosomes.', 'Giới chỉ tạo một loại giao tử về NST giới tính.', 'Human females are the homogametic sex.'],
    ['heterogametic sex', 'giới dị giao tử', '/ˌhetərəɡəˈmetɪk seks/', 'The sex producing two types of gametes for sex chromosomes.', 'Giới tạo hai loại giao tử về NST giới tính.', 'Human males are the heterogametic sex.'],
    ['sex-linked inheritance', 'di truyền liên kết với giới tính', '/seks lɪŋkt ɪnˈherɪtəns/', 'Inheritance of genes located on sex chromosomes.', 'Sự di truyền của gene nằm trên NST giới tính.', 'Colour blindness shows sex-linked inheritance.'],
    ['colour blindness', 'mù màu', '/ˈkʌlə ˈblaɪndnəs/', 'Inability to distinguish certain colours, often red and green.', 'Không phân biệt được một số màu, thường là đỏ và lục.', 'Colour blindness is more common in males.'],
    ['haemophilia', 'bệnh máu khó đông', '/ˌhiːməˈfɪliə/', 'A disorder in which blood does not clot properly.', 'Bệnh máu không đông bình thường.', 'Haemophilia is caused by a recessive allele on the X chromosome.'],
    ['carrier', 'người mang allele bệnh', '/ˈkæriə/', 'A heterozygote who carries a recessive disease allele without showing it.', 'Người dị hợp mang allele bệnh lặn nhưng không biểu hiện bệnh.', 'A carrier mother may have affected sons.'],
    ['criss-cross inheritance', 'di truyền chéo', '/ˈkrɪs krɒs ɪnˈherɪtəns/', 'Transmission of X-linked genes from father to daughter and mother to son.', 'Gene trên NST X truyền bố → con gái, mẹ → con trai.', 'Criss-cross inheritance is typical of X-linked genes.'],
    ['pedigree', 'phả hệ', '/ˈpedɪɡriː/', 'A diagram showing inheritance of a trait in a family.', 'Sơ đồ biểu diễn sự di truyền tính trạng trong gia đình.', 'A pedigree helps trace sex-linked diseases.'],
    ['sex ratio', 'tỉ lệ giới tính', '/seks ˈreɪʃiəʊ/', 'The ratio of males to females in a population.', 'Tỉ lệ đực : cái trong quần thể.', 'The sex ratio at birth is about 1 : 1.'],
  ],
  summaryEn: [
    'Sex chromosomes determine sex: human females are XX and males XY, while female birds are ZW and males ZZ.',
    'The heterogametic sex produces two gamete types in equal numbers, giving a sex ratio of about 1 : 1.',
    'Recessive alleles on the X chromosome, such as those for colour blindness and haemophilia, affect males more often and show criss-cross inheritance.',
    'Genes on the Y chromosome pass directly from father to all sons.',
    'Understanding sex-linked inheritance supports genetic counselling and sex-ratio control in animal breeding.',
  ],
};
