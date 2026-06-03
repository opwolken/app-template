"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useT } from "@/lib/i18n/useT";
import { UserMenu } from "@/components/auth/UserMenu";
import { cn } from "@/lib/utils/cn";

export function Nav() {
  const t = useT();
  const path = usePathname();
  const { isAdmin } = useAuth();

  const links = [
    { href: "/posts",      label: t("posts.nav") },
    { href: "/taxonomies", label: t("taxonomies.nav") },
    ...(isAdmin ? [{ href: "/users", label: "Users" }] : []),
  ];

  return (
    <header className="border-b border-border bg-surface">
      <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-6 px-4">
        <Link href="/" className="text-base font-semibold text-ink">
          {t("app.name")}
        </Link>
        <ul className="flex items-center gap-1">
          {links.map((l) => {
            const active = path?.startsWith(l.href);
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={cn(
                    "rounded px-3 py-1.5 text-sm transition-colors",
                    active ? "bg-surface-2 text-ink" : "text-ink-muted hover:bg-surface-2 hover:text-ink",
                  )}
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>
        <UserMenu />
      </nav>
    </header>
  );
}
