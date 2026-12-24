import React from 'react';
import { khongDau } from '../lib/kho-bai';
import { REAL_ANIMAL_SOURCES } from '../components/models3d/kits/animals-sources';
import { PROT_SOURCES } from '../components/models3d/kits/prot-sources';
import { PROP_SOURCES } from '../components/models3d/kits/do-that';

/** Nguồn mô hình 3D dùng trong BIOGEN (đợt 3): ghi tên, tác giả, giấy phép, link.
 *  Chỉ dùng mô hình đã xác nhận giấy phép mở; không rõ giấy phép thì không dùng. */
const BASE_SOURCES = [
  {
    name: 'cellPACK_data — gai H, gai N của virus cúm (mô hình đủ cuống xuyên màng)',
    author: 'mesoscope / cellPACK',
    license: 'MIT',
    licenseUrl: 'https://github.com/mesoscope/cellPACK_data/blob/master/LICENSE',
    url: 'https://github.com/mesoscope/cellPACK_data',
    usedIn: 'Sinh học 10 – Bài 24, 25 (virus cúm)',
    note: 'Dựng bề mặt phân tử từ toạ độ nguyên tử rồi giảm lưới. Màng, lớp protein nền và 8 đoạn RNA vẽ theo cấu tạo đã biết; hình đầu, bao đuôi, tấm đế của thể thực khuẩn T4 vẽ theo hình dạng, số lượng và cách xếp đã biết, không lấy từ tệp cấu trúc.',
  },
  {
    name: 'VH_M_Heart + VH_M_Blood_Vasculature_Heart — Tim và mạch vành/mạch lớn (Visible Human Male)',
    author: 'HuBMAP Consortium / Human Reference Atlas (HRA) — CCF 3D Reference Object Library',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    url: 'https://github.com/hubmapconsortium/ccf-3d-reference-object-library/blob/main/VH_Male/v1.2/VH_M_Heart.glb',
    usedIn: 'Sinh học 11 – Bài 10 Tuần hoàn ở động vật (tim bốn ngăn cắt mở, van tim, tim thú)',
    note: 'Tim cắt phẳng mặt trán bằng boolean ngoại tuyến, mặt cắt bịt kín thấy thành cơ; mạch lớn và động mạch vành lấy từ VH_M_Blood_Vasculature_Heart cùng hệ toạ độ; lá van mỏng và dây chằng dựng bổ sung đúng vị trí vòng van/cơ nhú gốc; đã giảm lưới, tự làm vật liệu mô.',
  },
  {
    name: '3d-vh-m-lung + 3d-vh-m-trachea — Phổi và khí quản (Visible Human Male)',
    author: 'HuBMAP Consortium / Human Reference Atlas (HRA) — CCF 3D Reference Object Library',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    url: 'https://github.com/hubmapconsortium/ccf-3d-reference-object-library/blob/main/VH_Male/v1.4/3d-vh-m-lung.glb',
    usedIn: 'Sinh học 11 – Bài 10 Tuần hoàn ở động vật (vòng tuần hoàn nhỏ, phổi lưỡng cư/thú)',
    note: 'Giữ phân thùy phế quản–phổi và cây phế quản chính, bỏ sụn tiểu phế quản dạng mây điểm; khí quản từ 3d-vh-m-trachea.glb; đã giảm lưới mạnh và tự làm vật liệu mô.',
  },
  {
    name: 'VH_M_Skin + 3d-vh-m-blood-vasculature + VH_M_Liver + VH_M_Small_Intestine + VH_M_Kidney_L — Bóng người, hệ mạch và cơ quan bụng',
    author: 'HuBMAP Consortium / Human Reference Atlas (HRA) — CCF 3D Reference Object Library',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    url: 'https://github.com/hubmapconsortium/ccf-3d-reference-object-library/blob/main/VH_Male/v1.4/3d-vh-m-blood-vasculature.glb',
    usedIn: 'Sinh học 11 – Bài 10 Tuần hoàn ở động vật (vòng tuần hoàn lớn và nhỏ trong cơ thể); Bài 8, Bài 14 (bóng người); Bài 11, Bài 16 (cẳng tay và bàn tay)',
    note: 'Da hiện trong mờ làm bóng người; hệ mạch toàn thân, gan, ruột non, thận trái và tim nguyên đặt đúng vị trí giải phẫu theo cùng hệ toạ độ HRA; mạch tay/chân và mao mạch đầu chi dựng bổ sung vì file gốc chỉ có mạch thân; đã giảm lưới mạnh, tự làm vật liệu mô.',
  },
  {
    name: 'VH_M_Kidney_L + VH_M_Ureter_L + VH_M_Urinary_Bladder + VH_M_Pancreas — Thận, niệu quản, bàng quang, tuỵ (Visible Human Male)',
    author: 'HuBMAP Consortium / Human Reference Atlas (HRA) — CCF 3D Reference Object Library',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    url: 'https://github.com/hubmapconsortium/ccf-3d-reference-object-library/blob/main/VH_Male/v1.2/VH_M_Kidney_L.glb',
    usedIn: 'Sinh học 11 – Bài 13 Bài tiết và cân bằng nội môi (thận cắt dọc thấy vỏ, cột thận, tháp thận, nhú thận; niệu quản, bàng quang, tuỵ)',
    note: 'Giữ tên nút giải phẫu gốc (cortex, renal column, renal pyramid a–i, renal papilla a–i, bể thận, đài thận, niệu quản, bàng quang); gộp một file, giảm lưới, tự làm vật liệu mô; nephron và cầu thận dựng bổ sung.',
  },
  {
    name: 'FMA15629 — Tuyến trên thận phải (BodyParts3D 4.0)',
    author: 'BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    url: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html',
    usedIn: 'Sinh học 11 – Bài 13 Bài tiết và cân bằng nội môi (tuyến trên thận úp cực trên thận tiết aldosterone)',
    note: 'Lưới gốc isa_BP3D_4.0_obj_99.zip: FMA15629 right adrenal gland (FJ3130), đối chiếu isa_element_parts.txt. Đã đổi trục toạ độ, mm sang m, căn tâm tuyến, tính lại pháp tuyến mượt, tự làm vật liệu mô; tuyến trên thận phải lật gương khi đặt lên cực thận trái trong cảnh. Vùng dưới đồi và tuyến yên bài 13 dùng bản FMA62008nsn + FMA13889 ở mục dưới.',
  },
  {
    name: 'VH_M_Liver + VH_M_Gallbladder + VH_M_Pancreas + VH_M_Small_Intestine + SBU_M_Intestine_Large — Hệ tiêu hoá (Visible Human Male)',
    author: 'HuBMAP Consortium / Human Reference Atlas (HRA) — CCF 3D Reference Object Library',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    url: 'https://github.com/hubmapconsortium/ccf-3d-reference-object-library/tree/main/VH_Male/v1.2',
    usedIn: 'Sinh học 11 – Bài 8 Dinh dưỡng và tiêu hoá ở động vật (gan, túi mật, tuỵ, ruột non, đại tràng trong bóng người)',
    note: 'Giữ vỏ bao gan và dây chằng, túi mật, 5 phần tuỵ, tá/hỗng/hồi tràng, manh tràng, ruột thừa, các đoạn đại tràng và trực tràng đúng hệ toạ độ giải phẫu; đã gộp, giảm lưới và tự làm vật liệu mô. Lông ruột và dạ dày bốn ngăn do BIOGEN tự dựng.',
  },
  {
    name: 'BodyParts3D — nửa sọ + hàm + răng, thực quản FMA7131, dạ dày FMA7148, lách FMA7196, cơ hoành FMA13295',
    author: 'BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    url: 'https://github.com/Kevin-Mattheus-Moerman/BodyParts3D',
    usedIn: 'Sinh học 11 – Bài 8 Dinh dưỡng và tiêu hoá ở động vật (mặt cắt dọc giữa đầu người)',
    note: 'Sọ cắt dọc giữa giữ nửa trái (xương sọ mặt, hàm dưới, 14 răng trái, lợi, khí quản); dạ dày cắt cửa sổ mặt trước thấy nếp niêm mạc dựng bổ sung, lách và cơ hoành cùng hệ toạ độ. Lưỡi, khẩu cái, hầu, nắp thanh quản và 3 tuyến nước bọt không có trong bộ STL nên dựng bổ sung hồng be đúng vị trí. Đã gộp đỉnh, giảm lưới, pháp tuyến mượt, nén meshopt, tải lười.',
  },
  {
    name: 'Canis dirus Leidy (USNM V8306) + White-tailed Deer: Skull and Mandible (Odocoileus virginianus, EO404749)',
    author: 'Smithsonian Institution, National Museum of Natural History — Smithsonian Open Access',
    license: 'CC0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    url: 'https://3d.si.edu/object/3d/canis-dirus-leidy:6796319b-6445-435f-994b-2f40fd8d08e4',
    usedIn: 'Sinh học 11 – Bài 8 Dinh dưỡng và tiêu hoá ở động vật (sọ ăn thịt nanh/răng thịt so với sọ ăn cỏ răng hàm phẳng, khoảng trống)',
    note: 'Sọ thật quét 3D của Smithsonian, bỏ texture, giảm lưới, pháp tuyến mượt, nén meshopt cùng file Bài 8. Hàm dưới hươu (file 3D của bản ghi chỉ gồm hàm dưới): https://3d.si.edu/object/3d/white-tailed-deer-skull-and-mandible:fcc69841-d8be-4103-be0f-143e374c9ce6',
  },
  {
    name: 'Allen_M_Brain + VH_M_Spinal_Cord — Não bộ và tuỷ sống (Visible Human Male)',
    author: 'HuBMAP Consortium / Human Reference Atlas (HRA) — CCF 3D Reference Object Library',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    url: 'https://github.com/hubmapconsortium/ccf-3d-reference-object-library/blob/main/VH_Male/v1.2/Allen_M_Brain.glb',
    usedIn: 'Sinh học 11 – Bài 17 Cảm ứng ở động vật (não bộ, tuỷ sống); Bài 14 (hệ thần kinh)',
    note: 'Não Allen gốc 656.268 tam giác giảm còn khoảng 20 nghìn tam giác, giữ tên nút từng vùng não; tuỷ sống VH_M_Spinal_Cord giảm lưới; gộp một file neuro.glb tải lười, tự làm vật liệu mô. Neuron, synapse, da cắt lớp, tuỷ cắt ngang và cơ do BIOGEN tự dựng.',
  },
  {
    name: 'Allen_M_Brain + VH_M_Spinal_Cord — Não và tuỷ sống (Visible Human Male)',
    author: 'HuBMAP Consortium / Human Reference Atlas (HRA) — CCF 3D Reference Object Library',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    url: 'https://github.com/hubmapconsortium/ccf-3d-reference-object-library/blob/main/VH_Male/v1.2/Allen_M_Brain.glb',
    usedIn: 'Sinh học 11 – Bài 14 Khái quát cảm ứng ở sinh vật (não xử lí thông tin, tuỷ sống, thần kinh ống ở người); Bài 9 Hô hấp ở động vật (não Allen, giai đoạn túi khí chim và điều hoà hô hấp)',
    note: 'Não Allen gốc khoảng 656 nghìn tam giác đã giảm còn 32.229 tam giác, tuỷ sống 8.162 tam giác, giữ tên nút vùng não/đoạn tuỷ; cùng hệ toạ độ HRA nên chồng đúng vị trí; tự làm vật liệu mô. Da cắt lớp, thuỷ tức, giun dẹp và bóng người do BIOGEN tự dựng.',
  },
  {
    name: 'FMA62008nsn + FMA13889 — Vùng dưới đồi và tuyến yên',
    author: 'BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    url: 'https://raw.githubusercontent.com/Kevin-Mattheus-Moerman/BodyParts3D/main/assets/BodyParts3D_data/stl/FMA13889.stl',
    usedIn: 'Sinh học 11 – Bài 13 Bài tiết và cân bằng nội môi (vùng dưới đồi và tuyến yên tiết ADH); Bài 22 Sinh trưởng và phát triển ở động vật (tuyến yên tiết GH)',
    note: 'Hai file STL cùng hệ toạ độ BodyParts3D nên ghép khớp vị trí; hàn đỉnh, tính lại pháp tuyến mượt, đóng gói GLB tải lười, tự làm vật liệu mô. Phôi gà, gà, châu chấu, sâu–nhộng–bướm, nòng nọc–ếch và xương dài do BIOGEN tự dựng.',
  },
  {
    name: 'BodyParts3D — Tuyến nội tiết, tai ngoài, da đầu, tiểu não/cầu não/hành não',
    author: 'BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    url: 'https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/README_e.html',
    usedIn: 'Sinh học 11 – Bài 14 Khái quát cảm ứng (tuyến nội tiết, tai ngoài); Bài 17 Cảm ứng ở động vật (tiểu não, cầu não, hành não)',
    note: 'Bản ISA BP3D 4.0: thượng thận phải FMA15629, thượng thận trái FMA15630, tuyến yên FMA13889, vùng dưới đồi FMA62008, tuyến tùng FMA62033, tiểu não FMA67944, cầu não FMA67943, hành não FMA62004, tai ngoài FMA52781 (cắt một bên), da FMA7163 (chỉ cắt phần đầu, giảm lưới mạnh). Đã đổi hệ toạ độ, gom đỉnh giảm lưới, gộp một file bp3d-c2.glb tải lười, tự làm vật liệu mô.',
  },
  {
    name: 'VH_M_Eye_L — Nhãn cầu trái (Visible Human Male)',
    author: 'HuBMAP Consortium / Human Reference Atlas (HRA) — CCF 3D Reference Object Library',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    url: 'https://github.com/hubmapconsortium/ccf-3d-reference-object-library/blob/main/VH_Male/v1.2/VH_M_Eye_L.glb',
    usedIn: 'Sinh học 11 – Bài 14 Khái quát cảm ứng ở sinh vật (mắt tiếp nhận ánh sáng, tín hiệu thị giác)',
    note: 'Giữ củng mạc, giác mạc, mống mắt, đồng tử, thể thuỷ tinh, hắc mạc; đã giảm lưới, tự làm vật liệu mô. Nhãn cầu FMA12513 không có lưới riêng trong BodyParts3D nên dùng bản HRA này; mi mắt, lông mi, dây thần kinh thị giác và tai trong do BIOGEN tự dựng vì không có lưới mở tương ứng.',
  },
  {
    name: 'Medulla oblongata (FMA62004) — Hành não, trung khu hô hấp',
    author: 'BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    url: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html',
    usedIn: 'Sinh học 11 – Bài 9 Hô hấp ở động vật (hành não chứa trung khu hô hấp, đặt dưới não Allen)',
    note: 'BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. Lấy hai nửa hành não FJ1769 + FJ1831 (cùng Representation ID BP5693, Concept ID FMA62004) từ gói isa_BP3D_4.0_obj_99, gộp hàn đỉnh thành một lưới 12.096 tam giác, đổi trục mm sang mét, tự làm vật liệu mô hổ phách phát sáng; không sửa hình dạng gốc.',
  },
  {
    name: 'BarramundiFish — Cá chẽm (Lates calcarifer)',
    author: 'Microsoft — Khronos glTF Sample Assets',
    license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    url: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/BarramundiFish/glTF-Binary/BarramundiFish.glb',
    usedIn: 'Sinh học 11 – Bài 9 Hô hấp ở động vật (cá mở nắp mang một bên, bốn cung mang)',
    note: 'Mô hình cá thật có texture; tách mảng nắp mang một bên mở quanh bản lề, cung mang và tia mang dựng bổ sung trong khoang mang. Texture đã rút nhỏ, tải lười khi mở bài.',
  },
  {
    name: 'FMA7211 tinh hoàn + VH_F_Uterus/Ovary/Fallopian_Tube — Cơ quan sinh sản riêng lẻ',
    author: 'BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International; HuBMAP Consortium / Human Reference Atlas — CCF 3D Reference Object Library',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    url: 'https://raw.githubusercontent.com/Kevin-Mattheus-Moerman/BodyParts3D/main/assets/BodyParts3D_data/stl/FMA7211.stl',
    usedIn: 'Sinh học 11 – Bài 27 Sinh sản ở động vật (tinh hoàn cắt mặt trước, buồng trứng–ống dẫn trứng–tử cung cắt thấy niêm mạc, thai và nhau thai)',
    note: 'Tinh hoàn FMA7211 hàn đỉnh, pháp tuyến mượt, cắt mặt trước và dựng bổ sung ống sinh tinh cuộn, mào tinh, ống dẫn tinh. Tử cung, hai buồng trứng và hai ống dẫn trứng nữ VH_F giữ tên nút gốc, thành trước tử cung trong mờ, nang trứng/thể vàng và niêm mạc dựng bổ sung; gộp một file repro27.glb tải lười. Nguồn nữ: https://cdn.humanatlas.io/hra-releases/v1.2/models/VH_F_Uterus.glb',
  },
];

const EXTRA_SOURCES = [
  {
    name: 'Xương chi trước (xương cánh tay, xương quay, xương trụ, cổ tay, bàn tay, ngón tay)',
    author: 'BodyParts3D, © The Database Center for Life Science',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    url: 'https://lifesciencedb.jp/bp3d/',
    usedIn: 'Sinh học 12 – Bài 19 Các bằng chứng tiến hoá (cơ quan tương đồng ở chi trước)',
    note: 'Giảm lưới từng xương, tô màu theo xương tương đồng. Tay người giữ hình xương gốc; chi trước của chó, cá voi, dơi dựng bằng cách đổi tỉ lệ và xếp lại chính các xương này theo sơ đồ giải phẫu so sánh.',
  },
  {
    name: 'RDKit — toạ độ nguyên tử của các phân tử nhỏ',
    author: 'RDKit: Open-source cheminformatics (Greg Landrum và cộng đồng RDKit)',
    license: 'BSD-3-Clause',
    licenseUrl: 'https://github.com/rdkit/rdkit/blob/master/license.txt',
    url: 'https://www.rdkit.org',
    usedIn: 'Sinh học 11 – Bài 1, 2, 4, 5, 6, 7, 8, 9, 13 và Sinh học 12 – Bài 3 (O₂, CO₂, H₂O, glucose, ATP, NADPH, pyruvate, ethanol, lactose, RuBP, APG, G3P, các acid của chu trình Krebs)',
    note: 'Dựng hình dạng ba chiều từ công thức cấu tạo, tối ưu bằng trường lực MMFF nên góc và độ dài liên kết sát thực tế; màu theo quy ước hoá học (C xám đen, O đỏ, H trắng, N xanh dương, P cam). Các chất phóng to không cùng tỉ lệ để nhìn rõ.',
  },
  {
    name: 'Protein Data Bank — Hạt lõi nucleosome (1AOI)',
    author: 'Luger, K., Mader, A.W., Richmond, R.K., Sargent, D.F., Richmond, T.J. — RCSB Protein Data Bank / wwPDB',
    license: 'CC0',
    licenseUrl: 'https://www.wwpdb.org/about/usage-policies',
    url: 'https://www.rcsb.org/structure/1AOI',
    usedIn: 'Sinh học 12 – Bài 7 Cấu trúc nhiễm sắc thể (nucleosome: DNA quấn quanh lõi histone, sợi nhiễm sắc 30 nm xếp từ các nucleosome)',
    note: 'Lấy toạ độ nguyên tử thật từ mmCIF (1AOI: Crystal structure of the nucleosome core particle at 2.8 A resolution — phức hợp lõi histone H3/H4/H2A/H2B với đoạn DNA 146 cặp base), dựng mặt Gauss bằng marching cubes, tô màu theo chuỗi DNA và từng loại histone, ambient occlusion vào màu đỉnh, giảm lưới còn khoảng 13 nghìn tam giác, phủ thêm lớp quả cầu nguyên tử lên mặt, nén meshopt, tải lười.',
  },
  {
    name: 'Protein Data Bank — Ribosome 70S (4V51), tRNA Phe (1EHZ), RNA polymerase (2O5I)',
    author: '4V51: Selmer, M. và cộng sự; 1EHZ: Shi, H. và Moore, P.B.; 2O5I: Vassylyev, D.G. và cộng sự — RCSB Protein Data Bank / wwPDB',
    license: 'CC0',
    licenseUrl: 'https://www.wwpdb.org/about/usage-policies',
    url: 'https://www.rcsb.org/structure/4V51',
    usedIn: 'Sinh học 12 – Bài 2 Gene, phiên mã và dịch mã (RNA polymerase đang phiên mã, ribosome hai tiểu đơn vị với tRNA ở vị trí A/P/E và mRNA, tRNA tự do hình chữ L); Sinh học 10 – Bài 7, 24, 25 (ribosome trong tế bào chất, lưới rút gọn)',
    note: 'Lấy toạ độ nguyên tử thật từ mmCIF (4V51: Structure of the Thermus thermophilus 70S ribosome complexed with mRNA, tRNA and paromomycin; 1EHZ: The crystal structure of yeast phenylalanine tRNA; 2O5I: Crystal structure of the T. thermophilus RNA polymerase elongation complex), dựng mặt Gauss độ phân giải khoảng 5–8 Å bằng marching cubes, tô màu theo tiểu đơn vị/chuỗi, ambient occlusion vào màu đỉnh, giảm lưới và nén meshopt, tải lười. Link từng mục: https://www.rcsb.org/structure/1EHZ và https://www.rcsb.org/structure/2O5I',
  },
  {
    name: 'Protein Data Bank — Protein ức chế lac bám operator (1LBG), gắn chất cảm ứng (1LBH), β-galactosidase (1DP0), RNA polymerase (2O5I)',
    author: '1LBG và 1LBH: Lewis, M., Chang, G., Horton, N.C., Kercher, M.A., Pace, H.C., Lu, P.; 1DP0: Juers, D.H., Jacobson, R.H., Wigley, D., Zhang, X.J., Huber, R.E., Tronrud, D.E., Matthews, B.W.; 2O5I: Vassylyev, D.G. và cộng sự — RCSB Protein Data Bank / wwPDB',
    license: 'CC0',
    licenseUrl: 'https://www.wwpdb.org/about/usage-policies',
    url: 'https://www.rcsb.org/structure/1LBG',
    usedIn: 'Sinh học 12 – Bài 3 Điều hoà biểu hiện gene (operon lac đóng khi protein ức chế bám operator, mở khi chất cảm ứng gắn vào, β-galactosidase phân giải lactose)',
    note: 'Lấy toạ độ thật từ mmCIF (1LBG: Lactose operon repressor bound to 21-base pair symmetric operator DNA, alpha carbons only — dùng dimer bám operator; 1LBH: Intact lactose operon repressor with gratuitous inducer IPTG — dùng dimer kèm chất cảm ứng trong túi; 1DP0: E. coli beta-galactosidase at 1.7 angstrom — tetramer bốn chuỗi; 2O5I: Crystal structure of the T. thermophilus RNA polymerase elongation complex), dựng mặt Gauss độ phân giải khoảng 5–8 Å bằng marching cubes, tô màu theo chuỗi, ambient occlusion vào màu đỉnh, giảm lưới, nén meshopt, tải lười. Link từng mục: https://www.rcsb.org/structure/1LBH , https://www.rcsb.org/structure/1DP0 và https://www.rcsb.org/structure/2O5I',
  },
  {
    name: 'Protein Data Bank — Hemoglobin người (1A3N), sợi hemoglobin S (2HBS)',
    author: '1A3N: Tame, J.R., Vallone, B.; 2HBS: Harrington, D.J., Adachi, K., Royer Jr., W.E. — RCSB Protein Data Bank / wwPDB',
    license: 'CC0',
    licenseUrl: 'https://www.wwpdb.org/about/usage-policies',
    url: 'https://www.rcsb.org/structure/1A3N',
    usedIn: 'Sinh học 12 – Bài 4 Đột biến gene (hemoglobin bình thường, sợi hemoglobin S kết tụ kéo hồng cầu thành hình liềm)',
    note: 'Lấy toạ độ nguyên tử thật từ mmCIF (1A3N: Deoxy human hemoglobin; 2HBS: The high resolution crystal structure of deoxyhemoglobin S — chuỗi đôi tetramer HbS là đơn vị cấu trúc của sợi hồng cầu liềm), dựng mặt Gauss độ phân giải khoảng 5–8 Å, tô màu theo chuỗi α/β, ambient occlusion vào màu đỉnh, giảm lưới còn khoảng 10 nghìn tam giác mỗi mô hình, tải lười. Link mục sợi HbS: https://www.rcsb.org/structure/2HBS',
  },
  {
    name: 'Protein Data Bank — EcoRI bám DNA (1ERI), DNA ligase I (1X9N)',
    author: '1ERI: Kim, Y., Grable, J.C., Love, R., Greene, P.J., Rosenberg, J.M.; 1X9N: Pascal, J.M., O\'Brien, P.J., Tomkinson, A.E., Ellenberger, T. — RCSB Protein Data Bank / wwPDB',
    license: 'CC0',
    licenseUrl: 'https://www.wwpdb.org/about/usage-policies',
    url: 'https://www.rcsb.org/structure/1ERI',
    usedIn: 'Sinh học 12 – Bài 5 Công nghệ DNA tái tổ hợp (enzyme cắt giới hạn tại hai vị trí cắt gene insulin và một vị trí trên plasmid, ligase hàn hai mối nối)',
    note: 'Lấy toạ độ nguyên tử thật từ mmCIF (1ERI: X-ray structure of the DNA-Eco RI endonuclease-DNA recognition complex — dùng dimer protein của assembly sinh học; 1X9N: Crystal structure of human DNA ligase I bound to 5\'-adenylated, nicked DNA — dùng chuỗi protein, tô màu theo miền), dựng mặt Gauss bằng marching tetrahedra, ambient occlusion vào màu đỉnh, giảm lưới còn khoảng 13–15 nghìn tam giác, tải lười. Link mục ligase: https://www.rcsb.org/structure/1X9N',
  },
  {
    name: 'Blue Marble — ảnh vệ tinh Trái Đất',
    author: 'NASA Visible Earth (qua gói three-globe)',
    license: 'Phạm vi công cộng',
    licenseUrl: 'https://www.nasa.gov/nasa-brand-center/images-and-media/',
    url: 'https://visibleearth.nasa.gov/collection/1484/blue-marble',
    usedIn: 'Sinh học 12 – Bài 31 (sinh quyển)',
    note: 'Đã rút nhỏ còn 2048 × 1024.',
  },
  {
    name: 'FMA24474 — Xương đùi',
    author: 'BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    url: 'https://raw.githubusercontent.com/Kevin-Mattheus-Moerman/BodyParts3D/main/assets/BodyParts3D_data/stl/FMA24474.stl',
    usedIn: 'Sinh học 11 – Bài 22 (hormone sinh trưởng làm xương dài ra)',
    note: 'Đã giảm lưới, làm mượt, tô màu xương; bản xương trẻ tô thêm vệt xanh chỉ vị trí đĩa sụn tăng trưởng.',
  },
  {
    name: 'EZ-Tree — Cây sồi, cây tần bì, cây lá kim, bụi cây',
    author: 'Daniel Greenheck; ảnh vỏ cây: ambientCG',
    license: 'MIT; ảnh vỏ cây CC0 1.0',
    licenseUrl: 'https://github.com/dgreenheck/ez-tree/blob/main/LICENSE',
    url: 'https://github.com/dgreenheck/ez-tree',
    usedIn: 'Các bài có cảnh ngoài trời, sinh thái',
    note: 'Dựng sẵn thành mô hình tĩnh, rút nhỏ ảnh bề mặt.',
  },
  ...PROT_SOURCES.map(a => ({
    name: `Protein Data Bank — ${a.name}`,
    author: `${a.author} — RCSB Protein Data Bank / wwPDB (${a.code})`,
    license: 'CC0',
    licenseUrl: 'https://www.wwpdb.org/about/usage-policies',
    url: `https://www.rcsb.org/structure/${(/3J3Q/.exec(a.code)?.[0] ?? a.code.split(',')[0]).trim()}`,
    usedIn: a.usedIn,
    note: `${a.files.startsWith('mat') ? 'Bề mặt phân tử dựng từ toạ độ nguyên tử thật.' : 'Mỗi quả cầu là một nguyên tử thật nằm ở mặt ngoài protein.'} ${a.note}`,
  })),
  ...PROP_SOURCES.map(a => ({
    name: `Poly Haven — ${a.title} (${a.nameVi})`,
    author: 'Poly Haven',
    license: 'CC0 1.0',
    licenseUrl: 'https://polyhaven.com/license',
    url: a.url,
    usedIn: a.usedIn,
    note: 'Vật thật quét bằng ảnh; đã giảm lưới và rút nhỏ ảnh bề mặt để mở nhanh.',
  })),
  ...REAL_ANIMAL_SOURCES.map(a => ({
    name: `${a.title} — ${a.nameVi}`,
    author: a.author,
    license: a.license,
    licenseUrl: a.license === 'CC0 1.0' ? 'https://creativecommons.org/publicdomain/zero/1.0/' : 'https://creativecommons.org/licenses/by/4.0/',
    url: a.url,
    usedIn: 'Các bài về động vật (thư viện con vật thật dùng chung)',
    note: `Đã giảm lưới và rút nhỏ ảnh bề mặt để mở nhanh. ${a.note && !/hướng/.test(a.note) ? a.note : ''}`.trim(),
  })),
];

// Tên trong kho gốc ghi trước dấu gạch, tên tiếng Việt ghi sau: hiện tên tiếng Việt làm tiêu đề
const SOURCES = [...BASE_SOURCES, ...EXTRA_SOURCES].map(s => {
  const i = s.name.indexOf(' — ');
  const ten = i > 0 ? s.name.slice(i + 3) : s.name;
  return { ...s, ten: ten.charAt(0).toUpperCase() + ten.slice(1), tenGoc: i > 0 ? s.name.slice(0, i) : '' };
});


export const ModelSourcesPage: React.FC = () => {
  const [q, setQ] = React.useState('');
  const n = khongDau(q.trim());
  const ds = SOURCES.filter(s => !n || khongDau(`${s.name} ${s.author} ${s.usedIn} ${s.license}`).includes(n));
  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 pt-8 sm:px-6 lg:pt-12">
      <h1 className="text-3xl sm:text-4xl">Nguồn mô hình 3D</h1>
      <p className="mt-3 max-w-2xl text-lg text-slate-600">
        Cơ quan người, con vật, cây trong BIOGEN lấy từ các thư viện mô hình mở, đã kiểm tra giấy phép trước khi dùng.
        Mô hình còn lại do BIOGEN tự dựng.
      </p>
      <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Lọc theo tên, tác giả hoặc bài" aria-label="Lọc nguồn mô hình" className="o-nhap mt-6 max-w-md" />
      <p className="mt-4 text-[15px] text-slate-600">{ds.length} nguồn</p>
      <ul className="mt-2 border-t border-slate-200">
        {ds.map(s => (
          <li key={s.name} className="border-b border-slate-200">
            <details>
              <summary className="flex cursor-pointer list-none flex-wrap items-baseline gap-x-4 gap-y-1 py-4 [&::-webkit-details-marker]:hidden">
                <span className="min-w-0 flex-1 basis-72 font-semibold leading-snug text-slate-900 [overflow-wrap:anywhere]">{s.ten}</span>
                <span className="text-sm text-slate-600">{s.license}</span>
                <span className="lien-ket text-sm">Chi tiết</span>
              </summary>
              <dl className="grid gap-x-4 gap-y-2 pb-5 text-[15px] text-slate-700 sm:grid-cols-[7rem_minmax(0,1fr)]">
                {s.tenGoc && <><dt className="font-semibold">Tên trong kho</dt><dd className="[overflow-wrap:anywhere]">{s.tenGoc}</dd></>}
                <dt className="font-semibold">Tác giả</dt><dd>{s.author}</dd>
                <dt className="font-semibold">Giấy phép</dt><dd><a className="lien-ket" href={s.licenseUrl} target="_blank" rel="noreferrer">{s.license}</a></dd>
                <dt className="font-semibold">Dùng ở</dt><dd>{s.usedIn}</dd>
                <dt className="font-semibold">Ghi chú</dt><dd>{s.note}</dd>
                <dt className="font-semibold">Liên kết gốc</dt><dd><a className="lien-ket [overflow-wrap:anywhere]" href={s.url} target="_blank" rel="noreferrer">{s.url}</a></dd>
              </dl>
            </details>
          </li>
        ))}
      </ul>
      <h2 className="mt-12 text-2xl">Giọng đọc và phông chữ</h2>
      <p className="mt-3 max-w-2xl text-slate-600">
        Giọng đọc tiếng Anh thu sẵn bằng mô hình mở <a className="lien-ket" href="https://huggingface.co/hexgrad/Kokoro-82M" target="_blank" rel="noreferrer">Kokoro-82M</a> (giấy phép Apache 2.0),
        đọc theo phiên âm Anh – Anh ghi trong từng bài. Đây là giọng máy, không phải người thật.
        Phông chữ Be Vietnam Pro và Noto Sans dùng theo giấy phép SIL Open Font License 1.1.
      </p>
    </div>
  );
};
