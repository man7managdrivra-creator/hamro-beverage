"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle, PhoneOff, Undo2, Fingerprint, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { vibrate } from "@/lib/utils";
import { toast } from "sonner";

type Action = "arrived" | "id_checked" | "delivered" | "refused" | "unavailable" | "returned";

export function RiderOrderActions({ orderId, currentStatus, codAmount }: { orderId: string; currentStatus: string; codAmount: number }) {
  const router = useRouter();
  const [pending, setPending] = useState<Action | null>(null);
  const [reasonDialog, setReasonDialog] = useState<Action | null>(null);
  const [reason, setReason] = useState("");
  const [cashCollected, setCashCollected] = useState(String(codAmount));
  const [deliverDialogOpen, setDeliverDialogOpen] = useState(false);

  async function submitAction(action: Action, extra?: { cashCollected?: number; reason?: string }) {
    setPending(action);
    try {
      const res = await fetch(`/api/rider/orders/${orderId}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...extra }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Could not update delivery");
        return;
      }
      vibrate(20);
      toast.success("Updated");
      router.refresh();
    } finally {
      setPending(null);
      setReasonDialog(null);
      setReason("");
      setDeliverDialogOpen(false);
    }
  }

  if (["delivered", "refused", "unavailable", "returned"].includes(currentStatus)) {
    return <p className="rounded-md bg-forest/5 p-3 text-center text-sm font-medium text-forest">This delivery is complete.</p>;
  }

  return (
    <div className="flex flex-col gap-2">
      {currentStatus === "assigned" && (
        <Button size="lg" onClick={() => submitAction("arrived")} disabled={pending !== null}>
          <MapPin className="mr-1.5 h-4 w-4" /> Mark Arrived
        </Button>
      )}
      {currentStatus === "arrived" && (
        <Button size="lg" onClick={() => submitAction("id_checked")} disabled={pending !== null}>
          <Fingerprint className="mr-1.5 h-4 w-4" /> ID Checked
        </Button>
      )}
      {currentStatus === "id_checked" && (
        <Button size="lg" onClick={() => setDeliverDialogOpen(true)} disabled={pending !== null}>
          <CheckCircle2 className="mr-1.5 h-4 w-4" /> Mark Delivered
        </Button>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Button variant="destructive" onClick={() => setReasonDialog("refused")} disabled={pending !== null}>
          <XCircle className="mr-1.5 h-4 w-4" /> Delivery Refused
        </Button>
        <Button variant="outline" onClick={() => submitAction("unavailable")} disabled={pending !== null}>
          <PhoneOff className="mr-1.5 h-4 w-4" /> Customer Unavailable
        </Button>
      </div>
      <Button variant="outline" onClick={() => submitAction("returned")} disabled={pending !== null}>
        <Undo2 className="mr-1.5 h-4 w-4" /> Return to Stock
      </Button>

      <Dialog open={deliverDialogOpen} onOpenChange={setDeliverDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Confirm Delivery</DialogTitle></DialogHeader>
          {codAmount > 0 && (
            <div>
              <Label>Cash Collected (NPR)</Label>
              <Input type="number" value={cashCollected} onChange={(e) => setCashCollected(e.target.value)} className="mt-1" />
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => submitAction("delivered", { cashCollected: Number(cashCollected) })} disabled={pending !== null}>
              Confirm Delivered
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!reasonDialog} onOpenChange={(v) => !v && setReasonDialog(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Reason for Refusal</DialogTitle></DialogHeader>
          <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Recipient could not confirm age" />
          <DialogFooter>
            <Button variant="destructive" onClick={() => reasonDialog && submitAction(reasonDialog, { reason })} disabled={!reason || pending !== null}>
              Confirm Refusal
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
