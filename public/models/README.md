# Mô hình cơ quan 3D (GLB)

Mọi file lấy từ thư viện 3D Reference Object Library của Human Reference
Atlas (HuBMAP Consortium), giấy phép **CC BY 4.0** (xác nhận trong README
của repo gốc; ghi nguồn khi sử dụng/phân phối lại):
https://github.com/hubmapconsortium/ccf-3d-reference-object-library

Mỗi mô hình có bản `.glb` và bản `.glb.b64` (base64 của cùng file, vì kênh
đẩy code chỉ nhận UTF-8; web tải bản `.b64` lười rồi giải mã tại chỗ).
Xử lý bằng glTF Transform 4.5.1: `weld` → `simplify` → `meshopt`
(EXT_meshopt_compression + KHR_mesh_quantization, giải mã bằng
MeshoptDecoder đóng gói sẵn trong three, không cần decoder ngoài/CDN).
Giữ nguyên tên nút từng bộ phận để gắn nhãn song ngữ.

## heart.glb — Tim cắt mở + mạch lớn + động mạch vành

- Nguồn: `VH_Male/v1.2/VH_M_Heart.glb` (4.071.500 byte, 164.119 tam giác)
  + `VH_Male/v1.2/VH_M_Blood_Vasculature_Heart.glb` (2.833.072 byte,
  153.505 tam giác).
- Tim cắt phẳng mặt trán z = 0,046 m bằng boolean ngoại tuyến
  (manifold3d `trim_by_plane`): mặt cắt bịt kín thành nút `*_cap` riêng
  (vòng thành cơ, khoang vẫn mở), thấy thành thất trái dày hơn thất phải.
  Tâm nhĩ phải được vá lưới (loại 1.059 mảnh vụn, vá cụm lỗi 2 mm) trước
  khi cắt. Động mạch vành cắt theo cùng mặt phẳng; mạch lớn giữ nguyên
  đầu mạch tự nhiên, lòng mạch ở đầu cắt dựng bổ sung trong code.
- Lá van gốc dạng khối đặc được thay bằng lá van mỏng + dây chằng nối
  cơ nhú dựng trong `src/components/models3d/kits/organ.tsx` đúng vị trí
  vòng van/cơ nhú của lưới gốc.
- Kết quả: 339.984 byte (b64 ~454 KB), 65.180 tam giác, 41 nút.

## airway.glb — Phổi + khí quản

- Nguồn: `VH_Male/v1.4/3d-vh-m-lung.glb` (10.941.068 byte, 224.765 tam
  giác) + `VH_Male/v1.4/3d-vh-m-trachea.glb` (1.184.804 byte).
- Giữ phân thùy phế quản–phổi, cây phế quản chính và khí quản; bỏ sụn
  tiểu phế quản dạng mây điểm và rốn phổi chồng lớp.
- Kết quả: 339.984 byte (b64 ~454 KB), 35.535 tam giác, 50 nút.

## body.glb — Bóng người + hệ mạch + cơ quan bụng

- Nguồn: `VH_Male/v1.2/VH_M_Skin.glb` (5.931.700 byte),
  `VH_Male/v1.4/3d-vh-m-blood-vasculature.glb` (18.047.792 byte),
  `VH_Male/v1.2/VH_M_Liver.glb`, `VH_Male/v1.2/VH_M_Small_Intestine.glb`,
  `VH_Male/v1.2/VH_M_Kidney_L.glb` và tim nguyên từ `VH_M_Heart.glb`.
  Tất cả cùng hệ toạ độ giải phẫu HRA nên đặt chồng là đúng vị trí.
- Da hiện trong mờ; gan giữ vỏ bao + dây chằng liềm, thận giữ vỏ bao +
  rốn thận, bỏ mạch mắt/võng mạc và chi tiết gan chồng lớp.
- Vùng chậu của nút da `VH_M_skin` đã được làm phẳng/nhẵn trực tiếp
  trong GLB thành hình nhân trung tính kiểu SGK (chiếu mặt trước/sau
  vùng chậu lên bề mặt trơn + làm mượt Laplacian), áp dụng cho mọi bài
  dùng `body.glb`. Bài 27 sinh sản không dùng cơ thể trần, chỉ sơ đồ
  mặt cắt cơ quan kiểu SGK.
- Kết quả: 339.984 byte (b64 ~454 KB), 59.446 tam giác, 109 nút.

## neuro.glb — Não bộ + tuỷ sống (b11_bai17, bai14)

- Nguồn: `VH_Male/v1.2/Allen_M_Brain.glb` (11.977.312 byte, 656.268 tam
  giác) + `VH_Male/v1.2/VH_M_Spinal_Cord.glb` (489.992 byte), CC BY 4.0.
- Não: weld → simplify ratio 0,03/error 0,1 còn ~20.265 tam giác (giữ
  tên nút từng vùng não, chất trắng ẩn khi hiển thị); tuỷ sống simplify
  ratio 0,4 còn ~6.522 tam giác. Gộp một cảnh rồi meshopt.
- Join gộp 283 lưới nhỏ của não thành 2 lưới + tuỷ 1 lưới (giảm draw call).
- Kết quả: 339.984 byte (b64 ~454 KB), ~26.800 tam giác, 3 lưới.

## brain.glb + spinal.glb — Não Allen và tuỷ sống

- Nguồn: `VH_Male/v1.2/Allen_M_Brain.glb` (11.977.312 byte, ~656 nghìn
  tam giác) và `VH_Male/v1.2/VH_M_Spinal_Cord.glb` (489.992 byte,
  16.358 tam giác), CC BY 4.0.
- Xử lý glTF Transform 4.5.1: weld → simplify (não ratio 0,032, tuỷ
  0,5) → meshopt. Kết quả: brain 612.580 byte, 32.229 tam giác;
  spinal 105.928 byte, 8.162 tam giác. Giữ tên nút vùng não Allen và
  đoạn tuỷ; cùng hệ toạ độ HRA nên chồng khít não–tuỷ.

## pituitary.glb — Vùng dưới đồi + tuyến yên (b11_bai13 GĐ4, b11_bai22)

- Nguồn: BodyParts3D, © The Database Center for Life Science licensed
  under CC Attribution 4.0 International. File STL `FMA62008nsn`
  (vùng dưới đồi, 17.690 tam giác) + `FMA13889` (tuyến yên, 5.052 tam
  giác), cùng hệ toạ độ nên ghép khớp.
- Xử lý: hàn đỉnh trùng, tính lại pháp tuyến mượt, chuẩn hoá tâm/tỉ lệ,
  đóng gói GLB 2 nút `hypothalamus`/`pituitary`, tải lười dạng .b64.
- Kết quả: 339.984 byte (b64 ~454 KB), 22.742 tam giác.

## bp3d-c2.glb — Cơ quan người BodyParts3D (b11_bai14, bai17)

- Nguồn: BodyParts3D, © The Database Center for Life Science licensed
  under CC Attribution 4.0 International (bản ISA BP3D 4.0, OBJ giảm
  99%, https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/README_e.html).
- Nút: thượng thận phải FMA15629 (FJ3130), thượng thận trái FMA15630
  (FJ3129), tuyến yên FMA13889 (FJ1796), vùng dưới đồi FMA62008
  (FJ1760+FJ1808), tuyến tùng FMA62033 (FJ1795), tiểu não FMA67944
  (FJ1781+FJ1830), cầu não FMA67943 (FJ1775+FJ1822), hành não FMA62004
  (FJ1769+FJ1831), tai ngoài FMA52781 (FJ2811, cắt một bên x<−40 mm),
  da FMA7163 (FJ2810, chỉ cắt phần đầu z>1.400 mm).
- Xử lý: toạ độ mm (x ngang, y sâu, z cao) đổi sang mét cảnh (x, z, −y);
  gom đỉnh theo ô 1–9 mm (da đầu 9 mm, giảm mạnh 24.582 → 6.368 tam
  giác), pháp tuyến mượt, giữ tên nút `bp3d_*`.
- Kết quả: 339.984 byte (b64 ~454 KB), ~19.700 tam giác, 10 nút.
- Nhãn cầu FMA12513 không có lưới riêng trong BodyParts3D (chỉ có
  buồng/lớp nhãn cầu) nên mắt bài 14 giữ GLB HRA `c1c-eye.glb.b64`
  (VH_M_Eye_L, CC BY 4.0); tai trong/ốc tai không có lưới mở tương ứng
  nên giữ sơ đồ thủ công kèm tai ngoài thật.

## c1c-endocrine.glb.b64 — Tuyến trên thận (b11_bai13 GĐ4)

- Nguồn: BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International
- Lưới gốc BodyParts3D 4.0 `isa_BP3D_4.0_obj_99.zip`, đối chiếu
  `isa_element_parts.txt`: tuyến trên thận phải FMA15629 (FJ3130,
  2.294 tam giác), tuyến yên FMA13889 (FJ1796, 1.164 tam giác), vùng
  dưới đồi FMA62008 (FJ1760 + FJ1808, 4.078 tam giác).
- Xử lý: toạ độ mm (x trái, y sau, z lên) đổi sang mét cảnh (x, z, −y);
  mỗi tuyến căn tâm hộp bao về gốc, hàn đỉnh trùng, pháp tuyến mượt;
  không giảm lưới. Tuyến trên thận phải lật gương khi đặt lên cực thận
  trái trong cảnh bài 13 GĐ4.
- Kết quả: GLB 184.892 byte (b64 246.524 byte), 7.536 tam giác, 4 nút
  `FMA15629_right_adrenal_gland`, `FMA13889_pituitary_gland`,
  `FMA62008_hypothalamus_a/b`. Bài 13 chỉ dùng nút tuyến trên thận
  FMA15629 của file này; vùng dưới đồi + tuyến yên bài 13 dùng
  `pituitary.glb` (FMA62008nsn + FMA13889) ở mục trên.

## medulla.glb — Hành não BodyParts3D FMA62004 (b11_bai09 GĐ4)

- Nguồn: BodyParts3D, © The Database Center for Life Science licensed
  under CC Attribution 4.0 International
  (https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html,
  giấy phép https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html).
- Lấy từ gói `isa_BP3D_4.0_obj_99.zip`: hai nửa hành não `FJ1769.obj`
  + `FJ1831.obj`, cùng Representation ID BP5693, Concept ID FMA62004
  (Medulla oblongata), mỗi nửa khoảng 6.050 tam giác.
- Xử lý: gộp hai nửa, hàn đỉnh trùng, đổi trục BodyParts3D (mm: x
  ngang, y âm về phía trước, z lên) sang trục cảnh (m: x, z, −y),
  giữ nguyên hình dạng gốc, không giảm lưới. Tâm hộp bao
  [−0,00065; 1,485; 0,0678] m.
- Kết quả: 339.984 byte (b64 ~454 KB), 6.052 đỉnh, 12.096 tam giác,
  1 nút `medulla_oblongata_FMA62004`. Đặt dưới não Allen
  (brain.glb.b64, HRA CC BY 4.0), tô hổ phách phát sáng làm trung
  khu hô hấp.

## c1a-bai08-real.glb.b64 — Mô hình thật Bài 8 Sinh 11 (GĐ2–GĐ4)

- BodyParts3D, © The Database Center for Life Science licensed under
  CC Attribution 4.0 International. STL lấy qua
  https://raw.githubusercontent.com/Kevin-Mattheus-Moerman/BodyParts3D/main/assets/BodyParts3D_data/stl/<MÃ>.stl
  Xương sọ mặt trái + xương không đôi (FMA52734/52735/52736/52740/9710/
  52739/52789/52893/53646/53648/53650/53656/54738), hàm dưới FMA52748,
  xương móng FMA52749, 14 răng trái, lợi FMA59763/FMA59764, khí quản
  FMA7394: cắt mặt phẳng dọc giữa, giữ nửa trái, mặt cắt hướng camera.
  Thực quản FMA7131 cắt mở mặt trước; dạ dày FMA7148 cắt cửa sổ mặt
  trước thấy nếp niêm mạc; lách FMA7196, cơ hoành FMA13295 cùng hệ toạ
  độ. Lưỡi/khẩu cái/hầu/nắp thanh quản/3 tuyến nước bọt không có trong
  bộ STL, dựng bổ sung hồng be trong `kits/c1a.tsx` đúng vị trí.
- Smithsonian Open Access CC0: sọ *Canis dirus* Leidy USNM V8306
  (https://3d.si.edu/object/3d/canis-dirus-leidy:6796319b-6445-435f-994b-2f40fd8d08e4)
  và hàm dưới hươu đuôi trắng (file 3D của bản ghi chỉ gồm hàm dưới) *Odocoileus virginianus* EO404749
  (https://3d.si.edu/object/3d/white-tailed-deer-skull-and-mandible:fcc69841-d8be-4103-be0f-143e374c9ce6);
  bỏ texture, giữ hình học thật (nanh/răng thịt so với răng hàm phẳng,
  khoảng trống răng nanh, hốc mắt lỗ thật).
- Xử lý: gộp đỉnh (weld) → giảm lưới meshoptimizer theo từng nút →
  pháp tuyến mượt → lượng tử hoá + meshopt (glTF Transform 4.5.1).
  Một file tải lười khi mở Bài 8, mọi giai đoạn dùng chung cache.

## c1b-barramundi.glb.b64 — Cá chẽm Bài 9

- BarramundiFish, Microsoft, Khronos glTF Sample Assets, CC0 1.0:
  https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/BarramundiFish/glTF-Binary/BarramundiFish.glb
  Tách nắp mang một bên mở bản lề; cung mang dựng bổ sung trong khoang.


## repro27.glb.b64 — Cơ quan sinh sản Bài 27

- Tinh hoàn FMA7211: BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International; STL https://raw.githubusercontent.com/Kevin-Mattheus-Moerman/BodyParts3D/main/assets/BodyParts3D_data/stl/FMA7211.stl (278 tam giác), đổi trục mm sang mét, hàn đỉnh, pháp tuyến mượt.
- Tử cung, buồng trứng trái/phải, ống dẫn trứng trái/phải nữ VH_F: HuBMAP Consortium / Human Reference Atlas, CCF 3D Reference Object Library, CC BY 4.0; file VH_F_Uterus.glb, VH_F_Ovary_L.glb, VH_F_Ovary_R.glb, VH_F_Fallopian_Tube_L.glb, VH_F_Fallopian_Tube_R.glb từ https://cdn.humanatlas.io/hra-releases/v1.2/models/ giữ tên nút giải phẫu gốc.
- Gộp một GLB tải lười khi mở Bài 27; ống sinh tinh, mào tinh, nang trứng, thể vàng, niêm mạc, thai/nhau/dây rốn dựng bổ sung trong kits/c4b.tsx.
