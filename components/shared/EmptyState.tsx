import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  /** Ícone a exibir (Lucide) */
  icon?: LucideIcon;
  /** Título principal */
  title: string;
  /** Descrição (opcional) */
  description?: string;
  /** Ação (botão/cta) opcional */
  action?: React.ReactNode;
  /** Classes extras */
  className?: string;
}

/**
 * Estado vazio padrão: ícone + título + descrição + ação opcional.
 * Usado em listas (agendamentos, clientes, pagamentos) e telas de
 * "ainda não tem nada aqui".
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-muted/30 px-6 py-12 text-center",
        className
      )}
    >
      {Icon && (
        <div className="rounded-full bg-muted p-3 text-muted-foreground">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="text-lg font-semibold">{title}</h3>
      {description && (
        <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
