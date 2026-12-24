import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { TopicKnowledgeContent, TOPICS_KNOWLEDGE_BASE } from '../../data/topicsKnowledgeData';
import {
  subscribeToTopicKnowledge,
  saveTopicKnowledgeToCloud,
  resetTopicKnowledgeToDefault,
  CloudTopicKnowledge,
} from '../../cloud/knowledgeService';
import { syncKnowledgeToGoogleSheet } from '../../services/googleSheetService';
import { formatBioFormula } from '../../utils/formulaFormatter';
import {
  Pencil,
  Check,
  RotateCcw,
  Plus,
  Trash2,
  Info,
  CheckCircle2,
  BookOpen,
  Cloud,
  X,
  Sparkles,
} from 'lucide-react';

interface TopicKnowledgeViewerProps {
  topicId: string;
  topicTitleVi: string;
}

export const TopicKnowledgeViewer: React.FC<TopicKnowledgeViewerProps> = ({
  topicId,
  topicTitleVi,
}) => {
  const { user } = useAuth();
  const duocSua = user?.role === 'teacher' || user?.role === 'admin';

  const [knowledgeData, setKnowledgeData] = useState<CloudTopicKnowledge>(() => {
    const fallback = TOPICS_KNOWLEDGE_BASE[topicId] || TOPICS_KNOWLEDGE_BASE['dna'];
    return { ...fallback, topicId };
  });

  // Edit Mode state
  const [isEditing, setIsEditing] = useState(false);
  const [draftSections, setDraftSections] = useState<TopicKnowledgeContent['sections']>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  // Subscribe to real-time Cloud updates so students get the latest edits instantly
  useEffect(() => {
    setIsEditing(false);
    const unsubscribe = subscribeToTopicKnowledge(topicId, (updated) => {
      setKnowledgeData(updated);
    });
    return () => unsubscribe();
  }, [topicId]);

  const handleStartEdit = () => {
    // Deep clone current sections into draft
    setDraftSections(JSON.parse(JSON.stringify(knowledgeData.sections || [])));
    setIsEditing(true);
    setSaveSuccessMsg(null);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setDraftSections([]);
  };

  const handleSaveToCloud = async () => {
    if (draftSections.length === 0) {
      alert('Vui lòng thêm ít nhất một phần kiến thức!');
      return;
    }

    setIsSaving(true);
    try {
      const payload: TopicKnowledgeContent = {
        topicId,
        sections: draftSections,
      };

      await saveTopicKnowledgeToCloud(payload, {
        uid: user?.uid || 'teacher',
        fullName: user?.fullName || 'Giáo viên',
      });

      // Synchronize customized standard knowledge to Google Sheet
      syncKnowledgeToGoogleSheet({
        teacherCode: user?.teacherCode || 'GV-ONLINE',
        teacherName: user?.fullName || 'Giáo viên',
        topicId,
        topicTitle: topicTitleVi,
        sectionCount: draftSections.length,
        summary: draftSections.map(s => s.heading).join('; '),
        updatedAt: new Date().toISOString(),
      }).catch(err => console.warn('Could not sync knowledge to Google Sheet:', err));

      setIsEditing(false);
      setSaveSuccessMsg('Đã lưu. Học sinh sẽ thấy nội dung mới.');
      setTimeout(() => setSaveSuccessMsg(null), 5000);
    } catch (err) {
      console.error('Lỗi khi lưu kiến thức lên Cloud:', err);
      alert('Máy chủ chưa nhận được. Nội dung tạm lưu trên máy này, thầy cô thử lưu lại sau.');
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetDefault = async () => {
    if (window.confirm('Thầy/Cô có chắc chắn muốn khôi phục về nội dung gốc SGK ban đầu? Mọi tùy chỉnh trước đó sẽ bị hoàn tác.')) {
      setIsSaving(true);
      try {
        await resetTopicKnowledgeToDefault(topicId);
        const fallback = TOPICS_KNOWLEDGE_BASE[topicId] || TOPICS_KNOWLEDGE_BASE['dna'];
        setKnowledgeData({ ...fallback, topicId });
        setIsEditing(false);
        setSaveSuccessMsg('Đã khôi phục nội dung chuẩn SGK thành công.');
        setTimeout(() => setSaveSuccessMsg(null), 4000);
      } catch (e) {
        console.warn(e);
      } finally {
        setIsSaving(false);
      }
    }
  };

  // Section manipulation helpers
  const handleUpdateHeading = (idx: number, heading: string) => {
    const copy = [...draftSections];
    copy[idx].heading = heading;
    setDraftSections(copy);
  };

  const handleUpdateParagraphsText = (idx: number, text: string) => {
    const copy = [...draftSections];
    const paras = text.split('\n\n').map(p => p.trim()).filter(Boolean);
    copy[idx].paragraphs = paras.length > 0 ? paras : undefined;
    setDraftSections(copy);
  };

  const handleUpdateBulletPointsText = (idx: number, text: string) => {
    const copy = [...draftSections];
    const bullets = text.split('\n').map(b => b.trim()).filter(Boolean);
    copy[idx].bulletPoints = bullets.length > 0 ? bullets : undefined;
    setDraftSections(copy);
  };

  const handleUpdateHighlightBox = (idx: number, text: string) => {
    const copy = [...draftSections];
    copy[idx].highlightBox = text.trim() ? text.trim() : undefined;
    setDraftSections(copy);
  };

  const handleUpdateFormulaBox = (idx: number, title: string, formulasText: string) => {
    const copy = [...draftSections];
    const formulas = formulasText.split('\n').map(f => f.trim()).filter(Boolean);
    if (formulas.length > 0 || title.trim()) {
      copy[idx].formulaBox = {
        title: title.trim() || 'Hệ thống công thức trọng tâm',
        formulas,
      };
    } else {
      copy[idx].formulaBox = undefined;
    }
    setDraftSections(copy);
  };

  const handleAddSection = () => {
    setDraftSections(prev => [
      ...prev,
      {
        heading: `${prev.length + 1}. Tiêu đề phần kiến thức mới`,
        paragraphs: ['Nội dung lý thuyết trọng tâm...'],
        bulletPoints: ['Ý chính 1', 'Ý chính 2'],
      },
    ]);
  };

  const handleDeleteSection = (idx: number) => {
    if (window.confirm('Thầy/Cô có chắc chắn muốn xóa phần kiến thức này?')) {
      setDraftSections(prev => prev.filter((_, i) => i !== idx));
    }
  };

  return (
    <div className="space-y-6">
      {/* Chỉ giáo viên và quản trị thấy nút sửa; học sinh chỉ đọc */}
      {duocSua && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 p-3">
          <p className="min-w-0 flex-1 px-1 text-[15px] text-slate-700">
            {isEditing ? 'Đang sửa. Học sinh chỉ thấy nội dung mới sau khi thầy cô lưu.'
              : knowledgeData.updatedAt ? `Nội dung đã được ${knowledgeData.lastUpdatedByName || 'giáo viên'} chỉnh sửa.` : 'Nội dung gốc theo SGK.'}
          </p>
          {!isEditing ? <button onClick={handleStartEdit} className="nut nut-phu">Sửa nội dung</button> : (
            <>
              <button onClick={handleResetDefault} disabled={isSaving} className="nut nut-phu">Về bản gốc SGK</button>
              <button onClick={handleCancelEdit} disabled={isSaving} className="nut nut-phu">Bỏ thay đổi</button>
              <button onClick={handleSaveToCloud} disabled={isSaving} className="nut nut-chinh">{isSaving ? 'Đang lưu…' : 'Lưu cho học sinh'}</button>
            </>
          )}
        </div>
      )}

      {saveSuccessMsg && <p role="status" className="rounded-xl bg-teal-50 p-4 font-medium text-teal-900">{saveSuccessMsg}</p>}

      {!isEditing && (
        <article className="max-w-[44rem] space-y-10 text-[17px] leading-[1.75] text-slate-800">
          {knowledgeData.sections.map((sec, idx) => (
            <section key={idx}>
              <h2 className="text-xl leading-snug tracking-tight sm:text-2xl sm:leading-snug">{formatBioFormula(sec.heading)}</h2>
              {sec.paragraphs?.map((p, k) => <p key={k} className="mt-3">{formatBioFormula(p)}</p>)}
              {sec.bulletPoints && (
                <ul className="mt-3 list-disc space-y-2 pl-6 marker:text-teal-600">
                  {sec.bulletPoints.map((bp, k) => <li key={k} className="pl-1">{formatBioFormula(bp)}</li>)}
                </ul>
              )}
              {sec.formulaBox && (
                <div className="khay mt-5 p-5">
                  <p className="font-semibold text-slate-900">{formatBioFormula(sec.formulaBox.title)}</p>
                  <ul className="mt-2 space-y-1.5">{sec.formulaBox.formulas.map((f, k) => <li key={k} className="font-medium text-slate-900">{formatBioFormula(f)}</li>)}</ul>
                </div>
              )}
              {sec.highlightBox && <p className="mt-5 rounded-xl bg-teal-50 px-5 py-4 text-teal-950">{formatBioFormula(sec.highlightBox)}</p>}
            </section>
          ))}
        </article>
      )}

      {/* EDIT MODE: Teacher Interactive Live Editor */}
      {isEditing && (
        <div className="rounded-xl border-2 border-purple-300 bg-purple-50/30 p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-purple-200">
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-purple-700 tracking-wider flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-purple-600" />
                CHẾ ĐỘ BIÊN TẬP NỘI DUNG ONLINE (DÀNH CHO GIÁO VIÊN)
              </span>
              <p className="text-xs text-slate-600">
                Thầy/Cô có thể chỉnh sửa tiêu đề, đoạn văn, danh sách ý chính và hệ thống công thức sao cho phù hợp nhất với năng lực học sinh lớp mình.
              </p>
            </div>
            <button
              onClick={handleAddSection}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Thêm mục mới</span>
            </button>
          </div>

          <div className="space-y-6">
            {draftSections.map((sec, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-white border border-purple-200 space-y-4 relative"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1">
                    <label className="block text-xs font-bold text-slate-500 tracking-wider mb-1">
                      Tiêu đề Mục #{idx + 1}
                    </label>
                    <input
                      type="text"
                      value={sec.heading}
                      onChange={e => handleUpdateHeading(idx, e.target.value)}
                      placeholder="ví dụ: 1. Tính chất hóa học & nguyên tắc đa phân..."
                      className="w-full px-3 py-2 text-sm font-bold text-slate-900 bg-slate-50 border border-slate-300 rounded-xl focus:border-purple-500 focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteSection(idx)}
                    className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-all self-end"
                    title="Xóa mục này"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Paragraphs */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 tracking-wider mb-1">
                    Đoạn văn lý thuyết (Cách nhau 2 lần xuống dòng để tạo đoạn mới)
                  </label>
                  <textarea
                    value={sec.paragraphs ? sec.paragraphs.join('\n\n') : ''}
                    onChange={e => handleUpdateParagraphsText(idx, e.target.value)}
                    placeholder="Nhập nội dung đoạn văn..."
                    rows={3}
                    className="w-full p-3 text-xs leading-relaxed text-slate-800 bg-slate-50 border border-slate-300 rounded-xl focus:border-purple-500 focus:outline-none"
                  />
                </div>

                {/* Bullet Points */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 tracking-wider mb-1">
                    Các ý chính / Gạch đầu dòng (Mỗi dòng một ý)
                  </label>
                  <textarea
                    value={sec.bulletPoints ? sec.bulletPoints.join('\n') : ''}
                    onChange={e => handleUpdateBulletPointsText(idx, e.target.value)}
                    placeholder="Ý gạch đầu dòng 1&#10;Ý gạch đầu dòng 2..."
                    rows={3}
                    className="w-full p-3 text-xs leading-relaxed text-slate-800 bg-slate-50 border border-slate-300 rounded-xl focus:border-purple-500 focus:outline-none"
                  />
                </div>

                {/* Formula Box (Optional) */}
                <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200/80 space-y-2.5">
                  <label className="block text-xs font-bold text-amber-800 tracking-wider">
                    Hệ thống Công thức (Tùy chọn)
                  </label>
                  <input
                    type="text"
                    value={sec.formulaBox?.title || ''}
                    onChange={e => handleUpdateFormulaBox(idx, e.target.value, sec.formulaBox?.formulas?.join('\n') || '')}
                    placeholder="Tiêu đề hộp công thức (ví dụ: Hệ thống công thức toán sinh DNA)..."
                    className="w-full px-3 py-1.5 text-xs font-bold text-amber-900 bg-white border border-amber-300 rounded-lg focus:outline-none"
                  />
                  <textarea
                    value={sec.formulaBox?.formulas ? sec.formulaBox.formulas.join('\n') : ''}
                    onChange={e => handleUpdateFormulaBox(idx, sec.formulaBox?.title || '', e.target.value)}
                    placeholder="Mỗi dòng một công thức, ví dụ:&#10;N = 2A + 2G&#10;L = (N / 2) × 3,4 Å"
                    rows={3}
                    className="w-full p-2.5 text-xs font-mono font-bold text-amber-950 bg-white border border-amber-300 rounded-lg focus:outline-none leading-relaxed"
                  />
                </div>

                {/* Highlight Box (Optional) */}
                <div className="p-4 rounded-xl bg-sky-50/60 border border-sky-200/80 space-y-2">
                  <label className="block text-xs font-bold text-sky-800 tracking-wider">
                    Hộp lưu ý trọng tâm / Ghi chú đặc biệt (Tùy chọn)
                  </label>
                  <textarea
                    value={sec.highlightBox || ''}
                    onChange={e => handleUpdateHighlightBox(idx, e.target.value)}
                    placeholder="Ghi chú quan trọng cần nhấn mạnh với học sinh..."
                    rows={2}
                    className="w-full p-2.5 text-xs text-sky-950 bg-white border border-sky-300 rounded-lg focus:outline-none leading-relaxed"
                  />
                </div>
              </div>
            ))}

            {/* Add Section Button Bottom */}
            <button
              type="button"
              onClick={handleAddSection}
              className="w-full py-3 border-2 border-dashed border-purple-300 hover:border-purple-500 rounded-2xl text-purple-700 hover:text-purple-900 text-xs font-bold flex items-center justify-center gap-1.5 bg-white transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>+ Thêm một phần kiến thức mới vào chuyên đề</span>
            </button>

            {/* Bottom Save Bar */}
            <div className="pt-4 border-t border-purple-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs text-slate-500 italic">
                * Bấm &quot;Lưu &amp; Xuất bản Online&quot; để cập nhật ngay lập tức cho toàn bộ học sinh trên mọi thiết bị.
              </span>
              <div className="flex items-center gap-2 self-end sm:self-center">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={isSaving}
                  className="px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition-all"
                >
                  Hủy bỏ
                </button>
                <button
                  type="button"
                  onClick={handleSaveToCloud}
                  disabled={isSaving}
                  className="px-6 py-2.5 bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isSaving ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Đang lưu…</span>
                    </>
                  ) : (
                    <>
                      <Cloud className="h-4 w-4" />
                      <span>Lưu cho học sinh xem</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
