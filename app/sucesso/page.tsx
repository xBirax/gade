import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function SuccessPage() {
  return (
    <main className="min-h-screen bg-background px-4 py-10 text-foreground md:px-6">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-center">
        <Card className="w-full">
          <CardHeader className="space-y-2">
            <p className="text-sm uppercase tracking-[0.25em] text-muted-foreground">Agendamento confirmado</p>
            <CardTitle className="text-3xl">Tudo pronto para o próximo passo!</CardTitle>
            <CardDescription>
              O fluxo de agendamento foi integrado na base do app. Agora o próximo passo é ligar o banco real e o envio de confirmação.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">Esta página é o ponto de retorno do formulário inicial de agendamento, já preparado para a próxima etapa de integração com Supabase e Google Calendar.</p>
            <div className="flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/agendar">Novo agendamento</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/">Voltar para a home</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
