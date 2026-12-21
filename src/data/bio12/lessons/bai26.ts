import { LessonPack } from '../../bio10/types';

/** Sinh học 12 KNTT – Bài 26: Quần xã sinh vật. */
export const bai26_12: LessonPack = {
  id: 'b12_bai26_quan_xa_sinh_vat',
  grade: 12,
  lesson: 26,
  chapter: 'b12_chuong7',
  titleVi: 'Bài 26. Quần xã sinh vật',
  titleEn: 'Biological Communities',
  pages: 'SGK Sinh học 12 – Bài 26',
  modelId: 'b12_m26_community',
  descriptionVi: 'Quần xã sinh vật và các đặc trưng: thành phần loài, loài ưu thế, loài đặc trưng, loài chủ chốt, độ đa dạng và cấu trúc phân tầng; quan hệ hỗ trợ và đối kháng giữa các loài, hiện tượng khống chế sinh học. Mô hình 3D rừng phân tầng với cây ưu thế, chim, ong thụ phấn, rắn – chuột và nấm.',
  minutes: 45,
  objectives: [
    'Nêu được khái niệm quần xã và phân biệt quần xã với quần thể.',
    'Trình bày được đặc trưng thành phần loài, độ đa dạng và cấu trúc phân tầng của quần xã.',
    'Phân biệt được quan hệ hỗ trợ và đối kháng giữa các loài trong quần xã.',
    'Giải thích được khống chế sinh học và ứng dụng trong nông nghiệp.',
  ],
  keyConcepts: ['Quần xã', 'Loài ưu thế – đặc trưng – chủ chốt', 'Độ đa dạng', 'Phân tầng', 'Quan hệ giữa loài', 'Khống chế sinh học'],
  sections: [
    {
      heading: 'I. Quần xã và đặc trưng thành phần loài',
      paragraphs: [
        'Quần xã sinh vật là tập hợp các quần thể thuộc nhiều loài khác nhau, cùng sống trong một khoảng không gian xác định, vào một thời điểm nhất định, có quan hệ gắn bó với nhau như một thể thống nhất. Quần xã có cấu trúc và chức năng riêng, không phải phép cộng đơn giản các quần thể.',
        'Thành phần loài thể hiện qua số lượng loài và số cá thể mỗi loài. Loài ưu thế có số lượng, sinh khối lớn, vai trò quyết định (cây họ Dầu trong rừng). Loài đặc trưng chỉ có hoặc tiêu biểu cho quần xã (cây tràm ở U Minh). Loài chủ chốt tuy số lượng ít nhưng ảnh hưởng lớn, mất nó quần xã biến đổi mạnh (sao biển ăn trai ở bờ đá, hải ly xây đập).',
      ],
      bulletPoints: [
        'Độ đa dạng: quần xã càng nhiều loài, số cá thể mỗi loài càng cân bằng thì đa dạng càng cao, càng ổn định.',
        'Quần xã vùng nhiệt đới đa dạng hơn vùng ôn đới, cực đới do điều kiện thuận lợi.',
      ],
    },
    {
      heading: 'II. Cấu trúc của quần xã',
      paragraphs: [
        'Phân bố theo chiều thẳng đứng tạo phân tầng: rừng mưa nhiệt đới có tầng vượt tán, tầng tán chính, tầng dưới tán, tầng cây bụi, tầng thảm tươi; mỗi tầng có điều kiện ánh sáng, độ ẩm riêng và nhóm loài thích nghi. Phân bố theo chiều ngang: loài tập trung nơi điều kiện thuận lợi như ven bờ, vùng nước nông – sâu. Phân tầng giúp tận dụng nguồn sống, giảm cạnh tranh.',
      ],
    },
    {
      heading: 'III. Quan hệ giữa các loài trong quần xã',
      bulletPoints: [
        'Cộng sinh: hai loài cùng có lợi, gắn bó chặt (địa y = nấm + tảo; vi khuẩn cố định đạm trong rễ họ Đậu).',
        'Hợp tác: cùng có lợi nhưng không bắt buộc (chim sáo bắt ve trên lưng trâu).',
        'Hội sinh: một loài có lợi, loài kia không lợi không hại (cây phong lan bám thân cây gỗ, cá ép bám cá lớn).',
        'Cạnh tranh khác loài: tranh thức ăn, nơi ở; loài mạnh thắng, loài yếu bị loại hoặc phân li ổ sinh thái.',
        'Kí sinh – vật chủ: kí sinh lấy dinh dưỡng từ vật chủ, làm vật chủ yếu dần (giun sán, dây tơ hồng).',
        'Sinh vật ăn sinh vật khác: vật ăn thịt – con mồi, động vật ăn thực vật – cây; ức chế cảm nhiễm: loài này tiết chất kìm hãm loài khác (cây tỏi tiết chất ức chế vi khuẩn).',
      ],
    },
    {
      heading: 'IV. Khống chế sinh học và cân bằng quần xã',
      paragraphs: [
        'Khống chế sinh học là hiện tượng số lượng cá thể của loài này bị số lượng cá thể của loài khác kìm hãm, giữ quần xã ở trạng thái cân bằng: chuột tăng thì rắn, cú tăng theo, chuột giảm trở lại. Con người ứng dụng khống chế sinh học bằng thiên địch diệt sâu hại (ong mắt đỏ kí sinh trứng sâu, cá ăn bọ gậy), giảm thuốc trừ sâu, bảo vệ môi trường.',
        'Quần xã ổn định khi các quan hệ cân bằng; khai thác quá mức loài ưu thế, du nhập loài ngoại lai xâm hại hoặc phá sinh cảnh làm quần xã suy thoái, mất đa dạng.',
      ],
      highlightBox: 'Ứng dụng: dùng thiên địch thay thuốc hoá học là biện pháp phòng trừ sâu hại an toàn, bền vững.',
    },
  ],
  core: [
    'Quần xã là tập hợp nhiều quần thể khác loài cùng nơi, cùng thời điểm, gắn bó thống nhất.',
    'Loài ưu thế quyết định cấu trúc; loài đặc trưng tiêu biểu; loài chủ chốt ít nhưng ảnh hưởng lớn.',
    'Độ đa dạng cao, phân tầng rõ giúp quần xã tận dụng nguồn sống và ổn định.',
    'Quan hệ hỗ trợ: cộng sinh, hợp tác, hội sinh; đối kháng: cạnh tranh, kí sinh, ăn thịt, ức chế cảm nhiễm.',
    'Khống chế sinh học giữ cân bằng quần xã, ứng dụng thiên địch diệt sâu hại.',
  ],
  mcq: [
    ['Quần xã sinh vật là tập hợp', ['cá thể cùng loài', 'các quần thể khác loài cùng nơi, cùng thời điểm, gắn bó với nhau', 'mọi loài trên Trái Đất', 'sinh vật và môi trường vô sinh'], 1, 'Quần xã gồm nhiều quần thể khác loài.'],
    ['Loài ưu thế trong quần xã là loài', ['chỉ có một cá thể', 'số lượng, sinh khối lớn, vai trò quyết định', 'luôn là động vật ăn thịt', 'không ảnh hưởng quần xã'], 1, 'Loài ưu thế chi phối cấu trúc quần xã.'],
    ['Loài chủ chốt có đặc điểm', ['số lượng rất lớn', 'số lượng ít nhưng ảnh hưởng lớn tới quần xã', 'chỉ sống dưới nước', 'không quan hệ loài khác'], 1, 'Mất loài chủ chốt quần xã biến đổi mạnh.'],
    ['Phân tầng trong rừng mưa nhiệt đới giúp', ['tăng cạnh tranh', 'tận dụng ánh sáng, nguồn sống, giảm cạnh tranh', 'loại bỏ loài yếu', 'ngăn quang hợp'], 1, 'Mỗi tầng loài thích nghi điều kiện riêng.'],
    ['Địa y gồm nấm và tảo sống cùng nhau là quan hệ', ['kí sinh', 'cộng sinh', 'cạnh tranh', 'hội sinh'], 1, 'Hai bên cùng có lợi, gắn bó chặt.'],
    ['Cây phong lan bám thân cây gỗ lấy chỗ ở, cây gỗ không lợi không hại là', ['cộng sinh', 'hợp tác', 'hội sinh', 'kí sinh'], 2, 'Một bên có lợi, bên kia trung tính.'],
    ['Giun sán sống trong ruột người lấy dinh dưỡng là quan hệ', ['hội sinh', 'kí sinh – vật chủ', 'hợp tác', 'cộng sinh'], 1, 'Kí sinh gây hại cho vật chủ.'],
    ['Khống chế sinh học là hiện tượng', ['loài này kìm hãm số lượng loài khác, giữ cân bằng quần xã', 'con người diệt mọi sâu hại', 'quần xã không thay đổi', 'loài ngoại lai xâm hại'], 0, 'Ví dụ rắn kìm hãm chuột.'],
    ['Ứng dụng khống chế sinh học trong nông nghiệp là', ['phun nhiều thuốc trừ sâu', 'dùng thiên địch diệt sâu hại', 'đốt đồng ruộng', 'trồng một loài duy nhất'], 1, 'Thiên địch an toàn, bền vững.'],
    ['Quần xã đa dạng cao thường', ['kém ổn định', 'ổn định hơn trước biến động', 'chỉ có một loài', 'không có quan hệ giữa loài'], 1, 'Nhiều loài thay thế nhau khi biến động.'],
  ],
  tf: [
    ['Quần xã chỉ gồm các cá thể cùng một loài.', false, 'Quần xã gồm nhiều loài khác nhau.'],
    ['Loài đặc trưng là loài tiêu biểu cho một quần xã nhất định.', true, 'Ví dụ cây tràm ở rừng U Minh.'],
    ['Trong quan hệ hội sinh, cả hai loài đều có lợi rõ rệt.', false, 'Một loài có lợi, loài kia không lợi không hại.'],
    ['Du nhập loài ngoại lai xâm hại có thể làm suy thoái quần xã bản địa.', true, 'Loài ngoại lai cạnh tranh, ăn thịt loài bản địa.'],
  ],
  terms: [
    ['community', 'quần xã', '/kəˈmjuːnəti/', 'All the populations of different species living together in an area.', 'Tập hợp các quần thể khác loài cùng sống trong một khu vực.', 'A forest community has many species.'],
    ['dominant species', 'loài ưu thế', '/ˈdɒmɪnənt ˈspiːʃiːz/', 'A species with large numbers or biomass that shapes the community.', 'Loài số lượng, sinh khối lớn, quyết định cấu trúc quần xã.', 'Dipterocarps are dominant species here.'],
    ['characteristic species', 'loài đặc trưng', '/ˌkærəktəˈrɪstɪk ˈspiːʃiːz/', 'A species typical of a particular community.', 'Loài tiêu biểu cho một quần xã nhất định.', 'Melaleuca is a characteristic species of U Minh.'],
    ['keystone species', 'loài chủ chốt', '/ˈkiːstəʊn ˈspiːʃiːz/', 'A species with a large effect on its community despite low numbers.', 'Loài ít số lượng nhưng ảnh hưởng lớn tới quần xã.', 'Sea stars can be keystone species.'],
    ['species diversity', 'độ đa dạng loài', '/ˈspiːʃiːz daɪˈvɜːsəti/', 'The variety of species and their relative abundance.', 'Sự phong phú loài và tỉ lệ cá thể mỗi loài.', 'Tropical forests have high species diversity.'],
    ['stratification', 'phân tầng', '/ˌstrætɪfɪˈkeɪʃn/', 'Vertical layering of species in a community.', 'Sự phân bố loài theo tầng chiều thẳng đứng.', 'Stratification is clear in rainforests.'],
    ['mutualism', 'cộng sinh', '/ˈmjuːtʃuəlɪzəm/', 'A relationship where both species benefit closely.', 'Quan hệ hai loài cùng có lợi, gắn bó chặt.', 'Lichens show mutualism.'],
    ['commensalism', 'hội sinh', '/kəˈmensəlɪzəm/', 'A relationship where one species benefits and the other is unaffected.', 'Quan hệ một loài có lợi, loài kia không lợi không hại.', 'Orchids on trees show commensalism.'],
    ['parasitism', 'kí sinh', '/ˈpærəsɪtɪzəm/', 'A relationship where one organism lives on or in a host and harms it.', 'Quan hệ sinh vật sống nhờ, gây hại cho vật chủ.', 'Tapeworms show parasitism.'],
    ['predation', 'sinh vật ăn sinh vật khác', '/prɪˈdeɪʃn/', 'One organism hunting and eating another.', 'Sinh vật này săn bắt, ăn sinh vật khác.', 'Predation controls prey numbers.'],
    ['biological control', 'khống chế sinh học', '/ˌbaɪəˈlɒdʒɪkl kənˈtrəʊl/', 'Using natural enemies to limit pest populations.', 'Dùng thiên địch kìm hãm số lượng sâu hại.', 'Biological control reduces pesticide use.'],
    ['invasive species', 'loài ngoại lai xâm hại', '/ɪnˈveɪsɪv ˈspiːʃiːz/', 'A non-native species that spreads and harms native communities.', 'Loài không bản địa lan rộng, gây hại quần xã bản địa.', 'Invasive species threaten biodiversity.'],
  ],
  summaryEn: [
    'A community consists of populations of different species living together and interacting.',
    'Dominant species shape structure, characteristic species typify a community, and keystone species have outsized effects.',
    'High diversity and clear stratification help communities use resources and stay stable.',
    'Interactions include mutualism, cooperation and commensalism, versus competition, parasitism and predation.',
    'Biological control keeps communities balanced and is applied using natural enemies against pests.',
  ],
};
