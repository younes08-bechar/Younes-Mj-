import { ChatWindow } from "@/components/chat/chat-window";

export const metadata = {
  title: "المساعد الذكي",
};

export default function AssistantPage() {
  return (
    <div className="container-shell py-6 md:py-8">
      <div className="mb-4">
        <h1 className="section-title">مساعد يونس الذكي</h1>
        <p className="mt-1 text-sm text-slate-500">
          مجاني ومتاح للجميع، بلا تسجيل دخول. إجابات مبنية على قاعدة معرفة المنصة أولاً، مع دعم
          كامل للعربية والفرنسية.
        </p>
      </div>
      <ChatWindow />
    </div>
  );
}
