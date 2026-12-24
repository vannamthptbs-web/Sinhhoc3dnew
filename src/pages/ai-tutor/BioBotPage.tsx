import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { searchSgk, relatedTerms, pickGuideQuestion, relevantLines, lessonLabel } from '../../utils/sgkSearch';
import type { McqTuple } from '../../data/bio10';
import type { Grade } from '../../data/curriculum';
import { Send } from 'lucide-react';
import { DauHieu } from '../../components/DauHieu';

const nowTime = () =>
  new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  mode?: 'ask' | 'guided';
  timestamp: string;
}

export const BioBotPage: React.FC = () => {
  const { user } = useAuth();
  const [mode, setMode] = useState<'ask' | 'guided'>('guided');
  const [grade, setGrade] = useState<Grade | 0>(() => {
    try { const v = Number(localStorage.getItem('biogen_grade')); return v === 10 || v === 11 || v === 12 ? (v as Grade) : 0; } catch { return 0; }
  });
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg_welcome',
      sender: 'bot',
      text: `Chào ${user?.fullName || 'em'}! Mình trả lời dựa trên nội dung SGK Sinh học 10, 11, 12 đã có trong web, kèm nguồn bài và thuật ngữ tiếng Anh.\n\nMình sẽ gợi ý trước để em tự nghĩ. Muốn xem lời giải ngay, chọn “Trả lời thẳng”.`,
      mode: 'guided',
      timestamp: nowTime(),
    },
  ]);

  const [pendingQuiz, setPendingQuiz] = useState<{ q: McqTuple; label: string; pages: string } | null>(null);
  // Nội dung đầy đủ chờ học sinh tự thử trước (chế độ hướng dẫn tư duy)
  const [pendingReveal, setPendingReveal] = useState<string | null>(null);

  const answerFromSgk = (text: string): string => {
    const lower = text.toLowerCase();
    // Học sinh muốn xem đáp án câu hỏi gợi mở vừa nhận
    if (pendingQuiz && /(đáp án|kết quả|giải|đáp an|^[abcd]$|chọn [abcd])/i.test(lower.trim())) {
      const [question, opts, correct, explanation] = pendingQuiz.q;
      const picked = lower.trim().match(/^(?:chọn\s*)?([abcd])$/i);
      const verdict = picked
        ? 'ABCD'.indexOf(picked[1].toUpperCase()) === correct
          ? 'Chính xác!'
          : `Chưa đúng. Đáp án đúng là ${'ABCD'[correct]}.`
        : `Đáp án đúng: ${'ABCD'[correct]}. ${opts[correct]}`;
      setPendingQuiz(null);
      const full = pendingReveal ? `\n\nNội dung đầy đủ\n${pendingReveal}` : '';
      setPendingReveal(null);
      return `${verdict}\n\nCâu hỏi: ${question}\nGiải thích: ${explanation}\n\nNguồn: ${pendingQuiz.label} (${pendingQuiz.pages}).${full}`;
    }

    // Học sinh đã thử suy luận, giờ muốn xem nội dung đầy đủ
    if (pendingReveal && /(đáp án|kết quả|giải thích|xem nội dung|cho xem|đáp an)/i.test(lower.trim()) && !pendingQuiz) {
      const full = pendingReveal;
      setPendingReveal(null);
      return full;
    }

    // Câu hỏi hợp hẳn với khối khác thì chỉ đúng khối đó, không gò vào khối đang chọn
    const trongKhoi = grade === 0 ? null : searchSgk(text, grade);
    const moiKhoi = searchSgk(text);
    const hit = trongKhoi && moiKhoi && moiKhoi.score < trongKhoi.score * 1.3 ? trongKhoi : moiKhoi;
    if (!hit) {
      return 'Mình chưa tìm thấy nội dung này trong SGK Sinh học 10, 11, 12 (KNTT) trên web. Em thử hỏi bằng từ khoá có trong bài, ví dụ “thẩm thấu”, “ti thể”, “chu kì sinh tan”, hoặc một thuật ngữ tiếng Anh như “osmosis”.';
    }
    const { chunk } = hit;
    const label = lessonLabel(chunk.lesson);
    const terms = relatedTerms(chunk);
    const termLine = terms.map(t => `${t[0]} ${t[2]} – ${t[1]}`).join('\n');

    const lines = relevantLines(chunk, text, 5).join('\n');
    if (mode === 'guided') {
      // Hướng dẫn tư duy: KHÔNG đưa nội dung/đáp án trước — chỉ gợi mở,
      // gợi ý trang SGK và câu hỏi dẫn dắt; nội dung đầy đủ chờ học sinh
      // tự thử rồi gõ "đáp án"/"giải thích" (hoặc trả lời câu gợi mở).
      setPendingReveal(
        `${label}\n${chunk.heading}\n\n${lines}\n\nNguồn: ${chunk.lesson.pages}, bộ KNTT.\n\nThuật ngữ tiếng Anh:\n${termLine}`,
      );
      const q = pickGuideQuestion(chunk.lesson, text);
      const hint = `Nội dung này nằm ở ${label}, mục “${chunk.heading}” (${chunk.lesson.pages}). Em mở SGK đọc mục đó và thử tự trả lời trước nhé.`;
      if (!q) {
        setPendingQuiz(null);
        const lead = /vì sao|tại sao/i.test(text)
          ? 'Em nghĩ về nguyên nhân: điều gì thay đổi, và thay đổi đó dẫn tới kết quả gì?'
          : /mấy|bao nhiêu/i.test(text)
            ? 'Em thử liệt kê từng ý một theo thứ tự trong bài.'
            : 'Em thử nói lại bằng lời của mình: phần này gồm những ý chính nào?';
        return `${hint}\n\n${lead}\n\nMuốn xem nội dung đầy đủ, em gõ “đáp án”.`;
      }
      setPendingQuiz({ q, label, pages: chunk.lesson.pages });
      return `${hint}\n\nThử câu này trước:\n\n${q[0]}\n${q[1].map((o, i) => `${'ABCD'[i]}. ${o}`).join('\n')}\n\nGõ A, B, C hoặc D để kiểm tra, hoặc gõ “đáp án” để xem lời giải và nội dung đầy đủ.`;
    }

    return `${label}\n${chunk.heading}\n\n${lines}\n\nNguồn: ${chunk.lesson.pages}, bộ KNTT.\n\nThuật ngữ tiếng Anh:\n${termLine}`;
  };

  const cuoi = useRef<HTMLDivElement>(null);
  useEffect(() => { const k = cuoi.current; 
    if (!k || messages.length < 2) return;
    // Kéo câu hỏi mới nhất lên đầu khung để đọc câu trả lời từ dòng đầu
    const hoi = [...k.querySelectorAll<HTMLElement>('[data-hoi]')].pop();
    if (hoi) k.scrollTop = hoi.offsetTop - k.offsetTop - 16;
   }, [messages, isTyping]);

  const gui = (noiDung: string) => {
    if (!noiDung.trim()) return;

    const userMsg: ChatMessage = {
      id: 'user_' + Date.now(),
      sender: 'user',
      text: noiDung.trim(),
      mode,
      timestamp: nowTime(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    setTimeout(() => {
      const botResponse = answerFromSgk(userMsg.text);
      setMessages(prev => [
        ...prev,
        {
          id: 'bot_' + Date.now(),
          sender: 'bot',
          text: botResponse,
          mode,
          timestamp: nowTime(),
        },
      ]);
      setIsTyping(false);
    }, 500);
  };

  // Câu hỏi gõ sẵn ở trang chủ
  const daGui = useRef(false);
  useEffect(() => {
    if (daGui.current) return;
    try {
      const c = sessionStorage.getItem('biobot_cau_hoi');
      if (c) { daGui.current = true; sessionStorage.removeItem('biobot_cau_hoi'); gui(c); }
    } catch { /* bỏ qua */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const GOI_Y = ['Quang hợp gồm những pha nào?', 'Virus nhân lên trong tế bào thế nào?', 'Vì sao DNA tái bản theo nguyên tắc bán bảo toàn?'];

  return (
    <div className="mx-auto max-w-3xl px-4 pb-10 pt-8 sm:px-6 lg:pt-12">
      <h1 className="text-3xl sm:text-4xl">Hỏi Bio-Bot</h1>
      <p className="mt-2 text-lg text-slate-600">Tìm câu trả lời trong SGK Sinh học và biết nó nằm ở bài nào.</p>

      <div className="mt-6 flex flex-wrap gap-3">
        <div className="nhom" role="group" aria-label="Cách trả lời">
          <button aria-pressed={mode === 'guided'} onClick={() => setMode('guided')}>Gợi ý trước</button>
          <button aria-pressed={mode === 'ask'} onClick={() => setMode('ask')}>Trả lời thẳng</button>
        </div>
        <div className="nhom" role="group" aria-label="Tìm trong khối">
          {([0, 10, 11, 12] as const).map(g => <button key={g} aria-pressed={grade === g} onClick={() => setGrade(g)}>{g === 0 ? 'Cả ba khối' : `Lớp ${g}`}</button>)}
        </div>
      </div>

      <div className="mt-4 flex h-[min(600px,calc(100dvh-330px))] min-h-[380px] flex-col overflow-hidden rounded-xl border border-slate-200">
        <div ref={cuoi} className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6" role="log" aria-live="polite">
          {messages.map(msg => msg.sender === 'user' ? (
            <p key={msg.id} data-hoi className="ml-auto w-fit max-w-[85%] whitespace-pre-line rounded-xl bg-teal-700 px-4 py-2.5 text-white">{msg.text}</p>
          ) : (
            <div key={msg.id} className="flex gap-3">
              <DauHieu className="h-8 w-8 shrink-0" />
              <p className="min-w-0 max-w-prose whitespace-pre-line pt-0.5 leading-relaxed text-slate-800">{msg.text}</p>
            </div>
          ))}
          {messages.length === 1 && !isTyping && (
            <div className="flex flex-col items-start gap-2 pl-11">
              {GOI_Y.map(g => <button key={g} onClick={() => gui(g)} className="rounded-lg border border-slate-300 px-3.5 py-2 text-left text-[15px] text-slate-800 hover:border-teal-600">{g}</button>)}
            </div>
          )}
          {isTyping && <p className="pl-11 text-slate-600">Đang tìm trong SGK…</p>}
        </div>
        <form onSubmit={e => { e.preventDefault(); gui(inputText); }} className="flex gap-2 border-t border-slate-200 p-3">
          <input type="text" value={inputText} onChange={e => setInputText(e.target.value)} placeholder="Gõ câu hỏi" aria-label="Câu hỏi" className="o-nhap flex-1" />
          <button type="submit" disabled={!inputText.trim()} className="nut nut-chinh"><Send className="h-5 w-5" aria-hidden="true" /> Gửi</button>
        </form>
      </div>
    </div>
  );
};
