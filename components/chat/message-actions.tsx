"use client";

import { useState } from "react";

type Props = {
  question: string;
  answer: string;
  sources: string[];
  disabled?: boolean;
};

const SITE_URL = "https://younes-platform.example"; // update to the real production domain on deploy

export function MessageActions({ question, answer, sources, disabled }: Props) {
  const [copied, setCopied] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);
  const [feedbackSending, setFeedbackSending] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(answer);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard API unavailable — silently ignore, non-critical feature
    }
  }

  async function sendFeedback(rating: "up" | "down") {
    if (feedback || feedbackSending || disabled) return;
    setFeedbackSending(true);
    setFeedback(rating); // optimistic — this is a lightweight nicety, not critical data
    try {
      await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, answer, rating, sources }),
      });
    } catch {
      // non-critical; don't disrupt the chat experience over a failed feedback ping
    } finally {
      setFeedbackSending(false);
    }
  }

  function shareText() {
    return `${answer}\n\n— مساعد يونس الذكي، ${SITE_URL}/assistant`;
  }

  function shareWhatsApp() {
    window.open(`https://wa.me/?text=${encodeURIComponent(shareText())}`, "_blank");
    setShareOpen(false);
  }

  function shareFacebook() {
    const url = `${SITE_URL}/assistant`;
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(
        answer.slice(0, 300)
      )}`,
      "_blank"
    );
    setShareOpen(false);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`${SITE_URL}/assistant`);
      setShareOpen(false);
    } catch {
      // ignore
    }
  }

  if (disabled) return null;

  return (
    <div className="mt-2 flex flex-wrap items-center gap-1 text-slate-400">
      <button
        onClick={() => sendFeedback("up")}
        title="إجابة مفيدة"
        className={`rounded-full p-1.5 text-sm transition hover:bg-slate-100 ${
          feedback === "up" ? "text-emerald-600" : ""
        }`}
      >
        👍
      </button>
      <button
        onClick={() => sendFeedback("down")}
        title="إجابة غير مفيدة"
        className={`rounded-full p-1.5 text-sm transition hover:bg-slate-100 ${
          feedback === "down" ? "text-rose-600" : ""
        }`}
      >
        👎
      </button>

      <span className="mx-1 h-4 w-px bg-slate-200" />

      <button
        onClick={handleCopy}
        className="rounded-full px-2 py-1 text-xs font-semibold transition hover:bg-slate-100"
      >
        {copied ? "تم النسخ ✓" : "نسخ"}
      </button>

      <div className="relative">
        <button
          onClick={() => setShareOpen((v) => !v)}
          className="rounded-full px-2 py-1 text-xs font-semibold transition hover:bg-slate-100"
        >
          مشاركة
        </button>
        {shareOpen && (
          <div className="absolute z-10 mt-1 min-w-[160px] rounded-2xl border border-slate-100 bg-white p-1.5 text-right shadow-xl">
            <button
              onClick={shareWhatsApp}
              className="block w-full rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              واتساب
            </button>
            <button
              onClick={shareFacebook}
              className="block w-full rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              فيسبوك
            </button>
            <button
              onClick={copyLink}
              className="block w-full rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              نسخ الرابط
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
