-- ============================================================================
-- HAMRO Beverage — 0001: Extensions & Enum Types
-- ============================================================================
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- Staff / access roles
create type app_role as enum ('owner', 'manager', 'cashier', 'packer', 'rider', 'viewer', 'customer');

-- Product lifecycle
create type product_status as enum ('draft', 'published', 'unpublished', 'hidden', 'archived', 'out_of_stock');

-- Inventory location types
create type inventory_location_type as enum ('physical_store', 'home_delivery', 'warehouse', 'branch');

-- Inventory movement reasons
create type inventory_movement_type as enum (
  'stock_in', 'stock_out', 'adjustment', 'damaged', 'expired',
  'transfer_in', 'transfer_out', 'reservation', 'release', 'return', 'sale', 'pos_sale'
);

-- Order lifecycle
create type order_status as enum (
  'pending_payment', 'payment_submitted', 'payment_verified', 'new_order', 'confirmed',
  'rejected', 'packing', 'ready_for_pickup', 'rider_assigned', 'out_for_delivery',
  'delivered', 'failed_delivery', 'cancelled', 'refunded', 'returned_to_stock'
);

create type order_source as enum ('online', 'pos');

create type payment_method_type as enum ('cod', 'qr_manual', 'esewa', 'khalti', 'fonepay', 'bank_transfer', 'mock');

create type payment_status_type as enum ('unpaid', 'pending', 'submitted', 'verified', 'failed', 'refunded');

create type rider_assignment_status as enum (
  'assigned', 'arrived', 'id_checked', 'delivered', 'refused', 'unavailable', 'returned'
);

create type promotion_type as enum (
  'percentage', 'fixed_amount', 'buy_x_get_y', 'bundle_price', 'free_delivery',
  'free_product', 'category_discount', 'brand_discount', 'minimum_order_discount', 'first_order'
);

create type promotion_rule_type as enum ('category', 'brand', 'product', 'zone', 'payment_method');

create type pos_session_status as enum ('open', 'closed');
