import Image from "next/image";
import { cn } from "@/lib/utils";

type BrandLogoSize = "xs" | "sm" | "md" | "lg";

const SIZE_CLASSES: Record<BrandLogoSize, string> = {
  xs: "w-6 h-6 rounded-lg",
  sm: "w-7 h-7 sm:w-8 sm:h-8 rounded-lg",
  md: "w-9 h-9 rounded-xl",
  lg: "w-10 h-10 rounded-xl",
};

interface BrandLogoProps {
  size?: BrandLogoSize;
  className?: string;
}

/** GovCompass LK official crest icon rendered from /public/logo.png. */
export function BrandLogo({ size = "md", className }: BrandLogoProps) {
  return (
    <span
      className={cn(
        "relative inline-flex items-center justify-center overflow-hidden bg-primary border border-accent/60 shadow-xs shrink-0",
        SIZE_CLASSES[size],
        className
      )}
    >
      <Image
        src="/logo.png"
        alt="GovCompass LK logo"
        width={48}
        height={48}
        priority
        className="h-full w-full object-cover"
      />
    </span>
  );
}
