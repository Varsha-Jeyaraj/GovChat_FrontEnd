"use client";

import { motion } from "framer-motion";
import {
  Building2,
  Compass,
  ExternalLink,
  GraduationCap,
  HeartPulse,
  MessageCircleQuestion,
  Scale,
  Sprout,
  TrainFront,
  TrendingUp,
} from "lucide-react";
import { Language, TopicInfo } from "@/types/lankasavi";
import { UI_STRINGS } from "@/data/lankasavi-translations";
import { cn } from "@/lib/utils";

interface TopicEmptyViewProps {
  topic: TopicInfo;
  language: Language;
  onAskQuestion: (question: string) => void;
}

const TOPIC_ICON_MAP: Record<TopicInfo["iconName"], React.ElementType> = {
  "building-2": Building2,
  scale: Scale,
  "heart-pulse": HeartPulse,
  "graduation-cap": GraduationCap,
  "trending-up": TrendingUp,
  sprout: Sprout,
  "train-front": TrainFront,
  compass: Compass,
};

export function TopicEmptyView({
  topic,
  language,
  onAskQuestion,
}: TopicEmptyViewProps) {
  const t = UI_STRINGS[language];
  const Icon = TOPIC_ICON_MAP[topic.iconName];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="flex flex-col items-center text-center gap-6 py-8 max-w-2xl mx-auto w-full"
    >
      <div className="w-14 h-14 rounded-2xl bg-primary-container border border-outline-variant flex items-center justify-center text-primary">
        <Icon className="w-7 h-7" aria-hidden="true" />
      </div>

      <div className="flex flex-col gap-2">
        <h1
          lang={language}
          className={cn(
            "font-display text-2xl sm:text-3xl font-bold text-primary",
            language === "si" && "font-si",
            language === "ta" && "font-ta"
          )}
        >
          {t.topicEmptyTitle(topic.label[language])}
        </h1>
        <p className="text-[15px] text-on-surface-variant leading-relaxed max-w-lg mx-auto">
          {topic.description[language]}
        </p>
        <p className="text-xs text-on-surface-variant">{t.topicEmptySubtitle}</p>
      </div>

      <div className="w-full flex flex-col gap-2.5 text-left">
        {topic.starterQuestions[language].map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => onAskQuestion(q)}
            className="w-full p-4 rounded-xl bg-surface border border-outline-variant hover:border-secondary hover:bg-primary-container/45 flex items-center justify-between gap-3 transition-colors cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
          >
            <div className="flex items-center gap-3 min-w-0">
              <MessageCircleQuestion
                className="w-4 h-4 text-secondary shrink-0"
                aria-hidden="true"
              />
              <span className="text-sm font-medium text-on-surface">{q}</span>
            </div>
            <span className="text-xs font-semibold text-secondary shrink-0">
              Ask →
            </span>
          </button>
        ))}
      </div>

      <div className="flex flex-col items-center gap-2 pt-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
          {t.officialPortalsLabel}
        </span>
        <div className="flex flex-wrap justify-center gap-2">
          {topic.officialPortals.map((domain) => (
            <span
              key={domain}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container border border-outline-variant font-mono text-xs text-on-surface-variant"
            >
              <span>{domain}</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
