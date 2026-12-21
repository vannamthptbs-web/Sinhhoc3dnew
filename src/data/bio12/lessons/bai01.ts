import { LessonPack } from '../../bio10/types';

/** Sinh học 12 KNTT – Bài 1: DNA và cơ chế tái bản DNA. */
export const bai01_12: LessonPack = {
  id: 'b12_bai01_dna_tai_ban',
  grade: 12,
  lesson: 1,
  chapter: 'b12_chuong1',
  titleVi: 'Bài 1. DNA và cơ chế tái bản DNA',
  titleEn: 'DNA and DNA Replication',
  pages: 'SGK Sinh học 12 – Bài 1',
  modelId: 'b12_m01_dna_replication',
  descriptionVi: 'Cấu trúc xoắn kép của DNA, nguyên tắc bổ sung giữa các base và cơ chế tái bản bán bảo toàn: tháo xoắn, lắp nucleotide mới trên mạch khuôn, mạch dẫn đầu và mạch chậm với các đoạn Okazaki. Mô hình 3D tập trung chạc tái bản.',
  minutes: 45,
  objectives: [
    'Mô tả được cấu trúc phân tử DNA: hai mạch polynucleotide xoắn kép, ngược chiều, liên kết bằng liên kết hydrogen giữa các base bổ sung.',
    'Giải thích được nguyên tắc bổ sung A–T, G–C và ý nghĩa của nó đối với lưu giữ, truyền đạt thông tin di truyền.',
    'Trình bày được cơ chế tái bản DNA: điểm khởi đầu, tháo xoắn, vai trò của helicase, primase, DNA polymerase, ligase.',
    'Phân biệt được mạch dẫn đầu tổng hợp liên tục với mạch chậm tổng hợp gián đoạn thành các đoạn Okazaki và nêu tính bán bảo toàn.',
  ],
  keyConcepts: ['Xoắn kép DNA', 'Nguyên tắc bổ sung', 'Tái bản bán bảo toàn', 'Chạc tái bản', 'DNA polymerase', 'Đoạn Okazaki'],
  sections: [
    {
      heading: 'I. Cấu trúc của phân tử DNA',
      paragraphs: [
        'DNA (deoxyribonucleic acid) là đại phân tử gồm hai mạch polynucleotide xoắn đều quanh một trục tưởng tượng tạo thành chuỗi xoắn kép. Mỗi mạch được cấu tạo từ các đơn phân nucleotide; mỗi nucleotide gồm một gốc phosphate, một đường deoxyribose và một trong bốn base nitrogen: adenine (A), thymine (T), guanine (G) hoặc cytosine (C). Các nucleotide trong một mạch nối với nhau bằng liên kết phosphodiester tạo khung đường – phosphate ở phía ngoài, các base hướng vào phía trong.',
        'Hai mạch của DNA chạy ngược chiều nhau: một mạch theo chiều 5′ → 3′, mạch còn lại theo chiều 3′ → 5′. Giữa hai mạch, các base bắt cặp theo nguyên tắc bổ sung: A bắt cặp với T bằng 2 liên kết hydrogen, G bắt cặp với C bằng 3 liên kết hydrogen. Nhờ đó, trình tự nucleotide của mạch này quy định trình tự nucleotide của mạch kia.',
      ],
      bulletPoints: [
        'Thông tin di truyền được lưu giữ trong trình tự sắp xếp của 4 loại nucleotide A, T, G, C dọc theo phân tử DNA.',
        'Liên kết hydrogen yếu giúp hai mạch có thể tách ra khi tái bản và phiên mã, nhưng số lượng lớn liên kết này giữ cho phân tử DNA bền vững.',
        'Ở sinh vật nhân sơ, DNA thường là phân tử vòng trong vùng nhân; ở sinh vật nhân thực, DNA liên kết với protein histone tạo nhiễm sắc thể trong nhân, ngoài ra còn có DNA trong ti thể và lục lạp.',
      ],
    },
    {
      heading: 'II. Tái bản DNA – nguyên tắc bán bảo toàn',
      paragraphs: [
        'Tái bản (nhân đôi) DNA diễn ra trước khi tế bào phân chia, bảo đảm mỗi tế bào con nhận một bản sao đầy đủ thông tin di truyền. Quá trình theo nguyên tắc bán bảo toàn: hai mạch của phân tử DNA mẹ tách nhau ra, mỗi mạch làm khuôn tổng hợp một mạch mới bổ sung; kết quả tạo hai phân tử DNA con, mỗi phân tử gồm một mạch cũ của mẹ và một mạch mới tổng hợp.',
        'Quá trình bắt đầu tại điểm khởi đầu tái bản, nơi enzyme helicase tháo xoắn và tách hai mạch tạo thành chạc tái bản hình chữ Y. Enzyme primase tổng hợp đoạn mồi RNA ngắn để DNA polymerase có điểm bắt đầu; DNA polymerase lắp các nucleotide tự do vào mạch mới theo nguyên tắc bổ sung với mạch khuôn, luôn kéo dài mạch mới theo chiều 5′ → 3′.',
      ],
      highlightBox: 'Bán bảo toàn: mỗi phân tử DNA con giữ lại một mạch của phân tử mẹ và một mạch mới được tổng hợp theo nguyên tắc bổ sung.',
    },
    {
      heading: 'III. Mạch dẫn đầu và mạch chậm',
      paragraphs: [
        'Vì DNA polymerase chỉ tổng hợp mạch mới theo chiều 5′ → 3′ trong khi hai mạch khuôn ngược chiều nhau, hai mạch mới được tổng hợp theo hai cách khác nhau tại chạc tái bản.',
      ],
      bulletPoints: [
        'Mạch dẫn đầu: mạch khuôn có chiều 3′ → 5′ hướng về phía chạc mở, mạch mới được tổng hợp liên tục theo chiều mở của chạc, chỉ cần một đoạn mồi.',
        'Mạch chậm: mạch khuôn có chiều 5′ → 3′, mạch mới phải tổng hợp ngược hướng mở chạc thành nhiều đoạn ngắn gọi là đoạn Okazaki, mỗi đoạn cần một đoạn mồi RNA riêng.',
        'Enzyme ligase nối các đoạn Okazaki lại với nhau thành mạch liên tục sau khi các đoạn mồi RNA được loại bỏ và thay bằng nucleotide DNA.',
        'Ở sinh vật nhân thực, phân tử DNA dài nên có nhiều điểm khởi đầu tái bản cùng hoạt động, giúp quá trình diễn ra nhanh; ở vi khuẩn thường chỉ có một điểm khởi đầu trên phân tử DNA vòng.',
      ],
    },
    {
      heading: 'IV. Ý nghĩa của tái bản DNA',
      paragraphs: [
        'Nhờ nguyên tắc bổ sung và cơ chế sửa sai của DNA polymerase, trình tự nucleotide được sao chép với độ chính xác cao, giúp thông tin di truyền được truyền đạt ổn định qua các thế hệ tế bào và cơ thể. Những sai sót không được sửa sẽ trở thành đột biến gene, là nguồn nguyên liệu cho tiến hoá và chọn giống.',
      ],
    },
  ],
  core: [
    'DNA là chuỗi xoắn kép gồm hai mạch polynucleotide ngược chiều; A bắt cặp với T (2 liên kết hydrogen), G bắt cặp với C (3 liên kết hydrogen).',
    'Tái bản DNA theo nguyên tắc bán bảo toàn: mỗi mạch mẹ làm khuôn tổng hợp một mạch mới bổ sung.',
    'Helicase tháo xoắn tạo chạc tái bản; primase tạo mồi RNA; DNA polymerase kéo dài mạch mới theo chiều 5′ → 3′; ligase nối các đoạn Okazaki.',
    'Mạch dẫn đầu tổng hợp liên tục; mạch chậm tổng hợp gián đoạn thành các đoạn Okazaki.',
  ],
  mcq: [
    ['Đơn phân cấu tạo nên phân tử DNA là', ['amino acid', 'nucleotide', 'glucose', 'fatty acid'], 1, 'DNA được cấu tạo từ các nucleotide gồm phosphate, đường deoxyribose và base nitrogen.'],
    ['Trong phân tử DNA, base A bắt cặp bổ sung với base nào?', ['G', 'C', 'T', 'U'], 2, 'A bắt cặp với T bằng 2 liên kết hydrogen; DNA không có base U.'],
    ['Cặp base G–C được giữ với nhau bằng bao nhiêu liên kết hydrogen?', ['1', '2', '3', '4'], 2, 'G bắt cặp với C bằng 3 liên kết hydrogen.'],
    ['Hai mạch của phân tử DNA có đặc điểm nào?', ['Chạy cùng chiều 5′ → 3′', 'Chạy ngược chiều nhau', 'Không liên kết với nhau', 'Chỉ gồm một loại nucleotide'], 1, 'Hai mạch polynucleotide của DNA ngược chiều: một mạch 5′ → 3′, mạch kia 3′ → 5′.'],
    ['Tái bản DNA theo nguyên tắc bán bảo toàn nghĩa là', ['cả hai mạch DNA con đều hoàn toàn mới', 'mỗi DNA con gồm một mạch cũ và một mạch mới', 'chỉ một mạch của DNA mẹ được sao chép', 'DNA con chỉ giữ lại một nửa số gene'], 1, 'Mỗi phân tử DNA con gồm một mạch của mẹ và một mạch mới tổng hợp.'],
    ['Enzyme tháo xoắn và tách hai mạch DNA tại chạc tái bản là', ['ligase', 'helicase', 'amylase', 'RNA polymerase'], 1, 'Helicase phá liên kết hydrogen, tách hai mạch tạo chạc tái bản.'],
    ['DNA polymerase tổng hợp mạch DNA mới theo chiều nào?', ['3′ → 5′', '5′ → 3′', 'Cả hai chiều như nhau', 'Không theo chiều cố định'], 1, 'DNA polymerase chỉ kéo dài mạch mới theo chiều 5′ → 3′.'],
    ['Các đoạn ngắn được tổng hợp gián đoạn trên mạch chậm gọi là', ['đoạn mồi', 'codon', 'đoạn Okazaki', 'intron'], 2, 'Mạch chậm được tổng hợp thành các đoạn Okazaki rồi được ligase nối lại.'],
    ['Enzyme nối các đoạn Okazaki thành mạch DNA liên tục là', ['helicase', 'primase', 'ligase', 'protease'], 2, 'Ligase nối các đoạn Okazaki sau khi mồi RNA được thay thế.'],
    ['Đoạn mồi trong tái bản DNA do enzyme nào tổng hợp và có bản chất gì?', ['DNA polymerase – DNA', 'Primase – RNA', 'Ligase – protein', 'Helicase – RNA'], 1, 'Primase tổng hợp đoạn mồi RNA ngắn để DNA polymerase bắt đầu kéo dài.'],
  ],
  tf: [
    ['Trình tự nucleotide của một mạch DNA quy định trình tự nucleotide của mạch bổ sung.', true, 'Nhờ nguyên tắc bổ sung A–T, G–C.'],
    ['Mạch dẫn đầu và mạch chậm đều được tổng hợp liên tục như nhau.', false, 'Mạch chậm tổng hợp gián đoạn thành các đoạn Okazaki.'],
    ['Mỗi phân tử DNA con sau tái bản gồm một mạch cũ và một mạch mới.', true, 'Đó là nguyên tắc bán bảo toàn.'],
    ['DNA polymerase có thể bắt đầu tổng hợp mạch mới mà không cần đoạn mồi.', false, 'DNA polymerase cần đoạn mồi RNA do primase tổng hợp.'],
  ],
  terms: [
    ['DNA (deoxyribonucleic acid)', 'DNA (axit deoxyribonucleic)', '/ˌdiː en ˈeɪ/', 'The molecule that stores genetic information, made of two polynucleotide strands.', 'Phân tử lưu giữ thông tin di truyền, gồm hai mạch polynucleotide.', 'DNA carries the genetic instructions of the cell.'],
    ['double helix', 'chuỗi xoắn kép', '/ˈdʌbl ˈhiːlɪks/', 'The twisted-ladder structure formed by the two strands of DNA.', 'Cấu trúc hai mạch DNA xoắn quanh một trục như thang xoắn.', 'DNA forms a double helix.'],
    ['nucleotide', 'nucleotide', '/ˈnjuːklɪətaɪd/', 'The building block of nucleic acids, made of a phosphate, a sugar and a base.', 'Đơn phân của axit nucleic, gồm phosphate, đường và base.', 'Each nucleotide contains one base.'],
    ['complementary base pairing', 'nguyên tắc bổ sung', '/ˌkɒmplɪˈmentri beɪs ˈpeərɪŋ/', 'The pairing of A with T and G with C between the two DNA strands.', 'Sự bắt cặp A với T, G với C giữa hai mạch DNA.', 'Complementary base pairing makes accurate copying possible.'],
    ['hydrogen bond', 'liên kết hydrogen', '/ˈhaɪdrədʒən bɒnd/', 'A weak bond that holds complementary bases together in DNA.', 'Liên kết yếu giữ các base bổ sung với nhau trong DNA.', 'A and T are joined by two hydrogen bonds.'],
    ['DNA replication', 'tái bản DNA', '/ˌdiː en ˈeɪ ˌreplɪˈkeɪʃn/', 'The process of copying a DNA molecule before cell division.', 'Quá trình nhân đôi phân tử DNA trước khi tế bào phân chia.', 'DNA replication occurs before mitosis.'],
    ['semi-conservative', 'bán bảo toàn', '/ˌsemi kənˈsɜːvətɪv/', 'Describing replication in which each new DNA keeps one old strand.', 'Mỗi DNA con giữ một mạch cũ và một mạch mới.', 'Replication is semi-conservative.'],
    ['replication fork', 'chạc tái bản', '/ˌreplɪˈkeɪʃn fɔːk/', 'The Y-shaped region where the two DNA strands separate during replication.', 'Vùng hình chữ Y nơi hai mạch DNA tách ra khi tái bản.', 'New strands grow at the replication fork.'],
    ['helicase', 'helicase', '/ˈhelɪkeɪs/', 'The enzyme that unwinds and separates the two DNA strands.', 'Enzyme tháo xoắn, tách hai mạch DNA.', 'Helicase opens the double helix.'],
    ['DNA polymerase', 'DNA polymerase', '/ˌdiː en ˈeɪ pəˈlɪməreɪs/', 'The enzyme that builds a new DNA strand in the 5′ to 3′ direction.', 'Enzyme tổng hợp mạch DNA mới theo chiều 5′ → 3′.', 'DNA polymerase adds nucleotides one by one.'],
    ['leading strand', 'mạch dẫn đầu', '/ˈliːdɪŋ strænd/', 'The new DNA strand synthesised continuously towards the fork.', 'Mạch mới tổng hợp liên tục theo hướng mở chạc.', 'The leading strand needs only one primer.'],
    ['Okazaki fragment', 'đoạn Okazaki', '/ˌəʊkəˈzɑːki ˈfræɡmənt/', 'A short piece of new DNA made on the lagging strand.', 'Đoạn DNA mới ngắn tổng hợp trên mạch chậm.', 'Ligase joins Okazaki fragments together.'],
  ],
  summaryEn: [
    'DNA is a double helix of two antiparallel polynucleotide strands; A pairs with T by two hydrogen bonds and G pairs with C by three.',
    'Genetic information is stored in the sequence of the four nucleotides A, T, G and C along the DNA molecule.',
    'Replication is semi-conservative: each old strand acts as a template for a new complementary strand.',
    'Helicase unwinds DNA at the replication fork, primase makes an RNA primer, and DNA polymerase extends the new strand in the 5′ to 3′ direction.',
    'The leading strand is made continuously, while the lagging strand is made as short Okazaki fragments that ligase joins together.',
  ],
};
