"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { auth } from "@/lib/firebase/client";
import { postsService } from "@/lib/entities/post";
import { useT } from "@/lib/i18n/useT";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { TaxonomyPicker, TaxonomyMultiPicker } from "@/components/taxonomy/TaxonomyPicker";
import { slugify } from "@/lib/utils/slugify";

export default function NewPostPage() {
  const router = useRouter();
  const t = useT();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title:      "",
    slug:       "",
    excerpt:    "",
    bodyHtml:   "",
    categoryId: undefined as string | undefined,
    tagIds:     [] as string[],
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!auth.currentUser) return;
    setSaving(true);
    try {
      const id = await postsService.create({
        title:      form.title,
        slug:       form.slug || slugify(form.title),
        excerpt:    form.excerpt || undefined,
        bodyHtml:   form.bodyHtml || undefined,
        status:     "draft",
        visibility: "team",
        categoryId: form.categoryId,
        tagIds:     form.tagIds,
        gallery:    [],
        ownerId:    auth.currentUser.uid,
      });
      toast("Post aangemaakt", "success");
      router.push(`/posts/${id}`);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Aanmaken mislukt", "danger");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold text-ink">{t("posts.new")}</h1>

      <Input
        label={t("posts.field.title")}
        value={form.title}
        onChange={(e) => setForm({ ...form, title: e.target.value, slug: form.slug || slugify(e.target.value) })}
        required
      />
      <Input
        label={t("posts.field.slug")}
        value={form.slug}
        onChange={(e) => setForm({ ...form, slug: e.target.value })}
        hint="Auto-gegenereerd uit titel; je kan overschrijven."
      />
      <Textarea
        label={t("posts.field.excerpt")}
        value={form.excerpt}
        onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
      />
      <Textarea
        label={t("posts.field.body")}
        value={form.bodyHtml}
        onChange={(e) => setForm({ ...form, bodyHtml: e.target.value })}
        rows={10}
      />
      <TaxonomyPicker
        type="category"
        label={t("posts.field.category")}
        value={form.categoryId}
        onChange={(id) => setForm({ ...form, categoryId: id })}
      />
      <TaxonomyMultiPicker
        type="tag"
        label={t("posts.field.tags")}
        value={form.tagIds}
        onChange={(ids) => setForm({ ...form, tagIds: ids })}
      />

      <div className="flex items-center gap-2">
        <Button type="submit" loading={saving}>{t("app.save")}</Button>
        <Button type="button" variant="ghost" onClick={() => router.back()}>{t("app.cancel")}</Button>
      </div>
    </form>
  );
}
