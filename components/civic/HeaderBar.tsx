"use client";

import Link from "next/link";
import {
  ClipboardList,
  Landmark,
  Lock,
  Menu,
  PanelLeftOpen,
} from "lucide-react";
import { ChecklistState, LanguageCode } from "@/types/api";
import { cn } from "@/lib/utils";
import { checklistStrings } from "@/lib/checklistStrings";

interface HeaderBarProps {
  language: LanguageCode;
  embedded?: boolean;
  sidebarOpenDesktop?: boolean;
  checklist?: ChecklistState;
  checklistOpen?: boolean;
  onToggleChecklistOpen?: () => void;
  onChangeLanguage: (lang: LanguageCode) => void;
  onNewChat: () => void;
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
  embedded = false,
  sidebarOpenDesktop = false,
  checklist,
  checklistOpen = false,
  onToggleChecklistOpen,
  onChangeLanguage,
  onNewChat,
  onOpenMobileDrawer,
  onExpandDesktopSidebar,
  onOpenAdmin,
}: HeaderBarProps) {
  return (
    <header className="shrink-0 z-20 bg-surface border-b border-outline-variant">
      {/* Single-Row Responsive Header */}
      <div className="h-14 px-2.5 sm:px-5 flex items-center justify-between gap-2">
        {/* Left: Menu + Brand */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          {!embedded && onOpenMobileDrawer && (
            <button
              type="button"
              onClick={onOpenMobileDrawer}
              aria-label="Open navigation menu"
              className="md:hidden w-8 h-8 rounded-full flex items-center justify-center text-on-surface hover:bg-surface-container cursor-pointer shrink-0"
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
              "flex items-center gap-1.5 sm:gap-2 shrink-0 cursor-pointer",
              !embedded && sidebarOpenDesktop ? "md:hidden" : "flex"
            )}
          >
            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-primary text-on-primary flex items-center justify-center border border-accent/60 shrink-0">
              <Landmark className="w-4 h-4 text-accent" aria-hidden="true" />
            </span>
            <div className="flex flex-col text-left">
              <span className="font-headline text-sm sm:text-[15px] font-bold text-primary leading-none">
                LankaCivic
              </span>
              <span className="text-[10px] font-medium text-on-surface-variant hidden sm:inline">
                Public Info AI
              </span>
            </div>
          </button>
        </div>

        {/* Right: Language Switcher + To-Do Toggle (Desktop/Tablet) + Admin */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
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
                    "px-1.5 sm:px-2.5 py-1 rounded-full text-[11px] sm:text-[11.5px] font-semibold transition-colors cursor-pointer",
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

          {checklist && onToggleChecklistOpen && (
            <button
              type="button"
              onClick={onToggleChecklistOpen}
              aria-pressed={checklistOpen}
              className={cn(
                "hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer shrink-0",
                checklistOpen
                  ? "bg-primary text-on-primary border-primary"
                  : "bg-primary-container text-primary border-outline-variant hover:border-secondary"
              )}
            >
              <ClipboardList className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{checklistStrings(checklist).todo}</span>
              <span
                className={cn(
                  "font-mono px-1.5 rounded-full text-[10.5px]",
                  checklistOpen
                    ? "bg-white/20 text-on-primary"
                    : "bg-surface text-primary"
                )}
              >
                {checklist.completed_count}/{checklist.total_count}
              </span>
            </button>
          )}

          {onOpenAdmin ? (
            <button
              type="button"
              onClick={onOpenAdmin}
              aria-label="Admin portal"
              title="Admin portal"
              className="inline-flex items-center justify-center gap-1.5 w-8 h-8 sm:w-auto sm:h-auto sm:px-3 sm:py-1.5 rounded-full border border-outline-variant bg-surface text-on-surface hover:bg-surface-container text-xs font-semibold transition-colors cursor-pointer shrink-0"
            >
              <Lock className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
              <span className="hidden sm:inline">Admin</span>
            </button>
          ) : (
            <Link
              href="/admin"
              target={embedded ? "_blank" : undefined}
              aria-label="Admin portal"
              title="Admin portal"
              className="inline-flex items-center justify-center gap-1.5 w-8 h-8 sm:w-auto sm:h-auto sm:px-3 sm:py-1.5 rounded-full border border-outline-variant bg-surface text-on-surface hover:bg-surface-container text-xs font-semibold transition-colors shrink-0"
            >
              <Lock className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          )}
        </div>
      </div>

      {/* Mobile To-Do Bar: Only visible on mobile when an active checklist exists */}
      {checklist && onToggleChecklistOpen && (
        <div className="flex sm:hidden items-center justify-between gap-2 px-3 py-1.5 border-t border-outline-variant/60 bg-surface-container-low">
          <span className="text-xs font-medium text-on-surface truncate">
            {checklist.workflow_title}
          </span>
          <button
            type="button"
            onClick={onToggleChecklistOpen}
            aria-pressed={checklistOpen}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary text-on-primary text-[11px] font-semibold shrink-0 cursor-pointer"
          >
            <ClipboardList className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {checklistOpen
                ? checklistStrings(checklist).hideTodo
                : checklistStrings(checklist).openTodo}{" "}
              (
              {checklist.completed_count}/{checklist.total_count})
            </span>
          </button>
        </div>
      )}
    </header>
  );
}
