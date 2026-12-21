import { LessonPack } from '../../bio10/types';

/** Sinh học 12 KNTT – Bài 7: Cấu trúc và chức năng của nhiễm sắc thể. */
export const bai07_12: LessonPack = {
  id: 'b12_bai07_cau_truc_nhiem_sac_the',
  grade: 12,
  lesson: 7,
  chapter: 'b12_chuong2',
  titleVi: 'Bài 7. Cấu trúc và chức năng của nhiễm sắc thể',
  titleEn: 'Structure and Function of Chromosomes',
  pages: 'SGK Sinh học 12 – Bài 7',
  modelId: 'b12_m07_chromosome_structure',
  descriptionVi: 'Các mức xoắn của nhiễm sắc thể từ sợi DNA quấn quanh histone tạo nucleosome, sợi nhiễm sắc, đến nhiễm sắc thể kép gồm hai chromatid chị em gắn ở tâm động; bộ nhiễm sắc thể lưỡng bội, đơn bội và chức năng lưu giữ, truyền đạt thông tin di truyền. Mô hình 3D phóng to dần các mức cấu trúc.',
  minutes: 45,
  objectives: [
    'Mô tả được cấu trúc nhiễm sắc thể ở các mức xoắn: nucleosome, sợi nhiễm sắc, nhiễm sắc thể kép với hai chromatid chị em, tâm động, đầu mút.',
    'Phân biệt được nhiễm sắc thể đơn và kép, bộ nhiễm sắc thể lưỡng bội (2n) và đơn bội (n), nhiễm sắc thể thường và nhiễm sắc thể giới tính.',
    'Nêu được chức năng của nhiễm sắc thể: lưu giữ, bảo quản và truyền đạt thông tin di truyền, điều hoà hoạt động gene qua mức độ xoắn.',
    'Giải thích được vì sao nhiễm sắc thể co xoắn cực đại ở kì giữa nguyên phân và ý nghĩa của việc lập bộ nhiễm sắc thể đồ.',
  ],
  keyConcepts: ['Nucleosome – histone', 'Chromatid chị em', 'Tâm động', 'Đầu mút (telomere)', 'Bộ NST 2n – n', 'Karyotype'],
  sections: [
    {
      heading: 'I. Cấu trúc hiển vi của nhiễm sắc thể',
      paragraphs: [
        'Ở sinh vật nhân thực, nhiễm sắc thể (NST) được cấu tạo từ DNA và protein histone. Phân tử DNA dài được quấn quanh các khối protein histone tạo thành các nucleosome – đơn vị cấu trúc cơ bản của nhiễm sắc thể, trông như chuỗi hạt. Chuỗi nucleosome xoắn lại thành sợi nhiễm sắc, tiếp tục gấp xoắn nhiều mức tạo thành chromatid. Nhờ các mức xoắn này, phân tử DNA rất dài được đóng gói gọn trong nhân tế bào.',
        'Sau khi DNA tái bản, mỗi nhiễm sắc thể gồm hai chromatid chị em giống hệt nhau, dính với nhau ở tâm động (centromere). Mỗi chromatid chứa một phân tử DNA. Trên nhiễm sắc thể còn có đầu mút (telomere) ở hai đầu, giúp bảo vệ đầu nhiễm sắc thể, và trình tự khởi đầu tái bản. Nhiễm sắc thể co xoắn cực đại ở kì giữa của nguyên phân, có hình dạng đặc trưng (hình que, hình chữ V…) tuỳ vị trí tâm động, là lúc dễ quan sát và đếm số lượng nhất.',
      ],
      bulletPoints: [
        'NST đơn: gồm một chromatid, xuất hiện sau khi hai chromatid chị em tách nhau ở kì sau nguyên phân và trong giao tử.',
        'NST kép: gồm hai chromatid chị em gắn ở tâm động, xuất hiện từ sau tái bản DNA đến kì giữa phân bào.',
        'Tâm động là vị trí thắt eo của NST kép, nơi thoi phân bào gắn vào để kéo các chromatid về hai cực tế bào.',
      ],
      highlightBox: 'Nucleosome = đoạn DNA quấn quanh khối histone. Đây là mức đóng gói đầu tiên giúp DNA dài hàng mét vừa trong nhân tế bào hiển vi.',
    },
    {
      heading: 'II. Bộ nhiễm sắc thể của loài',
      paragraphs: [
        'Mỗi loài có bộ nhiễm sắc thể đặc trưng về số lượng, hình dạng và cấu trúc. Trong tế bào sinh dưỡng, nhiễm sắc thể tồn tại thành từng cặp tương đồng (giống nhau về hình dạng, kích thước, vị trí gene) tạo bộ lưỡng bội kí hiệu 2n; một chiếc có nguồn gốc từ bố, một chiếc từ mẹ. Giao tử chỉ chứa một chiếc của mỗi cặp, tạo bộ đơn bội kí hiệu n. Ví dụ ở người 2n = 46, n = 23.',
        'Trong bộ nhiễm sắc thể có nhiễm sắc thể thường (giống nhau ở hai giới) và nhiễm sắc thể giới tính (quy định giới tính, ví dụ XX ở nữ và XY ở nam). Việc sắp xếp các nhiễm sắc thể trong tế bào theo cặp tương đồng, theo kích thước giảm dần tạo bộ nhiễm sắc thể đồ (karyotype), giúp phát hiện bất thường số lượng, cấu trúc nhiễm sắc thể.',
      ],
    },
    {
      heading: 'III. Chức năng của nhiễm sắc thể',
      paragraphs: [
        'Nhiễm sắc thể là cấu trúc mang gene, có chức năng lưu giữ, bảo quản và truyền đạt thông tin di truyền qua các thế hệ tế bào và cơ thể nhờ cơ chế tái bản DNA và phân li nhiễm sắc thể trong phân bào. Mức độ xoắn của nhiễm sắc thể còn điều hoà hoạt động của gene: vùng nhiễm sắc xoắn chặt thường gene không hoạt động, vùng duỗi xoắn gene mới phiên mã được.',
        'Sự phân li và tổ hợp tự do của các cặp nhiễm sắc thể tương đồng trong giảm phân, cùng trao đổi chéo giữa các chromatid, tạo nên sự đa dạng di truyền ở thế hệ con.',
      ],
    },
  ],
  core: [
    'NST gồm DNA quấn quanh histone tạo nucleosome, xoắn nhiều mức thành chromatid; NST kép gồm hai chromatid chị em gắn ở tâm động.',
    'Tâm động là nơi thoi phân bào gắn vào; đầu mút bảo vệ hai đầu nhiễm sắc thể.',
    'Tế bào sinh dưỡng có bộ lưỡng bội 2n gồm các cặp tương đồng; giao tử có bộ đơn bội n (người: 2n = 46, n = 23).',
    'NST lưu giữ, bảo quản, truyền đạt thông tin di truyền; mức xoắn điều hoà hoạt động gene.',
  ],
  mcq: [
    ['Đơn vị cấu trúc cơ bản của nhiễm sắc thể là', ['nucleosome', 'ribosome', 'codon', 'plasmid'], 0, 'Nucleosome gồm đoạn DNA quấn quanh khối protein histone.'],
    ['Nhiễm sắc thể ở sinh vật nhân thực được cấu tạo chủ yếu từ', ['DNA và protein histone', 'RNA và lipid', 'protein và carbohydrate', 'DNA và RNA'], 0, 'DNA liên kết với histone tạo chất nhiễm sắc.'],
    ['Nhiễm sắc thể kép gồm', ['hai nhiễm sắc thể tương đồng', 'hai chromatid chị em gắn ở tâm động', 'hai phân tử RNA', 'bốn chromatid'], 1, 'Hai chromatid chị em giống hệt nhau, dính nhau ở tâm động.'],
    ['Vị trí thoi phân bào gắn vào nhiễm sắc thể để kéo chromatid về hai cực là', ['đầu mút', 'tâm động', 'nucleosome', 'trình tự khởi đầu tái bản'], 1, 'Tâm động là điểm gắn của thoi phân bào.'],
    ['Đầu mút (telomere) của nhiễm sắc thể có vai trò', ['mã hoá protein', 'bảo vệ đầu nhiễm sắc thể', 'gắn với thoi phân bào', 'tổng hợp RNA'], 1, 'Telomere bảo vệ hai đầu NST khỏi bị phân giải, dính nhau.'],
    ['Bộ nhiễm sắc thể lưỡng bội (2n) có đặc điểm', ['chỉ có trong giao tử', 'gồm các cặp nhiễm sắc thể tương đồng trong tế bào sinh dưỡng', 'chỉ gồm nhiễm sắc thể giới tính', 'số lượng bằng một nửa bộ đơn bội'], 1, 'Tế bào sinh dưỡng chứa 2n với từng cặp tương đồng.'],
    ['Ở người, số nhiễm sắc thể trong một giao tử bình thường là', ['46', '23', '44', '92'], 1, 'Giao tử có bộ đơn bội n = 23.'],
    ['Nhiễm sắc thể co xoắn cực đại và dễ quan sát nhất ở kì nào của nguyên phân?', ['Kì đầu', 'Kì giữa', 'Kì sau', 'Kì cuối'], 1, 'Kì giữa NST co xoắn cực đại, xếp trên mặt phẳng xích đạo.'],
    ['Bộ nhiễm sắc thể đồ (karyotype) được lập nhằm', ['đếm số gene của loài', 'sắp xếp NST theo cặp để phát hiện bất thường số lượng, cấu trúc', 'xác định trình tự nucleotide', 'đo chiều dài phân tử DNA'], 1, 'Karyotype giúp chẩn đoán bất thường nhiễm sắc thể.'],
    ['Vùng nhiễm sắc xoắn chặt thường có đặc điểm', ['gene hoạt động mạnh', 'gene không được phiên mã', 'DNA bị phân giải', 'chứa nhiều ribosome'], 1, 'Xoắn chặt ngăn enzyme tiếp cận gene nên gene không hoạt động.'],
  ],
  tf: [
    ['Mỗi chromatid chứa một phân tử DNA.', true, 'NST kép gồm hai chromatid, mỗi chromatid một phân tử DNA.'],
    ['Hai nhiễm sắc thể tương đồng có nguồn gốc đều từ mẹ.', false, 'Một chiếc từ bố, một chiếc từ mẹ.'],
    ['Số lượng nhiễm sắc thể trong bộ lưỡng bội phản ánh mức độ tiến hoá cao hay thấp của loài.', false, 'Số lượng NST là đặc trưng của loài, không phản ánh mức tiến hoá.'],
    ['Nhiễm sắc thể giới tính ở người là XX ở nữ và XY ở nam.', true, 'Cặp NST giới tính quy định giới tính.'],
  ],
  terms: [
    ['chromosome', 'nhiễm sắc thể', '/ˈkrəʊməsəʊm/', 'A structure of DNA and histone proteins that carries genes.', 'Cấu trúc gồm DNA và protein histone mang các gene.', 'Humans have 46 chromosomes in body cells.'],
    ['chromatin', 'chất nhiễm sắc', '/ˈkrəʊmətɪn/', 'The complex of DNA and histone proteins in the nucleus.', 'Phức hợp DNA và protein histone trong nhân tế bào.', 'Chromatin condenses into chromosomes before division.'],
    ['nucleosome', 'nucleosome', '/ˈnjuːkliəsəʊm/', 'The basic unit of chromatin: DNA wrapped around histone proteins.', 'Đơn vị cơ bản của chất nhiễm sắc: DNA quấn quanh histone.', 'Nucleosomes look like beads on a string.'],
    ['histone', 'protein histone', '/ˈhɪstəʊn/', 'A protein around which DNA is wrapped in nucleosomes.', 'Protein mà DNA quấn quanh trong nucleosome.', 'Histones help package DNA tightly.'],
    ['chromatid', 'chromatid', '/ˈkrəʊmətɪd/', 'One of the two identical copies of a replicated chromosome.', 'Một trong hai bản sao giống hệt nhau của NST đã tái bản.', 'Sister chromatids separate in anaphase.'],
    ['centromere', 'tâm động', '/ˈsentrəmɪə/', 'The constricted region joining sister chromatids, where spindle fibres attach.', 'Vùng thắt eo nối hai chromatid chị em, nơi thoi phân bào gắn vào.', 'Spindle fibres attach at the centromere.'],
    ['telomere', 'đầu mút', '/ˈteləmɪə/', 'The protective cap at each end of a chromosome.', 'Đoạn bảo vệ ở mỗi đầu nhiễm sắc thể.', 'Telomeres protect chromosome ends.'],
    ['homologous chromosomes', 'nhiễm sắc thể tương đồng', '/həˈmɒləɡəs ˈkrəʊməsəʊmz/', 'A pair of chromosomes similar in shape, size and gene positions.', 'Cặp NST giống nhau về hình dạng, kích thước và vị trí gene.', 'Homologous chromosomes pair up in meiosis.'],
    ['diploid', 'lưỡng bội (2n)', '/ˈdɪplɔɪd/', 'Having two sets of chromosomes, as in body cells.', 'Có hai bộ nhiễm sắc thể, như trong tế bào sinh dưỡng.', 'Human body cells are diploid with 46 chromosomes.'],
    ['haploid', 'đơn bội (n)', '/ˈhæplɔɪd/', 'Having one set of chromosomes, as in gametes.', 'Có một bộ nhiễm sắc thể, như trong giao tử.', 'Gametes are haploid.'],
    ['sex chromosome', 'nhiễm sắc thể giới tính', '/seks ˈkrəʊməsəʊm/', 'A chromosome that determines the sex of an individual.', 'Nhiễm sắc thể quy định giới tính của cá thể.', 'XX and XY are the sex chromosomes in humans.'],
    ['karyotype', 'bộ nhiễm sắc thể đồ', '/ˈkæriətaɪp/', 'The arranged display of chromosomes used to detect abnormalities.', 'Hình sắp xếp các NST theo cặp để phát hiện bất thường.', 'A karyotype can reveal an extra chromosome.'],
  ],
  summaryEn: [
    'A chromosome consists of DNA wrapped around histone proteins, forming nucleosomes that coil through several levels into a chromatid.',
    'After replication, a chromosome has two identical sister chromatids joined at the centromere, with protective telomeres at the ends.',
    'Body cells are diploid (2n) with homologous pairs; gametes are haploid (n). In humans 2n = 46 and n = 23.',
    'Chromosomes store, protect and transmit genetic information, and their degree of coiling regulates gene activity.',
  ],
};
