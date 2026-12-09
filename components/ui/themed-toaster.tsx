"use client";

import { useSyncExternalStore } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { Toaster } from "sonner";

const DESKTOP_QUERY = "(min-width: 768px)";

function subscribeDesktop(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  const media = window.matchMedia(DESKTOP_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getIsDesktop(): boolean {
  if (typeof window === "undefined") {
    return true;
  }
  return window.matchMedia(DESKTOP_QUERY).matches;
}

function getServerSnapshot(): boolean {
  return true;
}

/** Responsive Sonner toaster styled to match LankaCivic's civic UI cards, badges, and pill controls. */
export function ThemedToaster() {
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getIsDesktop,
    getServerSnapshot
  );

  return (
    <Toaster
      position={isDesktop ? "top-right" : "top-center"}
      offset={isDesktop ? { top: 20, right: 20 } : { top: 12 }}
      mobileOffset={{ top: 12, left: 12, right: 12 }}
      visibleToasts={3}
      gap={10}
      icons={{
        success: (
          <span className="w-8 h-8 rounded-xl bg-success-container border border-success/25 text-success flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
          </span>
        ),
        error: (
          <span className="w-8 h-8 rounded-xl bg-error-container border border-error/25 text-error flex items-center justify-center">
            <AlertCircle className="w-4 h-4" aria-hidden="true" />
          </span>
        ),
        warning: (
          <span className="w-8 h-8 rounded-xl bg-warning-container border border-warning/25 text-warning flex items-center justify-center">
            <AlertTriangle className="w-4 h-4" aria-hidden="true" />
          </span>
        ),
        info: (
          <span className="w-8 h-8 rounded-xl bg-primary-container border border-secondary/25 text-primary flex items-center justify-center">
            <Info className="w-4 h-4" aria-hidden="true" />
          </span>
        ),
      }}
      toastOptions={{
        classNames: {
          toast:
            "[&[data-styled=true]]:!bg-surface/95 [&[data-styled=true]]:!backdrop-blur-md [&[data-styled=true]]:!text-on-surface [&[data-styled=true]]:!border [&[data-styled=true]]:!border-outline-variant [&[data-styled=true]]:!rounded-2xl [&[data-styled=true]]:!shadow-[0_14px_34px_-10px_rgba(23,37,84,0.18)] [&[data-styled=true]]:!px-3.5 [&[data-styled=true]]:!py-3 [&[data-styled=true]]:!gap-3 [&[data-styled=true]]:!font-body [&[data-styled=false]]:!bg-transparent [&[data-styled=false]]:!border-0 [&[data-styled=false]]:!shadow-none [&[data-styled=false]]:!p-0 [&_[data-icon]]:!w-8 [&_[data-icon]]:!h-8 [&_[data-icon]]:!m-0 [&_[data-icon]]:shrink-0",
          title:
            "!font-headline !text-[13.5px] !font-bold !text-primary !leading-snug",
          description: "!text-xs !text-on-surface-variant !leading-relaxed",
          actionButton:
            "!rounded-full !bg-primary-container !text-primary !border !border-secondary/25 hover:!bg-primary hover:!text-on-primary !text-xs !font-semibold !px-3 !py-1.5 !h-auto !transition-colors !cursor-pointer",
          cancelButton:
            "!rounded-full !bg-surface-container !text-on-surface-variant hover:!bg-surface-container-high !text-xs !font-medium !px-3 !py-1.5 !h-auto !cursor-pointer",
        },
      }}
    />
  );
}
