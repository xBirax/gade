"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Pencil, Power, Loader2, Scissors, Clock, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { formatCurrency, formatDuration } from "@/lib/utils";
import type { Service } from "@/lib/types";

const formSchema = z.object({
  name: z.string().min(2, "Nome obrigatório"),
  description: z.string().optional().nullable(),
  duration_minutes: z.number().int().min(5, "Mínimo 5 min").max(240, "Máximo 240 min"),
  price_cents: z.number().int().min(0, "Preço inválido"),
  display_order: z.number().int(),
});

type FormValues = z.infer<typeof formSchema>;

interface Props {
  initialServices: Service[];
}

export function ServicesManager({ initialServices }: Props) {
  const router = useRouter();
  const [services, setServices] = React.useState(initialServices);
  const [editing, setEditing] = React.useState<Service | null>(null);
  const [creating, setCreating] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      duration_minutes: 30,
      price_cents: 5000,
      display_order: 99,
    },
  });

  React.useEffect(() => {
    setServices(initialServices);
  }, [initialServices]);

  const openCreate = () => {
    form.reset({
      name: "",
      description: "",
      duration_minutes: 30,
      price_cents: 5000,
      display_order: Math.max(0, ...services.map((s) => s.display_order)) + 1,
    });
    setEditing(null);
    setCreating(true);
  };

  const openEdit = (svc: Service) => {
    form.reset({
      name: svc.name,
      description: svc.description ?? "",
      duration_minutes: svc.duration_minutes,
      price_cents: svc.price_cents,
      display_order: svc.display_order,
    });
    setEditing(svc);
    setCreating(true);
  };

  const onSubmit = form.handleSubmit(async (values) => {
    setSaving(true);
    try {
      const url = editing
        ? `/api/admin/services/${editing.id}`
        : "/api/admin/services";
      const method = editing ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          description: values.description?.trim() || null,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Erro ao salvar");
      }
      const data = await res.json();
      if (editing) {
        setServices((arr) => arr.map((s) => (s.id === editing.id ? data.service : s)));
        toast.success("Serviço atualizado");
      } else {
        setServices((arr) => [...arr, data.service].sort((a, b) => a.display_order - b.display_order));
        toast.success("Serviço criado");
      }
      setCreating(false);
      setEditing(null);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro");
    } finally {
      setSaving(false);
    }
  });

  const toggleActive = async (svc: Service) => {
    try {
      const res = await fetch(`/api/admin/services/${svc.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !svc.active }),
      });
      if (!res.ok) throw new Error("Erro");
      const data = await res.json();
      setServices((arr) => arr.map((s) => (s.id === svc.id ? data.service : s)));
      toast.success(svc.active ? "Serviço desativado" : "Serviço ativado");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro");
    }
  };

  return (
    <>
      <div className="flex justify-end">
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Novo serviço
        </Button>
      </div>

      {services.length === 0 ? (
        <div className="rounded-lg border border-dashed p-12 text-center text-sm text-muted-foreground">
          Nenhum serviço cadastrado. Crie o primeiro.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <Card
              key={s.id}
              className={s.active ? "" : "opacity-60"}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="rounded-full bg-primary/10 p-2 text-primary">
                    <Scissors className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold">{s.name}</h3>
                    {s.description && (
                      <p className="line-clamp-2 text-xs text-muted-foreground">
                        {s.description}
                      </p>
                    )}
                    <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDuration(s.duration_minutes)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <DollarSign className="h-3 w-3" />
                        {formatCurrency(s.price_cents)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex justify-end gap-1">
                  <Button size="sm" variant="ghost" onClick={() => openEdit(s)}>
                    <Pencil className="h-3 w-3" />
                    Editar
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => toggleActive(s)}
                  >
                    <Power className="h-3 w-3" />
                    {s.active ? "Desativar" : "Ativar"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Editar serviço" : "Novo serviço"}</DialogTitle>
            <DialogDescription>
              {editing ? "Atualize os dados do serviço." : "Adicione um novo serviço ao catálogo."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={onSubmit} className="space-y-3">
            <div>
              <Label htmlFor="name">Nome</Label>
              <Input id="name" placeholder="Ex: Corte Masculino" {...form.register("name")} />
              {form.formState.errors.name && (
                <p className="mt-1 text-xs text-destructive">{form.formState.errors.name.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="description">Descrição</Label>
              <Textarea
                id="description"
                rows={2}
                placeholder="O que está incluso, observações..."
                {...form.register("description")}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="duration_minutes">Duração (min)</Label>
                <Input
                  id="duration_minutes"
                  type="number"
                  min={5}
                  step={5}
                  {...form.register("duration_minutes")}
                />
                {form.formState.errors.duration_minutes && (
                  <p className="mt-1 text-xs text-destructive">
                    {form.formState.errors.duration_minutes.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="price_cents">Preço (centavos)</Label>
                <Input
                  id="price_cents"
                  type="number"
                  min={0}
                  step={100}
                  {...form.register("price_cents")}
                />
                {form.formState.errors.price_cents && (
                  <p className="mt-1 text-xs text-destructive">
                    {form.formState.errors.price_cents.message}
                  </p>
                )}
                <p className="mt-1 text-xs text-muted-foreground">
                  Ex: 5000 = R$ 50,00
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreating(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {editing ? "Salvar" : "Criar"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
