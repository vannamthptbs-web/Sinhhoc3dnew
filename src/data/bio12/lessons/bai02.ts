import { LessonPack } from '../../bio10/types';

/** Sinh học 12 KNTT – Bài 2 (pilot khối 12, mô hình tập trung dịch mã). */
export const bai02_12: LessonPack = {
  id: 'b12_bai02_truyen_dat_thong_tin',
  grade: 12,
  lesson: 2,
  chapter: 'b12_chuong1',
  titleVi: 'Bài 2. Gene, quá trình truyền đạt thông tin di truyền và hệ gene',
  titleEn: 'Genes, Transmission of Genetic Information and the Genome',
  pages: 'SGK Sinh học 12 – Bài 2',
  modelId: 'b12_m02_translation',
  descriptionVi: 'Gene và mã di truyền, phiên mã tạo RNA, dịch mã trên ribosome trượt dọc mRNA nhờ tRNA mang amino acid tạo chuỗi polypeptide, và khái niệm hệ gene. Mô hình 3D tập trung quá trình dịch mã.',
  minutes: 45,
  objectives: [
    'Nêu được khái niệm gene, cấu trúc chung của gene cấu trúc và khái niệm hệ gene.',
    'Trình bày được đặc điểm của mã di truyền và vai trò của codon, anticodon.',
    'Mô tả được phiên mã: RNA polymerase tổng hợp RNA theo nguyên tắc bổ sung trên mạch khuôn của gene.',
    'Mô tả được dịch mã: ribosome trượt trên mRNA, tRNA mang amino acid, liên kết peptide tạo chuỗi polypeptide, kết thúc ở codon kết thúc.',
  ],
  keyConcepts: ['Gene – mã di truyền', 'Codon – anticodon', 'Phiên mã DNA → RNA', 'Dịch mã mRNA → protein', 'Ribosome – tRNA', 'Hệ gene'],
  sections: [
    {
      heading: 'I. Gene và mã di truyền',
      paragraphs: [
        'Gene là một đoạn của phân tử DNA mang thông tin mã hoá một sản phẩm xác định (chuỗi polypeptide hoặc một phân tử RNA). Gene cấu trúc gồm vùng điều hoà (chứa promoter – nơi RNA polymerase bám vào để khởi đầu phiên mã), vùng mã hoá và vùng kết thúc.',
        'Thông tin di truyền trong gene được mã hoá bằng mã di truyền: cứ 3 nucleotide liên tiếp trên mRNA tạo thành một codon mã hoá một amino acid (trừ các codon kết thúc). Mã di truyền có tính đặc hiệu, tính thoái hoá (nhiều codon cùng mã hoá một amino acid), tính phổ biến và được đọc liên tục theo từng bộ ba, không gối lên nhau.',
      ],
      bulletPoints: [
        'Codon mở đầu AUG mã hoá methionine, là tín hiệu bắt đầu dịch mã.',
        'Ba codon kết thúc UAA, UAG, UGA không mã hoá amino acid, là tín hiệu dừng dịch mã.',
        'Anticodon trên tRNA bổ sung với codon trên mRNA theo nguyên tắc bổ sung.',
      ],
    },
    {
      heading: 'II. Phiên mã – truyền thông tin từ DNA sang RNA',
      paragraphs: [
        'Phiên mã là quá trình tổng hợp RNA dựa trên mạch khuôn của gene. RNA polymerase bám vào promoter, tháo xoắn DNA cục bộ rồi trượt dọc mạch khuôn theo chiều 3′ → 5′, lắp các ribonucleotide tự do theo nguyên tắc bổ sung (A–U, T–A, G–C, C–G) để tạo sợi RNA theo chiều 5′ → 3′. Khi gặp tín hiệu kết thúc, RNA polymerase rời DNA và phân tử RNA được giải phóng.',
        'Tuỳ loại gene, sản phẩm phiên mã là mRNA (mang thông tin mã hoá protein), tRNA (vận chuyển amino acid) hoặc rRNA (cấu tạo ribosome). Ở sinh vật nhân thực, mRNA sơ khai còn được biến đổi (cắt intron, nối exon, gắn mũ và đuôi poly-A) trước khi ra tế bào chất dịch mã.',
      ],
    },
    {
      heading: 'III. Dịch mã – ribosome trượt trên mRNA tạo chuỗi polypeptide',
      paragraphs: [
        'Dịch mã diễn ra ở ribosome trong tế bào chất. Ribosome gồm tiểu đơn vị bé và tiểu đơn vị lớn, có ba vị trí gắn tRNA là A, P và E. Quá trình gồm ba giai đoạn: khởi đầu, kéo dài và kết thúc.',
      ],
      bulletPoints: [
        'Khởi đầu: tiểu đơn vị bé gắn vào mRNA tại codon mở đầu AUG; tRNA mang methionine (anticodon UAC) vào vị trí P; tiểu đơn vị lớn gắn vào tạo ribosome hoàn chỉnh.',
        'Kéo dài: tRNA mang amino acid có anticodon bổ sung với codon ở vị trí A đi vào; enzyme của ribosome xúc tác tạo liên kết peptide giữa hai amino acid; ribosome trượt một codon (3 nucleotide) trên mRNA, tRNA đã mất amino acid rời qua vị trí E. Chuỗi polypeptide dài dần.',
        'Kết thúc: ribosome gặp codon kết thúc (UAA, UAG hoặc UGA), yếu tố giải phóng gắn vào, chuỗi polypeptide được tách ra và hai tiểu đơn vị ribosome rời nhau.',
        'Một mRNA thường có nhiều ribosome cùng dịch mã (polysome), giúp tổng hợp nhanh nhiều phân tử protein giống nhau.',
      ],
      highlightBox: 'Dòng thông tin di truyền: DNA → (phiên mã) → RNA → (dịch mã) → protein. Trình tự codon trên mRNA quyết định trình tự amino acid trong chuỗi polypeptide.',
    },
    {
      heading: 'IV. Hệ gene',
      paragraphs: [
        'Hệ gene (genome) là toàn bộ vật chất di truyền của một tế bào hoặc một cơ thể. Ở sinh vật nhân sơ, hệ gene chủ yếu là phân tử DNA vòng trong vùng nhân, ngoài ra có thể có plasmid. Ở sinh vật nhân thực, hệ gene gồm DNA trong nhân (trên các nhiễm sắc thể) cùng DNA trong ti thể và lục lạp.',
        'Giải trình tự hệ gene giúp xác định trình tự nucleotide của toàn bộ vật chất di truyền, phục vụ nghiên cứu tiến hoá, chẩn đoán bệnh di truyền và chọn giống.',
      ],
    },
  ],
  core: [
    'Gene là đoạn DNA mã hoá một sản phẩm xác định; mã di truyền là mã bộ ba trên mRNA, có tính đặc hiệu, thoái hoá, phổ biến và đọc liên tục không gối nhau.',
    'Phiên mã: RNA polymerase dùng mạch khuôn của gene tổng hợp RNA theo nguyên tắc bổ sung, chiều 5′ → 3′.',
    'Dịch mã: ribosome trượt từng codon trên mRNA; tRNA mang amino acid có anticodon bổ sung với codon; liên kết peptide nối các amino acid thành chuỗi polypeptide.',
    'AUG là codon mở đầu; UAA, UAG, UGA là codon kết thúc, không mã hoá amino acid.',
    'Hệ gene là toàn bộ vật chất di truyền của tế bào/cơ thể; ở nhân thực gồm DNA nhân, ti thể và lục lạp.',
  ],
  mcq: [
    ['Gene là', ['toàn bộ DNA của tế bào', 'một đoạn DNA mang thông tin mã hoá một sản phẩm xác định', 'một phân tử protein', 'một nhiễm sắc thể'], 1, 'Gene là đoạn DNA mã hoá một chuỗi polypeptide hoặc một phân tử RNA.'],
    ['Một codon gồm', ['1 nucleotide', '2 nucleotide', '3 nucleotide liên tiếp trên mRNA', '4 nucleotide'], 2, 'Mã di truyền là mã bộ ba: 3 nucleotide trên mRNA tạo một codon.'],
    ['Codon mở đầu của quá trình dịch mã là', ['UAA', 'AUG', 'UGA', 'UAG'], 1, 'AUG mã hoá methionine và là tín hiệu bắt đầu dịch mã.'],
    ['Codon nào sau đây là codon kết thúc?', ['AUG', 'UUU', 'UAA', 'GGG'], 2, 'UAA, UAG, UGA là ba codon kết thúc, không mã hoá amino acid.'],
    ['Enzyme xúc tác quá trình phiên mã là', ['DNA polymerase', 'RNA polymerase', 'ligase', 'amylase'], 1, 'RNA polymerase tổng hợp RNA trên mạch khuôn của gene.'],
    ['Trong phiên mã, nucleotide A trên mạch khuôn DNA bắt cặp với nucleotide nào của RNA?', ['A', 'T', 'U', 'G'], 2, 'RNA không có T; A của DNA bổ sung với U của RNA.'],
    ['Bộ phận mang amino acid tới ribosome trong dịch mã là', ['mRNA', 'rRNA', 'tRNA', 'DNA'], 2, 'tRNA mang amino acid và có anticodon bổ sung với codon trên mRNA.'],
    ['Anticodon của tRNA bổ sung với', ['promoter của gene', 'codon trên mRNA', 'codon kết thúc', 'mạch mã hoá của DNA'], 1, 'Anticodon bắt cặp bổ sung với codon trên mRNA tại ribosome.'],
    ['Khi ribosome trượt trên mRNA trong giai đoạn kéo dài, mỗi bước ribosome dịch chuyển', ['1 nucleotide', '2 nucleotide', '3 nucleotide (một codon)', 'toàn bộ mRNA'], 2, 'Ribosome trượt từng codon, tức 3 nucleotide mỗi bước.'],
    ['Hệ gene của sinh vật nhân thực gồm DNA ở', ['chỉ trong nhân', 'nhân, ti thể và lục lạp', 'chỉ trong ti thể', 'chỉ trên plasmid'], 1, 'Hệ gene nhân thực gồm DNA nhân cùng DNA ti thể và lục lạp.'],
  ],
  tf: [
    ['Mã di truyền có tính thoái hoá: nhiều codon có thể cùng mã hoá một amino acid.', true, 'Ví dụ nhiều codon khác nhau cùng mã hoá leucine.'],
    ['Codon kết thúc mã hoá amino acid methionine.', false, 'Methionine do AUG mã hoá; codon kết thúc không mã hoá amino acid.'],
    ['Chuỗi polypeptide được tạo thành nhờ các liên kết peptide giữa các amino acid.', true, 'Ribosome xúc tác tạo liên kết peptide trong giai đoạn kéo dài.'],
    ['Phiên mã tạo ra protein trực tiếp từ DNA.', false, 'Phiên mã tạo RNA; protein được tạo ở dịch mã.'],
  ],
  terms: [
    ['gene', 'gene', '/dʒiːn/', 'A segment of DNA that codes for a specific product, such as a polypeptide or an RNA molecule.', 'Đoạn DNA mang thông tin mã hoá một sản phẩm xác định.', 'Each gene codes for a specific product.'],
    ['genetic code', 'mã di truyền', '/dʒəˈnetɪk kəʊd/', 'The set of rules by which codons in mRNA specify amino acids.', 'Quy tắc mã hoá amino acid bằng các codon trên mRNA.', 'The genetic code is nearly universal.'],
    ['codon', 'codon (bộ ba mã hoá)', '/ˈkəʊdɒn/', 'A sequence of three nucleotides in mRNA that codes for an amino acid or a stop signal.', 'Ba nucleotide liên tiếp trên mRNA mã hoá một amino acid hoặc tín hiệu kết thúc.', 'AUG is the start codon.'],
    ['anticodon', 'anticodon (bộ ba đối mã)', '/ˈæntikəʊdɒn/', 'A sequence of three nucleotides in tRNA that pairs with a codon in mRNA.', 'Ba nucleotide trên tRNA bổ sung với codon trên mRNA.', 'The anticodon pairs with the codon.'],
    ['transcription', 'phiên mã', '/trænˈskrɪpʃn/', 'The synthesis of RNA using a DNA template strand.', 'Quá trình tổng hợp RNA dựa trên mạch khuôn của DNA.', 'Transcription produces messenger RNA.'],
    ['translation', 'dịch mã', '/trænzˈleɪʃn/', 'The synthesis of a polypeptide using the codon sequence of mRNA at a ribosome.', 'Quá trình tổng hợp chuỗi polypeptide theo trình tự codon của mRNA tại ribosome.', 'Translation takes place at ribosomes.'],
    ['messenger RNA (mRNA)', 'RNA thông tin (mRNA)', '/ˈmesɪndʒə ɑːr en ˈeɪ/', 'RNA that carries the coding sequence from a gene to the ribosome.', 'RNA mang trình tự mã hoá từ gene tới ribosome.', 'The ribosome moves along the mRNA.'],
    ['transfer RNA (tRNA)', 'RNA vận chuyển (tRNA)', '/ˈtrænsfɜː ɑːr en ˈeɪ/', 'RNA that carries an amino acid to the ribosome and has an anticodon.', 'RNA mang amino acid tới ribosome, có anticodon.', 'Each tRNA carries a specific amino acid.'],
    ['ribosome', 'ribosome', '/ˈraɪbəsəʊm/', 'The cell structure, made of rRNA and proteins, where polypeptides are synthesised.', 'Cấu trúc gồm rRNA và protein, nơi tổng hợp chuỗi polypeptide.', 'Ribosomes slide along mRNA during translation.'],
    ['polypeptide', 'chuỗi polypeptide', '/ˌpɒliˈpeptaɪd/', 'A chain of amino acids joined by peptide bonds.', 'Chuỗi các amino acid nối với nhau bằng liên kết peptide.', 'The polypeptide grows amino acid by amino acid.'],
    ['amino acid', 'amino acid', '/əˈmiːnəʊ ˈæsɪd/', 'The building block of proteins; twenty kinds are used in translation.', 'Đơn phân cấu tạo protein; dịch mã dùng 20 loại amino acid.', 'tRNA brings amino acids to the ribosome.'],
    ['genome', 'hệ gene', '/ˈdʒiːnəʊm/', 'All the genetic material of a cell or an organism.', 'Toàn bộ vật chất di truyền của tế bào hoặc cơ thể.', 'The human genome has been sequenced.'],
  ],
  summaryEn: [
    'A gene is a segment of DNA coding for a specific product; the genetic code is a triplet code of codons in mRNA, specific, degenerate, nearly universal and read continuously.',
    'In transcription, RNA polymerase synthesises RNA from the template strand of a gene by complementary base pairing, in the 5′ to 3′ direction.',
    'In translation, a ribosome slides codon by codon along mRNA; tRNAs bring amino acids whose anticodons pair with codons, and peptide bonds link them into a polypeptide.',
    'AUG is the start codon; UAA, UAG and UGA are stop codons that code for no amino acid.',
    'The genome is all the genetic material of a cell or organism; in eukaryotes it includes nuclear, mitochondrial and chloroplast DNA.',
  ],
};
