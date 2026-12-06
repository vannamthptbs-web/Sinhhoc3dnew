/**
 * Bộ phát âm Sinh học tiếng Anh.
 * - Chuẩn thống nhất: IPA Anh-Anh (BrE) và ưu tiên giọng en-GB của trình duyệt
 *   (Sonia/Libby/Google UK English Female; Ryan/Google UK English Male/Daniel...).
 * - Máy không có giọng en-GB thì dùng giọng tiếng Anh tốt nhất hiện có và
 *   giao diện hiển thị đúng tên + mã ngôn ngữ của giọng thật đang đọc.
 * - Tự động điều chỉnh tốc độ theo độ dài (thuật ngữ đơn đọc chậm 0.82x rõ từng âm tiết; câu dài đọc 0.88x giữ ngữ điệu truyền cảm).
 * - Chuẩn hoá ký hiệu Sinh – Hoá (CO₂, H₂O, O₂, ATP, →) để đọc tự nhiên như giáo viên giảng bài.
 */
import { useState, useEffect } from 'react';

export type VoiceGender = 'female' | 'male';

const STORAGE_KEY = 'biogen10_preferred_voice_gender';
const VOICE_EVENT = 'biogen10_voice_gender_change';

/** Danh sách giọng Nữ xếp theo thứ tự ưu tiên chất lượng (từ cao nhất xuống thấp) */
const FEMALE_PRIORITY_PATTERNS: RegExp[] = [
  /sonia.*online.*natural/i,
  /libby.*online.*natural/i,
  /google uk english female/i,
  /sonia/i,
  /libby/i,
  /serena/i,
  /kate/i,
  /aria.*online.*natural/i,
  /jenny.*online.*natural/i,
  /ava.*online.*natural/i,
  /emma.*online.*natural/i,
  /google us english/i,
  /samantha/i,
  /jenny/i,
  /aria/i,
  /ava/i,
  /karen/i,
  /moira/i,
  /tessa/i,
  /victoria/i,
  /zira/i,
  /female/i,
];

/** Danh sách giọng Nam xếp theo thứ tự ưu tiên chất lượng (từ cao nhất xuống thấp) */
const MALE_PRIORITY_PATTERNS: RegExp[] = [
  /ryan.*online.*natural/i,
  /google uk english male/i,
  /ryan/i,
  /daniel/i,
  /oliver/i,
  /george/i,
  /arthur/i,
  /guy.*online.*natural/i,
  /christopher.*online.*natural/i,
  /andrew.*online.*natural/i,
  /brian.*online.*natural/i,
  /eric.*online.*natural/i,
  /guy/i,
  /christopher/i,
  /alex/i,
  /mark/i,
  /david/i,
  /male/i,
];

let cachedVoices: SpeechSynthesisVoice[] = [];

function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const list = window.speechSynthesis.getVoices();
  if (list.length > 0) {
    cachedVoices = list;
  }
  return cachedVoices;
}

// Khởi tạo sớm danh sách giọng khi trình duyệt tải xong
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  if ('onvoiceschanged' in window.speechSynthesis) {
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      loadVoices();
    });
  }
}

/** Chọn giọng tiếng Anh: ưu tiên en-GB (khớp IPA BrE), sau đó theo bảng ưu tiên tên giọng */
export function voiceMatchesGender(v: SpeechSynthesisVoice, gender: VoiceGender): boolean {
  const pats = gender === 'female' ? FEMALE_PRIORITY_PATTERNS : MALE_PRIORITY_PATTERNS;
  const opp = gender === 'female' ? MALE_PRIORITY_PATTERNS : FEMALE_PRIORITY_PATTERNS;
  return pats.some(p => p.test(v.name)) && !opp.some(p => p.test(v.name));
}
export function selectBestEnglishVoice(gender: VoiceGender): SpeechSynthesisVoice | null {
  const all = loadVoices().filter(v => /^en(-|_|$)/i.test(v.lang));
  if (all.length === 0) return null;
  // Giới tính giọng thắng mã vùng: giọng nữ en-GB không được thắng giọng nam en-US
  const matched = all.filter(v => voiceMatchesGender(v, gender));
  const enVoices = matched.length ? matched : all;
  const patterns = gender === 'female' ? FEMALE_PRIORITY_PATTERNS : MALE_PRIORITY_PATTERNS;
  const opposite = gender === 'female' ? MALE_PRIORITY_PATTERNS : FEMALE_PRIORITY_PATTERNS;
  const score = (v: SpeechSynthesisVoice) => {
    let sc = /^en[-_]gb/i.test(v.lang) ? 1000 : 0;
    const idx = patterns.findIndex(p => p.test(v.name));
    if (idx >= 0) sc += (patterns.length - idx) * 10;
    else if (opposite.some(p => p.test(v.name))) sc -= 500;
    if (/natural|online|google|enhanced|premium/i.test(v.name)) sc += 5;
    return sc;
  };
  return [...enVoices].sort((a, b) => score(b) - score(a))[0];
}

export interface VoiceInfo {
  voice: SpeechSynthesisVoice | null;
  hasEnglishVoice: boolean;
  isBritish: boolean;
  /** Tên giọng thật + mã ngôn ngữ, ví dụ "Microsoft Zira – English (United States) (en-US)" */
  label: string;
  warning: string | null;
}

export function getVoiceInfo(gender: VoiceGender): VoiceInfo {
  const voice = selectBestEnglishVoice(gender);
  if (!voice) {
    return {
      voice: null,
      hasEnglishVoice: false,
      isBritish: false,
      label: 'Chưa có giọng tiếng Anh',
      warning: 'Máy/trình duyệt này chưa có giọng đọc tiếng Anh. Hãy cài thêm giọng English (United Kingdom) trong cài đặt hệ điều hành, hoặc thử trình duyệt khác.',
    };
  }
  const isBritish = /^en[-_]gb/i.test(voice.lang);
  const genderOk = voiceMatchesGender(voice, gender);
  return {
    voice,
    hasEnglishVoice: true,
    isBritish,
    label: `${voice.name} (${voice.lang})`,
    warning: !genderOk
      ? `Máy không có giọng ${gender === 'male' ? 'nam' : 'nữ'} tiếng Anh nên đang đọc bằng giọng thật: ${voice.name} (${voice.lang}).`
      : isBritish
      ? null
      : `Máy không có giọng Anh-Anh (en-GB) nên đang đọc bằng giọng ${voice.name} (${voice.lang}); IPA trong app theo chuẩn Anh-Anh.`,
  };
}

/** Hook lấy thông tin giọng thật, tự cập nhật khi trình duyệt nạp xong danh sách giọng */
export function useVoiceInfo(gender: VoiceGender): VoiceInfo {
  const [info, setInfo] = useState<VoiceInfo>(() => getVoiceInfo(gender));
  useEffect(() => {
    const update = () => setInfo(getVoiceInfo(gender));
    update();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener('voiceschanged', update);
      return () => window.speechSynthesis.removeEventListener('voiceschanged', update);
    }
  }, [gender]);
  return info;
}

/** Nhãn giọng đọc: luôn là tên giọng thật của máy, không gắn tên nhân vật giả */
export function getVoicePersonaLabel(gender: VoiceGender): {
  shortName: string;
  fullName: string;
  styleDesc: string;
} {
  const info = getVoiceInfo(gender);
  return {
    shortName: gender === 'female' ? 'Giọng nữ' : 'Giọng nam',
    fullName: info.label,
    styleDesc: info.warning || 'Giọng Anh-Anh (en-GB), khớp IPA trong app',
  };
}

/** Lưu và lấy giọng đọc yêu thích trên toàn ứng dụng */
export function getPreferredVoiceGender(): VoiceGender {
  if (typeof window === 'undefined') return 'female';
  const saved = window.localStorage.getItem(STORAGE_KEY);
  return saved === 'male' ? 'male' : 'female';
}

export function setPreferredVoiceGender(gender: VoiceGender): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, gender);
  window.dispatchEvent(new CustomEvent<VoiceGender>(VOICE_EVENT, { detail: gender }));
}

/** Hook đồng bộ lựa chọn giọng Nam / Nữ giữa các trang và mô hình 3D */
export function useVoiceGender(): [VoiceGender, (g: VoiceGender) => void] {
  const [gender, setGenderState] = useState<VoiceGender>(() => getPreferredVoiceGender());

  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<VoiceGender>;
      if (custom.detail === 'female' || custom.detail === 'male') {
        setGenderState(custom.detail);
      }
    };
    window.addEventListener(VOICE_EVENT, handler);
    return () => window.removeEventListener(VOICE_EVENT, handler);
  }, []);

  const setGender = (g: VoiceGender) => {
    setGenderState(g);
    setPreferredVoiceGender(g);
  };

  return [gender, setGender];
}

/** Chuẩn hoá ký hiệu Sinh học / Hoá học để giọng đọc phát âm tự nhiên và có nhịp nghỉ hợp lý */
function normalizeBioTextForSpeech(raw: string): string {
  return raw
    .replace(/CO₂/g, 'C O 2')
    .replace(/O₂/g, 'O 2')
    .replace(/H₂O₂/g, 'H 2 O 2')
    .replace(/H₂O/g, 'H 2 O')
    .replace(/C₆H₁₂O₆/g, 'glucose')
    .replace(/Ca²⁺/g, 'calcium ions')
    .replace(/Na⁺–K⁺/g, 'sodium potassium')
    .replace(/Na⁺/g, 'sodium ions')
    .replace(/K⁺/g, 'potassium ions')
    .replace(/H⁺/g, 'hydrogen ions')
    .replace(/→/g, ', leads to, ')
    .replace(/\s*[–—]\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

/**
 * Đọc văn bản tiếng Anh bằng giọng nữ/nam thật của máy, ưu tiên en-GB.
 * - Nếu không truyền `gender`, tự động lấy giọng học sinh đang chọn.
 * - Nếu không truyền `rate`, tự động đọc chậm (0.82) cho từ vựng ngắn và vừa phải (0.88) cho câu dài.
 */
export function speakEnglish(text: string, gender?: VoiceGender, rate?: number): void {
  if (!canSpeak() || !text) return;
  try {
    window.speechSynthesis.cancel();
    const cleaned = normalizeBioTextForSpeech(text);
    const u = new SpeechSynthesisUtterance(cleaned);

    const activeGender = gender || getPreferredVoiceGender();
    const voice = selectBestEnglishVoice(activeGender);

    if (voice) {
      u.voice = voice;
      u.lang = voice.lang || 'en-GB';
    } else {
      u.lang = 'en-GB';
    }

    // Kiểm tra xem giọng được chọn có phải là giọng Neural / Online Natural / Google hay không
    const isNaturalNeural =
      voice && /natural|online|google|enhanced|premium|sonia|aria|jenny|guy|ryan/i.test(voice.name);

    // Tự động điều chỉnh tốc độ: từ đơn đọc chậm rãi (0.82), câu giải thích đọc nhịp nhàng (0.88)
    const wordCount = cleaned.split(/\s+/).length;
    const autoRate = wordCount <= 3 ? 0.82 : 0.88;
    u.rate = rate ?? autoRate;

    // Giữ nguyên pitch = 1.0 cho giọng Natural/Neural để không làm méo âm sắc cảm xúc tự nhiên
    if (isNaturalNeural) {
      u.pitch = 1.0;
    } else {
      u.pitch = activeGender === 'female' ? 1.04 : 0.94;
    }

    u.volume = 1.0;
    window.speechSynthesis.speak(u);
  } catch {
    /* ignore */
  }
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
