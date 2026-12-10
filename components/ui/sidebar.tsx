"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Slot } from "@radix-ui/react-slot";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { cva, type VariantProps } from "class-variance-authority";
import { PanelLeftIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";

const DEFAULT_SIDEBAR_WIDTH_PX = 320;
const MIN_SIDEBAR_WIDTH_PX = 220;
const MAX_SIDEBAR_WIDTH_PX = 460;
const COLLAPSE_THRESHOLD_PX = 148;
const SIDEBAR_WIDTH_MOBILE = "18rem";
const SIDEBAR_WIDTH_ICON = "3.5rem";
const SIDEBAR_KEYBOARD_SHORTCUT = "b";
const MOBILE_QUERY = "(max-width: 767px)";

function subscribeMobile(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const media = window.matchMedia(MOBILE_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getIsMobile(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(MOBILE_QUERY).matches;
}

function getMobileServerSnapshot(): boolean {
  return false;
}

export type SidebarContextProps = {
  state: "expanded" | "collapsed";
  open: boolean;
  setOpen: (open: boolean) => void;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  isMobile: boolean;
  toggleSidebar: () => void;
  sidebarWidthPx: number;
  setSidebarWidthPx: (widthPx: number) => void;
  isResizing: boolean;
  setIsResizing: (resizing: boolean) => void;
};

const SidebarContext = React.createContext<SidebarContextProps | null>(null);

export function useSidebar(): SidebarContextProps {
  const context = React.useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.");
  }
  return context;
}

export function useSidebarOptional(): SidebarContextProps | null {
  return React.useContext(SidebarContext);
}

/** Provides collapsible, responsive sidebar state and Cmd/Ctrl+B keyboard toggle. */
export function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange: setOpenProp,
  className,
  style,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const isMobile = React.useSyncExternalStore(
    subscribeMobile,
    getIsMobile,
    getMobileServerSnapshot
  );
  const [openMobile, setOpenMobile] = React.useState(false);
  const [_open, _setOpen] = React.useState(defaultOpen);
  const open = openProp ?? _open;
  const [sidebarWidthPx, setSidebarWidthPxState] = React.useState(
    DEFAULT_SIDEBAR_WIDTH_PX
  );
  const [isResizing, setIsResizing] = React.useState(false);

  const setSidebarWidthPx = React.useCallback((widthPx: number) => {
    const clamped = Math.min(
      MAX_SIDEBAR_WIDTH_PX,
      Math.max(MIN_SIDEBAR_WIDTH_PX, Math.round(widthPx))
    );
    setSidebarWidthPxState(clamped);
  }, []);

  const setOpen = React.useCallback(
    (value: boolean | ((value: boolean) => boolean)) => {
      const openState = typeof value === "function" ? value(open) : value;
      if (setOpenProp) {
        setOpenProp(openState);
      } else {
        _setOpen(openState);
      }
    },
    [setOpenProp, open]
  );

  const toggleSidebar = React.useCallback(() => {
    return isMobile ? setOpenMobile((prev) => !prev) : setOpen((prev) => !prev);
  }, [isMobile, setOpen]);

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key?.toLowerCase() === SIDEBAR_KEYBOARD_SHORTCUT &&
        (event.metaKey || event.ctrlKey)
      ) {
        event.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleSidebar]);

  const state: "expanded" | "collapsed" = open ? "expanded" : "collapsed";

  const contextValue = React.useMemo<SidebarContextProps>(
    () => ({
      state,
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      toggleSidebar,
      sidebarWidthPx,
      setSidebarWidthPx,
      isResizing,
      setIsResizing,
    }),
    [
      state,
      open,
      setOpen,
      isMobile,
      openMobile,
      toggleSidebar,
      sidebarWidthPx,
      setSidebarWidthPx,
      isResizing,
    ]
  );

  return (
    <SidebarContext.Provider value={contextValue}>
      <TooltipPrimitive.Provider delayDuration={150}>
        <div
          data-slot="sidebar-wrapper"
          data-resizing={isResizing ? "true" : undefined}
          style={
            {
              "--sidebar-width": `${sidebarWidthPx}px`,
              "--sidebar-width-icon": SIDEBAR_WIDTH_ICON,
              "--sidebar-width-mobile": SIDEBAR_WIDTH_MOBILE,
              ...style,
            } as React.CSSProperties
          }
          className={cn(
            "group/sidebar-wrapper has-data-[variant=inset]:bg-sidebar flex h-[100dvh] w-full overflow-hidden",
            isResizing && "select-none cursor-ew-resize",
            className
          )}
          {...props}
        >
          {children}
        </div>
      </TooltipPrimitive.Provider>
    </SidebarContext.Provider>
  );
}

/** Composable sidebar panel supporting icon collapse, offcanvas slide, inset/floating variants, and mobile sheet drawer. */
export function Sidebar({
  side = "left",
  variant = "sidebar",
  collapsible = "offcanvas",
  dir,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  side?: "left" | "right";
  variant?: "sidebar" | "floating" | "inset";
  collapsible?: "offcanvas" | "icon" | "none";
  dir?: "ltr" | "rtl";
}) {
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar();

  if (collapsible === "none") {
    return (
      <div
        data-slot="sidebar"
        dir={dir}
        className={cn(
          "bg-sidebar text-sidebar-foreground flex h-full w-(--sidebar-width) flex-col border-r border-sidebar-border",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }

  if (isMobile) {
    return (
      <DialogPrimitive.Root open={openMobile} onOpenChange={setOpenMobile}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-primary/40 backdrop-blur-[2px] transition-opacity" />
          <DialogPrimitive.Content
            dir={dir}
            data-sidebar="sidebar"
            data-slot="sidebar"
            data-mobile="true"
            data-side={side}
            aria-describedby={undefined}
            style={
              {
                "--sidebar-width": SIDEBAR_WIDTH_MOBILE,
              } as React.CSSProperties
            }
            className={cn(
              "fixed inset-y-0 z-50 flex h-[100dvh] w-(--sidebar-width) max-w-[85vw] flex-col bg-sidebar text-sidebar-foreground shadow-xl focus:outline-none data-[side=left]:left-0 data-[side=left]:border-r data-[side=right]:right-0 data-[side=right]:border-l border-sidebar-border",
              className
            )}
            {...props}
          >
            <DialogPrimitive.Title className="sr-only">
              Navigation Sidebar
            </DialogPrimitive.Title>
            <DialogPrimitive.Close
              aria-label="Close navigation menu"
              className="sr-only"
            >
              <X className="w-4 h-4" />
            </DialogPrimitive.Close>
            <div className="flex h-full w-full flex-col overflow-hidden">
              {children}
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    );
  }

  return (
    <div
      className="group peer text-sidebar-foreground hidden md:block shrink-0"
      data-state={state}
      data-collapsible={state === "collapsed" ? collapsible : ""}
      data-variant={variant}
      data-side={side}
      data-slot="sidebar"
      dir={dir}
    >
      {/* Layout spacer matching sidebar width transitions */}
      <div
        data-slot="sidebar-gap"
        className={cn(
          "relative w-(--sidebar-width) bg-transparent transition-[width] duration-200 ease-linear group-data-[resizing=true]/sidebar-wrapper:transition-none",
          "group-data-[collapsible=offcanvas]:w-0",
          "group-data-[side=right]:rotate-180",
          variant === "floating" || variant === "inset"
            ? "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+1rem)]"
            : "group-data-[collapsible=icon]:w-(--sidebar-width-icon)"
        )}
      />
      <div
        data-slot="sidebar-container"
        data-side={side}
        className={cn(
          "fixed inset-y-0 z-20 hidden h-[100dvh] w-(--sidebar-width) transition-[left,right,width] duration-200 ease-linear group-data-[resizing=true]/sidebar-wrapper:transition-none md:flex",
          "data-[side=left]:left-0 data-[side=right]:right-0",
          "data-[side=left]:group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)]",
          "data-[side=right]:group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)]",
          variant === "floating" || variant === "inset"
            ? "p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+1rem+2px)]"
            : "group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-r group-data-[side=right]:border-l border-sidebar-border",
          className
        )}
        {...props}
      >
        <div
          data-sidebar="sidebar"
          data-slot="sidebar-inner"
          className="bg-sidebar flex h-full w-full flex-col overflow-hidden group-data-[variant=floating]:rounded-2xl group-data-[variant=floating]:border group-data-[variant=floating]:border-sidebar-border group-data-[variant=floating]:shadow-sm"
        >
          {children}
        </div>
      </div>
    </div>
  );
}

/** Button that toggles the sidebar open/collapsed state. */
export function SidebarTrigger({
  className,
  onClick,
  ...props
}: React.ComponentProps<"button">) {
  const { toggleSidebar } = useSidebar();

  return (
    <button
      type="button"
      data-sidebar="trigger"
      data-slot="sidebar-trigger"
      aria-label="Toggle Sidebar"
      title="Toggle Sidebar (⌘B)"
      onClick={(event) => {
        onClick?.(event);
        toggleSidebar();
      }}
      className={cn(
        "inline-flex w-8 h-8 items-center justify-center rounded-full text-on-surface-variant hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors cursor-pointer shrink-0",
        className
      )}
      {...props}
    >
      <PanelLeftIcon className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
      <span className="sr-only">Toggle Sidebar</span>
    </button>
  );
}

/** Interactive edge rail supporting drag-to-resize, double-click width reset, and click-to-toggle. */
export function SidebarRail({
  className,
  onPointerDown,
  onDoubleClick,
  ...props
}: React.ComponentProps<"button">) {
  const {
    open,
    setOpen,
    toggleSidebar,
    sidebarWidthPx,
    setSidebarWidthPx,
    setIsResizing,
  } = useSidebar();
  const railRef = React.useRef<HTMLButtonElement>(null);

  const handlePointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    onPointerDown?.(event);
    if (event.button !== 0) return;

    event.preventDefault();
    const startX = event.clientX;
    const isRightSide =
      railRef.current
        ?.closest('[data-slot="sidebar"]')
        ?.getAttribute("data-side") === "right";
    const startWidth = open ? sidebarWidthPx : 56;
    let didDrag = false;
    let latestOpen = open;

    const prevCursor = document.body.style.cursor;
    const prevUserSelect = document.body.style.userSelect;

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const deltaX = moveEvent.clientX - startX;
      if (!didDrag && Math.abs(deltaX) < 4) return;

      if (!didDrag) {
        didDrag = true;
        setIsResizing(true);
        document.body.style.cursor = "ew-resize";
        document.body.style.userSelect = "none";
      }

      const rawWidth = isRightSide ? startWidth - deltaX : startWidth + deltaX;
      if (rawWidth < COLLAPSE_THRESHOLD_PX) {
        if (latestOpen) {
          latestOpen = false;
          setOpen(false);
        }
        return;
      }

      if (!latestOpen) {
        latestOpen = true;
        setOpen(true);
      }
      setSidebarWidthPx(rawWidth);
    };

    const cleanup = () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      setIsResizing(false);
      document.body.style.cursor = prevCursor;
      document.body.style.userSelect = prevUserSelect;
    };

    const handlePointerUp = () => {
      cleanup();
      if (!didDrag) {
        toggleSidebar();
      }
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
  };

  return (
    <button
      ref={railRef}
      type="button"
      data-sidebar="rail"
      data-slot="sidebar-rail"
      aria-label="Resize or toggle sidebar"
      tabIndex={-1}
      onPointerDown={handlePointerDown}
      onDoubleClick={(event) => {
        onDoubleClick?.(event);
        setOpen(true);
        setSidebarWidthPx(DEFAULT_SIDEBAR_WIDTH_PX);
      }}
      title="Drag to resize • Click to toggle • Double-click to reset"
      className={cn(
        "hover:after:bg-secondary/60 group-data-[resizing=true]/sidebar-wrapper:after:bg-secondary absolute inset-y-0 z-30 hidden w-3 transition-all ease-linear group-data-[side=left]:right-0 group-data-[side=right]:left-0 after:absolute after:inset-y-0 after:w-[2px] group-data-[side=left]:after:right-0 group-data-[side=right]:after:left-0 sm:flex cursor-ew-resize touch-none",
        className
      )}
      {...props}
    />
  );
}

/** Main content area adjacent to Sidebar. */
export function SidebarInset({
  className,
  ...props
}: React.ComponentProps<"main">) {
  return (
    <main
      data-slot="sidebar-inset"
      className={cn(
        "bg-background relative flex flex-1 min-w-0 h-full flex-col overflow-hidden",
        "md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:rounded-2xl md:peer-data-[variant=inset]:border md:peer-data-[variant=inset]:border-outline-variant md:peer-data-[variant=inset]:shadow-xs",
        className
      )}
      {...props}
    />
  );
}

export function SidebarHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      data-sidebar="header"
      className={cn("shrink-0 flex flex-col gap-3 p-3.5 pb-3", className)}
      {...props}
    />
  );
}

export function SidebarFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      data-sidebar="footer"
      className={cn("shrink-0 flex flex-col gap-2 p-3", className)}
      {...props}
    />
  );
}

export function SidebarSeparator({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      role="separator"
      data-slot="sidebar-separator"
      data-sidebar="separator"
      className={cn("bg-sidebar-border mx-3 h-px shrink-0", className)}
      {...props}
    />
  );
}

export function SidebarContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      data-sidebar="content"
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overflow-x-hidden no-scrollbar px-2 py-2 group-data-[collapsible=icon]:overflow-hidden",
        className
      )}
      {...props}
    />
  );
}

export function SidebarGroup({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group"
      data-sidebar="group"
      className={cn("relative flex w-full min-w-0 flex-col p-1.5", className)}
      {...props}
    />
  );
}

export function SidebarGroupLabel({
  className,
  asChild = false,
  render,
  ...props
}: React.ComponentProps<"div"> & {
  asChild?: boolean;
  render?: React.ReactElement<Record<string, unknown>>;
}) {
  const classes = cn(
    "text-on-surface-variant flex h-7 shrink-0 items-center rounded-md px-2 text-[11px] font-semibold uppercase tracking-wider outline-none transition-[margin,opacity] duration-200 ease-linear",
    "group-data-[collapsible=icon]:-mt-7 group-data-[collapsible=icon]:opacity-0 group-data-[collapsible=icon]:pointer-events-none",
    className
  );

  if (render) {
    return React.cloneElement(render, {
      "data-slot": "sidebar-group-label",
      "data-sidebar": "group-label",
      className: cn(classes, render.props.className as string | undefined),
      ...props,
    });
  }

  const Comp = asChild ? Slot : "div";
  return (
    <Comp
      data-slot="sidebar-group-label"
      data-sidebar="group-label"
      className={classes}
      {...props}
    />
  );
}

export function SidebarGroupAction({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      type={asChild ? undefined : "button"}
      data-slot="sidebar-group-action"
      data-sidebar="group-action"
      className={cn(
        "text-secondary hover:text-primary absolute top-2 right-3 flex items-center justify-center rounded-md px-1.5 py-0.5 text-[11px] font-semibold transition-colors cursor-pointer",
        "group-data-[collapsible=icon]:hidden",
        className
      )}
      {...props}
    />
  );
}

export function SidebarGroupContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group-content"
      data-sidebar="group-content"
      className={cn("w-full text-sm", className)}
      {...props}
    />
  );
}

export function SidebarMenu({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu"
      data-sidebar="menu"
      className={cn("flex w-full min-w-0 flex-col gap-1", className)}
      {...props}
    />
  );
}

export function SidebarMenuItem({
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-item"
      data-sidebar="menu-item"
      className={cn("group/menu-item relative", className)}
      {...props}
    />
  );
}

const sidebarMenuButtonVariants = cva(
  "peer/menu-button flex w-full items-center gap-2.5 overflow-hidden rounded-xl px-2.5 py-2 text-left text-[13px] font-medium outline-none transition-colors cursor-pointer disabled:pointer-events-none disabled:opacity-50 data-[active=true]:bg-primary-container data-[active=true]:text-primary data-[active=true]:font-semibold hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring group-data-[collapsible=icon]:!size-9 group-data-[collapsible=icon]:!p-0 group-data-[collapsible=icon]:justify-center [&>span:last-child]:truncate group-data-[collapsible=icon]:[&>span]:hidden group-data-[collapsible=icon]:[&>svg:not(:first-child)]:hidden [&>svg]:size-4 [&>svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "text-sidebar-foreground",
        outline:
          "bg-surface border border-outline-variant hover:border-secondary/40",
      },
      size: {
        default: "min-h-9 text-[13px]",
        sm: "min-h-8 text-xs",
        lg: "min-h-11 text-sm group-data-[collapsible=icon]:!p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export function SidebarMenuButton({
  asChild = false,
  render,
  isActive = false,
  variant = "default",
  size = "default",
  tooltip,
  className,
  children,
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean;
  render?: React.ReactElement<Record<string, unknown>>;
  isActive?: boolean;
  tooltip?: string;
} & VariantProps<typeof sidebarMenuButtonVariants>) {
  const { isMobile, state } = useSidebar();

  const classes = cn(
    sidebarMenuButtonVariants({ variant, size }),
    className
  );

  let buttonNode: React.ReactNode;
  if (render) {
    buttonNode = React.cloneElement(
      render,
      {
        "data-slot": "sidebar-menu-button",
        "data-sidebar": "menu-button",
        "data-size": size,
        "data-active": isActive,
        className: cn(classes, render.props.className as string | undefined),
        ...props,
      },
      children ?? (render.props.children as React.ReactNode)
    );
  } else if (asChild) {
    buttonNode = (
      <Slot
        data-slot="sidebar-menu-button"
        data-sidebar="menu-button"
        data-size={size}
        data-active={isActive}
        className={classes}
        {...props}
      >
        {children}
      </Slot>
    );
  } else {
    buttonNode = (
      <button
        type="button"
        data-slot="sidebar-menu-button"
        data-sidebar="menu-button"
        data-size={size}
        data-active={isActive}
        className={classes}
        {...props}
      >
        {children}
      </button>
    );
  }

  if (!tooltip) {
    return buttonNode;
  }

  const showTooltip = state === "collapsed" && !isMobile;

  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger asChild>{buttonNode}</TooltipPrimitive.Trigger>
      {showTooltip && (
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            side="right"
            align="center"
            sideOffset={8}
            className="z-50 rounded-lg bg-primary text-on-primary px-2.5 py-1 text-xs font-semibold shadow-md animate-in fade-in-0 zoom-in-95"
          >
            {tooltip}
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      )}
    </TooltipPrimitive.Root>
  );
}

export function SidebarMenuAction({
  className,
  asChild = false,
  showOnHover = false,
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean;
  showOnHover?: boolean;
}) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      type={asChild ? undefined : "button"}
      data-slot="sidebar-menu-action"
      data-sidebar="menu-action"
      className={cn(
        "text-on-surface-variant hover:text-error absolute top-1.5 right-1.5 flex aspect-square w-6 items-center justify-center rounded-full p-0 transition-opacity cursor-pointer group-data-[collapsible=icon]:hidden",
        showOnHover &&
        "opacity-75 sm:opacity-0 sm:group-hover/menu-item:opacity-100 peer-data-[active=true]/menu-button:opacity-100",
        className
      )}
      {...props}
    />
  );
}

export function SidebarMenuBadge({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-menu-badge"
      data-sidebar="menu-badge"
      className={cn(
        "pointer-events-none flex h-5 min-w-5 items-center justify-center rounded-full bg-surface-container px-1.5 font-mono text-[10px] font-semibold tabular-nums text-on-surface-variant select-none group-data-[collapsible=icon]:hidden",
        className
      )}
      {...props}
    />
  );
}

export function SidebarMenuSkeleton({
  className,
  showIcon = true,
  ...props
}: React.ComponentProps<"div"> & { showIcon?: boolean }) {
  return (
    <div
      data-slot="sidebar-menu-skeleton"
      data-sidebar="menu-skeleton"
      className={cn("flex h-8 items-center gap-2 rounded-lg px-2", className)}
      {...props}
    >
      {showIcon && (
        <div className="size-4 rounded-md bg-surface-container animate-pulse shrink-0" />
      )}
      <div className="h-3.5 flex-1 rounded-md bg-surface-container animate-pulse group-data-[collapsible=icon]:hidden" />
    </div>
  );
}

export function SidebarMenuSub({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu-sub"
      data-sidebar="menu-sub"
      className={cn(
        "border-sidebar-border ml-3.5 flex min-w-0 flex-col gap-0.5 border-l pl-2.5 py-0.5",
        "group-data-[collapsible=icon]:hidden",
        className
      )}
      {...props}
    />
  );
}

export function SidebarMenuSubItem({
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-sub-item"
      data-sidebar="menu-sub-item"
      className={cn("group/menu-sub-item relative", className)}
      {...props}
    />
  );
}

export function SidebarMenuSubButton({
  asChild = false,
  render,
  size = "md",
  isActive = false,
  className,
  children,
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean;
  render?: React.ReactElement<Record<string, unknown>>;
  size?: "sm" | "md";
  isActive?: boolean;
}) {
  const classes = cn(
    "flex w-full min-w-0 items-center gap-2 overflow-hidden rounded-lg px-2 py-1.5 text-left outline-none transition-colors cursor-pointer disabled:pointer-events-none disabled:opacity-50 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring [&>span:last-child]:truncate [&>svg]:size-3.5 [&>svg]:shrink-0",
    size === "sm" ? "text-[11.5px]" : "text-[12px]",
    isActive
      ? "bg-primary-container text-primary font-semibold"
      : "text-sidebar-foreground font-normal",
    className
  );

  if (render) {
    return React.cloneElement(
      render,
      {
        "data-slot": "sidebar-menu-sub-button",
        "data-sidebar": "menu-sub-button",
        "data-size": size,
        "data-active": isActive,
        className: cn(classes, render.props.className as string | undefined),
        ...props,
      },
      children ?? (render.props.children as React.ReactNode)
    );
  }

  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      type={asChild ? undefined : "button"}
      data-slot="sidebar-menu-sub-button"
      data-sidebar="menu-sub-button"
      data-size={size}
      data-active={isActive}
      className={classes}
      {...props}
    >
      {children}
    </Comp>
  );
}
