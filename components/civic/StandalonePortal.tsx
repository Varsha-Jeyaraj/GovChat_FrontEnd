"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AppWindow,
  Building2,
  Clock,
  FileCheck2,
  FileWarning,
  HeartPulse,
  Hospital,
  Landmark,
  Lock,
  MessageSquare,
  PanelLeftClose,
  Plus,
  Scale,
  ShieldAlert,
  Trash2,
  Wallet,
  X,
} from "lucide-react";
import { ChatSessionSummary } from "@/types/api";
import { civicClient } from "@/api/client";
import { cn } from "@/lib/utils";
import { LankaCivicPlugin, LankaCivicPluginHandle } from "./PluginWidget";

const QUICK_SCENARIOS = [
  {
    label: "SinGlish: Home Death Guide",
    prompt: "thaththa nathi una, grama sevaka lagata yanna onada?",
  },
  {
    label: "Auto-Strike: Informed GN",
    prompt: "I already informed the GN",
  },
  {
    label: "PII Block Safety Test",
    prompt: "My NIC is 199512345678, how do I apply?",
  },
];

const TOPIC_PROMPTS = [
  {
    label: "Home Natural Death (RGD)",
    icon: HeartPulse,
    prompt: "thaththa nathi una, grama sevaka lagata yanna onada?",
  },
  {
    label: "Hospital Death (Form B33)",
    icon: Hospital,
    prompt: "How do I register a hospital death and get Form B33?",
  },
  {
    label: "Sudden / Inquest (Form B18)",
    icon: Scale,
    prompt: "What is the procedure for a sudden or accidental death inquest?",
  },
  {
    label: "Late Registration (> 3 mo)",
    icon: Clock,
    prompt: "How do I register an unregistered death after 3 months?",
  },
  {
    label: "Death Gratuity & W&OP Pension",
    icon: Wallet,
    prompt: "How does a spouse claim W&OP pension and death gratuity?",
  },
  {
    label: "e-BMD Copies & Translations",
    icon: FileCheck2,
    prompt: "How do I obtain certified or translated death certificate copies?",
  },
  {
    label: "Divisional Secretariat / eDS",
    icon: Building2,
    prompt: "Death registration process",
  },
];

export function StandalonePortal() {
  const [sidebarOpenDesktop, setSidebarOpenDesktop] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [sessions, setSessions] = useState<ChatSessionSummary[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>("");
  const pluginRef = useRef<LankaCivicPluginHandle>(null);

  const refreshSessions = useCallback(() => {
    civicClient
      .listSessions()
      .then((list) => setSessions(list))
      .catch(() => {});
  }, []);

  useEffect(() => {
    refreshSessions();
  }, [refreshSessions]);

  const triggerPrompt = (text: string) => {
    pluginRef.current?.sendMessage(text);
    setMobileDrawerOpen(false);
  };

  const triggerNewChat = () => {
    pluginRef.current?.resetChat();
    setMobileDrawerOpen(false);
  };

  const handleSelectSession = async (sessionId: string) => {
    await pluginRef.current?.loadSession(sessionId);
    setActiveSessionId(sessionId);
    setMobileDrawerOpen(false);
  };

  const handleDeleteSession = async (
    e: React.MouseEvent,
    sessionId: string
  ) => {
    e.stopPropagation();
    await civicClient.deleteSession(sessionId);
    if (activeSessionId === sessionId) {
      pluginRef.current?.resetChat();
    }
    refreshSessions();
  };

  const renderSidebarContent = (isMobile: boolean) => (
    <div className="flex h-full flex-col bg-surface text-on-surface select-none overflow-hidden">
      {/* Pinned Top Section: Brand & New Chat */}
      <div className="shrink-0 flex flex-col gap-3.5 p-4 pb-3 border-b border-outline-variant/70 bg-surface">
        {/* Brand */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={triggerNewChat}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <span className="w-9 h-9 rounded-xl bg-primary text-on-primary flex items-center justify-center border border-accent/60 shadow-xs shrink-0">
              <Landmark className="w-5 h-5 text-accent" aria-hidden="true" />
            </span>
            <div className="flex flex-col">
              <span className="font-headline text-base font-bold text-primary leading-tight">
                LankaSavi
              </span>
              <span className="text-[11px] font-medium text-on-surface-variant">
                Civic AI • Phase 1 Ready
              </span>
            </div>
          </button>

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(false)}
              aria-label="Close menu"
              className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSidebarOpenDesktop(false)}
              aria-label="Collapse sidebar"
              className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container cursor-pointer"
            >
              <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={triggerNewChat}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-primary text-on-primary hover:bg-secondary font-semibold text-sm transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>New chat</span>
        </button>
      </div>

      {/* Scrollable Middle Section */}
      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-3.5 p-4 pt-3">

        {/* Backend Session History */}
        {sessions.some((s) => s.message_count > 0) && (
          <div className="flex flex-col gap-1 pt-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant px-2">
              Recent Conversations
            </span>
            {sessions
              .filter((s) => s.message_count > 0)
              .slice(0, 6)
              .map((sess) => {
                const isActive = sess.session_id === activeSessionId;
                return (
                  <div
                    key={sess.session_id}
                    role="button"
                    tabIndex={0}
                    onClick={() => void handleSelectSession(sess.session_id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        void handleSelectSession(sess.session_id);
                      }
                    }}
                    className={cn(
                      "group w-full flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-lg text-left text-xs transition-colors cursor-pointer",
                      isActive
                        ? "bg-primary-container text-primary font-semibold"
                        : "text-on-surface hover:bg-surface-container"
                    )}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <MessageSquare
                        className="w-3.5 h-3.5 text-on-surface-variant shrink-0"
                        aria-hidden="true"
                      />
                      <span className="truncate">{sess.title}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) =>
                        void handleDeleteSession(e, sess.session_id)
                      }
                      aria-label={`Delete conversation ${sess.title}`}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded-full text-on-surface-variant hover:text-error cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
          </div>
        )}

        {/* Demo Scenarios */}
        <div className="flex flex-col gap-1 pt-1 border-t border-outline-variant">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant px-2">
            Judge Demo Triggers
          </span>
          {QUICK_SCENARIOS.map((sc) => (
            <button
              key={sc.label}
              type="button"
              onClick={() => triggerPrompt(sc.prompt)}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs font-medium text-on-surface hover:bg-primary-container/60 transition-colors cursor-pointer"
            >
              {sc.label.includes("PII") ? (
                <ShieldAlert
                  className="w-3.5 h-3.5 text-warning shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <FileWarning
                  className="w-3.5 h-3.5 text-secondary shrink-0"
                  aria-hidden="true"
                />
              )}
              <span className="truncate">{sc.label}</span>
            </button>
          ))}
        </div>

        {/* Active Backend Domain Guides */}
        <div className="flex flex-col gap-1 pt-2 border-t border-outline-variant">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant px-2">
            Death Process &amp; Pensions
          </span>
          {TOPIC_PROMPTS.map((tp) => {
            const Icon = tp.icon;
            return (
              <button
                key={tp.label}
                type="button"
                onClick={() => triggerPrompt(tp.prompt)}
                className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-left text-[12.5px] text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
              >
                <Icon
                  className="w-4 h-4 text-secondary shrink-0"
                  aria-hidden="true"
                />
                <span className="truncate">{tp.label}</span>
              </button>
            );
          })}
        </div>

        {/* Integration Entrypoints */}
        <div className="flex flex-col gap-1.5 pt-2 border-t border-outline-variant">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant px-2">
            Modes &amp; Tools
          </span>
          <a
            href="/superapp-demo.html"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-primary bg-primary-container/70 hover:bg-primary-container transition-colors"
          >
            <AppWindow
              className="w-4 h-4 text-secondary shrink-0"
              aria-hidden="true"
            />
            <span>Superapp Iframe Simulator</span>
          </a>
          <Link
            href="/admin"
            className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-on-surface hover:bg-surface-container transition-colors"
          >
            <Lock className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
            <span>Admin Portal (Add Domains)</span>
          </Link>
        </div>
      </div>

      {/* Pinned Citizen Profile Footer */}
      <div className="shrink-0 p-3.5 border-t border-outline-variant bg-surface">
        <div className="flex items-center gap-2.5 p-2 rounded-xl bg-surface-container-low border border-outline-variant">
          <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center text-xs font-bold shrink-0">
            NP
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[13px] font-semibold text-on-surface truncate">
              Nimali Perera
            </span>
            <span className="text-[11.5px] text-on-surface-variant truncate">
              Colombo • Citizen
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="h-screen w-screen flex bg-background text-on-background overflow-hidden">
      {/* Desktop Sidebar */}
      <AnimatePresence initial={false}>
        {sidebarOpenDesktop && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 280, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="hidden md:flex shrink-0 border-r border-outline-variant bg-surface overflow-hidden h-full"
          >
            <div className="w-[280px] h-full">{renderSidebarContent(false)}</div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileDrawerOpen(false)}
              className="fixed inset-0 bg-primary/40 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.2 }}
              className="relative z-10 w-72 max-w-[85vw] h-full bg-surface border-r border-outline-variant shadow-xl"
            >
              {renderSidebarContent(true)}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Embedded LankaCivicPlugin */}
      <div className="flex-1 min-w-0 h-full overflow-hidden">
        <LankaCivicPlugin
          ref={pluginRef}
          language="auto"
          sidebarOpenDesktop={sidebarOpenDesktop}
          onExpandDesktopSidebar={() => setSidebarOpenDesktop(true)}
          onOpenMobileDrawer={() => setMobileDrawerOpen(true)}
          onSessionActivity={(sid) => {
            setActiveSessionId(sid);
            refreshSessions();
          }}
        />
      </div>
    </div>
  );
}
