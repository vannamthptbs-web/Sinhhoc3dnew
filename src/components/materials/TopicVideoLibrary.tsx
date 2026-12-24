import React, { useState, useEffect } from 'react';
import {
  Video,
  Play,
  Plus,
  ExternalLink,
  Copy,
  Check,
  Trash2,
  Clock,
  User,
  Share2,
  HelpCircle,
  Info,
  Sparkles,
  X,
  AlertCircle,
  Eye,
  CheckCircle2,
  ChevronRight,
  Maximize2,
  Cloud,
} from 'lucide-react';
import {
  subscribeToTopicVideos,
  saveVideoToCloud,
  deleteVideoFromCloud
} from '../../cloud/videoService';
import { syncVideoToGoogleSheet } from '../../services/googleSheetService';

export interface TopicVideoItem {
  id: string;
  topicId: string;
  title: string;
  description: string;
  shareUrl: string;
  embedUrl: string;
  provider: 'gdrive' | 'youtube' | 'direct';
  durationMinutes: number;
  authorName: string;
  gradeLevel: string;
  createdAt: string;
  viewsCount: number;
  keyTimestamps?: { time: string; label: string }[];
  isCustom?: boolean;
}

export interface ParsedVideoInfo {
  provider: 'gdrive' | 'youtube' | 'direct';
  embedUrl: string;
  originalUrl: string;
  fileId?: string;
  isValid: boolean;
  errorMessage?: string;
}

export function parseVideoShareUrl(url: string): ParsedVideoInfo {
  const trimmed = url.trim();
  if (!trimmed) {
    return {
      provider: 'gdrive',
      embedUrl: '',
      originalUrl: '',
      isValid: false,
      errorMessage: 'Vui lòng nhập đường liên kết'
    };
  }

  // 1. Google Drive: /file/d/FILE_ID/
  const gdriveRegex1 = /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/;
  const match1 = trimmed.match(gdriveRegex1);
  if (match1 && match1[1]) {
    const fileId = match1[1];
    return {
      provider: 'gdrive',
      fileId,
      embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
      originalUrl: trimmed,
      isValid: true
    };
  }

  // 2. Google Drive: id=FILE_ID
  const gdriveRegex2 = /drive\.google\.com\/(?:open|uc)\?(?:.*&)?id=([a-zA-Z0-9_-]+)/;
  const match2 = trimmed.match(gdriveRegex2);
  if (match2 && match2[1]) {
    const fileId = match2[1];
    return {
      provider: 'gdrive',
      fileId,
      embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
      originalUrl: trimmed,
      isValid: true
    };
  }

  // 3. YouTube: watch?v=ID or youtu.be/ID or embed/ID
  const ytMatch = trimmed.match(/(?:youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/);
  if (ytMatch && ytMatch[1]) {
    const ytId = ytMatch[1];
    return {
      provider: 'youtube',
      fileId: ytId,
      embedUrl: `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0`,
      originalUrl: trimmed,
      isValid: true
    };
  }

  // 4. Direct video URL (.mp4, .webm)
  if (trimmed.endsWith('.mp4') || trimmed.endsWith('.webm') || trimmed.endsWith('.ogg')) {
    return {
      provider: 'direct',
      embedUrl: trimmed,
      originalUrl: trimmed,
      isValid: true
    };
  }

  // 5. Fallback for generic drive.google.com links
  if (trimmed.includes('drive.google.com')) {
    const cleanPreview = trimmed.replace(/\/view(\?.*)?$/, '/preview');
    return {
      provider: 'gdrive',
      embedUrl: cleanPreview,
      originalUrl: trimmed,
      isValid: true
    };
  }

  return {
    provider: 'gdrive',
    embedUrl: trimmed,
    originalUrl: trimmed,
    isValid: false,
    errorMessage: 'Định dạng chưa chính xác. Vui lòng dán link chia sẻ từ Google Drive hoặc YouTube.'
  };
}

// Không có video mẫu: giáo viên tự thêm link YouTube / Google Drive cho từng bài.
const DEFAULT_TOPIC_VIDEOS: Record<string, TopicVideoItem[]> = {};

interface TopicVideoLibraryProps {
  topicId: string;
  topicTitle: string;
  userRole?: 'teacher' | 'student' | 'admin';
  userName?: string;
  onNavigateTo3D?: () => void;
}

export const TopicVideoLibrary: React.FC<TopicVideoLibraryProps> = ({
  topicId,
  topicTitle,
  userRole,
  userName = 'Giáo viên',
  onNavigateTo3D
}) => {
  const storageKey = `biogen10_topic_videos_${topicId}`;

  // Load custom videos from localStorage or fallback to defaults
  const [videos, setVideos] = useState<TopicVideoItem[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Error loading saved videos', e);
    }
    return DEFAULT_TOPIC_VIDEOS[topicId] || [];
  });

  // Save to localStorage when videos change
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(videos));
    } catch (e) {
      console.error('Error saving videos to localStorage', e);
    }
  }, [videos, storageKey]);

  // Cloud Database state
  const [cloudSynced, setCloudSynced] = useState<boolean>(true);
  const [isSavingCloud, setIsSavingCloud] = useState<boolean>(false);

  // Đồng bộ qua máy chủ (Turso)
  // When teacher adds a video, all students on any device / Vercel link receive it immediately
  useEffect(() => {
    const defaultList = DEFAULT_TOPIC_VIDEOS[topicId] || [];

    const unsubscribe = subscribeToTopicVideos(
      topicId,
      (cloudVideos) => {
        if (cloudVideos && cloudVideos.length > 0) {
          // Merge cloud videos with default presets (cloud videos take precedence)
          const cloudIds = new Set(cloudVideos.map(v => v.id));
          const merged = [
            ...cloudVideos,
            ...defaultList.filter(v => !cloudIds.has(v.id))
          ];
          setVideos(merged);
        }
        setCloudSynced(true);
      },
      (error) => {
        console.warn('Real-time cloud sync notice, fallback to local storage:', error);
        setCloudSynced(false);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [topicId]);

  // Active video player modal state
  const [activeVideo, setActiveVideo] = useState<TopicVideoItem | null>(null);

  // Add Video Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [inputUrl, setInputUrl] = useState('');
  const [inputTitle, setInputTitle] = useState('');
  const [inputDescription, setInputDescription] = useState('');
  const [inputDuration, setInputDuration] = useState('12');
  const [inputAuthor, setInputAuthor] = useState(userName || 'Thầy/Cô giáo');
  const [inputTimestamps, setInputTimestamps] = useState('');
  const [parsedPreview, setParsedPreview] = useState<ParsedVideoInfo | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const duocSua = userRole === 'teacher' || userRole === 'admin';

  // Re-parse URL whenever input changes
  useEffect(() => {
    if (!inputUrl.trim()) {
      setParsedPreview(null);
      return;
    }
    const res = parseVideoShareUrl(inputUrl);
    setParsedPreview(res);
  }, [inputUrl]);

  const handleOpenAddModal = () => {
    setInputUrl('');
    setInputTitle('');
    setInputDescription('');
    setInputDuration('15');
    setInputAuthor(userName || 'Giáo viên bộ môn');
    setInputTimestamps('');
    setParsedPreview(null);
    setIsAddModalOpen(true);
  };

  const handleSaveVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parsedPreview || !parsedPreview.isValid) {
      alert('Vui lòng nhập đường liên kết video Google Drive hoặc YouTube hợp lệ!');
      return;
    }
    if (!inputTitle.trim()) {
      alert('Vui lòng nhập tiêu đề cho video bài giảng!');
      return;
    }

    // Parse timestamps if provided (format: "02:15 - Nội dung")
    const timestamps = inputTimestamps
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .map(line => {
        const parts = line.split('-');
        if (parts.length >= 2) {
          return { time: parts[0].trim(), label: parts.slice(1).join('-').trim() };
        }
        return { time: '00:00', label: line };
      });

    const newVideo: TopicVideoItem = {
      id: 'vid_' + Date.now(),
      topicId,
      title: inputTitle.trim(),
      description: inputDescription.trim() || `Video bài giảng điện tử chủ đề ${topicTitle} chia sẻ từ Google Drive của giáo viên.`,
      shareUrl: parsedPreview.originalUrl,
      embedUrl: parsedPreview.embedUrl,
      provider: parsedPreview.provider,
      durationMinutes: parseInt(inputDuration, 10) || 12,
      authorName: inputAuthor.trim() || 'Giáo viên',
      gradeLevel: 'Sinh học 10',
      createdAt: new Date().toISOString().split('T')[0],
      viewsCount: 1,
      keyTimestamps: timestamps.length > 0 ? timestamps : undefined,
      isCustom: true
    };

    setIsSavingCloud(true);
    // 1. Optimistic local update
    setVideos(prev => [newVideo, ...prev.filter(v => v.id !== newVideo.id)]);
    setIsAddModalOpen(false);

    // 2. Persist to Firestore Cloud Database (syncs across all devices and Vercel)
    try {
      await saveVideoToCloud(newVideo);
      setCloudSynced(true);
      // Auto-sync video lecture to Google Sheet (Sheet: VideoBaiGiang)
      syncVideoToGoogleSheet({
        videoId: newVideo.id,
        topicId: newVideo.topicId,
        topicTitle: topicTitle || newVideo.topicId,
        title: newVideo.title,
        description: newVideo.description || '',
        shareUrl: newVideo.shareUrl,
        embedUrl: newVideo.embedUrl,
        provider: newVideo.provider,
        durationMinutes: newVideo.durationMinutes,
        authorName: newVideo.authorName,
        authorCode: 'GV-ONLINE',
        gradeLevel: newVideo.gradeLevel || 'Lớp 10',
        createdAt: newVideo.createdAt,
      }).catch(err => console.warn('Could not sync video to Google Sheet:', err));
    } catch (err) {
      console.warn('Saved locally, cloud sync pending:', err);
    } finally {
      setIsSavingCloud(false);
    }
  };

  const handleDeleteVideo = async (id: string, title: string) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa video "${title}" khỏi Kho học liệu không?`)) {
      setVideos(prev => prev.filter(v => v.id !== id));
      if (activeVideo?.id === id) {
        setActiveVideo(null);
      }
      try {
        await deleteVideoFromCloud(id);
      } catch (err) {
        console.warn('Could not delete from cloud:', err);
      }
    }
  };

  const handleCopyShareLink = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="space-y-6">
      {duocSua && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border border-slate-200 p-4">
          <p className="min-w-0 flex-1 basis-72 text-[15px] text-slate-700">
            Tải video lên Google Drive, đặt quyền “Bất kỳ ai có đường liên kết đều có thể xem”, rồi dán liên kết vào đây. Học sinh xem ngay trong bài.
          </p>
          <button onClick={handleOpenAddModal} className="nut nut-chinh">Thêm video</button>
        </div>
      )}

      {videos.length === 0 ? (
        <div className="khay px-6 py-12">
          <h2 className="text-xl">Bài này chưa có video</h2>
          <p className="mt-2 max-w-prose text-slate-600">{duocSua ? 'Thêm video đầu tiên bằng nút ở trên.' : 'Khi giáo viên thêm video, em sẽ xem được ở đây. Trong lúc đó, mục Mô hình 3D và Kiến thức đã có đủ nội dung bài.'}</p>
        </div>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {videos.map(vid => (
            <li key={vid.id}>
              <button onClick={() => setActiveVideo(vid)} className="group flex aspect-video w-full items-center justify-center rounded-xl bg-teal-900 text-white hover:bg-teal-800" aria-label={`Xem video ${vid.title}`}>
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-teal-800"><Play className="ml-1 h-7 w-7 fill-current" /></span>
              </button>
              <h3 className="mt-3 leading-snug">{vid.title}</h3>
              {vid.description && <p className="mt-1 line-clamp-2 text-[15px] text-slate-600">{vid.description}</p>}
              <p className="mt-1 text-sm text-slate-600">{vid.authorName}{vid.durationMinutes ? `, ${vid.durationMinutes} phút` : ''}</p>
              <div className="mt-2 flex items-center gap-4 text-[15px]">
                <a href={vid.shareUrl} target="_blank" rel="noopener noreferrer" className="lien-ket">Mở trên {vid.provider === 'gdrive' ? 'Google Drive' : vid.provider === 'youtube' ? 'YouTube' : 'tab mới'}</a>
                {duocSua && <button onClick={() => handleDeleteVideo(vid.id, vid.title)} className="font-semibold text-rose-700 hover:underline underline-offset-4">Xoá</button>}
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* ============================================================== */}
      {/* 1. IN-APP VIDEO PLAYER MODAL (XEM TRỰC TIẾP VIDEO TRÊN APP) */}
      {/* ============================================================== */}
      {activeVideo && (
        <div className="fixed inset-0 z-50 flex overflow-y-auto *:m-auto p-3 sm:p-5 bg-teal-50 animate-in fade-in duration-200">
          <div className="relative w-full max-w-5xl max-h-[94vh] bg-white border border-slate-300/80 rounded-xl flex flex-col overflow-hidden text-slate-900">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-3.5 sm:p-4 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2.5 min-w-0 pr-3">
                <div className="p-2 rounded-xl bg-sky-500/20 text-sky-700 shrink-0">
                  <Video className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                    {activeVideo.title}
                  </h4>
                  <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                    <span>Đăng bởi: {activeVideo.authorName}</span>
                    <span>•</span>
                    <span className="text-sky-700 font-mono">
                      {activeVideo.provider === 'gdrive' ? 'Google Drive Player' : 'YouTube Player'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Close Button & Actions */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => handleCopyShareLink(activeVideo.shareUrl)}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold flex items-center gap-1 transition-colors"
                  title="Sao chép link chia sẻ"
                >
                  {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                  <span className="hidden sm:inline">{copiedLink ? 'Đã chép' : 'Sao chép link'}</span>
                </button>

                <a
                  href={activeVideo.shareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition-colors"
                  title="Mở trong tab mới"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>

                <button
                  onClick={() => setActiveVideo(null)}
                  className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition-colors"
                  title="Đóng video"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Modal Body: Embedded Video Player + Sidebar */}
            <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-0">
              {/* Left / Top: Responsive 16:9 Video Player Frame */}
              <div className="lg:col-span-8 bg-black flex items-center justify-center min-h-[320px] sm:min-h-[420px] relative">
                <iframe
                  src={activeVideo.embedUrl}
                  className="w-full h-full min-h-[320px] sm:min-h-[440px] border-0"
                  allow="autoplay; encrypted-media; fullscreen"
                  allowFullScreen
                  title={activeVideo.title}
                />
              </div>

              {/* Right: Notes, Timestamps & Interactive 3D Link */}
              <div className="lg:col-span-4 p-4 sm:p-5 bg-slate-50 border-t lg:border-t-0 lg:border-l border-slate-200 space-y-4 text-xs">
                {/* Topic context */}
                <div className="p-3 rounded-2xl bg-white border border-slate-200 space-y-1">
                  <span className="text-xs text-sky-700 font-mono tracking-wider block font-bold">
                    Chủ đề bài học
                  </span>
                  <p className="font-bold text-slate-900 text-xs">{topicTitle}</p>
                  <p className="text-slate-500 text-xs leading-relaxed">
                    {activeVideo.description}
                  </p>
                </div>

                {/* Key Timestamps (Mốc thời gian quan trọng) */}
                {activeVideo.keyTimestamps && activeVideo.keyTimestamps.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5 font-mono">
                      <Clock className="h-3.5 w-3.5 text-sky-700" />
                      <span>Mốc thời gian trọng tâm:</span>
                    </span>
                    <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                      {activeVideo.keyTimestamps.map((ts, idx) => (
                        <div
                          key={idx}
                          className="p-2 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-2 text-xs text-slate-600 hover:border-sky-500/40 transition-colors"
                        >
                          <span className="font-mono font-bold text-sky-700 bg-sky-500/10 px-1.5 py-0.5 rounded-md border border-sky-400/20 shrink-0">
                            {ts.time}
                          </span>
                          <span className="leading-snug">{ts.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Link to 3D Simulation */}
                {onNavigateTo3D && (
                  <button
                    onClick={() => {
                      setActiveVideo(null);
                      onNavigateTo3D();
                    }}
                    className="w-full p-3 rounded-2xl bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-bold flex items-center justify-between transition-all"
                  >
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4" />
                      <span>Mở mô hình 3D thực hành</span>
                    </div>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                )}

                {/* Drive Sharing Hint */}
                <div className="p-3 rounded-xl bg-white border border-slate-200/80 text-xs text-slate-500 space-y-1">
                  <div className="flex items-center gap-1.5 text-amber-700 font-bold">
                    <HelpCircle className="h-3.5 w-3.5" />
                    <span>Lưu ý về quyền xem:</span>
                  </div>
                  <p className="leading-relaxed">
                    Video được phát trực tiếp từ Google Drive của giáo viên. Nếu video báo lỗi quyền truy cập, vui lòng liên hệ giáo viên mở quyền <em>&quot;Bất kỳ ai có liên kết đều có thể xem&quot;</em>.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. MODAL THÊM VIDEO MỚI TỪ GOOGLE DRIVE CHO GIÁO VIÊN */}
      {/* ============================================================== */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex overflow-y-auto *:m-auto p-3 sm:p-4 bg-teal-50 animate-in fade-in duration-200">
          <div className="w-full max-w-xl max-h-[92vh] bg-white border border-sky-100 rounded-xl p-5 sm:p-6 flex flex-col overflow-hidden text-slate-800 space-y-4">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-2xl bg-sky-50 text-sky-600">
                  <Plus className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">
                    Thêm video bài giảng
                  </h4>
                  <p className="text-xs text-slate-600">
                    {topicTitle}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-500 hover:text-slate-700 p-1 rounded-lg"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveVideo} className="flex-1 overflow-y-auto space-y-3.5 text-xs pr-1">
              {/* Step Guide Banner */}
              <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-100 space-y-2 text-sky-900">
                <div className="flex items-center justify-between">
                  <span className="font-bold flex items-center gap-1.5 text-xs text-sky-800">
                    <CheckCircle2 className="h-4 w-4 text-sky-600" />
                    Hướng dẫn lấy link chia sẻ trên Google Drive:
                  </span>
                </div>
                <ol className="list-decimal pl-4 space-y-0.5 text-xs text-slate-600">
                  <li>Tải video bài giảng lên Google Drive của thầy/cô (không tốn dung lượng máy chủ).</li>
                  <li>Chuột phải vào video ➔ chọn <strong>Chia sẻ (share)</strong>.</li>
                  <li>Chuyển quyền truy cập chung thành: <strong>&quot;Bất kỳ ai có đường liên kết đều có thể xem&quot;</strong>.</li>
                  <li>Bấm <strong>Sao chép đường liên kết</strong> và dán vào ô dưới đây.</li>
                </ol>
              </div>

              {/* URL Input */}
              <div className="space-y-1">
                <label className="block text-slate-800 font-bold">
                  Đường liên kết chia sẻ từ Google Drive (hoặc YouTube) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="url"
                  value={inputUrl}
                  onChange={e => setInputUrl(e.target.value)}
                  placeholder="https://drive.google.com/file/d/1A2B3C.../view?usp=sharing"
                  className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2 text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none font-mono text-xs"
                  required
                />
                {parsedPreview && (
                  <div className={`flex items-center gap-1.5 text-xs font-bold ${parsedPreview.isValid ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {parsedPreview.isValid ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Đã nhận diện: {parsedPreview.provider === 'gdrive' ? 'Video Google Drive hợp lệ' : 'Video YouTube hợp lệ'}</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-3.5 w-3.5" />
                        <span>{parsedPreview.errorMessage}</span>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Title Input */}
              <div className="space-y-1">
                <label className="block text-slate-800 font-bold">
                  Tiêu đề video bài giảng <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={inputTitle}
                  onChange={e => setInputTitle(e.target.value)}
                  placeholder="Ví dụ: Bài giảng chi tiết các kỳ nguyên phân & giảm phân"
                  className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2 text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none font-medium text-xs"
                  required
                />
              </div>

              {/* Two columns: Duration & Author */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-slate-800 font-bold">Thời lượng ước tính (phút)</label>
                  <input
                    type="number"
                    min="1"
                    max="180"
                    value={inputDuration}
                    onChange={e => setInputDuration(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2 text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-slate-800 font-bold">Giáo viên phụ trách / tổ bộ môn</label>
                  <input
                    type="text"
                    value={inputAuthor}
                    onChange={e => setInputAuthor(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2 text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none text-xs"
                  />
                </div>
              </div>

              {/* Description Input */}
              <div className="space-y-1">
                <label className="block text-slate-800 font-bold">
                  Mô tả bài giảng &amp; Lưu ý cho học sinh
                </label>
                <textarea
                  rows={2}
                  value={inputDescription}
                  onChange={e => setInputDescription(e.target.value)}
                  placeholder="Học sinh chú ý theo dõi giai đoạn phân ly NST ở phút thứ 05:00..."
                  className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2 text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none text-xs resize-none"
                />
              </div>

              {/* Key Timestamps (Optional) */}
              <div className="space-y-1">
                <label className="block text-slate-800 font-bold">
                  Các mốc thời gian quan trọng (tùy chọn - mỗi dòng một mốc dạng: <code>02:30 - Tên mốc</code>)
                </label>
                <textarea
                  rows={2}
                  value={inputTimestamps}
                  onChange={e => setInputTimestamps(e.target.value)}
                  placeholder="01:15 - Kì đầu&#10;04:30 - Kì giữa&#10;08:00 - Kì sau"
                  className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2 text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none font-mono text-xs resize-none"
                />
              </div>

              {/* Live Preview If URL is valid */}
              {parsedPreview && parsedPreview.isValid && (
                <div className="p-3 rounded-2xl bg-white text-slate-900 space-y-2 border border-slate-200">
                  <div className="flex items-center justify-between text-xs font-bold text-sky-700">
                    <span>Xem thử trình phát nhúng:</span>
                    <span>{parsedPreview.provider === 'gdrive' ? 'Google Drive Embed' : 'YouTube Embed'}</span>
                  </div>
                  <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black">
                    <iframe
                      src={parsedPreview.embedUrl}
                      className="w-full h-full border-0"
                      allow="autoplay; encrypted-media; fullscreen"
                      allowFullScreen
                      title="Xem thử video"
                    />
                  </div>
                </div>
              )}

              {/* Form Buttons */}
              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 font-bold text-slate-600 hover:text-slate-900 text-xs"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={!parsedPreview || !parsedPreview.isValid || isSavingCloud}
                  className="px-5 py-2 font-bold text-white bg-sky-600 hover:bg-sky-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-xs transition-all flex items-center gap-1.5"
                >
                  {isSavingCloud ? (
                    <>
                      <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Đang lưu…</span>
                    </>
                  ) : (
                    <span>Lưu video</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
