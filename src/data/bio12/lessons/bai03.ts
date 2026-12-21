import { LessonPack } from '../../bio10/types';

/** Sinh học 12 KNTT – Bài 3 (pilot khối 12, mô hình operon lac). */
export const bai03_12: LessonPack = {
  id: 'b12_bai03_dieu_hoa_bieu_hien_gene',
  grade: 12,
  lesson: 3,
  chapter: 'b12_chuong1',
  titleVi: 'Bài 3. Điều hoà biểu hiện gene',
  titleEn: 'Regulation of Gene Expression',
  pages: 'SGK Sinh học 12 – Bài 3',
  modelId: 'b12_m03_operon_lac',
  descriptionVi: 'Khái niệm điều hoà biểu hiện gene, cấu trúc và cơ chế hoạt động của operon lac ở vi khuẩn E. coli khi có và không có lactose, cùng nguyên tắc điều hoà ở sinh vật nhân thực. Mô hình 3D operon lac đóng – mở theo lactose.',
  minutes: 40,
  objectives: [
    'Phát biểu được khái niệm điều hoà biểu hiện gene và ý nghĩa của nó đối với tế bào.',
    'Mô tả được cấu trúc operon lac: promoter, operator và các gene cấu trúc lacZ, lacY, lacA.',
    'Giải thích được cơ chế operon lac khi môi trường không có lactose và khi có lactose.',
    'Nêu được các mức điều hoà biểu hiện gene ở sinh vật nhân thực.',
  ],
  keyConcepts: ['Operon lac', 'Promoter – operator', 'Protein ức chế', 'Chất cảm ứng lactose', 'Gene cấu trúc lacZ/Y/A', 'Điều hoà nhân thực'],
  sections: [
    {
      heading: 'I. Khái niệm điều hoà biểu hiện gene',
      paragraphs: [
        'Điều hoà biểu hiện gene là cơ chế tế bào kiểm soát thời điểm, mức độ và vị trí gene được phiên mã, dịch mã tạo sản phẩm. Nhờ đó tế bào chỉ tổng hợp protein khi cần, tiết kiệm năng lượng và thích nghi với thay đổi của môi trường.',
        'Ở vi khuẩn, nhiều gene cấu trúc có chức năng liên quan thường nằm cạnh nhau và được điều hoà chung thành một đơn vị gọi là operon, cùng phiên mã tạo một phân tử mRNA.',
      ],
    },
    {
      heading: 'II. Cấu trúc operon lac ở E. coli',
      bulletPoints: [
        'Promoter (P): nơi RNA polymerase bám vào để khởi đầu phiên mã các gene cấu trúc.',
        'Operator (O): vị trí protein ức chế bám vào; khi bị chiếm, RNA polymerase không phiên mã được các gene cấu trúc.',
        'Ba gene cấu trúc lacZ, lacY, lacA mã hoá các enzyme phân giải và vận chuyển lactose (lacZ mã hoá β-galactosidase phân giải lactose thành glucose và galactose).',
        'Gene điều hoà (lacI) nằm ngoài operon, mã hoá protein ức chế; gene này được phiên mã thường xuyên ở mức thấp.',
      ],
    },
    {
      heading: 'III. Cơ chế hoạt động của operon lac',
      paragraphs: [
        'Khi môi trường không có lactose: protein ức chế ở dạng hoạt động bám vào operator, ngăn RNA polymerase phiên mã các gene cấu trúc. Vi khuẩn không tạo enzyme phân giải lactose vì không cần dùng tới, tránh lãng phí.',
        'Khi môi trường có lactose: một phần lactose chuyển thành allolactose – chất cảm ứng gắn vào protein ức chế làm protein này biến đổi cấu hình, không bám được vào operator. RNA polymerase trượt qua operator, phiên mã lacZ, lacY, lacA; các enzyme tạo thành giúp vi khuẩn hấp thụ và phân giải lactose để lấy năng lượng. Khi lactose hết, protein ức chế lại bám operator và operon đóng.',
      ],
      highlightBox: 'Operon lac là operon cảm ứng: chỉ hoạt động khi có chất cảm ứng lactose. Protein ức chế đóng vai trò “khoá”, lactose là “chìa” mở khoá.',
    },
    {
      heading: 'IV. Điều hoà biểu hiện gene ở sinh vật nhân thực',
      paragraphs: [
        'Ở sinh vật nhân thực, điều hoà biểu hiện gene phức tạp hơn và diễn ra ở nhiều mức: biến đổi cấu trúc nhiễm sắc thể (đóng/mở vùng DNA), điều hoà phiên mã nhờ các yếu tố phiên mã, biến đổi mRNA sau phiên mã (cắt intron, nối exon), điều hoà dịch mã và biến đổi protein sau dịch mã.',
        'Nhờ điều hoà nhiều mức, các tế bào khác nhau trong cùng cơ thể biểu hiện các tổ hợp gene khác nhau, tạo nên sự phân hoá tế bào và các mô, cơ quan chuyên hoá.',
      ],
    },
  ],
  core: [
    'Điều hoà biểu hiện gene giúp tế bào chỉ tạo protein khi cần, tiết kiệm năng lượng và thích nghi môi trường.',
    'Operon lac gồm promoter, operator và ba gene cấu trúc lacZ, lacY, lacA; gene điều hoà lacI mã hoá protein ức chế.',
    'Không có lactose: protein ức chế bám operator, operon đóng, không phiên mã gene cấu trúc.',
    'Có lactose: allolactose gắn protein ức chế làm nó rời operator, RNA polymerase phiên mã tạo enzyme phân giải lactose.',
    'Ở nhân thực, điều hoà diễn ra ở nhiều mức từ nhiễm sắc thể, phiên mã đến sau dịch mã, tạo phân hoá tế bào.',
  ],
  mcq: [
    ['Điều hoà biểu hiện gene là cơ chế tế bào kiểm soát', ['số lượng nhiễm sắc thể', 'thời điểm và mức độ gene được phiên mã, dịch mã', 'kích thước tế bào', 'tốc độ phân bào'], 1, 'Tế bào chỉ biểu hiện gene khi cần sản phẩm của gene đó.'],
    ['Operon là', ['một nhiễm sắc thể', 'cụm gene cấu trúc được điều hoà chung, cùng phiên mã tạo một mRNA', 'một loại enzyme', 'một phân tử tRNA'], 1, 'Các gene trong operon cùng chịu một cơ chế điều hoà chung.'],
    ['Trong operon lac, vị trí protein ức chế bám vào là', ['promoter', 'operator', 'gene lacZ', 'gene điều hoà'], 1, 'Protein ức chế bám operator để chặn phiên mã gene cấu trúc.'],
    ['RNA polymerase bám vào vị trí nào để khởi đầu phiên mã operon lac?', ['operator', 'promoter', 'lacA', 'lacI'], 1, 'Promoter là nơi RNA polymerase bám và khởi đầu phiên mã.'],
    ['Gene điều hoà lacI mã hoá', ['β-galactosidase', 'protein ức chế', 'RNA polymerase', 'lactose'], 1, 'lacI tạo protein ức chế điều hoà operon lac.'],
    ['Khi môi trường không có lactose, operon lac', ['hoạt động mạnh', 'bị đóng vì protein ức chế bám operator', 'tạo nhiều β-galactosidase', 'bị đột biến'], 1, 'Không có chất cảm ứng, protein ức chế giữ operon ở trạng thái đóng.'],
    ['Chất cảm ứng làm mở operon lac là', ['glucose', 'allolactose (dạng chuyển hoá của lactose)', 'protein ức chế', 'RNA polymerase'], 1, 'Allolactose gắn protein ức chế, làm nó rời operator.'],
    ['Enzyme do gene lacZ mã hoá có vai trò', ['tổng hợp lactose', 'phân giải lactose thành glucose và galactose', 'vận chuyển DNA', 'tạo protein ức chế'], 1, 'lacZ mã hoá β-galactosidase phân giải lactose.'],
    ['Khi lactose trong môi trường hết, điều gì xảy ra với operon lac?', ['tiếp tục hoạt động mãi', 'protein ức chế bám lại operator, operon đóng', 'gene cấu trúc bị mất', 'vi khuẩn chết ngay'], 1, 'Hết chất cảm ứng, protein ức chế hoạt động trở lại và đóng operon.'],
    ['Ở sinh vật nhân thực, điều hoà biểu hiện gene diễn ra ở', ['chỉ mức phiên mã', 'nhiều mức: nhiễm sắc thể, phiên mã, sau phiên mã, dịch mã, sau dịch mã', 'chỉ mức dịch mã', 'không có điều hoà'], 1, 'Nhân thực điều hoà ở nhiều mức, tạo phân hoá tế bào.'],
  ],
  tf: [
    ['Operon lac hoạt động mạnh khi môi trường không có lactose.', false, 'Không có lactose, protein ức chế đóng operon.'],
    ['Protein ức chế bám vào operator ngăn RNA polymerase phiên mã gene cấu trúc.', true, 'Đó là cơ chế đóng operon khi thiếu lactose.'],
    ['Ba gene lacZ, lacY, lacA được phiên mã tạo một phân tử mRNA chung.', true, 'Các gene cấu trúc trong operon cùng phiên mã thành một mRNA.'],
    ['Điều hoà biểu hiện gene giúp tế bào tiết kiệm năng lượng.', true, 'Chỉ tổng hợp protein khi cần dùng.'],
  ],
  terms: [
    ['gene expression', 'biểu hiện gene', '/dʒiːn ɪkˈspreʃn/', 'The process by which information in a gene is used to make a functional product.', 'Quá trình thông tin trong gene được dùng tạo sản phẩm có chức năng.', 'Gene expression is tightly regulated.'],
    ['regulation of gene expression', 'điều hoà biểu hiện gene', '/ˌreɡjuˈleɪʃn ɒv dʒiːn ɪkˈspreʃn/', 'Control of when and how much a gene is transcribed and translated.', 'Kiểm soát thời điểm và mức độ gene được phiên mã, dịch mã.', 'Regulation of gene expression saves energy.'],
    ['operon', 'operon', '/ˈɒpərɒn/', 'A cluster of structural genes regulated together and transcribed into one mRNA in prokaryotes.', 'Cụm gene cấu trúc được điều hoà chung, cùng phiên mã một mRNA ở nhân sơ.', 'The lac operon controls lactose metabolism.'],
    ['promoter', 'promoter (vùng khởi động)', '/prəˈməʊtə/', 'The DNA site where RNA polymerase binds to start transcription.', 'Vị trí DNA nơi RNA polymerase bám để khởi đầu phiên mã.', 'RNA polymerase binds to the promoter.'],
    ['operator', 'operator (vùng vận hành)', '/ˈɒpəreɪtə/', 'The DNA site where a repressor binds to block transcription of structural genes.', 'Vị trí DNA nơi protein ức chế bám để chặn phiên mã gene cấu trúc.', 'The repressor binds to the operator.'],
    ['repressor', 'protein ức chế', '/rɪˈpresə/', 'A protein that binds the operator and prevents transcription.', 'Protein bám operator và ngăn phiên mã.', 'Without lactose, the repressor blocks the operon.'],
    ['inducer', 'chất cảm ứng', '/ɪnˈdjuːsə/', 'A molecule that inactivates the repressor and switches an operon on.', 'Phân tử làm bất hoạt protein ức chế, mở operon.', 'Allolactose is the inducer of the lac operon.'],
    ['structural gene', 'gene cấu trúc', '/ˈstrʌktʃərəl dʒiːn/', 'A gene coding for a protein or RNA product of the cell.', 'Gene mã hoá protein hoặc RNA sản phẩm của tế bào.', 'lacZ is a structural gene.'],
    ['regulatory gene', 'gene điều hoà', '/ˈreɡjələtəri dʒiːn/', 'A gene whose product controls the expression of other genes.', 'Gene mà sản phẩm của nó kiểm soát biểu hiện của gene khác.', 'The regulatory gene lacI codes for the repressor.'],
    ['lactose', 'lactose (đường sữa)', '/ˈlæktəʊs/', 'A disaccharide of glucose and galactose found in milk.', 'Đường đôi gồm glucose và galactose, có trong sữa.', 'E. coli uses lactose when glucose is absent.'],
    ['beta-galactosidase', 'β-galactosidase', '/ˈbiːtə ɡəˈlæktəʊsɪdeɪz/', 'The enzyme coded by lacZ that splits lactose into glucose and galactose.', 'Enzyme do lacZ mã hoá, phân giải lactose thành glucose và galactose.', 'Beta-galactosidase breaks down lactose.'],
    ['transcription factor', 'yếu tố phiên mã', '/trænˈskrɪpʃn ˈfæktə/', 'A protein that controls transcription by binding DNA or other proteins.', 'Protein kiểm soát phiên mã bằng cách bám DNA hoặc protein khác.', 'Transcription factors regulate eukaryotic genes.'],
  ],
  summaryEn: [
    'Regulation of gene expression controls when and how much a gene is transcribed and translated, saving energy and helping cells adapt.',
    'The lac operon of E. coli contains a promoter, an operator and structural genes lacZ, lacY and lacA; the regulatory gene lacI codes for a repressor.',
    'Without lactose, the repressor binds the operator and the operon is switched off.',
    'With lactose, allolactose inactivates the repressor, RNA polymerase transcribes the structural genes, and enzymes break down lactose.',
    'In eukaryotes, gene expression is regulated at many levels, from chromatin and transcription to translation and beyond, producing cell differentiation.',
  ],
};
