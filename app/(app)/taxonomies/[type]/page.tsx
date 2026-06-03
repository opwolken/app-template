"use client";
import { use, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { auth } from "@/lib/firebase/client";
import { useTaxonomy } from "@/hooks/useTaxonomy";
import { taxonomyService, taxonomyTypes, type TaxonomyType } from "@/lib/entities/taxonomy";
import { useAuth } from "@/hooks/useAuth";
import { useT } from "@/lib/i18n/useT";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { slugify } from "@/lib/utils/slugify";
import { notFound } from "next/navigation";

export default function TaxonomyTypePage({ params }: { params: Promise<{ type: string }> }) {
  const { type: typeParam } = use(params);
  const t = useT();
  const { toast } = useToast();
  const { isEditor } = useAuth();

  if (!(taxonomyTypes as readonly string[]).includes(typeParam)) notFound();
  const type = typeParam as TaxonomyType;

  const { data, loading } = useTaxonomy(type);
  const [name, setName] = useState("");
  const [adding, setAdding] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!auth.currentUser || !name.trim()) return;
    setAdding(true);
    try {
      await taxonomyService.create({
        type,
        name: name.trim(),
        slug: slugify(name),
        order: data.length,
        ownerId: auth.currentUser.uid,
      });
      setName("");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Aanmaken mislukt", "danger");
    } finally {
      setAdding(false);
    }
  }

  async function handleRemove(id: string) {
    if (!confirm(`${t("app.delete")}?`)) return;
    try { await taxonomyService.remove(id); }
    catch (err) { toast(err instanceof Error ? err.message : "Verwijderen mislukt", "danger"); }
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="mb-6 text-2xl font-semibold text-ink capitalize">{type}</h1>

      {isEditor && (
        <form onSubmit={handleAdd} className="mb-6 flex gap-2">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("taxonomies.field.name")}
            className="flex-1"
          />
          <Button type="submit" loading={adding}>
            <Plus className="h-4 w-4" /> {t("app.create")}
          </Button>
        </form>
      )}

      {loading ? (
        <Skeleton className="h-40" />
      ) : (
        <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
          {data.map((item) => (
            <li key={item.id} className="flex items-center justify-between px-4 py-2">
              <div>
                <div className="text-sm text-ink">{item.name}</div>
                <div className="text-xs text-ink-muted">{item.slug}</div>
              </div>
              {isEditor && (
                <button
                  onClick={() => handleRemove(item.id)}
                  className="rounded p-2 text-ink-muted hover:bg-surface-2 hover:text-danger"
                  aria-label={t("app.delete")}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
