import { LessonPack } from '../../bio10/types';

/** Sinh học 12 KNTT – Bài 12: Đột biến nhiễm sắc thể. */
export const bai12_12: LessonPack = {
  id: 'b12_bai12_dot_bien_nst',
  grade: 12,
  lesson: 12,
  chapter: 'b12_chuong2',
  titleVi: 'Bài 12. Đột biến nhiễm sắc thể',
  titleEn: 'Chromosomal Mutations',
  pages: 'SGK Sinh học 12 – Bài 12',
  modelId: 'b12_m12_chromosomal_mutations',
  descriptionVi: 'Đột biến nhiễm sắc thể gồm đột biến cấu trúc (mất đoạn, lặp đoạn, đảo đoạn, chuyển đoạn) và đột biến số lượng (lệch bội, đa bội) do NST không phân li trong giảm phân. Ở người, thừa một NST 21 gây hội chứng Down, thiếu NST giới tính gây hội chứng Turner; đa bội ở thực vật tạo giống cây năng suất cao. Mô hình 3D minh hoạ các dạng đột biến và cơ chế không phân li.',
  minutes: 45,
  objectives: [
    'Phân biệt được bốn dạng đột biến cấu trúc NST: mất đoạn, lặp đoạn, đảo đoạn, chuyển đoạn và hậu quả của chúng.',
    'Trình bày được cơ chế phát sinh thể lệch bội do NST không phân li trong giảm phân.',
    'Nêu được ví dụ lệch bội ở người (Down, Turner, Klinefelter) và đặc điểm, ứng dụng của thể đa bội ở thực vật.',
    'Giải thích được vai trò của đột biến NST trong tiến hoá và chọn giống.',
  ],
  keyConcepts: ['Mất đoạn – lặp đoạn', 'Đảo đoạn – chuyển đoạn', 'Lệch bội', 'NST không phân li', 'Hội chứng Down', 'Đa bội'],
  sections: [
    {
      heading: 'I. Đột biến cấu trúc nhiễm sắc thể',
      paragraphs: [
        'Đột biến cấu trúc NST là sự thay đổi cấu trúc của NST do đứt gãy và nối lại bất thường, làm thay đổi số lượng, trật tự gene trên NST. Mất đoạn: một đoạn NST bị mất, làm mất gene, thường gây hậu quả nghiêm trọng, ví dụ mất đoạn NST số 5 gây hội chứng tiếng mèo kêu ở người. Lặp đoạn: một đoạn NST lặp lại, làm tăng số bản sao gene, có thể làm tăng cường độ biểu hiện tính trạng.',
        'Đảo đoạn: một đoạn NST đứt ra, đảo ngược 180° rồi nối lại, không làm mất gene nhưng thay đổi trật tự gene, có thể ảnh hưởng biểu hiện gene và giảm khả năng sinh sản ở thể dị hợp. Chuyển đoạn: một đoạn NST chuyển sang vị trí khác trên cùng NST hoặc sang NST khác; chuyển đoạn lớn thường gây giảm khả năng sinh sản, một số chuyển đoạn liên quan đến bệnh ung thư máu.',
      ],
    },
    {
      heading: 'II. Đột biến số lượng – lệch bội',
      paragraphs: [
        'Đột biến số lượng NST là sự thay đổi số lượng NST trong tế bào. Thể lệch bội có một hoặc một số cặp NST thay đổi số lượng, ví dụ thể ba nhiễm (2n + 1) thừa một NST, thể một nhiễm (2n − 1) thiếu một NST.',
        'Nguyên nhân là một cặp NST tương đồng không phân li trong giảm phân, tạo giao tử thừa một NST (n + 1) và giao tử thiếu một NST (n − 1); thụ tinh với giao tử bình thường tạo hợp tử 2n + 1 hoặc 2n − 1. Ở người, thừa một NST số 21 gây hội chứng Down (47 NST), người bệnh chậm phát triển trí tuệ, có nét mặt đặc trưng; chỉ có một NST X (45, XO) gây hội chứng Turner ở nữ, tầm vóc thấp, không phát triển buồng trứng; thừa NST X ở nam (47, XXY) gây hội chứng Klinefelter.',
      ],
      highlightBox: 'NST không phân li trong giảm phân là cơ chế chính tạo giao tử bất thường và thể lệch bội ở đời con.',
    },
    {
      heading: 'III. Thể đa bội',
      paragraphs: [
        'Thể đa bội có bộ NST tăng lên một số nguyên lần bộ đơn bội lớn hơn 2n, ví dụ tam bội 3n, tứ bội 4n. Tự đa bội hình thành khi bộ NST của cùng một loài nhân lên; dị đa bội hình thành khi lai hai loài khác nhau rồi bộ NST nhân đôi, là con đường hình thành loài mới ở thực vật.',
        'Thể đa bội thường có tế bào lớn, cơ quan sinh dưỡng to, sinh trưởng mạnh, hàm lượng chất dinh dưỡng cao nên được ứng dụng tạo giống cây trồng năng suất cao như dưa hấu tam bội không hạt, nho, chuối tam bội. Đa bội ở động vật và người thường gây chết phôi.',
      ],
    },
    {
      heading: 'IV. Vai trò của đột biến nhiễm sắc thể',
      paragraphs: [
        'Đột biến NST cung cấp nguyên liệu cho tiến hoá, đặc biệt dị đa bội góp phần hình thành loài mới ở thực vật; trong chọn giống, đột biến cấu trúc và đa bội được dùng để tạo giống mới. Tuy nhiên nhiều đột biến NST ở người gây bệnh, dị tật bẩm sinh nên cần sàng lọc, tư vấn di truyền.',
      ],
    },
  ],
  core: [
    'Đột biến cấu trúc NST: mất đoạn, lặp đoạn, đảo đoạn, chuyển đoạn – thay đổi số lượng/trật tự gene trên NST.',
    'Lệch bội (2n ± 1…) phát sinh do NST không phân li trong giảm phân tạo giao tử n ± 1.',
    'Ví dụ ở người: Down thừa NST 21 (47), Turner 45 XO, Klinefelter 47 XXY.',
    'Đa bội (3n, 4n…) phổ biến ở thực vật, tạo cơ quan lớn, năng suất cao; dị đa bội là con đường hình thành loài mới.',
  ],
  mcq: [
    ['Đột biến mất đoạn NST gây hậu quả nghiêm trọng chủ yếu vì', ['làm tăng số gene', 'làm mất gene trên đoạn bị mất', 'chỉ thay đổi trật tự gene', 'làm tăng số lượng NST'], 1, 'Mất đoạn đồng nghĩa mất các gene trên đoạn đó.'],
    ['Đảo đoạn NST là hiện tượng', ['một đoạn NST bị mất hẳn', 'một đoạn NST đứt ra, đảo ngược 180° rồi nối lại', 'một đoạn NST lặp lại nhiều lần', 'toàn bộ bộ NST nhân đôi'], 1, 'Đảo đoạn thay đổi trật tự gene nhưng không mất gene.'],
    ['Thể ba nhiễm có bộ NST là', ['2n − 1', '2n + 1', '3n', 'n + 1'], 1, 'Thừa một NST ở một cặp tương đồng.'],
    ['Cơ chế phát sinh thể lệch bội là', ['DNA nhân đôi hai lần', 'một cặp NST không phân li trong giảm phân', 'trao đổi chéo bất thường', 'gene bị đột biến điểm'], 1, 'Giao tử n + 1 hoặc n − 1 kết hợp giao tử bình thường.'],
    ['Hội chứng Down ở người do', ['thiếu một NST 21', 'thừa một NST 21, bộ NST 47 chiếc', 'mất đoạn NST 5', 'thừa NST Y'], 1, 'Thể ba nhiễm NST 21 gây hội chứng Down.'],
    ['Người mắc hội chứng Turner có bộ NST giới tính', ['XXY', 'XO, tổng 45 NST', 'XXX', 'XYY'], 1, 'Thiếu một NST giới tính, chỉ còn một NST X.'],
    ['Hội chứng Klinefelter có bộ NST', ['45, XO', '47, XXY', '47, +21', '46, XY'], 1, 'Nam thừa một NST X.'],
    ['Thể tự đa bội hình thành khi', ['lai hai loài khác nhau', 'bộ NST của cùng một loài tăng lên gấp bội', 'một NST bị mất đoạn', 'gene đột biến điểm'], 1, 'Ví dụ thể tứ bội 4n từ loài lưỡng bội 2n.'],
    ['Dưa hấu tam bội không hạt là ứng dụng của', ['đột biến gene', 'thể đa bội (3n)', 'lệch bội NST giới tính', 'chuyển đoạn NST'], 1, 'Thể tam bội 3n không tạo hạt bình thường, quả to.'],
    ['Dị đa bội có vai trò tiến hoá vì', ['làm mất gene', 'kết hợp bộ gene hai loài và nhân đôi, hình thành loài mới ở thực vật', 'làm giảm số NST', 'chỉ xảy ra ở động vật'], 1, 'Lai xa kèm đa bội hoá tạo loài mới cách li sinh sản.'],
  ],
  tf: [
    ['Đảo đoạn NST không làm mất gene nhưng thay đổi trật tự gene.', true, 'Đoạn NST chỉ đảo ngược vị trí, số gene giữ nguyên.'],
    ['Thể lệch bội và thể đa bội đều là thay đổi số lượng của toàn bộ bộ NST.', false, 'Lệch bội chỉ thay đổi một số cặp NST; đa bội thay đổi toàn bộ bộ NST.'],
    ['Giao tử n + 1 thụ tinh với giao tử n bình thường tạo hợp tử 2n + 1.', true, 'Đó là cơ chế tạo thể ba nhiễm.'],
    ['Thể đa bội ở người thường phát triển bình thường và khoẻ mạnh hơn.', false, 'Đa bội ở người và động vật thường gây chết phôi; phổ biến ở thực vật.'],
  ],
  terms: [
    ['chromosomal mutation', 'đột biến nhiễm sắc thể', '/ˌkrəʊməˈsəʊml mjuːˈteɪʃn/', 'A change in chromosome structure or number.', 'Sự thay đổi cấu trúc hoặc số lượng NST.', 'Chromosomal mutations can cause genetic disorders.'],
    ['deletion', 'mất đoạn', '/dɪˈliːʃn/', 'Loss of a chromosome segment.', 'Mất một đoạn của nhiễm sắc thể.', 'A deletion removes genes from the chromosome.'],
    ['duplication', 'lặp đoạn', '/ˌdjuːplɪˈkeɪʃn/', 'Repetition of a chromosome segment.', 'Một đoạn NST lặp lại.', 'Duplication increases gene copy number.'],
    ['inversion', 'đảo đoạn', '/ɪnˈvɜːʃn/', 'A chromosome segment reversed end to end.', 'Đoạn NST đảo ngược 180° rồi nối lại.', 'An inversion changes gene order.'],
    ['translocation', 'chuyển đoạn', '/ˌtrænzləʊˈkeɪʃn/', 'Movement of a chromosome segment to a new position.', 'Đoạn NST chuyển sang vị trí khác.', 'Translocation can reduce fertility.'],
    ['aneuploidy', 'lệch bội', '/ˈænjuplɔɪdi/', 'An abnormal number of individual chromosomes.', 'Số lượng bất thường của một số NST.', 'Down syndrome is an aneuploidy.'],
    ['nondisjunction', 'NST không phân li', '/ˌnɒndɪsˈdʒʌŋkʃn/', 'Failure of chromosomes to separate during meiosis.', 'NST không tách nhau trong giảm phân.', 'Nondisjunction produces n + 1 and n − 1 gametes.'],
    ['trisomy', 'thể ba nhiễm', '/ˈtraɪsəʊmi/', 'Having three copies of one chromosome.', 'Có ba bản sao của một NST.', 'Trisomy 21 causes Down syndrome.'],
    ['Down syndrome', 'hội chứng Down', '/daʊn ˈsɪndrəʊm/', 'A disorder caused by an extra chromosome 21.', 'Hội chứng do thừa một NST 21.', 'People with Down syndrome have 47 chromosomes.'],
    ['polyploidy', 'đa bội', '/ˈpɒliplɔɪdi/', 'Having more than two complete sets of chromosomes.', 'Có hơn hai bộ NST hoàn chỉnh.', 'Polyploidy is common in crop plants.'],
    ['triploid', 'tam bội', '/ˈtrɪplɔɪd/', 'Having three sets of chromosomes (3n).', 'Có ba bộ NST (3n).', 'Triploid watermelons are seedless.'],
    ['karyotype', 'bộ nhiễm sắc thể (karyotype)', '/ˈkæriətaɪp/', 'The number and appearance of chromosomes in a cell.', 'Số lượng và hình thái NST trong tế bào.', 'A karyotype reveals an extra chromosome.'],
  ],
  summaryEn: [
    'Structural chromosomal mutations include deletion, duplication, inversion and translocation.',
    'Aneuploidy arises when chromosomes fail to separate in meiosis, producing n + 1 and n − 1 gametes.',
    'An extra chromosome 21 causes Down syndrome; 45,XO causes Turner syndrome and 47,XXY causes Klinefelter syndrome.',
    'Polyploid plants often have larger organs and higher yield, and allopolyploidy can create new plant species.',
    'Chromosomal mutations supply material for evolution and breeding but can also cause human genetic disorders.',
  ],
};
