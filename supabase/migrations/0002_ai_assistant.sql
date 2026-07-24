-- ============================================================================
-- منصة يونس — Phase 2: AI Assistant + RAG knowledge base
-- ============================================================================

create extension if not exists "vector";

-- ----------------------------------------------------------------------------
-- Knowledge base: admin-managed source documents, chunked + embedded for RAG
-- ----------------------------------------------------------------------------
create type public.kb_category as enum (
  'intellectual_disability',
  'down_syndrome',
  'autism',
  'adhd',
  'learning_disabilities',
  'developmental_delay',
  'speech_language',
  'behavior',
  'daily_living',
  'communication',
  'activities',
  'parent_guidance',
  'classroom_strategies',
  'policy',
  'other'
);

create table public.knowledge_documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category public.kb_category not null default 'other',
  source_type text not null check (source_type in ('upload_pdf', 'upload_docx', 'manual_text')),
  original_filename text,
  status text not null default 'ready' check (status in ('processing', 'ready', 'error')),
  error_message text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

-- 1536 dims matches OpenAI text-embedding-3-small
create table public.knowledge_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.knowledge_documents (id) on delete cascade,
  chunk_index int not null,
  content text not null,
  embedding vector(1536),
  created_at timestamptz not null default now()
);

create index knowledge_chunks_document_id_idx on public.knowledge_chunks (document_id);
create index knowledge_chunks_embedding_idx on public.knowledge_chunks
  using ivfflat (embedding vector_cosine_ops) with (lists = 100);

-- Vector similarity search used by the RAG retrieval step.
create function public.match_knowledge_chunks(
  query_embedding vector(1536),
  match_count int default 6,
  min_similarity float default 0.3
)
returns table (
  chunk_id uuid,
  document_id uuid,
  document_title text,
  category public.kb_category,
  content text,
  similarity float
)
language sql stable
as $$
  select
    kc.id as chunk_id,
    kc.document_id,
    kd.title as document_title,
    kd.category,
    kc.content,
    1 - (kc.embedding <=> query_embedding) as similarity
  from public.knowledge_chunks kc
  join public.knowledge_documents kd on kd.id = kc.document_id
  where kd.status = 'ready'
    and 1 - (kc.embedding <=> query_embedding) >= min_similarity
  order by kc.embedding <=> query_embedding
  limit match_count;
$$;

-- ----------------------------------------------------------------------------
-- Chat: conversations + messages (per-user history, remembered across turns)
-- ----------------------------------------------------------------------------
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null default 'محادثة جديدة',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  used_knowledge_chunk_ids uuid[],
  created_at timestamptz not null default now()
);

create index conversations_user_id_idx on public.conversations (user_id);
create index messages_conversation_id_idx on public.messages (conversation_id);

-- ----------------------------------------------------------------------------
-- RLS
-- ----------------------------------------------------------------------------
alter table public.knowledge_documents enable row level security;
alter table public.knowledge_chunks enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;

-- Knowledge base: any signed-in user can read (the assistant needs it for every role);
-- only admins manage it.
create policy "knowledge_documents: read for authenticated" on public.knowledge_documents
  for select using (auth.uid() is not null);

create policy "knowledge_documents: admin write" on public.knowledge_documents
  for all using (public.current_role() = 'admin')
  with check (public.current_role() = 'admin');

create policy "knowledge_chunks: read for authenticated" on public.knowledge_chunks
  for select using (auth.uid() is not null);

create policy "knowledge_chunks: admin write" on public.knowledge_chunks
  for all using (public.current_role() = 'admin')
  with check (public.current_role() = 'admin');

-- Conversations/messages: strictly private to the owning user (admins do NOT get a
-- blanket read here — parent/teacher chats with the assistant may contain sensitive
-- info about a child, so only the user themselves can read their own history).
create policy "conversations: owner only" on public.conversations
  for all using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "messages: owner only" on public.messages
  for all using (
    exists (select 1 from public.conversations c where c.id = messages.conversation_id and c.user_id = auth.uid())
  )
  with check (
    exists (select 1 from public.conversations c where c.id = messages.conversation_id and c.user_id = auth.uid())
  );
