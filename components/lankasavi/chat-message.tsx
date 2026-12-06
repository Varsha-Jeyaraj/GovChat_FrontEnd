"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Bookmark,
  Check,
  FileText,
  Flag,
  Info,
  Languages,
  ShieldAlert,
  ShieldCheck,
  Square,
  ThumbsDown,
  ThumbsUp,
  Volume2,
} from "lucide-react";
import { ChatMessage, Language, OfficialSource } from "@/types/lankasavi";
import { UI_STRINGS } from "@/data/lankasavi-translations";
import { SourceCitationCard } from "./source-citation-card";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface ChatMessageItemProps {
  message: ChatMessage;
  language: Language;
  isSaved: boolean;
  highContrastBorders: boolean;
  activeViewerSourceId?: string;
  onToggleSave: () => void;
  onViewSource: (source: OfficialSource) => void;
  onFollowUpClick: (question: string) => void;
  onOpenReport: (messageId: string) => void;
  onSwitchLanguage: (lang: Language) => void;
}

const LANG_LABEL: Record<Language, string> = {
  en: "English",
  si: "සිංහල",
  ta: "தமிழ்",
};

export function ChatMessageItem({
  message,
  language,
  isSaved,
  highContrastBorders,
  activeViewerSourceId,
  onToggleSave,
  onViewSource,
  onFollowUpClick,
  onOpenReport,
  onSwitchLanguage,
}: ChatMessageItemProps) {
  const t = UI_STRINGS[language];
  const [feedback, setFeedback] = useState<"helpful" | "not_helpful" | null>(
    null
  );
  const [showOriginalCompare, setShowOriginalCompare] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (message.role === "user") {
    const displayText =
      message.rawUserText ||
      message.userText?.[language] ||
      message.userText?.en ||
      "";
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16 }}
        className="self-end max-w-[90%] sm:max-w-xl flex flex-col items-end gap-1.5"
      >
        {message.attachmentName && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container border border-outline-variant text-xs font-medium text-primary">
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{message.attachmentName}</span>
          </div>
        )}
        <div className="bg-primary text-on-primary rounded-2xl rounded-br-sm px-4 py-3 shadow-xs">
          <p
            lang={language}
            className={cn(
              "text-[15px] leading-relaxed text-pretty",
              language === "si" && "font-si",
              language === "ta" && "font-ta"
            )}
          >
            {displayText}
          </p>
        </div>
      </motion.div>
    );
  }

  const data =
    message.assistantContent?.[language] || message.assistantContent?.en;
  if (!data) return null;

  const originalLang = data.translatedFrom;
  const originalData = originalLang
    ? message.assistantContent?.[originalLang]
    : undefined;

  const handleToggleTts = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setIsSpeaking((prev) => !prev);
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(data.ttsText);
    utterance.lang =
      language === "si" ? "si-LK" : language === "ta" ? "ta-LK" : "en-US";
    utterance.rate = 0.96;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="flex flex-col gap-3 w-full"
    >
      <article
        className={cn(
          "bg-surface rounded-2xl p-4 sm:p-6 flex flex-col gap-5 shadow-xs",
          highContrastBorders
            ? "border-2 border-outline"
            : "border border-outline-variant"
        )}
      >
        {/* Response Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-outline-variant">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "w-7 h-7 rounded-full flex items-center justify-center shrink-0",
                data.state === "no_reliable_info"
                  ? "bg-error-container text-error"
                  : data.state === "outdated"
                  ? "bg-warning-container text-warning"
                  : "bg-primary text-on-primary"
              )}
            >
              {data.state === "no_reliable_info" ? (
                <ShieldAlert className="w-4 h-4" aria-hidden="true" />
              ) : data.state === "outdated" ? (
                <AlertTriangle className="w-4 h-4" aria-hidden="true" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-accent" aria-hidden="true" />
              )}
            </span>

            <span className="text-sm font-semibold text-primary">
              {t.lankasaviAnswer}
            </span>

            {data.translatedFrom && (
              <Badge variant="accent">
                <Languages className="w-3 h-3" aria-hidden="true" />
                <span>{t.translatedFrom(LANG_LABEL[data.translatedFrom])}</span>
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {originalData && originalLang && (
              <button
                type="button"
                onClick={() => setShowOriginalCompare((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-surface-container hover:bg-primary-container text-xs font-medium text-on-surface transition-colors cursor-pointer"
              >
                <Languages className="w-3.5 h-3.5 text-secondary" aria-hidden="true" />
                <span className="hidden sm:inline">
                  {showOriginalCompare
                    ? t.hideOriginal
                    : t.viewOriginalAlongside}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={handleToggleTts}
              aria-pressed={isSpeaking}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer",
                isSpeaking
                  ? "bg-primary text-on-primary"
                  : "bg-surface-container text-on-surface hover:bg-primary-container"
              )}
            >
              {isSpeaking ? (
                <>
                  <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                  <span>{t.stopListening}</span>
                </>
              ) : (
                <>
                  <Volume2
                    className="w-3.5 h-3.5 text-secondary"
                    aria-hidden="true"
                  />
                  <span>{t.listen}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onToggleSave}
              aria-label={isSaved ? t.saved : t.saveConversation}
              aria-pressed={isSaved}
              title={isSaved ? t.saved : t.saveConversation}
              className={cn(
                "p-2 rounded-full transition-colors cursor-pointer",
                isSaved
                  ? "bg-accent-container text-on-accent-container"
                  : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
              )}
            >
              <Bookmark
                className={cn("w-4 h-4", isSaved && "fill-current")}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Summary */}
        <p
          lang={language}
          className={cn(
            "text-[15px] leading-relaxed text-on-surface",
            language === "si" && "font-si",
            language === "ta" && "font-ta"
          )}
        >
          {data.summary}
        </p>

        {/* Side-by-side / Inline Original Language Comparison */}
        {showOriginalCompare && originalData && originalLang && (
          <div className="rounded-xl bg-surface-container-low border border-outline-variant p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-primary">
                {t.originalLabel}: {LANG_LABEL[originalLang]}
              </span>
              <button
                type="button"
                onClick={() => onSwitchLanguage(originalLang)}
                className="text-xs font-semibold text-secondary hover:text-primary cursor-pointer"
              >
                {t.readInOtherLang} ({LANG_LABEL[originalLang]}) →
              </button>
            </div>
            <p
              lang={originalLang}
              className={cn(
                "text-sm text-on-surface-variant leading-relaxed",
                originalLang === "si" && "font-si",
                originalLang === "ta" && "font-ta"
              )}
            >
              {originalData.summary}
            </p>
          </div>
        )}

        {/* Structured Sections */}
        <div
          lang={language}
          className={cn(
            "flex flex-col gap-5",
            language === "si" && "font-si",
            language === "ta" && "font-ta"
          )}
        >
          {data.sections.map((section, idx) => (
            <section key={idx} className="flex flex-col gap-2.5">
              <h3 className="font-headline text-base font-semibold text-primary">
                {section.heading}
              </h3>

              {section.paragraphs?.map((para, pIdx) => (
                <p
                  key={pIdx}
                  className="text-[14.5px] leading-relaxed text-on-surface"
                >
                  {para}
                </p>
              ))}

              {section.bullets && (
                <ul className="list-disc pl-5 flex flex-col gap-2 text-[14.5px] leading-relaxed text-on-surface">
                  {section.bullets.map((b, bIdx) => (
                    <li key={bIdx}>
                      {b.label && (
                        <strong className="font-semibold text-on-surface">
                          {b.label}:{" "}
                        </strong>
                      )}
                      <span>{b.text}</span>
                    </li>
                  ))}
                </ul>
              )}

              {section.orderedSteps && (
                <ol className="list-decimal pl-5 flex flex-col gap-2 text-[14.5px] leading-relaxed text-on-surface">
                  {section.orderedSteps.map((step, sIdx) => (
                    <li key={sIdx}>
                      {step.title && (
                        <strong className="font-semibold text-on-surface">
                          {step.title}:{" "}
                        </strong>
                      )}
                      <span>{step.text}</span>
                    </li>
                  ))}
                </ol>
              )}

              {section.table && (
                <div className="overflow-x-auto rounded-xl border border-outline-variant mt-1">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-surface-container text-on-surface">
                      <tr>
                        {section.table.headers.map((h, hIdx) => (
                          <th
                            key={hIdx}
                            className="px-3.5 py-2.5 text-xs font-semibold"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant text-[13.5px]">
                      {section.table.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="bg-surface">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={cn(
                                "px-3.5 py-2.5 tabular-nums",
                                cIdx === 0
                                  ? "font-medium text-on-surface"
                                  : "text-on-surface-variant"
                              )}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ))}
        </div>

        {/* Notice / Outdated / Unavailable Alert Banner */}
        {data.notice && (
          <div
            role="alert"
            className={cn(
              "flex items-start gap-2.5 p-3.5 rounded-xl border text-[13.5px]",
              data.notice.type === "unavailable"
                ? "bg-error-container/60 text-on-error-container border-error/30"
                : data.notice.type === "warning" ||
                  data.notice.type === "outdated"
                ? "bg-warning-container text-on-warning-container border-warning/35"
                : "bg-primary-container text-on-primary-container border-secondary/25"
            )}
          >
            {data.notice.type === "info" ? (
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-secondary" aria-hidden="true" />
            ) : (
              <AlertTriangle
                className={cn(
                  "w-4 h-4 shrink-0 mt-0.5",
                  data.notice.type === "unavailable" ? "text-error" : "text-warning"
                )}
                aria-hidden="true"
              />
            )}
            <div className="flex flex-col gap-0.5">
              <strong className="font-semibold text-xs uppercase tracking-wide">
                {data.notice.title}
              </strong>
              <p className="leading-relaxed">{data.notice.message}</p>
            </div>
          </div>
        )}

        {/* Official Sources Section */}
        {data.sources.length > 0 && (
          <section
            aria-label={t.officialSourcesTitle}
            className="flex flex-col gap-3 pt-4 border-t border-outline-variant"
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-on-surface">
                {t.officialSourcesTitle}
              </h4>
              <span className="text-xs font-medium text-on-surface-variant">
                {t.documentsCited(data.sources.length)}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {data.sources.map((src) => (
                <SourceCitationCard
                  key={src.id}
                  source={src}
                  language={language}
                  highContrastBorders={highContrastBorders}
                  isActiveInViewer={activeViewerSourceId === src.id}
                  onViewSource={onViewSource}
                />
              ))}
            </div>
          </section>
        )}

        {/* Quick Language Switch Bar inside Multilingual Answers */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant">
          <span className="text-xs text-on-surface-variant">
            {t.readInOtherLang}:
          </span>
          <div className="flex items-center gap-1.5">
            {(["en", "si", "ta"] as Language[]).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => onSwitchLanguage(l)}
                className={cn(
                  "px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer",
                  l === "si" && "font-si",
                  l === "ta" && "font-ta",
                  language === l
                    ? "bg-primary text-on-primary border-primary"
                    : "bg-surface text-on-surface border-outline-variant hover:bg-primary-container"
                )}
              >
                {LANG_LABEL[l]}
              </button>
            ))}
          </div>
        </div>

        {/* Feedback & Report Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-outline-variant">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setFeedback((prev) => (prev === "helpful" ? null : "helpful"))
              }
              aria-pressed={feedback === "helpful"}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors cursor-pointer",
                feedback === "helpful"
                  ? "bg-success-container text-on-success-container border-success/30"
                  : "border-outline-variant text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
              )}
            >
              {feedback === "helpful" ? (
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{t.helpful}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setFeedback((prev) =>
                  prev === "not_helpful" ? null : "not_helpful"
                )
              }
              aria-pressed={feedback === "not_helpful"}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors cursor-pointer",
                feedback === "not_helpful"
                  ? "bg-warning-container text-on-warning-container border-warning/30"
                  : "border-outline-variant text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
              )}
            >
              <ThumbsDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.notHelpful}</span>
            </button>

            {feedback && (
              <span className="text-xs text-on-surface-variant">
                {t.feedbackThanks}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onOpenReport(message.id)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-on-surface-variant hover:text-error transition-colors cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.reportIncorrect}</span>
          </button>
        </div>
      </article>

      {/* Follow-up Suggestion Chips */}
      {data.followUps.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 px-1">
          <span className="text-xs font-medium text-on-surface-variant">
            {t.followUpLabel}
          </span>
          {data.followUps.map((followUp) => (
            <button
              key={followUp}
              type="button"
              onClick={() => onFollowUpClick(followUp)}
              className="px-3.5 py-1.5 rounded-full bg-surface border border-outline-variant hover:border-secondary hover:bg-primary-container text-on-surface text-xs font-medium transition-colors cursor-pointer text-left"
            >
              {followUp}
            </button>
          ))}
        </div>
      )}
    </motion.div>
  );
}
