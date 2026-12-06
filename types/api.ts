export type LanguageCode = "en" | "si" | "ta" | "auto";

export type EmotionType =
  | "grieving_distressed"
  | "urgent_panicked"
  | "confused_overwhelmed"
  | "calm_administrative";

export interface Citation {
  id: string;
  title: string;
  department: string;
  source_url: string; // Validated against backend canonical allowlist
  page_number?: number;
  quoted_span: string;
  effective_from: string; // ISO date e.g. "2024-01-01"
  status: "active" | "superseded";
}

export interface ChecklistStep {
  step_id: string;
  title: string; // Localized or bilingual label
  description: string;
  deadline_badge?: string; // e.g., "Within 7 days", "Free < 3 months"
  required_docs: string[];
  completed: boolean;
  completed_via?: "chat" | "voice" | "document" | "manual";
  evidence_note?: string; // e.g., "Verified via uploaded Form B33"
}

export interface ChecklistState {
  workflow_id: string; // e.g., "death_process"
  workflow_title: string; // e.g., "Sri Lanka Death Registration"
  pathway_id?: string; // e.g., "home_natural" | "hospital" | "sudden_inquest"
  pathway_label?: string;
  steps: ChecklistStep[];
  completed_count: number;
  total_count: number;
}

export interface ChatRequest {
  session_id: string;
  message: string;
  language: LanguageCode;
  as_of_date?: string; // Optional YYYY-MM-DD for historical queries
}

export interface ChatResponse {
  session_id: string;
  answer_markdown: string;
  detected_language: "en" | "si" | "ta";
  detected_emotion: EmotionType;
  normalized_queries?: {
    canonical_terms: string[]; // Shows Sub-Agent 1 pronunciation fixes e.g. "Grama Niladhari"
    en: string;
    si: string;
    ta: string;
  };
  citations: Citation[];
  checklist_state?: ChecklistState;
  newly_struck_items: string[]; // step_ids just completed on this turn (trigger animation!)
  quick_replies: string[]; // e.g., ["At Home (Natural)", "At Hospital", "Sudden / Accident"]
  confidence: "high" | "medium" | "insufficient_evidence";
  pii_blocked: boolean; // True if NIC/phone was caught pre-generation
  audio_base64?: string; // Optional synthesized audio reply
}

export interface SessionCreateResponse {
  session_id: string;
  greeting_markdown: string;
  quick_replies: string[];
  checklist_state?: ChecklistState;
}

export interface VoiceTurnResponse {
  transcript: string;
  chat_response: ChatResponse;
}

export interface DocumentAnalyzeResponse {
  session_id: string;
  filename: string;
  detected_doc_type: string; // e.g., "FORM_B33" | "GN_REPORT" | "CR2" | "FORM_B18" | "NIC" | "UNKNOWN"
  extracted_summary: string;
  missing_fields: string[];
  checklist_state?: ChecklistState;
  newly_struck_items: string[];
  assistant_message: string;
}

// --- Admin Portal Types ---
export interface AdminLoginRequest {
  email: string;
  password: string;
}

export interface AdminLoginResponse {
  access_token: string;
  token_type: "bearer";
  expires_in: number;
}

export interface KnowledgeSource {
  id: string;
  url?: string;
  filename?: string;
  domain: string; // e.g., "death_process", "passport", "general"
  language: "en" | "si" | "ta";
  doc_type: "html" | "pdf" | "docx";
  status: "active" | "superseded" | "syncing" | "error";
  chunk_count: number;
  last_crawled_at?: string;
  clean_text_hash?: string;
}

export interface SyncStatusResponse {
  schedule: string; // "Mon-Fri 02:00 Asia/Colombo (Weekends Skipped)"
  weekends_skipped: boolean;
  last_run_at?: string;
  next_run_at: string;
  docs_checked: number;
  docs_unchanged: number;
  docs_fact_updated: number;
}

export interface FactChangelogEntry {
  id: string;
  source_id: string;
  domain: string;
  summary: string; // e.g., "Delayed registration fee updated from Rs. 150 to Rs. 500"
  detected_at: string;
  old_version_status: "superseded";
}

export interface EvalMetricsResponse {
  dataset_name: string;
  query_count: number;
  baseline_flat_vector: {
    recall_at_5: number;
    pronunciation_recall: number;
    citation_faithfulness: number;
    p95_latency_ms: number;
  };
  lanka_civic_hybrid: {
    recall_at_5: number;
    pronunciation_recall: number;
    citation_faithfulness: number;
    p95_latency_ms: number;
  };
}
