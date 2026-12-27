// Test API trên database file local (dữ liệu giả TEST, không chạm live).
// Chạy: npm run test:api
import { rmSync } from 'node:fs';
const DB = '/tmp/biogen10-test.db';
rmSync(DB, { force: true });
process.env.TURSO_DATABASE_URL = `file:${DB}`;
process.env.SESSION_SECRET = 'test-secret-khong-dung-that';
process.env.BOOTSTRAP_ADMIN_USERNAME = 'admintest';
const { handleRpc } = await import('../api/_core.ts');

let pass = 0, fail = 0;
const check = (name: string, cond: boolean) => { cond ? pass++ : fail++; console.log(`${cond ? 'PASS' : 'FAIL'} ${name}`); };
const call = async (action: string, args: any = {}, cookie = '') => handleRpc(action, args, cookie);
const cookieOf = (r: any) => (r.cookie || '').split(';')[0];

// Khách + chưa cấu hình đã test riêng bằng health
check('health configured', (await call('health')).body.configured === true);
check('khách không list accounts', (await call('accounts.list')).status === 401);
check('khách đọc câu hỏi được', (await call('questions.list')).status === 200);

// Admin bootstrap + đăng ký pending
await call('auth.register', { fullName: 'Admin TEST', username: 'admintest', password: 'matkhau1', role: 'teacher' });
const adminLogin = await call('auth.login', { identifier: 'admintest', password: 'matkhau1' });
check('admin bootstrap đăng nhập', adminLogin.status === 200 && adminLogin.body.profile.role === 'admin');
const admin = cookieOf(adminLogin);
await call('auth.register', { fullName: 'GV TEST 1', username: 'gvtest1', password: 'matkhau1', role: 'teacher' });
await call('auth.register', { fullName: 'GV TEST 2', username: 'gvtest2', password: 'matkhau1', role: 'teacher' });
await call('auth.register', { fullName: 'HS TEST 1', username: 'hstest1', password: 'matkhau1', role: 'student' });
check('pending không đăng nhập được', (await call('auth.login', { identifier: 'gvtest1', password: 'matkhau1' })).status === 403);
check('sai mật khẩu bị từ chối', (await call('auth.login', { identifier: 'admintest', password: 'sai' })).status === 401);
check('trùng username bị chặn', (await call('auth.register', { fullName: 'X', username: 'gvtest1', password: 'matkhau1', role: 'student' })).status === 409);

// Admin duyệt GV1, GV2, HS1
const accounts = (await call('accounts.list', {}, admin)).body.accounts;
for (const u of ['gvtest1', 'gvtest2', 'hstest1']) {
  const a = accounts.find((x: any) => x.username === u);
  await call('accounts.save', { account: { ...a, status: 'approved' } }, admin);
}
const gv1 = cookieOf(await call('auth.login', { identifier: 'gvtest1', password: 'matkhau1' }));
const gv2 = cookieOf(await call('auth.login', { identifier: 'gvtest2', password: 'matkhau1' }));
const hs1 = cookieOf(await call('auth.login', { identifier: 'hstest1', password: 'matkhau1' }));
check('GV/HS đã duyệt đăng nhập', Boolean(gv1 && gv2 && hs1));
check('HS không list accounts', (await call('accounts.list', {}, hs1)).status === 403);

// Lớp + owner chéo
const cls = await call('classes.save', { classRoom: { id: 'tmp', name: '10A1 TEST', code: 'TEST10A1' } }, gv1);
const classId = cls.body.id;
check('GV tạo lớp', cls.status === 200 && Boolean(classId));
check('GV2 không sửa lớp GV1', (await call('classes.save', { classRoom: { id: classId, name: 'Phá', code: 'TEST10A1' } }, gv2)).status === 403);
check('GV2 không xóa lớp GV1', (await call('classes.delete', { id: classId }, gv2)).status === 403);
check('HS vào lớp bằng mã', (await call('classes.join', { code: 'test10a1' }, hs1)).status === 200);

// Bài tập + nộp + điểm
await call('assignments.save', { assignment: { id: 'bt1', title: 'Bài TEST', classIds: [classId], status: 'published', questions: [] } }, gv1);
check('GV2 không sửa bài GV1', (await call('assignments.save', { assignment: { id: 'bt1', title: 'Phá', classIds: [], status: 'draft' } }, gv2)).status === 403);
const sub = await call('submissions.save', { submission: { assignmentId: 'bt1', status: 'submitted', score: 10, feedback: 'tự chấm', answers: {} } }, hs1);
check('HS nộp bài', sub.status === 200);
const subsGv1 = (await call('submissions.list', { assignmentId: 'bt1' }, gv1)).body.submissions;
check('điểm HS tự ghi bị tước', subsGv1.length === 1 && subsGv1[0].score === undefined && subsGv1[0].feedback === undefined);
check('GV2 không thấy bài nộp lớp GV1', (await call('submissions.list', { assignmentId: 'bt1' }, gv2)).body.submissions.length === 0);
check('GV2 không chấm bài GV1', (await call('submissions.grade', { submissionId: subsGv1[0].id, score: 0, feedback: '' }, gv2)).status === 403);
check('GV1 chấm bài', (await call('submissions.grade', { submissionId: subsGv1[0].id, score: 8.5, feedback: 'Tốt' }, gv1)).status === 200);
check('HS không nộp lại khi đã chấm', (await call('submissions.save', { submission: { assignmentId: 'bt1', status: 'submitted' } }, hs1)).status === 409);
await call('submissions.allowResubmit', { submissionId: subsGv1[0].id }, gv1);
check('cho làm lại thì nộp được', (await call('submissions.save', { submission: { assignmentId: 'bt1', status: 'submitted' } }, hs1)).status === 200);

// Batch + reset mật khẩu owner
const batch = await call('accounts.batchCreateStudents', { classId, students: [
  { fullName: 'HS TEST 2', username: 'hstest2', password: 'matkhau2' },
  { fullName: 'Trùng', username: 'hstest1', password: 'matkhau2' }] }, gv1);
check('batch tạo 1, bỏ trùng 1', batch.body.created.length === 1 && batch.body.skipped.length === 1);
check('HS batch đăng nhập ngay', (await call('auth.login', { identifier: 'hstest2', password: 'matkhau2' })).status === 200);
check('GV2 không batch vào lớp GV1', (await call('accounts.batchCreateStudents', { classId, students: [] }, gv2)).status === 403);
const hs2uid = batch.body.created[0].uid;
check('GV2 không reset mật khẩu HS lớp GV1', (await call('accounts.resetPassword', { uid: hs2uid, newPassword: 'matkhau3' }, gv2)).status === 403);
check('GV1 reset mật khẩu HS lớp mình', (await call('accounts.resetPassword', { uid: hs2uid, newPassword: 'matkhau3' }, gv1)).status === 200);
check('mật khẩu mới dùng được', (await call('auth.login', { identifier: 'hstest2', password: 'matkhau3' })).status === 200);

// Học liệu: khách đọc, HS không ghi, GV ghi
check('HS không ghi câu hỏi', (await call('questions.save', { question: { id: 'q1', topicId: 'bai01' } }, hs1)).status === 403);
check('GV ghi câu hỏi', (await call('questions.save', { question: { id: 'q1', topicId: 'bai01', createdBy: 'x' } }, gv1)).status === 200);
check('khách đọc câu hỏi đã ghi', (await call('questions.list')).body.questions.length === 1);

// Admin khóa/mở khóa GV + HS (nút Duyệt/Khóa ở trang Quản trị)
const accNow = (await call('accounts.list', {}, admin)).body.accounts;
const gv2Acc = accNow.find((x: any) => x.username === 'gvtest2');
const hs1Acc = accNow.find((x: any) => x.username === 'hstest1');
check('accounts.list trả status cho admin', gv2Acc.status === 'approved' && hs1Acc.status === 'approved');
await call('accounts.save', { account: { ...gv2Acc, status: 'disabled' } }, admin);
check('GV bị khóa không đăng nhập được', (await call('auth.login', { identifier: 'gvtest2', password: 'matkhau1' })).status === 403);
await call('accounts.save', { account: { ...gv2Acc, status: 'approved' } }, admin);
check('GV mở khóa đăng nhập lại được', (await call('auth.login', { identifier: 'gvtest2', password: 'matkhau1' })).status === 200);
await call('accounts.save', { account: { ...hs1Acc, status: 'disabled' } }, admin);
check('HS bị khóa không đăng nhập được', (await call('auth.login', { identifier: 'hstest1', password: 'matkhau1' })).status === 403);
check('GV không tự duyệt/khóa tài khoản', (await call('accounts.save', { account: { ...hs1Acc, status: 'approved' } }, gv1)).status === 403);

console.log(`\n${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
