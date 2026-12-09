import * as React from "react";
import { cn } from "@/lib/utils";

/** Shimmering placeholder matching shadcn/ui Skeleton styled with LankaCivic surface tokens. */
function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-lg bg-surface-container", className)}
      {...props}
    />
  );
}

export { Skeleton };
