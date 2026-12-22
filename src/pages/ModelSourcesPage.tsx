import React from 'react';

/** Nguồn mô hình 3D dùng trong BIOGEN (đợt 3): ghi tên, tác giả, giấy phép, link.
 *  Chỉ dùng mô hình đã xác nhận giấy phép mở; không rõ giấy phép thì không dùng. */
const SOURCES = [
  {
    name: 'VH_M_Heart — Tim người (Visible Human Male)',
    author: 'HuBMAP Consortium / Human Reference Atlas (HRA) — CCF 3D Reference Object Library',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    url: 'https://github.com/hubmapconsortium/ccf-3d-reference-object-library/blob/main/VH_Male/v1.2/VH_M_Heart.glb',
    usedIn: 'Sinh học 11 – Bài 10 Tuần hoàn ở động vật (tim bốn ngăn, van tim)',
    note: 'Đã giảm lưới và tự làm vật liệu mô (màu theo bộ phận, vân bề mặt); giữ nguyên tên nút từng bộ phận để gắn nhãn song ngữ.',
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
