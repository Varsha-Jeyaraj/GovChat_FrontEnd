"use client";

import { ClipboardList, Menu, PanelLeftOpen, SquarePen } from "lucide-react";
import { ChecklistState } from "@/types/api";
import { cn } from "@/lib/utils";
import { BrandLogo } from "./BrandLogo";
import { checklistStrings } from "@/lib/checklistStrings";

interface HeaderBarProps {
  embedded?: boolean;
  sidebarOpenDesktop?: boolean;
  checklist?: ChecklistState;
  checklistOpen?: boolean;
  onToggleChecklistOpen?: () => void;
  onNewChat: () => void;
  onOpenMobileDrawer?: () => void;
  onExpandDesktopSidebar?: () => void;
}

export function HeaderBar({
  embedded = false,
  sidebarOpenDesktop = false,
  checklist,
  checklistOpen = false,
  onToggleChecklistOpen,
  onNewChat,
  onOpenMobileDrawer,
  onExpandDesktopSidebar,
}: HeaderBarProps) {
  const hideOnDesktop = !embedded && sidebarOpenDesktop && !checklist;

  return (
    <header
      className={cn(
        "shrink-0 z-20 bg-background/85 backdrop-blur-sm",
        hideOnDesktop && "md:hidden"
      )}
    >
      {/* Borderless ChatGPT-Style Minimal Top Strip */}
      <div className="h-12 px-3 sm:px-5 flex items-center justify-between gap-2">
        {/* Left: Mobile Menu / Collapsed Desktop Sidebar Toggle */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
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
              title="Open sidebar (⌘B)"
              className="hidden md:inline-flex w-9 h-9 rounded-full items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-on-surface cursor-pointer shrink-0"
            >
              <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={onNewChat}
            className={cn(
              "items-center gap-2 shrink-0 cursor-pointer",
              !embedded && sidebarOpenDesktop ? "flex md:hidden" : "flex"
            )}
          >
            <BrandLogo
              size="xs"
              className={!embedded ? "md:hidden" : undefined}
            />
            <span className="font-headline text-sm sm:text-[15px] font-bold text-primary leading-none">
              GovCompass LK
            </span>
          </button>
        </div>

        {/* Right: To-Do Toggle (when active) + Mobile/Embed New Chat */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {checklist && onToggleChecklistOpen && (
            <button
              type="button"
              onClick={onToggleChecklistOpen}
              aria-pressed={checklistOpen}
              className={cn(
                "hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer shrink-0",
                checklistOpen
                  ? "bg-primary text-on-primary border-primary"
                  : "bg-surface text-primary border-outline-variant hover:border-secondary"
              )}
            >
              <ClipboardList className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{checklistStrings(checklist).todo}</span>
              <span
                className={cn(
                  "font-mono px-1.5 rounded-full text-[10.5px]",
                  checklistOpen
                    ? "bg-white/20 text-on-primary"
                    : "bg-primary-container text-primary"
                )}
              >
                {checklist.completed_count}/{checklist.total_count}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onNewChat}
            aria-label="New chat"
            title="New chat"
            className={cn(
              "w-9 h-9 rounded-full items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer shrink-0",
              embedded ? "inline-flex" : "inline-flex md:hidden"
            )}
          >
            <SquarePen className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Mobile To-Do Bar: Only visible on mobile when an active checklist exists */}
      {checklist && onToggleChecklistOpen && (
        <div className="flex sm:hidden items-center justify-between gap-2 px-3 py-1.5 border-y border-outline-variant/60 bg-surface-container-low">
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
