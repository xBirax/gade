import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { isDemoMode } from "@/lib/services";
import { Logo } from "@/components/shared/Logo";
import { LoginForm } from "./LoginForm";
import { Badge } from "@/components/ui/badge";

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  const demo = isDemoMode();

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm">
        <div className="rounded-2xl border bg-card p-8 shadow-sm">
          <div className="flex flex-col items-center gap-3">
            <Logo priority width={72} height={72} />
            <h1 className="text-2xl font-bold">GADE Admin</h1>
            <p className="text-sm text-muted-foreground">
              Acesse o painel da barbearia
            </p>
            {demo && (
              <Badge variant="outline" className="border-amber-500 text-amber-700">
                Modo demo
              </Badge>
            )}
          </div>
          <div className="mt-6">
            <LoginForm isDemo={demo} />
          </div>
        </div>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Voltar para o <a href="/" className="underline">site</a>
        </p>
      </div>
    </main>
  );
}
