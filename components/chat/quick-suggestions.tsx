"use client";

import { useState } from "react";
import { PARENT_SUGGESTIONS, TEACHER_SUGGESTIONS } from "@/lib/ai/quick-suggestions";

export function QuickSuggestions({ onPick }: { onPick: (text: string) => void }) {
  const [tab, setTab] = useState<"parent" | "teacher">("parent");
  const suggestions = tab === "parent" ? PARENT_SUGGESTIONS : TEACHER_SUGGESTIONS;

  return (
    <div className="mx-auto mt-6 max-w-lg">
      <div className="flex justify-center gap-2">
        <button
          onClick={() => setTab("parent")}
          className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
            tab === "parent" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"
          }`}
        >
          لأولياء الأمور
        </button>
        <button
          onClick={() => setTab("teacher")}
          className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
            tab === "teacher" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"
          }`}
        >
          للمعلّمين
        </button>
      </div>

      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {suggestions.map((s) => (
          <button
            key={s}
            onClick={() => onPick(s)}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
