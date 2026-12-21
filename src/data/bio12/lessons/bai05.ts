import { LessonPack } from '../../bio10/types';

/** Sinh học 12 KNTT – Bài 5: Công nghệ di truyền. */
export const bai05_12: LessonPack = {
  id: 'b12_bai05_cong_nghe_di_truyen',
  grade: 12,
  lesson: 5,
  chapter: 'b12_chuong1',
  titleVi: 'Bài 5. Công nghệ di truyền',
  titleEn: 'Genetic Technology',
  pages: 'SGK Sinh học 12 – Bài 5',
  modelId: 'b12_m05_genetic_technology',
  descriptionVi: 'Công nghệ DNA tái tổ hợp: cắt gene bằng enzyme cắt giới hạn, gắn vào plasmid làm thể truyền, đưa vào tế bào vi khuẩn để nhân dòng và biểu hiện tạo sản phẩm như insulin; kĩ thuật PCR và ứng dụng, vấn đề an toàn sinh học. Mô hình 3D theo các bước tạo DNA tái tổ hợp.',
  minutes: 45,
  objectives: [
    'Nêu được khái niệm công nghệ di truyền và công nghệ DNA tái tổ hợp.',
    'Trình bày được các bước tạo DNA tái tổ hợp: tách gene đích, cắt bằng enzyme cắt giới hạn, gắn vào thể truyền bằng ligase, đưa vào tế bào nhận.',
    'Giải thích được nguyên lí kĩ thuật PCR khuếch đại đoạn DNA đích.',
    'Nêu được ứng dụng của công nghệ di truyền trong y học, nông nghiệp và các vấn đề an toàn sinh học, đạo đức cần lưu ý.',
  ],
  keyConcepts: ['DNA tái tổ hợp', 'Enzyme cắt giới hạn', 'Plasmid – thể truyền', 'PCR', 'Sinh vật biến đổi gene', 'An toàn sinh học'],
  sections: [
    {
      heading: 'I. Công nghệ DNA tái tổ hợp',
      paragraphs: [
        'Công nghệ di truyền là tập hợp các kĩ thuật tác động lên vật chất di truyền ở mức phân tử nhằm tạo ra sinh vật hoặc sản phẩm có đặc tính mong muốn. Trọng tâm của nó là công nghệ DNA tái tổ hợp: ghép đoạn DNA của loài này (gene đích) vào phân tử DNA của loài khác (thể truyền) tạo phân tử DNA tái tổ hợp, rồi đưa vào tế bào nhận để gene đích được nhân lên và biểu hiện.',
        'Thể truyền thường dùng là plasmid của vi khuẩn: phân tử DNA vòng, nhỏ, tự nhân đôi độc lập với nhiễm sắc thể của tế bào chủ và thường mang gene kháng kháng sinh dùng làm dấu hiệu chọn lọc tế bào đã nhận plasmid.',
      ],
      bulletPoints: [
        'Bước 1 – Tách gene đích và thể truyền: gene đích được tách từ tế bào cho hoặc tổng hợp nhân tạo; plasmid được tách từ vi khuẩn.',
        'Bước 2 – Cắt: enzyme cắt giới hạn (restriction enzyme) cắt DNA tại trình tự nucleotide đặc hiệu, tạo đầu dính bổ sung ở cả gene đích và plasmid khi dùng cùng một enzyme.',
        'Bước 3 – Gắn: trộn gene đích với plasmid đã mở vòng, enzyme ligase nối chúng thành phân tử DNA tái tổ hợp hoàn chỉnh.',
        'Bước 4 – Đưa vào tế bào nhận và chọn lọc: DNA tái tổ hợp được đưa vào tế bào vi khuẩn (biến nạp); nuôi cấy trên môi trường chọn lọc để nhận diện tế bào mang plasmid tái tổ hợp, các tế bào này nhân lên tạo dòng tế bào mang nhiều bản sao gene đích.',
      ],
      highlightBox: 'Cùng một enzyme cắt giới hạn tạo đầu dính bổ sung ở gene đích và plasmid, giúp hai đoạn DNA khớp nối chính xác trước khi ligase hàn gắn.',
    },
    {
      heading: 'II. Kĩ thuật PCR – khuếch đại DNA',
      paragraphs: [
        'PCR (polymerase chain reaction – phản ứng chuỗi polymerase) là kĩ thuật nhân bản nhanh một đoạn DNA đích trong ống nghiệm mà không cần tế bào sống. Mỗi chu kì gồm ba bước: biến tính (nung nóng tách hai mạch DNA), gắn mồi (hạ nhiệt để mồi đặc hiệu bắt cặp với mạch khuôn) và kéo dài (DNA polymerase chịu nhiệt tổng hợp mạch mới). Sau nhiều chu kì, số bản sao đoạn DNA đích tăng theo cấp số nhân, đủ để phân tích, chẩn đoán bệnh, xét nghiệm quan hệ huyết thống hay điều tra pháp y.',
      ],
    },
    {
      heading: 'III. Ứng dụng của công nghệ di truyền',
      paragraphs: [
        'Trong y học, vi khuẩn mang gene insulin của người được nuôi cấy để sản xuất insulin điều trị bệnh đái tháo đường với số lượng lớn, tinh khiết; nhiều vaccine, hormone và kháng thể cũng được sản xuất theo cách này. Kĩ thuật di truyền còn giúp chẩn đoán sớm bệnh di truyền và bệnh truyền nhiễm, mở ra hướng liệu pháp gene.',
        'Trong nông nghiệp, cây trồng biến đổi gene mang đặc tính kháng sâu bệnh, kháng thuốc diệt cỏ, chịu hạn, mặn hoặc tăng giá trị dinh dưỡng đã được tạo ra. Trong công nghiệp và môi trường, vi sinh vật biến đổi gene được dùng để sản xuất enzyme, xử lí ô nhiễm.',
      ],
    },
    {
      heading: 'IV. An toàn sinh học và đạo đức',
      paragraphs: [
        'Sinh vật biến đổi gene cần được đánh giá an toàn trước khi đưa ra môi trường và sử dụng làm thực phẩm, tránh nguy cơ gene lạ lan sang loài hoang dại, ảnh hưởng hệ sinh thái và sức khoẻ con người. Việc chỉnh sửa gene ở người, đặc biệt trên phôi, đặt ra vấn đề đạo đức lớn và phải tuân thủ pháp luật, quy định quốc tế. Sử dụng công nghệ di truyền cần đi đôi với quản lí chặt chẽ và trách nhiệm xã hội.',
      ],
    },
  ],
  core: [
    'Công nghệ DNA tái tổ hợp: cắt gene đích và thể truyền (plasmid) bằng cùng enzyme cắt giới hạn, gắn bằng ligase, đưa vào tế bào nhận để nhân dòng và biểu hiện.',
    'Plasmid là DNA vòng nhỏ của vi khuẩn, tự nhân đôi, thường mang gene kháng kháng sinh làm dấu hiệu chọn lọc.',
    'PCR khuếch đại đoạn DNA đích qua các chu kì biến tính – gắn mồi – kéo dài nhờ DNA polymerase chịu nhiệt.',
    'Ứng dụng lớn trong y học (insulin, vaccine, chẩn đoán), nông nghiệp (cây biến đổi gene); cần đảm bảo an toàn sinh học và đạo đức.',
  ],
  mcq: [
    ['DNA tái tổ hợp là phân tử DNA được tạo thành bằng cách', ['nhân đôi DNA trong tế bào', 'ghép đoạn DNA của loài này vào DNA của loài khác', 'cắt DNA thành nhiều đoạn nhỏ', 'tổng hợp DNA từ nucleotide tự do'], 1, 'DNA tái tổ hợp gồm gene đích gắn vào thể truyền.'],
    ['Thể truyền thường dùng trong công nghệ DNA tái tổ hợp là', ['nhiễm sắc thể của người', 'plasmid của vi khuẩn', 'ribosome', 'ti thể'], 1, 'Plasmid nhỏ, dạng vòng, tự nhân đôi trong tế bào vi khuẩn.'],
    ['Enzyme cắt DNA tại trình tự nucleotide đặc hiệu gọi là', ['ligase', 'enzyme cắt giới hạn', 'DNA polymerase', 'helicase'], 1, 'Enzyme cắt giới hạn nhận biết và cắt tại vị trí đặc hiệu, tạo đầu dính.'],
    ['Enzyme hàn gắn gene đích vào plasmid tạo DNA tái tổ hợp là', ['ligase', 'primase', 'amylase', 'restriction enzyme'], 0, 'Ligase nối các đầu DNA lại với nhau.'],
    ['Vì sao gene đích và plasmid thường được cắt bằng cùng một enzyme cắt giới hạn?', ['Để tạo đầu dính bổ sung khớp nhau', 'Để phá huỷ hoàn toàn plasmid', 'Để gene đích nhân đôi nhanh hơn', 'Để tế bào nhận dễ chết hơn'], 0, 'Đầu dính bổ sung giúp gene đích gắn đúng vào plasmid.'],
    ['Gene kháng kháng sinh trên plasmid có vai trò', ['giết tế bào vi khuẩn', 'làm dấu hiệu chọn lọc tế bào đã nhận plasmid', 'mã hoá insulin', 'cắt DNA tại vị trí đặc hiệu'], 1, 'Chỉ tế bào mang plasmid mới sống được trên môi trường có kháng sinh.'],
    ['Kĩ thuật PCR dùng để', ['cắt gene thành nhiều đoạn', 'khuếch đại nhanh một đoạn DNA đích trong ống nghiệm', 'đưa gene vào tế bào người', 'tổng hợp protein từ mRNA'], 1, 'PCR nhân bản đoạn DNA đích qua nhiều chu kì nhiệt.'],
    ['Ba bước của một chu kì PCR theo đúng thứ tự là', ['gắn mồi – biến tính – kéo dài', 'biến tính – gắn mồi – kéo dài', 'kéo dài – biến tính – gắn mồi', 'biến tính – kéo dài – gắn mồi'], 1, 'Nung nóng tách mạch, hạ nhiệt gắn mồi, polymerase kéo dài mạch mới.'],
    ['Insulin điều trị đái tháo đường hiện nay được sản xuất chủ yếu bằng cách', ['chiết từ tụy động vật', 'nuôi vi khuẩn mang gene insulin của người', 'tổng hợp hoá học hoàn toàn', 'nuôi cấy tế bào da người'], 1, 'Vi khuẩn biến đổi gene biểu hiện gene insulin của người.'],
    ['Vấn đề nào cần được đánh giá trước khi đưa sinh vật biến đổi gene ra môi trường?', ['Màu sắc của sinh vật', 'An toàn sinh học đối với hệ sinh thái và sức khoẻ con người', 'Kích thước của plasmid', 'Tốc độ nhân đôi của vi khuẩn'], 1, 'Cần tránh gene lạ lan sang loài hoang dại và rủi ro sức khoẻ.'],
  ],
  tf: [
    ['Plasmid có thể tự nhân đôi độc lập với nhiễm sắc thể của tế bào vi khuẩn.', true, 'Nhờ đó gene đích được nhân lên nhiều bản sao.'],
    ['PCR cần tế bào sống để khuếch đại DNA.', false, 'PCR diễn ra trong ống nghiệm với DNA polymerase chịu nhiệt.'],
    ['Enzyme cắt giới hạn cắt DNA tại bất kì vị trí nào một cách ngẫu nhiên.', false, 'Nó chỉ cắt tại trình tự nucleotide đặc hiệu.'],
    ['Cây trồng biến đổi gene không cần đánh giá an toàn trước khi sử dụng làm thực phẩm.', false, 'Phải đánh giá an toàn sinh học và sức khoẻ trước khi sử dụng.'],
  ],
  terms: [
    ['genetic technology', 'công nghệ di truyền', '/dʒəˈnetɪk tekˈnɒlədʒi/', 'Techniques that manipulate genetic material to obtain desired traits or products.', 'Các kĩ thuật tác động lên vật chất di truyền để tạo đặc tính hoặc sản phẩm mong muốn.', 'Genetic technology is used to make insulin.'],
    ['recombinant DNA', 'DNA tái tổ hợp', '/riːˈkɒmbɪnənt ˌdiː en ˈeɪ/', 'DNA formed by joining a target gene into a vector from another species.', 'DNA tạo thành khi ghép gene đích vào thể truyền của loài khác.', 'Recombinant DNA carries a human gene in a bacterial plasmid.'],
    ['restriction enzyme', 'enzyme cắt giới hạn', '/rɪˈstrɪkʃn ˈenzaɪm/', 'An enzyme that cuts DNA at a specific nucleotide sequence.', 'Enzyme cắt DNA tại trình tự nucleotide đặc hiệu.', 'A restriction enzyme creates sticky ends.'],
    ['plasmid', 'plasmid', '/ˈplæzmɪd/', 'A small circular DNA molecule in bacteria, often used as a vector.', 'Phân tử DNA vòng nhỏ ở vi khuẩn, thường dùng làm thể truyền.', 'The plasmid replicates inside the bacterium.'],
    ['vector', 'thể truyền', '/ˈvektə/', 'A DNA molecule used to carry a target gene into a host cell.', 'Phân tử DNA dùng để mang gene đích vào tế bào nhận.', 'A plasmid is a common vector.'],
    ['ligase', 'ligase', '/ˈlɪɡeɪs/', 'The enzyme that joins DNA fragments together.', 'Enzyme nối các đoạn DNA lại với nhau.', 'Ligase seals the gene into the plasmid.'],
    ['sticky ends', 'đầu dính', '/ˈstɪki endz/', 'Short single-stranded DNA ends that can pair with complementary ends.', 'Đầu DNA sợi đơn ngắn có thể bắt cặp bổ sung với đầu tương ứng.', 'Sticky ends help the gene fit into the plasmid.'],
    ['transformation', 'biến nạp', '/ˌtrænsfəˈmeɪʃn/', 'Uptake of foreign DNA by a bacterial cell.', 'Sự tế bào vi khuẩn thu nhận DNA lạ từ môi trường.', 'Transformation introduces the plasmid into bacteria.'],
    ['PCR (polymerase chain reaction)', 'PCR (phản ứng chuỗi polymerase)', '/ˌpiː siː ˈɑː/', 'A technique that rapidly amplifies a target DNA segment in a test tube.', 'Kĩ thuật khuếch đại nhanh đoạn DNA đích trong ống nghiệm.', 'PCR can copy DNA from a tiny sample.'],
    ['primer', 'mồi', '/ˈpraɪmə/', 'A short DNA sequence that starts synthesis in PCR.', 'Đoạn DNA ngắn khởi đầu tổng hợp trong PCR.', 'Primers bind to the target DNA.'],
    ['genetically modified organism (GMO)', 'sinh vật biến đổi gene', '/dʒəˈnetɪkli ˈmɒdɪfaɪd ˈɔːɡənɪzəm/', 'An organism whose genome has been changed by genetic technology.', 'Sinh vật có hệ gene bị thay đổi bằng công nghệ di truyền.', 'GM crops can resist insect pests.'],
    ['biosafety', 'an toàn sinh học', '/ˌbaɪəʊˈseɪfti/', 'Measures that prevent harm from genetically modified organisms to health and ecosystems.', 'Biện pháp ngăn ngừa tác hại của sinh vật biến đổi gene đối với sức khoẻ và hệ sinh thái.', 'Biosafety assessment is required before release.'],
  ],
  summaryEn: [
    'Genetic technology manipulates genetic material at the molecular level; its core is recombinant DNA technology.',
    'A target gene and a plasmid vector are cut with the same restriction enzyme, joined by ligase, and introduced into bacterial cells.',
    'The plasmid replicates in the host, so the target gene is cloned and can be expressed to make products such as human insulin.',
    'PCR amplifies a target DNA segment in a test tube through repeated cycles of denaturation, primer binding and extension.',
    'Applications in medicine and agriculture must be balanced with biosafety assessment and ethical rules.',
  ],
};
