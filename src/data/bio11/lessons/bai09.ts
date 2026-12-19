import { LessonPack } from '../../bio10/types';

/** Sinh học 11 KNTT – Bài 9. Trang SGK chưa đối chiếu chắc nên ghi thận trọng theo bài. */
export const bai09_11: LessonPack = {
  id: 'b11_bai09_ho_hap_dong_vat',
  grade: 11,
  lesson: 9,
  chapter: 'b11_chuong1',
  titleVi: 'Bài 9. Hô hấp ở động vật',
  titleEn: 'Respiration in Animals',
  pages: 'SGK Sinh học 11 – Bài 9',
  modelId: 'b11_m09_animal_respiration',
  descriptionVi: 'Hô hấp ở động vật: bề mặt trao đổi khí và các hình thức hô hấp qua bề mặt cơ thể, mang, hệ thống ống khí, phổi; thông khí ở cá, chim, người; trao đổi khí ở phế nang và điều hoà hô hấp.',
  minutes: 45,
  objectives: [
    'Nêu được đặc điểm của bề mặt trao đổi khí hiệu quả: mỏng, ẩm, diện tích lớn, giàu mao mạch và có chênh lệch nồng độ khí.',
    'Phân biệt được hô hấp qua bề mặt cơ thể, mang, hệ thống ống khí và phổi ở các nhóm động vật.',
    'Giải thích được cơ chế thông khí ở cá, chim và người; trao đổi khí ở phế nang theo khuếch tán.',
    'Trình bày được điều hoà hô hấp theo CO₂/pH máu và ý nghĩa của luyện tập, phòng bệnh hô hấp.',
  ],
  keyConcepts: ['Bề mặt trao đổi khí', 'Mang cá – dòng ngược', 'Ống khí côn trùng', 'Túi khí chim', 'Phế nang', 'Điều hoà CO₂/pH'],
  sections: [
    {
      heading: 'I. Bề mặt trao đổi khí và các hình thức hô hấp',
      paragraphs: [
        'Hô hấp ngoài là quá trình trao đổi O₂ và CO₂ giữa cơ thể với môi trường qua bề mặt trao đổi khí. Bề mặt này hiệu quả khi mỏng, luôn ẩm để khí hoà tan, diện tích lớn, có nhiều mao mạch và duy trì chênh lệch nồng độ O₂, CO₂ để khí khuếch tán liên tục.',
      ],
      bulletPoints: [
        'Qua bề mặt cơ thể: giun đất, động vật đơn bào – da mỏng, ẩm, giàu mao mạch; cơ thể nhỏ hoặc dẹp nên O₂ khuếch tán đủ sâu.',
        'Qua mang: cá, tôm, cua – mang gồm nhiều lá mang, phiến mang mỏng, giàu mao mạch, diện tích lớn, lấy O₂ hoà tan trong nước.',
        'Qua hệ thống ống khí: côn trùng – lỗ thở thông với mạng ống khí phân nhánh đến tận tế bào, đưa O₂ trực tiếp tới tế bào không cần máu vận chuyển.',
        'Qua phổi: động vật trên cạn (ếch, bò sát, chim, thú, người) – phổi chứa nhiều phế nang làm diện tích trao đổi khí rất lớn.',
      ],
    },
    {
      heading: 'II. Thông khí ở cá và chim',
      bulletPoints: [
        'Cá: miệng và nắp mang phối hợp bơm nước chảy một chiều qua mang. Máu trong mao mạch phiến mang chảy ngược chiều với dòng nước (cơ chế dòng ngược), nên suốt dọc phiến mang máu luôn gặp nước giàu O₂ hơn, lấy được tối đa O₂ hoà tan ít ỏi trong nước.',
        'Chim: phổi nhỏ nhưng có hệ thống túi khí thông với phổi. Khi hít vào và thở ra, không khí đều đi một chiều qua phổi, phế nang luôn nhận khí giàu O₂ kể cả lúc thở ra – đáp ứng nhu cầu năng lượng rất cao khi bay.',
      ],
    },
    {
      heading: 'III. Hô hấp ở người – thông khí và trao đổi khí ở phế nang',
      paragraphs: [
        'Đường dẫn khí gồm mũi, hầu, thanh quản, khí quản, phế quản phân nhánh vào hai phổi, tận cùng là hàng trăm triệu phế nang bao quanh bởi mạng mao mạch dày đặc. Thành phế nang và thành mao mạch đều rất mỏng, ẩm, nên O₂ khuếch tán từ phế nang vào máu, CO₂ khuếch tán ngược lại theo chênh lệch nồng độ.',
      ],
      bulletPoints: [
        'Hít vào: cơ hoành co, hạ xuống; cơ liên sườn ngoài co nâng xương sườn, lồng ngực mở rộng, áp suất phổi giảm, không khí tràn vào.',
        'Thở ra thường: cơ hoành và cơ liên sườn giãn, lồng ngực thu hẹp, áp suất phổi tăng, không khí bị đẩy ra; thở ra gắng sức có thêm cơ bụng tham gia.',
        'O₂ trong máu gắn với haemoglobin của hồng cầu vận chuyển tới tế bào; CO₂ từ tế bào theo máu về phổi thải ra ngoài.',
      ],
      highlightBox: 'Phế nang là bề mặt trao đổi khí điển hình: mỏng, ẩm, diện tích khổng lồ, ôm sát mao mạch – O₂ và CO₂ chỉ cần khuếch tán qua hai lớp tế bào rất mỏng.',
    },
    {
      heading: 'IV. Điều hoà hô hấp và bảo vệ hệ hô hấp',
      bulletPoints: [
        'Trung khu hô hấp ở hành não tự phát nhịp thở. Khi vận động mạnh, CO₂ trong máu tăng làm pH máu giảm, thụ thể hoá học kích thích trung khu hô hấp tăng nhịp và độ sâu thở để thải CO₂, lấy thêm O₂.',
        'Luyện tập thể thao đều đặn làm tăng dung tích sống của phổi, tăng hiệu quả thông khí và sức bền của cơ hô hấp.',
        'Khói thuốc lá, bụi mịn, khí độc phá huỷ lông chuyển, phế nang, gây viêm phế quản, hen, ung thư phổi; cần tránh hút thuốc, đeo khẩu trang nơi bụi, giữ không khí trong lành.',
      ],
    },
  ],
  core: [
    'Bề mặt trao đổi khí hiệu quả phải mỏng, ẩm, diện tích lớn, giàu mao mạch, duy trì chênh lệch nồng độ khí.',
    'Giun đất hô hấp qua da; cá qua mang với dòng ngược; côn trùng qua hệ thống ống khí tới tận tế bào; động vật trên cạn qua phổi.',
    'Chim có túi khí giúp không khí đi một chiều qua phổi, trao đổi khí cả khi hít vào và thở ra.',
    'Người thông khí nhờ cơ hoành, cơ liên sườn thay đổi thể tích lồng ngực; O₂, CO₂ khuếch tán qua thành phế nang – mao mạch.',
    'CO₂ tăng, pH máu giảm kích thích trung khu hô hấp ở hành não tăng nhịp và độ sâu thở.',
  ],
  mcq: [
    ['Bề mặt trao đổi khí hiệu quả cần đặc điểm nào?', ['dày và khô', 'mỏng, ẩm, diện tích lớn, giàu mao mạch', 'cứng và ít mạch máu', 'chỉ cần diện tích nhỏ'], 1, 'Mỏng, ẩm, lớn, giàu mao mạch giúp khí khuếch tán nhanh.'],
    ['Giun đất hô hấp chủ yếu qua', ['mang', 'bề mặt cơ thể (da ẩm)', 'phổi', 'ống khí'], 1, 'Da giun đất mỏng, ẩm, giàu mao mạch.'],
    ['Cơ chế dòng ngược ở mang cá giúp', ['nước chảy hai chiều', 'máu luôn gặp nước giàu O₂ hơn, lấy tối đa O₂', 'cá không cần mở miệng', 'CO₂ đi vào máu'], 1, 'Máu và nước chảy ngược chiều nhau qua phiến mang.'],
    ['Côn trùng đưa O₂ tới tế bào bằng', ['máu chứa haemoglobin', 'hệ thống ống khí phân nhánh tới tận tế bào', 'phế nang', 'mang trong'], 1, 'Ống khí dẫn khí trực tiếp đến tế bào.'],
    ['Túi khí ở chim có vai trò', ['trao đổi khí chính', 'giúp không khí đi một chiều qua phổi cả khi hít vào và thở ra', 'lọc bụi', 'tạo tiếng hót'], 1, 'Túi khí bơm khí một chiều qua phổi chim.'],
    ['Khi hít vào, cơ hoành', ['giãn, nâng lên', 'co, hạ xuống làm lồng ngực mở rộng', 'không hoạt động', 'đẩy khí ra ngoài'], 1, 'Cơ hoành co hạ xuống, áp suất phổi giảm, khí tràn vào.'],
    ['Trao đổi khí ở phế nang diễn ra theo cơ chế', ['vận chuyển chủ động', 'khuếch tán theo chênh lệch nồng độ', 'thực bào', 'thẩm thấu'], 1, 'O₂ vào máu, CO₂ ra phế nang do chênh lệch nồng độ.'],
    ['O₂ trong máu được vận chuyển chủ yếu nhờ', ['huyết tương hoà tan', 'haemoglobin trong hồng cầu', 'bạch cầu', 'tiểu cầu'], 1, 'Haemoglobin gắn và chở O₂ tới tế bào.'],
    ['Khi chạy nhanh, nhịp thở tăng chủ yếu do', ['O₂ máu tăng', 'CO₂ máu tăng làm pH giảm, kích thích trung khu hô hấp', 'nhiệt độ da giảm', 'huyết áp giảm'], 1, 'Thụ thể hoá học cảm nhận CO₂/pH và tăng thông khí.'],
    ['Trung khu hô hấp nằm ở', ['tiểu não', 'hành não', 'tuỷ sống', 'vỏ não'], 1, 'Hành não phát nhịp thở và điều hoà hô hấp.'],
  ],
  tf: [
    ['Máu trong phiến mang cá chảy cùng chiều với dòng nước.', false, 'Máu chảy ngược chiều dòng nước – cơ chế dòng ngược.'],
    ['Ở chim, trao đổi khí ở phổi diễn ra cả khi hít vào và thở ra.', true, 'Túi khí giúp khí đi một chiều qua phổi liên tục.'],
    ['Thành phế nang dày để bảo vệ phổi khỏi bụi.', false, 'Thành phế nang rất mỏng để khí khuếch tán nhanh.'],
    ['CO₂ trong máu tăng kích thích tăng nhịp và độ sâu thở.', true, 'CO₂ tăng, pH giảm kích thích trung khu hô hấp.'],
  ],
  terms: [
    ['respiration', 'hô hấp', '/ˌrespəˈreɪʃn/', 'The exchange of oxygen and carbon dioxide between the body and environment.', 'Sự trao đổi O₂ và CO₂ giữa cơ thể với môi trường.', 'Respiration supplies oxygen to cells.'],
    ['gas exchange surface', 'bề mặt trao đổi khí', '/ɡæs ɪksˈtʃeɪndʒ ˈsɜːfɪs/', 'A thin, moist, large surface where gases diffuse.', 'Bề mặt mỏng, ẩm, diện tích lớn nơi khí khuếch tán.', 'Alveoli form a huge gas exchange surface.'],
    ['gill', 'mang', '/ɡɪl/', 'The respiratory organ of fish with many thin, blood-rich filaments.', 'Cơ quan hô hấp của cá với nhiều phiến mỏng giàu mao mạch.', 'Water flows over the gills of fish.'],
    ['countercurrent flow', 'dòng ngược (ở mang cá)', '/ˈkaʊntəkʌrənt fləʊ/', 'Blood and water flowing in opposite directions to maximise oxygen uptake.', 'Máu và nước chảy ngược chiều để lấy tối đa O₂.', 'Countercurrent flow makes fish gills efficient.'],
    ['tracheal system', 'hệ thống ống khí', '/trəˈkiːəl ˈsɪstəm/', 'Branching air tubes in insects delivering oxygen directly to cells.', 'Mạng ống khí phân nhánh ở côn trùng, đưa O₂ thẳng tới tế bào.', 'Insects breathe through a tracheal system.'],
    ['lung', 'phổi', '/lʌŋ/', 'The respiratory organ of land animals containing many alveoli.', 'Cơ quan hô hấp của động vật trên cạn, chứa nhiều phế nang.', 'Birds and mammals breathe with lungs.'],
    ['alveolus (alveoli)', 'phế nang', '/ælˈviːələs/', 'Tiny air sacs in lungs where gas exchange with blood occurs.', 'Túi khí nhỏ trong phổi, nơi trao đổi khí với máu.', 'Oxygen diffuses across the alveolus wall.'],
    ['air sac', 'túi khí (ở chim)', '/eə sæk/', 'Thin-walled sacs in birds that keep air flowing one way through lungs.', 'Túi thành mỏng ở chim giúp khí đi một chiều qua phổi.', 'Air sacs help birds breathe while flying.'],
    ['diaphragm', 'cơ hoành', '/ˈdaɪəfræm/', 'The muscle below the lungs that drives breathing in mammals.', 'Cơ dưới phổi điều khiển nhịp thở ở thú và người.', 'The diaphragm contracts during inhalation.'],
    ['ventilation', 'thông khí', '/ˌventɪˈleɪʃn/', 'Moving air or water over the gas exchange surface.', 'Sự đưa không khí hoặc nước qua bề mặt trao đổi khí.', 'Ventilation keeps the concentration gradient steep.'],
    ['diffusion', 'khuếch tán', '/dɪˈfjuːʒn/', 'Movement of molecules from high to low concentration.', 'Sự di chuyển phân tử từ nơi nồng độ cao đến thấp.', 'Gases move by diffusion in alveoli.'],
    ['haemoglobin', 'haemoglobin (huyết sắc tố)', '/ˌhiːməˈɡləʊbɪn/', 'The red pigment in red blood cells that carries oxygen.', 'Sắc tố đỏ trong hồng cầu, vận chuyển O₂.', 'Haemoglobin binds oxygen in the lungs.'],
  ],
  summaryEn: [
    'An efficient gas exchange surface is thin, moist, large, rich in capillaries and keeps a steep concentration gradient.',
    'Earthworms breathe through the skin, fish through gills with countercurrent flow, insects through a tracheal system, and land animals through lungs.',
    'Air sacs keep air flowing one way through bird lungs, so gas exchange occurs during both inhalation and exhalation.',
    'In humans the diaphragm and intercostal muscles ventilate the lungs; oxygen and carbon dioxide diffuse across alveolus and capillary walls.',
    'Rising CO₂ and falling blood pH stimulate the respiratory centre in the medulla to breathe faster and deeper.',
  ],
};
