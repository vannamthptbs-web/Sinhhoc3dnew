import React, { useState, useEffect } from 'react';
import { getChapter } from '../../data/bio10';
import { BAI_THEO_ID } from '../../lib/kho-bai';
import { useAuth } from '../../hooks/useAuth';
import { useNavigation } from '../../hooks/useNavigation';
import { GENETICS_TOPICS, useGeneticsTopics, GeneticsTopic } from '../../data/topicsData';
import { TOPICS_KNOWLEDGE_BASE } from '../../data/topicsKnowledgeData';
import { QuestionItem, QuestionDifficulty, QuestionStatus, QuestionType } from '../../types/question';
import { ClassRoom, UserAccountCredential, StudentAccount } from '../../types/auth';
import {
  subscribeToQuestionBank,
  saveQuestionToCloud,
  deleteQuestionFromCloud,
} from '../../cloud/questionBankService';
import {
  subscribeToTopicKnowledge,
  resetTopicKnowledgeToDefault,
  saveTopicKnowledgeToCloud,
  CloudTopicKnowledge,
  getLocalKnowledge,
} from '../../cloud/knowledgeService';
import {
  syncTeacherToGoogleSheet,
  syncClassToGoogleSheet,
  syncStudentsToGoogleSheet,
  syncKnowledgeToGoogleSheet,
  syncQuestionToGoogleSheet,
  syncAllDataToGoogleSheet,
  getSyncHistory,
  subscribeToSyncLogs,
  RECOMMENDED_GAS_CODE,
  GOOGLE_SHEET_WEBAPP_URL,
  getGoogleSheetWebhookUrl,
  setGoogleSheetWebhookUrl,
  SyncLogItem,
} from '../../services/googleSheetService';
import { exportStudentsToExcel } from '../../utils/accountGenerator';
import { formatBioFormula } from '../../utils/formulaFormatter';
import { GoogleSheetsTab } from '../teacher/components/GoogleSheetsTab';
import {
  ShieldCheck,
  School,
  GraduationCap,
  BookOpen,
  HelpCircle,
  RefreshCw,
  Trash2,
  Key,
  Eye,
  EyeOff,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  FileText,
  Cloud,
  Database,
  Sparkles,
  ExternalLink,
  Copy,
  X,
  Lock,
  Layers,
  Check,
  Clock,
  ArrowRight,
  TrendingUp,
  Download,
  FileSpreadsheet,
  Pencil,
  Edit3,
  Settings,
  RotateCcw,
} from 'lucide-react';
import { EditTeacherModal } from './modals/EditTeacherModal';
import { EditClassModal } from './modals/EditClassModal';
import { EditStudentModal } from './modals/EditStudentModal';
import { EditKnowledgeModal } from './modals/EditKnowledgeModal';
import { EditQuestionModal } from './modals/EditQuestionModal';
import { EditTopicModal } from './modals/EditTopicModal';
import { AddTopicModal } from './modals/AddTopicModal';

const khoiCua = (id: string) => BAI_THEO_ID[id]?.grade ?? (id.startsWith('b12_') ? 12 : id.startsWith('b11_') ? 11 : 10);
/** Ví dụ: Sinh 11, bài 10 */
const tenNgan = (id: string) => (BAI_THEO_ID[id] ? `Sinh ${BAI_THEO_ID[id].grade}, bài ${BAI_THEO_ID[id].lesson}` : id);

type TrangThaiTaiKhoan = 'pending' | 'approved' | 'disabled';
/** Tài khoản cũ không có status coi như đã duyệt (máy chủ mặc định pending khi đăng ký mới). */
const trangThai = (a: { status?: TrangThaiTaiKhoan }): TrangThaiTaiKhoan => a.status || 'approved';
const thuTuTrangThai: Record<TrangThaiTaiKhoan, number> = { pending: 0, approved: 1, disabled: 2 };
const xepChoDuyetLenDau = <T extends { status?: TrangThaiTaiKhoan }>(list: T[]): T[] =>
  [...list].sort((a, b) => thuTuTrangThai[trangThai(a)] - thuTuTrangThai[trangThai(b)]);

const NhanTrangThai: React.FC<{ status?: TrangThaiTaiKhoan }> = ({ status }) => {
  const st = status || 'approved';
  const lop =
    st === 'pending'
      ? 'bg-amber-100 text-amber-800 border-amber-200'
      : st === 'disabled'
        ? 'bg-rose-100 text-rose-700 border-rose-200'
        : 'bg-emerald-100 text-emerald-800 border-emerald-200';
  const ten = st === 'pending' ? 'Chờ duyệt' : st === 'disabled' ? 'Đã khóa' : 'Đã duyệt';
  return <span className={`px-2 py-0.5 rounded-full text-xs font-bold border whitespace-nowrap ${lop}`}>{ten}</span>;
};

export const AdminDashboard: React.FC = () => {
  const {
    user,
    role,
    classes,
    getAllTeachers,
    deleteTeacher,
    resetTeacherPassword,
    deleteClass,
    getAllStudents,
    setAccountStatus,
    updateStudentPassword,
    deleteStudent,
    addClass,
    accounts,
    updateTeacher,
    updateClass,
    updateStudent,
  } = useAuth();

  const { topics, updateTopic, deleteTopic, addTopic, resetToDefault } = useGeneticsTopics();
  const { navigate } = useNavigation();

  // Active Admin Tab
  const [activeTab, setActiveTab] = useState<
    'overview' | 'teachers' | 'classes' | 'students' | 'knowledge' | 'questions' | 'google_sheets' | 'topics'
  >('overview');

  // Master Questions State
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  useEffect(() => {
    const unsub = subscribeToQuestionBank((qs) => {
      setQuestions(qs);
    });
    return () => unsub();
  }, []);

  // Google Sheets Logs & Status
  const [syncLogs, setSyncLogs] = useState<SyncLogItem[]>(() => getSyncHistory());
  const [isGasCodeModalOpen, setIsGasCodeModalOpen] = useState(false);
  const [isSyncingMaster, setIsSyncingMaster] = useState(false);
  const [isPingTesting, setIsPingTesting] = useState(false);
  const [pingResult, setPingResult] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeToSyncLogs(() => {
      setSyncLogs(getSyncHistory());
    });
    return () => unsub();
  }, []);

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Visibility toggle for student and teacher passwords
  const [showPasswordMap, setShowPasswordMap] = useState<Record<string, boolean>>({});
  const togglePasswordVisibility = (id: string) => {
    setShowPasswordMap(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Teacher Management Modals & State
  const [teacherSearch, setTeacherSearch] = useState('');
  const [isAddTeacherOpen, setIsAddTeacherOpen] = useState(false);
  const [newTeacherName, setNewTeacherName] = useState('');
  const [newTeacherUsername, setNewTeacherUsername] = useState('');
  const [newTeacherPassword, setNewTeacherPassword] = useState('');
  const [newTeacherEmail, setNewTeacherEmail] = useState('');
  const [newTeacherSchool, setNewTeacherSchool] = useState('');

  const [editingTeacher, setEditingTeacher] = useState<UserAccountCredential | null>(null);
  const [newTeacherPassInput, setNewTeacherPassInput] = useState('');

  // Class Management Modals & State
  const [classSearch, setClassSearch] = useState('');
  const [isAddClassOpen, setIsAddClassOpen] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [newClassCode, setNewClassCode] = useState('');
  const [newClassTeacherUid, setNewClassTeacherUid] = useState('');
  const [newClassSubject, setNewClassSubject] = useState('Sinh học 10 (KNTT)');
  const [newClassYear, setNewClassYear] = useState('2026–2027');

  // Student Management State
  const [studentSearch, setStudentSearch] = useState('');
  const [studentClassFilter, setStudentClassFilter] = useState('all');
  const [editingStudent, setEditingStudent] = useState<StudentAccount | null>(null);
  const [newStudentPassInput, setNewStudentPassInput] = useState('');

  // Knowledge Management State
  const [selectedTopicKnowledgeId, setSelectedTopicKnowledgeId] = useState(() => topics[0]?.id || 'bai01_gioi_thieu_sinh_hoc');
  const [currentKnowledge, setCurrentKnowledge] = useState<CloudTopicKnowledge>(() =>
    getLocalKnowledge(topics[0]?.id || 'bai01_gioi_thieu_sinh_hoc')
  );

  useEffect(() => {
    const unsub = subscribeToTopicKnowledge(selectedTopicKnowledgeId, (k) => {
      setCurrentKnowledge(k);
    });
    return () => unsub();
  }, [selectedTopicKnowledgeId]);

  // Question Bank Management State
  const [questionSearch, setQuestionSearch] = useState('');
  const [questionTopicFilter, setQuestionTopicFilter] = useState('all');
  const [questionStatusFilter, setQuestionStatusFilter] = useState('all');
  const [previewQuestion, setPreviewQuestion] = useState<QuestionItem | null>(null);

  // Full Edit Modals State
  const [editingTeacherData, setEditingTeacherData] = useState<UserAccountCredential | null>(null);
  const [editingClassData, setEditingClassData] = useState<ClassRoom | null>(null);
  const [editingStudentData, setEditingStudentData] = useState<StudentAccount | null>(null);
  const [isEditKnowledgeModalOpen, setIsEditKnowledgeModalOpen] = useState(false);
  const [editingQuestionData, setEditingQuestionData] = useState<QuestionItem | null>(null);

  // Topic Management State
  const [topicSearch, setTopicSearch] = useState('');
  const [topicModuleFilter, setTopicModuleFilter] = useState<'all' | 10 | 11 | 12>('all');
  const [editingTopicData, setEditingTopicData] = useState<GeneticsTopic | null>(null);
  const [isAddTopicModalOpen, setIsAddTopicModalOpen] = useState(false);

  // Webhook URL Edit State
  const [currentWebhookUrl, setCurrentWebhookUrl] = useState(() => getGoogleSheetWebhookUrl());
  const [isEditingWebhookUrl, setIsEditingWebhookUrl] = useState(false);
  const [webhookUrlInput, setWebhookUrlInput] = useState(() => getGoogleSheetWebhookUrl());

  const handleSaveTeacherEdit = (teacherUid: string, data: Partial<UserAccountCredential>) => {
    if (updateTeacher(teacherUid, data)) {
      triggerToast(`Đã cập nhật thông tin giáo viên thành công!`);
    } else {
      triggerToast('Không thể cập nhật thông tin giáo viên.');
    }
  };

  const handleSaveClassEdit = (classId: string, data: Partial<ClassRoom>) => {
    if (updateClass(classId, data)) {
      triggerToast(`Đã cập nhật thông tin lớp học thành công!`);
    } else {
      triggerToast('Không thể cập nhật thông tin lớp học.');
    }
  };

  const handleSaveStudentEdit = (studentUid: string, data: Partial<StudentAccount & { password?: string; classId?: string }>) => {
    if (updateStudent(studentUid, data)) {
      triggerToast(`Đã cập nhật thông tin học sinh thành công!`);
    } else {
      triggerToast('Không thể cập nhật thông tin học sinh.');
    }
  };

  const handleSaveKnowledgeEdit = async (updated: CloudTopicKnowledge) => {
    try {
      await saveTopicKnowledgeToCloud(updated, {
        uid: 'admin_root',
        fullName: 'Quản trị viên hệ thống',
      });
      setCurrentKnowledge(updated);
      await syncKnowledgeToGoogleSheet({
        teacherCode: 'ADMIN',
        teacherName: 'Quản trị viên',
        topicId: updated.topicId,
        topicTitle: topics.find(t => t.id === updated.topicId)?.titleVi || updated.topicId,
        sectionCount: updated.sections.length,
        summary: 'Quản trị viên cập nhật trực tuyến qua giao diện Admin',
        updatedAt: new Date().toISOString(),
      });
      triggerToast(`Đã lưu nội dung ${tenNgan(updated.topicId)}.`);
    } catch (e) {
      console.error(e);
      triggerToast('Lỗi khi lưu kiến thức chuyên đề.');
    }
  };

  const handleSaveQuestionEdit = async (q: QuestionItem) => {
    try {
      await saveQuestionToCloud(q);
      await syncQuestionToGoogleSheet({
        teacherCode: 'ADMIN',
        teacherName: q.createdByName || 'Quản trị viên',
        questionId: q.id,
        topicId: q.topicId,
        type: q.type || 'mcq',
        question: q.question,
        correctAnswer: Array.isArray(q.correctAnswer) ? q.correctAnswer.join(', ') : (q.correctAnswer || ''),
        difficulty: q.difficulty,
        status: q.status,
        updatedAt: new Date().toISOString(),
      });
      triggerToast(`Đã cập nhật câu hỏi mã ${q.id} thành công!`);
    } catch (e) {
      console.error(e);
      triggerToast('Lỗi khi lưu câu hỏi.');
    }
  };

  const handleSaveWebhookUrl = () => {
    if (!webhookUrlInput.trim().startsWith('http')) {
      alert('Vui lòng nhập đường dẫn URL hợp lệ bắt đầu bằng https://');
      return;
    }
    setGoogleSheetWebhookUrl(webhookUrlInput.trim());
    setCurrentWebhookUrl(webhookUrlInput.trim());
    setIsEditingWebhookUrl(false);
    triggerToast('Đã lưu cấu hình Webhook URL Google Sheets mới!');
  };

  const handleResetWebhookUrl = () => {
    setGoogleSheetWebhookUrl('');
    setCurrentWebhookUrl(getGoogleSheetWebhookUrl());
    setWebhookUrlInput(getGoogleSheetWebhookUrl());
    setIsEditingWebhookUrl(false);
    triggerToast('Đã khôi phục Webhook URL mặc định!');
  };

  // Derived lists
  const teachersList = getAllTeachers();
  const studentsList = getAllStudents();
  const soGvChoDuyet = teachersList.filter((t) => trangThai(t) === 'pending').length;
  const soHsChoDuyet = studentsList.filter((t) => trangThai(t) === 'pending').length;

  const [dangDoiTrangThai, setDangDoiTrangThai] = useState<string | null>(null);
  const handleSetAccountStatus = async (
    uid: string,
    fullName: string,
    status: TrangThaiTaiKhoan,
  ) => {
    if (status === 'disabled' && !window.confirm(`Khóa tài khoản "${fullName}"? Người này sẽ không đăng nhập được nữa.`)) return;
    setDangDoiTrangThai(uid);
    const ok = await setAccountStatus(uid, status);
    setDangDoiTrangThai(null);
    triggerToast(
      ok
        ? status === 'approved'
          ? `Đã duyệt tài khoản ${fullName}. Người này đăng nhập được rồi.`
          : `Đã khóa tài khoản ${fullName}.`
        : `Chưa đổi được trạng thái tài khoản ${fullName}. Kiểm tra mạng rồi thử lại.`,
    );
  };

  /** Nút Duyệt/Khóa/Mở khóa dùng chung cho bảng giáo viên và học sinh. */
  const nutTrangThai = (uid: string, fullName: string, status?: TrangThaiTaiKhoan) => {
    const st = status || 'approved';
    const dangXuLy = dangDoiTrangThai === uid;
    if (st === 'pending') {
      return (
        <button
          onClick={() => handleSetAccountStatus(uid, fullName, 'approved')}
          disabled={dangXuLy}
          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
          title="Duyệt tài khoản này"
        >
          {dangXuLy ? 'Đang duyệt…' : 'Duyệt'}
        </button>
      );
    }
    if (st === 'disabled') {
      return (
        <button
          onClick={() => handleSetAccountStatus(uid, fullName, 'approved')}
          disabled={dangXuLy}
          className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 disabled:opacity-50 text-emerald-700 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
          title="Mở khóa tài khoản này"
        >
          {dangXuLy ? 'Đang mở…' : 'Mở khóa'}
        </button>
      );
    }
    return (
      <button
        onClick={() => handleSetAccountStatus(uid, fullName, 'disabled')}
        disabled={dangXuLy}
        className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-rose-600 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
        title="Khóa tài khoản này"
      >
        {dangXuLy ? 'Đang khóa…' : 'Khóa'}
      </button>
    );
  };

  const filteredTopics = topics.filter((t) => {
    if (topicModuleFilter !== 'all' && khoiCua(t.id) !== topicModuleFilter) return false;
    if (!topicSearch.trim()) return true;
    const q = topicSearch.toLowerCase();
    return (
      (t.titleVi || '').toLowerCase().includes(q) ||
      (t.titleEn || '').toLowerCase().includes(q) ||
      (t.id || '').toLowerCase().includes(q) ||
      (t.descriptionVi || '').toLowerCase().includes(q)
    );
  });

  // Search filtered teachers
  const filteredTeachers = xepChoDuyetLenDau(teachersList.filter((t) => {
    if (!teacherSearch.trim()) return true;
    const q = teacherSearch.toLowerCase();
    return (
      (t.fullName || '').toLowerCase().includes(q) ||
      (t.username || '').toLowerCase().includes(q) ||
      (t.teacherCode || '').toLowerCase().includes(q) ||
      (t.schoolName || '').toLowerCase().includes(q)
    );
  }));

  // Search filtered classes
  const filteredClasses = classes.filter((c) => {
    if (!classSearch.trim()) return true;
    const q = classSearch.toLowerCase();
    return (
      (c.name || '').toLowerCase().includes(q) ||
      (c.code || '').toLowerCase().includes(q) ||
      (c.teacherName || '').toLowerCase().includes(q) ||
      (c.teacherCode || '').toLowerCase().includes(q)
    );
  });

  // Search filtered students
  const filteredStudents = xepChoDuyetLenDau(studentsList.filter((s) => {
    if (studentClassFilter !== 'all' && s.classId !== studentClassFilter) return false;
    if (!studentSearch.trim()) return true;
    const q = studentSearch.toLowerCase();
    return (
      (s.fullName || '').toLowerCase().includes(q) ||
      (s.username || '').toLowerCase().includes(q) ||
      (s.studentCode || '').toLowerCase().includes(q) ||
      (s.className || '').toLowerCase().includes(q) ||
      (s.teacherCode || '').toLowerCase().includes(q)
    );
  }));

  const [soCauHien, setSoCauHien] = useState(30);
  useEffect(() => { setSoCauHien(30); }, [questionTopicFilter, questionStatusFilter, questionSearch]);

  // Search filtered questions
  const filteredQuestions = questions.filter((q) => {
    if (questionTopicFilter !== 'all' && q.topicId !== questionTopicFilter) return false;
    if (questionStatusFilter !== 'all' && q.status !== questionStatusFilter) return false;
    if (!questionSearch.trim()) return true;
    const s = questionSearch.toLowerCase();
    return (
      (q.question || '').toLowerCase().includes(s) ||
      (q.explanation || '').toLowerCase().includes(s) ||
      (q.createdByName || '').toLowerCase().includes(s)
    );
  });

  // Master Sync to Google Sheet
  const handleMasterSyncToGoogleSheets = async () => {
    setIsSyncingMaster(true);
    try {
      // 1. Sync All Teachers
      for (const t of teachersList) {
        await syncTeacherToGoogleSheet({
          teacherCode: t.teacherCode || `GV-${t.uid.slice(-6)}`,
          fullName: t.fullName,
          username: t.username,
          email: t.email,
          schoolName: t.schoolName,
          registeredAt: t.createdAt || new Date().toISOString(),
        });
      }

      // 2. Sync All Classes
      for (const c of classes) {
        await syncClassToGoogleSheet({
          classId: c.id,
          classCode: c.code,
          className: c.name,
          subject: c.subject,
          schoolYear: c.schoolYear,
          teacherCode: c.teacherCode || '',
          teacherName: c.teacherName || '',
          studentCount: c.studentCount,
          createdAt: c.createdAt,
        });
      }

      // 3. Sync All Students in batch
      if (studentsList.length > 0) {
        await syncStudentsToGoogleSheet(
          studentsList.map((s) => ({
            studentCode: s.studentCode || '',
            fullName: s.fullName,
            username: s.username,
            
            classCode: s.classCode,
            className: s.className,
            teacherCode: s.teacherCode || '',
            email: s.email,
            notes: s.notes,
            createdAt: s.createdAt,
          }))
        );
      }

      // 4. Sync All Published Questions
      for (const q of questions.slice(0, 30)) {
        await syncQuestionToGoogleSheet({
          teacherCode: q.createdBy || 'ADMIN',
          teacherName: q.createdByName || 'Quản trị viên',
          questionId: q.id,
          topicId: q.topicId,
          type: q.type,
          question: q.question,
          correctAnswer: Array.isArray(q.correctAnswer) ? q.correctAnswer.join(', ') : String(q.correctAnswer),
          difficulty: q.difficulty,
          status: q.status,
          updatedAt: q.updatedAt || new Date().toISOString(),
        });
      }

      triggerToast('Đã thực hiện master sync thành công lên toàn bộ các Sheet trên Google Sheets!');
    } catch (err) {
      console.warn('Master Sync error:', err);
      triggerToast('Có lỗi trong quá trình master sync. Vui lòng kiểm tra lại webhook.');
    } finally {
      setIsSyncingMaster(false);
    }
  };

  // Test Ping Google Sheet Webhook
  const handleTestPingWebhook = async () => {
    setIsPingTesting(true);
    setPingResult(null);
    try {
      const pingUrl = getGoogleSheetWebhookUrl();
      if (!pingUrl) {
        setPingResult('Chưa cấu hình link Google Sheet (web App Apps Script). Vui lòng nhập link mới trong tab cấu hình Google Sheets.');
        return;
      }
      await fetch(pingUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'ping', timestamp: new Date().toISOString(), sender: 'admin' }),
      });
      // Trình duyệt không cho đọc phản hồi của Apps Script nên chỉ biết là đã gửi được
      setPingResult('Đã gửi một dòng thử. Mở bảng tính để xem dòng đó đã tới chưa.');
    } catch (e) {
      setPingResult('Không gửi được. Kiểm tra mạng và liên kết Apps Script trong mục Google Sheets.');
    } finally {
      setIsPingTesting(false);
    }
  };

  // Add new teacher by Admin
  const handleCreateTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeacherName.trim() || !newTeacherUsername.trim()) {
      alert('Vui lòng nhập họ tên và tên đăng nhập!');
      return;
    }
    const cleanUser = newTeacherUsername.trim().toLowerCase();
    if (accounts.some(a => a.username.toLowerCase() === cleanUser)) {
      alert('Tên đăng nhập này đã tồn tại!');
      return;
    }

    const tCode = `GV-${Math.floor(100000 + Math.random() * 900000)}`;
    const newUid = `teacher_${Date.now()}`;
    const newTeacher: UserAccountCredential = {
      uid: newUid,
      teacherCode: tCode,
      username: cleanUser,
      password: newTeacherPassword || undefined,
      fullName: newTeacherName.trim(),
      email: newTeacherEmail.trim() || `${cleanUser}@thpt.edu.vn`,
      schoolName: newTeacherSchool.trim() || 'Trường THPT',
      role: 'teacher',
      classIds: [],
      xp: 2000,
      level: 5,
      streakDays: 1,
      badges: ['badge_dna_explorer'],
      createdAt: new Date().toISOString(),
    };

    // Auto sync to Google Sheet
    syncTeacherToGoogleSheet({
      teacherCode: tCode,
      fullName: newTeacher.fullName,
      username: newTeacher.username,
      email: newTeacher.email,
      schoolName: newTeacher.schoolName,
      registeredAt: newTeacher.createdAt,
    }).catch(console.warn);

    // Save
    accounts.unshift(newTeacher);
    setIsAddTeacherOpen(false);
    setNewTeacherName('');
    setNewTeacherUsername('');
    setNewTeacherEmail('');
    setNewTeacherSchool('');
    triggerToast(`Đã tạo thành công Giáo viên ${newTeacher.fullName} (Mã GV: ${tCode})!`);
  };

  // Add new class by Admin
  const handleCreateClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim()) return;

    const assignedTeacher = teachersList.find(t => t.uid === newClassTeacherUid) || teachersList[0];
    const generatedCode = newClassCode.trim() || `BIO${newClassName.replace(/\s+/g, '').toUpperCase()}`;

    const created = addClass({
      name: newClassName.trim(),
      code: generatedCode.toUpperCase(),
      subject: newClassSubject.trim(),
      schoolYear: newClassYear.trim(),
      teacherId: assignedTeacher?.uid || 'admin_root',
      teacherCode: assignedTeacher?.teacherCode || 'GV-ADMIN',
      teacherName: assignedTeacher?.fullName || 'Quản trị viên',
      description: `Lớp ${newClassName.trim()} do Quản trị viên khởi tạo`,
    });

    setIsAddClassOpen(false);
    setNewClassName('');
    setNewClassCode('');
    triggerToast(`Đã tạo thành công Lớp học ${created.name} (${created.code})!`);
  };

  // Reset Topic Knowledge to default SGK
  const handleResetKnowledge = async (topicId: string) => {
    if (window.confirm(`Đưa nội dung ${tenNgan(topicId)} về bản gốc SGK? Phần giáo viên đã sửa sẽ mất.`)) {
      try {
        await resetTopicKnowledgeToDefault(topicId);
        setCurrentKnowledge(getLocalKnowledge(topicId));
        triggerToast(`Đã đưa ${tenNgan(topicId)} về bản gốc SGK.`);
      } catch (err) {
        console.warn(err);
      }
    }
  };

  // Approve draft question
  const handleApproveQuestion = async (q: QuestionItem) => {
    const updated: QuestionItem = {
      ...q,
      status: 'published',
      updatedAt: new Date().toISOString(),
    };
    await saveQuestionToCloud(updated);
    setQuestions(prev => prev.map(item => (item.id === q.id ? updated : item)));
    triggerToast('Đã phê duyệt và xuất bản câu hỏi lên hệ thống học trực tuyến!');
  };

  // Delete question
  const handleDeleteQuestion = async (qId: string) => {
    if (window.confirm('Quản trị viên có chắc chắn muốn xóa câu hỏi này khỏi ngân hàng?')) {
      await deleteQuestionFromCloud(qId);
      setQuestions(prev => prev.filter(item => item.id !== qId));
      if (previewQuestion?.id === qId) setPreviewQuestion(null);
      triggerToast('Đã xóa câu hỏi khỏi ngân hàng trung tâm!');
    }
  };

  // Export students to Excel (.xlsx)
  const handleExportStudentsExcel = () => {
    const list = filteredStudents;
    if (list.length === 0) {
      alert('Không có học sinh nào trong danh sách hiện tại để xuất file Excel.');
      return;
    }
    const formatted = list.map((s, idx) => {
      const cls = classes.find(c => c.id === s.classId);
      return {
        stt: idx + 1,
        studentCode: s.studentCode || '',
        fullName: s.fullName,
        username: s.username,
        
        className: s.className || cls?.name || 'Chưa xếp lớp',
        classCode: cls?.code || '',
        teacherName: cls?.teacherName || '',
        email: s.email,
        xp: s.xp,
        level: s.level,
      };
    });
    const clsName = studentClassFilter !== 'all' ? `_lop_${(classes.find(c => c.id === studentClassFilter)?.name || '').replace(/\s+/g, '_')}` : '_toan_truong';
    exportStudentsToExcel(formatted, `Danh_sach_hoc_sinh${clsName}.xlsx`);
    triggerToast(`Đã xuất và tải về file Excel (${list.length} học sinh)!`);
  };

  // SECURITY GUARD:
  // "gv và hs không thể xem thông tin này"
  if (!user || user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <h1 className="text-3xl">Trang quản trị</h1>
        <p className="mt-3 text-slate-600">Chỉ tài khoản quản trị mở được trang này.</p>
        <button onClick={() => navigate('login')} className="nut nut-chinh mt-6">Đăng nhập</button>
      </div>
    );
  }

  return (
    <div className="khung space-y-8 pb-16 pt-8 lg:pt-12">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 flex items-center gap-2 rounded-2xl bg-emerald-600 text-white px-4 py-3 text-xs font-bold">
          <CheckCircle2 className="h-4 w-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl sm:text-4xl">Quản trị</h1>
          <p className="mt-2 text-lg text-slate-600">Giáo viên, lớp, học sinh, nội dung bài và câu hỏi của toàn web.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setIsAddTeacherOpen(true)} className="nut nut-chinh">Thêm giáo viên</button>
          <button onClick={() => setIsAddClassOpen(true)} className="nut nut-phu">Tạo lớp</button>
        </div>
      </header>

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-4">
        {([['Giáo viên', teachersList.length, 'teachers'], ['Lớp', classes.length, 'classes'], ['Học sinh', studentsList.length, 'students'], ['Câu hỏi', questions.length, 'questions']] as [string, number, string][]).map(([ten, so, den]) => (
          <button key={ten} onClick={() => setActiveTab(den as any)} className="flex flex-col-reverse bg-white p-4 text-left hover:bg-teal-50 sm:p-5">
            <dt className="text-[15px] text-slate-600">{ten}</dt><dd className="text-3xl font-bold tabular-nums text-slate-900">{so}</dd>
          </button>
        ))}
      </dl>

      <nav aria-label="Các mục quản trị" className="-mx-4 overflow-x-auto border-b border-slate-200 px-4 sm:mx-0 sm:px-0" style={{ scrollbarWidth: 'none' }}>
        <div className="flex gap-1">
          {[['overview', 'Tổng quan'], ['topics', 'Chủ đề'], ['teachers', soGvChoDuyet ? `Giáo viên (${soGvChoDuyet} chờ duyệt)` : 'Giáo viên'], ['classes', 'Lớp học'], ['students', soHsChoDuyet ? `Học sinh (${soHsChoDuyet} chờ duyệt)` : 'Học sinh'], ['knowledge', 'Kiến thức SGK'], ['questions', 'Ngân hàng câu hỏi'], ['google_sheets', 'Google Sheets']].map(([k, t]) => (
            <button key={k} onClick={() => setActiveTab(k as any)} aria-current={activeTab === k ? 'page' : undefined}
              className={`-mb-px min-h-12 shrink-0 border-b-[3px] px-3 text-[15px] ${activeTab === k ? 'border-teal-600 font-semibold text-teal-800' : 'border-transparent font-medium text-slate-600 hover:text-slate-950'}`}>{t}</button>
          ))}
        </div>
      </nav>

      {/* Tổng quan */}
      {activeTab === 'overview' && (
        <div className="grid gap-10 lg:grid-cols-2">
          <section>
            <h2 className="text-2xl">Google Sheets</h2>
            <p className="mt-2 text-slate-600">Danh sách giáo viên, lớp, học sinh và điểm luyện tập được gửi sang bảng tính của trường.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button onClick={handleMasterSyncToGoogleSheets} disabled={isSyncingMaster} className="nut nut-phu">{isSyncingMaster ? 'Đang gửi…' : 'Gửi lại toàn bộ'}</button>
              <button onClick={handleTestPingWebhook} disabled={isPingTesting} className="nut nut-phu">{isPingTesting ? 'Đang thử…' : 'Thử kết nối'}</button>
              <button onClick={() => setIsGasCodeModalOpen(true)} className="nut nut-phu">Xem mã Apps Script</button>
            </div>
            {pingResult && <p role="status" className="khay mt-4 p-4 text-[15px] text-slate-800">{pingResult}</p>}
          </section>
          <section>
            <h2 className="text-2xl">Quyền của quản trị</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-700 marker:text-teal-600">
              <li>Xem lớp của mọi giáo viên, cấp lại mật khẩu cho giáo viên và học sinh khi được yêu cầu.</li>
              <li>Đưa nội dung bài mà giáo viên đã sửa về bản gốc SGK.</li>
              <li>Giáo viên và học sinh không mở được trang này.</li>
            </ul>
          </section>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: QUẢN LÝ TẤT CẢ GIÁO VIÊN */}
      {/* ========================================================================= */}
      {activeTab === 'teachers' && (
        <div className="rounded-xl border border-slate-200/90 bg-white p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <School className="h-5 w-5 text-purple-600" />
                <span>Tài khoản giáo viên ({teachersList.length}){soGvChoDuyet ? ` — ${soGvChoDuyet} chờ duyệt` : ''}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Giáo viên tự đăng ký sẽ ở trạng thái Chờ duyệt và chưa đăng nhập được. Bấm Duyệt để cho dùng, Khóa để chặn đăng nhập.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsAddTeacherOpen(true)}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Thêm giáo viên</span>
              </button>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={teacherSearch}
              onChange={(e) => setTeacherSearch(e.target.value)}
              placeholder="Tìm theo mã GV, họ tên, username, trường học..."
              className="w-full rounded-xl bg-slate-50 border border-slate-200 pl-10 pr-4 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-purple-500 focus:outline-none"
            />
          </div>

          {/* Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold tracking-wider text-xs">
                <tr>
                  <th className="py-3 px-4">Mã GV</th>
                  <th className="py-3 px-4">Họ và tên</th>
                  <th className="py-3 px-4">Tên đăng nhập</th>
                  <th className="py-3 px-4">Mật khẩu</th>
                  <th className="py-3 px-4">Email / trường</th>
                  <th className="py-3 px-4">Số lớp</th>
                  <th className="py-3 px-4">Ngày tạo</th>
                  <th className="py-3 px-4">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTeachers.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-slate-500 italic">
                      Chưa có giáo viên nào hoặc không tìm thấy kết quả phù hợp.
                    </td>
                  </tr>
                ) : (
                  filteredTeachers.map((t) => {
                    const teacherClassesCount = classes.filter(
                      (c) => c.teacherId === t.uid || c.teacherCode === t.teacherCode
                    ).length;
                    const isPassVisible = showPasswordMap[t.uid];

                    return (
                      <tr key={t.uid} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-purple-700">
                          {t.teacherCode || `GV-${t.uid.slice(-6)}`}
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-900">{t.fullName}</td>
                        <td className="py-3 px-4 font-mono text-slate-600">@{t.username}</td>
                        <td className="py-3 px-4 font-mono">
                          <div className="flex items-center gap-1.5">
                            <span>'••••••'</span>
                            <button
                              type="button"
                              onClick={() => togglePasswordVisibility(t.uid)}
                              className="text-slate-500 hover:text-slate-600 p-0.5"
                            >
                              {isPassVisible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                            </button>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-600">
                          <div>{t.email || '—'}</div>
                          <div className="text-xs text-slate-500">{t.schoolName || 'Trường THPT'}</div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-800 font-bold text-xs border border-purple-200">
                            {teacherClassesCount} lớp
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-500 text-xs">
                          {t.createdAt ? new Date(t.createdAt).toLocaleDateString('vi-VN') : '—'}
                        </td>
                        <td className="py-3 px-4">
                          <NhanTrangThai status={t.status} />
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {nutTrangThai(t.uid, t.fullName, t.status)}
                            <button
                              onClick={() => setEditingTeacherData(t)}
                              className="p-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 transition-colors cursor-pointer"
                              title="Chỉnh sửa thông tin giáo viên"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setEditingTeacher(t);
                                setNewTeacherPassInput('');
                              }}
                              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                              title="Đặt lại mật khẩu giáo viên"
                            >
                              <Key className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm(`Xác nhận xóa tài khoản giáo viên "${t.fullName}" (@${t.username})?`)) {
                                  deleteTeacher(t.uid);
                                  triggerToast(`Đã xóa giáo viên ${t.fullName}!`);
                                }
                              }}
                              className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors"
                              title="Xóa giáo viên"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: QUẢN LÝ TOÀN BỘ LỚP HỌC */}
      {/* ========================================================================= */}
      {activeTab === 'classes' && (
        <div className="rounded-xl border border-slate-200/90 bg-white p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Layers className="h-5 w-5 text-sky-600" />
                <span>Tất cả lớp học ({classes.length})</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Quản trị viên có thể xem lớp của mọi giáo viên, kiểm tra sĩ số và đồng bộ dữ liệu.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsAddClassOpen(true)}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Tạo lớp mới</span>
              </button>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={classSearch}
              onChange={(e) => setClassSearch(e.target.value)}
              placeholder="Tìm theo tên lớp, mã lớp, giáo viên phụ trách..."
              className="w-full rounded-xl bg-slate-50 border border-slate-200 pl-10 pr-4 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-sky-500 focus:outline-none"
            />
          </div>

          {/* Classes Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold tracking-wider text-xs">
                <tr>
                  <th className="py-3 px-4">Mã tham gia</th>
                  <th className="py-3 px-4">Tên lớp học</th>
                  <th className="py-3 px-4">Môn học</th>
                  <th className="py-3 px-4">Giáo viên phụ trách</th>
                  <th className="py-3 px-4">Mã GV</th>
                  <th className="py-3 px-4">Sĩ số</th>
                  <th className="py-3 px-4">Niên khóa</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredClasses.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-500 italic">
                      Chưa có lớp học nào trên hệ thống.
                    </td>
                  </tr>
                ) : (
                  filteredClasses.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-sky-700">{c.code}</td>
                      <td className="py-3 px-4 font-bold text-slate-900">{c.name}</td>
                      <td className="py-3 px-4 text-slate-600">{c.subject}</td>
                      <td className="py-3 px-4 font-medium text-slate-800">{c.teacherName || '—'}</td>
                      <td className="py-3 px-4 font-mono text-purple-700 font-bold">{c.teacherCode || '—'}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-bold text-xs border border-emerald-200">
                          {c.studentCount} HS
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-500">{c.schoolYear}</td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setEditingClassData(c)}
                            className="p-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 transition-colors cursor-pointer"
                            title="Chỉnh sửa thông tin lớp học"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Xác nhận xóa lớp "${c.name}" (${c.code})?`)) {
                                deleteClass(c.id);
                                triggerToast(`Đã xóa lớp ${c.name}!`);
                              }
                            }}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
                            title="Xóa lớp học"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: HỌC SINH TOÀN TRƯỜNG & CẤP LẠI MẬT KHẨU */}
      {/* ========================================================================= */}
      {activeTab === 'students' && (
        <div className="rounded-xl border border-slate-200/90 bg-white p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-emerald-600" />
                <span>Tất cả học sinh ({studentsList.length}){soHsChoDuyet ? ` — ${soHsChoDuyet} chờ duyệt` : ''}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Học sinh tự đăng ký sẽ ở trạng thái Chờ duyệt và chưa đăng nhập được. Bấm Duyệt để cho dùng, Khóa để chặn đăng nhập. Học sinh do giáo viên cấp tài khoản thì đã duyệt sẵn.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportStudentsExcel}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
                title="Tải toàn bộ danh sách học sinh ra file Excel .xlsx"
              >
                <FileSpreadsheet className="h-4 w-4" />
                <span>Tải danh sách HS (Excel .xlsx)</span>
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Tìm theo mã HS, họ tên, tên đăng nhập..."
                className="w-full rounded-xl bg-slate-50 border border-slate-200 pl-10 pr-4 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <select
              value={studentClassFilter}
              onChange={(e) => setStudentClassFilter(e.target.value)}
              className="o-nhap max-w-full sm:max-w-xs"
            >
              <option value="all">Tất cả lớp học ({classes.length} lớp)</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.code})
                </option>
              ))}
            </select>
          </div>

          {/* Students Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold tracking-wider text-xs">
                <tr>
                  <th className="py-3 px-4">Mã HS</th>
                  <th className="py-3 px-4">Họ và tên</th>
                  <th className="py-3 px-4">Tên đăng nhập</th>
                  <th className="py-3 px-4">Mật khẩu</th>
                  <th className="py-3 px-4">Lớp học</th>
                  <th className="py-3 px-4">Mã GV quản lý</th>
                  <th className="py-3 px-4">XP / Level</th>
                  <th className="py-3 px-4">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-slate-500 italic">
                      Chưa có học sinh nào phù hợp với bộ lọc.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((s) => {
                    const isPassVisible = showPasswordMap[s.uid];
                    return (
                      <tr key={s.uid} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-emerald-700">
                          {s.studentCode || `HS-${s.uid.slice(-6)}`}
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-900">{s.fullName}</td>
                        <td className="py-3 px-4 font-mono text-slate-600">@{s.username}</td>
                        <td className="py-3 px-4 font-mono">
                          <div className="flex items-center gap-1.5">
                            <span>'••••••'</span>
                            <button
                              type="button"
                              onClick={() => togglePasswordVisibility(s.uid)}
                              className="text-slate-500 hover:text-slate-600 p-0.5"
                            >
                              {isPassVisible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                            </button>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-slate-800">{s.className}</span>
                          <span className="text-slate-500 ml-1 font-mono text-xs">({s.classCode})</span>
                        </td>
                        <td className="py-3 px-4 font-mono text-purple-700 font-bold">{s.teacherCode || '—'}</td>
                        <td className="py-3 px-4 text-amber-600 font-bold">
                          {s.xp || 0} XP (Lv {s.level || 1})
                        </td>
                        <td className="py-3 px-4">
                          <NhanTrangThai status={s.status} />
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {nutTrangThai(s.uid, s.fullName, s.status)}
                            <button
                              onClick={() => setEditingStudentData(s)}
                              className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition-colors cursor-pointer"
                              title="Chỉnh sửa thông tin học sinh"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setEditingStudent(s);
                                setNewStudentPassInput('');
                              }}
                              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                              title="Đặt lại mật khẩu học sinh"
                            >
                              <Key className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm(`Xác nhận xóa học sinh "${s.fullName}" (@${s.username})?`)) {
                                  deleteStudent(s.uid, s.classId);
                                  triggerToast(`Đã xóa học sinh ${s.fullName}!`);
                                }
                              }}
                              className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors"
                              title="Xóa học sinh"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: QUẢN TRỊ KIẾN THỨC CHUẨN SGK TRỰC TUYẾN */}
      {/* ========================================================================= */}
      {activeTab === 'knowledge' && (
        <div className="rounded-xl border border-slate-200/90 bg-white p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-indigo-600" />
                <span>Nội dung bài học</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Đọc lại nội dung từng bài, sửa hoặc đưa về bản gốc SGK.
              </p>
            </div>
          </div>

          <label className="block max-w-xl">
            <span className="text-[15px] font-semibold text-slate-800">Chọn bài</span>
            <select value={selectedTopicKnowledgeId} onChange={(e) => setSelectedTopicKnowledgeId(e.target.value)} className="o-nhap mt-1.5 w-full">
              {[10, 11, 12].map((k) => (
                <optgroup key={k} label={`Sinh học ${k}`}>
                  {topics.filter((t) => khoiCua(t.id) === k).map((t) => <option key={t.id} value={t.id}>{t.titleVi}</option>)}
                </optgroup>
              ))}
            </select>
          </label>

          {/* Current Knowledge Detail Card */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <p className="text-sm text-slate-600">{tenNgan(currentKnowledge?.topicId || selectedTopicKnowledgeId)}</p>
                <h3 className="text-base font-bold text-slate-900 mt-1">
                  {topics.find(t => t.id === currentKnowledge?.topicId)?.titleVi || currentKnowledge?.topicId}
                </h3>
                <p className="text-xs text-slate-500">
                  Cập nhật bởi: <span className="font-semibold text-slate-800">{currentKnowledge?.lastUpdatedByName || 'Tổ chuyên môn'}</span>
                  {currentKnowledge?.updatedAt && (
                    <span className="ml-2 font-mono">({new Date(currentKnowledge?.updatedAt).toLocaleString('vi-VN')})</span>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsEditKnowledgeModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Chỉnh sửa kiến thức</span>
                </button>

                <button
                  onClick={() => handleResetKnowledge(currentKnowledge?.topicId || selectedTopicKnowledgeId)}
                  className="px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Khôi phục về SGK</span>
                </button>

              </div>
            </div>

            {/* Sections preview */}
            <div className="space-y-4">
              {currentKnowledge?.sections?.map((sec, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-white border border-slate-200/80 space-y-1.5">
                  <h4 className="text-xs font-bold text-slate-900 flex items-center gap-2">
                    <span className="w-1.5 h-3.5 bg-emerald-700 rounded-full" />
                    <span>{sec.heading}</span>
                  </h4>
                  {sec.paragraphs?.map((p, pIdx) => (
                    <p key={pIdx} className="text-xs text-slate-600 leading-relaxed">
                      {p}
                    </p>
                  ))}
                  {sec.bulletPoints && (
                    <ul className="text-xs text-slate-600 list-disc pl-4 space-y-0.5">
                      {sec.bulletPoints.map((bp, bIdx) => (
                        <li key={bIdx}>{bp}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: QUẢN TRỊ TOÀN DIỆN NGÂN HÀNG CÂU HỎI */}
      {/* ========================================================================= */}
      {activeTab === 'questions' && (
        <div className="rounded-xl border border-slate-200/90 bg-white p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-amber-600" />
                <span>Ngân hàng câu hỏi toàn trường ({questions.length})</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Câu ở trạng thái bản nháp chờ thầy cô đọc và duyệt.
              </p>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={questionSearch}
                onChange={(e) => setQuestionSearch(e.target.value)}
                placeholder="Tìm nội dung câu hỏi, tác giả..."
                className="w-full rounded-xl bg-slate-50 border border-slate-200 pl-10 pr-4 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-amber-500 focus:outline-none"
              />
            </div>

            <select
              value={questionTopicFilter}
              onChange={(e) => setQuestionTopicFilter(e.target.value)}
              className="o-nhap max-w-full sm:max-w-xs"
            >
              <option value="all">Tất cả chuyên đề</option>
              {topics.map((t) => (
                <option key={t.id} value={t.id}>
                  Sinh {khoiCua(t.id)}, {t.titleVi}
                </option>
              ))}
            </select>

            <select
              value={questionStatusFilter}
              onChange={(e) => setQuestionStatusFilter(e.target.value)}
              className="o-nhap max-w-full sm:max-w-xs"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="published">Đã xuất bản</option>
              <option value="draft">Bản nháp</option>
            </select>
          </div>

          {/* Questions Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold tracking-wider text-xs">
                <tr>
                  <th className="py-3 px-4">Chuyên đề</th>
                  <th className="py-3 px-4">Nội dung câu hỏi</th>
                  <th className="py-3 px-4">Loại câu</th>
                  <th className="py-3 px-4">Độ khó</th>
                  <th className="py-3 px-4">Tác giả</th>
                  <th className="py-3 px-4">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredQuestions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500 italic">
                      Không tìm thấy câu hỏi phù hợp.
                    </td>
                  </tr>
                ) : (
                  filteredQuestions.slice(0, soCauHien).map((q) => (
                    <tr key={q.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 whitespace-nowrap">{tenNgan(q.topicId)}</td>
                      <td className="py-3 px-4 max-w-sm">
                        <p className="font-semibold text-slate-900 line-clamp-2">{formatBioFormula(q.question)}</p>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs">
                        {q.type === 'mcq' ? 'Trắc nghiệm' : q.type === 'true_false' ? 'Đúng/Sai' : q.type}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                            q.difficulty === 'easy'
                              ? 'bg-emerald-100 text-emerald-800'
                              : q.difficulty === 'hard'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {q.difficulty === 'easy' ? 'Dễ' : q.difficulty === 'hard' ? 'Khó' : 'Vừa'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{q.createdByName || 'Tổ chuyên môn'}</td>
                      <td className="py-3 px-4">
                        {q.status === 'published' ? (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                            Đã duyệt
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
                            Bản nháp
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setEditingQuestionData(q)}
                            className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 transition-colors cursor-pointer"
                            title="Chỉnh sửa câu hỏi"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          {q.status === 'draft' && (
                            <button
                              onClick={() => handleApproveQuestion(q)}
                              className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors cursor-pointer"
                              title="Phê duyệt xuất bản"
                            >
                              Duyệt
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteQuestion(q.id)}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
                            title="Xóa câu hỏi"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {filteredQuestions.length > soCauHien && <button onClick={() => setSoCauHien(n => n + 50)} className="nut nut-phu w-full">Xem thêm 50 câu (còn {filteredQuestions.length - soCauHien})</button>}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 7: GOOGLE SHEETS CẤU HÌNH & TRUNG TÂM ĐỒNG BỘ 14 SHEET */}
      {/* ========================================================================= */}
      {activeTab === 'google_sheets' && (
        <GoogleSheetsTab />
      )}

      {/* ========================================================================= */}
      {/* TAB 8: QUẢN TRỊ DANH MỤC CHỦ ĐỀ SINH HỌC 10 */}
      {/* ========================================================================= */}
      {activeTab === 'topics' && (
        <div className="rounded-xl border border-slate-200/90 bg-white p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-indigo-600" />
                <span>Danh mục bài học</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Thay đổi ở mục này chỉ lưu trên trình duyệt đang dùng, học sinh vẫn thấy tên bài gốc.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  if (window.confirm('Đưa danh mục về bản gốc? Các tên bài đã sửa trên máy này sẽ mất.')) {
                    resetToDefault();
                    triggerToast('Đã đưa danh mục về bản gốc.');
                  }
                }}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Khôi phục bản gốc</span>
              </button>

              <button
                onClick={() => setIsAddTopicModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Thêm chủ đề mới</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <input type="search" value={topicSearch} onChange={(e) => setTopicSearch(e.target.value)} aria-label="Tìm chủ đề" placeholder="Tìm theo tên bài" className="o-nhap w-full sm:max-w-sm" />
            <div className="nhom" role="group" aria-label="Chọn khối">
              {(['all', 10, 11, 12] as const).map((k) => (
                <button key={k} aria-pressed={topicModuleFilter === k} onClick={() => setTopicModuleFilter(k)}>{k === 'all' ? `Tất cả ${topics.length}` : `Sinh ${k}`}</button>
              ))}
            </div>
          </div>

          {/* Topics Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold tracking-wider text-xs">
                <tr>
                  <th className="py-3 px-4">Bài</th>
                  <th className="py-3 px-4">Tên bài</th>
                  <th className="py-3 px-4">Tên tiếng Anh</th>
                  <th className="py-3 px-4">Chương</th>
                  <th className="py-3 px-4">XP</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTopics.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500">
                      Không tìm thấy chủ đề nào phù hợp.
                    </td>
                  </tr>
                ) : (
                  filteredTopics.map((top) => (
                    <tr key={top.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 whitespace-nowrap text-slate-600">{tenNgan(top.id)}</td>
                      <td className="py-3 px-4 min-w-64 text-[15px] font-semibold text-slate-900">{top.titleVi.replace(/^Bài\s+\d+\.\s*/, '')}</td>
                      <td className="py-3 px-4 min-w-48 text-slate-600">{top.titleEn}</td>
                      <td className="py-3 px-4 min-w-48 text-slate-600">{getChapter(top.module).titleVi}</td>
                      <td className="py-3 px-4 tabular-nums text-slate-600">{top.xpReward}</td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setEditingTopicData(top)}
                            className="p-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 transition-colors cursor-pointer"
                            title="Chỉnh sửa & đổi tên chủ đề"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Xác nhận xóa chủ đề "${top.titleVi}" (${top.id}) khỏi hệ thống?`)) {
                                deleteTopic(top.id);
                                triggerToast(`Đã xóa chủ đề ${top.titleVi}!`);
                              }
                            }}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
                            title="Xóa chủ đề khỏi hệ thống"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODALS */}
      {/* ========================================================================= */}

      {/* 1. Modal Thêm giáo viên */}
      {isAddTeacherOpen && (
        <div className="fixed inset-0 z-50 flex overflow-y-auto *:m-auto p-4 bg-teal-950/60">
          <div className="max-w-md w-full bg-white rounded-xl p-6 space-y-4 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <School className="h-5 w-5 text-purple-600" />
                <span>Cấp tài khoản giáo viên mới</span>
              </h3>
              <button onClick={() => setIsAddTeacherOpen(false)} className="text-slate-500 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTeacher} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Họ và tên giáo viên *</label>
                <input
                  type="text"
                  value={newTeacherName}
                  onChange={(e) => setNewTeacherName(e.target.value)}
                  placeholder="Ví dụ: Trần Quang Huy"
                  required
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-slate-800 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Tên đăng nhập (username) *</label>
                <input
                  type="text"
                  value={newTeacherUsername}
                  onChange={(e) => setNewTeacherUsername(e.target.value)}
                  placeholder="Ví dụ: thayhuy.sinh"
                  required
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 font-mono text-slate-800 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Mật khẩu ban đầu *</label>
                <input
                  type="text"
                  value={newTeacherPassword}
                  onChange={(e) => setNewTeacherPassword(e.target.value)}
                  placeholder="Mật khẩu mới (ít nhất 6 ký tự)"
                  required
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 font-mono text-slate-800 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Trường công tác</label>
                <input
                  type="text"
                  value={newTeacherSchool}
                  onChange={(e) => setNewTeacherSchool(e.target.value)}
                  placeholder="Ví dụ: THPT Bình Sơn"
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-slate-800 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddTeacherOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                >
                  Tạo giáo viên và cấp mã GV
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Modal Đổi Mật Khẩu giáo viên */}
      {editingTeacher && (
        <div className="fixed inset-0 z-50 flex overflow-y-auto *:m-auto p-4 bg-teal-950/60">
          <div className="max-w-sm w-full bg-white rounded-xl p-6 space-y-4 border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Key className="h-5 w-5 text-purple-600" />
              <span>Đổi mật khẩu giáo viên</span>
            </h3>
            <p className="text-xs text-slate-600">
              Giáo viên: <strong>{editingTeacher.fullName}</strong> (@{editingTeacher.username})
            </p>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">Mật khẩu mới (tối thiểu 4 ký tự):</label>
              <input
                type="text"
                value={newTeacherPassInput}
                onChange={(e) => setNewTeacherPassInput(e.target.value)}
                placeholder="Nhập mật khẩu mới..."
                className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-mono text-slate-800 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingTeacher(null)}
                className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (await resetTeacherPassword(editingTeacher.uid, newTeacherPassInput)) {
                    triggerToast(`Đã cập nhật mật khẩu mới cho ${editingTeacher.fullName}!`);
                    setEditingTeacher(null);
                  } else {
                    alert('Mật khẩu cần ít nhất 6 ký tự!');
                  }
                }}
                className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer"
              >
                Lưu mật khẩu mới
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Modal Tạo lớp học Mới */}
      {isAddClassOpen && (
        <div className="fixed inset-0 z-50 flex overflow-y-auto *:m-auto p-4 bg-teal-950/60">
          <div className="max-w-md w-full bg-white rounded-xl p-6 space-y-4 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Layers className="h-5 w-5 text-sky-600" />
                <span>Tạo lớp mới</span>
              </h3>
              <button onClick={() => setIsAddClassOpen(false)} className="text-slate-500 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateClass} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Tên lớp học *</label>
                <input
                  type="text"
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  placeholder="Ví dụ: Lớp 10A3"
                  required
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-slate-800 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Mã tham gia (Code) (tự sinh nếu để trống)</label>
                <input
                  type="text"
                  value={newClassCode}
                  onChange={(e) => setNewClassCode(e.target.value)}
                  placeholder="Ví dụ: BIO10A3"
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 font-mono text-slate-800 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Giáo viên phụ trách</label>
                <select
                  value={newClassTeacherUid}
                  onChange={(e) => setNewClassTeacherUid(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-slate-800 focus:bg-white focus:outline-none"
                >
                  <option value="">-- Chọn giáo viên --</option>
                  {teachersList.map((t) => (
                    <option key={t.uid} value={t.uid}>
                      {t.fullName} ({t.teacherCode || 'GV'}) - @{t.username}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddClassOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold cursor-pointer"
                >
                  Tạo lớp &amp; đồng bộ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. Modal Đổi Mật Khẩu học sinh */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 flex overflow-y-auto *:m-auto p-4 bg-teal-950/60">
          <div className="max-w-sm w-full bg-white rounded-xl p-6 space-y-4 border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Key className="h-5 w-5 text-emerald-600" />
              <span>Đổi mật khẩu học sinh</span>
            </h3>
            <p className="text-xs text-slate-600">
              Học sinh: <strong>{editingStudent.fullName}</strong> (Mã HS: {editingStudent.studentCode})
            </p>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">Mật khẩu mới (tối thiểu 4 ký tự):</label>
              <input
                type="text"
                value={newStudentPassInput}
                onChange={(e) => setNewStudentPassInput(e.target.value)}
                placeholder="Nhập mật khẩu mới..."
                className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-mono text-slate-800 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (await updateStudentPassword(editingStudent.uid, newStudentPassInput)) {
                    triggerToast(`Đã đổi mật khẩu cho học sinh ${editingStudent.fullName}!`);
                    setEditingStudent(null);
                  } else {
                    alert('Mật khẩu cần ít nhất 6 ký tự!');
                  }
                }}
                className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
              >
                Lưu mật khẩu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Modal Xem & Sao Chép Mã Google Apps Script */}
      {isGasCodeModalOpen && (
        <div className="fixed inset-0 z-50 flex overflow-y-auto *:m-auto p-4 bg-teal-950/60">
          <div className="max-w-3xl w-full bg-white rounded-xl p-6 sm:p-8 space-y-4 border border-slate-200 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FileText className="h-5 w-5 text-teal-600" />
                <span>Mã nguồn Google Apps Script (tự động 6 Sheet)</span>
              </h3>
              <button onClick={() => setIsGasCodeModalOpen(false)} className="text-slate-500 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Mã kịch bản Google Apps Script hoàn chỉnh để dán vào <strong>Tiện ích mở rộng &gt; Apps Script</strong> trong file Google Sheets. Hỗ trợ đầy đủ 6 Sheet: <code>GiaoVien</code>, <code>LopHoc</code>, <code>HocSinh</code>, <code>KetQuaHocTap</code>, <code>KienThucChuan_GV</code>, <code>NganHangCauHoi</code>.
            </p>

            <div className="relative flex-1 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4">
              <pre className="h-full overflow-y-auto font-mono text-xs text-teal-700 leading-relaxed">
                {RECOMMENDED_GAS_CODE}
              </pre>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(RECOMMENDED_GAS_CODE);
                  triggerToast('Đã sao chép toàn bộ mã Google Apps Script vào bộ nhớ tạm!');
                }}
                className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="h-4 w-4" />
                <span>Sao chép toàn bộ mã</span>
              </button>
              <button
                type="button"
                onClick={() => setIsGasCodeModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. Modal Chỉnh Sửa Thông Tin giáo viên */}
      <EditTeacherModal
        isOpen={!!editingTeacherData}
        teacher={editingTeacherData}
        onClose={() => setEditingTeacherData(null)}
        onSave={handleSaveTeacherEdit}
      />

      {/* 7. Modal Chỉnh Sửa lớp học */}
      <EditClassModal
        isOpen={!!editingClassData}
        classItem={editingClassData}
        teachersList={teachersList}
        onClose={() => setEditingClassData(null)}
        onSave={handleSaveClassEdit}
      />

      {/* 8. Modal Chỉnh Sửa học sinh */}
      <EditStudentModal
        isOpen={!!editingStudentData}
        student={editingStudentData}
        classesList={classes}
        onClose={() => setEditingStudentData(null)}
        onSave={handleSaveStudentEdit}
      />

      {/* 9. Modal Chỉnh Sửa Toàn Diện Kiến Thức SGK */}
      <EditKnowledgeModal
        isOpen={isEditKnowledgeModalOpen}
        topicTitleVi={topics.find(t => t.id === currentKnowledge?.topicId)?.titleVi || currentKnowledge?.topicId}
        knowledge={currentKnowledge}
        onClose={() => setIsEditKnowledgeModalOpen(false)}
        onSave={handleSaveKnowledgeEdit}
      />

      {/* 10. Modal Chỉnh Sửa Câu Hỏi Ngân Hàng */}
      <EditQuestionModal
        isOpen={!!editingQuestionData}
        question={editingQuestionData}
        topics={topics}
        onClose={() => setEditingQuestionData(null)}
        onSave={handleSaveQuestionEdit}
      />

      {/* 11. Modal Chỉnh Sửa & Đổi Tên Chủ Đề */}
      <EditTopicModal
        isOpen={!!editingTopicData}
        topic={editingTopicData}
        onClose={() => setEditingTopicData(null)}
        onSave={(id, updates) => {
          updateTopic(id, updates);
          triggerToast('Đã đổi tên và cập nhật cấu hình chủ đề thành công!');
        }}
      />

      {/* 12. Modal Thêm Chủ Đề Mới */}
      <AddTopicModal
        isOpen={isAddTopicModalOpen}
        existingTopics={topics}
        onClose={() => setIsAddTopicModalOpen(false)}
        onAdd={(newTopic) => {
          addTopic(newTopic);
          triggerToast(`Đã thêm chủ đề "${newTopic.titleVi}" vào hệ thống!`);
        }}
      />
    </div>
  );
};
