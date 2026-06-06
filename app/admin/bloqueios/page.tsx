import { listBlockedSlots } from "@/lib/admin-data";
import { BlockedSlotsManager } from "./BlockedSlotsManager";

export default async function BloqueiosPage() {
  const blocks = await listBlockedSlots();
  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Bloqueios</h1>
        <p className="text-sm text-muted-foreground">
          Pause a agenda em períodos específicos (almoço, férias, folga)
        </p>
      </div>
      <BlockedSlotsManager initial={blocks} />
    </div>
  );
}
