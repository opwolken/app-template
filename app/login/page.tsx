"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useT } from "@/lib/i18n/useT";
import { Button } from "@/components/ui/Button";

export default function LoginPage() {
  const { user, loading, signIn } = useAuth();
  const router = useRouter();
  const t = useT();

  useEffect(() => {
    if (!loading && user) router.replace("/posts");
  }, [loading, user, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-6">
      <div className="w-full max-w-sm rounded-lg border border-border bg-surface p-8 shadow-soft">
        <h1 className="text-xl font-semibold text-ink">{t("app.name")}</h1>
        <p className="mt-1 text-sm text-ink-muted">{t("auth.signIn")}</p>
        <Button className="mt-6 w-full" onClick={signIn} loading={loading}>
          {t("auth.signInGoogle")}
        </Button>
      </div>
    </div>
  );
}
