import { LessonPack } from '../../bio10/types';

/** Sinh học 12 KNTT – Bài 13: Di truyền học người và di truyền y học. */
export const bai13_12: LessonPack = {
  id: 'b12_bai13_di_truyen_nguoi_y_hoc',
  grade: 12,
  lesson: 13,
  chapter: 'b12_chuong2',
  titleVi: 'Bài 13. Di truyền học người và di truyền y học',
  titleEn: 'Human Genetics and Medical Genetics',
  pages: 'SGK Sinh học 12 – Bài 13',
  modelId: 'b12_m13_human_medical_genetics',
  descriptionVi: 'Nghiên cứu di truyền người bằng phả hệ, phân tích bộ NST và xét nghiệm DNA vì không thể lai thử nghiệm như ở sinh vật khác. Di truyền y học ứng dụng tư vấn di truyền, sàng lọc trước sinh và sơ sinh, chẩn đoán và liệu pháp gene để phòng, phát hiện sớm và điều trị bệnh di truyền. Mô hình 3D minh hoạ phả hệ, karyotype, sàng lọc và vector liệu pháp gene.',
  minutes: 45,
  objectives: [
    'Trình bày được các phương pháp nghiên cứu di truyền người: phả hệ, tế bào học, phân tử và lí do không dùng phép lai thử nghiệm.',
    'Phân tích được phả hệ để xác định tính trạng trội/lặn, gene trên NST thường hay NST giới tính.',
    'Nêu được nguyên nhân, ví dụ bệnh di truyền do đột biến gene và đột biến NST ở người.',
    'Trình bày được vai trò của tư vấn di truyền, sàng lọc trước sinh/sơ sinh và liệu pháp gene trong di truyền y học.',
  ],
  keyConcepts: ['Phả hệ', 'Phân tích karyotype', 'Bệnh di truyền', 'Tư vấn di truyền', 'Sàng lọc trước sinh', 'Liệu pháp gene'],
  sections: [
    {
      heading: 'I. Phương pháp nghiên cứu di truyền người',
      paragraphs: [
        'Người sinh sản chậm, ít con, không thể lai thử nghiệm vì lí do đạo đức nên di truyền học người dùng các phương pháp riêng. Phương pháp phả hệ theo dõi sự biểu hiện của tính trạng qua nhiều thế hệ trong một gia đình để xác định tính trạng do gene trội hay lặn, nằm trên NST thường hay NST giới tính quy định.',
        'Phương pháp tế bào học phân tích bộ NST (karyotype) từ tế bào máu hoặc tế bào ối để phát hiện bất thường số lượng, cấu trúc NST như hội chứng Down. Phương pháp phân tử xét nghiệm DNA bằng kĩ thuật PCR, giải trình tự gene để phát hiện allele đột biến gây bệnh ngay cả khi chưa biểu hiện. Nghiên cứu trẻ đồng sinh giúp phân biệt ảnh hưởng của kiểu gene và môi trường lên tính trạng.',
      ],
    },
    {
      heading: 'II. Bệnh di truyền ở người',
      paragraphs: [
        'Bệnh di truyền do đột biến gene: bệnh hồng cầu hình liềm do đột biến điểm gene mã hoá chuỗi beta-globin, di truyền lặn trên NST thường; bệnh máu khó đông, mù màu do allele lặn trên NST X; bệnh Huntington do allele trội trên NST thường, biểu hiện muộn ở tuổi trưởng thành.',
        'Bệnh do đột biến NST: hội chứng Down thừa NST 21, Turner thiếu NST giới tính, Klinefelter thừa NST X. Nhiều bệnh di truyền chưa chữa khỏi hoàn toàn nhưng phát hiện sớm giúp điều trị, chăm sóc và giảm biến chứng.',
      ],
      highlightBox: 'Phả hệ cho biết quy luật di truyền của tính trạng trong gia đình; karyotype và xét nghiệm DNA cho bằng chứng trực tiếp ở mức tế bào, phân tử.',
    },
    {
      heading: 'III. Di truyền y học – tư vấn và sàng lọc',
      paragraphs: [
        'Tư vấn di truyền giúp các cặp vợ chồng hiểu nguy cơ sinh con mắc bệnh di truyền dựa trên phả hệ và xét nghiệm, từ đó chủ động quyết định sinh con. Sàng lọc trước sinh bằng siêu âm, xét nghiệm máu mẹ, chọc ối hoặc sinh thiết gai nhau giúp phát hiện sớm bất thường NST, dị tật bẩm sinh ở thai nhi. Sàng lọc sơ sinh xét nghiệm máu gót chân trẻ mới sinh để phát hiện sớm bệnh chuyển hoá di truyền như suy giáp bẩm sinh, thiếu men G6PD, điều trị kịp thời tránh di chứng.',
      ],
    },
    {
      heading: 'IV. Liệu pháp gene và đạo đức',
      paragraphs: [
        'Liệu pháp gene đưa gene bình thường vào tế bào người bệnh bằng vector virus đã biến đổi hoặc kĩ thuật chỉnh sửa gene để bù đắp gene đột biến, đang được ứng dụng điều trị một số bệnh máu, miễn dịch di truyền. Việc xét nghiệm và can thiệp gene phải tuân thủ nguyên tắc đạo đức: bảo mật thông tin di truyền, không phân biệt đối xử, có sự đồng ý của người bệnh và gia đình.',
      ],
    },
  ],
  core: [
    'Nghiên cứu di truyền người: phả hệ, phân tích karyotype, xét nghiệm DNA, trẻ đồng sinh – không lai thử nghiệm.',
    'Bệnh di truyền do đột biến gene (hồng cầu hình liềm, máu khó đông) hoặc đột biến NST (Down, Turner).',
    'Tư vấn di truyền, sàng lọc trước sinh và sơ sinh giúp dự đoán, phát hiện sớm bệnh di truyền.',
    'Liệu pháp gene bù đắp gene đột biến; thông tin di truyền phải được bảo mật, tôn trọng đạo đức.',
  ],
  mcq: [
    ['Không thể nghiên cứu di truyền người bằng phép lai thử nghiệm vì', ['người không có gene', 'sinh sản chậm, ít con và lí do đạo đức', 'NST người quá nhỏ', 'người không giảm phân'], 1, 'Phải dùng phả hệ, tế bào học và phân tử thay thế.'],
    ['Phương pháp phả hệ giúp xác định', ['số lượng NST', 'tính trạng trội/lặn và gene trên NST thường hay giới tính', 'trình tự DNA', 'nhóm máu'], 1, 'Theo dõi tính trạng qua các thế hệ trong gia đình.'],
    ['Trong phả hệ, bố mẹ bình thường sinh con mắc bệnh chứng tỏ bệnh do', ['allele trội quy định', 'allele lặn quy định', 'gene trên NST Y', 'môi trường hoàn toàn'], 1, 'Bố mẹ dị hợp mang allele lặn truyền cho con.'],
    ['Phân tích karyotype dùng để phát hiện', ['đột biến điểm của gene', 'bất thường số lượng, cấu trúc NST như thừa NST 21', 'nhóm máu ABO', 'mức biểu hiện gene'], 1, 'Karyotype hiển thị toàn bộ bộ NST của tế bào.'],
    ['Bệnh hồng cầu hình liềm do', ['thừa NST 21', 'đột biến điểm gene beta-globin, di truyền lặn trên NST thường', 'allele trên NST Y', 'mất đoạn NST 5'], 1, 'Một nucleotide thay đổi làm hồng cầu biến dạng hình liềm.'],
    ['Bệnh Huntington biểu hiện muộn và do', ['allele lặn trên NST X', 'allele trội trên NST thường', 'thiếu NST giới tính', 'đột biến ti thể'], 1, 'Chỉ một allele trội đã gây bệnh, thường khởi phát tuổi trưởng thành.'],
    ['Sàng lọc trước sinh nhằm', ['chữa bệnh cho thai nhi ngay trong bụng mẹ', 'phát hiện sớm bất thường NST, dị tật bẩm sinh ở thai nhi', 'xác định nhóm máu của mẹ', 'tăng chiều cao thai nhi'], 1, 'Siêu âm, xét nghiệm máu mẹ, chọc ối giúp phát hiện sớm bất thường.'],
    ['Sàng lọc sơ sinh lấy máu gót chân để', ['xác định giới tính', 'phát hiện sớm bệnh chuyển hoá di truyền và điều trị kịp thời', 'đo chiều dài trẻ', 'kiểm tra nhóm máu'], 1, 'Ví dụ suy giáp bẩm sinh, thiếu men G6PD.'],
    ['Liệu pháp gene là', ['uống thuốc bổ gene', 'đưa gene bình thường vào tế bào người bệnh để bù đắp gene đột biến', 'ghép NST mới', 'chiếu tia X vào gene'], 1, 'Vector mang gene lành vào tế bào đích.'],
    ['Nguyên tắc đạo đức trong xét nghiệm di truyền là', ['công khai kết quả cho mọi người', 'bảo mật thông tin di truyền và có sự đồng ý của người được xét nghiệm', 'bắt buộc mọi người xét nghiệm', 'dùng kết quả để phân biệt đối xử'], 1, 'Thông tin di truyền là dữ liệu cá nhân nhạy cảm.'],
  ],
  tf: [
    ['Bố mẹ bình thường sinh con bệnh chứng tỏ allele gây bệnh là allele trội.', false, 'Đó là dấu hiệu allele lặn, bố mẹ đều dị hợp mang allele bệnh.'],
    ['Karyotype có thể phát hiện hội chứng Down trước khi trẻ sinh ra qua tế bào ối.', true, 'Phân tích NST tế bào ối thấy thừa NST 21.'],
    ['Tư vấn di truyền quyết định thay cặp vợ chồng việc sinh con.', false, 'Tư vấn cung cấp thông tin nguy cơ; quyết định thuộc về gia đình.'],
    ['Nghiên cứu trẻ đồng sinh cùng trứng giúp phân biệt vai trò kiểu gene và môi trường.', true, 'Trẻ đồng sinh cùng trứng có kiểu gene giống nhau.'],
  ],
  terms: [
    ['human genetics', 'di truyền học người', '/ˈhjuːmən dʒəˈnetɪks/', 'The study of inheritance in humans.', 'Ngành nghiên cứu sự di truyền ở người.', 'Human genetics uses pedigrees instead of test crosses.'],
    ['medical genetics', 'di truyền y học', '/ˈmedɪkl dʒəˈnetɪks/', 'Application of genetics to diagnosing and treating disease.', 'Ứng dụng di truyền học vào chẩn đoán, điều trị bệnh.', 'Medical genetics supports early diagnosis.'],
    ['pedigree analysis', 'phân tích phả hệ', '/ˈpedɪɡriː əˈnæləsɪs/', 'Tracing a trait through generations of a family.', 'Theo dõi tính trạng qua các thế hệ trong gia đình.', 'Pedigree analysis shows the trait is recessive.'],
    ['genetic disorder', 'bệnh di truyền', '/dʒəˈnetɪk dɪsˈɔːdə/', 'A disease caused by gene or chromosome mutation.', 'Bệnh do đột biến gene hoặc NST.', 'Sickle cell disease is a genetic disorder.'],
    ['sickle cell disease', 'bệnh hồng cầu hình liềm', '/ˈsɪkl sel dɪˈziːz/', 'A recessive disorder deforming red blood cells.', 'Bệnh lặn làm hồng cầu biến dạng hình liềm.', 'Sickle cell disease affects haemoglobin.'],
    ['genetic counselling', 'tư vấn di truyền', '/dʒəˈnetɪk ˈkaʊnsəlɪŋ/', 'Advice on the risk of inherited disease in a family.', 'Tư vấn nguy cơ bệnh di truyền trong gia đình.', 'Genetic counselling helps couples plan pregnancy.'],
    ['prenatal screening', 'sàng lọc trước sinh', '/ˌpriːˈneɪtl ˈskriːnɪŋ/', 'Testing during pregnancy for fetal abnormalities.', 'Xét nghiệm trong thai kì phát hiện bất thường thai nhi.', 'Prenatal screening can detect Down syndrome.'],
    ['newborn screening', 'sàng lọc sơ sinh', '/ˈnjuːbɔːn ˈskriːnɪŋ/', 'Testing newborn babies for treatable genetic conditions.', 'Xét nghiệm trẻ mới sinh phát hiện bệnh di truyền điều trị được.', 'Newborn screening uses a heel-prick blood sample.'],
    ['amniocentesis', 'chọc ối', '/ˌæmniəʊsenˈtiːsɪs/', 'Sampling amniotic fluid to test fetal cells.', 'Lấy nước ối xét nghiệm tế bào thai nhi.', 'Amniocentesis provides fetal cells for karyotyping.'],
    ['gene therapy', 'liệu pháp gene', '/dʒiːn ˈθerəpi/', 'Treating disease by delivering a normal gene into cells.', 'Điều trị bằng cách đưa gene bình thường vào tế bào.', 'Gene therapy can treat some blood disorders.'],
    ['vector', 'vector (thể truyền)', '/ˈvektə/', 'A carrier used to deliver DNA into cells.', 'Phương tiện mang DNA vào tế bào.', 'A modified virus acts as a vector.'],
    ['identical twins', 'trẻ đồng sinh cùng trứng', '/aɪˈdentɪkl twɪnz/', 'Twins with identical genotypes from one fertilised egg.', 'Trẻ sinh đôi có kiểu gene giống nhau từ một hợp tử.', 'Identical twins help separate gene and environment effects.'],
  ],
  summaryEn: [
    'Human genetics uses pedigrees, karyotype analysis, DNA testing and twin studies instead of experimental crosses.',
    'Genetic disorders arise from gene mutations, such as sickle cell disease, or chromosome mutations, such as Down syndrome.',
    'Genetic counselling, prenatal screening and newborn screening help predict and detect disorders early.',
    'Gene therapy delivers a normal gene into patient cells to compensate for a mutated gene.',
    'Genetic information must be kept confidential and used with informed consent.',
  ],
};
