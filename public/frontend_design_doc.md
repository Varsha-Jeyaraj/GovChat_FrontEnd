# Frontend Design Document — `<LankaCivicPlugin />` (Superapp Widget & Admin Portal)

**Owner:** Person 4 (Frontend Developer)  
**Target Environment:** Standalone local machine (developable 100% independently using the mock layer before connecting to Backend B)  
**Timeline:** 48-Hour Hackathon Sprint  

---

## 1. Mission & Product Scope

You are building the **embeddable frontend plugin** for a general-purpose Sri Lankan Government AI Chatbot designed to drop into a host **Superapp**, with **Death Registration & Post-Death Process** as the Phase 1 interactive workflow.

Your frontend must support **two modes** in one clean Next.js App Router codebase:
1. **Citizen Plugin Mode (`<LankaCivicPlugin />` + `/embed` route):** Embeddable inside any Superapp (via `<iframe>` pointing to `/embed` + `postMessage`, mobile WebView, or direct React import). Supports:
   - **Text** (English, Sinhala `සිංහල`, Tamil `தமிழ்`, plus Romanized SinGlish/TanGlish).
   - **Voice** (Push-to-talk mic recorder, editable transcript, emotion-paced audio playback).
   - **Document Attachments** (Upload image/PDF like `Form B33`, `GN Report`, `CR2`, `NIC` → auto-strikes To-Do items).
   - **Data-Driven Interactive To-Do Card** (renders steps/triage buttons dynamically from backend JSON, animates auto-strikes when confirmed via chat, voice, or document upload).
   - **Eval Lab Tab** (judge-facing metrics comparison + Mon–Fri sync badge).
2. **Admin Portal Mode (`/admin` Next.js route):** JWT-authenticated dashboard where an Admin can log in, **add new government URLs**, **upload new PDFs/documents**, **trigger/monitor Weekday-Only (Mon–Fri) dynamic syncs**, and inspect the **Fact Changelog**.

---

## 2. Recommended Stack & Local Machine Setup

- **Framework:** **Next.js (App Router)** with TypeScript (`'use client'` interactive components)
- **Styling:** Tailwind CSS (configured via `create-next-app`)
- **Icons:** `lucide-react`
- **Markdown Rendering:** `react-markdown` + `remark-gfm`
- **Fonts (Critical for Sinhala & Tamil):** Load `Noto_Sans`, `Noto_Sans_Sinhala`, and `Noto_Sans_Tamil` using `next/font/google` in `src/app/layout.tsx` so Sinhala/Tamil vowel modifiers (`කො`, `ශ්‍රී`, `தமிழ்`) never clip or render as boxes.
- **Dev Environment Flags (`.env.local`):** `NEXT_PUBLIC_USE_MOCK=true` (lets you build and demo every flow on your laptop before Backend B is ready) and `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000`.
- **Iframe Embedding Header (`next.config.ts`):** Configure `headers()` on `/embed` to allow `Content-Security-Policy: frame-ancestors *` (or the Superapp origin) so Next.js doesn't block embedding inside `superapp-demo.html` or the host Superapp.

### Quick Start Commands (Run on Your Machine)
```bash
npx create-next-app@latest frontend --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
cd frontend
npm install lucide-react react-markdown remark-gfm
npm run dev
```

---

## 3. Directory Structure (`frontend/`)

```text
frontend/
├── next.config.ts                      # Allows iframe embedding on /embed (CSP frame-ancestors)
├── .env.local                          # NEXT_PUBLIC_USE_MOCK=true, NEXT_PUBLIC_API_BASE_URL
├── public/
│   └── superapp-demo.html              # Host Superapp simulator (embeds /embed iframe + postMessage log)
└── src/
    ├── app/
    │   ├── layout.tsx                  # Loads next/font/google (Noto Sans, Sinhala, Tamil)
    │   ├── page.tsx                    # Standalone demo page rendering <LankaCivicPlugin />
    │   ├── embed/
    │   │   └── page.tsx                # Chromeless Superapp iframe/WebView entrypoint
    │   └── admin/
    │       └── page.tsx                # Dedicated /admin route rendering <AdminPortal />
    ├── types/
    │   └── api.ts                      # LOCKED TypeScript contracts matching Backend FastAPI schemas
    ├── api/
    │   ├── client.ts                   # Real fetch + WebSocket client
    │   └── mockClient.ts               # Full offline mock simulating 3 agents, auto-strike & admin
    ├── sdk/
    │   └── superappBridge.ts           # postMessage + Props event bridge with host Superapp
    ├── styles/
    │   └── tokens.css                  # CSS variables for host theming & emotion accents
    └── components/
        ├── PluginWidget.tsx            # Root 'use client' <LankaCivicPlugin /> component
        ├── HeaderBar.tsx               # Language switcher, Mon-Fri Sync pill, Admin/Eval links
        ├── ChatPane.tsx                # Messages, emotion banner, quick replies, citation pills
        ├── CitationDrawer.tsx          # Shows exact quoted text, "As of" date, active status & URL
        ├── ChecklistCard.tsx           # Data-driven interactive To-Do list w/ auto-strike animations
        ├── VoiceRecorder.tsx           # Push-to-talk MediaRecorder, waveform, transcript editor, TTS player
        ├── AttachmentDrop.tsx          # File/camera upload + extraction verification badge
        ├── AdminPortal.tsx             # JWT Login, Add URL, Upload Doc, Sources table, Fact Changelog
        └── EvalLabTab.tsx              # Baseline vs 3-Agent Hybrid RAG chart + Sync status
```

---

## 4. Layout & Responsive UX Architecture

```text
+-----------------------------------------------------------------------+
| [Lanka Civic AI]   [EN | සිං | தமி | Auto]   [Sync: Mon-Fri] [Eval] [Admin] |
+------------------------------------+----------------------------------+
| CHAT & INPUT PANE (60% Desktop)    | CITIZEN ACTION CARD (40% Desktop)|
|                                    | (Collapsible bottom drawer mobile)|
| [Calm / Gentle Support Banner]     | Pathway: Home Natural Death      |
|                                    | Progress: [====----] 2 / 4       |
| User: "thaththa nathi una,         |                                  |
|  grama sevaka lagata yanna onada?" | [✓] Notify Grama Niladhari       |
|                                    |     Within 7 days · Auto-struck  |
| Bot: "I'm very sorry for your      |     via Chat Confirmation        |
|  loss. Let's take one step at a    | [ ] Obtain Doctor/GN Report      |
|  time. First, inform your Grama    | [ ] Submit CR2 Form (Free <3mo)  |
|  Niladhari within 7 days..."       | [ ] Collect Death Certificate    |
|  [RGD Circular p.2 · Active]       |                                  |
|                                    | Required Docs: Deceased NIC, CR2 |
| [At Home] [At Hospital] [Sudden]   |                                  |
+------------------------------------+----------------------------------+
| [+] Attach Doc (B33/GN/NIC)  [ Type in EN / SI / TA / SinGlish ] [Mic] [Send] |
+-----------------------------------------------------------------------+
```

### Key UX Rules
1. **Mobile-First Superapp Fit:** Host superapps often embed plugins in a `375px–430px` mobile WebView or a side drawer. On viewports `< 768px`, switch from split-pane to a compact **sticky Checklist Progress Pill** at the top that expands into a slide-up drawer when tapped.
2. **Emotion-Aware Visual Adaptation:**
   - When `detected_emotion` is `grieving_distressed` or `urgent_panicked`, render a subtle warm calming header strip (*"Take your time — we will guide you step by step"*) and highlight only the **current immediate step** in the Checklist Card instead of flashing red urgency alerts.
   - When `detected_emotion` is `calm_administrative`, keep the UI crisp and compact.
3. **Never Hardcode "Death Process" Strings in Layout Shells:** The checklist card title, pathway badge, steps, and quick-reply buttons must be rendered dynamically from `active_workflow` / `checklist_state` JSON returned by the API so any future domain workflow works automatically.

---

## 5. Superapp Host Integration Contract (`sdk/superappBridge.ts`)

The plugin must work in **two embedding modes**:
1. **Next.js / React Component Mode:** `<LankaCivicPlugin apiBaseUrl="..." theme="light" language="auto" authToken="..." onChecklistChange={(state) => ...} />`
2. **`iframe` (`/embed`) / Mobile WebView `postMessage` Mode:** Mount `<iframe src="http://localhost:3000/embed" />` inside any Superapp (React, Flutter WebView, Vanilla HTML).

| Direction | Event `type` | Payload | Purpose |
| :--- | :--- | :--- | :--- |
| Plugin → Host | `CIVIC_READY` | `{ version: "1.0.0" }` | Signals host that plugin has mounted |
| Host → Plugin | `CIVIC_INIT` | `{ theme: "light"\|"dark", language: "en"\|"si"\|"ta"\|"auto", userToken?: string, initialDomain?: string }` | Sets host theme, language, and optional SSO context |
| Plugin → Host | `CIVIC_CHECKLIST_UPDATED` | `{ session_id, workflow_id, completed_count, total_count, steps }` | Allows Superapp to save user progress or show badge counts |
| Plugin → Host | `CIVIC_OPEN_EXTERNAL_URL` | `{ url }` | Allows mobile Superapp wrapper to open official `.gov.lk` links safely |

### Host Superapp Simulator (`public/superapp-demo.html`)
Build a clean static HTML page simulating a Sri Lankan Superapp home screen (with tiles like *Pay Bills*, *Transport*, and **Government Civic Assistant**). Include a theme toggle (`Light/Dark`), language selector, and a live `postMessage` event log box to prove to judges that the plugin integrates into any Superapp in 3 lines of code.

---

## 6. Locked TypeScript API Contracts (`src/types/api.ts`)

Copy these exact types into `src/types/api.ts`. Backend B (`schemas.py`) implements these exact shapes.

```typescript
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
  source_url: string;          // Validated against backend canonical allowlist
  page_number?: number;
  quoted_span: string;
  effective_from: string;      // ISO date e.g. "2024-01-01"
  status: "active" | "superseded";
}

export interface ChecklistStep {
  step_id: string;
  title: string;               // Localized or bilingual label
  description: string;
  deadline_badge?: string;     // e.g., "Within 7 days", "Free < 3 months"
  required_docs: string[];
  completed: boolean;
  completed_via?: "chat" | "voice" | "document" | "manual";
  evidence_note?: string;      // e.g., "Verified via uploaded Form B33"
}

export interface ChecklistState {
  workflow_id: string;         // e.g., "death_process"
  workflow_title: string;      // e.g., "Sri Lanka Death Registration"
  pathway_id?: string;         // e.g., "home_natural" | "hospital" | "sudden_inquest"
  pathway_label?: string;
  steps: ChecklistStep[];
  completed_count: number;
  total_count: number;
}

export interface ChatRequest {
  session_id: string;
  message: string;
  language: LanguageCode;
  as_of_date?: string;         // Optional YYYY-MM-DD for historical queries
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
  quick_replies: string[];      // e.g., ["At Home (Natural)", "At Hospital", "Sudden / Accident"]
  confidence: "high" | "medium" | "insufficient_evidence";
  pii_blocked: boolean;         // True if NIC/phone was caught pre-generation
  audio_base64?: string;        // Optional synthesized audio reply
}

export interface DocumentAnalyzeResponse {
  session_id: string;
  filename: string;
  detected_doc_type: string;    // e.g., "FORM_B33" | "GN_REPORT" | "CR2" | "FORM_B18" | "NIC" | "UNKNOWN"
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
  domain: string;               // e.g., "death_process", "passport", "general"
  language: "en" | "si" | "ta";
  doc_type: "html" | "pdf" | "docx";
  status: "active" | "superseded" | "syncing" | "error";
  chunk_count: number;
  last_crawled_at?: string;
  clean_text_hash?: string;
}

export interface SyncStatusResponse {
  schedule: string;             // "Mon-Fri 02:00 Asia/Colombo (Weekends Skipped)"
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
  summary: string;              // e.g., "Delayed registration fee updated from Rs. 150 to Rs. 500"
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
```

---

## 7. Endpoint Specifications & Component Behavior

### A. Citizen Plugin Endpoints

| Endpoint | Method | Purpose | UI Behavior |
| :--- | :--- | :--- | :--- |
| `/api/v1/plugin/sessions` | `POST` | Initialize session | Stores `session_id` in component state; renders greeting + initial quick replies |
| `/api/v1/plugin/chat` | `POST` | Send text/transcript | Shows typing indicator; on response, renders markdown, citations, emotion banner, and triggers strikethrough animation for `newly_struck_items` |
| `/api/v1/plugin/documents/analyze` | `POST` | Upload PDF/Image (`multipart/form-data`) | Sends `file` + `session_id`; displays detected document pill (`Form B33 Verified`) + auto-strikes matching To-Do steps + shows toast notification |
| `/api/v1/plugin/voice` | `WS` | Live bidirectional voice | Streams mic audio chunks (`audio/pcm` or `webm`); receives `{ type: "transcript" \| "audio" \| "response", payload }` |
| `/api/v1/plugin/voice/turn` | `POST` | Push-to-talk HTTP fallback | Multipart audio upload returning `{ transcript, chat_response }` — **build this first** so push-to-talk works reliably even over shaky venue Wi-Fi! |
| `/api/v1/plugin/checklist/{session_id}/toggle` | `PATCH` | Manual check/uncheck | Lets user click a checkbox directly; syncs state to backend + emits `CIVIC_CHECKLIST_UPDATED` to Superapp |
| `/api/v1/plugin/eval/metrics` | `GET` | Fetch benchmark results | Populates `EvalLabTab.tsx` |

### B. Admin Portal Endpoints (Requires `Authorization: Bearer <jwt>`)

| Endpoint | Method | Purpose | UI Behavior |
| :--- | :--- | :--- | :--- |
| `/api/v1/admin/login` | `POST` | Admin authentication | Login modal/view; saves JWT in `sessionStorage`; shows error toast on 401 |
| `/api/v1/admin/sources` | `GET` | List all URLs & docs | Populates filterable table by `domain`, `status`, `language` |
| `/api/v1/admin/sources` | `POST` | Add new government URL | Form (`url`, `domain`, `language`, `doc_type`); shows live spinner `"Crawling & Indexing..."` until added |
| `/api/v1/admin/documents` | `POST` | Upload new PDF/DOCX | Admin drag-and-drop for new gazettes/circulars (`domain`, `language`, `effective_from`) |
| `/api/v1/admin/sources/{id}` | `DELETE` | Deactivate/remove source | Confirms & marks vectors deleted/superseded |
| `/api/v1/admin/sync/status` | `GET` | Weekday scheduler status | Displays `"Mon–Fri 02:00 LKT · Weekends Skipped"` + next run time |
| `/api/v1/admin/sync/trigger` | `POST` | Manual / Demo Sync | Runs Fact-Diff check immediately and refreshes Changelog + Source table |
| `/api/v1/admin/sync/changelog` | `GET` | List captured fact changes | Renders timeline of `"Old Fact → New Fact"` cards |

---

## 8. Component-Level Implementation Notes

### 1. `VoiceRecorder.tsx` (Push-to-Talk + Editable Transcript)
- Request `navigator.mediaDevices.getUserMedia({ audio: true })`.
- Display clear states: `Idle` → `Recording (pulsing ring + timer)` → `Transcribing` → `Playing Audio (with Stop/Replay buttons)`.
- **Editable Transcript Strip:** Show the transcribed Sinhala/Tamil/SinGlish text in a quick confirmation pill so the user can edit a misheard name/word before or right after submitting.
- Handle missing mic permissions gracefully with a clear message and automatic fallback to text input.

### 2. `ChecklistCard.tsx` (Auto-Strike To-Do Card)
- When `newly_struck_items` contains `step_id`s from a chat, voice, or document response:
  - Flash a subtle emerald highlight (`bg-emerald-50 border-emerald-400`) for 2 seconds.
  - Animate `line-through` on the step title.
  - Display a small evidence chip: `✓ Auto-completed via Form B33` or `✓ Confirmed in chat`.
- Include a compact **"Download / Share Checklist"** button (copies plain-text checklist to clipboard or triggers print) — families genuinely need to share steps over WhatsApp!

### 3. `CitationDrawer.tsx` (Trust & Grounding)
- Clicking any citation pill (e.g., `[RGD Form B33 Guide · p.2]`) opens a slide-over/popover showing:
  - **Status badge:** Green `Active Rule` (or Amber `Superseded` if historical query).
  - **Effective / As-of Date**
  - **Exact Quoted Span** from the official document
  - **Official Source Link** (opens in new tab or emits `CIVIC_OPEN_EXTERNAL_URL` to host Superapp)
  - Mandatory footer reminder: *"Official guidance summary. Verify with your Divisional Secretariat before filing."*

### 4. `AdminPortal.tsx` (Protected Knowledge Manager)
- Accessible via the `[Admin]` lock icon in `HeaderBar.tsx`.
- **4 Clean Tabs inside Admin:**
  1. **Add URL / Upload Doc:** Quick form to paste a new `.gov.lk` URL (e.g., Passport or Driving Licence) or drop a Gazette PDF, pick `domain` (with preset + custom input), and click **Ingest & Index Now**.
  2. **Indexed Sources:** Table with search, `domain` filter, `status` pill, `chunk_count`, and Delete button.
  3. **Weekday Sync & Fact Changelog:** Shows `"Auto-Sync: Mon–Fri 02:00 LKT (Weekends Skipped)"`, **"Run Fact-Check Sync Now"** button, and the live **Fact Changelog** list.
  4. **Logout** button clearing the JWT.

---

## 9. Offline Mock Data Requirements (`src/api/mockClient.ts`)

So you can build and test 100% independently on your machine, implement `mockClient.ts` with these 5 scripted demo scenarios triggered by keywords:
1. **Home Death SinGlish Trigger** (input includes `"gedara"` / `"home"` / `"grama sevaka"`): Returns `detected_emotion: "grieving_distressed"`, `normalized_queries` showing `"grama sevaka → Grama Niladhari"`, empathetic Sinhala/English reply, and `home_natural` 4-step checklist.
2. **Chat Auto-Strike Trigger** (input includes `"already"` / `"informed"` / `"gn"`): Strikes step `notify_gn` (`completed_via: "chat"`) and animates progress `1/4`.
3. **Document Upload Trigger** (`analyzeDocument` called with any file): Returns `detected_doc_type: "FORM_B33"`, strikes Hospital Medical Certificate step (`completed_via: "document"`).
4. **PII Block Trigger** (input includes a 9-digit+V or 12-digit number): Returns `pii_blocked: true` with safety warning.
5. **Admin URL Add + Query Trigger**: Adding a URL (e.g., `immigration.gov.lk` / `passport`) appends it to in-memory `mockSources` so querying `"passport"` immediately returns a mocked cited answer from that newly added URL!

---

## 10. 48-Hour Frontend Checklist (Person 4)

- **Hours 0–2:** Sync with team on `src/types/api.ts` (verify exact field names with Backend B).
- **Hours 2–10:** Scaffold Next.js App Router (`create-next-app`) + `next/font/google` (Noto Sinhala/Tamil) + `mockClient.ts` + `ChatPane.tsx` + `ChecklistCard.tsx` (with auto-strike animation).
- **Hours 10–18:** Build `CitationDrawer.tsx`, `AttachmentDrop.tsx`, and `VoiceRecorder.tsx` (HTTP push-to-talk first, WS streaming second).
- **Hours 18–28:** Build `/admin` (`AdminPortal.tsx` — JWT Login, Add URL, Upload PDF, Sources Table, Mon–Fri Sync & Fact Changelog) + `EvalLabTab.tsx`.
- **Hours 28–36:** Build `/embed` + `superappBridge.ts` + `superapp-demo.html`; switch `NEXT_PUBLIC_USE_MOCK=false` and integrate with live FastAPI backend.
- **Hours 36–48:** Mobile viewport QA (`375px`), Sinhala/Tamil font & overflow QA, and judge demo rehearsal.
