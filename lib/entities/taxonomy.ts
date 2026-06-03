import { z } from "zod";
import { baseEntitySchema, createEntityService, type BaseEntity } from "./base";

/**
 * Generieke taxonomie-collection. Eén collection (`taxonomies`) voor alle
 * label-types met `type` als discriminator. Voor schaal-redenen kan je een
 * type promoveren naar zijn eigen collection — zie `.github/skills/new-taxonomy/`.
 */
export const taxonomyTypes = ["category", "tag", "cuisine", "season"] as const;
export type TaxonomyType = (typeof taxonomyTypes)[number];

export const taxonomySchema = baseEntitySchema.extend({
  type:        z.enum(taxonomyTypes),
  name:        z.string().min(1).max(100),
  slug:        z.string().min(1).max(100),
  color:       z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  description: z.string().max(280).optional(),
  order:       z.number().int().default(0),
  deletedAt:   z.date().optional(),
});

export type Taxonomy = z.infer<typeof taxonomySchema> & BaseEntity;

export const TAXONOMIES_COLLECTION = "taxonomies";

export const taxonomyService = createEntityService<Taxonomy>(
  TAXONOMIES_COLLECTION,
  taxonomySchema as z.ZodType<Taxonomy>,
);
