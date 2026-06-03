"use client";
import { useAuth } from "@/hooks/useAuth";
import { useT } from "@/lib/i18n/useT";
import { Button } from "@/components/ui/Button";

export function NoAccess() {
  const { user, signOut } = useAuth();
  const t = useT();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-6">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-semibold text-ink">{t("auth.noAccess")}</h1>
        <p className="mt-2 text-sm text-ink-muted">{t("auth.noAccessDetail")}</p>
        {user && (
          <p className="mt-6 text-xs text-ink-muted">
            Ingelogd als <span className="font-mono">{user.email}</span>
          </p>
        )}
        <Button variant="secondary" className="mt-4" onClick={signOut}>
          {t("auth.signOut")}
        </Button>
      </div>
    </div>
  );
}
