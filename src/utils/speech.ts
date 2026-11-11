/**
 * Bộ phát âm Sinh học tiếng Anh (Pedagogical Speech Engine)
 * - Ưu tiên chọn giọng Neural / Natural có cảm xúc, phát âm chuẩn học thuật:
 *   + Giọng Nữ: Microsoft Aria / Jenny / Sonia Online (Natural), Google UK English Female, Google US English, Apple Samantha/Ava.
 *   + Giọng Nam: Microsoft Guy / Ryan / Christopher Online (Natural), Google UK English Male, Apple Daniel/Oliver.
 * - Tự động điều chỉnh tốc độ theo độ dài (thuật ngữ đơn đọc chậm 0.82x rõ từng âm tiết; câu dài đọc 0.88x giữ ngữ điệu truyền cảm).
 * - Chuẩn hoá ký hiệu Sinh – Hoá (CO₂, H₂O, O₂, ATP, →) để đọc tự nhiên như giáo viên giảng bài.
 */
import { useState, useEffect } from 'react';

export type VoiceGender = 'female' | 'male';

const STORAGE_KEY = 'biogen10_preferred_voice_gender';
const VOICE_EVENT = 'biogen10_voice_gender_change';

/** Danh sách giọng Nữ xếp theo thứ tự ưu tiên chất lượng (từ cao nhất xuống thấp) */
const FEMALE_PRIORITY_PATTERNS: RegExp[] = [
  /aria.*online.*natural/i,
  /jenny.*online.*natural/i,
  /sonia.*online.*natural/i,
  /ava.*online.*natural/i,
  /emma.*online.*natural/i,
  /libby.*online.*natural/i,
  /natasha.*online.*natural/i,
  /clara.*online.*natural/i,
  /google uk english female/i,
  /google us english/i,
  /samantha.*(enhanced|premium)/i,
  /ava.*(enhanced|premium)/i,
  /allison.*(enhanced|premium)/i,
  /serena.*(enhanced|premium)/i,
  /samantha/i,
  /sonia/i,
  /jenny/i,
  /aria/i,
  /ava/i,
  /serena/i,
  /karen/i,
  /moira/i,
  /tessa/i,
  /victoria/i,
  /zira/i,
  /female/i,
];

/** Danh sách giọng Nam xếp theo thứ tự ưu tiên chất lượng (từ cao nhất xuống thấp) */
const MALE_PRIORITY_PATTERNS: RegExp[] = [
  /guy.*online.*natural/i,
  /ryan.*online.*natural/i,
  /christopher.*online.*natural/i,
  /andrew.*online.*natural/i,
  /brian.*online.*natural/i,
  /eric.*online.*natural/i,
  /roger.*online.*natural/i,
  /steffan.*online.*natural/i,
  /thomas.*online.*natural/i,
  /google uk english male/i,
  /daniel.*(enhanced|premium)/i,
  /oliver.*(enhanced|premium)/i,
  /alex.*(enhanced|premium)/i,
  /daniel/i,
  /ryan/i,
  /guy/i,
  /christopher/i,
  /oliver/i,
  /george/i,
  /alex/i,
  /arthur/i,
  /mark/i,
  /david/i,
  /\bmale\b/i,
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

/** Chọn giọng đọc tiếng Anh tốt nhất theo giới tính dựa trên bảng xếp hạng ưu tiên */
export function selectBestEnglishVoice(gender: VoiceGender): SpeechSynthesisVoice | null {
  const allVoices = loadVoices();
  const enVoices = allVoices.filter(v => /^en(-|_|$)/i.test(v.lang));
  if (enVoices.length === 0) return allVoices[0] || null;

  const patterns = gender === 'female' ? FEMALE_PRIORITY_PATTERNS : MALE_PRIORITY_PATTERNS;

  // Duyệt theo từng mức ưu tiên từ giọng Natural/Neural cao cấp xuống giọng tiêu chuẩn
  for (const pattern of patterns) {
    const matched = enVoices.find(v => pattern.test(v.name));
    if (matched) return matched;
  }

  // Nếu không khớp tên cụ thể, tránh chọn nhầm giọng của giới tính kia
  const oppositePatterns = gender === 'female' ? MALE_PRIORITY_PATTERNS : FEMALE_PRIORITY_PATTERNS;
  const neutral = enVoices.find(v => !oppositePatterns.some(p => p.test(v.name)));
  return neutral || enVoices[0];
}

/** Nhãn hiển thị thân thiện cho học sinh biết đang dùng giọng đọc nào */
export function getVoicePersonaLabel(gender: VoiceGender): {
  shortName: string;
  fullName: string;
  styleDesc: string;
} {
  if (gender === 'female') {
    return {
      shortName: 'Giọng Nữ (Cô Aria)',
      fullName: 'Cô Aria / Sonia (Natural)',
      styleDesc: 'Trong trẻo, chậm rãi, nhấn trọng âm rõ',
    };
  }
  return {
    shortName: 'Giọng Nam (Thầy Guy)',
    fullName: 'Thầy Guy / Ryan (Natural)',
    styleDesc: 'Trầm ấm, đĩnh đạc, chuẩn thuyết minh khoa học',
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
 * Đọc văn bản tiếng Anh với giọng Nữ (Aria/Sonia) hoặc Nam (Guy/Ryan) đã tối ưu tốc độ & truyền cảm.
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
      u.lang = voice.lang || 'en-US';
    } else {
      u.lang = activeGender === 'female' ? 'en-US' : 'en-GB';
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
