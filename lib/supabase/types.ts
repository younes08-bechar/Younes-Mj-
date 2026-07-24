// Hand-written types mirroring supabase/migrations/0001_init.sql.
// Once the project is linked to a real Supabase instance, regenerate with:
//   npx supabase gen types typescript --project-id <id> > lib/supabase/types.ts

export type UserRole = "admin" | "teacher" | "parent";

export type KbCategory =
  | "intellectual_disability"
  | "down_syndrome"
  | "autism"
  | "adhd"
  | "learning_disabilities"
  | "developmental_delay"
  | "speech_language"
  | "behavior"
  | "daily_living"
  | "communication"
  | "activities"
  | "parent_guidance"
  | "classroom_strategies"
  | "policy"
  | "other";

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          role: UserRole;
          full_name: string;
          phone: string | null;
          avatar_url: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          role?: UserRole;
          full_name: string;
          phone?: string | null;
          avatar_url?: string | null;
          created_at?: string;
        };
        Update: Partial<{
          role: UserRole;
          full_name: string;
          phone: string | null;
          avatar_url: string | null;
        }>;
      };
      students: {
        Row: {
          id: string;
          full_name: string;
          birth_date: string | null;
          gender: string | null;
          diagnosis: string | null;
          skill_level: string | null;
          class_name: string | null;
          teacher_id: string | null;
          parent_id: string | null;
          progress: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          full_name: string;
          birth_date?: string | null;
          gender?: string | null;
          diagnosis?: string | null;
          skill_level?: string | null;
          class_name?: string | null;
          teacher_id?: string | null;
          parent_id?: string | null;
          progress?: number;
          created_at?: string;
        };
        Update: Partial<{
          full_name: string;
          birth_date: string | null;
          gender: string | null;
          diagnosis: string | null;
          skill_level: string | null;
          class_name: string | null;
          teacher_id: string | null;
          parent_id: string | null;
          progress: number;
        }>;
      };
      student_notes: {
        Row: {
          id: string;
          student_id: string;
          author_id: string;
          body: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          author_id: string;
          body: string;
          created_at?: string;
        };
        Update: Partial<{ body: string }>;
      };
      evaluations: {
        Row: {
          id: string;
          student_id: string;
          domain_slug: string;
          score: number;
          recorded_by: string;
          recorded_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          domain_slug: string;
          score: number;
          recorded_by: string;
          recorded_at?: string;
        };
        Update: Partial<{ score: number }>;
      };
      knowledge_documents: {
        Row: {
          id: string;
          title: string;
          category: KbCategory;
          source_type: "upload_pdf" | "upload_docx" | "manual_text";
          original_filename: string | null;
          status: "processing" | "ready" | "error";
          error_message: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          category?: KbCategory;
          source_type: "upload_pdf" | "upload_docx" | "manual_text";
          original_filename?: string | null;
          status?: "processing" | "ready" | "error";
          error_message?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: Partial<{
          title: string;
          category: KbCategory;
          status: "processing" | "ready" | "error";
          error_message: string | null;
        }>;
      };
      knowledge_chunks: {
        Row: {
          id: string;
          document_id: string;
          chunk_index: number;
          content: string;
          embedding: number[] | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          document_id: string;
          chunk_index: number;
          content: string;
          embedding?: number[] | null;
          created_at?: string;
        };
        Update: Partial<{ content: string; embedding: number[] | null }>;
      };
      articles: {
        Row: {
          id: string;
          slug: string;
          title: string;
          excerpt: string;
          body: string;
          category: string;
          cover_emoji: string;
          published: boolean;
          embedding: number[] | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          title: string;
          excerpt: string;
          body: string;
          category?: string;
          cover_emoji?: string;
          published?: boolean;
          embedding?: number[] | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<{
          slug: string;
          title: string;
          excerpt: string;
          body: string;
          category: string;
          cover_emoji: string;
          published: boolean;
          embedding: number[] | null;
          updated_at: string;
        }>;
      };
      assistant_feedback: {
        Row: {
          id: string;
          question: string;
          answer: string;
          rating: "up" | "down";
          sources: string[] | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          question: string;
          answer: string;
          rating: "up" | "down";
          sources?: string[] | null;
          created_at?: string;
        };
        Update: never;
      };
      activities: {
        Row: {
          id: string;
          slug: string;
          domain_slug: string;
          domain_title: string;
          domain_color: string;
          title: string;
          summary: string;
          general_objective: string;
          procedural_objective: string;
          target_age: string;
          difficulty: string;
          duration: string;
          required_materials: string[];
          preparation: string[];
          warmup: string[];
          application: string[];
          reinforcement: string[];
          evaluation: string[];
          expected_outcomes: string[];
          reinforcement_techniques: string[];
          common_mistakes: string[];
          parent_recommendations: string[];
          teacher_recommendations: string[];
          safety_notes: string[];
          adaptations: string[];
          visual_hint: string;
          keywords: string[];
          embedding: number[] | null;
          published: boolean;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["activities"]["Row"]> & {
          slug: string;
          domain_slug: string;
          domain_title: string;
          title: string;
          summary: string;
        };
        Update: Partial<Database["public"]["Tables"]["activities"]["Row"]>;
      };
      technical_cards: {
        Row: {
          id: string;
          slug: string;
          title: string;
          category: string;
          intro: string;
          sections: { heading: string; items: string[] }[];
          embedding: number[] | null;
          published: boolean;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["technical_cards"]["Row"]> & {
          slug: string;
          title: string;
        };
        Update: Partial<Database["public"]["Tables"]["technical_cards"]["Row"]>;
      };
    };
    Functions: {
      match_knowledge_chunks: {
        Args: {
          query_embedding: number[];
          match_count?: number;
          min_similarity?: number;
        };
        Returns: {
          chunk_id: string;
          document_id: string;
          document_title: string;
          category: KbCategory;
          content: string;
          similarity: number;
        }[];
      };
      match_articles: {
        Args: {
          query_embedding: number[];
          match_count?: number;
          min_similarity?: number;
        };
        Returns: {
          id: string;
          slug: string;
          title: string;
          excerpt: string;
          category: string;
          cover_emoji: string;
          similarity: number;
        }[];
      };
      match_activities: {
        Args: {
          query_embedding: number[];
          match_count?: number;
          min_similarity?: number;
        };
        Returns: {
          id: string;
          slug: string;
          title: string;
          summary: string;
          domain_title: string;
          domain_color: string;
          similarity: number;
        }[];
      };
      match_technical_cards: {
        Args: {
          query_embedding: number[];
          match_count?: number;
          min_similarity?: number;
        };
        Returns: {
          id: string;
          slug: string;
          title: string;
          intro: string;
          category: string;
          similarity: number;
        }[];
      };
    };
  };
};
