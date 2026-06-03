import { onDocumentWritten } from "firebase-functions/v2/firestore";
import { logger } from "firebase-functions/v2";

const REGION = "europe-west4";

/**
 * Voorbeeld Firestore-trigger. Reageert op create/update/delete in `posts/`.
 * Gebruik dit patroon om: een zoek-index te updaten (Algolia/Typesense),
 * een notificatie te sturen, een aggregaat-doc bij te werken, etc.
 */
export const onPostWritten = onDocumentWritten(
  { region: REGION, document: "posts/{id}" },
  async (event) => {
    const before = event.data?.before.data();
    const after  = event.data?.after.data();

    if (!after) {
      logger.info("Post deleted", { id: event.params.id });
      return;
    }
    if (!before) {
      logger.info("Post created", { id: event.params.id, title: after.title });
      return;
    }
    if (before.status !== after.status) {
      logger.info("Post status changed", {
        id: event.params.id,
        from: before.status,
        to:   after.status,
      });
    }
  },
);
