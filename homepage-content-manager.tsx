"use client";

import { useState } from "react";
import Image from "next/image";
import { Plus, Trash2, GripVertical } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";

interface Banner {
  id: string;
  title: string;
  image_url: string;
  link_url: string | null;
  is_active: boolean;
  sort_order: number;
}

interface Section {
  id: string;
  section_key: string;
  title: string | null;
  is_active: boolean;
  sort_order: number;
}

export function HomepageContentManager({ initialBanners, initialSections }: { initialBanners: Banner[]; initialSections: Section[] }) {
  const supabase = createClient();
  const [banners, setBanners] = useState(initialBanners);
  const [sections, setSections] = useState(initialSections);
  const [open, setOpen] = useState(false);

  async function toggleSection(id: string, value: boolean) {
    await supabase.from("homepage_sections").update({ is_active: value }).eq("id", id);
    setSections((prev) => prev.map((s) => (s.id === id ? { ...s, is_active: value } : s)));
  }

  async function toggleBanner(id: string, value: boolean) {
    await supabase.from("banners").update({ is_active: value }).eq("id", id);
    setBanners((prev) => prev.map((b) => (b.id === id ? { ...b, is_active: value } : b)));
  }

  async function deleteBanner(id: string) {
    await supabase.from("banners").delete().eq("id", id);
    setBanners((prev) => prev.filter((b) => b.id !== id));
  }

  async function handleAddBanner(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      title: String(fd.get("title")),
      image_url: String(fd.get("image_url")),
      link_url: String(fd.get("link_url") || ""),
      sort_order: banners.length,
      is_active: true,
    };
    const { data, error } = await supabase.from("banners").insert(payload).select().single();
    if (error) return toast.error("Could not add banner");
    setBanners((prev) => [...prev, data as Banner]);
    toast.success("Banner added");
    setOpen(false);
  }

  return (
    <div className="flex flex-col gap-8">
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-forest">Hero Banners</h2>
          <Button size="sm" onClick={() => setOpen(true)}><Plus className="mr-1.5 h-4 w-4" /> Add Banner</Button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {banners.map((banner) => (
            <div key={banner.id} className="overflow-hidden rounded-lg border border-stone bg-white">
              <div className="relative h-32 w-full bg-stone/40">
                <Image src={banner.image_url} alt={banner.title} fill className="object-cover" />
              </div>
              <div className="flex items-center justify-between p-3">
                <p className="text-sm font-medium text-charcoal">{banner.title}</p>
                <div className="flex items-center gap-2">
                  <Switch checked={banner.is_active} onCheckedChange={(v) => toggleBanner(banner.id, v)} />
                  <button onClick={() => deleteBanner(banner.id)} className="text-charcoal/40 hover:text-error"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-display text-lg font-semibold text-forest">Homepage Sections</h2>
        <div className="flex flex-col divide-y divide-stone rounded-lg border border-stone bg-white">
          {sections.map((section) => (
            <div key={section.id} className="flex items-center justify-between p-3.5">
              <div className="flex items-center gap-2.5">
                <GripVertical className="h-4 w-4 text-charcoal/30" />
                <span className="text-sm font-medium text-charcoal">{section.title ?? section.section_key}</span>
              </div>
              <Switch checked={section.is_active} onCheckedChange={(v) => toggleSection(section.id, v)} />
            </div>
          ))}
        </div>
      </section>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Banner</DialogTitle></DialogHeader>
          <form onSubmit={handleAddBanner} className="flex flex-col gap-3">
            <div><Label>Title</Label><Input name="title" required className="mt-1" /></div>
            <div><Label>Image URL</Label><Input name="image_url" required className="mt-1" /></div>
            <div><Label>Link URL (optional)</Label><Input name="link_url" className="mt-1" /></div>
            <DialogFooter><Button type="submit">Add Banner</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
