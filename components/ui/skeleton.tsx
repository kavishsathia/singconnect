import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        "bg-muted rounded-[var(--radius-md)] skeleton-pulse",
        className
      )}
    />
  );
}

export function CardSkeleton() {
  return (
    <div className="bg-card rounded-[var(--radius-lg)] p-6 shadow-[var(--shadow-rest)] space-y-4">
      <div className="flex items-center gap-3">
        <Skeleton className="w-10 h-10 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="w-24 h-3" />
          <Skeleton className="w-16 h-2" />
        </div>
      </div>
      <Skeleton className="w-full h-4" />
      <Skeleton className="w-3/4 h-4" />
    </div>
  );
}

export function MessageSkeleton() {
  return (
    <div className="flex gap-3 px-4">
      <Skeleton className="w-8 h-8 rounded-full shrink-0" />
      <div className="space-y-2 flex-1">
        <Skeleton className="w-32 h-3" />
        <Skeleton className="w-48 h-8 rounded-[var(--radius-lg)]" />
      </div>
    </div>
  );
}
