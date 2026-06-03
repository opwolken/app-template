"use client";
import { useEffect, useState } from "react";
import { doc, onSnapshot, type FirestoreError } from "firebase/firestore";
import { z } from "zod";
import { db } from "@/lib/firebase/client";
import { entityConverter, type BaseEntity } from "@/lib/entities/base";

export type DocumentState<T> = {
  data: T | null;
  loading: boolean;
  error: FirestoreError | null;
};

/**
 * Subscribe to a single Firestore document with realtime updates.
 *
 *   const { data, loading } = useDocument("posts", id, postSchema);
 */
export function useDocument<T extends BaseEntity>(
  collectionName: string,
  id: string | null | undefined,
  schema: z.ZodType<T>,
): DocumentState<T> {
  const [state, setState] = useState<DocumentState<T>>({
    data: null,
    loading: !!id,
    error: null,
  });

  useEffect(() => {
    if (!id) {
      setState({ data: null, loading: false, error: null });
      return;
    }
    const conv = entityConverter(schema);
    const ref = doc(db, collectionName, id).withConverter(conv);
    return onSnapshot(
      ref,
      (snap) => {
        setState({
          data: snap.exists() ? snap.data() : null,
          loading: false,
          error: null,
        });
      },
      (error) => setState((s) => ({ ...s, loading: false, error })),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collectionName, id]);

  return state;
}
