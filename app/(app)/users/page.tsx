"use client";
import { useEffect, useState } from "react";
import { auth } from "@/lib/firebase/client";
import { useAuth } from "@/hooks/useAuth";
import { useSetRole } from "@/hooks/useSetRole";
import { ROLES, type Role, roleLabel } from "@/lib/auth/roles";
import { useToast } from "@/components/ui/Toast";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { Skeleton } from "@/components/ui/Skeleton";

type UserRow = { uid: string; email: string | null; displayName: string | null; role: Role };

export default function UsersPage() {
  return (
    <AuthGuard requireRole="admin">
      <UsersInner />
    </AuthGuard>
  );
}

function UsersInner() {
  const { user } = useAuth();
  const setRole = useSetRole();
  const { toast } = useToast();
  const [rows, setRows] = useState<UserRow[] | null>(null);

  useEffect(() => { void load(); }, []);

  async function load() {
    const token = await auth.currentUser?.getIdToken();
    const res = await fetch("/api/users", { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) {
      toast("Kan users niet laden", "danger");
      return;
    }
    setRows(await res.json());
  }

  async function handleChange(uid: string, role: Role) {
    try {
      await setRole(uid, role);
      toast("Rol bijgewerkt", "success");
      await load();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Mislukt", "danger");
    }
  }

  if (!rows) return <Skeleton className="h-64" />;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-ink">Users</h1>
      <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
        {rows.map((r) => (
          <li key={r.uid} className="flex items-center justify-between gap-4 px-4 py-3">
            <div>
              <div className="text-sm text-ink">{r.displayName ?? r.email}</div>
              <div className="text-xs text-ink-muted">{r.email}</div>
            </div>
            <select
              value={r.role ?? ""}
              onChange={(e) => handleChange(r.uid, (e.target.value || null) as Role)}
              disabled={r.uid === user?.uid}
              className="rounded border border-border bg-surface px-2 py-1 text-sm"
            >
              <option value="">{roleLabel(null)}</option>
              {ROLES.map((role) => (
                <option key={role} value={role}>{roleLabel(role)}</option>
              ))}
            </select>
          </li>
        ))}
      </ul>
    </div>
  );
}
