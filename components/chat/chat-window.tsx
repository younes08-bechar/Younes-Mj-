"use client";

import { useEffect, useRef, useState } from "react";
import { MessageActions } from "./message-actions";
import { SourceBadges } from "./source-badges";
import { RelatedContent } from "./related-content";
import { VoiceInputButton } from "./voice-input-button";
import { QuickSuggestions } from "./quick-suggestions";

type Source = { title: string; category: string };
type RelatedArticle = { slug: string; title: string; excerpt: string; category: string; coverEmoji: string };
type RelatedActivity = { slug: string; title: string; summary: string; domainTitle: string; domainColor: string };
type RelatedTechnicalCard = { slug: string; title: string; intro: string; category: string };

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
  relatedArticles?: RelatedArticle[];
  relatedActivities?: RelatedActivity[];
  relatedTechnicalCards?: RelatedTechnicalCard[];
  pending?: boolean;
};

const STORAGE_KEY = "younes-assistant-chat-v2";
const MAX_STORED_MESSAGES = 40;

function parseSseChunk(raw: string): { event: string; data: unknown }[] {
  return raw
    .split("\n\n")
    .filter(Boolean)
    .map((block) => {
      const lines = block.split("\n");
      const eventLine = lines.find((l) => l.startsWith("event:"));
      const dataLine = lines.find((l) => l.startsWith("data:"));
      const event = eventLine?.replace("event:", "").trim() ?? "message";
      const dataRaw = dataLine?.replace("data:", "").trim() ?? "{}";
      let data: unknown = {};
      try {
        data = JSON.parse(dataRaw);
      } catch {
        // ignore malformed chunk
      }
      return { event, data };
    });
}

export function ChatWindow() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const hydrated = useRef(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setMessages(JSON.parse(saved));
    } catch {
      // ignore corrupted local storage
    }
    hydrated.current = true;
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(messages.slice(-MAX_STORED_MESSAGES).map((m) => ({ ...m, pending: undefined })))
      );
    } catch {
      // storage full or unavailable — non-fatal
    }
  }, [messages]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  function startNewConversation() {
    setMessages([]);
    setError(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }

  async function sendMessage(overrideText?: string) {
    const text = (overrideText ?? input).trim();
    if (!text || isStreaming) return;

    setInput("");
    setError(null);
    setIsStreaming(true);

    const historyForRequest = messages.slice(-12).map((m) => ({ role: m.role, content: m.content }));

    const userMsg: ChatMessage = { id: `local-${Date.now()}`, role: "user", content: text };
    const assistantMsgId = `local-assistant-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: assistantMsgId, role: "assistant", content: "", pending: true },
    ]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history: historyForRequest }),
      });

      if (!res.ok || !res.body) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error ?? "حدث خطأ غير متوقع.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";

        for (const raw of events) {
          const parsed = parseSseChunk(raw + "\n\n");
          for (const { event, data } of parsed) {
            if (event === "meta") {
              const { sources, relatedArticles, relatedActivities, relatedTechnicalCards } = data as {
                sources: Source[];
                relatedArticles: RelatedArticle[];
                relatedActivities: RelatedActivity[];
                relatedTechnicalCards: RelatedTechnicalCard[];
              };
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId
                    ? { ...m, sources, relatedArticles, relatedActivities, relatedTechnicalCards }
                    : m
                )
              );
            } else if (event === "token") {
              const { delta } = data as { delta: string };
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId ? { ...m, content: m.content + delta, pending: false } : m
                )
              );
            } else if (event === "error") {
              const { error } = data as { error: string };
              setError(error);
            }
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذّر الاتصال بالمساعد.");
    } finally {
      setIsStreaming(false);
      setMessages((prev) => prev.map((m) => (m.pending ? { ...m, pending: false } : m)));
    }
  }

  function precedingQuestion(assistantIndex: number): string {
    for (let i = assistantIndex - 1; i >= 0; i--) {
      if (messages[i].role === "user") return messages[i].content;
    }
    return "";
  }

  return (
    <div className="section-card flex h-[calc(100vh-180px)] flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-100 px-6 py-3">
        <p className="text-sm font-semibold text-slate-500">
          محادثتك محفوظة في هذا المتصفح فقط — لا حاجة لتسجيل الدخول.
        </p>
        {messages.length > 0 && (
          <button
            onClick={startNewConversation}
            className="rounded-full px-4 py-1.5 text-xs font-bold text-slate-500 transition hover:bg-slate-100"
          >
            محادثة جديدة
          </button>
        )}
      </div>

      <div ref={scrollRef} className="flex-1 space-y-5 overflow-y-auto p-6">
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <p className="text-2xl font-extrabold text-slate-900">مرحبًا 👋</p>
            <p className="mt-2 max-w-md text-sm leading-7 text-slate-500">
              أنا مساعد يونس، متخصص في التربية الخاصة. اسألني عن التوحد، متلازمة داون، صعوبات
              التعلّم، استراتيجيات التعامل في المنزل، أو أي نشاط تربوي تحتاجه.
            </p>
            <QuickSuggestions onPick={(text) => sendMessage(text)} />
          </div>
        )}

        {messages.map((m, i) => (
          <div key={m.id} className={`flex ${m.role === "user" ? "justify-start" : "justify-end"}`}>
            <div className="max-w-[85%]">
              <div
                className={`whitespace-pre-wrap rounded-3xl px-5 py-3 text-sm leading-7 ${
                  m.role === "user"
                    ? "bg-slate-100 text-slate-800"
                    : "bg-indigo-600 text-white shadow-[0_10px_30px_rgba(79,70,229,0.25)]"
                }`}
              >
                {m.content || (m.pending ? "…" : "")}
              </div>

              {m.role === "assistant" && !m.pending && m.content && (
                <>
                  {m.sources && <SourceBadges sources={m.sources} />}
                  <RelatedContent
                    articles={m.relatedArticles ?? []}
                    activities={m.relatedActivities ?? []}
                    technicalCards={m.relatedTechnicalCards ?? []}
                  />
                  <MessageActions
                    question={precedingQuestion(i)}
                    answer={m.content}
                    sources={(m.sources ?? []).map((s) => s.title)}
                  />
                </>
              )}
            </div>
          </div>
        ))}

        {error && (
          <p className="rounded-2xl bg-rose-50 px-4 py-3 text-center text-sm font-semibold text-rose-600">
            {error}
          </p>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="flex items-end gap-2 border-t border-slate-100 p-4"
      >
        <VoiceInputButton
          disabled={isStreaming}
          onTranscript={(text) => setInput((prev) => (prev ? `${prev} ${text}` : text))}
        />
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendMessage();
            }
          }}
          rows={1}
          placeholder="اكتب سؤالك هنا..."
          className="max-h-40 flex-1 resize-none rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
        />
        <button
          type="submit"
          disabled={isStreaming || !input.trim()}
          className="shrink-0 rounded-full bg-slate-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-50"
        >
          {isStreaming ? "..." : "إرسال"}
        </button>
      </form>
    </div>
  );
}
