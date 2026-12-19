import { LessonPack } from '../../bio10/types';

/** Sinh học 11 KNTT – Bài 4 (pilot). Trang SGK chưa đối chiếu chắc nên ghi thận trọng theo bài. */
export const bai04_11: LessonPack = {
  id: 'b11_bai04_quang_hop',
  grade: 11,
  lesson: 4,
  chapter: 'b11_chuong1',
  titleVi: 'Bài 4. Quang hợp ở thực vật',
  titleEn: 'Photosynthesis in Plants',
  pages: 'SGK Sinh học 11 – Bài 4',
  modelId: 'b11_m04_photosynthesis',
  descriptionVi: 'Khái quát quang hợp ở thực vật: cơ quan và sắc tố quang hợp, cơ chế pha sáng ở màng thylakoid và pha tối (chu trình Calvin) ở chất nền lục lạp, các con đường cố định CO₂ C3 – C4 – CAM, các yếu tố ảnh hưởng và vai trò của quang hợp.',
  minutes: 45,
  objectives: [
    'Phát biểu được khái niệm quang hợp; nêu được cơ quan, bào quan và sắc tố tham gia quang hợp ở thực vật.',
    'Trình bày được cơ chế quang hợp: pha sáng ở màng thylakoid và pha tối (chu trình Calvin) ở chất nền lục lạp.',
    'Phân biệt được thực vật C3, C4 và CAM về nơi, thời gian cố định CO₂ và ý nghĩa thích nghi.',
    'Phân tích được ảnh hưởng của ánh sáng, CO₂, nhiệt độ, nước và khoáng đến quang hợp; nêu vai trò của quang hợp.',
  ],
  keyConcepts: ['Lá – lục lạp – diệp lục', 'Pha sáng: quang phân li nước', 'ATP + NADPH', 'Chu trình Calvin', 'C3 – C4 – CAM', 'Hô hấp sáng'],
  sections: [
    {
      heading: 'I. Khái quát về quang hợp ở thực vật',
      paragraphs: [
        'Quang hợp là quá trình sử dụng năng lượng ánh sáng để tổng hợp chất hữu cơ từ CO₂ và H₂O, đồng thời giải phóng O₂: quang năng được chuyển hoá thành hoá năng tích luỹ trong các liên kết của chất hữu cơ.',
        'Ở thực vật, cơ quan quang hợp chủ yếu là lá: phiến lá mỏng, rộng để nhận ánh sáng; tế bào mô giậu chứa nhiều lục lạp. Lục lạp có màng kép, bên trong là chất nền (stroma) và hệ thống màng thylakoid xếp chồng thành grana.',
        'Sắc tố quang hợp gồm diệp lục (chlorophyll a, b) và carotenoid. Diệp lục hấp thụ mạnh ánh sáng đỏ và xanh tím, phản xạ ánh sáng xanh lục nên lá có màu xanh. Năng lượng ánh sáng được các sắc tố hấp thụ và truyền về trung tâm phản ứng.',
      ],
      formulaBox: {
        title: 'Phương trình tổng quát của quang hợp',
        formulas: ['6CO₂ + 12H₂O —(ánh sáng, diệp lục)→ C₆H₁₂O₆ + 6O₂ + 6H₂O'],
      },
    },
    {
      heading: 'II. Cơ chế quang hợp – pha sáng',
      paragraphs: [
        'Pha sáng diễn ra ở màng thylakoid, cần ánh sáng. Photon kích thích diệp lục ở trung tâm phản ứng làm electron bật ra và truyền qua chuỗi truyền electron.',
        'Nước bị quang phân li để bù electron: 2H₂O → 4H⁺ + 4e⁻ + O₂. Toàn bộ O₂ giải phóng trong quang hợp có nguồn gốc từ nước.',
      ],
      bulletPoints: [
        'Sản phẩm của pha sáng: ATP, NADPH và O₂.',
        'ATP và NADPH là dạng năng lượng hoá học dùng cho pha tối; O₂ khuếch tán ra ngoài qua khí khổng.',
        'Pha sáng không trực tiếp tạo đường, nhưng nếu không có pha sáng thì pha tối thiếu ATP và NADPH.',
      ],
    },
    {
      heading: 'Pha tối – chu trình Calvin',
      paragraphs: [
        'Pha tối diễn ra ở chất nền lục lạp, không trực tiếp cần ánh sáng nhưng phụ thuộc sản phẩm của pha sáng. CO₂ được cố định nhờ enzyme Rubisco gắn vào hợp chất RuBP (5C), tạo các hợp chất 3C rồi được ATP và NADPH khử thành G3P – nguyên liệu tạo glucose, tinh bột và các chất hữu cơ khác. Một phần G3P được dùng để tái tạo RuBP, khép kín chu trình.',
      ],
      bulletPoints: [
        'Chất nhận CO₂ đầu tiên: RuBP (ribulose-1,5-bisphosphate, 5C).',
        'Sản phẩm đầu tiên bền vững ở thực vật C3 là hợp chất 3C (3-phosphoglycerate).',
        'Năng lượng cho cố định CO₂ lấy từ ATP; lực khử lấy từ NADPH của pha sáng.',
      ],
      highlightBox: 'Pha sáng và pha tối liên hệ chặt chẽ: pha sáng cung cấp ATP, NADPH cho pha tối; pha tối trả lại ADP, NADP⁺ cho pha sáng.',
    },
    {
      heading: 'III. Các con đường cố định CO₂: C3, C4, CAM',
      bulletPoints: [
        'Thực vật C3 (lúa, đậu, khoai…): cố định CO₂ theo chu trình Calvin, sản phẩm đầu là hợp chất 3C. Khi trời nóng, khô, khí khổng đóng, CO₂ trong lá giảm, O₂ tăng, enzyme Rubisco có thể gắn O₂ gây hô hấp sáng – lãng phí sản phẩm quang hợp.',
        'Thực vật C4 (ngô, mía, cỏ dại nhiệt đới…): cố định CO₂ lần đầu ở tế bào mô giậu nhờ enzyme PEP carboxylase tạo hợp chất 4C, chuyển vào tế bào bao bó mạch rồi giải phóng CO₂ cho chu trình Calvin. Cách này giữ nồng độ CO₂ cao quanh Rubisco, hạn chế hô hấp sáng, năng suất cao trong điều kiện nóng, sáng mạnh.',
        'Thực vật CAM (xương rồng, dứa, thanh long…): mở khí khổng ban đêm để cố định CO₂ thành acid hữu cơ dự trữ; ban ngày đóng khí khổng, acid phân giải giải phóng CO₂ cho chu trình Calvin. Thích nghi với môi trường khô hạn, tiết kiệm nước.',
      ],
    },
    {
      heading: 'IV. Yếu tố ảnh hưởng và vai trò của quang hợp',
      bulletPoints: [
        'Ánh sáng: cường độ tăng thì quang hợp tăng tới điểm bão hoà ánh sáng; dưới điểm bù ánh sáng, cây không tích luỹ được chất hữu cơ.',
        'CO₂: là nguyên liệu của pha tối; tăng CO₂ (trong giới hạn) làm tăng quang hợp.',
        'Nhiệt độ: ảnh hưởng qua hoạt tính enzyme; quá nóng làm giảm quang hợp, tăng hô hấp sáng ở cây C3.',
        'Nước và khoáng: thiếu nước khí khổng đóng, CO₂ khó vào lá; thiếu khoáng (N, Mg…) làm giảm diệp lục và enzyme.',
        'Vai trò: tạo nguồn chất hữu cơ và O₂ cho hầu hết sinh vật, giữ cân bằng CO₂/O₂ trong khí quyển, là cơ sở của năng suất cây trồng.',
      ],
    },
  ],
  core: [
    'Quang hợp chuyển quang năng thành hoá năng trong chất hữu cơ; diễn ra chủ yếu ở lục lạp trong tế bào mô giậu của lá.',
    'Pha sáng ở màng thylakoid: quang phân li nước giải phóng O₂, tạo ATP và NADPH.',
    'Pha tối (chu trình Calvin) ở chất nền: CO₂ được cố định nhờ Rubisco và khử thành đường nhờ ATP, NADPH.',
    'C3 cố định CO₂ trực tiếp theo Calvin; C4 cố định hai lần ở hai loại tế bào; CAM cố định ban đêm, dùng ban ngày – đều là thích nghi giảm hô hấp sáng, tiết kiệm nước.',
    'Quang hợp chịu ảnh hưởng của ánh sáng, CO₂, nhiệt độ, nước, khoáng và quyết định năng suất cây trồng.',
  ],
  mcq: [
    ['Cơ quan quang hợp chủ yếu của thực vật là', ['rễ', 'thân', 'lá', 'hoa'], 2, 'Phiến lá mỏng, rộng, chứa nhiều lục lạp trong tế bào mô giậu.'],
    ['Pha sáng của quang hợp diễn ra ở', ['chất nền lục lạp', 'màng thylakoid', 'màng trong ti thể', 'tế bào chất'], 1, 'Pha sáng xảy ra trên màng thylakoid, nơi có hệ sắc tố và chuỗi truyền electron.'],
    ['Khí O₂ giải phóng trong quang hợp có nguồn gốc từ', ['CO₂', 'quang phân li nước', 'glucose', 'chu trình Calvin'], 1, '2H₂O → 4H⁺ + 4e⁻ + O₂ ở pha sáng.'],
    ['Sản phẩm của pha sáng được dùng cho chu trình Calvin là', ['O₂ và H₂O', 'ATP và NADPH', 'CO₂ và glucose', 'RuBP và G3P'], 1, 'ATP cung cấp năng lượng, NADPH cung cấp lực khử cho cố định CO₂.'],
    ['Chu trình Calvin diễn ra ở', ['màng thylakoid', 'chất nền lục lạp', 'tế bào bao bó mạch ở mọi cây', 'khí khổng'], 1, 'Pha tối diễn ra trong chất nền (stroma) của lục lạp.'],
    ['Enzyme cố định CO₂ trong chu trình Calvin là', ['PEP carboxylase', 'Rubisco', 'ATP synthase', 'amylase'], 1, 'Rubisco gắn CO₂ vào RuBP (5C).'],
    ['Thực vật C4 tránh hô hấp sáng nhờ', ['đóng khí khổng cả ngày', 'cố định CO₂ lần đầu ở tế bào mô giậu, giải phóng CO₂ ở tế bào bao bó mạch', 'không có Rubisco', 'quang hợp ban đêm'], 1, 'CO₂ được bơm tập trung quanh Rubisco ở tế bào bao bó mạch.'],
    ['Thực vật CAM mở khí khổng vào thời gian nào?', ['ban ngày nắng gắt', 'ban đêm', 'chỉ khi mưa', 'không mở khí khổng'], 1, 'CAM mở khí khổng ban đêm để lấy CO₂, ban ngày đóng để tiết kiệm nước.'],
    ['Hô hấp sáng ở cây C3 tăng mạnh khi', ['trời mát, CO₂ cao', 'trời nóng, khô, CO₂ trong lá thấp và O₂ cao', 'thiếu ánh sáng', 'đủ nước, khí khổng mở'], 1, 'Khi đó Rubisco gắn O₂ thay CO₂, gây lãng phí sản phẩm quang hợp.'],
    ['Lá có màu xanh lục vì diệp lục', ['hấp thụ mạnh ánh sáng xanh lục', 'phản xạ ánh sáng xanh lục, hấp thụ mạnh đỏ và xanh tím', 'không hấp thụ ánh sáng', 'tự phát sáng xanh'], 1, 'Diệp lục hấp thụ đỏ và xanh tím, phản xạ xanh lục.'],
  ],
  tf: [
    ['Pha tối không cần sản phẩm của pha sáng.', false, 'Pha tối cần ATP và NADPH do pha sáng tạo ra.'],
    ['Ở cây C4, chu trình Calvin diễn ra ở tế bào bao bó mạch.', true, 'CO₂ được cố định lần đầu ở mô giậu rồi chuyển vào bao bó mạch cho Calvin.'],
    ['Cây CAM cố định CO₂ ban đêm và thực hiện chu trình Calvin ban ngày.', true, 'Acid hữu cơ dự trữ ban đêm, ban ngày giải phóng CO₂ cho Calvin.'],
    ['Tăng cường độ ánh sáng luôn làm quang hợp tăng không giới hạn.', false, 'Quang hợp chỉ tăng tới điểm bão hoà ánh sáng.'],
  ],
  terms: [
    ['photosynthesis', 'quang hợp', '/ˌfəʊtəʊˈsɪnθəsɪs/', 'The process by which green plants use light energy to make organic compounds from carbon dioxide and water, releasing oxygen.', 'Quá trình cây xanh dùng năng lượng ánh sáng tổng hợp chất hữu cơ từ CO₂ và H₂O, giải phóng O₂.', 'Photosynthesis takes place mainly in the leaves.'],
    ['chloroplast', 'lục lạp', '/ˈklɒrəplɑːst/', 'The organelle in plant cells where photosynthesis occurs.', 'Bào quan trong tế bào thực vật, nơi diễn ra quang hợp.', 'Chloroplasts are abundant in palisade cells.'],
    ['chlorophyll', 'diệp lục', '/ˈklɒrəfɪl/', 'The green pigment that absorbs light energy for photosynthesis.', 'Sắc tố xanh hấp thụ năng lượng ánh sáng cho quang hợp.', 'Chlorophyll absorbs red and blue-violet light strongly.'],
    ['thylakoid', 'thylakoid (túi dẹp của lục lạp)', '/ˈθaɪləkɔɪd/', 'A flattened membrane sac inside the chloroplast; the light reactions occur on its membrane.', 'Túi màng dẹp trong lục lạp; pha sáng diễn ra trên màng của nó.', 'Thylakoids stack to form grana.'],
    ['stroma', 'chất nền lục lạp', '/ˈstrəʊmə/', 'The fluid inside the chloroplast where the Calvin cycle takes place.', 'Chất lỏng trong lục lạp, nơi diễn ra chu trình Calvin.', 'The Calvin cycle happens in the stroma.'],
    ['light reactions', 'pha sáng', '/laɪt riˈækʃnz/', 'The stage of photosynthesis that uses light to produce ATP, NADPH and oxygen.', 'Giai đoạn quang hợp dùng ánh sáng tạo ATP, NADPH và O₂.', 'The light reactions split water and release oxygen.'],
    ['Calvin cycle', 'chu trình Calvin (pha tối)', '/ˈkælvɪn ˌsaɪkl/', 'The cycle in the stroma that fixes carbon dioxide into sugar using ATP and NADPH.', 'Chu trình ở chất nền cố định CO₂ thành đường nhờ ATP và NADPH.', 'The Calvin cycle fixes CO₂ into G3P.'],
    ['photolysis of water', 'quang phân li nước', '/fəʊˈtɒləsɪs ɒv ˈwɔːtə/', 'The splitting of water by light energy, releasing electrons, protons and oxygen.', 'Sự phân li nước nhờ năng lượng ánh sáng, giải phóng electron, H⁺ và O₂.', 'Oxygen in photosynthesis comes from the photolysis of water.'],
    ['stomata', 'khí khổng', '/ˈstəʊmətə/', 'Small pores on leaves through which gases are exchanged.', 'Lỗ nhỏ trên lá, nơi trao đổi khí.', 'CAM plants open their stomata at night.'],
    ['photorespiration', 'hô hấp sáng', '/ˌfəʊtəʊˌrespəˈreɪʃn/', 'A wasteful process in C3 plants when Rubisco binds oxygen instead of carbon dioxide.', 'Quá trình lãng phí ở cây C3 khi Rubisco gắn O₂ thay CO₂.', 'Photorespiration increases on hot, dry days.'],
    ['C4 plant', 'thực vật C4', '/ˌsiː ˈfɔː plɑːnt/', 'A plant that first fixes CO₂ into a four-carbon compound in mesophyll cells.', 'Cây cố định CO₂ lần đầu thành hợp chất 4C ở tế bào mô giậu.', 'Maize and sugarcane are C4 plants.'],
    ['CAM plant', 'thực vật CAM', '/kæm plɑːnt/', 'A plant that opens its stomata at night to fix CO₂ and conserves water by day.', 'Cây mở khí khổng ban đêm để cố định CO₂, tiết kiệm nước ban ngày.', 'Pineapple is a CAM plant.'],
  ],
  summaryEn: [
    'Photosynthesis converts light energy into chemical energy stored in organic compounds; it occurs mainly in chloroplasts of palisade cells in the leaf.',
    'In the light reactions on thylakoid membranes, water is split, oxygen is released, and ATP and NADPH are produced.',
    'In the Calvin cycle in the stroma, carbon dioxide is fixed by Rubisco and reduced to sugar using ATP and NADPH.',
    'C3 plants fix CO₂ directly in the Calvin cycle; C4 plants fix it twice in two cell types; CAM plants fix it at night — adaptations that reduce photorespiration and save water.',
    'Light, CO₂, temperature, water and minerals affect photosynthesis, which supplies organic matter and oxygen for most living things.',
  ],
};
