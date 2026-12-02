import emblemUrl from "@/assets/logo-emblem.svg";
import { cn } from "@/lib/utils";

export interface LogoProps {
  variant?: "horizontal" | "vertical" | "emblem" | "full";
  invert?: boolean;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  showSubtitle?: boolean;
  subtitleClassName?: string;
}

const SIZE_MAP = {
  sm: { emblem: "size-8 sm:size-9", brandText: "text-base sm:text-lg", gap: "gap-2.5" },
  md: { emblem: "size-9 sm:size-11", brandText: "text-lg sm:text-xl", gap: "gap-2.5 sm:gap-3" },
  lg: { emblem: "size-12 sm:size-14", brandText: "text-2xl sm:text-3xl", gap: "gap-3" },
  xl: { emblem: "size-16 sm:size-20", brandText: "text-3xl sm:text-4xl", gap: "gap-4" },
} as const;

export function EmblemSvg({ className }: { className?: string }) {
  return (
    <img
      src={emblemUrl}
      alt=""
      aria-hidden="true"
      width={296}
      height={280}
      className={cn("size-full shrink-0 select-none object-contain", className)}
    />
  );
}

export function Logo({
  variant = "horizontal",
  invert = false,
  size = "md",
  className,
  showSubtitle = true,
  subtitleClassName,
}: LogoProps) {
  const s = SIZE_MAP[size];
  const wordmarkTone = invert ? "text-primary-foreground" : "text-brand-green-deep";
  const subtitleTone = invert ? "text-brand-gold-on-dark" : "text-brand-green-deep";

  if (variant === "emblem") {
    return (
      <span className={cn("inline-flex shrink-0 items-center justify-center", s.emblem, className)}>
        <EmblemSvg />
      </span>
    );
  }

  const isVertical = variant === "vertical" || variant === "full";
  const isStart = className?.includes("items-start");
  const alignClass = isStart ? "items-start text-left" : "items-center text-center";

  if (isVertical) {
    return (
      <div className={cn("inline-flex flex-col", alignClass, className)}>
        <div className={cn(variant === "full" ? "size-36" : s.emblem, "mb-2")}>
          <EmblemSvg />
        </div>
        <div className={cn("flex flex-col leading-none select-none", alignClass)}>
          <span
            className={cn("font-display font-semibold tracking-tight", s.brandText, wordmarkTone)}
          >
            FUNASF
          </span>
          {showSubtitle && (
            <span
              className={cn(
                "mt-1 text-xs leading-snug font-medium",
                subtitleTone,
                subtitleClassName,
              )}
            >
              Fundación Internacional Amigos Sin Fronteras
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex items-center", s.gap, className)}>
      <span className={cn("relative shrink-0", s.emblem)}>
        <EmblemSvg />
      </span>
      <div className="flex flex-col justify-center leading-none select-none">
        <span
          className={cn("font-display font-semibold tracking-tight", s.brandText, wordmarkTone)}
        >
          FUNASF
        </span>
        {showSubtitle && (
          <span
            className={cn(
              "mt-0.5 text-xs leading-tight font-medium",
              subtitleTone,
              subtitleClassName,
            )}
          >
            Amigos Sin Fronteras
          </span>
        )}
      </div>
    </div>
  );
}
