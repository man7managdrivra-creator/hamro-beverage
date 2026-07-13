import { Badge } from "@/components/ui/badge";
import { ORDER_STATUS_LABELS } from "@/lib/constants";

const VARIANT_MAP: Record<string, "default" | "gold" | "success" | "error" | "outline"> = {
  pending_payment: "outline",
  payment_submitted: "gold",
  payment_verified: "gold",
  new_order: "gold",
  confirmed: "default",
  rejected: "error",
  packing: "default",
  ready_for_pickup: "default",
  rider_assigned: "default",
  out_for_delivery: "default",
  delivered: "success",
  failed_delivery: "error",
  cancelled: "error",
  refunded: "error",
  returned_to_stock: "outline",
};

export function OrderStatusBadge({ status }: { status: string }) {
  return <Badge variant={VARIANT_MAP[status] ?? "outline"}>{ORDER_STATUS_LABELS[status] ?? status}</Badge>;
}
