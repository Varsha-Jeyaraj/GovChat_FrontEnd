"use client";

import Link from "next/link";
import {
  CalendarClock,
  FlaskConical,
  Landmark,
  Lock,
  Menu,
  MessageSquare,
  PanelLeftOpen,
  SquarePen,
} from "lucide-react";
import { LanguageCode } from "@/types/api";
import { cn } from "@/lib/utils";

interface HeaderBarProps {
  language: LanguageCode;
  activeTab: "chat" | "eval";
  embedded?: boolean;
  sidebarOpenDesktop?: boolean;
  asOfDate?: string;
  onChangeLanguage: (lang: LanguageCode) => void;
  onChangeTab: (tab: "chat" | "eval") => void;
  onNewChat: () => void;
  onChangeAsOfDate: (date: string | undefined) => void;
  onOpenMobileDrawer?: () => void;
  onExpandDesktopSidebar?: () => void;
  onOpenAdmin?: () => void;
}

const LANG_OPTIONS: { code: LanguageCode; label: string; cls?: string }[] = [
  { code: "en", label: "EN" },
  { code: "si", label: "සිං", cls: "font-si" },
  { code: "ta", label: "தமி", cls: "font-ta" },
  { code: "auto", label: "Auto" },
];

export function HeaderBar({
  language,
  activeTab,
  embedded = false,
  sidebarOpenDesktop = false,
  asOfDate,
  onChangeLanguage,
  onChangeTab,
  onNewChat,
  onChangeAsOfDate,
  onOpenMobileDrawer,
  onExpandDesktopSidebar,
  onOpenAdmin,
}: HeaderBarProps) {
  const renderLanguagePills = (compact = false) => (
    <div
      role="group"
      aria-label="Select language"
      className="inline-flex items-center p-0.5 rounded-full bg-surface-container border border-outline-variant shrink-0"
    >
      {LANG_OPTIONS.map((opt) => {
        const active = language === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            aria-pressed={active}
            onClick={() => onChangeLanguage(opt.code)}
            className={cn(
              "rounded-full font-semibold transition-colors cursor-pointer",
              compact ? "px-2 py-1 text-[11px]" : "px-2.5 py-1 text-[11.5px]",
              opt.cls,
              active
                ? "bg-primary text-on-primary shadow-xs"
                : "text-on-surface-variant hover:text-on-surface"
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );

  const renderAsOfSelect = (compact = false) => (
    <label
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-surface-container border border-outline-variant text-on-surface-variant cursor-pointer shrink-0",
        compact ? "px-2 py-1 text-[11px]" : "px-2.5 py-1 text-[11px]"
      )}
    >
      <CalendarClock
        className="w-3.5 h-3.5 text-primary shrink-0"
        aria-hidden="true"
      />
      <select
        aria-label="Rule effective date mode"
        value={asOfDate || "current"}
        onChange={(e) =>
          onChangeAsOfDate(
            e.target.value === "current" ? undefined : e.target.value
          )
        }
        className="bg-transparent text-on-surface font-medium focus:outline-none cursor-pointer"
      >
        <option value="current">
          {compact ? "2026 Rules" : "Rules: Current (2026)"}
        </option>
        <option value="2019-06-01">
          {compact ? "2019 Rules" : "As-of: 2019-06-01 (Historical)"}
        </option>
      </select>
    </label>
  );

  return (
    <header className="shrink-0 z-20 bg-surface border-b border-outline-variant">
      {/* Primary Single-Row Bar */}
      <div className="h-14 px-3 sm:px-5 flex items-center justify-between gap-2">
        {/* Left: Menu + Brand + Desktop Pills */}
        <div className="flex items-center gap-2 min-w-0">
          {!embedded && onOpenMobileDrawer && (
            <button
              type="button"
              onClick={onOpenMobileDrawer}
              aria-label="Open navigation menu"
              className="md:hidden w-9 h-9 rounded-full flex items-center justify-center text-on-surface hover:bg-surface-container cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          )}

          {!embedded && !sidebarOpenDesktop && onExpandDesktopSidebar && (
            <button
              type="button"
              onClick={onExpandDesktopSidebar}
              aria-label="Open sidebar"
              className="hidden md:inline-flex w-9 h-9 rounded-full items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-on-surface cursor-pointer shrink-0"
            >
              <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={onNewChat}
            className={cn(
              "flex items-center gap-2 shrink-0 cursor-pointer",
              !embedded && sidebarOpenDesktop ? "md:hidden" : "flex"
            )}
          >
            <span className="w-8 h-8 rounded-lg bg-primary text-on-primary flex items-center justify-center border border-accent/60 shrink-0">
              <Landmark className="w-4 h-4 text-accent" aria-hidden="true" />
            </span>
            <div className="flex flex-col text-left">
              <span className="font-headline text-[15px] font-bold text-primary leading-none">
                LankaSavi
              </span>
              <span className="text-[10px] font-medium text-on-surface-variant hidden sm:inline">
                Civic AI Plugin
              </span>
            </div>
          </button>

          {/* Mon-Fri Sync Pill (xl+) */}
          <span
            title="Automated weekday-only sync at 02:00 Asia/Colombo (Weekends skipped)"
            className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container text-[11px] font-semibold shrink-0"
          >
            <span
              className="w-1.5 h-1.5 rounded-full bg-success"
              aria-hidden="true"
            />
            <span>Sync: Mon–Fri</span>
          </span>

          {/* Historical As-Of Date Pill (lg+) */}
          <div className="hidden lg:flex">{renderAsOfSelect(false)}</div>
        </div>

        {/* Right: Desktop Lang + Tabs + New + Admin */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Desktop/Tablet Language Switcher */}
          <div className="hidden sm:flex">{renderLanguagePills(false)}</div>

          {/* Chat vs Eval Lab Switcher */}
          <div className="inline-flex items-center p-0.5 rounded-full bg-surface-container border border-outline-variant shrink-0">
            <button
              type="button"
              onClick={() => onChangeTab("chat")}
              aria-label="Chat view"
              className={cn(
                "inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-full text-[11.5px] font-semibold transition-colors cursor-pointer",
                activeTab === "chat"
                  ? "bg-surface text-primary shadow-xs"
                  : "text-on-surface-variant hover:text-on-surface"
              )}
            >
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Chat</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeTab("eval")}
              aria-label="Eval lab"
              className={cn(
                "inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-full text-[11.5px] font-semibold transition-colors cursor-pointer",
                activeTab === "eval"
                  ? "bg-surface text-primary shadow-xs"
                  : "text-on-surface-variant hover:text-on-surface"
              )}
            >
              <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Eval</span>
            </button>
          </div>

          {/* New Chat */}
          <button
            type="button"
            onClick={onNewChat}
            aria-label="New chat"
            title="New chat"
            className="inline-flex items-center justify-center gap-1 w-9 h-9 sm:w-auto sm:h-auto sm:px-2.5 sm:py-1.5 rounded-full border border-outline-variant bg-surface text-on-surface hover:bg-surface-container text-xs font-semibold transition-colors cursor-pointer shrink-0"
          >
            <SquarePen className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-primary" aria-hidden="true" />
            <span className="hidden md:inline">New</span>
          </button>

          {/* Admin Link / Button */}
          {onOpenAdmin ? (
            <button
              type="button"
              onClick={onOpenAdmin}
              aria-label="Admin portal"
              title="Admin portal"
              className="inline-flex items-center justify-center gap-1 w-9 h-9 sm:w-auto sm:h-auto sm:px-2.5 sm:py-1.5 rounded-full border border-outline-variant bg-surface text-on-surface hover:bg-surface-container text-xs font-semibold transition-colors cursor-pointer shrink-0"
            >
              <Lock className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-accent" aria-hidden="true" />
              <span className="hidden sm:inline">Admin</span>
            </button>
          ) : (
            <Link
              href="/admin"
              target={embedded ? "_blank" : undefined}
              aria-label="Admin portal"
              title="Admin portal"
              className="inline-flex items-center justify-center gap-1 w-9 h-9 sm:w-auto sm:h-auto sm:px-2.5 sm:py-1.5 rounded-full border border-outline-variant bg-surface text-on-surface hover:bg-surface-container text-xs font-semibold transition-colors shrink-0"
            >
              <Lock className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-accent" aria-hidden="true" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Secondary Utility Row (< 640px): Clean Language Switcher + Historical Rule Toggle */}
      <div className="flex sm:hidden items-center justify-between gap-2 px-3 py-1.5 border-t border-outline-variant/60 bg-surface-container-low/70 overflow-x-auto">
        {renderLanguagePills(true)}
        {renderAsOfSelect(true)}
      </div>
    </header>
  );
}
