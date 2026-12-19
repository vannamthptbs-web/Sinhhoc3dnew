import { LessonPack } from '../../bio10/types';

/** Sinh học 11 KNTT – Bài 12. Trang SGK chưa đối chiếu chắc nên ghi thận trọng theo bài. */
export const bai12_11: LessonPack = {
  id: 'b11_bai12_mien_dich',
  grade: 11,
  lesson: 12,
  chapter: 'b11_chuong1',
  titleVi: 'Bài 12. Miễn dịch ở người và động vật',
  titleEn: 'Immunity in Humans and Animals',
  pages: 'SGK Sinh học 11 – Bài 12',
  modelId: 'b11_m12_immunity',
  descriptionVi: 'Miễn dịch ở người và động vật: miễn dịch không đặc hiệu và đặc hiệu, kháng nguyên – kháng thể, vai trò tế bào lympho B và T, trí nhớ miễn dịch, vaccine, miễn dịch chủ động và bị động, dị ứng, tự miễn và HIV/AIDS.',
  minutes: 45,
  objectives: [
    'Phân biệt được miễn dịch không đặc hiệu và miễn dịch đặc hiệu; nêu các hàng rào bảo vệ cơ thể.',
    'Giải thích được cơ chế nhận diện kháng nguyên, vai trò lympho B tiết kháng thể và lympho T độc, T hỗ trợ.',
    'Trình bày được trí nhớ miễn dịch, nguyên lí vaccine, phân biệt miễn dịch chủ động và bị động.',
    'Nêu được dị ứng, bệnh tự miễn, HIV/AIDS và biện pháp bảo vệ, tăng cường miễn dịch.',
  ],
  keyConcepts: ['Miễn dịch không đặc hiệu', 'Kháng nguyên – kháng thể', 'Lympho B', 'Lympho T độc – T hỗ trợ', 'Trí nhớ miễn dịch', 'Vaccine'],
  sections: [
    {
      heading: 'I. Khái quát về miễn dịch',
      paragraphs: [
        'Miễn dịch là khả năng cơ thể chống lại các tác nhân gây bệnh như vi khuẩn, virus, nấm, kí sinh trùng và các tế bào bất thường. Hệ miễn dịch gồm các cơ quan (tuỷ xương, tuyến ức, hạch bạch huyết, lách), tế bào bạch cầu và các phân tử như kháng thể, bổ thể, interferon.',
        'Miễn dịch không đặc hiệu (bẩm sinh) chống lại mọi tác nhân lạ theo cùng một cách, phản ứng nhanh nhưng không có trí nhớ. Miễn dịch đặc hiệu (thu được) chỉ chống lại một kháng nguyên nhất định, phản ứng chậm hơn lần đầu nhưng mạnh, chính xác và có trí nhớ miễn dịch.',
      ],
    },
    {
      heading: 'II. Miễn dịch không đặc hiệu',
      bulletPoints: [
        'Hàng rào vật lí, hoá học: da, niêm mạc, lông mũi, chất nhầy, acid dịch vị, enzyme lysozyme trong nước mắt, nước bọt ngăn, diệt mầm bệnh từ bên ngoài.',
        'Thực bào: bạch cầu trung tính, đại thực bào nuốt và tiêu hoá vi khuẩn xâm nhập.',
        'Phản ứng viêm: vùng tổn thương sưng, nóng, đỏ, đau do mạch máu giãn, bạch cầu đến nhiều để thực bào và sửa chữa mô.',
        'Sốt: nhiệt độ cơ thể tăng ức chế vi khuẩn, virus và tăng hoạt động bạch cầu; interferon do tế bào nhiễm virus tiết ra chống virus; hệ bổ thể hỗ trợ tiêu diệt mầm bệnh.',
      ],
    },
    {
      heading: 'III. Miễn dịch đặc hiệu – kháng nguyên, kháng thể, lympho B và T',
      paragraphs: [
        'Kháng nguyên là phân tử lạ (thường là protein trên bề mặt vi khuẩn, virus) kích thích đáp ứng miễn dịch đặc hiệu. Mỗi lympho chỉ nhận diện một kháng nguyên nhất định nhờ thụ thể đặc hiệu trên màng.',
      ],
      bulletPoints: [
        'Miễn dịch dịch thể: lympho B được hoạt hoá (nhờ lympho T hỗ trợ) nhân lên, biệt hoá thành tương bào tiết kháng thể. Kháng thể gắn đặc hiệu vào kháng nguyên, trung hoà độc tố, đánh dấu mầm bệnh cho thực bào, hoạt hoá bổ thể.',
        'Miễn dịch tế bào: lympho T độc nhận diện và tiết chất tiêu diệt tế bào nhiễm virus, tế bào ung thư; lympho T hỗ trợ điều phối đáp ứng của cả B và T độc.',
        'Trí nhớ miễn dịch: một phần lympho B, T đã hoạt hoá tồn tại lâu dài thành tế bào nhớ; khi kháng nguyên xâm nhập lại, đáp ứng thứ cấp nhanh và mạnh hơn nhiều, mầm bệnh bị diệt trước khi gây bệnh.',
      ],
      highlightBox: 'Kháng thể gắn kháng nguyên như khoá – chìa: mỗi kháng thể chỉ khớp một kháng nguyên, đó là tính đặc hiệu của miễn dịch thu được.',
    },
    {
      heading: 'IV. Vaccine, miễn dịch chủ động – bị động và rối loạn miễn dịch',
      bulletPoints: [
        'Miễn dịch chủ động: cơ thể tự tạo kháng thể và tế bào nhớ sau khi mắc bệnh hoặc tiêm vaccine (kháng nguyên đã làm yếu, bất hoạt hoặc một phần của mầm bệnh) – bảo vệ lâu dài.',
        'Miễn dịch bị động: nhận kháng thể có sẵn từ mẹ qua nhau thai, sữa mẹ hoặc tiêm huyết thanh chứa kháng thể – tác dụng nhanh nhưng ngắn, không có trí nhớ.',
        'Dị ứng: hệ miễn dịch phản ứng quá mức với kháng nguyên vô hại như phấn hoa, thức ăn; bệnh tự miễn: hệ miễn dịch tấn công tế bào của chính cơ thể.',
        'HIV tấn công lympho T hỗ trợ, làm suy giảm miễn dịch, cơ thể dễ mắc bệnh cơ hội (AIDS); phòng tránh bằng lối sống an toàn, không dùng chung kim tiêm, xét nghiệm và điều trị sớm.',
        'Tăng cường miễn dịch: ăn đủ chất, ngủ đủ, vận động, tiêm vaccine đầy đủ, vệ sinh cá nhân, tránh stress kéo dài.',
      ],
    },
  ],
  core: [
    'Miễn dịch không đặc hiệu: hàng rào da, niêm mạc, thực bào, viêm, sốt – nhanh, chống mọi mầm bệnh, không trí nhớ.',
    'Miễn dịch đặc hiệu: lympho B tiết kháng thể (dịch thể), lympho T độc diệt tế bào nhiễm bệnh, T hỗ trợ điều phối.',
    'Kháng thể gắn đặc hiệu vào kháng nguyên, trung hoà, đánh dấu cho thực bào và hoạt hoá bổ thể.',
    'Tế bào nhớ giúp đáp ứng thứ cấp nhanh, mạnh; vaccine tạo miễn dịch chủ động lâu dài, huyết thanh cho miễn dịch bị động ngắn hạn.',
    'Dị ứng là phản ứng quá mức, tự miễn là tấn công chính cơ thể, HIV phá huỷ T hỗ trợ gây suy giảm miễn dịch.',
  ],
  mcq: [
    ['Miễn dịch không đặc hiệu có đặc điểm', ['chỉ chống một kháng nguyên', 'chống mọi mầm bệnh, phản ứng nhanh, không trí nhớ', 'cần tiêm vaccine', 'do kháng thể quyết định'], 1, 'Miễn dịch bẩm sinh phản ứng nhanh, không đặc hiệu, không nhớ.'],
    ['Hàng rào bảo vệ đầu tiên của cơ thể là', ['kháng thể', 'da và niêm mạc', 'lympho T độc', 'bổ thể'], 1, 'Da, niêm mạc ngăn mầm bệnh xâm nhập.'],
    ['Kháng nguyên là', ['kháng thể của cơ thể', 'phân tử lạ kích thích đáp ứng miễn dịch đặc hiệu', 'tế bào bạch cầu', 'enzyme tiêu hoá'], 1, 'Kháng nguyên thường là protein lạ trên mầm bệnh.'],
    ['Tế bào tiết kháng thể là', ['lympho T độc', 'tương bào biệt hoá từ lympho B', 'hồng cầu', 'tiểu cầu'], 1, 'Lympho B hoạt hoá thành tương bào tiết kháng thể.'],
    ['Lympho T độc có vai trò', ['tiết kháng thể', 'tiêu diệt tế bào nhiễm virus, tế bào ung thư', 'thực bào vi khuẩn tự do', 'tạo hồng cầu'], 1, 'T độc diệt tế bào đích bị nhiễm hoặc bất thường.'],
    ['Lympho T hỗ trợ bị HIV tấn công làm', ['tăng kháng thể', 'suy giảm miễn dịch, dễ mắc bệnh cơ hội', 'tăng thực bào', 'không ảnh hưởng'], 1, 'Mất T hỗ trợ làm đáp ứng B và T độc suy yếu.'],
    ['Vaccine tạo miễn dịch bằng cách', ['đưa kháng thể có sẵn vào cơ thể', 'đưa kháng nguyên đã làm yếu/bất hoạt để cơ thể tự tạo kháng thể và tế bào nhớ', 'diệt mọi bạch cầu', 'tăng thân nhiệt'], 1, 'Vaccine kích thích miễn dịch chủ động, có trí nhớ.'],
    ['Kháng thể từ mẹ truyền qua sữa mẹ là miễn dịch', ['chủ động', 'bị động', 'không đặc hiệu', 'tế bào'], 1, 'Nhận kháng thể có sẵn, tác dụng ngắn, không trí nhớ.'],
    ['Đáp ứng miễn dịch thứ cấp nhanh và mạnh nhờ', ['thực bào', 'tế bào nhớ B và T', 'sốt cao', 'da dày hơn'], 1, 'Tế bào nhớ nhận diện kháng nguyên quen thuộc rất nhanh.'],
    ['Dị ứng là hiện tượng hệ miễn dịch', ['không phản ứng với mầm bệnh', 'phản ứng quá mức với kháng nguyên vô hại', 'tấn công hồng cầu', 'thiếu kháng thể'], 1, 'Phấn hoa, thức ăn gây phản ứng quá mức ở người dị ứng.'],
  ],
  tf: [
    ['Miễn dịch không đặc hiệu có trí nhớ miễn dịch.', false, 'Chỉ miễn dịch đặc hiệu mới có tế bào nhớ.'],
    ['Kháng thể gắn đặc hiệu với kháng nguyên tương ứng.', true, 'Mỗi kháng thể khớp một kháng nguyên nhất định.'],
    ['Tiêm huyết thanh chứa kháng thể tạo miễn dịch chủ động lâu dài.', false, 'Đó là miễn dịch bị động, ngắn hạn, không trí nhớ.'],
    ['Phản ứng viêm giúp đưa bạch cầu đến vùng tổn thương thực bào mầm bệnh.', true, 'Mạch giãn, bạch cầu tập trung tại ổ viêm.'],
  ],
  terms: [
    ['immunity', 'miễn dịch', '/ɪˈmjuːnəti/', 'The ability of the body to resist disease-causing agents.', 'Khả năng cơ thể chống lại tác nhân gây bệnh.', 'Vaccines strengthen immunity.'],
    ['innate immunity', 'miễn dịch không đặc hiệu (bẩm sinh)', '/ɪˈneɪt ɪˈmjuːnəti/', 'Fast, non-specific defence present from birth.', 'Hàng rào bảo vệ nhanh, không đặc hiệu, có từ khi sinh.', 'Skin is part of innate immunity.'],
    ['adaptive immunity', 'miễn dịch đặc hiệu (thu được)', '/əˈdæptɪv ɪˈmjuːnəti/', 'Specific defence by lymphocytes with immunological memory.', 'Đáp ứng đặc hiệu của lympho, có trí nhớ miễn dịch.', 'Adaptive immunity remembers pathogens.'],
    ['antigen', 'kháng nguyên', '/ˈæntɪdʒən/', 'A foreign molecule that triggers a specific immune response.', 'Phân tử lạ kích thích đáp ứng miễn dịch đặc hiệu.', 'Viral proteins act as antigens.'],
    ['antibody', 'kháng thể', '/ˈæntibɒdi/', 'A protein made by plasma cells that binds a specific antigen.', 'Protein do tương bào tạo, gắn đặc hiệu vào kháng nguyên.', 'Antibodies neutralise toxins.'],
    ['lymphocyte', 'tế bào lympho', '/ˈlɪmfəsaɪt/', 'White blood cells, B and T types, of adaptive immunity.', 'Bạch cầu loại B và T của miễn dịch đặc hiệu.', 'Lymphocytes recognise specific antigens.'],
    ['B cell', 'tế bào lympho B', '/biː sel/', 'Lymphocytes that become plasma cells secreting antibodies.', 'Lympho biệt hoá thành tương bào tiết kháng thể.', 'B cells produce antibodies.'],
    ['T cell', 'tế bào lympho T', '/tiː sel/', 'Lymphocytes that kill infected cells or help other immune cells.', 'Lympho diệt tế bào nhiễm bệnh hoặc hỗ trợ tế bào miễn dịch khác.', 'Cytotoxic T cells kill infected cells.'],
    ['phagocytosis', 'thực bào', '/ˌfæɡəsaɪˈtəʊsɪs/', 'Engulfing and digesting pathogens by white blood cells.', 'Bạch cầu nuốt và tiêu hoá mầm bệnh.', 'Macrophages perform phagocytosis.'],
    ['inflammation', 'phản ứng viêm', '/ˌɪnfləˈmeɪʃn/', 'Swelling, redness and pain bringing white cells to injured tissue.', 'Sưng, đỏ, đau đưa bạch cầu đến mô tổn thương.', 'Inflammation helps clear bacteria.'],
    ['vaccine', 'vaccine', '/ˈvæksiːn/', 'A preparation of weakened or inactivated antigen that trains immunity.', 'Chế phẩm kháng nguyên làm yếu/bất hoạt để huấn luyện miễn dịch.', 'Vaccines create memory cells.'],
    ['memory cell', 'tế bào nhớ', '/ˈmeməri sel/', 'Long-lived lymphocytes enabling a fast secondary response.', 'Lympho sống lâu, giúp đáp ứng thứ cấp nhanh, mạnh.', 'Memory cells respond quickly on reinfection.'],
  ],
  summaryEn: [
    'Innate immunity — skin, mucosa, phagocytes, inflammation and fever — acts fast against all pathogens without memory.',
    'In adaptive immunity B cells secrete antibodies, cytotoxic T cells kill infected cells, and helper T cells coordinate the response.',
    'Antibodies bind specific antigens, neutralising them, marking them for phagocytosis and activating complement.',
    'Memory cells make secondary responses fast and strong; vaccines give long-lasting active immunity, while transferred antibodies give short passive immunity.',
    'Allergy is an overreaction, autoimmune disease attacks the body itself, and HIV destroys helper T cells causing immunodeficiency.',
  ],
};
