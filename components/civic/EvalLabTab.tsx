"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  CalendarCheck,
  CheckCircle2,
  Database,
  FlaskConical,
  Gauge,
} from "lucide-react";
import { EvalMetricsResponse, SyncStatusResponse } from "@/types/api";
import { civicClient } from "@/api/client";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export function EvalLabTab() {
  const [metrics, setMetrics] = useState<EvalMetricsResponse | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatusResponse | null>(null);

  useEffect(() => {
    civicClient.getEvalMetrics().then(setMetrics).catch(() => {});
    civicClient.getSyncStatus().then(setSyncStatus).catch(() => {});
  }, []);

  if (!metrics) {
    return (
      <div className="flex flex-col gap-5" aria-label="Loading evaluation benchmarks">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-surface border border-outline-variant rounded-2xl p-4 flex flex-col gap-2.5 shadow-xs"
            >
              <Skeleton className="h-3 w-36" />
              <Skeleton className="h-7 w-24" />
              <Skeleton className="h-3 w-44" />
            </div>
          ))}
        </div>
        <div className="bg-surface border border-outline-variant rounded-2xl p-5 flex flex-col gap-4 shadow-xs">
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-64" />
            <Skeleton className="h-5 w-28 rounded-full" />
          </div>
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="flex flex-col gap-2">
              <div className="flex justify-between">
                <Skeleton className="h-3.5 w-40" />
                <Skeleton className="h-3.5 w-32" />
              </div>
              <Skeleton className="h-2.5 w-full rounded-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const rows = [
    {
      label: "Recall@5",
      baseline: Math.round(metrics.baseline_flat_vector.recall_at_5 * 100),
      hybrid: Math.round(metrics.lanka_civic_hybrid.recall_at_5 * 100),
      unit: "%",
    },
    {
      label: "SinGlish / Pronunciation Recall",
      baseline: Math.round(
        metrics.baseline_flat_vector.pronunciation_recall * 100
      ),
      hybrid: Math.round(metrics.lanka_civic_hybrid.pronunciation_recall * 100),
      unit: "%",
    },
    {
      label: "Citation Faithfulness",
      baseline: Math.round(
        metrics.baseline_flat_vector.citation_faithfulness * 100
      ),
      hybrid: Math.round(
        metrics.lanka_civic_hybrid.citation_faithfulness * 100
      ),
      unit: "%",
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 max-w-4xl mx-auto w-full flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-primary" aria-hidden="true" />
            <h2 className="font-headline text-lg font-bold text-primary">
              Eval Lab — Baseline vs. Hybrid RAG
            </h2>
          </div>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Dataset: {metrics.dataset_name} ({metrics.query_count} queries)
          </p>
        </div>

        <Badge variant="success" className="px-3 py-1">
          <CalendarCheck className="w-3.5 h-3.5" aria-hidden="true" />
          <span>
            {syncStatus?.schedule || "Mon–Fri 02:00 Asia/Colombo (Weekends Skipped)"}
          </span>
        </Badge>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-surface border border-outline-variant rounded-xl p-4 flex flex-col gap-1">
          <span className="text-xs text-on-surface-variant flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-success" aria-hidden="true" />
            Citation Faithfulness
          </span>
          <span className="font-display text-2xl font-bold text-primary tabular-nums">
            {Math.round(metrics.lanka_civic_hybrid.citation_faithfulness * 100)}%
          </span>
          <span className="text-[11px] text-success font-medium">
            +
            {Math.round(
              (metrics.lanka_civic_hybrid.citation_faithfulness -
                metrics.baseline_flat_vector.citation_faithfulness) *
                100
            )}
            % vs flat vector baseline
          </span>
        </div>

        <div className="bg-surface border border-outline-variant rounded-xl p-4 flex flex-col gap-1">
          <span className="text-xs text-on-surface-variant flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-secondary" aria-hidden="true" />
            SinGlish / Pronunciation Recall
          </span>
          <span className="font-display text-2xl font-bold text-primary tabular-nums">
            {Math.round(metrics.lanka_civic_hybrid.pronunciation_recall * 100)}%
          </span>
          <span className="text-[11px] text-success font-medium">
            +
            {Math.round(
              (metrics.lanka_civic_hybrid.pronunciation_recall -
                metrics.baseline_flat_vector.pronunciation_recall) *
                100
            )}
            % via query normalization
          </span>
        </div>

        <div className="bg-surface border border-outline-variant rounded-xl p-4 flex flex-col gap-1">
          <span className="text-xs text-on-surface-variant flex items-center gap-1.5">
            <Gauge className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
            P95 Latency
          </span>
          <span className="font-display text-2xl font-bold text-primary tabular-nums">
            {metrics.lanka_civic_hybrid.p95_latency_ms} ms
          </span>
          <span className="text-[11px] text-success font-medium">
            {metrics.baseline_flat_vector.p95_latency_ms -
              metrics.lanka_civic_hybrid.p95_latency_ms}{" "}
            ms faster than baseline
          </span>
        </div>
      </div>

      {/* Visual Bar Comparison */}
      <div className="bg-surface border border-outline-variant rounded-2xl p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-on-surface">
            Retrieval & Grounding Benchmark Comparison
          </h3>
          <div className="flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-slate-300" />
              Baseline Flat Vector
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
              <span className="w-2.5 h-2.5 rounded-sm bg-primary" />
              GovCompass LK Hybrid
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {rows.map((r) => (
            <div key={r.label} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-on-surface">{r.label}</span>
                <span className="font-mono tabular-nums text-on-surface-variant">
                  {r.baseline}
                  {r.unit} →{" "}
                  <strong className="text-primary">
                    {r.hybrid}
                    {r.unit}
                  </strong>
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <div className="w-full h-2.5 rounded-full bg-surface-container overflow-hidden">
                  <div
                    className="h-full bg-slate-300 rounded-full"
                    style={{ width: `${r.baseline}%` }}
                  />
                </div>
                <div className="w-full h-2.5 rounded-full bg-surface-container overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full"
                    style={{ width: `${r.hybrid}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Weekday Sync Metadata */}
      {syncStatus && (
        <div className="bg-surface-container-low border border-outline-variant rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-on-surface">
            <Database className="w-4 h-4 text-secondary" aria-hidden="true" />
            <span>
              Last Mon–Fri Fact Sync: <strong>{syncStatus.last_run_at}</strong>{" "}
              ({syncStatus.docs_checked} docs checked,{" "}
              {syncStatus.docs_fact_updated} fact update detected)
            </span>
          </div>
          <span className="font-mono text-on-surface-variant">
            Next Run: {syncStatus.next_run_at}
          </span>
        </div>
      )}
    </div>
  );
}
