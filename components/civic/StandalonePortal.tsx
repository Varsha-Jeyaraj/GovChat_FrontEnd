"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import {
  ChevronRight,
  CircleUserRound,
  History,
  LogOut,
  MessageSquare,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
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
import { ChatSessionSummary, CitizenUser } from "@/types/api";
import {
  CITIZEN_AUTH_EVENT,
  civicClient,
  getStoredCitizenUserRaw,
} from "@/api/client";
import { BrandLogo } from "./BrandLogo";
import { AuthMode, CitizenAuthDialog } from "./CitizenAuthDialog";
import { LankaCivicPlugin, LankaCivicPluginHandle } from "./PluginWidget";

const CHAT_BUCKETS = [
  "Today",
  "Yesterday",
  "Previous 7 Days",
  "Older",
] as const;

type ChatBucket = (typeof CHAT_BUCKETS)[number];

function getChatDateBucket(iso: string): ChatBucket {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Older";
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
  const startOfTarget = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = Math.round(
    (startOfToday.getTime() - startOfTarget.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays <= 7) return "Previous 7 Days";
  return "Older";
}

function subscribeCitizenUser(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(CITIZEN_AUTH_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CITIZEN_AUTH_EVENT, cb);
  };
}

function getCitizenUserSnapshot(): string | null {
  return getStoredCitizenUserRaw();
}

function parseCitizenUser(raw: string | null): CitizenUser | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as CitizenUser;
  } catch {
    return null;
  }
}

function getCitizenUserServerSnapshot(): string | null {
  return null;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function PortalShell() {
  const { open, setOpen, setOpenMobile, isMobile, state } = useSidebar();
  const [sessions, setSessions] = useState<ChatSessionSummary[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState<boolean>(true);
  const [activeSessionId, setActiveSessionId] = useState<string>("");
  const pluginRef = useRef<LankaCivicPluginHandle>(null);

  const rawUser = useSyncExternalStore(
    subscribeCitizenUser,
    getCitizenUserSnapshot,
    getCitizenUserServerSnapshot
  );
  const citizenUser = parseCitizenUser(rawUser);
  const citizenId = citizenUser?.id ?? null;

  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("signin");
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const refreshSessions = useCallback(() => {
    civicClient
      .listSessions()
      .then((list) => setSessions(list))
      .catch(() => {})
      .finally(() => setSessionsLoading(false));
  }, []);

  // Reload the history whenever the signed-in account changes (sign in, sign out, expiry).
  useEffect(() => {
    refreshSessions();
  }, [refreshSessions, citizenId]);

  // Re-validate a stored sign-in once on load; an expired token signs the user out.
  useEffect(() => {
    civicClient.refreshCitizen().catch(() => {});
  }, []);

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

  const openAuthModal = (mode: AuthMode) => {
    setAuthMode(mode);
    if (isMobile) {
      setOpenMobile(false);
    }
    setLoginModalOpen(true);
  };

  const handleCitizenLogout = () => {
    civicClient.citizenLogout();
    // The open conversation belongs to the account now: start a fresh anonymous chat.
    pluginRef.current?.resetChat();
    setActiveSessionId("");
    setLogoutConfirmOpen(false);
    toast.success("Signed out");
  };

  const nonEmptySessions = sessions.filter((s) => s.message_count > 0);
  const isCollapsedIcons = state === "collapsed" && !isMobile;

  const groupedSessions: Record<ChatBucket, ChatSessionSummary[]> = {
    Today: [],
    Yesterday: [],
    "Previous 7 Days": [],
    Older: [],
  };
  for (const s of nonEmptySessions) {
    groupedSessions[getChatDateBucket(s.updated_at)].push(s);
  }

  return (
    <>
      <Sidebar collapsible="icon" variant="sidebar">
        {/* Sticky Top Brand & New Chat */}
        <SidebarHeader className="border-b border-sidebar-border/70">
          <div className="flex items-center justify-between gap-2 group-data-[collapsible=icon]:justify-center">
            <button
              type="button"
              onClick={triggerNewChat}
              title="GovCompass LK — New chat"
              className="flex items-center gap-2.5 text-left cursor-pointer min-w-0"
            >
              <BrandLogo size="md" />
              <div className="flex flex-col min-w-0 group-data-[collapsible=icon]:hidden">
                <span className="font-headline text-base font-bold text-primary leading-tight truncate">
                  GovCompass LK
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

        {/* Scrollable Navigation Middle: Full-Height Chats */}
        <SidebarContent>
          {/* Icon-collapsed quick shortcut to Recent / All Chats */}
          {isCollapsedIcons && (
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      tooltip="Recent Chats"
                      render={
                        <Link
                          href="/conversations"
                          onClick={() => setOpenMobile(false)}
                        />
                      }
                    >
                      <History className="text-secondary" aria-hidden="true" />
                      <span>Recent Chats</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )}

          {/* Full-Height Chats List Grouped by Date */}
          <SidebarGroup className="flex-1 group-data-[collapsible=icon]:hidden">
            <SidebarGroupLabel>Chats</SidebarGroupLabel>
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
            <SidebarGroupContent className="flex flex-col gap-3">
              {sessionsLoading ? (
                <SidebarMenu>
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <SidebarMenuItem key={idx}>
                      <SidebarMenuSkeleton />
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              ) : nonEmptySessions.length === 0 ? (
                <p className="px-2.5 py-2.5 rounded-xl bg-surface-container-low/70 border border-dashed border-outline-variant text-xs text-on-surface-variant">
                  No chats yet. Start a conversation to see your history here.
                </p>
              ) : (
                CHAT_BUCKETS.map((bucket) => {
                  const bucketItems = groupedSessions[bucket];
                  if (bucketItems.length === 0) return null;
                  return (
                    <div key={bucket} className="flex flex-col gap-1">
                      <span className="px-2 pt-1 text-[11px] font-medium text-on-surface-variant/85">
                        {bucket}
                      </span>
                      <SidebarMenu>
                        {bucketItems.map((sess) => {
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
                    </div>
                  );
                })
              )}
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarSeparator />

        {/* Sticky Bottom Account / Auth Card */}
        <SidebarFooter>
          {citizenUser ? (
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-surface-container-low/90 border border-outline-variant shadow-2xs group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:shadow-none group-data-[collapsible=icon]:justify-center">
              <TooltipPrimitive.Root>
                <TooltipPrimitive.Trigger asChild>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-primary text-on-primary ring-2 ring-accent/45 flex items-center justify-center text-xs font-bold shrink-0">
                      {getInitials(citizenUser.name)}
                    </div>
                    <div className="flex flex-col min-w-0 group-data-[collapsible=icon]:hidden">
                      <span className="text-[13px] font-semibold text-on-surface truncate leading-tight">
                        {citizenUser.name}
                      </span>
                      <span className="text-[11px] text-on-surface-variant truncate">
                        {citizenUser.email}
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
                      {citizenUser.name}
                    </TooltipPrimitive.Content>
                  </TooltipPrimitive.Portal>
                )}
              </TooltipPrimitive.Root>

              <button
                type="button"
                onClick={() => setLogoutConfirmOpen(true)}
                aria-label="Sign out"
                title="Sign out"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-semibold text-on-surface-variant hover:bg-error-container/60 hover:text-error transition-colors cursor-pointer shrink-0 group-data-[collapsible=icon]:hidden"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <TooltipPrimitive.Root>
              <TooltipPrimitive.Trigger asChild>
                <button
                  type="button"
                  onClick={() => openAuthModal("signin")}
                  aria-label="Sign in or Sign up"
                  className="w-full flex items-center justify-between gap-2.5 p-2 rounded-xl bg-surface-container-low hover:bg-primary-container/55 border border-outline-variant text-left transition-colors cursor-pointer group-data-[collapsible=icon]:w-9 group-data-[collapsible=icon]:h-9 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:bg-transparent"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded-full bg-primary text-accent border border-accent/50 flex items-center justify-center shrink-0">
                      <CircleUserRound
                        className="w-[18px] h-[18px]"
                        aria-hidden="true"
                      />
                    </span>
                    <div className="flex flex-col min-w-0 group-data-[collapsible=icon]:hidden">
                      <span className="text-[13px] font-semibold text-on-surface truncate leading-tight">
                        Sign in
                      </span>
                      <span className="text-[11px] text-on-surface-variant truncate">
                        Save &amp; sync your chats
                      </span>
                    </div>
                  </div>
                  <ChevronRight
                    className="w-4 h-4 text-on-surface-variant shrink-0 group-data-[collapsible=icon]:hidden"
                    aria-hidden="true"
                  />
                </button>
              </TooltipPrimitive.Trigger>
              {isCollapsedIcons && (
                <TooltipPrimitive.Portal>
                  <TooltipPrimitive.Content
                    side="right"
                    sideOffset={8}
                    className="z-50 rounded-lg bg-primary text-on-primary px-2.5 py-1 text-xs font-semibold shadow-md"
                  >
                    Sign in
                  </TooltipPrimitive.Content>
                </TooltipPrimitive.Portal>
              )}
            </TooltipPrimitive.Root>
          )}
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
          onSessionActivity={(sid) => {
            setActiveSessionId(sid);
            refreshSessions();
          }}
        />
      </SidebarInset>

      {/* Citizen Sign In / Sign Up Dialog */}
      <CitizenAuthDialog
        open={loginModalOpen}
        mode={authMode}
        onOpenChange={setLoginModalOpen}
        onModeChange={setAuthMode}
      />

      {/* Sign Out Confirmation Dialog */}
      <Dialog open={logoutConfirmOpen} onOpenChange={setLogoutConfirmOpen}>
        <DialogContent className="max-w-[380px] rounded-3xl p-6 border-outline-variant bg-surface shadow-[0_24px_64px_-16px_rgba(23,37,84,0.26)]">
          <DialogHeader className="items-center text-center gap-2.5">
            <span className="w-11 h-11 rounded-full bg-error-container text-error flex items-center justify-center">
              <LogOut className="w-5 h-5" aria-hidden="true" />
            </span>
            <DialogTitle className="font-headline text-lg font-bold text-primary text-center">
              Sign out of GovCompass LK?
            </DialogTitle>
            <DialogDescription className="text-xs text-on-surface-variant text-center leading-relaxed">
              {citizenUser
                ? `Signed in as ${citizenUser.email}. Your saved chats stay safe in your account, and a fresh guest chat will start here.`
                : "Your saved chats stay safe in your account."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-2.5 mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setLogoutConfirmOpen(false)}
              className="h-10 rounded-full"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleCitizenLogout}
              className="h-10 rounded-full"
            >
              Sign out
            </Button>
          </div>
        </DialogContent>
      </Dialog>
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
