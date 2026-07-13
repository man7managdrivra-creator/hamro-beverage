// Fallback defaults ONLY — the source of truth is always the `store_settings`
// table in the database, editable from Admin > Settings. These values are
// used purely as a safety net if a settings row is somehow missing.
export const DEFAULT_MINIMUM_ORDER = 1000;
export const DEFAULT_COD_FEE = 20;
export const DEFAULT_FREE_DELIVERY_THRESHOLD = 1500;
export const MIN_AGE = 18;
export const AGE_GATE_COOKIE = "hb_age_verified";
export const GUEST_CART_STORAGE_KEY = "hb_guest_cart";
export const RECENTLY_VIEWED_STORAGE_KEY = "hb_recently_viewed";

export const ORDER_STATUS_LABELS: Record<string, string> = {
  pending_payment: "Pending Payment",
  payment_submitted: "Payment Submitted",
  payment_verified: "Payment Verified",
  new_order: "New Order",
  confirmed: "Confirmed",
  rejected: "Rejected",
  packing: "Packing",
  ready_for_pickup: "Ready for Pickup",
  rider_assigned: "Rider Assigned",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  failed_delivery: "Failed Delivery",
  cancelled: "Cancelled",
  refunded: "Refunded",
  returned_to_stock: "Returned to Stock",
};

export const CUSTOMER_VISIBLE_STATUS_STEPS = [
  "new_order",
  "confirmed",
  "packing",
  "out_for_delivery",
  "delivered",
] as const;

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  cod: "Cash on Delivery",
  qr_manual: "QR Payment",
  esewa: "eSewa",
  khalti: "Khalti",
  fonepay: "Fonepay",
  bank_transfer: "Bank Transfer",
  mock: "Mock Payment (Dev)",
};

export const STAFF_ROLE_LABELS: Record<string, string> = {
  owner: "Owner",
  manager: "Manager",
  cashier: "Cashier",
  packer: "Packer",
  rider: "Rider",
  viewer: "Viewer",
  customer: "Customer",
};
