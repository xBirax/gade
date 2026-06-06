import { Suspense } from "react";
import { Logo } from "@/components/shared/Logo";
import { LoginForm } from "./LoginForm";
import { isVipEnabled } from "@/lib/env";
import { notFound } from "next/navigation";

interface LoginPageProps {
  searchParams: { next?: string };
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  if (!isVipEnabled()) notFound();

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm">
        <div className="rounded-2xl border bg-card p-8 shadow-sm">
          <div className="flex flex-col items-center gap-3">
            <Logo priority width={64} height={64} />
            <h1 className="text-2xl font-bold">Entrar</h1>
            <p className="text-sm text-muted-foreground">
              Acesse sua conta VIP
            </p>
          </div>
          <div className="mt-6">
            <Suspense fallback={null}>
              <LoginForm next={searchParams.next} />
            </Suspense>
          </div>
        </div>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Não tem conta?{" "}
          <a href="/cadastro" className="font-medium text-primary underline">
            Cadastre-se
          </a>
        </p>
      </div>
    </main>
  );
}
