"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface AccordionContextValue {
  openIds: string[];
  toggleItem: (id: string) => void;
}

const AccordionContext = React.createContext<AccordionContextValue | null>(
  null
);

interface AccordionProps {
  type?: "single" | "multiple";
  defaultValue?: string[];
  value?: string[];
  onValueChange?: (value: string[]) => void;
  className?: string;
  children: React.ReactNode;
}

/** Accessible collapsible accordion container supporting single or multiple open sections. */
export function Accordion({
  type = "multiple",
  defaultValue = [],
  value,
  onValueChange,
  className,
  children,
}: AccordionProps) {
  const [internalOpen, setInternalOpen] = React.useState<string[]>(defaultValue);
  const openIds = value ?? internalOpen;

  const toggleItem = React.useCallback(
    (id: string) => {
      const exists = openIds.includes(id);
      let next: string[];
      if (type === "single") {
        next = exists ? [] : [id];
      } else {
        next = exists ? openIds.filter((item) => item !== id) : [...openIds, id];
      }
      if (value === undefined) {
        setInternalOpen(next);
      }
      onValueChange?.(next);
    },
    [openIds, type, value, onValueChange]
  );

  return (
    <AccordionContext.Provider value={{ openIds, toggleItem }}>
      <div className={cn("flex flex-col gap-1.5", className)}>{children}</div>
    </AccordionContext.Provider>
  );
}

interface AccordionItemContextValue {
  id: string;
  isOpen: boolean;
}

const AccordionItemContext =
  React.createContext<AccordionItemContextValue | null>(null);

interface AccordionItemProps {
  value: string;
  className?: string;
  children: React.ReactNode;
}

export function AccordionItem({
  value,
  className,
  children,
}: AccordionItemProps) {
  const ctx = React.useContext(AccordionContext);
  if (!ctx) {
    throw new Error("AccordionItem must be used within Accordion");
  }
  const isOpen = ctx.openIds.includes(value);

  return (
    <AccordionItemContext.Provider value={{ id: value, isOpen }}>
      <div
        data-state={isOpen ? "open" : "closed"}
        className={cn(
          "rounded-xl border border-outline-variant/80 bg-surface-container-low/50 overflow-hidden transition-colors",
          isOpen && "bg-surface border-outline-variant shadow-2xs",
          className
        )}
      >
        {children}
      </div>
    </AccordionItemContext.Provider>
  );
}

interface AccordionTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export function AccordionTrigger({
  className,
  children,
  onClick,
  ...props
}: AccordionTriggerProps) {
  const accordion = React.useContext(AccordionContext);
  const item = React.useContext(AccordionItemContext);
  if (!accordion || !item) {
    throw new Error("AccordionTrigger must be used within AccordionItem");
  }

  return (
    <button
      type="button"
      aria-expanded={item.isOpen}
      aria-controls={`accordion-content-${item.id}`}
      id={`accordion-trigger-${item.id}`}
      onClick={(e) => {
        accordion.toggleItem(item.id);
        onClick?.(e);
      }}
      className={cn(
        "w-full flex items-center justify-between gap-2 px-2.5 py-2 text-left text-xs font-semibold text-on-surface hover:bg-surface-container/70 transition-colors cursor-pointer",
        className
      )}
      {...props}
    >
      <span className="flex items-center gap-2 min-w-0 flex-1">{children}</span>
      <ChevronDown
        className={cn(
          "w-3.5 h-3.5 text-on-surface-variant shrink-0 transition-transform duration-200",
          item.isOpen && "rotate-180 text-primary"
        )}
        aria-hidden="true"
      />
    </button>
  );
}

interface AccordionContentProps {
  className?: string;
  children: React.ReactNode;
}

export function AccordionContent({
  className,
  children,
}: AccordionContentProps) {
  const item = React.useContext(AccordionItemContext);
  if (!item) {
    throw new Error("AccordionContent must be used within AccordionItem");
  }

  return (
    <AnimatePresence initial={false}>
      {item.isOpen && (
        <motion.div
          id={`accordion-content-${item.id}`}
          role="region"
          aria-labelledby={`accordion-trigger-${item.id}`}
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="overflow-hidden"
        >
          <div className={cn("px-2 pb-2 pt-0.5", className)}>{children}</div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
