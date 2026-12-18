import {
  AddUrlSourceRequest,
  AdminLoginRequest,
  AdminLoginResponse,
  ChatRequest,
  ChatResponse,
  ChatSessionDetailResponse,
  ChatSessionSummary,
  ChecklistState,
  CitizenAuthResponse,
  CitizenLoginRequest,
  CitizenRegisterRequest,
  CitizenUser,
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

const ADMIN_TOKEN_KEY = "lankacivic_admin_jwt";
/** Fired (with ADMIN_AUTH_EVENT) when an admin call gets 401: the portal shows login again. */
export const ADMIN_SESSION_EXPIRED_EVENT = "lankacivic-admin-expired";
const ADMIN_AUTH_EVENT = "lankacivic-admin-auth";
const ANON_USER_KEY = "lankacivic_anon_user_id";

const CITIZEN_TOKEN_KEY = "govcompass_citizen_jwt";
const CITIZEN_USER_KEY = "govcompass_citizen_user";
/** Fired whenever the signed-in citizen changes (sign in, sign out, session expiry). */
export const CITIZEN_AUTH_EVENT = "govcompass-citizen-auth";

function getCitizenToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(CITIZEN_TOKEN_KEY);
  } catch {
    return null;
  }
}

/** Raw JSON of the signed-in citizen (stable string, for useSyncExternalStore), or null. */
export function getStoredCitizenUserRaw(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(CITIZEN_TOKEN_KEY)
      ? window.localStorage.getItem(CITIZEN_USER_KEY)
      : null;
  } catch {
    return null;
  }
}

function storeCitizenAuth(res: CitizenAuthResponse) {
  window.localStorage.setItem(CITIZEN_TOKEN_KEY, res.access_token);
  window.localStorage.setItem(CITIZEN_USER_KEY, JSON.stringify(res.user));
  window.dispatchEvent(new Event(CITIZEN_AUTH_EVENT));
}

export function clearCitizenAuth() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(CITIZEN_TOKEN_KEY);
    window.localStorage.removeItem(CITIZEN_USER_KEY);
  } catch {
    // storage blocked: nothing stored either
  }
  window.dispatchEvent(new Event(CITIZEN_AUTH_EVENT));
}

function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(ADMIN_TOKEN_KEY);
}

function clearExpiredAdminToken() {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  window.dispatchEvent(new Event(ADMIN_SESSION_EXPIRED_EVENT));
  window.dispatchEvent(new Event(ADMIN_AUTH_EVENT));
}

/**
 * Anonymous per-browser id so a visitor only lists their own conversations.
 * Created once and kept in localStorage; clearing site data starts a fresh history.
 */
export function getAnonymousUserId(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    let id = window.localStorage.getItem(ANON_USER_KEY);
    if (!id) {
      id = `anon_${crypto.randomUUID()}`;
      window.localStorage.setItem(ANON_USER_KEY, id);
    }
    return id;
  } catch {
    return undefined; // storage blocked (e.g. some private modes / sandboxed iframes)
  }
}

/** Turn a FastAPI error body ({"detail": "..."} or a 422 list) into a readable message. */
async function readErrorMessage(res: Response): Promise<string> {
  const fallback = `Request failed (${res.status}${res.statusText ? ` ${res.statusText}` : ""})`;
  const text = await res.text().catch(() => "");
  if (!text) return fallback;
  try {
    const body = JSON.parse(text) as { detail?: unknown };
    const detail = body?.detail;
    if (typeof detail === "string" && detail.trim()) return detail;
    if (Array.isArray(detail)) {
      const msgs = detail
        .map((d) => (d && typeof d === "object" && "msg" in d ? String(d.msg) : ""))
        .filter(Boolean);
      if (msgs.length) return msgs.join("; ");
    }
    return fallback;
  } catch {
    // Non-JSON (e.g. an HTML error page): keep it short.
    return text.length <= 200 ? text : fallback;
  }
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
    // Citizen token only goes to public endpoints; admin calls carry the admin JWT instead.
    const citizenToken =
      !requiresAdmin && !path.startsWith("/api/v1/admin")
        ? getCitizenToken()
        : null;
    if (requiresAdmin) {
      const token = getAdminToken();
      if (token) headers.set("Authorization", `Bearer ${token}`);
    } else if (citizenToken && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${citizenToken}`);
    }

    const res = await fetch(`${this.httpBaseUrl}${path}`, {
      ...init,
      headers,
    });

    if (!res.ok) {
      if (requiresAdmin && res.status === 401) {
        clearExpiredAdminToken();
        throw new Error("Your admin session has expired. Please log in again.");
      }
      if (citizenToken && res.status === 401) {
        clearCitizenAuth();
        throw new Error("Your session has expired. Please sign in again.");
      }
      throw new Error(await readErrorMessage(res));
    }
    return (await res.json()) as T;
  }

  async createSession(
    req?: SessionCreateRequest
  ): Promise<SessionCreateResponse> {
    if (this.useMock) return mockClient.createSession(req);
    return this.request<SessionCreateResponse>("/api/v1/plugin/sessions", {
      method: "POST",
      body: JSON.stringify({ user_id: getAnonymousUserId(), ...req }),
    });
  }

  /** Lists only this browser's conversations (the backend returns none without a user_id). */
  async listSessions(
    userId: string | undefined = getAnonymousUserId()
  ): Promise<ChatSessionSummary[]> {
    if (this.useMock) return mockClient.listSessions();
    if (!userId) return [];
    return this.request<ChatSessionSummary[]>(
      `/api/v1/plugin/sessions?user_id=${encodeURIComponent(userId)}`
    );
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

  async toggleChecklistStep(
    sessionId: string,
    stepId: string,
    completed: boolean,
    checklistId?: string
  ): Promise<ChecklistState> {
    if (this.useMock) {
      return mockClient.toggleChecklistStep(sessionId, stepId, completed);
    }
    return this.request<ChecklistState>(
      `/api/v1/plugin/checklist/${encodeURIComponent(sessionId)}/toggle`,
      {
        method: "PATCH",
        body: JSON.stringify({
          step_id: stepId,
          completed,
          checklist_id: checklistId,
        }),
      }
    );
  }

  async getEvalMetrics(): Promise<EvalMetricsResponse> {
    if (this.useMock) return mockClient.getEvalMetrics();
    return this.request<EvalMetricsResponse>("/api/v1/plugin/eval/metrics");
  }

  // --- Citizen accounts ---
  async citizenRegister(req: CitizenRegisterRequest): Promise<CitizenUser> {
    const body = { anonymous_user_id: getAnonymousUserId(), ...req };
    const res = this.useMock
      ? await mockClient.citizenRegister(body)
      : await this.request<CitizenAuthResponse>("/api/v1/auth/register", {
          method: "POST",
          body: JSON.stringify(body),
        });
    storeCitizenAuth(res);
    return res.user;
  }

  async citizenLogin(req: CitizenLoginRequest): Promise<CitizenUser> {
    const body = { anonymous_user_id: getAnonymousUserId(), ...req };
    const res = this.useMock
      ? await mockClient.citizenLogin(body)
      : await this.request<CitizenAuthResponse>("/api/v1/auth/login", {
          method: "POST",
          body: JSON.stringify(body),
        });
    storeCitizenAuth(res);
    return res.user;
  }

  /**
   * Re-checks the stored token with the backend and refreshes the stored profile.
   * An expired/invalid token signs the citizen out (request() clears it on 401).
   */
  async refreshCitizen(): Promise<CitizenUser | null> {
    if (!getCitizenToken()) return null;
    const raw = getStoredCitizenUserRaw();
    if (this.useMock) return raw ? (JSON.parse(raw) as CitizenUser) : null;
    const user = await this.request<CitizenUser>("/api/v1/auth/me");
    const next = JSON.stringify(user);
    if (next !== raw) {
      window.localStorage.setItem(CITIZEN_USER_KEY, next);
      window.dispatchEvent(new Event(CITIZEN_AUTH_EVENT));
    }
    return user;
  }

  citizenLogout() {
    clearCitizenAuth();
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
