import { z } from "zod";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp,
  type DocumentData,
  type QueryConstraint,
  type FirestoreDataConverter,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";

/**
 * Base shape that every entity in this app has.
 * `createdAt` / `updatedAt` are written by the service via serverTimestamp.
 * `ownerId` is the uid of the user that created the doc; required for
 * per-document security rules.
 */
export const baseEntitySchema = z.object({
  id: z.string(),
  ownerId: z.string(),
  // nullish: a freshly written doc briefly has a pending (null) serverTimestamp
  // before the backend resolves it — tolerate that so realtime reads don't throw.
  createdAt: z.instanceof(Timestamp).nullish(),
  updatedAt: z.instanceof(Timestamp).nullish(),
});

export type BaseEntity = z.infer<typeof baseEntitySchema>;

export type Filters = Partial<Record<string, unknown>> & { _limit?: number };

/**
 * Build a typed Firestore converter from a Zod schema. Strips `id` from the
 * Firestore document body (id lives on the doc reference) and re-adds it on
 * read.
 */
export function entityConverter<T extends BaseEntity>(schema: z.ZodType<T>): FirestoreDataConverter<T> {
  return {
    toFirestore: (data) => {
      // Strip server-managed fields before writing.
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = data;
      return rest as DocumentData;
    },
    fromFirestore: (snap) => {
      const data = snap.data();
      return schema.parse({ id: snap.id, ...data });
    },
  };
}

/**
 * Generic CRUD service factory. Returns list / get / create / update / remove.
 * Per entity: `const postsService = createEntityService("posts", postSchema);`
 */
export function createEntityService<T extends BaseEntity>(
  collectionName: string,
  schema: z.ZodType<T>,
) {
  const conv = entityConverter(schema);
  const colRef = () => collection(db, collectionName).withConverter(conv);
  const docRef = (id: string) => doc(db, collectionName, id).withConverter(conv);

  function buildQuery(filters: Filters = {}) {
    const constraints: QueryConstraint[] = [];
    for (const [key, value] of Object.entries(filters)) {
      if (key === "_limit") continue;
      if (value === undefined || value === null) continue;
      constraints.push(where(key, "==", value));
    }
    constraints.push(orderBy("createdAt", "desc"));
    if (filters._limit) constraints.push(limit(filters._limit));
    return query(colRef(), ...constraints);
  }

  return {
    async list(filters: Filters = {}): Promise<T[]> {
      const snap = await getDocs(buildQuery(filters));
      return snap.docs.map((d) => d.data());
    },

    async get(id: string): Promise<T | null> {
      const snap = await getDoc(docRef(id));
      return snap.exists() ? snap.data() : null;
    },

    async create(input: Omit<T, "id" | "createdAt" | "updatedAt">): Promise<string> {
      const id = crypto.randomUUID();
      // Write WITHOUT the converter: `toFirestore` strips createdAt/updatedAt,
      // which would silently drop the serverTimestamp() we set here and leave
      // the doc without a createdAt — excluding it from every orderBy(createdAt)
      // query. `id` lives on the ref, so it isn't stored in the body.
      await setDoc(doc(db, collectionName, id), {
        ...input,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return id;
    },

    async update(id: string, patch: Partial<Omit<T, "id" | "createdAt" | "ownerId">>): Promise<void> {
      await updateDoc(doc(db, collectionName, id), {
        ...patch,
        updatedAt: serverTimestamp(),
      });
    },

    async remove(id: string): Promise<void> {
      await deleteDoc(doc(db, collectionName, id));
    },
  };
}
