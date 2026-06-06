import { getSiteSettingsAdmin } from "@/lib/site-settings-store";
import { SiteStudioClient } from "./SiteStudioClient";

export default async function SiteStudioPage() {
  const settings = await getSiteSettingsAdmin();

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Studio do Site</h1>
        <p className="text-sm text-muted-foreground">
          Edite textos, contatos, SEO e identidade visual sem mexer em codigo.
        </p>
      </div>

      <SiteStudioClient initialSettings={settings} />
    </div>
  );
}
