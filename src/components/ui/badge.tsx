import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/** Etiqueta de estado. Los tonos salen de los tokens de estado de `styles.css`. */
const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        destructive: "border-transparent bg-destructive text-destructive-foreground",
        outline: "text-foreground",
        success: "border-success-border bg-success-soft text-success-deep",
        warning: "border-warning-border bg-warning-soft text-warning-deep",
        danger: "border-danger-border bg-danger-soft text-danger-deep",
        info: "border-info-border bg-info-soft text-info-deep",
        neutral: "border-border bg-surface-strong text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

/** Mismas clases para elementos que no son `Badge` (por ejemplo un `span` o un botón). */
export const tonoEstado = {
  success: "border-success-border bg-success-soft text-success-deep",
  warning: "border-warning-border bg-warning-soft text-warning-deep",
  danger: "border-danger-border bg-danger-soft text-danger-deep",
  info: "border-info-border bg-info-soft text-info-deep",
  neutral: "border-border bg-surface-strong text-foreground",
} as const;

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
