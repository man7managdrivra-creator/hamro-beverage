"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { slugify } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface Brand {
  id: string;
  name: string;
  slug: string;
  country_of_origin: string | null;
  is_active: boolean;
}

export function BrandsManager({ initialBrands }: { initialBrands: Brand[] }) {
  const supabase = createClient();
  const [brands, setBrands] = useState(initialBrands);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Brand | null>(null);

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name"));
    const payload = {
      name,
      slug: String(fd.get("slug")) || slugify(name),
      country_of_origin: String(fd.get("country_of_origin") || ""),
      is_active: fd.get("is_active") === "on",
    };

    if (editing) {
      const { data, error } = await supabase.from("brands").update(payload).eq("id", editing.id).select().single();
      if (error) return toast.error("Could not update brand");
      setBrands((prev) => prev.map((b) => (b.id === editing.id ? (data as Brand) : b)));
    } else {
      const { data, error } = await supabase.from("brands").insert(payload).select().single();
      if (error) return toast.error("Could not create brand");
      setBrands((prev) => [...prev, data as Brand]);
    }
    toast.success("Brand saved");
    setOpen(false);
    setEditing(null);
  }

  async function handleDelete(id: string) {
    const { error } = await supabase.from("brands").update({ is_active: false }).eq("id", id);
    if (error) return toast.error("Could not deactivate brand");
    setBrands((prev) => prev.map((b) => (b.id === id ? { ...b, is_active: false } : b)));
    toast.success("Brand deactivated");
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button size="sm" onClick={() => { setEditing(null); setOpen(true); }}>
          <Plus className="mr-1.5 h-4 w-4" /> New Brand
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {brands.map((brand) => (
          <div key={brand.id} className="rounded-lg border border-stone bg-white p-4">
            <div className="flex items-start justify-between">
              <p className="font-display text-sm font-semibold text-charcoal">{brand.name}</p>
              <Badge variant={brand.is_active ? "success" : "outline"}>{brand.is_active ? "Active" : "Inactive"}</Badge>
            </div>
            <p className="mt-1 text-xs text-charcoal/50">{brand.country_of_origin ?? "—"}</p>
            <div className="mt-3 flex gap-2">
              <button onClick={() => { setEditing(brand); setOpen(true); }} className="text-charcoal/40 hover:text-forest"><Pencil className="h-3.5 w-3.5" /></button>
              <button onClick={() => handleDelete(brand.id)} className="text-charcoal/40 hover:text-error"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit Brand" : "New Brand"}</DialogTitle></DialogHeader>
          <form onSubmit={handleSave} className="flex flex-col gap-3">
            <div><Label>Name</Label><Input name="name" defaultValue={editing?.name} required className="mt-1" /></div>
            <div><Label>Slug</Label><Input name="slug" defaultValue={editing?.slug} className="mt-1" /></div>
            <div><Label>Country of Origin</Label><Input name="country_of_origin" defaultValue={editing?.country_of_origin ?? ""} className="mt-1" /></div>
            <div className="flex items-center gap-2.5"><Switch name="is_active" defaultChecked={editing?.is_active ?? true} /><Label>Active</Label></div>
            <DialogFooter><Button type="submit">Save</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
