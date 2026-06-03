"use client";

import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface WhatsAppLinkProps {
  /** Número no formato 55 + DDD + número, ex: "5511987654321".
   *  Se vazio, lê de process.env.BARBEARIA_WHATSAPP */
  phone?: string;
  /** Mensagem pré-preenchida (será URL-encoded) */
  message: string;
  /** Texto do botão (default: "Falar no WhatsApp") */
  label?: string;
  /** Variante visual do botão (default: "default") */
  variant?: "default" | "outline" | "secondary" | "ghost" | "link";
  /** Tamanho do botão (default: "default") */
  size?: "default" | "sm" | "lg" | "icon";
  /** Abre em nova aba? (default: true) */
  newTab?: boolean;
  /** Classes extras */
  className?: string;
  /** Ícone antes do label? (default: true) */
  showIcon?: boolean;
}

/**
 * Renderiza um botão que abre o WhatsApp com mensagem pré-preenchida
 * usando o esquema wa.me. Não exige SDK — funciona em qualquer
 * dispositivo com WhatsApp instalado.
 */
export function WhatsAppLink({
  phone,
  message,
  label = "Falar no WhatsApp",
  variant = "default",
  size = "default",
  newTab = true,
  className,
  showIcon = true,
}: WhatsAppLinkProps) {
  const number =
    (phone ?? process.env.NEXT_PUBLIC_BARBEARIA_WHATSAPP ?? "").replace(
      /\D/g,
      ""
    );

  if (!number) {
    // Sem número configurado: renderiza desabilitado pra não gerar
    // link quebrado em produção
    return (
      <Button
        type="button"
        disabled
        variant={variant}
        size={size}
        className={cn("cursor-not-allowed opacity-50", className)}
        title="WhatsApp da barbearia não configurado"
      >
        {showIcon && <MessageCircle className="mr-2 h-4 w-4" />}
        {label}
      </Button>
    );
  }

  const url = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

  return (
    <Button
      asChild
      variant={variant}
      size={size}
      className={className}
    >
      <a
        href={url}
        target={newTab ? "_blank" : undefined}
        rel={newTab ? "noopener noreferrer" : undefined}
      >
        {showIcon && <MessageCircle className="mr-2 h-4 w-4" />}
        {label}
      </a>
    </Button>
  );
}
