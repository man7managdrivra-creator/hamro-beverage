"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { storeSettingsSchema, type StoreSettingsFormValues } from "@/lib/validations/settings";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from "@/components/ui/form";
import { toast } from "sonner";
import type { StoreSettings } from "@/lib/data/settings";

export function StoreSettingsForm({ initialSettings }: { initialSettings: StoreSettings }) {
  const supabase = createClient();

  const form = useForm<StoreSettingsFormValues>({
    resolver: zodResolver(storeSettingsSchema),
    defaultValues: {
      storeName: initialSettings.storeName,
      storeIsOpen: initialSettings.storeIsOpen,
      maintenanceMode: initialSettings.maintenanceMode,
      holidayClosureMode: initialSettings.holidayClosureMode,
      minimumOrderAmount: initialSettings.minimumOrderAmount,
      codServiceCharge: initialSettings.codServiceCharge,
      freeDeliveryThreshold: initialSettings.freeDeliveryThreshold,
      deliveryOpenTime: initialSettings.deliveryHours.open,
      deliveryCloseTime: initialSettings.deliveryHours.close,
      prepaidOnlyAfter: "22:00",
      contactPhone: initialSettings.contactPhone,
      whatsappNumber: initialSettings.whatsappNumber,
      supportEmail: initialSettings.supportEmail,
      emergencyNumber: initialSettings.emergencyNumber,
      responsibleDrinkingMessage: initialSettings.responsibleDrinkingMessage,
      announcementEnabled: initialSettings.announcementBar.enabled,
      announcementText: initialSettings.announcementBar.text,
    },
  });

  async function onSubmit(values: StoreSettingsFormValues) {
    const updates: { key: string; value: unknown }[] = [
      { key: "store_name", value: values.storeName },
      { key: "store_is_open", value: values.storeIsOpen },
      { key: "maintenance_mode", value: values.maintenanceMode },
      { key: "holiday_closure_mode", value: values.holidayClosureMode },
      { key: "minimum_order_amount", value: values.minimumOrderAmount },
      { key: "cod_service_charge", value: values.codServiceCharge },
      { key: "free_delivery_threshold", value: values.freeDeliveryThreshold },
      { key: "delivery_hours", value: { open: values.deliveryOpenTime, close: values.deliveryCloseTime } },
      { key: "prepaid_only_after", value: values.prepaidOnlyAfter },
      { key: "contact_phone", value: values.contactPhone },
      { key: "whatsapp_number", value: values.whatsappNumber },
      { key: "support_email", value: values.supportEmail },
      { key: "emergency_number", value: values.emergencyNumber },
      { key: "responsible_drinking_message", value: values.responsibleDrinkingMessage },
      { key: "announcement_bar", value: { enabled: values.announcementEnabled, text: values.announcementText } },
    ];

    const { error } = await supabase.from("store_settings").upsert(updates, { onConflict: "key" });
    if (error) {
      toast.error("Could not save settings");
      return;
    }
    toast.success("Store settings saved");
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-8">
        <section className="rounded-lg border border-stone bg-white p-5">
          <h2 className="font-display text-base font-semibold text-forest">General</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <FormField control={form.control} name="storeName" render={({ field }) => (
              <FormItem><FormLabel>Store Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="storeIsOpen" render={({ field }) => (
              <FormItem className="flex items-center gap-2.5 space-y-0 self-end pb-2"><FormLabel>Store Open</FormLabel><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>
            )} />
            <FormField control={form.control} name="maintenanceMode" render={({ field }) => (
              <FormItem className="flex items-center gap-2.5 space-y-0"><FormLabel>Maintenance Mode</FormLabel><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>
            )} />
            <FormField control={form.control} name="holidayClosureMode" render={({ field }) => (
              <FormItem className="flex items-center gap-2.5 space-y-0"><FormLabel>Holiday Closure Mode</FormLabel><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>
            )} />
          </div>
        </section>

        <section className="rounded-lg border border-stone bg-white p-5">
          <h2 className="font-display text-base font-semibold text-forest">Order & Delivery Rules</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <FormField control={form.control} name="minimumOrderAmount" render={({ field }) => (
              <FormItem><FormLabel>Minimum Order (NPR)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="codServiceCharge" render={({ field }) => (
              <FormItem><FormLabel>COD Service Charge (NPR)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="freeDeliveryThreshold" render={({ field }) => (
              <FormItem><FormLabel>Free Delivery Threshold (NPR)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="prepaidOnlyAfter" render={({ field }) => (
              <FormItem><FormLabel>Prepaid-Only After (default)</FormLabel><FormControl><Input type="time" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="deliveryOpenTime" render={({ field }) => (
              <FormItem><FormLabel>Delivery Hours — Open</FormLabel><FormControl><Input type="time" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="deliveryCloseTime" render={({ field }) => (
              <FormItem><FormLabel>Delivery Hours — Close</FormLabel><FormControl><Input type="time" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
          </div>
          <FormDescription className="mt-3">Per-zone overrides live in Admin → Delivery Zones.</FormDescription>
        </section>

        <section className="rounded-lg border border-stone bg-white p-5">
          <h2 className="font-display text-base font-semibold text-forest">Contact Details</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <FormField control={form.control} name="contactPhone" render={({ field }) => (
              <FormItem><FormLabel>Contact Number</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="whatsappNumber" render={({ field }) => (
              <FormItem><FormLabel>WhatsApp Number</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="supportEmail" render={({ field }) => (
              <FormItem><FormLabel>Support Email</FormLabel><FormControl><Input type="email" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="emergencyNumber" render={({ field }) => (
              <FormItem><FormLabel>Emergency Number</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
            )} />
          </div>
        </section>

        <section className="rounded-lg border border-stone bg-white p-5">
          <h2 className="font-display text-base font-semibold text-forest">Content & Messaging</h2>
          <div className="mt-4 flex flex-col gap-4">
            <FormField control={form.control} name="responsibleDrinkingMessage" render={({ field }) => (
              <FormItem><FormLabel>Responsible Drinking Message</FormLabel><FormControl><Textarea rows={3} {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="announcementEnabled" render={({ field }) => (
              <FormItem className="flex items-center gap-2.5 space-y-0"><FormLabel>Show Announcement Bar</FormLabel><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>
            )} />
            <FormField control={form.control} name="announcementText" render={({ field }) => (
              <FormItem><FormLabel>Announcement Text</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
            )} />
          </div>
        </section>

        <Button type="submit" size="lg" className="w-fit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Saving…" : "Save Settings"}
        </Button>
      </form>
    </Form>
  );
}
