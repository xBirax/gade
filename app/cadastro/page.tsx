import { Suspense } from "react";
import { Logo } from "@/components/shared/Logo";
import { CadastroForm } from "./CadastroForm";
import { isVipEnabled } from "@/lib/env";
import { notFound } from "next/navigation";

export default function CadastroPage() {
  if (!isVipEnabled()) notFound();

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm">
        <div className="rounded-2xl border bg-card p-8 shadow-sm">
          <div className="flex flex-col items-center gap-3">
            <Logo priority width={64} height={64} />
            <h1 className="text-2xl font-bold">Criar conta</h1>
            <p className="text-sm text-muted-foreground">
              Pra assinar o VIP e ter acesso aos benefícios
            </p>
          </div>
          <div className="mt-6">
            <Suspense fallback={null}>
              <CadastroForm />
            </Suspense>
          </div>
        </div>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Já tem conta?{" "}
          <a href="/login" className="font-medium text-primary underline">
            Entrar
          </a>
        </p>
      </div>
    </main>
  );
}
