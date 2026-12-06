"use client";

import { useRef, useState } from "react";
import {
  ArrowUp,
  FileText,
  Languages,
  Mic,
  Paperclip,
  X,
} from "lucide-react";
import { Language } from "@/types/lankasavi";
import { UI_STRINGS } from "@/data/lankasavi-translations";
import { cn } from "@/lib/utils";

interface ChatComposerProps {
  language: Language;
  isFollowUp?: boolean;
  isGenerating?: boolean;
  onSend: (text: string, attachmentName?: string) => void;
}

const LANG_DISPLAY: Record<Language, string> = {
  en: "English",
  si: "සිංහල",
  ta: "தமிழ்",
};

const SAMPLE_VOICE_QUERY: Record<Language, string> = {
  en: "What documents do I need to renew my NIC?",
  si: "මහ කන්නයේ ගොවි පොහොර සහනාධාරය ලබා ගැනීමට අයදුම් කරන්නේ කෙසේද?",
  ta: "சாரதி அனுமதிப்பத்திரத்திற்கு எவ்வாறு விண்ணப்பிப்பது?",
};

export function ChatComposer({
  language,
  isFollowUp = false,
  isGenerating = false,
  onSend,
}: ChatComposerProps) {
  const t = UI_STRINGS[language];
  const [value, setValue] = useState("");
  const [attachmentName, setAttachmentName] = useState<string | undefined>();
  const [isVoiceActive, setIsVoiceActive] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const adjustHeight = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = value.trim();
    if ((!trimmed && !attachmentName) || isGenerating) return;
    onSend(
      trimmed || `Summarize attached document: ${attachmentName}`,
      attachmentName
    );
    setValue("");
    setAttachmentName(undefined);
    setIsVoiceActive(false);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachmentName(file.name);
    }
    e.target.value = "";
  };

  const handleToggleVoice = () => {
    if (isVoiceActive) {
      setIsVoiceActive(false);
      return;
    }
    setIsVoiceActive(true);
    setTimeout(() => {
      setValue((prev) => (prev.trim() ? prev : SAMPLE_VOICE_QUERY[language]));
      setIsVoiceActive(false);
      setTimeout(adjustHeight, 10);
    }, 1100);
  };

  const canSend = (value.trim().length > 0 || Boolean(attachmentName)) && !isGenerating;

  return (
    <div className="sticky bottom-0 z-10 bg-gradient-to-t from-background via-background to-background/85 pt-2 pb-2 flex flex-col gap-1.5">
      <form
        onSubmit={handleSubmit}
        className="bg-surface border border-outline-variant rounded-2xl p-3 shadow-sm flex flex-col gap-2 focus-within:border-secondary focus-within:ring-2 focus-within:ring-secondary/15 transition-shadow"
      >
        {attachmentName && (
          <div className="flex items-center gap-2 px-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container text-primary text-xs font-medium border border-outline-variant">
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="truncate max-w-[220px]">{attachmentName}</span>
              <button
                type="button"
                onClick={() => setAttachmentName(undefined)}
                aria-label="Remove attached document"
                className="ml-0.5 rounded-full p-0.5 hover:bg-surface cursor-pointer"
              >
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            </span>
          </div>
        )}

        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            adjustHeight();
          }}
          onKeyDown={handleKeyDown}
          lang={language}
          placeholder={
            isFollowUp ? t.composerFollowUpPlaceholder : t.composerPlaceholder
          }
          aria-label={t.composerPlaceholder}
          className={cn(
            "w-full resize-none border-0 bg-transparent px-1.5 py-1 text-[15px] leading-relaxed text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-0 max-h-40",
            language === "si" && "font-si",
            language === "ta" && "font-ta"
          )}
        />

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx,.txt,.png,.jpg"
              onChange={handleFileChange}
              className="hidden"
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label={t.attachPdf}
              title={t.attachPdf}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-on-surface-variant hover:bg-surface-container hover:text-on-surface text-xs font-medium transition-colors cursor-pointer"
            >
              <Paperclip className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t.attachPdf}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleVoice}
              aria-label={t.voiceInput}
              aria-pressed={isVoiceActive}
              title={t.voiceInput}
              className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer",
                isVoiceActive
                  ? "bg-secondary text-on-secondary animate-pulse"
                  : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
              )}
            >
              <Mic className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">
                {isVoiceActive ? t.voiceListening : t.voiceInput}
              </span>
            </button>

            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container text-on-surface text-xs font-medium">
              <Languages className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              <span
                className={cn(
                  language === "si" && "font-si",
                  language === "ta" && "font-ta"
                )}
              >
                {LANG_DISPLAY[language]}
              </span>
            </span>
          </div>

          <button
            type="submit"
            disabled={!canSend}
            aria-label={t.send}
            className={cn(
              "inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer min-h-[38px]",
              canSend
                ? "bg-primary text-on-primary hover:bg-secondary"
                : "bg-surface-container-high text-on-surface-variant cursor-not-allowed"
            )}
          >
            <span>{t.send}</span>
            <ArrowUp className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </form>

      <p className="text-[11.5px] text-on-surface-variant text-center px-2">
        {t.trustFooterDisclaimer}
      </p>
    </div>
  );
}
