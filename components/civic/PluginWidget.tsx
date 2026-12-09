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
  VoiceTurnResponse,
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
  loadSession: (sessionId: string) => Promise<void>;
  getActiveSessionId: () => string;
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
  onSessionActivity?: (sessionId: string) => void;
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
    onSessionActivity,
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
      .createSession({ title: "New Conversation" })
      .then((res) => {
        if (active) {
          setSessionId(res.session_id);
          onSessionActivity?.(res.session_id);
        }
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client]);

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
      onSessionActivity?.(sessionId);
    } catch (err) {
      const errMsg =
        err instanceof Error ? err.message : "Could not reach backend API";
      setMessages((prev) => [
        ...prev,
        {
          id: `a-err-${crypto.randomUUID()}`,
          role: "assistant",
          response: {
            session_id: sessionId,
            answer_markdown: `### Connection Issue\n\nUnable to fetch a response right now (\`${errMsg}\`). Please check your connection or try again in a moment.`,
            detected_language: language === "auto" ? "en" : language,
            detected_emotion: "calm_administrative",
            citations: [],
            checklist_state: checklist,
            newly_struck_items: [],
            quick_replies: [trimmed],
            confidence: "insufficient_evidence",
            pii_blocked: false,
          },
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
      .createSession({ title: "New Conversation" })
      .then((res) => {
        setSessionId(res.session_id);
        onSessionActivity?.(res.session_id);
      })
      .catch(() => {});
  };

  const handleLoadSession = async (targetSessionId: string) => {
    const detail = await client.getSessionDetail(targetSessionId);
    setActiveTab("chat");
    setSessionId(detail.session_id);
    setActiveCitation(null);
    setLastAnalyzedDoc(null);
    setNewlyStruckItems([]);
    setChecklist(detail.checklist_state);

    const lastEmotion = [...detail.messages]
      .reverse()
      .find((m) => m.emotion)?.emotion;
    setDetectedEmotion(lastEmotion);

    const mapped: PluginMessageItem[] = detail.messages.map((m) => {
      if (m.role === "user") {
        return { id: m.id, role: "user", userText: m.content };
      }
      return {
        id: m.id,
        role: "assistant",
        response: {
          session_id: detail.session_id,
          answer_markdown: m.content,
          detected_language: m.language,
          detected_emotion: m.emotion || "calm_administrative",
          citations: m.citations || [],
          checklist_state: detail.checklist_state,
          newly_struck_items: [],
          quick_replies: [],
          confidence: "high",
          pii_blocked: false,
        },
      };
    });
    setMessages(mapped);
    onSessionActivity?.(detail.session_id);
  };

  useImperativeHandle(ref, () => ({
    sendMessage: (text: string) => {
      void handleSendMessage(text);
    },
    resetChat: () => {
      handleNewChat();
    },
    loadSession: async (targetSessionId: string) => {
      await handleLoadSession(targetSessionId);
    },
    getActiveSessionId: () => sessionId,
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

    try {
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
      onSessionActivity?.(sessionId);
    } catch (err) {
      const errMsg =
        err instanceof Error ? err.message : "Document upload failed";
      setMessages((prev) => [
        ...prev,
        {
          id: `a-doc-err-${crypto.randomUUID()}`,
          role: "assistant",
          response: {
            session_id: sessionId,
            answer_markdown: `### Document Upload Failed\n\nCould not process \`${file.name}\` (\`${errMsg}\`). Please try again.`,
            detected_language: language === "auto" ? "en" : language,
            detected_emotion: "calm_administrative",
            citations: [],
            checklist_state: checklist,
            newly_struck_items: [],
            quick_replies: [],
            confidence: "insufficient_evidence",
            pii_blocked: false,
          },
        },
      ]);
    }
  };

  const handleVoiceTurnComplete = (
    transcript: string,
    result: VoiceTurnResponse
  ) => {
    setActiveTab("chat");
    setDetectedEmotion(result.chat_response.detected_emotion);
    applyChecklistUpdate(
      result.chat_response.checklist_state,
      result.chat_response.newly_struck_items
    );

    setMessages((prev) => [
      ...prev,
      {
        id: `u-v-${crypto.randomUUID()}`,
        role: "user",
        userText: transcript,
      },
      {
        id: `a-v-${crypto.randomUUID()}`,
        role: "assistant",
        response: result.chat_response,
      },
    ]);
    onSessionActivity?.(sessionId);
  };

  const handleToggleChecklistStep = async (stepId: string) => {
    const currentStep = checklist?.steps.find((s) => s.step_id === stepId);
    const nextCompleted = !(currentStep?.completed ?? false);
    try {
      const nextState = await client.toggleChecklistStep(
        sessionId,
        stepId,
        nextCompleted
      );
      applyChecklistUpdate(nextState, nextCompleted ? [stepId] : []);
    } catch {
      // Keep UI stable if toggle request fails
    }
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
          {checklist && (
            <MobileChecklistPill
              checklist={checklist}
              newlyStruckItems={newlyStruckItems}
              detectedEmotion={detectedEmotion}
              onToggleStep={handleToggleChecklistStep}
            />
          )}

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
