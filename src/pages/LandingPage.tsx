import React from 'react';
import { useNavigation, hrefFor } from '../hooks/useNavigation';
import { useAuth } from '../hooks/useAuth';
// Chunk 3D (~1 MB) chỉ tải khi khung mô hình mẫu sắp vào màn hình: trang chủ hiện chữ trước
const ModelLoader = React.lazy(() => import('../components/models3d/ModelLoader').then(m => ({ default: m.ModelLoader })));
const LazyModel: React.FC<{ modelId: string }> = ({ modelId }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const [show, setShow] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || show) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight + 1200) { setShow(true); return; }
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { setShow(true); io.disconnect(); } }, { rootMargin: '1200px' });
    io.observe(el);
    const timer = window.setTimeout(() => setShow(true), 1000);
    return () => { io.disconnect(); window.clearTimeout(timer); };
  }, [show]);
  const placeholder = (
    <div className="h-[520px] rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-sm font-semibold text-slate-500" role="status">Đang tải mô hình 3D…</div>
  );
  return (
    <div ref={ref}>
      {show ? (
        <React.Suspense fallback={placeholder}>
          <ModelLoader modelId={modelId} />
        </React.Suspense>
      ) : placeholder}
    </div>
  );
};
import { LESSONS, CHAPTERS, TOTAL_TERMS } from '../data/bio10';
import { TOC_11, LESSONS_11, TOTAL_TERMS_11 } from '../data/bio11';
import { LessonLibrary } from '../components/LessonLibrary';
import type { Grade } from '../data/curriculum';
import { ArrowRight, KeyRound } from 'lucide-react';

export function useGrade(): [Grade, (g: Grade) => void] {
  const [grade, setGradeState] = React.useState<Grade>(() => {
    try {
      const v = Number(localStorage.getItem('biogen_grade'));
      return v === 11 || v === 12 ? (v as Grade) : 10;
    } catch { return 10; }
  });
  const setGrade = (g: Grade) => {
    setGradeState(g);
    try { localStorage.setItem('biogen_grade', String(g)); } catch { /* bỏ qua */ }
  };
  return [grade, setGrade];
}

export const LandingPage: React.FC = () => {
  const { openJoinClassModal } = useNavigation();
  const { user } = useAuth();
  const [grade, setGrade] = useGrade();
  const stats = grade === 11
    ? [
        { value: `${LESSONS_11.length} bài pilot`, label: `Trong mục lục ${TOC_11.length} bài SGK Sinh học 11` },
        { value: `${TOTAL_TERMS_11} thuật ngữ`, label: 'English Biology, IPA và phát âm' },
        { value: '5 chương', label: 'Phần ba: Sinh học cơ thể – KNTT' },
      ]
    : grade === 12
      ? [
          { value: 'Sắp có', label: 'Sinh học 12 đang biên soạn' },
          { value: `${LESSONS.length + LESSONS_11.length} bài`, label: 'Đã mở ở khối 10 và pilot khối 11' },
          { value: 'KNTT', label: 'Kết nối tri thức với cuộc sống' },
        ]
      : [
          { value: `${LESSONS.length} bài`, label: 'Lý thuyết kèm mô hình 3D song ngữ' },
          { value: `${TOTAL_TERMS} thuật ngữ`, label: 'English Biology, IPA và phát âm' },
          { value: `${CHAPTERS.length - 1} chương`, label: 'Theo SGK Kết nối tri thức với cuộc sống' },
        ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      {/* Giới thiệu */}
      <section className="py-8 md:py-12 border-b border-slate-300">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-700">
          Sinh học {grade} · Kết nối tri thức với cuộc sống{grade === 11 ? ' · Pilot' : grade === 12 ? ' · Sắp có' : ''}
        </p>
        <h1 className="mt-3 text-4xl sm:text-5xl text-slate-900">
          BIOGEN {grade} <span className="text-slate-500 text-2xl sm:text-3xl">— Kho học liệu Sinh học 3D song ngữ</span>
        </h1>
        <p className="mt-4 max-w-3xl text-base text-slate-600 leading-relaxed">
          Kiến thức bám sát SGK, mô hình 3D xoay 360° có nhãn Việt – Anh, thuật ngữ English Biology
          kèm phát âm IPA, tóm tắt bài bằng tiếng Anh, bài luyện tập và đấu trường.
          {grade === 11 && ' Khối 11 đang mở pilot 3 bài: Bài 4 Quang hợp, Bài 10 Tuần hoàn, Bài 17 Cảm ứng ở động vật.'}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a href="#kho-hoc-lieu"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors">
            Vào kho học liệu <ArrowRight className="h-4 w-4" />
          </a>
          <button onClick={openJoinClassModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-white border border-slate-300 hover:border-teal-700 hover:text-teal-800 text-sm font-semibold text-slate-700 transition-colors cursor-pointer">
            <KeyRound className="h-4 w-4" /> Tham gia lớp
          </button>
        </div>
        <dl className="mt-8 grid grid-cols-1 sm:grid-cols-3 border-t border-slate-300">
          {stats.map(s => (
            <div key={s.label} className="py-4 sm:pr-6 border-b sm:border-b-0 border-slate-200">
              <dt className="sr-only">{s.label}</dt>
              <dd className="text-lg font-bold text-slate-900">{s.value}</dd>
              <dd className="text-xs text-slate-500 mt-0.5">{s.label}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Kho học liệu: lọc + lưới thẻ bài */}
      <section id="kho-hoc-lieu" className="scroll-mt-24 py-8 border-b border-slate-300">
        <h2 className="text-xl font-bold text-slate-900">Kho học liệu Sinh học {grade}</h2>
        <p className="mb-5 mt-1 text-sm text-slate-500">
          Lọc theo lớp, chương, loại học liệu hoặc tìm theo tên bài. Mỗi bài đã mở có mô hình 3D nhãn Việt – Anh, kiến thức SGK, thuật ngữ IPA và luyện tập.
        </p>
        <LessonLibrary grade={grade} setGrade={setGrade} />
      </section>

      {/* Mô hình mẫu */}
      {grade !== 12 && (
        <section className="py-10 border-b border-slate-300" aria-label="Mô hình 3D mẫu">
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <h2 className="text-xl text-slate-900">
              {grade === 11 ? 'Mô hình mẫu — Bài 4. Quang hợp ở thực vật' : 'Mô hình mẫu — Bài 8. Tế bào nhân thực'}
            </h2>
            <a href={hrefFor('topic_detail', { topicId: grade === 11 ? 'b11_bai04_quang_hop' : 'bai08_te_bao_nhan_thuc' })}
              className="shrink-0 text-xs font-semibold text-teal-700 hover:underline underline-offset-4">
              Mở bài học →
            </a>
          </div>
          <LazyModel key={grade} modelId={grade === 11 ? 'b11_m04_photosynthesis' : 'm08_eukaryote'} />
        </section>
      )}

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
      {user && <p className="sr-only">Đã đăng nhập</p>}
    </div>
  );
};
