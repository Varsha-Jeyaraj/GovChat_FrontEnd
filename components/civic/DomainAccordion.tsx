"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import {
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { CIVIC_DOMAINS, CivicDomain } from "@/lib/domains";
import { cn } from "@/lib/utils";
import { LanguageCode } from "@/types/api";

interface DomainAccordionProps {
  language: LanguageCode;
  domains?: CivicDomain[];
  onSelectPrompt: (prompt: string, domainId: string) => void;
}

/** Composable shadcn Sidebar group rendering expandable/collapsible civic service domains. */
export function DomainAccordion({
  language,
  domains = CIVIC_DOMAINS,
  onSelectPrompt,
}: DomainAccordionProps) {
  const { state, setOpen, isMobile } = useSidebar();
  const defaultOpenIds = domains.filter((d) => d.defaultOpen).map((d) => d.id);
  const [openDomains, setOpenDomains] = useState<string[]>(
    defaultOpenIds.length > 0
      ? defaultOpenIds
      : domains.slice(0, 1).map((d) => d.id)
  );
  const [activeGuideId, setActiveGuideId] = useState<string | null>(null);

  const toggleDomain = (domainId: string) => {
    setOpenDomains((prev) =>
      prev.includes(domainId)
        ? prev.filter((id) => id !== domainId)
        : [...prev, domainId]
    );
  };

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Service Domains</SidebarGroupLabel>
      {domains.length > 1 && (
        <SidebarGroupAction
          onClick={() =>
            setOpenDomains(
              openDomains.length === domains.length
                ? []
                : domains.map((d) => d.id)
            )
          }
        >
          {openDomains.length === domains.length ? "Collapse all" : "Expand all"}
        </SidebarGroupAction>
      )}
      <SidebarGroupContent>
        <SidebarMenu>
          {domains.map((domain) => {
            const DomainIcon = domain.icon;
            const isOpen = openDomains.includes(domain.id);

            return (
              <SidebarMenuItem key={domain.id}>
                <SidebarMenuButton
                  tooltip={domain.title}
                  isActive={state === "collapsed" && isOpen}
                  aria-expanded={isOpen}
                  onClick={() => {
                    if (state === "collapsed" && !isMobile) {
                      setOpen(true);
                      setOpenDomains((prev) =>
                        prev.includes(domain.id) ? prev : [...prev, domain.id]
                      );
                      return;
                    }
                    toggleDomain(domain.id);
                  }}
                  className="font-semibold text-primary"
                >
                  <DomainIcon className="text-secondary" aria-hidden="true" />
                  <span className="flex-1 truncate">{domain.title}</span>
                  <span className="ml-auto inline-flex items-center gap-1 shrink-0">
                    <span className="font-mono text-[10px] font-semibold tabular-nums px-1.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant">
                      {domain.items.length}
                    </span>
                    <ChevronRight
                      className={cn(
                        "w-3.5 h-3.5 text-on-surface-variant transition-transform duration-200",
                        isOpen && "rotate-90 text-primary"
                      )}
                      aria-hidden="true"
                    />
                  </span>
                </SidebarMenuButton>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      className="overflow-hidden group-data-[collapsible=icon]:hidden"
                    >
                      <SidebarMenuSub>
                        {domain.items.map((item) => {
                          const ItemIcon = item.icon;
                          return (
                            <SidebarMenuSubItem key={item.id}>
                              <SidebarMenuSubButton
                                isActive={activeGuideId === item.id}
                                onClick={() => {
                                  setActiveGuideId(item.id);
                                  onSelectPrompt(
                                    item.prompt[language],
                                    domain.id
                                  );
                                }}
                              >
                                <ItemIcon
                                  className="text-secondary"
                                  aria-hidden="true"
                                />
                                <span>{item.label}</span>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          );
                        })}
                      </SidebarMenuSub>
                    </motion.div>
                  )}
                </AnimatePresence>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
