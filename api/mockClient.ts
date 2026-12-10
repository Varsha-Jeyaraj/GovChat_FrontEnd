import {
  AddUrlSourceRequest,
  AdminLoginRequest,
  AdminLoginResponse,
  ChatHistoryMessage,
  ChatRequest,
  ChatResponse,
  ChatSessionDetailResponse,
  ChatSessionSummary,
  ChecklistState,
  ChecklistStep,
  CitizenAuthResponse,
  CitizenLoginRequest,
  CitizenRegisterRequest,
  CitizenUser,
  Citation,
  DocumentAnalyzeResponse,
  EvalMetricsResponse,
  FactChangelogEntry,
  KnowledgeSource,
  LanguageCode,
  SessionCreateRequest,
  SessionCreateResponse,
  SpeechResponse,
  SyncStatusResponse,
  VoiceTranscribeResponse,
  VoiceTurnResponse,
} from "@/types/api";

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

/** In-memory demo accounts (mock mode only; reset on page reload). */
const mockCitizens = new Map<string, { user: CitizenUser; password: string }>();

const CITATIONS: Record<string, Citation> = {
  rgdHomeCircular: {
    id: "cit-rgd-home",
    title: "Death Registration Procedure — Registrar General's Department",
    department: "Registrar General's Department (RGD)",
    source_url:
      "https://www.rgd.gov.lk/web/index.php/en/services/civil-registration/death/death-registration",
    page_number: 2,
    quoted_span:
      "Inform your area Grama Niladhari (GN) within 5 days of a home natural death. The GN sends Form B24 to the local Birth & Death Registrar; registration within 3 months is free of charge.",
    effective_from: "2024-01-01",
    status: "active",
  },
  rgdCharges: {
    id: "cit-rgd-charges",
    title: "Death Registration Fees & Late Registration",
    department: "Registrar General's Department (RGD)",
    source_url:
      "https://www.rgd.gov.lk/web/index.php/en/services/civil-registration/death/charges",
    page_number: 1,
    quoted_span:
      "Initial registration within 3 calendar months is free. Late registration of unregistered deaths beyond 3 months requires a District Registrar inquiry.",
    effective_from: "2024-01-01",
    status: "active",
  },
  rgdHospitalForm: {
    id: "cit-rgd-hospital",
    title: "Hospital Death Notification & Form B33 Procedure",
    department: "Registrar General's Department (RGD)",
    source_url:
      "https://www.rgd.gov.lk/web/index.php/en/services/civil-registration/death/death-registration",
    page_number: 1,
    quoted_span:
      "For deaths occurring in a government or private hospital, the attending Medical Officer completes Form B33 (Medical Certificate of Cause of Death) for submission to the Hospital / Medical Registrar.",
    effective_from: "2024-01-01",
    status: "active",
  },
  inquestCoroner: {
    id: "cit-inquest",
    title: "Sudden or Accidental Death — Inquirer into Sudden Deaths (Form B18)",
    department: "Registrar General's Department (RGD)",
    source_url:
      "https://www.rgd.gov.lk/web/index.php/en/services/civil-registration/death/downloads",
    page_number: 3,
    quoted_span:
      "Sudden, accidental, or unattended deaths require immediate Police notification and an Inquirer into Sudden Deaths / JMO inquest before Form B18 is issued for registration.",
    effective_from: "2024-01-01",
    status: "active",
  },
  pensionsWop: {
    id: "cit-pensions-wop",
    title: "Death Gratuity & Widows'/Widowers' and Orphans' (W&OP) Pension Benefits",
    department: "Department of Pensions",
    source_url: "https://www.pensions.gov.lk/en/what-we-do/w-op-benefits",
    page_number: 1,
    quoted_span:
      "Heirs and eligible spouses/orphans of deceased public officers may claim Death Gratuity (Form C) and Civil W&OP Pension through the respective Divisional Secretariat Pension Division.",
    effective_from: "2024-01-01",
    status: "active",
  },
  rgdEbmd: {
    id: "cit-rgd-ebmd",
    title: "Obtaining Copies and Translations of Death Certificates (e-BMD)",
    department: "Registrar General's Department (RGD)",
    source_url:
      "https://www.rgd.gov.lk/web/index.php/en/services/civil-registration/death/obtain-copies-translations",
    page_number: 1,
    quoted_span:
      "Certified and translated copies of Death Certificates can be requested online via online.ebmd.rgd.gov.lk or at your Divisional Secretariat using Form B63a.",
    effective_from: "2024-01-01",
    status: "active",
  },
  rgd2019Superseded: {
    id: "cit-rgd-2019",
    title: "Delayed Death Registration Fee Schedule (2019 Circular — Superseded)",
    department: "Registrar General's Department (RGD)",
    source_url: "https://www.rgd.gov.lk/archive/2019-fee-circular",
    page_number: 1,
    quoted_span:
      "Historical Rule (2019): Delayed death registration inquiry fee was fixed at LKR 150 prior to updated statutory circulars.",
    effective_from: "2019-01-01",
    status: "superseded",
  },
};

function createHomeNaturalSteps(): ChecklistStep[] {
  return [
    {
      step_id: "home_notify_gn",
      title: "Notify Grama Niladhari within 5 days",
      description:
        "Inform your area Grama Niladhari (GN) within 5 days of the death. The GN sends a report on Form B24 to the Birth and Death Registrar.",
      deadline_badge: "Within 5 days",
      required_docs: ["Deceased NIC / Birth Certificate", "Informant NIC"],
      completed: false,
    },
    {
      step_id: "home_medical_cert",
      title: "Obtain Doctor's Cause-of-Death Statement (or GN Verification)",
      description:
        "If under a registered doctor's care for the final illness, obtain their Cause of Death certificate; otherwise the GN coordinates verification.",
      deadline_badge: "Before registration",
      required_docs: ["Medical Practitioner Statement / Clinic Book"],
      completed: false,
    },
    {
      step_id: "home_submit_cr2",
      title: "Submit CR2 Declaration of Death to Local Registrar",
      description:
        "A qualified informant files the CR2 declaration with the Divisional Registrar of Births and Deaths. Registration within 3 months is free.",
      deadline_badge: "Free within 3 months",
      required_docs: ["Form CR2", "GN Report", "Deceased NIC", "Informant NIC"],
      completed: false,
    },
    {
      step_id: "home_collect_cert",
      title: "Collect Certified Death Certificate Copies",
      description:
        "Collect certified copies at the Divisional Secretariat / Registrar office (or request extra copies online via RGD e-BMD).",
      deadline_badge: "After registration",
      required_docs: ["Form B63a (for extra copies)", "Informant NIC"],
      completed: false,
    },
  ];
}

function createHospitalSteps(): ChecklistStep[] {
  return [
    {
      step_id: "hosp_form_b33",
      title: "Obtain Medical Certificate of Cause of Death (Form B33)",
      description:
        "The attending hospital medical officer completes and issues Form B33 once clinical verification is finalized.",
      deadline_badge: "Issued at hospital",
      required_docs: ["Hospital Discharge / Bed Head Ticket Ref"],
      completed: false,
    },
    {
      step_id: "hosp_submit_id",
      title: "Submit Deceased NIC & Informant Details to Hospital Registrar",
      description:
        "Provide the deceased's NIC and informant details to the hospital office / designated Medical Registrar.",
      deadline_badge: "Before leaving hospital / ASAP",
      required_docs: ["Deceased NIC", "Informant NIC", "Form B33"],
      completed: false,
    },
    {
      step_id: "hosp_register",
      title: "Confirm Formal Entry by Medical / Divisional Registrar",
      description:
        "Hospital authorities forward records to the designated Medical Registrar or local Divisional Secretariat Registrar.",
      deadline_badge: "Free initial registration",
      required_docs: ["Form B33", "CR2 (if requested by local division)"],
      completed: false,
    },
    {
      step_id: "hosp_collect_cert",
      title: "Collect Initial Death Certificate Copies",
      description:
        "Collect the official Death Certificate copies from the hospital registrar or Divisional Secretariat.",
      deadline_badge: "Final step",
      required_docs: ["Receipt / Informant NIC"],
      completed: false,
    },
  ];
}

function createSuddenInquestSteps(): ChecklistStep[] {
  return [
    {
      step_id: "sudden_police",
      title: "Notify the Nearest Police Station Immediately",
      description:
        "Do not proceed with standard home burial/cremation. Sudden, accidental, or unattended deaths require immediate Police notification.",
      deadline_badge: "Immediate",
      required_docs: ["Informant NIC"],
      completed: false,
    },
    {
      step_id: "sudden_inquest_jmo",
      title: "Complete Inquirer into Sudden Deaths / JMO Post-Mortem",
      description:
        "Cooperate with the Inquirer into Sudden Deaths or Magistrate and Judicial Medical Officer (JMO) investigation.",
      deadline_badge: "Mandatory legal step",
      required_docs: ["Police Statement", "Medical History if any"],
      completed: false,
    },
    {
      step_id: "sudden_form_b18",
      title: "Obtain Form B18 (Inquirer's Certificate)",
      description:
        "Obtain Form B18 issued by the Inquirer into Deaths / Magistrate authorizing formal death registration and burial/cremation.",
      deadline_badge: "Required for registration",
      required_docs: ["Inquest Clearance"],
      completed: false,
    },
    {
      step_id: "sudden_register",
      title: "Register Death with Divisional Registrar Using Form B18",
      description:
        "Submit Form B18 and identification documents to the local Registrar of Births and Deaths.",
      deadline_badge: "Final step",
      required_docs: ["Form B18", "Deceased NIC", "Informant NIC"],
      completed: false,
    },
  ];
}

function buildChecklist(
  pathway: "home_natural" | "hospital" | "sudden_inquest",
  existingSteps?: ChecklistStep[]
): ChecklistState {
  const baseSteps =
    pathway === "hospital"
      ? createHospitalSteps()
      : pathway === "sudden_inquest"
      ? createSuddenInquestSteps()
      : createHomeNaturalSteps();

  const merged = baseSteps.map((step) => {
    const prev = existingSteps?.find((s) => s.step_id === step.step_id);
    return prev ? { ...step, ...prev } : step;
  });

  const labelMap = {
    home_natural: "Death at Home (Natural Causes)",
    hospital: "Death at Hospital (Govt or Private)",
    sudden_inquest: "Sudden, Accidental, or Unattended Death",
  };

  return {
    workflow_id: "death_process",
    workflow_title: "Sri Lanka Death Registration Process",
    pathway_id: pathway,
    pathway_label: labelMap[pathway],
    steps: merged,
    completed_count: merged.filter((s) => s.completed).length,
    total_count: merged.length,
  };
}

// --- In-memory Multi-Session & Admin State ---
interface MockSessionRecord {
  session_id: string;
  title: string;
  updated_at: string;
  messages: ChatHistoryMessage[];
  checklist_state?: ChecklistState;
}

const mockSessions = new Map<string, MockSessionRecord>();

let mockSources: KnowledgeSource[] = [
  {
    id: "RGD-EN-02",
    url: "https://www.rgd.gov.lk/web/index.php/en/services/civil-registration/death/death-registration",
    title: "Death Registration Procedure",
    domain: "death_process",
    language: "en",
    doc_type: "html",
    status: "active",
    chunk_count: 28,
    last_crawled_at: "2026-12-09T02:00:00+05:30",
    clean_text_hash: "a91f8c2d",
  },
  {
    id: "RGD-SI-02",
    url: "https://www.rgd.gov.lk/web/index.php/si/services/civil-registration/death/death-registration",
    title: "Death Registration Procedure (Sinhala)",
    domain: "death_process",
    language: "si",
    doc_type: "html",
    status: "active",
    chunk_count: 24,
    last_crawled_at: "2026-12-09T02:00:00+05:30",
    clean_text_hash: "c42e770b",
  },
  {
    id: "RGD-TA-02",
    url: "https://www.rgd.gov.lk/web/index.php/ta/services/civil-registration/death/death-registration",
    title: "Death Registration Procedure (Tamil)",
    domain: "death_process",
    language: "ta",
    doc_type: "html",
    status: "active",
    chunk_count: 22,
    last_crawled_at: "2026-12-09T02:00:00+05:30",
    clean_text_hash: "77b109ea",
  },
  {
    id: "PEN-EN-02",
    url: "https://www.pensions.gov.lk/en/what-we-do/w-op-benefits",
    title: "Widows'/Widowers' and Orphans' (W&OP) Pension Benefits",
    domain: "death_process",
    language: "en",
    doc_type: "html",
    status: "active",
    chunk_count: 19,
    last_crawled_at: "2026-12-09T02:00:00+05:30",
    clean_text_hash: "e841f019",
  },
  {
    id: "PEN-PDF-01",
    filename: "Form_C_Death_Gratuity_Circular.pdf",
    url: "https://www.pensions.gov.lk/images/pdf/4form.pdf",
    title: "Form C - Death Gratuity (Pension Circular 9/2004)",
    domain: "death_process",
    language: "en",
    doc_type: "pdf",
    status: "active",
    chunk_count: 15,
    last_crawled_at: "2026-12-09T02:00:00+05:30",
    clean_text_hash: "90a413cc",
  },
  {
    id: "REF-02",
    url: "https://www.gov.lk/government/eservices",
    title: "Sri Lanka Government e-Services Directory",
    domain: "general",
    language: "en",
    doc_type: "html",
    status: "active",
    chunk_count: 14,
    last_crawled_at: "2026-12-09T02:00:00+05:30",
    clean_text_hash: "11bd980f",
  },
];

let mockChangelog: FactChangelogEntry[] = [
  {
    id: "chg-1",
    source_id: "RGD-PDF-01",
    domain: "death_process",
    summary:
      "Marked legacy 2017 RGD PDF form links inactive (HTTP 404); citizens directed to Divisional Secretariats & online.ebmd.rgd.gov.lk.",
    detected_at: "2026-12-08T02:04:00+05:30",
    old_version_status: "superseded",
  },
  {
    id: "chg-2",
    source_id: "PEN-EN-07",
    domain: "death_process",
    summary:
      "Confirmed Death Gratuity Form C filing workflow through Divisional Secretariat Pension Divisions.",
    detected_at: "2026-12-07T02:02:00+05:30",
    old_version_status: "superseded",
  },
];

let mockSyncStatus: SyncStatusResponse = {
  schedule: "Mon-Fri 02:00 Asia/Colombo (Weekends Skipped)",
  weekends_skipped: true,
  last_run_at: "2026-12-09T02:00:00+05:30",
  next_run_at: "2026-12-10T02:00:00+05:30",
  docs_checked: 6,
  docs_unchanged: 5,
  docs_fact_updated: 1,
};

function resolveLang(requested: LanguageCode, message: string): "en" | "si" | "ta" {
  if (requested !== "auto") return requested;
  if (/[\u0D80-\u0DFF]/.test(message)) return "si";
  if (/[\u0B80-\u0BFF]/.test(message)) return "ta";
  const q = message.toLowerCase();
  if (q.includes("gedara") || q.includes("thaththa") || q.includes("nathi una")) {
    return "si";
  }
  return "en";
}

function hasPii(text: string): boolean {
  const oldNic = /\b\d{9}[vVxX]\b/;
  const newNic = /\b\d{12}\b/;
  const slPhone = /\b(?:\+94|0)7\d{8}\b/;
  return oldNic.test(text) || newNic.test(text) || slPhone.test(text);
}

function recordTurn(
  sessionId: string,
  userMsg: string,
  resp: ChatResponse
) {
  let rec = mockSessions.get(sessionId);
  const now = new Date().toISOString();
  if (!rec) {
    rec = {
      session_id: sessionId,
      title: userMsg.trim().slice(0, 60) || "New Conversation",
      updated_at: now,
      messages: [],
    };
  } else if (rec.title === "New Conversation" && userMsg.trim()) {
    rec.title = userMsg.trim().slice(0, 60);
  }
  rec.updated_at = now;
  rec.checklist_state = resp.checklist_state;
  rec.messages.push(
    {
      id: `msg_u_${Date.now()}`,
      role: "user",
      content: userMsg,
      language: resp.detected_language,
      emotion: resp.detected_emotion,
      citations: [],
      created_at: now,
    },
    {
      id: `msg_a_${Date.now() + 1}`,
      role: "assistant",
      content: resp.answer_markdown,
      language: resp.detected_language,
      emotion: resp.detected_emotion,
      citations: resp.citations,
      created_at: now,
    }
  );
  mockSessions.set(sessionId, rec);
}

export const mockClient = {
  async createSession(req?: SessionCreateRequest): Promise<SessionCreateResponse> {
    await delay(140);
    const session_id = `sess_${Math.random().toString(36).slice(2, 12)}`;
    const title = req?.title || "New Conversation";
    mockSessions.set(session_id, {
      session_id,
      title,
      updated_at: new Date().toISOString(),
      messages: [],
    });
    return {
      session_id,
      title,
      greeting_markdown:
        "Ayubowan / Vanakkam / Welcome. Ask any Sri Lankan government service question in English, Sinhala, Tamil, or SinGlish/TanGlish—or upload a document or voice note.",
      quick_replies: [
        "Death registration process",
        "Died at Home (Natural)",
        "Died at Hospital",
      ],
    };
  },

  async listSessions(): Promise<ChatSessionSummary[]> {
    await delay(120);
    return Array.from(mockSessions.values())
      .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
      .map((s) => ({
        session_id: s.session_id,
        title: s.title,
        updated_at: s.updated_at,
        message_count: s.messages.length,
        pathway_label: s.checklist_state?.pathway_label,
      }));
  },

  async getSessionDetail(sessionId: string): Promise<ChatSessionDetailResponse> {
    await delay(120);
    const rec = mockSessions.get(sessionId);
    if (!rec) {
      throw new Error("Session not found");
    }
    return {
      session_id: rec.session_id,
      title: rec.title,
      messages: rec.messages,
      checklist_state: rec.checklist_state,
    };
  },

  async deleteSession(sessionId: string): Promise<void> {
    await delay(100);
    mockSessions.delete(sessionId);
  },

  async sendChat(req: ChatRequest): Promise<ChatResponse> {
    await delay(450);
    const q = req.message.toLowerCase();
    const detectedLang = resolveLang(req.language, req.message);
    const existingSession = mockSessions.get(req.session_id);

    // 1. PII Block Gate
    if (hasPii(req.message)) {
      return {
        session_id: req.session_id,
        answer_markdown:
          "For your privacy and safety, please do not share Sri Lankan National ID (NIC) numbers, phone numbers, or email addresses in plain chat. Rephrase your question without personal identifiers.",
        detected_language: detectedLang,
        detected_emotion: "calm_administrative",
        citations: [],
        checklist_state: existingSession?.checklist_state,
        newly_struck_items: [],
        quick_replies: [
          "Death registration process",
          "thaththa nathi una, grama sevaka lagata yanna onada?",
        ],
        confidence: "high",
        pii_blocked: true,
      };
    }

    // 2. Historical as_of_date check
    if (req.as_of_date && req.as_of_date < "2024-01-01") {
      const resp: ChatResponse = {
        session_id: req.session_id,
        detected_language: detectedLang,
        detected_emotion: "calm_administrative",
        pii_blocked: false,
        confidence: "high",
        answer_markdown: `### Historical Rule Snapshot (As of ${req.as_of_date})\n\nUnder the **2019 RGD Circular**, delayed death registration beyond 3 months carried an inquiry fee of **LKR 150**.\n\n> **Note:** This rule has since been **superseded**. Switch back to current rules before filing today.`,
        citations: [CITATIONS.rgd2019Superseded],
        checklist_state: existingSession?.checklist_state,
        newly_struck_items: [],
        quick_replies: ["Death registration process"],
      };
      recordTurn(req.session_id, req.message, resp);
      return resp;
    }

    // 3. Chat Auto-Strike Trigger
    if (
      q.includes("already") ||
      q.includes("informed") ||
      q.includes("told grama") ||
      /\bgn\b/.test(q)
    ) {
      const baseChecklist =
        existingSession?.checklist_state || buildChecklist("home_natural");
      const targetId =
        baseChecklist.steps.find(
          (s) => s.step_id === "home_notify_gn" || s.step_id === "hosp_submit_id"
        )?.step_id || baseChecklist.steps[0]?.step_id;

      const updatedSteps = baseChecklist.steps.map((s) =>
        s.step_id === targetId
          ? {
              ...s,
              completed: true,
              completed_via: "chat" as const,
              evidence_note: "Confirmed via chat",
            }
          : s
      );
      const nextState: ChecklistState = {
        ...baseChecklist,
        steps: updatedSteps,
        completed_count: updatedSteps.filter((s) => s.completed).length,
      };
      const resp: ChatResponse = {
        session_id: req.session_id,
        detected_language: detectedLang,
        detected_emotion: "grieving_distressed",
        pii_blocked: false,
        confidence: "high",
        answer_markdown:
          "I have marked **Notify Grama Niladhari** as completed on your action checklist.\n\n### Next Immediate Step\nPlease obtain the **Doctor's Cause-of-Death Statement** (or GN verification) and prepare **Form CR2** for registration within 3 months (free of charge).\n\n✓ Updated your To-Do checklist (1 step marked complete).",
        citations: [CITATIONS.rgdHomeCircular, CITATIONS.rgdCharges],
        checklist_state: nextState,
        newly_struck_items: targetId ? [targetId] : [],
        quick_replies: [
          "What documents do I need for Form CR2?",
          "At Hospital",
          "Sudden / Accident",
        ],
      };
      recordTurn(req.session_id, req.message, resp);
      return resp;
    }

    // 4. Post-Death Pensions / W&OP / Death Gratuity
    if (
      q.includes("pension") ||
      q.includes("w&op") ||
      q.includes("gratuity") ||
      q.includes("widow") ||
      q.includes("orphan")
    ) {
      const resp: ChatResponse = {
        session_id: req.session_id,
        detected_language: detectedLang,
        detected_emotion: "calm_administrative",
        pii_blocked: false,
        confidence: "high",
        answer_markdown:
          "### Death Gratuity & W&OP Pension Benefits\n\nEligible spouses, children, and legal heirs of deceased public officers can apply through the **Department of Pensions** and your **Divisional Secretariat Pension Division**:\n\n1. **Death Gratuity (Form C):** Paid to eligible heirs under Pension Circular 9/2004.\n2. **Widows'/Widowers' & Orphans' (W&OP) Pension:** Requires the certified Death Certificate, Marriage Certificate, Birth Certificates of children, and the deceased officer's service details.",
        citations: [CITATIONS.pensionsWop],
        checklist_state: existingSession?.checklist_state,
        newly_struck_items: [],
        quick_replies: [
          "How do I obtain certified death certificate copies?",
          "Death registration process",
        ],
      };
      recordTurn(req.session_id, req.message, resp);
      return resp;
    }

    // 5. Certified Copies / Translations / e-BMD / Late Registration
    if (
      q.includes("copy") ||
      q.includes("copies") ||
      q.includes("e-bmd") ||
      q.includes("ebmd") ||
      q.includes("translat") ||
      q.includes("b63a") ||
      q.includes("late") ||
      q.includes("3 months") ||
      q.includes("unregistered")
    ) {
      const resp: ChatResponse = {
        session_id: req.session_id,
        detected_language: detectedLang,
        detected_emotion: "calm_administrative",
        pii_blocked: false,
        confidence: "high",
        answer_markdown:
          "### Certified Copies, Translations & Late Registration\n\n- **Certified / Translated Copies:** Submit **Form B63a** at your Divisional Secretariat or apply online via `online.ebmd.rgd.gov.lk`.\n- **Late Registration (> 3 Months):** Initial registration within 3 months is free. Deaths unregistered after 3 months require an inquiry through the District Registrar / Divisional Secretariat.",
        citations: [CITATIONS.rgdEbmd, CITATIONS.rgdCharges],
        checklist_state: existingSession?.checklist_state,
        newly_struck_items: [],
        quick_replies: [
          "How does a spouse claim W&OP pension and death gratuity?",
          "Death registration process",
        ],
      };
      recordTurn(req.session_id, req.message, resp);
      return resp;
    }

    // 6. Death Process Triage (when user asks generally without pathway)
    const asksDeathGeneric =
      (q.includes("death") ||
        q.includes("marana") ||
        q.includes("මරණ") ||
        q.includes("இறப்பு")) &&
      !q.includes("home") &&
      !q.includes("gedara") &&
      !q.includes("hospital") &&
      !q.includes("sudden") &&
      !q.includes("accident") &&
      !q.includes("b33") &&
      !q.includes("b18") &&
      !q.includes("cr2") &&
      !q.includes("grama");

    if (asksDeathGeneric && !existingSession?.checklist_state) {
      const resp: ChatResponse = {
        session_id: req.session_id,
        detected_language: detectedLang,
        detected_emotion: "confused_overwhelmed",
        pii_blocked: false,
        confidence: "high",
        answer_markdown:
          "To give you the exact steps, did the death occur at **home (natural causes)**, in a **hospital**, or was it a **sudden / accidental / unattended** death?",
        citations: [CITATIONS.rgdHomeCircular],
        checklist_state: undefined,
        newly_struck_items: [],
        quick_replies: ["At Home (Natural)", "At Hospital", "Sudden / Accident"],
      };
      recordTurn(req.session_id, req.message, resp);
      return resp;
    }

    // 7. Death Process Specific Pathway (Home / Hospital / Sudden)
    if (
      q.includes("gedara") ||
      q.includes("home") ||
      q.includes("grama") ||
      q.includes("thaththa") ||
      q.includes("death") ||
      q.includes("b33") ||
      q.includes("cr2") ||
      q.includes("b18") ||
      q.includes("hospital") ||
      q.includes("sudden") ||
      q.includes("accident") ||
      q.includes("මරණ") ||
      q.includes("மரண")
    ) {
      const pathway: "home_natural" | "hospital" | "sudden_inquest" =
        q.includes("sudden") || q.includes("accident") || q.includes("b18")
          ? "sudden_inquest"
          : q.includes("hospital") || q.includes("b33")
          ? "hospital"
          : "home_natural";

      const checklist = buildChecklist(
        pathway,
        existingSession?.checklist_state?.steps
      );
      const isSinglish =
        q.includes("gedara") ||
        q.includes("thaththa") ||
        q.includes("grama sevaka");

      const answerByPathway: Record<typeof pathway, string> = {
        home_natural:
          "I am very sorry for your loss. Let's take this one small step at a time.\n\n1. **Notify your Grama Niladhari within 5 days:** The GN submits **Form B24** to the local Birth & Death Registrar.\n2. **Obtain Doctor's Cause-of-Death Statement** (if under medical care) or GN verification.\n3. **Submit Form CR2 within 3 months (Free):** File CR2 at your Divisional Secretariat Registrar and collect certified Death Certificate copies.\n\n*Official guidance summary. Verify with your Divisional Secretariat before filing.*",
        hospital:
          "### Hospital Death Registration Steps\n1. **Obtain Form B33 (Medical Certificate of Cause of Death):** Issued by the attending hospital medical officer.\n2. **Submit Deceased NIC & Informant Details:** Hand over to the hospital office / designated Medical Registrar.\n3. **Collect Death Certificate Copies:** From the hospital registrar or Divisional Secretariat (extra copies via **Form B63a** / `online.ebmd.rgd.gov.lk`).",
        sudden_inquest:
          "### Sudden, Accidental, or Unattended Death Protocol\n1. **Notify Nearest Police Station Immediately:** Do not proceed with standard burial/cremation.\n2. **Inquirer into Sudden Deaths / JMO Inquest:** Cooperate with the investigation.\n3. **Obtain Form B18 & Register:** Submit **Form B18** to the Divisional Registrar to obtain the Death Certificate.",
      };

      const resp: ChatResponse = {
        session_id: req.session_id,
        detected_language: detectedLang,
        detected_emotion:
          pathway === "sudden_inquest" ? "urgent_panicked" : "grieving_distressed",
        normalized_queries: isSinglish
          ? {
              canonical_terms: [
                "Grama Niladhari",
                "Home Natural Death",
                "Form CR2",
              ],
              en: "My father passed away at home; should I visit the Grama Niladhari?",
              si: "තාත්තා නිවසේදී නැති වුණා, ග්‍රාම නිලධාරී ළඟට යන්න ඕනෑද?",
              ta: "அப்பா வீட்டில் இறந்துவிட்டார், கிராம அலுவலரிடம் செல்ல வேண்டுமா?",
            }
          : undefined,
        answer_markdown: answerByPathway[pathway],
        citations:
          pathway === "hospital"
            ? [CITATIONS.rgdHospitalForm, CITATIONS.rgdCharges]
            : pathway === "sudden_inquest"
            ? [CITATIONS.inquestCoroner, CITATIONS.rgdCharges]
            : [CITATIONS.rgdHomeCircular, CITATIONS.rgdCharges],
        checklist_state: checklist,
        newly_struck_items: [],
        quick_replies: [
          "I already informed the GN",
          "At Hospital",
          "Sudden / Accident",
          "How does a spouse claim W&OP pension and death gratuity?",
        ],
        confidence: "high",
        pii_blocked: false,
      };
      recordTurn(req.session_id, req.message, resp);
      return resp;
    }

    // 8. Admin-Added Custom Source Dynamic Match
    const coreIds = new Set([
      "RGD-EN-02",
      "RGD-SI-02",
      "RGD-TA-02",
      "PEN-EN-02",
      "PEN-PDF-01",
      "REF-02",
    ]);
    const dynamicMatch = mockSources.find(
      (s) =>
        s.status === "active" &&
        !coreIds.has(s.id) &&
        (q.includes(s.domain.toLowerCase()) ||
          q.includes(s.title.toLowerCase()) ||
          (s.url &&
            q
              .split(/\s+/)
              .some((w) => w.length > 3 && s.url!.toLowerCase().includes(w))))
    );

    if (dynamicMatch) {
      const resp: ChatResponse = {
        session_id: req.session_id,
        detected_language: detectedLang,
        detected_emotion: "calm_administrative",
        pii_blocked: false,
        confidence: "high",
        answer_markdown: `### Answer from Indexed Source: ${dynamicMatch.title}\n\nRetrieved from **${
          dynamicMatch.url || dynamicMatch.filename
        }** (domain: \`${dynamicMatch.domain}\`, ${dynamicMatch.chunk_count} chunks indexed).`,
        citations: [
          {
            id: `cit-${dynamicMatch.id}`,
            title: dynamicMatch.title,
            department: "Admin-Indexed Government Source",
            source_url:
              dynamicMatch.url || `https://gov.lk/${dynamicMatch.filename}`,
            page_number: 1,
            quoted_span: `Grounded excerpt from ${dynamicMatch.title} (${dynamicMatch.domain}).`,
            effective_from: "2026-12-09",
            status: "active",
          },
        ],
        checklist_state: existingSession?.checklist_state,
        newly_struck_items: [],
        quick_replies: ["Death registration process"],
      };
      recordTurn(req.session_id, req.message, resp);
      return resp;
    }

    // 9. Out-of-scope / Insufficient Evidence (mirrors HybridRetrieverAgent RERANK_MIN_SCORE)
    const fallback: ChatResponse = {
      session_id: req.session_id,
      detected_language: detectedLang,
      detected_emotion: "confused_overwhelmed",
      pii_blocked: false,
      confidence: "insufficient_evidence",
      answer_markdown:
        "I could not find a verified official Sri Lankan government source for that specific query in the current knowledge base (currently scoped to **Death Registration & Post-Death Benefits**). You can add new `.gov.lk` URLs or PDFs via the **Admin Portal**, or verify directly with the relevant department / Divisional Secretariat.",
      citations: [],
      checklist_state: existingSession?.checklist_state,
      newly_struck_items: [],
      quick_replies: [
        "Death registration process",
        "thaththa nathi una, grama sevaka lagata yanna onada?",
        "How does a spouse claim W&OP pension and death gratuity?",
      ],
    };
    recordTurn(req.session_id, req.message, fallback);
    return fallback;
  },

  async analyzeDocument(
    sessionId: string,
    file: File
  ): Promise<DocumentAnalyzeResponse> {
    await delay(650);
    const name = file.name.toLowerCase();

    let detected_doc_type = "FORM_B33";
    let stepToStrike = "home_medical_cert";
    let pathway: "home_natural" | "hospital" | "sudden_inquest" = "hospital";
    let extracted_summary =
      "Medical Certificate of Cause of Death (Form B33) reviewed.";

    if (name.includes("cr2")) {
      detected_doc_type = "CR2";
      stepToStrike = "home_submit_cr2";
      pathway = "home_natural";
      extracted_summary = "Declaration of Death (Form CR2) reviewed.";
    } else if (name.includes("b18")) {
      detected_doc_type = "FORM_B18";
      stepToStrike = "sudden_form_b18";
      pathway = "sudden_inquest";
      extracted_summary = "Inquirer's Certificate (Form B18) reviewed.";
    } else if (name.includes("gn")) {
      detected_doc_type = "GN_REPORT";
      stepToStrike = "home_notify_gn";
      pathway = "home_natural";
      extracted_summary = "Grama Niladhari Report (Form B24) verified.";
    } else if (name.includes("nic")) {
      detected_doc_type = "NIC";
      stepToStrike = "hosp_submit_id";
      pathway = "hospital";
      extracted_summary = "National Identity Card copy detected.";
    } else {
      stepToStrike = "hosp_form_b33";
    }

    const existing = mockSessions.get(sessionId)?.checklist_state;
    const base = existing || buildChecklist(pathway);
    const updatedSteps = base.steps.map((s) =>
      s.step_id === stepToStrike ||
      (detected_doc_type === "FORM_B33" && s.step_id === "home_medical_cert")
        ? {
            ...s,
            completed: true,
            completed_via: "document" as const,
            evidence_note: `Verified via uploaded ${detected_doc_type}: ${extracted_summary}`,
          }
        : s
    );

    const nextState: ChecklistState = {
      ...base,
      steps: updatedSteps,
      completed_count: updatedSteps.filter((s) => s.completed).length,
    };

    const rec = mockSessions.get(sessionId);
    if (rec) {
      rec.checklist_state = nextState;
      mockSessions.set(sessionId, rec);
    }

    const struckIds = updatedSteps
      .filter(
        (s) =>
          s.step_id === stepToStrike ||
          (detected_doc_type === "FORM_B33" && s.step_id === "home_medical_cert")
      )
      .map((s) => s.step_id);

    return {
      session_id: sessionId,
      filename: file.name,
      detected_doc_type,
      extracted_summary,
      missing_fields: [],
      checklist_state: nextState,
      newly_struck_items: struckIds,
      assistant_message: `Verified **${detected_doc_type}** from \`${file.name}\` and marked ${struckIds.length} checklist step(s) complete.`,
    };
  },

  async sendVoiceTurn(
    sessionId: string,
    _audioBlob: Blob,
    language: LanguageCode
  ): Promise<VoiceTurnResponse> {
    await delay(550);
    const transcript =
      language === "si"
        ? "තාත්තා නිවසේදී නැති වුණා, ග්‍රාම නිලධාරී ළඟට යන්න ඕනෑද?"
        : language === "ta"
        ? "அப்பா வீட்டில் இறந்துவிட்டார், கிராம அலுவலரிடம் செல்ல வேண்டுமா?"
        : "thaththa nathi una, grama sevaka lagata yanna onada?";
    const chat_response = await this.sendChat({
      session_id: sessionId,
      message: transcript,
      language,
    });
    return {
      transcript,
      voice_style_hint:
        "Speak softly, warmly, and at a slow, gentle, unhurried pace suitable for a grieving citizen.",
      chat_response,
    };
  },

  async transcribeVoice(
    _audioBlob: Blob,
    language: LanguageCode
  ): Promise<VoiceTranscribeResponse> {
    await delay(450);
    const transcript =
      language === "si"
        ? "තාත්තා නිවසේදී නැති වුණා, ග්‍රාම නිලධාරී ළඟට යන්න ඕනෑද?"
        : language === "ta"
        ? "அப்பா வீட்டில் இறந்துவிட்டார், கிராம அலுவலரிடம் செல்ல வேண்டுமா?"
        : "thaththa nathi una, grama sevaka lagata yanna onada?";
    return { transcript, language };
  },

  async synthesizeSpeech(): Promise<SpeechResponse> {
    // No server voice in mock mode: the chat pane falls back to the browser's speech synthesis.
    await delay(100);
    return { audio_base64: null, mime_type: null };
  },

  async toggleChecklistStep(
    sessionId: string,
    stepId: string,
    completed: boolean
  ): Promise<ChecklistState> {
    await delay(100);
    const rec = mockSessions.get(sessionId);
    const existing = rec?.checklist_state || buildChecklist("home_natural");
    const updatedSteps = existing.steps.map((s) =>
      s.step_id === stepId
        ? {
            ...s,
            completed,
            completed_via: completed ? ("manual" as const) : undefined,
            evidence_note: completed ? "Manually checked by user" : undefined,
          }
        : s
    );
    const nextState: ChecklistState = {
      ...existing,
      steps: updatedSteps,
      completed_count: updatedSteps.filter((s) => s.completed).length,
    };
    if (rec) {
      rec.checklist_state = nextState;
      mockSessions.set(sessionId, rec);
    }
    return nextState;
  },

  async getEvalMetrics(): Promise<EvalMetricsResponse> {
    await delay(180);
    return {
      dataset_name: "Golden Death & Multi-Domain Eval (Mock Preview)",
      query_count: 60,
      baseline_flat_vector: {
        recall_at_5: 0.58,
        pronunciation_recall: 0.41,
        citation_faithfulness: 0.72,
        p95_latency_ms: 1420,
      },
      lanka_civic_hybrid: {
        recall_at_5: 0.94,
        pronunciation_recall: 0.91,
        citation_faithfulness: 0.98,
        p95_latency_ms: 890,
      },
    };
  },

  // --- Admin Portal Mock Endpoints ---
  async citizenRegister(req: CitizenRegisterRequest): Promise<CitizenAuthResponse> {
    await delay(300);
    const email = req.email.trim().toLowerCase();
    if (mockCitizens.has(email)) {
      throw new Error("An account with this email already exists. Please sign in instead.");
    }
    if (req.password.length < 8) {
      throw new Error("Password must be at least 8 characters.");
    }
    const user: CitizenUser = { id: `cit_mock_${Date.now()}`, name: req.name.trim(), email };
    mockCitizens.set(email, { user, password: req.password });
    return { access_token: `mock-jwt-citizen-${user.id}`, token_type: "bearer", expires_in: 604800, user };
  },

  async citizenLogin(req: CitizenLoginRequest): Promise<CitizenAuthResponse> {
    await delay(300);
    const rec = mockCitizens.get(req.email.trim().toLowerCase());
    if (!rec || rec.password !== req.password) {
      throw new Error("Incorrect email or password.");
    }
    return { access_token: `mock-jwt-citizen-${rec.user.id}`, token_type: "bearer", expires_in: 604800, user: rec.user };
  },

  async adminLogin(req: AdminLoginRequest): Promise<AdminLoginResponse> {
    await delay(300);
    if (!req.email.includes("@") || req.password.length < 4) {
      throw new Error("Invalid credentials");
    }
    return {
      access_token: `mock-jwt-admin-${Date.now()}`,
      token_type: "bearer",
      expires_in: 3600,
    };
  },

  async getAdminSources(): Promise<KnowledgeSource[]> {
    await delay(160);
    return [...mockSources];
  },

  async addAdminUrl(payload: AddUrlSourceRequest): Promise<KnowledgeSource> {
    await delay(650);
    const newSource: KnowledgeSource = {
      id: `src-${Date.now()}`,
      url: payload.url,
      title: payload.title,
      domain: payload.domain.trim() || "general",
      language: payload.language,
      doc_type: payload.doc_type,
      status: "active",
      chunk_count: 18,
      last_crawled_at: new Date().toISOString(),
      clean_text_hash: Math.random().toString(16).slice(2, 10),
    };
    mockSources = [newSource, ...mockSources];
    return newSource;
  },

  async uploadAdminDoc(payload: {
    file: File;
    title: string;
    department?: string;
    domain: string;
    language: "en" | "si" | "ta";
    effective_from?: string;
  }): Promise<KnowledgeSource> {
    await delay(650);
    const ext = payload.file.name.toLowerCase().endsWith(".docx")
      ? "docx"
      : "pdf";
    const newSource: KnowledgeSource = {
      id: `src-${Date.now()}`,
      filename: payload.file.name,
      title: payload.title,
      domain: payload.domain.trim() || "general",
      language: payload.language,
      doc_type: ext,
      status: "active",
      chunk_count: 24,
      last_crawled_at: new Date().toISOString(),
      clean_text_hash: Math.random().toString(16).slice(2, 10),
    };
    mockSources = [newSource, ...mockSources];
    return newSource;
  },

  async deleteAdminSource(id: string): Promise<void> {
    await delay(200);
    mockSources = mockSources.filter((s) => s.id !== id);
  },

  async getSyncStatus(): Promise<SyncStatusResponse> {
    await delay(140);
    return { ...mockSyncStatus };
  },

  async triggerSync(): Promise<SyncStatusResponse> {
    await delay(700);
    const nowIso = new Date().toISOString();
    mockChangelog = [
      {
        id: `chg-${Date.now()}`,
        source_id: mockSources[0]?.id || "RGD-EN-02",
        domain: "death_process",
        summary:
          "Verified active RGD death registration pages; 0 unexpected changes detected.",
        detected_at: nowIso,
        old_version_status: "superseded",
      },
      ...mockChangelog,
    ];
    mockSyncStatus = {
      ...mockSyncStatus,
      last_run_at: nowIso,
      docs_checked: mockSources.length,
      docs_unchanged: mockSources.length,
      docs_fact_updated: 0,
    };
    return { ...mockSyncStatus };
  },

  async getChangelog(): Promise<FactChangelogEntry[]> {
    await delay(140);
    return [...mockChangelog];
  },
};
