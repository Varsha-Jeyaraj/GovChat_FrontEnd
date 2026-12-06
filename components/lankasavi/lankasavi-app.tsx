"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Landmark,
  Loader2,
  Menu,
  PanelLeftOpen,
  ShieldCheck,
  SquarePen,
} from "lucide-react";
import {
  ChatMessage,
  Conversation,
  Language,
  OfficialSource,
  TopicId,
} from "@/types/lankasavi";
import { UI_STRINGS } from "@/data/lankasavi-translations";
import {
  INITIAL_CONVERSATIONS,
  resolveMockResponse,
  TOPICS,
} from "@/data/lankasavi-data";
import { cn } from "@/lib/utils";
import { Sidebar } from "./sidebar";
import { LanguageSwitcher } from "./language-switcher";
import { WelcomeView } from "./welcome-view";
import { TopicEmptyView } from "./topic-empty-view";
import { ChatMessageItem } from "./chat-message";
import { ChatComposer } from "./chat-composer";
import { DocumentViewer } from "./document-viewer";
import { ReportModal, SettingsModal } from "./modals";

export function LankaSaviApp() {
  const [language, setLanguage] = useState<Language>("en");
  const [conversations, setConversations] = useState<Conversation[]>(
    INITIAL_CONVERSATIONS
  );
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(null);
  const [activeTopicId, setActiveTopicId] = useState<TopicId | null>(null);

  const [sidebarOpenDesktop, setSidebarOpenDesktop] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const [viewerSource, setViewerSource] = useState<OfficialSource | null>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingStep, setGeneratingStep] = useState<0 | 1 | 2>(0);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const [largeText, setLargeText] = useState(false);
  const [highContrastBorders, setHighContrastBorders] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const generationTimersRef = useRef<number[]>([]);

  const t = UI_STRINGS[language];

  const activeConversation =
    conversations.find((c) => c.id === activeConversationId) ?? null;

  const activeTopic = TOPICS.find((tp) => tp.id === activeTopicId) ?? null;

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if (activeConversation && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [activeConversation?.messages.length, isGenerating, activeConversation]);

  useEffect(() => {
    return () => {
      generationTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const clearGenerationTimers = () => {
    generationTimersRef.current.forEach((id) => window.clearTimeout(id));
    generationTimersRef.current = [];
  };

  const handleNewChat = () => {
    clearGenerationTimers();
    setIsGenerating(false);
    setActiveConversationId(null);
    setActiveTopicId(null);
    setViewerSource(null);
  };

  const handleSelectConversation = (id: string) => {
    clearGenerationTimers();
    setIsGenerating(false);
    setActiveConversationId(id);
    setActiveTopicId(null);
  };

  const handleSelectTopic = (topicId: TopicId) => {
    clearGenerationTimers();
    setIsGenerating(false);
    setActiveConversationId(null);
    setActiveTopicId(topicId);
    setViewerSource(null);
  };

  const handleCycleLanguage = () => {
    const order: Language[] = ["en", "si", "ta"];
    const next = order[(order.indexOf(language) + 1) % order.length];
    setLanguage(next);
  };

  const handleToggleSave = (convId: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === convId ? { ...c, saved: !c.saved } : c))
    );
  };

  const handleSendQuestion = (rawQuery: string, attachmentName?: string) => {
    const trimmed = rawQuery.trim();
    if (!trimmed && !attachmentName) return;

    clearGenerationTimers();

    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      role: "user",
      timestamp: "Just now",
      rawUserText: trimmed,
      attachmentName,
    };

    let targetConvId = activeConversationId;

    if (!targetConvId) {
      const newConvId = `conv-${Date.now()}`;
      const shortTitle =
        trimmed.length > 44 ? `${trimmed.slice(0, 44)}…` : trimmed;
      const newConv: Conversation = {
        id: newConvId,
        title: {
          en: shortTitle,
          si: shortTitle,
          ta: shortTitle,
        },
        dateGroup: "Today",
        saved: false,
        topic: activeTopicId ?? undefined,
        preferredLanguage: language,
        updatedLabel: "Just now",
        messages: [userMsg],
      };
      setConversations((prev) => [newConv, ...prev]);
      setActiveConversationId(newConvId);
      setActiveTopicId(null);
      targetConvId = newConvId;
    } else {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConvId
            ? { ...c, messages: [...c.messages, userMsg], updatedLabel: "Just now" }
            : c
        )
      );
    }

    setIsGenerating(true);
    setGeneratingStep(0);

    const t1 = window.setTimeout(() => setGeneratingStep(1), 450);
    const t2 = window.setTimeout(() => setGeneratingStep(2), 950);
    const t3 = window.setTimeout(() => {
      const responseContent = resolveMockResponse(trimmed, attachmentName);
      const aiMsg: ChatMessage = {
        id: `msg-a-${Date.now()}`,
        role: "assistant",
        timestamp: "Just now",
        assistantContent: responseContent,
      };
      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConvId
            ? { ...c, messages: [...c.messages, aiMsg] }
            : c
        )
      );
      setIsGenerating(false);
    }, 1450);

    generationTimersRef.current = [t1, t2, t3];
  };

  const handleTriggerDemoState = (type: "outdated" | "no_info") => {
    setActiveConversationId(null);
    setActiveTopicId(null);
    setViewerSource(null);
    if (type === "outdated") {
      handleSendQuestion(
        "What were the electricity tariff rates in the July 2023 circular?"
      );
    } else {
      handleSendQuestion(
        "What is the private membership fee for an unofficial Colombo sports club?"
      );
    }
  };

  const headerTitle = activeConversation
    ? activeConversation.title[language] || activeConversation.title.en
    : activeTopic
    ? activeTopic.label[language]
    : t.newInquiryTitle;

  const latestVerifiedCount = (() => {
    if (!activeConversation) return null;
    const lastAi = [...activeConversation.messages]
      .reverse()
      .find((m) => m.role === "assistant");
    const sources = lastAi?.assistantContent?.[language]?.sources ?? [];
    return sources.length;
  })();

  const generatingLabel =
    generatingStep === 0
      ? t.searchingSources
      : generatingStep === 1
      ? t.verifyingDates
      : t.formattingSummary;

  return (
    <div
      className={cn(
        "min-h-screen h-screen flex bg-background text-on-background overflow-hidden",
        largeText && "citizen-large-text"
      )}
    >
      {/* Desktop Collapsible Sidebar */}
      <AnimatePresence initial={false}>
        {sidebarOpenDesktop && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 288, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="hidden md:flex shrink-0 border-r border-outline-variant bg-surface overflow-hidden h-full"
          >
            <div className="w-72 h-full">
              <Sidebar
                language={language}
                conversations={conversations}
                activeConversationId={activeConversationId}
                activeTopicId={activeTopicId}
                onNewChat={handleNewChat}
                onSelectConversation={handleSelectConversation}
                onSelectTopic={handleSelectTopic}
                onOpenSettings={() => setSettingsOpen(true)}
                onCycleLanguage={handleCycleLanguage}
                onCollapseDesktop={() => setSidebarOpenDesktop(false)}
              />
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Mobile Slide-Out Navigation Drawer */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileDrawerOpen(false)}
              className="fixed inset-0 bg-primary/40 backdrop-blur-[2px]"
              aria-hidden="true"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="relative z-10 w-80 max-w-[85vw] h-full bg-surface border-r border-outline-variant shadow-xl"
            >
              <Sidebar
                isMobile
                language={language}
                conversations={conversations}
                activeConversationId={activeConversationId}
                activeTopicId={activeTopicId}
                onNewChat={handleNewChat}
                onSelectConversation={handleSelectConversation}
                onSelectTopic={handleSelectTopic}
                onOpenSettings={() => setSettingsOpen(true)}
                onCycleLanguage={handleCycleLanguage}
                onCloseMobile={() => setMobileDrawerOpen(false)}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Sticky Top Header */}
        <header className="shrink-0 z-20 bg-surface border-b border-outline-variant px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {/* Mobile Drawer Trigger */}
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden w-9 h-9 rounded-full flex items-center justify-center text-on-surface hover:bg-surface-container cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            {/* Desktop Expand Sidebar Button */}
            {!sidebarOpenDesktop && (
              <button
                type="button"
                onClick={() => setSidebarOpenDesktop(true)}
                aria-label="Open sidebar"
                title="Open sidebar"
                className="hidden md:inline-flex w-9 h-9 rounded-full items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-on-surface cursor-pointer shrink-0"
              >
                <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
              </button>
            )}

            {/* Compact Logo on mobile or collapsed sidebar */}
            <button
              type="button"
              onClick={handleNewChat}
              className={cn(
                "flex items-center gap-2 shrink-0 cursor-pointer",
                sidebarOpenDesktop ? "md:hidden" : "flex"
              )}
            >
              <span className="w-7 h-7 rounded-lg bg-primary text-on-primary flex items-center justify-center border border-accent/60">
                <Landmark className="w-4 h-4 text-accent" aria-hidden="true" />
              </span>
              <span className="font-headline text-[15px] font-bold text-primary">
                {t.appName}
              </span>
            </button>

            <span
              className={cn(
                "hidden sm:inline text-sm font-semibold text-on-surface truncate",
                !sidebarOpenDesktop && "md:border-l md:border-outline-variant md:pl-2.5",
                language === "si" && "font-si",
                language === "ta" && "font-ta"
              )}
            >
              {headerTitle}
            </span>

            <span className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container text-xs font-medium shrink-0">
              <span
                className="w-1.5 h-1.5 rounded-full bg-success"
                aria-hidden="true"
              />
              <span>
                {latestVerifiedCount !== null && latestVerifiedCount > 0
                  ? t.documentsCited(latestVerifiedCount)
                  : t.sourcesSynced}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageSwitcher
              language={language}
              onChange={setLanguage}
              variant="compact"
            />
            <button
              type="button"
              onClick={handleNewChat}
              aria-label={t.newChat}
              title={t.newChat}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border border-outline-variant bg-surface text-on-surface hover:bg-surface-container text-xs font-semibold transition-colors cursor-pointer"
            >
              <SquarePen className="w-4 h-4 text-primary" aria-hidden="true" />
              <span className="hidden md:inline">{t.newChat}</span>
            </button>
          </div>
        </header>

        {/* Body Split: Chat Stream + Optional Document Viewer */}
        <div className="flex-1 flex min-h-0 overflow-hidden">
          {/* Chat Area */}
          <main
            className={cn(
              "flex-1 flex flex-col min-w-0 overflow-y-auto",
              viewerSource ? "lg:w-[54%]" : "w-full"
            )}
          >
            <div
              className={cn(
                "flex-1 flex flex-col justify-between w-full mx-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-2 gap-6",
                viewerSource ? "max-w-3xl" : "max-w-4xl"
              )}
            >
              {/* View Selector: Conversation / Topic Empty / Welcome */}
              {activeConversation ? (
                <div className="flex flex-col gap-5">
                  {activeConversation.messages.map((msg) => (
                    <ChatMessageItem
                      key={msg.id}
                      message={msg}
                      language={language}
                      isSaved={activeConversation.saved}
                      highContrastBorders={highContrastBorders}
                      activeViewerSourceId={viewerSource?.id}
                      onToggleSave={() => handleToggleSave(activeConversation.id)}
                      onViewSource={(src) => setViewerSource(src)}
                      onFollowUpClick={(q) => handleSendQuestion(q)}
                      onOpenReport={() => setReportOpen(true)}
                      onSwitchLanguage={setLanguage}
                    />
                  ))}

                  {/* AI Generating Indicator */}
                  {isGenerating && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-surface border border-outline-variant rounded-2xl p-5 flex flex-col gap-3 shadow-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center">
                          <ShieldCheck
                            className="w-4 h-4 text-accent"
                            aria-hidden="true"
                          />
                        </span>
                        <span className="text-sm font-semibold text-primary">
                          {t.lankasaviAnswer}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5 text-sm text-on-surface-variant">
                        <Loader2
                          className="w-4 h-4 animate-spin text-secondary shrink-0"
                          aria-hidden="true"
                        />
                        <span>{generatingLabel}</span>
                      </div>

                      <div className="flex flex-col gap-2 pt-1">
                        <div className="h-3 w-4/5 rounded-full bg-surface-container animate-pulse" />
                        <div className="h-3 w-3/5 rounded-full bg-surface-container animate-pulse" />
                      </div>
                    </motion.div>
                  )}

                  <div ref={chatEndRef} />
                </div>
              ) : activeTopic ? (
                <TopicEmptyView
                  topic={activeTopic}
                  language={language}
                  onAskQuestion={(q) => handleSendQuestion(q)}
                />
              ) : (
                <WelcomeView
                  language={language}
                  highContrastBorders={highContrastBorders}
                  onChangeLanguage={setLanguage}
                  onAskQuestion={(q) => handleSendQuestion(q)}
                  onOpenSource={(src) => setViewerSource(src)}
                />
              )}

              {/* Bottom Sticky Composer */}
              <ChatComposer
                language={language}
                isFollowUp={Boolean(activeConversation)}
                isGenerating={isGenerating}
                onSend={handleSendQuestion}
              />
            </div>
          </main>

          {/* Desktop Split Document Viewer */}
          <AnimatePresence>
            {viewerSource && (
              <div className="hidden lg:block lg:w-[46%] xl:w-[44%] h-full overflow-hidden shrink-0">
                <DocumentViewer
                  key={`${viewerSource.id}-${language}`}
                  source={viewerSource}
                  uiLanguage={language}
                  onClose={() => setViewerSource(null)}
                />
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Mobile / Tablet Document Viewer Sheet */}
      <AnimatePresence>
        {viewerSource && (
          <div className="fixed inset-0 z-50 lg:hidden flex flex-col bg-surface">
            <DocumentViewer
              key={`mobile-${viewerSource.id}-${language}`}
              source={viewerSource}
              uiLanguage={language}
              onClose={() => setViewerSource(null)}
            />
          </div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <SettingsModal
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        language={language}
        largeText={largeText}
        highContrastBorders={highContrastBorders}
        onChangeLanguage={setLanguage}
        onToggleLargeText={setLargeText}
        onToggleHighContrast={setHighContrastBorders}
        onTriggerDemoState={handleTriggerDemoState}
      />

      <ReportModal
        open={reportOpen}
        onOpenChange={setReportOpen}
        language={language}
      />
    </div>
  );
}
