import { LessonPack } from '../../bio10/types';

/** Sinh học 11 KNTT – Bài 7 (thực hành). Trang SGK chưa đối chiếu chắc nên ghi thận trọng theo bài. */
export const bai07_11: LessonPack = {
  id: 'b11_bai07_thuc_hanh_ho_hap',
  grade: 11,
  lesson: 7,
  chapter: 'b11_chuong1',
  titleVi: 'Bài 7. Thực hành: Hô hấp ở thực vật',
  titleEn: 'Practical: Respiration in Plants',
  pages: 'SGK Sinh học 11 – Bài 7',
  isPractice: true,
  modelId: 'b11_m07_plant_respiration_lab',
  descriptionVi: 'Thực hành thí nghiệm hô hấp ở thực vật: hạt nảy mầm thải carbon dioxide làm đục nước vôi trong, so sánh với chuông đối chứng không có hạt; giải thích nguyên lí và các câu hỏi thu hoạch.',
  minutes: 90,
  objectives: [
    'Chuẩn bị được hạt nảy mầm đúng quy trình (ngâm nước ấm, ủ ẩm, ấm).',
    'Bố trí được thí nghiệm hai chuông thuỷ tinh: chuông có hạt nảy mầm và chuông đối chứng, cùng cốc nước vôi trong.',
    'Quan sát, ghi lại và giải thích được hiện tượng nước vôi trong bị đục do CO₂ từ hô hấp của hạt.',
    'Giải thích được vì sao ngâm hạt trong nước ấm khoảng 40 °C và vì sao dùng hạt nảy mầm thay cho cây; tuân thủ an toàn thực hành.',
  ],
  keyConcepts: ['Hạt nảy mầm hô hấp mạnh', 'Nước vôi trong', 'CO₂ làm đục nước vôi', 'Chuông đối chứng', 'Ngâm nước ấm 40 °C', 'Kết tủa CaCO₃'],
  sections: [
    {
      heading: 'I. Mục đích và chuẩn bị',
      bulletPoints: [
        'Mục đích: thực hành thí nghiệm chứng minh hô hấp ở thực vật qua sự thải khí carbon dioxide của hạt nảy mầm.',
        'Dụng cụ, thiết bị: tủ sấy/ủ ấm (nếu có), đĩa petri, bông y tế hoặc giấy thấm, cốc thuỷ tinh, nước ấm khoảng 40 °C, hai chuông thuỷ tinh, nhãn dán.',
        'Hoá chất, mẫu vật: nước vôi trong; một trong các loại hạt đậu tương, đậu đen, đậu xanh, lạc, vừng… chọn hạt chắc, không vỡ, không mọt.',
        'An toàn: nước vôi trong có tính kiềm nhẹ, tránh để dính mắt, da lâu, không nếm; cẩn thận với cốc, chuông thuỷ tinh dễ vỡ; rửa tay sau khi cầm hạt, hoá chất; lau sạch bàn thực hành sau khi xong.',
      ],
    },
    {
      heading: 'II. Nguyên lí thí nghiệm',
      paragraphs: [
        'Hạt nảy mầm hô hấp mạnh, phân giải chất hữu cơ dự trữ, hấp thụ O₂ và thải CO₂. CO₂ tạo ra được nước vôi trong hấp thụ, tạo kết tủa calcium carbonate (CaCO₃) làm xuất hiện váng đục trên bề mặt cốc nước vôi trong. So sánh với chuông đối chứng không có hạt để khẳng định CO₂ sinh ra từ hạt nảy mầm.',
      ],
      formulaBox: {
        title: 'Phản ứng nhận biết CO₂ bằng nước vôi trong',
        formulas: ['CO₂ + Ca(OH)₂ → CaCO₃↓ + H₂O'],
      },
    },
    {
      heading: 'III. Cách tiến hành',
      bulletPoints: [
        'Bước 1 – Chuẩn bị hạt nảy mầm: chọn khoảng 5 g hạt chắc, không vỡ, không mọt; ngâm trong cốc nước ấm khoảng 40 °C trong khoảng 2 giờ; vớt hạt, rải đều vào đĩa petri lót giấy thấm (hoặc bông), phủ giấy thấm đã thấm nước lên trên, đậy nắp đĩa; để ở nhiệt độ phòng hoặc tủ ấm 30–35 °C trong 1–2 ngày cho hạt nảy mầm.',
        'Bước 2 – Bố trí thí nghiệm: chuẩn bị hai chuông thuỷ tinh dán nhãn A, B và hai cốc nước vôi trong như nhau; đặt đĩa hạt nảy mầm và một cốc nước vôi trong vào chuông A; đặt cốc nước vôi trong còn lại vào chuông B (đối chứng); để hai chuông trong điều kiện phòng thí nghiệm khoảng 1 giờ.',
        'Bước 3 – Quan sát: sau khoảng 1 giờ, mở hai chuông, quan sát bề mặt hai cốc nước vôi trong, ghi lại kết quả và giải thích; chụp ảnh hoặc vẽ lại bố trí thí nghiệm vào báo cáo.',
      ],
    },
    {
      heading: 'IV. Kết quả và giải thích',
      bulletPoints: [
        'Kết quả: cốc nước vôi trong ở chuông A (có hạt nảy mầm) xuất hiện váng đục, kết tủa trắng trên bề mặt; cốc ở chuông B (đối chứng) vẫn trong.',
        'Giải thích: hạt nảy mầm hô hấp mạnh, thải CO₂; CO₂ phản ứng với nước vôi trong tạo kết tủa CaCO₃ làm đục nước vôi. Chuông B không có hạt, không nguồn CO₂ nên nước vôi giữ nguyên trong – chứng tỏ CO₂ làm đục nước vôi đến từ hô hấp của hạt.',
        'Nếu nước vôi chưa đục rõ: kiểm tra hạt đã nảy mầm chưa, chuông có kín không, thời gian để đã đủ chưa, nước vôi có còn trong và mới pha không; ghi lại nguyên nhân và cách khắc phục trong báo cáo thay vì sửa kết quả.',
      ],
    },
    {
      heading: 'V. Thu hoạch – trả lời câu hỏi',
      bulletPoints: [
        'Vì sao ngâm hạt trong nước ấm khoảng 40 °C? Nước ấm giúp hạt hút nước nhanh, vỏ hạt mềm, enzyme trong hạt được hoạt hoá, thúc đẩy nảy mầm; nhiệt độ quá cao sẽ làm hỏng enzyme và phôi hạt.',
        'Vì sao dùng hạt nảy mầm mà không dùng cây? Hạt nảy mầm hô hấp rất mạnh để phân giải chất dự trữ nuôi phôi, thải nhiều CO₂ trong thời gian ngắn nên hiện tượng rõ; cây xanh còn quang hợp hấp thụ CO₂ (khi có sáng) làm nhiễu kết quả, đồng thời cồng kềnh khó bố trí trong chuông.',
        'Báo cáo thực hành gồm: mục đích, chuẩn bị, cách tiến hành, kết quả, giải thích và trả lời hai câu hỏi trên; nêu rõ vai trò của chuông đối chứng B.',
      ],
      highlightBox: 'Chuông đối chứng B là bằng chứng loại trừ: không có hạt thì nước vôi không đục, vậy CO₂ phải do hạt nảy mầm hô hấp thải ra.',
    },
  ],
  core: [
    'Hạt nảy mầm hô hấp mạnh, thải CO₂; CO₂ + Ca(OH)₂ → CaCO₃↓ + H₂O làm đục nước vôi trong.',
    'Chuẩn bị hạt: ngâm nước ấm khoảng 40 °C trong khoảng 2 giờ, ủ ẩm ở 30–35 °C trong 1–2 ngày.',
    'Bố trí: chuông A có đĩa hạt nảy mầm + cốc nước vôi; chuông B đối chứng chỉ có cốc nước vôi; để khoảng 1 giờ rồi quan sát.',
    'Kết quả: nước vôi chuông A đục, chuông B vẫn trong, chứng tỏ CO₂ sinh ra từ hô hấp của hạt.',
    'Nước ấm giúp hạt hút nước, hoạt hoá enzyme nảy mầm; hạt nảy mầm cho hiện tượng rõ và không bị quang hợp làm nhiễu như cây xanh.',
  ],
  mcq: [
    ['Mẫu vật dùng trong thí nghiệm hô hấp ở thực vật là', ['lá cây xanh', 'hạt nảy mầm', 'cành hoa', 'rễ cây khô'], 1, 'Hạt nảy mầm hô hấp mạnh, thải nhiều CO₂.'],
    ['Hoá chất dùng để nhận biết CO₂ trong thí nghiệm là', ['dung dịch iodine', 'nước vôi trong', 'cồn 90°', 'giấy cobalt chloride'], 1, 'CO₂ làm đục nước vôi trong do tạo kết tủa CaCO₃.'],
    ['Hạt được ngâm trong nước ấm khoảng 40 °C nhằm', ['giết mầm bệnh', 'giúp hạt hút nước nhanh, hoạt hoá enzyme, thúc đẩy nảy mầm', 'làm hạt chín', 'tăng lượng CO₂ trong hạt'], 1, 'Nước ấm vừa phải thúc đẩy hút nước và nảy mầm.'],
    ['Sau khi ngâm, hạt được ủ trong đĩa petri lót giấy thấm ẩm ở', ['0–5 °C', '30–35 °C trong 1–2 ngày', '60–70 °C', 'ngoài nắng gắt'], 1, 'Nhiệt độ ấm, ẩm thích hợp cho hạt nảy mầm.'],
    ['Chuông B trong thí nghiệm chứa', ['đĩa hạt nảy mầm và cốc nước vôi', 'chỉ cốc nước vôi trong (đối chứng)', 'hạt khô và nước vôi', 'cây xanh và nước vôi'], 1, 'Chuông B là đối chứng không có hạt.'],
    ['Sau khoảng 1 giờ, hiện tượng quan sát được là', ['nước vôi cả hai chuông đều đục', 'nước vôi chuông A đục, chuông B vẫn trong', 'nước vôi chuông B đục hơn', 'không chuông nào thay đổi'], 1, 'CO₂ từ hạt nảy mầm làm đục nước vôi ở chuông A.'],
    ['Váng đục trên cốc nước vôi trong là chất', ['CaO', 'CaCO₃', 'CaCl₂', 'glucose'], 1, 'CO₂ + Ca(OH)₂ → CaCO₃↓ + H₂O.'],
    ['Không dùng cây xanh thay hạt nảy mầm chủ yếu vì', ['cây xanh không hô hấp', 'cây xanh quang hợp hấp thụ CO₂ làm nhiễu kết quả và khó bố trí', 'cây xanh thải quá nhiều CO₂', 'cây xanh không cần nước vôi'], 1, 'Quang hợp của cây xanh hấp thụ CO₂, che mất CO₂ hô hấp.'],
    ['Nếu hạt chưa nảy mầm mà đã bố trí thí nghiệm thì', ['nước vôi đục nhanh hơn', 'hô hấp yếu, CO₂ ít, nước vôi khó đục rõ', 'kết quả không thay đổi', 'hạt thải O₂ thay CO₂'], 1, 'Hạt khô, chưa nảy mầm hô hấp rất yếu.'],
    ['Vai trò của chuông đối chứng B là', ['tăng lượng CO₂', 'chứng minh CO₂ làm đục nước vôi đến từ hạt, không phải từ không khí trong chuông', 'giữ ấm cho hạt', 'cung cấp O₂ cho hạt'], 1, 'Đối chứng loại trừ CO₂ sẵn có trong không khí.'],
  ],
  tf: [
    ['Hạt nảy mầm hấp thụ O₂ và thải CO₂ trong hô hấp.', true, 'Hô hấp hiếu khí tiêu thụ O₂, giải phóng CO₂, ATP và nhiệt.'],
    ['Nước vôi trong ở chuông đối chứng cũng đục như chuông có hạt.', false, 'Chuông B không có nguồn CO₂ nên nước vôi vẫn trong.'],
    ['Ngâm hạt trong nước sôi giúp hạt nảy mầm nhanh hơn nước ấm 40 °C.', false, 'Nước quá nóng làm hỏng enzyme và phôi hạt, hạt không nảy mầm.'],
    ['Kết tủa trắng làm đục nước vôi là CaCO₃.', true, 'CO₂ phản ứng với Ca(OH)₂ tạo CaCO₃ kết tủa.'],
  ],
  terms: [
    ['germinating seed', 'hạt nảy mầm', '/ˈdʒɜːmɪneɪtɪŋ siːd/', 'A seed that has absorbed water and started to grow, respiring strongly.', 'Hạt đã hút nước, bắt đầu sinh trưởng và hô hấp mạnh.', 'Germinating seeds release carbon dioxide.'],
    ['limewater', 'nước vôi trong', '/ˈlaɪmwɔːtə/', 'A clear solution of calcium hydroxide used to test for carbon dioxide.', 'Dung dịch calcium hydroxide trong suốt, dùng nhận biết CO₂.', 'Limewater turns cloudy with carbon dioxide.'],
    ['carbon dioxide', 'khí carbon dioxide', '/ˌkɑːbən daɪˈɒksaɪd/', 'The gas released by respiring seeds that clouds limewater.', 'Khí do hạt hô hấp thải ra, làm đục nước vôi trong.', 'Respiring seeds produce carbon dioxide.'],
    ['precipitate', 'kết tủa', '/prɪˈsɪpɪteɪt/', 'A solid formed in a solution during a chemical reaction.', 'Chất rắn tạo thành trong dung dịch khi phản ứng hoá học xảy ra.', 'A white precipitate of calcium carbonate forms.'],
    ['bell jar', 'chuông thuỷ tinh', '/bel dʒɑː/', 'A glass dome used to enclose an experiment.', 'Chuông kính úp kín để bố trí thí nghiệm.', 'Place the seeds and limewater under a bell jar.'],
    ['petri dish', 'đĩa petri', '/ˈpetri dɪʃ/', 'A shallow glass dish used to germinate seeds on moist paper.', 'Đĩa thuỷ tinh nông dùng ủ hạt trên giấy thấm ẩm.', 'Spread the seeds on a petri dish.'],
    ['soaking', 'ngâm (hạt)', '/ˈsəʊkɪŋ/', 'Keeping seeds in water so they absorb it and start germinating.', 'Giữ hạt trong nước để hạt hút nước, bắt đầu nảy mầm.', 'Soaking in warm water speeds up germination.'],
    ['germination', 'sự nảy mầm', '/ˌdʒɜːmɪˈneɪʃn/', 'The start of growth of a seed into a young plant.', 'Sự hạt bắt đầu sinh trưởng thành cây con.', 'Warmth and moisture favour germination.'],
    ['control (experiment)', 'mẫu đối chứng', '/kənˈtrəʊl/', 'A setup without the factor being tested, for comparison.', 'Bố trí không có yếu tố đang kiểm tra, để so sánh.', 'Bell jar B is the control.'],
    ['cloudy', 'đục (nước vôi)', '/ˈklaʊdi/', 'Not clear, because of a white precipitate.', 'Không trong, do có kết tủa trắng.', 'The limewater in jar A becomes cloudy.'],
    ['enzyme', 'enzyme', '/ˈenzaɪm/', 'A protein that speeds up chemical reactions in seeds and cells.', 'Protein xúc tác các phản ứng hoá học trong hạt và tế bào.', 'Warm water activates enzymes in the seed.'],
    ['observation', 'quan sát', '/ˌɒbzəˈveɪʃn/', 'Carefully watching and recording what happens in an experiment.', 'Theo dõi và ghi lại hiện tượng trong thí nghiệm.', 'Record your observation after one hour.'],
  ],
  summaryEn: [
    'Germinating seeds respire strongly and release CO₂; CO₂ + Ca(OH)₂ → CaCO₃↓ + H₂O clouds the limewater.',
    'Prepare seeds by soaking in warm water at about 40 °C for about 2 hours, then keep them moist at 30–35 °C for 1–2 days.',
    'Set up bell jar A with germinating seeds and limewater, and control jar B with limewater only; leave for about 1 hour and observe.',
    'Limewater in jar A turns cloudy while jar B stays clear, proving the CO₂ comes from the respiring seeds.',
    'Warm water helps seeds absorb water and activates enzymes; germinating seeds give a clear result without photosynthesis interfering as a green plant would.',
  ],
};
