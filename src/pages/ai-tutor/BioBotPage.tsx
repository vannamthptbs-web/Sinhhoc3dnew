import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { searchSgk, relatedTerms, pickGuideQuestion, relevantLines, lessonLabel } from '../../utils/sgkSearch';
import type { McqTuple } from '../../data/bio10';
import type { Grade } from '../../data/curriculum';
import { LESSONS_12, TOC_12 } from '../../data/bio12';
import { Bot, Send, Sparkles, MessageSquare, Lightbulb, CheckCircle2, User } from 'lucide-react';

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
      text: `Xin chào ${user?.fullName || 'bạn'}! Mình là Bio-Bot – trợ lý học tập Sinh học của bạn.\n\nHiện tại mình đang ở chế độ [HƯỚNG DẪN TƯ DUY] (Guided Learning). Mình trả lời dựa trên nội dung SGK Sinh học 10, 11 và Sinh học 12 (${LESSONS_12.length}/${TOC_12.length} bài đã mở) (KNTT), có ghi nguồn và thuật ngữ tiếng Anh. Chọn khối ở trên để lọc câu trả lời. Ở chế độ này, mình sẽ hỏi lại bạn một câu gợi mở trước khi đưa lời giải. Bạn muốn ôn nội dung nào hôm nay?`,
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
          ? '✅ Chính xác!'
          : `❌ Chưa đúng. Đáp án đúng là ${'ABCD'[correct]}.`
        : `Đáp án đúng: ${'ABCD'[correct]}. ${opts[correct]}`;
      setPendingQuiz(null);
      const full = pendingReveal ? `\n\n— Nội dung đầy đủ —\n${pendingReveal}` : '';
      setPendingReveal(null);
      return `${verdict}\n\nCâu hỏi: ${question}\nGiải thích: ${explanation}\n\n📖 Nguồn: ${pendingQuiz.label} (${pendingQuiz.pages}).${full}`;
    }

    // Học sinh đã thử suy luận, giờ muốn xem nội dung đầy đủ
    if (pendingReveal && /(đáp án|kết quả|giải thích|xem nội dung|cho xem|đáp an)/i.test(lower.trim()) && !pendingQuiz) {
      const full = pendingReveal;
      setPendingReveal(null);
      return full;
    }

    const hit = searchSgk(text, grade === 0 ? undefined : grade);
    if (!hit) {
      return 'Mình chưa tìm thấy nội dung này trong 19 bài lý thuyết SGK Sinh học 10 (KNTT) của ứng dụng. Bạn thử hỏi bằng từ khoá có trong bài, ví dụ: "thẩm thấu", "ti thể", "pha luỹ thừa", "chu kì sinh tan", hoặc gõ một thuật ngữ tiếng Anh như "osmosis".';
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
        `📘 ${label} – ${chunk.heading}\n\n${lines}\n\n📖 Nguồn: SGK Sinh học ${chunk.lesson.grade || 10} (KNTT), ${chunk.lesson.pages}.\n\n🔤 English Biology:\n${termLine}`,
      );
      const q = pickGuideQuestion(chunk.lesson, text);
      const hint = `💡 Gợi ý: nội dung này nằm ở ${label}, mục "${chunk.heading}" (${chunk.lesson.pages}). Hãy mở SGK đọc mục đó và thử tự trả lời trước nhé.`;
      if (!q) {
        setPendingQuiz(null);
        const lead = /vì sao|tại sao/i.test(text)
          ? 'Hãy nghĩ về nguyên nhân: điều gì thay đổi, và thay đổi đó dẫn tới kết quả gì?'
          : /mấy|bao nhiêu/i.test(text)
            ? 'Hãy thử liệt kê từng ý một theo thứ tự trong bài.'
            : 'Hãy thử nói lại bằng lời của bạn: khái niệm này gồm những ý chính nào?';
        return `${hint}\n\n❓ ${lead}\n\nGõ suy luận của bạn để mình góp ý, hoặc gõ "đáp án" khi muốn xem nội dung đầy đủ.`;
      }
      setPendingQuiz({ q, label, pages: chunk.lesson.pages });
      return `${hint}\n\nThử sức với câu hỏi gợi mở:\n\n❓ ${q[0]}\n${q[1].map((o, i) => `${'ABCD'[i]}. ${o}`).join('\n')}\n\nGõ A/B/C/D để kiểm tra, hoặc gõ "đáp án" để xem lời giải kèm nội dung đầy đủ.`;
    }

    return `📘 ${label} – ${chunk.heading}\n\n${lines}\n\n📖 Nguồn: SGK Sinh học ${chunk.lesson.grade || 10} (KNTT), ${chunk.lesson.pages}.\n\n🔤 English Biology:\n${termLine}`;
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg: ChatMessage = {
      id: 'user_' + Date.now(),
      sender: 'user',
      text: inputText.trim(),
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

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 mb-1">
            <Bot className="h-4 w-4" />
            <span>TRỢ LÝ HỌC TẬP SINH HỌC 10 · 11 · 12</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Bio-Bot – Trợ lý học tập Sinh học
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Hỗ trợ giải đáp thắc mắc, phân tích bản chất cơ chế sinh học theo nội dung SGK Sinh học 10, 11 và 12 ({LESSONS_12.length}/{TOC_12.length} bài đã mở)
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-start sm:self-center" role="group" aria-label="Chọn khối Bio-Bot">
          {([0, 10, 11, 12] as const).map(g => (
            <button key={g} onClick={() => setGrade(g)} aria-pressed={grade === g}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${grade === g ? 'bg-teal-700 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:text-teal-900'}`}>
              {g === 0 ? 'Cả ba khối' : `Sinh học ${g}`}
            </button>
          ))}
        </div>
        {/* Mode Selector (Section 18 & 43) */}
        <div className="flex items-center p-1 bg-white rounded-xl border border-slate-200 text-xs shrink-0 self-start sm:self-center">
          <button
            onClick={() => setMode('guided')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              mode === 'guided'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            <span>Chế độ 2: hướng dẫn tư duy</span>
          </button>
          <button
            onClick={() => setMode('ask')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              mode === 'ask'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Chế độ 1: hỏi đáp trực tiếp</span>
          </button>
        </div>
      </div>

      {/* Mode Description Banner */}
      <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-800/40 text-xs text-emerald-300 flex items-center gap-2">
        <Sparkles className="h-4 w-4 shrink-0 text-emerald-400" />
        <span>
          {mode === 'guided'
            ? 'Đang bật [chế độ hướng dẫn tư duy]: Bio-Bot sẽ không đưa đáp án ngay mà gợi ý từng bước để bạn tự suy luận.'
            : 'Đang bật [chế độ hỏi đáp trực tiếp]: Bio-Bot sẽ giải thích cụ thể định nghĩa và lý thuyết Sinh học 10.'}
        </span>
      </div>

      {/* Chat Window */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50 flex flex-col h-[520px] shadow-2xl overflow-hidden">
        {/* Messages Scroll Area */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4">
          {messages.map(msg => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${
                msg.sender === 'user' ? 'flex-row-reverse' : ''
              }`}
            >
              <div
                className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 ${
                  msg.sender === 'user'
                    ? 'bg-cyan-600 text-white'
                    : 'bg-emerald-950 text-emerald-400 border border-emerald-800/60'
                }`}
              >
                {msg.sender === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-5 w-5" />}
              </div>

              <div
                className={`max-w-[80%] rounded-2xl p-4 text-xs sm:text-sm whitespace-pre-line leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-cyan-600 text-white rounded-tr-none'
                    : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'
                }`}
              >
                {msg.text}
                <div
                  className={`mt-1.5 text-[10px] font-mono ${
                    msg.sender === 'user' ? 'text-cyan-200' : 'text-slate-500'
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-2 text-xs text-slate-400 italic">
              <Bot className="h-4 w-4 text-emerald-400 animate-spin" />
              <span>Bio-Bot đang suy nghĩ gợi ý sư phạm...</span>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-200 bg-slate-50 flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            placeholder={
              mode === 'guided'
                ? 'Nhập câu hỏi hoặc suy luận của bạn (ví dụ: Vì sao lá rau héo khi ngâm nước muối?)...'
                : 'Đặt câu hỏi Sinh học 10 cần giải đáp...'
            }
            className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-900/40"
          >
            <span>Gửi</span>
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
