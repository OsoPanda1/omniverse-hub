import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold ring-offset-background transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 font-rajdhani tracking-wide",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg hover:shadow-xl",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline: "border-2 border-primary bg-transparent text-primary hover:bg-primary hover:text-primary-foreground",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        // TAMV Custom Variants
        hero: "bg-gradient-to-r from-primary via-primary to-primary text-primary-foreground font-orbitron uppercase tracking-widest px-8 py-4 text-base shadow-[0_0_30px_hsla(45,80%,55%,0.4)] hover:shadow-[0_0_50px_hsla(45,80%,55%,0.6)] hover:scale-105 border border-primary/50",
        heroOutline: "border-2 border-secondary bg-transparent text-secondary font-orbitron uppercase tracking-widest px-8 py-4 text-base hover:bg-secondary hover:text-secondary-foreground hover:shadow-[0_0_30px_hsla(180,85%,45%,0.4)] hover:scale-105",
        cyan: "bg-secondary text-secondary-foreground font-semibold shadow-[0_0_20px_hsla(180,85%,45%,0.3)] hover:shadow-[0_0_40px_hsla(180,85%,45%,0.5)] hover:scale-105",
        gold: "bg-primary text-primary-foreground font-semibold shadow-[0_0_20px_hsla(45,80%,55%,0.3)] hover:shadow-[0_0_40px_hsla(45,80%,55%,0.5)] hover:scale-105",
        glass: "backdrop-blur-xl bg-card/50 border border-border/50 text-foreground hover:bg-card/70 hover:border-primary/50",
        membership: "bg-gradient-to-r from-accent/80 via-accent to-accent/80 text-accent-foreground font-orbitron uppercase tracking-wider shadow-lg hover:shadow-[0_0_40px_hsla(220,90%,55%,0.5)] hover:scale-105 border border-accent/30",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-12 rounded-lg px-8 text-base",
        xl: "h-14 rounded-xl px-10 text-lg",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
