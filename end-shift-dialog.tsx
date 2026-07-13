"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { formatNPR } from "@/lib/utils";
import { toast } from "sonner";

export function EndShiftDialog({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [closingCash, setClosingCash] = useState("0");
  const [summary, setSummary] = useState<{ transactionCount: number; cashTotal: number; digitalTotal: number; grandTotal: number } | null>(null);
  const [closing, setClosing] = useState(false);

  async function handleClose() {
    setClosing(true);
    try {
      const res = await fetch("/api/pos/session", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, closingCash: Number(closingCash) }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Could not close shift");
        return;
      }
      setSummary(data.summary);
    } finally {
      setClosing(false);
    }
  }

  function handleDone() {
    setOpen(false);
    router.refresh();
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>End Shift</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{summary ? "Shift Summary" : "End Shift"}</DialogTitle></DialogHeader>
          {!summary ? (
            <div className="flex flex-col gap-3">
              <Label>Closing Cash Count (NPR)</Label>
              <Input type="number" value={closingCash} onChange={(e) => setClosingCash(e.target.value)} min={0} />
              <DialogFooter><Button onClick={handleClose} disabled={closing}>{closing ? "Closing…" : "Close Shift"}</Button></DialogFooter>
            </div>
          ) : (
            <div className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between"><span className="text-charcoal/60">Transactions</span><span className="font-medium">{summary.transactionCount}</span></div>
              <div className="flex justify-between"><span className="text-charcoal/60">Cash Sales</span><span className="font-medium">{formatNPR(summary.cashTotal)}</span></div>
              <div className="flex justify-between"><span className="text-charcoal/60">Digital Sales</span><span className="font-medium">{formatNPR(summary.digitalTotal)}</span></div>
              <div className="flex justify-between border-t border-stone pt-2 font-display font-bold text-forest"><span>Grand Total</span><span>{formatNPR(summary.grandTotal)}</span></div>
              <Button className="mt-3" onClick={handleDone}>Done</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
