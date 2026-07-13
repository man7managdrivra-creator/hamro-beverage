"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { LogoutButton } from "@/components/storefront/logout-button";
import { RealtimeOrderAlerts } from "./realtime-order-alerts";
import { AdminSidebar } from "./admin-sidebar";
import { STAFF_ROLE_LABELS } from "@/lib/constants";
import type { AppRole } from "@/types/database";

export function AdminTopbar({ role, fullName }: { role: AppRole; fullName: string | null }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-stone bg-white px-4 lg:px-6">
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="lg:hidden">
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 p-0">
          <AdminSidebar role={role} />
        </SheetContent>
      </Sheet>

      <div>
        <p className="text-sm font-semibold text-charcoal">{fullName ?? "Staff"}</p>
        <p className="text-xs text-charcoal/50">{STAFF_ROLE_LABELS[role]}</p>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <RealtimeOrderAlerts />
        <Link href="/admin/pos" className="hidden sm:block">
          <Button size="sm" variant="gold">Open POS</Button>
        </Link>
        <LogoutButton />
      </div>
    </header>
  );
}
