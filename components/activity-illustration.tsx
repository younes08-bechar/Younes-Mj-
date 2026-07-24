type ActivityIllustrationProps = {
  color: string;
  title: string;
  hint: string;
};

const glyphMap: Record<string, string> = {
  "child-motion": "◎",
  "sensory-path": "◌",
  "focus-cards": "◫",
  "speech-book": "✦",
  "social-circle": "♡",
  "self-care": "☼",
  "fine-motor": "✎",
  "gross-motor": "⬒",
  "art-hand": "✿",
  "sand-play": "≈",
  "learning-game": "⌘",
};

export function ActivityIllustration({ color, title, hint }: ActivityIllustrationProps) {
  const glyph = glyphMap[hint] ?? "✦";

  return (
    <div className="relative overflow-hidden rounded-[28px] border border-white/60 bg-white/80 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur">
      <div className="absolute inset-0 opacity-20" style={{ background: `linear-gradient(135deg, ${color}, #ffffff)` }} />
      <svg viewBox="0 0 420 260" className="relative h-full w-full" role="img" aria-label={title}>
        <defs>
          <linearGradient id={`grad-${hint}`} x1="0" x2="1" y1="1" y2="0">
            <stop offset="0%" stopColor={color} stopOpacity="0.95" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.9" />
          </linearGradient>
        </defs>
        <rect x="20" y="28" width="380" height="204" rx="30" fill="url(#grad-${hint})" />
        <circle cx="88" cy="84" r="38" fill="#ffffff" fillOpacity="0.66" />
        <circle cx="138" cy="180" r="24" fill="#ffffff" fillOpacity="0.55" />
        <circle cx="336" cy="78" r="22" fill="#ffffff" fillOpacity="0.5" />
        <path d="M90 172C142 114 220 92 312 118C336 125 357 137 376 154" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" strokeDasharray="16 16" />
        <rect x="110" y="72" width="84" height="104" rx="22" fill="#ffffff" fillOpacity="0.88" />
        <rect x="226" y="84" width="102" height="82" rx="26" fill="#ffffff" fillOpacity="0.82" />
        <path d="M128 104H176" stroke={color} strokeWidth="9" strokeLinecap="round" />
        <path d="M128 126H166" stroke={color} strokeWidth="9" strokeLinecap="round" opacity="0.8" />
        <path d="M128 148H156" stroke={color} strokeWidth="9" strokeLinecap="round" opacity="0.6" />
        <text x="276" y="135" textAnchor="middle" fontSize="48" fill={color} fontFamily="Arial">{glyph}</text>
        <text x="210" y="212" textAnchor="middle" fontSize="22" fill="#0f172a" fontFamily="Arial">بطاقة فنية قابلة للطباعة</text>
      </svg>
    </div>
  );
}
