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
  return (
    <header className="shrink-0 z-20 bg-surface border-b border-outline-variant px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2">
      {/* Left: Brand & Sidebar Triggers */}
      <div className="flex items-center gap-2 min-w-0">
        {!embedded && onOpenMobileDrawer && (
          <button
            type="button"
            onClick={onOpenMobileDrawer}
            aria-label="Open navigation menu"
            className="md:hidden w-8 h-8 rounded-full flex items-center justify-center text-on-surface hover:bg-surface-container cursor-pointer shrink-0"
          >
            <Menu className="w-4 h-4" aria-hidden="true" />
          </button>
        )}

        {!embedded && !sidebarOpenDesktop && onExpandDesktopSidebar && (
          <button
            type="button"
            onClick={onExpandDesktopSidebar}
            aria-label="Open sidebar"
            className="hidden md:inline-flex w-8 h-8 rounded-full items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-on-surface cursor-pointer shrink-0"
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
          <span className="w-7 h-7 rounded-lg bg-primary text-on-primary flex items-center justify-center border border-accent/60">
            <Landmark className="w-4 h-4 text-accent" aria-hidden="true" />
          </span>
          <div className="flex flex-col text-left">
            <span className="font-headline text-sm font-bold text-primary leading-none">
              LankaSavi
            </span>
            <span className="text-[10px] font-medium text-on-surface-variant hidden sm:inline">
              Civic AI Plugin
            </span>
          </div>
        </button>

        {/* Mon-Fri Sync Pill */}
        <span
          title="Automated weekday-only sync at 02:00 Asia/Colombo (Weekends skipped)"
          className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container text-[11px] font-semibold shrink-0"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true" />
          <span>Sync: Mon–Fri</span>
        </span>

        {/* Historical As-Of Date Pill */}
        <label className="hidden lg:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container border border-outline-variant text-[11px] text-on-surface-variant cursor-pointer">
          <CalendarClock className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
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
            <option value="current">Rules: Current (2026)</option>
            <option value="2019-06-01">As-of: 2019-06-01 (Historical)</option>
          </select>
        </label>
      </div>

      {/* Right: Language Switcher, Tabs, New Chat & Admin */}
      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
        {/* EN | සිං | தமி | Auto */}
        <div
          role="group"
          aria-label="Select language"
          className="inline-flex items-center p-0.5 rounded-full bg-surface-container border border-outline-variant"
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
                  "px-2 sm:px-2.5 py-1 rounded-full text-[11.5px] font-semibold transition-colors cursor-pointer",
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

        {/* Chat vs Eval Lab Switcher */}
        <div className="inline-flex items-center p-0.5 rounded-full bg-surface-container border border-outline-variant">
          <button
            type="button"
            onClick={() => onChangeTab("chat")}
            className={cn(
              "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11.5px] font-semibold transition-colors cursor-pointer",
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
            className={cn(
              "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11.5px] font-semibold transition-colors cursor-pointer",
              activeTab === "eval"
                ? "bg-surface text-primary shadow-xs"
                : "text-on-surface-variant hover:text-on-surface"
            )}
          >
            <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Eval</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onNewChat}
          aria-label="New chat"
          title="New chat"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-outline-variant bg-surface text-on-surface hover:bg-surface-container text-xs font-semibold transition-colors cursor-pointer"
        >
          <SquarePen className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
          <span className="hidden md:inline">New</span>
        </button>

        {onOpenAdmin ? (
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-outline-variant bg-surface text-on-surface hover:bg-surface-container text-xs font-semibold transition-colors cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
            <span className="hidden sm:inline">Admin</span>
          </button>
        ) : (
          <Link
            href="/admin"
            target={embedded ? "_blank" : undefined}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-outline-variant bg-surface text-on-surface hover:bg-surface-container text-xs font-semibold transition-colors"
          >
            <Lock className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
            <span className="hidden sm:inline">Admin</span>
          </Link>
        )}
      </div>
    </header>
  );
}
