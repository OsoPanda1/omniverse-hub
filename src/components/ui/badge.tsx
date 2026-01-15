import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 font-rajdhani tracking-wide",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
        secondary: "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive: "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
        outline: "text-foreground border-muted-foreground/30",
        // TAMV Custom Variants
        gold: "border-primary/50 bg-primary/20 text-primary shadow-[0_0_10px_hsla(45,80%,55%,0.2)]",
        cyan: "border-secondary/50 bg-secondary/20 text-secondary shadow-[0_0_10px_hsla(180,85%,45%,0.2)]",
        royal: "border-accent/50 bg-accent/20 text-accent shadow-[0_0_10px_hsla(220,90%,55%,0.2)]",
        free: "border-muted-foreground/30 bg-muted text-muted-foreground",
        premium: "border-primary/50 bg-gradient-to-r from-primary/30 to-primary/20 text-primary",
        vip: "border-secondary/50 bg-gradient-to-r from-secondary/30 to-secondary/20 text-secondary",
        elite: "border-accent/50 bg-gradient-to-r from-accent/30 to-accent/20 text-accent",
        celestial: "border-primary bg-gradient-to-r from-primary/40 via-secondary/40 to-accent/40 text-foreground shadow-[0_0_15px_hsla(45,80%,55%,0.3)]",
        enterprise: "border-foreground/50 bg-gradient-to-r from-foreground/20 to-primary/20 text-foreground font-orbitron",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
