import {
  AddUrlSourceRequest,
  AdminLoginRequest,
  AdminLoginResponse,
  ChatRequest,
  ChatResponse,
  ChatSessionDetailResponse,
  ChatSessionSummary,
  ChecklistState,
  DocumentAnalyzeResponse,
  EvalMetricsResponse,
  FactChangelogEntry,
  KnowledgeSource,
  LanguageCode,
  SessionCreateRequest,
  SessionCreateResponse,
  SpeechRequest,
  SpeechResponse,
  SyncStatusResponse,
  VoiceTranscribeResponse,
  VoiceTurnResponse,
} from "@/types/api";
import { mockClient } from "./mockClient";

const DEFAULT_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== "false";

function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem("lankacivic_admin_jwt");
}

export class CivicApiClient {
  private baseUrl: string;
  private httpBaseUrl: string;
  private useMock: boolean;

  constructor(baseUrl?: string, useMock = USE_MOCK) {
    this.baseUrl = (baseUrl || DEFAULT_BASE_URL).replace(/\/$/, "");
    // Use same-origin Next.js proxy in browser when targeting the configured backend
    // so mobile LAN IPs (192.168.x.x), alternate ports, and /embed iframes avoid CORS blocks.
    this.httpBaseUrl =
      typeof window !== "undefined" && !baseUrl
        ? "/api/proxy"
        : this.baseUrl;
    this.useMock = useMock;
  }

  private async request<T>(
    path: string,
    init: RequestInit = {},
    requiresAdmin = false
  ): Promise<T> {
    const headers = new Headers(init.headers);
    if (!(init.body instanceof FormData) && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    if (requiresAdmin) {
      const token = getAdminToken();
      if (token) headers.set("Authorization", `Bearer ${token}`);
    }

    const res = await fetch(`${this.httpBaseUrl}${path}`, {
      ...init,
      headers,
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => res.statusText);
      throw new Error(detail || `Request failed (${res.status})`);
    }
    return (await res.json()) as T;
  }

  async createSession(
    req?: SessionCreateRequest
  ): Promise<SessionCreateResponse> {
    if (this.useMock) return mockClient.createSession(req);
    return this.request<SessionCreateResponse>("/api/v1/plugin/sessions", {
      method: "POST",
      body: JSON.stringify(req || {}),
    });
  }

  async listSessions(userId?: string): Promise<ChatSessionSummary[]> {
    if (this.useMock) return mockClient.listSessions();
    const qs = userId ? `?user_id=${encodeURIComponent(userId)}` : "";
    return this.request<ChatSessionSummary[]>(`/api/v1/plugin/sessions${qs}`);
  }

  async getSessionDetail(
    sessionId: string
  ): Promise<ChatSessionDetailResponse> {
    if (this.useMock) return mockClient.getSessionDetail(sessionId);
    return this.request<ChatSessionDetailResponse>(
      `/api/v1/plugin/sessions/${encodeURIComponent(sessionId)}`
    );
  }

  async deleteSession(sessionId: string): Promise<void> {
    if (this.useMock) return mockClient.deleteSession(sessionId);
    await this.request<unknown>(
      `/api/v1/plugin/sessions/${encodeURIComponent(sessionId)}`,
      { method: "DELETE" }
    );
  }

  async sendChat(req: ChatRequest): Promise<ChatResponse> {
    if (this.useMock) return mockClient.sendChat(req);
    return this.request<ChatResponse>("/api/v1/plugin/chat", {
      method: "POST",
      body: JSON.stringify(req),
    });
  }

  async analyzeDocument(
    sessionId: string,
    file: File
  ): Promise<DocumentAnalyzeResponse> {
    if (this.useMock) return mockClient.analyzeDocument(sessionId, file);
    const form = new FormData();
    form.append("session_id", sessionId);
    form.append("file", file);
    return this.request<DocumentAnalyzeResponse>(
      "/api/v1/plugin/documents/analyze",
      { method: "POST", body: form }
    );
  }

  /** Transcribe only; the confirmed transcript is then sent once via sendChat. */
  async transcribeVoice(
    audioBlob: Blob,
    language: LanguageCode
  ): Promise<VoiceTranscribeResponse> {
    if (this.useMock) return mockClient.transcribeVoice(audioBlob, language);
    const form = new FormData();
    form.append("language", language);
    form.append("audio", audioBlob, "voice-turn.webm");
    return this.request<VoiceTranscribeResponse>(
      "/api/v1/plugin/voice/transcribe",
      { method: "POST", body: form }
    );
  }

  /** Sri Lankan-accent speech for any answer (Gemini Live, Gemini-TTS fallback). */
  async synthesizeSpeech(req: SpeechRequest): Promise<SpeechResponse> {
    if (this.useMock) return mockClient.synthesizeSpeech();
    return this.request<SpeechResponse>("/api/v1/plugin/speech", {
      method: "POST",
      body: JSON.stringify(req),
    });
  }

  async sendVoiceTurn(
    sessionId: string,
    audioBlob: Blob,
    language: LanguageCode
  ): Promise<VoiceTurnResponse> {
    if (this.useMock) {
      return mockClient.sendVoiceTurn(sessionId, audioBlob, language);
    }
    const form = new FormData();
    form.append("session_id", sessionId);
    form.append("language", language);
    form.append("audio", audioBlob, "voice-turn.webm");
    return this.request<VoiceTurnResponse>("/api/v1/plugin/voice/turn", {
      method: "POST",
      body: form,
    });
  }

  openVoiceSocket(
    onEvent: (event: {
      type: "transcript" | "audio" | "response" | "ready" | "error";
      payload: unknown;
    }) => void
  ): WebSocket | null {
    if (this.useMock || typeof window === "undefined") return null;
    const wsUrl = `${this.baseUrl.replace(/^http/, "ws")}/api/v1/plugin/voice`;
    const ws = new WebSocket(wsUrl);
    ws.onmessage = (evt) => {
      try {
        const parsed = JSON.parse(evt.data);
        onEvent(parsed);
      } catch {
        // Ignore malformed frame
      }
    };
    return ws;
  }

  async toggleChecklistStep(
    sessionId: string,
    stepId: string,
    completed: boolean
  ): Promise<ChecklistState> {
    if (this.useMock) {
      return mockClient.toggleChecklistStep(sessionId, stepId, completed);
    }
    return this.request<ChecklistState>(
      `/api/v1/plugin/checklist/${encodeURIComponent(sessionId)}/toggle`,
      {
        method: "PATCH",
        body: JSON.stringify({ step_id: stepId, completed }),
      }
    );
  }

  async getEvalMetrics(): Promise<EvalMetricsResponse> {
    if (this.useMock) return mockClient.getEvalMetrics();
    return this.request<EvalMetricsResponse>("/api/v1/plugin/eval/metrics");
  }

  // --- Admin Endpoints ---
  async adminLogin(req: AdminLoginRequest): Promise<AdminLoginResponse> {
    if (this.useMock) return mockClient.adminLogin(req);
    return this.request<AdminLoginResponse>("/api/v1/admin/login", {
      method: "POST",
      body: JSON.stringify(req),
    });
  }

  async getAdminSources(): Promise<KnowledgeSource[]> {
    if (this.useMock) return mockClient.getAdminSources();
    return this.request<KnowledgeSource[]>(
      "/api/v1/admin/sources",
      { method: "GET" },
      true
    );
  }

  async addAdminUrl(payload: AddUrlSourceRequest): Promise<KnowledgeSource> {
    if (this.useMock) return mockClient.addAdminUrl(payload);
    return this.request<KnowledgeSource>(
      "/api/v1/admin/sources",
      { method: "POST", body: JSON.stringify(payload) },
      true
    );
  }

  async uploadAdminDoc(payload: {
    file: File;
    title: string;
    department?: string;
    domain: string;
    language: "en" | "si" | "ta";
    effective_from?: string;
  }): Promise<KnowledgeSource> {
    if (this.useMock) return mockClient.uploadAdminDoc(payload);
    const form = new FormData();
    form.append("file", payload.file);
    form.append("title", payload.title);
    if (payload.department) form.append("department", payload.department);
    form.append("domain", payload.domain);
    form.append("language", payload.language);
    if (payload.effective_from) {
      form.append("effective_from", payload.effective_from);
    }
    return this.request<KnowledgeSource>(
      "/api/v1/admin/documents",
      { method: "POST", body: form },
      true
    );
  }

  async deleteAdminSource(id: string): Promise<void> {
    if (this.useMock) return mockClient.deleteAdminSource(id);
    await this.request<void>(
      `/api/v1/admin/sources/${encodeURIComponent(id)}`,
      { method: "DELETE" },
      true
    );
  }

  async getSyncStatus(): Promise<SyncStatusResponse> {
    if (this.useMock) return mockClient.getSyncStatus();
    return this.request<SyncStatusResponse>(
      "/api/v1/admin/sync/status",
      { method: "GET" },
      true
    );
  }

  async triggerSync(): Promise<SyncStatusResponse> {
    if (this.useMock) return mockClient.triggerSync();
    return this.request<SyncStatusResponse>(
      "/api/v1/admin/sync/trigger",
      { method: "POST" },
      true
    );
  }

  async getChangelog(): Promise<FactChangelogEntry[]> {
    if (this.useMock) return mockClient.getChangelog();
    return this.request<FactChangelogEntry[]>(
      "/api/v1/admin/sync/changelog",
      { method: "GET" },
      true
    );
  }
}

export const civicClient = new CivicApiClient();
