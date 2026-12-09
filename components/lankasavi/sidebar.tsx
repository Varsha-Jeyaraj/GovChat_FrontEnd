"use client";

import { useMemo, useState } from "react";
import {
  Bookmark,
  Building2,
  Compass,
  Globe,
  GraduationCap,
  HeartPulse,
  Landmark,
  MessageSquare,
  PanelLeftClose,
  Plus,
  Scale,
  Search,
  Settings,
  Sprout,
  TrainFront,
  TrendingUp,
  X,
} from "lucide-react";
import { Conversation, Language, TopicId, TopicInfo } from "@/types/lankasavi";
import { UI_STRINGS } from "@/data/lankasavi-translations";
import { TOPICS } from "@/data/lankasavi-data";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

interface SidebarProps {
  language: Language;
  conversations: Conversation[];
  activeConversationId: string | null;
  activeTopicId: TopicId | null;
  onNewChat: () => void;
  onSelectConversation: (id: string) => void;
  onSelectTopic: (topicId: TopicId) => void;
  onOpenSettings: () => void;
  onCycleLanguage: () => void;
  onCollapseDesktop?: () => void;
  onCloseMobile?: () => void;
  isMobile?: boolean;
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

export function Sidebar({
  language,
  conversations,
  activeConversationId,
  activeTopicId,
  onNewChat,
  onSelectConversation,
  onSelectTopic,
  onOpenSettings,
  onCycleLanguage,
  onCollapseDesktop,
  onCloseMobile,
  isMobile = false,
}: SidebarProps) {
  const t = UI_STRINGS[language];
  const [searchQuery, setSearchQuery] = useState("");

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((conv) => {
      const titleMatch = Object.values(conv.title).some((val) =>
        val.toLowerCase().includes(q)
      );
      const msgMatch = conv.messages.some(
        (m) =>
          m.rawUserText?.toLowerCase().includes(q) ||
          (m.userText &&
            Object.values(m.userText).some((u) => u.toLowerCase().includes(q)))
      );
      return titleMatch || msgMatch;
    });
  }, [conversations, searchQuery]);

  const savedConvs = filteredConversations.filter((c) => c.saved);
  const todayConvs = filteredConversations.filter(
    (c) => !c.saved && c.dateGroup === "Today"
  );
  const yesterdayConvs = filteredConversations.filter(
    (c) => !c.saved && c.dateGroup === "Yesterday"
  );
  const olderConvs = filteredConversations.filter(
    (c) => !c.saved && c.dateGroup === "Previous 7 Days"
  );

  const renderConversationRow = (conv: Conversation) => {
    const isActive = conv.id === activeConversationId;
    const title = conv.title[language] || conv.title.en;
    return (
      <button
        key={conv.id}
        type="button"
        onClick={() => {
          onSelectConversation(conv.id);
          onCloseMobile?.();
        }}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left text-sm transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary",
          isActive
            ? "bg-primary-container text-on-primary-container font-semibold"
            : "text-on-surface hover:bg-surface-container"
        )}
      >
        {conv.saved ? (
          <Bookmark
            className="w-4 h-4 text-accent shrink-0 fill-accent/20"
            aria-hidden="true"
          />
        ) : (
          <MessageSquare
            className={cn(
              "w-4 h-4 shrink-0",
              isActive ? "text-primary" : "text-on-surface-variant"
            )}
            aria-hidden="true"
          />
        )}
        <span
          lang={language}
          className={cn(
            "truncate flex-1 text-[13.5px]",
            language === "si" && "font-si",
            language === "ta" && "font-ta"
          )}
        >
          {title}
        </span>
      </button>
    );
  };

  return (
    <div className="flex h-full flex-col bg-surface text-on-surface select-none overflow-hidden">
      {/* Pinned Top Section: Brand & New Chat */}
      <div className="shrink-0 flex flex-col gap-3.5 p-4 pb-3 border-b border-outline-variant/70 bg-surface">
        {/* Brand & Collapse/Close */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onNewChat();
              onCloseMobile?.();
            }}
            className="flex items-center gap-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded-lg p-0.5"
          >
            <span className="w-9 h-9 rounded-xl bg-primary text-on-primary flex items-center justify-center border border-accent/60 shadow-xs shrink-0">
              <Landmark className="w-5 h-5 text-accent" aria-hidden="true" />
            </span>
            <div className="flex flex-col">
              <span className="font-headline text-base font-bold text-primary leading-tight">
                {t.appName}
              </span>
              <span className="text-xs font-medium text-on-surface-variant">
                {t.appTagline}
              </span>
            </div>
          </button>

          {isMobile && onCloseMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-on-surface cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            onCollapseDesktop && (
              <button
                type="button"
                onClick={onCollapseDesktop}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer"
              >
                <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
              </button>
            )
          )}
        </div>

        {/* New Chat Button */}
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onCloseMobile?.();
          }}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-primary text-on-primary hover:bg-secondary font-semibold text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 cursor-pointer min-h-[42px]"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{t.newChat}</span>
        </button>
      </div>

      {/* Scrollable Middle Section */}
      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-3.5 p-4 pt-3">
        {/* Search Conversations */}
        <label className="relative flex items-center w-full">
          <span className="sr-only">{t.searchPlaceholder}</span>
          <Search
            className="w-4 h-4 text-on-surface-variant absolute left-3 pointer-events-none"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="pl-9 text-[13px]"
          />
        </label>

        {/* Conversation History & Topics */}
        <nav aria-label="Conversation history" className="flex flex-col gap-4 mt-1">
          {filteredConversations.length === 0 ? (
            <p className="text-xs text-on-surface-variant px-2 py-2">
              {t.noConversationsFound}
            </p>
          ) : (
            <>
              {savedConvs.length > 0 && (
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant px-2">
                    {t.savedConversations}
                  </span>
                  {savedConvs.map(renderConversationRow)}
                </div>
              )}

              {todayConvs.length > 0 && (
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant px-2">
                    {t.today}
                  </span>
                  {todayConvs.map(renderConversationRow)}
                </div>
              )}

              {yesterdayConvs.length > 0 && (
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant px-2">
                    {t.yesterday}
                  </span>
                  {yesterdayConvs.map(renderConversationRow)}
                </div>
              )}

              {olderConvs.length > 0 && (
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant px-2">
                    {t.previous7Days}
                  </span>
                  {olderConvs.map(renderConversationRow)}
                </div>
              )}
            </>
          )}

          {/* Explore Topics */}
          <div className="flex flex-col gap-1 pt-3 border-t border-outline-variant">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant px-2 mb-0.5">
              {t.exploreTopics}
            </span>
            <div className="grid grid-cols-1 gap-0.5">
              {TOPICS.map((topic) => {
                const Icon = TOPIC_ICON_MAP[topic.iconName];
                const isSelected = activeTopicId === topic.id && !activeConversationId;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => {
                      onSelectTopic(topic.id);
                      onCloseMobile?.();
                    }}
                    className={cn(
                      "w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left text-[13.5px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary",
                      isSelected
                        ? "bg-surface-container text-primary font-semibold"
                        : "text-on-surface hover:bg-surface-container"
                    )}
                  >
                    <Icon
                      className="w-4 h-4 text-secondary shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate">{topic.label[language]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </nav>
      </div>

      {/* Sidebar Footer */}
      <div className="p-3.5 border-t border-outline-variant flex flex-col gap-2.5 bg-surface">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onCycleLanguage}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer"
          >
            <Globe className="w-4 h-4" aria-hidden="true" />
            <span>{t.language}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onOpenSettings();
              onCloseMobile?.();
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4" aria-hidden="true" />
            <span>{t.settings}</span>
          </button>
        </div>

        <div className="flex items-center gap-2.5 p-2 rounded-xl bg-surface-container-low border border-outline-variant">
          <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center text-xs font-bold shrink-0">
            NP
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[13px] font-semibold text-on-surface truncate">
              Nimali Perera
            </span>
            <span className="text-[11.5px] text-on-surface-variant truncate">
              {t.userRole}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
