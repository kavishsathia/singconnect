import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
}

export function Card({ className, hover = true, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "bg-card rounded-[var(--radius-lg)] p-6",
        "shadow-[var(--shadow-rest)]",
        hover && "hover:shadow-[var(--shadow-hover)] transition-shadow duration-300",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
