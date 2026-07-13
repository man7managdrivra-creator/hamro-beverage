// ----------------------------------------------------------------------------
// Hand-maintained Supabase types covering the tables the app actually queries.
// For a fully generated, exhaustive type set (recommended before shipping),
// run:  npx supabase gen types typescript --project-id <ref> > types/database.ts
// and re-export the domain helper types from types/index.ts instead.
// ----------------------------------------------------------------------------

export type AppRole = "owner" | "manager" | "cashier" | "packer" | "rider" | "viewer" | "customer";

export type ProductStatus = "draft" | "published" | "unpublished" | "hidden" | "archived" | "out_of_stock";

export type OrderStatus =
  | "pending_payment" | "payment_submitted" | "payment_verified" | "new_order" | "confirmed"
  | "rejected" | "packing" | "ready_for_pickup" | "rider_assigned" | "out_for_delivery"
  | "delivered" | "failed_delivery" | "cancelled" | "refunded" | "returned_to_stock";

export type PaymentMethod = "cod" | "qr_manual" | "esewa" | "khalti" | "fonepay" | "bank_transfer" | "mock";
export type PaymentStatus = "unpaid" | "pending" | "submitted" | "verified" | "failed" | "refunded";
export type RiderAssignmentStatus = "assigned" | "arrived" | "id_checked" | "delivered" | "refused" | "unavailable" | "returned";
export type PromotionType =
  | "percentage" | "fixed_amount" | "buy_x_get_y" | "bundle_price" | "free_delivery"
  | "free_product" | "category_discount" | "brand_discount" | "minimum_order_discount" | "first_order";

export interface Category {
  id: string; name: string; slug: string; description: string | null;
  parent_id: string | null; image_url: string | null; sort_order: number; is_active: boolean;
}

export interface Brand {
  id: string; name: string; slug: string; logo_url: string | null; country_of_origin: string | null; is_active: boolean;
}

export interface ProductImage {
  id: string; product_id: string; url: string; alt_text: string | null; sort_order: number; is_primary: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  barcode: string | null;
  brand_id: string | null;
  category_id: string | null;
  description: string | null;
  tasting_notes: string | null;
  ingredients: string | null;
  serving_suggestions: string | null;
  country_of_origin: string | null;
  bottle_size_ml: number | null;
  abv_percentage: number | null;
  mrp: number;
  selling_price: number;
  is_premium: boolean;
  is_limited: boolean;
  status: ProductStatus;
  low_stock_threshold: number;
  is_archived: boolean;
  created_at: string;
  // joined fields commonly hydrated in queries
  brand?: Brand | null;
  category?: Category | null;
  product_images?: ProductImage[];
  available_quantity?: number;
}

export interface DeliveryZone {
  id: string;
  name: string;
  delivery_fee: number;
  cod_fee: number;
  minimum_order: number;
  free_delivery_threshold: number;
  estimated_delivery_minutes: number;
  is_open: boolean;
  late_night_allowed: boolean;
  prepaid_only_after: string | null;
  is_active: boolean;
}

export interface CustomerAddress {
  id: string;
  customer_id: string;
  label: string | null;
  recipient_name: string;
  phone: string;
  zone_id: string | null;
  full_address: string;
  landmark: string | null;
  building_name: string | null;
  floor_apartment: string | null;
  map_link: string | null;
  is_default: boolean;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name_snapshot: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface Order {
  id: string;
  order_number: string;
  customer_id: string | null;
  guest_name: string | null;
  guest_phone: string | null;
  recipient_name: string;
  recipient_phone: string;
  delivery_zone_id: string | null;
  address_snapshot: Record<string, unknown>;
  delivery_instructions: string | null;
  preferred_delivery_time: string | null;
  call_before_delivery: boolean;
  age_confirmed: boolean;
  recipient_age_confirmed: boolean;
  id_verification_required: boolean;
  subtotal: number;
  discount_amount: number;
  delivery_fee: number;
  cod_fee: number;
  total_amount: number;
  coupon_code: string | null;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  status: OrderStatus;
  source: "online" | "pos";
  notes: string | null;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
}

export interface OrderStatusHistoryEntry {
  id: string;
  order_id: string;
  status: OrderStatus;
  note: string | null;
  created_at: string;
}

export interface RiderAssignment {
  id: string;
  order_id: string;
  rider_id: string;
  status: RiderAssignmentStatus;
  cash_collected: number | null;
  refusal_reason: string | null;
  delivered_at: string | null;
  created_at: string;
}

export interface Promotion {
  id: string;
  name: string;
  type: PromotionType;
  description: string | null;
  discount_percentage: number | null;
  discount_amount: number | null;
  min_spend: number | null;
  max_discount: number | null;
  auto_apply: boolean;
  stackable: boolean;
  is_active: boolean;
  start_at: string | null;
  end_at: string | null;
}

export interface Coupon {
  id: string;
  promotion_id: string | null;
  code: string;
  description: string | null;
  is_active: boolean;
  usage_limit: number | null;
  used_count: number;
}

export interface InventoryLevel {
  id: string;
  product_id: string;
  variant_id: string | null;
  location_id: string;
  quantity: number;
  reserved_quantity: number;
}

export interface InventoryLocation {
  id: string;
  name: string;
  type: "physical_store" | "home_delivery" | "warehouse" | "branch";
  is_active: boolean;
}

// Minimal Database generic so `createClient<Database>()` type-checks without
// needing every single table typed. Extend as you flesh out real queries.
export interface Database {
  public: {
    Tables: Record<string, { Row: Record<string, unknown>; Insert: Record<string, unknown>; Update: Record<string, unknown> }>;
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
}
