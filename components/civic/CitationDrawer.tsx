"use client";

import { motion } from "framer-motion";
import {
  AlertTriangle,
  Building2,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileText,
  Quote,
  X,
} from "lucide-react";
import { Citation } from "@/types/api";
import { openOfficialExternalUrl } from "@/sdk/superappBridge";
import { Badge } from "@/components/ui/badge";

interface CitationDrawerProps {
  citation: Citation;
  onClose: () => void;
}

export function CitationDrawer({ citation, onClose }: CitationDrawerProps) {
  const isSuperseded = citation.status === "superseded";

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-primary/35 backdrop-blur-[2px]"
        aria-hidden="true"
      />

      <motion.aside
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ duration: 0.22, ease: "easeOut" }}
        aria-label="Official Citation Details"
        className="relative z-10 w-full max-w-md bg-surface h-full border-l border-outline-variant shadow-2xl flex flex-col justify-between"
      >
        <div className="p-5 border-b border-outline-variant bg-surface-container-low flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-primary-container text-primary flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                {isSuperseded ? (
                  <Badge variant="warning">
                    <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                    <span>Superseded</span>
                  </Badge>
                ) : (
                  <Badge variant="success">
                    <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                    <span>Active Rule</span>
                  </Badge>
                )}
                {citation.page_number && (
                  <Badge variant="outline" className="font-mono">
                    p.{citation.page_number}
                  </Badge>
                )}
              </div>
              <h2 className="font-headline text-base font-bold text-on-surface leading-snug">
                {citation.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close citation drawer"
            className="p-2 rounded-full text-on-surface-variant hover:bg-surface-container cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 p-5 overflow-y-auto flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-2.5 text-xs">
            <div className="flex items-center gap-2 text-on-surface">
              <Building2
                className="w-4 h-4 text-secondary shrink-0"
                aria-hidden="true"
              />
              <span className="font-semibold">Department:</span>
              <span className="text-on-surface-variant">
                {citation.department}
              </span>
            </div>

            <div className="flex items-center gap-2 text-on-surface">
              <Calendar
                className="w-4 h-4 text-secondary shrink-0"
                aria-hidden="true"
              />
              <span className="font-semibold">Effective / As-of Date:</span>
              <span className="font-mono text-on-surface-variant">
                {citation.effective_from}
              </span>
            </div>
          </div>

          {/* Exact Quoted Span */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
              <Quote className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
              <span>Exact Quoted Span</span>
            </div>
            <blockquote className="p-4 rounded-xl bg-surface-container-low border-l-4 border-primary text-sm text-on-surface leading-relaxed">
              “{citation.quoted_span}”
            </blockquote>
          </div>

          {isSuperseded && (
            <div className="p-3.5 rounded-xl bg-warning-container text-on-warning-container border border-warning/35 text-xs flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                This historical rule has been superseded by newer gazettes or
                circulars. Verify current fees before submitting documents.
              </p>
            </div>
          )}

          {/* Official Link */}
          <button
            type="button"
            onClick={() => openOfficialExternalUrl(citation.source_url)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-primary text-on-primary hover:bg-secondary text-xs font-semibold transition-colors cursor-pointer"
          >
            <span>Open Official Source</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Mandatory Footer Reminder */}
        <footer className="p-4 border-t border-outline-variant bg-surface-container-low text-xs text-on-surface-variant text-center">
          Official guidance summary. Verify with your Divisional Secretariat
          before filing.
        </footer>
      </motion.aside>
    </div>
  );
}
