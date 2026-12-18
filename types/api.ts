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
  source_url: string;
  page_number?: number;
  quoted_span: string;
  effective_from: string;
  status: "active" | "superseded";
}

export interface ChecklistStep {
  step_id: string;
  title: string;
  description: string;
  deadline_badge?: string;
  required_docs: string[];
  completed: boolean;
  completed_via?: "chat" | "voice" | "document" | "manual";
  evidence_note?: string;
}

export interface ChecklistState {
  /** One list per matter; several messages can open the same one. */
  checklist_id?: string;
  workflow_id: string;
  workflow_title: string;
  pathway_id?: string;
  pathway_label?: string;
  steps: ChecklistStep[];
  completed_count: number;
  total_count: number;
  /** Language the steps are written in (follows the user's latest message). */
  language?: "en" | "si" | "ta";
}

export interface NormalizedQueries {
  canonical_terms: string[];
  en: string;
  si: string;
  ta: string;
}

export interface SessionCreateRequest {
  user_id?: string;
  title?: string;
}

export interface SessionCreateResponse {
  session_id: string;
  title: string;
  greeting_markdown: string;
  quick_replies: string[];
}

export interface ChatHistoryMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  language: "en" | "si" | "ta";
  emotion?: EmotionType;
  citations: Citation[];
  /** The entry of ChatSessionDetailResponse.checklists this message opens. */
  checklist_id?: string | null;
  created_at: string;
}

export interface ChatSessionSummary {
  session_id: string;
  title: string;
  updated_at: string;
  message_count: number;
  pathway_label?: string;
}

export interface ChatSessionDetailResponse {
  session_id: string;
  title: string;
  messages: ChatHistoryMessage[];
  checklist_state?: ChecklistState;
  checklists?: ChecklistState[];
}

export interface ChatRequest {
  session_id: string;
  message: string;
  language: LanguageCode;
  as_of_date?: string;
  tts?: boolean;
  /** "voice" when the message is a confirmed voice transcript. */
  channel?: "chat" | "voice";
}

export interface ChatResponse {
  session_id: string;
  answer_markdown: string;
  detected_language: "en" | "si" | "ta";
  detected_emotion: EmotionType;
  normalized_queries?: NormalizedQueries;
  citations: Citation[];
  checklist_state?: ChecklistState;
  newly_struck_items: string[];
  quick_replies: string[];
  confidence: "high" | "medium" | "insufficient_evidence";
  pii_blocked: boolean;
  audio_base64?: string;
}

export interface ChecklistToggleRequest {
  step_id: string;
  completed: boolean;
  checklist_id?: string;
}

export interface VoiceTurnResponse {
  transcript: string;
  /** Natural-language pacing hint, e.g. "Speak softly, warmly, ..." */
  voice_style_hint?: string;
  chat_response: ChatResponse;
}

export interface VoiceTranscribeResponse {
  transcript: string;
  language: LanguageCode;
}

export interface SpeechRequest {
  text: string;
  language: "en" | "si" | "ta";
  emotion?: EmotionType;
}

export interface SpeechResponse {
  audio_base64?: string | null;
  mime_type?: string | null;
}

export interface DocumentAnalyzeResponse {
  session_id: string;
  filename: string;
  detected_doc_type: string;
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

export interface CitizenUser {
  id: string;
  name: string;
  email: string;
}

export interface CitizenLoginRequest {
  email: string;
  password: string;
  /** Anonymous per-browser id: conversations started before signing in move into the account. */
  anonymous_user_id?: string;
}

export interface CitizenRegisterRequest extends CitizenLoginRequest {
  name: string;
}

export interface CitizenAuthResponse {
  access_token: string;
  token_type: "bearer";
  expires_in: number;
  user: CitizenUser;
}

export interface AddUrlSourceRequest {
  url: string;
  title: string;
  department?: string;
  domain: string;
  language: "en" | "si" | "ta";
  doc_type: "html" | "pdf";
  effective_from?: string;
}

export interface KnowledgeSource {
  id: string;
  url?: string;
  filename?: string;
  title: string;
  domain: string;
  language: "en" | "si" | "ta";
  doc_type: "html" | "pdf" | "docx";
  status: "active" | "superseded" | "syncing" | "error";
  chunk_count: number;
  last_crawled_at?: string;
  clean_text_hash?: string;
}

export interface SyncStatusResponse {
  schedule: string;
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
  summary: string;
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
