# Mô hình cơ quan 3D (GLB)

## heart.glb — Tim người

- Nguồn gốc: `VH_M_Heart.glb`, thư viện 3D Reference Object Library của
  Human Reference Atlas (HuBMAP Consortium), bản VH_Male v1.2:
  https://raw.githubusercontent.com/hubmapconsortium/ccf-3d-reference-object-library/main/VH_Male/v1.2/VH_M_Heart.glb
- Giấy phép: CC BY 4.0 (ghi nguồn khi sử dụng/phân phối lại).
- Xử lý bằng glTF Transform 4.5.1: `weld` → `simplify --ratio 0.5 --error 0.001`
  → `meshopt` (EXT_meshopt_compression + KHR_mesh_quantization, giải mã bằng
  MeshoptDecoder đóng gói sẵn trong three, không cần decoder ngoài/CDN).
- Dung lượng: 4.071.500 byte → 405.300 byte; 164.119 → 83.925 tam giác.
  Giữ nguyên toàn bộ tên nút (van hai lá/ba lá/động mạch chủ/động mạch phổi,
  cơ nhú, tâm nhĩ trái/phải, tâm thất phải/trái, vách liên thất).
- Động mạch chủ và mạch phổi không có trong file gốc, được dựng bổ sung
  bằng ống cong trong `src/components/models3d/kits/organ.tsx`.
