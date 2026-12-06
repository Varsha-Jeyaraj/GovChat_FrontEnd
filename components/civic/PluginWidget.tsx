"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useState,
} from "react";
import { AnimatePresence } from "framer-motion";
import {
  ChatResponse,
  ChecklistState,
  Citation,
  DocumentAnalyzeResponse,
  EmotionType,
  LanguageCode,
} from "@/types/api";
import { CivicApiClient, civicClient } from "@/api/client";
import {
  emitChecklistUpdated,
  emitCivicReady,
  subscribeToSuperappInit,
} from "@/sdk/superappBridge";
import { cn } from "@/lib/utils";
import { HeaderBar } from "./HeaderBar";
import { ChatPane, PluginMessageItem } from "./ChatPane";
import { ChecklistCard, MobileChecklistPill } from "./ChecklistCard";
import { CitationDrawer } from "./CitationDrawer";
import { EvalLabTab } from "./EvalLabTab";

export interface LankaCivicPluginHandle {
  sendMessage: (text: string) => void;
  resetChat: () => void;
}

export interface LankaCivicPluginProps {
  apiBaseUrl?: string;
  theme?: "light" | "dark";
  language?: LanguageCode;
  authToken?: string;
  embedded?: boolean;
  initialDomain?: string;
  sidebarOpenDesktop?: boolean;
  onOpenMobileDrawer?: () => void;
  onExpandDesktopSidebar?: () => void;
  onOpenAdmin?: () => void;
  onChecklistChange?: (state: ChecklistState) => void;
}

export const LankaCivicPlugin = forwardRef<
  LankaCivicPluginHandle,
  LankaCivicPluginProps
>(function LankaCivicPlugin(
  {
    apiBaseUrl,
    theme = "light",
    language: initialLanguage = "auto",
    embedded = false,
    sidebarOpenDesktop = false,
    onOpenMobileDrawer,
    onExpandDesktopSidebar,
    onOpenAdmin,
    onChecklistChange,
  },
  ref
) {
  const client = useMemo(
    () => (apiBaseUrl ? new CivicApiClient(apiBaseUrl) : civicClient),
    [apiBaseUrl]
  );

  const [sessionId, setSessionId] = useState<string>("sess-initial");
  const [hostThemeOverride, setHostThemeOverride] = useState<
    "light" | "dark" | null
  >(null);
  const [userLanguageOverride, setUserLanguageOverride] =
    useState<LanguageCode | null>(null);
  const [activeTab, setActiveTab] = useState<"chat" | "eval">("chat");
  const [asOfDate, setAsOfDate] = useState<string | undefined>(undefined);

  const [messages, setMessages] = useState<PluginMessageItem[]>([]);
  const [checklist, setChecklist] = useState<ChecklistState | undefined>(
    undefined
  );
  const [newlyStruckItems, setNewlyStruckItems] = useState<string[]>([]);
  const [detectedEmotion, setDetectedEmotion] = useState<
    EmotionType | undefined
  >(undefined);
  const [lastAnalyzedDoc, setLastAnalyzedDoc] =
    useState<DocumentAnalyzeResponse | null>(null);
  const [activeCitation, setActiveCitation] = useState<Citation | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const activeTheme = hostThemeOverride ?? theme;
  const language = userLanguageOverride ?? initialLanguage;

  // Initialize session & Superapp postMessage bridge
  useEffect(() => {
    let active = true;
    client
      .createSession(initialLanguage)
      .then((res) => {
        if (active) setSessionId(res.session_id);
      })
      .catch(() => {});

    emitCivicReady();
    const unsub = subscribeToSuperappInit((payload) => {
      if (payload.theme) setHostThemeOverride(payload.theme);
      if (payload.language) setUserLanguageOverride(payload.language);
    });

    return () => {
      active = false;
      unsub();
    };
  }, [client, initialLanguage]);

  const applyChecklistUpdate = (
    nextState: ChecklistState | undefined,
    struckIds: string[]
  ) => {
    if (!nextState) return;
    setChecklist(nextState);
    onChecklistChange?.(nextState);
    emitChecklistUpdated(sessionId, nextState);

    if (struckIds.length > 0) {
      setNewlyStruckItems(struckIds);
      window.setTimeout(() => {
        setNewlyStruckItems([]);
      }, 2200);
    }
  };

  const handleSendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isGenerating) return;

    setActiveTab("chat");
    const userMsg: PluginMessageItem = {
      id: `u-${crypto.randomUUID()}`,
      role: "user",
      userText: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsGenerating(true);

    try {
      const res: ChatResponse = await client.sendChat({
        session_id: sessionId,
        message: trimmed,
        language,
        as_of_date: asOfDate,
      });

      setDetectedEmotion(res.detected_emotion);
      applyChecklistUpdate(res.checklist_state, res.newly_struck_items);

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${crypto.randomUUID()}`,
          role: "assistant",
          response: res,
        },
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setChecklist(undefined);
    setNewlyStruckItems([]);
    setDetectedEmotion(undefined);
    setLastAnalyzedDoc(null);
    setActiveCitation(null);
    setActiveTab("chat");
    client
      .createSession(language)
      .then((res) => setSessionId(res.session_id))
      .catch(() => {});
  };

  useImperativeHandle(ref, () => ({
    sendMessage: (text: string) => {
      void handleSendMessage(text);
    },
    resetChat: () => {
      handleNewChat();
    },
  }));

  const handleUploadFile = async (file: File) => {
    setActiveTab("chat");
    setMessages((prev) => [
      ...prev,
      {
        id: `u-doc-${crypto.randomUUID()}`,
        role: "user",
        userText: `Uploaded document: ${file.name}`,
      },
    ]);

    const analysis = await client.analyzeDocument(sessionId, file);
    setLastAnalyzedDoc(analysis);
    applyChecklistUpdate(analysis.checklist_state, analysis.newly_struck_items);

    setMessages((prev) => [
      ...prev,
      {
        id: `a-doc-${crypto.randomUUID()}`,
        role: "assistant",
        docAnalysis: analysis,
      },
    ]);
  };

  const handleVoiceTurnComplete = (
    transcript: string,
    result: Awaited<ReturnType<typeof client.sendVoiceTurn>>
  ) => {
    setActiveTab("chat");
    setDetectedEmotion(result.chat_response.detected_emotion);
    applyChecklistUpdate(
      result.chat_response.checklist_state,
      result.chat_response.newly_struck_items
    );

    setMessages((prev) => [
      ...prev,
      { id: `u-v-${crypto.randomUUID()}`, role: "user", userText: transcript },
      {
        id: `a-v-${crypto.randomUUID()}`,
        role: "assistant",
        response: result.chat_response,
      },
    ]);
  };

  const handleToggleChecklistStep = async (stepId: string) => {
    const nextState = await client.toggleChecklistStep(sessionId, stepId);
    const toggledStep = nextState.steps.find((s) => s.step_id === stepId);
    applyChecklistUpdate(nextState, toggledStep?.completed ? [stepId] : []);
  };

  return (
    <div
      className={cn(
        "flex flex-col h-full w-full bg-background text-on-background overflow-hidden",
        activeTheme === "dark" && "civic-theme-dark"
      )}
    >
      <HeaderBar
        language={language}
        activeTab={activeTab}
        embedded={embedded}
        sidebarOpenDesktop={sidebarOpenDesktop}
        asOfDate={asOfDate}
        onChangeLanguage={setUserLanguageOverride}
        onChangeTab={setActiveTab}
        onNewChat={handleNewChat}
        onChangeAsOfDate={setAsOfDate}
        onOpenMobileDrawer={onOpenMobileDrawer}
        onExpandDesktopSidebar={onExpandDesktopSidebar}
        onOpenAdmin={onOpenAdmin}
      />

      {activeTab === "eval" ? (
        <EvalLabTab />
      ) : (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {/* Mobile Sticky Checklist Progress Pill (< 768px) */}
          {checklist && (
            <MobileChecklistPill
              checklist={checklist}
              newlyStruckItems={newlyStruckItems}
              detectedEmotion={detectedEmotion}
              onToggleStep={handleToggleChecklistStep}
            />
          )}

          {/* Desktop 60% Chat / 40% Citizen Action Card Split */}
          <div className="flex-1 flex min-h-0 overflow-hidden">
            <div
              className={cn(
                "flex-1 min-w-0 h-full overflow-hidden",
                checklist ? "md:w-[60%]" : "w-full"
              )}
            >
              <ChatPane
                sessionId={sessionId}
                language={language}
                messages={messages}
                isGenerating={isGenerating}
                detectedEmotion={detectedEmotion}
                lastAnalyzedDoc={lastAnalyzedDoc}
                onSendMessage={handleSendMessage}
                onUploadFile={handleUploadFile}
                onVoiceTurnComplete={handleVoiceTurnComplete}
                onSelectCitation={setActiveCitation}
              />
            </div>

            {checklist && (
              <aside
                aria-label="Citizen Action Card"
                className="hidden md:block md:w-[40%] lg:w-[38%] shrink-0 h-full p-3.5 pl-0 overflow-hidden"
              >
                <ChecklistCard
                  checklist={checklist}
                  newlyStruckItems={newlyStruckItems}
                  detectedEmotion={detectedEmotion}
                  onToggleStep={handleToggleChecklistStep}
                />
              </aside>
            )}
          </div>
        </div>
      )}

      {/* Official Citation Drawer */}
      <AnimatePresence>
        {activeCitation && (
          <CitationDrawer
            citation={activeCitation}
            onClose={() => setActiveCitation(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
});
