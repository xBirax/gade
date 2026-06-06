"use client";

import * as React from "react";
import { Sidebar, MobileNav, MobileNavButton } from "./Sidebar";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [navOpen, setNavOpen] = React.useState(false);
  return (
    <div className="flex min-h-[calc(100vh-3.5rem)]">
      <MobileNav open={navOpen} onClose={() => setNavOpen(false)} />
      <Sidebar />
      <main className="flex-1 overflow-x-hidden">
        <div className="border-b bg-card/30 px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2">
            <MobileNavButton onClick={() => setNavOpen(true)} />
            <span className="text-sm font-semibold">Admin GADE</span>
          </div>
        </div>
        {children}
      </main>
    </div>
  );
}
