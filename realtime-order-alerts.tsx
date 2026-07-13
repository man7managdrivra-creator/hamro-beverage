"use client";

import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { formatNPR } from "@/lib/utils";

interface OrderAlert {
  id: string;
  order_number: string;
  total_amount: number;
  created_at: string;
}

/**
 * Subscribes to real-time INSERTs on `orders` (staff sessions satisfy the
 * "orders: staff read all" RLS policy, so postgres_changes payloads flow
 * straight through). Plays a toast + optional sound so the Admin dashboard
 * never needs a manual refresh to see a new order — per spec section
 * "REAL-TIME ORDER SYSTEM".
 */
export function RealtimeOrderAlerts({ soundEnabled = true }: { soundEnabled?: boolean }) {
  const [alerts, setAlerts] = useState<OrderAlert[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("admin-new-orders")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "orders" },
        (payload) => {
          const order = payload.new as OrderAlert;
          setAlerts((prev) => [order, ...prev].slice(0, 20));
          toast.success(`New order ${order.order_number} — ${formatNPR(order.total_amount)}`);
          if (soundEnabled) audioRef.current?.play().catch(() => {});
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [soundEnabled]);

  return (
    <>
      {/* A short, license-free notification chime would be placed at /public/sounds/new-order.mp3 */}
      <audio ref={audioRef} src="/sounds/new-order.mp3" preload="auto" />
      <Popover>
        <PopoverTrigger asChild>
          <button className="relative rounded-full p-2 text-charcoal/60 hover:bg-forest/5 hover:text-forest" aria-label="Notifications">
            <Bell className="h-5 w-5" />
            {alerts.length > 0 && (
              <Badge variant="solid" className="absolute -right-0.5 -top-0.5 h-4 min-w-4 justify-center rounded-full px-1 text-[9px]">
                {alerts.length}
              </Badge>
            )}
          </button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-80">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-charcoal/50">Recent Orders</p>
          {alerts.length === 0 ? (
            <p className="text-sm text-charcoal/50">No new orders yet this session.</p>
          ) : (
            <div className="flex max-h-72 flex-col gap-2 overflow-y-auto">
              {alerts.map((a) => (
                <a key={a.id} href={`/admin/orders/${a.id}`} className="rounded-md p-2 text-sm hover:bg-forest/5">
                  <p className="font-medium text-charcoal">{a.order_number}</p>
                  <p className="text-xs text-charcoal/50">{formatNPR(a.total_amount)}</p>
                </a>
              ))}
            </div>
          )}
        </PopoverContent>
      </Popover>
    </>
  );
}
