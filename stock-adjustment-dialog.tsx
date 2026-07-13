"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

const MOVEMENT_TYPES = [
  { value: "stock_in", label: "Stock In (+)" },
  { value: "stock_out", label: "Stock Out (-)" },
  { value: "adjustment", label: "Manual Adjustment (+/-)" },
  { value: "damaged", label: "Damaged (-)" },
  { value: "expired", label: "Expired (-)" },
];

interface Target {
  productId: string;
  productName: string;
  locationId: string;
  locationName: string;
  quantity: number;
}

export function StockAdjustmentDialog({ open, onOpenChange, target }: { open: boolean; onOpenChange: (v: boolean) => void; target: Target }) {
  const router = useRouter();
  const supabase = createClient();
  const [movementType, setMovementType] = useState("stock_in");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    const fd = new FormData(e.currentTarget);
    const rawQty = Number(fd.get("quantity"));
    const reason = String(fd.get("reason") || "");
    const isNegative = ["stock_out", "damaged", "expired"].includes(movementType);
    const delta = movementType === "adjustment" ? rawQty : isNegative ? -Math.abs(rawQty) : Math.abs(rawQty);

    try {
      const { data: level } = await supabase
        .from("inventory_levels")
        .select("id, quantity")
        .eq("product_id", target.productId)
        .eq("location_id", target.locationId)
        .maybeSingle();

      const newQuantity = (level?.quantity ?? 0) + delta;
      if (newQuantity < 0) {
        toast.error("This would result in negative stock.");
        setSaving(false);
        return;
      }

      if (level) {
        await supabase.from("inventory_levels").update({ quantity: newQuantity }).eq("id", level.id);
      } else {
        await supabase.from("inventory_levels").insert({ product_id: target.productId, location_id: target.locationId, quantity: newQuantity });
      }

      await supabase.from("inventory_movements").insert({
        product_id: target.productId,
        location_id: target.locationId,
        movement_type: movementType,
        quantity_change: delta,
        reference_type: "manual",
        reason,
      });

      toast.success("Stock updated");
      onOpenChange(false);
      router.refresh();
    } catch {
      toast.error("Could not update stock");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Adjust Stock — {target.productName}</DialogTitle>
        </DialogHeader>
        <p className="-mt-2 text-xs text-charcoal/50">{target.locationName} · Current: {target.quantity}</p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div>
            <Label>Movement Type</Label>
            <Select value={movementType} onValueChange={setMovementType}>
              <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>{MOVEMENT_TYPES.map((m) => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label>Quantity {movementType === "adjustment" ? "(use negative for decrease)" : ""}</Label>
            <Input name="quantity" type="number" required className="mt-1" />
          </div>
          <div>
            <Label>Reason / Note</Label>
            <Textarea name="reason" className="mt-1" />
          </div>
          <DialogFooter><Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save"}</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
