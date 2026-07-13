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

interface Location {
  id: string;
  name: string;
  type: string;
  address: string | null;
  is_active: boolean;
}

const TYPES = ["physical_store", "home_delivery", "warehouse", "branch"];

export function InventoryLocationsManager({ initialLocations }: { initialLocations: Location[] }) {
  const supabase = createClient();
  const [locations, setLocations] = useState(initialLocations);
  const [open, setOpen] = useState(false);

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      name: String(fd.get("name")),
      type: String(fd.get("type")),
      address: String(fd.get("address") || ""),
      is_active: true,
    };
    const { data, error } = await supabase.from("inventory_locations").insert(payload).select().single();
    if (error) return toast.error("Could not create location");
    setLocations((prev) => [...prev, data as Location]);
    toast.success("Location added");
    setOpen(false);
  }

  async function toggleActive(loc: Location) {
    await supabase.from("inventory_locations").update({ is_active: !loc.is_active }).eq("id", loc.id);
    setLocations((prev) => prev.map((l) => (l.id === loc.id ? { ...l, is_active: !l.is_active } : l)));
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button size="sm" onClick={() => setOpen(true)}><Plus className="mr-1.5 h-4 w-4" /> New Location</Button>
      </div>
      <div className="overflow-x-auto rounded-lg border border-stone bg-white">
        <Table>
          <TableHeader>
            <TableRow><TableHead>Name</TableHead><TableHead>Type</TableHead><TableHead>Address</TableHead><TableHead>Status</TableHead><TableHead /></TableRow>
          </TableHeader>
          <TableBody>
            {locations.map((loc) => (
              <TableRow key={loc.id}>
                <TableCell className="font-medium">{loc.name}</TableCell>
                <TableCell>{loc.type.replace(/_/g, " ")}</TableCell>
                <TableCell>{loc.address ?? "—"}</TableCell>
                <TableCell>{loc.is_active ? <Badge variant="success">Active</Badge> : <Badge variant="outline">Inactive</Badge>}</TableCell>
                <TableCell><Button variant="ghost" size="sm" onClick={() => toggleActive(loc)}>{loc.is_active ? "Deactivate" : "Activate"}</Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>New Location</DialogTitle></DialogHeader>
          <form onSubmit={handleSave} className="flex flex-col gap-3">
            <div><Label>Name</Label><Input name="name" required className="mt-1" /></div>
            <div>
              <Label>Type</Label>
              <Select name="type" defaultValue="branch">
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>{TYPES.map((t) => <SelectItem key={t} value={t}>{t.replace(/_/g, " ")}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Address</Label><Input name="address" className="mt-1" /></div>
            <DialogFooter><Button type="submit">Create</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
