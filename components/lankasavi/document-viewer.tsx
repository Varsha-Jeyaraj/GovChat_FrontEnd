"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  X,
} from "lucide-react";
import { Language, OfficialSource } from "@/types/lankasavi";
import { UI_STRINGS } from "@/data/lankasavi-translations";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface DocumentViewerProps {
  source: OfficialSource;
  uiLanguage: Language;
  onClose: () => void;
}

const LANG_NAME: Record<Language, string> = {
  en: "English",
  si: "සිංහල",
  ta: "தமிழ்",
};

export function DocumentViewer({
  source,
  uiLanguage,
  onClose,
}: DocumentViewerProps) {
  const t = UI_STRINGS[uiLanguage];
  const [docLang, setDocLang] = useState<Language>(uiLanguage);
  const [pageIndex, setPageIndex] = useState(0);
  const [downloaded, setDownloaded] = useState(false);

  const pages =
    source.previewContent[docLang] || source.previewContent.en || [];
  const safePageIndex = Math.min(pageIndex, Math.max(pages.length - 1, 0));
  const currentPage = pages[safePageIndex];

  const handleDownload = () => {
    const content = [
      `LankaCivic Official Source Summary`,
      `=================================`,
      `Title: ${source.title[docLang]}`,
      `Institution: ${source.institution[docLang]}`,
      `Code: ${source.documentCode || "N/A"}`,
      `Published: ${source.publishedDate}`,
      `Last Verified: ${source.lastVerifiedDate}`,
      `Original Language: ${LANG_NAME[source.originalLanguage]}`,
      `Official Domain: ${source.domain} (${source.url})`,
      ``,
      ...pages.flatMap((p) => [
        `--- Page ${p.pageNumber}: ${p.heading} ---`,
        ...p.paragraphs,
        ``,
      ]),
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${source.id}-${docLang}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2400);
  };

  return (
    <motion.aside
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 16 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      aria-label={t.docViewerTitle}
      className="h-full bg-surface flex flex-col justify-between border-l border-outline-variant"
    >
      {/* Document Viewer Header */}
      <div className="p-4 border-b border-outline-variant bg-surface-container-low flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-primary-container text-primary flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2
                lang={uiLanguage}
                className={cn(
                  "font-headline text-[15px] font-semibold text-on-surface leading-snug",
                  uiLanguage === "si" && "font-si",
                  uiLanguage === "ta" && "font-ta"
                )}
              >
                {source.title[uiLanguage]}
              </h2>
              <p className="text-xs text-on-surface-variant mt-0.5">
                {source.institution[uiLanguage]}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeViewer}
            className="p-2 rounded-full text-on-surface-variant hover:bg-surface-container hover:text-on-surface shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Metadata Badges & Translation Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="outline" className="font-mono text-[11px]">
              {t.publishedLabel}: {source.publishedDate}
            </Badge>
            <Badge
              variant={source.status === "outdated" ? "warning" : "success"}
            >
              {t.originalLabel}: {LANG_NAME[source.originalLanguage]}
            </Badge>
          </div>

          {/* Translation Language Toggle */}
          <div
            role="group"
            aria-label="Document translation language"
            className="inline-flex items-center gap-0.5 bg-surface border border-outline-variant rounded-full p-0.5"
          >
            {(["en", "si", "ta"] as Language[]).map((l) => {
              const active = docLang === l;
              const isOriginal = l === source.originalLanguage;
              return (
                <button
                  key={l}
                  type="button"
                  onClick={() => {
                    setDocLang(l);
                    setPageIndex(0);
                  }}
                  className={cn(
                    "px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer",
                    l === "si" && "font-si",
                    l === "ta" && "font-ta",
                    active
                      ? "bg-primary text-on-primary"
                      : "text-on-surface-variant hover:text-on-surface"
                  )}
                >
                  {l === "en"
                    ? isOriginal
                      ? "Original (EN)"
                      : "English"
                    : l === "si"
                    ? isOriginal
                      ? "මුල් (සිං)"
                      : "සිංහල"
                    : isOriginal
                    ? "மூலம் (தமி)"
                    : "தமிழ்"}
                </button>
              );
            })}
          </div>
        </div>

        {source.status === "outdated" && source.statusNote && (
          <div className="flex items-start gap-2 p-2.5 rounded-lg bg-warning-container text-on-warning-container border border-warning/30 text-xs">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{source.statusNote[uiLanguage]}</span>
          </div>
        )}
      </div>

      {/* Simulated PDF Document Canvas */}
      <div className="flex-1 p-4 sm:p-6 bg-surface-container overflow-y-auto">
        {currentPage && (
          <div className="bg-surface border border-outline-variant rounded-xl p-5 sm:p-6 shadow-xs max-w-xl mx-auto flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-outline-variant pb-3 gap-2">
              <div className="flex flex-col min-w-0">
                <span className="text-[11px] font-semibold text-primary uppercase tracking-wider truncate">
                  {source.institution[docLang]}
                </span>
                <span className="font-mono text-xs text-on-surface-variant">
                  {source.documentCode || source.sourceType}
                </span>
              </div>

              <span className="px-2.5 py-0.5 rounded-md bg-accent-container text-on-accent-container font-mono text-xs shrink-0">
                {t.pageOf(currentPage.pageNumber, pages.length)}
              </span>
            </div>

            <div
              lang={docLang}
              className={cn(
                "flex flex-col gap-3",
                docLang === "si" && "font-si",
                docLang === "ta" && "font-ta"
              )}
            >
              <h3 className="font-headline text-base font-semibold text-on-surface">
                {currentPage.heading}
              </h3>

              {currentPage.paragraphs.map((p, idx) => (
                <p
                  key={idx}
                  className="text-[14px] leading-relaxed text-on-surface"
                >
                  {p}
                </p>
              ))}
            </div>

            {pages.length > 1 && (
              <div className="flex items-center justify-between pt-3 border-t border-outline-variant">
                <button
                  type="button"
                  disabled={safePageIndex === 0}
                  onClick={() => setPageIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-outline-variant text-xs font-medium text-on-surface disabled:opacity-40 hover:bg-surface-container cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Prev</span>
                </button>
                <span className="font-mono text-xs text-on-surface-variant">
                  {safePageIndex + 1} / {pages.length}
                </span>
                <button
                  type="button"
                  disabled={safePageIndex >= pages.length - 1}
                  onClick={() =>
                    setPageIndex((i) => Math.min(pages.length - 1, i + 1))
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-outline-variant text-xs font-medium text-on-surface disabled:opacity-40 hover:bg-surface-container cursor-pointer disabled:cursor-not-allowed"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Document Viewer Footer */}
      <div className="p-3.5 sm:p-4 border-t border-outline-variant bg-surface flex flex-wrap items-center justify-between gap-2">
        <a
          href={source.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-mono text-xs text-on-surface-variant hover:text-secondary"
        >
          <span>
            {source.domain} • {source.sourceType}{" "}
            {source.fileSize ? `(${source.fileSize})` : ""}
          </span>
          <ExternalLink className="w-3 h-3" aria-hidden="true" />
        </a>

        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary hover:bg-secondary text-xs font-semibold transition-colors cursor-pointer"
        >
          {downloaded ? (
            <>
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>{t.downloading}</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{t.downloadPdf}</span>
            </>
          )}
        </button>
      </div>
    </motion.aside>
  );
}
