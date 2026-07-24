import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { extractText } from "@/lib/ai/extract-text";
import { chunkText } from "@/lib/ai/chunk-text";
import { embedBatch } from "@/lib/ai/rag";
import type { KbCategory } from "@/lib/supabase/types";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, isAdmin: false as const };

  const { data } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  const profile = data as { role: string } | null;

  return { supabase, user, isAdmin: profile?.role === "admin" };
}

export async function GET() {
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) {
    return NextResponse.json({ error: "هذه الصفحة مخصصة للإدارة فقط." }, { status: 403 });
  }

  const { data, error } = await supabase
    .from("knowledge_documents")
    .select("id, title, category, source_type, original_filename, status, error_message, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: "تعذّر جلب الوثائق." }, { status: 500 });
  }

  return NextResponse.json({ documents: data });
}

export async function POST(request: Request) {
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin || !user) {
    return NextResponse.json({ error: "هذه الصفحة مخصصة للإدارة فقط." }, { status: 403 });
  }

  const formData = await request.formData();
  const title = String(formData.get("title") ?? "").trim();
  const category = String(formData.get("category") ?? "other") as KbCategory;
  const manualText = String(formData.get("content") ?? "").trim();
  const file = formData.get("file") as File | null;

  if (!title) {
    return NextResponse.json({ error: "العنوان مطلوب." }, { status: 400 });
  }
  if (!manualText && !file) {
    return NextResponse.json({ error: "أرفق ملفًا أو أدخل نصًا." }, { status: 400 });
  }

  let sourceType: "upload_pdf" | "upload_docx" | "manual_text" = "manual_text";
  let originalFilename: string | null = null;
  let rawText = manualText;

  if (file) {
    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    const isDocx =
      file.type.includes("wordprocessingml") || file.name.toLowerCase().endsWith(".docx");

    if (!isPdf && !isDocx) {
      return NextResponse.json(
        { error: "الملفات المدعومة حاليًا: PDF و DOCX فقط." },
        { status: 400 }
      );
    }

    sourceType = isPdf ? "upload_pdf" : "upload_docx";
    originalFilename = file.name;
    const buffer = Buffer.from(await file.arrayBuffer());
    rawText = await extractText(buffer, sourceType);
  }

  const { data: document, error: insertError } = await (supabase
    .from("knowledge_documents") as any)
    .insert({
      title,
      category,
      source_type: sourceType,
      original_filename: originalFilename,
      status: "processing",
      created_by: user.id,
    })
    .select("id")
    .single();

  if (insertError || !document) {
    return NextResponse.json({ error: "تعذّر إنشاء الوثيقة." }, { status: 500 });
  }

  try {
    const chunks = chunkText(rawText);

    if (chunks.length === 0) {
      await (supabase
        .from("knowledge_documents") as any)
        .update({ status: "error", error_message: "لم يتم العثور على نص قابل للفهرسة." })
        .eq("id", document.id);
      return NextResponse.json({ error: "لم يتم العثور على نص قابل للفهرسة في الملف." }, { status: 422 });
    }

    const embeddings = await embedBatch(chunks);

    const rows = chunks.map((content, i) => ({
      document_id: document.id,
      chunk_index: i,
      content,
      embedding: embeddings[i],
    }));

    const { error: chunksError } = await (supabase.from("knowledge_chunks") as any).insert(rows);
    if (chunksError) throw chunksError;

    await (supabase.from("knowledge_documents") as any).update({ status: "ready" }).eq("id", document.id);

    return NextResponse.json({ ok: true, documentId: document.id, chunkCount: chunks.length });
  } catch (err) {
    console.error("knowledge base ingestion failed", err);
    await (supabase
      .from("knowledge_documents") as any)
      .update({
        status: "error",
        error_message: err instanceof Error ? err.message : "خطأ غير معروف",
      })
      .eq("id", document.id);
    return NextResponse.json({ error: "فشلت معالجة الوثيقة أثناء الفهرسة." }, { status: 500 });
  }
}