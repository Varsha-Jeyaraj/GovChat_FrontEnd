"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Clock,
  FileText,
  Printer,
  Share2,
  Sparkles,
} from "lucide-react";
import { ChecklistState, EmotionType } from "@/types/api";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface ChecklistCardProps {
  checklist: ChecklistState;
  newlyStruckItems: string[];
  detectedEmotion?: EmotionType;
  onToggleStep: (stepId: string) => void;
}

export function ChecklistCard({
  checklist,
  newlyStruckItems,
  detectedEmotion,
  onToggleStep,
}: ChecklistCardProps) {
  const [copied, setCopied] = useState(false);

  const isDistressed =
    detectedEmotion === "grieving_distressed" ||
    detectedEmotion === "urgent_panicked";

  const nextImmediateStepId = checklist.steps.find((s) => !s.completed)?.step_id;

  const progressPct =
    checklist.total_count > 0
      ? Math.round((checklist.completed_count / checklist.total_count) * 100)
      : 0;

  const uniqueDocs = Array.from(
    new Set(checklist.steps.flatMap((s) => s.required_docs))
  );

  const handleCopyChecklist = async () => {
    const textLines = [
      `${checklist.workflow_title}${
        checklist.pathway_label ? ` (${checklist.pathway_label})` : ""
      }`,
      `Progress: ${checklist.completed_count} / ${checklist.total_count} completed`,
      ``,
      ...checklist.steps.map(
        (s, i) =>
          `${s.completed ? "[✓]" : "[ ]"} ${i + 1}. ${s.title}${
            s.deadline_badge ? ` (${s.deadline_badge})` : ""
          }\n    Docs: ${s.required_docs.join(", ")}`
      ),
    ].join("\n");

    try {
      await navigator.clipboard.writeText(textLines);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="bg-surface border border-outline-variant rounded-2xl p-4 sm:p-5 flex flex-col gap-4 shadow-xs h-full overflow-y-auto">
      {/* Dynamic Workflow Header */}
      <div className="flex flex-col gap-2 pb-3 border-b border-outline-variant">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <ClipboardList
                className="w-4 h-4 text-primary shrink-0"
                aria-hidden="true"
              />
              <h2 className="font-headline text-sm font-bold text-primary truncate">
                {checklist.workflow_title}
              </h2>
            </div>
            {checklist.pathway_label && (
              <Badge variant="accent" className="w-fit">
                Pathway: {checklist.pathway_label}
              </Badge>
            )}
          </div>

          <span className="font-mono text-xs font-semibold text-primary tabular-nums shrink-0 bg-primary-container px-2.5 py-1 rounded-full">
            {checklist.completed_count} / {checklist.total_count}
          </span>
        </div>

        {/* Progress Bar */}
        <div
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          className="w-full h-2 rounded-full bg-surface-container overflow-hidden"
        >
          <motion.div
            className="h-full bg-success rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Dynamic Checklist Steps */}
      <div className="flex flex-col gap-2.5">
        {checklist.steps.map((step, index) => {
          const isJustStruck = newlyStruckItems.includes(step.step_id);
          const isImmediateHighlight =
            isDistressed && step.step_id === nextImmediateStepId;

          return (
            <motion.div
              key={step.step_id}
              layout
              animate={
                isJustStruck
                  ? {
                      scale: [1, 1.015, 1],
                    }
                  : {}
              }
              transition={{ duration: 0.35 }}
              className={cn(
                "rounded-xl p-3 border transition-all duration-500 flex items-start gap-3",
                isJustStruck
                  ? "bg-emerald-50 border-emerald-400 ring-2 ring-emerald-300/60"
                  : step.completed
                  ? "bg-surface-container-low border-outline-variant/80 opacity-85"
                  : isImmediateHighlight
                  ? "bg-[var(--calm-surface)] border-accent shadow-xs"
                  : "bg-surface border-outline-variant hover:border-outline"
              )}
            >
              <button
                type="button"
                role="checkbox"
                aria-checked={step.completed}
                aria-label={`Mark ${step.title} as ${
                  step.completed ? "incomplete" : "complete"
                }`}
                onClick={() => onToggleStep(step.step_id)}
                className={cn(
                  "w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary",
                  step.completed
                    ? "bg-success border-success text-on-success"
                    : "border-outline bg-surface hover:border-primary"
                )}
              >
                {step.completed && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
              </button>

              <div className="flex-1 min-w-0 flex flex-col gap-1">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span
                    className={cn(
                      "text-[13.5px] font-semibold transition-all duration-300",
                      step.completed
                        ? "line-through text-on-surface-variant"
                        : "text-on-surface"
                    )}
                  >
                    {index + 1}. {step.title}
                  </span>

                  {step.deadline_badge && !step.completed && (
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium",
                        isImmediateHighlight
                          ? "bg-accent-container text-on-accent-container"
                          : "bg-surface-container text-on-surface-variant"
                      )}
                    >
                      <Clock className="w-3 h-3" aria-hidden="true" />
                      <span>{step.deadline_badge}</span>
                    </span>
                  )}
                </div>

                <p className="text-xs text-on-surface-variant leading-relaxed">
                  {step.description}
                </p>

                {/* Auto-strike Evidence Chip */}
                {step.completed && step.evidence_note && (
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-success-container text-on-success-container text-[11px] font-semibold w-fit mt-0.5">
                    <Sparkles className="w-3 h-3" aria-hidden="true" />
                    <span>✓ {step.evidence_note}</span>
                  </div>
                )}

                {/* Required Docs for Step */}
                {!step.completed && step.required_docs.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {step.required_docs.map((doc) => (
                      <span
                        key={doc}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-surface-container-low border border-outline-variant text-[11px] text-on-surface-variant"
                      >
                        <FileText className="w-2.5 h-2.5" aria-hidden="true" />
                        <span>{doc}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Required Documents Summary */}
      <div className="rounded-xl bg-surface-container-low border border-outline-variant p-3 flex flex-col gap-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
          Required Documents Summary
        </span>
        <p className="text-xs text-on-surface leading-relaxed">
          {uniqueDocs.join(" • ")}
        </p>
      </div>

      {/* Share / Print Footer */}
      <div className="flex items-center gap-2 pt-2 border-t border-outline-variant mt-auto">
        <button
          type="button"
          onClick={handleCopyChecklist}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-primary text-on-primary hover:bg-secondary text-xs font-semibold transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Copied for WhatsApp</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Share / Copy Checklist</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          aria-label="Print checklist"
          title="Print checklist"
          className="inline-flex items-center justify-center p-2 rounded-full border border-outline-variant bg-surface text-on-surface hover:bg-surface-container cursor-pointer"
        >
          <Printer className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

interface MobileChecklistPillProps {
  checklist: ChecklistState;
  newlyStruckItems: string[];
  detectedEmotion?: EmotionType;
  onToggleStep: (stepId: string) => void;
}

export function MobileChecklistPill({
  checklist,
  newlyStruckItems,
  detectedEmotion,
  onToggleStep,
}: MobileChecklistPillProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="md:hidden shrink-0 border-b border-outline-variant bg-surface px-3 py-2">
      <button
        type="button"
        onClick={() => setExpanded((p) => !p)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-full bg-primary-container text-primary text-xs font-semibold cursor-pointer"
      >
        <div className="flex items-center gap-2 min-w-0">
          <ClipboardList className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{checklist.workflow_title}</span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="font-mono bg-surface px-2 py-0.5 rounded-full text-[11px]">
            {checklist.completed_count}/{checklist.total_count}
          </span>
          {expanded ? (
            <ChevronUp className="w-4 h-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
          )}
        </div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden pt-2 max-h-[65vh] overflow-y-auto"
          >
            <ChecklistCard
              checklist={checklist}
              newlyStruckItems={newlyStruckItems}
              detectedEmotion={detectedEmotion}
              onToggleStep={onToggleStep}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
