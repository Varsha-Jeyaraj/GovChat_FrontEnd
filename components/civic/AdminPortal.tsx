"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  FileUp,
  FlaskConical,
  Globe,
  History,
  Loader2,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import {
  FactChangelogEntry,
  KnowledgeSource,
  SyncStatusResponse,
} from "@/types/api";
import { ADMIN_SESSION_EXPIRED_EVENT, civicClient } from "@/api/client";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { BrandLogo } from "./BrandLogo";
import { EvalLabTab } from "./EvalLabTab";

type AdminTab = "ingest" | "sources" | "sync" | "eval";

const DOMAIN_PRESETS = [
  "death_process",
  "passport",
  "driving_licence",
  "nic_services",
  "education",
  "agriculture",
  "health",
  "general",
];

const ADMIN_TOKEN_KEY = "lankacivic_admin_jwt";
const ADMIN_AUTH_EVENT = "lankacivic-admin-auth";

function subscribeAdminToken(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(ADMIN_AUTH_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(ADMIN_AUTH_EVENT, cb);
  };
}

function getAdminTokenSnapshot() {
  return window.sessionStorage.getItem(ADMIN_TOKEN_KEY);
}

function getAdminTokenServerSnapshot() {
  return null;
}

export function AdminPortal() {
  const token = useSyncExternalStore(
    subscribeAdminToken,
    getAdminTokenSnapshot,
    getAdminTokenServerSnapshot
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>("ingest");
  const [sources, setSources] = useState<KnowledgeSource[]>([]);
  const [syncStatus, setSyncStatus] = useState<SyncStatusResponse | null>(null);
  const [changelog, setChangelog] = useState<FactChangelogEntry[]>([]);

  // Ingest URL state
  const [urlInput, setUrlInput] = useState("");
  const [urlTitle, setUrlTitle] = useState("");
  const [urlDepartment, setUrlDepartment] = useState("");
  const [domainChoice, setDomainChoice] = useState("general");
  const [customDomain, setCustomDomain] = useState("");
  const [urlLang, setUrlLang] = useState<"en" | "si" | "ta">("en");
  const [urlDocType, setUrlDocType] = useState<"html" | "pdf">("html");
  const [urlEffectiveFrom, setUrlEffectiveFrom] = useState("");
  const [isCrawling, setIsCrawling] = useState(false);

  // Upload Doc state
  const [docFile, setDocFile] = useState<File | null>(null);
  const [docTitle, setDocTitle] = useState("");
  const [docDepartment, setDocDepartment] = useState("");
  const [docDomain, setDocDomain] = useState("general");
  const [docLang, setDocLang] = useState<"en" | "si" | "ta">("en");
  const [effectiveFrom, setEffectiveFrom] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const [toast, setToast] = useState<string | null>(null);

  // Filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [domainFilter, setDomainFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isSyncing, setIsSyncing] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [loadedForToken, setLoadedForToken] = useState<string | null>(null);
  const isLoadingData = Boolean(token) && loadedForToken !== token;

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    Promise.all([
      civicClient.getAdminSources(),
      civicClient.getSyncStatus(),
      civicClient.getChangelog(),
    ])
      .then(([srcList, sync, log]) => {
        if (cancelled) return;
        setSources(srcList);
        setSyncStatus(sync);
        setChangelog(log);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadedForToken(token);
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  // An admin call got 401 (token expired): the client already cleared the token, so the login
  // screen is shown; explain why.
  useEffect(() => {
    const onExpired = () =>
      setLoginError("Your admin session has expired. Please log in again.");
    window.addEventListener(ADMIN_SESSION_EXPIRED_EVENT, onExpired);
    return () =>
      window.removeEventListener(ADMIN_SESSION_EXPIRED_EVENT, onExpired);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setIsLoggingIn(true);
    try {
      const res = await civicClient.adminLogin({ email, password });
      window.sessionStorage.setItem(ADMIN_TOKEN_KEY, res.access_token);
      window.dispatchEvent(new Event(ADMIN_AUTH_EVENT));
    } catch (err) {
      setLoginError(
        err instanceof Error ? err.message : "401 Unauthorized: Invalid login"
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    window.dispatchEvent(new Event(ADMIN_AUTH_EVENT));
    setLogoutConfirmOpen(false);
  };

  const handleAddUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim() || !urlTitle.trim()) return;
    setIsCrawling(true);
    const resolvedDomain =
      domainChoice === "custom" ? customDomain.trim() || "general" : domainChoice;
    try {
      const created = await civicClient.addAdminUrl({
        url: urlInput.trim(),
        title: urlTitle.trim(),
        department: urlDepartment.trim() || "Government of Sri Lanka",
        domain: resolvedDomain,
        language: urlLang,
        doc_type: urlDocType,
        effective_from: urlEffectiveFrom || undefined,
      });
      setSources((prev) => [created, ...prev]);
      showToast(`Indexed "${created.title}" under domain "${created.domain}"`);
      setUrlInput("");
      setUrlTitle("");
      setUrlDepartment("");
      setCustomDomain("");
      setUrlEffectiveFrom("");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to add URL");
    } finally {
      setIsCrawling(false);
    }
  };

  const handleUploadDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docFile) return;
    const resolvedTitle =
      docTitle.trim() || docFile.name.replace(/\.[^/.]+$/, "");
    setIsUploading(true);
    try {
      const created = await civicClient.uploadAdminDoc({
        file: docFile,
        title: resolvedTitle,
        department: docDepartment.trim() || "Government of Sri Lanka",
        domain: docDomain,
        language: docLang,
        effective_from: effectiveFrom || undefined,
      });
      setSources((prev) => [created, ...prev]);
      showToast(`Uploaded & indexed "${created.title}"`);
      setDocFile(null);
      setDocTitle("");
      setDocDepartment("");
      setEffectiveFrom("");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to upload document");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteSource = async (id: string) => {
    await civicClient.deleteAdminSource(id);
    setSources((prev) => prev.filter((s) => s.id !== id));
    showToast("Source deactivated and removed from active index.");
  };

  const handleTriggerSync = async () => {
    setIsSyncing(true);
    try {
      const nextStatus = await civicClient.triggerSync();
      const nextLog = await civicClient.getChangelog();
      setSyncStatus(nextStatus);
      setChangelog(nextLog);
      showToast("Weekday Fact-Diff sync completed.");
    } finally {
      setIsSyncing(false);
    }
  };

  const filteredSources = useMemo(() => {
    return sources.filter((s) => {
      const target = `${s.title} ${s.url || ""} ${s.filename || ""}`.toLowerCase();
      const matchesSearch =
        !searchTerm.trim() ||
        target.includes(searchTerm.toLowerCase()) ||
        s.domain.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesDomain =
        domainFilter === "all" || s.domain === domainFilter;
      const matchesStatus =
        statusFilter === "all" || s.status === statusFilter;
      return matchesSearch && matchesDomain && matchesStatus;
    });
  }, [sources, searchTerm, domainFilter, statusFilter]);

  if (!token) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-surface border border-outline-variant rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <BrandLogo size="lg" />
              <div>
                <h1 className="font-headline text-lg font-bold text-primary">
                  GovCompass LK Admin Portal
                </h1>
                <p className="text-xs text-on-surface-variant">
                  Protected Knowledge &amp; Sync Manager
                </p>
              </div>
            </div>
            <Lock className="w-5 h-5 text-accent" aria-hidden="true" />
          </div>

          {loginError && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-error-container text-on-error-container text-xs font-medium"
            >
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="font-semibold text-on-surface">Admin Email</span>
              <Input
                type="email"
                required
                autoComplete="email"
                placeholder="admin@example.lk"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs">
              <span className="font-semibold text-on-surface">Password</span>
              <div className="relative flex items-center">
                <Input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="Enter admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 w-7 h-7 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </label>

            <Button type="submit" disabled={isLoggingIn} className="w-full">
              {isLoggingIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign In with JWT</span>
              )}
            </Button>
          </form>

          <div className="pt-3 border-t border-outline-variant flex items-center justify-between text-xs">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-secondary hover:text-primary font-semibold"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Citizen Assistant</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-20 bg-surface border-b border-outline-variant px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link
            href="/"
            aria-label="Back to Citizen Chat"
            className="inline-flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:h-auto sm:px-3 sm:py-1.5 rounded-full border border-outline-variant text-xs font-semibold text-on-surface hover:bg-surface-container shrink-0"
          >
            <ArrowLeft className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Citizen Chat</span>
          </Link>
          <div className="flex items-center gap-2 min-w-0">
            <BrandLogo size="sm" className="w-8 h-8" />
            <div className="min-w-0">
              <h1 className="font-headline text-sm sm:text-base font-bold text-primary leading-tight truncate">
                GovCompass LK Admin
              </h1>
              <p className="text-[11px] text-on-surface-variant hidden sm:block truncate">
                Government Source Ingestion &amp; Mon–Fri Fact Sync
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {syncStatus?.schedule && (
            <Badge variant="success" className="hidden md:inline-flex">
              <CalendarCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Auto-Sync: {syncStatus.schedule}</span>
            </Badge>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setLogoutConfirmOpen(true)}
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto p-4 sm:p-6 flex flex-col gap-5 flex-1">
        {toast && (
          <div className="p-3 rounded-xl bg-success-container text-on-success-container border border-success/30 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{toast}</span>
          </div>
        )}

        {/* 3 Admin Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-outline-variant pb-3">
          <button
            type="button"
            onClick={() => setActiveTab("ingest")}
            className={cn(
              "inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer",
              activeTab === "ingest"
                ? "bg-primary text-on-primary"
                : "bg-surface border border-outline-variant text-on-surface hover:bg-surface-container"
            )}
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add URL / Upload Doc</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("sources")}
            className={cn(
              "inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer",
              activeTab === "sources"
                ? "bg-primary text-on-primary"
                : "bg-surface border border-outline-variant text-on-surface hover:bg-surface-container"
            )}
          >
            <Database className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Indexed Sources ({sources.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("sync")}
            className={cn(
              "inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer",
              activeTab === "sync"
                ? "bg-primary text-on-primary"
                : "bg-surface border border-outline-variant text-on-surface hover:bg-surface-container"
            )}
          >
            <History className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Weekday Sync &amp; Fact Changelog</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("eval")}
            className={cn(
              "inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer",
              activeTab === "eval"
                ? "bg-primary text-on-primary"
                : "bg-surface border border-outline-variant text-on-surface hover:bg-surface-container"
            )}
          >
            <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Eval Lab</span>
          </button>
        </div>

        {/* Tab 1: Add URL / Upload Doc */}
        {activeTab === "ingest" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Add .gov.lk URL */}
            <form
              onSubmit={handleAddUrl}
              className="bg-surface border border-outline-variant rounded-2xl p-5 flex flex-col gap-3.5 shadow-xs"
            >
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-secondary" aria-hidden="true" />
                <div>
                  <h2 className="font-headline text-base font-bold text-primary">
                    Add Government URL
                  </h2>
                  <p className="text-xs text-on-surface-variant">
                    Expand backend RAG into new domains (e.g., Passport, NIC,
                    Education).
                  </p>
                </div>
              </div>

              <label className="flex flex-col gap-1 text-xs">
                <span className="font-semibold text-on-surface">
                  Official URL (.gov.lk / .ac.lk)
                </span>
                <Input
                  type="url"
                  required
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://www.immigration.gov.lk/passport"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1 text-xs">
                  <span className="font-semibold text-on-surface">
                    Source Title *
                  </span>
                  <Input
                    required
                    value={urlTitle}
                    onChange={(e) => setUrlTitle(e.target.value)}
                    placeholder="e.g., Passport Renewal Guide"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs">
                  <span className="font-semibold text-on-surface">
                    Department / Ministry
                  </span>
                  <Input
                    value={urlDepartment}
                    onChange={(e) => setUrlDepartment(e.target.value)}
                    placeholder="e.g., Department of Immigration"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1 text-xs">
                  <span className="font-semibold text-on-surface">Domain</span>
                  <select
                    value={domainChoice}
                    onChange={(e) => setDomainChoice(e.target.value)}
                    className="h-9 rounded-lg border border-outline-variant bg-surface-container-low px-3 text-xs text-on-surface"
                  >
                    {DOMAIN_PRESETS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                    <option value="custom">Custom domain...</option>
                  </select>
                </label>

                {domainChoice === "custom" ? (
                  <label className="flex flex-col gap-1 text-xs">
                    <span className="font-semibold text-on-surface">
                      Custom Domain Slug
                    </span>
                    <Input
                      value={customDomain}
                      onChange={(e) => setCustomDomain(e.target.value)}
                      placeholder="e.g., land_registry"
                    />
                  </label>
                ) : (
                  <label className="flex flex-col gap-1 text-xs">
                    <span className="font-semibold text-on-surface">
                      Language &amp; Type
                    </span>
                    <div className="flex gap-2">
                      <select
                        value={urlLang}
                        onChange={(e) =>
                          setUrlLang(e.target.value as "en" | "si" | "ta")
                        }
                        className="h-9 flex-1 rounded-lg border border-outline-variant bg-surface-container-low px-2 text-xs text-on-surface"
                      >
                        <option value="en">EN</option>
                        <option value="si">සිං</option>
                        <option value="ta">தமி</option>
                      </select>
                      <select
                        value={urlDocType}
                        onChange={(e) =>
                          setUrlDocType(e.target.value as "html" | "pdf")
                        }
                        className="h-9 flex-1 rounded-lg border border-outline-variant bg-surface-container-low px-2 text-xs text-on-surface"
                      >
                        <option value="html">HTML</option>
                        <option value="pdf">PDF</option>
                      </select>
                    </div>
                  </label>
                )}
              </div>

              <label className="flex flex-col gap-1 text-xs">
                <span className="font-semibold text-on-surface">
                  Effective From Date
                </span>
                <Input
                  type="date"
                  value={urlEffectiveFrom}
                  onChange={(e) => setUrlEffectiveFrom(e.target.value)}
                />
              </label>

              <Button type="submit" disabled={isCrawling} className="mt-auto">
                {isCrawling ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Crawling &amp; Indexing...</span>
                  </>
                ) : (
                  <span>Ingest &amp; Index Now</span>
                )}
              </Button>
            </form>

            {/* Upload Gazette PDF / DOCX */}
            <form
              onSubmit={handleUploadDoc}
              className="bg-surface border border-outline-variant rounded-2xl p-5 flex flex-col gap-3.5 shadow-xs"
            >
              <div className="flex items-center gap-2">
                <FileUp className="w-5 h-5 text-accent" aria-hidden="true" />
                <div>
                  <h2 className="font-headline text-base font-bold text-primary">
                    Upload Gazette PDF / Circular
                  </h2>
                  <p className="text-xs text-on-surface-variant">
                    Upload official PDF/DOCX documents with title &amp;
                    effective date tagging.
                  </p>
                </div>
              </div>

              <label className="border-2 border-dashed border-outline-variant hover:border-secondary rounded-xl p-4 text-center cursor-pointer bg-surface-container-low transition-colors">
                <input
                  type="file"
                  accept=".pdf,.docx,.md,.txt"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null;
                    setDocFile(f);
                    if (f && !docTitle) {
                      setDocTitle(f.name.replace(/\.[^/.]+$/, ""));
                    }
                  }}
                />
                <FileUp
                  className="w-6 h-6 text-secondary mx-auto mb-1"
                  aria-hidden="true"
                />
                <p className="text-xs font-semibold text-on-surface">
                  {docFile
                    ? docFile.name
                    : "Click to select official Gazette PDF or DOCX"}
                </p>
                <p className="text-[11px] text-on-surface-variant mt-0.5">
                  Automatically parsed &amp; chunked for Hybrid RAG
                </p>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1 text-xs">
                  <span className="font-semibold text-on-surface">
                    Document Title *
                  </span>
                  <Input
                    required
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    placeholder="e.g., RGD Form CR2 Circular"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs">
                  <span className="font-semibold text-on-surface">
                    Department
                  </span>
                  <Input
                    value={docDepartment}
                    onChange={(e) => setDocDepartment(e.target.value)}
                    placeholder="e.g., Registrar General's Department"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <label className="flex flex-col gap-1 text-xs">
                  <span className="font-semibold">Domain</span>
                  <select
                    value={docDomain}
                    onChange={(e) => setDocDomain(e.target.value)}
                    className="h-9 rounded-lg border border-outline-variant bg-surface-container-low px-2 text-xs"
                  >
                    {DOMAIN_PRESETS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1 text-xs">
                  <span className="font-semibold">Language</span>
                  <select
                    value={docLang}
                    onChange={(e) =>
                      setDocLang(e.target.value as "en" | "si" | "ta")
                    }
                    className="h-9 rounded-lg border border-outline-variant bg-surface-container-low px-2 text-xs"
                  >
                    <option value="en">EN</option>
                    <option value="si">සිං</option>
                    <option value="ta">தமி</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1 text-xs">
                  <span className="font-semibold">Effective From</span>
                  <Input
                    type="date"
                    value={effectiveFrom}
                    onChange={(e) => setEffectiveFrom(e.target.value)}
                  />
                </label>
              </div>

              <Button
                type="submit"
                disabled={!docFile || isUploading}
                className="mt-auto"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Parsing &amp; Indexing...</span>
                  </>
                ) : (
                  <span>Upload &amp; Index Document</span>
                )}
              </Button>
            </form>
          </div>
        )}

        {/* Tab 2: Indexed Sources Table */}
        {activeTab === "sources" && (
          <div className="bg-surface border border-outline-variant rounded-2xl p-4 sm:p-5 flex flex-col gap-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search
                  className="w-4 h-4 text-on-surface-variant absolute left-3 top-2.5"
                  aria-hidden="true"
                />
                <Input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Filter by title, URL, filename, or domain..."
                  className="pl-9"
                />
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={domainFilter}
                  onChange={(e) => setDomainFilter(e.target.value)}
                  className="h-9 rounded-lg border border-outline-variant bg-surface-container-low px-3 text-xs"
                >
                  <option value="all">All Domains</option>
                  {DOMAIN_PRESETS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-9 rounded-lg border border-outline-variant bg-surface-container-low px-3 text-xs"
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="superseded">Superseded</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-outline-variant">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-surface-container text-on-surface">
                  <tr>
                    <th className="px-3.5 py-2.5 font-semibold">Title &amp; Source</th>
                    <th className="px-3.5 py-2.5 font-semibold">Domain</th>
                    <th className="px-3.5 py-2.5 font-semibold">Lang / Type</th>
                    <th className="px-3.5 py-2.5 font-semibold">Status</th>
                    <th className="px-3.5 py-2.5 font-semibold">Chunks</th>
                    <th className="px-3.5 py-2.5 font-semibold text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {isLoadingData ? (
                    Array.from({ length: 4 }).map((_, idx) => (
                      <tr key={idx}>
                        <td className="px-3.5 py-3">
                          <div className="flex flex-col gap-1.5">
                            <Skeleton className="h-3.5 w-48" />
                            <Skeleton className="h-3 w-36" />
                          </div>
                        </td>
                        <td className="px-3.5 py-3">
                          <Skeleton className="h-3.5 w-24" />
                        </td>
                        <td className="px-3.5 py-3">
                          <Skeleton className="h-3.5 w-16" />
                        </td>
                        <td className="px-3.5 py-3">
                          <Skeleton className="h-5 w-16 rounded-full" />
                        </td>
                        <td className="px-3.5 py-3">
                          <Skeleton className="h-3.5 w-8" />
                        </td>
                        <td className="px-3.5 py-3 text-right">
                          <Skeleton className="h-7 w-7 rounded-full ml-auto" />
                        </td>
                      </tr>
                    ))
                  ) : (
                    filteredSources.map((src) => (
                      <tr key={src.id} className="hover:bg-surface-container-low">
                        <td className="px-3.5 py-3 max-w-xs">
                          <p className="font-semibold text-on-surface truncate">
                            {src.title}
                          </p>
                          <p className="font-mono text-[11px] text-on-surface-variant truncate">
                            {src.url || src.filename}
                          </p>
                        </td>
                        <td className="px-3.5 py-3 font-mono text-primary">
                          {src.domain}
                        </td>
                        <td className="px-3.5 py-3 uppercase font-mono">
                          {src.language} • {src.doc_type}
                        </td>
                        <td className="px-3.5 py-3">
                          <Badge
                            variant={
                              src.status === "active" ? "success" : "warning"
                            }
                          >
                            {src.status}
                          </Badge>
                        </td>
                        <td className="px-3.5 py-3 font-mono tabular-nums">
                          {src.chunk_count}
                        </td>
                        <td className="px-3.5 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteSource(src.id)}
                            aria-label={`Delete ${src.title}`}
                            className="p-1.5 rounded-full text-on-surface-variant hover:text-error hover:bg-error-container/40 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Weekday Sync & Fact Changelog */}
        {activeTab === "sync" && (
          <div className="flex flex-col gap-5">
            <div className="bg-surface border border-outline-variant rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <CalendarCheck
                    className="w-5 h-5 text-success"
                    aria-hidden="true"
                  />
                  <h2 className="font-headline text-base font-bold text-primary">
                    Weekday-Only Knowledge Sync
                  </h2>
                </div>
                <p className="text-xs text-on-surface-variant">
                  Schedule:{" "}
                  <strong>
                    {syncStatus?.schedule ||
                      "Mon-Fri 02:00 Asia/Colombo (Weekends Skipped)"}
                  </strong>
                </p>
                {syncStatus && (
                  <p className="font-mono text-[11px] text-on-surface-variant">
                    Last Run: {syncStatus.last_run_at || "Never"} • Next Run:{" "}
                    {syncStatus.next_run_at} • Checked:{" "}
                    {syncStatus.docs_checked} docs
                  </p>
                )}
              </div>

              <Button
                type="button"
                disabled={isSyncing}
                onClick={handleTriggerSync}
              >
                <RefreshCw
                  className={cn("w-4 h-4", isSyncing && "animate-spin")}
                  aria-hidden="true"
                />
                <span>
                  {isSyncing ? "Running Fact-Diff..." : "Run Fact-Check Sync Now"}
                </span>
              </Button>
            </div>

            <div className="bg-surface border border-outline-variant rounded-2xl p-5 flex flex-col gap-3 shadow-xs">
              <h3 className="text-sm font-semibold text-on-surface">
                Fact Changelog (Old Fact → New Fact)
              </h3>
              <div className="flex flex-col gap-2.5">
                {isLoadingData
                  ? Array.from({ length: 3 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant flex items-start justify-between gap-3"
                      >
                        <div className="flex flex-col gap-2 flex-1">
                          <div className="flex items-center gap-2">
                            <Skeleton className="h-5 w-24 rounded-full" />
                            <Skeleton className="h-5 w-28 rounded-full" />
                          </div>
                          <Skeleton className="h-4 w-3/4" />
                        </div>
                        <Skeleton className="h-3.5 w-24 shrink-0" />
                      </div>
                    ))
                  : changelog.map((entry) => (
                      <div
                        key={entry.id}
                        className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant flex flex-wrap items-start justify-between gap-2"
                      >
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2">
                            <Badge variant="default" className="font-mono">
                              {entry.domain}
                            </Badge>
                            <Badge variant="warning">
                              Old version: {entry.old_version_status}
                            </Badge>
                          </div>
                          <p className="text-xs sm:text-[13px] font-medium text-on-surface mt-0.5">
                            {entry.summary}
                          </p>
                        </div>
                        <span className="font-mono text-[11px] text-on-surface-variant">
                          {entry.detected_at}
                        </span>
                      </div>
                    ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Admin-Only Eval Lab */}
        {activeTab === "eval" && <EvalLabTab />}
      </main>

      <Dialog open={logoutConfirmOpen} onOpenChange={setLogoutConfirmOpen}>
        <DialogContent className="max-w-[380px] rounded-3xl p-6 border-outline-variant bg-surface">
          <DialogHeader className="items-center text-center gap-2.5">
            <span className="w-11 h-11 rounded-full bg-error-container text-error flex items-center justify-center">
              <LogOut className="w-5 h-5" aria-hidden="true" />
            </span>
            <DialogTitle className="font-headline text-lg font-bold text-primary text-center">
              Log out of Admin Portal?
            </DialogTitle>
            <DialogDescription className="text-xs text-on-surface-variant text-center">
              You will need to sign in again with your admin credentials to
              manage sources or run syncs.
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
              onClick={handleLogout}
              className="h-10 rounded-full"
            >
              Logout
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
