"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import type { CustomerAddress } from "@/types/database";

export function AddressManager({ customerId, initialAddresses }: { customerId: string; initialAddresses: CustomerAddress[] }) {
  const [addresses, setAddresses] = useState(initialAddresses);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CustomerAddress | null>(null);
  const supabase = createClient();

  function openNew() {
    setEditing(null);
    setOpen(true);
  }

  function openEdit(addr: CustomerAddress) {
    setEditing(addr);
    setOpen(true);
  }

  async function handleDelete(id: string) {
    const { error } = await supabase.from("customer_addresses").delete().eq("id", id);
    if (error) {
      toast.error("Could not delete address");
      return;
    }
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    toast.success("Address removed");
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const payload = {
      customer_id: customerId,
      label: String(formData.get("label") || "Home"),
      recipient_name: String(formData.get("recipient_name")),
      phone: String(formData.get("phone")),
      full_address: String(formData.get("full_address")),
      landmark: String(formData.get("landmark") || ""),
      is_default: addresses.length === 0,
    };

    if (editing) {
      const { data, error } = await supabase.from("customer_addresses").update(payload).eq("id", editing.id).select().single();
      if (error) {
        toast.error("Could not update address");
        return;
      }
      setAddresses((prev) => prev.map((a) => (a.id === editing.id ? (data as CustomerAddress) : a)));
    } else {
      const { data, error } = await supabase.from("customer_addresses").insert(payload).select().single();
      if (error) {
        toast.error("Could not save address");
        return;
      }
      setAddresses((prev) => [...prev, data as CustomerAddress]);
    }
    toast.success("Address saved");
    setOpen(false);
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button size="sm" onClick={openNew}>
          <Plus className="mr-1.5 h-4 w-4" /> Add Address
        </Button>
      </div>

      {addresses.length === 0 ? (
        <p className="py-10 text-center text-sm text-charcoal/60">No saved addresses yet.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {addresses.map((addr) => (
            <div key={addr.id} className="rounded-lg border border-stone bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-sm font-semibold text-charcoal">
                  {addr.label} {addr.is_default && <Star className="h-3.5 w-3.5 fill-gold text-gold" />}
                </span>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(addr)} className="text-charcoal/40 hover:text-forest"><Pencil className="h-3.5 w-3.5" /></button>
                  <button onClick={() => handleDelete(addr.id)} className="text-charcoal/40 hover:text-error"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
              <p className="mt-1 text-xs text-charcoal/60">{addr.recipient_name} · {addr.phone}</p>
              <p className="mt-1 text-xs text-charcoal/60">{addr.full_address}</p>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit Address" : "Add Address"}</DialogTitle></DialogHeader>
          <form onSubmit={handleSave} className="flex flex-col gap-3">
            <div><Label>Label</Label><Input name="label" defaultValue={editing?.label ?? "Home"} className="mt-1" /></div>
            <div><Label>Recipient Name</Label><Input name="recipient_name" defaultValue={editing?.recipient_name} required className="mt-1" /></div>
            <div><Label>Phone</Label><Input name="phone" defaultValue={editing?.phone} required className="mt-1" /></div>
            <div><Label>Full Address</Label><Input name="full_address" defaultValue={editing?.full_address} required className="mt-1" /></div>
            <div><Label>Landmark (optional)</Label><Input name="landmark" defaultValue={editing?.landmark ?? ""} className="mt-1" /></div>
            <DialogFooter>
              <Button type="submit">Save Address</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
