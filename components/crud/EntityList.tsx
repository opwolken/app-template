"use client";
import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";

export type EntityListProps<T> = {
  data: T[];
  loading: boolean;
  error?: Error | null;
  renderItem: (item: T) => ReactNode;
  emptyTitle: string;
  emptyAction?: ReactNode;
};

/**
 * Generieke lijst-renderer met loading skeletons + empty state. Per entity
 * lever je `renderItem` aan dat een card/row teruggeeft.
 */
export function EntityList<T extends { id: string }>({
  data,
  loading,
  error,
  renderItem,
  emptyTitle,
  emptyAction,
}: EntityListProps<T>) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-32 w-full" />)}
      </div>
    );
  }
  if (error) {
    return (
      <EmptyState title="Fout bij laden" description={error.message} />
    );
  }
  if (data.length === 0) {
    return <EmptyState title={emptyTitle} action={emptyAction} />;
  }
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {data.map((item) => (
        <div key={item.id}>{renderItem(item)}</div>
      ))}
    </div>
  );
}
