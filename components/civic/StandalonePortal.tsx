"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import {
  Eye,
  EyeOff,
  History,
  LogIn,
  LogOut,
  MessageSquare,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  const [authMode, setAuthMode] = useState<"signin" | "register">("signin");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [loginName, setLoginName] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);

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

  const resetLoginForm = () => {
    setLoginName("");
    setLoginEmail("");
    setLoginPassword("");
    setShowLoginPassword(false);
    setAuthError(null);
    setAuthSubmitting(false);
  };

  const openLoginModal = (mode: "signin" | "register" = "signin") => {
    resetLoginForm();
    setAuthMode(mode);
    setLoginModalOpen(true);
  };

  const switchAuthMode = () => {
    setAuthError(null);
    setAuthMode((m) => (m === "signin" ? "register" : "signin"));
  };

  const handleCitizenLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authSubmitting) return;
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      const email = loginEmail.trim();
      if (authMode === "register") {
        if (loginPassword.length < 8) {
          throw new Error("Password must be at least 8 characters.");
        }
        await civicClient.citizenRegister({
          name: loginName.trim(),
          email,
          password: loginPassword,
        });
      } else {
        await civicClient.citizenLogin({ email, password: loginPassword });
      }
      setLoginModalOpen(false);
      resetLoginForm();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : "Could not sign in. Please try again."
      );
      setAuthSubmitting(false);
    }
  };

  const handleCitizenLogout = () => {
    civicClient.citizenLogout();
    // The open conversation belongs to the account now: start a fresh anonymous chat.
    pluginRef.current?.resetChat();
    setActiveSessionId("");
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

        {/* Scrollable Navigation Middle: Recent Chats Only */}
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

        {/* Sticky Bottom Login / Account */}
        <SidebarFooter>
          {citizenUser ? (
            <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-surface-container-low border border-outline-variant group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:justify-center">
              <TooltipPrimitive.Root>
                <TooltipPrimitive.Trigger asChild>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center text-xs font-bold shrink-0">
                      {getInitials(citizenUser.name)}
                    </div>
                    <div className="flex flex-col min-w-0 group-data-[collapsible=icon]:hidden">
                      <span className="text-[13px] font-semibold text-on-surface truncate">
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
                onClick={handleCitizenLogout}
                aria-label="Sign out"
                title="Sign out"
                className="w-7 h-7 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-error transition-colors cursor-pointer shrink-0 group-data-[collapsible=icon]:hidden"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <TooltipPrimitive.Root>
              <TooltipPrimitive.Trigger asChild>
                <button
                  type="button"
                  onClick={() => openLoginModal("signin")}
                  aria-label="Login"
                  className="w-full flex items-center gap-2.5 p-2 rounded-xl bg-surface-container-low hover:bg-primary-container/60 border border-outline-variant text-left transition-colors cursor-pointer group-data-[collapsible=icon]:w-9 group-data-[collapsible=icon]:h-9 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:bg-transparent"
                >
                  <span className="w-8 h-8 rounded-full bg-primary-container text-primary flex items-center justify-center shrink-0">
                    <LogIn className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col min-w-0 group-data-[collapsible=icon]:hidden">
                    <span className="text-[13px] font-semibold text-primary truncate">
                      Login
                    </span>
                    <span className="text-[11px] text-on-surface-variant truncate">
                      Save &amp; sync your inquiries
                    </span>
                  </div>
                </button>
              </TooltipPrimitive.Trigger>
              {isCollapsedIcons && (
                <TooltipPrimitive.Portal>
                  <TooltipPrimitive.Content
                    side="right"
                    sideOffset={8}
                    className="z-50 rounded-lg bg-primary text-on-primary px-2.5 py-1 text-xs font-semibold shadow-md"
                  >
                    Login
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
          language="en"
          sidebarOpenDesktop={open}
          onExpandDesktopSidebar={() => setOpen(true)}
          onOpenMobileDrawer={() => setOpenMobile(true)}
          onSessionActivity={(sid) => {
            setActiveSessionId(sid);
            refreshSessions();
          }}
        />
      </SidebarInset>

      {/* Citizen Login Dialog */}
      <Dialog open={loginModalOpen} onOpenChange={setLoginModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-2.5 mb-1">
              <BrandLogo size="sm" />
              <DialogTitle>
                {authMode === "signin"
                  ? "Sign in to GovCompass LK"
                  : "Create your GovCompass LK account"}
              </DialogTitle>
            </div>
            <DialogDescription>
              {authMode === "signin"
                ? "Sign in to keep track of your public service inquiries on any device."
                : "Your conversations in this browser will be saved to your new account."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCitizenLogin} className="flex flex-col gap-3.5 mt-2">
            {authError && (
              <p
                role="alert"
                className="px-3 py-2 rounded-lg bg-error-container text-on-error-container text-xs font-medium"
              >
                {authError}
              </p>
            )}

            {authMode === "register" && (
              <label className="flex flex-col gap-1.5 text-xs">
                <span className="font-semibold text-on-surface">Full Name</span>
                <Input
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="e.g. Nimali Perera"
                  value={loginName}
                  onChange={(e) => setLoginName(e.target.value)}
                />
              </label>
            )}

            <label className="flex flex-col gap-1.5 text-xs">
              <span className="font-semibold text-on-surface">Email</span>
              <Input
                type="email"
                required
                autoComplete="email"
                placeholder="e.g. nimali@example.lk"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs">
              <span className="font-semibold text-on-surface">Password</span>
              <div className="relative flex items-center">
                <Input
                  type={showLoginPassword ? "text" : "password"}
                  required
                  minLength={authMode === "register" ? 8 : undefined}
                  autoComplete={
                    authMode === "register" ? "new-password" : "current-password"
                  }
                  placeholder={
                    authMode === "register"
                      ? "At least 8 characters"
                      : "Enter your password"
                  }
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword((prev) => !prev)}
                  aria-label={
                    showLoginPassword ? "Hide password" : "Show password"
                  }
                  title={showLoginPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 w-7 h-7 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer"
                >
                  {showLoginPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </label>

            <div className="flex items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={switchAuthMode}
                className="text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                {authMode === "signin"
                  ? "New here? Create an account"
                  : "Have an account? Sign in"}
              </button>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setLoginModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={authSubmitting}>
                  {authSubmitting
                    ? authMode === "signin"
                      ? "Signing in..."
                      : "Creating account..."
                    : authMode === "signin"
                      ? "Sign in"
                      : "Create account"}
                </Button>
              </div>
            </div>
          </form>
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
