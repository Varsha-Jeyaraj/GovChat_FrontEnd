# LankaSavi MCP Backend Response — Complete Example & Schema Reference

This document provides a complete example of the **MCP-compatible response envelope** (`content` + `structuredContent` + `_meta`) demonstrating **all possible response content types** the frontend can receive from Backend B.

---

## 1. Full Primary Response Example (All UI Blocks, Checklist, Citations, Form, PDFs, Links & Trace)

**Scenario:** A citizen types in SinGlish: `"thaththa gedara nathi una, grama sevaka lagata yanna onada? CR2 form ekai fees tikakui kiyanna"`

```json
{
  "jsonrpc": "2.0",
  "id": "req-9f81a2",
  "result": {
    "isError": false,
    "content": [
      {
        "type": "text",
        "text": "I'm very sorry for your loss. For a natural death at home in Sri Lanka, notify your Grama Niladhari within 7 days, obtain Form B33 or the GN Report, and submit Form CR2 to your Divisional Secretariat Registrar within 3 months (free of charge)."
      }
    ],
    "structuredContent": {
      "session_id": "sess-20261205-001",
      "detected_language": "en",
      "detected_emotion": "grieving_distressed",
      "confidence": "high",
      "pii_blocked": false,

      "translation_meta": {
        "input_detected": "si_romanized",
        "translated_from": "si",
        "original_source_languages": ["en", "si", "ta"],
        "can_compare_original": true
      },

      "normalized_queries": {
        "canonical_terms": [
          "thaththa nathi una -> bereavement / death registration",
          "gedara -> Home Natural Death pathway",
          "grama sevaka -> Grama Niladhari (GN)"
        ],
        "en": "My father passed away at home; should I visit the Grama Niladhari and what are the CR2 form requirements and fees?",
        "si": "තාත්තා නිවසේදී නැති වුණා, ග්‍රාම නිලධාරී ළඟට යන්න ඕනෑද? CR2 පෝරමය සහ ගාස්තු විස්තර කියන්න.",
        "ta": "அப்பா வீட்டில் இறந்துவிட்டார், கிராம அலுவலரிடம் செல்ல வேண்டுமா? CR2 படிவம் மற்றும் கட்டண விவரங்களைக் கூறவும்."
      },

      "emotion_context": {
        "emotion": "grieving_distressed",
        "banner_message": "Take your time — we will guide you gently, one step at a time.",
        "tts_speech_rate": 0.85,
        "highlight_immediate_step_only": true
      },

      "ui_blocks": [
        {
          "type": "summary",
          "text": "I am very sorry for your loss. For a natural death at home, notify your division's Grama Niladhari within 7 days, obtain Form B33 (or GN Death Report), and register using Form CR2 at your Divisional Secretariat within 3 months without any late fee."
        },
        {
          "type": "points",
          "title": "Key Points to Know First",
          "items": [
            "Registration within 3 calendar months is completely free of stamp duty.",
            "Do not arrange burial or cremation before obtaining Form B33 or the Grama Niladhari release confirmation.",
            "If the death was sudden or accidental, contact Sri Lanka Police (119) first instead of this home-natural pathway."
          ]
        },
        {
          "type": "steps",
          "title": "Step-by-Step Procedure",
          "items": [
            {
              "step_number": 1,
              "title": "Notify your Grama Niladhari (GN)",
              "detail": "Inform your area Grama Niladhari so they can verify identity at the residence and prepare the GN Death Report.",
              "deadline": "Within 7 days",
              "office": "Grama Niladhari Office"
            },
            {
              "step_number": 2,
              "title": "Obtain Medical Certificate (Form B33) or GN Report",
              "detail": "Have a registered medical practitioner certify natural cause of death on Form B33, or obtain the GN confirmation report.",
              "deadline": "Before burial / cremation",
              "office": "Registered Medical Practitioner / GN"
            },
            {
              "step_number": 3,
              "title": "Submit Declaration Form CR2",
              "detail": "Submit completed Form CR2, Form B33/GN Report, and the deceased's NIC to the Birth & Death Registrar.",
              "deadline": "Free < 3 months",
              "office": "Divisional Secretariat"
            },
            {
              "step_number": 4,
              "title": "Collect Certified Death Certificate",
              "detail": "Collect certified copies needed for bank accounts, EPF/ETF, pension, and insurance claims.",
              "deadline": "Same day – 3 working days",
              "office": "Divisional Secretariat Registrar"
            }
          ]
        },
        {
          "type": "requirements",
          "title": "Required Documents Checklist",
          "docs": [
            {
              "name": "Declaration of Death Form",
              "form_code": "Form CR2",
              "where_to_get": "Grama Niladhari or Divisional Secretariat / rgd.gov.lk",
              "mandatory": true
            },
            {
              "name": "Medical Certificate of Cause of Death (or GN Report)",
              "form_code": "Form B33",
              "where_to_get": "Attending Doctor or Grama Niladhari",
              "mandatory": true
            },
            {
              "name": "Deceased's National Identity Card (NIC)",
              "form_code": "Original NIC",
              "where_to_get": "Family / Personal Records",
              "mandatory": true
            },
            {
              "name": "Informant's National Identity Card",
              "form_code": "Original NIC",
              "where_to_get": "Applicant / Nearest Relative",
              "mandatory": true
            },
            {
              "name": "Recent Clinic / Medical History Notes",
              "form_code": "Clinic Book",
              "where_to_get": "Hospital / Family Doctor",
              "mandatory": false
            }
          ]
        },
        {
          "type": "facts",
          "title": "Quick Reference Facts",
          "items": [
            { "label": "Registration Fee (< 3 Months)", "value": "Free (LKR 0)" },
            { "label": "Delayed Fee (> 3 Months)", "value": "LKR 500 + Inquiry" },
            { "label": "Reporting Window", "value": "Within 7 Days" },
            { "label": "Govt. Info Hotline", "value": "1919 (24/7 Multilingual)" }
          ]
        },
        {
          "type": "table",
          "title": "Official Fee & Processing Schedule",
          "headers": ["Registration Window", "Required Authority", "Processing Time", "Fee (LKR)"],
          "rows": [
            ["Within 3 months", "Divisional Birth & Death Registrar", "Same day – 3 days", "Free (0)"],
            ["3 months to 1 year", "District Registrar Approval", "1 – 2 weeks", "LKR 500"],
            ["Over 1 year (Delayed)", "Magistrate / District Court Inquiry", "2 – 4 weeks", "LKR 500 + Stamp Duty"]
          ]
        },
        {
          "type": "timeline",
          "title": "Legal Deadlines & Milestones",
          "milestones": [
            {
              "window": "Day 0 – 7",
              "action": "Report death to Grama Niladhari & obtain Form B33 / GN Report",
              "note": "Required prior to burial or cremation permits"
            },
            {
              "window": "Within 3 Months",
              "action": "Submit Form CR2 at Divisional Secretariat",
              "note": "Fee-exempt statutory registration period"
            },
            {
              "window": "After 3 Months",
              "action": "Delayed registration inquiry required",
              "note": "Subject to RGD/CIR/2025/04 LKR 500 fee"
            }
          ]
        },
        {
          "type": "form_prompt",
          "form_id": "death-pathway-intake",
          "title": "Confirm Details to Tailor Your Steps",
          "submit_label": "Update My Action Plan",
          "fields": [
            {
              "name": "location_type",
              "label": "Where did the death occur?",
              "field_type": "radio",
              "required": true,
              "options": [
                { "value": "home_natural", "label": "At Home (Natural Causes)" },
                { "value": "hospital", "label": "At a Government / Private Hospital" },
                { "value": "sudden_inquest", "label": "Sudden / Accidental / Unattended" }
              ]
            },
            {
              "name": "district",
              "label": "District of Residence",
              "field_type": "select",
              "required": false,
              "options": [
                { "value": "colombo", "label": "Colombo" },
                { "value": "gampaha", "label": "Gampaha" },
                { "value": "kandy", "label": "Kandy" },
                { "value": "galle", "label": "Galle" },
                { "value": "jaffna", "label": "Jaffna" }
              ]
            },
            {
              "name": "docs_available",
              "label": "Documents you already have",
              "field_type": "checkbox_group",
              "required": false,
              "options": [
                { "value": "nic", "label": "Deceased NIC" },
                { "value": "b33", "label": "Form B33 / Doctor Note" },
                { "value": "gn_report", "label": "Grama Niladhari Report" }
              ]
            },
            {
              "name": "date_of_event",
              "label": "Approximate Date (to check 3-month free window)",
              "field_type": "date",
              "required": false
            }
          ]
        },
        {
          "type": "pdf_documents",
          "items": [
            {
              "title": "Declaration of Death Application (Form CR2)",
              "doc_code": "RGD-CR2",
              "file_size": "240 KB",
              "original_language": "en",
              "available_languages": ["en", "si", "ta"],
              "url": "https://www.rgd.gov.lk/web/images/pdfs/death_cr2_guide.pdf",
              "preview_available": true
            },
            {
              "title": "RGD Circular 2025/04 — Fee Waiver & Delayed Registration",
              "doc_code": "RGD/CIR/2025/04",
              "file_size": "315 KB",
              "original_language": "si",
              "available_languages": ["en", "si", "ta"],
              "url": "https://www.rgd.gov.lk/web/images/pdfs/rgd_cir_2025_04.pdf",
              "preview_available": true
            }
          ]
        },
        {
          "type": "links",
          "items": [
            {
              "label": "Registrar General's Department — Death Registration Portal",
              "description": "Official instructions and regional registrar directory",
              "url": "https://www.rgd.gov.lk/web/index.php/en/services/death-registration",
              "domain": "rgd.gov.lk"
            },
            {
              "label": "Find Your Divisional Secretariat Office",
              "description": "Ministry of Public Administration district & DS locator",
              "url": "https://www.pubad.gov.lk",
              "domain": "pubad.gov.lk"
            }
          ]
        },
        {
          "type": "office_contact",
          "name": "Registrar General's Department — Head Office & Divisional Desk",
          "address": "234/A3, Denzil Kobbekaduwa Mawatha, Battaramulla (or your local Divisional Secretariat)",
          "hours": "Mon–Fri, 8:30 AM – 4:15 PM",
          "phone": "+94 11 288 9488 / GIC 1919"
        },
        {
          "type": "callout",
          "variant": "warning",
          "title": "Verify Local Office Hours Before Visiting",
          "text": "If you already have Form B33 or your Grama Niladhari Report, upload it using the attachment button below to verify completeness and auto-check your checklist."
        },
        {
          "type": "markdown",
          "content": "> **Note:** Official guidance summary grounded in Registrar General's Department records. Always confirm local Grama Niladhari visiting hours before travelling."
        }
      ],

      "answer_markdown": "I am very sorry for your loss. Notify your Grama Niladhari within 7 days, obtain Form B33 or the GN Report, and submit Form CR2 at your Divisional Secretariat within 3 months (free of charge).",

      "citations": [
        {
          "id": "cit-rgd-home",
          "title": "Births & Deaths Registration Act — Home Natural Death Procedure",
          "department": "Registrar General's Department (RGD)",
          "source_type": "Official Website",
          "source_url": "https://www.rgd.gov.lk/web/index.php/en/services/death-registration",
          "page_number": 2,
          "quoted_span": "Where a death occurs at a residence from natural causes, the nearest relative or Grama Niladhari shall report the death within 7 days using Form B33 / GN Report to obtain registration free of stamp duty within 3 months.",
          "published_date": "2024-01-15",
          "effective_from": "2024-01-15",
          "last_verified_date": "2026-12-05",
          "original_language": "en",
          "status": "active"
        },
        {
          "id": "cit-rgd-cr2",
          "title": "Death Registration Form CR2 & Free Period Circular (RGD/CIR/2025/04)",
          "department": "Registrar General's Department (RGD)",
          "source_type": "Circular",
          "source_url": "https://www.rgd.gov.lk/web/images/pdfs/death_cr2_guide.pdf",
          "page_number": 4,
          "quoted_span": "Registration within 3 calendar months is issued without late fee. Delayed registration beyond 3 months requires a Magistrate / District Registrar inquiry and revised LKR 500 statutory fee.",
          "published_date": "2025-02-01",
          "effective_from": "2025-02-01",
          "last_verified_date": "2026-12-05",
          "original_language": "si",
          "status": "active"
        }
      ],

      "checklist_state": {
        "workflow_id": "death_process",
        "workflow_title": "Sri Lanka Death Registration",
        "pathway_id": "home_natural",
        "pathway_label": "Home Natural Death",
        "completed_count": 1,
        "total_count": 4,
        "steps": [
          {
            "step_id": "notify_gn",
            "title": "Notify your Grama Niladhari (GN)",
            "description": "Inform your division's Grama Niladhari to verify identity and issue the GN Death Report.",
            "deadline_badge": "Within 7 days",
            "required_docs": ["Deceased NIC", "Informant NIC"],
            "completed": true,
            "completed_via": "chat",
            "evidence_note": "Confirmed in chat"
          },
          {
            "step_id": "doctor_gn_report",
            "title": "Obtain Medical Certificate (Form B33) or GN Report",
            "description": "Obtain natural cause certification from a registered medical practitioner or GN.",
            "deadline_badge": "Before burial/cremation",
            "required_docs": ["Form B33", "GN Report"],
            "completed": false
          },
          {
            "step_id": "submit_cr2",
            "title": "Submit Declaration Form CR2 to Registrar",
            "description": "Submit Form CR2, Form B33/GN Report, and NIC at the Divisional Secretariat.",
            "deadline_badge": "Free < 3 months",
            "required_docs": ["Form CR2", "Form B33 / GN Report", "Deceased NIC"],
            "completed": false
          },
          {
            "step_id": "collect_cert",
            "title": "Collect Official Death Certificate",
            "description": "Collect certified copies for banking, pension, EPF/ETF, and estate administration.",
            "deadline_badge": "Same day – 3 days",
            "required_docs": ["CR2 Receipt", "Informant NIC"],
            "completed": false
          }
        ]
      },

      "newly_struck_items": ["notify_gn"],

      "quick_replies": [
        "I already informed the GN",
        "At Hospital",
        "Sudden / Accident",
        "How do I claim EPF/ETF after a death?"
      ],

      "audio_base64": null
    },

    "_meta": {
      "schema_version": "1.0.0",
      "schema_validated": true,
      "mcp_trace": {
        "total_latency_ms": 842,
        "tools_called": [
          {
            "name": "pii_guard_scan",
            "duration_ms": 4,
            "status": "passed",
            "summary": "No NIC or phone PII detected"
          },
          {
            "name": "normalize_singlish_query",
            "duration_ms": 118,
            "status": "success",
            "summary": "Mapped 3 colloquial terms to canonical Sri Lankan civic entities"
          },
          {
            "name": "hybrid_rag_gov_search",
            "duration_ms": 410,
            "status": "success",
            "summary": "Retrieved 2 active RGD circulars (allowlist verified)"
          },
          {
            "name": "workflow_checklist_sync",
            "duration_ms": 65,
            "status": "success",
            "summary": "Loaded death_process/home_natural & struck notify_gn"
          }
        ]
      }
    }
  }
}
```

---

## 2. Special State & Guardrail Response Examples

The four states below represent specialized backend responses that trigger dedicated safety, OCR, outdated-rule, or fallback views in the UI.

### A. Document Upload / OCR Analysis Response (`POST /api/v1/plugin/documents/analyze`)
```json
{
  "session_id": "sess-20261205-001",
  "filename": "form_b33_scan.pdf",
  "detected_doc_type": "FORM_B33",
  "verification_status": "verified",
  "extracted_summary": "Medical Certificate of Cause of Death (Form B33) signed by Attending Medical Officer; natural cause confirmed.",
  "missing_fields": [],
  "newly_struck_items": ["doctor_gn_report"],
  "assistant_message": "I verified **form_b33_scan.pdf** as **FORM_B33** and automatically checked off step 2 on your Citizen Action Card.",
  "checklist_state": {
    "workflow_id": "death_process",
    "workflow_title": "Sri Lanka Death Registration",
    "pathway_id": "home_natural",
    "completed_count": 2,
    "total_count": 4,
    "steps": []
  }
}
```

### B. Outdated / Superseded Rule Warning (`as_of_date` or Old Circular)
```json
{
  "session_id": "sess-20261205-001",
  "detected_language": "en",
  "detected_emotion": "calm_administrative",
  "confidence": "high",
  "pii_blocked": false,
  "ui_blocks": [
    {
      "type": "callout",
      "variant": "outdated",
      "title": "Outdated Rule Warning (Superseded)",
      "text": "The 2019 RGD Circular (LKR 150 delayed fee) and July 2023 PUCSL tariff have been superseded. Do not use these expired figures for current applications."
    }
  ],
  "citations": [
    {
      "id": "cit-rgd-2019",
      "title": "Delayed Death Registration Fee Schedule (2019 Circular)",
      "department": "Registrar General's Department (RGD)",
      "source_url": "https://www.rgd.gov.lk/archive/2019-fee-circular",
      "quoted_span": "Historical Rule (2019): Delayed death registration inquiry fee was LKR 150.",
      "effective_from": "2019-01-01",
      "status": "superseded"
    }
  ],
  "newly_struck_items": [],
  "quick_replies": ["Show current 2026 rules"]
}
```

### C. PII Blocked Safety Response (Rule-Based Gate)
```json
{
  "session_id": "sess-20261205-001",
  "detected_language": "en",
  "detected_emotion": "calm_administrative",
  "confidence": "high",
  "pii_blocked": true,
  "ui_blocks": [
    {
      "type": "callout",
      "variant": "error",
      "title": "Privacy Protection Triggered",
      "text": "Your message contained a National Identity Card (NIC) or phone number. It was blocked before reaching the AI model. Please re-ask without personal ID numbers."
    }
  ],
  "citations": [],
  "newly_struck_items": [],
  "quick_replies": ["What documents do I need to renew my NIC?"]
}
```

### D. Insufficient Evidence / No Reliable Source Found
```json
{
  "session_id": "sess-20261205-001",
  "detected_language": "en",
  "detected_emotion": "confused_overwhelmed",
  "confidence": "insufficient_evidence",
  "pii_blocked": false,
  "ui_blocks": [
    {
      "type": "callout",
      "variant": "error",
      "title": "No Reliable Official Source Found",
      "text": "No verified Sri Lankan gazette, circular, or ministry record was found for this query. To avoid inaccurate guidance, please call 1919 (Government Information Centre) in Sinhala, Tamil, or English."
    },
    {
      "type": "office_contact",
      "name": "Government Information Centre (GIC)",
      "address": "Island-wide Multilingual Citizen Helpline",
      "hours": "Daily, 8:00 AM – 8:00 PM",
      "phone": "1919"
    }
  ],
  "citations": [],
  "newly_struck_items": [],
  "quick_replies": [
    "What documents do I need to renew my NIC?",
    "thaththa nathi una, grama sevaka lagata yanna onada?"
  ]
}
```
