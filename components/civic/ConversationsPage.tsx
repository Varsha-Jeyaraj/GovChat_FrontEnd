"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Clock,
  Landmark,
  Loader2,
  MessageSquare,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { ChatSessionSummary } from "@/types/api";
import { civicClient } from "@/api/client";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

function formatRelativeDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getDateBucket(iso: string): "Today" | "Yesterday" | "Earlier" {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Earlier";
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfTarget = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = Math.round(
    (startOfToday.getTime() - startOfTarget.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return "Earlier";
}

export function ConversationsPage() {
  const router = useRouter();
  const [sessions, setSessions] = useState<ChatSessionSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    civicClient
      .listSessions()
      .then((list) => {
        if (active) setSessions(list.filter((s) => s.message_count > 0));
      })
      .catch(() => {
        toast.error("Could not load conversation history.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        (s.pathway_label && s.pathway_label.toLowerCase().includes(q))
    );
  }, [sessions, search]);

  const grouped = useMemo(() => {
    const buckets: Record<"Today" | "Yesterday" | "Earlier", ChatSessionSummary[]> = {
      Today: [],
      Yesterday: [],
      Earlier: [],
    };
    for (const s of filtered) {
      buckets[getDateBucket(s.updated_at)].push(s);
    }
    return buckets;
  }, [filtered]);

  const handleOpenInChat = (sessionId: string) => {
    router.push(`/?session=${encodeURIComponent(sessionId)}`);
  };

  const handleDelete = async (
    e: React.MouseEvent,
    session: ChatSessionSummary
  ) => {
    e.stopPropagation();
    setDeletingId(session.session_id);
    try {
      await civicClient.deleteSession(session.session_id);
      setSessions((prev) =>
        prev.filter((s) => s.session_id !== session.session_id)
      );
      toast.success("Conversation deleted");
    } catch {
      toast.error("Failed to delete conversation");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-background text-on-background flex flex-col">
      {/* Sticky Single-Row Header */}
      <header className="sticky top-0 z-20 bg-surface border-b border-outline-variant h-14 px-3 sm:px-6 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link
            href="/"
            aria-label="Back to Chat"
            className="inline-flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:h-auto sm:px-3 sm:py-1.5 rounded-full border border-outline-variant text-xs font-semibold text-on-surface hover:bg-surface-container shrink-0"
          >
            <ArrowLeft className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Back to Chat</span>
          </Link>

          <div className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-primary text-on-primary flex items-center justify-center border border-accent/60 shrink-0">
              <Landmark className="w-4 h-4 text-accent" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h1 className="font-headline text-sm sm:text-base font-bold text-primary leading-tight truncate">
                All Conversations
              </h1>
              <p className="text-[11px] text-on-surface-variant hidden sm:block">
                LankaCivic • Resume any previous citizen inquiry
              </p>
            </div>
          </div>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-primary text-on-primary hover:bg-secondary text-xs font-semibold transition-colors shrink-0"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>New Chat</span>
        </Link>
      </header>

      <main className="max-w-4xl w-full mx-auto px-3 sm:px-6 py-5 sm:py-7 flex flex-col gap-5 flex-1">
        {/* Search Bar */}
        <div className="relative flex items-center">
          <Search
            className="w-4 h-4 text-on-surface-variant absolute left-3.5 pointer-events-none"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your conversations..."
            className="pl-10 h-11 rounded-full bg-surface text-[16px] sm:text-sm"
          />
        </div>

        {loading ? (
          <div className="flex flex-col gap-5" aria-label="Loading conversations">
            <div className="flex flex-col gap-2.5">
              <Skeleton className="h-3.5 w-24 rounded-md ml-1" />
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="bg-surface border border-outline-variant rounded-xl p-3.5 sm:p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <Skeleton className="w-9 h-9 rounded-lg shrink-0" />
                    <div className="flex-1 flex flex-col gap-2">
                      <Skeleton className="h-4 w-3/5 max-w-[260px]" />
                      <div className="flex items-center gap-2">
                        <Skeleton className="h-3 w-24" />
                        <Skeleton className="h-3 w-20" />
                        <Skeleton className="h-4 w-28 rounded-full" />
                      </div>
                    </div>
                  </div>
                  <Skeleton className="w-9 h-9 rounded-full shrink-0" />
                </div>
              ))}
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-surface border border-outline-variant rounded-2xl p-8 text-center flex flex-col items-center gap-3">
            <MessageSquare
              className="w-8 h-8 text-on-surface-variant"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-base font-semibold text-primary">
                {search.trim()
                  ? "No matching conversations"
                  : "No past conversations yet"}
              </h2>
              <p className="text-xs text-on-surface-variant max-w-sm">
                Start a new inquiry in the chat portal and your conversation
                history will appear here.
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary hover:bg-secondary text-xs font-semibold mt-1"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Start New Chat</span>
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {(["Today", "Yesterday", "Earlier"] as const).map((bucket) => {
              const items = grouped[bucket];
              if (items.length === 0) return null;
              return (
                <section key={bucket} className="flex flex-col gap-2.5">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant px-1">
                    {bucket} ({items.length})
                  </h2>
                  <div className="flex flex-col gap-2">
                    {items.map((sess) => (
                      <div
                        key={sess.session_id}
                        role="button"
                        tabIndex={0}
                        onClick={() => handleOpenInChat(sess.session_id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            handleOpenInChat(sess.session_id);
                          }
                        }}
                        className="group bg-surface border border-outline-variant hover:border-secondary hover:bg-primary-container/30 rounded-xl p-3.5 sm:p-4 flex items-center justify-between gap-3 transition-all cursor-pointer shadow-2xs"
                      >
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <span className="w-9 h-9 rounded-lg bg-primary-container text-primary flex items-center justify-center shrink-0 mt-0.5">
                            <MessageSquare className="w-4 h-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0 flex-1 flex flex-col gap-1">
                            <p className="text-sm font-semibold text-on-surface truncate">
                              {sess.title}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3 h-3" aria-hidden="true" />
                                {formatRelativeDate(sess.updated_at)}
                              </span>
                              <span>•</span>
                              <span>{sess.message_count} messages</span>
                              {sess.pathway_label && (
                                <Badge variant="accent" className="text-[10.5px]">
                                  {sess.pathway_label}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-secondary group-hover:text-primary px-2">
                            <span>Open</span>
                            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </span>
                          <button
                            type="button"
                            disabled={deletingId === sess.session_id}
                            onClick={(e) => void handleDelete(e, sess)}
                            aria-label={`Delete ${sess.title}`}
                            className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:text-error hover:bg-error-container/50 transition-colors cursor-pointer"
                          >
                            {deletingId === sess.session_id ? (
                              <Loader2
                                className="w-4 h-4 animate-spin"
                                aria-hidden="true"
                              />
                            ) : (
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
