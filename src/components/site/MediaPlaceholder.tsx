import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function MediaPlaceholder({
  label,
  className,
  tone = "light",
}: {
  label: string;
  className?: string;
  tone?: "light" | "dark";
}) {
  return (
    <div
      role="img"
      aria-label={`Imagen institucional pendiente: ${label}`}
      className={cn(
        "flex h-full min-h-60 w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-6 text-center",
        tone === "light"
          ? "border-border-strong bg-surface text-brand-green-deep"
          : "border-primary-foreground/30 bg-primary-foreground/5 text-foliage-mist",
        className,
      )}
    >
      <ImageIcon aria-hidden="true" strokeWidth={1.5} className="size-6 shrink-0 opacity-70" />
      <span className="max-w-72 text-sm font-medium">{label}</span>
    </div>
  );
}
