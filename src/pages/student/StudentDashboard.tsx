import React, { useEffect, useMemo } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { hrefFor, useNavigation } from '../../hooks/useNavigation';
import { useGrade } from '../../lib/khoi-lop';
import { BAI_THEO_ID, KHO_BAI, baiMoGanNhat, keTheoChuong } from '../../lib/kho-bai';
import { AnhMoHinh, phanTram } from '../../components/TieuBan';
import { ChonKhoi } from '../../components/ChonKhoi';

export const StudentDashboard: React.FC = () => {
  const { user, classes, userProgress } = useAuth();
  const { openJoinClassModal } = useNavigation();
  const [grade, setGrade] = useGrade();
  const ke = useMemo(() => keTheoChuong(grade), [grade]);
  // Lần đầu vào, chưa chọn khối: lấy theo tên lớp (11A2 thì mở Sinh học 11)
  const tenLop = classes.find(c => user?.classIds.includes(c.id))?.name;
  useEffect(() => {
    const k = Number(tenLop?.match(/1[012]/)?.[0]);
    try { if ((k === 11 || k === 12) && !localStorage.getItem('biogen_grade')) setGrade(k); } catch { /* bỏ qua */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenLop]);
  if (!user) return null;

  const p = (id: string) => userProgress[id];
  const daHoc = KHO_BAI.filter(b => phanTram(p(b.id)) > 0);
  const coDiem = daHoc.filter(b => p(b.id)?.practiceAttempts || (p(b.id)?.practiceScore || 0) > 0);
  const trungBinh = coDiem.length ? Math.round(coDiem.reduce((n, b) => n + (p(b.id)?.practiceScore || 0), 0) / coDiem.length) : null;
  const huyHieu = daHoc.filter(b => phanTram(p(b.id)) >= 70 && (p(b.id)?.practiceScore || 0) >= 70).length;
  const lop = classes.find(c => user.classIds.includes(c.id));
  // Bài học tiếp: bài mở gần nhất, chưa mở bài nào thì bài đầu tiên của khối đang chọn
  const dangHoc = baiMoGanNhat() || [...daHoc].sort((a, b) => String(p(b.id)?.lastStudiedAt).localeCompare(String(p(a.id)?.lastStudiedAt)))[0];
  const tiep = dangHoc || BAI_THEO_ID[ke[0]?.baiHoc[0]?.id];
  const pct = phanTram(p(tiep?.id));
  const xpCap = user.xp % 500;

  return (
    <div className="khung pb-16 pt-8 lg:pt-12">
      <h1 className="text-3xl sm:text-4xl">Chào {user.fullName}</h1>
      <p className="mt-2 text-lg text-slate-600">
        {lop ? <>Lớp {lop.name}, mã {lop.code}. </> : 'Em chưa vào lớp nào. '}
        <button onClick={openJoinClassModal} className="lien-ket text-base">{lop ? 'Vào thêm lớp khác' : 'Vào lớp bằng mã'}</button>
      </p>

      <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        {tiep && (
          <section className="khay flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
            <div className="aspect-[4/3] w-full shrink-0 sm:w-56"><AnhMoHinh modelId={tiep.modelId} ngay /></div>
            <div className="min-w-0">
              <p className="text-[15px] text-slate-600">{dangHoc ? 'Bài em mở gần nhất' : 'Bắt đầu với bài này'}</p>
              <h2 className="mt-1 text-2xl leading-snug">{tiep.ten}</h2>
              <p className="mt-1 text-slate-600">Sinh học {tiep.grade}, bài {tiep.lesson}{pct > 0 ? `, đã học ${pct}%` : ''}</p>
              <a href={hrefFor('topic_detail', { topicId: tiep.id })} className="nut nut-chinh mt-5">{pct > 0 ? 'Học tiếp' : 'Vào bài'}</a>
            </div>
          </section>
        )}
        <section className="rounded-xl border border-slate-200 p-5 sm:p-6">
          <h2 className="text-xl">Bài tập thầy cô giao</h2>
          <p className="mt-1.5 text-slate-600">Làm phiếu học tập, nộp bài và xem lời phê.</p>
          <a href={hrefFor('student_assignments')} className="nut nut-phu mt-4">Xem bài tập</a>
          <div className="mt-6 border-t border-slate-200 pt-5">
            <p className="flex items-baseline justify-between gap-3"><span className="font-semibold text-slate-900">Cấp {user.level}</span><span className="text-[15px] tabular-nums text-slate-600">{user.xp} XP, còn {500 - xpCap} XP lên cấp</span></p>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-200" aria-hidden="true"><div className="h-full rounded-full bg-amber-300" style={{ width: `${xpCap / 5}%` }} /></div>
          </div>
        </section>
      </div>

      <dl className="mt-8 grid grid-cols-3 gap-4 border-y border-slate-200 py-6">
        {[
          [`${daHoc.length}/${KHO_BAI.length}`, 'bài đã học'],
          [trungBinh === null ? 'Chưa có' : `${trungBinh}%`, 'đúng trung bình'],
          [String(huyHieu), 'huy hiệu bài học'],
        ].map(([so, chu]) => (
          <div key={chu} className="flex flex-col-reverse"><dt className="text-[15px] text-slate-600">{chu}</dt><dd className="text-2xl font-bold tabular-nums text-slate-900 sm:text-3xl">{so}</dd></div>
        ))}
      </dl>

      <section className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-2xl sm:text-3xl">Tiến độ theo chương</h2>
          <ChonKhoi grade={grade} setGrade={setGrade} />
        </div>
        <ul className="mt-5 border-t border-slate-200">
          {ke.map(k => {
            const xong = k.baiHoc.filter(b => phanTram(p(b.id)) > 0).length;
            return (
              <li key={k.key} className="grid gap-3 border-b border-slate-200 py-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-8">
                <div><p className="font-semibold leading-snug text-slate-900">{k.so ? `${k.so}. ` : ''}{k.ten}</p><p className="text-[15px] text-slate-600">{xong}/{k.baiHoc.length} bài đã học</p></div>
                <ul className="flex flex-wrap gap-2">
                  {k.baiHoc.map(b => {
                    const t = phanTram(p(b.id));
                    return (
                      <li key={b.id}>
                        <a href={hrefFor('topic_detail', { topicId: b.id })} title={b.ten} aria-label={`Bài ${b.lesson}, ${b.ten}, ${t}%`}
                          className="relative block h-12 w-14 overflow-hidden rounded-lg bg-slate-100 text-center text-[15px] font-semibold leading-[2.6rem] text-slate-800 hover:bg-teal-100">
                          {b.lesson}<span className="absolute bottom-0 left-0 h-1.5 bg-amber-300" style={{ width: `${t}%` }} />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
};
