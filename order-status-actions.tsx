"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { ORDER_STATUS_LABELS } from "@/lib/constants";

const NEXT_STATUS_OPTIONS: Record<string, string[]> = {
  new_order: ["confirmed", "rejected"],
  confirmed: ["packing", "cancelled"],
  packing: ["ready_for_pickup", "cancelled"],
  ready_for_pickup: ["rider_assigned"],
  rider_assigned: ["out_for_delivery"],
  out_for_delivery: ["delivered", "failed_delivery"],
  failed_delivery: ["returned_to_stock", "out_for_delivery"],
  payment_submitted: ["payment_verified", "rejected"],
  payment_verified: ["confirmed"],
  pending_payment: ["payment_submitted", "cancelled"],
};

export function OrderStatusActions({ orderId, currentStatus }: { orderId: string; currentStatus: string }) {
  const router = useRouter();
  const [updating, setUpdating] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const nextOptions = NEXT_STATUS_OPTIONS[currentStatus] ?? [];

  async function updateStatus(status: string) {
    setUpdating(status);
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, note: note || undefined }),
      });
      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error ?? "Could not update status");
        return;
      }
      toast.success(`Order marked as ${ORDER_STATUS_LABELS[status]}`);
      setNote("");
      router.refresh();
    } finally {
      setUpdating(null);
    }
  }

  if (nextOptions.length === 0) {
    return <p className="text-sm text-charcoal/50">No further status changes available for this order.</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      <Textarea placeholder="Optional note for this status change…" value={note} onChange={(e) => setNote(e.target.value)} rows={2} />
      <div className="flex flex-wrap gap-2">
        {nextOptions.map((status) => (
          <Button
            key={status}
            size="sm"
            variant={status === "cancelled" || status === "rejected" || status === "failed_delivery" ? "destructive" : "default"}
            disabled={updating !== null}
            onClick={() => updateStatus(status)}
          >
            {updating === status ? "Updating…" : `Mark as ${ORDER_STATUS_LABELS[status]}`}
          </Button>
        ))}
      </div>
    </div>
  );
}
