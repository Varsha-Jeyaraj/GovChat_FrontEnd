"use client";

import { Language } from "@/types/lankasavi";
import { cn } from "@/lib/utils";

interface LanguageSwitcherProps {
  language: Language;
  onChange: (lang: Language) => void;
  variant?: "compact" | "hero";
  className?: string;
}

const COMPACT_OPTIONS: { code: Language; label: string; aria: string }[] = [
  { code: "en", label: "EN", aria: "Switch to English" },
  { code: "si", label: "සිං", aria: "Switch to Sinhala" },
  { code: "ta", label: "தமி", aria: "Switch to Tamil" },
];

const HERO_OPTIONS: { code: Language; label: string; langClass?: string }[] = [
  { code: "en", label: "English" },
  { code: "si", label: "සිංහල", langClass: "font-si" },
  { code: "ta", label: "தமிழ்", langClass: "font-ta" },
];

export function LanguageSwitcher({
  language,
  onChange,
  variant = "compact",
  className,
}: LanguageSwitcherProps) {
  if (variant === "hero") {
    return (
      <div
        role="group"
        aria-label="Select preferred language"
        className={cn("flex flex-wrap items-center justify-center gap-2.5", className)}
      >
        {HERO_OPTIONS.map((opt) => {
          const active = language === opt.code;
          return (
            <button
              key={opt.code}
              type="button"
              aria-pressed={active}
              lang={opt.code}
              onClick={() => onChange(opt.code)}
              className={cn(
                "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold border transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 min-h-[44px]",
                opt.langClass,
                active
                  ? "bg-primary text-on-primary border-primary shadow-sm"
                  : "bg-surface text-on-surface border-outline-variant hover:border-secondary hover:bg-primary-container"
              )}
            >
              {active && (
                <span
                  className="w-2 h-2 rounded-full bg-accent shrink-0"
                  aria-hidden="true"
                />
              )}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label="Select language"
      className={cn(
        "inline-flex items-center p-0.5 rounded-full bg-surface-container border border-outline-variant",
        className
      )}
    >
      {COMPACT_OPTIONS.map((opt) => {
        const active = language === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            aria-label={opt.aria}
            aria-pressed={active}
            lang={opt.code}
            onClick={() => onChange(opt.code)}
            className={cn(
              "px-2.5 sm:px-3 py-1 rounded-full text-xs font-semibold transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary",
              opt.code === "si" && "font-si",
              opt.code === "ta" && "font-ta",
              active
                ? "bg-primary text-on-primary shadow-xs"
                : "text-on-surface hover:text-primary"
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
