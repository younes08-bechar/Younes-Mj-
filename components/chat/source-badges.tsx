type Source = { title: string; category: string };

export function SourceBadges({ sources }: { sources: Source[] }) {
  if (sources.length === 0) {
    return (
      <p className="mt-2 text-xs text-slate-400">
        هذه الإجابة من المعرفة العامة الموثوقة، وليست من محتوى المنصة تحديدًا.
      </p>
    );
  }

  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      <span className="text-xs text-slate-400">المصادر:</span>
      {sources.map((s) => (
        <span
          key={s.title}
          className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600"
        >
          📄 {s.title}
        </span>
      ))}
    </div>
  );
}
