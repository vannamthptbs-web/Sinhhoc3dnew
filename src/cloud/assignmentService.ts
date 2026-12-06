import { rpc, poll } from './client';
import type { Assignment, AssignmentSubmission } from '../types/assignment';
let memS: AssignmentSubmission[] = [];

export function subscribeToAssignments(callback: (a: Assignment[]) => void): () => void {
  const load = () => rpc<{ assignments: Assignment[] }>('assignments.list')
    .then(d => callback(d.assignments)).catch(() => callback([]));
  void load();
  return poll(() => void load());
}
export function subscribeToSubmissions(assignmentId: string | null, callback: (s: AssignmentSubmission[]) => void): () => void {
  const load = () => rpc<{ submissions: AssignmentSubmission[] }>('submissions.list', { assignmentId })
    .then(d => { memS = d.submissions; callback([...memS]); }).catch(() => callback([]));
  void load();
  return poll(() => void load());
}
export async function saveAssignmentToCloud(a: Assignment): Promise<boolean> {
  try { await rpc('assignments.save', { assignment: a }); return true; } catch { return false; }
}
export async function deleteAssignmentFromCloud(id: string): Promise<boolean> {
  try { await rpc('assignments.delete', { id }); return true; } catch { return false; }
}
export function getStudentSubmission(assignmentId: string, studentId: string): AssignmentSubmission | null {
  return memS.find(s => s.assignmentId === assignmentId && s.studentId === studentId) || null;
}
/** HS nộp bài: máy chủ tước điểm/feedback, ép studentId theo phiên đăng nhập. */
export async function saveSubmissionToCloud(sub: AssignmentSubmission): Promise<boolean> {
  try { await rpc('submissions.save', { submission: sub }); return true; } catch { return false; }
}
export async function gradeSubmissionInCloud(submissionId: string, score: number, feedback: string,
  allowResubmit = false, _teacherId?: string, _teacherName?: string): Promise<boolean> {
  try { await rpc('submissions.grade', { submissionId, score, feedback, allowResubmit }); return true; }
  catch { return false; }
}
export async function allowStudentResubmit(submissionId: string): Promise<boolean> {
  try { await rpc('submissions.allowResubmit', { submissionId }); return true; } catch { return false; }
}
