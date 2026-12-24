/**
 * Đọc tiếng Anh trong web.
 * - Nội dung có sẵn của web phát bằng giọng Anh – Anh thu sẵn (public/audio), thuật ngữ đọc đúng phiên âm IPA ghi trong bài.
 * - Nội dung chưa thu thì mượn giọng của máy, ưu tiên en-GB.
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
  /\bfemale\b/i,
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

/* ------------------------------------------------------------------
 * Giọng thu sẵn: mọi thuật ngữ, tên bộ phận và câu tiếng Anh có sẵn trong
 * web đã được thu thành tệp, nên máy nào cũng nghe cùng một giọng rõ ràng.
 * Câu chưa có tệp (giáo viên tự thêm) thì đọc bằng giọng của máy.
 * ------------------------------------------------------------------ */
const THU_MUC: Record<VoiceGender, string> = { female: '/audio/nu', male: '/audio/nam' };
const daThu: Partial<Record<VoiceGender, Set<string> | null>> = {};
const dangTai: Partial<Record<VoiceGender, Promise<void>>> = {};

/** Khoá tệp của một câu: FNV-1a 53 bit trên chữ thường, gọn khoảng trắng */
export function khoaThu(text: string): string {
  const t = text.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
  let h1 = 0x811c9dc5, h2 = 0x1000193;
  for (let i = 0; i < t.length; i++) {
    const c = t.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
  }
  return h1.toString(36).padStart(7, '0') + (h2 >>> 12).toString(36).padStart(4, '0');
}

function taiDanhSach(g: VoiceGender): Promise<void> {
  if (daThu[g] !== undefined) return Promise.resolve();
  return (dangTai[g] ||= fetch(`${THU_MUC[g]}/ds.txt`)
    .then(r => (r.ok ? r.text() : ''))
    .then(t => { const m = t.match(/^[0-9a-z]{11}$/gm); daThu[g] = m ? new Set(m) : null; })
    .catch(() => { delete dangTai[g]; }));
}
// Tải sẵn danh sách khi trang rảnh để lần bấm loa đầu tiên phát ngay
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('load', () => setTimeout(() => void taiDanhSach(getPreferredVoiceGender()), 2500));
}

let dangPhat: HTMLAudioElement | null = null;
let luot = 0;

/** Dừng mọi tiếng đang đọc */
export function stopSpeaking(): void {
  luot++;
  if (dangPhat) { dangPhat.pause(); dangPhat = null; }
  if (canSpeak()) window.speechSynthesis.cancel();
}

function docBangGiongMay(text: string, g: VoiceGender, rate?: number, xong?: () => void): void {
  if (!canSpeak()) { xong?.(); return; }
  try {
    const cleaned = normalizeBioTextForSpeech(text);
    const u = new SpeechSynthesisUtterance(cleaned);
    const voice = selectBestEnglishVoice(g);
    if (voice) u.voice = voice;
    u.lang = voice?.lang || 'en-GB';
    u.rate = rate ?? (cleaned.split(/\s+/).length <= 3 ? 0.85 : 0.92);
    // Giọng Natural đã trong sẵn; giọng thường nâng cao độ một chút cho đỡ trầm
    u.pitch = voice && /natural|online|enhanced|premium/i.test(voice.name) ? 1 : g === 'female' ? 1.15 : 1;
    if (xong) { u.onend = xong; u.onerror = xong; }
    window.speechSynthesis.speak(u);
  } catch { xong?.(); }
}

function docMot(text: string, g: VoiceGender, rate: number | undefined, cua: number, xong?: () => void): void {
  const khoa = khoaThu(text), ds = daThu[g];
  if (ds === undefined) void taiDanhSach(g);
  if (ds === null || (ds && !ds.has(khoa))) { docBangGiongMay(text, g, rate, xong); return; }
  const a = new Audio(`${THU_MUC[g]}/${khoa}.mp3`);
  dangPhat = a;
  // rate dưới 0,85 là chỗ cố ý đọc chậm (bài nghe); tệp thu đã ở tốc độ rõ từng âm nên chỉ hãm nhẹ
  a.playbackRate = rate && rate < 0.85 ? 0.88 : 1;
  let hong = false;
  const duPhong = () => { if (hong || cua !== luot) return; hong = true; docBangGiongMay(text, g, rate, xong); };
  a.onerror = duPhong;
  a.onended = () => { if (dangPhat === a) dangPhat = null; if (cua === luot) xong?.(); };
  a.play().catch(e => { if ((e as DOMException)?.name !== 'AbortError') duPhong(); });
}

/** Đọc một câu hoặc một thuật ngữ tiếng Anh. Không truyền `gender` thì dùng giọng học sinh đang chọn */
export function speakEnglish(text: string, gender?: VoiceGender, rate?: number): void {
  if (typeof window === 'undefined' || !text) return;
  stopSpeaking();
  docMot(text, gender || getPreferredVoiceGender(), rate, luot);
}

/** Đọc lần lượt nhiều câu, nghỉ một nhịp ngắn giữa các câu */
export function speakSequence(cau: string[], gender?: VoiceGender): void {
  if (typeof window === 'undefined' || !cau.length) return;
  stopSpeaking();
  const cua = luot, g = gender || getPreferredVoiceGender();
  const tiep = (i: number) => { if (cua === luot && i < cau.length) docMot(cau[i], g, undefined, cua, () => setTimeout(() => tiep(i + 1), 350)); };
  tiep(0);
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
