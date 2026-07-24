-- ============================================================================
-- منصة يونس — Phase 5: Activities + Technical Cards CMS (same architecture
-- as Articles: admin-managed, embedded for semantic search, publicly readable)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Activities
-- ----------------------------------------------------------------------------
create table public.activities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  domain_slug text not null,
  domain_title text not null,
  domain_color text not null default '#7C9CF5',
  title text not null,
  summary text not null,
  general_objective text not null default '',
  procedural_objective text not null default '',
  target_age text not null default '',
  difficulty text not null default '',
  duration text not null default '',
  required_materials text[] not null default '{}',
  preparation text[] not null default '{}',
  warmup text[] not null default '{}',
  application text[] not null default '{}',
  reinforcement text[] not null default '{}',
  evaluation text[] not null default '{}',
  expected_outcomes text[] not null default '{}',
  reinforcement_techniques text[] not null default '{}',
  common_mistakes text[] not null default '{}',
  parent_recommendations text[] not null default '{}',
  teacher_recommendations text[] not null default '{}',
  safety_notes text[] not null default '{}',
  adaptations text[] not null default '{}',
  visual_hint text not null default '',
  keywords text[] not null default '{}',
  embedding vector(1536),
  published boolean not null default true,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index activities_domain_slug_idx on public.activities (domain_slug);
create index activities_published_idx on public.activities (published, created_at desc);
create index activities_embedding_idx on public.activities
  using ivfflat (embedding vector_cosine_ops) with (lists = 50);

alter table public.activities enable row level security;

create policy "activities: public read published" on public.activities
  for select using (published = true or public.current_role() = 'admin');

create policy "activities: admin write" on public.activities
  for all using (public.current_role() = 'admin')
  with check (public.current_role() = 'admin');

create function public.match_activities(
  query_embedding vector(1536),
  match_count int default 3,
  min_similarity float default 0.25
)
returns table (
  id uuid,
  slug text,
  title text,
  summary text,
  domain_title text,
  domain_color text,
  similarity float
)
language sql stable
as $$
  select a.id, a.slug, a.title, a.summary, a.domain_title, a.domain_color,
         1 - (a.embedding <=> query_embedding) as similarity
  from public.activities a
  where a.published = true
    and a.embedding is not null
    and 1 - (a.embedding <=> query_embedding) >= min_similarity
  order by a.embedding <=> query_embedding
  limit match_count;
$$;

-- ----------------------------------------------------------------------------
-- Technical cards (printable templates: lesson plans, observation forms,
-- family routine boards, etc.)
-- ----------------------------------------------------------------------------
create table public.technical_cards (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null default 'أولياء الأمور',
  intro text not null default '',
  sections jsonb not null default '[]',
  embedding vector(1536),
  published boolean not null default true,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index technical_cards_published_idx on public.technical_cards (published, created_at desc);
create index technical_cards_embedding_idx on public.technical_cards
  using ivfflat (embedding vector_cosine_ops) with (lists = 50);

alter table public.technical_cards enable row level security;

create policy "technical_cards: public read published" on public.technical_cards
  for select using (published = true or public.current_role() = 'admin');

create policy "technical_cards: admin write" on public.technical_cards
  for all using (public.current_role() = 'admin')
  with check (public.current_role() = 'admin');

create function public.match_technical_cards(
  query_embedding vector(1536),
  match_count int default 3,
  min_similarity float default 0.25
)
returns table (
  id uuid,
  slug text,
  title text,
  intro text,
  category text,
  similarity float
)
language sql stable
as $$
  select t.id, t.slug, t.title, t.intro, t.category,
         1 - (t.embedding <=> query_embedding) as similarity
  from public.technical_cards t
  where t.published = true
    and t.embedding is not null
    and 1 - (t.embedding <=> query_embedding) >= min_similarity
  order by t.embedding <=> query_embedding
  limit match_count;
$$;

-- ----------------------------------------------------------------------------
-- Starter seed content (no embeddings — populated by the app on first edit,
-- or run the backfill script in SETUP.md after setting OPENAI_API_KEY).
-- This replaces the old templated placeholder activities that used to live
-- in lib/content.ts; add real content going forward from /admin/activities
-- and /admin/technical-cards.
-- ----------------------------------------------------------------------------
insert into public.technical_cards (slug, title, category, intro, sections) values
('summer-week-plan', 'برنامج صيفي أسبوعي', 'أولياء الأمور',
 'قالب عملي لتوزيع الأنشطة المنزلية خلال خمسة أيام مع توازن بين الحركة واللغة والاستقلالية.',
 '[{"heading":"قبل البدء","items":["حدد وقتاً ثابتاً","اختر معززاً واحداً","جهّز ركن النشاط"]},{"heading":"الفترة الصباحية","items":["تهيئة حركية","نشاط مجال رئيسي","استراحة حسية"]},{"heading":"الفترة المسائية","items":["مراجعة قصيرة","نشاط فني أو رملي","ختم الإنجاز"]}]'::jsonb),
('daily-routine-board', 'لوحة الروتين اليومي', 'أولياء الأمور',
 'نموذج بصري سهل للطباعة يساعد الطفل على توقع تسلسل اليوم وتقليل الارتباك.',
 '[{"heading":"الصباح","items":["استيقاظ","غسل الوجه","فطور","نشاط قصير"]},{"heading":"منتصف اليوم","items":["راحة","مهمة استقلالية","وجبة"]},{"heading":"المساء","items":["لعب منظم","قصة","نوم"]}]'::jsonb),
('reinforcement-tracker', 'سجل التعزيز الإيجابي', 'أولياء الأمور',
 'ورقة متابعة بسيطة لتحديد السلوك المستهدف وعدد المحاولات والتعزيز المستخدم.',
 '[{"heading":"السلوك المستهدف","items":["الجلوس","إنهاء المهمة","الطلب المناسب"]},{"heading":"نوع التعزيز","items":["لفظي","نجوم","نشاط مفضل"]},{"heading":"ملاحظات","items":["وقت النجاح","درجة المساعدة","خطة الغد"]}]'::jsonb),
('lesson-plan-sheet', 'ورقة تخطيط الحصة', 'المعلم',
 'نموذج مختصر لتحديد الهدف العام والهدف الإجرائي وخطوات سوقان ومؤشرات القياس.',
 '[{"heading":"الهدف","items":["هدف عام","هدف إجرائي","معيار نجاح"]},{"heading":"مراحل سوقان","items":["تمهيد","تطبيق","تثبيت"]},{"heading":"التقويم","items":["نوع المساعدة","مدة الانتباه","قرار المتابعة"]}]'::jsonb),
('observation-form', 'استمارة الملاحظة الصفية', 'المعلم',
 'قالب لتدوين مستوى الانتباه والتفاعل والاستجابة الحسية واللغة أثناء النشاط.',
 '[{"heading":"السلوك","items":["بدء المهمة","الاستمرار","الانتقال بين الخطوات"]},{"heading":"التواصل","items":["فهم التعليمات","الطلب","الاستجابة للاسم"]},{"heading":"الحس والحركة","items":["التحمل","التوازن","التنظيم"]}]'::jsonb),
('evaluation-form', 'استمارة التقويم المرحلي', 'المعلم',
 'ورقة متابعة مرحلية لقياس التقدم كل أسبوعين واتخاذ قرار التثبيت أو التدرج.',
 '[{"heading":"المهارات المكتسبة","items":["تم دون مساعدة","تم بإشارة","تم بمساعدة كاملة"]},{"heading":"العوائق","items":["تشتت","إرهاق","حساسية حسية"]},{"heading":"القرار","items":["إعادة التدريب","الانتقال للنشاط التالي","تعميم منزلي"]}]'::jsonb);

insert into public.activities (
  slug, domain_slug, domain_title, domain_color, title, summary,
  general_objective, procedural_objective, target_age, difficulty, duration,
  required_materials, preparation, warmup, application, reinforcement, evaluation,
  expected_outcomes, reinforcement_techniques, common_mistakes,
  parent_recommendations, teacher_recommendations, safety_notes, adaptations,
  visual_hint, keywords
) values
(
  'balance-beam-colors', 'psychomotor-education', 'التربية النفسية الحركية', '#7C9CF5',
  'ممر التوازن بالألوان',
  'نشاط حركي يستخدم ممرًا ملونًا على الأرض لتنمية التوازن والتناسق الحركي لدى الأطفال ذوي الإعاقة الذهنية المتوسطة ومتلازمة داون.',
  'تنمية التوازن الحركي والوعي بالمكان من خلال المشي على ممر بصري واضح.',
  'أن يعبر الطفل الممر الملون محافظًا على توازنه مع تقليل المساعدة تدريجيًا عبر ثلاث محاولات متتالية.',
  '4-8 سنوات', 'متوسط', '15-20 دقيقة',
  array['شريط لاصق ملون أو حبل مسطح','بطاقة تعزيز','مؤقت بصري'],
  array['تحديد مسار مستقيم بطول 3 أمتار بشريط لاصق على أرض غير زلقة','إزالة أي عوائق من حول المسار','تجهيز معزز مناسب مسبقًا'],
  array['الاقتراب من الطفل بهدوء واستخدام اسمه','عرض نموذج قصير للمشي على الخط مع عبارة: شاهد، ثم جرّب','تشجيع الطفل على الوقوف عند بداية الخط'],
  array['مطالبة الطفل بالمشي فوق الخط خطوة بخطوة','تقديم مساعدة جسدية خفيفة عند الحاجة (مسك اليد)','تكرار المحاولة 3 مرات مع تقليل المساعدة تدريجيًا'],
  array['تكرار النشاط في نهاية الجلسة دون مساعدة للتأكد من الإتقان','ربط النشاط بلعبة قصيرة مشابهة لتثبيت المهارة'],
  array['تسجيل عدد المحاولات الناجحة دون مساعدة','ملاحظة مستوى التوازن والثقة أثناء الأداء'],
  array['تحسّن ملحوظ في الاتزان أثناء المشي','زيادة الثقة بالنفس عند الحركة في مساحات ضيقة'],
  array['تعزيز لفظي فوري بعد كل خطوة صحيحة','ملصق أو نجمة عند إتمام الممر كاملاً'],
  array['التسرع وعدم إعطاء وقت كافٍ للطفل','استخدام مسار طويل جدًا في البداية'],
  array['كرر النشاط في المنزل باستخدام خط على الأرض أو حافة سجادة','احرص على تشجيع الطفل دون انتقاد الأخطاء'],
  array['ابدأ بمسار قصير جدًا مع أطفال جدد على النشاط','وثّق الملاحظات في سجل التعزيز الإيجابي بعد كل جلسة'],
  array['تأكد أن الأرضية غير زلقة وخالية من العوائق الحادة','أوقف النشاط فورًا عند ظهور علامات تعب أو دوار'],
  array['استخدم كرسيًا أو دعامة جانبية للأطفال ذوي صعوبات توازن أكبر','قلّص طول المسار للأطفال الأصغر سنًا'],
  'child-motion', array['توازن','حركة','تناسق','ممر ملون']
),
(
  'sensory-bin-textures', 'sensory-motor-education', 'التربية الحسية الحركية', '#57C7B6',
  'صندوق الملمس الحسي',
  'نشاط حسي يستخدم صندوقًا يحوي مواد متعددة الملمس (أرز، قطن، رمل) لتنمية المعالجة الحسية والاستكشاف اليدوي.',
  'تنمية التكامل الحسي عبر اللمس والاستكشاف اليدوي الآمن.',
  'أن يستكشف الطفل ثلاث مواد حسية مختلفة ويصنّفها حسب الملمس بمساعدة بصرية.',
  '3-7 سنوات', 'سهل', '10-15 دقيقة',
  array['صندوق بلاستيكي ضحل','أرز ملوّن وقطن وحبوب كبيرة الحجم','ملاعق وأكواب صغيرة'],
  array['تعبئة الصندوق بالمواد الحسية المختارة','التأكد من خلو المواد من أجزاء صغيرة قد تشكل خطر اختناق','تجهيز مكان يسهل تنظيفه'],
  array['تقديم الصندوق للطفل وتشجيعه على النظر ثم اللمس','نمذجة الاستكشاف بيد المعلم أو الوالد أولاً'],
  array['ترك الطفل يستكشف المواد بحرية لدقائق قليلة','توجيهه لنقل المواد بالملعقة من كوب لآخر','تسمية كل ملمس بصوت واضح: ناعم، خشن، بارد'],
  array['تكرار النشاط بمواد جديدة في جلسة لاحقة لتوسيع الخبرة الحسية'],
  array['ملاحظة مدى تقبّل الطفل للملمس دون رفض أو انزعاج شديد','تسجيل عدد المواد التي تفاعل معها الطفل بإيجابية'],
  array['تحسن تقبّل الأنسجة المختلفة','زيادة مدة الانتباه أثناء اللعب الحسي المنظم'],
  array['تعليق إيجابي فوري عند كل محاولة استكشاف جديدة','السماح بدقيقة لعب حر كمكافأة بعد إتمام المهمة'],
  array['إجبار الطفل على لمس مادة يرفضها بشدة','ترك المواد الصغيرة دون إشراف قد تشكل خطر ابتلاع'],
  array['كرر النشاط بمواد منزلية آمنة كالعدس أو القطن','لاحظ أي رفض حسي شديد وشاركه مع المختص إن تكرر'],
  array['قدّم بديلاً لأي طفل لديه حساسية حسية معروفة تجاه ملمس معين','استخدم النشاط كتهيئة قبل مهام أكاديمية تتطلب تركيزًا'],
  array['أشرف على الطفل بشكل مستمر لمنع وضع المواد في الفم','تجنّب المواد الحادة أو شديدة الصغر'],
  array['استخدم مواد أكبر حجمًا للأطفال الذين ما زالوا يضعون الأشياء في أفواههم','قلّل كمية المواد للأطفال شديدي الحساسية الحسية'],
  'sensory-path', array['حس','ملمس','استكشاف','تكامل حسي']
),
(
  'picture-request-cards', 'language-communication', 'تنمية اللغة والتواصل', '#8D7CF5',
  'بطاقات الطلب المصورة',
  'نشاط تواصل بديل يستخدم بطاقات مصورة (PECS مبسّط) لمساعدة الطفل غير الناطق أو محدود اللغة على التعبير عن احتياجاته.',
  'تنمية مهارة التواصل الوظيفي عبر تبادل بطاقة صورة للتعبير عن رغبة.',
  'أن يبادر الطفل بتسليم بطاقة الصورة المناسبة للحصول على غرض مرغوب في 3 من 5 محاولات.',
  '3-10 سنوات', 'متوسط', '10 دقائق لكل جلسة',
  array['بطاقات مصورة لأشياء يحبها الطفل (طعام، لعبة)','لوحة أو مجلد صغير لحفظ البطاقات'],
  array['اختيار غرضين إلى ثلاثة يفضلهما الطفل فعليًا','تجهيز بطاقة مصورة واضحة لكل غرض'],
  array['وضع الغرض المرغوب أمام الطفل مع إبعاده قليلاً','مسك البطاقة أمام الطفل لجذب انتباهه'],
  array['مساعدة الطفل جسديًا على أخذ البطاقة وتسليمها للبالغ','تسليم الغرض فور تسليم البطاقة مباشرة مع تسميته لفظيًا','تكرار المحاولة مع تقليل المساعدة الجسدية تدريجيًا'],
  array['تكرار النشاط في أوقات مختلفة من اليوم مع أغراض متنوعة'],
  array['تسجيل عدد المرات التي بادر فيها الطفل دون مساعدة جسدية كاملة'],
  array['زيادة المبادرات التواصلية العفوية','تقليل نوبات الإحباط الناتجة عن عدم القدرة على التعبير'],
  array['تسليم الغرض فورًا كتعزيز طبيعي مرتبط بالتواصل','ابتسامة وتفاعل حماسي عند كل محاولة تواصل'],
  array['تأخير تسليم الغرض بعد التبادل مما يضعف الرابط بين البطاقة والنتيجة','استخدام بطاقات لأغراض لا يفضلها الطفل فعليًا'],
  array['استخدم نفس البطاقات في المنزل مع نفس الأغراض المفضلة','احتفظ بمجلد بطاقات صغير يسهل حمله خارج المنزل'],
  array['وسّع المفردات تدريجيًا بإضافة بطاقة جديدة كل أسبوعين','نسّق مع أخصائي النطق لضبط وتيرة التقدم'],
  array['تأكد أن حواف البطاقات غير حادة خصوصًا مع الأطفال الصغار'],
  array['استخدم صورًا فوتوغرافية حقيقية بدل الرسوم للأطفال الأصغر سنًا أو الأكثر حاجة لتفصيل بصري واضح'],
  'speech-book', array['تواصل','بطاقات مصورة','لغة','PECS']
);
