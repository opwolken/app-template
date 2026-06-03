import { Skeleton } from "@/components/ui/Skeleton";

export function AppSkeleton() {
  return (
    <div className="min-h-screen bg-surface p-6">
      <Skeleton className="h-8 w-48" />
      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-32 w-full" />
        ))}
      </div>
    </div>
  );
}
