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
- Kết quả: 362.608 byte (b64 ~490 KB), 65.180 tam giác, 41 nút.

## airway.glb — Phổi + khí quản

- Nguồn: `VH_Male/v1.4/3d-vh-m-lung.glb` (10.941.068 byte, 224.765 tam
  giác) + `VH_Male/v1.4/3d-vh-m-trachea.glb` (1.184.804 byte).
- Giữ phân thùy phế quản–phổi, cây phế quản chính và khí quản; bỏ sụn
  tiểu phế quản dạng mây điểm và rốn phổi chồng lớp.
- Kết quả: 250.160 byte (b64 ~338 KB), 35.535 tam giác, 50 nút.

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
- Kết quả: 471.808 byte (b64 ~615 KB), 59.446 tam giác, 109 nút.

