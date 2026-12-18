"use client";

import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { AnimatePresence, motion } from "framer-motion";
import { PulseLoader } from "react-spinners";
import {
  AlertTriangle,
  ArrowUp,
  CheckCircle2,
  ClipboardList,
  FileText,
  HeartHandshake,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Square,
  Volume2,
} from "lucide-react";
import {
  ChatResponse,
  ChecklistState,
  Citation,
  DocumentAnalyzeResponse,
  EmotionType,
  LanguageCode,
  SpeechResponse,
} from "@/types/api";
import { cn } from "@/lib/utils";
import { checklistKey, checklistStrings } from "@/lib/checklistStrings";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { VoiceRecorder } from "./VoiceRecorder";
import { AttachmentDrop, AttachmentVerificationCard } from "./AttachmentDrop";

export interface PluginMessageItem {
  id: string;
  role: "user" | "assistant";
  userText?: string;
  docAnalysis?: DocumentAnalyzeResponse;
  response?: ChatResponse;
  /** Play this answer's audio as soon as it arrives (answers to voice questions). */
  autoPlay?: boolean;
}

/** Gemini Live returns WAV, the Gemini-TTS fallback returns MP3: label the data URL correctly. */
function audioMimeFromBase64(b64: string): string {
  return b64.startsWith("UklGR") ? "audio/wav" : "audio/mpeg";
}

interface ChatPaneProps {
  language: LanguageCode;
  messages: PluginMessageItem[];
  isGenerating: boolean;
  isLoadingSession?: boolean;
  detectedEmotion?: EmotionType;
  lastAnalyzedDoc?: DocumentAnalyzeResponse | null;
  onSendMessage: (text: string) => void;
  onUploadFile: (file: File) => Promise<void>;
  onTranscribeVoice: (audio: Blob, language: LanguageCode) => Promise<string>;
  onSendVoiceTranscript: (transcript: string) => void;
  onRequestSpeech: (res: ChatResponse) => Promise<SpeechResponse>;
  onSelectCitation: (citation: Citation) => void;
  /** Current state of every list in the conversation, by checklistKey. */
  checklists: Record<string, ChecklistState>;
  openChecklistKey?: string;
  onToggleChecklist: (key: string) => void;
}

/** Opens (or closes) the To-Do list that belongs to one message. */
function MessageTodoButton({
  checklist,
  isOpen,
  onClick,
}: {
  checklist: ChecklistState;
  isOpen: boolean;
  onClick: () => void;
}) {
  const t = checklistStrings(checklist);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isOpen}
      title={isOpen ? t.hideTodo : t.openTodo}
      className={cn(
        "self-start max-w-full min-h-[38px] inline-flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-semibold transition-colors cursor-pointer",
        isOpen
          ? "bg-primary text-on-primary border-primary"
          : "bg-surface text-primary border-outline-variant hover:border-secondary hover:bg-primary-container"
      )}
    >
      <ClipboardList className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span className="truncate">
        {t.todo}: {checklist.workflow_title}
      </span>
      <span className="font-mono tabular-nums shrink-0">
        {checklist.completed_count}/{checklist.total_count}
      </span>
    </button>
  );
}

const WELCOME_COPY: Record<
  LanguageCode,
  {
    badge: string;
    title: string;
    subtitle: string;
    placeholder: string;
  }
> = {
  en: {
    badge: "Verified Sri Lankan Public Information AI",
    title: "Your trusted guide to Sri Lanka.",
    subtitle:
      "Ask in English, සිංහල, or தமிழ். Upload Form B33 / GN Reports / NICs or use Voice to receive verified instructions and live action checklists.",
    placeholder: "Ask anything about Sri Lankan public services...",
  },
  si: {
    badge: "තහවුරු කළ ශ්‍රී ලංකා රාජ්‍ය තොරතුරු AI",
    title: "ශ්‍රී ලංකාව පිළිබඳ ඔබේ විශ්වාසදායක මඟ පෙන්වන්නා.",
    subtitle:
      "සිංහල, ඉංග්‍රීසි හෝ දෙමළ භාෂාවෙන් විමසන්න. Form B33 / ග්‍රාම නිලධාරී වාර්තා උඩුගත කර හෝ හඬ මගින් නිල පියවර ලබා ගන්න.",
    placeholder: "ශ්‍රී ලංකාවේ රාජ්‍ය සේවා ගැන ඕනෑම දෙයක් අසන්න...",
  },
  ta: {
    badge: "சரிபார்க்கப்பட்ட இலங்கை பொது தகவல் AI",
    title: "இலங்கை குறித்த உங்கள் நம்பகமான வழிகாட்டி.",
    subtitle:
      "தமிழ், ஆங்கிலம் அல்லது சிங்களத்தில் கேளுங்கள். Form B33 / கிராம அலுவலர் அறிக்கைகளைப் பதிவேற்றி அல்லது குரல் மூலம் அதிகாரப்பூர்வ வழிகாட்டுதலைப் பெறுங்கள்.",
    placeholder: "இலங்கை பொது சேவைகள் பற்றி எதையும் கேளுங்கள்...",
  },
  auto: {
    badge: "Verified Sri Lankan Public Information AI",
    title: "Your trusted guide to Sri Lanka.",
    subtitle:
      "Ask in English, සිංහල, தமிழ், or SinGlish/TanGlish. Upload Form B33 / GN Reports / NICs or use Voice to receive verified instructions and live action checklists.",
    placeholder: "Type in EN / සිංහල / தமிழ் / SinGlish...",
  },
};

const STARTER_PROMPTS_BY_LANG: Record<
  LanguageCode,
  { badge: string; text: string }[]
> = {
  en: [
    {
      badge: "Home Death • RGD",
      text: "My father passed away at home. Do I need to go to the Grama Niladhari?",
    },
    {
      badge: "Hospital Death • Form B33",
      text: "How do I register a hospital death and get Form B33?",
    },
    {
      badge: "Pensions • W&OP & Gratuity",
      text: "How does a spouse claim W&OP pension and death gratuity?",
    },
    {
      badge: "e-BMD • Copies & Late Filing",
      text: "How do I get certified or translated death certificate copies?",
    },
  ],
  si: [
    {
      badge: "නිවසේ මරණ • ග්‍රාම නිලධාරී",
      text: "තාත්තා නිවසේදී නැති වුණා, ග්‍රාම නිලධාරී ළඟට යන්න ඕනෑද?",
    },
    {
      badge: "රෝහල් මරණ • Form B33",
      text: "රෝහලේදී සිදු වූ මරණයක් ලියාපදිංචි කර Form B33 ලබා ගන්නේ කෙසේද?",
    },
    {
      badge: "විශ්‍රාම වැටුප් • W&OP සහ පාරිතෝෂිකය",
      text: "වැන්දඹු හා අනත්දරු විශ්‍රාම වැටුප (W&OP) සහ මරණ පාරිතෝෂිකය ඉල්ලුම් කරන්නේ කෙසේද?",
    },
    {
      badge: "e-BMD • පිටපත් සහ පරිවර්තන",
      text: "මරණ සහතිකයේ සහතික කළ පිටපත් හෝ පරිවර්තන ලබා ගන්නේ කෙසේද?",
    },
  ],
  ta: [
    {
      badge: "வீட்டு மரணம் • கிராம அலுவலர்",
      text: "அப்பா வீட்டில் இறந்துவிட்டார், கிராம அலுவலரிடம் செல்ல வேண்டுமா?",
    },
    {
      badge: "வைத்தியசாலை மரணம் • Form B33",
      text: "மருத்துவமனையில் நிகழ்ந்த இறப்பைப் பதிவு செய்து Form B33 பெறுவது எப்படி?",
    },
    {
      badge: "ஓய்வூதியம் • W&OP & பணிக்கொடை",
      text: "W&OP ஓய்வூதியம் மற்றும் இறப்புப் பணிக்கொடை கோருவது எப்படி?",
    },
    {
      badge: "e-BMD • பிரதிகள் & மொழிபெயர்ப்பு",
      text: "இறப்புச் சான்றிதழின் சான்றளிக்கப்பட்ட பிரதிகள் அல்லது மொழிபெயர்ப்புகளைப் பெறுவது எப்படி?",
    },
  ],
  auto: [
    {
      badge: "Home Death • RGD",
      text: "My father passed away at home. Do I need to go to the Grama Niladhari?",
    },
    {
      badge: "Hospital Death • Form B33",
      text: "How do I register a hospital death and get Form B33?",
    },
    {
      badge: "Pensions • W&OP & Gratuity",
      text: "How does a spouse claim W&OP pension and death gratuity?",
    },
    {
      badge: "e-BMD • Copies & Late Filing",
      text: "How do I get certified or translated death certificate copies?",
    },
  ],
};

const THINKING_PHRASES: Record<"en" | "si" | "ta", string[]> = {
  en: [
    "Thinking...",
    "Searching public records...",
    "Checking official circulars...",
    "Preparing a clear answer...",
  ],
  si: [
    "සිතමින්...",
    "රාජ්‍ය ලේඛන පරීක්ෂා කරමින්...",
    "නිල චක්‍රලේඛ තහවුරු කරමින්...",
    "පැහැදිලි පිළිතුරක් සකසමින්...",
  ],
  ta: [
    "சிந்திக்கிறது...",
    "அரச பதிவுகளைத் தேடுகிறது...",
    "அதிகாரப்பூர்வ சுற்றறிக்கைகளைச் சரிபார்க்கிறது...",
    "தெளிவான பதிலைத் தயாரிக்கிறது...",
  ],
};

function ChatGptThinkingIndicator({ language }: { language: LanguageCode }) {
  const [step, setStep] = useState(0);
  const langKey: "en" | "si" | "ta" =
    language === "si" || language === "ta" ? language : "en";
  const phrases = THINKING_PHRASES[langKey];

  useEffect(() => {
    const timers = [
      window.setTimeout(() => setStep(1), 3200),
      window.setTimeout(() => setStep(2), 6800),
      window.setTimeout(() => setStep(3), 10800),
    ];
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const currentPhrase = phrases[Math.min(step, phrases.length - 1)];

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center gap-3 py-3 px-1"
    >
      <PulseLoader
        color="var(--primary)"
        size={6}
        margin={4}
        speedMultiplier={0.48}
        aria-label="Loading"
      />

      {/* Morphing text across time */}
      <div className="relative h-5 overflow-hidden flex items-center">
        <AnimatePresence mode="wait">
          <motion.span
            key={currentPhrase}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.45, ease: "easeInOut" }}
            lang={langKey}
            className={cn(
              "text-sm font-medium text-on-surface-variant",
              langKey === "si" && "font-si",
              langKey === "ta" && "font-ta"
            )}
          >
            {currentPhrase}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}

export function ChatPane({
  language,
  messages,
  isGenerating,
  isLoadingSession = false,
  detectedEmotion,
  lastAnalyzedDoc,
  onSendMessage,
  onUploadFile,
  onTranscribeVoice,
  onSendVoiceTranscript,
  onRequestSpeech,
  onSelectCitation,
  checklists,
  openChecklistKey,
  onToggleChecklist,
}: ChatPaneProps) {
  const renderTodoButton = (attached?: ChecklistState | null) => {
    const key = checklistKey(attached);
    if (!key || !attached) return null;
    return (
      <MessageTodoButton
        checklist={checklists[key] ?? attached}
        isOpen={openChecklistKey === key}
        onClick={() => onToggleChecklist(key)}
      />
    );
  };
  const [inputValue, setInputValue] = useState("");
  const [textareaHeight, setTextareaHeight] = useState<number>(38);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [isVoiceTranscriptPending, setIsVoiceTranscriptPending] =
    useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [loadingSpeechMsgId, setLoadingSpeechMsgId] = useState<string | null>(
    null
  );
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speechRequestRef = useRef(0);
  const speechCacheRef = useRef(new Map<string, string>());
  const autoPlayedRef = useRef(new Set<string>());
  const endRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, isGenerating]);

  // Smoothly auto-grow / shrink composer height so mobile users always see long typed text
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const maxCap =
      typeof window !== "undefined"
        ? Math.min(240, Math.round(window.innerHeight * 0.36))
        : 220;
    const nextHeight = Math.max(38, Math.min(el.scrollHeight, maxCap));
    el.style.height = `${nextHeight}px`;
    setTextareaHeight(nextHeight);
  }, [inputValue, isRecordingVoice]);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const isCalmMode =
    detectedEmotion === "grieving_distressed" ||
    detectedEmotion === "urgent_panicked";

  const welcomeCopy = WELCOME_COPY[language] || WELCOME_COPY.en;
  const starterPrompts =
    STARTER_PROMPTS_BY_LANG[language] || STARTER_PROMPTS_BY_LANG.en;

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed || isGenerating) return;
    if (isVoiceTranscriptPending) {
      onSendVoiceTranscript(trimmed);
    } else {
      onSendMessage(trimmed);
    }
    setInputValue("");
    setIsVoiceTranscriptPending(false);
  };

  const handleVoiceTranscriptReady = (transcript: string) => {
    setInputValue((prev) =>
      prev.trim() ? `${prev.trimEnd()} ${transcript}` : transcript
    );
    setIsVoiceTranscriptPending(true);
    window.requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  };

  /** Stop whatever is playing (server audio or browser speech) and cancel pending fetches. */
  const stopSpeaking = () => {
    speechRequestRef.current += 1;
    audioRef.current?.pause();
    audioRef.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMsgId(null);
    setLoadingSpeechMsgId(null);
  };

  const playServerAudio = (msgId: string, b64: string) => {
    const audio = new Audio(`data:${audioMimeFromBase64(b64)};base64,${b64}`);
    audioRef.current = audio;
    const finish = () => {
      if (audioRef.current === audio) {
        audioRef.current = null;
        setSpeakingMsgId(null);
      }
    };
    audio.onended = finish;
    audio.onerror = finish;
    setSpeakingMsgId(msgId);
    audio.play().catch(finish);
  };

  // Last resort when the server has no voice available (e.g. mock mode).
  const speakWithBrowser = (msgId: string, res: ChatResponse) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const plain = res.answer_markdown.replace(/[#*`>_|\-]/g, " ");
    const utterance = new SpeechSynthesisUtterance(plain);
    utterance.lang =
      res.detected_language === "si"
        ? "si-LK"
        : res.detected_language === "ta"
        ? "ta-LK"
        : "en-US";
    utterance.rate =
      res.detected_emotion === "grieving_distressed" ? 0.85 : 0.98;
    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = () => setSpeakingMsgId(null);
    setSpeakingMsgId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  const handleSpeak = async (msgId: string, res: ChatResponse) => {
    const wasActive =
      speakingMsgId === msgId || loadingSpeechMsgId === msgId;
    stopSpeaking();
    if (wasActive) return;

    let b64 = res.audio_base64 || speechCacheRef.current.get(msgId);
    if (!b64) {
      const requestId = speechRequestRef.current;
      setLoadingSpeechMsgId(msgId);
      try {
        const speech = await onRequestSpeech(res);
        b64 = speech.audio_base64 || undefined;
      } catch {
        b64 = undefined;
      }
      // The user stopped or picked another answer while this was loading.
      if (requestId !== speechRequestRef.current) return;
      setLoadingSpeechMsgId(null);
      if (b64) speechCacheRef.current.set(msgId, b64);
    }

    if (b64) {
      playServerAudio(msgId, b64);
    } else {
      speakWithBrowser(msgId, res);
    }
  };

  // Answers to voice questions are spoken automatically, once.
  useEffect(() => {
    const last = messages[messages.length - 1];
    if (
      !last ||
      last.role !== "assistant" ||
      !last.autoPlay ||
      !last.response ||
      autoPlayedRef.current.has(last.id)
    ) {
      return;
    }
    autoPlayedRef.current.add(last.id);
    void handleSpeak(last.id, last.response);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages]);

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Emotion-Aware Calming Header Strip */}
      {isCalmMode && (
        <div className="shrink-0 px-4 py-2.5 bg-[var(--calm-surface)] border-b border-[var(--calm-border)] text-[var(--calm-text)] flex items-center gap-2 text-xs font-medium">
          <HeartHandshake className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            Take your time — we will guide you gently, one step at a time.
          </span>
        </div>
      )}

      {/* Message Scroll Area */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-4">
        <div className="min-h-full max-w-3xl w-full mx-auto flex flex-col gap-4">
        {isLoadingSession ? (
          <div
            aria-label="Loading conversation"
            className="flex flex-col gap-4 max-w-3xl w-full mx-auto py-2"
          >
            <div className="flex justify-end">
              <Skeleton className="h-10 w-56 sm:w-72 rounded-2xl rounded-tr-sm" />
            </div>
            <div className="bg-surface border border-outline-variant rounded-2xl p-4 sm:p-5 flex flex-col gap-3 shadow-2xs">
              <div className="flex items-center justify-between gap-2">
                <Skeleton className="h-5 w-40 rounded-full" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-11/12" />
              <Skeleton className="h-3.5 w-4/5" />
              <div className="flex flex-wrap gap-2 pt-2 border-t border-outline-variant">
                <Skeleton className="h-6 w-36 rounded-full" />
                <Skeleton className="h-6 w-32 rounded-full" />
              </div>
            </div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center text-center gap-5 my-auto py-4 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-container text-on-accent-container border border-accent/40 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span
                lang={language === "auto" ? "en" : language}
                className={cn(
                  language === "si" && "font-si",
                  language === "ta" && "font-ta"
                )}
              >
                {welcomeCopy.badge}
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <h1
                lang={language === "auto" ? "en" : language}
                className={cn(
                  "font-display text-2xl sm:text-3xl font-bold text-primary text-balance",
                  language === "si" && "font-si leading-snug",
                  language === "ta" && "font-ta leading-snug"
                )}
              >
                {welcomeCopy.title}
              </h1>
              <p
                lang={language === "auto" ? "en" : language}
                className={cn(
                  "text-sm text-on-surface-variant max-w-xl leading-relaxed",
                  language === "si" && "font-si",
                  language === "ta" && "font-ta"
                )}
              >
                {welcomeCopy.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full text-left">
              {starterPrompts.map((item) => (
                <button
                  key={item.text}
                  type="button"
                  onClick={() => onSendMessage(item.text)}
                  className="p-3.5 rounded-xl bg-surface border border-outline-variant hover:border-secondary hover:bg-primary-container/40 transition-colors cursor-pointer flex flex-col gap-1.5"
                >
                  <span
                    lang={language === "auto" ? "en" : language}
                    className={cn(
                      "text-[11px] font-semibold text-primary",
                      language === "si" && "font-si",
                      language === "ta" && "font-ta"
                    )}
                  >
                    {item.badge}
                  </span>
                  <span
                    lang={language === "auto" ? "en" : language}
                    className={cn(
                      "text-xs sm:text-[13px] text-on-surface leading-snug",
                      language === "si" && "font-si",
                      language === "ta" && "font-ta"
                    )}
                  >
                    {item.text}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            if (msg.role === "user") {
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="self-end max-w-[88%] bg-primary text-on-primary rounded-2xl rounded-br-sm px-4 py-2.5 text-sm shadow-xs"
                >
                  <p className="leading-relaxed">{msg.userText}</p>
                </motion.div>
              );
            }

            if (msg.docAnalysis) {
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-surface border border-outline-variant rounded-2xl p-4 flex flex-col gap-3 shadow-xs"
                >
                  <AttachmentVerificationCard doc={msg.docAnalysis} />
                  <div className="prose prose-sm max-w-none text-on-surface text-[14px]">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {msg.docAnalysis.assistant_message}
                    </ReactMarkdown>
                  </div>
                  {msg.docAnalysis.newly_struck_items.length > 0 &&
                    renderTodoButton(msg.docAnalysis.checklist_state)}
                </motion.div>
              );
            }

            const res = msg.response;
            if (!res) return null;
            const isSpeaking = speakingMsgId === msg.id;
            const isLoadingSpeech = loadingSpeechMsgId === msg.id;

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col gap-2.5"
              >
                <article className="bg-surface border border-outline-variant rounded-2xl p-4 sm:p-5 flex flex-col gap-3.5 shadow-xs">
                  {/* Card Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-outline-variant">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={cn(
                          "w-6 h-6 rounded-full flex items-center justify-center",
                          res.pii_blocked
                            ? "bg-warning-container text-warning"
                            : res.confidence === "insufficient_evidence"
                            ? "bg-error-container text-error"
                            : "bg-primary text-on-primary"
                        )}
                      >
                        {res.pii_blocked ? (
                          <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <ShieldCheck
                            className="w-3.5 h-3.5 text-accent"
                            aria-hidden="true"
                          />
                        )}
                      </span>
                      <span className="text-xs font-semibold text-primary">
                        GovCompass LK AI
                      </span>
                      <Badge variant="outline" className="uppercase text-[10px]">
                        {res.detected_language}
                      </Badge>
                      {res.confidence === "insufficient_evidence" && (
                        <Badge variant="warning">Insufficient Evidence</Badge>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleSpeak(msg.id, res)}
                      aria-busy={isLoadingSpeech}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors",
                        isSpeaking || isLoadingSpeech
                          ? "bg-primary text-on-primary"
                          : "bg-surface-container text-on-surface hover:bg-primary-container"
                      )}
                    >
                      {isLoadingSpeech ? (
                        <>
                          <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                          <span>Preparing audio…</span>
                        </>
                      ) : isSpeaking ? (
                        <>
                          <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                          <span>Stop Audio</span>
                        </>
                      ) : (
                        <>
                          <Volume2
                            className="w-3.5 h-3.5 text-secondary"
                            aria-hidden="true"
                          />
                          <span>Listen</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* PII Blocked Warning */}
                  {res.pii_blocked && (
                    <div
                      role="alert"
                      className="p-3 rounded-xl bg-warning-container text-on-warning-container border border-warning/35 flex items-start gap-2 text-xs"
                    >
                      <AlertTriangle
                        className="w-4 h-4 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>
                        PII Protection Active: NIC / Phone numbers are masked
                        before AI processing.
                      </span>
                    </div>
                  )}

                  {/* Normalized Queries */}
                  {res.normalized_queries && (
                    <div className="rounded-xl bg-primary-container/60 border border-secondary/20 px-3 py-2 flex flex-col gap-1 text-xs">
                      <span className="font-semibold text-primary flex items-center gap-1">
                        <Sparkles
                          className="w-3.5 h-3.5 text-secondary"
                          aria-hidden="true"
                        />
                        <span>Understood as:</span>
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {res.normalized_queries.canonical_terms.map((term) => (
                          <span
                            key={term}
                            className="px-2 py-0.5 rounded-full bg-surface border border-outline-variant text-[11px] font-mono text-on-surface"
                          >
                            {term}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Markdown Body */}
                  <div
                    lang={res.detected_language}
                    className={cn(
                      "text-[15px] sm:text-[14.5px] leading-relaxed text-on-surface flex flex-col gap-2.5 overflow-x-auto [&_h3]:font-headline [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-primary [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1.5 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_table]:w-full [&_table]:border-collapse [&_table]:text-xs [&_th]:bg-surface-container [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_td]:border-t [&_td]:border-outline-variant [&_td]:px-3 [&_td]:py-2 [&_blockquote]:border-l-4 [&_blockquote]:border-accent [&_blockquote]:pl-3 [&_blockquote]:text-on-surface-variant",
                      res.detected_language === "si" && "font-si",
                      res.detected_language === "ta" && "font-ta"
                    )}
                  >
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {res.answer_markdown}
                    </ReactMarkdown>
                  </div>

                  {/* Clickable Citation Pills */}
                  {res.citations.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-outline-variant">
                      <span className="text-[11px] font-semibold text-on-surface-variant mr-1">
                        Citations:
                      </span>
                      {res.citations.map((cit) => (
                        <button
                          key={cit.id}
                          type="button"
                          onClick={() => onSelectCitation(cit)}
                          className={cn(
                            "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11.5px] font-semibold border transition-colors cursor-pointer",
                            cit.status === "superseded"
                              ? "bg-warning-container text-on-warning-container border-warning/35"
                              : "bg-surface-container-low text-primary border-outline-variant hover:border-secondary hover:bg-primary-container"
                          )}
                        >
                          <FileText className="w-3 h-3" aria-hidden="true" />
                          <span className="truncate max-w-[200px]">
                            {cit.title.split("—")[0].trim()}
                          </span>
                          {cit.page_number && (
                            <span className="font-mono opacity-75">
                              p.{cit.page_number}
                            </span>
                          )}
                          <span
                            className={cn(
                              "inline-flex items-center gap-0.5 text-[10px]",
                              cit.status === "superseded"
                                ? "text-warning"
                                : "text-success"
                            )}
                          >
                            {cit.status === "active" && (
                              <CheckCircle2
                                className="w-3 h-3"
                                aria-hidden="true"
                              />
                            )}
                            {cit.status === "superseded"
                              ? "Superseded"
                              : "Active"}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </article>

                {renderTodoButton(res.checklist_state)}

                {/* Quick Replies */}
                {res.quick_replies.length > 0 && (
                  <div className="flex flex-wrap gap-2 px-0.5">
                    {res.quick_replies.map((reply) => (
                      <button
                        key={reply}
                        type="button"
                        onClick={() => onSendMessage(reply)}
                        className="min-h-[38px] px-3.5 py-2 rounded-full bg-surface border border-outline-variant hover:border-secondary hover:bg-primary-container text-xs font-medium text-on-surface transition-colors cursor-pointer text-left"
                      >
                        {reply}
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            );
          })
        )}

        {/* ChatGPT-Style Minimal Morphing Thinking Indicator */}
        {isGenerating && <ChatGptThinkingIndicator language={language} />}

        <div ref={endRef} />
        </div>
      </div>

      {/* Bottom ChatGPT-Style Floating Composer */}
      <div className="shrink-0 bg-gradient-to-t from-background via-background to-background/80 px-2.5 sm:px-5 pt-1.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex flex-col gap-1.5">
        <form
          onSubmit={handleSubmit}
          className="max-w-3xl w-full mx-auto bg-surface border border-outline-variant/90 rounded-[28px] px-3.5 py-2.5 shadow-[0_6px_24px_-8px_rgba(23,37,84,0.12)] focus-within:border-secondary/55 focus-within:shadow-[0_10px_28px_-8px_rgba(23,37,84,0.16)] transition-all"
        >
          {!isRecordingVoice && (
            <textarea
              ref={textareaRef}
              rows={1}
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                if (!e.target.value.trim()) {
                  setIsVoiceTranscriptPending(false);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              style={{ height: `${textareaHeight}px` }}
              lang={language === "auto" ? "en" : language}
              placeholder={welcomeCopy.placeholder}
              aria-label={welcomeCopy.placeholder}
              className={cn(
                "w-full resize-none border-0 bg-transparent px-2 pt-1 pb-1.5 text-[16px] sm:text-[15px] leading-relaxed text-on-surface placeholder:text-on-surface-variant/80 focus:outline-none transition-[height] duration-150 ease-out overflow-y-auto",
                language === "si" && "font-si",
                language === "ta" && "font-ta"
              )}
            />
          )}

          <div className="flex items-center justify-between gap-2 pt-0.5">
            {!isRecordingVoice && (
              <AttachmentDrop
                disabled={isGenerating}
                lastAnalyzedDoc={lastAnalyzedDoc}
                onUploadFile={onUploadFile}
              />
            )}

            <div
              className={cn(
                "flex items-center gap-1.5",
                isRecordingVoice ? "w-full" : "ml-auto"
              )}
            >
              <VoiceRecorder
                language={language}
                disabled={isGenerating}
                onTranscribe={onTranscribeVoice}
                onTranscriptReady={handleVoiceTranscriptReady}
                onRecordingStateChange={setIsRecordingVoice}
              />

              {!isRecordingVoice && (
                <button
                  type="submit"
                  disabled={!inputValue.trim() || isGenerating}
                  aria-label="Send message"
                  title="Send message"
                  className={cn(
                    "w-9 h-9 rounded-full inline-flex items-center justify-center transition-all cursor-pointer shrink-0",
                    inputValue.trim() && !isGenerating
                      ? "bg-primary text-on-primary hover:bg-secondary shadow-xs"
                      : "bg-surface-container-high text-on-surface-variant/60 cursor-not-allowed"
                  )}
                >
                  <ArrowUp className="w-[18px] h-[18px]" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </form>

        <p className="text-[11px] text-on-surface-variant text-center leading-snug">
          Grounded in verified Sri Lankan official portals. Verify time-sensitive
          fees with your Divisional Secretariat.
        </p>
      </div>
    </div>
  );
}
