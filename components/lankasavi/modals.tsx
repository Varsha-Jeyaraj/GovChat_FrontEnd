"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";
import { Language } from "@/types/lankasavi";
import { UI_STRINGS } from "@/data/lankasavi-translations";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "./language-switcher";

interface SettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  language: Language;
  largeText: boolean;
  highContrastBorders: boolean;
  onChangeLanguage: (lang: Language) => void;
  onToggleLargeText: (val: boolean) => void;
  onToggleHighContrast: (val: boolean) => void;
  onTriggerDemoState: (type: "outdated" | "no_info") => void;
}

export function SettingsModal({
  open,
  onOpenChange,
  language,
  largeText,
  highContrastBorders,
  onChangeLanguage,
  onToggleLargeText,
  onToggleHighContrast,
  onTriggerDemoState,
}: SettingsModalProps) {
  const t = UI_STRINGS[language];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t.settingsModalTitle}</DialogTitle>
          <DialogDescription>{t.settingsAccessibilityLabel}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-5 mt-4">
          <div className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-on-surface">
              {t.preferredLangTitle}
            </span>
            <LanguageSwitcher
              language={language}
              onChange={onChangeLanguage}
              variant="hero"
              className="justify-start"
            />
          </div>

          <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-surface-container-low border border-outline-variant">
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold text-on-surface">
                {t.largeTextTitle}
              </span>
              <span className="text-xs text-on-surface-variant">
                {t.largeTextDesc}
              </span>
            </div>
            <Switch
              checked={largeText}
              onCheckedChange={onToggleLargeText}
              aria-label={t.largeTextTitle}
            />
          </div>

          <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-surface-container-low border border-outline-variant">
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold text-on-surface">
                {t.highContrastTitle}
              </span>
              <span className="text-xs text-on-surface-variant">
                {t.highContrastDesc}
              </span>
            </div>
            <Switch
              checked={highContrastBorders}
              onCheckedChange={onToggleHighContrast}
              aria-label={t.highContrastTitle}
            />
          </div>

          <div className="flex flex-col gap-2.5 pt-3 border-t border-outline-variant">
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold text-primary">
                {t.demoStatesTitle}
              </span>
              <span className="text-xs text-on-surface-variant">
                {t.demoStatesDesc}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  onTriggerDemoState("outdated");
                  onOpenChange(false);
                }}
              >
                <AlertTriangle className="w-3.5 h-3.5 text-warning" aria-hidden="true" />
                <span>{t.triggerOutdatedDemo}</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  onTriggerDemoState("no_info");
                  onOpenChange(false);
                }}
              >
                <ShieldAlert className="w-3.5 h-3.5 text-error" aria-hidden="true" />
                <span>{t.triggerNoInfoDemo}</span>
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface ReportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  language: Language;
}

export function ReportModal({
  open,
  onOpenChange,
  language,
}: ReportModalProps) {
  const t = UI_STRINGS[language];
  const [reason, setReason] = useState("outdated");
  const [details, setDetails] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setDetails("");
      onOpenChange(false);
    }, 1400);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t.reportModalTitle}</DialogTitle>
          <DialogDescription>{t.reportModalDesc}</DialogDescription>
        </DialogHeader>

        {submitted ? (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-success-container text-on-success-container mt-4">
            <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            <p className="text-sm font-medium">{t.reportSuccess}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-4">
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-semibold text-on-surface">
                {t.reportReasonLabel}
              </span>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm text-on-surface focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
              >
                <option value="outdated">Outdated fee, date, or circular</option>
                <option value="translation">Sinhala / Tamil translation error</option>
                <option value="broken_source">Broken or wrong official link</option>
                <option value="other">Other factual inaccuracy</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-semibold text-on-surface">
                {t.reportDetailsLabel}
              </span>
              <textarea
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Share the Gazette number, ministry page, or correction..."
                className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm text-on-surface placeholder:text-on-surface-variant focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
              />
            </label>

            <div className="flex items-center justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                {t.reportCancel}
              </Button>
              <Button type="submit">{t.reportSubmit}</Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
