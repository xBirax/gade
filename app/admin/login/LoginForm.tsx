"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Loader2, LogIn, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LoginForm({ isDemo }: { isDemo: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleGoogle = async () => {
    setLoading(true);
    setError(null);
    try {
      await signIn("google", { callbackUrl: "/admin" });
    } catch {
      setError("Falha no login com Google");
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/demo-login", { method: "POST" });
      if (res.ok) {
        router.push("/admin");
        router.refresh();
      } else {
        setError("Não foi possível entrar em modo demo");
      }
    } catch {
      setError("Erro de conexão");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <Button
        type="button"
        onClick={handleGoogle}
        disabled={loading}
        className="w-full"
        size="lg"
        variant="outline"
      >
        {loading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <LogIn className="mr-2 h-4 w-4" />
        )}
        Entrar com Google
      </Button>

      {isDemo && (
        <Button
          type="button"
          onClick={handleDemo}
          disabled={loading}
          className="w-full"
          size="lg"
          variant="default"
        >
          {loading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="mr-2 h-4 w-4" />
          )}
          Entrar em modo demo
        </Button>
      )}

      {error && (
        <p className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</p>
      )}

      <p className="text-center text-xs text-muted-foreground">
        Apenas o email autorizado em <code>ADMIN_EMAILS</code> consegue entrar.
      </p>
    </div>
  );
}
