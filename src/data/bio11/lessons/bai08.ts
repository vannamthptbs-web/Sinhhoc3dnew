import { LessonPack } from '../../bio10/types';

/** Sinh học 11 KNTT – Bài 8. Trang SGK chưa đối chiếu chắc nên ghi thận trọng theo bài. */
export const bai08_11: LessonPack = {
  id: 'b11_bai08_dinh_duong_tieu_hoa',
  grade: 11,
  lesson: 8,
  chapter: 'b11_chuong1',
  titleVi: 'Bài 8. Dinh dưỡng và tiêu hoá ở động vật',
  titleEn: 'Nutrition and Digestion in Animals',
  pages: 'SGK Sinh học 11 – Bài 8',
  modelId: 'b11_m08_animal_digestion',
  descriptionVi: 'Dinh dưỡng ở động vật: nhu cầu chất dinh dưỡng, các hình thức tiêu hoá nội bào, túi tiêu hoá và ống tiêu hoá; quá trình tiêu hoá cơ học, hoá học nhờ enzyme, hấp thụ chất dinh dưỡng ở ruột non và thích nghi tiêu hoá ở động vật ăn thực vật, ăn thịt.',
  minutes: 45,
  objectives: [
    'Nêu được vai trò của chất dinh dưỡng và phân biệt được tiêu hoá nội bào, tiêu hoá trong túi tiêu hoá và trong ống tiêu hoá.',
    'Trình bày được cấu tạo ống tiêu hoá và tuyến tiêu hoá ở người; quá trình tiêu hoá cơ học và hoá học ở miệng, dạ dày, ruột non.',
    'Giải thích được sự hấp thụ chất dinh dưỡng ở ruột non nhờ lông nhung, vi nhung mao và hệ mao mạch, mạch bạch huyết.',
    'So sánh được thích nghi tiêu hoá của động vật ăn thực vật và ăn thịt; nêu ứng dụng dinh dưỡng hợp lí, phòng bệnh tiêu hoá.',
  ],
  keyConcepts: ['Tiêu hoá nội bào', 'Túi tiêu hoá', 'Ống tiêu hoá', 'Enzyme tiêu hoá', 'Lông nhung ruột non', 'Dạ dày bốn ngăn'],
  sections: [
    {
      heading: 'I. Dinh dưỡng và các hình thức tiêu hoá ở động vật',
      paragraphs: [
        'Động vật là sinh vật dị dưỡng: phải lấy thức ăn từ môi trường để cung cấp chất hữu cơ, năng lượng, vitamin và chất khoáng. Tiêu hoá là quá trình biến đổi thức ăn thành các chất dinh dưỡng đơn giản mà cơ thể hấp thụ được.',
        'Động vật đơn bào tiêu hoá nội bào: thức ăn được thực bào vào không bào tiêu hoá, lysosome tiết enzyme phân giải ngay trong tế bào. Ruột khoang và giun dẹp có túi tiêu hoá: thức ăn vào và chất thải ra cùng một lỗ miệng, enzyme được tiết vào túi để tiêu hoá ngoại bào một phần rồi tế bào thành túi thực bào tiêu hoá tiếp.',
        'Từ giun đất trở đi, động vật có ống tiêu hoá với miệng và hậu môn riêng: thức ăn di chuyển một chiều qua các bộ phận chuyên hoá (miệng → thực quản → dạ dày → ruột non → ruột già → hậu môn) cùng các tuyến tiêu hoá (tuyến nước bọt, gan, tuỵ), nên tiêu hoá hiệu quả hơn nhiều.',
      ],
    },
    {
      heading: 'II. Tiêu hoá ở người – miệng và dạ dày',
      bulletPoints: [
        'Miệng: răng, lưỡi nghiền, đảo trộn thức ăn (tiêu hoá cơ học); tuyến nước bọt tiết amylase phân giải một phần tinh bột chín thành đường maltose (tiêu hoá hoá học).',
        'Thực quản đẩy viên thức ăn xuống dạ dày nhờ nhu động. Dạ dày co bóp nhào trộn thức ăn với dịch vị chứa HCl và pepsin: HCl tạo môi trường acid, diệt vi khuẩn, hoạt hoá pepsin; pepsin phân giải protein thành các chuỗi peptide ngắn.',
        'Niêm mạc dạ dày được bảo vệ bởi lớp chất nhầy; thức ăn sau dạ dày thành dạng sệt (dưỡng trấp) được đưa từng đợt xuống ruột non.',
      ],
    },
    {
      heading: 'III. Tiêu hoá và hấp thụ ở ruột non',
      paragraphs: [
        'Ruột non là nơi tiêu hoá hoá học diễn ra triệt để và hấp thụ chất dinh dưỡng chủ yếu. Dịch tuỵ chứa amylase, lipase, trypsin; dịch mật từ gan không có enzyme nhưng nhũ tương hoá lipid thành giọt nhỏ để lipase phân giải; dịch ruột chứa các enzyme phân giải đường đôi, peptide thành chất đơn giản nhất.',
      ],
      bulletPoints: [
        'Tinh bột → maltose → glucose; protein → peptide → amino acid; lipid → acid béo + glycerol nhờ mật và lipase.',
        'Niêm mạc ruột non gấp nếp, có hàng triệu lông nhung, mỗi tế bào lông nhung lại có vi nhung mao, làm diện tích hấp thụ tăng lên rất lớn.',
        'Glucose, amino acid, vitamin tan trong nước, ion khoáng hấp thụ vào mao mạch máu trong lông nhung, theo tĩnh mạch cửa về gan; acid béo, glycerol và vitamin tan trong dầu vào mạch bạch huyết rồi mới về máu.',
        'Ruột già hấp thụ lại nước và ion khoáng, vi khuẩn cộng sinh tổng hợp một số vitamin, chất còn lại tạo phân thải qua hậu môn.',
      ],
      highlightBox: 'Ruột non vừa là “nhà máy” phân giải triệt để nhờ enzyme của tuỵ, gan, ruột, vừa là “cánh đồng” hấp thụ khổng lồ nhờ lông nhung và vi nhung mao.',
    },
    {
      heading: 'IV. Thích nghi tiêu hoá và ứng dụng',
      bulletPoints: [
        'Động vật ăn thịt: răng nanh, răng hàm sắc để xé, cắt thịt; dạ dày đơn, ruột ngắn vì thức ăn giàu dinh dưỡng, dễ tiêu.',
        'Động vật ăn thực vật: răng hàm phát triển để nghiền cỏ; trâu, bò có dạ dày bốn ngăn (dạ cỏ, dạ tổ ong, dạ lá sách, dạ múi khế), vi sinh vật trong dạ cỏ phân giải cellulose; thỏ, ngựa có manh tràng lớn chứa vi sinh vật tiêu hoá cellulose.',
        'Chim ăn hạt có diều chứa, làm mềm thức ăn và mề (dạ dày cơ) nghiền hạt nhờ các viên sỏi.',
        'Ứng dụng: ăn đủ chất, cân đối tỉ lệ protein – lipid – carbohydrate, nhiều rau xanh, uống đủ nước, ăn chậm nhai kĩ; phòng bệnh tiêu hoá bằng vệ sinh ăn uống, tránh lạm dụng rượu bia, thuốc lá.',
      ],
    },
  ],
  core: [
    'Động vật dị dưỡng, cần tiêu hoá thức ăn thành chất dinh dưỡng đơn giản để hấp thụ.',
    'Tiêu hoá nội bào ở động vật đơn bào; túi tiêu hoá ở ruột khoang, giun dẹp; ống tiêu hoá một chiều ở động vật bậc cao, hiệu quả nhất.',
    'Miệng nghiền và amylase phân giải tinh bột; dạ dày nhào trộn, HCl và pepsin phân giải protein.',
    'Ruột non tiêu hoá triệt để nhờ dịch tuỵ, dịch mật, dịch ruột và hấp thụ qua lông nhung, vi nhung mao vào máu và bạch huyết.',
    'Ăn thịt: răng sắc, ruột ngắn; ăn thực vật: răng hàm nghiền, dạ dày bốn ngăn hoặc manh tràng lớn nhờ vi sinh vật phân giải cellulose.',
  ],
  mcq: [
    ['Động vật đơn bào tiêu hoá thức ăn theo hình thức nào?', ['tiêu hoá trong ống tiêu hoá', 'tiêu hoá nội bào trong không bào tiêu hoá', 'tiêu hoá trong túi tiêu hoá', 'không tiêu hoá'], 1, 'Thức ăn được thực bào, lysosome tiết enzyme phân giải trong tế bào.'],
    ['Đặc điểm của túi tiêu hoá ở ruột khoang là', ['miệng và hậu môn riêng', 'thức ăn vào và chất thải ra cùng một lỗ', 'có dạ dày bốn ngăn', 'chỉ tiêu hoá cơ học'], 1, 'Túi tiêu hoá chỉ có một lỗ vừa là miệng vừa là hậu môn.'],
    ['Enzyme trong nước bọt phân giải chất nào?', ['protein', 'lipid', 'tinh bột chín', 'cellulose'], 2, 'Amylase nước bọt phân giải tinh bột chín thành maltose.'],
    ['HCl trong dịch vị dạ dày có vai trò', ['phân giải lipid', 'tạo môi trường acid, diệt khuẩn, hoạt hoá pepsin', 'nhũ tương hoá lipid', 'hấp thụ glucose'], 1, 'HCl hoạt hoá pepsinogen thành pepsin và diệt vi khuẩn.'],
    ['Pepsin ở dạ dày phân giải', ['tinh bột thành glucose', 'protein thành peptide ngắn', 'lipid thành acid béo', 'maltose thành glucose'], 1, 'Pepsin cắt protein thành các chuỗi peptide ngắn.'],
    ['Dịch mật giúp tiêu hoá lipid bằng cách', ['chứa lipase mạnh', 'nhũ tương hoá lipid thành giọt nhỏ', 'tạo môi trường acid', 'phân giải protein'], 1, 'Mật không có enzyme, chỉ nhũ tương hoá lipid để lipase tác dụng.'],
    ['Nơi hấp thụ chất dinh dưỡng chủ yếu là', ['dạ dày', 'ruột non', 'ruột già', 'thực quản'], 1, 'Ruột non có lông nhung, vi nhung mao làm diện tích hấp thụ rất lớn.'],
    ['Acid béo và glycerol sau hấp thụ đi vào', ['mao mạch máu', 'mạch bạch huyết', 'tĩnh mạch cửa ngay', 'ống dẫn mật'], 1, 'Sản phẩm tiêu hoá lipid vào mạch bạch huyết của lông nhung.'],
    ['Trâu, bò tiêu hoá được cellulose nhờ', ['pepsin trong dạ múi khế', 'vi sinh vật trong dạ cỏ', 'amylase nước bọt', 'dịch mật'], 1, 'Vi sinh vật dạ cỏ phân giải cellulose thành chất hấp thụ được.'],
    ['Động vật ăn thịt thường có ruột ngắn vì', ['thức ăn ít dinh dưỡng', 'thức ăn giàu dinh dưỡng, dễ tiêu hoá', 'phải chứa nhiều cỏ', 'không có dạ dày'], 1, 'Thịt giàu chất dinh dưỡng, dễ tiêu nên ruột không cần dài.'],
  ],
  tf: [
    ['Ống tiêu hoá có miệng và hậu môn riêng nên thức ăn di chuyển một chiều.', true, 'Thức ăn đi một chiều qua các bộ phận chuyên hoá.'],
    ['Dịch mật chứa enzyme lipase phân giải lipid.', false, 'Mật không có enzyme; lipase do tuỵ và ruột tiết.'],
    ['Lông nhung và vi nhung mao làm tăng diện tích hấp thụ của ruột non.', true, 'Diện tích hấp thụ tăng lên rất lớn nhờ các cấu trúc này.'],
    ['Thỏ tiêu hoá cellulose nhờ manh tràng lớn chứa vi sinh vật.', true, 'Manh tràng thỏ phát triển, vi sinh vật phân giải cellulose.'],
  ],
  terms: [
    ['nutrition', 'dinh dưỡng', '/njuˈtrɪʃn/', 'The process of taking in and using food substances for growth and energy.', 'Quá trình lấy và sử dụng chất dinh dưỡng cho sinh trưởng và năng lượng.', 'Animals need balanced nutrition.'],
    ['digestion', 'tiêu hoá', '/daɪˈdʒestʃən/', 'The breakdown of food into simple substances the body can absorb.', 'Sự phân giải thức ăn thành chất đơn giản cơ thể hấp thụ được.', 'Digestion begins in the mouth.'],
    ['intracellular digestion', 'tiêu hoá nội bào', '/ˌɪntrəˈseljələ daɪˈdʒestʃən/', 'Digestion of food inside cells, as in unicellular animals.', 'Tiêu hoá thức ăn bên trong tế bào, như ở động vật đơn bào.', 'Amoeba performs intracellular digestion.'],
    ['digestive tract', 'ống tiêu hoá', '/daɪˈdʒestɪv trækt/', 'The tube from mouth to anus where food is digested and absorbed.', 'Ống từ miệng đến hậu môn, nơi tiêu hoá và hấp thụ thức ăn.', 'Food moves one way along the digestive tract.'],
    ['saliva', 'nước bọt', '/səˈlaɪvə/', 'The fluid in the mouth containing amylase that digests starch.', 'Dịch trong miệng chứa amylase phân giải tinh bột.', 'Saliva moistens food and digests starch.'],
    ['stomach', 'dạ dày', '/ˈstʌmək/', 'The muscular organ where food is churned and protein digestion begins.', 'Cơ quan cơ nơi nhào trộn thức ăn và bắt đầu tiêu hoá protein.', 'Pepsin works in the stomach.'],
    ['enzyme', 'enzyme', '/ˈenzaɪm/', 'A protein that speeds up chemical reactions such as digestion.', 'Protein xúc tác các phản ứng hoá học như tiêu hoá.', 'Digestive enzymes break down food.'],
    ['small intestine', 'ruột non', '/smɔːl ɪnˈtestɪn/', 'The long tube where digestion is completed and nutrients are absorbed.', 'Ống dài nơi hoàn thành tiêu hoá và hấp thụ chất dinh dưỡng.', 'Most absorption occurs in the small intestine.'],
    ['villus (villi)', 'lông nhung ruột', '/ˈvɪləs/', 'Tiny finger-like projections of the small intestine that increase absorption area.', 'Nếp lồi nhỏ dạng ngón tay của ruột non, tăng diện tích hấp thụ.', 'Villi contain blood capillaries and lymph vessels.'],
    ['absorption', 'hấp thụ', '/əbˈzɔːpʃn/', 'The uptake of digested nutrients into blood or lymph.', 'Sự đưa chất dinh dưỡng đã tiêu hoá vào máu hoặc bạch huyết.', 'Absorption of glucose occurs in the villi.'],
    ['bile', 'dịch mật', '/baɪl/', 'A fluid from the liver that emulsifies fats into small droplets.', 'Dịch từ gan nhũ tương hoá lipid thành giọt nhỏ.', 'Bile emulsifies fat for lipase.'],
    ['cellulose', 'cellulose', '/ˈseljuləʊs/', 'The plant cell-wall carbohydrate digested by microbes in herbivores.', 'Carbohydrate thành tế bào thực vật, được vi sinh vật phân giải ở động vật ăn cỏ.', 'Microbes in the rumen digest cellulose.'],
  ],
  summaryEn: [
    'Animals are heterotrophs and must digest food into simple nutrients that can be absorbed.',
    'Digestion is intracellular in unicellular animals, in a digestive sac in cnidarians and flatworms, and in a one-way digestive tract in higher animals.',
    'In the mouth food is chewed and starch digestion begins; in the stomach HCl and pepsin start protein digestion.',
    'In the small intestine pancreatic juice, bile and intestinal juice complete digestion, and villi with microvilli absorb nutrients into blood and lymph.',
    'Carnivores have sharp teeth and a short gut; herbivores grind plants and rely on microbes in a four-chambered stomach or large caecum to digest cellulose.',
  ],
};
