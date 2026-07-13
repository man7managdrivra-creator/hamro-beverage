import { notFound } from "next/navigation";
import { Phone } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { RiderOrderActions } from "@/components/rider/rider-order-actions";
import { formatNPR } from "@/lib/utils";
import { PAYMENT_METHOD_LABELS } from "@/lib/constants";

export default async function RiderOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: assignment } = await supabase
    .from("rider_assignments")
    .select("*, orders(*, order_items(*))")
    .eq("order_id", id)
    .eq("rider_id", user!.id)
    .order("assigned_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!assignment || !assignment.orders) notFound();
  const order = assignment.orders;
  const address = (order.address_snapshot as { full_address?: string; landmark?: string; map_link?: string }) ?? {};

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-display text-xl font-bold text-forest">{order.order_number}</h1>
        <p className="text-sm text-charcoal/60">{PAYMENT_METHOD_LABELS[order.payment_method]} · {formatNPR(order.total_amount)}</p>
      </div>

      <div className="rounded-lg border border-stone bg-white p-4">
        <p className="text-xs font-medium uppercase text-charcoal/40">Recipient</p>
        <p className="mt-1 font-semibold text-charcoal">{order.recipient_name}</p>
        <p className="text-sm text-charcoal/70">{order.recipient_phone}</p>
        <div className="mt-3 flex gap-2">
          <Button variant="outline" size="sm" asChild className="flex-1">
            <a href={`tel:${order.recipient_phone}`}><Phone className="mr-1.5 h-4 w-4" /> Call</a>
          </Button>
          {address.map_link && (
            <Button variant="outline" size="sm" asChild className="flex-1">
              <a href={address.map_link} target="_blank" rel="noreferrer">Open Map</a>
            </Button>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-stone bg-white p-4">
        <p className="text-xs font-medium uppercase text-charcoal/40">Address</p>
        <p className="mt-1 text-sm text-charcoal">{address.full_address}</p>
        {address.landmark && <p className="text-xs text-charcoal/50">Landmark: {address.landmark}</p>}
        {order.delivery_instructions && <p className="mt-1 text-xs text-charcoal/50">Note: {order.delivery_instructions}</p>}
      </div>

      <div className="rounded-lg border border-stone bg-white p-4">
        <p className="text-xs font-medium uppercase text-charcoal/40">Items</p>
        <div className="mt-2 flex flex-col divide-y divide-stone">
          {(order.order_items ?? []).map((item: { id: string; product_name_snapshot: string; quantity: number; line_total: number }) => (
            <div key={item.id} className="flex justify-between py-1.5 text-sm">
              <span>{item.product_name_snapshot} × {item.quantity}</span>
              <span className="font-medium">{formatNPR(item.line_total)}</span>
            </div>
          ))}
        </div>
        <Separator className="my-2" />
        <div className="flex justify-between text-sm font-bold text-forest"><span>Total {order.payment_method === "cod" && "(Collect)"}</span><span>{formatNPR(order.total_amount)}</span></div>
      </div>

      <RiderOrderActions orderId={order.id} currentStatus={assignment.status} codAmount={order.payment_method === "cod" ? Number(order.total_amount) : 0} />
    </div>
  );
}
