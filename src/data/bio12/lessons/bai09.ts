import { LessonPack } from '../../bio10/types';

/** Sinh học 12 KNTT – Bài 9: Mở rộng học thuyết của Mendel. */
export const bai09_12: LessonPack = {
  id: 'b12_bai09_mo_rong_mendel',
  grade: 12,
  lesson: 9,
  chapter: 'b12_chuong2',
  titleVi: 'Bài 9. Mở rộng học thuyết của Mendel',
  titleEn: "Extensions of Mendel's Theory",
  pages: 'SGK Sinh học 12 – Bài 9',
  modelId: 'b12_m09_mendel_extensions',
  descriptionVi: 'Nhiều tính trạng không tuân theo tỉ lệ 3 : 1 đơn giản: trội không hoàn toàn cho hoa hồng ở thể dị hợp, đồng trội và đa allele ở nhóm máu ABO, tương tác gene bổ trợ/át chế làm biến đổi tỉ lệ 9 : 3 : 3 : 1, và gene đa hiệu ảnh hưởng nhiều tính trạng. Mô hình 3D minh hoạ hoa, hồng cầu nhóm máu và lưới kiểu hình.',
  minutes: 45,
  objectives: [
    'Phân biệt được trội hoàn toàn, trội không hoàn toàn và đồng trội qua kiểu hình của thể dị hợp.',
    'Giải thích được sự di truyền nhóm máu ABO bằng hiện tượng đa allele và đồng trội của allele IA, IB.',
    'Trình bày được tương tác bổ trợ và tương tác át chế giữa các gene không allele, giải thích các tỉ lệ kiểu hình biến đổi của 9 : 3 : 3 : 1.',
    'Nêu được khái niệm tác động đa hiệu của gene và ý nghĩa của các hiện tượng mở rộng học thuyết Mendel.',
  ],
  keyConcepts: ['Trội không hoàn toàn', 'Đồng trội', 'Đa allele – nhóm máu ABO', 'Tương tác bổ trợ', 'Tương tác át chế', 'Gene đa hiệu'],
  sections: [
    {
      heading: 'I. Trội không hoàn toàn và đồng trội',
      paragraphs: [
        'Ở hoa mõm chó (hoa snapdragon), lai giống thuần chủng hoa đỏ (AA) với hoa trắng (aa) cho F1 toàn hoa hồng (Aa) – màu trung gian giữa hai bố mẹ. Cho F1 tự thụ phấn, F2 phân tính theo tỉ lệ 1 đỏ : 2 hồng : 1 trắng, tức tỉ lệ kiểu hình trùng với tỉ lệ kiểu gene 1 AA : 2 Aa : 1 aa. Hiện tượng allele trội không lấn át hoàn toàn allele lặn, thể dị hợp biểu hiện tính trạng trung gian, gọi là trội không hoàn toàn.',
        'Ở hiện tượng đồng trội, cả hai allele đều biểu hiện đầy đủ ở thể dị hợp, không tạo tính trạng trung gian. Ví dụ nhóm máu AB ở người: người mang allele IA và IB đồng thời có cả kháng nguyên A và kháng nguyên B trên màng hồng cầu.',
      ],
    },
    {
      heading: 'II. Đa allele – nhóm máu ABO',
      paragraphs: [
        'Nhóm máu ABO ở người do một gene quy định nhưng trong quần thể gene này có ba allele: IA, IB và IO, gọi là hiện tượng đa allele. Mỗi cá thể chỉ mang hai trong ba allele đó. IA và IB đồng trội với nhau và trội hoàn toàn so với IO: kiểu gene IAIA, IAIO cho nhóm máu A; IBIB, IBIO cho nhóm máu B; IAIB cho nhóm máu AB; IOIO cho nhóm máu O.',
        'Nhờ đa allele, một tính trạng có thể có nhiều kiểu hình hơn so với trường hợp chỉ có hai allele, làm tăng tính đa dạng di truyền trong quần thể.',
      ],
      highlightBox: 'Đa allele: một gene có nhiều hơn hai allele trong quần thể; mỗi cá thể lưỡng bội vẫn chỉ mang hai allele của gene đó.',
    },
    {
      heading: 'III. Tương tác giữa các gene không allele',
      paragraphs: [
        'Nhiều tính trạng do hai hay nhiều gene không allele cùng chi phối, sản phẩm của các gene này tương tác với nhau trong quá trình hình thành tính trạng. Khi lai hai tính trạng kiểu AaBb × AaBb, tỉ lệ kiểu hình ở F2 không còn là 9 : 3 : 3 : 1 mà biến đổi thành các tỉ lệ khác, trong khi tổng số tổ hợp vẫn là 16.',
        'Tương tác bổ trợ: các gene không allele khi cùng có mặt allele trội mới tạo kiểu hình mới. Ví dụ màu hoa đậu thơm: chỉ khi có cả allele trội A và B hoa mới có màu tím, các kiểu gene còn lại cho hoa trắng, nên F2 có tỉ lệ 9 tím : 7 trắng. Tương tác át chế: một gene làm át sự biểu hiện của gene không allele khác; ví dụ át chế trội cho tỉ lệ 12 : 3 : 1, át chế lặn cho tỉ lệ 9 : 3 : 4 ở F2.',
      ],
    },
    {
      heading: 'IV. Tác động đa hiệu của gene',
      paragraphs: [
        'Một gene có thể ảnh hưởng đến sự biểu hiện của nhiều tính trạng khác nhau, gọi là tác động đa hiệu. Ví dụ ở người, allele đột biến gây bệnh hồng cầu hình liềm không chỉ làm hồng cầu biến dạng mà còn gây thiếu máu, tắc mạch và ảnh hưởng nhiều cơ quan; gene quy định màu lông ở mèo cũng liên quan đến thính giác. Hiện tượng này giải thích vì sao chọn lọc một tính trạng có thể kéo theo thay đổi ở tính trạng khác.',
        'Các hiện tượng trên không phủ định học thuyết Mendel: các allele vẫn phân li và tổ hợp theo quy luật của Mendel, chỉ có quan hệ trội – lặn và cách các gene tương tác tạo kiểu hình phức tạp hơn.',
      ],
    },
  ],
  core: [
    'Trội không hoàn toàn: thể dị hợp có kiểu hình trung gian; F2 tỉ lệ 1 : 2 : 1 cả kiểu gene lẫn kiểu hình.',
    'Đồng trội: cả hai allele cùng biểu hiện ở thể dị hợp, ví dụ nhóm máu AB (IAIB).',
    'Đa allele: một gene có từ ba allele trở lên trong quần thể, ví dụ IA, IB, IO quy định nhóm máu ABO.',
    'Tương tác gene không allele làm biến đổi tỉ lệ 9 : 3 : 3 : 1 thành 9 : 7 (bổ trợ), 12 : 3 : 1 hoặc 9 : 3 : 4 (át chế); gene đa hiệu ảnh hưởng nhiều tính trạng.',
  ],
  mcq: [
    ['Lai hoa mõm chó đỏ thuần chủng với hoa trắng, F1 toàn hoa hồng. Đây là hiện tượng', ['đồng trội', 'trội không hoàn toàn', 'tương tác bổ trợ', 'đa allele'], 1, 'Thể dị hợp có màu trung gian giữa đỏ và trắng.'],
    ['Cho F1 hoa hồng (Aa) tự thụ phấn, tỉ lệ kiểu hình ở F2 là', ['3 đỏ : 1 trắng', '1 đỏ : 2 hồng : 1 trắng', '9 : 7', '1 : 1'], 1, 'Trội không hoàn toàn cho tỉ lệ kiểu hình 1 : 2 : 1.'],
    ['Người có nhóm máu AB có kiểu gene', ['IAIO', 'IBIO', 'IAIB', 'IOIO'], 2, 'IA và IB đồng trội, cùng biểu hiện kháng nguyên A và B.'],
    ['Hiện tượng đa allele là', ['một cá thể mang ba allele của cùng một gene', 'một gene có nhiều hơn hai allele trong quần thể', 'một gene quy định nhiều tính trạng', 'nhiều gene cùng quy định một tính trạng'], 1, 'Mỗi cá thể vẫn chỉ mang hai allele; quần thể có từ ba allele trở lên.'],
    ['Bố nhóm máu A (IAIO), mẹ nhóm máu B (IBIO). Con có thể có nhóm máu nào?', ['Chỉ A hoặc B', 'A, B, AB hoặc O', 'Chỉ AB', 'Chỉ O'], 1, 'Tổ hợp giao tử cho IAIB, IAIO, IBIO, IOIO đủ bốn nhóm máu.'],
    ['Tỉ lệ kiểu hình 9 tím : 7 trắng ở F2 lai hai cặp gene là kết quả của', ['tương tác bổ trợ', 'trội không hoàn toàn', 'liên kết gene', 'đồng trội'], 0, 'Chỉ kiểu gene có cả A và B trội (9/16) mới cho hoa tím.'],
    ['Trong tương tác át chế trội, tỉ lệ kiểu hình F2 của phép lai AaBb × AaBb thường là', ['9 : 3 : 3 : 1', '12 : 3 : 1', '9 : 7', '1 : 2 : 1'], 1, 'Gene át chế trội gộp hai lớp kiểu hình thành tỉ lệ 12 : 3 : 1.'],
    ['Tác động đa hiệu của gene là hiện tượng', ['nhiều gene quy định một tính trạng', 'một gene ảnh hưởng đến nhiều tính trạng', 'gene nằm trên nhiễm sắc thể giới tính', 'allele trội che lấp allele lặn'], 1, 'Một gene tác động lên sự biểu hiện của nhiều tính trạng.'],
    ['Điểm chung của các hiện tượng mở rộng học thuyết Mendel là', ['allele không còn phân li khi tạo giao tử', 'allele vẫn phân li, tổ hợp theo quy luật Mendel nhưng quan hệ biểu hiện kiểu hình phức tạp hơn', 'chỉ xảy ra ở thực vật', 'làm thay đổi số lượng nhiễm sắc thể'], 1, 'Cơ chế phân li – tổ hợp không đổi, chỉ cách tạo kiểu hình thay đổi.'],
    ['Kiểu gene nào sau đây cho nhóm máu O?', ['IAIA', 'IBIB', 'IAIB', 'IOIO'], 3, 'Nhóm máu O chỉ xuất hiện khi mang hai allele IO lặn.'],
  ],
  tf: [
    ['Ở trội không hoàn toàn, tỉ lệ kiểu hình F2 trùng với tỉ lệ kiểu gene.', true, 'Cả hai đều là 1 : 2 : 1 vì dị hợp có kiểu hình riêng.'],
    ['Người nhóm máu AB chỉ biểu hiện kháng nguyên của allele trội hơn.', false, 'IA và IB đồng trội, cả hai kháng nguyên A và B cùng biểu hiện.'],
    ['Tỉ lệ 9 : 7 ở F2 vẫn xuất phát từ 16 tổ hợp giao tử của phép lai hai cặp gene.', true, 'Tương tác gene gộp các lớp kiểu hình của tỉ lệ 9 : 3 : 3 : 1.'],
    ['Một cá thể có thể mang đồng thời cả ba allele IA, IB, IO.', false, 'Cá thể lưỡng bội chỉ mang hai allele của mỗi gene.'],
  ],
  terms: [
    ['incomplete dominance', 'trội không hoàn toàn', '/ˌɪnkəmˈpliːt ˈdɒmɪnəns/', 'The heterozygote shows an intermediate phenotype.', 'Thể dị hợp biểu hiện tính trạng trung gian.', 'Pink snapdragon flowers show incomplete dominance.'],
    ['codominance', 'đồng trội', '/ˌkəʊˈdɒmɪnəns/', 'Both alleles are fully expressed in the heterozygote.', 'Cả hai allele cùng biểu hiện đầy đủ ở thể dị hợp.', 'Blood group AB is an example of codominance.'],
    ['multiple alleles', 'đa allele', '/ˈmʌltɪpl əˈliːlz/', 'A gene with more than two alleles in the population.', 'Một gene có nhiều hơn hai allele trong quần thể.', 'The ABO gene has multiple alleles.'],
    ['blood group', 'nhóm máu', '/blʌd ɡruːp/', 'A classification of blood by antigens on red blood cells.', 'Sự phân loại máu theo kháng nguyên trên hồng cầu.', 'Her blood group is AB.'],
    ['antigen', 'kháng nguyên', '/ˈæntɪdʒən/', 'A molecule recognised by the immune system.', 'Phân tử được hệ miễn dịch nhận diện.', 'Red blood cells carry A or B antigens.'],
    ['red blood cell', 'hồng cầu', '/red blʌd sel/', 'A cell that carries oxygen in the blood.', 'Tế bào vận chuyển oxygen trong máu.', 'Antigens sit on the red blood cell membrane.'],
    ['gene interaction', 'tương tác gene', '/dʒiːn ˌɪntərˈækʃn/', 'Non-allelic genes jointly influencing a trait.', 'Các gene không allele cùng chi phối một tính trạng.', 'Gene interaction changes the 9 : 3 : 3 : 1 ratio.'],
    ['complementary genes', 'gene bổ trợ', '/ˌkɒmplɪˈmentri dʒiːnz/', 'Genes that together produce a new phenotype.', 'Các gene cùng có mặt mới tạo kiểu hình mới.', 'Complementary genes give a 9 : 7 ratio.'],
    ['epistasis', 'át chế (tương tác át chế)', '/ɪˈpɪstəsɪs/', 'One gene masks the expression of another gene.', 'Một gene che lấp sự biểu hiện của gene khác.', 'Epistasis can give a 12 : 3 : 1 ratio.'],
    ['pleiotropy', 'tác động đa hiệu', '/plaɪˈɒtrəpi/', 'One gene affecting several traits.', 'Một gene ảnh hưởng đến nhiều tính trạng.', 'Pleiotropy links coat colour and hearing in cats.'],
    ['snapdragon', 'hoa mõm chó', '/ˈsnæpdræɡən/', 'A plant whose flower colour shows incomplete dominance.', 'Cây hoa dùng làm ví dụ trội không hoàn toàn.', 'Snapdragon heterozygotes have pink flowers.'],
    ['intermediate phenotype', 'kiểu hình trung gian', '/ˌɪntəˈmiːdiət ˈfiːnətaɪp/', 'A phenotype between those of the two homozygotes.', 'Kiểu hình nằm giữa hai thể đồng hợp.', 'Pink is an intermediate phenotype.'],
  ],
  summaryEn: [
    'In incomplete dominance the heterozygote is intermediate, giving a 1 : 2 : 1 ratio in F2, as in snapdragon flower colour.',
    'In codominance both alleles are expressed, as in blood group AB.',
    'The ABO blood group gene has three alleles, IA, IB and IO, an example of multiple alleles.',
    'Interactions between non-allelic genes modify the 9 : 3 : 3 : 1 ratio, for example 9 : 7 in complementary gene action and 12 : 3 : 1 in epistasis.',
    'A pleiotropic gene affects several traits, yet alleles still segregate and combine as Mendel described.',
  ],
};
