"use client";
import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, ArrowLeft } from "lucide-react";
import { useDocument } from "@/hooks/useDocument";
import { POSTS_COLLECTION, postSchema, type Post, postsService } from "@/lib/entities/post";
import { useAuth } from "@/hooks/useAuth";
import { useT } from "@/lib/i18n/useT";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { TaxonomyPicker, TaxonomyMultiPicker } from "@/components/taxonomy/TaxonomyPicker";
import { MediaUpload } from "@/components/media/MediaUpload";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatDateTime } from "@/lib/utils/dates";
import type { MediaRef } from "@/lib/entities/media";

export default function PostDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const t = useT();
  const { toast } = useToast();
  const { isEditor } = useAuth();
  const { data, loading, error } = useDocument<Post>(POSTS_COLLECTION, id, postSchema as never);

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (loading) return <Skeleton className="h-64 w-full" />;
  if (error || !data) return <div className="text-danger">{error?.message ?? t("errors.notFound")}</div>;

  async function patch(p: Partial<Post>) {
    setSaving(true);
    try {
      await postsService.update(id, p);
      toast(t("app.save"), "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Opslaan mislukt", "danger");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm(`${t("app.delete")}?`)) return;
    setDeleting(true);
    try {
      await postsService.remove(id);
      router.push("/posts");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Verwijderen mislukt", "danger");
      setDeleting(false);
    }
  }

  function addToGallery(media: MediaRef) {
    void patch({ gallery: [...data!.gallery, media] });
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => router.push("/posts")}>
          <ArrowLeft className="h-4 w-4" /> {t("app.back")}
        </Button>
        {isEditor && (
          <Button variant="danger" onClick={handleDelete} loading={deleting}>
            <Trash2 className="h-4 w-4" /> {t("app.delete")}
          </Button>
        )}
      </div>

      <div className="text-xs text-ink-muted">{formatDateTime(data.createdAt)}</div>

      <Input
        label={t("posts.field.title")}
        defaultValue={data.title}
        onBlur={(e) => e.target.value !== data.title && patch({ title: e.target.value })}
        disabled={!isEditor}
      />
      <Textarea
        label={t("posts.field.excerpt")}
        defaultValue={data.excerpt ?? ""}
        onBlur={(e) => e.target.value !== (data.excerpt ?? "") && patch({ excerpt: e.target.value })}
        disabled={!isEditor}
      />
      <Textarea
        label={t("posts.field.body")}
        defaultValue={data.bodyHtml ?? ""}
        onBlur={(e) => e.target.value !== (data.bodyHtml ?? "") && patch({ bodyHtml: e.target.value })}
        rows={10}
        disabled={!isEditor}
      />

      <TaxonomyPicker
        type="category"
        label={t("posts.field.category")}
        value={data.categoryId}
        onChange={(cId) => patch({ categoryId: cId })}
      />
      <TaxonomyMultiPicker
        type="tag"
        label={t("posts.field.tags")}
        value={data.tagIds}
        onChange={(ids) => patch({ tagIds: ids })}
      />

      {isEditor && (
        <div>
          <label className="mb-2 block text-sm font-medium text-ink">{t("posts.field.gallery")}</label>
          <div className="mb-2 flex flex-wrap gap-2">
            {data.gallery.map((m) => (
              <img key={m.path} src={m.url} alt={m.alt ?? ""} className="h-20 w-20 rounded object-cover" />
            ))}
          </div>
          <MediaUpload folder={`entities/posts/${id}`} onUploaded={addToGallery} multiple label="Foto toevoegen" />
        </div>
      )}

      {saving && <div className="text-xs text-ink-muted">{t("app.loading")}</div>}
    </div>
  );
}
