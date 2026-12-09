"use client";

import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowUp,
  CheckCircle2,
  FileText,
  HeartHandshake,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Square,
  Volume2,
} from "lucide-react";
import {
  ChatResponse,
  Citation,
  DocumentAnalyzeResponse,
  EmotionType,
  LanguageCode,
  VoiceTurnResponse,
} from "@/types/api";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { VoiceRecorder } from "./VoiceRecorder";
import { AttachmentDrop, AttachmentVerificationCard } from "./AttachmentDrop";

export interface PluginMessageItem {
  id: string;
  role: "user" | "assistant";
  userText?: string;
  docAnalysis?: DocumentAnalyzeResponse;
  response?: ChatResponse;
}

interface ChatPaneProps {
  sessionId: string;
  language: LanguageCode;
  messages: PluginMessageItem[];
  isGenerating: boolean;
  detectedEmotion?: EmotionType;
  lastAnalyzedDoc?: DocumentAnalyzeResponse | null;
  onSendMessage: (text: string) => void;
  onUploadFile: (file: File) => Promise<void>;
  onVoiceTurnComplete: (transcript: string, result: VoiceTurnResponse) => void;
  onSelectCitation: (citation: Citation) => void;
}

const STARTER_PROMPTS = [
  {
    badge: "Home Death • SinGlish",
    text: "thaththa nathi una, grama sevaka lagata yanna onada?",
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
];

export function ChatPane({
  sessionId,
  language,
  messages,
  isGenerating,
  detectedEmotion,
  lastAnalyzedDoc,
  onSendMessage,
  onUploadFile,
  onVoiceTurnComplete,
  onSelectCitation,
}: ChatPaneProps) {
  const [inputValue, setInputValue] = useState("");
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, isGenerating]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const isCalmMode =
    detectedEmotion === "grieving_distressed" ||
    detectedEmotion === "urgent_panicked";

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed || isGenerating) return;
    onSendMessage(trimmed);
    setInputValue("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  };

  const handleSpeak = (msgId: string, res: ChatResponse) => {
    if (speakingMsgId === msgId) {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      setSpeakingMsgId(null);
      return;
    }

    if (res.audio_base64) {
      const audio = new Audio(`data:audio/mp3;base64,${res.audio_base64}`);
      setSpeakingMsgId(msgId);
      audio.onended = () => setSpeakingMsgId(null);
      audio.play().catch(() => setSpeakingMsgId(null));
      return;
    }

    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const plain = res.answer_markdown.replace(/[#*`>_|\-]/g, " ");
    const utterance = new SpeechSynthesisUtterance(plain);
    utterance.lang =
      res.detected_language === "si"
        ? "si-LK"
        : res.detected_language === "ta"
        ? "ta-LK"
        : "en-US";
    // Emotion-paced slower playback when distressed/grieving
    utterance.rate =
      res.detected_emotion === "grieving_distressed" ? 0.85 : 0.98;
    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = () => setSpeakingMsgId(null);
    setSpeakingMsgId(msgId);
    window.speechSynthesis.speak(utterance);
  };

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
      <div className="flex-1 overflow-y-auto px-3 sm:px-5 py-4 flex flex-col gap-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center text-center gap-5 my-auto py-4 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-container text-on-accent-container border border-accent/40 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Verified Sri Lankan Public Information AI</span>
            </div>

            <div className="flex flex-col gap-2">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-primary text-balance">
                Your trusted guide to Sri Lanka.
              </h1>
              <p className="text-sm text-on-surface-variant max-w-xl leading-relaxed">
                Ask in English, සිංහල, தமிழ், or SinGlish/TanGlish. Upload Form
                B33 / GN Reports / NICs or use Voice to receive verified
                instructions and live action checklists.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full text-left">
              {STARTER_PROMPTS.map((item) => (
                <button
                  key={item.text}
                  type="button"
                  onClick={() => onSendMessage(item.text)}
                  className="p-3.5 rounded-xl bg-surface border border-outline-variant hover:border-secondary hover:bg-primary-container/40 transition-colors cursor-pointer flex flex-col gap-1.5"
                >
                  <span className="text-[11px] font-semibold text-primary">
                    {item.badge}
                  </span>
                  <span className="text-xs sm:text-[13px] text-on-surface leading-snug">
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
                </motion.div>
              );
            }

            const res = msg.response;
            if (!res) return null;
            const isSpeaking = speakingMsgId === msg.id;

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
                        LankaSavi Civic AI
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
                      onClick={() => handleSpeak(msg.id, res)}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors",
                        isSpeaking
                          ? "bg-primary text-on-primary"
                          : "bg-surface-container text-on-surface hover:bg-primary-container"
                      )}
                    >
                      {isSpeaking ? (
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

                  {/* Normalized Queries (Sub-Agent 1 Pronunciation Fixes) */}
                  {res.normalized_queries && (
                    <div className="rounded-xl bg-primary-container/60 border border-secondary/20 px-3 py-2 flex flex-col gap-1 text-xs">
                      <span className="font-semibold text-primary flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-secondary" aria-hidden="true" />
                        <span>Sub-Agent 1 Query Normalization:</span>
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
                      "text-[14.5px] leading-relaxed text-on-surface flex flex-col gap-2.5 [&_h3]:font-headline [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-primary [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1.5 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_table]:w-full [&_table]:border-collapse [&_table]:text-xs [&_th]:bg-surface-container [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_td]:border-t [&_td]:border-outline-variant [&_td]:px-3 [&_td]:py-2 [&_blockquote]:border-l-4 [&_blockquote]:border-accent [&_blockquote]:pl-3 [&_blockquote]:text-on-surface-variant",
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
                              <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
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

                {/* Quick Replies */}
                {res.quick_replies.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 px-1">
                    {res.quick_replies.map((reply) => (
                      <button
                        key={reply}
                        type="button"
                        onClick={() => onSendMessage(reply)}
                        className="px-3 py-1.5 rounded-full bg-surface border border-outline-variant hover:border-secondary hover:bg-primary-container text-xs font-medium text-on-surface transition-colors cursor-pointer"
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

        {isGenerating && (
          <div className="bg-surface border border-outline-variant rounded-2xl p-4 flex items-center gap-2.5 text-xs text-on-surface-variant">
            <Loader2
              className="w-4 h-4 animate-spin text-secondary"
              aria-hidden="true"
            />
            <span>
              Running 3-Agent Hybrid RAG (Normalization → Grounding →
              Verification)...
            </span>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Bottom Input Bar */}
      <div className="shrink-0 border-t border-outline-variant bg-background px-3 sm:px-5 py-2.5 flex flex-col gap-1.5">
        <form
          onSubmit={handleSubmit}
          className="bg-surface border border-outline-variant rounded-2xl p-2.5 shadow-xs flex flex-col gap-2 focus-within:border-secondary focus-within:ring-2 focus-within:ring-secondary/15"
        >
          <textarea
            ref={textareaRef}
            rows={1}
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              e.target.style.height = "auto";
              e.target.style.height = `${Math.min(e.target.scrollHeight, 140)}px`;
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            placeholder="Type in EN / සිංහල / தமிழ் / SinGlish..."
            aria-label="Ask anything about Sri Lankan public services"
            className="w-full resize-none border-0 bg-transparent px-1.5 py-1 text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none max-h-36"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <AttachmentDrop
                disabled={isGenerating}
                lastAnalyzedDoc={lastAnalyzedDoc}
                onUploadFile={onUploadFile}
              />
              <VoiceRecorder
                sessionId={sessionId}
                language={language}
                disabled={isGenerating}
                onVoiceTurnComplete={onVoiceTurnComplete}
                onSendEditedTranscript={onSendMessage}
              />
            </div>

            <button
              type="submit"
              disabled={!inputValue.trim() || isGenerating}
              className={cn(
                "inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer",
                inputValue.trim() && !isGenerating
                  ? "bg-primary text-on-primary hover:bg-secondary"
                  : "bg-surface-container-high text-on-surface-variant cursor-not-allowed"
              )}
            >
              <span>Send</span>
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </form>

        <p className="text-[11px] text-on-surface-variant text-center">
          Grounded in verified Sri Lankan official portals. Verify time-sensitive
          fees with your Divisional Secretariat.
        </p>
      </div>
    </div>
  );
}
