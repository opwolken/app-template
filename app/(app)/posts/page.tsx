"use client";
import Link from "next/link";
import { Plus } from "lucide-react";
import { useCollection } from "@/hooks/useCollection";
import { POSTS_COLLECTION, postSchema, type Post } from "@/lib/entities/post";
import { useT } from "@/lib/i18n/useT";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { EntityList } from "@/components/crud/EntityList";
import { formatDate } from "@/lib/utils/dates";

export default function PostsPage() {
  const t = useT();
  const { isEditor } = useAuth();
  const { data, loading, error } = useCollection<Post>(POSTS_COLLECTION, postSchema as never);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-ink">{t("posts.title")}</h1>
        {isEditor && (
          <Link href="/posts/new">
            <Button><Plus className="h-4 w-4" /> {t("posts.new")}</Button>
          </Link>
        )}
      </div>

      <EntityList<Post>
        data={data}
        loading={loading}
        error={error}
        emptyTitle={t("posts.empty")}
        emptyAction={isEditor ? <Link href="/posts/new"><Button>{t("posts.new")}</Button></Link> : undefined}
        renderItem={(p) => (
          <Link
            href={{ pathname: `/posts/${p.id}` }}
            className="block rounded-lg border border-border bg-surface p-4 transition-shadow hover:shadow-soft"
          >
            <div className="text-xs uppercase tracking-wide text-ink-muted">
              {t(`posts.status.${p.status}`)}
            </div>
            <h3 className="mt-1 line-clamp-2 text-base font-semibold text-ink">{p.title}</h3>
            {p.excerpt && <p className="mt-2 line-clamp-2 text-sm text-ink-muted">{p.excerpt}</p>}
            <div className="mt-3 text-xs text-ink-muted">{formatDate(p.createdAt)}</div>
          </Link>
        )}
      />
    </div>
  );
}
