import { LessonPack } from '../../bio10/types';

/** Sinh học 12 KNTT – Bài 18: Di truyền quần thể. */
export const bai18_12: LessonPack = {
  "id": "b12_bai18_di_truyen_quan_the",
  "grade": 12,
  "lesson": 18,
  "chapter": "b12_chuong4",
  "titleVi": "Bài 18. Di truyền quần thể",
  "titleEn": "Population Genetics",
  "pages": "SGK Sinh học 12 – Bài 18",
  "modelId": "b12_m18_population_genetics",
  "descriptionVi": "Di truyền quần thể nghiên cứu vốn gene, tần số allele và tần số kiểu gene. Định luật Hardy–Weinberg mô tả quần thể cân bằng; đột biến, di nhập gene, chọn lọc tự nhiên, phiêu bạt di truyền và giao phối không ngẫu nhiên làm thay đổi cấu trúc di truyền. Mô hình 3D mô phỏng vốn gene, cân bằng Hardy–Weinberg và các nhân tố làm lệch cân bằng.",
  "minutes": 45,
  "objectives": [
    "Tính được tần số allele và tần số kiểu gene trong quần thể.",
    "Phát biểu và vận dụng được định luật Hardy–Weinberg.",
    "Nêu được điều kiện cân bằng di truyền của quần thể.",
    "Phân tích được các nhân tố làm thay đổi tần số allele, kiểu gene."
  ],
  "keyConcepts": [
    "Vốn gene",
    "Tần số allele",
    "Tần số kiểu gene",
    "Hardy–Weinberg",
    "Phiêu bạt di truyền",
    "Di nhập gene"
  ],
  "sections": [
    {
      "heading": "I. Quần thể và vốn gene",
      "paragraphs": [
        "Quần thể là tập hợp cá thể cùng loài sống trong khoảng không gian xác định, giao phối với nhau. Vốn gene là toàn bộ allele của mọi gene trong quần thể tại một thời điểm. Tần số allele là tỉ lệ allele đó trong vốn gene; tần số kiểu gene là tỉ lệ cá thể mang kiểu gene đó."
      ],
      "formulaBox": {
        "title": "Tần số allele (gene 2 allele A, a)",
        "formulas": [
          "p = tần số A, q = tần số a, p + q = 1",
          "p = tần số AA + ½ tần số Aa; q = tần số aa + ½ tần số Aa"
        ]
      }
    },
    {
      "heading": "II. Định luật Hardy–Weinberg",
      "paragraphs": [
        "Trong quần thể lớn, giao phối ngẫu nhiên, không đột biến, không di nhập gene, không chọn lọc tự nhiên và không phiêu bạt di truyền, tần số allele và kiểu gene không đổi qua các thế hệ. Cấu trúc di truyền cân bằng: p²AA + 2pqAa + q²aa = 1."
      ],
      "formulaBox": {
        "title": "Cân bằng Hardy–Weinberg",
        "formulas": [
          "p² + 2pq + q² = 1",
          "Ví dụ q² = 0,04 → q = 0,2, p = 0,8, Aa = 2pq = 0,32"
        ]
      }
    },
    {
      "heading": "III. Các nhân tố làm thay đổi cấu trúc di truyền",
      "paragraphs": [
        "Đột biến tạo allele mới; di nhập gene đưa allele từ quần thể khác; chọn lọc tự nhiên làm tăng allele có lợi, giảm allele có hại; phiêu bạt di truyền làm thay đổi ngẫu nhiên tần số allele, mạnh ở quần thể nhỏ; giao phối không ngẫu nhiên như tự thụ, giao phối gần làm tăng đồng hợp, giảm dị hợp nhưng không đổi tần số allele."
      ],
      "bulletPoints": [
        "Chọn lọc chống allele lặn gây bệnh loại bỏ chậm vì allele ẩn trong thể dị hợp.",
        "Hiệu ứng thắt cổ chai, hiệu ứng người sáng lập làm giảm đa dạng di truyền."
      ]
    },
    {
      "heading": "IV. Ý nghĩa",
      "paragraphs": [
        "Hardy–Weinberg giúp ước tính tần số allele gây bệnh, người mang gene bệnh trong quần thể người, dự đoán nguy cơ di truyền và đánh giá quần thể có đang chịu chọn lọc hay phiêu bạt. Đây là cơ sở di truyền học của tiến hoá: tiến hoá là thay đổi tần số allele của quần thể qua thời gian."
      ]
    }
  ],
  "core": [
    "Vốn gene, tần số allele p, q và tần số kiểu gene mô tả cấu trúc di truyền quần thể.",
    "Cân bằng Hardy–Weinberg: p²AA + 2pqAa + q²aa = 1 khi quần thể lớn, giao phối ngẫu nhiên, không nhân tố làm lệch.",
    "Đột biến, di nhập gene, CLTN, phiêu bạt di truyền đổi tần số allele; giao phối không ngẫu nhiên đổi tần số kiểu gene.",
    "Tiến hoá là thay đổi tần số allele của quần thể qua các thế hệ."
  ],
  "mcq": [
    [
      "Vốn gene của quần thể là",
      [
        "mọi gene của một cá thể",
        "toàn bộ allele của mọi gene trong quần thể",
        "gene trội trong quần thể",
        "DNA của loài"
      ],
      1,
      "Toàn bộ allele tại một thời điểm."
    ],
    [
      "Quần thể có p(A)=0,7 thì q(a) bằng",
      [
        "0,7",
        "0,3",
        "1,7",
        "0,49"
      ],
      1,
      "p+q=1."
    ],
    [
      "Tần số kiểu gene aa = 0,09 ở cân bằng Hardy–Weinberg thì q bằng",
      [
        "0,09",
        "0,3",
        "0,7",
        "0,81"
      ],
      1,
      "q²=0,09 nên q=0,3."
    ],
    [
      "Với p=0,8, q=0,2, tần số Aa cân bằng là",
      [
        "0,16",
        "0,32",
        "0,64",
        "0,04"
      ],
      1,
      "2pq=2×0,8×0,2=0,32."
    ],
    [
      "Điều kiện cân bằng Hardy–Weinberg gồm",
      [
        "quần thể nhỏ, tự thụ",
        "quần thể lớn, giao phối ngẫu nhiên, không chọn lọc/đột biến/di nhập/phiêu bạt",
        "có chọn lọc mạnh",
        "di nhập gene liên tục"
      ],
      1,
      "Không nhân tố làm lệch cân bằng."
    ],
    [
      "Nhân tố tạo allele mới trong quần thể là",
      [
        "di nhập gene",
        "đột biến",
        "giao phối ngẫu nhiên",
        "phiêu bạt"
      ],
      1,
      "Đột biến tạo allele mới."
    ],
    [
      "Phiêu bạt di truyền tác động mạnh nhất ở",
      [
        "quần thể rất lớn",
        "quần thể nhỏ",
        "quần thể giao phối ngẫu nhiên",
        "loài vô tính"
      ],
      1,
      "Ngẫu nhiên chi phối khi số cá thể ít."
    ],
    [
      "Giao phối gần làm",
      [
        "tăng dị hợp",
        "tăng đồng hợp, giảm dị hợp",
        "đổi tần số allele ngay",
        "tạo allele mới"
      ],
      1,
      "Tần số allele không đổi, kiểu gene thay đổi."
    ],
    [
      "Chọn lọc tự nhiên làm",
      [
        "tăng tần số allele có lợi",
        "mọi allele bằng nhau",
        "ngừng đột biến",
        "quần thể cân bằng mãi"
      ],
      0,
      "Allele thích nghi tăng dần."
    ],
    [
      "Tiến hoá ở mức quần thể là",
      [
        "cá thể thay đổi kiểu hình",
        "thay đổi tần số allele qua các thế hệ",
        "một cá thể đột biến",
        "thường biến"
      ],
      1,
      "Định nghĩa di truyền học quần thể."
    ]
  ],
  "tf": [
    [
      "Ở cân bằng Hardy–Weinberg, p²+2pq+q²=1.",
      true,
      "Cấu trúc kiểu gene cân bằng."
    ],
    [
      "Giao phối không ngẫu nhiên làm thay đổi tần số allele.",
      false,
      "Chủ yếu đổi tần số kiểu gene."
    ],
    [
      "Allele lặn gây bệnh khó bị chọn lọc loại bỏ hết vì ẩn trong thể dị hợp.",
      true,
      "Người mang gene không biểu hiện bệnh."
    ],
    [
      "Phiêu bạt di truyền luôn làm tăng allele có lợi.",
      false,
      "Phiêu bạt là ngẫu nhiên."
    ]
  ],
  "terms": [
    [
      "population",
      "quần thể",
      "/ˌpɒpjuˈleɪʃn/",
      "Group of same-species individuals interbreeding.",
      "Tập hợp cá thể cùng loài giao phối với nhau.",
      "Allele frequencies describe a population."
    ],
    [
      "gene pool",
      "vốn gene",
      "/dʒiːn puːl/",
      "All alleles in a population.",
      "Toàn bộ allele trong quần thể.",
      "Mutation adds alleles to the gene pool."
    ],
    [
      "allele frequency",
      "tần số allele",
      "/əˈliːl ˈfriːkwənsi/",
      "Proportion of an allele in the gene pool.",
      "Tỉ lệ allele trong vốn gene.",
      "Calculate the allele frequency."
    ],
    [
      "genotype frequency",
      "tần số kiểu gene",
      "/ˈdʒenətaɪp ˈfriːkwənsi/",
      "Proportion of individuals with a genotype.",
      "Tỉ lệ cá thể mang kiểu gene.",
      "Genotype frequency sums to one."
    ],
    [
      "Hardy–Weinberg equilibrium",
      "cân bằng Hardy–Weinberg",
      "/ˈhɑːdi ˈwaɪnbɜːɡ ˌiːkwɪˈlɪbriəm/",
      "Stable allele and genotype frequencies.",
      "Tần số allele, kiểu gene ổn định.",
      "The population is in Hardy–Weinberg equilibrium."
    ],
    [
      "random mating",
      "giao phối ngẫu nhiên",
      "/ˈrændəm ˈmeɪtɪŋ/",
      "Mating without regard to genotype.",
      "Giao phối không theo kiểu gene.",
      "Random mating maintains equilibrium."
    ],
    [
      "genetic drift",
      "phiêu bạt di truyền",
      "/dʒəˈnetɪk drɪft/",
      "Random allele frequency change, strong in small populations.",
      "Thay đổi ngẫu nhiên tần số allele, mạnh ở quần thể nhỏ.",
      "Genetic drift reduces diversity."
    ],
    [
      "gene flow",
      "di nhập gene",
      "/dʒiːn fləʊ/",
      "Movement of alleles between populations.",
      "Allele di chuyển giữa các quần thể.",
      "Gene flow connects populations."
    ],
    [
      "natural selection",
      "chọn lọc tự nhiên",
      "/ˈnætʃrəl sɪˈlekʃn/",
      "Differential survival and reproduction.",
      "Sống sót, sinh sản khác nhau theo tính trạng.",
      "Natural selection favours adaptive alleles."
    ],
    [
      "bottleneck effect",
      "hiệu ứng thắt cổ chai",
      "/ˈbɒtlnek ɪˈfekt/",
      "Diversity loss after population crash.",
      "Mất đa dạng sau suy giảm quần thể mạnh.",
      "A bottleneck effect followed the drought."
    ],
    [
      "founder effect",
      "hiệu ứng người sáng lập",
      "/ˈfaʊndə ɪˈfekt/",
      "New population from few founders.",
      "Quần thể mới từ ít cá thể sáng lập.",
      "The founder effect changed allele frequencies."
    ],
    [
      "carrier",
      "người mang gene bệnh",
      "/ˈkæriə/",
      "Heterozygote carrying a recessive disease allele.",
      "Thể dị hợp mang allele bệnh lặn.",
      "Carriers are usually healthy."
    ]
  ],
  "summaryEn": [
    "A gene pool contains all alleles of a population; p and q are allele frequencies.",
    "Hardy–Weinberg equilibrium gives p²AA + 2pqAa + q²aa = 1.",
    "Mutation, gene flow, selection and drift change allele frequencies.",
    "Non-random mating changes genotype frequencies, increasing homozygotes.",
    "Evolution is change in allele frequencies over generations."
  ]
};
