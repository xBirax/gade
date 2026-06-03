import Image from "next/image";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  width?: number;
  height?: number;
  /** Quando true, dá prioridade no LCP da home */
  priority?: boolean;
  /** Texto alternativo (acessibilidade) */
  alt?: string;
}

/**
 * Logo oficial da GADE Barbearia. Usa /public/logo-gade.png (PNG
 * transparente). Por padrão é renderizada em preto sobre fundo claro
 * — a logo é monocromática (preto) e se adapta bem em dark mode
 * porque o PNG tem alpha.
 */
export function Logo({
  className,
  width = 140,
  height = 140,
  priority = false,
  alt = "GADE Barbearia",
}: LogoProps) {
  return (
    <Image
      src="/logo-gade.png"
      alt={alt}
      width={width}
      height={height}
      priority={priority}
      className={cn("h-auto w-auto", className)}
      style={{ width: `${width}px`, height: `${height}px` }}
    />
  );
}
