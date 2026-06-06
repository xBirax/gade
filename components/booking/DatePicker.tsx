"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface DatePickerProps {
  selected?: string; // yyyy-mm-dd
  onSelect: (date: string) => void;
}

const WEEKDAYS_PT_SHORT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MONTHS_PT = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

function toISO(d: Date): string {
  const y = d.getFullYear();
  const m = (d.getMonth() + 1).toString().padStart(2, "0");
  const day = d.getDate().toString().padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function isPast(dateISO: string): boolean {
  const today = toISO(new Date());
  return dateISO < today;
}

export function DatePicker({ selected, onSelect }: DatePickerProps) {
  // Estado interno: mês visível (primeiro dia)
  const today = new Date();
  const [viewYear, setViewYear] = React.useState(today.getFullYear());
  const [viewMonth, setViewMonth] = React.useState(today.getMonth());

  const firstDay = new Date(viewYear, viewMonth, 1);
  const lastDay = new Date(viewYear, viewMonth + 1, 0);
  const startWeekday = firstDay.getDay();
  const daysInMonth = lastDay.getDate();

  const cells: Array<{ date?: Date; iso?: string }> = [];
  for (let i = 0; i < startWeekday; i++) cells.push({});
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(viewYear, viewMonth, d);
    cells.push({ date, iso: toISO(date) });
  }

  const goPrev = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };
  const goNext = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className="w-full">
      <div className="mb-4 flex items-center justify-between">
        <Button type="button" variant="outline" size="icon" onClick={goPrev} aria-label="Mês anterior">
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <h3 className="text-lg font-semibold capitalize">
          {MONTHS_PT[viewMonth]} {viewYear}
        </h3>
        <Button type="button" variant="outline" size="icon" onClick={goNext} aria-label="Próximo mês">
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted-foreground">
        {WEEKDAYS_PT_SHORT.map((d) => (
          <div key={d} className="py-2">{d}</div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((cell, i) => {
          if (!cell.date || !cell.iso) {
            return <div key={i} className="aspect-square" />;
          }
          const past = isPast(cell.iso);
          const isSelected = cell.iso === selected;
          const isToday = cell.iso === toISO(today);
          return (
            <button
              key={i}
              type="button"
              disabled={past}
              onClick={() => onSelect(cell.iso!)}
              className={cn(
                "aspect-square rounded-md text-sm font-medium transition-colors",
                "hover:bg-primary/10 focus:outline-none focus:ring-2 focus:ring-primary/30",
                past && "text-muted-foreground/40 cursor-not-allowed hover:bg-transparent",
                isSelected && "bg-primary text-primary-foreground hover:bg-primary",
                !isSelected && !past && isToday && "ring-1 ring-primary",
                !isSelected && !past && !isToday && "text-foreground"
              )}
            >
              {cell.date.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}
