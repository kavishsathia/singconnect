"use client";

import { cn } from "@/lib/utils";
import { forwardRef, type ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "destructive";
  size?: "sm" | "md" | "lg" | "icon";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled}
        className={cn(
          "inline-flex items-center justify-center font-medium transition-all duration-200 cursor-pointer",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          {
            "bg-accent text-accent-foreground hover:bg-accent/90 shadow-[var(--shadow-rest)] hover:shadow-[var(--shadow-hover)]":
              variant === "primary",
            "bg-muted text-foreground hover:bg-muted/80":
              variant === "secondary",
            "text-foreground hover:bg-muted/60":
              variant === "ghost",
            "bg-destructive text-white hover:bg-destructive/90":
              variant === "destructive",
          },
          {
            "h-8 px-3 text-sm rounded-[var(--radius-sm)]": size === "sm",
            "h-10 px-5 text-sm rounded-[var(--radius-md)]": size === "md",
            "h-12 px-6 text-base rounded-[var(--radius-md)]": size === "lg",
            "h-10 w-10 rounded-[var(--radius-md)]": size === "icon",
          },
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
