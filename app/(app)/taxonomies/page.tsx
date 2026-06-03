"use client";
import Link from "next/link";
import { taxonomyTypes } from "@/lib/entities/taxonomy";
import { useT } from "@/lib/i18n/useT";

export default function TaxonomiesIndex() {
  const t = useT();
  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-ink">{t("taxonomies.nav")}</h1>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {taxonomyTypes.map((type) => (
          <li key={type}>
            <Link
              href={{ pathname: `/taxonomies/${type}` }}
              className="block rounded-lg border border-border bg-surface p-4 hover:shadow-soft"
            >
              <div className="text-base font-semibold text-ink capitalize">{type}</div>
              <div className="mt-1 text-xs text-ink-muted">Beheer labels</div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
