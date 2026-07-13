"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

/**
 * Generic "keep this Server Component fresh" helper — subscribes to any
 * table and calls router.refresh() on change so admin list/board pages
 * update live without a manual reload, without needing bespoke client state
 * for every page.
 */
export function RealtimeRefresh({ table, filter }: { table: string; filter?: string }) {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`refresh-${table}-${filter ?? "all"}`)
      .on("postgres_changes", { event: "*", schema: "public", table, filter }, () => {
        router.refresh();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [table, filter, router]);

  return null;
}
