"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ClipboardList, CheckCircle2, X } from "lucide-react";
import { toast } from "sonner";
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
import { ChecklistCard } from "./ChecklistCard";
import { checklistKey, checklistStrings } from "@/lib/checklistStrings";
import { CitationDrawer } from "./CitationDrawer";

function subscribePopState(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function getClientUrlSession(): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get("session");
}

function getServerUrlSession(): string | null {
  return null;
}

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
  onLanguageChange?: (language: LanguageCode) => void;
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
    onChecklistChange,
    onSessionActivity,
    onLanguageChange,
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

  const [messages, setMessages] = useState<PluginMessageItem[]>([]);
  // Every list in the conversation by checklistKey; messages open the one they belong to
  const [checklists, setChecklists] = useState<Record<string, ChecklistState>>(
    {}
  );
  const [shownKey, setShownKey] = useState<string | undefined>(undefined);
  const checklist = shownKey ? checklists[shownKey] : undefined;
  const [checklistOpen, setChecklistOpen] = useState<boolean>(true);
  const [newlyStruckItems, setNewlyStruckItems] = useState<string[]>([]);
  const [detectedEmotion, setDetectedEmotion] = useState<
    EmotionType | undefined
  >(undefined);
  const [lastAnalyzedDoc, setLastAnalyzedDoc] =
    useState<DocumentAnalyzeResponse | null>(null);
  const [activeCitation, setActiveCitation] = useState<Citation | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const initialUrlSession = useSyncExternalStore(
    subscribePopState,
    getClientUrlSession,
    getServerUrlSession
  );
  const [resolvedInitialUrl, setResolvedInitialUrl] = useState(false);
  const [isLoadingExplicitSession, setIsLoadingExplicitSession] =
    useState(false);
  const isLoadingSession =
    isLoadingExplicitSession ||
    (!embedded &&
      Boolean(initialUrlSession) &&
      !resolvedInitialUrl &&
      messages.length === 0);

  const activeTheme = hostThemeOverride ?? theme;
  const language = userLanguageOverride ?? initialLanguage;

  // Initialize session (or restore ?session= from /conversations) & Superapp postMessage bridge
  useEffect(() => {
    let active = true;
    const urlSession =
      !embedded && typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("session")
        : null;

    const initSession = async () => {
      try {
        if (urlSession) {
          try {
            await handleLoadSession(urlSession, false);
            return;
          } catch {
            if (typeof window !== "undefined") {
              window.history.replaceState(null, "", window.location.pathname);
            }
          }
        }
        try {
          const res = await client.createSession({ title: "New Conversation" });
          if (active) {
            setSessionId(res.session_id);
            onSessionActivity?.(res.session_id);
          }
        } catch {
          // Ignore initial offline session creation failure
        }
      } finally {
        if (active) {
          setResolvedInitialUrl(true);
        }
      }
    };

    void initSession();

    emitCivicReady();
    const unsub = subscribeToSuperappInit((payload) => {
      if (payload.theme) setHostThemeOverride(payload.theme);
      if (payload.language) {
        setUserLanguageOverride(payload.language);
        onLanguageChange?.(payload.language);
      }
    });

    return () => {
      active = false;
      unsub();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client]);

  const applyChecklistUpdate = (
    nextState: ChecklistState | undefined,
    struckIds: string[],
    autoOpen = true
  ) => {
    const key = checklistKey(nextState);
    if (!nextState || !key) return;
    const prev = checklists[key];
    const prevWasDone =
      (prev?.total_count ?? 0) > 0 &&
      prev?.completed_count === prev?.total_count;
    const nowAllDone =
      nextState.total_count > 0 &&
      nextState.completed_count >= nextState.total_count;

    setChecklists((all) => ({ ...all, [key]: nextState }));
    if (autoOpen) setShownKey(key);
    if (nowAllDone && !prevWasDone) {
      toast.custom(
        (toastId) => (
          <div
            role="status"
            aria-live="polite"
            className="relative overflow-hidden w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-2xl bg-surface/95 backdrop-blur-md text-on-surface border border-outline-variant shadow-[0_14px_34px_-10px_rgba(23,37,84,0.2)] font-body"
          >
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-primary via-accent to-success"
            />
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-success-container border border-success/25 text-success flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="font-headline text-[13.5px] font-bold text-primary tracking-[-0.01em] truncate">
                {checklistStrings(nextState).allDone}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setShownKey(key);
                  setChecklistOpen(true);
                  toast.dismiss(toastId);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-container text-primary border border-secondary/25 hover:bg-primary hover:text-on-primary text-xs font-semibold transition-colors cursor-pointer"
              >
                <ClipboardList className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{checklistStrings(nextState).todo}</span>
              </button>
              <button
                type="button"
                onClick={() => toast.dismiss(toastId)}
                aria-label="Dismiss notification"
                className="w-7 h-7 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ),
        {
          id: "checklist-all-done",
          duration: 4500,
        }
      );
      window.setTimeout(() => {
        setChecklistOpen(false);
      }, 360);
    } else if (autoOpen) {
      setChecklistOpen(true);
    }

    onChecklistChange?.(nextState);
    emitChecklistUpdated(sessionId, nextState);

    if (struckIds.length > 0) {
      setNewlyStruckItems(struckIds);
      window.setTimeout(() => {
        setNewlyStruckItems([]);
      }, 2200);
    }
  };

  const handleSendMessage = async (
    text: string,
    options: { viaVoice?: boolean } = {}
  ) => {
    const viaVoice = Boolean(options.viaVoice);
    const trimmed = text.trim();
    if (!trimmed || isGenerating) return;

    const userMsg: PluginMessageItem = {
      id: `u-${crypto.randomUUID()}`,
      role: "user",
      userText: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsGenerating(true);

    try {
      // Voice questions get a spoken Sri Lankan-accent answer in the same round trip.
      const res: ChatResponse = await client.sendChat({
        session_id: sessionId,
        message: trimmed,
        language,
        ...(viaVoice ? { channel: "voice" as const, tts: true } : {}),
      });

      setDetectedEmotion(res.detected_emotion);
      applyChecklistUpdate(res.checklist_state, res.newly_struck_items, true);

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${crypto.randomUUID()}`,
          role: "assistant",
          response: res,
          autoPlay: viaVoice,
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
    setChecklists({});
    setShownKey(undefined);
    setChecklistOpen(true);
    setNewlyStruckItems([]);
    setDetectedEmotion(undefined);
    setLastAnalyzedDoc(null);
    setActiveCitation(null);
    if (!embedded && typeof window !== "undefined") {
      window.history.replaceState(null, "", window.location.pathname);
    }
    client
      .createSession({ title: "New Conversation" })
      .then((res) => {
        setSessionId(res.session_id);
        onSessionActivity?.(res.session_id);
      })
      .catch(() => {});
  };

  const handleLoadSession = async (
    targetSessionId: string,
    showLoader = true
  ) => {
    if (showLoader) {
      setIsLoadingExplicitSession(true);
    }
    try {
      const detail = await client.getSessionDetail(targetSessionId);
      setSessionId(detail.session_id);
      setActiveCitation(null);
      setLastAnalyzedDoc(null);
      setNewlyStruckItems([]);
      const lists =
        detail.checklists ??
        (detail.checklist_state ? [detail.checklist_state] : []);
      setChecklists(
        Object.fromEntries(lists.map((cl) => [checklistKey(cl), cl]))
      );
      setShownKey(checklistKey(detail.checklist_state));
      setChecklistOpen(Boolean(detail.checklist_state));
      if (!embedded && typeof window !== "undefined") {
        window.history.replaceState(
          null,
          "",
          `?session=${encodeURIComponent(detail.session_id)}`
        );
      }

      const lastEmotion = [...detail.messages]
        .reverse()
        .find((m) => m.emotion)?.emotion;
      setDetectedEmotion(lastEmotion);

      const lastAnswerId = [...detail.messages]
        .reverse()
        .find((m) => m.role === "assistant")?.id;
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
            // Without per-message links (mock API), the last answer opens the list
            checklist_state: detail.checklists
              ? lists.find((cl) => cl.checklist_id === m.checklist_id)
              : m.id === lastAnswerId
              ? detail.checklist_state
              : undefined,
            newly_struck_items: [],
            quick_replies: [],
            confidence: "high",
            pii_blocked: false,
          },
        };
      });
      setMessages(mapped);
      onSessionActivity?.(detail.session_id);
    } finally {
      if (showLoader) {
        setIsLoadingExplicitSession(false);
      }
    }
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
      applyChecklistUpdate(
        analysis.checklist_state,
        analysis.newly_struck_items,
        true
      );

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
            newly_struck_items: [],
            quick_replies: [],
            confidence: "insufficient_evidence",
            pii_blocked: false,
          },
        },
      ]);
    }
  };

  const handleTranscribeVoice = async (
    audio: Blob,
    lang: LanguageCode
  ): Promise<string> => {
    const res = await client.transcribeVoice(audio, lang);
    return res.transcript;
  };

  const handleSendVoiceTranscript = (transcript: string) => {
    void handleSendMessage(transcript, { viaVoice: true });
  };

  const handleRequestSpeech = (res: ChatResponse) =>
    client.synthesizeSpeech({
      text: res.answer_markdown,
      language: res.detected_language,
      emotion: res.detected_emotion,
    });

  const handleToggleChecklistStep = async (stepId: string) => {
    if (!checklist) return;
    const currentStep = checklist.steps.find((s) => s.step_id === stepId);
    const nextCompleted = !(currentStep?.completed ?? false);

    // Optimistic immediate UI update so checkboxes always respond smoothly
    const optimisticSteps = checklist.steps.map((s) =>
      s.step_id === stepId
        ? {
            ...s,
            completed: nextCompleted,
            completed_via: nextCompleted ? ("manual" as const) : undefined,
            evidence_note: nextCompleted
              ? checklistStrings(checklist).checkedByUser
              : undefined,
          }
        : s
    );
    const optimisticState: ChecklistState = {
      ...checklist,
      steps: optimisticSteps,
      completed_count: optimisticSteps.filter((s) => s.completed).length,
    };
    applyChecklistUpdate(
      optimisticState,
      nextCompleted ? [stepId] : [],
      false
    );

    try {
      const serverState = await client.toggleChecklistStep(
        sessionId,
        stepId,
        nextCompleted,
        checklist.checklist_id
      );
      applyChecklistUpdate(serverState, nextCompleted ? [stepId] : [], false);
    } catch {
      // Keep optimistic state if backend session wasn't persisted yet
    }
  };

  const handleToggleMessageChecklist = (key: string) => {
    const isShown = checklistOpen && shownKey === key;
    setShownKey(key);
    setChecklistOpen(!isShown);
  };

  return (
    <div
      className={cn(
        "flex flex-col h-full w-full bg-background text-on-background overflow-hidden",
        activeTheme === "dark" && "civic-theme-dark"
      )}
    >
      <HeaderBar
        embedded={embedded}
        sidebarOpenDesktop={sidebarOpenDesktop}
        checklist={checklist}
        checklistOpen={checklistOpen}
        onToggleChecklistOpen={() => setChecklistOpen((o) => !o)}
        onNewChat={handleNewChat}
        onOpenMobileDrawer={onOpenMobileDrawer}
        onExpandDesktopSidebar={onExpandDesktopSidebar}
      />

      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Main Chat Pane */}
        <div
          className={cn(
            "flex-1 min-w-0 h-full overflow-hidden",
            checklist && checklistOpen ? "md:w-[60%]" : "w-full"
          )}
        >
          <ChatPane
            language={language}
            messages={messages}
            isGenerating={isGenerating}
            isLoadingSession={isLoadingSession}
            detectedEmotion={detectedEmotion}
            lastAnalyzedDoc={lastAnalyzedDoc}
            onSendMessage={handleSendMessage}
            onUploadFile={handleUploadFile}
            onTranscribeVoice={handleTranscribeVoice}
            onSendVoiceTranscript={handleSendVoiceTranscript}
            onRequestSpeech={handleRequestSpeech}
            onSelectCitation={setActiveCitation}
            checklists={checklists}
            openChecklistKey={checklistOpen ? shownKey : undefined}
            onToggleChecklist={handleToggleMessageChecklist}
          />
        </div>

        {/* Desktop Collapsible To-Do Action Card */}
        {checklist && checklistOpen && (
          <aside
            aria-label="Citizen Action Card"
            className="hidden md:block md:w-[40%] lg:w-[38%] shrink-0 h-full p-3.5 pl-0 overflow-hidden"
          >
            <ChecklistCard
              key={shownKey}
              checklist={checklist}
              newlyStruckItems={newlyStruckItems}
              detectedEmotion={detectedEmotion}
              onToggleStep={handleToggleChecklistStep}
              onClose={() => setChecklistOpen(false)}
            />
          </aside>
        )}
      </div>

      {/* Mobile To-Do Popup Bottom Sheet (< 768px) */}
      <AnimatePresence>
        {checklist && checklistOpen && (
          <div className="fixed inset-0 z-40 md:hidden flex items-end justify-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setChecklistOpen(false)}
              className="fixed inset-0 bg-primary/45 backdrop-blur-[2px]"
              aria-hidden="true"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Citizen Action Checklist"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.24, ease: "easeOut" }}
              className="relative z-10 w-full max-h-[86dvh] h-[78dvh] flex flex-col bg-surface rounded-t-3xl shadow-2xl border-t border-outline-variant overflow-hidden pb-[env(safe-area-inset-bottom)]"
            >
              <div className="shrink-0 flex justify-center pt-2.5 pb-1">
                <span className="w-10 h-1 rounded-full bg-outline-variant" aria-hidden="true" />
              </div>
              <div className="flex-1 min-h-0 overflow-hidden">
                <ChecklistCard
              key={shownKey}
                  checklist={checklist}
                  newlyStruckItems={newlyStruckItems}
                  detectedEmotion={detectedEmotion}
                  onToggleStep={handleToggleChecklistStep}
                  onClose={() => setChecklistOpen(false)}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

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
