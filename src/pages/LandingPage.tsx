import React from 'react';
import { useNavigation, hrefFor } from '../hooks/useNavigation';
import { useAuth } from '../hooks/useAuth';
// Chunk 3D (~1 MB) chỉ tải khi khung mô hình mẫu sắp vào màn hình: trang chủ hiện chữ trước
const ModelLoader = React.lazy(() => import('../components/models3d/ModelLoader').then(m => ({ default: m.ModelLoader })));
const LazyModel: React.FC = () => {
  const ref = React.useRef<HTMLDivElement>(null);
  const [show, setShow] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || show) return;
    // Đã ở gần màn hình ngay khi mount thì tải luôn, không chờ observer
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight + 1200) { setShow(true); return; }
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { setShow(true); io.disconnect(); } }, { rootMargin: '1200px' });
    io.observe(el);
    // Fallback: observer lỗi/không bắn thì sau 1 giây vẫn tải, không kẹt placeholder
    const timer = window.setTimeout(() => setShow(true), 1000);
    return () => { io.disconnect(); window.clearTimeout(timer); };
  }, [show]);
  return (
    <div ref={ref}>
      {show ? (
        <React.Suspense fallback={<div className="h-[520px] rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-sm font-semibold text-slate-500" role="status">Đang tải mô hình 3D…</div>}>
          <ModelLoader modelId="m08_eukaryote" />
        </React.Suspense>
      ) : (
        <div className="h-[520px] rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-sm font-semibold text-slate-500" role="status">Đang tải mô hình 3D…</div>
      )}
    </div>
  );
};
import { LESSONS, CHAPTERS, TOTAL_TERMS } from '../data/bio10';
import { ArrowRight, KeyRound } from 'lucide-react';

const PARTS = [
  { title: 'Phần mở đầu', subtitle: 'Giới thiệu môn Sinh học và các cấp độ tổ chức sống', chapters: ['mo_dau'] },
  { title: 'Phần một', subtitle: 'Sinh học tế bào', chapters: ['chuong1', 'chuong2', 'chuong3', 'chuong4'] },
  { title: 'Phần hai', subtitle: 'Sinh học vi sinh vật và virus', chapters: ['chuong5', 'chuong6'] },
];

const STATS = [
  { value: `${LESSONS.length} bài`, label: 'Lý thuyết kèm mô hình 3D song ngữ' },
  { value: `${TOTAL_TERMS} thuật ngữ`, label: 'English Biology, IPA và phát âm' },
  { value: `${CHAPTERS.length - 1} chương`, label: 'Theo SGK Kết nối tri thức với cuộc sống' },
];

export const LandingPage: React.FC = () => {
  const { openJoinClassModal } = useNavigation();
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      {/* Giới thiệu */}
      <section className="py-10 md:py-14 border-b border-slate-300">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-700">
          Sinh học 10 · Kết nối tri thức với cuộc sống
        </p>
        <h1 className="mt-3 text-4xl sm:text-5xl text-slate-900">
          BIOGEN 10 <span className="text-slate-500 text-2xl sm:text-3xl">— Digital Biology Learning Hub</span>
        </h1>
        <p className="mt-4 max-w-3xl text-base text-slate-600 leading-relaxed">
          Kiến thức bám sát SGK, mô hình 3D xoay 360° có nhãn Việt – Anh, thuật ngữ English Biology
          kèm phát âm, tóm tắt bài bằng tiếng Anh, bài luyện tập và đấu trường.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href={hrefFor('knowledge_map')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors"
          >
            Bản đồ {LESSONS.length} bài học <ArrowRight className="h-4 w-4" />
          </a>
          <button
            onClick={openJoinClassModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-white border border-slate-300 hover:border-teal-700 hover:text-teal-800 text-sm font-semibold text-slate-700 transition-colors cursor-pointer"
          >
            <KeyRound className="h-4 w-4" /> Tham gia lớp
          </button>
        </div>

        <dl className="mt-10 grid grid-cols-1 sm:grid-cols-3 border-t border-slate-300">
          {STATS.map(s => (
            <div key={s.label} className="py-4 sm:pr-6 border-b sm:border-b-0 border-slate-200">
              <dt className="sr-only">{s.label}</dt>
              <dd className="text-lg font-bold text-slate-900">{s.value}</dd>
              <dd className="text-xs text-slate-500 mt-0.5">{s.label}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Mô hình mẫu */}
      <section className="py-10 border-b border-slate-300" aria-label="Mô hình 3D mẫu">
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <h2 className="text-xl text-slate-900">Mô hình mẫu — Bài 8. Tế bào nhân thực</h2>
          <a href={hrefFor('topic_detail', { topicId: 'bai08_te_bao_nhan_thuc' })} className="shrink-0 text-xs font-semibold text-teal-700 hover:underline underline-offset-4">
            Mở bài học →
          </a>
        </div>
        <LazyModel />
      </section>

      {/* Mục lục theo phần */}
      <section className="py-10 border-b border-slate-300">
        <h2 className="text-xl text-slate-900">Mục lục {LESSONS.length} bài</h2>
        <p className="text-sm text-slate-500 mt-1 mb-8">
          Mỗi bài có kiến thức chuẩn SGK (ghi trang), mô hình 3D nhãn Việt – Anh, thuật ngữ và tóm tắt tiếng Anh.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-10 gap-y-10">
          {PARTS.map(part => (
            <div key={part.title}>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-700">{part.title}</p>
              <h3 className="mt-1 text-base font-semibold text-slate-900 pb-3 border-b-2 border-slate-900">{part.subtitle}</h3>
              <ul>
                {LESSONS.filter(l => part.chapters.includes(l.chapter)).map(l => (
                  <li key={l.id} className="border-b border-slate-200">
                    <a
                      href={hrefFor('topic_detail', { topicId: l.id })}
                      className="group flex items-baseline justify-between gap-3 py-2.5 text-sm text-slate-700 hover:text-teal-800"
                    >
                      <span>
                        {l.titleVi}
                        <span className="block text-xs italic text-slate-400">{l.titleEn}</span>
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 self-center text-slate-300 group-hover:text-teal-700" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Hai cổng người dùng */}
      <section className="py-10 grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
        <div>
          <h2 className="text-xl text-slate-900 pb-3 border-b-2 border-slate-900">Học sinh</h2>
          <ul className="mt-4 space-y-2 text-sm text-slate-600 list-disc pl-5">
            <li>Tham gia lớp bằng mã giáo viên cung cấp</li>
            <li>Xoay mô hình 3D, bấm từng bộ phận, đổi nhãn Việt / Anh</li>
            <li>Học thuật ngữ có IPA, nghe phát âm, đọc tóm tắt tiếng Anh</li>
            <li>Hỏi Bio-Bot tra cứu SGK có ghi trang; luyện tập và đấu trường 15 câu</li>
          </ul>
          <a href={hrefFor('student_dashboard')} className="mt-5 inline-block px-5 py-2.5 rounded-md bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors">
            Vào bảng học tập
          </a>
        </div>
        <div>
          <h2 className="text-xl text-slate-900 pb-3 border-b-2 border-slate-900">Giáo viên</h2>
          <ul className="mt-4 space-y-2 text-sm text-slate-600 list-disc pl-5">
            <li>Tải danh sách học sinh, hệ thống tự sinh tài khoản cho cả lớp</li>
            <li>Tạo lớp, cấp mã tham gia, giao phiếu bài tập và chấm điểm</li>
            <li>Xuất bảng điểm Excel, in phiếu cấp tài khoản</li>
            <li>Duyệt ngân hàng câu hỏi theo SGK, mở phòng đấu trực tiếp</li>
          </ul>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={hrefFor('register')} className="px-5 py-2.5 rounded-md bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors">
              Đăng ký tài khoản giáo viên
            </a>
            <a href={hrefFor('teacher_dashboard')} className="px-5 py-2.5 rounded-md bg-white border border-slate-300 hover:border-teal-700 hover:text-teal-800 text-sm font-semibold text-slate-700 transition-colors">
              Bảng điều khiển
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
