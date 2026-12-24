import React, { useState, useEffect } from 'react';
import {
  Assignment,
  AssignmentSubmission,
} from '../../../types/assignment';
import { useAuth } from '../../../hooks/useAuth';
import {
  subscribeToAssignments,
  subscribeToSubmissions,
  getStudentSubmission,
} from '../../../cloud/assignmentService';
import { StudentWorksheetEditor } from './StudentWorksheetEditor';

export const StudentAssignmentsSection: React.FC = () => {
  const { user, classes } = useAuth();

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);
  const [activeAssignment, setActiveAssignment] = useState<Assignment | null>(null);

  const [statusFilter, setStatusFilter] = useState<'all' | 'todo' | 'submitted' | 'graded'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const unsubAsg = subscribeToAssignments((list) => {
      // Filter published assignments targeted to this student's classes or 'all'
      const studentClassIds = user?.classIds || [];
      const relevant = list.filter((a) => {
        if (a.status !== 'published') return false;
        if (a.classIds.includes('all')) return true;
        return a.classIds.some((cId) => studentClassIds.includes(cId));
      });
      setAssignments(relevant);
    });

    const unsubSub = subscribeToSubmissions(null, (subList) => {
      if (user) {
        setSubmissions(subList.filter((s) => s.studentId === user.uid));
      }
    });

    return () => {
      unsubAsg();
      unsubSub();
    };
  }, [user]);

  // If student is currently doing a worksheet, render the editor full view
  if (activeAssignment) {
    return (
      <StudentWorksheetEditor
        assignment={activeAssignment}
        onBack={() => setActiveAssignment(null)}
        onSubmitted={() => {
          // Keep active to let student review or return
        }}
      />
    );
  }

  // Filtered list
  const filteredAssignments = assignments.filter((asg) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (!asg.title.toLowerCase().includes(q) && !asg.subject.toLowerCase().includes(q)) {
        return false;
      }
    }

    const sub = submissions.find((s) => s.assignmentId === asg.id);
    const isSubmitted = sub && (sub.status === 'submitted' || sub.status === 'graded');
    const isGraded = sub && sub.status === 'graded';

    if (statusFilter === 'todo' && isSubmitted) return false;
    if (statusFilter === 'submitted' && (!sub || sub.status !== 'submitted')) return false;
    if (statusFilter === 'graded' && !isGraded) return false;

    return true;
  });

  // Counts
  const todoCount = assignments.filter((a) => {
    const sub = submissions.find((s) => s.assignmentId === a.id);
    return !sub || sub.status === 'in_progress' || sub.status === 'resubmit_requested';
  }).length;

  const submittedWaitingCount = submissions.filter((s) => s.status === 'submitted').length;
  const gradedCount = submissions.filter((s) => s.status === 'graded').length;

  const LOC: [typeof statusFilter, string][] = [
    ['all', `Tất cả (${assignments.length})`], ['todo', `Cần làm (${todoCount})`],
    ['submitted', `Chờ chấm (${submittedWaitingCount})`], ['graded', `Đã có điểm (${gradedCount})`],
  ];

  return (
    <div>
      <h1 className="text-3xl sm:text-4xl">Bài tập được giao</h1>
      <p className="mt-2 text-lg text-slate-600">{todoCount > 0 ? `Em còn ${todoCount} bài cần làm.` : 'Em không còn bài nào cần làm.'}</p>

      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="nhom" role="group" aria-label="Lọc bài tập">{LOC.map(([k, t]) => <button key={k} aria-pressed={statusFilter === k} onClick={() => setStatusFilter(k)}>{t}</button>)}</div>
        <input type="search" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Tìm theo tên phiếu" aria-label="Tìm phiếu học tập" className="o-nhap lg:max-w-xs" />
      </div>

      {filteredAssignments.length === 0 ? (
        <div className="khay mt-8 px-6 py-12">
          <h2 className="text-xl">{assignments.length ? 'Không có phiếu nào khớp' : 'Chưa có phiếu nào'}</h2>
          <p className="mt-2 max-w-prose text-slate-600">{assignments.length ? 'Đổi mục lọc hoặc xoá từ đang tìm.' : 'Khi giáo viên giao phiếu cho lớp của em, phiếu hiện ở đây.'}</p>
        </div>
      ) : (
        <ul className="mt-8 border-t border-slate-200">
          {filteredAssignments.map(asg => {
            const sub = submissions.find(x => x.assignmentId === asg.id);
            const daCham = sub?.status === 'graded', daNop = !!sub && (sub.status === 'submitted' || daCham), nopLai = sub?.status === 'resubmit_requested';
            const treHan = !daNop && new Date(asg.dueDate).getTime() < Date.now();
            const tt = daCham ? { chu: `${sub!.score}/${asg.maxScore} điểm`, k: 'text-teal-800' } : nopLai ? { chu: 'Cần sửa và nộp lại', k: 'text-amber-800' }
              : daNop ? { chu: 'Đã nộp, chờ chấm', k: 'text-slate-700' } : sub ? { chu: 'Đang làm dở', k: 'text-amber-800' } : { chu: 'Chưa làm', k: 'text-rose-700' };
            return (
              <li key={asg.id} className="flex flex-col gap-4 border-b border-slate-200 py-6 sm:flex-row sm:items-start">
                <div className="min-w-0 flex-1">
                  <p className={`font-semibold ${tt.k}`}>{tt.chu}</p>
                  <h2 className="mt-1 text-xl leading-snug">{asg.title}</h2>
                  {asg.instructions && <p className="mt-1.5 line-clamp-2 max-w-prose text-slate-600">{asg.instructions}</p>}
                  <p className="mt-2 text-[15px] text-slate-600">
                    <span className={treHan ? 'font-semibold text-rose-700' : ''}>{treHan ? 'Quá hạn từ' : 'Hạn nộp'} {new Date(asg.dueDate).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })}</span>.{' '}
                    {asg.questions?.length || 0} câu hỏi{asg.tables?.length ? `, ${asg.tables.length} bảng số liệu` : ''}. Giáo viên {asg.teacherName}.
                  </p>
                  {daCham && sub?.feedback && <p className="mt-3 rounded-lg bg-teal-50 px-4 py-3 text-teal-950"><b>Lời phê:</b> {sub.feedback}</p>}
                </div>
                <button onClick={() => setActiveAssignment(asg)} className={`nut shrink-0 self-start ${daNop ? 'nut-phu' : 'nut-chinh'}`}>{daCham ? 'Xem điểm và lời phê' : daNop ? 'Xem bài đã nộp' : sub ? 'Làm tiếp' : 'Làm bài'}</button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
