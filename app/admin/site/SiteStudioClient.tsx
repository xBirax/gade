"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Eye,
  HelpCircle,
  Loader2,
  MessageSquare,
  Palette,
  Plus,
  Save,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type {
  SiteDifferential,
  SiteFaq,
  SiteSettings,
  SiteTestimonial,
} from "@/lib/site-settings";

type Props = {
  initialSettings: SiteSettings;
};

const TAB_CLASS = "grid gap-4 lg:grid-cols-2";

export function SiteStudioClient({ initialSettings }: Props) {
  const router = useRouter();
  const [settings, setSettings] = React.useState(initialSettings);
  const [saving, setSaving] = React.useState(false);

  const setField = <K extends keyof SiteSettings>(
    key: K,
    value: SiteSettings[K]
  ) => setSettings((current) => ({ ...current, [key]: value }));

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/site-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao salvar");
      setSettings(data.settings);
      toast.success("Site atualizado");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao salvar");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
      <Card className="min-w-0">
        <CardHeader className="gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">Editor visual</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Campos escritos como aparecem para o cliente. Salve e veja no site.
            </p>
          </div>
          <Button onClick={save} disabled={saving}>
            {saving ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            Salvar alteracoes
          </Button>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="identidade" className="w-full">
            <TabsList className="mb-5 h-auto flex-wrap justify-start">
              <TabsTrigger value="identidade">
                <Palette className="mr-1.5 h-4 w-4" />
                Identidade
              </TabsTrigger>
              <TabsTrigger value="home">
                <Sparkles className="mr-1.5 h-4 w-4" />
                Home
              </TabsTrigger>
              <TabsTrigger value="conteudo">
                <MessageSquare className="mr-1.5 h-4 w-4" />
                Conteudo
              </TabsTrigger>
              <TabsTrigger value="faq">
                <HelpCircle className="mr-1.5 h-4 w-4" />
                FAQ
              </TabsTrigger>
              <TabsTrigger value="seo">
                <Search className="mr-1.5 h-4 w-4" />
                Contato/SEO
              </TabsTrigger>
            </TabsList>

            <TabsContent value="identidade" className={TAB_CLASS}>
              <Field
                label="Nome da barbearia"
                help="Aparece no topo, rodape e cartao de marca."
              >
                <Input
                  value={settings.brandName}
                  onChange={(e) => setField("brandName", e.target.value)}
                />
              </Field>
              <Field label="Subtitulo da marca" help="Ex: Barbearia, Studio, Barber Shop.">
                <Input
                  value={settings.brandSubtitle}
                  onChange={(e) => setField("brandSubtitle", e.target.value)}
                />
              </Field>
              <ColorField
                label="Cor principal"
                value={settings.themeAccentColor}
                onChange={(value) => setField("themeAccentColor", value)}
              />
              <ColorField
                label="Fundo claro"
                value={settings.themeCreamColor}
                onChange={(value) => setField("themeCreamColor", value)}
              />
              <ColorField
                label="Fundo escuro"
                value={settings.themeDarkColor}
                onChange={(value) => setField("themeDarkColor", value)}
              />
            </TabsContent>

            <TabsContent value="home" className="space-y-5">
              <div className={TAB_CLASS}>
                <Field label="Selo acima do titulo">
                  <Input
                    value={settings.heroBadge}
                    onChange={(e) => setField("heroBadge", e.target.value)}
                  />
                </Field>
                <Field label="Botao principal">
                  <Input
                    value={settings.primaryCtaLabel}
                    onChange={(e) => setField("primaryCtaLabel", e.target.value)}
                  />
                </Field>
                <Field label="Inicio do titulo">
                  <Input
                    value={settings.heroTitleStart}
                    onChange={(e) => setField("heroTitleStart", e.target.value)}
                  />
                </Field>
                <Field label="Palavra destacada">
                  <Input
                    value={settings.heroTitleHighlight}
                    onChange={(e) => setField("heroTitleHighlight", e.target.value)}
                  />
                </Field>
                <Field label="Final do titulo">
                  <Input
                    value={settings.heroTitleEnd}
                    onChange={(e) => setField("heroTitleEnd", e.target.value)}
                  />
                </Field>
                <Field label="Botao VIP" help="Aparece apenas quando VIP estiver ligado.">
                  <Input
                    value={settings.secondaryCtaLabel}
                    onChange={(e) => setField("secondaryCtaLabel", e.target.value)}
                  />
                </Field>
              </div>
              <Field label="Descricao principal">
                <Textarea
                  rows={4}
                  value={settings.heroDescription}
                  onChange={(e) => setField("heroDescription", e.target.value)}
                />
              </Field>
              <div className="grid gap-3 sm:grid-cols-3">
                <StatEditor
                  title="Estatistica 1"
                  value={settings.statYears}
                  label={settings.statYearsLabel}
                  onValue={(value) => setField("statYears", value)}
                  onLabel={(value) => setField("statYearsLabel", value)}
                />
                <StatEditor
                  title="Estatistica 2"
                  value={settings.statClients}
                  label={settings.statClientsLabel}
                  onValue={(value) => setField("statClients", value)}
                  onLabel={(value) => setField("statClientsLabel", value)}
                />
                <StatEditor
                  title="Estatistica 3"
                  value={settings.statRating}
                  label={settings.statRatingLabel}
                  onValue={(value) => setField("statRating", value)}
                  onLabel={(value) => setField("statRatingLabel", value)}
                />
              </div>
            </TabsContent>

            <TabsContent value="conteudo" className="space-y-5">
              <div className={TAB_CLASS}>
                <Field label="Chamada dos servicos">
                  <Input
                    value={settings.servicesEyebrow}
                    onChange={(e) => setField("servicesEyebrow", e.target.value)}
                  />
                </Field>
                <Field label="Titulo dos servicos">
                  <Input
                    value={settings.servicesTitle}
                    onChange={(e) => setField("servicesTitle", e.target.value)}
                  />
                </Field>
              </div>
              <Field label="Descricao dos servicos">
                <Textarea
                  rows={3}
                  value={settings.servicesDescription}
                  onChange={(e) => setField("servicesDescription", e.target.value)}
                />
              </Field>
              <div className={TAB_CLASS}>
                <Field label="Chamada do Sobre">
                  <Input
                    value={settings.aboutEyebrow}
                    onChange={(e) => setField("aboutEyebrow", e.target.value)}
                  />
                </Field>
                <Field label="Titulo do Sobre">
                  <Input
                    value={settings.aboutTitle}
                    onChange={(e) => setField("aboutTitle", e.target.value)}
                  />
                </Field>
              </div>
              <Field label="Texto do Sobre" help="Use uma linha em branco para separar paragrafos.">
                <Textarea
                  rows={7}
                  value={settings.aboutBody}
                  onChange={(e) => setField("aboutBody", e.target.value)}
                />
              </Field>
              <div className={TAB_CLASS}>
                <Field label="Titulo do cartao do barbeiro">
                  <Input
                    value={settings.barberCardTitle}
                    onChange={(e) => setField("barberCardTitle", e.target.value)}
                  />
                </Field>
                <Field label="Descricao do barbeiro">
                  <Textarea
                    rows={3}
                    value={settings.barberCardDescription}
                    onChange={(e) => setField("barberCardDescription", e.target.value)}
                  />
                </Field>
              </div>
              <ListEditor<SiteDifferential>
                title="Diferenciais"
                max={6}
                items={settings.differentials}
                newItem={{ title: "Novo diferencial", description: "Explique em uma frase." }}
                render={(item, index, update, remove) => (
                  <TwoTextItem
                    titleLabel={`Diferencial ${index + 1}`}
                    first={item.title}
                    second={item.description}
                    firstPlaceholder="Titulo"
                    secondPlaceholder="Descricao curta"
                    onFirst={(value) => update({ ...item, title: value })}
                    onSecond={(value) => update({ ...item, description: value })}
                    onRemove={remove}
                  />
                )}
                onChange={(items) => setField("differentials", items)}
              />
            </TabsContent>

            <TabsContent value="faq" className="space-y-5">
              <div className={TAB_CLASS}>
                <Field label="Chamada dos depoimentos">
                  <Input
                    value={settings.testimonialsEyebrow}
                    onChange={(e) => setField("testimonialsEyebrow", e.target.value)}
                  />
                </Field>
                <Field label="Titulo dos depoimentos">
                  <Input
                    value={settings.testimonialsTitle}
                    onChange={(e) => setField("testimonialsTitle", e.target.value)}
                  />
                </Field>
              </div>
              <ListEditor<SiteTestimonial>
                title="Depoimentos"
                max={6}
                items={settings.testimonials}
                newItem={{
                  name: "Nome do cliente",
                  role: "Cliente",
                  text: "Escreva o depoimento aqui.",
                  stars: 5,
                }}
                render={(item, index, update, remove) => (
                  <div className="rounded-md border p-3">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <p className="text-sm font-medium">Depoimento {index + 1}</p>
                      <Button type="button" variant="ghost" size="sm" onClick={remove}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input
                        value={item.name}
                        onChange={(e) => update({ ...item, name: e.target.value })}
                        placeholder="Nome"
                      />
                      <Input
                        value={item.role}
                        onChange={(e) => update({ ...item, role: e.target.value })}
                        placeholder="Ex: Cliente ha 2 anos"
                      />
                    </div>
                    <Textarea
                      className="mt-3"
                      rows={3}
                      value={item.text}
                      onChange={(e) => update({ ...item, text: e.target.value })}
                    />
                    <div className="mt-3 max-w-32">
                      <Label>Estrelas</Label>
                      <Input
                        type="number"
                        min={1}
                        max={5}
                        value={item.stars}
                        onChange={(e) =>
                          update({ ...item, stars: Number(e.target.value) || 5 })
                        }
                      />
                    </div>
                  </div>
                )}
                onChange={(items) => setField("testimonials", items)}
              />
              <div className={TAB_CLASS}>
                <Field label="Chamada do FAQ">
                  <Input
                    value={settings.faqEyebrow}
                    onChange={(e) => setField("faqEyebrow", e.target.value)}
                  />
                </Field>
                <Field label="Titulo do FAQ">
                  <Input
                    value={settings.faqTitle}
                    onChange={(e) => setField("faqTitle", e.target.value)}
                  />
                </Field>
              </div>
              <ListEditor<SiteFaq>
                title="Perguntas frequentes"
                max={8}
                items={settings.faqs}
                newItem={{ question: "Nova pergunta?", answer: "Resposta simples." }}
                render={(item, index, update, remove) => (
                  <TwoTextItem
                    titleLabel={`Pergunta ${index + 1}`}
                    first={item.question}
                    second={item.answer}
                    firstPlaceholder="Pergunta"
                    secondPlaceholder="Resposta"
                    multilineSecond
                    onFirst={(value) => update({ ...item, question: value })}
                    onSecond={(value) => update({ ...item, answer: value })}
                    onRemove={remove}
                  />
                )}
                onChange={(items) => setField("faqs", items)}
              />
            </TabsContent>

            <TabsContent value="seo" className="space-y-5">
              <div className={TAB_CLASS}>
                <Field label="WhatsApp" help="Use 55 + DDD + numero, sem espacos.">
                  <Input
                    value={settings.whatsapp}
                    onChange={(e) => setField("whatsapp", e.target.value)}
                  />
                </Field>
                <Field label="Email do dono">
                  <Input
                    type="email"
                    value={settings.ownerEmail}
                    onChange={(e) => setField("ownerEmail", e.target.value)}
                  />
                </Field>
                <Field label="Instagram">
                  <Input
                    value={settings.instagramUrl}
                    onChange={(e) => setField("instagramUrl", e.target.value)}
                  />
                </Field>
                <Field label="Endereco">
                  <Input
                    value={settings.address}
                    onChange={(e) => setField("address", e.target.value)}
                  />
                </Field>
              </div>
              <div className={TAB_CLASS}>
                <Field label="Titulo para Google">
                  <Input
                    value={settings.seoTitle}
                    onChange={(e) => setField("seoTitle", e.target.value)}
                  />
                </Field>
                <Field label="Descricao para Google">
                  <Textarea
                    rows={3}
                    value={settings.seoDescription}
                    onChange={(e) => setField("seoDescription", e.target.value)}
                  />
                </Field>
                <Field label="Titulo do CTA final">
                  <Input
                    value={settings.finalCtaTitle}
                    onChange={(e) => setField("finalCtaTitle", e.target.value)}
                  />
                </Field>
                <Field label="Descricao do CTA final">
                  <Textarea
                    rows={3}
                    value={settings.finalCtaDescription}
                    onChange={(e) => setField("finalCtaDescription", e.target.value)}
                  />
                </Field>
              </div>
              <Field label="Descricao do rodape">
                <Textarea
                  rows={3}
                  value={settings.footerDescription}
                  onChange={(e) => setField("footerDescription", e.target.value)}
                />
              </Field>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <SitePreview settings={settings} />
    </div>
  );
}

function Field({
  label,
  help,
  children,
}: {
  label: string;
  help?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
      {help && <p className="text-xs text-muted-foreground">{help}</p>}
    </div>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field label={label}>
      <div className="flex gap-2">
        <Input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-14 p-1"
        />
        <Input value={value} onChange={(e) => onChange(e.target.value)} />
      </div>
    </Field>
  );
}

function StatEditor({
  title,
  value,
  label,
  onValue,
  onLabel,
}: {
  title: string;
  value: string;
  label: string;
  onValue: (value: string) => void;
  onLabel: (value: string) => void;
}) {
  return (
    <div className="rounded-md border p-3">
      <p className="mb-2 text-sm font-medium">{title}</p>
      <div className="space-y-2">
        <Input value={value} onChange={(e) => onValue(e.target.value)} />
        <Input value={label} onChange={(e) => onLabel(e.target.value)} />
      </div>
    </div>
  );
}

function ListEditor<T>({
  title,
  max,
  items,
  newItem,
  render,
  onChange,
}: {
  title: string;
  max: number;
  items: T[];
  newItem: T;
  render: (
    item: T,
    index: number,
    update: (item: T) => void,
    remove: () => void
  ) => React.ReactNode;
  onChange: (items: T[]) => void;
}) {
  return (
    <div className="space-y-3 rounded-lg border p-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-medium">{title}</p>
          <p className="text-xs text-muted-foreground">Maximo de {max} itens.</p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={items.length >= max}
          onClick={() => onChange([...items, newItem])}
        >
          <Plus className="mr-1 h-4 w-4" />
          Adicionar
        </Button>
      </div>
      <div className="space-y-3">
        {items.map((item, index) => (
          <React.Fragment key={index}>
            {render(
              item,
              index,
              (next) => onChange(items.map((old, i) => (i === index ? next : old))),
              () => onChange(items.filter((_, i) => i !== index))
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

function TwoTextItem({
  titleLabel,
  first,
  second,
  firstPlaceholder,
  secondPlaceholder,
  multilineSecond,
  onFirst,
  onSecond,
  onRemove,
}: {
  titleLabel: string;
  first: string;
  second: string;
  firstPlaceholder: string;
  secondPlaceholder: string;
  multilineSecond?: boolean;
  onFirst: (value: string) => void;
  onSecond: (value: string) => void;
  onRemove: () => void;
}) {
  return (
    <div className="rounded-md border p-3">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-sm font-medium">{titleLabel}</p>
        <Button type="button" variant="ghost" size="sm" onClick={onRemove}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      <div className="space-y-2">
        <Input value={first} placeholder={firstPlaceholder} onChange={(e) => onFirst(e.target.value)} />
        {multilineSecond ? (
          <Textarea
            rows={3}
            value={second}
            placeholder={secondPlaceholder}
            onChange={(e) => onSecond(e.target.value)}
          />
        ) : (
          <Input
            value={second}
            placeholder={secondPlaceholder}
            onChange={(e) => onSecond(e.target.value)}
          />
        )}
      </div>
    </div>
  );
}

function SitePreview({ settings }: { settings: SiteSettings }) {
  return (
    <aside className="xl:sticky xl:top-20 xl:self-start">
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Eye className="h-4 w-4" />
            Previa rapida
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div
            className="rounded-lg border p-5"
            style={{ backgroundColor: settings.themeCreamColor }}
          >
            <Badge
              variant="outline"
              className="bg-white"
              style={{ borderColor: settings.themeAccentColor }}
            >
              {settings.heroBadge}
            </Badge>
            <h2 className="mt-4 font-display text-3xl font-bold leading-tight">
              {settings.heroTitleStart}{" "}
              <span style={{ color: settings.themeAccentColor }}>
                {settings.heroTitleHighlight}
              </span>{" "}
              {settings.heroTitleEnd}
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              {settings.heroDescription}
            </p>
            <Button
              className="mt-4 rounded-full text-white"
              style={{ backgroundColor: settings.themeDarkColor }}
            >
              {settings.primaryCtaLabel}
            </Button>
          </div>

          <div className="rounded-lg border p-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Contato
            </p>
            <p className="mt-2 text-sm">{settings.address}</p>
            <p className="text-sm">{settings.whatsapp}</p>
            <p className="text-sm">{settings.ownerEmail}</p>
          </div>

          <div className="rounded-lg border p-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Google
            </p>
            <p className="mt-2 text-sm font-medium">{settings.seoTitle}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {settings.seoDescription}
            </p>
          </div>
        </CardContent>
      </Card>
    </aside>
  );
}
