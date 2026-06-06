import Link from "next/link";
import { Logo } from "@/components/shared/Logo";
import { requireAdmin } from "@/lib/admin-auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { LogoutButton } from "@/components/admin/Sidebar";
import { Badge } from "@/components/ui/badge";
import { isDemoMode } from "@/lib/services";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdmin();
  const demo = isDemoMode();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur">
        <div className="flex h-16 items-center justify-between gap-2 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="flex items-center gap-2">
              <Logo priority width={44} height={44} />
              <span className="hidden font-semibold sm:inline">GADE Admin</span>
            </Link>
            {demo && (
              <Badge variant="outline" className="border-amber-500 text-amber-700">
                Demo
              </Badge>
            )}
            {session.isDemo && (
              <Badge variant="secondary" className="text-xs">
                Logado como demo
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium">{session.name ?? session.email}</p>
              <p className="text-xs text-muted-foreground">{session.email}</p>
            </div>
            <LogoutButton isDemo={session.isDemo} />
          </div>
        </div>
      </header>
      <AdminShell>{children}</AdminShell>
    </div>
  );
}
