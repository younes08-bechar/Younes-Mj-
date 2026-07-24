import type { Metadata } from "next";
import Link from "next/link";
import { Cairo } from "next/font/google";
import "./globals.css";
import { LogoMark } from "@/components/logo-mark";
import { AuthNav } from "@/components/auth-nav";
import { navLinks, whatsappNumber } from "@/lib/content";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: "منصة يونس لتنمية مهارات الأطفال",
    template: "%s | منصة يونس",
  },
  description:
    "منصة عربية مجانية متخصصة في تنمية مهارات الأطفال ذوي الإعاقة الذهنية المتوسطة ومتلازمة داون وتأخر النمو وفق منهج سوقان.",
  keywords: [
    "التربية الخاصة",
    "منصة يونس",
    "منهج سوقان",
    "متلازمة داون",
    "إعاقة ذهنية متوسطة",
    "أنشطة تربوية عربية",
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body className="min-h-screen bg-[#f6f8fc] text-slate-900">
        <header className="no-print sticky top-0 z-40 border-b border-white/50 bg-white/80 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 lg:flex-row lg:items-center lg:justify-between lg:px-8">
            <Link href="/" className="shrink-0">
              <LogoMark />
            </Link>
            <nav className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-600">
              <Link
                href="/assistant"
                className="rounded-full bg-indigo-50 px-4 py-2 text-indigo-700 transition hover:bg-indigo-100"
              >
                🤖 المساعد الذكي
              </Link>
              {navLinks.map((item) => (
                <Link key={item.href} href={item.href} className="rounded-full px-4 py-2 transition hover:bg-slate-100 hover:text-slate-900">
                  {item.label}
                </Link>
              ))}
            </nav>
            <AuthNav />
          </div>
        </header>

        <main>{children}</main>

        <footer className="no-print border-t border-slate-200 bg-slate-950 text-white">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 lg:grid-cols-[1.3fr_1fr_1fr] lg:px-8">
            <div className="space-y-4">
              <LogoMark withText={false} />
              <h3 className="text-2xl font-bold">منصة يونس لتنمية مهارات الأطفال ⭐</h3>
              <p className="max-w-2xl text-sm leading-8 text-slate-300">
                مرجع عربي خيري مجاني يخدم الأطفال ذوي الإعاقة الذهنية المتوسطة ومتلازمة داون وتأخر النمو، ويدعم الأسرة والمعلم والمتخصص بأدوات عملية قابلة للتطبيق.
              </p>
            </div>
            <div>
              <h4 className="mb-4 text-lg font-bold">روابط المنصة</h4>
              <div className="grid gap-2 text-sm text-slate-300">
                {navLinks.slice(0, 6).map((item) => (
                  <Link key={item.href} href={item.href} className="transition hover:text-white">
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <h4 className="mb-4 text-lg font-bold">عن المؤلف والتواصل</h4>
              <div className="space-y-3 text-sm leading-7 text-slate-300">
                <p>إعداد وتطوير: الأستاذ م. يونس</p>
                <p>أستاذ التعليم المتخصص للأطفال ذوي الإعاقة الذهنية</p>
                <p>ولاية بشار – الجزائر</p>
                <a
                  href={`https://wa.me/${whatsappNumber}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex rounded-full bg-emerald-500 px-4 py-2 font-bold text-white transition hover:bg-emerald-400"
                >
                  واتساب: 0698854466
                </a>
              </div>
            </div>
          </div>
          <div className="border-t border-white/10 py-4 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} منصة يونس لتنمية مهارات الأطفال — مشروع تعليمي خيري مجاني.
          </div>
        </footer>

        <a
          href={`https://wa.me/${whatsappNumber}`}
          target="_blank"
          rel="noreferrer"
          aria-label="WhatsApp"
          className="no-print fixed bottom-5 left-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-2xl text-white shadow-[0_18px_40px_rgba(16,185,129,0.35)] transition hover:scale-105 hover:bg-emerald-400"
        >
          ✆
        </a>
      </body>
    </html>
  );
}
