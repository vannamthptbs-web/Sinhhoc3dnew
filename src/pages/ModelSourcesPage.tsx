import React from 'react';

/** Nguồn mô hình 3D dùng trong BIOGEN (đợt 3): ghi tên, tác giả, giấy phép, link.
 *  Chỉ dùng mô hình đã xác nhận giấy phép mở; không rõ giấy phép thì không dùng. */
const SOURCES = [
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
    usedIn: 'Sinh học 11 – Bài 10 Tuần hoàn ở động vật (vòng tuần hoàn lớn và nhỏ trong cơ thể)',
    note: 'Da hiện trong mờ làm bóng người; hệ mạch toàn thân, gan, ruột non, thận trái và tim nguyên đặt đúng vị trí giải phẫu theo cùng hệ toạ độ HRA; mạch tay/chân và mao mạch đầu chi dựng bổ sung vì file gốc chỉ có mạch thân; đã giảm lưới mạnh, tự làm vật liệu mô.',
  },
  {
    name: 'VH_M_Kidney_L + VH_M_Ureter_L + VH_M_Urinary_Bladder + VH_M_Pancreas — Thận, niệu quản, bàng quang, tuỵ (Visible Human Male)',
    author: 'HuBMAP Consortium / Human Reference Atlas (HRA) — CCF 3D Reference Object Library',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    url: 'https://github.com/hubmapconsortium/ccf-3d-reference-object-library/blob/main/VH_Male/v1.2/VH_M_Kidney_L.glb',
    usedIn: 'Sinh học 11 – Bài 13 Bài tiết và cân bằng nội môi (thận cắt dọc thấy vỏ, cột thận, tháp thận, nhú thận; niệu quản, bàng quang, tuỵ)',
    note: 'Giữ tên nút giải phẫu gốc (cortex, renal column, renal pyramid a–i, renal papilla a–i, bể thận, đài thận, niệu quản, bàng quang); gộp một file, giảm lưới, tự làm vật liệu mô; nephron, cầu thận và tuyến trên thận dựng bổ sung.',
  },
  {
    name: 'VH_M_Liver + VH_M_Gallbladder + VH_M_Pancreas + VH_M_Small_Intestine + SBU_M_Intestine_Large — Hệ tiêu hoá (Visible Human Male)',
    author: 'HuBMAP Consortium / Human Reference Atlas (HRA) — CCF 3D Reference Object Library',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    url: 'https://github.com/hubmapconsortium/ccf-3d-reference-object-library/tree/main/VH_Male/v1.2',
    usedIn: 'Sinh học 11 – Bài 8 Dinh dưỡng và tiêu hoá ở động vật (gan, túi mật, tuỵ, ruột non, đại tràng trong bóng người)',
    note: 'Giữ vỏ bao gan và dây chằng, túi mật, 5 phần tuỵ, tá/hỗng/hồi tràng, manh tràng, ruột thừa, các đoạn đại tràng và trực tràng đúng hệ toạ độ giải phẫu; đã gộp, giảm lưới và tự làm vật liệu mô. Dạ dày, thực quản, mặt cắt đầu, lông ruột, dạ dày bốn ngăn và sọ thú do BIOGEN tự dựng.',
  },
];

export const ModelSourcesPage: React.FC = () => (
  <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
    <h1 className="text-2xl font-extrabold text-slate-900">Nguồn mô hình 3D</h1>
    <p className="mt-3 text-sm leading-relaxed text-slate-600">
      Các mô hình cơ quan người trong BIOGEN lấy từ thư viện mô hình tham chiếu mở,
      giấy phép đã được kiểm tra trước khi dùng. Mô hình còn lại (thực vật, động vật,
      vi mô) do BIOGEN tự dựng bằng kỹ thuật hình học trong mã nguồn.
    </p>
    <div className="mt-6 space-y-4">
      {SOURCES.map(s => (
        <article key={s.name} className="rounded-lg border border-slate-300 bg-white p-4 text-sm">
          <h2 className="font-bold text-slate-900">{s.name}</h2>
          <dl className="mt-2 space-y-1 text-slate-700">
            <div><dt className="inline font-semibold">Tác giả: </dt><dd className="inline">{s.author}</dd></div>
            <div>
              <dt className="inline font-semibold">Giấy phép: </dt>
              <dd className="inline">
                <a className="text-teal-800 underline underline-offset-4" href={s.licenseUrl} target="_blank" rel="noreferrer">{s.license}</a>
              </dd>
            </div>
            <div><dt className="inline font-semibold">Dùng ở: </dt><dd className="inline">{s.usedIn}</dd></div>
            <div><dt className="inline font-semibold">Ghi chú: </dt><dd className="inline">{s.note}</dd></div>
            <div>
              <dt className="inline font-semibold">Link gốc: </dt>
              <dd className="inline break-all">
                <a className="text-teal-800 underline underline-offset-4" href={s.url} target="_blank" rel="noreferrer">{s.url}</a>
              </dd>
            </div>
          </dl>
        </article>
      ))}
    </div>
  </div>
);
