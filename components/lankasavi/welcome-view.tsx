"use client";

import { motion } from "framer-motion";
import {
  BarChart3,
  Car,
  FileText,
  Flame,
  GraduationCap,
  Hospital,
  IdCard,
  Landmark,
  Megaphone,
  Scale,
  ShieldCheck,
  Sprout,
} from "lucide-react";
import {
  Language,
  OfficialSource,
  PublicNotice,
  SuggestedQuestionCard,
} from "@/types/lankasavi";
import { UI_STRINGS } from "@/data/lankasavi-translations";
import {
  OFFICIAL_SOURCES,
  PUBLIC_NOTICES,
  SUGGESTED_QUESTIONS,
  TRENDING_QUESTIONS,
} from "@/data/lankasavi-data";
import { LanguageSwitcher } from "./language-switcher";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface WelcomeViewProps {
  language: Language;
  highContrastBorders: boolean;
  onChangeLanguage: (lang: Language) => void;
  onAskQuestion: (question: string) => void;
  onOpenSource: (source: OfficialSource) => void;
}

const CARD_ICON_MAP: Record<
  SuggestedQuestionCard["iconName"],
  React.ElementType
> = {
  "id-card": IdCard,
  "graduation-cap": GraduationCap,
  hospital: Hospital,
  scale: Scale,
  sprout: Sprout,
  car: Car,
  "bar-chart-3": BarChart3,
  landmark: Landmark,
};

export function WelcomeView({
  language,
  highContrastBorders,
  onChangeLanguage,
  onAskQuestion,
  onOpenSource,
}: WelcomeViewProps) {
  const t = UI_STRINGS[language];

  const handleNoticePreview = (notice: PublicNotice) => {
    const source = OFFICIAL_SOURCES[notice.sourceId];
    if (source) {
      onOpenSource(source);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="flex flex-col gap-7 pb-4"
    >
      {/* Hero Section */}
      <section className="flex flex-col items-center text-center gap-3.5 pt-2 sm:pt-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-container text-on-accent-container border border-accent/50">
          <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="text-xs font-semibold tracking-tight">
            {t.verifiedSourcesBadge}
          </span>
        </div>

        <h1
          lang={language}
          className={cn(
            "font-display text-3xl sm:text-[40px] sm:leading-[1.18] font-bold tracking-tight text-primary text-balance max-w-2xl",
            language === "si" && "font-si leading-[1.35]",
            language === "ta" && "font-ta leading-[1.35]"
          )}
        >
          {t.heroTitle}
        </h1>

        <p
          lang={language}
          className={cn(
            "text-[15.5px] sm:text-base leading-relaxed text-on-surface-variant text-pretty max-w-2xl",
            language === "si" && "font-si",
            language === "ta" && "font-ta"
          )}
        >
          {t.heroSubtitle}
        </p>

        {/* Three Prominent Language Options */}
        <LanguageSwitcher
          language={language}
          onChange={onChangeLanguage}
          variant="hero"
          className="pt-1"
        />
      </section>

      {/* 8 Suggested Question Cards */}
      <section aria-labelledby="suggested-heading" className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2
            id="suggested-heading"
            className="text-[15px] font-semibold text-on-surface"
          >
            {t.popularQuestionsTitle}
          </h2>
          <span className="text-xs text-on-surface-variant hidden sm:inline">
            {t.clickToStart}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 items-stretch">
          {SUGGESTED_QUESTIONS.map((card) => {
            const Icon = CARD_ICON_MAP[card.iconName];
            const isHeritage = card.topic === "heritage";
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onAskQuestion(card.question[language])}
                className={cn(
                  "h-full text-left bg-surface rounded-xl p-4 flex flex-col gap-2.5 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary hover:border-secondary hover:bg-primary-container/45 hover:shadow-xs group",
                  highContrastBorders
                    ? "border-2 border-outline"
                    : "border border-outline-variant"
                )}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors",
                      isHeritage
                        ? "bg-accent-container text-on-accent-container"
                        : "bg-primary-container text-primary group-hover:bg-primary group-hover:text-on-primary"
                    )}
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span className="text-[13px] font-semibold text-primary">
                    {card.categoryLabel[language]}
                  </span>
                </div>
                <p
                  lang={language}
                  className={cn(
                    "text-[13.5px] leading-snug text-on-surface",
                    language === "si" && "font-si",
                    language === "ta" && "font-ta"
                  )}
                >
                  {card.question[language]}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Trending Questions Strip */}
      <section aria-labelledby="trending-heading" className="flex flex-col gap-2.5">
        <div className="flex items-center gap-1.5">
          <Flame className="w-4 h-4 text-accent" aria-hidden="true" />
          <h2
            id="trending-heading"
            className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant"
          >
            {t.trendingQuestionsTitle}
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {TRENDING_QUESTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onAskQuestion(item.question[language])}
              className="px-3.5 py-2 rounded-full bg-surface border border-outline-variant hover:border-secondary hover:bg-primary-container text-on-surface text-[13px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
            >
              {item.question[language]}
            </button>
          ))}
        </div>
      </section>

      {/* Important Public Notices Strip */}
      <section
        aria-labelledby="notices-heading"
        className={cn(
          "bg-surface rounded-xl p-4 flex flex-col gap-3",
          highContrastBorders
            ? "border-2 border-outline"
            : "border border-outline-variant"
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-accent" aria-hidden="true" />
            <h2
              id="notices-heading"
              className="text-[15px] font-semibold text-on-surface"
            >
              {t.importantNoticesTitle}
            </h2>
          </div>
          <span className="font-mono text-xs text-on-surface-variant tabular-nums">
            {t.updatedLabel}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {PUBLIC_NOTICES.map((notice) => (
            <div
              key={notice.id}
              className="p-3 rounded-lg bg-surface-container-low border border-outline-variant flex flex-col justify-between gap-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-[13.5px] font-semibold text-on-surface leading-snug">
                    {notice.title[language]}
                  </span>
                  <span className="text-xs text-on-surface-variant">
                    {notice.institution[language]} • {notice.date}
                  </span>
                </div>
                <Badge
                  variant={notice.type === "Gazette" ? "default" : "accent"}
                  className="shrink-0"
                >
                  {notice.type}
                </Badge>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-outline-variant/70">
                <button
                  type="button"
                  onClick={() => onAskQuestion(notice.askQuestion[language])}
                  className="text-xs font-semibold text-primary hover:text-secondary cursor-pointer"
                >
                  {t.lankasaviAnswer} →
                </button>
                <button
                  type="button"
                  onClick={() => handleNoticePreview(notice)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:text-primary cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.viewSource}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Subtle Trust Indicator */}
      <section className="rounded-xl bg-surface-container/80 border border-outline-variant px-4 py-3 flex items-start gap-3">
        <ShieldCheck
          className="w-5 h-5 text-primary shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-semibold text-primary">
            {t.trustBannerTitle}
          </span>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            {t.trustBannerBody}
          </p>
        </div>
      </section>
    </motion.div>
  );
}
