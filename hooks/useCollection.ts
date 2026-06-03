"use client";
import { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  type QueryConstraint,
  type FirestoreError,
} from "firebase/firestore";
import { z } from "zod";
import { db } from "@/lib/firebase/client";
import { entityConverter, type BaseEntity, type Filters } from "@/lib/entities/base";

export type CollectionState<T> = {
  data: T[];
  loading: boolean;
  error: FirestoreError | null;
};

/**
 * Subscribe to a Firestore collection with realtime updates.
 *
 *   const { data, loading } = useCollection("posts", postSchema, { status: "published" });
 */
export function useCollection<T extends BaseEntity>(
  collectionName: string,
  schema: z.ZodType<T>,
  filters: Filters = {},
): CollectionState<T> {
  const [state, setState] = useState<CollectionState<T>>({
    data: [],
    loading: true,
    error: null,
  });

  const filterKey = JSON.stringify(filters);

  useEffect(() => {
    const conv = entityConverter(schema);
    const constraints: QueryConstraint[] = [];
    for (const [key, value] of Object.entries(filters)) {
      if (key === "_limit") continue;
      if (value === undefined || value === null) continue;
      constraints.push(where(key, "==", value));
    }
    constraints.push(orderBy("createdAt", "desc"));
    if (filters._limit) constraints.push(limit(filters._limit));

    const q = query(collection(db, collectionName).withConverter(conv), ...constraints);

    const unsub = onSnapshot(
      q,
      (snap) => {
        setState({
          data: snap.docs.map((d) => d.data()),
          loading: false,
          error: null,
        });
      },
      (error) => setState((s) => ({ ...s, loading: false, error })),
    );
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collectionName, filterKey]);

  return state;
}
