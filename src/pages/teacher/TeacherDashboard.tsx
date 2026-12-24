import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigation } from '../../hooks/useNavigation';
import { GENETICS_TOPICS, useGeneticsTopics } from '../../data/topicsData';
import { DEMO_QUESTIONS } from '../../data/mockSeedData';
import { QuestionItem, QuestionStatus, QuestionType, QuestionDifficulty } from '../../types/question';
import { ClassRoom, StudentAccount } from '../../types/auth';
import { StudentBatchImportModal } from '../../components/teacher/StudentBatchImportModal';
import { exportAccountsToCsv, exportStudentsToExcel, generateStudentPassword } from '../../utils/accountGenerator';
import { formatBioFormula } from '../../utils/formulaFormatter';
import {
  subscribeToQuestionBank,
  saveQuestionToCloud,
  deleteQuestionFromCloud,
  getCachedQuestions,
} from '../../cloud/questionBankService';
import {
  GOOGLE_SHEET_WEBAPP_URL,
  DEFAULT_GOOGLE_SHEET_WEBAPP_URL,
  RECOMMENDED_GAS_CODE,
  getSyncHistory,
  subscribeToSyncLogs,
  syncTeacherToGoogleSheet,
  syncClassToGoogleSheet,
  syncStudentsToGoogleSheet,
  syncQuestionToGoogleSheet,
  syncAllDataToGoogleSheet,
  getGoogleSheetWebhookUrl,
  setGoogleSheetWebhookUrl,
  SyncLogItem,
} from '../../services/googleSheetService';
import {
  School,
  Users,
  BookOpen,
  Sparkles,
  Swords,
  Plus,
  KeyRound,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  Trash2,
  Check,
  Bot,
  AlertCircle,
  Eye,
  EyeOff,
  UserPlus,
  Search,
  Download,
  Printer,
  Copy,
  Lock,
  RotateCcw,
  Sparkle,
  Pencil,
  Filter,
  X,
  Cloud,
  FileCheck2,
} from 'lucide-react';
import { AssignmentManagementTab } from './components/AssignmentManagementTab';
import { GoogleSheetsTab } from './components/GoogleSheetsTab';

export const TeacherDashboard: React.FC = () => {
  const {
    user,
    classes,
    addClass,
    getStudentsByClass,
    updateStudentPassword,
    deleteStudent,
  } = useAuth();
  const { navigate, selectedTab } = useNavigation();
  const { topics: geneticsTopics } = useGeneticsTopics();

  // Active teacher tabs: overview, classes, students, assignments, questions, google_sheets
  const [activeTab, setActiveTab] = useState<'overview' | 'classes' | 'students' | 'assignments' | 'questions' | 'google_sheets'>('overview');

  useEffect(() => {
    if (selectedTab && ['overview', 'classes', 'students', 'assignments', 'questions', 'google_sheets'].includes(selectedTab)) {
      setActiveTab(selectedTab as any);
    }
  }, [selectedTab]);

  // Question bank state (synchronized with Firestore Cloud Database & local storage)
  const [questions, setQuestions] = useState<QuestionItem[]>(() => getCachedQuestions());

  useEffect(() => {
    const unsubscribe = subscribeToQuestionBank((cloudQuestions) => {
      if (cloudQuestions && cloudQuestions.length > 0) {
        setQuestions(cloudQuestions);
      }
    });
    return () => unsubscribe();
  }, []);

  // Filter state for Question Bank
  const [qSearchQuery, setQSearchQuery] = useState('');
  const [qTopicFilter, setQTopicFilter] = useState('all');
  const [qTypeFilter, setQTypeFilter] = useState('all');
  const [qStatusFilter, setQStatusFilter] = useState('all');
  const [qDifficultyFilter, setQDifficultyFilter] = useState('all');

  // Add / Edit Question Modal State
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [formTopicId, setFormTopicId] = useState('nucleic_acid_gene');
  const [formQuestionType, setFormQuestionType] = useState<QuestionType>('mcq');
  const [formPrompt, setFormPrompt] = useState('');
  const [formOptions, setFormOptions] = useState<string[]>(['', '', '', '']);
  const [formCorrectIndex, setFormCorrectIndex] = useState(0);
  const [formTrueFalseAnswer, setFormTrueFalseAnswer] = useState(true);
  const [formExplanation, setFormExplanation] = useState('');
  const [formDifficulty, setFormDifficulty] = useState<QuestionDifficulty>('medium');
  const [formStatus, setFormStatus] = useState<QuestionStatus>('published');
  const [isSavingQuestion, setIsSavingQuestion] = useState(false);

  // New Class Form Modal
  const [isAddClassOpen, setIsAddClassOpen] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [newClassSubject, setNewClassSubject] = useState('Sinh học 10 (KNTT)');
  const [newClassYear, setNewClassYear] = useState('2026–2027');
  const [newClassCode, setNewClassCode] = useState('');

  // Strictly filter classes to ONLY those belonging to the logged-in teacher
  const myClasses = classes.filter(c =>
    c.teacherId === user?.uid ||
    (user?.teacherCode && c.teacherCode === user.teacherCode) ||
    (user?.classIds && user.classIds.includes(c.id))
  );

  // Batch Student Import Modal
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importClassId, setImportClassId] = useState<string>('');

  // Selected Class for Roster view
  const [selectedClassForRoster, setSelectedClassForRoster] = useState<string>(() => myClasses[0]?.id || '');

  useEffect(() => {
    if (!selectedClassForRoster && myClasses.length > 0) {
      setSelectedClassForRoster(myClasses[0].id);
    }
  }, [myClasses, selectedClassForRoster]);

  // Google Sheet Sync State
  const [syncLogs, setSyncLogs] = useState<SyncLogItem[]>(() => getSyncHistory());
  const [isGasCodeModalOpen, setIsGasCodeModalOpen] = useState(false);
  const [isSyncingAll, setIsSyncingAll] = useState(false);
  const [syncAllProgress, setSyncAllProgress] = useState(0);
  const [syncAllMsg, setSyncAllMsg] = useState('');
  const [customWebhookInput, setCustomWebhookInput] = useState(() => getGoogleSheetWebhookUrl());

  useEffect(() => {
    const unsub = subscribeToSyncLogs(() => {
      setSyncLogs(getSyncHistory());
    });
    return () => unsub();
  }, []);

  const handleRunFullSync = async () => {
    setIsSyncingAll(true);
    setSyncAllProgress(5);
    setSyncAllMsg('Đang thu thập và kiểm tra dữ liệu 11 Sheet...');
    try {
      const res = await syncAllDataToGoogleSheet({
        onProgress: (msg, pct) => {
          setSyncAllMsg(msg);
          setSyncAllProgress(pct);
        },
      });
      if (res.success) {
        triggerToast('' + res.message);
      } else {
        alert(res.message);
      }
    } catch (err: any) {
      alert('Lỗi đồng bộ: ' + (err.message || err));
    } finally {
      setIsSyncingAll(false);
    }
  };

  // Student Search Query in Roster
  const [studentSearchQuery, setStudentSearchQuery] = useState('');

  // Visibility map for student passwords
  const [showPasswordMap, setShowPasswordMap] = useState<Record<string, boolean>>({});

  // Single Student Password Reset Modal
  const [editingStudent, setEditingStudent] = useState<StudentAccount | null>(null);
  const [newPasswordInput, setNewPasswordInput] = useState('');

  // Toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);


  // Question review modal state
  const [previewQuestion, setPreviewQuestion] = useState<QuestionItem | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleCreateClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim()) return;

    const generatedCode = newClassCode.trim() || `BIO${newClassName.replace(/\s+/g, '').toUpperCase()}`;
    const created = addClass({
      name: newClassName.trim(),
      code: generatedCode.toUpperCase(),
      subject: newClassSubject.trim(),
      schoolYear: newClassYear.trim(),
      teacherId: user?.uid || 'teacher_1',
      teacherCode: user?.teacherCode || '',
      teacherName: user?.fullName || 'Giáo viên',
      description: `Lớp học ${newClassName.trim()} - Năm học ${newClassYear.trim()}`,
    });

    setNewClassName('');
    setNewClassCode('');
    setIsAddClassOpen(false);
    setSelectedClassForRoster(created.id);
    triggerToast(`Đã tạo thành công lớp ${created.name} (${created.code})!`);
  };

  const handleOpenImportModal = (classId?: string) => {
    setImportClassId(classId || selectedClassForRoster || myClasses[0]?.id || '');
    setIsImportModalOpen(true);
  };

  // Current class roster
  const currentClassObj = myClasses.find(c => c.id === selectedClassForRoster) || myClasses[0] || null;
  const currentRoster = currentClassObj ? getStudentsByClass(currentClassObj.id) : [];

  const filteredRoster = currentRoster.filter(st => {
    if (!studentSearchQuery.trim()) return true;
    const q = studentSearchQuery.toLowerCase();
    return st.fullName.toLowerCase().includes(q) || st.username.toLowerCase().includes(q);
  });

  const togglePasswordVisibility = (uid: string) => {
    setShowPasswordMap(prev => ({ ...prev, [uid]: !prev[uid] }));
  };

  const handleCopyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    triggerToast(`Đã sao chép ${label}: ${text}`);
  };

  const handleOpenResetPassword = (student: StudentAccount) => {
    setEditingStudent(student);
    setNewPasswordInput(generateStudentPassword('secure_random'));
  };

  const handleSaveResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent || !newPasswordInput.trim()) return;
    const ok = await updateStudentPassword(editingStudent.uid, newPasswordInput.trim());
    if (ok) {
      triggerToast(`Đã cập nhật mật khẩu mới cho ${editingStudent.fullName}!`);
      setEditingStudent(null);
      setNewPasswordInput('');
    }
  };

  const handleDeleteStudentAction = (student: StudentAccount) => {
    if (confirm(`Bạn có chắc chắn muốn xóa học sinh "${student.fullName}" khỏi lớp ${student.className}?`)) {
      deleteStudent(student.uid, student.classId);
      triggerToast(`Đã xóa học sinh ${student.fullName} khỏi danh sách.`);
    }
  };

  const handleExportRosterExcel = (classId?: string) => {
    let list: StudentAccount[] = [];
    let fileName = 'Danh_sach_hoc_sinh';

    if (classId && classId !== 'all') {
      const targetC = classes.find(c => c.id === classId);
      if (!targetC) return;
      list = getStudentsByClass(classId);
      fileName = `Danh_sach_hoc_sinh_lop_${targetC.name.replace(/\s+/g, '_')}`;
    } else {
      list = myClasses.flatMap(c => getStudentsByClass(c.id));
      fileName = `Danh_sach_tat_ca_hoc_sinh_${(user?.fullName || 'giao_vien').replace(/\s+/g, '_')}`;
    }

    if (list.length === 0) {
      alert('Chưa có học sinh nào trong danh sách để xuất file Excel.');
      return;
    }

    const formatted = list.map((a, i) => {
      const cls = classes.find(c => c.id === a.classId);
      return {
        stt: i + 1,
        studentCode: a.studentCode || `HS-${String(i + 1).padStart(4, '0')}`,
        fullName: a.fullName,
        username: a.username,
        
        className: a.className || cls?.name || 'Chưa xếp lớp',
        classCode: cls?.code || a.classCode || '',
        teacherName: cls?.teacherName || user?.fullName || 'Giáo viên',
        email: a.email,
        xp: a.xp,
        level: a.level,
      };
    });

    exportStudentsToExcel(formatted, `${fileName}.xlsx`);
    triggerToast(`Đã tải xuống file Excel danh sách ${list.length} học sinh (.xlsx)!`);
  };

  const handleExportRosterCsv = (classId: string) => {
    const targetC = classes.find(c => c.id === classId);
    if (!targetC) return;
    const list = getStudentsByClass(classId);
    if (list.length === 0) {
      alert(`Lớp ${targetC.name} hiện chưa có học sinh nào.`);
      return;
    }
    const formatted = list.map((a, i) => ({
      stt: i + 1,
      fullName: a.fullName,
      username: a.username,
      
      className: targetC.name,
      classCode: targetC.code,
      email: a.email,
    }));
    exportAccountsToCsv(formatted, `Danh_sach_tai_khoan_lop_${targetC.name.replace(/\s+/g, '_')}.csv`);
  };

  const handlePrintCards = (classId: string) => {
    const targetC = classes.find(c => c.id === classId);
    if (!targetC) return;
    const list = getStudentsByClass(classId);
    if (list.length === 0) {
      alert(`Lớp ${targetC.name} hiện chưa có học sinh nào để in.`);
      return;
    }

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Vui lòng cho phép popup để mở phiếu in.');
      return;
    }

    const cardsHtml = list
      .map(
        (acc, i) => `
        <div class="card">
          <div class="card-header">
            <span class="badge">BIOGEN</span>
            <span class="class-tag">${targetC.name}</span>
          </div>
          <div class="student-name">${i + 1}. ${acc.fullName}</div>
          <div class="credential-box">
            <div class="cred-row">
              <span class="cred-label">Tên đăng nhập:</span>
              <span class="cred-val">${acc.username}</span>
            </div>
            <div class="cred-row">
              <span class="cred-label">Mật khẩu:</span>
              <span class="cred-val">Đặt qua link giáo viên phát</span>
            </div>
            <div class="cred-row">
              <span class="cred-label">Mã lớp:</span>
              <span class="cred-val">${targetC.code}</span>
            </div>
          </div>
          <div class="card-footer">
            <span>Website học tập: BIOGEN 10 learning Hub</span>
          </div>
        </div>
      `
      )
      .join('');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Thẻ tài khoản học sinh - ${targetC.name}</title>
        <meta charset="utf-8">
        <style>
          @page { size: A4; margin: 12mm; }
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #fff; color: #111; margin: 0; padding: 10px; }
          .title { text-align: center; margin-bottom: 20px; }
          .title h2 { margin: 0 0 5px 0; font-size: 18px; color: #1e293b; }
          .title p { margin: 0; font-size: 12px; color: #64748b; }
          .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
          .card { border: 1.5px dashed #94a3b8; border-radius: 10px; padding: 12px 14px; page-break-inside: avoid; background: #f8fafc; }
          .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
          .badge { font-weight: 800; font-size: 11px; color: #0284c7; }
          .class-tag { background: #e0f2fe; color: #0369a1; padding: 2px 8px; border-radius: 6px; font-size: 11px; font-weight: bold; }
          .student-name { font-size: 14px; font-weight: 800; color: #0f172a; margin-bottom: 8px; }
          .credential-box { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 8px; font-size: 12px; }
          .cred-row { display: flex; justify-content: space-between; margin-bottom: 4px; }
          .cred-row:last-child { margin-bottom: 0; }
          .cred-label { color: #64748b; font-weight: 500; }
          .cred-val { font-family: monospace; font-weight: 700; color: #0f172a; font-size: 12px; }
          .card-footer { margin-top: 8px; font-size: 10px; color: #94a3b8; text-align: right; }
          @media print {
            .no-print { display: none; }
            body { padding: 0; }
          }
        </style>
      </head>
      <body>
        <div class="no-print" style="margin-bottom: 15px; text-align: right;">
          <button onclick="window.print()" style="padding: 8px 16px; background: #0284c7; color: #fff; border: none; border-radius: 8px; font-weight: bold; cursor: pointer;">
            In trang này
          </button>
        </div>
        <div class="title">
          <h2>Thẻ tài khoản BIOGEN lớp ${targetC.name}</h2>
          <p>Mã tham gia lớp: <strong>${targetC.code}</strong></p>
        </div>
        <div class="grid">${cardsHtml}</div>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleCopyZaloRoster = (classId: string) => {
    const targetC = classes.find(c => c.id === classId);
    if (!targetC) return;
    const list = getStudentsByClass(classId);
    if (list.length === 0) {
      alert(`Lớp ${targetC.name} chưa có học sinh nào.`);
      return;
    }
    let text = `Tài khoản BIOGEN lớp ${targetC.name}\n`;
    text += `Mã vào lớp: ${targetC.code}\n`;
    text += `----------------------------------------\n`;
    list.forEach((acc, i) => {
      text += `${i + 1}. ${acc.fullName}\n   - Tên đăng nhập: ${acc.username}\n   - Mật khẩu: đặt qua link giáo viên phát\n`;
    });
    navigator.clipboard.writeText(text);
    triggerToast(`Đã sao chép danh sách lớp ${targetC.name} để gửi Zalo!`);
  };


  const handleOpenAddQuestion = () => {
    setEditingQuestionId(null);
    setFormTopicId(qTopicFilter !== 'all' ? qTopicFilter : 'dna');
    setFormQuestionType('mcq');
    setFormPrompt('');
    setFormOptions(['', '', '', '']);
    setFormCorrectIndex(0);
    setFormTrueFalseAnswer(true);
    setFormExplanation('');
    setFormDifficulty('medium');
    setFormStatus('published');
    setIsQuestionModalOpen(true);
  };

  const handleOpenEditQuestion = (q: QuestionItem) => {
    setEditingQuestionId(q.id);
    setFormTopicId(q.topicId);
    setFormQuestionType(q.type);
    setFormPrompt(q.question);
    if (q.type === 'mcq') {
      const opts = q.options.map(o => o.text.replace(/^[A-D]\.\s*/i, ''));
      while (opts.length < 4) opts.push('');
      setFormOptions(opts.slice(0, 4));

      let cIdx = 0;
      if (typeof q.correctAnswer === 'string' && q.correctAnswer.startsWith('opt_')) {
        cIdx = parseInt(q.correctAnswer.replace('opt_', ''), 10) || 0;
      }
      setFormCorrectIndex(cIdx);
    } else {
      let isTrue = true;
      if (q.correctAnswer === 'opt_false' || q.correctAnswer === 'false') isTrue = false;
      setFormTrueFalseAnswer(isTrue);
      setFormOptions(['', '', '', '']);
    }
    setFormExplanation(q.explanation);
    setFormDifficulty(q.difficulty);
    setFormStatus(q.status);
    setIsQuestionModalOpen(true);
  };

  const handleSaveQuestionForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formPrompt.trim()) {
      alert('Vui lòng nhập nội dung câu hỏi!');
      return;
    }

    setIsSavingQuestion(true);

    let savedQuestion: QuestionItem;
    if (formQuestionType === 'mcq') {
      const letters = ['A. ', 'B. ', 'C. ', 'D. '];
      const validOptions = formOptions.map((opt, idx) => ({
        id: `opt_${idx}`,
        text: `${letters[idx]}${opt.trim() || `Phương án ${letters[idx].trim()}`}`,
        isCorrect: idx === formCorrectIndex,
      }));

      savedQuestion = {
        id: editingQuestionId || `custom_q_${Date.now()}`,
        topicId: formTopicId,
        question: formPrompt.trim(),
        type: 'mcq',
        options: validOptions,
        correctAnswer: `opt_${formCorrectIndex}`,
        explanation: formExplanation.trim() || 'Xem lại bài học trong SGK.',
        difficulty: formDifficulty,
        language: 'vi',
        createdBy: user?.uid || 'teacher_1',
        createdByName: user?.fullName || 'Giáo viên',
        status: formStatus,
        createdAt: editingQuestionId ? (questions.find(q => q.id === editingQuestionId)?.createdAt || new Date().toISOString()) : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    } else {
      savedQuestion = {
        id: editingQuestionId || `custom_q_${Date.now()}`,
        topicId: formTopicId,
        question: formPrompt.trim(),
        type: 'true_false',
        options: [
          { id: 'opt_true', text: 'Đúng', isCorrect: formTrueFalseAnswer === true },
          { id: 'opt_false', text: 'Sai', isCorrect: formTrueFalseAnswer === false },
        ],
        correctAnswer: formTrueFalseAnswer ? 'opt_true' : 'opt_false',
        explanation: formExplanation.trim() || 'Phân tích nhận định tính đúng/sai.',
        difficulty: formDifficulty,
        language: 'vi',
        createdBy: user?.uid || 'teacher_1',
        createdByName: user?.fullName || 'Giáo viên',
        status: formStatus,
        createdAt: editingQuestionId ? (questions.find(q => q.id === editingQuestionId)?.createdAt || new Date().toISOString()) : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }

    try {
      await saveQuestionToCloud(savedQuestion);

      // Tự động đồng bộ câu hỏi lên Google Sheet (Sheet: NganHangCauHoi)
      syncQuestionToGoogleSheet({
        teacherCode: user?.teacherCode || 'GV-ONLINE',
        teacherName: user?.fullName || 'Giáo viên',
        questionId: savedQuestion.id,
        topicId: savedQuestion.topicId,
        type: savedQuestion.type,
        question: savedQuestion.question,
        correctAnswer: String(savedQuestion.correctAnswer),
        difficulty: savedQuestion.difficulty,
        status: savedQuestion.status,
        updatedAt: savedQuestion.updatedAt,
      }).catch((err: unknown) => console.warn('Could not auto-sync question to Google Sheet:', err));

      setQuestions(prev => {
        const idx = prev.findIndex(q => q.id === savedQuestion.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = savedQuestion;
          return next;
        }
        return [savedQuestion, ...prev];
      });
      setIsQuestionModalOpen(false);
      triggerToast(editingQuestionId ? 'Đã lưu câu hỏi.' : 'Đã thêm câu hỏi mới vào ngân hàng và đồng bộ Cloud!');
    } catch (err) {
      console.warn('Could not save to cloud:', err);
      triggerToast('Máy chủ chưa nhận được, câu hỏi tạm lưu trên máy này.');
    } finally {
      setIsSavingQuestion(false);
    }
  };

  const handleApproveAndPublish = async (qId: string) => {
    const target = questions.find(q => q.id === qId);
    if (!target) return;
    const updated: QuestionItem = {
      ...target,
      status: 'published',
      updatedAt: new Date().toISOString()
    };
    setQuestions(prev =>
      prev.map(q => (q.id === qId ? updated : q))
    );
    try {
      await saveQuestionToCloud(updated);
      syncQuestionToGoogleSheet({
        teacherCode: user?.teacherCode || 'GV-ONLINE',
        teacherName: user?.fullName || 'Giáo viên',
        questionId: updated.id,
        topicId: updated.topicId,
        type: updated.type,
        question: updated.question,
        correctAnswer: String(updated.correctAnswer),
        difficulty: updated.difficulty,
        status: 'published',
        updatedAt: updated.updatedAt,
      }).catch((err: unknown) => console.warn('Could not auto-sync published question to Google Sheet:', err));
      triggerToast('Đã xuất bản. Học sinh làm được câu này.');
    } catch (err: unknown) {
      console.warn('Could not publish to cloud:', err);
    }
  };

  const handleDeleteQuestion = async (qId: string) => {
    const targetQ = questions.find(q => q.id === qId);
    if (!targetQ) return;
    if (window.confirm(`Thầy/Cô có chắc chắn muốn xóa câu hỏi này khỏi Ngân hàng không?`)) {
      setQuestions(prev => prev.filter(q => q.id !== qId));
      if (previewQuestion?.id === qId) setPreviewQuestion(null);
      try {
        await deleteQuestionFromCloud(qId);
        triggerToast('Đã xoá câu hỏi.');
      } catch (err) {
        console.warn('Could not delete question from cloud:', err);
      }
    }
  };

  const filteredQuestions: QuestionItem[] = questions.filter(q => {
    if (qTopicFilter !== 'all' && q.topicId !== qTopicFilter) return false;
    if (qTypeFilter !== 'all' && q.type !== qTypeFilter) return false;
    if (qStatusFilter !== 'all' && q.status !== qStatusFilter) return false;
    if (qDifficultyFilter !== 'all' && q.difficulty !== qDifficultyFilter) return false;
    if (qSearchQuery.trim()) {
      const term = qSearchQuery.toLowerCase();
      const matchText = (q.question || '').toLowerCase().includes(term);
      const matchExpl = (q.explanation || '').toLowerCase().includes(term);
      const matchOpt = (q.options || []).some(o => (o.text || '').toLowerCase().includes(term));
      if (!matchText && !matchExpl && !matchOpt) return false;
    }
    return true;
  });

  const [soCauHien, setSoCauHien] = useState(30);
  useEffect(() => { setSoCauHien(30); }, [qTopicFilter, qTypeFilter, qStatusFilter, qDifficultyFilter, qSearchQuery]);

  const totalStudents = myClasses.reduce((sum, c) => sum + c.studentCount, 0);

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <h1 className="text-3xl">Bảng điều khiển giáo viên</h1>
        <p className="mt-3 text-slate-600">Đăng nhập bằng tài khoản giáo viên để quản lí lớp, giao bài và xem kết quả.</p>
        <div className="mt-6 flex flex-wrap gap-3"><button onClick={() => navigate('login')} className="nut nut-chinh">Đăng nhập</button><button onClick={() => navigate('register')} className="nut nut-phu">Đăng kí tài khoản giáo viên</button></div>
      </div>
    );
  }

  if (user.role !== 'teacher') {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-4">
          <div className="mx-auto w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Khu vực dành cho giáo viên</h2>
          <p className="text-xs text-slate-600">
            Đây là tài khoản học sinh ({user.fullName} - Mã HS: {user.studentCode || 'HS-GUEST'}). Khu vực này chỉ dành cho Thầy/Cô bộ môn Sinh học.
          </p>
          <div className="pt-2">
            <button
              onClick={() => navigate('student_dashboard')}
              className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs cursor-pointer"
            >
              Về trang của em
            </button>
          </div>
        </div>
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

      {/* Đầu trang */}
      <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl sm:text-4xl">Lớp của tôi</h1>
          <p className="mt-2 text-lg text-slate-600">
            {user.fullName}{user.schoolName ? `, ${user.schoolName}` : ''}{user.teacherCode ? <>. Mã giáo viên <b className="font-semibold text-slate-900">{user.teacherCode}</b></> : null}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => handleOpenImportModal()} className="nut nut-chinh">Thêm học sinh</button>
          <button onClick={() => setIsAddClassOpen(true)} className="nut nut-phu">Tạo lớp</button>
          <button onClick={handleRunFullSync} disabled={isSyncingAll} className="nut nut-phu">{isSyncingAll ? `Đang đồng bộ ${syncAllProgress}%` : 'Đồng bộ Google Sheets'}</button>
        </div>
      </header>

      {isSyncingAll && (
        <div className="khay p-4" role="status">
          <p className="text-[15px] text-slate-800">{syncAllMsg}</p>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-teal-600 transition-[width] duration-300" style={{ width: `${syncAllProgress}%` }} /></div>
        </div>
      )}

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-4">
        {([
          ['Học sinh', totalStudents, 'students'],
          ['Lớp', myClasses.length, 'classes'],
          ['Câu hỏi', questions.length, 'questions'],
          ['Câu chờ duyệt', questions.filter(q => q.status === 'draft').length, 'questions'],
        ] as [string, number, typeof activeTab][]).map(([ten, so, den]) => (
          <button key={ten} onClick={() => setActiveTab(den)} className="flex flex-col-reverse bg-white p-4 text-left hover:bg-teal-50 sm:p-5">
            <dt className="text-[15px] text-slate-600">{ten}</dt><dd className="text-3xl font-bold tabular-nums text-slate-900">{so}</dd>
          </button>
        ))}
      </dl>

      <nav aria-label="Các mục quản lí" className="-mx-4 overflow-x-auto border-b border-slate-200 px-4 sm:mx-0 sm:px-0" style={{ scrollbarWidth: 'none' }}>
        <div className="flex gap-1">
          {([
            ['overview', 'Tổng quan'], ['students', 'Học sinh'], ['classes', 'Lớp học'], ['assignments', 'Giao bài và chấm'],
            ['questions', 'Ngân hàng câu hỏi'], ['google_sheets', 'Google Sheets'],
          ] as [typeof activeTab, string][]).map(([k, t]) => (
            <button key={k} onClick={() => setActiveTab(k)} aria-current={activeTab === k ? 'page' : undefined}
              className={`-mb-px min-h-12 shrink-0 border-b-[3px] px-3 text-[15px] ${activeTab === k ? 'border-teal-600 font-semibold text-teal-800' : 'border-transparent font-medium text-slate-600 hover:text-slate-950'}`}>{t}</button>
          ))}
        </div>
      </nav>

      {/* Tổng quan */}
      {activeTab === 'overview' && (
        <div className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
          <div className="space-y-10">
            <section>
              <h2 className="text-2xl">Lớp đang phụ trách</h2>
              {myClasses.length === 0 ? (
                <div className="khay mt-4 px-6 py-10">
                  <p className="text-slate-700">Thầy cô chưa có lớp nào. Tạo lớp đầu tiên rồi tải danh sách học sinh lên.</p>
                  <button onClick={() => setIsAddClassOpen(true)} className="nut nut-chinh mt-4">Tạo lớp</button>
                </div>
              ) : (
                <ul className="mt-4 border-t border-slate-200">
                  {myClasses.map(cls => (
                    <li key={cls.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-slate-200 py-4">
                      <div className="min-w-0 flex-1 basis-56">
                        <h3 className="text-lg">{cls.name}</h3>
                        <p className="text-[15px] text-slate-600">{cls.studentCount} học sinh{cls.schoolYear ? `, năm học ${cls.schoolYear}` : ''}</p>
                      </div>
                      <p className="text-[15px] text-slate-600">Mã vào lớp <b className="block text-lg font-bold tracking-wide text-slate-900">{cls.code}</b></p>
                      <button onClick={() => { setSelectedClassForRoster(cls.id); setActiveTab('students'); }} className="nut nut-phu">Xem học sinh</button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {(() => {
              const cho = questions.filter(q => q.status === 'draft');
              if (!cho.length) return null;
              return (
                <section>
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <h2 className="text-2xl">Câu hỏi chờ duyệt</h2>
                    <button onClick={() => setActiveTab('questions')} className="lien-ket text-[15px]">Xem cả {cho.length} câu</button>
                  </div>
                  <ul className="mt-4 border-t border-slate-200">
                    {cho.slice(0, 5).map(q => (
                      <li key={q.id} className="border-b border-slate-200 py-4">
                        <p className="font-medium text-slate-900">{formatBioFormula(q.question)}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-[15px]">
                          <span className="text-slate-600">{q.difficulty === 'easy' ? 'Dễ' : q.difficulty === 'medium' ? 'Vừa' : 'Khó'}{q.isAiGenerated ? ', do AI tạo' : ''}</span>
                          <button onClick={() => setPreviewQuestion(q)} className="lien-ket">Xem đáp án</button>
                          <button onClick={() => handleDeleteQuestion(q.id)} className="font-semibold text-rose-700 hover:underline underline-offset-4">Xoá</button>
                          <button onClick={() => handleApproveAndPublish(q.id)} className="nut nut-phu ml-auto !min-h-10">Duyệt</button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })()}
          </div>

          <aside className="space-y-8 lg:border-l lg:border-slate-200 lg:pl-8">
            {[
              { ten: 'Cấp tài khoản cho cả lớp', chu: 'Dán hoặc tải danh sách tên lên. Hệ thống đặt tên đăng nhập, mật khẩu và xuất ra Excel.', nut: 'Tải danh sách lên', bam: () => handleOpenImportModal() },
              { ten: 'Cho hai học sinh đấu', chu: 'Chiếu trận đấu lên màn hình lớp, hai bạn trả lời trên cùng một máy.', nut: 'Mở đấu trường', bam: () => navigate('live_battle') },
            ].map(x => (
              <section key={x.ten}><h2 className="text-lg">{x.ten}</h2><p className="mt-1 text-slate-600">{x.chu}</p><button onClick={x.bam} className="nut nut-phu mt-3">{x.nut}</button></section>
            ))}
          </aside>
        </div>
      )}

      {/* Tab: Students & Account Management (Core Feature requested by User) */}
      {activeTab === 'students' && (
        <div className="space-y-6">
          {/* Top Control Bar for Selected Class */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl">Học sinh {currentClassObj?.name}</h2>
                <p className="mt-1 text-slate-600">{currentRoster.length} em, mã vào lớp <b className="font-bold text-slate-900">{currentClassObj?.code}</b></p>
              </div>

              {/* Class Switcher & Big Action */}
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedClassForRoster}
                  onChange={e => setSelectedClassForRoster(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 font-bold focus:outline-none focus:border-purple-500"
                >
                  {myClasses.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.code}) - {c.studentCount} HS
                    </option>
                  ))}
                </select>

                <button
                  onClick={() => handleOpenImportModal(selectedClassForRoster)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 flex items-center gap-1.5 transition-all"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>Thêm theo danh sách</span>
                </button>
              </div>
            </div>

            {/* Quick Export Tools */}
            <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 flex-1 max-w-sm">
                <div className="relative w-full">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                    <Search className="h-3.5 w-3.5" />
                  </span>
                  <input
                    type="text"
                    value={studentSearchQuery}
                    onChange={e => setStudentSearchQuery(e.target.value)}
                    placeholder="Tìm theo tên học sinh hoặc tên đăng nhập"
                    className="w-full rounded-xl bg-white border border-slate-200 pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-purple-500 font-medium"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => handleExportRosterExcel(selectedClassForRoster)}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Tải tệp Excel .xlsx chuẩn cho lớp này"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" />
                  <span>Tải Excel lớp này</span>
                </button>

                <button
                  onClick={() => handleExportRosterExcel()}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-emerald-700 border border-slate-300 font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer"
                  title="Tải toàn bộ học sinh các lớp bạn phụ trách ra file Excel"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Tải Excel mọi lớp</span>
                </button>

                <button
                  onClick={() => handlePrintCards(selectedClassForRoster)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="In phiếu tài khoản cắt phát cho học sinh"
                >
                  <Printer className="h-3.5 w-3.5 text-sky-700" />
                  <span>In thẻ tài khoản</span>
                </button>

                <button
                  onClick={() => handleCopyZaloRoster(selectedClassForRoster)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Sao chép văn bản gửi Zalo nhóm lớp"
                >
                  <Copy className="h-3.5 w-3.5 text-purple-700" />
                  <span>Sao chép gửi Zalo</span>
                </button>
              </div>
            </div>
          </div>

          {/* Student Roster Table */}
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-white border-b border-slate-200 text-slate-500 font-bold tracking-wider text-xs">
                    <th className="py-3 px-4 w-12 text-center">STT</th>
                    <th className="py-3 px-4">Mã HS</th>
                    <th className="py-3 px-4">Họ và tên</th>
                    <th className="py-3 px-4">Tên đăng nhập</th>
                    <th className="py-3 px-4">Mật khẩu</th>
                    <th className="py-3 px-4 text-center">XP</th>
                    <th className="py-3 px-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60">
                  {filteredRoster.length > 0 ? (
                    filteredRoster.map((st, idx) => (
                      <tr key={st.uid} className="hover:bg-slate-100 transition-colors">
                        <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-500">
                          {idx + 1}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-amber-700">
                          <span className="bg-amber-50 border border-amber-200 px-2 py-0.5 rounded text-xs">
                            {st.studentCode || `HS-${st.uid.slice(-6)}`}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="h-7 w-7 rounded-lg bg-gradient-to-tr from-sky-600 to-indigo-600 text-white font-bold flex items-center justify-center text-xs">
                              {st.fullName.charAt(0)}
                            </div>
                            <div>
                              <p className="font-bold text-slate-900 text-xs">{st.fullName}</p>
                              {st.email && (
                                <p className="text-xs text-slate-500 truncate max-w-[180px]">{st.email}</p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-cyan-800 font-bold bg-cyan-50 px-2 py-0.5 rounded border border-cyan-200">
                              @{st.username}
                            </span>
                            <button
                              onClick={() => handleCopyText(st.username, 'Tên đăng nhập')}
                              className="p-1 rounded text-slate-500 hover:text-slate-900"
                              title="Sao chép tên đăng nhập"
                            >
                              <Copy className="h-3 w-3" />
                            </button>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-purple-800 bg-slate-100 px-2 py-0.5 rounded border border-purple-200">
                              '••••••••'
                            </span>
                            <button
                              onClick={() => togglePasswordVisibility(st.uid)}
                              className="p-1 rounded text-slate-500 hover:text-slate-900"
                              title={showPasswordMap[st.uid] ? 'Ẩn mật khẩu' : 'Hiển thị mật khẩu'}
                            >
                              {showPasswordMap[st.uid] ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                            </button>
                            <button
                              onClick={() => handleCopyText(st.username, 'Tên đăng nhập')}
                              className="p-1 rounded text-slate-500 hover:text-slate-900"
                              title="Sao chép mật khẩu"
                            >
                              <Copy className="h-3 w-3" />
                            </button>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="font-mono font-bold text-amber-700">
                            {st.xp || 0} XP
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenResetPassword(st)}
                              className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 font-semibold text-xs flex items-center gap-1 transition-colors"
                              title="Đổi mật khẩu cho học sinh"
                            >
                              <Lock className="h-3 w-3 text-purple-700" />
                              <span>Đổi MK</span>
                            </button>
                            <button
                              onClick={() => handleDeleteStudentAction(st)}
                              className="p-1 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-rose-100 transition-colors"
                              title="Xóa học sinh khỏi lớp"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-500">
                        <Users className="h-10 w-10 mx-auto text-slate-600 mb-2" />
                        <p className="font-bold text-slate-900 text-sm">Chưa có học sinh nào trong lớp này</p>
                        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                          Bấm nút <strong>&quot;Tải lên danh sách mới&quot;</strong> để nhập danh sách và hệ thống sẽ tự động tạo tài khoản, cấp Mã HS riêng biệt cho toàn bộ lớp!
                        </p>
                        <button
                          onClick={() => handleOpenImportModal(selectedClassForRoster)}
                          className="mt-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <UserPlus className="h-4 w-4" />
                          <span>Tải danh sách học sinh ngay</span>
                        </button>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Class Management */}
      {activeTab === 'classes' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Quản lý lớp học của tôi</h3>
              <p className="text-xs text-slate-500">
                Thầy/Cô chỉ quản lý và xem các lớp do chính mình phụ trách ({myClasses.length} lớp học)
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleOpenImportModal()}
                className="px-4 py-2.5 rounded-xl font-bold text-xs text-white bg-emerald-600 hover:bg-emerald-500 flex items-center gap-1.5 cursor-pointer"
              >
                <UserPlus className="h-4 w-4" />
                <span>Thêm học sinh theo danh sách</span>
              </button>
              <button
                onClick={() => setIsAddClassOpen(true)}
                className="px-4 py-2.5 rounded-xl font-bold text-xs text-white bg-emerald-600 hover:bg-emerald-700 flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Tạo lớp mới</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {myClasses.length === 0 ? (
              <div className="col-span-full p-8 rounded-2xl bg-white border border-slate-200 text-center space-y-3">
                <School className="h-10 w-10 text-purple-700 mx-auto" />
                <h4 className="text-base font-bold text-slate-900">Thầy cô chưa có lớp nào</h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Tạo lớp để nhận mã vào lớp, rồi đưa mã cho học sinh.
                </p>
                <button
                  onClick={() => setIsAddClassOpen(true)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  Tạo lớp
                </button>
              </div>
            ) : (
              myClasses.map(cls => (
                <div
                  key={cls.id}
                  className="p-6 rounded-2xl bg-white border border-slate-200 space-y-4"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs text-purple-700 font-semibold">{cls.schoolYear}</span>
                        <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                          Mã GV: {cls.teacherCode || user?.teacherCode || 'GV-ONLINE'}
                        </span>
                      </div>
                      <h4 className="text-xl font-bold text-slate-900">{cls.name}</h4>
                      <p className="text-xs text-slate-500">{cls.subject}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-white border border-slate-200 text-center">
                      <span className="text-xs text-slate-500 block tracking-wider font-semibold">Mã lớp</span>
                      <span className="font-mono text-base font-bold text-cyan-700">{cls.code}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600">{cls.description}</p>

                  <div className="p-3 rounded-xl bg-white border border-slate-200/80 flex items-center justify-between text-xs">
                    <span className="text-slate-500">Sĩ số học sinh:</span>
                    <span className="font-mono font-bold text-slate-900">{cls.studentCount} học sinh</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 text-xs">
                    <button
                      onClick={() => {
                        setSelectedClassForRoster(cls.id);
                        setActiveTab('students');
                      }}
                      className="py-2 px-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-center truncate cursor-pointer"
                    >
                      Xem học sinh
                    </button>
                    <button
                      onClick={() => handleOpenImportModal(cls.id)}
                      className="py-2 px-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 font-semibold text-center truncate cursor-pointer"
                    >
                      Thêm học sinh
                    </button>
                    <button
                      onClick={() => handleCopyText(cls.code, 'Mã lớp')}
                      className="py-2 px-2 rounded-lg bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 text-cyan-800 font-semibold text-center truncate cursor-pointer"
                    >
                      Sao chép mã
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab: Assignments & Grading */}
      {activeTab === 'assignments' && (
        <AssignmentManagementTab />
      )}

      {/* Tab: Question Bank */}
      {activeTab === 'questions' && (
        <div className="space-y-6">
          {/* Header & Main Actions */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6 space-y-4">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <h2 className="text-2xl">Ngân hàng câu hỏi</h2>
                <p className="mt-1 text-slate-600">Câu đã xuất bản sẽ vào phần luyện tập của học sinh. Câu bản nháp chờ thầy cô duyệt.</p>
              </div>
              <button onClick={handleOpenAddQuestion} className="nut nut-chinh shrink-0">Thêm câu hỏi</button>
            </div>

            {/* Filter and Search Bar */}
            <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 text-xs">
              {/* Search input */}
              <div className="lg:col-span-4 relative">
                <Search className="h-4 w-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={qSearchQuery}
                  onChange={e => setQSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm nội dung, từ khóa, lời giải..."
                  className="w-full pl-9 pr-8 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder-slate-400 focus:border-purple-500 focus:outline-none"
                />
                {qSearchQuery && (
                  <button
                    onClick={() => setQSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-900"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Topic selector */}
              <div className="lg:col-span-3">
                <select
                  value={qTopicFilter}
                  onChange={e => setQTopicFilter(e.target.value)}
                  className="w-full py-2 px-3 rounded-xl bg-white border border-slate-300 text-slate-900 focus:border-purple-500 focus:outline-none font-medium"
                >
                  <option value="all">Tất cả chuyên đề ({questions.length})</option>
                  {geneticsTopics.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.titleVi} ({questions.filter(q => q.topicId === t.id).length})
                    </option>
                  ))}
                </select>
              </div>

              {/* Type selector */}
              <div className="lg:col-span-2">
                <select
                  value={qTypeFilter}
                  onChange={e => setQTypeFilter(e.target.value)}
                  className="w-full py-2 px-3 rounded-xl bg-white border border-slate-300 text-slate-900 focus:border-purple-500 focus:outline-none font-medium"
                >
                  <option value="all">Dạng: Tất cả</option>
                  <option value="mcq">Trắc nghiệm 4 đáp án</option>
                  <option value="true_false">Đúng / sai</option>
                </select>
              </div>

              {/* Difficulty selector */}
              <div className="lg:col-span-2">
                <select
                  value={qDifficultyFilter}
                  onChange={e => setQDifficultyFilter(e.target.value)}
                  className="w-full py-2 px-3 rounded-xl bg-white border border-slate-300 text-slate-900 focus:border-purple-500 focus:outline-none font-medium"
                >
                  <option value="all">Độ khó: Tất cả</option>
                  <option value="easy">Dễ (nhận biết)</option>
                  <option value="medium">Trung bình (thông hiểu)</option>
                  <option value="hard">Khó (vận dụng)</option>
                </select>
              </div>

              {/* Status selector */}
              <div className="lg:col-span-1">
                <select
                  value={qStatusFilter}
                  onChange={e => setQStatusFilter(e.target.value)}
                  className="w-full py-2 px-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:border-purple-500 focus:outline-none font-medium"
                >
                  <option value="all">Tất cả</option>
                  <option value="published">Đã xuất bản</option>
                  <option value="draft">Bản nháp</option>
                </select>
              </div>
            </div>

            {/* Quick Summary Pill Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-slate-500 font-mono">
              <div className="flex items-center gap-3">
                <span>Hiển thị: <strong className="text-slate-900">{filteredQuestions.length}</strong> / {questions.length} câu</span>
                <span>·</span>
                <span className="text-emerald-700">Đã xuất bản: {questions.filter(q => q.status === 'published').length}</span>
                <span>·</span>
                <span className="text-amber-700">Bản nháp: {questions.filter(q => q.status === 'draft').length}</span>
              </div>
              {(qTopicFilter !== 'all' || qTypeFilter !== 'all' || qStatusFilter !== 'all' || qDifficultyFilter !== 'all' || qSearchQuery) && (
                <button
                  onClick={() => {
                    setQTopicFilter('all');
                    setQTypeFilter('all');
                    setQStatusFilter('all');
                    setQDifficultyFilter('all');
                    setQSearchQuery('');
                  }}
                  className="text-cyan-700 hover:underline flex items-center gap-1 font-semibold"
                >
                  <RotateCcw className="h-3 w-3" />
                  Đặt lại bộ lọc
                </button>
              )}
            </div>
          </div>

          {/* Question List */}
          {filteredQuestions.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <AlertCircle className="h-10 w-10 text-slate-500 mx-auto" />
              <p className="text-sm font-bold text-slate-600">Không tìm thấy câu hỏi nào phù hợp với bộ lọc</p>
              <button
                onClick={handleOpenAddQuestion}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold"
              >
                Thêm câu hỏi vào bài này
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredQuestions.slice(0, soCauHien).map((q, idx) => {
                const topicObj = geneticsTopics.find(t => t.id === q.topicId);
                return (
                  <div
                    key={q.id}
                    className={`p-5 rounded-xl bg-white border border-slate-200`}
                  >
                    {/* Card Top Meta */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[15px] text-slate-600">Câu {idx + 1}, {topicObj ? topicObj.titleVi : q.topicId}</span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            q.status === 'draft'
                              ? 'bg-amber-50 text-amber-800 border border-amber-200'
                              : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          }`}
                        >
                          {q.status === 'draft' ? 'Bản nháp' : 'Đã xuất bản'}
                        </span>
                        <span className="text-[15px] text-slate-600">{q.type === 'mcq' ? 'Trắc nghiệm' : 'Đúng hoặc sai'}</span>
                      </div>

                      <div className="flex items-center gap-2 text-slate-500 text-xs font-mono">
                        <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                          q.difficulty === 'easy' ? 'text-emerald-800 bg-emerald-50 border border-emerald-200' :
                          q.difficulty === 'hard' ? 'text-rose-800 bg-rose-50 border border-rose-200' :
                          'text-amber-800 bg-amber-50 border border-amber-200'
                        }`}>
                          Độ khó: {q.difficulty === 'easy' ? 'Dễ' : q.difficulty === 'hard' ? 'Khó' : 'Trung bình'}
                        </span>
                      </div>
                    </div>

                    {/* Question Prompt */}
                    <p className="text-sm font-bold text-slate-900 mb-3 leading-relaxed">
                      {formatBioFormula(q.question)}
                    </p>

                    {/* Options Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3.5">
                      {q.options.map(opt => {
                        const isCorrect =
                          opt.id === q.correctAnswer ||
                          opt.isCorrect ||
                          (q.type === 'true_false' && ((q.correctAnswer === 'opt_true' && opt.id === 'opt_true') || (q.correctAnswer === 'opt_false' && opt.id === 'opt_false')));
                        return (
                          <div
                            key={opt.id}
                            className={`px-3.5 py-2 rounded-xl text-xs font-medium flex items-center justify-between gap-2 border transition-all ${
                              isCorrect
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 font-bold'
                                : 'bg-slate-50 text-slate-600 border-slate-200/90'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span>{formatBioFormula(opt.text)}</span>
                            </div>
                            {isCorrect && (
                              <span className="whitespace-nowrap text-sm font-semibold text-emerald-700">
                                Đáp án đúng
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Card Footer: Explanation & Actions */}
                    <div className="pt-3 border-t border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div className="text-xs text-slate-500 max-w-2xl leading-relaxed">
                        <strong className="text-slate-600">Lời giải chi tiết:</strong> {q.explanation}
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                        {q.status === 'draft' && (
                          <button
                            onClick={() => handleApproveAndPublish(q.id)}
                            className="px-3 py-1.5 rounded-xl font-bold text-xs text-white bg-emerald-600 hover:bg-emerald-500 flex items-center gap-1 transition-all"
                            title="Xuất bản để học sinh làm online"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>Duyệt &amp; xuất bản</span>
                          </button>
                        )}

                        <button
                          onClick={() => handleOpenEditQuestion(q)}
                          className="px-3 py-1.5 rounded-xl font-bold text-xs text-slate-900 bg-slate-100 hover:bg-slate-200 hover:text-cyan-300 border border-slate-300 flex items-center gap-1.5 transition-all"
                          title="Chỉnh sửa nội dung hoặc đáp án"
                        >
                          <Pencil className="h-3.5 w-3.5 text-cyan-700" />
                          <span>Sửa câu</span>
                        </button>

                        <button
                          onClick={() => handleDeleteQuestion(q.id)}
                          className="p-2 rounded-xl text-rose-700 hover:text-slate-900 hover:bg-rose-100 border border-slate-200 hover:border-rose-700 transition-all"
                          title="Xóa câu hỏi khỏi ngân hàng"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              {filteredQuestions.length > soCauHien && (
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button onClick={() => setSoCauHien(n => n + 30)} className="nut nut-phu">Xem thêm 30 câu</button>
                  <p className="text-[15px] text-slate-600">Đang hiện {soCauHien}/{filteredQuestions.length} câu</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Create Class Modal */}
      {isAddClassOpen && (
        <div className="fixed inset-0 z-50 flex overflow-y-auto *:m-auto p-4 bg-teal-950/60">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6">
            <h3 className="text-base font-bold text-slate-900 mb-1">Tạo lớp mới</h3>
            <p className="text-xs text-slate-500 mb-4">Web tự đặt mã vào lớp cho học sinh.</p>

            <form onSubmit={handleCreateClass} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Tên lớp (Class Name)
                </label>
                <input
                  type="text"
                  value={newClassName}
                  onChange={e => setNewClassName(e.target.value)}
                  placeholder="ví dụ: 10A3 hoặc 10A4"
                  className="w-full rounded-xl bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-purple-500 focus:outline-none"
                  required
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Môn học
                </label>
                <input
                  type="text"
                  value={newClassSubject}
                  onChange={e => setNewClassSubject(e.target.value)}
                  className="w-full rounded-xl bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-purple-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Niên khóa
                </label>
                <input
                  type="text"
                  value={newClassYear}
                  onChange={e => setNewClassYear(e.target.value)}
                  className="w-full rounded-xl bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-purple-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Mã lớp tùy chỉnh (Tùy chọn, để trống sẽ tự sinh)
                </label>
                <input
                  type="text"
                  value={newClassCode}
                  onChange={e => setNewClassCode(e.target.value.toUpperCase())}
                  placeholder="ví dụ: BIO10A3"
                  className="w-full rounded-xl bg-white border border-slate-300 px-3 py-2 text-xs text-cyan-700 focus:border-purple-500 focus:outline-none font-mono"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddClassOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-900"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl"
                >
                  Tạo lớp
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Batch Student Import Modal */}
      <StudentBatchImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        defaultClassId={importClassId || selectedClassForRoster}
        onSuccess={() => {
          setActiveTab('students');
        }}
      />

      {/* Reset Student Password Modal */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 flex overflow-y-auto *:m-auto p-4 bg-teal-950/60">
          <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Đổi mật khẩu cho học sinh</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Học sinh: <span className="text-slate-900 font-bold">{editingStudent.fullName}</span> (@{editingStudent.username})
              </p>
            </div>

            <form onSubmit={handleSaveResetPassword} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-600">Mật khẩu mới</label>
                  <button
                    type="button"
                    onClick={() => setNewPasswordInput(generateStudentPassword('secure_random'))}
                    className="text-xs text-cyan-700 hover:underline flex items-center gap-1"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Sinh ngẫu nhiên</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={newPasswordInput}
                  onChange={e => setNewPasswordInput(e.target.value)}
                  className="w-full rounded-xl bg-white border border-slate-300 px-3 py-2 text-xs text-purple-700 font-mono font-bold focus:border-purple-500 focus:outline-none"
                  required
                  autoFocus
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-900"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl"
                >
                  Lưu mật khẩu mới
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Question Modal */}
      {previewQuestion && (
        <div className="fixed inset-0 z-50 flex overflow-y-auto *:m-auto p-4 bg-teal-950/60">
          <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Chi tiết câu hỏi nháp</h3>
            <p className="text-xs font-semibold text-slate-800">{formatBioFormula(previewQuestion.question)}</p>
            <div className="space-y-1.5">
              {previewQuestion.options.map(o => (
                <div
                  key={o.id}
                  className={`p-2.5 rounded-lg text-xs ${
                    o.id === previewQuestion.correctAnswer
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold'
                      : 'bg-white border border-slate-200 text-slate-500'
                  }`}
                >
                  {formatBioFormula(o.text)} {o.id === previewQuestion.correctAnswer && '(Đáp án đúng)'}
                </div>
              ))}
            </div>
            <div className="p-3 rounded-lg bg-white border border-slate-200 text-xs text-slate-600">
              <strong>Giải thích:</strong> {formatBioFormula(previewQuestion.explanation)}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setPreviewQuestion(null)}
                className="px-4 py-2 text-xs text-slate-500 hover:text-slate-900"
              >
                Đóng
              </button>
              <button
                onClick={() => {
                  handleApproveAndPublish(previewQuestion.id);
                  setPreviewQuestion(null);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 rounded-xl"
              >
                Duyệt và xuất bản
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Question Modal */}
      {isQuestionModalOpen && (
        <div className="fixed inset-0 z-50 flex overflow-y-auto *:m-auto p-4 bg-teal-950/60">
          <div className="w-full max-w-2xl bg-white border-2 border-slate-300 rounded-xl p-6 space-y-5 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-purple-700" />
                  <span>{editingQuestionId ? 'Chỉnh sửa câu hỏi ngân hàng' : 'Thêm câu hỏi mới vào ngân hàng'}</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Câu xuất bản sẽ hiện ngay trong phần luyện tập của học sinh.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsQuestionModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveQuestionForm} className="space-y-4 text-xs">
              {/* Row 1: Topic & Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">
                    Bài học *
                  </label>
                  <select
                    value={formTopicId}
                    onChange={e => setFormTopicId(e.target.value)}
                    className="w-full py-2.5 px-3 rounded-xl bg-white border border-slate-300 text-slate-900 font-semibold focus:border-purple-500 focus:outline-none"
                  >
                    {geneticsTopics.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.titleVi}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 font-bold mb-1">
                    Dạng câu hỏi *
                  </label>
                  <select
                    value={formQuestionType}
                    onChange={e => setFormQuestionType(e.target.value as QuestionType)}
                    className="w-full py-2.5 px-3 rounded-xl bg-white border border-slate-300 text-slate-900 font-semibold focus:border-purple-500 focus:outline-none"
                  >
                    <option value="mcq">Trắc nghiệm 4 lựa chọn (A, B, C, D)</option>
                    <option value="true_false">Nhận định đúng / sai</option>
                  </select>
                </div>
              </div>

              {/* Row 2: Difficulty & Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">
                    Độ khó
                  </label>
                  <select
                    value={formDifficulty}
                    onChange={e => setFormDifficulty(e.target.value as QuestionDifficulty)}
                    className="w-full py-2.5 px-3 rounded-xl bg-white border border-slate-300 text-slate-900 font-semibold focus:border-purple-500 focus:outline-none"
                  >
                    <option value="easy">Dễ (nhận biết)</option>
                    <option value="medium">Trung bình (thông hiểu)</option>
                    <option value="hard">Khó (vận dụng / vận dụng cao)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 font-bold mb-1">
                    Trạng thái xuất bản
                  </label>
                  <select
                    value={formStatus}
                    onChange={e => setFormStatus(e.target.value as QuestionStatus)}
                    className="w-full py-2.5 px-3 rounded-xl bg-white border border-slate-300 text-slate-900 font-semibold focus:border-purple-500 focus:outline-none"
                  >
                    <option value="published">Xuất bản ngay (học sinh làm được ngay)</option>
                    <option value="draft">Lưu bản nháp (giáo viên duyệt sau)</option>
                  </select>
                </div>
              </div>

              {/* Question Prompt */}
              <div>
                <label className="block text-slate-600 font-bold mb-1">
                  Nội dung câu hỏi *
                </label>
                <textarea
                  value={formPrompt}
                  onChange={e => setFormPrompt(e.target.value)}
                  placeholder="Nhập câu hỏi sinh học..."
                  rows={3}
                  required
                  className="w-full p-3 rounded-xl bg-white border border-slate-300 text-slate-900 text-xs leading-relaxed focus:border-purple-500 focus:outline-none"
                />
              </div>

              {/* Options */}
              {formQuestionType === 'mcq' ? (
                <div className="space-y-2">
                  <label className="block text-slate-600 font-bold">
                    Bốn phương án (bấm nút tròn để chọn đáp án đúng) *
                  </label>
                  {['A', 'B', 'C', 'D'].map((letter, idx) => (
                    <div
                      key={letter}
                      className={`flex items-center gap-2.5 p-2 rounded-xl border transition-all ${
                        formCorrectIndex === idx
                          ? 'bg-emerald-50 border-emerald-500/80 ring-1 ring-emerald-500/40'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <input
                        type="radio"
                        name="correctAnswerOption"
                        id={`opt_radio_${idx}`}
                        checked={formCorrectIndex === idx}
                        onChange={() => setFormCorrectIndex(idx)}
                        className="h-4 w-4 text-emerald-600 focus:ring-0 cursor-pointer"
                      />
                      <label htmlFor={`opt_radio_${idx}`} className="font-mono font-bold text-slate-600 cursor-pointer w-6">
                        {letter}.
                      </label>
                      <input
                        type="text"
                        value={formOptions[idx]}
                        onChange={e => {
                          const next = [...formOptions];
                          next[idx] = e.target.value;
                          setFormOptions(next);
                        }}
                        placeholder={`Nhập phương án ${letter}...`}
                        required
                        className="flex-1 py-1.5 px-3 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:border-emerald-500 focus:outline-none"
                      />
                      {formCorrectIndex === idx && (
                        <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 shrink-0">
                          ĐÚNG
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="block text-slate-600 font-bold">
                    Đáp án đúng cho nhận định trên *
                  </label>
                  <div className="flex items-center gap-4 p-3 rounded-xl bg-white border border-slate-200">
                    <label className="flex items-center gap-2 cursor-pointer font-bold text-emerald-700">
                      <input
                        type="radio"
                        name="tfAnswer"
                        checked={formTrueFalseAnswer === true}
                        onChange={() => setFormTrueFalseAnswer(true)}
                        className="h-4 w-4 text-emerald-600 focus:ring-0"
                      />
                      <span>Đúng</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer font-bold text-rose-700">
                      <input
                        type="radio"
                        name="tfAnswer"
                        checked={formTrueFalseAnswer === false}
                        onChange={() => setFormTrueFalseAnswer(false)}
                        className="h-4 w-4 text-rose-600 focus:ring-0"
                      />
                      <span>Sai</span>
                    </label>
                  </div>
                </div>
              )}

              {/* Explanation */}
              <div>
                <label className="block text-slate-600 font-bold mb-1">
                  Lời giải chi tiết &amp; Hướng dẫn (Hiển thị khi học sinh nộp bài)
                </label>
                <textarea
                  value={formExplanation}
                  onChange={e => setFormExplanation(e.target.value)}
                  placeholder="Vì sao đáp án này đúng"
                  rows={2}
                  className="w-full p-3 rounded-xl bg-white border border-slate-300 text-slate-900 text-xs leading-relaxed focus:border-purple-500 focus:outline-none"
                />
              </div>

              {/* Modal Buttons */}
              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsQuestionModalOpen(false)}
                  className="px-4 py-2 font-bold text-slate-500 hover:text-slate-900 text-xs transition-colors"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={isSavingQuestion}
                  className="px-5 py-2.5 rounded-xl font-bold text-white bg-linear-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 flex items-center gap-2 text-xs transition-all disabled:opacity-50"
                >
                  {isSavingQuestion ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Đang lưu…</span>
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4" />
                      <span>{editingQuestionId ? 'Lưu thay đổi' : 'Lưu câu hỏi'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tab: Google Sheets 14 Sheets Command Center */}
      {activeTab === 'google_sheets' && (
        <GoogleSheetsTab />
      )}

      {/* Google Apps Script & Sync Details Modal */}
      {isGasCodeModalOpen && (
        <div className="fixed inset-0 z-50 flex overflow-y-auto *:m-auto p-4 bg-teal-950/60 animate-fadeIn">
          <div className="relative w-full max-w-3xl rounded-xl border border-emerald-200 bg-white p-6 sm:p-7 max-h-[90vh] overflow-y-auto space-y-5 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2.5 text-emerald-700 font-bold text-sm">
                <FileSpreadsheet className="h-5 w-5" />
                <span>Cấu hình &amp; mã nguồn Google Apps Script (Webhook GG Sheet)</span>
              </div>
              <button
                onClick={() => setIsGasCodeModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-700 tracking-wider block">
                  Cấu hình Webhook URL Google Apps Script:
                </span>
                <span className="text-xs text-slate-500">
                  (Dán URL Web App sau khi Deploy dạng &quot;Anyone&quot;)
                </span>
              </div>
              <div className="flex flex-col sm:flex-row items-center gap-2">
                <input
                  type="text"
                  value={customWebhookInput}
                  onChange={(e) => setCustomWebhookInput(e.target.value)}
                  placeholder="https://script.google.com/macros/s/.../exec"
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 font-mono text-xs text-cyan-700 focus:border-emerald-500"
                />
                <div className="flex items-center gap-1.5 shrink-0 w-full sm:w-auto">
                  <button
                    onClick={() => {
                      setGoogleSheetWebhookUrl(customWebhookInput);
                      triggerToast('Đã lưu cấu hình Webhook URL thành công!');
                    }}
                    className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <span>Lưu URL</span>
                  </button>
                  <button
                    onClick={() => {
                      setCustomWebhookInput(DEFAULT_GOOGLE_SHEET_WEBAPP_URL);
                      setGoogleSheetWebhookUrl(DEFAULT_GOOGLE_SHEET_WEBAPP_URL);
                      triggerToast('Đã đặt lại URL Webhook mặc định của hệ thống.');
                    }}
                    className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs"
                    title="Khôi phục URL mặc định"
                  >
                    <span>Mặc định</span>
                  </button>
                  <button
                    onClick={() => handleCopyText(customWebhookInput, 'URL Webhook Google Sheet')}
                    className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-cyan-700 rounded-lg text-xs flex items-center gap-1"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </button>
                </div>
              </div>

              {/* Action Button: Run Full Sync */}
              <div className="pt-2 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-slate-600">
                  Bấm để chuyển toàn bộ dữ liệu hiện có trên ứng dụng sang Google Sheet ngay lập tức:
                </p>
                <button
                  onClick={handleRunFullSync}
                  disabled={isSyncingAll}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" />
                  <span>{isSyncingAll ? `Đang đồng bộ (${syncAllProgress}%)...` : 'Đồng bộ ngay (11 Sheet)'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-slate-900 text-xs">
                Cấu trúc 11 Sheet được hệ thống tự động tạo và lưu trữ đầy đủ 100% dữ liệu:
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
                <div className="p-2.5 bg-white border border-slate-200 rounded-xl">
                  <span className="font-bold text-cyan-700 block mb-0.5">1. GiaoVien</span>
                  <p className="text-slate-500 text-xs">Mã GV, họ tên, tên đăng nhập, mật khẩu, Email, trường học, lớp phụ trách</p>
                </div>
                <div className="p-2.5 bg-white border border-slate-200 rounded-xl">
                  <span className="font-bold text-cyan-700 block mb-0.5">2. LopHoc</span>
                  <p className="text-slate-500 text-xs">Mã lớp, tên lớp, mã tham gia (Code), môn học, niên khóa, mã GV, sĩ số</p>
                </div>
                <div className="p-2.5 bg-white border border-slate-200 rounded-xl">
                  <span className="font-bold text-cyan-700 block mb-0.5">3. HocSinh</span>
                  <p className="text-slate-500 text-xs">Mã HS riêng biệt (HS-xxxxxx), họ tên, username, mật khẩu hiện tại, lớp, XP</p>
                </div>
                <div className="p-2.5 bg-white border border-slate-200 rounded-xl">
                  <span className="font-bold text-cyan-700 block mb-0.5">4. KetQuaHocTap</span>
                  <p className="text-slate-500 text-xs">Thời gian, mã HS, tên HS, lớp, chuyên đề, hoạt động, điểm số, số câu đúng, XP</p>
                </div>
                <div className="p-2.5 bg-white border border-slate-200 rounded-xl">
                  <span className="font-bold text-cyan-700 block mb-0.5">5. GiaoBai_PhieuHocTap</span>
                  <p className="text-slate-500 text-xs">Mã phiếu, tiêu đề, môn học, lớp, GV, hạn nộp, thang điểm, hướng dẫn, đính kèm</p>
                </div>
                <div className="p-2.5 bg-white border border-slate-200 rounded-xl">
                  <span className="font-bold text-cyan-700 block mb-0.5">6. ChiTietPhieu_CauHoi_Bang</span>
                  <p className="text-slate-500 text-xs">Mã phiếu, từng câu hỏi tự luận, điểm câu, đáp án mẫu GV, cấu trúc các bảng điền</p>
                </div>
                <div className="p-2.5 bg-white border border-slate-200 rounded-xl">
                  <span className="font-bold text-cyan-700 block mb-0.5">7. NopBai_ChamDiem</span>
                  <p className="text-slate-500 text-xs">Mã bài nộp, học sinh, lớp, thời gian nộp, điểm số, lời phê chi tiết của GV</p>
                </div>
                <div className="p-2.5 bg-white border border-slate-200 rounded-xl">
                  <span className="font-bold text-cyan-700 block mb-0.5">8. ChiTietBaiLam_HocSinh</span>
                  <p className="text-slate-500 text-xs">Từng câu trả lời của HS, từng ô bảng HS điền, link/Ảnh bài làm HS đính kèm</p>
                </div>
                <div className="p-2.5 bg-white border border-slate-200 rounded-xl">
                  <span className="font-bold text-cyan-700 block mb-0.5">9. NganHangCauHoi</span>
                  <p className="text-slate-500 text-xs">Mã GV, mã câu hỏi, chuyên đề, loại câu, nội dung, các lựa chọn, đáp án, độ khó</p>
                </div>
                <div className="p-2.5 bg-white border border-slate-200 rounded-xl">
                  <span className="font-bold text-cyan-700 block mb-0.5">10. KienThucChuan_GV</span>
                  <p className="text-slate-500 text-xs">Mã GV, chuyên đề, số mục kiến thức, tóm tắt &amp; toàn bộ nội dung lý thuyết chi tiết</p>
                </div>
                <div className="p-2.5 bg-white border border-slate-200 rounded-xl">
                  <span className="font-bold text-cyan-700 block mb-0.5">11. VideoBaiGiang</span>
                  <p className="text-slate-500 text-xs">Mã Video, chuyên đề, tiêu đề, mô tả, link youTube/Drive, thời lượng, GV đăng</p>
                </div>
              </div>
            </div>

            {/* Sync History Logs */}
            <div className="space-y-2">
              <span className="font-bold text-slate-900 text-xs block">Nhật ký truyền tin gần đây:</span>
              <div className="max-h-32 overflow-y-auto bg-white border border-slate-200 rounded-xl p-2.5 space-y-1.5 font-mono text-xs">
                {syncLogs.length > 0 ? (
                  syncLogs.slice(0, 10).map(log => (
                    <div key={log.id} className="flex items-center justify-between text-slate-600">
                      <span className="text-slate-500">[{log.timestamp}]</span>
                      <span className="text-cyan-700 font-bold">[{log.sheet}]</span>
                      <span className="truncate flex-1 px-2">{log.description}</span>
                      <span className={log.success ? 'text-emerald-700' : 'text-rose-700'}>
                        {log.success ? 'Thành công' : '✕ Thất bại'}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-500 text-center py-2">Chưa có lượt gửi dữ liệu nào trong phiên này.</p>
                )}
              </div>
            </div>

            {/* Apps Script code box */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-600 text-xs">Mã nguồn Apps Script (dán vào tiện ích mở rộng &gt; Apps Script của Google Sheet):</span>
                <button
                  onClick={() => handleCopyText(RECOMMENDED_GAS_CODE, 'Mã nguồn Google Apps Script')}
                  className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="h-3 w-3 text-cyan-700" />
                  <span>Sao chép toàn bộ mã</span>
                </button>
              </div>
              <pre className="p-3 bg-white border border-slate-200 rounded-xl text-xs font-mono text-slate-600 max-h-48 overflow-y-auto whitespace-pre-wrap select-all">
                {RECOMMENDED_GAS_CODE}
              </pre>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setIsGasCodeModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
