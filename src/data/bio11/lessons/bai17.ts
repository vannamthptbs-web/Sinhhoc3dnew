import { LessonPack } from '../../bio10/types';

/** Sinh học 11 KNTT – Bài 17 (pilot). Trang 103 và 106 nằm trong bài. */
export const bai17_11: LessonPack = {
  id: 'b11_bai17_cam_ung_dong_vat',
  grade: 11,
  lesson: 17,
  chapter: 'b11_chuong2',
  titleVi: 'Bài 17. Cảm ứng ở động vật',
  titleEn: 'Responsiveness in Animals',
  pages: 'SGK Sinh học 11 – Bài 17 (tr. 103, 106)',
  modelId: 'b11_m17_neuron',
  descriptionVi: 'Cảm ứng ở động vật: sự tiến hoá của hệ thần kinh, cấu tạo neuron, điện thế nghỉ và điện thế hoạt động, dẫn truyền xung thần kinh qua sợi trục và synapse, cung phản xạ.',
  minutes: 45,
  objectives: [
    'Nêu được khái niệm cảm ứng và sự tiến hoá của hệ thần kinh ở động vật.',
    'Trình bày được cấu tạo neuron và vai trò của bao myelin, eo Ranvier.',
    'Giải thích được điện thế nghỉ, điện thế hoạt động và sự lan truyền xung thần kinh trên sợi trục.',
    'Trình bày được dẫn truyền xung qua synapse hoá học và các thành phần của cung phản xạ.',
  ],
  keyConcepts: ['Neuron: thân – sợi nhánh – sợi trục', 'Bao myelin – eo Ranvier', 'Điện thế nghỉ −70 mV', 'Điện thế hoạt động', 'Synapse – Ca²⁺ – chất dẫn truyền', 'Cung phản xạ'],
  sections: [
    {
      heading: 'I. Khái quát cảm ứng và hệ thần kinh',
      paragraphs: [
        'Cảm ứng là khả năng tiếp nhận kích thích từ môi trường và đáp ứng lại, giúp động vật thích nghi và tồn tại. Ở động vật có hệ thần kinh, cảm ứng diễn ra nhanh qua phản xạ: tiếp nhận kích thích → dẫn truyền → xử lí ở trung ương → đáp ứng ở cơ quan thực hiện.',
        'Hệ thần kinh tiến hoá từ đơn giản đến phức tạp: dạng lưới ở ruột khoang (thuỷ tức) đáp ứng lan toả; dạng chuỗi hạch ở giun, chân khớp đáp ứng định khu hơn; dạng ống ở động vật có xương sống gồm não bộ và tuỷ sống, xử lí thông tin phức tạp, hình thành tập tính học được.',
      ],
    },
    {
      heading: 'II. Cấu tạo neuron',
      bulletPoints: [
        'Thân neuron: chứa nhân và bào quan, là trung tâm dinh dưỡng của tế bào.',
        'Sợi nhánh (dendrite): ngắn, phân nhánh, tiếp nhận xung từ neuron khác và truyền về thân.',
        'Sợi trục (axon): dài, dẫn xung từ thân tới cúc tận cùng; đầu sợi trục phân nhánh tạo cúc synapse.',
        'Bao myelin: lớp màng cách điện quấn quanh sợi trục, bị ngắt quãng ở các eo Ranvier; xung nhảy từ eo này sang eo khác nên dẫn truyền nhanh hơn nhiều so với sợi không có myelin.',
      ],
    },
    {
      heading: 'III. Điện thế nghỉ và điện thế hoạt động',
      paragraphs: [
        'Khi neuron không bị kích thích, mặt trong màng tích điện âm so với mặt ngoài: điện thế nghỉ khoảng −70 mV. Nguyên nhân: bơm Na⁺/K⁺ đưa 3 Na⁺ ra ngoài, 2 K⁺ vào trong; màng thấm K⁺ nhiều hơn Na⁺ nên K⁺ khuếch tán ra ngoài, để lại điện tích âm bên trong.',
        'Khi kích thích đạt ngưỡng, kênh Na⁺ mở, Na⁺ tràn vào làm mặt trong trở nên dương (khử cực, tới khoảng +30 đến +40 mV) – đó là điện thế hoạt động. Sau đó kênh Na⁺ đóng, kênh K⁺ mở, K⁺ ra ngoài làm màng tái phân cực trở về điện thế nghỉ.',
      ],
      bulletPoints: [
        'Nguyên lí “tất cả hoặc không”: kích thích dưới ngưỡng không tạo xung; đạt ngưỡng thì xung có biên độ như nhau, kích thích mạnh hơn không làm xung lớn hơn mà làm tăng tần số xung.',
        'Xung lan truyền dọc sợi trục không giảm biên độ; ở sợi có myelin, xung nhảy cóc qua các eo Ranvier nên nhanh hơn.',
        'Hướng dẫn truyền bình thường: sợi nhánh → thân → sợi trục → cúc tận cùng.',
      ],
      formulaBox: {
        title: 'Biến đổi điện thế màng',
        formulas: ['Nghỉ: −70 mV → khử cực (Na⁺ vào): +30…+40 mV → tái phân cực (K⁺ ra): trở về −70 mV'],
      },
    },
    {
      heading: 'IV. Dẫn truyền qua synapse',
      paragraphs: [
        'Synapse là nơi tiếp xúc giữa neuron với neuron khác hoặc với tế bào cơ, tuyến. Ở synapse hoá học, xung tới cúc tận cùng làm kênh Ca²⁺ mở; Ca²⁺ vào trong kích thích các túi synapse giải phóng chất dẫn truyền thần kinh (ví dụ acetylcholine) vào khe synapse.',
        'Chất dẫn truyền gắn vào thụ thể trên màng sau synapse, làm thay đổi điện thế màng sau và có thể tạo xung mới. Sau đó chất dẫn truyền bị enzyme phân giải hoặc được tái hấp thu để kết thúc tín hiệu. Vì chỉ cúc tận cùng mới giải phóng chất dẫn truyền nên xung qua synapse chỉ theo một chiều.',
      ],
      highlightBox: 'Ca²⁺ là “công tắc” giải phóng chất dẫn truyền: không có Ca²⁺ vào cúc tận cùng thì túi synapse không vỡ ra khe synapse.',
    },
    {
      heading: 'V. Cung phản xạ',
      paragraphs: [
        'Một cung phản xạ gồm 5 thành phần: thụ thể (cơ quan tiếp nhận kích thích) → neuron hướng tâm (cảm giác) → trung ương thần kinh (thường có neuron trung gian) → neuron li tâm (vận động) → cơ quan đáp ứng (cơ, tuyến). Phản xạ là cơ sở của cảm ứng ở động vật có hệ thần kinh; phản xạ có điều kiện hình thành qua học tập giúp thích nghi linh hoạt với môi trường thay đổi.',
      ],
    },
  ],
  core: [
    'Cảm ứng ở động vật diễn ra qua hệ thần kinh: lưới → chuỗi hạch → ống, ngày càng định khu và phức tạp.',
    'Neuron gồm thân, sợi nhánh nhận xung và sợi trục dẫn xung; bao myelin và eo Ranvier giúp xung nhảy cóc, dẫn nhanh.',
    'Điện thế nghỉ khoảng −70 mV nhờ bơm Na⁺/K⁺ và tính thấm chọn lọc; điện thế hoạt động hình thành khi Na⁺ tràn vào (khử cực), kết thúc khi K⁺ ra (tái phân cực).',
    'Qua synapse hoá học: xung → Ca²⁺ vào cúc tận cùng → giải phóng chất dẫn truyền → gắn thụ thể màng sau; dẫn truyền một chiều.',
    'Cung phản xạ: thụ thể → neuron hướng tâm → trung ương → neuron li tâm → cơ quan đáp ứng.',
  ],
  mcq: [
    ['Bộ phận tiếp nhận xung từ neuron khác và truyền về thân neuron là', ['sợi trục', 'sợi nhánh', 'cúc tận cùng', 'bao myelin'], 1, 'Sợi nhánh (dendrite) nhận tín hiệu, sợi trục dẫn xung đi.'],
    ['Bao myelin có vai trò', ['tạo chất dẫn truyền', 'cách điện, giúp xung nhảy cóc qua eo Ranvier, dẫn nhanh hơn', 'phân giải acetylcholine', 'tạo điện thế nghỉ'], 1, 'Myelin cách điện; xung chỉ tái tạo ở các eo Ranvier.'],
    ['Điện thế nghỉ của neuron khoảng', ['+70 mV', '0 mV', '−70 mV', '+30 mV'], 2, 'Mặt trong màng âm hơn mặt ngoài khoảng 70 mV.'],
    ['Bơm Na⁺/K⁺ hoạt động theo tỉ lệ', ['2 Na⁺ ra, 3 K⁺ vào', '3 Na⁺ ra, 2 K⁺ vào', '3 Na⁺ vào, 2 K⁺ ra', '1 Na⁺ ra, 1 K⁺ vào'], 1, 'Bơm đưa 3 Na⁺ ra ngoài, 2 K⁺ vào trong, tiêu tốn ATP.'],
    ['Khử cực trong điện thế hoạt động là do', ['K⁺ tràn vào tế bào', 'Na⁺ tràn vào tế bào qua kênh Na⁺ mở', 'Ca²⁺ ra khỏi tế bào', 'bơm Na⁺/K⁺ ngừng hoạt động vĩnh viễn'], 1, 'Na⁺ vào làm mặt trong màng trở nên dương.'],
    ['Nguyên lí “tất cả hoặc không” nghĩa là', ['kích thích càng mạnh xung càng lớn', 'dưới ngưỡng không có xung, đạt ngưỡng xung có biên độ như nhau', 'mọi neuron đều phát xung cùng lúc', 'xung giảm dần dọc sợi trục'], 1, 'Kích thích mạnh hơn làm tăng tần số xung, không tăng biên độ.'],
    ['Ion nào vào cúc tận cùng làm túi synapse giải phóng chất dẫn truyền?', ['Na⁺', 'K⁺', 'Ca²⁺', 'Cl⁻'], 2, 'Ca²⁺ vào kích thích túi synapse vỡ, giải phóng chất dẫn truyền vào khe.'],
    ['Xung qua synapse hoá học chỉ theo một chiều vì', ['khe synapse quá hẹp', 'chỉ cúc tận cùng mới có túi chứa chất dẫn truyền, thụ thể nằm ở màng sau', 'myelin chặn chiều ngược', 'Ca²⁺ chỉ đi một chiều'], 1, 'Cấu tạo synapse bất đối xứng: trước giải phóng, sau nhận.'],
    ['Thứ tự đúng của cung phản xạ là', ['thụ thể → neuron li tâm → trung ương → neuron hướng tâm → cơ quan đáp ứng', 'thụ thể → neuron hướng tâm → trung ương → neuron li tâm → cơ quan đáp ứng', 'trung ương → thụ thể → cơ quan đáp ứng', 'cơ quan đáp ứng → neuron hướng tâm → trung ương → thụ thể'], 1, 'Hướng tâm đưa tín hiệu vào, li tâm đưa lệnh ra cơ quan đáp ứng.'],
    ['Hệ thần kinh dạng ống gặp ở', ['thuỷ tức', 'giun đất', 'châu chấu', 'động vật có xương sống'], 3, 'Não bộ và tuỷ sống tạo thành hệ thần kinh dạng ống.'],
  ],
  tf: [
    ['Xung thần kinh lan truyền dọc sợi trục và giảm dần biên độ.', false, 'Điện thế hoạt động tái tạo liên tục nên biên độ không giảm.'],
    ['Sợi trục có myelin dẫn xung nhanh hơn sợi không có myelin.', true, 'Nhờ dẫn truyền nhảy cóc qua các eo Ranvier.'],
    ['Chất dẫn truyền sau khi tác dụng bị phân giải hoặc tái hấp thu.', true, 'Điều này kết thúc tín hiệu và tái sử dụng nguyên liệu.'],
    ['Thuỷ tức có hệ thần kinh dạng chuỗi hạch.', false, 'Thuỷ tức có hệ thần kinh dạng lưới.'],
  ],
  terms: [
    ['neuron', 'neuron (tế bào thần kinh)', '/ˈnjʊərɒn/', 'A nerve cell specialised for receiving and transmitting impulses.', 'Tế bào thần kinh chuyên tiếp nhận và dẫn truyền xung.', 'A neuron has dendrites, a cell body and an axon.'],
    ['dendrite', 'sợi nhánh', '/ˈdendraɪt/', 'A short branched extension of a neuron that receives signals.', 'Phần ngắn phân nhánh của neuron, tiếp nhận tín hiệu.', 'Dendrites carry signals towards the cell body.'],
    ['axon', 'sợi trục', '/ˈæksɒn/', 'A long extension of a neuron that conducts impulses away from the cell body.', 'Phần dài của neuron, dẫn xung ra khỏi thân.', 'The axon conducts the impulse to the synapse.'],
    ['myelin sheath', 'bao myelin', '/ˈmaɪəlɪn ʃiːθ/', 'An insulating layer around an axon that speeds up impulse conduction.', 'Lớp cách điện quanh sợi trục, giúp dẫn xung nhanh hơn.', 'The myelin sheath insulates the axon.'],
    ['node of Ranvier', 'eo Ranvier', '/nəʊd ɒv ˈrɒnvieɪ/', 'A gap in the myelin sheath where the impulse is regenerated.', 'Khoảng hở của bao myelin, nơi xung được tái tạo.', 'Impulses jump from node to node.'],
    ['resting potential', 'điện thế nghỉ', '/ˈrestɪŋ pəˈtenʃl/', 'The membrane potential of a neuron at rest, about −70 mV.', 'Điện thế màng của neuron khi nghỉ, khoảng −70 mV.', 'The resting potential is about −70 mV.'],
    ['action potential', 'điện thế hoạt động', '/ˈækʃn pəˈtenʃl/', 'A brief reversal of membrane potential that travels along the axon as an impulse.', 'Sự đảo cực ngắn của màng, lan dọc sợi trục thành xung.', 'An action potential follows the all-or-none law.'],
    ['depolarisation', 'khử cực', '/diːˌpəʊləraɪˈzeɪʃn/', 'The change that makes the inside of the membrane positive, caused by Na⁺ influx.', 'Sự thay đổi làm mặt trong màng dương, do Na⁺ tràn vào.', 'Depolarisation is caused by sodium influx.'],
    ['synapse', 'synapse (khớp thần kinh)', '/ˈsɪnæps/', 'The junction between a neuron and another cell where signals are passed on.', 'Nơi tiếp xúc giữa neuron với tế bào khác, truyền tín hiệu.', 'Signals cross the synapse in one direction.'],
    ['neurotransmitter', 'chất dẫn truyền thần kinh', '/ˌnjʊərəʊtrænzˈmɪtə/', 'A chemical released at a synapse that carries the signal to the next cell.', 'Chất hoá học giải phóng ở synapse, truyền tín hiệu sang tế bào sau.', 'Acetylcholine is a neurotransmitter.'],
    ['reflex arc', 'cung phản xạ', '/ˈriːfleks ɑːk/', 'The pathway of a reflex: receptor, sensory neuron, centre, motor neuron and effector.', 'Đường đi của phản xạ: thụ thể, neuron hướng tâm, trung ương, neuron li tâm, cơ quan đáp ứng.', 'A reflex arc has five components.'],
    ['receptor', 'thụ thể', '/rɪˈseptə/', 'A structure that detects a stimulus.', 'Cấu trúc tiếp nhận kích thích.', 'Receptors detect changes in the environment.'],
  ],
  summaryEn: [
    'Animals respond to stimuli through the nervous system, which evolved from nerve nets to ganglion chains and then to the tubular brain and spinal cord.',
    'A neuron has dendrites that receive signals, a cell body, and an axon that conducts impulses; the myelin sheath and nodes of Ranvier make conduction jump and speed up.',
    'The resting potential is about −70 mV, maintained by the sodium–potassium pump; an action potential forms when Na⁺ rushes in (depolarisation) and ends when K⁺ leaves (repolarisation).',
    'At a chemical synapse, Ca²⁺ entry triggers release of neurotransmitter, which binds receptors on the next cell — transmission is one-way.',
    'A reflex arc runs: receptor → sensory neuron → centre → motor neuron → effector.',
  ],
};
