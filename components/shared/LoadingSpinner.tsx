import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  /** Tamanho em pixels (default: 24) */
  size?: number;
  /** Texto opcional ao lado do spinner (acessibilidade) */
  label?: string;
  /** Classes extras */
  className?: string;
  /** Centraliza vertical/horizontal no container pai (default: true) */
  centered?: boolean;
}

/**
 * Spinner padrão do app. Usa Loader2 do Lucide (anima com Tailwind).
 * Por padrão centraliza no container — passe centered={false} pra
 * usar inline.
 */
export function LoadingSpinner({
  size = 24,
  label = "Carregando",
  className,
  centered = true,
}: LoadingSpinnerProps) {
  const spinner = (
    <Loader2
      className={cn("animate-spin text-muted-foreground", className)}
      size={size}
      aria-label={label}
      role="status"
    />
  );

  if (!centered) return spinner;

  return (
    <div
      className="flex items-center justify-center p-4"
      role="status"
      aria-label={label}
    >
      {spinner}
    </div>
  );
}
