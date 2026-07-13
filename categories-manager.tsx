"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { slugify } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import type { Category } from "@/types/database";

export function CategoriesManager({ initialCategories }: { initialCategories: Category[] }) {
  const supabase = createClient();
  const [categories, setCategories] = useState(initialCategories);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name"));
    const payload = {
      name,
      slug: String(fd.get("slug")) || slugify(name),
      description: String(fd.get("description") || ""),
      is_active: fd.get("is_active") === "on",
      sort_order: editing?.sort_order ?? categories.length,
    };

    if (editing) {
      const { data, error } = await supabase.from("categories").update(payload).eq("id", editing.id).select().single();
      if (error) return toast.error("Could not update category");
      setCategories((prev) => prev.map((c) => (c.id === editing.id ? (data as Category) : c)));
    } else {
      const { data, error } = await supabase.from("categories").insert(payload).select().single();
      if (error) return toast.error("Could not create category");
      setCategories((prev) => [...prev, data as Category]);
    }
    toast.success("Category saved");
    setOpen(false);
    setEditing(null);
  }

  async function handleDelete(id: string) {
    if (!confirm("Deactivate this category? Products keep their history; the category is just hidden from the storefront.")) return;
    const { error } = await supabase.from("categories").update({ is_active: false }).eq("id", id);
    if (error) return toast.error("Could not deactivate category");
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, is_active: false } : c)));
    toast.success("Category deactivated");
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button size="sm" onClick={() => { setEditing(null); setOpen(true); }}>
          <Plus className="mr-1.5 h-4 w-4" /> New Category
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div key={cat.id} className="rounded-lg border border-stone bg-white p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-display text-sm font-semibold text-charcoal">{cat.name}</p>
                <p className="text-xs text-charcoal/50">/{cat.slug}</p>
              </div>
              <Badge variant={cat.is_active ? "success" : "outline"}>{cat.is_active ? "Active" : "Inactive"}</Badge>
            </div>
            {cat.description && <p className="mt-2 text-xs text-charcoal/60">{cat.description}</p>}
            <div className="mt-3 flex gap-2">
              <button onClick={() => { setEditing(cat); setOpen(true); }} className="text-charcoal/40 hover:text-forest"><Pencil className="h-3.5 w-3.5" /></button>
              <button onClick={() => handleDelete(cat.id)} className="text-charcoal/40 hover:text-error"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit Category" : "New Category"}</DialogTitle></DialogHeader>
          <form onSubmit={handleSave} className="flex flex-col gap-3">
            <div><Label>Name</Label><Input name="name" defaultValue={editing?.name} required className="mt-1" /></div>
            <div><Label>Slug</Label><Input name="slug" defaultValue={editing?.slug} className="mt-1" /></div>
            <div><Label>Description</Label><Textarea name="description" defaultValue={editing?.description ?? ""} className="mt-1" /></div>
            <div className="flex items-center gap-2.5">
              <Switch name="is_active" defaultChecked={editing?.is_active ?? true} />
              <Label>Active</Label>
            </div>
            <DialogFooter><Button type="submit">Save</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
