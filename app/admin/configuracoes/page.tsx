import { getStoredGoogleTokens } from "@/lib/google-token";
import { ConfiguracoesClient } from "./ConfiguracoesClient";

export default async function ConfiguracoesPage({
  searchParams,
}: {
  searchParams: { google?: string; reason?: string };
}) {
  const tokens = await getStoredGoogleTokens();
  const status = {
    connected: !!tokens.refreshToken,
    connectedAt: tokens.connectedAt,
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Configurações</h1>
        <p className="text-sm text-muted-foreground">
          Integrações e dados da barbearia
        </p>
      </div>

      <ConfiguracoesClient
        googleStatus={status}
        flashMessage={searchParams.google}
        flashReason={searchParams.reason}
      />
    </div>
  );
}
