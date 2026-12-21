import { LessonPack } from '../../bio10/types';

/** Sinh học 12 KNTT – Bài 11: Liên kết gene và hoán vị gene. */
export const bai11_12: LessonPack = {
  id: 'b12_bai11_lien_ket_hoan_vi',
  grade: 12,
  lesson: 11,
  chapter: 'b12_chuong2',
  titleVi: 'Bài 11. Liên kết gene và hoán vị gene',
  titleEn: 'Gene Linkage and Crossing Over',
  pages: 'SGK Sinh học 12 – Bài 11',
  modelId: 'b12_m11_linkage_crossing_over',
  descriptionVi: 'Các gene trên cùng một nhiễm sắc thể có xu hướng di truyền cùng nhau – liên kết gene, làm hạn chế biến dị tổ hợp. Trao đổi chéo giữa các chromatid không chị em ở kì đầu giảm phân I tạo giao tử hoán vị; tần số hoán vị gene luôn nhỏ hơn 50% và là cơ sở lập bản đồ di truyền. Mô hình 3D minh hoạ cặp NST tương đồng, điểm trao đổi chéo và các loại giao tử.',
  minutes: 45,
  objectives: [
    'Trình bày được hiện tượng liên kết gene qua thí nghiệm của Morgan trên ruồi giấm và giải thích bằng vị trí gene trên cùng một NST.',
    'Mô tả được cơ chế hoán vị gene do trao đổi chéo giữa các chromatid không chị em ở kì đầu giảm phân I.',
    'Tính được tần số hoán vị gene từ kết quả lai phân tích và giải thích vì sao tần số này không vượt quá 50%.',
    'Nêu được ý nghĩa của liên kết gene, hoán vị gene và bản đồ di truyền trong chọn giống, nghiên cứu di truyền.',
  ],
  keyConcepts: ['Liên kết gene', 'Nhóm gene liên kết', 'Trao đổi chéo', 'Giao tử hoán vị', 'Tần số hoán vị gene', 'Bản đồ di truyền'],
  sections: [
    {
      heading: 'I. Liên kết gene',
      paragraphs: [
        'Morgan lai ruồi giấm cái thuần chủng thân xám, cánh dài với đực thân đen, cánh cụt, được F1 toàn thân xám, cánh dài. Lai phân tích ruồi cái F1 với đực thân đen, cánh cụt, đời con chỉ có hai loại kiểu hình thân xám, cánh dài và thân đen, cánh cụt với tỉ lệ 1 : 1, không xuất hiện kiểu hình mới như phân li độc lập dự đoán. Điều này chứng tỏ hai gene quy định màu thân và độ dài cánh nằm trên cùng một nhiễm sắc thể và di truyền cùng nhau.',
        'Liên kết gene là hiện tượng các gene trên cùng một NST di truyền cùng nhau trong quá trình tạo giao tử. Số nhóm gene liên kết bằng số NST trong bộ đơn bội (n). Liên kết gene làm hạn chế biến dị tổ hợp, giúp duy trì sự ổn định của các tổ hợp gene có lợi đã thích nghi.',
      ],
    },
    {
      heading: 'II. Hoán vị gene – trao đổi chéo',
      paragraphs: [
        'Khi lai phân tích ruồi cái F1 ở thí nghiệm khác, Morgan thu được bốn loại kiểu hình: hai loại giống bố mẹ chiếm tỉ lệ lớn, hai loại mới (thân xám, cánh cụt và thân đen, cánh dài) chiếm tỉ lệ nhỏ. Các kiểu hình mới xuất hiện do hoán vị gene.',
        'Ở kì đầu của giảm phân I, các NST tương đồng tiếp hợp; tại điểm bắt chéo (chiasma), các chromatid không chị em trao đổi đoạn tương ứng cho nhau, làm các allele đổi vị trí và tạo tổ hợp gene mới trên NST. Kết quả cơ thể dị hợp hai cặp gene liên kết tạo bốn loại giao tử: hai loại giao tử liên kết (giống bố mẹ) chiếm đa số và hai loại giao tử hoán vị chiếm thiểu số.',
      ],
      highlightBox: 'Hoán vị gene chỉ xảy ra khi có trao đổi chéo giữa các chromatid không chị em; giao tử hoán vị luôn ít hơn giao tử liên kết.',
    },
    {
      heading: 'III. Tần số hoán vị gene và bản đồ di truyền',
      paragraphs: [
        'Tần số hoán vị gene (f) bằng tỉ lệ phần trăm số giao tử hoán vị trên tổng số giao tử, tính qua lai phân tích: f = (số cá thể có kiểu hình hoán vị / tổng số cá thể đời con) × 100%. Tần số hoán vị luôn nhỏ hơn hoặc bằng 50% vì trao đổi chéo chỉ xảy ra ở một số tế bào và chỉ giữa hai trong bốn chromatid.',
        'Hai gene càng xa nhau trên NST càng dễ trao đổi chéo, tần số hoán vị càng lớn. Dựa vào tần số hoán vị, người ta lập bản đồ di truyền: khoảng cách giữa hai gene được đo bằng centimorgan (cM), 1 cM tương ứng tần số hoán vị 1%. Bản đồ di truyền giúp dự đoán khả năng tổ hợp gene ở đời con, phục vụ chọn giống và nghiên cứu gene gây bệnh ở người.',
      ],
    },
    {
      heading: 'IV. Ý nghĩa',
      paragraphs: [
        'Liên kết gene bảo toàn các tổ hợp gene thích nghi; hoán vị gene tạo biến dị tổ hợp, cung cấp nguyên liệu cho chọn giống và tiến hoá, đồng thời giúp phá vỡ liên kết bất lợi để tập hợp các gene có lợi vào cùng một NST trong chọn giống.',
      ],
    },
  ],
  core: [
    'Gene trên cùng một NST có xu hướng di truyền cùng nhau (liên kết gene); số nhóm liên kết bằng n.',
    'Trao đổi chéo ở kì đầu giảm phân I giữa chromatid không chị em tạo giao tử hoán vị chiếm tỉ lệ nhỏ.',
    'Tần số hoán vị f = % giao tử hoán vị, luôn ≤ 50%; gene càng xa nhau f càng lớn.',
    'Bản đồ di truyền dùng đơn vị centimorgan (1 cM = 1% hoán vị) để xác định vị trí tương đối của gene trên NST.',
  ],
  mcq: [
    ['Liên kết gene là hiện tượng', ['các gene trên các NST khác nhau phân li độc lập', 'các gene trên cùng một NST di truyền cùng nhau', 'hai allele của một gene tách nhau khi tạo giao tử', 'gene chuyển từ NST này sang NST khác'], 1, 'Gene cùng NST tạo thành nhóm gene liên kết.'],
    ['Số nhóm gene liên kết của một loài bằng', ['số NST lưỡng bội 2n', 'số NST đơn bội n', 'tổng số gene của loài', 'số cặp tính trạng tương phản'], 1, 'Mỗi NST mang một nhóm gene liên kết.'],
    ['Trong thí nghiệm Morgan, lai phân tích ruồi cái F1 thân xám, cánh dài cho đời con 1 xám dài : 1 đen cụt chứng tỏ', ['hai gene phân li độc lập', 'hai gene liên kết hoàn toàn trên cùng một NST', 'tính trạng do gene trên NST Y', 'xảy ra đột biến gene'], 1, 'Chỉ hai loại giao tử liên kết được tạo ra.'],
    ['Hoán vị gene xảy ra do', ['trao đổi đoạn giữa các chromatid chị em', 'trao đổi chéo giữa các chromatid không chị em ở kì đầu giảm phân I', 'NST không phân li ở kì sau', 'DNA nhân đôi hai lần'], 1, 'Trao đổi đoạn tương ứng giữa NST tương đồng tạo tổ hợp allele mới.'],
    ['Cơ thể dị hợp hai cặp gene liên kết có hoán vị sẽ tạo', ['2 loại giao tử bằng nhau', '4 loại giao tử: giao tử liên kết nhiều hơn giao tử hoán vị', '4 loại giao tử bằng nhau', 'chỉ giao tử hoán vị'], 1, 'Trao đổi chéo chỉ xảy ra ở một phần tế bào sinh giao tử.'],
    ['Lai phân tích cho 1000 cá thể, trong đó 180 cá thể có kiểu hình hoán vị. Tần số hoán vị gene là', ['9%', '18%', '36%', '50%'], 1, 'f = 180/1000 × 100% = 18%.'],
    ['Tần số hoán vị gene không vượt quá 50% vì', ['gene luôn nằm rất gần nhau', 'trao đổi chéo chỉ xảy ra ở một số tế bào và giữa hai trong bốn chromatid', 'giao tử hoán vị luôn chết', 'NST không tiếp hợp'], 1, 'Tối đa một nửa số giao tử là giao tử hoán vị.'],
    ['Hai gene có tần số hoán vị 12% thì khoảng cách trên bản đồ di truyền là', ['1,2 cM', '12 cM', '24 cM', '120 cM'], 1, '1 cM tương ứng 1% tần số hoán vị.'],
    ['Gene càng xa nhau trên cùng một NST thì', ['càng ít hoán vị', 'tần số hoán vị càng lớn', 'liên kết càng chặt', 'không bao giờ hoán vị'], 1, 'Khoảng cách lớn làm tăng khả năng trao đổi chéo giữa hai gene.'],
    ['Ý nghĩa của hoán vị gene là', ['làm giảm biến dị', 'tạo biến dị tổ hợp cho chọn giống và tiến hoá', 'làm thay đổi số lượng NST', 'ngăn cản thụ tinh'], 1, 'Tổ hợp allele mới tạo kiểu hình mới.'],
  ],
  tf: [
    ['Liên kết gene làm tăng biến dị tổ hợp so với phân li độc lập.', false, 'Liên kết hạn chế biến dị tổ hợp; hoán vị mới tạo tổ hợp mới.'],
    ['Giao tử hoán vị luôn chiếm tỉ lệ nhỏ hơn giao tử liên kết.', true, 'Vì trao đổi chéo chỉ xảy ra ở một phần tế bào và hai trong bốn chromatid.'],
    ['Tần số hoán vị 50% cho thấy hai gene có thể nằm trên hai NST khác nhau.', true, 'Phân li độc lập cũng cho 50% giao tử tổ hợp mới.'],
    ['Trao đổi chéo giữa hai chromatid chị em tạo ra tổ hợp gene mới.', false, 'Chromatid chị em giống hệt nhau; phải trao đổi giữa chromatid không chị em.'],
  ],
  terms: [
    ['gene linkage', 'liên kết gene', '/dʒiːn ˈlɪŋkɪdʒ/', 'Genes on the same chromosome tending to be inherited together.', 'Các gene trên cùng NST di truyền cùng nhau.', 'Gene linkage limits new combinations of traits.'],
    ['linked genes', 'gene liên kết', '/lɪŋkt dʒiːnz/', 'Genes located on the same chromosome.', 'Các gene nằm trên cùng một nhiễm sắc thể.', 'Body colour and wing length are linked genes in fruit flies.'],
    ['crossing over', 'trao đổi chéo', '/ˈkrɒsɪŋ ˈəʊvə/', 'Exchange of segments between non-sister chromatids.', 'Trao đổi đoạn giữa các chromatid không chị em.', 'Crossing over occurs in prophase I.'],
    ['chiasma', 'điểm bắt chéo', '/kaɪˈæzmə/', 'The point where non-sister chromatids cross and exchange segments.', 'Điểm các chromatid không chị em bắt chéo và trao đổi đoạn.', 'A chiasma marks a crossover point.'],
    ['recombinant gamete', 'giao tử hoán vị', '/riːˈkɒmbɪnənt ˈɡæmiːt/', 'A gamete with a new combination of alleles after crossing over.', 'Giao tử mang tổ hợp allele mới sau trao đổi chéo.', 'Recombinant gametes are in the minority.'],
    ['parental gamete', 'giao tử liên kết (giống bố mẹ)', '/pəˈrentl ˈɡæmiːt/', 'A gamete keeping the parental combination of alleles.', 'Giao tử giữ tổ hợp allele như ở bố mẹ.', 'Parental gametes are the most frequent.'],
    ['recombination frequency', 'tần số hoán vị gene', '/riːˌkɒmbɪˈneɪʃn ˈfriːkwənsi/', 'The percentage of recombinant gametes produced.', 'Tỉ lệ phần trăm giao tử hoán vị được tạo ra.', 'Recombination frequency never exceeds 50%.'],
    ['genetic map', 'bản đồ di truyền', '/dʒəˈnetɪk mæp/', 'A map of gene positions based on recombination frequencies.', 'Bản đồ vị trí gene dựa trên tần số hoán vị.', 'A genetic map shows relative gene positions.'],
    ['centimorgan', 'centimorgan (cM)', '/ˈsentɪˌmɔːɡən/', 'A unit of genetic distance equal to 1% recombination.', 'Đơn vị khoảng cách di truyền bằng 1% hoán vị.', 'The two genes are 12 centimorgans apart.'],
    ['homologous chromosomes', 'nhiễm sắc thể tương đồng', '/həˈmɒləɡəs ˈkrəʊməsəʊmz/', 'A pair of chromosomes with the same genes in the same order.', 'Cặp NST mang các gene giống nhau theo cùng trật tự.', 'Homologous chromosomes pair up in meiosis I.'],
    ['fruit fly', 'ruồi giấm', '/fruːt flaɪ/', 'Drosophila, the model organism used by Morgan.', 'Ruồi giấm Drosophila, đối tượng nghiên cứu của Morgan.', 'Morgan studied linkage in the fruit fly.'],
    ['prophase I', 'kì đầu giảm phân I', '/ˈprəʊfeɪz wʌn/', 'The first stage of meiosis I when crossing over occurs.', 'Giai đoạn đầu giảm phân I, nơi xảy ra trao đổi chéo.', 'Crossing over happens during prophase I.'],
  ],
  summaryEn: [
    'Genes on the same chromosome tend to be inherited together, as Morgan showed in fruit flies.',
    'Crossing over between non-sister chromatids in prophase I produces recombinant gametes in the minority.',
    'Recombination frequency is the percentage of recombinant gametes and never exceeds 50%.',
    'Genes farther apart recombine more often; genetic maps use centimorgans, where 1 cM equals 1% recombination.',
    'Linkage preserves favourable gene combinations, while crossing over creates new combinations for breeding and evolution.',
  ],
};
