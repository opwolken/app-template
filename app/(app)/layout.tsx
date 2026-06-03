import type { ReactNode } from "react";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { Nav } from "@/components/layout/Nav";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard requireRole="viewer">
      <div className="min-h-screen bg-surface">
        <Nav />
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      </div>
    </AuthGuard>
  );
}
