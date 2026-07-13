"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import type { Coupon, Promotion } from "@/types/database";

export function CouponsManager({ initialCoupons, promotions }: { initialCoupons: Coupon[]; promotions: Promotion[] }) {
  const supabase = createClient();
  const [coupons, setCoupons] = useState(initialCoupons);
  const [open, setOpen] = useState(false);

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      code: String(fd.get("code")).toUpperCase(),
      description: String(fd.get("description") || ""),
      promotion_id: String(fd.get("promotion_id")) || null,
      usage_limit: fd.get("usage_limit") ? Number(fd.get("usage_limit")) : null,
      is_active: fd.get("is_active") === "on",
    };
    const { data, error } = await supabase.from("coupons").insert(payload).select().single();
    if (error) return toast.error("Could not create coupon — code may already exist");
    setCoupons((prev) => [...prev, data as Coupon]);
    toast.success("Coupon created");
    setOpen(false);
  }

  async function toggleActive(coupon: Coupon) {
    const { error } = await supabase.from("coupons").update({ is_active: !coupon.is_active }).eq("id", coupon.id);
    if (error) return toast.error("Could not update coupon");
    setCoupons((prev) => prev.map((c) => (c.id === coupon.id ? { ...c, is_active: !c.is_active } : c)));
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button size="sm" onClick={() => setOpen(true)}><Plus className="mr-1.5 h-4 w-4" /> New Coupon</Button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-stone bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Usage</TableHead>
              <TableHead>Status</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {coupons.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-mono font-semibold">{c.code}</TableCell>
                <TableCell>{c.description}</TableCell>
                <TableCell>{c.used_count}{c.usage_limit ? ` / ${c.usage_limit}` : ""}</TableCell>
                <TableCell><Badge variant={c.is_active ? "success" : "outline"}>{c.is_active ? "Active" : "Inactive"}</Badge></TableCell>
                <TableCell><Button variant="ghost" size="sm" onClick={() => toggleActive(c)}>{c.is_active ? "Disable" : "Enable"}</Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>New Coupon</DialogTitle></DialogHeader>
          <form onSubmit={handleSave} className="flex flex-col gap-3">
            <div><Label>Code</Label><Input name="code" required className="mt-1 uppercase" /></div>
            <div><Label>Description</Label><Input name="description" className="mt-1" /></div>
            <div>
              <Label>Linked Promotion</Label>
              <Select name="promotion_id">
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select a promotion" /></SelectTrigger>
                <SelectContent>{promotions.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Usage Limit (optional)</Label><Input name="usage_limit" type="number" className="mt-1" /></div>
            <div className="flex items-center gap-2.5"><Switch name="is_active" defaultChecked /><Label>Active</Label></div>
            <DialogFooter><Button type="submit">Create Coupon</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
