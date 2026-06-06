"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Trash2, Loader2, CalendarOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { formatDateTimeBR } from "@/lib/utils";
import type { BlockedSlot } from "@/lib/types";

const formSchema = z
  .object({
    startDate: z.string().min(1, "Data inicial obrigatória"),
    startTime: z.string().min(1, "Hora inicial obrigatória"),
    endDate: z.string().min(1, "Data final obrigatória"),
    endTime: z.string().min(1, "Hora final obrigatória"),
    reason: z.string().optional().nullable(),
  })
  .refine(
    (d) =>
      new Date(`${d.endDate}T${d.endTime}`) > new Date(`${d.startDate}T${d.startTime}`),
    { message: "Fim deve ser depois do início", path: ["endTime"] }
  );

type FormValues = z.infer<typeof formSchema>;

interface Props {
  initial: BlockedSlot[];
}

export function BlockedSlotsManager({ initial }: Props) {
  const router = useRouter();
  const [blocks, setBlocks] = React.useState(initial);
  const [open, setOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      startDate: "",
      startTime: "12:00",
      endDate: "",
      endTime: "13:00",
      reason: "",
    },
  });

  React.useEffect(() => setBlocks(initial), [initial]);

  const onSubmit = form.handleSubmit(async (values) => {
    setSaving(true);
    try {
      const starts_at = new Date(`${values.startDate}T${values.startTime}:00-03:00`).toISOString();
      const ends_at = new Date(`${values.endDate}T${values.endTime}:00-03:00`).toISOString();
      const res = await fetch("/api/admin/blocked-slots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          starts_at,
          ends_at,
          reason: values.reason?.trim() || null,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Erro");
      }
      const data = await res.json();
      setBlocks((arr) => [...arr, data.block].sort((a, b) => a.starts_at.localeCompare(b.starts_at)));
      toast.success("Bloqueio criado");
      setOpen(false);
      form.reset();
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro");
    } finally {
      setSaving(false);
    }
  });

  const remove = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/blocked-slots/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Erro");
      setBlocks((arr) => arr.filter((b) => b.id !== id));
      toast.success("Bloqueio removido");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro");
    }
  };

  return (
    <>
      <div className="flex justify-end">
        <Button onClick={() => setOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Novo bloqueio
        </Button>
      </div>

      {blocks.length === 0 ? (
        <div className="rounded-lg border border-dashed p-12 text-center text-sm text-muted-foreground">
          Nenhum bloqueio. Use pra almoço, férias ou folga.
        </div>
      ) : (
        <div className="space-y-2">
          {blocks.map((b) => (
            <Card key={b.id}>
              <CardContent className="flex items-center justify-between gap-3 p-4">
                <div className="flex items-center gap-3">
                  <CalendarOff className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">
                      {formatDateTimeBR(b.starts_at)} → {formatDateTimeBR(b.ends_at)}
                    </p>
                    {b.reason && (
                      <p className="text-sm text-muted-foreground">{b.reason}</p>
                    )}
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive hover:text-destructive"
                  onClick={() => remove(b.id)}
                >
                  <Trash2 className="h-4 w-4" />
                  Remover
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Novo bloqueio</DialogTitle>
            <DialogDescription>
              Nenhum cliente conseguirá agendar nesse intervalo.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={onSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="startDate">Data inicial</Label>
                <Input id="startDate" type="date" {...form.register("startDate")} />
              </div>
              <div>
                <Label htmlFor="startTime">Hora inicial</Label>
                <Input id="startTime" type="time" {...form.register("startTime")} />
              </div>
              <div>
                <Label htmlFor="endDate">Data final</Label>
                <Input id="endDate" type="date" {...form.register("endDate")} />
              </div>
              <div>
                <Label htmlFor="endTime">Hora final</Label>
                <Input id="endTime" type="time" {...form.register("endTime")} />
              </div>
            </div>
            {form.formState.errors.endTime && (
              <p className="text-xs text-destructive">
                {form.formState.errors.endTime.message}
              </p>
            )}
            <div>
              <Label htmlFor="reason">Motivo (opcional)</Label>
              <Input
                id="reason"
                placeholder="Ex: Almoço, Férias, Folga..."
                {...form.register("reason")}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Criar bloqueio
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
