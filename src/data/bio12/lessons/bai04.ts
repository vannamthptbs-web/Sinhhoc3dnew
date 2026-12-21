import { LessonPack } from '../../bio10/types';

/** Sinh học 12 KNTT – Bài 4: Đột biến gene. */
export const bai04_12: LessonPack = {
  id: 'b12_bai04_dot_bien_gene',
  grade: 12,
  lesson: 4,
  chapter: 'b12_chuong1',
  titleVi: 'Bài 4. Đột biến gene',
  titleEn: 'Gene Mutations',
  pages: 'SGK Sinh học 12 – Bài 4',
  modelId: 'b12_m04_gene_mutation',
  descriptionVi: 'Khái niệm đột biến gene, các dạng thay thế, thêm và mất cặp nucleotide, hậu quả đối với codon và chuỗi polypeptide, nguyên nhân và ý nghĩa của đột biến gene. Mô hình 3D so sánh gene bình thường với các dạng đột biến trên cùng một đoạn DNA.',
  minutes: 45,
  objectives: [
    'Nêu được khái niệm đột biến gene và phân biệt được đột biến gene với đột biến nhiễm sắc thể.',
    'Phân loại được các dạng đột biến gene: thay thế, thêm, mất một hoặc một số cặp nucleotide.',
    'Giải thích được hậu quả của từng dạng đột biến đối với codon, amino acid và chức năng protein, gồm đột biến đồng nghĩa, sai nghĩa, vô nghĩa và dịch khung.',
    'Nêu được nguyên nhân phát sinh và ý nghĩa của đột biến gene đối với tiến hoá, chọn giống và y học.',
  ],
  keyConcepts: ['Đột biến gene', 'Thay thế nucleotide', 'Thêm – mất nucleotide', 'Dịch khung đọc', 'Đột biến vô nghĩa', 'Tác nhân đột biến'],
  sections: [
    {
      heading: 'I. Khái niệm đột biến gene',
      paragraphs: [
        'Đột biến gene là những biến đổi trong cấu trúc của gene, liên quan đến một hoặc một số cặp nucleotide, làm xuất hiện các allele mới. Đột biến gene khác đột biến nhiễm sắc thể ở chỗ nó chỉ làm thay đổi trình tự nucleotide trong một gene, không làm thay đổi số lượng hay cấu trúc lớn của nhiễm sắc thể.',
        'Đột biến xảy ra trong tế bào sinh dưỡng gọi là đột biến soma, chỉ truyền cho các tế bào con qua nguyên phân và không di truyền cho đời sau qua sinh sản hữu tính. Đột biến xảy ra trong tế bào sinh dục có thể truyền cho thế hệ sau qua giao tử.',
      ],
    },
    {
      heading: 'II. Các dạng đột biến gene',
      paragraphs: [
        'Dựa vào sự thay đổi số lượng và trình tự nucleotide, đột biến gene gồm ba dạng chính: thay thế, thêm và mất một hoặc một số cặp nucleotide.',
      ],
      bulletPoints: [
        'Thay thế cặp nucleotide: một cặp nucleotide này được thay bằng cặp khác. Nếu codon mới vẫn mã hoá cùng amino acid thì là đột biến đồng nghĩa (thường không ảnh hưởng protein); nếu mã hoá amino acid khác là đột biến sai nghĩa; nếu biến codon thành codon kết thúc là đột biến vô nghĩa, làm chuỗi polypeptide bị cắt ngắn.',
        'Thêm hoặc mất cặp nucleotide: làm thay đổi toàn bộ khung đọc mã di truyền từ vị trí đột biến trở đi (đột biến dịch khung), thường làm thay đổi nhiều amino acid và gây hậu quả nghiêm trọng cho protein. Nếu thêm/mất đúng 3 cặp nucleotide (hoặc bội số của 3) thì khung đọc không đổi, chỉ thêm/mất một hoặc một số amino acid.',
        'Ví dụ kinh điển: bệnh hồng cầu hình liềm ở người do thay thế một cặp nucleotide trong gene mã hoá chuỗi β-globin, làm amino acid glutamic bị thay bằng valine, hồng cầu biến dạng hình liềm và gây thiếu máu.',
      ],
      highlightBox: 'Thêm/mất một cặp nucleotide thường gây hậu quả nặng hơn thay thế vì làm dịch khung đọc, thay đổi hàng loạt codon phía sau vị trí đột biến.',
    },
    {
      heading: 'III. Nguyên nhân phát sinh đột biến gene',
      paragraphs: [
        'Đột biến gene có thể phát sinh tự phát do sai sót trong tái bản DNA không được sửa chữa, hoặc do tác động của các tác nhân đột biến từ môi trường: tác nhân vật lí (tia tử ngoại, tia phóng xạ), tác nhân hoá học (một số hoá chất, thuốc trừ sâu, chất độc) và tác nhân sinh học (một số virus). Tần số đột biến tự nhiên của mỗi gene thường rất thấp nhưng số lượng gene trong cơ thể lớn nên tổng số đột biến phát sinh không hề nhỏ.',
      ],
    },
    {
      heading: 'IV. Hậu quả và ý nghĩa của đột biến gene',
      paragraphs: [
        'Hậu quả của đột biến gene phụ thuộc vào dạng đột biến, vị trí xảy ra và điều kiện môi trường: đa số đột biến là có hại hoặc trung tính, một số ít có lợi. Đột biến gene làm thay đổi protein có thể gây bệnh di truyền ở người, nhưng đồng thời là nguồn nguyên liệu sơ cấp cho tiến hoá vì tạo ra các allele mới, và được con người khai thác trong chọn giống để tạo giống cây trồng, vật nuôi, vi sinh vật có đặc tính mong muốn. Hiểu biết về đột biến gene cũng giúp phòng tránh các tác nhân gây đột biến và chẩn đoán, điều trị bệnh di truyền.',
      ],
    },
  ],
  core: [
    'Đột biến gene là biến đổi cấu trúc của gene liên quan đến một hoặc một số cặp nucleotide, tạo allele mới.',
    'Ba dạng chính: thay thế, thêm, mất cặp nucleotide; thay thế có thể là đồng nghĩa, sai nghĩa hoặc vô nghĩa.',
    'Thêm/mất cặp nucleotide (không phải bội số của 3) gây dịch khung đọc, thường hậu quả nặng.',
    'Đột biến phát sinh tự phát hoặc do tác nhân vật lí, hoá học, sinh học; là nguồn nguyên liệu cho tiến hoá và chọn giống.',
  ],
  mcq: [
    ['Đột biến gene là', ['sự thay đổi số lượng nhiễm sắc thể', 'biến đổi trong cấu trúc của gene liên quan đến một hoặc một số cặp nucleotide', 'sự thay đổi kiểu hình do môi trường', 'sự trao đổi đoạn giữa hai nhiễm sắc thể'], 1, 'Đột biến gene làm thay đổi trình tự nucleotide trong gene, tạo allele mới.'],
    ['Dạng đột biến nào sau đây thường gây hậu quả nghiêm trọng nhất cho protein?', ['Thay thế một cặp nucleotide tạo codon đồng nghĩa', 'Mất một cặp nucleotide gây dịch khung đọc', 'Thay thế một cặp nucleotide ở vùng không mã hoá', 'Thêm ba cặp nucleotide'], 1, 'Mất một cặp nucleotide làm dịch khung, thay đổi hàng loạt amino acid phía sau.'],
    ['Đột biến thay thế làm codon mã hoá amino acid này thành codon mã hoá amino acid khác gọi là', ['đột biến đồng nghĩa', 'đột biến sai nghĩa', 'đột biến vô nghĩa', 'đột biến dịch khung'], 1, 'Đột biến sai nghĩa làm thay đổi một amino acid trong chuỗi polypeptide.'],
    ['Đột biến vô nghĩa là đột biến làm', ['codon thành codon đồng nghĩa', 'codon mã hoá amino acid thành codon kết thúc', 'mất toàn bộ gene', 'thêm một amino acid vào protein'], 1, 'Chuỗi polypeptide bị cắt ngắn vì xuất hiện codon kết thúc sớm.'],
    ['Bệnh hồng cầu hình liềm ở người là kết quả của dạng đột biến nào?', ['Mất một đoạn nhiễm sắc thể', 'Thay thế một cặp nucleotide trong gene mã hoá chuỗi β-globin', 'Thêm một nhiễm sắc thể', 'Đảo đoạn nhiễm sắc thể'], 1, 'Một cặp nucleotide bị thay thế làm glutamic thành valine trong β-globin.'],
    ['Tác nhân nào sau đây có thể gây đột biến gene?', ['Tia tử ngoại', 'Ánh sáng nhìn thấy ở cường độ thường', 'Nước uống', 'Oxygen trong không khí'], 0, 'Tia tử ngoại là tác nhân vật lí gây đột biến gene.'],
    ['Đột biến xảy ra trong tế bào sinh dưỡng (đột biến soma) có đặc điểm', ['luôn di truyền cho đời sau', 'không di truyền qua sinh sản hữu tính', 'chỉ xảy ra ở thực vật', 'làm thay đổi bộ nhiễm sắc thể của giao tử'], 1, 'Đột biến soma chỉ truyền cho tế bào con qua nguyên phân.'],
    ['Nếu một gene bị thêm đúng 3 cặp nucleotide thì hậu quả thường là', ['dịch khung đọc toàn bộ gene', 'protein thêm một amino acid, khung đọc giữ nguyên', 'protein bị cắt ngắn ngay lập tức', 'gene mất hoàn toàn chức năng'], 1, 'Thêm 3 cặp nucleotide tương ứng thêm một codon, không dịch khung.'],
    ['Ý nghĩa quan trọng nhất của đột biến gene đối với tiến hoá là', ['làm cơ thể thích nghi ngay với môi trường', 'tạo ra các allele mới, nguồn nguyên liệu cho chọn lọc tự nhiên', 'làm tăng số lượng nhiễm sắc thể', 'giúp cơ thể không bị bệnh'], 1, 'Đột biến tạo biến dị di truyền mới cho tiến hoá.'],
    ['Đột biến đồng nghĩa thường ít ảnh hưởng đến protein vì', ['nó không làm thay đổi trình tự nucleotide', 'codon mới vẫn mã hoá cùng một amino acid', 'nó xảy ra ngoài gene', 'nó làm protein dài thêm'], 1, 'Nhờ tính thoái hoá của mã di truyền, nhiều codon cùng mã hoá một amino acid.'],
  ],
  tf: [
    ['Đột biến gene luôn gây hại cho cơ thể.', false, 'Đa số có hại hoặc trung tính, một số ít có lợi tuỳ điều kiện môi trường.'],
    ['Thêm hoặc mất một cặp nucleotide thường làm thay đổi nhiều amino acid phía sau vị trí đột biến.', true, 'Do dịch khung đọc mã di truyền.'],
    ['Đột biến gene có thể phát sinh tự phát do sai sót khi tái bản DNA.', true, 'Sai sót không được sửa chữa trở thành đột biến.'],
    ['Đột biến soma di truyền cho thế hệ sau qua giao tử.', false, 'Chỉ đột biến ở tế bào sinh dục mới truyền qua giao tử.'],
  ],
  terms: [
    ['gene mutation', 'đột biến gene', '/dʒiːn mjuːˈteɪʃn/', 'A change in the nucleotide sequence of a gene.', 'Biến đổi trình tự nucleotide trong cấu trúc của gene.', 'A gene mutation can create a new allele.'],
    ['allele', 'allele', '/əˈliːl/', 'One of the different forms of a gene.', 'Một trong các dạng khác nhau của cùng một gene.', 'Mutation produces new alleles.'],
    ['substitution', 'thay thế cặp nucleotide', '/ˌsʌbstɪˈtjuːʃn/', 'Replacement of one nucleotide pair by another in DNA.', 'Một cặp nucleotide bị thay bằng cặp nucleotide khác.', 'Sickle-cell disease is caused by a substitution.'],
    ['insertion', 'thêm cặp nucleotide', '/ɪnˈsɜːʃn/', 'Addition of one or more nucleotide pairs into a gene.', 'Thêm một hoặc một số cặp nucleotide vào gene.', 'An insertion can shift the reading frame.'],
    ['deletion', 'mất cặp nucleotide', '/dɪˈliːʃn/', 'Loss of one or more nucleotide pairs from a gene.', 'Mất một hoặc một số cặp nucleotide khỏi gene.', 'A deletion may change many amino acids.'],
    ['frameshift mutation', 'đột biến dịch khung', '/ˈfreɪmʃɪft mjuːˈteɪʃn/', 'A mutation that changes the reading frame of codons after the mutation site.', 'Đột biến làm thay đổi khung đọc codon từ vị trí đột biến.', 'Frameshift mutations usually damage the protein badly.'],
    ['silent mutation', 'đột biến đồng nghĩa', '/ˈsaɪlənt mjuːˈteɪʃn/', 'A substitution that does not change the amino acid coded.', 'Thay thế nucleotide nhưng amino acid được mã hoá không đổi.', 'A silent mutation has little effect on the protein.'],
    ['missense mutation', 'đột biến sai nghĩa', '/ˈmɪssens mjuːˈteɪʃn/', 'A substitution that changes one amino acid in the polypeptide.', 'Thay thế nucleotide làm đổi một amino acid trong chuỗi polypeptide.', 'A missense mutation changes one amino acid.'],
    ['nonsense mutation', 'đột biến vô nghĩa', '/ˈnɒnsens mjuːˈteɪʃn/', 'A substitution that turns a codon into a stop codon.', 'Thay thế nucleotide biến codon thành codon kết thúc.', 'A nonsense mutation shortens the polypeptide.'],
    ['mutagen', 'tác nhân đột biến', '/ˈmjuːtədʒən/', 'A physical, chemical or biological agent that causes mutations.', 'Tác nhân vật lí, hoá học hoặc sinh học gây đột biến.', 'Ultraviolet light is a mutagen.'],
    ['somatic mutation', 'đột biến soma', '/səˈmætɪk mjuːˈteɪʃn/', 'A mutation in a body cell, not inherited by offspring.', 'Đột biến ở tế bào sinh dưỡng, không di truyền cho đời sau.', 'A somatic mutation is not passed to children.'],
    ['sickle-cell disease', 'bệnh hồng cầu hình liềm', '/ˈsɪkl sel dɪˈziːz/', 'A disease caused by a substitution in the β-globin gene that deforms red blood cells.', 'Bệnh do thay thế nucleotide trong gene β-globin làm hồng cầu biến dạng hình liềm.', 'Sickle-cell disease results from one changed amino acid.'],
  ],
  summaryEn: [
    'A gene mutation is a change in the structure of a gene involving one or a few nucleotide pairs, creating new alleles.',
    'The main types are substitution, insertion and deletion of nucleotide pairs.',
    'A substitution may be silent, missense or nonsense; insertions and deletions usually cause a frameshift and seriously damage the protein.',
    'Mutations arise spontaneously during DNA replication or are caused by physical, chemical and biological mutagens.',
    'Most mutations are harmful or neutral, but they are the primary source of new alleles for evolution and breeding.',
  ],
};
