"use client";
import { useCollection } from "./useCollection";
import {
  TAXONOMIES_COLLECTION,
  taxonomySchema,
  type Taxonomy,
  type TaxonomyType,
} from "@/lib/entities/taxonomy";

/**
 * Hook to subscribe to all taxonomy items of a given type, ordered by `order`.
 *
 *   const { data: tags } = useTaxonomy("tag");
 */
export function useTaxonomy(type: TaxonomyType) {
  return useCollection<Taxonomy>(TAXONOMIES_COLLECTION, taxonomySchema as never, { type });
}
