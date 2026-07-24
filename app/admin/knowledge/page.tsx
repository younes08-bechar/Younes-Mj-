import { KnowledgeBaseManager } from "@/components/admin/knowledge-base-manager";

export const metadata = { title: "قاعدة المعرفة" };

export default function AdminKnowledgePage() {
  return (
    <div className="container-shell py-8 md:py-10">
      <h1 className="section-title">قاعدة المعرفة (RAG)</h1>
      <p className="mt-2 section-copy !text-sm">
        كل وثيقة تُرفع هنا تُقسّم إلى مقاطع وتُحوَّل إلى تمثيلات دلالية (embeddings)، ويبحث المساعد
        الذكي فيها أولاً قبل اللجوء إلى معرفته العامة.
      </p>
      <div className="mt-8">
        <KnowledgeBaseManager />
      </div>
    </div>
  );
}
