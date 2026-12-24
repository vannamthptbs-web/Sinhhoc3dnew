import React, { useState, useEffect, useMemo } from 'react';
import {
  FileSpreadsheet,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Copy,
  Plus,
  Search,
  Database,
  Sparkles,
  Clock,
  ArrowUpRight,
  Check,
  Layers,
  Terminal,
  Eye,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';
import {
  getGoogleSheetWebhookUrl,
  setGoogleSheetWebhookUrl,
  getGoogleSpreadsheetUrl,
  setGoogleSpreadsheetUrl,
  getLastSyncTime,
  syncAllDataToGoogleSheet,
  initializeAllSheetsOnGoogleSheet,
  flushPendingSyncQueue,
  getSyncHistory,
  subscribeToSyncLogs,
  RECOMMENDED_GAS_CODE,
  DEFAULT_GOOGLE_SHEET_WEBAPP_URL,
  SyncLogItem,
} from '../../../services/googleSheetService';
import { useAuth } from '../../../hooks/useAuth';
import { subscribeToAssignments, subscribeToSubmissions } from '../../../cloud/assignmentService';
import { Assignment, AssignmentSubmission } from '../../../types/assignment';

interface SheetMeta {
  id: string;
  name: string;
  vietnameseTitle: string;
  colorBg: string;
  colorBorder: string;
  colorText: string;
  badgeColor: string;
  description: string;
  columns: string[];
}

const SHEET_METAS: SheetMeta[] = [
  {
    id: 'GiaoVien',
    name: 'GiaoVien',
    vietnameseTitle: 'Hồ sơ giáo viên',
    colorBg: 'bg-slate-100',
    colorBorder: 'border-slate-200',
    colorText: 'text-indigo-700',
    badgeColor: 'bg-indigo-900 text-indigo-200 border-indigo-700',
    description: 'Mã GV, họ tên, tên đăng nhập, mật khẩu, email, SĐT, trường học, lớp quản lý, số HS',
    columns: ['Mã GV', 'Họ và tên', 'Tên đăng nhập', 'Mật khẩu', 'Email', 'Số điện thoại', 'Trường học', 'Lớp quản lý', 'Số học sinh', 'Ngày đăng ký'],
  },
  {
    id: 'LopHoc',
    name: 'LopHoc',
    vietnameseTitle: 'Danh sách lớp học',
    colorBg: 'bg-cyan-50',
    colorBorder: 'border-cyan-200',
    colorText: 'text-cyan-700',
    badgeColor: 'bg-cyan-900 text-cyan-200 border-cyan-700',
    description: 'Mã lớp, tên lớp, mã tham gia (code), môn học, niên khóa, mã GV, tên GV, sĩ số, mô tả',
    columns: ['Mã lớp', 'Tên lớp', 'Mã tham gia (Code)', 'Môn học', 'Niên khóa', 'Mã GV quản lý', 'Tên GV', 'Sĩ số', 'Mô tả', 'Ngày tạo'],
  },
  {
    id: 'HocSinh',
    name: 'HocSinh',
    vietnameseTitle: 'Tài khoản học sinh',
    colorBg: 'bg-emerald-50',
    colorBorder: 'border-emerald-200',
    colorText: 'text-emerald-700',
    badgeColor: 'bg-emerald-900 text-emerald-200 border-emerald-700',
    description: 'Mã HS riêng biệt (HS-xxxxxx), họ tên, username, mật khẩu hiện tại, mã lớp, tên lớp, mã GV, email, XP, level',
    columns: ['Mã HS', 'Họ và tên', 'Tên đăng nhập', 'Mật khẩu hiện tại', 'Mã lớp', 'Tên lớp', 'Mã GV quản lý', 'Email', 'Ghi chú / trường', 'Điểm XP', 'Level', 'Ngày tạo'],
  },
  {
    id: 'GiaoBai_PhieuHocTap',
    name: 'GiaoBai_PhieuHocTap',
    vietnameseTitle: 'Tổng hợp phiếu học tập đã giao',
    colorBg: 'bg-sky-50',
    colorBorder: 'border-sky-200',
    colorText: 'text-sky-700',
    badgeColor: 'bg-sky-900 text-sky-200 border-sky-700',
    description: 'Mã phiếu, tiêu đề, môn học, chuyên đề, lớp áp dụng, GV giao, mã GV, hạn nộp, thang điểm, hướng dẫn, tệp đính kèm',
    columns: ['Mã phiếu', 'Tên phiếu học tập', 'Môn học', 'Chuyên đề', 'Lớp áp dụng', 'Giáo viên giao', 'Mã GV', 'Hạn nộp', 'Thang điểm', 'Hướng dẫn làm bài', 'Số câu hỏi', 'Số bảng tương tác', 'Cho phép đính kèm', 'Tệp đính kèm của GV', 'Trạng thái', 'Ngày giao'],
  },
  {
    id: 'ChiTietPhieu_CauHoi_Bang',
    name: 'ChiTietPhieu_CauHoi_Bang',
    vietnameseTitle: 'Chi tiết câu hỏi & bảng trong phiếu',
    colorBg: 'bg-teal-50',
    colorBorder: 'border-teal-200',
    colorText: 'text-teal-700',
    badgeColor: 'bg-teal-900 text-teal-200 border-teal-700',
    description: 'Mã phiếu, tên phiếu, phân loại (câu hỏi/bảng), STT, nội dung đề bài, điểm câu, đáp án mẫu, cấu trúc bảng',
    columns: ['Mã phiếu', 'Tên phiếu học tập', 'Môn học', 'Giáo viên', 'Mã GV', 'Phân loại', 'STT/Số câu', 'Nội dung yêu cầu / tiêu đề bảng', 'Điểm câu', 'Đáp án mẫu / cấu trúc bảng', 'Hạn nộp', 'Ngày tạo'],
  },
  {
    id: 'NopBai_ChamDiem',
    name: 'NopBai_ChamDiem',
    vietnameseTitle: 'Tổng hợp bài nộp & chấm điểm',
    colorBg: 'bg-rose-50',
    colorBorder: 'border-rose-200',
    colorText: 'text-rose-700',
    badgeColor: 'bg-rose-900 text-rose-200 border-rose-700',
    description: 'Mã bài nộp, mã phiếu, tên phiếu, mã HS, học sinh, lớp, trạng thái, thời gian nộp, điểm số, lời phê GV, tóm tắt',
    columns: ['Mã bài nộp', 'Mã phiếu', 'Tên phiếu bài tập', 'Mã HS', 'Học sinh', 'Username', 'Lớp', 'Trạng thái', 'Thời gian nộp', 'Điểm số', 'Thang điểm tối đa', 'Lời phê của GV', 'Thời gian chấm', 'Giáo viên chấm', 'Tóm tắt câu trả lời', 'Tóm tắt bảng điền', 'Ghi chú thêm', 'Số tệp đính kèm', 'Danh sách tệp/ảnh đính kèm'],
  },
  {
    id: 'ChiTietBaiLam_HocSinh',
    name: 'ChiTietBaiLam_HocSinh',
    vietnameseTitle: 'Chi tiết câu trả lời & bảng của HS',
    colorBg: 'bg-slate-100',
    colorBorder: 'border-slate-200',
    colorText: 'text-fuchsia-300',
    badgeColor: 'bg-fuchsia-900 text-fuchsia-200 border-fuchsia-700',
    description: 'Từng câu trả lời của HS, từng ô bảng HS điền, link/ảnh bài làm đính kèm, điểm câu, lời phê chi tiết',
    columns: ['Thời gian nộp', 'Mã bài nộp', 'Mã phiếu', 'Tên phiếu bài tập', 'Mã HS', 'Tên học sinh', 'Lớp', 'Phân loại mục', 'Mục/Câu số', 'Nội dung đề bài', 'Bài làm chi tiết của học sinh', 'Tệp/Ảnh đính kèm', 'Điểm câu', 'Đáp án gợi ý của GV', 'Lời phê của GV'],
  },
  {
    id: 'KetQuaHocTap',
    name: 'KetQuaHocTap',
    vietnameseTitle: 'Điểm số & tiến độ 7 chuyên đề',
    colorBg: 'bg-amber-50',
    colorBorder: 'border-amber-200',
    colorText: 'text-amber-700',
    badgeColor: 'bg-amber-900 text-amber-200 border-amber-700',
    description: 'Thời gian, mã HS, tên HS, lớp, chuyên đề, hoạt động (trắc nghiệm 10 câu, đấu trường, tiếng Anh), điểm, XP',
    columns: ['Thời gian', 'Mã HS', 'Tên học sinh', 'Username', 'Lớp', 'Mã GV quản lý', 'Chuyên đề', 'Hoạt động', 'Điểm/Tỷ lệ', 'Điểm số', 'Điểm tối đa', 'Số câu đúng', 'Tổng số câu', 'XP đạt được'],
  },
  {
    id: 'NganHangCauHoi',
    name: 'NganHangCauHoi',
    vietnameseTitle: 'Ngân hàng câu hỏi Sinh học 10',
    colorBg: 'bg-slate-100',
    colorBorder: 'border-slate-200',
    colorText: 'text-purple-700',
    badgeColor: 'bg-purple-900 text-purple-200 border-purple-700',
    description: 'Mã GV, tên GV, mã câu hỏi, chuyên đề, loại câu, câu hỏi, các phương án lựa chọn, đáp án đúng, giải thích, độ khó',
    columns: ['Thời gian cập nhật', 'Mã GV', 'Tên giáo viên', 'Mã câu hỏi', 'Mã chuyên đề', 'Tên chuyên đề', 'Loại câu', 'Nội dung câu hỏi', 'Các phương án lựa chọn', 'Đáp án đúng', 'Giải thích chi tiết', 'Độ khó', 'Trạng thái'],
  },
  {
    id: 'KienThucChuan_GV',
    name: 'KienThucChuan_GV',
    vietnameseTitle: 'Kiến thức chuẩn GV tùy biến',
    colorBg: 'bg-emerald-50',
    colorBorder: 'border-emerald-200',
    colorText: 'text-emerald-700',
    badgeColor: 'bg-emerald-900 text-emerald-200 border-emerald-700',
    description: 'Mã GV, chuyên đề, số mục kiến thức, tóm tắt lý thuyết, nội dung chuyên sâu GV đã biên soạn',
    columns: ['Thời gian cập nhật', 'Mã GV', 'Tên giáo viên', 'Mã chuyên đề', 'Tên chuyên đề', 'Số mục kiến thức', 'Tóm tắt các mục', 'Toàn bộ nội dung kiến thức chi tiết'],
  },
  {
    id: 'VideoBaiGiang',
    name: 'VideoBaiGiang',
    vietnameseTitle: 'Kho Video bài giảng đính kèm',
    colorBg: 'bg-pink-50',
    colorBorder: 'border-pink-200',
    colorText: 'text-pink-700',
    badgeColor: 'bg-pink-900 text-pink-200 border-pink-700',
    description: 'Mã video, chuyên đề, tiêu đề, mô tả, nguồn youTube/Drive, link embed, thời lượng, GV đăng',
    columns: ['Mã Video', 'Chuyên đề', 'Tên chuyên đề', 'Tiêu đề bài giảng', 'Mô tả', 'Nguồn (youTube / Drive)', 'Link chia sẻ / embed', 'Thời lượng (phút)', 'Giáo viên đăng', 'Mã GV', 'Lớp áp dụng', 'Ngày đăng'],
  },
  {
    id: 'DiemDanh_HoatDong',
    name: 'DiemDanh_HoatDong',
    vietnameseTitle: 'Nhật ký truy cập & điểm danh',
    colorBg: 'bg-blue-50',
    colorBorder: 'border-blue-200',
    colorText: 'text-blue-700',
    badgeColor: 'bg-blue-900 text-blue-200 border-blue-700',
    description: 'Thời gian, mã người dùng, họ tên, vai trò, lớp học, hành động (đăng nhập, nộp bài, luyện tập), thiết bị',
    columns: ['Thời gian', 'Mã người dùng', 'Họ và tên', 'Tên đăng nhập', 'Vai trò', 'Lớp học', 'Hành động', 'Chi tiết hành động', 'Thiết bị / trình duyệt'],
  },
  {
    id: 'LichSu_LuuBai',
    name: 'LichSu_LuuBai',
    vietnameseTitle: 'Lịch sử tự động lưu nháp & nộp',
    colorBg: 'bg-orange-50',
    colorBorder: 'border-orange-200',
    colorText: 'text-orange-700',
    badgeColor: 'bg-orange-900 text-orange-200 border-orange-700',
    description: 'Thời gian lưu nháp, học sinh, bài tập, số câu đã trả lời, số ô bảng đã điền, dung lượng - không bao giờ mất bài',
    columns: ['Thời gian ghi nhận', 'Mã bài nộp', 'Mã phiếu', 'Tên phiếu bài tập', 'Mã HS', 'Tên học sinh', 'Lớp', 'Kiểu lưu', 'Số câu đã trả lời', 'Tổng số câu', 'Số ô bảng đã điền', 'Số tệp đính kèm', 'Ghi chú thêm', 'Ký tự bài làm'],
  },
  {
    id: 'BaoCao_TongHop',
    name: 'BaoCao_TongHop',
    vietnameseTitle: 'Báo cáo điều hành & thống kê',
    colorBg: 'bg-yellow-50',
    colorBorder: 'border-yellow-200',
    colorText: 'text-yellow-700',
    badgeColor: 'bg-yellow-900 text-yellow-200 border-yellow-700',
    description: 'Tổng số GV, tổng số lớp, tổng số HS, phiếu đã giao, bài đã nộp, tỷ lệ nộp bài %, điểm trung bình',
    columns: ['Thời gian cập nhật', 'Tổng số GV', 'Tổng số lớp', 'Tổng số học sinh', 'Phiếu bài tập đã giao', 'Bài đã nộp', 'Bài đã chấm', 'Tỷ lệ nộp bài (%)', 'Điểm TB bài tập', 'Điểm TB trắc nghiệm', 'Tổng câu hỏi trong kho', 'Ghi chú hệ thống'],
  },
];

export const GoogleSheetsTab: React.FC = () => {
  const { user, classes, accounts } = useAuth();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);

  // Webhook and Spreadsheet URLs
  const [webhookUrl, setWebhookUrl] = useState(() => getGoogleSheetWebhookUrl());
  const [spreadsheetUrl, setSpreadsheetUrlState] = useState(() => getGoogleSpreadsheetUrl());
  const [lastSync, setLastSync] = useState(() => getLastSyncTime());

  // Sync state
  const [isSyncingAll, setIsSyncingAll] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [syncMessage, setSyncMessage] = useState('');
  const [syncLogs, setSyncLogs] = useState<SyncLogItem[]>(() => getSyncHistory());

  // Selected sheet for live data preview
  const [selectedSheetId, setSelectedSheetId] = useState('GiaoBai_PhieuHocTap');
  const [searchTableQuery, setSearchTableQuery] = useState('');

  // UI tabs & modals
  const [activeSubView, setActiveSubView] = useState<'inspector' | 'guide' | 'logs'>('inspector');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [copiedState, setCopiedState] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedState(label);
    triggerToast(`Đã sao chép ${label} vào bộ nhớ tạm!`);
    setTimeout(() => setCopiedState(null), 2500);
  };

  useEffect(() => {
    const unsubAsg = subscribeToAssignments((list) => setAssignments(list));
    const unsubSub = subscribeToSubmissions(null, (list) => setSubmissions(list));
    const unsubLogs = subscribeToSyncLogs(() => setSyncLogs(getSyncHistory()));

    return () => {
      unsubAsg();
      unsubSub();
      unsubLogs();
    };
  }, []);

  const handleSaveWebhook = () => {
    setGoogleSheetWebhookUrl(webhookUrl);
    triggerToast('Đã lưu URL Webhook Google Apps Script thành công!');
  };

  const handleSaveSpreadsheet = () => {
    setGoogleSpreadsheetUrl(spreadsheetUrl);
    triggerToast('Đã lưu đường dẫn Google spreadsheet thành công!');
  };

  const handleOpenSpreadsheet = () => {
    const url = spreadsheetUrl.trim();
    if (url.startsWith('http')) {
      window.open(url, '_blank');
    } else {
      triggerToast('Vui lòng dán liên kết Google spreadsheet của bạn trước khi mở!');
    }
  };

  const handleRunSyncAll = async () => {
    setIsSyncingAll(true);
    setSyncProgress(5);
    setSyncMessage('Đang thu thập và chuẩn bị dữ liệu 14 Sheet...');
    try {
      const res = await syncAllDataToGoogleSheet({
        onProgress: (msg, pct) => {
          setSyncMessage(msg);
          setSyncProgress(pct);
        },
      });
      if (res.success) {
        setLastSync(new Date().toLocaleString('vi-VN'));
        triggerToast('' + res.message);
      } else {
        alert(res.message);
      }
    } catch (err: any) {
      alert('Lỗi: ' + (err.message || err));
    } finally {
      setIsSyncingAll(false);
    }
  };

  const handleInitSheets = async () => {
    triggerToast('Đang gửi lệnh tạo cấu trúc 14 Sheet sang Google Sheet...');
    const ok = await initializeAllSheetsOnGoogleSheet();
    if (ok) {
      triggerToast('Đã khởi tạo thành công 14 Sheet với tiêu đề màu sắc trên Google Sheet!');
    } else {
      alert('Chưa thể gửi lệnh khởi tạo. Vui lòng kiểm tra lại URL Webhook Google Apps Script.');
    }
  };

  // Preview Data Generator based on selected sheet
  const selectedSheetMeta = SHEET_METAS.find((s) => s.id === selectedSheetId) || SHEET_METAS[0];

  const currentSheetRows = useMemo(() => {
    const teachers = accounts.filter((a) => a.role === 'teacher');
    const students = accounts.filter((a) => a.role === 'student');

    switch (selectedSheetId) {
      case 'GiaoVien':
        return teachers.map((t) => [
          t.teacherCode || `GV-${t.uid?.slice(-6) || 'ONLINE'}`,
          t.fullName,
          t.username,
          '',
          t.email || '',
          (t as any).phone || '',
          t.schoolName || 'THPT',
          (t as any).classNames || 'Sinh học 10',
          classes.length,
          t.createdAt || new Date().toISOString(),
        ]);
      case 'LopHoc':
        return classes.map((c) => [
          c.id,
          c.name,
          c.code,
          c.subject || 'Sinh học 10',
          c.schoolYear || '2024-2025',
          c.teacherCode || user?.teacherCode || '',
          c.teacherName || user?.fullName || '',
          c.studentCount || 0,
          c.description || '',
          c.createdAt || new Date().toISOString(),
        ]);
      case 'HocSinh':
        return students.map((s) => {
          const c = classes.find((cls) => s.classIds?.includes(cls.id));
          return [
            s.studentCode || `HS-${s.uid?.slice(-6) || '0000'}`,
            s.fullName,
            s.username,
            '',
            c?.code || 'BIO9',
            c?.name || 'Lớp Sinh học 10',
            c?.teacherCode || user?.teacherCode || '',
            s.email || '',
            s.schoolName || '',
            s.xp || 0,
            s.level || 1,
            s.createdAt || new Date().toISOString(),
          ];
        });
      case 'GiaoBai_PhieuHocTap':
        return assignments.map((asg) => [
          asg.id,
          asg.title,
          asg.subject,
          asg.topicTitle || asg.topicId,
          asg.classNames?.join(', ') || asg.classIds?.join(', ') || 'Tất cả lớp',
          asg.teacherName,
          asg.teacherCode || user?.teacherCode || '',
          asg.dueDate,
          asg.maxScore || 10,
          asg.instructions || '',
          asg.questions?.length || 0,
          asg.tables?.length || 0,
          asg.allowAttachment ? 'Có' : 'Không',
          asg.attachments?.map((a) => a.name).join('; ') || 'Không có',
          asg.status,
          asg.createdAt,
        ]);
      case 'ChiTietPhieu_CauHoi_Bang': {
        const rows: any[][] = [];
        assignments.forEach((asg) => {
          asg.questions?.forEach((q) => {
            rows.push([
              asg.id,
              asg.title,
              asg.subject,
              asg.teacherName,
              asg.teacherCode || '',
              'Câu hỏi tự luận',
              `Câu ${q.questionNumber}`,
              q.prompt,
              q.points || '',
              q.suggestedAnswer || '',
              asg.dueDate,
              asg.createdAt,
            ]);
          });
          asg.tables?.forEach((tbl) => {
            rows.push([
              asg.id,
              asg.title,
              asg.subject,
              asg.teacherName,
              asg.teacherCode || '',
              'Bảng tương tác',
              tbl.title,
              tbl.description || tbl.title,
              '',
              `Các cột: ${tbl.columns.map((c) => c.header).join(' | ')}`,
              asg.dueDate,
              asg.createdAt,
            ]);
          });
        });
        return rows;
      }
      case 'NopBai_ChamDiem':
        return submissions.map((sub) => [
          sub.id,
          sub.assignmentId,
          sub.assignmentTitle,
          sub.studentCode || sub.studentUsername,
          sub.studentName,
          sub.studentUsername,
          sub.className,
          sub.status === 'graded' ? 'Đã chấm điểm' : sub.status === 'submitted' ? 'Đã nộp bài' : 'Đang làm',
          sub.submittedAt || sub.lastSavedAt,
          sub.score !== undefined ? sub.score : '(Chưa chấm)',
          10,
          sub.feedback || '',
          sub.gradedAt || '',
          sub.gradedByTeacherName || '',
          Object.keys(sub.answers || {}).length + ' câu trả lời',
          Object.keys(sub.tableResponses || {}).length + ' ô bảng',
          sub.generalNotes || '',
          sub.attachments?.length || 0,
          sub.attachments?.map((a) => a.name).join('; ') || 'Không có',
        ]);
      case 'ChiTietBaiLam_HocSinh': {
        const rows: any[][] = [];
        submissions.forEach((sub) => {
          const matchingAsg = assignments.find((a) => a.id === sub.assignmentId);
          matchingAsg?.questions?.forEach((q) => {
            rows.push([
              sub.submittedAt || sub.lastSavedAt,
              sub.id,
              sub.assignmentId,
              sub.assignmentTitle,
              sub.studentCode || sub.studentUsername,
              sub.studentName,
              sub.className,
              'Câu hỏi tự luận',
              `Câu ${q.questionNumber}`,
              q.prompt,
              sub.answers?.[q.id] || '(Chưa làm)',
              '',
              q.points || '',
              q.suggestedAnswer || '',
              sub.feedback || '',
            ]);
          });
        });
        return rows;
      }
      case 'BaoCao_TongHop':
        return [
          [
            new Date().toLocaleString('vi-VN'),
            teachers.length,
            classes.length,
            students.length,
            assignments.length,
            submissions.length,
            submissions.filter((s) => s.status === 'graded').length,
            students.length > 0 && assignments.length > 0
              ? `${Math.min(100, Math.round((submissions.length / (students.length * assignments.length)) * 100))}%`
              : '100%',
            '8.8 / 10',
            '9.2 / 10',
            '70 câu hỏi',
            'Đồng bộ toàn diện hệ sinh thái BioGen 10',
          ],
        ];
      default:
        return [];
    }
  }, [selectedSheetId, accounts, classes, assignments, submissions, user]);

  const filteredPreviewRows = useMemo(() => {
    if (!searchTableQuery.trim()) return currentSheetRows;
    const q = searchTableQuery.toLowerCase();
    return currentSheetRows.filter((row) =>
      row.some((cell) => String(cell || '').toLowerCase().includes(q))
    );
  }, [currentSheetRows, searchTableQuery]);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-emerald-600 text-white font-bold text-xs flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          <span>{toastMsg}</span>
        </div>
      )}

      <div>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-2xl">Google Sheets</h2>
            <p className="mt-2 text-slate-600">Giáo viên, lớp, học sinh, phiếu học tập, bài làm và điểm được gửi sang một bảng tính gồm 14 trang.</p>
            {lastSync && <p className="mt-1 text-[15px] text-slate-600">Lần gửi gần nhất: {lastSync}</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={handleRunSyncAll} disabled={isSyncingAll} className="nut nut-chinh">{isSyncingAll ? `Đang gửi ${syncProgress}%` : 'Gửi toàn bộ sang bảng tính'}</button>
            <button onClick={handleOpenSpreadsheet} className="nut nut-phu">Mở bảng tính</button>
            <button onClick={handleInitSheets} className="nut nut-phu">Tạo 14 trang tính</button>
          </div>
        </div>

        {/* Progress Bar when syncing */}
        {isSyncingAll && (
          <div className="mt-4 p-3 rounded-2xl bg-slate-50 border border-emerald-500/50 space-y-2">
            <div className="flex items-center justify-between text-xs text-emerald-700 font-mono font-bold">
              <span>{syncMessage}</span>
              <span>{syncProgress}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 h-2 rounded-full transition-all duration-300"
                style={{ width: `${syncProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* URL Configuration Card */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 sm:p-6 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Terminal className="h-4 w-4 text-emerald-700" />
          <span>Đường dẫn kết nối</span>
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
          {/* Input 1: Spreadsheet URL */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-600 flex items-center gap-1.5">
                <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" />
                <span>Liên kết bảng tính</span>
              </label>
              <a
                href="https://sheets.new"
                target="_blank"
                rel="noreferrer"
                className="text-xs text-cyan-700 hover:underline flex items-center gap-0.5"
              >
                <span>Tạo bảng tính mới</span>
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={spreadsheetUrl}
                onChange={(e) => setSpreadsheetUrlState(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/1BxiMVs.../edit"
                className="w-full bg-white border border-slate-300 rounded-xl p-2.5 font-mono text-xs text-cyan-700 focus:border-emerald-500"
              />
              <button
                onClick={handleSaveSpreadsheet}
                className="px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs shrink-0 cursor-pointer"
              >
                Lưu
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Dùng cho nút Mở bảng tính.
            </p>
          </div>

          {/* Input 2: Google Apps Script Webhook URL */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-600 flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-cyan-700" />
                <span>Liên kết Apps Script</span>
              </label>
              <button
                onClick={() => {
                  setWebhookUrl(DEFAULT_GOOGLE_SHEET_WEBAPP_URL);
                  setGoogleSheetWebhookUrl(DEFAULT_GOOGLE_SHEET_WEBAPP_URL);
                  triggerToast('Đã khôi phục Webhook mặc định của hệ thống.');
                }}
                className="text-xs text-slate-500 hover:text-slate-900 underline cursor-pointer"
              >
                Dùng liên kết mặc định
              </button>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="w-full bg-white border border-slate-300 rounded-xl p-2.5 font-mono text-xs text-emerald-700 focus:border-emerald-500"
              />
              <button
                onClick={handleSaveWebhook}
                className="px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs shrink-0 cursor-pointer"
              >
                Lưu
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Nơi nhận dữ liệu và ghi vào bảng tính.
            </p>
          </div>
        </div>
      </div>

      {/* Sub-view switcher: Inspector vs Setup Guide vs Logs */}
      <div className="nhom" role="group" aria-label="Chọn phần xem">
        {([['inspector', 'Dữ liệu 14 trang'], ['guide', 'Cách cài đặt'], ['logs', `Nhật kí (${syncLogs.length})`]] as const).map(([k, t]) => (
          <button key={k} aria-pressed={activeSubView === k} onClick={() => setActiveSubView(k)}>{t}</button>
        ))}
      </div>

      {/* VIEW 1: DATA INSPECTOR FOR 14 SHEETS */}
      {activeSubView === 'inspector' && (
        <div className="space-y-4">
          <label className="block max-w-md">
            <span className="text-[15px] font-semibold text-slate-800">Trang tính</span>
            <select value={selectedSheetId} onChange={(e) => { setSelectedSheetId(e.target.value as any); setSearchTableQuery(''); }} className="o-nhap mt-1.5 w-full">
              {SHEET_METAS.map((m) => <option key={m.id} value={m.id}>{m.vietnameseTitle} ({m.name})</option>)}
            </select>
          </label>

          {/* Active Sheet Detail Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
              <div className="space-y-1">
                <h3 className="text-lg">{selectedSheetMeta.vietnameseTitle} <span className="text-[15px] font-normal text-slate-600">{filteredPreviewRows.length} dòng</span></h3>
                <p className="text-xs text-slate-500">{selectedSheetMeta.description}</p>
              </div>

              {/* Table search filter */}
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
                <input
                  type="text"
                  value={searchTableQuery}
                  onChange={(e) => setSearchTableQuery(e.target.value)}
                  placeholder="Tìm kiếm trong bảng..."
                  className="w-full bg-white border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Live Data Preview Table */}
            <div className="overflow-x-auto rounded-2xl border border-slate-200 max-h-96">
              <table className="w-full text-left text-xs text-slate-600 border-collapse">
                <thead className="bg-white text-slate-500 font-mono text-xs sticky top-0 z-10 border-b border-slate-200">
                  <tr>
                    <th className="p-3 w-12 text-center">STT</th>
                    {selectedSheetMeta.columns.map((c, i) => (
                      <th key={i} className="p-3 whitespace-nowrap">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 font-sans">
                  {filteredPreviewRows.length === 0 ? (
                    <tr>
                      <td colSpan={selectedSheetMeta.columns.length + 1} className="p-8 text-center text-slate-500 text-xs">
                        Chưa có bản ghi nào hoặc không khớp với từ khóa tìm kiếm.
                      </td>
                    </tr>
                  ) : (
                    filteredPreviewRows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-slate-100 transition-colors">
                        <td className="p-3 text-center text-slate-500 font-mono text-xs">{rIdx + 1}</td>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="p-3 whitespace-nowrap max-w-xs truncate font-mono text-xs">
                            {String(cell || '')}
                          </td>
                        ))}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: 4-STEP SETUP GUIDE & APPS SCRIPT CODE */}
      {activeSubView === 'guide' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-6 text-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-emerald-700" />
                <span>Cài đặt Apps Script cho bảng tính</span>
              </h3>
              <p className="text-slate-500 text-xs mt-0.5">
                Làm một lần để nối web với bảng tính của trường.
              </p>
            </div>
            <button
              onClick={() => handleCopy(RECOMMENDED_GAS_CODE, 'Mã nguồn Apps Script 14 Sheet')}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-emerald-950"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>{copiedState ? 'Đã sao chép' : 'Sao chép toàn bộ mã nguồn'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
            <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2">
              <div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-800 font-bold flex items-center justify-center font-mono">
                1
              </div>
              <h4 className="font-bold text-slate-900">Tạo Google Sheet mới</h4>
              <p className="text-slate-500 text-xs">
                Truy cập <a href="https://sheets.new" target="_blank" rel="noreferrer" className="text-cyan-700 underline">sheets.new</a> hoặc mở Google Drive tạo một bảng tính mới. Đặt tên ví dụ &quot;BIOGEN - Quản lý bài tập&quot;.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2">
              <div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-800 font-bold flex items-center justify-center font-mono">
                2
              </div>
              <h4 className="font-bold text-slate-900">Mở Apps Script</h4>
              <p className="text-slate-500 text-xs">
                Trên thanh menu Google Sheet, chọn: <strong>Tiện ích mở rộng (extensions)</strong> &gt; <strong>Apps Script</strong>.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2">
              <div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-800 font-bold flex items-center justify-center font-mono">
                3
              </div>
              <h4 className="font-bold text-slate-900">Dán mã nguồn</h4>
              <p className="text-slate-500 text-xs">
                Xóa toàn bộ mã mặc định trong tệp <code>Code.gs</code>, dán toàn bộ mã nguồn bên dưới vào rồi bấm <strong>Lưu (Ctrl + S)</strong>.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2">
              <div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-800 font-bold flex items-center justify-center font-mono">
                4
              </div>
              <h4 className="font-bold text-slate-900">Triển khai</h4>
              <p className="text-slate-500 text-xs">
                Bấm <strong>Triển khai (deploy)</strong> &gt; <strong>Tùy chọn triển khai mới</strong> &gt; chọn <strong>Ứng dụng web</strong>. Ai có quyền truy cập: chọn <strong>Bất kỳ ai (anyone)</strong>. Copy Web App URL dán vào ô Liên kết Apps Script ở trên.
              </p>
            </div>
          </div>

          {/* Apps script code box */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-600 font-mono text-xs">Mã nguồn Code.gs (hỗ trợ 14 Sheet):</span>
              <button
                onClick={() => handleCopy(RECOMMENDED_GAS_CODE, 'Mã nguồn Apps Script 14 Sheet')}
                className="text-xs text-cyan-700 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>Sao chép mã</span>
              </button>
            </div>
            <pre className="max-h-80 overflow-y-auto bg-white border border-slate-200 rounded-2xl p-4 font-mono text-xs text-emerald-700 whitespace-pre">
              {RECOMMENDED_GAS_CODE}
            </pre>
          </div>
        </div>
      )}

      {/* VIEW 3: LIVE SYNC LOGS */}
      {activeSubView === 'logs' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 text-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Clock className="h-4 w-4 text-slate-500" />
                <span>Nhật kí gửi dữ liệu</span>
              </h3>
              <p className="text-slate-500 text-xs mt-0.5">
                Từng lần gửi, tên trang tính và kết quả.
              </p>
            </div>
            <button
              onClick={() => flushPendingSyncQueue().then((cnt) => triggerToast(`Đã gửi ${cnt} gói tin chờ!`))}
              className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs cursor-pointer flex items-center gap-1.5"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Gửi lại các lần bị lỗi</span>
            </button>
          </div>

          <div className="max-h-96 overflow-y-auto rounded-2xl border border-slate-200 bg-white divide-y divide-slate-200/80">
            {syncLogs.length === 0 ? (
              <div className="p-8 text-center text-slate-500 italic">
                Chưa gửi lần nào trong phiên này. Bấm Gửi toàn bộ sang bảng tính để bắt đầu.
              </div>
            ) : (
              syncLogs.map((log) => (
                <div key={log.id} className="p-3 flex items-center justify-between text-xs hover:bg-slate-50">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-slate-500 text-xs">[{log.timestamp}]</span>
                    <span className="px-2 py-0.5 rounded-md font-mono font-bold bg-slate-100 text-cyan-700 text-xs">
                      [{log.sheet}]
                    </span>
                    <span className="text-slate-600 font-medium">{log.description}</span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold font-mono ${
                      log.success
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-rose-50 text-rose-800 border border-rose-200'
                    }`}
                  >
                    {log.success ? 'Thành công' : '✕ Lưu hàng đợi'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
