import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "accent" | "success" | "warning" | "muted";
  className?: string;
}

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full",
        {
          "bg-muted text-muted-foreground": variant === "default",
          "bg-accent-soft text-accent": variant === "accent",
          "bg-success/10 text-success": variant === "success",
          "bg-warning/10 text-warning": variant === "warning",
          "bg-muted/50 text-muted-foreground": variant === "muted",
        },
        className
      )}
    >
      {children}
    </span>
  );
}
