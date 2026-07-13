"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Pencil } from "lucide-react";
import { deliveryZoneSchema, type DeliveryZoneFormValues } from "@/lib/validations/settings";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { formatNPR } from "@/lib/utils";
import { toast } from "sonner";
import type { DeliveryZone } from "@/types/database";

export function DeliveryZonesManager({ initialZones }: { initialZones: DeliveryZone[] }) {
  const supabase = createClient();
  const [zones, setZones] = useState(initialZones);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<DeliveryZone | null>(null);

  const form = useForm<DeliveryZoneFormValues>({
    resolver: zodResolver(deliveryZoneSchema),
    defaultValues: {
      name: "", deliveryFee: 0, codFee: 20, minimumOrder: 1000, freeDeliveryThreshold: 1500,
      estimatedDeliveryMinutes: 45, isOpen: true, lateNightAllowed: false, prepaidOnlyAfter: "", isActive: true,
    },
  });

  function openNew() {
    setEditing(null);
    form.reset({ name: "", deliveryFee: 0, codFee: 20, minimumOrder: 1000, freeDeliveryThreshold: 1500, estimatedDeliveryMinutes: 45, isOpen: true, lateNightAllowed: false, prepaidOnlyAfter: "", isActive: true });
    setOpen(true);
  }

  function openEdit(zone: DeliveryZone) {
    setEditing(zone);
    form.reset({
      name: zone.name, deliveryFee: zone.delivery_fee, codFee: zone.cod_fee, minimumOrder: zone.minimum_order,
      freeDeliveryThreshold: zone.free_delivery_threshold, estimatedDeliveryMinutes: zone.estimated_delivery_minutes,
      isOpen: zone.is_open, lateNightAllowed: zone.late_night_allowed, prepaidOnlyAfter: zone.prepaid_only_after ?? "",
      isActive: zone.is_active,
    });
    setOpen(true);
  }

  async function onSubmit(values: DeliveryZoneFormValues) {
    const payload = {
      name: values.name,
      delivery_fee: values.deliveryFee,
      cod_fee: values.codFee,
      minimum_order: values.minimumOrder,
      free_delivery_threshold: values.freeDeliveryThreshold,
      estimated_delivery_minutes: values.estimatedDeliveryMinutes,
      is_open: values.isOpen,
      late_night_allowed: values.lateNightAllowed,
      prepaid_only_after: values.prepaidOnlyAfter || null,
      is_active: values.isActive,
    };

    if (editing) {
      const { data, error } = await supabase.from("delivery_zones").update(payload).eq("id", editing.id).select().single();
      if (error) return toast.error("Could not update zone");
      setZones((prev) => prev.map((z) => (z.id === editing.id ? (data as DeliveryZone) : z)));
    } else {
      const { data, error } = await supabase.from("delivery_zones").insert(payload).select().single();
      if (error) return toast.error("Could not create zone");
      setZones((prev) => [...prev, data as DeliveryZone]);
    }
    toast.success("Delivery zone saved");
    setOpen(false);
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button size="sm" onClick={openNew}><Plus className="mr-1.5 h-4 w-4" /> New Zone</Button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-stone bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Zone</TableHead>
              <TableHead>Delivery Fee</TableHead>
              <TableHead>Min. Order</TableHead>
              <TableHead>Free Delivery Above</TableHead>
              <TableHead>Late Night</TableHead>
              <TableHead>Status</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {zones.map((zone) => (
              <TableRow key={zone.id}>
                <TableCell className="font-medium">{zone.name}</TableCell>
                <TableCell>{formatNPR(zone.delivery_fee)}</TableCell>
                <TableCell>{formatNPR(zone.minimum_order)}</TableCell>
                <TableCell>{formatNPR(zone.free_delivery_threshold)}</TableCell>
                <TableCell>{zone.late_night_allowed ? <Badge variant="success">Yes</Badge> : <Badge variant="outline">No</Badge>}</TableCell>
                <TableCell>{zone.is_open ? <Badge variant="success">Open</Badge> : <Badge variant="error">Closed</Badge>}</TableCell>
                <TableCell>
                  <Button variant="ghost" size="sm" onClick={() => openEdit(zone)}><Pencil className="h-3.5 w-3.5" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editing ? "Edit Delivery Zone" : "New Delivery Zone"}</DialogTitle></DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-3 sm:grid-cols-2">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem className="sm:col-span-2"><FormLabel>Zone Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="deliveryFee" render={({ field }) => (
                <FormItem><FormLabel>Delivery Fee (NPR)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="codFee" render={({ field }) => (
                <FormItem><FormLabel>COD Fee (NPR)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="minimumOrder" render={({ field }) => (
                <FormItem><FormLabel>Minimum Order (NPR)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="freeDeliveryThreshold" render={({ field }) => (
                <FormItem><FormLabel>Free Delivery Above (NPR)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="estimatedDeliveryMinutes" render={({ field }) => (
                <FormItem><FormLabel>Est. Delivery (minutes)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="prepaidOnlyAfter" render={({ field }) => (
                <FormItem><FormLabel>Prepaid-Only After (optional)</FormLabel><FormControl><Input type="time" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="isOpen" render={({ field }) => (
                <FormItem className="flex items-center gap-2.5 space-y-0"><FormLabel>Zone Open</FormLabel><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>
              )} />
              <FormField control={form.control} name="lateNightAllowed" render={({ field }) => (
                <FormItem className="flex items-center gap-2.5 space-y-0"><FormLabel>Late Night Delivery</FormLabel><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>
              )} />
              <FormField control={form.control} name="isActive" render={({ field }) => (
                <FormItem className="flex items-center gap-2.5 space-y-0"><FormLabel>Active</FormLabel><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>
              )} />
              <DialogFooter className="sm:col-span-2"><Button type="submit">Save Zone</Button></DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
