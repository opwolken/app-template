import { z } from "zod";
import { baseEntitySchema, createEntityService, type BaseEntity } from "./base";
import { mediaRefSchema } from "./media";

/**
 * Post — example "blog-style" entity. Replace or copy to seed your own
 * domain entity (recipe, invoice, house, …). See `.github/skills/new-entity/`.
 */
export const postSchema = baseEntitySchema.extend({
  title:       z.string().min(1).max(200),
  slug:        z.string().min(1).max(200),
  excerpt:     z.string().max(500).optional(),
  bodyHtml:    z.string().optional(),
  status:      z.enum(["draft", "published", "archived"]).default("draft"),
  visibility:  z.enum(["private", "team", "public"]).default("team"),
  categoryId:  z.string().optional(),
  tagIds:      z.array(z.string()).default([]),
  cover:       mediaRefSchema.optional(),
  gallery:     z.array(mediaRefSchema).default([]),
  publishedAt: z.date().optional(),
});

export type Post = z.infer<typeof postSchema> & BaseEntity;

export const POSTS_COLLECTION = "posts";

export const postsService = createEntityService<Post>(POSTS_COLLECTION, postSchema as z.ZodType<Post>);
