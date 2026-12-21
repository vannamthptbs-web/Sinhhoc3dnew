import React from 'react';
import { useNavigation, hrefFor } from '../hooks/useNavigation';
import { useAuth } from '../hooks/useAuth';
// Chunk 3D (~1 MB) chỉ tải khi khung mô hình mẫu sắp vào màn hình: trang chủ hiện chữ trước
const ModelLoader = React.lazy(() => import('../components/models3d/ModelLoader').then(m => ({ default: m.ModelLoader })));
class ModelBoundary extends React.Component<{ fallback: React.ReactNode; children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}
const LazyModel: React.FC<{ modelId: string }> = ({ modelId }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const [show, setShow] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || show) return;
    // Chỉ tải 3D khi người dùng cuộn gần tới khung mô hình (không ép tải sau 1 giây:
    // trang chủ nhẹ, và lỗi tải chunk 3D không làm sập phần chữ/kho học liệu).
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { setShow(true); io.disconnect(); } }, { rootMargin: '600px' });
    io.observe(el);
    return () => io.disconnect();
  }, [show]);
  const placeholder = (
    <div className="h-[420px] sm:h-[520px] rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-sm font-semibold text-slate-500" role="status">Cuộn tới đây để tải mô hình 3D…</div>
  );
  return (
    <div ref={ref}>
      {show ? (
        <ModelBoundary fallback={(
          <div className="h-[420px] sm:h-[520px] rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center px-6 text-center text-sm font-semibold text-slate-500" role="status">
            Chưa tải được mô hình 3D (mạng yếu hoặc trình duyệt chưa hỗ trợ). Bấm “Mở bài học” để xem nội dung bài.
          </div>
        )}>
          <React.Suspense fallback={placeholder}>
            <ModelLoader modelId={modelId} />
          </React.Suspense>
        </ModelBoundary>
      ) : placeholder}
    </div>
  );
};
import { LESSONS, CHAPTERS, TOTAL_TERMS, TOTAL_QUESTIONS } from '../data/bio10';
import { TOC_11, LESSONS_11, TOTAL_TERMS_11 } from '../data/bio11';
import { TOC_12, LESSONS_12, TOTAL_TERMS_12 } from '../data/bio12';
import { LessonLibrary } from '../components/LessonLibrary';
import type { Grade } from '../data/curriculum';
import {
  ArrowRight, KeyRound, Boxes, Languages, ListChecks, Swords, Bot, GraduationCap,
} from 'lucide-react';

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

// Số liệu suy từ dữ liệu thật, không ghi cứng: thêm bài mới là trang tự cập nhật.
const OPEN_10 = LESSONS.length;
const OPEN_11 = LESSONS_11.length;
const TOTAL_11 = TOC_11.length;
const OPEN_12 = LESSONS_12.length;
const TOTAL_12 = TOC_12.length;
const OPEN_ALL = OPEN_10 + OPEN_11 + OPEN_12;
const TERMS_ALL = TOTAL_TERMS + TOTAL_TERMS_11 + TOTAL_TERMS_12;
const QUESTIONS_ALL = TOTAL_QUESTIONS
  + LESSONS_11.reduce((n, l) => n + l.mcq.length + l.tf.length, 0)
  + LESSONS_12.reduce((n, l) => n + l.mcq.length + l.tf.length, 0);

const FEATURES = [
  {
    icon: Boxes, title: 'Mô hình 3D song ngữ',
    desc: 'Xoay 360°, bấm từng bộ phận, đổi nhãn Việt – Anh; chuyển động theo đúng cơ chế sinh học.',
    href: '#kho-hoc-lieu', cta: 'Xem kho học liệu',
  },
  {
    icon: Languages, title: 'English Biology + IPA',
    desc: `${TERMS_ALL} thuật ngữ có phiên âm IPA, nghe phát âm và tóm tắt bài bằng tiếng Anh.`,
    href: hrefFor('english_bio'), cta: 'Học thuật ngữ',
  },
  {
    icon: ListChecks, title: 'Luyện tập theo bài',
    desc: `${QUESTIONS_ALL} câu trắc nghiệm và đúng – sai bám SGK, chấm ngay và xem lại câu sai.`,
    href: '#kho-hoc-lieu', cta: 'Chọn bài luyện',
  },
  {
    icon: Swords, title: 'Đấu trường',
    desc: 'Đấu 15 câu tính điểm và thời gian, hoặc giáo viên mở phòng đấu trực tiếp cho cả lớp.',
    href: hrefFor('challenges'), cta: 'Vào đấu trường',
  },
  {
    icon: Bot, title: 'Bio-Bot tra SGK',
    desc: 'Hỏi đáp dựa trên nội dung SGK đã mở, có ghi nguồn trang và thuật ngữ tiếng Anh.',
    href: hrefFor('bio_bot'), cta: 'Hỏi Bio-Bot',
  },
  {
    icon: GraduationCap, title: 'Lớp học cho giáo viên',
    desc: 'Tạo lớp, cấp mã tham gia, giao phiếu bài tập, chấm điểm và xuất bảng điểm Excel.',
    href: hrefFor('register'), cta: 'Đăng ký giáo viên',
  },
];

export const LandingPage: React.FC = () => {
  const { openJoinClassModal } = useNavigation();
  const { user } = useAuth();
  const [grade, setGrade] = useGrade();

  const gradeCards: { g: Grade; title: string; line: string; open: number; total?: number; note: string }[] = [
    { g: 10, title: 'Sinh học 10', line: `${OPEN_10} bài lý thuyết đã mở`, open: OPEN_10, note: `${CHAPTERS.length - 1} chương · Sinh học tế bào, vi sinh vật và virus` },
    { g: 11, title: 'Sinh học 11', line: `${OPEN_11}/${TOTAL_11} bài đã mở`, open: OPEN_11, total: TOTAL_11, note: '5 chương · Sinh học cơ thể, đang mở dần theo chương' },
    { g: 12, title: 'Sinh học 12', line: `pilot ${OPEN_12}/${TOTAL_12} bài đã mở`, open: OPEN_12, total: TOTAL_12, note: '8 chương · Di truyền, tiến hoá, sinh thái; đang mở dần theo chương' },
  ];

  const stats = [
    { value: `${OPEN_ALL} bài đã mở`, label: `Khối 10: ${OPEN_10} bài · Khối 11: ${OPEN_11}/${TOTAL_11} · Khối 12 pilot: ${OPEN_12}/${TOTAL_12} bài` },
    { value: `${TERMS_ALL} thuật ngữ`, label: 'English Biology, IPA và phát âm' },
    { value: `${QUESTIONS_ALL} câu luyện tập`, label: 'Trắc nghiệm và đúng – sai theo bài' },
    { value: 'KNTT', label: 'Bám SGK Kết nối tri thức với cuộc sống' },
  ];

  const pickGrade = (g: Grade) => {
    setGrade(g);
    document.getElementById('kho-hoc-lieu')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      {/* Giới thiệu */}
      <section className="py-8 md:py-12 border-b border-slate-300">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-700">
          Sinh học 10–12 · Kết nối tri thức với cuộc sống · Thầy Nguyễn Văn Nam – THPT Bình Sơn
        </p>
        <h1 className="mt-3 text-4xl sm:text-5xl text-slate-900">
          BIOGEN <span className="text-teal-700">10–12</span>{' '}
          <span className="text-slate-500 text-2xl sm:text-3xl">— Kho học liệu Sinh học 3D song ngữ</span>
        </h1>
        <p className="mt-4 max-w-3xl text-base text-slate-600 leading-relaxed">
          Kiến thức bám sát SGK, mô hình 3D xoay 360° có nhãn Việt – Anh, thuật ngữ English Biology
          kèm phát âm IPA, tóm tắt bài bằng tiếng Anh, luyện tập, đấu trường và Bio-Bot tra SGK.
          Xem bài không cần đăng nhập; học sinh vào lớp bằng mã giáo viên cung cấp.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a href="#kho-hoc-lieu"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors">
            Vào kho học liệu <ArrowRight className="h-4 w-4" />
          </a>
          <button onClick={openJoinClassModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-white border border-slate-300 hover:border-teal-700 hover:text-teal-800 text-sm font-semibold text-slate-700 transition-colors cursor-pointer">
            <KeyRound className="h-4 w-4" /> Tham gia lớp bằng mã
          </button>
          <a href={hrefFor('english_bio')} className="text-sm font-semibold text-teal-800 hover:underline underline-offset-4">
            English Biology →
          </a>
          <a href={hrefFor('bio_bot')} className="text-sm font-semibold text-teal-800 hover:underline underline-offset-4">
            Hỏi Bio-Bot →
          </a>
        </div>

        {/* Thẻ khối: số bài mở thật + thanh tiến độ mở bài */}
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3" role="list" aria-label="Chọn khối học">
          {gradeCards.map(c => (
            <button key={c.g} onClick={() => pickGrade(c.g)} aria-pressed={grade === c.g}
              className={`rounded-2xl border bg-white p-4 text-left transition-colors cursor-pointer ${grade === c.g ? 'border-teal-700 ring-2 ring-teal-100' : 'border-slate-200 hover:border-teal-600'}`}>
              <span className="flex items-baseline justify-between gap-2">
                <span className="text-base font-bold text-slate-900">{c.title}</span>
                <span className={`text-sm font-bold ${c.open ? 'text-teal-800' : 'text-slate-400'}`}>{c.line}</span>
              </span>
              <span className="mt-1 block text-xs leading-relaxed text-slate-500">{c.note}</span>
              {c.total ? (
                <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
                  <span className="block h-full rounded-full bg-teal-600" style={{ width: `${Math.round((c.open / c.total) * 100)}%` }} />
                </span>
              ) : (
                <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
                  <span className={`block h-full rounded-full ${c.open ? 'w-full bg-teal-600' : 'w-0'}`} />
                </span>
              )}
            </button>
          ))}
        </div>

        <dl className="mt-8 grid grid-cols-2 lg:grid-cols-4 border-t border-slate-300">
          {stats.map(s => (
            <div key={s.label} className="py-4 pr-4 border-b lg:border-b-0 border-slate-200">
              <dt className="sr-only">{s.label}</dt>
              <dd className="text-lg font-bold text-slate-900">{s.value}</dd>
              <dd className="text-xs text-slate-500 mt-0.5">{s.label}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Tính năng */}
      <section id="tinh-nang" className="scroll-mt-24 py-10 border-b border-slate-300" aria-label="Tính năng">
        <h2 className="text-xl font-bold text-slate-900">Học Sinh học theo 6 cách</h2>
        <p className="mb-5 mt-1 text-sm text-slate-500">Mỗi bài đã mở đều có đủ: kiến thức SGK, mô hình 3D, thuật ngữ IPA, tóm tắt tiếng Anh và luyện tập.</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(f => (
            <a key={f.title} href={f.href}
              className="group rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-teal-600">
              <f.icon className="h-6 w-6 text-teal-700" aria-hidden="true" />
              <h3 className="mt-3 text-[15px] font-bold text-slate-900">{f.title}</h3>
              <p className="mt-1 text-[13px] leading-relaxed text-slate-600">{f.desc}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-teal-800 group-hover:underline underline-offset-4">
                {f.cta} <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Kho học liệu: lọc + lưới thẻ bài */}
      <section id="kho-hoc-lieu" className="scroll-mt-24 py-8 border-b border-slate-300">
        <h2 className="text-xl font-bold text-slate-900">Kho học liệu Sinh học {grade}</h2>
        <p className="mb-5 mt-1 text-sm text-slate-500">
          Lọc theo lớp, chương, loại học liệu hoặc tìm theo tên bài. Bài ghi “Đã mở” học được ngay;
          bài “Sắp có” đang biên soạn theo mục lục SGK.
        </p>
        <LessonLibrary grade={grade} setGrade={setGrade} />
      </section>

      {/* Mô hình mẫu */}
      {(
        <section className="py-10 border-b border-slate-300" aria-label="Mô hình 3D mẫu">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <h2 className="text-xl text-slate-900">
              {grade === 12 ? 'Mô hình mẫu — Bài 2. Dịch mã: ribosome trượt trên mRNA' : grade === 11 ? 'Mô hình mẫu — Bài 4. Quang hợp ở thực vật' : 'Mô hình mẫu — Bài 8. Tế bào nhân thực'}
            </h2>
            <a href={hrefFor('topic_detail', { topicId: grade === 12 ? 'b12_bai02_truyen_dat_thong_tin' : grade === 11 ? 'b11_bai04_quang_hop' : 'bai08_te_bao_nhan_thuc' })}
              className="shrink-0 text-xs font-semibold text-teal-700 hover:underline underline-offset-4">
              Mở bài học →
            </a>
          </div>
          <LazyModel key={grade} modelId={grade === 12 ? 'b12_m02_translation' : grade === 11 ? 'b11_m04_photosynthesis' : 'm08_eukaryote'} />
          <p className="mt-2 text-xs text-slate-500">Kéo để xoay 360°, bấm từng bộ phận để xem tên Việt – Anh. Mô hình minh họa, không theo tỉ lệ thật.</p>
        </section>
      )}

      {/* Hai cổng người dùng */}
      <section className="py-10 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="text-xl text-slate-900 pb-3 border-b-2 border-slate-900">Học sinh</h2>
          <ul className="mt-4 space-y-2 text-sm text-slate-600 list-disc pl-5">
            <li>Tham gia lớp bằng mã giáo viên cung cấp</li>
            <li>Xoay mô hình 3D, bấm từng bộ phận, đổi nhãn Việt / Anh</li>
            <li>Học thuật ngữ có IPA, nghe phát âm, đọc tóm tắt tiếng Anh</li>
            <li>Hỏi Bio-Bot tra cứu SGK có ghi trang; luyện tập và đấu trường 15 câu</li>
          </ul>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={hrefFor('student_dashboard')} className="px-5 py-2.5 rounded-md bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors">
              Vào bảng học tập
            </a>
            <button onClick={openJoinClassModal} className="px-5 py-2.5 rounded-md bg-white border border-slate-300 hover:border-teal-700 hover:text-teal-800 text-sm font-semibold text-slate-700 transition-colors cursor-pointer">
              Nhập mã lớp
            </button>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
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
