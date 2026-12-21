import { LessonPack } from '../../bio10/types';

/** Sinh học 12 KNTT – Bài 31: Sinh quyển, khu sinh học và chu trình sinh – địa – hoá. */
export const bai31_12: LessonPack = {
  id: 'b12_bai31_sinh_quyen_khu_sinh_hoc_chu_trinh',
  grade: 12,
  lesson: 31,
  chapter: 'b12_chuong7',
  titleVi: 'Bài 31. Sinh quyển, khu sinh học và chu trình sinh – địa – hoá',
  titleEn: 'Biosphere, Biomes and Biogeochemical Cycles',
  pages: 'SGK Sinh học 12 – Bài 31',
  modelId: 'b12_m31_biosphere_biomes_cycles',
  descriptionVi: 'Sinh quyển là toàn bộ sự sống trên Trái Đất; các khu sinh học (biome) trên cạn và dưới nước phân bố theo khí hậu; chu trình sinh – địa – hoá của nước, carbon, nitrogen, phosphorus tuần hoàn vật chất giữa sinh vật và môi trường. Mô hình 3D Trái Đất với rừng mưa, sa mạc, đồng cỏ, lãnh nguyên và chu trình nước – carbon – nitrogen.',
  minutes: 45,
  objectives: [
    'Nêu được khái niệm sinh quyển và các khu sinh học chính trên cạn, dưới nước.',
    'Giải thích được sự phân bố khu sinh học theo nhiệt độ, lượng mưa.',
    'Trình bày được chu trình nước, carbon, nitrogen, phosphorus.',
    'Nêu được tác động của con người lên các chu trình và biện pháp giảm thiểu.',
  ],
  keyConcepts: ['Sinh quyển', 'Khu sinh học (biome)', 'Chu trình nước', 'Chu trình carbon', 'Chu trình nitrogen', 'Chu trình phosphorus'],
  sections: [
    {
      heading: 'I. Sinh quyển và khu sinh học',
      paragraphs: [
        'Sinh quyển là toàn bộ các hệ sinh thái trên Trái Đất, gồm mọi sinh vật sống trong đất, nước và không khí, là hệ sinh thái lớn nhất. Sinh quyển nhận năng lượng từ mặt trời, vật chất tuần hoàn trong các chu trình sinh – địa – hoá.',
        'Khu sinh học (biome) là hệ sinh thái lớn đặc trưng bởi khí hậu, thảm thực vật và động vật tiêu biểu. Trên cạn có rừng mưa nhiệt đới, rừng lá rộng ôn đới, rừng lá kim (taiga), đồng cỏ, sa mạc, lãnh nguyên (tundra). Dưới nước có biển, sông, hồ, vùng ven biển, rạn san hô. Nhiệt độ và lượng mưa quyết định biome: nóng ẩm quanh năm là rừng mưa, khô hạn là sa mạc, lạnh giá là lãnh nguyên.',
      ],
      bulletPoints: [
        'Rừng mưa nhiệt đới: nóng, mưa nhiều, đa dạng sinh học cao nhất.',
        'Sa mạc: mưa rất ít, sinh vật chịu hạn; đồng cỏ: mưa trung bình, cỏ ưu thế, thú ăn cỏ.',
        'Taiga: rừng lá kim vùng lạnh; tundra: lạnh nhất, cây thấp, đất đóng băng vĩnh cửu.',
      ],
    },
    {
      heading: 'II. Chu trình sinh – địa – hoá và chu trình nước',
      paragraphs: [
        'Chu trình sinh – địa – hoá là sự tuần hoàn của vật chất giữa môi trường vô sinh và sinh vật: chất được sinh vật hấp thụ, truyền qua lưới thức ăn, phân giải trả lại môi trường rồi tái sử dụng. Khác năng lượng một chiều, vật chất tuần hoàn nên Trái Đất duy trì sự sống lâu dài.',
        'Chu trình nước: nước biển, hồ, sông bốc hơi, cây thoát hơi nước; hơi nước ngưng tụ thành mây, mưa xuống đất, thấm vào đất, chảy ra sông biển. Rừng giữ nước, điều hoà chu trình nước; phá rừng gây lũ, hạn.',
      ],
    },
    {
      heading: 'III. Chu trình carbon và nitrogen',
      paragraphs: [
        'Chu trình carbon: CO₂ trong khí quyển được cây quang hợp cố định thành chất hữu cơ, truyền qua chuỗi thức ăn; hô hấp của sinh vật, phân giải và đốt nhiên liệu hoá thạch trả CO₂ lại khí quyển. Đốt than, dầu, khí và phá rừng làm CO₂ tăng, gây hiệu ứng nhà kính, biến đổi khí hậu.',
        'Chu trình nitrogen: N₂ khí quyển được vi khuẩn cố định đạm (trong rễ họ Đậu, đất) chuyển thành hợp chất đạm cây hấp thụ; động vật ăn cây lấy đạm; phân giải trả amoni, vi khuẩn nitrat hoá tạo nitrat cho cây, vi khuẩn phản nitrat hoá trả N₂ về khí quyển. Bón phân đạm quá mức gây phú dưỡng ao hồ.',
      ],
      highlightBox: 'Quang hợp lấy CO₂, hô hấp và đốt nhiên liệu thải CO₂: cân bằng carbon quyết định khí hậu Trái Đất.',
    },
    {
      heading: 'IV. Chu trình phosphorus và vai trò con người',
      paragraphs: [
        'Phosphorus không có pha khí đáng kể: đá chứa phosphate phong hoá vào đất, nước; cây hấp thụ, truyền qua chuỗi thức ăn, phân giải trả lại đất, một phần lắng xuống trầm tích biển rất lâu. Khai thác phosphate làm phân bón, nước thải chứa phosphate gây phú dưỡng, tảo nở hoa, thiếu oxy giết cá.',
        'Con người tác động mạnh mọi chu trình: phát thải khí nhà kính, phá rừng, bón phân, xả thải. Giảm phát thải, trồng rừng, dùng phân bón hợp lí, xử lí nước thải là cách giữ cân bằng sinh quyển.',
      ],
    },
  ],
  core: [
    'Sinh quyển là toàn bộ hệ sinh thái Trái Đất; biome phân bố theo nhiệt độ, lượng mưa.',
    'Vật chất tuần hoàn qua chu trình sinh – địa – hoá; năng lượng một chiều từ mặt trời.',
    'Chu trình nước: bốc hơi – ngưng tụ – mưa – thấm, chảy; rừng điều hoà nước.',
    'Carbon: quang hợp cố định CO₂, hô hấp/đốt nhiên liệu thải CO₂; tăng CO₂ gây hiệu ứng nhà kính.',
    'Nitrogen nhờ vi khuẩn cố định, nitrat, phản nitrat; phosphorus từ đá, không pha khí, gây phú dưỡng nếu thừa.',
  ],
  mcq: [
    ['Sinh quyển là', ['một khu rừng lớn', 'toàn bộ hệ sinh thái và sự sống trên Trái Đất', 'chỉ đại dương', 'lớp khí quyển'], 1, 'Hệ sinh thái lớn nhất của Trái Đất.'],
    ['Khu sinh học (biome) được đặc trưng bởi', ['một loài duy nhất', 'khí hậu, thảm thực vật và động vật tiêu biểu', 'chỉ nhiệt độ', 'chỉ lượng mưa'], 1, 'Biome là hệ sinh thái lớn theo khí hậu.'],
    ['Rừng mưa nhiệt đới hình thành ở vùng', ['lạnh, khô', 'nóng, mưa nhiều quanh năm', 'mưa rất ít', 'đất đóng băng'], 1, 'Nóng ẩm cho đa dạng cao nhất.'],
    ['Lãnh nguyên (tundra) có đặc điểm', ['cây gỗ cao, nóng ẩm', 'lạnh nhất, cây thấp, đất đóng băng vĩnh cửu', 'mưa nhiều nhất', 'toàn cát'], 1, 'Vùng cực lạnh giá.'],
    ['Trong chu trình nước, cây tham gia bằng', ['quang hợp', 'thoát hơi nước qua lá', 'cố định đạm', 'phân giải'], 1, 'Thoát hơi nước đưa nước vào khí quyển.'],
    ['CO₂ được cố định vào chất hữu cơ nhờ', ['hô hấp', 'quang hợp của thực vật, tảo', 'đốt nhiên liệu', 'phân giải'], 1, 'Quang hợp lấy CO₂.'],
    ['Đốt nhiên liệu hoá thạch và phá rừng làm', ['CO₂ khí quyển giảm', 'CO₂ tăng, hiệu ứng nhà kính, biến đổi khí hậu', 'oxy tăng mạnh', 'mưa đều khắp nơi'], 1, 'Mất cân bằng chu trình carbon.'],
    ['Vi khuẩn cố định đạm có vai trò', ['thải CO₂', 'chuyển N₂ thành hợp chất đạm cây hấp thụ được', 'tạo mưa', 'phân giải đá'], 1, 'Cây không dùng trực tiếp N₂ khí quyển.'],
    ['Chu trình phosphorus khác carbon, nitrogen ở chỗ', ['có pha khí lớn', 'không có pha khí đáng kể, nguồn từ đá', 'không qua sinh vật', 'chỉ trong biển'], 1, 'Phosphate từ phong hoá đá.'],
    ['Bón phân, xả thải chứa đạm, phosphate quá mức gây', ['nước trong hơn', 'phú dưỡng, tảo nở hoa, thiếu oxy', 'cá tăng vô hạn', 'đất màu mỡ mãi'], 1, 'Phú dưỡng giết sinh vật thuỷ sinh.'],
  ],
  tf: [
    ['Vật chất tuần hoàn trong sinh quyển, năng lượng đi một chiều từ mặt trời.', true, 'Nguyên lí cơ bản của sinh quyển.'],
    ['Sa mạc là biome mưa nhiều, đa dạng cao nhất.', false, 'Sa mạc mưa ít; rừng mưa đa dạng cao nhất.'],
    ['Cây trồng hấp thụ trực tiếp N₂ từ khí quyển.', false, 'Cần vi khuẩn cố định đạm chuyển hoá.'],
    ['Trồng rừng giúp cân bằng chu trình nước và carbon.', true, 'Rừng giữ nước, hấp thụ CO₂.'],
  ],
  terms: [
    ['biosphere', 'sinh quyển', '/ˈbaɪəʊsfɪə/', 'All ecosystems and life on Earth.', 'Toàn bộ hệ sinh thái và sự sống trên Trái Đất.', 'The biosphere depends on sunlight.'],
    ['biome', 'khu sinh học', '/ˈbaɪəʊm/', 'A large ecosystem characterised by climate and typical organisms.', 'Hệ sinh thái lớn đặc trưng bởi khí hậu, sinh vật tiêu biểu.', 'Deserts are a dry biome.'],
    ['rainforest', 'rừng mưa nhiệt đới', '/ˈreɪnfɒrɪst/', 'A hot, wet forest with very high biodiversity.', 'Rừng nóng ẩm, đa dạng sinh học rất cao.', 'Rainforests store much carbon.'],
    ['desert', 'sa mạc', '/ˈdezət/', 'A biome with very little rainfall.', 'Khu sinh học mưa rất ít.', 'Cacti live in the desert.'],
    ['grassland', 'đồng cỏ', '/ˈɡrɑːslænd/', 'A biome dominated by grasses with moderate rainfall.', 'Khu sinh học cỏ ưu thế, mưa trung bình.', 'Grasslands support grazing animals.'],
    ['tundra', 'lãnh nguyên', '/ˈtʌndrə/', 'A cold biome with low plants and permafrost.', 'Khu sinh học lạnh, cây thấp, đất đóng băng.', 'Tundra plants are short.'],
    ['biogeochemical cycle', 'chu trình sinh – địa – hoá', '/ˌbaɪəʊˌdʒiːəʊˈkemɪkl ˈsaɪkl/', 'Circulation of matter between living organisms and the environment.', 'Tuần hoàn vật chất giữa sinh vật và môi trường.', 'Carbon follows a biogeochemical cycle.'],
    ['water cycle', 'chu trình nước', '/ˈwɔːtə ˈsaɪkl/', 'Evaporation, condensation and precipitation of water.', 'Bốc hơi, ngưng tụ, mưa của nước.', 'Forests regulate the water cycle.'],
    ['carbon cycle', 'chu trình carbon', '/ˈkɑːbən ˈsaɪkl/', 'Movement of carbon between air, organisms and Earth.', 'Di chuyển carbon giữa khí quyển, sinh vật, Trái Đất.', 'Photosynthesis drives the carbon cycle.'],
    ['nitrogen fixation', 'cố định đạm', '/ˈnaɪtrədʒən fɪkˈseɪʃn/', 'Conversion of nitrogen gas into compounds plants can use.', 'Chuyển N₂ thành hợp chất đạm cây dùng được.', 'Bacteria perform nitrogen fixation.'],
    ['greenhouse effect', 'hiệu ứng nhà kính', '/ˈɡriːnhaʊs ɪˈfekt/', 'Warming of Earth by gases trapping heat in the atmosphere.', 'Trái Đất nóng lên do khí giữ nhiệt trong khí quyển.', 'Extra CO₂ strengthens the greenhouse effect.'],
    ['eutrophication', 'phú dưỡng', '/juːˌtrɒfɪˈkeɪʃn/', 'Nutrient enrichment causing algal blooms and oxygen loss.', 'Thừa dinh dưỡng gây tảo nở hoa, thiếu oxy.', 'Fertiliser runoff causes eutrophication.'],
  ],
  summaryEn: [
    'The biosphere is all ecosystems on Earth; biomes are distributed by temperature and rainfall.',
    'Matter cycles through biogeochemical cycles while energy flows one way from the Sun.',
    'The water cycle involves evaporation, condensation, rain and runoff, regulated by forests.',
    'Photosynthesis fixes CO₂ while respiration and fossil fuels release it; excess CO₂ warms Earth.',
    'Nitrogen depends on fixing bacteria, phosphorus comes from rock, and excess nutrients cause eutrophication.',
  ],
};
