"use client";

import { useState } from "react";
import { Plus, Pencil } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import type { Promotion } from "@/types/database";

const TYPES = [
  "percentage", "fixed_amount", "buy_x_get_y", "bundle_price", "free_delivery",
  "free_product", "category_discount", "brand_discount", "minimum_order_discount", "first_order",
];

export function PromotionsManager({ initialPromotions }: { initialPromotions: Promotion[] }) {
  const supabase = createClient();
  const [promotions, setPromotions] = useState(initialPromotions);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Promotion | null>(null);

  function openNew() { setEditing(null); setOpen(true); }
  function openEdit(p: Promotion) { setEditing(p); setOpen(true); }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      name: String(fd.get("name")),
      type: String(fd.get("type")),
      description: String(fd.get("description") || ""),
      discount_percentage: fd.get("discount_percentage") ? Number(fd.get("discount_percentage")) : null,
      discount_amount: fd.get("discount_amount") ? Number(fd.get("discount_amount")) : null,
      min_spend: fd.get("min_spend") ? Number(fd.get("min_spend")) : null,
      max_discount: fd.get("max_discount") ? Number(fd.get("max_discount")) : null,
      auto_apply: fd.get("auto_apply") === "on",
      stackable: fd.get("stackable") === "on",
      is_active: fd.get("is_active") === "on",
    };

    if (editing) {
      const { data, error } = await supabase.from("promotions").update(payload).eq("id", editing.id).select().single();
      if (error) return toast.error("Could not update promotion");
      setPromotions((prev) => prev.map((p) => (p.id === editing.id ? (data as Promotion) : p)));
    } else {
      const { data, error } = await supabase.from("promotions").insert(payload).select().single();
      if (error) return toast.error("Could not create promotion");
      setPromotions((prev) => [...prev, data as Promotion]);
    }
    toast.success("Promotion saved");
    setOpen(false);
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button size="sm" onClick={openNew}><Plus className="mr-1.5 h-4 w-4" /> New Promotion</Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {promotions.map((p) => (
          <div key={p.id} className="rounded-lg border border-stone bg-white p-4">
            <div className="flex items-start justify-between">
              <div>
                <Badge variant="gold" className="mb-1.5">{p.type.replace(/_/g, " ")}</Badge>
                <p className="font-display text-sm font-semibold text-charcoal">{p.name}</p>
              </div>
              <Badge variant={p.is_active ? "success" : "outline"}>{p.is_active ? "Active" : "Inactive"}</Badge>
            </div>
            {p.description && <p className="mt-2 text-xs text-charcoal/60">{p.description}</p>}
            <Button variant="ghost" size="sm" className="mt-2" onClick={() => openEdit(p)}><Pencil className="mr-1.5 h-3.5 w-3.5" /> Edit</Button>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editing ? "Edit Promotion" : "New Promotion"}</DialogTitle></DialogHeader>
          <form onSubmit={handleSave} className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2"><Label>Name</Label><Input name="name" defaultValue={editing?.name} required className="mt-1" /></div>
            <div>
              <Label>Type</Label>
              <Select name="type" defaultValue={editing?.type ?? "percentage"}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>{TYPES.map((t) => <SelectItem key={t} value={t}>{t.replace(/_/g, " ")}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Discount % (optional)</Label><Input name="discount_percentage" type="number" defaultValue={editing?.discount_percentage ?? ""} className="mt-1" /></div>
            <div><Label>Discount Amount NPR (optional)</Label><Input name="discount_amount" type="number" defaultValue={editing?.discount_amount ?? ""} className="mt-1" /></div>
            <div><Label>Minimum Spend (optional)</Label><Input name="min_spend" type="number" defaultValue={editing?.min_spend ?? ""} className="mt-1" /></div>
            <div><Label>Max Discount Cap (optional)</Label><Input name="max_discount" type="number" defaultValue={editing?.max_discount ?? ""} className="mt-1" /></div>
            <div className="sm:col-span-2"><Label>Description</Label><Textarea name="description" defaultValue={editing?.description ?? ""} className="mt-1" /></div>
            <div className="flex items-center gap-2.5"><Switch name="auto_apply" defaultChecked={editing?.auto_apply ?? true} /><Label>Auto-apply</Label></div>
            <div className="flex items-center gap-2.5"><Switch name="stackable" defaultChecked={editing?.stackable ?? false} /><Label>Stackable</Label></div>
            <div className="flex items-center gap-2.5"><Switch name="is_active" defaultChecked={editing?.is_active ?? true} /><Label>Active</Label></div>
            <DialogFooter className="sm:col-span-2"><Button type="submit">Save Promotion</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
