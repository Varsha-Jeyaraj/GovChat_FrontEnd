"use client";

import { ArrowUpRight, AlertTriangle, CheckCircle2, FileWarning } from "lucide-react";
import { Language, OfficialSource } from "@/types/lankasavi";
import { UI_STRINGS } from "@/data/lankasavi-translations";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface SourceCitationCardProps {
  source: OfficialSource;
  language: Language;
  highContrastBorders?: boolean;
  isActiveInViewer?: boolean;
  onViewSource: (source: OfficialSource) => void;
}

const LANG_SHORT: Record<Language, string> = {
  en: "EN",
  si: "සිං",
  ta: "தமி",
};

export function SourceCitationCard({
  source,
  language,
  highContrastBorders = false,
  isActiveInViewer = false,
  onViewSource,
}: SourceCitationCardProps) {
  const t = UI_STRINGS[language];

  const statusBadge = () => {
    if (source.status === "outdated") {
      return (
        <Badge variant="warning">
          <AlertTriangle className="w-3 h-3" aria-hidden="true" />
          <span>{t.statusOutdated}</span>
        </Badge>
      );
    }
    if (source.status === "unavailable") {
      return (
        <Badge variant="error">
          <FileWarning className="w-3 h-3" aria-hidden="true" />
          <span>{t.statusUnavailable}</span>
        </Badge>
      );
    }
    return (
      <Badge variant="success">
        <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
        <span>
          {source.sourceType === "Gazette" ? "Gazette" : t.statusVerified}
        </span>
      </Badge>
    );
  };

  return (
    <article
      className={cn(
        "bg-surface rounded-xl p-3.5 flex flex-col justify-between gap-3 transition-all",
        isActiveInViewer
          ? "border-2 border-secondary ring-2 ring-secondary/15"
          : highContrastBorders
          ? "border-2 border-outline"
          : "border border-outline-variant hover:border-outline"
      )}
    >
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          {statusBadge()}
          <span className="font-mono text-[11px] text-on-surface-variant">
            {source.availableLanguages.map((l) => LANG_SHORT[l]).join(" • ")}
          </span>
        </div>

        <h4
          lang={language}
          className={cn(
            "text-[13.5px] font-semibold text-on-surface leading-snug",
            language === "si" && "font-si",
            language === "ta" && "font-ta"
          )}
        >
          {source.title[language]}
        </h4>

        <p className="text-xs text-on-surface-variant">
          {source.institution[language]} • {source.sourceType}
        </p>

        <p className="font-mono text-[11px] text-on-surface-variant tabular-nums">
          {t.publishedLabel}: {source.publishedDate} • {t.verifiedLabel}:{" "}
          {source.lastVerifiedDate}
        </p>

        {source.statusNote?.[language] && (
          <p className="text-xs text-warning bg-warning-container/60 rounded-lg px-2.5 py-1.5 mt-0.5">
            {source.statusNote[language]}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-outline-variant">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="font-mono text-[11px] text-on-surface-variant truncate">
            {source.domain}
          </span>
          <span className="text-[11px] text-on-surface-variant">
            ({LANG_SHORT[source.originalLanguage]})
          </span>
        </div>

        <button
          type="button"
          onClick={() => onViewSource(source)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:text-primary shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded px-1 py-0.5"
        >
          <span>{t.viewSource}</span>
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
