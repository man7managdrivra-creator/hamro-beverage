import { createClient } from "@/lib/supabase/server";
import type { DeliveryZone } from "@/types/database";

export async function getDeliveryZones(): Promise<DeliveryZone[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("delivery_zones").select("*").eq("is_active", true).order("name");
  return (data ?? []) as DeliveryZone[];
}

export async function getDeliveryZoneById(id: string): Promise<DeliveryZone | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("delivery_zones").select("*").eq("id", id).maybeSingle();
  return data as DeliveryZone | null;
}
