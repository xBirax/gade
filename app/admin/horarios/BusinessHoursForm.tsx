"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import type { BusinessHour } from "@/lib/types";

interface Props {
  initial: BusinessHour[];
  weekdays: string[];
}

type Draft = Record<number, { open_time: string; close_time: string; active: boolean }>;

export function BusinessHoursForm({ initial, weekdays }: Props) {
  const router = useRouter();
  const [draft, setDraft] = React.useState<Draft>(() => {
    const d: Draft = {};
    initial.forEach((h) => {
      d[h.day_of_week] = {
        open_time: h.open_time.slice(0, 5),
        close_time: h.close_time.slice(0, 5),
        active: h.active,
      };
    });
    return d;
  });
  const [saving, setSaving] = React.useState<number | null>(null);

  const update = (dow: number, patch: Partial<Draft[number]>) => {
    setDraft((d) => ({ ...d, [dow]: { ...d[dow], ...patch } }));
  };

  const save = async (dow: number) => {
    const h = draft[dow];
    if (!h) return;
    setSaving(dow);
    try {
      const res = await fetch("/api/admin/business-hours", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          day_of_week: dow,
          open_time: h.open_time,
          close_time: h.close_time,
          active: h.active,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Erro");
      }
      toast.success(weekdays[dow] + " salvo");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro");
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="space-y-3">
      {weekdays.map((day, dow) => {
        const h = draft[dow];
        if (!h) return null;
        return (
          <Card key={dow}>
            <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-end">
              <div className="flex items-center gap-3 sm:w-48">
                <Switch
                  checked={h.active}
                  onCheckedChange={(v) => update(dow, { active: v })}
                  aria-label={`${day} ${h.active ? "aberto" : "fechado"}`}
                />
                <Label className="cursor-pointer text-base font-medium">
                  {day}
                </Label>
              </div>
              {h.active ? (
                <>
                  <div className="flex-1">
                    <Label htmlFor={`open-${dow}`} className="text-xs text-muted-foreground">
                      Abre
                    </Label>
                    <Input
                      id={`open-${dow}`}
                      type="time"
                      value={h.open_time}
                      onChange={(e) => update(dow, { open_time: e.target.value })}
                    />
                  </div>
                  <div className="flex-1">
                    <Label htmlFor={`close-${dow}`} className="text-xs text-muted-foreground">
                      Fecha
                    </Label>
                    <Input
                      id={`close-${dow}`}
                      type="time"
                      value={h.close_time}
                      onChange={(e) => update(dow, { close_time: e.target.value })}
                    />
                  </div>
                </>
              ) : (
                <p className="flex-1 text-sm italic text-muted-foreground">Fechado</p>
              )}
              <Button onClick={() => save(dow)} disabled={saving === dow}>
                {saving === dow ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Salvar
              </Button>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
