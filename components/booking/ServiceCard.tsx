"use client";

import { Clock, Scissors } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, formatDuration } from "@/lib/utils";
import type { Service } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ServiceCardProps {
  service: Service;
  selected?: boolean;
  onSelect?: (service: Service) => void;
  compact?: boolean;
}

export function ServiceCard({
  service,
  selected,
  onSelect,
  compact,
}: ServiceCardProps) {
  const handleClick = () => onSelect?.(service);

  return (
    <Card
      className={cn(
        "group cursor-pointer overflow-hidden border-gade-gold/20 bg-white/90 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-gade-gold/50 hover:shadow-gade-soft",
        selected && "border-gade-gold bg-gade-gold/10 ring-2 ring-gade-gold/25"
      )}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleClick();
        }
      }}
    >
      <CardContent
        className={cn("relative flex items-start gap-4", compact ? "p-4" : "p-5")}
      >
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-gade-gold/80 via-gade-gold/20 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
        <div className="shrink-0 rounded-full border border-gade-gold/20 bg-gade-cream p-3 text-gade-black transition-colors group-hover:bg-gade-gold">
          <Scissors className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className={cn("font-semibold leading-tight", compact ? "text-base" : "text-lg")}>
            {service.name}
          </h3>
          {!compact && service.description && (
            <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {service.description}
            </p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-full bg-gade-black px-2.5 py-1 font-semibold text-white">
              {formatCurrency(service.price_cents)}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              {formatDuration(service.duration_minutes)}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
