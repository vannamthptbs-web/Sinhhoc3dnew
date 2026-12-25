// BIOGEN 10 — API máy chủ (Vercel Functions) + Turso.
// Mọi kiểm tra quyền sở hữu nằm ở đây, phía máy chủ; client không giữ token DB.
// Env máy chủ: TURSO_DATABASE_URL, TURSO_AUTH_TOKEN, SESSION_SECRET,
//               BOOTSTRAP_ADMIN_USERNAME (tùy chọn, tạo admin đầu tiên).
import { createHmac, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';

type Row = Record<string, any>;
export interface ApiResult { status: number; body: any; cookie?: string }
const ok = (body: any, cookie?: string): ApiResult => ({ status: 200, body, cookie });
const err = (status: number, message: string): ApiResult => ({ status, body: { success: false, message } });
const NOT_CONFIGURED = 'Hệ thống tài khoản chưa được cấu hình. Bạn vẫn xem được bài học và mô hình 3D.';
const now = () => new Date().toISOString();
const clean = (v: any, max = 300) => String(v ?? '').trim().slice(0, max);

// ---------- Tầng DB: Turso qua HTTP pipeline; file: dùng node:sqlite (test local) ----------
interface Db { execute(sql: string, args?: any[]): Promise<Row[]> }
let dbPromise: Promise<Db> | null = null;

function tursoHttp(url: string, token: string): Db {
  const base = url.replace(/^libsql:\/\//, 'https://').replace(/\/$/, '');
  return {
    async execute(sql, args = []) {
      const res = await fetch(`${base}/v2/pipeline`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ requests: [
          { type: 'execute', stmt: { sql, args: args.map(a =>
            a === null || a === undefined ? { type: 'null' }
            : typeof a === 'number' ? (Number.isInteger(a) ? { type: 'integer', value: String(a) } : { type: 'float', value: a })
            : { type: 'text', value: String(a) }) } },
          { type: 'close' },
        ] }),
      });
      if (!res.ok) throw new Error(`Turso HTTP ${res.status}`);
      const data: any = await res.json();
      const r = data.results?.[0];
      if (r?.type === 'error') throw new Error(r.error?.message || 'Turso error');
      const result = r?.response?.result;
      if (!result) return [];
      const cols = result.cols.map((c: any) => c.name);
      return result.rows.map((row: any[]) => Object.fromEntries(row.map((cell, i) =>
        [cols[i], cell.type === 'null' ? null : cell.type === 'integer' || cell.type === 'float' ? Number(cell.value) : cell.value])));
    },
  };
}

async function fileDb(path: string): Promise<Db> {
  // Chỉ test local (file:). Specifier gián tiếp để bundler Cloudflare Pages
  // Functions không cố resolve node:sqlite (Workers không có module này);
  // production luôn đi đường Turso HTTP ở trên.
  const spec = 'node:sqlite';
  const { DatabaseSync } = await import(/* @vite-ignore */ spec as any);
  const raw = new DatabaseSync(path);
  return { async execute(sql, args = []) {
    const stmt = raw.prepare(sql);
    if (/^\s*(select|pragma)/i.test(sql)) return stmt.all(...args);
    stmt.run(...args); return [];
  } };
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, username TEXT UNIQUE NOT NULL, email TEXT UNIQUE,
     password_hash TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('admin','teacher','student')),
     status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','disabled')),
     full_name TEXT NOT NULL DEFAULT '', school_name TEXT DEFAULT '', teacher_code TEXT, student_code TEXT,
     class_id TEXT, xp INTEGER DEFAULT 0, level INTEGER DEFAULT 1, streak_days INTEGER DEFAULT 0,
     badges TEXT DEFAULT '[]', created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS classes (id TEXT PRIMARY KEY, name TEXT NOT NULL, code TEXT UNIQUE NOT NULL,
     subject TEXT DEFAULT 'Sinh học 10', school_year TEXT DEFAULT '', teacher_id TEXT, teacher_name TEXT DEFAULT '',
     description TEXT DEFAULT '', created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS class_students (class_id TEXT NOT NULL, student_id TEXT NOT NULL,
     PRIMARY KEY (class_id, student_id))`,
  `CREATE TABLE IF NOT EXISTS topic_knowledge (topic_id TEXT PRIMARY KEY, payload TEXT NOT NULL, updated_at TEXT)`,
  `CREATE TABLE IF NOT EXISTS questions (id TEXT PRIMARY KEY, topic_id TEXT, payload TEXT NOT NULL, updated_at TEXT)`,
  `CREATE TABLE IF NOT EXISTS topic_videos (id TEXT PRIMARY KEY, topic_id TEXT, payload TEXT NOT NULL, updated_at TEXT)`,
  `CREATE TABLE IF NOT EXISTS assignments (id TEXT PRIMARY KEY, teacher_id TEXT, class_ids TEXT DEFAULT '[]',
     status TEXT DEFAULT 'draft', payload TEXT NOT NULL, created_at TEXT, updated_at TEXT)`,
  `CREATE TABLE IF NOT EXISTS submissions (id TEXT PRIMARY KEY, assignment_id TEXT NOT NULL, student_id TEXT NOT NULL,
     status TEXT DEFAULT 'in_progress', score REAL, payload TEXT NOT NULL, created_at TEXT, updated_at TEXT,
     UNIQUE (assignment_id, student_id))`,
];

export function isConfigured(): boolean {
  return Boolean(process.env.TURSO_DATABASE_URL && process.env.SESSION_SECRET
    && (process.env.TURSO_DATABASE_URL.startsWith('file:') || process.env.TURSO_AUTH_TOKEN));
}
async function getDb(): Promise<Db> {
  if (!dbPromise) dbPromise = (async () => {
    const url = process.env.TURSO_DATABASE_URL!;
    const db = url.startsWith('file:') ? await fileDb(url.slice(5)) : tursoHttp(url, process.env.TURSO_AUTH_TOKEN!);
    for (const sql of SCHEMA) await db.execute(sql);
    return db;
  })();
  return dbPromise;
}

// ---------- Mật khẩu + phiên ----------
function hashPassword(pw: string): string {
  const salt = randomBytes(16).toString('hex');
  return `scrypt:${salt}:${scryptSync(pw, salt, 64).toString('hex')}`;
}
function verifyPassword(pw: string, stored: string): boolean {
  const [, salt, hash] = String(stored || '').split(':');
  if (!salt || !hash) return false;
  const a = Buffer.from(scryptSync(pw, salt, 64).toString('hex'));
  const b = Buffer.from(hash);
  return a.length === b.length && timingSafeEqual(a, b);
}
const b64 = (s: string) => Buffer.from(s).toString('base64url');
function makeSession(uid: string): string {
  const payload = b64(JSON.stringify({ uid, exp: Date.now() + 7 * 864e5 }));
  const sig = createHmac('sha256', process.env.SESSION_SECRET!).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}
function readSession(cookieHeader: string): string | null {
  const m = /(?:^|;\s*)biogen_session=([^;]+)/.exec(cookieHeader || '');
  if (!m) return null;
  const [payload, sig] = decodeURIComponent(m[1]).split('.');
  if (!payload || !sig) return null;
  const expect = createHmac('sha256', process.env.SESSION_SECRET!).update(payload).digest('base64url');
  if (sig.length !== expect.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expect))) return null;
  try { const d = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return d.exp > Date.now() ? d.uid : null; } catch { return null; }
}
const cookieFor = (value: string, maxAge: number) =>
  `biogen_session=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}` +
  (process.env.NODE_ENV === 'production' ? '; Secure' : '');

// ---------- Hồ sơ ----------
const parseJson = (v: any, fallback: any) => { try { return JSON.parse(v); } catch { return fallback; } };
function toProfile(r: Row) {
  return { uid: r.id, username: r.username, email: r.email || undefined, fullName: r.full_name,
    role: r.role, status: r.status, schoolName: r.school_name || undefined,
    teacherCode: r.teacher_code || undefined, studentCode: r.student_code || undefined,
    classIds: r.class_id ? [r.class_id] : [], currentClassId: r.class_id || '',
    xp: r.xp || 0, level: r.level || 1, streakDays: r.streak_days || 0,
    badges: parseJson(r.badges, []), createdAt: r.created_at };
}
async function currentUser(db: Db, cookie: string): Promise<Row | null> {
  const uid = readSession(cookie);
  if (!uid) return null;
  const rows = await db.execute('SELECT * FROM users WHERE id=?', [uid]);
  const u = rows[0];
  return u && u.status === 'approved' ? u : null;
}
const isAdmin = (u: Row | null) => u?.role === 'admin';
const isStaff = (u: Row | null) => u?.role === 'admin' || u?.role === 'teacher';
async function teachesClass(db: Db, u: Row, classId: string): Promise<boolean> {
  if (isAdmin(u)) return true;
  const r = await db.execute('SELECT id FROM classes WHERE id=? AND teacher_id=?', [classId, u.id]);
  return r.length > 0;
}
async function inClass(db: Db, u: Row, classId: string): Promise<boolean> {
  if (u.class_id === classId) return true;
  const r = await db.execute('SELECT 1 AS x FROM class_students WHERE class_id=? AND student_id=?', [classId, u.id]);
  return r.length > 0;
}
async function myClassIds(db: Db, u: Row): Promise<string[]> {
  const rows = await db.execute('SELECT class_id FROM class_students WHERE student_id=?', [u.id]);
  return [...new Set([u.class_id, ...rows.map(r => r.class_id)].filter(Boolean))];
}

// ---------- Xử lý action ----------
export async function handleRpc(action: string, args: any, cookieHeader: string): Promise<ApiResult> {
  if (action === 'health') return ok({ configured: isConfigured() });
  if (!isConfigured()) return err(503, NOT_CONFIGURED);
  const db = await getDb();
  const me = await currentUser(db, cookieHeader);
  const needLogin = () => err(401, 'Bạn cần đăng nhập.');
  const forbidden = () => err(403, 'Bạn không có quyền với dữ liệu này.');

  switch (action) {
    case 'auth.me': return ok({ profile: me ? toProfile(me) : null });
    case 'auth.logout': return ok({ success: true }, cookieFor('', 0));
    case 'auth.register': {
      const username = clean(args.username, 60).toLowerCase();
      const password = String(args.password || '');
      const role = args.role === 'teacher' ? 'teacher' : 'student';
      if (!/^[a-z0-9._-]{3,60}$/.test(username)) return err(400, 'Tên đăng nhập 3–60 ký tự chữ thường/số.');
      if (password.length < 6) return err(400, 'Mật khẩu cần ít nhất 6 ký tự.');
      if (!clean(args.fullName)) return err(400, 'Thiếu họ tên.');
      const email = clean(args.email, 120).toLowerCase() || null;
      const dup = await db.execute('SELECT id FROM users WHERE username=? OR (email IS NOT NULL AND email=?)', [username, email]);
      if (dup.length) return err(409, 'Tên đăng nhập/email đã được sử dụng.');
      // Admin đầu tiên: username khớp BOOTSTRAP_ADMIN_USERNAME và chưa có admin nào.
      let finalRole: string = role, status = 'pending';
      if (process.env.BOOTSTRAP_ADMIN_USERNAME?.toLowerCase() === username) {
        const admins = await db.execute("SELECT id FROM users WHERE role='admin'");
        if (!admins.length) { finalRole = 'admin'; status = 'approved'; }
      }
      await db.execute(`INSERT INTO users (id,username,email,password_hash,role,status,full_name,school_name,created_at)
        VALUES (?,?,?,?,?,?,?,?,?)`,
        [randomUUID(), username, email, hashPassword(password), finalRole, status,
         clean(args.fullName), clean(args.schoolName), now()]);
      return ok({ success: true, message: status === 'approved'
        ? 'Đã tạo tài khoản quản trị. Hãy đăng nhập.' : 'Đăng ký thành công. Tài khoản đang chờ quản trị duyệt.' });
    }
    case 'auth.login': {
      const id = clean(args.identifier, 120).toLowerCase();
      const rows = await db.execute('SELECT * FROM users WHERE username=? OR email=?', [id, id]);
      const u = rows[0];
      if (!u || !verifyPassword(String(args.password || ''), u.password_hash))
        return err(401, 'Tên đăng nhập hoặc mật khẩu không chính xác.');
      if (u.status !== 'approved') return err(403, u.status === 'pending'
        ? 'Tài khoản đang chờ quản trị duyệt.' : 'Tài khoản đã bị khóa. Liên hệ quản trị.');
      return ok({ success: true, profile: toProfile(u) }, cookieFor(makeSession(u.id), 7 * 86400));
    }

    case 'accounts.list': {
      if (!me) return needLogin();
      let rows: Row[];
      if (isAdmin(me)) rows = await db.execute('SELECT * FROM users ORDER BY created_at');
      else if (me.role === 'teacher') {
        const mine = await db.execute('SELECT id FROM classes WHERE teacher_id=?', [me.id]);
        const ids = mine.map(c => c.id);
        if (!ids.length) return ok({ accounts: [] });
        const ph = ids.map(() => '?').join(',');
        rows = await db.execute(`SELECT DISTINCT u.* FROM users u LEFT JOIN class_students cs ON cs.student_id=u.id
          WHERE u.role='student' AND (u.class_id IN (${ph}) OR cs.class_id IN (${ph}))`, [...ids, ...ids]);
      } else return forbidden();
      // classIds đầy đủ từ class_students
      const members = await db.execute('SELECT * FROM class_students');
      return ok({ accounts: rows.map(r => { const p = toProfile(r);
        p.classIds = [...new Set([r.class_id, ...members.filter(m => m.student_id === r.id).map(m => m.class_id)].filter(Boolean))];
        return p; }) });
    }
    case 'accounts.save': { // admin duyệt/sửa hồ sơ; không nhận mật khẩu chữ thường ở đây
      if (!me) return needLogin();
      if (!isAdmin(me)) return forbidden();
      const a = args.account || {};
      const rows = await db.execute('SELECT * FROM users WHERE id=?', [a.uid]);
      if (!rows.length) return err(404, 'Không tìm thấy tài khoản.');
      if (a.uid === me.id && (a.role !== 'admin' || (a.status && a.status !== 'approved')))
        return err(400, 'Không tự hạ quyền/khóa tài khoản quản trị của chính mình.');
      await db.execute(`UPDATE users SET full_name=?, role=?, status=?, school_name=?, class_id=? WHERE id=?`,
        [clean(a.fullName) || rows[0].full_name,
         ['admin','teacher','student'].includes(a.role) ? a.role : rows[0].role,
         ['pending','approved','disabled'].includes(a.status) ? a.status : rows[0].status,
         clean(a.schoolName), a.currentClassId || null, a.uid]);
      if (a.currentClassId) await db.execute(
        'INSERT OR IGNORE INTO class_students (class_id, student_id) VALUES (?,?)', [a.currentClassId, a.uid]);
      return ok({ success: true });
    }
    case 'accounts.delete': {
      if (!me) return needLogin();
      if (!isAdmin(me)) return forbidden();
      if (args.uid === me.id) return err(400, 'Không tự xóa tài khoản của chính mình.');
      await db.execute('DELETE FROM class_students WHERE student_id=?', [args.uid]);
      await db.execute('DELETE FROM users WHERE id=?', [args.uid]);
      return ok({ success: true });
    }
    case 'accounts.resetPassword': { // admin mọi tài khoản; GV chỉ HS lớp mình
      if (!me) return needLogin();
      const pw = String(args.newPassword || '');
      if (pw.length < 6) return err(400, 'Mật khẩu mới cần ít nhất 6 ký tự.');
      const rows = await db.execute('SELECT * FROM users WHERE id=?', [args.uid]);
      if (!rows.length) return err(404, 'Không tìm thấy tài khoản.');
      const target = rows[0];
      if (!isAdmin(me)) {
        if (me.role !== 'teacher' || target.role !== 'student') return forbidden();
        const classes = await myClassIds(db, target);
        let allowed = false;
        for (const cid of classes) if (await teachesClass(db, me, cid)) { allowed = true; break; }
        if (!allowed) return forbidden();
      }
      await db.execute('UPDATE users SET password_hash=? WHERE id=?', [hashPassword(pw), args.uid]);
      return ok({ success: true });
    }
    case 'accounts.batchCreateStudents': { // GV lớp mình / admin; mật khẩu chỉ trả 1 lần cho GV phát
      if (!me) return needLogin();
      if (!isStaff(me)) return forbidden();
      const classId = String(args.classId || '');
      if (!(await teachesClass(db, me, classId))) return forbidden();
      const list = Array.isArray(args.students) ? args.students.slice(0, 200) : [];
      const created: any[] = []; const skipped: string[] = [];
      for (const s of list) {
        const username = clean(s.username, 60).toLowerCase();
        const password = String(s.password || '');
        if (!/^[a-z0-9._-]{3,60}$/.test(username) || password.length < 6 || !clean(s.fullName)) { skipped.push(username || clean(s.fullName)); continue; }
        const dup = await db.execute('SELECT id FROM users WHERE username=?', [username]);
        if (dup.length) { skipped.push(username); continue; }
        const id = randomUUID();
        await db.execute(`INSERT INTO users (id,username,email,password_hash,role,status,full_name,school_name,student_code,class_id,created_at)
          VALUES (?,?,?,?, 'student','approved',?,?,?,?,?)`,
          [id, username, clean(s.email, 120).toLowerCase() || null, hashPassword(password),
           clean(s.fullName), clean(s.notes), clean(s.studentCode, 30) || null, classId, now()]);
        await db.execute('INSERT OR IGNORE INTO class_students (class_id, student_id) VALUES (?,?)', [classId, id]);
        created.push({ uid: id, username, fullName: clean(s.fullName), password, studentCode: s.studentCode });
      }
      return ok({ success: true, created, skipped });
    }

    case 'classes.list': {
      if (!me) return ok({ classes: [] });
      let rows: Row[];
      if (isAdmin(me)) rows = await db.execute('SELECT * FROM classes ORDER BY created_at');
      else if (me.role === 'teacher') rows = await db.execute('SELECT * FROM classes WHERE teacher_id=? ORDER BY created_at', [me.id]);
      else { const ids = await myClassIds(db, me);
        rows = ids.length ? await db.execute(`SELECT * FROM classes WHERE id IN (${ids.map(() => '?').join(',')})`, ids) : []; }
      const members = await db.execute('SELECT * FROM class_students');
      return ok({ classes: rows.map(r => { const ids = members.filter(m => m.class_id === r.id).map(m => m.student_id);
        return { id: r.id, name: r.name, code: r.code, subject: r.subject || 'Sinh học 10',
          schoolYear: r.school_year || '', teacherId: r.teacher_id || '', teacherName: r.teacher_name || '',
          studentCount: ids.length, studentIds: ids, description: r.description || '', createdAt: r.created_at }; }) });
    }
    case 'classes.save': {
      if (!me) return needLogin();
      if (!isStaff(me)) return forbidden();
      const c = args.classRoom || {};
      const existing = c.id ? await db.execute('SELECT * FROM classes WHERE id=?', [c.id]) : [];
      if (existing.length && !isAdmin(me) && existing[0].teacher_id !== me.id) return forbidden();
      const id = existing.length ? c.id : randomUUID();
      const teacherId = isAdmin(me) && c.teacherId ? c.teacherId : me.id;
      const code = clean(c.code, 30).toUpperCase();
      if (!clean(c.name) || !code) return err(400, 'Thiếu tên/mã lớp.');
      const dupCode = await db.execute('SELECT id FROM classes WHERE upper(code)=? AND id<>?', [code, id]);
      if (dupCode.length) return err(409, 'Mã lớp đã được dùng.');
      await db.execute(`INSERT INTO classes (id,name,code,subject,school_year,teacher_id,teacher_name,description,created_at)
        VALUES (?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name, code=excluded.code,
        subject=excluded.subject, school_year=excluded.school_year, teacher_name=excluded.teacher_name, description=excluded.description`,
        [id, clean(c.name), code, clean(c.subject) || 'Sinh học 10', clean(c.schoolYear), teacherId,
         clean(c.teacherName) || me.full_name, clean(c.description, 1000), existing[0]?.created_at || now()]);
      return ok({ success: true, id });
    }
    case 'classes.delete': {
      if (!me) return needLogin();
      const rows = await db.execute('SELECT * FROM classes WHERE id=?', [args.id]);
      if (!rows.length) return ok({ success: true });
      if (!isAdmin(me) && rows[0].teacher_id !== me.id) return forbidden();
      await db.execute('DELETE FROM class_students WHERE class_id=?', [args.id]);
      await db.execute('UPDATE users SET class_id=NULL WHERE class_id=?', [args.id]);
      await db.execute('DELETE FROM classes WHERE id=?', [args.id]);
      return ok({ success: true });
    }
    case 'classes.join': {
      if (!me) return needLogin();
      if (me.role !== 'student') return err(403, 'Chỉ học sinh đã duyệt mới vào lớp bằng mã.');
      const rows = await db.execute('SELECT * FROM classes WHERE upper(code)=?', [clean(args.code, 30).toUpperCase()]);
      if (!rows.length) return err(404, 'Không tìm thấy lớp với mã này.');
      await db.execute('INSERT OR IGNORE INTO class_students (class_id, student_id) VALUES (?,?)', [rows[0].id, me.id]);
      await db.execute('UPDATE users SET class_id=? WHERE id=?', [rows[0].id, me.id]);
      return ok({ success: true, classId: rows[0].id });
    }

    case 'assignments.list': {
      if (!me) return ok({ assignments: [] });
      const rows = await db.execute('SELECT * FROM assignments ORDER BY created_at DESC');
      const mine = me.role === 'student' ? await myClassIds(db, me) : [];
      const visible = rows.filter(r => isAdmin(me) || r.teacher_id === me.id
        || (me.role === 'student' && r.status === 'published'
            && parseJson(r.class_ids, []).some((cid: string) => mine.includes(cid))));
      return ok({ assignments: visible.map(r => parseJson(r.payload, null)).filter(Boolean) });
    }
    case 'assignments.save': {
      if (!me) return needLogin();
      if (!isStaff(me)) return forbidden();
      const a = args.assignment || {};
      if (!a.id) return err(400, 'Thiếu mã bài tập.');
      const existing = await db.execute('SELECT * FROM assignments WHERE id=?', [a.id]);
      if (existing.length && !isAdmin(me) && existing[0].teacher_id !== me.id) return forbidden();
      const classIds: string[] = Array.isArray(a.classIds) ? a.classIds : [];
      for (const cid of classIds) if (!(await teachesClass(db, me, cid))) return forbidden();
      const payload = { ...a, teacherId: existing[0]?.teacher_id || me.id, classIds };
      await db.execute(`INSERT INTO assignments (id,teacher_id,class_ids,status,payload,created_at,updated_at)
        VALUES (?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET class_ids=excluded.class_ids,
        status=excluded.status, payload=excluded.payload, updated_at=excluded.updated_at`,
        [a.id, payload.teacherId, JSON.stringify(classIds), clean(a.status, 30) || 'draft',
         JSON.stringify(payload), existing[0]?.created_at || now(), now()]);
      return ok({ success: true });
    }
    case 'assignments.delete': {
      if (!me) return needLogin();
      const rows = await db.execute('SELECT * FROM assignments WHERE id=?', [args.id]);
      if (!rows.length) return ok({ success: true });
      if (!isAdmin(me) && rows[0].teacher_id !== me.id) return forbidden();
      await db.execute('DELETE FROM submissions WHERE assignment_id=?', [args.id]);
      await db.execute('DELETE FROM assignments WHERE id=?', [args.id]);
      return ok({ success: true });
    }

    case 'submissions.list': {
      if (!me) return ok({ submissions: [] });
      let rows = await db.execute('SELECT s.*, a.teacher_id AS a_teacher FROM submissions s LEFT JOIN assignments a ON a.id=s.assignment_id');
      if (args.assignmentId) rows = rows.filter(r => r.assignment_id === args.assignmentId);
      const visible = rows.filter(r => isAdmin(me) || r.student_id === me.id || r.a_teacher === me.id);
      return ok({ submissions: visible.map(r => parseJson(r.payload, null)).filter(Boolean) });
    }
    case 'submissions.save': { // HS nộp bài mình; điểm/feedback bị tước phía máy chủ
      if (!me) return needLogin();
      if (me.role !== 'student') return err(403, 'Chỉ học sinh nộp bài.');
      const sub = args.submission || {};
      const aRows = await db.execute('SELECT * FROM assignments WHERE id=?', [sub.assignmentId]);
      if (!aRows.length || aRows[0].status !== 'published') return err(404, 'Bài tập không tồn tại hoặc chưa mở.');
      const classIds: string[] = parseJson(aRows[0].class_ids, []);
      let allowed = false;
      for (const cid of classIds) if (await inClass(db, me, cid)) { allowed = true; break; }
      if (!allowed) return forbidden();
      const existing = await db.execute('SELECT * FROM submissions WHERE assignment_id=? AND student_id=?', [sub.assignmentId, me.id]);
      if (existing.length && existing[0].status === 'graded') {
        const old = parseJson(existing[0].payload, {});
        if (!old.allowResubmit) return err(409, 'Bài đã chấm, giáo viên chưa cho làm lại.');
      }
      const { score, feedback, gradedAt, gradedByTeacherId, gradedByTeacherName, ...rest } = sub;
      const payload = { ...rest, id: existing[0]?.id || `${sub.assignmentId}_${me.id}`,
        studentId: me.id, studentName: me.full_name, studentUsername: me.username,
        status: sub.status === 'submitted' ? 'submitted' : 'in_progress', allowResubmit: false };
      await db.execute(`INSERT INTO submissions (id,assignment_id,student_id,status,score,payload,created_at,updated_at)
        VALUES (?,?,?,?,NULL,?,?,?) ON CONFLICT(assignment_id,student_id) DO UPDATE SET
        status=excluded.status, score=NULL, payload=excluded.payload, updated_at=excluded.updated_at`,
        [payload.id, sub.assignmentId, me.id, payload.status, JSON.stringify(payload),
         existing[0]?.created_at || now(), now()]);
      return ok({ success: true });
    }
    case 'submissions.grade': case 'submissions.allowResubmit': {
      if (!me) return needLogin();
      const rows = await db.execute(`SELECT s.*, a.teacher_id AS a_teacher FROM submissions s
        LEFT JOIN assignments a ON a.id=s.assignment_id WHERE s.id=?`, [args.submissionId]);
      if (!rows.length) return err(404, 'Không tìm thấy bài nộp.');
      if (!isAdmin(me) && rows[0].a_teacher !== me.id) return forbidden();
      const payload = parseJson(rows[0].payload, {});
      if (action === 'submissions.grade') {
        const score = Number(args.score);
        if (!Number.isFinite(score) || score < 0 || score > 100) return err(400, 'Điểm không hợp lệ.');
        Object.assign(payload, { score, feedback: clean(args.feedback, 2000),
          allowResubmit: Boolean(args.allowResubmit),
          status: args.allowResubmit ? 'resubmit_requested' : 'graded',
          gradedAt: now(), gradedByTeacherId: me.id, gradedByTeacherName: me.full_name });
        await db.execute('UPDATE submissions SET status=?, score=?, payload=?, updated_at=? WHERE id=?',
          [payload.status, score, JSON.stringify(payload), now(), args.submissionId]);
      } else {
        Object.assign(payload, { status: 'resubmit_requested', allowResubmit: true });
        await db.execute('UPDATE submissions SET status=?, payload=?, updated_at=? WHERE id=?',
          [payload.status, JSON.stringify(payload), now(), args.submissionId]);
      }
      return ok({ success: true });
    }

    // Học liệu công khai: khách đọc, admin/GV đã duyệt ghi (câu hỏi: chủ câu hoặc admin)
    case 'knowledge.get': {
      const rows = await db.execute('SELECT payload FROM topic_knowledge WHERE topic_id=?', [args.topicId]);
      return ok({ knowledge: rows.length ? parseJson(rows[0].payload, null) : null });
    }
    case 'knowledge.save': case 'knowledge.reset': {
      if (!me) return needLogin();
      if (!isStaff(me)) return forbidden();
      if (action === 'knowledge.reset') {
        await db.execute('DELETE FROM topic_knowledge WHERE topic_id=?', [args.topicId]);
      } else {
        const k = args.knowledge || {};
        if (!k.topicId) return err(400, 'Thiếu mã bài.');
        const payload = { ...k, lastUpdatedBy: me.id, lastUpdatedByName: me.full_name, updatedAt: now() };
        await db.execute(`INSERT INTO topic_knowledge (topic_id,payload,updated_at) VALUES (?,?,?)
          ON CONFLICT(topic_id) DO UPDATE SET payload=excluded.payload, updated_at=excluded.updated_at`,
          [k.topicId, JSON.stringify(payload), now()]);
      }
      return ok({ success: true });
    }
    case 'questions.list': {
      const rows = await db.execute('SELECT payload FROM questions');
      return ok({ questions: rows.map(r => parseJson(r.payload, null)).filter(Boolean) });
    }
    case 'questions.save': case 'questions.delete': case 'questions.seed': {
      if (!me) return needLogin();
      if (!isStaff(me)) return forbidden();
      if (action === 'questions.delete') {
        const rows = await db.execute('SELECT payload FROM questions WHERE id=?', [args.id]);
        if (rows.length && !isAdmin(me)) {
          const q = parseJson(rows[0].payload, {});
          if (q.createdBy && q.createdBy !== me.id && q.createdBy !== 'to_chuyen_mon') return forbidden();
        }
        await db.execute('DELETE FROM questions WHERE id=?', [args.id]);
        return ok({ success: true });
      }
      const list = action === 'questions.seed' ? (args.questions || []).slice(0, 1000) : [args.question];
      for (const q of list) {
        if (!q?.id) continue;
        const existing = await db.execute('SELECT payload FROM questions WHERE id=?', [q.id]);
        if (existing.length && action === 'questions.save' && !isAdmin(me)) {
          const old = parseJson(existing[0].payload, {});
          if (old.createdBy && old.createdBy !== me.id && old.createdBy !== 'to_chuyen_mon') return forbidden();
        }
        if (existing.length && action === 'questions.seed') continue; // seed không ghi đè câu đã sửa
        await db.execute(`INSERT INTO questions (id,topic_id,payload,updated_at) VALUES (?,?,?,?)
          ON CONFLICT(id) DO UPDATE SET topic_id=excluded.topic_id, payload=excluded.payload, updated_at=excluded.updated_at`,
          [q.id, q.topicId || null, JSON.stringify(q), now()]);
      }
      return ok({ success: true });
    }
    case 'videos.list': {
      const rows = await db.execute('SELECT payload FROM topic_videos WHERE topic_id=?', [args.topicId]);
      return ok({ videos: rows.map(r => parseJson(r.payload, null)).filter(Boolean) });
    }
    case 'videos.save': case 'videos.delete': {
      if (!me) return needLogin();
      if (!isStaff(me)) return forbidden();
      if (action === 'videos.delete') await db.execute('DELETE FROM topic_videos WHERE id=?', [args.id]);
      else { const v = args.video || {}; if (!v.id) return err(400, 'Thiếu mã video.');
        await db.execute(`INSERT INTO topic_videos (id,topic_id,payload,updated_at) VALUES (?,?,?,?)
          ON CONFLICT(id) DO UPDATE SET topic_id=excluded.topic_id, payload=excluded.payload, updated_at=excluded.updated_at`,
          [v.id, v.topicId || null, JSON.stringify(v), now()]); }
      return ok({ success: true });
    }
    default: return err(404, 'Hành động không tồn tại.');
  }
}
