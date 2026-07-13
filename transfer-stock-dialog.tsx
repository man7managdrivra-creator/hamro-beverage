"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

interface Location {
  id: string;
  name: string;
}

export function TransferStockDialog({
  open,
  onOpenChange,
  productId,
  productName,
  locations,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  productId: string;
  productName: string;
  locations: Location[];
}) {
  const router = useRouter();
  const supabase = createClient();
  const [from, setFrom] = useState(locations[0]?.id ?? "");
  const [to, setTo] = useState(locations[1]?.id ?? locations[0]?.id ?? "");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (from === to) {
      toast.error("Source and destination must be different");
      return;
    }
    setSaving(true);
    const fd = new FormData(e.currentTarget);
    const quantity = Number(fd.get("quantity"));

    try {
      const { data: fromLevel } = await supabase.from("inventory_levels").select("id, quantity").eq("product_id", productId).eq("location_id", from).maybeSingle();
      if (!fromLevel || fromLevel.quantity < quantity) {
        toast.error("Not enough stock at the source location");
        setSaving(false);
        return;
      }

      const { data: toLevel } = await supabase.from("inventory_levels").select("id, quantity").eq("product_id", productId).eq("location_id", to).maybeSingle();

      await supabase.from("inventory_levels").update({ quantity: fromLevel.quantity - quantity }).eq("id", fromLevel.id);
      if (toLevel) {
        await supabase.from("inventory_levels").update({ quantity: toLevel.quantity + quantity }).eq("id", toLevel.id);
      } else {
        await supabase.from("inventory_levels").insert({ product_id: productId, location_id: to, quantity });
      }

      await supabase.from("inventory_movements").insert([
        { product_id: productId, location_id: from, movement_type: "transfer_out", quantity_change: -quantity, reference_type: "transfer" },
        { product_id: productId, location_id: to, movement_type: "transfer_in", quantity_change: quantity, reference_type: "transfer" },
      ]);

      toast.success("Stock transferred");
      onOpenChange(false);
      router.refresh();
    } catch {
      toast.error("Could not transfer stock");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>Transfer Stock — {productName}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div>
            <Label>From</Label>
            <Select value={from} onValueChange={setFrom}>
              <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>{locations.map((l) => <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label>To</Label>
            <Select value={to} onValueChange={setTo}>
              <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>{locations.map((l) => <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label>Quantity</Label>
            <Input name="quantity" type="number" min={1} required className="mt-1" />
          </div>
          <DialogFooter><Button type="submit" disabled={saving}>{saving ? "Transferring…" : "Transfer"}</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
