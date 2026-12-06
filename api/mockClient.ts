import {
  AdminLoginRequest,
  AdminLoginResponse,
  ChatRequest,
  ChatResponse,
  ChecklistState,
  ChecklistStep,
  Citation,
  DocumentAnalyzeResponse,
  EvalMetricsResponse,
  FactChangelogEntry,
  KnowledgeSource,
  LanguageCode,
  SessionCreateResponse,
  SyncStatusResponse,
  VoiceTurnResponse,
} from "@/types/api";

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

const CITATIONS: Record<string, Citation> = {
  rgdHomeCircular: {
    id: "cit-rgd-home",
    title: "Births & Deaths Registration Act — Home Natural Death Procedure",
    department: "Registrar General's Department (RGD)",
    source_url: "https://www.rgd.gov.lk/web/index.php/en/services/death-registration",
    page_number: 2,
    quoted_span:
      "Where a death occurs at a residence from natural causes, the nearest relative or Grama Niladhari shall report the death within 7 days using Form B33 / GN Report to obtain registration free of stamp duty within 3 months.",
    effective_from: "2024-01-15",
    status: "active",
  },
  rgdCr2Fee: {
    id: "cit-rgd-cr2",
    title: "Death Registration Form CR2 & Free Period Circular (RGD/CIR/2025/04)",
    department: "Registrar General's Department (RGD)",
    source_url: "https://www.rgd.gov.lk/web/images/pdfs/death_cr2_guide.pdf",
    page_number: 4,
    quoted_span:
      "Registration within 3 calendar months is issued without late fee. Delayed registration beyond 3 months requires a Magistrate / District Registrar inquiry and revised LKR 500 statutory fee.",
    effective_from: "2025-02-01",
    status: "active",
  },
  rgdHospitalForm: {
    id: "cit-rgd-hospital",
    title: "Hospital Death Notification & Medical Cause of Death (Form B33)",
    department: "Ministry of Health & Registrar General's Department",
    source_url: "https://www.health.gov.lk/death-certification-b33",
    page_number: 1,
    quoted_span:
      "For deaths occurring in a government or private hospital, the attending Medical Officer issues Form B33 (Medical Certificate of Cause of Death) prior to release from the hospital mortuary.",
    effective_from: "2024-05-01",
    status: "active",
  },
  inquestCoroner: {
    id: "cit-inquest",
    title: "Sudden or Accidental Death — Inquirer into Sudden Deaths (ISD) Protocol",
    department: "Ministry of Justice & Sri Lanka Police",
    source_url: "https://www.moj.gov.lk/inquest-sudden-death-procedure",
    page_number: 3,
    quoted_span:
      "In cases of sudden, accidental, or unattended death, immediately inform the nearest Sri Lanka Police station. The Inquirer into Sudden Deaths (ISD) or Magistrate will authorize post-mortem examination and issue Form B18 before burial or cremation.",
    effective_from: "2023-11-10",
    status: "active",
  },
  rgd2019Superseded: {
    id: "cit-rgd-2019",
    title: "Delayed Death Registration Fee Schedule (2019 Circular — Superseded)",
    department: "Registrar General's Department (RGD)",
    source_url: "https://www.rgd.gov.lk/archive/2019-fee-circular",
    page_number: 1,
    quoted_span:
      "Historical Rule (2019): Delayed death registration inquiry fee was fixed at LKR 150 prior to the 2025 statutory revision.",
    effective_from: "2019-01-01",
    status: "superseded",
  },
  drpNic: {
    id: "cit-drp-nic",
    title: "NIC Renewal Instructions & Application Guide (DRP/1/7/8)",
    department: "Department for Registration of Persons",
    source_url: "https://drp.gov.lk/web/index.php/en/services/nic-renewal",
    page_number: 1,
    quoted_span:
      "Applicants renewing a damaged or outdated NIC must submit Form DRP/1/7/8 certified by the Grama Niladhari together with the existing NIC, original birth certificate, and ICAO studio photo receipt.",
    effective_from: "2026-08-08",
    status: "active",
  },
  ugcAdmissions: {
    id: "cit-ugc",
    title: "University Admissions Handbook & Intake Calendar",
    department: "University Grants Commission (UGC)",
    source_url: "https://www.ugc.ac.lk",
    page_number: 5,
    quoted_span:
      "Online applications via ugc.ac.lk open within 14 days following the release of final G.C.E. A/L Z-score lists by the Department of Examinations.",
    effective_from: "2026-11-19",
    status: "active",
  },
  agriSubsidy: {
    id: "cit-agri",
    title: "Maha Season 2026/2027 Agricultural Input Subsidy Circular 2026/08",
    department: "Ministry of Agriculture & Plantation Industries",
    source_url: "https://www.agrimin.gov.lk",
    page_number: 1,
    quoted_span:
      "Eligible paddy and maize farmers cultivating up to 2 hectares must verify cultivation records through their local Agrarian Service Centre ARPA before 20 December 2026.",
    effective_from: "2026-11-28",
    status: "active",
  },
};

function createHomeNaturalSteps(): ChecklistStep[] {
  return [
    {
      step_id: "notify_gn",
      title: "Notify your Grama Niladhari (GN)",
      description:
        "Inform your division's Grama Niladhari so they can visit, verify identity, and prepare the GN Death Report.",
      deadline_badge: "Within 7 days",
      required_docs: ["Deceased NIC", "Informant NIC"],
      completed: false,
    },
    {
      step_id: "doctor_gn_report",
      title: "Obtain Medical Certificate (Form B33) or GN Report",
      description:
        "Have a registered medical practitioner certify natural cause of death (Form B33), or receive the GN confirmation report.",
      deadline_badge: "Before burial/cremation",
      required_docs: ["Form B33", "GN Report", "Clinic / Medical Records"],
      completed: false,
    },
    {
      step_id: "submit_cr2",
      title: "Submit Declaration Form CR2 to Registrar",
      description:
        "Hand over Form CR2, Form B33/GN Report, and NIC at the local Divisional Secretariat / Birth & Death Registrar.",
      deadline_badge: "Free < 3 months",
      required_docs: ["Form CR2", "Form B33 / GN Report", "Deceased NIC"],
      completed: false,
    },
    {
      step_id: "collect_cert",
      title: "Collect Official Death Certificate",
      description:
        "Receive the certified Death Certificate copies needed for bank, EPF/ETF, pension, and estate steps.",
      deadline_badge: "Same day – 3 days",
      required_docs: ["CR2 Receipt", "Informant NIC"],
      completed: false,
    },
  ];
}

function createHospitalSteps(): ChecklistStep[] {
  return [
    {
      step_id: "hospital_b33",
      title: "Collect Hospital Form B33 (Medical Cause of Death)",
      description:
        "Request Form B33 from the ward medical officer / hospital records desk before release.",
      deadline_badge: "At discharge / release",
      required_docs: ["Deceased NIC", "Hospital BHT / Ward Card"],
      completed: false,
    },
    {
      step_id: "notify_gn",
      title: "Inform Grama Niladhari for residence records",
      description:
        "Notify your local Grama Niladhari for residential clearance and local authority burial/cremation permits.",
      deadline_badge: "Within 7 days",
      required_docs: ["Form B33", "Informant NIC"],
      completed: false,
    },
    {
      step_id: "submit_cr2",
      title: "Register at Hospital Registrar Desk or Divisional Secretariat",
      description:
        "Submit Form CR2 along with Hospital Form B33 to the designated Registrar.",
      deadline_badge: "Free < 3 months",
      required_docs: ["Form CR2", "Form B33", "Deceased NIC"],
      completed: false,
    },
    {
      step_id: "collect_cert",
      title: "Collect Official Death Certificate",
      description:
        "Collect certified copies for insurance, pensions, and banking.",
      deadline_badge: "1–3 working days",
      required_docs: ["Registration Receipt", "Informant NIC"],
      completed: false,
    },
  ];
}

function createSuddenInquestSteps(): ChecklistStep[] {
  return [
    {
      step_id: "police_report",
      title: "Notify Sri Lanka Police Immediately (119 / Local Station)",
      description:
        "Do not move or disturb the scene; request the local police station to initiate an Inquirer into Sudden Deaths (ISD) review.",
      deadline_badge: "Immediate",
      required_docs: ["Deceased NIC (if available)", "Informant NIC"],
      completed: false,
    },
    {
      step_id: "isd_inquest",
      title: "Attend Inquest & Obtain Form B18",
      description:
        "The ISD or Magistrate authorizes any required post-mortem and issues Form B18 for registration and burial/cremation.",
      deadline_badge: "Prior to release",
      required_docs: ["Police Extract", "Form B18"],
      completed: false,
    },
    {
      step_id: "submit_cr2",
      title: "Submit Form B18 & CR2 to Divisional Registrar",
      description:
        "File the ISD/Magistrate authorization together with Form CR2 at the Divisional Secretariat.",
      deadline_badge: "Free < 3 months",
      required_docs: ["Form B18", "Form CR2", "Deceased NIC"],
      completed: false,
    },
    {
      step_id: "collect_cert",
      title: "Collect Official Death Certificate",
      description:
        "Obtain official copies for legal, insurance, and pension purposes.",
      deadline_badge: "1–3 working days",
      required_docs: ["Registration Receipt", "Informant NIC"],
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
    home_natural: "Home Natural Death",
    hospital: "Hospital Death",
    sudden_inquest: "Sudden / Accidental Inquest",
  };

  return {
    workflow_id: "death_process",
    workflow_title: "Sri Lanka Death Registration",
    pathway_id: pathway,
    pathway_label: labelMap[pathway],
    steps: merged,
    completed_count: merged.filter((s) => s.completed).length,
    total_count: merged.length,
  };
}

// --- In-memory shared Mock State ---
const sessionChecklists = new Map<string, ChecklistState>();

let mockSources: KnowledgeSource[] = [
  {
    id: "src-rgd-01",
    url: "https://www.rgd.gov.lk/web/index.php/en/services/death-registration",
    domain: "death_process",
    language: "en",
    doc_type: "html",
    status: "active",
    chunk_count: 28,
    last_crawled_at: "2026-12-05 02:00 LKT",
    clean_text_hash: "a91f8c2d",
  },
  {
    id: "src-rgd-02",
    filename: "RGD_Form_B33_CR2_Circular_2025.pdf",
    domain: "death_process",
    language: "si",
    doc_type: "pdf",
    status: "active",
    chunk_count: 19,
    last_crawled_at: "2026-12-05 02:00 LKT",
    clean_text_hash: "c42e770b",
  },
  {
    id: "src-rgd-03",
    url: "https://www.rgd.gov.lk/archive/2019-fee-circular",
    domain: "death_process",
    language: "en",
    doc_type: "pdf",
    status: "superseded",
    chunk_count: 8,
    last_crawled_at: "2026-12-04 02:00 LKT",
    clean_text_hash: "77b109ea",
  },
  {
    id: "src-drp-01",
    url: "https://drp.gov.lk/web/index.php/en/services/nic-renewal",
    domain: "nic_services",
    language: "en",
    doc_type: "html",
    status: "active",
    chunk_count: 16,
    last_crawled_at: "2026-12-05 02:00 LKT",
    clean_text_hash: "e841f019",
  },
  {
    id: "src-ugc-01",
    url: "https://www.ugc.ac.lk/admissions-2026",
    domain: "education",
    language: "en",
    doc_type: "html",
    status: "active",
    chunk_count: 34,
    last_crawled_at: "2026-12-05 02:00 LKT",
    clean_text_hash: "90a413cc",
  },
  {
    id: "src-agri-01",
    filename: "Maha_Subsidy_Circular_2026_08.pdf",
    domain: "agriculture",
    language: "ta",
    doc_type: "pdf",
    status: "active",
    chunk_count: 14,
    last_crawled_at: "2026-12-05 02:00 LKT",
    clean_text_hash: "11bd980f",
  },
];

let mockChangelog: FactChangelogEntry[] = [
  {
    id: "chg-1",
    source_id: "src-rgd-03",
    domain: "death_process",
    summary:
      "Delayed death registration (>3 months) statutory fee updated from Rs. 150 to Rs. 500 per RGD/CIR/2025/04.",
    detected_at: "2026-12-04 02:04 LKT",
    old_version_status: "superseded",
  },
  {
    id: "chg-2",
    source_id: "src-drp-01",
    domain: "nic_services",
    summary:
      "DRP One-Day Service fee schedule confirmed at Rs. 2,000 across Battaramulla and provincial hubs.",
    detected_at: "2026-12-03 02:02 LKT",
    old_version_status: "superseded",
  },
];

let mockSyncStatus: SyncStatusResponse = {
  schedule: "Mon–Fri 02:00 Asia/Colombo (Weekends Skipped)",
  weekends_skipped: true,
  last_run_at: "2026-12-04 02:00 LKT",
  next_run_at: "2026-12-07 02:00 LKT",
  docs_checked: 6,
  docs_unchanged: 5,
  docs_fact_updated: 1,
};

function resolveLang(requested: LanguageCode, message: string): "en" | "si" | "ta" {
  if (requested !== "auto") return requested;
  if (/[\u0D80-\u0DFF]/.test(message)) return "si";
  if (/[\u0B80-\u0BFF]/.test(message)) return "ta";
  return "en";
}

function hasPii(text: string): boolean {
  const oldNic = /\b\d{9}[vVxX]\b/;
  const newNic = /\b\d{12}\b/;
  const slPhone = /\b(?:\+94|0)7\d{8}\b/;
  return oldNic.test(text) || newNic.test(text) || slPhone.test(text);
}

export const mockClient = {
  async createSession(language: LanguageCode = "en"): Promise<SessionCreateResponse> {
    await delay(150);
    const session_id = `sess-${Date.now()}`;
    const greetingMap: Record<"en" | "si" | "ta", string> = {
      en: "Ayubowan! Ask me anything about Sri Lankan public services, Death Registration steps, NIC, education, healthcare, agriculture, or official gazettes.",
      si: "ආයුබෝවන්! ශ්‍රී ලංකාවේ රාජ්‍ය සේවා, මරණ ලියාපදිංචිය, ජාතික හැඳුනුම්පත, අධ්‍යාපනය, සෞඛ්‍ය හෝ ගැසට් පත්‍ර ගැන ඕනෑම දෙයක් විමසන්න.",
      ta: "வணக்கம்! இலங்கையின் பொது சேவைகள், இறப்புப் பதிவு, தேசிய அடையாள அட்டை, கல்வி, சுகாதாரம் அல்லது அரச வர்த்தமானிகள் பற்றி கேளுங்கள்.",
    };
    const lang = language === "auto" ? "en" : language;
    return {
      session_id,
      greeting_markdown: greetingMap[lang],
      quick_replies: [
        "thaththa nathi una, grama sevaka lagata yanna onada?",
        "What documents do I need to renew my NIC?",
        "What government support is available for farmers?",
      ],
    };
  },

  async sendChat(req: ChatRequest): Promise<ChatResponse> {
    await delay(550);
    const q = req.message.toLowerCase();
    const detectedLang = resolveLang(req.language, req.message);

    // Scenario 4: PII Block Trigger (9-digit+V or 12-digit NIC or SL phone)
    if (hasPii(req.message)) {
      return {
        session_id: req.session_id,
        detected_language: detectedLang,
        detected_emotion: "calm_administrative",
        pii_blocked: true,
        confidence: "high",
        answer_markdown:
          detectedLang === "si"
            ? "### පෞද්ගලික තොරතුරු ආරක්ෂණ අවවාදය\n\nඔබේ ජාතික හැඳුනුම්පත් අංකය හෝ දුරකථන අංකය AI පද්ධතියට යැවීමට පෙර **ආරක්ෂිතව අවහිර කරන ලදී**. කරුණාකර සංවේදී අංක ඇතුළත් නොකර ඔබේ ප්‍රශ්නය නැවත අසන්න."
            : detectedLang === "ta"
            ? "### தனிப்பட்ட தகவல் பாதுகாப்பு எச்சரிக்கை\n\nஉங்கள் தேசிய அடையாள அட்டை எண் அல்லது தொலைபேசி எண் **பாதுகாப்பாகத் தடுக்கப்பட்டது**. தனிப்பட்ட எண்களைப் பகிராமல் கேள்வியை மீண்டும் கேளுங்கள்."
            : "### Privacy Protection Triggered\n\nYour message contained a sensitive **National Identity Card (NIC) number or phone number**, which was blocked before reaching the AI model.\n\nPlease re-submit your question without personal identification numbers — I can still guide you through every official step safely.",
        citations: [],
        checklist_state: sessionChecklists.get(req.session_id),
        newly_struck_items: [],
        quick_replies: [
          "What documents do I need to renew my NIC?",
          "thaththa nathi una, grama sevaka lagata yanna onada?",
        ],
      };
    }

    // Historical as_of_date demo check
    if (req.as_of_date && req.as_of_date < "2024-01-01") {
      return {
        session_id: req.session_id,
        detected_language: detectedLang,
        detected_emotion: "calm_administrative",
        pii_blocked: false,
        confidence: "high",
        answer_markdown: `### Historical Rule Snapshot (As of ${req.as_of_date})\n\nUnder the **2019 RGD Circular**, delayed death registration beyond 3 months carried an inquiry fee of **LKR 150**.\n\n> **Note:** This rule has since been **superseded** by RGD Circular 2025/04 (revised fee: LKR 500). Switch back to current rules before filing today.`,
        citations: [CITATIONS.rgd2019Superseded],
        checklist_state: sessionChecklists.get(req.session_id),
        newly_struck_items: [],
        quick_replies: ["Show current 2026 rules"],
      };
    }

    // Scenario 2: Chat Auto-Strike Trigger ("already" / "informed" / "gn")
    if (
      q.includes("already") ||
      q.includes("informed") ||
      /\bgn\b/.test(q) ||
      q.includes("done notifying")
    ) {
      const existing =
        sessionChecklists.get(req.session_id) || buildChecklist("home_natural");
      const updatedSteps = existing.steps.map((s) =>
        s.step_id === "notify_gn"
          ? {
              ...s,
              completed: true,
              completed_via: "chat" as const,
              evidence_note: "Confirmed in chat",
            }
          : s
      );
      const nextState: ChecklistState = {
        ...existing,
        steps: updatedSteps,
        completed_count: updatedSteps.filter((s) => s.completed).length,
      };
      sessionChecklists.set(req.session_id, nextState);

      return {
        session_id: req.session_id,
        detected_language: detectedLang,
        detected_emotion: "grieving_distressed",
        pii_blocked: false,
        confidence: "high",
        answer_markdown:
          "Thank you for letting me know — I have marked **Notify your Grama Niladhari** as completed on your action checklist.\n\n### Next Immediate Step\nPlease obtain **Form B33** (Medical Certificate of Cause of Death) or the **GN Report** before arranging the burial or cremation. If you already have Form B33 or the GN Report, you can attach a photo/PDF below to verify it automatically.",
        citations: [CITATIONS.rgdHomeCircular, CITATIONS.rgdCr2Fee],
        checklist_state: nextState,
        newly_struck_items: ["notify_gn"],
        quick_replies: [
          "What documents do I need for Form CR2?",
          "At Hospital",
          "Sudden / Accident",
        ],
      };
    }

    // Scenario 1 & Death Registration Pathways
    if (
      q.includes("gedara") ||
      q.includes("home") ||
      q.includes("grama sevaka") ||
      q.includes("thaththa") ||
      q.includes("death") ||
      q.includes("b33") ||
      q.includes("cr2") ||
      q.includes("hospital") && q.includes("death") ||
      q.includes("at hospital") ||
      q.includes("sudden") ||
      q.includes("accident") ||
      q.includes("මරණ") ||
      q.includes("மரண")
    ) {
      const pathway: "home_natural" | "hospital" | "sudden_inquest" = q.includes(
        "sudden"
      ) || q.includes("accident")
        ? "sudden_inquest"
        : q.includes("at hospital") || (q.includes("hospital") && q.includes("death"))
        ? "hospital"
        : "home_natural";

      const existing = sessionChecklists.get(req.session_id);
      const checklist = buildChecklist(pathway, existing?.steps);
      sessionChecklists.set(req.session_id, checklist);

      const isSinglish =
        q.includes("gedara") ||
        q.includes("thaththa") ||
        q.includes("grama sevaka") ||
        q.includes("yanna onada");

      const answerByPathway: Record<typeof pathway, string> = {
        home_natural:
          detectedLang === "si"
            ? "ඔබගේ පවුලේ වියෝව පිළිබඳව මගේ බලවත් ශෝකය ප්‍රකාශ කරමි. අපි පියවරෙන් පියවර ඉදිරියට යමු.\n\n1. **පළමු පියවර (දින 7ක් ඇතුළත):** ඔබේ වසමේ **ග්‍රාම නිලධාරීවරයාට** දැනුම් දෙන්න.\n2. **වෛද්‍ය සහතිකය (Form B33):** ස්වභාවික මරණයක් සඳහා වෛද්‍යවරයෙකුගෙන් Form B33 හෝ ග්‍රාම නිලධාරී වාර්තාව ලබා ගන්න.\n3. **CR2 ලියාපදිංචිය (මාස 3ක් ඇතුළත නොමිලේ):** ප්‍රාදේශීය ලේකම් කාර්යාලයේ උප්පැන්න හා මරණ රෙජිස්ට්‍රාර් වෙත භාර දෙන්න."
            : detectedLang === "ta"
            ? "உங்கள் இழப்பிற்கு எனது ஆழ்ந்த அனுதாபங்கள். நாம் ஒவ்வொரு படியாகப் பார்ப்போம்.\n\n1. **முதல் படி (7 நாட்களுக்குள்):** உங்கள் பகுதி **கிராம அலுவலருக்கு (GN)** அறிவிக்கவும்.\n2. **மருத்துவச் சான்றிதழ் (Form B33):** இயற்கை மரணத்திற்கான Form B33 அல்லது கிராம அலுவலர் அறிக்கையைப் பெறவும்.\n3. **CR2 பதிவு (3 மாதங்களுக்குள் இலவசம்):** பிரதேச செயலகப் பதிவாளரிடம் சமர்ப்பிக்கவும்."
            : "I'm very sorry for your loss. Let's take this gently, one step at a time.\n\n### What to do first (Home Natural Death)\n1. **Notify your Grama Niladhari (within 7 days):** Contact your division's Grama Niladhari so they can verify identity and issue the GN Death Report.\n2. **Obtain Medical Certificate (Form B33) or GN Report:** A registered medical practitioner confirms natural cause of death prior to burial or cremation.\n3. **Submit Form CR2 (Free within 3 months):** File Form CR2, Form B33/GN Report, and the deceased's NIC at your Divisional Secretariat Registrar.\n\n*If you have already spoken to your Grama Niladhari, tell me or tap a quick reply below so I can check it off your checklist.*",
        hospital:
          "### Hospital Death Registration Steps\n1. **Collect Form B33 at the Hospital:** Before release from the hospital, the attending Medical Officer issues **Form B33** (Medical Certificate of Cause of Death).\n2. **Notify your Grama Niladhari:** Inform your local GN within 7 days for local burial/cremation permits.\n3. **Submit Form CR2:** Register at the hospital's designated Registrar desk or your Divisional Secretariat (free within 3 months).",
        sudden_inquest:
          "### Sudden or Accidental Death Protocol\n1. **Contact Sri Lanka Police Immediately (119 / Nearest Station):** In any sudden, unexpected, or accidental death, police must notify the **Inquirer into Sudden Deaths (ISD)** or Magistrate.\n2. **Obtain Form B18:** Following the inquest (and post-mortem if directed), the ISD issues **Form B18** authorizing burial/cremation and official registration.\n3. **Submit Form CR2 with Form B18:** Register at the Divisional Secretariat within 3 months without late fees.",
      };

      const citations =
        pathway === "hospital"
          ? [CITATIONS.rgdHospitalForm, CITATIONS.rgdCr2Fee]
          : pathway === "sudden_inquest"
          ? [CITATIONS.inquestCoroner, CITATIONS.rgdCr2Fee]
          : [CITATIONS.rgdHomeCircular, CITATIONS.rgdCr2Fee];

      return {
        session_id: req.session_id,
        detected_language: detectedLang,
        detected_emotion:
          pathway === "sudden_inquest" ? "urgent_panicked" : "grieving_distressed",
        normalized_queries: isSinglish
          ? {
              canonical_terms: [
                "thaththa nathi una → bereavement / death registration",
                "grama sevaka → Grama Niladhari",
                "gedara → Home Natural Death pathway",
              ],
              en: "My father passed away at home; should I visit the Grama Niladhari?",
              si: "තාත්තා නිවසේදී නැති වුණා, ග්‍රාම නිලධාරී ළඟට යන්න ඕනෑද?",
              ta: "அப்பா வீட்டில் இறந்துவிட்டார், கிராம அலுவலரிடம் செல்ல வேண்டுமா?",
            }
          : undefined,
        answer_markdown: answerByPathway[pathway],
        citations,
        checklist_state: checklist,
        newly_struck_items: [],
        quick_replies: [
          "I already informed the GN",
          "At Home (Natural)",
          "At Hospital",
          "Sudden / Accident",
        ],
        confidence: "high",
        pii_blocked: false,
      };
    }

    // Scenario 5: Dynamic Admin-Added URL Query Trigger
    const dynamicMatch = mockSources.find(
      (s) =>
        s.status === "active" &&
        !["src-rgd-01", "src-rgd-02", "src-drp-01", "src-ugc-01", "src-agri-01"].includes(
          s.id
        ) &&
        (q.includes(s.domain.toLowerCase()) ||
          (s.url && q.split(/\s+/).some((w) => w.length > 3 && s.url!.toLowerCase().includes(w))) ||
          (s.filename &&
            q.split(/\s+/).some((w) => w.length > 3 && s.filename!.toLowerCase().includes(w))))
    );

    if (dynamicMatch) {
      const dynamicCitation: Citation = {
        id: `cit-${dynamicMatch.id}`,
        title: `${dynamicMatch.domain.replace(/_/g, " ").toUpperCase()} Official Source`,
        department: "Admin-Indexed Government Portal",
        source_url: dynamicMatch.url || `https://gov.lk/${dynamicMatch.filename}`,
        page_number: 1,
        quoted_span: `Live-indexed content from ${
          dynamicMatch.url || dynamicMatch.filename
        } (${dynamicMatch.chunk_count} indexed chunks, verified ${
          dynamicMatch.last_crawled_at || "today"
        }).`,
        effective_from: "2026-12-05",
        status: "active",
      };

      return {
        session_id: req.session_id,
        detected_language: detectedLang,
        detected_emotion: "calm_administrative",
        pii_blocked: false,
        confidence: "high",
        answer_markdown: `### Answer from Newly Indexed Source (\`${dynamicMatch.domain}\`)\n\nBased on the newly added source **${
          dynamicMatch.url || dynamicMatch.filename
        }** (${dynamicMatch.chunk_count} chunks indexed in the Admin Portal):\n\n- **Issuing Domain:** \`${
          dynamicMatch.domain
        }\`\n- **Procedure Summary:** Prepare your valid National Identity Card, completed application form, and supporting civil extracts as specified in the indexed guideline.\n- **Verification:** Confirmed active on **${
          dynamicMatch.last_crawled_at || "2026-12-05"
        }**.`,
        citations: [dynamicCitation],
        checklist_state: sessionChecklists.get(req.session_id),
        newly_struck_items: [],
        quick_replies: ["What documents do I need to renew my NIC?"],
      };
    }

    // General Civic Domains (NIC, UGC, Agriculture, etc.)
    if (
      q.includes("nic") ||
      q.includes("identity") ||
      q.includes("හැඳුනුම්පත") ||
      q.includes("அடையாள")
    ) {
      return {
        session_id: req.session_id,
        detected_language: detectedLang,
        detected_emotion: "calm_administrative",
        pii_blocked: false,
        confidence: "high",
        answer_markdown:
          "### Documents Required to Renew Your NIC\n\n1. **Existing NIC:** Current or damaged National Identity Card (or a certified police report if lost).\n2. **Application Form (`DRP/1/7/8`):** Certified by your Grama Niladhari and Divisional Secretary.\n3. **Supporting Documents:** Original Birth Certificate and ICAO studio photograph receipt.\n\n| Service | Processing Time | Sample Fee |\n| :--- | :--- | :--- |\n| Normal Renewal | 2–4 weeks | LKR 500 |\n| One-Day Service | Same day (Battaramulla / Provincial Hubs) | LKR 2,000 |",
        citations: [CITATIONS.drpNic],
        checklist_state: sessionChecklists.get(req.session_id),
        newly_struck_items: [],
        quick_replies: [
          "How do I book a Battaramulla one-day slot?",
          "thaththa nathi una, grama sevaka lagata yanna onada?",
        ],
      };
    }

    if (
      q.includes("university") ||
      q.includes("ugc") ||
      q.includes("විශ්වවිද්‍යාල") ||
      q.includes("பல்கலைக்கழக")
    ) {
      return {
        session_id: req.session_id,
        detected_language: detectedLang,
        detected_emotion: "calm_administrative",
        pii_blocked: false,
        confidence: "high",
        answer_markdown:
          "### University Admissions Timeline (UGC)\n\n1. **Final A/L Z-Scores:** Published by the Department of Examinations after re-scrutiny.\n2. **Online Intake Window:** Opens within **14 days** of Z-score release on `ugc.ac.lk`.\n3. **Required Documents:** Certified A/L result sheet, Birth Certificate, School Leaving Certificate, and NIC.",
        citations: [CITATIONS.ugcAdmissions],
        checklist_state: sessionChecklists.get(req.session_id),
        newly_struck_items: [],
        quick_replies: ["What documents do I need to renew my NIC?"],
      };
    }

    if (
      q.includes("farmer") ||
      q.includes("subsidy") ||
      q.includes("fertilizer") ||
      q.includes("ගොවි") ||
      q.includes("விவசாய")
    ) {
      return {
        session_id: req.session_id,
        detected_language: detectedLang,
        detected_emotion: "calm_administrative",
        pii_blocked: false,
        confidence: "high",
        answer_markdown:
          "### Maha Season 2026/2027 Farmer Support\n\n- **Eligibility:** Paddy and maize farmers cultivating up to **2 hectares**.\n- **Where to apply:** Visit your local **Agrarian Service Centre** and meet the Agriculture Research & Production Assistant (ARPA) prior to **20 December 2026**.\n- **Required:** NIC copy, cultivation register extract, and bank passbook page.",
        citations: [CITATIONS.agriSubsidy],
        checklist_state: sessionChecklists.get(req.session_id),
        newly_struck_items: [],
        quick_replies: ["What documents do I need to renew my NIC?"],
      };
    }

    // Fallback: Insufficient Evidence (never hallucinate)
    return {
      session_id: req.session_id,
      detected_language: detectedLang,
      detected_emotion: "confused_overwhelmed",
      pii_blocked: false,
      confidence: "insufficient_evidence",
      answer_markdown:
        "### No Reliable Official Source Found\n\nI could not locate a verified Sri Lankan ministry circular, gazette, or statutory record matching your exact question.\n\n- **What you can do:** Call **1919** (Government Information Centre) for live directory help in Sinhala, Tamil, or English.\n- Or try asking about **Death Registration** (in English or SinGlish), **NIC renewal**, **University Admissions**, or **Farmer Subsidies**.",
      citations: [],
      checklist_state: sessionChecklists.get(req.session_id),
      newly_struck_items: [],
      quick_replies: [
        "thaththa nathi una, grama sevaka lagata yanna onada?",
        "What documents do I need to renew my NIC?",
        "What government support is available for farmers?",
      ],
    };
  },

  // Scenario 3: Document Upload Trigger
  async analyzeDocument(
    sessionId: string,
    file: File
  ): Promise<DocumentAnalyzeResponse> {
    await delay(750);
    const name = file.name.toLowerCase();

    let detected_doc_type = "FORM_B33";
    let stepToStrike = "doctor_gn_report";
    let extracted_summary =
      "Medical Certificate of Cause of Death (Form B33) — Signed by Attending Medical Officer, cause marked Natural Causes.";
    let missing_fields: string[] = [];

    if (name.includes("cr2")) {
      detected_doc_type = "CR2";
      stepToStrike = "submit_cr2";
      extracted_summary =
        "Declaration of Death (Form CR2) — Informant & Divisional Secretariat section populated.";
    } else if (name.includes("b18")) {
      detected_doc_type = "FORM_B18";
      stepToStrike = "isd_inquest";
      extracted_summary =
        "Inquirer into Sudden Deaths Order (Form B18) — Authorized for burial/cremation & registration.";
    } else if (name.includes("gn")) {
      detected_doc_type = "GN_REPORT";
      stepToStrike = "notify_gn";
      extracted_summary =
        "Grama Niladhari Verification Report — Division stamp and informant identity confirmed.";
    } else if (name.includes("nic")) {
      detected_doc_type = "NIC";
      stepToStrike = "notify_gn";
      extracted_summary =
        "National Identity Card copy detected — Identity verified for registrar filing.";
      missing_fields = ["Grama Niladhari counter-signature on Form CR2"];
    }

    const existing =
      sessionChecklists.get(sessionId) || buildChecklist("home_natural");
    const updatedSteps = existing.steps.map((s) =>
      s.step_id === stepToStrike ||
      (detected_doc_type === "FORM_B33" && s.step_id === "hospital_b33")
        ? {
            ...s,
            completed: true,
            completed_via: "document" as const,
            evidence_note: `Verified via uploaded ${detected_doc_type.replace("_", " ")}`,
          }
        : s
    );

    const nextState: ChecklistState = {
      ...existing,
      steps: updatedSteps,
      completed_count: updatedSteps.filter((s) => s.completed).length,
    };
    sessionChecklists.set(sessionId, nextState);

    const struckIds = updatedSteps
      .filter(
        (s) =>
          s.step_id === stepToStrike ||
          (detected_doc_type === "FORM_B33" && s.step_id === "hospital_b33")
      )
      .map((s) => s.step_id);

    return {
      session_id: sessionId,
      filename: file.name,
      detected_doc_type,
      extracted_summary,
      missing_fields,
      checklist_state: nextState,
      newly_struck_items: struckIds,
      assistant_message: `I verified **${file.name}** as **${detected_doc_type}** and automatically checked off the matching step on your Citizen Action Card.`,
    };
  },

  async sendVoiceTurn(
    sessionId: string,
    _audioBlob: Blob | null,
    language: LanguageCode,
    overrideTranscript?: string
  ): Promise<VoiceTurnResponse> {
    await delay(650);
    const fallbackTranscript =
      language === "si"
        ? "තාත්තා නිවසේදී නැති වුණා, ග්‍රාම නිලධාරී ළඟට යන්න ඕනෑද?"
        : language === "ta"
        ? "அப்பா வீட்டில் இறந்துவிட்டார், கிராம அலுவலரிடம் செல்ல வேண்டுமா?"
        : "thaththa nathi una, grama sevaka lagata yanna onada?";
    const transcript = overrideTranscript?.trim() || fallbackTranscript;
    const chat_response = await this.sendChat({
      session_id: sessionId,
      message: transcript,
      language,
    });
    return { transcript, chat_response };
  },

  async toggleChecklistStep(
    sessionId: string,
    stepId: string
  ): Promise<ChecklistState> {
    await delay(120);
    const existing =
      sessionChecklists.get(sessionId) || buildChecklist("home_natural");
    const updatedSteps = existing.steps.map((s) =>
      s.step_id === stepId
        ? {
            ...s,
            completed: !s.completed,
            completed_via: !s.completed ? ("manual" as const) : undefined,
            evidence_note: !s.completed ? "Marked manually" : undefined,
          }
        : s
    );
    const nextState: ChecklistState = {
      ...existing,
      steps: updatedSteps,
      completed_count: updatedSteps.filter((s) => s.completed).length,
    };
    sessionChecklists.set(sessionId, nextState);
    return nextState;
  },

  async getEvalMetrics(): Promise<EvalMetricsResponse> {
    await delay(220);
    return {
      dataset_name: "LankaCivic-TRILINGUAL-120 (EN / SI / TA / SinGlish)",
      query_count: 120,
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
  async adminLogin(req: AdminLoginRequest): Promise<AdminLoginResponse> {
    await delay(400);
    if (!req.email.includes("@") || req.password.length < 4) {
      throw new Error("Invalid credentials (use any email & 4+ char password in mock mode).");
    }
    return {
      access_token: `mock-jwt-admin-${Date.now()}`,
      token_type: "bearer",
      expires_in: 3600,
    };
  },

  async getAdminSources(): Promise<KnowledgeSource[]> {
    await delay(200);
    return [...mockSources];
  },

  async addAdminUrl(payload: {
    url: string;
    domain: string;
    language: "en" | "si" | "ta";
    doc_type: "html" | "pdf" | "docx";
  }): Promise<KnowledgeSource> {
    await delay(850);
    const newSource: KnowledgeSource = {
      id: `src-${Date.now()}`,
      url: payload.url,
      domain: payload.domain.trim() || "general",
      language: payload.language,
      doc_type: payload.doc_type,
      status: "active",
      chunk_count: 18,
      last_crawled_at: "Just now (Manual Crawl)",
      clean_text_hash: Math.random().toString(16).slice(2, 10),
    };
    mockSources = [newSource, ...mockSources];
    mockSyncStatus = {
      ...mockSyncStatus,
      docs_checked: mockSources.length,
    };
    return newSource;
  },

  async uploadAdminDoc(payload: {
    file: File;
    domain: string;
    language: "en" | "si" | "ta";
    effective_from: string;
  }): Promise<KnowledgeSource> {
    await delay(850);
    const ext = payload.file.name.toLowerCase().endsWith(".docx") ? "docx" : "pdf";
    const newSource: KnowledgeSource = {
      id: `src-${Date.now()}`,
      filename: payload.file.name,
      domain: payload.domain.trim() || "general",
      language: payload.language,
      doc_type: ext,
      status: "active",
      chunk_count: 24,
      last_crawled_at: `Effective ${payload.effective_from}`,
      clean_text_hash: Math.random().toString(16).slice(2, 10),
    };
    mockSources = [newSource, ...mockSources];
    return newSource;
  },

  async deleteAdminSource(id: string): Promise<void> {
    await delay(250);
    mockSources = mockSources.filter((s) => s.id !== id);
  },

  async getSyncStatus(): Promise<SyncStatusResponse> {
    await delay(180);
    return { ...mockSyncStatus };
  },

  async triggerSync(): Promise<{
    sync_status: SyncStatusResponse;
    changelog: FactChangelogEntry[];
  }> {
    await delay(900);
    const now = new Date().toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const newEntry: FactChangelogEntry = {
      id: `chg-${Date.now()}`,
      source_id: mockSources[0]?.id || "src-rgd-01",
      domain: "death_process",
      summary:
        "Verified active RGD Form CR2 3-month fee waiver rule; 0 conflicting circulars detected.",
      detected_at: `Today ${now} LKT`,
      old_version_status: "superseded",
    };
    mockChangelog = [newEntry, ...mockChangelog];
    mockSyncStatus = {
      ...mockSyncStatus,
      last_run_at: `Today ${now} LKT`,
      docs_checked: mockSources.length,
      docs_unchanged: Math.max(0, mockSources.length - 1),
      docs_fact_updated: 1,
    };
    return {
      sync_status: { ...mockSyncStatus },
      changelog: [...mockChangelog],
    };
  },

  async getChangelog(): Promise<FactChangelogEntry[]> {
    await delay(180);
    return [...mockChangelog];
  },
};
