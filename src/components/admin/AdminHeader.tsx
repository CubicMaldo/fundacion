import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AdminHeaderProps {
  onOpenMobile: () => void;
  title?: string | undefined;
  subtitle?: string | undefined;
}

export function AdminHeader({ onOpenMobile, title, subtitle }: AdminHeaderProps) {
  return (
    <header className="bg-background border-border sticky top-0 z-20 border-b">
      <div className="flex min-h-16 items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Button
          variant="ghost"
          size="icon"
          onClick={onOpenMobile}
          className="size-11 md:hidden"
          aria-label="Abrir menú de navegación"
        >
          <Menu strokeWidth={1.5} className="size-5" />
        </Button>
        <div className="min-w-0">
          <h1 className="text-brand-green-deep text-2xl leading-tight sm:text-3xl">
            {title ?? "Panel administrativo"}
          </h1>
          {subtitle && (
            <p className="text-muted-foreground mt-0.5 hidden text-sm leading-snug sm:block">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </header>
  );
}
