import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  MessageCircle,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { ORIENTATION_INFO, type LessonPlan, type LessonSettings } from '../types/lessonPlan.ts';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

interface AssistantChatProps {
  settings: LessonSettings;
  sourceText: string;
  activePlan: LessonPlan | null;
  referenceNotes: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const CHAT_STORAGE_KEY = 'so-giao-an-chat-v1';
const MAX_STORED_MESSAGES = 30;

function loadStoredMessages(): ChatMessage[] {
  try {
    const raw = window.localStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (m): m is ChatMessage =>
          Boolean(m) &&
          typeof m.id === 'string' &&
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.content === 'string'
      )
      .slice(-MAX_STORED_MESSAGES);
  } catch {
    return [];
  }
}

function saveStoredMessages(messages: ChatMessage[]) {
  try {
    window.localStorage.setItem(
      CHAT_STORAGE_KEY,
      JSON.stringify(messages.slice(-MAX_STORED_MESSAGES))
    );
  } catch {
    // Ignore storage quota issues quietly
  }
}

function summarizePlan(plan: LessonPlan | null): string {
  if (!plan) return '';
  const parts: string[] = [
    `Tên bài: ${plan.lessonTitle}`,
    `Môn/Lớp: ${plan.subject} — ${plan.grade} (${plan.bookSeries})`,
    `Định hướng: ${ORIENTATION_INFO[plan.orientation].label}`,
    `Thời lượng: ${plan.periods} tiết (${plan.totalMinutes} phút)`,
  ];
  if (plan.yccdRef.length > 0) {
    parts.push(`YCCĐ: ${plan.yccdRef.slice(0, 6).join('; ')}`);
  }
  if (plan.objectives.knowledge.length > 0) {
    parts.push(`Kiến thức: ${plan.objectives.knowledge.slice(0, 5).join('; ')}`);
  }
  if (plan.digitalCompetencies.length > 0) {
    parts.push(
      `Mã NLS: ${plan.digitalCompetencies.map((d) => `${d.code} (${d.description})`).join('; ')}`
    );
  }
  if (plan.activities.length > 0) {
    parts.push(
      `Tiến trình: ${plan.activities
        .map((a) => `${a.title} (${a.durationMinutes}p): ${a.objective}`)
        .join(' | ')}`
    );
  }
  return parts.join('\n').slice(0, 4000);
}

function renderInlineFormatting(text: string, keyPrefix: string): ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  const parts = text.split(tokenRegex);
  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={key} className="font-semibold text-[#F5EFE8]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={key}
          className="rounded bg-[#2C251F] px-1.5 py-0.5 font-mono text-[12px] text-[#F5A06E]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={key}>{part}</span>;
  });
}

function SafeMarkdown({ content }: { content: string }) {
  const blocks: ReactNode[] = [];
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1; // skip closing fence
      blocks.push(
        <div
          key={`code-${i}`}
          className="my-2 overflow-hidden rounded-lg border border-[#332C25] bg-[#110F0D] text-[#EDE6DD]"
        >
          {lang && (
            <div className="border-b border-[#2B241E] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#9A9085]">
              {lang}
            </div>
          )}
          <pre className="overflow-x-auto px-2.5 py-2 font-mono text-[12px] leading-relaxed">
            <code>{codeLines.join('\n')}</code>
          </pre>
        </div>
      );
      continue;
    }

    // Empty line
    if (!line.trim()) {
      i += 1;
      continue;
    }

    // Headings
    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      blocks.push(
        <p key={`h-${i}`} className="mt-2.5 mb-1 text-[13px] font-semibold text-[#F5EFE8] first:mt-0">
          {renderInlineFormatting(headingMatch[2], `hi-${i}`)}
        </p>
      );
      i += 1;
      continue;
    }

    // Bullet list
    if (/^\s*[-*•]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*•]\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-1.5 ml-4 list-disc space-y-1 text-[13px] leading-relaxed">
          {items.map((item, idx) => (
            <li key={`uli-${i}-${idx}`}>{renderInlineFormatting(item, `ulit-${i}-${idx}`)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Numbered list
    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+[.)]\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ol
          key={`ol-${i}`}
          className="my-1.5 ml-4 list-decimal space-y-1 text-[13px] leading-relaxed"
        >
          {items.map((item, idx) => (
            <li key={`oli-${i}-${idx}`}>{renderInlineFormatting(item, `olit-${i}-${idx}`)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Regular paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith('```') &&
      !/^(#{1,3})\s+/.test(lines[i]) &&
      !/^\s*[-*•]\s+/.test(lines[i]) &&
      !/^\s*\d+[.)]\s+/.test(lines[i])
    ) {
      paraLines.push(lines[i]);
      i += 1;
    }
    blocks.push(
      <p key={`p-${i}`} className="my-1.5 text-[13px] leading-relaxed first:mt-0 last:mb-0">
        {renderInlineFormatting(paraLines.join(' '), `pi-${i}`)}
      </p>
    );
  }

  return <div className="space-y-0.5 text-[#D8D0C6]">{blocks}</div>;
}

export function AssistantChat({
  settings,
  sourceText,
  activePlan,
  referenceNotes,
  open,
  onOpenChange,
}: AssistantChatProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = open !== undefined ? open : internalOpen;
  const setIsOpen = (next: boolean) => {
    if (onOpenChange) {
      onOpenChange(next);
    } else {
      setInternalOpen(next);
    }
  };

  const [messages, setMessages] = useState<ChatMessage[]>(() => loadStoredMessages());
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedText, setLastFailedText] = useState<string | null>(null);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    saveStoredMessages(messages);
  }, [messages]);

  useEffect(() => {
    if (!isOpen) return;
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending, errorMsg, isOpen]);

  useEffect(() => {
    if (isOpen) {
      const id = window.setTimeout(() => textareaRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    }
  }, [isOpen]);

  const contextLabel = activePlan
    ? activePlan.lessonTitle
    : sourceText.trim()
      ? `${settings.subject} ${settings.grade.replace('Lớp ', '')} · Nội dung đang nhập`
      : `${settings.subject} ${settings.grade.replace('Lớp ', '')} · ${settings.bookSeries}`;

  const starterPrompts = activePlan || sourceText.trim()
    ? [
        'Giải thích dễ hiểu phần kiến thức trọng tâm của bài này kèm ví dụ thực tế.',
        'Gợi ý 3 câu hỏi kiểm tra nhanh theo mức Biết, Hiểu và Vận dụng.',
        'Nên tích hợp mã năng lực số (NC1) nào phù hợp nhất và tổ chức hoạt động gì?',
      ]
    : [
        `Tóm tắt khác biệt giữa định hướng ICT và CS môn Tin học ${settings.grade.replace('Lớp ', '')}.`,
        'Hướng dẫn cách chọn và ghi mã năng lực số mức NC1 đúng tinh thần CV 5512.',
        'Giải thích dễ hiểu câu lệnh truy vấn SQL SELECT...FROM...WHERE kèm ví dụ.',
      ];

  const sendMessage = async (textToSend: string, reuseLastUser = false) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;

    setErrorMsg(null);
    setLastFailedText(null);

    let nextHistory = messages;
    if (!reuseLastUser) {
      const userMessage: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: trimmed,
        createdAt: new Date().toISOString(),
      };
      nextHistory = [...messages, userMessage];
      setMessages(nextHistory);
      setDraft('');
    }

    setIsSending(true);
    try {
      const response = await fetch('/api/assistant-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.slice(-12).map((m) => ({
            role: m.role,
            content: m.content,
          })),
          context: {
            grade: settings.grade,
            subject: settings.subject,
            bookSeries: settings.bookSeries,
            orientation: settings.orientation,
            lessonTitle: activePlan?.lessonTitle || '',
            sourceText: sourceText.slice(0, 6000),
            selectedNlsCodes: activePlan
              ? activePlan.digitalCompetencies.map((d) => d.code)
              : settings.selectedNlsCodes,
            activePlanSummary: summarizePlan(activePlan),
            referenceNotes,
          },
        }),
      });

      const data = await response.json();
      if (!response.ok || !data?.reply) {
        throw new Error(data?.error || 'Không thể kết nối trợ lý. Vui lòng thử lại.');
      }

      const replyMessage: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: String(data.reply),
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, replyMessage]);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Đã xảy ra lỗi khi gửi câu hỏi.';
      setErrorMsg(message);
      setLastFailedText(trimmed);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(draft);
    }
  };

  const handleClear = () => {
    setMessages([]);
    setErrorMsg(null);
    setLastFailedText(null);
    try {
      window.localStorage.removeItem(CHAT_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Mở trợ lý hỏi đáp bài học"
          className="no-print fixed bottom-5 right-5 z-40 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#F07C41]/40 bg-[#F07C41] px-4 py-2.5 text-sm font-semibold text-[#141210] shadow-[0_10px_28px_rgba(0,0,0,0.45)] transition hover:bg-[#DE6B32] focus:outline-none focus:ring-2 focus:ring-[#F07C41]/60 focus:ring-offset-2 focus:ring-offset-[#141210]"
        >
          <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Trợ lý AI</span>
        </button>
      )}

      {isOpen && (
        <section
          aria-label="Trợ lý hỏi đáp bài học"
          className="no-print fixed bottom-5 right-5 z-40 flex h-[min(620px,calc(100vh-3.5rem))] w-[calc(100vw-2rem)] max-w-[428px] flex-col overflow-hidden rounded-2xl border border-[#332C25] bg-[#1C1916] shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
        >
          {/* Header */}
          <header className="flex items-start justify-between gap-3 border-b border-[#2B251F] bg-[#181512] px-4 py-3">
            <div className="flex min-w-0 items-start gap-2.5">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F07C41] text-[#141210]">
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[15px] font-semibold leading-tight text-[#F5EFE8]">
                  Trợ lý hỏi đáp Tin học
                </h2>
                <p
                  className="mt-0.5 truncate text-[12px] text-[#9E9489]"
                  title={contextLabel}
                >
                  Tham chiếu: {contextLabel}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  title="Xóa hội thoại"
                  aria-label="Xóa hội thoại"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#9E9489] transition hover:bg-[#2A241E] hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Thu gọn"
                aria-label="Thu gọn trợ lý hỏi đáp"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#9E9489] transition hover:bg-[#2A241E] hover:text-[#F5EFE8]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Message Stream */}
          <div className="clean-scroll flex-1 overflow-y-auto bg-[#141210] px-4 py-4">
            {messages.length === 0 ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-[#2E2720] bg-[#1C1916] p-3.5 text-[13px] leading-relaxed text-[#C7BEB3]">
                  Hỏi nhanh về kiến thức SGK Tin học 10–12, bài tập Python, SQL, cách giải thích chỗ
                  chưa rõ, hoặc chọn mã năng lực số (NC1) theo CV 5512 &amp; TT 02/2025.
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C8277]">
                    Gợi ý câu hỏi nhanh
                  </p>
                  {starterPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="block w-full cursor-pointer rounded-xl border border-[#2E2720] bg-[#1C1916] px-3.5 py-2.5 text-left text-[13px] leading-snug text-[#D8D0C6] transition hover:border-[#F07C41]/50 hover:bg-[#24201C] hover:text-[#F5EFE8]"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {messages.map((msg) =>
                  msg.role === 'user' ? (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-[#F07C41] px-3.5 py-2.5 text-[13px] font-medium leading-relaxed text-[#141210] whitespace-pre-wrap">
                        {msg.content}
                      </div>
                    </div>
                  ) : (
                    <div key={msg.id} className="flex justify-start">
                      <div className="max-w-[92%] rounded-2xl rounded-bl-sm border border-[#2E2720] bg-[#1C1916] px-3.5 py-2.5">
                        <SafeMarkdown content={msg.content} />
                      </div>
                    </div>
                  )
                )}

                {isSending && (
                  <div className="flex justify-start">
                    <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-[#2E2720] bg-[#1C1916] px-3.5 py-2.5 text-[13px] text-[#B8AFA5]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#F07C41]" aria-hidden="true" />
                      <span>Đang suy nghĩ câu trả lời...</span>
                    </div>
                  </div>
                )}

                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2.5 text-[13px] text-rose-200"
                  >
                    <div className="flex items-start gap-2">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                      <div className="min-w-0 flex-1">
                        <p className="leading-snug">{errorMsg}</p>
                        {lastFailedText && (
                          <button
                            type="button"
                            onClick={() => void sendMessage(lastFailedText, true)}
                            className="mt-1.5 inline-flex cursor-pointer items-center gap-1 font-medium text-rose-300 underline underline-offset-2 hover:text-rose-100"
                          >
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Thử lại</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
            <div ref={listEndRef} />
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(draft);
            }}
            className="border-t border-[#2B251F] bg-[#181512] p-3"
          >
            <div className="flex items-end gap-2">
              <textarea
                ref={textareaRef}
                rows={2}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Nhập câu hỏi hoặc đoạn kiến thức chưa rõ..."
                className="max-h-28 min-h-[44px] flex-1 resize-none rounded-xl border border-[#332C25] bg-[#141210] px-3 py-2 text-[13px] leading-snug text-[#F5EFE8] placeholder:text-[#786F66] focus:border-[#F07C41] focus:outline-none focus:ring-2 focus:ring-[#F07C41]/20"
              />
              <button
                type="submit"
                disabled={!draft.trim() || isSending}
                aria-label="Gửi câu hỏi"
                className="inline-flex h-[44px] w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#F07C41] text-[#141210] transition hover:bg-[#DE6B32] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isSending ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            <p className="mt-1.5 text-[11px] text-[#7F766D]">
              Enter để gửi · Shift+Enter xuống dòng
            </p>
          </form>
        </section>
      )}
    </>
  );
}
