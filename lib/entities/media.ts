import { z } from "zod";

/**
 * MediaRef — opslag-onafhankelijke referentie naar een geüpload bestand.
 * Wordt embedded op entities (bijv. post.cover, post.gallery[]).
 */
export const mediaRefSchema = z.object({
  path:     z.string(),                                 // Storage path (zonder gs://bucket/)
  url:      z.string().url(),                           // Cached download URL
  width:    z.number().int().positive().optional(),
  height:   z.number().int().positive().optional(),
  alt:      z.string().optional(),
  mimeType: z.string().optional(),
  sizeBytes: z.number().int().positive().optional(),
  thumbs:   z.record(z.string(), z.string().url()).optional(), // { "200": url, "600": url, ... }
});

export type MediaRef = z.infer<typeof mediaRefSchema>;
