import React from 'react';
import { useNavigation, hrefFor } from '../hooks/useNavigation';
import { useAuth } from '../hooks/useAuth';
import { useGrade } from '../lib/khoi-lop';
import { ALL_LESSON_BY_ID, type Grade } from '../data/curriculum';
import { KHO_BAI, BAI_THEO_ID, baiMoGanNhat, keTheoChuong, boSoBai } from '../lib/kho-bai';
import { AnhMoHinh, TieuBan, phanTram } from '../components/TieuBan';
import { ChonKhoi } from '../components/ChonKhoi';
import { MoHinhXoay } from '../components/MoHinhXoay';
import { formatBioFormula } from '../utils/formulaFormatter';
import { speakEnglish } from '../utils/speech';
import { Check, Volume2, X } from 'lucide-react';

// Bài dùng để giới thiệu "một bài học có gì": lấy câu hỏi và thuật ngữ thật của bài đó
const BAI_MAU: Record<Grade, string> = { 10: 'bai08_te_bao_nhan_thuc', 11: 'b11_bai10_tuan_hoan', 12: 'b12_bai01_dna_tai_ban' };

const CauThu: React.FC<{ id: string }> = ({ id }) => {
  const bai = ALL_LESSON_BY_ID[id];
  const [chon, setChon] = React.useState<number | null>(null);
  const [k, setK] = React.useState(0);
  React.useEffect(() => { setChon(null); setK(0); }, [id]);
  if (!bai?.mcq.length) return null;
  const [hoi, luaChon, dung, giaiThich] = bai.mcq[k % bai.mcq.length];
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      <p className="text-sm text-slate-600">Câu luyện tập, {boSoBai(bai.titleVi)}</p>
      <p className="mt-2 text-lg font-semibold leading-snug text-slate-900">{formatBioFormula(hoi)}</p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {luaChon.map((o, j) => {
          const xong = chon !== null, la = j === dung, sai = xong && chon === j && !la;
          return (
            <button key={j} disabled={xong} onClick={() => setChon(j)} style={{ opacity: 1 }}
              className={`flex min-h-12 items-center gap-3 rounded-lg border px-4 py-2.5 text-left text-[15px] ${xong && la ? 'border-teal-600 bg-teal-50 font-semibold text-teal-900' : sai ? 'border-rose-500 bg-rose-50 text-rose-900' : 'border-slate-300 bg-white text-slate-800'} ${xong ? '' : 'hover:border-teal-600'}`}>
              <span className="flex-1">{formatBioFormula(o)}</span>
              {xong && la && <Check className="h-5 w-5 shrink-0 text-teal-700" aria-label="Đáp án đúng" />}
              {sai && <X className="h-5 w-5 shrink-0 text-rose-600" aria-label="Chưa đúng" />}
            </button>
          );
        })}
      </div>
      <div className="mt-4 min-h-[3.5rem]" aria-live="polite">
        {chon !== null && (
          <>
            <p className="text-[15px] text-slate-700"><b className={chon === dung ? 'text-teal-800' : 'text-rose-700'}>{chon === dung ? 'Đúng.' : 'Chưa đúng.'}</b> {formatBioFormula(giaiThich)}</p>
            <button onClick={() => { setChon(null); setK(k + 1); }} className="lien-ket mt-2 text-[15px]">Câu khác</button>
          </>
        )}
      </div>
    </div>
  );
};

const TuThu: React.FC<{ id: string }> = ({ id }) => {
  const bai = ALL_LESSON_BY_ID[id];
  if (!bai) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      <p className="text-sm text-slate-600">Thuật ngữ của bài, bấm loa để nghe</p>
      <ul className="mt-2 divide-y divide-slate-200">
        {bai.terms.slice(0, 4).map(t => (
          <li key={t[0]} className="flex items-center gap-3 py-3">
            <button onClick={() => speakEnglish(t[0])} aria-label={`Nghe ${t[0]}`} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100"><Volume2 className="h-5 w-5" /></button>
            <span className="min-w-0">
              <span className="font-semibold text-slate-900">{t[0]}</span> <span className="ipa text-[15px] text-slate-600">{t[2]}</span>
              <span className="block text-[15px] text-slate-600">{t[1]}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

const HoiNhanh: React.FC = () => {
  const { navigate } = useNavigation();
  const [q, setQ] = React.useState('');
  return (
    <form className="mt-4 flex flex-col gap-2 sm:flex-row" onSubmit={e => {
      e.preventDefault();
      if (!q.trim()) return;
      try { sessionStorage.setItem('biobot_cau_hoi', q.trim()); } catch { /* bỏ qua */ }
      navigate('bio_bot');
    }}>
      <input className="o-nhap flex-1" value={q} onChange={e => setQ(e.target.value)} placeholder="Ví dụ: Enzyme hoạt động thế nào?" aria-label="Câu hỏi cho Bio-Bot" />
      <button className="nut nut-chinh shrink-0">Hỏi Bio-Bot</button>
    </form>
  );
};

export const LandingPage: React.FC = () => {
  const { openJoinClassModal } = useNavigation();
  const { user, userProgress } = useAuth();
  const [grade, setGrade] = useGrade();
  const ke = React.useMemo(() => keTheoChuong(grade), [grade]);
  const ganNhat = React.useMemo(() => baiMoGanNhat(), []);
  const mau = BAI_MAU[grade];
  const toiKe = () => document.getElementById('ke-bai')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <>
      <section className="overflow-hidden bg-teal-900 text-white">
        <div className="khung grid items-center gap-x-8 gap-y-6 pb-8 pt-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:pb-10 lg:pt-12">
          <div className="relative z-10">
            <h1 className="text-[2.125rem] leading-[1.2] sm:text-5xl sm:leading-[1.18] lg:text-[2.625rem] xl:text-[3.5rem]"><span className="sm:block">Mỗi bài Sinh học, </span><span className="sm:block">một mô hình 3D</span></h1>
            <p className="mt-5 max-w-[34rem] text-lg leading-relaxed text-teal-100">
              {KHO_BAI.length} bài lớp 10, 11 và 12 theo SGK Kết nối tri thức với cuộc sống.
              Xoay mô hình, bấm vào từng bộ phận để đọc tên Việt – Anh, rồi luyện câu hỏi của bài.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button onClick={toiKe} className="nut nut-bang min-h-12 px-6 text-base">Chọn bài học</button>
              {!user && <button onClick={openJoinClassModal} className="nut nut-bang-vien min-h-12 px-6 text-base">Vào lớp bằng mã</button>}
            </div>
            <p className="mt-4 text-[15px] text-teal-200">Xem bài không cần đăng nhập.</p>
          </div>
          <div className="relative mx-auto w-full max-w-[46rem]" style={{ containerType: 'inline-size' }}>
            <MoHinhXoay />
            <p className="mt-2 text-center text-[15px] text-teal-100">
              Tế bào động vật, bài 8 Sinh học 10.{' '}
              <a href={hrefFor('topic_detail', { topicId: 'bai08_te_bao_nhan_thuc' })} className="font-semibold text-white underline decoration-teal-300 underline-offset-4 hover:decoration-white">Mở mô hình đầy đủ</a>
            </p>
          </div>
        </div>
      </section>

      <section id="ke-bai" className="khung pb-6 pt-10 lg:pt-14">
        {ganNhat && (
          <a href={hrefFor('topic_detail', { topicId: ganNhat.id })} className="mb-10 flex items-center gap-4 rounded-xl border border-slate-200 p-3 hover:border-teal-600 sm:max-w-xl">
            <span className="khay block h-[72px] w-24 shrink-0 overflow-hidden p-1.5"><AnhMoHinh modelId={ganNhat.modelId} ngay /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm text-slate-600">Bài em mở gần nhất</span>
              <span className="block font-semibold leading-snug text-slate-900">{ganNhat.ten}</span>
              <span className="block text-sm text-slate-600">Sinh học {ganNhat.grade}, bài {ganNhat.lesson}{phanTram(userProgress[ganNhat.id]) > 0 ? `, đã học ${phanTram(userProgress[ganNhat.id])}%` : ''}</span>
            </span>
            <span className="nut nut-phu hidden shrink-0 sm:inline-flex">Học tiếp</span>
          </a>
        )}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl sm:text-4xl">Chọn bài học</h2>
            <p className="mt-2 text-slate-600">{KHO_BAI.filter(b => b.grade === grade).length} bài Sinh học {grade}, xếp theo chương trong SGK.</p>
          </div>
          <ChonKhoi grade={grade} setGrade={setGrade} />
        </div>
        {/* Mục lục như SGK: tên phần, rồi mỗi chương một hàng. Máy tính: tên chương bên trái, bài bên phải. Điện thoại: bài vuốt ngang */}
        <div className="mt-8">
          {ke.map(k => (
            <React.Fragment key={k.key}>
              {k.phan && <h3 className="ten-phan"><span>{k.phan.so}</span>{k.phan.ten}</h3>}
              <section aria-labelledby={`ke-${k.key}`} className="chuong">
                <h4 id={`ke-${k.key}`} className={k.so ? 'ten-chuong' : 'ten-chuong phan'}>{k.so && <span>{k.so}</span>}{k.ten}</h4>
                <div className="ke-truot">{k.baiHoc.map(b => <TieuBan key={b.id} bai={b} />)}</div>
              </section>
            </React.Fragment>
          ))}
        </div>
        <p className="mt-10"><a href={hrefFor('knowledge_map')} className="lien-ket">Tìm theo tên bài và chương</a></p>
      </section>

      <section className="khay mt-10 !rounded-none py-12 lg:py-16">
        <div className="khung">
          <h2 className="max-w-2xl text-3xl sm:text-4xl">Xem mô hình xong, thử sức luôn</h2>
          <p className="mt-3 max-w-2xl text-lg text-slate-600">
            Bài nào cũng có kiến thức theo SGK, thuật ngữ tiếng Anh kèm phiên âm và câu hỏi chấm ngay. Đây là phần lấy từ bài {BAI_THEO_ID[mau]?.lesson} Sinh học {grade}.
          </p>
          <div className="mt-8 grid items-start gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <CauThu id={mau} />
            <TuThu id={mau} />
          </div>
          <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div className="py-3">
              <h3 className="text-xl">Còn chỗ chưa hiểu</h3>
              <p className="mt-1 text-slate-600">Bio-Bot tìm câu trả lời trong nội dung SGK của cả ba khối và ghi rõ lấy từ bài nào.</p>
              <HoiNhanh />
            </div>
            <div className="py-3 lg:pl-6">
              <h3 className="text-xl">Muốn thi với bạn</h3>
              <p className="mt-1 text-slate-600">Làm bộ 15 câu một mình, hoặc hai bạn đấu với nhau trên cùng một máy.</p>
              <a href={hrefFor('challenges')} className="nut nut-phu mt-4">Vào đấu trường</a>
            </div>
          </div>
        </div>
      </section>

      <section className="khung py-12 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
          <div>
            <h2 className="text-3xl sm:text-4xl">Dành cho giáo viên</h2>
            <p className="mt-3 text-lg text-slate-600">Dùng bài học để dạy trên lớp, rồi giao bài và theo dõi kết quả ở cùng một chỗ.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {user ? <a href={hrefFor('teacher_dashboard')} className="nut nut-chinh">Mở bảng điều khiển</a> : <>
                <a href={hrefFor('register')} className="nut nut-chinh">Đăng kí tài khoản giáo viên</a>
                <a href={hrefFor('login')} className="nut nut-phu">Đăng nhập</a>
              </>}
            </div>
          </div>
          <dl className="grid gap-x-10 sm:grid-cols-2">
            {[
              ['Tạo lớp', 'Tải danh sách học sinh lên, hệ thống tạo tài khoản cho cả lớp và cấp mã vào lớp.'],
              ['Giao bài', 'Giao phiếu bài tập có hạn nộp, xem bài làm, chấm điểm và ghi lời phê.'],
              ['Theo dõi', 'Xem tiến độ từng học sinh, xuất bảng điểm ra Excel.'],
              ['Thi đấu', 'Chiếu trận đấu hai người lên màn hình, cả lớp cùng theo dõi.'],
            ].map(([a, b]) => (
              <div key={a} className="border-t border-slate-200 py-5"><dt className="font-semibold text-slate-900">{a}</dt><dd className="mt-1 text-slate-600">{b}</dd></div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
};
