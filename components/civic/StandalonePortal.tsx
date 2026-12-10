"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import {
  AppWindow,
  History,
  Landmark,
  Lock,
  MessageSquare,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { ChatSessionSummary, LanguageCode } from "@/types/api";
import { civicClient } from "@/api/client";
import { DomainAccordion } from "./DomainAccordion";
import { LankaCivicPlugin, LankaCivicPluginHandle } from "./PluginWidget";

function PortalShell() {
  const { open, setOpen, setOpenMobile, isMobile, state } = useSidebar();
  const [sessions, setSessions] = useState<ChatSessionSummary[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState<boolean>(true);
  const [activeSessionId, setActiveSessionId] = useState<string>("");
  const [activeLanguage, setActiveLanguage] = useState<LanguageCode>("auto");
  const pluginRef = useRef<LankaCivicPluginHandle>(null);

  const refreshSessions = useCallback(() => {
    civicClient
      .listSessions()
      .then((list) => setSessions(list))
      .catch(() => {})
      .finally(() => setSessionsLoading(false));
  }, []);

  useEffect(() => {
    refreshSessions();
  }, [refreshSessions]);

  const triggerPrompt = (text: string) => {
    pluginRef.current?.sendMessage(text);
    setOpenMobile(false);
  };

  const triggerNewChat = () => {
    pluginRef.current?.resetChat();
    setOpenMobile(false);
  };

  const handleSelectSession = async (sessionId: string) => {
    await pluginRef.current?.loadSession(sessionId);
    setActiveSessionId(sessionId);
    setOpenMobile(false);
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

  const nonEmptySessions = sessions.filter((s) => s.message_count > 0);
  const visibleSessions = nonEmptySessions.slice(0, 4);
  const isCollapsedIcons = state === "collapsed" && !isMobile;

  return (
    <>
      <Sidebar collapsible="icon" variant="sidebar">
        {/* Sticky Top Brand & New Chat */}
        <SidebarHeader className="border-b border-sidebar-border/70">
          <div className="flex items-center justify-between gap-2 group-data-[collapsible=icon]:justify-center">
            <button
              type="button"
              onClick={triggerNewChat}
              title="LankaCivic — New chat"
              className="flex items-center gap-2.5 text-left cursor-pointer min-w-0"
            >
              <span className="w-9 h-9 rounded-xl bg-primary text-on-primary flex items-center justify-center border border-accent/60 shadow-xs shrink-0">
                <Landmark className="w-5 h-5 text-accent" aria-hidden="true" />
              </span>
              <div className="flex flex-col min-w-0 group-data-[collapsible=icon]:hidden">
                <span className="font-headline text-base font-bold text-primary leading-tight truncate">
                  LankaCivic
                </span>
                <span className="text-[11px] font-medium text-on-surface-variant truncate">
                  Public Information AI
                </span>
              </div>
            </button>

            {isMobile ? (
              <button
                type="button"
                onClick={() => setOpenMobile(false)}
                aria-label="Close navigation menu"
                className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-sidebar-accent cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <SidebarTrigger className="group-data-[collapsible=icon]:hidden" />
            )}
          </div>

          <TooltipPrimitive.Root>
            <TooltipPrimitive.Trigger asChild>
              <button
                type="button"
                onClick={triggerNewChat}
                aria-label="New chat"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-primary text-on-primary hover:bg-secondary font-semibold text-sm transition-all cursor-pointer group-data-[collapsible=icon]:w-9 group-data-[collapsible=icon]:h-9 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:mx-auto"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="group-data-[collapsible=icon]:hidden">
                  New chat
                </span>
              </button>
            </TooltipPrimitive.Trigger>
            {isCollapsedIcons && (
              <TooltipPrimitive.Portal>
                <TooltipPrimitive.Content
                  side="right"
                  sideOffset={8}
                  className="z-50 rounded-lg bg-primary text-on-primary px-2.5 py-1 text-xs font-semibold shadow-md"
                >
                  New chat
                </TooltipPrimitive.Content>
              </TooltipPrimitive.Portal>
            )}
          </TooltipPrimitive.Root>
        </SidebarHeader>

        {/* Scrollable Navigation Middle */}
        <SidebarContent>
          {/* Recent Chats (Always visible, bounded to 4 + Show All link) */}
          <SidebarGroup className="group-data-[collapsible=icon]:hidden">
            <SidebarGroupLabel>Recent Chats</SidebarGroupLabel>
            <SidebarGroupAction asChild>
              <Link
                href="/conversations"
                onClick={() => setOpenMobile(false)}
              >
                {nonEmptySessions.length > 0
                  ? `Show all (${nonEmptySessions.length}) →`
                  : "Show all →"}
              </Link>
            </SidebarGroupAction>
            <SidebarGroupContent>
              {sessionsLoading ? (
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuSkeleton />
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuSkeleton />
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuSkeleton />
                  </SidebarMenuItem>
                </SidebarMenu>
              ) : visibleSessions.length === 0 ? (
                <p className="px-2.5 py-2 rounded-lg bg-surface-container-low/70 border border-dashed border-outline-variant text-[11.5px] text-on-surface-variant">
                  No recent chats yet
                </p>
              ) : (
                <SidebarMenu className="max-h-[168px] overflow-y-auto no-scrollbar">
                  {visibleSessions.map((sess) => {
                    const isActive = sess.session_id === activeSessionId;
                    return (
                      <SidebarMenuItem key={sess.session_id}>
                        <SidebarMenuButton
                          size="sm"
                          isActive={isActive}
                          onClick={() =>
                            void handleSelectSession(sess.session_id)
                          }
                          className="pr-8"
                        >
                          <MessageSquare
                            className="text-on-surface-variant"
                            aria-hidden="true"
                          />
                          <span>{sess.title}</span>
                        </SidebarMenuButton>
                        <SidebarMenuAction
                          showOnHover
                          onClick={(e) =>
                            void handleDeleteSession(e, sess.session_id)
                          }
                          aria-label={`Delete conversation ${sess.title}`}
                        >
                          <Trash2 className="w-3 h-3" aria-hidden="true" />
                        </SidebarMenuAction>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              )}
            </SidebarGroupContent>
          </SidebarGroup>

          {/* Collapsible Civic Service Domains */}
          <DomainAccordion
            language={activeLanguage}
            onSelectPrompt={(prompt) => triggerPrompt(prompt)}
          />

          {/* Modes & Tools */}
          <SidebarGroup className="border-t border-sidebar-border/70 pt-2">
            <SidebarGroupLabel>Modes &amp; Tools</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    tooltip="Recent & All Conversations"
                    render={
                      <Link
                        href="/conversations"
                        onClick={() => setOpenMobile(false)}
                      />
                    }
                  >
                    <History className="text-secondary" aria-hidden="true" />
                    <span>All Conversations</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>

                <SidebarMenuItem>
                  <SidebarMenuButton
                    tooltip="Superapp Iframe Simulator"
                    className="bg-primary-container/60 text-primary hover:bg-primary-container font-semibold"
                    render={
                      <a
                        href="/superapp-demo.html"
                        target="_blank"
                        rel="noopener noreferrer"
                      />
                    }
                  >
                    <AppWindow
                      className="text-secondary"
                      aria-hidden="true"
                    />
                    <span>Superapp Iframe Simulator</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>

                <SidebarMenuItem>
                  <SidebarMenuButton
                    tooltip="Admin Portal"
                    render={<Link href="/admin" />}
                  >
                    <Lock className="text-accent" aria-hidden="true" />
                    <span>Admin Portal</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarSeparator />

        {/* Sticky Bottom Citizen Profile */}
        <SidebarFooter>
          <TooltipPrimitive.Root>
            <TooltipPrimitive.Trigger asChild>
              <div className="flex items-center gap-2.5 p-2 rounded-xl bg-surface-container-low border border-outline-variant group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:justify-center">
                <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center text-xs font-bold shrink-0">
                  NP
                </div>
                <div className="flex flex-col min-w-0 group-data-[collapsible=icon]:hidden">
                  <span className="text-[13px] font-semibold text-on-surface truncate">
                    Nimali Perera
                  </span>
                  <span className="text-[11.5px] text-on-surface-variant truncate">
                    Colombo • Citizen
                  </span>
                </div>
              </div>
            </TooltipPrimitive.Trigger>
            {isCollapsedIcons && (
              <TooltipPrimitive.Portal>
                <TooltipPrimitive.Content
                  side="right"
                  sideOffset={8}
                  className="z-50 rounded-lg bg-primary text-on-primary px-2.5 py-1 text-xs font-semibold shadow-md"
                >
                  Nimali Perera • Colombo
                </TooltipPrimitive.Content>
              </TooltipPrimitive.Portal>
            )}
          </TooltipPrimitive.Root>
        </SidebarFooter>

        <SidebarRail />
      </Sidebar>

      {/* Main Content Inset */}
      <SidebarInset>
        <LankaCivicPlugin
          ref={pluginRef}
          language="auto"
          sidebarOpenDesktop={open}
          onExpandDesktopSidebar={() => setOpen(true)}
          onOpenMobileDrawer={() => setOpenMobile(true)}
          onLanguageChange={setActiveLanguage}
          onSessionActivity={(sid) => {
            setActiveSessionId(sid);
            refreshSessions();
          }}
        />
      </SidebarInset>
    </>
  );
}

export function StandalonePortal() {
  return (
    <SidebarProvider defaultOpen>
      <PortalShell />
    </SidebarProvider>
  );
}
