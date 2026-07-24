type LogoMarkProps = {
  size?: number;
  withText?: boolean;
};

export function LogoMark({ size = 64, withText = true }: LogoMarkProps) {
  return (
    <div className="flex items-center gap-3">
      <svg width={size} height={size} viewBox="0 0 88 88" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="book" x1="10" x2="78" y1="72" y2="16" gradientUnits="userSpaceOnUse">
            <stop stopColor="#57C7B6" />
            <stop offset="1" stopColor="#7C9CF5" />
          </linearGradient>
          <linearGradient id="leaf" x1="44" x2="44" y1="10" y2="50" gradientUnits="userSpaceOnUse">
            <stop stopColor="#6CCB77" />
            <stop offset="1" stopColor="#F2C94C" />
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="80" height="80" rx="28" fill="#F7F5FF" />
        <path d="M20 58C20 52.477 24.477 48 30 48H43V67H28C23.582 67 20 63.418 20 59V58Z" fill="url(#book)" opacity="0.95"/>
        <path d="M68 58C68 52.477 63.523 48 58 48H45V67H60C64.418 67 68 63.418 68 59V58Z" fill="url(#book)" opacity="0.95"/>
        <path d="M44 20C36 26 33 35 36 44C41 42 45 37 46 30C47 37 50 42 56 44C57 35 53 26 44 20Z" fill="url(#leaf)"/>
        <path d="M44 31V49" stroke="#4A5CD1" strokeWidth="3.5" strokeLinecap="round"/>
        <circle cx="44" cy="44" r="6" fill="#F59E66"/>
        <path d="M34 56C37.5 52.667 40.833 51 44 51C47.167 51 50.5 52.667 54 56" stroke="#F28DA5" strokeWidth="3.5" strokeLinecap="round"/>
      </svg>
      {withText ? (
        <div>
          <p className="text-sm font-semibold text-slate-500">منصة يونس لتنمية مهارات الأطفال</p>
          <p className="text-xs text-slate-400">تعليم عربي متخصص • مجاني • RTL</p>
        </div>
      ) : null}
    </div>
  );
}
